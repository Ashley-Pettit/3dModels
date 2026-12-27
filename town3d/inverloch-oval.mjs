// The fence round the Recreation Reserve's oval, with the sponsors' boards along it, the tall nets behind the goals at both ends, and the green timekeepers' building by the car park. From Rod's photos of the
// reserve (27 December 2026: "Inverloch Recreation Reserve, Mens Shed & Toilets"), 25, 33, 45 and 46, none of them in here. There was no fence at all: the grass ran straight into the gravel.
//
// Where they stand is off the state's aerial photo, to about 30 cm. But the town's own oval is drawn about 5 m further south than the real one, and its white line, goals and grass go with it. So the fence is where
// it really is round the north and west, and along the south, where the real one is inside the town's line, it's 1.5 m outside it. The timekeepers' building is 2.2 m further back for the same reason.
// Guesses: how high things are (off the photos, against the doors), what's behind the timekeepers' building, and the boards along the east, which no photo shows close up.
// Left out: whose boards they are (each has its trade instead), a small white roof by the south fence which none of the photos show, and the little gate by the stairs.
import { clear, four, inside, line } from "./inverloch-kit.mjs?v=12";

// ---- the fence, from the club rooms' east end round the way the clock doesn't go, in runs from post to post: with boards on it, or wire. It's open for 45 m in front of the club rooms and at the gate
export const RUNS = [
  { pts: [[-285.6, -499.85], [-278.9, -498.5], [-272.05, -497.5], [-265.3, -496.95]] },
  { boards: "south", pts: [[-265.3, -496.95], [-257.8, -496.9], [-250.3, -497.4], [-242.9, -498.45], [-235.65, -500.2], [-228.55, -502.6], [-221.8, -505.7], [-215.35, -509.6], [-209.5, -514.25], [-204.4, -519.7], [-200.1, -525.75]] },
  { pts: [[-200.1, -525.75], [-195.8, -531.95], [-192.35, -538.6], [-190, -545.7], [-189.1, -553.1]] },
  { boards: "east", pts: [[-189.1, -553.1], [-189.75, -560.2], [-191.55, -567.2], [-194.1, -573.75], [-197.35, -580.2], [-201.15, -586.2], [-205.55, -591.9], [-210.35, -597.1], [-215.6, -601.95], [-221.25, -606.25], [-227.2, -610.15]] },
  { boards: "north", pts: [[-232.4, -613.1], [-238.9, -616.3], [-245.65, -619.1], [-252.45, -621.5], [-259.5, -623.45], [-266.7, -624.9], [-273.85, -625.8], [-281.15, -626.35], [-288.4, -626.3], [-295.75, -625.7], [-302.9, -624.55], [-310.05, -622.9], [-316.95, -620.8], [-323.7, -618], [-330.1, -614.6],
    [-336.15, -610.55], [-341.95, -606], [-347.35, -601.2], [-352.15, -595.7], [-355.75, -589.3], [-358.2, -582.55], [-359.25, -575.35], [-358.6, -568.1]] },
  { pts: [[-358.6, -568.1], [-356.5, -561.25], [-353.75, -554.6], [-350.8, -548.05], [-349.35, -545], [-348.5, -541.55]] },
  { pts: [[-343.1, -535.55], [-340.35, -532.1], [-338.1, -529.55]] }];
export const FENCE = RUNS.flatMap(r => r.pts), GATE = [RUNS[3].pts.at(-1), RUNS[4].pts[0]];
// ---- the nets' poles, just outside the fence behind each goal
export const NETS = [[[-349.9, -599.25], [-354.55, -592.65], [-357.85, -585.25], [-359.6, -577.35], [-359.25, -569.2]], [[-201.25, -523.3], [-197.7, -528.45], [-194.15, -533.85], [-191.4, -539.9], [-189.35, -546.45]]], NET = 9.4;
// ---- the timekeepers' building: metres along its front from its north end, and back from the oval
const MID = [-348.63, -541.34], U = [.62, .7846], V = [-.7846, .62];
export const at = (u, v) => [MID[0] + U[0] * u + V[0] * v, MID[1] + U[1] * u + V[1] * v];
export const SHED = { u0: 0, u1: 3.4, v0: 0, v1: 3, h: 2.5 }, BOX = { u0: 3.4, u1: 8.55, v0: 1.15, v1: 3.3, h: 2.9 }, ROOM = { u0: 3.3, u1: 7.95, v0: -.6, v1: 1.15, floor: 2.7, h: 4.65 }, STAIRS = { u0: 7.97, u1: 10.4, v0: -.42, v1: .34 };
export const BOLLARDS = [[1.2, 4.1], [5.15, 4.3], [6.95, 4.3], [8.85, 4.1], [10.7, 3.4]];
const rect = ({ u0, u1, v0, v1 }, m = 0) => [at(u0 - m, v0 - m), at(u1 + m, v0 - m), at(u1 + m, v1 + m), at(u0 - m, v1 + m)];
export const SOLID = [rect(SHED), rect(BOX), rect(ROOM), rect(STAIRS)];

export const gone = () => false;
const near = (P, x, z, r) => P.some((b, i) => { if (!i) return false; const Q = line(P[i - 1], b), u = Math.max(0, Math.min(Q.L, (x - Q.at(0)[0]) * Q.u[0] + (z - Q.at(0)[1]) * Q.u[1])), p = Q.at(u); return Math.hypot(x - p[0], z - p[1]) < r; });
export const noPeople = (x, z) => RUNS.some(r => near(r.pts, x, z, .7)) || NETS.some(n => near(n, x, z, .6)) || SOLID.some(r => inside(r, x, z)) || inside(rect(BOX, .6), x, z) || BOLLARDS.some(b => { const p = at(...b); return Math.hypot(x - p[0], z - p[1]) < .5; });
export const clearings = clear([at(-1.5, -1.5), at(11.5, -1.5), at(11.5, 5), at(-1.5, 5)]);

// ---- the boards: a trade on each, in the colours the real ones are (as wide as the gap between two posts, and 90 cm high). Thirteen to a row of the picture
const ad = (paint, words, ink, { size = .56, wide = .8, x = .5, more } = {}) => [3.6, .9, 42, (g, w, h, { box, text }) => { box(paint, 0, 0, w, h); more?.((hex, a, b, c, d) => box(hex, w * a, h * b, w * c, h * d), g, w, h); text(words, w * x, h * .52, h * size, w * wide, ink); }, false, 1];
const spot = (hex, x, r) => (_, g, w, h) => { g.fillStyle = hex; g.beginPath(); g.arc(w * x, h * .5, h * r, 0, 6.3); g.fill(); }, arrow = hex => (_, g, w, h) => { g.fillStyle = hex; g.beginPath(); g.moveTo(w * .08, h * .2); g.lineTo(w * .18, h * .5); g.lineTo(w * .08, h * .8); g.closePath(); g.fill(); };
export const art = {
  garden: ad("#16180f", "GARDEN SUPPLIES", "#cbd532", { x: .57, wide: .76, more: b => b("#4fa33a", .03, .16, .11, .68) }),
  build: ad("#17191b", "BUILDERS", "#eef0ee", { x: .56, wide: .6, more: arrow("#eef0ee") }),
  plumb: ad("#e6e9e8", "PLUMBING", "#3b78b4", { x: .4, wide: .56, more: b => { b("#c3cbd0", .76, .32, .18, .1); b("#c3cbd0", .76, .56, .14, .1); } }),
  homes: ad("#e8e9e6", "HOMEWARES", "#4c4f52", { x: .58, wide: .66, more: b => b("#3a3d41", .05, .2, .13, .6) }),
  holiday: ad("#dd5f22", "HOLIDAY PARKS", "#fbf3ea", { wide: .84 }),
  law: ad("#e9eae7", "LAWYERS", "#1e2023", { x: .58, wide: .56, more: spot("#1e2023", .16, .32) }),
  marine: ad("#141618", "MARINE", "#f0f1ee", { size: .7, wide: .7 }),
  pharmacy: ad("#3c3e3b", "PHARMACY", "#d8c63a", { wide: .7 }),
  estate: ad("#c02a2f", "REAL ESTATE", "#fbf1ee", { x: .6, wide: .66, more: b => b("#e9d9d6", .05, .24, .17, .52) }),
  pools: ad("#2d7f96", "POOLS", "#eff6f6", { size: .66, wide: .6 }),
  sparks: ad("#15171a", "ELECTRICAL", "#eceeec", { wide: .76 }),
  concrete: ad("#e7eae9", "CONCRETE", "#2c5fa8", { size: .68, wide: .8 }),
  agent: ad("#e9ebe8", "REAL ESTATE AGENTS", "#1f2a4d", { wide: .84, size: .5 }),
  junior: ad("#e6e6dc", "JUNIOR FOOTY", "#2f4a33", { x: .42, wide: .68, more: spot("#7f95b8", .89, .3) }),
  consult: ad("#5b5450", "CONSULTING", "#d9d5cf", { x: .59, wide: .68, more: b => { b("#c9633a", .06, .42, .12, .36); b("#c9633a", .09, .24, .06, .2); } }),
  bistro: ad("#e8e6e0", "BISTRO", "#26262a", { x: .36, wide: .46, size: .64, more: b => { b("#d2622c", .66, .2, .12, .6); b("#9a9c9c", .82, .36, .13, .08); b("#9a9c9c", .82, .56, .1, .08); } }),
  wines: ad("#33363b", "WINES", "#dfe0dd", { size: .62, wide: .5 }),
  bakery: ad("#1f5552", "BAKERY", "#eef2ef", { size: .62, wide: .6 }),
  surf: ad("#a4c4dc", "SURF SHOP", "#22406e", { wide: .66 }),
  hardware: ad("#2b2d30", "HARDWARE", "#eceae2", { wide: .7, more: b => b("#d6bd38", 0, .84, 1, .16) }),
  tyres: ad("#b23a33", "TYRES", "#f8efec", { size: .66, wide: .5 }),
  cafe: ad("#9c2753", "CAFE", "#f6e9ee", { size: .62, wide: .5, x: .42, more: b => b("#e6d3da", .74, .22, .16, .56) }),
  landscape: ad("#3f7f58", "LANDSCAPING", "#eef4ee", { wide: .8 }),
  earth: ad("#d9b52e", "EARTHMOVING", "#1f1f1c", { wide: .82 }),
  paint: ad("#e7e8e5", "PAINTERS", "#35383b", { x: .36, wide: .56, more: b => ["#c5473c", "#d9a83a", "#4d8f63", "#3f73ad"].forEach((c, i) => b(c, .72 + i * .06, .24, .045, .52)) }),
  butcher: ad("#e9e6e1", "BUTCHERS", "#a52c2c", { size: .6, wide: .7 }) };
// (what goes where, left to right as you look at them from the middle)
const names = s => s.split(" ");
export const SHOWN = { north: names("junior wines garden build plumb homes paint holiday law earth bakery tyres marine surf junior butcher consult cafe pharmacy hardware estate pools bistro sparks concrete tyres landscape plumb bakery holiday wines law garden surf homes build earth marine cafe paint pools pharmacy consult agent"),
  east: names("build junior marine bistro landscape law holiday hardware plumb estate butcher garden surf homes pharmacy tyres concrete sparks paint cafe"), south: names("pools law consult agent earth wines concrete holiday bakery homes plumb tyres sparks junior marine pharmacy surf build hardware landscape") };

export function build(K, T, m) {
  const { ground, small, solid, rgb } = K, GALV = 0x9ba2a5, BACK = 0x8fa1ad, DARK = 0x24272a, up = (p, h) => [p[0], ground(...p) + h, p[1]], flat = (a, b, c, d, hex, k = 1) => K.quad(solid, a, b, c, d, rgb(hex, k));

  // ==== the fence. A post is two strips, crossed, and so's the rail along the top: they're 5 cm thick
  const post = (p, h, r = .026) => { const a = up(p, -.1), b = up(p, h); for (const s of [1, -1]) flat([a[0] - r, a[1], a[2] - r * s], [a[0] + r, a[1], a[2] + r * s], [b[0] + r, b[1], b[2] + r * s], [b[0] - r, b[1], b[2] - r * s], GALV, s > 0 ? 1 : .86); };
  const rail = (a, b, h, r = .025, hex = GALV) => { const Q = line(a, b), n = Q.n, p = up(a, h), q = up(b, h), S = (v, o, y) => [v[0] + n[0] * o, v[1] + y, v[2] + n[1] * o]; flat(S(p, 0, -r), S(q, 0, -r), S(q, 0, r), S(p, 0, r), hex, .92); flat(S(p, -r, 0), S(q, -r, 0), S(q, r, 0), S(p, r, 0), hex); };
  for (const { pts, boards } of RUNS) { const show = boards && SHOWN[boards], last = pts.length - 2;
    for (let i = 0; i <= last; i++) { const [a, b] = [pts[i], pts[i + 1]], Q = line(a, b); K.wallIn(four(Q, 0, Q.L, -.06, .06)); rail(a, b, 1.03); const n = small ? 1 : show ? 2 : Math.max(1, Math.round(Q.L / 2.5)); for (let k = 0; k < n; k++) post(Q.at(Q.L * k / n), 1.03); if (i === last) post(b, 1.03);
      if (!show) { K.net(up(a, .03), up(b, .03), up(b, 1), up(a, 1)); continue; }
      // (they hang on the oval's side, two to a rail. From outside you see their backs)
      const mid = Q.at(Q.L / 2), side = Math.sign((-275 - mid[0]) * Q.n[0] + (-562 - mid[1]) * Q.n[1]), P = (u, o, h) => { const g = ground(...Q.at(u)), [x, z] = Q.at(u, o * side); return [x, g + h, z]; }; flat(P(0, .04, .1), P(Q.L, .04, .1), P(Q.L, .04, 1), P(0, .04, 1), BACK);
      for (let k = 0; k < 2; k++) { const what = show[(last - i) * 2 + 1 - k], u0 = Q.L / 2 * k + .02, u1 = Q.L / 2 * (k + 1) - .02, C = [P(u1, .075, .1), P(u0, .075, .1), P(u0, .075, 1), P(u1, .075, 1)]; K.pic(what, ...C); } } }
  // the gate, open: a leaf each side, folded back along the outside of the fence
  for (const [p, q] of [[GATE[0], RUNS[3].pts.at(-2)], [GATE[1], RUNS[4].pts[1]]]) { const Q = line(p, q), o = Math.sign((mid => (mid[0] + 275) * Q.n[0] + (mid[1] + 562) * Q.n[1])(Q.at(1))), a = Q.at(.1, .14 * o), b = Q.at(2.85, .75 * o), F = line(a, b); K.beam(up(p, -.1), up(p, 1.3), .05, GALV); for (const h of [.12, 1.12]) rail(a, b, h); for (const u of [0, F.L / 2, F.L]) post(F.at(u), 1.12); K.net(up(a, .16), up(b, .16), up(b, 1.08), up(a, 1.08)); K.wallIn(four(F, 0, F.L, -.05, .05)); }

  // ==== the nets: five black poles, a cable along the top that hangs a little between them, and the net under it
  for (const P of NETS) for (let i = 0; i < P.length; i++) { const p = P[i], q = P[i + 1]; K.beam(up(p, -.3), up(p, NET + .1), .075, DARK); K.post(...p, .12); if (!q) continue; const Q = line(p, q), n = small ? 2 : 3, yp = ground(...p), yq = ground(...q), X = k => { const t = k / n, v = Q.at(Q.L * t); return [[v[0], ground(...v) + .25, v[1]], [v[0], yp + (yq - yp) * t + NET - 2.2 * t * (1 - t), v[1]]]; };
    for (let k = 0; k < n; k++) { const [a, b] = X(k), [c, d] = X(k + 1); K.net(a, c, d, b); flat(b, d, [d[0], d[1] + .04, d[2]], [b[0], b[1] + .04, b[2]], DARK); } }

  // ==== the timekeepers' building: a low ribbed shed, a flat green box, and a room up on top looking over the oval, with its stairs
  { const all = SOLID.flat().map(p => ground(...p)), base = Math.max(...all) + .04, foot = Math.min(...all) - base - .15, RIB = 0x5a7260, FLAT = 0x617a66, BRICK = 0x94624c, TRIM = 0x46584b, RUST = 0x8b4a35, X = (u, v, h) => { const [x, z] = at(u, v); return [x, base + h, z]; };
    // (each wall left to right as you face it: the car park's side, the far end, the oval's side and the near end)
    const sides = ({ u0, u1, v0, v1 }) => ({ front: K.on(at(u0, v1), at(u1, v1), base), end: K.on(at(u1, v1), at(u1, v0), base), back: K.on(at(u1, v0), at(u0, v0), base), near: K.on(at(u0, v0), at(u0, v1), base) }), skin = (F, mat, hex, h0, h1, h2 = h1, holes) => F.wall(mat, hex, [[0, h0], [F.L, h0], [F.L, h2], [0, h1]], holes);
    const roof = ({ u0, u1, v0, v1 }, h, hex, back = h, over = .1, t = .1) => { const q = [[u0 - over, v1 + over, h], [u1 + over, v1 + over, h], [u1 + over, v0 - over, back], [u0 - over, v0 - over, back]].map(([u, v, y]) => X(u, v, y)); K.plate(q, hex, { t, edge: TRIM, under: 0x6b7a70 }); };
    { const S = sides(SHED); skin(S.front, "rib", RIB, foot, 2.42); skin(S.near, "rib", RIB, foot, 2.52, 2.42); skin(S.back, "rib", RIB, foot, 2.52); roof(SHED, 2.5, 0x8b9a90, 2.6, .06, .08); }
    { const S = sides(BOX), F = S.front, L = F.L; skin(F, "plain", FLAT, foot, BOX.h); skin(S.end, "plain", FLAT, foot, BOX.h); roof(BOX, BOX.h + .08, 0x93a097, BOX.h + .08, .05, .1); K.quad(solid, X(BOX.u1, BOX.v0, foot), X(ROOM.u1, BOX.v0, foot), X(ROOM.u1, BOX.v0, BOX.h), X(BOX.u1, BOX.v0, BOX.h), rgb(FLAT, .8));
      for (const [v, h0, h1] of [[SHED.v1 - .04, foot, 2.3], [BOX.v0, 2.3, BOX.h]]) K.quad(solid, X(BOX.u0, BOX.v1, h0), X(BOX.u0, v, h0), X(BOX.u0, v, h1), X(BOX.u0, BOX.v1, h1), rgb(FLAT, .9)); if (!small) for (const u of [1.28, 2.57, 3.86]) F.flat(TRIM, u - .02, u + .02, .02, BOX.h - .05, .012);
      // (two signs on the front, and the two cooling units on the end, one above the other)
      F.box(.12, 1.95, 0, .03, 1.62, 2.72, 0x2f3f86); for (const [h, w] of [[2.44, .72], [2.2, .8], [1.98, .6], [1.78, .7]]) F.flat(0xc9d0e6, 1.035 - w, 1.035 + w, h - .045, h + .045, .045); F.box(2.22, 3.75, 0, .03, 1.72, 2.6, 0xdde3e4); F.flat(0x2c6d94, 2.22, 3.75, 1.72, 1.86, .045); F.flat(0x5fa3b8, 2.9, 3.5, 2.12, 2.26, .045);
      for (const h of [1.12, 1.92]) { const E = S.end; E.box(.35, 1.2, 0, .42, h, h + .74, FLAT, 1.08); E.flat(0x38463f, .43, 1.12, h + .1, h + .64, .44); if (!small) for (let i = 0; i < 4; i++) E.flat(0x7f9588, .43, 1.12, h + .16 + i * .13, h + .2 + i * .13, .455); } }
    { const S = sides(ROOM), H = ROOM.floor, d = STAIRS; skin(S.back, "brick", BRICK, foot, H); skin(S.end, "brick", BRICK, foot, H); S.near.wall("brick", BRICK, [[0, foot], [.62, foot], [.62, 2.3], [S.near.L, 2.3], [S.near.L, H], [0, H]]);
      skin(S.front, "rib", RIB, BOX.h - .1, 4.5); skin(S.near, "rib", RIB, H, 4.62, 4.5); S.back.wall("rib", RIB, [[0, H], [S.back.L, H], [S.back.L, 4.62], [0, 4.62]], [{ at: [.35, S.back.L - .35, H + .75, H + 1.62], glass: { cols: [.33, .67], bar: TRIM, w: .05 } }]); S.end.wall("rib", RIB, [[0, H], [S.end.L, H], [S.end.L, 4.62], [0, 4.5]], [{ at: [ROOM.v1 - d.v1 + .04, ROOM.v1 - d.v0 - .04, H, H + 1.7], gap: 0x1d2522, d: .8 }]);
      roof(ROOM, 4.58, 0x8b9a90, 4.7, .16, .09); { const F = S.front, c = F.L / 2; F.box(c - 1.8, c + 1.8, .02, .06, 3.46, 4.38, 0xd9dcd9); K.pic("agent", F.X(c - 1.75, .08, 3.48), F.X(c + 1.75, .08, 3.48), F.X(c + 1.75, .08, 4.36), F.X(c - 1.75, .08, 4.36)); }
      // the stairs: two long sides, the treads between them, and a rail each side
      const g = Math.max(ground(...at(d.u1, 0)), foot + base) - base, top = [d.u0 + .02, H - .06], low = [d.u1, g + .06], n = small ? 6 : 10, S2 = (v, a, b, t, tall) => K.beam(X(a[0], v, a[1]), X(b[0], v, b[1]), t, RUST, 1, tall); for (const v of [d.v0 + .03, d.v1 - .03]) { S2(v, top, low, .02, .09); S2(v, [top[0], top[1] + .98], [low[0], low[1] + .98], .018); S2(v, [low[0] - .02, low[1] - .1], [low[0] - .02 + 1e-5, low[1] + .98], .02); if (!small) { const k = [(top[0] + low[0]) / 2, (top[1] + low[1]) / 2]; S2(v, k, [k[0] + 1e-5, k[1] + .98], .016); } }
      for (let i = 1; i <= n; i++) { const k = i / (n + 1), u = top[0] + (low[0] - top[0]) * k, h = top[1] + (low[1] - top[1]) * k; K.quad(solid, X(u - .1, d.v1 - .05, h), X(u + .1, d.v1 - .05, h), X(u + .1, d.v0 + .05, h), X(u - .1, d.v0 + .05, h), rgb(RUST, .9)); } }
    for (const r of SOLID) K.wallIn(r); BOLLARDS.forEach(([u, v], i) => { const [x, z] = at(u, v); K.bollard(x, z, 1.15, i === 4 ? .07 : .09, i === 4 ? GALV : 0x7d7264); }); }
}
