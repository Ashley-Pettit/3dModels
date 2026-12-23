// Checks See the pipes' ground tracker (groundTracker, in ar/index.html) by itself, on made-up pictures of asphalt, concrete and grass: how far
// off it is after a walk, that it doesn't creep while you stand, and that it finds the lens and the picture's delay while you look about.
// No browser, no build. Usage: node tools/ar/track.cjs [walks, 6]. street.cjs tests the same thing in the page.
const fs = require('fs'), path = require('path'), html = fs.readFileSync(path.join(__dirname, '../../ar/index.html'), 'utf8');
const groundTracker = new Function(html.match(/<script id="tracker">([\s\S]*?)<\/script>/)[1] + '\nreturn groundTracker;')();
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const rad = d => d * Math.PI / 180;
const TS = 2048, TM = 0.0125;  // texture: 2048 px of 1.25 cm (25.6 m, repeating)
function blur(a, r) { const o = new Float32Array(a.length), t = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < TS; y++) { let s = 0; for (let k = -r; k <= r; k++) s += a[y * TS + ((k + TS) & 2047)]; for (let x = 0; x < TS; x++) { t[y * TS + x] = s / n; s += a[y * TS + ((x + r + 1) & 2047)] - a[y * TS + ((x - r + TS) & 2047)]; } }
  for (let x = 0; x < TS; x++) { let s = 0; for (let k = -r; k <= r; k++) s += t[((k + TS) & 2047) * TS + x]; for (let y = 0; y < TS; y++) { o[y * TS + x] = s / n; s += t[((y + r + 1) & 2047) * TS + x] - t[((y - r + TS) & 2047) * TS + x]; } } return o; }
const norm = (a, sd) => { let m = 0, s = 0; for (const v of a) m += v; m /= a.length; for (const v of a) s += (v - m) ** 2; s = Math.sqrt(s / a.length); for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) / s * sd; return a; };
const white = () => { const a = new Float32Array(TS * TS); for (let i = 0; i < a.length; i++) a[i] = rnd() - 0.5; return a; };
function texture(kind) { const K = { asphalt: [95, 9, 1, 4, 12, 5, 60], concrete: [165, 3.5, 1, 3, 10, 5, 80], grass: [90, 16, 1, 9, 8, 8, 50] }[kind];
  const a = norm(blur(white(), K[2]), K[1]), b = norm(blur(white(), K[4]), K[3]), c = norm(blur(white(), K[6]), K[5]), o = new Float32Array(TS * TS); for (let i = 0; i < o.length; i++) o[i] = K[0] + a[i] + b[i] + c[i];
  if (kind === "concrete") for (let j = 0; j < TS; j += 128) for (let i = 0; i < TS; i++) { o[j * TS + i] -= 40; o[i * TS + j] -= 40; } return o; }
const texAt = (T, x, y) => { x = x / TM; y = y / TM; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, i0 = i & 2047, i1 = (i + 1) & 2047, j0 = (j & 2047) * TS, j1 = ((j + 1) & 2047) * TS; return (T[j0 + i0] * (1 - u) + T[j0 + i1] * u) * (1 - v) + (T[j1 + i0] * (1 - u) + T[j1 + i1] * u) * v; };
// the camera's right, up, forward (east, north, up) for a heading, a dip below level and a roll, degrees
const basis = (hd, dip, roll) => { const h = rad(hd), p = rad(-dip), r = rad(roll), ch = Math.cos(h), sh = Math.sin(h), cp = Math.cos(p), sp = Math.sin(p), F = [sh * cp, ch * cp, sp], R0 = [ch, -sh, 0], U0 = [-sh * sp, -ch * sp, cp], c = Math.cos(r), s = Math.sin(r);
  return [R0[0] * c + U0[0] * s, R0[1] * c + U0[1] * s, R0[2] * c + U0[2] * s, U0[0] * c - R0[0] * s, U0[1] * c - R0[1] * s, U0[2] * c - R0[2] * s, ...F]; };
// a picture w x h (SS x SS rays a pixel) from C (east, north, height over the ground)
function render(T, w, h, fl, R, C, o = {}) { const SS = o.ss || 3, g = new Float32Array(w * h), sl = o.slope || [0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const a = (x - 0.5 + (i + 0.5) / SS - w / 2) / fl, b = (h / 2 - (y - 0.5 + (j + 0.5) / SS)) / fl, dx = R[0] * a + R[3] * b + R[6], dy = R[1] * a + R[4] * b + R[7], dz = R[2] * a + R[5] * b + R[8], dn = dz - sl[0] * dx - sl[1] * dy;
      if (dn > -0.02) { s += 200 + 25 * Math.sin(20 * Math.atan2(dx, dy)); continue; } const t = C[2] / -dn, ex = C[0] + dx * t, ny = C[1] + dy * t; let v = texAt(T, ex, ny);
      if (o.shadow) { const u = (ex - o.shadow[0]) * o.shadow[2] + (ny - o.shadow[1]) * o.shadow[3], q = (ex - o.shadow[0]) * -o.shadow[3] + (ny - o.shadow[1]) * o.shadow[2]; if (u > 0 && u < 1.7 && Math.abs(q) < 0.28 - 0.08 * Math.max(0, u - 1.3)) v *= 0.5; }
      s += v; } g[y * w + x] = Math.max(0, Math.min(255, s / (SS * SS) + (o.noise ?? 1) * gauss())); }
  if (o.quant !== false) for (let i = 0; i < g.length; i++) g[i] = Math.round(g[i]); return g; }
const W = 112, H = 200, FPS = 15, RUNS = +process.argv[2] || 6, kinds = ["asphalt", "concrete", "grass"], tex = kinds.map(texture), flP = 100 / Math.tan(rad(34)), start = s => { seed = s; for (let i = 0; i < 20; i++) rnd(); };
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
// a walk: standing 2 s, 21 m with a corner in it, standing again. The phone's held higher or lower than the 1.4 m it takes, which makes the way
// read long or short by as much: that's allowed for in what counts as off
let sum = 0, ms = 0, n = 0; for (let run = 0; run < RUNS; run++) { start(1000 + run * 77); const eye = 1.25 + 0.3 * rnd(), fov = 64 + 10 * rnd(), dip0 = 15 + 25 * rnd(), lag = 0.03 + 0.08 * rnd(), hd0 = 360 * rnd(), ph = [0, 0, 0].map(() => 6 * rnd()), SECS = 20, fl = 100 / Math.tan(rad(fov / 2)), tr = groundTracker(1.4), path = []; let e = 0, no = 0;
  const pose = t => { const w = t < 2 || t > SECS - 2 ? 0 : 1, tt = Math.max(0, Math.min(t, SECS - 2) - 2), turn = 60 * Math.max(0, Math.min(1, (tt - 6) / 3)), k = 2 * Math.PI * 0.9; return { w, a: rad(hd0 + turn), hd: hd0 + turn + 1.6 * w * Math.sin(k * t + ph[0]) + 6 * Math.sin(0.7 * t), dip: dip0 + 1.1 * w * Math.sin(2 * k * t + ph[1]) + 4 * Math.sin(0.5 * t), roll: 2 * Math.sin(0.4 * t) + w * Math.sin(k * t), bob: 0.022 * w * Math.sin(2 * k * t + ph[2]) }; };
  for (let t = 0; t <= SECS; t += 0.005) { const q = pose(t); path.push([e, no]); e += Math.sin(q.a) * 1.3 * 0.005 * q.w; no += Math.cos(q.a) * 1.3 * 0.005 * q.w; }
  let good = 0, all = 0, first = null, still = 0, last; for (let t = 0.3; t < SECS; t += 1 / FPS) { const tv = t - lag, q = pose(tv), P = path[Math.max(0, Math.round(tv / 0.005))], a = q.a + 0.4;
    const img = render(tex[run % 3], W, H, fl, basis(q.hd, q.dip, q.roll), [P[0], P[1], eye + q.bob], { ss: 2, noise: 1.2, shadow: run % 2 ? [P[0], P[1], Math.sin(a), Math.cos(a)] : null }), R = m => { const g = pose(m / 1000); return basis(g.hd, g.dip, g.roll); };
    const t0 = process.hrtime.bigint(), o = tr.step(img, W, H, flP, R(t * 1000 - tr.tune.lag * 1000), t * 1000, [0, 0], R, t > 2.6 && t < SECS - 1.6); ms += Number(process.hrtime.bigint() - t0) / 1e6; n++; all++; if (o.ok) good++; if (t < 2) still = Math.hypot(...tr.pos); last = P; }
  const k = 1.4 / eye, off = Math.hypot(tr.pos[0] - last[0] * k, tr.pos[1] - last[1] * k); sum += off / 20.8;
  ok(off < 2 && still < 0.06 && good > 0.95 * all, `${kinds[run % 3].padEnd(8)} walked 21 m${run % 2 ? ', your shadow in view' : ''}: ${off.toFixed(2)} m off (phone at ${eye.toFixed(2)} m), crept ${(100 * still).toFixed(1)} cm standing, knew ${(100 * good / all).toFixed(0)}% of the time; delay ${(lag * 1000).toFixed(0)} ms, found ${(tr.tune.lag * 1000).toFixed(0)}`); }
console.log(`     ${(100 * sum / RUNS).toFixed(1)}% of the way off on average, ${(ms / n).toFixed(1)} ms a picture`);
// standing and looking about for 25 s, the phone swinging round you at arm's length and its lens steadying out most of a hand's shake
for (const [run, fov] of [[0, 72], [1, 65], [2, 76]]) { start(700 + run * 12345); const lag = 0.04 + 0.03 * run, fl = 100 / Math.tan(rad(fov / 2)), eye = 1.4, tr = groundTracker(1.4), sh = t => [0.5 * Math.sin(9 * t) + 0.3 * Math.sin(14 * t + 1), 0.4 * Math.sin(11 * t + 2)], at = t => { const s = sh(t); return [35 * Math.sin(0.8 * t) + s[0], 30 + 9 * Math.sin(0.6 * t) + s[1], 3 * Math.sin(0.5 * t)]; }, R = m => basis(...at(m / 1000));
  for (let t = 0.3; t < 25; t += 1 / FPS) { const tv = t - lag, q = at(tv), y = rad(q[0]), s = sh(tv); tr.step(render(tex[run], W, H, fl, basis(q[0] - 0.7 * s[0], q[1] - 0.7 * s[1], q[2]), [0.45 * Math.sin(y), 0.45 * Math.cos(y), eye], { ss: 2, noise: 1.2 }), W, H, flP, R(t * 1000 - tr.tune.lag * 1000), t * 1000, [0, 0], R); }
  const found = 2 * Math.atan(100 / flP / tr.tune.lens) * 180 / Math.PI; ok(Math.abs(found - fov) < 1.5, `${kinds[run].padEnd(8)} looking about: lens ${fov}° wide, found ${found.toFixed(1)} (it starts from 68); delay ${(lag * 1000).toFixed(0)} ms, found ${(tr.tune.lag * 1000).toFixed(0)}`); }
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
