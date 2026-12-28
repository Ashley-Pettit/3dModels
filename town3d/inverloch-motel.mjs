// The Inverloch Motel, 39 Powlett Street, from the roundabout: the long low white building behind its cream picket fence, the clipped shrubs and the row of palms, the tall sign, the office
// on the drive, the path that curves round, and the two rose gardens with the town's service clubs' frame. From 25 photos Rod took on 26 December 2026 (none of them is in here).
//
// Ten of them were lined up together against the fence, whose line was already mapped (OpenStreetMap way 988785313): the shrubs, palms, windows and path along it are good to about 40 cm,
// heights to about 15 cm. The office end, the drive, and the gardens across the grass and across the street are placed by eye from where he stood, so they're good to a metre or two.
//
// What doesn't show from the street isn't here: the back of the building is plain. The clubs' badges are plain discs and words of our own, the sign has no phone number, and its emblem is left out.
//
// Two measures, both from the bend in the fence. E: a metres along the fence to the east; W: the same line's other leg, a negative to the west. b: metres out from the fence towards the road.
import { clear, inside, four, line, smooth } from "./inverloch-kit.mjs?v=13";

const O = [-766.6, -1071.23], turn = deg => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return (a, b) => [O[0] + a * c + b * s, O[1] + a * s - b * c]; };
export const E = turn(19.6), W = turn(-13.6);
const TAN = Math.tan(16.6 * Math.PI / 180), J = b => E(-TAN * b, b), joinE = b => -TAN * b, joinW = b => TAN * b;   // (where the two legs meet, this far out)
const rect = (F, a, b, c, d) => [F(a, c), F(b, c), F(b, d), F(a, d)];
// the eave, the wall behind it, the back; the two ends
export const EAVE = -3.1, WALL = -3.75, BACK = -13.4, ENDS = [30.5, -32.5];
// the shrubs' middles, the palms [how far along, how far back], the doors and windows (each from, to, foot, head)
export const SHRUBS = [[E, [39.04, 34.92, 30.99, 26.98, 22.95, 19, 14.96, 11.23, 7.1, 3.07]], [W, [.1, -3.2, -7.54, -11.55, -15.59, -19.26, -22.54]]];
export const PALMS = [[E, [[40.6, -1.2], [39.4, -1.5], [35.8, -1.4], [34.2, -2.3], [32.5, -1.3], [30.7, -2.2], [28.9, -1.3], [26.4, -1.7], [24.9, -1.2], [23.6, -2.3], [22.7, -1.2], [21.9, -2.2], [19.8, -1.3], [17.3, -1.9], [15.7, -1.3], [14.1, -1.8], [12.6, -1.05], [10.8, -1.9], [8.2, -1.3], [6.8, -2.2], [3.2, -1.6]]], [W, [[.7, -1.2], [-3, -1.6], [-5.3, -1.3], [-7.4, -2.2], [-8.1, -1.2], [-8.5, -2.3], [-9.6, -1.3], [-10.1, -2.2], [-11, -1.3], [-13.9, -1.5], [-29.6, -1.3]]]];
const DOORS = { E: [[28, 29.2], [25.3, 26.3], [20.9, 23.1], [17.3, 19.3], [14.2, 16], [11.1, 13.3], [7.9, 9.8], [5.6, 6.7], [2.7, 3.9]], W: [[-3.3, -2.2], [-7.4, -6.3], [-10.3, -8.8], [-15.9, -14.4], [-23, -21.4, 1.7], [-29.9, -28.2, 1.35]] };
export const SIGN = [-1.32, .32, -.93], POLE = [-6.66, 3.05];
// the round rose garden, and the path round it; the one across the street, with the frame and the market board
export const ROSES = [-719.6, -1068.8, 2.55];
export const PATHS = {
  front: [[-703.2, -1058.4], [-709, -1061.2], [-714.5, -1063.6], [-720, -1064.7], [-726, -1064.1], ...[[36, 3.3], [30, 3.2], [20, 3.4], [12, 4], [6, 4.7]].map(p => E(...p)), ...[[1.6, 6], [-4, 6], [-9, 5.4], [-14.5, 5], [-20, 4.1], [-26, 2.9], [-31.5, 1.6], [-35.6, .9]].map(p => W(...p))],
  roses: [E(34.9, 3.9), E(34.7, 7), E(35.6, 10), E(38.2, 13), [-723.4, -1072], [-720.6, -1073.2], [-717.6, -1072.8], [-714.6, -1071.4], [-711.4, -1070.6]],
  crossing: [W(-7.2, 5.8), W(-7.3, 9), W(-6.9, 13), [-777, -1088]],
};
export const DRIVE = [[-812.6, -1083.6], [-809.6, -1074.4], [-804.4, -1061.6], [-801.4, -1055.3], [-798.2, -1049.7], [-794, -1045.6], [-789.4, -1043.2], [-784.7, -1042.6], [-779, -1042.7], [-765, -1045.8], [-745.6, -1041]];
export const BED = [[-688.7, -1084.2], [-687.4, -1081.9], [-685.9, -1079], [-684.8, -1076.4]], FRAME = [[-680.5, -1073.2], [-681.7, -1071.9]], MARKET = [[-682.1, -1068.9], [-682.7, -1068.2]];
const MID = [-766.48, -1055.93];
export const gone = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < 2;
export const noPeople = (x, z) => inside(rect(E, joinE(-7) - 3, 40, -14, .8), x, z) || inside(rect(W, -33.4, 1.5, -14, .8), x, z) || Math.hypot(x - ROSES[0], z - ROSES[1]) < 3.2 || inside(rect(W, -34, 0, -14, .8), x, z);
// (the model's own building goes by its middle, which none of these has in it)
export const clearings = [...clear(rect(E, -4, 41.4, -13.6, 5.5)), ...clear(rect(W, -33.6, 4, -13.6, 7)), ...clear([[-724, -1073.8], [-715, -1073.8], [-714.6, -1064], [-724, -1064]]), ...clear([[-690, -1085], [-687, -1085], [-679.5, -1073], [-681.5, -1067.6], [-683.4, -1067.6]])];

const CREAM = "#ded8bb", MAUVE = "#777888", INK = "#26356b";
export const art = {
  // a bay of the fence: cream pickets between grey posts, the tops dipping between the shrubs, each with a point; what's between them is open
  bay: [2.05, 1.72, 78, (g, w, h) => { const n = 17, top = k => h * (.03 + .1 * Math.sin(Math.PI * Math.min(1, k * 1.25) * .9) ** 2), foot = k => h * (.955 - .03 * Math.sin(k * Math.PI)); g.fillStyle = MAUVE; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 12; i++) g.lineTo(w * i / 12, foot(i / 12) - 3); g.lineTo(w, h); g.fill();
    for (const y of [.3, .72]) { g.fillStyle = "#b9b397"; g.fillRect(0, h * y, w, h * .045); } for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = w * k, post = i % 5 === 1, s = w / n * .4, y = top(k) + h * .075; g.fillStyle = post ? MAUVE : i % 3 ? CREAM : "#d3cdb0"; g.fillRect(x - s, y, s * 2, foot(k) - y); g.fillStyle = MAUVE; g.beginPath(); g.moveTo(x - s, y + 2); g.lineTo(x - s * 1.05, y - h * .03); g.lineTo(x, y - h * .085); g.lineTo(x + s * 1.05, y - h * .03); g.lineTo(x + s, y + 2); g.fill(); } }, true, 1],
  // a palm's leaf, from its stalk on the left to its tip on the right
  frond: [2.3, .84, 58, (g, w, h, { rnd }) => { g.lineCap = "round"; for (let i = 0; i < 27; i++) for (const s of [-1, 1]) { const k = .03 + i / 27 * .93, l = h * .5 * Math.min(1, .4 + k * 3) * (1 - k * k * .5) * (.8 + rnd() * .2), v = .7 + rnd() * .5; g.strokeStyle = `rgb(${[92, 116, 70].map(c => Math.floor(c * v)).join()})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(w * k, h / 2); g.lineTo(Math.min(w, w * k + l * .75), h / 2 + s * l * .95); g.stroke(); } g.strokeStyle = "#8a9560"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w * .97, h / 2); g.stroke(); }, true, 1],
  tall: [1.25, 2.56, 74, (g, w, h, { box, text }) => { box("#d9e4e6", 0, 0, w, h); box("#aebfc6", 0, h * .385, w, h * .012); const t = (s, y, z, wide = .8) => text(s, w / 2, h * y, h * z, w * wide, INK, { weight: 400, face: "Georgia, serif" }); g.fillStyle = "#2f55a8"; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(w / 2 + Math.sin(i * 1.0472) * h * .062, h * .115 + Math.cos(i * 1.0472) * h * .062); g.fill(); t("INVERLOCH", .24, .055); t("MOTEL", .315, .075, .7); ["Quality & Comfort", "Family Rooms", "BBQ Facilities", "Trailer Parking"].forEach((s, i) => t(s, .47 + i * .075, .042, .86)); g.strokeStyle = "#eef1ee"; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); }, false, 1],
  arrow: [1.15, .8, 80, (g, w, h, { box, text }) => { box("#dbe4e6", 0, 0, w, h); text("INVERLOCH", w / 2, h * .2, h * .22, w * .88, "#23262b", { face: "Georgia, serif" }); text("MOTEL", w / 2, h * .5, h * .3, w * .7, "#23262b", { face: "Georgia, serif" }); box("#b8343a", w * .2, h * .79, w * .52, h * .05); g.fillStyle = "#b8343a"; g.beginPath(); g.moveTo(w * .7, h * .73); g.lineTo(w * .82, h * .815); g.lineTo(w * .7, h * .9); g.fill(); }, false, 1],
  office: [.95, 1.25, 74, (g, w, h, { box, text }) => { box("#dfe4e4", 0, 0, w, h); text("Welcome to", w / 2, h * .12, h * .08, w * .8, "#8a93a0", { weight: 400 }); text("INVERLOCH", w / 2, h * .28, h * .11, w * .86, INK); text("MOTEL", w / 2, h * .48, h * .24, w * .9, "#23304f"); box(INK, w * .1, h * .68, w * .8, 2); }, false, 1],
  door: [.7, .3, 74, (g, w, h, { box, text }) => { box("#e6e9e8", 0, 0, w, h); text("OFFICE", w / 2, h * .5, h * .6, w * .86, "#23304f"); }, false, 1],
  away: [.8, 1.05, 74, (g, w, h, { box, text }) => { folding(g, w, h, box, text, 1); }, false, 1],
  back: [.8, 1.05, 74, (g, w, h, { box, text }) => { folding(g, w, h, box, text, -1); }, false, 1],
  servicing: [1.62, .56, 74, (g, w, h, { box, text }) => { box("#cfd6d4", 0, 0, w, h); g.fillStyle = "#38425a"; g.beginPath(); g.moveTo(0, h * .46); g.quadraticCurveTo(w * .5, h * .54, w, h * .36); g.lineTo(w, h); g.lineTo(0, h); g.fill(); text("servicing", w * .95, h * .58, h * .2, w * .5, "#d2a83a", { align: "right" }); text("Inverloch", w * .95, h * .82, h * .27, w * .6, "#e6e9e8", { align: "right" }); }, false, 1],
  // (plain discs and words, not the clubs' badges)
  clubs: [1.62, .95, 74, (g, w, h, { box, text }) => { const disc = (x, y, r, a, b, t, c) => { g.fillStyle = a; g.beginPath(); g.arc(w * x, h * y, h * r, 0, 6.3); g.fill(); g.fillStyle = b; g.beginPath(); g.arc(w * x, h * y, h * r * .8, 0, 6.3); g.fill(); text(t, w * x, h * y, h * .075, h * r * 1.4, c); }, tile = (x, y, a, t, c) => { box(a, w * x - h * .15, h * y - h * .19, h * .3, h * .38); t.split("|").forEach((s, i, L) => text(s, w * x, h * (y + (i - (L.length - 1) / 2) * .11), h * .095, h * .27, c)); }; box("#9ba2a5", 0, h * .15, w, 5); box("#9ba2a5", 0, h * .36, w, 5); box("#9ba2a5", 0, h * .64, w, 5); box("#9ba2a5", 0, h * .86, w, 5);
    disc(.1, .26, .17, "#c79c33", "#e0dfd3", "ROTARY", "#33478a"); disc(.3, .28, .16, "#4a6ea8", "#6f8fc0", "VIEW", "#e8ebee"); disc(.5, .26, .18, "#c79c33", "#33478a", "LIONS", "#e0c25a"); tile(.71, .26, "#dcdccd", "MEN'S|SHED", "#4b4a40"); tile(.9, .26, "#dd8a5c", "SES", "#33478a"); disc(.11, .75, .18, "#4a7a68", "#d5d8c8", "CWA", "#2f6152"); disc(.33, .75, .17, "#d9dcd8", "#e3e5e1", "", "#333"); tile(.55, .75, "#dfe3e6", "GUIDES", "#3f73a8"); disc(.76, .74, .13, "#d5dadb", "#3f73a8", "", "#fff"); }, true, 1],
  market: [.9, 1.15, 66, (g, w, h, { box, text }) => { box("#dfe2e2", 0, 0, w, h); box("#c23b40", w * .04, h * .05, w * .92, h * .3); text("MARKET", w / 2, h * .2, h * .2, w * .84, "#eceeee"); text("INVERLOCH HUB", w / 2, h * .45, h * .085, w * .84, "#33363b"); text("Saturday January 3", w / 2, h * .57, h * .075, w * .84, "#33363b", { weight: 400 }); text("Rotary", w / 2, h * .76, h * .1, w * .5, "#33478a"); }, false, 1],
  garden: [1.1, .62, 74, (g, w, h, { box, text }) => { box("#37475a", 0, 0, w, h); text("ROTARY", w / 2, h * .62, h * .15, w * .84, "#1e2833"); text("GARDENS", w / 2, h * .82, h * .15, w * .84, "#1e2833"); }, false, 1],
};
function folding(g, w, h, box, text, way) { box("#dde1e2", 0, 0, w, h); text("INVERLOCH", w / 2, h * .09, h * .08, w * .7, INK); text("MOTEL", w / 2, h * .25, h * .2, w * .88, INK); text("NO", w / 2, h * .43, h * .13, w * .5, "#b8343a"); text("VACANCY", w / 2, h * .57, h * .13, w * .84, "#b8343a"); box("#b8343a", w * .04, h * .68, w * .92, h * .19); g.save(); g.translate(w / 2, 0); g.scale(way, 1); g.fillStyle = "#e8eaea"; g.fillRect(-w * .3, h * .755, w * .44, h * .045); g.beginPath(); g.moveTo(w * .1, h * .71); g.lineTo(w * .34, h * .777); g.lineTo(w * .1, h * .845); g.fill(); g.restore(); box("#9aa1ab", w * .3, h * .92, w * .4, h * .03); }

export function build(K) {
  const { rgb, ground, small, solid, rnd } = K, WHITE = 0xb9bcbd, DARK = 0x3e444c, FRAMES = 0x23272b, POST = 0x747583, GAL = 0x9aa2a6;
  const G = ground(...E(15, 0)), top = b => 3.66 - .2 * (EAVE - b) / 10, X = (F, a, b, h) => { const [x, z] = F(a, b); return [x, G + h, z]; }, lo = -1.1, land = p => ground(...p), under = b => top(b) - .43;

  // a strip of even width with its joins cut to meet, so there are no notches on the outside of a bend
  const ribbon = (kind, P, wide, h) => { const side = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (wide instanceof Function ? wide(i) : wide) / 2, n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; return [[p[0] + n[0], p[1] + n[1]], [p[0] - n[0], p[1] - n[1]]]; }); for (let i = 0; i + 1 < P.length; i++) K.lay(kind, [side[i][0], side[i + 1][0], side[i + 1][1], side[i][1]], h); };
  // ==== the ground: the paths, the drive, the beds and the bark along the fence
  ribbon("asphalt", smooth(DRIVE, 3), i => i < 12 ? 5.2 : 4, .22);
  K.lay("lawn", rect(E, joinE(-1.6), 42, -3.05, -.2), .02); K.lay("lawn", [J(-.2), W(-26.2, -.2), W(-26.2, -3.05), J(-3.05)], .02);
  K.lay("bark", rect(E, joinE(.2) + .3, 42, -.15, .5), .02); K.lay("bark", [J(.55), W(-24.2, .55), W(-24.2, -.15), J(-.15)], .02);
  const walk = (pts, w) => ribbon("concrete", smooth(pts, small ? 3 : 5), w, .045); walk(PATHS.crossing, 2.2); walk(PATHS.roses, 1.7); walk(PATHS.front, 1.75);
  { const P = smooth(PATHS.front, 5); let run = 0; for (let i = 0; i + 1 < P.length; i++) { const Q = line(P[i], P[i + 1]); for (let u = 1.6 - run % 1.6; u < Q.L; u += 1.6) K.mark([Q.at(u, -.85), Q.at(u, .85)], .02, 0x6f6c64, .06); run += Q.L; } }

  // ==== the building: two legs of white block under one dark-edged roof
  const wall = (F, a0, a1, list, key) => { const Q = K.on(F(a1, WALL), F(a0, WALL), G), t = under(WALL) + .02; Q.wall("plain", WHITE, [[0, lo], [Q.L, lo], [Q.L, t], [0, t]], list.map(([p, q, foot = .5]) => ({ at: [a1 - q, a1 - p, foot, 2.62], d: .1, jamb: FRAMES, glass: { bar: FRAMES, w: .07, cols: q - p > 1.4 ? [.33, .67] : [.5], hex: 0x66737b, low: 0x20262b } }))); return Q; };
  wall(E, joinE(WALL), ENDS[0], DOORS.E); const front = wall(W, ENDS[1], joinW(WALL), DOORS.W);
  { const t = under(WALL) + .02, b = under(BACK) + .02, side = (p, q, l, r, opens = []) => K.on(p, q, G).wall("plain", WHITE, [[0, lo], [Math.hypot(q[0] - p[0], q[1] - p[1]), lo], [Math.hypot(q[0] - p[0], q[1] - p[1]), r], [0, l]], opens), win = (p, q) => ({ at: [p, q, 1.45, 2.55], d: .1, jamb: FRAMES, sill: 0xa5a8a9, glass: { bar: FRAMES, w: .06, cols: [.5], hex: 0x7b898f, low: 0x2a3136 } });
    side(E(ENDS[0], BACK), E(ENDS[0], WALL), b, t); side(W(ENDS[1], WALL), W(ENDS[1], BACK), t, b, [win(1.75, 2.45), win(5.2, 7.4)]); side(J(BACK), E(ENDS[0], BACK), b, b); side(W(ENDS[1], BACK), J(BACK), b, b);
    // the roof
    const slab = (F, a, j, order) => { const p = [X(F, j(EAVE), EAVE, top(EAVE)), X(F, a, EAVE, top(EAVE)), X(F, a, BACK - .5, top(BACK - .5)), X(F, j(BACK - .5), BACK - .5, top(BACK - .5))]; K.plate(order ? p : [p[1], p[0], p[3], p[2]], 0x8d9497, { eave: [F(0, 1)[0] - O[0], F(0, 1)[1] - O[1]], t: .43, edge: DARK, under: 0xa9a9a4, skip: [order ? 3 : 1] }); };
    slab(E, ENDS[0] + .6, joinE, true); slab(W, ENDS[1] - .6, joinW, false);
    // a lower piece on the east end, back from the street behind the trees
    const L = [E(ENDS[0] + .02, -6), E(35.8, -6), E(35.8, -12), E(ENDS[0] + .02, -12)]; for (const [p, q] of [[1, 0], [2, 1], [3, 2]]) K.on(L[p], L[q], G).skin("plain", 0xa3a6a7, [[0, lo], [K.on(L[p], L[q]).L, lo], [K.on(L[p], L[q]).L, 2.6], [0, 2.6]]); K.plate([[30.55, -5.6], [36.2, -5.6], [36.2, -12.4], [30.55, -12.4]].map(([a, c]) => X(E, a, c, 2.86)), 0x8d9497, { eave: [.3355, -.942], t: .24, edge: DARK, skip: [3] });
    K.wallIn(rect(E, joinE(WALL) - 1.4, 35.8, BACK, WALL)); K.wallIn(rect(W, ENDS[1], joinW(WALL) + 1.4, BACK, WALL)); }
  // the office end: the pier on the corner with its diamond window, the signs, the garden bed and the posts by the drive
  { const p = W(ENDS[1] + .35, WALL - .35), ax = [Math.cos(13.6 * Math.PI / 180), -Math.sin(13.6 * Math.PI / 180)]; K.box(p, ax, 1.5, under(-4.1) - lo - .02, 1.7, G + lo, 0xc6c9ca); const F = K.on(W(ENDS[1] - .4, WALL + .5), W(ENDS[1] - .4, WALL - 1.2), G), d = (r, hex, o) => F.skin("plain", hex, [[.85, 2.05 - r], [.85 + r * .8, 2.05], [.85, 2.05 + r], [.85 - r * .8, 2.05]], [], { o }); d(.46, 0x5b6167, .02); d(.38, 0x2d3439, .04);
    const S = K.on(W(ENDS[1], WALL), W(ENDS[1], BACK), G); S.pic("door", 3.35, 4.05, 2.1, 2.4, .03); front.pic("office", joinW(WALL) + 30.25, joinW(WALL) + 31.2, 1.35, 2.6, .04);
    const bed = [W(-24.6, -1.5), W(-31.6, -1.5), W(-31.6, WALL), W(-24.6, WALL)]; K.lay("bed", bed, .02); const q = [W(-26.2, -1.5), W(-31.6, -1.5), W(-31.6, WALL + .55)]; K.edge(q, .2, .3, 0x8f5a48);
    for (let i = 0; i < 7; i++) K.tussock(...W(-27 - i * .68, -2.1 - (i % 2) * .7), .5, .62, [0x6b7a42, 0x7e8a4c, 0x8c8655], small ? 14 : 24);
    for (const [a, b] of [[-33.9, -5.4], [-33.9, -9.8]]) { const [x, z] = W(a, b); K.bollard(x, z, .95, .08, 0x4b525c); }
    // the grey sheet fence from the pickets back to a cane screen
    const y = p => land(p) - G, A = W(-26.4, -.1), B = W(-26.4, -2.9), H = Math.max(y(A), y(B)); for (const [m, n, o] of [[A, B, .03], [B, A, .03]]) K.on(m, n, G).skin("rib", 0x474d54, [[0, H - .4], [2.8, H - .4], [2.8, H + 1.55], [0, H + 1.55]], [], { o }); K.wallIn(four(line(A, B), 0, 2.8, -.08, .08)); }

  // ==== in front of the rooms: a dark rail, and screens between them, dark or cane
  { const rail = (F, a0, a1) => { const n = Math.round((a1 - a0) / 4.8); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, [x, z] = F(a, -2.72); K.box([x, z], [1, 0], .07, 1.76 - lo, .07, G + lo, FRAMES); } for (const h of [1.72, 1.2]) K.beam(X(F, a0, -2.72, h), X(F, a1, -2.72, h), .03, FRAMES); }; rail(E, joinE(-2.72), 30); rail(W, -24.2, joinW(-2.72));
    for (const [F, list] of [[E, [29.8, 24.1, 20.2, 16.65, 13.75, 10.45, 7.3, 4.7]], [W, [-4.8, -11.4, -17.4, -24]]]) list.forEach((a, i) => { const Q = K.on(F(a, WALL + .02), F(a, -2.85), G), hex = i % 3 ? 0x33383d : 0x7d5c40; Q.box(0, Q.L, -.03, .03, lo, 2.2, hex); });
  }

  // ==== the fence: a picture of a bay between each two shrubs, with real posts at its ends, and the clipped shrubs themselves
  { const bay = (F, a1, a0, name = "bay") => { const p = F(a1, 0), q = F(a0, 0), y0 = land(p) - .02, y1 = land(q) - .02; K.pic(name, [p[0], y0, p[1]], [q[0], y1, q[1]], [q[0], y1 + 1.7, q[1]], [p[0], y0 + 1.7, p[1]]); for (const a of [a1 - .06, a0 + .06]) { const [x, z] = F(a, -.07); K.box([x, z], [1, 0], .08, 1.72, .08, ground(x, z) - .1, POST); } };
    for (const [F, list] of SHRUBS) { list.forEach((a, i) => { const [x, z] = F(a, .12), g = ground(x, z), tall = F === W ? 2.45 : 2.3, hex = [0x5d7044, 0x66794b, 0x586b41][i % 3], n = small ? 7 : 8; K.leaves(x, g + .45, z, .98, 1.72, hex, { n, rough: .05 }); K.leaves(x, g + tall - 1.13, z, .97, 1.13, hex, { n, rough: .05 }); K.wallIn(four(line(F(a - .9, .12), F(a + .9, .12)), 0, 1.8, -.8, .8)); if (i + 1 < list.length) bay(F, a - .82, list[i + 1] + .82); }); }
    bay(E, 41.7, 39.04 + .82); bay(W, -23.36, -25.4);
    K.wallIn(rect(E, 0, 41.7, -.12, .06)); K.wallIn(rect(W, -26.4, 0, -.12, .06)); }

  // ==== the palms: a trunk, and leaves that go up, out and over
  { const N = small ? 7 : 11; for (const [F, list] of PALMS) for (const [a, b] of list) { const [x, z] = F(a, b), g = ground(x, z), h = 5.3 + rnd() * 1.3; K.pole(x, z, g - .1, g + h, .17, 0x8f8779); if (!small) K.pole(x, z, g + h - 1.1, g + h + .15, .22, 0x7b8060); K.plant(x, z, .2); const a0 = rnd() * 6.28;
      for (let i = 0; i < N; i++) { const t = a0 + i / N * 6.283 + rnd() * .3, up = i % 3 === 0 ? 1.45 : i % 3 === 1 ? .9 : .4, c = Math.cos(t), s = Math.sin(t), out = 2 + rnd() * .5, w = .44, side = i % 2 ? 1 : -1, P = (d, y, e) => [x + c * d - s * w * .55 * e, g + h + .02 * i + y + e * side * w * (.55 + i * .03), z + s * d + c * w * .55 * e], k = .5 + rnd() * .18, m = [out * .5, up], q = [out, up - 1.05 + (i % 3 === 2 ? -.5 : 0)];
        K.piece("frond", [P(.05, 0, -1), P(m[0], m[1], -1), P(m[0], m[1], 1), P(.05, 0, 1)], 0, .48, 0, 1, k); K.piece("frond", [P(m[0], m[1], -1), P(q[0], q[1], -1), P(q[0], q[1], 1), P(m[0], m[1], 1)], .48, 1, 0, 1, k * .9); } } }

  // ==== the signs: the tall one at the bend, side on to the road, the arrow on the fence, the board by the drive; the pole
  { const [a, b0, b1] = SIGN, p = W(a, b0), q = W(a, b1), g = land(p), F = K.on(p, q, g), B = K.on(q, p, g); F.box(0, F.L, -.07, .07, 2.12, 4.7, 0xd9dddc); F.pic("tall", 0, F.L, 2.13, 4.69, .085); B.pic("tall", 0, F.L, 2.13, 4.69, .085); for (const [x, z] of [p, q]) K.box([x, z], [1, 0], .11, 4.75, .11, g - .2, 0xd9dddc); K.post(...p, .12); for (let i = 0; i < 5; i++) K.lump(p[0] + Math.cos(i * 1.3) * .36, g + .08, p[1] + Math.sin(i * 1.3) * .36, .2, .16, .2, 0x4c4845);
    const c = E(30.2, .07), d = E(29.05, .07), A = K.on(c, d, Math.max(land(c), land(d))); A.box(0, A.L, -.02, .02, .5, 1.3, 0xc9d2d4); A.pic("arrow", 0, A.L, .5, 1.3, .035);
    { const x = -806, z = -1079.4, y = ground(x, z), u = [Math.cos(.75), Math.sin(.75)], M = K.on([x - u[0] * .4, z - u[1] * .4], [x + u[0] * .4, z + u[1] * .4], y), N = K.on([x + u[0] * .4, z + u[1] * .4], [x - u[0] * .4, z - u[1] * .4], y); for (const [f, name] of [[M, "away"], [N, "back"]]) { K.pic(name, f.X(0, .28, .06), f.X(.8, .28, .06), f.X(.8, .03, 1.1), f.X(0, .03, 1.1)); K.quad(solid, f.X(0, .255, .02), f.X(.8, .255, .02), f.X(.8, 0, 1.1), f.X(0, 0, 1.1), rgb(0x2b2d2f)); } K.post(x, z, .4); }
    const [x, z] = W(...POLE), y = ground(x, z); K.pole(x, z, y - .2, y + 9.6, .2, 0x918d83); K.post(x, z, .24); for (const [h, l] of [[9.3, 1.25], [8.3, .95]]) { const m = W(POLE[0] - l, POLE[1]), n = W(POLE[0] + l, POLE[1]); K.beam([m[0], y + h, m[1]], [n[0], y + h, n[1]], .05, 0x7a766d); }
    for (const [u, o, hex] of [[1.5, 4.55, 0xc9a640], [.9, 4.4, 0xb4483c]]) { const [px, pz] = W(u, o), r = ground(px, pz); K.box([px, pz], [1, 0], .12, .95, .12, r - .1, 0x4e4740); K.box([px, pz], [1, 0], .135, .09, .135, r + .66, hex); K.post(px, pz, .1); } }

  // ==== the round rose garden on the corner, and the long one over the street with the clubs' frame and the market board
  { const kerb = 0x55595e, flower = (x, z, r, h, n, reds) => { const g = ground(x, z); for (let i = 0; i < n; i++) { const t = rnd() * 6.283, e = .1 + rnd() * .85, d = r * 1.02 * Math.sqrt(1 - e * e * .72), p = [x + Math.cos(t) * d, g + h * (.32 + e * .7), z + Math.sin(t) * d], s = .035 + rnd() * .035, c = -Math.sin(t) * s, k = Math.cos(t) * s; K.quad(solid, [p[0], p[1] - s * 1.3, p[2]], [p[0] + c * 1.3, p[1], p[2] + k * 1.3], [p[0], p[1] + s * 1.3, p[2]], [p[0] - c * 1.3, p[1], p[2] - k * 1.3], rgb(rnd() < reds ? 0xc23a34 : 0xe2cf62)); } };
    const [cx, cz, R] = ROSES, ring = r => Array.from({ length: small ? 12 : 18 }, (_, i) => { const t = i / (small ? 12 : 18) * 6.2832; return [cx + Math.cos(t) * r, cz + Math.sin(t) * r]; }), round = ring(R); K.lay("bark", round, .03); K.edge([...round, round[0]], .11, .11, kerb);
    for (const [r, n] of [[0, 1], [.95, 5], [1.75, 9]]) for (let i = 0; i < n; i++) { const t = i / n * 6.283 + r, x = cx + Math.cos(t) * r, z = cz + Math.sin(t) * r, h = 1.15 - r * .1 + rnd() * .15; K.bush(x, z, .74, h, [0x4f6639, 0x5a7040, 0x486034][i % 3], 3); flower(x, z, .62, h, small ? 6 : 15, .82); } K.wallIn(ring(2.2));
    const L = smooth(BED, 4), side = s => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = .45 + .55 * Math.sin(Math.PI * (i + 1.2) / (L.length + 1.4)); return [p[0] - (b[1] - a[1]) / l * w * s, p[1] + (b[0] - a[0]) / l * w * s]; }), rim = [...side(1), ...side(-1).reverse()]; for (let i = 0; i + 1 < L.length; i++) K.lay("bark", [side(1)[i], side(1)[i + 1], side(-1)[i + 1], side(-1)[i]], .03); K.edge([...rim, rim[0]], .11, .11, kerb);
    for (let i = 1; i < L.length; i += 2) { const [x, z] = L[i], h = .85 + rnd() * .35; K.bush(x, z, .55, h, [0x4f6639, 0x5a7040][i % 2], 3); flower(x, z, .55, h, small ? 7 : 16, .6); K.plant(x, z, .45); }
    // the garden's sign, over the roses to the street
    const u = [.571, .821], c = [cx - 1.95, cz + 1.36], S = K.on([c[0] + u[0] * .55, c[1] + u[1] * .55], [c[0] - u[0] * .55, c[1] - u[1] * .55], ground(...c)); S.box(0, 1.1, -.03, .03, .62, 1.24, 0x37475a); S.pic("garden", 0, 1.1, .62, 1.24, .045); for (const v of [-.06, 1.1]) S.box(v, v + .06, -.045, .045, -.2, 1.34, 0x2e3c4d);
    // the frame: two galvanised posts, the town's board over the clubs' badges
    { const [p, q] = FRAME, g = Math.min(land(p), land(q)), F = K.on(p, q, g); for (const v of [0, F.L]) F.box(v - .055, v + .055, -.055, .055, -.3, 3.25, GAL); const m = (F.L - 1.62) / 2; F.box(.06, F.L - .06, -.03, .03, 2.62, 3.18, 0xa7afaf); F.pic("servicing", Math.max(.07, m), Math.min(F.L - .07, F.L - m), 2.62, 3.18, .045); F.pic("clubs", .08, F.L - .08, 1.5, 2.45, .02); { const B = K.on(q, p, g), w = F.L - .16; for (const [x, y, r, sq] of [[.1, .26, .17], [.3, .28, .16], [.5, .26, .18], [.71, .26, .19, 1], [.9, .26, .19, 1], [.11, .75, .18], [.33, .75, .17], [.55, .75, .19, 1], [.76, .74, .13]]) { const u = F.L - .08 - x * w, v = 2.45 - y * .95, R = r * .95 + .004; B.skin("plain", 0x8d9396, Array.from({ length: sq ? 4 : 8 }, (_, i) => { const t = (i + .5) / (sq ? 4 : 8) * 6.2832; return [u + Math.cos(t) * R * (sq ? 1.15 : 1.08), v + Math.sin(t) * R * (sq ? 1.4 : 1.08)]; }), [], { o: .0 }); } } for (const [x, z] of [p, q]) { K.post(x, z, .1); } }
    { const [p, q] = MARKET, g = Math.min(land(p), land(q)), F = K.on(p, q, g); F.pic("market", 0, F.L, .5, 1.62, .04); F.box(0, F.L, -.02, .02, .5, 1.62, 0xb9c0c4); for (const v of [-.05, F.L]) F.box(v, v + .05, -.03, .03, -.2, 1.68, 0xd9dddc); K.wallIn(four(F, 0, F.L, -.08, .08)); } }

  // ==== trees: the two dense ones by the drive, a small new one on the lawn
  for (const [a, b, h] of [[-26.9, .35, 6], [-28.4, .7, 5.6]]) K.tree(...W(a, b), h, 2.3, { bark: 0x5f5248, leaf: [0x4d6a35, 0x587640, 0x45602f], trunks: 1, clumps: small ? 6 : 10, from: .36, fat: 1.25, sprays: small ? 0 : 1 });
  K.tree(...E(22.6, 5.6), 2, .5, { bark: 0x7a6a58, leaf: [0x8a7a4a, 0x7f8450], trunks: 1, clumps: 5, from: .35, r: .05 });
}
