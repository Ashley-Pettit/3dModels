// Across the road from Mitre 10, where Cashin Street comes up to the highway: the grass between the two roads with its young trees, two old gums, street lights, picnic tables and bus shelter, and over the
// highway the signs that face you as you come up Cashin Street, with the big gums behind them. From photos 6 to 9 of the 35 Rod took round Mitre 10 on 26 December 2026 (none of them in here) and the state's
// aerial photo. The town had a row of round made-up trees along the far side of the highway, and one more on the grass.
//
// Where things are is off the aerial, which shows each one's shadow. Lines of sight in the photos agree with it to about a metre, once each is turned till the street light and the street's name are in the right
// place (his phone's compass was 23 to 32 degrees out here). How high things are is off the photos.
//
// The real corner opens out wider than the town's, with a concrete island in it. That isn't here, as the town's cars would drive through it, and the kerb follows the town's road.
// Guesses: which tree stands where behind the front of the bush, and the tables and the seat in the shelter (seen only from above, and side on).
// Left out: the winery's name on the brown sign, and the other signs along the highway.
import { inside, line, clear } from "./inverloch-kit.mjs?v=14";
import { scrub, beside, HUES } from "./inverloch-scrub.mjs?v=3";

// ---- the edge of the town's roads round the grass, walked with the grass on your right: from the parking bays round the corner and up Cashin Street, then along the service road back to the bays from the east
export const CORNER = [[-1097.6, -1006.55], [-1100.3, -1005.93], [-1102.95, -1005.35], [-1104.41, -1005.35], [-1105.83, -1005.67], [-1107.15, -1006.3], [-1108.29, -1007.21], [-1109.2, -1008.35], [-1109.83, -1009.66], [-1110.16, -1011.09], [-1110.17, -1012.38], [-1110.01, -1013.86], [-1109.29, -1020.1], [-1108.45, -1027.5], [-1107.75, -1033.7]];
const edgeZ = x => -1005.136 - .2316 * (x + 1103.7);
export const EAST = [-1000.5, -1009, -1018, -1027, -1035, -1042.4, -1048, -1053.7, -1054.6].map(x => [x, edgeZ(x)]);
// ---- the lights: where, which way the arm goes, how high the pole is. Two on the grass, two over the highway
export const LAMPS = [[-1106.1, -1020.1, -.86, -.51, 9.5], [-1079.6, -1031.9, 0, -1, 12.4], [-1117.6, -1053, -.8, .6, 10.5], [-1044.6, -1054.6, .7, .71, 11]];
// the street's name: its post, and the end of the blade
export const NAME = [[-1106.7, -1010.3], [-1105.67, -1009.92]];
// the young trees on the grass: [x, z, how high, how wide, what colour, 1 if it still has its stakes]. Then the two old gums, and three middling trees further along
export const YOUNG = [[-1095.6, -1019.2, 3.3, 3.1, "new"], [-1093, -1023.4, 3.1, 2.5, "salt", 1], [-1087.9, -1019.7, 2.1, 1.35, "leaf"], [-1085.9, -1025.9, 2.6, 1.7, "olive", 1], [-1081.1, -1021.3, 2.4, 1.5, "fresh"], [-1078, -1027, 2.3, 1.25, "new", 1], [-1074.1, -1022.6, 2.2, 1.3, "new"], [-1071.3, -1027.6, 2.4, 1.6, "fresh", 1], [-1066.3, -1024.8, 3.5, 2.2, "dark"], [-1029.8, -1026.6, 2.7, 1.8, "olive", 1], [-1022.3, -1028.6, 2.7, 1.7, "fresh", 1]];
export const OLD = [[-1060.4, -1026.7, 8.8], [-1035.4, -1025.8, 12.4]], MORE = [[-1015.2, -1031.2, 5.4], [-1011.4, -1032, 4.8], [-1001.6, -1034.4, 6]];
// the picnic tables' slabs (the tables are along them), the fire danger sign, and the shelter's back, west end first
export const SLABS = [[[-1058.3, -1025.6], [-1055.3, -1025.4], [-1054.4, -1022.2], [-1057.3, -1021.6]], [[-1052.5, -1027], [-1049.5, -1027.6], [-1048.5, -1023.8], [-1051.5, -1023]]];
export const FIRE = [[-1044.83, -1029.11], [-1044.38, -1027.69]], BUS = [[-1046.76, -1022.9], [-1043.55, -1023.64]];
// ---- over the highway: the green sign (its west end first), and the winery's beside it
export const WAY = [[-1112.84, -1055.9], [-1108.96, -1055.3]], WINERY = [[-1108.9, -1055.2], [-1108.18, -1055.1]];
// the big gums: [x, z, how high, how wide each way, what colour, how far up the leaves start]. The first ones are the front of the bush, as the photos have it. The last two are by the cemetery's gate
export const FRONT = [[-1114.6, -1057.6, 6.8, 2.4, "fresh", .35], [-1106.4, -1060.6, 10.6, 4.2, "dark"], [-1101.6, -1060, 12.2, 4.3, "tea"], [-1096.9, -1058.6, 13, 4.7, "fresh", .42], [-1091.4, -1059, 12.6, 4.2, "tea"], [-1086.6, -1060, 13.8, 4.1, "fresh"], [-1082.6, -1064.4, 12.2, 3.8, "dark"], [-1071.4, -1057.8, 10.4, 3.9, "fresh"], [-1057.2, -1058.6, 13.2, 5.2, "tea", .42], [-1049, -1061.4, 12.4, 4.7, "tea"], [-1014.5, -1062, 11.5, 4.6, "salt", .5], [-1021.5, -1075, 6.4, 3.6, "dark", .15]];
export const BEHIND = [[-1110.8, -1067, 9.6, 3.9, "tea"], [-1096, -1068, 13.4, 5.2, "tea"], [-1103.4, -1071.4, 12, 5, "fresh"], [-1088, -1070.8, 13, 5, "tea"], [-1111.6, -1076, 10.5, 4.4, "tea"], [-1080.4, -1073.4, 11.4, 4.4, "tea"], [-1103, -1081.6, 11, 4.8, "dark"], [-1094.6, -1079.8, 11.6, 4.6, "fresh"], [-1111.4, -1087, 10.4, 4.4, "tea"], [-1104.6, -1093.4, 10, 4.4, "fresh"], [-1105.4, -1105, 9.4, 4, "tea"], [-1065.4, -1064, 10.8, 4, "dark"], [-1062, -1071, 10.6, 4.2, "tea"], [-1052.6, -1070.6, 12.4, 5, "fresh"], [-1046.4, -1071, 9.8, 3.8, "dark"], [-1072.6, -1071, 9.6, 4, "tea"], [-1053.6, -1079.8, 9.2, 4, "tea"]];
// the bushes at their feet, each stretch walked with the bush on your left: down the paddock's side, along the highway to the big trunk and on past it, then the second lot. And what's on the ground under it all
export const SCRUB = [[[-1111.5, -1100], [-1116, -1090], [-1116.6, -1076], [-1115.4, -1064.6], [-1111, -1059.6], [-1106, -1057.4], [-1100.6, -1056.8]], [[-1093.4, -1056.6], [-1087, -1056.8], [-1082.4, -1059.4], [-1079.6, -1064]], [[-1076.4, -1062.4], [-1075.4, -1056.4], [-1070, -1055], [-1064.4, -1057.6]], [[-1053.6, -1057], [-1047.6, -1057.2], [-1043.4, -1062], [-1042.2, -1070], [-1043, -1077]]];
export const DRY = [[-1118.6, -1110], [-1118.6, -1053.6], [-1096, -1052.4], [-1064, -1052.2], [-1041.4, -1054], [-1041, -1079.4], [-1058, -1084.4], [-1088, -1085], [-1098, -1110]], LITTER = [[-1116.2, -1108], [-1115.6, -1062], [-1108, -1057.6], [-1085, -1056.6], [-1064, -1056.8], [-1046, -1058], [-1043.4, -1076.6], [-1057.6, -1081.4], [-1086, -1081.6], [-1100, -1108]];
// the paddock's fence, from the bush out west
export const FENCE = [[-1118.8, -1071.6], [-1172, -1073.8]];

// (two more colours for the leaves: new growth, and the light old gum)
const HUE = { ...HUES, new: [.74, .94, .42], pale: [.74, .84, .5] };
const GRASS = [[-1107.4, -1035.2], [-1109.6, -1012.6], [-1104, -1006.8], [-1000, -1031], [-1000, -1036.4]];
export const clearings = [...clear(GRASS), ...clear([[-1119, -1052], [-1119, -1108], [-1097, -1108], [-1041, -1084], [-1041, -1052]])];
export const gone = () => false;
export const noPeople = (x, z) => x < -999 && x > -1120 && (inside(GRASS, x, z) || inside(DRY, x, z));

export const art = {
  way: [3.93, .54, 100, (g, w, h, { text }) => { const P = [[0, .5], [.055, 0], [.945, 0], [1, .5], [.945, 1], [.055, 1]], shape = k => { g.beginPath(); for (const [x, y] of P) g.lineTo(w / 2 + (x - .5) * (w - k), h / 2 + (y - .5) * (h - k)); g.closePath(); }; g.fillStyle = "#e9eeeb"; shape(0); g.fill(); g.fillStyle = "#17694a"; shape(5); g.fill();
    g.strokeStyle = "#e9eeeb"; g.lineWidth = h * .13; g.lineJoin = "miter"; for (const s of [-1, 1]) { g.beginPath(); for (const [x, y] of [[.42, .2], [.455, .5], [.42, .8]]) g.lineTo(w / 2 + s * x * w, y * h); g.stroke(); }
    for (const [t, x, y] of [["Wonthaggi", .265, .3], ["Melbourne", .265, .72], ["Morwell", .72, .3], ["Leongatha", .72, .72]]) text(t, w * x, h * y, h * .36, w * .27, "#eef2ef", { weight: 600 }); text("B460", w * .495, h * .52, h * .42, w * .15, "#f0bf3a", { weight: 700 }); }, true, 1],
  arrows: [3.2, .3, 70, (g, w, h, { box }) => { box("#24211f", 0, 0, w, h); g.strokeStyle = "#e8eae6"; g.lineWidth = h * .42; g.lineJoin = "miter"; for (const s of [-1, 1]) for (const k of [.11, .26, .41]) { g.beginPath(); for (const [d, y] of [[-.03, -.2], [.03, .5], [-.03, 1.2]]) g.lineTo(w / 2 + s * (k + d) * w, y * h); g.stroke(); } }, false, 1],
  winery: [.72, .38, 90, (g, w, h, { box, text }) => { box("#e9e4dc", 0, 0, w, h); box("#6a3427", 2, 2, w - 4, h - 4); g.strokeStyle = "#f1ede6"; g.lineWidth = h * .1; g.beginPath(); for (const [x, y] of [[.2, .25], [.1, .5], [.2, .75]]) g.lineTo(x * w, y * h); g.stroke(); text("Winery", w * .58, h * .53, h * .42, w * .66, "#f3efe8", { weight: 600 }); }, false, 1],
  street: [1.1, .18, 160, (g, w, h, { box, text }) => { box("#c7d1d3", 0, 0, w, h); box("#dbe3e4", 2, 2, w - 4, h - 4); text("WONTHAGGI", w * .44, h * .53, h * .72, w * .74, "#2a5a66", { weight: 600 }); text("RD", w * .905, h * .4, h * .42, w * .11, "#2a5a66", { weight: 600 }); }, false, 1],
  fire: [1.5, 1.27, 90, (g, w, h, { box, text }) => { box("#8d9493", 0, 0, w, h); box("#dedcd2", 3, 3, w - 6, h - 6); text("FIRE DANGER RATING", w / 2, h * .1, h * .1, w * .86, "#3b3f40", { weight: 700 }); const R = w * .4, y = h * .72; ["#3f9a55", "#f0cf33", "#e78a2b", "#b5322b"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(w / 2, y); g.arc(w / 2, y, R, Math.PI * (1 + i / 4), Math.PI * (1 + (i + 1) / 4)); g.closePath(); g.fill(); });
    g.fillStyle = "#dedcd2"; g.beginPath(); g.arc(w / 2, y, R * .22, Math.PI, 0); g.fill(); g.strokeStyle = "#1f2324"; g.lineWidth = w * .022; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - R * .84, y - R * .36); g.stroke(); box("#3f9a55", w * .1, h * .79, w * .8, h * .13); text("MODERATE", w / 2, h * .86, h * .1, w * .7, "#f2f4ef", { weight: 700 }); }, false, 1],
};

export function build(K, T, m) {
  const { ground, small, solid, quad, rgb, box, limb, post, plant, lay } = K, G = scrub(K, { seed: 41 }), { span } = G, STEEL = 0xa7b0b5, up = ([x, z], y) => [x, ground(x, z) + y, z];
  const over = (x, z) => { const y = m?.roadSurfaceAt?.(x, z); return y == null ? null : Math.max(.12, Math.min(.36, y - ground(x, z))); };

  // ==== the kerb, as the town's own are (inverloch-kerbs.mjs): a strip of concrete on the road, 7 cm up, and the grass coming up to the back of it. The road's 16 to 24 cm over the land here
  // (round the corner itself the asphalt isn't the model's, so its height is worked out from each end)
  const kerb = (P, kind, level) => { const A = beside(P, -.32), B = beside(P, .2), F = beside(P, 1.35), H = beside(P, -.6).map(p => over(...p)), known = H.map((v, i) => v == null ? -1 : i).filter(i => i >= 0); if (!known.length) { known.push(0); H[0] = .2; }
    H.forEach((v, i) => { if (v != null) return; const a = known.filter(k => k < i).at(-1) ?? known[0], b = known.find(k => k > i) ?? a; H[i] = a === b ? H[a] : H[a] + (H[b] - H[a]) * (i - a) / (b - a); });
    // (one height all along a straight run. Round the corner it's eased from one road to the other, or there's a step at each joint)
    if (level) H.fill(H.reduce((t, v) => t + v, 0) / H.length); else for (let k = 0; k < 4; k++) H.splice(0, H.length, ...H.map((v, i) => (v * 2 + (H[i - 1] ?? v) + (H[i + 1] ?? v)) / 4));
    const side = rgb(0x8f8b80), top = rgb(0xa9a599); for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], j = i + 1, h = (H[i] + H[j]) / 2; lay(0x9c978b, [A[i], A[j], b, a], h - .021);
      quad(solid, up(a, H[i] - .1), up(b, H[j] - .1), up(b, H[j] + .07), up(a, H[i] + .07), side); quad(solid, up(a, H[i] + .07), up(b, H[j] + .07), up(B[j], H[j] + .07), up(B[i], H[i] + .07), top); K.bank(kind(i), B[i], B[j], 1.15, h + .02, [F[j], F[i]]); }
    for (const i of [0, P.length - 1]) quad(solid, up(P[i], -.02), up(B[i], -.02), up(B[i], H[i] + .07), up(P[i], H[i] + .07), side);
    // (how high you stand on it)
    K.floor([...P, ...[...F].reverse()], (x, z) => { let d = 9, h = .2; for (let i = 0; i + 1 < P.length; i++) { const Q = line(P[i], P[i + 1]), [u, o] = Q.from(x, z), e = Math.max(0, -u, u - Q.L), q = Math.hypot(e, o); if (q < d) { d = q; h = H[i] + (H[i + 1] - H[i]) * Math.max(0, Math.min(1, u / Q.L)); } } return ground(x, z) + (d < .2 ? h + .07 : Math.max(0, (h + .055) * (1 - (d - .2) / 1.15))); }); };
  kerb(CORNER, () => "lawn"); kerb(EAST, i => i >= 5 && i < 7 ? "concrete" : "lawn", true);
  // the lid of the drain on the corner
  { const Q = line([-1100.3, -1005.93], [-1098.9, -1006.25]), h = (over(-1099.6, -1005.5) ?? .22) + .055, P = (u, o, e) => { const p = Q.at(u, -o); return [p[0], ground(...p) + .045 + (h - .01) * (1 - (o - .2) / 1.15) + e, p[1]]; }, C = [[.02, .24], [1.42, .24], [1.42, 1.14], [.02, 1.14]];
    quad(solid, ...C.map(([u, o]) => P(u, o, .03)), rgb(0x8f9a86)); C.forEach(([u, o], k) => { const [v, q] = C[(k + 1) % 4]; quad(solid, P(u, o, -.05), P(v, q, -.05), P(v, q, .03), P(u, o, .03), rgb(0x868d80)); }); }

  // ==== the lights: a sleeve at the foot, the pole, the arm with a brace under it, and the lamp
  for (const [x, z, dx, dz, h] of LAMPS) { const g = ground(x, z), P = (o, y) => [x + dx * o, g + y, z + dz * o]; box([x, z], [dx, dz], .36, .12, .36, g - .06, 0x9b9c98); limb(P(0, .05), P(0, .95), .125, .12, STEEL); limb(P(0, .95), P(0, h), .1, .055, STEEL);
    limb(P(0, h - .1), P(1.5, h + .1), .034, .03, STEEL); limb(P(1.5, h + .1), P(2.75, h - .06), .03, .026, STEEL); limb(P(0, h - 1.1), P(.62, h - .3), .024, .022, STEEL); limb(P(.62, h - .3), P(1.4, h + .05), .022, .02, STEEL); box([x + dx * 3, z + dz * 3], [dx, dz], .74, .13, .28, g + h - .17, 0x7c868b); post(x, z, .2); }

  // ==== the street's name, on both sides of its blade
  { const [a, b] = NAME, g = ground(...a); limb([a[0], g - .3, a[1]], [a[0], g + 2.68, a[1]], .034, .034, 0x8f989b); K.board("street", a, b, 2.44, 2.62, { post: null, both: true, back: 0xaab3b5 }); post(...a, .08); }

  // a gum: a trunk or two, and its crown in bunches, the first ones low and out wide, the last on top. Each is a dark heart with leaves all round it. `wide`: from the trunk to the outside
  const gum = (x, z, h, wide, { hue = "tea", from = .36, n = small ? 5 : 7, trunks = 2, r = h * .017, bark = 0x7d7163, fine = !small, roof = 0 } = {}) => { const g = ground(x, z), a0 = span(0, 6.28), H = HUE[hue], heart = k => H.reduce((t, c, i) => t | Math.round(Math.min(1, c * [.42, .48, .36][i] * k) * 255) << 16 - i * 8, 0), low = R => ([p, q], y, k, w, t) => { const f = [Math.cos(t), Math.sin(t)], o = R * k, X = p + f[0] * o, Z = q + f[1] * o; G.card([X, Z], f, R * w, R * w * .76, y + g - ground(X, Z), "clump", H, span(.84, 1.08), -R * .2, 0); };
    for (let i = 0; i < trunks; i++) { const a = a0 + i * 6.28 / trunks + .4, d = wide * span(.2, .32), P = (o, y) => [x + Math.cos(a) * o, g + y, z + Math.sin(a) * o]; limb(P(r * .7, -.3), P(d * .5, h * from * .85), r, r * .74, bark); limb(P(d * .5, h * from * .85), P(d * 1.35, h * span(.66, .78)), r * .74, r * .3, bark, .95); }
    // (`roof`, for the bush: leaves laid flat inside the crown, a layer over another, so from the air you don't see the ground through the tops. They're where it's widest, so the leaves round the outside hide them from the street. What lies flat gets five times the light)
    for (let i = 0; i < roof; i++) { const a = a0 + i * 2.3, c = [Math.cos(a), Math.sin(a)], w = wide * span(.84, .9), y = g + h * (from + (1 - from) * (.3 - i * .13)) + span(-.12, .12), P = (e, t) => [x + c[1] * e * w + c[0] * (t * 1.7 - .72) * w, y + t * .2, z - c[0] * e * w + c[1] * (t * 1.7 - .72) * w]; K.pic("ripple.bushy", P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), H.map((v, k) => v * [.21, .27, .18][k] * span(.92, 1.1))); }
    for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 1, a = a0 + i * 2.4, R = wide * span(.44, .54) * (1 - .1 * f), d = Math.max(0, wide - R * 1.05) * Math.sqrt(1 - f * f * .84), y = h * from + R * .55 + (h * (1 - from) - R * 1.5) * (f * f * .35 + f * .65), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, put = low(R); K.leaves(X, g + y, Z, R * .58, R * .46, heart(span(.9, 1.15)), { rough: .12, n: 6 });
      const m = small ? 3 : 4; for (let j = 0; j < m; j++) { const t = a + j * 6.283 / m + span(-.25, .25); put([X, Z], y - R * .72, .72, span(1.8, 2.15), t); if (fine) put([X, Z], y - R * .98, .5, span(1.25, 1.5), t + 3.14 / m); } if (f > .3) G.crest(X, Z, R, y + g - ground(X, Z) + R * .16); } };

  // ==== the trees on the grass
  for (const [x, z, h, w, hue, staked] of YOUNG) { const g = ground(x, z), H = HUE[hue], a = span(0, 3); limb([x, g - .15, z], [x + span(-.06, .06), g + h * .55, z + span(-.06, .06)], .02 + h * .012, .02, 0x6d5d4b);
    lay("bark", Array.from({ length: 7 }, (_, i) => [x + Math.cos(i * .8976) * .5 * span(.8, 1.15), z + Math.sin(i * .8976) * .5 * span(.8, 1.15)]), .008);
    for (let i = 0; i < 3; i++) G.card([x, z], [Math.cos(a + i * 1.05), Math.sin(a + i * 1.05)], w * span(1.02, 1.15), h * .84, h * .19, "clump", H, span(.95, 1.1), 0, 0);
    for (let i = 0; i < 4; i++) { const t = a + .5 + i * 1.571, n = [Math.cos(t), Math.sin(t)]; G.card([x + n[0] * w * .24, z + n[1] * w * .24], n, w * .78, h * .55, h * span(.2, .38), "clump", H, span(.9, 1.12), -.1, span(-.3, .3)); }
    if (staked) for (const s of [-1, 1]) box([x + s * .42, z + s * .12], [1, 0], .05, 1.45, .05, g - .2, 0x9b8d76); post(x, z, .1); }
  { const [[ax, az, ah], [bx, bz, bh]] = OLD, L = (x, z, r, k = 0) => lay("bark", Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * .6283) * r * span(.82, 1.12), z + Math.sin(i * .6283) * r * span(.82, 1.12)]), k); L(ax, az, 1.7); L(bx, bz, 3);
    // (the light one forks low, and its leaves are open enough to see the limbs. The big one's a dome on a short thick trunk)
    gum(ax, az, ah, 4.9, { hue: "pale", from: .34, r: .19, bark: 0xa39583, n: small ? 6 : 9 }); limb(up([bx, bz], -.3), up([bx + .1, bz], 2.1), .52, .42, 0x7c6856); gum(bx, bz, bh, 7.8, { hue: "tea", from: .26, trunks: 3, r: .27, bark: 0x7c6856, n: small ? 8 : 13 }); plant(ax, az, .3); plant(bx, bz, .6); }
  for (const [x, z, h] of MORE) { gum(x, z, h, h * .42, { hue: "olive", from: .3, trunks: 1, n: small ? 4 : 5 }); plant(x, z, .2); }

  // ==== the picnic tables on their slabs, and the bus shelter: sheets of iron, straight up the back and curved over to the front, a seat, and the footpath along the kerb
  for (const R of SLABS) { const c = R.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); lay("concrete", R, .012); K.picnic(...c, 1.33, 0x8a8f8d, 1.8); K.wallIn([[-.95, -.85], [.95, -.85], [.95, .85], [-.95, .85]].map(([a, b]) => [c[0] + .238 * a - .971 * b, c[1] + .971 * a + .238 * b])); }
  { const [a, b] = BUS, g = Math.min(ground(...a), ground(...b)), F = K.on(a, b, g), B = K.on(b, a, g), L = F.L, IRON = 0x9aa3a6, IN = 0x848c8f, C = [[0, 1.5], [.2, 2.06], [.56, 2.36], [1.4, 2.5]];
    lay("concrete", [F.at(-.4, 1.9), F.at(L + .4, 1.9), F.at(L + .4, -.15), F.at(-.4, -.15)].reverse(), .02);
    F.skin("rib", IN, [[0, -.05], [L, -.05], [L, 1.5], [0, 1.5]], [], { o: .015 }); B.skin("rib", IRON, [[0, -.05], [L, -.05], [L, 1.5], [0, 1.5]], [], { o: .015 }); for (const u of [0, L]) F.flat(0x757d80, u - .02, u + .02, -.05, 1.5, .03);
    for (let i = 0; i < 3; i++) { const [o0, h0] = C[i], [o1, h1] = C[i + 1]; K.plate([F.X(0, o0, h0), F.X(L, o0, h0), F.X(L, o1, h1), F.X(0, o1, h1)], IRON, { t: .05, under: IN, edge: 0x7d8588, skip: i === 2 ? [0] : [0, 2] }); }
    K.seat(...F.at(L / 2, .42), Math.atan2(F.u[1], F.u[0]), { back: false, l: 2.4, hex: 0x8b8f8c }); K.wallIn([F.at(-.05, .1), F.at(L + .05, .1), F.at(L + .05, -.1), F.at(-.05, -.1)]); K.thing([F.at(.4, .66), F.at(L - .4, .66), F.at(L - .4, .1), F.at(.4, .1)]); }

  // ==== the signs: the fire danger rating (set at moderate), facing who's coming into town, and across the highway where this road goes, with the arrows under it and a brown one for the winery
  { const [a, b] = FIRE; K.board("fire", a, b, 1.5, 2.77, { post: STEEL, r: .035, back: 0x8a9190, inset: .2 }); for (const p of FIRE) post(...p, .08); }
  { const [a, b] = WAY, F = K.on(a, b, ground(...a)), L = F.L, u0 = (L - 3.2) / 2; F.pic("way", 0, L, 1.22, 1.76, .05); F.box(.24, L - .24, 0, .03, 1.24, 1.74, 0x8d9694); F.pic("arrows", u0, u0 + 3.2, .59, .89, .05); F.box(u0 + .01, u0 + 3.19, 0, .03, .6, .88, 0x8d9694);
    for (const u of [.52, 1.42, 2.48, 3.4]) { F.box(u - .03, u + .03, -.08, -.01, -.3, 1.72, 0x9aa3a5); post(...F.at(u, -.05), .06); } }
  { const [a, b] = WINERY; K.board("winery", a, b, 1.79, 2.17, { post: null, back: 0x8d9694 }); const g = ground(...a), p = line(a, b).at(.3, -.06); limb([p[0], g - .3, p[1]], [p[0], g + 2.15, p[1]], .03, .03, 0x9aa3a5); post(...p, .06); }

  // ==== over the highway: dry grass and litter, the bushes, and the gums over them (the ones behind have fewer leaves, as you only see the tops of them)
  lay("dry", DRY); lay(0x5a4c39, LITTER, .012);
  SCRUB.forEach((R, i) => { G.face(R, { h: [3.6, 3.4, 3, 3.4][i], step: 1.7, ends: [.5, .5] }); R.slice(1).forEach((b, j) => { const Q = line(R[j], b); K.wallIn([Q.at(0, -.6), Q.at(Q.L, -.6), Q.at(Q.L, -.3), Q.at(0, -.3)]); }); });
  for (const [x, z, h, w, hue, from = .36] of FRONT) { gum(x, z, h, w, { hue, from, trunks: w < 3 ? 1 : 2, n: w < 3 ? 5 : small ? 5 : 8, roof: x < -1040 ? 1 : 0 }); plant(x, z, h * .03); }
  for (const [x, z, h, w, hue] of BEHIND) gum(x, z, h, w, { hue, from: .4, trunks: 1, n: 4, bark: 0x6f6456, fine: false, roof: 2 });

  // ==== the paddock's fence: timber posts and three wires
  { const Q = line(...FENCE), n = 7; for (let i = 0; i <= n; i++) { const p = Q.at(Q.L * i / n); limb(up(p, -.3), up(p, 1.12), .07, .065, 0x7a6b56); post(...p, .09); if (i && !small) for (const h of [.35, .68, 1.02]) { const q = Q.at(Q.L * (i - 1) / n); quad(solid, up(q, h), up(p, h), up(p, h + .014), up(q, h + .014), rgb(0x8b8d89)); } } }
}
