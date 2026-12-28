// The Esplanade Hotel, on the corner of A'Beckett Street and Ramsey Boulevard, from eight of the photos Rod took round it on 14 December 2026. None of them in here.
// Its corner's what everyone knows: a balcony right round it on fat square columns, its wall dipping between them, and over that the roof's own big gable with the slatted screen under it. The town had a
// small porch roof there, no dormers, and a flat top all along Ramsey Boulevard.
//
// The photos were lined up with each other and the state's aerial: 160 corners, a pixel out on average, so sizes are good to 10 cm or so. The map has the front on A'Beckett Street 5.6 m longer than it is,
// at the bottle shop's end. The drive-through goes by that, so this wall runs on to meet it and its windows stand a sixth further apart than they do. The rest is true to size, corner, roof, balcony and all.
//
// Guesses: the back (its wing, no windows), what's inside past the glass, and how far back the sports bar's low roof goes.
// Left out: everyone in the photos, the brands on the umbrellas, the cameras and the writing somebody's put on the roof sign. The round sign is our own, in plain letters. The beer garden is the town's (app.html).
//
// The hotel's own measure: u metres east along its wall on A'Beckett Street from that wall's true west corner, o out from it to the street; round the corner, t metres down Ramsey Boulevard's wall from the
// corner, q out from it. Heights are over the solve's zero, 18 cm over the walkway at the front door.
import { line, four } from "./inverloch-kit.mjs?v=13";
import { scrub, HUES } from "./inverloch-scrub.mjs?v=2";
import { ISLANDS, outline, inset, inside } from "./inverloch-junction.mjs?v=3";

const A = [-114.473, -332.287], E = [.99202, .12607], N = [.12607, -.99202], S0 = 5.64, FACE = .405, D = [-.4326, -.9016], Q = [.9016, -.4326];
export const at = (u, o = 0) => { const s = u + S0, p = o + FACE; return [A[0] + E[0] * s + N[0] * p, A[1] + E[1] * s + N[1] * p]; };
export const WEST = -S0, CORNER = 32.56, SPLAY = [35.15, -2.76], TWO = 20.8, END = 32.9;   // where the wall ends, where it turns, where Ramsey Boulevard's starts, where that drops to one storey, and where it meets the shop next door
export const along = (t, q = 0) => [SPLAY[0] + D[0] * t + Q[0] * q, SPLAY[1] + D[1] * t + Q[1] * q], side = (t, q = 0) => at(...along(t, q));
export const wide = u => CORNER - (CORNER - u) * (CORNER - WEST) / CORNER;   // (what's along the front, spread to reach the drive-through)
// the corner's gable: f out along the way it faces, w across it (to A'Beckett Street's side)
const C0 = [35, -.55], G = [.857, .515], gab = (f, w) => [C0[0] + G[0] * f - G[1] * w, C0[1] + G[1] * f + G[0] * w];
// the balcony's outside line, from where it leaves the front round to where it meets Ramsey Boulevard's wall, a column at each corner
export const BALCONY = [[28.6, 4.4], [33.45, 4.4], [36.26, 2.88], [37.97, -.81], [38.35, -4.78], [36.54, -8.4], [34.64, -12.05]], BACK = [31.42, -10.6];
const dirOf = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
export const COLUMNS = BALCONY.map((p, i) => { const a = i ? dirOf(BALCONY[i - 1], p) : dirOf(p, BALCONY[1]), b = i + 1 < BALCONY.length ? dirOf(p, BALCONY[i + 1]) : a, c = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...c), d = [c[0] / l, c[1] / l]; return { p: [p[0] + d[1] * .29, p[1] - d[0] * .29], d }; });
export const DOOR = 10.52, PIERS = [[24.2, 3.4], [27.9, 3.4]], POLES = [[31.9, 4.64], [37.15, 3.98]];
export const RAIL = [[39.6, -5.4], [39.45, -1.9], [38.65, .4], [37.75, 2.2], [36.3, 3.55], [36.62, 4.6]], BED = [10.2, 21.6], LAMP = [13.05, 3.35];
// [t, q, how far across from the middle, how high, colour, thick]
export const SHRUBS = [[10.95, 3.35, .75, 1.45, "leaf"], [15.5, 3, 1.15, 1.5, "dark", 1], [19.4, 2.95, .82, 1.45, "leaf"], [21.1, 2.75, .5, .7, "tea"], [29.9, 2.95, 1, 1.6, "dark", 1]];
// the traffic islands it plants, by inverloch-junction.mjs's names: the concrete way through, and how many plants
export const KEEP = [-77.35, -300.45], PLANTED = [["Ramsey Boulevard, north", [[-65.7, -316], [-62.3, -313.25]], 46], ["The Esplanade", [[-55.25, -310.2], [-49.5, -308]], 46], ["Ramsey Boulevard, south", null, 13]];
const FOOT = [at(WEST), at(CORNER), at(...SPLAY), side(END), side(END, -3), side(3, -3), at(CORNER - 1, -3), at(WEST, -3)];
const inRing = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
const near = (L, x, z, r) => L.some(p => Math.hypot(x - p[0], z - p[1]) < r);
export const noPeople = (x, z) => x > -118 && x < -64 && z < -290 && z > -340 && (inRing(FOOT, x, z) || near([...COLUMNS.map(c => at(...c.p)), ...PIERS.map(p => side(...p)), ...POLES.map(p => at(...p))], x, z, .75));
export const gone = () => false, clearings = [];

// ---- its signs
const NARROW = "'Arial Narrow', Arial, sans-serif", SERIF = "Georgia, 'Times New Roman', serif";
export const art = {
  // (a sign the colour of the board it's on is painted 2 px past its edges, or a thin line shows round it)
  pokies: [2.28, .74, 46, (g, w, h, { box, text }) => { box("#17181a", -2, -2, w + 4, h + 4); text("POKIES", w / 2, h * .54, h * .72, w * .82, "#eef0f2", { weight: 900 }); }, false, 1],
  round: [.88, .98, 104, (g, w, h, { text }) => { const oval = (k, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(w / 2, h / 2, w * k / 2, h * k / 2, 0, 0, 6.3); g.fill(); }; oval(.99, "#d9b678"); oval(.95, "#6f2027"); oval(.63, "#e0a848"); const ring = (t, a0, a1, up) => [...t].forEach((q, i) => { const a = a0 + (a1 - a0) * (i + .5) / t.length; g.save(); g.translate(w / 2 + Math.sin(a) * w * .395, h / 2 - Math.cos(a) * h * .395); g.rotate(a + (up ? 0 : Math.PI)); text(q, 0, 0, h * .15, w * .13, "#f3ead6", { weight: 900 }); g.restore(); }); ring("ESPLANADE", -1.45, 1.45, true); ring("HOTEL", Math.PI + .82, Math.PI - .82, false); text("EST", w / 2, h * .43, h * .1, w * .3, "#6f2027", { face: SERIF }); text("INVERLOCH", w / 2, h * .56, h * .085, w * .5, "#6f2027", { face: SERIF }); }, true, 1],
  bar: [1.62, .8, 80, (g, w, h, { box, text }) => { box("#eceeec", 0, 0, w, h); text("THE INVY ESPY", w * .33, h * .25, h * .17, w * .56, "#23272a", { weight: 800, face: NARROW }); text("HOTEL", w * .33, h * .44, h * .13, w * .4, "#23272a", { weight: 700, face: NARROW }); box("#23272a", w * .06, h * .63, w * .54, h * .24); text("SPORTS BAR", w * .33, h * .755, h * .19, w * .5, "#eceeec", { weight: 800, face: NARROW }); box("#2f8f4e", w * .67, h * .14, w * .27, h * .72); text("TAB", w * .805, h * .51, h * .32, w * .23, "#ffffff", { weight: 900 }); }, false, 1],
  street: [1.05, .18, 90, (g, w, h, { box, text }) => { box("#26345e", 0, 0, w, h); text("THE ESPLANADE", w * .47, h * .54, h * .68, w * .84, "#eef0f2", { weight: 800, face: NARROW }); }, false, 1],
  keep: [.46, 1.28, 64, (g, w, h, { box, text }) => { box("#eef0ee", 0, 0, w, h * .6); box("#17181a", 0, h * .6, w, h * .4); g.strokeStyle = "#17181a"; g.lineWidth = 1.5; g.strokeRect(1.5, 1.5, w - 3, h * .6 - 3); text("KEEP", w / 2, h * .09, h * .13, w * .8, "#17181a", { weight: 800 }); text("LEFT", w / 2, h * .2, h * .13, w * .8, "#17181a", { weight: 800 }); const P = (hex, L) => { g.fillStyle = hex; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.closePath(); g.fill(); }; P("#17181a", [[.72, .3], [.82, .33], [.46, .49], [.56, .53], [.2, .55], [.24, .42], [.35, .46]]); P("#eef0ee", [[.62, .64], [.9, .64], [.5, .8], [.9, .96], [.62, .96], [.2, .8]]); }, false, 1],
  tower: [.95, 1.6, 62, (g, w, h, { box, text }) => { box("#d6d9d3", 0, 0, w, h); text("THE INVY", w / 2, h * .12, h * .085, w * .7, "#3a3f42", { weight: 800, face: NARROW }); text("ESPY HOTEL", w / 2, h * .22, h * .085, w * .8, "#3a3f42", { weight: 800, face: NARROW }); box("#23272a", w * .08, h * .37, w * .84, h * .13); text("SPORTS BAR", w / 2, h * .437, h * .1, w * .76, "#e6e8e4", { weight: 800, face: NARROW }); box("#2f8f4e", w * .2, h * .56, w * .6, h * .36); text("TAB", w / 2, h * .745, h * .2, w * .5, "#ffffff", { weight: 900 }); }, false, 1],
};

export const SEED = 23;
const CREAM = 0xe2ddcb, CREAMY = 0xe9e5d8, MUSTARD = 0xa98c2e, TRIM = 0xddd7c6, ZINC = 0xaab3b7, DARK = 0x232629, NAVY = 0x434c5c, SOFFIT = 0xcdc6b4, STEEL = 0x9da5ab, SLOPE = .706, EAVE = 5.93;
// the main roof's four corners by the ridge, and where its slopes meet the wing's and the corner's: [u, o, height]
const PEAK = [29.25, -4.4, 9.88], HIP = [32.35, -2.4, 8.46], JOIN = [29.77, -5.3, 9.24], VALLEY = [22.33, -10, EAVE], R0 = [WEST + 1.2, -4.4, 9.88], WN = [WEST - 1, -1.6, 7.9], WS = [WEST - 1, -7.2, 7.9];
const T3 = (t, q, h) => [...along(t, q), h], G3 = (f, w, h) => [...gab(f, w), h];

export function build(K, T, m) {
  const { quad, tri, solid, rgb, small, box, beam, post, plant, ground, wallIn } = K, B = ground(...at(DOOR, .8)) + .52, P = ([u, o, h]) => { const [x, z] = at(u, o); return [x, B + h, z]; }, V = (t, q, h) => P(T3(t, q, h));
  // a roof through these spots: its ribs run down from the ridge, along `eave`
  const roof = (pts, eave, more = {}) => { const q = pts.map(P); let a = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; a += p[0] * r[2] - r[0] * p[2]; }); K.plate(a < 0 ? [q[0], ...q.slice(1).reverse()] : q, ZINC, { t: .1, edge: TRIM, under: SOFFIT, eave, ...more }); };
  const F = K.on(at(CORNER), at(WEST), B), S = K.on(side(END), side(0), B), C = K.on(at(...SPLAY), at(CORNER), B), fu = u => CORNER - u, su = t => END - t;
  const win = (a, b, h0, h1, glass, more = {}) => ({ at: [Math.min(a, b), Math.max(a, b), h0, h1], d: .1, glass, ...more }), pane = (cols = [], rows = [], bar = DARK, w = .06, hex = 0x71838f, low = 0x2a3238) => ({ bar, w, cols, rows, hex, low });
  // mustard to 1.15 m, cut round the openings, with a narrow ledge along the top of it
  const dado = (W, a0, a1, opens, foot = -.6) => { const top = 1.15, L = opens.map(q => q.at).sort((p, q) => p[0] - q[0]).filter(q => q[2] < top); let u = a0; for (const [a, b, lo] of [...L, [a1, a1, 0]]) { if (a > u + .01) { W.flat(MUSTARD, u, a, foot, top, .015); W.box(u, a, .015, .045, top - .05, top, MUSTARD, 1.08); } if (b > a && lo > foot) W.flat(MUSTARD, a, b, foot, lo, .015); u = Math.max(u, b); } };
  const sills = (W, L, hex) => { for (const q of L) W.box(q.at[0] - .07, q.at[1] + .07, .016, .1, q.at[2] - .1, q.at[2], q.at[2] < 1.2 ? MUSTARD : hex, 1.02); };

  // ==== the front, on A'Beckett Street. Left to right as you face it: the corner first
  { const sash = pane([], [.57]), low = pane([], [.57], NAVY), grid = pane([.33, .67], [.28, .52, .76], 0x17181a, .045, 0x46525a, 0x15191c), up = [1.8, 5, 8.25, 12.2, 15.6, 18.95, 22, 24.4].map(u => fu(wide(u))), O = [win(...[28.2, 30.2].map(fu), -.16, 2.44, grid)];
    for (const [c, w] of [[26.67, 1.96], [23.8, 1.75], [21, 2.2], [17.97, 2.08]]) { const u = fu(wide(c)); O.push(win(u - w / 2, u + w / 2, -.16, 2.44, grid)); } for (const c of [11.47, 8.64, 5.24, 1.78]) { const u = fu(wide(c)); O.push(win(u - .43, u + .43, .68, 2.5, low)); } O.push(win(...[DOOR - 1.46, DOOR + 1.46].map(fu), -.17, 2.26, pane([.25, .5, .75], [.3], 0x1b1c1e, .06, 0x3a444a, 0x15181a)));
    const U = up.map(u => win(u - .46, u + .46, 3.945, 5.655, sash)), H = [win(...[28.95, 31].map(fu), 3.02, 5.7, pane([.25, .5, .75], [], DARK, .06))];
    F.wall("plain", CREAM, [[0, -.6], [F.L, -.6], [F.L, 5.9], [fu(31.4), 5.9], [fu(31.4), 2.9], [0, 2.9]], [...O, ...U, ...H]); dado(F, 0, F.L, O); sills(F, [...U, ...O.filter(q => q.at[2] > .5)], CREAMY);
    for (const q of O.slice(0, 5)) F.flat(0x1d1b1a, q.at[0] + .05, q.at[1] - .05, q.at[2] + .05, .52, -.066);   // (the solid part at the foot of the tall ones)
    { const c = fu(wide(10.03)); F.box(c - 1.19, c + 1.19, 0, .05, 2.77, 3.59, 0x17181a); F.pic("pokies", c - 1.14, c + 1.14, 2.81, 3.55, .07); }
    if (!small) for (const u of [wide(22.6), wide(19.5), wide(25.2), 27.6]) F.box(fu(u) - .05, fu(u) + .05, 0, .12, 2.24, 2.52, STEEL); }
  // (round the corner at the drive-through's end, back to the wall that's the bottle shop's)
  { const X = K.on(at(WEST), at(WEST, -.42), B); X.skin("plain", CREAM, [[0, -.6], [.42, -.6], [.42, 5.9], [0, 5.9]], [], { k: .95 }); X.flat(MUSTARD, 0, .42, -.6, 1.15, .015); }
  // ==== the wall across the corner, under the balcony, and the one upstairs, further round
  { const O = [win(.78, 2.98, .72, 2.48, pane([.33, .67], [.33, .67], 0x17181a, .045, 0x46525a, 0x15191c))]; C.wall("plain", CREAM, [[0, -.6], [C.L, -.6], [C.L, 2.9], [0, 2.9]], O); dado(C, 0, C.L, O); sills(C, O, MUSTARD);
    const X = K.on(side(1.57), at(31.4), B); X.skin("plain", CREAM, [[0, 2.9], [X.L, 2.9], [X.L, 6.3], [0, 6.3]]); }
  // ==== the side, on Ramsey Boulevard. t runs down it from the corner, so the far end's on your left
  { const grid = pane([.33, .67], [.33, .67], 0x17181a, .05, 0x59656d, 0x1a1f22), W = (a, b, h0, h1, g) => win(su(a), su(b), h0, h1, g), two = pane([], [.57], NAVY), O = [W(2.36, 4.47, .69, 2.48, grid), W(9.52, 11.62, .69, 2.48, grid), W(12.06, 14.17, .69, 2.48, grid), W(17.79, 18.67, .69, 2.48, two), W(21.98, 22.82, .75, 2.72, two), W(24.05, 24.9, .75, 2.72, two)],
    U = [W(2.74, 5.82, 3.02, 5.59, pane([.25, .5, .75])), W(7.76, 10.81, 3.89, 5.56, pane([.33, .67])), W(13.46, 17.52, 3.89, 5.56, pane([.25, .5, .75])), W(18.86, 19.77, 3.89, 5.56, pane())], low = 3.06, way = [26, 27.75];
    // (one skin: two storeys to 20.8, the sports bar's one beyond it, its way in, and the little gable by the shop next door)
    S.wall("plain", CREAM, [[0, -.95], [su(way[1]), -.95], [su(way[1]), low], [su(way[0]), low], [su(way[0]), -.95], [su(0), -.95], [su(0), 2.9], [su(1.57), 2.9], [su(1.57), 5.9], [su(TWO), 5.9], [su(TWO), low], [su(way[1]), low + .001], [su(way[1]) - .3, 3.26], [2.05, 3.95], [0, 3.3]].filter((p, i) => i !== 11), [...O, ...U]);
    dado(S, 0, su(way[1]), [], -.95); dado(S, su(way[0]), su(0), O, -.95); sills(S, [...U.slice(1), ...O], CREAMY);
    { const cap = [[-.05, 3.29], [2.05, 3.95], [su(way[1]) + .02, 3.17]]; for (let i = 0; i < 2; i++) { const [p, q] = [cap[i], cap[i + 1]]; quad(solid, S.X(p[0], .05, p[1]), S.X(q[0], .05, q[1]), S.X(q[0], .05, q[1] + .1), S.X(p[0], .05, p[1] + .1), rgb(CREAMY)); quad(solid, S.X(p[0], .05, p[1] + .1), S.X(q[0], .05, q[1] + .1), S.X(q[0], -.25, q[1] + .1), S.X(p[0], -.25, p[1] + .1), rgb(CREAMY)); } }
    { const X = K.on(side(END, -1.15), side(END), B); X.skin("plain", CREAM, [[0, -.95], [1.15, -.95], [1.15, 3.3], [0, 3.3]], [], { k: .9 }); }   // (its end, past the front of the shop next door)
    { const a = su(13.02), b = su(10.65); S.box(a, b, 0, .05, 2.72, 3.52, 0x17181a); S.pic("pokies", a + .05, b - .05, 2.76, 3.48, .07); }
    if (!small) for (const t of [1.75, 5.2, 9.1, 11.85, 14.6]) S.box(su(t) - .05, su(t) + .05, 0, .12, 2.1, 2.38, STEEL);
    // the sports bar's way in: a deep porch in the wall, two steps up to a dark door
    { const a = su(way[1]), b = su(way[0]), d = .82, y = -.1; quad(solid, S.X(a, -d, -.95), S.X(b, -d, -.95), S.X(b, -d, low), S.X(a, -d, low), rgb(CREAM, .8)); for (const [u, s] of [[a, 1], [b, -1]]) { const q = [S.X(u, 0, -.95), S.X(u, -d, -.95), S.X(u, -d, low), S.X(u, 0, low)]; quad(solid, ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), rgb(CREAM, .85)); } K.ceil(four(S, a, b, -d, 0), B + low - .02, SOFFIT);
      S.box(a + .42, b - .42, -d + .02, -d + .05, y + .28, 2.42, 0x26282a); S.box(a + .5, (a + b) / 2 - .03, -d + .03, -d + .075, y + .4, 2.3, 0x32363a); S.box((a + b) / 2 + .03, b - .5, -d + .03, -d + .075, y + .4, 2.3, 0x32363a); S.box(a + .01, b - .01, -d + .01, -.02, -.95, y + .13, 0xa59d92); S.box(a + .01, b - .01, -d + .01, -.32, y + .13, y + .28, 0xa9a196); } }

  // ==== the walls no photo shows: the wing's end over the sports bar's roof, and the back of both
  { const g = K.on(side(TWO, -7.4), side(TWO), B); g.skin("plain", CREAM, [[0, 2.8], [7.4, 2.8], [7.4, 6.48], [5, 8.18], [2.4, 8.18], [0, 6.48]]); const b = K.on(at(24.1, -9), side(TWO, -7.4), B); b.skin("plain", CREAM, [[0, 3], [b.L, 3], [b.L, 6.2], [0, 6.2]], [], { k: .95 }); const r = K.on(at(WEST, -9), at(24.1, -9), B); r.skin("plain", CREAM, [[0, 3], [r.L, 3], [r.L, 6.2], [0, 6.2]], [], { k: .95 });
    // the wing out the back, a gable the same height as the front's
    const c = 10.7, w = 4.1, e = -16.6, y = 6.5, X = K.on(at(c - w, e), at(c + w, e), B); X.skin("plain", CREAM, [[0, 3], [2 * w, 3], [2 * w, y], [w, 9.3], [0, y]], [], { k: .95 }); for (const s of [-1, 1]) { const q = K.on(at(c + s * w, s < 0 ? -9 : e), at(c + s * w, s < 0 ? e : -9), B); q.skin("plain", CREAM, [[0, 3], [q.L, 3], [q.L, y], [0, y]], [], { k: .95 }); }
    for (const s of [-1, 1]) roof([[c + s * (w + .7), e - .5, y - .5], [c + s * (w + .7), -9.6, y - .5], [c, -4.6, 9.55], [c, e - .5, 9.55]], N); }

  // ==== the roofs. The front's: a long slope each side of its ridge, tipped in at the drive-through's end
  const KN = 31.6; roof([[KN, 1.2, EAVE], [WEST - 1, 1.2, EAVE], WN, R0, PEAK, HIP], E, { skip: [2, 3, 4, 5] }); roof([R0, WN, WS], N, { skip: [0, 2] }); roof([[WEST - 1, -10, EAVE], VALLEY, JOIN, PEAK, R0, WS], E, { skip: [1, 2, 3, 4] });
  // the side's, square to Ramsey Boulevard
  const DW = [E[0] * D[0] + N[0] * D[1], E[1] * D[0] + N[1] * D[1]], QW = [E[0] * Q[0] + N[0] * Q[1], E[1] * Q[0] + N[1] * Q[1]], BL = T3(1.9, .93, EAVE), RS = T3(19.63, -3.75, 9.24), HE = T3(21.9, -1.05, 7.33), HW = T3(21.9, -6.45, 7.33);
  roof([HIP, BL, T3(21.9, .93, EAVE), HE, RS, JOIN, PEAK], DW, { skip: [0, 3, 4, 5, 6] }); roof([RS, HE, HW], QW, { skip: [0, 2] }); roof([JOIN, RS, HW, T3(21.9, -8.43, EAVE), VALLEY], DW, { skip: [0, 1, 4] });
  // the corner's: its ridge comes forward to a gable with its top tipped in and its foot kicked out
  const RC = G3(-2.05, 0, 8.5), g = f => [E[0] * G[0] + N[0] * G[1], E[1] * G[0] + N[1] * G[1]].map(v => v * f), GW = g(1); for (const s of [1, -1]) { const foot = s > 0 ? [KN, 1.2, EAVE] : BL, tip = G3(0, 3.72 * s, 5.95); roof([HIP, foot, tip, G3(0, 3.28 * s, 6.05), G3(0, 2.65 * s, 6.36), G3(0, 1.85 * s, 6.96), RC], GW, { skip: [0, 5, 6] }); }
  roof([RC, G3(.02, 1.85, 6.96), G3(.02, -1.85, 6.96)], [-GW[1], GW[0]], { skip: [0, 2] });
  // what's under the eaves, the gutters along them, and the boards up the gables
  { const y = B + 5.8; K.ceil([at(WEST - 1), at(31.4), at(KN, 1.2), at(WEST - 1, 1.2)], y, SOFFIT); K.ceil([side(1.57), side(21.8), side(21.8, .93), side(1.9, .93)], y, SOFFIT); F.box(fu(KN), fu(WEST - 1), 1.14, 1.29, 5.78, 5.93, TRIM); S.box(su(21.9), su(1.9), .87, 1.02, 5.78, 5.93, TRIM);
    const bar = (...L) => { for (let i = 0; i + 1 < L.length; i++) beam(P(L[i]), P(L[i + 1]), .035, TRIM, 1.04, .09); }, lo = ([a, b, h]) => [a, b, h - .07];
    bar(...[[3.72, 5.95], [3.28, 6.05], [2.65, 6.36], [1.85, 6.96], [-1.85, 6.96], [-2.65, 6.36], [-3.28, 6.05], [-3.72, 5.95]].map(([w, h]) => G3(.05, w, h - .06))); bar(lo(G3(-.02, 3.72, 5.95)), [KN, 1.24, EAVE - .07]); bar(lo(G3(-.02, -3.72, 5.95)), T3(1.9, .97, EAVE - .07)); bar([WEST - 1.04, 1.24, EAVE - .07], lo(WN), lo(WS), [WEST - 1.04, -10, EAVE - .07]); bar(T3(21.94, .97, EAVE - .07), lo(HE), lo(HW), T3(21.94, -8.43, EAVE - .07)); }
  // two long low dormers on Ramsey Boulevard's side, three pairs of little windows in each
  for (const [a, b, w0, w1] of [[6.0, 10.1, 6.45, 9.6], [12.85, 16.9, 13.35, 16.5]]) { const q1 = -1.15, h = q => 7.74 + (-.58 - q) * .46, top = t => T3(t, -3.62, h(-3.62)); roof([T3(a, -.58, 7.74), T3(b, -.58, 7.74), top(b - .5), top(a + .1)], DW, { t: .09, skip: [2] });
    const X = K.on(side(w1, q1), side(w0, q1), B), y0 = EAVE + (.93 - q1) * SLOPE - .02, y1 = h(q1) - .08; X.glass([[0, y0], [X.L, y0], [X.L, y1], [0, y1]], { d: 0, bar: CREAMY, w: .07, cols: [1, 2, 3, 4, 5].map(i => i / 6), hex: 0x3a464e, low: 0x22292e }); for (const t of [w0, w1]) { const q2 = -2.95, y2 = EAVE + (.93 - q2) * SLOPE; for (const s of [1, -1]) tri(solid, ...(s > 0 ? [V(t, q1, y0 - .1), V(t, q2, y2 - .1), V(t, q1, y1)] : [V(t, q2, y2 - .1), V(t, q1, y0 - .1), V(t, q1, y1)]), rgb(CREAM, .92)); } }

  // ==== upstairs on the corner: posts in pairs, a slatted screen between two rails, and the gable's flat front over it
  { const f = -1.26, L = 5.36, X = K.on(at(...gab(f, -L / 2)), at(...gab(f, L / 2)), B), mid = L / 2, screen = (W, a, b, n) => { W.box(a, b, -.05, .06, 5.46, 5.56, CREAMY); W.box(a, b, -.05, .06, 5.92, 6.02, CREAMY); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; W.flat(CREAMY, u - .032, u + .032, 5.56, 5.92, .005); } };
    screen(X, 0, L, small ? 18 : 30); for (const u of [.72, 1.03, L - .72, L - 1.03]) { const [x, z] = X.at(u); box([x, z], X.u, .11, 2.46, .11, B + 3, CREAMY); }
    X.skin("plain", CREAM, [[-.05, 6.02], [L + .05, 6.02], [L + .05, 6.32], [mid + 1.85, 6.8], [mid + .85, 7.66], [mid - .85, 7.66], [mid - 1.85, 6.8], [-.05, 6.32]]);
    for (const [p, q, n] of [[side(1.57), at(...gab(f, -L / 2)), 5], [at(...gab(f, L / 2)), at(31.4), 9]]) screen(K.on(p, q, B), .02, Math.hypot(q[0] - p[0], q[1] - p[1]) - .07, n);
    for (const s of [-1, 1]) beam(P(G3(f, s * L / 2, 5.5)), P(G3(-.15, s * (L / 2 + .75), 6.02)), .04, CREAMY); }

  const W = scrub(K, { seed: SEED }), STRAW = [1.02, .95, .74], STRAP = [.36, .55, .28], LIME = [.95, 1, .4], tuft = (x, y, z, w, h, k) => { const m2 = small ? 2 : 3, t = W.span(0, 3); for (let i = 0; i < m2; i++) { const e = t + i * Math.PI / m2, c = Math.cos(e) * w / 2, s = Math.sin(e) * w / 2, f = W.span(.88, 1.05); K.pic("anglingShore.marram", [x - c, y, z - s], [x + c, y, z + s], [x + c, y + h * f, z + s], [x - c, y + h * f, z - s], k.map(v => v * f)); } };

  // ==== the balcony: its columns, the wall that dips between them, its floor and the dark ceiling under it
  { const TOP = u => 4.27 - .19 * Math.sin(Math.PI * Math.max(0, Math.min(1, u))) ** 2, n = small ? 6 : 10, T = .18, LOW = 2.76, floor = 3.02, side3 = (a, b, ends = [0, 0], shape = TOP) => { const W = K.on(at(...a), at(...b), B), L = W.L, R = Array.from({ length: n + 1 }, (_, i) => [L * i / n, shape(i / n)]), ring = [[0, LOW], [L, LOW], ...R.slice().reverse()]; W.skin("plain", CREAM, ring);
      for (let i = 0; i < n; i++) { const [p, q] = [R[i], R[i + 1]], a4 = (o, y, r) => W.X(r[0], o, r[1] + y); quad(solid, a4(0, 0, p), a4(0, 0, q), a4(-T, 0, q), a4(-T, 0, p), rgb(CREAMY)); quad(solid, W.X(q[0], -T, floor), W.X(p[0], -T, floor), a4(-T, 0, p), a4(-T, 0, q), rgb(CREAM, .9)); quad(solid, a4(.05, -.2, p), a4(.05, -.2, q), a4(.05, -.13, q), a4(.05, -.13, p), rgb(CREAMY)); quad(solid, a4(.05, -.13, p), a4(.05, -.13, q), a4(0, -.12, q), a4(0, -.12, p), rgb(CREAMY)); }
      return W; };
    const N6 = BALCONY.length - 1; let badge; for (let i = 0; i < N6; i++) { const W = side3(BALCONY[i + 1], BALCONY[i]), L = W.L; if (i === 2) badge = W; const r = [.18, .82].map(k => W.X(L * k, -.09, TOP(k) + .13)); beam(...r, .02, 0xc9cdd0); for (const k of [.22, .78]) beam(W.X(L * k, -.09, TOP(k) - .02), W.X(L * k, -.09, TOP(k) + .13), .014, 0xb9bec2); }
    side3(BALCONY[0], [28.6, 0]); side3(BACK, BALCONY[N6], [0, 0], k => 3.78 + .49 * Math.min(1, k * 1.25) ** 2 * (3 - 2 * Math.min(1, k * 1.25)));
    { const c = badge.L * (1 - 2.09 / 4.07); badge.pic("round", c - .44, c + .44, 2.96, 3.94, .03); }
    const ring = [[28.6, 0], ...BALCONY, BACK, SPLAY, [CORNER, 0]].map(p => at(...p)); K.ceil(ring, B + LOW + .02, 0x6b6c69); for (const f of K.cut(ring)) { const [a, b, c] = f.map(p => [p[0], B + floor, p[1]]), up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) > 0; tri(solid, a, ...(up ? [c, b] : [b, c]), rgb(0x8d8c86)); }
    // (the columns: a cap on each, and a line round them at the balcony's foot. One stands on the walkway beside the front, so the balcony has a leg at that end)
    for (const { p, d } of COLUMNS) { const c = at(...p), dir = [E[0] * d[0] + N[0] * d[1], E[1] * d[0] + N[1] * d[1]], y = Math.min(ground(...c), B) - .4; box(c, dir, .54, B + 4.36 - y, .54, y, CREAM); box(c, dir, .64, .1, .64, B + 4.35, CREAMY); box(c, dir, .57, .05, .57, B + 2.7, CREAMY); wallIn(four(line([c[0] - dir[0] * .27, c[1] - dir[1] * .27], [c[0] + dir[0] * .27, c[1] + dir[1] * .27]), 0, .54, -.27, .27)); }
    // (what shows over its wall from Ramsey Boulevard: an olive in a pot, and two navy umbrellas, furled)
    { const [x, z] = at(33.75, -10.55), y = B + floor; K.pole(x, z, y, y + .5, .24, 0x8a8378); K.limb([x, y + .45, z], [x, y + 1.15, z], .035, .03, 0x6b5f50); for (const e of [0, 1, 2]) W.card([x, z], [Math.cos(e * 1.05 + .4), Math.sin(e * 1.05 + .4)], 1.35, 1.15, y + .95 - ground(x, z), "clump", HUES.salt, 1, 0, 0); for (const p of [[33.75, -9.35], [35.3, -5.6]]) { const [u, v] = at(...p); K.pole(u, v, y, y + 2.55, .025, 0x33383d); K.limb([u, y + 1.05, v], [u, y + 2.5, v], .15, .04, 0x26324f); } }
    for (const [i, q] of [[4, .34], [6, .34]]) { const { p, d } = COLUMNS[i], c = at(p[0] - d[1] * -q * .2 + d[0] * .33, p[1] + d[1] * .33), y = ground(...c); box(c, E, .09, B + LOW - y, .09, y, i === 6 ? 0x55585a : CREAMY); } }

  // ==== the porch over the front door, on the beer garden's two mustard piers: a tipped gable of white boards over a slatted screen
  { const c = fu(DOOR), o1 = 2.12, h = 2.24, e = 2.5, hi = 3.93, W2 = 2.25, y0 = 2.48, yc = 3.27, X = (u, o, y) => F.X(c + u, o, y); for (const s of [-1, 1]) { F.box(c + s * 1.42 - .06, c + s * 1.42 + .06, o1 - .06, o1 + .06, .75, h, CREAMY); beam(X(s * 1.42, .02, h + .14), X(s * 1.42, o1, h + .14), .05, CREAMY, 1, .09);
      const p = [X(s * W2, e, y0), X(s * W2, 0, y0), X(0, 0, hi), X(0, e - 1.15, hi), X(s * 1.03, e, yc)]; K.plate(s > 0 ? [p[0], p[4], p[3], p[2], p[1]] : p, ZINC, { t: .08, edge: CREAMY, under: SOFFIT, eave: F.n, skip: s > 0 ? [2, 3] : [1, 2] }); }
    K.plate([X(1.03, e, yc), X(-1.03, e, yc), X(0, e - 1.15, hi)], ZINC, { t: .08, edge: CREAMY, under: SOFFIT, eave: F.u, skip: [1, 2] }); F.box(c - 1.66, c + 1.66, o1 - .05, o1 + .06, h, h + .22, CREAMY); F.box(c - 1.36, c + 1.36, o1 - .02, o1 + .02, 1.88, 1.94, CREAMY); for (let i = 0; i < 16; i++) { const u = c - 1.29 + i * 2.58 / 15; F.flat(CREAMY, u - .03, u + .03, 1.94, h, o1); }
    F.skin("plain", CREAMY, [[c - 2.02, h + .22], [c + 2.02, h + .22], [c + 1.05, 3.12], [c - 1.05, 3.12]], [], { o: o1 + .03 }); for (const [y, w] of [[2.62, 1.76], [2.79, 1.52], [2.96, 1.26]]) F.box(c - w, c + w, o1 + .031, o1 + .05, y, y + .022, CREAMY, .82); K.ceil([X(-1.63, .02, 0), X(1.63, .02, 0), X(1.63, o1, 0), X(-1.63, o1, 0)].map(p => [p[0], p[2]]), B + h + .02, SOFFIT); }

  // ==== the sports bar: a low roof tipped at its end, and a porch out over the path on two mustard piers, with its name on a light box and another up on the roof
  { const y0 = 3.02, q0 = .34, k = .78, RT = 24.3, RQ = -3.8, rh = y0 + (q0 - RQ) * k; roof([T3(TWO + .02, q0, y0), T3(28.2, q0, y0), T3(RT, RQ, rh), T3(TWO + .02, RQ, rh)], DW, { skip: [1, 2, 3] }); roof([T3(28.2, q0, y0), T3(28.2, -7.9, y0), T3(RT, RQ, rh)], QW, { skip: [1, 2] }); roof([T3(28.2, -7.9, y0), T3(TWO + .02, -7.9, y0), T3(TWO + .02, RQ, rh), T3(RT, RQ, rh)], DW, { skip: [1, 2, 3] }); S.box(su(24.3), su(TWO), q0 - .04, q0 + .09, y0 - .14, y0 - .01, TRIM);
    const [[t0, q], [t1]] = PIERS, c = (t0 + t1) / 2, W2 = 2.32, qe = q + .42, yE = 2.86, rp = 4.74, qb = q0 - (rp - y0) / k; for (const s of [-1, 1]) { const u = c + s * W2, p = [T3(u, qe, yE), T3(u, q0 - .1, yE), T3(u, q0 - .1, yE + .1), T3(c, qb, rp), T3(c, qe - .8, rp), T3(c + s * .87, qe, 4.06)]; roof([p[0], p[1], p[3], p[4], p[5]], QW, { t: .08, skip: [1, 2, 3] }); }
    roof([T3(c - .87, qe, 4.06), T3(c + .87, qe, 4.06), T3(c, qe - .8, rp)], DW, { t: .08, skip: [1, 2] }); const X = K.on(side(t1 + .3, q), side(t0 - .3, q), B), m = X.L / 2; X.skin("plain", CREAMY, [[-.02, 2.94], [X.L + .02, 2.94], [m + .92, 3.94], [m - .92, 3.94]], [], { o: .03 }); for (let i = 0; i < 5; i++) { const y = 3.08 + i * .17, w = m - .08 - i * .24; X.box(m - w, m + w, .031, .05, y, y + .022, CREAMY, .82); } X.box(.18, X.L - .18, -.06, .06, 2.76, 2.94, CREAMY);
    X.box(m - .84, m + .84, .06, .22, 3.12, 3.96, 0x3a3d40); X.pic("bar", m - .81, m + .81, 3.14, 3.94, .235); K.ceil([side(t0 - .1, .02), side(t1 + .1, .02), side(t1 + .1, q), side(t0 - .1, q)], B + 2.9, SOFFIT);
    for (const t of [t0, t1]) { const p = side(t, q), y = ground(...p) - .3; box(p, S.u, .46, B + .94 - y, .46, y, MUSTARD); box(p, S.u, .12, 1.84, .12, B + .94, CREAMY); beam(V(t, .02, 2.86), V(t, q, 2.86), .05, CREAMY, 1, .08); wallIn(four(line(side(t - .23, q), side(t + .23, q)), 0, .46, -.23, .23)); }
    // (the roof sign: a white box side on to the road, so it reads from up and down it, on two stays)
    { const y = 4.62, a = [c, q - 1], b = [c, q - 1.95]; for (const e of [-1, 1]) { const Z = e < 0 ? K.on(side(c - .13, a[1]), side(c - .13, b[1]), B) : K.on(side(c + .13, b[1]), side(c + .13, a[1]), B); Z.pic("tower", 0, Z.L, y + .12, y + 1.72, .02); } box(side(c, (a[1] + b[1]) / 2), QW, .97, 1.64, .26, B + y + .1, 0xb9beb8); for (const e of [-1, 1]) beam(V(c + e * .1, b[1] + .1, y + 1.5), V(c + e * 1.35, b[1] - .7, 4), .015, 0x8a5a3a); } }

  // ==== out on the footpath: the bow-topped rail round the corner, two flagpoles in their summer colours, and the bed along Ramsey Boulevard with its posts and chain
  { const gy = p => ground(...p) + .27, step = small ? .24 : .14; for (let i = 0; i + 1 < RAIL.length; i++) { const W = line(at(...RAIL[i + 1]), at(...RAIL[i])), n = Math.max(1, Math.round(W.L / step)), y = u => { const k = u / W.L; return gy(W.at(0)) * (1 - k) + gy(W.at(W.L)) * k; }, X = (u, h) => { const [x, z] = W.at(u); return [x, y(u) + h, z]; }; for (const h of [.12, .86]) beam(X(0, h), X(W.L, h), .018, STEEL);
      for (let j = 0; j < n; j++) { const u = (j + .5) * W.L / n, w = .009; quad(solid, X(u - w, .12), X(u + w, .12), X(u + w, .98), X(u - w, .98), rgb(STEEL)); if (j % 2 === 0 && j + 1 < n) { const v = u + W.L / n; for (const [p, q, a, b] of [[u, u + (v - u) * .25, .98, 1.05], [u + (v - u) * .25, v - (v - u) * .25, 1.05, 1.05], [v - (v - u) * .25, v, 1.05, .98]]) quad(solid, X(p, a - .016), X(q, b - .016), X(q, b + .008), X(p, a + .008), rgb(STEEL)); } } wallIn(four(W, 0, W.L, -.04, .04)); }
    for (const p of RAIL) { const c = at(...p); box(c, E, .06, 1.12, .06, gy(c) - .06, STEEL); }
    const FLAGS = [[0x1f7a4d, 0x2b3a78, 0xb52f3a], [0xb52f3a, 0x2b3a78, 0x2f8fc4]]; POLES.forEach((p, i) => { const c = at(...p), y = gy(c); K.pole(...c, y - .1, y + 8.3, .055, 0xdfe2e4); box(c, E, .3, .12, .3, y - .05, 0x8f9599); post(...c, .1); const d = [.62, .78], X = (k, h) => [c[0] + d[0] * .06 + d[0] * k, y + h, c[1] + d[1] * .06 + d[1] * k]; const b = [8.1, 7.3, 6.1, 5.2]; for (let j = 0; j < 3; j++) quad(solid, X(0, b[j + 1]), X(1.25, b[j + 1] - .06), X(1.25, b[j] - .06), X(0, b[j]), rgb(FLAGS[i][j])); for (const [k, h, r, hex] of [[.6, 6.9, .16, 0xd9dfe2], [.85, 6.45, .12, 0xb52f3a], [.35, 6.4, .1, 0xe0b23c]]) for (const s of [1, -1]) { const o = [d[1] * .045 * s, -d[0] * .045 * s], v = Array.from({ length: 7 }, (_, m) => { const a = m / 6 * 6.2832 * s, q = X(k + Math.cos(a) * r, h + Math.sin(a) * r); return [q[0] + o[0], q[1], q[2] + o[1]]; }); for (let m = 1; m < 5; m++) tri(solid, v[0], v[m], v[m + 1], rgb(hex)); } });
    // the bed: bark, shrubs, a tussock at the foot of the street lamp, grey posts with a chain between them
    const q0 = 2.15, q1 = t => 4.5 - (t - 10.2) * .092, [a, b] = BED, n = 4, up = (t, q) => { const [x, z] = side(t, q); return [x, ground(x, z), z]; };
    K.lay("bark", [...Array.from({ length: n + 1 }, (_, i) => side(a + (b - a) * i / n, q1(a + (b - a) * i / n))), side(b, q0), side(a, q0)], .29);
    // (the two clipped round ones are thicker: five cut-outs through the middle, five more round it)
    for (const [t, q, r, h, hue, thick] of SHRUBS) { const [x, z] = side(t, q); if (t > b) plant(x, z, .75); if (!thick) { W.alone(x, z, r, h + .27, hue, 1.05); continue; } const e = W.span(0, 3), c = small ? 4 : 5; for (let i = 0; i < c; i++) { const a1 = e + i * Math.PI / c, a2 = e + .3 + i * 6.2832 / c, d = [Math.cos(a2), Math.sin(a2)]; W.card([x, z], [Math.cos(a1), Math.sin(a1)], r * 2.3, (h + .27) * 1.08, -.1, "bushy", HUES[hue], W.span(.85, 1), 0, 0); W.card([x + d[0] * r * .6, z + d[1] * r * .6], d, r * 1.6, (h + .27) * .8, -.1, "bushy", HUES[hue], W.span(.95, 1.15), 0, 0); } }
    for (const [t, q, w, h, k] of [[LAMP[0], LAMP[1], 1.5, .85, STRAW], [16.95, 3.2, 1, .7, STRAP], [11.95, 3.6, .7, .45, LIME], [20.6, 3.1, .8, .6, STRAP]]) { const [x, y, z] = up(t, q); tuft(x, y + .26, z, w, h, k); }
    const POST = [a + .1, 13.9, 17.4, b - .1]; POST.forEach((t, i) => { const [x, y, z] = up(t, q0 + .12); K.pole(x, z, y, y + 1.05, .075, 0x8f979c); post(x, z, .1); if (i) { const p = up(POST[i - 1], q0 + .12), L = small ? 3 : 6; let was = [p[0], p[1] + .92, p[2]]; for (let j = 1; j <= L; j++) { const k = j / L, c = [p[0] + (x - p[0]) * k, p[1] + (y - p[1]) * k + .92 - Math.sin(Math.PI * k) * .2, p[2] + (z - p[2]) * k]; beam(was, c, .011, 0x6f767a); was = c; } } }); wallIn([side(a, q0 + .1), side(b, q0 + .1), side(b, 3.3), side(a, 3.6)]);
    // the street lamp in it: an old timber pole with its light a long way out over the road on two arms, and the road's name on it
    { const [t, q] = LAMP, [x, z] = side(t, q), y = ground(x, z), X = (o, h) => V(t - (o - q) * .1, o, h), WOOD = 0x6f665c; K.pole(x, z, y - .2, B + 8.5, .15, WOOD); post(x, z, .18); for (const [h, k] of [[8.4, 6.5], [6.98, 6.2]]) beam(X(q, h), X(k, k > 6.3 ? 9.4 : 9.2), .03, 0x8d9396); beam(X(6.2, 9.2), X(7.05, 9.67), .035, 0x8d9396); beam(X(7, 9.67), X(8.15, 9.62), .06, 0x6d7478, 1, .16);
      const N = [Q[0], Q[1]], p = [t, q + .16], n4 = (w, h0, h1, o, name, hex) => { for (const s of [1, -1]) { const a0 = side(t + o * s, q + .17), a1 = side(t + o * s, q + .17 + w), F2 = s > 0 ? K.on(a0, a1, B) : K.on(a1, a0, B); name ? F2.pic(name, 0, w, h0, h1, 0) : F2.flat(hex, 0, w, h0, h1, 0); } }; n4(1.05, 2.44, 2.62, .02, "street"); }
  }

  // ==== the three traffic islands across from it (their kerbs are inverloch-junction.mjs's): thick with big straw tussocks, strappy green ones and low mounds, a concrete way through the two wide ones
  { const top = (x, z) => (m.roadSurfaceAt?.(x, z) ?? m.groundAt(x, z) + .18) + .15; for (const [name, way, n] of PLANTED) { const I = ISLANDS.find(q => q.name === name), R = inset(outline(I), .85), xs = R.map(p => p[0]), zs = R.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), put = [], U = way && line(...way);
      // (the way through, in lengths so it lies with the road, 14 mm over the kerb's own top where its corners cross it, and a pale pad of bumps at each end)
      if (U) { const f = (a, b, w, y, hex) => { const q = [U.at(a, -w), U.at(b, -w), U.at(b, w), U.at(a, w)].map(([x, z]) => [x, top(x, z) + y, z]), over = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) > 0; quad(solid, ...(over ? [q[0], q[3], q[2], q[1]] : q), rgb(hex)); }, L = U.L, c = [0, .2, .8, L / 2, L - .8, L - .2, L]; for (let i = 0; i < 6; i++) f(c[i], c[i + 1], 1.05, .014, 0xb9b3a6); for (const e of [.2, L - .8]) f(e, e + .6, .6, .036, 0xe6e3da); }
      for (let i = 0; i < 1500 && put.length < n; i++) { const x = W.span(x0, x1), z = W.span(z0, z1), kind = put.length % 5, r = [.62, .42, .62, .5, .42][kind]; if (!inside(R, x, z) || U && Math.abs((x - U.at(0)[0]) * U.n[0] + (z - U.at(0)[1]) * U.n[1]) < 1.15 + r || put.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * .8)) continue; put.push([x, z, r]); const y = top(x, z) - .08, s = W.span(.85, 1.15);
        if (kind === 0 || kind === 2) tuft(x, y, z, 1.75 * s, 1.12 * s, STRAW); else if (kind === 3) W.alone(x, z, .55 * s, .62 * s + y - ground(x, z), "leaf", .95); else tuft(x, y, z, 1.05 * s, .75 * s, STRAP); } }
    // (keep left, at the end the traffic comes to)
    { const c = KEEP, y = top(...c), l = [-.83, -.555], F2 = K.on([c[0] + l[0] * .23, c[1] + l[1] * .23], [c[0] - l[0] * .23, c[1] - l[1] * .23], y); K.pole(...c, y - .1, y + 1.62, .035, 0x9aa0a3); F2.box(0, .46, .036, .06, .32, 1.6, 0xb9bdbe); F2.pic("keep", 0, .46, .32, 1.6, .075); post(...c, .12); } }

  // (and what you stand on where the beer garden's floor stops and the street's own hasn't started: you dropped 30 cm)
  K.floor([at(23.5, 1.3), at(24.6, 1.3), at(24.6, 0), at(23.5, 0)], (x, z) => ground(x, z) + .3);

  // ==== what you can't walk through: a strip inside each wall
  wallIn([at(WEST), at(CORNER), at(CORNER - .5, -1.5), at(WEST, -1.5)]); wallIn([at(CORNER), at(...SPLAY), at(CORNER, -2.6), at(CORNER - .5, -1.5)]); wallIn([side(0), side(26), side(26, -2), side(0, -2)]); wallIn([side(27.75), side(END), side(END, -2), side(27.75, -2)]); wallIn([side(26, -.8), side(27.75, -.8), side(27.75, -2), side(26, -2)]);
}
