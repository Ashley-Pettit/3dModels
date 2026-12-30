// The beach past the wire fence by the surf club's picnic tables, Inverloch: the scrub along the top of the old bank, what's on the sand, the two signs on the fence and the yellow marker by the rescue trailer.
// From the photos Rod took there on 26 December 2026 (they aren't in here) and the state's aerial photo. The town had a green hill with trees all over it between the tables and the sea; the sea took that
// before the beach was rebuilt. The land itself, and where the scrub stops, are tools/inverloch/surf_club_shore.py's (its EDGE is this one), and the rows of young grass are inverloch-surf-beach.mjs's.
//
// Where each stick, creeper and star picket is, and the bank past the first 30 m, are by eye. Not here: the council's and the state's badges, the QR code, and the small print.
import { inside, line, four } from "./inverloch-kit.mjs?v=15";
import { scrub, HUES } from "./inverloch-scrub.mjs?v=4";

// the scrub's edge along the top of the bank, going east
export const EDGE = [[-2410, 1043], [-2398, 1043], [-2391, 1040.5], [-2386, 1037.5], [-2381, 1034], [-2375, 1032], [-2365, 1030.5], [-2355, 1029.5], [-2345, 1028.5], [-2335, 1027.5], [-2325, 1026.5], [-2315, 1026], [-2300, 1026], [-2285, 1027.5], [-2270, 1030], [-2255, 1034], [-2240, 1038], [-2230, 1040], [-2200, 1041], [-2180, 1041.5], [-2150, 1041], [-2130, 1041.5], [-2110, 1043.5]];
export const edge = x => { let i = 0; while (i < EDGE.length - 2 && x > EDGE[i + 1][0]) i++; const [a, b] = EDGE[i], [c, d] = EDGE[i + 1]; return b + (d - b) * (x - a) / (c - a); };
// the bush you see from the tables, and by the rescue trailer: the line it stands along, with it on your left as you walk it
export const BUSH = [[-2380.6, 1030.6], [-2375, 1030.4], [-2365, 1029], [-2355, 1028], [-2345, 1027], [-2335, 1026], [-2325, 1025], [-2315, 1024.6], [-2300, 1024.6], [-2287, 1025.8]], CORNER = [[-2519.6, 1050], [-2514.2, 1047.9], [-2508, 1047.2], [-2502.4, 1048.6]];
export const MARKER = [-2504.4, 1056.4], PICKETS = [-2404, -2316, 1088.6];   // (the pickets: from, to, and how far out)
const back = (pts, d) => [...pts, ...pts.slice().reverse().map(([x, z]) => [x, z - d])], latLon = ring => ring.map(([x, z]) => [-38.637 - z / 111008.5, 145.73 + x / 87072]);
export const gone = () => false, noPeople = (x, z) => [back(BUSH, 4), back(CORNER, 5)].some(r => inside(r, x, z));
// the model's own trees: off the sand, a length at a time (each of them convex), and out of the bush by the tables
export const clearings = [...EDGE.slice(0, -1).map(([x, z], i) => { const [a, b] = EDGE[i + 1], out = q => q < -2386 ? 1066 : q > -2130 ? 1076 : 1084, k = q => q > -2384 && q < -2284 ? 6.5 : .5; return [[Math.max(x, -2407), z - k(x + .1)], [a, b - k(a - .1)], [a, out(a)], [Math.max(x, -2407), out(x)]]; }), ...CORNER.slice(1).map((p, i) => [CORNER[i], p, [p[0], p[1] - 9], [CORNER[i][0], CORNER[i][1] - 9]])].map(r => ({ latLon: latLon(r) }));

export const art = {
  keepout: [.36, .56, 70, (g, w, h, { box, text }) => { box("#e7e8e4", 0, 0, w, h); box("#3f7f9d", 0, 0, w, h * .08); text("REVEGETATION", w / 2, h * .26, h * .12, w * .9, "#2a2d2e", { weight: 700 }); text("AREA", w / 2, h * .4, h * .12, w * .5, "#2a2d2e", { weight: 700 }); text("PLEASE", w / 2, h * .62, h * .16, w * .8, "#2a2d2e", { weight: 900 }); text("KEEP OUT", w / 2, h * .82, h * .16, w * .9, "#2a2d2e", { weight: 900 }); }, false, 1],
  caution: [.4, .56, 70, (g, w, h, { box, text }) => { box("#ecece8", 0, 0, w, h); text("Caution", w * .34, h * .14, h * .13, w * .6, "#c9502e", { weight: 700 }); for (const x of [.3, .7]) { g.fillStyle = "#e5b43a"; g.beginPath(); for (const [i, [a, b]] of [[0, -1], [1, 0], [0, 1], [-1, 0]].entries()) g[i ? "lineTo" : "moveTo"](w * (x + a * .17), h * (.42 + b * .13)); g.fill(); box("#2b2a26", w * (x - .05), h * .39, w * .1, h * .06); } for (let i = 0; i < 4; i++) box("#8d8f8c", w * .1, h * (.64 + i * .08), w * [.78, .7, .8, .5][i], h * .03); }, false, 1],
};

export function build(K) {
  const { ground, small, solid, rgb } = K, S = scrub(K, { seed: 31 }), { rnd, span, pick } = S, up = (p, h) => [p[0], ground(p[0], p[1]) + h, p[1]], WOOD = 0x8d8272, IRON = 0x5b4236, hold = pts => { for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]); K.wallIn(four(Q, 0, Q.L, -.8, -.4)); } };
  // ---- the bush: along the top of the bank as far as you can tell one plant from another from the tables, and the corner by the trailer that was lawn
  K.lay("bark", back(BUSH, 5.5)); S.face(BUSH, { h: 2.5, step: small ? 1.6 : 1.45, ends: [.3, 1.5] }); hold(BUSH);
  K.lay("bark", [...CORNER, [-2502.4, 1040.4], [-2519.6, 1042.6]]); S.face(CORNER, { h: 2.3, kind: "green", ends: [.4, .3] }); hold(CORNER);
  for (const [x, z, r, h] of [[-2516.6, 1045.2, 1.9, 2.8], [-2512.2, 1043.8, 2, 3.1], [-2507.4, 1043.4, 1.9, 2.9], [-2503.8, 1044.6, 1.6, 2.6]]) { S.lump(x, z, r * .8, h * .48, h * .36, 0x42502f); S.front(x, z, r, h * .3, h, 1.57); S.crest(x, z, r, h * .66); }
  // the tea-trees behind the rail with the banner on it: bare dark trunks, with what leaves they have left up top
  const T = { bark: 0x3f372f, hue: "sea", from: .5 }; HUES.sea ??= [.31, .37, .25]; for (const [x, z, h, w, trunks] of [[-2377.6, 1026.4, 6.4, 2.9, 3], [-2372.8, 1027.6, 5.6, 2.5, 2], [-2366.6, 1025.8, 6, 2.8, 3]]) { S.tree(x, z, h, w, { ...T, trunks, n: small ? 4 : 6 }); K.plant(x, z, .25); }
  // dead ones on the edge, and sticks lying where the bank went
  const stick = (x, z, a, l, h, r = .035, hex = WOOD) => { const c = Math.cos(a), s = Math.sin(a), P = (d, y, e = 0) => [x + c * d - s * e, ground(x + c * d, z + s * d) + y, z + s * d + c * e], k = P(l * .5, h * .55 + .05); K.limb(P(0, -.06), k, r, r * .7, hex, 1); K.limb(k, P(l, h), r * .7, r * .3, hex, .93); if (!small || l > 1.6) K.limb(k, P(l * .82, h + l * .16, l * .22), r * .5, r * .2, hex, .9); };
  for (const [x, z, a, l, h] of [[-2369.4, 1031.6, .4, 2.6, 1.5], [-2362, 1031, 2.5, 2.2, 1.2], [-2352.6, 1029.8, .9, 2.4, 1.6], [-2341.4, 1029.2, 2.8, 2, .9]]) stick(x, z, a, l, h, .06);
  // ---- on the sand past the fence: brush laid flat to hold it, creepers, and dry tufts
  for (let i = 0; i < (small ? 12 : 24); i++) { const x = span(-2386, -2362), z = Math.max(edge(x) + 5, 1042) + rnd() * 15; stick(x, z, rnd() * 6.28, span(.7, 1.9), span(.05, .22), .022); }
  for (const [x, z, r, h] of [[-2383.4, 1041.2, .8, .22], [-2380.6, 1040.2, .7, .2], [-2378.8, 1043.4, .9, .24], [-2384.6, 1045.6, .7, .2], [-2375, 1041.8, .8, .22], [-2389.8, 1045.2, .9, .26], [-2387.2, 1049, .7, .2], [-2371.6, 1046.4, .8, .22], [-2368, 1036.4, 1.1, .4], [-2358, 1035, 1, .36], [-2347, 1034.4, 1.1, .4]].slice(0, small ? 7 : 11)) for (let i = 0; i < (small ? 1 : 2); i++) { const a = rnd() * 6.28, q = r * (i ? .62 : .85), X = x + (i ? Math.cos(a) * r * .9 : 0), Z = z + (i ? Math.sin(a) * r * .9 : 0); K.leaves(X, ground(X, Z) + h * .1, Z, q, h, pick([0x5f7d38, 0x6d8a3f, 0x587035]), { rough: .3, n: 7 }); }
  for (let i = 0; i < (small ? 14 : 30); i++) { const x = span(-2390, -2356), z = Math.max(edge(x) + 4, 1041.6) + rnd() * 17; K.tussock(x, z, span(.12, .22), span(.22, .42), [0xc9b87c, 0xb3a566, 0x8f9455], small ? 4 : 6); }
  // ---- star pickets along the seaward side of the new grass, with orange flags on a line between them
  { const [x0, x1, z] = PICKETS, n = Math.round((x1 - x0) / 11), at = i => { const x = x0 + (x1 - x0) * i / n; return [x, z + 3.4 * Math.max(0, 1 - Math.abs(x + 2366) / 26) - .6 * Math.max(0, (x + 2350) / 34)]; };
    for (let i = 0; i <= n; i++) { const p = at(i); K.beam(up(p, -.3), up(p, 1.3), .02, IRON); if (i === n) break; const q = at(i + 1), Q = line(p, q), y = t => { const m = Q.at(Q.L * t); return [m[0], ground(...p) * (1 - t) + ground(...q) * t + .95 - Math.sin(t * Math.PI) * .3, m[1]]; }, k = small ? 3 : 5; for (let j = 0; j < k; j++) { K.beam(y(j / k), y((j + 1) / k), .005, 0xd9a48f); const m = y((j + .5) / k), s = span(-.08, .08); K.tri(solid, [m[0] - .13, m[1] - .02, m[2]], [m[0] + .13, m[1] - .02, m[2]], [m[0], m[1] - .3, m[2] + s], rgb(j % 2 ? 0xe9633f : 0xf07a52)); } } }
  // (and a few in among the young plants)
  for (const [x, z] of [[-2380, 1052], [-2366, 1049], [-2350, 1050], [-2334, 1049], [-2392, 1056]]) K.beam(up([x, z], -.3), up([x, z], 1.25), .02, IRON);
  // ---- the signs on the club's fence (inverloch-surf-club.mjs), and the yellow marker: a triangle on a post, with its number for the ambulance
  { const F = K.on([-2384.5, 1036.62], [-2384.86, 1036.92], ground(-2384.7, 1036.8)); K.pic("surfShore.keepout", F.X(0, .04, .52), F.X(.36, .04, .52), F.X(.36, .04, 1.08), F.X(0, .04, 1.08)); F.box(0, .36, .02, .035, .52, 1.08, 0xb9bbb7); }
  { const F = K.on([-2388.62, 1040.8], [-2389.02, 1040.83], ground(-2388.9, 1040.9)); K.pic("surfShore.caution", F.X(0, .03, .62), F.X(.4, .03, .62), F.X(.4, .03, 1.18), F.X(0, .03, 1.18)); F.box(0, .4, .005, .026, .62, 1.18, 0xb9bbb7); }
  { const [x, z] = MARKER, g = ground(x, z), a = [x + .24, z - .16], b = [x - .24, z + .16]; K.box([x, z], [1, 0], .09, 1.96, .09, g - .3, 0x7b6d5b); K.post(x, z, .1); for (const [p, q] of [[a, b], [b, a]]) { const F = K.on(p, q, g), h0 = 1.67, W = F.L, ink = rgb(0x2a2620), Y = rgb(0xe7b32c), P = (u, h, o = .008) => F.X(u, o, h); K.tri(solid, P(-.04, h0), P(W + .04, h0), P(W / 2, h0 + .58), Y);
    // (35, in straight strokes)
    const bar = (u0, u1, y0, y1) => K.quad(solid, P(W * u0, h0 + y0, .02), P(W * u1, h0 + y0, .02), P(W * u1, h0 + y1, .02), P(W * u0, h0 + y1, .02), ink); for (const y of [.09, .175, .26]) { bar(.3, .46, y, y + .03); bar(.54, .7, y, y + .03); } bar(.42, .46, .12, .26); bar(.54, .58, .205, .26); bar(.66, .7, .12, .175); } }
}
