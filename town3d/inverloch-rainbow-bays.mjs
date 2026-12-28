// Ramsey Boulevard beside Rainbow Park: the footpath that runs right along the kerb of the parking bays, and the trees past the last of them. From three of Rod's photos of 27 December 2026 (none of them in here)
// and the state's aerial photo, which has every line. It was grass here from the road to a narrower path, 2 to 4 m further from the road than the real one.
//
// The bays, their lines, the kerb and the cars are inverloch-lots.mjs's ("Rainbow Park bays"). The coloured fence, and the path past the shed, are inverloch-bbq-shed.mjs's. The model's own power pole stood in the
// middle of the bays, and went with the grass there: the one past the last of them, where it is in the photo, takes its line on, with the cable that goes up the street from it.
//
// In this town a street's asphalt lies about 11 cm higher over the land than a path does. So this one falls from the kerb to the grass, 15 cm in its 2.9 m, and you can't see that it does.
// Guesses: which tree stands where in the clump, and how high each is but the gum; how far the bare earth goes round the posts where the path stops; and where the cable goes at its far end (to the town's next pole here).
import { clear, line } from "./inverloch-kit.mjs?v=12";
import { scrub } from "./inverloch-scrub.mjs?v=1";
import { trees } from "./inverloch-trees.mjs?v=1";

// ---- the road's own measure: metres along it from the corner of Scarborough Street, and out from its middle towards the park (tools/inverloch/lots.py has the same)
export const at = (s, o) => [-132.9 - .5837 * s + .812 * o, -222.1 + .812 * s + .5837 * o];
export const from = (x, z) => [-.5837 * (x + 132.9) + .812 * (z + 222.1), .812 * (x + 132.9) + .5837 * (z + 222.1)];
// the path: along the back of the kerb from s to s, and out to the grass. NORTH is where it comes down to the shed's (which stops at its far side), SOUTH where it comes down to its own end, by the two posts
export const EDGE = 10.84, FAR = 13.75, ALONG = [.1, 41.3], HIGH = .165, NORTH = [at(.1, EDGE), at(.1, FAR), at(-3.6, 10.1)], SOUTH = [at(41.3, EDGE), at(43.4, 12.1), at(41.3, FAR)], TAIL = [at(41.3, FAR), at(43.4, 12.1), at(43.4, FAR)];
export const PATH = [...ALONG.map(s => at(s, EDGE)), ...[...ALONG].reverse().map(s => at(s, FAR))], MIDDLE = [at(.1, 12.3), at(41, 12.5), at(42.4, 13.4)];
// two timber posts where the fence stops, and the clump: [s, o, how high, how wide a bunch of its leaves is]. The gum's the last
export const POSTS = [at(43.9, 14.4), at(43.2, 15.9)], POLE = at(46, 8.6), NEXT = [[-109.87, -242.24], [-173.87, -156.79]], CLUMP = [[43.6, 7.4, 5.6, 1.1], [44.6, 10.6, 6.2, 1.2], [47.2, 12.2, 5.4, 1.05], [48.3, 7.2, 6.6, 1.25], [50.8, 11.2, 6, 1.15]], GUM = [51.8, 8.8, 18.5], BUSHES = [[42.9, 9.2, 1.05, 1.5, "tea"], [45.8, 7.9, 1.3, 1.9, "dark"], [47.4, 9.9, 1.4, 1.8, "tea"], [50, 8.6, 1.3, 1.7, "olive"], [52.4, 11.3, 1.2, 1.6, "tea"]];

const latLon = ([x, z]) => [-38.637 - z / 111008.5, 145.73 + x / 87072];
// (what's left of the map's path between the end of the fence and the trees. The town's people still cross the grass there)
export const clearings = clear([at(37, 14.4), at(45.4, 14.4), at(45.4, 17.4), at(37, 17.4)]).map(c => ({ ...c, roads: true }));
export const gone = () => false;
export const noPeople = (x, z) => { const [s, o] = from(x, z); return s > (o < 11.9 ? 41.8 : 44.2) && s < 55 && o > 5 && o < 14.4 || [...POSTS, POLE].some(p => Math.hypot(x - p[0], z - p[1]) < .6); };
export const art = {};

export function build(K) {
  const { ground, small, solid, quad, rgb } = K, G = scrub(K, { seed: 12 }), { open } = trees(K, G), { span } = G;
  // ==== the path. `up`: how high it is over the land at a spot
  const up = (x, z) => { const [s, o] = from(x, z), t = Math.min(1, Math.max(0, (FAR - o) / (FAR - EDGE))); if (s < ALONG[0]) { const [a, b, c] = NORTH, d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]), k = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (z - c[1])) / d; return .045 + (HIGH - .01) * Math.max(0, k); }
    if (s > ALONG[1]) { const [a, b, c] = SOUTH, d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]), k = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (z - c[1])) / d; return .045 + (HIGH - .01) * Math.max(0, k); } return .045 + (HIGH - .01) * t; };
  { const n = small ? 8 : 14, S = i => ALONG[0] + (ALONG[1] - ALONG[0]) * i / n; for (let i = 0; i < n; i++) K.bank("concrete", at(S(i), EDGE), at(S(i + 1), EDGE), 0, HIGH, [at(S(i + 1), FAR), at(S(i), FAR)]); }
  for (const [a, b, c] of [NORTH, SOUTH]) K.bank("concrete", a, [a[0] + .001, a[1] + .001], 0, HIGH, [b, c]);
  K.lay("dry", Array.from({ length: 11 }, (_, i) => { const q = i / 11 * 6.2832; return at(44.6 + Math.cos(q) * 2.5 * span(.85, 1.12), 14.6 + Math.sin(q) * 2.2 * span(.85, 1.12)); }), .004); K.lay("concrete", TAIL, .01);
  for (const R of [PATH, NORTH, SOUTH]) K.floor(R, (x, z) => ground(x, z) + up(x, z));
  // (a joint across it every 2.4 m)
  for (let s = 1.6; s < 41; s += 2.4) { const P = (o, e) => { const [x, z] = at(s + e, o); return [x, ground(x, z) + up(x, z) + .012, z]; }, m = small ? [EDGE + .02, FAR - .02] : [EDGE + .02, 12.3, FAR - .02]; for (let i = 0; i + 1 < m.length; i++) quad(solid, P(m[i], -.014), P(m[i + 1], -.014), P(m[i + 1], .014), P(m[i], .014), rgb(0x8e897d)); }

  // ==== the pole: bare timber, with a dark cable up the street from its top, and the three wires the town's line has on down the hill
  { const [x, z] = POLE, y = ground(x, z) + 8.7, wire = (p, q, w) => { const n = small ? 4 : 7, L = Math.hypot(q[0] - p[0], q[2] - p[2]), sag = L * L * .0003, P = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 4 * sag * t * (1 - t), p[2] + (q[2] - p[2]) * t]; for (let k = 0; k < n; k++) { const a = P(k / n), b = P((k + 1) / n); quad(solid, a, b, [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]], rgb(0x2a2c2e)); } };
    K.limb([x, y - 9, z], [x, y, z], .17, .13, 0x8d877c); K.post(x, z, .22); const [up, on] = NEXT, Q = line(POLE, on), n = [Q.n[0], Q.n[1]], far = ground(...on) + 8.72; K.box([x + Q.u[0] * .17, z + Q.u[1] * .17], n, 2.2, .12, .1, y - .32, 0x5d5348);
    wire([x, y - .5, z], [up[0], ground(...up) + 8.5, up[1]], .05); for (const o of [-.95, 0, .95]) wire([x + Q.u[0] * .17 + n[0] * o, y - .2, z + Q.u[1] * .17 + n[1] * o], [on[0] + n[0] * o, far, on[1] + n[1] * o], .03); }

  // ==== the posts, and the clump: tea-trees over bushes, with the gum standing up through them
  POSTS.forEach(([x, z], i) => { const g = ground(x, z); K.limb([x, g - .25, z], [x + .02, g + .98, z], .08, .076, [0x8d8372, 0x9a9180][i]); K.limb([x + .02, g + .98, z], [x + .02, g + 1.02, z], .076, .004, 0xd9d5c8); K.post(x, z, .11); });
  K.lay("bark", [[42, 8.6], [43.2, 6.1], [47, 5.6], [51, 5.9], [54.4, 7.6], [55, 10.6], [52.6, 13.2], [48.6, 14.2], [45.6, 13], [42.8, 10.6]].map(([s, o]) => at(s + span(-.3, .3), o + span(-.3, .3))));
  for (const [s, o, h, head] of CLUMP) { const a = span(0, 6.28); open(at(s, o), h, { stems: [[a, .22], [a + 2.2, .3], [a + 4.1, .26]], r: .1, bark: 0x6a4f42, hue: "dark", head, arms: small ? 2 : 3, low: .5 }); }
  { const a = 2.2; open(at(GUM[0], GUM[1]), GUM[2], { stems: [[a, .1], [a + 2.6, .2], [a + 4.4, .16]], r: .3, bark: 0xa59a8b, hue: "fresh", head: 2.7, arms: small ? 3 : 4, low: .58 }); }
  for (const [s, o, r, h, hue] of BUSHES) { const p = at(s, o); G.alone(p[0], p[1], r, h, hue); }
}
