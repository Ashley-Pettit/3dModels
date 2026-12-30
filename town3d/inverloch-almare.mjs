// Round the Invy Cafe (Al Mare), 9 Williams Street: its south end by the footpath, Gelato Alley down its north side, the long grey block building behind it with the timber room upstairs, and
// the empty block at 7 with its temporary fence (Rod's photos, 24 December 2026, three of them, and what shows of it in the ones he took of the childcare centre next door).
//
// The cafe's front, in inverloch-williams.mjs, came 7 m forward to the footpath with these: that's where the phone's own position, the childcare centre's fence and the brick pier beside the path
// all put it. The upstairs room was lined up from both sides (3 px); the rest here is read off one photo at a time, so it's good to half a metre or so. The back of it all is a guess.
import { line, four, inside, clear } from "./inverloch-kit.mjs?v=15";
import { at } from "./inverloch-childcare.mjs?v=11";
import { topped } from "./inverloch-roof-tops.mjs?v=1";

const P = (...q) => q.map(p => at(...p));
// (the same measure as the childcare centre's: a metres west, b metres south)
export const REAR = P([4.29, 12.87], [4.29, 24.86], [27.5, 24.76], [27.4, 12.86]), SOUTH = 25.88, NORTH = 13.72, FRONT = -7.08, LOT = P([-7, 25.95], [-7, 41.5], [27, 41], [27, 25.2], [-7, 25.2]);
export const FENCE = [[-1, 39.4], [-2.05, 35.9], [-2.75, 32.5], [-3.4, 29.6], [-4.1, 26.9]];
export const gone = () => false;   // (what stood here is left out by inverloch-williams.mjs already)
export const noPeople = (x, z) => [REAR, LOT].some(r => inside(r, x, z));
export const clearings = clear(P([-6.8, 26.2], [-6.8, 41], [27, 40.6], [27, 26.2])).map(c => ({ ...c }));

const type = { face: "Verdana, sans-serif", weight: 700 };
const ART = {
  gelato: [1.9, 1.1, 90, (g, w, h, { box, text }) => { box("#6b2a28", 0, 0, w, h); text("gelato", w * .5, h * .45, h * .46, w * .74, "#b9b3a8", { face: "'Brush Script MT', 'Segoe Script', cursive", weight: 400, turn: -.03 }); text("AL MARE", w * .62, h * .74, h * .17, w * .42, "#d9d6cf", type); }],
  alley: [1.75, .37, 90, (g, w, h, { box, text }) => { box("#23262b", 0, 0, w, h); box("#c9cbca", 0, 0, w, h * .06); box("#c9cbca", 0, h * .94, w, h * .06); text("Gelato Alley", w * .47, h * .53, h * .6, w * .7, "#e6e8e7"); g.fillStyle = "#e6e8e7"; g.beginPath(); g.moveTo(w * .88, h * .32); g.lineTo(w * .945, h * .52); g.lineTo(w * .88, h * .72); g.fill(); }],
  invy: [.74, .74, 90, (g, w, h, { text }) => { g.fillStyle = "#6f9cc0"; g.beginPath(); g.arc(w / 2, h / 2, w * .49, 0, 6.3); g.fill(); g.strokeStyle = "#dbe5ec"; g.lineWidth = w * .02; g.beginPath(); g.arc(w / 2, h / 2, w * .45, 0, 6.3); g.stroke(); for (const a of [-.5, -.25, 0, .25, .5]) { g.beginPath(); g.moveTo(w * (.5 + a * .75), h * .6); g.lineTo(w * (.5 - a * .22), h * .16); g.stroke(); } text("INVY", w / 2, h * .75, h * .2, w * .5, "#e6edf1", type); }, true],
  cafe: [1.55, .6, 80, (g, w, h, { text }) => { text("LICENSED", w * .13, h * .2, h * .15, w * .25, "#8fb3cf", { weight: 400 }); text("Café", w * .52, h * .5, h * .95, w * .56, "#e9ebea", { face: "'Brush Script MT', 'Segoe Script', cursive", weight: 700, turn: -.05 }); text("AL MARE", w * .84, h * .8, h * .2, w * .3, "#8fb3cf", type); }, true],
  entry: [.52, .52, 90, (g, w, h, { text }) => { g.fillStyle = "#202327"; g.beginPath(); g.arc(w / 2, h / 2, w * .49, 0, 6.3); g.fill(); text("GELATO", w / 2, h * .42, h * .18, w * .8, "#dfe2e2", type); text("entry >", w / 2, h * .62, h * .16, w * .6, "#dfe2e2", { weight: 400 }); }, true],
};
// (on the second picture: the first is full)
export const art = Object.fromEntries(Object.entries(ART).map(([n, a]) => [n, [a[0], a[1], a[2], a[3], a[4] || false, 1]]));

export function build(K, T, m) {
  const { rgb, ground, small, solid } = K, A = [-.9927, -.1206], B = [-.1206, .9927], GREY = 0xa6a59f, PALE = 0xc2c0b8, DARK = 0x383d45, WOOD = 0x65503f, BRICK = 0xa8553d, BLUE = 0x8ab6dc, STEEL = 0x5a5f64, GALV = 0xaab0b3;
  const G = ground(...at(4, 19)) + .05, X = (a, b, h) => { const [x, z] = at(a, b); return [x, G + h, z]; }, on = (p, q, y = G) => K.on(at(...p), at(...q), y), pane = (cols = [.5]) => ({ bar: 0x23272c, w: .05, cols, hex: 0x515c64, low: 0x1f2529 });

  // ==== the block building: its south wall straight along the empty block, its roof climbing to the north
  { const H = b => 3.42 + (24.86 - b) * .13, h0 = H(24.86), h1 = H(12.87), S = on([27.5, 24.76], [4.29, 24.86]), E = on([4.29, 24.86], [4.29, 12.87]), W = on([27.4, 12.86], [27.5, 24.76]), N = on([4.29, 12.87], [27.4, 12.86]);
    S.skin("block", GREY, [[0, -1.6], [S.L, -1.6], [S.L, h0], [0, h0]]); S.box(-.05, S.L + .05, .005, .1, h0 - .04, h0 + .12, 0x4a4f57); W.skin("block", GREY, [[0, -1.6], [W.L, -1.6], [W.L, h0], [0, h1]], [], { k: .92 }); N.skin("block", PALE, [[0, -1.2], [N.L, -1.2], [N.L, h1], [0, h1]], [], { k: .95 });
    E.wall("block", PALE, [[0, -1.2], [E.L, -1.2], [E.L, h1], [0, h0]], [{ at: [9.6, 10.6, -.1, 2.05], d: .08, door: 0x2f3338, jamb: 0x3f444b }]); { const u = 8.2, v = E.L - .02; E.flat(DARK, u, v, 3.05, 4.75, .02); for (const p of [8.75, 9.6]) E.box(p, p + .7, .021, .05, 3.5, 4.05, 0x76838c); }
    topped(K, [X(4.1, 25.05, h0 + .13), X(27.7, 24.95, h0 + .13), X(27.6, 12.7, h1 + .16), X(4.1, 12.7, h1 + .16)], 0x8d9194, { t: .1, edge: 0x4a4f57, eave: A }, { units: 1, solar: [4, 2], busy: [[10, 15, 2.9], [13, 15, 2.9], [10, 18.3, 2.9], [13, 18.3, 2.9], [17.1, 15, 3.4], [7.2, 22.6, .5], [16.2, 21.4, .5], [17.6, 21.4, .5]].map(([a, b, r]) => [...at(a, b), r]) });
    for (const [a, b] of [[7.2, 22.6], [16.2, 21.4], [17.6, 21.4]]) { const [x, z] = at(a, b), y = G + H(b) + .1; K.pole(x, z, y, y + .34, .2, 0xb7bbbb); K.pole(x, z, y + .34, y + .5, .3, 0xc6c9c8); }
    // the room upstairs: timber boards to the south and north, dark iron down its sides, and a lower one beside it with a tipped roof
    const up = (a0, a1, b0, b1, top, back, f) => { const lo = 3.3; for (const [p, q, hex, l, r, w] of [[[a1, b1], [a0, b1], f[0], top, top, f[2] || []], [[a0, b1], [a0, b0], DARK, top, back, []], [[a0, b0], [a1, b0], f[1], back, back, f[3] || []], [[a1, b0], [a1, b1], DARK, back, top, []]]) { const F = on(p, q); F.wall("rib", hex, [[0, lo], [F.L, lo], [F.L, r], [0, l]], w.map(at4 => ({ at: at4, d: .07, jamb: 0x2b2f34, glass: pane() }))); } K.plate([X(a0 - .12, b1 + .12, top + .1), X(a1 + .12, b1 + .12, top + .1), X(a1 + .12, b0 - .12, back + .1), X(a0 - .12, b0 - .12, back + .1)], 0x4a4f57, { t: .12, edge: 0x3f444b, eave: A }); };
    up(8.8, 14.6, 13, 20.1, 6.05, 6.15, [WOOD, WOOD, [[.35, 1.35, 4.35, 4.98], [2.3, 3.6, 4.35, 5.05]]]); up(14.72, 19.5, 13, 17, 5.2, 5.75, [DARK, DARK, [[1.2, 2.6, 4.45, 4.95]], [[.8, 1.5, 4.7, 5.2], [2.4, 3.6, 4.7, 5.2]]]); K.wallIn(REAR); }

  // ==== the cafe's south end: brick piers, the black board round from the front, and the bar open behind a paling fence
  { const p = [-3.45, SOUTH], q = [FRONT - .02, SOUTH], y = ground(...at(-5.4, SOUTH + .3)) + .33, F = on(p, q, y), L = F.L, f = .03; F.skin("brick", BRICK, [[0, -1], [L, -1], [L, 3.1], [0, 3.1]], [[[.34, .95], [L - .34, .95], [L - .34, 3.1], [.34, 3.1]]], { o: f });
    F.flat(0x211c19, .34, L - .34, .95, 2.2, f - .015); for (let i = 0; i < 6; i++) F.box(.55 + i * .47, .63 + i * .47, f - .012, f + .02, .95, 2.18, 0x5a3b28); F.skin("rib", 0xb4bac0, [[.34, 2.2], [L - .34, 2.2], [L - .34, 3.1], [.34, 3.1]], [], { o: f - .01, across: true }); F.box(.3, L - .3, 0, .1, 2.14, 2.24, 0x2a2d32); F.box(.3, L - .3, 0, .14, .88, .95, 0x7c6a55);
    F.box(-.04, L + .02, 0, .13, 3.09, 3.98, 0x22262b); F.pic("invy", 1.42, 2.16, 3.14, 3.88, .16); F.pic("cafe", 2.1, L - .02, 3.28, 3.84, .15); F.box(1.18, 2.5, 0, .1, 2.38, 3.06, 0x4a1f1d); F.pic("gelato", 1.2, 2.48, 2.4, 3.04, .115);
    if (!small) for (let i = 0; i < 7; i++) { const u = .6 + i * .4; F.box(u - .03, u + .03, .11, .17, 1.98, 2.08, 0xe9d8a4); }
    K.fence(P([-3.2, 26.55], [-6.85, 26.5]), { kind: "paling", h: 1.12, hex: 0x8f8871, post: 0x776f5a, step: 1.8 }); }
  // the yard behind it: a dark pergola, its roof on beams, and a brown screen along the block
  { const y = Math.max(ground(...at(-3.2, 24.8)), ground(...at(3.8, 24.8))), q = [[-3.3, 24.85], [4.2, 24.85], [4.2, 20.6], [-3.3, 20.6]], v = ([a, b], h) => { const [x, z] = at(a, b); return [x, y + h, z]; }; for (const p of [q[0], [.45, 24.85], q[1], q[3]]) { K.box(at(...p), A, .16, 2.55, .16, y - .1, 0x2b2f35); K.post(...at(...p), .12); } for (const [i, j] of [[0, 1], [3, 0]]) K.beam(v(q[i], 2.6), v(q[j], 2.6), .07, 0x2b2f35, 1, .14); K.plate(q.map(p => v(p, 2.86)), 0x3f444b, { t: .08, edge: 0x2b2f35, under: 0x5a5f64, eave: A }); K.fence(P([4.3, 25.3], [-3.3, 25.35]), { kind: "paling", h: 1.72, hex: 0x4a3529, post: 0x3a2a21, step: 1.9 });
    for (const a of [-1.8, -.2, 1.4]) { const [x, z] = at(a, 24.6); for (let i = 0; i < 14; i++) { const t = i * 2.4, r = .3 + (i % 3) * .06, c = Math.cos(t), s = Math.sin(t); K.tri(solid, [x - s * .05, y + 2.9, z + c * .05], [x + s * .05, y + 2.9, z - c * .05], [x + c * r, y + 3.1 + (i % 4) * .08, z + s * r], rgb(0x7f9a78, .8 + (i % 3) * .15)); } } }

  // ==== Gelato Alley, the cafe's north side: a blue wall under ribbed iron, a steel awning with the sign on chains, and the bamboo along the childcare centre's yard
  { const y = ground(...at(-3, NORTH - .6)) + .03, F = on([FRONT + .02, NORTH], [.3, NORTH], y), L = F.L; K.lay("concrete", P([-6.95, 11.75], [4.2, 11.75], [4.2, NORTH], [-6.95, NORTH]));
    F.wall("plain", BLUE, [[0, -.5], [L, -.5], [L, 3], [0, 3]], [], { o: .02 }); F.flat(0x17191d, 2.3, 5.1, .02, 2.28, .035); F.flat(0x414b52, 3.72, 4.98, .08, 2, .05); for (const u of [3.69, 4.35, 4.99]) F.box(u - .03, u + .03, .036, .075, .05, 2.04, 0xb9bfc1); F.skin("rib", 0xbdb9ae, [[2.66, 3], [L, 3], [L, 4.05], [2.66, 4.62]], [], { o: .03, across: true }); { const R = on([.3, NORTH], [FRONT + 2.7, NORTH], y); R.skin("rib", 0xa39f95, [[0, 3], [R.L, 3], [R.L, 4.62], [0, 4.05]], [], { o: -.02, across: true }); } K.quad(solid, F.X(2.66, .05, 4.62), F.X(L, .05, 4.05), F.X(L, -.05, 4.05), F.X(2.66, -.05, 4.62), rgb(0xd0d2d0));
    F.box(3, 4.92, .04, .11, 3.12, 4.2, 0x4a1f1d); F.pic("gelato", 3.02, 4.9, 3.14, 4.18, .125); F.box(0, .16, .022, .06, -.4, 3.05, 0xc6c9c8); F.box(5.3, 5.5, .022, .12, -.3, 3.1, 0xc3cbd1); K.limb(F.X(5.4, .1, 3.1), F.X(5.4, .1, 3.45), .09, .11, 0x23262b);
    const s = (u, o, h) => F.X(u, o, h); K.plate([s(1, 1.25, 2.5), s(6.9, 1.25, 2.42), s(6.9, .04, 2.6), s(1, .04, 2.68)], 0x6a6f74, { t: .1, edge: STEEL, under: 0x9da2a3, eave: A }); K.box([s(4.1, 1.18, 0)[0], s(4.1, 1.18, 0)[2]], A, .07, 2.4, .07, y - .02, STEEL); K.post(...at(FRONT + 4.12, NORTH - 1.18), .08);
    for (const u of [1.75, 3.35]) K.beam(s(u, 1.22, 2.12), s(u, 1.22, 2.42), .012, 0x9aa0a4); F.box(1.65, 3.45, 1.2, 1.24, 1.74, 2.12, 0x23262b); F.pic("alley", 1.67, 3.43, 1.75, 2.11, 1.255); { const E = on([FRONT - .32, NORTH - .02], [FRONT + .22, NORTH - .02], y); E.pic("entry", 0, .52, 1.55, 2.07, .05); const D = on([FRONT + .22, NORTH + .02], [FRONT - .32, NORTH + .02], y); D.pic("entry", .02, .54, 1.55, 2.07, 0); } }

  // ==== the empty block: dry grass, a gravel way in worn through it, a temporary fence on its feet, and two white containers down the back
  K.lay("dry", LOT); K.lay("gravel", P([-6.2, 32.5], [-5, 38.6], [-1.5, 39.4], [5, 37.4], [12, 36.2], [17, 34.4], [16.6, 31.9], [9, 32.6], [2.5, 33], [-2.4, 31.6]));
  for (let i = 0; i + 1 < FENCE.length; i++) { const p = at(...FENCE[i]), q = at(...FENCE[i + 1]), Q = line(p, q), a = Q.at(.05), b = Q.at(Q.L - .05), ya = ground(...a) + .12, yb = ground(...b) + .12, c = [[a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + 1.95, b[1]], [a[0], ya + 1.95, a[1]]]; c.forEach((s, j) => K.beam(s, c[(j + 1) % 4], .02, GALV)); K.net(...c); K.wallIn(four(Q, 0, Q.L, -.06, .06)); for (const s of i ? [q] : [p, q]) K.box(s, Q.n, .6, .15, .24, ground(...s) - .01, i === 1 ? 0xd9a92e : 0xcf9a86); }
  for (const [a, w] of [[20.6, 2.4], [23.6, 2.4]]) { const c = at(a, 31.5), y = ground(...c); K.box(c, A, w, 2.55, 5.8, y + .05, 0xd4d6d4); const F = K.on(at(a - w / 2, 28.59), at(a + w / 2, 28.59), y), S = K.on(at(a + w / 2, 34.41), at(a - w / 2, 34.41), y); for (const Q of [F, S]) { Q.flat(0x3a4046, .3, w - .3, .35, 1.1, .02); Q.flat(0x46525c, .3, w - .3, 1.25, 2, .02); } K.wallIn(P([a - w / 2, 28.6], [a + w / 2, 28.6], [a + w / 2, 34.4], [a - w / 2, 34.4])); }
  for (const [a, b, r] of [[-3, 28.2, .35], [-2.6, 30.6, .4], [6, 26.4, .5], [14, 26, .45], [1, 40.4, .5]]) K.tussock(...at(a, b), r, r * 1.4, [0xb09a5c, 0x9a8a4c, 0x7f8a45]);
}
