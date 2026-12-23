// Walks See the pipes down a made-up street, with a camera picture that really moves: the ground is drawn from where the phone truly is and
// fed in as the camera, some milliseconds after the gyro, through a lens of its own width, while the GPS wanders and the compass is out. Then
// it asks where the page thinks you are and which way you face, against the truth. (check.cjs and calsim.cjs have no moving picture, so there
// the page falls back to steps and GPS; this is the one that tests the camera following the ground.)
// Usage: python3 build.py /tmp/site/3dModels, (cd /tmp/site && python3 -m http.server 8765 --bind 127.0.0.1), then
//   node tools/ar/street.cjs http://localhost:8765/3dModels/moorooka/ar/ [runs, 3] [seed, 1] [folder for screenshots]
// The phone points up to 70 degrees to the side of the way you walk, as it does when you watch a pipe beside you, and for a stretch you walk
// backwards. Prints, for each run: how far out it is by the end of the walk after calibrating on one lid at the start; how much the lines
// slid about on the way; which way you face, before and after; and the picture's delay and lens it worked out against the real ones.
const { chromium } = require('playwright'); const fs = require('fs');
const URL_ = process.argv[2], RUNS = +process.argv[3] || 3, OUT = process.argv[5]; let seed = +process.argv[4] || 1; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, span = (a, b) => a + (b - a) * rnd(), sign = () => rnd() < 0.5 ? -1 : 1; for (let i = 0; i < 9; i++) rnd();

// all this runs in the page, before it: the street, the walker, and the phone's camera, gyro, compass, steps and GPS
const world = F => {
  const rad = d => d * Math.PI / 180; let s = F.seed; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.283185 * rnd());
  const W = window.__w = { t0: 0, go: 0, aim: null, track: [], F };
  // the walk: from beside one lid to beside another, by way of a spot off to one side, the phone turned away from the way you go for the
  // first part and you walking backwards for some of the second
  const step = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  const V = 1.25, legs = [[F.x, F.z], F.via, F.to], l1 = Math.hypot(legs[1][0] - legs[0][0], legs[1][1] - legs[0][1]), l2 = Math.hypot(legs[2][0] - legs[1][0], legs[2][1] - legs[1][1]), len = l1 + l2, T1 = l1 / V, T2 = len / V, path = [], dirs = [0, 1].map(i => Math.atan2(legs[i + 1][0] - legs[i][0], legs[i][1] - legs[i + 1][1]) * 180 / Math.PI);
  F.dir = dirs[0]; const bend = ((dirs[1] - dirs[0]) % 360 + 540) % 360 - 180; W.len = len; W.time = T2;
  for (let t = 0; t <= T2 + 0.6; t += 0.01) { const d = Math.min(len, V * Math.max(0, t - 0.3)), k = d < l1 ? 0 : 1, q = k ? (d - l1) / l2 : d / l1; path.push([legs[k][0] + (legs[k + 1][0] - legs[k][0]) * q - F.x, F.z - legs[k][1] - (legs[k + 1][1] - legs[k][1]) * q, d > 0 && d < len ? V : 0]); }
  W.pose = now => { const t = W.go ? Math.max(0, (now - W.go) / 1000) : 0, p = path[Math.min(path.length - 1, Math.round(t * 100))], w = p[2] / V, k = 2 * Math.PI * 0.9, q = now / 1000;
    const dir = F.dir + bend * step(t, T1 - 0.7, T1 + 0.7), look = F.look * step(t, 1, 2.5) * (1 - step(t, T1 - 1, T1 + 1)) + 180 * step(t, T1 + 1.5, T1 + 3) * (1 - step(t, T2 - 2, T2)), x = F.x + p[0], z = F.z - p[1];
    const shake = [0.25 * Math.sin(6.1 * q) + 0.15 * Math.sin(9.7 * q), 0.2 * Math.sin(7.3 * q)];
    let hd = dir + look + 1.5 * w * Math.sin(k * q) + shake[0], dip = 32 + 5 * Math.sin(0.6 * q) + 1.1 * w * Math.sin(2 * k * q + 1) + shake[1]; if (W.sweep) hd += 45 * Math.sin(0.9 * (now - W.sweep) / 1000);
    if (W.aim) { hd = W.aim[0] + shake[0]; dip = W.aim[1] + shake[1]; }
    return { x: x + 0.015 * w * Math.sin(k * q), z, hd, dip, eye: F.eye + 0.02 * w * Math.sin(2 * k * q), walk: w > 0.3, way: Math.hypot(p[0], p[1]) }; };
  // --- the camera: the ground drawn from the truth of F.lag ms ago
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 640; const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  const sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform vec3 R, U, D, C; uniform vec2 k, sl; uniform sampler2D T; uniform vec3 L[12]; uniform vec4 S;
    void main(){ vec3 d = D + R * v.x * k.x + U * v.y * k.y; float dn = d.z - dot(sl, d.xy); if (dn > -0.02) { gl_FragColor = vec4(0.72, 0.82, 0.92, 1.); return; }
      vec2 g = C.xy + d.xy * (C.z / -dn); float road = smoothstep(-0.05, 0.05, abs(g.x * S.x + g.y * S.y) - 3.5);
      float n = texture2D(T, g / 6.4).r * 0.5 + texture2D(T, g / 41.).g * 0.3 + texture2D(T, g / 2.9 + 0.37).b * 0.2; vec3 c = mix(vec3(0.42, 0.42, 0.44) + (n - 0.5) * 0.45, vec3(0.36, 0.46, 0.24) + (n - 0.5) * 0.8, road);
      for (int i = 0; i < 12; i++) { float r = length(g - L[i].xy) / L[i].z; if (L[i].z > 0. && r < 1.) c = r > 0.86 ? vec3(0.12) : vec3(0.3, 0.29, 0.28) + 0.08 * step(0.5, fract(g.x * 9.)) ; }
      gl_FragColor = vec4(c, 1.); }`)); gl.linkProgram(P); gl.useProgram(P); const u = n => gl.getUniformLocation(P, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  { const N = 512, a = new Uint8Array(N * N * 4), oct = [1, 3, 9].map(r => { const w = new Float32Array(N * N), o = new Float32Array(N * N); for (let i = 0; i < w.length; i++) w[i] = rnd(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let q = 0; for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) q += w[((y + j) & (N - 1)) * N + ((x + i) & (N - 1))]; o[y * N + x] = 0.5 + (q / r / r - 0.5) * r; } return o; });
    for (let i = 0; i < N * N; i++) { const q = 0.4 * oct[0][i] + 0.3 * oct[1][i] + 0.3 * oct[2][i]; a[i * 4] = 255 * Math.max(0, Math.min(1, q)); a[i * 4 + 1] = 255 * Math.max(0, Math.min(1, oct[2][i])); a[i * 4 + 2] = 255 * Math.max(0, Math.min(1, oct[1][i])); a[i * 4 + 3] = 255; }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, a); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  const basis = (hd, dip) => { const h = rad(hd), p = rad(-dip), ch = Math.cos(h), q = Math.sin(h), cp = Math.cos(p), sp = Math.sin(p); return [[ch, -q, 0], [-q * sp, -ch * sp, cp], [q * cp, ch * cp, sp]]; };
  let slope = [0, 0], slopeAt = 0; const draw = now => { const p = W.pose(now - F.lag), [r, up, f] = basis(p.hd, p.dip), t = Math.tan(rad(F.fov / 2));
    if (window.seePipes && now - slopeAt > 300 && seePipes.state().terrain) { slopeAt = now; const g = seePipes.ground; slope = [(g(p.x + 1, p.z) - g(p.x - 1, p.z)) / 2, (g(p.x, p.z - 1) - g(p.x, p.z + 1)) / 2]; }
    gl.uniform3fv(u('R'), r); gl.uniform3fv(u('U'), up); gl.uniform3fv(u('D'), f); gl.uniform3f(u('C'), p.x - F.x, -(p.z - F.z), p.eye); gl.uniform2f(u('k'), t * 360 / 640, t); gl.uniform2f(u('sl'), ...slope);
    const a = rad(F.dir); gl.uniform4f(u('S'), Math.cos(a), -Math.sin(a), 0, 0); const near = (F.lids || []).map(l => [l.x - F.x, F.z - l.z, 0.32, Math.hypot(l.x - p.x, l.z - p.z)]).sort((x, y) => x[3] - y[3]).slice(0, 12), L = new Float32Array(36); near.forEach((q, i) => L.set(q.slice(0, 3), i * 3)); gl.uniform3fv(u('L'), L); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  let last = 0; const loop = now => { requestAnimationFrame(loop); if (now - last < 30) return; last = now; draw(now); }; requestAnimationFrame(loop);
  navigator.mediaDevices.getUserMedia = async () => cv.captureStream(30);
  // --- the gyro and compass, 60 times a second; the compass has a steady error and one that comes and goes as you walk past things
  let cm = 0; setInterval(() => { const now = performance.now(), p = W.pose(now), b = 90 - p.dip; cm += -cm / 60 / 5 + F.metal * Math.sqrt(2 / 60 / 5) * gauss() * (p.walk ? 1 : 0.2);
    dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: ((F.zero - p.hd) % 360 + 360) % 360, beta: b, gamma: 0, webkitCompassHeading: ((p.hd - 11.1 + F.compass + cm + gauss()) % 360 + 360) % 360, webkitCompassAccuracy: 12 }));
    const m = p.walk ? Math.max(0, 1.3 + Math.sin(2 * Math.PI * 1.8 * now / 1000) + 0.3 * gauss()) : 0.12 + 0.05 * Math.abs(gauss()); const e = new Event('devicemotion'); e.acceleration = { x: m, y: 0, z: 0 }; dispatchEvent(e); }, 1000 / 60);
  // --- the GPS, once a second: a slow wander, smoothed, a little behind
  let g = [F.gps[0], F.gps[1]], sm = null; navigator.geolocation.watchPosition = cb => { const f = () => { const p = W.pose(performance.now()); g = g.map(v => v - v / F.tau + F.wander * Math.sqrt(2 / F.tau) * gauss()); const q = [p.x + g[0], p.z + g[1]]; sm = sm ? sm.map((v, i) => v + (q[i] - v) * 0.75) : q;
      if (window.seePipes) { const [la, lo] = seePipes.fromXZ(sm[0], sm[1]); cb({ coords: { latitude: la, longitude: lo, accuracy: 4.5, speed: p.walk ? 1.2 : 0 } }); } }; setInterval(f, 1000); setTimeout(f, 300); return 1; };
  navigator.geolocation.clearWatch = () => {};
  // --- what the page makes of it, against the truth of the picture that's showing
  setInterval(() => { if (!window.seePipes) return; const now = performance.now(), p = W.pose(now - F.lag), s = seePipes.state(); if (s.mode !== 'ar') return; W.track.push({ t: W.go ? (now - W.go) / 1000 : -1, e: s.cam.x - p.x, n: p.z - s.cam.z, h: ((s.cam.heading - p.hd) % 360 + 540) % 360 - 180, way: p.way, walk: p.walk }); }, 100);
};

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c0 = await b.newContext(), p0 = await c0.newPage(); await p0.goto(URL_ + '#preview&x=-120&z=525'); await p0.waitForFunction(() => window.seePipes && seePipes.state().lines > 0 && seePipes.state().terrain, null, { timeout: 60000 });
  const all = (await p0.evaluate(() => seePipes.lids(-120, 525, 500))).filter(l => /manhole/i.test(l.name)).sort((a, b) => a.x - b.x || a.z - b.z); await c0.close(); const rows = [];
  for (let run = 0; run < RUNS; run++) {
    let A, B; for (;;) { A = all[Math.floor(rnd() * all.length)]; const bs = all.filter(l => { const d = Math.hypot(l.x - A.x, l.z - A.z); return d > 18 && d < 32; }); if (bs.length) { B = bs[Math.floor(rnd() * bs.length)]; break; } }
    const dir = Math.atan2(B.x - A.x, A.z - B.z) * 180 / Math.PI, ab = Math.hypot(B.x - A.x, B.z - A.z), off = sign() * span(3, 7), sd = Math.sin(dir * Math.PI / 180), cd = Math.cos(dir * Math.PI / 180), F = { seed: Math.floor(1e6 * rnd()) + 1, x: A.x + 0.9 * Math.sin((dir + 200) * Math.PI / 180), z: A.z - 0.9 * Math.cos((dir + 200) * Math.PI / 180), dir, via: [(A.x + B.x) / 2 + off * cd, (A.z + B.z) / 2 + off * sd], to: [B.x - 0.9 * sd, B.z + 0.9 * cd], look: sign() * span(30, 70), eye: span(1.32, 1.5), lag: span(40, 110), fov: span(64, 75), zero: span(0, 360),
      compass: sign() * span(5, 15), metal: 6, gps: [sign() * span(1, 3), sign() * span(1, 3)], wander: 2.2, tau: 35, lids: all.filter(l => Math.hypot(l.x - A.x, l.z - A.z) < 90) };
    const c = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: OUT ? 2 : 1, hasTouch: true, permissions: ['camera', 'geolocation'], geolocation: { latitude: -27.53, longitude: 153.02, accuracy: 5 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(() => { try { localStorage.setItem('an-player', 'Tom'); } catch {} }); await p.addInitScript(world, F); await p.goto(URL_); await p.waitForTimeout(5000);
    // stand still and look about for 12 s (the lens and the delay come from this)
    await p.evaluate(() => { __w.sweep = performance.now(); }); await p.waitForTimeout(12000); const t1 = await p.evaluate(() => { const q = seePipes.track?.(); __w.sweep = 0; return q; }); if (OUT) await p.screenshot({ path: `${OUT}/${run + 1}-start.png` });
    // calibrate on the lid at your feet: aim the + at it and tap Mark
    await p.evaluate(() => document.getElementById('calBtn').click()); await p.waitForTimeout(400);
    const aim = async L => { const k = (await p.evaluate(() => seePipes.aim()))?.k ?? 0; await p.evaluate(([L, k]) => { const q = __w.pose(performance.now()), e = L.x - q.x, n = q.z - L.z, d = Math.hypot(e, n), g = seePipes.ground; __w.aim = [Math.atan2(e, n) * 180 / Math.PI, (Math.atan2(g(q.x, q.z) + __w.F.eye - g(L.x, L.z), d) + Math.atan(k)) * 180 / Math.PI]; }, [L, k]); await p.waitForTimeout(900); };
    const mark = async L => { await aim(L); await p.evaluate(() => document.getElementById('markBtn').click()); await p.waitForTimeout(300); const cs = await p.evaluate(() => seePipes.cands()); if (cs) { const i = cs.findIndex(k => Math.hypot(k.x - L.x, k.z - L.z) < 0.05); await p.evaluate(i => document.querySelector(`#calPick [data-pick="${i < 0 ? 'none' : i}"]`).click(), i); await p.waitForTimeout(200); } if (await p.evaluate(() => !!seePipes.cal().ask)) await p.evaluate(() => document.querySelector('#calAsk [data-ask="use"]').click()); await p.waitForTimeout(500); return p.evaluate(() => seePipes.state().note); };
    const note = await mark(A); if (OUT) await p.screenshot({ path: `${OUT}/${run + 1}-marked.png` }); await p.evaluate(() => { document.querySelector('#calFinish').click(); __w.aim = null; }); await p.waitForTimeout(600);
    const s0 = await p.evaluate(() => { const q = __w.track.slice(-3).pop(); __w.track.length = 0; __w.go = performance.now(); return q; });
    const time = 1000 * await p.evaluate(() => __w.time); await p.waitForTimeout(time / 3); if (OUT) await p.screenshot({ path: `${OUT}/${run + 1}-walking.png` }); await p.waitForTimeout(time * 2 / 3 + 3000);
    const T = await p.evaluate(() => __w.track), t2 = await p.evaluate(() => seePipes.track?.()), end = T[T.length - 1]; if (OUT) await p.screenshot({ path: `${OUT}/${run + 1}-end.png` });
    // sliding: how fast the lines move over the ground while you walk (they shouldn't at all), cm a second
    let slide = 0, k = 0; for (let i = 5; i < T.length; i++) if (T[i].walk) { slide += Math.hypot(T[i].e - T[i - 5].e, T[i].n - T[i - 5].n) / (T[i].t - T[i - 5].t); k++; } const worst = Math.max(...T.map(q => Math.hypot(q.e, q.n)));
    // then the lid at the other end, marked the same way
    await p.evaluate(() => document.getElementById('calBtn').click()); await p.waitForTimeout(400); const note2 = await mark(B); if (OUT) await p.screenshot({ path: `${OUT}/${run + 1}-second.png` }); const s2 = await p.evaluate(() => __w.track.slice(-3).pop()), len = await p.evaluate(() => __w.len);
    const r = { e2: Math.hypot(s2.e, s2.n), h2: Math.abs(s2.h), start: Math.hypot(s0.e, s0.n), h0: Math.abs(s0.h), end: Math.hypot(end.e, end.n), worst, slide: 100 * slide / k, h1: Math.abs(end.h) }; rows.push(r);
    console.log(`run ${run + 1}: GPS ${Math.hypot(...F.gps).toFixed(1)} m and compass ${F.compass.toFixed(0)}° out, phone at ${F.eye.toFixed(2)} m. Marked a lid (${r.start.toFixed(2)} m out, facing ${r.h0.toFixed(1)}° out), walked ${len.toFixed(0)} m: ${r.end.toFixed(1)} m out at the end, ${r.worst.toFixed(1)} at worst, sliding ${r.slide.toFixed(0)} cm/s, facing ${r.h1.toFixed(1)}° out. Marked the lid there: ${r.e2.toFixed(2)} m out, facing ${r.h2.toFixed(1)}° out, "${note2.slice(0, 60)}"`
      + (t2 ? `; delay ${(t2.lag * 1000).toFixed(0)} ms (gyro to camera ${F.lag.toFixed(0)}, plus the browser's own), lens ${(2 * Math.atan(Math.tan(34 * Math.PI / 180) / t2.lens) * 180 / Math.PI).toFixed(1)}° (is ${F.fov.toFixed(1)}), ${t2.ms.toFixed(1)} ms a picture, ${t2.n} pictures, following ${t2.live}` : '') + (errs.length ? '; PAGE ERRORS ' + errs.join(' | ') : '')); await c.close(); }
  const m = k => rows.reduce((s, r) => s + r[k], 0) / rows.length; console.log(`mean of ${rows.length}: ${m('end').toFixed(1)} m out after the walk, ${m('worst').toFixed(1)} at worst, sliding ${m('slide').toFixed(0)} cm/s, facing ${m('h0').toFixed(1)}° out before and ${m('h1').toFixed(1)}° after; with the second lid ${m('e2').toFixed(2)} m and ${m('h2').toFixed(1)}°`); await b.close();
})();
