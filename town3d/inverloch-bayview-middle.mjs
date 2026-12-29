// The middle of the roundabout at Williams Street and Bayview Avenue: gold gravel, a cross of bluestone with timber posts down it, and low shrubs in each quarter. Ash, 29 December 2026, told that the state's aerial
// photo has that and ours was the made-up garden with a tree that every ring gets: "Yes".
//
// Where everything is, and its size, is off that aerial (Vicmap), to about 20 cm. The town's ring is 65 cm smaller than the real one, so the concrete round the outside is that much narrower and the rest is life
// size. What only a photo from the ground would show is a guess: that the grey paving's bluestone, how high the posts and shrubs are (from their shadows, about), and what's planted. The aerial's date isn't given.
export const MID = [-7.86, -607.93], RIM = 6.79, IN = 5.66, HUB = 2.65, ARM = .875;
export const ownIslands = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < 3;      // (the model and the page draw nothing of their own on this ring)
export const noPeople = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < RIM + .3;
// the cross is turned 9.5 degrees round from north. A spot so far out from the middle, and round from its north arm
const TURN = .166;
export const at = (r, a) => [MID[0] + Math.sin(a + TURN) * r, MID[1] - Math.cos(a + TURN) * r];
// ---- the posts: eight round the middle and two more out along each arm
export const POSTS = [...Array.from({ length: 8 }, (_, i) => at(2, i * Math.PI / 4)), ...[0, 1, 2, 3].flatMap(i => [3.15, 4.35].map(r => at(r, i * Math.PI / 2)))];
// ---- the shrubs: metres east and south of the middle, how wide (half) and how high, and which
export const SHRUBS = [
  [-.87, -5.05, .6, .75, "rust"], [-3.1, -4.15, .72, .95, "olive"], [-2.1, -3.85, .85, 1.15, "olive"], [-4.12, -3.17, .48, .5, "lime"], [-3.7, -2.72, .5, .75, "silver"], [-2.62, -2.15, .72, .95, "green"],
  [2.68, -4.44, .62, .6, "lime"], [2.62, -2.8, .66, .9, "silver"], [4.05, -2.3, .95, 1.15, "olive"], [4.5, -.75, .3, .5, "olive"], [5.02, -.42, .24, .35, "rust"],
  [3.6, 2.5, .95, 1.1, "olive"], [1.15, 3, .6, .85, "green"], [1.5, 4.3, .85, 1.05, "olive"],
  [-4.1, 2.53, 1.05, 1.2, "olive"], [-2.02, 2.55, .75, .9, "green"], [-2.5, 4.2, .68, .9, "silver"],
];
const LEAF = { olive: 0x5d6b38, green: 0x55783c, lime: 0x98a03f, silver: 0xc0c4bd, rust: 0x7d4a36 };
// how high things are over the land: the road round it's .3
export const TOP = .45, GRAVEL = .4;

// the bluestone's outline, round the way of the clock from the west side of the north arm; and a quarter of the gravel, between two arms. `n`: how many lengths each curve's in
const D = Math.asin(ARM / IN), E = Math.asin(ARM / HUB), Q = Math.PI / 2, run = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => at(r, a + (b - a) * i / n));
export const cross = n => [0, 1, 2, 3].flatMap(k => [...run(IN, k * Q - D, k * Q + D, 2), ...run(HUB, k * Q + E, (k + 1) * Q - E, n)]);
export const quarter = (k, n) => [...run(IN, k * Q + D, (k + 1) * Q - D, n + 2), ...run(HUB, k * Q + E, (k + 1) * Q - E, n).reverse()];

export function build(K) {
  const { rgb, ground, small, rnd, solid } = K, n = small ? 3 : 5, up = ([x, z], h) => [x, ground(x, z) + h, z], CONC = 0xaba699, KERB = 0xcfccc2, STONE = 0x6d6d73, EDGE = 0x5c5d63;
  // ---- the kerb, pale, then a band of concrete in to the gravel. (Its points are the ones the cross and the gravel have, so there's no gap where they meet)
  const turns = [0, 1, 2, 3].flatMap(k => [k * Q - D, k * Q, ...Array.from({ length: n + 2 }, (_, i) => k * Q + D + (Q - 2 * D) * i / (n + 2))]), ring = r => turns.map(a => at(r, a)), N = turns.length;
  const steps = [[RIM, .16], [RIM, .41], [RIM - .05, TOP], [RIM - .28, TOP + .005], [IN, TOP], [IN, GRAVEL - .06]].map(([r, h]) => [ring(r), h]);
  steps.slice(1).forEach(([B, b], s) => { const [A, a] = steps[s]; for (let i = 0; i < N; i++) { const j = (i + 1) % N, tone = s === 3 ? 1 + (i % 3 - 1) * .025 : s === 4 ? .8 : 1; K.quad(solid, up(A[i], a), up(A[j], a), up(B[j], b), up(B[i], b), rgb(s < 3 ? KERB : CONC, tone)); } });
  // ---- the gravel in its four quarters, and the bluestone standing 5 cm over it, with a course of darker ones along its edge
  for (let k = 0; k < 4; k++) K.lay("sand", quarter(k, n), GRAVEL - .035);
  const C = cross(n); K.lay({ paver: STONE }, C, TOP - .035);
  for (let k = 0; k < 4; k++) { const S = [at(IN, k * Q + D), ...run(HUB, k * Q + E, (k + 1) * Q - E, n), at(IN, (k + 1) * Q - D)]; for (let i = 0; i + 1 < S.length; i++) K.quad(solid, up(S[i + 1], GRAVEL - .06), up(S[i], GRAVEL - .06), up(S[i], TOP), up(S[i + 1], TOP), rgb(EDGE)); }
  // ---- the posts: round dark timber with a white cap
  const M = small ? 6 : 10, round = (x, z, y0, y1, r, hex, lid) => { const P = (i, y) => { const a = i / M * 2 * Math.PI; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; }; for (let i = 0; i < M; i++) { K.quad(solid, P(i, y0), P(i + 1, y0), P(i + 1, y1), P(i, y1), rgb(hex, 1 + (i * 3 % 4 - 1.5) * .05)); if (lid) K.tri(solid, P(i, y1), P(i + 1, y1), [x, y1 + .02, z], rgb(hex)); } };
  for (const [x, z] of POSTS) { const g = ground(x, z) + TOP, h = 1.05 + rnd() * .06; round(x, z, g - .08, g + h, .15, 0x573d31); round(x, z, g + h - .03, g + h + .07, .17, 0xdedfd9, true); K.plant(x, z, .16); }
  // ---- the plants, each a clump of leaves, the silver and lime ones round and tight. One with long leaves in the very middle
  for (const [e, s, r, h, kind] of SHRUBS) { const x = MID[0] + e, z = MID[1] + s, g = ground(x, z) + GRAVEL, hex = LEAF[kind], tight = kind === "silver" || kind === "lime", a0 = rnd() * 6.28, more = tight || r < .4 ? 0 : small ? 2 : 3;
    K.leaves(x, g + h * .42, z, r * (more ? .8 : .96), h * .58, hex, { rough: tight ? .07 : .2, sprays: tight || small ? 0 : 3 }); for (let i = 0; i < more; i++) { const a = a0 + i / more * 6.28; K.leaves(x + Math.cos(a) * r * .5, g + h * (.26 + rnd() * .14), z + Math.sin(a) * r * .5, r * (.48 + rnd() * .12), h * (.3 + rnd() * .1), hex, { rough: .2 }); } if (r > .45) K.plant(x, z, r * .6); }
  { const g = ground(...MID) + TOP, BLADES = [0x5b6b39, 0x6d7c44, 0x4b5a33], m = small ? 16 : 30; for (let i = 0; i < m; i++) { const t = i * 2.4 + rnd() * .5, f = .25 + .75 * ((i * 7 + 3) % m) / m, c = Math.cos(t), s = Math.sin(t), hex = BLADES[i % 3], w = .02 + rnd() * .012, tall = .95 * (.75 + rnd() * .35) * (1.1 - f * .45), P = (d, y, k) => [MID[0] + c * d - s * w * k, g + y, MID[1] + s * d + c * w * k];
    K.quad(solid, P(.06, -.03, -1), P(.06, -.03, 1), P(.55 * f * .55, tall * .8, .9), P(.55 * f * .55, tall * .8, -.9), rgb(hex, .75)); K.tri(solid, P(.55 * f * .55, tall * .8, -.9), P(.55 * f * .55, tall * .8, .9), P(.55 * f, tall * (1 - f * .3), 0), rgb(hex, 1.1)); } K.plant(...MID, .2); }
  const edge = Array.from({ length: 32 }, (_, i) => at(RIM, i / 32 * 2 * Math.PI)); K.floor(edge, (x, z) => { const d = Math.hypot(x - MID[0], z - MID[1]); return ground(x, z) + (d > IN || d < HUB ? TOP : GRAVEL + .02); });
}
