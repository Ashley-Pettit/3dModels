// Moorooka's animals (Ash, 27 December 2026: "Add anything missing to moorooka prime"; Inverloch has had its own since the 26th). Brisbane's, not the beach's:
//   to be      a white ibis, the bin chicken, by the bins at Luxworth Place, and a brush turkey in the community garden at Koala Park, which digs
//   about      ibises in the parks and by the shops, brush turkeys where there's bush or a garden, koalas up gums in Toohey Forest and an echidna or two under them. In different places
//              each day but the same for everyone in town
// Toohey Forest has koalas and echidnas (Brisbane City Council's page on Toohey Forest Park), and koalas have been seen in Moorooka itself. Ibises and brush turkeys are in most of its suburbs.
//
// How each is drawn, bent, moved and put about town is inverloch-animals.mjs, which this gives its own shapes, numbers and lists. What the two birds can do is the gull's: walk, run,
// take off with Flap, glide and come down. The ibis is slower at all of it. The turkey runs, and flies badly: up to a roof and down again.
//
// For the sticks: as there, nothing here listens, fetches, paints a picture or changes the page, and every mesh is made as the town opens.
import { BE, Body, Shape, SOUNDS, TAU, ABOUT, chance, clamp, dayOf, ease, install as put, mix, moveGull, near, newGull, note, blend, reachTo, rgb, step, through, wash } from "./inverloch-animals.mjs?v=4";
export { BE, ride, other, heard, today, dayOf } from "./inverloch-animals.mjs?v=4";

// ======== what the two birds share ========
// ---- a pair of wings. Each point of one knows where it goes with the wing out and with it folded along the bird's side, and goes part of the way between (A.fold)
//   root     where it joins, x and y        arm     how long its inner and outer halves are
//   line     along it (0 to 1): how far forward its front edge is, and how wide it is there        side     folded: how far back, how high, how far out, and half how deep
const STATIONS = [0, .14, .3, .45, .6, .75, .88, 1], ROUND = [0, .3, .68, 1, .68, .3], THICK = [0, .5, .35, 0, -.35, -.5];
class Wings { constructor(o) { Object.assign(this, o); this.list = STATIONS.flatMap(q => ROUND.map((c, i) => [q, c, THICK[i]])).concat([[0, .5, 0], [1, .5, 0]]); }
  out(s, c, a1, a2, sweep) { const L = through(this.line, s), d = Math.min(s, .45) / .45 * this.arm[0], e = Math.max(0, s - .45) / .55 * this.arm[1]; return [this.root[0] + d * Math.cos(a1) + e * Math.cos(a1 + a2), this.root[1] + d * Math.sin(a1) + e * Math.sin(a1 + a2) + this.thick * Math.sin(Math.PI * Math.min(1, c * 1.3)) * (1 - s * .7), L[0] - sweep * (s < .45 ? s : 1.8 * s) - c * L[1]]; }
  in(s, c) { const L = through(this.side, s), q = c * 2 - 1; return [L[2] * (1 - .42 * c * c) + .002, L[1] + q * L[3], L[0] - .02 * c]; }
  // both of them on to a shape. col(s, c, top): its colour, so far along, so far back, and which side
  on(S, col) { S.wings = []; for (const s of [1, -1]) { const from = S.n; S.loft(STATIONS.map(q => ({ pts: ROUND.map((c, i) => { const p = this.out(q, c, .1, -.1, 0); return [s * p[0], p[1] + THICK[i] * this.thick * (1 - q * .7), p[2]]; }), col: ROUND.map((c, i) => col(q, c, i < 4)), bone: [0] }))); S.wings.push([from, s]); } S.kit = this; } }
// (put on after the bones, as they hang off the first of them)
const wings = b => { const A = b.state, { P, R, at, bones } = b, K = b.shape.kit, Q = R[0], q = bones[0], t = at[0]; for (const [from, s] of b.shape.wings) K.list.forEach(([u, c, th], i) => { const o = K.out(u, c, A.a1, A.a2, A.sweep || 0), f = K.in(u, c), k = A.fold, up = th * K.thick * (1 - u * .7);
    const X = s * mix(o[0], f[0] + th * .010, k) - q[1], Y = mix(o[1] + up, f[1], k) - q[2], Z = mix(o[2], f[2], k) - q[3], j = (from + i) * 3; P[j] = t[0] + Q[0] * X + Q[1] * Y + Q[2] * Z; P[j + 1] = t[1] + Q[3] * X + Q[4] * Y + Q[5] * Z; P[j + 2] = t[2] + Q[6] * X + Q[7] * Y + Q[8] * Z; }); };
const beating = (A, up, down) => { const w = Math.sin(A.beat), f = A.flap; A.a1 = mix(.13 + .02 * Math.sin(A.t * 1.7), .18 + up * w, f); A.a2 = mix(-.22, -.20 - down * Math.cos(A.beat), f); A.sweep = mix(.02, 0, f) + (A.tuck || 0) * .08; return w; };

// ---- a pair of legs, each a thigh and a shin with its heel (the joint you see) bent back. B: the bones; hip and heel: the numbers of one side's, the other's two after
//   foot(side): where that foot is, [how far forward, how high], or null: trailing out behind
const legs = (b, B, first, foot, trail = 1.5) => { for (const L of [0, 1]) { const i = first + L * 2, hip = b.turn(i, 0), at = foot(L); if (!at) { b.turn(i, trail); b.turn(i + 1, trail + .12); continue; }
    const len = (p, q) => Math.hypot(q[2] - p[2], q[3] - p[3]), way = (p, q) => Math.atan2(q[3] - p[3], q[2] - p[2]), F = [0, 0, .012, B[i + 1][3] + (B[i][3] - B[i + 1][3])]; const [a1, a2] = reachTo(hip[1], hip[2], at[1] + .012, at[0], len(B[i], B[i + 1]), len(B[i + 1], F), -1); b.turn(i, a1 - way(B[i], B[i + 1])); b.turn(i + 1, a2 - way(B[i + 1], F)); } };
// a step: on the ground and going back under it for half of it, up and forward for the other half
const pace = (A, L, far, high) => { const q = ((A.step / TAU + L * .5) % 1 + 1) % 1, k = q < .5 ? q * 2 : q * 2 - 1, w = A.stride; return q < .5 ? [mix(far, -far, k) * w, 0] : [mix(-far, far, ease(k)) * w, Math.sin(k * Math.PI) * high * w]; };
const LEG = (S, s, bone, [hip, heel, foot], thick, down, skin, toe, fine) => { const n = fine ? 6 : 5; S.tube([[s * hip[0], hip[1] + .03, hip[2], thick * .9, thick * 1.1, down, [0, bone, .5]], [s * hip[0], hip[1] - .02, hip[2] - .003, thick, thick * 1.1, down, [bone]], [s * mix(hip[0], heel[0], .55), mix(hip[1], heel[1], .55), mix(hip[2], heel[2], .55), thick * .5, thick * .5, down, [bone]], [s * heel[0], heel[1] + .012, heel[2], .008, .008, skin, [bone]], [s * heel[0], heel[1] - .004, heel[2], .006, .006, skin, [bone]]], n);
  S.tube([[s * heel[0], heel[1] + .008, heel[2], .007, .007, skin, [bone + 1]], [s * mix(heel[0], foot[0], .5), mix(heel[1], foot[1], .5), mix(heel[2], foot[2], .5), .0055, .0055, skin, [bone + 1]], [s * foot[0], foot[1] - .003, foot[2], .0065, .0065, skin, [bone + 1]]], n - 1);
  // its toes, three in front and one behind: each three sides to a point
  for (const [a, l] of [[0, 1], [.55, .85], [-.55, .85], [Math.PI, .5]]) { const x = s * foot[0], z = foot[2], c = Math.cos(a) * .0085, d = Math.sin(a) * .0085, q = S.n; S.dot([x + c, .001, z - d], skin, [bone + 1]); S.dot([x, .015, z], skin, [bone + 1]); S.dot([x - c, .001, z + d], skin, [bone + 1]); S.dot([x + Math.sin(a) * toe * l, .002, z + Math.cos(a) * toe * l], skin, [bone + 1]); S.I.push(q, q + 3, q + 1, q + 1, q + 3, q + 2); } };

// ======== the ibis: an Australian white ibis, 68 cm from its bill to its tail and 1.15 m across its wings. Its feet on y = 0, looking along +z ========
const IB = { white: rgb(0xf1eee6), soft: rgb(0xd9d5ca), black: rgb(0x141414), skin: rgb(0x23201f), bill: rgb(0x2b2726), pink: rgb(0x7d5551), leg: rgb(0x4b3230), eye: rgb(0x6a4327), shine: rgb(0xe9e6df) };
const IBIS_BONES = [[-1, 0, .33, 0], [0, 0, .385, .14], [1, 0, .495, .205], [2, 0, .600, .215], [0, .038, .285, 0], [4, .042, .150, -.032], [0, -.038, .285, 0], [6, -.042, .150, -.032], [0, 0, .350, -.13]];
const IBIS_WINGS = new Wings({ root: [.050, .372], thick: .016, arm: [.245, .290], line: [[0, .120, .165], [.45, .150, .170], [.75, .105, .135], [1, -.010, .030]], side: [[0, .125, .375, .050, .040], [.3, .045, .372, .084, .076], [.6, -.075, .358, .078, .070], [.82, -.175, .345, .044, .042], [1, -.262, .330, .016, .014]] });
export function ibis(fine = true) { const S = new Shape(), K = IB, n = fine ? 11 : 8, coat = u => u < -.2 ? blend(K.white, K.soft, step(.2, .9, -u)) : K.white;
  S.tube([[0, .334, -.246, .012, .006, K.white, [8]], [0, .338, -.205, .036, .022, K.white, [8]], [0, .342, -.14, .058, .052, coat, [8, 0, .5]], [0, .346, -.065, .080, .080, coat, [0], .096], [0, .352, .015, .087, .092, coat, [0], .108], [0, .364, .085, .074, .080, coat, [0], .096], [0, .386, .142, .050, .056, K.white, [0, 1, .4]], [0, .420, .178, .031, .034, K.white, [1]], [0, .456, .196, .0225, .025, K.white, [1]], [0, .472, .201, .020, .022, K.pink, [1]],
    [0, .510, .206, .0180, .0195, K.skin, [1, 2, .5]], [0, .560, .206, .0170, .0185, K.skin, [2]], [0, .597, .212, .0185, .020, K.skin, [2, 3, .5]], [0, .612, .222, .012, .012, K.skin, [3]]], n);
  // its head's bare and black, and the bill as long as its neck
  S.ball([0, .617, .232], [.0235, .0255, .034], K.skin, [3], n, fine ? 6 : 4); S.tube([[0, .617, .250, .0125, .0140, K.bill, [3]], [0, .612, .285, .0105, .0115, K.bill, [3]], [0, .598, .322, .0088, .0095, K.bill, [3]], [0, .574, .358, .0075, .0080, K.bill, [3]], [0, .543, .388, .0062, .0065, K.bill, [3]], [0, .508, .408, .0045, .0048, K.bill, [3]], [0, .498, .412, .0015, .0015, K.bill, [3]]], fine ? 6 : 4);
  for (const s of [1, -1]) { S.ball([s * .0205, .6225, .2435], [.0050, .0062, .0062], K.eye, [3], 6, 3); if (fine) S.ball([s * .0245, .6245, .2460], [.0014, .0018, .0018], K.shine, [3], 4, 2); LEG(S, s, s > 0 ? 4 : 6, [[.038, .285, 0], [.042, .150, -.032], [.042, .012, 0]], .027, K.white, K.leg, .068, fine); }
  // the black plumes over its tail, which are really the ends of its wings' inside feathers
  S.tube([[0, .398, -.085, .012, .004, K.black, [8]], [0, .398, -.12, .030, .010, K.black, [8]], [0, .386, -.17, .041, .013, K.black, [8]], [0, .362, -.225, .035, .011, K.black, [8]], [0, .330, -.272, .016, .006, K.black, [8]], [0, .318, -.284, .004, .002, K.black, [8]]], 8);
  IBIS_WINGS.on(S, (s, c, top) => blend(top || s > .5 ? K.white : K.soft, K.black, Math.max(step(.86, .98, s), c === 1 && s > .5 ? .9 : 0))); return S; }
export function poseIbis(b, A) { const air = 1 - A.fold, peck = A.peck || 0, cry = A.cry || 0, on = 1 - air, w = beating(A, .62, .42), bob = A.stride * Math.sin(A.step * 2) * .010, sit = A.sit || 0;
  b.put(0, .33 - .014 * A.flap * w - sit * .16 - peck * .02 - Math.abs(Math.sin(A.step)) * .008 * A.stride, 0); b.turn(0, (peck * .45 - cry * .10) * on + air * .04, 0, A.stride * Math.sin(A.step) * .035);
  // its neck: an S as it stands, down and forward to feel about in the grass, straight out in front as it flies
  b.turn(1, (peck * 1.30 - cry * .30) * on + air * .92, (A.look || 0) * .3); b.turn(2, (peck * 1.90 - cry * .10) * on + air * 1.32, (A.look || 0) * .6); const h = b.turn(3, (peck * 1.10 - cry * .45) * on + air * -.06, A.look || 0, A.tilt || 0); h[2] += bob; b.turn(8, peck * .30 * on + air * -.05 + cry * .08);
  legs(b, IBIS_BONES, 4, L => A.legs > .5 ? null : sit > .5 ? [.02, .10] : pace(A, L, .115, .055), 1.62); b.state = A; b.extra = wings; }
const IBIS = { walk: 1.5, run: 4.2, fly: 13.2, fast: 19, slow: 8.5, up: 140, dive: 24, sink: 1.35, beat: 17, pace: [4, 3.4] };
export const newIbis = (...at) => Object.assign(newGull(...at), { w: IBIS });

// ======== the brush turkey, 68 cm from its bill to the end of its tail. Black, its head and neck bare and red, a yellow collar, and its tail up on edge like a fan ========
const TU = { black: rgb(0x1d1b1b), brown: rgb(0x332c29), grey: rgb(0x5d5751), red: rgb(0xc4352b), dark: rgb(0x8d2620), yellow: rgb(0xf0b81c), deep: rgb(0xc98f12), bill: rgb(0x2c2928), eye: rgb(0xd8c9a0), leg: rgb(0x77634a) };
const TURKEY_BONES = [[-1, 0, .335, 0], [0, 0, .385, .150], [1, 0, .500, .222], [0, .050, .270, 0], [3, .056, .138, -.046], [0, -.050, .270, 0], [5, -.056, .138, -.046], [0, 0, .375, -.175]];
const TURKEY_WINGS = new Wings({ root: [.060, .372], thick: .018, arm: [.165, .205], line: [[0, .110, .190], [.45, .135, .205], [.75, .090, .180], [1, -.005, .085]], side: [[0, .115, .372, .062, .045], [.3, .040, .368, .104, .085], [.6, -.065, .355, .100, .080], [.82, -.150, .350, .064, .050], [1, -.215, .345, .030, .020]] });
export function turkey(fine = true) { const S = new Shape(), K = TU, n = fine ? 11 : 8, coat = u => u > 0 ? K.black : blend(K.black, K.grey, step(.15, .9, -u)), red = u => u > .4 ? K.dark : K.red;
  S.tube([[0, .368, -.222, .018, .022, K.black, [0]], [0, .366, -.195, .044, .050, K.black, [0]], [0, .356, -.125, .080, .084, coat, [0], .088], [0, .345, -.035, .106, .104, coat, [0], .114], [0, .345, .045, .106, .102, coat, [0], .112], [0, .362, .115, .082, .082, coat, [0, 1, .15], .092], [0, .394, .165, .054, .056, K.black, [0, 1, .6]], [0, .425, .190, .036, .038, K.brown, [1]],
    [0, .452, .203, .026, .028, red, [1]], [0, .500, .221, .0205, .0225, red, [1, 2, .5]], [0, .545, .235, .0190, .0210, red, [2]], [0, .566, .244, .012, .012, K.red, [2]]], n);
  S.ball([0, .572, .252], [.0255, .0270, .0350], red, [2], n, fine ? 6 : 4); S.ball([0, .5905, .2440], [.0185, .0125, .0290], K.black, [2], 7, 4); S.tube([[0, .567, .272, .0135, .0135, K.bill, [2]], [0, .562, .296, .0100, .0100, K.bill, [2]], [0, .553, .314, .0050, .0060, K.bill, [2]], [0, .547, .320, .0015, .0020, K.bill, [2]]], 6);
  // its collar, and the wattle that swings under it
  S.ball([0, .428, .193], [.0470, .0215, .0440], u => u > 0 ? K.yellow : K.deep, [1], n - 2, fine ? 5 : 4); S.ball([0, .399, .2255], [.0205, .0290, .0150], K.yellow, [1], fine ? 7 : 5, fine ? 5 : 3);
  for (const s of [1, -1]) { S.ball([s * .0225, .5775, .2620], [.0050, .0065, .0065], K.eye, [2], 6, 3); if (fine) S.ball([s * .0260, .5775, .2632], [.0026, .0036, .0036], K.bill, [2], 5, 3); LEG(S, s, s > 0 ? 3 : 5, [[.050, .270, 0], [.056, .138, -.046], [.056, .012, 0]], .040, K.black, K.leg, .085, fine); }
  S.fin([[[0, .418, -.150], [0, .345, -.195], .055], [[0, .492, -.215], [0, .350, -.290], .040], [[0, .560, -.275], [0, .362, -.385], .028], [[0, .598, -.330], [0, .392, -.452], .018], [[0, .588, -.372], [0, .436, -.470], .006]], [1, 0, 0], t => [blend(K.black, K.brown, t), blend(K.black, K.brown, t)], [7]);
  TURKEY_WINGS.on(S, (s, c, top) => top ? blend(K.black, K.brown, c * .8) : K.brown); return S; }
//   A.dig  0 to 1: its head down and one foot raking the ground out behind it, two goes with each      A.rake  where in a rake it is
export function poseTurkey(b, A) { const air = 1 - A.fold, on = 1 - air, dig = (A.dig || 0) * on, peck = (A.peck || 0) * (1 - dig), cry = A.cry || 0, run = clamp((A.v - 2.2) / 4, 0, 1) * on, w = beating(A, .80, .50), bob = A.stride * Math.sin(A.step * 2) * .012, sit = A.sit || 0, k = (A.rake || 0) / TAU, side = Math.floor(k / 2) % 2, q = k % 1;
  b.put(0, .335 - .016 * A.flap * w - sit * .15 - peck * .02 - dig * .022 - Math.abs(Math.sin(A.step)) * .010 * A.stride, 0); b.turn(0, (peck * .42 + dig * .20 + run * .10 - cry * .14) * on + air * -.10, 0, A.stride * Math.sin(A.step) * .05 + dig * (side ? .10 : -.10));
  b.turn(1, (peck * 1.15 + dig * .75 + run * .55 - cry * .25) * on + air * .55, (A.look || 0) * .35 * (1 - dig)); const h = b.turn(2, (peck * 1.55 + dig * .55 + run * .35 - cry * .45) * on + air * .35, (A.look || 0) * (1 - dig * .7), A.tilt || 0); h[2] += bob; b.turn(7, (-peck * .20 - dig * .15 + run * .30) * on + air * .55 + cry * -.12 + Math.sin(A.step) * .03 * A.stride);
  const rake = L => L !== side ? [.035, 0] : q < .45 ? [mix(.150, -.190, ease(q / .45)), .004] : [mix(-.190, .150, ease((q - .45) / .55)), Math.sin((q - .45) / .55 * Math.PI) * .075];
  legs(b, TURKEY_BONES, 3, L => A.legs > .5 ? null : sit > .5 ? [.02, .10] : dig > .4 ? rake(L) : pace(A, L, .135, .070), 1.15); b.state = A; b.extra = wings; }
const TURKEY = { walk: 1.4, run: 7.6, fly: 10, fast: 12.5, slow: 7, up: 11, dive: 16, sink: 3.1, beat: 30, pace: [4.5, 3.2] };
export const newTurkey = (...at) => Object.assign(newGull(...at), { w: TURKEY, dig: 0, rake: 0 });
// the gull's way of getting about, with digging for Dive while it's on the ground (it digs by itself when it's left alone, too). It stands still to dig
export function moveTurkey(A, I, W0, dt) { const W = { ...W0, floor: (x, z) => W0.floor(x, z) + heap(x, z) }, on = A.s === "ground", asked = on && !!I.dive, idle = on && !asked && I.way == null && A.rest > 1.2 && !A.wet && chance(Math.floor(A.t / 3.3) * 1.9 + (A.seed || 0) * 17) < .55; const did = moveGull(A, asked ? { ...I, way: null, push: 0, dive: false } : on ? { ...I, dive: false } : I, W, dt);
  A.dig = near(A.dig, (asked || idle) && A.v < .5 ? 1 : 0, dt, 9); if (A.dig > .4) { const was = (A.rake / TAU + .8) % 1; A.rake += dt * 13; if ((A.rake / TAU + .8) % 1 < was) did.push("dig"); } else A.rake = 0; return did; }

// ---- its mound: a heap of leaf litter 2.8 m across, in the community garden (the males build them, August to December, and the eggs hatch in the warmth of it). [x, z, how far out, how high]
export const MOUND = [249.3, -454.7, 1.4, .58];
export const heap = (x, z) => { const d = Math.hypot(x - MOUND[0], z - MOUND[1]) / MOUND[2]; return d < 1 ? MOUND[3] * Math.pow(1 - d * d, 1.3) : 0; };
// as triangles, on whatever ground's there. Its edge goes 12 cm into it
export function mound(ground) { const P = [], C = [], cols = [0x4d3a28, 0x5e4630, 0x6f5638, 0x443223, 0x7a6241].map(rgb), [X, Z, R] = MOUND, N = 14, at = [0, .30, .58, .82, 1.02], base = ground(X, Z), dots = at.map((q, r) => Array.from({ length: N }, (_, k) => { const a = (k + (r % 2) * .5) / N * TAU, d = R * q * (r ? 1 + (chance(r * 17 + k) - .5) * .10 : 1), x = X + Math.sin(a) * d, z = Z + Math.cos(a) * d; return [x - X, ground(x, z) - base + (r === 4 ? -.12 : heap(x, z) + (chance(r * 31 + k * 3) - .5) * .05), z - Z]; }));
  const tri = (a, b, c, col) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(...col); };
  for (let r = 0; r + 1 < at.length; r++) for (let k = 0; k < N; k++) { const j = (k + 1) % N, o = r % 2, a = dots[r][k], b = dots[r][j], c = dots[r + 1][o ? j : k], d = dots[r + 1][o ? k : (k + N - 1) % N], col = cols[Math.floor(chance(r * 53 + k * 7) * 5)]; if (r) tri(a, c, b, col); tri(a, d, c, cols[Math.floor(chance(r * 71 + k * 11) * 5)]); }
  // fallen leaves on it, a few of them still green, each lying 1.5 cm off
  for (let i = 0; i < 46; i++) { const a = chance(i * 5.1) * TAU, d = R * .92 * Math.sqrt(chance(i * 9.7)), x = X + Math.sin(a) * d, z = Z + Math.cos(a) * d, t = chance(i * 3.3) * TAU, l = .05 + .05 * chance(i * 2.9), put = (u, v) => { const px = x + Math.sin(t) * u + Math.cos(t) * v, pz = z + Math.cos(t) * u - Math.sin(t) * v; return [px - X, ground(px, pz) - base + heap(px, pz) + .045, pz - Z]; }; tri(put(-l, 0), put(0, l * .42), put(l, 0), rgb([0xa9823f, 0x8f5f2e, 0x6f7a35, 0xb59a55][i % 4])); }
  return { positions: Float32Array.from(P), colors: Float32Array.from(C), color: [1, 1, 1], roughness: .98, flatShading: true, doubleSide: true, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, X, base, Z, 1] }; }

// ---- what it kicks up: clods and bits of leaf. One small mesh, there only while there's any of it in the air
export class Dirt { constructor(n = 34) { this.D = Array.from({ length: n }, () => ({ t: 9, life: 1 })); this.next = 0; const I = [], C = new Float32Array(n * 12), cols = [0x4a3524, 0x5b4330, 0x6d5337, 0x7d6a3e, 0x3c2c20].map(rgb); for (let i = 0; i < n; i++) { const a = i * 4, c = cols[i % cols.length]; I.push(a, a + 1, a + 2, a, a + 2, a + 3, a, a + 3, a + 1, a + 1, a + 3, a + 2); for (let k = 0; k < 4; k++) C.set(c, i * 12 + k * 3); }
    this.P = new Float32Array(n * 12); this.N = new Float32Array(n * 12); for (let i = 1; i < this.N.length; i += 3) this.N[i] = 1; this.body = { shape: { C }, P: this.P, N: this.N, I, mesh: null }; this.quiet = true; }
  part() { return Body.prototype.part.call(this.body, 6, false); }
  // a footful, out behind it and up
  throw(A, size) { const L = Math.floor(A.rake / TAU / 2) % 2 ? -1 : 1, S = Math.sin(A.h), C = Math.cos(A.h), x = A.x + C * L * .056 * size, z = A.z - S * L * .056 * size; for (let i = 0; i < 11; i++) { const d = this.D[this.next = (this.next + 1) % this.D.length], v = 1.2 + Math.random() * 1.9, a = A.h + Math.PI + (Math.random() - .5) * .9; Object.assign(d, { x: x + (Math.random() - .5) * .10, y: A.y + .03, z: z + (Math.random() - .5) * .10, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: 1.0 + Math.random() * 1.7, t: 0, life: .55 + Math.random() * .5, size: .013 + Math.random() * .024, spin: Math.random() * TAU }); } }
  step(A, dt) { const { P } = this; let busy = false, j = 0; for (const d of this.D) { d.t += dt; const live = d.t < d.life && !(d.vy < 0 && d.y < A.y + .005); if (!live) { d.t = 9; for (let k = 0; k < 12; k++) P[j++] = 0; continue; } busy = true; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const s = d.size, x = d.x - A.x, y = d.y - A.y, z = d.z - A.z, c = Math.cos(d.spin + d.t * 14) * s, e = Math.sin(d.spin + d.t * 14) * s;
      P[j++] = x; P[j++] = y + s; P[j++] = z; P[j++] = x + c * 1.3; P[j++] = y - e * .5; P[j++] = z + e; P[j++] = x - e; P[j++] = y - s * .4; P[j++] = z + c * 1.2; P[j++] = x - c; P[j++] = y + e * .4; P[j++] = z - s; }
    if (this.body.mesh && (busy || !this.quiet)) this.body.mesh.geometry.attributes.position.needsUpdate = true; this.quiet = !busy; return busy; } }

// ======== an echidna, 42 cm from its beak to its back end ========
const EC = { fur: rgb(0x3f3128), low: rgb(0x55443a), spine: rgb(0xd8c594), tip: rgb(0x2a201a), beak: rgb(0x4d4541), nose: rgb(0x1d1a19), claw: rgb(0x8d8272) };
const ECHIDNA_BONES = [[-1, 0, .095, 0], [0, 0, .085, .135], [0, .078, .060, .095], [0, -.078, .060, .095], [0, .080, .060, -.100], [0, -.080, .060, -.100]];
export function echidna() { const S = new Shape(), K = EC, fur = u => u < -.1 ? blend(K.fur, K.low, step(.1, .8, -u)) : K.fur, back = [[-.205, .078, .020, .022], [-.180, .084, .070, .060], [-.100, .094, .112, .092], [0, .098, .122, .102], [.090, .094, .104, .088], [.145, .086, .072, .060]];
  S.tube(back.map(([z, y, rs, ru], i) => [0, y, z, rs, ru, fur, i === 5 ? [0, 1, .5] : [0], ru * .82]).concat([[0, .079, .185, .042, .036, fur, [1]], [0, .072, .215, .020, .019, K.beak, [1]], [0, .064, .255, .0115, .0115, K.beak, [1]], [0, .058, .292, .0085, .0085, K.beak, [1]], [0, .057, .300, .003, .003, K.nose, [1]]]), 11);
  // its spines: each three thin faces to a point, lying back, cream with a dark tip
  let n = 0; for (let r = 0; r < 9; r++) { const z = -.188 + r * .0385, L = through(back.map(q => [q[0], q[1], q[2], q[3]]), z), many = 5 + Math.round(6 * Math.min(1, L[1] / .11)); for (let k = 0; k < many; k++) { const a = ((k + .5 + (r % 2 ? .25 : -.25)) / many - .5) * 2.75 + (chance(n * 3.1) - .5) * .12, x = Math.sin(a) * L[1] * .97, y = L[0] + Math.cos(a) * L[2] * .97, long = .046 + .020 * chance(n * 7.7), out = [Math.sin(a) * .72, Math.cos(a) * .72, -.60 - (z < -.1 ? .35 : 0)], l = Math.hypot(...out), u = out.map(v => v / l);
      const from = S.n, side = [Math.cos(a), -Math.sin(a), 0], fwd = [u[1] * side[2] - u[2] * side[1], u[2] * side[0] - u[0] * side[2], u[0] * side[1] - u[1] * side[0]]; for (let c = 0; c < 3; c++) { const t = c / 3 * TAU, p = [0, 1, 2].map(j => [x, y, z][j] + (side[j] * Math.cos(t) + fwd[j] * Math.sin(t)) * .0072 - u[j] * .006); S.dot(p, K.spine, [0]); } S.dot([x + u[0] * long, y + u[1] * long, z + u[2] * long], K.tip, [0]); for (let c = 0; c < 3; c++) S.I.push(from + c, from + (c + 1) % 3, from + 3); n++; } }
  for (const s of [1, -1]) { S.ball([s * .0315, .0835, .182], [.0050, .0055, .0055], K.nose, [1], 5, 3); for (const [L, z, turn] of [[s > 0 ? 2 : 3, .095, 1], [s > 0 ? 4 : 5, -.100, -1]]) { S.tube([[s * .068, .070, z, .034, .038, K.fur, [0]], [s * .082, .040, z + .005, .030, .033, K.fur, [L]], [s * .090, .012, z + .012 * turn, .026, .030, K.low, [L]], [s * .090, .001, z + .014 * turn, .018, .022, K.low, [L]]], 6);
      for (const c of [-1, 0, 1]) S.fin([[[s * .090 + c * .013 + .004, .008, z + .030 * turn], [s * .090 + c * .013 - .004, .008, z + .030 * turn], .006], [[s * .090 + c * .017 + .001, .003, z + .062 * turn], [s * .090 + c * .017 - .001, .003, z + .062 * turn], .002]], [0, 1, 0], [K.claw, K.claw], [L]); } }
  return S; }
//   A.step, A.stride: its roll as it goes      A.graze 1: its beak in the ground      A.close: how far off you are. Come right up to it and it hunches down and hides its face
export function poseEchidna(b, A) { const w = A.stride, s = A.step, shy = A.shy = near(A.shy || 0, A.close < 2.2 ? 1 : 0, 1 / 20, 4), poke = A.graze * (1 - shy) * (.10 * Math.sin(A.t * 5)); b.put(0, .095 - shy * .030 + Math.abs(Math.sin(s)) * .006 * w, 0); b.turn(0, .03 * Math.sin(s * 2) * w, Math.sin(s) * .10 * w, Math.sin(s) * .09 * w); b.turn(1, A.graze * .42 + poke + shy * .75, (A.look || 0) * (1 - shy) - Math.sin(s) * .10 * w + Math.sin(A.t * .9) * .25 * A.graze * (1 - shy));
  for (const [i, p] of [[2, 0], [3, Math.PI], [4, Math.PI], [5, 0]]) { const at = b.turn(i, -Math.sin(s + p) * .55 * w * (1 - shy)); at[1] = .060 - shy * .018 + Math.max(0, Math.cos(s + p)) * .014 * w; } }

// ======== their sounds, made as they play. `s`: the game's sound; `k`: how loud ========
const honk = (s, k) => { const n = 1 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) { const at = i * .34, hz = 168 + Math.random() * 36; note(s, [[0, hz * .86], [.22, hz * 1.22], [.6, hz], [1, hz * .74]], .27, .060 * k, "sawtooth", at); note(s, [[0, hz * 1.73], [.22, hz * 2.46], [.6, hz * 2.02], [1, hz * 1.5]], .24, .030 * k, "square", at + .01); wash(s, .26, 520, 300, .10 * k, at); } };
const grunt = (s, k) => { for (let i = 0; i < 3; i++) { const at = i * .19, hz = 118 + i * 9 + Math.random() * 12; note(s, [[0, hz * 1.3], [.3, hz], [1, hz * .7]], .13, .085 * k, "sawtooth", at); wash(s, .11, 420, 210, .11 * k, at); } note(s, [[0, 74], [.5, 82], [1, 66]], .55, .10 * k, "sine", .62); };
SOUNDS.dig = (s, k) => { wash(s, .17, 1500, 520, .10 * k); wash(s, .10, 3600, 1700, .05 * k, .04); };

// ======== the two you can be, beside the kangaroo, the dolphin and the gull ========
const above = A => [A.gy, A.s === "air" ? 3.4 + Math.min(3, A.v / 7) : 2.6, A.s === "air" ? .85 : .78];
Object.assign(BE, {
  ibis: { is: "ibis", flies: true, shape: ibis, bones: IBIS_BONES, pose: poseIbis, make: newIbis, move: moveGull, size: 1.2, wide: 1.4, tall: 1.05, hit: .7, mid: .38, near: 4.5, stop: 2, jump: "Flap", hand: "Dive", call: "Honk", say: honk, view: above },
  turkey: { is: "brush turkey", flies: true, shape: turkey, bones: TURKEY_BONES, pose: poseTurkey, make: newTurkey, move: moveTurkey, size: 1.2, wide: 1.2, tall: 1.0, hit: .7, mid: .36, near: 4.5, stop: 2, jump: "Flap", hand: "Dig", call: "Grunt", say: grunt, view: above, bits: () => new Dirt(), fling: (D, A, e) => { if (e === "dig") D.throw(A, 1.2); } } });

// ======== the ones about ========
//   ibises, turkeys   [x, z, how far they potter, how far from there they'll ever go]        echidnas   [x, z, how far their round goes]
//   koalas            [x, z of a gum, x, z of where people see it from]
// The first of each is there every day, by the one you can be or where you'd go to look
export const SPOTS = {
  ibises: [[-187.5, -290.5, 2.5, 8],                                             // (Luxworth Place, by the bins)
    [506, -268, 4, 14], [-192, 532, 4, 13], [-493.5, -908, 3, 12], [-186, 823, 5, 16], [-16.5, -673, 3, 11],      // (Pegg's Park, Alexander Park, the Lions picnic ground's bins, Moorooka Playground Park, Moolabin Park's bins)
    [-890, 560, 4, 14], [-1060, 955, 5, 17], [-330, -940, 4, 14], [-293, -1470, 4, 14], [1186, 1529, 6, 22], [-11, -1494, 4, 15]],  // (Veterans, Muriel Avenue, Stimpson, Yeronga Memorial and the reserve in Salisbury, and Souths)
  turkeys: [[254, -449.5, 3, 10],                                            // (Koala Park, by the mound)
    [631, -132, 4, 16], [1486, 194.5, 4, 14], [1544, 245, 4, 11], [-472, -921, 4, 12], [1, -681, 4, 13], [-198.5, -1061, 4, 9], [-163.5, -956, 5, 17], [-662, 608, 4, 11], [583, 31.5, 4, 10]],  // (Mayfield Gardens, two in Toohey Forest, Lions, Moolabin, Poinciana, Clifton, Tonks Street and Feldt Street)
  echidnas: [[1449.5, 209, 4.5],                                             // (Toohey Forest, by the picnic ground, and clear of its notice board)
    [1581, 291, 6], [1454, 422, 5], [1591, 301, 5], [645, -120, 4]],
  koalas: [[1481, 177.75, 1479.4, 186.6],                                    // (Toohey Forest, by the picnic ground)
    [338, -433.75, 332.2, -426.9], [609.25, -134.25, 600.4, -135.8], [-166.5, -938.5, -174.3, -934], [1456.75, 197, 1451, 203.9], [1578.25, 272.75, 1579.8, 281.6], [1528.5, 277.5, 1520.7, 273],  // (Vendale Avenue Park, by Koala Road; Mayfield Gardens; Clifton Park; and the rest in the forest)
    [1531, -64.5, 1522.5, -67.6], [1515.5, -78.5, 1524.5, -78.5], [1435.75, 425, 1438.8, 416.5], [1463.25, 412, 1455.5, 416.5]] };
export const HOW_MANY = { ibises: 6, turkeys: 4, echidnas: 2, koalas: 3 };
export const HERD = {
  ibises: { kind: "ibis", act: "stand", make: newIbis, move: moveGull, pose: poseIbis, shape: () => ibis(false), bones: IBIS_BONES, size: 1.2, wide: 1.4, far: 100, shade: false, salt: 1 },
  turkeys: { kind: "turkey", act: "stand", runs: true, make: newTurkey, move: moveTurkey, pose: poseTurkey, shape: () => turkey(false), bones: TURKEY_BONES, size: 1.2, wide: 1.2, far: 100, shade: false, salt: 2 },
  echidnas: { kind: "echidna", act: "round", pose: poseEchidna, shape: echidna, bones: ECHIDNA_BONES, size: 1.25, wide: .6, far: 70, salt: 4, pace: .30, beat: 5.2 },
  koalas: { ...ABOUT.koalas } };
// the model's gums: its trees have no names, but only a gum has this many corners. Its trunk's square too, a bit thinner than Inverloch's, and its leaves start lower
export const GUM = { is: o => o.geometry?.attributes?.position?.count === 144, trunk: [.040, .014, .56], up: .29 };
export const install = (T, m, o = {}) => { const P = put(T, m, { spots: SPOTS, count: HOW_MANY, about: HERD, gum: GUM, scene: () => globalThis.anScene, blocked: (x, z) => !!m.solidAt?.(x, z), where: "Moorooka", ...o }), was = P.dispose; let pile = null; try { pile = m.addParts?.([mound((x, z) => m.groundAt(x, z))]) || null; } catch (e) { console.warn("Moorooka: the brush turkey's mound could not be added", e); }
  P.dispose = () => { try { pile?.remove(); } catch {} pile = null; was(); }; return P; };
