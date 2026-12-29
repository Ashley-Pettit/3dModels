// The corner of Williams Street in front of the BP, up to the roundabout, off three of the photos Rod took there on 24 December 2026 (they aren't in here): the traffic island in the middle of
// Williams Street, with its gravel, its way through and its signs; the paint round it; the green sign to Korumburra and the light on its timber pole on the BP's corner; the drain and its
// white post beside the drive; and number 23 next door, the white house behind the shrubs. The town had a bare grey wedge standing in a hole in the road, and a shop where the house is.
//
// The island, its lines, the sign and the pole are where the state's aerial photo has them, to about a quarter of a metre. The house stands on the town's outline of it: from the street it's
// a white wall and a window over the bushes, so the rest of it is a guess, and it's plain.
import { clear, inside, line } from "./inverloch-kit.mjs?v=14";
import { outline } from "./inverloch-junction.mjs?v=3";

// the island's kerb at the road, north part and south part ([x, z, how round the corner is]), and the flat bit between them where you cross
export const NORTH = [[-12.88, -594.85, .45], [-9.22, -593.42, .5], [-9.82, -591.55, .12], [-12.52, -591.55, .12]], SOUTH = [[-12.5, -590.05, .12], [-10.42, -590.05, .12], [-11.4, -587.55, .3], [-12.24, -587.55, .3]];
export const CROSS = [[-12.54, -591.62], [-9.78, -591.62], [-10.44, -589.98], [-12.5, -589.98]], POLE = [-11.22, -592.95];
// the gap the town's two lanes leave there: asphalt goes under it all, a little lower than the road and in under its edges
export const GAP = [[-13, -593.7], [-8.25, -592.95], [-8.35, -592.45], [-11.5, -585.9], [-11.95, -585.9]];
// the edge of Williams Street past the BP, where its kerb is, from the south to the north. The town's own was up to 80 cm out into the road, and at the south end of the BP's drive it stepped back almost as far, with the kerb
// broken there (Ash, 29 December 2026: "fix"). So there's asphalt out to here, laid with the roundabout's (inverloch-bayview-ring.mjs), INNER being its side in under the town's; tools/inverloch/kerbs.py runs the kerb along
// it, and the BP's drive starts at it (inverloch-bp.mjs). Where the lines and the kerb are is off the aerial, to about 10 cm.
// (South of the drive the town's street was up to 60 cm wider than it is, so its asphalt's cut back to this line there, `clearings` below, and it's on the town's own edge again by -566, where the real one opens out into a
// parking bay. The BP's way in was 4 m too far north as well: Ash, 30 December 2026, "Fix the list known issues")
export const EDGE = [[-20.98, -566], [-20.45, -567.4], [-19.95, -569.6], [-19.58, -571.25], [-19.36, -572.6], [-19.135, -574], [-18.915, -575.4], [-18.61, -577.4], [-18.44, -578.4], [-18.24, -579.7], [-18.06, -581.1], [-17.92, -582.6], [-17.82, -584.2], [-17.77, -585.8], [-17.76, -587.2], [-17.79, -588.7], [-17.84, -590], [-17.91, -591], [-18, -592], [-18.12, -593], [-18.28, -594], [-18.47, -595], [-18.72, -596.2], [-19, -597.1], [-19.48, -598]];
export const INNER = [[-17.9, -597.6], [-17.1, -594.5], [-16.7, -591], [-16.4, -587], [-16.4, -582.5], [-16.7, -580.5], [-17.6, -577.4], [-19.2, -571.6]];
export const DRIVE = EDGE.slice(7, 15), WIDER = [...EDGE.slice(0, 8), [-20.2, -577.4], [-22.2, -566.2]];  // (the BP's way in: this much of it. And where the town's asphalt went on past the edge)
// how high that asphalt is over the land. The town's own is 2 cm higher for the last 3 m before the south end of the drive, and one of the dashes lay half on each: this goes over the top of it there
export const LAID = (x, z) => .295 + .023 * Math.max(0, Math.min(1, (z + 584.5) / 3, (-576.4 - z) / 3));
export const SIGN = [[-21.6, -594.35], [-19.2, -594.35]], LIGHT = [-25.5, -601.1], GUIDE = [-22.2, -578.55];
// number 23: the house, the lower part behind it, and its carport's roof. (The town's own outline, 260 in town.json)
export const HOUSE = [[-53.5, -579.2], [-37.1, -577], [-38.5, -566.8], [-54.9, -569.1]], BACK = [[-54.6, -568.9], [-46.7, -567.85], [-47.3, -563.3], [-55.2, -564.4]], PORT = [[-45.6, -567.6], [-38.3, -566.6], [-38.9, -561.9], [-46.2, -562.9]];
const OLD = [-46, -573.02];
export const gone = (x, z) => Math.hypot(OLD[0] - x, OLD[1] - z) < 2;
export const noPeople = (x, z) => [HOUSE, BACK, PORT, GAP].some(r => inside(r, x, z));
// what grows on the house's block goes. (The model's own wedge in the road isn't drawn at all: ownSplitters, in inverloch-bayview-ring.mjs)
export const clearings = [...clear([[-57, -581], [-31, -577.5], [-32.5, -562], [-58.5, -565.5]], OLD), ...clear(WIDER).map(c => ({ ...c, roads: true }))];

export const art = {
  korum: [2.4, .46, 60, (g, w, h, { box, text }) => { box("#dfe6df", 0, 0, w, h); box("#1f6a43", 3, 3, w - 6, h - 6); g.fillStyle = "#e6ebe4"; g.beginPath(); for (const [i, [x, y]] of [[.035, .5], [.085, .18], [.105, .18], [.068, .5], [.105, .82], [.085, .82]].entries()) g[i ? "lineTo" : "moveTo"](w * x, h * y); g.fill(); text("C441", w * .21, h * .53, h * .54, w * .17, "#e3c84c", { weight: 800 }); text("Korumburra", w * .56, h * .53, h * .58, w * .48, "#e6ebe4", { weight: 700 }); text("28", w * .9, h * .53, h * .58, w * .12, "#e6ebe4", { weight: 700 }); }, false, 1],
};

// ---- the white paint, [x, z, x, z, how wide], which tools/inverloch/road-lines.mjs puts in with the rest of the town's: the short dashes along the edge of the road past the BP's drive. (Round the island it's
// inverloch-bayview-ring.mjs's, with the other three's)
// (where they are in the aerial. They were up to 65 cm further out: Ash, 29 December 2026)
export const strokes = () => [[-17.27, -584.54], [-17.36, -580.67], [-17.56, -576.66], [-17.94, -572.67], [-18.35, -568.58]].map(([x, z], i) => [x + .015 * i, z - .5, x - .02 * i, z + .5, .2]);

// ---- a traffic island, for this one and the other three round the roundabout (inverloch-bayview-ring.mjs). parts: its kerbs at the road, corners as above, the inside filled with `fill` (one of the kit's kinds of
// ground), or concrete right over for a part with `solid` on it; cross: the flat bit you walk through; pads: the white dots there, [x, z, how far round, wide, long]; up: how high the street is over the land
export const ROAD = .29, UP = .14;
const KERB = 0x9c978b, SIDE = 0x8a857a;
// a kerb's outline d metres in (or out, if it's less than nothing), its corners rounded to suit, so there are as many points in each and none of them cross
export const within = (ring, d) => { const n = ring.length, turn = Math.sign(ring.reduce((t, p, i) => { const q = ring[(i + 1) % n]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)), side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * turn, (b[0] - a[0]) / l * turn]; };
  return ring.map((p, i) => { const u = side(ring[(i + n - 1) % n], p), v = side(p, ring[(i + 1) % n]), k = d / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k, Math.max(.02, (p[2] || 0) - d * .7)]; }); };
// (S: what its concrete goes into. The streets are drawn a touch nearer than they are, so nothing shows through them: anything only a few cm over one, seen from far up, went under it in jagged bits. So this
// has to be drawn nearer still: Ash, 29 December 2026, from Sky view, "Render distance issue". over: how high the road is at a spot, since the way through has to clear the lanes beside it too)
export function isle(K, { parts, cross, pads = [], fill = "sand", up = ROAD }, S = K.solid, over = () => up) {
  const { rgb, ground, small } = K, at = (p, h) => [p[0], ground(p[0], p[1]) + up + h, p[1]], top = .045, most = Math.max(up, ...[.02, .5, .98].flatMap(u => [.02, .5, .98].map(v => over(...[0, 1].map(k => (cross[0][k] * (1 - u) + cross[1][k] * u) * (1 - v) + (cross[3][k] * (1 - u) + cross[2][k] * u) * v))))) - up;
  for (const part of parts) {
    // (a long side goes in lengths of 2.5 m or so, so it lies along the ground)
    const base = outline({ ring: within(part, 0) }), n = base.length, cuts = base.map((p, i) => Math.max(1, Math.round(line(p, base[(i + 1) % n]).L / 2.5))), round = d => outline({ ring: within(part, d) }).flatMap((p, i, R) => Array.from({ length: cuts[i] }, (_, k) => [0, 1].map(j => p[j] + (R[(i + 1) % n][j] - p[j]) * k / cuts[i])));
    const steps = [[0, -.16], [0, .02], [.12, UP], ...(part.solid ? [] : [[.24, UP], [.24, UP - .06]])].map(([d, h]) => [round(d), h]), N = steps[0][0].length;
    for (let i = 0; i < N; i++) for (let k = 0; k + 1 < steps.length; k++) { const j = (i + 1) % N, [A, a] = steps[k], [B, b] = steps[k + 1]; K.quad(S, at(A[i], a), at(A[j], a), at(B[j], b), at(B[i], b), rgb(k % 3 ? KERB : SIDE, k === 2 ? 1.06 : 1)); }
    if (part.solid) { const A = steps[2][0], c = [0, 1].map(k => A.reduce((t, p) => t + p[k] / N, 0)); A.forEach((p, i) => K.up(S, at(p, UP), at(A[(i + 1) % N], UP), at(c, UP), rgb(KERB, 1.06))); } else K.lay(fill, within(part, .22).map(([x, z]) => [x, z]), up + UP - .03);
    K.floor(base, (x, z) => ground(x, z) + up + UP - .02); }
  // the way through, in sixteen pieces, so it lies along the ground too
  const R = cross, n = 4, mix = (u, v) => [0, 1].map(k => (R[0][k] * (1 - u) + R[1][k] * u) * (1 - v) + (R[3][k] * (1 - u) + R[2][k] * u) * v), P = (i, j) => mix(i / n, j / n);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) K.quad(S, ...[P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)].map(p => at(p, top + most)), rgb(0xa5a094)); for (const [a, b] of [[P(i, 0), P(i + 1, 0)], [P(n, i), P(n, i + 1)], [P(i + 1, n), P(i, n)], [P(0, i + 1), P(0, i)]]) K.quad(S, at(a, -.16), at(b, -.16), at(b, top + most), at(a, top + most), rgb(SIDE)); }
  K.floor(R, (x, z) => ground(x, z) + up + top + most);
  for (const [x, z, turn, w, l] of pads) { const c = Math.cos(turn), s = Math.sin(turn), Q = (u, v, h) => at([x + u * c - v * s, z + u * s + v * c], h), box = (u0, v0, u1, v1, h, hex) => K.quad(S, Q(u0, v0, h + most), Q(u1, v0, h + most), Q(u1, v1, h + most), Q(u0, v1, h + most), rgb(hex)); box(-w / 2, -l / 2, w / 2, l / 2, top + .018, 0xd3d2ca);
    if (!small) { const n = Math.round((w - .08) / .16), m = Math.round((l - .05) / .195); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = (i - (n - 1) / 2) * .16, b = (j - (m - 1) / 2) * .195; box(a - .05, b - .05, a + .05, b + .05, top + .03, 0xbfbeb5); } } }
}
// an island's pole: give way, and keep left under it, facing the way n points ([x, z], a metre long)
export function pole(K, [x, z], n, up = ROAD) {
  const { rgb, ground } = K, g = ground(x, z) + up + UP - .05, GREY = 0x9aa1a4, F = K.on([x - n[1] * .43, z + n[0] * .43], [x + n[1] * .43, z - n[0] * .43], g); K.pole(x, z, g - .1, g + 2.78, .032, GREY); K.pole(x, z, g - .06, g + .26, .036, 0x7a4a33); K.post(x, z, .07);
  F.pic("reserveWayIn.giveway", 0, F.L, 2, 2.76, .062); K.tri(K.solid, F.X(0, .045, 2.75), F.X(F.L, .045, 2.75), F.X(F.L / 2, .045, 2.01), rgb(0xa9aeb0)); for (const h of [2.62, 2.3]) F.box(F.L / 2 - .14, F.L / 2 + .14, .02, .042, h, h + .03, 0x8d9396);
  const a = F.L / 2 - .225, b = a + .45, mid = F.L / 2, o = .058; F.box(a, b, .034, .05, 1.12, 1.74, 0xb4b9ba); F.flat(0xe9e9e3, a + .012, b - .012, 1.132, 1.728, .054); const ink = rgb(0x1d1f21), P = (u, h) => F.X(u, o, h); K.quad(K.solid, P(mid - .08, 1.4), P(mid + .13, 1.62), P(mid + .08, 1.67), P(mid - .13, 1.45), ink); K.tri(K.solid, P(mid - .185, 1.34), P(mid - .02, 1.4), P(mid - .125, 1.51), ink); F.flat(0x1d1f21, a + .07, b - .07, 1.2, 1.235, o); F.flat(0x1d1f21, a + .1, b - .1, 1.27, 1.3, o);
}

export function build(K) {
  const { rgb, ground, small } = K, GREY = 0x9aa1a4, WHITE = 0xd6d8d3;
  // ---- the island: a sloping concrete kerb round each part, gravel inside it, and the way through with its two pads of white dots: drawn with the other three (inverloch-bayview-ring.mjs), and so is the asphalt under it, between the town's two lanes
  K.floor(GAP, (x, z) => ground(x, z) + .255);
  // ---- its pole: give way, and keep left under it, to you as you come up from the south
  pole(K, POLE, [.07, .9976]);
  // ---- on the BP's corner: the green sign, the timber pole with the light held out over the road, and by the drive a drain's lid and its white post
  { const [a, b] = SIGN, g = Math.max(ground(...a), ground(...b)), F = K.on(a, b, g); F.pic("korum", 0, F.L, 2.05, 2.51, .062); F.box(0, F.L, .035, .05, 2.05, 2.51, 0x9fa5a6); for (const u of [.55, F.L - .55]) { const [x, z] = F.at(u, 0); K.pole(x, z, ground(x, z) - .2, g + 2.55, .035, GREY); K.post(x, z, .07); } }
  { const [x, z] = LIGHT, g = ground(x, z), d = [.924, -.382], q = (s, h) => [x + d[0] * s, g + h, z + d[1] * s]; K.limb([x, g - .3, z], [x + .06, g + 9.2, z], .19, .13, 0x6d6053); K.post(x, z, .24); K.beam(q(.1, 6.6), q(2.2, 8.5), .035, GREY); K.beam(q(2.2, 8.5), q(4.6, 9.9), .03, GREY); K.beam(q(.1, 7.9), q(1.5, 7.85), .02, GREY); K.beam(q(4.55, 9.88), q(5.2, 9.96), .07, 0x7f8688, 1, .05); }
  { const [x, z] = GUIDE, g = ground(x, z); K.box([x, z], [.98, .2], .11, 1.05, .05, g - .1, 0xdfe0dc); K.box([x, z], [.98, .2], .07, .16, .056, g + .7, 0xb3342f); K.lay("concrete", [[x + .35, z - .55], [x + 1.45, z - .4], [x + 1.35, z + .45], [x + .25, z + .3]]); }

  // ---- number 23: white walls under a flat pale roof with a thin dark edge, one window to the street, and a carport on the south side
  { const base = Math.max(...HOUSE.map(p => ground(...p))) + .12, H = 2.95, side = (R, i) => [R[i], R[(i + 1) % 4]], GLASS = { bar: 0xc9ccca, w: .05, hex: 0x4b555b, low: 0x23292d };
    const block = (R, h, opens, skip = -1) => { for (let i = 0; i < 4; i++) { if (i === skip) continue; const [a, b] = side(R, i), F = K.on(b, a, base); F.wall("rib", WHITE, [[0, -1], [F.L, -1], [F.L, h], [0, h]], opens[i] || [], { across: true, k: i === 1 ? 1 : .95 }); } K.wallIn(R); };
    // (its corners go round from the back, on the north: the second side faces the street)
    block(HOUSE, H, { 0: [{ at: [3, 4.6, 1, 2.1], d: .07, glass: { ...GLASS, cols: [.5] } }, { at: [9.5, 10.6, 1.3, 2.1], d: .07, glass: GLASS }], 1: [{ at: [1.5, 3.9, .75, 2.2], d: .07, glass: { ...GLASS, cols: [.2, .4, .6, .8] } }, { at: [6, 6.95, .02, 2.1], d: .07, door: 0x6f7a80, frame: 0xc9ccca }, { at: [7.8, 9.4, .95, 2.2], d: .07, glass: { ...GLASS, cols: [.5] } }], 3: [{ at: [4, 5.8, .95, 2.1], d: .07, glass: { ...GLASS, cols: [.5] } }] });
    block(BACK, 2.5, { 2: [{ at: [2.5, 4.6, .9, 2], d: .07, glass: { ...GLASS, cols: [.5] } }] }, 0);
    const roof = (R, h, out, fall, hex) => { const c = [0, 1].map(k => R.reduce((s, p) => s + p[k], 0) / 4), P = R.map((p, i) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]), k = 1 + out / l; return [c[0] + (p[0] - c[0]) * k, base + h + (i < 2 ? fall : 0), c[1] + (p[1] - c[1]) * k]; }); K.plate([P[3], P[2], P[1], P[0]], hex, { t: .16, edge: 0x4a5054, under: 0xb9bcb8 }); };
    roof(HOUSE, H + .17, .75, .3, 0xc3c7c5); roof(BACK, 2.67, .5, .12, 0xbfc3c1); roof(PORT, 2.45, .1, .06, 0xc6cac8); for (const p of [PORT[2], PORT[3], PORT[1]]) { const c = [p[0] + (p[0] > -42 ? -.25 : .25), p[1] + (p[1] > -565 ? -.3 : .3)]; K.pole(...c, ground(...c) - .2, base + 2.4, .045, 0xc9ccca); K.post(...c, .1); }
    K.lay("concrete", [[-45.4, -567.3], [-38.2, -566.3], [-38.8, -562.1], [-46, -563.1]]);
    // (and its drive, from the crossing it shares with 21B, as in the aerial)
    K.lay("concrete", [[-38.2, -566.3], [-28.7, -565.7], [-29.1, -563.15], [-38.5, -564.35]]);
    // (the shrubs along its front, which are most of what you see)
    const bushes = [[-35.4, -575.6, 1.5, 2.4, 0x5d6b38], [-34.6, -573.2, 1.7, 2.9, 0x4b5b34], [-35.6, -570.6, 1.4, 2.1, 0x66733f], [-33.2, -575.2, 1.1, 1.5, 0x77833f], [-36.2, -568.2, 1, 1.3, 0x55663d]]; for (const [x, z, r, h, c] of bushes) K.leaves(x, ground(x, z) + h * .42, z, r, h * .6, c, { rough: .22, sprays: small ? 2 : 6 });
    K.tree(-32.6, -571.4, 5.2, 2.6, { bark: 0x6b6256, leaf: [0x55673a, 0x4b5b34, 0x61733f], trunks: 2, clumps: small ? 6 : 9, r: .1, from: .3, sprays: small ? 1 : 3 }); }
}
