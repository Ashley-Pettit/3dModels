// Ramsey Boulevard's shops and the side of the Esplanade Hotel next to them (Ash, 25 December 2026, with a picture of the row: "Redo these shops", and "I don't like the position of the espy
// sign, I can't read it. Is this like this in reality?"). It wasn't: the hotel had a green verandah along here with "Esplanade Hotel Bistro" and "Sports Bar TAB" on it that isn't there. Its
// real side is a plain cream wall, mustard at the foot, with the sports bar's little gabled porch at the end. And the row was four shops in four colours with a sign each. It's one long low
// building: a charcoal brick parapet that steps up here and there, one pale green verandah the whole way, and Paradise Pizza, Mind Body Day Spa, Inverloch Fish & Chips and MK Thai under it.
//
// From Google Street View of October 2025 (nothing older), looked at and drawn by hand: no picture of anyone's is in here. Where things are along the wall was worked out from three of its
// views, good to about half a metre; how high they are, to about 20 cm. Names are in plain letters: no logos, crests or artwork, and no brands of drink. The tops of the parapets are up to
// 20 cm higher than they should be, to cover the model's own roof. What's behind the glass isn't modelled.

// s: metres south along the wall from where the hotel ends and the shops start (so the hotel's is minus); o: metres out from it, over the footpath
const A = [-93.1, -297.8], D = [-.5386, .8426], N = [.8426, .5386];
export const at = (s, o = 0) => [A[0] + D[0] * s + N[0] * o, A[1] + D[1] * s + N[1] * o];
export const SHOPS = { pizza: [0, 8.3], spa: [8.3, 19.6], fish: [19.6, 31.2], thai: [31.2, 37.5] }, PUB = [-30, -9.7], ANNEX = [-9.7, 0], DEEP = 3.7;
// how far each front stands off the model's own wall, which has window displays of its own drawn 11 cm out from it (and the hotel's wall isn't quite in line with the shops')
const FACE = .24, HOTEL = .36;
// the footpath's height along the shops (it falls 90 cm), and what each shop stands on
// the porch over the hotel's front door on A'Beckett Street: its middle, and which way is out to the street
const PORCH = [-96, -329.86], OUT = [.1257, -.992], EAST = [.992, .1257];
export const slope = s => 12.46 - .0235 * s, BASE = { pizza: 12.38, spa: 12.14, fish: 11.88, thai: 11.68, annex: 12.84, pub: 12.96 };
const CHAR = 0x34393d, GREY = 0x8b9093, CREAM = 0xe0d7bb, MUSTARD = 0xb28d4f, VERANDAH = 0xb9c3a6, ZINC = 0xb9bfc2, RED = 0xa32c33, BLUE = 0x2d5c9c, ALU = 0xc8ccce, DARK = 0x2a2e31, TIMBER = 0x7a644c;

// (what's lettered on glass is on a dark pane of its own: cut out letter by letter, the small ones broke up)
const PANE = "#2b353b", T3 = "Georgia, 'Times New Roman', serif";
export const art = {  // (all on the second picture: the last 1)
  pizza: [2.2, 1.5, 58, (g, w, h, { box, text }) => { box(PANE, 0, 0, w, h); text("Paradise", w / 2, h * .17, h * .24, w * .8, "#d5533f", { weight: 900, face: T3 }); text("PIZZA", w / 2, h * .45, h * .36, w * .9, "#5fb4d8", { weight: 900 }); text("PIZZA", w / 2 - 3, h * .45 - 3, h * .36, w * .9, "#f0a23a", { weight: 900 }); text("Phone 5674 6995", w / 2, h * .74, h * .15, w * .9, "#e9e6dc", { face: T3 }); text("BYO", w / 2, h * .92, h * .14, w * .3, "#e9e6dc", { face: T3 }); }, false, 1],
  pasta: [2, .5, 80, (g, w, h, { box, text }) => { box("#f1eee6", 0, 0, w, h); text("Pizza & Pasta", w / 2, h * .53, h * .62, w * .9, "#2b2f33", { weight: 700, face: "italic " + T3 }); }, false, 1],
  spa: [3.2, 1.05, 60, (g, w, h, { box, text }) => { box("#dfe2e3", 0, 0, w, h); g.strokeStyle = "#9aa1a5"; g.lineWidth = 2; g.strokeRect(w * .12, h * .14, w * .76, h * .72); text("MIND BODY", w / 2, h * .4, h * .3, w * .66, "#7d858a", { weight: 400 }); text("day spa", w / 2, h * .7, h * .24, w * .4, "#8d959a", { weight: 400, face: T3 }); }, false, 1],
  skin: [1, 1.1, 55, (g, w, h, { box, text }) => [box(PANE, 0, 0, w, h), "SKIN", "BEAUTY", "MASSAGE"].slice(1).forEach((t, i) => text(t, w / 2, h * (.2 + i * .3), h * .2, w * .92, "#dfe3e4", { weight: 400, face: T3 })), false, 1],
  fish: [3, 1, 60, (g, w, h, { box, text }) => { box(PANE, 0, 0, w, h); text("Inverloch", w / 2, h * .25, h * .3, w * .6, "#e6c88a", { weight: 700, face: T3 }); text("FISH & CHIPS", w / 2, h * .66, h * .42, w * .94, "#e6c88a", { weight: 900, face: T3 }); }, false, 1],
  thai: [1.35, 1.5, 55, (g, w, h, { box, text }) => { box("#2c62ac", 0, 0, w, h); box("#d9553a", w * .28, h * .16, w * .44, h * .3); text("MK Thai", w / 2, h * .66, h * .21, w * .84, "#f4f4f0", { weight: 900 }); text("Restaurant", w / 2, h * .85, h * .1, w * .6, "#dfe8f4"); }, false, 1],
  thai2: [1.6, .4, 80, (g, w, h, { box, text }) => { box(PANE, 0, 0, w, h); text("MK Thai", w / 2, h * .52, h * .8, w * .94, "#eef1ee", { weight: 900 }); }, false, 1],
  bar: [2.3, .95, 66, (g, w, h, { box, text }) => { box("#eef0ec", 0, 0, w, h); text("THE INVY ESPY", w * .29, h * .33, h * .19, w * .5, "#22262a", { weight: 800 }); box("#22262a", w * .04, h * .56, w * .5, h * .3); text("SPORTS BAR", w * .29, h * .715, h * .2, w * .44, "#eef0ec", { weight: 800 }); box("#2f9a4d", w * .6, h * .14, w * .35, h * .72); text("TAB", w * .775, h * .51, h * .4, w * .3, "#ffffff", { weight: 900 }); }, false, 1],
  espy: [1.5, 2.15, 66, (g, w, h, { box, text }) => { box("#f4f3ee", 0, 0, w, h); g.strokeStyle = "#22262a"; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6); text("THE", w / 2, h * .1, h * .08, w * .5, "#22262a"); text("INVY ESPY", w / 2, h * .24, h * .17, w * .86, "#22262a", { weight: 900 }); box("#2f7d55", w * .06, h * .37, w * .88, h * .19); text("FAMILY BISTRO", w / 2, h * .468, h * .1, w * .8, "#ffffff", { weight: 800 }); text("OPEN 7 DAYS", w / 2, h * .67, h * .1, w * .8, "#a8332e", { weight: 800 }); text("CHILDREN'S", w / 2, h * .81, h * .08, w * .8, "#22262a"); text("PLAYROOM", w / 2, h * .91, h * .08, w * .8, "#22262a"); }, false, 1],
  tower: [.9, 2.3, 45, (g, w, h, { box, text }) => { box("#dfe6df", 0, 0, w, h); box("#2f7d55", 0, 0, w, h * .4); text("THE", w / 2, h * .08, h * .06, w * .6); text("INVY", w / 2, h * .18, h * .11, w * .8, "#fff", { weight: 900 }); text("ESPY", w / 2, h * .3, h * .11, w * .8, "#fff", { weight: 900 }); text("SPORTS", w / 2, h * .55, h * .09, w * .84, "#22262a", { weight: 900 }); text("BAR", w / 2, h * .66, h * .09, w * .6, "#22262a", { weight: 900 }); text("BISTRO", w / 2, h * .85, h * .08, w * .8, "#2f7d55", { weight: 900 }); }, false, 1],
};

export function build(K, T, m) {
  const X = (s, o, h) => { const [x, z] = at(s, o); return [x, slope(s) + h, z]; };
  // a piece of the wall from s0 to s1, facing the street: u runs from its south end
  const wall = (s0, s1, base, o = FACE) => { const F = K.on(at(s1, o), at(s0, o), base); F.u = s => s1 - s; F.top = 17.3 - base; return F; };
  const open = (F, a, b, h0, h1, more = {}) => ({ at: [F.u(b), F.u(a), h0, h1], d: .1, ...more }), pane = (cols = [], rows = [], bar = ALU) => ({ glass: { bar, w: .06, cols, rows, hex: 0x5b6a72, low: 0x20272b } });
  const front = (F, mat, hex, opens) => F.wall(mat, hex, [[0, -.5], [F.L, -.5], [F.L, F.top - .1], [0, F.top - .1]], opens);
  // the parapet: painted brick from under the verandah's top up to its coping, `up` higher between a and b
  const parapet = (F, top, [a, b, up] = []) => { const lo = 3.5; F.box(0, F.L, -.22, .05, lo, top, CHAR); F.skin("brick", CHAR, [[0, lo], [F.L, lo], [F.L, top], [0, top]], [], { o: .065 }); F.box(0, F.L, -.26, .11, top, top + .07, CHAR, .8); if (up) { const c = F.u(b), d = F.u(a); F.box(c, d, -.22, .05, top + .07, top + up, CHAR); F.skin("brick", CHAR, [[c, top + .08], [d, top + .08], [d, top + up], [c, top + up]], [], { o: .065 }); F.box(c - .04, d + .04, -.26, .11, top + up, top + up + .07, CHAR, .8); } };

  // ==== Paradise Pizza: a window, the door, another window, in grey panels
  { const [a, b] = SHOPS.pizza, F = wall(a, b, BASE.pizza), H = .72; front(F, "plain", GREY, [open(F, 5.2, 7.6, H, 2.75, pane()), open(F, 3.6, 5.1, .04, 2.75, pane([.34], [.8])), open(F, 1, 3.5, H, 2.75, pane([.33, .67], [.82]))]); F.pic("pizza", F.u(7.5), F.u(5.3), .95, 2.45, -.075); for (const s of [2.2, 6.4]) F.flat(0x7b8083, F.u(s) - .01, F.u(s) + .01, .02, H - .1, .012); parapet(F, F.top + .45);
    const E = K.on(at(-.08, DEEP - .1), at(-.08, .5), slope(0)); E.box(.5, 2.54, -.05, .012, 2.42, 2.96, DARK); E.pic("pasta", .52, 2.52, 2.44, 2.94, .03); }
  // ==== Mind Body Day Spa, its board up on the verandah
  { const [a, b] = SHOPS.spa, F = wall(a, b, BASE.spa), H = .62; front(F, "plain", 0x969b9d, [open(F, 14.5, 17.7, H, 2.8, pane([.5])), open(F, 12.9, 14.4, .04, 2.8, pane([.5], [.8])), open(F, 9.4, 12.8, H, 2.8, pane([.5]))]); F.pic("skin", F.u(12.55), F.u(11.55), 1.3, 2.4, -.075); parapet(F, F.top, [12.6, 15.7, .34]);
    const S = K.on(at(16.6, DEEP - .8), at(13.4, DEEP - .8), slope(15)); S.box(-.03, 3.23, -.06, 0, 3.52, 4.63, 0xb9bec0); S.pic("spa", 0, 3.2, 3.55, 4.6, .015); for (const u of [.4, 2.8]) S.box(u - .03, u + .03, -.12, -.06, 3.2, 4.5, 0x8d9396); }
  // ==== the fish and chip shop, in red-brown brick
  { const [a, b] = SHOPS.fish, F = wall(a, b, BASE.fish), H = .7; front(F, "brick", 0x7c4433, [open(F, 26.7, 30.6, H, 2.85, pane([.5], [], 0x4a3a30)), open(F, 24.6, 26.1, .04, 2.85, pane([], [.8], 0x4a3a30)), open(F, 20.2, 24, .95, 2.85, pane([.33, .67], [], 0x4a3a30))]); F.pic("fish", F.u(30.3), F.u(27.3), 1.5, 2.5, -.075); F.box(F.u(24) - .05, F.u(20.2) + .05, 0, .3, .87, .94, 0xb9b4a8); parapet(F, F.top, [23.8, 26.7, .36]); }
  // ==== MK Thai, its way in at the far end
  { const [a, b] = SHOPS.thai, F = wall(a, b, BASE.thai), H = .6; front(F, "plain", 0x46524e, [open(F, 36.2, 37.2, .04, 2.6, pane([], [.8], 0x2c3533)), open(F, 33.8, 36, H, 2.75, pane([], [], 0x2c3533)), open(F, 31.6, 33.7, H, 2.75, pane([], [], 0x2c3533))]); F.pic("thai", F.u(35.6), F.u(34.25), .95, 2.45, -.075); F.pic("thai2", F.u(33.45), F.u(31.85), .78, 1.18, -.075); parapet(F, F.top, [31.5, 34, .34]); }

  // ==== the verandah over all four: one roof, a coloured edge to each, and its posts
  K.plate([X(37.9, DEEP, 3.06), X(-.02, DEEP, 3.06), X(-.02, FACE + .07, 3.72), X(37.9, FACE + .07, 3.72)], VERANDAH, { t: .05, edge: 0x8f987f, under: 0xc9cbc2 });
  for (const [a, b, hex] of [[0, 19.6, CHAR], [19.6, 31.2, RED], [31.2, 37.86, BLUE]]) K.beam(X(b, DEEP - .1, 2.9), X(a, DEEP - .1, 2.9), .045, hex, 1, .1);
  { const n = 36, w = 11.6 / n, white = K.rgb(0xe9e6df), red = K.rgb(RED); for (let i = 0; i < n; i++) { const s = 19.6 + i * w, o = DEEP - .04; K.tri(K.solid, X(s + w, o, 2.99), X(s, o, 2.99), X(s + w / 2, o, 2.8), i % 2 ? red : white); } }  // (the bunting along the fish shop's)
  for (const [s, hex] of [[.25, CHAR], [4.3, CHAR], [8.3, CHAR], [12.2, CHAR], [16, CHAR], [19.75, CHAR], [22.7, RED], [25.5, 0xd9dad6], [28.4, RED], [31.2, RED], [34.4, 0x5c7486], [37.7, CHAR]]) { const [x, z] = at(s, DEEP - .1); K.box([x, z], D, .11, 2.86 + slope(s) - (m.groundAt(x, z) - .1), .11, m.groundAt(x, z) - .1, hex); K.post(x, z, .1); }
  // what's out on the footpath: three black umbrellas over timber tables outside the fish shop (they're further out in life: the model's footpath is narrower, so they're in under the verandah, with room to walk between them and the windows), the spa's board. (None of it's solid, so nothing gets in your way)
  for (const s of [22.1, 25.4, 28.7]) { const [x, z] = at(s, 2.55), y = m.groundAt(x, z); K.pole(x, z, y, y + 2.45, .022, 0x8a8f92); K.limb([x, y + 2.12, z], [x, y + 2.58, z], 1.05, .03, 0x25272a); K.box([x, z], D, .72, .05, 1.15, y + .7, TIMBER); for (const e of [-1, 1]) { K.box(at(s + e * .62, 2.55), D, .26, .045, 1.15, y + .42, TIMBER, .9); for (const o of [2.15, 2.95]) { K.box(at(s + e * .62, o), D, .07, .42, .07, y, TIMBER, .8); K.box(at(s + e * .26, o), D, .07, .7, .07, y, TIMBER, .8); } } }
  { const s = 11.4, [x, z] = at(s, 3.1), y = m.groundAt(x, z); for (const e of [-1, 1]) K.quad(K.solid, ...[[-.3, 0], [.3, 0], [.3, .95], [-.3, .95]].map(([a, h]) => { const p = at(s + a, 3.1 + e * (.26 - h * .24)); return [p[0], y + h, p[1]]; }), K.rgb(0x2b2f32)); }

  // ==== the hotel. A wall in cream with mustard at the foot of it, cut round its windows
  const dado = (F, h, opens) => { const L = opens.map(q => q.at).sort((p, q) => p[0] - q[0]); let u = 0; for (const [a, b, lo] of [...L.filter(q => q[2] < h), [F.L, F.L, 0]]) { if (a > u) F.flat(MUSTARD, u, a, -.5, h, .015); if (b > a && lo > -.4) F.flat(MUSTARD, a, b, -.5, lo, .015); u = b; } };
  const sash = pane([.5], [.4], DARK), grid = pane([.33, .67], [.33, .67], DARK);
  { const F = wall(ANNEX[0], ANNEX[1], BASE.annex, HOTEL), O = [open(F, -3.9, -2.7, .42, 2.8, pane([.5], [], DARK)), open(F, -7, -6, 1.05, 2.75, sash), open(F, -9.3, -8.3, 1.05, 2.75, sash)]; front(F, "plain", CREAM, O); dado(F, 1.3, O); F.box(0, F.L, -.2, .09, F.top - .1, F.top + .02, CREAM, .92); for (let i = 0; i < 3; i++) F.box(F.u(-2.6), F.u(-4), 0, .95 - i * .3, i ? .14 * i : -.3, .14 * (i + 1), 0xa9a196);
    // the sports bar's porch: a gable on two white posts, each on a mustard pier
    const u0 = F.u(-2.35), u1 = F.u(-6.75), c = (u0 + u1) / 2, out = 3.35; for (const u of [u0, u1]) { F.box(u - .33, u + .33, out - .66, out, -.4, 1.4, MUSTARD); F.box(u - .08, u + .08, out - .41, out - .25, 1.4, 3.22, 0xefe9dc); const [x, z] = F.at(u, out - .33); K.wallIn([F.at(u - .33, out - .66), F.at(u + .33, out - .66), F.at(u + .33, out), F.at(u - .33, out)]); }
    F.box(u0 - .1, u1 + .1, out - .4, out - .26, 3.22, 3.4, 0xefe9dc); K.gable(F, { u0: u0 - .1, u1: u1 + .1, o0: .02, o1: out - .1, he0: 3.4, hr: 4.95, over: [.35, .12, 0], hex: ZINC, trim: 0xefe9dc, under: 0xd9d2c4, t: .1 }); F.skin("plain", 0xe9e2d3, [[u0 - .05, 3.41], [u1 + .05, 3.41], [c, 4.83]], [], { o: out - .14 });
    F.box(c - 1.19, c + 1.19, out - .12, out + .03, 3.42, 4.41, DARK); F.pic("bar", c - 1.15, c + 1.15, 3.44, 4.39, out + .045);
    // its sign up behind the porch, side on to the street, so it reads from up and down the road
    { const s = -4.6, y = 17.95, a = at(s, 1.15), b = at(s, .25); for (const e of [-1, 1]) { const [p, q] = e < 0 ? [a, b] : [b, a], Q = K.on([p[0] + D[0] * e * .06, p[1] + D[1] * e * .06], [q[0] + D[0] * e * .06, q[1] + D[1] * e * .06], y); Q.pic("tower", 0, Q.L, .1, 2.4, .02); } K.box([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], N, .96, 2.36, .12, y + .07, 0x9aa39c); for (const o of [.62, 1.04]) K.box(at(s, o), N, .08, 1.5, .08, y - 1.3, 0x8d9396); } }
  { const F = wall(PUB[0], PUB[1], BASE.pub, HOTEL), L = F.L, top = 7.05, u = s => PUB[1] - s, W = (a, b, h0, h1, g) => ({ at: [a, b, h0, h1], d: .1, ...g }), O = [W(2.7, 3.6, .8, 2.75, sash), W(7.4, 9.7, 1, 2.75, grid), W(10.3, 12.6, 1, 2.75, grid), W(16.4, 18.6, 1, 2.75, grid)], U = [W(1.3, 2.2, 4.5, 6.15, pane([], [], DARK)), W(3.7, 8, 4.7, 6.15, pane([.25, .5, .75], [], DARK)), W(10.9, 14.1, 4.7, 6.15, pane([.33, .67], [], DARK)), W(16.6, 18.4, 4.7, 6.15, pane([.5], [], DARK))];
    F.wall("plain", CREAM, [[0, -.5], [L, -.5], [L, top], [0, top]], [...O, ...U]); dado(F, 1.35, O); for (const q of [...O, ...U]) F.box(q.at[0] - .08, q.at[1] + .08, .016, .1, q.at[2] - .1, q.at[2], q.at[2] < 2 ? MUSTARD : CREAM, .95);
    // the upstairs behind it, 6 m deep, under a pitched zinc roof with wide eaves
    F.box(0, L, -6, -.14, 4.25, top, CREAM, .96); const hi = 8.55, P = (a, o, h) => F.X(a, o, h); K.plate([P(-.35, .6, 6.95), P(L + .1, .6, 6.95), P(L - 2.4, -3, hi), P(-.35, -3, hi)], ZINC, { t: .12, edge: 0xe4dfd2, under: 0xd9d3c6 }); K.plate([P(L + .1, -6.4, 7.05), P(-.35, -6.4, 7.05), P(-.35, -3, hi), P(L - 2.4, -3, hi)], ZINC, { t: .12, edge: 0xe4dfd2, under: 0xd9d3c6 }); K.plate([P(L + .1, .6, 6.95), P(L + .1, -6.4, 7.05), P(L - 2.4, -3, hi)], ZINC, { t: .12, edge: 0xe4dfd2, under: 0xd9d3c6, eave: N }); K.tri(K.solid, P(0, -6, top), P(0, 0, top), P(0, -3, hi - .13), K.rgb(CREAM, .86)); }
  // its own sign, on A'Beckett Street: up over the porch and square to the street, as it is there. You read it from up and down the road or from the corner; from straight across
  // you see its edge. (It was "THE INVY ESPY" squashed flat on the wall behind the porch's roof, where you couldn't read it from anywhere)
  { const y = 16.62, q = (o, e = 0) => [PORCH[0] + OUT[0] * o + EAST[0] * e, PORCH[1] + OUT[1] * o + EAST[1] * e]; for (const e of [-1, 1]) K.on(...(e > 0 ? [q(.8, .07), q(2.3, .07)] : [q(2.3, -.07), q(.8, -.07)]), y).pic("espy", 0, 1.5, 0, 2.15, .02);
    K.box(q(1.55), OUT, 1.56, 2.21, .14, y - .03, 0x9aa39c); for (const o of [1.05, 2.05]) K.box(q(o), OUT, .08, .7, .08, y - .65, 0x6d7478); }
}
