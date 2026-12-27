// The foreshore along Ramsey Boulevard, from the fitness stop down to Pensioners Point (Rod, 27 December 2026, with 127 photos: "Ramsey Blv, Bush, beach & tracks to Pensioners Point"): the bush between
// the shared path and the sand, the three numbered tracks through it to the beach (24, 23 and 22), the old path behind the dunes that joins the first two, the lawn with its old gums, and the gravel where
// people park. It was open lawn all the way to the sand here, with a few trees on it.
//
// Where things are: the edges of the bush, the big trees and the cars' gravel are off the state's aerial photo, to about a metre. The tracks run under the trees, so they go by where each photo was taken (his
// phone was out by up to 5 m in there) and by where each comes out on the sand. The town's own shared path is kept, 1 to 3 m from the real one, and everything beside it is measured from it.
//
// Guesses: which bush stands where, and how high the trees are; how the tracks bend between two photos; what's on the seaward side of the old path; where the tussocks are.
// Left out: everybody in the photos, their cars' number plates, and the small print on the signs.
//
// The town's own places: metres, x to the east and z to the south.
import { inside, line, toLine, clear, four } from "./inverloch-kit.mjs?v=12";
import { scrub, beside, HUES, KINDS } from "./inverloch-scrub.mjs?v=1";

// the shared path, down the middle (town.json's), from the fitness stop to the big cypress
export const PATH = [[-206.5, -65.6], [-220.9, -52.7], [-237.8, -41.7], [-244.1, -35.3], [-259.8, -12.2], [-273.4, 11.3], [-275.7, 28.9], [-288.4, 55.9], [-299.3, 80.7], [-305.3, 92.3]];
const ROAD = [[-240, -73.1], [-259.7, -46.4], [-264.5, -39], [-269.5, -29.9], [-273.6, -21.5], [-280.5, -3.1], [-294, 37.6], [-298.7, 49.7], [-306.9, 68], [-313.7, 81], [-321.3, 94.1]];
// ---- the tracks, from the middle of the shared path out on to the sand; `old`: the sealed path behind the dunes, from 24 round to 23; `out`: from the gap in its rail to the beach
export const WAYS = {
  n24: [[-228, -48.1], [-226.3, -46.3], [-220, -42.9], [-211.5, -39.8], [-203, -37.9], [-196.6, -35.7], [-191.6, -32.5], [-186.4, -28.4], [-181.4, -24.4]],
  old: [[-193.8, -33.6], [-197, -29.2], [-200.6, -24.6], [-204.8, -20.4], [-210.6, -15.2], [-216.8, -10.2], [-223, -5.2], [-228.6, -.4], [-234.2, 5], [-239.4, 9.5]],
  n23: [[-269.7, 4.9], [-267.7, 5.6], [-261.8, 6.9], [-254, 8.5], [-246.4, 9.7], [-239.4, 9.5]],
  out: [[-234.2, 5], [-230.6, 7], [-225.4, 9], [-218, 11.6]],
  n22: [[-289.3, 57.9], [-287.2, 58.1], [-281.6, 58.8], [-276.4, 59.5], [-272.4, 60.1], [-268.4, 61], [-262.8, 62.7], [-255.4, 65.7], [-246.4, 69.6]],
};
const far = (P, p) => { let best = 1e9, at = 0, l = 0; for (let i = 0; i + 1 < P.length; i++) { const Q = line(P[i], P[i + 1]), u = Math.max(0, Math.min(Q.L, (p[0] - P[i][0]) * Q.u[0] + (p[1] - P[i][1]) * Q.u[1])), q = Q.at(u), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best) { best = d; at = l + u; } l += Q.L; } return at; };   // (how far along a line the nearest spot to p is)
const part = (P, a, b) => { const out = []; let l = 0; for (let i = 0; i + 1 < P.length; i++) { const Q = line(P[i], P[i + 1]), u = Math.max(0, a - l), v = Math.min(Q.L, b - l); if (v - u > .05) { if (!out.length) out.push(Q.at(u)); out.push(Q.at(v)); } l += Q.L; } return out; };   // (a line from a to b, in metres along it)
const long = P => P.slice(1).reduce((s, p, i) => s + line(P[i], p).L, 0), back = P => [...P].reverse();
// ---- the edges of the bush, each walked with it on your left. 1: along the shared path; 2 and 4: along the tracks; 3: by the sand
const OFF = 1.95, SIDE = beside(PATH, -OFF), gate = n => far(SIDE, WAYS[n][1]), T = { n24: 1.2, n23: 1.35, n22: 1.3 };
const north = (n, a, b) => part(beside(WAYS[n], -T[n]), a, b), south = (n, a, b) => back(part(beside(WAYS[n], T[n]), a, b));
const END24 = 45.2, END23 = 31.4, END22 = 21.4, WEST = [[-188, -39], [-206, -48], [-212, -57.4]];   // (WEST: where the bush by 18A Ramsey Boulevard ends)
export const EDGE = {
  a1: part(SIDE, far(SIDE, [-211.2, -59]), gate("n24") - 1.45), a2: [...north("n24", 2.5, 36.6), [-190.6, -34.2]], a3: [[-190.4, -34.4], [-188.4, -36.6], [-188, -39]],
  b1: part(SIDE, gate("n24") + 1.45, gate("n23") - 1.5), b2: north("n23", 2.6, END23 - 1), b3: back(part(beside(WAYS.old, 1.65), 2.4, long(WAYS.old) - 1.4)), b4: south("n24", 2.5, END24 - 7.4),
  d1: part(SIDE, gate("n23") + 1.5, gate("n22") - 1.5), d2: north("n22", 2.6, END22), d3: [[-268, 59.4], [-262.8, 61], [-258.4, 59.8], [-256.2, 55.4], [-253, 51], [-250.6, 46], [-248.8, 41.6], [-245.4, 37.4], [-243.2, 32.4], [-240.8, 28], [-239, 23.6], [-235.4, 21.4], [-234.4, 17], [-235.8, 13.4], [-238.6, 11.2]], d4: south("n23", 2.6, END23 - .6),
  e1: part(SIDE, gate("n22") + 1.5, far(SIDE, [-301.6, 88.6])), e2: [[-301, 89.6], [-296.8, 94.4], [-293.6, 101.4], [-292, 107.4]], e3: [[-292, 107.4], [-289.8, 104], [-287, 99], [-282.6, 96.6], [-277, 93], [-272.6, 87.6], [-271.2, 83.6], [-268.8, 79.6], [-266.6, 75], [-267, 71], [-266, 68.4], [-266.6, 65], [-268, 62.8]], e4: south("n22", 2.6, END22),
};
const ring = (...L) => L.flat().filter((p, i, A) => !i || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > .05);
export const BUSH = { a: ring(EDGE.a1, EDGE.a2, EDGE.a3, WEST.slice(1)), b: ring(EDGE.b1, EDGE.b2, EDGE.b3, EDGE.b4), d: ring(EDGE.d1, EDGE.d2, EDGE.d3, EDGE.d4), e: ring(EDGE.e1, EDGE.e2, EDGE.e3.slice(1), EDGE.e4) };
const inBush = (x, z) => Object.values(BUSH).some(r => inside(r, x, z));
// ---- the trees on the lawn: x, z, how high, how wide (half), how thick the trunk. `cut`: the old one right beside the path, with a limb as thick as you are sawn off over it
export const LAWN = { cut: [-251.7, -28.2, 12.5, 5.4, .52], big: [-260.6, -33.3, 13.6, 6, .6], bent: [-260, -21.9, 8.4, 3.6, .34], tall: [-258.6, -40.4, 14, 3.8, .28], thick: [-254.2, -42.6, 14.6, 4.6, .44], far: [-244.4, -54.2, 15, 5.4, .4] }, CYPRESS = [-228, -70], DEAD = [-218.6, -74.6];
// (and those that stand up out of the bush)
export const TALL = [[-220.4, -39.4, 12.5, 4.8, "olive"], [-235.4, -35.6, 8.8, 4.4, "olive"], [-208.4, -32.2, 8, 4.2, "tea"], [-245.4, -20.6, 9.6, 4.4, "olive"], [-225.4, -14.8, 8.8, 4.8, "tea"], [-252.4, -2.6, 11.4, 4.8, "olive"], [-237.4, -8, 8, 4.2, "tea"],
  [-263, 13.6, 11, 5.4, "olive"], [-270.4, 32.4, 12, 5.8, "olive"], [-262.8, 44.6, 8.4, 4.4, "dark"], [-279.6, 48.6, 10, 4.8, "olive"], [-279.8, 70.4, 9.2, 4.8, "olive"], [-288.4, 74.6, 9.4, 4.2, "tea"], [-291.6, 86, 8.6, 4.6, "olive"]];
export const YOUNG = [[-233.8, -60.8], [-235, -55.6], [-228.6, -58], [-237.4, -51.4], [-241.6, -47.4], [-256.4, -13.6], [-263.8, -17.4], [-249, -40.4]];
// ---- posts: the black ones with pointed tops, and weathered timber along the edge of the road
export const BLACK = [...Array.from({ length: 14 }, (_, i) => [-270.9 + i * .165, 2.6 - i * 1.5]), ...Array.from({ length: 7 }, (_, i) => [-239.6 + i * .82, -56.2 - i * 1.65])];
export const TIMBER = Array.from({ length: 11 }, (_, i) => part(beside(ROAD, -5.7), 0, 34.5 + i * 2.55).at(-1));
export const NAME = [-270.6, -9.6], BLUE = [-265.9, -9.4], SHARED = [-266, -.3], FORTY = [-264.2, -25.6];
// ---- the gravel people park on, either side of the grass; the hedge and the two posts at its end; the tussocks between the cars and the path
const edge = o => beside(ROAD, -o), strip = o => beside(PATH, o), between = (z0, z1) => { const A = strip(3.2), B = edge(4.2), cut = (P, z) => { for (let i = 0; i + 1 < P.length; i++) if ((P[i][1] - z) * (P[i + 1][1] - z) <= 0) { const t = (z - P[i][1]) / (P[i + 1][1] - P[i][1]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, z]; } }; const run = P => [cut(P, z0), ...P.filter(p => p[1] > z0 + .3 && p[1] < z1 - .3), cut(P, z1)]; return [...run(A), ...back(run(B))]; };
export const GRAVEL = [[[-272.2, -1], [-272.8, 4], ...between(-1, 18.5).slice(1)], between(41, 87)];
export const HEDGE = [[-292.1, 57.2], [-296.2, 66.2]];
export const gone = () => false;
export const noPeople = (x, z) => x > -312 && x < -180 && z > -80 && z < 112 && (inBush(x, z) || Object.values(LAWN).some(p => Math.hypot(x - p[0], z - p[1]) < 1.6) || toLine(HEDGE, x, z) < 1.3);
// (what the model has there comes out by convex rings. One with a dent in it takes out nothing at all)
export const clearings = [[[-212, -57.4], [-206, -48], [-188, -39], [-184, -33], [-184, -26], [-196, -22], [-222, -38], [-227, -46.4]], [[-226.5, -47], [-196, -26], [-206, -12], [-236, -24], [-243, -33.6], [-237, -40]], [[-243.4, -33], [-206, -14], [-222, 3], [-262, -5], [-258.4, -11.4]], [[-260, -8.6], [-222, 0], [-214, 6], [-214, 16], [-234, 24], [-271.8, 12.6]],
  [[-271.8, 12.6], [-232, 14], [-236, 26], [-248, 44], [-273.8, 29]], [[-273.8, 29], [-242, 30], [-253, 54], [-260, 62], [-286.8, 57]], [[-286.8, 57], [-256, 58], [-264, 72], [-271, 88], [-297.4, 80]], [[-297.4, 80], [-268, 76], [-276, 95], [-290, 106], [-300.4, 100], [-302.6, 90]],
  [[-266, -52], [-240, -60], [-240, -50], [-246.6, -36.6], [-262, -13], [-266, -22]], [[-236, -80], [-216, -80], [-216, -62], [-236, -62]]].flatMap(r => clear(r)).concat(clear([[-272.2, -13.9], [-262.4, -13.9], [-261.7, -10.8], [-272.6, -10.4]]).map(c => ({ ...c, roads: true })));

const text1 = (s, w0) => (g, w, h, { box, text }) => { box("#2d4c8c", 0, 0, w, h); text(s, w / 2, h * .54, h * .8, w * w0, "#e8ebee"); };
export const art = {
  // a wire fence that's all dead vines: a tangle of brown, thick at the foot, ragged on top
  vine: [2.4, .9, 48, (g, w, h, { rnd }) => { g.lineCap = "round"; for (let i = 0; i < 900; i++) { const x = rnd() * w, top = h * (.12 + .1 * Math.sin(x * .11) + .07 * Math.sin(x * .31 + 2)), y = h - Math.pow(rnd(), .8) * (h - top), a = (rnd() - .5) * 2.6 + 1.57, l = 2 + rnd() * 5; g.strokeStyle = ["#7d6550", "#94795e", "#a98f70", "#665240", "#b8a07f", "#8a6f56"][Math.floor(rnd() * 6)]; g.lineWidth = .8 + rnd(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (rnd() - .5) * 3, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, Math.min(h, y + Math.sin(a) * l)); g.stroke(); } }, true, 1],
  hillside: [.84, .19, 84, (g, w, h, { box, text }) => { box("#dfe2e2", 0, 0, w, h); text("HILLSIDE AV", w / 2, h * .54, h * .72, w * .9, "#2b3138"); }, false, 1],
  n24: [.14, .14, 100, text1("24", .8), false, 1], n23: [.14, .14, 100, text1("23", .8), false, 1], n22: [.14, .14, 100, text1("22", .8), false, 1],
};
// (names of our own, so nobody else's bushes change colour)
Object.assign(HUES, { rail: [.5, .55, .4], pathside: [.6, .7, .48] }); Object.assign(KINDS, { byPath: ["pathside", "fresh", "leaf", "tea", "salt"], inTrack: ["rail", "tea", "tea", "dark", "olive"], bySand: ["fresh", "leaf", "tea", "olive"] });

export const SEED = 41;
export function build(K) {
  const { ground, small, rgb, solid } = K;
  // Two cut-outs that cross at a very small angle flicker where they do, so each is held up to the ones near it as it's stood up, and turned 3 degrees, or 6, if it's nearly in line with one (as by the Angling Club)
  const stood = new Map(), up3 = (a, b, d) => { const p = b.map((v, i) => v - a[i]), q = d.map((v, i) => v - a[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); }, cell = (x, z) => Math.floor(x / 4) + "," + Math.floor(z / 4);
  const stands = (name, a, b, c, d, k) => { const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, near = []; for (const i of [-4, 0, 4]) for (const j of [-4, 0, 4]) near.push(...stood.get(cell(mx + i, mz + j)) || []); const w = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2 + .3; let Q = [a, b, c, d], n;
    for (let t = 0; t < 9; t++) { n = up3(Q[0], Q[1], Q[3]); if (!near.some(o => Math.hypot(o.x - mx, o.z - mz) < w + o.w && Math.abs(n[0] * o.n[0] + n[1] * o.n[1] + n[2] * o.n[2]) > .999 && (D => Math.min(...D) < .004 && Math.max(...D) > -.004)(Q.map(p => o.n[0] * (p[0] - o.p[0]) + o.n[1] * (p[1] - o.p[1]) + o.n[2] * (p[2] - o.p[2]))))) break; const e = (t % 2 ? -1 : 1) * .055 * (t + 1), C = Math.cos(e), S = Math.sin(e); Q = Q.map(([x, y, z]) => [mx + (x - mx) * C - (z - mz) * S, y, mz + (x - mx) * S + (z - mz) * C]); }
    const key = cell(mx, mz); (stood.get(key) || stood.set(key, []).get(key)).push({ x: mx, z: mz, w, n, p: Q[0] }); K.pic(name, ...Q, k); };
  const G = scrub({ ...K, pic: stands }, { seed: SEED }), { span, rnd, pick } = G, up = ([x, z], h) => [x, ground(x, z) + h, z], many = k => Math.round(k * (small ? .6 : 1)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // (a strip between two lines beside a path, as four-cornered pieces; and the same with an edge that wanders)
  const band = (kind, P, o0, o1, h) => { const A = beside(P, o0), B = beside(P, o1); for (let i = 0; i + 1 < A.length; i++) K.lay(kind, [A[i], A[i + 1], B[i + 1], B[i]], h); }, SAND = 0xdbd8bb, GALV = 0x9aa0a3, WOOD = 0x9a8f7d, POST = 0x8d8270;

  // ==== the ground: dark litter under the bush, brown bark by the path and down the tracks, sand where they come out, the old path's grey seal, dry grass on the bank below its rail, and the gravel
  for (const R of Object.values(BUSH)) K.lay(0x4d4334, R, .002);
  { const S = part(PATH, far(PATH, [-212, -60.6]), far(PATH, [-302.4, 86.8])); band("bark", S, -1.2, -2.5, .006); }
  band("bark", part(WAYS.n24, 2, 24), -1.4, 1.4, .012); band(0xc4b597, part(WAYS.n24, 24, 40), -1.45, 1.45, .012); band("bark", part(WAYS.n23, 2, 32.5), -1.5, 1.5, .012); band("bark", WAYS.old, -1.5, 1.9, .012); band(0xb9aa8c, part(WAYS.n22, 2, 20), -1.45, 1.45, .012);
  band(SAND, part(WAYS.n24, 40, 56), -2.4, 2.4, .012); band(SAND, part(WAYS.out, 1.2, 18), -1.7, 1.7, .012); band(SAND, part(WAYS.n22, 20, 50), -1.6, 1.6, .012);
  band(0x8f8b83, WAYS.old, -.72, .72, .03); for (const n of ["n24", "n23", "n22"]) { const [a, b] = WAYS[n], Q = line(a, b), P = (u, o) => Q.at(u, o); K.lay("concrete", [P(1.1, -2.1), P(1.1, 2.1), P(3.2, .85), P(3.2, -.85)], .02); }
  for (const R of GRAVEL) K.lay("gravel", R, .004);

  // ==== the bush. An edge of it is a low face, thick to the ground, with a dark sheet behind so you can't see through; behind that, by the path and by the sand, a row of round bushes, no two the same height
  const dome = (on, { h, kind, gap = 3.2, back = 1.7, r = 2.2 }) => G.walk(on, small ? gap * 1.25 : gap, (p, n) => { const k = span(.8, 1.18), o = back + span(-.25, .4); G.alone(p[0] - n[0] * o, p[1] - n[1] * o, r * span(.88, 1.12), h * k, pick(KINDS[kind]), span(.82, 1.04)); }, span(.8, 1.8));
  const side = (n, h, kind, { step = 1.75, top = 2.35, ...more } = {}) => { G.face(EDGE[n], { h: Math.min(top, h * .72), kind, step, dark: 1.9 }); if (more.domes !== 0) dome(EDGE[n], { h, kind, ...more }); };
  side("a1", 3.5, "byPath"); side("b1", 3.8, "byPath", { r: 2.4, back: 1.9 }); side("d1", 4, "byPath", { r: 2.4, back: 1.9 }); side("e1", 3.3, "byPath");
  for (const [n, h] of [["a2", 3], ["b2", 3], ["b4", 3], ["d4", 2.9]]) side(n, h, "inTrack", { step: 2, gap: 4.2, r: 1.9, back: 1.8 }); side("b3", 2.5, "inTrack", { step: 1.9, domes: 0 }); side("d2", 2.6, "inTrack", { step: 2, gap: 4 }); side("e4", 2.6, "inTrack", { step: 2, gap: 4 });
  side("a3", 2.6, "bySand", { gap: 2.6 }); side("d3", 3.2, "bySand", { step: 2, r: 2.5, back: 1.9 }); side("e2", 1.9, "bySand", { step: 1.9, r: 1.4, back: 1.3, gap: 2.8 }); side("e3", 2.5, "bySand", { step: 2, r: 2 });
  // (you can't walk into it)
  for (const e of Object.values(EDGE)) for (let i = 0; i + 1 < e.length; i++) { const Q = line(e[i], e[i + 1]); if (Q.L > .1) K.wallIn(four(Q, 0, Q.L, -.7, -.35)); }
  // `sheet`: a cut-out of any place's, standing at p and facing n: how wide, how high, how far off the ground its foot is, what's left of its colours, and how far its top leans out
  const sheet = (name, [x, z], n, w, h, y, k, lean = 0) => { const u = [n[1], -n[0]], s = rnd() < .5 ? -1 : 1, g = ground(x, z) + y, P = (e, t) => [x + u[0] * w / 2 * e * s + n[0] * lean * t, g + h * t, z + u[1] * w / 2 * e * s + n[1] * lean * t]; stands(name, P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), k); }, tilt = (n, a) => [n[0] * Math.cos(a) - n[1] * Math.sin(a), n[0] * Math.sin(a) + n[1] * Math.cos(a)];
  // the wire fence along the path, thick with dead vines
  for (const [a, b] of [[[-232.4, -43.6], [-257.4, -12.6]], [[-268.6, 6.4], [-272, 15]], [[-289.6, 63], [-301, 88.4]]]) G.walk(part(SIDE, far(SIDE, a), far(SIDE, b)), small ? 2.7 : 2.05, (p, n) => { const k = span(.84, 1.06); sheet("vine", [p[0] + n[0] * .2, p[1] + n[1] * .2], tilt(n, span(-.12, .12)), span(2.3, 2.7), span(.8, 1.05), -.1, [k, k, k]); });

  // ==== the tea-trees that lean over the tracks and the old path, so you walk down a tunnel: a bent grey trunk from the bush beside you, a flat dark crown over your head, and sprays hanging off it
  const arch = ([x, z], n, o, h) => { const g = ground(x, z), P = (d, y, e = 0) => [x + n[0] * d - n[1] * e, g + y, z + n[1] * d + n[0] * e], e = span(-1, 1), hex = pick([0x6f6354, 0x7d7060, 0x5f5548]), r = span(.09, .14); K.limb(P(-o - .5, -.2, e), P(-o + .1, h * .52, e * .6), r, r * .8, hex); K.limb(P(-o + .1, h * .52, e * .6), P(-.2, h * .95, 0), r * .8, r * .5, hex); if (!small) K.limb(P(-o + .1, h * .52, e * .6), P(-o + 1, h * 1.1, e + 1.6), r * .6, r * .25, hex, .9);
    const c = P(span(-.7, .3), h + .55, span(-.4, .4)), R = span(1.7, 2.3); K.leaves(...c, R, .6, pick([0x36402a, 0x2f3825, 0x3e4a30]), { rough: .3, n: 5 }); for (let i = 0; i < (small ? 2 : 4); i++) { const t = span(0, .8) + i * 6.283 / (small ? 2 : 4), m = [Math.cos(t), Math.sin(t)]; sheet(i % 2 ? "ripple.clump" : "gladeBush.top", [c[0] + m[0] * R * .62, c[2] + m[1] * R * .62], m, span(2.4, 3.2), span(1.5, 2.1), h - .75 + g - ground(c[0] + m[0] * R * .62, c[2] + m[1] * R * .62), HUES[pick(["rail", "tea", "olive"])].map(v => v * span(.9, 1.1)), -.3); } };
  const over = (P, a, b, step, o, h, one = 0) => { let i = 0; G.walk(part(P, a, b), small ? step * 1.35 : step, (p, n) => { const k = one || (i++ % 2 ? 1 : -1); arch(p, [n[0] * k, n[1] * k], o, span(h, h + .5)); }); };
  over(WAYS.n24, 7, 38, 4.4, 1.7, 2.9); over(WAYS.n23, 5, 29, 4.4, 1.8, 2.9); over(WAYS.old, 4, long(WAYS.old) - 2, 4.3, 2.1, 2.8, -1); over(WAYS.n22, 4, 13, 4.6, 1.8, 2.9);

  // ==== the trees that stand up out of the bush, and the middles of it, for when you look down on them or in from the sand: plain crowns, higher the further in
  for (const [x, z, h, w, hue] of TALL) G.tree(x, z, h, w, { hue, bark: pick([0x9a8f80, 0x857a6c, 0x6f6557]), trunks: 2, n: small ? 4 : 6, r: .2, from: .44 });
  const HIGH = { a: 4.2, b: 6.4, d: 6.2, e: 5 }, DARK = [0x35442a, 0x3f5230, 0x2e3b25, 0x4a5c33, 0x454f35];
  for (const [n, R] of Object.entries(BUSH)) { const S = small ? 7 : 5.8, xs = R.map(p => p[0]), zs = R.map(p => p[1]), rim = [...R, R[0]]; let j = 0; for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += S * .87, j++) for (let x = Math.min(...xs) + (j % 2) * S / 2; x < Math.max(...xs); x += S) { const X = x + span(-.9, .9), Z = z + span(-.9, .9), r = S * span(.54, .66), d = inside(R, X, Z) ? toLine(rim, X, Z) : 0; if (d < r + .4 || G.lumps.some(l => Math.hypot(l[0] - X, l[1] - Z) < (l[2] + r) * .5) || TALL.some(t => Math.hypot(t[0] - X, t[1] - Z) < 1.6)) continue; const h = 3.1 + (HIGH[n] - 3.1) * Math.min(1, (d - 3) / 7) * span(.85, 1.15); G.lump(X, Z, r, h * .46, h * .46, pick(DARK), 6); } }

  // ==== the lawn's old gums: a trunk, arms out to the sides, and leaves in clumps at the ends of them. `limbs`: the arms that were sawn off, [which way, how high, how long, how thick]
  const gum = ([x, z, h, wide, r], { lean = [0, 0], a0 = 0, arms = 5, bark = 0x8a7a68, hue = "olive", fork = .4, limbs = [], head = 1.9 } = {}) => { const g = ground(x, z), P = (a, d, y) => [x + lean[0] * y / h + Math.cos(a) * d, g + y, z + lean[1] * y / h + Math.sin(a) * d], H = HUES[hue], dark = H.reduce((n, c, i) => n * 256 + Math.round(255 * c * [.34, .4, .3][i]), 0), top = P(a0, h * .02, h * fork);
    for (const [a, k] of [[a0 + 1, 1], [a0 + 3.1, .84], [a0 + 5.2, .92]]) { const f = P(a, r * .55, -.3), m = P(a, r * .3, h * fork * .55); K.limb(f, m, r * .82, r * .66, bark, k); K.limb(m, [top[0] + Math.cos(a) * r * .22, top[1], top[2] + Math.sin(a) * r * .22], r * .66, r * .52, bark, k); }
    for (const [a, y, l, q] of limbs) { const A = P(a, r * .3, y), B = P(a + .1, l * .55, y + .25), C = P(a + .04, l, y + .5); K.limb(A, B, q * 1.2, q, 0xa29480); K.limb(B, C, q, q * .92, 0xa89a86); K.leaves(...C, q * 1.25, q * 1.1, 0x7c6b59, { rough: .3, n: 5 }); K.limb(C, P(a - .12, l + .5, y + 1.5), q * .4, q * .16, 0xb0a28e); }
    for (let i = 0; i < arms; i++) { const a = a0 + i * 6.283 / arms + span(-.3, .3), hi = i % 2, d = wide * (hi ? .34 : .55), E = P(a, d, h * (hi ? span(.68, .75) : span(.56, .64))), T = P(a + span(-.3, .3), wide * (hi ? .5 : .86), h * (hi ? span(.88, .95) : span(.72, .82))), R = head * (hi ? 1.05 : 1); K.limb(top, E, r * .5, r * .32, bark, .97); K.limb(E, T, r * .32, r * .1, bark, .94); K.leaves(...T, R * .8, R * .5, dark, { rough: .22, n: 5 }); for (let j = 0; j < (small ? 3 : 4); j++) { const t = a + .4 + j * 6.283 / (small ? 3 : 4), m = [Math.cos(t), Math.sin(t)], q = [T[0] + m[0] * R * .6, T[2] + m[1] * R * .6]; sheet("ripple.clump", q, m, R * 1.95, R * 1.35, T[1] - R * .7 - ground(...q), H.map(v => v * span(.86, 1.06)), -R * .2); } }
    K.post(x, z, r * 1.25); };
  gum(LAWN.cut, { lean: [1.6, .8], a0: .4, arms: small ? 5 : 7, bark: 0x7f7060, fork: .36, limbs: [[-.55, 2.5, 3.1, .3]], head: 2 }); gum(LAWN.big, { a0: 2.2, arms: small ? 6 : 8, bark: 0x6d6258, fork: .24, head: 2.3 }); gum(LAWN.bent, { lean: [-1.7, 1], a0: 1, arms: 4, bark: 0x9a8d7c, limbs: [[2.6, 2.9, 1.7, .2], [.4, 3.6, 1.3, .16]], head: 1.6 });
  gum(LAWN.tall, { a0: .8, arms: 4, bark: 0xa79a88, fork: .55, head: 1.7 }); gum(LAWN.thick, { lean: [.9, -.7], a0: 3, arms: small ? 5 : 6, bark: 0x7a6b5b, head: 1.9 }); gum(LAWN.far, { a0: 1.7, arms: small ? 5 : 7, bark: 0xb0a594, fork: .42, head: 2.1 });
  // the bed of low bushes between them, round the feet of the two by the road
  for (const [x, z, r, h, hue] of [[-248.4, -38.4, 1.7, 1.3, "fresh"], [-246.4, -41.6, 1.9, 1.6, "leaf"], [-249.6, -42.4, 2, 2, "fresh"], [-245.4, -45.4, 1.8, 1.4, "leaf"], [-248.6, -46.4, 2.1, 2.3, "tea"], [-246, -49.4, 1.8, 1.7, "fresh"], [-250.4, -50, 1.9, 2.1, "leaf"], [-252, -46.2, 1.7, 1.8, "tea"], [-248.4, -52.4, 1.6, 1.3, "fresh"], [-251.4, -38.9, 1.6, 1.4, "leaf"]]) { G.alone(x, z, r, h, hue, 1.05); K.post(x, z, r * .7); }
  // the big cypress by the fitness stop: dark shelves of leaves, wide at the bottom, and the dead white one against it
  { const [x, z] = CYPRESS, g = ground(x, z), h = 17, wide = 7.6, N = 3; K.limb([x, g - .3, z], [x + .3, g + h * .5, z], .6, .42, 0x6a5a4c); K.limb([x + .3, g + h * .5, z], [x, g + h * .9, z], .42, .1, 0x5f5145); K.post(x, z, .8);
    for (let l = 0; l <= N; l++) { const f = l / N, y = h * (.2 + .74 * f), R = wide * Math.sqrt(1 - f * f * .93), n = Math.max(1, Math.round((small ? 5 : 6) * (1 - f * .8))); for (let i = 0; i < n; i++) { const a = l * 1.1 + i * 6.283 / n, d = n === 1 ? 0 : R * .6, w = R * (n === 1 ? .9 : .56) * span(.9, 1.12), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; K.leaves(X, g + y, Z, w, w * .42 + .5, pick([0x26301f, 0x2d3823, 0x222b1c]), { rough: .26, n: 6 }); if (n > 1) for (const e of small ? [-.4, .4] : [-.7, 0, .7]) { const m = [Math.cos(a + e), Math.sin(a + e)], q = [X + m[0] * w * .72, Z + m[1] * w * .72]; sheet("ripple.clump", q, m, w * 1.8, w * 1.05 + .6, g + y - w * .52 - ground(...q), [.19, .25, .165].map(v => v * span(.88, 1.1)), -w * .15); } } } }
  { const [x, z] = DEAD, g = ground(x, z); K.limb([x, g - .2, z], [x + .5, g + 3.4, z + .3], .26, .18, 0xb7b0a4); for (const a of [.5, 2.1]) { const c = Math.cos(a) * 3, n = Math.sin(a) * 3; stands("thompsonReserve.dead", [x + .5 - c, g + 2.2, z + .3 - n], [x + .5 + c, g + 2.2, z + .3 + n], [x + .5 + c, g + 9.4, z + .3 + n], [x + .5 - c, g + 9.4, z + .3 - n], [.95, .94, .92]); } K.post(x, z, .4); }
  // young trees, each between two stakes, some with a plastic sleeve
  YOUNG.forEach(([x, z], i) => { for (const s of [-.28, .28]) { K.beam(up([x + s, z], -.1), up([x + s, z], 1.35), .022, 0x8f7354); K.post(x + s, z, .06); } K.limb(up([x, z], 0), up([x, z], 1.5), .018, .008, 0x5d5448); if (i % 3 === 1) K.box([x, z], [1, 0], .3, .5, .3, ground(x, z), 0xb9c6c0); else for (const e of [.7, -.7]) G.card([x, z], [.7, e], .7, .9, .8, "clump", HUES.tea, .9); });

  // ==== the timber: two rails with a gap past them at the start of each track, and its sign: the beach's warnings, with its number under
  const hoop = (a, b) => { const Q = line(a, b); for (const u of [.07, Q.L - .07]) { const p = Q.at(u); K.box(p, Q.u, .14, 1.06, .14, ground(...p) - .15, POST); } for (const h of [.42, .88]) K.beam(up(Q.at(0), h), up(Q.at(Q.L), h), .055, WOOD); K.wallIn(four(Q, 0, Q.L, -.08, .08)); };
  for (const [n, flip] of [["n24", 1], ["n23", 1], ["n22", 1]]) { const [a, b] = WAYS[n], Q = line(a, b), P = (u, o) => { const p = Q.at(u); return [p[0] + Q.n[0] * o * flip, p[1] + Q.n[1] * o * flip]; }; hoop(P(2.15, .45), P(2.15, 1.75)); hoop(P(3.2, -.5), P(3.2, -1.5));
    const l = n === "n22" ? -1.75 : 1.95, c = P(n === "n22" ? 2 : 2.9, l), g = ground(...c), r = Q.n, F = K.on([c[0] - r[0] * .25, c[1] - r[1] * .25], [c[0] + r[0] * .25, c[1] + r[1] * .25], g), front = F.n[0] * Q.u[0] + F.n[1] * Q.u[1] < 0 ? F : K.on([c[0] + r[0] * .25, c[1] + r[1] * .25], [c[0] - r[0] * .25, c[1] - r[1] * .25], g); K.box(c, r, .07, 2.1, .07, g - .3, 0x8296a3); K.post(...c, .1); front.pic("pensioners.beach", 0, .5, 1.3, 2.16, .062); front.box(0, .5, .036, .05, 1.3, 2.16, 0x3f5d6e); front.pic(n, .18, .32, 1.08, 1.22, .05); }
}
