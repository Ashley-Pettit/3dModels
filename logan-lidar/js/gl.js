/*
  Logan LiDAR Viewer: a small WebGL 2 renderer for the ground squares, in place of three.js (about 640 kB) so the app opens
  quickly on a phone. It does only what the viewer needs: one shader, one shared grid per size, a height texture and a photo
  texture per square, a camera, and the maths for culling, picking and labels.

  The ground: each square's grid (u, v across it; a third value of 1 on the skirt that hangs down its edges so no gaps show
  where a sharp square meets a coarse one) is bent to its heights in the vertex shader, lit from the north-west, and coloured by
  the aerial photo, by height (Explore Logan's colours), by Δ height since the first survey, or as plain relief, fading into the sky with distance.

  Over the ground, one at a time (Explore Logan's layers): a colour picture (the satellite photo), a grey data picture coloured
  through a key (heat, moisture, ground change), or a flood: water levels on Explore Logan's 52 m grid, compared with the 1 m
  LiDAR ground at every pixel, so the water's edge is as sharp as the survey.
*/

const VERT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec3 aPos;
uniform mat4 uVP; uniform vec3 uEye;
uniform sampler2D hTex; uniform vec4 box; uniform float N; uniform float M; uniform float ex; uniform float skirt; uniform float lo;
uniform sampler2D h0Tex; uniform float hasH0;
out vec2 vUv; out float vBad; out vec3 vNor; out float vH; out float vDist; out vec2 vXZ; out float vD; out float vHasD;
float H(int i, int j) { int n = int(N) - 1; return texelFetch(hTex, ivec2(clamp(i, 0, n), clamp(j, 0, n)), 0).r; }
void main() {
  int i = int(aPos.x * (N - 1.0) + 0.5), j = int(aPos.y * (N - 1.0) + 0.5);
  int s = max(1, int((N - 1.0) / (M - 1.0) + 0.5));
  float h = H(i, j); vBad = h < -50.0 ? 1.0 : 0.0; if (h < -50.0) h = lo;
  float hl = H(i - s, j), hr = H(i + s, j), hu = H(i, j - s), hd = H(i, j + s);
  if (hl < -50.0) hl = h; if (hr < -50.0) hr = h; if (hu < -50.0) hu = h; if (hd < -50.0) hd = h;
  float dx = (box.z - box.x) / (N - 1.0) * float(s), dz = (box.w - box.y) / (N - 1.0) * float(s);
  vNor = normalize(vec3((hl - hr) * ex / (2.0 * dx), 1.0, (hu - hd) * ex / (2.0 * dz)));
  vH = h; vUv = aPos.xy; vD = 0.0; vHasD = 0.0;
  // Change: how far the ground has risen or fallen since an earlier survey (that survey's heights at the same spot)
  if (hasH0 > 0.5) { float b = texelFetch(h0Tex, ivec2(clamp(i, 0, int(N) - 1), clamp(j, 0, int(N) - 1)), 0).r; if (b > -50.0 && vBad < 0.5) { vD = h - b; vHasD = 1.0; } }
  vec3 w = vec3(mix(box.x, box.z, aPos.x), h * ex - aPos.z * skirt, mix(box.y, box.w, aPos.y));
  vDist = distance(w, uEye); vXZ = w.xz;
  gl_Position = uVP * vec4(w, 1.0);
}`;
// Height colours as Explore Logan's (green low ground, sand, brown, pale hills); Δ height as its red and blue.
const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D pTex; uniform float hasP; uniform int mode; uniform vec2 hr; uniform vec3 sky; uniform float fogFar;
uniform sampler2D oTex; uniform sampler2D oLut; uniform int oKind; uniform vec4 oBox; uniform float oMix; uniform vec2 oSize; uniform vec2 oLev;
uniform sampler2D lTex; uniform int lOn; uniform vec4 lBox;
in vec2 vUv; in float vBad; in vec3 vNor; in float vH; in float vDist; in vec2 vXZ; in float vD; in float vHasD;
out vec4 fragColor;
vec3 ramp(float t) {
  // Explore Logan's height colours (town3d/logan/eo/eo.mjs RAMP.height): green low ground, sand, brown, pale on the hills
  t = clamp(t, 0.0, 1.0);
  vec3 c0 = vec3(0.149, 0.451, 0.302), c1 = vec3(0.471, 0.667, 0.353), c2 = vec3(0.871, 0.808, 0.502), c3 = vec3(0.690, 0.486, 0.322), c4 = vec3(0.961, 0.949, 0.922);
  return t < 0.3 ? mix(c0, c1, t / 0.3) : t < 0.55 ? mix(c1, c2, (t - 0.3) / 0.25) : t < 0.8 ? mix(c2, c3, (t - 0.55) / 0.25) : mix(c3, c4, (t - 0.8) / 0.2);
}
// a flood's water level at a grid point (metres AHD: red and green are its high and low bytes), or -1000 where the grid is dry
float lev(ivec2 q) {
  vec3 p = texelFetch(oTex, clamp(q, ivec2(0), ivec2(oSize) - 1), 0).rgb;
  if (p.b < 0.5) return -1000.0;
  return (floor(p.r * 255.0 + 0.5) * 256.0 + floor(p.g * 255.0 + 0.5)) / oLev.x - oLev.y;
}
void main() {
  if (vBad > 0.01) discard;
  vec3 L = normalize(vec3(-0.55, 0.75, -0.55));
  float sh = clamp(dot(normalize(vNor), L), 0.0, 1.0);
  vec3 c;
  if (mode == 0 && hasP > 0.5) c = texture(pTex, vUv).rgb * (0.62 + 0.55 * sh);
  else if (mode == 1) c = ramp((vH - hr.x) / max(1.0, hr.y - hr.x)) * (0.45 + 0.75 * sh);
  else if (mode == 3) {
    // Δ height, as Explore Logan's: grey within 0.3 m (the surveys' own difference), red where it's lower now, blue where it's higher,
    // full at 2 m (its bar: #d7301f, #f4a582, #d9d9d9, #92c5de, #2b8cbe)
    vec3 g = vec3(0.804);
    float d = vHasD > 0.5 ? vD : 0.0, t = clamp(abs(d) / 2.0, 0.0, 1.0);
    vec3 k = d < 0.0 ? (t < 0.5 ? mix(g, vec3(0.957, 0.647, 0.510), t * 2.0) : mix(vec3(0.957, 0.647, 0.510), vec3(0.843, 0.188, 0.122), t * 2.0 - 1.0))
                     : (t < 0.5 ? mix(g, vec3(0.573, 0.773, 0.871), t * 2.0) : mix(vec3(0.573, 0.773, 0.871), vec3(0.169, 0.549, 0.745), t * 2.0 - 1.0));
    c = (abs(d) > 0.3 ? k : g) * (0.45 + 0.75 * sh);
  }
  else c = vec3(0.922, 0.941, 0.957) * (0.2 + 0.9 * sh);
  if (oKind > 0) {
    vec2 ou = (vXZ - oBox.xy) / (oBox.zw - oBox.xy);
    if (ou.x >= 0.0 && ou.y >= 0.0 && ou.x <= 1.0 && ou.y <= 1.0) {
      if (oKind == 1) c = mix(c, texture(oTex, ou).rgb * (0.7 + 0.45 * sh), oMix);
      else if (oKind == 2) { float g = texture(oTex, ou).r; vec4 k = texture(oLut, vec2((g * 255.0 + 0.5) / 256.0, 0.5)); c = mix(c, k.rgb * (0.55 + 0.6 * sh), k.a * oMix); }
      else {
        vec2 f = ou * (oSize - 1.0); ivec2 i0 = ivec2(floor(f)); vec2 t = fract(f);
        float l00 = lev(i0), l10 = lev(i0 + ivec2(1, 0)), l01 = lev(i0 + ivec2(0, 1)), l11 = lev(i0 + ivec2(1, 1));
        vec4 w4 = vec4((1.0 - t.x) * (1.0 - t.y), t.x * (1.0 - t.y), (1.0 - t.x) * t.y, t.x * t.y);
        vec4 wet = vec4(l00 > -999.0, l10 > -999.0, l01 > -999.0, l11 > -999.0);
        float ws = dot(w4, wet);
        if (ws > 0.0) {
          float level = dot(w4 * wet, vec4(l00, l10, l01, l11)) / ws, depth = level - vH;
          if (depth > 0.02) {
            // light blue in the shallows to deep blue past 3 m (the card's bar: #9fd3ff, #1e88e5, #0b3d91)
            vec3 water = depth < 1.5 ? mix(vec3(0.624, 0.827, 1.0), vec3(0.118, 0.533, 0.898), depth / 1.5) : mix(vec3(0.118, 0.533, 0.898), vec3(0.043, 0.239, 0.569), smoothstep(1.5, 3.0, depth));
            c = mix(c, water * (0.85 + 0.2 * sh), (0.55 + 0.3 * smoothstep(0.0, 0.6, depth)) * oMix);
          }
        }
      }
    }
  }
  // the pipes and other services, drawn on a picture of the ground round where you're looking
  if (lOn > 0) {
    vec2 lu = (vXZ - lBox.xy) / (lBox.zw - lBox.xy);
    if (lu.x >= 0.0 && lu.y >= 0.0 && lu.x <= 1.0 && lu.y <= 1.0) { vec4 lc = texture(lTex, lu); c = mix(c, lc.rgb, lc.a); }
  }
  c = mix(c, sky, smoothstep(fogFar * 0.35, fogFar, vDist));
  fragColor = vec4(c, 1.0);
}`;

/** The renderer, or null where WebGL 2 isn't available. */
export function createView(canvas, { antialias = false, sky = [0.831, 0.914, 0.953] } = {})
{
  const gl = canvas.getContext("webgl2", { antialias, alpha: false, depth: true, stencil: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const compile = (type, src) =>
  {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(prog));
  const U = {};
  for (const n of ["uVP", "uEye", "hTex", "box", "N", "M", "ex", "skirt", "lo", "pTex", "hasP", "mode", "hr", "sky", "fogFar", "oTex", "oLut", "oKind", "oBox", "oMix", "oSize", "oLev", "lTex", "lOn", "lBox", "h0Tex", "hasH0"]) U[n] = gl.getUniformLocation(prog, n);
  gl.useProgram(prog);
  gl.uniform1i(U.hTex, 0);
  gl.uniform1i(U.pTex, 1);
  gl.uniform1i(U.oTex, 2);
  gl.uniform1i(U.oLut, 3);
  gl.uniform1i(U.lTex, 4);
  gl.uniform1i(U.h0Tex, 5);
  gl.enable(gl.DEPTH_TEST);
  // no face culling: the ground is only ever seen from above, and the skirts must show from either side
  gl.clearColor(sky[0], sky[1], sky[2], 1);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const maxAniso = aniso ? gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  // one grid per size, shared by every square of that size
  const grids = new Map();
  function grid(m)
  {
    let g = grids.get(m);
    if (g) return g;
    const v = [], idx = [], at = (i, j) => j * m + i;
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) v.push(i / (m - 1), j / (m - 1), 0);
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++)
    {
      const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
      idx.push(a, c, b, b, c, d);
    }
    const edge = [];
    for (let i = 0; i < m - 1; i++) edge.push(at(i, 0));
    for (let j = 0; j < m - 1; j++) edge.push(at(m - 1, j));
    for (let i = m - 1; i > 0; i--) edge.push(at(i, m - 1));
    for (let j = m - 1; j > 0; j--) edge.push(at(0, j));
    const base = m * m;
    edge.forEach((e) => v.push(v[e * 3], v[e * 3 + 1], 1));
    for (let k = 0; k < edge.length; k++)
    {
      const a = edge[k], b = edge[(k + 1) % edge.length], c = base + k, d = base + (k + 1) % edge.length;
      idx.push(a, b, c, b, d, c);
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    g = { vao, count: idx.length };
    grids.set(m, g);
    return g;
  }

  let textures = 0;
  /** A square's textures: its heights (n x n floats) and its photo (an ImageBitmap, or null). */
  const heightsTex = (h, n) =>
  {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, n, n, 0, gl.RED, gl.FLOAT, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures++;
    return t;
  };
  /** A square's textures: its heights (n x n floats), its photo (an ImageBitmap, or null) and, for Change, an earlier survey's heights. */
  function makeTile(h, n, photo, h0)
  {
    const hTex = heightsTex(h, n), h0Tex = h0 ? heightsTex(h0, n) : null;
    let pTex = null;
    if (photo)
    {
      pTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, pTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso && antialias) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, maxAniso));
      textures++;
    }
    return { hTex, pTex, h0Tex };
  }
  function deleteTile(g)
  {
    if (!g) return;
    if (g.hTex) { gl.deleteTexture(g.hTex); textures--; }
    if (g.pTex) { gl.deleteTexture(g.pTex); textures--; }
    if (g.h0Tex) { gl.deleteTexture(g.h0Tex); textures--; }
    g.hTex = g.pTex = g.h0Tex = null;
  }

  // ---- what's over the ground (one at a time)
  let over = null, lutTex = null;
  const blank = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  /** Lay a picture over the ground: kind "rgb" (a photo), "grey" (data through the key set by setKey) or "flood" (levels).
      box: [x0, z0, x1, z1] the picture covers (x east, z south: its top row is the north edge). levels: [scale, offset] for a flood. */
  function setOverlay(o)
  {
    if (over) { gl.deleteTexture(over.tex); textures--; over = null; }
    if (!o) return;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const fl = o.kind === "flood";
    if (o.kind === "grey") gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, o.image);
    else gl.texImage2D(gl.TEXTURE_2D, 0, fl ? gl.RGBA8 : gl.RGB8, fl ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, o.image);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
    if (!fl) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures++;
    over = { tex: t, kind: fl ? 3 : o.kind === "grey" ? 2 : 1, box: o.box, size: [o.image.width, o.image.height], levels: o.levels || [1, 0] };
  }
  /** The key a grey data picture is coloured through: 256 RGBA colours, one for each grey value (alpha 0 = nothing drawn). */
  function setKey(rgba)
  {
    if (!lutTex) { lutTex = gl.createTexture(); textures++; }
    gl.bindTexture(gl.TEXTURE_2D, lutTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // ---- the services picture (pipes and the like, drawn by the page on a canvas): box [x0, z0, x1, z1] it covers, or null to take it off
  let lines = null;
  function setLines(canvasOrNull, box)
  {
    if (!canvasOrNull) { if (lines) { gl.deleteTexture(lines.tex); textures--; } lines = null; return; }
    if (!lines) { lines = { tex: gl.createTexture() }; textures++; }
    gl.bindTexture(gl.TEXTURE_2D, lines.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvasOrNull);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, maxAniso));
    lines.box = box;
  }

  let width = 1, height = 1;
  function resize(w, h, pr)
  {
    width = Math.max(1, Math.round(w * pr)); height = Math.max(1, Math.round(h * pr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height);
  }

  const info = { calls: 0, triangles: 0 };
  /** Draw the squares: list of { gpu, box, n, mm, lo }, cam from camera(), look = { ex, mode, hr: [lo, hi], fogFar }. */
  function draw(list, cam, look)
  {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniformMatrix4fv(U.uVP, false, cam.vp);
    gl.uniform3f(U.uEye, cam.eye[0], cam.eye[1], cam.eye[2]);
    gl.uniform1f(U.ex, look.ex);
    gl.uniform1i(U.mode, look.mode);
    gl.uniform2f(U.hr, look.hr[0], look.hr[1]);
    gl.uniform3f(U.sky, sky[0], sky[1], sky[2]);
    gl.uniform1f(U.fogFar, look.fogFar);
    gl.uniform1i(U.oKind, over ? over.kind : 0);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, over ? over.tex : blank);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, lutTex || blank);
    if (over)
    {
      gl.uniform4f(U.oBox, over.box[0], over.box[1], over.box[2], over.box[3]);
      gl.uniform2f(U.oSize, over.size[0], over.size[1]);
      gl.uniform2f(U.oLev, over.levels[0], over.levels[1]);
      gl.uniform1f(U.oMix, look.overMix ?? 1);
    }
    gl.uniform1i(U.lOn, lines ? 1 : 0);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, lines ? lines.tex : blank);
    if (lines) gl.uniform4f(U.lBox, lines.box[0], lines.box[1], lines.box[2], lines.box[3]);
    info.calls = 0; info.triangles = 0;
    for (const t of list)
    {
      const g = grid(t.mm);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t.gpu.hTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, t.gpu.pTex);
      gl.uniform1f(U.hasP, t.gpu.pTex ? 1 : 0);
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, t.gpu.h0Tex || blank);
      gl.uniform1f(U.hasH0, t.gpu.h0Tex ? 1 : 0);
      gl.uniform4f(U.box, t.box[0], t.box[1], t.box[2], t.box[3]);
      gl.uniform1f(U.N, t.n);
      gl.uniform1f(U.M, t.mm);
      gl.uniform1f(U.lo, t.lo);
      gl.uniform1f(U.skirt, Math.max(3, Math.abs(t.box[2] - t.box[0]) / 60));
      gl.bindVertexArray(g.vao);
      gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
      info.calls++; info.triangles += g.count / 3;
    }
    gl.bindVertexArray(null);
  }

  return { gl, makeTile, deleteTile, setOverlay, setKey, setLines, resize, draw, info, get textures() { return textures; }, get size() { return [width, height]; } };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The camera's maths (column-major matrices, as WebGL takes them). The camera turns about the vertical first (yaw, 0 = looking
// north) and then tips up or down (pitch), as three.js's "YXZ" order does.

/** Everything about the camera a frame needs: its axes, view-projection matrix, frustum planes and settings. */
export function camera(pos, yaw, pitch, fovDeg, aspect, near, far)
{
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const f = [-sy * cp, sp, -cy * cp], r = [cy, 0, -sy], u = [sy * sp, cp, cy * sp];
  const e = pos;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1];
  const t = 1 / Math.tan(fovDeg * Math.PI / 360), nf = 1 / (near - far);
  const P = [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  const vp = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++)
  {
    let s = 0;
    for (let k = 0; k < 4; k++) s += P[k * 4 + rr] * V[c * 4 + k];
    vp[c * 4 + rr] = s;
  }
  // the frustum's six planes (a x + b y + c z + d >= 0 inside), from the matrix's rows
  const row = (i) => [vp[i], vp[4 + i], vp[8 + i], vp[12 + i]];
  const r0 = row(0), r1 = row(1), r2 = row(2), r3 = row(3);
  const planes = [[1, r0], [-1, r0], [1, r1], [-1, r1], [1, r2], [-1, r2]].map(([s, q]) => [r3[0] + s * q[0], r3[1] + s * q[1], r3[2] + s * q[2], r3[3] + s * q[3]]);
  return { eye: [e[0], e[1], e[2]], fwd: f, right: r, up: u, vp, planes, tanHalf: 1 / t, aspect, near, far };
}

/** Whether a box (min and max corners) is at least partly in view. */
export function boxInView(cam, min, max)
{
  for (const p of cam.planes)
  {
    const x = p[0] >= 0 ? max[0] : min[0], y = p[1] >= 0 ? max[1] : min[1], z = p[2] >= 0 ? max[2] : min[2];
    if (p[0] * x + p[1] * y + p[2] * z + p[3] < 0) return false;
  }
  return true;
}

/** A point on the screen as clip space: [ndcX, ndcY, depth (−1 near to 1 far)], or null behind the camera. */
export function project(cam, x, y, z)
{
  const m = cam.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (w <= 0) return null;
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
}

/** The ray through a point given as normalised device coordinates (−1 to 1): { o, d } with d of length 1. */
export function rayThrough(cam, nx, ny)
{
  const k = cam.tanHalf, a = nx * k * cam.aspect, b = ny * k;
  const d = [cam.fwd[0] + cam.right[0] * a + cam.up[0] * b, cam.fwd[1] + cam.right[1] * a + cam.up[1] * b, cam.fwd[2] + cam.right[2] * a + cam.up[2] * b];
  const l = Math.hypot(d[0], d[1], d[2]);
  return { o: cam.eye, d: [d[0] / l, d[1] / l, d[2] / l] };
}
