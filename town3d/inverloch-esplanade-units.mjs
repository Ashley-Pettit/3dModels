// The brown-brick townhouses across The Esplanade from The Glade, Inverloch: four along the street behind a paling fence, five more behind them, the unit in the corner, and the pool and the carport between. From two
// of Rod's photos of 26 December 2026, taken from The Glade's lawn (they're not in here), and the state's aerial. It was one navy box, off a single outline on the map.
//
// Measured: the plan is off the aerial, within about 30 cm. The front row's heights, windows, balconies and brick end walls are off the photos, from 55 m away: about 20 cm. All four stand at one level.
// Guesses: everything behind the front row but where it stands and the shape of its roofs, what's under the balconies (the fence hides it), and the doors of the garages between the units.
// The land's the town's own, and it climbs to the north-west: the row behind steps up with it, and the west end of the front row is dug in.
//
// Each row has a frame of its own: u metres along it from the west end, n metres towards the front from the back wall.
import { line, inside, clear } from "./inverloch-kit.mjs?v=13";

const frame = ([x, z], [a, b]) => { const l = Math.hypot(a, b), D = [a / l, b / l], N = [-D[1], D[0]]; return { D, N, P: (u, n) => [x + D[0] * u + N[0] * n, z + D[1] * u + N[1] * n], of: (X, Z) => [(X - x) * D[0] + (Z - z) * D[1], (X - x) * N[0] + (Z - z) * N[1]] }; };
export const FRONT = { ...frame([36.7, -269.4], [.846, .533]), y: 8.05, units: [[0, 8], [8, 16.25], [18.95, 27.5], [33.4, 41.8]], doors: [[[.9, 3.2], [4.8, 7]], [[2.3, 4.2], [5.4, 7.1]], [[1.1, 3.55], [4.95, 6.95]], [[.95, 3.4], [4.5, 7.3]]] };
export const BACK = { ...frame([38.3, -290.1], [.992, .127]), units: [0, 1, 2, 3, 4].map(i => [i * 8.04, i * 8.04 + 8.04]), doors: [[1.1, 3.5], [4.8, 7]] };
export const DEEP = 9.1, FENCE = u => 13.86 + (u - .7) * .0302;   // (how far out from the back wall the front edge of the balconies is, and the fence along the street, which runs with the road)
const to = (f, ...q) => q.map(p => f.P(...p)), box4 = (f, u0, u1, n0, n1) => to(f, [u0, n0], [u1, n0], [u1, n1], [u0, n1]);
export const UNIT = [[35.4, -279.7], [43.3, -278.4], [42.7, -270.4], [33.9, -271.9]], POOL = [[51.3, -272.9], [52.6, -273.6], [59.2, -272.6], [60.7, -271.7], [60.8, -269.4], [59.6, -268.6], [52.2, -269.6], [51, -270.6]], CARPORT = [[76.2, -275.2], [79.2, -275.2], [80.7, -270.6], [79.5, -256], [73.9, -256.8]];
// what's paved: the pool's surround, and the drive in from the street (as wide as it is, where the map's lane is one car wide) with the court it comes up to
export const DECK = [[49.4, -274.5], [62.6, -273.4], [62, -267.1], [49.2, -268.5]], COURT = [[69.4, -223.55], [69.5, -231], [70.4, -234], [71.4, -240.5], [73, -247.3], [73.2, -250.6], [71.6, -253.4], [66.4, -254.6], [63.8, -255.2], [65.3, -260.6], [64.2, -262.2], [64.4, -276], [79.4, -274.6], [80.5, -270.6], [78.9, -255.5], [77.6, -243], [75.4, -236.5], [75.9, -228.5], [76.2, -219.73]];
// the footpath, hard up against the fence and 2.1 m wide: its back edge and its front one at each u, from where the restaurant's own stops
export const PATH = [[1.665, 15.35, 16.45], ...[3.2, 12, 22, 32, 43.4].map(u => [u, FENCE(u) + .06, FENCE(u) + 2.16])];

// the model's own box, which went right round the back of the pool: anything whose middle is in here
const WHOLE = [[29.8, -257.4], [33.8, -291.5], [81, -287], [80.5, -276], [74, -247.2], [65.9, -234.4]];
const MIDDLE = [53.4, -271];
export const gone = (x, z) => Math.hypot(x - MIDDLE[0], z - MIDDLE[1]) < 3;
export const noPeople = (x, z) => inside(WHOLE, x, z), clearings = [...clear(to(FRONT, [0, -.6], [43.4, -.6], [43.4, 17.4], [0, 16.5])), ...clear([[34, -292], [80.5, -286.6], [80, -274], [33, -279]]), ...clear([[33, -280], [82, -276], [80, -254], [64, -254]], MIDDLE),
  // (and the map's own lane, from the edge of The Esplanade)
  ...clear([[69.3, -223.61], [76.3, -219.67], [79.5, -250], [72, -262], [66.5, -260]]).map(c => ({ ...c, roads: true }))];

const YARDS = [[8.4, DEEP], [19.5, DEEP], [30.8, 6.6]];   // (what divides them: along the row, and how far out it starts)
const BRICK = 0x786d63, PALE = 0x8f857a, TILES = 0x4c3d3a, BAND = 0xa89c8a, TRIM = 0x54463e, FRAME = 0x8d8a84, STEEL = 0x8f9394, PALING = 0x67615a;
export const art = {};

export function build(K, town) {
  const { solid, quad, rgb, small, ground, rnd } = K, T = .14;
  // ==== one townhouse, between two brick end walls that stand up past its roof. Heights are over its own floor
  const H = { eave: 4.45, ridge: 6.58, top: 6.85, floor: 2.55, band: 2.15 }, RIDGE = 5.5, WALL = 7.5, EAVE = 8.12;
  // an end wall: up the back, over the ridge, down to the gutter, then stepped down beside the balcony. Rough brick both sides
  const OUT = [[-.1, 4.72], [RIDGE, H.top], [8.2, 4.68], [8.2, 4.12], [DEEP, 3.5]];
  const wall = (f, u, Y, hex = PALE) => { const lo = n => Math.min(Y, ground(...f.P(u - T, n)), ground(...f.P(u + T, n))) - Y - .35, a = lo(-.1), b = lo(DEEP), W = K.on(f.P(u - T, -.1), f.P(u - T, DEEP), Y), E = K.on(f.P(u + T, DEEP), f.P(u + T, -.1), Y), S = DEEP + .1;
    W.skin("mixed", hex, [[0, a], [S, b], ...OUT.slice().reverse().map(([n, h]) => [n + .1, h])]); E.skin("mixed", hex, [[0, b], [S, a], ...OUT.map(([n, h]) => [DEEP - n, h])]);
    const X = (s, n, h) => { const [x, z] = f.P(u + s * T, n); return [x, Y + h, z]; }, edge = [[-.1, a], ...OUT, [DEEP, b]]; for (let i = 0; i + 1 < edge.length; i++) { const [n0, h0] = edge[i], [n1, h1] = edge[i + 1]; quad(solid, X(1, n0, h0), X(-1, n0, h0), X(-1, n1, h1), X(1, n1, h1), rgb(hex, .8)); }
    K.wallIn(box4(f, u - T, u + T, -.1, DEEP)); };
  const roof = (f, u0, u1, Y, [n0, h0], [n1, h1], [n2, h2], hex = TILES) => { const p = (u, n, h) => { const [x, z] = f.P(u, n); return [x, Y + h, z]; }; K.plate([p(u0, n2, h2), p(u1, n2, h2), p(u1, n1, h1), p(u0, n1, h1)], hex, { eave: f.N, wide: 2.6, t: .14, edge: TRIM, under: 0x6d655c, skip: [1, 2, 3] }); K.plate([p(u1, n0, h0), p(u0, n0, h0), p(u0, n1, h1), p(u1, n1, h1)], hex, { eave: f.N, wide: 2.6, t: .14, edge: TRIM, under: 0x6d655c, skip: [1, 2, 3] }); };
  const house = (f, u0, u1, Y, doors, near) => { const a = u0 + T, b = u1 - T, F = K.on(f.P(a, WALL), f.P(b, WALL), Y), B = K.on(f.P(b, 0), f.P(a, 0), Y), L = F.L, low = Math.min(Y, ground(...f.P(a, WALL)), ground(...f.P(b, WALL))) - Y - .3, back = Math.min(Y, ground(...f.P(a, 0)), ground(...f.P(b, 0))) - Y - .3;
    roof(f, a, b, Y, [-.35, 4.38], [RIDGE, H.ridge], [EAVE, H.eave]); F.box(-.03, L + .03, EAVE - WALL, EAVE - WALL + .11, H.eave - .1, H.eave + .02, TRIM);   // (its ends, and the balcony's, 3 cm into the walls either side)
    // upstairs: two pairs of sliding doors, one side of each with its curtain drawn, onto the balcony
    const open = doors.map(([p, q], i) => ({ at: [p - T, q - T, H.floor + .03, 4.45], d: .09, glass: { bar: FRAME, w: .05, cols: [i ? .5 : .62], hex: 0x74828c, low: 0x2a3138 } })); F.wall("mixed", BRICK, [[0, H.floor], [L, H.floor], [L, 4.72], [0, 4.72]], open); if (near) doors.forEach(([p, q], i) => { const w = q - p, c = p - T + w * (i ? .5 : .62); F.flat(0xa9adab, p - T + .06, c - .04, H.floor + .1, 4.38, -.082); });
    F.box(-.03, L + .03, -.03, DEEP - WALL - .08, H.band, H.floor, BAND); const o = DEEP - WALL - .16; for (const h of small || !near ? [3.5] : [3.5, 3.18, 2.86]) F.box(.02, L - .02, o, o + .035, h - .02, h + .02, STEEL); if (near) for (let i = 0; i < 5; i++) { const u = .05 + (L - .1) * i / 4; F.box(u - .02, u + .02, o - .004, o + .039, H.floor, 3.52, STEEL, .92); }
    // downstairs, in under it
    const dug = ground(...f.P((a + b) / 2, WALL)) - Y > .5; F.wall("mixed", BRICK, [[0, low], [L, low], [L, H.band], [0, H.band]], dug ? [] : doors.map(([p, q]) => ({ at: [p - T, q - T, .06, 2.02], d: .09, glass: { bar: FRAME, w: .05, cols: [.5], hex: 0x3d474d, low: 0x161b1f } })), { k: .9 });
    B.wall("mixed", BRICK, [[0, back], [L, back], [L, 4.5], [0, 4.5]], [{ at: [1.2, 2.5, 3.3, 4.2] }, { at: [5, 6.6, 3.3, 4.2] }].map(q => ({ ...q, d: .08, glass: { bar: FRAME, w: .05, cols: [.5], hex: 0x52606a, low: 0x1e252b } }))); K.wallIn(box4(f, a, b, 0, WALL)); };

  // ==== the front row, and the low roofs over the garages between them
  { const f = FRONT, Y = f.y; for (const u of [0, 8, 16.25, 18.95, 27.5, 33.4, 41.8]) wall(f, u, Y); f.units.forEach(([a, b], i) => house(f, a, b, Y, f.doors[i], true));
    for (const [a, b, n0, n1, doors] of [[16.25, 18.95, 3, 6.2, [[.35, 2.1]]], [27.5, 33.4, 3.3, 6.6, [[.5, 3], [3.4, 5.2]]]]) { const u0 = a + T, u1 = b - T; roof(f, u0, u1, Y, [.6, 2.7], [n0, 3.95], [n1, 2.1]); const F = K.on(f.P(u0, n1 - .3), f.P(u1, n1 - .3), Y), B = K.on(f.P(u1, .9), f.P(u0, .9), Y), g = Math.min(Y, ground(...f.P(u0, n1)), ground(...f.P(u1, n1))) - Y - .3, k = Math.min(Y, ground(...f.P(u0, .9)), ground(...f.P(u1, .9))) - Y - .3; F.wall("mixed", BRICK, [[0, g], [F.L, g], [F.L, 2.2], [0, 2.2]], doors.map(([p, q]) => ({ at: [p, q, .05, 1.98], d: .08, door: 0x5d5148, knob: false })), { k: .9 }); B.skin("mixed", BRICK, [[0, k], [B.L, k], [B.L, 2.72], [0, 2.72]]); K.wallIn(box4(f, u0, u1, .9, n1 - .3)); }
    // the one at the west end, squeezed in against the restaurant's wall
    { const R = [[31.7, -263.9], f.P(-T, 7.2), f.P(-T, 2.6), [32.4, -269.7]], at = (p, h) => [p[0], Y + h, p[1]]; K.plate([at(R[0], 2.2), at(R[1], 2.2), at(R[2], 4), at(R[3], 4)], TILES, { eave: f.N, wide: 2.6, t: .14, edge: TRIM, under: 0x6d655c }); const c = [0, 1].map(j => R.reduce((n, p) => n + p[j] / 4, 0)), V = R.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return p.map((v, j) => v + (c[j] - v) / l * .16); }), F = K.on(V[0], V[1], Y), W = K.on(V[3], V[0], Y), B = K.on(V[2], V[3], Y); F.skin("mixed", BRICK, [[0, .2], [F.L, .2], [F.L, 2.1], [0, 2.1]]); W.skin("mixed", BRICK, [[0, .2], [W.L, .2], [W.L, 2.1], [0, 3.9]]); B.skin("mixed", BRICK, [[0, .2], [B.L, .2], [B.L, 3.9], [0, 3.9]]); K.wallIn(R); }
    // the fence along the street and back beside the drive, the shrubs growing over it, and what divides the yards
    const G = { kind: "paling", hex: PALING, post: 0x3f3a35 }; K.fence([[30.05, -258.3], ...to(f, [.6, FENCE(.6)], [22, FENCE(22)], [43.4, FENCE(43.4)], [43.4, 1.2])], { ...G, h: 1.35, step: 2 }); for (const [u, n] of YARDS) K.fence(to(f, [u, n + .04], [u, FENCE(u) - .08]), { ...G, h: 1.5, step: 2.5 });
    // (what's in the yards: paving beside the restaurant, lawn, a garden bed and pavers, lawn, and lawn with the path in from the street)
    for (const [kind, u0, u1, n0 = DEEP] of [["concrete", .75, 2.9], ["lawn", 2.9, 8.35], ["bed", 8.45, 16.4], [0x7d6a5f, 16.4, 19.45, 6.3], ["lawn", 19.55, 30.75, 6.7], ["lawn", 30.85, 33.4, 6.7], ["concrete", 33.4, 34.5], ["lawn", 34.5, 43.3]]) { const m = Math.min(u0 + .001, 43); K.lay(kind, to(f, [u0, n0], [u1, n0], [u1, FENCE(u1) - .06], [m, FENCE(m) - .06])); }
    for (const [u, r, h, hex] of [[5.6, 1.15, 2, 0x43513a], [7, 1.05, 1.8, 0x4c5a3f], [9.8, 1, 1.75, 0x43513a], [11.4, 1.2, 1.95, 0x3f4c35], [13.2, 1, 1.8, 0x4c5a3f], [40.6, 1.1, 2.1, 0x4d6340]]) K.bush(...f.P(u, FENCE(u) - 1.15), r, h, hex, small ? 3 : 5);
    // (and the dark cypress and the shrub across the drive from the end one)
    for (const [x, z, h, r, hex] of [[78.7, -239.4, 9.6, 1.25, 0x263a24], [78.9, -235, 4.2, 1.7, 0x41552f]]) { const g = ground(x, z), k = small ? 3 : 4; for (let i = 0; i < k; i++) { const t = i / k; K.leaves(x + Math.sin(i * 2.1) * .12, g + h * (.2 + t * .62), z + Math.cos(i * 2.1) * .12, r * (1 - t * .62), h * .24, hex, { rough: .14, sprays: small ? 0 : 2 }); } K.plant(x, z, r * .5); }
    PATH.slice(1).forEach(([u1, a1, b1], i) => { const [u0, a0, b0] = PATH[i]; K.lay("concrete", to(f, [u0, a0], [u1, a1], [u1, b1], [u0, b0])); }); { const [u, a, b] = PATH.at(-1); K.lay("concrete", [f.P(u, a), [69.497, -230.65], [69.463, -228.1], f.P(u, b)]); } for (let u = 4.8; u < 43; u += 1.6) K.mark(to(f, [u, FENCE(u) + .08], [u, FENCE(u) + 2.14]), .022, 0x8e897d, .012);
    // (the solar panels on the backs of the two in the middle)
    for (const [u0, u1] of [[9, 15.4], [19.8, 26.6]]) { const p = (u, n) => { const [x, z] = f.P(u, n); return [x, Y + 4.38 + (n + .35) * .376 + .1, z]; }; K.plate([p(u1, 1.4), p(u0, 1.4), p(u0, 3), p(u1, 3)], 0x222b3d, { eave: f.N, t: .05, edge: 0x8d9294, under: 0x44484c }); } }

  // ==== the row behind, looking over the pool. Each stands as high as the land in front of it
  { const f = BACK, at = f.units.map(([a, b]) => ground(...f.P((a + b) / 2, DEEP)) + .05); f.units.forEach(([a, b], i) => house(f, a, b, at[i], f.doors, false)); for (let i = 0; i <= 5; i++) wall(f, i * 8.04, Math.max(at[Math.max(0, i - 1)], at[Math.min(4, i)]), BRICK); }

  // ==== the unit in the corner: one storey, its ridge running back from the pool
  { const [A, B, C, D] = UNIT, Y = Math.max(...UNIT.map(p => ground(...p))) - .1, lo = p => ground(...p) - Y - .3, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], F = K.on(D, C, Y), N = K.on(B, A, Y), E = K.on(C, B, Y), W = K.on(A, D, Y), bar = { bar: FRAME, w: .05, cols: [.5], hex: 0x52606a, low: 0x1e252b };
    F.wall("mixed", PALE, [[0, lo(D)], [F.L, lo(C)], [F.L, 2.6], [F.L / 2, 4.3], [0, 2.6]], [{ at: [1.2, 3.4, .1, 2.1], d: .09, glass: bar }, { at: [5, 7.2, .1, 2.1], d: .09, glass: bar }]); N.skin("mixed", PALE, [[0, lo(B)], [N.L, lo(A)], [N.L, 2.6], [N.L / 2, 4.3], [0, 2.6]]); E.wall("mixed", BRICK, [[0, lo(C)], [E.L, lo(B)], [E.L, 2.6], [0, 2.6]], [{ at: [2, 3.6, 1, 2.1], d: .08, glass: bar }]); W.skin("mixed", BRICK, [[0, lo(A)], [W.L, lo(D)], [W.L, 2.6], [0, 2.6]]);
    const up = (p, h, k) => { const c = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; return [p[0] + (p[0] - c[0]) * k, Y + h, p[1] + (p[1] - c[1]) * k]; }, r0 = mid(A, B), r1 = mid(D, C); for (const [p, q, s, t] of [[D, A, r0, r1], [B, C, r1, r0]]) K.plate([up(p, 2.5, .06), up(q, 2.5, .06), up(s, 4.38, .06), up(t, 4.38, .06)], TILES, { eave: line(r0, r1).n, wide: 2.6, t: .14, edge: TRIM, under: 0x6d655c, skip: [2] }); K.wallIn(UNIT); }

  // ==== the pool with its paving, dug into the hill at its top corner and walled at the bottom one, the court the drive comes up to, and the carport
  town?.kerbs?.leave?.([[69.3, -226.5], [76.3, -222.4], [76.3, -217.5], [69.3, -221.6]]); K.lay("concrete", COURT);   // (no kerb across its mouth)
  { const top = Math.max(...POOL.map(p => ground(...p))) + .12, at = (p, h) => [p[0], top + h, p[1]]; K.pave(DECK, top, 0xa9a397); K.walls(DECK, top, 0x8b8378); K.floor(DECK, top); for (let i = 1; i + 1 < POOL.length; i++) K.tri(solid, at(POOL[0], .02), at(POOL[i + 1], .02), at(POOL[i], .02), rgb(0x3f93b4)); K.wallIn(POOL);
    const mid = [0, 1].map(j => DECK.reduce((n, p) => n + p[j] / 4, 0)), R = DECK.map(p => { const l = Math.hypot(p[0] - mid[0], p[1] - mid[1]); return p.map((v, j) => v + (mid[j] - v) / l * .3); }); R.forEach((a, i) => { const b = R[(i + 1) % 4], Q = line(a, b), n = Math.round(Q.L / 2.4), dark = 0x3a3d3e; quad(K.veil, at(a, .08), at(b, .08), at(b, 1.24), at(a, 1.24), rgb(dark)); for (const h of [.1, 1.24]) K.beam(at(a, h), at(b, h), .015, dark); for (let k = 0; k < n; k++) K.box(Q.at(Q.L * k / n), Q.u, .05, 1.3, .05, top, dark); K.wallIn([Q.at(0, -.05), Q.at(Q.L, -.05), Q.at(Q.L, .05), Q.at(0, .05)]); }); }
  { const y = Math.max(...CARPORT.map(p => ground(...p))) + 2.55; K.plate(CARPORT.map(([x, z]) => [x, y + (z + 265) * .012, z]), 0xc3c8c9, { eave: [1, .1], t: .16, edge: 0xb2b7b8, under: 0x9a9f9f }); for (const [x, z] of [[76.6, -274.8], [79, -274.8], [80.2, -270.4], [76, -266], [79.8, -264], [75.2, -261], [74.4, -257.2], [79.2, -256.5]]) { K.pole(x, z, ground(x, z) - .2, y - .1, .05, 0x8d9294); K.post(x, z, .08); } }
}
