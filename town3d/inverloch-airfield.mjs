// The old Inverloch Airfield (YIVE), 2.4 km north of the shops: a mown grass strip running east to west between two wire fences, and the track down from it to the hangar the town
// already had standing in a bare paddock. The plane is based here (TOWN_RIDES in app.html), on Rod's suggestion of 25 December 2026: "Perhaps the Plane could be based here? An old
// airfield, no longer used as far as I know".
//
// Measured off Esri's aerial (Vantor, 23 February 2025, 0.3 m to the pixel, good to about 5 m): the fences, their ends, the pale worn line down the middle and the track. Its middle is
// within 10 m of where the airport lists have the airfield. The aerial shows no windsock, markers or sign, so there are none but ours:
// the board by Skip, which says the scenic flights are for entertainment only (Ash, 30 December 2026: "Scenic Flights are not really available from this private airstrip").
import { clear, line, four } from "./inverloch-kit.mjs?v=13";

// [west, east, north, south] in the town's metres, inside the fences; the worn line down the middle, from and to; and the track to the hangar
export const STRIP = [-251, 848, -2731.5, -2672.5], WORN = [-2710, -2697], TRACK = [662, 678.5], HANGAR = -2612.5, PLANE = [668, -2703.5];
// the board: its middle, and the way it faces, half way between the track in from the hangar and where the airfield's own link stands you. On the south side of the strip, 7 m off the plane's wing as it goes by
export const BOARD = [658, -2689.6], FACE = [.7071, .7071], SIZE = [2.6, 1.4];
export const SAYS = ["SCENIC FLIGHTS", "FOR ENTERTAINMENT ONLY", "Real scenic flights aren't available", "from this private airstrip."];
// (at 125 to the metre it goes in a gap on the second picture, which is no taller for it: 150 would make it 128 rows more)
export const art = { board: [...SIZE, 125, (g, w, h, { box, text }) => { const mid = w / 2;
  box("#f3f3ee", 0, 0, w, h); box("#0b5c80", 0, 0, w, h * .3); box("#e8843c", 0, h * .3, w, h * .035); text(SAYS[0], mid, h * .157, h * .2, w * .92);
  text(SAYS[1], mid, h * .47, h * .15, w * .94, "#b3261e"); text(SAYS[2], mid, h * .68, h * .125, w * .92, "#20303a"); text(SAYS[3], mid, h * .845, h * .125, w * .92, "#20303a"); }, false, 1] };
const [W, E, N, S] = STRIP, ring = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
export const gone = () => false, noPeople = (x, z) => x > W - 5 && x < E + 5 && z > N - 5 && z < S + 5;
export const clearings = Array.from({ length: 10 }, (_, i) => clear(ring(W + (E - W) * i / 10, W + (E - W) * (i + 1) / 10, N, S))).flat().concat(clear(ring(TRACK[0] - 1, TRACK[1] + 1, S, HANGAR)));

export function build(K) {
  const { ground, small } = K, PALE = 0x8f8a7c, y = (x, z, h) => [x, ground(x, z) + h, z];
  // the mown grass, the paler line worn down the middle of it, and the track, which spreads where it meets the line as the wheels cut the corner
  K.lay("lawn", ring(W + .5, E - .5, N + .5, S - .5)); K.lay("dry", ring(-70, E - 18, ...WORN)); K.lay("dry", [[TRACK[0], S - 8], [TRACK[1], S - 8], [TRACK[1], HANGAR], [TRACK[0], HANGAR]]); K.lay("dry", [[TRACK[0] - 13, WORN[1]], [TRACK[1] + 9, WORN[1]], [TRACK[1], S - 8], [TRACK[0], S - 8]]);
  // post and wire down both sides and across the ends, with the gap for the track
  const step = small ? 26 : 18, wires = [.55, 1.05], runs = [[[W, N], [E, N]], [[E, N], [E, S]], [[E, S], [TRACK[1] + 1.5, S]], [[TRACK[0] - 1.5, S], [W, S]], [[W, S], [W, N]]];
  for (const [a, b] of runs) { const Q = line(a, b), n = Math.max(1, Math.round(Q.L / step)); for (let i = 0; i <= n; i++) { const p = Q.at(Q.L * i / n); K.box(p, Q.u, .1, 1.2, .1, ground(...p) - .08, PALE); if (i < n) { const q = Q.at(Q.L * (i + 1) / n); for (const h of wires) K.beam(y(...p, h), y(...q, h), .011, 0x6f7272); } } K.wallIn(four(Q, 0, Q.L, -.1, .1)); }
  // the board, the same on both sides. (A sign doesn't stop anybody, so it's nothing to run into)
  { const u = [FACE[1], -FACE[0]], a = [BOARD[0] - u[0] * SIZE[0] / 2, BOARD[1] - u[1] * SIZE[0] / 2], b = [BOARD[0] + u[0] * SIZE[0] / 2, BOARD[1] + u[1] * SIZE[0] / 2]; K.board("board", a, b, .72, .72 + SIZE[1], { both: true, post: 0xe9e9e6, r: .04, inset: .05, back: 0xd9dad5 }); }
}
