// The three Inverloch Prime signs on the empty block beside Inlet Fish & Chips, A'Beckett Street (Ash, 26 December 2026: "In this vacant block of land I want a three nicely styled signs
// that I can click on"): what fun things there are to do, learn about the place, and fifty interesting spots round town. Tap one from the footpath and it opens; from further off a tap
// walks you up to it.
//
// Only what's in here comes with the town: the boards, their one picture and an empty card. What a sign opens (its words, pictures, the button tour, the feedback form) is
// inverloch-prime-menu.mjs, fetched when you press one, with a spinner while it comes (Ash: "Make sure this is an on demand load only, it show show a spinner if pressed").
//
// `build` makes everything but the faces with the kit the places on Rod's list share, so all that costs no extra draws. The faces are one picture and one draw.
// Metres: x east, z south, y up. On a board: u along it from its left as you face it, o out towards you, h over the ground at its middle.
//
// Moorooka's three signs (moorooka-prime-signs.mjs) are these boards with its own words, pictures and places: whatever here takes `signs` works for theirs as well. So nothing's brought in from the
// kit, which Moorooka doesn't have.
const line = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return { L, at: (u, o) => [a[0] + ux * u - uz * o, a[1] + uz * u + ux * o] }; };   // (the kit's own two, as much of them as is used here)
const four = (F, u0, u1, o0, o1) => [F.at(u0, o1), F.at(u1, o1), F.at(u1, o0), F.at(u0, o0)];

const HERE = [-96.8, -364], U = [.9891, .1471], N = [-.1471, .9891];                                  // the middle sign, the way the street runs, and out to it
const spot = (a, b) => [HERE[0] + U[0] * a + N[0] * b, HERE[1] + U[1] * a + N[1] * b], turn = deg => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [N[0] * c + U[0] * s, N[1] * c + U[1] * s]; };
// each: where it stands, the way it faces, its colours (the board's edge, and the sky, the ground and the shade of its picture) and what it says
export const SIGNS = [
  { id: "fun", at: spot(-4.45, .95), face: turn(18), edge: 0xb8402c, sky: ["#e8683a", "#c8412c"], sea: ["#a83224", "#c44431", "#e0664a"], say: ["What fun things", "can I do in", "Inverloch Prime?"], title: "What fun things can I do in Inverloch Prime?" },
  { id: "learn", at: spot(0, 0), face: turn(0), edge: 0x0c5f60, sky: ["#1d978c", "#0c6c6d"], sea: ["#0a5054", "#0e6466", "#2a938a"], say: ["Learn about", "Inverloch Prime"], title: "Learn about Inverloch Prime" },
  { id: "places", at: spot(4.45, .95), face: turn(-18), edge: 0x123a63, sky: ["#2f78b2", "#17497a"], sea: ["#e8cf9b", "#f1dfb6", "#f8edd0"], say: ["What are some", "interesting places", "around Inverloch?"], title: "What are some interesting places around Inverloch?" },
];
export const W = 3.1, UP = .72, SIDE = 2.05, ARCH = .36, NEAR = 14, FAR = 45, SKY = 20;                                 // a board's width, how high its foot is, its height at the sides and the rise in the middle; how near a tap opens it (m), and how far off one still counts. SKY: how near from Sky view (150 till 30 December 2026. Ash: "Decrease sky view click distance", then "20m")
// the board's outline, from its bottom left corner round: straight sides and a curved top
const CURVE = 12; export const OUTLINE = [[0, UP], [W, UP], ...Array.from({ length: CURVE + 1 }, (_, i) => { const k = 1 - i / CURVE; return [W * k, UP + SIDE + ARCH * Math.sin(Math.PI * k)]; })];
const ends = q => { const [nx, nz] = q.face, ux = nz, uz = -nx; return [[q.at[0] - ux * W / 2, q.at[1] - uz * W / 2], [q.at[0] + ux * W / 2, q.at[1] + uz * W / 2]]; };   // its left end and its right, as you face it
export const PATH = [[-.95, 3.3], [.95, 3.3], [.95, 9.55], [-.95, 9.55]].map(p => spot(...p)), PAD = [[-5.5, 2.1], [-3.3, 1.05], [3.3, 1.05], [5.5, 2.1], [5.2, 3.2], [2.7, 3.6], [-2.7, 3.6], [-5.2, 3.2]].map(p => spot(...p));

export function build(K) {
  const { quad, tri, solid, rgb, ground, small } = K, POST = 0xa58a63, CAP = 0x6d5636, ROPE = 0xe9ddc0;
  K.lay("sand", PATH); K.lay("sand", PAD);
  for (const [i, q] of SIGNS.entries()) { const [a, b] = ends(q), y = ground(...q.at), F = K.on(a, b, y), T = .05, X = F.X;
    // the board: its back, and its edge all the way round. (Its face is the picture, a centimetre and a half in front)
    F.skin("plain", q.edge, OUTLINE, [], { o: T }); { const G = K.on(b, a, y); G.skin("plain", q.edge, OUTLINE.map(([u, h]) => [W - u, h]), [], { o: T, k: .8 }); for (const h of [UP + .32, UP + SIDE - .32]) G.box(.12, W - .12, T - .01, T + .045, h - .07, h + .07, CAP); }
    for (let j = 0; j < OUTLINE.length; j++) { const p = OUTLINE[j], r = OUTLINE[(j + 1) % OUTLINE.length]; if (j) quad(solid, X(p[0], T, p[1]), X(p[0], -T, p[1]), X(r[0], -T, r[1]), X(r[0], T, r[1]), rgb(q.edge, .82)); else K.ceil([F.at(0, -T), F.at(W, -T), F.at(W, T), F.at(0, T)], y + UP, q.edge, .6); }
    // two round timber posts either side, with rope round them near the top and a cap; three rails hold the board to them
    for (const u of [-.16, W + .16]) { const [x, z] = F.at(u, 0), g = ground(x, z); K.limb([x, g - .2, z], [x, y + UP + SIDE + .22, z], .1, .092, POST); K.pole(x, z, y + UP + SIDE + .22, y + UP + SIDE + .3, .13, CAP); for (const h of [1, 1.09]) K.pole(x, z, y + UP + SIDE - h + .7, y + UP + SIDE - h + .765, .118, ROPE); K.post(x, z, .12); }
    for (const h of [UP + .22, UP + SIDE - .3]) for (const [u0, u1] of [[-.08, 0], [W, W + .08]]) F.box(u0 + .002, u1 - .002, -.035, .035, h - .06, h + .06, CAP);
    K.wallIn(Object.assign(four(line(a, b), -.05, W + .05, -.12, .12), { fence: true }));
    // on top: a little plane for the fun, an "i" for finding out, a pin for the places
    const top = UP + SIDE + ARCH, m = W / 2, P = (u, o, h) => X(m + u, o, top + h); K.beam(P(0, 0, -.06), P(0, 0, i === 0 ? .36 : .2), .018, 0x4a4f52);
    if (i === 0) { const spin = (a, b, t) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)], R = (u, o, h) => { u *= 1.25; o *= 1.25; h *= 1.25; [o, h] = spin(o, h, -.42); [u, h] = spin(u, h, .2); [u, o] = spin(u, o, .55); return P(u, o, .56 + h); }, slab = (u0, u1, o0, o1, h0, h1, hex) => { const v = [[u0, o1, h0], [u1, o1, h0], [u1, o0, h0], [u0, o0, h0], [u0, o1, h1], [u1, o1, h1], [u1, o0, h1], [u0, o0, h1]].map(p => R(...p)), t = rgb(hex); for (const [A, B, C, D, k] of [[0, 1, 5, 4, 1], [1, 2, 6, 5, .9], [2, 3, 7, 6, 1], [3, 0, 4, 7, .9], [4, 5, 6, 7, 1.05], [3, 2, 1, 0, .7]]) quad(solid, v[A], v[B], v[C], v[D], t.map(w => w * k)); };
      slab(-.42, .3, -.075, .075, -.07, .08, 0xf3f1ea); slab(.3, .42, -.055, .055, -.055, .055, 0xd8402c); slab(-.02, .2, -.56, .56, .085, .115, 0xd8402c); slab(-.42, -.3, -.2, .2, .02, .045, 0xd8402c); slab(-.42, -.31, -.012, .012, .085, .24, 0xd8402c); slab(.1, .24, -.05, .05, .12, .17, 0x3b5566); slab(.425, .44, -.17, .17, -.018, .018, 0x2c3438); slab(.425, .44, -.018, .018, -.17, -.02, 0x2c3438); slab(.425, .44, -.018, .018, .02, .17, 0x2c3438); }
    else if (i === 1) { const n = small ? 12 : 16, r = .29, d = .045, h0 = .46, at = (k, o, q = r) => P(Math.cos(k / n * 6.2832) * q, o, h0 + Math.sin(k / n * 6.2832) * q); for (let k = 0; k < n; k++) { tri(solid, P(0, d, h0), at(k, d), at(k + 1, d), rgb(0xffcf4a)); tri(solid, P(0, -d, h0), at(k + 1, -d), at(k, -d), rgb(0xffcf4a, .9)); quad(solid, at(k, d), at(k, -d), at(k + 1, -d), at(k + 1, d), rgb(0xd9a020)); }
      for (const s of [1, -1]) for (const [u0, u1, a0, a1] of [[-.042, .042, -.17, .06], [-.042, .042, .1, .18]]) { const v = [P(u0, s * (d + .012), h0 + a0), P(u1, s * (d + .012), h0 + a0), P(u1, s * (d + .012), h0 + a1), P(u0, s * (d + .012), h0 + a1)]; quad(solid, ...(s > 0 ? v : v.reverse()), rgb(0x173b45)); } }
    else { const n = small ? 8 : 10, L = [[.0, .06], [.055, .2], [.13, .34], [.2, .47], [.215, .58], [.18, .69], [.1, .77], [0, .795]], at = (k, [r, h]) => P(Math.cos(k / n * 6.2832) * r, Math.sin(k / n * 6.2832) * r, h); for (let j = 0; j + 1 < L.length; j++) for (let k = 0; k < n; k++) { const t = rgb(0xe0452f, .82 + .18 * Math.max(0, Math.sin(k / n * 6.2832))), v = [at(k, L[j]), at(k + 1, L[j]), at(k + 1, L[j + 1]), at(k, L[j + 1])]; if (!j) tri(solid, v[0], v[2], v[3], t); else if (j + 2 === L.length) tri(solid, v[0], v[1], v[2], t); else quad(solid, ...v, t); }
      for (const s of [1, -1]) for (let k = 0; k < n; k++) { const e = t => P(Math.cos(t / n * 6.2832) * .085, s * .222, .575 + Math.sin(t / n * 6.2832) * .085), v = [P(0, s * .222, .575), e(k), e(k + 1)]; tri(solid, ...(s > 0 ? v : [v[0], v[2], v[1]]), rgb(0xfff6e6)); } }
    // a garden bed at its foot, edged in timber: grasses along the front, low enough to read over, and a bush at each end
    const ring = [[-.5, -.2], [-.2, -.62], [W + .2, -.62], [W + .5, -.2], [W + .5, .42], [W + .2, .72], [-.2, .72], [-.5, .42]].map(p => F.at(...p)); K.lay("bark", ring); K.edge([...ring, ring[0]], .07, .13, 0x8a6f4a);
    for (let k = 0; k < 9; k++) { const u = -.12 + k * (W + .24) / 8, end = !(k % 8), [x, z] = F.at(u, k % 2 ? .2 : .44); K.tussock(x, z, end ? .36 : .3, end ? .62 : .36 + (k % 3) * .07, end ? [0x6f8f8a, 0x86a39a, 0x9db08f] : [0x7f9a4e, 0x93a95a, 0xb3b06a], small ? 11 : 17); } }
}
// (nobody made up stands on it: the block is inverloch-inlet.mjs's, which says so already)

// ---- the picture: the three faces, one under the other, each drawn as if it were 1000 across and cut to the board's shape by the shape it's put on
const TALL = Math.ceil(1000 * (SIDE + ARCH) / W);
const FACE = '"Bricolage Grotesque", "Schibsted Grotesk", "Avenir Next", "Trebuchet MS", Arial, sans-serif';
// (draw: another town's own pictures, each drawn with these same tools. games: false with Games off in Settings, and then there's no T-rex on the first one: Ash, 30 December 2026, "If people have games off, do no render the dino")
export function paint(verb, wide = 1024, { signs = SIGNS, name = "INVERLOCH PRIME", draw, games = true } = {}) { const k = wide / 1000, c = document.createElement("canvas"), cell = Math.round(TALL * k); c.width = wide; c.height = cell * signs.length; const g = c.getContext("2d");
  const say = (t, x, y, px, most, hex, weight = 800) => { g.font = `${weight} ${px}px ${FACE}`; const w = g.measureText(t).width; if (w > most) g.font = `${weight} ${px * most / w}px ${FACE}`; g.fillStyle = hex; g.fillText(t, x, y); };
  const poly = (pts, hex) => { g.fillStyle = hex; g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); g.fill(); }, dot = (x, y, r, hex) => { g.fillStyle = hex; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
  const pill = (x, y, w, h, r, hex) => { g.fillStyle = hex; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const swell = (y, high, phase, hex) => { g.fillStyle = hex; g.beginPath(); g.moveTo(0, TALL); for (let i = 0; i <= 50; i++) g.lineTo(i * 20, y + Math.sin(i * .25 + phase) * high + Math.sin(i * .11 + phase * 2) * high * .6); g.lineTo(1000, TALL); g.fill(); };
  const DRAW = {
    fun() { dot(505, 590, 178, "rgba(255,226,140,.18)"); dot(505, 590, 132, "rgba(255,226,140,.92)");
      // a plane coming out of a loop, its trail dotted behind it
      g.strokeStyle = "rgba(255,255,255,.88)"; g.lineWidth = 7; g.setLineDash([3, 17]); g.lineCap = "round"; g.beginPath(); g.moveTo(60, 616); g.bezierCurveTo(110, 640, 212, 630, 212, 572); g.bezierCurveTo(212, 526, 150, 526, 150, 568); g.bezierCurveTo(150, 618, 226, 610, 272, 558); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(316, 516); g.rotate(-.7); g.scale(.98, .98); poly([[-66, -9], [30, -13], [64, -4], [68, 4], [30, 13], [-60, 9]], "#fffaf0"); poly([[-8, -4], [22, -4], [-22, 74], [-44, 74]], "#fff"); poly([[-6, -8], [18, -8], [2, -52], [-14, -52]], "#ffd9c7"); poly([[-66, -9], [-48, -9], [-66, -42], [-80, -42]], "#ffd257"); dot(72, 0, 7, "#8e2c20"); g.restore();
      swell(622, 14, .4, SIGNS[0].sea[2]);
      // the T-rex, up out of the waves and roaring at it
      if (games) { g.save(); g.translate(790, 560); g.scale(-1.32, 1.32); poly([[-96, 150], [-84, 30], [-52, -34], [6, -74], [96, -78], [142, -50], [138, -26], [66, -10], [40, 0], [112, 30], [104, 48], [30, 50], [8, 74], [30, 150]], "#3f7a3c"); poly([[-96, 150], [-84, 30], [-52, -34], [-20, -56], [-46, 40], [-40, 150]], "#356a33"); poly([[40, 0], [66, -10], [138, -26], [112, 30]], "#a3261d"); for (let i = 0; i < 6; i++) { poly([[60 + i * 13, -9 - i * 2.6], [70 + i * 13, -11 - i * 2.6], [66 + i * 13, 7 - i * 2]], "#fffaf0"); if (i < 5) poly([[52 + i * 12, 5 + i * 5.2], [61 + i * 12, 9 + i * 5.2], [59 + i * 12, -7 + i * 5]], "#fffaf0"); } dot(30, -48, 11, "#ffd257"); dot(34, -48, 5, "#1d2a1a"); poly([[14, -64], [46, -66], [44, -56], [18, -56]], "#2f5d2d"); poly([[-18, 92], [22, 84], [34, 100], [20, 106], [-10, 108]], "#356a33"); g.restore(); }
      swell(676, 12, 2.1, SIGNS[0].sea[1]); swell(720, 9, 3.6, SIGNS[0].sea[0]); },
    learn() { for (const [x, y, r] of [[120, 300, 70], [905, 236, 96], [180, 480, 34]]) dot(x, y, r, "rgba(255,255,255,.08)");
      swell(560, 18, 1.2, SIGNS[1].sea[2]);
      // the video, the buttons to press, and what you think
      const card = (x, hex, draw) => { pill(x - 92, 424, 184, 184, 34, "rgba(4,40,44,.28)"); pill(x - 92, 416, 184, 184, 34, hex); draw(x, 508); };
      card(250, "#fffaf0", (x, y) => { pill(x - 60, y - 46, 120, 92, 18, "#d8503a"); poly([[x - 17, y - 26], [x + 30, y], [x - 17, y + 26]], "#fff"); });
      card(500, "#ffd257", (x, y) => { g.strokeStyle = "#173b45"; g.lineWidth = 8; for (const r of [34, 56]) { g.globalAlpha = r === 34 ? 1 : .45; g.beginPath(); g.arc(x - 8, y - 10, r, 0, 6.2832); g.stroke(); } g.globalAlpha = 1; dot(x - 8, y - 10, 15, "#173b45"); g.save(); g.translate(x + 6, y + 2); g.rotate(-.5); pill(-13, 0, 26, 66, 13, "#fffaf0"); pill(-30, 34, 60, 44, 16, "#fffaf0"); g.restore(); });
      card(750, "#fffaf0", (x, y) => { pill(x - 62, y - 52, 124, 88, 26, "#0f6d6d"); poly([[x - 34, y + 30], [x - 2, y + 30], [x - 38, y + 60]], "#0f6d6d"); g.fillStyle = "#ffd257"; g.beginPath(); g.moveTo(x, y + 20); g.bezierCurveTo(x - 58, y - 16, x - 22, y - 48, x, y - 22); g.bezierCurveTo(x + 22, y - 48, x + 58, y - 16, x, y + 20); g.fill(); });
      swell(660, 14, 2.6, SIGNS[1].sea[1]); swell(712, 10, 4.2, SIGNS[1].sea[0]); },
    places() { // a map of the coast: sand, sea, the inlet, a walk between pins
      g.fillStyle = "#f1dfb6"; g.beginPath(); g.moveTo(0, 520); g.bezierCurveTo(160, 470, 260, 560, 420, 520); g.bezierCurveTo(560, 484, 640, 560, 780, 520); g.bezierCurveTo(880, 492, 940, 520, 1000, 498); g.lineTo(1000, TALL); g.lineTo(0, TALL); g.fill();
      g.fillStyle = "#a9c77e"; g.beginPath(); g.moveTo(0, 590); g.bezierCurveTo(200, 548, 330, 640, 520, 598); g.bezierCurveTo(690, 562, 800, 632, 1000, 584); g.lineTo(1000, TALL); g.lineTo(0, TALL); g.fill();
      g.strokeStyle = "#5aa3cf"; g.lineWidth = 34; g.beginPath(); g.moveTo(640, 520); g.bezierCurveTo(700, 610, 640, 660, 760, TALL); g.stroke();
      g.strokeStyle = "#fffaf0"; g.lineWidth = 8; g.lineCap = "round"; g.setLineDash([3, 19]); g.beginPath(); g.moveTo(150, 655); g.bezierCurveTo(270, 570, 350, 700, 470, 610); g.bezierCurveTo(560, 546, 700, 560, 850, 610); g.stroke(); g.setLineDash([]);
      const pin = (x, y, s, hex) => { g.fillStyle = "rgba(20,40,60,.25)"; g.beginPath(); g.ellipse(x, y, 20 * s, 7 * s, 0, 0, 6.2832); g.fill(); g.fillStyle = hex; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 12 * s, y - 34 * s, x - 40 * s, y - 50 * s, x - 40 * s, y - 80 * s); g.arc(x, y - 80 * s, 40 * s, Math.PI, 0); g.bezierCurveTo(x + 40 * s, y - 50 * s, x + 12 * s, y - 34 * s, x, y); g.fill(); dot(x, y - 80 * s, 16 * s, "#fffaf0"); };
      pin(150, 655, .95, "#e0452f"); pin(470, 610, .85, "#ffcf4a"); pin(850, 610, 1.05, "#e0452f"); } };
  const pictures = draw ? draw({ g, dot, poly, pill, swell, say, TALL, games }) : DRAW;
  signs.forEach((q, i) => { g.save(); g.beginPath(); g.rect(0, i * cell, wide, cell); g.clip(); g.translate(0, i * cell); g.scale(k, cell / TALL); g.textBaseline = "middle"; g.textAlign = "center";
    const sky = g.createLinearGradient(0, 0, 0, TALL); sky.addColorStop(0, q.sky[0]); sky.addColorStop(1, q.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, 1000, TALL); pictures[q.id]();
    // the name of the place, small, then what the sign's about, then a button
    const three = q.say.length > 2, first = three ? 218 : 236, step = three ? 92 : 104, px = three ? 94 : 112; pill(352, 62, 296, 46, 23, "rgba(10,24,34,.3)"); g.letterSpacing = "3px"; say(name, 501, 86, 27, 270, "#fffaf0", 700); g.letterSpacing = "0px";
    q.say.forEach((t, j) => { g.save(); g.shadowColor = "rgba(10,20,30,.35)"; g.shadowBlur = 10 * k; g.shadowOffsetY = 4 * k; say(t, 500, first + j * step, j === q.say.length - 1 ? px * 1.06 : px, 860, j === q.say.length - 1 ? "#ffe894" : "#fffaf0"); g.restore(); });
    pill(322, 664, 356, 84, 42, "rgba(10,20,30,.3)"); pill(322, 656, 356, 84, 42, "#ffd257"); say(`${verb} to open`, 500, 700, 46, 300, "#1b1830");
    // a line round the edge, following the curve
    const at = ([u, h]) => [u / W * 1000, (UP + SIDE + ARCH - h) / W * 1000], in1 = 26, mid = [500, TALL * .55]; g.strokeStyle = "rgba(255,250,240,.9)"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); OUTLINE.forEach((p, j) => { const [x, y] = at(p), dx = mid[0] - x, dy = mid[1] - y; g[j ? "lineTo" : "moveTo"](x + Math.sign(dx) * Math.min(in1, Math.abs(dx)), y + Math.sign(dy) * in1); }); g.closePath(); g.stroke(); g.restore(); });
  return c; }
// the faces, on the ground at these heights: a fan of triangles from the middle of each to its outline
export function faces(ys, signs = SIGNS) { const P = [], Nn = [], Uv = [], top = UP + SIDE + ARCH, n = signs.length; signs.forEach((q, i) => { const [a, b] = ends(q), Q = line(a, b), o = .065, v = ([u, h]) => { const [x, z] = Q.at(u, o); P.push(x, ys[i] + h, z); Nn.push(q.face[0], 0, q.face[1]); Uv.push(.0008 + u / W * .9984, 1 - (i + .0008 + (top - h) / (SIDE + ARCH) * .9984) / n); }, mid = [W / 2, UP + SIDE * .5]; for (let j = 0; j < OUTLINE.length; j++) { v(mid); v(OUTLINE[j]); v(OUTLINE[(j + 1) % OUTLINE.length]); } }); return { positions: new Float32Array(P), normals: new Float32Array(Nn), uvs: new Float32Array(Uv) }; }

// ---- which one a line from the eye lands on: how far along it is, and the sign. (y: the ground at each. From behind counts too, for a walk round to its front)
export function hit(ys, eye, [dx, dy, dz], most = FAR, signs = SIGNS) { let best = null; signs.forEach((q, i) => { const [nx, nz] = q.face, k = dx * nx + dz * nz; if (Math.abs(k) < 1e-6) return; const t = ((q.at[0] - eye.x) * nx + (q.at[1] - eye.z) * nz) / k; if (t <= 0 || t > most) return; const x = eye.x + dx * t - q.at[0], z = eye.z + dz * t - q.at[1], u = x * nz - z * nx, h = eye.y + dy * t - ys[i]; if (Math.abs(u) > W / 2 + .3 || h < .1 || h > UP + SIDE + ARCH + .85) return; if (!best || t < best.t) best = { q, t, front: k < 0 }; }); return best; }

const CSS = `
.bs-prime { position: absolute; inset: 0; z-index: 29; display: grid; place-items: center; box-sizing: border-box; padding: calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom)); background: rgba(8, 14, 24, 0.62); pointer-events: auto; font: 500 1rem/1.45 var(--ui, system-ui, sans-serif); color: #17212b; }
.bs-prime[hidden] { display: none; }
.bs-prime .pr-card { --pr: #b8402c; position: relative; display: flex; flex-direction: column; width: min(760px, 100%); max-height: 100%; box-sizing: border-box; overflow: hidden; border-radius: 20px; background: #fffdf8; box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45); }
.bs-prime .pr-hd { flex: none; display: flex; align-items: center; gap: 10px; padding: 14px 12px 14px 18px; background: var(--pr); color: #fff; }
.bs-prime .pr-hd h2 { flex: 1; min-width: 0; margin: 0; font: 800 1.22rem/1.2 "Bricolage Grotesque", var(--ui, system-ui, sans-serif); color: #fff; }
.bs-prime .pr-hd button { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.2); color: #fff; font: 700 1.5rem/1 var(--ui, system-ui, sans-serif); cursor: pointer; }
.bs-prime .pr-hd button:hover { background: rgba(255, 255, 255, 0.32); }
.bs-prime .pr-in { flex: 1; min-height: 120px; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding: 14px 16px 18px; }
.bs-prime button:focus-visible, .bs-prime a:focus-visible, .bs-prime textarea:focus-visible { outline: 3px solid #1b6fd0; outline-offset: 2px; }
.bs-prime .pr-wait { display: grid; place-items: center; align-content: center; gap: 12px; min-height: 180px; color: #43525f; font-weight: 600; text-align: center; }
.bs-prime .pr-again { min-height: 48px; padding: 0 22px; border: 0; border-radius: 14px; background: #ffd257; color: #1b1830; font: 800 1.05rem var(--ui, system-ui, sans-serif); cursor: pointer; }
.pr-spin { display: inline-block; width: 38px; height: 38px; box-sizing: border-box; border: 4px solid rgba(23, 33, 43, 0.16); border-top-color: currentColor; border-radius: 50%; animation: prSpin 0.8s linear infinite; }
@keyframes prSpin { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) { .pr-spin { animation-duration: 2.4s; } }`;
const hex = n => "#" + n.toString(16).padStart(6, "0");

// root: Explore's layer; canvas: what the view is drawn on; fly: gives the view (BS.fly); touch: a finger or a mouse; menu: how to fetch what the signs open. (n: how many times it's failed. Some browsers
// remember that an address didn't load and never ask again, so each new go has its own)
// Another town's: its own signs, the middle of them, its name, how far out the front of one you're walked to, and drawn: false if it's put the faces up itself
export function installPrimeSigns(T, m, { root, canvas, fly, touch, tools = {}, signs = SIGNS, here = HERE, town = "Inverloch", off = 4.5, drawn = true, menu = n => import("./inverloch-prime-menu.mjs?v=39" + (n ? "&again=" + n : "")) }) {
  let missed = 0; const P = { signs, root, dead: false, sign: null, body: null }, ys = signs.map(q => m.groundAt(...q.at)), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const put = () => m.addParts([{ ...faces(ys), map: paint(touch ? "Tap" : "Click", touch ? 576 : 1024, { games: T.gamesOn !== false }), roughness: .85, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], onMesh: M => { const t = M.material; if (t?.emissive) { t.emissive.setRGB(.56, .56, .56); t.emissiveMap = t.map; t.needsUpdate = true; } } }]); let part = drawn && put();
  P.gamesSet = () => { if (!drawn || P.dead) return; part?.remove?.(); part = put(); };  // (Games turned on or off: painted again, with the T-rex or without. Only as the switch is pressed)
  const style = el("style", "", CSS), wrap = el("div", "bs-prime"), card = el("div", "pr-card"); wrap.hidden = true; card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true"); wrap.append(card); document.head.append(style); root.append(wrap);
  // (the keys are the card's while it's up, not the game's; a press outside it closes it)
  wrap.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") P.close(); }); wrap.addEventListener("keyup", e => e.stopPropagation()); wrap.addEventListener("click", e => { if (e.target === wrap) P.close(); });
  const held = () => !!fly()?.joys?.some(j => j.held()), foot = () => !!T.walk && !T.car?.in && !fly()?.drive && !T.race?.locked?.();
  P.close = () => { if (wrap.hidden) return false; P.leave?.(); wrap.hidden = true; P.sign = null; P.body = null; card.replaceChildren(); return true; };   // (emptied, so its pictures are let go of. P.leave: what the page that's up does first, such as stopping the video)
  // the card's frame: its heading in the sign's colour, a way back if there is one, and somewhere for what's in it
  // (on a phone it opens as the finger lifts, and the phone's click comes just after, on whatever's under the finger by then: Watch the video, or a Go. So for a moment after it comes up it can't be pressed)
  let wait = 0; const settle = () => { if (!touch || !wrap.hidden) return; clearTimeout(wait); wrap.inert = true; wait = setTimeout(() => { wrap.inert = false; }, 400); };
  P.frame = (q, title, back) => { P.leave?.(); settle(); const hd = el("div", "pr-hd"), h = el("h2", "", title), x = el("button", "", "\u00d7"), body = el("div", "pr-in"); if (back) { const b = el("button", "", "\u2039"); b.type = "button"; b.setAttribute("aria-label", "Back"); b.addEventListener("click", back); hd.append(b); } x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", () => P.close()); hd.append(h, x);
    card.style.setProperty("--pr", hex(q.edge)); card.setAttribute("aria-label", title); card.replaceChildren(hd, body); P.sign = q; P.body = body; wrap.hidden = false; body.scrollTop = 0; return body; };
  P.wait = (body, text) => { const w = el("div", "pr-wait"); w.setAttribute("role", "status"); w.append(el("span", "pr-spin"), el("span", "", text)); body.replaceChildren(w); return w; };
  // a sign opened: the card and a spinner straight away, then what's on it once it's here
  P.open = (id, page) => { const q = signs.find(s => s.id === id); if (!q || P.dead) return false; T.shops?.close?.(); T.lands?.close?.(); T.sales?.close?.(); T.art?.close?.(); T.bins?.close?.(); T.whatson?.close?.(); const F = fly(); if (F) { F.goTo = null; F.faceTo = null; } const body = P.frame(q, q.title); P.wait(body, "Loading\u2026");
    menu(missed).then(M => { if (!P.dead && P.body === body) M.fill(q, page, { T, m, P, el, fly, touch, tools }); }).catch(error => { missed++; if (P.dead || P.body !== body) return; console.warn(`${town}: the sign's page could not be loaded`, error); const w = el("div", "pr-wait"), b = el("button", "pr-again", "Try again"); b.type = "button"; b.addEventListener("click", () => P.open(id, page)); w.append(el("span", "", "That didn't load. Check you're online."), b); body.replaceChildren(w); }); return true; };
  // a click or a short tap at a spot on the screen: true if it was on a sign you're near enough to
  P.tapAt = (sx, sy) => { const F = fly(); if (P.dead || !F || !foot() || held() || !m.getCamera || Math.hypot(F.pos.x - here[0], F.pos.z - here[1]) > NEAR + 8) return false;
    const c = m.getCamera(), r = canvas.getBoundingClientRect(), f = 1 / Math.tan((m.fov ? m.fov() : 50) * Math.PI / 360), cp = Math.cos(c.pitch), fx = -Math.sin(c.yaw) * cp, fy = Math.sin(c.pitch), fz = -Math.cos(c.yaw) * cp, rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), h = r.height / 2;
    const nx = (sx - r.left - r.width / 2) / h / f, ny = -(sy - r.top - h) / h / f, d = [fx + rx * nx - fy * rz * ny, fy + (rz * fx - rx * fz) * ny, fz + rz * nx + fy * rx * ny], l = Math.hypot(...d), on = hit(ys, c, d.map(v => v / l), NEAR + 6, signs);
    if (!on?.front || Math.hypot(on.q.at[0] - F.pos.x, on.q.at[1] - F.pos.z) > NEAR) return false; return P.open(on.q.id); };
  // a tap from further off, or on a sign's back: where to walk to, four and a half metres out the front of it
  P.tap = (eye, way, stop = Infinity) => { if (P.dead || held()) return null; const on = hit(ys, eye, way, Math.min(FAR, stop + 1), signs); return on && { prime: on.q, go: { x: on.q.at[0] + on.q.face[0] * off, z: on.q.at[1] + on.q.face[1] * off } }; };
  // a tap in Sky view: on a sign, either side of it, or within a fingertip, as they're small from up there (Ash, 29 December 2026, with a picture of the three from the air: "Allow tap from sky view"). It opens
  // where you are. pad: how wide a fingertip is, a metre off (inverloch-landmarks.mjs has the same for the landmarks)
  P.skyTap = (eye, [dx, dy, dz], pad = .03) => { if (P.dead || T.walk || held()) return false; const on = hit(ys, eye, [dx, dy, dz], SKY, signs); let best = on?.q || null, least = pad; if (!best) signs.forEach((q, i) => { const [nx, nz] = q.face, mid = ys[i] + (UP + SIDE) / 2, t = (q.at[0] - eye.x) * dx + (mid - eye.y) * dy + (q.at[1] - eye.z) * dz; if (!(t > 0 && t < SKY)) return;
      const x = eye.x + dx * t - q.at[0], z = eye.z + dz * t - q.at[1], h = eye.y + dy * t - ys[i], out = Math.hypot(Math.max(0, Math.abs(x * nz - z * nx) - W / 2), Math.max(0, Math.abs(x * nx + z * nz) - .5), Math.max(0, -h, h - UP - SIDE - ARCH)) / t; if (out < least) { least = out; best = q; } });
    return !!best && P.open(best.id); };
  P.over = (eye, way, stop = Infinity) => !P.dead && !!hit(ys, eye, way, Math.min(FAR, stop + 1), signs);  // (is there one under the pointer? Only looked at)
  P.dispose = () => { P.dead = true; clearTimeout(wait); P.leave?.(); P.tour?.end?.(); wrap.remove(); style.remove(); try { part?.remove?.(); } catch {} };
  return P;
}
