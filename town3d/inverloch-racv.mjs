// The RACV Inverloch Resort, 70 Cape Paterson-Inverloch Road (Ash, 23 December 2026: "Polish the lookout to eagles nest, the carpark near it and the RACV club").
// The town had its lanes and some boxes for the villas, each roof its own colour, but not the resort itself: a paddock stood where it is.
//
// Where everything stands is from a satellite picture of 27 January 2026 (good to a metre or two), and the lanes, paths and courts are OpenStreetMap's (ODbL).
// What it looks like was looked at in photos on the resort's own site and drawn by hand, no picture of anyone's is in here: the charcoal band round the roof,
// glass two storeys high to the sea, orange boards on the side you arrive at, the cabins' brown boards and red timber decks. Heights are by eye.
// The rooms' windows on the inland side, and the insides, aren't known from any photo: plain. The car parks are inverloch-lots.mjs's.
import { westKit, inside, rect, latLon } from "./west-kit.mjs?v=2";
import * as sites from "./inverloch-racv-vans.mjs?v=3";  // (the caravan sites along its loop road)

// u: metres along the front from its south corner, v: metres inland from the front
const O = [-3791, 1363], U = [.81, -.587], N = [-.587, -.81];
export const at = (u, v) => [O[0] + U[0] * u + N[0] * v, O[1] + U[1] * u + N[1] * v];
const four = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
export const HIGH = four(22, 49.4, 0, 29), LOW = four(-1, 22, 0, 28), PORCH = four(6, 17, 28, 32.4);
// the wings of rooms: outline, then which side has the balconies (from point i to the next)
export const WINGS = [{ ring: four(-45.3, -7, 9, 23.6), sea: 0 }, { ring: four(-33, -1.2, 23.8, 32.2), sea: -1 }, { ring: [[-3757.6, 1316], [-3751, 1323], [-3740.2, 1316.2], [-3741.6, 1311.4]], sea: 1 }, { ring: [[-3738, 1316.6], [-3718.8, 1308], [-3723, 1297.6], [-3741.4, 1306.2]], sea: 0 },
  { ring: [[-3714.6, 1301.4], [-3699.4, 1289.6], [-3704.6, 1282.6], [-3719.8, 1295]], sea: 0 }, { ring: [[-3695.6, 1283.8], [-3677.6, 1262.4], [-3685, 1255.4], [-3703.6, 1277]], sea: 0 }, { ring: [[-3752.4, 1298.4], [-3746.8, 1295.6], [-3740.4, 1305.8], [-3743.6, 1310.6]], sea: -1 }];
export const HALLS = [[[-3743, 1299.6], [-3739, 1303.4], [-3711.4, 1276.2], [-3712.4, 1270.6]], [[-3712.4, 1270.6], [-3709.4, 1274.2], [-3701.4, 1282], [-3699, 1279.6]]];
// cabins (solar roofs, a deck), villas, and the bigger villas: middle, which way the long side runs (degrees, east towards south)
export const CABINS = [[-4004, 1212, 15], [-3987, 1206.4, 35], [-3976, 1215.4, 35], [-3968, 1226, -20], [-4020, 1223, 3], [-4024.5, 1234.4, 5], [-4043.5, 1236.4, 3], [-4065, 1241, 5], [-4080, 1251.6, 3], [-3950, 1206, 10], [-3950, 1217, 3], [-3942, 1194.4, 40], [-3928.4, 1191, -75], [-3914.8, 1190.6, -88], [-3901.4, 1200, -30], [-3846, 1186.4, 30], [-3846, 1210.8, 10], [-3804.4, 1207.8, 3], [-3804.4, 1219.6, 3]];
export const VILLAS = [[-4144, 1277, 5], [-4121.6, 1269, -10], [-4096, 1270, 5], [-4086, 1287, -5], [-4126.4, 1295, 30], [-3929, 1252, -10], [-3908.6, 1233, 10], [-3902.6, 1257, 5], [-3876.6, 1262, 10], [-3868.4, 1238, -5], [-4089.4, 1311, 5]];
export const BIG = [[-4124, 1328, -15], [-4098, 1332, -18], [-4067, 1336, -8], [-4022, 1311.6, 35], [-4017.4, 1330.6, 35], [-4040, 1357, -18], [-4018, 1368.4, -15], [-3991, 1382.4, 3], [-3946, 1400, 3], [-3918, 1412.6, 3], [-3895, 1395.6, 3], [-3890, 1431, 3]];
export const PLAY = [[-4017.4, 1262.6], [-4001.6, 1273], [-4012, 1288], [-4028.6, 1283]], PILLOW = [-3993.6, 1272.4];
const size = { cabin: [10.6, 7.4], villa: [9.4, 7.2], big: [21, 8.8] };
const all = [...CABINS.map(q => [...q, "cabin"]), ...VILLAS.map(q => [...q, "villa"]), ...BIG.map(q => [...q, "big"])];
export const PLACES = all.map(([x, z, a, k]) => ({ x, z, kind: k, ring: rect(x, z, a * Math.PI / 180, ...size[k]) }));
// the model's own boxes here (OpenStreetMap's and Microsoft's outlines, each roof a colour of its own) give way to these
const OLD = [[-3992, 1384], [-3946, 1402], [-3920, 1416], [-3891, 1431], [-3897, 1396], [-3911, 1236], [-3930, 1251], [-3880, 1263], [-3870, 1238], [-3908, 1258], [-3951, 1207], [-4124, 1330], [-4098, 1336], [-4068, 1338], [-4042, 1362], [-4083, 1251], [-4070, 1240], [-4016, 1270], [-4131, 1294], [-4089, 1285], [-4023, 1222], [-4093, 1310], [-4126, 1267], [-4048, 1236], [-4101, 1268], [-4148, 1275], [-4028, 1234]];
export const gone = (x, z) => x < -3860 && x > -4160 && z > 1195 && z < 1440 && OLD.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 16);
// houses, and cabins along the drive that aren't there, by where the model puts them; trees inside the new walls
const HOUSES = [[-4018, 1371], [-3970.25, 1225.25], [-4005.75, 1211.75], [-3917.75, 1191], [-3930.75, 1191], [-3890.25, 1301.25], [-3804.25, 1220], [-3905.25, 1200.25], [-3846.75, 1186.75], [-3846, 1210.25], [-3987.5, 1209.5], [-3607.75, 1194.5], [-3626, 1204.25], [-3643.5, 1202.25], [-3660, 1198.75], [-3676, 1198.75], [-3734.75, 1215.5], [-3748.25, 1220.25]];
const TREES = [[-3940.5, 1194.5], [-3980.25, 1217.25], [-3956.5, 1205.0], [-3874.0, 1235.5], [-3927.0, 1249.0]];
export const pins = [...[...HOUSES, ...TREES].map(p => { const [lat, lon] = latLon(p); return { lat, lon, r: .3 }; }), ...sites.pins];
export const cars = sites.cars;
const hull = [four(-47, 4, 7, 34), four(-3, 51, -2, 33), [[-3759, 1318], [-3751, 1325], [-3717, 1310], [-3721, 1295], [-3745, 1296]], [[-3716, 1303], [-3697, 1290], [-3675.6, 1262], [-3685, 1253], [-3714, 1270], [-3722, 1295]], [[-3754, 1299], [-3747, 1293.4], [-3711, 1268], [-3707, 1274], [-3738, 1312]]];
export const clearings = [...hull.map(r => ({ latLon: r.map(latLon) })), ...sites.clearings];
export const noPeople = (x, z) => sites.noPeople(x, z) || x > -4160 && x < -3670 && z > 1180 && z < 1440 && ([HIGH, LOW, ...WINGS.map(w => w.ring), ...PLACES.map(p => p.ring)].some(r => inside(r, x, z)));

export function installRacv(THREE, m, { grid, small } = {}) {
  const K = westKit(THREE, m, 1932), { rnd, ground, solid, quad, rgb, box, beam } = K;
  const BAND = 0x67696b, ROOF = 0xb0b3af, GLASS = 0x64828f, FRAME = 0xaab0b0, ORANGE = 0xc4703f, STONE = 0xc9bca4, SOFFIT = 0xe8cd9f, DECKING = 0xa4614a;
  // glass from a to b: panes with a bar between each, down to the ground or to `y0`, a rail across at each height in `rails`
  const curtain = (a, b, from, y0, y1, rails, bay = 1.55) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / bay); for (let i = 0; i < n; i++) { const s0 = l * i / n, s1 = l * (i + 1) / n, g = Math.max(...[s0, s1].map(s => ground(a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l))) + .12, lo = Math.max(y0, g); if (lo > y1 - .5) continue; const k = .92 + rnd() * .2, half = lo + (y1 - lo) * .55;
      K.face(a, b, from, s0, s1, lo, half, .035, GLASS, k * .95); K.face(a, b, from, s0, s1, half, y1, .035, GLASS, k * 1.3); K.face(a, b, from, s0 - .035, s0 + .035, lo, y1, .06, FRAME, 1.1); }
    for (const y of rails) K.face(a, b, from, 0, l, y - .04, y + .04, .07, FRAME); K.face(a, b, from, l - .07, l, y0, y1, .06, FRAME); };
  // a plain window or a door
  const pane = (a, b, from, s, w, y0, y1, hex = GLASS) => { K.face(a, b, from, s - .07, s + w + .07, y0 - .07, y1 + .07, .03, 0x5c5f60); K.face(a, b, from, s, s + w, y0, y1, .05, hex); };
  const mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);

  // ---- the main building: the restaurant and lounge's long glass front, higher at the east end
  const FL = 29.25, HI = 39.2, LO = 37.2;
  { const w = four(23, 47.6, 1.9, 28.6), c = mid(w); K.walls(w, HI - 2, STONE); K.slab(HIGH, HI - 2.1, HI, ROOF, BAND, SOFFIT); const e = [at(47.6, 1.9), at(47.6, 28.6)], f = [at(22.6, 1.9), at(47.6, 1.9)], n = [at(47.6, 28.6), at(23, 28.6)];
    curtain(...f, c, FL, HI - 2.12, [FL + 3.3, FL + 4]); curtain(e[0], at(47.6, 15), c, FL, HI - 2.12, [FL + 3.3, FL + 4]); K.face(...f, c, 0, 25, FL + 3.3, FL + 4, .05, BAND, 1.25); K.face(e[0], at(47.6, 15), c, 0, 13.1, FL + 3.3, FL + 4, .05, BAND, 1.25);
    // (orange boards on the side you come in at, in strips)
    const l = 24.6; for (let y = ground(...at(35, 29)) - .3, i = 0; y < HI - 2.1; y += .34, i++) K.face(...n, c, 0, l, y, Math.min(HI - 2.1, y + .34), .012, ORANGE, i % 2 ? 1 : .92); for (const s of [3, 8, 13, 18]) pane(...n, c, s, 2.6, 34.3, 36, 0x2c3a42); for (let y = 28, i = 0; y < HI - 2.1; y += .34, i++) K.face(at(47.6, 15), e[1], c, 0, 13.6, y, y + .34, .012, STONE, i % 2 ? 1 : .95); }
  { const w = four(.8, 23, 1.6, 27.4), c = mid(w); K.walls(w, LO - 1.4, STONE); K.slab(LOW, LO - 1.5, LO, ROOF, BAND, SOFFIT); curtain(at(.8, 1.6), at(23, 1.6), c, FL, LO - 1.52, [FL + 4.6]); curtain(at(.8, 1.6), at(.8, 8.6), c, FL, LO - 1.52, [FL + 4.6]);
    const n = [at(23, 27.4), at(.8, 27.4)]; for (let y = 28.6, i = 0; y < LO - 1.5; y += .34, i++) K.face(...n, c, 0, 22.2, y, Math.min(LO - 1.5, y + .34), .012, ORANGE, i % 2 ? 1 : .92);
    // the front doors under their porch
    const g = Math.max(ground(...at(11.5, 28.4)), ground(...at(8, 28.4))); curtain(at(15.4, 27.45), at(7.6, 27.45), c, g, g + 3, [g + 2.3], 1.3); const top = g + 3.75; K.slab(PORCH, top, top + .5, ROOF, BAND, SOFFIT); for (const [u, v] of [[6.7, 31.8], [16.3, 31.8], [6.7, 28.6], [16.3, 28.6]]) { const p = at(u, v); K.pole(...p, ground(...p) - .3, top, .14, 0x6b4a35); grid?.post(...p, .16, (a, b) => [a, b]); } K.lay(four(6, 17, 27.5, 32.8), .06, 0xc9c1b2); }
  // on the roof: the two pens of machinery behind their louvres, skylights, two dark chimneys
  const pen = (u0, u1, v0, v1, y) => { for (const [a, b] of [[[u0, v0], [u1, v0]], [[u1, v0], [u1, v1]], [[u1, v1], [u0, v1]], [[u0, v1], [u0, v0]]]) { const p = at(...a), q = at(...b); for (let h = 0; h < 4; h++) beam([p[0], y + .25 + h * .34, p[1]], [q[0], y + .25 + h * .34, q[1]], .05, 0x83898a, h % 2 ? 1 : .88, .13); } for (let i = 0; i < 7; i++) { const a = u0 + 1.4 + (u1 - u0 - 2.8) * rnd(), b = v0 + 1.2 + (v1 - v0 - 2.4) * rnd(); box(at(a, b), U, 1.3 + rnd() * 1.4, .8 + rnd() * .7, 1 + rnd() * .8, y + .02, i % 3 ? 0xc9cdca : 0x9ba3a4); } };
  pen(31.5, 45.5, 5.5, 17, HI); pen(3.5, 19, 5.5, 17.5, LO); for (const [u, v, y] of [[27, 22, HI], [33, 24, HI], [40, 22.5, HI], [44, 25, HI], [6, 22, LO], [12, 24, LO], [17, 21, LO]]) box(at(u, v), U, 2.4, .35, 1.1, y, 0xdfe3e1); for (const [u, v, y] of [[1.6, 13, LO], [25, 12, HI]]) { box(at(u, v), U, 1.5, 1.9, 1.2, y, 0x55575a); box(at(u, v), U, 1.8, .22, 1.5, y + 2.05, 0x3a3c3f); }
  for (const r of [four(23, 49, 0.4, 28.6), four(-.4, 23, .4, 27.4)]) grid?.polygon(r);
  // ---- the wings of rooms: a flat roof with a charcoal edge, a balcony to each room on the side to the sea
  for (const { ring, sea } of WINGS) { const r = ring, c = mid(r), y0 = K.highest(r) + .15, H = y0 + (sea < 0 ? 3 : 3.5); K.walls(K.grow(r, -.5), H - .1, sea < 0 ? 0xbfae96 : 0xb98560, undefined, .3); K.slab(r, H - .1, H + .5, ROOF, BAND, SOFFIT); grid?.polygon(K.grow(r, -.35));
    const l0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]); for (let i = 0; i * 6 + 4 < l0; i++) { const t = (i * 6 + 3) / l0, s = [0, 1].map(k => (r[0][k] + (r[1][k] - r[0][k]) * t) * .6 + c[k] * .4); box(s, U, 1.6, .3, .9, H + .5, 0xd9dedc); }
    const inner = K.grow(r, -.5); for (let i = 0; i < 4; i++) { const g = K.grow(r, -.5), a = g[i], b = g[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const which = [a, b]; const seaSide = sea >= 0 && (() => { const p = r[sea], q = r[(sea + 1) % 4], M = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], Q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return Math.hypot(M[0] - Q[0], M[1] - Q[1]) < 1.2; })();
      if (l < 7) continue; const n = Math.round(l / 4.3), step = l / n, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let o = [-u[1], u[0]]; if ((c[0] - a[0]) * o[0] + (c[1] - a[1]) * o[1] > 0) o = [u[1], -u[0]];
      for (let j = 0; j < n; j++) { const s = step * j; if (!seaSide) { if (sea >= 0 || j % 2) pane(...which, c, s + step / 2 - .7, 1.4, y0 + 1, y0 + 2.2, 0x3a4a52); continue; }
        pane(...which, c, s + .7, step - 1.4, y0 + .08, y0 + 2.4); const p = (d, e) => [a[0] + u[0] * (s + d) + o[0] * e, a[1] + u[1] * (s + d) + o[1] * e]; K.slab([p(.2, .02), p(step - .2, .02), p(step - .2, 1.7), p(.2, 1.7)], y0 - .14, y0, DECKING, DECKING);
        for (const h of [.4, .7, 1]) beam([p(.2, 1.66)[0], y0 + h, p(.2, 1.66)[1]], [p(step - .2, 1.66)[0], y0 + h, p(step - .2, 1.66)[1]], h > .9 ? .05 : .014, h > .9 ? 0x6b6e70 : 0x9aa0a2, 1, h > .9 ? .03 : .014); for (const d of [.2, step - .2]) { const q = p(d, 1.62); box(q, u, .1, y0 + 1 - ground(...q) + .4, .1, ground(...q) - .4, 0x5d6062); const w = p(d - .2 * (d > 1 ? -1 : 1), .85); box(w, o, 1.7, 2.6, .12, y0, 0x7d5b43); } } } }
  for (const r of HALLS) { const y = K.highest(r) + .1; K.walls(K.grow(r, -.25), y + 2.7, 0xb0a48f); K.slab(r, y + 2.7, y + 3.05, ROOF, BAND, SOFFIT); grid?.polygon(r); }

  // ---- the cabins and villas in the trees. `turn` 1 puts the deck on the other side
  const house = ({ x, z, kind, ring }, i) => { const [L, D] = size[kind], a = [ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]].map(v => v / L), b = [ring[3][0] - ring[0][0], ring[3][1] - ring[0][1]].map(v => v / D), p = (s, t) => [ring[0][0] + a[0] * s + b[0] * t, ring[0][1] + a[1] * s + b[1] * t], R = (s0, s1, t0, t1) => [p(s0, t0), p(s1, t0), p(s1, t1), p(s0, t1)];
    const low = (r => ground(...r[3]) + ground(...r[2]) < ground(...r[0]) + ground(...r[1]))(ring), t = (v, w) => low ? [D - w, D - v] : [v, w], Rt = (s0, s1, v0, v1) => R(s0, s1, ...t(v0, v1)), P2 = (s, v) => p(s, low ? D - v : v);  // (v: from the downhill side, where the deck looks out)
    const base = K.highest(ring) + .25, C = [x, z], wall = kind === "cabin" ? 0xb5ab9e : kind === "villa" ? 0xc4b196 : 0xbba68a, h = kind === "cabin" ? 2.9 : 3, body = Rt(0, L, kind === "big" ? 0 : 2.3, D);
    K.walls(body, base, 0x9c5641, undefined, .16); K.walls(body, base + h, wall, base, .3);
    if (kind === "cabin") { K.slab(Rt(-.25, L + .25, -.1, D + .3), base + h, base + h + .34, 0x9fa29e, 0x847a6f, 0xe2ddd2); const n = 4; for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) K.slab(Rt(.8 + k * 2.35, 2.95 + k * 2.35, 1.6 + j * 2.4, 3.8 + j * 2.4), base + h + .4, base + h + .46, 0x1f2d40, 0x8d9294); }
    else K.slab(Rt(-.4, L + .4, kind === "big" ? -.5 : 1.7, D + .4), base + h, base + h + .3, 0xb7b9b2, 0x5b5b58, 0xcfc8ba);
    if (kind === "villa") { const wing = Rt(L * .28, L * .72, -1.6, 2.4); K.walls(wing, base + h + .55, 0xa8917a, undefined, .3); K.slab(K.grow(wing, .3), base + h + .55, base + h + .8, 0xb7b9b2, 0x5b5b58, 0xcfc8ba); pane(P2(L * .28, -1.6), P2(L * .72, -1.6), C, .5, L * .44 - 1, base + .3, base + 2.4); grid?.polygon(wing); }
    const v0 = kind === "big" ? 0 : 2.3, A = P2(0, v0), B = P2(L, v0); if (kind !== "villa") for (let s = .8; s + 2.2 < L; s += kind === "big" ? 4.1 : 3.3) pane(A, B, C, s, 2.1, base + .05, base + 2.25); else for (const s of [.5, L - 2.1]) pane(A, B, C, s, 1.6, base + .7, base + 2.2);
    { const E = P2(0, D), F = P2(L, D); for (let s = 1; s + 1.4 < L - 1.7; s += 4) pane(E, F, C, s, 1.2, base + 1.1, base + 2.1, 0x3d4c54); pane(E, F, C, L - 1.4, .9, base + .02, base + 2.1, 0x5a4334); }
    const deck = kind === "big" ? Rt(2, L - 2, -2.4, 0) : kind === "cabin" ? Rt(.2, L - 3.2, 0, 2.3) : Rt(L * .74, L, -.4, 2.3); K.slab(deck, base - .2, base - .02, DECKING, DECKING); K.walls(K.grow(deck, -.15), base - .2, 0x8f4c39, undefined, .16); { const [s0, s1, e] = kind === "big" ? [2, L - 2, -2.36] : kind === "cabin" ? [.2, L - 3.2, .04] : [L * .74, L, -.36], q = P2(s0, e), w = P2(s1, e); for (const y of [.35, .65, .98]) beam([q[0], base + y, q[1]], [w[0], base + y, w[1]], y > .9 ? .05 : .014, 0x4c4a48, 1, y > .9 ? .035 : .014); for (let s = s0; s <= s1 + .01; s += (s1 - s0) / 3) { const g = P2(s, e); box(g, a, .08, 1, .08, base - .1, 0x4c4a48); if (kind === "cabin") box(g, a, .1, h, .1, base, 0x6c645b); } }
    grid?.polygon(body); grid?.polygon(deck); };
  PLACES.forEach(house);

  // ---- the playground under its sails, and the jumping pillow
  { K.lay(PLAY, .05, 0xc09a68); const corner = PLAY, hang = (p, hex, y) => { const q = p.map((v, i) => [v[0], y + (i % 2 ? .75 : 0), v[1]]), c = [0, 1, 2].map(k => q.reduce((s, v) => s + v[k], 0) / q.length); c[1] -= .3; const n = 4; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; for (let j = 0; j < n; j++) { const e = t => [0, 1, 2].map(k => { const v = a[k] + (b[k] - a[k]) * t, s = Math.sin(t * Math.PI) * .13; return v + (c[k] - v) * s; }), f = e(j / n), g = e((j + 1) / n); quad(solid, c, f, g, c, rgb(hex, .92 + (j % 2) * .1)); } } for (const v of p) { const g = ground(...v); K.pole(v[0], v[1], g - .4, y + .95, .07, 0xd5d8d8); grid?.post(v[0], v[1], .1, (a, b) => [a, b]); } };
    const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y = K.highest(corner) + 3.5; for (const [t0, t1, hex, d] of [[.04, .34, 0x2f4fc0, 0], [.36, .62, 0xf0c832, .25], [.64, .96, 0x2f4fc0, .1]]) hang([mixp(corner[0], corner[3], t0), mixp(corner[1], corner[2], t0), mixp(corner[1], corner[2], t1), mixp(corner[0], corner[3], t1)], hex, y + d);
    const c = mid(corner), g = ground(...c); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box([c[0] + a, c[1] + b], [1, 0], .12, 2.7, .12, g - .2, 0x2f8f86); box(c, [1, 0], 2.2, .1, 2.2, g + 1.2, 0xd8783a); K.slab(rect(...c, 0, 2.7, 2.7), g + 2.5, g + 2.62, 0xd23f35, 0xd23f35); quad(solid, [c[0] + 1.1, g + 1.25, c[1] - .35], [c[0] + 1.1, g + 1.25, c[1] + .35], [c[0] + 3.6, g + .3, c[1] + .35], [c[0] + 3.6, g + .3, c[1] - .35], rgb(0xf0c832)); for (const s of [-.4, .4]) beam([c[0] + 1.1, g + 1.4, c[1] + s], [c[0] + 3.6, g + .42, c[1] + s], .04, 0xf0c832, .85, .12); grid?.polygon(rect(...c, 0, 2.3, 2.3));
    const q = PILLOW, G = ground(...q), n = 20; K.lay(Array.from({ length: 26 }, (_, i) => [q[0] + Math.cos(i * .2417) * 5.4, q[1] + Math.sin(i * .2417) * 5.4]), .05, 0xd2b58a); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const P = (k, r) => { const a = k / n * 6.2832; return [q[0] + Math.cos(a) * r * 3.9, G + .06 + Math.sqrt(Math.max(0, 1 - r * r)) * .95, q[1] + Math.sin(a) * r * 2.9]; }, r0 = [1, .82, .5][j], r1 = [.82, .5, 0][j]; quad(solid, P(i, r0), P(i + 1, r0), P(i + 1, r1), P(i, r1), rgb([0xe0a63a, 0x3f7fc0][Math.floor(i / 2) % 2], 1 - j * .03)); } }

  // ---- tussocks and saltbush below the front lawn (the lawn, and the dry grass round the back, are laid with the courts: inverloch-tennis.mjs)
  for (let i = 0; i < 190; i++) { const u = -44 + rnd() * 158, v = (u < 0 ? -1 : -13) - rnd() * (u < 0 ? 9 : 10), p = at(u, v); if (m.roadSurfaceAt?.(...p) != null || u > 48 && u < 64 && v > -14) continue; const g = ground(...p), r = .45 + rnd() * .75; K.lump(p[0], g + r * .4, p[1], r, r * .85, r, [0x8b8a4c, 0x6d7c45, 0x9a9158, 0x5b6f3d][Math.floor(rnd() * 4)], .3); }
  // trees round the villas: tea-tree and banksia, never on a lane, a path or a roof
  const TEA = [0x6b8049, 0x5d7240, 0x7a8c4f, 0x586d3d]; let trees = 0; for (let i = 0; i < 700 && trees < 130; i++) { const x = -4155 + rnd() * 330, z = 1185 + rnd() * 235; if (PLACES.some(q => Math.hypot(q.x - x, q.z - z) < (q.kind === "big" ? 14 : 8.5)) || !PLACES.some(q => Math.hypot(q.x - x, q.z - z) < 24) || inside(K.grow(PLAY, 3), x, z) || Math.hypot(x - PILLOW[0], z - PILLOW[1]) < 8) continue; if ([[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => m.roadSurfaceAt?.(x + a, z + b) != null)) continue;
    const g = ground(x, z), h = 3 + rnd() * 2.6; for (const s of [-.35, .3]) beam([x, g - .2, z], [x + s * h * .5, g + h * .7, z + (rnd() - .5) * h * .4], .09, 0x5e5348); K.lump(x, g + h * .82, z, h * .46, h * .3, h * .42, TEA[Math.floor(rnd() * 4)]); K.lump(x + h * .26, g + h * .66, z - h * .16, h * .3, h * .2, h * .28, TEA[Math.floor(rnd() * 4)]); grid?.plant(x, z, .22, (a, b) => [a, b]); trees++; }

  // the planted bed below the rooms at the north end (its bark is laid with the courts): tussocks and saltbush between their decks and the path
  for (const { ring } of [WINGS[4], WINGS[5]]) { const [a, b] = ring, c = mid(ring), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = Math.sign((a[0] - c[0]) * -t[1] + (a[1] - c[1]) * t[0]), n = [-t[1] * s, t[0] * s], p = (d, o) => [a[0] + t[0] * d + n[0] * o, a[1] + t[1] * d + n[1] * o];
    for (let i = 0; i < 46; i++) { const d = l * rnd(), o = 2.9 + rnd() * 9; let way = false; for (let k = 2; k < o + 1.1; k += .4) way ||= m.roadSurfaceAt?.(...p(d, k)) != null; if (way) continue; const [x, z] = p(d, o), r = .32 + rnd() * .42; K.lump(x, ground(x, z) + r * .38, z, r, r * .9, r, [0x8b8a4c, 0x6d7c45, 0x9a9158, 0x5b6f3d][Math.floor(rnd() * 4)], .3); } }

  // ---- its name, at the way in off the road and over the front doors, in plain letters
  const sign = K.sheet(), rows = [{ text: "RACV INVERLOCH RESORT", back: "#45484c", ink: "#f4f1e8" }]; { const p = [-3602.6, 1474.6], f = [.72, -.69], g = ground(...p); box(p, f, 5.4, 1.5, .5, g - .4, STONE); box([p[0], p[1]], f, 4.8, .62, .56, g + .3, BAND); K.plate(sign, 0, 1, p, f, 4.6, .56, g + .33, .3); grid?.polygon(Object.assign([[-2.7, -.3], [2.7, -.3], [2.7, .3], [-2.7, .3]].map(([a, b]) => [p[0] + f[0] * a - f[1] * b, p[1] + f[1] * a + f[0] * b]), { fence: true })); }
  const tris = K.finish([K.part(sign, { map: K.words(rows), roughness: .8 })]), park = sites.installSites(THREE, m, { grid, small }); return { triangles: tris + park.triangles, trees };
}
