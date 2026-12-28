// Moorooka's clean-up (Ash's plan of 24 December 2026, Job 11: nothing built twice, sunk in the paving or poking up through it). Four things:
//  - what the model leaves out: the second copy of eight buildings, fences drawn along old lot lines right across sports grounds, two stray fence panels, a car in each of two roundabouts' gardens, five street lights in a road
//  - settle(): paving the app lays is cut along the ground's own folds and lifted wherever the ground came up through it (app.html hands it the street fronts' drives and forecourts, and the medians)
//  - what's drawn here instead: the concrete under the servos' canopies, the house at 52 Helles Street whose roof ran corner to corner, and Moorooka State School's pool, the right way round
//  - deck(): Beaudesert Road ran through the hill at Rocklea. The model asks here how high it lies (tools/moorooka/tidy_model.py puts the question in it)
// What was found and how, what's a guess and what's left are in town3d/README.md, "Moorooka: the clean-up".
//
// Everything is in the town's own metres: x east, z south, y above sea level.

// ======== left out ========
// Eight buildings are in the survey twice: a grey copy, then the same one again 5 to 10 cm bigger, in its own colours. The grey one's eaves and window hoods stuck out through the other's walls.
// The middle of each grey copy (the corners' average, as the model works it out). Five have exactly the middle of the building they're a copy of, so it goes by the order as well: the model
// goes through its buildings in the survey's order, and the grey one comes just before the other. So: the first of two in a row
export const TWICE = [[-85.925, 908.975], [-329.4125, 32.5375], [525.6, -1434.525], [-77.05, -1423.225], [627.675, -438.75], [58.45, -320.35], [879.275, -1070.75], [-1408.55, -677.35]];
// 52 Helles Street, one of its houses: drawn below (house)
export const HOUSE = [-322.21, -575.72];
let last = -1;
export const gone = (x, z) => { const i = TWICE.findIndex(([a, b]) => Math.abs(a - x) < 0.06 && Math.abs(b - z) < 0.06), copy = i >= 0 && i !== last; last = copy ? i : -1; return copy || Math.abs(HOUSE[0] - x) < 0.3 && Math.abs(HOUSE[1] - z) < 0.3; };

// Back fences the model draws along lot lines. In these grounds the lots were joined up long ago (the lots and zones in moorooka/council: sport and recreation, or a school, on both sides), so they
// ran right across the ovals and greens. A fence goes if its middle's inside one of these outlines
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
export const GROUNDS = [
  { name: "the cricket and football oval on Shaftesbury Street, and the park either side of it", P: [[1445, -1480], [1562, -1480], [1562, -1250], [1445, -1250]] },
  { name: "the school ground on Elmes Road, with its cricket oval and two courts", P: [[-1446, 1318], [-1240, 1352], [-1266, 1452], [-1464, 1415]] },
  { name: "the bowling greens between Querrin Street and School Road", P: [[-906, -1625], [-858, -1625], [-861, -1587], [-867, -1564], [-871, -1556], [-912, -1564]] },
  { name: "St Brendan's oval on Brier Street", P: [[-716, 291], [-700, 291], [-700, 351], [-716, 351]] },
];
// two panels standing by themselves in the front yards at 52 Helles Street, one of them with its end inside the house
export const PANELS = [[-324.05, -564.25], [-302.8, -562]];
export const ownFence = (x, z) => PANELS.some(([a, b]) => Math.abs(a - x) < 0.3 && Math.abs(b - z) < 0.3) || GROUNDS.some(g => inside(g.P, x, z));

// parked cars that stood in the garden in the middle of a roundabout
export const CARS = [[287.5, 680.25], [101, -269]];

// ======== paving that the ground doesn't come up through ========
// A drive or a forecourt is laid flat, or from corner to corner, and the ground bulges up through the middle of it: a jagged patch of lawn in the concrete. Inverloch's model puts all of its
// paving right by itself (anSettle, tools/lidar/model_lidar.py). This does the same for the parts it's given: where the ground's higher than a flat triangle, or closer under it than `least`, the
// triangle is cut along the ground's own folds and each corner lifted to just over the ground. Anything clear of the ground isn't touched. Two things one over the other stay that way round.
const lift = (d, least) => d >= least + 0.015 ? d : least + 0.015 * Math.exp((d - least - 0.015) / 0.08);
// the part of an outline where a*x + b*z + c is 0 or more. A point is [x, z, and how much of the triangle's second and third corner it is]
const half = (P, a, b, c) => { const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = a * p[0] + b * p[1] + c, e = a * q[0] + b * q[1] + c; if (d >= 0) out.push(p); if (d > 0 && e < 0 || d < 0 && e > 0) { const t = d / (d - e); out.push(p.map((v, k) => v + (q[k] - v) * t)); } } return out; };
const over = (a, b, c, x, z) => { const D = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]), u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / D, w = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / D; return u >= -1e-6 && w >= -1e-6 && u + w <= 1.000001 ? a[1] + u * (b[1] - a[1]) + w * (c[1] - a[1]) : null; };  // (how high a triangle is at a spot, or null)
const area = P => { let s = 0; for (let i = 1; i + 1 < P.length; i++) s += (P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i + 1][0] - P[0][0]) * (P[i][1] - P[0][1]); return Math.abs(s) / 2; };
// a triangle cut along the ground's folds: its squares, and the slant across each (the model's own two triangles a square)
const folds = (h, T) => { const out = [], xs = T.map(p => p[0]), zs = T.map(p => p[1]), i0 = Math.floor((Math.min(...xs) - h.xMin) / h.dx), i1 = Math.floor((Math.max(...xs) - h.xMin) / h.dx), j0 = Math.floor((Math.min(...zs) - h.zMin) / h.dz), j1 = Math.floor((Math.max(...zs) - h.zMin) / h.dz);
  for (let j = j0; j <= j1; j++) { const z0 = h.zMin + j * h.dz, row = half(half(T, 0, 1, -z0), 0, -1, z0 + h.dz); if (row.length < 3) continue;
    for (let i = i0; i <= i1; i++) { const x0 = h.xMin + i * h.dx, sq = half(half(row, 1, 0, -x0), -1, 0, x0 + h.dx); if (sq.length < 3) continue;
      const a = 1 / h.dx, b = 1 / h.dz, c = -x0 * a - z0 * b - 1; for (const P of [half(sq, -a, -b, -c), half(sq, a, b, c)]) if (P.length > 2 && area(P) > 1e-5) out.push(P); } }
  return out; };
const settled = (p, h, least, steep) => { const P = p.positions, I = p.indices, n = P ? I ? I.length : P.length / 3 : 0, M = p.matrix; if (n < 3 || M && Array.from(M).some((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) > 1e-9)) return p;
  const cols = [["positions", 3], ["normals", 3], ["colors", 3], ["uvs", 2]].filter(q => p[q[0]]), found = [];
  for (let t = 0; t + 2 < n; t += 3) { const a = (I ? I[t] : t) * 3, b = (I ? I[t + 1] : t + 1) * 3, c = (I ? I[t + 2] : t + 2) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2], up = uz * wx - ux * wz;
    if (Math.abs(up) < 0.02) continue; const nx = uy * wz - uz * wy, nz = ux * wy - uy * wx; if (nx * nx + nz * nz > steep * up * up) continue;  // (upright, steep or tiny)
    const ha = P[a + 1] - h.yAt(P[a], P[a + 2]); if (!(ha < 1 && ha > -1)) continue; const hb = P[b + 1] - h.yAt(P[b], P[b + 2]), hc = P[c + 1] - h.yAt(P[c], P[c + 2]), low = Math.min(ha, hb, hc), wide = Math.max(Math.abs(ux), Math.abs(uz), Math.abs(wx), Math.abs(wz), Math.abs(ux - wx), Math.abs(uz - wz)); if (low < -1 || low > (wide > 1.2 ? 0.6 : least)) continue;
    let lo = 9; const ps = folds(h, [[P[a], P[a + 2], 0, 0], [P[b], P[b + 2], 1, 0], [P[c], P[c + 2], 0, 1]]); for (const q of ps) for (const v of q) { const g = h.yAt(v[0], v[1]), d = P[a + 1] + uy * v[2] + wy * v[3] - g; if (d < lo) lo = d; v.y = g + lift(d, least); }
    if (lo < least && lo > -2) found.push({ t, a: a / 3, b: b / 3, c: c / 3, ps }); }
  if (!found.length) return p;
  const drop = new Set(found.map(q => q.t)), more = found.reduce((s, q) => s + q.ps.reduce((k, P) => k + (P.length - 2) * 3, 0), 0), kept = I ? P.length / 3 : n - n % 3 - found.length * 3, out = { ...p }; let o = kept;
  for (const [k, w] of cols) { const was = p[k], to = out[k] = new Float32Array((kept + more) * w); if (I) to.set(was); else { let i = 0; for (let t = 0; t + 2 < n; t += 3) if (!drop.has(t)) { for (let q = 0; q < w * 3; q++) to[i++] = was[t * w + q]; } } }
  const idx = I && []; if (I) for (let t = 0; t + 2 < n; t += 3) if (!drop.has(t)) idx.push(I[t], I[t + 1], I[t + 2]);
  for (const { a, b, c, ps } of found) for (const Q of ps) for (let i = 1; i + 1 < Q.length; i++) for (const v of [Q[0], Q[i], Q[i + 1]]) { for (const [k, w] of cols) { const s = p[k]; for (let q = 0; q < w; q++) out[k][o * w + q] = k === "positions" && q === 1 ? v.y : s[a * w + q] * (1 - v[2] - v[3]) + s[b * w + q] * v[2] + s[c * w + q] * v[3]; } if (idx) idx.push(o); o++; }
  if (idx) out.indices = idx; return out; };
export const settle = (parts, m, least = 0.02, steep = 0.12) => { const h = m.lgDebug?.()?.hf; return h?.yAt && h.dx > 0 ? parts.map(p => settled(p, h, least, steep)) : parts; };

// ======== a road that ran through the hill ========
// The model draws a road over a bridge as a straight line from one end to the other, with a slight arch. The survey has 340 m of Beaudesert Road at Rocklea as one bridge, over Railway Parade and the
// railway, but its land has no dip for them to go under: it's a rise, with the tracks on top. So both ways of the road were up to 2.7 m down inside it, for 160 m, with grass over them and the tops of
// their side walls sticking out. It's laid on the ground here, like any other road, with no walls: Railway Parade meets it on the level, and the tracks go under it.
// (The real one's an overpass. To build that, the ground under it has to come down first. Fairfield Road, south of its bridge, cuts through the side of a bank too: that one needs its ground changed)
const LAID = [-650, 1300, -580, 1655], decks = new Map();
// the three tracks that cross it, from the survey (tenths of a metre), and the top of their rails: 44 cm over a smoothed line of the ground, by the model's own sums
const TRACKS = [[-6700, 15352, -6481, 15531, -6320, 15671, -6056, 15910, -5836, 16129], [-5712, 16198, -5902, 16003, -6105, 15811, -6518, 15454, -7126, 14947], [-5728, 16047, -5883, 15873, -5966, 15790, -6115, 15649, -6467, 15339, -6784, 15089]];
const tops = h => TRACKS.map(q => { const P = []; for (let l = 0; l + 3 < q.length; l += 2) { const [a, b, c, d] = q.slice(l, l + 4).map(v => v / 10), n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 6)); for (let k = l ? 1 : 0; k <= n; k++) P.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const g = P.map(v => h.yAt(v[0], v[1])), soft = s => s.map((_, k) => { const w = s.slice(Math.max(0, k - 4), k + 5); return w.reduce((a, b) => a + b, 0) / w.length; }), y = soft(soft(g)); return P.map((v, k) => [v[0], v[1], Math.max(y[k], g[k] - 0.2) + 0.44]); });
// p: the road's place in the survey's list. S, W and V: its right side as you drive it, its middle and its left, [x, y, z, x, y, z, ...], a point every 6 m. h: the ground. It gives back how far down
// the left side goes, and then there are no walls, and nothing down the right side, where the two ways lie over each other; or 0, and the model draws the bridge its own way
export const deck = (p, S, W, V, F, h) => { const n = W.length / 3, m = (n >> 1) * 3; if (!(W[m] > LAID[0] && W[m] < LAID[2] && W[m + 2] > LAID[1] && W[m + 2] < LAID[3])) return 0; decks.set(p, [S, W, V]);
  const G = tops(h), need = (x, z) => { let y = h.yAt(x, z); for (const P of G) for (let k = 0; k + 1 < P.length; k++) { const [a, b, c] = P[k], ux = P[k + 1][0] - a, uz = P[k + 1][1] - b, q = ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz); if (q >= 0 && q <= 1 && Math.abs((x - a) * uz - (z - b) * ux) / Math.hypot(ux, uz) < 1.6) y = Math.max(y, c + (P[k + 1][2] - c) * q); } return y + 0.03; };
  // 5 cm over the ground at each corner, 2 at its two ends, which meet the street
  for (const A of [S, W, V]) for (let k = 0; k < n; k++) A[k * 3 + 1] = h.yAt(A[k * 3], A[k * 3 + 2]) + (k && k < n - 1 ? 0.05 : 0.02);
  // then how much more each point needs, so that nowhere does the ground (at any of its folds) or a track come to within 3 cm of the pieces either side of it
  const up = new Array(n).fill(0); for (let k = 0; k + 1 < n; k++) { const a = k * 3; for (const [A, B] of [[S, W], [W, V]]) for (const T of [[[A, a], [A, a + 3], [B, a + 3]], [[A, a], [B, a + 3], [B, a]]]) { const c = T.map(([q, i], k) => [q[i], q[i + 2], +(k === 1), +(k === 2)]), at = folds(h, c).flat();
    if (G.some(P => P.some(v => Math.hypot(v[0] - W[a], v[1] - W[a + 2]) < 14))) for (let u = 0; u <= 12; u++) for (let v = 0; v <= 12 - u; v++) at.push([0, 1].map(k => c[0][k] + ((c[1][k] - c[0][k]) * u + (c[2][k] - c[0][k]) * v) / 12).concat(u / 12, v / 12));
    for (const v of at) { const d = need(v[0], v[1]) - T[0][0][T[0][1] + 1] * (1 - v[2] - v[3]) - T[1][0][T[1][1] + 1] * v[2] - T[2][0][T[2][1] + 1] * v[3]; up[k] = Math.max(up[k], d); up[k + 1] = Math.max(up[k + 1], d); } } }
  // smoothed along the road without losing any of it (the most within two points either way, then the mean of that), so it's a long low hump over the tracks
  const near = (L, f) => L.map((_, k) => f(L.slice(Math.max(0, k - 2), k + 3))), soft = near(near(up, w => Math.max(...w)), w => w.reduce((a, b) => a + b, 0) / w.length);
  for (const A of [S, W, V]) for (let k = 1; k < n - 1; k++) A[k * 3 + 1] += soft[k]; return 1.5; };
// street lights of the roads beside it, which stood in its lanes: hidden (they were in the grass that lay over it)
export const LAMPS = [[-633, 1489.4], [-638.6, 1476.9], [-638.9, 1430.6], [-640.2, 1384.3], [-633.4, 1535.6]];
// how high that road is at a spot, so you stand and drive on what's drawn: null beside it, undefined for any road that isn't laid here
export const deckOn = (p, x, z) => { const D = decks.get(p); if (!D) return undefined; const [S, W, V] = D; let best = null; for (let a = 0; a + 5 < W.length; a += 3) { if (Math.abs(W[a] - x) > 12 || Math.abs(W[a + 2] - z) > 12) continue;
    for (const [A, B] of [[S, W], [W, V]]) { const at = (q, i) => [q[i], q[i + 1], q[i + 2]], y = over(at(A, a), at(A, a + 3), at(B, a + 3), x, z) ?? over(at(A, a), at(B, a + 3), at(B, a), x, z); if (y != null && (best == null || y > best)) best = y; } } return best; };

// ======== the concrete under the servos' canopies ========
// The model lays each one from corner to corner of its canopy, in two to six triangles 5 cm over the ground at the corners, so the ground came up through the middle: half of the Ampol's was under
// the forecourt. Here it's the same shape in the same grey, 1.5 cm over the model's and never under the ground, with an edge to it. Only where the ground does come through: Pearl Energy's (930 Ipswich
// Road) and the 7-Eleven's on Toohey Road are clear of it. P: the canopy's corners in the survey, T: the model's own triangles, up: how far over the model's
const CANOPIES = [
  { at: "Ampol, 345 Beaudesert Road", P: [-381, 528.7, -383.5, 545.5, -399, 543.1, -400.4, 552, -371.4, 556.3, -370.1, 547.5, -372.8, 547.1, -370.3, 530.3], T: [1, 7, 0, 6, 4, 5, 4, 2, 3, 1, 6, 7, 4, 1, 2, 1, 4, 6] },
  { at: "Liberty, 1029 Ipswich Road", P: [-884.3, -322.9, -864.8, -353.3, -867.7, -355.1, -866.6, -356.9, -869.8, -358.9, -889.3, -328.6, -886, -326.5, -887.2, -324.7], T: [1, 7, 0, 6, 4, 5, 4, 2, 3, 1, 6, 7, 6, 2, 4, 2, 6, 1] },
  { at: "7-Eleven, 841 Ipswich Road", P: [-246, -1173.9, -236.7, -1184.9, -226.6, -1176.3, -220.4, -1183.6, -240.4, -1200.8, -256.1, -1182.5], T: [1, 5, 0, 4, 2, 3, 1, 4, 5, 4, 1, 2] },
  { at: "BP, 1129 Ipswich Road", P: [-1151.8, 57.3, -1122.2, 55.6, -1123.1, 40.1, -1152.7, 41.8], T: [1, 3, 0, 3, 1, 2] },
  { at: "BP Annerley, 810 Ipswich Road", P: [-28.3, -1353.9, -35, -1344.7, -8.3, -1325.3, 6.1, -1345.2, -7, -1354.7, -14.7, -1344.1], T: [1, 5, 0, 5, 3, 4, 2, 5, 1, 5, 2, 3] },
  { at: "Moorooka Servo, 483 Beaudesert Road", up: 0.065, P: [-590.2, 1171.6, -585.8, 1157, -592.7, 1154.9, -597.1, 1169.5], T: [1, 3, 0, 3, 1, 2] },  // (over the forecourt the street's fronts lay there: the two crossed)
].map(c => ({ up: 0.015, ...c, P: Array.from({ length: c.P.length / 2 }, (_, i) => [c.P[i * 2], c.P[i * 2 + 1]]) }));
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], CONC = "#969795", EDGE = "#82837f", OVER = 0.03;
// one canopy's: triangles of [x, y, z], or none if the model's own is clear of the ground
const slab = (c, m, taken) => { if (taken(c)) return []; const at = c.P.map(([x, z]) => [x, m.groundAt(x, z) + 0.05 + c.up, z]), part = { positions: new Float32Array(c.T.flatMap(i => at[i])), matrix: ID }, [q] = settle([part], m, OVER, 9);  // (9: however steep. A long thin corner of one leans)
  if (q === part && c.up < 0.02) return [];
  const out = [], P = q.positions; for (let i = 0; i < P.length; i += 9) out.push([0, 3, 6].map(k => [P[i + k], P[i + k + 1], P[i + k + 2]])); return out; };
const edgeOf = (P, a, b) => { for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), off = v => Math.abs((v[0] - p[0]) * (q[1] - p[1]) - (v[2] - p[1]) * (q[0] - p[0])) / L; if (off(a) < 0.002 && off(b) < 0.002) return true; } return false; };
const canopies = (K, m, taken, rgb, seen) => { const c = rgb(CONC), e = rgb(EDGE); for (const C of CANOPIES) { const T = slab(C, m, taken); seen.push(T); for (const [a, b, d] of T) { const up = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) >= 0; up ? K.tri(a, b, d, c) : K.tri(a, d, b, c);
  for (const [p, q] of [[a, b], [b, d], [d, a]]) if (Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.02 && edgeOf(C.P, p, q)) { const dn = v => [v[0], Math.min(v[1] - 0.05, m.groundAt(v[0], v[2]) - 0.06), v[2]]; K.quad(dn(p), dn(q), q, p, e); } } } };

// ======== the house at 52 Helles Street ========
// The survey has it as eighteen corners, stepping sideways three times on its way back from the street, and the model turned the whole roof to fit the steps: the ridge ran from one corner of the house to
// the other. The walls here are the survey's, with its eaves, in the colours the model gave it. The roof is one hip to each part of the house, each with its ridge square to the walls. A guess: where the
// windows are, and that it's hips. x: across the house, to the east. o: along it, to the street
const HL = [-322, -575], HX = [0.99277, 0.12001], EAVE = 35.3;
const WALLS = [[6.2, 10.43], [6.2, 1.27], [4.29, 1.29], [4.3, -4.45], [2.47, -4.53], [2.42, -9.96], [-4.54, -10.03], [-4.57, -7], [-7.1, -7.1], [-6.44, -4.96], [-4.83, -4.96], [-4.8, -3.05], [-2.07, -2.97], [-2.09, 3.58], [-0.18, 3.55], [-0.13, 8.07], [2.78, 8.02], [2.86, 10.33]];
const house = (K, m, line) => { const F = line(HL, [HL[0] + HX[0], HL[1] + HX[1]]), xz = (x, o) => [F.l[0] + F.X[0] * x + F.n[0] * o, F.l[1] + F.X[1] * x + F.n[1] * o], g = WALLS.map(q => m.groundAt(...xz(...q))), lo = Math.min(...g) - 0.3, fl = Math.min(Math.max(...g), Math.max(Math.min(...g), m.groundAt(...HOUSE))) + 0.1 + (EAVE - 30.44 - 2.75);  // (the floor, as the model has it: a storey under the eaves)
  const WALL = "#8fa39a", BASE = "#6b6f66", TRIM = "#f4f3ee", GLASS = "#30475a", ROOF = ["#969693"], v = (p, y) => K.at(p[0], y, p[1]);
  K.use(F, () => { WALLS.forEach((a, i) => { const b = WALLS[(i + 1) % WALLS.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];  // (n: out of the house. The corners go round it from left to right as you face each wall)
      K.q4(v(a, lo), v(b, lo), v(b, fl - 0.22), v(a, fl - 0.22), BASE); K.q4(v(a, fl - 0.22), v(b, fl - 0.22), v(b, fl), v(a, fl), TRIM); K.q4(v(a, fl), v(b, fl), v(b, EAVE), v(a, EAVE), WALL);
      // the model's own windows: one every 3.4 m of a wall, a white frame, dark glass and a hood
      const N = L < 3.2 ? 0 : i === WALLS.length - 1 ? 1 : Math.floor(L / 3.4); for (let k = 0; k < N; k++) { const t = (k + 0.5) / N, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = (e, y, f) => K.at(c[0] + d[0] * e + n[0] * f, y, c[1] + d[1] * e + n[1] * f), sheet = (h, y0, y1, f, col) => K.q4(w(-h, y0, f), w(h, y0, f), w(h, y1, f), w(-h, y1, f), col), y = fl + 0.9;
        if (i === WALLS.length - 1) { sheet(0.62, fl - 0.02, fl + 2.2, 0.03, TRIM); sheet(0.48, fl, fl + 2.08, 0.05, "#5a3a22"); }  // (the front door)
        else { sheet(0.92, y - 0.12, y + 1.42, 0.025, TRIM); sheet(0.8, y, y + 1.3, 0.05, GLASS); }
        const top = i === WALLS.length - 1 ? fl + 2.2 : y + 1.3; K.up4(w(-1.02, top + 0.32, 0), w(1.02, top + 0.32, 0), w(1.02, top + 0.06, 0.5), w(-1.02, top + 0.06, 0.5), ROOF[0]); } });
    // the steps up to the front door
    const y0 = m.groundAt(...xz(4.5, 12.5)), n = Math.max(2, Math.round((fl - y0) / 0.2)); K.box(3.6, 5.5, lo, fl - 0.02, 10.4, 11.4, "#a9a8a2", "bu"); for (let i = 1; i < n; i++) K.box(3.9, 5.2, y0 - 0.3, fl - (fl - y0) * i / n, 11.4 + (i - 1) * 0.28, 11.4 + i * 0.28, "#a9a8a2", "bu");
    // the roof: [x0, x1, o0, o1, how high its ridge is], 40 cm over the walls, pale underneath
    for (const [x0, x1, o0, o1, rise, hip] of ROOFS) { K.roof(x0, x1, o0, o1, EAVE, rise, ROOF, { ridge: "o", hip, step: 99, end: WALL }); K.dn4(K.at(x0, EAVE - 0.015, o0), K.at(x1, EAVE - 0.015, o0), K.at(x1, EAVE - 0.015, o1), K.at(x0, EAVE - 0.015, o1), "#8d8c86"); } }); };
const ROOFS = [[-0.55, 6.62, 0.86, 8.48, 2.5, true], [2.42, 6.61, 7.9, 10.85, 1.45, false], [-2.5, 4.71, -4.9, 4, 2.55, true], [-5.21, 2.84, -10.44, -2.55, 2.6, true], [-7.4, -4.9, -7.45, -4.55, 0.95, true]];

// ======== Moorooka State School's pool ========
// It was drawn 6 m too far west, with its change rooms at the Beaudesert Road end, where there are only trees. On the satellite picture (Esri's World Imagery, 17 November 2025) the water runs right up to a long
// flat blue-grey roof at the school's end, and the survey's outline for the lot of it fits that. x: along Sherley Street, away from Beaudesert Road. o: away from Sherley Street
const PL = [-248.2, 171.4], PX = [0.986, 0.166], POOL = { deck: [-15.5, 17.9, -14.8, 11.3], rooms: [19.2, 26.4, -14.2, 15.4], water: [-6.4, 18.3, -7.4, 3.6], fence: [-8.8, 19.2, -9.6, 6.6] };
const poolLine = line => line(PL, [PL[0] + PX[0], PL[1] + PX[1]]), offPool = (x, z) => { const a = x - PL[0], b = z - PL[1], l = Math.hypot(...PX); return [(a * PX[0] + b * PX[1]) / l, (b * PX[0] - a * PX[1]) / l]; };
const pool = (K, m, line) => { const F = poolLine(line), g = (x, o) => m.groundAt(F.l[0] + F.X[0] * x + F.n[0] * o, F.l[1] + F.X[1] * x + F.n[1] * o), all = (x0, x1, o0, o1) => { const y = []; for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) y.push(g(x0 + (x1 - x0) * i / 24, o0 + (o1 - o0) * j / 24)); return y; };
  const { deck: D, rooms: R, water: W, fence: N } = POOL, y = Math.max(...all(...D)) + 0.08, low = Math.min(...all(D[0], R[1], D[2], R[3])) - 0.3, BLACK = "#1d1f22", box = (q, y0, y1, c, no) => K.box(q[0], q[1], y0, y1, q[2], q[3], c, no);
  K.use(F, () => { box(D, low, y, "#d8d5cc", "u"); box([D[1], R[0] + 0.1, D[2], D[3]], low, y + 0.004, "#cfccc3", "ulr");  // the concourse, level, and the strip in front of the change rooms
    box([W[0] - 0.6, W[1] + 0.3, W[2] - 0.6, W[3] + 0.6], y - 0.1, y + 0.03, "#efeee8", "u"); box(W, y, y + 0.05, "#2f9fd6", "ulrfb");  // the pool's white edge, and the water
    for (let i = 1; i < 6; i++) { const o = W[2] + (W[3] - W[2]) * i / 6; box([W[0] + 0.2, W[1] - 0.2, o - 0.05, o + 0.05], y, y + 0.068, i % 2 ? "#e9e9e6" : "#c8312c", "ulrfb"); }  // the lane ropes
    // the pool fence, up to the change rooms: two rails, and posts every 2.4 m
    for (const q of [[N[0], N[1], N[2] - 0.025, N[2] + 0.025], [N[0], N[1], N[3] - 0.025, N[3] + 0.025], [N[0] - 0.025, N[0] + 0.025, N[2], N[3]]]) for (const h of [0.08, 1.15]) box(q, y + h, y + h + 0.045, BLACK);
    for (let x = N[0]; x <= N[1]; x += 2.4) for (const o of [N[2], N[3]]) box([x - 0.03, x + 0.03, o - 0.03, o + 0.03], y, y + 1.21, BLACK, "u"); for (let o = N[2] + 2.7; o < N[3] - 1; o += 2.7) box([N[0] - 0.03, N[0] + 0.03, o - 0.03, o + 0.03], y, y + 1.21, BLACK, "u");
    // the change rooms: cream walls, four blue doors to the pool, and the long flat roof, which comes out over the end of the water
    box(R, low, y + 3, "#e6e0d0", "ut"); for (const o of [-10.5, -4, 3.5, 9.5]) K.box(R[0] - 0.02, R[0], y, y + 2.1, o - 0.5, o + 0.5, "#4d79b5", "ur"); K.box(17.5, 26.9, y + 3, y + 3.25, -14.6, 15.8, "#9a99ab"); for (const o of [-14, -5.7, 2.6, 10.9]) K.post(17.75, o, y + 3.02, 0.12, "#e4e3de", y - 0.05); });
  return y; };

export function install(T, m, { kit } = {}) {
  // (keep: the street fronts' drives and forecourts, so that what stands in a yard can stand on them: the flat ones, by 8 m square)
  const paved = new Map(), square = (x, z) => Math.floor(x / 8) + "," + Math.floor(z / 8), keepFlat = parts => { paved.clear(); for (const { positions: P, indices: I } of parts) for (let t = 0, n = I ? I.length : P.length / 3; t + 2 < n; t += 3) { const [a, b, c] = [0, 1, 2].map(k => { const i = (I ? I[t + k] : t + k) * 3; return [P[i], P[i + 1], P[i + 2]]; }), flat = Math.abs((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])), y = (a[1] + b[1] + c[1]) / 3;
    if (flat < 0.02 || Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]) > Math.sqrt(flat) || y - m.groundAt((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3) > 0.4) continue; for (let i = Math.floor(Math.min(a[0], b[0], c[0]) / 8); i <= Math.floor(Math.max(a[0], b[0], c[0]) / 8); i++) for (let j = Math.floor(Math.min(a[2], b[2], c[2]) / 8); j <= Math.floor(Math.max(a[2], b[2], c[2]) / 8); j++) { const k = i + "," + j; (paved.get(k) || paved.set(k, []).get(k)).push([a, b, c]); } } };
  T.settle = (parts, keep) => { let out = parts; try { out = settle(parts, m); if (keep) keepFlat(out); } catch (e) { console.warn("Moorooka: some paving couldn't be laid on the ground", e); } return out; };
  T.tidyCars = [...(T.tidyCars || []), ...CARS];
  T.deckOn = deckOn; T.hideLights = [...(T.hideLights || []), ...LAMPS]; try { m.setMore?.({ fences: T.hideFences || [], lights: T.hideLights }); } catch {}
  // how high the paving is under what stands in a yard, for the model to ask as it puts bins and letterboxes out (tools/moorooka/tidy_model.py). Not a verandah's floor: over half a metre isn't paving
  globalThis.anStandY = (x, z) => { const g = m.groundAt(x, z); let y = g; if (T.strip?.floor) y = T.strip.floor(x, z, y); for (const q of T.pieces || []) if (q.floor) y = q.floor(x, z, y); for (const t of paved.get(square(x, z)) || []) y = Math.max(y, over(...t, x, z) ?? y); return y - g > 0.5 ? g : y; };
  if (!kit || !m.addParts) return null;
  let H = null, seen = null, parts = [], top = 0, laid = []; const PROBE = [...CANOPIES.flatMap(c => c.P), HL, [-316, -573], [-328.2, -582.9], PL, [-262, 158], [-225, 180], [-236, 160]], probe = () => PROBE.map(p => m.groundAt(...p));
  // (a canopy whose concrete another piece has laid already, as the car parks do, is left to it: so this piece goes last in MOO_PIECES)
  const taken = c => [0, c.T.length - 3].every(k => { const [x, z] = [0, 1].map(j => (c.P[c.T[k]][j] + c.P[c.T[k + 1]][j] + c.P[c.T[k + 2]][j]) / 3), h = m.groundAt(x, z); return (T.pieces || []).some(q => q.piece !== "moorooka-tidy.mjs" && q.floor && q.floor(x, z, h) > h + 0.02); });
  const draw = () => { const K = kit.kit(m); laid = []; K.piece(() => { for (const f of [() => canopies(K, m, taken, kit.rgb, laid), () => house(K, m, kit.line), () => { top = pool(K, m, kit.line); }]) try { f(); } catch (e) { console.warn("Moorooka's clean-up: one of its pieces couldn't be drawn", e); } }); H?.remove?.(); H = m.addParts(K.out); parts = K.out; seen = probe(); };
  draw();
  // where you stand: on the canopies' concrete, and on the pool's concourse
  const boxes = CANOPIES.map(c => { const x = c.P.map(p => p[0]), z = c.P.map(p => p[1]); return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]; });
  const floor = (x, z, g) => { for (let i = 0; i < boxes.length; i++) { const b = boxes[i]; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; for (const T of laid[i] || []) { const y = over(...T, x, z); if (y != null) return Math.max(g, y); } }
    if (x > -270 && x < -215 && z > 145 && z < 200) { const [a, o] = offPool(x, z), D = POOL.deck; if (a >= D[0] && a <= POOL.rooms[1] && o >= D[2] && o <= D[3]) return Math.max(g, top); } return g; };
  // what you walk into: the house, the change rooms, the fence round the pool, and the concourse's edge where it's well over the lawn
  const walls = C => { const L = (F, q) => C.polygon(q.map(([x, o]) => [F.l[0] + F.X[0] * x + F.n[0] * o, F.l[1] + F.X[1] * x + F.n[1] * o])), F = poolLine(kit.line), bx = (x0, x1, o0, o1) => L(F, [[x0, o0], [x1, o0], [x1, o1], [x0, o1]]), { deck: D, rooms: R, fence: N } = POOL; L(kit.line(HL, [HL[0] + HX[0], HL[1] + HX[1]]), WALLS);
    bx(...R); bx(N[0] - 0.1, R[0], N[2] - 0.1, N[2] + 0.1); bx(N[0] - 0.1, R[0], N[3] - 0.1, N[3] + 0.1); bx(N[0] - 0.1, N[0] + 0.1, N[2], N[3]); bx(D[0] - 0.2, R[0], D[3] - 0.1, D[3] + 0.2); bx(D[0] - 0.2, D[0] + 0.1, 1, D[3]); };
  // (a computer's sharper ground: drawn again on it, and so are the street fronts' drives and forecourts)
  const swapped = () => { if (probe().some((y, i) => Math.abs(y - seen[i]) > 0.01)) draw(); T.housesLite?.relay?.(); };
  return { piece: "moorooka-tidy.mjs", floor, walls, swapped, remove: () => { H?.remove?.(); H = null; }, get parts() { return parts; }, get laid() { return laid; } };
}
