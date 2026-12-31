// The path from The Hub to the war memorial, Inverloch, as it bends past it, and the lawn up to the memorial's bricks. From Rod's photo of 28 December 2026 (15:02:01; it isn't in here, and nothing's traced).
// The town had a straight one there with a sharp corner, up to 0.8 m from where the real one runs, standing 14 cm out of the grass, and the bricks stood 20 cm out of it. In life the grass comes up level with both.
//
// Where it is: that photo's camera was worked out again on 31 December 2026 from the memorial, its posts, both flagpoles and the clock (about 6 pixels out in 2,000), and the path's edges, its joints and the two
// pebbled pieces were put on the ground from it. Along the way you look that's good to about 30 cm by The Hub and a metre by the bricks; across it, a few centimetres. The bricks are the aerial photo's (TOWN_BRICK
// in app.html), so the path's edge follows them there.
// Guesses: the far side of the bend, which the photo looks along; and how far out the grass starts to rise.
import { line, paint } from "./inverloch-kit.mjs?v=15";

// ---- the path's two edges, from The Hub's end to the turn up Reilly Street: `NEAR` is the lawn's side, up to the bricks; `PAST` is what's left of it after them; `FAR` is The Hub's side
export const NEAR = [[-197.8, -374.03], [-196.55, -373.87], [-195.21, -373.64], [-193.75, -373.42], [-192.74, -373.31], [-191.5, -373.08], [-190.2, -372.94], [-188.45, -372.88], [-186.55, -372.95], [-185.25, -373.12], [-184.132, -373.38]];
export const PAST = [[-184.107, -373.615], [-181.066, -376.114], [-179, -377.75], [-176.9, -379.35], [-175.1, -380.8]];
export const FAR = [[-177.4, -382.1], [-178.8, -380.25], [-180.4, -378.55], [-182.25, -376.98], [-184.18, -376.06], [-186.16, -375.58], [-188.5, -375.39], [-190.73, -375.4], [-192.2, -375.48], [-193.73, -375.63], [-195.28, -375.77], [-196.64, -375.95], [-197.8, -376.38]];
// ---- the pebbled pieces: the tan one, between two curves, and the pale one after it. `CURVE` and `BACK` run from the lawn to where they meet the joint between the two
export const CURVE = [NEAR[4], [-193.22, -373.87], [-193.69, -374.35], [-194.09, -374.7], [-194.41, -374.95], [-194.81, -375.19], [-195.21, -375.4], [-195.59, -375.55], [-195.91, -375.67], [-196.2, -375.75], [-196.62, -375.85]];
export const BACK = [NEAR[2], [-195.62, -373.95], [-195.98, -374.2], [-196.34, -374.41], [-196.78, -374.65]], ENDS = [[-197.8, -375.02], [-197.8, -375.86]];
// ---- the bricks' edges on the grass, 1 cm out from them: the lawn's side, and The Hub's
export const BRICKS = [[-184.132, -373.38], [-185.014, -365.725]], NORTH = [[-173.01, -374.415], [-181.066, -376.114]];
export const HIGH = .14, TOP = .19, DIVE = .03, OUT = [.9, .55, 2.4, 1.7];   // (how far over the land the path is, and the grass against the bricks; and how far out the grass falls to it from each side of the path, and from each edge of the bricks)
// (where the grass against the bricks meets the path, its foot is off the path's edge, not square to the bricks, or it would lie over the corner of the path)
const CORNER = [-186.4, -372.7], TURN = [-179.45, -377.1];
const TAN = 0xcabfa9, PEBBLES = 0xbeb39a, PALE = 0xb8aa97, JOINT = 0x4b443c;

// the straight one is the town centre's own paving (townModelBlock in app.html), which stops at these: convex, clockwise on the map, meeting at its corner
export const PAVED = [[[-197.8, -373.3], [-197.8, -377], [-184.6, -377], [-184.6, -373]], [[-184.6, -373], [-184.6, -377], [-177.4, -382.1], [-175.1, -380.8]]];
export const clearings = [];
export const gone = () => false, noPeople = () => false;
export const art = {};

export const PIECES = [
  [TAN, [...NEAR.slice(4), ...PAST, ...FAR.slice(0, 12), ...CURVE.slice(1).reverse()]],
  [PEBBLES, [...CURVE, ...BACK.slice(1).reverse(), NEAR[2], NEAR[3]]],
  [TAN, [NEAR[0], NEAR[1], ...BACK, ENDS[0]]],
  [PALE, [BACK.at(-1), CURVE.at(-1), ENDS[1], ENDS[0]]],
  [TAN, [CURVE.at(-1), FAR[11], FAR[12], ENDS[1]]],
];
export const JOINTS = [CURVE, BACK, [CURVE.at(-1), BACK.at(-1)], [BACK.at(-1), ENDS[0]], [CURVE.at(-1), ENDS[1]], [[-193.9, -375.6], [-193.98, -374.66]], [[-191.72, -375.4], [-191.31, -374.57], [-190.37, -373.02]], [[-187.6, -375.4], [-187.3, -372.98]]];

// the lawn's own look (townGroundShade's in app.html), as much redder, greener and bluer than it as the ground beside each piece is there (measured from above, 31 December 2026; The Hub's side is darker as you go along). A colour goes to 1, so they're sent as thirds
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], BY = { near: [2.9, 1.62, 2.5], far: [2.5, 1.4, 1.8], hub: [1.64, .78, 1.8], bricks: [2.62, 1.45, 2.4] };
// one of the town's own looks for the ground (1 lawn, 3 concrete), times each corner's colour. Three times that: a colour past 1 can't be packed small for the graphics chip, which is why the path isn't the kit's `pave`, whose one
// piece has everybody's paving in it
const look = (shade, k) => d => { shade?.(k)?.(d); const M = d?.material, was = M?.onBeforeCompile; if (!was) return; M.customProgramCacheKey = () => "anMemorialPath" + k; M.onBeforeCompile = sh => { was(sh); sh.fragmentShader = sh.fragmentShader.replace("diffuseColor.rgb = c;", "diffuseColor.rgb = c * vColor.rgb * 3.0;"); }; };
const CONCRETE = [.5, .485, .435], lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;

export function build(K, T, m, o = {}) {
  const { ground } = K, up = (x, z) => ground(x, z) + HIGH, PP = [], PC = [];
  for (const [hex, ring] of PIECES) { const t = paint([16, 8, 0].map(n => lin(hex >> n & 255)), 1, 9).map((v, j) => v / CONCRETE[j] / 3); for (const [a, b, c] of K.cut(ring)) for (const p of (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, c, b] : [a, b, c]) { PP.push(p[0], up(...p), p[1]); PC.push(...t); } }
  JOINTS.forEach((J, i) => K.mark(J, i < 5 ? .024 : .016, i < 5 ? JOINT : 0x9c8a70, HIGH - .035 + .012)); K.floor([...NEAR, ...PAST, ...FAR], up);
  // the grass, up to the path's edges and the bricks': from `high` over the land down into it, `wide` out from the line, on the left as you go along it
  const P = [], C = [], rise = (pts, wide, high, by, { to = by, first, last } = {}) => { const Q = pts.slice(1).map((p, i) => line(pts[i], p)), foot = pts.map((p, i) => { const a = Q[Math.max(0, i - 1)].n, b = Q[Math.min(Q.length - 1, i)].n, n = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...n); return (!i && first) || (i === Q.length && last) || [p[0] + n[0] / l * wide, p[1] + n[1] / l * wide]; });
    const at = (i, u, v) => { const p = [0, 1].map(j => { const a = pts[i][j] + (pts[i + 1][j] - pts[i][j]) * u, b = foot[i][j] + (foot[i + 1][j] - foot[i][j]) * u; return a + (b - a) * v; }); return [p[0], ground(...p) + high - (high + DIVE) * v, p[1]]; };
    Q.forEach((q, i) => { const n = Math.ceil(q.L / 1.2), k = Math.ceil(wide / .8); for (let a = 0; a < n; a++) for (let b = 0; b < k; b++) { const [A, B, D, E] = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(([x, y]) => at(i, x / n, y / k)); P.push(...A, ...D, ...B, ...A, ...E, ...D); for (const x of [a, a + 1, a + 1, a, a, a + 1]) C.push(...by.map((v, j) => (v + (to[j] - v) * (i + x / n) / Q.length) / 3)); } });
    K.floor([...pts, ...[...foot].reverse()], (x, z) => { let d = 1e9; for (const q of Q) { const p = q.at(Math.min(q.L, Math.max(0, q.from(x, z)[0]))); d = Math.min(d, Math.hypot(x - p[0], z - p[1])); } return ground(x, z) + high * Math.max(0, 1 - d / wide); }); };
  rise(NEAR, OUT[0], HIGH, BY.near); rise(FAR.slice(0, 12), OUT[1], HIGH, BY.far, { to: BY.hub, last: [-197.1, -376.12] }); rise(BRICKS, OUT[2], TOP, BY.bricks, { first: CORNER }); rise(NORTH, OUT[3], TOP, BY.bricks, { last: TURN });
  const part = (P, C, k) => ({ positions: new Float32Array(P), colors: new Float32Array(C), matrix: ID, doubleSide: true, styled: true, roughness: .96, onMesh: look(o.shade, k) }); m?.addParts?.([part(P, C, 1), part(PP, PC, 3)]);
}
