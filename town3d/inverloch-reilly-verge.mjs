// The scout hall's corner of Reilly Street and Bayview Avenue, Inverloch, and the Recreation Reserve's side of Reilly Street from there down to the netball courts: the concrete island in the mouth of the
// street with its way across, the footpath that cuts the corner, the black wire fence and its double gate, the bushes behind it, and the grass and big old trees along the kerb. The town had a footpath
// 4 m wide all down that side, with the power line on it, and bare lawn on the corner. From Rod's 11 photos of 27 December 2026 (none of them is in here).
//
// Where things are is off the state's aerial photo, to about 30 cm: Reilly Street and Bayview Avenue run where the town has them. The two photos from the corner were lined up with it (to about 3 px in
// 2,000), which is where the signs, the gate and the fence's height come from; the rest were lined up by the kerb and the trees, so the bushes by the hall are good to about a metre.
// The land's lower here than it is by the kerb, so the grass slopes down off it, where the real grass is level.
//
// Guesses: which plants, and how many; what the signs that face away from the photos say (the yellow one, and the two by the kerb); which posts the wires go to down the street.
// Left out: number plates, the carnival's trucks, and what's on the blue plate under the street's name.
import { clear, four, inside, line } from "./inverloch-kit.mjs?v=15";
import { scrub, beside, HUES } from "./inverloch-scrub.mjs?v=4";

// ---- Reilly Street's own measure: metres south down it from where it meets Bayview Avenue, and metres east of its middle
const S = [-.12617, .99201], E = [.99201, .12617];
export const R = (s, e) => [-130.9 + S[0] * s + E[0] * e, -618.8 + S[1] * s + E[1] * e];
export const from = (x, z) => [(x + 130.9) * S[0] + (z + 618.8) * S[1], (x + 130.9) * E[0] + (z + 618.8) * E[1]];

// ---- the kerb down the reserve's side, and the corner: where the two streets' edges would meet, how far out it's rounded, where it's let down for the crossing, where the netball club's drive is.
// `arc`: spots round the corner this far in from the kerb, from Reilly Street's end of it to Bayview Avenue's
const EDGE = -5.35, BAY = [.992605, .121387], T45 = 11.55;
export const KERB = { edge: EDGE, tip: [-135.703, -623.442], r: 11.5, way: [8.3, 11.6], end: 156.2, bay: BAY };
const MID = [KERB.tip[0] + S[0] * T45 - E[0] * KERB.r, KERB.tip[1] + S[1] * T45 - E[1] * KERB.r];
export const arc = (o, n = 10) => { const a0 = Math.atan2(E[1], E[0]), a1 = Math.atan2(-BAY[0], BAY[1]); return Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [MID[0] + Math.cos(t) * (KERB.r - o), MID[1] + Math.sin(t) * (KERB.r - o)]; }); };
// (Bayview Avenue's south kerb: t metres west of where the two would meet, and this far in from it)
export const bay = (t, o = 0) => [KERB.tip[0] - BAY[0] * t - BAY[1] * o, KERB.tip[1] - BAY[1] * t + BAY[0] * o];

// ---- the footpath's middle, from the bus shelter to the corner and across it; and the concrete up to the kerb where you cross
export const PATH = [[-210.8, -630.5], [-200, -628.85], [-190, -627.4], [-182, -626.35], [-172, -624.75], [-162, -623.3], [-158.4, -622.65], [-156, -621.5], [-147.5, -614.95], [-143.2, -611.55], [-141.4, -610.6], [-139.9, -610.2]], WIDE = 1.8;
export const RAMP = [[-139.9, -611.1], R(8.15, -5.72), R(11.75, -5.72), [-139.9, -609.3]];
// ---- the wire: down from the hall, round the corner to the gate, on along the path; and from the carnival's to the hall's back corner
export const FENCE = { front: [[-145.3, -597.3], [-143.2, -606.6], [-141.85, -609.45], [-149.2, -614.7]], west: [[-152.4, -617], [-157.2, -620.7], [-168, -622.05], [-178.6, -623.4]], back: [[-150.45, -556.5], [-150.4, -562.2], [-156.6, -567.05]] };
export const GATE = [FENCE.front.at(-1), FENCE.west[0]];
// ---- the island: its north part, its south part, and the flat bit between where you cross; and its two signs
export const ISLAND = [[[-130.5, -622.8], [-130.05, -622.65], [-129.7, -622.05], [-130.47, -611.05], [-132.83, -611.35], [-131.15, -622], [-130.95, -622.5]], [[-133.3, -608.1], [-130.95, -608.05], [-132.15, -603.3], [-132.5, -602.75], [-132.95, -602.75], [-133.2, -603.3]]];
export const REST = [[-132.95, -611.22], [-130.55, -610.95], [-130.88, -608.2], [-133.2, -608.22]], BOARDS = [[-131.72, -614.5], [-132.7, -603.35]];
// ---- the power poles, on the far kerb
export const POLES = [R(33.4, 5.95), R(62.6, 5.95), R(91.8, 5.95), R(130.6, 5.95)];
// ---- the big old trees along the kerb: [x, z, how high, how wide each way]
export const TREES = [[-147.2, -548.2, 9, 4.2], [-148.1, -540.9, 9.4, 4.6], [-149.5, -531.2, 8.6, 4.5], [-151.7, -513, 8.4, 3.8], [-152.6, -505, 8.8, 4], [-153.7, -495.6, 9.6, 4.8], [-155.7, -478.8, 7.6, 3.5]];
// ---- the raised bed on the grass by the hall, and the bed behind the wire along Bayview Avenue
export const PLANTER = [[-148.2, -575.3], [-146.95, -575.2], [-146.85, -568.5], [-148.1, -568.6]], BED = [[-152.55, -617], [-157.1, -620.55], [-168, -621.9], [-178.5, -623.25], [-178.4, -617.45], [-168, -617.2], [-159.6, -617.05], [-164.5, -609.6], [-157.1, -608.3], [-153.5, -609.3]], LOG = [[-153.75, -609.8], [-153.1, -615.2]];

// (what stands in the way of people: the beds, the islands, and the bushes by the hall)
const HEDGE = [[-152.6, -558.6], [-149.2, -558.6], [-148, -564.6], [-148, -568.8], [-152.8, -568.8]];
export const gone = () => false;
export const noPeople = (x, z) => [BED, PLANTER, HEDGE, ...ISLAND].some(r => inside(r, x, z)) || TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 1);
// (no broken line down the middle where the island is)
export const noDash = (x, z) => { const [s, e] = from(x, z); return s > -9 && s < 29 && Math.abs(e) < 1.8; };
// the footpath the town made up down that side, right up to the road (and 4 cm over it round the corner, where the asphalt's laid again), with its power poles and whatever else stood on it; and the corner.
// The model only takes rings with no dents in them, so they're in pieces
export const clearings = [...[[bay(-.04, -.04), R(7.2, EDGE + .04), R(7.2, -10.6), bay(5.4, -.04)], [R(7.2, EDGE - .012), R(KERB.end, EDGE - .012), R(KERB.end, -10.6), R(7.2, -10.6)]].flatMap(r => clear(r)).map(c => ({ ...c, roads: true })), ...[[bay(6, .3), R(6, -6), R(14, -10.6), [-157, -621.2], bay(22, .3)], [[-157, -621.2], [-178, -623.6], bay(43, .3), bay(22, .3)], [R(6, -6), R(KERB.end, -6), R(KERB.end, -10.6), R(14, -10.6)]].flatMap(r => clear(r))];

// ---- the white paint, [x, z, x, z, how wide], which tools/inverloch/road-lines.mjs puts in with the rest of the town's: the lines down both sides of the island to a point, two bars in its tail, the stop
// line, and the short dashes across the way out
export const strokes = () => { const out = [], add = (a, b, w) => out.push([...a, ...b, w]), run = (pts, w, most = 6) => { for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]), n = Math.max(1, Math.ceil(Q.L / most)); for (let k = 0; k < n; k++) add(Q.at(Q.L * k / n), Q.at(Q.L * (k + 1) / n), w); } };
  run([[-133.12, -611.3], [-131.43, -622], [-131.15, -622.75], [-130.55, -623.1], [-129.95, -622.95], [-129.42, -622.15], [-130.17, -611]], .15); run([[-133.6, -608.15], [-134.1, -592.1], [-130.65, -608.05]], .15); add([-133.42, -601], [-132.72, -599.85], .34); add([-133.72, -598.2], [-133.32, -597], .3);
  run([bay(10.9, -.1), [-131.6, -623.05]], .3); { const Q = line([-129.2, -622.75], [-125.2, -622.25]); for (let u = 0; u < Q.L; u += 1.2) add(Q.at(u), Q.at(Math.min(Q.L, u + .6)), .15); }
  return out; };

const plate = (g, w, h, hex, edge) => { for (const [k, c] of [[1, edge], [.88, hex]]) { g.fillStyle = c; g.beginPath(); for (const [x, y] of [[.5, 0], [1, .5], [.5, 1], [0, .5]]) g.lineTo(w / 2 + (x - .5) * w * k, h / 2 + (y - .5) * h * k); g.closePath(); g.fill(); } };
export const art = {
  forty: [.45, .6, 62, (g, w, h, { box, text }) => { box("#c9ccc9", 0, 0, w, h); box("#f4f4f0", 1, 1, w - 2, h - 2); g.strokeStyle = "#c4262c"; g.lineWidth = w * .1; g.beginPath(); g.arc(w / 2, h * .46, w * .37, 0, 6.3); g.stroke(); text("40", w / 2, h * .475, h * .28, w * .46, "#17181a"); }, 0, 1],
  street: [.84, .2, 88, (g, w, h, { box, text }) => { box("#c9ccc9", 0, 0, w, h); box("#f1f1ec", 1, 1, w - 2, h - 2); text("REILLY ST", w / 2, h * .53, h * .68, w * .86, "#17181a"); }, 0, 1],
  ahead: [.86, .86, 56, (g, w, h) => { plate(g, w, h, "#e3b41f", "#23251f"); g.strokeStyle = g.fillStyle = "#1c1e1a"; g.lineWidth = w * .05; g.beginPath(); g.moveTo(w * .5, h * .82); g.lineTo(w * .5, h * .56); g.stroke(); g.beginPath(); for (const [x, y] of [[.42, .6], [.58, .6], [.5, .49]]) g.lineTo(w * x, h * y); g.closePath(); g.fill(); g.fillStyle = "#c4262c"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; g.lineTo(w * .5 + Math.cos(a) * w * .14, h * .32 + Math.sin(a) * h * .14); } g.closePath(); g.fill(); }, 1, 1],
};

const SEED = 21;   // (what the plants are grown from. If a test says two leaves share a spot after a change here, try the next number)
export function build(K, T, m) {
  const { ground, small, solid, rgb } = K, BLACK = 0x1c1e20, GALV = 0x9aa0a3, CONC = 0xb4b2a8, OLD = 0xa5a39a, mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const road = (x, z) => m.roadSurfaceAt?.(x, z) ?? ground(x, z) + .26;

  // ==== the grass: up to the back of the kerb, and down off it to the land. `h`: how far over the land that is, so many metres in from the kerb
  const TOP = .275, OUT = 2.6, h = d => TOP * Math.max(0, 1 - d / OUT);
  const slope = (a, b, c, d) => { K.bank("lawn", a, b, 0, TOP, [c, d]); K.floor([a, b, c, d], (x, z) => { const [s, e] = from(x, z), q = Math.hypot(x - MID[0], z - MID[1]), d = s > 7.6 ? EDGE - .36 - e : KERB.r - .36 - q; return ground(x, z) + h(Math.max(0, d)); }); };
  { const IN = -.36, a = EDGE + IN, b = a - OUT, stops = [KERB.way[1] + .22]; for (let s = 20; s < KERB.end - 6; s += 9) stops.push(s); stops.push(KERB.end); for (let i = 0; i + 1 < stops.length; i++) slope(R(stops[i], a), R(stops[i + 1], a), R(stops[i + 1], b), R(stops[i], b));
    const p = arc(-IN), q = arc(-IN + OUT); for (let i = 0; i + 1 < p.length; i++) slope(p[i + 1], p[i], q[i], q[i + 1]); }

  // ==== the footpath, laid on the land, with a joint every couple of metres, and the slabs up to the kerb where you cross
  { const L = beside(PATH, -WIDE / 2), Q = beside(PATH, WIDE / 2); for (let i = 0; i + 1 < PATH.length; i++) { K.lay("concrete", [L[i], L[i + 1], Q[i + 1], Q[i]]); const l = line(PATH[i], PATH[i + 1]).L, n = Math.max(1, Math.round(l / 2.3)); for (let k = 1; k <= n; k++) if (i + 2 < PATH.length || k < n) K.mark([mix(mix(L[i], L[i + 1], k / n), mix(Q[i], Q[i + 1], k / n), .02), mix(mix(L[i], L[i + 1], k / n), mix(Q[i], Q[i + 1], k / n), .98)], .022, 0x88857b, .016); } }
  { const up = (x, z) => { const [, e] = from(x, z), t = Math.max(0, Math.min(1, (e + 7.75) / 2.03)); return ground(x, z) + .045 + .205 * t; }, [a, b, c, d] = RAMP; K.pave(RAMP, up, CONC); K.floor(RAMP, up); for (const [p, q] of [[a, b], [c, d]]) K.quad(solid, [p[0], ground(...p) - .1, p[1]], [q[0], ground(...q) - .1, q[1]], [q[0], up(...q), q[1]], [p[0], up(...p), p[1]], rgb(0x99968c));
    const F = [R(8.75, -5.95), R(11.15, -5.95), R(11.15, -6.6), R(8.75, -6.6)].map(p => [p[0], up(...p) + .014, p[1]]); K.quad(solid, F[0], F[3], F[2], F[1], rgb(0xd8d6cc)); }
  // (concrete from the path to the kerb by the school's crossing)
  K.lay("concrete", [bay(44.6, .55), bay(41.7, .55), [-177.1, -626.35], [-180, -626.8]]);

  // ==== the island, on the street: a kerb all round, sloping in, its foot on the road
  const cut = (P, s, way) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], a = (from(...p)[0] - s) * way, b = (from(...q)[0] - s) * way; return [...a >= 0 ? [p] : [], ...a * b < 0 ? [mix(p, q, a / (a - b))] : []]; }), raised = (ring, up = .15, d = .22) => { let s = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; s += p[0] * q[1] - q[0] * p[1]; }); const L = s < 0 ? ring : [...ring].reverse(), n = L.length, top = L.map((p, i) => { const a = L[(i + n - 1) % n], b = L[(i + 1) % n], u = line(a, p).n, v = line(p, b).n, w = [u[0] + v[0], u[1] + v[1]], l = Math.hypot(...w) || 1, k = d / Math.max(.6, (w[0] * u[0] + w[1] * u[1]) / l) / l; return [p[0] - w[0] * k, p[1] - w[1] * k]; }), X = (p, y) => [p[0], road(...p) + y, p[1]];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; K.quad(solid, X(L[i], -.1), X(L[j], -.1), X(L[j], up - .06), X(L[i], up - .06), rgb(OLD, .86)); K.quad(solid, X(L[i], up - .06), X(L[j], up - .06), X(top[j], up), X(top[i], up), rgb(OLD, 1)); } K.pave(top, (x, z) => road(x, z) + up, 0xaaa89e); K.floor(L, (x, z) => road(x, z) + up); for (let a = -5; a < 17; a += 4) { const on = cut(cut(top, a, 1), a + 4, -1); if (on.length > 2) K.mark(on, 0, 0xa6a49a, Math.min(...on.map(p => road(...p) - ground(...p))) + .03); } };  // (the marks are inside it, 6 to 10 cm up: from high in the air the street's drawn over anything else that's so close to it)
  ISLAND.forEach(r => raised(r)); { const y = (x, z) => road(x, z) + .03, [a, b, c, d] = REST, at = (u, v) => mix(mix(a, b, u), mix(d, c, u), v), over = Math.max(...REST.map(p => road(...p) - ground(...p))); K.mark(REST, 0, 0xa8a69c, over - .012); K.floor(REST, y); for (const [u, v] of [[.08, .44], [.56, .92]]) K.mark([at(u, .06), at(v, .06), at(v, .94), at(u, .94)], 0, 0xe2e0d6, over + .004); }
  // (joints across it)
  { const [w, e] = [[ISLAND[0][5], ISLAND[0][4]], [ISLAND[0][2], ISLAND[0][3]]], X = p => [p[0], road(...p) + .164, p[1]]; for (const t of [.18, .42, .66, .87]) { const a = mix(...w, t), b = mix(...e, t), Q = line(a, b), q = o => [Q.at(.26, o), Q.at(Q.L - .26, o)]; const [p0, p1] = q(-.012), [r0, r1] = q(.012); K.quad(solid, X(p0), X(r0), X(r1), X(p1), rgb(0x6f6c64)); } }

  // ==== the wire: black chain wire on black posts, its top rail following the land
  const wire = (pts, high, { step = 2.95, ends = [1, 1] } = {}) => { for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]), n = Math.max(1, Math.round(Q.L / step)), at = k => { const [x, z] = Q.at(Q.L * k / n); return [x, z, ground(x, z)]; }, X = (p, y) => [p[0], p[2] + y, p[1]]; let p = at(0); for (let k = 1; k <= n; k++) { const q = at(k); K.net(X(p, .04), X(q, .04), X(q, high - .02), X(p, high - .02)); K.beam(X(p, high), X(q, high), .021, BLACK); if (k < n || i + 2 < pts.length) K.pole(q[0], q[1], q[2] - .2, q[2] + high + .05, .033, BLACK, 5); p = q; } K.wallIn(four(Q, 0, Q.L, -.05, .05)); }
    [pts[0], pts.at(-1)].forEach(([x, z], i) => { if (!ends[i]) return; const g = ground(x, z); K.pole(x, z, g - .2, g + high + .1, .045, BLACK, 6); }); };
  wire(FENCE.front, 1.75); wire(FENCE.west, 1.7); wire(FENCE.back, 1.72, { ends: [0, 1] });
  // the double gate, shut: a frame round each half, with a bar down the middle and one across
  { const [a, b] = GATE, Q = line(a, b), half = Q.L / 2; for (const [u0, u1] of [[.09, half - .025], [half + .025, Q.L - .09]]) { const X = (u, y) => { const [x, z] = Q.at(u); return [x, ground(x, z) + y, z]; }, c = (u0 + u1) / 2; K.net(X(u0, .1), X(u1, .1), X(u1, 1.68), X(u0, 1.68)); for (const y of [.1, .9, 1.7]) K.beam(X(u0, y), X(u1, y), .02, BLACK); for (const u of [u0, c, u1]) K.beam(X(u, .1), X(u, 1.7), .02, BLACK); } K.wallIn(four(Q, 0, Q.L, -.05, .05)); }

  // ==== the signs. One on a post: its picture, where, the way it faces, how wide, its foot and top over what it stands on, and its back's shape if it isn't square ([along, up], each 0 to 1)
  const EIGHT = Array.from({ length: 8 }, (_, i) => [.5 + Math.cos((i + .5) * Math.PI / 4) * .54, .5 + Math.sin((i + .5) * Math.PI / 4) * .54]), DIAMOND = [[.5, 0], [1, .5], [.5, 1], [0, .5]];
  // (`lean`: how far over its top is, [x, z] for each metre up)
  const sign = (name, [x, z], [dx, dz], w, y0, y1, { on = ground, shape, back = 0x8d9396, lean = [0, 0] } = {}) => { const l = Math.hypot(dx, dz), n = [dx / l, dz / l], r = [n[1], -n[0]], g = on(x, z), X = (u, y, o) => [x + r[0] * u + n[0] * o + lean[0] * y, g + y, z + r[1] * u + n[1] * o + lean[1] * y]; if (name) K.pic(name, X(-w / 2, y0, .062), X(w / 2, y0, .062), X(w / 2, y1, .062), X(-w / 2, y1, .062));
    const q = (shape || [[0, 0], [1, 0], [1, 1], [0, 1]]).map(([u, v]) => X((u - .5) * w, y0 + (y1 - y0) * v, .045)); for (let i = 1; i + 1 < q.length; i++) { K.tri(solid, q[0], q[i + 1], q[i], rgb(back)); if (!name) K.tri(solid, ...[q[0], q[i], q[i + 1]].map(p => [p[0] + n[0] * .012, p[1], p[2] + n[1] * .012]), rgb(0xe4e6e2)); } };
  const stick = ([x, z], high, { on = ground, r = .032, hex = GALV, lean = [0, 0] } = {}) => { const g = on(x, z); K.limb([x - lean[0] * .15, g - .15, z - lean[1] * .15], [x + lean[0] * high, g + high, z + lean[1] * high], r, r, hex); K.post(x, z, r + .05); }, kerbside = (x, z) => ground(x, z) + h(EDGE - .36 - from(x, z)[1]);
  { const on = (x, z) => road(x, z) + .15, far = [S[0], S[1]], near = [.35, -1], west = [-1, -.12], east = [1, .12];
    // stop, leaning over towards the hall; keep left at each end of the island; the street's name; and 40 on the avenue
    { const p = [-137.95, -613.1], lean = [.03, .19], f = (x, z) => ground(x, z) + h(KERB.r - .36 - Math.hypot(x - MID[0], z - MID[1])); stick(p, 2.85, { on: f, r: .036, lean }); sign("surfside.stop", p, far, .75, 2.12, 2.87, { on: f, shape: EIGHT, lean }); }
    stick(BOARDS[0], 1, { on, r: .04, hex: BLACK }); sign("surfside.keep", BOARDS[0], near, .45, .38, 1.02, { on }); stick(BOARDS[1], 1.12, { on, r: .035, hex: 0x3a3e41 }); sign("surfside.keep", BOARDS[1], far, .45, .46, 1.12, { on });
    { const p = [-146.4, -620.45], g = ground(...p); stick(p, 3.4, { r: .038 }); for (const [y, l, t, hex] of [[3.14, .84, .2, null], [2.94, .6, .15, 0x24489c]]) { const X = (s, o, v) => [p[0] + S[0] * s + E[0] * o, g + y + v, p[1] + S[1] * s + E[1] * o]; for (const o of [.05, -.05]) { const [a, b] = o > 0 ? [l + .04, .04] : [.04, l + .04]; if (hex == null) K.pic("street", X(a, o, 0), X(b, o, 0), X(b, o, t), X(a, o, t)); else K.quad(solid, X(a, o, 0), X(b, o, 0), X(b, o, t), X(a, o, t), rgb(hex)); } K.quad(solid, X(.04, .048, t), X(l + .04, .048, t), X(l + .04, -.048, t), X(.04, -.048, t), rgb(0xbfc3c4)); } }
    { const p = [-157.7, -624.35]; stick(p, 2.75); sign("forty", p, east, .5, 2.08, 2.72); }
    // down Reilly Street: 40 again for whoever's coming the other way, two small ones side on to the kerb, and the yellow one for whoever's coming up to the corner
    const o = { on: kerbside }, a = R(29.8, -6.7), b = R(32.2, -6.7), c = R(54.5, -6.6), d = R(60.6, -6.55); stick(a, 2.62, o); sign("forty", a, [-far[0], -far[1]], .58, 1.86, 2.6, o); stick(b, 2.4, o); sign(null, b, east, .32, 1.85, 2.38, o); stick(c, 2.55, { ...o, r: .036 }); sign("ahead", c, far, .86, 1.66, 2.52, { ...o, shape: DIAMOND }); stick(d, 2.42, o); sign(null, d, east, .32, 1.88, 2.4, o); }

  // ==== the power line, which the town had down this side, on the footpath: from the green pole across the street on down the far kerb
  { const WOOD = 0x6f6153, line3 = [[[-125.67, -605.04], 10.5, .6], ...POLES.map(p => [p, 9.1, .95])].map(([p, high, half]) => ({ p, y: ground(...p) + high, half })), n = small ? 2 : 4, dir = [S[0], S[1]], side = [E[0], E[1]];
    for (const [x, z] of POLES) { const g = ground(x, z); K.limb([x, g - .3, z], [x, g + 9.2, z], .15, .1, WOOD); K.box([x, z], side, 2.3, .13, .12, g + 8.5, 0x7a6c5c); for (const o of [-.95, 0, .95]) K.box([x + side[0] * o, z + side[1] * o], side, .08, .16, .08, g + 8.65, 0x6d5046); K.post(x, z, .2); }
    for (let i = 0; i + 1 < line3.length; i++) { const a = line3[i], b = line3[i + 1]; for (const o of [-1, 0, 1]) { const P = t => [a.p[0] + (b.p[0] - a.p[0]) * t + side[0] * o * (a.half + (b.half - a.half) * t), a.y + (b.y - a.y) * t - 2.4 * t * (1 - t) - .26, a.p[1] + (b.p[1] - a.p[1]) * t + side[1] * o * (a.half + (b.half - a.half) * t)]; for (let k = 0; k < n; k++) { const p = P(k / n), q = P((k + 1) / n); K.quad(solid, p, q, [q[0], q[1] + .035, q[2]], [p[0], p[1] + .035, p[2]], rgb(0x2a2c2e)); } } } }

  // ==== what grows here
  const G = scrub(K, { seed: SEED }), { span, card, crest } = G;
  // the old trees: a thick bent trunk or two, and a dark, close head of leaves that hangs down at the edge
  const LEAF = [.3, .4, .23], SHADE = [.24, .32, .19], BARK = 0x51473c;
  for (const [x, z, high, wide] of TREES) { const g = ground(x, z), a0 = span(0, 6.28), fork = [x + span(-.15, .15), g + span(.9, 1.3), z + span(-.15, .15)]; K.limb([x, g - .3, z], fork, .42, .34, BARK); K.plant(x, z, .45);
    for (let i = 0; i < 3; i++) { const a = a0 + i * 2.1 + span(-.3, .3), P = (d, y) => [x + Math.cos(a) * wide * d, g + high * y, z + Math.sin(a) * wide * d], k = P(span(.14, .22), span(.26, .32)), t = P(span(.36, .5), span(.5, .6)); K.limb([fork[0] + Math.cos(a) * .12, fork[1] - .15, fork[2] + Math.sin(a) * .12], k, .23, .18, BARK, span(.92, 1.05)); K.limb(k, t, .18, .09, BARK, .95); }
    // (its head: lumps in two rings and one on top, each with leaves all round it, and more hanging down at the edge)
    for (const [n, d, y, r] of small ? [[4, .6, .5, .5], [3, .32, .74, .5]] : [[6, .64, .47, .46], [4, .36, .7, .5], [1, 0, .84, .46]]) for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n + y * 5 + span(-.2, .2), X = x + Math.cos(a) * wide * d, Z = z + Math.sin(a) * wide * d, Y = high * y * span(.94, 1.06), q = wide * r * span(.9, 1.1); K.leaves(X, g + Y, Z, q * .8, q * .62, 0x2b3722, { rough: .2, n: 6 });
      const m = small ? 3 : 4; for (let j = 0; j < m; j++) { const t = a + (j - (d ? (m - 1) / 2 : 0)) * (d ? 1.15 : 6.283 / m), c = [Math.cos(t), Math.sin(t)]; card([X + c[0] * q * .72, Z + c[1] * q * .72], c, q * span(1.7, 2.1), q * span(1.3, 1.6), Y - q * span(.7, .9) + g - ground(X + c[0] * q * .72, Z + c[1] * q * .72), "clump", y < .6 ? SHADE : LEAF, span(.86, 1.12), -q * .22, 0); } crest(X, Z, q * .95, Y + q * .28 + g - ground(X, Z), span(.62, .74)); }
    for (let i = 0; i < (small ? 5 : 9); i++) { const a = a0 + i * 6.283 / (small ? 5 : 9) + span(-.2, .2), c = [Math.cos(a), Math.sin(a)], s = span(1.6, 2.2); card([x + c[0] * wide * .86, z + c[1] * wide * .86], c, s * 1.2, s, high * span(.25, .33), "clump", SHADE, span(.9, 1.15), -.25); } }
  // behind the wire along the avenue: big glossy bushes, some of them grey. [x, z, half as wide, how high, what colour]
  const TINT = { gloss: [.43, .55, .24], pale: [.42, .48, .35], tea: [.28, .37, .22], low: [.4, .54, .3], rose: [.34, .41, .29] };
  const round = (x, z, r, high, hue, k = 1) => { const a = span(0, 3), H = TINT[hue]; for (let i = 0; i < 3; i++) card([x, z], [Math.cos(a + i * 1.05), Math.sin(a + i * 1.05)], r * span(2.2, 2.6), high * span(1.05, 1.2), -.12, "bushy", H, k * span(.8, .98), 0, 0); for (let i = 0; i < 4; i++) { const t = a + .5 + i * 1.57, c = [Math.cos(t), Math.sin(t)]; card([x + c[0] * r * .55, z + c[1] * r * .55], c, r * span(1.5, 1.9), high * span(.65, .9), -.12, "bushy", H, k * span(.9, 1.1), 0, span(-.3, .3)); } };
  const big = (x, z, r, high, hue) => { K.leaves(x, ground(x, z) + high * .4, z, r * .56, high * .33, 0x20281a, { rough: .22, n: 6 }); round(x, z, r, high * .72, hue, .98); const a = span(0, 3); for (let i = 0; i < (small ? 3 : 5); i++) { const t = a + i * 6.283 / (small ? 3 : 5), c = [Math.cos(t), Math.sin(t)]; card([x + c[0] * r * .5, z + c[1] * r * .5], c, r * span(1.4, 1.8), high * span(.5, .6), high * .42, "clump", TINT[hue], span(.88, 1.06), -r * .3); } crest(x, z, r * .8, high * .74, .8); K.plant(x, z, r * .5); };
  for (const q of [[-157.3, -617.6, 1.5, 2.7, "gloss"], [-160.1, -619.4, 1.7, 3, "gloss"], [-162.9, -619.9, 1.6, 2.8, "gloss"], [-165.9, -620, 1.4, 2.6, "pale"], [-168.7, -620.2, 1.5, 2.8, "gloss"], [-172.4, -620.9, 1.6, 2.7, "pale"], [-175.8, -621.6, 1.4, 2.5, "gloss"], [-155.2, -612, 1.1, 2.8, "pale"]]) big(...q);
  { const p = [-158.6, -613.6]; G.tree(...p, 4.4, 2, { bark: 0x6d6255, hue: "leaf", trunks: 2, n: small ? 4 : 6, r: .08, from: .3 }); K.plant(...p, .16); }
  // rosemary along the foot of the wire in front of the hall
  for (const [t, r] of [[.05, .28], [.14, .3], [.25, .26], [.33, .28], [.43, .42], [.52, .24], [.64, .5], [.77, .42]]) { const p = mix(FENCE.front[0], FENCE.front[2], t); round(p[0] - .55, p[1] + .1, r, r * 1.75, "rose"); }
  // by the hall: tall tea-tree through the wire, low round bushes in front of it, and brown grass falling over the edge of its bed of sleepers
  for (const q of [[-150.6, -565.5, 1.15, 3.4, "tea"], [-150.5, -563.2, 1.1, 3.1, "tea"], [-150.7, -561.1, 1, 2.7, "tea"], [-150.6, -559.3, .85, 2.2, "tea"], [-152.6, -566.5, 1, 2.7, "tea"]]) big(...q); for (const [x, z, r, high, hue] of [[-148.9, -565.9, .95, 1.2, "low"], [-149.3, -567.5, 1.1, 1.4, "low"], [-151.2, -568.2, 1, 1.35, "low"]]) { round(x, z, r, high, hue); K.plant(x, z, r * .5); }
  K.lay("bed", PLANTER, .05); K.edge([...PLANTER, PLANTER[0]], .09, .22, 0x7d7265); K.wallIn(PLANTER);
  for (const [x, z, r, high] of [[-147.5, -569.4, .8, 1.15], [-147.55, -570.9, .9, 1.3], [-147.5, -572.5, .8, 1.1]]) { const a = span(0, 3); for (let i = 0; i < (small ? 3 : 4); i++) card([x, z], [Math.cos(a + i * .8), Math.sin(a + i * .8)], r * 2.5, high * 1.15, 0, "tuss", [.84, .73, .62], span(.88, 1.05), 0, 0); } round(-147.6, -574.3, .7, 1.1, "low");
  // the bark they grow in, and the log that keeps the cars off it
  K.lay("bark", BED); { const [a, b] = LOG.map((p, i) => [p[0], ground(...p) + .16 - i * .02, p[1]]); K.limb(a, b, .2, .17, 0x6d6357); for (const [p, r] of [[a, .2], [b, .17]]) { const q = line(LOG[0], LOG[1]).n, s = p === a ? 1 : -1, C = i => { const t = i / 5 * 6.283; return [p[0] + q[0] * Math.cos(t) * r * .98, p[1] + Math.sin(t) * r * .98, p[2] + q[1] * Math.cos(t) * r * .98]; }; for (let i = 0; i < 5; i++) K.tri(solid, p, ...(s > 0 ? [C(i), C(i + 1)] : [C(i + 1), C(i)]), rgb(0x9a8a70)); } K.wallIn(four(line(...LOG), 0, line(...LOG).L, -.2, .2)); }
}
