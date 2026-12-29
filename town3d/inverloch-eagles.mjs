// Eagles Nest, off the 82 photos Rod took there on 28 December 2026 (they aren't in here): the car park and its loop, the lawns and the gravel, the round of concrete with the new shade shelter over it, the
// small lookout over the west beach, the stairs down to the beach (inverloch-beach-stairs.mjs has their sums), and the bush all round. The walkway and the big lookout at the end of the path are
// inverloch-lookout.mjs's, the rock itself inverloch-coast.mjs's.
//
// Where things are. The car park, the rails and posts round it, the painted bays and arrows, the lawns and the paths are traced off the state's aerial photo, good to 30 cm or so. It was taken before the 2026 works,
// but the photos show the same car park and paths. The shelter, its concrete, the two seats and the pair of signs were worked out from six of the photos together (four of them agree on the edge of the concrete to
// 30 cm), and its three arches fitted to what the photos show of them.
//
// Guesses: how high the bush is and which bushes stand where, the small lookout's exact shape and spot (2 m or so), which bays have a car in them, and the lettering too small to read. Left out: the stories and
// the artwork on the signs, and the pictures etched in the concrete (they're the Bunurong artists' own), number plates, and the people.
//
// The town's own places: metres, x to the east and z to the south.
import { inside, line, toLine, clear, four } from "./inverloch-kit.mjs?v=14";
import { scrub, beside, HUES } from "./inverloch-scrub.mjs?v=3";
import { WALK, DECK } from "./inverloch-lookout.mjs?v=3";
import { LINE as STAIR, build as beachStairs } from "./inverloch-beach-stairs.mjs?v=3";

// ==== the car park: its edge, from the road round by the lane in, the dead end and the loop. The scrub in the middle of the loop, and the grass beside the lane
export const ASPHALT = [[-5340.6, 3547.6], [-5336.3, 3551], [-5334.8, 3552.3], [-5330, 3557.1], [-5326.1, 3561], [-5322.9, 3565.2], [-5320, 3567.8], [-5315, 3573.2], [-5311.1, 3578.2], [-5307.2, 3583], [-5302.9, 3589.3], [-5299.2, 3594.1], [-5295.5, 3598.2],
  [-5292.4, 3595.8], [-5288.4, 3592.2], [-5294.2, 3585.4], [-5298.4, 3580.5], [-5294.8, 3577.7], [-5291.2, 3582.7], [-5272.4, 3570], [-5272.3, 3568], [-5274.2, 3564.3], [-5270.7, 3561.5], [-5268.5, 3558], [-5266.8, 3553.2], [-5266.6, 3546.7], [-5268.1, 3542.3], [-5270.7, 3539.4],
  [-5273.3, 3536.7], [-5276.8, 3534.1], [-5281.1, 3532.4], [-5285, 3531.8], [-5288.5, 3534.1], [-5292, 3536], [-5295.9, 3538], [-5300, 3539.1], [-5303.9, 3535.9], [-5315, 3549.9], [-5312.2, 3553.6], [-5315, 3555.8], [-5320.3, 3558], [-5323.3, 3556.3], [-5325.5, 3553.7], [-5326.8, 3549.7],
  [-5326.6, 3546.3], [-5324.8, 3541.9], [-5322.8, 3538.4]];
export const ISLAND = [[-5302.6, 3559.7], [-5290.2, 3545], [-5291.2, 3540.6], [-5288.6, 3538.4], [-5285.5, 3537.3], [-5281.1, 3538.2], [-5276.8, 3540.6], [-5274.2, 3544.5], [-5273.1, 3548.9], [-5273.5, 3552.8], [-5275.9, 3557.1], [-5278.3, 3559], [-5281.3, 3555.1], [-5300.9, 3568.2], [-5303.6, 3565.3], [-5303.4, 3561.9]];
export const GRASS = [[-5315.5, 3562.1], [-5312, 3561], [-5309.8, 3560.2], [-5308.1, 3560.1], [-5306.1, 3564.5], [-5303.3, 3569.3], [-5300.5, 3572.9], [-5301.1, 3574.2], [-5303.7, 3574.5], [-5306.3, 3573.9], [-5309, 3571.5], [-5311.6, 3568.4], [-5314.2, 3565.6], [-5315.9, 3563.7]];
export const LINK = [[-5308.1, 3560.1], [-5307, 3557.6], [-5302.6, 3559.7], [-5303.4, 3561.9], [-5303.6, 3565.3], [-5300.9, 3568.2], [-5298, 3572.3], [-5300.5, 3572.9], [-5303.3, 3569.3], [-5306.1, 3564.5]];  // (the footpath of blue metal between it and the scrub)
// the bays: the painted line along the aisle from one end to the other, how many, and the way they run from it
export const BAYS = [{ a: [-5311.1, 3553.2], b: [-5300.3, 3539.4], n: 6, to: [-3.4, -3.1] }, { a: [-5307, 3557.4], b: [-5293.1, 3540.6], n: 7, to: [3.7, 3.1] }, { a: [-5297.9, 3572.3], b: [-5278.3, 3559.1], n: 8, to: [-2.8, -3.9] }, { a: [-5294.4, 3577.6], b: [-5274.2, 3564.3], n: 8, to: [2.8, 4.1] }];
// timber posts by themselves, and rails on two posts, each from one end to the other
export const POSTS = [[-5308.7, 3559.7], [-5307.9, 3559.2], [-5307.1, 3558.5], [-5306.1, 3559.1], [-5305.3, 3559.9], [-5304.4, 3560.6], [-5303.5, 3561.3], [-5301.3, 3568.5], [-5300.7, 3569.6], [-5299.9, 3570.5], [-5299.3, 3571.6], [-5298.6, 3572.6], [-5299.8, 3573.3],
  ...Array.from({ length: 5 }, (_, i) => [-5294.8 - i * .9, 3578.4 + i * .6]), ...Array.from({ length: 5 }, (_, i) => [-5294 + i * .7, 3579.5 + i * 1]), ...Array.from({ length: 17 }, (_, i) => [-5290.4 + i * .99, 3582.7 - i * .69]), ...Array.from({ length: 13 }, (_, i) => [-5298.2 + i * .76, 3581 + i * .8])];
const rails = (pts, on = 2.3, off = .8) => { const out = []; let left = .2; for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]); let u = left; for (; u + 1.2 < Q.L; u += on + off) out.push([Q.at(u), Q.at(Math.min(Q.L - .1, u + on))]); left = Math.max(.2, u - Q.L); } return out; };
const LANE_W = [[-5333.6, 3552.3], [-5329.4, 3556.6], [-5325.4, 3560.6], [-5322.2, 3564.8], [-5314.4, 3573], [-5310.4, 3578], [-5306.5, 3582.8], [-5302.2, 3589.1], [-5298.5, 3594], [-5295.6, 3597.2]].map(([x, z]) => [x - 1.1, z + .55]);
const TIP = [[-5325.9, 3550.4], [-5324.7, 3553.4], [-5322.8, 3555.7], [-5320.2, 3557.1], [-5315.2, 3554.9], [-5313.1, 3553.3]], LOOP = [[-5289.6, 3533.9], [-5285.1, 3531.1], [-5280.9, 3531.7], [-5276.4, 3533.4], [-5272.8, 3536.1], [-5270.1, 3538.9], [-5267.4, 3542], [-5265.9, 3546.6], [-5266.1, 3553.3], [-5267.8, 3558.3], [-5270.2, 3562]];
export const RAILS = [...rails(LANE_W), ...rails(TIP), ...rails(LOOP), ...rails([[-5290.8, 3541.2], [-5288.2, 3539], [-5285.4, 3538], [-5281.3, 3538.9], [-5277.4, 3541.1], [-5274.9, 3544.8], [-5273.8, 3549], [-5274.2, 3552.6], [-5276.4, 3556.5], [-5278.5, 3558.2]]), ...rails([[-5310.2, 3560.9], [-5315, 3562.5], [-5315.3, 3563.8], [-5313.7, 3565.6], [-5311.1, 3568.4], [-5308.6, 3571.2], [-5306, 3573.3], [-5303.6, 3573.9], [-5301.4, 3573.7]]),
  ...rails([[-5294.9, 3597.6], [-5292, 3595.2], [-5288, 3591.6]]), [[-5273.6, 3564.9], [-5271.7, 3567.4]]];

// ==== the round of concrete. a: metres along it, from the shelter's west foot to its east one; b: across, away from the shelter
export const at = (a, b) => [-5274.39 + .992 * a + .122 * b, 3584.13 - .122 * a + .992 * b], ring = (...q) => q.map(p => at(...p));
export const SLAB = ring([-1.15, 1], [-1.2, 2.5], [-.9, 4.2], [-.25, 5.1], [.6, 5.85], [2.2, 6.5], [3.5, 6.7], [4.7, 6.6], [6.2, 6.1], [7.4, 5.3], [8.4, 4], [8.95, 2.6], [9.1, 1.3], [8.8, .05], [8.2, -.85], [7, -1.75], [5.4, -2.4], [4.2, -2.65], [2.8, -2.6], [1.3, -2.05], [.1, -1.2], [-.75, -.2]);
// the arches over it: where each leaves the west leg and lands on the east one [a, b, how high], how far its middle leans, and how high the pull of the curve goes. The front one's 3.7 m up, and leans out furthest
const ARCHES = [{ from: [.5, .86, 1.6], to: [7.45, .8, 1.6], lean: .5, pull: 2.8, wide: -.1 }, { from: [.8, -.1, 1.6], to: [7.15, -.12, 1.6], lean: -.3, pull: 2.15, wide: -.7 }, { from: [1.08, -1.07, 1.6], to: [6.85, -1.06, 1.6], lean: -.95, pull: 1.5, wide: -.45 }];
export const arch = (i, t) => { const { from: p, to: q, lean, pull, wide } = ARCHES[i], s = 1 - t, c = [p[0] + wide, p[1] + lean, p[2] + pull], d = [q[0] - wide, q[1] + lean, q[2] + pull]; return [0, 1, 2].map(k => s ** 3 * p[k] + 3 * s * s * t * c[k] + 3 * s * t * t * d[k] + t ** 3 * q[k]); };

// ==== the gravel, as one piece with the lawns cut round it: the apron by the bollards, the way down to the big path, and the path to the stairs
const WEST_EDGE = [[-5288.4, 3592.2], [-5286.9, 3590.5], [-5285.6, 3587.6], [-5285.6, 3585], [-5284.8, 3583.1], [-5283.7, 3581.9], [-5281.5, 3582.4], [-5279.3, 3585.7], [-5277.4, 3588.7], [-5274.8, 3592.4], [-5271.9, 3595.7], [-5268.5, 3599.2], [-5267.2, 3604.2], [-5266.3, 3607.6], [-5264.6, 3610.7]];
// (a line with its corners taken off, its two ends left where they are)
const soft = (L, n = 2) => { for (; n; n--) L = [L[0], ...L.slice(1).flatMap((b, i) => { const a = L[i]; return [.25, .75].map(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }).slice(1, -1), L.at(-1)]; return L; };
const NORTH_EDGE = [[-5278.3, 3575], [-5278.5, 3577.2], [-5277.8, 3578.9], [-5275.6, 3580.5], [-5274.9, 3582.6]], TO_STAIRS = [[-5266.6, 3588.6], [-5264.4, 3588.9], ...soft([[-5260.7, 3589.4], [-5257.4, 3589], [-5255.2, 3587.2], [-5253.2, 3586.35]])];
const INNER = [[-5267.6, 3590.4], [-5265.9, 3590.6], [-5262.6, 3591.2], [-5260, 3591.4], [-5257.2, 3591.3], [-5258.5, 3593.3], [-5260.7, 3595.1], [-5264.4, 3596.4], [-5268.5, 3596.3], [-5270.4, 3594.6], [-5271.7, 3592.6], [-5271.6, 3590.9]];
const FROM_STAIRS = soft([[-5249.3, 3589.5], [-5251.2, 3588.9], [-5253.4, 3589.7], [-5254.4, 3591.4], [-5255.2, 3592.7]]), EAST_EDGE = [...FROM_STAIRS, [-5258.1, 3595.1], [-5260.7, 3597.2], [-5264.8, 3599], [-5265.4, 3601.3], [-5264.4, 3605.3], [-5263, 3609], [-5260.2, 3612]];
export const LAWNS = [[...WEST_EDGE, [-5267.5, 3611.6], [-5269.6, 3613.6], [-5274.8, 3614.6], [-5279.6, 3615.6], [-5284.2, 3617], [-5286.3, 3613.1], [-5289.6, 3610.1], [-5291.1, 3605.3], [-5291.1, 3600.1], [-5294.6, 3598.9], [-5292.4, 3595.8]],
  [...NORTH_EDGE, ...ring([1.3, -2.05], [2.8, -2.6], [4.2, -2.65], [5.4, -2.4], [7, -1.75], [8.2, -.85], [8.8, .05], [9.1, 1.3], [8.95, 2.6]), ...TO_STAIRS, [-5254, 3585.6], [-5258.9, 3585.7], [-5260.4, 3583.1], [-5263.3, 3580.5], [-5266.7, 3577.6], [-5268.5, 3575], [-5270.4, 3572.7], [-5275.6, 3572.4]],
  [...EAST_EDGE, [-5257.4, 3610.6], [-5254.6, 3608.6], [-5252.2, 3605.3], [-5251.5, 3601.6], [-5249.3, 3597.9], [-5248.1, 3592], [-5248.9, 3589.6]]];
// the big path out to the walkway, down its middle; and the one to the small lookout
export const PATH = [[-5263.4, 3610.6], [-5260.6, 3613.4], [-5256.1, 3616.3], [-5250.6, 3620.8], [-5244.4, 3626.7], [-5241.1, 3630], [-5235.6, 3633.9], [-5228.9, 3638.3], [-5222.2, 3643.3], [-5215.6, 3647.8], [-5208.9, 3651.7], [-5202.2, 3656.1], [-5196.7, 3660.4], [-5192.2, 3664.9], [-5189.3, 3669.6], WALK[0]];
export const SIDE = [[-5262, 3613.6], [-5266, 3615.2], [-5272, 3616.8], [-5278.6, 3618.6]];
// bare ground under bark: beside the small path, across from it, and by the bush where the big path leaves the lawn
const BARE = [[[-5264.6, 3610.7], [-5267.5, 3611.6], [-5269.6, 3613.6], [-5274.8, 3614.6], [-5279.6, 3615.6], [-5284.2, 3617], [-5283.6, 3618.4], [-5278.6, 3617.4], [-5272, 3615.6], [-5266, 3614], [-5263.6, 3613]], [[-5261, 3615], [-5266, 3616.4], [-5272, 3618], [-5276.5, 3619.2], [-5275, 3620.6], [-5266, 3619], [-5258.5, 3618.6], [-5257.4, 3617]], [[-5260.2, 3612], [-5257.4, 3610.6], [-5254.6, 3608.6], [-5253, 3611.5], [-5251.6, 3615], [-5252.4, 3617.5], [-5256.4, 3614.9]]];
// ==== the small lookout: its concrete, and the rail round the seaward side of it
export const SMALL = [[-5278.4, 3617.6], [-5281, 3617.2], [-5283.6, 3617.9], [-5284.8, 3619.2], [-5284.6, 3620.7], [-5283.6, 3621.9], [-5282, 3622.5], [-5280.2, 3622.3], [-5278.7, 3621.3], [-5277.9, 3619.8]], RAILING = [[-5277.95, 3619.9], [-5278.75, 3621.2], [-5280.25, 3622.15], [-5282, 3622.35], [-5283.5, 3621.8], [-5284.45, 3620.65], [-5284.65, 3619.35]];
// the top of the stairs: the two grey timber rails that lead you onto them, each from the stairs' own first post, and the board, which carries the right-hand one on (so nothing's in front of it to read past)
const [TOP_L, TOP_R] = (Q => [Q.at(0, -1.07), Q.at(0, 1.07)])(line(STAIR[0], STAIR[1])), RAIL_N = [TOP_L, [-5251.95, 3585.8], [-5253.2, 3586.2]], RAIL_S = [TOP_R, [-5249.02, 3587.95]], BOARD = [[-5249.12, 3589.6], [-5249, 3588.1]];
// (the ground falls away to the right there, so the gravel's built up to meet the first step: up to 40 cm on that side, from nothing 2.4 m back)
const APRON = [TOP_L, TOP_R, [-5249.35, 3588.6], [-5250.6, 3589], [-5252.2, 3587.6]];

const car = (x, z, h, colour, kind = 0) => ({ x, z, heading: h, colour, kind }), COLOURS = [0xe9ebec, 0x2a2e33, 0x7f868c, 0xb3202a, 0x274b7a, 0xc9ccce, 0x4c5358, 0xf1f1ee, 0x8f1f28, 0x35506e];
const EMPTY = new Set(["0:0", "0:5", "1:0", "1:6", "2:0", "2:4", "2:7", "3:3", "3:7"]);
export const cars = [...BAYS.flatMap((B, i) => Array.from({ length: B.n }, (_, k) => { if (EMPTY.has(i + ":" + k)) return null; const t = (k + .5) / B.n, l = Math.hypot(...B.to), u = B.to.map(v => v / l); return car(+(B.a[0] + (B.b[0] - B.a[0]) * t + u[0] * 2.45).toFixed(2), +(B.a[1] + (B.b[1] - B.a[1]) * t + u[1] * 2.45).toFixed(2), +Math.atan2(u[0], u[1]).toFixed(3), COLOURS[(i * 3 + k * 7) % 10]); }).filter(Boolean)),
  car(-5319.9, 3565.9, 2.36, 0x4a5868), car(-5315.6, 3570.4, 2.39, 0xa32a2c), car(-5306.3, 3581.6, 2.46, 0xe6e8e8), car(-5296.6, 3589.4, 2.42, 0xeceeee)];  // (nose out along the lane, and one at the dead end)

const PLACE = [[-5338, 3551], [-5329, 3540], [-5300, 3527], [-5262, 3527], [-5240, 3570], [-5243, 3612], [-5170, 3690], [-5170, 3706], [-5196, 3700], [-5262, 3640], [-5292, 3622], [-5312, 3600]];
export const gone = () => false, noPeople = (x, z) => inside(PLACE, x, z);
// what the model has there goes: its lanes and paths, which were up to 10 m out, and its trees and cars
const roads = c => ({ ...c, roads: true });
export const clearings = [[[-5338.6, 3550], [-5324.6, 3542.6], [-5313, 3553], [-5313, 3577], [-5322, 3568]], [[-5313, 3577], [-5313, 3536], [-5300, 3530], [-5284, 3530], [-5284, 3602], [-5296, 3600]], [[-5284, 3602], [-5284, 3530], [-5270, 3534], [-5262, 3546], [-5245, 3580], [-5245, 3614], [-5260, 3624], [-5284, 3624]]].flatMap(r => clear(r)).map(roads)
  .concat(PATH.slice(3).map((p, i) => { const Q = line(PATH[i + 2], p); return clear(four(Q, -.5, Q.L + .5, -12, 12))[0]; }).map(roads), [clear([[-5196, 3672], [-5186, 3664], [-5164, 3694], [-5166, 3706], [-5178, 3706]])[0]].map(roads))
  // (the cars the town parked in what's bush, and a strip of its old lane)
  .concat([[-5321, 3571.75], [-5319.25, 3573.75], [-5317.5, 3576], [-5306.75, 3586.5], [-5318.25, 3548.25], [-5278.5, 3526.5]].map(([x, z]) => clear([[x - .7, z - .7], [x + .7, z - .7], [x + .7, z + .7], [x - .7, z + .7]])[0]), [[[-5338.6, 3550.4], [-5322, 3568], [-5327, 3570], [-5342, 3553]], [[-5322, 3568], [-5304, 3592], [-5307.5, 3594], [-5327, 3570]], [[-5304, 3592], [-5296.6, 3600.2], [-5300, 3603], [-5307.5, 3594]]].flatMap(r => clear(r)).map(roads))
  // (and the model's trees off the stairs to the beach, far enough that the leaves don't hang over the rails: Ash, 30 December 2026, "Remove tree inside of stairs". One came up through the first landing)
  .concat(STAIR.slice(1).flatMap((b, i) => { const Q = line(STAIR[i], b); return clear(four(Q, -1.5, Q.L + 1.5, -4.2, 4.2)); }));

const label = (hex, ink, lines) => (g, w, h, { box, text }) => { box(hex, 0, 0, w, h); for (const [t, y, s, wide = .84] of lines) text(t, w / 2, h * y, h * s, w * wide, ink, { weight: 700 }); };
export const art = {
  name: [1.7, 1.15, 60, label("#1f4a36", "#eef2ea", [["Eagles Nest", .2, .15], ["Yallock-Bulluk Marine", .42, .085], ["and Coastal Park", .53, .085, .6]]), false, 1],
  shared: [.6, 1.7, 90, (g, w, h, { box, text }) => { box("#f1f1ee", 0, 0, w, h); g.strokeStyle = "#b3262d"; g.lineWidth = w * .06; g.beginPath(); g.arc(w / 2, h * .13, w * .19, 0, 7); g.stroke(); text("5", w / 2, h * .135, h * .12, w * .3, "#1c1d1e", { weight: 700 }); text("SHARED", w / 2, h * .29, h * .058, w * .84, "#1c1d1e", { weight: 700 }); text("ZONE", w / 2, h * .36, h * .058, w * .6, "#1c1d1e", { weight: 700 });
    box("#1c1d1e", 0, h * .5, w, h * .012); g.fillStyle = "#1c1d1e"; g.beginPath(); g.moveTo(w * .7, h * .84); g.lineTo(w * .7, h * .74); g.quadraticCurveTo(w * .68, h * .66, w * .46, h * .645); g.lineTo(w * .46, h * .7); g.lineTo(w * .18, h * .615); g.lineTo(w * .46, h * .53); g.lineTo(w * .46, h * .585); g.quadraticCurveTo(w * .84, h * .6, w * .86, h * .75); g.lineTo(w * .86, h * .84); g.fill(); text("ONLY", w / 2, h * .92, h * .07, w * .7, "#1c1d1e", { weight: 700 }); }, false, 1],
  brown: [.72, 1.45, 90, label("#2b3946", "#f1efe8", [["Bundjil", .16, .075, .62], ["the Creator", .25, .075, .8]]), false, 1],
  blue: [.62, 1.1, 90, label("#1b77b5", "#f4f7f8", [["Fires Across", .14, .07, .8], ["the Water:", .23, .07, .7], ["Bundjil's Nest", .32, .07, .86]]), false, 1],
  board: [1.4, 1, 70, (g, w, h, { box, text }) => { box("#1d4fa3", 0, 0, w, h); text("Eagles Nest", w * .28, h * .1, h * .09, w * .46, "#f4f7f8", { weight: 700 }); box("#dfe9ee", w * .05, h * .2, w * .42, h * .28); box("#cfe3d2", w * .05, h * .54, w * .42, h * .36); box("#3b78bd", w * .53, h * .2, w * .19, h * .7); box("#e9edf0", w * .76, h * .2, w * .19, h * .3); box("#c8343c", w * .76, h * .56, w * .19, h * .16); }, false, 1],
  danger: [.45, .75, 90, (g, w, h, { box, text }) => { box("#f1f1ee", 0, 0, w, h); box("#c8262d", 0, 0, w, h * .14); text("WARNING", w / 2, h * .072, h * .085, w * .8, "#ffffff", { weight: 700 }); for (const y of [.36, .68]) { g.save(); g.translate(w / 2, h * y); g.rotate(Math.PI / 4); box("#e8bd2c", -w * .19, -w * .19, w * .38, w * .38); g.restore(); } }, false, 1],
};

export function build(K, T) {
  const { rgb, ground, small, solid, quad } = K, G = scrub(K, { seed: 84 }), BATTEN = [0x8d5a42, 0x7d4d38, 0x99674d, 0x70442f], STEEL = 0x323d49, GREYWOOD = 0x8d8779, POST = 0x553c2e, HARD = 0x75503a, CONC = 0xc4c1b6;
  const Y = (x, z, h = 0) => [x, ground(x, z) + h, z];

  // ==== the ground
  K.lay("asphalt", ASPHALT); K.lay("lawn", GRASS); K.lay("bark", ISLAND); K.lay("gravel", LINK);
  K.lay("gravel", [...WEST_EDGE.slice(0, 7), [-5278.5, 3577.2], [-5278.3, 3575], [-5279.3, 3574.8], [-5291.2, 3582.7], [-5294.8, 3577.7], [-5298.4, 3580.5], [-5294.2, 3585.4]]);
  K.lay("sand", [[-5278.5, 3577.2], ...NORTH_EDGE.slice(2), ...ring([-.75, -.2], [-1.15, 1], [-1.2, 2.5], [-.9, 4.2], [-.25, 5.1], [.6, 5.85], [2.2, 6.5], [3.2, 6.6]), INNER[11], INNER[10], INNER[9], INNER[8], [-5268.5, 3599.2], ...WEST_EDGE.slice(6, 11).reverse()]);
  K.lay("sand", [WEST_EDGE[11], INNER[8], INNER[7], INNER[6], INNER[5], INNER[4], ...EAST_EDGE.slice(FROM_STAIRS.length - 1), [-5262, 3613.6], ...WEST_EDGE.slice(12).reverse()]);
  K.lay("sand", [...TO_STAIRS, [-5251.95, 3585.7], TOP_L, TOP_R, [-5249, 3588.1], ...FROM_STAIRS, INNER[4], INNER[3], INNER[2], INNER[1], INNER[0], ...ring([7.4, 5.3], [8.4, 4])]);
  for (const r of LAWNS) K.lay("lawn", r); K.lay("lawn", INNER); for (const r of BARE) K.lay("bark", r);
  K.strip("sand", PATH, 2.6); K.strip("sand", SIDE, 2.4); K.lay("concrete", SMALL);
  K.lay("concrete", SLAB);

  // ==== paint: the bays, the lines along the aisles, and the arrows
  for (const { a, b, n, to } of BAYS) { K.mark([a, b], .1); const l = Math.hypot(...to), u = to.map(v => v / l * 4.9); for (let i = 0; i <= n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; K.mark([p, [p[0] + u[0], p[1] + u[1]]], .09); } }
  const arrow = (x, z, h, turn) => { const f = [Math.sin(h), Math.cos(h)], r = [-f[1], f[0]], p = (a, b) => [x + f[0] * a + r[0] * b, z + f[1] * a + r[1] * b]; if (turn) { K.mark([p(-.2, 1.05), p(-.2, .75), p(.35, .3), p(.75, .32), p(.75, .72), p(.3, .8)], 0); K.mark([p(1.6, .1), p(.2, 1.05), p(.35, .3), p(.1, -.75)], 0); } else { K.mark([p(-1.1, -.14), p(.2, -.14), p(.2, .14), p(-1.1, .14)], 0); K.mark([p(1.3, 0), p(.21, .42), p(.21, -.42)], 0); } };
  arrow(-5297.1, 3540.8, 2.43); arrow(-5274.8, 3560.4, -.98); arrow(-5320.2, 3560.8, 1.75, true); arrow(-5304.8, 3580.6, 2.1, true);

  // ==== timber: the short posts, the rails, the stops at the end of the bays by the gravel
  for (const [x, z] of POSTS) K.box([x, z], [.83, -.56], .2, .98, .2, ground(x, z) - .22, GREYWOOD, .9 + K.rnd() * .2);
  for (const [a, b] of RAILS) { const Q = line(a, b), F = K.on(a, b), ya = ground(...a), yb = ground(...b), t = .9 + K.rnd() * .2; for (const [p, y] of [[a, ya], [b, yb]]) K.box(p, Q.u, .2, .98, .22, y - .22, GREYWOOD, t); const V = (u, o, h) => { const [x, z] = Q.at(u, o); return [x, ya + (yb - ya) * u / Q.L + h, z]; }, o0 = .12, o1 = .28;
    const [p, q, r, s] = [V(.02, o1, .36), V(Q.L - .02, o1, .36), V(Q.L - .02, o1, .62), V(.02, o1, .62)], [c, d, e, f] = [V(.02, o0, .36), V(Q.L - .02, o0, .36), V(Q.L - .02, o0, .62), V(.02, o0, .62)]; quad(solid, p, q, r, s, rgb(GREYWOOD, t * 1.05)); quad(solid, s, r, e, f, rgb(GREYWOOD, t * 1.1)); quad(solid, d, c, f, e, rgb(GREYWOOD, t * .8)); void F; }
  for (let i = 0; i < 8; i++) { const { a, b, n, to } = BAYS[3], t = (i + .5) / n, l = Math.hypot(...to), p = [a[0] + (b[0] - a[0]) * t + to[0] / l * 4.6, a[1] + (b[1] - a[1]) * t + to[1] / l * 4.6]; K.box(p, line(a, b).u, 1.7, .12, .16, ground(...p) + .02, 0xc4c0b4); }

  // ==== the shelter: two legs of folded steel plate, three arches between them, and timber battens hung under those from end to end
  const g0 = Math.max(...SLAB.map(p => ground(...p))) * .5 + ground(...at(4, 2)) * .5, V = ([a, b, h]) => { const [x, z] = at(a, b); return [x, g0 + h, z]; }, N = small ? 12 : 20;
  for (const [s, foot, top] of [[-1, [-.12, 0], [[.5, .86], [1.08, -1.07]]], [1, [7.98, -.02], [[7.45, .8], [6.85, -1.06]]]]) {
    // (each a hollow wedge: narrow at the foot, 2 m across at the top, bowed out a little half way up)
    const rows = [0, .5, 1].map(t => { const k = t < 1 ? t : 1, bow = s * .16 * Math.sin(Math.PI * t) + s * .18 * (1 - t) * 0, f = [foot[0] , foot[1] + .4], b = [foot[0] , foot[1] - .45], F = [f[0] + (top[0][0] - f[0]) * k + bow, f[1] + (top[0][1] - f[1]) * k], B = [b[0] + (top[1][0] - b[0]) * k + bow, b[1] + (top[1][1] - b[1]) * k], h = 1.62 * t - (t ? 0 : .12), d = .3 - .08 * t; return { F: [...F, h], B: [...B, h], f: [F[0] - s * d, F[1] - .05, h], b: [B[0] - s * d, B[1] + .05, h] }; });
    for (let i = 0; i < 2; i++) { const p = rows[i], q = rows[i + 1], out = (a, b, c, d, k) => quad(solid, ...(s < 0 ? [a, b, c, d] : [b, a, d, c]).map(V), rgb(STEEL, k)); out(p.B, p.F, q.F, q.B, 1.05); out(p.F, p.f, q.f, q.F, .9); out(p.b, p.B, q.B, q.b, .9); out(p.f, p.b, q.b, q.f, .6); }
    { const q = rows[2], t = [q.F, q.B, q.b, q.f].map(V); quad(solid, ...(s < 0 ? t : t.reverse()), rgb(STEEL, 1.1)); }
    // (the two ribs up the outside of it)
    for (const k of [.36, .62]) for (let i = 0; i < 2; i++) { const m = r => r.F.map((v, j) => v + (r.B[j] - v) * k + (j ? 0 : s * .03)); K.beam(V(m(rows[i])), V(m(rows[i + 1])), .035, STEEL, 1.25); }
    K.wallIn(ring([foot[0] - .2, .5], [foot[0] + .2, .5], [foot[0] + .2, -.5], [foot[0] - .2, -.5]));
  }
  for (let i = 0; i < 3; i++) for (let k = 0; k < N; k++) K.beam(V(arch(i, k / N)), V(arch(i, (k + 1) / N)), .06, STEEL, 1.1, .085);
  for (const t of [.32, .5, .68]) for (const i of [0, 1]) K.beam(V(arch(i, t)), V(arch(i + 1, t)), .04, STEEL, 1);
  const many = small ? 26 : 37; for (let k = 0; k < many; k++) { const t = .015 + .97 * k / (many - 1), p = [0, 1, 2].map(i => arch(i, t)), drop = q => [q[0], q[1], q[2] - .15], past = (a, b, d) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return a.map((v, j) => v + (v - b[j]) / l * d); }, hex = BATTEN[(k * 7 + 3) % 4];
    const f = drop(past(p[0], p[1], .22 + (k % 2) * .1)), m = drop(p[1]), b = drop(past(p[2], p[1], .16 + (k % 3) * .05)); K.beam(V(f), V(m), .042, hex, 1, .026); K.beam(V(m), V(b), .042, hex, .96, .026); }

  // ==== the two seats: concrete, curved with the slab, slats across the top
  const seat = (mid, r, a0, a1, wide) => { const n = small ? 7 : 12, p = (t, q) => { const a = a0 + (a1 - a0) * t; return at(mid[0] + Math.cos(a) * q, mid[1] + Math.sin(a) * q); }, y = ground(...p(.5, r)), pt = (t, q, h) => { const [x, z] = p(t, q); return [x, y + h, z]; }, way = (a1 > a0);
    const face = (a, b, c, d, hex, k) => quad(solid, ...(way ? [a, b, c, d] : [b, a, d, c]), rgb(hex, k));
    for (let i = 0; i < n; i++) { const s = i / n, t = (i + 1) / n; face(pt(t, r + wide, -.1), pt(s, r + wide, -.1), pt(s, r + wide, .4), pt(t, r + wide, .4), CONC, .8); face(pt(s, r, -.1), pt(t, r, -.1), pt(t, r, .4), pt(s, r, .4), CONC, .74); }
    face(pt(0, r + wide, -.1), pt(0, r, -.1), pt(0, r, .4), pt(0, r + wide, .4), CONC, .85); face(pt(1, r, -.1), pt(1, r + wide, -.1), pt(1, r + wide, .4), pt(1, r, .4), CONC, .85);
    const slats = small ? 16 : 34; for (let i = 0; i < slats; i++) { const c = p((i + .5) / slats, r + wide / 2), e = p((i + .5) / slats, r + wide), l = Math.hypot(e[0] - c[0], e[1] - c[1]), u = [(e[0] - c[0]) / l, (e[1] - c[1]) / l]; K.box(c, u, wide + .1, .045, Math.abs(a1 - a0) * r / slats * .82, y + .41, [0x9a8b78, 0x8c7e6c, 0xa89a86][(i * 5) % 3]); }
    const R = []; for (let i = 0; i <= 6; i++) R.push(p(i / 6, r)); for (let i = 6; i >= 0; i--) R.push(p(i / 6, r + wide)); K.wallIn(R); };
  seat([3.95, 11.6], 11.65, -1.765, -1.375, .52); seat([3.7, 2.1], 3.25, 2.36, 1.18, .55);

  // ==== the pair of signs by the west foot, on their own bit of concrete: rust steel and blue
  { const c = [-2.02, .7], S = (b0, b1) => ring([c[0] + .02, b0], [c[0] + .02, b1]), y = ground(...at(...c)); K.box(at(...c), [.122, .992], 2.1, .09, .95, y - .02, 0xbfb9ab); K.box(at(...c), [.122, .992], 1.75, .05, .5, y + .07, 0x9a5b3c);
    for (const [name, b0, b1, h, hex, lo, hi, o] of [["brown", -.12, .68, 2.62, 0x7a4630, .92, 2.4, .05], ["blue", .78, 1.44, 1.98, 0x1b6fa8, .72, 1.84, -.03]]) { const [p, q] = S(b0, b1), F = K.on(p, q, y + .12); F.box(0, F.L, o - .03, o + .03, 0, h - .22, hex); F.box(F.L * (name === "brown" ? .3 : .06), F.L * .94, o - .029, o + .029, h - .22, h, hex); F.pic(name, .05, F.L - .05, lo, Math.min(hi, h - .24), o + .045); const B = K.on(q, p, y + .12); B.pic(name, .05, B.L - .05, lo, Math.min(hi, h - .24), -o + .045); K.thing(four(F, 0, F.L, o - .06, o + .06)); } }

  // ==== the small lookout's rail: hardwood posts with a cap, flat steel bars between them, and the warning sign by the end of it
  { let next = 0, d = 0; const y = p => ground(...p) + .05; for (let i = 0; i + 1 < RAILING.length; i++) { const a = RAILING[i], b = RAILING[i + 1], Q = line(a, b), ya = y(a), yb = y(b), n = Math.max(2, Math.round(Q.L / .14)), up = (u, h) => { const [x, z] = Q.at(u); return [x, ya + (yb - ya) * u / Q.L + h, z]; }; K.beam(up(0, 1.12), up(Q.L, 1.12), .025, STEEL, 1.1); K.beam(up(0, .1), up(Q.L, .1), .02, STEEL);
      for (let k = 0; k < n; k++) { const u = Q.L * (k + .5) / n; if (u < .1 || u > Q.L - .1) continue; /* (its face was level with the post's) */ const p = Q.at(u), t = ya + (yb - ya) * (k + .5) / n; K.box(p, Q.u, .014, 1.02, .02, t + .1, STEEL); }
      const post = p => { K.box(p, Q.u, .15, 1.34, .2, y(p) - .1, POST); K.box(p, Q.u, .16, .02, .21, y(p) + 1.24, HARD, 1.05); }; if (d >= next - .01) { post(a); next = d + 1; } d += Q.L; if (i === RAILING.length - 2) post(b); K.wallIn(four(Q, 0, Q.L, -.08, .08)); }
    const s = [-5285.6, 3618.6]; K.box(s, [1, 0], .12, 2.2, .12, ground(...s) - .3, GREYWOOD); const F = K.on([s[0] - .23, s[1] - .02], [s[0] + .2, s[1] - .12], ground(...s)); void F; const H = K.on([s[0] + .22, s[1] - .1], [s[0] - .22, s[1] - .1], ground(...s)); H.box(0, H.L, -.01, .015, 1.25, 1.98, 0xe9e9e4); H.pic("danger", 0, H.L, 1.25, 1.98, .03); }

  // ==== the stairs, and the top of them: the gravel up to the first step, grey timber rails, the steel grate across the path, and the blue board
  const S0 = beachStairs(K, T, { hex: GREYWOOD }), beachTop = S0.steps[0].y + 1;
  { const y0 = S0.steps[0].y - .015, up = Math.max(.05, y0 - ground(...TOP_R)), [L, R, a, b, c] = APRON;
    // (three pieces, all falling away from the right-hand corner of the step. The left-hand one's at the height of the ground there, near enough)
    const e = [R[0] + (L[0] - R[0]) * .01, R[1] + (L[1] - R[1]) * .01]; for (const [p, q] of [[a, b], [b, c], [c, L]]) K.bank("sand", R, e, 0, up, [p, q]);
    const tris = [[a, b], [b, c], [c, L]].map(([p, q]) => ({ p, q, k: (p[0] - R[0]) * (q[1] - R[1]) - (p[1] - R[1]) * (q[0] - R[0]) })); K.floor(APRON, (x, z) => { for (const { p, q, k } of tris) { const u = ((x - R[0]) * (q[1] - R[1]) - (z - R[1]) * (q[0] - R[0])) / k, v = ((p[0] - R[0]) * (z - R[1]) - (p[1] - R[1]) * (x - R[0])) / k; if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6) return ground(x, z) + .035 + up * (1 - u - v); } return null; });
    // (and a sleeper along the side of it, where it stands proud)
    const V = (p, h) => [p[0], ground(...p) + h, p[1]]; quad(solid, V(R, up + .06), V(a, .08), V(a, -.2), V(R, -.2), rgb(GREYWOOD, .8)); }
  for (const R of [RAIL_N, RAIL_S]) for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1], Q = line(a, b), top = p => p === R[0] ? beachTop : ground(...p) + .98, A = [a[0], top(a), a[1]], B = [b[0], top(b), b[1]], low = p => [p[0], p[1] - .48, p[2]]; K.box(b, Q.u, .12, 1.22, .12, ground(...b) - .25, GREYWOOD, .95); K.beam(A, B, .065, GREYWOOD, 1.05, .03); K.beam(low(A), low(B), .028, GREYWOOD, 1, .055); K.wallIn(Object.assign(four(Q, 0, Q.L, -.06, .06), { fence: true })); }
  K.mark([[-5255.33, 3587.42], [-5252.9, 3589.53]], .2, 0x3b3e40);
  { const F = K.on(...BOARD, Math.max(...BOARD.map(p => ground(...p)))); void F; const H = K.on(BOARD[1], BOARD[0], Math.max(...BOARD.map(p => ground(...p)))); for (const u of [.05, H.L - .05]) H.box(u - .035, u + .035, -.035, .035, -.4, 1.9, 0x1d4fa3); H.box(.09, H.L - .09, -.02, .02, .85, 1.84, 0x1d4fa3); H.pic("board", .1, H.L - .1, .86, 1.83, .035); }

  // ==== signs round the car park: its name on the grass, the shared zone, give way at the road, and white-topped markers by the path
  { const a = [-5309, 3570.2], b = [-5307.7, 3569.2], g = Math.max(ground(...a), ground(...b)); for (const [p, q, n] of [[b, a, "name"], [a, b, null]]) { const F = K.on(p, q, g); F.box(.0, F.L, 0, .02, .55, 1.62, 0x1f3f30); if (n) F.pic(n, .04, F.L - .04, .57, 1.6, .035); if (n) for (const u of [.03, F.L - .03]) F.box(u - .035, u + .035, -.05, 0, -.3, 1.68, 0x1f3f30); } }
  { const s = [-5322.6, 3555.2], F = K.on([s[0] + .24, s[1] - .16], [s[0] - .3, s[1] + .12], ground(...s)), u = F.L / 2; F.box(u - .03, u + .03, -.06, 0, -.3, 2.42, 0x8f9493); F.box(0, F.L, 0, .015, .72, 2.4, 0xe9e9e4); F.pic("shared", 0, F.L, .72, 2.4, .03); }
  { const s = [-5337, 3552.4], g = ground(...s), F = K.on([s[0] + .35, s[1] + .25], [s[0] - .35, s[1] - .25], g), u = F.L / 2; F.box(u - .03, u + .03, -.06, 0, -.3, 2.85, 0x8f9493); for (const [o, e, hex] of [[.012, 0, 0xc0262c], [.03, .11, 0xf1f1ee]]) K.tri(solid, F.X(u, o, 2.12 + e * 1.7), F.X(F.L - e * 1.1, o, 2.8 - e * .7), F.X(e * 1.1, o, 2.8 - e * .7), rgb(hex)); }
  for (const [x, z] of [[-5277.9, 3588.9], [-5206.5, 3654.9], [-5241.9, 3632.6], [-5187.9, 3677]]) { K.box([x, z], [.8, .6], .16, 1.4, .16, ground(x, z) - .25, GREYWOOD); K.box([x, z], [.8, .6], .165, .1, .165, ground(x, z) + .93, 0xe6e6e0); }
  { const p = [-5310.6, 3565.4]; for (const [u, v, w, d] of [[0, -.62, 1.4, .14], [0, .62, 1.4, .14], [-.63, 0, .14, 1.1], [.63, 0, .14, 1.1]]) K.box([p[0] + u * .8 - v * .6, p[1] + u * .6 + v * .8], [.8, .6], w, .28, d, ground(...p) - .08, GREYWOOD); K.lay("bark", four(line([p[0] - .45, p[1] - .33], [p[0] + .45, p[1] + .33]), 0, 1.1, -.55, .55)); }

  // ==== the bush. Each line is walked with it on your left
  const rev = L => [...L].reverse(), n = PATH.length;
  G.face(beside(PATH.slice(2, 7), -2.5), { h: 1.7, kind: "mixed" }); G.face(beside(PATH.slice(6, n - 1), -2.05), { h: 2.7, kind: "green" }); G.face(beside(rev(PATH.slice(2, n - 1)), -2.05), { h: 2.9, kind: "mixed" });
  G.face([[-5252.6, 3616.6], [-5251.6, 3614.6], [-5254.2, 3608.2], [-5251.8, 3605.2], [-5251, 3601.5], [-5248.8, 3597.8], [-5247.6, 3592.6]].reverse(), { h: 1.6, kind: "mixed" });
  G.face([[-5258, 3619.4], [-5264, 3619.6], [-5270, 3620.6], [-5275.6, 3621.6]], { h: 2.2, kind: "green" });
  G.face([[-5285.4, 3617.6], [-5287, 3613.4], [-5290.2, 3610.4], [-5291.8, 3605.3], [-5291.8, 3600.6], [-5295, 3599.4]], { h: 1.5, kind: "grey" });
  G.face(rev(LANE_W.map(([x, z]) => [x - .75, z + .45])), { h: 2.7, kind: "mixed" });
  G.face([[-5323.8, 3541], [-5325.7, 3546], [-5325.9, 3549.4], [-5324, 3553], [-5320.2, 3556.1], [-5315.4, 3554.1], [-5314, 3552.4], [-5315.9, 3550.6], [-5304.6, 3535.6]], { h: 2.5, kind: "mixed" });
  G.face([[-5303.4, 3535.2], [-5299.6, 3537.9], [-5295.6, 3536.9], ...LOOP.slice(0, 1).map(p => [p[0] - .2, p[1] - .9]), [-5285.1, 3530.2], [-5280.7, 3530.8], [-5276, 3532.6], [-5272.2, 3535.4], [-5269.4, 3538.3], [-5266.5, 3541.7], [-5265, 3546.4], [-5265.2, 3553.5], [-5267, 3558.7], [-5269.6, 3562.8], [-5271, 3565.6], [-5271.3, 3570.4], [-5273.4, 3572]], { h: 2.6, kind: "mixed" });
  G.face([[-5270, 3572.4], [-5268, 3574.8], [-5266.2, 3577.3], [-5262.9, 3580.2], [-5260, 3582.8], [-5258.4, 3585.2], [-5254, 3585.1]], { h: 1.2, kind: "salt" });
  // (the middle of the loop)
  G.face([[-5278.9, 3557.4], [-5276.9, 3555.6], [-5274.8, 3552.2], [-5274.4, 3549], [-5275.5, 3545.2], [-5277.8, 3541.8], [-5281.5, 3539.6], [-5285.4, 3538.7], [-5288, 3539.6], [-5290.1, 3541.4], [-5289.2, 3545.3], [-5301.6, 3559.9], [-5302.5, 3562], [-5302.7, 3565], [-5300.7, 3567], [-5281.4, 3554.2], [-5279.4, 3556.6]], { h: 2.7, kind: "mixed" });
  for (const [x, z, h, w, hue] of [[-5296.6, 3560.6, 5.6, 3.2, "dark"], [-5291.8, 3548.6, 4.8, 2.8, "olive"], [-5284, 3546, 4.6, 2.9, "tea"], [-5280, 3551.4, 4.2, 2.4, "dark"], [-5318.6, 3548, 4.6, 2.8, "tea"], [-5306, 3531.4, 5.4, 3, "dark"], [-5291, 3527.4, 5.6, 3.2, "dark"], [-5270.4, 3531.6, 5, 2.8, "tea"], [-5261.6, 3551, 4.6, 2.6, "tea"], [-5262.8, 3566.4, 5, 2.8, "olive"], [-5309, 3588.6, 4.4, 2.6, "tea"], [-5323.4, 3570.6, 4.8, 2.8, "olive"], [-5244.6, 3592.6, 6.4, 2.8, "dark"], [-5241.4, 3588.4, 5.6, 2.4, "dark"], [-5246.4, 3579.4, 4.2, 1.7, "dark"], [-5172.6, 3706.2, 3.4, 2.4, "fresh"], [-5196.8, 3654.4, 4, 2.2, "fresh"]]) { G.tree(x, z, h, w, { hue, bark: 0x4a423a, trunks: 3, n: small ? 4 : 6, r: .1, from: .3 }); K.plant(x, z, .25); }
  // (behind that, wide low crowns shouldering up against each other, as the wind has them. It's half a hectare and more, so each is one lump and three cut-outs)
  const near = (x, z, r) => Math.min(toLine(PATH, x, z) - 2, toLine(SIDE, x, z) - 2.2, toLine(WALK, x, z) - 1.8, toLine(STAIR, x, z) - 1.4, toLine([...DECK, DECK[0]], x, z) - .5) < r * .9 || inside(DECK, x, z), low = (x, z) => 1.4 + 1.3 * Math.min(1, Math.min(toLine(PATH, x, z), 12) / 8);
  const S = small ? 5.4 : 4.4, KIND = { mixed: ["tea", "olive", "dark", "tea"], salt: ["salt", "olive"] }, canopy = (R, high, kind = "mixed") => { const xs = R.map(p => p[0]), zs = R.map(p => p[1]); let j = 0; for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += S * .87, j++) for (let x = Math.min(...xs) + (j % 2) * S / 2; x < Math.max(...xs); x += S) {
    const X = x + (G.rnd() - .5) * S * .45, Z = z + (G.rnd() - .5) * S * .45, H = high(X, Z), w = S * G.span(.56, .66); if (!inside(R, X, Z) || toLine([...R, R[0]], X, Z) < w * .55 || near(X, Z, w) || G.lumps.some(l => Math.hypot(l[0] - X, l[1] - Z) < (l[2] + w) * .52)) continue;
    G.lump(X, Z, w, H * .42, H * .5, G.tone(kind === "salt" ? "grey" : kind), 5); const a = G.rnd() * 3; for (let i = 0; i < 3; i++) { const t = a + i * 2.094, m = [Math.cos(t), Math.sin(t)]; G.card([X + m[0] * w * .72, Z + m[1] * w * .72], m, w * G.span(1.2, 1.5), H * G.span(.55, .7), H * .32, "clump", HUES[G.pick(KIND[kind])], G.span(.82, 1.04), -w * .3, 0); } } };
  canopy([[-5262, 3621], [-5256, 3619.6], [-5236, 3636.4], [-5206, 3656.6], [-5190, 3672], [-5181, 3692], [-5184, 3699], [-5200, 3690], [-5226, 3668], [-5250, 3644], [-5262, 3630]], low);
  canopy([[-5251.4, 3616.4], [-5250, 3604], [-5247, 3597], [-5240, 3590], [-5224, 3602], [-5206, 3624], [-5190, 3650], [-5176, 3676], [-5172, 3690], [-5180, 3682], [-5192, 3661], [-5216, 3645], [-5242, 3627]], low);
  canopy([[-5336.6, 3554.6], [-5322.6, 3568.6], [-5304, 3591], [-5296.6, 3600.4], [-5293, 3606], [-5292, 3613], [-5300, 3616], [-5318, 3602], [-5338, 3574], [-5346, 3560]], () => 2.6);
  canopy([[-5321, 3538], [-5305.4, 3533.4], [-5296, 3535], [-5284, 3528], [-5272, 3533], [-5263.6, 3546], [-5264, 3557], [-5268.6, 3566], [-5268, 3572.6], [-5256.4, 3583], [-5247, 3576], [-5249, 3552], [-5262, 3528], [-5284, 3519], [-5304, 3522]], (x, z) => x > -5270 && z > 3568 ? 1.3 : 2.6);
  canopy([[-5249, 3574], [-5241.5, 3569], [-5240, 3542], [-5236.6, 3521], [-5233, 3509], [-5246, 3508], [-5260, 3526], [-5250, 3552]], () => 2.2); canopy([[-5236.6, 3578], [-5235, 3552], [-5231, 3522], [-5226, 3508], [-5221.5, 3510], [-5220.5, 3546], [-5217, 3576], [-5221, 3594], [-5238, 3588]], () => 1.9);
  // (tussocks and bracken along the edges)
  for (let i = 0; i < (small ? 24 : 46); i++) { const k = i * 7 % (n - 4) + 2, s = i % 2 ? 1 : -1, Q = line(PATH[k], PATH[k + 1] || PATH[k]); if (!(Q.L > .1)) continue; const p = Q.at(Q.L * (i * .37 % 1), s * (1.65 + (i * .29 % 1) * .3)); K.tussock(p[0], p[1], .3, .5, i % 3 ? [0x7d8a4c, 0x93945a] : [0x6f9440, 0x5f8a3c], small ? 6 : 10); }
  for (const [x, z] of [[-5269, 3574], [-5267.4, 3575.8], [-5265, 3578.6], [-5262.4, 3580.4], [-5261, 3582], [-5259.6, 3584], [-5257, 3585], [-5255, 3584.8], [-5247.6, 3590.8], [-5247.2, 3594]]) K.tussock(x, z, .5, .8, [0xa8a06a, 0x8f8a55, 0xb7ad78], small ? 9 : 16);
  // (round the top of the stairs, where the lawn stops: low bush on the right, as the aerial has it, and low enough to see the sea over; tussocks on the left)
  { const L = scrub(K, { seed: 21 });
    for (const [x, z, r, h, hue] of [[-5247.7, 3590, .6, .6, "salt"], [-5246.9, 3591.3, .75, .8, "olive"], [-5247.1, 3592.7, .8, 1, "salt"], [-5246.2, 3587.7, .75, .75, "salt"], [-5244.8, 3585.7, .8, .8, "olive"], [-5242.6, 3584.2, .9, .95, "tea"], [-5240.4, 3581.6, .9, 1, "olive"]]) L.alone(x, z, r, h, hue);
    for (const [x, z] of [[-5254, 3585.5], [-5253, 3585.2], [-5251.7, 3584.7], [-5250.6, 3583.6], [-5249.3, 3582.5], [-5247.8, 3580.6], [-5247.2, 3586], [-5248, 3587.1], [-5248.6, 3589]]) K.tussock(x, z, .35, .5, [0xa8a06a, 0x8f8a55, 0x8b8f56], small ? 7 : 12); }
}
