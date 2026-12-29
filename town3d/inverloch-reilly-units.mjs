// The six brick units round a shared drive on the east side of Reilly Street, across from the scout hall and between the townhouses and the brown-tiled units (Ash, 29 December 2026: "Also Reilley St opposite scout hall. Avoid touching
// already properly rendered things"). They were five plain boxes. Tan brick under pale iron, every roof hipped with a little gable let into the top of it; two at the front with gardens, and four up the drive, joined in pairs
// by their garages.
//
// Where they stand and the shapes of their roofs: the state's aerial photo (Vicmap, State of Victoria, CC BY 4.0). Their fronts: measured off Google Street View of October 2025, from two spots across the street, and drawn by
// hand: no picture is in here. Guesses: every window you can't see from the street, the four at the back but for their roofs, and the gardens behind. Left out: who lives there, the numbers on the letterboxes and the cars.
import { clear } from "./inverloch-kit.mjs?v=13";
import { scrub, HUES } from "./inverloch-scrub.mjs?v=2";
import { at, to, box4, from, rect, dim, homeParts, gums } from "./inverloch-home-parts.mjs?v=1";

// in the measure of Williams Street's homes (u east, v north): each unit's own walls, and its garage's: [u0, u1, v0, v1]
export const UNITS = { frontNorth: [-122.5, -112.4, 56.3, 65.7], frontSouth: [-122.6, -112.7, 39.9, 49], backNorth: [-108.6, -99.8, 55.9, 66], farNorth: [-92, -83.3, 55.7, 65.9], backSouth: [-108.6, -99.8, 39.2, 49.4], farSouth: [-92.2, -83.4, 39.2, 49.2] };
export const GARAGES = { frontNorth: [-120.7, -114.3, 65.7, 68.7], frontSouth: [-120.8, -113.8, 36.8, 39.9], north: [-99.8, -92, 62.4, 68.4], south: [-99.8, -92.2, 36.8, 42.8] };
export const HOMES = Object.values(UNITS).map(r => box4(...r));   // (press on their walls to claim one)
export const DRIVE = [-130, -82.8, 50.4, 53.8], COURT = [-98.6, -93.2, 42.8, 62.4], WALLS = [[-128.5, 53.45, 54.7], [-128.5, 48.6, 50.3]];   // (the walls with the letterboxes in, either side of the drive: u, then v from and to)
const MIDDLES = [[-115.5, -565], [-93.7, -563.3], [-99.2, -579.8], [-112.5, -582.3], [-83, -577.8]];   // (of the mapped buildings these stand in for)
export const gone = (x, z) => MIDDLES.some(([a, b]) => Math.hypot(x - a, z - b) < 2.6);
export const clearings = [[36.1, 42.6], [46.3, 59.1], [62.4, 69.6]].flatMap(([a, b]) => clear(box4(-129.9, -80.5, a, b)));
export const noPeople = (x, z) => { const [u, v] = from(x, z); return u > -129.4 && u < -80.5 && v > 35.8 && v < 70; };

const BRICK = 0xb98d6c, IRON = 0xd9d6cc, TRIM = 0xe4dfcf, CREAM = 0xd8d1bd, GLASS = { hex: 0x5a6870, low: 0x1c2327 }, DARK = { hex: 0x3d464b, low: 0x15191b }, FLAX = [0x9a9a48, 0xb0a653, 0x7f8a3e, 0xc0b266];

export function build(K, T, m) {
  const { solid, small, rgb, ground, quad, tri, rnd } = K, H = homeParts(K), G = scrub(K, { seed: 26 }), W = gums(K, G, HUES), { south, northern, west, east, P3, win, hip } = H, land = (u, v) => ground(...at(u, v)), foot = -1.6, eave = 2.55, over = .6;
  const plus = a => ([p, q, ...h]) => [p - a, q - a, ...h], minus = b => ([p, q, ...h]) => [b - q, b - p, ...h];
  const floor = Y => { const side = { S: (a, b, v) => [south(a, b, v, Y), plus(a)], N: (a, b, v) => [northern(a, b, v, Y), minus(b)], E: (a, b, u) => [east(a, b, u, Y), plus(a)], W: (a, b, u) => [west(a, b, u, Y), minus(b)] };
    return (way, a, b, on, holes = [], h1 = eave + .05) => { const [F, turn] = side[way](a, b, on), c = holes.map(turn); F.skin("brick", BRICK, rect(0, F.L, foot, h1), c.map(q => rect(...q)), { k: way === "N" ? 1 : way === "S" ? .92 : .97 }); return [F, ...c]; }; };
  const bars = { frame: 0xe5e2d6, w: .055, d: .1, jamb: BRICK };
  const pane = (F, q, cloth = 0xd8d4ca) => win(F, q, { ...bars, cols: q[1] - q[0] > 1.2 ? [.25, .75] : [], ...DARK, cloth, drawn: .3, sill: dim(BRICK, .82) });
  const shut = (F, q) => { F.jamb(rect(...q), .08, TRIM, .85); const n = small ? 5 : 14; for (let i = 0; i < n; i++) F.box(q[0] + .012, q[1] - .012, -.08, -.055, q[2] + (q[3] - q[2]) * i / n + .004, q[2] + (q[3] - q[2]) * (i + 1) / n - .008, CREAM, .97 + (i % 2) * .05); F.box(q[0] - .04, q[1] + .04, .002, .14, q[3], q[3] + .2, TRIM); };
  const roller = (F, q) => { F.jamb(rect(...q), .16, BRICK, .7); for (let i = 0; i < 5; i++) F.box(q[0] + .012, q[1] - .012, -.16, -.13, q[2] + (q[3] - q[2]) * i / 5 + .008, q[2] + (q[3] - q[2]) * (i + 1) / 5 - .014, CREAM, .97 + (i % 2) * .05); };
  const door = (F, q) => H.door(F, q, { d: .5, hex: 0x474440, frame: TRIM, panes: [[.12, .88, .08, .92, 0x2c2f30]], knob: 0xb9bdbd });
  // a pale iron roof, hipped, and the little gable at the top of each end of its ridge: [which way the ridge runs is the longer side]
  const roof = (r, Y, rise = 2.15) => { const [u0, u1, v0, v1] = r, along = u1 - u0 >= v1 - v0, y = Y + eave, P = hip(u0, u1, v0, v1, y, rise, over, IRON, { iron: true, gutter: TRIM, under: 0xe6e1d2 }), half = ((along ? v1 - v0 : u1 - u0) + 2 * over) / 2, t = rise / half, w = .95, c = [(u0 + u1) / 2, (v0 + v1) / 2];
    for (const s of [-1, 1]) { const end = (along ? (u1 - u0) : (v1 - v0)) / 2 + over - half, out = end + w, X = (a, b, h) => along ? P3(c[0] + s * a, c[1] + b, h) : P3(c[0] + b, c[1] + s * a, h), top = y + rise + .04, low = y + rise - w * t; tri(solid, X(out - .1, -w, low), X(out - .1, w, low), X(out - .1, 0, top - .06), rgb(0x8f8c84)); for (const e of [-1, 1]) quad(solid, X(out + .12, e * (w + .1), low - .1 * t + .05), X(end - .1, e * (w + .1), low - .1 * t + .05), X(end - .1, 0, top + .02), X(out + .12, 0, top + .02), rgb(dim(IRON, e > 0 ? 1.02 : .97)));
      for (const e of [-1, 1]) K.beam(X(out + .1, e * (w + .1), low - .1 * t + .01), X(out + .1, 0, top - .02), .03, TRIM, 1, .06); }
    return { P, y, t }; };
  // solar panels lying on a hip's slope: on its west, east, north or south side, how far along it from the middle, and how far up
  const panels = (r, Y, side, [a, b], [p, q], n) => { const [u0, u1, v0, v1] = r, half = (Math.min(u1 - u0, v1 - v0) + 2 * over) / 2, t = 2.15 / half, X = (l, d) => { const h = Y + eave + d * t + .14, mu = (u0 + u1) / 2, mv = (v0 + v1) / 2; return side === "W" ? P3(u0 - over + d, mv + l, h) : side === "E" ? P3(u1 + over - d, mv - l, h) : side === "N" ? P3(mu + l, v1 + over - d, h) : P3(mu - l, v0 - over + d, h); };
    quad(solid, X(a, p), X(b, p), X(b, q), X(a, q), rgb(0x232d3c)); for (let i = 0; i <= n; i++) { const l = a + (b - a) * i / n; K.beam(X(l, p), X(l, q), .012, 0xb9bec2, 1, .02); } for (const d of [p, (p + q) / 2, q]) K.beam(X(a, d), X(b, d), .012, 0xb9bec2, 1, .02); };
  for (const r of [...Object.values(UNITS), ...Object.values(GARAGES)]) K.wallIn(box4(...r));

  // ======================================================== the front one on the north side: two wide windows with their shutters down, the door between, and the garage set back beside it
  { const r = UNITS.frontNorth, g = GARAGES.frontNorth, Y = land(-122.6, 60.5) + .28, wall = floor(Y), [u0, u1, v0, v1] = r;
    { const [F, a, d, b] = wall("W", v0, v1, u0, [[63.1, 65.2, .5, 2.35], [60.45, 61.5, .02, 2.2], [57.2, 59.35, .5, 2.35]]); shut(F, a); shut(F, b); door(F, d); F.box(d[0] - .5, d[1] + .5, .002, .7, -.3, .015, 0xbab4a6); }
    { const [F, a, b] = wall("S", u0, u1, v0, [[-120.8, -119, .9, 2.2], [-116.4, -114.4, .5, 2.3]]); pane(F, a); pane(F, b); const [Q, c] = wall("E", v0, v1, u1, [[58.4, 60.8, .05, 2.2]]); pane(Q, c); wall("N", u0, u1, v1); }
    { const [F, q] = wall("W", g[2], g[3], g[0], [[66, 68.4, 0, 2.15]]); roller(F, q); wall("N", g[0], g[1], g[3]); wall("E", g[2], g[3], g[1]); } roof(r, Y); hip(g[0], g[1], g[2] - 3.4, g[3], Y + eave, 1.55, over, IRON, { iron: true, gutter: TRIM, along: false, lining: false }); }
  // ======================================================== and the one on the south: curtained windows, its garage at the far side with a drive of its own
  { const r = UNITS.frontSouth, g = GARAGES.frontSouth, Y = land(-122.6, 44.5) + .28, wall = floor(Y), [u0, u1, v0, v1] = r;
    { const [F, a, d, b] = wall("W", v0, v1, u0, [[46.35, 48.35, .55, 2.3], [43.35, 44.4, .02, 2.2], [40.6, 42.3, .55, 2.3]]); pane(F, a); pane(F, b); door(F, d); F.box(d[0] - .4, d[1] + .4, .002, .7, -.3, .015, 0xbab4a6); }
    { const [F, a, b] = wall("N", u0, u1, v1, [[-120.6, -118.9, .9, 2.2], [-116.3, -114.3, .5, 2.3]]); pane(F, a); pane(F, b); const [Q, c] = wall("E", v0, v1, u1, [[42.8, 45.2, .05, 2.2]]); pane(Q, c); wall("S", u0, u1, v0); }
    { const [F, q] = wall("W", g[2], g[3], g[0], [[37.2, 39.6, 0, 2.15]]); roller(F, q); wall("S", g[0], g[1], g[2]); wall("E", g[2], g[3], g[1]); } roof(r, Y); hip(g[0], g[1], g[2], g[3] + 3.4, Y + eave, 1.55, over, IRON, { iron: true, gutter: TRIM, along: false, lining: false }); { const [x, z] = at(-115.4, 47); H.aerial([x, z], Y + 3.7, 2.2); } }
  // ======================================================== the four up the drive, in two pairs, each pair joined by a double garage that opens on to the court between them
  for (const [a, b, g, s] of [["backNorth", "farNorth", "north", 1], ["backSouth", "farSouth", "south", -1]]) { const R = [UNITS[a], UNITS[b]], q = GARAGES[g], Y = Math.max(land(-104, s > 0 ? 56 : 49), land(-88, s > 0 ? 56 : 49)) + .15, wall = floor(Y), face = s > 0 ? "S" : "N";
    R.forEach((r, i) => { const [u0, u1, v0, v1] = r, on = s > 0 ? v0 : v1, back = s > 0 ? v1 : v0, w = [[u0 + 1, u0 + 2.9, .55, 2.3], [u0 + 4, u0 + 5, .02, 2.2], [u1 - 2.9, u1 - 1, .55, 2.3]]; { const [F, p, d, o] = wall(face, u0, u1, on, w); pane(F, p); pane(F, o); door(F, d); F.box(d[0] - .4, d[1] + .4, .002, .6, -.3, .015, 0xbab4a6); } wall(s > 0 ? "N" : "S", u0, u1, back);
      for (const way of ["E", "W"]) { const c = (v0 + v1) / 2, [F, p] = wall(way, v0, v1, way === "E" ? u1 : u0, [[c - 1, c + 1, .9, 2.2]]); pane(F, p); } roof(r, Y); });
    { const on = s > 0 ? q[2] : q[3], [F, o, p] = wall(face, q[0], q[1], on, [[q[0] + .6, q[0] + 3.4, 0, 2.15], [q[1] - 3.4, q[1] - .6, 0, 2.15]]); roller(F, o); roller(F, p); wall(s > 0 ? "N" : "S", q[0], q[1], s > 0 ? q[3] : q[2]); hip(q[0] - 2.2, q[1] + 2.2, q[2], q[3], Y + eave + .02, 1.6, over, IRON, { iron: true, gutter: null, along: true, lining: false }); }
    if (s < 0) { panels(R[0], Y, "W", [-2.6, 2.4], [1.1, 3.7], 5); panels(R[0], Y, "N", [-1.6, 1.8], [.9, 2.6], 4); panels(R[1], Y, "W", [-2.8, 1.7], [1, 3.9], 5); panels(R[1], Y, "E", [-1.7, 2.1], [1.4, 2.7], 4); panels(R[1], Y, "N", [-1.4, 2.1], [.9, 2.3], 4); } }

  // ======================================================== the ground: the drive in off the street, the court, a drive to each front garage
  K.lay("concrete", box4(...DRIVE), .02); K.lay("concrete", box4(COURT[0], COURT[1], 53.8, COURT[3]), .02); K.lay("concrete", box4(COURT[0], COURT[1], COURT[2], 50.4), .02); K.lay("concrete", box4(-130, -120.7, 65.9, 68.7), .02); K.lay("concrete", box4(-127.8, -123.8, 62.6, 65.9), .02); K.lay("concrete", box4(-130, -120.8, 36.9, 39.8), .02);
  K.lay("bark", box4(-129.7, -122.9, 55, 62.4), .014); K.lay("bark", box4(-126.8, -122.9, 40, 49), .014); for (const [u0, u1, v0, v1] of [[-111.8, -109.2, 54, 65.5], [-111.8, -109.2, 40, 50.1]]) K.lay("bark", box4(u0, u1, v0, v1), .014);
  // two low brick walls at the way in, three letterboxes in each
  for (const [u, a, b] of WALLS) { const g = land(u, (a + b) / 2), F = west(a, b, u - .18, g), L = b - a; for (const [Q, l] of [[F, L], [east(a, b, u + .18, g), L], [northern(u - .18, u + .18, b, g), .36], [south(u - .18, u + .18, a, g), .36]]) Q.skin("brick", BRICK, rect(0, l, -.4, 1)); F.box(-.02, L + .02, -.38, .02, 1, 1.05, dim(BRICK, 1.05)); for (let i = 0; i < 3; i++) { const c = L * (i + .5) / 3; F.box(c - .15, c + .15, .003, .03, .66, .86, 0x8d9396); F.flat(0x23272a, c - .11, c + .11, .77, .8, .034); } }
  // the flax hedge along the front, clipped box by the garage, and what grows in the other garden: bird of paradise, a red cordyline, low bushes in flower
  for (let v = 55.4; v < 61.9; v += small ? .8 : .5) for (const u of [-128.9, -128.1]) K.tussock(...at(u + (rnd() - .5) * .3, v), .5, .95 + rnd() * .25, FLAX, small ? 14 : 24); for (const v of [63, 63.8, 64.6, 65.4]) K.tussock(...at(-129.5, v), .22, .4, FLAX, small ? 8 : 12);
  const ball = (u, v, r, h, hex) => { const [x, z] = at(u, v); K.leaves(x, ground(x, z) + h * .48, z, r, h * .55, hex, { rough: .12, n: 8 }); };
  ball(-123.2, 65.6, .62, 2, 0x9aa23c); ball(-123.2, 62.4, .5, 1.95, 0x8f9a3a); ball(-123.3, 64.1, .4, .7, 0x3f5a30); ball(-123.4, 57, .6, 1.1, 0xa9a49a); ball(-124.6, 56.1, .7, 1, 0x7a4a52);
  for (const [u, v, r, h, hue] of [[-126.4, 48.4, .9, 1.7, "fresh"], [-124.9, 48.9, .8, 1.5, "leaf"], [-125.6, 46.2, .8, 1, "fresh"], [-124.6, 44.9, .7, .9, "tea"], [-125.9, 43, .6, .8, "leaf"], [-124.2, 41.2, .7, 1.3, "lime"], [-127.2, 46.9, .6, .7, "olive"], [-122.9, 38.5, .9, 2.1, "dark"], [-128.4, 36.3, 1, 2.3, "leaf"], [-110.6, 55.4, .8, 1.5, "leaf"], [-110.3, 48.6, .8, 1.3, "fresh"], [-110.4, 60, .9, 1.9, "olive"], [-81.8, 56, .9, 1.9, "tea"], [-81.7, 47.6, .9, 2, "olive"]]) G.alone(...at(u, v), r, h, hue);
  for (const [u, v, hex] of [[-126, 45.9, 0xb795c9], [-125.3, 47.3, 0xd9b0c4], [-124.4, 57.4, 0xc58aa6]]) { const [x, z] = at(u, v); K.twigs(x, ground(x, z) + .72, z, .5, .3, hex, small ? 4 : 9, .22); }
  { const [x, z] = at(-126.7, 41.6), g = ground(x, z); K.limb([x, g - .1, z], [x, g + 1.05, z], .1, .08, 0x6b5a4c); const n = small ? 26 : 60; for (let i = 0; i < n; i++) { const a = i * 2.39996, up = 1.3 - 1.9 * i / n, l = .85 + rnd() * .3, c = Math.cos(a), s = Math.sin(a), e = Math.cos(up), y = Math.sin(up), P = (t, w) => [x + c * e * l * t - s * w, g + 1.1 + y * l * t - .25 * t * t, z + s * e * l * t + c * w]; const h = [0x7e2f38, 0x9c4a4c, 0x6a2a33, 0xb0605a][i % 4]; quad(solid, P(.05, -.03), P(.05, .03), P(.55, .045), P(.55, -.045), rgb(h)); tri(solid, P(.55, -.045), P(.55, .045), P(1, 0), rgb(h, .92)); } }
  // fences: along the townhouses on one side, and the brown-tiled units on the other; down the back
  H.palings([at(-129.6, 69.85), at(-105, 69.85), at(-80.4, 69.85)], { h: 1.6, hex: 0x8d867b, wall: false }); H.palings([at(-80.3, 69.6), at(-80.3, 53), at(-80.3, 36.1)], { h: 1.6, hex: 0x8d867b, wall: false }); H.palings([at(-121.8, 35.95), at(-104, 35.95), at(-80.4, 35.95)], { h: 1.6, hex: 0x8d867b, wall: false });
  W.gum(at(-79.2, 61.5), { h: 8.5, r: .2, w: 3.2, n: small ? 6 : 9, arms: 4, hue: "gum" });
}
