// The public toilets by the jetty and the bit of park they stand in (Rod's photos, 26 December 2026). The town had a two-storey cream box here, bare grass where the scrub is, and nothing on the lawn.
// The real one is a single row of doors under one long roof that lifts towards the park, behind a screen of red-brown boards; round it are paths, three tables, a stone barbecue and thick tea-tree.
//
// The block's sizes were worked out from three of his photos at once (their corners agree within 4 pixels), then brought to the state's aerial photo, which its roof fits within about 20 cm: it's 8.5 m
// long. The paths, tables, barbecue and trees are where they are on that aerial. The land here falls 90 cm along the block and the real one stands on a level slab, so a piece of ground under it is made level
// (SITES in tools/ground/inverloch/court_level.py, with the bowls club's). Not here: the cameras and their signs, the notices on the doors, and what's inside.
import { inside, clear } from "./inverloch-kit.mjs?v=15";
import { bits, patch } from "./inverloch-bits.mjs?v=6";

// u: metres along the front from the car park's end; v: out from the row of doors towards the lawn (less than nothing back through the block)
const A = [292.4, -169.5], U = [-.9593, .2823], N = [-.2823, -.9593];
export const at = (u, v = 0) => [A[0] + U[0] * u + N[0] * v, A[1] + U[1] * u + N[1] * v];
const P = (...q) => q.map(p => at(...p));
// L long, D deep; the screen's posts stand SCREEN out from the doors, and TROUGH is the boxed-in basins that stick out of it. Y: the slab's top (the level ground under it is 8 cm lower)
export const L = 8.53, D = 3.95, SCREEN = 2.05, TROUGH = [3.11, 5.39, 2.56], COLS = [0, 2.13, 4.26, 6.39, 8.53], Y = 5.5;
export const BLOCK = P([0, 0], [L, 0], [L, -D], [0, -D]), SLAB = P([-1.05, 2.62], [9.9, 2.62], [10.15, -3.1], [9.95, -4.3], [-.45, -4.3], [-1, -1.2]);
// the park round it: concrete, off the aerial photo. The path itself is the town's own (roads 670 and 671 in town.json, moved on to the real one by tools/inverloch/rods_trees.py)
export const PADS = {
  table: [[277.25, -172.5], [282.25, -174.15], [283.35, -171.35], [282.45, -168.75], [281.9, -170.75], [278, -170]],
  corner: [[291.35, -172.95], [293.35, -173.85], [294.55, -170.55], [296.3, -167.85], [295.35, -165.2], [294.15, -165.3], [293.7, -166.9]],
  barbecue: [[271.6, -189.35], [273.9, -189.05], [275.5, -183], [276.25, -180.75], [276.6, -176], [271, -174.25], [269, -173.75], [268.4, -176.75], [271.75, -177.75], [273.25, -179], [273.6, -180.75], [272.75, -184.5]],
  west: [[261.2, -193.7], [262.55, -192.95], [262.3, -189.8], [263.5, -186.5], [264.6, -186.75], [265.6, -183.75], [261, -183.5], [260, -188.3]],
};
export const TABLES = [[278.55, -171.55, -.29], [269.75, -175.45, -.29], [262.45, -185.1, -.29]], BARBECUE = [275.35, -177.75, -.33], SEAT = [288.4, -177, -1.13];
// Meeting Place of Wise Men, which Go to had as "a seat by the boat ramp" and only bush stood there (Ash, 30 December 2026: "Fix the list known issues"). It's a plain seat of grey planks on two square posts, on the bare earth
// between the footpath and the scrub, looking across the car park to the water: off a street photo from 2014, the last that shows it, and about 1 m either way. Its middle, and the way it runs
export const WISE = [300.62, -153, [.2128, .9771]];
// where the scrub is, and what has to stay clear of it: the paths, the block, the bowls club and its fence
const WAYS = [[[299.3, -165], [297.4, -167.9], [295.3, -170.9]], [[262, -137.8], [271.4, -138.8], [279.5, -139.6], [291.2, -137.1], [304.4, -137.1]], [[304.4, -137.1], [304.9, -140.5], [300.5, -160.7], [299.3, -165]], [[270.8, -139], [272.4, -148], [271.8, -157], [273.6, -162.5], [277, -168.5]], [[236, -133.5], [262, -137.8]], [[253.6, -185.1], [260.5, -186.7], [265.2, -188.9], [275.2, -190.4]]];
const BOWLS = [[225, -205], [249, -199.5], [258.5, -169], [257.3, -154.2], [225, -146]];
export const SCRUB = [
  patch([[284.75, -161.6], [294, -163.4], [298, -163.6], [300.9, -160], [302, -155], [302.3, -147.5], [302, -142.4], [298.5, -141], [295.5, -139.2], [284, -140], [278.5, -141.5], [275.5, -143], [271.5, -148.5], [272, -157.5], [274.25, -160.5], [276, -164.5], [279.5, -165.8], [283, -164.2]], { clear: WAYS, keep: [BLOCK], seed: 1 }),
  patch([[276.25, -136.5], [279, -138.75], [284, -139], [288.5, -137], [292, -135.5], [290, -134], [285.5, -133.5], [278.5, -134]], { clear: WAYS, off: 1.7, high: [35, 45], seed: 2 }),
  patch([[236, -147.5], [241, -149.5], [255, -153], [260, -154.75], [265, -149.5], [270.5, -145.5], [269.5, -140.5], [264, -138.5], [255, -136.75], [246, -134.5], [236, -134.5]], { clear: WAYS, keep: [BOWLS], seed: 3 }),
  patch([[260, -176], [260, -161], [259.5, -156.5], [265.5, -154], [269, -156], [272, -161.5], [271.5, -165.5], [269, -169], [268.4, -173], [266.5, -176.5], [267, -180.4], [264, -181.5], [260.5, -179]], { clear: WAYS, keep: [BOWLS, PADS.barbecue], seed: 4 }),
  patch([[253, -190.5], [256, -193], [259.6, -194], [259, -190], [259.6, -185], [260.4, -181.5], [257.5, -178], [255.5, -178]], { clear: WAYS, keep: [BOWLS, PADS.west], off: 1.3, seed: 5 }),
  [[273.5, -194.25, 24, 0], [286.75, -193.5, 26, 0], [281.25, -184.5, 30, 0], [285.25, -185.5, 32, 0], [292.5, -185.25, 28, 0], [266.5, -173.5, 95, 1]]].flat();

export const gone = (x, z) => Math.hypot(x - 289.5, z + 167.8) < 1.5;
export const noPeople = (x, z) => inside(SLAB, x, z) || Object.values(PADS).some(r => inside(r, x, z)) || x > 236 && x < 303 && z > -194 && z < -133 && SCRUB.some(t => Math.hypot(t[0] - x, t[1] - z) < 2);
export const clearings = [...clear(P([-1.6, 3.2], [10.6, 3.2], [10.6, -5], [-1.6, -5]), [289.5, -167.8]), ...clear([[277, -174.3], [283.4, -174.3], [283.4, -171.5], [277, -171.5]]), ...clear([[268.4, -179], [276.9, -179], [276.9, -173.6], [268.4, -173.6]]), ...clear([[299.2, -154.6], [300.9, -154.6], [301.5, -151.4], [299.2, -151.4]])];

const ART = {
  // the shower wall: white tiles 20 cm square, a bit green at the foot
  tiles: [2.72, 2.2, 46, (g, w, h, { rnd }) => { g.fillStyle = "#c9c9c1"; g.fillRect(0, 0, w, h); const s = w / 13.6; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const k = 226 + rnd() * 14, low = y / h > .82 ? 14 : y / h > .6 ? 5 : 0; g.fillStyle = `rgb(${k - low},${k - low * .6},${k - 6 - low * 1.6})`; g.fillRect(x + .7, y + .7, s - 1.4, s - 1.4); } }],
  who: [.26, .13, 90, (g, w, h) => { g.fillStyle = "#4a4b4d"; g.fillRect(0, 0, w, h); g.fillStyle = "#eef0f0"; for (const x of [.27, .73]) { g.beginPath(); g.arc(w * x, h * .24, h * .13, 0, 6.3); g.fill(); g.fillRect(w * x - h * .13, h * .4, h * .26, h * .5); } }],
};
export const art = Object.fromEntries(Object.entries(ART).map(([n, a]) => [n, [a[0], a[1], a[2], a[3], false, 1]]));

export function build(K) {
  const { small, ground } = K, B = bits(K), on = (p, q) => K.on(at(...p), at(...q), Y), X = (u, v, h) => { const [x, z] = at(u, v); return [x, Y + h, z]; };
  const CREAM = 0xaca7a1, DOOR = 0x414549, GALV = 0x87939a, RED = 0x472d29, IRON = 0x7f868a, SLOPE = .123, under = v => 2.76 + SLOPE * v;   // (under: the rafters' underside)

  // ==== the ground: the slab, level, its edge down into the grass; the paths and pads
  K.pave(SLAB, Y, 0xb7b4ab); SLAB.forEach((p, i) => { const q = SLAB[(i + 1) % SLAB.length], F = K.on(p, q, Y); F.flat(0xa5a298, 0, F.L, -.5, 0, 0); }); K.floor(SLAB, Y);
  for (const r of Object.values(PADS)) K.lay("concrete", r);

  // ==== the row of doors
  { const F = on([0, 0], [L, 0]), door = (a, b) => ({ at: [a, b, .02, 2.1], d: .05, door: DOOR, frame: GALV, jamb: GALV, knob: false }), all = [[.09, 1.08], [2.22, 3.12], [3.2, 4.16], [4.36, 5.3], [5.4, 6.29], [7.4, 8.43]];
    F.wall("rib", CREAM, [[0, 0], [L, 0], [L, 2.17], [0, 2.17]], all.map(d => door(...d)), { across: true }); for (const [a, b] of all) if (!small || a < 1) F.pic("who", (a + b) / 2 - .13, (a + b) / 2 + .13, 1.45, 1.58, -.035);
    for (const u of COLS) F.box(u - (u ? .04 : 0), u + (u < L ? .04 : 0), -.04, .035, 0, under(0), GALV); F.box(.04, L - .04, .004, .03, 2.13, 2.19, GALV);
    for (let i = 0; i < 4; i++) B.slats(F, COLS[i] + .04, COLS[i + 1] - .04, .006, 2.22, 5); }
  // ---- the ends: iron and a door at the car park's, a wall of white tiles with the showers at the other, both with boards above up to the roof
  const over = (F, s) => { for (let i = 0; i < 5; i++) { const h = 2.24 + i * .108, v = (h + .1 - 2.76) / SLOPE, a = Math.max(.04, s > 0 ? D + v : .04), b = Math.min(D - .04, s > 0 ? D - .04 : -v); if (b - a > .15) F.flat(RED, a, b, h, h + .092, .006, .9 + (i * 7 % 5) * .045); } };
  { const F = on([0, -D], [0, 0]); F.wall("rib", CREAM, [[0, 0], [D, 0], [D, 2.2], [0, 2.2]], [{ at: [.13, 1.03, .02, 2.1], d: .05, door: DOOR, frame: GALV, jamb: GALV, knob: false }], { across: true }); for (const u of [0, 1.06]) F.box(u, u + .08, -.02, .035, 0, under(u - D), GALV); F.box(D - .08, D + .035, -.02, .035, 0, under(0), GALV); F.box(1.14, D - .08, .004, .03, 2.16, 2.22, GALV); over(F, 1); }
  { const F = on([L, 0], [L, -D]); F.wall("plain", 0xcfcfc6, [[0, 0], [D, 0], [D, 2.2], [0, 2.2]], [{ at: [2.93, 3.83, .02, 2.1], d: .05, door: DOOR, frame: GALV, jamb: GALV, knob: false }]); F.pic("tiles", .09, 2.81, .02, 2.2, .012); F.box(-.035, .08, -.02, .035, 0, under(0), GALV); for (const u of [2.82, D - .08]) F.box(u, u + .08, -.02, .035, 0, under(-u), GALV); F.box(.08, 2.82, .014, .03, 2.17, 2.23, GALV); F.pic("who", 3.25, 3.51, 1.45, 1.58, -.035); over(F, -1);
    for (const u of [1, 1.9]) { F.box(u - .03, u + .03, .012, .05, .98, 1.04, 0x8b9092); F.box(u - .025, u + .025, .012, .14, 1.98, 2.03, 0x8b9092); } }
  { const F = on([L, -D], [0, -D]); F.skin("rib", CREAM, [[0, 0], [L, 0], [L, 2.2], [0, 2.2]], [], { across: true }); for (const u of COLS) F.box(Math.max(0, u - .04), Math.min(L, u + .04), .004, .035, 0, under(-D), GALV); }
  K.wallIn(BLOCK);

  // ==== the screen: red-brown boards on five timber posts, wider apart at the foot, and the basins' box sticking out of the middle of it
  { const F = on([0, SCREEN], [L, SCREEN]); for (const [i, u] of COLS.entries()) { const a = i === 4 ? L - .11 : i ? u - .055 : 0; F.box(a, a + .11, -.13, -.02, .08, under(SCREEN) - .01, RED, .95); F.box(a + .025, a + .085, -.105, -.045, 0, .08, GALV); }
    for (let i = 0; i < 4; i++) B.slats(F, i ? COLS[i] : 0, i === 3 ? L : COLS[i + 1], 0, .08, 15, { hex: RED, open: 4 });
    const [a, b, o] = TROUGH, d = o - SCREEN; B.slats(F, a, b, d, .03, 16, { hex: RED }); for (const [p, q] of [[[a, SCREEN + .02], [a, o]], [[b, o], [b, SCREEN + .02]]]) B.slats(on(p, q), 0, d - .02, 0, .03, 16, { hex: RED }); F.flat(RED, a, b, 1.72, 1.8, .012, .8);
    // (the steel basins, inside, with their taps)
    F.box(a + .1, b - .1, -.62, -.16, .78, .9, 0xb4babc); for (const u of [a + .65, b - .65]) { F.box(u - .24, u + .24, -.56, -.2, .9, .912, 0x6d7476); F.box(u - .02, u + .02, -.2, -.17, .9, 1.12, 0x9aa1a4); } F.box(a + .1, a + .16, -.5, -.28, 0, .78, 0x8b9194); F.box(b - .16, b - .1, -.5, -.28, 0, .78, 0x8b9194);
    K.wallIn(P([0, SCREEN - .13], [L, SCREEN - .13], [L, SCREEN + .02], [0, SCREEN + .02])); K.wallIn(P([a, SCREEN - .62], [b, SCREEN - .62], [b, o], [a, o])); }

  // ==== the roof: iron over steel purlins and rafters, three strips of clear sheet letting the light through
  { const f = 2.57, b = -D - .45, top = v => under(v) + .225, T = { t: .03, edge: 0x6f7477, under: 0x74797c, eave: U }, strips = [2.13, 4.26, 6.39].map(u => [u - .36, u + .36]), ends = [-.42, ...strips.flat(), L + .42];
    for (let i = 0; i + 1 < ends.length; i++) { const [p, q] = [ends[i], ends[i + 1]], light = i % 2; K.plate([X(p, f, top(f)), X(p, b, top(b)), X(q, b, top(b)), X(q, f, top(f))], light ? 0xb9c4ca : IRON, { ...T, under: light ? 0xe9f0f3 : T.under, edge: light ? 0xc9d3d8 : T.edge, skip: [...(i ? [0] : []), ...(i + 2 < ends.length ? [2] : [])] }); }
    for (const v of [2.4, 1.35, .3, -.75, -1.8, -2.85, -4.15]) { const a = X(-.44, v, under(v) + .15), c = X(L + .44, v, under(v) + .15); K.beam(a, c, .025, GALV, .95, .04); }
    for (const u of COLS) { const w = u === 0 ? .03 : u === L ? L - .03 : u; K.beam(X(w, f - .06, under(f) + .055), X(w, b + .1, under(b) + .055), .03, GALV, 1, .055); }
    // the light over the walk, one each end
    for (const u of [1.05, 7.45]) { const [x, z] = at(u, 1.1); K.box([x, z], U, 1.1, .07, .14, Y + under(1.1) + .02, 0xd7dad8); } }

  // ==== round it: the orange pad at the way in, three posts and a row of sandstone along the slab's edge, sleepers holding the bank back
  { K.quad(K.solid, X(.22, .78, .012), X(.22, 1.4, .012), X(-.42, 1.4, .012), X(-.42, .78, .012), K.rgb(0xc98a2c, .62));
    for (const [u, v] of [[-1.22, -1.15], [-.98, -2.45], [-.72, -3.75]]) { const [x, z] = at(u, v), g = ground(x, z); K.pole(x, z, g - .2, g + .92, .075, 0x857a6b); K.post(x, z, .1); }
    for (let i = 0; i < 6; i++) { const [x, z] = at(-1.24 + i * .1, -1.45 - i * .46); K.lump(x, ground(x, z) + .02, z, .26, .14, .2, [0x9a6a4a, 0xa67858, 0x8a5c42][i % 3], .2); }
    const S = at(10.25, -3), T = at(12.4, -4.4), Q = at(9.95, -4.5); for (const [p, q, h] of [[S, T, .32], [Q, at(12.2, -5.6), .55]]) { const g = Math.max(ground(...p), ground(...q)); K.low(p, q, g + h, g + h - .06, 0x6f6458, { wide: .1 }); } }
  for (const t of TABLES) B.table(...t); B.seat(...SEAT);
  // the barbecue: dark stone under a steel top with its hotplate
  { const [x, z, t] = BARBECUE, u = B.dir(t), n = [-u[1], u[0]], g = ground(x, z), p = (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b], r = [p(-.95, -.5), p(.95, -.5), p(.95, .5), p(-.95, .5)]; r.forEach((a, i) => { const F = K.on(a, r[(i + 1) % 4], g); F.skin("mixed", 0x57504a, [[0, -.2], [F.L, -.2], [F.L, .74], [0, .74]]); }); K.box([x, z], u, 2.02, .07, 1.12, g + .74, 0xa9b3b9); K.box(p(-.1, 0), u, .62, .015, .5, g + .81, 0x4d5558); K.wallIn(r); }
  // low posts down the edge of the car park's path
  for (const [x, z] of [[296.55, -190.2], [297.3, -184.4], [298.15, -178.8], [299.15, -172.2]]) { const g = ground(x, z); K.pole(x, z, g - .2, g + .8, .07, 0x857a6b); K.post(x, z, .09); }

  // ==== low bushes where the scrub comes down to the paths: along the car park, the way by the rocks, and up behind the block
  const TEA = [0x4b5b36, 0x57693d, 0x3f4f2f], shrub = (x, z, r = 1.25, h = 2.3) => K.bush(x, z, r, h * (.85 + K.rnd() * .35), TEA[Math.floor(K.rnd() * 3)], 3);
  for (let i = 0; i < 9; i++) { const z = -161.2 + i * 2.25, x = 300.5 + (z + 160.7) / 20.2 * 4.4; shrub(x - (i === 3 || i === 4 ? 3.75 : 2.35) - K.rnd() * .5, z); } for (let i = 0; i < 7; i++) shrub(295.6 - i * 3, -140.1 - i * .42 - K.rnd() * .4); for (const [u, v] of [[-.4, -5.9], [2.4, -5.7], [5.1, -5.9], [7.6, -5.7]]) shrub(...at(u, v), 1.3, 2.6); for (const [x, z] of [[266.6, -177.6], [270.4, -172.2], [260.2, -180.6], [258.9, -190.6]]) shrub(x, z, 1.1, 1.9);

  // ==== the Meeting Place of Wise Men: the seat, and the earth worn bare under it
  { const [x, z, u] = WISE, n = [u[1], -u[0]], g = ground(x, z), p = (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b], GREY = 0x8b8984, post = 0x86827a; K.lay("bed", [p(-1.35, .5), p(1.35, .5), p(1.2, -.42), p(-1.2, -.42)]);
    K.box(p(0, .1), u, 1.86, .055, .34, g + .42, GREY, 1.04); K.box(p(0, -.136), u, 1.86, .17, .045, g + .69, GREY); for (const a of [-.63, .63]) { K.box(p(a, -.2), u, .095, 1.02, .095, g - .1, post, .95); K.box(p(a, .1), u, .095, .52, .26, g - .1, post, .85); } K.thing([p(-.95, -.26), p(.95, -.26), p(.95, .28), p(-.95, .28)]); }

  // ==== the two disabled bays at the end of the row by the rocks: yellow lines, and the striped piece between them
  { const HATCH = .16 + .018 - .035, bay = (i, t) => [306.6 + 2.575 * i - .4 * t, -136.1 - .2625 * i - 5.4 * t], YEL = 0xc79a35; for (const i of [0, 1, 2, 3]) K.mark([bay(i + (i === 0 ? .03 : 0), .03), bay(i + (i === 0 ? .03 : 0), .99)], .13, YEL, HATCH + .004); for (const i of [0, 2]) K.mark([bay(i + .06, .02), bay(i + .97, .02)], .13, YEL, HATCH + .004); for (let i = 0; i < 8; i++) K.mark([bay(1.06, .04 + i * .105), bay(1.94, .16 + i * .105)], .16, YEL, HATCH + .004);
    for (const i of [.5, 2.5]) { const p = bay(i, .1), u = [.995, -.1]; for (let k = 0; k < 6; k++) { const a = -.7 + k * .28; K.box([p[0] + u[0] * a, p[1] + u[1] * a], u, .28, .1, .14, ground(...p) + .16, k % 2 ? 0xd9a52c : 0x26282a); } } }

  // ==== the corner of the car park by the steps down to the beach: a seat that looks out over the water, a rail along the rocks, a bin and the solar light
  B.seat(299, -135.75, 0, { l: 3, wood: 0x7a4f45 }); B.solar(303.4, -141.6, 2.2, { box: true }); K.wheelie(303.2, -134.6, 1.2, 0xb3322c, 0x3a4a3d);
  { const R = [[302.4, -133.7], [300.4, -133.85], [297.2, -133.95]], h = [.5, 1]; for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1], ga = ground(...a), gb = ground(...b); for (const y of h) K.beam([a[0], ga + y, a[1]], [b[0], gb + y, b[1]], .024, 0x9ba2a5); } for (const [x, z] of R) { const g = ground(x, z); K.pole(x, z, g - .2, g + 1.02, .028, 0x9ba2a5); } K.wallIn([[297.2, -134], [302.4, -133.75], [302.4, -133.65], [297.2, -133.9]]); }
}
