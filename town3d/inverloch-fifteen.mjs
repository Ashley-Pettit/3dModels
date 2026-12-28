// 15 Williams Street: the pink house behind the clipped hedge, next to the childcare centre (Ash, 28 December 2026, with a picture of it: "render this house"). It was a plain salmon box with another on top.
//   The front is grey render on four piers, with a porch behind them and a terrace on top: a steel rail round it, two cordylines in pots. The pale pink rooms upstairs stand back from that, flat along the top, with
//   the grey iron roof just showing over them. Down the back is a low pink wing with a pergola, the garage is at the end of the drive, and there's a pale shed in the yard.
//
// Measured off Google Street View of October 2025, from three spots along the street: a corner seen from two of them comes out the same to about 20 cm. What can't be seen from the street is off the satellite picture
// (the back wing's shape, the pergola, the shed). It was looked at and drawn by hand: no picture is in here. Guesses: every window on the north and west sides, the front door (it's in the shade of the porch), the
// shed's walls, and the garden behind the hedge that nobody sees. The town's footpath is up to 4 m inside the real boundary on this side, so the front garden is that much shorter than it is.
// Its hedge, drive, fence and letterbox are in inverloch-williams-west.mjs. Left out: who lives there, and the cars.
import { clear } from "./inverloch-kit.mjs?v=13";
import { scrub, HUES } from "./inverloch-scrub.mjs?v=2";
import { at, to, box4, from, rect, dim, homeParts, gums } from "./inverloch-home-parts.mjs?v=1";

// in the street's own measure (u metres east, v north): the face of the grey front, the pink wall at the back of the porch, the house's south and north sides, and where its two-storey part stops to the west
export const FRONT = -40.65, PORCH = -41.95, SOUTH = -12.65, NORTH = -1.1, STEP = -45.76, WEST = -48.8;
export const WING = [-55.3, STEP, -12.4, -.8], GARAGE = [-49.7, -42.9, -1.87, 1.9], SHED = [-67.8, -58.6, -3.7, .35];
// the gaps between the piers: the south one, the front door's, the north one. The upstairs rooms' walls, going round. The front door
export const BAYS = [[-12.3, -9.1], [-8, -6.45], [-5.43, -1.99]], ROOMS = [[WEST, -10.78], [STEP, -10.78], [STEP, -8.88], [PORCH, -8.88], [PORCH, -5.17], [-43.4, -5.17], [-43.4, NORTH], [WEST, NORTH]], DOOR = [-8.5, -7.44];
// heights over the ground at the front: the porch's ceiling, the terrace's floor, the grey parapet (low in the middle, high at the ends), its rail, the low wing, and the top of the house
export const HIGH = { head: 2.94, deck: 3.42, low: 4.09, high: 4.35, rail: 4.48, wing: 3.63, top: 6.3 };
const MIDDLE = [-52.67, -506.6];   // (of the mapped building it stands in for)
export const gone = (x, z) => Math.hypot(x - MIDDLE[0], z - MIDDLE[1]) < 2;
export const HOMES = [box4(WING[0], PORCH, SOUTH, GARAGE[2]), box4(...GARAGE)];   // (whose walls you can press on to claim it)
export const noPeople = (x, z) => { const [u, v] = from(x, z); return u > -81 && u < -33.3 && v > -13.2 && v < 3; };
export const clearings = clear(box4(-79.6, -33.6, -13, 2.9), MIDDLE, [.99172, .1284]);
export const art = { number: [.3, .2, 90, (g, w, h, { text }) => text("15", w / 2, h * .54, h * .95, w * .9, "#d2cdbf", { weight: 700 }), true, 1] };

const PALE = 0xe0d1ca, PINK = 0xcbb2a2, GREY = 0xa9a291, CAP = 0x6f6a60, FRAME = 0x57524a, IRON = 0x8d9190, STEEL = 0xb9bdbf, BLIND = 0xe8edf0, GLASS = { hex: 0x5a6870, low: 0x1c2327 }, DARK = { hex: 0x3d464b, low: 0x15191b };

export function build(K, T, m) {
  const { solid, small, rgb, ground, quad, tri } = K, H = homeParts(K), G = scrub(K, { seed: 15 }), { south, northern, west, east, P3, win, pipe } = H, land = (u, v) => ground(...at(u, v));
  const Y = land(-40.3, -2), foot = -1.4, { head, deck, low, high, rail, wing, top } = HIGH, C = (u, v, h) => P3(u, v, Y + h), flat = (u0, u1, v0, v1, h, hex) => quad(solid, C(u0, v0, h), C(u1, v0, h), C(u1, v1, h), C(u0, v1, h), rgb(hex));
  // a wall by which way it faces, from its low end to its high one (u or v) at a v or a u of its own: its frame, and how a hole in it, given the same way, sits in that
  const plus = a => ([p, q, ...h]) => [p - a, q - a, ...h], minus = b => ([p, q, ...h]) => [b - q, b - p, ...h];
  const S = (a, b, v) => [south(a, b, v, Y), plus(a)], N = (a, b, v) => [northern(a, b, v, Y), minus(b)], E = (a, b, u) => [east(a, b, u, Y), plus(a)], W = (a, b, u) => [west(a, b, u, Y), minus(b)];
  const wall = ([F, turn], hex, h0, h1, holes = [], k = 1) => { const c = holes.map(turn); F.skin("plain", hex, rect(0, F.L, h0, h1), c.map(q => rect(...q)), { k }); return [F, ...c]; };
  // a metal cap along the top of some walls: their corners, all square, with the outside on your right as you go. `round`: it comes back to where it starts
  const rim = (pts, h, { wide = .27, round = false } = {}) => { const n = pts.length, way = i => { const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; };
    const off = (i, o) => { const a = round || i ? way((i + n - 1) % n) : [0, 0], b = round || i < n - 1 ? way(i) : [0, 0]; return [pts[i][0] + (a[0] + b[0]) * o, pts[i][1] + (a[1] + b[1]) * o]; }, side = (p, q, k) => quad(solid, C(...p, h - .05), C(...q, h - .05), C(...q, h + .04), C(...p, h + .04), rgb(CAP, k));
    for (let i = 0; i < (round ? n : n - 1); i++) { const j = (i + 1) % n, a = off(i, .03), b = off(j, .03), c = off(j, -wide), d = off(i, -wide); quad(solid, C(...a, h + .04), C(...b, h + .04), C(...c, h + .04), C(...d, h + .04), rgb(CAP)); side(a, b, .95); side(c, d, .85); if (!round && !i) side(d, a, .9); if (!round && j === n - 1) side(b, c, .9); } };
  // iron on a slope: corners [u, v, how far in from the roof's edge], foot first, on a roof that starts at `h` and climbs `t` a metre; and the caps along its ridges
  const slope = (h, t, ...q) => K.plate(q.map(([u, v, d = 0]) => C(u, v, h + d * t)), IRON, { t: .04, under: 0x6d706f, skip: [0, 1, 2, 3, 4] }), ridge = (h, t, ...q) => { const P = q.map(([u, v, d = 0]) => C(u, v, h + d * t + .02)); for (let i = 0; i + 1 < P.length; i++) K.beam(P[i], P[i + 1], .075, dim(IRON, 1.06), 1, .025); };
  const bars = { frame: FRAME, w: .06, d: .1, jamb: FRAME }, shut = { blind: [BLIND, 1], slats: true };

  // ==== the grey front: piers with a fascia right across them, a step down in it along the middle, and its own thickness everywhere you can see it
  { const F = east(SOUTH, NORTH, FRONT, Y), L = F.L, a = v => v - SOUTH, dip = [-10.9, -3.07].map(a), ring = [[0, foot]]; for (const [p, q] of BAYS) ring.push([a(p), foot], [a(p), head], [a(q), head], [a(q), foot]); ring.push([L, foot], [L, high], [dip[1], high], [dip[1], low], [dip[0], low], [dip[0], high], [0, high]);
    F.skin("plain", GREY, ring); for (const [p, q] of BAYS) F.jamb(rect(a(p), a(q), foot, head), .3, GREY, .8); for (const [p, q] of [[-9.1, -8], [-6.45, -5.43], [-1.99, NORTH]]) west(p, q, FRONT - .3, Y).flat(GREY, 0, q - p, foot, head, 0, .8);
    northern(FRONT - .3, FRONT, NORTH, Y).flat(GREY, 0, .3, foot, head, 0, .92); northern(-43.4, FRONT, NORTH, Y).flat(GREY, 0, FRONT + 43.4, head, high, 0, .92);
    // (behind it, round the terrace: 25 cm thick)
    const I = west(-12.4, -1.35, FRONT - .25, Y); for (const [p, q, h] of [[-12.4, -10.9, high], [-10.9, -3.07, low], [-3.07, -1.35, high]]) I.flat(GREY, -1.35 - q, -1.35 - p, deck, h, 0, .9); south(-43.4, FRONT - .25, -1.35, Y).flat(GREY, 0, 2.5, deck, high, 0, .9);
    northern(STEP + .25, FRONT - .25, -12.4, Y).flat(PINK, 0, FRONT - STEP - .5, deck, high, 0, .9); east(-12.4, -10.78, STEP + .25, Y).flat(PINK, 0, 1.62, deck, high, 0, .9); northern(FRONT - .25, FRONT, -10.9, Y).flat(GREY, 0, .25, low, high, 0, .9); south(FRONT - .25, FRONT, -3.07, Y).flat(GREY, 0, .25, low, high, 0, .9);
    rim([[STEP, -10.78], [STEP, SOUTH], [FRONT, SOUTH], [FRONT, -10.9]], high); rim([[FRONT, -10.87], [FRONT, -3.1]], low); rim([[FRONT, -3.07], [FRONT, NORTH], [-43.4, NORTH]], high);
    F.pic("number", a(-1.77), a(-1.47), 2.24, 2.44, .012); }
  // the rail, and three wires under it where the parapet's low
  { const o = .125, path = [[STEP + o, -10.8], [STEP + o, SOUTH + o], [FRONT - o, SOUTH + o], [FRONT - o, NORTH - o], [-43.38, NORTH - o]]; for (let i = 0; i + 1 < path.length; i++) K.beam(C(...path[i], rail), C(...path[i + 1], rail), .024, STEEL); const post = (u, v, h) => K.pole(...at(u, v), Y + h, Y + rail, .018, dim(STEEL, .9));
    for (const v of [-10.6, -9.25, -7.76, -6.22, -4.65, -3.35]) post(FRONT - o, v, low); for (const [u, v] of [[-45, SOUTH + o], [-43.6, SOUTH + o], [-42.2, SOUTH + o], [FRONT - o, -11.7], [FRONT - o, -2.1], [-42.1, NORTH - o]]) post(u, v, high); if (!small) for (const h of [4.2, 4.29, 4.38]) K.beam(C(FRONT - o, -10.88, h), C(FRONT - o, -3.09, h), .005, STEEL); }

  // ==== downstairs: the tall blank south wall; the porch's back wall with two wide windows of three panes, curtains behind them, and the front door between
  { wall(S(STEP, FRONT, SOUTH), PINK, foot, high); const R = west(SOUTH, -10.78, STEP, Y); R.skin("plain", PINK, [[0, wing - .2], [1.62, wing - .2], [1.62, foot], [1.87, foot], [1.87, high], [0, high]]); northern(PORCH, FRONT - .3, -12.3, Y).flat(PINK, 0, 1, foot, head, 0, .85);
    const [F, a, d, b] = wall(E(-12.3, GARAGE[2], PORCH), PINK, foot, head, [[-12, -9.31, .42, 2.55], [...DOOR, .05, 2.55], [-5.18, -2.49, .42, 2.55]]);
    for (const q of [a, b]) { win(F, q, { ...bars, w: .07, cols: [.345, .68], ...GLASS }); const c = q[1] - q[0], curtain = (p, r, hex) => { const n = small ? 5 : 14, x0 = q[0] + c * p + .05, w = (c * (r - p) - .1) / n; for (let i = 0; i < n; i++) F.flat(hex, x0 + i * w, x0 + (i + 1) * w, .5, 2.47, -.086, i % 2 ? .84 : 1); }; curtain(.345, .68, 0x77929f); curtain(.02, .345, 0x3b4245); curtain(.68, .98, 0x3b4245); F.box(q[0] - .06, q[1] + .06, 0, .05, .36, .42, dim(PINK, .95)); }
    win(F, d, { ...bars, w: .08, cols: [.3], ...DARK }); F.box(d[0] + .47, d[0] + .5, -.09, -.03, .95, 1.35, STEEL);
    northern(GARAGE[1], PORCH, GARAGE[2], Y).flat(PINK, 0, PORCH - GARAGE[1], foot, head, 0, .92); K.ceil(box4(PORCH, FRONT - .3, -12.3, NORTH), Y + head, 0xc9bcb0); K.ceil(box4(GARAGE[1], PORCH, GARAGE[2], NORTH), Y + head, 0xc9bcb0);
    // (its floor, a rail across in front of the door: you come in at either end)
    const R0 = [PORCH, FRONT + .12, -12.3, NORTH], R1 = [GARAGE[1], PORCH, GARAGE[2], NORTH]; for (const q of [R0, R1]) { K.pave(box4(...q), Y + .05, 0xa39f97); K.floor(box4(...q), Y + .05); } for (const [Q, l] of [[east(R0[2], R0[3], R0[1], Y), R0[3] - R0[2]], [northern(FRONT, R0[1], NORTH, Y), .12], [northern(R1[0], FRONT - .3, NORTH, Y), FRONT - .3 - R1[0]], [south(FRONT, R0[1], R0[2], Y), .12]]) Q.flat(0xb9b5ab, 0, l, foot, .05, 0); { const [p, q] = BAYS[1]; for (const h of [1.23, .7]) K.beam(C(FRONT - .15, p, h), C(FRONT - .15, q, h), .02, STEEL); K.wallIn(box4(FRONT - .2, FRONT - .1, p, q)); } }

  // ==== upstairs, all to one height, a metal cap round the lot
  { wall(S(WEST, STEP, -10.78), PALE, wing - .2, top, [[-48.03, -47.51, 3.95, 5.58], [-47.07, -46.58, 3.95, 5.58]], .97).slice(1).forEach((q, i, all) => win(south(WEST, STEP, -10.78, Y), q, { ...bars, w: .045, ...GLASS }));
    wall(E(-10.78, -8.88, STEP), PALE, deck - .1, top); wall(S(STEP, PORCH, -8.88), PALE, deck - .1, top, [], .97); wall(N(-43.4, PORCH, -5.17), PALE, deck - .1, top, [], .97);
    { const [F, q] = wall(E(-8.88, -5.17, PORCH), PALE, deck - .1, top, [[-8.68, -5.38, deck + .04, 5.62]]); win(F, q, { ...bars, w: .055, cols: [.5], ...GLASS, ...shut }); }
    { const [F, q, d] = wall(E(-5.17, NORTH, -43.4), PALE, deck - .1, top, [[-4.65, -2.87, 4.94, 5.54], [-2.1, -1.3, deck + .02, 5.53]]); win(F, q, { ...bars, cols: [.5], ...DARK, blind: [BLIND, .95], slats: true }); F.box(q[0] - .05, q[1] + .05, 0, .05, q[2] - .06, q[2] - .001, CAP); win(F, d, { ...bars, w: .09, rows: [.33], hex: 0x76868a, low: 0x4c585c }); F.box(d[1] - .16, d[1] - .13, -.09, -.04, 4.35, 4.6, STEEL); }
    { const [F, ...q] = wall(N(WEST, -43.4, NORTH), PALE, deck - .1, top, [[-47.7, -46.5, 4.85, 5.55], [-45.4, -44.6, 4.85, 5.55]], .97); for (const c of q) win(F, c, { ...bars, cols: c[1] - c[0] > 1 ? [.5] : [], ...GLASS, blind: [BLIND, .4], slats: true }); F.box(.04, .55, 0, .2, top - .33, top - .1, CAP); pipe(F, .3, 4.0, top - .33, PALE); }
    { const [F, ...q] = wall(W(-10.78, NORTH, WEST), PALE, wing - .3, top, [[-9.7, -8.1, 4.5, 5.55], [-4.8, -3, 4.5, 5.55]]); for (const c of q) win(F, c, { ...bars, cols: [.5], ...GLASS, blind: [BLIND, .5], slats: true }); }
    { const F = south(WEST, STEP, -10.78, Y), a = u => u - WEST; F.box(a(-46.5), a(-45.87), 0, .2, top - .33, top - .1, CAP); pipe(F, a(-46.12), wing - .12, top - .33, PALE); }
    // (the two round lights, one each side of the wide window)
    for (const [u, v] of [[STEP + .09, -10.28], [-42.6, -5.08]]) { const [x, z] = at(u, v); K.lump(x, Y + 5.88, z, .13, .1, .13, 0xe3dcc4, 0); }
    rim(ROOMS, top, { wide: .2, round: true });
    // the roof behind that: a hip along the lot, a smaller one out over the wide window and another over the south end, all climbing the same
    const h = top - .06, t = .296, R = (...q) => slope(h, t, ...q); R([-48.6, -7.36], [-48.6, -10.58], [-47.28, -9.26, 1.32], [-47.28, -7.36, 1.32]); R([-48.6, -1.3], [-48.6, -7.36], [-47.28, -7.36, 1.32], [-46.1, -6.18, 2.5], [-46.1, -3.8, 2.5]); R([-48.6, -10.58], [-45.96, -10.58], [-47.28, -9.26, 1.32]);
    R([-45.96, -10.58], [-45.96, -8.68], [-47.28, -7.36, 1.32], [-47.28, -9.26, 1.32]); R([-45.96, -8.68], [-45.255, -8.68], [-45.255, -7.025, 1.655], [-46.1, -6.18, 2.5], [-47.28, -7.36, 1.32]); R([-45.255, -8.68], [-42.15, -8.68], [-43.805, -7.025, 1.655], [-45.255, -7.025, 1.655]); R([-42.15, -8.68], [-42.15, -5.37], [-43.805, -7.025, 1.655]);
    R([-42.15, -5.37], [-43.6, -5.37], [-45.255, -7.025, 1.655], [-43.805, -7.025, 1.655]); R([-43.6, -5.37], [-43.6, -1.3], [-46.1, -3.8, 2.5], [-46.1, -6.18, 2.5], [-45.255, -7.025, 1.655]); R([-43.6, -1.3], [-48.6, -1.3], [-46.1, -3.8, 2.5]);
    for (const q of [[[-48.6, -1.3], [-46.1, -3.8, 2.5], [-46.1, -6.18, 2.5]], [[-43.6, -1.3], [-46.1, -3.8, 2.5]], [[-42.15, -8.68], [-43.805, -7.025, 1.655], [-45.255, -7.025, 1.655], [-46.1, -6.18, 2.5]], [[-42.15, -5.37], [-43.805, -7.025, 1.655]], [[-48.6, -10.58], [-47.28, -9.26, 1.32], [-47.28, -7.36, 1.32], [-46.1, -6.18, 2.5]], [[-45.96, -10.58], [-47.28, -9.26, 1.32]]]) ridge(h, t, ...q);
    { const [x, z] = at(-45.3, -5.9); K.pole(x, z, Y + h + .42, Y + h + .7, .045, 0x9da1a0); K.pole(x, z, Y + h + .7, Y + h + .79, .11, 0x8d9190); }
    // the terrace's floor, and the cordylines
    for (const r of [[STEP + .25, FRONT - .25, -12.4, -10.78], [STEP, FRONT - .25, -10.78, -8.88], [PORCH, FRONT - .25, -8.88, -5.17], [-43.4, FRONT - .25, -5.17, -1.35]]) flat(...r, deck, 0x9c958a); }

  // ==== the low wing along the south fence, flat along the top there with the roof coming up behind it, and its three tall windows and a small one
  { const [u0, u1, v0, v1] = WING, eave = wing - .18, [F, ...q] = wall(S(u0, u1, v0), PINK, foot, wing, [[-54.3, -52.68, .5, 2.63], [-50.6, -49.17, .5, 2.62], [-48.24, -47.74, 2.1, 2.71], [-47.2, -46.07, 1.76, 2.62]], .97); q.forEach((c, i) => { win(F, c, { ...bars, w: .05, d: .16, jamb: PINK, cols: i === 2 ? [] : [.52], ...DARK, cloth: i === 3 ? 0x9d9a8c : undefined, drawn: .42 }); if (i > 1) F.box(c[0] - .02, c[1] + .02, 0, .04, c[2] - .12, c[2], dim(PINK, .92)); });
    const a = u => u - u0; F.box(a(-49.83), a(-49.07), 0, .2, 3.17, 3.5, CAP); pipe(F, a(-49.3), foot, 3.17, PINK); pipe(F, a(-48.62), foot, 2.9, PINK); rim([[u0, v0], [u1, v0]], wing, { wide: .22 });
    { const [Q, d, w] = wall(W(v0, v1, u0), PINK, foot, eave, [[-10.7, -8.3, .1, 2.35], [-5.2, -3.4, .9, 2.3]]); for (const c of [d, w]) win(Q, c, { ...bars, cols: [.5], ...GLASS }); pipe(Q, Q.L - .1, foot, eave, PINK); Q.flat(PINK, Q.L - .22, Q.L, eave, wing - .05, 0); }
    { const [Q, w] = wall(N(u0, GARAGE[0], v1), PINK, foot, eave, [[-53.6, -51.8, .9, 2.3]], .97); win(Q, w, { ...bars, cols: [.5], ...GLASS }); }
    const t = .287, R = (...p) => slope(eave, t, ...p), b0 = -12.18, b1 = -.45, a0 = -55.65, a1 = WEST, d = (a1 - a0) / 2, r = (a0 + a1) / 2; R([a0, b1], [a0, b0], [r, b0 + d, d], [r, b1 - d, d]); R([a0, b0], [a1, b0], [r, b0 + d, d]); R([a1, b0], [a1, b1], [r, b1 - d, d], [r, b0 + d, d]); R([a1, b1], [a0, b1], [r, b1 - d, d]);
    ridge(eave, t, [a0, b0], [r, b0 + d, d], [r, b1 - d, d], [a0, b1]); ridge(eave, t, [a1, b0], [r, b0 + d, d]); ridge(eave, t, [a1, b1], [r, b1 - d, d]); flat(WEST, STEP, b0, -10.78, eave, dim(IRON, .8));
    K.ceil(box4(a0, u0, v0, b1), Y + eave - .06, 0xc9bcb0); K.ceil(box4(u0, GARAGE[0], v1, b1), Y + eave - .06, 0xc9bcb0); H.gutter(C(a0 - .05, b1 + .05, eave - .03), C(a0 - .05, v0, eave - .03), CAP); H.gutter(C(GARAGE[0] - .32, b1 + .05, eave - .03), C(a0 + .02, b1 + .05, eave - .03), CAP);
    // the dark skylight on it, and the pergola out the back
    const L = (u, v, z) => C(u, v, eave + (u - a0) * t + z); quad(solid, L(-54.35, -6.4, .05), L(-52.75, -6.4, .05), L(-52.75, -4.1, .05), L(-54.35, -4.1, .05), rgb(0x2b2f33));
    for (const v of [-12.2, -9.4, -6.6]) { const g = land(-58.4, v) - Y; K.box(at(-58.4, v), [.99172, .1284], .1, 2.5 - g, .1, Y + g, 0x565c59); K.post(...at(-58.4, v), .1); } K.beam(C(-58.4, -12.4, 2.56), C(-58.4, -6.4, 2.56), .045, 0x565c59, 1, .07); for (let i = 0; i < 6; i++) { const v = -12.15 + i * 1.12; K.beam(C(-58.75, v, 2.7), C(-55.32, v, 2.7), .04, 0x7d8280, 1, .07); } }

  // ==== the garage: a dark roller door at the end of the drive, and a roof that leans back on the house
  { const [u0, u1, v0, v1] = GARAGE, eave = 3.41, F = east(v0, v1, u1, Y), a = v => v - v0, r = rect(a(-.97), a(1.55), .02, 2.28); F.skin("plain", PINK, [[0, foot], [F.L, foot], [F.L, eave], [a(NORTH), eave], [a(NORTH), head], [0, head]], [r]); F.jamb(r, .14, PINK, .8); F.skin("rib", 0x706e66, r, [], { o: -.14, across: true });
    wall(N(u0, u1, v1), PINK, foot, eave, [], .97); wall(W(v1 - 2.7, v1, u0), PINK, foot, eave); const t = .296, b = v1 + .25, [p, q] = [u0 - .3, u1 + .3], d = b - NORTH - .012, R = (...c) => slope(eave, t, ...c); R([q, b], [p, b], [p + d, NORTH + .012, d], [q - d, NORTH + .012, d]); R([q, NORTH + .012], [q, b], [q - d, NORTH + .012, d]); R([p, b], [p, NORTH + .012], [p + d, NORTH + .012, d]);
    ridge(eave, t, [q, b], [q - d, NORTH + .06, d]); ridge(eave, t, [p, b], [p + d, NORTH + .06, d]); K.ceil(box4(p, q, v1, b), Y + eave - .06, 0xc9bcb0); K.ceil(box4(u1, q, NORTH + .012, v1), Y + eave - .06, 0xc9bcb0); H.gutter(C(q + .05, b + .05, eave - .03), C(p, b + .05, eave - .03), CAP); H.gutter(C(q + .05, NORTH + .06, eave - .03), C(q + .05, b, eave - .03), CAP); }

  // ==== the shed in the yard: pale iron, its ridge along it
  { const [u0, u1, v0, v1] = SHED, y = Math.max(...[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => land(...p))) - Y, h = y + 2.35, CREAM = 0xcfc9ba, mid = (v0 + v1) / 2, rise = .62; const [F, w, d] = wall(S(u0, u1, v0), CREAM, y - 1, h, [[-66.4, -65, y + 1, y + 1.95], [-62.4, -61.5, y + .04, y + 2.05]]); win(F, w, { frame: 0x8b8f8e, cols: [.5], ...GLASS }); F.jamb(rect(...d), .05, CREAM); F.flat(0x9b978b, ...d, -.05); wall(N(u0, u1, v1), CREAM, y - 1, h, [], .97);
    for (const [Q, k] of [[west(v0, v1, u0, Y), .97], [east(v0, v1, u1, Y), 1]]) Q.skin("plain", CREAM, [[0, y - 1], [Q.L, y - 1], [Q.L, h], [Q.L / 2, h + rise - .03], [0, h]], [], { k }); const P = (u, s, z) => C(u, mid + s * ((v1 - v0) / 2 + .15), h + z); for (const s of [-1, 1]) { const a = s < 0 ? u0 - .12 : u1 + .12, b = s < 0 ? u1 + .12 : u0 - .12; K.plate([P(a, s, -.02), P(b, s, -.02), C(b, mid, h + rise), C(a, mid, h + rise)], 0xd3d4cf, { t: .05, edge: 0xb9bab5, skip: [2] }); }
    K.wallIn(box4(...SHED)); }

  // ==== the ground: lawn front and back, the drive black between its pale edges, a bed of white pebbles along the porch, and the paved yard
  { K.lay("lawn", to([-79.6, -13.05], [-32.95, -13.05], [-34.9, -.4], [-34.9, 2.6], [-79.6, 2.6])); K.lay("concrete", to([-42.88, -1.05], [-41.1, -1.05], [-39.3, -.38], [-34, -.38], [-34, 2.55], [-42.88, 2.55])); K.lay("asphalt", to([-42.86, -.78], [-41.2, -.78], [-39.35, -.1], [-34.2, -.1], [-34.2, 2.27], [-42.86, 2.27])); K.lay(0xb7a294, to([-62.6, -9.4], [-55.32, -12.9], [-55.32, -.4], [-49.8, -.4], [-49.8, 2.5], [-58.5, 2.5], [-58.5, -3.8], [-62.6, -3.8]));
    const bed = [[-40.5, -6.9], [-39.3, -6.6], [-38.95, -5.4], [-39.35, -4], [-39.95, -2.7], [-40.5, -2.2]]; K.lay(0xd8d5ca, to(...bed)); if (!small) K.edge(to(...bed.slice(1, -1)), .16, .12, 0x94806c); K.lay("bark", to([-40.5, -13], [-35.6, -13], [-35.9, -9.9], [-38, -9.3], [-40.5, -9.2])); K.edge(to([-35.2, -.62], [-35.9, -2.9]), .2, .2, 0x8a7f72);
    for (const [u, v, r] of [[-39.75, -5.9, .42], [-39.6, -4.6, .34], [-35.7, -1.5, .38], [-36, -2.5, .34]]) K.tussock(...at(u, v), r, r * 1.5, [0x8f9a4e, 0xa7a75c, 0x75853f]); K.fence(to([-79.75, -13.4], [-80.9, 3]), { kind: "paling", h: 1.65, hex: 0x857e74 }); }
  // the big gum over the back lane, which stands up behind the house from anywhere on the street
  gums(K, G, HUES).gum(at(-88.5, 6), { h: 21, r: .52, w: 10, n: small ? 9 : 15, arms: 5, fork: .27, from: .4, hue: "gum", bark: 0x7d5f4d, skin: 0xa08471 });
  // the glossy magnolia by the corner, a silver-green bush by the hedge, and the spiky ones: on the ground, and the two in pots up on the terrace
  { const spikes = ([x, z], y, r, hexes, n = small ? 14 : 30) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + K.rnd() * .5, e = -.3 + 1.6 * (i * .618 % 1), l = r * (.8 + K.rnd() * .35), c = Math.cos(a), s = Math.sin(a), q = Math.cos(e), up = Math.sin(e), w = r * .042, t = rgb(hexes[i % hexes.length], .85 + K.rnd() * .3), P = (d, k, h) => [x + c * d * q - s * w * k, y + d * up + h, z + s * d * q + c * w * k]; quad(solid, P(.03, -.6, 0), P(.03, .6, 0), P(l * .55, 1, .02), P(l * .55, -1, .02), t); tri(solid, P(l * .55, -1, .02), P(l * .55, 1, .02), P(l, 0, -l * .16), t); } };
    const GOLD = [0xa9b04c, 0x8b9a45, 0xc4b765, 0x74873c], pot = (u, v, w, h) => { const p = at(u, v); K.box(p, [.99172, .1284], w, h, w, Y + deck + .01, 0x6c625a); return p; }; { const p = pot(-42.35, -3.86, .4, .42), y = Y + deck + .4; K.limb([p[0], y, p[1]], [p[0] + .03, y + 1.5, p[1]], .045, .035, 0x8d7a63); spikes([p[0] + .03, p[1]], y + 1.52, .52, GOLD); spikes(p, y + .2, .62, GOLD); } { const p = pot(-42.4, -4.85, .32, .32); spikes(p, Y + deck + .5, .5, GOLD, small ? 9 : 18); }
    { const p = at(-39.2, -10.55), g = ground(...p); K.limb([p[0], g - .1, p[1]], [p[0], g + .55, p[1]], .07, .06, 0x8d7a63); spikes(p, g + .6, .95, [0x9db04a, 0xb8c060, 0x7d9440]); }
    const [x, z] = at(-38.75, -12.0); G.tree(x, z, 5.4, 1.85, { hue: "leaf", trunks: 3, r: .1, from: .1, n: small ? 8 : 14, bark: 0x8a8074 }); K.plant(x, z, .2); G.alone(...at(-36.6, -11.2), 1.15, 2.7, "salt"); G.alone(...at(-35.9, -12.3), .9, 1.9, "olive"); }

  // what you can't walk through (the porch is open: you can walk along it to the front door)
  for (const r of [[WEST, PORCH, SOUTH, GARAGE[2]], [WING[0], WEST, WING[2], WING[3]], GARAGE, [PORCH, FRONT, SOUTH, -12.3], [FRONT - .3, FRONT, -9.1, -8], [FRONT - .3, FRONT, -6.45, -5.43], [FRONT - .3, FRONT, -1.99, NORTH]]) K.wallIn(box4(...r));
}
