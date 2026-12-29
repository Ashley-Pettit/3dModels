// The arcade at 7 A'Beckett Street, Inverloch, between the pie shop and Alex Scott and Staff, through to the glass at its far end. From the thirteen photos Rod took in it on 18 December 2026 (none of them in here,
// and nothing traced). It takes the place of the one worked out from Ash's photos (19 December), which had a solid roof and one bare wall: in life every second bay is glass, the agency's windows and doors run all
// down one side, and the pavers go on out to the kerb at the back.
//
// What's past the glass, under the maroon gable and along the car park, is in inverloch-beckett-back.mjs, off the photo he took from there on the 14th: the hair studio's front, the agents' board, the bins and the posts.
// That photo has the glass 3 m in from the back of the building here, so the studio's door and windows, and the step in the wall opposite, are 2 to 3 m nearer the street than when this ran to the very end.
//
// The town's two buildings are 3.64 m apart here, so what's in the arcade is where it is along it but not across it, and the shopfronts that step in and out are flat on their wall. There's no ceiling over them (Ash
// had one taken out on 20 December: "Remove this beam").
//
// u: metres across, east from the middle; w: metres in from the shopfronts on A'Beckett Street. Heights are over the paving, which climbs 80 cm to the car park.
// Not here: phone numbers, web addresses, the agency's and the studio's own badges, and any house that's really for sale: the listings are made up.
import { four, line } from "./inverloch-kit.mjs?v=13";

export const at = (u, w) => [-168.3455 + .990895 * u - .144188 * w, -337.2229 + .14461 * u + .993794 * w];
export const LEN = 33.3, N = 8, BAY = LEN / N, HALF = 1.82, KERB = 36.55, WEST = -9.66;   // (HALF: from the middle to each building's wall. The pavers behind go from WEST to 1.93, out to KERB)
export const END = 30.36, CORNER = 32.05, STEP = 26.26, IN = 1.5;   // (END: the roof stops at the glass. CORNER: where the studio's window slants away from the agency's wall. STEP: where the pie shop's wall steps in, to IN)
export const TABLES = [2.9, 5.3], FACE = -1.72, K1 = 1.0042;   // (FACE: the shopfronts, 10 cm out from the agency's wall)
export const PAVED = [[-HALF, 0], [HALF, 0], [HALF, LEN + .3], [1.93, LEN + .3], [1.93, KERB], [WEST, KERB], [WEST, LEN + .1], [-3.74, LEN + .02], [-HALF, CORNER - .05]].map(p => at(...p));
const boxed = (u0, u1, w0, w1) => [at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)];
export const POT = at(1.17, 29.93), BOARDS = [at(-.62, .85), at(-1.28, 20.3)];
// what stops you: the tables with their benches, and the wall that steps in at the back
export const SOLID = [...TABLES.map(w => boxed(.4, 1.72, w - .78, w + .78)), boxed(IN - .05, HALF, STEP - .1, LEN)];
const has = (R, x, z) => { let k = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) k = !k; return k; };
export const gone = () => false, noPeople = (x, z) => has(PAVED, x, z), clearings = [];

const RED = 0x9d2036, ALU = 0xbfae97, CREAM = 0xd8d2bf, WHITE = 0xe6e4db, TEAL = "#1f7fa3";
// a made-up view for a listing: sky, then hills or the sea, then a house or paddocks
const view = (g, x, y, w, h, k) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const f = (c, a, b, e, d) => { g.fillStyle = c; g.fillRect(x + w * a, y + h * b, w * e, h * d); }; f(["#a9cde8", "#8fc0e4", "#c3dcea", "#9ccbe6"][k % 4], 0, 0, 1, 1);
  if (k % 4 === 0) { f("#2f7fb0", 0, .34, 1, .3); f("#d9c79a", 0, .6, 1, .08); f("#5f8a3f", 0, .66, 1, .34); } else if (k % 4 === 1) { f("#6f9a4c", 0, .5, 1, .5); f("#e9e4d8", .2, .36, .62, .34); g.fillStyle = "#5a4a40"; g.beginPath(); g.moveTo(x + w * .13, y + h * .38); g.lineTo(x + w * .5, y + h * .16); g.lineTo(x + w * .89, y + h * .38); g.fill(); f("#3d4f5a", .3, .46, .14, .14); f("#3d4f5a", .58, .46, .14, .14); }
  else if (k % 4 === 2) { f("#4d7a3b", 0, .4, 1, .6); f("#86a955", .08, .52, .5, .3); f("#b4a56a", .55, .62, .4, .3); } else { f("#3f6b34", 0, .3, 1, .4); f("#2a93b5", .12, .56, .7, .3); f("#cfd3cc", .12, .52, .7, .05); } g.restore(); };
const badge = (g, x, y, w, h) => { g.fillStyle = "#c3202f"; g.fillRect(x, y, w, h); g.fillStyle = "#f4f1ec"; g.fillRect(x + w * .02, y + h * .05, w * .96, h * .9); g.fillStyle = "#c3202f"; g.fillRect(x + w * .035, y + h * .1, w * .93, h * .8); };
const poster = k => (g, w, h, { box, text }) => { box("#c62030", 0, 0, w, h); text("FOR SALE", w / 2, h * .055, h * .066, w * .82, "#fbf6f2", { weight: 800 }); box("#f1dcd8", w * .1, h * .105, w * .8, h * .012); view(g, w * .05, h * .14, w * .9, h * .4, k); for (let i = 0; i < 6; i++) box("#eab9b6", w * .06, h * (.565 + i * .026), w * [.86, .8, .84, .74, .85, .5][i], h * .01); for (let i = 0; i < 3; i++) view(g, w * (.05 + i * .305), h * .74, w * .29, h * .12, k + i + 1); text("ALEX SCOTT", w * .3, h * .905, h * .036, w * .46, "#fbf6f2", { weight: 800 }); text("AND STAFF", w * .3, h * .943, h * .03, w * .36, "#fbf6f2", { weight: 700 }); };
export const art = {
  one: [.98, 1.9, 62, poster(0), false, 1], two: [.98, 1.9, 62, poster(1), false, 1], three: [.98, 1.9, 62, poster(2), false, 1],
  head: [2.4, .84, 56, (g, w, h, { box, text }) => { box("#c62030", 0, 0, w, h); text("ALEX SCOTT", w * .34, h * .27, h * .27, w * .52, "#fbf6f2", { weight: 900 }); text("AND STAFF", w * .34, h * .5, h * .17, w * .34, "#fbf6f2", { weight: 800 }); text("REAL ESTATE", w * .34, h * .77, h * .17, w * .46, "#fbf6f2"); text("SALES", w * .81, h * .24, h * .13, w * .2, "#fbf6f2"); text("RENTALS", w * .81, h * .62, h * .13, w * .24, "#fbf6f2"); for (const y of [.37, .46, .75, .84]) box("#eab9b6", w * .7, h * y, w * .22, h * .028); }, false, 1],
  stays: [2.2, 1, 56, (g, w, h, { box, text }) => { box("#2390ab", 0, 0, w, h); box("#1f6f9a", 0, 0, w * .42, h); box("#33a9c4", 0, h * .3, w * .42, h * .36); box("#6e5a45", 0, 0, w * .2, h * .26); box("#7d6549", 0, h * .74, w * .13, h * .26); text("INVERLOCH", w * .7, h * .2, h * .15, w * .5, "#f3f8f8"); text("Short Stays", w * .7, h * .38, h * .16, w * .46, "#f3f8f8", { weight: 600 }); for (let i = 0; i < 4; i++) box("#bfe0e6", w * .48, h * (.55 + i * .09), w * [.44, .4, .43, .3][i], h * .03); }, false, 1],
  cards: [1.5, 1.6, 56, (g, w, h, { box }) => { box("#1c2226", 0, 0, w, h); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = w * (.03 + c * .243), y = h * (.03 + r * .325); box("#eef0ee", x, y, w * .215, h * .285); box("#c62030", x, y, w * .215, h * .035); view(g, x + w * .012, y + h * .045, w * .19, h * .14, r * 4 + c); box("#aab0b2", x + w * .015, y + h * .205, w * .17, h * .018); box("#aab0b2", x + w * .015, y + h * .24, w * .12, h * .018); } }, false, 1],
  name: [1.6, .5, 60, (g, w, h, { box, text }) => { box("#eceae3", 0, 0, w, h); badge(g, w * .06, h * .12, w * .88, h * .76); text("ALEX SCOTT", w / 2, h * .4, h * .36, w * .72, "#fbf6f2", { weight: 900 }); text("AND STAFF", w / 2, h * .7, h * .22, w * .4, "#fbf6f2", { weight: 800 }); }, false, 1],
  rentals: [1.2, .5, 60, (g, w, h, { box, text }) => { box("#eceae3", 0, 0, w, h); text("RENTALS", w / 2, h * .52, h * .46, w * .84, "#25282a", { weight: 800 }); }, false, 1],
  est: [.86, .5, 60, (g, w, h, { box, text }) => { box("#eceae3", 0, 0, w, h); text("Est.", w * .46, h * .3, h * .36, w * .5, "#c3202f", { weight: 600, turn: -.05 }); text("1886", w * .54, h * .68, h * .42, w * .6, "#c3202f", { weight: 600, turn: -.05 }); }, false, 1],
  holiday: [.6, .92, 70, (g, w, h, { box, text }) => { box("#ecebe6", 0, 0, w, h); for (const [t, y, s] of [["RENTALS", .1, .12], ["AND", .2, .06], ["HOLIDAY", .3, .12], ["ACCOMMODATION", .41, .07]]) text(t, w / 2, h * y, h * s, w * .86, "#1f2224", { weight: 800 }); box("#1f2224", w * .36, h * .56, w * .42, h * .06); g.fillStyle = "#1f2224"; g.beginPath(); g.moveTo(w * .18, h * .59); g.lineTo(w * .42, h * .49); g.lineTo(w * .42, h * .69); g.fill(); badge(g, w * .1, h * .76, w * .8, h * .17); text("ALEX SCOTT", w / 2, h * .845, h * .075, w * .64, "#fbf6f2", { weight: 900 }); }, false, 1],
  chop: [1.9, .86, 60, (g, w, h, { box, text }) => { box(TEAL, 0, 0, w, h); g.fillStyle = "#ecebe6"; g.beginPath(); for (const [i, [x, y]] of [[0, .3], [.3, .16], [.7, .16], [1, .3], [1, .7], [.7, .84], [.3, .84], [0, .7]].entries()) g[i ? "lineTo" : "moveTo"](w * x, h * y); g.fill(); text("CHOP", w / 2, h * .44, h * .36, w * .5, "#23272a", { weight: 900 }); text("SHOP", w / 2, h * .69, h * .13, w * .2, "#23272a"); }, false, 1],
};

export function build(K, T = {}) {
  const { quad, tri, solid, rgb, small, box, beam, ground } = K, y = Array.from({ length: N + 1 }, (_, i) => ground(...at(0, i * BAY)) + .16);
  const lev = w => { const i = Math.max(0, Math.min(N - 1, Math.floor(w / BAY))), k = w / BAY - i; return y[i] + (y[i + 1] - y[i]) * k; }, X = (u, w, h) => { const [x, z] = at(u, w); return [x, lev(w) + h, z]; }, foot = (u, w) => ground(...at(u, w)) + .16;
  const EAVE = 3.08, RIDGE = 4.56, along = line(at(0, 0), at(0, 1)).u, over = line(at(0, 0), at(1, 0)).u;
  // ---- the pavers, from the footpath right through and out to the kerb
  K.lay({ paver: 0xa06a5b }, PAVED, .125); K.floor(PAVED, (x, z) => ground(x, z) + .165);

  // ---- the pie shop's side: a brick corner, then cream block hung with the agency's listings. It steps in for the last few metres, on a foot of brown brick
  for (let i = 0; i < 7; i++) { const F = K.on(at(HALF, i * BAY), at(HALF, (i + 1) * BAY), y[i]), d = y[i + 1] - y[i], L = F.L, h = u => d * u / L, part = (mat, hex, a, b, top = 3.14, o = .06) => F.skin(mat, hex, [[a, h(a) - .2], [b, h(b) - .2], [b, h(b) + top], [a, h(a) + top]], [], { o }), end = i === 6 ? STEP + .08 - i * BAY : L;
    if (!i) { part("brick", 0x7d3f31, 0, 1.24); part("block", CREAM, 1.24, L); } else part("block", CREAM, 0, end);
    if (i < 6) F.skin("plain", 0xa39f95, [[0, h(0) + 3.14], [L, h(L) + 3.14], [L, h(L) + 4.62], [0, h(0) + 4.62]], [], { o: .05 });   // (the wall over it, through the glass. From there back it's the block building's own)
    const hang = (name, w0, w1, h0, h1, o = .085) => { const a = (w0 - i * BAY) * K1, b = (w1 - i * BAY) * K1, k = h((a + b) / 2); F.pic("scottArcade." + name, a, b, k + h0, k + h1, o); };
    const w = i * BAY; if (!i) { hang("head", 1.5, 3.9, 2.16, 3); ["one", "three", "two"].forEach((n, j) => hang(n, 1.42 + j * .88, 2.24 + j * .88, .46, 2.06)); }
    else if (i === 2) { hang("stays", w + .5, w + 2.7, 2.02, 3.02); ["two", "one", "three"].forEach((n, j) => hang(n, w + .3 + j * 1.02, w + 1.22 + j * 1.02, .3, 1.94)); } else if (i < 6) ["three", "two", "one"].forEach((n, j) => hang(["one", "two", "three"][(j + i) % 3], w + .4 + j * 1.18, w + 1.4 + j * 1.18, .42, 2.36));
    if (i === 6) { F.flat(0xcbbf9f, .16, 1.12, h(.16) + 1.06, h(1.12) + 1.92, .075); } }
  { const A = at(IN, STEP), B = at(IN, LEN - .03), d = lev(LEN - .03) - lev(STEP), F = K.on(A, B, lev(STEP)), G = K.on(at(HALF, STEP), A, lev(STEP)); F.skin("block", CREAM, [[0, .42], [F.L, d + .42], [F.L, d + 3.14], [0, 3.14]]); quad(solid, F.X(0, .03, -.2), F.X(F.L, .03, d - .2), F.X(F.L, .03, d + .42), F.X(0, .03, .42), rgb(0x7f4c3b)); quad(solid, F.X(0, .03, .42), F.X(F.L, .03, d + .42), F.X(F.L, 0, d + .42), F.X(0, 0, .42), rgb(0x8f5644));
    G.skin("block", CREAM, [[0, -.2], [G.L, -.2], [G.L, 3.14], [0, 3.14]], [], { k: .92 }); quad(solid, F.X(0, 0, 3.14), F.X(F.L, 0, d + 3.14), F.X(F.L, -.3, d + 3.14), F.X(0, -.3, 3.14), rgb(0xb9b4a4)); K.pole(...at(1.62, STEP - .14), lev(STEP) - .1, lev(STEP) + 3, .045, 0x2a2a2c); }

  // ---- the agency's side: its windows and doors, one after another, white walls and sills between them. At the far end, the hair studio's door with its chain curtain, and its window
  const LISTS = { hex: 0x39444a, low: 0x1b2124 }, wins = [
    { i: 0, w: [.5, 3.6], h: [.52, 2.12], cards: 2, sign: "name" }, { i: 1, w: [4.45, 5.35], h: [.02, 2.62], door: 0x2d363b }, { i: 1, w: [5.5, 7.05], h: [.52, 2.12], cards: 1, sign: "name" },
    { i: 2, w: [8.6, 9.5], h: [.02, 2.62], door: 0x2d363b }, { i: 2, w: [9.6, 10.46], h: [.3, 2.12], cards: 1, sign: "est" }, { i: 2, w: [10.62, 12.3], h: [.52, 2.12], lets: 4, sign: "rentals" }, { i: 3, w: [12.7, 13.7], h: [.52, 2.62], lets: 2, button: 12.5 },
    { i: 4, w: [17.25, 18.15], h: [.02, 2.62], door: 0x5a1f28 }, { i: 4, w: [18.3, 19.9], h: [.52, 2.12], cards: 1, sign: "rentals" }, { i: 5, w: [21.2, 24.2], h: [.42, 2.12], lets: 4, cols: [.5], sign: "name" },
    { i: 6, w: [25.55, 26.5], h: [.02, 2.12], door: 0x85888a, light: [2.18, 2.72] }, { i: 6, w: [27.2, 29.02], h: [.5, 2.72], cols: [.5], rows: [.72] }, { i: 7, w: [29.26, 30.22], h: [.5, 2.72], rows: [.72] }];
  for (let i = 0; i < N; i++) { const e = Math.min((i + 1) * BAY, CORNER), F = K.on(at(FACE, e), at(FACE, i * BAY), lev(e)), d = y[i] - lev(e), L = F.L, h = u => d * u / L, own = wins.filter(q => q.i === i).map(q => { const a = (e - q.w[1]) * K1, b = (e - q.w[0]) * K1; return { ...q, a, b, k: h((a + b) / 2) }; });
    const opens = own.flatMap(q => { const o = { at: [q.a, q.b, q.k + q.h[0], q.k + q.h[1]], d: .06 }, sill = q.h[0] > .1 ? { sill: 0xd9d6cc } : {}; return q.door ? [{ ...o, door: q.door, frame: ALU, knob: q.door !== 0x85888a }, ...(q.light ? [{ ...o, at: [q.a, q.b, q.k + q.light[0], q.k + q.light[1]], glass: { bar: ALU, ...LISTS } }] : [])] : [{ ...o, glass: { bar: ALU, w: .06, cols: q.cols || (q.cards === 2 ? [.5] : []), rows: q.rows || [], ...LISTS }, ...sill }]; });
    F.wall("plain", WHITE, [[0, -.2], [L, d - .2], [L, d + 3.14], [0, 3.14]], opens);
    for (const q of own) { const m = (q.a + q.b) / 2, n = q.cards || 0; for (let j = 0; j < n; j++) { const s = (q.b - q.a) / n; F.pic("scottArcade.cards", q.a + s * j + .1, q.a + s * (j + 1) - .1, q.k + q.h[0] + .09, q.k + q.h[1] - .09, -.028); }
      // (the homes for rent, and the button on the wall between two of them: inverloch-agent-windows.mjs puts them up. These three had their blinds down until Ash, 30 December 2026: "Add some low res made up ones")
      if (q.lets) { F.flat(0xb3202f, q.a + .07, q.b - .07, q.k + q.h[0] + .07, q.k + q.h[0] + .2, -.048); for (const [a, b] of q.cols ? [[q.a, m + .06], [m - .06, q.b]] : [[q.a, q.b]]) (T.agentWindows ??= []).push({ who: "scott", X: F.X, o: -.045, at: [a + .1, b - .1, q.k + q.h[0] + .25, q.k + q.h[1] - .1], cols: q.lets, ...(q.button ? { button: [(e - q.button) * K1, .03, h((e - q.button) * K1) + 1.52] } : {}) }); }
      if (q.sign) { const W = { name: 1.6, est: .86, rentals: 1.2 }[q.sign], one = (c, s) => F.pic("scottArcade." + s, c - { name: .8, est: .43, rentals: .6 }[s], c + { name: .8, est: .43, rentals: .6 }[s], q.k + 2.2, q.k + 2.7, .024); F.box(q.a, q.b, 0, .02, q.k + 2.17, q.k + 2.73, 0xe4e1d8); if (q.b - q.a > 2.9) { one(q.b - .85, "name"); one(q.a + .7, "rentals"); } else if (W < q.b - q.a + .01) one(m, q.sign); else F.pic("scottArcade." + q.sign, q.a + .02, q.b - .02, q.k + 2.22, q.k + 2.68, .024); } }
    if (i === 1) F.box(.35, .78, 0, .16, h(.5) + 1.15, h(.5) + 1.75, 0xb7bab8);   // (the letterbox)
    if (i === 6 && !small) { const q = own[0]; for (let j = 1; j < 12; j++) { const u = q.a + .07 + (q.b - q.a - .14) * j / 12; F.flat(0x5d6062, u - .008, u + .008, q.k + .06, q.k + 2.04, -.05); } } }
  { const w = 26.02, c = at(-1.32, w), f = foot(-1.32, w); box(c, along, 1, .018, .56, f + .004, 0x5b4a3a); }   // (the studio's doormat)

  // ---- the frame: red posts down the block wall, a red beam along each side, and a pair of rafters at every bay
  for (let i = 0; i <= N; i++) { const w = i === N ? END - .1 : i * BAY + (i ? 0 : .1); if (i < N - 1) box(at(1.66, w), along, .13, i ? EAVE + .28 : EAVE + .42, .13, lev(w) - .3, RED); for (const s of [-1, 1]) beam(X(s * 1.68, w, EAVE), X(0, w, RIDGE), .055, RED, 1, .1); }
  box(at(-1.66, .1), along, .13, EAVE + .42, .13, lev(.1) - .3, RED);
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const a = i * BAY, b = Math.min(a + BAY, END); beam(X(s * 1.67, a || .1, EAVE), X(s * 1.67, b, EAVE), .055, RED, .97, .085);
    // every second bay is iron, dark underneath, with a rafter in the middle of it. The ones between are glass: you see the sky, so there's only its bars
    if (i % 2) { K.plate([X(s * 1.76, a, EAVE + .06), X(s * 1.76, b, EAVE + .06), X(0, b, RIDGE + .14), X(0, a, RIDGE + .14)], 0xa7aba9, { eave: along, t: .03, under: 0x4c504d, edge: 0x8b8f8d, skip: [0, 2] }); if (b - a > 2) beam(X(s * 1.66, a + BAY / 2, EAVE + .02), X(0, a + BAY / 2, RIDGE + .02), .035, RED, .95, .06); }
    else { const n = small ? 4 : 5; for (let j = 1; j < n; j++) { const w = a + BAY * j / n; beam(X(s * 1.68, w, EAVE + .1), X(0, w, RIDGE + .06), .02, ALU, 1, .03); } } }
  for (let i = 0; i < N; i++) beam(X(0, i * BAY, RIDGE + (i % 2 ? -.02 : .04)), X(0, Math.min((i + 1) * BAY, END), RIDGE + (i % 2 ? -.02 : .04)), i % 2 ? .05 : .025, i % 2 ? 0x2b2d2e : ALU, 1, i % 2 ? .05 : .03);
  // the street end's gable is iron on a red beam (the far end's boards and its glass are in inverloch-beckett-back.mjs)
  { const w = .04, up = small ? 1 : 2; beam(X(-1.6, .1, EAVE - .04), X(1.6, .1, EAVE - .04), .05, RED, .9, .09); tri(solid, X(-1.62, w, EAVE + .04), X(1.62, w, EAVE + .04), X(0, w, RIDGE - .02), rgb(0x585c59)); for (let j = 1; j <= up; j++) beam(X(-1.62 + j * .5, w + .03, EAVE + .06 + j * .4), X(1.62 - j * .5, w + .03, EAVE + .06 + j * .4), .015, 0x3f4341, 1, .012); }

  // ---- in it: two black tables with a bench each side, the red board inside the way in and the white one half way along, the studio's sign on its chains, a teal pot by the glass
  for (const w of TABLES) { const f = foot(1.05, w), T = 0x8d8577, B = 0x222426; box(at(1.05, w), over, 1.24, .045, .7, f + .72, T); box(at(1.05, w), over, 1.2, .05, .66, f + .668, B); for (const a of [-.55, .55]) for (const b of [-.29, .29]) box(at(1.05 + a, w + b), over, .06, .668, .06, f, B); for (const s of [-1, 1]) { box(at(1.05, w + s * .6), over, 1.12, .04, .3, f + .43, T); for (const a of [-.48, .48]) box(at(1.05 + a, w + s * .6), over, .05, .428, .26, f, B); } }
  const folding = (name, p, w, h, edge) => { const g = ground(...p) + .165, q = s => [p[0] + over[0] * s, p[1] + over[1] * s], F = K.on(q(w / 2), q(-w / 2), g), G = K.on(q(-w / 2), q(w / 2), g), s = h * .24; for (const P of [F, G]) { K.pic("scottArcade." + name, P.X(0, s, .04), P.X(w, s, .04), P.X(w, .02, h), P.X(0, .02, h)); quad(solid, P.X(0, s - .03, .02), P.X(w, s - .03, .02), P.X(w, -.012, h), P.X(0, -.012, h), rgb(0x2b2d2f)); for (const u of [-.015, w + .015]) beam(P.X(u, s + .01, 0), P.X(u, .02, h + .02), .012, edge); } K.post(...p, .3); };
  folding("three", BOARDS[0], .5, .95, 0x1f2022); folding("holiday", BOARDS[1], .6, .92, 0x2a2c2e);
  { const w = 6 * BAY + .18, a = [-.95, .95]; for (const [p, q] of [[at(a[0], w), at(a[1], w)], [at(a[1], w), at(a[0], w)]]) { const F = K.on(p, q, lev(w)); F.pic("scottArcade.chop", 0, F.L, 2.36, 3.22, .025); } box(at(0, w), over, 1.93, .89, .034, lev(w) + 2.345, 0x2a2c2f); for (const u of [-.86, .86]) beam(X(u, w, 3.23), X(u, w, RIDGE - (RIDGE - EAVE) * .86 / 1.68 - .04), .008, 0x3a3c3e); }
  const pot = (p, f, r, h, plant) => { K.pole(...p, f - .02, f + h, r, 0x1d6f78); plant(f + h); K.post(...p, r); };
  pot(POT, foot(1.17, 29.93), .23, .5, y0 => { const [x, z] = POT; K.leaves(x, y0 + .2, z, .3, .27, 0x4f6d35, { rough: .3, sprays: small ? 2 : 5 }); });
  for (const r of SOLID) K.wallIn(r);
}
