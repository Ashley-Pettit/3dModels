// Moorooka State School, as you see it from Sherley Street and the corner of Beaudesert Road: the three red-roofed timber blocks with their verandahs, the tall brick block
// and the low one in front of it, and the black steel fence with its two gates (Ash, 24 December 2026: "Spin up lots of agents to assign work not done yet").
//
// Only what a passer-by sees from the street, and no more: no notices, no crest, nothing about gates or times, and what's behind the front blocks is plain boxes under the right
// roofs. The big white hall, the pool and the tennis courts aren't here: the model draws those.
//
// The pictures: walls, verandahs, stairs, fence and trees are off Street View from five spots on Sherley Street and Beaudesert Road, taken in May 2024. Nothing newer has been
// taken there, and Ash said "Yes if nothing better" to using it (24 December 2026). Roofs, paths and what stands where are off the satellite pictures of 25 September and
// 17 November 2025, which win wherever the two differ. What's a guess is in town3d/README.md, "Moorooka State School".
//
// x: along Sherley Street from the survey's corner of the timber blocks, left to right as you face the school. o: out to the street, so what's behind the front is minus.
// y: metres above sea level.
const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), X = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l: a, X, n: [-X[1], X[0]], len: l }; };
export const F = line([-109.7, 142], [-173.5, 134]);
export const on = (x, o) => [F.l[0] + F.X[0] * x + F.n[0] * o, F.l[1] + F.X[1] * x + F.n[1] * o];
const off = (x, z) => { const a = x - F.l[0], b = z - F.l[1]; return [a * F.X[0] + b * F.X[1], a * F.n[0] + b * F.n[1]]; };
// walls that face another way, each a line of its own. west(c): the one at x = c seen from the west, its own x being -o. east(c): seen from the east, its own x being o
const west = c => line(on(c, 0), on(c, -1)), east = c => line(on(c, 0), on(c, 1));

// the survey's two outlines drawn here instead, by the middle of their corners: the timber blocks, and the brick ones round their court
const GONE = [[-140.08, 148.14], [-195.26, 165.26]];
export const gone = (x, z) => GONE.some(([a, b]) => Math.abs(a - x) < 0.6 && Math.abs(b - z) < 0.6);
// the kerb, where the drive at the vehicle gate crosses it: what's left of those two lengths is drawn here
export const ownKerb = (x, z) => { if (x < -225 || x > -198 || z < 100 || z > 114) return false; const [a, o] = off(x, z); return a > 97 && a < 107.5 && o > 19.5 && o < 22; };

const RED = ["#b5706b", "#b06b66", "#ba7570", "#ad6863"], CAP = "#9a5a56", WHITE = "#f4f3ee", BOARD = "#efefea", BLUE = "#3f62ad", FLOOR = "#cfd4d3", STEEL = "#1b1d20", CREAM = "#ece7d6", BRICK = "#c08f66", PALE = ["#bcc3b4", "#b7beaf", "#c0c7b8"], GREEN = "#6b8f77", GREY = ["#cfd2cf", "#cacdca", "#d4d7d3"], PAVE = ["#c39a7d", "#bd9477", "#c9a184", "#b98f73"], CONC = ["#aba69a", "#a6a195", "#b0aba0", "#a8a398"], TAR = ["#5c5d5e", "#585959", "#606162"], KERB = "#b9b6ad", LINING = "#c9cdcb";
// the timber blocks. x, o: the edges of the roof. R, E: its ridge and eaves. r: where the ridge starts and stops. w: how far down from the ridge the little gable at each end comes. y: the floor
const EAST = { x: [-0.39, 16.4], o: [-12.85, -3.15], R: 45.65, E: 42.65, r: [1.83, 14.74], w: 2.85, y: 40.7 }, MID = { x: [13.9, 47.3], o: [-24.1, -13.9], R: 45.7, E: 42.8, r: [16.1, 45], w: 2.9, y: 40.72 }, WEST = { x: [41.75, 64.9], o: [-12, 0.2], R: 44.5, E: 41.13, r: [44.8, 61.8], w: 3.75, y: 39 };
// the tall brick block, and the low one in front of it
const TALL = { x: [52, 100], o: [-33.2, -18.3], R: 46.4, E: 43.7, r: [58.5, 94], w: 0 };
// the fence: along Sherley Street, round the corner and down Beaudesert Road to the pool. The gates are in it, shut
export const FENCE = [[-9.9, 10.6], [8, 9.35], [39, 10.6], [40.55, 10.65], [64, 11.5], [98.15, 13], [104.1, 13.1], [112.2, 13.25], [114.6, 12.35], [118.25, 8.66], [139.7, -14.4], [148.7, -31.2]];
const FOOTGATE = [39, 40.55], DRIVE = [98.15, 104.1];

// ======== the pictures: painted, not photographed ========
const pictures = ({ paint, shade }) => {
  const boards = paint(0.4, 3.3, (q, w, h) => { for (let y = 0; y < h; y += 0.15) { q.R(0, w, y, y + 0.15, BOARD); q.R(0, w, y, y + 0.022, "#a3a8a6"); q.R(0, w, y + 0.11, y + 0.15, "#dfe0dc"); } }, 60);
  // white battens over the dark, as under the floors
  const battens = paint(2, 1.8, (q, w, h) => { q.R(0, w, 0, h, "#34383a"); for (let x = 0.02; x < w; x += 0.2) q.R(x, x + 0.12, 0, h, shade("#aeb4b4", 0.92 + q.rnd() * 0.12)); }, 32);
  // a verandah's rail: white balusters under a blue top, dark between
  const rail = paint(2.7, 0.84, (q, w, h) => { q.R(0, w, 0, h, "#6d777b"); for (let x = 0.03; x < w; x += 0.108) q.R(x, x + 0.062, 0.03, h - 0.06, "#eef0ec"); q.R(0, w, 0, 0.07, "#e4e7e4"); q.R(0, w, h - 0.1, h, BLUE); }, 44);
  const dark = (q, x0, x1, y0, y1, c = "#2a3236") => { q.R(x0, x1, y0, y1, c); q.F([[x0, y0], [x0 + (x1 - x0) * 0.4, y0], [x1, y1], [x0 + (x1 - x0) * 0.62, y1]], "rgba(255,255,255,0.07)"); };
  const wall = q => { q.R(0, q.w, 0, q.h, "#dfe2e0"); for (let y = 0; y < q.h; y += 0.15) q.R(0, q.w, y, y + 0.02, "#b4bab9"); };
  // the wall at the back of a verandah, 3 m of it: windows with a row of coloured panes along the top; the same with a door in it, between blue shutters
  const panes = ["#b8453a", "#d9a93a", "#3f7f55", "#4a6da8"], sash = (q, x0, x1, y0, y1, k) => { q.R(x0 - 0.05, x1 + 0.05, y0 - 0.05, y1 + 0.05, "#f0f1ed"); dark(q, x0, x1, y0, y1); const n = 3, d = (x1 - x0) / n; for (let i = 0; i < n; i++) { if (k != null) q.R(x0 + i * d, x0 + (i + 1) * d, y1 - 0.34, y1, shade(panes[(k + i) % 4], 0.8)); q.R(x0 + i * d - 0.012, x0 + i * d + 0.012, y0, y1, "#d8dcd9"); } q.R(x0, x1, y1 - 0.37, y1 - 0.33, "#d8dcd9"); };
  const windows = paint(3, 2.1, q => { wall(q); sash(q, 0.3, 1.15, 0.95, 1.98, 0); sash(q, 1.62, 2.47, 0.95, 1.98, 2); }, 42);
  const doors = paint(3, 2.1, q => { wall(q); dark(q, 0.95, 2.0, 0, 1.95, "#20272b"); q.R(0.42, 0.93, 0, 1.97, BLUE); q.R(2.02, 2.53, 0, 1.97, BLUE); q.R(0.42, 0.93, 0.95, 1.0, shade(BLUE, 0.8)); q.R(2.02, 2.53, 0.95, 1.0, shade(BLUE, 0.8)); }, 42);
  const single = paint(1.5, 1.1, q => { q.R(0, q.w, 0, q.h, "#f0f1ed"); for (const x of [0.06, 0.78]) { dark(q, x, x + 0.66, 0.06, q.h - 0.06, "#3b474c"); q.R(x, x + 0.66, 0.53, 0.57, "#e4e7e3"); } }, 44);
  // the tall block, from the ground up. A bay of its front: brick, then cream bands with white-framed windows between them
  const bricks = (q, x0, x1, y0, y1) => { q.R(x0, x1, y0, y1, BRICK); for (let y = y0; y < y1; y += 0.17) for (let x = x0 + (Math.round(y / 0.17) % 2) * 0.2; x < x1; x += 0.4) q.R(x, Math.min(x1, x + 0.36), y, Math.min(y1, y + 0.13), shade(BRICK, 0.9 + q.rnd() * 0.2)); };
  const lights = (q, x0, x1, y0, y1, n, mid) => { q.R(x0, x1, y0, y1, "#f3f2ec"); const d = (x1 - x0) / n; for (let i = 0; i < n; i++) for (const [a, b] of [[y0 + 0.06, mid - 0.03], [mid + 0.03, y1 - 0.06]]) dark(q, x0 + i * d + 0.05, x0 + (i + 1) * d - 0.05, a, b, "#4a585e"); };
  const bay = paint(3.625, 9.6, (q, w, h) => { bricks(q, 0, w, 0, 3.2); lights(q, 0.5, w - 0.4, 1.2, 2.5, 3, 1.95); q.R(0, w, 3.16, h, CREAM); q.R(0, w, 3.16, 3.24, "#cdc8b6"); lights(q, 0.25, w - 0.12, 3.86, 6.04, 4, 4.85); lights(q, 0.25, w - 0.12, 7.24, 8.58, 4, 7.85); q.R(0, w, 6.04, 6.1, "#cfcab9"); q.R(0, w, 8.58, 8.66, "#cfcab9"); }, 24);
  const hung = (q, x0, x1, y0, y1) => { q.R(x0 - 0.09, x1 + 0.09, y0 - 0.09, y1 + 0.09, "#f3f2ec"); const m = (y0 + y1) / 2; dark(q, x0, x1, y0, m - 0.03, "#56666d"); dark(q, x0, x1, m + 0.03, y1, "#56666d"); };
  const stack = paint(3.3, 9.6, (q, w, h) => { bricks(q, 0, w, 0, h); for (const [a, b] of [[7.42, 8.6], [4.42, 5.7], [1.5, 2.75]]) hung(q, 0.9, 2.2, a, b); q.R(2.46, 2.56, 0, h, "#71808a"); q.R(0, w, h - 0.25, h, "#e2dccb"); }, 26);
  const end = paint(13.7, 9.6, (q, w, h) => { bricks(q, 0, w, 0, h); for (const [a, b] of [[7.42, 8.6], [4.42, 5.7], [1.5, 2.75]]) for (const x of [1.5, 3.9]) hung(q, x, x + 1.35, a, b); q.R(0, w, h - 0.25, h, "#e2dccb"); }, 18);
  // the low block's long wall and its end wall
  const low = paint(17.7, 2.8, (q, w, h) => { bricks(q, 0, w, 0, h); q.R(2.2, 3.8, 0, 2.2, "#dfe2e0"); q.R(2.27, 2.98, 0, 2.13, "#4d79b5"); q.R(3.02, 3.73, 0, 2.13, "#4d79b5"); q.R(3.86, 4.62, 0.25, 2.35, "#2b3033"); for (let y = 0.3; y < 2.3; y += 0.12) q.R(3.88, 4.6, y, y + 0.03, "#6d7577"); q.R(12.15, 12.95, 0, 2.13, "#4d79b5"); }, 18);
  const lowEnd = paint(10.8, 2.9, (q, w, h) => { bricks(q, 0, w, 0, h); for (const [a, b, n] of [[2.4, 3.15, 1], [3.6, 7.0, 4]]) { q.R(a, b, 1.55, 2.6, "#f3f2ec"); const d = (b - a) / n; for (let i = 0; i < n; i++) dark(q, a + i * d + 0.05, a + (i + 1) * d - 0.05, 1.62, 2.53, "#4a585e"); } }, 18);
  // the school's name on the corner, over a blank screen, in plain letters
  const name = paint(2.0, 2.25, (q, w, h) => { q.R(0, w, 0, h, "#2c5a9c"); q.T("Moorooka", w / 2, h - 0.24, 0.27, "#ffffff", { max: w - 0.24 }); q.T("State School", w / 2, h - 0.56, 0.27, "#ffffff", { max: w - 0.24 }); q.R(0.06, w - 0.06, 0.3, 1.38, "#14181b"); q.R(0.06, w - 0.06, 1.0, 1.38, "#1d2327"); }, 70);
  const grass = [0, 1].map(k => paint(1.7, 1.7 + k * 0.001, (q, w, h) => { q.R(0, w, 0, h, "#517034"); for (let i = 0; i < 100 + k * 14; i++) { const x = q.rnd() * w, y = q.rnd() * h, a = q.rnd() * 3.2, l = 0.08 + q.rnd() * 0.2; q.L([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5]], 0.035 + q.rnd() * 0.03, ["rgba(100,133,64,0.55)", "rgba(66,94,40,0.55)", "rgba(92,122,58,0.55)", "rgba(72,102,44,0.55)"][i % 4]); } }, 34));
  return { boards, battens, rail, windows, doors, single, bay, stack, end, low, lowEnd, name, grass };
};
// a panel of the fence, see-through between its bars: spear-topped, on two rails. 2.6 m by 2.2 m, whatever it's stretched to
const bars = ({ paint }) => paint(2.6, 2.2, (q, w) => { for (const y of [0.2, 1.93]) q.R(0, w, y, y + 0.05, STEEL); for (let i = 0; i < 20; i++) { const x = 0.065 + i * 0.13; q.R(x - 0.0135, x + 0.0135, 0.05, 2.1, STEEL); q.O(x, 2.12, 0.024, 0.045, STEEL); } }, 150);
let KIT = null;

// what everything below is drawn with: K is the town's kit, on the street's line
const tools = (K, P) => {
  const { at, tri, q4, up4, dn4, box, face, use, G } = K, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const skin = (L, s0, s1, y0, y1, cv, h = 0) => use(L, () => face([at(s0, y0, h), at(s1, y0, h), at(s1, y1, h), at(s0, y1, h)], cv));
  const gable = (L, s0, s1, y0, sm, y1, cv, h = 0) => use(L, () => { const C = at(sm, y1, h); face([at(s0, y0, h), at(s1, y0, h), C, C], cv); });
  // white boards up a gable's edge on the line L, d deep, with a blue edge over them
  const barge = (L, pts, d = 0.2, h = 0) => use(L, () => { for (let i = 0; i + 1 < pts.length; i++) { const Q = (p, y, e) => at(p[0], p[1] + y, h + e), [a, b] = [pts[i], pts[i + 1]]; q4(Q(a, -d, 0), Q(b, -d, 0), Q(b, 0, 0), Q(a, 0, 0), WHITE); q4(Q(a, 0, 0.02), Q(b, 0, 0.02), Q(b, 0.07, 0.02), Q(a, 0.07, 0.02), BLUE); } });
  // a schoolhouse roof: sloping on all four sides, with a little upright gable at each end of the ridge (w: 0 for none), a cap along the ridge and gutters along the eaves
  const hips = (B, cols = RED, { cap = CAP, gutter = BLUE, step = 1.35 } = {}) => { const [x0, x1] = B.x, [o0, o1] = B.o, [r0, r1] = B.r, m = (o0 + o1) / 2, h = (o1 - o0) / 2, s = (B.R - B.E) / h, w = B.w, Y = d => B.R - s * d; let c = 0; const col = () => cols[(c++ * 3) % cols.length];
    const run = (a, b, da, db) => { const n = Math.max(1, Math.round((b - a) / step)); for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map(k => a + (b - a) * k / n), [dp, dq] = [i, i + 1].map(k => da + (db - da) * k / n); for (const k of [1, -1]) up4(at(p, B.E, m + k * h), at(q, B.E, m + k * h), at(q, Y(dq), m + k * dq), at(p, Y(dp), m + k * dp), col()); } };
    run(x0, r0, h, w); run(r0, r1, 0, 0); run(r1, x1, w, h);
    for (const [e, r, k] of [[x0, r0, 1], [x1, r1, -1]]) { const n = Math.max(4, Math.round(h * 2 / step)); for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n; up4(at(e, B.E, m + a * h), at(e, B.E, m + b * h), at(r, Y(w), m + b * w), at(r, Y(w), m + a * w), col()); }
      if (w) { const q = r + k * 0.35, d = 0.35 * (Y(w) - B.E) / Math.abs(r - e), v = w - d / s; up4(at(r, Y(w), m - w), at(r, Y(w), m + w), at(q, Y(w) + d, m + v), at(q, Y(w) + d, m - v), cols[1]); tri(at(q, Y(w) + d - 0.02, m - v), at(q, Y(w) + d - 0.02, m + v), at(q, B.R - 0.03, m), KIT.rgb("#dfe1dd")); for (let i = -4; i <= 4; i++) { const u = v * i / 5, t = B.R - 0.05 - s * Math.abs(u); q4(at(q - k * 0.02, Y(w) + d, m + u - 0.05), at(q - k * 0.02, Y(w) + d, m + u + 0.05), at(q - k * 0.02, t, m + u + 0.05), at(q - k * 0.02, t, m + u - 0.05), "#a9afae"); }
        const L = k > 0 ? east(r - 0.012) : west(r + 0.012); barge(L, [[k * (m - k * w), Y(w)], [k * m, B.R], [k * (m + k * w), Y(w)]]); } }
    K.bar(at(r0, B.R + 0.02, m), at(r1, B.R + 0.02, m), 0.08, 0.08, 4, cap); for (const o of [o0, o1]) box(x0, x1, B.E - 0.13, B.E - 0.005, o - 0.05, o + 0.05, gutter); for (const x of [x0, x1]) box(x - 0.05, x + 0.05, B.E - 0.13, B.E - 0.005, o0 + 0.06, o1 - 0.06, gutter); };
  // a gabled wing out to the front from the roof B: its ridge at x = xm, hw out to each eave, R and E its own ridge and eaves, its front edge at o1, its walls hw - 0.3 out and d behind that edge
  const wing = (B, xm, hw, R, E, o1, foot, d = 0.42) => { const m = (B.o[0] + B.o[1]) / 2, s = (B.R - B.E) / ((B.o[1] - B.o[0]) / 2), V = y => m + (B.R - y) / s, n = 5, sw = (R - E) / hw, o2 = o1 - d, a = xm - hw + 0.32, b = xm + hw - 0.32;
    for (const k of [-1, 1]) { for (let i = 0; i < n; i++) { const r = t => o1 + (V(R) - o1) * t / n, e = t => o1 + (V(E) - o1) * t / n; up4(at(xm, R, r(i)), at(xm + k * hw, E, e(i)), at(xm + k * hw, E, e(i + 1)), at(xm, R, r(i + 1)), RED[(i * 3) % 4]); } box(xm + k * hw - 0.05, xm + k * hw + 0.05, E - 0.12, E - 0.005, V(E) + 0.1, o1 - 0.02, BLUE); }
    K.bar(at(xm, R + 0.02, o1), at(xm, R + 0.02, V(R)), 0.07, 0.07, 4, CAP); barge(F, [[xm - hw, E], [xm, R], [xm + hw, E]], 0.3, o1 + 0.01);
    // the screen of battens under the peak, on a beam; then the boards behind it, and down each side
    const y = R - 1.12, q = (R - y) / sw; box(xm - q, xm + q, y - 0.09, y + 0.07, o1 - 0.05, o1, WHITE, "b"); for (let i = -4; i <= 4; i++) { const x = xm + i * q / 4.9; q4(at(x - 0.055, y + 0.05, o1 - 0.02), at(x + 0.055, y + 0.05, o1 - 0.02), at(x + 0.055, R - sw * Math.abs(x - xm) - 0.2, o1 - 0.02), at(x - 0.055, R - sw * Math.abs(x - xm) - 0.2, o1 - 0.02), WHITE); }
    for (const k of [-1, 1]) { const Q = (i, o) => at(xm + k * (hw - i), E + sw * i - 0.05, o); K.plain(() => { dn4(Q(0, V(E)), Q(0, o2), Q(0.34, o2), Q(0.34, V(E)), LINING); dn4(Q(0, o2), Q(0, o1), Q(hw, o1), Q(hw, o2), LINING); }); }
    const top = E + sw * 0.32 - 0.06; skin(F, a, b, foot, top, P.boards, o2); gable(F, a, b, top, xm, R - 0.06, P.boards, o2); skin(east(a), B.o[1] - 2.3, o2, foot, top, P.boards); skin(west(b), -o2, 2.3 - B.o[1], foot, top, P.boards);
    box(xm - 1.02, xm + 1.02, E - 1.98, E - 0.72, o2 - 0.02, o2 + 0.05, WHITE, "b"); K.pic(xm - 0.97, xm + 0.97, E - 1.93, E - 0.77, o2 + 0.066, P.single); up4(at(xm - 1.12, E - 0.9, o2 + 0.55), at(xm + 1.12, E - 0.9, o2 + 0.55), at(xm + 1.12, E - 0.55, o2 + 0.01), at(xm - 1.12, E - 0.55, o2 + 0.01), RED[0]); };
  // the front of a verandah along o = f from a to b: its floor's edge at y, posts from the ground up to e, a rail between them but where it's open, and white battens below
  const verandah = (a, b, f, y, e, posts, open = [], deep = 2.3, below = P.battens) => { box(a, b, y - 0.24, y, f - deep, f + 0.04, FLOOR); for (const x of posts) K.bar(at(x, G(x, f) - 0.15, f - 0.04), at(x, e, f - 0.04), 0.075, 0.075, 4, [WHITE, "#dfe2df"]);
    const cuts = [a, ...open.flat(), b]; for (let i = 0; i < cuts.length; i += 2) { const p = cuts[i], q = cuts[i + 1], n = Math.max(1, Math.round((q - p) / 2.7)); if (q - p > 0.25) for (let j = 0; j < n; j++) K.pic(p + (q - p) * j / n, p + (q - p) * (j + 1) / n, y + 0.03, y + 0.87, f + 0.02, P.rail); }
    if (below) { const n = Math.max(1, Math.round((b - a) / 3.2)); for (let j = 0; j < n; j++) { const p = a + (b - a) * j / n, q = a + (b - a) * (j + 1) / n; face([at(p, G(p, f) - 0.2, f - 0.4), at(q, G(q, f) - 0.2, f - 0.4), at(q, y - 0.23, f - 0.4), at(p, y - 0.23, f - 0.4)], below); } } };
  // the wall behind a verandah: 3 m lengths, a door in some of them
  const wall = (a, b, o, y0, y1, door = []) => { const n = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i < n; i++) K.pic(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, y0, y1, o, door.includes(i) ? P.doors : P.windows); };
  // a flight of wooden stairs straight out from the verandah's edge: from (o0, y0) down to the ground at o1, blue rails either side
  const flight = (a, b, o0, y0, o1) => { const x = (a + b) / 2, y1 = G(x, o1) + 0.02, n = Math.max(3, Math.round((y0 - y1) / 0.18)), V = (x, t, up = 0) => at(x, y0 + (y1 - y0) * t + up, o0 + (o1 - o0) * t); for (let i = 0; i < n; i++) { const o = o0 + (o1 - o0) * i / n, q = o0 + (o1 - o0) * (i + 1) / n + 0.03, y = y0 + (y1 - y0) * (i + 1) / n; q4(at(a, y, q), at(b, y, q), at(b, y, o), at(a, y, o), "#8c8f8d"); q4(at(a, y - 0.05, q), at(b, y - 0.05, q), at(b, y, q), at(a, y, q), "#c3c7c5"); }
    for (const s of [a - 0.03, b + 0.03]) { q4(V(s, 0, -0.34), V(s, 1, -0.16), V(s, 1, 0.04), V(s, 0, -0.04), "#e6e8e5"); K.plain(() => { K.bar(V(s, 0, 0.87), V(s, 1, 0.9), 0.04, 0.04, 4, BLUE); K.bar(V(s, 0, 0.45), V(s, 1, 0.48), 0.025, 0.025, 3, WHITE); }); K.bar(V(s, 1, -0.2), V(s, 1, 0.98), 0.055, 0.055, 4, WHITE); } };
  // concrete, paving or tar on the ground between four corners [x, o] in order round it, cut up to follow the ground
  // the edge of a slab from a to b, facing away from c, a corner further in
  const rim = (a, b, c, hex) => { const [p, q] = (b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0]) ? [b, a] : [a, b], D = p => [p[0], p[1] - 0.2, p[2]]; q4(D(p), D(q), q, p, hex); };
  const sheet = (A, B, C, E, cols, up = 0.045, step = 2) => K.raise(0, () => { const l = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round((l(A, B) + l(E, C)) / 2 / step)), m = Math.max(1, Math.round((l(A, E) + l(B, C)) / 2 / step)), Q = (i, j) => { const [x, o] = mix(mix(A, B, i / n), mix(E, C, i / n), j / m); return at(x, G(x, o) + up, o); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { up4(Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1), cols[(i * 7 + j * 3) % cols.length]); for (const [a, b, c, edge] of [[Q(i, j), Q(i + 1, j), Q(i, j + 1), !j], [Q(i, j + 1), Q(i + 1, j + 1), Q(i, j), j === m - 1], [Q(i, j), Q(i, j + 1), Q(i + 1, j), !i], [Q(i + 1, j), Q(i + 1, j + 1), Q(i, j), i === n - 1]]) if (edge) rim(a, b, c, KIT.shade(cols[0], 0.85)); } });
  // a plain block: its walls and nothing on them
  const block = (x0, x1, o0, o1, y, hex) => box(x0, x1, Math.min(G(x0, o0), G(x1, o0), G(x0, o1), G(x1, o1)) - 0.3, y, o0, o1, hex, "tu");
  // a cypress, h tall and w across, its foliage standing off it in sprays
  const CONE = [[0, 0.3], [0.07, 0.43], [0.17, 0.5], [0.3, 0.49], [0.44, 0.43], [0.58, 0.35], [0.72, 0.25], [0.86, 0.14], [0.95, 0.06], [1, 0]], LEAF = ["#46552b", "#414f28", "#4c5c2d", "#3c4925", "#48582a"].map(KIT.rgb), TIPS = ["#506130", "#566833", "#4a5a2b"].map(KIT.rgb);
  const cypress = (x, o, h, w, n = 9, sprays = 70) => { const { rnd } = K, y = G(x, o) - 0.05, p = at(x, y, o), W = Array.from({ length: n }, () => 0.9 + rnd() * 0.2), S = W.map(() => Math.floor(rnd() * 5)), wide = t => { let j = 0; while (j < CONE.length - 2 && t > CONE[j + 1][0]) j++; const [u, v] = [CONE[j], CONE[j + 1]]; return u[1] + (v[1] - u[1]) * (t - u[0]) / (v[0] - u[0]); };
    const R = CONE.map(([t, r]) => W.map((k, i) => { const a = i / n * 6.2832, d = r * w * k * (0.95 + rnd() * 0.1); return [p[0] + Math.cos(a) * d, y + h * t, p[2] + Math.sin(a) * d]; }));
    K.plain(() => { for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, c = LEAF[(S[i] + (rnd() < 0.3 ? 1 : 0)) % 5]; tri(R[j][i], R[j + 1][i], R[j][k], c); if (j < R.length - 2) tri(R[j][k], R[j + 1][i], R[j + 1][k], c); }
      for (let i = 0; i < sprays; i++) { const t = 0.04 + rnd() * 0.86, a = rnd() * 6.2832, d = wide(t) * w * 0.96, c = Math.cos(a), k = Math.sin(a), q = 0.12 + rnd() * 0.08, u = 0.35 + rnd() * 0.3, f = wide(Math.min(1, t + u / h)) * w + 0.08 + rnd() * 0.12; tri([p[0] + c * d - k * q, y + h * t, p[2] + k * d + c * q], [p[0] + c * d + k * q, y + h * t, p[2] + k * d - c * q], [p[0] + c * f, y + h * t + u, p[2] + k * f], TIPS[i % 3]); } }); };
  // a big old tree: a short trunk, limbs going up and out, and its leaves in clumps with gaps between. h tall, w across
  const oldTree = (x, o, h, w, leaf, bark, clumps = 15) => { const { rnd } = K, p = at(x, 0, o), y = G(x, o), top = [p[0], y + h * 0.17, p[2]]; K.bar([p[0], y - 0.4, p[2]], top, 0.62, 0.5, 7, bark); for (let i = 0; i < clumps; i++) { const t = (i + 0.5) / clumps, a = i * 2.4 + rnd() * 0.4, d = Math.sqrt(t) * w * 0.36, s = w * (0.15 + rnd() * 0.035), c = [p[0] + Math.cos(a) * d, y + h * (0.82 - 0.36 * t * t + (rnd() - 0.5) * 0.1), p[2] + Math.sin(a) * d]; if (i % 2) K.bar(top, [c[0], c[1] - s * 0.3, c[2]], 0.24, 0.07, 4, bark); K.lump(c[0], c[1], c[2], s * 1.1, s * 0.82, s * 1.1, 7, 3, leaf, 0.2); } };
  return { skin, gable, barge, hips, wing, verandah, wall, flight, sheet, block, cypress, oldTree, P };
};

// ======== the three timber blocks: Street View, May 2024, under the satellite's roofs ========
function timber(K, D) { const { at, q4, up4, dn4, box, G } = K, { P, skin, hips, wing, verandah, wall, flight, block } = D;
  // the pale lining under a block's roof, over its verandah and out to the gutters
  const ceiling = B => { const [a, b] = B.x, [c, d] = B.o, y = B.E - 0.14; dn4(at(a, y, c), at(b, y, c), at(b, y, d), at(a, y, d), "#cfd4d2"); };
  // the east one, by the neighbours: a verandah round its front and east side, a gabled wing in the middle, three steps to the lawn
  { const B = EAST, y = B.y, f = -3.1; hips(B); wing(B, 5.16, 2.78, 44.77, 43.32, 1.06, 40.2); block(2.75, 7.58, -5, 0.6, 40.24, "#4b5053"); ceiling(B);
    verandah(-0.12, 2.7, f, y, B.E - 0.12, [-0.08], [[0.88, 2.2]]); verandah(7.62, 16.2, f, y, B.E - 0.12, [8.1, 10.8, 13.5, 16.1]); wall(2.2, 2.75, -5.4, y, B.E - 0.14); wall(7.58, 16.2, -5.4, y, B.E - 0.14, [1]); flight(1.02, 2.12, f + 0.04, y, -1.95);
    box(-0.12, 2.2, y - 0.24, y, -12.6, f - 2.3, FLOOR); skin(east(2.2), -12.6, -5.4, y, B.E - 0.14, P.boards); skin(east(-0.1), -12.6, f - 0.15, y, y + 0.85, P.boards); for (const o of [-5.9, -9.2, -12.5]) K.bar(at(-0.08, G(0, o) - 0.15, o), at(-0.08, B.E - 0.12, o), 0.075, 0.075, 4, [WHITE, "#dfe2df"]); K.use(east(0.25), () => { for (let i = 0; i < 3; i++) { const p = -12.6 + i * 3.1, q = p + 3.1; K.face([at_(K, p, G(p, 0) - 0.2), at_(K, q, G(q, 0) - 0.2), at_(K, q, y - 0.23), at_(K, p, y - 0.23)], P.battens); } });
    skin(west(16.2), 5.4, 12.6, y - 0.24, B.E - 0.13, P.boards); block(2.2, 16.18, -12.6, -5.45, y - 0.02, "#7b8183"); box(2.2, 16.18, y - 0.02, B.E - 0.14, -12.6, -5.45, BOARD, "tu"); }
  // the long one behind, up on stumps: its verandah is a floor above the ground, with two flights of stairs, a wing in the middle, a low porch and a lower room on its east end
  { const B = MID, y = B.y, f = -13.95; hips(B); wing(B, 30.45, 2.8, 44.85, 43.38, -9.25, 38.0); ceiling(B);
    verandah(14.3, 27.95, f, y, B.E - 0.12, [14.36, 17.2, 20.1, 23, 25.9], [[18.6, 19.8]]); verandah(32.95, 46.9, f, y, B.E - 0.12, [33.84, 36.72, 39.6, 42.5, 45.4, 46.84], [[36.8, 37.95]]); wall(14.6, 28, -16.2, y, B.E - 0.14, [1, 3]); wall(32.9, 46.6, -16.2, y, B.E - 0.14, [1, 3]); flight(18.6, 19.8, f + 0.04, y, -9.8); flight(36.8, 37.95, f + 0.04, y, -9.9);
    block(14.6, 46.6, -23.6, -16.25, y - 0.02, "#6d7375"); box(14.6, 46.6, y - 0.02, B.E - 0.14, -23.6, -16.25, BOARD, "tu");
    { const a = 33.55, b = 36.55, o = -10.3, e = 40.52; skin(K.F0, a, b, 37.6, e, P.boards, o); skin(east(a), f, o, 37.6, e, P.boards); skin(west(b), -o, -f, 37.6, e + 0.42, P.boards); K.use(K.F0, () => { K.face([at(a, e, o), at(b, e, o), at(b, e + 0.42, o), at(b, e + 0.42, o)], P.boards); }); K.slope(a - 0.25, b + 0.25, f + 0.1, e, o + 0.25, e, RED, 9); }
    { const a = 9.6, b = 14.6, o0 = -22.3, o1 = -16.3, e = 42; block(a, b, o0, o1, e, BOARD); K.roof(a - 0.35, b, o0 - 0.35, o1 + 0.35, e, 1.45, RED, { ridge: "x", hip: false, step: 1.3, end: "#e6e8e4" }); } }
  // the west one: a floor nearer the ground at its east end, with a boarded room on that corner, stairs in the middle, and battens down to the ground as it falls away
  { const B = WEST, y = B.y, f = -0.35; hips(B); ceiling(B); verandah(45.2, 64.4, f, y, B.E - 0.12, [46.95, 49.64, 52.31, 55, 57.7, 60.4, 63.1, 64.34], [[50.2, 52]]); wall(45.2, 64.2, -2.6, y, B.E - 0.14, [1, 4]); flight(50.2, 52, f + 0.04, y, 1.95);
    skin(K.F0, 42.6, 45.2, 37.3, B.E - 0.13, P.boards, f + 0.02); skin(east(42.6), -11.6, f + 0.02, 37.3, B.E - 0.13, P.boards); skin(west(45.2), -f - 0.02, 2.6, y, B.E - 0.13, P.boards); skin(west(64.2), 2.6, 11.6, y - 0.24, B.E - 0.13, P.boards); block(45.2, 64.18, -11.6, -2.65, y - 0.02, "#7b8183"); block(42.62, 45.18, -11.6, f - 0.03, y, BOARD); box(42.62, 64.18, y - 0.02, B.E - 0.14, -11.6, -2.65, BOARD, "tu"); }
  // the bit of roof that joins it to the long one
  up4(at(41.9, 41.2, -11.95), at(46.4, 41.2, -11.95), at(46.4, 41.75, -13.95), at(41.9, 41.75, -13.95), RED[1]); box(41.9, 46.4, 37.2, 41.15, -13.9, -11.65, BOARD, "tu"); }
// a point on the line in use, on the line itself
const at_ = (K, s, y) => K.at(s, y, 0);

// ======== the brick blocks to the west: the front of the tall one and the low one before it, then the rest round their court, plain ========
function brick(K, D) { const { at, q4, up4, box, G, use } = K, { P, skin, hips, block } = D;
  { const x0 = 52.6, x1 = 99.4, o0 = -32.6, o1 = -18.9, b = 34.1, t = 43.7, n = 12, m = 96.1, d = (m - x0) / n; hips(TALL, GREY, { cap: "#aeb3b0", gutter: "#c9ccc6", step: 2.4 }); block(x0, x1 - 0.02, o0, o1 - 0.02, t - 0.1, "#b3855f"); for (let i = 0; i < n; i++) K.pic(x0 + d * i, x0 + d * (i + 1), b, t, o1, P.bay); K.pic(m, x1, b, t, o1, P.stack); skin(west(x1), -o1, -o0, b, t, P.end); for (let i = 0; i <= n; i++) box(x0 + d * i - 0.08, x0 + d * i + 0.08, 37.3, t - 0.12, o1 + 0.005, o1 + 0.36, "#eeeade", "b"); box(x0, m, 37.05, 37.3, o1 + 0.005, o1 + 0.36, "#dfdac9", "b"); }
  { const x0 = 80.7, x1 = 98.4, o0 = -16.2, o1 = -5.4, m = -10.65, e = 36.9, r = 37.5; block(x0, x1 - 0.02, o0, o1 - 0.02, e, "#a87b57"); K.pic(x0, x1, 34.2, 37, o1, P.low); skin(west(x1), -o1, -o0, 34.2, 37.1, P.lowEnd); for (const o of [-16.95, -4.35]) K.slope(79.9, 99.2, o, e, m, r, PALE, 2.6); for (const [a, c, y0, y1] of [[-4.42, -4.3, e, e], [-17, -16.88, e, e]]) box(79.9, 99.2, y0 - 0.27, y1 - 0.005, a, c, GREEN); for (const x of [79.9, 99.2]) for (const [a, c] of [[-16.9, m], [-4.4, m]]) q4(at(x, e - 0.27, a), at(x, r - 0.27, c), at(x, r, c), at(x, e, a), GREEN); }
  // round the court behind: the square one with its pointed roof, the long one across the back with panels on it, and the one on the west
  block(49.2, 66.2, -51, -35.2, 38.3, "#e4dccb"); hips({ x: [48.7, 66.7], o: [-51.5, -34.7], R: 41.3, E: 38.3, r: [57.5, 57.9], w: 0 }, GREY, { cap: "#c3c6c3", gutter: "#d6d9d6", step: 3 }); block(50.6, 61.4, -57.3, -51.02, 37.6, "#ddd5c4"); K.deck(50.2, 61.8, -57.5, -51.4, 37.62, PALE[0], 3);
  block(54.6, 106.4, -66, -55.7, 38.4, "#e4dccb"); for (const o of [-66.5, -55.3]) K.slope(54, 107, o, 38.45, -61.2, 40, PALE, 4); for (const [a, b] of [[56.5, 59.7], [60.7, 67.3], [68.3, 75], [76, 82.4], [83.6, 90], [91, 97.6], [98.6, 105.2]]) { const Y = o => 40 - (o + 61.2) * 1.55 / 5.9 + 0.09; up4(at(a, Y(-60.9), -60.9), at(b, Y(-60.9), -60.9), at(b, Y(-57.2), -57.2), at(a, Y(-57.2), -57.2), "#3b444c"); }
  block(87, 106.2, -55.65, -49.5, 37.7, "#e0d8c7"); K.slope(86.7, 106.5, -55.25, 37.95, -49.2, 37.72, PALE, 4); block(87, 93.2, -49.48, -35.9, 37.6, "#e0d8c7"); K.slope(86.7, 93.5, -49.15, 37.68, -35.6, 37.62, PALE, 3.4); }

// ======== the fence, the gates, the school's name, the paths and the trees ========
function street(K, D) { const { at, q4, up4, box, face, G, use } = K, { P, sheet, cypress, oldTree } = D, NP = [], NN = [], NU = [], steel = [STEEL, "#24272b"];
  // the fence in panels that follow the ground, on a low concrete edge. Its bars go in a mesh of their own, see-through between them
  const panel = (a, b, foot = 0.16, high = 2.2) => { const A = at(a[0], 0, a[1]), B = at(b[0], 0, b[1]), ya = G(...a), yb = G(...b), q = [[A[0], ya + foot, A[2]], [B[0], yb + foot, B[2]], [B[0], yb + foot + high, B[2]], [A[0], ya + foot + high, A[2]]], l = Math.hypot(B[0] - A[0], B[2] - A[2]), n = [-(B[2] - A[2]) / l, 0, (B[0] - A[0]) / l]; for (const k of [0, 1, 2, 0, 2, 3]) { NP.push(...q[k]); NN.push(...n); NU.push(k === 1 || k === 2 ? 1 : 0, k < 2 ? 0 : 1); } };
  const post = ([x, o], h = 2.42, t = 0.06) => { const y = G(x, o); K.bar(at(x, y - 0.3, o), at(x, y + h, o), t, t, 4, steel); };
  K.raise(0, () => { for (let i = 0; i + 1 < FENCE.length; i++) { const [a, b] = [FENCE[i], FENCE[i + 1]], gate = a[0] === FOOTGATE[0] ? 1 : a[0] === DRIVE[0] ? 2 : 0, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = gate || Math.max(1, Math.round(l / 2.62)), M = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; post(a, gate ? 2.55 : 2.42, gate ? 0.085 : 0.06);
    for (let j = 0; j < n; j++) { const p = M(j / n), q = M((j + 1) / n); if (j && !gate) post(p); panel(p, q, gate ? 0.1 : 0.16, gate ? 2.3 : 2.2); if (!gate) { const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-u[1] * 0.11, u[0] * 0.11], V = (c, s, y) => at(c[0] + N[0] * s, G(c[0], c[1]) + y, c[1] + N[1] * s); up4(V(p, -1, 0.13), V(q, -1, 0.13), V(q, 1, 0.13), V(p, 1, 0.13), "#b8b4aa"); for (const s of [-1, 1]) q4(V(p, s, -0.25), V(q, s, -0.25), V(q, s, 0.13), V(p, s, 0.13), "#a5a197"); } } }
    post(FENCE[FENCE.length - 1]); });
  K.nets = { positions: new Float32Array(NP), normals: new Float32Array(NN), uvs: new Float32Array(NU) };
  // the school's name, up on two dark posts behind the corner
  use(F, () => { const o = 12.35, y = 38.3, a = 111.9, b = 113.9; for (const x of [a - 0.07, b + 0.07]) K.bar(at(x, G(x, o) - 0.3, o - 0.5), at(x, y + 2.35, o - 0.5), 0.1, 0.1, 4, ["#23272b", "#2c3135"]); box(a, b, y, y + 2.25, o - 0.58, o - 0.42, "#2c5a9c"); K.pic(a + 0.005, b - 0.005, y + 0.005, y + 2.245, o - 0.395, P.name); });
  // the paving inside the foot gate and up to the stairs, the drive at the vehicle gate, and the kerb either side of it
  for (const q of [[[38.2, 10.35], [41.3, 10.35], [43.6, 5], [36.4, 5]], [[28.6, 2.9], [36.4, 2.9], [36.4, 7], [30.2, 7]], [[36.4, 1.4], [44, 1.4], [43.6, 5], [36.4, 5]], [[37.2, -9.4], [41.4, -9.4], [41.5, 1.4], [38.4, 1.4]], [[17.6, -9.6], [23.8, -9.6], [21.6, -4.6], [17.6, -4.6]]]) sheet(...q, PAVE);
  sheet([76.7, -18.8], [78.3, -18.8], [78.3, 11.9], [76.7, 11.9], CONC, 0.045, 3); sheet([98.6, -4], [104, -4], [103.9, 12.95], [98.4, 12.95], TAR); sheet([98.3, 12.95], [103.95, 12.95], [104.2, 16.6], [98, 16.6], CONC); sheet([98, 16.6], [104.2, 16.6], [106.3, 20.45], [96.1, 20.45], CONC, 0.068);
  K.raise(0, () => { const I = x => 20.42 + (x - 99.1) * 0.0483, T = (x, i) => { const o = I(x) + (i ? 0.0 : 0.21); return at(x, Math.max(G(x, I(x) + 0.21) + 0.02, G(x, I(x)) + 0.05) + 0.13, o); }, low = (p, d) => [p[0], p[1] - d, p[2]]; for (const [a, b] of [[96.12, 96.7], [105.7, 108.08]]) { const A = T(a), B = T(b), C = T(b, 1), E = T(a, 1); up4(A, B, C, E, KERB); q4(low(A, 0.3), low(B, 0.3), B, A, KIT.shade(KERB, 0.9)); q4(low(C, 0.4), low(E, 0.4), E, C, KIT.shade(KERB, 0.85)); for (const [p, q] of [[A, E], [B, C]]) q4(low(p, 0.3), low(q, 0.3), q, p, KIT.shade(KERB, 0.85)); } });
  // the shelter on the footpath: a flat green roof on four black posts, a blue panel across its end and a seat
  { const a = 74.6, b = 79.4, p = 13.1, q = 14.6, y = Math.max(G(a, p), G(b, q)); for (const x of [a + 0.15, b - 0.15]) for (const o of [p + 0.12, q - 0.12]) K.bar(at(x, G(x, o) - 0.2, o), at(x, y + 2.4, o), 0.05, 0.05, 4, steel); box(a - 0.25, b + 0.25, y + 2.4, y + 2.52, p - 0.25, q + 0.25, GREEN); box(b - 0.2, b - 0.14, y + 0.15, y + 2.2, p + 0.15, q - 0.15, "#3a62a8"); box(a + 0.6, b - 0.8, y + 0.42, y + 0.48, p + 0.2, p + 0.6, "#9aa0a2"); for (const x of [a + 0.9, b - 1.1]) box(x - 0.03, x + 0.03, y - 0.1, y + 0.42, p + 0.25, p + 0.55, "#7d8385", "tu"); }
  // the trees you know it by: the two cypresses at the foot gate and the big spreading one in front of the west block. The rest are the model's, and shrubs along the fence
  cypress(37.5, 5.2, 12, 2.2, 8, 60); cypress(41.75, 7.25, 11.3, 4.3, 10, 90); oldTree(56.4, 6.6, 14, 19, ["#5d7236", "#6b7f3e", "#53672f", "#77883f", "#647839"], ["#7d7163", "#716657", "#897c6c"]);
  K.hedge([[44.6, 9], [52, 9.2], [63.5, 9.9]], 1.9, 1.5, ["#4f6d33", "#5d7d3c", "#6f8a45", "#466230"], { step: 1.7, rough: 0.16 }); K.hedge([[66.5, 10.2], [82, 11], [96.6, 11.7]], 1.3, 1.15, ["#6f8a3c", "#7f9a45", "#5f7a34", "#8aa24c"], { step: 2, rough: 0.16 }); K.bush(7.2, 4.2, 1.9, 2.7, ["#97a596", "#a5b2a3", "#8a998a"]); K.bush(11.6, 5.6, 1.7, 2.6, ["#4f6d33", "#5d7d3c", "#466230"]); }

// one piece: all its shapes in one mesh, all its pictures in one picture, and the fence's bars in another
export const draw = (K, kit) => { KIT = kit; K.F0 = F; const D = tools(K, pictures(kit)); K.piece(() => K.use(F, () => { timber(K, D); brick(K, D); street(K, D); })); K.out.push({ ...K.nets, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], color: [1, 1, 1], map: bars(kit), opacity: 0.99, roughness: 0.7, doubleSide: true }); };

// what you walk and drive into: the fence and its gates, and each block with its stairs. You stand on the ground everywhere (nobody gets up on a verandah), but for the paths
export const walls = C => { const P = pts => C.polygon(pts.map(q => on(...q))), box = (x0, x1, o0, o1) => P([[x0, o0], [x1, o0], [x1, o1], [x0, o1]]), run = (a, b, t = 0.14) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * t / 2, (b[0] - a[0]) / l * t / 2]; P([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); };
  for (let i = 0; i + 1 < FENCE.length; i++) run(FENCE[i], FENCE[i + 1]);
  box(-0.2, 16.25, -12.7, -3.05); box(2.7, 7.62, -3.1, 0.68); box(0.95, 2.2, -3.1, -1.9); box(9.6, 47, -23.7, -13.9); box(27.95, 32.95, -13.95, -9.62); box(33.5, 36.6, -13.95, -10.25); box(18.5, 19.9, -13.95, -9.75); box(36.7, 38.05, -13.95, -9.85); box(42.55, 64.45, -13.9, -0.28); box(50.1, 52.1, -0.35, 2);
  box(52.6, 99.4, -32.6, -18.85); box(80.7, 98.4, -16.2, -5.35); box(49.2, 66.2, -57.3, -35.2); box(54.6, 106.4, -66, -55.7); box(87, 106.2, -55.7, -49.5); box(87, 93.2, -49.5, -35.9);
  for (const [x, o] of [[37.5, 5.2], [41.75, 7.25], [56.4, 6.6]]) C.polygon(Object.assign([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => on(x + i * 0.45, o + j * 0.45)), { tree: true })); for (const x of [111.83, 113.97]) box(x - 0.12, x + 0.12, 11.73, 11.97); box(79.2, 79.28, 13.2, 14.5); for (const o of [13.22, 14.48]) box(74.7, 74.8, o - 0.05, o + 0.05); };
const PATHS = [[[98, 12.95], [104.2, 12.95], [106.3, 20.45], [96.1, 20.45]]], inside = (P, a, o) => { let k = 0; for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; k += (q[0] - p[0]) * (o - p[1]) - (q[1] - p[1]) * (a - p[0]) >= 0 ? 1 : -1; } return Math.abs(k) === 4; };
export const floor = (x, z, g) => { if (x < -222 || x > -204 || z < 105 || z > 120) return g; const [a, o] = off(x, z); return PATHS.some(p => inside(p, a, o)) ? g + (o > 16.6 ? 0.068 : 0.045) : g; };

export function install(T, m, { kit }) {
  let H = null, seen = null; const probe = () => [[0, 10], [40, 10], [100, 15], [50, 0], [20, -14], [80, -10], [118, 8], [140, -15]].map(p => m.groundAt(...on(...p)));
  const make = () => { const K = kit.kit(m); draw(K, kit); H?.remove?.(); H = m.addParts(K.out); seen = probe(); };
  make();
  return { piece: "moorooka-state-school.mjs", floor, walls, remove: () => { H?.remove?.(); H = null; }, swapped: () => { if (probe().some((y, i) => Math.abs(y - seen[i]) > 0.02)) make(); } };
}
