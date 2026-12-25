// Moorooka Station as it stands: shut since 2 March 2026, pulled down and half rebuilt (Ash's plan of 24 December 2026 has "the station" in it. It turned out to be a building site,
// and the town shows Moorooka as it is, so that's what this is: not the old station, which has gone, and not the finished one, which opens in late 2027).
//
// All from Street View, September 2026, off Ipswich Road: 19 of its pictures from five spots, each thing placed by where two or three of them agree, and checked on the servo's
// surveyed canopy (town3d/README.md, "Moorooka Station, shut"). What the road can't see, such as how far back the canopies and platform 3 go, is off the project's own plan. Heights
// are metres above sea level; x and z are the town's.
//
// The model has the old station: its platform, its bridge, two boxes, the bus stop, and trains that pull up. It leaves all that out where this says so (the functions below, asked as
// it's built: tools/moorooka/station_shut.py), and the trains go straight through. Nothing here moves, nothing's fetched, and it's one mesh and one picture.
export const SAYS = "Closed since 2 March 2026 while it's rebuilt. Reopens late 2027, and no trains stop until then";
const near = (x, z, list, r) => list.some(([a, b]) => Math.abs(a - x) < r && Math.abs(b - z) < r), mix = (a, b, t) => a + (b - a) * t;
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
// where a line of points crosses a z
const xAt = (P, z) => { let i = 0; const up = P[P.length - 1][1] > P[0][1]; while (i < P.length - 2 && (up ? z > P[i + 1][1] : z < P[i + 1][1])) i++; const [a, b] = [P[i], P[i + 1]]; return mix(a[0], b[0], (z - a[1]) / (b[1] - a[1])); };

// ---- where things are. The concrete barriers stand on the model's own kerb, up to 1.5 m back from where they really are, or the town's traffic would drive through them
export const BARRIER = [[-1175.9, 267.5], [-1152.85, 153.96], [-1145.94, 130.16], [-1134.87, 110]];
// the rest of the fence on the road, north from there: wire to the gate, the gate, and blue mesh to the servo
export const FENCE = [[-1134.87, 110], [-1136.55, 101.3], [-1133.2, 96.3], [-1126.3, 83.1], [-1126.4, 79.8]];
// the servo's side of the yard, and the line between the yard and the tracks
const SERVO = [[-1126.4, 79.8], [-1155.3, 62.7]], TRACKSIDE = [[-1155.6, 64.2], [-1157.9, 101.2], [-1158.9, 115.2], [-1159.5, 129.7], [-1161.2, 147.8], [-1162.8, 166.2], [-1165.7, 188.8], [-1169.2, 207.3], [-1172.8, 225.3], [-1180, 254.2]];
// the south end: blue mesh from the barriers back round a street tree, then on along the railway. North of that corner, up to z 223, the tracks have chain wire
export const SOUTH = [[-1184.4, 265.5], [-1180, 254.2], [-1177.2, 256.4], [-1175.02, 263.2]], WIRE = [[-1172.35, 223], [-1172.8, 225.3], [-1180, 254.2]];
// platform 3's two edges, and the fill beside it that the covered span lies on
export const P3E = [[-1182.45, 55.3], [-1183.76, 80.8], [-1186.29, 110.9], [-1187.81, 127.3], [-1189.53, 147.8], [-1193.0, 201.5]], P3W = [[-1188.0, 55.3], [-1189.3, 80.8], [-1191.6, 113], [-1194.7, 113.1], [-1196.5, 139.8], [-1197.6, 153.5], [-1198.7, 201.5]];
export const PAD = [[-1195.9, 131], [-1197.7, 153.5], [-1198.6, 196], [-1206.6, 196], [-1209, 147], [-1205.5, 131]];
export const P3 = 13.6, FILL = 13.3, SPAN = [[-1200.94, 191.1], [-1203.4, 147.2]];
// the island's canopy (its two edges, south to north) and its pairs of posts
export const ROOF_E = [[-1167.6, 134.2], [-1165.3, 84]], ROOF_W = [[-1175.4, 134.2], [-1171.8, 84]], POSTS = [133.8, 128.28, 122.76, 117.24, 111.72, 106.2, 100.68, 84.5];
const YARD = [[-1126.4, 79.8], [-1126.3, 83.1], [-1133.2, 96.3], [-1136.55, 101.3], [-1134.87, 110], [-1145.94, 130.16], [-1152.85, 153.96], [-1175.02, 263.2], [-1177.2, 256.4], ...[...TRACKSIDE].reverse()];
const ISLAND = [[-1170.4, 42], [-1171.6, 83], [-1176, 127], [-1181.3, 194], [-1173.9, 194], [-1165.7, 127], [-1163.7, 83], [-1164.3, 42]], P3ALL = [...P3E, ...[...P3W].reverse()];

// ---- what the model leaves out: the old station's two boxes; the station, for its platform and its stops; the paths to it and its bridge; three back fences across what's now the
// yard; the bus stop out the front, shut as well; two masts on the island; the trees and the footpath behind the barriers; and the old siding, which platform 3 is built over
export const gone = (x, z) => near(x, z, [[-1168.7, 87.57], [-1170.4, 117.52]], 0.6);
export const shut = (x, z) => near(x, z, [[-1177.2, 116.3]], 3);
export const ownWay = (x, z) => near(x, z, [[-1151.4, 144.7], [-1170.2, 102.15], [-1163.5, 134.1]], 0.6);
export const ownFence = (x, z) => near(x, z, [[-1154.8, 72.05], [-1144.15, 87.3], [-1153.1, 103]], 0.6);
export const ownStop = (x, z) => near(x, z, [[-1159.2, 172.6]], 0.6);
export const ownMast = (x, z) => inside(ISLAND, x, z) || inside(P3ALL, x, z);
export const ownTree = (x, z) => inside(YARD, x, z) || inside(P3ALL, x, z) || inside(PAD, x, z);
export const ownPath = (x, z) => inside(YARD, x, z);
// (and nobody strolls along the footpath behind the barriers)
export const noStroll = (x, z) => x > -1210 && x < -1126 && z > 41 && z < 264 && (inside(YARD, x, z) || inside(ISLAND, x, z) || inside(P3ALL, x, z));
const CUT = [50, 197];  // (the siding's z, from and to)
export const rails = list => list.flatMap(([kind, d]) => { const P = Array.from({ length: d.length / 2 }, (_, i) => [d[i * 2], d[i * 2 + 1]]); if (kind || !P.some(([x, z]) => x === -12037 && z === 1557)) return [[kind, d]];
  const at = z => [Math.round(xAt(P.map(([a, b]) => [a / 10, b / 10]), z) * 10), z * 10]; return [[...P.filter(p => p[1] < CUT[0] * 10), at(CUT[0])], [at(CUT[1]), ...P.filter(p => p[1] > CUT[1] * 10)]].map(q => [kind, q.flat()]); });

// ---- its pictures, one each and used over and over
const pictures = ({ paint, shade }) => ({
  // shade cloth in a steel frame, on top of the barriers
  cloth: paint(4, 1.1, q => { const { R } = q; R(0, 4, 0, 1.1, "#2a2b30"); for (let y = 0.06; y < 1; y += 0.09) R(0, 4, y, y + 0.02, "rgba(120,124,132,0.16)"); for (let i = 0; i < 7; i++) { const x = 0.2 + q.rnd() * 3.4; R(x, x + 0.25 + q.rnd() * 0.5, 0.05, 0.98, i % 2 ? "rgba(140,144,152,0.10)" : "rgba(0,0,0,0.16)"); } R(0, 4, 1.02, 1.1, "#a4a8a8"); R(0, 4, 0, 0.05, "#84888a"); for (const x of [0, 3.86]) { R(x, x + 0.14, 0, 1.1, "#9da2a3"); R(x + 0.05, x + 0.07, 0, 1.1, "#74797b"); } }),
  // blue edge netting on scaffold tube: thin enough along the top to have the sky in it
  net: paint(5.52, 1.42, q => { const { R, L, g } = q, k = g.createLinearGradient(0, 0, 0, g.canvas.height); k.addColorStop(0, "#8ba3d0"); k.addColorStop(0.45, "#6f8cc6"); k.addColorStop(0.62, "#4a6db4"); k.addColorStop(1, "#4467ad"); R(0, 5.52, 0, 1.42, k); for (let i = 0; i < 26; i++) { const x = q.rnd() * 5.3; R(x, x + 0.1 + q.rnd() * 0.5, q.rnd() * 0.5, 0.5 + q.rnd() * 0.9, i % 3 ? "rgba(30,60,130,0.10)" : "rgba(220,230,250,0.10)"); }
    for (const y of [0.08, 0.5, 0.93, 1.36]) R(0, 5.52, y, y + 0.05, "#c3cbd4"); L([[0, 0.62], [1.3, 0.55], [2.7, 0.64], [4.1, 0.55], [5.52, 0.62]], 0.035, "#2c50a4"); for (const x of [1.35, 4.1]) { R(x, x + 0.055, 0, 1.42, "#7e8ea8"); R(x - 0.05, x + 0.1, 0.02, 0.2, "#2b4fa6"); } }),
  // white palisade, and the same with a banner's blue mesh tied along it
  pale: paint(2.36, 2, q => { const { R } = q; R(0, 2.36, 0, 2, "#878a8b"); R(0, 2.36, 0, 0.12, "#6d7071"); for (let x = 0.02; x < 2.36; x += 0.147) { R(x, x + 0.085, 0.08, 1.96, "#e9eae8"); R(x + 0.065, x + 0.085, 0.08, 1.96, "#bfc2c2"); } for (const y of [0.35, 1.62]) R(0, 2.36, y, y + 0.05, "#c9cccb"); R(0, 0.09, 0, 2, "#f1f2f0"); }, 48),
  banner: paint(4.72, 1.75, q => { const { R } = q; R(0, 4.72, 0, 1.75, "#5a6e98"); for (let x = 0.03; x < 4.72; x += 0.147) { R(x, x + 0.07, 1.52, 1.75, "#e4e6e5"); R(x, x + 0.07, 0, 1.52, "rgba(214,222,236,0.13)"); } R(0, 4.72, 1.5, 1.56, "#8d9cba"); R(0, 4.72, 0, 0.2, "#7785a2"); for (const x of [1.57, 3.14, 4.68]) R(x, x + 0.04, 0, 1.56, "#8493b1"); }),
  // blue mesh on chain wire, paler where it's caught the dust
  blue: paint(3, 1.75, q => { const { R, L } = q; R(0, 3, 0, 1.75, "#64738f"); for (let i = 0; i < 9; i++) { const x = q.rnd() * 2.6; R(x, x + 0.2 + q.rnd() * 0.4, 0.2, 1.7, i % 2 ? "rgba(30,40,70,0.12)" : "rgba(210,218,232,0.10)"); } R(0, 3, 0, 0.32, "#9a9a9a"); R(0, 3, 0.3, 0.36, "#7f8795"); for (let x = -1.7; x < 3; x += 0.17) { L([[x, 0], [x + 1.75, 1.75]], 0.008, "rgba(226,230,234,0.28)"); L([[x + 1.75, 0], [x, 1.75]], 0.008, "rgba(226,230,234,0.28)"); } R(0, 3, 1.7, 1.75, "#a9aeb0"); for (const x of [0, 2.93]) R(x, x + 0.07, 0, 1.75, "#a3a8aa"); }, 48),
  // the covered span's side: white posts and braces, grey mesh behind them, the roof's deep white edge over it
  truss: paint(5.49, 2.95, q => { const { R, L } = q; R(0, 5.49, 0, 2.95, "#a9aba6"); for (let x = 0; x < 5.5; x += 0.09) R(x, x + 0.03, 0.4, 2.95, "rgba(236,238,234,0.28)"); R(1.95, 2.7, 0.45, 2.9, "#6f7a80"); R(0, 5.49, 0, 0.42, "#e9ebe9"); R(0, 5.49, 0.42, 0.46, "#a6aaa9"); for (const x of [0, 1.34, 2.72, 4.1, 5.35]) R(x, x + 0.15, 0.4, 2.95, "#f1f2f0"); L([[0.2, 0.45], [1.32, 2.85]], 0.15, "#f1f2f0"); L([[2.9, 2.85], [4.05, 0.45]], 0.15, "#f1f2f0"); L([[4.28, 0.45], [5.32, 2.85]], 0.15, "#f1f2f0"); }, 34),
  // the lift shaft: pale panels on its long sides, dark glass in a steel frame on the other two
  clad: paint(3.24, 11.6, q => { q.R(0, 3.24, 0, 11.6, "#c6c9cc"); for (let y = 0; y < 11.6; y += 0.36) { q.R(0, 3.24, y, y + 0.045, "#a9adb2"); q.R(0, 3.24, y + 0.045, y + 0.1, "#d2d5d7"); } }, 14),
  glass: paint(3, 11.6, q => { const { R } = q; R(0, 3, 0, 11.6, "#2b333e"); for (let y = 0.3; y < 11.4; y += 0.8) R(0.25, 2.75, y + 0.05, y + 0.36, q.rnd() < 0.5 ? "#39444f" : "#333e4c"); for (let y = 0.2; y < 11.6; y += 1.6) R(0, 3, y, y + 0.1, "#59626b"); R(0, 0.2, 0, 11.6, "#aab0b4"); R(2.8, 3, 0, 11.6, "#aab0b4"); R(0, 3, 11.35, 11.6, "#c2c6c8"); R(1.46, 1.54, 0, 11.4, "#4a545e"); }, 14),
  // the blockwork that's up: its two doorways and the slots along the top of it
  block: paint(7.6, 3.4, q => { const { R } = q; R(0, 7.6, 0, 3.4, "#b0b3b5"); let r = 0; for (let y = 0; y < 3.4; y += 0.2, r++) { R(0, 7.6, y, y + 0.02, "#93979a"); for (let x = r % 2 * 0.2; x < 7.6; x += 0.4) { R(x, x + 0.018, y, y + 0.2, "#989c9f"); if (q.rnd() < 0.2) R(x + 0.02, x + 0.4, y + 0.02, y + 0.2, q.rnd() < 0.5 ? "#a4a7aa" : "#b9bcbd"); } } for (const [a, b] of [[1.68, 2.78], [6.2, 7.0]]) { R(a, b, 0, 2.5, "#33373b"); R(a, a + 0.09, 0, 2.5, "#4d5a70"); R(b - 0.09, b, 0, 2.5, "#4d5a70"); } for (const [a, b] of [[0.5, 1.6], [3.3, 5.9]]) for (let x = a; x < b; x += 0.36) R(x, x + 0.19, 2.2, 2.4, "#4a4e52"); }, 34),
  // the site office: its door side, and the ribs on its end
  office: paint(6.56, 2.85, q => { const { R } = q; R(0, 6.56, 0, 2.85, "#d9dbdb"); for (let x = 0; x < 6.56; x += 0.2) R(x, x + 0.03, 0, 2.85, "#c6c9ca"); for (const x of [1.2, 3.7]) { R(x, x + 0.9, 0.05, 2.1, "#eceeec"); R(x, x + 0.03, 0.05, 2.1, "#8d9293"); R(x + 0.87, x + 0.9, 0.05, 2.1, "#8d9293"); R(x, x + 0.9, 2.07, 2.1, "#8d9293"); R(x + 0.72, x + 0.8, 1, 1.12, "#6f7576"); } R(5.3, 6.1, 1.35, 2.1, "#333b42"); R(5.36, 6.04, 1.41, 2.04, "#4c5a64"); }, 34),
  ribs: paint(2.9, 2.85, q => { q.R(0, 2.9, 0, 2.85, "#dcdede"); for (let x = 0; x < 2.9; x += 0.2) { q.R(x, x + 0.05, 0, 2.85, "#bfc3c5"); q.R(x + 0.05, x + 0.09, 0, 2.85, "#e8eae9"); } }, 34),
  chevron: paint(1.0, 0.8, q => { q.R(0, 1, 0, 0.8, "#f0b323"); for (const x of [0.12, 0.5]) q.F([[x + 0.3, 0.72], [x + 0.42, 0.72], [x + 0.12, 0.4], [x + 0.42, 0.08], [x + 0.3, 0.08], [x, 0.4]], "#17181a"); }, 40),
  // plain words on a plain board
  sign: paint(3.4, 1.36, (q, w, h) => { q.R(0, w, 0, h, "#23272b"); q.R(0.04, w - 0.04, 0.04, h - 0.04, "#f6f6f2"); q.T("Moorooka Station", w / 2, 1.04, 0.31, "#23272b", { wt: 700, max: w - 0.4 }); q.T("is closed while it\u2019s rebuilt.", w / 2, 0.66, 0.235, "#23272b", { wt: 500, max: w - 0.4 }); q.T("Reopens late 2027.", w / 2, 0.3, 0.235, "#23272b", { wt: 500, max: w - 0.4 }); }, 100),
});

const WHITE = "#eceeed", GRAVEL = ["#a49e96", "#a19b93", "#a7a199", "#9e9890"], STEEL = "#9ea3a4", ORANGE = "#e2683a";
function site(K, m, kit, A) {
  const { q4, quad, up4, dn4, tri, box, bar, face, use, flat, lump, pic } = K, { line, on, shade, rgb } = kit, g = (x, z) => m.groundAt(x, z), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), at = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], world = line([0, 0], [1, 0]);
  const lift = (y, p) => typeof y === "function" ? y(p) : y, V = (p, y) => [p[0], lift(y, p), p[1]], over = h => p => g(p[0], p[1]) + h;  // (y: a height, or how far over the ground)
  // an upright sheet between two places; and a picture hung along a line in panels about step long, left to right as you see it from the road
  const wall = (a, b, y0, y1, c) => q4(V(a, y0), V(b, y0), V(b, y1), V(a, y1), c), hang = (P, step, y0, y1, cv, skip) => { for (let i = 0; i + 1 < P.length; i++) { const n = Math.max(1, Math.round(len(P[i], P[i + 1]) / step)); for (let k = 0; k < n; k++) { const a = at(P[i], P[i + 1], k / n), b = at(P[i], P[i + 1], (k + 1) / n); if (skip?.(a, b)) continue; face([V(a, y0), V(b, y0), V(b, y1), V(a, y1)], cv); } } };
  const post = (p, y0, y1, t, c) => use(world, () => box(p[0] - t / 2, p[0] + t / 2, lift(y0, p), lift(y1, p), p[1] - t / 2, p[1] + t / 2, c, "ut")), tube = (a, b, ya, yb, t, c) => bar(V(a, ya), V(b, yb), t, t, 4, c);
  const stretch = (P, z0, z1) => { const Z = [z0, ...P.map(p => p[1]).filter(z => (z - z0) * (z - z1) < 0), z1], s = Math.sign(z1 - z0); return Z.sort((a, b) => (a - b) * s).map(z => [xAt(P, z), z]); };  // (part of a line, from one z to another)

  // ---- the ground: gravel where there was grass and a car park, laid on the land from the fences to the tracks
  { const E = [[-1126.4, 79.8], [-1126.5, 83.1], [-1133.3, 96.3], [-1136.6, 101.3], [-1135.3, 110], [-1146.4, 130.3], [-1153.3, 154], [-1176.3, 267.5]], W = [[-1155.6, 79.8], ...TRACKSIDE.slice(1)], Z = [79.8, 83.1, 87.5, 92, 96.3, 101.3, 105.6, 110, 115, 120, 125, 130.3, 136, 142, 148, 154]; for (let z = 160.3; z < 252; z += 6.3) Z.push(z); Z.push(254.2);
    const lay = (rows, n) => rows.slice(1).forEach((r, i) => { const s = rows[i]; for (let k = 0; k < n; k++) up4(V(at(...s, k / n), over(0.12)), V(at(...s, (k + 1) / n), over(0.12)), V(at(...r, (k + 1) / n), over(0.12)), V(at(...r, k / n), over(0.12)), GRAVEL[(i * 3 + k * 5) % 4]); });
    const rows = Z.map(z => [[xAt(W, z), z], [xAt(E, z), z]]); lay(rows.filter(r => r[0][1] <= 154), 5); lay(rows.filter(r => r[0][1] >= 154), 2); lay([0, 0.34, 0.67, 1].map(t => [at([-1155.4, 63.1], [-1155.6, 79.8], t), at([-1155.2, 63.1], [-1126.4, 79.8], t)]), 4);
    const G = (p, up = 0.12) => V(p, over(up)), k = [xAt(E, 254.2), 254.2], w = [xAt(W, 254.2), 254.2], c = at(w, k, 0.5), q = [-1177.2, 256.4], g1 = rgb(GRAVEL[1]), g2 = rgb(GRAVEL[2]); tri(G(w), G(q), G(c), g1); tri(G(c), G(q), G(k), g1); tri(G(q), G([-1175.4, 262.9]), G(k), g2); }

  // ---- the barriers on the road, about 6 m each, and the shade cloth on them. Two stretches have only wire, and you can see in
  const open = z => (z > 141.3 && z < 149) || (z > 179.4 && z < 187.4);
  for (let i = 0; i + 1 < BARRIER.length; i++) { const [a, b] = [BARRIER[i], BARRIER[i + 1]], L = len(a, b), n = Math.round(L / 6), X = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-X[1], X[0]], P = (p, o) => [p[0] + N[0] * o, p[1] + N[1] * o];
    for (let k = 0; k < n; k++) { const p = at(a, b, k / n + 0.03 / L), q = at(a, b, (k + 1) / n - 0.03 / L), c = ["#c9c4bb", "#d2cdc5", "#c0bab0", "#cdc7bd"][(k * 3 + i) % 4], F = over(-0.06), T = over(0.78); q4(V(P(p, 0.3), F), V(P(q, 0.3), F), V(P(q, 0.11), T), V(P(p, 0.11), T), c); q4(V(P(q, -0.3), F), V(P(p, -0.3), F), V(P(p, -0.11), T), V(P(q, -0.11), T), shade(c, 0.85)); up4(V(P(p, 0.11), T), V(P(q, 0.11), T), V(P(q, -0.11), T), V(P(p, -0.11), T), shade(c, 1.05));
      if (!i && !k) q4(V(P(p, -0.3), F), V(P(p, 0.3), F), V(P(p, 0.11), T), V(P(p, -0.11), T), shade(c, 0.9)); if (i === BARRIER.length - 2 && k === n - 1) q4(V(P(q, 0.3), F), V(P(q, -0.3), F), V(P(q, -0.11), T), V(P(q, 0.11), T), shade(c, 0.9)); } }
  hang(BARRIER, 4, over(0.76), over(1.86), A.cloth, (a, b) => { const o = open((a[1] + b[1]) / 2); if (o) { tube(a, b, over(1.82), over(1.82), 0.04, STEEL); tube(a, b, over(1.3), over(1.3), 0.02, STEEL); tube(a, b, over(0.86), over(0.86), 0.035, STEEL); for (const p of [a, b]) post(p, over(0.7), over(1.86), 0.12, STEEL); } return o; });
  // the end of them by the gate: two water-filled ones in orange, and an arrow board
  use(line([-1134.7, 109.7], [-1133.3, 107.15]), () => { const y = g(-1134, 108.4); for (const x of [0.05, 1.5]) { box(x, x + 1.36, y - 0.05, y + 0.62, -0.26, 0.26, x < 1 ? ORANGE : "#e77a4c", "u"); box(x + 0.12, x + 1.24, y + 0.62, y + 0.86, -0.13, 0.13, "#d95f33", "u"); } box(0.4, 1.5, y + 0.2, y + 1.05, 0.29, 0.33, "#8d9192"); pic(0.45, 1.45, y + 0.22, y + 1.02, 0.35, A.chevron); });

  // ---- the wire fence to the gate, with the sign on it; the gate, shut; and blue mesh from there to the servo
  { const [a, b, c, d, e] = FENCE; for (const t of [0.01, 0.34, 0.67, 0.99]) post(at(a, b, t), over(-0.2), over(1.86), 0.07, STEEL); for (const h of [0.2, 1.82]) tube(a, b, over(h), over(h), 0.028, STEEL);
    use(line(a, b), () => { const y = g(-1135.7, 105.6); box(2.55, 5.95, y + 0.42, y + 1.78, 0.05, 0.09, "#d8dad8"); pic(2.55, 5.95, y + 0.42, y + 1.78, 0.112, A.sign); });
    hang([b, c], 3, over(0.08), over(1.83), A.blue); hang([c, d, e], 3, over(0.05), over(1.8), A.blue); for (const p of [b, c, d, e]) post(p, over(-0.2), over(1.95), 0.11, STEEL); }

  // the south end of it: one more water-filled barrier with an arrow on it, the mesh back to the railway, and the chain wire along the tracks
  use(line([-1176.36, 268.35], [-1175.62, 268.2]), () => { const y = g(-1176, 268.2); box(0, 0.755, y - 0.05, y + 0.95, -0.75, 0, "#e8a12c", "u"); box(-0.02, 0.775, y + 0.95, y + 1.08, -0.77, 0.02, "#e2683a", "u"); pic(0.06, 0.7, y + 0.16, y + 0.86, 0.022, A.chevron); });
  hang(SOUTH, 3, over(0.05), over(1.8), A.blue); for (const p of SOUTH) post(p, over(-0.2), over(1.95), 0.1, STEEL);
  { const L = stretch(WIRE, 223, 254.2); for (let i = 0; i + 1 < L.length; i++) { const n = Math.max(1, Math.round(len(L[i], L[i + 1]) / 3)); for (let k = 0; k < n; k++) { const a = at(L[i], L[i + 1], k / n), b = at(L[i], L[i + 1], (k + 1) / n); post(a, over(-0.2), over(2.02), 0.07, "#4f5557"); tube(a, b, over(1.98), over(1.98), 0.035, "#8b9294"); tube(a, b, over(1), over(1), 0.02, "#8b9294"); } } }

  // five small street trees between the barriers and the wire
  for (const [x, z, h, w] of [[-1173, 229.5, 4.3, 3], [-1171.4, 219, 7.2, 3.2], [-1169, 209, 4.2, 3], [-1167.2, 200, 3.5, 2.8], [-1164.3, 186.5, 3.5, 2.6]]) { const y = g(x, z), leaf = ["#5f7d3f", "#6f8d4a", "#557238"]; bar([x, y - 0.2, z], [x, y + h * 0.5, z], 0.07, 0.05, 4, "#86796a"); lump(x, y + h * 0.6, z, w * 0.45, h * 0.27, w * 0.45, 7, 3, leaf, 0.16); lump(x + w * 0.13, y + h * 0.83, z - w * 0.1, w * 0.27, h * 0.19, w * 0.27, 6, 3, leaf, 0.16); }

  // ---- in the yard: the site office and the roof along its front, a heap of dirt
  use(line([-1137.55, 80.07], [-1132.05, 83.64]), () => { const y = Math.max(g(-1137.5, 80), g(-1132, 83.6), g(-1130.4, 81.2), g(-1136, 77.6)) + 0.12, T = y + 2.9; box(0, 6.56, y - 0.6, T, -2.9, 0, "#d9dbdb", "u"); pic(0, 6.56, y, y + 2.85, 0.02, A.office); use(line(on(line([-1137.55, 80.07], [-1132.05, 83.64]), 6.56, 0), on(line([-1137.55, 80.07], [-1132.05, 83.64]), 6.56, -2.9)), () => pic(0, 2.9, y, y + 2.85, 0.02, A.ribs));
    box(-3.4, 6.8, T + 0.24, T + 0.32, -0.4, 3.1, "#c5c9ca"); box(-10, -3.6, T - 0.42, T - 0.34, -0.2, 3.3, "#bcc0c1"); for (const x of [-9.8, -6.7, -3.7]) box(x, x + 0.1, y - 0.5, T - 0.42, 3.05, 3.15, "#8f9496", "ut"); for (const x of [-0.4, 3, 6.4]) box(x, x + 0.1, y - 0.5, T + 0.24, 2.85, 2.95, "#8f9496", "ut"); box(-8.6, -5.4, y - 0.4, y + 1.7, 0.1, 1.5, "#4b5350", "u"); });
  lump(-1150.2, g(-1150.2, 83.7) + 0.2, 83.7, 4.2, 1.7, 3.4, 10, 3, ["#8d8178", "#7d7169", "#99897d", "#857a70"], 0.13, -0.2);
  // red water-filled barriers behind the wire stretches
  for (const [x, z, r] of [[-1156.6, 147.2, 0.3], [-1155.4, 143.8, 0.1], [-1163.2, 181.6, 0.25], [-1162.7, 184, 0.1]]) use(line([x, z], [x + Math.sin(r), z - Math.cos(r)]), () => { const y = g(x, z); box(-0.95, 0.95, y + 0.05, y + 0.72, -0.25, 0.25, "#dc4f3c", "u"); box(-0.8, 0.8, y + 0.72, y + 0.98, -0.13, 0.13, "#cc4432", "u"); });

  // ---- between the yard and the tracks: a low rail with netting to the north, then the white palisade, with the panels and the posts that are left of it further south
  hang(stretch(TRACKSIDE, 114.8, 64.4), 5.52, over(0.1), over(1.15), A.net); for (const [z0, z1] of [[129.7, 115.2], [168.2, 150], [174.05, 171.7]]) hang(stretch(TRACKSIDE, z0, z1), 2.36, over(0.05), over(2.05), A.pale);
  for (const z of [132.4, 175.2, 177.5, 179.7, 182]) post([xAt(TRACKSIDE, z), z], over(-0.2), over(2.1), 0.1, WHITE);

  // ---- the white steel that will hold the new bridge up, all to one level. A frame from its south end a to its north end b: two legs or one, and a deep beam
  const BRIGHT = rgb(WHITE).map(v => v * 1.7), DULL = BRIGHT.map(v => v * 0.82);  // (white paint you see from its shaded side: plain white came out grey)
  const frame = (a, b, fn) => use(line(a, b), () => fn(len(a, b), Math.min(g(...a), g(...b)) - 0.4)), leg = (x0, x1, f0, f1, lo, T) => { const o = 0.42, S = (x, y, s) => K.at(x, y, s * o); quad(S(f0, lo, 1), S(f1, lo, 1), S(x1, T, 1), S(x0, T, 1), BRIGHT); quad(S(f1, lo, -1), S(f0, lo, -1), S(x0, T, -1), S(x1, T, -1), BRIGHT); quad(S(f0, lo, -1), S(f0, lo, 1), S(x0, T, 1), S(x0, T, -1), DULL); quad(S(f1, lo, 1), S(f1, lo, -1), S(x1, T, -1), S(x1, T, 1), DULL); up4(S(x0, T, 1), S(x1, T, 1), S(x1, T, -1), S(x0, T, -1), WHITE); }, T = 19.2;
  const beam = (x0, x1, d) => { const [y0, y1] = [T - d, T - 0.006], C = (x, y, o) => K.at(x, y, o); quad(C(x0, y0, 0.4), C(x1, y0, 0.4), C(x1, y1, 0.4), C(x0, y1, 0.4), BRIGHT); quad(C(x1, y0, -0.4), C(x0, y0, -0.4), C(x0, y1, -0.4), C(x1, y1, -0.4), BRIGHT); up4(C(x0, y1, -0.4), C(x1, y1, -0.4), C(x1, y1, 0.4), C(x0, y1, 0.4), WHITE); dn4(C(x0, y0, -0.4), C(x1, y0, -0.4), C(x1, y0, 0.4), C(x0, y0, 0.4), "#b9bdbd"); }, lugs = xs => { for (const x of xs) box(x, x + 0.7, T, T + 0.1, -0.3, 0.3, "#c9ccca", "u"); };
  frame([-1158.28, 147.65], [-1157.44, 142.96], (L, lo) => { leg(L - 0.86, L, L - 0.86, L + 0.34, lo, T); beam(0, L - 0.86, 0.75); quad(K.at(0, T - 0.75, -0.4), K.at(0, T - 0.75, 0.4), K.at(0, T, 0.4), K.at(0, T, -0.4), DULL); lugs([0.08, L - 0.8]); });
  for (const [a, b] of [[[-1161.7, 147.29], [-1160.95, 142.79]], [[-1171.17, 146.48], [-1170.45, 142.18]]]) frame(a, b, (L, lo) => { leg(0, 0.86, 0, 0.86, lo, T); leg(L - 0.86, L, L - 0.86, L, lo, T); beam(0.86, L - 0.86, 0.85); lugs([0.08, L - 0.78]); });
  frame([-1193.25, 144.92], [-1192.7, 141.0], (L, lo) => { leg(0, 0.7, -0.26, 0.7, lo, T); beam(0.7, L, 0.65); });

  // ---- platform 3: its wall to the tracks with a white edge, the slab behind it, blue netting along the edge and the banners along the back
  { const low = p => g(p[0], p[1]) - 0.5; for (let i = 0; i + 1 < P3E.length; i++) { const [a, b] = [P3E[i], P3E[i + 1]]; wall(b, a, low, P3 - 0.33, i % 2 ? "#96979a" : "#9b9c9e"); wall(b, a, P3 - 0.33, P3 + 0.02, "#dcdedd"); } for (let i = 0; i + 1 < P3W.length; i++) wall(P3W[i], P3W[i + 1], low, P3, "#8e8f91"); wall(P3W[0], P3E[0], low, P3, "#8e8f91"); wall(P3E[P3E.length - 1], P3W[P3W.length - 1], low, P3, "#939496"); use(world, () => flat(P3ALL, P3, "#a7a49d"));
    const inset = (P, d) => P.map(([x, z]) => [x + d, z]); hang(stretch(inset(P3E, -0.2), 195, 100), 5.52, P3, P3 + 0.98, A.net); hang(stretch(inset(P3W.slice(3), 0.12), 201, 157), 4.72, P3, P3 + 1.72, A.banner); hang(stretch(inset(P3W.slice(0, 3), 0.12), 104, 70), 4.72, P3, P3 + 1.72, A.banner); }
  // its canopy: white posts wrapped in black, and a deep white edge
  { const E = [[-1185.7, 81.4], [-1187.9, 113], [-1189.9, 133]], W = [[-1189.3, 81.4], [-1191.7, 113], [-1194.8, 113.05], [-1195.9, 133]], R = [...E, ...[...W].reverse()], y0 = 16.45, y1 = 17.15; use(world, () => { flat(R, y1, "#dfe1e0"); }); for (let i = 0; i < R.length; i++) wall(R[(i + 1) % R.length], R[i], y0, y1, "#e6e8e6");
    dn4(V(E[0], y0), V(W[0], y0), V(W[1], y0), V(E[1], y0), "#b9bdbd"); dn4(V(E[1], y0), V(W[2], y0), V(W[3], y0), V(E[2], y0), "#b9bdbd"); for (let i = 0; i < 9; i++) { const z = 131 - i * 5.52, x = (xAt(E, z) + (z > 113 ? xAt(W.slice(2), z) : xAt(W.slice(0, 2), z))) / 2; post([x, z], P3 - 0.05, 15.85, 0.52, "#2b2c30"); post([x, z], 15.85, y0 + 0.02, 0.36, WHITE); } }

  // ---- its lift shaft, and the two machines working round it
  { const a = [-1192.66, 140.94], b = [-1192.42, 137.67], F = line(a, b), D = 3; use(F, () => { box(0, F.len, 10, 25.32, -D, 0, "#c3c6c9", "u"); pic(0.02, F.len - 0.02, P3 + 0.05, 25.25, 0.022, A.clad); }); use(line(on(F, 0, -D), on(F, 0, 0)), () => pic(0, D, P3 + 0.05, 25.3, 0.022, A.glass)); use(line(on(F, F.len, 0), on(F, F.len, -D)), () => pic(0, D, P3 + 0.05, 25.3, 0.022, A.glass)); use(line(on(F, F.len, -D), on(F, 0, -D)), () => pic(0.02, F.len - 0.02, P3 + 0.05, 25.25, 0.022, A.clad)); }
  use(line([-1191.4, 136.3], [-1191.1, 134.1]), () => { box(0, 2.1, P3 + 0.15, P3 + 0.75, -0.5, 0.5, "#c94a36", "u"); box(0.15, 1.95, P3 + 0.75, P3 + 1.15, -0.3, 0.3, "#55595c", "u"); box(0, 2.1, P3 + 1.15, P3 + 1.3, -0.5, 0.5, "#d9573f"); for (const x of [0.03, 2.03]) for (const o of [-0.46, 0.46]) box(x, x + 0.05, P3 + 1.3, P3 + 2.3, o - 0.02, o + 0.02, "#d9573f", "ut"); for (const o of [-0.46, 0.46]) box(0, 2.1, P3 + 2.25, P3 + 2.32, o - 0.025, o + 0.025, "#d9573f"); });
  { const y = FILL; use(world, () => { box(-1199.9, -1197.2, y + 0.3, y + 1.35, 136.9, 139.3, ORANGE, "u"); box(-1200.1, -1197, y, y + 0.62, 136.7, 137.2, "#2c2e30", "u"); box(-1200.1, -1197, y, y + 0.62, 139, 139.5, "#2c2e30", "u"); }); const S = [-1198.6, y + 1.3, 138.2], E1 = [-1198.9, 17.4, 140], E2 = [-1199.7, 20.4, 142.2], B = [-1200.2, 19.1, 142.9]; bar(S, E1, 0.2, 0.17, 4, "#e4613f"); bar(E1, E2, 0.16, 0.13, 4, "#e4613f"); bar(E2, B, 0.09, 0.08, 4, "#3a3d40"); use(world, () => { box(-1201, -1199.3, 18.75, 18.87, 142.5, 143.4, "#3a3d40"); box(-1201, -1199.3, 19.75, 19.83, 142.5, 142.56, ORANGE); box(-1201, -1199.3, 19.75, 19.83, 143.34, 143.4, ORANGE); for (const x of [-1201, -1199.36]) for (const z of [142.5, 143.34]) box(x, x + 0.06, 18.87, 19.75, z, z + 0.06, ORANGE, "ut"); }); }

  // ---- the covered span that will go across, lying on the fill beside the platform
  { use(world, () => flat(PAD, FILL, "#a09a91")); PAD.forEach((p, i) => { const q = PAD[(i + 1) % PAD.length]; if (i < 2) return; const out = v => { const c = [-1202.5, 163], l = Math.hypot(v[0] - c[0], v[1] - c[1]), k = 1 + 3.2 / l; return [c[0] + (v[0] - c[0]) * k, c[1] + (v[1] - c[1]) * k]; }; q4(V(out(p), over(-0.15)), V(out(q), over(-0.15)), V(q, FILL), V(p, FILL), "#8f8880"); });
    const F = line(...SPAN), L = F.len, D = 3.45; use(F, () => { box(-0.35, L + 0.35, 16.9, 17.75, -D - 0.3, 0.3, "#e9ebe9"); box(-0.35, L + 0.35, 17.28, 17.32, 0.3, 0.335, "#b6bab9", "b"); box(0, L, 13.55, 14, -D, 0, "#dcdedc", "u"); for (const x of [2, L / 3, L * 2 / 3, L - 3]) box(x, x + 1, FILL, 13.56, -D + 0.2, -0.2, "#6f665b", "ut"); for (let i = 0; i < 8; i++) pic(L * i / 8, L * (i + 1) / 8, 13.97, 16.92, 0.012, A.truss); q4(K.at(0, 14, -D), K.at(0, 14, 0), K.at(0, 16.9, 0), K.at(0, 16.9, -D), "#8f9492"); q4(K.at(L, 14, 0), K.at(L, 14, -D), K.at(L, 16.9, -D), K.at(L, 16.9, 0), "#8f9492"); }); use(line(on(F, L, -D), on(F, 0, -D)), () => { for (let i = 0; i < 8; i++) pic(L * i / 8, L * (i + 1) / 8, 13.97, 16.92, 0.012, A.truss); }); }

  // ---- the island: the canopy on pairs of white posts, black where the platform will come up round them, the netting round its edge, and the block walls at its north end
  { const y0 = 15.92, y1 = 16.2, n = 10, R = [...ROOF_E, ...[...ROOF_W].reverse()]; for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(...ROOF_E, i / n), at(...ROOF_E, (i + 1) / n), at(...ROOF_W, (i + 1) / n), at(...ROOF_W, i / n)]; up4(V(a, y1), V(b, y1), V(c, y1), V(d, y1), i % 2 ? "#c2c8cc" : "#cbd0d3"); dn4(V(a, y0), V(b, y0), V(c, y0), V(d, y0), i % 2 ? "#a9b3bd" : "#9eaab6"); } for (let i = 0; i < 4; i++) wall(R[i], R[(i + 1) % 4], y0, y1, "#a9b6c4");
    const c = [-1170.6, 109], out = R.map(p => [p[0] + Math.sign(p[0] - c[0]) * 0.06, p[1] + Math.sign(p[1] - c[1]) * 0.06]); hang([...out, out[0]], 5.52, y1 - 0.03, y1 + 1.4, A.net);
    for (const z of POSTS) { const E = [mix(-1168.5, -1170.4, (z - 83) / 51), z], W = [E[0] - 1.75, z], ex = [xAt(ROOF_E, z) - 0.15, z], wx = [xAt(ROOF_W, z) + 0.15, z]; for (const p of [E, W]) { post(p, over(-0.3), 14.25, 0.34, "#26272a"); post(p, 14.25, 15.4, 0.34, WHITE); } tube(E, ex, 15.36, 15.86, 0.11, "#7d8892"); tube(W, wx, 15.36, 15.86, 0.11, "#7d8892"); tube(E, W, 15.36, 15.36, 0.11, "#7d8892"); }
    use(line([-1167.4, 95.3], [-1167.0, 87.7]), () => { const L = 7.61, lo = Math.min(g(-1167.2, 95), g(-1167.2, 88)) - 0.3; box(0, L, lo, 15.5, -2, 0, "#abaeb0", "u"); pic(0, L, 12.1, 15.48, 0.02, A.block); }); }
  // a marquee by the middle frame
  { const [x, z] = [-1173.9, 144.2], s = 1.5, y = 14.15, P = [[x - s, z + s], [x + s, z + s], [x + s, z - s], [x - s, z - s]]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; tri(V(p, y), V(q, y), [x, y + 0.95, z], rgb(i % 2 ? "#f3f3f1" : "#e6e7e6")); wall(p, q, y - 0.22, y, "#ececea"); post([p[0] + (x - p[0]) * 0.03, p[1] + (z - p[1]) * 0.03], over(-0.1), y - 0.02, 0.06, "#c9cccc"); }); }
  // two of the masts for the overhead wires, their arms to the west
  for (const [x, z] of [[-1180.9, 117.9], [-1184.9, 168.1]]) { const y = 19.75; use(world, () => { box(x - 0.14, x + 0.14, g(x, z) - 0.3, y, z - 0.14, z + 0.14, "#a9b0b4", "u"); box(x - 3.2, x + 0.1, y, y + 0.3, z - 0.15, z + 0.15, "#a1a8ac"); }); }
}

export function install(T, m, { kit }) {
  let H = null, seen = null, A = null; const PROBE = [[-1139, 124], [-1157, 143], [-1171, 144], [-1193, 150], [-1201, 170], [-1133, 92], [-1168, 91], [-1176, 262]], probe = () => PROBE.map(p => m.groundAt(...p));
  const draw = () => { const K = kit.kit(m); K.piece(() => K.raise(0, () => site(K, m, kit, A ??= pictures(kit)))); H?.remove?.(); H = m.addParts(K.out); seen = probe(); };
  draw();
  // Go to and the map's tag put you on the concrete by the gate, looking at the sign with the station behind it, and say it's shut
  const s = m.spots?.()?.find(q => q.id === "station"); if (s) { const yaw = Math.atan2(-1131.4 + 1137, 101 - 105.8); s.what = SAYS; s.stand = { x: -1131.4, z: 101, yaw, pitch: 0.05 }; s.look = [-1131.4, 101, yaw]; }
  // the gravel, where you'd stand on it
  const floor = (x, z, g) => x > -1182 && x < -1126 && z > 62 && z < 264 && inside(YARD, x, z) ? g + 0.12 : g;
  // you can't go in: the barriers, the fences and the gate, then the line between the yard and the tracks where it's fenced. And what's solid behind them
  const walls = C => { const run = (P, t) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * t / 2, z = (b[0] - a[0]) / l * t / 2; C.polygon([[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]); } }, box = (F, x0, x1, o0, o1) => C.polygon([kit.on(F, x0, o0), kit.on(F, x1, o0), kit.on(F, x1, o1), kit.on(F, x0, o1)]);
    run(BARRIER, 0.62); run([[-1134.87, 110], [-1133.3, 107.15]], 0.6); run(FENCE, 0.16); run(SERVO, 0.16); run(TRACKSIDE.slice(0, 5), 0.16); run(SOUTH, 0.16); run(WIRE, 0.16); C.polygon([[-1176.55, 267.4], [-1175.5, 267.4], [-1175.4, 268.4], [-1176.4, 268.55]]); run([[-1161.2, 147.8], [-1162.95, 168.2]], 0.16); run([[-1163.4, 171.7], [-1163.75, 174]], 0.16);
    C.polygon(P3ALL); C.polygon(PAD); box(kit.line([-1137.55, 80.07], [-1132.05, 83.64]), -8.6, 6.56, -2.9, 0.1); box(kit.line([-1167.4, 95.3], [-1167.0, 87.7]), 0, 7.61, -2, 0);
    for (const [a, b, legs] of [[[-1158.28, 147.65], [-1157.44, 142.96], [3.9]], [[-1161.7, 147.29], [-1160.95, 142.79], [0, 3.7]], [[-1171.17, 146.48], [-1170.45, 142.18], [0, 3.5]]]) for (const x of legs) box(kit.line(a, b), x, x + 0.86, -0.42, 0.42);
    for (const z of POSTS) { const x = mix(-1168.5, -1170.4, (z - 83) / 51); C.polygon([[x + 0.2, z - 0.2], [x + 0.2, z + 0.2], [x - 1.95, z + 0.2], [x - 1.95, z - 0.2]]); } };
  return { piece: "moorooka-station.mjs", floor, walls, swapped: () => { const now = probe(); if (now.some((y, i) => Math.abs(y - seen[i]) > 0.02)) draw(); }, remove: () => { H?.remove?.(); H = null; } };
}
