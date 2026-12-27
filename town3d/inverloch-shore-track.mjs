// The track along the water behind the Bowls Club in Inverloch, from the car park's corner round to the bush by the boat ramp: two of the photos Rod took there on 24 December 2026 (they
// aren't in here), and the state's aerial photo for how far the bush goes. The town had lawn on both sides of it, five or six metres of it, up to a few round bushes. In life it's a sandy
// track with the bush right up to one side, leaf litter under it, and boulders on the other (those are EAST in inverloch-yacht-club.mjs).
//
// The track itself is the town's own, and the black posts, the two timber seats and the marker beside it are inverloch-bowls.mjs's. What's in the bush, and how high it is past the
// second seat, is by eye.
import { inside } from "./inverloch-kit.mjs?v=12";

// the middle of the track, as the town has it: how far south it is (z) at each x. It's 1.8 m wide
const LINE = [[168.1, -127.2], [174.7, -122.8], [216.2, -128.6], [243.4, -131.4]];
export const track = x => { let i = 0; while (i < LINE.length - 2 && x > LINE[i + 1][0]) i++; const [a, b] = LINE[i], [c, d] = LINE[i + 1]; return b + (d - b) * (x - a) / (c - a); };
export const SEATS = [186.5, 209.5], MARKER = 179.2, FROM = 176, TO = 238;   // (the seats and the marker stand between the bush and the track)
const ring = (a, b, near, far, step = 4) => { const n = Math.max(1, Math.ceil((b - a) / step)), xs = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); return [...xs.map(x => [x, track(x) + near(x)]), ...xs.reverse().map(x => [x, track(x) + far(x)])]; };
// how far back the bush starts: a metre or so off the track, and behind the seats
const start = x => { let d = 1.75 + .3 * Math.sin(x * .83) + .2 * Math.sin(x * 2.1); for (const s of SEATS) d = Math.max(d, 3.15 - Math.max(0, Math.abs(x - s) - 1.3) * 1.4); return Math.max(d, 2.9 - Math.max(0, Math.abs(x - MARKER) - .5) * 1.6); };
// what you can't walk through, a length at a time (each of them convex)
export const BUSH = Array.from({ length: 13 }, (_, i) => { const a = FROM + (TO - FROM) * i / 13, b = FROM + (TO - FROM) * (i + 1) / 13, d = Math.max(start(a), start(b), start((a + b) / 2)) + .75; return [[a, track(a) - d], [b, track(b) - d], [b, track(b) - 6.4], [a, track(a) - 6.4]]; });
export const gone = () => false, noPeople = (x, z) => x > 168 && x < TO && z < track(x) - 1.4 && z > track(x) - 8.5 || BUSH.some(r => inside(r, x, z));
export const clearings = [];

export function build(K) {
  const { ground, small, rnd } = K, LEAF = [0x4a5c33, 0x55683a, 0x3f5030, 0x647148, 0x59663f, 0x6d7d4a];
  // ---- the ground: sand trodden out either side of the track (tucked 15 cm under its edges), litter under the bush, and the dry grass between the track and the boulders
  const wob = (x, k) => .22 * Math.sin(x * 1.7 + k) + .14 * Math.sin(x * 3.9 + k * 2);
  K.lay("dry", ring(176, 203, () => .75, x => Math.max(1.1, 2.75 - Math.max(0, x - 186) * .085)));
  K.lay("bark", ring(FROM - 2, TO, x => -1.5, () => -7.2));
  K.lay("sand", ring(FROM - 2, TO, () => -.75, x => -1.72 - wob(x, 0) - (SEATS.some(s => Math.abs(x - s) < 2.4) ? 1.35 : 0), 1.6), .05);
  K.lay("sand", ring(FROM + 1, 214, () => .75, x => 1.18 + wob(x, 2) * .6, 1.6), .05);
  // ---- the bush: low and thick along the edge, higher behind, and some of it leaning out over the track
  const clump = (x, d, r, h, hex, sprays) => { const z = track(x) - d; K.leaves(x, ground(x, z) + h * .42, z, r, h * .6, hex, { rough: .22, sprays: small ? 2 : sprays }); }, pick = () => LEAF[Math.floor(rnd() * LEAF.length)], N = small ? 20 : 29;
  for (let i = 0; i < N; i++) { const x = FROM + .8 + (TO - FROM - 1) * i / (N - 1) + (rnd() - .5) * .7, r = 1.05 + rnd() * .5; clump(x, start(x) + r * .82, r, 1.25 + rnd() * .95, pick(), 5); }
  for (let i = 0; i < N - 3; i++) { const x = FROM + 1.6 + (TO - FROM - 2.4) * i / (N - 4) + (rnd() - .5), r = 1.6 + rnd() * .6, tall = x < 184 ? 1.9 : 2.7; clump(x, Math.max(4, start(x) + 2.3) + rnd() * .7, r, tall + rnd() * 1.1, pick(), 6); }
  // (tea-trees standing over it, their trunks showing where they lean out)
  for (const [x, d, h, s] of [[191.4, 4.6, 4.2, 2.3], [198.6, 4.2, 4.6, 2.6], [205.2, 4.4, 5, 2.7], [213.9, 4.4, 4.8, 2.6], [221.5, 5, 5.2, 2.8], [229.4, 4.8, 5.4, 2.9], [235.4, 5.4, 5, 2.6]]) K.tree(x, track(x) - d, h, s, { bark: 0x5d5347, leaf: [0x4b5b34, 0x55673a, 0x42522f], trunks: 3, clumps: small ? 5 : 8, r: .09, from: .42, sprays: small ? 1 : 3 });
  for (const r of BUSH) K.wallIn(r);
  // ---- tussocks along the top of the boulders, and the old sleeper that holds the track's edge past the second seat
  for (const [x, d, k] of [[178.4, 2.35, 1], [182.1, 2.1, .8], [187.3, 2.3, 1.1], [191.2, 1.9, .9], [195.6, 1.75, 1], [199.8, 1.6, .8], [203.7, 1.5, 1]]) K.tussock(x, track(x) + d, .4 * k, .5 * k, [0x9a9258, 0x8a8a4c, 0x6f7f42], small ? 7 : 14);
  K.edge([[205.6, track(205.6) + 1.02], [210, track(210) + 1.02], [214.6, track(214.6) + 1.02]], .12, .12, 0x9a9184);
}
