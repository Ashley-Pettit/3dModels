// Ramsey Boulevard's shops, from the Esplanade Hotel south (Ash, 25 December 2026, with a picture of the row: "Redo these shops"). They were four shops in four colours with a sign each. It's one long
// low building: a charcoal brick parapet that steps up here and there, one pale green verandah the whole way, and a fried chicken shop (Paradise Pizza until some time in 2026), Mind Body Day Spa, Inverloch Fish & Chips and MK Thai under it. (The
// hotel's side was in here too until 28 December 2026. It's inverloch-espy.mjs now, off Rod's photos.)
//
// From Google Street View of October 2025 (nothing older), looked at and drawn by hand: no picture of anyone's is in here. Where things are along the wall was worked out from three of its
// views, good to about half a metre; how high they are, to about 20 cm. Names are in plain letters: no logos, crests or artwork, and no brands of drink. The fried chicken shop's off one of Rod's photos, of 14 December 2026. The tops of the parapets are up to
// 20 cm higher than they should be, to cover the model's own roof. What's behind the glass isn't modelled.

// s: metres south along the wall from where the hotel ends and the shops start; o: metres out from it, over the footpath
const A = [-93.1, -297.8], D = [-.5386, .8426], N = [.8426, .5386];
export const at = (s, o = 0) => [A[0] + D[0] * s + N[0] * o, A[1] + D[1] * s + N[1] * o];
export const SHOPS = { chicken: [0, 8.3], spa: [8.3, 19.6], fish: [19.6, 31.2], thai: [31.2, 37.5] }, DEEP = 3.7;
// how far each front stands off the model's own wall, which has window displays of its own drawn 11 cm out from it
const FACE = .24;
// the footpath's height along the shops (it falls 1.2 m), and what each shop stands on: the path at its door. (Levelling Ramsey Boulevard's land, 28 December 2026, took up to 46 cm out from under them)
export const slope = s => 12.38 - .0335 * s, BASE = { chicken: 12.25, spa: 11.93, fish: 11.6, thai: 11.2 };
const CHAR = 0x34393d, GREY = 0x8b9093, VERANDAH = 0xb9c3a6, RED = 0xa32c33, BLUE = 0x2d5c9c, ALU = 0xc8ccce, DARK = 0x2a2e31, TIMBER = 0x7a644c;

// (what's lettered on glass is on a dark pane of its own: cut out letter by letter, the small ones broke up)
const PANE = "#2b353b", T3 = "Georgia, 'Times New Roman', serif";
export const art = {  // (all on the second picture: the last 1)
  // (the window's words, as they are on it. The white bars between its panes are in the picture)
  fry: [2.24, 1.42, 66, (g, w, h, { box, text }) => { box("#16191c", 0, 0, w, h); for (const [t, x, y, k, wide] of [["FRYDAY!", .5, .3, .17, .3], ["FRIED CHICKEN", .165, .42, .075, .27], ["NO ALARMS", .165, .62, .075, .24], ["BEACH DAYS", .165, .82, .075, .24], ["FRESH AIR", .5, .5, .07, .2], ["ONE MORE BITE", .5, .66, .075, .28], ["CHILL MODE", .5, .86, .075, .24], ["OCEAN BREEZE", .835, .46, .075, .27], ["COLD DRINK", .835, .64, .075, .24], ["BAREFOOT WALKS", .835, .84, .075, .28]]) text(t, w * x, h * y, h * k, w * wide, "#e3b32a", { weight: 800 }); for (const x of [.333, .667]) box("#e4e6e3", w * x - 3, 0, 6, h); }, false, 1],
  today: [2.24, .34, 84, (g, w, h, { box, text }) => { box("#1b1e21", 0, 0, w, h); text("MAKE TODAY A FRYDAY!", w / 2, h * .54, h * .6, w * .9, "#e3b32a", { weight: 900 }); }, false, 1],
  spa: [3.2, 1.05, 60, (g, w, h, { box, text }) => { box("#dfe2e3", 0, 0, w, h); g.strokeStyle = "#9aa1a5"; g.lineWidth = 2; g.strokeRect(w * .12, h * .14, w * .76, h * .72); text("MIND BODY", w / 2, h * .4, h * .3, w * .66, "#7d858a", { weight: 400 }); text("day spa", w / 2, h * .7, h * .24, w * .4, "#8d959a", { weight: 400, face: T3 }); }, false, 1],
  skin: [1, 1.1, 55, (g, w, h, { box, text }) => [box(PANE, 0, 0, w, h), "SKIN", "BEAUTY", "MASSAGE"].slice(1).forEach((t, i) => text(t, w / 2, h * (.2 + i * .3), h * .2, w * .92, "#dfe3e4", { weight: 400, face: T3 })), false, 1],
  fish: [3, 1, 60, (g, w, h, { box, text }) => { box(PANE, 0, 0, w, h); text("Inverloch", w / 2, h * .25, h * .3, w * .6, "#e6c88a", { weight: 700, face: T3 }); text("FISH & CHIPS", w / 2, h * .66, h * .42, w * .94, "#e6c88a", { weight: 900, face: T3 }); }, false, 1],
  thai: [1.35, 1.5, 55, (g, w, h, { box, text }) => { box("#2c62ac", 0, 0, w, h); box("#d9553a", w * .28, h * .16, w * .44, h * .3); text("MK Thai", w / 2, h * .66, h * .21, w * .84, "#f4f4f0", { weight: 900 }); text("Restaurant", w / 2, h * .85, h * .1, w * .6, "#dfe8f4"); }, false, 1],
  thai2: [1.6, .4, 80, (g, w, h, { box, text }) => { box(PANE, 0, 0, w, h); text("MK Thai", w / 2, h * .52, h * .8, w * .94, "#eef1ee", { weight: 900 }); }, false, 1],
};

export function build(K, T, m) {
  const X = (s, o, h) => { const [x, z] = at(s, o); return [x, slope(s) + h, z]; };
  // a piece of the wall from s0 to s1, facing the street: u runs from its south end
  const wall = (s0, s1, base, o = FACE) => { const F = K.on(at(s1, o), at(s0, o), base); F.u = s => s1 - s; F.top = 17.3 - base; return F; };
  const open = (F, a, b, h0, h1, more = {}) => ({ at: [F.u(b), F.u(a), h0, h1], d: .1, ...more }), pane = (cols = [], rows = [], bar = ALU) => ({ glass: { bar, w: .06, cols, rows, hex: 0x5b6a72, low: 0x20272b } });
  const front = (F, mat, hex, opens) => F.wall(mat, hex, [[0, -.5], [F.L, -.5], [F.L, F.top - .1], [0, F.top - .1]], opens);
  // the parapet: painted brick from under the verandah's top up to its coping, `up` higher between a and b
  const parapet = (F, top, [a, b, up] = []) => { const lo = 3.5; F.box(0, F.L, -.22, .05, lo, top, CHAR); F.skin("brick", CHAR, [[0, lo], [F.L, lo], [F.L, top], [0, top]], [], { o: .065 }); F.box(0, F.L, -.26, .11, top, top + .07, CHAR, .8); if (up) { const c = F.u(b), d = F.u(a); F.box(c, d, -.22, .05, top + .07, top + up, CHAR); F.skin("brick", CHAR, [[c, top + .08], [d, top + .08], [d, top + up], [c, top + up]], [], { o: .065 }); F.box(c - .04, d + .04, -.26, .11, top + up, top + up + .07, CHAR, .8); } };

  // ==== next to the hotel, where Paradise Pizza was: fried chicken. Yellow boards over a navy foot, white frames, a dark window lettered in yellow, coloured bulbs along the gutter
  // (Rod's photo of 14 December 2026 has it from the hotel's end to its door. The window past the door's a guess)
  { const [a, b] = SHOPS.chicken, F = wall(a, b, BASE.chicken), H = .57, W = 0xe4e6e3, YELLOW = 0xd6a621, NAVY = 0x1f2447, P = (cols, rows) => ({ glass: { bar: W, w: .07, cols, rows, hex: 0x2b3136, low: 0x14181b } }), D3 = [3.12, 4.18], S2 = [4.32, 7.45];
    front(F, "plain", YELLOW, [open(F, .78, 3.05, H, 2.06, P([])), open(F, .78, 3.05, 2.12, 2.5, P([])), open(F, ...D3, .04, 2.5, P([], [.83])), open(F, ...S2, H, 2.06, P([.33, .67])), open(F, ...S2, 2.12, 2.5, P([.5]))]); F.pic("fry", F.u(3.03), F.u(.8), .59, 2.04, -.075); F.pic("today", F.u(3.03), F.u(.8), 2.14, 2.48, -.075);
    for (const [p, q] of [[0, D3[0]], [D3[1], 8.3]]) F.flat(NAVY, F.u(q), F.u(p), -.45, .5, .015); for (const [p, q] of [[0, .78], [7.45, 8.3]]) for (const h of [.95, 1.4, 1.85, 2.3]) F.flat(0xa97f12, F.u(q), F.u(p), h - .009, h + .009, .012); parapet(F, F.top + .45);
    F.box(F.u(D3[1]) - .04, F.u(D3[0]) + .04, 0, .22, -.4, .03, 0xb9b3a6);
    for (let i = 0; i < 9; i++) K.box(at(.5 + i * .9, DEEP - .32), D, .07, .1, .07, slope(.5 + i * .9) + 2.78, [0xc9473c, 0xe0b43a, 0x3f79b5, 0x4f9a56][i % 4]); }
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
  // (and two of orange timber outside the fried chicken shop, at the edge of the footpath)
  for (const s of [1.75, 5.6]) { const o0 = 2.97, y = m.groundAt(...at(s, o0)), OAK = 0xa8642f; K.box(at(s, o0), D, .72, .06, .95, y + .72, OAK); for (const e of [-1, 1]) { K.box(at(s + e * .72, o0), D, .28, .05, .9, y + .43, OAK, .94); for (const o of [o0 - .36, o0 + .36]) { K.box(at(s + e * .72, o), D, .22, .43, .07, y, OAK, .84); K.box(at(s + e * .28, o), D, .08, .72, .08, y, OAK, .84); } } }
  for (const s of [22.1, 25.4, 28.7]) { const [x, z] = at(s, 2.55), y = m.groundAt(x, z); K.pole(x, z, y, y + 2.45, .022, 0x8a8f92); K.limb([x, y + 2.12, z], [x, y + 2.58, z], 1.05, .03, 0x25272a); K.box([x, z], D, .72, .05, 1.15, y + .7, TIMBER); for (const e of [-1, 1]) { K.box(at(s + e * .62, 2.55), D, .26, .045, 1.15, y + .42, TIMBER, .9); for (const o of [2.15, 2.95]) { K.box(at(s + e * .62, o), D, .07, .42, .07, y, TIMBER, .8); K.box(at(s + e * .26, o), D, .07, .7, .07, y, TIMBER, .8); } } }
  { const s = 11.4, [x, z] = at(s, 3.1), y = m.groundAt(x, z); for (const e of [-1, 1]) K.quad(K.solid, ...[[-.3, 0], [.3, 0], [.3, .95], [-.3, .95]].map(([a, h]) => { const p = at(s + a, 3.1 + e * (.26 - h * .24)); return [p[0], y + h, p[1]]; }), K.rgb(0x2b2f32)); }
}
