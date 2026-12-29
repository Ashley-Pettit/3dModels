// The toilets behind the footy club rooms in Inverloch's Recreation Reserve, their paths, the switchboard beside them and the hedge along Bolding Place (Rod, 27 December 2026: "Inverloch Recreation
// Reserve, Mens Shed & Toilets"). They were a plain box with an orange roof, solar panels and a front door, in a clump of the model's trees.
//
// From six of the photos he took that morning (none of them is in here), solved together with the block's own shape. The courses of brick say how high it is: 27 and a half at its west end, 30 at its
// east, where the land's lower. The state's aerial photo says where it sits. The gates are shut in his photos, so they are here, and there's nothing made behind them.
// Guesses: which trees are in the hedge, and how it looks from the lane; the round sign's words, too small to read; the far side of the switchboard.
import { clear, inside, four, line } from "./inverloch-kit.mjs?v=14";
import { scrub } from "./inverloch-scrub.mjs?v=3";
import { trees } from "./inverloch-trees.mjs?v=3";
import { hedges } from "./inverloch-hedge.mjs?v=3";

// ---- the block's own measure: a metres along its north wall from the west end, b metres back from it, to the south
const O = [-342.1, -483.5], A = [.99523, .09758], B = [-.09758, .99523];
export const at = (a, b) => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
export const from = (x, z) => [(x - O[0]) * A[0] + (z - O[1]) * A[1], (x - O[0]) * B[0] + (z - O[1]) * B[1]];
const to = r => r.map(p => at(...p)), box4 = (a, b, c, d) => to([[a, c], [b, c], [b, d], [a, d]]);
// how long and deep it is. At each end a wall stands out in front of the way in (`screen`: how far back it goes), and the back wall's shorter, from `west` to `east`
export const SIZE = { long: 11.1, deep: 4.05, west: 1.44, east: 9.75, screen: 2.86, brick: .23, north: 2.47, south: 2.36 }, GATE = [5.12, 6.1, 2.2], NICHE = [5, 6.25, .11];
// ---- the ground: the paths off the gravel, along the front and round both ends, a slab in each way in; and the switchboard on its own patch of gravel
export const PATHS = [[[-1.06, -7.7], [-.08, -7.7], [-.08, -1.25], [11.55, -1.05], [12.85, -3.45], [14.1, -6.35], [15.1, -5.85], [13.75, -2.75], [12.3, -.25], [12.25, 4.25], [9.75, 4.3], [9.75, 2.75], [11.1, 2.75], [11.1, 0], [0, 0], [0, 2.8], [1.44, 2.7], [1.44, 4.12], [-1.1, 4.2]]];
export const BOARD = [[-350.95, -479.35], [-348.3, -479.35], [-348.3, -478.25], [-350.95, -478.25]], PATCH = [[-354.4, -480.4], [-346.2, -480.9], [-345.2, -479.2], [-346, -476.6], [-354.6, -476.6]], PILE = [-357, -484.3];
// ---- the hedge: its middle, how wide it is, and the strip of ground it stands on
export const HEDGE = { mid: [[-360.4, -475.5], [-350, -474.2], [-341, -472.9], [-330, -471.4], [-318, -469.8], [-306, -468.2]], wide: 2.8 };
const STRIP = HEDGE.mid.map(([x, z]) => [x, z - 1.7]).concat([...HEDGE.mid].reverse().map(([x, z]) => [x, z + 1.5]));

export const gone = () => false;
export const noPeople = (x, z) => { const [a, b] = from(x, z); return a > -.3 && a < 11.4 && b > -.3 && b < 4.4 || inside(STRIP, x, z) || inside(BOARD, x, z); };
// (the model's box: one of its packed houses, so clearing the ground it stood on takes it out. With it go the clump of trees to the west, and what it scatters along the lane)
export const clearings = [[[-359, -486], [-329, -486], [-329, -474], [-343.4, -472.4], [-359, -474.4]], [[-344, -476], [-303, -472], [-303, -465.6], [-344, -471.6]]].flatMap(r => clear(r));

const plate = t => [.21, .1, 130, (g, w, h, { box, text }) => { box("#dfe4e2", 0, 0, w, h); text(t, w * .46, h * .55, h * .6, w * .78, "#4c5557"); }, 0, 1];
export const art = { gents: plate("GENTS"), ladies: plate("LADIES") };

const SEED = 3;   // (what the plants are grown from. If the check says two of them share a spot after a change here, try the next number)
export function build(K) {
  const { ground, small, solid, rgb } = K, G = scrub(K, { seed: SEED }), { long: L, deep: D, west: W0, east: E0, screen: SC, brick: T, north: HN, south: HS } = SIZE, LO = -.75;
  const BRICK = 0x78524a, GREEN = 0x5d8272, UNDER = 0x3c4340, DARK = 0x111416, IRON = 0x25292a, STEEL = 0xa3abaf, PATH = 0x92938d, WHITE = 0xdfe2e0, TEAL = 0x80a5aa;
  const base = ground(...at(0, 0)) + .03, wall = (p, q) => K.on(at(...p), at(...q), base), X = (a, b, h) => { const [x, z] = at(a, b); return [x, base + h, z]; }, rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], brick = (F, a, b, c, d, more) => F.skin("mixed", BRICK, rect(a, b, c, d), [], more), Y = (p, y) => [p[0], y, p[1]];

  // ==== the ground
  K.lay("gravel", PATCH); for (const r of PATHS) K.lay(PATH, to(r), .012);
  { const J = (p, q) => K.mark([at(...p), at(...q)], .02, 0x5f605b, .026); for (const b of [-6.1, -4.5, -2.9, -1.3]) J([-1.05, b], [-.09, b]); for (const a of [1.7, 3.5, 5.3, 7.1, 8.9, 10.6]) J([a, -1.18], [a, -.02]); for (const b of [.3, 1.6, 2.8]) { J([-1.08, b], [-.02, b]); J([11.12, b], [12.24, b]); } J([12.35, -2.45], [13.2, -1.5]); J([13.2, -4.2], [14.25, -3.75]); K.lay(0x7e807a, box4(7.3, 8.15, D + .3, D + .95), .012); }

  // ==== the brick. North: one long wall with a shallow niche for the drinking tap. Each end: a wall that hides the way in, and the gate behind it. South: the back wall, with the services' gate in it
  { const F = wall([L, 0], [0, 0]), [n0, n1, nd] = NICHE, a = L - n1, b = L - n0; brick(F, 0, a, LO, HN - .09); brick(F, b, L, LO, HN - .09); brick(F, a, b, LO, HN - .09, { o: -nd }); for (const u of [a, b]) K.quad(solid, F.X(u, 0, LO), F.X(u, -nd, LO), F.X(u, -nd, HN - .09), F.X(u, 0, HN - .09), rgb(BRICK, .62));
    // (dark under the roof, where it's open for air between the bricks that carry it)
    F.flat(DARK, 0, L, HN - .1, HN + .08, -.025); for (const u of [.12, 1.35, 2.7, 4.1, 5.5, 6.9, 8.3, 9.7, L - .12]) F.flat(BRICK, u - .12, u + .12, HN - .09, HN + .06, -.004, .9);
    F.pic("ladies", .3, .51, 1.84, 1.94, .02); F.pic("gents", L - .46, L - .25, 1.98, 2.08, .02); F.skin("plain", 0xc3d0dc, Array.from({ length: 10 }, (_, i) => [L - 2.1 + Math.cos(i * .6283) * .115, 1.69 + Math.sin(i * .6283) * .115]), [], { o: .02 });
    F.box(L - 5.82, L - 5.38, -nd + .005, .2, .5, .62, 0x50565a); F.box(L - 5.63, L - 5.57, -nd + .005, .05, .24, .5, STEEL); F.box(L - 5.66, L - 5.54, .02, .1, .62, .7, STEEL); }
  const screen = (x0, x1) => { for (const F of [wall([x0, 0], [x0, SC]), wall([x1, SC], [x1, 0]), wall([x0, SC], [x1, SC])]) brick(F, 0, F.L, LO, HS + .02); }; screen(0, T); screen(L - T, L);
  { const F = wall([W0, D], [E0, D]), [g0, g1, gh] = GATE, a = g0 - W0, b = g1 - W0; brick(F, 0, a, LO, HS - .02); brick(F, b, F.L, LO, HS - .02); brick(F, a, b, gh, HS - .02); for (const Q of [wall([W0, SC - .16], [W0, D]), wall([E0, D], [E0, SC - .08])]) brick(Q, 0, Q.L, LO, HS - .02);
    for (const u of [a, b]) K.quad(solid, F.X(u, 0, LO), F.X(u, -.3, LO), F.X(u, -.3, gh), F.X(u, 0, gh), rgb(BRICK, .6));
    // the downpipe, bent across to its drain, two garden taps
    const P = (u, h) => F.X(u, .075, h), q = [[9.5 - W0, HS - .02], [9.5 - W0, 1.32], [8.5 - W0, .42], [8.45 - W0, -.35]]; for (let i = 0; i < 3; i++) K.limb(P(...q[i]), P(...q[i + 1]), .05, .05, WHITE); for (const u of [8.8, 2.55]) { const [x, z] = at(u, D + .16), g = ground(x, z); K.pole(x, z, g - .05, g + .6, .025, STEEL); K.box([x, z], A, .16, .05, .05, g + .56, STEEL); K.box([x, z], A, .34, .1, .28, g - .03, 0x9b9a92); } }
  // the gates: black mesh in a frame, shut, with the dark behind
  const gate = (p, q, h) => { const F = wall(p, q), g = Math.min(ground(...at(...p)), ground(...at(...q))) - base + .05; F.flat(DARK, 0, F.L, g - .3, h + .16, -.05); K.net(F.X(.03, 0, g + .05), F.X(F.L - .03, 0, g + .05), F.X(F.L - .03, 0, h), F.X(.03, 0, h)); for (const y of [g + .04, (g + h) / 2, h]) F.box(0, F.L, -.02, .02, y - .025, y + .025, IRON); for (const u of [.025, F.L - .025]) F.box(u - .025, u + .025, -.021, .021, g, h + .03, IRON); };
  gate([T + .025, SC - .02], [W0 - .025, SC - .13], 2.1); gate([E0 + .025, SC - .1], [L - T - .025, SC - .02], 2.1); gate([GATE[0] + .025, D - .12], [GATE[1] - .025, D - .12], GATE[2] - .06);
  // the roof: nearly flat, falling to the back, with a deep green edge all round
  K.plate([[-.09, -.08, HN + .27], [L + .09, -.08, HN + .27], [L + .09, D + .17, HS + .22], [-.09, D + .17, HS + .22]].map(p => X(...p)), 0xa9b3ab, { eave: A, t: .22, edge: GREEN, under: UNDER });
  K.wallIn(box4(0, L, 0, SC)); K.wallIn(box4(W0, E0, SC - .2, D));

  // ==== the switchboard: a long blue-green cabinet on its slab, and the little green pillar behind it
  { const [p, , q] = BOARD, c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], w = q[0] - p[0], d = q[1] - p[1], g = ground(...c), F = K.on([q[0], p[1]], p, g); K.box(c, [1, 0], w + .3, .3, d + .3, g - .16, 0xb4b3ab); K.box(c, [1, 0], w, 1.98, d, g + .11, TEAL); K.box(c, [1, 0], w + .08, .09, d + .1, g + 2.06, 0x5d7a80); const seam = 0x4c686e;
    for (const u of [w * .31, w * .67]) F.flat(seam, u - .01, u + .01, .18, 2.07, .014); F.flat(seam, w * .32, w - .03, 1.42, 1.44, .014); for (const u of [w * .27, w * .63, w * .7]) F.flat(0x2e3a3e, u - .02, u + .02, .95, 1.13, .016); for (const [u, h] of [[w * .15, 1.6], [w * .5, 1.63], [w * .84, 1.62], [w * .84, 1.2]]) F.flat(0xe2ddd6, u - .09, u + .09, h, h + .07, .016); K.wallIn(BOARD);
    const s = [-351.4, -477], y = ground(...s); K.box(s, [1, 0], .58, 1.02, .5, y - .02, 0x23493a); K.box(s, [1, 0], .64, .1, .56, y + .97, 0x2c5846); K.post(...s, .3); }
  // the heap of bark at the back of the slab by the garage
  { const [x, z] = PILE, g = ground(x, z), n = small ? 8 : 12, R = [[1.75, -.08], [1.25, .42], [.6, .78]].map(([r, h], j) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832 + j * .2, k = r * (1 + .13 * Math.sin(i * 2.4 + j)); return [x + Math.cos(a) * k * 1.15, (j ? g : ground(x + Math.cos(a) * k * 1.15, z + Math.sin(a) * k)) + h, z + Math.sin(a) * k]; })), top = [x, g + .9, z]; for (let i = 0; i < n; i++) { const k = (i + 1) % n; for (let j = 0; j < 2; j++) K.quad(solid, R[j][k], R[j][i], R[j + 1][i], R[j + 1][k], rgb(0x6e4e38, .82 + (i * 7 + j * 3) % 5 * .06)); K.tri(solid, R[2][k], R[2][i], top, rgb(0x6e4e38, .95 + i % 3 * .05)); } K.wallIn(R[0].map(p => [p[0], p[2]])); }

  // ==== the hedge along the lane: tea-tree and wattle, with two bare-topped ones standing over it, and the bigger trees at its far end
  hedges(K, G).hedge(HEDGE.mid, { h: 4.4, wide: HEDGE.wide, kind: "mixed" }); K.lay("bed", STRIP); for (let i = 0; i + 1 < HEDGE.mid.length; i++) { const Q = line(HEDGE.mid[i], HEDGE.mid[i + 1]); K.wallIn(four(Q, 0, Q.L, -.8, .8)); }
  const { open } = trees(K, G); open([-343, -473.3], 9.4, { stems: [[1.2, .18], [3.2, .2], [5.2, .22]], r: .2, bark: 0x6f675c, hue: "tea", head: 1.7, arms: 4, low: .5 }); open([-347.3, -473.6], 8.8, { stems: [[.4, .16], [2.6, .22], [4.7, .2]], r: .18, bark: 0x756c60, hue: "dark", head: 1.55, arms: 4, low: .52 });
  for (const [x, z, h, w] of [[-301, -470.4, 8, 4.6], [-283, -472.4, 8.4, 4.8], [-272, -467.4, 7.6, 4.4]]) { G.tree(x, z, h, w, { hue: "tea", trunks: 2, r: .2, from: .24 }); K.plant(x, z, .4); }
}
