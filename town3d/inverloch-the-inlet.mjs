// The Inlet, the pub and bistro at 3 to 5 The Esplanade, and its deck in the parking bays out the front (Ash, 26 December 2026: "More detail to the inlet in Inverloch plz",
// then "i met the business"). It was a plain charcoal box whose roof followed the ground, from Ash's photos of 14 December 2026.
//
// The shapes were measured off Google Street View of October 2025, from four spots along the road lined up with each other (they agree to about 10 cm, a bit more for what's well back),
// and the roofs and the deck's size off the state's aerial photo. No picture of either is in here. The signs are in plain lettering with a plain hexagon, not the pub's own badge.
//
// What doesn't show from the street is plain: the back, the roofs' small things, and the inside, where the glass is dark. What stood there that day and isn't the pub's own, like the
// motorbikes, is left out, and so are its cameras.
//
// Every height is over Y, which is how high the camera in the street was. The land the front stands on is levelled to suit (tools/inverloch/inlet_land.py), and the parking bays and
// their kerb are inverloch-lots.mjs's.
import { line, four, inside, clear } from "./inverloch-kit.mjs?v=15";

export const Y = 12.4;
// the plan, x east and z south: the cafe's porch, the wall with the long window, the entry, the right wing, the back
export const PORCH = [[6.1, -274.75], [10.4, -270.95]], BAY = [[11.75, -271.99], [17.57, -270.64]], ENTRY = [[17.28, -268.19], [21.6, -267.57]], WING = [[20.3, -263.5], [30.1, -258.15]], BACK = [[33.6, -289.9], [24.3, -290.9], [9.4, -292.6]];
const GABLE = [[6.27, -275.35], [19.4, -272.92]];                  // the big gable's foot, behind the porch
export const OUTLINE = [PORCH[0], PORCH[1], BAY[0], BAY[1], ENTRY[0], ENTRY[1], WING[0], WING[1], ...BACK];
// the wall of upright sleepers that holds up the ramp to the entry, with the rail along it as far as its fifth corner, then forward round the pencil pine to the steps
export const SLEEPERS = [[11.96, -270.38], [13.43, -270.12], [14.89, -269.85], [16.2, -269.5], [17.1, -268.65], [16.8, -267.35], [18, -267.08]];
// the picnic tables in the forecourt, and the way they point (at the building, near enough square to the road)
export const TABLES = [[12.99, -268.56], [15.45, -268.5], [14.54, -266.8], [16.4, -265.8]], POINT = [.469, -.883];
// the deck: two steel frames the size of a 40 foot container, side by side in the parking bays. s along it from its west end, o out from its front to the road (minus is towards the footpath)
export const DECK = line([8.14, -261.71], [18.3, -255]), DEEP = 4.7, JOIN = -2.35, D = (s, o) => DECK.at(s, o);
let fall = .046; export const deckBase = s => 9.64 - fall * s;       // (it lies on the bays, which fall to the east: less on Medium and Low, whose ground is coarser, so `build` asks the ground)
const ring = (a, b, c, d) => four(DECK, a, b, c, d);
export const FLOOR = .32, WAYS = { path: [4.25, 5.35] };   // its floor over the asphalt, and the way in off the footpath (from s to s)
export const STEPS = 5, PATH = [-6.85, -5.75];                       // steps up to the door, and the footpath, o to o
// the kerb along the bays (its line, o at s: inverloch-lots.mjs's), let down at the ramp off the road from s to s, with its sides splayed that much further, and the drain with a lid on it
export const KERB = s => -4.72 - .008 * (s + 6.5), RAMP = [-3.6, -1.35], SPLAY = .55, DRAIN = [18.35, 20.45];
export const gone = () => false;
export const noPeople = (x, z) => inside(ring(-.4, 12.6, -DEEP - .2, .4), x, z) || inside(OUTLINE, x, z) || inside([D(-4.2, PATH[0]), D(9.4, PATH[0]), WING[0], ENTRY[0], BAY[1], BAY[0], PORCH[1]], x, z);
// (what the model scatters along the front, and its own lane up the side, which is narrower than the drive: from under the bays' asphalt to under the car park's)
export const clearings = [...clear([D(-12, -4.95), D(21.6, -4.95), D(21.6, -7.1), D(-12, -7.1)]), ...clear([D(-7.2, -7.05), D(9, -7.05), [20, -264.5], [17.2, -268.2], [12, -270.9], [8.4, -272.3]]), ...clear([D(-11, -3.9), D(-6.6, -3.9), [8.6, -293.7], [4.6, -294]]).map(c => ({ ...c, roads: true }))];

const hexagon = (g, x, y, r, w, hex) => { g.strokeStyle = hex; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); };
const spaced = (H, t, x, y, size, wide, hex, more) => H.text([...t].join("\u200a"), x, y, size, wide, hex, more), THIN = { weight: 400, face: "'Century Gothic', Futura, 'Avenir Next', Arial, sans-serif" };
const board = (one, two) => (g, w, h, H) => { H.box("#1a1e24", 0, 0, w, h); H.box("#cdd5dc", 3, 3, w - 6, h - 6); spaced(H, "THE INLET", w / 2, h * .38, h * .42, w * .66, "#2a3038", THIN); H.text(one, w * .28, h * .78, h * .11, w * .3, "#4b535c", THIN); hexagon(g, w / 2, h * .78, h * .1, h * .018, "#3b434c"); H.text(two, w * .72, h * .78, h * .11, w * .26, "#4b535c", THIN); };
const lines = (g, x, y, w, h, n, hex, rnd) => { g.fillStyle = hex; for (let i = 0; i < n; i++) g.fillRect(x + w * (.08 + rnd() * .06), y + h * (i + .5) / n, w * (.5 + rnd() * .34), Math.max(1, h / n * .32)); };
// (all on the kit's first picture, sized so that neither of its two has to grow)
export const art = {
  sign: [2.12, .62, 88, board("INVERLOCH", "ESTD 1997")], dining: [1.46, .56, 86, board("DINING", "CATERING")],
  black: [.6, .78, 92, (g, w, h, H) => { H.box("#14171b", 0, 0, w, h); hexagon(g, w / 2, h * .33, h * .2, h * .022, "#dfe3e6"); hexagon(g, w / 2, h * .33, h * .125, h * .014, "#dfe3e6"); spaced(H, "THE INLET", w / 2, h * .65, h * .13, w * .84, "#e6e9eb", THIN); H.text("BOOKINGS  CATERING  BISTRO  EVENTS", w / 2, h * .77, h * .035, w * .8, "#aab1b7", THIN); }],
  notice: [.78, 1.7, 60, (g, w, h, H) => { H.box("#b9c0c6", 0, 0, w, h); spaced(H, "THE INLET", w / 2, h * .1, h * .07, w * .8, "#4a5058", THIN); lines(g, w * .1, h * .2, w * .8, h * .3, 7, "#7b838b", H.rnd); lines(g, w * .1, h * .56, w * .8, h * .34, 8, "#7b838b", H.rnd); }],
  menu: [1.54, .74, 63, (g, w, h, H) => { H.box("#15181c", 0, 0, w, h); for (const [x, y, a, b] of [[.03, .06, .29, .88], [.355, .06, .29, .42], [.355, .52, .29, .42], [.68, .06, .29, .88]]) { H.box("#aeb8c1", w * x, h * y, w * a, h * b); lines(g, w * (x + .015), h * (y + .03), w * (a - .03), h * (b - .06), b > .5 ? 13 : 6, "#5d6771", H.rnd); } }],
  chalk: [.36, .8, 77, (g, w, h, H) => { H.box("#1b1f22", 0, 0, w, h); ["LIVE", "MUSIC", "EVERY", "SUNDAY"].forEach((t, i) => H.text(t, w / 2, h * (.16 + i * .22), h * .14, w * .82, "#b9bfc2", { weight: 400, face: "'Comic Sans MS', 'Chalkboard SE', cursive" })); }],
  coffee: [.62, .76, 62, (g, w, h, H) => { H.box("#1c1f23", 0, 0, w, h); H.box("#a4532c", 0, 0, w * .4, h); g.fillStyle = "#5b2a17"; g.beginPath(); g.ellipse(w * .2, h * .5, w * .13, h * .2, .3, 0, 6.3); g.fill(); H.text("Coffee", w * .7, h * .26, h * .2, w * .52, "#d9dcdd", { weight: 700 }); lines(g, w * .44, h * .42, w * .5, h * .5, 5, "#8c9296", H.rnd); }],
  stone: [2.8, 1, 50, (g, w, h, H) => { H.box("#e5842f", 0, 0, w, h); H.text("STONE &", w / 2, h * .33, h * .3, w * .4, "#fbf3e4", { weight: 800 }); H.text("WOOD", w / 2, h * .66, h * .32, w * .36, "#fbf3e4", { weight: 800 }); g.strokeStyle = g.fillStyle = "#f8dcae"; for (const [x, y, k] of [[.14, .3, 1], [.24, .44, .7], [.86, .3, 1], [.76, .44, .7]]) { g.lineWidth = h * .035 * k; g.beginPath(); g.moveTo(w * x, h * y); g.quadraticCurveTo(w * x + h * .05, h * (y + .3), w * x - h * .03, h * .92); g.stroke(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; g.beginPath(); g.ellipse(w * x + Math.cos(a) * h * .11 * k, h * y + Math.sin(a) * h * .09 * k, h * .12 * k, h * .028 * k, a, 0, 6.3); g.fill(); } } }, false, 1],
  dogs: [.42, .6, 74, (g, w, h, H) => { H.box("#c9ced2", 0, 0, w, h); g.strokeStyle = "#b3312b"; g.lineWidth = w * .09; g.beginPath(); g.arc(w / 2, h * .36, w * .32, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(w * .28, h * .2); g.lineTo(w * .72, h * .52); g.stroke(); H.text("NO DOGS", w / 2, h * .74, h * .1, w * .84, "#2b3036"); H.text("ON THIS DECK", w / 2, h * .87, h * .07, w * .84, "#2b3036"); }],
};

const SLATE = 0x616d7b, CAP = 0x2b323c, BLACK = 0x22272e, STEEL = 0x2a2e33, BAR = 0x59636f, TIMBER = 0x80624a, STOOL = 0x5c483b, STEP = 0x666c71, METAL = 0xcdd1d2, IRON = 0xaab6bd;
const GLASS = { hex: 0x252f3c, low: 0x0d1014, bar: BAR, w: .045 }, DOORS = { ...GLASS, bar: BLACK, w: .06 }, WOOD = [0x44312b, 0x4b3831, 0x3d2c27], SLAT = 0x966c60, PALE = 0xb2a98c, CLAD = [0x574538, 0x4f3f34, 0x5e4a3c], DARK = 0x5a463a, POLE = 0x7a4c3f;

// ---- what's in the front's big openings while the doors are shut: dark glass, its bars, and the doors. You can walk in now (Ash, 30 December 2026: "i want to be able to walk inside the inlet hotel and get a beer"), so it's apart:
// inverloch-inlet-inside.mjs has it up from far off, and swaps it for clear glass and the bar behind it as you come near. Built in here with the rest if that couldn't be loaded (globalThis.anInletOpens).
// SHUT: the two doorways, for what stops you while they are. In the walls' own metres: [u from, to] of the cafe's front, and of the main doors
export const SHUT = { cafe: [3.32, 4.2], main: [.35, 2.55] };
const cafeWall = K => { const G = line(...GABLE); return K.on(G.at(0, 0), G.at(6.3, 0), Y); }, mainWall = K => { const F = line(...ENTRY); return K.on(F.at(.3, -2.3), F.at(F.L + .25, -2.3), Y); }, gapOf = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]];
const OPEN = { window: [.77, 2.78, -.69, .8], glass: [3.32, 6.22, -1.98, .8], main: [.35, 2.55, -1.83, .55], bay: [.78, 5.914, -1.08, .82] };
export function front(K) { const B = cafeWall(K), D = mainWall(K), F = K.on(...BAY, Y);
  B.glass(gapOf(OPEN.window), { ...DOORS, d: .1, rows: [.54] }); B.glass(gapOf(OPEN.glass), { ...DOORS, d: .12, cols: [.3, .315, .64], rows: [.79] }); B.box(3.35, 3.4, -.09, -.02, -1.1, -.75, 0xb9bdbd);
  D.glass(gapOf(OPEN.main), { ...DOORS, d: .08, bar: 0x30363e, w: .07, cols: [.5], rows: [.42] }); for (const u of [1.36, 1.54]) D.box(u - .02, u + .02, .0, .05, -1.05, -.6, 0xb4b9ba);
  { const [u0, u1, h0, h1] = OPEN.bay; F.flat(0x0d1014, u0, u1, h0, h1, -.62); panes(K, F, u0, u1, 5, h0, .42, h1, 0x4a576f); } }
// a long window's panes: standing up, and over them a row that leans back in under the wall's edge. `sky`: what those show
function panes(K, F, u0, u1, n, sill, turn, head, sky) { const d = .56, step = (u1 - u0) / n; F.glass([[u0, sill], [u1, sill], [u1, turn], [u0, turn]], { ...GLASS, d: .14, cols: Array.from({ length: n - 1 }, (_, i) => (i + 1) / n) });
  for (let i = 0; i < n; i++) { const a = u0 + step * i, b = a + step, k = .88 + .22 * ((i * 7) % 5) / 5; K.quad(K.shine, F.X(a, -.14, turn), F.X(b, -.14, turn), F.X(b, -d, head), F.X(a, -d, head), K.rgb(sky, k)); }
  for (let i = 0; i <= n; i++) { const u = Math.min(u1 - .03, Math.max(u0 + .03, u0 + step * i)); K.beam(F.X(u, -.125, turn), F.X(u, -d + .015, head), .024, BAR); }
  F.box(u0, u1, -.14, -.09, turn - .025, turn + .025, BAR); }

export function build(K, T, m) {
  const { rgb, ground, small, solid, shine, quad, tri } = K, on = K.on;
  // the lowest the ground gets along a wall's foot, under the wall's own zero; every wall goes into the ground
  const foot = (F, deep = .5) => { let y = Infinity; for (let i = 0; i <= 8; i++) for (const o of [0, .5]) y = Math.min(y, ground(...F.at(F.L * i / 8, o))); return y - F.base - deep; };
  const flat = (R, y, hex, k = 1) => { for (const f of K.cut(R)) tri(solid, ...f.map(p => [p[0], y, p[1]]), rgb(hex, k)); };
  const box4 = (R, y0, y1, hex) => K.slab(R, y0, y1, hex, hex);
  // a wall's top edge: a dark cap along these points of it, whichever way they slope
  const cap = (F, pts, wide = .13) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; K.beam(F.X(a[0], -wide + .07, a[1] + .035), F.X(b[0], -wide + .07, b[1] + .035), wide, CAP, 1, .05); } };
  // solar panels: each one by itself with the roof showing between them. `at`: a place on the roof, from 0 to 1 each way
  const panels = (at, n, k) => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const e = .012, a = i / n + e / 2, b = (i + 1) / n - e / 2, c = j / k + e, d = (j + 1) / k - e; quad(solid, at(a, c), at(b, c), at(b, d), at(a, d), rgb((i + j) % 2 ? 0x25324d : 0x212d46)); } };
  // a wall with a long window in it (`panes`). sky: what the top row shows; none, and the hole's left for `front`
  const long = (F, edge, u0, u1, n, sill, turn, head, sky) => { const d = .56, hole = [[u0, sill], [u1, sill], [u1, head], [u0, head]]; F.skin("plain", SLATE, edge, [hole]); F.jamb(hole, d + .06, SLATE, .8); if (sky != null) { F.flat(0x0d1014, u0, u1, sill, head, -d - .06); panes(K, F, u0, u1, n, sill, turn, head, sky); } F.box(u0 - .05, u1 + .05, -.02, .05, sill - .07, sill, SLATE, .9); };
  // a wall of upright sleepers from a to b, its top at these heights, facing you with a on your left
  const sleepers = (a, b, ya, yb) => { const Q = on(a, b), L = Q.L, n = Math.max(1, Math.round(L / .2)), fa = ground(...a) - .35, fb = ground(...b) - .35, y = u => ya + (yb - ya) * u / L, f = u => fa + (fb - fa) * u / L, side = (u, v, o, h, hex, k) => quad(solid, Q.X(u, o, f(u)), Q.X(v, o, f(v)), Q.X(v, o, y(v) + h), Q.X(u, o, y(u) + h), rgb(hex, k));
    side(0, L, .015, -.01, 0x21140f, 1); side(L, 0, -.045, -.01, WOOD[2], 1); for (let i = 0; i < n; i++) side(L * i / n + .007, L * (i + 1) / n - .007, .045, 0, WOOD[(i * 5 + (i >> 1)) % 3], .94 + (i % 4) * .04); K.beam(Q.X(0, 0, ya + .025), Q.X(L, 0, yb + .025), .065, WOOD[1], 1, .026); K.wallIn(four(line(a, b), 0, L, -.08, .08)); };
  const upright = (p, h) => K.bar(p[0], p[2], p[1] - h, p[1], .024, BLACK);

  T.kerbs?.leave?.([D(-16, -4.3), D(-3, -4.3), D(-3, -9), D(-16, -9)]);   // (the plan rounds the corners of the model's own lane there)
  // ==== the ground: the footpath, the drive up the side and where it crosses to the road, the way in to the cafe, the forecourt, and the pad by the way on to the deck
  { const P0 = line(...PORCH), [far, near] = PATH; K.lay("lawn", [D(-7.6, far - .02), D(-2.5, far - .02), [11.86, -271.9], [8.5, -274], [6.2, -274.7]]); K.lay("lawn", [D(9, far - .02), D(21.6, far - .02), D(21.6, -9.3), [20.2, -263.6]]);
    // (and beside the drive, where the ground's picture is worn from the old lane)
    K.lay("lawn", [[-.46, -273.23], [.82, -272.39], [1.6, -272.9], [2.7, -273.9], [3.3, -278], [6, -293.7], [4.4, -293.9], [-1.3, -295.8]]);
    K.lay("concrete", [D(-11.72, near), D(21.6, near), D(21.6, far), D(-11.75, far)]);
    K.lay("concrete", [D(-11.75, far), D(-7.5, far), [6.13, -274.75], [9.43, -292.6], [9.4, -293.2], [5.5, -293.6], [2.75, -278.1], [2.25, -274.6]]); K.bank("concrete", D(-6.5, -4.7), D(-12, -4.6), 1.1, .1, [D(-11.7, near), D(-6.95, near)]);
    // between the kerb and the footpath: grass level with the kerb's top, then a short bank down to the path (the land's 30 cm under the kerb, so it lay out of sight in a ditch). `hv`: how high
    // over the land; `lip`: how far from the path the bank starts
    { const back = s => KERB(s) - .205, [r0, r1] = RAMP, end = 21.6, dip = s => Math.min(1, Math.max(0, r0 - s, s - r1) / SPLAY), lip = near + .22, on = s => s < r0 - SPLAY || s > r1 + SPLAY, hv = (s, o) => .045 + ((on(s) ? .27 * Math.min(1, end - s) + .045 * Math.max(0, s - end + 1) : .135 + .135 * dip(s)) - .045) * Math.max(0, Math.min(1, (o - near) / ((on(s) ? lip : back(s)) - near))) + (o > back(s) && on(s) ? .03 : 0);
      const top = (k, a, b, fa = a, fb = b) => { const at = (s, f) => s + (f - s) * (back(s) - lip) / (back(s) - near), la = D(at(a, fa), lip), lb = D(at(b, fb), lip); K.lay(k, [D(a, back(a)), D(b, back(b)), lb, la], .235); K.bank(k, la, lb, 1, .235, [D(fb, near), D(fa, near)]); }, P = (s, o, h) => { const [x, z] = D(s, o); return [x, ground(x, z) + h, z]; }, cover = (pts, hex) => { const at = pts.map(([s, o, h]) => [...D(s, o), h]); K.pave(at.map(q => q.slice(0, 2)), (x, z) => ground(x, z) + at.reduce((g, q) => Math.hypot(q[0] - x, q[1] - z) < .001 ? q[2] : g, 0), hex); }, PALE = 0xbcb9b0;
      top("lawn", -6.42, r0 - SPLAY, -6.86, r0 + .18); top("lawn", r1 + SPLAY, 4.2, r1 - .02, 4.2); top("concrete", 4.2, 5.45); top("lawn", 5.45, end - 1); K.bank("lawn", D(end - 1, back(end)), D(end - 1, lip), 1, .235, [D(end, near), D(end - .02, near + .012)]); K.bank("lawn", D(end - 1, lip), D(end - .99, lip), 1, .235, [D(end, near), D(end - 1, near)]);
      // (the end of the kerb goes round to the path beside the drive)
      { const m = P(-6.47 - .43 * (back(-6.42) - lip) / (back(-6.42) - near), lip, .19); K.beam(P(-6.47, KERB(-6.5) - .05, .2), m, .06, 0xd9d4c9, .94, .1); K.beam(m, P(-6.9, near + .02, -.03), .06, 0xd9d4c9, .94, .1); }
      // the ramp, its two sides, and the ribbed white mat on it
      K.bank("concrete", D(r0, KERB(r0) - .005), D(r1, KERB(r1) - .005), 1, .1, [D(r1 - .02, near), D(r0 + .18, near)]);
      for (const [a, b, c] of [[r0 - SPLAY, r0, r0 + .18], [r1 + SPLAY, r1, r1 - .02]]) { const k = [b, KERB(b) - .005, .135], g = [a + (c - a) * (back(a) - lip) / (back(a) - near), lip, .27]; for (const [p, q] of [[[a, KERB(a) - .025, .3], [a, back(a), .27]], [[a, back(a), .27], g], [g, [c, near, .045]]]) cover([k, p, q], PALE); const q = [P(a, KERB(a) - .002, .12), P(b, KERB(b) - .002, .12), P(a, KERB(a) - .028, .3)]; tri(solid, ...(a < b ? q : [q[1], q[0], q[2]]), rgb(0xb3aea3)); }
      { const [a, b, c, d] = [-3.2, -1.75, -5.62, -4.88], q = [[a, d], [b, d], [b, c], [a, c]].map(([s, o]) => P(s, o, hv(s, o) + .035)); K.plate(q, 0xf0f0ec, { eave: DECK.u, t: .03, edge: 0xb9b9b4, under: 0x777777 }); }
      // the drain: a slot in the kerb's face under a concrete lid
      { const [a, b] = DRAIN; quad(solid, P(a + .1, KERB(a) + .012, .17), P(b - .1, KERB(b) + .012, .17), P(b - .1, KERB(b) + .002, .262), P(a + .1, KERB(a) + .002, .262), rgb(0x14171a)); cover([[a, back(a) - .01, .3], [b, back(b) - .01, .3], [b, lip + .01, .295], [a, lip + .01, .295]], 0x8f8d86); }
      K.floor([D(-6.5, KERB(-6.5)), D(end, KERB(end)), D(end, near), D(-6.9, near)], (x, z) => { const [s, o] = DECK.from(x, z); return ground(x, z) + hv(s, o); }); }
    // the joints in the footpath and along its back, and the white line round the bays the deck's in, which runs on to the kerb at an angle at each end
    for (const s of [-10.9, -9.2, -7.6, -6.05, -4.45, -2.78, -1.25, .35, 1.95, 3.55, 5.75, 7.35, 8.95, 10.55, 12.15, 13.75, 15.35, 16.95, 18.55, 20.15]) K.mark([D(s, far + .02), D(s, near - .02)], .022, 0x8e897d, .012); K.mark([D(-11.6, far), D(9.1, far)], .022, 0x8e897d, .012);
    K.mark([D(-.4, -4.5), D(-3.7, -.45), D(-.2, -.3)], .09, 0xe8e6da, .14); K.mark([D(12.3, .02), D(16.8, 0), D(20.3, -4.6)], .09, 0xe8e6da, .14); K.mark([D(13.7, -.08), D(17.1, -4.6)], .09, 0xe8e6da, .14);
    K.lay("concrete", [P0.at(2.28, .02), P0.at(3.6, .02), D(-4.55, far), D(-7.2, far)]);
    K.lay("concrete", [D(-4.1, far), D(9.2, far), WING[0], [20.95, -266.9], [21.1, -267.6], [18.15, -268], SLEEPERS[6], SLEEPERS[5], SLEEPERS[4], SLEEPERS[3], SLEEPERS[2], SLEEPERS[1], SLEEPERS[0], [11.86, -271.9], [10.55, -270.98]]);
    // (the low wall that holds the bank back from the drive)
    const W = [[2.62, -277.7], [3.85, -284.4], [5.2, -291.8]], y = W.map(p => ground(...p) + .5); for (let i = 0; i < 2; i++) { K.low(W[i], W[i + 1], y[i], y[i + 1], 0x74797e, { wide: .18, top: 0x84888b, solidWall: false }); const Q = line(W[i], W[i + 1]); K.wallIn(Object.assign(four(Q, 0, Q.L, -.09, .09), { fence: true })); } }

  // ==== the cafe's porch, in the left corner
  { const F = on(...PORCH, Y), S = on(PORCH[1], BAY[0], Y), lo = foot(F), fl = -2.0, G = line(...GABLE), inn = [F.at(.05, -.2), F.at(2.34, -.2), F.at(2.34, -.6), F.at(3.49, -.6), F.at(3.49, -.2), F.at(F.L, -.2), S.at(S.L, -.1), [12.2, -274.3], G.at(.1, -.1)];
    for (const [a, b] of [[0, 2.34], [3.49, F.L]]) F.box(a, b, -.2, 0, lo, -1.8, SLATE); S.box(.02, S.L, -.2, 0, foot(S), -1.74, SLATE);
    // (the low wall sweeps up to meet the corner)
    { const n = 8, C = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return [.62 * (1 - Math.cos(t)), -1.8 + .86 * (1 - Math.sin(t))]; }); for (let i = 0; i < n; i++) { const [a, b] = [C[i], C[i + 1]]; for (const o of [0, -.2]) quad(solid, F.X(a[0], o, -1.8), F.X(b[0], o, -1.8), F.X(b[0], o, b[1]), F.X(a[0], o, a[1]), rgb(SLATE)); quad(solid, F.X(a[0], 0, a[1]), F.X(b[0], 0, b[1]), F.X(b[0], -.2, b[1]), F.X(a[0], -.2, a[1]), rgb(SLATE, .9)); } }
    // three steps up, with a rail
    const rise = (fl + .02 - (ground(...F.at(2.9, .15)) - Y)) / 3; for (let i = 1; i < 3; i++) F.box(2.34, 3.49, -.3 * i, -.3 * (i - 1) + (i === 1 ? .02 : 0), lo, fl - rise * (3 - i), STEP, 1 - i * .04); F.box(2.34, 3.49, -.62, -.6, lo, fl - .01, STEP, .9); for (const u of [2.26, 3.496]) F.box(u, u + .074, -.625, -.15, lo, fl - .012, SLATE, .9);
    K.beam(F.X(3.4, .12, fl - rise * 2 + .72), F.X(3.4, -.85, fl + .95), .022, BLACK); for (const [o, h, d] of [[.1, fl - rise * 2 + .74, 1.4], [-.83, fl + .95, .95]]) F.box(3.38, 3.42, o - .02, o + .02, h - d, h, BLACK);
    K.pave(inn, Y + fl, 0x7f8183); K.floor(inn, Y + fl); K.floor(four(line(...PORCH), 2.34, 3.49, -.6, .02), (x, z) => { const [, o] = line(...PORCH).from(x, z); return Y + fl - rise * (o > -.3 ? 2 : 1); });
    // the wall behind it: a window, a light, a chalkboard, the door, and glass to the end
    { const B = cafeWall(K), shade = .56, end = on([12.2, -274.3], [11.98, -272.05], Y); B.skin("plain", SLATE, [[0, fl - .3], [B.L, fl - .3], [B.L, .92], [0, .92]], [gapOf(OPEN.window), gapOf(OPEN.glass)], { k: shade }); B.jamb(gapOf(OPEN.window), .1, BLACK, .75); B.jamb(gapOf(OPEN.glass), .12, BLACK, .75);
      B.box(.5, 3.0, .01, .2, -.79, -.74, TIMBER); B.pic("chalk", 2.92, 3.24, -.42, .34, .035, .9); B.pic("dogs", 2.99, 3.17, -.72, -.47, .035); B.box(3.02, 3.16, .0, .09, .52, .76, 0xa8a597); end.skin("plain", SLATE, [[0, fl - .3], [end.L, fl - .3], [end.L, .92], [0, .92]], [], { k: shade * 1.1 }); }
    // the bars you sit up at, the stools, the menus
    const leg = (u, o, h) => F.box(u - .025, u + .025, o - .025, o + .025, fl, h, BLACK), stool = (Q, u, o) => { const [x, z] = Q.at(u, o), y = Y + fl; K.box([x, z], Q.u, .34, .05, .34, y + .7, STOOL, 1.15); for (const a of [-1, 1]) for (const b of [-1, 1]) K.bar(x + Q.u[0] * a * .13 + Q.n[0] * b * .13, z + Q.u[1] * a * .13 + Q.n[1] * b * .13, y, y + .7, .018, STOOL, .85); K.box([x, z], Q.u, .27, .03, .27, y + .26, STOOL, .85); };
    F.box(.12, 2.24, -.46, .03, -.98, -.93, TIMBER); F.box(3.56, F.L + .03, -.46, .03, -.98, -.93, TIMBER); S.box(.05, S.L - .12, -.46, .03, -.98, -.93, TIMBER, .96); for (const [u, o] of [[2.05, -.22], [3.7, -.22], [2.05, -.42]]) leg(u, o, -.98); for (const u of [.62, 1.08, 1.54, 2]) stool(F, u, -.68); for (const u of [4.1, 4.75, 5.35]) stool(F, u, -.7); stool(S, .8, -.72);
    F.box(3.9, 5.46, .0, .035, -1.78, -1.01, BLACK); F.pic("menu", 3.93, 5.43, -1.75, -1.03, .05);
    for (const [Q, u, o] of [[F, .5, -.1], [F, F.L - .1, -.1]]) Q.box(u - .05, u + .05, o - .05, o + .05, -1.8, .9, BLACK);
    // the deep edge over it, the sign, the ceiling
    F.box(0, F.L, -.18, 0, .9, 1.75, SLATE); S.box(.02, S.L + .05, -.18, 0, .9, 1.75, SLATE, .97); K.ceil([F.at(.05, -.19), F.at(F.L - .03, -.19), S.at(S.L - .02, -.05), [11.97, -272.07], [12.18, -274.28], G.at(.1, .01)], Y + .89, 0xa29f95); K.box(F.at(3.2, -1.1), F.u, 1.25, .07, .16, Y + .84, 0xf1f1ea);
    F.box(1.99, 4.15, .0, .07, 1.02, 1.68, 0x15181c); F.pic("sign", 2.01, 4.13, 1.04, 1.66, .085); cap(F, [[-.04, 1.75], [F.L + .04, 1.75]]); cap(S, [[0, 1.75], [S.L, 1.75]]); K.wallIn(four(line(...PORCH), 0, 2.34, -.2, 0)); K.wallIn(four(line(...PORCH), 3.49, F.L, -.2, 0)); K.wallIn(four(line(PORCH[1], BAY[0]), 0, 1.7, -.2, 0)); }

  // ==== the long window beside it
  { const F = on(...BAY, Y), lo = foot(F); long(F, [[0, lo], [F.L, lo], [F.L, 1.74], [0, 1.74]], .78, F.L - .06, 5, -1.08, .42, .82); cap(F, [[-.02, 1.74], [F.L, 1.74]]); }

  // ==== the big gable behind them, its roof and what's on that
  { const F = on(...GABLE, Y), L = F.L, ur = 7.95, hr = 3.56, he = u => u < ur ? 1.42 + (hr - 1.42) * u / ur : hr - (hr - 2.1) * (u - ur) / (L - ur), back = -17.6;
    F.skin("plain", SLATE, [[.03, .95], [L, .95], [L, he(L) - .08], [ur, hr - .08], [.03, 1.36]]); F.skin("rib", BLACK, [[6.6, 1.9], [9.32, 1.9], [9.32, he(9.32) - .1], [ur, hr - .1], [6.6, he(6.6) - .1]], [], { o: .03 }); F.skin("plain", 0x101317, Array.from({ length: 12 }, (_, i) => [ur + Math.cos(i * .5236) * .24, 2.78 + Math.sin(i * .5236) * .24]), [], { o: .045 }); for (const h of [2.68, 2.78, 2.88]) F.box(ur - .2, ur + .2, .045, .065, h - .012, h + .012, 0x3a424c);
    K.gable(F, { u0: 0, u1: L, ur, o0: back, o1: .12, he0: 1.44, he1: 2.12, hr, over: [.03, .16, .2], hex: METAL, trim: CAP, under: 0x4b5561, gutter: null });
    // (the back of it)
    const N = on(F.at(L, back), F.at(0, back), Y); N.skin("block", SLATE, [[0, foot(N)], [L, foot(N)], [L, 1.36], [L - ur, hr - .08], [0, he(L) - .08]]); K.wallIn(four(line(F.at(L, back), F.at(0, back)), 0, L, -.3, 0));
    // the solar panels, both sides, and the skylights they go round
    const up = (u, o) => F.X(u, o, he(u) + .09), solar = (a, b, c, d) => panels((s, t) => up(a + (b - a) * s, c + (d - c) * t), Math.round((b - a) / 1.72), Math.round((c - d) / 1.1)); for (const [c, d] of [[-.5, -3.9], [-4, -7.4], [-10.1, -13.5], [-13.6, -17]]) solar(.55, 7.45, c, d); solar(3.2, 7.45, -7.5, -10); for (const [c, d] of [[-1.3, -4.7], [-4.8, -8.2]]) solar(8.45, 11.9, c, d); for (const [c, d] of [[-9.6, -13], [-13.1, -16.5]]) solar(8.45, 13, c, d);
    for (const [u, o] of [[1.7, -8.6], [1.7, -9.7]]) { const p = [[u - .8, o + .4], [u + .8, o + .4], [u + .8, o - .4], [u - .8, o - .4]].map(q => up(...q)); quad(solid, ...p, rgb(0xaeb9c0)); }
    // the flue, and the flat roof between the gable and the walls along the front
    { const [x, z] = [18.35, -274.64], y = Y + 1.9; K.pole(x, z, y, Y + 5, .07, 0xa9b0b4); K.pole(x, z, Y + 5, Y + 5.16, .13, 0xa9b0b4); }
    flat([line(...PORCH).at(.1, -.1), line(...PORCH).at(5.7, -.1), line(PORCH[1], BAY[0]).at(1.68, -.1), line(...BAY).at(5.9, -.1), F.at(L, -.05), F.at(.05, -.02)], Y + 1.5, 0x8d959b); }

  // ==== the side wall down the drive
  { const F = on(BACK[2], PORCH[0], Y), lo = foot(F), L = F.L, g = ground(...F.at(15, .3)) - Y + .02; F.wall("block", SLATE, [[0, lo], [L, lo], [L, 1.7], [0, 1.7]], [{ at: [14.6, 15.5, g, g + 2.05], door: 0x4d5762, frame: BLACK, d: .06 }], { k: 1.06 }); cap(F, [[0, 1.7], [L + .03, 1.7]], .1);
    F.box(13.05, 16.19, .0, .07, .66, 1.62, 0x15181c); F.pic("sign", 13.07, 16.17, .68, 1.6, .085); F.pic("coffee", L - .72, L - .1, .94, 1.68, .03); F.box(L - 1.3, L - .85, .0, .16, g + .5, g + 1.2, 0x88919a); F.box(17, 17.08, .0, .08, lo, 1.66, 0x4f5964);
    // (a plain hexagon painted on it, two metres high)
    { const c = [12, .55], q = (r, i) => [c[0] + Math.cos(Math.PI / 6 + i * Math.PI / 3) * r, c[1] + Math.sin(Math.PI / 6 + i * Math.PI / 3) * r]; for (let i = 0; i < 6; i++) quad(solid, ...[q(.98, i), q(.98, i + 1), q(.88, i + 1), q(.88, i)].map(p => F.X(p[0], .02, p[1])), rgb(0x3a434e)); }
    K.wallIn(four(line(BACK[2], PORCH[0]), 0, L, -.3, 0)); }

  // ==== the entry: a porch with a small gable of its own, boarded black, open to the ramp on one side and the steps on the other, with the doors at the back of it
  const W = on(BAY[1], ENTRY[0], Y), F = on(...ENTRY, Y), L = F.L, fl = -1.85, y1 = Y + fl, lo = foot(F), corner = F.at(.02, 0);
  { W.box(-.25, W.L, -.2, 0, .87, 1.68, SLATE); W.box(-.25, .41, -.2, 0, foot(W), .87, SLATE, .98); cap(W, [[-.25, 1.68], [W.L + .03, 1.68]]); W.box(.42, 1.92, .0, .12, .95, 1.55, 0x15181c); W.pic("dining", .44, 1.9, .97, 1.53, .135);
    const R = [[-.06, .8], [L - .02, .8], [L - .02, 1.6], [2.1, 2.42], [-.06, 1.6]]; F.skin("rib", BLACK, R, [], { o: .05 }); F.skin("rib", BLACK, R, [], { o: -.08 }); F.flat(CAP, -.06, L - .02, .74, .82, .07); quad(solid, F.X(-.06, .05, .8), F.X(L - .02, .05, .8), F.X(L - .02, -.08, .8), F.X(-.06, -.08, .8), rgb(BLACK)); F.skin("plain", 0x101317, Array.from({ length: 12 }, (_, i) => [2.1 + Math.cos(i * .5236) * .25, 1.62 + Math.sin(i * .5236) * .25]), [], { o: .065 }); for (const h of [1.52, 1.62, 1.72]) F.box(1.9, 2.3, .065, .085, h - .012, h + .012, 0x3f4853);
    K.gable(F, { u0: 0, u1: L, ur: 2.1, o0: -5.2, o1: .06, he0: 1.7, he1: 1.66, hr: 2.5, over: [.06, .1, 0], hex: 0xd7dad9, trim: CAP, under: 0x4b5561, gutter: null });
    const inn = [W.at(.35, 0), corner, F.at(.9, 0), F.at(.9, .25), F.at(3.1, .25), F.at(3.1, 0), F.at(L + .02, 0), F.at(L + .28, -2.35), F.at(.3, -2.35)], B = mainWall(K); K.pave(inn, y1, 0x74787b); K.floor(inn, y1); K.ceil([W.at(.35, -.03), W.at(2.36, -.03), F.at(.12, -.09), F.at(L, -.09), F.at(L + .25, -2.28), F.at(.3, -2.28)], Y + .855, 0x5c5d59);
    B.skin("plain", BLACK, [[-.1, fl - .2], [B.L, fl - .2], [B.L, .88], [-.1, .88]], [gapOf(OPEN.main)]); B.jamb(gapOf(OPEN.main), .08, BLACK, .75); { const E = on(F.at(L + .26, -2.3), F.at(L + .02, -.05), Y); E.skin("plain", SLATE, [[0, fl - .2], [E.L, fl - .2], [E.L, .88], [0, .88]], [], { k: .6 }); E.box(.57, 1.41, .0, .03, -1.33, .43, 0x2c323a); E.pic("notice", .6, 1.38, -1.3, .4, .045); }
    F.box(-.04, .1, -.1, .04, fl, .785, BLACK); F.box(3.66, 4.08, -.44, -.02, fl, .84, BLACK); K.wallIn(four(line(...ENTRY), 3.62, 4.12, -.5, -.02)); K.post(...F.at(.03, -.03), .1);
    { const [x, z] = F.at(3.5, -1.7); K.box([x, z], F.u, .95, .85, .36, Y + 2.05, 0xd9dcda); K.box([x + F.n[0] * .185, z + F.n[1] * .185], F.u, .62, .62, .02, Y + 2.16, 0x8f9698); } }
  // ==== the ramp up to it along the window, behind its wall of sleepers, and the pencil pine at the top
  { const A = line(SLEEPERS[0], SLEEPERS[3]), y0 = Math.max(ground(...SLEEPERS[0]), ground(11.86, -271.93), ground(12.4, -271.9)) + .05, slope = (x, z) => y0 + (y1 - y0) * Math.max(0, Math.min(1, A.from(x, z)[0] / A.L)), top = [[16.49, -270.87], [17.6, -270.6], [17.33, -268.5]], bed = [SLEEPERS[4], SLEEPERS[5], SLEEPERS[6], F.at(.88, 0), corner, top[2]];
    K.pave([...SLEEPERS.slice(0, 4), top[0], [11.86, -271.93]], slope, 0x83878a); K.pave([SLEEPERS[3], SLEEPERS[4], top[2], top[1], top[0]], y1, 0x83878a); K.pave(bed, y1 - .02, 0x6d6a63); K.floor([...SLEEPERS.slice(0, 5), top[2], top[1], [11.86, -271.93]], slope); K.floor(bed, y1 - .02);
    const lift = SLEEPERS.map((p, i) => i < 3 ? slope(...p) + .1 : y1 + .1); for (let i = 0; i < 6; i++) sleepers(SLEEPERS[i], SLEEPERS[i + 1], lift[i], lift[i + 1]); sleepers(SLEEPERS[6], F.at(.9, .26), y1 + .1, y1 + .1);
    const rail = SLEEPERS.slice(0, 5).map(([x, z], i) => [x, lift[i] + .84, z]); rail.forEach((p, i) => { upright(p, .9); if (i) K.beam(rail[i - 1], p, .024, BLACK); });
    // (a pencil pine: a few tall narrow lumps, one in another)
    { const [x, z] = [17.66, -267.84], g = y1 - .1; K.limb([x, g, z], [x, g + .5, z], .1, .09, 0x5b4a3a); for (const [dx, dz, r, y, h, k] of [[0, 0, .55, 2.95, 2.95, 0], [.06, .05, .56, 1.45, 1.6, 1], [-.07, .03, .55, 2.5, 1.6, 2], [.04, -.06, .52, 3.6, 1.6, 0], [-.04, .04, .46, 4.6, 1.45, 1], [.02, -.02, .34, 5.35, 1.2, 2]]) K.leaves(x + dx, g + .2 + y, z + dz, r, h, [0x2c3f29, 0x263723, 0x33472d][k], { n: 9, rough: .1, sprays: small ? 0 : 7 }); K.plant(x, z, .3); }
    { const [x, z] = [17.3, -267.42], S = on([x - .2, z - .045], [x + .2, z + .045], y1); S.box(0, S.L, -.02, .02, .22, .82, 0x9aa0a4); S.pic("dogs", 0, S.L, .22, .82, .035); K.box([17.02, -267.82], F.u, .4, .62, .4, y1 - .02, 0x8c969d); }
    // the steps down from the porch to the forecourt, with a rail each side
    const run = .3, o0 = .25, drop = (y1 - ground(...F.at(2, o0 + run * STEPS)) - .035) / STEPS; F.box(.92, 3.1, -.3, o0, lo, fl - .012, STEP, .95); F.box(3.1, L - .03, -.3, 0, lo, fl - .012, STEP, .9); for (let i = 1; i < STEPS; i++) F.box(.95, 3.1, o0 + run * (i - 1), o0 + run * i, lo, fl - drop * i, STEP, 1 - (i % 2) * .05); K.floor(four(line(...ENTRY), .95, 3.1, o0, o0 + run * (STEPS - 1)), (x, z) => { const o = line(...ENTRY).from(x, z)[1]; return y1 - drop * Math.min(STEPS - 1, Math.floor((o - o0) / run) + 1); });
    for (const u of [1.12, 3.02]) { const a = F.X(u, o0 + .05, fl + .92), b = F.X(u, o0 + run * (STEPS - 1), fl + .92 - drop * (STEPS - 1.6)), mid = a.map((v, i) => (v + b[i]) / 2); K.beam(a, b, .024, BLACK); K.beam(F.X(u, -.3, fl + .92), a, .024, BLACK); for (const p of [F.X(u, -.28, fl + .92), a, mid, b]) upright(p, 1); } }

  // ==== the right wing: the long window to the street, its own low gable, the windows round the side and the planter at the corner
  { const F = on(...WING, Y), L = F.L, lo = foot(F), top = [[0, 1.52], [1.78, 1.52], [5.83, 2.3], [9.9, 1.52], [10.24, 1.52]]; long(F, [[0, lo], [L, lo], [L, 1.62], [10.24, 1.62], ...[...top].reverse()], 1.9, 10.11, 8, -1.42, .24, .6, 0x8b929d); cap(F, top); cap(F, [[10.2, 1.62], [L + .03, 1.62]]);
    F.box(4.73, 6.89, .0, .07, .93, 1.59, 0x15181c); F.pic("sign", 4.75, 6.87, .95, 1.57, .085); for (const u of [.85, 10.68]) F.box(u - .08, u + .08, .0, .15, .38, .64, 0x2a3038); for (let i = 0; i < 8; i++) F.flat(0x171b20, 2.1 + i * 1.12, 2.33 + i * 1.12, -2.42, -2.35, .015); F.flat(0x56616d, 4.2, 4.7, -2.32, -1.88, .015);
    const W = on(ENTRY[1], WING[0], Y), lw = foot(W); W.wall("plain", SLATE, [[0, lw], [W.L, lw], [W.L, 1.52], [0, 1.52]], [{ at: [.42, 2.92, -1.76, .44], d: .1, jamb: 0x7f8b97, glass: { ...GLASS, bar: 0x98a3ac, w: .08, cols: [.5], rows: [] } }], { k: 1.05 }); for (const a of [.52, 1.72]) W.flat(0xb4b5a9, a, a + 1.05, -.32, .34, -.075); cap(W, [[0, 1.52], [W.L + .05, 1.52]]);
    { const P = [F.at(-.68, 0), F.at(-.01, 0), W.at(.75, 0), W.at(.75, .65)], y = Y - 2.05; box4(P, Math.min(...P.map(p => ground(...p))) - .4, y - .12, SLATE); const e = P.map((p, i) => [p, P[(i + 1) % 4]]); for (const [a, b] of [e[0], e[3], e[2]]) K.beam([a[0], y - .06, a[1]], [b[0], y - .06, b[1]], .07, SLATE, 1.04, .07); flat(P, y - .1, 0x4a3b2e); for (let i = 0; i < (small ? 12 : 22); i++) { const u = .08 + K.rnd() * .84, v = .2 + K.rnd() * .6, a = [P[0][0] + (P[3][0] - P[0][0]) * u, P[0][1] + (P[3][1] - P[0][1]) * u], b = [P[1][0] + (P[2][0] - P[1][0]) * u, P[1][1] + (P[2][1] - P[1][1]) * u]; K.leaves(a[0] + (b[0] - a[0]) * v, y - .02, a[1] + (b[1] - a[1]) * v, .15 + K.rnd() * .09, .13, [0x8f6b7c, 0xa8a37c, 0x66784f, 0x957082, 0x71835a][i % 5], { n: 5 }); } K.wallIn(P); }
    // the walls round the back of it, and the roofs
    const E = on(WING[1], [31.95, -274.75], Y), le = foot(E); E.skin("plain", SLATE, [[0, le], [E.L, le], [E.L, 1.62], [0, 1.62]]); cap(E, [[-.03, 1.62], [E.L, 1.62]]); const q = (p, h) => [p[0], Y + h, p[1]], a = F.at(5.83, -.12), ridge = [27.75, -274.3];
    K.plate([q(F.at(.1, -.12), 1.4), q(a, 2.2), q(ridge, 2.2), q([22.9, -275.5], 1.4)], METAL, { eave: [2.34, -13.5], edge: CAP, under: 0x9aa0a2 }); K.plate([q(a, 2.2), q(F.at(L - .1, -.12), 1.4), q([31.85, -274.7], 1.4), q(ridge, 2.2)], 0xdadddc, { eave: [2.34, -13.5], under: 0x9aa0a2 }); K.beam(q(a, 2.24), q(ridge, 2.24), .13, 0xc3c8c9, 1, .03);
    { const s = (u, v) => { const p = F.at(5.83 * u + .1 * (1 - u), -.12), r = [22.9 + (ridge[0] - 22.9) * u, -275.5 + (ridge[1] + 275.5) * u], t = [p[0] + (r[0] - p[0]) * v, p[1] + (r[1] - p[1]) * v]; return q(t, 1.4 + .8 * u + .07); }; for (const [v0, v1] of [[.12, .42], [.46, .68]]) panels((a, b) => s(.3 + .58 * a, v0 + (v1 - v0) * b), 2, Math.round((v1 - v0) * 13 / 1.1)); }
    // (behind: flat roofs with the air conditioners on them, then the block at the back)
    flat([[19.4, -273.2], [22.95, -275.6], [24.3, -290.8], [21.9, -290.35]], Y + 1.75, 0xdde0df); flat([[21.7, -267.8], [22.95, -275.6], [19.4, -273.2], [18, -270.7]], Y + 1.42, 0xc9cdcd);
    const C1 = [[22.95, -275.5], [31.95, -274.6], [32.85, -282.9], [24, -283.9]], C2 = [[24, -283.95], [32.85, -282.95], [33.6, -289.9], [24.3, -290.9]]; box4(C1, 9, Y + 1.7, 0x9aa3ab); box4(C2, 11, 16.5, 0xa9b0b4); for (const [x, z] of [[27, -278.5], [28.6, -278.3], [26, -281]]) K.box([x, z], [1, 0], 1.1, .9, .8, Y + 1.7, 0xd3d6d4); }
  // what stops you: the dining wing, which is shut, and the walls round the bar, with a gap at each of its two doors. While they're shut something's in each gap (T.pubDoors: inverloch-inlet-inside.mjs takes them away)
  { const G = line(...GABLE), M = mainWall(K), C = cafeWall(K), P = (u, v) => G.at(u, -v), at = (Q, a, b, o0 = -.14, o1 = .02) => four(Q, a, b, o0, o1); K.wallIn([ENTRY[1], WING[0], WING[1], BACK[0], BACK[1], P(13.35, 17.65), P(13.35, .24), P(16.6, .24), F.at(L + .3, -2.3)]);
    for (const q of [at(C, -.06, SHUT.cafe[0]), at(C, SHUT.cafe[1], 6.27), [P(6, .1), P(6.27, .1), P(6.27, -2.36), P(6.1, -2.36)], at(line(...BAY), 0, line(...BAY).L + .06, -.24, 0), at(M, -.36, SHUT.main[0]), at(M, SHUT.main[1], M.L + .05)]) K.wallIn(q);
    T.pubDoors = [at(C, SHUT.cafe[0] - .06, SHUT.cafe[1] + .06), at(M, SHUT.main[0] - .06, SHUT.main[1] + .06)].map(q => K.wallIn(q)); }
  if (!globalThis.anInletOpens) front(K);

  // ==== the lights strung over the forecourt from three posts
  { const post = [[10.77, -265.77, .76], [16, -262.5, .66], [20.84, -258.99, .57]].map(([x, z, h]) => { const g = ground(x, z) - .3; K.box([x, z], DECK.u, .09, Y + h - g, .09, g, POLE); K.post(x, z, .08); return [x, Y + h - .08, z]; });
    const P = on(...PORCH, Y), E = on(...ENTRY, Y), R = on(...WING, Y), B = on(...BAY, Y), string = (a, b, sag, n, hex = 0x24282c, thick = .008) => { const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], N = small ? 5 : 8; for (let i = 0; i < N; i++) K.beam(at(i / N), at((i + 1) / N), thick, hex); for (let i = 1; i < n; i++) { const p = at(i / n); K.box([p[0], p[2]], [1, 0], .028, .045, .028, p[1] - .052, 0x24282c); K.box([p[0], p[2]], [1, 0], .046, .055, .046, p[1] - .107, 0xffe9c0, 1.3); } };
    string(P.X(P.L, .08, 1.25), post[0], .3, 9, 0xaab1b5, .013); string(post[0], post[1], .4, 9); string(post[1], post[2], .4, 9); string(post[0], E.X(4.2, .12, 1.5), .35, 11); string(E.X(4.2, .12, 1.45), post[2], .5, 12); string(B.X(3.6, .08, 1.5), post[0], .3, 7); string(R.X(.3, .1, 1.3), post[1], .3, 8); }

  // ==== the picnic tables in the forecourt, each with a bench down both sides. (Nothing solid: Ash, 23 December 2026, "remove collision from these tables so i can walk thru")
  { const N = POINT, U = [-N[1], N[0]], table = (x, z, y) => { const p = (a, b) => [x + U[0] * a + N[0] * b, z + U[1] * a + N[1] * b]; [-.3, -.1, .1, .3].forEach((a, i) => K.box(p(a, 0), N, 1.8, .035, .192, y + .72, SLAT, .95 + (i % 2) * .08)); for (const s of [-1, 1]) [.655, .82].forEach((a, i) => K.box(p(s * a, 0), N, 1.8, .035, .157, y + .43, SLAT, .97 + i * .06)); for (const [a, h] of [[-.36, .72], [.36, .72], [-.86, .43], [-.61, .43], [.61, .43], [.86, .43]]) for (const b of [-.84, .84]) { const q = p(a, b); K.bar(q[0], q[1], ground(...q), y + h, .028, PALE); } for (const [a, h] of [[-.735, .4], [0, .68], [.735, .4]]) for (const b of [-.84, .84]) K.box(p(a, b), U, a ? .27 : .74, .04, .04, y + h, PALE); };
    TABLES.forEach(([x, z]) => { let y = -Infinity; for (const a of [-.6, .6]) for (const b of [-.7, 0, .7]) y = Math.max(y, ground(x + U[0] * a + N[0] * b, z + U[1] * a + N[1] * b)); table(x, z, y - .02); });
    { const [x, z] = [12.67, -268.88], g = ground(x, z), roll = (a, b, r, s, k) => K.limb([x, g + a, z], [x, g + b, z], r, s, 0x31518c, k); K.bar(x, z, g, g + 2.75, .022, BLACK); roll(2.66, 2.4, .03, .15, 1.1); roll(2.4, 1.85, .15, .1, 1); K.limb([x, g + 1.85, z], [x, g + 1.76, z], .105, .105, 0xc9cfd4); roll(1.76, 1.22, .1, .18, .92); } }

  // ==== the deck: a flat steel frame with corners you could crane it by, boards to waist height, posts, rolled up blinds and an iron roof
  fall = Math.min(.046, (9.64 - ground(...D(DECK.L, -1.2)) - .21) / DECK.L);
  { const X = (s, o, h) => { const [x, z] = D(s, o); return [x, deckBase(s) + h, z]; }, L = DECK.L, E = -DEEP, TOP = 2.56, WAIST = 1.07, mid = L / 2, w = .26;
    const bx = (s0, s1, o0, o1, h0, h1, hex, k = 1) => { const v = [X(s0, o1, h0), X(s1, o1, h0), X(s1, o0, h0), X(s0, o0, h0), X(s0, o1, h1), X(s1, o1, h1), X(s1, o0, h1), X(s0, o0, h1)], q = (a, b, c, d, t) => quad(solid, v[a], v[b], v[c], v[d], rgb(hex, k * t)); q(0, 1, 5, 4, 1); q(1, 2, 6, 5, .92); q(2, 3, 7, 6, .95); q(3, 0, 4, 7, .92); q(4, 5, 6, 7, 1.04); q(3, 2, 1, 0, .6); };
    // the frame: its rails, their pockets for a forklift, and the floor
    for (const [a, b] of [[-.14, 0], [E, E + .14]]) bx(0, L, a, b, -.12, .17, STEEL); for (const s of [0, L - .14]) bx(s, s + .14, E + .14, -.14, -.12, .17, STEEL); for (const s of [2.2, 4.1, 7.8, 9.7]) bx(s, s + .36, -.012, .012, -.03, .1, 0x101214); for (const s of [.02, mid - .19, mid + .03, L - .18]) bx(s, s + .16, -.02, .014, -.115, .05, 0x3a3f45); bx(.14, L - .14, E + .14, -.14, .22, FLOOR, 0x4a4541);
    // the boards: along the road and round both ends, with pale iron down the inside of them
    const boards = (s0, s1, o0, o1, C = CLAD) => { const n = 9, h = (WAIST - .19) / n, way = s1 - s0 > o1 - o0; for (let i = 0; i < n; i++) { const p = i % 2 ? .007 : 0; bx(s0 + (way ? 0 : p), s1 - (way ? 0 : p), o0 + (way ? p : 0), o1 - (way ? p : 0), .18 + h * i, .18 + h * (i + 1) - .007, C[(i * 5 + (way ? 0 : 1)) % 3], .95 + ((i * 5) % 4) * .05); } bx(s0 - (way ? 0 : .02), s1 + (way ? 0 : .02), o0 - (way ? .02 : 0), o1 + (way ? .02 : 0), WAIST, WAIST + .045, 0x3b2c23); };
    const iron = (a, b, h0 = .33, h1 = WAIST - .03) => { const s = a[0], F = K.on(D(...a), D(...b), deckBase(s)), f = (deckBase(b[0]) - deckBase(s)) / F.L; F.skin("rib", IRON, [[0, h0], [F.L, h0 + f * F.L], [F.L, h1 + f * F.L], [0, h1]]); };
    boards(.42, mid - w, -.1, -.03); boards(mid + w, L - .4, -.1, -.03); boards(.03, .1, JOIN + .15, -.36); boards(L - .1, L - .03, JOIN + .15, -.36); boards(L - .1, L - .03, E + .3, JOIN - .15);
    // (newer, redder ones down the footpath side and across the west end, which is closed off now: Rod's photos, 26 December 2026)
    const NEW = [0x84492f, 0x784229, 0x8d5236]; boards(.03, .1, E + .28, JOIN - .15, NEW); for (const [a, b] of [[.21, WAYS.path[0]], [mid + .15, L - .21]]) boards(a, b, E + .005, E + .06, NEW); iron([.13, JOIN - .17], [.13, E + .3]); for (const [a, b] of [[.23, WAYS.path[0] - .02], [mid + .17, L - .23]]) iron([a, E + .09], [b, E + .09]);
    for (const [a, b] of [[L - .42, mid + w + .02], [mid - w - .02, .44]]) iron([a, -.13], [b, -.13]); iron([.13, -.38], [.13, JOIN + .17]); iron([L - .13, JOIN + .17], [L - .13, -.38]); iron([L - .13, E + .32], [L - .13, JOIN - .17]);
    // its posts, clad in upright boards
    const post = (s0, s1, o0, o1) => { const way = s1 - s0 >= o1 - o0, len = way ? s1 - s0 : o1 - o0, n = Math.max(1, Math.round(len / .135)); for (let i = 0; i < n; i++) { const a = len * i / n + (i ? .004 : 0), b = len * (i + 1) / n - (i < n - 1 ? .004 : 0); bx(way ? s0 + a : s0, way ? s0 + b : s1, way ? o0 : o0 + a, way ? o1 : o0 + b, .18, TOP - .02, CLAD[(i * 2 + 1) % 3], 1.04 + (i % 2) * .08); } };
    post(.02, .42, -.36, -.02); post(L - .42, L - .02, -.36, -.02); post(mid - w, mid + w, -.2, -.02); for (const s of [.02, L - .16]) post(s, s + .14, JOIN - .15, JOIN + .15); for (const [a, b] of [[.02, .2], [mid - .1, mid + .14], [L - .2, L - .02]]) post(a, b, E + .02, E + .24);
    { const s = WAYS.path[1] + .05; iron([mid - .12, E + .1], [s, E + .1], .33, 2.2); iron([s, E + .06], [mid - .12, E + .06], .33, 2.2); bx(s - .05, s, E + .03, E + .13, FLOOR, 2.2, STEEL); }
    // the blinds, rolled up in their covers over every opening, and the black runners they come down in
    const roll = (a, b) => { const n = 8, r = .16, h = TOP - .17, P = [a, b].map(([s, o]) => X(s, o, h)), dx = P[1][0] - P[0][0], dz = P[1][2] - P[0][2], l = Math.hypot(dx, dz), side = [-dz / l, dx / l], at = (p, i) => { const t = (i + .5) / n * 6.2832; return [p[0] + side[0] * Math.cos(t) * r, p[1] + Math.sin(t) * r, p[2] + side[1] * Math.cos(t) * r]; }; for (let i = 0; i < n; i++) { quad(solid, at(P[0], i), at(P[1], i), at(P[1], i + 1), at(P[0], i + 1), rgb(0x3d444d, .9 + .2 * ((i * 3) % 4) / 4)); for (const [p, u, v] of [[P[0], i, i + 1], [P[1], i + 1, i]]) tri(solid, p, at(p, u), at(p, v), rgb(0x2a3036)); } };
    for (const [a, b] of [[.45, mid - w - .03], [mid + w + .03, L - .45]]) { roll([a, -.1], [b, -.1]); for (const s of [a - .02, b - .015]) bx(s, s + .035, -.095, -.05, WAIST + .045, 2.25, STEEL); } for (const s of [.1, L - .1]) for (const [a, b] of [[E + .27, JOIN - .18], [JOIN + .18, -.39]]) roll([s, a], [s, b]); for (const [a, b] of [[.23, mid - .13], [mid + .17, L - .23]]) roll([a, E + .13], [b, E + .13]);
    // some of them are down: across the west end, along the road, and over the half of the east end by the road
    for (const [a, b, c, d, hex] of [[.05, .075, E + .27, JOIN - .18, 0x2c3236], [.05, .075, JOIN + .18, -.39, 0x2c3236], [L - .075, L - .05, JOIN + .18, -.39, 0x474d54], [.47, mid - w - .05, -.08, -.055, 0x2c3236], [mid + w + .05, L - .47, -.08, -.055, 0x2c3236]]) { bx(a, b, c, d, WAIST + .05, TOP - .2, hex); if (b - a < .1) for (const t of [.36, .7]) { const o = c + (d - c) * t; bx(a - .012, b + .012, o - .02, o + .02, WAIST + .052, TOP - .21, STEEL); } }
    // the way in, between the two halves on the footpath side: a post either side of it
    for (const s of [WAYS.path[0] - .06, WAYS.path[1]]) bx(s, s + .05, E + .035, E + .085, FLOOR, 2.23, STEEL);
    // its roof: ribbed iron in four sheets, a little higher where the frames meet
    for (const [a, b] of [[-.03, mid - .02], [mid + .02, L + .03]]) for (const [o0, o1] of [[-.04, JOIN], [E + .02, JOIN]]) K.plate([X(a, o0, TOP), X(b, o0, TOP), X(b, o1, TOP + .1), X(a, o1, TOP + .1)], 0xbfc5c8, { eave: DECK.u, t: .05, edge: 0x4a5057, under: 0x8f8f89, skip: [2] });
    K.beam(X(.17, JOIN, TOP - .02), X(L - .17, JOIN, TOP - .02), .06, STEEL, 1.1, .09); for (const s of [mid, mid / 2, mid * 1.5]) for (const o of [-.22, E + .26]) K.beam(X(s, o, TOP - .1), X(s, JOIN + (o > JOIN ? .07 : -.07), TOP - .02), s === mid ? .06 : .03, STEEL, 1.1, .06);
    // the signs, on black boards
    K.pic("black", X(mid - .29, .012, .24), X(mid + .29, .012, .24), X(mid + .29, .012, 1), X(mid - .29, .012, 1)); bx(mid - .3, mid + .3, -.022, 0, .23, 1.01, BLACK); { const [a, b] = [-1.52, -.94]; K.pic("black", X(-.012, a, .24), X(-.012, b, .24), X(-.012, b, 1), X(-.012, a, 1)); bx(0, .032, a - .01, b + .01, .23, 1.01, BLACK); K.pic("black", X(L + .012, b, .24), X(L + .012, a, .24), X(L + .012, a, 1), X(L + .012, b, 1)); bx(L - .032, L, a - .01, b + .01, .23, 1.01, BLACK); }
    // the orange one up on the west end of the roof, with a stay behind it, and a string of ivy along the edge
    K.pic("stone", X(-.012, -3.75, 2.7), X(-.012, -.95, 2.7), X(-.012, -.95, 3.7), X(-.012, -3.75, 3.7)); bx(.0, .07, -3.77, -.93, 2.68, 3.72, 0xd9772a); for (const o of [-3.1, -1.6]) K.beam(X(.08, o, 3.5), X(1.15, o, TOP + .1), .018, STEEL); for (const [s, o, r] of [[.02, E + .1, .16], [.02, E + .5, .11], [-.04, JOIN - .1, .15], [-.05, JOIN + .35, .1], [-.02, -.12, .16], [-.04, -.42, .11]]) { const [x, y, z] = X(s, o, TOP - .02); K.leaves(x, y, z, r, r * .9, 0x4f6b35, { n: 5 }); }
    // two rows of tables, with room to walk past them on the footpath side
    for (const s of [2.05, 4.1, 7.2, 9.15, 11.05]) for (const o of [-1, -2.62]) { for (const b of [-.25, 0, .25]) bx(s - .87, s + .87, o + b - .117, o + b + .117, FLOOR + .7, FLOOR + .745, DARK, 1.05 + b * .3); for (const e of [-1, 1]) { bx(s - .87, s + .87, o + e * .66 - .12, o + e * .66 + .12, FLOOR + .42, FLOOR + .46, DARK); for (const a of [-.6, .6]) K.beam(X(s + a, o + e * .6, FLOOR), X(s + a, o + e * .2, FLOOR + .7), .035, DARK, .85); } for (const a of [-.6, .6]) bx(s + a - .03, s + a + .03, o - .74, o + .74, FLOOR + .33, FLOOR + .42, DARK, .85); }
    // you can walk in off the footpath and sit down; its sides stop you
    // (a steel plate over the gap between it and the kerb, at the way in off the footpath)
    bx(WAYS.path[0] + .05, WAYS.path[1] - .05, E - .16, E + .155, FLOOR - .035, FLOOR + .012, STEEL, 1.2); K.floor(ring(...WAYS.path, E - .16, E + .05), (x, z) => deckBase(DECK.from(x, z)[0]) + FLOOR);
    K.floor(ring(.02, L - .02, E + .02, -.05), (x, z) => deckBase(DECK.from(x, z)[0]) + FLOOR);
    for (const q of [[.02, L - .02, -.2, 0], [0, .14, E, -.05], [L - .14, L, E, 0], [.14, WAYS.path[0], E, E + .14], [WAYS.path[1], L - .1, E, E + .14]]) K.wallIn(ring(...q)); }
}
