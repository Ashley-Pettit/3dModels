// The old Inverloch Airfield (YIVE), 2.4 km north of the shops: a mown grass strip running east to west between two wire fences, and the track down from it to the hangar the town
// already had standing in a bare paddock. The plane is based here (TOWN_RIDES in app.html), on Rod's suggestion of 25 December 2026: "Perhaps the Plane could be based here? An old
// airfield, no longer used as far as I know".
//
// Measured off Esri's aerial (Vantor, 23 February 2025, 0.3 m to the pixel, good to about 5 m): the fences, their ends, the pale worn line down the middle and the track. Its middle is
// within 10 m of where the airport lists have the airfield. The aerial shows no windsock, markers or sign, so there are none.
import { clear, line, four } from "./inverloch-kit.mjs?v=8";

// [west, east, north, south] in the town's metres, inside the fences; the worn line down the middle, from and to; and the track to the hangar
export const STRIP = [-251, 848, -2731.5, -2672.5], WORN = [-2710, -2697], TRACK = [662, 678.5], HANGAR = -2612.5, PLANE = [668, -2703.5];
const [W, E, N, S] = STRIP, ring = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
export const gone = () => false, noPeople = (x, z) => x > W - 5 && x < E + 5 && z > N - 5 && z < S + 5;
export const clearings = Array.from({ length: 10 }, (_, i) => clear(ring(W + (E - W) * i / 10, W + (E - W) * (i + 1) / 10, N, S))).flat().concat(clear(ring(TRACK[0] - 1, TRACK[1] + 1, S, HANGAR)));

export function build(K) {
  const { ground, small } = K, PALE = 0x8f8a7c, y = (x, z, h) => [x, ground(x, z) + h, z];
  // the mown grass, the paler line worn down the middle of it, and the track, which spreads where it meets the line as the wheels cut the corner
  K.lay("lawn", ring(W + .5, E - .5, N + .5, S - .5)); K.lay("dry", ring(-70, E - 18, ...WORN)); K.lay("dry", [[TRACK[0], S - 8], [TRACK[1], S - 8], [TRACK[1], HANGAR], [TRACK[0], HANGAR]]); K.lay("dry", [[TRACK[0] - 13, WORN[1]], [TRACK[1] + 9, WORN[1]], [TRACK[1], S - 8], [TRACK[0], S - 8]]);
  // post and wire down both sides and across the ends, with the gap for the track
  const step = small ? 22 : 13, wires = small ? [.55, 1.05] : [.35, .7, 1.05], runs = [[[W, N], [E, N]], [[E, N], [E, S]], [[E, S], [TRACK[1] + 1.5, S]], [[TRACK[0] - 1.5, S], [W, S]], [[W, S], [W, N]]];
  for (const [a, b] of runs) { const Q = line(a, b), n = Math.max(1, Math.round(Q.L / step)); for (let i = 0; i <= n; i++) { const p = Q.at(Q.L * i / n); K.box(p, Q.u, .1, 1.2, .1, ground(...p) - .08, PALE); if (i < n) { const q = Q.at(Q.L * (i + 1) / n); for (const h of wires) K.beam(y(...p, h), y(...q, h), .011, 0x6f7272); } } K.wallIn(four(Q, 0, Q.L, -.1, .1)); }
}
