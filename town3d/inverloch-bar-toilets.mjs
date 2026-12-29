// The public toilets by the bar beach car park on Surf Parade, just past Norman Road. Ash, 30 December 2026, of the list of known issues: "Fix the list known issues". Go to had them, and there was nothing there.
//
// A small shed of pale corrugated iron under one sloping roof, high over the porch at the north-east end and low at the other: two doors either side of a mirror and a steel basin, dark red-brown boards over them,
// three steel posts, and a store's door on the side by the path. How big it is and which way it faces are off the state's aerial photo (its roof is 6.1 x 5.2 m there), and the rest was worked out from two street
// photos a few metres off, which agree with it to 20 cm or so. Nobody's picture is in here.
//
// The town's path ran straight through it, up to 1.9 m out of place, so that stretch is taken up and laid again where the aerial has it. Guesses: the back wall, which no photo shows, and how far back the porch's
// slab goes. Left out: what's inside, the notices, the posts and signs along the car park, and the tables on the lawn past it.
import { inside, line, clear, four } from "./inverloch-kit.mjs?v=14";
import { bits } from "./inverloch-bits.mjs?v=5";

// a: metres along the side by the path, from the porch's end; b: back from the path
const O = [-1333.52, 505.04], W = [-.6163, .7875], V = [.7875, .6163];
export const at = (a, b) => [O[0] + W[0] * a + V[0] * b, O[1] + W[1] * a + V[1] * b];
const P = (...q) => q.map(p => at(...p));
export const L = 3.98, D = 4.4, ROOF = { a: [-1.96, 4.14], b: [-.35, 4.85], high: 3.06, fall: .128 }, POSTS = [0, 2.3, 4.4].map(b => at(-1.24, b));
export const WALLS = P([0, 0], [L, 0], [L, D], [0, D]), SLAB = P([-1.98, -.3], [4.12, -.3], [4.12, 4.75], [-1.98, 4.75]);
// the path past it, off the aerial, from where it leaves the town's own to where it joins it again; and what's taken up for it
export const PATH = [[-1324.95, 497.35], [-1329.6, 499.6], [-1333.6, 502.4], [-1337.6, 507.1], [-1342.6, 512.6], [-1347, 516.85]], WIDE = 2.6;
const OLD = [PATH[0], [-1331.8, 503.2], PATH.at(-1)];

export const gone = () => false, noPeople = (x, z) => inside(SLAB, x, z);
export const clearings = [...OLD.slice(1).flatMap((b, i) => { const Q = line(OLD[i], b); return clear(four(Q, i ? -.6 : 0, Q.L + (i ? 0 : .6), -1.6, 1.6)); }).map(c => ({ ...c, roads: true })), ...clear(P([-4, -3.4], [6, -3.4], [6, 8.4], [-4, 8.4]))];

export function build(K) {
  const { small, ground } = K, B = bits(K), IRON = 0xc3c8c8, DOOR = 0xdde0de, STEEL = 0x8a9499, RED = 0x4f2a24, DARK = 0x1d1a18, ACROSS = { across: true };   // (the iron's ribs run along the walls, not up them)
  // the slab's level, and clear of the land under it, which falls away at the back
  let Y = -1e9; for (let a = -1.98; a <= 4.12; a += .61) for (let b = -.3; b <= 4.75; b += .5) Y = Math.max(Y, ground(...at(a, b))); Y += .05;
  const on = (p, q) => K.on(at(...p), at(...q), Y), X = (a, b, h) => { const [x, z] = at(a, b); return [x, Y + h, z]; }, top = a => ROOF.high - ROOF.fall * (a - ROOF.a[0]), wall = a => top(a) - .24;

  // ==== the ground: the path, the piece between it and the slab, and the slab with its edge down into the grass
  K.strip("concrete", PATH, WIDE); { const Q = [PATH[2], PATH[3]], F = line(...Q); K.lay("concrete", [F.at(-.6, WIDE / 2 - .05), at(-1.98, -.28), at(4.12, -.28), F.at(F.L + .5, WIDE / 2 - .05)].map(p => p)); }
  K.pave(SLAB, Y, 0xb5b2a9); SLAB.forEach((p, i) => { const F = K.on(p, SLAB[(i + 3) % 4], Y); F.flat(0xa3a097, 0, F.L, -.6, 0, 0); }); K.floor(SLAB, Y);

  // ==== the walls. The porch's: a door, the basin under its mirror, a panel, and the other door
  const door = (u0, u1, h = 2) => ({ at: [u0, u1, .02, h], d: .05, door: DOOR, frame: STEEL, jamb: STEEL, knob: false }), stud = (F, u, h, w = .05) => F.box(u - w, u + w, -.02, .03, 0, h, STEEL);
  { const F = on([0, D], [0, 0]), h = wall(0), low = 2.07; F.wall("rib", IRON, [[0, 0], [D, 0], [D, low], [0, low]], [door(.08, 1.02), door(3.27, 4.32)], ACROSS);
    F.flat(DARK, .05, D - .05, low + .02, h, -.07); F.box(.05, D - .05, -.02, .03, low, low + .05, STEEL); B.slats(F, .05, D - .05, .012, low + .07, 4, { hex: RED, open: 4, gap: .012 }); for (const u of [.05, 1.08, 2.19, 3.21, D - .05]) stud(F, u, h);
    F.box(1.33, 1.93, .001, .02, 1.12, 1.92, STEEL); F.flat(0x9fb4bd, 1.37, 1.89, 1.16, 1.88, .03); F.box(1.36, 1.9, .001, .36, .74, .98, 0xb7bcbe); F.box(1.42, 1.84, .001, .24, .56, .74, 0xa6acae); F.box(1.41, 1.85, .05, .3, .981, .984, 0x5f6668); F.box(1.61, 1.65, .001, .16, 1.03, 1.07, 0x9aa1a4);
    F.flat(0x2a5b9c, 3.62, 3.84, 1.4, 1.62, -.036); F.flat(0xf1f3f2, 3.7, 3.76, 1.45, 1.57, -.026); for (const u of [.9, 3.4]) F.box(u - .02, u + .02, -.05, .02, .92, 1.16, 0x6b7174); }
  // ---- the side by the path, with the store's door at the low end
  { const F = on([0, 0], [L, 0]); F.wall("rib", IRON, [[0, 0], [L, 0], [L, wall(L)], [0, wall(0)]], [door(3.03, 3.9, 1.96)], ACROSS); for (const u of [.05, 2.62, 2.95, L - .05]) stud(F, u, wall(u) - .01, u > 2 && u < 3 ? .035 : .05); }
  // ---- the low end: the power board and the meter box; and the back
  { const F = on([L, 0], [L, D]); F.skin("rib", IRON, [[0, 0], [D, 0], [D, wall(L)], [0, wall(L)]], [], ACROSS); for (const u of [.05, 2.2, D - .05]) stud(F, u, wall(L) - .01); F.box(.42, .86, .001, .2, .98, 1.4, 0x7f8a80); F.box(.6, .68, .001, .07, 0, .98, 0x8f979a); F.box(1.05, 1.62, .001, .16, .95, 1.52, 0xa9afb0); }
  { const F = on([L, D], [0, D]); F.skin("rib", IRON, [[0, 0], [L, 0], [L, wall(0)], [0, wall(L)]], [], ACROSS); for (const u of [.05, 2, L - .05]) stud(F, u, wall(L - u) - .01); }
  K.wallIn(WALLS);

  // ==== the roof: iron with two clear strips down it, on timber, and the posts that hold up the porch's end of it
  { const [a0, a1] = ROOF.a, [b0, b1] = ROOF.b, cut = [b0, 1.01, 1.37, 3.32, 3.68, b1]; for (let i = 0; i < 5; i++) { const light = i % 2; K.plate([X(a0, cut[i], top(a0)), X(a0, cut[i + 1], top(a0)), X(a1, cut[i + 1], top(a1)), X(a1, cut[i], top(a1))], light ? 0xa3abad : 0xd3d8d8, { t: .035, edge: 0xc9cecd, under: light ? 0xdfe6e8 : 0x8f8a84, eave: [V[0], V[1]] }); }
    for (const a of small ? [-1.82, -.6, 1.4, 4] : [-1.82, -.95, -.1, 1.2, 2.6, 4]) K.beam(X(a, b0 + .04, top(a) - .075), X(a, b1 - .04, top(a) - .075), .025, RED, 1, .035);
    for (const b of [-.03, 2.3, D + .03]) K.beam(X(a0 + .1, b, top(a0 + .1) - .17), X(a1 - .08, b, top(a1 - .08) - .17), .03, RED, .92, .06);
    for (const [i, b] of [0, 2.3, 4.4].entries()) { const [x, z] = POSTS[i], q = K.on([x - V[0] * .05, z - V[1] * .05], [x + V[0] * .05, z + V[1] * .05], Y); q.box(0, .1, -.05, .05, -.02, top(-1.24) - .23, STEEL); K.post(x, z, .07); }
    K.box(at(-.7, 2.1), V, 1.1, .06, .12, Y + top(-.7) - .3, 0xe4e7e4); const [x, z] = at(2.9, 1.9); K.pole(x, z, Y + top(2.9) - .1, Y + top(2.9) + 1.3, .035, 0xe2e5e4); }
}
