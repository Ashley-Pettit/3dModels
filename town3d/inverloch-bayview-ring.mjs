// The roundabout at Williams Street and Bayview Avenue: the three islands you come in past that aren't in front of the BP (that one's inverloch-bp-corner.mjs's, off Rod's photos), and the asphalt under all four and
// the paint round them. Ash, 29 December 2026: "Fix the blocks that lead into this roundabout". Two had a plain wedge standing in a triangle of grass, the third was only the grass, and the BP's had the
// town's old wedge on top of it. The paint was drawn again the same day: "this still doesn't feel quite right. Look at the lines with the concrete blocks", and "it could be the concrete or the lines that are out".
//
// Where they are, their shape, the ways through them and the lines are off the state's aerial photo (Vicmap), to about a quarter of a metre. How they're made is the BP's, which is the same in Rod's photos: a low
// concrete kerb with gravel in it. That each has a give way and a keep left sign on one pole is a guess from that one too: the aerial shows a pole's shadow at each.
import { line, inside, paint } from "./inverloch-kit.mjs?v=14";
import { isle, pole, within, GAP, NORTH, SOUTH, CROSS, EDGE, INNER, LAID } from "./inverloch-bp-corner.mjs?v=8";

export const MID = [-7.86, -607.93];
// (the model draws none of its own on this ring. The middle's inverloch-bayview-middle.mjs's)
export const ownSplitters = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < 3;
const ease = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// ---- the islands. parts: each kerb at the road, [x, z, how round the corner is]; cross: the way through; pads: the white dots; pole: where it stands and the way it faces;
// up: how high the street is over the land there, where it isn't the usual (Bayview Avenue comes in from the east 8 cm lower than the ring); fill: gold gravel, unless it says
export const ISLANDS = {
  west: { parts: [[[-26.15, -614.07, .12], [-21.1, -613.9, .3], [-22.25, -609.45, .3], [-26.8, -610.95, .12]], [[-33.05, -614, .25], [-28.75, -614.07, .12], [-28.95, -611.75, .12], [-33.35, -613.5, .25]]],
    cross: [[-28.82, -614], [-26.07, -614], [-26.75, -610.98], [-29.02, -611.7]], pads: [[-27.52, -613.2, .06, 1.3, .75], [-27.88, -611.95, .12, 1.3, .75]], pole: [[-25.7, -612.6], [-.992, -.122]] },
  north: { parts: [[[-5.5, -624.48, .12], [-2.3, -624.48, .12], [-2.5, -621.8, .5], [-5.95, -622.5, .4]], [[-3.2, -632.5, .4], [-2.22, -632.4, .45], [-2.3, -626.1, .12], [-4.95, -626.2, .12]]],
    cross: [[-4.99, -626.27], [-2.32, -626.17], [-2.32, -624.41], [-5.48, -624.41]], pads: [[-4.45, -625.32, 0, .95, 1.2], [-2.97, -625.32, 0, .95, 1.2]], pole: [[-3.25, -626.95], [.1, -.995]] },
  east: { parts: [[[6.98, -608.95, .45], [9.3, -608.96, .12], [9.4, -607.04, .12], [6.68, -606.85, .45]], Object.assign([[10.7, -608.83, .12], [11.67, -608.4, .3], [11.72, -607.85, .3], [10.7, -607.2, .12]], { solid: true })],
    cross: [[9.23, -608.94], [10.77, -608.78], [10.77, -607.27], [9.33, -607.06]], pads: [[10.02, -608, .06, 1.2, .8]], pole: [[8.75, -607.95], [.996, .087]], up: .24, fill: "gravel" },
};
// ---- the asphalt between the lanes, in under their edges, and how high it is over the land there (a little lower than the lanes are)
const ramp = (...q) => { const [[a, b, u], [c, d, v], [e, f, w]] = q, n = (c - a) * (f - b) - (e - a) * (d - b); return [(x, z) => u + ((x - a) * ((v - u) * (f - b) - (w - u) * (d - b)) + (z - b) * ((c - a) * (w - u) - (e - a) * (v - u))) / n, q.map(p => p.slice(0, 2))]; };
export const GAPS = [
  [() => .275, [[-36.2, -614.1], [-21.6, -613.95], [-22.7, -608.35], [-23.2, -608.45], [-28.8, -610.95], [-36.2, -613.6]]],
  [() => .275, [[-2.7, -634.4], [-1.6, -634.4], [-1.95, -626], [-2, -621.5], [-2.9, -621.45], [-7.3, -622.75], [-7.2, -623.4], [-6.2, -625.5], [-4.5, -628.9]]],
  [(x, z) => .14 + .065 * ease(z, -608.8, -606.8), [[7.05, -609.1], [13.4, -607.75], [13.4, -607.25], [9, -606.2], [7.05, -605.7]]],
  [() => .245, GAP],
  // and out to the kerb past the BP, where the town's street stops short of it
  [LAID, [...EDGE.slice(3), ...INNER]],
  // The ring's asphalt stands 8 cm over Bayview Avenue's lanes on the east, and its edge ran out through the kerb's channel at a slant on both corners: dark slivers in the concrete, and a step in the kerb (Ash, 29 December
  // 2026: "dark slivers on the north-east corner"). So by the kerb it comes down to them over 2.5 m: level as far as the ring goes, then a slope in two pieces
  ...[[[9.9, -612.86], [8.6, -612.2], [6.6, -613.05], [5.75, -614.55], [6, -614.88], [6.7, -614.3], [7.36, -613.88]], [[9.6, -602.04], [8.4, -602.9], [5.8, -601.5], [5.25, -600.2], [5.3, -599.86], [5.73, -600.23], [6.19, -600.58], [7.13, -601.03]]]
    .flatMap(([e, f, a, ...b]) => { const d = b.at(-1); return [[() => .303, [a, ...b]], ramp([...a, .303], [...d, .303], [...f, .225]), ramp([...d, .303], [...e, .225], [...f, .225])]; }),
];
// ---- the paint. Round the end of each island nearest the ring, one line the same distance off its concrete on all three sides, from the way through round to the way through again. (In the photo it's .25 to .4 m off,
// but for the north one's west side, which is .8: that one's evened up)
export const OFF = .3, WIDE = .2;
export const hug = (part, d = OFF) => { const far = p => Math.hypot(p[0] - MID[0], p[1] - MID[1]), n = part.length, k = part.findIndex((p, i) => [p, part[(i + 1) % n]].every(q => part.filter(r => far(r) > far(q)).length < 2)), [a, b, c, e] = [1, 2, 3, 4].map(i => part[(k + i) % n]), out = within([a, b, c, e], -d);
  const level = (p, q, u) => { const l = Math.hypot(u[0] - q[0], u[1] - q[1]), x = (u[0] - q[0]) / l, z = (u[1] - q[1]) / l, s = (p[0] - q[0]) * x + (p[1] - q[1]) * z; return [q[0] + x * s, q[1] + z * s]; };  // (as far along the line from q to u as p is)
  return [level(a, out[1], out[0]), out[1].slice(0, 2), out[2].slice(0, 2), level(e, out[2], out[3])]; };
// and out from the way through, a line past each side of the other end, running into one (LEADS), which carries on as the town's own line down the middle of the street: that stops where these start (SHORT, in tools/inverloch/road-lines.mjs)
export const LEADS = [[[-58.89, -617.83], [-46.7, -616.84]], [[.71, -644.77], [.43, -643.4]], [[31.4, -606.03], [21.5, -607.12]], [[-12.6, -579.96], [-12.47, -581.3]]];
export const TAPERS = [
  [[-46.7, -616.84], [-42.3, -616.4], [-36, -615.58], [-28.8, -614.52]], [[-46.7, -616.84], [-44.4, -616.3], [-36.8, -614.02], [-29, -611.46]],
  [[.43, -643.4], [.1, -641.5], [-1.2, -634.5], [-2, -626.15]], [[.43, -643.4], [-.1, -641.9], [-3.45, -632.5], [-5.3, -626.3]],
  [[21.5, -607.12], [17, -607.87], [11.6, -608.74]], [[21.5, -607.12], [15, -607.44], [11.2, -607.18]],
  [[-12.47, -581.3], [-12.6, -584], [-12.79, -589.85]], [[-12.47, -581.3], [-12.1, -583.2], [-10.19, -589.85]],
];
export const PAINT = [...[...Object.values(ISLANDS).map(q => q.parts[0]), NORTH].map(p => [hug(p), WIDE]), ...TAPERS.map(p => [p, WIDE]), ...LEADS.map(p => [p, .16, .05])];
// the give way bars, 0.6 m long, from that line's corner over to the kerb: the middle of the first and of the last, and how many
export const BARS = [[[-20.39, -614.5], [-16.55, -619.12], 6], [[-1.78, -621.22], [2.75, -618.2], 6], [[6.12, -606.1], [2.45, -599.8], 7], [[-13.52, -595.42], [-19.01, -599.47], 7]];

export function build(K, T, m) {
  const { rgb, ground } = K, road = (x, z) => m?.roadSurfaceAt?.(x, z), WHITE = 0xd6d9d6;
  const gapAt = (x, z) => { for (const [h, R] of GAPS) if (inside(R, x, z)) return h(x, z); return null; };
  // what's underfoot on the road, over the land: the model's street, or the asphalt laid here between its lanes
  const over = (x, z) => { const s = road(x, z), y = s == null ? -1 : s - ground(x, z), g = gapAt(x, z); return Math.max(y > .6 ? -1 : y, g ?? -1, .12); };
  // (both in the streets' own colour and drawn as they are, so you can't tell one from the other: inverloch-ullathornes.mjs does the same)
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], pull = (a, b) => d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: a, polygonOffsetUnits: b }); };
  m?.addParts?.([{ positions: new Float32Array(GAPS.flatMap(([h, R]) => K.cut(R).flatMap(([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, c, b] : [a, b, c]).flatMap(p => [p[0], h(...p), p[1]])))), color: rgb(0x44484d), matrix: ID, onGround: true, wetAsphalt: true, doubleSide: true, roughness: .92, styled: true, onMesh: pull(-1, -2) }]);
  for (const [h, R] of GAPS) if (R !== GAP) K.floor(R, (x, z) => ground(x, z) + h(x, z));  // (the BP's has its own)
  // the lines, 60 cm at a time, so each lies on whichever of the two it's over, and 20 cm at a time where one starts to go up or down (the ring's 8 cm over Bayview Avenue's lanes on the east: a line comes up to that over a metre)
  const P = [], C = [], t = paint(rgb(WHITE), 1, 1.7);
  // (E: its two edges at each point, square to it at the ends and meeting at the corners. S: every 20 cm of it, [which piece, how far along it, how high]. first: how much higher it starts, as the town's own paint lies 7 cm off the road)
  const lay = (pts, w, first = 0) => { const Q = pts.slice(1).map((p, i) => line(pts[i], p)), side = q => [q.at(0, 1)[0] - q.at(0, 0)[0], q.at(0, 1)[1] - q.at(0, 0)[1]], E = pts.map((p, i) => { const u = side(Q[Math.max(0, i - 1)]), v = side(Q[Math.min(Q.length - 1, i)]), k = w / 2 / (1 + u[0] * v[0] + u[1] * v[1]); return [1, -1].map(s => [p[0] + (u[0] + v[0]) * k * s, p[1] + (u[1] + v[1]) * k * s]); });
    const up = (q, s) => Math.max(...[-.25, 0, .25].flatMap(d => [-w / 2, w / 2].map(o => over(...q.at(Math.max(0, Math.min(q.L, s + d)), o))))) + .02;
    const S = Q.flatMap((q, i) => { const n = Math.max(1, Math.ceil(q.L / .6)) * 3; return Array.from({ length: n + (i === Q.length - 1) }, (_, k) => [i, k / n, Math.max(up(q, q.L * k / n), !k && i ? up(Q[i - 1], Q[i - 1].L) : -1) + (i ? 0 : first * Math.max(0, 1 - q.L * k / n / 1.2)), q.L / n]); });
    for (let k = 1; k < S.length; k++) S[k][2] = Math.max(S[k][2], S[k - 1][2] - S[k - 1][3] * .08); for (let k = S.length - 2; k >= 0; k--) S[k][2] = Math.max(S[k][2], S[k + 1][2] - S[k][3] * .08);
    const bent = k => { const [a, b, c, d] = S.slice(k, k + 4).map(q => q[2]); return Math.abs(b - a - (d - a) / 3) > .006 || Math.abs(c - a - (d - a) * 2 / 3) > .006; }, cuts = S.filter((_, k) => k % 3 === 0 || bent(k - k % 3)), at = ([i, f, y], e) => { const a = E[i][e], b = E[i + 1][e]; return [a[0] + (b[0] - a[0]) * f, y, a[1] + (b[1] - a[1]) * f]; };
    for (let k = 0; k + 1 < cuts.length; k++) { const [u, v] = [cuts[k], cuts[k + 1]]; for (const f of [[at(u, 0), at(v, 1), at(v, 0)], [at(u, 0), at(u, 1), at(v, 1)]]) { const [a, b, c] = f, right = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0; P.push(...(right ? f : [a, c, b]).flat()); C.push(...t, ...t, ...t); } } };
  for (const q of PAINT) lay(...q); for (const [a, b, n] of BARS) { const Q = line(a, b); for (let i = 0; i < n; i++) { const u = Q.L * i / (n - 1); lay([Q.at(u - .3), Q.at(u + .3)], .3); } }
  m?.addParts?.([{ positions: new Float32Array(P), colors: new Float32Array(C), matrix: ID, onGround: true, doubleSide: true, styled: true, roughness: .8, onMesh: pull(-2, -4) }]);
  // the islands, the BP's as well. Their concrete is one piece, drawn a touch nearer than the streets are
  const S = { P: [], C: [] }; for (const { pole: p, ...q } of [...Object.values(ISLANDS), { parts: [NORTH, SOUTH], cross: CROSS, pads: [[-11.92, -590.81, 0, .56, 1.22], [-10.77, -590.81, 0, .56, 1.22]] }]) { isle(K, q, S, over); if (p) pole(K, ...p, q.up); }
  m?.addParts?.([{ positions: new Float32Array(S.P), colors: new Float32Array(S.C), matrix: ID, doubleSide: true, styled: true, roughness: .9, onMesh: d => { Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); } }]);
}
