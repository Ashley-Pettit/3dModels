// The three Moorooka Prime signs, on the grass beside the vet in Durack Street, a few steps from where you start (Ash, 27 December 2026: "Add anything missing to mooroooka prime"): what fun things there are
// to do, learn about the place, and twenty places with a story. Inverloch has had them since the 26th, and these are the same boards and the same cards (inverloch-prime-signs.mjs) with Moorooka's own words,
// colours, pictures and lists.
//
// The boards and their one picture come with the town, behind the loading screen, as one of MOO_PIECES (app.html). What a sign opens is moorooka-prime-menu.mjs, fetched when you press one, with a spinner
// while it comes. Nothing else is fetched, and nothing's drawn or let go of while you play.
//
// They're made up: there are no signs on that grass. It was picked because it's the one piece of public grass by the start that's big enough, and you can stand on the footpath to read them. They turn 45 degrees
// off the street, towards the corner, so you see all three from there. Not Luxworth Place: that's a memorial.
import { ARCH, OUTLINE, SIDE, UP, W, faces, hit, installPrimeSigns as put, paint } from "./inverloch-prime-signs.mjs?v=43";  // (the copy Inverloch's own page asks for. Raise this whenever theirs goes up)

// the vet's own measure, as in moorooka-vet-back.mjs: x from Durack Street north along its front, o out from it to Beaudesert Road. The grass is from x -10.2, the back of the kerb, to -6.75, the footpath
const V = [-230.4, -460.5], X = [.16897, -.98562], N = [.98562, .16897], on = (x, o) => [V[0] + X[0] * x + N[0] * o, V[1] + X[1] * x + N[1] * o], HALF = Math.SQRT1_2, FACE = [(X[0] + N[0]) * HALF, (X[1] + N[1]) * HALF];
// each: where it stands, the way it faces, its colours (the board's edge, and the sky, the ground and the shade of its picture) and what it says
export const SIGNS = [
  { id: "fun", at: on(-8.47, 2.2), face: FACE, edge: 0x5b3b96, sky: ["#8a63c4", "#5d3d9b"], sea: ["#2f5a35", "#3f7a45", "#5b9a57"], say: ["What fun things", "can I do in", "Moorooka Prime?"], title: "What fun things can I do in Moorooka Prime?" },
  { id: "learn", at: on(-8.54, -3.2), face: FACE, edge: 0x1f6340, sky: ["#3a9a63", "#1f6a43"], sea: ["#17492e", "#1f5c3a", "#3f8f5b"], say: ["Learn about", "Moorooka Prime"], title: "Learn about Moorooka Prime" },
  { id: "places", at: on(-8.61, -8.6), face: FACE, edge: 0xa5431f, sky: ["#d9703a", "#ad4822"], sea: ["#efe2c6", "#e4d3ad", "#f6ecd6"], say: ["What are some", "interesting places", "around Moorooka?"], title: "What are some interesting places around Moorooka?" },
];
export const HERE = SIGNS[1].at, OFF = 4.1;   // (the middle one, and how far out the front of one a tap walks you to: the footpath)
export const ends = q => [-1, 1].map(s => [q.at[0] + s * q.face[1] * W / 2, q.at[1] - s * q.face[0] * W / 2]);   // its left end and its right, as you face it

// ---- the pictures, with the tools paint() hands over. Each is 1000 across and TALL high: the words go down to about 450 and the button's at 656 to 740
export const pictures = ({ g, dot, poly, pill, swell, TALL, games = true }) => {
  // a house on stumps, with its gable to you
  const house = (x, y, s, wall, roof) => { const P = (a, b) => [x + a * s, y + b * s]; for (const a of [-52, -18, 18, 52]) pill(...P(a - 4, -26), 8 * s, 34 * s, 2 * s, "#3d3a44"); poly([P(-62, -26), P(62, -26), P(62, -84), P(-62, -84)], wall); poly([P(-76, -80), P(0, -132), P(76, -80)], roof); poly([P(-46, -84), P(0, -116), P(46, -84)], "rgba(255,250,240,.85)"); poly([P(-46, -38), P(-18, -38), P(-18, -70), P(-46, -70)], "#4d6b86"); poly([P(18, -38), P(46, -38), P(46, -70), P(18, -70)], "#4d6b86"); poly([P(-10, -26), P(10, -26), P(10, -70), P(-10, -70)], "#8c4a35"); };
  const jacaranda = (x, y, s) => { pill(x - 5 * s, y - 60 * s, 10 * s, 64 * s, 4 * s, "#5a4538"); for (const [a, b, r, c] of [[-34, -82, 34, "#9a7bd1"], [32, -84, 36, "#8d6cc7"], [0, -108, 42, "#ad90df"], [-8, -76, 32, "#a586da"]]) dot(x + a * s, y + b * s, r * s, c); };
  const curve = (pts, w, hex, dash) => { g.strokeStyle = hex; g.lineWidth = w; g.lineCap = dash ? "butt" : "round"; g.lineJoin = "round"; g.setLineDash(dash || []); g.beginPath(); g.moveTo(...pts[0]); for (const c of pts.slice(1)) g.bezierCurveTo(...c); g.stroke(); g.setLineDash([]); };
  const pin = (x, y, s, hex) => { g.fillStyle = "rgba(40,20,20,.25)"; g.beginPath(); g.ellipse(x, y, 20 * s, 7 * s, 0, 0, 6.2832); g.fill(); g.fillStyle = hex; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 12 * s, y - 34 * s, x - 40 * s, y - 50 * s, x - 40 * s, y - 80 * s); g.arc(x, y - 80 * s, 40 * s, Math.PI, 0); g.bezierCurveTo(x + 40 * s, y - 50 * s, x + 12 * s, y - 34 * s, x, y); g.fill(); dot(x, y - 80 * s, 16 * s, "#fffaf0"); };
  // an ibis from the side, looking left: what everyone here calls a bin chicken
  const ibis = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = "#2a2628"; g.lineCap = "round"; g.lineWidth = 7; for (const [a, b] of [[-2, -14], [24, 34]]) { g.beginPath(); g.moveTo(a + 6, -62); g.lineTo(b, -30); g.lineTo(b - 4, 0); g.lineTo(b - 20, 2); g.stroke(); }
    g.fillStyle = "#fffaf0"; g.beginPath(); g.ellipse(14, -96, 66, 40, -.18, 0, 6.2832); g.fill(); poly([[64, -110], [104, -84], [96, -66], [52, -76]], "#2a2628"); g.lineWidth = 17; g.beginPath(); g.moveTo(-38, -112); g.bezierCurveTo(-74, -132, -44, -168, -62, -190); g.stroke(); dot(-64, -194, 17, "#2a2628"); g.lineWidth = 9; g.beginPath(); g.moveTo(-72, -192); g.bezierCurveTo(-112, -192, -128, -164, -130, -132); g.stroke(); dot(-68, -198, 4, "#fffaf0"); g.restore(); };
  return {
    fun() { dot(500, 560, 190, "rgba(255,214,120,.16)"); dot(500, 560, 138, "rgba(255,214,120,.9)");
      swell(590, 26, .9, "#4a7f4c");
      // a plane coming out of a turn, its trail dotted behind it
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 7; g.setLineDash([3, 17]); g.lineCap = "round"; g.beginPath(); g.moveTo(1000, 452); g.bezierCurveTo(930, 500, 880, 432, 812, 470); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(748, 500); g.scale(-.92, .92); g.rotate(-.32); poly([[-66, -9], [30, -13], [64, -4], [68, 4], [30, 13], [-60, 9]], "#fffaf0"); poly([[-8, -4], [22, -4], [-22, 74], [-44, 74]], "#fff"); poly([[-6, -8], [18, -8], [2, -52], [-14, -52]], "#ffd9c7"); poly([[-66, -9], [-48, -9], [-66, -42], [-80, -42]], "#ffd257"); dot(72, 0, 7, "#8e2c20"); g.restore();
      // the T-rex, looking over the roofs
      if (games) { g.save(); g.translate(905, 640); g.scale(-.98, .98); poly([[-90, 160], [-84, 30], [-52, -34], [6, -74], [96, -78], [142, -50], [138, -26], [66, -10], [40, 0], [112, 30], [104, 48], [30, 50], [8, 74], [30, 160]], "#3f7a3c"); poly([[-90, 160], [-84, 30], [-52, -34], [-20, -56], [-46, 40], [-40, 160]], "#356a33"); poly([[40, 0], [66, -10], [138, -26], [112, 30]], "#a3261d"); for (let i = 0; i < 6; i++) { poly([[60 + i * 13, -9 - i * 2.6], [70 + i * 13, -11 - i * 2.6], [66 + i * 13, 7 - i * 2]], "#fffaf0"); if (i < 5) poly([[52 + i * 12, 5 + i * 5.2], [61 + i * 12, 9 + i * 5.2], [59 + i * 12, -7 + i * 5]], "#fffaf0"); } dot(30, -48, 11, "#ffd257"); dot(34, -48, 5, "#1d2a1a"); g.restore(); }
      house(742, 736, .86, "#efe6d2", "#9c4436"); house(930, 752, 1, "#cfe0e4", "#5a6472"); swell(716, 10, 2.1, SIGNS[0].sea[1]);
      // the ibis, and what it's after
      poly([[196, 742], [262, 742], [272, 640], [186, 640]], "#2f6b46"); poly([[180, 642], [278, 642], [272, 622], [188, 622]], "#c9382e"); ibis(122, 752, 1.12); swell(748, 6, 3.6, SIGNS[0].sea[0]); },
    learn() { for (const [x, y, r] of [[118, 306, 74], [902, 250, 96], [186, 470, 36]]) dot(x, y, r, "rgba(255,255,255,.08)");
      swell(566, 18, 1.2, SIGNS[1].sea[2]);
      // the buttons to press, how you get about, and what you think
      const card = (x, hex, draw) => { pill(x - 92, 424, 184, 184, 34, "rgba(6,34,20,.3)"); pill(x - 92, 416, 184, 184, 34, hex); draw(x, 508); };
      card(250, "#ffd257", (x, y) => { g.strokeStyle = "#1f3a2a"; g.lineWidth = 8; for (const r of [34, 56]) { g.globalAlpha = r === 34 ? 1 : .45; g.beginPath(); g.arc(x - 8, y - 10, r, 0, 6.2832); g.stroke(); } g.globalAlpha = 1; dot(x - 8, y - 10, 15, "#1f3a2a"); g.save(); g.translate(x + 6, y + 2); g.rotate(-.5); pill(-13, 0, 26, 66, 13, "#fffaf0"); pill(-30, 34, 60, 44, 16, "#fffaf0"); g.restore(); });
      card(500, "#fffaf0", (x, y) => { dot(x, y, 62, "#5d3d9b"); poly([[x - 4, y - 44], [x + 34, y + 32], [x - 2, y + 16], [x - 38, y + 32]], "#fffaf0"); });
      card(750, "#fffaf0", (x, y) => { pill(x - 62, y - 52, 124, 88, 26, "#1f6a43"); poly([[x - 34, y + 30], [x - 2, y + 30], [x - 38, y + 60]], "#1f6a43"); g.fillStyle = "#ffd257"; g.beginPath(); g.moveTo(x, y + 20); g.bezierCurveTo(x - 58, y - 16, x - 22, y - 48, x, y - 22); g.bezierCurveTo(x + 22, y - 48, x + 58, y - 16, x, y + 20); g.fill(); });
      swell(664, 14, 2.6, SIGNS[1].sea[1]); swell(714, 10, 4.2, SIGNS[1].sea[0]); jacaranda(96, 742, 1.25); jacaranda(912, 746, 1.4); },
    places() { // a map of the suburb: two roads that part, the railway, the bush, and pins to walk between
      g.fillStyle = "#efe2c6"; g.beginPath(); g.moveTo(0, 504); g.bezierCurveTo(220, 476, 380, 520, 560, 494); g.bezierCurveTo(740, 470, 880, 506, 1000, 484); g.lineTo(1000, TALL); g.lineTo(0, TALL); g.fill();
      g.fillStyle = "#9cc083"; g.beginPath(); g.moveTo(760, 494); g.bezierCurveTo(740, 560, 820, 590, 800, 660); g.bezierCurveTo(790, 720, 840, 750, 850, TALL); g.lineTo(1000, TALL); g.lineTo(1000, 484); g.bezierCurveTo(920, 498, 840, 484, 760, 494); g.fill(); for (const [x, y, r] of [[842, 560, 20], [900, 540, 24], [952, 590, 26], [880, 640, 22], [950, 690, 24], [890, 730, 20]]) dot(x, y, r, "#76a35f"); pill(214, 560, 118, 60, 18, "#b5d29a");
      curve([[72, 510], [90, 600, 40, 680, 60, TALL]], 16, "#6d6470"); curve([[72, 510], [90, 600, 40, 680, 60, TALL]], 7, "#efe2c6", [10, 12]);
      curve([[300, 506], [230, 590, 170, 680, 130, TALL]], 26, "#fffaf0"); curve([[300, 506], [420, 580, 560, 660, 640, TALL]], 26, "#fffaf0"); curve([[196, 646], [360, 700, 560, 600, 790, 640]], 15, "#fffaf0"); curve([[430, 500], [470, 560, 700, 540, 770, 560]], 13, "#fffaf0");
      curve([[186, 672], [280, 560, 400, 690, 500, 590], [590, 520, 700, 610, 836, 622]], 8, "#a5431f", [16, 13]);
      pin(186, 672, .95, "#c9382e"); pin(500, 590, .85, "#5d3d9b"); pin(836, 622, 1.05, "#c9382e"); },
  };
};

// ======== the boards ========
const UP_BED = .15;   // (how high the beds are over the land: the grass there is drawn 6 to 11 cm up, moorooka-strip.mjs's)
const POST = "#a58a63", BACK = "#c2a47a", CAP = "#6d5636", ROPE = "#e9ddc0", MULCH = ["#6b4a35", "#5f412e", "#75523b", "#664732"], hex = n => "#" + n.toString(16).padStart(6, "0");
export function build(K, kit, ys) { const { rgb, shade, line } = kit, T = .05, top = UP + SIDE + ARCH, m = W / 2;
  SIGNS.forEach((q, i) => K.use(line(...ends(q)), () => K.raise(0, () => { const { at, G, tri, q4, box, bar, tuft, bush, lump, rod } = K, y = ys[i], c = hex(q.edge), P = (u, h, o) => at(u, y + h, o), mid = [m, UP + SIDE * .5];
    // the board: its front, its bare timber back, and its edge all the way round. (Its face is the picture, a centimetre and a half in front)
    OUTLINE.forEach((p, j) => { const r = OUTLINE[(j + 1) % OUTLINE.length]; tri(P(...mid, T), P(...p, T), P(...r, T), rgb(c)); tri(P(...mid, -T), P(...r, -T), P(...p, -T), rgb(BACK)); q4(P(...p, T), P(...p, -T), P(...r, -T), P(...r, T), shade(c, .86)); });
    for (const h of [UP + .32, UP + SIDE - .32]) box(.12, W - .12, y + h - .07, y + h + .07, -T - .045, -T - .008, CAP, "f");
    // two round timber posts, with rope round them near the top and a cap, and what holds the board to them
    for (const u of [-.16, W + .16]) { const g = G(u, 0), e = y + UP + SIDE + .22, ring = (h0, h1, r, col) => bar(at(u, y + h0, 0), at(u, y + h1, 0), r, r, 7, col); bar(at(u, g - .25, 0), at(u, e, 0), .1, .092, 7, [POST, shade(POST, .92)]); ring(UP + SIDE - .3, UP + SIDE - .235, .118, ROPE); ring(UP + SIDE - .21, UP + SIDE - .145, .118, ROPE); box(u - .12, u + .12, e, e + .07, -.12, .12, CAP); }
    for (const h of [UP + .22, UP + SIDE - .3]) for (const [a, b] of [[-.075, -.012], [W + .012, W + .075]]) box(a, b, y + h - .06, y + h + .06, -.035, .035, CAP);
    // on top: an ibis for the fun, an "i" for finding out, a pin for the places
    if (i === 0) { const B = (u, h, o) => at(m + u, y + top + h, o), leg = "#3a3336"; for (const s of [-1, 1]) { rod(m + .05 + s * .02, y + top - .05, s * .06, m + .02 + s * .05, y + top + .3, s * .05, .03, leg); }
      K.plain(() => { const b = B(.04, .42, 0); lump(b[0], b[1], b[2], .21, .155, .21, 9, 5, ["#f7f4ec", "#efebe0", "#fffdf6"], .06, -1.3); const t = B(.27, .4, 0); lump(t[0], t[1], t[2], .1, .07, .1, 6, 3, [leg, "#2c2729"], .12, -1.2); });
      const N1 = B(-.14, .48, 0), N2 = B(-.24, .62, 0), N3 = B(-.2, .76, 0), N4 = B(-.27, .85, 0); bar(N1, N2, .06, .045, 6, leg); bar(N2, N3, .045, .04, 6, leg); bar(N3, N4, .04, .055, 6, leg); lump(N4[0], N4[1], N4[2], .065, .06, .065, 7, 4, [leg, "#2c2729"], .04, -1.3); const K1 = B(-.42, .8, 0), K2 = B(-.5, .64, 0); bar(N4, K1, .026, .02, 5, leg); bar(K1, K2, .02, .008, 5, leg); }
    else if (i === 1) { const n = 16, r = .29, d = .045, h0 = .46, C = (k, o) => P(m + Math.cos(k / n * 6.2832) * r, top + h0 + Math.sin(k / n * 6.2832) * r, o), O = o => P(m, top + h0, o); rod(m, y + top - .06, 0, m, y + top + .2, 0, .036, "#4a4f52");
      for (let k = 0; k < n; k++) { tri(O(d), C(k, d), C(k + 1, d), rgb("#ffcf4a")); tri(O(-d), C(k + 1, -d), C(k, -d), rgb("#eebf3e")); q4(C(k, d), C(k, -d), C(k + 1, -d), C(k + 1, d), "#d9a020"); }
      for (const [a, b] of [[-.17, .06], [.1, .18]]) { box(m - .042, m + .042, y + top + h0 + a, y + top + h0 + b, d + .004, d + .016, "#1f3a2a", "b"); box(m - .042, m + .042, y + top + h0 + a, y + top + h0 + b, -d - .016, -d - .004, "#1f3a2a", "f"); } }
    else { const n = 10, L = [[.0, .06], [.055, .2], [.13, .34], [.2, .47], [.215, .58], [.18, .69], [.1, .77], [0, .795]], C = (k, [r, h]) => P(m + Math.cos(k / n * 6.2832) * r, top + h, Math.sin(k / n * 6.2832) * r); rod(m, y + top - .06, 0, m, y + top + .2, 0, .036, "#4a4f52");
      // (round the other way from a bar: its o goes out towards you)
      for (let j = 0; j + 1 < L.length; j++) for (let k = 0; k < n; k++) { const col = shade("#e0452f", .86 + .14 * Math.max(0, Math.sin((k + .5) / n * 6.2832))), v = [C(k, L[j]), C(k + 1, L[j]), C(k + 1, L[j + 1]), C(k, L[j + 1])]; if (!j) tri(v[0], v[3], v[2], rgb(col)); else if (j + 2 === L.length) tri(v[0], v[2], v[1], rgb(col)); else q4(v[0], v[3], v[2], v[1], col); }
      for (const s of [1, -1]) for (let k = 0; k < n; k++) { const e = t => P(m + Math.cos(t / n * 6.2832) * .085, top + .575 + Math.sin(t / n * 6.2832) * .085, s * .222), o = P(m, top + .575, s * .222); s > 0 ? tri(o, e(k), e(k + 1), rgb("#fff6e6")) : tri(o, e(k + 1), e(k), rgb("#fff6e6")); } }
    // a garden bed at its foot, edged in timber: strappy plants along the front, low enough to read over, and a bush at each end
    const R = [[-.38, -.08], [-.12, .46], [W + .12, .46], [W + .38, -.08], [W + .12, -.28], [-.12, -.28]]; K.pave(-.3, W + .3, x => x < -.12 ? -.08 - (x + .38) * .77 : x > W + .12 ? -.08 - (W + .38 - x) * .77 : -.28, x => x < -.12 ? -.08 + (x + .38) * 2.08 : x > W + .12 ? -.08 + (W + .38 - x) * 2.08 : .46, UP_BED, MULCH, .42, 1);
    R.forEach((a, j) => { const b = R[(j + 1) % R.length]; rod(a[0], G(...a) + UP_BED, a[1], b[0], G(...b) + UP_BED, b[1], .12, "#8a6f4a"); });
    for (let k = 0; k < 8; k++) tuft(.12 + k * (W - .24) / 7, k % 2 ? .3 : .2, .4, 9, ["#5f8a4b", "#79a05c", "#8c6fb8", "#4f7a42"], .8); for (const u of [-.1, W + .1]) bush(u, .08, .2, .42, ["#5f7a45", "#7d62ad", "#6d8a50", "#9378c4"]); })));
}

const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], coarse = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
// one of MOO_PIECES: the boards and their faces, put up with the town and again if the ground's found to be somewhere else
export function install(T, m, { kit }) { let H = null, at = null; const heights = () => SIGNS.map(q => m.groundAt(...q.at)), draw = () => { at = heights(); const K = kit.kit(m), touch = coarse(); K.piece(() => build(K, kit, at)); H?.remove?.(); H = m.addParts([...K.out, { ...faces(at, SIGNS), map: paint(touch ? "Tap" : "Click", touch ? 576 : 1024, { signs: SIGNS, name: "MOOROOKA PRIME", draw: pictures, games: T.gamesOn !== false }), unlit: true, matrix: ID.slice() }]); };
  draw(); return { walls: C => { for (const q of SIGNS) { const [a, b] = ends(q), [nx, nz] = q.face, ux = (b[0] - a[0]) / W, uz = (b[1] - a[1]) / W, P = (u, o) => [a[0] + ux * u + nx * o, a[1] + uz * u + nz * o]; C.polygon([P(-.28, .12), P(W + .28, .12), P(W + .28, -.12), P(-.28, -.12)]); } },
    swapped: () => { if (heights().some((y, i) => Math.abs(y - at[i]) > .02)) draw(); }, gamesSet: draw, remove: () => { H?.remove?.(); H = null; } }; }  // (gamesSet: Games turned on or off, so the picture has its T-rex or hasn't)
// what a tap does, and the card. (menu: how to fetch what they open)
export const installPrimeSigns = (T, m, o) => put(T, m, { menu: n => import("./moorooka-prime-menu.mjs?v=31" + (n ? "&again=" + n : "")), ...o, signs: SIGNS, here: HERE, town: "Moorooka", off: OFF, drawn: false });
export { hit };
