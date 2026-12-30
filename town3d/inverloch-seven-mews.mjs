// 7 The Mews: the red brick house at the round end of the street, with its double garage, and the cream shed it shares its drive with (Ash, 30 December 2026, with a picture of the map: "Render this house in inverloch").
// It was a plain grey box with a pale gable roof, on a lawn with a gum in it, and there was no shed at all.
//
// Where it all stands: the satellite picture (Google's, imagery marked 2026), set on the town's own street and houses, which agree with it to a metre or so. How the fronts are laid out and what colour they are: Google
// Street View of October 2025, from the one spot in the street that sees them, looked at and drawn by hand: no picture is in here. Guesses: every wall you can't see from the street and the windows in it, the garage door
// (it was up), the shed's second one (so was that), the front door (it's in the shade of its porch), the roof over the wider back part, and the garden behind.
// Left out: whoever was there, the cars, what's in the garage and the shed, the trailer, and the wire on the shed's mast.
import { clear, line, four } from "./inverloch-kit.mjs?v=15";
import { rect, dim, homeParts } from "./inverloch-home-parts.mjs?v=4";

// two measures, each u metres east and v metres south: the house's, from the gutter's corner over the garage, and the shed's, from its north-west corner
const frame = (O, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return { at: (u, v) => [O[0] + c * u - s * v, O[1] + s * u + c * v], from: (x, z) => [(x - O[0]) * c + (z - O[1]) * s, (z - O[1]) * c - (x - O[0]) * s] }; };
export const HOUSE = frame([-1699.95, -287.5], -8.5), SHED = frame([-1682.6, -299.3], 5.5);
export const box = (f, u0, u1, v0, v1) => [f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)];

// the walls: the garage, the front room, the long part behind, and where that's wider at the back [u0, u1, v0, v1]. PORCH: the floor in front of the door; PIER: the brick one at its corner
export const WALLS = { garage: [.5, 6.4, .5, 6], room: [7.6, 11, -.55, 2], long: [3, 11, 2, 22.7], back: [11, 13.1, 12.4, 22.7] };
export const PORCH = [5.88, 7.6, -.5, 2], PIER = [6.08, 6.57, -.55, -.07], SHEDS = [0, 7.6, 0, 9.35];
const HIGH = { eave: 2.55, door: 2.12, slope: .42, shed: 2.95, ridge: 3.9 };   // (metres over the floor; and how much the tiles climb in a metre)
// the drive: in over the kerb at the end of the street, to the garage and round to the shed
export const DRIVE = [[-1705.1, -299.8], [-1703.9, -299.42], [-1700.6, -299.55], [-1696.5, -298], [-1691.3, -298.4], [-1682.75, -298.6], [-1683.62, -291], [-1689.5, -292.5], [-1691.8, -291.2], [-1693.55, -289.35], HOUSE.at(6.4, .48), HOUSE.at(.75, .48), HOUSE.at(.6, -1.2), [-1700.2, -292.2], [-1701.45, -294.8], [-1706.84, -298.05], [-1706.25, -298.56]];
const LAWN = [[-1707.2, -297.75], [-1701.4, -295.4], [-1699.4, -291.5], HOUSE.at(.5, .4), HOUSE.at(-1.1, .4), HOUSE.at(-2.2, -1), [-1703.6, -291], [-1705.7, -294.4], [-1707.9, -297.3]];   // (where the plain house's own drive ran, further round)
const BED = [HOUSE.at(7.75, -.62), HOUSE.at(7.75, -1.75), HOUSE.at(9.2, -2.3), HOUSE.at(11.5, -2.3), HOUSE.at(12.3, -1.3), HOUSE.at(11.9, -.2), HOUSE.at(11.08, -.2), HOUSE.at(11.08, -.62)];
const FRONT = [[-1701.6, -303], [-1674, -301.4], [-1674.8, -288.6], [-1684.2, -287], [-1701.6, -292]];   // (the lawn in front, the drive and the shed)

export const HOMES = Object.values(WALLS).map(r => box(HOUSE, ...r));   // (press on its walls to claim it)
const YARD = box(HOUSE, -1.1, 17.4, -5, 26.4), within = (R, x, z) => R.every((p, i) => { const q = R[(i + 1) % R.length]; return (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]) >= 0; });
export const noPeople = (x, z) => within(YARD, x, z) || within(FRONT, x, z);
export const clearings = [...clear(YARD), ...clear(FRONT)];
export const art = { number: [.3, .3, 90, (g, w, h, { text }) => text("7", w / 2, h * .53, h * .95, w * .9, "#4a4038", { weight: 700 }), true, 1] };

const BRICK = 0x98524a, CREAM = 0xe8e2c8, SHUT = 0xe4dfd0, TILE = 0x6b696c, CAP = 0x82776f, RED = 0x8f302e, IRON = 0xc9d1d5, CLAD = 0xcfc5b1, DOOR = 0xc8bda3, PAVING = 0x7c746d, PALE = 0xdcd9d0, WOOD = 0x8d867b;

export function build(K, T, m) {
  const { solid, small, rgb, rnd, ground, quad } = K, H = homeParts(K), { win, tiles, caps, gutter, pipe, slats } = H, foot = -1.2, land = (f, u, v) => ground(...f.at(u, v));
  // a wall by which way it faces, from its low end to its high one (u or v) at a v or a u of its own: its frame, and how a hole in it, given the same way, sits in that
  const walls = (f, Y) => { const plus = a => ([p, q, ...h]) => [p - a, q - a, ...h], minus = b => ([p, q, ...h]) => [b - q, b - p, ...h], way = { N: (a, b, on) => [K.on(f.at(b, on), f.at(a, on), Y), minus(b)], S: (a, b, on) => [K.on(f.at(a, on), f.at(b, on), Y), plus(a)], E: (a, b, on) => [K.on(f.at(on, b), f.at(on, a), Y), minus(b)], W: (a, b, on) => [K.on(f.at(on, a), f.at(on, b), Y), plus(a)] };
    return (side, a, b, on, { mat = "brick", hex = BRICK, holes = [], h0 = foot, h1 = HIGH.eave + .02 } = {}) => { const [F, turn] = way[side](a, b, on), c = holes.map(turn); F.skin(mat, hex, rect(0, F.L, h0, h1), c.map(q => rect(...q)), { k: { N: .97, S: 1, E: .95, W: .93 }[side] }); return [F, ...c]; }; };
  // a door that rolls or folds up, shut: its own slats, a little proud of one another
  const shutter = (F, q, d, hex, n) => { if (small) n = Math.ceil(n / 3); F.jamb(rect(...q), d, hex, .7); F.flat(dim(hex, .62), ...q, -d - .012); const s = (q[3] - q[2]) / n; for (let i = 0; i < n; i++) F.box(q[0] + .012, q[1] - .012, -d, -d + .02 + (i % 2) * .006, q[2] + s * i + .003, q[2] + s * (i + 1) - .007, hex, .97 + (i % 2) * .05); };

  { // ======================================================== the house
    const f = HOUSE, Y = Math.max(land(f, 1.5, .5), land(f, 6, .5), land(f, 9, -.5)) + .07, wall = walls(f, Y), P = (u, v, h) => { const [x, z] = f.at(u, v); return [x, Y + h, z]; }, { eave, door, slope } = HIGH, bars = { frame: CREAM, w: .05, d: .09, jamb: CREAM, hex: 0x4a565c, low: 0x1a2023 };
    for (const r of [WALLS.garage, WALLS.room, WALLS.long, WALLS.back, PIER]) K.wallIn(box(f, ...r));
    // ---- the front room's two windows with their shutters down, each rolled out of a box over it, and the meter box at the corner
    { const [F, a, b] = wall("N", 7.6, 11, -.55, { holes: [[9.66, 10.5, .42, 2.24], [8.26, 9.15, .42, 2.24]] }); for (const q of [a, b]) { shutter(F, q, .06, SHUT, 26); F.box(q[0] - .1, q[1] + .1, 0, .17, 2.24, 2.46, SHUT); F.box(q[0] - .05, q[1] + .05, 0, .05, .35, .419, dim(BRICK, .9)); } F.box(.05, .33, 0, .09, .72, 1.4, dim(BRICK, .82)); }
    // ---- the garage: one wide door, a cream beam over it, the red pipe down the corner
    { const [F, q] = wall("N", .5, 6.4, .5, { holes: [[1.46, 5.88, .02, eave - .06]] }); F.jamb(rect(...q), .2, CREAM, .85); F.flat(0x8d8780, q[0], q[1], foot, .015, .012); F.box(q[0], q[1], -.2, -.03, door, q[3], CREAM); F.flat(dim(CREAM, .6), q[0], q[1], q[2], door, -.212); const n = small ? 2 : 4; for (let i = 0; i < n; i++) F.box(q[0] + .015, q[1] - .015, -.2, -.15, .03 + (door - .04) * i / n, .02 + (door - .04) * (i + 1) / n, 0xe2dabf, .97 + (i % 2) * .04); pipe(F, F.L - .5, foot, eave - .08, RED); }
    wall("W", .5, 6, .5); { const [F, q] = wall("S", .5, 3, 6, { holes: [[1.1, 1.95, .05, 2.1]] }); H.door(F, q, { hex: CREAM, frame: CREAM, step: 0xaaa59b }); }
    // ---- the porch between them: a brick pier at its corner, its two sides, the front door at the back
    { const [u0, u1, v0, v1] = PIER; wall("N", u0, u1, v0); wall("S", u0, u1, v1); wall("E", v0, v1, u1); wall("W", v0, v1, u0); wall("E", .5, 2, 6.4); wall("W", -.55, 2, 7.6);
      const [F, q] = wall("N", 6.4, 7.6, 2, { holes: [[6.55, 7.45, .08, 2.16]] }); H.door(F, q, { hex: 0x5a3b32, frame: CREAM, panes: [[.16, .84, .55, .92, 0x39454a], [.16, .84, .1, .45, 0x4c312a]] });
      const [a, b, c, d] = PORCH, slab = [[a, c], [b, c], [b, d], [6.4, d], [6.4, .5], [a, .5]].map(p => f.at(...p)); K.pave(slab, Y + .03, 0x8d8780); K.floor(slab, Y + .03); { const [F] = [K.on(f.at(b, c), f.at(a, c), Y)]; F.flat(0x8d8780, 0, F.L, foot, .03, 0, .8); } { const F = K.on(f.at(a, c), f.at(a, .5), Y); F.flat(0x8d8780, 0, F.L, foot, .03, 0, .8); } }
    // ---- down the sides and round the back (guesses)
    { const [F, a, b] = wall("E", -.55, 12.4, 11, { holes: [[3, 4.6, .9, 2.1], [8, 9.8, .3, 2.1]] }); for (const q of [a, b]) win(F, q, { ...bars, cols: [.5], sill: dim(BRICK, .85), cloth: 0xd6d2c6 }); }
    { const [F, a] = wall("N", 11, 13.1, 12.4, { holes: [[11.5, 12.6, 1, 2.1]] }); win(F, a, { ...bars, sill: dim(BRICK, .85) }); const [G, b, c] = wall("E", 12.4, 22.7, 13.1, { holes: [[14, 16.4, .08, 2.1], [19, 20.6, .9, 2.1]] }); win(G, b, { ...bars, cols: [.5] }); win(G, c, { ...bars, cols: [.5], sill: dim(BRICK, .85) }); }
    { const [F, a] = wall("S", 3, 13.1, 22.7, { holes: [[7.4, 10, .08, 2.1]] }); win(F, a, { ...bars, cols: [.5] }); const [G, ...q] = wall("W", 6, 22.7, 3, { holes: [[8, 9.2, 1, 2.1], [12.5, 13.3, 1.2, 2.1], [17, 18.6, .95, 2.1]] }); for (const c of q) win(G, c, { ...bars, cols: c[1] - c[0] > 1 ? [.5] : [], sill: dim(BRICK, .85) }); }

    // ---- the roof: dark tiles, all to one pitch. d: how far in from the gutter a spot is, so how high. Each face goes foot first, a course at a time, each course standing on the one below it
    const D = ([u, v, d]) => P(u, v, eave + d * slope), course = small ? .56 : .3;
    const face = (ring, eaveWay) => { const top = Math.max(...ring.map(p => p[2])), low = Math.min(...ring.map(p => p[2])), n = Math.max(1, Math.round((top - low) / course)); for (let i = 0; i < n; i++) { const a = low + (top - low) * i / n, b = low + (top - low) * (i + 1) / n; let R = ring; for (const [lim, s] of [[a, 1], [b, -1]]) { const out = []; R.forEach((p, j) => { const q = R[(j + 1) % R.length], x = (p[2] - lim) * s, y = (q[2] - lim) * s; if (x >= -1e-6) out.push(p); if (x * y < -1e-12) { const t = x / (x - y); out.push(p.map((v, k) => v + (q[k] - v) * t)); } }); R = out; }
        R = R.filter((p, j) => { const q = R[(j + 1) % R.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .004; }); if (R.length < 3) continue; const at0 = R.findIndex((p, j) => { const q = R[(j + 1) % R.length]; return Math.abs(p[2] - a) < 1e-4 && Math.abs(q[2] - a) < 1e-4; }); R = R.map((_, j) => R[(j + Math.max(0, at0)) % R.length]);
        const e = f.at(...eaveWay), o = f.at(0, 0); K.plate(R.map(p => { const q = D(p); q[1] += .028; return q; }), dim(TILE, .93 + rnd() * .14), { eave: [e[0] - o[0], e[1] - o[1]], wide: 3.9, t: .028, edge: dim(TILE, .42), under: dim(TILE, .5), skip: R.map((_, j) => j).filter(j => j || at0 < 0) }); } };
    const S = 23.2, r1 = [3.25, 3.25, 3.25], r2 = [5.75, 3.25, 3.25], top = [7, 4.5, 4.5], end = [7, 18.7, 4.5], q = [8.55, 2.95, 2.95], nose = [8.55, 1.9, 2.95], ALONG = [1, 0], DOWN = [0, 1];
    face([[0, 0, 0], [5.6, 0, 0], q, r2, r1], ALONG); face([r2, q, top], ALONG); face([[0, 6.5, 0], [0, 0, 0], r1], DOWN); face([[2.5, 6.5, 0], [0, 6.5, 0], r1, r2], ALONG);   // the garage's: front, west end, back
    face([[2.5, S, 0], [2.5, 6.5, 0], r2, top, end], DOWN); face([[11.5, S, 0], [2.5, S, 0], end], ALONG); face([[11.5, -1.05, 0], [11.5, S, 0], end, top, q, nose].filter((_, i) => i !== 5), DOWN); face([[11.5, -1.05, 0], q, nose], DOWN);   // the long part's: west, south, east
    face([[5.6, -1.05, 0], [11.5, -1.05, 0], nose], ALONG); face([[5.6, 0, 0], [5.6, -1.05, 0], nose, q], DOWN);   // the front room's: its end and its west side
    const cap = (a, b) => { const p = D(a), r = D(b); p[1] += .02; r[1] += .02; caps(p, r, CAP); }; for (const [a, b] of [[[0, 0, 0], r1], [[0, 6.5, 0], r1], [r1, r2], [r2, top], [top, end], [q, top], [nose, q], [[5.6, -1.05, 0], nose], [[11.5, -1.05, 0], nose], [[2.5, S, 0], end], [[11.5, S, 0], end]]) cap(a, b);
    // (over the wider back part it runs on, nearly flat)
    { const a = P(11.52, 12, eave - .02), b = P(11.52, S, eave - .02), c = P(13.6, S, eave - .2), d = P(13.6, 12, eave - .2); K.plate([d, c, b, a], TILE, { eave: [c[0] - d[0], c[2] - d[2]], wide: 3.9, t: .05, edge: RED, under: CREAM, skip: [2] }); }
    // red gutters all round, and the cream lining back to the walls
    { const y = eave - .06, o = .055, G = (...p) => { for (let i = 0; i + 1 < p.length; i++) gutter(P(p[i][0], p[i][1], y), P(p[i + 1][0], p[i + 1][1], y), RED); }; G([5.6 - o, -o], [-o, -o]); G([-o, -o], [-o, 6.5 + o]); G([-o, 6.5 + o], [2.5 - o, 6.5 + o]); G([2.5 - o, 6.5 + 2 * o], [2.5 - o, S + o]); G([2.5, S + o], [11.5, S + o]); G([5.6 - o, 0], [5.6 - o, -1.05 - o]); G([5.6, -1.05 - o], [11.5 + o, -1.05 - o]); G([11.5 + o, -1.05], [11.5 + o, 11.95]);
      const w = .02, L = (a, b, c, d) => K.ceil(box(f, a, b, c, d), Y + eave - .1, 0xd9d3bd); L(0, 5.88, 0, .5 + w); L(0, .5 + w, .5 + w, 6 - w); L(0, 2.5, 6 - w, 6.5); L(2.5, 3 + w, 6 - w, S); L(3 + w, 11.5, 22.7 - w, S); L(5.6, 11.5, -1.05, -.55 + w); L(5.6, 6.08 + w, -.55 + w, 0); L(5.88, 6.4 + w, 0, .5 + w); L(6.57 - w, 7.6 + w, -.55 + w, 0); L(6.4 + w, 7.6 + w, 0, 2 + w); L(11 - w, 11.5, -.55 + w, 12); }
    // two long black panels lying on it, one each side of the ridge, and the three vents
    { const lay = (u0, u1, v0, v1) => { const w = u0 < 7, h = u => eave + (w ? u - 2.5 : 11.5 - u) * slope + .13, X = (u, v) => P(u, v, h(u)); quad(solid, X(u0, v0), X(u1, v0), X(u1, v1), X(u0, v1), rgb(0x23272d)); for (const [a, b, c, d] of [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]]) K.beam(X(a, b), X(c, d), .015, 0x34393f, 1, .04); const n = small ? 0 : 6; for (let i = 1; i < n; i++) K.beam(X(u0, v0 + (v1 - v0) * i / n), X(u1, v0 + (v1 - v0) * i / n), .012, 0x4b5158, 1, .018); }; lay(4.9, 5.9, 4.9, 11.6); lay(8.1, 9.2, 5.8, 12.6);
      for (const [u, v] of [[7.9, 13.1], [9.4, 14.4], [10.6, 15.4]]) { const y = eave + (11.5 - u) * slope; const [x, z] = f.at(u, v); K.pole(x, z, Y + y - .05, Y + y + .28, .07, 0xd9dadb); } }
    // the pale roof on posts along its east side at the back, and the white frame off the south end
    { const y0 = eave - .32, y1 = eave - .55, q = [P(13.72, 13.2, y0), P(16.3, 13.2, y1), P(16.3, 23.6, y1), P(13.72, 23.6, y0)]; K.plate([q[1], q[2], q[3], q[0]], PALE, { eave: [q[2][0] - q[1][0], q[2][2] - q[1][2]], t: .05, under: 0xc9c5ba }); for (const v of [13.4, 16.8, 20.2, 23.4]) { const [x, z] = f.at(16.1, v); K.pole(x, z, ground(x, z) - .1, Y + y1 - .02, .05, CREAM); K.post(x, z, .08); }
      for (const [u, v] of [[7.1, 26], [10.7, 26]]) { const [x, z] = f.at(u, v); K.pole(x, z, ground(x, z) - .1, Y + 2.36, .05, 0xe9e9e4); K.post(x, z, .08); } for (const [a, b] of [[[7.1, 23.4], [7.1, 26.05]], [[10.7, 23.4], [10.7, 26.05]], [[7, 26], [10.8, 26]]]) K.beam(P(...a, 2.4), P(...b, 2.4), .04, 0xe9e9e4, 1, .06); const n = small ? 3 : 6; for (let i = 1; i < n; i++) K.beam(P(7.1 + 3.6 * i / n, 23.4, 2.49), P(7.1 + 3.6 * i / n, 25.9, 2.49), .025, 0xe9e9e4, 1, .03); }
    // ---- cream gates either side of the front, and the letterbox: a short wall of the same cream slats
    const gate = (a, b, h) => { const g = Math.max(ground(...a), ground(...b)), F = K.on(b, a, g); F.box(0, F.L, -.02, .02, .04, h, CREAM, .93); slats(F, .03, F.L - .03, .05, h - .02, { hex: CREAM, n: 18, t: .035, gap: .22 }); for (const u of [0, F.L]) F.box(u - .04, u + .04, -.045, .045, -.5, h + .05, CREAM); K.wallIn(four(F, 0, F.L, -.06, .06)); };
    gate(f.at(11.06, 1.75), f.at(14.2, 1.75), 1.95); gate(f.at(-1.05, 1.5), f.at(.42, 1.5), 1.95);
    { const a = f.at(.05, -3.3), b = f.at(1.1, -3.3), g = Math.min(ground(...a), ground(...b)), F = K.on(b, a, g); F.box(0, F.L, -.3, 0, -.2, 1.06, CREAM); F.box(-.03, F.L + .03, -.33, .03, 1.06, 1.1, dim(CREAM, 1.03)); if (!small) for (let i = 1; i < 9; i++) F.flat(dim(CREAM, .7), .01, F.L - .01, .118 * i - .006, .118 * i + .006, .012); F.box(.16, .56, .02, .05, .78, .96, 0x8f8b80); F.flat(0x2c2b28, .2, .52, .85, .9, .062); F.pic("number", .22, .46, .44, .7, .025); K.wallIn(four(F, 0, F.L, -.3, 0)); }
    // ---- the garden bed under the windows, a brick edge round it, and what grows there
    K.lay(0xb59a72, BED, .014); for (let i = 1; i < 5; i++) { const Q = line(BED[i], BED[i + 1]), n = small ? 1 : Math.round(Q.L / .46); for (let j = 0; j < n; j++) { const c = Q.at(Q.L * (j + .5) / n); K.box(c, Q.u, Q.L / n - .015, .2, .11, ground(...c) - .08, dim(BRICK, .95 + (j % 2) * .1)); } }
    const bush = (u, v, r, h, hex, n = 9) => { const [x, z] = f.at(u, v); K.leaves(x, ground(x, z) + h * .45, z, r, h * .55, hex, { rough: .16, n: small ? 6 : n }); };
    bush(11.5, -1.5, .72, .62, 0xd9dccb); bush(10.95, -1.75, .5, .5, 0xe4e4d8); bush(9.95, -1.15, .62, 1.05, 0x4f6b33); bush(10.35, -1.05, .42, .8, 0x5d7a3c); bush(8.95, -1.6, .72, .72, 0x7d4a35); bush(9.35, -1.75, .45, .55, 0x8a5a3c); bush(8.3, -1.1, .55, .78, 0x4a6636); bush(.75, -2.45, .5, .75, 0x6f5a38); bush(.2, -2.5, .45, .7, 0x5c6a38);
    // ---- the grey paling fence down the west side, low by the street, and across the back
    H.palings([f.at(-1.12, -4.4), f.at(-1.12, -1.9)], { h: 1.25, hex: WOOD, wall: false }); H.palings([f.at(-1.12, -1.8), f.at(-1.12, 1.4)], { h: 1.7, hex: WOOD, wall: false }); K.fence([f.at(-1.12, 1.6), f.at(-1.12, 26.7), f.at(17.3, 26.7), f.at(24, 4.4)], { h: 1.7, kind: "paling", hex: WOOD }); K.box(f.at(-1.12, -4.52), [1, 0], .12, 1.4, .12, land(f, -1.12, -4.52) - .1, CREAM);
  }

  { // ======================================================== the shed: cream iron, a pale roof with red edges, and two roller doors on to the drive
    const f = SHED, [u0, u1, v0, v1] = SHEDS, w = .12, Y = Math.max(land(f, 0, 1), land(f, 0, 8), land(f, 3.8, 0)) + .05, wall = walls(f, Y), P = (u, v, h) => { const [x, z] = f.at(u, v); return [x, Y + h, z]; }, { shed: e, ridge: r } = HIGH, clad = { mat: "rib", hex: CLAD, h1: e };
    K.wallIn(box(f, u0 + w, u1 - w, v0 + w, v1 - w));
    { const [F, a, b] = wall("W", v0 + w, v1 - w, u0 + w, { ...clad, holes: [[1.35, 3.85, .02, 2.55], [4.2, 6.65, .02, 2.55]] }); for (const q of [a, b]) { shutter(F, q, .12, DOOR, 22); for (const [p, s, h0, h1] of [[q[0] - .09, q[0], .02, 2.64], [q[1], q[1] + .09, .02, 2.64], [q[0], q[1], 2.55, 2.64]]) F.box(p, s, 0, .025, h0, h1, dim(CLAD, .97)); } pipe(F, .2, foot, e - .08, 0xe4e0d4); }
    wall("E", v0 + w, v1 - w, u1 - w, clad); const c = (u0 + u1) / 2; for (const [side, on] of [["N", v0 + w], ["S", v1 - w]]) { const [F] = wall(side, u0 + w, u1 - w, on, clad); F.skin("rib", CLAD, [[0, e], [F.L, e], [F.L / 2, r - .06]], [], { k: side === "N" ? .97 : 1 }); }
    for (const s of [-1, 1]) { const o = s < 0 ? u0 : u1, q = [P(o, v1 + .05, e), P(o, v0 - .05, e), P(c, v0 - .05, r), P(c, v1 + .05, r)]; K.plate(s < 0 ? q : [q[1], q[0], q[3], q[2]], IRON, { eave: [q[1][0] - q[0][0], q[1][2] - q[0][2]], t: .05, under: 0xb9b4a6, skip: [0, 1, 2, 3] }); gutter(P(o + s * .06, v0 - .06, e - .04), P(o + s * .06, v1 + .06, e - .04), RED, .06); for (const v of [v0 - .075, v1 + .075]) K.beam(P(o, v, e - .06), P(c, v, r - .06), .02, RED, 1, .08); }
    K.beam(P(c, v0 - .05, r + .02), P(c, v1 + .05, r + .02), .1, dim(IRON, .97), 1, .02);
    // (the little roofs off its two ends, the frame of cream wire at its corner, and the mast behind)
    { const q = [P(u0 + 4, v0 - 2.1, 2.05), P(u1 - .2, v0 - 2.1, 2.05), P(u1 - .2, v0 + .02, 2.35), P(u0 + 4, v0 + .02, 2.35)]; K.plate(q, PALE, { t: .04, under: 0xb9b4a6 }); for (const u of [u0 + 4.1, u1 - .3]) { const [x, z] = f.at(u, v0 - 2); K.pole(x, z, ground(x, z) - .1, Y + 2.04, .04, CREAM); } const s = [P(u1 - .7, v1 + 1.5, 1.95), P(u0 + 2.6, v1 + 1.5, 1.95), P(u0 + 2.6, v1 - .02, 2.2), P(u1 - .7, v1 - .02, 2.2)]; K.plate(s, 0xa58c86, { t: .04, under: 0x8d8078 }); for (const u of [u0 + 2.7, u1 - .8]) { const [x, z] = f.at(u, v1 + 1.4); K.pole(x, z, ground(x, z) - .1, Y + 1.94, .04, CREAM); } }
    { const a = f.at(-.55, 6.95), b = f.at(-.55, 9.3), F = K.on(a, b, Math.min(ground(...a), ground(...b))); for (const u of [0, F.L * .36, F.L * .7, F.L]) F.box(u - .03, u + .03, -.03, .03, -.3, 2.1, CREAM); for (const h of [.12, 1.1, 2.06]) F.box(.03, F.L - .03, -.02, .02, h - .025, h + .025, CREAM); if (!small) for (let i = 1; i < 16; i++) { const h = .12 + 1.94 * i / 16; if (Math.abs(h - 1.1) > .05) F.box(.03, F.L - .03, -.008, .008, h - .01, h + .01, dim(CREAM, .93)); } }
    H.aerial(f.at(u1 - 1.2, v1 - .6), Y + e + .3, 2.6);
  }

  // ======================================================== the ground: lawn where the plain house's drive was, then the drive, and the flowers and the fence along its north side
  K.lay("lawn", LAWN, .012); K.lay(PAVING, DRIVE, .022);
  { const f = SHED, n = small ? 5 : 12; for (let i = 0; i < n; i++) { const x = -1697.6 + i / (n - 1) * 4.2, z = -299.1 - rnd() * .5 - (i % 2) * .35; K.leaves(x, ground(x, z) + .1, z, .42, .2, i % 3 ? 0xc98a2c : 0xb59a35, { rough: .2, n: 6 }); } H.palings([[-1696, -302.7], [-1693.4, -302.45]], { h: 1.1, hex: WOOD, wall: false }); K.fence([[-1693.3, -302.44], f.at(-.3, -2.45), f.at(7.7, -2.45), f.at(7.7, 9.3), HOUSE.at(24, 4.4)], { h: 1.65, kind: "paling", hex: WOOD }); }
}
