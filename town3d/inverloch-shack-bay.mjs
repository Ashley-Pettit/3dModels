// The way down to the beach at Shack Bay, path 31: gravel from the end of the car park, then timber stairs down the gully to the sand. Ash, 30 December 2026, of the list of known issues: "Fix the list known
// issues". These had what Eagles Nest's had: a row of loose boards over the slope, with nothing to stand on, so you walked down the hill underneath them.
//
// Where they go is off the state's aerial photo. It shows the top by the car park's rails, the bend part way down with the rails each side, and the pale flight from there to the edge of the sand; the bit between
// the first two is under the trees, so it's a straight line there. Guesses: how high each step is, where the longer boards are and how far the legs reach (they're worked out from the ground, which is drawn half as
// high again as it is), and the last 4 m, which the real ones don't have: the sand starts that much further out here.
//
// The steps, the floor you stand on and the rails that stop you are inverloch-beach-stairs.mjs's.
import { clear, line, four } from "./inverloch-kit.mjs?v=15";
import { build as beachStairs } from "./inverloch-beach-stairs.mjs?v=4";

export const LINE = [[-6320.2, 3924.9], [-6314.6, 3922.6], [-6299.5, 3926.4], [-6289.9, 3935.1], [-6274.3, 3923.8], [-6270.6, 3921.1]], FLAT = [];
const TOP = line(LINE[0], LINE[1]), [TOP_L, TOP_R] = [TOP.at(0, -1.07), TOP.at(0, 1.07)];
// the gravel, from the edge of the lane's end to the first step
export const GRAVEL = [[-6331.6, 3921.2], TOP_L, TOP_R, [-6325.5, 3927], [-6330.8, 3925.8]];

export const gone = () => false, noPeople = () => false;
// (the model scatters its trees anywhere it's green: none on the stairs, with its leaves over the rails, or in the way at the top)
export const clearings = [...LINE.slice(1).map((b, i) => { const Q = line(LINE[i], b); return four(Q, -1.5, Q.L + 1.5, -4.2, 4.2); }), [[-6334, 3917], [-6318, 3920], [-6318, 3929], [-6333, 3930]]].flatMap(r => clear(r));

export function build(K, T) {
  K.lay("sand", GRAVEL);
  return beachStairs(K, T, { hex: 0x857a68, line: LINE, flat: FLAT });
}
