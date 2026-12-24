// Moorooka Community Centre, 40 Gainsborough Street: the brick hall with its long red roof, its low wings either side, the house and garage on the same lot, and
// the brick and render wall along the street, in place of the model's one plain box (Ash, 24 December 2026: "Spin up lots of agents to assign work not done yet").
//
// The pictures: walls, doors, windows, signs and the front wall are off Street View from four spots on Gainsborough Street, taken in May 2024. Nothing newer has been
// taken there, and Ash said "Yes if nothing better" to using it (24 December 2026). Roofs, paths and what stands where are off the satellite pictures of 25 September
// and 17 November 2025, which win wherever the two differ. Both measured against the survey's outline. What's a guess is in town3d/README.md, "Moorooka Community Centre".
//
// x: along the front, left to right as you face it (the survey's north east corner is x -0.98). o: out from it to the street, so everything behind it is minus. y: metres above
// sea level.
const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), X = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l: a, X, n: [-X[1], X[0]], len: l }; };
export const F = line([-482.56, 93.8], [-494.86, 91.3]);
export const on = (x, o) => [F.l[0] + F.X[0] * x + F.n[0] * o, F.l[1] + F.X[1] * x + F.n[1] * o];
const off = (x, z) => { const a = x - F.l[0], b = z - F.l[1]; return [a * F.X[0] + b * F.X[1], a * F.n[0] + b * F.n[1]]; };
// walls that face another way, each a line of its own. west(c): the one at x = c, seen from the west, its own x being how far back it goes (-o). east(c): seen
// from the east, its own x being o. back(c): the one at o = c seen from behind, its own x being -x
const west = c => line(on(c, 0), on(c, -1)), east = c => line(on(c, 0), on(c, 1)), back = c => line(on(0, c), on(-1, c));

// the survey's boxes drawn here instead, by the middle of their corners: the hall and the house, the garage, and the shelter in the yard
const GONE = [[-497.03, 109.29], [-514.48, 96.03], [-469.25, 106.25]];
export const gone = (x, z) => GONE.some(([a, b]) => Math.abs(a - x) < 0.6 && Math.abs(b - z) < 0.6);
// and two of its trees: one stands on the yard's open lawn, the other in the row of cypresses
const TREES = [[-475.75, 107.5], [-512, 84.25]];
export const ownTree = (x, z) => TREES.some(([a, b]) => Math.abs(a - x) < 0.5 && Math.abs(b - z) < 0.5);

// and the kerb where the two drives really cross it (the model's crossings are 6 m further east and 14 m further east than they are): what's left of those lengths is drawn here
export const ownKerb = (x, z) => { if (x < -512 || x > -478 || z < 74 || z > 92) return false; const [a, o] = off(x, z); return o > 9.4 && o < 11.6 && ((a > -4.5 && a < -1.4) || (a > 19.2 && a < 28.4)); };
// (the footpath as well where the model stops it for a crossing that isn't there: on a phone it's part of the painted ground, on the lowest setting it's laid on top)
export const ownPath = (x, z) => { if (x < -500 || x > -486 || z < 78 || z > 90) return false; const [a, o] = off(x, z); return a > 7 && a < 16.5 && o > 7.2 && o < 9.4; };

// (the colours are set by what they come out as in the game beside white, against what the pictures show beside white: it darkens them and makes them stronger)
const TAN = "#eab487", TANS = ["#f0b98c", "#ebb283", "#f3c096", "#e6ab7b", "#eeb688"], COURSE = "#d9a076", RED = ["#965d5c", "#915958", "#9b6261", "#935b5a"], REDCAP = "#834b48", WHITE = "#f3f1e8", BOARD = "#efeee8", CREAM = "#f6ecd8", PIER = "#c9886d", PIERS = ["#cd8d72", "#c28066", "#d29478", "#bd7b61"], RENDER = "#eee7c9", STEEL = "#9aa3a8", DARK = "#24282b", GUTTER = "#8b8f8c", CONC = ["#aba69a", "#a6a195", "#b0aba0", "#a8a398"], PAVE = ["#a39d90", "#9e988b", "#a8a295", "#a09a8e", "#a59f93"], SAND = ["#c9ae8e", "#c4a888", "#cdb394", "#c0a483"], FOOT = ["#b7b1a4", "#b4aea1", "#b9b3a6"], SOIL = ["#6b5d49", "#64573f", "#71634c", "#5f5a3c"], KERB = "#b9b6ad", SOFFIT = "#cdc6c2", TIMBER = "#726c64";
// what holds it together: the hall's ridge and eaves (its cross wing's are the same), the flat roofs, its floor, and where its west side and the low front's west end stand
const RIDGE = 39.85, EAVE = 36.02, SLOPE = (RIDGE - EAVE) / 4.65, MID = 6.65, CROSS = -23.4, SIDE = 10.96, EAST = 2.35, END = 9.3, LINK = 19.5, FLOOR = 32.95, FLAT = 35.92, WING = 36.2;
// the front wall's piers, and the stretches of wall between them [from, to, where it steps down]. There's a gate from 5.87 to 7.74 and the drive from 20.75 to 27.24
const PIER_X = [2.55, 5.59, 8.02, 11.35, 14.4, 17.75, 27.52, 30.2, 33.45, 36.2], STREET = 5.2, RUNS = [[2.83, 5.31, 4.05], [8.3, 11.07, 9.62], [11.63, 14.12, 12.95], [14.68, 17.47, 16.1], [18.03, 20.75, 19.4], [27.8, 29.92, 28.87], [30.48, 33.17, 31.8], [33.73, 35.92, 34.8]];
// the ramp from the car park along the front, its steps down to the gate, and the stairs up to the doors on the west side
let top = 32.0, foot = 31.1;  // (where the ramp leaves the car park and where the stairs start, both set from the ground there)
const ramp = x => top + (31.64 - top) * Math.max(0, Math.min(1, (x + 1.8) / 5.5)), steps = x => 31.64 - 0.46 * Math.max(0, Math.min(1, (x - 3.7) / 0.9)), stairs = o => FLOOR - (FLOOR - foot) * Math.max(0, Math.min(1, (o + 17) / 2.3));
// concrete on the ground, four corners each in order round it, and how far over the ground: the drives, the two car parks, the court behind the front wall and the paths. Off the
// satellite pictures, and the photos' ground laid out flat
const R4 = (x0, x1, o0, o1) => [[x0, o0], [x1, o0], [x1, o1], [x0, o1]], UP = 0.045;
const PAVED = [R4(14.65, 27.2, -10.1, 1.9), R4(20.1, 27.2, -13.5, -10.1), R4(27.2, 35.4, -5.2, 1.3), R4(21.1, 27.2, 1.9, 5.6), [[21.1, 5.6], [27.2, 5.6], [29.4, 10.32], [20.1, 10.32]],
  R4(-14.6, -8.6, -4.5, 4.2), R4(-8.6, -0.4, -7.1, 4.2), R4(-0.4, 2.3, 1.9, 4.2), R4(2.3, 7.65, 1.9, 4.95), R4(4.65, 7.65, 0.3, 1.9), [[-6, 4.2], [-2.3, 4.2], [-2.1, 6.5], [-6, 6.5]], [[-6, 6.5], [-2.1, 6.5], [-0.9, 10.75], [-5.9, 10.75]]],
  PATHS = [R4(5.9, 7.65, 4.95, 10.4), R4(7.65, 14.65, 0.3, 0.95), R4(9.35, 14.65, -0.5, 0.3), R4(11.05, 12.4, -15, -0.5)], SANDY = [R4(-2.25, -0.55, -20.95, -7.1), R4(-11.2, -2.25, -20.95, -19.75)];
// what covers the model's own ground where it's wrong: grass over a crossing in front of the wall and one by the east drive, neither of which is there; the footpath through it; soil under the cypresses
const GRASSY = [[7.65, 14.3, 5.35, 7.75], [7.65, 14.3, 8.95, 10.42], [-12.3, -6.02, 4.25, 8.1], [-12.3, -6.02, 9.35, 10.72], [-10.4, -8.72, -7.3, -4.8], [19.7, 21.08, 1.92, 5.05]], LINKED = [[6.4, 7.8], [14.4, 7.6], [14.4, 8.9], [6.4, 9.1]], SOILED = [R4(14.65, 19.7, 1.9, 5.05), R4(27.25, 35.6, 1.3, 5.05)];

// ======== the pictures: painted, not photographed ========
const pictures = ({ paint, shade }) => {
  // bricks and boards as narrow strips, stretched along a wall, so their courses stay smooth from a distance
  const bricks = paint(0.4, 4.8, (q, w, h) => { let r = 0; for (let y = 0; y < h; y += 0.086, r++) { q.R(0, w, y, y + 0.086, TANS[Math.floor(q.rnd() * 5)]); q.R(0, w, y + 0.074, y + 0.086, COURSE); } }, 60);
  const boards = paint(0.4, 3.3, (q, w, h) => { for (let y = 0; y < h; y += 0.15) { q.R(0, w, y, y + 0.15, BOARD); q.R(0, w, y, y + 0.02, "#9da09a"); q.R(0, w, y + 0.02, y + 0.045, "#f3f2ec"); q.R(0, w, y + 0.11, y + 0.15, "#dcdbd3"); } }, 66);
  const slats = paint(2, 1.7, (q, w, h) => { q.R(0, w, 0, h, "#3b3a35"); for (let x = 0.01; x < w; x += 0.111) q.R(x, x + 0.092, 0, h - q.rnd() * 0.03, shade(TIMBER, 0.86 + q.rnd() * 0.3)); }, 44);
  const dark = (q, x0, x1, y0, y1) => { q.R(x0, x1, y0, y1, "#23292c"); q.R(x0, x1, y0 + (y1 - y0) * 0.55, y1, "#2f383c"); q.F([[x0, y0], [x0 + (x1 - x0) * 0.35, y0], [x1, y1], [x0 + (x1 - x0) * 0.6, y1]], "rgba(255,255,255,0.05)"); };
  // the front's wide window: three panes, each with a light along the top
  const wide = paint(3.93, 1.51, (q, w, h) => { q.R(0, w, 0, h, "#f3f2ed"); for (let i = 0; i < 3; i++) { const a = 0.06 + i * (w - 0.06) / 3, b = a + (w - 0.06) / 3 - 0.06; dark(q, a, b, 0.07, h - 0.06); q.R(a, b, h - 0.52, h - 0.48, "#4a4f50"); for (let x = a + 0.1; x < b; x += 0.16) q.R(x, x + 0.03, 0.07, h - 0.54, "rgba(196,190,176,0.10)"); q.R((a + b) / 2 - 0.012, (a + b) / 2 + 0.012, 0.07, h - 0.5, "#3d4243"); } }, 62);
  // the hall's side windows: two sashes of eight panes under a row of three
  const tall = paint(0.86, 1.56, (q, w, h) => { q.R(0, w, 0, h, "#f4f3ee"); for (let i = 0; i < 3; i++) dark(q, 0.08 + i * 0.24, 0.29 + i * 0.24, h - 0.43, h - 0.08); for (const s of [0, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const a = 0.08 + s * 0.36 + i * 0.165, b = 0.08 + j * 0.25; dark(q, a, a + 0.14, b, b + 0.225); } q.R(0.08, w - 0.08, 0.08, h - 0.08, "rgba(214,212,200,0.30)"); }, 70);
  const stripes = (q, w, y0, y1) => { let k = 0; for (let y = y0; y < y1; y += 0.075, k++) q.R(0, w, y, Math.min(y1, y + 0.075), k % 2 ? "#2c4f9e" : "#e5b93a"); };
  const board = paint(1.12, 1.12, (q, w, h) => { q.R(0, w, 0, h, "#9a8b90"); stripes(q, 0.035, 0, h); q.T("Moorooka", 0.13, h - 0.2, 0.13, "#ffffff", { al: "left" }); q.T("Community Centre", 0.13, h - 0.36, 0.13, "#ffffff", { al: "left", max: w - 0.2 }); q.T("40 Gainsborough Street", 0.13, h - 0.5, 0.062, "#ece6e8", { al: "left", wt: 500 }); q.R(0.13, w - 0.1, 0.16, 0.168, "#cfc6c9"); }, 84);
  const totem = paint(0.86, 2.7, (q, w, h) => { q.R(0, w, 0, h, "#2d3236"); stripes(q, 0.05, 0, h - 0.42); q.T("Moorooka", 0.13, h - 0.2, 0.135, "#ffffff", { al: "left", max: w - 0.2 }); q.T("Hall", 0.13, h - 0.36, 0.135, "#ffffff", { al: "left" }); q.L([[0.17, h - 0.72], [0.17, h - 0.58]], 0.022, "#ffffff"); q.L([[0.12, h - 0.63], [0.17, h - 0.575], [0.22, h - 0.63]], 0.022, "#ffffff"); q.R(0.1, w - 0.06, 0.98, 1.74, "#16191b"); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) q.R(0.13 + i * 0.35, 0.44 + i * 0.35, 1.01 + j * 0.24, 1.22 + j * 0.24, ["#cfd6d8", "#e9e7df", "#d9c9a8", "#b9c7cf", "#e3e1da", "#c8d0c2"][i * 3 + j]); }, 76);
  const blue = paint(0.92, 1.07, (q, w, h) => { q.R(0, w, 0, h, "#2459b0"); stripes(q, 0.035, 0, h); for (const [t, y] of [["MOOROOKA", 0.92], ["COMMUNITY CENTRE", 0.77], ["CENTRE PATRONS", 0.52], ["ONLY", 0.37]]) q.T(t, 0.08, y, 0.105, "#ffffff", { al: "left", max: w - 0.14 }); }, 84);
  // doors: glass in a grey frame, a pair of plain white ones, and the number on the letterbox
  const glass = paint(0.98, 2.22, (q, w, h) => { q.R(0, w, 0, h, "#a9adae"); q.R(0.08, w - 0.08, 0.05, h - 0.09, "#c2c5c5"); dark(q, 0.17, w - 0.17, 1.12, h - 0.17); dark(q, 0.17, w - 0.17, 0.12, 0.9); q.R(0.3, w - 0.3, 1.62, 1.76, "#e9ebea"); }, 56);
  const pair = paint(1.9, 2.4, (q, w, h) => { q.R(0, w, 0, h, "#dedcd2"); for (const x of [0.02, w / 2, w - 0.02]) q.R(x - 0.014, x + 0.014, 0, h, "#8f918b"); q.R(0.05, w - 0.05, h * 0.42, h * 0.42 + 0.02, "#b9b8ae"); q.R(w / 2 - 0.13, w / 2 - 0.07, 1.0, 1.16, "#6b6f70"); }, 44);
  const grass = [0, 1, 2].map(k => paint(1.7, 1.7 + k * 0.001, (q, w, h) => { q.R(0, w, 0, h, "#517034"); for (let i = 0; i < 90 + k * 14; i++) { const x = q.rnd() * w, y = q.rnd() * h, a = q.rnd() * 3.2, l = 0.08 + q.rnd() * 0.2; q.L([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5]], 0.035 + q.rnd() * 0.03, ["rgba(100,133,64,0.55)", "rgba(66,94,40,0.55)", "rgba(92,122,58,0.55)", "rgba(72,102,44,0.55)"][i % 4]); } }, 38));
  const bay = paint(1.2, 1.2, (q, w, h) => { q.R(0, w, 0, h, "#2f63ad"); q.O(0.55, 0.42, 0.24, 0.24, "#eef0ef"); q.O(0.55, 0.42, 0.18, 0.18, "#2f63ad"); q.O(0.5, 0.98, 0.075, 0.075, "#eef0ef"); q.L([[0.5, 0.86], [0.52, 0.56], [0.78, 0.56], [0.9, 0.26]], 0.07, "#eef0ef"); q.L([[0.52, 0.74], [0.74, 0.74]], 0.05, "#eef0ef"); }, 34);
  const forty = paint(0.3, 0.2, (q, w, h) => { q.R(0, w, 0, h, "#2a2a28"); q.T("40", w / 2, h / 2, 0.15, "#f3f1ea"); }, 90);
  // the house: a window half behind its security screen, the green front door with its side lights, the garage's roller door
  const screen = (q, x0, x1, y0, y1) => { q.R(x0, x1, y0, y1, "#5c554a"); for (let d = -2; d < 3; d += 0.1) { q.L([[x0 + d, y0], [x0 + d + (y1 - y0), y1]], 0.012, "#a99f8b"); } };
  const house = paint(1.2, 0.95, (q, w, h) => { q.g.save(); q.g.beginPath(); q.g.rect(0, 0, q.g.canvas.width, q.g.canvas.height); q.g.clip(); q.R(0, w, 0, h, "#efe9da"); screen(q, w / 2, w - 0.05, 0.05, h - 0.05); q.R(0, w / 2, 0, h, "#efe9da"); q.R(0.05, w / 2 - 0.03, 0.05, h - 0.05, "#97a4a6"); q.R(0.05, w / 2 - 0.03, 0.05, 0.4, "#b9c1bf"); q.g.restore(); }, 60);
  const entry = paint(2.5, 2.05, (q, w, h) => { q.R(0, w, 0, h, "#24493c"); for (const [a, b] of [[0.08, 0.6], [w - 0.6, w - 0.08]]) { dark(q, a, b, 0.7, h - 0.12); q.R(a, b, 0.1, 0.6, "#2f5a4a"); } q.R(0.72, w - 0.72, 0, h - 0.1, "#1a1e1f"); q.R(w / 2 - 0.02, w / 2 + 0.02, 0, h - 0.1, "#30373a"); }, 48);
  const roller = paint(5.4, 2.1, (q, w, h) => { q.R(0, w, 0, h, "#e4d8be"); for (let y = 0; y < h; y += 0.14) q.R(0, w, y, y + 0.025, "#c3b697"); }, 26);
  return { grass, bricks, boards, slats, wide, tall, board, totem, blue, glass, pair, bay, forty, house, entry, roller };
};

// what everything below is drawn with: K is the town's kit, on the front's line
const tools = (K, P) => {
  const { at, tri, q4, up4, dn4, box, face, use, G, rnd, pick } = K, V = p => at(p[0], p[1], p[2]), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // a wall's face in bricks or boards: on the line L from s0 to s1, h out from it
  const skin = (L, s0, s1, y0, y1, cv, h = 0) => use(L, () => face([at(s0, y0, h), at(s1, y0, h), at(s1, y1, h), at(s0, y1, h)], cv));
  // the same for the end of a gable: its foot from s0 to s1 at y0, its top at (sm, y1)
  const gable = (L, s0, s1, y0, sm, y1, cv, h = 0) => use(L, () => { const C = at(sm, y1, h); face([at(s0, y0, h), at(s1, y0, h), C, C], cv); });
  // an iron roof between its eave (a to b) and its ridge (d to c), [x, y, o] each, ribbed from one to the other
  const iron = (a, b, c, d, n, cols = RED) => { for (let i = 0; i < n; i++) up4(V(mix(a, b, i / n)), V(mix(a, b, (i + 1) / n)), V(mix(d, c, (i + 1) / n)), V(mix(d, c, i / n)), cols[(i * 3) % cols.length]); };
  // the white boards up a gable's edge on the line L, from [s, y] to [s, y] to [s, y], d deep, with a red edge over them
  const barge = (L, pts, d = 0.27, hex = WHITE) => use(L, () => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], Q = (p, y, h) => at(p[0], p[1] + y, h); q4(Q(a, -d, 0), Q(b, -d, 0), Q(b, 0, 0), Q(a, 0, 0), hex); dn4(Q(a, -d, 0), Q(b, -d, 0), Q(b, -d, -0.07), Q(a, -d, -0.07), "#c9c7bd"); q4(Q(a, 0, 0.02), Q(b, 0, 0.02), Q(b, 0.07, 0.02), Q(a, 0.07, 0.02), REDCAP); } });
  // a flat roof: a white edge all round with a red cap on it, its red iron just below the edge, and its underside. x0..x1, o0..o1, its edge from y0 up to y1
  const flat = (x0, x1, o0, o1, y0, y1, no = "") => { const t = 0.09, e = (a, b, c, d) => { box(a, b, y0, y1, c, d, WHITE, "t"); box(a - 0.02, b + 0.02, y1, y1 + 0.05, c - 0.02, d + 0.02, REDCAP, "u"); };
    if (!no.includes("f")) e(x0, x1, o1 - t, o1); if (!no.includes("b")) e(x0, x1, o0, o0 + t); if (!no.includes("l")) e(x0, x0 + t, o0 + t, o1 - t); if (!no.includes("r")) e(x1 - t, x1, o0 + t, o1 - t);
    const g = k => no.includes(k) ? 0 : 0.05, a0 = x0 + g("l"), a1 = x1 - g("r"), b0 = o0 + g("b"), b1 = o1 - g("f"); dn4(at(a0, y0 + 0.04, b0), at(a1, y0 + 0.04, b0), at(a1, y0 + 0.04, b1), at(a0, y0 + 0.04, b1), "#dcdad1"); K.deck(a0, a1, b0, b1, y1 + 0.02, RED[0], 2.2); };
  // concrete on the ground between four corners [x, o] in order round it, cut up so that it follows the ground and no bump comes through
  const sheet = (A, B, C, E, cols = PAVE, up = 0.045, step = 1.8) => K.raise(0, () => { const l = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round((l(A, B) + l(E, C)) / 2 / step)), m = Math.max(1, Math.round((l(A, E) + l(B, C)) / 2 / step)), Q = (i, j) => { const [x, o] = mix(mix(A, B, i / n), mix(E, C, i / n), j / m); return at(x, G(x, o) + up, o); }, D = p => [p[0], p[1] - 0.2, p[2]];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { up4(Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1), cols[(i * 7 + j * 3) % cols.length]); for (const [a, b, on_] of [[Q(i, j), Q(i + 1, j), !j], [Q(i, j + 1), Q(i + 1, j + 1), j === m - 1], [Q(i, j), Q(i, j + 1), !i], [Q(i + 1, j), Q(i + 1, j + 1), i === n - 1]]) if (on_) q4(D(a), D(b), b, a, "#8f8c82"); } });
  // grass over what the model has there, painted to go with its own
  const lawn = (x0, x1, o0, o1, up = 0.025) => K.raise(up, () => { const n = Math.max(1, Math.round((x1 - x0) / 1.7)), m = Math.max(1, Math.round((o1 - o0) / 1.7)), Q = (i, j) => { const x = x0 + (x1 - x0) * i / n, o = o0 + (o1 - o0) * j / m; return at(x, G(x, o), o); }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) face([Q(i, j + 1), Q(i + 1, j + 1), Q(i + 1, j), Q(i, j)], P.grass[(i + j * 2) % 3]); });
  // a steel rail along a line of points, r thick, three sides
  const pipe = (pts, r = 0.022, c = STEEL) => K.plain(() => { for (let i = 0; i + 1 < pts.length; i++) K.bar(V(pts[i]), V(pts[i + 1]), r, r, 4, c); });
  // broad pale green leaves in a rosette, as in the planter
  const rosette = (x, o, y, s) => { const C = ["#7fa356", "#6c9348", "#91b266", "#5c843e"], a0 = rnd() * 6; for (let i = 0; i < 13; i++) { const a = a0 + i * 2.4, r = (0.2 + 0.32 * i / 13) * s, h = (0.5 - 0.42 * i / 13 + rnd() * 0.08) * s, w = 0.09 * s, c = Math.cos(a), k = Math.sin(a), p = at(x, y, o); tri([p[0] - k * w, y + h * 0.35, p[2] + c * w], [p[0] + k * w, y + h * 0.35, p[2] - c * w], [p[0] + c * r, y + h, p[2] + k * r], KIT.rgb(C[i % 4])); } };
  // a cypress like the ones here, h tall and w across: a fat bell with a round top, streaked up and down, its sprays standing off it
  const BELL = [[0, 0.4], [0.12, 0.48], [0.3, 0.5], [0.5, 0.46], [0.68, 0.38], [0.83, 0.27], [0.94, 0.14], [1, 0]], LEAF = ["#47562c", "#3d4b26", "#536430", "#354221", "#4b5b2a"].map(KIT.rgb), TIPS = ["#506130", "#586a34", "#4a5a2b"].map(KIT.rgb);
  const cypress = (x, o, h, w, n = 11, sprays = 60) => { const y = G(x, o) - 0.05, p = at(x, y, o), W = Array.from({ length: n }, () => 0.94 + rnd() * 0.12), S = Array.from({ length: n }, () => Math.floor(rnd() * 5)), wide = t => { let j = 0; while (j < BELL.length - 2 && t > BELL[j + 1][0]) j++; const [u, v] = [BELL[j], BELL[j + 1]]; return u[1] + (v[1] - u[1]) * (t - u[0]) / (v[0] - u[0]); };
    const R = BELL.map(([t, r]) => W.map((k, i) => { const a = i / n * 6.2832, d = r * w * k * (0.97 + rnd() * 0.06); return [p[0] + Math.cos(a) * d, y + h * t, p[2] + Math.sin(a) * d]; }));
    K.plain(() => { for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, c = LEAF[(S[i] + (rnd() < 0.25 ? 1 : 0)) % 5]; tri(R[j][i], R[j + 1][i], R[j][k], c); if (j < R.length - 2) tri(R[j][k], R[j + 1][i], R[j + 1][k], c); }
      for (let i = 0; i < sprays; i++) { const t = 0.05 + rnd() * 0.83, a = rnd() * 6.2832, d = wide(t) * w * 0.98, c = Math.cos(a), k = Math.sin(a), q = 0.07 + rnd() * 0.05, u = 0.15 + rnd() * 0.13, f = wide(t + u / h) * w + 0.03 + rnd() * 0.05; tri([p[0] + c * d - k * q, y + h * t, p[2] + k * d + c * q], [p[0] + c * d + k * q, y + h * t, p[2] + k * d - c * q], [p[0] + c * f, y + h * t + u, p[2] + k * f], TIPS[i % 3]); } }); };
  return { V, skin, gable, iron, barge, flat, sheet, lawn, pipe, rosette, cypress, P };
};
let KIT = null;

// ======== the front, on its own so more can go on it without touching the rest: Street View, May 2024 ========
function hallFront(K, D) { const { at, tri, q4, box } = K, { P, skin, gable, pipe, rosette } = D, lo = 30.6, W = -0.7;
  // bricks along the front of the low part and round its corners, the pier at its west end, two vents
  skin(F, -0.3, END, lo, 35.42, P.bricks, W); skin(west(END), 0.7, 3.1, lo, 35.42, P.bricks); box(8.96, END + 0.01, 30.8, 35.38, W - 0.1, W + 0.28, TAN, "bt"); skin(F, 8.96, END + 0.01, lo, 35.4, P.bricks, W + 0.3);
  for (const x of [0.67, 7.97]) q4(at(x, 33.13, W + 0.014), at(x + 0.21, 33.13, W + 0.014), at(x + 0.21, 33.27, W + 0.014), at(x, 33.27, W + 0.014), "#7e3c2c");
  // the wide window over its brick sill, and the name board
  box(4.63, 8.68, 33.79, 35.38, W - 0.02, W + 0.045, WHITE, "b"); K.pic(4.66, 8.65, 33.82, 35.35, W + 0.062, P.wide); box(4.59, 8.72, 33.67, 33.785, W - 0.02, W + 0.1, "#cf9468", "b");
  box(1.77, 2.88, 33.27, 34.44, W - 0.02, W + 0.045, "#85777b", "b"); K.pic(1.78, 2.87, 33.28, 34.43, W + 0.062, P.board);
  // the gable behind it: bricks either side of a tall white panel with a dark slot low down on each side
  const g = -3.1, a0 = 5.86, a1 = 7.37, under = x => RIDGE - 0.1 - SLOPE * Math.abs(x - MID); gable(F, MID - 4.53, a0, 35.9, a0, under(a0), P.bricks, g); gable(F, a1, MID + 4.53, 35.9, a1, under(a1), P.bricks, g); skin(F, END - 0.05, SIDE, lo, 35.92, P.bricks, g);
  { const c = KIT.rgb("#dedacf"), Q = (x, y) => at(x, y, g + 0.012), a = Q(a0 - 0.03, 35.9), b = Q(a1 + 0.03, 35.9), d = Q(a1 + 0.03, under(a1 + 0.03)), e = Q(MID, RIDGE - 0.1), f = Q(a0 - 0.03, under(a0 - 0.03)); tri(a, b, d, c); tri(a, d, e, c); tri(a, e, f, c); for (const x of [a0, a1 - 0.16]) q4(at(x, 35.95, g + 0.03), at(x + 0.16, 35.95, g + 0.03), at(x + 0.16, 37.21, g + 0.03), at(x, 37.21, g + 0.03), "#33251e"); for (const x of [a0 + 0.17, a1 - 0.19]) q4(at(x, 35.95, g + 0.022), at(x + 0.02, 35.95, g + 0.022), at(x + 0.02, 39.15, g + 0.022), at(x, 39.15, g + 0.022), "#c5c1b5"); }
  // the planter along its foot: white render, a course of bricks on end, and the plants
  box(3.8, 8.99, 30.5, 31.95, W - 0.02, 0.2, "#f3f1ea", "bt"); box(3.77, 9.02, 31.95, 32.09, 0.06, 0.24, "#cf9a74"); for (const x of [3.8, 8.85]) box(x, x + 0.14, 31.95, 32.09, W, 0.08, "#cf9a74"); q4(at(3.83, 31.99, 0.1), at(8.95, 31.99, 0.1), at(8.95, 31.99, W), at(3.83, 31.99, W), "#5a4738"); for (let i = 0; i < 9; i++) rosette(4.16 + i * 0.56 + (i % 2) * 0.1, -0.2 + (i % 3) * 0.12, 32.0, 0.95 + (i % 4) * 0.12);
  // the ramp from the car park with its rails, and three steps down to the gate's path
  { const o0 = 0.35, o1 = 1.85, T = (x, o) => at(x, ramp(x), o); for (let i = 0; i < 4; i++) { const a = -1.8 + i * 1.375, b = a + 1.375; q4(T(a, o1), T(b, o1), T(b, o0), T(a, o0), CONC[i % 4]); q4(at(a, 30.9, o1), at(b, 30.9, o1), T(b, o1), T(a, o1), "#9b988d"); q4(at(b, 30.9, o0), at(a, 30.9, o0), T(a, o0), T(b, o0), "#9b988d"); } q4(at(-1.8, 30.9, o0), at(-1.8, 30.9, o1), T(-1.8, o1), T(-1.8, o0), "#9b988d");
    for (let i = 0; i < 3; i++) box(3.7 + i * 0.3, 4.0 + i * 0.3, 30.7, 31.64 - (i + 1) * 0.15 + 0.07, o0, o1, CONC[i], "ubl");
    const R = x => ramp(x) + 0.95; pipe([[-2.0, R(-1.8) - 0.28, o1], [-2.15, R(-1.8) - 0.14, o1], [-2.0, R(-1.8), o1], [3.62, R(3.62), o1], [3.62, R(3.62), 1.0]], 0.026); pipe([[-1.75, R(-1.75) - 0.42, o1], [3.62, R(3.62) - 0.42, o1], [3.62, R(3.62) - 0.42, 1.0]], 0.02); for (const x of [-1.75, 0.05, 1.85, 3.62]) pipe([[x, ramp(x) - 0.1, o1], [x, R(x), o1]], 0.024); pipe([[3.62, ramp(3.62), 1.0], [3.62, R(3.62), 1.0]], 0.024);
    for (const o of [0.5, 1.75]) pipe([[3.85, 31.7, o], [3.72, 32.5, o], [4.75, 31.95, o], [4.75, 31.2, o]], 0.024, "#cdd3d6"); } }

// ======== the hall behind it: its roof is the satellite's (September and November 2025), its west side Street View's ========
function hall(K, D) { const { at, q4, dn4, box, use, pic, G } = K, { P, skin, gable, iron, barge, flat, pipe } = D, E0 = MID - 4.65, E1 = MID + 4.65, N = CROSS + 4.65, SO = CROSS - 4.65, X0 = -0.35, X1 = 12.95;
  // the long roof back from the street, and where it runs into the one across it
  for (const e of [E0, E1]) { iron([e, EAVE, -2.45], [e, EAVE, N], [MID, RIDGE, N], [MID, RIDGE, -2.45], 26); iron([e, EAVE, N], [MID, RIDGE, CROSS], [MID, RIDGE, CROSS], [MID, RIDGE, N], 7); }
  for (const [a, b, n, ya, yb] of [[X0, E0, 4, EAVE, EAVE], [E0, MID, 7, EAVE, RIDGE], [MID, E1, 7, RIDGE, EAVE], [E1, X1, 3, EAVE, EAVE]]) iron([a, ya, CROSS + (RIDGE - ya) / SLOPE], [b, yb, CROSS + (RIDGE - yb) / SLOPE], [b, RIDGE, CROSS], [a, RIDGE, CROSS], n); iron([X0, EAVE, SO], [X1, EAVE, SO], [X1, RIDGE, CROSS], [X0, RIDGE, CROSS], 22);
  K.bar(at(MID, RIDGE + 0.03, -2.45), at(MID, RIDGE + 0.03, CROSS), 0.09, 0.09, 4, REDCAP); K.bar(at(X0, RIDGE + 0.03, CROSS), at(X1, RIDGE + 0.03, CROSS), 0.09, 0.09, 4, REDCAP);
  // the front gable's overhang and white boards, and the two gables across the back
  { const y = 0.1; for (const e of [E0, E1]) K.plain(() => dn4(at(e, EAVE - y, -3.12), at(e, EAVE - y, -2.45), at(MID, RIDGE - y, -2.45), at(MID, RIDGE - y, -3.12), SOFFIT)); use(line(on(0, -2.45), on(1, -2.45)), () => barge(line(on(0, -2.45), on(1, -2.45)), [[E0, EAVE], [MID, RIDGE], [E1, EAVE]], 0.33)); }
  for (const [L, s] of [[west(X1), -1], [east(X0), 1]]) barge(L, (s < 0 ? [N, CROSS, SO] : [SO, CROSS, N]).map((o, i) => [s * o, i === 1 ? RIDGE : EAVE])); gable(west(12.5), 0.2 - N, -0.2 - SO, 36.06, -CROSS, 39.45, P.boards); gable(east(0.1), SO + 0.2, N - 0.2, 36.0, CROSS, 39.45, P.boards);
  for (const x of [X0, X1]) { const w = x === X0 ? 0.12 : 12.48; for (const o of [N, SO]) K.plain(() => dn4(at(x, EAVE - 0.1, o), at(w, EAVE - 0.1, o), at(w, RIDGE - 0.1, CROSS), at(x, RIDGE - 0.1, CROSS), SOFFIT)); }
  // under its eaves: over the doors on the west side, and the boards that close it off at the back over the lower roof
  dn4(at(E1, EAVE - 0.08, N), at(X1, EAVE - 0.08, N), at(X1, EAVE - 0.08, -LINK), at(E1, EAVE - 0.08, -LINK), "#d5d2c7"); box(SIDE, 12.6, 35.6, EAVE - 0.08, -LINK - 0.05, -LINK + 0.005, "#e2e0d6", "tub"); box(E1 + 0.1, X1, EAVE - 0.1, EAVE + 0.01, N - 0.01, N + 0.1, GUTTER); box(0, 12.5, 35.2, 36.32, SO + 0.42, SO + 0.52, BOARD, "tu");
  // the west side: a corner of brick, then white boards up on a slatted base, five tall windows, a small one, and a grey door at the top of the stairs
  { const L = west(SIDE), foot = 32.68, end = LINK - 0.02; skin(L, 3.1, 3.62, 30.6, 35.95, P.bricks); skin(L, 3.62, end, foot, 35.95, P.boards); use(L, () => { dn4(at(3.1, 35.94, 0), at(18.7, 35.94, 0), at(18.7, 35.94, 0.35), at(3.1, 35.94, 0.35), "#d5d2c7"); box(2.6, 18.72, 35.9, 36.03, 0.33, 0.45, GUTTER); q4(at(3.62, foot, -0.12), at(end, foot, -0.12), at(end, foot, 0.01), at(3.62, foot, 0.01), "#6b6b62");
      const k = (end - 3.62) / 8; for (let i = 0; i < 8; i++) K.face([at(3.62 + i * k, 30.5, -0.12), at(3.62 + (i + 1) * k, 30.5, -0.12), at(3.62 + (i + 1) * k, foot, -0.12), at(3.62 + i * k, foot, -0.12)], P.slats); box(3.68, 4.38, 30.6, 32.6, -0.1, 0.03, "#7d8385", "b");
      for (const s of [4.35, 6.65, 9.39, 12.2, 14.91]) { box(s - 0.45, s + 0.45, 34.22, 35.84, -0.02, 0.05, WHITE, "b"); pic(s - 0.43, s + 0.43, 34.25, 35.81, 0.066, P.tall); box(s - 0.52, s + 0.52, 34.14, 34.2, -0.02, 0.12, WHITE, "b"); }
      box(17.1, 17.95, 35.2, 35.76, -0.02, 0.04, WHITE, "b"); q4(at(17.16, 35.26, 0.055), at(17.89, 35.26, 0.055), at(17.89, 35.7, 0.055), at(17.16, 35.7, 0.055), DARK); box(17.2, 18.0, FLOOR, 34.86, -0.02, 0.05, "#5f676a", "b"); box(13.6, 13.98, 33.76, 34.02, -0.02, 0.13, "#4a4a44", "b"); for (const s of [5.5, 18.42]) pipe([[s, 35.92, 0.37], [s, 35.6, 0.09], [s, 31.4, 0.09]], 0.045, WHITE); }); }
  // its east side, seen in the gap between the two low parts; and the plain back of it all, a lower roof along it
  skin(east(EAST), -13.9, -4.6, 31.4, 35.95, P.boards); { const o0 = -30.2, o1 = -27.6; K.slope(-0.3, 12.65, o1, 35.75, o0, 35.3, RED, 0.9); box(-0.2, 12.55, 30.9, 35.25, o0 + 0.25, o1, BOARD, "tu"); }
  // the low part in front: its flat roof runs back down the east side. White doors there, between brick piers on a white base
  flat(-0.97, 2.2, -6.5, 0.02, 35.37, FLAT, "r"); flat(2.2, 9.92, -3.12, 0.02, 35.37, FLAT, "lb"); { const L = east(-0.3); skin(L, -4.6, -0.7, 31.2, 35.42, P.bricks); use(L, () => { box(-4.62, -0.86, 31.3, 32.92, -0.02, 0.03, "#eceae2", "b"); box(-2.77, -0.86, 31.95, 35.4, -0.02, 0.045, "#d9d7cd", "b"); pic(-2.76, -0.87, 32.2, 35.0, 0.062, P.pair); box(-2.2, -2.0, 34.8, 35.15, 0.04, 0.16, "#4a4a44", "b"); }); skin(back(-4.6), -EAST, 0.3, 31.2, 35.42, P.bricks); }
  // the timber gate across the gap
  box(-0.7, EAST - 0.02, 31.8, 34.35, -6.98, -6.92, "#ac8470", "u"); for (let i = 0; i < 7; i++) q4(at(-0.62 + i * 0.44, 31.9, -6.9), at(-0.6 + i * 0.44, 31.9, -6.9), at(-0.6 + i * 0.44, 34.33, -6.9), at(-0.62 + i * 0.44, 34.33, -6.9), "#8a6552"); }

// ======== the low wings: the meeting room to the east and the link to the west ========
function wings(K, D) { const { at, q4, box, use, pic, G } = K, { P, skin, flat, pipe } = D;
  // the second low part, bricks with a white line round them, and its windows
  flat(-1.05, 2.2, -20.2, -13.1, 35.4, 35.95, "rb"); { const L = east(-0.35), n = -14.0; skin(L, -21.0, n, 31.3, 35.44, P.bricks); skin(F, -0.35, EAST, 31.3, 35.44, P.bricks, n); use(L, () => { box(-21, n + 0.03, 33.74, 33.82, -0.02, 0.035, "#e8e4d8", "b"); box(-17.7, -16.5, 34.1, 35.52, -0.02, 0.05, WHITE, "b"); q4(at(-17.62, 34.18, 0.066), at(-16.58, 34.18, 0.066), at(-16.58, 35.44, 0.066), at(-17.62, 35.44, 0.066), "#4b565a"); }); box(-0.38, EAST - 0.02, 33.74, 33.82, n - 0.02, n + 0.035, "#e8e4d8", "b"); box(0.45, EAST - 0.03, 34.5, 35.42, n - 0.02, n + 0.05, WHITE, "b"); for (let i = 0; i < 3; i++) for (const [a, b] of [[34.56, 35.0], [35.06, 35.36]]) q4(at(0.51 + i * 0.61, a, n + 0.066), at(1.06 + i * 0.61, a, n + 0.066), at(1.06 + i * 0.61, b, n + 0.066), at(0.51 + i * 0.61, b, n + 0.066), "#3c4649"); }
  // the meeting room: a flat roof, pale panels with a corner of brick, a glass door and a white pair, and the plinth where the ground falls
  { const w = -21.0; flat(-11.53, 0.05, -29.6, -20.2, 35.7, WING, "r"); box(-11.4, 0.1, 31.6, 35.74, -29.2, w, "#e3e0d5", "tu"); skin(F, -11.42, -10.93, 32.98, 35.72, P.bricks, w + 0.02); skin(east(-11.42), -29.2, w + 0.02, 32.98, 35.72, P.bricks); box(-11.44, -8.6, 31.7, 32.98, w - 0.05, w + 0.06, "#8f8c81", "u"); for (let x = -10; x < -0.5; x += 1.22) q4(at(x, 32.9, w + 0.02), at(x + 0.03, 32.9, w + 0.02), at(x + 0.03, 35.7, w + 0.02), at(x, 35.7, w + 0.02), "#b5b2a7");
    pic(-5.02, -4.06, FLOOR, 35.2, w + 0.035, P.glass); pic(-2.22, -0.38, 32.86, 35.24, w + 0.035, P.pair); box(-5.5, -5.36, 33.86, 34.06, w, w + 0.05, "#33383a", "b"); }
  // the link: pale panels over bricks, two doors, and its flat roof stepping past the end of it
  { const w = -LINK, b = 33.41; flat(12.55, 19.85, -28.6, -18.95, 35.65, WING, "l"); box(SIDE, 19.28, 31.0, 35.7, -28.4, w, "#e2e0d6", "tu"); skin(F, 12.64, 19.28, 30.4, b, P.bricks, w + 0.02); skin(west(19.28), -w, 28.4, 30.4, b, P.bricks, 0.02); box(12.6, 19.33, b, b + 0.05, w, w + 0.035, "#b9b6aa", "b"); for (let i = 0; i < 8; i++) q4(at(12.66 + i * 0.83, b + 0.05, w + 0.015), at(12.69 + i * 0.83, b + 0.05, w + 0.015), at(12.69 + i * 0.83, 35.66, w + 0.015), at(12.66 + i * 0.83, 35.66, w + 0.015), "#b7b5aa");
    box(SIDE + 0.04, 11.75, FLOOR, 34.9, w - 0.02, w + 0.05, "#5f676a", "b"); box(11.79, 12.6, FLOOR, 34.92, w - 0.02, w + 0.03, "#d6d4ca", "b"); for (const x of [11.2, 15.64]) box(x, x + 0.25, 35.03, 35.32, w, w + 0.14, "#4a4a44", "b");
    // the ends of both flat roofs, where they run in under the hall's back eaves
    for (const [a, b, o, y] of [[-0.04, 0.045, -29.53, 35.7], [12.46, 12.6, -28.53, 35.65]]) { box(a, b, y, WING, o, -28.06, WHITE, "t"); box(a - 0.02, b + 0.02, WING, WING + 0.05, o + 0.04, -28.06, REDCAP, "u"); box(a, b, 35.5, 35.98, -28.06, -27.5, WHITE); }
    // the stairs up to those doors: a landing on posts, eight treads, and rails
    const f = -17, e = -14.7, x0 = SIDE + 0.02, x1 = 14.5, [a, c] = [12.8, 14.02], L = FLOOR; box(x0, x1, L - 0.13, L, w, f, "#878c8c"); for (let i = 0; i < 10; i++) { const o = f + (e - f) * (i + 0.5) / 10, y = stairs(o); box(a + 0.02, c - 0.02, y - 0.05, y, o - 0.118, o + 0.118, "#8d9292", "b"); }
    for (const x of [a, c]) { q4(at(x, stairs(f) - 0.3, f), at(x, stairs(e) - 0.2, e), at(x, stairs(e) + 0.02, e), at(x, stairs(f), f), "#747a7b"); pipe([[x, L + 0.95, f], [x, stairs(e) + 0.95, e], [x, stairs(e) - 0.1, e]], 0.024); pipe([[x, L + 0.5, f], [x, stairs(e) + 0.5, e]], 0.018); }
    for (const [p, q] of [[x0 + 0.03, a], [c, x1 - 0.03]]) for (const h of [0.5, 0.95]) pipe([[p, L + h, f - 0.02], [q, L + h, f - 0.02]], 0.022); for (const h of [0.5, 0.95]) pipe([[x1 - 0.03, L + h, f - 0.02], [x1 - 0.03, L + h, w]], 0.022); for (const x of [x0 + 0.03, a, c, x1 - 0.03]) pipe([[x, G(x, f) - 0.1, f - 0.02], [x, L + 0.95, f - 0.02]], 0.028); } }

// ======== the house at the back of the west drive, its garage, and the paling fence between them. Kept simpler: it stands 20 m and more from the footpath ========
function house(K, D) { const { at, q4, tri, box, use, pic, G } = K, { P, skin, iron, pipe } = D, EV = "#3c4a3c";
  // the house: two storeys under a square roof that comes to a point
  { const x0 = 21.1, x1 = 32.7, o0 = -27.5, o1 = -14.2, y = 36.1, A = [26.9, 38.85, -20.9]; for (const [a, b] of [[[x0, y, o1], [x1, y, o1]], [[x1, y, o1], [x1, y, o0]], [[x1, y, o0], [x0, y, o0]], [[x0, y, o0], [x0, y, o1]]]) iron(a, b, A, A, 12); box(x0 - 0.02, x1 + 0.02, y - 0.14, y - 0.01, o0 - 0.02, o1 + 0.02, EV, "t"); box(21.75, 32.05, 30.0, y - 0.12, -26.85, -14.9, CREAM, "tu");
    const w = -14.9; for (const x of [22.05, 24.1, 26.9, 29.25]) { box(x - 0.03, x + 1.23, 34.98, 35.97, w - 0.02, w + 0.03, "#f3eee0", "b"); pic(x, x + 1.2, 35.0, 35.95, w + 0.045, P.house); } pic(22.25, 24.75, 30.95, 33.05, w + 0.03, P.entry); box(23.0, 24.7, 30.0, 30.93, w, w + 1.5, "#a9583a", "ub");
    // its porch: a small roof on two round posts
    { const a0 = 21.2, a1 = 26.1, oa = -13.0, e = 33.72, t = 34.62; iron([a0, e, oa], [a1, e, oa], [25.0, t, w], [22.3, t, w], 7); iron([a1, e, oa], [a1, e, w], [25.0, t, w], [25.0, t, w], 3); iron([a0, e, w], [a0, e, oa], [22.3, t, w], [22.3, t, w], 3); box(a0, a1, e - 0.13, e - 0.01, w, oa, EV, "tb"); for (const x of [21.75, 25.5]) K.bar(at(x, 30.2, -13.4), at(x, e - 0.1, -13.4), 0.13, 0.12, 7, ["#f2ead8", "#e5dcc8"]); }
    // and the low room between it and the link
    { const a0 = 16.7, a1 = 21.8, oa = -13.6, ob = -19.8, om = -16.9, e = 33.42, t = 34.65; iron([a0, e, oa], [a1, e, oa], [a1, t, om], [a0 + 1.4, t, om], 8); iron([a0, e, ob], [a1, e, ob], [a1, t, om], [a0 + 1.4, t, om], 8); iron([a0, e, ob], [a0, e, oa], [a0 + 1.4, t, om], [a0 + 1.4, t, om], 6); box(a0, a1, e - 0.13, e - 0.01, ob, oa, EV, "t"); box(17.3, 21.8, 30.0, e - 0.11, ob, -14.2, CREAM, "tu"); q4(at(18.05, 31.7, -14.18), at(20.3, 31.7, -14.18), at(20.3, 33.05, -14.18), at(18.05, 33.05, -14.18), "#2b2b28"); } }
  // the garage by the drive, its roller door on the side
  { const x0 = 26.75, x1 = 35.9, o0 = -12.4, o1 = -4.75, y = 32.45, A = [31.3, 33.85, -8.6]; for (const [a, b] of [[[x0, y, o1], [x1, y, o1]], [[x1, y, o1], [x1, y, o0]], [[x1, y, o0], [x0, y, o0]], [[x0, y, o0], [x0, y, o1]]]) iron(a, b, A, A, 8); box(x0 - 0.02, x1 + 0.02, y - 0.14, y - 0.01, o0 - 0.02, o1 + 0.02, EV, "t"); box(27.25, 35.4, 29.2, y - 0.12, -11.9, -5.25, CREAM, "tu"); use(east(27.25), () => pic(-11.3, -5.9, 29.95, 32.05, 0.02, P.roller)); }
  // palings from the link to the garage, with a gap at the front door
  for (const [a, b, h] of [[17.4, 21.2, 1.75], [21.2, 23.5, 1.7], [24.5, 27.2, 1.6]]) { const o = -12.0, y = Math.max(G(a, o), G(b, o)), n = Math.max(1, Math.round((b - a) / 2)); for (let i = 0; i < n; i++) K.pic(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, y - 0.45, y + h, o, P.slats); } }

// ======== the ground, the wall along the street and the yard ========
function grounds(K, D) { const { at, q4, up4, box, use, pic, G, tuft } = K, { shade } = KIT, { P, pipe, cypress, sheet, lawn } = D;
  for (const p of PAVED) sheet(...p); for (const p of PATHS) sheet(...p, CONC); for (const p of SANDY) sheet(...p, SAND); for (const p of SOILED) sheet(...p, SOIL, 0.03); sheet(...LINKED, FOOT, 0.068, 2); for (const p of GRASSY) lawn(...p);
  // the kerb's lengths either side of the drives and across the crossing that isn't there, as the model draws it: 22 cm wide, 13 cm up from the road
  K.raise(0, () => { const I = x => 10.585 - 0.0243 * x, top_ = (x, i) => { const o = I(x); return at(x, Math.max(G(x, o + 0.215) + 0.02, G(x, o) + 0.05) + 0.13, o + (i ? 0 : 0.215)); }, low = (p, d) => [p[0], p[1] - d, p[2]]; for (const [a, b] of [[-0.85, 0.05], [5.99, 11.93], [11.93, 17.87], [17.87, 20.05], [29.45, 29.76]]) { const A = top_(a), B = top_(b), C = top_(b, 1), E = top_(a, 1); up4(A, B, C, E, KERB); q4(low(A, 0.2), low(B, 0.2), B, A, shade(KERB, 0.9)); q4(low(C, 0.4), low(E, 0.4), E, C, shade(KERB, 0.85)); for (const [p, q] of [[A, E], [B, C]]) q4(low(p, 0.2), low(q, 0.2), q, p, shade(KERB, 0.85)); } });
  // the parking bays' lines, and the blue square of the bay by the yard
  K.raise(UP + 0.012, () => { const line_ = (x0, x1, o, t = 0.05) => { const n = Math.ceil((x1 - x0) / 1.8); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; q4(at(a, G(a, o + t), o + t), at(b, G(b, o + t), o + t), at(b, G(b, o - t), o - t), at(a, G(a, o - t), o - t), "#d3d0c6"); } }; for (const o of [-6.1, -3.7, -1.6, 0.6]) line_(16.4, 20.9, o); { const a = -9.75, b = -8.65, c = -3.6, d = -2.5; K.face([at(a, G(a, d), d), at(b, G(b, d), d), at(b, G(b, c), c), at(a, G(a, c), c)], P.bay); } });
  // the wall along the street: render under a course of bricks, stepping down between stepped brick piers
  const S = STREET, top = (a, b) => (G(a, S) + G(b, S)) / 2 + 0.72; for (const x of PIER_X) { const y = G(x, S); box(x - 0.28, x + 0.28, y - 0.4, y + 0.86, S - 0.27, S + 0.27, PIER, "ut"); box(x - 0.28, x + 0.28, y + 0.86, y + 0.94, S - 0.27, S + 0.27, PIERS[1], "u"); box(x - 0.19, x + 0.19, y + 0.94, y + 1.02, S - 0.25, S + 0.25, PIERS[2], "u"); box(x - 0.1, x + 0.1, y + 1.02, y + 1.1, S - 0.23, S + 0.23, PIERS[0], "u"); for (let k = 0; k < 4; k++) q4(at(x - 0.285, y + 0.12 + k * 0.2, S + 0.285), at(x + 0.285, y + 0.12 + k * 0.2, S + 0.285), at(x + 0.285, y + 0.13 + k * 0.2, S + 0.285), at(x - 0.285, y + 0.13 + k * 0.2, S + 0.285), "#c79a78"); }
  for (const [a, b, c] of RUNS) { const y = top(a, b); for (const [x0, x1, h] of [[a - 0.02, c, y], [c, b + 0.02, y - 0.19]]) { box(x0, x1, Math.min(G(x0, S), G(x1, S)) - 0.4, h, S - 0.1, S + 0.1, RENDER, "ut"); box(x0, x1, h, h + 0.11, S - 0.125, S + 0.125, PIERS[(Math.round(x0) + 4) % 4], "u"); } }
  // its double gate: tube frames filled with mesh
  for (const [a, b] of [[5.92, 6.78], [6.84, 7.7]]) { const y = G(6.8, S) + 0.1; pipe([[a, y, S], [a, y + 0.88, S], [a + 0.1, y + 0.98, S], [b - 0.1, y + 0.98, S], [b, y + 0.88, S], [b, y, S], [a, y, S]], 0.02); for (let i = 1; i < 5; i++) pipe([[a + (b - a) * i / 5, y, S], [a + (b - a) * i / 5, y + 0.98, S]], 0.008); }
  // the hall's dark sign, read from both ways; the blue ones at each drive; the letterbox
  { const x = 1.72, o = 5.15, y = G(x, o); box(x - 0.43, x + 0.43, y - 0.3, y + 2.72, o - 0.1, o + 0.1, "#2d3236", "u"); pic(x - 0.425, x + 0.425, y + 0.01, y + 2.71, o + 0.125, P.totem); use(back(o - 0.1), () => pic(-x - 0.425, -x + 0.425, y + 0.01, y + 2.71, 0.025, P.totem)); }
  for (const [x, o] of [[-1.0, 6.2], [20.3, 5.75]]) { const y = G(x, o); K.post(x, o, y + 2.72, 0.05, "#a9aeb0"); box(x - 0.24, x + 0.24, y + 2.14, y + 2.73, o + 0.03, o + 0.05, "#2459b0"); pic(x - 0.235, x + 0.235, y + 2.145, y + 2.725, o + 0.07, P.blue); }
  { const x = 20.92, o = 5.15, y = G(x, o); K.post(x, o, y + 0.98, 0.06, "#e9e6dc"); box(x - 0.12, x + 0.12, y + 0.96, y + 1.12, o - 0.16, o + 0.16, "#2a2a28"); pic(x - 0.115, x + 0.115, y + 0.97, y + 1.11, o + 0.18, P.forty); for (const s of [-1, 1]) up4(at(x + s * 0.16, y + 1.1, o - 0.19), at(x + s * 0.16, y + 1.1, o + 0.19), at(x, y + 1.22, o + 0.19), at(x, y + 1.22, o - 0.19), "#c9c8c0"); }
  // cypresses inside the wall, and the cycad at the hall's corner
  cypress(17.1, 3.85, 3.8, 2.5, 13, 110); cypress(18.35, 3.9, 3.6, 2.6, 13, 110); for (const [x, h] of [[27.9, 3.7], [29.7, 3.9], [31.4, 4.0], [33.2, 4.3], [35.0, 4.1]]) cypress(x, 3.2 + (x % 2) * 0.2, h, 2.1, 9, 36); tuft(10.3, -1.55, 1.5, 24, ["#3f5f2c", "#4c6e34", "#365225"], 0.75);
  // ---- the yard east of the hall: a low block wall with black railings on it, two slatted screens, and the shelter with its tables
  const Y = 33.0, SCREENS = [[[-8.05, -7.5], [-5.65, -7.5], 32.86], [[-9.2, -11.7], [-7.85, -14], Math.max(G(-9.2, -11.7), G(-7.85, -14))]], rails = (a, b, y0, y1) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.16), M = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], L = line(on(...a), on(...b)); use(L, () => { for (let i = 0; i <= n; i++) { const s = L.len * i / n, w = i % 15 && i !== n ? 0.011 : 0.03; q4(at(s - w, y0, 0), at(s + w, y0, 0), at(s + w, y1, 0), at(s - w, y1, 0), "#202427"); } for (const y of [y0 + 0.08, y1 - 0.1]) q4(at(0, y, 0.012), at(L.len, y, 0.012), at(L.len, y + 0.04, 0.012), at(0, y + 0.04, 0.012), "#202427"); }); };
  box(-15.9, -8.5, 31.6, Y, -4.75, -4.55, "#a09d91", "u"); box(-8.7, -8.5, 31.6, Y, -7.3, -4.75, "#9a978b", "uf"); box(-8.5, -5.5, 31.6, 32.86, -7.4, -7.2, "#94918a", "u"); rails([-15.9, -4.65], [-8.6, -4.65], Y, Y + 1.12); rails([-8.6, -4.65], [-8.6, -7.3], Y, Y + 1.12); { const y = G(-4, -7.3); rails([-5.35, -7.3], [-2.55, -7.3], y, y + 1.15); }
  for (const [a, b, y] of SCREENS) use(line(on(...a), on(...b)), () => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const x of [0, w / 2, w]) box(x - 0.03, x + 0.03, y - 0.2, y + 2.05, -0.03, 0.03, "#8b9094", "u"); for (let i = 0; i < 14; i++) q4(at(0, y + 0.05 + i * 0.145, 0.04), at(w, y + 0.05 + i * 0.145, 0.04), at(w, y + 0.145 + i * 0.145, 0.04), at(0, y + 0.145 + i * 0.145, 0.04), i % 2 ? "#9ba0a4" : "#a3a8ab"); });
  { const x0 = -16.3, x1 = -12.6, o0 = -13.75, o1 = -5.35; for (const x of [x0 + 0.25, x1 - 0.2]) for (let i = 0; i < 4; i++) { const o = o0 + 0.3 + (o1 - o0 - 0.6) * i / 3; box(x - 0.07, x + 0.07, Math.min(Y, G(x, o)) - 0.3, 35.6, o - 0.07, o + 0.07, "#878d90", "ut"); } box(x0, x1, 35.55, 35.72, o0, o1, "#d9d6cb", "t"); K.slope(x0 - 0.05, x1 + 0.05, o1 + 0.05, 35.75, o0 - 0.05, 35.75, RED, 0.7);
    for (const o of [-7.4, -11.4]) { const x = -14.4, y = Math.max(Y - 0.2, G(x, o)); box(x - 0.38, x + 0.38, y + 0.7, y + 0.75, o - 0.9, o + 0.9, "#c5c9ca"); for (const s of [-0.68, 0.68]) box(x + s - 0.14, x + s + 0.14, y + 0.42, y + 0.46, o - 0.9, o + 0.9, "#bfc3c4"); for (const s of [-0.6, 0.6]) box(x - 0.7, x + 0.7, y - 0.1, y + 0.4, o + s - 0.03, o + s + 0.03, "#9aa0a2", "u"); } } }

// one piece: all its shapes in one mesh, all its pictures in one picture
export const draw = (K, kit) => { KIT = kit; const D = tools(K, pictures(kit)); K.piece(() => K.use(F, () => { hall(K, D); hallFront(K, D); wings(K, D); house(K, D); grounds(K, D); })); };

// how high you stand: on the ramp and its steps, up the stairs and on the landing, and on the concrete
const inside = (P, a, o) => { let k = 0; for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; k += (q[0] - p[0]) * (o - p[1]) - (q[1] - p[1]) * (a - p[0]) >= 0 ? 1 : -1; } return Math.abs(k) === 4; };
export const floor = (x, z, g) => { if (x < -522 || x > -464 || z < 78 || z > 127) return g; const [a, o] = off(x, z), in_ = (x0, x1, o0, o1) => a > x0 && a < x1 && o > o0 && o < o1;
  if (in_(-1.8, 4.6, 0.35, 1.85)) return Math.max(g, a < 3.7 ? ramp(a) : steps(a)); if (in_(SIDE, 14.5, -LINK, -17)) return FLOOR; if (in_(12.8, 14.02, -17, -14.7)) return Math.max(g, stairs(o)); for (const L of [PAVED, PATHS, SANDY]) for (const p of L) if (inside(p, a, o)) return g + UP; return g; };
// what you walk and drive into
export const walls = C => { const P = pts => C.polygon(pts.map(q => on(...q))), box = (x0, x1, o0, o1) => P([[x0, o0], [x1, o0], [x1, o1], [x0, o1]]), run = (a, b, t = 0.12) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * t / 2, (b[0] - a[0]) / l * t / 2]; P([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); };
  // the hall and its wings in one, with the timber gate across the gap on the east side
  P([[-0.35, -0.65], [8.92, -0.65], [8.92, -0.35], [9.36, -0.35], [9.36, -3.05], [11.01, -3.05], [11.01, -LINK + 0.05], [19.33, -LINK + 0.05], [19.33, -28.4], [12.6, -28.4], [12.6, -30], [-0.2, -30], [-0.2, -29.25], [-11.45, -29.25], [-11.45, -20.95], [-0.4, -20.95], [-0.4, -13.95], [EAST, -13.95], [EAST, -7], [-0.72, -7], [-0.72, -6.88], [EAST, -6.88], [EAST, -4.6], [-0.35, -4.6]]);
  box(3.77, 9.03, -0.7, 0.25); box(21.7, 32.1, -26.9, -14.85); box(17.25, 21.75, -LINK, -14.15); box(27.2, 35.45, -11.95, -5.2); for (const x of [21.75, 25.5]) box(x - 0.14, x + 0.14, -13.54, -13.26); for (const [a, b] of [[17.4, 23.5], [24.5, 27.2]]) box(a, b, -12.06, -11.94);
  for (const x of PIER_X) box(x - 0.28, x + 0.28, STREET - 0.28, STREET + 0.28); for (const [a, b] of RUNS) box(a, b, STREET - 0.12, STREET + 0.12); box(5.87, 7.74, STREET - 0.04, STREET + 0.04); box(1.27, 2.17, 5.03, 5.27);
  run([-1.9, 1.88], [3.62, 1.88]); run([SIDE, -16.98], [12.76, -16.98]); run([14.06, -16.98], [14.5, -16.98]); run([14.5, -16.98], [14.5, -LINK]); for (const x of [12.76, 14.06]) run([x, -16.95], [x, -14.75]);
  box(-15.95, -8.5, -4.76, -4.54); box(-8.7, -8.5, -7.3, -4.7); box(-8.5, -5.5, -7.55, -7.15); run([-5.35, -7.3], [-2.55, -7.3]); run([-9.2, -11.7], [-7.85, -14]); for (const o of [-7.4, -11.4]) box(-15.25, -13.55, o - 0.95, o + 0.95); };

export function install(T, m, { kit }) {
  let H = null, seen = null; const probe = () => [[-481.6, 94], [-493.9, 91.5], [-480, 115], [-510, 105], [-470, 106], [-505, 84]].map(p => m.groundAt(...p));
  const make = () => { const p = on(-1.8, 1.1), K = kit.kit(m); top = Math.max(31.72, Math.min(32.2, m.groundAt(...p) + 0.13)); foot = Math.min(31.8, m.groundAt(...on(13.4, -14.7)) + 0.04); draw(K, kit); H?.remove?.(); H = m.addParts(K.out); seen = probe(); };
  make();
  return { piece: "moorooka-community-centre.mjs", floor, walls, remove: () => { H?.remove?.(); H = null; }, swapped: () => { if (probe().some((y, i) => Math.abs(y - seen[i]) > 0.02)) make(); } };
}
