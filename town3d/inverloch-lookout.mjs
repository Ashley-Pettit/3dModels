// Eagles Nest's lookout and the park behind it, as they were rebuilt in 2026 (Ash, 23 December 2026: "Polish the lookout to eagles nest, the carpark near it
// and the RACV club"). It reopened in September 2026: a walkway of dark steel grating rises over the scrub between hardwood battens, to a deck that opens out
// like a fan, with a curved steel rail between hardwood posts, facing the stack.
//
// What it's from: photos in the South Gippsland Sentinel-Times, 9 September 2026 (one from the air), and Parks Victoria's drawing of the lookout, looked at and drawn
// by hand; no picture of anyone's is in here. The path out to it is OpenStreetMap's (way 385035466, ODbL). Where the round of concrete, the lawns and the second,
// smaller lookout on the west side go is worked out from the photo from the air: good to 3 metres or so. Not here: the artwork (it's the Bunurong artists' own),
// and the shelter that was to come in late October 2026 (no photo of it was found). The car park is inverloch-lots.mjs's.
import { westKit, inside, toLine, smooth, latLon } from "./west-kit.mjs?v=1";

const START = [-5194, 3654.7], DIP = [-5186, 3661.5], BEND = [-5180.3, 3672.5], NECK = [-5174.8, 3685], T = (() => { const dx = NECK[0] - BEND[0], dz = NECK[1] - BEND[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();
export const WALK = smooth([START, DIP, BEND, NECK], 6), WIDE = 2.7;
const local = ([a, b]) => [NECK[0] + T[0] * a - T[1] * b, NECK[1] + T[1] * a + T[0] * b];
// the deck: a metres out from the walkway's end, b to the right of it
export const DECK = smooth([[0, -1.35], [2.6, -2.1], [5, -3.9], [7.4, -5], [9.7, -4.3], [11.2, -2.2], [11.7, .2], [11.1, 2.6], [9.4, 4.4], [7.1, 4.7], [4.8, 3.6], [2.5, 2.1], [0, 1.35]].map(local), 3);
export const PLAZA = { at: [-5261, 3587.5], r: 5.6 };
export const SECOND = [-5281.5, 3617.5];
const FORK = [-5259.5, 3611.5];
export const PATHS = [
  smooth([[-5281, 3581.5], [-5275, 3591], [-5268.5, 3601.5], FORK], 5), smooth([[-5262.5, 3592.5], [-5262.6, 3601], FORK], 4), smooth([[-5273.5, 3575.5], [-5269, 3580.5], [-5265.5, 3584]], 4), smooth([[-5256, 3587], [-5251, 3586], [-5246.5, 3583.6]], 4),
  smooth([FORK, [-5268, 3615], [-5276.5, 3616], [-5280.5, 3616.3]], 4), smooth([FORK, [-5255.2, 3613.6], [-5229, 3632], [-5202.5, 3649.7], START], 5)];
const LAWNS = [[[-5284, 3589.5], [-5277.8, 3584.3], [-5262.8, 3606.5], [-5265, 3612.2], [-5277, 3614], [-5288.5, 3603], [-5288, 3598]], [[-5269.2, 3573.2], [-5262, 3566.5], [-5251, 3568], [-5247.6, 3579], [-5248.2, 3598], [-5257, 3608.5], [-5264.5, 3602], [-5276.4, 3583.6]]];
// the scrub: thick over the headland, both sides of the path, and round the car park
export const SCRUB = [[[-5277, 3622.5], [-5262, 3615], [-5200, 3654], [-5183, 3676], [-5179, 3701], [-5191, 3704], [-5216, 3694], [-5246, 3668], [-5268, 3641]], [[-5254, 3611], [-5246, 3600], [-5243, 3588], [-5236, 3592], [-5214, 3612], [-5195, 3640], [-5175, 3668], [-5165.5, 3688], [-5164.5, 3700], [-5172, 3700], [-5176, 3676], [-5189, 3652], [-5214, 3638]],
  [[-5262, 3530], [-5258, 3548], [-5262, 3563], [-5250, 3565.5], [-5245, 3577], [-5241.5, 3560], [-5244, 3538], [-5251, 3522]], [[-5343, 3553], [-5325, 3567], [-5305, 3588.5], [-5292, 3602.5], [-5293, 3614], [-5307, 3613], [-5327, 3598], [-5349, 3570]], [[-5319.5, 3541], [-5304, 3530], [-5291, 3525], [-5276, 3524], [-5262, 3528], [-5268, 3533.5], [-5281, 3529], [-5293, 3530], [-5302, 3534.5], [-5316, 3551], [-5321.5, 3551.5]]];
const nearPath = (x, z) => Math.min(...PATHS.map(p => toLine(p, x, z)));
// the model's own paths and trees there: taken out in convex pieces (the car park has its own)
export const clearings = [[[-5276, 3578], [-5262, 3566], [-5247.5, 3566], [-5247.5, 3582], [-5250, 3600], [-5264, 3614], [-5285, 3603], [-5285, 3590]], [[-5264, 3614], [-5250, 3600], [-5186, 3645], [-5178, 3662], [-5188, 3667]], [[-5188, 3667], [-5178, 3658], [-5164, 3690], [-5165, 3700], [-5176, 3700]]].map(r => ({ latLon: r.map(latLon), roads: true }));
export const gone = () => false;
export const noPeople = (x, z) => x > -5300 && x < -5155 && z > 3560 && z < 3710;

export function installLookout(THREE, m, { grid } = {}) {
  const K = westKit(THREE, m, 2026), { rnd, ground, solid, tri, quad, up, rgb, box, beam, bar } = K;
  const HARD = 0xa9552f, POST = 0x7d4a30, STEEL = 0x2f3d49, GRATE = 0x54595c, TEA = [0x55683a, 0x64783f, 0x48592f, 0x72814d, 0x5b6b46];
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

  // ---- the park behind: lawns, gravel, a round of pale concrete with curved seats, and the smaller lookout on the west side
  for (const r of LAWNS) K.lay(smooth(r, 3, true), .035, 0x6f9440); for (const p of PATHS) K.path(p, 2.1, .06, 0xc2aa83);
  const { at: C, r: R } = PLAZA, round = (r, n = 40) => Array.from({ length: n }, (_, i) => [C[0] + Math.cos(i / n * 6.2832) * r, C[1] + Math.sin(i / n * 6.2832) * r]); K.lay(round(R), .09, 0xd3cbbd); K.lay(round(R - 1.9), .105, 0xc3b6a3); K.lay(round(1.5), .12, 0xddd6c9);
  const arc = (a0, a1, r, w, h, hex) => { const n = Math.ceil((a1 - a0) * r / .5), p = (a, q) => [C[0] + Math.cos(a) * q, C[1] + Math.sin(a) * q], g = ground(...p((a0 + a1) / 2, r)) + .08; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, c = [p(a, r), p(b, r), p(b, r + w), p(a, r + w)]; K.slab(c, g - .2, g + h - .06, 0xb9b0a2, 0xb9b0a2); K.slab(K.grow(c, i % 2 ? -.012 : -.012), g + h - .05, g + h, HARD, HARD); } const ring = []; for (let i = 0; i <= 6; i++) ring.push(p(a0 + (a1 - a0) * i / 6, r)); for (let i = 6; i >= 0; i--) ring.push(p(a0 + (a1 - a0) * i / 6, r + w)); grid?.polygon(ring); };
  arc(-1.05, .1, 3.75, .5, .46); arc(.75, 1.35, 3.75, .5, .46); arc(2.55, 3.45, 3.75, .5, .46);
  { const s = SECOND, pad = Array.from({ length: 18 }, (_, i) => [s[0] + Math.cos(i * .349) * 3.1, s[1] + Math.sin(i * .349) * 2.5]); K.lay(pad, .075, 0xc2aa83); const e = Array.from({ length: 13 }, (_, i) => { const a = .55 + i * .19; return [s[0] + Math.cos(a) * 2.9, s[1] + Math.sin(a) * 2.3]; }), y = Math.max(...e.map(p => ground(...p)));
    e.forEach((p, i) => { if (i % 3 === 0) box(p, [1, 0], .16, y + 1.12 - ground(...p) + .4, .16, ground(...p) - .4, POST); const q = e[i + 1]; if (!q) return; for (const h of [1.05, .72, .4]) beam([p[0], y + h, p[1]], [q[0], y + h, q[1]], h > 1 ? .055 : .018, STEEL, 1, h > 1 ? .02 : .018); grid?.polygon([p, q, [q[0], q[1] + .15], [p[0], p[1] + .15]]); });
    box([s[0] + .4, s[1] - .6], [1, 0], 1.8, .07, .42, ground(s[0] + .4, s[1] - .6) + .45, HARD); for (const d of [-.7, .7]) box([s[0] + .4 + d, s[1] - .6], [1, 0], .1, .5, .36, ground(s[0] + .4 + d, s[1] - .6) - .04, POST); }
  const signs = solid.P.length; for (const [x, z, a] of [[-5276.6, 3580, .7], [-5196.4, 3651, 2.5]]) { const g = ground(x, z), ax = [Math.cos(a), Math.sin(a)]; for (const d of [-.5, .5]) box([x + ax[0] * d, z + ax[1] * d], ax, .1, 1.55, .1, g - .3, POST); box([x, z], ax, 1.2, .62, .05, g + .62, 0x33454f); box([x, z], ax, 1.08, .3, .07, g + .85, 0xcfd6d2); grid?.polygon([[-.6, -.1], [.6, -.1], [.6, .1], [-.6, .1]].map(([p, q]) => [x + ax[0] * p - ax[1] * q, z + ax[1] * p + ax[0] * q])); }

  // ---- coast tea-tree and saltbush, packed the way the wind packs it: low at the edges, never over the paths or the deck
  let bushes = 0; for (const ring of SCRUB) { const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), S = 2.7;
    for (let z = z0; z < z1; z += S) for (let x = x0 + (Math.round((z - z0) / S) % 2) * S / 2; x < x1; x += S) { const X = x + (rnd() - .5) * 1.6, Z = z + (rnd() - .5) * 1.6; if (!inside(ring, X, Z)) continue; const g = ground(X, Z); if (g < 36 || Math.abs(g - ground(X + 2, Z)) + Math.abs(g - ground(X, Z + 2)) > 4) continue;
      const d = Math.min(nearPath(X, Z), Math.hypot(X - SECOND[0], Z - SECOND[1]) - 3), w = toLine(WALK, X, Z), k = DECK.reduce((n, p) => Math.min(n, Math.hypot(p[0] - X, p[1] - Z)), 99), on = inside(DECK, X, Z); if (on || d < 2.2 || w < 2.8 || k < 1.6 || Math.hypot(X + 5316.6, Z - 3541.6) < 4.5 || Math.hypot(X + 5323, Z - 3535) < 5) continue;
      const near = Math.min(d, w, k), r = Math.min(1.5 + rnd() * .9, .6 + (near - 1.2) * .75), h = Math.min(1 + rnd() * 1.1, .5 + near * .28, w < 7 ? level(0) + 1.1 - g + Math.max(0, w - 3) * .35 : 9, k < 7 ? y1 + .3 - g : 9); if (h < .3) continue; K.lump(X, g + h * .42, Z, r * 1.12, h * .72, r, TEA[Math.floor(rnd() * 5)]); bushes++; } }
  const tris = K.finish();
  const deckAt = (x, z) => { if (x < -5197 || x > -5160 || z < 3651 || z > 3700) return null; if (inside(DECK, x, z)) return y1; let best = null; for (let i = 0; i + 1 < WALK.length; i++) { const [ax, az] = WALK[i], [bx, bz] = WALK[i + 1], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l2)); if (Math.hypot(x - ax - ux * t, z - az - uz * t) < WIDE / 2 + .05) best = Math.max(best ?? -1e9, level(run[i] + Math.sqrt(l2) * t)); } return best; };
  return { deckAt, y: [y0, y1], bushes, triangles: tris };
}
