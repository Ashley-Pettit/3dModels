// Inverloch Cabins, 18 Williams Street (Ash, 26 December 2026: "Add the missing businesses on Williams street"). It stood here as a plain gold box with no name on it. The real one is tan block:
// a gable to the street with a skirt of dark iron round its middle, the big navy sign on a balcony held up on two posts, ACCOMMODATION over the drive on a canopy with another balcony on
// top, a blue sign in a V on the lawn, pavers, and a gnarled old bottlebrush by the kerb.
//
// From Google Street View of October 2025 (nothing older), looked at and drawn by hand: no picture of anyone's is in here. Five of its views were lined up with each other and with the state's
// aerial photo, and agree within about 10 cm, but for heights: the street here climbs twice as fast in the model as it does in life, so what's at the south end stands a bit higher off the lawn.
// The town's footpath runs 1.6 m nearer the buildings than the real one, so the lawn is that much narrower and the sign and the parking come in with it. The four cabins down the back are
// app.html's (invWilliamsCabins, which leaves out its own front when this loads). Not here: the parked cars, who's staying, and anything through the windows.
import { inside } from "./inverloch-kit.mjs?v=14";

// u: metres along the front from its north end, going south; o: metres out from it to the street (less than nothing going back along the drive)
const A = [-8.1, -497.1], U = [-.124, .9923], N = [-.9923, -.124];
export const at = (u, o = 0) => [A[0] + U[0] * u + N[0] * o, A[1] + U[1] * u + N[1] * o], from = (x, z) => [(x - A[0]) * U[0] + (z - A[1]) * U[1], (x - A[0]) * N[0] + (z - A[1]) * N[1]];
const P = (...q) => q.map(p => at(...p));
// what's solid. BACK: how far back the wall is under the sign; WING: where the garages stick out over the drive; LONG: how far back it all goes
const [W0, MID, W1, BACK, WING, LONG] = [.85, 4.6, 8.45, 1.9, [7.9, 16.9], 21.65];
export const BODY = P([W0, 0], [MID, 0], [MID, -BACK], [W1, -BACK], [W1, -LONG], [W0, -LONG], [W0, -WING[1]], [-.05, -WING[1]], [-.05, -WING[0]], [W0, -WING[0]]);
export const TREE = [-17.55, -492.5], VEE = [[5.7, 4], [7, 2.95], [4.53, 2.93]], FENCE = 9.9, WALL = -4.64;   // (VEE: the sign on the lawn: its point, then the end of each arm. FENCE: the bank's side. WALL: the canopy's far side)
export const noPeople = (x, z) => [BODY, P([-6.8, 4.2], [-4.4, 4.2], [-4.4, -6], [-6.8, -6]), P([MID, -2], [9.2, -2], [9.2, 4.2], [4.2, 4.2])].some(r => inside(r, x, z)) || Math.hypot(x - TREE[0], z - TREE[1]) < 1.2;

const SERIF = "Georgia, 'Times New Roman', serif", NAVY = 0x232f49, BLUE = 0x2b3f8a;
const ART = {
  name: [3.92, 1.2, 54, (g, w, h, { box, text }) => { box("#232f49", 0, 0, w, h); text("Cabins &", w * .5, h * .31, h * .44, w * .7, "#e4e8ee", { face: SERIF }); text("Apartments", w * .5, h * .71, h * .44, w * .84, "#e4e8ee", { face: SERIF }); }],
  rooms: [2.94, .57, 54, (g, w, h, { box, text }) => { box("#dcdee2", 0, 0, w, h); text("ACCOMMODATION", w / 2, h * .54, h * .62, w * .95, "#ab2b2b", { face: SERIF }); }],
  vacancy: [.83, .3, 60, (g, w, h, { box, text }) => { box("#b4bbc8", 0, 0, w, h); box("#c2473f", 0, 0, w * .29, h); text("VACANCY", w * .645, h * .54, h * .5, w * .64, "#4f6289"); }],
  lawn: [1.6, .92, 76, (g, w, h, { box, text }) => { box("#2b3f8a", 0, 0, w, h); text("Inverloch Cabins", w / 2, h * .19, h * .2, w * .93, "#f4f6fa", { weight: 800 }); text("2 BR Deluxe Cabins & 2 BR", w / 2, h * .43, h * .125, w * .87, "#f4f6fa", { weight: 600 }); text("Apartments Spa Sea Views.", w / 2, h * .57, h * .125, w * .9, "#f4f6fa", { weight: 600 }); text("5674 1217", w / 2, h * .82, h * .22, w * .56, "#f4f6fa", { weight: 800 }); }],
  twenty: [.36, .36, 56, (g, w, h, { box, text }) => { box("#2f4596", 0, 0, w, h); text("20", w / 2, h * .54, h * .66, w * .8, "#f0f2f6"); }],
};
export const art = Object.fromEntries(Object.entries(ART).map(([n, a]) => [n, [a[0], a[1], a[2], a[3], a[4] || false, 1]]));   // (on the second picture: the first is full)

export function build(K) {
  const { rgb, ground, small, solid } = K, FL = ground(...at(W0, -.5)) + .07, X = (u, o, h) => { const [x, z] = at(u, o); return [x, FL + h, z]; }, on = (p, q, y = FL) => K.on(at(...p), at(...q), y);
  const BLOCK = 0xb39c77, RENDER = 0xab9d85, DARK = 0x363b40, IRON = 0xb3b7b9, CREAM = 0xcfc8b6, SHADE = 0x453f38;
  const win = (a, b, lo, hi, { bar = 0xd4cfc2, cols = [.5], rows = [], w = .05, sill, d = .09 } = {}) => ({ at: [a, b, lo, hi], d, sill, glass: { bar, w, cols, rows, hex: 0x5c6a72, low: 0x232a30 } });

  // ==== the walls. The roof first, as the walls stop under it: how high it is over a spot (s: metres back from the front)
  const EAVE = 5.1, up = u => EAVE + .277 * (u - .5), RIDGE = up(4.65), GAB = up(2.72);
  { const F = on([W0, 0], [MID, 0]), L = F.L, c = 2.72 - W0; F.wall("block", BLOCK, [[0, -1.1], [L, -1.3], [L, EAVE + .02], [c, GAB - .08], [0, EAVE + .02]], [win(1.63, 2.53, 1.2, 2.1, { bar: 0x6b6156, sill: 0x9c8562 }), win(.64, .92, 4.05, 4.7, { cols: [], bar: 0x7d7263 }), win(2.79, 3.06, 4.05, 4.7, { cols: [], bar: 0x7d7263 })]);
    K.plate([[-.03, .52, 2.8], [L - .02, .52, 2.8], [L - .02, .005, 3.1], [-.03, .005, 3.1]].map(q => F.X(...q)), DARK, { t: .1, edge: 0x2c3034, under: 0x6b6459, eave: N, skip: [2] }); F.box(-.05, L - .01, .5, .6, 2.68, 2.79, 0x2c3034); }
  { const F = on([W0, -WING[0]], [W0, 0]), L = F.L, s = (a, b, ...q) => win(L - b, L - a, ...q); F.wall("block", BLOCK, [[0, -1], [L, -1.1], [L, EAVE + .02], [0, EAVE + .02]], [s(.12, .98, .02, 2.08, { cols: [], rows: [.45], bar: 0x3b3733, w: .07 }), s(2.45, 3.6, 1.05, 2.07, { sill: 0xc4b08c }), s(4.95, 6.2, 1.05, 2.07, { sill: 0xc4b08c }), s(.3, 1.45, 3.78, 4.72), s(2.85, 4.05, 3.9, 4.76), s(5.4, 6.55, 3.9, 4.7)]); F.box(L - 1.98, L - 1.72, 0, .16, 1.05, 1.32, 0x24272a); }   // (the letterbox by the door)
  on([MID, 0], [MID, -BACK]).skin("block", BLOCK, [[0, -1.3], [BACK, -1.3], [BACK, EAVE + .02], [0, EAVE + .02]]);
  on([MID, -BACK], [W1, -BACK]).wall("block", BLOCK, [[0, -1.3], [W1 - MID, -1.4], [W1 - MID, EAVE + .02], [0, EAVE + .02]], [win(1, 2.62, 2.75, 4.8, { bar: 0xdad6cb, w: .07 })]);
  { const F = on([W1, -BACK], [W1, -LONG]), s = (a, b, ...q) => win(a - BACK, b - BACK, ...q), tall = { rows: [.34], bar: 0xdad6cb }; F.wall("block", 0xb9a27c, [[0, -1.4], [F.L, -1.2], [F.L, EAVE + .02], [0, EAVE + .02]], [s(3.55, 5.9, 2.82, 4.76, tall), s(7.95, 10.2, 2.82, 4.76, tall), s(12.6, 12.95, 3.9, 4.8, { cols: [] }), s(13.6, 13.95, 3.9, 4.8, { cols: [] }), s(15.6, 17.4, 3.75, 4.76), s(3, 4.4, 1.6, 2.14), s(6.4, 7.7, 1.6, 2.14)]); }
  on([W1, -LONG], [W0, -LONG]).skin("block", BLOCK, [[0, -1.2], [W1 - W0, -1], [W1 - W0, EAVE + .02], [0, EAVE + .02]]); on([W0, -LONG], [W0, -WING[1]]).skin("block", BLOCK, [[0, -1], [LONG - WING[1], -1], [LONG - WING[1], EAVE + .02], [0, EAVE + .02]]);
  // the garages, out over the drive a little: two roller doors, and cream weatherboards under a gable of their own on top
  { const [a, b] = WING, F = on([-.05, -b], [-.05, -a]), L = F.L, c = L / 2, w = CREAM; F.wall("block", BLOCK, [[0, -1], [L, -1], [L, 2.72], [0, 2.72]], [[.75, 3.2], [L - 3.2, L - .75]].map(([p, q]) => ({ at: [p, q, .02, 2.12], d: .16, roller: 0xc9c4b4 }))); F.skin("rib", w, [[0, 2.72], [L, 2.72], [L, EAVE], [c, RIDGE - .16], [0, EAVE]], [], { across: true });
    for (const [p, q] of [[[-.05, -a], [W0, -a]], [[W0, -b], [-.05, -b]]]) { const E = on(p, q); E.skin("block", BLOCK, [[0, -1], [E.L, -1], [E.L, 2.72], [0, 2.72]]); E.skin("rib", w, [[0, 2.72], [E.L, 2.72], [E.L, EAVE + .02], [0, EAVE + .02]], [], { across: true }); } }
  K.wallIn(BODY);

  // ==== the roof: the gable in front runs back into the end of a long hip, and the garages' gable into the side of it
  { const S = (u, s) => X(u, -s, EAVE + .277 * (u - .5)), T = { t: .15, edge: DARK, under: 0x8d8674 }, [a, b] = [WING[0] - .3, WING[1] + .3], c = (a + b) / 2, E = LONG + .3, low = (u, s) => X(u, -s, EAVE), top = (u, s, h) => X(u, -s, h);
    K.plate([S(.5, a), S(.5, -.35), S(2.72, -.35), S(2.72, 2.97), S(4.65, 4.2), S(4.65, c)], IRON, { ...T, eave: [U[0], U[1]], skip: [2, 3, 4, 5] }); K.plate([S(.5, E), S(.5, b), S(4.65, c), S(4.65, E - 2.7)], IRON, { ...T, eave: U, skip: [1, 2, 3] });
    K.plate([low(4.94, -.35), low(4.94, 1.55), top(2.72, 2.97, GAB), top(2.72, -.35, GAB)], IRON, { ...T, eave: U, skip: [1, 2] }); K.plate([low(4.94, 1.55), low(8.8, 1.55), top(4.65, 4.2, RIDGE), top(2.72, 2.97, GAB)], IRON, { ...T, eave: N, skip: [1, 2, 3] });
    K.plate([low(8.8, 1.55), low(8.8, E), top(4.65, E - 2.7, RIDGE), top(4.65, 4.2, RIDGE)], IRON, { ...T, eave: U, skip: [1, 2, 3] }); K.plate([low(8.8, E), low(.5, E), top(4.65, E - 2.7, RIDGE)], IRON, { ...T, eave: N, skip: [1, 2] });
    K.plate([low(-.4, a), low(.5, a), top(4.65, c, RIDGE), top(-.4, c, RIDGE)], IRON, { ...T, eave: N, skip: [1, 2] }); K.plate([low(.5, b), low(-.4, b), top(-.4, c, RIDGE), top(4.65, c, RIDGE)], IRON, { ...T, eave: N, skip: [2, 3] });
    for (const [p, q] of [[top(4.65, 4.2, RIDGE), top(4.65, E - 2.7, RIDGE)], [top(2.72, -.33, GAB), top(2.72, 2.97, GAB)], [top(-.38, c, RIDGE), top(4.6, c, RIDGE)], [top(4.65, 4.2, RIDGE), low(8.8, 1.55)], [top(4.65, E - 2.7, RIDGE), low(8.8, E)]]) K.beam(p, q, .09, 0x9da2a5, 1, .035);
    // the downpipe on the corner, a vent, the aerial
    { const [x, z] = at(W1 + .08, -BACK - .12); K.pole(x, z, FL - .8, FL + EAVE - .1, .045, 0x4a4f54); const [p, q] = at(5.4, -3.3); K.pole(p, q, FL + 5.6, FL + 6.25, .04, 0x3b4046); if (!small) { const [r, t] = at(3.4, -7.2); K.pole(r, t, FL + 5.8, FL + 7.3, .02, 0x8f9498); for (const [h, w] of [[7.25, .5], [7.1, .36], [6.95, .24]]) K.beam([r - w * U[0], FL + h, t - w * U[1]], [r + w * U[0], FL + h, t + w * U[1]], .012, 0x8f9498); } } }

  // ==== the big sign: the front of a narrow balcony on two thin posts
  { const F = on([MID + .01, 0], [8.58, 0]), L = F.L, lo = 2.5, hi = 3.7; F.box(0, L, .17, .27, lo, hi, RENDER); F.box(.015, L - .015, .27, .3, lo + .01, hi - .01, NAVY); F.pic("name", .035, L - .035, lo + .015, hi - .015, .315); F.box(L - .1, L, -BACK + .01, .14, lo, hi, RENDER, 1.08); F.box(.02, L - .13, -BACK + .01, .14, lo + .02, lo + .14, 0x8f8573);
    for (const u of [1.94, L - .1]) { F.box(u - .05, u + .05, .13, .23, -1.3, lo + .01, 0xd9d4c6); K.post(...F.at(u, .18), .09); } }

  // ==== the canopy over the drive: a rendered front with a slope at one end, a block wall under that end, and a balcony on the rest of it
  { const L = .84, R = -4.8, deep = 5.7, lo = 2.4, flat = 3.7, peak = 3.76, turn = -2.08, face = (o, way, k = 1) => { const F = way > 0 ? on([R, o], [L, o]) : on([L, o], [R, o]), q = u => way > 0 ? u - R : L - u; F.skin("plain", RENDER, [[q(R), lo], [q(L), lo], [q(L), flat], [q(turn), peak], [q(R), lo + .15]], [], { k }); return F; };
    const F = face(.3, 1); face(.1, -1, .8); face(-deep + .2, 1, .8); face(-deep, -1); const end = (o0, o1, k) => K.quad(solid, X(L, o1, lo), X(L, o0, lo), X(L, o0, flat), X(L, o1, flat), rgb(RENDER, k)); end(.1, .3, .95); K.beam(X(turn, .2, peak + .02), X(L, .2, flat + .02), .12, 0x8b8272, 1, .03); K.beam(X(turn, -deep + .1, peak + .02), X(L - .02, -deep + .1, flat + .02), .12, 0x8b8272, 1, .03);
    K.ceil([at(R, .3), at(L, .3), at(L, -deep), at(R, -deep)], FL + lo, 0xb0a793); K.plate([X(-4.98, .38, 2.56), X(-4.98, -deep - .08, 2.56), X(turn + .02, -deep - .08, 3.85), X(turn + .02, .38, 3.85)], IRON, { t: .12, edge: DARK, eave: U, under: 0x8d8674, skip: [2] }); K.beam(X(-5.03, .4, 2.5), X(-5.03, -deep - .1, 2.5), .05, DARK, 1, .055);
    K.low(at(WALL, .28), at(WALL, -deep + .02), FL + lo + .02, FL + lo + .02, BLOCK, { wide: .3, mat: "block" });
    F.pic("rooms", 2.23, 5.17, 2.84, 3.4, .03); F.box(2.22, 5.18, 0, .02, 2.83, 3.41, 0xc4c6ca); F.box(2.83, 3.67, 0, .05, 2.45, 2.76, 0x8f949c); F.pic("vacancy", 2.84, 3.66, 2.46, 2.75, .06);
    // the balcony: boards, a higher side to it, a couch, and lights strung from two poles
    K.quad(solid, X(turn + .1, .1, 2.86), X(L, .1, 2.86), X(L, -deep + .2, 2.86), X(turn + .1, -deep + .2, 2.86), rgb(0x8c8173)); F.box(turn - R, turn - R + .12, -deep - .07, -.32, 2.87, 4.34, RENDER, .97); { const [x, z] = at(-.5, -3.3); K.box([x, z], U, 1.9, .42, .8, FL + 2.87, 0x7c3f33); const [p, q] = at(-.5, -3.75); K.box([p, q], U, 1.9, .8, .18, FL + 2.88, 0x6f372c); }
    if (!small) { const pole = [X(turn + .06, .02, 4.85), X(turn + .06, -4.2, 4.85)], ends = [[pole[0], X(W0 - .02, -1.6, 4.95)], [pole[0], X(W0 - .02, -5, 4.95)], [pole[1], X(W0 - .02, -7.4, 4.95)], [pole[0], pole[1]]]; for (const p of pole) K.pole(p[0], p[2], FL + 3.7, p[1] + .03, .02, 0x2f3337); for (const [p, q] of ends) { const n = 5, P2 = t => p.map((v, i) => v + (q[i] - v) * t - (i === 1 ? Math.sin(t * Math.PI) * .22 : 0)); for (let i = 0; i < n; i++) { K.beam(P2(i / n), P2((i + 1) / n), .007, 0x25282b); if (i) { const [x, y, z] = P2(i / n); K.box([x, z], U, .055, .08, .055, y - .09, 0xfff2cc); } } } } }

  // ==== the ground: pavers up the drive and across in front of the gable, where the cars park
  const PAVER = { paver: 0x807b75 }; K.lay(PAVER, P([WALL + .15, 5], [W0, 5], [W0, -WING[0]], [WALL + .15, -WING[0]])); K.lay(PAVER, P([WALL + .15, -WING[0]], [-.05, -WING[0]], [-.05, -21], [WALL + .15, -21])); K.lay(PAVER, P([W0, 0], [W0, 2.5], [5.6, 2.5], [5.6, .1], [MID, 0]));
  K.lay("bed", P([W0 + .15, .02], [3.2, .02], [3.2, .75], [W0 + .15, .75]));
  const flax = (u, o, r, h, hexes = [0x55612f, 0x6b5138, 0x49552b]) => K.tussock(...at(u, o), r, h, hexes); flax(1.6, .4, .66, .95); flax(2.5, .42, .55, .8);

  // ==== beside the drive: a raised bed of flax and bird of paradise, palings behind it, next door's pillar with its number, the letterbox
  { const g = (u, o) => ground(...at(u, o)), e = (u, o, p, q) => K.low(at(u, o), at(p, q), g(u, o) + .32, g(p, q) + .32, 0x9b9184, { wide: .16, mat: "block" }); e(-4.95, 4.1, -4.95, .45); e(-6.5, 4.1, -5.04, 4.1); K.lay("bark", P([-6.6, 4], [-5.04, 4], [-5.04, .4], [-6.6, .4]));
    for (const [u, o, r, h] of [[-5.75, 3.3, .62, 1.25], [-5.6, 1.9, .55, 1.1], [-5.85, .9, .45, .9]]) { flax(u, o, r, h, [0x66703a, 0x7c8445, 0x735b3c]); const [x, z] = at(u, o), y = ground(x, z); for (let i = 0; i < 4; i++) { const a = i * 1.7 + u, d = .16 + K.rnd() * .22, c = Math.cos(a), s = Math.sin(a), t = h * (1.02 + K.rnd() * .16), q = [x + c * d, y + t, z + s * d]; K.quad(solid, [x - s * .012, y, z + c * .012], [x + s * .012, y, z - c * .012], [q[0] + s * .012, q[1], q[2] - c * .012], [q[0] - s * .012, q[1], q[2] + c * .012], rgb(0x6b7440)); for (const w of [.5, 1.1]) K.tri(solid, [q[0] - s * .035, q[1] - .02, q[2] + c * .035], [q[0] + s * .035, q[1] - .02, q[2] - c * .035], [q[0] + c * .15 * w, q[1] + .2 / w, q[2] + s * .15 * w], rgb(w < 1 ? 0xd9692a : 0xc4532a)); } }
    K.fence([at(-6.75, 3.7), at(-6.75, -5.9)], { kind: "paling", h: 1.15, hex: 0x857d6f, post: 0x6d665a, step: 2.4 });
    const [x, z] = at(-6.55, 4.28), y = ground(x, z); K.box([x, z], U, .34, 1.75, .34, y - .3, 0xc3c6c3); const F = K.on([x + N[0] * .17 - U[0] * .17, z + N[1] * .17 - U[1] * .17], [x + N[0] * .17 + U[0] * .17, z + N[1] * .17 + U[1] * .17], y); F.box(.005, .335, 0, .015, 1.04, 1.38, 0x24367c); F.pic("twenty", .01, .33, 1.05, 1.37, .025); K.post(x, z, .24);
    const [p, q] = at(-5.95, 4.36), v = ground(p, q); K.box([p, q], U, .07, .95, .07, v - .1, 0x4d4a44); K.box([p, q], U, .24, .3, .36, v + .85, 0x25282b); }

  // ==== the lawn: the blue sign in a V, its point to the street, and the palings up the bank's side with their end sloping down to the path
  { const y = ground(...at(...VEE[0])), blue = p => { const [x, z] = at(...p); K.box([x, z], U, .1, 2.6, .1, y - .3, BLUE, .92); K.post(x, z, .1); }; VEE.forEach(blue); for (const [p, q] of [[VEE[0], VEE[1]], [VEE[2], VEE[0]]]) { const F = on(p, q, y), L = F.L, a = p === VEE[0] ? .06 : .03, b = q === VEE[0] ? L - .06 : L - .03; F.box(a, b, -.025, .025, 1.34, 2.27, BLUE); F.pic("lawn", a + .02, b - .02, 1.35, 2.26, .036); F.box(p === VEE[0] ? .02 : -.06, q === VEE[0] ? L - .02 : L + .06, -.05, .05, 2.28, 2.36, BLUE); }
    const wood = { kind: "paling", hex: 0x8f887b, post: 0x716b60 }; for (const [a, b, h] of [[4.2, 3.35, .95], [3.35, 2.5, 1.25], [2.5, 1.65, 1.55]]) K.fence([at(FENCE, a), at(FENCE, b)], { ...wood, h, step: .9 }); K.fence([at(FENCE, 1.65), at(FENCE, -11)], { ...wood, h: 1.8, step: 2.4 });
    // the bank's flowers, on its side of the fence
    for (const [u, o, r, hex] of [[10.45, 3.3, .3, 0x76608f], [10.55, 2.5, .34, 0x6a7a45], [10.4, 1.7, .32, 0x7d6796]]) K.bush(...at(u, o), r, r * 1.7, hex, 2); flax(10.5, 3.95, .3, .6, [0x5f7438, 0x73883f]); }

  // ==== the bottlebrush by the kerb: crooked trunks from one foot, small clumps of leaves on the ends of them with more hanging off (the gums' leaves, inverloch-beach-box.mjs), red flowers
  { const [x, z] = TREE, g = ground(x, z), Q = (e, s, h) => [x + e, g + h, z + s], BARK = 0x74675a, go = (r, ...pts) => pts.slice(1).forEach((p, i) => K.limb(Q(...pts[i]), Q(...p), r * (1 - i * .24), r * (.76 - i * .24), BARK, .9 + K.rnd() * .2));
    go(.27, [.1, -.1, -.3], [-.12, -.42, 1.25], [.22, -1.35, 2.2], [-.5, -2.7, 3.5]); go(.25, [-.05, .12, -.3], [.2, .5, 1.1], [-.18, 1.5, 2.15], [.35, 3, 3.5]); go(.2, [.12, .05, -.2], [.42, .1, 1.5], [.1, .35, 2.8], [.6, .1, 4.6]); go(.13, [.15, -1.1, 1.95], [-.7, -1.5, 3], [-1.4, -1.5, 3.7]); go(.13, [-.1, 1.25, 2], [-.8, 1.1, 3.1], [-1.4, .9, 3.8]); go(.11, [.22, .28, 2.2], [1, .7, 3.3], [1.5, 1, 3.9]);
    const tops = [[-.55, -3, 3.75], [.5, -2.25, 4.45], [-.45, -1.1, 4.95], [.65, -.15, 5.15], [-.5, .8, 4.85], [.5, 1.8, 4.7], [-.3, 2.75, 4.3], [.35, 3.4, 3.75], [-1.5, -1.6, 3.95], [-1.55, .9, 4.05], [1.55, -1.1, 4.1], [1.55, 1.05, 4.1]];
    tops.forEach(([e, s, h], j) => { const [X0, Y, Z] = Q(e, s, h), R = 1 + (j * 5 % 4) * .06; K.leaves(X0, Y + .1, Z, R * .66, R * .42, [0x56632f, 0x64713a, 0x49572b][j % 3], { rough: .3, n: 6 });
      for (let i = 0, n = small ? 4 : 7; i < n; i++) { const a = i * 2.4 + K.rnd(), d = R * (.3 + .7 * (i + .5) / n), c = Math.cos(a), q = Math.sin(a), t = a + 1.57 + (K.rnd() - .5) * 1.1, w = .48 + K.rnd() * .26, l = .95 + K.rnd() * .6, top = Y + R * (.62 - .5 * (d / R) ** 2) + K.rnd() * .16, u = Math.cos(t) * w, v = Math.sin(t) * w, px = X0 + c * d, pz = Z + q * d, o = .14 * l; K.piece("beachBox.drape", [[px - u + c * o, top - l, pz - v + q * o], [px + u + c * o, top - l, pz + v + q * o], [px + u, top, pz + v], [px - u, top, pz - v]], 0, 1, 0, 1, .42 + K.rnd() * .2); }
      if (!small || j % 2) for (let i = 0; i < 2; i++) { const a = j * 1.9 + i * 2.6, d = R * .86; K.twigs(X0 + Math.cos(a) * d, Y - .15 + K.rnd() * .3, Z + Math.sin(a) * d, .1, .1, 0xb4392b, 2, .26); } });
    K.plant(x, z, .4); }
}
