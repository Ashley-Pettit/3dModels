// The Glade's bush, and the two tracks through it to the beach (Rod's 76 photos, 26 December 2026). In the town The Glade was one bare lawn from The Esplanade down to the sand. The real one stops at a
// wall of coastal scrub three to eight metres high, tea-tree, wattle and boobialla, with a tunnel of a track through it at the west end, another by the Soundshell, and a sandy path with a two-rail fence
// along the top of the beach that joins them, by a small timber lookout.
//
// Where the bush, the tracks, the lookout and the fences are is off the state's aerial photo, to about a metre; what they look like, and how high, is off Rod's photos. Track 1 is the town's own path to the
// beach (town.json), which was already within two metres. Track 2 and the beach path were in town.json too, off OpenStreetMap, until 23 December 2026, when the made-up paths over the lawn came out ("most
// of these don't exist"). These two do, from the bush's edge on, so they're here, and nothing's back on the grass.
//
// Guesses: which bush stands where inside it, the heights (off the photos by eye), the wires, and everything past where Rod walked (west of track 1 it's the aerial alone). Not here: the graffiti on the
// Soundshell's back wall, the logos and web address on the festival's board, and the cameras.
import { inside, clear, line, toLine } from "./inverloch-kit.mjs?v=12";
import { bits } from "./inverloch-bits.mjs?v=3";

// ---- the tracks, down the middle
// (the town's own path, from the wooden stairs to the sand. Its last part is track 1)
export const OLD = [[-45.9, -178.6], [-43.4, -177.1], [-42.1, -176.2], [-33.1, -162.1], [-24.8, -158.4], [-19, -151.9], [-15.1, -143.5], [-17.4, -125.5], [-26.2, -120.4], [-34.1, -117.1], [-32.2, -114.1], [-43, -109.7]];
export const TRACK = [[33, -173.6], [36.3, -170.2], [39.9, -166.5], [42, -162.8], [43.2, -159], [44.2, -154.5], [44.9, -150.2], [45.7, -147], [47.3, -144.2], [49.5, -141.6], [52.1, -139.4], [55, -137.3], [57.7, -135.8], [59.2, -133.7], [58.6, -130.6], [57.4, -127.2]];
export const BEACH = [[-17, -126.6], [-14.6, -126.9], [-12.2, -125.7], [-10.3, -123.7], [-7.5, -122.8], [-4.5, -122.6], [0, -122.3], [6, -122.2], [14, -122.7], [22, -123.5], [30, -124.4], [40, -125.4], [50, -126.1], [56.5, -125.9], [62, -125.05]];
const SHARED = [[-104.8, -148.4], [-57.2, -180]];
// how far a spot is from the middle of the nearest of them
const gap = (x, z) => Math.min(toLine(OLD, x, z), toLine(TRACK, x, z), toLine(BEACH, x, z));

// a line moved sideways: `o` metres to the right as you walk it (less than nothing: to the left)
const beside = (pts, o) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], A = i ? line(a, p).n : line(p, b).n, B = i + 1 < pts.length ? line(p, b).n : A, n = [A[0] + B[0], A[1] + B[1]], l = Math.hypot(...n) || 1, k = o / Math.max(.5, (n[0] * A[0] + n[1] * A[1]) / l); return [p[0] + n[0] / l * k, p[1] + n[1] / l * k]; });
const back = pts => [...pts].reverse(), T1 = OLD.slice(5, 8), DOWN = OLD.slice(7, 10);

// ---- the bush: the outside of it, in three pieces, and its faces. A face is where you see it from: walk it with the bush on your left
export const BUSH = {
  west: [[-86, -154], [-83, -158.6], [-78, -162.4], [-70, -167.8], [-62, -172.6], [-55, -174.6], [-49, -174.3], [-44.6, -172.2], [-35, -159.8], [-26, -156.6], [-20.6, -150.6], [-17, -143.2], [-19.2, -126.8], [-27, -122], [-35.8, -118.2], [-37, -113.4], [-46, -112.6], [-55, -113.6], [-64, -115.6], [-72, -114.2], [-80, -112.4], [-86, -113.4], [-88.6, -122], [-90, -134], [-88.8, -146]],
  middle: [[-16.6, -150.9], [-13, -151.6], [-8, -151.6], [-2.4, -151.9], [-1.4, -157.5], [.6, -162.6], [4.2, -165], [9, -164.4], [16, -164], [22, -164.4], [27, -166.2], [30.4, -170], [31.7, -171.8], [38, -164.6], [41.4, -157.6], [43, -148.6], [47.4, -140.6], [55.4, -134.8], [56.4, -128.2], [50, -128], [40, -127.3], [30, -126.3], [14, -124.6], [0, -124.2], [-4.4, -124.9], [-11.6, -127.4], [-15.2, -129.2], [-13.3, -143.6]],
  east: [[35, -173.6], [37.6, -175.8], [42, -178.4], [47, -179.6], [53, -179.2], [58, -180], [62, -180.1], [67, -182.4], [71, -186.2], [76.5, -188.7], [82, -190.2], [88, -190.6], [91.6, -188.8], [92.6, -181], [90, -175], [80, -172.8], [72, -169.9], [63, -168.6], [62.4, -150], [62.4, -127.6], [59.2, -127.7], [61, -134.4], [57.4, -138], [51.4, -142.6], [47, -149], [45, -158.4], [41.2, -167.4]],
};
const FACES = [
  // the lawn's side, and the way round behind the Soundshell. `tall`: a second storey of bush close behind
  { on: back(BUSH.west.slice(0, 8)), tall: 1, log: 1 }, { on: back(BUSH.middle.slice(0, 13)), tall: 1, log: 1, mouth: [1, 1] }, { on: back(BUSH.east.slice(0, 8)), tall: 1, log: 1, mouth: [0, 1] }, { on: back(BUSH.east.slice(7, 13)), low: 1, log: 1 },
  // the beach's, and the west end's
  { on: back(BUSH.west.slice(15, 22)), low: 1 }, { on: [BUSH.west[0], ...back(BUSH.west.slice(22)), BUSH.west[21]], low: 1 }, { on: BUSH.east.slice(12, 18), low: 1 },
  // the tracks', both sides
  { on: back(beside(OLD.slice(2, 6), 1.9)), way: 1, tall: 1 }, { on: back(beside(T1, 1.7)), way: 1 }, { on: beside(T1, -1.7), from: 2.7, way: 1 }, { on: back(beside(DOWN, 1.9)), way: 1 },
  { on: back(beside(TRACK, 1.75)), way: 1, mouth: [0, 1] }, { on: beside(TRACK, -1.75).slice(0, -1), way: 1, mouth: [1, 0] }, { on: [[-15.4, -129.6], [-11.9, -127.8], [-8.7, -126.2], [-4.6, -125.15], [-1, -124.6], ...beside(BEACH, -1.75).slice(7, 14)], way: 1 },
  { on: [[59.9, -128.3], [64.6, -127.9]], way: 1 },
];
const inBush = (x, z) => Object.values(BUSH).some(r => inside(r, x, z));

// ---- what stands about
export const DECK = [[-10.6, -121.1], [-5, -121], [-4.7, -123.9], [-8.4, -124.9], [-11.2, -124.3]];
const PADS = { one: [39.9, -186.4, .09, 3.3, 2.9], two: [50.6, -181.6, .4, 3, 2.7], three: [61.4, -185.7, -.1, 3, 2.7], seat: [-4.7, -153.75, 2.015, 2.4, 1.3] };
const square = ([x, z, turn, l, d]) => { const c = Math.cos(turn), s = Math.sin(turn); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * l / 2 * c - b * d / 2 * s, z + a * l / 2 * s + b * d / 2 * c]); };
const BOARD = [27.7, -235.1];
export const TREES = { pine: [-27, -178], old: [-21.6, -156.4], gum: [54, -176], entrance: [40.6, -171.6], leaning: [54.7, -184.6] };

export const gone = () => false;
export const noPeople = (x, z) => x > -92 && x < 94 && z > -192 && z < -111 && (inBush(x, z) && gap(x, z) > 1.2 || inside(DECK, x, z) || Object.values(PADS).some(p => Math.hypot(x - p[0], z - p[1]) < 1.8) || Object.values(TREES).some(p => Math.hypot(x - p[0], z - p[1]) < 1));
// (the town's own trees, out of the bush and off the tracks, and from under the pine and the old tree)
export const clearings = [[[-90, -148], [-84, -160], [-62, -174.6], [-46, -174.6], [-20, -152], [-15, -143], [-16, -127], [-37, -112.6], [-87, -112.6]], [[-16.6, -151.4], [8, -165.6], [31, -172.6], [42, -164], [58, -136], [58, -126], [-4, -123], [-16, -127.5]], [[34, -174.4], [50, -180.4], [62.4, -180.4], [62.4, -127], [59, -128], [44, -154]], [[62.4, -180.4], [82, -191], [92, -190], [92.6, -178], [88, -173], [62.4, -168]], [[-30, -120], [-17, -128], [62, -127.6], [63, -122], [4, -114], [-26, -113]], [[-33, -184], [-21, -184], [-21, -172], [-33, -172]], [[-27, -162], [-16, -162], [-16, -151], [-27, -153]]].flatMap(r => clear(r));

// ---- a bush, cut out: dark inside, twigs at its foot, then leaves from the back to the front, the lit ones last. `long`, `wide`: a leaf, as part of the whole width
const leafy = (g, w, rnd, long, wide, x, y, t, k, hex) => { g.fillStyle = hex; g.beginPath(); for (let j = -2; j <= 2; j++) { const a = t + j * .58 + (rnd() - .5) * .4, l = w * long * k * (.75 + rnd() * .5), X = x + Math.cos(a) * l * .6, Y = y + Math.sin(a) * l * .6; g.moveTo(X, Y); g.ellipse(X, Y, l * .5, w * wide * k, a, 0, 6.3); } g.fill(); };
const shrub = (dark, mid, lit, twig, long, wide, bare = .12) => [2.2, 1.55, 84, (g, w, h, { rnd }) => {
  const at = (a, k) => [w / 2 + Math.cos(a) * w * .43 * k, h * .985 - Math.abs(Math.sin(a)) ** .72 * h * .88 * k], wob = Array.from({ length: 15 }, () => .78 + rnd() * .26), out = a => { const q = a / Math.PI * 14, i = Math.min(13, Math.floor(q)); return wob[i] + (wob[i + 1] - wob[i]) * (q - i); };
  g.fillStyle = dark[0]; g.beginPath(); g.moveTo(w * .22, h); for (let i = 1; i < 28; i++) { const a = Math.PI * (1 - i / 28); g.lineTo(...at(a, out(a) * .88)); } g.lineTo(w * .78, h); g.fill();
  g.lineCap = "round"; for (let i = 0; i < 22; i++) { const x = w * (.14 + rnd() * .72), l = h * (.16 + rnd() * .3), d = (rnd() - .5) * l * 1.3; g.strokeStyle = twig[i % twig.length]; g.lineWidth = w * (.004 + rnd() * .006); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + d * .2, h - l * .6, x + d, h - l); g.stroke(); }
  for (const [n, set, k0, k1] of [[240, dark, .3, 1.03], [400, mid, .1, 1.05], [320, lit, .2, 1.07]]) for (let i = 0; i < n; i++) { const a = Math.PI * rnd(), k = Math.sqrt(k0 * k0 + (k1 * k1 - k0 * k0) * rnd()), [x, y] = at(a, out(a) * k); if (y > h * (1 - bare * Math.max(0, 1 - 3.4 * (x / w - .5) ** 2 * 1.6)) - rnd() * h * .12 || set === lit && rnd() < (y / h - .25) * .9) continue; leafy(g, w, rnd, long, wide, x, y, -Math.PI / 2 + (x / w - .5) * 2.2 + (rnd() - .5) * 1.5, .75 + rnd() * .5, set[Math.floor(rnd() * set.length)]); }
}, true, 1];
const puff = (dark, mid, lit, long, wide) => [2.2, 1.6, 84, (g, w, h, { rnd }) => {
  const wob = Array.from({ length: 16 }, () => .74 + rnd() * .3); wob[15] = wob[0]; const out = a => { const q = a / 6.2832 * 15, i = Math.min(14, Math.floor(q)); return wob[i] + (wob[i + 1] - wob[i]) * (q - i); }, at = (a, k) => [w / 2 + Math.cos(a) * w * .44 * k, h * .52 - Math.sin(a) * h * .43 * k];
  g.fillStyle = dark[0]; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832; g.lineTo(...at(a, out(a) * .86)); } g.fill();
  for (const [n, set, k0, k1] of [[260, dark, .3, 1.04], [420, mid, 0, 1.06], [330, lit, 0, 1.06]]) for (let i = 0; i < n; i++) { const a = 6.2832 * rnd(), k = Math.sqrt(k0 * k0 + (k1 * k1 - k0 * k0) * rnd()), [x, y] = at(a, out(a) * k); if (set === lit && rnd() < (y / h - .2) * 1.05) continue; leafy(g, w, rnd, long, wide, x, y, -Math.PI / 2 + (x / w - .5) * 2.2 + (rnd() - .5) * 1.7, .75 + rnd() * .5, set[Math.floor(rnd() * set.length)]); }
}, true, 1];
export const art = {
  tea: shrub(["#20281a", "#28311e"], ["#37432a", "#3f4c2e", "#313c25"], ["#505f3a", "#5b6b42", "#67754d"], ["#4a4236", "#5c5244", "#372f26"], .034, .0048, .2),
  wattle: shrub(["#232f16", "#2b391b"], ["#415727", "#3a4d24", "#4b622b"], ["#5f7836", "#6c863e", "#7a9049"], ["#463b2c", "#382e20"], .048, .0068),
  boob: shrub(["#1e2a18", "#26341e"], ["#354a2a", "#3d5430", "#2f4226"], ["#4f6a3b", "#5b7845", "#678350"], ["#40382d", "#51473a"], .04, .0062),
  salt: shrub(["#2c3224", "#353c2b"], ["#49533a", "#525d42", "#414a34"], ["#67714f", "#737d5b", "#7f8868"], ["#5d5344", "#6d6252", "#463d32"], .03, .0066, .26),
  // and a clump of leaves with nothing under it, for higher up
  puff: puff(["#1f2719", "#262f1d"], ["#354129", "#3d4a2d", "#2f3a24"], ["#4c5b37", "#57673f", "#627049"], .034, .0048), green: puff(["#1f2b18", "#27351d"], ["#384d2a", "#41572f", "#314526"], ["#526c3a", "#5e7943", "#6a854d"], .042, .006),
  // the top of a tea-tree or a she-oak against the sky: branches fanning out, leaves only at the ends of them
  top: [2.4, 1.6, 84, (g, w, h, { rnd }) => { const ends = []; g.lineCap = "round"; for (let i = 0; i < 9; i++) { const t = (i - 4) / 4, a = t * 1.15 + (rnd() - .5) * .2, l = h * (.86 + rnd() * .12) * (1 - Math.abs(t) * .12), x = w / 2 + Math.sin(a) * l * 1.12, y = h - Math.cos(a) * l; g.strokeStyle = i % 2 ? "#4a4136" : "#5b5144"; g.lineWidth = w * .008; g.beginPath(); g.moveTo(w / 2 + t * w * .06, h); g.quadraticCurveTo(w / 2 + t * w * .1, h * .55, x, y); g.stroke(); for (let j = 0; j < 7; j++) { const k = .42 + j * .1; ends.push([w / 2 + (x - w / 2) * k + (rnd() - .5) * w * .09, h + (y - h) * k * (1.06 - k * .06) + (rnd() - .5) * h * .08]); } }
    for (const [n, set] of [[7, ["#232c1a", "#2a341f"]], [7, ["#36422a", "#3f4c2f"]], [4, ["#4e5c39", "#5a6942", "#67754e"]]]) for (const [x, y] of ends) for (let i = 0; i < n; i++) { const X = x + (rnd() - .5) * w * .13, Y = y + (rnd() - .5) * h * .15; if (X > w * .03 && X < w * .97 && Y > h * .04 && Y < h * .98) leafy(g, w, rnd, .03, .0045, X, Y, -1.57 + (X / w - .5) * 2 + (rnd() - .5) * 1.4, .7 + rnd() * .5, set[Math.floor(rnd() * set.length)]); } }, true, 1],
  // dry grass on the dune
  straw: [1.5, .6, 84, (g, w, h, { rnd }) => { g.lineCap = "round"; for (let i = 0; i < 170; i++) { const x = w * (.05 + rnd() * .9), l = h * (.45 + rnd() * .52) * (1 - Math.abs(x / w - .5) * .9), d = (rnd() - .4) * l * .9; g.strokeStyle = ["#a88d58", "#c2a86e", "#8c7345", "#d2bc85", "#9a8a55", "#77723f"][i % 6]; g.lineWidth = w * (.006 + rnd() * .006); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + d * .15, h - l * .7, x + d, h - l); g.stroke(); } }, true, 1],
  no29: [.13, .13, 110, (g, w, h, { box, text }) => { box("#2452b4", 0, 0, w, h); text("29", w / 2, h * .53, h * .72, w * .86, "#f4f6fa"); }, 0, 1],
  festival: [1.2, 1.8, 80, (g, w, h, { rnd, box, text }) => { const s = g.createLinearGradient(0, 0, w * .3, h); s.addColorStop(0, "#1b2148"); s.addColorStop(.55, "#27306b"); s.addColorStop(.86, "#141a3c"); s.addColorStop(1, "#5f77b5"); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) box(i % 4 ? "#56609a" : "#b9c0e2", rnd() * w, rnd() * h * .86, 1, 1);
    const serif = { face: "Georgia, 'Times New Roman', serif" }; text("INVERLOCH", w / 2, h * .125, h * .098, w * .82, "#e8695f", serif); text("EQUINOX FESTIVAL", w / 2, h * .28, h * .07, w * .84, "#efeef2", { ...serif, weight: 400 }); text("19-21 March", w / 2, h * .395, h * .075, w * .6, "#e8695f", serif); text("FREE LIVE MUSIC", w / 2, h * .51, h * .05, w * .58, "#efeef2", { ...serif, weight: 400 }); box("#d9dbe8", w * .13, h * .57, w * .74, 1.4); box("#d9dbe8", w * .13, h * .655, w * .74, 1.4); }, 0, 1],
};

const SEED = 13;
export function build(K, T) {
  // (its own dice, not the kit's, so what's built before it changes nothing here. SEED is the first number where no two cut-outs end up on the same plane, at any graphics level: if you move something and
  // tools/test-inverloch-glade-bush.mjs says two do, try the next)
  let dice = SEED; const rnd = () => (dice = dice * 16807 % 2147483647) / 2147483647, { ground, small, rgb } = K, B = bits(K), pick = L => L[Math.floor(rnd() * L.length)], span = (a, b) => a + rnd() * (b - a), up = ([x, z], h) => [x, ground(x, z) + h, z];
  // along a line: a spot about every `step` metres, which way it runs there, and how far along it is
  const walk = (pts, step, f, from = step / 2) => { let left = from, s = 0; for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]); if (!(Q.L > .01)) continue; while (left <= Q.L) { f(Q.at(left), Q.n, Q.u, s + left); left += step; } left -= Q.L; s += Q.L; } };

  // ==== the ground: leaf litter along the foot of the bush and down both sides of the tracks, then the tracks on it. (Track 1's own sand is the town's path, so its litter keeps to either side)
  // (a strip whose pieces meet at the bends: from `o0` to `o1` metres to the right of a line)
  const ribbon = (kind, pts, o0, o1, h = 0) => { const A = beside(pts, o0), C = beside(pts, o1); for (let i = 0; i + 1 < pts.length; i++) K.lay(kind, [A[i], A[i + 1], C[i + 1], C[i]], h); };
  for (const f of FACES) if (!f.way) ribbon("bark", f.on, -1.1, .65);
  ribbon("bark", OLD.slice(2, 10), .88, 2.9); ribbon("bark", OLD.slice(5, 10), -.88, -2.9);
  K.lay("bark", [[8.4, -169.6], [9.6, -164.6], [27, -166], [30, -169.4], [26.5, -171.8], [16.5, -169.6]], 0);
  ribbon("bark", TRACK, -2.8, 2.8); ribbon("bark", BEACH.slice(5), -2.6, 1.7); K.lay("bark", [[-19.2, -128.6], [-16.2, -130.4], [-12, -128.6], [-8.6, -127], [-4.6, -126], [1, -125], [1, -120.8], [-4.4, -120.8], [-10.6, -120.9], [-11.6, -124], [-14.4, -125.2], [-16.6, -124]], 0);
  K.lay("bark", [[-16.9, -124.1], [-14.2, -125.4], [-11.9, -124.4], [-10.75, -121], [-11.4, -118.2], [-17.4, -117.4], [-20.4, -119.6]], 0); K.lay("bark", [[59.2, -129.8], [64.8, -129.4], [64.8, -126.3], [59.4, -126.8]], 0);
  ribbon("sand", BEACH.slice(0, 4), -1, 1, .014); ribbon("sand", BEACH.slice(5), -.88, .88, .014); ribbon("sand", TRACK, -.95, .95, .028); K.lay("sand", [[31, -173.6], [33, -175.4], [35.4, -173.4], [35, -171], [33, -171]], .042);
  // the dune in front of the beach path, gone to dry grass
  const DUNE = [[-24, -118.4], [-16.6, -122.8], [-14.2, -124.2], [-11.4, -122.8], [-10.6, -120.6], [-4, -120.2], [14, -120.7], [30, -122.4], [50, -124.1], [56.5, -123.9], [63, -122.9]]; ribbon("dry", DUNE, -.2, 3.1);
  for (const p of Object.values(PADS)) K.lay("concrete", square(p), .03);

  // ==== the bush. What you look at is cut-outs, two triangles each: a row on the line, a higher row behind it, and a dark sheet behind those so you can't see through. Where it's tall, and in the middle,
  // there are plain lumps of leaves (30 triangles) with more cut-outs on the side you see and against the sky
  const TEA = [0x424f30, 0x3b482b, 0x495737], FRESH = [0x49602f, 0x425731], GREY = [0x566049, 0x4d573f], DEEP = 0x12180d, tone = () => { const k = rnd(); return pick(k < .5 ? TEA : k < .82 ? FRESH : GREY); }, SHRUBS = ["tea", "tea", "tea", "tea", "boob", "boob", "boob", "wattle", "salt"], PUFFS = ["puff", "puff", "green"], HIGH = ["puff", "green", "top"];
  // how high the top of it is: wind-cut by the beach, eight metres by the lawn
  const high = (x, z) => x > 64 && z < -170 ? (z < -183 ? 2.9 : 5.4) : 3.4 + 4.6 * Math.max(0, Math.min(1, (-z - 126) / 42)), lumps = [], fits = (x, z, r, far) => gap(x, z) > r + far;
  const lump = (x, z, r, y, h, hex, n = 6) => { K.leaves(x, ground(x, z) + y, z, r, h, hex, { rough: .24, n }); lumps.push([x, z, r]); };
  const SPOTS = [[33.05, -171.2, 1], [32.35, -172.05, .9], [-20.3, -149.4, 1.3], [-20.7, -150.6, 1.1], [...PADS.seat.slice(0, 2), .8]], free = (x, z) => !SPOTS.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]);
  // a cut-out: its foot's middle, the way it faces (turned by `a`), how wide and high, how far its foot is off the ground, and how far its top leans out
  const card = ([x, z], n, w, h, y, name, k, lean = 0, a = (rnd() - .5) * .5, hue = [.885, .96, .85]) => { const m = [n[0] * Math.cos(a) - n[1] * Math.sin(a), n[0] * Math.sin(a) + n[1] * Math.cos(a)], u = [m[1], -m[0]], s = rnd() < .5 ? -1 : 1, g = ground(x, z) + y, P = (e, t) => [x + u[0] * w / 2 * e * s + m[0] * lean * t, g + h * t, z + u[1] * w / 2 * e * s + m[1] * lean * t]; K.pic(name, P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), name === "straw" ? k : (q => hue.map((c, i) => q * c * (i === 1 ? 1 : span(.93, 1.07))))(k * (1 - .27 * (HIGH.includes(name) ? Math.abs(m[1]) * .8 : Math.max(0, -m[1]))))); };
  // the top of a lump against the sky, and bushes on the side of it that faces `dir`
  const crest = (x, z, r, y, k = span(.8, 1.05)) => { const a = rnd() * 3.14; for (const e of [0, 1.5]) card([x + span(-.3, .3), z + span(-.3, .3)], [Math.cos(a + e), Math.sin(a + e)], r * span(1.7, 2.1), r * span(1, 1.25), y, "top", k); };
  const front = (x, z, r, y0, y1, dir, rows) => { for (let j = 0; j < rows; j++) for (const a of small ? [-.6, .6] : j ? [-.75, .2, 1] : [-1.1, -.1, .9]) { const t = dir + a + span(-.15, .15), m = [Math.cos(t), Math.sin(t)], R = r * (j ? .84 : 1.02), h = (y1 - y0) / (rows > 1 ? 1.6 : 1); card([x + m[0] * R, z + m[1] * R], m, r * span(1.5, 1.9), h * span(.92, 1.1), y0 + j * h * .58 + span(-.25, .2), pick(PUFFS), span(.74, 1), -r * (j ? .4 : .2), 0); } };
  for (const f of FACES) {
    // (along a track they stand across it by turns, or you'd look along their edges as you walk)
    const step = (f.way ? 1 : 1.35) * (small ? 1.25 : 1), turn = i => (i % 2 ? 1 : -1) * (f.way ? span(.35, .85) : span(.1, .5)), whole = f.on.slice(1).reduce((n, p, i) => n + line(f.on[i], p).L, 0), from = f.from ?? step / 2; let i = 0;
    walk(f.on, step, (p, n) => { const o = span(-.4, .02), q = [p[0] + n[0] * o, p[1] + n[1] * o]; i++; if (gap(...q) < 1.45 || !free(...q)) return; card(q, n, span(1.9, 2.7), span(1.35, 2), -.12, pick(SHRUBS), span(.75, 1.05), 0, turn(i)); }, from);
    walk(f.on, step * 1.2, (p, n) => { const o = -.5 - rnd() * .5, q = [p[0] + n[0] * o, p[1] + n[1] * o]; i++; if (gap(...q) < 1.6 || !free(...q)) return; card(q, n, span(2.2, 3), span(1.6, 2.3), span(.95, 1.6), pick(SHRUBS), span(.7, 1), f.way ? .3 : 0, turn(i)); }, from);
    // (the sheet follows the face's own corners, and stops short where a track goes in)
    { const S = beside(f.on, -1.25), [m0, m1] = f.mouth || [0, 0]; let l = 0; for (let j = 0; j + 1 < S.length; j++) { const Q = line(S[j], S[j + 1]), k = Math.ceil(Q.L / 3); for (let c = 0; c < k; c++, l += Q.L / k) { const a = Q.at(Q.L * c / k), b = Q.at(Q.L * (c + 1) / k), h = span(2.1, 2.6); if (l < (f.from || (m0 ? 2.4 : 0)) || m1 && l + Q.L / k > whole - 2 || gap(...a) < 1.7 || gap(...b) < 1.7) continue; K.quad(K.solid, up(a, -.2), up(b, -.2), up(b, h), up(a, h), rgb(DEEP)); } } walk(f.on, 2.7, (p, n) => { const q = [p[0] - n[0] * 1.7, p[1] - n[1] * 1.7]; if (gap(...q) > 2.2) K.post(...q, 1.25); }, f.from ?? 1.7); }
    if (f.low) { walk(f.on, 2.6, (p, n) => crest(p[0] - n[0] * 1.6, p[1] - n[1] * 1.6, 1.5, 1.7)); continue; }
    walk(f.on, small ? 3.8 : 3.2, (p, n) => { const r = span(1.9, 2.4), o = -r - (f.tall ? .9 : 1.5), x = p[0] + n[0] * o, z = p[1] + n[1] * o, H = high(x, z); if (!fits(x, z, r, .5) || !inBush(x, z)) return; const y = Math.max(2.3, H * .6), h = Math.max(1.5, H * .32); lump(x, z, r * .88, y - .15, h * .92, tone()); front(x, z, r, 1.7, y + h * .95, Math.atan2(n[1], n[0]), f.tall ? 2 : 1); crest(x, z, r, y + h * .25); }, from);
  }
  const nearest = (x, z) => { let best = [99, 0]; for (const f of FACES) if (!f.way) for (let i = 0; i + 1 < f.on.length; i++) { const Q = line(f.on[i], f.on[i + 1]), p = Q.at(Math.max(0, Math.min(Q.L, Q.from(x, z)[0]))), d = Math.hypot(p[0] - x, p[1] - z); if (d < best[0]) best = [d, Math.atan2(p[1] - z, p[0] - x)]; } return best; };
  // a bush by itself: three cut-outs through one another, and more round it
  const alone = (x, z, r, h) => { const a = rnd() * 3, name = pick(["tea", "tea", "boob"]); for (let i = 0; i < 3; i++) card([x, z], [Math.cos(a + i * 1.05), Math.sin(a + i * 1.05)], r * span(2.2, 2.7), h * span(1.25, 1.5), -.15, name, span(.72, .9), 0, 0); for (let i = 0; i < 4; i++) { const t = a + .5 + i * 1.57, m = [Math.cos(t), Math.sin(t)]; card([x + m[0] * r * .6, z + m[1] * r * .6], m, r * span(1.4, 1.8), h * span(.8, 1.1), -.15, i % 2 ? name : pick(SHRUBS), span(.8, 1.05), 0, span(-.3, .3)); } lumps.push([x, z, r]); K.post(x, z, r * .7); };
  // then the middle of it: big crowns, close enough that hardly any ground shows between them from above
  for (const ring of Object.values(BUSH)) { const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), step = small ? 4.9 : 4.4; let j = 0;
    for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += step * .87, j++) for (let x = Math.min(...xs) + (j % 2) * step / 2; x < Math.max(...xs); x += step) { const X = x + (rnd() - .5) * 2, Z = z + (rnd() - .5) * 2, squat = high(X, Z) < 3, r = squat ? 1.7 : span(2.7, 3.6); if (!inside(ring, X, Z) || toLine([...ring, ring[0]], X, Z) < r * .75 || !fits(X, Z, r, .9) || lumps.some(l => Math.hypot(l[0] - X, l[1] - Z) < (l[2] + r) * .5)) continue; if (squat) { alone(X, Z, r, 2.4); continue; } const H = high(X, Z) + span(-.5, .8); const [d, dir] = nearest(X, Z), shown = d < r + (X > 64 ? 7 : 2.6); lump(X, Z, shown ? r * .86 : r, H * .6, H * .4, tone()); if (shown) front(X, Z, r, 1.4, H, dir, H > 5 ? 2 : 1); crest(X, Z, r, H * .7); K.post(X, Z, r * .4); } }
  for (const ring of Object.values(BUSH)) { const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]); for (let z = Math.min(...zs) + 2; z < Math.max(...zs); z += 1.9) for (let x = Math.min(...xs) + 2; x < Math.max(...xs); x += 1.9) { if (!inside(ring, x, z) || toLine([...ring, ring[0]], x, z) < 2.6 || !fits(x, z, 2, .9) || lumps.some(l => Math.hypot(l[0] - x, l[1] - z) < l[2] * .8 + 1)) continue; const H = high(x, z); if (H < 3) { alone(x, z, 1.5, 2.3); continue; } lump(x, z, span(2, 2.5), H * .55, H * .38, tone(), 5); } }
  for (const [x, z, r, d] of [[62.9, -133.6, 2.2, 3.14], [63.3, -130.2, 2, 2.2]]) { lump(x, z, r * .86, 2.3, 1.7, tone()); front(x, z, r, 1.3, 4.2, d, 2); crest(x, z, r, 2.9); }
  // the tunnel: the bush meets overhead on track 1, a clump right across it every couple of metres and a lump inside each, so there's a roof when you look up
  walk([[-17.7, -149.2], [-15.1, -143.5], [-16.7, -131]], 2.2, ([x, z], n, u) => { const o = span(-.3, .3), X = x + n[0] * o, Z = z + n[1] * o; K.leaves(X, ground(x, z) + 3.7, Z, span(1.7, 2), .8, pick(TEA), { n: 6, rough: .2 }); card([X, Z], u, span(4.6, 5.4), span(2.3, 2.7), 2.35, pick(PUFFS), span(.75, .95), 0, span(-.12, .12)); for (const s of [-1, 1]) card([X + n[0] * s * 1.7 + u[0] * .9, Z + n[1] * s * 1.7 + u[1] * .9], u, 2.4, 2.4, 1.7, pick(PUFFS), span(.7, .95), 0, s * .5); });
  // in the corners where two faces meet. Then the other side of the beach path: a big one in its own corner of the fence, more along the dune, and dry grass
  for (const q of [[-15, -148.6, 1.7, 3], [-13.6, -147.4, 1.6, 3.2], [-22, -147.6, 1.8, 3.3], [-19.9, -146.4, 1.4, 3], [-24.6, -150, 1.6, 2.9], [-19.9, -127.8, 1.5, 3], [-85, -155.2, 1.7, 2.9], [-84.8, -114.4, 1.6, 2.7], [-38.2, -114, 1.4, 2.3], [28.4, -167.4, 1.3, 2.6], [31.2, -168.9, 1.2, 2.7], [37.8, -173.6, 1.2, 2.6], [-13.6, -121.9, 2, 2.9], [-15.6, -119.4, 1.9, 2.3], [-22, -116.4, 1.7, 1.5], [-26.5, -114.8, 1.5, 1.4], [-3, -118.7, 1.6, 1.8], [1.2, -118.9, 1.8, 2], [4.6, -118.8, 1.5, 1.7], [20.5, -120, 1.3, 1.8], [32.6, -120.4, 1.7, 2.2], [36.4, -121, 1.4, 1.8], [45.4, -122, 1.8, 2.4], [49.4, -122.2, 1.5, 2], [52.6, -121.6, 1.3, 1.6]]) alone(...q);
  walk(beside(DUNE, 1), small ? 1.5 : 1, (p, n) => { for (let i = 0; i < 2; i++) { const o = span(-.3, 2), q = [p[0] + n[0] * o + rnd() - .5, p[1] + n[1] * o]; card(q, [0, 1], span(1.2, 1.9), span(.42, .68), -.05, "straw", span(.85, 1.1), 0, rnd() * 3.14); } });

  // ==== fences. Grey sawn rails on the beach's side, two of them
  const GREY_WOOD = 0x85827a, rail = (a, b, h, t, tall, hex) => K.beam(up(a, h), up(b, h), t, hex, span(.92, 1.06), tall);
  const sawn = (pts, last = true) => { const P = []; for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]), n = Math.max(1, Math.round(Q.L / 2.35)); for (let j = 0; j < n; j++) P.push([Q.at(Q.L * j / n), Q.u]); } P.push([pts.at(-1), P.at(-1)[1]]); P.forEach(([p, u], i) => { if (i < P.length - 1 || last) K.box(p, u, .13, 1.4, .1, ground(...p) - .32, GREY_WOOD, span(.88, 1.02)); if (!i) return; const o = P[i - 1][0], Q = line(o, p); for (const h of [.46, .94]) rail(Q.at(0, .075), Q.at(Q.L, .075), h, .024, .07, GREY_WOOD); K.wallIn([Q.at(0, -.08), Q.at(Q.L, -.08), Q.at(Q.L, .1), Q.at(0, .1)]); }); };
  sawn([[-37.6, -110.5], [-31, -113.2], [-30.5, -117], [-25.4, -119.1], [-16.9, -124.1], [-14.2, -125.4], [-11.9, -124.4], [-10.75, -121], [-5, -120.85], [0, -120.95], [6, -120.85], [14, -121.35], [22, -122.15], [30, -123.05], [40, -124.05], [50, -124.75], [56.5, -124.55], [63, -123.6]], false);
  // and behind the lookout, with a seat along it
  const NORTH = [[-1.2, -124], [-4.6, -124.35], [-8.6, -125.4], [-11.6, -126.9]]; sawn(NORTH);
  // log rails on round posts, wires under them
  const LOG = 0x9a8f7c, post = ([x, z], h = 1.05, r = .078) => K.pole(x, z, ground(x, z) - .25, ground(x, z) + h, r, LOG);
  const wire = (a, b, h) => { const A = up(a, h), C = up(b, h); K.quad(K.solid, A, C, [C[0], C[1] + .012, C[2]], [A[0], A[1] + .012, A[2]], rgb(0xa9adab)); };
  const logs = (pts, every = 2.9, rails = true) => { const P = []; for (let i = 0; i + 1 < pts.length; i++) { const Q = line(pts[i], pts[i + 1]), n = Math.max(1, Math.round(Q.L / every)); for (let j = 0; j < n; j++) P.push(Q.at(Q.L * j / n)); } P.push(pts.at(-1)); P.forEach((p, i) => { post(p); if (!i) return; const o = P[i - 1]; if (rails) K.limb(up(o, .9), up(p, .9), .062, .056, LOG, span(.92, 1.08)); for (const h of rails ? [.28, .56] : [.3, .6, .88]) wire(o, p, h); const Q = line(o, p); K.wallIn([Q.at(0, -.08), Q.at(Q.L, -.08), Q.at(Q.L, .08), Q.at(0, .08)]); }); };
  logs([[-11.6, -126.9], [-15.3, -128.7], [-15.6, -131.2]]); logs([[-15.6, -131.2], [-13.9, -143.3], [-14.6, -146.6]], 4, false); logs([[-17.6, -146.4], [-16.5, -143.6], [-18.6, -127.4]], 4, false); logs([[-17.6, -146.4], [-20.2, -149.2], [-23.4, -152.6]]);
  logs(back(beside(TRACK.slice(1, 8), 1.3)), 3, false); logs(beside(TRACK.slice(1, 8), -1.3), 3, false); logs(back(beside(TRACK.slice(7, 14), 1.3))); logs(beside(TRACK.slice(7, 15), -1.3)); logs([beside(TRACK, 1.3)[13], beside(TRACK, 1.3)[14], [55.6, -127.4]]);
  logs(beside(BEACH, -1.25).slice(6, 13), 4.6, false);
  // the tracks' timber edges, and three sleepers across the steps down to the beach path
  for (const o of [-1.02, 1.02]) K.edge(beside(TRACK.slice(3, 11), o), .05, .05, 0x8f8372); { const Q = line(TRACK[13], TRACK[15]); for (const k of [.12, .42, .72]) K.beam(up(Q.at(Q.L * k, -.96), .03), up(Q.at(Q.L * k, .96), .03), .06, 0xa79a86, 1, .07); }

  // ==== the lookout: a flat deck, tipped the way the land goes and just clear of it all over, boards across it, and a seat along its fence. You stand on it
  { const L = []; for (let x = -11.1; x < -4.6; x += .55) for (let z = -124.9; z < -121; z += .55) if (inside(DECK, x, z)) L.push([x, z, ground(x, z)]); for (const q of DECK) L.push([...q, ground(...q)]);
    const mid = [0, 1, 2].map(i => L.reduce((n, q) => n + q[i], 0) / L.length), sum = (i, j) => L.reduce((n, q) => n + (q[i] - mid[i]) * (q[j] - mid[j]), 0), xx = sum(0, 0), xz = sum(0, 1), zz = sum(1, 1), xy = sum(0, 2), zy = sum(1, 2), det = xx * zz - xz * xz, sx = (xy * zz - zy * xz) / det, sz = (zy * xx - xy * xz) / det, slope = (x, z) => sx * (x - mid[0]) + sz * (z - mid[1]), lift = Math.max(...L.map(q => q[2] - slope(q[0], q[1]))) + .07, y = (x, z) => lift + slope(x, z);
    const top = x => x < -8.4 ? -124.3 - (x + 11.2) / 2.8 * .6 : -124.9 + (x + 8.4) / 3.7 * 1, W = [0x8d867a, 0x979084, 0x827b70, 0x9b9589], at = (p, h = 0) => [p[0], y(...p) + h, p[1]]; for (let x = -10.9; x < -4.9; x += .175) K.quad(K.solid, ...[[x, -121.08], [x + .165, -121.08], [x + .165, top(x + .08)], [x, top(x + .08)]].map(p => at(p)), rgb(W[Math.floor(rnd() * 4)], .8 + rnd() * .12));
    const R = [[-10.95, -121.06], [-4.86, -121.06], [-4.86, -123.98], [-8.4, -124.94], [-10.95, -124.4]]; R.forEach((p, i) => K.beam(at(p, -.09), at(R[(i + 1) % 5], -.09), .02, 0x7d766a, 1, .08)); K.floor(R, y);
    const Q = line([-5.2, -124.1], [-8.3, -124.9]), h = y(...Q.at(Q.L / 2)); for (const o of [.16, .33]) K.box(Q.at(Q.L / 2, -o), Q.u, 3, .05, .15, h + .42, 0x9a9488, span(.95, 1.05)); for (const u of [.35, Q.L - .35]) K.box(Q.at(u, -.25), Q.u, .1, .5, .3, h - .08, 0x857e72); K.wallIn([Q.at(0, -.05), Q.at(Q.L, -.05), Q.at(Q.L, -.42), Q.at(0, -.42)]);
    // the post with a cradle for your phone, so everyone takes the same photo of the beach
    const p = [-7.8, -120.8], g = ground(...p); K.box(p, [1, 0], .1, .5, .1, g + .8, GREY_WOOD); K.box([p[0], p[1] + .02], [1, 0], .17, .13, .03, g + 1.3, 0xa9afb1); }

  // ==== signs: the beach's own, at the start of each track (the same as the yacht club's), and the festival's board up by the road
  const beach = (x, z, n) => { const g = ground(x, z), d = [n[1], -n[0]]; K.box([x - n[0] * .07, z - n[1] * .07], d, .16, 2, .1, g - .2, 0x55706f); K.board("yacht.beach", [x - d[0] * .31, z - d[1] * .31], [x + d[0] * .31, z + d[1] * .31], .9, 2.12, { post: null, back: 0x55706f }); K.post(x, z, .16); };
  { const n = [-.62, -.785], d = [n[1], -n[0]], p = [32.35, -172.05], g = ground(...p); beach(33.05, -171.2, n); K.pole(p[0], p[1], g - .2, g + 1.1, .085, LOG); const F = K.on([p[0] - d[0] * .065, p[1] - d[1] * .065], [p[0] + d[0] * .065, p[1] + d[1] * .065], g); F.pic("no29", 0, .13, .74, .87, .092); K.post(...p, .1); }
  beach(-20.3, -149.4, [.1, -.995]);
  { const n = [-.588, -.809], d = [n[1], -n[0]], g = ground(...BOARD), a = [BOARD[0] - d[0] * .6, BOARD[1] - d[1] * .6], b = [BOARD[0] + d[0] * .6, BOARD[1] + d[1] * .6]; K.board("festival", a, b, .72, 2.52, { post: 0xe9e9e6, r: .045, back: 0x9fa2a3, inset: .08 }); K.wallIn([a, b, [b[0] - n[0] * .12, b[1] - n[1] * .12], [a[0] - n[0] * .12, a[1] - n[1] * .12]]); }

  // ==== the lawn's edge: logs laid along it, tables and a seat on their pads, four posts, the bins' row, and the drains' grates
  FACES.forEach((f, i) => { if (!f.log) return; walk(beside(f.on, .55), i ? 6.4 : 11, (p, n, u) => { const l = span(1.5, 2.2), t = span(-.12, .12), d = [u[0] - n[0] * t, u[1] - n[1] * t], a = [p[0] - d[0] * l, p[1] - d[1] * l], b = [p[0] + d[0] * l, p[1] + d[1] * l]; if (gap(...a) < 1.8 || gap(...b) < 1.8) return; K.limb(up(a, .07), up(b, .07), .1, .085, pick([0xa99d8b, 0x978b79, 0xb3a896])); }, 2.5); });
  B.table(PADS.two[0], PADS.two[1], PADS.two[2], { wood: 0x6d5a49, leg: 0x4a3f36 }); B.table(PADS.three[0], PADS.three[1], PADS.three[2], { wood: 0x6d5a49, leg: 0x4a3f36 }); K.seat(PADS.seat[0], PADS.seat[1], PADS.seat[2], { hex: 0x5a463c, leg: 0x2b2c2e, l: 1.9 });
  for (const [a, b] of [[-.32, -.18], [.3, -.26], [-.24, .26], [.34, .2]]) { const p = [44.9 + a, -181.4 + b]; K.pole(p[0], p[1], ground(...p) - .2, ground(...p) + 1.05, .055, 0x8f8574); } K.wallIn([[44.5, -181.8], [45.3, -181.8], [45.3, -181], [44.5, -181]]);
  for (let i = 0; i < 8; i++) { const Q = line([62.6, -181.7], [67.4, -184.1]); K.wheelie(...Q.at(.3 + i * .67), Math.atan2(Q.u[1], Q.u[0]), i % 3 === 1 ? 0xc8383a : 0xe0ab2c, 0x3a3f3e); } K.wallIn([[62.4, -182], [67.6, -184.6], [67.2, -183.6], [62.6, -181.3]]);
  for (const [x, z, turn, l, d] of [[-13.2, -155.8, 1.1, 1.15, .62], [78.8, -192.7, .4, .75, .6]]) { const S = square([x, z, turn, l + .24, d + .24]); K.lay(0x9b958a, S, .022); K.lay(0x33383a, square([x, z, turn, l, d]), .036); for (let i = 0; i < 9; i++) { const o = (i - 4) * l / 9, c = Math.cos(turn), s = Math.sin(turn); K.lay(0x8b9294, square([x + c * o, z + s * o, turn, l / 24, d]), .05); } }
  // timber bollards down the footpath's edge, off The Esplanade
  walk([[98.6, -191.9], [84.2, -197.6], [78.6, -201], [58.8, -212.4]], 3.1, ([x, z]) => { K.pole(x, z, ground(x, z) - .2, ground(x, z) + .85, .085, 0x7d7263); K.post(x, z, .12); });

  // ==== the trees that stand out: the big dark pine and the old bare one on the lawn's west side, the gum over the tables, the one leaning out by them, and the tea-trees behind the Soundshell. Each clump is a lump
  // with two cut-outs through it
  const clump = (x, y, z, r, h, hex, k, name = "top") => { K.leaves(x, y, z, r * .68, h * .68, hex, { n: small ? 5 : 6, rough: .26 }); const a = rnd() * 3.14, g = y - ground(x, z); for (const e of [0, 1.4]) card([x, z], [Math.cos(a + e), Math.sin(a + e)], r * span(2.3, 2.7), h * span(1.9, 2.3), g - h * .95, name, k * span(.9, 1.1), 0, 0); };
  const trunk = (p, r, h, hex) => { const g = ground(...p); K.limb([p[0], g - .3, p[1]], [p[0] + .15, g + h * .5, p[1]], r * 1.15, r * .92, hex); K.limb([p[0] + .15, g + h * .5, p[1]], [p[0] + .1, g + h, p[1] + .1], r * .92, r * .7, hex); K.post(...p, r * 1.2); return g; };
  const tree = ([x, z], h, spread, { bark, leaf, trunks = 2, clumps = 12, r = .2, from = .42, k = .95, fat = 1 }) => { const g = ground(x, z), tops = []; for (let i = 0; i < trunks; i++) { const a = i / trunks * 6.28 + rnd(), d = spread * span(.18, .34), y = h * (from + span(.08, .22)), m = [x + Math.cos(a) * d * .35, g + y * .55, z + Math.sin(a) * d * .35], t = [x + Math.cos(a) * d, g + y, z + Math.sin(a) * d]; K.limb([x + Math.cos(a) * r * .5, g - .2, z + Math.sin(a) * r * .5], m, r, r * .74, bark); K.limb(m, t, r * .74, r * .46, bark); tops.push(t); }
    for (let i = 0; i < clumps; i++) { const f = i / clumps, a = i * 2.4 + rnd() * .5, d = spread * .74 * Math.sqrt(Math.max(.05, 1 - (f - .2) ** 2 / .75)) * (i % 3 ? .86 : .4), y = h * (from + (1 - from) * (.2 + .66 * f)), s = spread * span(.3, .4) * (1 - f * .2) * fat, e = [x + Math.cos(a) * d, g + y, z + Math.sin(a) * d]; if (i % 2 === 0) K.limb(tops[i % tops.length], e, r * .36, r * .12, bark, .92); clump(...e, s, s * .72, pick(leaf), k); } K.post(x, z, r * 1.6); };
  { const p = TREES.pine, g = trunk(p, .42, 5.6, 0x5b4d42), n = small ? 13 : 17; for (let i = 0; i < n; i++) { const f = i / n, a = i * 2.4, d = 5.4 * Math.sqrt(1 - f) * (i % 3 ? 1 : .45), r = 3 - f * 1.1; clump(p[0] + Math.cos(a) * d, g + 4.9 + f * 9.4, p[1] + Math.sin(a) * d, r, r * .74, pick([0x2f3d28, 0x283522, 0x36442c]), .62); } }
  { const p = TREES.old, g = trunk(p, .55, 4, 0x6b5f55), stem = [[p[0] + .1, g + 3.9, p[1] + .1], [p[0] + .5, g + 7.2, p[1] - .3], [p[0] + .2, g + 10.4, p[1] + .2]]; K.limb(stem[0], stem[1], .38, .27, 0x776b60); K.limb(stem[1], stem[2], .27, .14, 0x7a6e63);
    for (const [h, n, l0, l1, y0, y1] of [[0, 5, 5, 6.6, .9, 2.6], [1, 4, 4.2, 5.4, 1.4, 3], [2, 3, 2.2, 3, 1.4, 2.6]]) for (let i = 0; i < n; i++) { const a = i / n * 6.28 + h * .9 + rnd() * .5, l = span(l0, l1), y = span(y0, y1), o = stem[h], k = [o[0] + Math.cos(a) * l * .5, o[1] + y * .32, o[2] + Math.sin(a) * l * .5], e = [o[0] + Math.cos(a + .22) * l, o[1] + y, o[2] + Math.sin(a + .22) * l], t = [k[0] + Math.cos(a - .7) * l * .42, k[1] + y * .7, k[2] + Math.sin(a - .7) * l * .42]; K.limb(o, k, .22 - h * .04, .14 - h * .02, 0x776b60); K.limb(k, e, .14, .05, 0x7f746a); K.limb(k, t, .1, .04, 0x7f746a); for (const q of [e, t]) { const b = rnd() * 3; for (const c of [0, 1.5]) card([q[0], q[2]], [Math.cos(b + c), Math.sin(b + c)], span(2.4, 3.4), span(1.4, 2), q[1] - ground(q[0], q[2]) - .8, "top", span(.75, 1)); } } }
  tree(TREES.gum, 14.6, 7.2, { bark: 0x8b7a69, leaf: [0x44532f, 0x3b4928, 0x4d5c38], trunks: 3, clumps: small ? 15 : 22, r: .42, k: .85 });
  tree(TREES.entrance, 9.4, 4.4, { bark: 0x7b5f4c, leaf: [0x424f30, 0x4b5936], clumps: small ? 9 : 12, r: .26 });
  { const [x, z] = TREES.leaning, g = ground(x, z), a = [x + .8, g + 1.7, z - .2], b = [x + .2, g + 3, z + .5]; K.limb([x, g - .2, z], a, .17, .13, 0x9a8a78); K.limb(a, b, .13, .09, 0x9a8a78); K.limb(a, [x + 2, g + 2.9, z - .8], .1, .05, 0x9a8a78); K.post(x, z, .22); for (const [i, j, y, r] of [[-2.1, .5, 3.5, 1.9], [.1, -1.1, 4.1, 2], [2.4, -1.1, 3.8, 1.9], [1.3, 1.6, 3.4, 1.8], [-3.8, -.6, 2.7, 1.5], [4.1, .4, 2.8, 1.5], [.3, .4, 5, 1.6], [-.6, 2.2, 2.8, 1.4]]) { const q = rnd() * 3; for (let e = 0; e < 3; e++) card([x + i, z + j], [Math.cos(q + e * 1.05), Math.sin(q + e * 1.05)], r * span(1.7, 2.1), r * span(1, 1.3), y - r * .7, e ? "top" : "green", span(1, 1.25), 0, 0, [1.2, 1.06, .62]); } }
  for (const [x, z, h, w] of [[8.4, -163.2, 9.2, 3.6], [15.4, -162.4, 8.6, 3.3], [23.6, -162.6, 9, 3.4], [2.2, -159.4, 8.4, 3.4]]) tree([x, z], h, w, { bark: 0x8f7f6d, leaf: [0x424f30, 0x39462a, 0x4a5a35], trunks: 3, clumps: small ? 7 : 9, r: .17, fat: 1.1 });
}
