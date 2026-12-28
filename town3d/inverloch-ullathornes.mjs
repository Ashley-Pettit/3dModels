// The roundabout on Ullathornes Road and Headland Way, off the eight photos Rod took there on 28 December 2026 (they aren't in here): the brick one in the middle with its garden, its two boards of white
// arrows and the street's name on a pole; the concrete islands you wait on, and the long ones down the middle of Headland Way; the paint; the signs, the two lights and the row of timber bollards; and
// across the road from Headland Way the bush, with the gravel drive through it that has number 44's letterbox, and she-oaks by the start of the track. The town had a ring of garden half as big again, a grey
// wedge in each street and nine made-up houses where the bush is.
//
// Where things are: the islands, the lines and the kerbs are off the state's aerial photo, to about a quarter of a metre, and the streets and the kerbs' own plan were moved to suit (tools/inverloch/ullathornes.py,
// kerbs.py). The bollards, the lights and the signs are where the lines of sight from two photos or more cross, set behind the town's own kerb. Which bush stands where is a guess, and so are its heights.
// Left out: the phone numbers and small print on things, and everybody's cars.
//
// The town's own places: metres, x to the east and z to the south.
import { inside, line, four, clear, paint } from "./inverloch-kit.mjs?v=13";
import { outline, inset } from "./inverloch-junction.mjs?v=3";
import { scrub, beside } from "./inverloch-scrub.mjs?v=2";

export const MID = [-1874, -570.4], RIM = 4.45, APRON = 4.1, KERB = 2.42, BED = 2.12;
export const ownIslands = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < 3;      // (the model and the page draw nothing of their own on this ring)
// the asphalt between the lanes, 30 cm in under their edges, and how high the streets are over the land there: [height, ring]
export const GAPS = [
  [.245, [[-1875.95, -558.3], [-1875.27, -552.13], [-1874.92, -552.08], [-1874.08, -554], [-1872.43, -560.91], [-1874, -560.8], [-1875.77, -560.96]]],
  [.245, [[-1870.78, -587.86], [-1874.48, -580.09], [-1874.42, -579.99], [-1873.37, -579.98], [-1872.12, -579.82], [-1870.91, -579.5], [-1870.02, -579.16], [-1869.95, -580.02], [-1870.05, -584.94], [-1870.45, -587.81]]],
  [.225, [[-1890.1, -570.88], [-1883.58, -569.7], [-1883.58, -571.03], [-1883.31, -572.73], [-1884.55, -573.39], [-1888.18, -573.66], [-1890.1, -573.89]]],
  [.205, [[-1889, -570.68], [-1889, -573.76], [-1894.24, -574.37], [-1933.92, -579.5], [-1945.18, -580.76], [-1950.73, -580.56], [-1953.06, -580.08], [-1953.07, -579.67], [-1951.13, -579.24], [-1933.42, -576.67], [-1893.71, -571.53]]],
];
// the islands: the kerb's foot, [x, z, how round the corner is]; how high the streets are beside it; how far in its top is; the look of it (N, S: dark and old; W: paler); and where its kerb is yellow
const bar = ([x0, z0], [x1, z1], w, r0, r1) => { const Q = line([x0, z0], [x1, z1]), P = (u, o, r) => [...Q.at(u, o), r]; return [P(0, w / 2, r0), P(0, -w / 2, r0), P(Q.L, -w / 2, r1), P(Q.L, w / 2, r1)]; };
export const ISLANDS = [
  { name: "south", ring: [[-1875.62, -560.55, .3], [-1873.42, -559.9, .4], [-1874, -556.15, .3], [-1875.38, -556.35, .3]], up: .26, dark: 1, yellow: (x, z) => x < -1875.3 },
  { name: "south tip", ring: [[-1875.36, -554.2, .14], [-1874.52, -554.1, .16], [-1874.9, -551.95, .16], [-1875.32, -551.95, .16]], up: .26, roll: .15, dark: 1, yellow: (x, z) => x < -1875.2 || z > -552.1 },
  { name: "north", ring: [[-1873.3, -580.35, .4], [-1870.8, -579.9, .3], [-1870.42, -586.6, .4], [-1871.38, -586.9, .4]], up: .26, dark: 1, yellow: (x, z) => x > -1870.95 || z < -586.45 },
  { name: "west", ring: [[-1890.2, -573.3, .35], [-1884.3, -573, .35], [-1884.25, -570.7, .35], [-1890.2, -571.88, .35]], up: .24 },
  { name: "headland 1", ring: bar([-1910.25, -575.1], [-1892.25, -572.86], 1.3, .62, .4), up: .22, yellow: (x) => x < -1909.8 },
  { name: "headland 2", ring: bar([-1943.94, -579.45], [-1917.1, -576.1], 1.3, .62, .62), up: .22, yellow: (x) => x < -1943.45 || x > -1917.6 },
  { name: "headland 3", ring: bar([-1952.6, -580.17], [-1945.5, -579.75], 1.3, .62, .62), up: .22, yellow: (x) => x < -1952.1 || x > -1946 },
];
// ---- the paint: [points, how wide]. In the south the line on the way in has worn through where people cross, and there's none beside the big island on the way out
export const PAINT = [
  [[[-1875.9, -557.4], [-1876.1, -561.75], [-1872.72, -561.67], [-1872.93, -560.75]], .13], [[[-1875.86, -556.9], [-1875.82, -556.1]], .13], [[[-1875.8, -555.55], [-1875.79, -555.2]], .13], [[[-1875.74, -554.4], [-1875.6, -549.6], [-1875.52, -546.6]], .13], [[[-1874.33, -552.6], [-1875.52, -546.6], [-1876, -541.75]], .13],
  [[[-1869.17, -596.05], [-1870.45, -590.1], [-1871.6, -586.8], [-1874.03, -579.35], [-1870.2, -578.45], [-1870.05, -581], [-1870.02, -586.8], [-1869.9, -590.7], [-1869.17, -596.05]], .13],
  [[[-1883.9, -573.35], [-1882.6, -573.05], [-1883, -569.72], [-1886.1, -570.72]], .13],
  ...[[-1953, -580.6, -.4], [-1955.25, -579.7, -.5], [-1957.4, -578.3, -.62], [-1959.5, -576.75, -.7], [-1953.2, -578.8, -.4], [-1955.9, -577.6, -.45], [-1958.6, -575.8, -.65]].map(([x, z, a]) => [[[x - Math.cos(a) * .42, z - Math.sin(a) * .42], [x + Math.cos(a) * .42, z + Math.sin(a) * .42]], .15]),
];
// (and what's left of the stripes across the tips)
export const STRIPES = [[[-1870.72, -588.45], [-1870.22, -588.8]], [[-1875.42, -550.65], [-1874.92, -551]], [[-1875.4, -549.15], [-1875.2, -549.3]]];
// the give way bars: the middle of each, and the way the row runs. (The first two have six in life: the town's kerbs come about a metre further out on those corners)
export const BARS = [
  { way: [-.957, -.289], at: [[-1876.45, -561.76], [-1877.6, -562.1], [-1878.72, -562.45], [-1879.85, -562.8], [-1880.98, -563.13]] },
  { way: [.38, -.925], at: [[-1882.55, -573.45], [-1882.2, -574.47], [-1881.83, -575.52], [-1881.44, -576.56], [-1881.05, -577.6]] },
  { way: [.86, .51], at: [[-1870, -578.38], [-1869.1, -577.85], [-1868.1, -577.25], [-1867.1, -576.63], [-1866.12, -576.02]] },
];
export const STUDS = [[-1872.45, -561.15], [-1874.3, -579.55], [-1869.55, -588.2], [-1869.5, -591.4], [-1870.9, -592.2], [-1883.15, -569.3], ...Array.from({ length: 8 }, (_, i) => { const a = .5 + i * .785; return [MID[0] + Math.sin(a) * 4.68, MID[1] + Math.cos(a) * 4.68]; })];
// ---- the bollards, from the light on the bush side round to the one by the track, and the one across the track from it. The lights: their foot, and the way their arm goes over the road
export const BOLLARDS = [[-1864.74, -581.8], [-1864.7, -580.23], [-1864.75, -578.66], [-1864.73, -577.08], [-1864.32, -575.57], [-1863.7, -574.12], [-1863.27, -572.61], [-1863.06, -571.05], [-1863.09, -569.47], [-1863.33, -567.92], [-1863.8, -566.42], [-1864.47, -565], [-1865.35, -563.69], [-1866.23, -562.39], [-1866.79, -560.92], [-1867.31, -559.43], [-1867.72, -557.91], [-1868.09, -556.38]], LONE = [-1865.3, -552.55];
export const LIGHTS = [[-1864.77, -583.35, -.95, -.31], [-1868.24, -555.77, -.93, -.36]];
// the signs: foot, the way it faces, which
export const SIGNS = [[-1888.8, -579.6, [-.99, -.13], "ring"], [-1881.9, -559.6, [-.1, .995], "ring"], [-1864.75, -586.6, [.1, -.995], "ring"], [-1884.75, -571.8, [1, .05], "keep"], [-1875.1, -552.35, [.05, 1], "keep"], [-1870.75, -586.1, [.05, -1], "keep"]];
export const GUIDE = [-1864.35, -592.3], LIDS = [[-1886.2, -579.75, .1, 1.3, .95], [-1888.2, -565.35, .15, 1.3, .95], [-1866.35, -551.65, .1, 1.7, .5], [-1868, -550.6, .12, 1.3, .95]];
// ---- across the road. The bush, each edge walked with it on your left: up Ullathornes Road from the next corner to the drive, round past the letterbox to the track, and a little way along that
export const EDGE = {
  road: [[-1848.7, -697], [-1850.7, -681], [-1853.3, -661], [-1856, -641], [-1858.7, -621], [-1860.9, -603.4]], drive: [[-1860.9, -603.4], [-1859.4, -600.6], [-1855, -599.4], [-1848, -598.3]],
  ring: [[-1860.3, -590.4], [-1861.5, -588], [-1861.7, -583.5], [-1861.4, -577.6], [-1860.1, -573.2], [-1859.8, -570.2], [-1860.3, -566.6], [-1861.9, -563.2], [-1863.6, -560.2], [-1864.3, -558]], track: [[-1864.3, -558], [-1862.6, -556.5], [-1857, -556.2], [-1850.5, -556.4]],
};
// (what's drawn here goes this far in from that. Behind it are the town's own trees, which tools/inverloch/ullathornes.py planted)
const DEEP = 7.4, inside7 = E => { const B = beside(E, -DEEP); return E.slice(1).map((p, i) => [E[i], p, B[i + 1], B[i]]); };
export const FLOOR = [[...EDGE.road, EDGE.drive[1], [-1852.6, -599.1], ...beside(EDGE.road, -DEEP).slice(0, -1).reverse()], [...EDGE.ring, ...EDGE.track.slice(1), [-1851.6, -563], [-1852.6, -575], [-1853.4, -584], [-1852.8, -590.8]]];
export const DRIVE = [[-1866.4, -598.4], [-1861, -597.9], [-1852, -597.3], [-1838.5, -594.8], [-1838.5, -592], [-1852, -594.2], [-1861, -594.2], [-1866.2, -592.8]];
// the trees at the front of it: x, z, how high, how wide, which colour, the bark, how thick
export const TREES = [[-1857.4, -602.4, 14.5, 5.6, "olive", 0x7d6c5c, .34], [-1853.4, -601.2, 12.5, 4.6, "olive", 0x86776a, .26], [-1855.4, -591.2, 8.5, 3.6, "dark", 0x3f3830, .18], [-1858.4, -586.4, 10.5, 4.6, "dark", 0x5b5247, .2], [-1857.6, -579.4, 11.2, 5, "tea", 0x5b5247, .24], [-1856.2, -571.6, 12, 5.4, "olive", 0x6a5f52, .26], [-1857, -564.2, 9.4, 4.4, "tea", 0x5b5247, .2], [-1860.2, -559.8, 8.6, 3.2, "salt", 0x8d8578, .16],
  [-1857.6, -612.6, 9.6, 4.2, "tea", 0x5b5247, .2], [-1856, -624.4, 11.4, 4.6, "olive", 0x6a5f52, .24], [-1853.4, -640.6, 10, 4.4, "dark", 0x5b5247, .2], [-1851, -657.4, 12.4, 5, "olive", 0x6a5f52, .26], [-1848.4, -676, 11, 4.8, "tea", 0x5b5247, .22]];
// the she-oaks by the track, and across the road the gums on the grass
export const OAKS = [[-1863.4, -552.55, 11.5, 4.9, .34], [-1863.86, -550.96, 10.5, 4.1, .24]], GUMS = [[-1874.95, -596.4, 13.5, 4.4, .36], [-1871.7, -626.5, 8.6, 3.2, .2], [-1866.7, -661.4, 7.8, 3, .18]], POLE = [-1877, -590.6];
// the timber fence on the corner by the track, its boards laid along, with a strip of new slats on top; the paling one by the letterbox; and the one across the road
export const FENCE = [[-1846.4, -546.4], [-1859.6, -548.4], [-1866.5, -549.4], [-1867, -541.4]], PALING = [[-1859.2, -591.9], [-1854, -591.6]], BOX = [-1860.1, -592.1], WEST = [[-1890, -555], [-1886.3, -554.6], [-1887.3, -543.4]];

// the garden on the south side of Headland Way, by the corner: big bushes with yellow tops, and a dark one nearest the road: x, z, how wide (half), how high, which colour
export const BUSHES = [[-1890.6, -560.2, 1.9, 3, "tea"], [-1894.3, -560.7, 1.5, 2.4, "gold"], [-1897, -560.9, 1.7, 2.8, "gold"], [-1899.8, -560.8, 1.6, 2.6, "lime"], [-1892.7, -562, .7, .9, "fresh"], [-1901.4, -562.1, .8, 1, "olive"], [-1895.8, -562.3, .55, .7, "lime"],
  // (at the north end of the bush, round the corner into Glendale Court)
  [-1849.8, -698, 1.5, 2.7, "tea"], [-1847, -698.9, 1.8, 3.2, "olive"], [-1843.8, -698.4, 1.7, 2.8, "dark"], [-1841.9, -696.6, 1.3, 2.2, "tea"],
  // (and down the road past the timber fence, three as high as the houses)
  [-1869.3, -538.4, 2.3, 5.2, "dark"], [-1869.9, -533, 2.5, 6, "tea"], [-1869.6, -527.4, 1.9, 4.4, "olive"]];
const HOUSES = [[-1835.25, -681], [-1815.25, -677.5], [-1838.75, -664], [-1823.25, -657.25], [-1839.25, -645.75], [-1822.5, -647.5], [-1844.5, -627.5], [-1825.75, -625.25], [-1848.75, -592.75]];
export const noPeople = (x, z) => Math.hypot(x - MID[0], z - MID[1]) < RIM + .3 || FLOOR.some(r => inside(r, x, z)) || ISLANDS.some(q => inside(q.ring, x, z));
// what the model has there that goes: the nine made-up houses (each by a little ring round its middle), the trees at the front (none of the ones ullathornes.py plants behind), and a pine on the kerb by Oceanic Drive
export const clearings = [...HOUSES.map(([x, z]) => [[x - .4, z - .4], [x + .4, z - .4], [x + .4, z + .4], [x - .4, z + .4]]), [[-1953, -587], [-1951, -587], [-1951, -585], [-1953, -585]], ...EDGE.road.slice(1).map((p, i) => { const Q = line(EDGE.road[i], p); return four(Q, -.5, Q.L + .5, -DEEP - 1.5, 3.4); }), [[-1864.6, -590.8], [-1851.4, -590.8], [-1851.4, -574.6], [-1864.6, -574.6]], [[-1862.9, -574.6], [-1851.4, -574.6], [-1851.4, -565.6], [-1863.2, -565.6]], [[-1863.8, -565.6], [-1851.4, -565.6], [-1851.4, -549.6], [-1866, -549.6], [-1866.8, -558]]].flatMap(r => clear(r));

const arrow = (g, x, y, r, a0) => { const a1 = a0 + 1.42; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); const px = x + Math.cos(a1) * r, py = y + Math.sin(a1) * r, t = [-Math.sin(a1), Math.cos(a1)], q = r * .42; g.beginPath(); g.moveTo(px + t[0] * q * 1.25, py + t[1] * q * 1.25); g.lineTo(px + Math.cos(a1) * q, py + Math.sin(a1) * q); g.lineTo(px - Math.cos(a1) * q, py - Math.sin(a1) * q); g.closePath(); g.fill(); };
export const art = {
  // give way at a roundabout: a red triangle, point down, with three black arrows chasing each other
  ring: [.8, .7, 62, (g, w, h) => { const tri = (k, c) => { g.fillStyle = c; g.beginPath(); for (const [x, y] of [[0, 0], [1, 0], [.5, 1]]) g.lineTo(w * (.5 + (x - .5) * k), h * (.34 + (y - .34) * k)); g.closePath(); g.fill(); }; tri(1, "#e4e2dc"); tri(.95, "#b9242b"); tri(.66, "#f0f0ec"); g.fillStyle = g.strokeStyle = "#17181a"; g.lineWidth = w * .035; for (let i = 0; i < 3; i++) arrow(g, w / 2, h * .33, w * .095, i * 2.094 - 1.3); }, 1, 1],
  headland: [.95, .17, 120, (g, w, h, { box, text }) => { box("#c9ccc9", 0, 0, w, h); box("#23408c", 1, 1, w - 2, h - 2); box("#e6e8ea", w * .015, h * .12, w * .06, h * .76); box("#3c63b4", w * .025, h * .45, w * .04, h * .35); text("HEADLAND", w * .46, h * .55, h * .78, w * .7, "#e3cf4a"); text("WAY", w * .9, h * .4, h * .42, w * .14, "#e3cf4a"); }, 0, 1],
};

export const SEED = 77;
export function build(K, T, m) {
  const { rgb, ground, small, rnd, solid } = K, up = ([x, z], h) => [x, ground(x, z) + h, z], road = (x, z) => m?.roadSurfaceAt?.(x, z), WHITE = 0xd6d9d6, GALV = 0x9aa1a4, BLACK = 0x1c1d1f, YELLOW = 0xbfae84, STONE = 0xa29e94;
  const gapAt = (x, z) => { for (const [h, R] of GAPS) if (inside(R, x, z)) return h; return null; };
  // what's underfoot on the road, over the land: the model's street, or the asphalt laid here between its lanes
  const over = (x, z) => { const s = road(x, z), g = gapAt(x, z), y = s == null ? -1 : s - ground(x, z); return Math.max(y > .6 ? -1 : y, g ?? -1, .2); };

  // ==== the asphalt between the lanes, and the paint, laid a short piece at a time so it lies on whichever of the two it's over
  // (in the streets' own colour and drawn as they are, so you can't tell it from them)
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], pull = (a, b) => d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: a, polygonOffsetUnits: b }); };
  m?.addParts?.([{ positions: new Float32Array(GAPS.flatMap(([h, R]) => K.cut(R).flatMap(([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, c, b] : [a, b, c]).flatMap(p => [p[0], h, p[1]])))), color: rgb(0x44484d), matrix: ID, onGround: true, wetAsphalt: true, doubleSide: true, roughness: .92, styled: true, onMesh: pull(-1, -2) }]);
  for (const [h, R] of GAPS) K.floor(R, (x, z) => ground(x, z) + h);
  const wet = { P: [], C: [] }, lay = (pts, w, hex = WHITE, up = .02) => { const t = paint(rgb(hex), 1, 1.7); for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]), n = Math.max(1, Math.ceil(Q.L / .6)), high = Array.from({ length: n + 1 }, (_, k) => Math.max(...[-.25, 0, .25].flatMap(s => [-w / 2, w / 2].map(o => over(...Q.at(Math.max(0, Math.min(Q.L, Q.L * k / n + s)), o))))) + up), P = (k, o) => { const [x, z] = Q.at(Q.L * k / n - (k || !i ? 0 : w * .3), o); return [x, high[k], z]; };
    for (let k = 0; k < n; k++) for (const f of [[P(k, w / 2), P(k + 1, -w / 2), P(k + 1, w / 2)], [P(k, w / 2), P(k, -w / 2), P(k + 1, -w / 2)]]) { const [a, b, c] = f, up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0; wet.P.push(...(up ? f : [a, c, b]).flat()); wet.C.push(...t, ...t, ...t); } } };
  for (const [pts, w] of PAINT) lay(pts, w); for (const [a, b] of STRIPES) lay([a, b], .24, 0x8f908a); for (const { way: [a, b], at } of BARS) for (const [x, z] of at) lay([[x - a * .31, z - b * .31], [x + a * .31, z + b * .31]], .42);
  if (!small) for (const [x, z] of STUDS) K.box([x, z], [1, 0], .11, .02, .1, ground(x, z) + over(x, z) + .004, 0xe9e8e0);

  // ==== the islands: a kerb that rolls up to a flat top, in lengths with a dark joint between the two
  const UP = .145, cut = R => R.flatMap((p, i) => { const Q = line(p, R[(i + 1) % R.length]), n = Math.max(1, Math.round(Q.L / 2.5)); return Array.from({ length: n }, (_, k) => k ? Q.at(Q.L * k / n) : p); });
  const wide = (R, H, steps, hex) => { const L = steps.map(([d]) => d ? inset(R, d) : R), n = R.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = hex((R[i][0] + R[j][0]) / 2, (R[i][1] + R[j][1]) / 2); for (let k = 0; k + 1 < steps.length; k++) K.quad(solid, up(L[k][i], H + steps[k][1]), up(L[k][j], H + steps[k][1]), up(L[k + 1][j], H + steps[k + 1][1]), up(L[k + 1][i], H + steps[k + 1][1]), rgb(c, k ? 1 : .9)); } };
  for (const { ring, up: H, roll = .27, dark, yellow = () => false } of ISLANDS) { const R = cut(outline({ ring })), side = dark ? 0x77766f : 0x8b887f, top = dark ? 0x83837d : 0xa19e95, tones = [.95, 1, 1.05, .98];
    wide(R, H, small ? [[0, -.06], [roll, UP]] : [[0, -.06], [0, .012], [roll * .22, .065], [roll * .55, .12], [roll, UP]], (x, z) => { const k = tones[Math.abs(Math.floor(x * .4 + z * .7)) % 4]; return yellow(x, z) ? YELLOW : [16, 8, 0].reduce((t, s) => t | Math.min(255, Math.round((side >> s & 255) * k)) << s, 0); });
    if (!small) wide(inset(R, roll), H, [[0, UP], [.022, UP - .001]], () => 0x3b3a37); const slab = inset(R, roll + (small ? 0 : .022)); K.pave(slab, (x, z) => ground(x, z) + H + UP, top); K.floor(ring.map(([x, z]) => [x, z]), (x, z) => ground(x, z) + H + UP * .9); }
  // brown leaves in the angle of the kerbs, in ones and twos
  if (!small) for (const { ring, up: H } of ISLANDS) { const R = inset(outline({ ring }), -.05); for (let i = 0; i < R.length; i++) { const Q = line(R[i], R[(i + 1) % R.length]); for (let u = rnd() * .5; u + .15 < Q.L; ) { const l = .12 + rnd() * .4, v = Math.min(Q.L, u + l), o = rnd() * .05; lay([Q.at(u, o + rnd() * .03), Q.at(v, o + rnd() * .03)], .02 + rnd() * .03, [0x4b3a29, 0x59432e, 0x413427][Math.floor(rnd() * 3)], .013); u = v + rnd() * 1.1; } } }
  m?.addParts?.([{ positions: new Float32Array(wet.P), colors: new Float32Array(wet.C), matrix: ID, onGround: true, doubleSide: true, styled: true, roughness: .8, onMesh: pull(-2, -4) }]);

  // ==== the middle: a band of concrete level with the road, the bricks, a rolled kerb, and the garden
  { const N = small ? 24 : 36, circle = (r, k = N) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * Math.PI; return [MID[0] + Math.sin(a) * r, MID[1] + Math.cos(a) * r]; }), H = .285, band = (r0, h0, r1, h1, hex, vary = 0) => { const A = circle(r0), B = circle(r1); for (let i = 0; i < N; i++) { const j = (i + 1) % N; K.quad(solid, up(A[i], h0), up(A[j], h0), up(B[j], h1), up(B[i], h1), rgb(hex, 1 - vary / 2 + (i * 7 % 5) / 5 * vary)); } };
    band(RIM, H - .1, RIM, H + .012, 0x7f7c74); band(RIM, H + .012, APRON, H + .05, 0x928f86, .1); K.lay({ paver: 0xa5674d }, circle(APRON + .02), H + .04 - .035);
    band(KERB + .02, H + .02, KERB - .04, H + .1, STONE); band(KERB - .04, H + .1, KERB - .13, H + .165, STONE, .08); band(KERB - .13, H + .165, BED, H + .17, STONE, .08);
    { const E = circle(BED), top = [MID[0], ground(...MID) + H + .42, MID[1]], in1 = circle(BED * .6); for (let i = 0; i < N; i++) { const j = (i + 1) % N; K.quad(solid, up(E[i], H + .15), up(E[j], H + .15), up(in1[j], H + .33), up(in1[i], H + .33), rgb(0x57482f, .9 + (i % 3) * .08)); K.tri(solid, up(in1[i], H + .33), up(in1[j], H + .33), top, rgb(0x57482f)); } }
    K.floor(circle(RIM, 24), (x, z) => { const d = Math.hypot(x - MID[0], z - MID[1]); return ground(x, z) + H + (d < KERB ? .17 : .045); }); K.wallIn(circle(BED, 12));
    // the plants: strappy ones gone to seed over most of it, limes ones in the south-east, green shoots in the middle, a brown bush by the west board, and something low and green spilling over the kerb
    const bed = (x, z) => { const d = Math.hypot(x - MID[0], z - MID[1]) / BED; return ground(x, z) + H + (d < .6 ? .42 - .15 * d : .33 - (d - .6) * .45); }, spot = (a, r) => [MID[0] + Math.sin(a) * r, MID[1] + Math.cos(a) * r];
    const tuft = (a, d, r, h, hexes, n) => { const [x, z] = spot(a, d), g = bed(x, z); for (let i = 0; i < (small ? n * .5 : n); i++) { const t = i * 2.41 + rnd() * .7, f = .25 + .75 * rnd(), c = Math.cos(t), s = Math.sin(t), hex = hexes[Math.floor(rnd() * hexes.length)], w = .016 + rnd() * .012, tall = h * (.75 + rnd() * .4) * (1.1 - f * .4), P = (e, y, k) => [x + c * e - s * w * k, g + y, z + s * e + c * w * k]; K.quad(solid, P(r * .12, -.04, -1), P(r * .12, -.04, 1), P(r * f * .6, tall * .8, .9), P(r * f * .6, tall * .8, -.9), rgb(hex, .72)); K.tri(solid, P(r * f * .6, tall * .8, -.9), P(r * f * .6, tall * .8, .9), P(r * f * 1.1, tall * (.98 - f * .3), 0), rgb(hex, 1.1)); } };
    const SEEDY = [0x6e6a3c, 0x7f7644, 0x7b6748, 0x8f7d55, 0x646c37], LIME = [0x8f9b45, 0xa5a94e, 0x7c8b3b, 0xb0a955];
    for (const [a, d, r, h] of [[3.1, 1.62, .72, .66], [2.5, 1.58, .74, .72], [3.7, 1.62, .64, .58], [1.9, 1.55, .72, .7], [2.85, .8, .7, .84], [2.1, .75, .66, .8], [1.4, 1.55, .64, .66], [3.6, .75, .6, .74], [2.2, 1.95, .5, .42], [2.8, 1.98, .5, .4], [3.4, 1.98, .46, .38]]) tuft(a, d, r, h, SEEDY, 64);
    for (const [a, d, r, h] of [[.95, 1.4, .66, .76], [.45, 1.55, .56, .6], [1.3, .75, .6, .86], [.55, .8, .56, .78]]) tuft(a, d, r, h, LIME, 60);
    for (const [a, d, r, h, hex] of [[5.9, .75, .42, .4, 0x4f6d35], [5.2, .55, .4, .46, 0x587a3b], [4.55, 1.05, .36, .42, 0x4a6331], [0, .1, .4, .5, 0x5b7a3e]]) { const [x, z] = spot(a, d); K.leaves(x, bed(x, z) + h * .5, z, r, h * .6, hex, { rough: .3 }); }
    { const [x, z] = spot(5.05, 1.62); K.leaves(x, bed(x, z) + .3, z, .36, .3, 0x6b4a3c, { rough: .34 }); } for (const [a, d, r] of [[4.4, 1.75, .5], [4, 1.8, .42], [5.6, 1.8, .45], [6.05, 1.75, .4]]) { const [x, z] = spot(a, d); K.leaves(x, bed(x, z) + .05, z, r, .13, 0x4c7a35, { rough: .3 }); }
    // the two boards: white arrowheads on black, pointing the way you go round, on a pair of short posts
    for (const [a, b] of [[[-1875.5, -568.62], [-1874.02, -568.55]], [[-1876.02, -572.15], [-1876.05, -570.68]]]) { const F = K.on(a, b, Math.max(ground(...a), ground(...b)) + H), h0 = .52, h1 = .93, L = F.L; for (const u of [.28, L - .28]) F.box(u - .035, u + .035, -.08, -.02, .1, h1 - .02, 0x7f8587); F.box(0, L, -.018, .018, h0, h1, BLACK); for (let i = 0; i < 4; i++) { const u = L * (.055 + i * .235), w = L * .095, s = L * .1, mid = (h0 + h1) / 2; for (const e of [h0 + .03, h1 - .03]) { const q = [[u, mid], [u + w, mid], [u + w + s, e], [u + s, e]].map(([p, h]) => F.X(p, .03, h)); K.quad(solid, ...(e < mid ? q.reverse() : q), rgb(0xf0f0ea)); } } }
    // and the street's name, on a pole
    { const g = ground(...MID) + H, h = 3.12; K.pole(...MID, g + .3, g + h + .2, .028, GALV); for (const [a, b] of [[[-1874.99, MID[1] + .02], [-1874.04, MID[1] + .02]], [[-1874.04, MID[1] - .02], [-1874.99, MID[1] - .02]]]) K.on(a, b, g).pic("headland", 0, .95, h, h + .17, .012); K.box([-1874.5, MID[1]], [1, 0], .98, .02, .03, g + h + .172, 0xb4b9ba); } }

  // ==== the signs, the lights, the bollards, the guide post and the lids of the drains
  const foot = (x, z) => ISLANDS.some(q => inside(q.ring, x, z)) ? ground(x, z) + ISLANDS.find(q => inside(q.ring, x, z)).up + UP : ground(x, z);
  for (const [x, z, d, kind] of SIGNS) { const l = Math.hypot(...d), n = [d[0] / l, d[1] / l], r = [n[1], -n[0]], ringed = kind === "ring", w = ringed ? .8 : .45, h0 = ringed ? 1.68 : .55, h1 = ringed ? 2.38 : 1.15, g = foot(x, z), a = [x - r[0] * w / 2, z - r[1] * w / 2], b = [x + r[0] * w / 2, z + r[1] * w / 2], F = K.on(a, b, g), dark = !ringed && x !== -1875.1;
    K.pole(x, z, g - (ringed ? .2 : .02), g + (ringed ? 2.3 : 1.2), ringed ? .026 : .034, dark ? BLACK : GALV); K.post(x, z, .06); F.pic(ringed ? "ring" : "surfside.keep", 0, w, h0, h1, .062); if (ringed) K.tri(solid, F.X(0, .045, h1), F.X(w, .045, h1), F.X(w / 2, .045, h0), rgb(0xa3a9ab)); else F.flat(0xa3a9ab, 0, w, h0, h1, .045); }
  for (const [x, z, a, b] of LIGHTS) { const g = ground(x, z), P = (s, h) => [x + a * s, g + h, z + b * s], arc = small ? [[0, 6.9], [.7, 8.35], [2.2, 8.85]] : [[0, 6.6], [.14, 7.4], [.5, 8.1], [1.1, 8.6], [2.2, 8.82]]; K.limb([x, g - .2, z], P(0, arc[0][1]), .1, .066, 0x99a0a2); for (let i = 0; i + 1 < arc.length; i++) K.limb(P(...arc[i]), P(...arc[i + 1]), .062 - i * .006, .056 - i * .006, 0x99a0a2); K.beam(P(2.1, 8.83), P(2.85, 8.88), .085, 0xb9bec0, 1, .05); K.post(x, z, .13); }
  const bollard = (x, z, h) => { const g = ground(x, z), hex = [0x857c6e, 0x91887a, 0x7b7265][Math.floor(rnd() * 3)]; K.limb([x, g - .2, z], [x, g + h - .09, z], .085, .08, hex); K.limb([x, g + h - .09, z], [x, g + h, z], .08, .03, hex, 1.12); K.post(x, z, .1); };
  for (const p of BOLLARDS) bollard(...p, .8); bollard(...LONE, .92); { const [x, z] = GUIDE, g = ground(x, z); K.box([x, z], [1, 0], .1, 1.05, .045, g - .1, 0xe4e4de); K.post(x, z, .08); }
  K.box([-1864.3, -576.7], [.25, .97], .1, 1.15, .03, ground(-1864.3, -576.7) - .1, 0x6f8ea6);   // (a blue marker among the bollards)
  for (const [x, z, t, w, d] of LIDS) { const Q = line([x, z], [x + Math.cos(t), z + Math.sin(t)]); K.lay("concrete", four(Q, -w / 2, w / 2, -d / 2, d / 2), .03); }

  // ==== across the road: dark ground under the bush, brown leaves behind the bollards, and the drive
  const G = scrub(K, { seed: SEED }), { span, pick } = G;
  for (const R of FLOOR) K.lay(0x463e2f, R, .004); K.lay("gravel", DRIVE, .03);
  { const A = beside(EDGE.ring, 1.75), B = beside(EDGE.ring, -.6); for (let i = 1; i + 1 < A.length; i++) K.lay("bark", [A[i], A[i + 1], B[i + 1], B[i]], .012); }
  for (const [n, o] of [["road", { h: 3.6, kind: "mixed" }], ["drive", { h: 3.2, kind: "mixed", ends: [.2, .8] }], ["ring", { h: 3.4, kind: "mixed", ends: [.8, .3] }], ["track", { h: 2.4, kind: "mixed", ends: [.3, .3] }]]) { G.face(EDGE[n], { step: n === "road" ? 1.7 : 1.45, dark: 2, ...o }); const e = EDGE[n]; for (let i = 0; i + 1 < e.length; i++) { const Q = line(e[i], e[i + 1]); K.wallIn(four(Q, 0, Q.L, -.8, -.4)); } }
  // the middle of it, higher the further in
  for (const [i, R] of FLOOR.entries()) { const e = i ? [...EDGE.ring, ...EDGE.track.slice(1)] : EDGE.road, far = (x, z) => { let d = 1e9; for (let k = 0; k + 1 < e.length; k++) { const Q = line(e[k], e[k + 1]), u = Math.max(0, Math.min(Q.L, (x - e[k][0]) * Q.u[0] + (z - e[k][1]) * Q.u[1])), q = Q.at(u); d = Math.min(d, Math.hypot(x - q[0], z - q[1])); } return d; }; G.fill(R, (x, z) => 3.4 + Math.min(1, far(x, z) / 6) * 2.8, { step: small ? 5 : 4.1, not: (x, z) => TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 1.7) }); }
  for (const [x, z, h, w, hue, bark, r] of TREES) G.tree(x, z, h, w, { hue, bark, r, trunks: h > 11 ? 2 : 1, from: .36, n: small ? 4 : 6 });
  // the she-oaks: a leaning trunk that forks low, and long thin leaves that hang like hair, brown-green
  for (const [i, [x, z, h, w, r]] of OAKS.entries()) { const g = ground(x, z), lean = i ? [-.4, .2] : [-.75, -.15], P = (a, d, y) => [x + lean[0] * y / 4 + Math.cos(a) * d, g + y, z + lean[1] * y / 4 + Math.sin(a) * d], hex = i ? 0x6f6459 : 0x5b5047, top = P(0, 0, 3); K.limb([x, g - .3, z], P(0, .02, 1.5), r, r * .85, hex); K.limb(P(0, .02, 1.5), top, r * .85, r * .72, hex); K.plant(x, z, r);
    for (const [a, d, y, k] of [[3.5, 1.7, 5.6, .56], [5.2, 1.2, 6.4, .5], [1.1, 1.4, 6, .5], [2.4, 2, 5.4, .42]].slice(0, small ? 3 : 4)) { K.limb(top, P(a, d, y), r * k, r * k * .6, hex, .94); K.limb(P(a, d, y), P(a + .2, d * 1.7, y * 1.3), r * k * .6, r * .1, hex, .9); }
    for (let k = 0, n = small ? 6 : 10; k < n; k++) { const a = k * 2.4 + i, d = w * (.25 + .5 * Math.sqrt((k + .5) / n)), y = h * (.86 - .4 * (k / n)), R = w * span(.3, .4), c = P(a, d, y); K.leaves(...c, R * .66, R * .5, pick([0x3a3f2a, 0x42452f, 0x343a27]), { rough: .2, n: 6 }); for (let j = 0; j < (small ? 3 : 5); j++) { const t = a + j * 6.283 / (small ? 3 : 5) + span(-.3, .3), v = [Math.cos(t), Math.sin(t)], q = [c[0] + v[0] * R * .7, c[2] + v[1] * R * .7]; G.card(q, v, R * span(1.6, 2.1), R * span(1.9, 2.4), c[1] - R * 1.25 - ground(...q), "clump", [.39, .39, .28], span(.8, 1.05), -R * .15, 0); } } }
  // the gums on the grass across the road, and the power pole by the first
  for (const [i, [x, z, h, w, r]] of GUMS.entries()) G.tree(x, z, h, w, { hue: "olive", bark: 0x9b8d7c, r, trunks: i ? 1 : 2, from: .42, n: small ? 4 : i ? 5 : 8 }); { const [x, z] = POLE, g = ground(x, z); K.limb([x, g - .3, z], [x, g + 10.6, z], .16, .11, 0x6b6257); K.box([x, z], [.99, .13], 2.2, .12, .1, g + 9.9, 0x6b6257); K.post(x, z, .2); }
  // brown grass by the guide post and by the sign on the corner, the low hedges, and the pale bush in front of the fence
  for (const [x, z, r, h] of [[GUIDE[0] + .75, GUIDE[1] + .1, .5, .6], [-1884.1, -580.1, .6, .75]]) K.tussock(x, z, r, h, [0x8a7650, 0x9c8a60, 0x77643f, 0x6d5f3a]); for (const [x, z, r, h, hue] of [[-1888, -584.9, 1.5, 1.35, "fresh"], [-1885.7, -587, 1.5, 1.3, "fresh"], [-1887.9, -557.6, 1.1, .85, "lime"], [-1868.7, -544.2, .75, 1.05, "salt"], [-1866.6, -551.9, .5, .6, "tea"], [-1864.9, -549.9, .6, 1.4, "dark"], ...BUSHES]) G.alone(x, z, r, h, hue);

  // ==== the fences, and number 44's letterbox
  { const boards = (a, b) => { const Q = line(a, b), n = Math.max(1, Math.round(Q.L / 2.4)); for (let i = 0; i < n; i++) { const p = Q.at(Q.L * i / n), q = Q.at(Q.L * (i + 1) / n), g = Math.min(ground(...p), ground(...q)), F = K.on(p, q, g), H = 1.62, rows = small ? 3 : 8; for (let k = 0; k < rows; k++) F.box(0, F.L, -.03 + (k % 2) * .012, .02 + (k % 2) * .012, .04 + H * k / rows, .04 + H * (k + 1) / rows - .012, [0x8f8779, 0x857c6e, 0x989082, 0x7d7567][(i * 3 + k * 5) % 4]); F.box(-.05, .05, -.08, .06, -.2, H + .5, 0x8a8172); if (!small) for (let k = 0; k < 4; k++) F.box(.06, F.L - .06, -.02, .012, H + .1 + k * .095, H + .17 + k * .095, 0xc2a478); else F.box(.06, F.L - .06, -.02, .012, H + .1, H + .46, 0xb99d73); F.box(0, F.L, -.035, .03, H + .5, H + .54, 0xbca67f); } K.wallIn(four(Q, 0, Q.L, -.08, .08)); }; for (let i = 0; i + 1 < FENCE.length; i++) boards(FENCE[i], FENCE[i + 1]); }
  K.fence(PALING, { kind: "paling", h: 1.35, hex: 0x8c8375, post: 0x7a7265 }); K.fence(WEST, { kind: "paling", h: 1.6, hex: 0x8f877a, post: 0x7c7467 });
  { const [x, z] = BOX, g = ground(x, z); K.box([x, z], [.3, .95], .1, 1.1, .1, g - .1, 0x2a2b2c); K.box([x, z], [.3, .95], .5, .3, .28, g + 1, 0x222425); const F = K.on([x - .2, z - .24], [x - .06, z + .22], g); F.flat(0xe6e6e0, .16, .3, 1.1, 1.2, .1); }
}
