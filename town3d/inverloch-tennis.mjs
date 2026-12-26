// Inverloch's tennis courts (Ash, 26 December 2026: "Tennis courts are RACV are bad"): the two at the RACV resort, and the Inverloch Tennis Club's six with its clubhouse, which had the
// same fault. They were lines on a blurred blue patch of the photo from the air, on land that fell away up to 2.9 m from one corner of a court to the other, with nothing round them.
//
// Where everything stands, and how big it is, is off Google's satellite pictures of 2026, lined up on OpenStreetMap's courts (good to half a metre or so). What it looks like: the resort's own photo
// of its courts, and the club's photo of all six from a drone. None of those pictures are in here. The lines and nets are the size the rules of tennis lay down (the lines 2 cm wider, or
// a phone can't show them). tools/ground/inverloch/court_level.py makes the ground level under them: `level` here says where.
// Estimated: every height (the fences', the light poles', the walls' and the roofs'), the clubhouse's doors and windows, the gates, what the resort's little shelter is, which way each
// tree leans. The clubhouse's sign has only the club's name on it.
// Metres: x east, z south; u and v are the courts' own directions, u across the courts, v along them (from the north end to the south). Added by inverloch-rods-list.mjs.
import { line, four, clear, inside } from "./inverloch-kit.mjs?v=12";
import * as sites from "./inverloch-racv-vans.mjs?v=2";  // (the resort's caravan sites: their ground is laid here with the rest of its grounds)

const frame = (x, z, c, s, more) => ({ x, z, c, s, turn: Math.atan2(s, c), at: (u, v) => [x + c * u - s * v, z + s * u + c * v], uv: (a, b) => [c * (a - x) + s * (b - z), c * (b - z) - s * (a - x)], ...more });
// u, v: the painted ground's edges; courts: how far across each court's middle is; level: how high the ground is
export const RESORT = frame(-3747.75, 1262.45, .9537, -.3007, { u: [-16.2, 16.2], v: [-15.9, 15.4], courts: [-7.3, 7.3], level: 25.6 });
export const SOUTH = frame(493.35, -1041.95, .9907, .136, { u: [-31.8, 31.8], v: [-17, 17.6], courts: [-23.2, -7.7, 7.7, 23.2], level: 25.75 });
export const NORTH = frame(516.8, -1091.2, .9907, .136, { u: [-17, 17], v: [-16.3, 17], courts: [-8.4, 8.4], level: 23.7 });
// the clubhouse, from the middle of the roof the town had there: its walls, then its verandah's edge and the roof's
export const CLUB = frame(500.05, -1067.45, .9907, .136), HALL = { u0: -9.1, u1: 9.1, v0: -5.1, v1: 2.7, deck: 5.45, ridge: -2.2, hr: 3.95, hn: 3.13, hs: 2.55, hv: 2.2 };
const ring = (F, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => F.at(...p)), poly = (F, ...p) => p.map(q => F.at(...q));

// the resort's: a stone wall holds up the car park's side, a cream one hides the plant at the corner; the bed between the stone wall and the cars, and the sandy patch with the tables
export const STONE = [[-16.8, -8.2, .12], [-16.8, -4.6, .66], [-16.8, 15.6, .66]], CREAM = { u0: -17.4, u1: -7, v0: 15.95, v1: 21.7, h: 1.85 }, HUT = { u0: -23.1, u1: -18.5, v0: -12.75, v1: -8.85 };
const BED = [[-21.3, -8.3], [-16.95, -8.3], [-16.95, 15.8], [-21.3, 15.8]], SAND = [[16.2, -9.5], [19.5, -11.4], [24.6, -9.4], [26.6, -3.4], [25.2, 2.4], [22.6, 5.4], [18.6, 5.8], [16.2, 3.4]];
// the resort's grass, which was the same blurred photo: inside its loop road, and from there round the courts and the recreation centre to the halls. Its edges run under the roads, the paths and the buildings
const GRASS = [[[-3803.8, 1233.6], [-3791.6, 1248], [-3791, 1260.1], [-3791, 1269.7], [-3793.8, 1280.9], [-3794, 1293.8], [-3807.8, 1313.9], [-3826.2, 1338.7], [-3841.7, 1354.3], [-3857.1, 1366.6], [-3870.3, 1373.9], [-3886, 1381.1], [-3902, 1383], [-3927.3, 1382.2], [-3949.3, 1376.4], [-3958.6, 1373.3], [-3969.4, 1361.1], [-4001.3, 1348.7], [-4040.7, 1332.4], [-4056.1, 1316.2], [-4062.3, 1301.2], [-4062.4, 1279.5], [-4057, 1265.8], [-4039.6, 1248.6], [-4021.5, 1241.2], [-4001.3, 1239.6], [-3978.2, 1236], [-3935.6, 1221.9], [-3896.7, 1215.2], [-3872.2, 1214.8], [-3838.4, 1220.1]],
  [[-3786.1, 1233.1], [-3749.5, 1213], [-3720.9, 1204.3], [-3698.2, 1196], [-3681.1, 1193], [-3667.1, 1192.3], [-3656.9, 1193.3], [-3626.8, 1198], [-3603, 1202.5], [-3603.8, 1205.4], [-3601.6, 1208.4], [-3604.5, 1211.5], [-3603.2, 1214.6], [-3616.4, 1216.7], [-3623.3, 1223.9], [-3639, 1229.4], [-3641.2, 1232.3], [-3641.7, 1234], [-3642.7, 1237.9], [-3647.5, 1243.3], [-3660.1, 1255], [-3667, 1257.4], [-3674.2, 1262.9], [-3678.2, 1262.6], [-3684.9, 1256.1], [-3703.4, 1277.5], [-3712, 1271.4], [-3742.6, 1300.1], [-3744.7, 1299.7], [-3746.9, 1296.2], [-3751.7, 1298.6], [-3743.7, 1310.4], [-3742, 1311.9], [-3757, 1316.3], [-3760.9, 1323.9], [-3769.3, 1312.3], [-3790, 1328.5], [-3812, 1343], [-3826.2, 1338.7], [-3807.8, 1313.9], [-3794, 1293.8], [-3793.8, 1280.9], [-3791, 1269.7], [-3791, 1260.1], [-3791.6, 1248]]];
// the lawn along its front, between the glass and the path (a flat bright green before)
export const FRONT = [[-3789.1, 1372.8], [-3791.7, 1367.8], [-3791.1, 1360.8], [-3773.7, 1348.1], [-3773.6, 1347.7], [-3754, 1333.5], [-3761.3, 1323.4], [-3757.3, 1315.7], [-3756.8, 1316.4], [-3750.9, 1322.4], [-3740.8, 1316], [-3738.1, 1315.9], [-3719.2, 1307.8], [-3716.4, 1308.9], [-3712.8, 1312.2], [-3722.9, 1318.4], [-3731.4, 1322.2], [-3738.9, 1327], [-3745, 1333.4], [-3752.4, 1340.8], [-3760.7, 1349.1], [-3767.1, 1355.6], [-3773, 1362.2], [-3779.6, 1368.4], [-3787.6, 1372.4]];
// and the planted bed beside it, below the rooms further along
export const ROOMS = [[-3674.2, 1262.9], [-3680.9, 1269.7], [-3688, 1280.7], [-3694.2, 1292.7], [-3698.3, 1302.2], [-3712.8, 1312.2], [-3716.4, 1308.9], [-3719.2, 1307.8], [-3722.4, 1298.4], [-3719.2, 1295.2], [-3714.4, 1300.8], [-3700, 1289.6], [-3704.3, 1283.2], [-3703.1, 1277.5], [-3695.6, 1283.2], [-3678.2, 1262.6]];
// its roundabout by the courts, paved in red clay round a bed of shrubs: middle, the paving's edge, the bed's
export const RING = { x: -3794.85, z: 1238.45, r: 13.6, bed: 5.4 };
// where you walk in, each through a gap in the fence: which fence, from and to along it
export const GATES = { resort: [-1.7, -.5], south: [4.2, 5.4], north: [-12.4, -11.2] };
// the club's lights: four down each side of the six courts' ends, three behind each end of the four, and four round the two. Where, then the way its lamp faces
export const LIGHTS = [...[-6.5, 6.5].flatMap(v => [[SOUTH, -32.3, v, 1, 0], [SOUTH, 32.3, v, -1, 0], [NORTH, -17.5, v, 1, 0], [NORTH, 17.5, v, -1, 0]]), ...[-15.45, 0, 15.45].flatMap(u => [[SOUTH, u, -17.6, 0, 1], [SOUTH, u, 18.2, 0, -1]])], TALL = 9;
// shade sails over the picnic tables: each corner's place and height (in the clubhouse's measure)
export const SAILS = [[[-28.4, 1.4, 3.5], [-22.3, 1.6, 2.4], [-22, 7.2, 3.5], [-28.1, 7, 2.4]], [[14.9, -2.6, 3.4], [20.8, -2.3, 2.4], [20.6, 2.4, 3.4], [15, 2.3, 2.4]], [[14.7, 3.1, 2.4], [20.4, 3.2, 3.4], [20.2, 7.5, 2.4], [14.9, 7.3, 3.4]]];

export const gone = (x, z) => Math.hypot(x - CLUB.x, z - CLUB.z) < 2;
const circle = (r, n = 24, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [RING.x + Math.cos(a) * r, RING.z + Math.sin(a) * r]; });
export const clearings = [...clear(circle(RING.r)).map(c => ({ ...c, roads: true })), ...clear(ring(RESORT, -17.6, 17.4, -17.2, 16.4)), ...clear(ring(RESORT, -24, -17.6, -14, 22.5)), ...clear(ring(RESORT, -17.6, -6.5, 16.4, 22.5)), ...clear(poly(RESORT, [17.4, -11], [24, -10.5], [26, -3], [24, 5], [17.4, 6])),
  ...clear(ring(SOUTH, -33.4, 33.4, -18.6, 19)), ...clear(ring(NORTH, -18.6, 18.6, -17.6, 18.2)), ...clear(ring(CLUB, -12.5, 12.5, -7, 8.5), [CLUB.x, CLUB.z], [CLUB.c, CLUB.s]), ...clear(ring(CLUB, -29.5, -21.4, 1.4, 9.4)), ...clear(ring(CLUB, 12.5, 29, -7, 9.6))];
const within = (F, x, z, u0, u1, v0, v1) => { const [u, v] = F.uv(x, z); return u > u0 && u < u1 && v > v0 && v < v1; };
export const noPeople = (x, z) => [RESORT, SOUTH, NORTH].some(F => within(F, x, z, F.u[0] - .8, F.u[1] + .8, F.v[0] - .8, F.v[1] + .8)) || within(RESORT, x, z, -23.6, -16, -13.2, 22.2) || within(RESORT, x, z, -18, -6.4, 15, 22.2) || within(CLUB, x, z, -9.8, 13.4, -5.8, 3.2);

const WHITE = 0xf3f4ef, WIRE = 0x25272a, STEEL = 0x9aa0a3, NAVY = 0x2b3a6b, GREY = 0x8f9096, TRIM = 0xd9dcd8, TIMBER = 0x6d6257;
export const PAINT = { resort: 0x7fad74, round: 0x90bda4, court: 0x999ca2 };
export const art = {
  // the club's name in white on the green by the clubhouse, as the photo has it
  name: [3.7, .72, 55, (g, w, h) => { g.fillStyle = "#f3f4ef"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * .92}px Arial, Helvetica, sans-serif`; g.save(); g.translate(w / 2, h * .54); g.scale(w * .97 / g.measureText("INVERLOCH").width, 1); g.fillText("INVERLOCH", 0, 0); g.restore(); }, true, 1],
  sign: [2.4, .3, 70, (g, w, h, { box, text }) => { box("#eceef0", 0, 0, w, h); text("INVERLOCH TENNIS CLUB", w / 2, h * .54, h * .72, w * .93, "#22346b", { weight: 900 }); }, false, 1],
};

export function build(K) {
  const { ground, quad, solid, veil, rgb, small } = K, up = (F, u, v, y) => { const [x, z] = F.at(u, v); return [x, y, z]; };

  // ---- a court: its paint, its lines (none of them over another), its net. `y`: the ground's height there
  const court = (F, cu, y, paint) => { const r = (a, b, c, d) => ring(F, cu + a, cu + b, c, d), l = (a, b, c, d) => K.mark(r(a, b, c, d), 0, WHITE), W = .07, B = .1; if (paint != null) K.lay(paint, r(-5.6, 5.6, -12, 12));
    for (const s of [-1, 1]) { const o = (a, b) => s > 0 ? [a, b] : [-b, -a]; l(-5.485, 5.485, ...o(11.885 - B, 11.885)); l(...o(5.485 - W, 5.485), -11.885 + B, 11.885 - B); l(...o(4.115 - W, 4.115), -11.885 + B, 11.885 - B); l(-4.115 + W, 4.115 - W, ...o(6.4 - W, 6.4)); l(-W / 2, W / 2, ...o(11.6, 11.885 - B)); }
    l(-W / 2, W / 2, -6.4 + W, 6.4 - W);
    const P = (u, h, o = 0) => up(F, cu + u, o, y + h), top = u => 1.07 - .156 * (1 - Math.abs(u) / 6.4), black = rgb(0x1b1d1f), white = rgb(WHITE);
    for (const [a, b] of [[-6.4, 0], [0, 6.4]]) { K.net(P(a, .07), P(b, .07), P(b, top(b) - .07), P(a, top(a) - .07)); quad(veil, P(a, .07, .014), P(b, .07, .014), P(b, top(b) - .07, .014), P(a, top(a) - .07, .014), black); quad(solid, P(a, top(a) - .07), P(b, top(b) - .07), P(b, top(b)), P(a, top(a)), white); }
    for (const o of [-.028, .028]) quad(solid, P(-.03, .05, o), P(.03, .05, o), P(.03, top(0) + .012, o), P(-.03, top(0) + .012, o), white);
    for (const s of [-1, 1]) { const [x, z] = F.at(cu + s * 6.4, 0); K.pole(x, z, y - .1, y + 1.1, .05, 0x1f2a26); } const Q = line(F.at(cu - 6.45, 0), F.at(cu + 6.45, 0)); K.wallIn(four(Q, 0, Q.L, -.06, .06)); };

  // ---- chain wire all the way round, on black posts, with a gate standing open in one side. gate: [which side (0 north, 1 east, 2 south, 3 west), from, to]
  const GATE = 2.15, mesh = (F, y, h, step, gate, mid) => { const a = .15, [u0, u1] = [F.u[0] + a, F.u[1] - a], [v0, v1] = [F.v[0] + a, F.v[1] - a], sides = [[[u0, v0], [u1, v0]], [[u1, v0], [u1, v1]], [[u1, v1], [u0, v1]], [[u0, v1], [u0, v0]]];
    const run = (p, q, h0, bars) => { const A = F.at(...p), B = F.at(...q), P = (e, t) => [e[0], y + t, e[1]]; K.net(P(A, h0), P(B, h0), P(B, h), P(A, h)); for (const t of bars) K.beam(P(A, t), P(B, t), .02, WIRE); }, post = (p, big) => big ? K.pole(...F.at(...p), y - .2, y + h + .05, .04, WIRE) : K.bar(...F.at(...p), y - .2, y + h + .04, .038, WIRE);
    sides.forEach(([p, q], i) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), at = t => [p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L], bars = [.11, ...(mid ? [h / 2] : []), h - .02]; let cuts = [[0, L]];
      if (gate?.[0] === i) { const k = i % 2 ? 1 : 0, t = gate.slice(1).map(g => Math.abs(g - p[k])).sort((c, d) => c - d); cuts = [[0, t[0]], [t[1], L]]; run(at(t[0]), at(t[1]), GATE, [GATE, h - .02]);
        // (its leaf, swung back out of the way against the fence outside)
        const [o, e] = [at(t[1]), at(t[1] + 1.12)], out = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], w = (c, n) => F.at(c[0] + out[0] * n, c[1] + out[1] * n), A = w(o, .09), B = w(e, .42), P = (c, s) => [c[0], y + s, c[1]]; K.net(P(A, .16), P(B, .16), P(B, 2.05), P(A, 2.05)); for (const s of [.14, 2.07]) K.beam(P(A, s), P(B, s), .02, WIRE); for (const c of [A, B]) K.bar(...c, y + .1, y + 2.1, .026, WIRE); K.wallIn(four(line(A, B), 0, 1.15, -.05, .05)); }
      for (const [s, e] of cuts) { run(at(s), at(e), .11, bars); const n = Math.max(1, Math.round((e - s) / step)); for (let j = s ? 0 : 1; j < n; j++) post(at(s + (e - s) * j / n)); if (e < L) post(at(e), true); K.wallIn(four(line(F.at(...at(s)), F.at(...at(e))), 0, e - s, -.06, .06)); } post(p, true); }); };

  // ---- a light: a tapered pole, an arm and a lamp tipped down at the courts
  const light = (F, u, v, du, dv) => { const [x, z] = F.at(u, v), g = ground(x, z), d = [F.c * du - F.s * dv, F.s * du + F.c * dv], n = [-d[1], d[0]], q = (a, b, h) => [x + d[0] * a + n[0] * b, g + h, z + d[1] * a + n[1] * b]; for (let k = 0; k < 3; k++) K.pole(x, z, g - .2 + (TALL + .2) * k / 3, g - .2 + (TALL + .2) * (k + 1) / 3, .1 - k * .02, STEEL); K.beam(q(0, 0, TALL - .08), q(.72, 0, TALL + .1), .035, STEEL); K.post(x, z, .14);
    const L = [q(.62, -.2, TALL + .06), q(.62, .2, TALL + .06), q(1.28, .2, TALL + .24), q(1.28, -.2, TALL + .24)], T = L.map(p => [p[0], p[1] + .1, p[2]]); K.roofed(L[0], L[1], L[2], 0xf1f2ea); K.roofed(L[0], L[2], L[3], 0xf1f2ea); quad(solid, ...T, rgb(0xc3c7c8)); for (let i = 0; i < 4; i++) quad(solid, L[i], L[(i + 1) % 4], T[(i + 1) % 4], T[i], rgb(0xaeb3b5)); };

  // ==== the RACV resort's two
  { const F = RESORT, y = ground(F.x, F.z), at = F.at, wall = (a, b, h0, h1, hex, more) => K.low(at(...a), at(...b), y + h0, y + h1, hex, more);
    for (const g of GRASS) K.lay("dry", g, -.01); K.lay("lawn", FRONT);
    for (const g of [...sites.GRAVEL, sites.PLAY, sites.UNDER]) K.lay("sand", g); for (const g of sites.LAWNS) K.lay("dry", g); for (const g of sites.SLABS) K.lay("concrete", g);
    K.lay("bark", ROOMS); K.lay("bark", poly(F, ...BED)); K.lay("bark", ring(F, -16.95, 16.4, 15.4, 16.6)); K.lay("bark", ring(F, -16.95, -16.2, -8.3, 15.4)); K.lay("sand", poly(F, ...SAND)); K.lay(PAINT.resort, ring(F, ...F.u, ...F.v));
    for (const c of F.courts) court(F, c, y); mesh(F, y, 3, 3.1, [1, ...GATES.resort], false);
    // the stone wall, and the cream ones round the plant (each stops short of the one it meets)
    for (let i = 0; i < 2; i++) { const [a, b] = [STONE[i], STONE[i + 1]]; wall([a[0], a[1] + i * .03], [b[0], b[1]], a[2], b[2], 0xb9744a, { top: 0xcb8a62, wide: .3, mat: "block" }); }
    { const { u0, u1, v0, v1, h } = CREAM, o = { wide: .2, top: 0xefe8d6 }, hue = 0xe3d9c2; wall([u0, v0], [u1, v0], h, h, hue, o); wall([u0 + .1, v1], [u0 + .1, v0 + .13], h, h, hue, o); wall([u1 - .1, v0 + .13], [u1 - .1, v1], h, h, hue, o); wall([u1 - .23, v1 - .1], [u0 + .23, v1 - .1], h, h, hue, o);
      K.lay("concrete", ring(F, u0 + .25, u1 - .25, v0 + .15, v1 - .25)); for (const [u, v, w, d, t] of [[-15.6, 17.5, 1.1, .8, 1.25], [-13.9, 17.4, 1.1, .8, 1.25], [-12.2, 17.5, 1.1, .8, 1.25], [-15.2, 19.8, 1.7, 1, 1.05], [-12.6, 19.7, 1.7, 1, 1.05], [-9.4, 18.6, 1.2, 1.9, 1.4]]) { const [x, z] = at(u, v), g = ground(x, z); K.box([x, z], [F.c, F.s], w, t, d, g + .1, 0xe6e8e6); K.box([x, z], [F.c, F.s], w * .62, .05, d * .62, g + .1 + t + .012, 0x565b5e); } }
    // the shelter by the car park: a white roof on dark posts, boarded on two sides
    { const b = HUT, g = Math.max(...[[b.u0, b.v0], [b.u1, b.v0], [b.u1, b.v1], [b.u0, b.v1]].map(p => ground(...at(...p)))), dark = 0x3d3a36, c = at((b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2), w = b.u1 - b.u0, d = b.v1 - b.v0; K.lay("concrete", ring(F, b.u0 + .1, b.u1 - .1, b.v0 + .1, b.v1 - .1), .03);
      for (const [u, v] of [[b.u0 + .3, b.v0 + .3], [b.u1 - .3, b.v0 + .3], [b.u1 - .3, b.v1 - .3], [b.u0 + .3, b.v1 - .3]]) { const [x, z] = at(u, v); K.box([x, z], [F.c, F.s], .12, 2.75 + g - ground(x, z), .12, ground(x, z) - .2, dark); K.post(x, z, .1); } K.box(c, [F.c, F.s], w - .12, .16, d - .12, g + 2.55, dark); K.box(c, [F.c, F.s], w, .1, d, g + 2.72, 0xf0f0ec);
      for (const [p, q] of [[[b.u1 - .42, b.v0 + .3], [b.u0 + .42, b.v0 + .3]], [[b.u0 + .3, b.v0 + .42], [b.u0 + .3, b.v1 - .42]]]) { const G = K.on(at(...p), at(...q), g), H = K.on(at(...q), at(...p), g); for (const f of [G, H]) f.skin("rib", 0x6f6353, [[0, -.5], [f.L, -.5], [f.L, 1.15], [0, 1.15]], [], { o: .02, across: true }); G.box(0, G.L, -.035, .035, 1.165, 1.21, dark); K.wallIn(four(line(at(...p), at(...q)), 0, G.L, -.05, .05)); } }
    // the roundabout: clay pavers level with the road, a kerb, and the bed
    { const n = 24, out = circle(RING.r, n), back = circle(RING.bed + .28, n), kerb = circle(RING.bed + .15, n), bed = circle(RING.bed + .02, n); for (let i = 0; i < n; i++) { const j = (i + 1) % n; K.lay({ paver: 0xa9785b }, [out[i], out[j], back[j], back[i]], .125); } K.lay("bark", bed, .16); K.edge([...kerb, kerb[0]], .3, .235, 0xcfcac0);
      const H = [0x4f6b38, 0x5d7a3e, 0x6b8646, 0x456033]; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt(i / 9) * 4.2; K.bush(RING.x + Math.cos(a) * r, RING.z + Math.sin(a) * r, .95 + K.rnd() * .5, 1.1 + K.rnd() * .9 - r * .08, H[i % 4], 3); } K.tree(RING.x + .6, RING.z - .5, 5.2, 2.2, { bark: 0x8a7a68, leaf: H, trunks: 2, clumps: small ? 7 : 10, from: .3, fat: 1.2 }); K.wallIn(bed); }
    // two tables on the sand, and what's grown up round it all: a row of shrubs over the stone wall, trees at the north and south ends that lean out over the courts
    K.picnic(...at(22.4, -3.6), F.turn + .15, 0x7d5f45, 1.7); K.picnic(...at(20.6, 1), F.turn - .5, 0x7d5f45, 1.7);
    const G = [0x56703c, 0x64803f, 0x4b6538, 0x748a4c]; for (let i = 0; i < 12; i++) { const v = -7 + i * 2, w = K.rnd(); K.bush(...at(-18 - w * .5, v + w * .5), .72 + w * .28, .8 + K.rnd() * .55, G[i % 4], 3); if (i % 2) K.bush(...at(-20 + w * .5, v + .9), .8 + w * .3, 1 + K.rnd() * .7, G[(i + 1) % 4], 3); }
    const gum = { bark: 0x9c8b78, leaf: [0x4d6635, 0x5b7540, 0x445c30], trunks: 2, clumps: small ? 7 : 11, from: .34, fat: 1.24 };
    for (const [u, v, h, r] of [[.4, -19, 7.5, 3], [8.8, -22.4, 8.5, 3.4], [18.6, -15.2, 7, 2.9], [18.3, 7.6, 6.2, 2.4], [6.3, 18.6, 6.6, 2.7], [-2.6, 18.4, 5.8, 2.4], [-9.4, -21.6, 7.8, 3.1], [-25.4, -13.8, 7, 2.7]]) K.tree(...at(u, v), h, r, gum);
    for (const [u, v] of [[-5.4, -17.2], [4.2, -17.1], [12.2, -17], [17.5, -8.5], [17.4, 12.6], [10.6, 16.4], [2.2, 16.3]]) K.bush(...at(u, v), .65 + K.rnd() * .3, .8 + K.rnd() * .6, G[Math.floor(K.rnd() * 4)], 3); }

  // ==== the tennis club's six
  for (const [F, gate] of [[SOUTH, [0, ...GATES.south]], [NORTH, [2, ...GATES.north]]]) { const y = ground(F.x, F.z); K.lay(PAINT.round, ring(F, ...F.u, ...F.v)); for (const c of F.courts) court(F, c, y, PAINT.court); mesh(F, y, 3.6, 3.2, gate, true); }
  K.lay("concrete", ring(SOUTH, -31.8, 31.8, -17.42, -17)); for (const [F, ...p] of LIGHTS) light(F, ...p);
  K.painted("name", ...SOUTH.at(-8, -14.4), SOUTH.turn + Math.PI, 3.7, .72); K.painted("name", ...NORTH.at(-8.9, 14.4), NORTH.turn, 3.7, .72);
  // (seats back to back by the nets, between the courts)
  for (const [F, u] of [[SOUTH, -15.45], [SOUTH, 0], [SOUTH, 15.45], [NORTH, 0]]) for (const s of [-1, 1]) K.seat(...F.at(u + s * .3, 1.9), F.turn - s * Math.PI / 2, { hex: 0x77695a, l: 1.7, leg: 0x55585a });

  // ---- the clubhouse: grey painted brick, a low iron roof that runs on down over a verandah facing the four courts
  { const F = CLUB, H = HALL, y = SOUTH.level, at = F.at, floor = y + .1, on = (a, b) => K.on(at(...a), at(...b), floor), P = (u, v, h) => up(F, u, v, floor + h), L = H.u1 - H.u0, D = H.v1 - H.v0, foot = -2.2, dark = { bar: 0x3c4043, w: .05, hex: 0x5a6a72, low: 0x20272b }, roofAt = v => v < H.ridge ? H.hr + (H.hn - H.hr) * (v - H.ridge) / (H.v0 - H.ridge) : H.hr + (H.hs - H.hr) * (v - H.ridge) / (H.v1 - H.ridge);
    const S = on([H.u0, H.v1], [H.u1, H.v1]), glass = (a, b, h0, h1, n) => ({ at: [a, b, h0, h1], d: .07, jamb: 0x55585c, glass: { ...dark, cols: Array.from({ length: n - 1 }, (_, i) => (i + 1) / n) } }), door = (a, b, hex = 0x5b5e63) => ({ at: [a, b, .02, 2.08], d: .07, door: hex, frame: 0x3c4043, jamb: 0x55585c });
    S.wall("block", GREY, [[0, -.4], [L, -.4], [L, H.hs], [0, H.hs]], [door(.7, 1.6), glass(2.5, 4.7, .95, 2.1, 2), glass(5.7, 8.9, .04, 2.12, 4), { at: [9.9, 12.3, 1, 2.05], d: .07, roller: 0xb9bcbd, jamb: 0x55585c, shade: 1 }, glass(13.2, 15.2, .95, 2.1, 2), door(16.2, 17.1)]); S.box(9.8, 12.4, 0, .3, .9, .975, 0xb9bcbd);  // (the canteen's shelf, under its shutter)
    const N = on([H.u1, H.v0], [H.u0, H.v0]); N.wall("block", GREY, [[0, foot], [L, foot], [L, H.hn], [0, H.hn]], [glass(1.4, 2.4, 1.55, 2.15, 1), glass(3.4, 4.4, 1.55, 2.15, 1), glass(8.2, 10.2, 1.1, 2.15, 2), glass(12.6, 13.6, 1.55, 2.15, 1), glass(15.4, 16.4, 1.55, 2.15, 1)]);
    const end = (f, k, opens = []) => { const h = k > 0 ? [H.hn, H.hs] : [H.hs, H.hn], m = k > 0 ? H.ridge - H.v0 : H.v1 - H.ridge; f.wall("block", GREY, [[0, foot], [f.L, foot], [f.L, h[1]], [m, H.hr], [0, h[0]]], opens); }, W = on([H.u0, H.v0], [H.u0, H.v1]), E = on([H.u1, H.v1], [H.u1, H.v0]); end(W, 1); end(E, -1);
    W.pic("sign", 1.75, 4.15, 2.1, 2.4, .045); W.box(1.7, 4.2, -.02, .03, 2.05, 2.45, 0x9fa3a6);
    // the roof: long over the courts' side, a short fall at the back, then the verandah's own flatter one, paler
    const o = .32, roof = 0xb3b8b2; K.plate([P(H.u0 - o, H.v0 - o, roofAt(H.v0 - o)), P(H.u1 + o, H.v0 - o, roofAt(H.v0 - o)), P(H.u1 + o, H.ridge, H.hr), P(H.u0 - o, H.ridge, H.hr)].map(p => [p[0], p[1] + .17, p[2]]), roof, { edge: TRIM, under: 0xc9ccc8, eave: [F.c, F.s], skip: [2] });
    K.plate([P(H.u0 - o, H.ridge, H.hr), P(H.u1 + o, H.ridge, H.hr), P(H.u1 + o, H.v1 + .05, roofAt(H.v1 + .05)), P(H.u0 - o, H.v1 + .05, roofAt(H.v1 + .05))].map(p => [p[0], p[1] + .17, p[2]]), roof, { edge: TRIM, under: 0xc9ccc8, eave: [F.c, F.s], skip: [0] });
    { const a = roofAt(H.v1) + .02, b = H.hv + .2; K.plate([P(H.u0 - o, H.v1 + .09, a), P(H.u1 + o, H.v1 + .09, a), P(H.u1 + o, H.deck + .15, b), P(H.u0 - o, H.deck + .15, b)], 0xcfd3ce, { t: .1, edge: TRIM, under: 0xd5d8d3, eave: [F.c, F.s] }); const Q = on([H.u0 - o, H.deck + .15], [H.u1 + o, H.deck + .15]); Q.box(0, Q.L, .012, .13, b - .13, b - .01, TRIM); K.beam(P(H.u0 - o - .01, H.ridge, H.hr + .19), P(H.u1 + o + .01, H.ridge, H.hr + .19), .09, TRIM, 1, .03);
      // (in the light off the pale path the posts look nearly white)
      for (let i = 0; i < 8; i++) { const [x, z] = at(H.u0 + .1 + (L - .2) * i / 7, H.deck); K.box([x, z], [F.c, F.s], .09, b - .14, .09, floor - .05, 0xc4c8c8); K.post(x, z, .08); if (i > 1 && i < 6 && i !== 4) { const c = H.u0 + .1 + (L - .2) * (i + 1) / 7; for (const h of [.55, 1]) K.beam(P(H.u0 + .15 + (L - .2) * i / 7, H.deck, h), P(c - .05, H.deck, h), .02, 0x55585c); } } }
    K.lay("concrete", ring(F, H.u0 - .3, H.u1 + .3, H.v1, H.deck + .25), .06); K.wallIn(ring(F, H.u0, H.u1, H.v0, H.v1));
    // the cooler on the roof; a white shed on the east end; seats and tables on the verandah
    { const [x, z] = at(1.1, -1.2), t = floor + roofAt(-1.2) + .2; K.box([x, z], [F.c, F.s], .5, .3, .5, t - .12, 0x7d8285); K.box([x, z], [F.c, F.s], .85, .62, .85, t + .18, 0xdfe2e0); K.box([x, z], [F.c, F.s], .6, .4, .88, t + .29, 0x565b5e); }
    { const c = at(11.15, -1.3), g = Math.min(...[[9.4, -3], [12.9, -3], [12.9, .5], [9.4, .5]].map(p => ground(...at(...p)))) - .3; K.box(c, [F.c, F.s], 3.4, floor + 2.25 - g, 3.4, g, 0xd9dad6); K.box(c, [F.c, F.s], 3.7, .09, 3.7, floor + 2.265, 0xf1f2ee); K.wallIn(ring(F, 9.4, 12.9, -3, .5)); }
    for (const u of [-6.6, -1.2, 5]) K.seat(...at(u, H.v1 + .42), F.turn, { hex: 0x77695a, l: 1.8, back: false, leg: 0x55585a });
    // the round tree at the corner by the cars
    K.tree(...at(-11.2, -7.2), 6.4, 2.5, { bark: 0x7d6c5a, leaf: [0x3f5a30, 0x4b6838, 0x37502b], trunks: 2, clumps: small ? 9 : 13, from: .16, fat: 1.4 });

    // ---- round it: the sandy path in from the cars, the seat and bins by the fence, a concrete floor by the practice wall, and the sails with their tables
    K.lay("sand", poly(F, [-13.6, .7], [-9.4, .7], [-9.4, 7.1], [-11.2, 7.1], [-12.4, 4.6])); K.lay("sand", poly(F, [9.4, .9], [14, .9], [14, 7.1], [9.4, 7.1])); K.lay("sand", ring(F, -9.4, 9.4, 5.7, 7.1)); K.lay("sand", ring(F, .8, 2.4, 7.1, 8.75)); K.lay("concrete", ring(F, 20.8, 27.4, -5.4, -.4));
    K.seat(...at(-7.4, 7.9), F.turn, { hex: 0x77695a, l: 1.8, leg: 0x55585a }); K.wheelie(...at(-13.9, 6.1), F.turn, 0xb8372c, 0x35523c); K.wheelie(...at(-14.7, 6.1), F.turn, 0xd9b52c, 0x35523c);
    { const g = ground(...at(27.6, -2.9)), Q = K.on(at(27.6, -.6), at(27.6, -5.2), g), B = K.on(at(27.6, -5.2), at(27.6, -.6), g); for (const [f, hex] of [[Q, 0x4a4e55], [B, 0x5a5e64]]) f.box(0, f.L, -.02, .04, .1, 3, hex); Q.flat(WHITE, .2, Q.L - .2, .92, .98, .055); for (const t of [.05, Q.L / 2, Q.L - .05]) B.box(t - .05, t + .05, .04, .14, -.4, 3.05, 0x6b6f73); K.wallIn(four(line(at(27.6, -.6), at(27.6, -5.2)), 0, 4.6, -.1, .1)); }
    SAILS.forEach((c, i) => { const g = Math.min(...c.map(([u, v]) => ground(...at(u, v)))), n = small ? 3 : 4, cloth = (s, t) => { const k = [(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t], pull = s2 => .1 * Math.sin(Math.PI * s2), m = [0, 1].map(j => c.reduce((a, q) => a + q[j] / 4, 0)), e = [0, 1, 2].map(j => c.reduce((a, q, l) => a + q[j] * k[l], 0)), edge = Math.max(pull(s) * Math.abs(2 * t - 1), pull(t) * Math.abs(2 * s - 1)); return up(F, e[0] + (m[0] - e[0]) * edge, e[1] + (m[1] - e[1]) * edge, g + e[2]); };
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const q = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(([s, t]) => cloth(s / n, t / n)), low = q.map(p => [p[0], p[1] - .012, p[2]]); quad(solid, q[0], q[1], q[2], q[3], rgb(NAVY)); K.roofed(low[0], low[1], low[2], NAVY, .8); K.roofed(low[0], low[2], low[3], NAVY, .8); }
      const mid = [0, 1].map(j => c.reduce((a, q) => a + q[j] / 4, 0)); for (const [u, v, h] of c) { const w = Math.hypot(u - mid[0], v - mid[1]), p = at(u + (u - mid[0]) / w * .28, v + (v - mid[1]) / w * .28), gp = ground(...p); K.pole(...p, gp - .2, g + h + .12, .055, STEEL); K.beam([p[0], g + h + .02, p[1]], up(F, u, v, g + h), .01, STEEL); K.post(...p, .1); }
      K.picnic(...at(mid[0] + (i ? .3 : .6), mid[1] + .2), F.turn + (i ? .3 : -.1), 0x7f7568, 1.9); }); }
}
