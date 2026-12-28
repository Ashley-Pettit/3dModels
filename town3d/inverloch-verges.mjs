// Bush and trees beside places that were here before them, each from Rod's photos (none of them in here): the tea-tree behind the boating safety signs at the jetty (26 December 2026), and the wattle behind
// L.A. Auto Service's sign (the same day). Both had the town's plain made-up trees, with a branch across the front of the signs.
//
// The edge of the jetty's bush is off the state's aerial photo; how high it is, and where the wattle's outside leaves come to, are by eye. The signs are inverloch-jetty.mjs's and inverloch-post-office.mjs's.
import { inside, line } from "./inverloch-kit.mjs?v=12";
import { scrub } from "./inverloch-scrub.mjs?v=1";
import { at as estate } from "./inverloch-la-auto.mjs?v=1";

// ---- the jetty's: behind the boards, round the end of it, and along the top of the rocks to the next gap in them. Walked with the bush on your left
export const JETTY = [[338.7, -189.8], [339, -186], [340, -181.6], [341.4, -178.9], [342.9, -176.2], [343.9, -173.2], [345, -170.9], [346.9, -171.6], [347.6, -175.4], [349.2, -178.8], [352.6, -180.7], [358.5, -181.1], [364.5, -181.5], [370.5, -183.1], [377.5, -185], [384.5, -186.5], [390, -188.7], [391.2, -191.9], [389.8, -195], [383.5, -195.2], [375.5, -194.1], [367, -193.1], [357.5, -192], [348.5, -191.4], [341.4, -191.6]];
// ---- L.A. Auto's, in the industrial estate's measure (u east, v south): the wattle's foot, the bushes round it [u, v, how far across from the middle, how high, colour], and the dry grass and litter under them
export const WATTLE = [46.9, 389.9, 6.3, 3.7], ROUND = [[44.5, 391.3, 1.15, 2.3, "fresh"], [46.2, 392.3, 1.25, 2.1, "leaf"], [48.4, 392.6, 1.4, 2.6, "fresh"], [44.6, 388.9, 1.3, 2.9, "tea"], [49.1, 389.8, 1.25, 2.9, "tea"], [47.4, 387.9, 1.2, 2.5, "fresh"]];
export const DRY = [[43.3, 387.05], [49.9, 387.05], [49.9, 399.6], [42.25, 399.6], [42.3, 393]].map(p => estate(...p)), LITTER = [[44, 387.5], [47, 387.15], [49.6, 388.2], [49.75, 392], [48, 393.7], [45.4, 393.1], [43.7, 391.2]].map(p => estate(...p));

const grown = (R, k) => { const c = R.reduce((s, p) => [s[0] + p[0] / R.length, s[1] + p[1] / R.length], [0, 0]); return R.map(p => [p[0] + (p[0] - c[0]) * k, p[1] + (p[1] - c[1]) * k]); };
export const gone = () => false, clearings = [];
export const noPeople = (x, z) => x > 337 && x < 393 && z > -197 && z < -169 ? inside(JETTY, x, z) : inside(DRY, x, z);
export const art = {};

export function build(K) {
  const { small } = K, wall = R => R.forEach((a, i) => { const Q = line(a, R[(i + 1) % R.length]); K.wallIn([Q.at(0, -.6), Q.at(Q.L, -.6), Q.at(Q.L, -.3), Q.at(0, -.3)]); });
  // ==== the jetty's: grey-green tea-tree with bare twigs along its top, about five metres high by the trailer and down to two where it ends
  { const G = scrub(K, { seed: 33 }), high = (x, z) => 4.1 + .6 * Math.sin(x * .31 + z * .17) + (x < 349 ? .5 : 0) - Math.max(0, z + 178) * .3;
    K.lay(0x4d4334, grown(JETTY, -.02));  // (dark litter: you only see it between the crowns, from above)
    G.face(JETTY.slice(0, 4), { h: 5, ends: [.9, .2] }); G.face(JETTY.slice(3, 6), { h: 3.8, ends: [.2, .3] }); G.face(JETTY.slice(5, 10), { h: 2.7, ends: [.3, .4] }); G.face(JETTY.slice(9, 17), { h: 3.9, step: 1.8, ends: [.4, .9] }); G.face([...JETTY.slice(16), JETTY[0]], { h: 4.2, step: 1.8, ends: [.9, .9] }); G.fill(JETTY, high); wall(JETTY); }

  // ==== the wattle: leaves nearly to the ground all round, over dry grass and what it's dropped
  { const G = scrub(K, { seed: 7 }), [u, v, h, w] = WATTLE, [x, z] = estate(u, v); K.lay("dry", DRY, .075); K.lay("bark", LITTER, .075); G.tree(x, z, h, w, { hue: "fresh", trunks: 3, from: .3, r: .13 }); K.post(x, z, .35);
    for (const [a, b, r, t, hue] of ROUND) { const p = estate(a, b); G.alone(p[0], p[1], r, t, hue); K.wallIn([[-.6, 0], [0, -.6], [.6, 0], [0, .6]].map(([e, f]) => [p[0] + e * r, p[1] + f * r])); } }
}
