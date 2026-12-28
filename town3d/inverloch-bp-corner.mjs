// The corner of Williams Street in front of the BP, up to the roundabout, off three of the photos Rod took there on 24 December 2026 (they aren't in here): the traffic island in the middle of
// Williams Street, with its gravel, its way through and its signs; the paint round it; the green sign to Korumburra and the light on its timber pole on the BP's corner; the drain and its
// white post beside the drive; and number 23 next door, the white house behind the shrubs. The town had a bare grey wedge standing in a hole in the road, and a shop where the house is.
//
// The island, its lines, the sign and the pole are where the state's aerial photo has them, to about a quarter of a metre. The house stands on the town's outline of it: from the street it's
// a white wall and a window over the bushes, so the rest of it is a guess, and it's plain.
import { clear, inside, line } from "./inverloch-kit.mjs?v=13";
import { outline, inset } from "./inverloch-junction.mjs?v=3";

// the island's kerb at the road, north part and south part ([x, z, how round the corner is]), and the flat bit between them where you cross
export const NORTH = [[-12.88, -594.85, .45], [-9.22, -593.42, .5], [-9.82, -591.55, .12], [-12.52, -591.55, .12]], SOUTH = [[-12.5, -590.05, .12], [-10.42, -590.05, .12], [-11.4, -587.55, .3], [-12.24, -587.55, .3]];
export const CROSS = [[-12.54, -591.62], [-9.78, -591.62], [-10.44, -589.98], [-12.5, -589.98]], POLE = [-11.22, -592.95];
// the gap the town's two lanes leave there: asphalt goes under it all, a little lower than the road and in under its edges
export const GAP = [[-13, -593.7], [-8.25, -592.95], [-8.35, -592.45], [-11.5, -585.9], [-11.95, -585.9]];
export const SIGN = [[-21.6, -594.35], [-19.2, -594.35]], LIGHT = [-25.5, -601.1], GUIDE = [-23.3, -580.05];
// number 23: the house, the lower part behind it, and its carport's roof. (The town's own outline, 260 in town.json)
export const HOUSE = [[-53.5, -579.2], [-37.1, -577], [-38.5, -566.8], [-54.9, -569.1]], BACK = [[-54.6, -568.9], [-46.7, -567.85], [-47.3, -563.3], [-55.2, -564.4]], PORT = [[-45.6, -567.6], [-38.3, -566.6], [-38.9, -561.9], [-46.2, -562.9]];
const OLD = [-46, -573.02];
export const gone = (x, z) => Math.hypot(OLD[0] - x, OLD[1] - z) < 2;
export const noPeople = (x, z) => [HOUSE, BACK, PORT, GAP].some(r => inside(r, x, z));
// what the model has there that goes: the wedge (the ring keeps to the gap, so it cuts no road), and what grows on the house's block
const WEDGE = [[-12.05, -590.9], [-11.35, -592.3], [-10.4, -592.45], [-9.72, -592], [-9.55, -591.25], [-10.72, -588.3], [-11.2, -587.45], [-11.85, -587.45]];
export const clearings = [...clear(WEDGE).map(c => ({ ...c, roads: true })), ...clear([[-57, -581], [-31, -577.5], [-32.5, -562], [-58.5, -565.5]], OLD)];

export const art = {
  korum: [2.4, .46, 60, (g, w, h, { box, text }) => { box("#dfe6df", 0, 0, w, h); box("#1f6a43", 3, 3, w - 6, h - 6); g.fillStyle = "#e6ebe4"; g.beginPath(); for (const [i, [x, y]] of [[.035, .5], [.085, .18], [.105, .18], [.068, .5], [.105, .82], [.085, .82]].entries()) g[i ? "lineTo" : "moveTo"](w * x, h * y); g.fill(); text("C441", w * .21, h * .53, h * .54, w * .17, "#e3c84c", { weight: 800 }); text("Korumburra", w * .56, h * .53, h * .58, w * .48, "#e6ebe4", { weight: 700 }); text("28", w * .9, h * .53, h * .58, w * .12, "#e6ebe4", { weight: 700 }); }, false, 1],
};

// ---- the white paint, [x, z, x, z, how wide], which tools/inverloch/road-lines.mjs puts in with the rest of the town's: round the island, the two lines behind it running into one, the give way dashes over to the
// BP's corner, and the short dashes along the edge of the road past its drive
export const strokes = () => { const out = [], run = (pts, w) => pts.slice(1).forEach((p, i) => out.push([...pts[i], ...p, w]));
  run([[-12.72, -591.35], [-13.2, -595.25], [-8.72, -593.52]], .15); run([[-12.68, -589.5], [-12.52, -580.35]], .15); run([[-10.12, -589.6], [-11.35, -585.2], [-12.4, -581.2]], .15);
  const Q = line([-14.2, -595.9], [-19.25, -599.65]); for (let u = 0; u + .6 < Q.L + .01; u += (Q.L - .6) / 5) out.push([...Q.at(u), ...Q.at(u + .6), .3]);
  for (const [x, z] of [[-16.65, -584.6], [-16.7, -580.7], [-17.1, -576.7], [-17.6, -572.7], [-18.15, -568.7]]) out.push([x, z - .5, x - .05, z + .5, .15]);
  return out; };

export function build(K) {
  const { rgb, ground, small, rnd } = K, ROAD = .29, UP = .14, at = (p, h) => [p[0], ground(...p) + ROAD + h, p[1]], KERB = 0x9c978b, SIDE = 0x8a857a, GREY = 0x9aa1a4, WHITE = 0xd6d8d3;
  // ---- the island: a sloping concrete kerb round each part, gravel inside it, and the way through with its two pads of white dots
  K.lay("asphalt", GAP, .22);
  const GOLD = [0xb7965f, 0xa98852, 0xc3a470, 0x9b7c48, 0xb08e58];
  const gravel = (T, h, deep) => { if (deep) { const M = T.map((p, i) => [0, 1].map(k => (p[k] + T[(i + 1) % 3][k]) / 2)); for (const t of [[T[0], M[0], M[2]], [M[0], T[1], M[1]], [M[2], M[1], T[2]], M]) gravel(t, h, deep - 1); } else K.up(K.solid, ...T.map(p => at(p, h)), rgb(GOLD[Math.floor(rnd() * 5)], .92 + rnd() * .16)); };
  for (const part of [NORTH, SOUTH]) { const R = outline({ ring: part }), A = inset(R, .2), B = inset(R, .32), n = R.length; R.forEach((p, i) => { const j = (i + 1) % n; K.quad(K.solid, at(p, -.16), at(R[j], -.16), at(R[j], .02), at(p, .02), rgb(SIDE)); K.quad(K.solid, at(p, .02), at(R[j], .02), at(A[j], UP), at(A[i], UP), rgb(KERB, i % 3 ? 1 : .94)); K.quad(K.solid, at(A[i], UP), at(A[j], UP), at(B[j], UP), at(B[i], UP), rgb(KERB, 1.06)); K.quad(K.solid, at(B[i], UP), at(B[j], UP), at(B[j], UP - .06), at(B[i], UP - .06), rgb(SIDE)); });
    const C = inset(outline({ ring: part.map(([x, z]) => [x, z]) }), .3); for (const T of [[C[0], C[1], C[2]], [C[0], C[2], C[3]]]) gravel(T, UP - .03, small ? 2 : 3); K.floor(R, (x, z) => ground(x, z) + ROAD + UP - .02); }
  { const R = CROSS, top = .03; for (let i = 0; i < 4; i++) K.quad(K.solid, at(R[i], -.16), at(R[(i + 1) % 4], -.16), at(R[(i + 1) % 4], top), at(R[i], top), rgb(SIDE)); K.quad(K.solid, ...R.map(p => at(p, top)), rgb(0xa5a094)); K.floor(R, (x, z) => ground(x, z) + ROAD + top);
    for (const x of [-12.2, -11.05]) { const w = .56, z0 = -591.42, z1 = -590.2; K.quad(K.solid, at([x, z0], top + .014), at([x + w, z0], top + .014), at([x + w, z1], top + .014), at([x, z1], top + .014), rgb(0xd3d2ca)); if (!small) for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const a = x + .07 + i * .16, b = z0 + .07 + j * .195; K.quad(K.solid, at([a, b], top + .026), at([a + .1, b], top + .026), at([a + .1, b + .1], top + .026), at([a, b + .1], top + .026), rgb(0xbfbeb5)); } } }
  K.floor(GAP, (x, z) => ground(x, z) + .255);
  // the line down the island's street side runs over the gap, so it's laid here
  K.mark([[-9.45, -591.3], [-8.72, -593.52]], .15, 0xe6e4da, .235);
  // ---- its pole: give way, and keep left under it, to you as you come up from the south
  { const [x, z] = POLE, g = ground(x, z) + ROAD + UP - .05, F = K.on([x - .43, z + .03], [x + .43, z - .03], g); K.pole(x, z, g - .1, g + 2.78, .032, GREY); K.pole(x, z, g - .06, g + .26, .036, 0x7a4a33); K.post(x, z, .07);
    F.pic("reserveWayIn.giveway", 0, F.L, 2, 2.76, .062); K.tri(K.solid, F.X(0, .045, 2.75), F.X(F.L, .045, 2.75), F.X(F.L / 2, .045, 2.01), rgb(0xa9aeb0)); for (const h of [2.62, 2.3]) F.box(F.L / 2 - .14, F.L / 2 + .14, .02, .042, h, h + .03, 0x8d9396);
    const a = F.L / 2 - .225, b = a + .45, mid = F.L / 2, o = .058; F.box(a, b, .034, .05, 1.12, 1.74, 0xb4b9ba); F.flat(0xe9e9e3, a + .012, b - .012, 1.132, 1.728, .054); const ink = rgb(0x1d1f21), P = (u, h) => F.X(u, o, h); K.quad(K.solid, P(mid - .08, 1.4), P(mid + .13, 1.62), P(mid + .08, 1.67), P(mid - .13, 1.45), ink); K.tri(K.solid, P(mid - .185, 1.34), P(mid - .02, 1.4), P(mid - .125, 1.51), ink); F.flat(0x1d1f21, a + .07, b - .07, 1.2, 1.235, o); F.flat(0x1d1f21, a + .1, b - .1, 1.27, 1.3, o); }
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
    // (the shrubs along its front, which are most of what you see)
    const bushes = [[-35.4, -575.6, 1.5, 2.4, 0x5d6b38], [-34.6, -573.2, 1.7, 2.9, 0x4b5b34], [-35.6, -570.6, 1.4, 2.1, 0x66733f], [-33.2, -575.2, 1.1, 1.5, 0x77833f], [-36.2, -568.2, 1, 1.3, 0x55663d]]; for (const [x, z, r, h, c] of bushes) K.leaves(x, ground(x, z) + h * .42, z, r, h * .6, c, { rough: .22, sprays: small ? 2 : 6 });
    K.tree(-32.6, -571.4, 5.2, 2.6, { bark: 0x6b6256, leaf: [0x55673a, 0x4b5b34, 0x61733f], trunks: 2, clumps: small ? 6 : 9, r: .1, from: .3, sprays: small ? 1 : 3 }); }
}
