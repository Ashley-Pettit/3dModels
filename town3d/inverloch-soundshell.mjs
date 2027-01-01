// The Soundshell at The Glade, Inverloch: a sheet of curved iron like a sail on white steel arches, open down both sides, over a low concrete stage with a charcoal room at the back of it. From Rod's photos of
// 14 and 26 December 2026 (none of them in here, and nothing traced). It takes the place of the one that came with the Glade's handoff, a closed half barrel with a hole in its top, which looked right only from
// straight in front.
//
// Measured: eight photos solved together, with where the feet are on the state's aerial photo. The iron's a piece of one cylinder, 7.9 m across its radius,
// that climbs 15 cm for every metre towards the lawn, cut by a plane that leans out over the lawn and another that leans out over the back. The outlines come within three or four pixels of 1,600 in all
// eight, so it's good to about 10 cm. How big it is hangs on the aerial.
// Guesses: the panel over the stage where no photo sees it, the far side of the ramp's landing, the two arches inside the iron near the top.
// The badge on the back wall is the Lions' real emblem since 1 January 2027 (lions-emblem.mjs: Ash, with their authority), or a plain one if it didn't load. Not here: what the notices say, and the paint on the back wall.
//
// u: metres across the stage, east from its middle; v: metres towards the lawn from half way between the feet. Heights are over the stage's top.
import { line, four, inside } from "./inverloch-kit.mjs?v=15";
import { draw as lionsEmblem } from "./lions-emblem.mjs?v=1";

const X = 17.304, Z = -178.007, A = .241, C = Math.cos(A), S = Math.sin(A);
export const at = (u, v) => [X + C * u - S * v, Z - S * u - C * v], uv = (x, z) => [(x - X) * C - (z - Z) * S, -(x - X) * S - (z - Z) * C];
export const EAST = [C, -S], OUT = [-S, -C];   // (across the stage, and towards the lawn)

// ---- the iron. Each edge is a plane: `v` where it is at the foot's height `h`, and how far it goes out for each metre up (`lean`)
export const IRON = { r: 7.904, h0: -2.58, climb: .146, front: { v: 2.746, h: .63, lean: .609 }, rear: { v: -3.034, h: .485, lean: -.942 }, arch: .613 };
const RISE = Math.hypot(1, IRON.climb), INNER = { front: { v: 2.4, h: .35, lean: -.2 }, rear: { v: -3, h: .35, lean: -.12 } };
// half its width at (v, h); how high its top is at v; and where one of its straight lines, `up` over the cylinder's middle, runs out at an edge
export const half = (v, h) => Math.sqrt(Math.max(0, IRON.r ** 2 - ((h - IRON.h0 - IRON.climb * v) / RISE) ** 2)), crown = v => IRON.h0 + IRON.climb * v + IRON.r * RISE;
export const runsOut = (E, up) => (E.v + E.lean * (IRON.h0 + up - E.h)) / (1 - E.lean * IRON.climb);
// the arch cut in each side, from the back foot (t 0) to the front one (t 1)
export const sideArch = t => { const v = IRON.rear.v + (IRON.front.v - IRON.rear.v) * t, h = IRON.rear.h + (IRON.front.h - IRON.rear.h) * t + IRON.arch * 4 * t * (1 - t); return [half(v, h), v, h]; };

// ---- the stage, its ramp, and the room
export const STAGE = [[7.06, -5.79], [7.4, 2.6], [6.9, 2.68], [5.5, 2.82], [3.7, 2.98], [1.8, 3.08], [0, 3.1], [-1.8, 3.08], [-3.7, 2.98], [-5.5, 2.82], [-6.9, 2.66], [-7.4, 2.5], [-7.3, -4.3], [-8.65, -4.3], [-8.65, -5.79]];
export const RAMP = [[-8.65, -.3], [-7.36, -.3], [-7.3, -4.3], [-8.65, -4.3]], ROOM = { u0: -3.38, u1: 3.06, v0: -6.8, v1: -3.2, back: 2.6, front: 3.1 }, WALL = { u0: -4.52, u1: 4.93, v: -3, h: 3.17 };
export const TURF = [[-7.45, 3.06], [7.5, 2.95], [9.2, 7.95], [-9.6, 8.1]], BLOCKS = [[7.42, 2.42], [-7.42, 2.42], [7.22, -2.95], [-7.22, -2.95]];
const ring = R => R.map(p => at(...p)), DECK = ring(STAGE), SLOPE = ring(RAMP);
// (what's cleared is the map's outline of the roof: the model has a grey shed on it)
export const gone = () => false, clearings = [{ latLon: [[-38.6353608, 145.7301261], [-38.6353350, 145.7302765], [-38.6354224, 145.7303011], [-38.6354483, 145.7301507]] }], noPeople = (x, z) => { const [u, v] = uv(x, z); return u > -9.2 && u < 8.4 && v > -8.4 && v < 3.4; };

const TUBE = 0xd9dacb, STEEL = 0xb4b8b4, CONC = 0x8f8e88, DARK = 0x525255, CREAM = 0xd6d3c4;
export const art = {
  badge: [.7, .7, 190, (g, w, h) => { if (lionsEmblem(g, w / 2, h / 2, w * .99)) return; const c = (r, hex) => { g.fillStyle = hex; g.beginPath(); g.arc(w / 2, h / 2, w * r, 0, 6.3); g.fill(); }; c(.49, "#c9c3ad"); c(.45, "#23355c"); c(.33, "#c8a445"); c(.27, "#23355c"); }, true, 1],
};

export function build(K) {
  const { quad, solid, rgb, small, ground } = K;
  // its top's 20 cm over the highest ground under it, which is as flat as anything here
  let top = -1e9; for (let u = -8.5; u <= 7.5; u += 1) for (let v = -5.5; v <= 3; v += 1) if (inside(STAGE, u, v)) top = Math.max(top, ground(...at(u, v))); top += .2;
  const P = (u, v, h) => { const [x, z] = at(u, v); return [x, top + h, z]; }, low = (u, v) => ground(...at(u, v)) - top;

  // ==== the ground: bare sandy earth round the back, and the green mat in front (it's artificial, and a different green from the lawn)
  K.lay("sand", ring([[7.9, 1.2], [8.7, -1.5], [9, -6], [6.6, -9.3], [-5.4, -9.6], [-10, -8], [-9.8, -4.6], [-8.65, -2.4]]), 0);
  K.lay(0x5d9650, ring(TURF), .02);

  // ==== the stage and the ramp up to its landing
  K.pave(DECK, top, CONC); K.walls(DECK, top, 0x86857f); K.floor(DECK, top);
  const foot = v => { const k = Math.max(0, Math.min(1, (-.3 - v) / 4)), g = low(-8, -.3) + .03; return g + (0 - g) * k; }, slope = (x, z) => top + foot(uv(x, z)[1]);
  K.pave(SLOPE, slope, CONC); K.floor(SLOPE, slope);
  for (let i = 0; i < 4; i++) { const a = -.3 - i, b = a - 1; quad(solid, P(-8.65, a, low(-8.65, a) - .1), P(-8.65, b, low(-8.65, b) - .1), P(-8.65, b, foot(b)), P(-8.65, a, foot(a)), rgb(0x86857f, .94)); }
  for (const v of [-.75, -4.75]) quad(solid, P(-8.45, v, foot(v) + .014), P(-7.75, v, foot(v) + .014), P(-7.75, v - .3, foot(v - .3) + .014), P(-8.45, v - .3, foot(v - .3) + .014), rgb(0xc9c7bd));   // (the strips of dots at each end)
  for (const [u, v] of BLOCKS) { const g = low(u, v) - .15; K.box(at(u, v), OUT, .95, .23 - g, .62, top + g, 0x9a9992); K.wallIn(four(line(at(u, v - .475), at(u, v + .475)), 0, .95, -.31, .31)); }

  // ==== the iron: from one line that runs the whole way through to the next, then down each side to its arch. It's grey outside. Inside it's darker, and darkest along the top
  const n = small ? 12 : 18, m = small ? 6 : 10, HI = 60.5 * Math.PI / 180, gen = t => { const u = IRON.r * Math.sin(t), up = IRON.r * Math.cos(t) * RISE, h = v => IRON.h0 + IRON.climb * v + up, f = runsOut(IRON.front, up), r = runsOut(IRON.rear, up); return { u, f, r, at: v => P(u, v, h(v)) }; };
  const inner = t => { const k = Math.cos(t), mix = (a, b) => Math.round(a + (b - a) * k); return mix(0xa6, 0x6f) << 16 | mix(0xaa, 0x74) << 8 | mix(0xa0, 0x6e); };
  const iron = (pts, t, skip) => K.plate(pts, 0xadafb2, { mat: "rib", eave: OUT, t: .09, edge: TUBE, under: inner(t), skip });
  for (let i = 0; i < n; i++) { const t0 = -HI + 2 * HI * i / n, t1 = t0 + 2 * HI / n, a = gen(t0), b = gen(t1); iron([a.at(a.r), a.at(a.f), b.at(b.f), b.at(b.r)], (t0 + t1) / 2, [0, 2]); }
  for (const s of [-1, 1]) { const g = gen(s * HI), low = j => { const [u, v, h] = sideArch(j / m); return P(s * u, v, h); }, high = j => g.at(g.r + (g.f - g.r) * j / m); for (let j = 0; j < m; j++) iron([low(j), low(j + 1), high(j + 1), high(j)], HI, [2, ...(j ? [3] : []), ...(j < m - 1 ? [1] : [])]); }

  // ==== the arches it hangs on: one under each edge, one standing nearly upright inside each, and a gutter round the arch in each side. All white tube, down to four concrete blocks
  const tube = (pts, r, hex = TUBE) => { for (let i = 0; i + 1 < pts.length; i++) K.limb(pts[i], pts[i + 1], r, r, hex); };
  const arch = (E, in_, r, back, [bu, bv]) => { const q = small ? 11 : 16, R = IRON.r - in_, end = Math.asin(half(E.v, E.h) / IRON.r), pts = Array.from({ length: q + 1 }, (_, i) => { const t = -end + 2 * end * i / q, up = R * Math.cos(t) * RISE, v = runsOut(E, up); return P(R * Math.sin(t), v + back, IRON.h0 + IRON.climb * v + up); }); tube([P(-bu, bv, .2), ...pts, P(bu, bv, .2)], r); };
  arch(IRON.front, .16, .11, -.07, [7.42, 2.52]); arch(IRON.rear, .16, .11, .07, [7.2, -2.86]); arch(INNER.front, .2, .095, 0, [7.3, 2.3]); arch(INNER.rear, .2, .095, 0, [7.05, -3.08]);
  for (const s of [-1, 1]) { tube(Array.from({ length: m + 1 }, (_, j) => { const [u, v, h] = sideArch(j / m); return P(s * (u + .02), v, h - .07); }), .085);
    // (and its downpipes, carrying on the line of each edge into the ground)
    for (const [u, v, du, dv] of [[7.42, 2.76, .3, -.24], [7.12, -3.02, .3, .28]]) tube([P(s * u, v, .52), P(s * (u + du), v + dv, .06), P(s * (u + du + .02), v + dv, low(s * (u + du), v + dv) - .1)], .045); }

  // ==== the room: a wide charcoal wall across the back of the stage, a narrower room behind it, with doors both sides and a gutter along the back
  K.box(at((WALL.u0 + WALL.u1) / 2, WALL.v - .1), EAST, WALL.u1 - WALL.u0, WALL.h + .3, .2, top - .3, DARK);
  { const F = K.on(at(WALL.u1, WALL.v), at(WALL.u0, WALL.v), top); F.pic("badge", 4.29, 4.97, 2.21, 2.89, .03); F.flat(0xd6c98f, 8.95, 9.3, 1.62, 1.95, .03); F.flat(0xcfc48f, 8.98, 9.26, 1.36, 1.55, .03); }
  const { u0, u1, v0, v1, back, front } = ROOM, door = (a, b) => ({ at: [a, b, .01, 1.97], door: 0x4b4b4d, frame: 0x424244, d: .05 }), base = -.6;
  { const F = K.on(at(u1, v0), at(u1, v1), top); F.wall("plain", 0x6c6c6e, [[0, base], [F.L, base], [F.L, front], [0, back]], [door(1.43, 2.24), door(2.28, 3.09)]); F.box(2.1, 2.36, 0, .08, 2.36, 2.6, 0xd8d8d0); F.box(.68, .8, 0, .05, 2.2, 2.32, 0xd8d8d0); }
  { const F = K.on(at(u0, v1), at(u0, v0), top); F.wall("plain", 0x646466, [[0, base], [F.L, base], [F.L, back], [0, front]], [door(1.55, 2.39)]); F.box(1.42, 1.68, 0, .08, 2.36, 2.6, 0xd8d8d0); }
  { const F = K.on(at(u0, v0), at(u1, v0), top); F.wall("plain", 0x626264, [[0, base], [F.L, base], [F.L, back], [0, back]]); F.box(-.12, F.L + .12, 0, .14, back, back + .14, CREAM); F.box(F.L - .03, F.L + .06, .02, .11, low(u1, v0) - .1, back, CREAM); }
  K.plate([P(u1 + .12, v1 - .02, front + .1), P(u1 + .12, v0 - .12, back + .17), P(u0 - .12, v0 - .12, back + .17), P(u0 - .12, v1 - .02, front + .1)], 0x8d9196, { mat: "rib", eave: EAST, t: .1, edge: CREAM, under: 0x6b6e74 });
  K.wallIn(ring([[WALL.u0, -3.2], [WALL.u1, -3.2], [WALL.u1, -3], [WALL.u0, -3]])); K.wallIn(ring([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]));
  // the panel that hangs over the stage, from the top of the wall out to the front, with its lights
  const hang = v => 3.24 + (v + 2.98) * .333, lid = [[2.3, 2.4], [3.4, -1.6], [3.3, -2.98], [-3.3, -2.98], [-3.4, -1.6], [-2.3, 2.4]]; K.ceil(ring(lid), (x, z) => top + hang(uv(x, z)[1]), 0x8b908b);
  K.beam(P(-2.32, 2.43, hang(2.4) + .05), P(2.32, 2.43, hang(2.4) + .05), .03, CREAM, 1, .1);
  for (const u of [-1.45, 1.45]) for (const v of [-1, .2, 1.4]) { const q = [[-.09, -.09], [.09, -.09], [.09, .09], [-.09, .09]].map(([a, b]) => P(u + a, v + b, hang(v + b) - .015)); K.roofed(q[0], q[1], q[2], 0xe9e6d6); K.roofed(q[0], q[2], q[3], 0xe9e6d6); }

  // ==== the ramp's stainless rails: down its outside and along the back of the landing to the room, and up its inside
  const rail = (pts, h) => { pts.forEach(([u, v], i) => { const y = h(v), [x, z] = at(u, v); K.bar(x, z, top + y - .02, top + y + .95, .026, STEEL); if (!i) return; const [a, b] = pts[i - 1]; K.limb(P(a, b, h(b) + .95), P(u, v, y + .95), .025, .025, STEEL, 1.08); K.beam(P(a, b, h(b) + .11), P(u, v, y + .11), .012, STEEL, .95, .05); });
    for (let i = 0; i + 1 < pts.length; i++) { const Q = line(at(...pts[i]), at(...pts[i + 1])); K.wallIn(four(Q, 0, Q.L, -.04, .04)); } };
  const hook = (u, v, way, h) => tube([P(u, v, h + .95), P(u, v + way * .26, h + .95), P(u, v + way * .31, h + .86), P(u, v + way * .22, h + .8)], .024, STEEL);
  rail([-.5, -1.78, -3.06, -4.34, -5.67].map(v => [-8.55, v]), foot); rail([-8.55, -7.3, -6.05, -4.8, -3.55].map(u => [u, -5.67]), () => 0); rail([-.45, -1.7, -2.95, -4.2].map(v => [-7.64, v]), foot);
  hook(-8.55, -.5, 1, foot(-.5)); hook(-7.64, -.45, 1, foot(-.45)); hook(-7.64, -4.2, -1, foot(-4.2));

  // ==== behind it: a raised garden bed with nothing much in it, a milk crate, and somebody's blue cricket bat
  { const N = 12, O = Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832; return [-2.35 + Math.sign(Math.cos(a)) * .2 + Math.cos(a) * .42, -7.42 + Math.sin(a) * .42]; }), g = low(-2.35, -7.42); O.forEach((p, i) => { const q = O[(i + 1) % N], F = K.on(at(...p), at(...q), top); F.skin("rib", 0xc4b99f, [[0, g - .05], [F.L, g - .05], [F.L, g + .48], [0, g + .48]], [], { across: true }); K.tri(solid, P(-2.35, -7.42, g + .43), P(...p, g + .4), P(...q, g + .4), rgb(0x57483a)); }); K.wallIn(ring([[-3, -7.85], [-1.7, -7.85], [-1.7, -7], [-3, -7]]));
    const c = low(-1.25, -7.35); K.box(at(-1.25, -7.35), [Math.cos(.5), Math.sin(.5)], .36, .34, .36, top + c, 0x6892a3); K.box(at(-1.25, -7.35), [Math.cos(.5), Math.sin(.5)], .3, .02, .3, top + c + .345, 0x4c7181);
    const b = low(1, -7.1); K.beam(P(1, -7.13, b), P(1, -6.95, b + .56), .055, 0x2a86cc, 1, .02); K.beam(P(1, -6.95, b + .56), P(1, -6.87, b + .84), .018, 0x2479bb); }
}
