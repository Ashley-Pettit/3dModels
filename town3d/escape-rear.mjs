// Escape Artist: a rear-view mirror, on a computer (Ash, 29 December 2026: "on escape artist, on desktop, render a rear view mirror view, Basically a circle that always shows whats happening behind me. Not too big", then "make sure the memory is
// free'd and that it is only loaded if escape artist is started"). This file's fetched as you become the escape artist and never otherwise (the police don't have it: looksBack, in escape-artist.mjs), and dispose() lets go of everything it made: a picture 256 dots across, one small program, a ring on the page.
//
// It's the town drawn a second time, so it's kept light: 256 dots, 30 times a second at most (fewer if the game's slow), only as far as you could make anything out, and with the shadows the main view already has.
//
// How: the town's own renderer draws it into a corner of the screen just before the main view's drawn over the top (scene.onBeforeRender), and it's copied off from there. Drawn into a picture of its own, every material would need its shader made
// again (colours are worked out differently there), a stall of a second or more in the middle of a game. Then a circle of it's put on the finished view (scene.onAfterRender). As in a real mirror, left and right are swapped.

// size: dots across; fov: how wide it sees (degrees); gap: the least between two pictures (ms), and slow: [frames this long (ms), so this gap instead]; far: how far it sees on the ground (m), and up: that much further for each metre you're off it
export const REAR = { size: 256, fov: 64, gap: 28, slow: [[50, 180], [21, 60]], far: 260, up: 14, most: 1800 };
// where it's looking from: over your tail, or just behind your head, the other way round. p: { x, y, z, h }, y the ground you're on. B: what you're in (boxes, in escape-artist.mjs), or null on foot
export const behindYou = (p, B) => { const of = (i, f, or) => B ? f(...B.map(b => b[i])) : or, d = of(1, Math.min, -0.15) - 0.3, up = of(4, Math.max, 1.35) + 0.4; return [p.x + Math.sin(p.h) * d, p.y + up, p.z + Math.cos(p.h) * d, p.h, -0.08]; };
export const sees = high => Math.min(REAR.most, REAR.far + REAR.up * Math.max(0, high - 3));
// (was: the gap it has now. It's a bit slower to go back up than it was to come down, or it'd be one then the other all day on a PC right on the line)
export const gapFor = (frame, was = 0) => REAR.slow.find(([ms, gap]) => frame > ms * (was >= gap ? 0.86 : 1))?.[1] ?? REAR.gap;

const VERT = `#version 300 es
out vec2 p; void main() { p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision mediump float; in vec2 p; uniform sampler2D pic; out vec4 dot_; void main() { float r = length(p), a = 1. - smoothstep(.97, 1., r); if (a <= 0.) discard; dot_ = vec4(texture(pic, vec2(.5 - p.x * .5, .5 + p.y * .5)).rgb * a, a); }`;
const STYLE = `.bs-rear { pointer-events: none; position: absolute; z-index: 2; left: calc(50% + 246px); top: calc(14px + env(safe-area-inset-top)); width: clamp(120px, 20vh, 200px); aspect-ratio: 1; box-sizing: border-box; border: 4px solid #1b1830; border-radius: 50%; box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85), 0 4px 16px rgba(0, 0, 0, 0.4); visibility: hidden; } .bs-rear.on { visibility: visible; }
@media (max-width: 999px) { .bs-rear { left: auto; right: 18px; top: calc(150px + env(safe-area-inset-top)); } }`;  // (beside the scores, which can be 460 px wide. In a narrow window they're at the right, so it's under them)

// X: { m, hud, you(): where you are, box(k): what you're in, or null on foot, ground, now }
export function installRear(X) {
  const { m, hud } = X, doc = hud.ownerDocument, style = doc.createElement("style"), ring = doc.createElement("div"); style.textContent = STYLE; ring.className = "bs-rear"; ring.setAttribute("aria-hidden", "true"); hud.append(style, ring);
  let gl = null, tex = null, prog = null, vao = null, cam = null, bad = false, dead = false, inside = false, has = false, last = -1e9, pace = 16, gap = REAR.gap, was = 0, from = null, far = REAR.far, at = null, atT = -1e9, hook = null;
  const free = () => { if (gl) { gl.deleteTexture(tex); gl.deleteProgram(prog); gl.deleteVertexArray(vao); } gl = tex = prog = vao = null; has = false; };
  const make = g => { free(); gl = g; const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; }, v = sh(g.VERTEX_SHADER, VERT), f = sh(g.FRAGMENT_SHADER, FRAG);
    prog = g.createProgram(); g.attachShader(prog, v); g.attachShader(prog, f); g.linkProgram(prog); g.deleteShader(v); g.deleteShader(f); if (!g.getProgramParameter(prog, g.LINK_STATUS)) { bad = true; free(); return; }
    vao = g.createVertexArray(); tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex); g.texStorage2D(g.TEXTURE_2D, 1, g.getContextAttributes()?.alpha ? g.RGBA8 : g.RGB8, REAR.size, REAR.size);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); };
  // the renderer remembers what it last told the chip, so after anything of ours it starts again from nothing, with the screen as it had it
  const back = (r, view, cut) => { r.resetState(); r.setViewport(...view); r.setScissorTest(cut); };
  const read = r => { let v = null; r.getViewport({ copy(o) { v = [o.x, o.y, o.z, o.w]; return this; } }); return v; };
  // the picture, before the main view's begun: whatever's in this corner of the screen is wiped and drawn over straight after
  const take = (r, s, c) => { const el = r.domElement, N = REAR.size; if (!from || el.width < N || el.height < N) return; const g = r.getContext(); if (g.isContextLost() || typeof g.texStorage2D !== "function") return; if (g !== gl) make(g); if (bad) return;
    if (!cam) { cam = new c.constructor(REAR.fov, 1, 0.3, far); cam.rotation.order = "YXZ"; } cam.position.set(from[0], from[1], from[2]); cam.rotation.set(from[4], from[3], 0); if (Math.abs(cam.far - far) > 1) { cam.far = far; cam.updateProjectionMatrix(); }
    const k = N / r.getPixelRatio(), view = read(r), cut = r.getScissorTest(), shade = r.shadowMap.autoUpdate, moves = s.matrixWorldAutoUpdate; inside = true;
    try { r.shadowMap.autoUpdate = false; s.matrixWorldAutoUpdate = false; r.setViewport(0, 0, k, k); r.setScissor(0, 0, k, k); r.setScissorTest(true); r.render(s, cam);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); g.copyTexSubImage2D(g.TEXTURE_2D, 0, 0, 0, 0, 0, N, N); has = true; }
    finally { inside = false; r.shadowMap.autoUpdate = shade; s.matrixWorldAutoUpdate = moves; back(r, view, cut); } };
  // and the circle of it, on the main view once it's all there
  const put = r => { if (!has || !at || r.getContext() !== gl || gl.isContextLost()) return; const el = r.domElement, kx = el.width / at.W, ky = el.height / at.H, view = read(r), cut = r.getScissorTest(), g = gl;
    g.viewport(Math.round(at.x * kx), Math.round(el.height - (at.y + at.d) * ky), Math.round(at.d * kx), Math.round(at.d * ky)); for (const k of [g.DEPTH_TEST, g.CULL_FACE, g.SCISSOR_TEST, g.STENCIL_TEST, g.SAMPLE_ALPHA_TO_COVERAGE]) g.disable(k);
    g.enable(g.BLEND); g.blendEquation(g.FUNC_ADD); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.colorMask(true, true, true, true); g.depthMask(false); g.useProgram(prog); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); g.bindVertexArray(vao); g.drawArrays(g.TRIANGLES, 0, 3); g.bindVertexArray(null); back(r, view, cut); };
  const fails = e => { bad = true; free(); ring.classList.remove("on"); console.warn("Escape Artist: the mirror stopped", e); };
  // on the town's own scene, round whatever's there already (bsNearWall's, app.html). Taken off again if nothing's gone on top of it since, or else it just passes through
  const unhook = () => { if (!hook) return; const { s, ...h } = hook; hook = null; h.live.on = false; for (const [k, mine, own, old] of [["onBeforeRender", h.pre, h.ownPre, h.wasPre], ["onAfterRender", h.post, h.ownPost, h.wasPost]]) if (s[k] === mine) { if (own) s[k] = old; else delete s[k]; } };
  const hookTo = s => { unhook(); const live = { on: true }, wasPre = s.onBeforeRender, wasPost = s.onAfterRender, ownPre = Object.hasOwn(s, "onBeforeRender"), ownPost = Object.hasOwn(s, "onAfterRender"), main = c => live.on && !bad && !inside && c === m.insides()?.camera;
    const pre = function (r, sc, c, target, ...a) { const out = wasPre.call(this, r, sc, c, target, ...a); if (main(c) && !target) { const t = X.now(), d = t - was; was = t; if (d > 0 && d < 3000) pace += (Math.min(d, 250) - pace) * 0.06; gap = gapFor(pace, gap); if (t - last >= gap) { last = t; try { take(r, sc, c); } catch (e) { fails(e); } } } return out; };
    const post = function (r, sc, c, ...a) { const out = wasPost.call(this, r, sc, c, ...a); if (main(c) && !r.getRenderTarget()) try { put(r); } catch (e) { fails(e); } return out; };
    s.onBeforeRender = pre; s.onAfterRender = post; hook = { s, live, pre, post, wasPre, wasPost, ownPre, ownPost }; };
  return { ring, get stats() { return { bad, has, pace, far, gap, made: !!tex, hooked: !!hook }; },
    // each frame of the game: where you are, and now and then where the ring is on the page
    frame() { if (dead || bad) return; const I = m.insides?.(), p = X.you(); if (!I?.scene || !I.renderer) return; if (hook?.s !== I.scene) hookTo(I.scene); if (p) { from = behindYou(p, X.box(p.k)); far = sees(p.y - X.ground(p.x, p.z)); }
      const t = X.now(); if (t - atT > 500) { atT = t; const a = ring.getBoundingClientRect(), b = I.renderer.domElement.getBoundingClientRect(); at = a.width && b.width ? { x: a.left - b.left + 2, y: a.top - b.top + 2, d: a.width - 4, W: b.width, H: b.height } : null; } if (has && !ring.classList.contains("on")) ring.classList.add("on"); },
    dispose() { if (dead) return; dead = true; unhook(); free(); cam = from = at = null; ring.remove(); style.remove(); } };
}
