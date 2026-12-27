// Bolding Place, the lane beside Inverloch's Recreation Reserve, and the power line that comes down Sandy Mount Avenue to feed it: seven timber poles and their wires, two no stopping signs, the RSL Hall's
// finger sign, and the corner across from the Men's Shed, with its ramps, a round pit, a paling fence and the agapanthus. From Rod's 47 photos of the reserve (27 December 2026: "Inverloch Recreation
// Reserve, Mens Shed & Toilets"), 2 to 7, 12, 15 to 17, 43 and 44, none of them in here. The town had no poles on the avenue north of the lane, and none in the lane.
//
// Where the poles stand is off the state's aerial photo, from where their shadows start; how high they are is off the photos. The avenue's line goes on south from here as the town's own.
// Guesses: the third and fourth poles on the avenue's far side, which trees hide the feet of; the back of the finger sign; and where the drive goes, as the town's house there isn't the real one.
// Left out: what somebody's drawn on one of the signs, the switches and cable boxes on the poles, and the light their lamps would give at night.
import { four, inside, line } from "./inverloch-kit.mjs?v=12";

// ---- the lane's own measure: metres along its middle from the avenue, and out from it (more than 0 is the south side). Its asphalt ends 1.6 m out each side
export const LANE = line([-416.2, -479.6], [-299.8, -463.2]), at = (u, o) => LANE.at(u, o);
const ring = r => r.map(p => at(...p));

// ---- the poles. Down the avenue: where each stands, and how high. `fork`: the wires at its top sit up on the ends of the arm. The last is on the reserve's side, and the lane's wires start from it
export const AVENUE = [{ p: [-404.4, -628.7], h: 12 }, { p: [-411, -585], h: 11.6 }, { p: [-416, -550.8], h: 11.4 }, { p: [-417.5, -532], h: 11.2 }, { p: [-409.2, -487], h: 11.2, fork: true }];
// (the first of the town's own, further south, and how far over the land its wires are)
export const NEXT = { p: [-414, -451.35], over: 8.68 };
// and up the lane: the one by the shed leans a bit
export const UP = [{ p: [-395.4, -479.4], h: 8.6, arm: 8, wide: 2.3, lean: [-.2, -.18] }, { p: [-351.5, -474.9], h: 9.3, arm: 8.85, wide: 2.9, lean: [0, 0] }];
// ---- the signs: where, how high the top is, and which. They look at you as you come up the lane from the avenue
export const SIGNS = [{ p: [-396.8, -479.2], top: 2.5, pic: "stopOn" }, { p: [-372.6, -477.3], top: 3.05, pic: "stopBoth" }];
// ---- further up, in the lane's measure: the white posts along the reserve's side, with a red reflector for whoever's coming from the avenue and a white one for whoever's coming back; and the dry edge of the grass
export const GUIDES = [[70.2, -1.95], [100.8, -2.1], [109.8, -1.95], [121.8, -1.95]], DRY = [11, 117];
// ---- the corner, in the lane's measure: a ramp each side (its edge at the lane, its foot, how high the asphalt is there, and the white pad on it), the path from the south one to the drive, the drive, the
// pit, and the fence
export const RAMPS = [{ edge: [[6.15, 1.55], [9.6, 1.55]], foot: [[8.6, 2.95], [7.15, 2.95]], h: .115, pad: [7.25, 8.5, 1.98, 2.34] }, { edge: [[8.5, -1.54], [5.9, -1.54]], foot: [[6.03, -2.68], [7.63, -2.68]], h: .02, pad: [6.2, 7.45, -2.36, -2] }];
export const PATH = [[7.15, 2.95], [8.6, 2.95], [8.6, 7.24], [7.15, 7.22]];
export const DRIVE = [[5.6, 7.2], [15.3, 7.3], [15.3, 9.85], [8.7, 9.85], [5.25, 9.9]], PIT = [9.5, 4.25], FENCE = [[10.05, 5.8], [36.8, 6.3]], AGAPANTHUS = [[10.2, 6.45, .85, .95], [11.65, 6.7, .7, .82]];

export const gone = () => false;
const posts = [...AVENUE, ...UP].map(q => [...q.p, .45]).concat(SIGNS.map(s => [...s.p, .35]), GUIDES.map(p => [...at(...p), .35])), beds = [ring([[9.6, 5.5], [37, 6], [37, 6.6], [12.4, 7.3], [9.6, 7.3]])];
export const noPeople = (x, z) => posts.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || beds.some(r => inside(r, x, z));

// ---- the signs' pictures. The no stopping ones: a black S struck out, and a red arrow the way it goes on
const stop = ends => [.3, .61, 100, (g, w, h, { box, text }) => { const x = w / 2, y = h * .265, r = w * .3, Y = h * .845, RED = "#c4222e"; box("#eceeed", 0, 0, w, h); text("S", x, y + r * .08, r * 1.9, r * 1.2, "#16181b"); g.strokeStyle = g.fillStyle = RED; g.lineWidth = w * .065; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.stroke(); g.lineWidth = w * .055; g.beginPath(); g.moveTo(x + r * .36, y - r * .92); g.lineTo(x - r * .36, y + r * .92); g.stroke();
  g.beginPath(); g.moveTo(x - w * .28, Y); g.lineTo(x + w * .28, Y); g.stroke(); for (const s of ends) { g.beginPath(); g.moveTo(x + s * w * .4, Y); g.lineTo(x + s * w * .2, Y - w * .1); g.lineTo(x + s * w * .2, Y + w * .1); g.closePath(); g.fill(); } }, false, 1];
const finger = way => [1.12, .2, 92, (g, w, h, { box, text }) => { box("#1c4c9c", 0, 0, w, h); box("#c9d3df", 0, h * .94, w, h * .06); text("R.S.L. HALL", w * (.5 - way * .06), h * .52, h * .74, w * .74, "#f2f5f7"); g.strokeStyle = "#f2f5f7"; g.lineWidth = h * .17; g.lineJoin = "miter"; const x = w / 2 + way * w * .4; g.beginPath(); g.moveTo(x, h * .2); g.lineTo(x + way * h * .3, h * .5); g.lineTo(x, h * .8); g.stroke(); }, false, 1];
// (agapanthus, cut out: a mound of long leaves bent over, and a head of its flowers, a ball of small lilac bells)
const strap = (g, w, h, { rnd }) => { g.lineCap = "round"; for (const [n, set, out, k] of [[70, ["#1d3a14", "#234519", "#2a4d1e"], .5, .9], [90, ["#33601f", "#3d6e27", "#47792e", "#2d571c"], .47, 1], [34, ["#5b8c3a", "#6a9a45"], .42, 1]]) for (let i = 0; i < n; i++) { const s = rnd() * 2 - 1, x = w / 2 + s * w * .16, d = s * w * out * (.45 + rnd() * .55) * .84, t = h * k * (.62 + rnd() * .36) * (1 - Math.abs(s) * .3), e = .25 + rnd() * .5; g.strokeStyle = set[i % set.length]; g.lineWidth = 1.5 + rnd() * 1.1; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + d * .35, h - t * 1.18, x + d, h - t * e); g.stroke(); } };
const bells = (g, w, h, { rnd }) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * w * .42, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * .82, r = w * (.07 + rnd() * .035); g.fillStyle = ["#8f96dc", "#a9aeea", "#7b80cb", "#c0c4f2"][i % 4]; g.beginPath(); g.ellipse(x, y, r * 1.25, r * .62, a, 0, 6.3); g.fill(); } };
export const art = { stopOn: stop([1]), stopBoth: stop([-1, 1]), rsl: finger(1), rslBack: finger(-1), strap: [1.9, 1, 52, strap, true, 1], bells: [.2, .2, 130, bells, true, 1] };

export function build(K) {
  const { ground, small, solid, rgb } = K, OLD = 0x74685b, GREY = 0x8a877f, ARM = 0x5d5348, POT = 0x5e4138, WIRE = 0x2a2c2e, GALV = 0xa4abad;
  // ==== the poles
  // an arm across the top, its middle here, `wide` long, `y` high; and a pot on it for every wire. It says where the wires go
  const arm = ([x, z], s, wide, y, offs, up = 0) => { K.box([x, z], s, wide, .12, .1, y - .06, ARM); return offs.map(o => { const X = x + s[0] * o, Z = z + s[1] * o; if (up) K.beam([X, y + .06, Z], [X, y + up, Z], .05, ARM); const y0 = y + (up || .06); for (const [a, b] of [[s[0], s[1]], [-s[1], s[0]]]) K.quad(solid, [X - a * .045, y0, Z - b * .045], [X + a * .045, y0, Z + b * .045], [X + a * .045, y0 + .2, Z + b * .045], [X - a * .045, y0 + .2, Z - b * .045], rgb(POT)); return [X, y0 + .2, Z]; }); };
  const brace = ([x, z], s, wide, y) => { if (!small) for (const e of [-1, 1]) K.beam([x + s[0] * wide * .3 * e, y - .05, z + s[1] * wide * .3 * e], [x + s[0] * .14 * e, y - .62, z + s[1] * .14 * e], .02, 0x6d6f6e); };
  const wire = (p, q) => { const n = small ? 3 : 5, L = Math.hypot(q[0] - p[0], q[2] - p[2]), sag = L * L * .00042, P = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 4 * sag * t * (1 - t), p[2] + (q[2] - p[2]) * t]; for (let k = 0; k < n; k++) { const a = P(k / n), b = P((k + 1) / n); K.quad(solid, a, b, [b[0], b[1] + .03, b[2]], [a[0], a[1] + .03, a[2]], rgb(WIRE)); } };
  // the avenue's: three wires at the top, four lower down. Each arm is square to the way the line runs past it
  const way = i => { const L = [...AVENUE, NEXT].map(q => q.p), a = L[Math.max(0, i - 1)], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const tall = AVENUE.map(({ p: [x, z], h, fork }, i) => { const g = ground(x, z), s = way(i), y = g + h; K.limb([x, g - .3, z], [x, y, z], .18, .12, OLD); K.post(x, z, .22); const ends = arm([x + s[1] * .16, z - s[0] * .16], s, 2.5, y - .38, [-1.15, 1.15], fork ? .5 : 0), low = arm([x + s[1] * .17, z - s[0] * .17], s, 2.5, y - 1.95, [-1.15, -.5, .5, 1.15]); brace([x + s[1] * .17, z - s[0] * .17], s, 2.5, y - .4); brace([x + s[1] * .17, z - s[0] * .17], s, 2.5, y - 1.97);
    for (const [a, b] of [s, [-s[1], s[0]]]) K.quad(solid, [x - a * .05, y, z - b * .05], [x + a * .05, y, z + b * .05], [x + a * .05, y + .24, z + b * .05], [x - a * .05, y + .24, z - b * .05], rgb(POT)); return { top: [ends[0], [x, y + .24, z], ends[1]], low }; });
  for (let i = 0; i + 1 < tall.length; i++) for (const k of ["top", "low"]) tall[i][k].forEach((p, j) => wire(p, tall[i + 1][k][j]));
  { const s = way(4), [x, z] = NEXT.p, y = ground(x, z) + NEXT.over; tall[4].top.forEach((p, j) => wire(p, [x + s[0] * (j - 1) * .94, y, z + s[1] * (j - 1) * .94])); }
  // the lane's: one arm each, square to it, with four wires, and the arm they start from on the avenue's last one
  { const s = [-LANE.u[1], LANE.u[0]], [x0, z0] = AVENUE[4].p, y0 = ground(x0, z0) + 8.3; let from = arm([x0 + LANE.u[0] * .19, z0 + LANE.u[1] * .19], s, 2.2, y0, [-1, -.4, .4, 1]);
    UP.forEach(({ p: [x, z], h, arm: a, wide, lean: [lx, lz] }, i) => { const g = ground(x, z), t = a / h, c = [x + lx * t - LANE.u[0] * .15, z + lz * t - LANE.u[1] * .15]; K.limb([x, g - .3, z], [x + lx, g + h, z + lz], .17, .12, i ? GREY : OLD); K.post(x, z, .22); const to = arm(c, s, wide, g + a, [-.46, -.18, .18, .46].map(o => o * wide)); brace(c, s, wide, g + a); from.forEach((p, j) => wire(p, to[j])); from = to; });
    // on the far one: a grey box, the pipe down its side, a flood lamp, and the street light out over the lane
    const [x, z] = UP[1].p, g = ground(x, z), U = LANE.u, P = (u, o, y) => [x + U[0] * u + s[0] * o, g + y, z + U[1] * u + s[1] * o]; { const [a, , b] = P(-.06, -.24, 0); K.box([a, b], s, .26, .5, .2, g + 8.1, 0x9aa1a5); } K.beam(P(-.02, .2, .1), P(0, .16, 7.6), .03, 0x9fa9b0); K.limb(P(-.2, -.36, 7.95), P(-.5, -.52, 7.72), .05, .14, 0xc5cbce); K.beam(P(-.15, 1.4, 8.86), P(-.15, 2.1, 8.92), .02, GALV); { const [a, , b] = P(-.15, 2.4, 0); K.box([a, b], s, .66, .11, .24, g + 8.88, 0x6d7375); } }
  // the avenue's last one has a street light too, on a long bent arm out over the road, and the finger sign for the hall
  { const [x, z] = AVENUE[4].p, g = ground(x, z), s = way(4), o = s[0] < 0 ? 1 : -1, P = (d, y) => [x + s[0] * d * o, g + y, z + s[1] * d * o]; K.beam(P(.14, 6.9), P(1.7, 8.55), .03, GALV); K.beam(P(1.7, 8.55), P(2.6, 8.72), .03, GALV); { const [a, , b] = P(2.9, 0); K.box([a, b], s, .66, .12, .26, g + 8.66, 0x6d7375); }
    const A = [x + LANE.u[0] * .2, z + LANE.u[1] * .2], B = [x + LANE.u[0] * 1.32, z + LANE.u[1] * 1.32], F = K.on(A, B, g), G = K.on(B, A, g); F.box(0, F.L, -.012, .012, 2.45, 2.65, 0x9aa7b8); F.pic("rsl", 0, F.L, 2.45, 2.65, .024); G.pic("rslBack", 0, F.L, 2.45, 2.65, .024); for (const y of [2.49, 2.61]) K.beam([x, g + y, z], [A[0] + LANE.u[0] * .1, g + y, A[1] + LANE.u[1] * .1], .012, GALV); }

  // ==== the no stopping signs
  { const u = [.891, .454]; for (const { p: [x, z], top, pic } of SIGNS) { const g = ground(x, z), F = K.on([x - u[0] * .15, z - u[1] * .15], [x + u[0] * .15, z + u[1] * .15], g), [a, b] = F.at(.15, -.05); K.limb([a, g - .2, b], [a, g + top - .03, b], .03, .03, GALV); F.flat(0x9da3a5, 0, .3, top - .61, top, 0); F.pic(pic, 0, .3, top - .61, top, .014); K.post(x, z, .1); } }

  // ==== up the lane: the white posts, and the straw-coloured edge the grass has along the asphalt
  for (const p of GUIDES) { const [x, z] = at(...p), g = ground(x, z), U = LANE.u, F = K.on(at(p[0], p[1] - .055), at(p[0], p[1] + .055), g), G = K.on(at(p[0], p[1] + .055), at(p[0], p[1] - .055), g); K.box([x, z], [-U[1], U[0]], .11, .98, .035, g - .1, 0xe4e6e4); F.flat(0xa3202a, .03, .08, .66, .82, .03); G.flat(0xb9c4c8, .03, .08, .66, .82, .03); K.post(x, z, .08); }
  { const [a, b] = DRY, n = Math.round((b - a) / 5.3), wide = [.42, .6, .36, .52, .3, .56, .46]; for (let i = 0; i < n; i++) K.lay("dry", four(LANE, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, -1.55 - wide[i % 7], -1.5)); }

  // ==== the corner: concrete down to the lane each side, with the white pads you feel with your feet; the path to the drive; the kerb's end each side
  for (const r of [DRIVE, PATH]) K.lay("concrete", ring(r), .012);
  for (const { edge: [a, b], foot: [c, d], h, pad: [u0, u1, o0, o1] } of RAMPS) { K.bank("concrete", at(...a), at(...b), 0, h, [at(...c), at(...d)]); const P = (u, o) => { const [x, z] = at(u, o); return [x, ground(x, z) + .062 + (h - .01) * (o - c[1]) / (a[1] - c[1]), z]; };
    K.quad(solid, P(u0, o1), P(u1, o1), P(u1, o0), P(u0, o0), rgb(0xd9dcdb)); if (!small) for (let i = 1; i < 4; i++) { const u = u0 + (u1 - u0) * i / 4, up = p => [p[0], p[1] + .012, p[2]]; K.quad(solid, up(P(u - .012, o1)), up(P(u + .012, o1)), up(P(u + .012, o0)), up(P(u - .012, o0)), rgb(0x9fa4a3)); } }
  for (const [p, q] of [[[7.16, 5.1], [8.59, 5.1]], [[8.6, 7.27], [8.6, 9.83]], [[12, 7.29], [12, 9.83]]]) K.mark([at(...p), at(...q)], .02, 0x74726b, .026);
  K.edge(ring([[9.65, 1.82], [12.8, 1.82], [13.1, 2.3]]), .16, .14, 0xccc8ba); K.edge(ring([[8.58, -1.82], [10.7, -1.82]]), .16, .08, 0xccc8ba);
  // the pit: a ring of concrete, and rough grey in the middle of it, a hand high out of the grass
  { const [x, z] = at(...PIT), g = ground(x, z), n = small ? 10 : 16, P = (r, i, y) => [x + Math.cos(i / n * 6.2832) * r, g + y, z + Math.sin(i / n * 6.2832) * r]; for (let i = 0; i < n; i++) { K.quad(solid, P(.56, i + 1, -.1), P(.56, i, -.1), P(.56, i, .1), P(.56, i + 1, .1), rgb(0x9a9a96)); K.quad(solid, P(.56, i, .1), P(.4, i, .1), P(.4, i + 1, .1), P(.56, i + 1, .1), rgb(0x8f8f8c)); K.tri(solid, P(.4, i, .085), [x, g + .085, z], P(.4, i + 1, .085), rgb(0x74746f)); } }
  // the paling fence back from the lane, and the agapanthus at its end: long leaves bent over, and the flowers up on their stalks
  K.fence(ring(FENCE), { h: 1.6, kind: "paling", hex: 0x979791, post: 0x7f7e78, step: 2.7 });
  for (const [u, o, r, h] of AGAPANTHUS) { const [x, z] = at(u, o), g = ground(x, z), n = small ? 12 : 26, a0 = K.rnd() * 3, card = (a, d, k, t) => { const c = Math.cos(a) * r * k, s = Math.sin(a) * r * k, X = x + Math.cos(a + 1.571) * d, Z = z + Math.sin(a + 1.571) * d, q = [X - c, Z - s], p = [X + c, Z + s], G = ground(X, Z) - .05; K.pic("strap", [q[0], G, q[1]], [p[0], G, p[1]], [p[0], G + h * t, p[1]], [q[0], G + h * t, q[1]], .92 + K.rnd() * .16); };
    for (let i = 0; i < 3; i++) card(a0 + i * 1.047, 0, 1.12, 1.08); for (let i = 0; i < 4; i++) card(a0 + .5 + i * 1.571, r * .42, .8, .8); K.tussock(x, z, r * 1.15, h, [0x3f6a2c, 0x4d7a33, 0x5b8a3c, 0x355c27], n); const heads = Math.round((small ? 8 : 15) * r / .8);
    for (let i = 0; i < heads; i++) { const a = i * 2.4 + K.rnd() * .5, d = r * (.35 + K.rnd() * .75), y = h * (1.12 + K.rnd() * .34) - d * .22, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, c = Math.cos(a), s = Math.sin(a), e = .08 + K.rnd() * .025; K.tri(solid, [x + c * d * .3 - s * .008, g + h * .4, z + s * d * .3 + c * .008], [x + c * d * .3 + s * .008, g + h * .4, z + s * d * .3 - c * .008], [X, g + y, Z], rgb(0x5a7a45)); for (const t of [a, a + 1.57]) { const p = Math.cos(t) * e, q = Math.sin(t) * e; K.pic("bells", [X - p, g + y - e, Z - q], [X + p, g + y - e, Z + q], [X + p, g + y + e, Z + q], [X - p, g + y + e, Z - q], .9); } }
    K.wallIn(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047) * r * .6, z + Math.sin(i * 1.047) * r * .6])); }
}
