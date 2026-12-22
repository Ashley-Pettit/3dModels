// The ride of someone in another player's car (app.html's townGlide), over connections like the real ones: two message brokers, one slower,
// words that come late, in bunches or not at all. Checks that the car never jumps back, and how evenly it moves from frame to frame.
import fs from "node:fs"; import test from "node:test"; import assert from "node:assert/strict";
const src = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = src.indexOf("  const townGlide = {"), j = src.indexOf("  const TOWN_BROKERS", i);
const townGlide = new Function(src.slice(i, j) + "; return townGlide;")();
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// the driver: 70 km/h or so round bends, a hard stop at 24 s, off again at 28 s
const drive = () => { const P = []; let x = 0, z = 0, h = 0, v = 0; for (let t = 0; t < 40; t += 0.001) { const want = t > 24 && t < 28 ? 0 : 19 + 4 * Math.sin(t * 0.7); v += Math.max(-0.02, Math.min(0.008, want - v)); h += v > 1 ? 0.5 * Math.sin(t * 0.9) * 0.001 : 0; x += Math.sin(h) * v * 0.001; z += Math.cos(h) * v * 0.001; P.push([x, z, h, v]); } return P; };
const words = (P, net, seed) => { const R = rng(seed), out = [], last = [0, 0]; let still = 0, prev = null;
  for (let t = 0; t < 39.9; t += 0.1 + R() * 0.017) { const [x, z, h] = P[Math.round(t * 1000)], w = { x: Math.round(x * 100) / 100, y: 0, z: Math.round(z * 100) / 100, h: Math.round(wrap(h) * 1000) / 1000, p: 0, r: 0, k: "car", ts: Math.round(t * 1000 + 9.99e6) % 1e7 };
    const moved = !prev || Math.hypot(w.x - prev.x, w.z - prev.z) > 0.04; still = moved ? 0 : still + 1; if (!moved && still > 2) continue; prev = w;
    net.forEach(([base, jit, stall], b) => { let at = t + base + R() * jit + (R() < stall ? 0.35 : 0); at = Math.max(at, last[b] + 0.0005); last[b] = at; out.push([at, w]); }); }
  return out.sort((a, b) => a[0] - b[0]); };
const watch = (W, place, seed) => { const R = rng(seed), F = []; let n = 0; for (let t = 0.5; t < 39; t += 1 / 60 + (R() < 0.05 ? 1 / 60 : 0)) { while (n < W.length && W[n][0] <= t) { place.word(W[n][1], W[n][0]); n++; } const s = place.at(t); if (s && t > 4) F.push([t, s.x, s.z, s.h]); } return F; };
// how it moves along the way it's facing (m/s), and how much that changes from one frame to the next (m/s each second)
const score = F => { let back = 0, jerk = [], pv = null; for (let k = 1; k < F.length; k++) { const d = F[k][0] - F[k - 1][0], h = F[k][3], v = ((F[k][1] - F[k - 1][1]) * Math.sin(h) + (F[k][2] - F[k - 1][2]) * Math.cos(h)) / d; if (v < -1) back++; if (pv != null) jerk.push(Math.abs(v - pv)); pv = v; } jerk.sort((a, b) => a - b); return { back, typical: Math.sqrt(jerk.reduce((a, b) => a + b * b, 0) / jerk.length), worst: jerk[Math.floor(jerk.length * 0.99)] }; };
const now2 = () => { const G = {}; let last = null; return { word: (w, t) => { if (townGlide.old(last, w.ts)) return; last = w.ts; townGlide.add(G, w, t); }, at: t => townGlide.at(G, t), G }; };
// as it was: the newest word to come, carried on from when it came
const before = () => { let b = null, o = null; return { word: (w, t) => { if (b && b.ts === w.ts) return; const s = { ...w, t }, pv = b && t - b.t < 1.5 ? b : null; if (pv) { const dt = Math.max(0.04, ((w.ts - pv.ts + 1e7) % 1e7) / 1000), e = 0.6; if (dt < 1.2) { for (const [k, a] of [["vx", "x"], ["vz", "z"]]) s[k] = (pv[k] || 0) + ((s[a] - pv[a]) / dt - (pv[k] || 0)) * e; s.vh = (pv.vh || 0) + (wrap(s.h - pv.h) / dt - (pv.vh || 0)) * e; } } b = s; },
  at: t => { if (!b) return null; const ag = t - b.t, age = ag < 0.3 ? ag + 0.08 : Math.max(0, 0.38 - (ag - 0.3) * 2), T = { x: b.x + (b.vx || 0) * age, z: b.z + (b.vz || 0) * age, h: b.h + (b.vh || 0) * age }; if (!o) return o = { ...T, t }; const e = 1 - Math.exp(-(t - o.t) * 12); return o = { x: o.x + (T.x - o.x) * e, z: o.z + (T.z - o.z) * e, h: o.h + wrap(T.h - o.h) * e, t }; } }; };
// (what the driver's own screen shows, for comparison: braking and setting off change its speed too)
const truth = P => score(watch([], { word() {}, at: t => { const i = Math.floor(t * 1000), f = t * 1000 - i, [x, z, h] = P[i], q = P[i + 1]; return { x: x + (q[0] - x) * f, z: z + (q[1] - z) * f, h }; } }, 3));
const NETS = { "good wifi": [[0.05, 0.02, 0], [0.09, 0.03, 0]], "two brokers, one slower": [[0.06, 0.04, 0], [0.28, 0.08, 0]], "mobile data": [[0.09, 0.12, 0.02], [0.32, 0.15, 0.02]], "poor signal": [[0.15, 0.25, 0.06], [0.45, 0.3, 0.06]] };
for (const [name, net] of Object.entries(NETS)) test(name, () => { const P = drive(), W = words(P, net, 7), n = now2(), a = score(watch(W, before(), 3)), b = score(watch(W, n, 3));
  console.log(`${name} (driver's own ${truth(P).typical.toFixed(2)}): rolled back ${a.back} frames, now ${b.back}; speed wobble a frame ${a.typical.toFixed(2)} m/s, now ${b.typical.toFixed(2)}; worst ${a.worst.toFixed(2)}, now ${b.worst.toFixed(2)}; behind ${n.G.back.toFixed(2)} s`);
  assert.equal(b.back, 0); assert.ok(b.typical < a.typical / 2.5 && b.typical < 1); });
test("stops where the driver stops", () => { const P = drive(), W = words(P, NETS["mobile data"], 11), F = watch(W, now2(), 3), at = F.find(f => f[0] > 27.5), [x, z] = P[27500]; assert.ok(Math.hypot(at[1] - x, at[2] - z) < 0.1); });
test("nothing heard: it eases to a stop, no more than 0.7 s further on", () => { const P = drive(), W = words(P, NETS["good wifi"], 5).filter(w => w[0] < 15), F = watch(W, now2(), 3), a = F.find(f => f[0] > 15.2), b = F.at(-1); assert.ok(Math.hypot(a[1] - b[1], a[2] - b[2]) < 20); });
