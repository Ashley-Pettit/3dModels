// The coach stop on The Esplanade, across from The Inlet (Rod's photos, 26 December 2026). The town had one small shelter here, six metres up the road. It's two of them end to end now, dark mesh under
// an orange edge, on a long concrete pad with yellow strips to feel your way by, a tall sign at one end and yellow lines across the road in front.
//
// Sizes are off three photos and where it is off the state's aerial (the garden at its west end is on both). The town's road is 3 m wider here than the real one, so it all stands 3 m further back, and
// its hill is half as steep again, so the two shelters are a step apart where the real ones are level. The sign has the bands of colour and no names or times but the town's. Not here: the ad on the bin.
// t: metres along the kerb from the pad's west end, going down the hill; o: out from the kerb on to the road (less than nothing back over the pad)
const A = [-22.5, -269.4], U = [.8383, .5452], N = [.5452, -.8383];
export const at = (t, o = 0) => [A[0] + U[0] * t + N[0] * o, A[1] + U[1] * t + N[1] * o], from = (x, z) => [(x - A[0]) * U[0] + (z - A[1]) * U[1], (x - A[0]) * N[0] + (z - A[1]) * N[1]];
const P = (...q) => q.map(p => at(...p));
// the pad falls with the street. SHELTERS: from where to where, and the one post between its ends
export const LONG = 17, DEEP = 4.35, top = (t, o = 0) => 11.08 - .0647 * t + .05 * Math.min(0, o + .16), PAD = P([0, 0], [LONG, 0], [LONG, -DEEP], [0, -DEEP]), SHELTERS = [[2.2, 6.75, 3.95], [6.83, 10.2, 9.2]], FRONT = -2.35, BACK = -3.9, SIGN = [1.35, -1.35];
export const noPeople = (x, z) => { const [t, o] = from(x, z); return t > -8.4 && t < LONG + .4 && o > -DEEP - .4 && o < 3.6; };

const ART = {
  // the tall sign: grey, a purple band and an orange one, the places the coach goes, and two frames for the times
  tall: [.56, 3, 84, (g, w, h, { box, text }) => { box("#b9c0c4", 0, 0, w, h); text("INVERLOCH", w / 2, h * .045, h * .017, w * .7, "#30363b"); text("The Esplanade", w / 2, h * .068, h * .014, w * .7, "#30363b", { weight: 500 }); box("#6f4a98", w * .06, h * .1, w * .88, h * .06); box("#d9692c", w * .06, h * .165, w * .88, h * .06);
    for (const y of [.13, .195]) { g.fillStyle = "#f2f2ee"; g.beginPath(); g.arc(w * .5, h * y, w * .13, 0, 6.3); g.fill(); g.fillStyle = y < .15 ? "#6f4a98" : "#d9692c"; g.fillRect(w * .43, h * y - w * .06, w * .14, w * .1); } box("#262c36", w * .06, h * .23, w * .88, h * .17); for (let i = 0; i < 4; i++) box("#d5d9dc", w * .14, h * (.25 + i * .035), w * (.5 + (i % 2) * .16), h * .01);
    for (const y of [.43, .6]) { box("#1d2125", w * .06, h * y, w * .88, h * .155); box("#eceeea", w * .13, h * (y + .012), w * .74, h * .13); box("#d9692c", w * .13, h * (y + .012), w * .74, h * .018); for (let i = 0; i < 8; i++) box("#8d9296", w * .17, h * (y + .04 + i * .012), w * .64, h * .004); } }],
};
export const art = Object.fromEntries(Object.entries(ART).map(([n, a]) => [n, [a[0], a[1], a[2], a[3], false, 1]]));

export function build(K, _, model) {
  const { ground, box, beam } = K, FRAME = 0x474d52, MESH = 0x353a3e, YEL = 0xdcae1e, X = (t, o, y) => { const [x, z] = at(t, o); return [x, y, z]; }, quad = (hex, k, ...q) => K.quad(K.solid, ...q, K.rgb(hex, k));
  // ==== the pad and its kerb, falling with the street
  const n = 8; for (let i = 0; i < n; i++) { const a = LONG * i / n, b = LONG * (i + 1) / n; K.pave(P([a, -.16], [b, -.16], [b, -DEEP], [a, -DEEP]), (x, z) => top(...from(x, z)), 0xb4b3ad); }
  { const y = t => top(t) + .006, low = t => Math.min(...[.05, -.3].map(o => ground(...at(t, o)))) - .1; for (let i = 0; i < n; i++) { const a = LONG * i / n, b = LONG * (i + 1) / n; quad(0xa6a69f, .24, X(a, .02, y(a)), X(b, .02, y(b)), X(b, -.16, y(b)), X(a, -.16, y(a))); quad(0xa6a69f, 1, X(a, .02, low(a)), X(b, .02, low(b)), X(b, .02, y(b)), X(a, .02, y(a))); }
    for (const [p, q] of [[[LONG, .02], [LONG, -DEEP]], [[LONG, -DEEP], [0, -DEEP]], [[0, -DEEP], [0, .02]]]) { const m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.2)); for (let i = 0; i < m; i++) { const a = [p[0] + (q[0] - p[0]) * i / m, p[1] + (q[1] - p[1]) * i / m], b = [p[0] + (q[0] - p[0]) * (i + 1) / m, p[1] + (q[1] - p[1]) * (i + 1) / m]; quad(0xa6a69f, .95, X(...a, ground(...at(...a)) - .4), X(...b, ground(...at(...b)) - .4), X(...b, top(...b)), X(...a, top(...a))); } } }
  K.floor(P([0, .02], [LONG, .02], [LONG, -DEEP], [0, -DEEP]), (x, z) => top(...from(x, z)));
  // ---- the yellow strips you can feel underfoot: along the kerb, across to the shelter at the sign's end, and off round the bin at the other
  const strip = (...q) => quad(YEL, .62, ...q.map(([t, o]) => X(t, o, top(t, o) + .012))); strip([2.75, -.62], [12.4, -.62], [12.4, -.94], [2.75, -.94]); strip([2.1, -.62], [2.75, -.62], [2.75, -2.3], [2.1, -2.3]); strip([12.4, -.62], [12.72, -.62], [13.5, -1.75], [13.1, -1.75]); strip([13.1, -1.75], [LONG - .1, -1.75], [LONG - .1, -2.07], [13.1, -2.07]); strip([14.1, -.5], [16.1, -.5], [16.1, -1.1], [14.1, -1.1]);

  // ==== the shelters
  SHELTERS.forEach(([a, b, c], i) => { const y = top((a + b) / 2, -3.1), g = (t, o) => top(t, o), feet = (t, o) => { const [x, z] = at(t, o); box([x, z], U, .34, .055, .2, g(t, o), 0xd9a528); }, post = (t, o, r = .05) => { const [x, z] = at(t, o); box([x, z], U, r * 2, y + 2.42 - g(t, o), r * 2, g(t, o), FRAME); };
    for (const t of [a + .3, b - .05 - (i ? .3 : 0), c]) { post(t, FRONT); feet(t, FRONT); } for (const t of [a + .3, b - .05 - (i ? .3 : 0)]) { post(t, BACK); feet(t, BACK); }
    // the mesh down the back and the ends, clear of the ground; its bars
    const F = K.on(at(b - .1 - (i ? .3 : 0), BACK + .02), at(a + .35, BACK + .02), y), L = F.L; F.box(0, L, -.02, .02, .32, 2.36, MESH); for (const u of [L * .28, L * .64]) F.box(u - .02, u + .02, .021, .04, .32, 2.36, FRAME); F.box(0, L, .021, .045, 1.3, 1.34, FRAME); const G = K.on(at(a + .35, BACK + .02), at(b - .1 - (i ? .3 : 0), BACK + .02), y); for (const u of [L * .36, L * .72]) G.box(u - .02, u + .02, .021, .04, .32, 2.36, FRAME);
    { const t = i ? b - .35 : a + .3, E = K.on(at(t, i ? FRONT - .06 : BACK + .06), at(t, i ? BACK + .06 : FRONT - .06), y); E.box(0, E.L, -.02, .02, .32, 2.36, MESH); }
    // its flat roof, a thin orange line round the edge of it
    const [r0, r1] = [a - (i ? -.02 : .28), b + (i ? .28 : -.02)], [o0, o1] = [-1.95, -4.1], mid = [(r0 + r1) / 2, (o0 + o1) / 2]; box(at(...mid), U, r1 - r0, .085, o0 - o1, y + 2.42, 0x3f454a); const e = y + 2.425; for (const [p, q] of [[[r0, o0 + .012], [r1, o0 + .012]], ...(i ? [[[r1 + .012, o0], [r1 + .012, o1]]] : [[[r0 - .012, o0], [r0 - .012, o1]]])]) beam(X(...p, e + .025), X(...q, e + .025), .012, 0xd9622c, 1, .02);
    { const [x, z] = at((a + b) / 2 + (i ? .2 : -.8), -2.9); box([x, z], U, .9, .03, .1, y + 2.385, 0xd9dcd8); }
    // a silver seat, slats on black legs
    { const s = i ? 8.35 : 5.35, w = 1.6, h = top(s, -3.4); for (const d of [-3.28, -3.4, -3.52]) box(at(s, d), U, w, .035, .1, h + .45, 0xb9bfc3); for (const [d, k] of [[-3.63, .6], [-3.66, .73], [-3.69, .86]]) box(at(s, d), U, w, .095, .035, h + k, 0xb9bfc3); for (const k of [-.55, .55]) { box(at(s + k, -3.4), U, .05, .44, .3, h, 0x2a2d30); box(at(s + k, -3.72), U, .05, .95, .04, h, 0x2a2d30); } K.wallIn(P([s - .8, -3.2], [s + .8, -3.2], [s + .8, -3.75], [s - .8, -3.75])); } });
  { const [a, b] = [SHELTERS[0][0] + .28, SHELTERS[1][1] - .33]; K.wallIn(P([a, BACK - .05], [b, BACK - .05], [b, BACK + .08], [a, BACK + .08])); for (const t of [a, b]) K.wallIn(P([t - .05, BACK], [t + .05, BACK], [t + .05, FRONT], [t - .05, FRONT])); for (const t of [SHELTERS[0][2], 6.7, SHELTERS[1][0] + .3, SHELTERS[1][2]]) K.post(...at(t, FRONT), .07); }
  // ==== the bin at the bottom end, the tall sign at the top, and two hydrant posts behind
  { const [x, z] = at(10.75, -2.75); box([x, z], U, .56, .92, .62, top(10.75, -2.75) + .06, 0x33463a); box([x, z], U, .6, .07, .68, top(10.75, -2.75) + .98, 0xb3322c); K.post(x, z, .36); }
  { const [t, o] = SIGN, y = top(t, o), h = 3, w = .56; box(at(t, o), U, .15, h + .02, w, y, 0xb3bbbf); for (const s of [1, -1]) { const F = K.on(at(t + .076 * s, o - w / 2 * s), at(t + .076 * s, o + w / 2 * s), y); F.pic("tall", .01, w - .01, .01, h - .01, .012); } K.wallIn(P([t - .1, o - .3], [t + .1, o - .3], [t + .1, o + .3], [t - .1, o + .3])); }
  for (const [t, o] of [[.55, -4.05], [11.4, -4.05]]) { const [x, z] = at(t, o), y = top(t, o); K.pole(x, z, y, y + .98, .055, 0xdba41f); K.pole(x, z, y + .82, y + 1, .057, 0xc2372b); K.post(x, z, .09); }

  // ==== the yellow lines on the road: a box as long as the pad with a cross through it. The road's own top is up to half a metre over the land here, and rises and dips, so the town lays them on it itself, as it
  // does the white ones (roadOverlay): put down at one height over the land, their middles were under the road
  { const F = [], l = (p, q, w = .13) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], [a, b, c, d] = [[p, -1], [q, -1], [q, 1], [p, 1]].map(([k, s]) => { const [x, z] = at(k[0] - u[1] * s * w / 2, k[1] + u[0] * s * w / 2); return [x, 0, z]; }); F.push(...a, ...b, ...c, ...a, ...c, ...d); };
    l([1, .55], [LONG - 1, .55]); l([1, 3.25], [LONG - 1, 3.25]); l([1, .62], [1, 3.18]); l([LONG - 1, .62], [LONG - 1, 3.18]); l([1.1, .7], [LONG - 1.1, 3.1]); l([1.1, 3.1], [LONG - 1.1, .7]);
    model?.addParts?.([{ positions: Float32Array.from(F), color: K.rgb(0xc79a35), roughness: .9, roadOverlay: true, styled: true, doubleSide: true, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }]); }

  // ==== the garden up the hill from it: bark, with grasses and low bushes under a banksia
  { K.lay("bark", P([-8.2, -.35], [-3.2, -.35], [-3.2, -4.5], [-6.8, -4.6])); K.bank("bark", at(-.01, -.3), at(-.01, -4.34), 3.19, .4); for (const [t, o, r, h] of [[-1, -3.4, .6, .75], [-2.1, -1.5, .55, .7], [-3.4, -3.3, .7, .85], [-4.6, -1.7, .6, .8], [-5.6, -3.5, .65, .75], [-6.9, -1.5, .5, .65]]) K.tussock(...at(t, o), r, h, [0x8b8a4c, 0x9c8f56, 0x6f7a3f], K.small ? 14 : 26); for (const [t, o, r] of [[-2.9, -4, .7], [-4.4, -4.2, .8], [-6.3, -2.6, .75]]) K.bush(...at(t, o), r, r * 1.3, 0x53633d, 2);
    K.tree(...at(-1.5, -3.95), 4.6, 2, { bark: 0x8f8577, leaf: [0x4f6040, 0x5d6f49, 0x45563a], trunks: 2, clumps: 9, r: .11, from: .34 }); }
}
