// The Lions' barbecue shelter in The Glade, and the young trees along the path to it (Rod's photos of 14, 26 and 27 December 2026: "Lions BBQ shed is wrong"). It was drawn twice before, one on top of
// the other: a gable with a chimney in app.html, and a raised one with a brick barbecue in glade-soundshell.mjs. The real one is a long low iron roof on twelve timber posts over a slab, open all round
// but for a boarded bay on the beach side and a narrow one with the meter box at the west end, where the post carries on up through the roof with a floodlight on top.
//
// The roof's corners are off the state's aerial photo; the posts, heights and what's under it are off Rod's photos, two of which were solved for where they were taken from: ten points on it come out within
// 10 cm. The phone says those were taken with its widest lens (13 mm), and they weren't: they fit at 24. Guesses: the frame up under the roof, and the far sides of the barbecue. The round signs have the Lions' real emblem on since 1 January 2027 (lions-emblem.mjs: Ash, with their authority), or a plain one of our own with the club's name if it didn't load.
import { draw as lionsEmblem } from "./lions-emblem.mjs?v=1";
import { bits } from "./inverloch-bits.mjs?v=6";

const AT = [59.29, -194.28], TURN = .208, C = Math.cos(TURN), S = Math.sin(TURN), LONG = 4.22, OUT = 2.95;
// u: along it from the middle, east; v: across it, towards the beach
export const spot = (u, v) => [AT[0] + C * u - S * v, AT[1] + S * u + C * v];
const ring = (u0, u1, v0, v1) => [spot(u0, v0), spot(u1, v0), spot(u1, v1), spot(u0, v1)];
export const SLAB = ring(-4.5, 4.5, -3.2, 3.1), ROOF = ring(-5.18, 5.18, -3.73, 3.73), PAD = ring(1.35, 3.05, 3.1, 4.05);
export const POSTS = [[LONG, -OUT], [1.2, -OUT], [-1, -OUT], [-LONG, -OUT], [LONG, OUT - .1], [1.15, OUT - .1], [-1.1, OUT - .1], [-LONG, OUT - .1], [-LONG, 2.05]];
// the young trees along the path: x, z, how high, how wide, and 1 if it's still on its stakes in a ring of bark, 2 for a bushy one with a lot of stems
export const YOUNG = [[88.4, -193.2, 2.7, .8, 1], [76.7, -199.6, 2.9, 1, 1], [72.4, -202.3, 3.7, 1.7, 1], [63.6, -208.6, 3.4, 1.3, 0], [58.4, -206.2, 2.3, 1.9, 2], [56.8, -212.7, 4.8, 2.6, 0]];
export const noPeople = (x, z) => { const a = x - AT[0], b = z - AT[1]; return Math.abs(a * C + b * S) < 5 && Math.abs(-a * S + b * C) < 4.2 || YOUNG.some(p => Math.hypot(p[0] - x, p[1] - z) < 1); };
export const gone = () => false;

export const art = {
  // the Lions' emblem, or a round sign with the club's name on it
  round: [.66, .66, 190, (g, w, h, { text }) => { if (lionsEmblem(g, w / 2, h / 2, w * .99)) return; const disc = (r, hex) => { g.fillStyle = hex; g.beginPath(); g.arc(w / 2, h / 2, w * r, 0, 6.3); g.fill(); }; disc(.495, "#d9b13b"); disc(.47, "#f3f1ea"); disc(.33, "#26479a"); text("LIONS", w / 2, h * .115, h * .105, w * .4, "#26479a"); text("CLUB", w / 2, h * .885, h * .1, w * .34, "#26479a"); text("INVERLOCH", w / 2, h * .45, h * .12, w * .56, "#f2cf5b"); text("& DISTRICT", w / 2, h * .57, h * .085, w * .46, "#f2cf5b"); }, true, 1],
};

// The lawn comes up level with the slab, which stands on its highest corner: how much higher than the land the grass is, up to WIDE metres out from it
const WIDE = 2.6, GRASS = [-4.5, 4.5, -3.2, 4.08], off = (u, v) => [Math.max(GRASS[0], Math.min(GRASS[1], u)), Math.max(GRASS[2], Math.min(GRASS[3], v))];
export const lawn = (ground, top) => { const over = (u, v) => { const [a, b] = off(u, v), d = Math.hypot(u - a, v - b), e = spot(a, b); return d >= WIDE ? 0 : Math.max(0, top - ground(...e)) * (1 - d / WIDE) ** 1.6; }, P = [];
  const N = (a, b, step) => Math.max(1, Math.round((b - a) / step)), grid = (u0, u1, v0, v1, s = .9) => { const n = N(u0, u1, s), k = N(v0, v1, s); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => { const u = u0 + (u1 - u0) * a / n, v = v0 + (v1 - v0) * b / k, p = spot(u, v); return [p[0], over(u, v), p[1]]; }); P.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); } };
  const [a, b, c, d] = GRASS, O = WIDE; grid(a - O, a, c - O, d + O); grid(b, b + O, c - O, d + O); grid(a, b, c - O, c); grid(a, b, d, d + O); grid(a, 1.33, 3.12, d); grid(3.07, b, 3.12, d); return { positions: new Float32Array(P), over }; };

export function build(K, T, m, { shade } = {}) {
  const { ground, box, beam, rgb } = K, B = bits(K), AX = [C, S], AV = [-S, C], TIMBER = 0x5d5046, GREY = 0x6f675d, DARK = 0x463c35;
  const land = []; for (let u = -4.5; u <= 4.5; u += .75) for (const v of [-3.2, -2.3, -1.4, -.5, .4, 1.3, 2.2, 3.1]) land.push(ground(...spot(u, v))); const g = Math.max(...land) + .04, low = Math.min(...land), up = (u, v, h) => { const p = spot(u, v); return [p[0], g + h, p[1]]; };
  // ==== the slab, just clear of the land where that's highest under it. You stand on it
  box(spot(0, -.05), AX, 9, g - low + .3, 6.3, low - .3, 0xb1aca2); K.floor(SLAB, g); box(spot(2.2, 3.575), AX, 1.7, g - low + .26, .95, low - .28, 0xa9a49a); K.floor(PAD, g - .02);
  // (it's always in the roof's shade, so it's lit as what's under a roof is, or it comes out nearly black)
  { const q = ring(-4.44, 4.44, -3.14, 3.04).map(p => [p[0], g + .012, p[1]]), eye = up(0, 0, 9); K.roofed(q[0], q[1], q[2], 0xb8b2a6, 1, eye); K.roofed(q[0], q[2], q[3], 0xb8b2a6, 1, eye); }
  // the grass up to it
  { const { positions, over } = lawn(ground, g - .03); if (m?.addParts && shade) m.addParts([{ positions, color: [.105, .215, .052], matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], onGround: true, doubleSide: true, styled: true, roughness: .96, onMesh: shade(1) }]);
    K.floor(ring(-4.5 - WIDE, 4.5 + WIDE, -3.2 - WIDE, 4.08 + WIDE), (x, z) => { const a = x - AT[0], b = z - AT[1], h = over(a * C + b * S, -a * S + b * C); return h > .01 ? ground(x, z) + h : null; }); }
  // ==== the posts, the beams along the eaves, a tie across each pair, and the frame above it
  for (const [u, v] of POSTS) { box(spot(u, v), AX, .23, 2.5, .23, g, u < -4 ? GREY : TIMBER, .92 + (Math.abs(u * 7 + v) % 1) * .14); K.post(...spot(u, v), .15); }
  for (const v of [-OUT, OUT - .1]) box(spot(0, v), AX, 9.3, .22, .1, g + 2.5, TIMBER, .95);
  const HIGH = 3.7, EAVE = 2.69, HALF = 3.73, slope = (HIGH - EAVE) / HALF, under = v => HIGH - .17 - Math.abs(v) * slope;
  for (const u of [-LONG, -1.05, 1.18, LONG]) { const end = Math.abs(u) > 4, hex = u < -4 ? GREY : u > 4 ? TIMBER : DARK; box(spot(u + (end ? Math.sign(u) * .17 : .17), -.05), AV, 6.35, .2, .09, g + 2.5, hex); beam(up(u, 0, 2.72), up(u, 0, under(0)), .05, hex, .9, .05);
    for (const s of [-1, 1]) { beam(up(u, s * 3.1, under(3.1) - .07), up(u, 0, under(0) - .07), .035, hex, .85, .07); beam(up(u, s * .06, 2.76), up(u, s * 1.35, under(1.35) - .15), .035, hex, .8, .045); } }
  for (const v of [-2.4, -1.2, 1.2, 2.4]) beam(up(-4.6, v, under(v) - .035), up(4.6, v, under(v) - .035), .03, DARK, .8, .03);
  // ==== the roof: light grey iron, white boards at the road end and weathered ones at the other, and a gutter each side
  { const F = K.on(spot(LONG, OUT), spot(LONG, -OUT), g), he = EAVE + slope * (HALF - OUT); K.gable(F, { u0: 0, u1: OUT * 2, o0: -LONG * 2, o1: 0, he0: he, hr: HIGH, over: [HALF - OUT, 5.18 - LONG, 5.18 - LONG], hex: 0xc9cdce, trim: 0xd6d4cc, under: 0x59564f, t: .13 }); }
  { const p = spot(LONG + .19, -OUT - .1); K.pole(p[0], p[1], g - .1, g + 2.45, .042, 0xe6e6e0); beam([p[0], g + 2.44, p[1]], up(LONG + .3, -HALF - .02, 2.62), .035, 0xe6e6e0); }
  // ==== the boarded bay on the beach side, and the narrow one at the west end with the meter box on it
  const boards = (F, u0, u1, o, h0, h1, hex) => { const n = Math.round((h1 - h0) / .15), s = (h1 - h0) / n; for (let i = 0; i < n; i++) F.box(u0, u1, o - .018, o + .018, h0 + i * s + .008, h0 + (i + 1) * s, hex, .86 + ((i * 7) % 5) * .055); };
  { const F = K.on(spot(-1.1, OUT - .1), spot(1.15, OUT - .1), g); boards(F, .125, F.L - .125, 0, .06, 2.47, 0x6b5546); K.wallIn(ring(-1.1, 1.15, OUT - .16, OUT - .04)); F.flat(0xb9b4a8, F.L / 2 - .13, F.L / 2 + .13, 1.95, 2.21, -.032); }
  { const F = K.on(spot(-LONG, 2.05), spot(-LONG, OUT - .1), g); boards(F, .12, F.L - .12, 0, .06, 2.47, 0x8b8377); K.wallIn(ring(-LONG - .1, -LONG + .06, 2.05, OUT - .1));
    F.box(.1, .7, .03, .2, .95, 1.98, 0xaaa798); F.box(.125, .675, .2, .212, .975, 1.955, 0xb9b6a7); F.box(.59, .62, .212, .24, 1.4, 1.58, 0x77756c); F.flat(0x8d8b80, .2, .32, 1.68, 1.8, .222); }
  // the corner post goes on up through the roof, with a floodlight on it
  { const v = OUT - .1, y = HIGH - v * slope; box(spot(-LONG, v), AX, .2, 5.3 - y + .04, .2, g + y - .04, 0x8a857c); box(spot(-LONG, v), AX, .27, .3, .27, g + 5.3, 0x9b9c99); box(spot(-LONG, v), AX, .2, .2, .29, g + 5.35, 0xd8dcdc); box(spot(-LONG, v), AX, .34, .06, .34, g + y - .02, 0xc9cdce); }
  // ==== the round signs, hung from the tie at each end, and the right way round from under the roof as well
  for (const [a, b] of [[spot(LONG, .36), spot(LONG, -.3)], [spot(-LONG, -.36), spot(-LONG, .3)]]) { const F = K.on(a, b, g); F.pic("round", 0, F.L, 2.68, 3.34, .25); K.on(b, a, g).pic("round", 0, F.L, 2.68, 3.34, -.222); F.box(F.L / 2 - .02, F.L / 2 + .02, .2285, .2435, 2.62, 2.72, 0x6f6b64); }
  // ==== the barbecue: a long green cabinet across the middle, steel on top, two plates
  { const p = spot(.3, 0); box(p, AV, 1.86, .86, .78, g, 0x3f5142); box(p, AV, 1.92, .04, .84, g + .86, 0x8d9290); for (const s of [-1, 1]) { const q = spot(.3, s * .46); box(q, AV, .62, .012, .5, g + .9, 0x3a3d3d); }
    for (const w of [-1, 1]) { const F = w > 0 ? K.on(spot(.69, .9), spot(.69, -.9), g) : K.on(spot(-.09, -.9), spot(-.09, .9), g); for (const u of [.02, .62, 1.22]) F.flat(0x4a5e4d, u, u + .56, .08, .8, .012); } K.wallIn(ring(-.12, .72, -.96, .96)); }
  // ==== the tables: planks on black steel at the road end, an A-frame at the other
  { const p = spot(2.55, -.25); B.table(p[0], p[1], TURN + Math.PI / 2, { y: g, wood: 0x3a3331, leg: 0x202123 }); }
  { const l = 1.85, WOOD = 0x4a3f38, p = (a, b) => spot(-2.35 + b, -.35 + a); for (const b of [-.3, -.1, .1, .3]) box(p(0, b), AV, l, .045, .185, g + .72, WOOD, .92 + (b + .3) * .2); for (const s of [-1, 1]) { for (const b of [.08, -.09]) box(p(0, s * .72 + b), AV, l, .045, .155, g + .43, WOOD, .95); for (const e of [-1, 1]) { const a = p(e * l * .34, s * .74), b = p(e * l * .34, s * .2); beam([a[0], g, a[1]], [b[0], g + .72, b[1]], .035, WOOD, .8, .05); } } for (const e of [-1, 1]) box(p(e * l * .34 + .06, 0), AX, 1.56, .08, .045, g + .35, WOOD, .8); K.wallIn([p(-l / 2, -.86), p(l / 2, -.86), p(l / 2, .86), p(-l / 2, .86)]); }
  // ==== the water bottle filler, on its own bit of slab
  { const p = spot(2.05, 3.42), F = K.on(spot(1.88, 3.53), spot(2.22, 3.53), g - .04); box(p, AX, .34, 1.42, .2, g - .04, 0x2f6fae); box(p, AX, .36, .05, .22, g + 1.38, 0xd7dbdc); F.flat(0xe9eef0, .05, .29, .72, 1.22, .012); F.box(.06, .28, 0, .2, .84, .9, 0xb4babc); K.post(...p, .2); }

  // ==== the young trees: a thin stem and bunches of leaves, and stakes in a ring of bark round the newest
  const LEAF = [0x5d7340, 0x6a804a, 0x54693a], ring10 = (x, z, r) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * .6283) * r, z + Math.sin(i * .6283) * r]);
  for (const [i, [x, z, h, wide, kind]] of YOUNG.entries()) { const y = ground(x, z), a0 = x * 1.7, r = wide / 2, stem = (dx, dz, top, w) => K.limb([x + dx * .3, y - .1, z + dz * .3], [x + dx, y + top, z + dz], w, w * .55, 0x85776a);
    if (kind === 2) for (let j = 0; j < 5; j++) { const a = a0 + j * 1.257; stem(Math.cos(a) * r * .5, Math.sin(a) * r * .5, h * .6, .04); } else stem(.04, -.03, h * .74, .024 + h * .008);
    if (kind === 1) { K.lay("bark", ring10(x, z, .78), .012); for (let j = 0; j < 3; j++) { const a = a0 + j * 2.094, p = [x + Math.cos(a) * .38, z + Math.sin(a) * .38], q = [x + Math.cos(a + 2.094) * .38, z + Math.sin(a + 2.094) * .38]; K.pole(p[0], p[1], y - .1, y + 1.5, .026, 0x9c835c); K.beam([p[0], y + 1.16, p[1]], [q[0], y + 1.16, q[1]], .006, 0xa8957a, 1, .024); } }
    const bunch = kind === 2 ? [[.55, .8], [.66, 1], [.72, .9], [.8, .75], [.9, .6]] : h > 3.5 ? [[.36, .55], [.45, .75], [.54, .8], [.62, .85], [.7, .8], [.78, .75], [.87, .6], [.96, .42]] : [[.24, .55], [.44, .62], [.62, .8], [.78, .7], [.94, .45]];
    bunch.forEach(([k, w], j) => { const a = a0 + j * 2.4, big = kind === 2 || h > 3.5, o = r * (big ? .55 : .22), R = r * w * (big ? .62 : .85); K.leaves(x + Math.cos(a) * o, y + h * k, z + Math.sin(a) * o, R, R * .78, LEAF[(i + j) % 3], { n: big ? 6 : 5, rough: .3, sprays: big ? 9 : 5 }); }); K.plant(x, z, kind === 2 ? .5 : .2); }
}
