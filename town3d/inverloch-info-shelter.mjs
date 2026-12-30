// The information shelter by beach track 27, where it really is (Rod, 27 December 2026, with a picture of ours in Rainbow Park crossed out: "Information shelter is not located here"). It's 25 metres
// further south, on the grass between the shared path and the foreshore's bush. Here with it: the sandy track past it into the bush and down to the beach, the blue seat, the picnic table on its patch of dirt,
// the shared path's sign, and the bush itself, which stopped 15 metres short of here.
//
// Its roof is on the state's aerial photo. Three of Rod's photos were solved for where they were taken from, which puts the shelter, the seat, the table, the sign and the paths' edges within about 40 cm.
// Guesses: the track once it's in the trees (you come out where the aerial has a gap at the top of the beach), and what's on the boards, which are ours.
import { inside, line, toLine, clear, four } from "./inverloch-kit.mjs?v=15";
import { scrub, beside, HUES } from "./inverloch-scrub.mjs?v=4";

const AT = [-105.3, -135.2], TURN = -.302, C = Math.cos(TURN), S = Math.sin(TURN), HALF = 1.6, ROOF = 1.82;
export const spot = (a, b) => [AT[0] + C * a - S * b, AT[1] + S * a + C * b];
const square = h => [spot(-h, -h), spot(h, -h), spot(h, h), spot(-h, h)];
export const FLOOR = square(1.78), SEAT = [-101.5, -140.75, 2.09], TABLE = [-114.9, -132.45, 2.237], SIGN = [-108.5, -146.6];
// the track, from the shared path to the sand, and how wide each side of its middle the bush keeps off
export const TRACK = [[-104.5, -147], [-104.1, -142.4], [-103.3, -138.8], [-101.5, -136], [-98.9, -134], [-96.9, -130.8], [-97.1, -126.2], [-99.1, -120.6], [-100.7, -114.2], [-101.6, -108.2], [-102.3, -102.6]];
const back = p => [...p].reverse(), SIDE = 1.75, WESTWARD = beside(TRACK, SIDE).slice(4), EASTWARD = beside(TRACK, -SIDE).slice(4);
// ---- the bush's edges, each walked with the bush on your left: behind the shelter and the table; behind the seat; along the shared path; the beach's side, each side of the track; and the end of it
const EDGE = { lawn: [[-101.9, -132.9], [-105.6, -131.9], [-108.5, -132.4], [-111, -130.9], [-115.2, -128.9], [-118.9, -127.8], [-121.4, -127.1]], seat: [[-101, -147.3], [-101.2, -146.2], [-100.9, -144.4], [-99.7, -142.6], [-99, -140.4], [-98, -138.2], [-97.3, -135.9]],
  path: [[-83, -159.1], [-86.5, -157.4], [-92, -154], [-96.9, -150.6], [-101, -147.3]], sandWest: [[-121.4, -98.2], [-116, -97.8], [-110, -99.8], [-104.7, -102.3]], sandEast: [[-100.1, -102.9], [-95, -104.4], [-88, -106.8], [-82, -109], [-80, -111.9]], end: [[-121.4, -127.1], [-121.8, -112], [-121.4, -98.2]] };
export const BUSH = { west: [...EDGE.lawn, ...EDGE.end.slice(1), ...EDGE.sandWest.slice(1), ...back(WESTWARD)], east: [...EDGE.path, ...EDGE.seat.slice(1), ...EASTWARD, ...EDGE.sandEast, [-86, -113.4], [-88.6, -122], [-90, -134], [-88.8, -146], [-86, -154]] };
const inBush = (x, z) => (inside(BUSH.west, x, z) || inside(BUSH.east, x, z)) && toLine(TRACK, x, z) > 1.3;
export const gone = () => false;
export const noPeople = (x, z) => x > -123 && x < -80 && z > -160 && z < -97 && (inBush(x, z) || Math.hypot(x - AT[0], z - AT[1]) < 2.6 || Math.hypot(x - TABLE[0], z - TABLE[1]) < 1.7 || Math.hypot(x - SEAT[0], z - SEAT[1]) < 1.2);
// (the town's own trees, out of the bush and from beside the shelter)
export const clearings = [[[-122, -129], [-109, -134.6], [-99, -135], [-100, -103], [-110, -98.5], [-122, -96.5]], [[-110, -138], [-107, -147], [-101, -147], [-99, -139], [-101, -133], [-108, -132.5]], [[-102, -146.5], [-84, -158.5], [-88, -134], [-97, -134]], [[-98, -135], [-88, -135], [-82, -108.5], [-100, -102.5]]].flatMap(r => clear(r));

// ---- the boards: old photographs and a few lines under each, all made up
const history = (title, seed) => [.78, 1.16, 110, (g, w, h, { box, text }) => { let q = seed; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; box("#5f7fae", 0, 0, w, h); box("#e9e8e0", w * .05, h * .03, w * .9, h * .11); text(title, w / 2, h * .087, h * .052, w * .8, "#27406b");
  const old = (x, y, a, b) => { box("#efece2", x - 2, y - 2, a + 4, b + 4); const s = g.createLinearGradient(0, y, 0, y + b); s.addColorStop(0, "#cfc7b4"); s.addColorStop(.55, "#a79d89"); s.addColorStop(.56, "#7c7363"); s.addColorStop(1, "#5d564a"); g.fillStyle = s; g.fillRect(x, y, a, b); g.fillStyle = "#4b453b"; for (let i = 0; i < 4; i++) { const r = b * (.12 + rnd() * .16); g.beginPath(); g.arc(x + a * (.1 + rnd() * .8), y + b * .52, r, 0, 6.3); g.fill(); } g.fillStyle = "#d8d1bf"; g.fillRect(x + a * (.2 + rnd() * .4), y + b * .45, a * .22, b * .18); }, words = (x, y, a, n) => { for (let i = 0; i < n; i++) box("#dfe5ee", x, y + i * h * .017, a * (i === n - 1 ? .55 : .86 + rnd() * .14), h * .007); };
  old(w * .07, h * .17, w * .4, h * .16); old(w * .53, h * .17, w * .4, h * .16); words(w * .07, h * .35, w * .4, 4); words(w * .53, h * .35, w * .4, 4); old(w * .07, h * .44, w * .86, h * .23); words(w * .07, h * .69, w * .86, 5); old(w * .07, h * .8, w * .4, h * .16); words(w * .53, h * .81, w * .4, 8); }, 0, 1];
export const art = {
  old: history("INVERLOCH IN THE OLD DAYS", 11), coast: history("ALONG THE FORESHORE", 29),
  no27: [.13, .13, 110, (g, w, h, { box, text }) => { box("#2452b4", 0, 0, w, h); text("27", w / 2, h * .53, h * .72, w * .86, "#f4f6fa"); }, 0, 1],
  shared: [.34, .5, 100, (g, w, h, { box }) => { box("#eef0ee", 0, 0, w, h); g.strokeStyle = g.fillStyle = "#23262a"; g.lineWidth = w * .06; const man = (x, y, s) => { g.beginPath(); g.arc(x, y - s * .42, s * .1, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(x, y - s * .3); g.lineTo(x, y + s * .05); g.lineTo(x - s * .14, y + s * .42); g.moveTo(x, y + s * .05); g.lineTo(x + s * .16, y + s * .42); g.moveTo(x - s * .18, y + s * .02); g.lineTo(x, y - s * .22); g.lineTo(x + s * .18, y + s * .0); g.stroke(); }; man(w * .5, h * .27, h * .4); g.lineWidth = w * .045; for (const x of [.27, .73]) { g.beginPath(); g.arc(w * x, h * .8, w * .15, 0, 6.3); g.stroke(); } g.beginPath(); g.moveTo(w * .27, h * .8); g.lineTo(w * .42, h * .66); g.lineTo(w * .64, h * .66); g.lineTo(w * .73, h * .8); g.moveTo(w * .42, h * .66); g.lineTo(w * .5, h * .8); g.lineTo(w * .64, h * .66); g.stroke(); }, 0, 1],
};

const SEED = 5;
export function build(K, T) {
  const { ground, small } = K, G = scrub(K, { seed: SEED }), { span, pick, walk } = G, up = ([x, z], h) => [x, ground(x, z) + h, z], AX = [C, S];
  // ==== the ground: leaf litter under the bush and out past its edge, the sand of the track, the grass worn off round the table, the shelter's floor
  const grow = (R, o) => R.map((p, i) => { const A = line(R[(i || R.length) - 1], p).n, B = line(p, R[(i + 1) % R.length]).n, n = [A[0] + B[0], A[1] + B[1]], l = Math.hypot(...n) || 1, k = o / Math.max(.6, (n[0] * A[0] + n[1] * A[1]) / l); return [p[0] + n[0] / l * k, p[1] + n[1] / l * k]; });
  K.lay("bark", grow(BUSH.west, .85), 0); K.lay("bark", grow(BUSH.east, .85), 0);
  { const A = beside(TRACK, .95), D = beside(TRACK, -.95);  // (one piece: round the shelter, down the track, and over the grass to where the town's sand starts)
    K.lay("sand", [A[0], A[1], spot(1.5, -3.3), spot(-1.9, -2.1), spot(-2.4, -.4), spot(-1.9, 2), spot(1.7, 1.9), [-101.6, -133.5], ...A.slice(4), [-103.7, -97.4], [-103.4, -93.6], [-102.5, -91.4], [-101.7, -92.2], [-101.8, -96.6], ...back(D)], .02); }
  K.lay("dry", Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283, u = Math.cos(a) * 1.75, v = Math.sin(a) * 1.35, c = Math.cos(TABLE[2]), s = Math.sin(TABLE[2]); return [TABLE[0] + u * c - v * s, TABLE[1] + u * s + v * c]; }), .008); K.lay("sand", FLOOR, .04);
  // (its floor is the track's own sandy gravel, inside a thin edge of old timber)
  FLOOR.forEach((a, i) => { const Q = line(a, FLOOR[(i + 1) % 4]), t = i % 2 ? .05 : 0, m = Q.at(Q.L / 2, -.024); K.box(m, Q.u, Q.L - t * 2, .175, .045, ground(...m) - .06, 0x7d7265, .94 + i * .03); });

  // ==== the shelter: four round posts, a pyramid of pale green iron with its deep green edge, and the rafters under it
  { const g = Math.max(...FLOOR.map(p => ground(...p))) + .06, EAVE = 2.28, TOP = 3.14, IRON = 0xa9bab3, GREEN = 0x86a094, WOOD = 0x8a5f4c, P = (a, b, h) => { const p = spot(a, b); return [p[0], g + h, p[1]]; }, R = [[-ROOF, -ROOF], [ROOF, -ROOF], [ROOF, ROOF], [-ROOF, ROOF]], H = HALF, post = [[-H, -H], [H, -H], [H, H], [-H, H]];
    for (const q of post) { const p = spot(...q); K.pole(...p, ground(...p) - .2, g + EAVE - .06, .085, 0x9a9184); K.post(...p, .12); }
    R.forEach((a, i) => { const b = R[(i + 1) % 4], A = P(...a, EAVE), D = P(...b, EAVE); K.plate([A, D, P(0, 0, TOP)], IRON, { t: .045, edge: GREEN, under: 0x8e8a80, skip: [1, 2] }); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = .985; K.box(spot(m[0] * k, m[1] * k), i % 2 ? [-S, C] : AX, ROOF * 2 * (i % 2 ? .952 : 1.0), .17, .05, g + EAVE - .235, GREEN);
      const slope = d => EAVE + (TOP - EAVE) * (1 - d / ROOF) - .11; K.beam(P(a[0] * .97, a[1] * .97, slope(ROOF * .97)), P(a[0] * .03, a[1] * .03, slope(ROOF * .03)), .025, WOOD, .8, .045); if (!small) for (const e of [-.55, 0, .55]) { const n = [m[0] / ROOF, m[1] / ROOF], t = [n[1], n[0]], d = Math.abs(e) * ROOF + .04; K.beam(P(m[0] * .95 + t[0] * e * ROOF, m[1] * .95 + t[1] * e * ROOF, slope(ROOF * .95)), P(n[0] * d + t[0] * e * ROOF, n[1] * d + t[1] * e * ROOF, slope(d)), .018, WOOD, .75, .04); } });
    { const p = spot(0, 0); K.pole(...p, g + TOP - .02, g + TOP + .07, .05, GREEN); }
    // (the track's number, on the corner post you come to)
    { const p = spot(H, -H), n = [-.55, -.835], d = [n[1], -n[0]], F = K.on([p[0] - d[0] * .065, p[1] - d[1] * .065], [p[0] + d[0] * .065, p[1] + d[1] * .065], g); F.pic("no27", 0, .13, 1.32, 1.45, .092); }
    // the boards: four, round a post in the middle, on thin green legs
    { const t = .05, u = [Math.cos(t), Math.sin(t)], W = .41, q = (a, b) => [AT[0] + u[0] * a - u[1] * b, AT[1] + u[1] * a + u[0] * b], E = [[-W, W], [W, W], [W, -W], [-W, -W]]; K.box(AT, u, W * 2, 1.26, W * 2, g + .7, 0x7f9b89); K.pole(...AT, g - .1, g + .72, .11, 0x9a9184); E.forEach((a, i) => { K.box(q(a[0] * .97, a[1] * .97), u, .05, .74, .05, g - .04, 0x7f9b89); const F = K.on(q(...a), q(...E[(i + 1) % 4]), g); F.pic(i % 2 ? "coast" : "old", .02, .8, .75, 1.91, .014, .92); }); K.wallIn(E.map(a => q(...a))); K.floor(FLOOR, g - .02); } }
  // ==== the blue seat, the table, the sign, and the white guards round the new plants
  { const [x, z, t] = SEAT, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], q = (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b]; K.lay("concrete", [q(-.95, -.42), q(.95, -.42), q(.95, .42), q(-.95, .42)], .03); K.seat(x, z, t, { hex: 0x8a93b8, leg: 0x3d4459, l: 1.75 }); }
  { const [x, z, t] = TABLE, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], q = (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b], g = ground(x, z), W = 0x655850, L = 0x4d423c;
    for (const b of [-.26, 0, .26]) K.box(q(0, b), u, 2.9, .05, .245, g + .71, W, 1 + b * .15); for (const e of [-1, 1]) { K.box(q(0, e * .64), u, 1.95, .05, .27, g + .42, W, .95); K.box(q(e * .72, 0), n, 1.3, .07, .1, g + .335, L); K.box(q(e * .72, 0), n, .7, .07, .1, g + .625, L); K.box(q(e * .72, 0), u, .13, .62, .13, g - .02, L); } K.wallIn([q(-1.45, -.79), q(1.45, -.79), q(1.45, .79), q(-1.45, .79)]); }
  { const [x, z] = SIGN, g = ground(x, z), n = [-.93, .37], d = [n[1], -n[0]]; K.pole(x, z, g - .2, g + 2.12, .03, 0x35463f); const F = K.on([x - d[0] * .17, z - d[1] * .17], [x + d[0] * .17, z + d[1] * .17], g); F.pic("shared", 0, .34, 1.55, 2.05, .045); F.box(0, .34, .032, .038, 1.55, 2.05, 0xa9adab); K.post(x, z, .08); }
  for (const [x, z] of [[-101.7, -147.1], [-101.9, -146.3], [-101.6, -145.6], [-101.9, -144.9], [-101.4, -144.2]]) K.box([x, z], [.9, .44], .13, .3, .13, ground(x, z) - .03, 0xdcded8);

  // ==== the bush: high behind the shelter, wind-cut by the sand. Tea-tree and boobialla, right up to the track. `cut`: how far short of a corner the dark sheets behind two faces stop, so they meet there
  { const cut = (A, B) => { const a = line(A.at(-2), A.at(-1)).n, b = line(B[0], B[1]).n; return 1.15 * Math.tan(Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) / 2); }, W = back(WESTWARD), { lawn, seat, path, sandWest, sandEast, end } = EDGE, e = { wl: cut(W, lawn), le: cut(lawn, end), es: cut(end, sandWest), sw: cut(sandWest, W), se: cut(seat, EASTWARD), ee: cut(EASTWARD, sandEast), ps: cut(path, seat) };
    G.face(lawn, { h: 4.3, kind: "tea", ends: [e.wl, e.le] }); G.face(seat, { h: 4.2, kind: "tea", ends: [e.ps, e.se] }); G.face(path, { h: 3.8, ends: [.2, e.ps] }); G.face(end, { h: 2.6, ends: [e.le, e.es], step: 1.7 }); G.face(sandWest, { h: 2.2, kind: "grey", ends: [e.es, e.sw], step: 1.6 }); G.face(sandEast, { h: 2.2, kind: "grey", ends: [e.ee, .2], step: 1.6 });
    G.face(W, { h: 3, kind: "green", ends: [e.sw, e.wl] }); G.face(EASTWARD, { h: 3, ends: [e.se, e.ee] }); }
  const near = (x, z, r) => toLine(TRACK, x, z) < r + 1.1, high = (x, z) => 2.4 + 2.3 * Math.max(0, Math.min(1, (-z - 104) / 20)); G.fill(BUSH.west, high, { not: near }); G.fill(BUSH.east, high, { not: near });
  // what stands up out of it: the round heads of the biggest tea-trees, two thin gums you can see through, and a dark old one leaning over the grass past the table
  for (const [x, z, h, w, hue] of [[-95.4, -137.4, 6.4, 2.1, "tea"], [-107.9, -127.8, 5.7, 1.9, "leaf"], [-112.6, -127.2, 5.2, 1.8, "tea"], [-99.2, -148.9, 5, 1.8, "olive"]]) G.tree(x, z, h, w, { hue, n: small ? 4 : 5, r: .11, from: .5 });
  // and in front of it, a few you see the stems of: beside the seat, and each side of where the track goes in
  for (const [x, z, h, w, hue, trunks] of [[-101.2, -144.9, 4.5, 1.9, "leaf", 2], [-98.7, -139, 4.7, 1.8, "tea", 4], [-97.4, -136.1, 4, 1.6, "tea", 3], [-101.6, -132.8, 3.8, 1.5, "tea", 3], [-110, -131.4, 4, 1.8, "tea", 3]]) G.tree(x, z, h, w, { hue, trunks, n: small ? 3 : 4, r: .07, from: .46, bark: 0x7a6f62 });
  const gum = ([x, z], h, r, lean, a0, { bark = 0x9c9184, head = 1.45, hue = "olive", arms = 5 } = {}) => { const g = ground(x, z), P = (a, d, y) => [x + lean[0] * y / h + Math.cos(a) * d, g + y, z + lean[1] * y / h + Math.sin(a) * d], tuft = (p, k) => { const y = p[1] - ground(p[0], p[2]); G.crest(p[0], p[2], head * k, y - head * k * .5, span(.9, 1.05)); G.card([p[0], p[2]], [Math.cos(a0 + y), Math.sin(a0 + y)], head * k * 1.9, head * k * 1.2, y - head * k * .45, "clump", HUES[hue], span(.85, 1)); };
    const knee = P(0, 0, h * .2), fork = P(a0, .12, h * .42); K.limb(P(0, 0, -.3), knee, r, r * .84, bark); K.limb(knee, fork, r * .84, r * .7, bark);
    for (let i = 0; i < arms; i++) { const a = a0 + i * 6.283 / arms + span(-.35, .35), up = i % 2, d = h * (up ? span(.07, .11) : span(.15, .21)), E = P(a, d, h * (up ? span(.68, .76) : span(.52, .62))), T = P(a + span(-.5, .5), d * span(1.5, 1.9), h * (up ? span(.9, .98) : span(.72, .82))), S = P(a + span(.5, .9), d * 1.7, h * span(.62, .72)); K.limb(fork, E, r * .5, r * .32, bark, .97); K.limb(E, T, r * .32, r * .1, bark, .94); K.limb(E, S, r * .24, r * .08, bark, .9); tuft(T, up ? 1 : .85); if (!small || up) tuft(S, .65); } };
  gum([-94.8, -143], 12.6, .24, [.5, -.4], .4); gum([-103.3, -130.7], 11.8, .22, [-.6, .3], 2.2);
  gum([-117.2, -127.6], 8.6, .23, [-3, .9], 1.1, { bark: 0x4a423b, head: 1.75, hue: "tea", arms: 6 });
  // round the corners where two sides of it meet
  for (const [x, z, r, h, hue] of [[-96.7, -135.1, 1, 2.3, "tea"], [-101, -131.9, 1, 2.4, "tea"], [-105.6, -103.3, .9, 1.7, "salt"], [-99, -103.9, .9, 1.7, "salt"], [-120.5, -126.2, 1.1, 2.4, "tea"], [-120.6, -99.1, 1, 1.8, "salt"]]) G.alone(x, z, r, h, hue);
  G.card([-97.8, -138.45], [-.96, .28], 2.3, 1.9, .75, "clump", HUES.tea, .9, 0, .15);  // (a gap you could see the dark sheet through, by the seat)
  // the branches meet over the track, where it first goes in
  walk(TRACK.slice(4, 8), 2.6, ([x, z], n) => { const o = span(-.3, .3), X = x + n[0] * o, Z = z + n[1] * o, u = [n[1], -n[0]]; K.leaves(X, ground(x, z) + 3.5, Z, span(1.6, 1.9), .7, pick([0x424f30, 0x3b482b]), { n: 6, rough: .2 }); G.card([X, Z], u, span(4.4, 5), span(2, 2.4), 2.35, "clump", HUES.tea, span(.8, .98), 0, span(-.12, .12)); });
  // (you can't walk into it)
  for (const e of [...Object.values(EDGE), back(WESTWARD), EASTWARD]) for (let i = 0; i + 1 < e.length; i++) { const Q = line(e[i], e[i + 1]); K.wallIn(four(Q, 0, Q.L, -.75, -.4)); }
}
