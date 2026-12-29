// Eagles Nest's lookout, as it was rebuilt in 2026 (Ash, 23 December 2026: "Polish the lookout to eagles nest, the carpark near it
// and the RACV club"). It reopened in September 2026: a walkway of dark steel grating rises over the scrub between hardwood battens, to a deck that opens out
// like a fan, with a curved steel rail between hardwood posts, facing the stack.
//
// What it's from: photos in the South Gippsland Sentinel-Times, 9 September 2026 (one from the air), and Parks Victoria's drawing of the lookout, looked at and drawn
// by hand; no picture of anyone's is in here. Where it stands is off the state's aerial and Rod's photos of 28 December 2026. Everything behind it (the path, the lawns, the shelter, the small lookout,
// the car park and the bush) is inverloch-eagles.mjs's.
import { westKit, inside, smooth, latLon } from "./west-kit.mjs?v=2";

// (moved on 29 December 2026: Rod's photos of the day before know where he stood, and the state's aerial has the old lookout and the path. It was 6 to 10 m too far north and east, and bent: it's straight)
const START = [-5186.4, 3675], NECK = [-5177.6, 3690.3], T = (() => { const dx = NECK[0] - START[0], dz = NECK[1] - START[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
export const WALK = Array.from({ length: 9 }, (_, i) => [START[0] + (NECK[0] - START[0]) * i / 8, START[1] + (NECK[1] - START[1]) * i / 8]), WIDE = 2.4;
const local = ([a, b]) => [NECK[0] + T[0] * a - T[1] * b, NECK[1] + T[1] * a + T[0] * b];
// the deck: a metres out from the walkway's end, b to the right of it
export const DECK = smooth([[0, -1.35], [2.6, -2.1], [5, -3.9], [7.4, -5], [9.7, -4.3], [11.2, -2.2], [11.7, .2], [11.1, 2.6], [9.4, 4.4], [7.1, 4.7], [4.8, 3.6], [2.5, 2.1], [0, 1.35]].map(local), 3);
// what the model has under it goes (its path and its trees), in convex pieces. The rest of the headland's is inverloch-eagles.mjs's
export const clearings = [[[-5190, 3676], [-5183, 3672], [-5173, 3688], [-5181, 3693]], [[-5181, 3693], [-5173, 3688], [-5163.6, 3698], [-5170, 3706], [-5179, 3703]]].map(r => ({ latLon: r.map(latLon), roads: true }));
export const gone = () => false;
export const noPeople = (x, z) => x > -5200 && x < -5155 && z > 3665 && z < 3712;

export function installLookout(THREE, m, { grid } = {}) {
  const K = westKit(THREE, m, 2026), { rnd, ground, solid, tri, quad, up, rgb, box, beam, bar } = K;
  const HARD = 0x75503a, POST = 0x553c2e, STEEL = 0x2f3d49, GRATE = 0x54595c;
  // ---- the walkway climbs from the ground to the deck, 2 metres or so over the scrub
  let far = 0; const run = WALK.map((p, i) => i ? far += Math.hypot(p[0] - WALK[i - 1][0], p[1] - WALK[i - 1][1]) : 0), y0 = ground(...START) + .09;
  const side = WALK.map((p, i) => { const a = WALK[Math.max(0, i - 1)], b = WALK[Math.min(WALK.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), off = (i, s) => [WALK[i][0] + side[i][0] * s * WIDE / 2, WALK[i][1] + side[i][1] * s * WIDE / 2];
  // (it climbs quickest at the start, and always clears the ground each side of it by 25 cm)
  const under = Math.max(...DECK.map(p => ground(...p))), y1 = Math.max(y0 + 1.7, under + .75), STEPS = 36, rise = Array.from({ length: STEPS + 1 }, (_, k) => { const d = far * k / STEPS; let i = 0; while (i < run.length - 2 && run[i + 1] < d) i++; const t = (d - run[i]) / (run[i + 1] - run[i]), hit = [-1.25, -.6, 0, .6, 1.25].map(s => { const p = off(i, s), q = off(i + 1, s); return ground(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); }); return Math.max(y0 + (y1 - y0) * (1 - (1 - k / STEPS) ** 1.6), Math.max(...hit) + (k ? .25 : .09)); });
  for (let k = STEPS; k > 0; k--) rise[k - 1] = Math.max(rise[k - 1], rise[k] - .17);  // (no steeper than one in six where the ground makes it climb)
  const level = d => { const f = Math.max(0, Math.min(STEPS, d / far * STEPS)), i = Math.min(STEPS - 1, f | 0); return rise[i] + (rise[i + 1] - rise[i]) * (f - i); };
  for (let i = 0; i + 1 < WALK.length; i++) { const V = (p, h) => [p[0], h, p[1]], a = level(run[i]), b = level(run[i + 1]), n = 3; for (let k = 0; k < n; k++) { const mixp = (j, s, t) => { const p = off(i, s), q = off(i + 1, s); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }, h = t => a + (b - a) * t, t0 = k / n, t1 = (k + 1) / n - .008; quad(solid, V(mixp(0, 1, t0), h(t0)), V(mixp(0, 1, t1), h(t1)), V(mixp(0, -1, t1), h(t1)), V(mixp(0, -1, t0), h(t0)), rgb(GRATE, .94 + rnd() * .1)); }
    for (const s of [1, -1]) { const p = off(i, s), q = off(i + 1, s); beam([p[0], a - .1, p[1]], [q[0], b - .1, q[1]], .05, STEEL, 1, .12); } }
  // (hardwood battens each side, a post every couple of metres, and steel legs)
  for (const s of [1, -1]) { let next = 0; const N = Math.round(far / .155); for (let k = 0; k <= N; k++) { const d = far * k / N; let i = 0; while (i < run.length - 2 && run[i + 1] < d) i++; const t = (d - run[i]) / (run[i + 1] - run[i]), p = off(i, s), q = off(i + 1, s), x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, y = level(d), u = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...u), ax = [u[0] / l, u[1] / l];
      if (d >= next - .01) { next += far / 15; box([x, z], ax, .19, 1.32, .19, y - .12, POST); box([x, z], ax, .2, .02, .2, y + 1.2, HARD, 1.12); if (y - ground(x, z) > .5) K.pole(x, z, ground(x, z) - .4, y - .1, .07, STEEL); } else box([x, z], ax, .068, 1.04, .042, y - .03, HARD, .84 + rnd() * .32); }
    for (let i = 0; i + 1 < WALK.length; i++) { const p = off(i, s), q = off(i + 1, s), o = [side[i][0] * s * .05, side[i][1] * s * .05]; beam([p[0] + o[0], level(run[i]) + .8, p[1] + o[1]], [q[0] + o[0], level(run[i + 1]) + .8, q[1] + o[1]], .025, STEEL); const w = side[i].map(v => v * s * .12); grid?.polygon([p, q, [q[0] + w[0], q[1] + w[1]], [p[0] + w[0], p[1] + w[1]]]); } }
  // ---- the deck, its joists showing through the grating as paler strips
  for (const f of K.cut(DECK)) { up(solid, ...f.map(p => [p[0], y1, p[1]]), rgb(GRATE)); up(solid, ...f.map(p => [p[0], y1 - .06, p[1]]), rgb(STEEL, .6)); }
  for (let a = 1.4; a < 11.4; a += 1.45) { const hit = []; for (let i = 0; i < DECK.length; i++) { const q = p => [(p[0] - NECK[0]) * T[0] + (p[1] - NECK[1]) * T[1], -(p[0] - NECK[0]) * T[1] + (p[1] - NECK[1]) * T[0]], [A, B] = [q(DECK[i]), q(DECK[(i + 1) % DECK.length])]; if ((A[0] > a) !== (B[0] > a)) hit.push(A[1] + (B[1] - A[1]) * (a - A[0]) / (B[0] - A[0])); }
    if (hit.length > 1) { const [b0, b1] = [Math.min(...hit) + .1, Math.max(...hit) - .1], P = (u, v) => { const p = local([u, v]); return [p[0], y1 + .012, p[1]]; }; up(solid, P(a, b0), P(a + .1, b0), P(a + .1, b1), rgb(0x7d8386)); up(solid, P(a, b0), P(a + .1, b1), P(a, b1), rgb(0x7d8386)); } }
  const edge = DECK, E = edge.length - 1; let along = 0, post = 0;
  for (let i = 0; i < E; i++) { const p = edge[i], q = edge[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    beam([p[0], y1 - .14, p[1]], [q[0], y1 - .14, q[1]], .05, STEEL, 1, .15); beam([p[0], y1 + 1.08, p[1]], [q[0], y1 + 1.08, q[1]], .075, STEEL, 1.25, .022); beam([p[0], y1 + .1, p[1]], [q[0], y1 + .1, q[1]], .02, STEEL);
    for (let d = (.14 - along % .14) % .14; d < l; d += .14) bar(p[0] + u[0] * d, p[1] + u[1] * d, y1 + .1, y1 + 1.06, .011, STEEL); along += l;
    if (along >= post) { post = along + 2.3; const g = ground(...q); box(q, u, .19, 1.3, .19, y1 - .12, POST); box(q, u, .205, .025, .205, y1 + 1.18, HARD, 1.15); K.pole(q[0] - (q[0] - local([6, 0])[0]) * .12, q[1] - (q[1] - local([6, 0])[1]) * .12, Math.max(g, y1 - 14) - .5, y1 - .1, .1, STEEL); }
    const n = [u[1] * .12, -u[0] * .12]; grid?.polygon([p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]); }
  // (two sloping panels on the rail, about the view: nothing you could read from here)
  for (const [a, b] of [[10.6, -2.4], [10.5, 2.7]]) { const c = local([a, b]), v = [-T[1], T[0]], P = (s, t, h) => [c[0] + v[0] * s - T[0] * t, y1 + h, c[1] + v[1] * s - T[1] * t]; quad(solid, P(-.6, 0, 1.2), P(.6, 0, 1.2), P(.6, .5, .98), P(-.6, .5, .98), rgb(0xd8dcd8)); quad(solid, P(-.52, .07, 1.18), P(.1, .07, 1.18), P(.1, .43, 1.02), P(-.52, .43, 1.02), rgb(0x5f8b9a)); quad(solid, P(-.6, 0, 1.17), P(.6, 0, 1.17), P(.6, .5, .95), P(-.6, .5, .95), rgb(STEEL)); }

  const tris = K.finish();
  const deckAt = (x, z) => { if (x < -5190 || x > -5162 || z < 3672 || z > 3706) return null; if (inside(DECK, x, z)) return y1; let best = null; for (let i = 0; i + 1 < WALK.length; i++) { const [ax, az] = WALK[i], [bx, bz] = WALK[i + 1], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l2)); if (Math.hypot(x - ax - ux * t, z - az - uz * t) < WIDE / 2 + .05) best = Math.max(best ?? -1e9, level(run[i] + Math.sqrt(l2) * t)); } return best; };
  return { deckAt, y: [y0, y1], triangles: tris };
}
