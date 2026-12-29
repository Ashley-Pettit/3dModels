// What's along the kerb in front of the pie shop, the agency and Benny's in A'Beckett Street (Rod's photos of 14 December 2026): the kerb comes out into the street there, with a long garden bed down
// it, a brick path through to the road, four flagpoles, tables, the post box and the phone. The town had parking bays right up to the footpath.
//
// The kerb itself, the footpath behind it and the flagpoles are the town centre's (app.html, abRowIn: "The kerb in front of the row"). This is what stands on them, measured as the town centre measures the
// street: `at(s, m)` is s metres east along its middle line and m metres south of it. How far along each thing is comes from the photos, lined up with each other; how far out is off the state's aerial.
//
// Guesses: how deep the beds are, what the plants are called, and which way the phone faces.
// Left out: everybody at the tables, the red umbrella in the arcade's mouth, the phone company's name, and the paint on the road.
//
// The town's own places: metres, x to the east and z to the south.
import { inside, line, four } from "./inverloch-kit.mjs?v=14";
import { scrub } from "./inverloch-scrub.mjs?v=3";

// the street's middle line (INV_TOWN's, the widest one), in the town centre's own metres, and those as the town's
const MID = [[55, 40.36], [40.3, 38.4], [31.7, 37.4], [-4.6, 33.2], [-44.5, 28.6]], town = (x, z) => [-196.78 + x * 1.0013, -387.42 + z * 1.00424];
export const at = (s, m) => { const i = Math.max(0, MID.findIndex(([x], k) => k + 1 < MID.length && s <= x && s >= MID[k + 1][0])), [ax, az] = MID[i], [bx, bz] = MID[i + 1], k = (bz - az) / (bx - ax), h = Math.hypot(1, k); return town(s - k / h * m, az + (s - ax) * k + m / h); };
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// how far out the kerb is, as app.html has it
export const KERB = s => 10 - (1.6 + 1.7 * ease((s - 11.2) / 3.8)), END = 33.6;
// PATH: what the boxes stand from. PAVED: how high the paving is over the land, and LAY: 2 cm over that (the kit lays its ground 3.5 cm higher than it's told)
const PATH = .28, PAVED = .26, LAY = PAVED + .02 - .035, run = (s0, s1, m, n = 1) => Array.from({ length: n + 1 }, (_, i) => { const s = s0 + (s1 - s0) * i / n; return at(s, typeof m === "function" ? m(s) : m); });
// ---- the beds, from the crossing's own bed to the brick path, and from there round to where the kerb goes back in; the pit's lid; the path
const BACK = 8.7, INNER = s => KERB(s) + .26, bed = (s0, s1, n) => [...run(s0, s1, INNER, n), ...run(s1, s0, BACK)];
export const BEDS = [bed(33.58, 20.5, 1), bed(17.6, 12.9, 9)], PIT = [33.2, 31.7], WAY = [17.6, 20.5];
export const TABLES = [[32.5, 9.75], [21.7, 9.6], [16.9, 9.6], [13.9, 9.6]], BOLLARDS = [[33.25, 8.72], [31.65, 8.72], [42.75, 10.3], [37.85, 10.3]], BOX = [27.1, 9.3], WIFI = [26.62, 9.35], PHONE = [26.05, 9.4], ZONE = [13.6, 8.35];
const near = (x, z, L, r) => L.some(([s, m]) => { const p = at(s, m); return Math.hypot(x - p[0], z - p[1]) < r; });
export const noPeople = (x, z) => x < -152 && x > -187 && z < -336 && z > -348 && (near(x, z, TABLES, 1.3) || near(x, z, [...BOLLARDS, BOX, WIFI, PHONE, ZONE], .6) || BEDS.some(B => inside(B, x, z)));
export const gone = () => false, clearings = [];

export const art = {
  post: [.5, .5, 60, (g, w, h, { box, text }) => { box("#b8232c", -2, -2, w + 4, h + 4); text("POST", w * .5, h * .55, h * .5, w * .9, "#f3f1ea", { weight: 900 }); }, false, 1],
  zone: [.3, .42, 60, (g, w, h, { box, text }) => { box("#eceae4", 0, 0, w, h); text("LOADING", w / 2, h * .2, h * .2, w * .88, "#b3242c"); text("ZONE", w / 2, h * .42, h * .2, w * .7, "#b3242c"); box("#b3242c", w * .2, h * .72, w * .6, h * .08); }, false, 1],
};

export const SEED = 9;
export function build(K) {
  const { ground, small } = K, G = scrub(K, { seed: SEED }), { span, pick } = G, up = ([x, z], h) => [x, ground(x, z) + PATH + h, z], dir = s => line(at(s + .5, 8), at(s - .5, 8)), BRICK = { paver: 0xa8563f }, STEEL = 0x9ba1a3;
  // ==== the ground: bark in the beds, a brick edge along the back of them, and the brick path with two concrete slabs in it
  for (const B of BEDS) K.lay("bark", B, LAY); K.lay("concrete", [...run(PIT[0], PIT[1], KERB), ...run(PIT[1], PIT[0], 7.75)], LAY + .02);
  for (const [a, b] of [[33.58, 20.5], [17.6, 12.9]]) K.lay(BRICK, [...run(a, b, BACK), ...run(b, a, BACK + .36)], LAY);
  const SLABS = [[7.4, 8.2], [8.5, 9.3]], [w0, w1] = WAY; for (const [a, b, c, d] of [[w0, w0 + .42, INNER, 9.66], [w1 - .42, w1, INNER, 9.66]]) K.lay(BRICK, [...run(b, a, c), ...run(a, b, d)], LAY); for (const [m0, m1] of [[INNER(19), SLABS[0][0]], [SLABS[0][1], SLABS[1][0]], [SLABS[1][1], 9.66]]) K.lay(BRICK, [...run(w1 - .42, w0 + .42, m0), ...run(w0 + .42, w1 - .42, m1)], LAY); for (const [m0, m1] of SLABS) K.lay("concrete", [...run(w1 - .42, w0 + .42, m0), ...run(w0 + .42, w1 - .42, m1)], LAY);
  // (what you stand on: the new paving, which the town only knows by the pieces of it big enough to stand on, and some were cut smaller than that)
  K.floor([...run(-29, END - .1, KERB, 64), ...run(END - .1, -29, 10.4, 4)], (x, z) => ground(x, z) + PAVED);

  // ==== what grows in them. Tussocks: straw, or green with straw tips; strappy green ones with seed heads; round dense shrubs
  const tuft = (s, m, w, h, k, n = small ? 3 : 4) => { const [x, z] = at(s, m), g = ground(x, z) + PATH - .06, t = span(0, 3); for (let i = 0; i < n; i++) { const a = t + i * 3.1416 / n + span(-.1, .1), c = Math.cos(a) * w / 2, d = Math.sin(a) * w / 2, f = span(.86, 1.06); K.pic("anglingShore.marram", [x - c, g, z - d], [x + c, g, z + d], [x + c, g + h * f, z + d], [x - c, g + h * f, z - d], k.map(v => v * f)); } };
  const STRAW = [1.02, .95, .74], GREEN = [.5, .72, .34], STRAP = [.32, .52, .27], DULL = [.5, .58, .38], shrub = (s, m, r, h, hue) => { const [x, z] = at(s, m); G.alone(x, z, r, h + PATH, hue, 1.05); K.leaves(x, ground(x, z) + PATH + h * .44, z, r * .84, h * .46, hue === "salt" ? 0x4f5a40 : 0x3f4d2c, { rough: .2, n: 6 }); };
  for (const q of [[33, 8.3, 1.2, .75, STRAP], [32.1, 8.3, 1.2, .7, STRAP], [30.8, 7.8, 1.9, 1.15, STRAW], [29, 8.25, 1.5, 1.05, STRAW], [28.1, 7.7, 1.6, 1, GREEN], [27, 7.75, 1.4, .8, STRAW], [26.2, 7.8, 1.4, 1, GREEN], [25.2, 7.8, 1.5, 1.05, STRAW], [22.5, 7.65, 1.5, 1.05, STRAP], [21.6, 7.9, 1.5, 1.1, DULL], [20.9, 7.6, 1, .7, STRAP], [17, 7.65, 1.5, 1.05, STRAP], [16.2, 8, 1.6, 1.15, DULL], [15.3, 7.7, 1.5, 1.05, STRAP], [14.4, 7.95, 1.4, 1, DULL], [13.7, 8.05, 1.1, .8, STRAP]]) tuft(...q);
  for (const q of [[29.6, 7.4, .85, .5, "salt"], [28.8, 7.35, .6, .42, "salt"], [24.2, 7.85, 1.05, 1.25, "olive"], [23.3, 7.8, .95, 1.15, "olive"]]) shrub(...q);
  // (you can't walk through them, but for the brick path and over the pit's lid)
  for (const [a, b] of [[31.5, 20.8], [17.3, 13.4]]) K.wallIn([...run(a, b, s => INNER(s) + .2, 5), ...run(b, a, BACK - .2)]);

  // ==== four tables, each with a bench down both sides: grey slats on steel legs. The pie shop's stands past the end of the crossing's bed, by the bollards
  for (const [s, m] of TABLES) { const Q = dir(s), c = at(s, m), L = 1.75, P = (u, o) => [c[0] + Q.u[0] * u + Q.n[0] * o, c[1] + Q.u[1] * u + Q.n[1] * o], y = ground(...c) + PATH; for (const [o, w, h] of [[0, .7, .75], [-.62, .28, .45], [.62, .28, .45]]) { const n = small ? 1 : w > .5 ? 4 : 2; for (let i = 0; i < n; i++) K.box(P(0, o + ((i + .5) / n - .5) * w), Q.u, L, .035, w / n - (n > 1 ? .025 : 0), y + h - .035, 0xaeb2b2); for (const u of [-L / 2 + .12, L / 2 - .12]) { K.box(P(u, o), Q.u, .05, h - .035, .05, y - .05, STEEL); K.box(P(u, o), Q.u, .045, .04, w * .86, y + h - .078, STEEL); } } K.wallIn(four(line(P(-L / 2, 0), P(L / 2, 0)), 0, L, -.76, .76)); }
  // square white posts with a collar and a cut top
  for (const [s, m] of BOLLARDS) { const Q = dir(s), c = at(s, m), y = ground(...c) + PATH; K.box(c, Q.u, .2, .86, .2, y - .05, 0xd3d0c4); K.box(c, Q.u, .16, .05, .16, y + .81, 0x9a978c); K.box(c, Q.u, .2, .1, .2, y + .86, 0xd3d0c4); K.box(c, Q.u, .11, .05, .11, y + .96, 0xc4c1b6); K.post(...c, .14); }

  // ==== the post box on its stand, the sign for the free wifi, and the phone with its pink top
  { const Q = dir(BOX[0]), c = at(...BOX), y = ground(...c) + PATH, F = K.on([c[0] - Q.u[0] * .29, c[1] - Q.u[1] * .29], [c[0] + Q.u[0] * .29, c[1] + Q.u[1] * .29], y); K.box(c, Q.u, .1, .5, .1, y - .05, 0x8e9396); K.box(c, Q.u, .58, .82, .5, y + .42, 0xb3202a); K.box(c, Q.u, .5, .07, .42, y + 1.24, 0xa81c26); F.pic("post", .06, .5, .44, .86, .262); const B = K.on([c[0] + Q.u[0] * .29, c[1] + Q.u[1] * .29], [c[0] - Q.u[0] * .29, c[1] - Q.u[1] * .29], y); B.pic("post", .06, .5, .44, .86, .262); for (const f of [F, B]) f.flat(0x4a1015, .1, .48, 1.05, 1.13, .256); K.post(...c, .3); }
  { const c = at(...WIFI), y = ground(...c) + PATH, Q = dir(WIFI[0]); K.pole(...c, y - .05, y + 2.45, .035, 0x8e9396); K.box(c, Q.u, .44, .44, .05, y + 2.45, 0xb52a78); K.post(...c, .08); for (const s of [1, -1]) { const F = K.on([c[0] - Q.u[0] * .22 * s, c[1] - Q.u[1] * .22 * s], [c[0] + Q.u[0] * .22 * s, c[1] + Q.u[1] * .22 * s], y + 2.45); F.flat(0xe9e6ea, .19, .25, .09, .15, .031); for (const [r, w] of [[.09, .05], [.17, .1]]) for (const e of [-1, 0, 1]) F.flat(0xe9e6ea, .22 + e * w - .025 - (e ? 0 : .02), .22 + e * w + .025 + (e ? 0 : .02), .12 + r - Math.abs(e) * .035, .155 + r - Math.abs(e) * .035, .031); } }
  { const Q = dir(PHONE[0]), c = at(...PHONE), y = ground(...c) + PATH, P = (u, o) => [c[0] + Q.u[0] * u + Q.n[0] * o, c[1] + Q.u[1] * u + Q.n[1] * o]; K.box(c, Q.u, .95, .08, .9, y - .03, 0xa7a49c); for (const [u, o] of [[-.44, -.4], [.44, -.4], [-.44, .4], [.44, .4]]) K.box(P(u, o), Q.u, .06, 2.02, .06, y, 0xc9cbca); K.box(P(-.44, 0), Q.u, .035, 1.3, .74, y + .6, 0xdedfdc); K.box(P(.16, 0), Q.u, .3, .72, .34, y + .8, 0x4f565a); K.box(P(.16, .18), Q.u, .2, .3, .03, y + 1.1, 0x9fb4bf); K.box(c, Q.u, 1.02, .2, .98, y + 2.02, 0xb52a78); K.box(c, Q.u, .9, .16, .84, y + 2.22, 0xc23a88); K.box(c, Q.u, .62, .1, .56, y + 2.38, 0xb52a78); K.wallIn(four(line(P(-.5, 0), P(.5, 0)), 0, 1, -.48, .48)); }
  { const c = at(...ZONE), y = ground(...c) + PATH, Q = dir(ZONE[0]); K.pole(...c, y - .05, y + 2.7, .028, STEEL); K.post(...c, .08); for (const s of [1, -1]) { const F = K.on([c[0] - Q.u[0] * .15 * s, c[1] - Q.u[1] * .15 * s], [c[0] + Q.u[0] * .15 * s, c[1] + Q.u[1] * .15 * s], y); F.pic("zone", 0, .3, 2.24, 2.66, .036); } K.box(c, Q.u, .3, .42, .05, y + 2.24, 0xb9bcbb); }
}
