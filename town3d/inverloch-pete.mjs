// Pete, out on a road bike on the coast road between Flat Rocks and Eagles Nest (Ash, 31 December 2026: "Add Pete as a cyclist who rides around eagles nest. In lyrica. On the highway on the left. Somewhere
// between flat rocks and eagles nest. Hey I'm Pete, I love to cycle this road. Maybe a little more").
//
// A first name and nothing else, and not a likeness: the same plain sort of figure as the town's other people, in a teal jersey, black bib shorts, a helmet and glasses. No photo of anyone's is in here, and what Pete
// says is only about the road. Don't add anything about the real Pete: no surname, club, job, or how far or how fast.
//
//   the ride      Up and down the clifftop part of the road (ROAD), about a kilometre, keeping left both ways, with a U-turn at each end. Worked out from the clock (`route`, `sAt`), so everybody in town sees Pete in the same
//                 place with nothing sent.
//   near you      Eases out round a parked car, or a car or somebody standing in the way, and pulls up if there's no room. If you're on foot by the road Pete stops for a chat, then hurries till it's back where the clock says.
//                 That's only on your screen: everybody else sees Pete ride on. The town's traffic gives a metre and a half as it goes past, and waits behind while there isn't the room (townTraffic, `T.pete.body`).
//   what it costs About 7,000 triangles in 16 pieces, no picture. Nothing's worked out while you're away from the road, and Pete's only drawn within 280 m of you. No listener, timer or fetch.
import { shape, shared } from "./inverloch-wildlife.mjs?v=8";
import { bubble } from "./inverloch-umpire.mjs?v=2";

export const NAME = "Pete", HELLO = "Hey I'm Pete, I love to cycle this road.";
export const SAYS = {
  // which way Pete's going when you meet
  nest: "Eagles Nest is just up ahead. The lookout's well worth a stop.",
  flat: "Flat Rocks is down this way, where the dinosaur fossils were found.",
  more: ["Just look at that view. You don't get that on an exercise bike!", "If you're driving along here, slow down and give us riders plenty of room.", "It's a bit up and down, but the sea's right beside you the whole way."],
  bye: "Righto, back to it. See you out there!",
  // you're going past in something
  past: ["Thanks for giving me plenty of room!", "Beautiful day for it!"] };

// the middle of the road, as the map has it (town3d/wider/town.json: Cape Paterson-Inverloch Road), from above The Caves to the turn into Eagles Nest's car park
export const ROAD = [[-4622, 2854.3], [-4660, 2864.9], [-4686.2, 2875.4], [-4709.2, 2886.1], [-4734.6, 2901.7], [-4868, 3009.2], [-4900.1, 3036.7], [-4964.4, 3117.1], [-5048.1, 3216.8], [-5072, 3255.5], [-5097.4, 3282.2], [-5140, 3314.2], [-5184.1, 3345.5], [-5230.4, 3396.1], [-5251.4, 3415.4], [-5267.1, 3456.3], [-5281.1, 3489.7], [-5299, 3512]];
export const SIDE = 3.55, NEAR = 280, PACE = 7.6, TURN = 3;  // how far left of the middle Pete keeps (m: the road's 8.5 m wide, and a car's left side is 2.7 m out), how near you are when Pete's drawn, and how fast on the straight and round a U-turn (m/s)
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mod = (a, n) => ((a % n) + n) % n, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const rgb = hex => [16, 8, 0].map(s => { const c = (hex >> s & 255) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });

// ---- the ride: { S, T, at(s) → [x, z, heading], sAt(t), pace(s), turning(s) }. s goes from 0 to S, out to Eagles Nest and back, and t is seconds on the clock
export function route() {
  // the middle of the road, a point a metre, its corners rounded off
  let L = []; for (let i = 0; i + 1 < ROAD.length; i++) { const [a, b] = [ROAD[i], ROAD[i + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0; k < n; k++) L.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); } L.push(ROAD[ROAD.length - 1]);
  for (let r = 0; r < 3; r++) L = L.map((q, i) => { const w = Math.min(6, i, L.length - 1 - i); let x = 0, z = 0; for (let k = -w; k <= w; k++) { x += L[i + k][0]; z += L[i + k][1]; } return [x / (2 * w + 1), z / (2 * w + 1)]; });
  const way = i => { const a = L[Math.max(0, i - 2)], b = L[Math.min(L.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, P = [], end = L.length - 1;
  // (left of a heading (ux, uz) is (uz, -ux). On the inside of a corner that's been rounded off it's in a bit, so Pete's never off the edge of the road as the map has it)
  const mid = (x, z) => { let d = Infinity; for (let i = 0; i + 1 < ROAD.length; i++) { const [a, b] = [ROAD[i], ROAD[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k)); } return d; };
  const beside = (i, d, k) => { const [ux, uz] = way(i); return [L[i][0] + uz * k * d, L[i][1] - ux * k * d]; }, over = (A, r, f) => A.map((_, i) => f(A.slice(Math.max(0, i - r), i + r + 1))), sides = [1, -1].map(d => over(over(L.map((_, i) => SIDE - Math.max(0, mid(...beside(i, d, SIDE)) - SIDE - .15)), 10, q => Math.min(...q)), 10, q => q.reduce((a, b) => a + b) / q.length));
  const lane = (i, d) => [...beside(i, d, sides[d < 0 ? 1 : 0][i]), 0], round = (i, d) => { const [ux, uz] = way(i).map(v => v * d), n = 11; for (let k = 1; k < n; k++) { const a = Math.PI * k / n, c = Math.cos(a) * SIDE, s = Math.sin(a) * SIDE; P.push([L[i][0] + uz * c + ux * s, L[i][1] - ux * c + uz * s, 1]); } };
  for (let i = 0; i <= end; i++) P.push(lane(i, 1)); round(end, 1); for (let i = end; i >= 0; i--) P.push(lane(i, -1)); round(0, -1);
  const n = P.length, far = new Float64Array(n + 1), v = new Float64Array(n), when = new Float64Array(n + 1), half = end + 6; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; far[i + 1] = far[i] + Math.hypot(b[0] - a[0], b[1] - a[1]); v[i] = a[2] ? TURN : PACE; }
  // slowing for the U-turns, and getting going again after them
  for (let r = 0; r < 2; r++) { for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % n] ** 2 + 2.4 * (far[i + 1] - far[i]))); for (let i = 0; i < n; i++) { const b = mod(i - 1, n); v[i] = Math.min(v[i], Math.sqrt(v[b] ** 2 + 1.8 * (far[b + 1] - far[b]))); } }
  for (let i = 0; i < n; i++) when[i + 1] = when[i] + 2 * (far[i + 1] - far[i]) / (v[i] + v[(i + 1) % n]);
  const S = far[n], T = when[n], find = (A, q) => { let a = 0, b = n; while (b - a > 1) { const c = a + b >> 1; A[c] <= q ? a = c : b = c; } return [a, clamp((q - A[a]) / (A[b] - A[a] || 1), 0, 1)]; }, head = i => { const a = P[mod(i - 1, n)], b = P[mod(i + 1, n)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
  return { S, T, half: far[half], sAt(t) { const [i, k] = find(when, mod(t, T)); return mix(far[i], far[i + 1], k); }, pace(s) { const [i, k] = find(far, mod(s, S)); return mix(v[i], v[(i + 1) % n], k); }, turning: s => !!P[find(far, mod(s, S))[0]][2],
    at(s) { const [i, k] = find(far, mod(s, S)), a = P[i], b = P[(i + 1) % n], h = head(i); return [mix(a[0], b[0], k), mix(a[1], b[1], k), h + wrap(head(i + 1) - h) * k]; } }; }

// ---- the bike and the rider, a piece for everything that moves. Metres: x to Pete's left, y up from the road, z the way they're going, the middle of the pedals at z 0
export const BIKE = { wheel: .335, rear: -.42, front: .58, crank: [0, .27, 0], arm: .17, pedal: .112, hood: [.205, .905, .565] };
export const BODY = { hip: [.085, 1.02, -.17], thigh: .43, shin: .43, ankle: .09, shoulder: [.178, .413, 0], neck: .495, upper: .29, fore: .275 };  // (shoulder and neck: up the back from between the hips)
const C = { skin: rgb(0xe3b08e), jersey: rgb(0x1f9c94), band: rgb(0xf1f3ee), side: rgb(0x17343f), lycra: rgb(0x15171b), sock: rgb(0xf4f4f0), shoe: rgb(0xe9ebec), sole: rgb(0x24272b), glove: rgb(0x22262b), helmet: rgb(0xf3f4f2), vent: rgb(0x3a4148), hair: rgb(0x75665a), wire: rgb(0x6f747a), eye: rgb(0x2a2320), lips: rgb(0xb06a5c), strap: rgb(0x2b2f34),
  frame: rgb(0xb3262d), fork: rgb(0x1b1d21), tyre: rgb(0x17181a), rim: rgb(0x33373c), steel: rgb(0xb9bec4), tape: rgb(0x202226), bottle: rgb(0xe8ecef), red: rgb(0xd0202a) };
// (rings, each with its own colour: [the ring, the colour]. Where the colour changes there are two in the same place, so the edge is sharp)
const loft = (S, rings, sides, more) => S.loft(rings.map(r => r[0]), sides, i => rings[i][1], more);
export const PIECES = {
  frame() { const S = shape(), B = BIKE, seat = [0, .77, -.15], top = [0, .8, .415], low = [0, .665, .46], bar = [0, .875, .5], t = (a, b, r, c, n = 7) => S.tube([a, b], r, c, n);
    t(B.crank, low, .021, C.frame, 8); t(B.crank, seat, .017, C.frame, 8); t([0, .755, -.145], [0, .775, .42], .016, C.frame, 8); t(low, [0, .83, .405], .02, C.frame, 8); t(seat, [0, .935, -.2], .0135, C.fork);
    for (const s of [-1, 1]) { const axle = [s * .052, B.wheel, B.rear]; t([s * .014, .755, -.155], axle, .0085, C.frame, 5); t([s * .025, .27, -.03], axle, .01, C.frame, 5); S.tube([[s * .012, .665, .462], [s * .045, .62, .475], [s * .05, B.wheel, B.front]], [.017, .014, .009], C.fork, 6);
      // the drops, with a hood on each for Pete's hands
      S.tube([bar, [s * .17, .878, .5], [s * .2, .877, .53], [s * .205, .872, .585], [s * .205, .83, .628], [s * .205, .775, .612], [s * .205, .752, .56], [s * .205, .752, .5]], .0135, C.tape, 6); S.tube([[s * .205, .875, .57], [s * .205, .9, .61], [s * .205, .925, .632]], [.017, .017, .011], C.fork, 6); S.tube([[s * .205, .885, .628], [s * .205, .81, .655], [s * .205, .76, .645]], .0055, C.steel, 4); }
    t([0, .835, .4], bar, .016, C.fork); S.loft([[-.285, .012, .012, .012, 0, 0], [-.28, .06, .012, .024, 0, 0], [-.22, .066, .014, .03, 0, 0], [-.14, .026, .014, .026, 0, 0], [-.02, .017, .012, .02, 0, 0], [-.012, .004, .004, .004, 0, 0]], 10, C.fork, { place: ([x, y, z]) => [x, .938 + z, y] });
    // the bottle, the gears at the back, and a red light under the saddle
    S.tube([[0, .43, .13], [0, .57, .235]], .034, C.bottle, 9); S.tube([[-.03, B.wheel, B.rear], [-.052, B.wheel, B.rear]], .045, C.steel, 10); S.tube([[-.045, .24, -.4], [-.045, .2, -.375]], .016, C.fork, 6); t([-.047, .37, -.42], [-.047, .365, 0], .0035, C.steel, 4); t([-.047, .19, -.375], [-.047, .177, 0], .0035, C.steel, 4); S.ball([0, .865, -.215], [.018, .024, .014], C.red, 6, 4); return S; },
  // a wheel, about its axle
  wheel() { const S = shape(), ring = (r, n) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [0, Math.sin(a) * r, Math.cos(a) * r]; }); S.tube(ring(BIKE.wheel - .013, 30), .013, C.tyre, 6, true); S.tube(ring(BIKE.wheel - .035, 30), .011, C.rim, 5, true); S.tube([[-.045, 0, 0], [.045, 0, 0]], .017, C.steel, 6);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a), e = i % 2 ? .028 : -.028; S.tube([[e, s * .016, c * .016], [0, s * .295, c * .295]], .0016, C.steel, 3); } return S; },
  // the pedals and what turns with them, about the middle: the left one forward
  crank() { const S = shape(), B = BIKE, ring = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return [-.047, Math.sin(a) * .093, Math.cos(a) * .093]; }); S.tube(ring, .0055, C.steel, 4, true); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; S.tube([[-.047, 0, 0], [-.047, Math.sin(a) * .09, Math.cos(a) * .09]], .006, C.fork, 4); } S.tube([[-.07, 0, 0], [.07, 0, 0]], .015, C.fork, 6);
    for (const s of [-1, 1]) { S.tube([[s * .066, 0, 0], [s * .072, 0, s * B.arm]], [.015, .011], C.fork, 6); S.tube([[s * .072, 0, s * B.arm], [s * .145, 0, s * B.arm]], .009, C.steel, 5); } return S; },
  // up the back from between the hips: the shorts, then the jersey, with a white band round the chest
  torso() { const S = shape(), k = C.lycra, j = C.jersey, w = C.band; loft(S, [[[-.115, .05, .05, .05], k], [[-.1, .115, .09, .105], k], [[-.05, .163, .115, .14], k], [[.01, .172, .125, .145], k], [[.05, .168, .13, .135], k], [[.051, .17, .132, .137], j], [[.14, .167, .14, .125, 0, -.012], j], [[.24, .175, .137, .125, 0, -.022], j], [[.241, .1755, .1375, .1255, 0, -.022], w], [[.305, .182, .133, .125, 0, -.024], w], [[.306, .182, .133, .125, 0, -.024], j], [[.39, .184, .118, .115, 0, -.016], j], [[.43, .176, .1, .102, 0, -.008], j], [[.468, .125, .08, .086], j], [[.5, .066, .062, .068], j], [[.512, .056, .054, .06], j]].map(([r, c]) => [[...r, ...(r.length < 5 ? [0, 0] : []), 2.3], c]), 18);
    for (const x of [-.062, 0, .062]) S.bar(x - .028, x + .028, .062, .15, -.151 + Math.abs(x) * .1, -.12, j.map(v => v * .8)); S.tube(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [Math.sin(a) * .061, .505, Math.cos(a) * .064 - .002]; }), .0125, C.side, 5, true); return S; },  // (three pockets at the back)
  // from the bottom of the neck up
  head() { const S = shape(), s = C.skin; S.loft([[-.05, .05, .05, .056, 0, 0], [.02, .054, .052, .058], [.075, .053, .05, .058]].map(r => [...r.slice(0, 4), 0, 0]), 12, s);
    S.loft([[.04, .014, .064, -.03], [.045, .034, .083, .004], [.06, .05, .092, .03], [.09, .062, .097, .062], [.125, .07, .097, .08], [.165, .0755, .096, .092], [.205, .077, .092, .095], [.24, .07, .08, .085], [.265, .045, .05, .055], [.272, .004, .004, .004]].map(r => [...r, 0, 0, 2.15]), 18, s);
    S.loft([[.112, .002, .002, .002, 0, .097], [.116, .0125, .019, .004, 0, .095], [.126, .0125, .024, .004, 0, .094], [.15, .0075, .012, .004, 0, .093], [.168, .004, .003, .003, 0, .093]], 8, s.map(v => v * .95)); S.tube([[-.03, .0925, .086], [-.017, .085, .0945], [0, .0825, .098], [.017, .085, .0945], [.03, .0925, .086]], [.0025, .0042, .0046, .0042, .0025], C.lips, 5); for (const e of [-1, 1]) S.tube([[e * .016, .19, .0965], [e * .033, .195, .092], [e * .05, .188, .079]], [.003, .0042, .0028], C.hair, 4);
    // glasses: a thin wire round each eye, and an arm back over each ear
    for (const e of [-1, 1]) { S.ball([e * .032, .1655, .0915], [.0068, .0062, .0045], C.eye, 6, 4); S.ball([e * .078, .148, -.002], [.01, .024, .015], s.map(v => v * .93), 7, 5); const at = (x, y) => [e * x, y, .1125 - 2 * x * x]; S.tube(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return at(.033 + Math.cos(a) * .0225, .163 + Math.sin(a) * .0155); }), .0019, C.wire, 4, true); S.tube([at(.0555, .167), [e * .076, .168, .06], [e * .08, .165, -.01]], .0019, C.wire, 4); S.tube([[e * .083, .185, .03], [e * .076, .1, .03], [e * .03, .04, .035]], .0035, C.strap, 4); }
    S.tube([[-.0105, .168, .1125], [0, .171, .1145], [.0105, .168, .1125]], .0019, C.wire, 4);
    // short hair at the sides and the back, then the helmet
    S.grid([[.1, .069, .083], [.125, .0795, .095], [.165, .0835, .104], [.205, .084, .106]].map(([y, w, b]) => Array.from({ length: 15 }, (_, i) => { const a = mix(1.35, TAU - 1.35, i / 14); return [Math.sin(a) * w, y, Math.cos(a) * b]; })), C.hair, { round: false, out: p => [p[0], 0, p[2]] });
    S.loft([[.19, .082, .1, .108], [.186, .095, .122, .13], [.2, .099, .128, .138], [.235, .097, .121, .135], [.27, .083, .1, .115], [.295, .055, .066, .076], [.304, .004, .005, .005]].map(r => [...r, 0, 0, 2.2]), 20, C.helmet);
    for (const x of [-.052, -.018, .018, .052]) S.tube([[x * 1.12, .222, .118 - Math.abs(x) * .5], [x, .283 - Math.abs(x) * .22, .075], [x * .9, .307 - Math.abs(x) * .2, 0], [x, .281 - Math.abs(x) * .22, -.092], [x * 1.12, .225, -.127 + Math.abs(x) * .4]], [.004, .0085, .009, .0085, .004], C.vent, 5); return S; },
  // the legs and arms hang down from their joints
  thigh() { const S = shape(), k = C.lycra, s = C.skin; loft(S, [[[.06, .03, .035, .035], k], [[.04, .066, .07, .075], k], [[0, .084, .088, .092], k], [[-.1, .083, .086, .09], k], [[-.22, .07, .076, .074], k], [[-.31, .063, .069, .064], k], [[-.311, .06, .066, .061], s], [[-.38, .055, .061, .055], s], [[-.43, .053, .06, .052], s], [[-.465, .042, .048, .04], s], [[-.482, .015, .018, .015], s]], 12); return S; },
  shin() { const S = shape(), s = C.skin, w = C.sock; loft(S, [[[.03, .03, .036, .03], s], [[0, .05, .055, .048], s], [[-.09, .05, .045, .064], s], [[-.17, .046, .041, .06], s], [[-.29, .034, .035, .038], s], [[-.291, .037, .038, .041], w], [[-.4, .035, .038, .04], w], [[-.445, .033, .036, .038], w]], 11); return S; },
  foot() { const S = shape(), A = BODY.ankle, lie = ([x, y, z]) => [x, z, y]; S.loft([[.012, .036, .04, .042], [-.04, .037, .046, .046]].map(r => [...r, 0, 0]), 10, C.shoe); S.loft([[-.075, .006, .02, .01, 0, -.045], [-.068, .028, .045, .026, 0, -.045], [-.02, .036, .055, .028, 0, -.045], [.05, .043, .04, .028, 0, -.045], [.11, .047, .022, .028, 0, -.045], [.16, .037, .008, .024, 0, -.047], [.182, .008, 0, .01, 0, -.052]].map(r => [...r, 2.5]), 11, C.shoe, { place: lie }); S.bar(-.032, .032, -A, -A + .02, -.06, .15, C.sole); return S; },
  upper() { const S = shape(), j = C.jersey, w = C.band, s = C.skin; loft(S, [[[.05, .01, .012, .012], j], [[.042, .03, .034, .034], j], [[.015, .049, .053, .053], j], [[-.08, .052, .055, .055], j], [[-.165, .049, .051, .051], j], [[-.166, .05, .052, .052], w], [[-.19, .0495, .0515, .0515], w], [[-.191, .044, .046, .046], s], [[-.29, .039, .04, .042], s], [[-.315, .028, .03, .03], s]], 11); return S; },
  // (the hand's shut round something that runs along z, `fore` down from the elbow)
  fore() { const S = shape(), s = C.skin, g = C.glove, L = BODY.fore; loft(S, [[[.028, .024, .026, .026], s], [[0, .039, .04, .041], s], [[-.07, .038, .038, .04], s], [[-.17, .029, .03, .031], s], [[-.212, .026, .028, .028], s], [[-.213, .03, .032, .032], g], [[-L + .02, .036, .043, .042], g], [[-L - .012, .034, .044, .043], g], [[-L - .032, .016, .03, .028], g]], 10); return S; } };
export const ORDER = ["frame", "wheel", "wheel", "crank", "torso", "head", "thigh", "shin", "foot", "upper", "fore", "thigh", "shin", "foot", "upper", "fore"];  // (after the head: the left ones, then the right)
export const parts = () => { const made = {}; return ORDER.map(k => { const { uvs, ...p } = (made[k] ||= PIECES[k]()).part({ roughness: k === "frame" ? .5 : .85 }); return p; }); };

// ---- how they stand at any moment: a place for every piece, as the 16 numbers of its matrix. R: { x, y, z, h, tip (up the hill), roll, wheel, crank (how far round each is), stop (0 riding to 1 pulled up, a foot down), wave, look: [round, up] }
// (the joint between two ends, bent towards `hint`, and the far end, brought in if it's out of reach)
const joint = (a, c, l1, l2, hint) => { const d = sub(c, a), D = clamp(Math.hypot(...d), Math.abs(l1 - l2) + .02, (l1 + l2) * .9995), u = unit(d), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), w = unit(add(hint, u, -dot(hint, u))); return [add(add(a, u, k), w, h), add(a, u, D)]; };
export function pose(R, t = 0) {
  const sn = Math.sin(R.h), cs = Math.cos(R.h), st = Math.sin(R.tip), ct = Math.cos(R.tip), sr = Math.sin(R.roll), cr = Math.cos(R.roll), F = [sn * ct, st, cs * ct], U0 = [-sn * st, ct, -cs * st], L0 = [cs, 0, -sn], X = add(L0.map(v => v * cr), U0, sr), U = add(U0.map(v => v * cr), L0, -sr), out = [];
  const turn = v => [0, 1, 2].map(i => X[i] * v[0] + U[i] * v[1] + F[i] * v[2]), put = (x, y, z, o) => { const q = turn(o); out.push([...turn(x), 0, ...turn(y), 0, ...turn(z), 0, R.x + q[0], R.y + q[1], R.z + q[2], 1]); };
  const spin = (a, o) => { const c = Math.cos(a), s = Math.sin(a); put([1, 0, 0], [0, c, s], [0, -s, c], o); }, limb = (a, b, front) => { const Y = unit(sub(a, b)), x = unit(cross(Y, front)); put(x, Y, cross(x, Y), a); };
  const k = R.stop, B = BIKE, D = BODY; put([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]); spin(R.wheel, [0, B.wheel, B.front]); spin(R.wheel, [0, B.wheel, B.rear]); spin(R.crank, B.crank);
  // on the saddle, leant down to the bars; or stood over the bike, more upright. A bit of a rock from side to side with the pedals
  const beat = Math.sin(R.crank) * .012 * (1 - k), hip = mix3([beat, D.hip[1], D.hip[2]], [.02, .93, -.02], k), lean = mix(.86, .4, k) + Math.sin(t * 1.7) * .008, c = Math.cos(lean), s = Math.sin(lean), back = v => add(hip, [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]);
  put([1, 0, 0], [0, c, s], [0, -s, c], hip);
  { const [a, e] = R.look, tip = -.1 * (1 - k) + e, ca = Math.cos(a), sa = Math.sin(a), y = [0, 1, 0], z = [sa * Math.cos(tip), Math.sin(tip), ca * Math.cos(tip)], x = unit(cross(y, z)); put(x, cross(z, x), z, back([0, D.neck, .012])); }
  for (const e of [1, -1]) { const a = R.crank + (e > 0 ? 0 : Math.PI), ped = [e * B.pedal, B.crank[1] - Math.sin(a) * B.arm, Math.cos(a) * B.arm], down = e > 0 ? ease(k * 1.15 - .1) : 0, toe = mix(.16 + .14 * Math.cos(a + .6), 0, down);
    // (the ball of the foot's on the pedal, the ankle behind it. The left one's put down when they pull up)
    const ct2 = Math.cos(toe), st2 = Math.sin(toe), on = [ped[0], ped[1] + .1 * ct2 + .1 * st2, ped[2] - .1 * ct2 + .1 * st2], low = [.27, D.ankle + .27 * Math.tan(R.roll) * -1, .02], ankle0 = add(mix3(on, low, down), [0, Math.sin(Math.PI * down) * .07, 0]), h = add(hip, [e * D.hip[0], 0, 0]), [knee, ankle] = joint(h, ankle0, D.thigh, D.shin, [e * .1, 0, 1]);
    limb(h, knee, [0, 0, 1]); limb(knee, ankle, [0, .2, 1]); put([1, 0, 0], [0, ct2, st2], [0, -st2, ct2], ankle);
    const sh = back([e * D.shoulder[0], D.shoulder[1], D.shoulder[2]]), bars = mix3([e * B.hood[0], B.hood[1] + .035, B.hood[2]], [e * .13, .915, .485], k), up = e > 0 ? ease(R.wave) : 0, hand0 = up ? mix3(bars, add(sh, [.3 + Math.sin(t * 8) * .09, .4, .1]), up) : bars, [elbow, hand] = joint(sh, hand0, D.upper, D.fore, up > .5 ? [1, -.4, -.2] : [e * .7, -.6, -.3]);
    limb(sh, elbow, [0, .3, 1]); limb(elbow, hand, up > .5 ? [0, 0, 1] : [0, .4, 1]); }
  return out; }

const AWAY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -1e5, 0, 1];
// kit: fly: the view. loading(): behind the loading screen, or still being asked your name. busy(): in the middle of a game
export function installPete(T, m, kit) {
  const W = route(), MID = W.at(W.half / 2), REACH = W.half / 2 + NEAR + 40, H = m.addParts(Object.assign(parts().map(p => ({ ...p, matrix: AWAY, onMesh: shared })), { apart: true })), P = { dead: false, on: false, body: { x: 0, y: 0, z: 0, h: 0, v: 0, bike: true }, route: W }, B = { s: 0, v: 0, off: 0, to: 0, wheel: 0, crank: 0, roll: 0, stop: 0, wave: 0, look: [0, 0], x: 0, z: 0, y: null, tip: 0 };
  const box = document.getElementById("bsTown") || document.body, tag = Object.assign(document.createElement("div"), { className: "bs-peer bs-mayor", textContent: NAME, hidden: true }), says = bubble(); box.append(tag); if (says) { says.el.className = "bs-peer said bs-pete"; says.el.firstChild.textContent = NAME; }
  const ground = (x, z) => T.footY ? T.footY(x, z) : m.groundAt(x, z), due = () => W.sAt(Date.now() / 1000);
  let last = 0, drawn = 0, lookAt = 0, block = Infinity, moved = "", chat = null, quiet = 0, more = 0, meet = false;
  // a link with pete in it (?at=...&pete=1) starts you in front of Pete, wherever that is by the time you're in
  try { const q = new URLSearchParams(location.search); if (q.has("pete")) { meet = true; q.delete("pete"); history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); } } catch {}

  // everybody and everything that could be in the way, as { x, z, h, w, l (half its width and length), v, foot }
  const about = () => { const out = [], F = kit.fly(), put = (o, foot, v = 0) => { if (o && Number.isFinite(o.x) && Number.isFinite(o.z) && !(Math.abs((o.y ?? B.y) - B.y) > 4)) out.push({ x: o.x, z: o.z, h: o.h || 0, w: foot ? .3 : /bus/.test(o.k || "") || o.bus ? 1.27 : 1, l: foot ? .3 : /bus/.test(o.k || "") || o.bus ? 5.6 : 2.3, v }); };
    if (T.car?.in) put(T.car.pose?.(), false, T.car.where?.()?.speed || 0); else if (T.walk && F) put({ x: F.pos.x, z: F.pos.z }, true); for (const q of T.peers?.list?.() || []) if (!q.high && !q.free) put(q, /^(walk|builder|chef|sesp)$/.test(q.k), q.v || 0); for (const D of T.traffic?.cars || []) if (!D.away && D.x != null) put(D, false, D.v || 0); return out; };
  // how far on Pete can go, `o` metres left of the usual line, before something's in the way (or will be, by the time Pete's there)
  const clear = (o, things) => { const G = T.invStatic; for (const a of [1.6, 3.4, 5.2, 7, 9, 11, 13.5, 16]) { const [x, z, h] = W.at(B.s + a), px = x + Math.cos(h) * o, pz = z - Math.sin(h) * o; if (G?.wholeTown && G.depth(px, pz, h, .9, .42) > 0) return a;
      for (const q of things) { const c = Math.cos(q.h), s = Math.sin(q.h), on = q.v * a / Math.max(B.v, 3), dx = px - q.x - s * on, dz = pz - q.z - c * on; if (Math.abs(dx * c - dz * s) < q.w + .6 && Math.abs(dx * s + dz * c) < q.l + .8) return a; } } return Infinity; };
  // is something coming, from behind or the other way, that'd be here within 5 s? Pete lets it past before turning round in the road
  const coming = things => things.some(q => { const dx = B.x - q.x, dz = B.z - q.z, d = Math.hypot(dx, dz), v = (Math.sin(q.h) * dx + Math.cos(q.h) * dz) * q.v / (d || 1); return v > 1.5 && d < 60 && (d - 6) / v < 5; });
  // and is something about to come past, going the same way? Then it's right over to the edge
  const passing = (things, h) => things.some(q => { const dx = q.x - B.x, dz = q.z - B.z, along = dx * Math.sin(h) + dz * Math.cos(h); return !q.foot && q.v > B.v + 1 && Math.cos(q.h - h) > .7 && along < 4 && along > -Math.max(12, (q.v - B.v) * 4) && Math.abs(dx * Math.cos(h) - dz * Math.sin(h)) < 6; });
  // (round it on the road side mostly; on to the grass for something coming the other way in Pete's lane)
  const OVER = [0, -.5, -.9, -1.3, -1.8, -2.3, .5, 1, 1.5, 2], OFF = [0, .5, 1, 1.5, 2, 2.5], headOn = (things, h) => things.some(q => { const dx = q.x - B.x, dz = q.z - B.z, along = dx * Math.sin(h) + dz * Math.cos(h); return q.v > 2 && Math.cos(q.h - h) < -.5 && along > 0 && along < 80 && Math.abs(dx * Math.cos(h) - dz * Math.sin(h)) < 3.5; });

  // what Pete says to you, a line at a time: { lines, i, till, foot, s (where to pull up) }
  const start = (foot, at) => { const out = B.s < W.half; chat = { i: 0, till: 0, foot, s: at, lines: foot ? [HELLO, out ? SAYS.nest : SAYS.flat, SAYS.more[more++ % SAYS.more.length], SAYS.bye] : [HELLO, SAYS.past[more++ % SAYS.past.length]] }; chat.till = performance.now() + 4600; };
  const done = now => { chat = null; quiet = now + 45000; };
  const hide = () => { if (P.on) { P.on = false; for (let i = 0; i < ORDER.length; i++) H.setMatrix(i, AWAY); } chat = null; if (!tag.hidden) tag.hidden = true; says?.hide(); };

  const tick = () => { const c = m.getCamera?.(), F = kit.fly(); if (!c || !F) return; const now = performance.now(), dt = clamp((now - last) / 1000, 0, .1); last = now;
    if (meet && !kit.loading() && T.walk && !T.tween) { meet = false; const at = P.meet(); if (at) T.startAt?.(at); }
    if (Math.hypot(c.x - MID[0], c.z - MID[1]) > REACH) { if (P.on) hide(); return; }
    const on = due(); if (!P.on) { const [x, z] = W.at(on); if (Math.hypot(x - c.x, z - c.z) > NEAR) return; Object.assign(B, { s: on, v: W.pace(on), off: 0, to: 0, y: null, stop: 0, wave: 0, roll: 0 }); P.on = true; block = Infinity; lookAt = 0; }
    const [x0, z0, h0] = W.at(B.s), you = T.walk && !T.car?.in && !F.drive && !kit.busy() ? F.pos : null, ride = T.car?.in ? T.car.pose?.() : null;
    // five times a second: what's ahead, and which way round it. In a U-turn it only stops
    if (now > lookAt) { lookAt = now + 200; const things = about(), turning = W.turning(B.s) || W.turning(B.s + 9); let best = Infinity;
      if (turning) { B.to = 0; best = clear(0, things); } else { const home = passing(things, h0) ? .4 : 0; if (clear(home, things) === Infinity) B.to = home; else if ((best = clear(B.to, things)) < Infinity) for (const o of headOn(things, h0) ? OFF : OVER) { const a = clear(o, things); if (a > best) { best = a; B.to = o; if (a === Infinity) break; } } }
      if (!W.turning(B.s) && W.turning(B.s + 7) && coming(things)) best = Math.min(best, 4); block = best;
      // you, on foot by the road and in front: pull up beside you for a chat. In something: a word as you go by
      if (!chat && now > quiet && !turning) { const fx = Math.sin(h0), fz = Math.cos(h0);
        if (you && Math.abs(you.y - B.y) < 6) { const dx = you.x - x0, dz = you.z - z0, ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 6.5 && ahead < 34 && side < 9 && !W.turning(B.s + ahead)) start(true, B.s + ahead - 5.2); else if (Math.hypot(dx, dz) < 4) start(true, B.s + 5); }
        else if (ride && Math.hypot(ride.x - x0, ride.z - z0) < 22 && Math.abs((ride.y ?? B.y) - B.y) < 6) start(false); } }
    if (chat && now > chat.till && (!chat.foot || B.v < .4 || chat.i)) { chat.i++; chat.till = now + (chat.i === chat.lines.length - 1 ? 2600 : 5000); if (chat.i >= chat.lines.length) done(now); }
    if (chat?.foot && chat.i < chat.lines.length - 1 && (!you || Math.hypot(you.x - x0, you.z - z0) > 40 || chat.i && Math.hypot(you.x - x0, you.z - z0) > 14)) { if (you) { chat.i = chat.lines.length - 1; chat.till = now + 2600; } else done(now); }
    // how fast: the clock's pace, a bit quicker or slower till Pete's where it says; braking for what's in the way, or to pull up by you
    const gap = mod(on - B.s + W.S / 2, W.S) - W.S / 2, away = Math.hypot(x0 - c.x, z0 - c.z); if (Math.abs(gap) > 120 && away > 70 && (x0 - c.x) * -Math.sin(c.yaw) + (z0 - c.z) * -Math.cos(c.yaw) < 0) { B.s = on; B.v = W.pace(on); B.off = B.to = 0; B.y = null; }  // (well behind, and you can't see: on to where the clock has it)
    let want = W.pace(B.s + B.v * .3) * clamp(1 + gap / 60, .5, 1.3); if (block < Infinity) want = Math.min(want, Math.sqrt(5 * Math.max(0, block - 2.6))); if (chat?.foot && chat.i < chat.lines.length - 1) want = Math.min(want, Math.sqrt(4 * Math.max(0, mod(chat.s - B.s + W.S / 2, W.S) - W.S / 2))); if (want < .25) want = 0;
    const was = B.v; B.v = Math.max(0, B.v + clamp(want - B.v, -4.5 * dt, 1.5 * dt)); B.s = mod(B.s + B.v * dt, W.S); const side = clamp(B.to - B.off, -1.3 * dt, 1.3 * dt) * Math.min(1, B.v / 2); B.off += side;
    const [x, z, hh] = W.at(B.s), px = x + Math.cos(hh) * B.off, pz = z - Math.sin(hh) * B.off, h = hh + clamp(side / Math.max(.05, B.v * dt), -.16, .16), fx = Math.sin(h), fz = Math.cos(h);
    // the wheels on the road, front and back; leaning into a bend; the pedals going round but when Pete's braking or barely moving
    { const a = ground(px + fx * BIKE.front, pz + fz * BIKE.front), b = ground(px + fx * BIKE.rear, pz + fz * BIKE.rear), y = mix(b, a, -BIKE.rear / (BIKE.front - BIKE.rear)) + .012, tip = Math.atan2(a - b, BIKE.front - BIKE.rear), k = B.y == null ? 1 : Math.min(1, dt * 14); B.y = B.y == null ? y : mix(B.y, y, k); B.tip = mix(B.tip, tip, k); }
    const bend = wrap(W.at(B.s + 1.5)[2] - W.at(B.s - 1.5)[2]) / 3, halt = B.v < .5 && want < .5 ? 1 : 0; B.stop = clamp(B.stop + (halt ? dt : -dt) / .55, 0, 1); B.roll += (clamp(-bend * B.v * B.v / 9.8, -.35, .35) * (1 - B.stop) + .07 * ease(B.stop) - B.roll) * Math.min(1, dt * 6);
    B.wheel = mod(B.wheel + B.v * dt / BIKE.wheel, TAU); if (B.v > .6 && B.v >= was - .4 * dt) B.crank = mod(B.crank + clamp(B.v, 2, 9) * dt * TAU / 5.4, TAU); else if (B.stop && B.stop < 1) B.crank += wrap(2.55 - B.crank) * Math.min(1, dt * 5);  // (5.4 m to a turn of the pedals: about 85 a minute)
    // looking at you when you're near, and a wave as Pete says hello
    const dx = c.x - px, dz = c.z - pz, flat = Math.hypot(dx, dz), to = wrap(Math.atan2(dx, dz) - h), near = flat > .5 && flat < 24 && Math.abs(to) < 1.9; B.look[0] += ((near ? clamp(to, -1.25, 1.25) : 0) - B.look[0]) * Math.min(1, dt * 5); B.look[1] += ((near ? clamp(Math.atan2(c.y - B.y - 1.6, flat), -.3, .4) : 0) - B.look[1]) * Math.min(1, dt * 5);
    B.wave = clamp(B.wave + (chat && (chat.i === 0 && now > chat.till - 4300 && now < chat.till - 1700 && B.v < PACE * 1.1 || chat.foot && chat.i === chat.lines.length - 1) ? dt : -dt) / .35, 0, 1);
    B.x = px; B.z = pz; Object.assign(P.body, { x: px, y: B.y, z: pz, h, v: B.v }); if (away > 60 && now - drawn < 30) return; drawn = now;
    const M = pose({ x: px, y: B.y, z: pz, h, tip: B.tip, roll: B.roll, wheel: B.wheel, crank: B.crank, stop: ease(B.stop), wave: B.wave, look: B.look }, now / 1000 % 1000); for (let i = 0; i < M.length; i++) H.setMatrix(i, M[i]);
    if (chat && says) says.show(chat.lines[chat.i], c, m.fov ? m.fov() : 60, px, B.y + 2.02, pz); else says?.hide();
    const spot = !chat && away < 70 ? seen(c, px, B.y + 1.98, pz) : null, where = spot ? `translate(${spot[0]}px, ${spot[1]}px) translate(-50%, -100%)` : ""; if (tag.hidden !== !spot) tag.hidden = !spot; if (spot && where !== moved) tag.style.transform = moved = where; };
  // where a spot is on the screen, or null behind you (as the other locals' names)
  const seen = (c, x, y, z) => { const w = box.clientWidth, h = box.clientHeight, f = 1 / Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), cp = Math.cos(c.pitch), A = [-Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp], X = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], Y = cross(X, A), d = [x - c.x, y - c.y, z - c.z], far = dot(d, A); return far < 1 ? null : [Math.round(w / 2 + dot(d, X) / far * f * h / 2), Math.round(h / 2 - dot(d, Y) / far * f * h / 2)]; };
  P.frame = () => { if (P.dead) return; try { tick(); } catch (e) { P.dead = true; P.on = false; tag.hidden = true; says?.hide(); console.warn("Inverloch: Pete stopped", e); } };  // (never the whole town with them)
  // where to stand to meet Pete, wherever that is just now: on the grass a little way ahead, facing the bike as it comes, so that it's in a phone's narrow view all the way in. [x, z, yaw, pitch]
  P.meet = () => { const s0 = P.on ? B.s : due(); for (let a = 30; a < 400; a += 6) { if (W.turning(s0 + a) || W.turning(s0 + a - 8) || W.turning(s0 + a + 4)) continue; const [x, z, h] = W.at(s0 + a), px = x + Math.cos(h) * 1.6, pz = z - Math.sin(h) * 1.6; if (T.invStatic?.depth?.(px, pz, h, .5, .5) > 0) continue; const [bx, bz] = W.at(s0 + a - 9); quiet = 0; chat = null; return [px, pz, Math.atan2(px - bx, pz - bz), -.04]; } return null; };
  P.dispose = () => { P.dead = true; P.on = false; tag.remove(); says?.remove(); try { H.remove(); } catch {} }; P.B = B; return P; }
