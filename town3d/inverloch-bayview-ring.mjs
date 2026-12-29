// The roundabout at Williams Street and Bayview Avenue: the three islands you come in past that aren't in front of the BP (that one's inverloch-bp-corner.mjs's, off Rod's photos), the asphalt under all four, and the
// paint round these three. Ash, 29 December 2026: "Fix the blocks that lead into this roundabout". Two had a plain wedge standing in a triangle of grass, the third was only the grass, and the BP's had the
// town's old wedge on top of it.
//
// Where they are, their shape, the ways through them and the lines are off the state's aerial photo (Vicmap), to about a quarter of a metre. How they're made is the BP's, which is the same in Rod's photos: a low
// concrete kerb with gravel in it. That each has a give way and a keep left sign on one pole is a guess from that one too: the aerial shows a pole's shadow at each.
import { line, inside, paint } from "./inverloch-kit.mjs?v=13";
import { isle, pole, GAP, NORTH, SOUTH, CROSS } from "./inverloch-bp-corner.mjs?v=4";

export const MID = [-7.86, -607.93];
// (the model draws none of its own on this ring. The page still draws the garden in the middle, so this isn't `ownIslands`)
export const ownSplitters = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < 3;
const ease = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// ---- the islands. parts: each kerb at the road, [x, z, how round the corner is]; cross: the way through; pads: the white dots; pole: where it stands and the way it faces;
// up: how high the street is over the land there, where it isn't the usual (Bayview Avenue comes in from the east 8 cm lower than the ring); fill: gold gravel, unless it says
export const ISLANDS = {
  west: { parts: [[[-26.15, -614.07, .12], [-21.1, -613.9, .3], [-22.25, -609.45, .3], [-26.8, -610.95, .12]], [[-33.05, -614, .25], [-28.75, -614.07, .12], [-28.95, -611.75, .12], [-33.35, -613.5, .25]]],
    cross: [[-28.82, -614], [-26.07, -614], [-26.75, -610.98], [-29.02, -611.7]], pads: [[-27.52, -613.2, .06, 1.3, .75], [-27.88, -611.95, .12, 1.3, .75]], pole: [[-25.7, -612.6], [-.992, -.122]] },
  north: { parts: [[[-5.24, -624.48, .12], [-2.3, -624.48, .12], [-2.5, -621.9, .55], [-5.67, -622.6, .4]], [[-3.3, -632.5, .4], [-2.22, -632.4, .45], [-2.3, -626.1, .12], [-4.6, -626.2, .12]]],
    cross: [[-4.67, -626.27], [-2.32, -626.17], [-2.32, -624.41], [-5.22, -624.41]], pads: [[-4.3, -625.32, 0, .95, 1.2], [-2.97, -625.32, 0, .95, 1.2]], pole: [[-3.25, -626.95], [.1, -.995]] },
  east: { parts: [[[7.1, -609, .45], [9.3, -608.96, .12], [9.4, -607.04, .12], [6.8, -606.9, .45]], Object.assign([[10.7, -608.83, .12], [11.67, -608.4, .3], [11.72, -607.85, .3], [10.7, -607.2, .12]], { solid: true })],
    cross: [[9.23, -608.94], [10.77, -608.78], [10.77, -607.27], [9.33, -607.06]], pads: [[10.02, -608, .06, 1.2, .8]], pole: [[8.75, -607.95], [.996, .087]], up: .24, fill: "gravel" },
};
// ---- the asphalt between the lanes, in under their edges, and how high it is over the land there (a little lower than the lanes are)
export const GAPS = [
  [() => .275, [[-36.2, -614.1], [-21.6, -613.95], [-22.7, -608.35], [-23.2, -608.45], [-28.8, -610.95], [-36.2, -613.6]]],
  [() => .275, [[-2.7, -634.4], [-1.6, -634.4], [-1.95, -626], [-2, -621.5], [-2.9, -621.45], [-7.3, -622.75], [-7.2, -623.4], [-6.2, -625.5], [-4.5, -628.9]]],
  [(x, z) => .14 + .065 * ease(z, -608.8, -606.8), [[7.05, -609.1], [13.4, -607.75], [13.4, -607.25], [9, -606.2], [7.05, -605.7]]],
  [() => .245, GAP],
];
// ---- the paint: [points, how wide]. Each starts where the town's own line down the middle of the street stops (SHORT, in tools/inverloch/road-lines.mjs), and opens out into one down each side
export const PAINT = [
  [[-51.99, -616.83], [-47.6, -616.75], [-42.3, -616.3], [-36, -615.5], [-28.85, -614.55]], [[-47.6, -616.75], [-42.3, -615.75], [-36, -613.8], [-29.1, -611.45]], [[-26.25, -614.38], [-20.4, -614.17], [-22.1, -608.8], [-26.85, -610.6]],
  [[.71, -644.77], [.5, -643.7], [-.8, -640.3], [-3.6, -632.1], [-5.45, -626.6]], [[.5, -643.7], [.05, -641.3], [-1.35, -632], [-1.98, -626]], [[-2.02, -624.4], [-2.04, -621.2]], [[-6.13, -624.75], [-6.9, -622.67], [-1.55, -621.02]],
  [[-9.45, -591.3], [-8.72, -593.52]],  // (beside the BP's island, where the rest of its lines are the town's own)
  [[23.95, -606.51], [21, -606.95], [16, -607.95], [11.65, -608.68]], [[21, -606.95], [16, -607.35], [11.35, -607.2]], [[9.2, -609.2], [6.5, -609.35], [6.2, -606], [9.05, -606.78]],
].map(pts => [pts, .15]);
// the give way bars, 0.6 m long, from the island over to the kerb: the middle of the first and of the last, and how many
export const BARS = [[[-20.15, -614.85], [-16.5, -619.15], 6], [[-.95, -620.62], [2.75, -618.2], 5], [[5.95, -605.5], [2.45, -599.8], 7]];

export function build(K, T, m) {
  const { rgb, ground } = K, road = (x, z) => m?.roadSurfaceAt?.(x, z), WHITE = 0xd6d9d6;
  const gapAt = (x, z) => { for (const [h, R] of GAPS) if (inside(R, x, z)) return h(x, z); return null; };
  // what's underfoot on the road, over the land: the model's street, or the asphalt laid here between its lanes
  const over = (x, z) => { const s = road(x, z), y = s == null ? -1 : s - ground(x, z), g = gapAt(x, z); return Math.max(y > .6 ? -1 : y, g ?? -1, .12); };
  // (both in the streets' own colour and drawn as they are, so you can't tell one from the other: inverloch-ullathornes.mjs does the same)
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], pull = (a, b) => d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: a, polygonOffsetUnits: b }); };
  m?.addParts?.([{ positions: new Float32Array(GAPS.flatMap(([h, R]) => K.cut(R).flatMap(([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, c, b] : [a, b, c]).flatMap(p => [p[0], h(...p), p[1]])))), color: rgb(0x44484d), matrix: ID, onGround: true, wetAsphalt: true, doubleSide: true, roughness: .92, styled: true, onMesh: pull(-1, -2) }]);
  for (const [h, R] of GAPS) if (R !== GAP) K.floor(R, (x, z) => ground(x, z) + h(x, z));  // (the BP's has its own)
  // the lines, a short piece at a time, so each lies on whichever of the two it's over
  const P = [], C = [], t = paint(rgb(WHITE), 1, 1.7);
  const lay = (pts, w) => { for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]), n = Math.max(1, Math.ceil(Q.L / .6)), high = Array.from({ length: n + 1 }, (_, k) => Math.max(...[-.25, 0, .25].flatMap(s => [-w / 2, w / 2].map(o => over(...Q.at(Math.max(0, Math.min(Q.L, Q.L * k / n + s)), o))))) + .02), at = (k, o) => { const [x, z] = Q.at(Q.L * k / n - (k || !i ? 0 : w * .3), o); return [x, high[k], z]; };
    for (let k = 0; k < n; k++) for (const f of [[at(k, w / 2), at(k + 1, -w / 2), at(k + 1, w / 2)], [at(k, w / 2), at(k, -w / 2), at(k + 1, -w / 2)]]) { const [a, b, c] = f, up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0; P.push(...(up ? f : [a, c, b]).flat()); C.push(...t, ...t, ...t); } } };
  for (const [pts, w] of PAINT) lay(pts, w); for (const [a, b, n] of BARS) { const Q = line(a, b); for (let i = 0; i < n; i++) { const u = Q.L * i / (n - 1); lay([Q.at(u - .3), Q.at(u + .3)], .3); } }
  m?.addParts?.([{ positions: new Float32Array(P), colors: new Float32Array(C), matrix: ID, onGround: true, doubleSide: true, styled: true, roughness: .8, onMesh: pull(-2, -4) }]);
  // the islands, the BP's as well. Their concrete is one piece, drawn a touch nearer than the streets are
  const S = { P: [], C: [] }; for (const { pole: p, ...q } of [...Object.values(ISLANDS), { parts: [NORTH, SOUTH], cross: CROSS, pads: [[-11.92, -590.81, 0, .56, 1.22], [-10.77, -590.81, 0, .56, 1.22]] }]) { isle(K, q, S, over); if (p) pole(K, ...p, q.up); }
  m?.addParts?.([{ positions: new Float32Array(S.P), colors: new Float32Array(S.C), matrix: ID, doubleSide: true, styled: true, roughness: .9, onMesh: d => { Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); } }]);
}
