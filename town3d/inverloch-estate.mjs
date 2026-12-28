// Inverloch's industrial estate: Cashin, Bear, McIntosh and Dixon Streets, from Wonthaggi Road down (Ash, 24 December 2026, with a picture from Sky view: "Add a bit
// more detail to this area of Inverloch without adding too much load time or lag. Look for businesses, and other key things"). It was bare pale ground with
// the model's own two-storey blocks and little houses standing in for the sheds.
//
// Where things stand: OpenStreetMap's outlines (ODbL) and Microsoft's building footprints (CDLA Permissive 2.0), both already in town.json. Six that neither has are placed by
// eye (EYE and STORE, below). What they look like: looked at in Google Street View, October 2025, and from overhead, then drawn by hand. Nothing is traced, no picture of anyone's is in
// here, and names are in plain lettering, not logos. Who is where was checked against each business's own site or a local directory on 24 December 2026 (README, "the
// industrial estate"). Heights, doors, what's in the yards and which cars are parked are guesses.
//
// The streets are nearly square to each other, so everything's laid out on them: u, metres east of the middle of Cashin Street; v, metres south of its corner with Wonthaggi
// Road. Bear Street is at u 138.5, McIntosh Street at v 182.5 and Dixon Street at v 404.
//
// Kept light: every wall, roof and roller door is one piece with one small ribbed picture, the signs share another, and the ground is four flat pieces.
const O = [-1114.9, -999.6], C = .99138, S = .13105;
export const at = (u, v) => [O[0] + C * u - S * v, O[1] + S * u + C * v];
export const uv = (x, z) => { const a = x - O[0], b = z - O[1]; return [a * C + b * S, b * C - a * S]; };

// ---- the sheds. r: [west, east, north, south]; h: to the eaves; rise: from there to the ridge, which runs along `ridge` (u or v); doors: [side, from, to, how high, colour];
// glass: [side, from, to, sill, head]. A side is n, s, e or w, and from and to are along it, in u or v
const CREAM = 0xe2d3ac, GREEN = 0x4d7a5c, STEEL = 0xc3c7c4, WHITE = 0xe8e8e3, DARK = 0x4a5258, NAVY = 0x46607c, ZINC = 0xb9c0c1, DOOR = 0xe6dfcc;
const row = (side, a, b, n, w, h, c) => Array.from({ length: n }, (_, i) => { const m = a + (b - a) * (i + .5) / n; return [side, m - w / 2, m + w / 2, h, c]; });
export const SHEDS = {
  behindMarine: { r: [70.2, 80, 37, 58.6], h: 4.4, rise: .9, ridge: "v", wall: STEEL, roof: 0xdadcd9, doors: [["s", 72.6, 77.4, 3.6, WHITE]] },
  yamaha: { r: [88.3, 113.7, 64.7, 77.4], own: true },
  lots25: { r: [76, 118.1, 85.4, 97.4], own: true },
  shed101: { r: [59.1, 72, 108.4, 116.7], h: 3.2, rise: .8, ridge: "u", wall: STEEL, roof: ZINC, doors: [["s", 61, 64, 2.6, WHITE], ["s", 66, 69, 2.6, WHITE]] },
  red76: { r: [42.4, 60.7, 120.7, 129.9], h: 3.3, rise: .9, ridge: "u", wall: 0x9a5648, roof: 0x8f4a40, doors: [["w", 122, 125, 2.7, 0xb06a5a], ["s", 46, 49, 2.7, 0xb06a5a], ["s", 53, 56, 2.7, 0xb06a5a]] },
  invisage: { r: [15.5, 33.6, 123.2, 133.2], h: 3.5, rise: .4, ridge: "u", wall: WHITE, roof: 0xdcdedb, front: ["w", 1.0, 0x33302f], glass: [["w", 124.4, 129.6, .5, 2.6], ["w", 130.3, 131.9, .1, 2.6]] },
  sheds74: { r: [15, 57.4, 142, 152.2], h: 3.6, rise: 1.1, ridge: "u", wall: 0x8fa28e, roof: ZINC, doors: [["n", 26, 29, 2.9, 0xc8cfc4], ["n", 37, 40, 2.9, 0xc8cfc4], ["n", 48, 51, 2.9, 0xc8cfc4]], glass: [["w", 143.6, 146, .9, 2.4], ["n", 18, 22, .2, 2.4]] },
  mcA: { r: [57.9, 64.1, 156.1, 171], h: 3, rise: .5, ridge: "v", wall: DARK, roof: 0x6e767a },
  mcB: { r: [68.2, 75.6, 154.8, 169.2], h: 2.8, rise: .35, ridge: "v", wall: 0xc9b48a, roof: 0xcfd2cd, doors: row("e", 155.2, 168.8, 5, 2.1, 2.2, 0x9aa1a4) },
  mcC: { r: [81.2, 91, 154, 169.2], h: 2.8, rise: .35, ridge: "v", wall: 0xc9b48a, roof: 0xcfd2cd, doors: row("w", 154.4, 168.8, 5, 2.1, 2.2, 0x9aa1a4) },
  self15: { r: [67.1, 118.05, 196.8, 206.5], own: true },
  cream13: { r: [91.5, 116.6, 214.4, 224.2], h: 3.8, rise: .9, ridge: "u", wall: CREAM, roof: 0xe6e2d4, doors: [["e", 217.4, 221.6, 3.2, WHITE]], glass: [["e", 222.4, 223.4, .1, 2.1]] },
  cream11: { r: [89, 118, 231.6, 240.7], h: 4, rise: 1, ridge: "u", wall: 0xe0c98f, roof: 0xe0d6b8, doors: [["e", 233, 238.6, 3.5, 0xe6cd8d]] },
  brick9: { r: [83.6, 109.2, 248.2, 261.6], h: 3.7, rise: .9, ridge: "u", wall: STEEL, roof: ZINC, front: ["e", 0, 0x9a6350], doors: [["e", 250.4, 254.7, 3.1, 0xece4da], ["e", 255.1, 259.4, 3.1, 0xece4da]] },
  white68: { r: [19, 44.9, 230.3, 242.5], h: 4.4, rise: .9, ridge: "u", wall: WHITE, roof: 0xe4e6e3, doors: [["w", 232.4, 236.6, 3.7, 0xd3d6d4]] },
  rear64: { r: [54.4, 64.6, 245.6, 263.4], h: 3.4, rise: .7, ridge: "v", wall: WHITE, roof: 0xd6d9d6, doors: [["w", 248, 251, 2.7, ZINC], ["w", 256, 259, 2.7, ZINC]] },
  lotsN: { r: [70.1, 119, 267.5, 277.1], h: 3.5, rise: 1.1, ridge: "u", wall: GREEN, roof: ZINC, trim: 0x6f3b33, doors: row("s", 81, 118.4, 12, 2.4, 2.5, DOOR) },
  lotsW: { r: [70.1, 79.8, 277.1, 306.2], h: 3.5, rise: 1.1, ridge: "v", wall: GREEN, roof: ZINC, trim: 0x6f3b33, doors: row("e", 278, 305.4, 9, 2.4, 2.5, DOOR) },
  lotsS: { r: [70.1, 119, 306.2, 315.7], h: 3.5, rise: 1.1, ridge: "u", wall: GREEN, roof: ZINC, trim: 0x6f3b33, doors: row("n", 81, 118.4, 12, 2.4, 2.5, DOOR) },
  lotsMid: { r: [92.9, 117, 286.6, 296.5], h: 2.8, rise: .9, ridge: "u", wall: GREEN, roof: ZINC, trim: 0x6f3b33, doors: [...row("n", 93.4, 116.6, 7, 2.4, 2.4, DOOR), ...row("s", 93.4, 116.6, 7, 2.4, 2.4, DOOR)] },
  units58: { r: [12.1, 62.7, 302.3, 312], h: 3.2, rise: 1.1, ridge: "u", wall: 0x8da491, roof: ZINC, doors: row("s", 15, 62, 14, 2.6, 2.5, 0x5f8a72) },
  units56: { r: [12.1, 62.5, 328, 337.4], h: 3.2, rise: 1.1, ridge: "u", wall: 0x8da491, roof: ZINC, doors: row("n", 15, 62, 14, 2.6, 2.5, 0x5f8a72) },
  talum: { r: [71.1, 117.7, 321.6, 333.6], h: 5.6, rise: 1, ridge: "u", wall: 0xd2cdbf, roof: ZINC, doors: [["e", 323, 327.6, 4.2, 0xe4e2da], ["s", 80, 84.5, 4, 0xe4e2da], ["s", 95, 99.5, 4, 0xe4e2da]], glass: [["e", 329.4, 332.6, .1, 2.3]] },
  bikes54: { r: [15.7, 25.6, 343.4, 349.6], own: true },  // (own: these three are drawn in inverloch-post-office.mjs, from Ash's photos; the other four in inverloch-bear-street.mjs, from Rod's, with STORE)
  post: { r: [11, 22.57, 371.8, 386.1], own: true },
  laAuto: { r: [29.5, 42.8, 352, 382.4], own: true },
  big62: { r: [68.6, 86.6, 344.8, 373.2], h: 7.2, rise: .5, ridge: "v", wall: 0xb9bdbd, roof: 0xe6e8e5, doors: [["s", 78.6, 83.6, 5.2, 0x4d5357]], glass: [["s", 70, 76, 4.6, 6.2]] },
  front62: { r: [68.6, 77.8, 373.2, 384.8], h: 3.6, rise: .2, ridge: "v", wall: 0xd9dbd8, roof: 0xd0d3d1, glass: [["s", 69.6, 76.8, .3, 2.6]] },
  red60a: { r: [90.8, 103.6, 343.4, 361.4], h: 3.4, rise: 1, ridge: "v", wall: 0xd8c7a0, roof: 0x9c4038, doors: [["e", 347, 350, 2.8, 0xe8dcbc], ["e", 354, 357, 2.8, 0xe8dcbc]] },
  red60b: { r: [91, 100.4, 370.4, 384.2], h: 3, rise: 1.1, ridge: "v", wall: 0xb8935a, roof: 0x9c4038, glass: [["s", 92.4, 95, .6, 2.1], ["s", 97, 98.1, .1, 2.1]] },
  // over Bear Street
  rear36: { r: [166.1, 191.8, 14, 23.6], h: 3.6, rise: .9, ridge: "u", wall: DARK, roof: ZINC, doors: [["s", 170, 174, 3, ZINC], ["s", 180, 184, 3, ZINC]] },
  shed34: { r: [159.8, 175, 27.6, 40.2], h: 3.8, rise: .7, ridge: "u", wall: 0xd3d6d2, roof: 0xe9ebe8, doors: [["w", 29, 32.4, 3.2, WHITE], ["w", 34, 37.4, 3.2, WHITE]] },
  back34: { r: [186.4, 196.2, 29.4, 34.8], h: 2.8, rise: .6, ridge: "u", wall: 0xc9ccc7, roof: ZINC },
  cottage32: { r: [154.3, 172, 50.3, 56.6], h: 2.6, rise: 1.4, ridge: "u", wall: 0xeae7de, roof: 0x9aa3a6, trim: 0x2e3336, glass: [["w", 51.2, 53, .7, 2.1], ["w", 54, 55, .1, 2.1]] },
  dark28: { r: [154, 175.4, 68.6, 78.2], h: 3.6, rise: .9, ridge: "u", wall: 0x515a5c, roof: 0xaab1b1, doors: [["w", 70, 74.4, 3, 0xc9ccca]], glass: [["w", 75.6, 76.6, .1, 2.1]] },
  garden: { r: [155.8, 171.4, 106.4, 115.4], h: 3.2, rise: .3, ridge: "u", wall: 0x23272a, roof: 0xb9c0c1, front: ["w", .9, 0x1d2022], glass: [["w", 108, 110.4, .2, 2.2]] },
  gymFront: { r: [151, 154.6, 180, 189.7], own: true },
  osteo: { r: [160.6, 193.6, 198.4, 210.4], h: 4.2, rise: 1, ridge: "u", wall: 0xdfe2e0, roof: 0xe9ebe9 },
  osteoFront: { r: [153.6, 160.6, 199.6, 209.2], h: 3, rise: .3, ridge: "v", wall: 0x8b9498, roof: 0xcdd1d0, glass: [["w", 201, 204.6, .2, 2.3], ["w", 205.2, 206.4, .1, 2.3]] },
  donmix: { r: [159.8, 184, 273.6, 282.8], h: 3.4, rise: .4, ridge: "u", wall: 0xd8cdae, roof: 0xb9beba, glass: [["w", 275, 277, .9, 2], ["n", 163, 166, .9, 2], ["n", 170, 172, .9, 2]] },
  pilates: { r: [153.7, 175.8, 310.6, 318.4], h: 3, rise: .8, ridge: "u", wall: 0x9a6a55, roof: 0xc6cac7, glass: [["w", 312, 314.4, .5, 2.2], ["w", 315.4, 316.5, .1, 2.2]] },
  mech2: { r: [153.8, 177, 324.4, 334], h: 3.8, rise: 1, ridge: "u", wall: 0xcfc19a, roof: 0xd9d6c6, doors: [["w", 326, 330, 3.2, 0xb0593f], ["s", 160, 164, 3.2, 0xdccfa9], ["s", 168, 172, 3.2, 0xdccfa9]] },
  rear2: { r: [183, 202.4, 321.4, 330.4], h: 3.4, rise: .9, ridge: "u", wall: 0xcfc19a, roof: 0xd9d6c6, doors: [["w", 323.4, 327, 2.9, 0xdccfa9]] },
  shed54: { r: [186.8, 205.8, 343, 352.8], h: 3.6, rise: .9, ridge: "u", wall: 0xd9d3c0, roof: 0xdedcd0, doors: [["s", 190, 194, 3, WHITE]] },
  wash: { r: [168, 186.8, 348, 381], h: 4.6, rise: .5, ridge: "v", wall: 0xc9cdcd, roof: 0xe3e5e3, doors: [["w", 352, 356, 3.2, 0x2f3437], ["w", 358, 362, 3.2, 0x2f3437], ["w", 364, 368, 3.2, 0x2f3437]], glass: [["w", 371, 378, .3, 2.5]] },
};
export const EYE = ["big62", "front62", "osteo", "osteoFront", "wash"];  // (Inverloch Self Storage, 19 Bear Street, was too, till Rod's photos: STORE)
export const STORE = [75, 119.9, 122.8, 147.4];

// the model's own buildings these stand in for, by the middle of each, and the little houses it put here (cleared by outline)
const OLD = [[-1046.8, -942.4], [-1024.3, -915.3], [-1030.6, -896.2], [-1064.7, -879.5], [-1080.2, -868.7], [-1107.3, -869.3], [-1098.3, -849.1], [-1050.8, -828.1], [-1064.9, -829.7], [-1075.9, -829.5], [-1040.5, -768.6], [-1052.7, -734.4], [-1114.2, -761], [-1118.1, -690.2],
  [-1049, -696.8], [-1056.8, -697.7], [-1064.3, -662.5], [-1121.5, -664.9], [-1043.2, -752], [-1049.4, -787.8], [-929.5, -942.7], [-953.5, -944], [-1006.4, -619.2], [-966, -629], [-966.6, -651.4], [-992.8, -666.3], [-994.1, -651.6]];
export const gone = (x, z) => OLD.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 6);
const latLon = (u, v) => { const [x, z] = at(u, v); return [-38.637 - z / 111008.5, 145.73 + x / 87072]; }, ring = ([a, b, c, d], e = .4) => [[a - e, c - e], [b + e, c - e], [b + e, d + e], [a - e, d + e]];
const HOUSES = [[53.8, 21.6], [73.3, 221.4], [59.5, 254.5], [97.2, 352.4], [19, 347.1], [33.5, 367.1], [95.7, 377.3], [15.1, 378.9], [178.9, 18.8], [163.1, 53.4], [164.7, 73.4], [163.5, 110.8], [168, 277.8]];
// (each outline has a slit in it up to the middle of the building that was there. The model colours its buildings from one sequence: one that's cleared by outline drops out of it, and
// every roof in town after it changes colour, but one that `gone` names is counted and then left out)
const slit = r => { const [a, b, c, d] = r, P = ring(r), hit = OLD.map(p => uv(...p)).filter(([u, v]) => u > a - .4 && u < b + .4 && v > c - .4 && v < d + .4).sort((p, q) => p[0] - q[0]); P.splice(1, 0, ...hit.flatMap(([u, v]) => [[u - .15, c - .4], [u - .15, v + .15], [u + .15, v + .15], [u + .15, c - .4]])); return P; };
export const clearings = [...Object.values(SHEDS).map(s => s.r), STORE].map(r => ({ latLon: slit(r).map(p => latLon(...p)) })).concat(HOUSES.map(([u, v]) => ({ latLon: ring([u, u, v, v], 2).map(p => latLon(...p)) })));

// ---- the ground: L lawn, A asphalt, C concrete, G gravel, "." left as it is (what's already laid there). Later ones go over earlier ones. [kind, west, east, north, south]
export const PAINT = [
  ["G", 0, 134, -60, 182], ["G", 0, 134, 183, 404], ["G", 142, 206, -60, 402],
  // west of Bear Street, down from Wonthaggi Road
  ["L", 0, 48, -30, 14], ["L", 0, 10, 0, 182], ["A", 46, 90, -34, 64], ["C", 84, 118, -44, -14], ["A", 88, 134, -14, 24], ["G", 60, 88, 34, 104], ["L", 108, 134, -60, -33], ["A", 112, 128, -36, -26], ["C", 26, 48, -12, -1], ["C", 0, 10, 46, 55], ["C", 0, 7, 58, 60],
  ["L", 0, 9, 96, 122], ["G", 0, 46, 98, 112], ["A", 0, 42, 114, 121.5], ["A", 9, 14, 121, 156], ["A", 14, 74, 133.4, 141.6], ["L", 0, 62, 153, 182], ["L", 48, 134, 170, 182], ["G", 76, 81, 153, 182], ["G", 91, 128, 152, 168], ["L", 116, 134, 150, 182],
  ["L", 128, 134, 24, 84], ["A", 118, 129, 24, 62], ["C", 113, 134, 59, 66], ["A", 113, 129, 66, 79], ["A", 128, 134, 30, 48], ["C", 117, 134, 81, 119], ["A", 76, 117, 97.5, 103.5], ["A", 76, 117, 81, 85],
  ["A", 113, 126.5, 71, 81], ["L", 126.5, 134, 71, 81], ["C", 111, 134, 61.5, 71], ["C", 118, 125, 26, 61.5], ["A", 125, 134, 24, 61.5], ["C", 125, 134, 33, 39.5], ["C", 70, 129, 117.5, 151.5], ["G", 119, 129, 144.5, 152], ["L", 129, 134, 119, 153], ["C", 129, 134, 143, 148.5], ["C", 124, 134, 117, 123],
  // (Bluette's: the gravel garden, the path along the front and the bays in the street)
  ["G", 118, 127.5, 153, 171.5], ["L", 99, 118, 167, 171.5], ["C", 106.5, 110.5, 167, 172], ["C", 93.5, 131, 171.5, 175], ["C", 95.5, 118.5, 175, 182],
  // between McIntosh Street and Dixon Street
  ["L", 0, 10, 183, 404], ["L", 0, 134, 183, 191], ["G", 62, 134, 183, 197], ["G", 118, 134, 188, 212], ["G", 26, 41, 183, 192], ["A", 12, 66, 197, 228], ["A", 0, 20, 227, 234], ["G", 66, 88, 206, 262], ["L", 118, 134, 212, 267], ["C", 116, 134, 214, 221], ["C", 118, 134, 232, 240], ["C", 109, 122, 224, 247], ["A", 109, 134, 250, 258],
  ["G", 0, 10, 263, 270], ["A", 0, 60, 266, 284], ["C", 0, 11, 285, 291], ["A", 10, 66, 312, 328], ["A", 0, 12, 316, 324], ["A", 66, 126, 264, 318], ["L", 119, 134, 267, 319], ["C", 126, 134, 292, 299], ["A", 119, 127, 277, 306], ["A", 68, 124, 334, 342], ["A", 118, 134, 320, 341],
  ["G", 41, 48, 344, 392], ["L", 0, 28, 339, 357], ["A", 0, 15.5, 343, 352.5], ["C", 14, 15.5, 346.5, 349.5], ["G", 8, 28, 357, 372], ["L", 0, 10, 361, 372], ["A", 0, 8, 357, 361], ["C", 0, 5, 361, 362], ["C", 10, 20, 361, 372], ["A", 22.5, 27.5, 372, 386], ["A", 0, 27.5, 386, 404], ["L", 0, 10, 390, 404], ["L", 10, 16, 396.5, 404], ["G", 27.5, 43.5, 382, 404], ["L", 43.5, 48, 387, 404], ["L", 48, 64, 386, 404], ["C", 57, 65, 392, 404], ["A", 62, 68, 344, 386], ["C", 66, 90, 373, 396], ["L", 64, 134, 395, 404], ["C", 69, 77, 394, 404], ["C", 84, 90, 386, 404], ["L", 90, 101, 385, 404], ["C", 101, 107, 342, 404], ["A", 107, 134, 344, 394], ["L", 122, 134, 356, 404], ["G", 104, 122, 394, 404], ["A", 122, 134, 372, 380],
  // east of Bear Street
  ["L", 142, 148, -60, 402], ["L", 142, 206, -60, -44], ["A", 148, 188, -30, 13], ["A", 142, 149, -8, 0], [".", 145.5, 185.5, -60, 7], ["G", 143, 160, 24, 62], ["L", 142, 152, 24, 58], ["G", 142, 152, 27, 33], ["G", 142, 156, 58, 67], ["A", 152, 158, 57, 80], ["L", 142, 152, 67, 84], ["G", 142, 196, 79, 92], ["L", 142, 152, 92, 117],
  ["C", 142, 155, 117, 134], ["L", 142, 149, 117, 124], ["L", 142, 200, 134, 159], ["G", 142, 154, 129.5, 139], ["C", 142, 154, 150, 157], ["A", 142, 153, 159, 172], ["C", 142, 154, 172, 192], ["L", 142, 154, 191, 236], ["C", 146, 160, 197, 212], ["C", 142, 148, 196, 201], ["L", 142, 162, 236, 250], ["C", 142, 206, 252, 266], ["C", 160, 206, 236, 284], ["C", 142, 160, 266, 273], ["L", 142, 159, 273, 286],
  ["L", 142, 206, 285, 309], ["C", 142, 154, 311, 316], ["L", 142, 152, 317, 323], ["C", 142, 188, 335, 346], ["C", 142, 154, 325, 331], ["C", 146, 168, 346, 384], ["L", 142, 147, 346, 402], ["L", 142, 206, 385, 402], ["C", 156, 166, 383, 402], ["C", 187, 206, 353, 384], ["C", 190, 197, 384, 402],
  // left as they are: what others have laid
  [".", 0, 88, -60, 43.5], [".", 88, 134, -60, 22], [".", 0, 49, 43.5, 94], ["C", 49, 69.5, 43.5, 98],  // (Mitre 10 and Gas & Hire: inverloch-mitre10.mjs lays its own)
  [".", 185.5, 206, -60, 5],  // (the panel beater's yard: inverloch-wonthaggi-yards.mjs)
  [".", 7, 20.5, 386, 393], [".", 17.6, 25, -2.9, 4.6], [".", 94, 105.8, -23.4, -20], [".", 150.4, 154.4, 120.8, 132.4], [".", 27.8, 38.8, 192.4, 196.4], ["G", 7, 10, 234, 246.5], [".", 7, 46, 246.5, 266], [".", 3.5, 7, 246.5, 253], [".", 10.8, 37.6, 272.9, 282.7], [".", 10.9, 15, 285, 297.6], [".", 109.8, 119.8, 353.4, 387.6], [".", 50.1, 66.3, 385.6, 391.8], [".", 57.3, 61.7, 368, 385.6], [".", 145.6, 154.8, 15.4, 24],
];
// and what isn't square to the streets, laid over the top: [kind, corners]. The Post Office's drive runs in at an angle
export const SLANTS = [["C", [5, 361], [10, 361], [10, 369], [5, 362]]];
// a grid of half metres over all of it, so nothing lies on top of anything else: 0 for nothing, 1 lawn, 2 asphalt, 3 concrete, 4 gravel
const U0 = 0, V0 = -60, NU = 412, NV = 928, CODE = { ".": 0, L: 1, A: 2, C: 3, G: 4 };
export function groundPlan() { const g = new Uint8Array(NU * NV); for (const [k, a, b, c, d] of PAINT) { const i0 = Math.max(0, Math.round((a - U0) * 2)), i1 = Math.min(NU, Math.round((b - U0) * 2)), j0 = Math.max(0, Math.round((c - V0) * 2)), j1 = Math.min(NV, Math.round((d - V0) * 2)); for (let j = j0; j < j1; j++) g.fill(CODE[k], j * NU + i0, j * NU + i1); } return g; }
export const kindAt = (g, u, v) => { const i = Math.floor((u - U0) * 2), j = Math.floor((v - V0) * 2); return i < 0 || j < 0 || i >= NU || j >= NV ? 0 : g[j * NU + i]; };
// Wonthaggi Road's south edge, which cuts across the top of it
export const topEdge = u => u < 138.5 ? -.6 - .3205 * u : -48;

// ---- what's in the yards
export const TREES = [[7.4, 104, 5, 4], [9, 160, 9, 7], [24, 172, 10, 8], [40, 173, 11, 9], [53, 174, 9, 8], [66, 173, 6, 5], [122, 156, 11, 9], [126, 162, 9, 7], [130.4, 226, 12, 9], [125.8, 149.8, 11, 7], [8.6, 287, 7, 6], [42.4, 343.8, 14.5, 13.5], [92, 393, 9, 7], [128, 366, 9, 8], [130, 376, 10, 8], [128, 388, 9, 7],
  [146.5, 38, 6, 6], [146, 244, 6, 6], [148, 268, 6, 6], [146.6, 288, 9, 7], [147, 296, 7, 6], [146.4, 305, 10, 7], [147.6, 351, 8, 8], [150, 392, 7, 6]];  // [u, v, how high, how wide]. (The wattle by L.A. Auto's sign is inverloch-verges.mjs's since 28 December 2026, and the old gums across from Mitre 10 are inverloch-mitre-verge.mjs's)
export const PALMS = [[146.4, 99.4, 5.6], [144.8, 120.6, 6]];
export const POLES = [-22, 21, 64, 113, 158, 196, 234, 281, 325, 372].map(v => [143.6, v]);
export const TOWER = [166, 246], SILOS = [[190, 270], [194.6, 270]];
export const FENCES = [  // p: black palisade, w: wire, i: corrugated iron, t: timber. [kind, [u, v], [u, v], height, colour]
  ["p", [125, 24.6], [125, 61]], ["p", [125, 61], [119.2, 61]], ["p", [126.3, 80.9], [116.6, 80.9]], ["p", [116.6, 80.9], [116.6, 85.2]], ["p", [116.5, 97.6], [116.5, 103.6]],
  ["p", [124.2, 117.2], [124.2, 122.9]], ["p", [124.2, 122.9], [129, 122.9]], ["p", [129, 122.9], [129, 152]], ["p", [129, 152.1], [118.2, 152.3]], ["p", [124.2, 117.1], [117.4, 117]], ["w", [117.4, 117], [80, 117.4]],
  ["p", [126.6, 212.6], [126.6, 214]], ["p", [126.6, 221], [126.6, 232]], ["p", [126.6, 240], [126.6, 250]], ["p", [126.6, 258], [126.6, 291.6]], ["p", [126.6, 299.4], [126.6, 319]], ["p", [68.4, 392.6], [76.4, 392.6]], ["p", [79.8, 392.6], [90, 392.6]],
  ["p", [148.6, 7.4], [148.6, 12.6]], ["p", [149.6, 192.6], [149.6, 196.6]], ["p", [149.6, 201.4], [149.6, 236]],
  ["w", [62, 95], [6.4, 95]], ["w", [9.6, 96], [9.6, 101]], ["w", [9.6, 109], [9.6, 113.6]], ["w", [9.4, 300], [9.4, 315.6]], ["w", [9.4, 324.4], [9.4, 339]], ["w", [150.6, 24.6], [150.6, 26.6]], ["w", [150.6, 33.4], [150.6, 48]], ["w", [151, 80], [151, 84]], ["w", [151, 92], [151, 105]], ["w", [151, 134.6], [151, 149.6]], ["w", [150.6, 236], [150.6, 251.6]], ["w", [150.6, 266.4], [150.6, 285]],
  ["i", [9.6, 213], [9.6, 227], 1.9, 0x94433d], ["i", [6.95, 234], [6.95, 246.6], 1.9, 0xb4babc], ["i", [152, 309.8], [152, 303], 1.7, 0xe2e4e1], ["t", [152.6, 117.4], [152.6, 106], 1.7, 0xa08d72], ["t", [103.2, 385], [103.2, 397], 1.3, 0xa39a8a], ["t", [205, 62], [201.6, 120], 1.8, 0xc2a878],
];
// parked, for the town's own cars you can drive: [u, v, the way it points (degrees round from east, clockwise from above), colour, kind]
const PARKED = [[121, 73.6, 180, 0xe6e7e6, 1], [121, 77, 180, 0x202326, 0], [131, 196, 180, 0xe9eae8, 1], [131, 200, 180, 0xeff0ee, 0], [11.4, 126, 90, 0xf0f1ef, 1], [22, 137.6, 0, 0x8d9498, 0], [40, 137.4, 0, 0xe4e6e6, 1],
  [22.3, 390.5, 270, 0x274a8c, 1], [25.6, 387.6, 270, 0xeceeec, 1], [24.6, 362, 270, 0xe3e5e4, 0], [29.2, 387.5, 95, 0x3b2f52, 0], [39.9, 385.6, 276, 0xb9bec2, 1], [73, 389, 270, 0x3b4147, 0], [112, 336, 0, 0xf0f1ef, 1], [153, 5, 0, 0x5d6a74, 0], [153, 8.6, 0, 0xe2e4e4, 0], [160, 2, 90, 0x2b3a4c, 0], [155, 61.6, 0, 0x8f979b, 1], [147.4, 187.4, 180, 0x8b9399, 0], [147.4, 176, 180, 0xe3e5e5, 0], [151.7, 206, 90, 0xe8e9e7, 0], [149.4, 328, 180, 0xe7e8e6, 1], [161, 340, 0, 0x27303a, 0], [149.6, 60, 0, 0xd7dada, 0]];
export const cars = PARKED.map(([u, v, deg, colour, kind]) => { const [x, z] = at(u, v), a = deg * Math.PI / 180, dx = C * Math.cos(a) - S * Math.sin(a), dz = S * Math.cos(a) + C * Math.sin(a); return { x: +x.toFixed(2), z: +z.toFixed(2), heading: Math.atan2(dx, dz), colour, kind }; });

const hits = ([a, b, c, d], u, v, e) => u > a - e && u < b + e && v > c - e && v < d + e;
export const noPeople = (x, z) => { const [u, v] = uv(x, z); return u > -2 && u < 208 && v > -50 && v < 400 && (hits(STORE, u, v, .5) || Object.values(SHEDS).some(s => hits(s.r, u, v, .5))); };

// the words on the signs, in plain lettering: [background, letters, first line, second line]
export const SIGNS = {
  lots: ["#eceee6", "#24382c", "LOTS A STORAGE", "0412 743 950"], store5: ["#4a5054", "#f3d34a", "INVERLOCH STORAGE"], units: ["#b3302c", "#ffffff", "STORAGE UNITS"],
  invisage: ["#1f1d1d", "#e9e6e0", "INVISAGE", "BLINDS, DRAPES & AWNINGS"], library: ["#2c3032", "#f0efe9", "THE CURATED LIBRARY", "HATCH DESIGN STUDIO"], plumb: ["#f1f2ef", "#1f4a6b", "BASS COAST", "PLUMBING & HEATING"], garden: ["#15181a", "#e8bf3c", "INVERLOCH GARDEN SUPPLIES", "5674 1707"],
  colvin: ["#2d4a6d", "#ffffff", "COLVIN", "CONSTRUCTION GROUP"], osteo: ["#59646a", "#ffffff", "BASS COAST OSTEOPATHY"], donmix: ["#f2f3f0", "#1f6ea8", "DONMIX CONCRETE"], geo: ["#1b1d1e", "#d9d6cd", "GEOSTONE DISPLAY"],
  pilates: ["#eee9e0", "#a5643f", "THE PILATES MVMT"], mech: ["#a63a2c", "#ffffff", "INVERLOCH", "MECHANICAL REPAIRS"], wash: ["#20313c", "#f2a93b", "CAR WASH", "& LAUNDRETTE"], mccall: ["#1f2a36", "#ffffff", "McCALL'S", "MECHANICAL & TYRES"], trent: ["#2b2d2f", "#f2f1ed", "TRENT ALLEN BUILDING"],
  shack: ["#5d7484", "#ffffff", "SHACK BAY BREWING"], talum: ["#f0f0ec", "#c8622d", "TALUM WINDOWS"],
};

export function installEstate(THREE, T, m, { grid, shade, small } = {}) {
  let seed = 3996; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; }, mix = (a, b, t) => a + (b - a) * t;
  const land = (u, v) => m.groundAt(...at(u, v)), X = (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; };
  const heap = () => ({ P: [], C: [], U: [] }), solid = heap(), rib = heap(), glass = heap(), signs = heap();
  const tri = (a, b, c, t, k = solid) => { k.P.push(...a, ...b, ...c); k.C.push(...t, ...t, ...t); }, quad = (a, b, c, d, t, k = solid) => { tri(a, b, c, t, k); tri(a, c, d, t, k); };
  // a sheet of iron: its ribs run from a to d and b to c; l is how far it is across them, in metres
  const sheet = (a, b, c, d, t, l) => { quad(a, b, c, d, t, rib); const w = l / .8; rib.U.push(0, 0, w, 0, w, 1, 0, 0, w, 1, 0, 1); };
  // on a wall that runs from a to b (left to right as you look at it), `off` out from it, y0 to y1
  const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l, p: (s, off, y) => X(a[0] + t[0] * s - t[1] * off, a[1] + t[1] * s + t[0] * off, y) }; };
  const face = (L, s0, s1, y0, y1, off, hex, k = solid, tint = 1) => quad(L.p(s0, off, y0), L.p(s1, off, y0), L.p(s1, off, y1), L.p(s0, off, y1), rgb(hex, tint), k);
  const box = (u0, u1, v0, v1, y0, y1, hex, k = 1) => { const lo = [X(u0, v1, y0), X(u1, v1, y0), X(u1, v0, y0), X(u0, v0, y0)], hi = [X(u0, v1, y1), X(u1, v1, y1), X(u1, v0, y1), X(u0, v0, y1)]; quad(...hi, rgb(hex, k)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], rgb(hex, k * [1, .92, .86, .95][i])); } };
  const under = (u0, u1, v0, v1, y, hex) => quad(X(u0, v0, y), X(u1, v0, y), X(u1, v1, y), X(u0, v1, y), rgb(hex, .7));
  const bar = (p, q, w, hex, k = 1) => { const v = q.map((c, i) => c - p[i]), l = Math.hypot(...v), a = Math.abs(v[1]) / l > .9 ? [1, 0, 0] : [0, 1, 0], c = [v[1] * a[2] - v[2] * a[1], v[2] * a[0] - v[0] * a[2], v[0] * a[1] - v[1] * a[0]], n = Math.hypot(...c), x = c.map(z => z / n * w / 2), e = [v[1] * x[2] - v[2] * x[1], v[2] * x[0] - v[0] * x[2], v[0] * x[1] - v[1] * x[0]].map(z => z / l), f = (o, i, j) => o.map((z, g) => z + x[g] * i + e[g] * j), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const g = R[i], h = R[(i + 1) % 4]; quad(f(p, ...g), f(q, ...g), f(q, ...h), f(p, ...h), rgb(hex, k * (i % 2 ? .86 : 1))); } };
  const tube = (u, v, y0, y1, r0, r1, hex, n = 8, cap = true) => { const [x, z] = at(u, v), o = (i, y, r) => [x + Math.cos(i * 6.2832 / n) * r, y, z + Math.sin(i * 6.2832 / n) * r]; for (let i = 0; i < n; i++) { quad(o(i, y0, r0), o(i + 1, y0, r0), o(i + 1, y1, r1), o(i, y1, r1), rgb(hex, .82 + (i % 3) * .08)); if (cap) tri(o(i, y1, r1), o(i + 1, y1, r1), [x, y1, z], rgb(hex)); } };
  const high = ([a, b, c, d]) => { let g = -1e9; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) g = Math.max(g, land(mix(a, b, i / 4), mix(c, d, j / 2))); return g; }, block = r => grid?.polygon([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]].map(p => at(...p)));

  // ---- the picture the signs share: four across, each four times as wide as it's high
  const keys = Object.keys(SIGNS), ROWS = Math.ceil(keys.length / 4), K = small ? .75 : 1, art = document.createElement("canvas"); art.width = 1024 * K; art.height = ROWS * 64 * K; const pen = art.getContext("2d"), want = {};
  // a sign: from s0 to s1 along the wall L, y0 to y1 up it
  const sign = (key, L, s0, s1, y0, y1, off) => { const i = keys.indexOf(key), a = (i & 3) / 4, b = 1 - (i >> 2) / ROWS, w = .25, h = 1 / ROWS, e = .5 / 1024, f = .5 / (ROWS * 64); want[key] ??= (s1 - s0) / (y1 - y0); quad(L.p(s0, off, y0), L.p(s1, off, y0), L.p(s1, off, y1), L.p(s0, off, y1), [1, 1, 1], signs); const [l, r, t, u] = [a + e, a + w - e, b - f, b - h + f]; signs.U.push(l, u, r, u, r, t, l, u, r, t, l, t); };
  // a board on two legs, seen from both sides
  const board = (key, a, b, y0, h, legs = 0x4b5054) => { const y = Math.max(land(...a), land(...b)) + y0; for (const [p, q] of [[a, b], [b, a]]) { const L = line(p, q); sign(key, L, 0, L.l, y, y + h, .05); } const L = line(a, b); quad(L.p(0, 0, y + h), L.p(L.l, 0, y + h), L.p(L.l, .05, y + h), L.p(0, .05, y + h), rgb(legs)); for (const s of [.12, L.l - .12]) bar(L.p(s, 0, y - y0 - .3), L.p(s, 0, y + h * .9), .08, legs); };

  // ---- a shed
  const SIDE = ([a, b, c, d]) => ({ s: line([a, d], [b, d]), n: line([b, c], [a, c]), e: line([b, d], [b, c]), w: line([a, c], [a, d]) }), pos = (r, side, p, q) => { const [a, b, c, d] = r; return side === "s" ? [p - a, q - a] : side === "n" ? [b - q, b - p] : side === "e" ? [d - q, d - p] : [p - c, q - c]; };
  const floors = {}, walls = {};
  const door = (L, s0, s1, y0, y1, hex) => { face(L, s0 - .09, s1 + .09, y0 - .3, y1 + .1, .025, hex, solid, .62); const a = L.p(s0, .06, y0), b = L.p(s1, .06, y0), c = L.p(s1, .06, y1), d = L.p(s0, .06, y1), t = rgb(hex), w = (y1 - y0) / .5; tri(a, b, c, t, rib); tri(a, c, d, t, rib); rib.U.push(0, 0, 0, 1, w, 1, 0, 0, w, 1, w, 0); };  // (a roller door: the same ribs, lying down)
  const pane = (L, s0, s1, y0, y1) => { face(L, s0 - .07, s1 + .07, y0 - .07, y1 + .07, .025, 0xdfe1df); const n = Math.max(1, Math.round((s1 - s0) / 1.5)); for (let i = 0; i < n; i++) face(L, mix(s0, s1, i / n) + (i ? .035 : 0), mix(s0, s1, (i + 1) / n) - (i < n - 1 ? .035 : 0), y0, y1, .05, 0x34444c, glass); };
  for (const [key, q] of Object.entries(SHEDS)) { if (q.own) continue; const { r, h, rise, ridge, wall, roof, trim = 0xd6d8d5, front, doors = [], glass: panes = [] } = q, [a, b, c, d] = r, y = floors[key] = high(r) + .1, e = y + h, F = walls[key] = SIDE(r), low = Math.min(land(a, c), land(b, c), land(b, d), land(a, d)) - .4, along = ridge === "u", mid = along ? (c + d) / 2 : (a + b) / 2, o = .16;
    for (const k of "senw") { const L = F[k], gable = along ? k === "e" || k === "w" : k === "s" || k === "n", own = front?.[0] === k, t = rgb(own ? front[2] : wall, { s: 1, e: .97, n: .9, w: .94 }[k]), top = own && front[1] ? e + front[1] : e; if (key === "lotsW" && (k === "n" || k === "s")) continue;
      if (own) quad(L.p(0, 0, low), L.p(L.l, 0, low), L.p(L.l, 0, top), L.p(0, 0, top), t); else sheet(L.p(0, 0, low), L.p(L.l, 0, low), L.p(L.l, 0, e), L.p(0, 0, e), t, L.l);
      if (own && front[1]) { quad(L.p(0, 0, top), L.p(L.l, 0, top), L.p(L.l, -.2, top), L.p(0, -.2, top), t); quad(L.p(0, -.2, e - .1), L.p(L.l, -.2, e - .1), L.p(L.l, -.2, top), L.p(0, -.2, top), t); for (const s of [0, L.l]) quad(L.p(s, 0, e - .1), L.p(s, -.2, e - .1), L.p(s, -.2, top), L.p(s, 0, top), t); }
      else if (gable) { const g = [L.p(0, 0, e), L.p(L.l, 0, e), L.p(L.l / 2, 0, e + rise)]; tri(...g, t, rib); const w = L.l / .8; rib.U.push(0, 0, w, 0, w / 2, 1); const f = rgb(trim); for (const [s, z] of [[-o, L.l / 2], [L.l + o, L.l / 2]]) { const dy = -o * rise / (L.l / 2); quad(L.p(s, .1, e + dy - .16), L.p(z, .1, e + rise - .16), L.p(z, .1, e + rise + .05), L.p(s, .1, e + dy + .05), f); } }
      else face(L, -.1, L.l + .1, e - .2, e + .02, o + .02, trim); }
    // (the roof, a little past the walls all round)
    const lift = .05, drop = -o * rise / (along ? (d - c) / 2 : (b - a) / 2), end = key.startsWith("lots") && key !== "lots25" && key !== "lotsMid" ? 0 : .12, wing = front?.[1] && front[0] === "w" ? -.21 : end;  // (behind a shopfront that stands up past the roof, it stops short)
    for (const [s, k] of [[1, 1], [-1, .93]]) { const t = rgb(roof, k); if (along) { const v = s > 0 ? d + o : c - o, A = X(a - wing, v, e + lift + drop), B = X(b + end, v, e + lift + drop), D = X(b + end, mid, e + lift + rise), E = X(a - wing, mid, e + lift + rise); sheet(A, B, D, E, t, b - a); } else { const u = s > 0 ? b + o : a - o, A = X(u, c - end, e + lift + drop), B = X(u, d + end, e + lift + drop), D = X(mid, d + end, e + lift + rise), E = X(mid, c - end, e + lift + rise); sheet(A, B, D, E, t, d - c); } }
    for (const [k, p, z, hh, hex] of doors) { const [s0, s1] = pos(r, k, p, z); door(F[k], s0, s1, y, y + hh, hex); } for (const [k, p, z, y0, y1] of panes) { const [s0, s1] = pos(r, k, p, z); pane(F[k], s0, s1, y + y0, y + y1); }
    block(r); }
  const on = (key, shed, side, p, q, y0, y1, off = .09) => { const [s0, s1] = pos(SHEDS[shed].r, side, p, q); sign(key, walls[shed][side], s0, s1, floors[shed] + y0, floors[shed] + y1, off); };
  on("invisage", "invisage", "w", 124.6, 131.8, 2.95, 4.25); on("library", "sheds74", "w", 143.2, 148.4, 2.6, 3.5); on("plumb", "sheds74", "n", 30.4, 35.6, 2.2, 3.4); on("units", "units58", "w", 305.6, 308.8, 2.5, 3.5);
  on("lots", "lotsN", "e", 270, 274.6, 2.3, 3.4); on("lots", "lotsS", "e", 308.6, 313.2, 2.3, 3.4); on("talum", "talum", "e", 323.4, 332, 4.55, 5.75); on("garden", "garden", "w", 107, 114.8, 2.7, 4); on("osteo", "osteoFront", "w", 200.6, 206.8, 2.42, 3); on("pilates", "pilates", "w", 311, 317.4, 2.3, 3.1); on("mech", "mech2", "w", 325, 331.2, 3.3, 4.3); on("wash", "wash", "s", 171, 184, 3, 4.6); on("donmix", "donmix", "n", 172.6, 182.6, 1.9, 3.1); on("store5", "mcB", "s", 69, 74.8, 1.4, 2.5);

  // ---- signs, doors and shopfronts on the buildings that were already here
  const top = (...p) => Math.max(...p.map(q => land(...q)));
  { const y = top([161.7, 160.3], [191.5, 169.3], [161.7, 169.3], [191.5, 160.3]), L = line([152.72, 164.9], [152.78, 169.2]); pane(L, .7, 1.7, y + 1, y + 2); pane(L, 2.6, 3.6, y + 1, y + 2); board("colvin", [148.4, 163.6], [148.4, 159.6], .9, 1); }
  { const y = top([20.6, 206.5], [20.5, 196.8]) + .06, L = line([20.52, 196.85], [20.62, 206.45]); sign("mccall", L, 1.6, 8, y + 2.95, y + 4.1, .05); board("mccall", [8, 208.6], [8, 204.6], .9, 1); }
  board("trent", [8.2, 277.8], [8.2, 281.2], .7, 2.2, 0x2b2d2f); board("shack", [124.6, 396.6], [120, 396.6], .8, 1.1);
  { const y = top([108.7, 353.1], [122, 353]) + .075, L = line([108.75, 353.14], [122.1, 353.1]); sign("shack", L, 3.4, 9.6, y + 3.14, y + 3.58, .06); }

  // ---- fences
  const thin = (a, b, w = .16) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; grid?.polygon([[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]].map(p => at(...p))); };
  for (const [k, a, b, h = k === "p" ? 1.7 : 1.8, hex = 0x25282a] of FENCES) { const L = line(a, b), n = Math.max(1, Math.round(L.l / (k === "p" ? 2.6 : 3))), w = L.l / n, g = s => land(mix(a[0], b[0], s / L.l), mix(a[1], b[1], s / L.l)) + .05; thin(a, b);
    for (let i = 0; i <= n; i++) { const s = i * w, y = g(s); bar(L.p(s, 0, y - .3), L.p(s, 0, y + h + (k === "i" ? -.2 : .06)), k === "w" ? .06 : .08, k === "w" ? 0xa7adaf : k === "p" ? 0x25282a : hex); if (i === n) break; const z = g(s + w), at2 = (q, y0) => L.p(s + q, 0, mix(y, z, q / w) + y0);
      if (k === "p") { for (const r of [.25, h - .25]) quad(at2(0, r), at2(w, r), at2(w, r + .05), at2(0, r + .05), rgb(0x2b2f31)); const c = Math.round(w / .24); for (let j = 1; j < c; j++) { const q = w * j / c; quad(at2(q - .018, .1), at2(q + .018, .1), at2(q + .018, h), at2(q - .018, h), rgb(0x2b2f31)); } }
      else if (k === "w") { for (const r of [.1, h / 2, h]) quad(at2(0, r - .02), at2(w, r - .02), at2(w, r + .02), at2(0, r + .02), rgb(0xa7adaf)); }
      else if (k === "i") sheet(at2(0, -.05), at2(w, -.05), at2(w, h), at2(0, h), rgb(hex), w); else { const c = Math.round(w / .5); for (let j = 0; j < c; j++) quad(at2(w * j / c + .01, .05), at2(w * (j + 1) / c - .01, .05), at2(w * (j + 1) / c - .01, h - .04 * (j % 2)), at2(w * j / c + .01, h - .04 * (j % 2)), rgb(hex, .88 + rnd() * .2)); } } }

  // ---- trees, palms, power poles and the phone tower
  const t = (1 + 5 ** .5) / 2, IV = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => v.map(q => q / Math.hypot(1, t))), IF = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const leaves = (u, v, y, r, hex, squash = .72) => { const [x, z] = at(u, v), P = IV.map(p => { const s = r * (.84 + rnd() * .32); return [x + p[0] * s, y + p[1] * s * squash, z + p[2] * s]; }); for (const [a, b, c] of IF) tri(P[a], P[b], P[c], rgb(hex, .72 + .34 * ((IV[a][1] + IV[b][1] + IV[c][1]) / 6 + .5) + rnd() * .08)); };
  const post = (u, v, r) => grid?.post(...at(u, v), r, (a, b) => [a, b]), plant = (u, v, r) => grid?.plant(...at(u, v), r, (a, b) => [a, b]);
  for (const [u, v, h, w] of TREES) { const g = land(u, v), hex = [0x6f8a55, 0x7d9660, 0x64804e][Math.floor(rnd() * 3)]; tube(u, v, g - .2, g + h * .6, .12 + w * .03, .08 + w * .012, 0x9b8a78, 6, false); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + rnd(), r = w * (.2 + rnd() * .12); leaves(u + Math.cos(a) * r, v + Math.sin(a) * r, g + h * (.6 + rnd() * .16), w * (.25 + rnd() * .06), hex); } leaves(u, v, g + h * .86, w * .28, hex); plant(u, v, .3); }
  for (const [u, v, h] of PALMS) { const g = land(u, v), [x, z] = at(u, v), y = g + h, r = 2.5; tube(u, v, g - .2, y, .26, .17, 0x96805f, 6, false); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + rnd() * .2, up = .25 + (i % 3) * .42, L = r * (.85 + rnd() * .25), c = Math.cos(a), s = Math.sin(a), q = (k, w) => { const f = L * k; return [x + c * f - s * w, y + L * (up * k - (up * .75 + .62) * k * k) - Math.abs(w) * .35, z + s * f + c * w]; }; for (let k = 0; k < 3; k++) { const t0 = k / 3, t1 = (k + 1) / 3, w = p => p > .99 ? .03 : .1 + .42 * Math.sin(Math.PI * Math.min(1, p + .12)); for (const e of [-1, 1]) quad(q(t0, 0), q(t1, 0), q(t1, e * w(t1)), q(t0, e * w(t0)), rgb(i % 2 ? 0x7d9c52 : 0x6c8b48, e < 0 ? .85 : 1.05)); } } plant(u, v, .3); }
  POLES.forEach(([u, v], i) => { const g = land(u, v), y = g + 9.4; tube(u, v, g - .3, y, .17, .11, 0x8d8273, 6); bar(X(u - 1.15, v, y - .5), X(u + 1.15, v, y - .5), .11, 0x7c7264); for (const s of [-1.05, -.35, .35, 1.05]) bar(X(u + s, v, y - .46), X(u + s, v, y - .26), .08, 0xd9d6cc); if (i % 4 === 0) box(u - .32, u + .32, v + .16, v + .72, y - 2.9, y - 1.8, 0xaab0b0); post(u, v, .2); });
  { const [u, v] = TOWER, g = land(u, v); tube(u, v, g - .3, g + 27, .48, .3, 0xb9c0c2, 10); for (const [y, n] of [[25.6, 3], [22.4, 3]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y, cu = u + Math.cos(a) * .95, cv = v + Math.sin(a) * .95; bar(X(u, v, g + y), X(cu, cv, g + y), .12, 0x9aa1a3); box(cu - .17, cu + .17, cv - .17, cv + .17, g + y - 1.1, g + y + 1.2, 0xe3e6e5); } box(u + 1.4, u + 4.4, v - 1.2, v + 1.2, g - .2, g + 2.5, 0xc9cbbd); post(u, v, .6); block([u + 1.4, u + 4.4, v - 1.2, v + 1.2]); }

  // a wheel at (u, v), h up, turning on an axle that points (cu, cv): eight-sided, dark, with a pale middle
  const wheel = (u, v, y, r, cu, cv, w = .2) => { const P = (i, s, k = 1) => { const a = i * .7854 + .39; return X(u + cu * s - cv * Math.cos(a) * r * k, v + cv * s + cu * Math.cos(a) * r * k, y + Math.sin(a) * r * k); }; for (let i = 0; i < 8; i++) { quad(P(i, -w / 2), P(i + 1, -w / 2), P(i + 1, w / 2), P(i, w / 2), rgb(0x1b1d1e)); for (const s of [-w / 2, w / 2]) { tri(P(i, s), P(i + 1, s), X(u + cu * s, v + cv * s, y), rgb(i % 2 ? 0x55595b : 0x232628)); } } };

  // ---- the yards
  // a boat on its trailer (`canopy`: with its cloth top up), its bow the way `deg` points (round from east, clockwise from above)
  const boat = (u, v, deg, l, hull, topside = 0xe9ecec, canopy = false) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), g = land(u, v) + .1, w = l * .19, P = (f, r, y) => X(u + c * f - s * r, v + s * f + c * r, g + y), R = [[-l / 2, w, .62, 1.5], [l * .12, w, .62, 1.56], [l * .36, w * .62, .72, 1.68], [l / 2, .04, 1.1, 1.82]];
    for (let i = 0; i < 3; i++) for (const e of [1, -1]) { const [f0, r0, k0, t0] = R[i], [f1, r1, k1, t1] = R[i + 1]; quad(P(f0, 0, k0 - .14), P(f1, 0, k1 - .1), P(f1, r1 * e * .8, k1 + .22), P(f0, r0 * e * .8, k0 + .18), rgb(hull, .75)); quad(P(f0, r0 * e * .8, k0 + .18), P(f1, r1 * e * .8, k1 + .22), P(f1, r1 * e, t1), P(f0, r0 * e, t0), rgb(e > 0 ? hull : topside, .95)); if (e > 0) quad(P(f0, r0, t0 - (i ? .02 : .3)), P(f1, r1, t1 - (i ? .02 : .3)), P(f1, -r1, t1 - (i ? .02 : .3)), P(f0, -r0, t0 - (i ? .02 : .3)), rgb(topside, i ? 1 : .6)); }
    quad(P(-l / 2, -w * .8, .7), P(-l / 2, w * .8, .7), P(-l / 2, w, 1.5), P(-l / 2, -w, 1.5), rgb(hull, .85)); quad(P(l * .1, -w * .8, 1.5), P(l * .1, w * .8, 1.5), P(l * .02, w * .74, 2.15), P(l * .02, -w * .74, 2.15), rgb(0x46565e), glass); bar(P(-l / 2 - .22, 0, .75), P(-l / 2 - .22, 0, 1.95), .3, 0x24282b); if (canopy) { const f0 = -l * .32, f1 = l * .08, r = w * .82, y = 2.75; quad(P(f0, -r, y - .06), P(f1, -r, y), P(f1, r, y), P(f0, r, y - .06), rgb(0x232a3a)); for (const f of [f0, f1]) quad(P(f, -r, y - .2), P(f, r, y - .2), P(f, r, y - .005), P(f, -r, y - .005), rgb(0x232a3a, .85)); for (const e of [-1, 1]) for (const f of [f0 + .05, f1 - .05]) bar(P(-l * .12, r * e, 1.52), P(f, r * e, y - .05), .035, 0xc3c8ca); }
    for (const e of [-1, 1]) { bar(P(-l / 2, w * .55 * e, .5), P(l * .5 + 1.1, 0, .52), .08, 0xaeb4b6); const f = -l * .12, r = w * .95 * e; wheel(u + c * f - s * r, v + s * f + c * r, g + .3, .3, -s, c); } };
// (out the front of the marine as Rod's photos have them: five with their sterns to the street and their canopies up, two side on by the gate)
  for (const [i, v] of [58.5, 55.9, 53.3, 50.7, 48.1].entries()) boat(121.6, v, 180 + [6, 3, 0, -2, -4][i], 5 + (i % 3) * .3, [0xdfe3e4, 0xe6e8e8, 0xdadfe1, 0xe4e6e6, 0xdfe3e4][i], 0xe9ecec, true); boat(121, 43.4, 96, 5.2, 0xe4e6e6, 0xe9ecec, true); boat(122.8, 36, 272, 4.6, 0x8f9aa0, 0xb4bcc0); boat(122.6, 29.6, 270, 5.4, 0x4f4a45, 0x8d8a84); for (const [i, v] of [62.6, 66, 69.4, 72.8].entries()) boat(75, v, 180 + (i % 2) * 4, 5.2, [0xe5e7e7, 0x35506e, 0xd6d9d9, 0xe5e7e7][i]);
  // (Mitre 10, its yard, Gas & Hire with its trailers and the coffee van are in inverloch-mitre10.mjs since Rod's photos of 26 December 2026)
  // Inverloch Garden Supplies: block bays of sand, stone, mulch and soil
  { const heapOf = (u, v, w, d, hex) => { const g = land(u, v) + .1, n = 7, P = i => X(u + Math.cos(i * 6.2832 / n) * w * (.9 + .1 * (i % 2)), v + Math.sin(i * 6.2832 / n) * d, g), Q = X(u + .2, v + .1, g + 1.25); for (let i = 0; i < n; i++) tri(P(i), P(i + 1), Q, rgb(hex, .82 + (i % 4) * .07)); }, HUES = [0xd8b46a, 0xc9a25a, 0x8a8f91, 0x6a4a34, 0x4a3a2e, 0xb9b3a4, 0x9a6a44];
    const g = land(182, 97) + .1; for (let i = 0; i <= 6; i++) box(171.6 + i * 3.6, 172 + i * 3.6, 95, 98.6, g - .5, g + 1.35, 0xc3beb1); box(171.6, 193.6, 98.6, 99, g - .5, g + 1.35, 0xc3beb1); for (let i = 0; i < 6; i++) heapOf(173.6 + i * 3.6, 97.2, 1.45, 1.3, HUES[i]); block([171.6, 193.6, 98.4, 99.2]);
    for (let i = 0; i <= 5; i++) { const v = 66 + i * 4.4, y = land(200, v) + .1; box(197.6, 201.6, v - .2, v + .2, y - .5, y + 1.35, 0xc3beb1); if (i < 5) heapOf(199.8, v + 2.2, 1.5, 1.7, HUES[(i * 3 + 2) % 7]); } for (const [i, u] of [174, 177.4, 180.8].entries()) { const y = land(u, 111) + .1; for (let k = 0; k < 2; k++) box(u - 1.1, u + 1.1, 109.8, 112.2, y + k * .62, y + k * .62 + .56, [0xb7a98e, 0x9aa19a, 0xc9c2ae][(i + k) % 3]); } }
  // Donmix: silos over the loading bay, two mixers, the row of yellow and white blocks, and the covered Geostone samples on the street
  { const y = land(192, 270) + .1; for (const [u, v] of SILOS) { tube(u, v, y + 3.4, y + 10.4, 1.7, 1.7, 0xd9dcda, 12); tube(u, v, y + 1.9, y + 3.4, .5, 1.7, 0xc3c7c5, 12, false); for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) bar(X(u + a, v + b, y - .3), X(u + a, v + b, y + 4), .18, 0x8f9698); block([u - 1.3, u + 1.3, v - 1.3, v + 1.3]); } bar(X(174, 266.4, y + 1), X(188.8, 269.4, y + 6.4), .7, 0x7f8789); bar(X(181, 267.8, y - .2), X(181, 267.8, y + 3.4), .2, 0x7f8789); box(170, 175, 264.6, 268, y - .3, y + 1.6, 0xb8b2a2);
    const mixer = (u, v, drum) => { const g = land(u, v) + .1, B = (a, b, c, d, y0, y1, hex) => box(u + a, u + b, v + c, v + d, g + y0, g + y1, hex); B(-4, 3.6, -.45, .45, .7, 1, 0x2b2f32); B(-4.4, -2.5, -1.15, 1.15, .6, 2.9, 0xeceeec); const W = line([u - 4.4, v - 1.15], [u - 4.4, v + 1.15]); face(W, .2, 2.1, g + 1.75, g + 2.6, .03, 0x2f3b42, glass); const n = 8, R = [[-1.9, .55, 1.75], [-.9, 1.1, 1.95], [1, 1.15, 2.35], [2.9, .5, 3]], Q = (i, k) => { const [f, r, h] = R[k], a = i * 6.2832 / n; return X(u + f - Math.sin(a) * r * .2, v + Math.cos(a) * r, g + h + Math.sin(a) * r); }; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) quad(Q(i, k), Q(i + 1, k), Q(i + 1, k + 1), Q(i, k + 1), rgb((i + k) % 4 === 0 ? 0x2f78b4 : drum, .85 + (i % 3) * .07)); for (const f of [-3.4, 1.2, 2.6]) for (const e of [-1, 1]) wheel(u + f, v + e, g + .48, .48, 0, 1, .32); block([u - 4.4, u + 3.6, v - 1.2, v + 1.2]); }; mixer(162.6, 256, 0xeceeec); mixer(176, 259.6, 0xe6e8e6);
    for (let i = 0; i < 9; i++) { const u = 156 + i * 1.7, g = land(u, 268.4) + .1; box(u, u + 1.5, 267.9, 268.9, g - .1, g + .85, i % 2 ? 0xe9b52a : 0xeeeeea); } board("donmix", [152.4, 272.6], [152.4, 267.8], 1.1, 1.2);
    const g = high([147.6, 150.8, 216.6, 223.4]) + .1; box(147.4, 151, 216.4, 223.6, g + 2.5, g + 2.75, 0x1f2224); under(147.4, 151, 216.4, 223.6, g + 2.49, 0x3a3f42); box(150.8, 151, 216.6, 223.4, g - .3, g + 2.5, 0x25292b); for (const v of [216.5, 223.3]) box(147.6, 150.8, v, v + .2, g - .3, g + 2.5, 0x25292b); const W = line([150.8, 216.8], [150.8, 223.2]); for (let i = 0; i < 9; i++) face(W, .15 + i * .7, .72 + i * .7, g + .3, g + 1.9, .16, [0xcfc8b8, 0x8f8a82, 0xb7a48c, 0x6d6c6a, 0xd9d6cc][i % 5]); const F = line([147.4, 216.4], [147.4, 223.6]); sign("geo", F, 2, 5.2, g + 1.98, g + 2.7, .05); block([150.7, 151, 216.5, 223.5]); }
  // containers behind Cashin Street, a caravan at 9 Bear Street, the car wash's two canopies on Dixon Street
  for (const [u, v, w, hex] of [[60.6, 233, 6, 0xb0523c], [60.6, 236, 6, 0x5f7f8f], [60.6, 239, 6, 0xc98a3c], [50, 101, 6, 0x3f6f8a], [50, 104.4, 12, 0x8f4a40]]) { const g = high([u - w / 2, u + w / 2, v - 1.2, v + 1.2]) + .1, R = [u - w / 2, u + w / 2, v - 1.2, v + 1.2], F = SIDE(R); for (const k of "senw") sheet(F[k].p(0, 0, g - .4), F[k].p(F[k].l, 0, g - .4), F[k].p(F[k].l, 0, g + 2.6), F[k].p(0, 0, g + 2.6), rgb(hex, k === "n" ? .85 : 1), F[k].l); quad(X(R[0], R[2], g + 2.6), X(R[1], R[2], g + 2.6), X(R[1], R[3], g + 2.6), X(R[0], R[3], g + 2.6), rgb(hex, 1.1)); block(R); }
  { const u = 120, v = 246.6, g = high([117, 123, 245.4, 247.8]) + .1; box(117, 123, 245.4, 247.8, g + .4, g + 2.6, 0xe9ebe8); box(116.98, 123.02, 245.38, 247.82, g + 1.1, g + 1.3, 0x7f93a6); const F = line([117, 247.8], [123, 247.8]); pane(F, 1, 2.4, g + 1.5, g + 2.1); pane(F, 3.8, 5, g + 1.5, g + 2.1); for (const e of [-1, 1]) wheel(u, v + e, g + .32, .32, 0, 1); block([117, 123, 245.4, 247.8]); }
  for (const [c, d] of [[354, 364.6], [368, 378.6]]) { const g = high([150.4, 164, c, d]) + .1, y = g + 3.5, mid = (c + d) / 2; for (const u of [151, 157.2, 163.4]) for (const v of [c + .4, d - .4]) { box(u - .1, u + .1, v - .1, v + .1, g - .4, y, 0x3a4145); post(u, v, .16); } for (const [v, k] of [[d, 1], [c, .92]]) sheet(X(150, v, y), X(164.4, v, y), X(164.4, mid, y + 1.1), X(150, mid, y + 1.1), rgb(0xb4bcbd, k), 14.4); for (const u of [150, 164.4]) tri(X(u, c, y), X(u, d, y), X(u, mid, y + 1.1), rgb(0x59656b)); box(151.2, 151.4, c + .5, d - .5, g - .4, g + 2.4, 0x2b3438); block([151.2, 151.4, c + .5, d - .5]); } { const g = high([151, 152, 354, 379]) + .1; sign("wash", line([151.2, 368.6], [151.2, 378]), 2, 7.4, g + .8, g + 2.2, .06); }

  // ---- the ground, in strips cut from the plan. By the streets it starts where their grass banks stop, and driveways go on down to the road itself
  const plan = groundPlan(), road = (u, v) => m.roadSurfaceAt?.(...at(u, v)) ?? null, laid = { 1: [], 2: [], 3: [], 4: [] }, lip = heap(), TONE = { 2: [.082, .086, .094], 3: [.5, .485, .435], 4: [.24, .235, .222] }, LIFT = { 1: .07, 2: .09, 3: .09, 4: .09 }, put = (k, ...p) => { const L = laid[k]; for (const i of p.length === 4 ? [0, 1, 2, 0, 2, 3] : p.map((_, i) => i)) { const [u, v, y = LIFT[k]] = p[i], [x, z] = at(u, v); L.push(x, y, z); } };
  // a driveway's last metre, from the kerb's back edge down to it. In plain colours and not counted as road, so the kerb finds it and drops (inverloch-kerbs.mjs)
  const ramp = (k, ...p) => { for (const i of [0, 1, 2, 0, 2, 3]) { const [u, v, y = LIFT[k]] = p[i], [x, z] = at(u, v); lip.P.push(x, y, z); lip.C.push(...TONE[k]); } }, over = (u, v) => (road(u, v) ?? land(u, v) + .22) - land(u, v) + .006;
  // how far it is from (u, v), going (du, dv), to the road
  const edge = (u, v, du, dv, far = 9) => { let a = 0; while (a < far && road(u + du * a, v + dv * a) == null) a += .5; if (a >= far) return null; let lo = Math.max(0, a - .5), hi = a; for (let i = 0; i < 5; i++) { const c = (lo + hi) / 2; if (road(u + du * c, v + dv * c) == null) lo = c; else hi = c; } return hi; };
  const BANK = 1.36, blocks = [
    { u0: 6.5, u1: 132.5, v0: -50, v1: 177.5, sides: { w: 1, e: 1, s: 1, slant: 1 } }, { u0: 6.5, u1: 132.5, v0: 188, v1: 398.5, sides: { w: 1, e: 1, n: 1, s: 1 } }, { u0: 145, u1: 206, v0: -44, v1: 398.5, sides: { w: 1, s: 1 } }];
  for (const B of blocks) { const i0 = B.u0 * 2, i1 = B.u1 * 2, j0 = (B.v0 - V0) * 2, j1 = (B.v1 - V0) * 2, done = new Uint8Array(NU * NV), corner = (u, v) => (B.sides.w && u < B.u0 + 5 || B.sides.e && u > B.u1 - 5) && (B.sides.n && v < B.v0 + 5 || B.sides.s && v > B.v1 - 5 || B.sides.slant && v < topEdge(u) + 7);
    // the middle of the block, in the biggest rectangles going
    const free = (i, j, k) => plan[j * NU + i] === k && !done[j * NU + i];
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const k = plan[j * NU + i]; if (!k || done[j * NU + i]) continue; let w = 1; while (i + w < i1 && free(i + w, j, k)) w++; let h = 1; grow: while (j + h < j1) { for (let q = 0; q < w; q++) if (!free(i + q, j + h, k)) break grow; h++; } for (let q = 0; q < h; q++) done.fill(1, (j + q) * NU + i, (j + q) * NU + i + w);
      const a = i / 2, b = (i + w) / 2, c = j / 2 + V0, d = (j + h) / 2 + V0, lim = u => topEdge(u) + BANK + .45; let poly = [[a, c], [b, c], [b, d], [a, d]];
      if (B.sides.slant && c < lim(a) + .01) { if (d <= lim(b)) continue; const out = []; for (let n = 0; n < 4; n++) { const p = poly[n], q = poly[(n + 1) % 4], f = p[1] - lim(p[0]), g = q[1] - lim(q[0]); if (f >= 0) out.push(p); if (f >= 0 !== g >= 0) { const t = f / (f - g); out.push([mix(p[0], q[0], t), mix(p[1], q[1], t)]); } } poly = out; if (poly.length < 3) continue; }
      for (let n = 1; n + 1 < poly.length; n++) put(k, poly[0], poly[n], poly[n + 1]); }
    // and the strip along each street, in 4 m lengths (and wherever what it's made of changes)
    const strip = (s0, s1, inner, way, cell) => { let s = s0; while (s < s1) { const k = kindAt(plan, ...cell(s + .25)); let e = s + .5; while (e < s1 && e - s < 4 && kindAt(plan, ...cell(e + .25)) === k) e += .5; if (k) { const p = inner(s), q = inner(e), a = edge(...p, ...way), b = edge(...q, ...way); if (a != null && b != null) { const go = (o, l, y) => [o[0] + way[0] * l, o[1] + way[1] * l, y], ya = Math.max(0, a - BANK), yb = Math.max(0, b - BANK); put(k, go(p, 0), go(q, 0), go(q, yb), go(p, ya)); if (k > 1) { const up = (o, l) => over(...go(o, l + .1)); ramp(k, go(p, ya), go(q, yb), go(q, b - .18, up(q, b)), go(p, a - .18, up(p, a))); } } } s = e; } };
    if (B.sides.w) strip(Math.max(B.v0, B.sides.slant ? 6 : -40) + 5, B.v1 - 5, s => [B.u0, s], [-1, 0], s => [B.u0 + .25, s]); if (B.sides.e) strip(B.sides.slant ? -33 : B.v0 + 5, B.v1 - 5, s => [B.u1, s], [1, 0], s => [B.u1 - .25, s]);
    if (B.sides.s) strip(B.u0 + 5, B.sides.e ? B.u1 - 5 : B.u1, s => [s, B.v1], [0, 1], s => [s, B.v1 - .25]); if (B.sides.n) strip(B.u0 + 5, B.u1 - 5, s => [s, B.v0], [0, -1], s => [s, B.v0 + .25]);
    if (B.sides.slant) for (let u = 14; u < 124; u += .5) { const k = kindAt(plan, u + .25, topEdge(u) + 2.6); if (k < 2) continue; const p = s => [s, topEdge(s) + BANK + .45], a = p(u), b = p(u + .5), up = s => { const v = topEdge(s), l = edge(s, v + 2.5, 0, -1); return l == null ? null : [s, v + 2.5 - l]; }, c = up(u), d = up(u + .5); if (!c || !d) continue; const y = q => over(q[0], q[1] - .1), n = q => [q[0], q[1] + .18]; ramp(k, a, b, [...n(d), y(d)], [...n(c), y(c)]); } }

  for (const [k, ...p] of SLANTS) for (let n = 1; n + 1 < p.length; n++) put(CODE[k], p[0], p[n], p[n + 1]);

  // ---- all of it, in as few pieces as there are finishes
  keys.forEach((key, i) => { const [bg, fg, a, b] = SIGNS[key], x = (i & 3) * 256, y = (i >> 2) * 64, W = 64 * (want[key] || 4); pen.save(); pen.scale(K, K); pen.translate(x, y); pen.beginPath(); pen.rect(0, 0, 256, 64); pen.clip(); pen.scale(256 / W, 1); pen.fillStyle = bg; pen.fillRect(0, 0, W, 64); pen.fillStyle = fg; pen.textAlign = "center"; pen.textBaseline = "middle"; const put = (t, yy, size) => { pen.font = `700 ${size}px Arial, Helvetica, sans-serif`; const w = pen.measureText(t).width, k = Math.min(1, W * .9 / w); pen.save(); pen.translate(W / 2, yy); pen.scale(k, Math.max(k, .75)); pen.fillText(t, 0, 0); pen.restore(); }; if (b) { put(a, 23, 30); put(b, 48, 18); } else put(a, 34, 38); pen.restore(); });
  const ribs = document.createElement("canvas"); ribs.width = 32; ribs.height = 4; { const g = ribs.getContext("2d"), d = g.createLinearGradient(0, 0, 32, 0); for (const [p, c] of [[0, "#d6d6d6"], [.16, "#f4f4f4"], [.24, "#ffffff"], [.34, "#c2c2c2"], [.46, "#e2e2e2"], [.66, "#f4f4f4"], [.74, "#ffffff"], [.84, "#c2c2c2"], [1, "#d6d6d6"]]) d.addColorStop(p, c); g.fillStyle = d; g.fillRect(0, 0, 32, 4); }
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], f32 = a => new Float32Array(a), of = (k, more) => ({ positions: f32(k.P), colors: f32(k.C), ...(k.U.length ? { uvs: f32(k.U) } : {}), matrix: I, roughness: .86, doubleSide: true, styled: true, ...more });
  const flat = (k, look, color, more) => ({ positions: f32(laid[k]), color, matrix: I, onGround: true, doubleSide: true, roughness: .96, onMesh: shade?.(look), ...more });
  const parts = [of(solid), of(rib, { map: ribs, roughness: .7 }), of(glass, { roughness: .2 }), of(signs, { map: art, roughness: .7 }), of(lip, { onGround: true, roughness: .95 }),
    flat(1, 1, [.105, .215, .052]), flat(2, 5, [.082, .086, .094], { wetAsphalt: true }), flat(3, 3, [.5, .485, .435], { wetAsphalt: true }), flat(4, 6, [.24, .235, .222], { wetAsphalt: true })];
  m.addParts(parts); for (const k of [solid, rib, glass, signs, lip]) k.P.length = k.C.length = k.U.length = 0; for (const k in laid) laid[k].length = 0;  // (handed over: the lists aren't kept)
  return { triangles: parts.reduce((n, p) => n + p.positions.length / 9, 0), parts: parts.length, plan };
}
