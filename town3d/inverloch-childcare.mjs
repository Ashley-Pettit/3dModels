// Inverloch Childcare, 11 to 13 Williams Street (Rod's photos, sent 25 December 2026: ten he took there the day before). It was a two-storey grey block with a row of shop windows. It's low and
// long: a tan brick room at the street end under one steep iron roof, a porch with the name along it, dark fascia all the way down the side, and a big flat roof over the play area at the back.
// In front, the little yard with its deck, sandpit and white fence; beside it, the car park with the crossing to the gate, and the gardens each side of the drive with the rocks in them.
//
// Seven of the photos were lined up with each other (to about 1 px in 1600) and set on the outline OpenStreetMap has. The north side of the car park is from two more, less exactly.
// The way in is as open as any other porch, but there's no inside: nothing past the doors is drawn, no children, no staff, and none of the cameras that are on its walls.
import { line, four, inside, clear } from "./inverloch-kit.mjs?v=14";
import { roofTop } from "./inverloch-roof-tops.mjs?v=1";

// a: metres west along the building from the porch's corner by the street; b: metres south of the porch's front
const O = [-44.64, -477.86], A = [-.9927, -.1206], B = [-.1206, .9927];
export const at = (a, b) => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
const P = (...q) => q.map(p => at(...p)), MIDDLE = [-65.33, -475.3];
// the walls you can't walk through; the asphalt; the gardens; the play area's fence
export const ROOM = P([.32, 6.75], [.32, 10.68], [40.4, 10.68], [40.4, -.9], [22.57, -.9], [22.57, -1.06], [18.67, -1.06], [18.67, .2], [8.54, .2], [8.54, -1.5], [8.25, -1.5], [8.25, 1.65], [7.1, 1.65], [7.1, 6.75]);
export const PARK = [[-6.95, -6], [-1.15, -5.95], [-1.15, -3.05], [19.4, -3.1], [21.4, -3.9], [24.35, -7.1], [25.3, -8.7], [27.6, -13.6], [22.6, -14.5], [22.1, -19.7], [-1.5, -19.7], [-1.5, -15.75], [-6.95, -15.75]];
export const PLAY = [[22.62, -1.1], [24.3, -6.75], [25.25, -8.6], [28, -14.2], [28.6, -20.2]];
const YARD = P([-7, -.6], [8, -.6], [8, 11.6], [-7, 11.6]);
export const gone = (x, z) => Math.hypot(x - MIDDLE[0], z - MIDDLE[1]) < 2;
export const noPeople = (x, z) => [YARD, ROOM, P(...PARK), P([22, -20.4], [43, -20.4], [43, 11], [22, 11])].some(r => inside(r, x, z));
export const clearings = [...clear(P([-6.9, -3], [-6.9, 11.8], [43, 11.8], [43, -3]), MIDDLE, B), ...clear(P([-6.9, -20.4], [43, -20.4], [43, -3], [-6.9, -3])).map(c => ({ ...c, roads: true }))];

// a hand print, its fingers spread away from the middle of the ring of five
const hand = (g, x, y, r, turn, hex) => { g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = hex; g.strokeStyle = hex; g.lineCap = "round"; g.beginPath(); g.ellipse(0, 0, r * .42, r * .4, 0, 0, 6.3); g.fill(); g.lineWidth = r * .2; for (const [a, l] of [[-.55, .98], [-.2, 1.12], [.14, 1.1], [.48, .95]]) { g.beginPath(); g.moveTo(Math.sin(a) * r * .3, -Math.cos(a) * r * .3); g.lineTo(Math.sin(a) * r * l, -Math.cos(a) * r * l); g.stroke(); } g.beginPath(); g.moveTo(r * .25, r * .05); g.lineTo(r * .75, -r * .2); g.stroke(); g.restore(); };
const hands = (g, x, y, r) => ["#c8323a", "#e79a86", "#d95a94", "#2f7fc4", "#35a04a"].forEach((c, i) => { const a = i / 5 * 6.2832; hand(g, x + Math.sin(a) * r * .55, y - Math.cos(a) * r * .53, r * .6, a, c); });
const round = { face: "'Arial Rounded MT Bold', 'Nunito', Verdana, sans-serif", weight: 900 };
const ART = {
  name: [4.35, .46, 60, (g, w, h, { text }) => text("Inverloch Childcare", w / 2, h * .54, h * .92, w * .98, "#52c47f", round), true],
  hands: [.92, .92, 90, (g, w, h) => hands(g, w / 2, h / 2, w * .5), true],
  welcome: [1.15, .3, 70, (g, w, h, { text }) => text("Welcome", w / 2, h * .54, h * .9, w * .96, "#52c47f", { face: "Verdana, sans-serif", weight: 400 }), true],
  timber: [2.45, .82, 80, (g, w, h, { box, text, rnd }) => { g.clearRect(0, 0, w, h); g.fillStyle = "#c08f4c"; g.beginPath(); g.moveTo(0, h * .05); for (let i = 1; i <= 9; i++) g.lineTo(w * i / 9, h * (.02 + rnd() * .07)); g.lineTo(w * .985, h * .55); g.lineTo(w, h * .93); for (let i = 8; i >= 0; i--) g.lineTo(w * i / 9, h * (.93 + rnd() * .07)); g.fill(); g.strokeStyle = "rgba(110,70,30,.35)"; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const y = h * (.1 + i * .095); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 6 - 3, w * .7, y + rnd() * 6 - 3, w, y + rnd() * 4 - 2); g.stroke(); } hands(g, w * .19, h * .5, h * .42); text("Inverloch", w * .62, h * .32, h * .32, w * .5, "#4f9358", round); text("Childcare", w * .62, h * .68, h * .32, w * .5, "#4f9358", round); }, true],
  board: [2.05, .85, 60, (g, w, h, { box, text }) => { box("#cfd3d0", 0, 0, w, h); text("Bringing children, families and", w * .04, h * .16, h * .11, w * .62, "#50565a", { align: "left", weight: 400, face: "Georgia, serif" }); text("community together", w * .04, h * .3, h * .11, w * .42, "#50565a", { align: "left", weight: 400, face: "Georgia, serif" }); hands(g, w * .76, h * .5, h * .4); }],
};
// (on the second picture: the first is full)
export const art = Object.fromEntries(Object.entries(ART).map(([n, a]) => [n, [a[0], a[1], a[2], a[3], a[4] || false, 1]]));

export function build(K, T, m) {
  const { rgb, ground, small, solid } = K, BRICK = 0xa58f6c, FASCIA = 0x2c3037, IRON = 0x4d525c, POST = 0x383c44, WHITE = 0xc0c2ba, STEEL = 0xadb1b4, SOFFIT = 0xbfc0ba, TIMBER = 0x6a3a28, DECK = 0x8d877b, CONC = 0xb3aea2, BOND = 0xa69d90, KERB = 0xaeaa9f;
  const G = ground(...at(4, 0)) + .05, X = (a, b, h) => { const [x, z] = at(a, b); return [x, G + h, z]; }, on = (p, q) => K.on(at(...p), at(...q), G), flat = (R, h, hex, k = 1) => { for (const [p, q, r] of K.cut(P(...R))) K.tri(solid, [p[0], G + h, p[1]], [r[0], G + h, r[1]], [q[0], G + h, q[1]], rgb(hex, k)); };
  const glass = (bar = 0x3a332d, cols = [.5], rows = []) => ({ bar, w: .06, cols, rows, hex: 0x515c62, low: 0x20262a });

  // ==== the ground: the yard, the paths, the asphalt with its gardens, and chips all over the play area
  K.lay("lawn", P([-6.95, .55], [8, .55], [8, 11.55], [-6.95, 11.55])); K.lay("bark", P([-7, -.05], [4.6, -.35], [4.6, .5], [-7, .55])); K.lay("concrete", P([-7.05, -2], [-7.05, -.05], [4.8, -.35], [4.95, 2.05], [7.1, 2.05], [7.1, 1.65], [8.25, 1.65], [8.6, .2], [13.1, .2], [13.1, -3], [-1.15, -3], [-1.15, -2]));
  K.lay("bark", P([13.1, -3], [13.1, .2], [18.67, .2], [18.67, -1.06], [22.57, -1.06], [24.2, -6.75], [24.2, -7], [21.4, -3.8], [19.4, -3]));
  K.lay("asphalt", P(...PARK)); K.lay("bark", P([-6.95, -5.85], [-6.95, -2], [-1.25, -2], [-1.25, -5.85])); K.lay("bark", P([-6.95, -15.85], [-1.6, -15.85], [-1.6, -20.45], [-6.95, -20.45])); K.lay("bark", P([-1.6, -19.8], [22.1, -19.8], [22.7, -14.6], [27.7, -13.7], [28.5, -20.45], [-1.6, -20.45]));
  K.lay("bark", P(...PLAY, [43, -20.4], [43, 11], [40.4, 11], [40.4, -.9], [22.62, -.9])); K.lay("concrete", P([22.7, -1.05], [31, -1.05], [31, -3.1], [23.3, -3.1])); K.lay(0x4c7238, P([23.35, -3.15], [31, -3.15], [31, -5.4], [26.2, -5.4], [25.6, -6.5], [24.3, -6.5]), .02); K.lay("sand", P([-1.75, 8.35], [-.1, 8.35], [-.1, 10.3], [-1.75, 10.3])); K.lay(0x4c7238, P([.9, .75], [4.8, .75], [4.8, 3], [1, 3]), .02); K.lay("concrete", P([.3, 3.05], [7, 3.05], [7, 6.7], [.3, 6.7]));
  for (const [p, ...q] of [[[-6.9, -5.95], [-1.15, -5.95], [-1.15, -3.05], [19.4, -3.05], [21.4, -3.85], [24.2, -6.9]], [[-6.9, -15.8], [-1.55, -15.8], [-1.55, -19.75], [22.05, -19.75], [22.6, -14.55], [27.5, -13.65]]]) K.edge(P(p, ...q), .16, .15, KERB);
  // the crossing to the gate, the yellow hatching beside it, the bays
  for (let i = 0; i < 5; i++) { const b = -3.35 - i * 1.05; K.mark(P([5.62, b], [7.02, b], [7.02, b - .46], [5.62, b - .46]), 0, 0xd9d9d2, .02); } for (const a of [5.5, 7.12]) K.mark(P([a, -3.2], [a, -8.2]), .1, 0xd9d9d2, .02);
  for (let i = 0; i < 6; i++) { const b = -3.5 - i * .8; K.mark(P([7.3, b], [9.55, b - .75]), .13, 0xc79a2e, .02); } K.mark(P([9.7, -3.2], [9.7, -8.2]), .1, 0xc79a2e, .02); K.mark(P([10.2, -5.2], [11.9, -5.2], [11.9, -6.8], [10.2, -6.8]), 0, 0x3f6db0, .02);
  for (const a of [.5, 3, 12.35, 14.75, 17.2]) K.mark(P([a, -3.2], [a, -8]), .1, 0xc9c9c2, .02); for (let i = 0; i < 9; i++) K.mark(P([.6 + i * 2.6, -19.6], [.6 + i * 2.6, -14.6]), .1, 0xc9c9c2, .02); K.mark(P([-6.6, -10.7], [-1.1, -10.6]), .12, 0xc9c9c2, .02);

  // ==== the room at the street end: one brick wall, high at the back and low at the porch
  const TOP = b => 2.8 + Math.max(0, b - 6.75) * .497;
  { const F = on([.32, 10.68], [.32, 6.75]), l = F.L; F.wall("brick", BRICK, [[0, -.6], [l, -.6], [l, TOP(6.75)], [0, TOP(10.68)]], []); F.box(l - .95, l - .12, -.02, .02, 0, 2.05, 0x2d3036);
    K.plate([X(.12, 10.85, TOP(10.85) + .16), X(9.7, 10.85, TOP(10.85) + .16), X(9.7, 6.5, TOP(6.62) + .02), X(.12, 6.5, TOP(6.62) + .02)], IRON, { t: .14, edge: 0x5b616b, eave: A, under: 0x8a8c8a }); const W = on([9.58, 6.75], [9.58, 10.66]); W.skin("plain", FASCIA, [[0, 2.7], [W.L, 2.7], [W.L, TOP(10.66)], [0, TOP(6.75)]]); }
  { const F = on([40.4, 10.68], [.32, 10.68]), l = F.L; F.skin("brick", 0x917d5b, [[0, -.8], [l, -.8], [l, TOP(10.68)], [l - 9.26, TOP(10.68)], [l - 9.26, 2.9], [0, 2.9]]); }
  // ==== the porch: its roof, the fascia with the name, three posts, and what's under it
  { const S = 2.25, H = 2.83, N = on([0, 0], [4.93, 0]), E = on([0, 6.78], [0, 0]), W2 = on([4.93, .02], [7.16, .02]);
    for (const [F, u0, u1] of [[N, 0, 4.93], [E, 0, 6.78], [W2, 0, W2.L]]) F.flat(FASCIA, u0, u1, S, H, 0); for (const [F, l] of [[N, 4.95], [E, 6.76]]) F.box(-.03, l, .005, .05, H - .05, H + .02, 0x5b616b);
    K.ceil(P([.02, .02], [7.14, .04], [7.14, 6.72], [.02, 6.72]), G + S, SOFFIT); flat([[0, 0], [7.16, 0], [8.43, -1.08], [40.6, -1.08], [40.6, 10.6], [9.75, 10.6], [9.75, 6.55], [0, 6.55]], H + .06, 0x7c8084); roofTop(K, [[9.75, -1.08], [40.6, -1.08], [40.6, 10.6], [9.75, 10.6]].map(([a, b]) => X(a, b, H + .06)), 0x7c8084, { units: 3, solar: [8, 2], clear: 1.6 });
    E.pic("name", .62, 4.97, 2.31, 2.77, .03); E.pic("hands", 5.25, 6.17, 2.16, 3.08, .06); N.pic("name", .3, 4.6, 2.31, 2.76, .03); W2.pic("welcome", .22, 1.3, 2.36, 2.66, .03); W2.pic("hands", 1.42, 2.08, 2.12, 2.78, .06);
    for (const [a, b] of [[.08, .08], [4.86, .08], [.08, 5.6]]) { const g = ground(...at(a, b)) - G; K.box(at(a, b), A, .15, S - g - .01, .15, G + g, POST); K.post(...at(a, b), .12); }
    // (the back of the porch, brick and then dark glass; its white door stands ajar on nothing but the dark)
    const Q = on([.32, 6.74], [7.1, 6.74]); Q.wall("brick", 0x96815f, [[.9, -.1], [5.1, -.1], [5.1, S], [.9, S]], []); Q.flat(0x24282c, 5.1, 6.78, -.1, S, -.01); Q.flat(0x2d3036, 0, .9, -.1, S, -.01); const D = on([7.08, 6.72], [7.08, 2.07]); D.wall("plain", 0x33373d, [[0, -.1], [D.L, -.1], [D.L, S], [0, S]], [{ at: [.5, 2.5, .02, 2.1], d: .08, jamb: 0x2a2d32, glass: glass(0x25292e, [.5], [.45]) }, { at: [3.1, 4.05, .02, 2.1], d: .06, door: 0x363b41, jamb: 0xc9cac5 }]);
    // shelves, boxes of toys, the low table with its cushion
    for (const [a, w, hex, h, d] of [[1.7, .9, 0x9a6b3f, .85, .4], [2.75, 1.1, 0x8a5f3a, 1.2, .4]]) K.box(at(a, 6.45), A, w, h, d, G, hex); [[1.45, .85, 0xc9507a], [1.85, .85, 0x3f6fb5], [2.5, 1.2, 0x3f9a63], [2.95, 1.2, 0xd8d4c8], [1.6, 1.05, 0xd9b43a]].forEach(([a, h, c]) => K.box(at(a, 6.42), A, .34, .19, .3, G + h, c)); K.box(at(2.2, 2.6), A, 1.3, .08, .75, ground(...at(2.2, 2.6)) + .27, 0x8a5a4e); for (const [a, b] of [[1.62, 2.28], [2.78, 2.28], [1.62, 2.92], [2.78, 2.92]]) K.box(at(a, b), A, .06, .27, .06, ground(...at(a, b)), 0xdfe0dc); }
  // the white brick beside the gate, and the end of it that comes out to the corner
  { const S = 2.25; on([7.1, 1.65], [8.25, 1.65]).skin("brick", WHITE, [[0, -.2], [1.15, -.2], [1.15, S], [0, S]]); const E = on([8.25, 1.65], [8.25, -1.5]); E.skin("brick", WHITE, [[0, -.2], [3.15, -.2], [3.15, 1.9], [2.7, 1.9], [2.55, S], [0, S]]); on([8.25, -1.5], [8.54, -1.5]).skin("brick", WHITE, [[0, -.2], [.29, -.2], [.29, 1.9], [0, 1.9]]); on([8.54, -1.5], [8.54, .2]).skin("brick", WHITE, [[0, -.2], [1.7, -.2], [1.7, 1.9], [0, 1.9]]); flat([[8.25, -1.5], [8.54, -1.5], [8.54, -1.09], [8.25, -1.09]], 1.9, WHITE); }

  // ==== the long side: the deep dark fascia, windows over brick set back behind thin posts, then brick right out to it
  { const S = 1.92, H = 2.92, C = on([7.16, .02], [8.43, -1.08]), N = on([8.43, -1.08], [40.6, -1.08]); K.quad(solid, C.X(0, 0, 2.25), C.X(C.L, 0, S), C.X(C.L, 0, H), C.X(0, 0, 2.83), rgb(FASCIA)); N.flat(FASCIA, 0, 32.17, S, H, 0); N.box(0, 32.2, .005, .05, H - .05, H + .02, 0x5b616b); for (let u = 1.45; u < 14; u += 1.45) N.flat(0x363a41, u, u + .015, S + .02, H - .06, .012);
    K.ceil(P([8.56, -1.06], [18.66, -1.06], [18.66, .19], [8.56, .19]), G + S, SOFFIT); K.ceil(P([7.2, .04], [8.24, -.86], [8.24, 1.64], [7.2, 1.64]), G + 2.24, SOFFIT);
    const F = on([8.54, .2], [18.67, .2]), U = a => a - 8.54; F.wall("brick", BRICK, [[0, -.4], [F.L, -.4], [F.L, S], [0, S]], [{ at: [.3, U(12.4), .75, S - .04], d: .09, jamb: 0x54402f, glass: glass(0x4a3528, [.25, .5, .75]) }, { at: [U(12.7), U(18.35), .88, S - .04], d: .09, jamb: 0x54402f, sill: 0x9a8159, glass: glass(0x4a3528, [.13, .3, .47, .62, .78, .9]) }]);
    for (const a of [9.5, 12.32, 15.75, 18.54]) { const g = ground(...at(a, -.85)) - G; K.box(at(a, -.85), A, .1, S - g, .1, G + g, POST); }
    const Q = on([18.67, -1.06], [22.57, -1.06]); Q.skin("brick", BRICK, [[0, -.5], [3.9, -.5], [3.9, S], [0, S]]); on([18.67, .19], [18.67, -1.06]).skin("brick", 0x96815f, [[0, -.5], [1.25, -.5], [1.25, S], [0, S]]); on([22.57, -1.06], [22.57, -.9]).skin("brick", BRICK, [[0, -.5], [.16, -.5], [.16, S], [0, S]]);
    const R = on([22.57, -.9], [40.4, -.9]); R.wall("plain", 0x24272d, [[0, -.7], [R.L, -.7], [R.L, S], [0, S]], [{ at: [.7, 2.2, .7, 1.85], d: .08, jamb: 0x2a2d32, glass: glass() }, { at: [3, 5, -.25, 1.85], d: .1, jamb: 0xa8a79d, glass: glass(0x25292e, [.5]) }, { at: [6.2, 7.8, -.25, 1.85], d: .1, jamb: 0xa8a79d, glass: glass(0x25292e, [.5]) }, { at: [10, 13, .7, 1.85], d: .08, jamb: 0x2a2d32, glass: glass(0x3a332d, [.33, .66]) }]);
    K.ceil(P([22.6, -1.06], [40.58, -1.06], [40.58, -.91], [22.6, -.91]), G + S, SOFFIT); const W = on([40.4, -.9], [40.4, 10.68]); W.skin("brick", 0x917d5b, [[0, -.8], [W.L, -.8], [W.L, 2.9], [0, 2.9]]); on([40.6, -1.08], [40.6, 10.6]).flat(FASCIA, 0, 11.68, 2.4, H, 0);
    // bins, tussocks in the chips, and the sign that leans on the wall
    for (const [a, hex, lid] of [[9.95, 0x3f6a78, 0x4d8468], [11.45, 0x3a5f40, 0x4c7f58]]) { const g = ground(...at(a, -.35)); K.box(at(a, -.35), A, 1.25, .92, .8, g + .18, hex); K.box(at(a, -.35), A, 1.32, .1, .88, g + 1.1, lid); K.post(...at(a, -.35), .5); } for (const [a, lid] of [[12.35, 0x3f9a55], [13.05, 0xb8353f]]) K.wheelie(...at(a, -.75), Math.PI + .12, lid, 0x2c4a37);
    const Z = on([13.6, .12], [15.65, .12]), g = ground(...at(14.6, 0)) - G; Z.pic("board", 0, 2.05, g + .02, g + .8, .06); for (const [a, b, r] of [[13.9, -1.2, .4], [15.3, -1.35, .55], [20.4, -1.75, .45], [23, -3.4, .5], [17.2, -1.2, .48]]) K.tussock(...at(a, b), r, r * 1.5, [a % 2 < 1 ? 0x9a8a52 : 0x8a8a4e]);   // (one colour to a clump: blades of two that cross can flicker)
    }

  // ==== the flat roof over the back: steel posts, a white ceiling with skylights in it
  { const [a0, a1, b0, b1] = [24.2, 31, -6.28, -1.1], S = 2.68, H = 2.96, R = [[22.55, b1], [a0, b0], [a1, b0], [a1, b1]], r = P(...R); K.ceil(r, G + S, 0xc3c4be); flat(R, H, 0x8f9498); R.forEach((p, i) => { const F = on(p, R[(i + 1) % 4]); if (i < 3) F.flat(0x2c3037, 0, F.L, S, H, 0); }); for (let i = 0; i < 3; i++) K.ceil(P([25 + i * 2, -5.9], [25.3 + i * 2, -5.9], [25.3 + i * 2, -1.5], [25 + i * 2, -1.5]), G + S - .015, 0xe8eae6);
    for (const [a, b] of [[24.3, -6.15], [27.6, -6.15], [30.9, -6.15]]) { const g = ground(...at(a, b)) - G; K.box(at(a, b), A, .12, S - g, .12, G + g, POST); K.post(...at(a, b), .1); } }

  // ==== the white fences: pickets between two rails. One by the path with the gate to the porch, one from the building's corner round the play area
  const pickets = (pts, h = 1.35, gates = []) => { for (let i = 0; i + 1 < pts.length; i++) { const p = at(...pts[i]), q = at(...pts[i + 1]), L = line(p, q), n = Math.max(1, Math.round(L.L / 2.4)); for (let j = 0; j <= n; j++) { const c = L.at(L.L * j / n), g = ground(...c); if (j < n || i === pts.length - 2) K.box(c, L.u, .06, h + .05, .06, g - .05, STEEL); if (j === n) break; const d = L.at(L.L * (j + 1) / n), e = ground(...d); for (const y of [.09, h - .27, h]) K.beam([c[0], g + y, c[1]], [d[0], e + y, d[1]], .018, STEEL); const k = Math.round(L.L / n / (small ? .22 : .115)); for (let s = 1; s < k; s++) { const [x, z] = L.at(L.L * (j + s / k) / n), y = g + (e - g) * s / k, w = .009; K.quad(solid, [x - L.u[0] * w, y + .09, z - L.u[1] * w], [x + L.u[0] * w, y + .09, z + L.u[1] * w], [x + L.u[0] * w, y + h, z + L.u[1] * w], [x - L.u[0] * w, y + h, z - L.u[1] * w], rgb(STEEL, .95)); } } K.wallIn(four(L, 0, L.L, -.05, .05)); } };
  pickets([[-6.45, .55], [3.9, .2], [4.9, .2], [4.92, 2.05]]); pickets([[4.98, 2.07], [7.05, 2.07]]); pickets(PLAY); pickets([[-.6, 11.45], [.3, 10.75]]);

  // ==== the yard: the deck, the sandpit under its frame, a climbing frame, a tyre, the brown boards at the corner and the bamboo along the cafe's side
  { const g = (a, b) => ground(...at(a, b)), h = Math.max(g(0, 3.2), g(-2, 8), g(.2, 6.7)) + .1, R = [[-2, 3.4], [.3, 3.1], [.3, 8.3], [-1.75, 8.3]]; K.pave(P(...R), h, DECK); R.forEach((p, i) => { const F = K.on(at(...p), at(...R[(i + 1) % 4]), h); F.flat(0x6f695e, 0, F.L, -.5, -.005, 0); }); K.floor(P(...R), h); for (let i = 1; i < 16; i++) { const b = 3.4 + i * .3; K.quad(solid, [at(-1.9, b)[0], h + .012, at(-1.9, b)[1]], [at(.28, b)[0], h + .012, at(.28, b)[1]], [at(.28, b + .025)[0], h + .012, at(.28, b + .025)[1]], [at(-1.9, b + .025)[0], h + .012, at(-1.9, b + .025)[1]], rgb(0x5f5a50)); }
    const f = g(-1, 9.3), Q = [[-1.75, 8.25], [-.1, 8.35], [-.1, 10.3], [-1.75, 10.4]]; for (const [a, b] of Q) { K.box(at(a, b), A, .12, 2.02, .12, f - .1, TIMBER); K.post(...at(a, b), .1); } for (const b of [8.2, 10.45]) K.beam([...at(-1.95, b)].flatMap((v, i) => i ? [f + 2, v] : [v]), [...at(.15, b)].flatMap((v, i) => i ? [f + 2, v] : [v]), .05, TIMBER, 1, .08); K.plate([[...Q[0]], [...Q[1]], [...Q[2]], [...Q[3]]].map(([a, b], i) => { const [x, z] = at(a + (a < -1 ? -.25 : .1), b + (b < 9 ? -.2 : .2)); return [x, f + 2.12, z]; }), 0x7d8286, { t: .05, edge: 0x5b616b });
    { const [x, z] = at(-1.4, 9.9); K.pole(x, z, f + .02, f + .26, .4, 0x2f5fb0); K.lump(x, f + .28, z, .2, .1, .18, 0xd9c23a); } { const [x, z] = at(-3.4, 3.1), y = g(-3.4, 3.1); K.pole(x, z, y, y + .24, .42, 0x24272b); K.pole(x, z, y + .2, y + .25, .22, 0x4c7238); K.post(x, z, .4); }
    const C = [-4.4, 8.6], y = g(...C), v = (a, b, h2) => { const [x, z] = at(C[0] + a, C[1] + b); return [x, y + h2, z]; }; for (const b of [-.5, .5]) { K.beam(v(-.45, b, 0), v(0, b * .7, 1), .025, 0x9aa3ab); K.beam(v(.45, b, 0), v(0, b * .7, 1), .025, 0x9aa3ab); } K.beam(v(0, -.36, 1), v(0, .36, 1), .025, 0x9aa3ab); for (const s of [-1, 1]) K.quad(solid, v(s * .1, -.3, .75), v(s * .1, .3, .75), v(s * 1.7, .3, .05), v(s * 1.7, -.3, .05), rgb(s < 0 ? 0x8a5a48 : 0x7d766a)); K.post(...at(...C), .6);
    K.box(at(-5.3, 5.8), A, 1.5, .1, 1, g(-5.3, 5.8) + .02, 0x6fa3c9);
    for (const [p, q] of [[[-7, .5], [-6.5, .55]], [[-7.02, .55], [-6.95, 1.95]]]) K.fence(P(p, q), { kind: "paling", h: 1.3, hex: 0x5a3328, step: 1.5 }); K.fence(P([-6.95, 1.95], [-6.95, 11.5], [-.6, 11.55]), { kind: "paling", h: 1.42, hex: 0x74392a, post: 0x5e2d20, step: 1.9 }); }

  // ==== the gardens at the drive: big rocks, a silver bush, an olive each side, the timber sign, a log and the red standpipe
  const rock = (a, b, r, h, hex) => { const [x, z] = at(a, b), y = ground(x, z); K.lump(x, y + h * .38, z, r, h * .66, r * .8, hex, .22); K.lump(x + .1, y + h * .62, z, r * .55, h * .45, r * .5, hex, .2, 1.05); K.post(x, z, r * .85); };
  const silver = (a, b, r) => { const [x, z] = at(a, b); K.bush(x, z, r, r * 1.05, 0x99a48c, 4); }; const olive = (a, b, h, w) => K.tree(...at(a, b), h, w, { bark: 0x6a5f52, leaf: [0x5f7352, 0x6f8361, 0x52664a], trunks: 3, clumps: 17, r: .09, from: .2, fat: 1.12, sprays: small ? 2 : 6 });
  rock(-5.1, -5.05, .62, 1.15, 0xa8713e); for (const [a, b, r] of [[-5.9, -4.6, .85], [-4.2, -4.7, .8], [-5.1, -4.1, .9]]) silver(a, b, r); olive(-3.3, -3.6, 4.4, 1.7);
  rock(-5.2, -17.4, .75, 1.3, 0xa48458); silver(-3.6, -17.3, .8); silver(-3.1, -18.2, .7); K.bush(...at(-5.9, -18.2), .5, .6, 0x6f7a3a); olive(-4.6, -20.05, 5, 1.9); { const [x, z] = at(-2, -17.2), y = ground(x, z); K.box([x, z], A, .12, 1.3, .1, y - .05, 0xb8322c); K.pole(x - .18, z, y + 1, y + 1.25, .11, 0xc9402f); K.post(x, z, .15); }
  { const p = at(-5.6, -19.2), q = at(-3.15, -19.55), y = Math.max(ground(...p), ground(...q)), F = K.on(q, p, y), R = K.on(p, q, y); F.pic("timber", 0, F.L, .72, 1.54, .04); R.flat(0x8f6c3e, .05, F.L - .05, .78, 1.48, 0); F.flat(0x8f6c3e, .05, F.L - .05, .78, 1.48, .02); for (const u of [.25, F.L - .3]) F.box(u - .07, u + .07, -.16, -.02, -.1, 1.4, 0x6f5a42); K.wallIn(four(F, 0, F.L, -.15, .05)); }
  { const p = at(-6.4, -16.4), q = at(-5.8, -17.6), y = ground(...p) + .12; K.limb([p[0], y, p[1]], [q[0], y, q[1]], .13, .13, 0x8a7256); }
  olive(24.6, -17.4, 4.6, 2.1); olive(-.3, -20.1, 2.6, .9);
  K.fence(P([-7, -20.55], [43, -20.55], [43.1, 11.4], [40.6, 11.4]), { kind: "iron", h: 1.65, hex: BOND, post: 0x5b6167, step: 2.4 });

  // ==== the play area: two shelters and a scatter of frames to climb on
  const shelter = (a, b, w, d) => { const y = ground(...at(a, b)); for (const s of [-1, 1]) for (const t of [-1, 1]) { K.box(at(a + s * w / 2, b + t * d / 2), A, .14, 2.3, .14, y - .1, TIMBER); K.post(...at(a + s * w / 2, b + t * d / 2), .12); } const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => { const [x, z] = at(a + s * (w / 2 + .35), b + t * (d / 2 + .35)); return [x, y + 2.42 + s * .12, z]; }); K.plate(c, 0x6f5140, { t: .16, edge: TIMBER, under: 0x4a3226 }); };
  shelter(33.5, -16.6, 4.2, 3.2); shelter(39, -10.5, 3.6, 3);
  const frame = (a, b, w, h, hex) => { const y = ground(...at(a, b)), v = (p, q, k) => { const [x, z] = at(a + p, b + q); return [x, y + k, z]; }; for (const s of [-1, 1]) { K.beam(v(s * w / 2, -.4, 0), v(s * w / 2, 0, h), .025, hex); K.beam(v(s * w / 2, .4, 0), v(s * w / 2, 0, h), .025, hex); } for (const k of [.35, .68, 1]) K.beam(v(-w / 2, .4 * (1 - k), h * k), v(w / 2, .4 * (1 - k), h * k), .025, hex); K.post(...at(a, b), w * .4); };
  frame(30.6, -11, 1.3, .9, 0xd9a82e); frame(32.6, -12.6, .8, 1.35, 0x3f62ad); frame(34.6, -9.5, 1.6, 1.6, 0x3f7a55); frame(29, -9.2, 1, .8, 0x3558a8);
  { const [x, z] = at(33.4, -5), y = ground(x, z), F = K.on(at(32.2, -5), at(34.6, -5), y); for (const s of [-1, 1]) { K.quad(solid, F.X(0, s * .3, .12), F.X(2.4, s * .12, .12), F.X(2.55, s * .2, .55), F.X(-.1, s * .55, .5), rgb(0x2f9a5e, s < 0 ? .85 : 1)); } K.quad(solid, F.X(0, -.3, .12), F.X(0, .3, .12), F.X(2.4, .12, .12), F.X(2.4, -.12, .12), rgb(0x247a4a)); K.quad(solid, F.X(0, -.3, .12), F.X(0, .3, .12), F.X(-.1, .55, .5), F.X(-.1, -.55, .5), rgb(0x2f9a5e)); K.wallIn(four(F, 0, 2.4, -.5, .5)); }
  K.box(at(36.5, -14), A, 1.8, .5, .9, ground(...at(36.5, -14)), 0x4f93c4); K.edge(P([25.7, -5.5], [31, -5.4]), .16, .16, 0x84796a);
  // what you can't walk through
  K.wallIn(ROOM);
}
