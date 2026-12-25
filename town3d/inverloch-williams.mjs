// Williams Street's shops in Inverloch (Ash, 23 December 2026: "Look for shops on william street and draw them more accurately in inverloch", then "include the
// bakery"): A Slice of Paradise at 3, The Nest at 1A (new in October 2026, on what was an empty lot), Serious Surf Stuff at 1, the Invy Cafe at 9 on the west side;
// Ray White at 6, the fishing shop and Gather & Devour at 8, 10, the old post office arcade at 12, and the row at 14 to 16 on the east. They stood here as the
// model's plain boxes with made-up fronts.
//
// Everything is drawn by hand, from looking: Street View of October 2025 for all but The Nest, and the shop's own picture on the Visit Inverloch guide for The Nest
// (it opened after that). Nothing is traced or measured from those pictures, and none of them is in here: sizes are by eye, fitted to the walls OpenStreetMap has
// (ODbL). Who is where was checked against their own websites on 23 December 2026 (README, "Williams Street's shops"). Names are in plain lettering, not their logos.
//
// Each front is laid out on its own line: u, metres along the wall from its left end as you look at it from the street; o, metres out from the wall; h, metres over
// its floor. Floors are level and the street climbs, so walls and steps carry on down to the ground.

// the fronts: [left end, right end] as you look at them, in Explore metres (east, south)
export const FRONTS = {
  bakery: [[-57.2, -354.3], [-53.7, -375.0]],       // (the wall as OpenStreetMap has it, 21 m: the agent's has 10.5 m of it, the bakery 6.4 m, and the last 4 m is its yard)
  nest: [[-54.22, -375.61], [-55.69, -388.93]],       // (13.4 m, and the lane beside it 4.6: Rod's photos of its back, 24 December 2026. It was 15.1 and the lane under 2)
  surf: [[-56.2, -393.6], [-54.5, -405.2]],
  cafe: [[-47.55, -451.6], [-46.2, -463.7]],
  ray: [[-28.0, -377.3], [-29.6, -365.9]],
  eight: [[-26.2, -397.5], [-28.8, -378.9]],
  ten: [[-22.6, -414.1], [-24.9, -399.0]],
  twelve: [[-21.38, -436.48], [-23.58, -419.6]],
  row: [[-11.32, -485.56], [-14.48, -464.86]], corner: [[-14.48, -464.86], [-9.37, -457.18]], high: [[-9.37, -457.18], [2.08, -455.47]],
};
export const BAKERY = [10.55, 16.95];               // where the bakery is along its wall (it had 8.4 m, to the wall's end: Ash, 23 December 2026, "Check the size and building layouts near the bakery for accuracy. Also the colours used")
export const ENTRY = [3.75, 6.0, 1.65];             // its way in, set back across the corner: from here to here along the front (from the bakery's own start), and how far back it is by then (Ash, 24 December 2026, "Fix bakery", with two pictures)
export const YARD = [16.95, 21.3], BACK = 4.8;      // and its yard, from there to The Nest: open concrete to the road, a black iron fence and gates this far back, bins and tables behind them
export const DEPTH = { nest: 24, surf: 37.3, cafe: 7.4, ray: 7.4, eight: 21.6, ten: 15.8, twelve: 7.1 };
// the model's own buildings these stand in for, by the middle of each: the surf shop, a shed behind it that has gone (The Nest's lot and bare earth now), 10, 6 and
// the outline that stood for the cafe
const GONE = [[-73.85, -402.1], [-88.1, -381.2], [-15.85, -405.5], [-21.9, -367.0], [-62.65, -461.1]];
export const gone = (x, z) => GONE.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 9);
export const clearings = [];

const line = ([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return { L, at: (u, o) => [a[0] + ux * u - uz * o, a[1] + uz * u + ux * o], n: [-uz, ux], u: [ux, uz],
  from: (x, z) => [(x - a[0]) * ux + (z - a[1]) * uz, -(x - a[0]) * uz + (z - a[1]) * ux] }; };
export const lineOf = key => line(FRONTS[key]);
const plan = (key, u0, u1, o0, o1) => { const q = lineOf(key); return [[u0, o1], [u1, o1], [u1, o0], [u0, o0]].map(p => q.at(...p)); };
// what you can't walk into, as rings on the map: the buildings, then the rails, planters and beds in front of them
export const BODIES = {
  nest: [FRONTS.nest[0], FRONTS.nest[1], [-81.13, -393.26], [-82.2, -387.6], [-77.29, -386.67], [-78.68, -379.34]], surf: plan("surf", 0, 11.72, -DEPTH.surf, 0), cafe: plan("cafe", 0, 12.17, -DEPTH.cafe, 0), childcare: [[-73.4, -468.4], [-54.6, -466.1], [-56.1, -454.2], [-74.9, -456.6]],
  ray: [[-13.3, -375.3], [-15.6, -358.9], [-22.8, -359.9], [-22.1, -364.8], [-29.6, -365.9], [-28.0, -377.3]], eight: [[-26.2, -397.5], [-4.7, -394.5], [-7.3, -375.9], [-28.8, -378.9]],
  ten: [[-9.1, -396.7], [-6.8, -412.1], [-22.6, -414.1], [-24.9, -399.0]], twelve: plan("twelve", 0, 17.02, -DEPTH.twelve, 0),
  row: [[-11.32, -485.56], [-14.48, -464.86], [-9.37, -457.18], [2.08, -455.47], [5.74, -477.9], [10.93, -477.15], [11.7, -483.05]],
};
const DECK8 = { out: 2.75, ramp: [3.35, 4.85], split: 8.7, step: [16.9, 18.5] }, DECK6 = { out: 2.3, u0: .3, u1: 15.6, door: [3.0, 5.0] };
export const THINGS = {
  bakery: [plan("bakery", 10.7, 17.25, 5.2, 5.3), plan("bakery", 17.2, 17.3, 3.4, 5.3), plan("bakery", 11.3, 13.2, 3.3, 4.7), plan("bakery", 14.3, 16.2, 3.3, 4.7), plan("bakery", YARD[0] + .55, YARD[1], -BACK - .1, -BACK + .1), plan("bakery", 17.6, 18.9, -3.9, -1.9)],
  ray: [plan("ray", DECK6.u0, DECK6.u1, DECK6.out - .06, DECK6.out + .06), plan("ray", .3, 5.2, 2.5, 4.0), plan("ray", 6.4, 15.8, 2.4, 4.0), plan("ray", 15.6, 16.25, 0, 2.6)],
  eight: [plan("eight", .05, DECK8.ramp[0], DECK8.out - .1, DECK8.out), plan("eight", DECK8.ramp[1], DECK8.split, DECK8.out - .1, DECK8.out), plan("eight", DECK8.split, DECK8.step[0], DECK8.out - .1, DECK8.out)],
  twelve: [plan("twelve", 8.4, 10.6, 1.25, 1.95), plan("twelve", 13.3, 16.95, 1.25, 1.95)],
};
// The Nest upstairs, square to its neighbours and out over the open bay at the back (inverloch-lane.mjs draws what's in there; BODIES has the walls at ground level)
export const NEST_TOP = [FRONTS.nest[0], FRONTS.nest[1], [-83.1, -393.6], [-85.6, -380.4]];
const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [p, q] = R[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
export const noPeople = (x, z) => Object.values(BODIES).some(R => inside(R, x, z)) || Object.values(THINGS).flat().some(R => inside(R, x, z)) || inside(plan("eight", 0, 18.8, 0, 3), x, z) || inside(plan("ray", 0, 15.8, 0, 4.2), x, z);

export function installWilliams(THREE, T, m, { grid, windows, small } = {}) {
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; };
  const heap = () => ({ P: [], C: [], U: [] }), solid = heap(), shine = heap(), brick = heap(), pics = heap(), under = { P: [], C: [], N: [] };
  const tri = (k, a, b, c, t) => { k.P.push(...a, ...b, ...c); k.C.push(...t, ...t, ...t); }, quad = (k, a, b, c, d, t) => { tri(k, a, b, c, t); tri(k, a, c, d, t); };
  const WHITE1 = [1, 1, 1], ground = (x, z) => m.groundAt(x, z);

  // ---- the one picture: what's in the windows, the doors, and every sign
  const AW = 2048, AH = 784, sheet = document.createElement("canvas"); sheet.width = AW; sheet.height = AH; const pen = sheet.getContext("2d"); pen.fillStyle = "#24282c"; pen.fillRect(0, 0, AW, AH);
  const TILE = {}, tile = (key, x, y, w, h) => { TILE[key] = [x + 1.5, y + 1.5, w - 3, h - 3]; };
  const B = (x, y, w, h, c) => { pen.fillStyle = c; pen.fillRect(x, y, w, h); }, O = (x, y, rx, ry, c) => { pen.fillStyle = c; pen.beginPath(); pen.ellipse(x, y, rx, ry, 0, 0, 7); pen.fill(); };
  // (the town centre's own window pictures, a bit smaller: a bakery, a cafe, clothes, an agent's, gifts; and its doors)
  [["bakery", 0], ["cafe", 1], ["clothes", 2], ["agent", 3], ["gifts", 5]].forEach(([key, k], i) => { if (windows) pen.drawImage(windows, (k & 3) * 512, (k >> 2) * 256, 512, 256, i * 320, 0, 320, 192); else B(i * 320, 0, 320, 192, "#2b3a44"); tile(key, i * 320, 0, 320, 192); });
  for (let i = 0; i < 3; i++) { if (windows) pen.drawImage(windows, 1024 + i * 128, 512, 128, 256, 1600 + i * 128, 0, 128, 192); else B(1600 + i * 128, 0, 128, 192, "#26323b"); tile("door" + i, 1600 + i * 128, 0, 128, 192); }
  // (four of its own: rods and shirts, a studio, a waiting room, a bank)
  const room = (key, i, wall, floor, draw) => { pen.save(); pen.translate(i * 256, 192); pen.beginPath(); pen.rect(0, 0, 256, 160); pen.clip(); const g = pen.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, wall[0]); g.addColorStop(1, wall[1]); pen.fillStyle = g; pen.fillRect(0, 0, 256, 160); B(0, 138, 256, 22, floor); draw();
    const s = pen.createLinearGradient(0, 0, 0, 80); s.addColorStop(0, "rgba(176,208,236,.26)"); s.addColorStop(1, "rgba(176,208,236,0)"); pen.fillStyle = s; pen.fillRect(0, 0, 256, 80); pen.restore(); tile(key, i * 256, 192, 256, 160); };
  room("fish", 0, ["#2a2f35", "#191d22"], "#3a3530", () => { for (let i = 0; i < 26; i++) { B(8 + i * 5.2, 18 + (i % 3) * 5, 1.6, 112, ["#d8dde0", "#c7342c", "#2f7fbf", "#e0b23a"][i % 4]); O(9 + i * 5.2, 108, 3.4, 4.4, "#8d959b"); } B(6, 126, 138, 5, "#6a5238");
    for (let i = 0; i < 8; i++) { const x = 154 + i * 12; B(x, 34, 10, 46, ["#2f6fa8", "#e6e9ea", "#1f3f5a", "#d9682c"][i % 4]); B(x + 2, 88, 7, 38, ["#4a5a3a", "#6b6f73"][i % 2]); } B(150, 30, 100, 3, "#9aa1a6"); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) O(30 + i * 24, 146 + r * 7, 8, 5, ["#2f7fbf", "#c7342c", "#dfe3e5"][(i + r) % 3]); });
  room("studio", 1, ["#4b4541", "#332f2c"], "#8b6f52", () => { for (let i = 0; i < 5; i++) { B(14 + i * 48, 112, 36, 9, "#1f1f21"); B(16 + i * 48, 106, 32, 6, ["#7c8b86", "#b59a86"][i % 2]); B(14 + i * 48, 120, 3, 16, "#55504c"); B(47 + i * 48, 120, 3, 16, "#55504c"); } for (let i = 0; i < 3; i++) { O(48 + i * 80, 34, 14, 14, "#f0dfc0"); O(48 + i * 80, 34, 11, 11, "#4b4541"); } B(0, 78, 256, 2, "#6a625c"); });
  room("vet", 2, ["#eef2f3", "#d5dcdf"], "#a9adac", () => { B(150, 86, 100, 54, "#2c4a7c"); B(146, 82, 108, 6, "#f4f6f6"); for (let i = 0; i < 4; i++) { B(12 + i * 30, 96, 22, 8, "#4d7fb0"); B(12 + i * 30, 74, 22, 22, "#5a8cbd"); B(14 + i * 30, 104, 3, 34, "#77808a"); B(30 + i * 30, 104, 3, 34, "#77808a"); } for (let r = 0; r < 3; r++) { B(160, 26 + r * 18, 84, 3, "#b9c0c4"); for (let i = 0; i < 8; i++) B(163 + i * 10, 14 + r * 18, 7, 12, ["#6fae7a", "#e9b44c", "#5a8cbd"][(i + r) % 3]); } B(30, 22, 60, 38, "#ffffff"); O(60, 41, 10, 9, "#2c4a7c"); });
  room("bank", 3, ["#e6dfe3", "#cfc4ca"], "#8f8a8d", () => { B(0, 0, 256, 14, "#8a1f4c"); B(20, 90, 216, 48, "#8a1f4c"); B(16, 86, 224, 6, "#f3eef0"); for (let i = 0; i < 3; i++) { B(40 + i * 70, 50, 46, 30, "#2a2f35"); B(43 + i * 70, 53, 40, 24, "#9fc3d8"); } });
  // the fishing shop's picture: a wave at one end, the sun going down over the hills at the other
  { const x0 = 1024, y0 = 192, w = 1024, h = 152; pen.save(); pen.translate(x0, y0); pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); const g = pen.createLinearGradient(0, 0, w, 0); [["0", "#1d6f86"], [".22", "#5fb0bd"], [".42", "#cfd9d4"], [".62", "#f0c98a"], [".82", "#ee9a3c"], ["1", "#c8641f"]].forEach(([s, c]) => g.addColorStop(+s, c)); pen.fillStyle = g; pen.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { pen.strokeStyle = i % 2 ? "rgba(233,247,248,.75)" : "rgba(18,84,104,.6)"; pen.lineWidth = 9 - i * .6; pen.beginPath(); pen.arc(120, 150, 34 + i * 15, Math.PI * 1.02, Math.PI * 1.75); pen.stroke(); }
    pen.fillStyle = "#7a4a2b"; pen.beginPath(); pen.moveTo(560, h); for (const [x, y] of [[640, 88], [700, 104], [780, 58], [850, 92], [930, 66], [1024, 96], [1024, h]]) pen.lineTo(x, y); pen.fill(); O(902, 44, 20, 20, "#ffe7ad");
    O(486, 34, 9, 10, "#1d2328"); B(472, 26, 30, 4, "#1d2328"); B(474, 44, 26, 44, "#1d2328"); pen.strokeStyle = "#1d2328"; pen.lineWidth = 3; pen.beginPath(); pen.moveTo(498, 58); pen.quadraticCurveTo(560, 16, 640, 12); pen.stroke();
    pen.font = "900 62px Impact, 'Arial Black', sans-serif"; pen.textAlign = "center"; pen.textBaseline = "middle"; pen.lineJoin = "round"; const tw = pen.measureText("INVERLOCH FISHING AND OUTDOORS").width, s = Math.min(1.25, 970 / tw), lg = pen.createLinearGradient(-tw / 2, 0, tw / 2, 0); [["0", "#eaf6fb"], [".45", "#8fd0ea"], [".6", "#f4e3b0"], ["1", "#f3b23c"]].forEach(([q, c]) => lg.addColorStop(+q, c));
    pen.translate(w / 2, 108); pen.scale(s, 1); pen.lineWidth = 12; pen.strokeStyle = "#16232c"; pen.strokeText("INVERLOCH FISHING AND OUTDOORS", 0, 0); pen.fillStyle = lg; pen.fillText("INVERLOCH FISHING AND OUTDOORS", 0, 0); pen.restore(); tile("mural", x0, y0, w, h); }
  // the signs, in rows under those. draw(w, h) in pixels
  const arts = [], SANS = "Arial, Helvetica, sans-serif", SERIF = "Georgia, 'Times New Roman', serif";
  const words = (text, x, y, w, h, c, font = "800", face = SANS, gap = 0) => { pen.font = `${font} ${h}px ${face}`; pen.textBaseline = "middle"; pen.textAlign = "center"; pen.fillStyle = c; const L = [...text], full = gap ? L.reduce((s, ch) => s + pen.measureText(ch).width + gap * h, -gap * h) : pen.measureText(text).width, s = Math.min(1, w / full); pen.save(); pen.translate(x, y); pen.scale(s, 1);
    if (gap) { pen.textAlign = "left"; let p = -full / 2; for (const ch of L) { pen.fillText(ch, p, 0); p += pen.measureText(ch).width + gap * h; } } else pen.fillText(text, 0, 0); pen.restore(); };
  const art = (key, w, h, draw) => arts.push({ key, w, h, draw });
  const plate = (bg, ...rows) => (w, h) => { B(0, 0, w, h, bg); for (const [text, y, size, c, font, face, gap, x = .5, span = .94] of rows) words(text, w * x, h * y, w * span, h * size, c, font, face, gap); };
  const palm = (x, y, s, c) => { pen.strokeStyle = c; pen.lineCap = "round"; pen.lineWidth = s * .09; pen.beginPath(); pen.moveTo(x, y + s * .5); pen.quadraticCurveTo(x - s * .1, y, x + s * .06, y - s * .22); pen.stroke(); pen.lineWidth = s * .075; for (const a of [-2.9, -2.35, -1.75, -1.15, -.5, .05]) { pen.beginPath(); pen.moveTo(x + s * .06, y - s * .22); const dx = Math.cos(a) * s * .44, dy = Math.sin(a) * s * .3; pen.quadraticCurveTo(x + s * .06 + dx * .7, y - s * .36 + dy, x + s * .06 + dx, y - s * .16 + dy * .45); pen.stroke(); } };
  const HEAVY = "'Arial Black', Arial, Helvetica, sans-serif", sunset = (x, y, s) => { O(x + s * .1, y - s * .1, s * .36, s * .36, "#3fae9f"); for (let i = 0; i < 3; i++) B(x - s * .3, y + s * (.06 + i * .08), s * .8, s * .022, "#17181a"); palm(x - s * .04, y, s * .98, "#f5f4ef"); };
  art("bakery1", 640, 124, (w, h) => { B(0, 0, w, h, "#17181a"); words("BAKERY", w / 2, h * .55, w * .62, h * .92, "#f5f4ef", "900", HEAVY); sunset(w * .1, h * .5, h * .9); sunset(w * .9, h * .5, h * .9); });
  // (the one round the side, over the way in)
  art("bakery3", 270, 104, (w, h) => { B(0, 0, w, h, "#17181a"); words("A Slice of Paradise", w * .66, h * .25, w * .6, h * .3, "#57c3b8", "italic 700", SERIF); words("BAKERY", w * .66, h * .68, w * .62, h * .58, "#f5f4ef", "900", HEAVY); sunset(w * .17, h * .5, h * .86); });
  art("bakery4", 230, 92, (w, h) => { B(0, 0, w, h, "#c8322b"); words("A SLICE OF PARADISE", w / 2, h * .42, w * .84, h * .26, "#f6efe4", "900", HEAVY); words("pies · cakes · coffee", w / 2, h * .7, w * .6, h * .18, "#f8d9a8", "italic 700", SERIF); });
  art("bakery2", 400, 56, plate("#17181a", ["A Slice of Paradise", .54, .72, "#57c3b8", "italic 700", SERIF]));
  art("sunni", 440, 104, (w, h) => { B(0, 0, w, h, "#eceeea"); words("SUNNI RAE", w / 2 + 3, h * .4 + 3, w * .92, h * .66, "#b9a3a8"); words("SUNNI RAE", w / 2, h * .4, w * .92, h * .66, "#eebccb"); words("WOMEN'S FASHION  ·  ACCESSORIES  ·  GIFTS", w / 2, h * .86, w * .94, h * .17, "#33363a", "600"); });
  art("nest", 230, 50, plate("#4a4f57", ["THE NEST", .54, .72, "#efe7d2", "700", SERIF, .06]));
  art("surf", 300, 160, (w, h) => { B(0, 0, w, h, "#5a646e"); [["SERIOUS", .3], ["SURF STUFF", .7]].forEach(([t, y], r) => { pen.font = `900 ${h * .4}px Impact, 'Arial Black', sans-serif`; const L = [...t], W = L.map(ch => pen.measureText(ch).width + 5), full = W.reduce((a, b) => a + b, 0), s = Math.min(1, w * .9 / full); let x = w / 2 - full * s / 2; pen.textBaseline = "middle"; pen.textAlign = "center"; pen.fillStyle = "#bfe3f2"; L.forEach((ch, i) => { pen.save(); pen.translate(x + W[i] * s / 2, h * y + ((i * 7 + r * 3) % 5 - 2) * 1.6); pen.rotate(((i * 5 + r) % 5 - 2) * .035); pen.scale(s, 1); pen.fillText(ch, 0, 0); pen.restore(); x += W[i] * s; }); }); });
  art("alMare", 512, 118, (w, h) => { B(0, 0, w, h, "#23272d"); words("LICENSED", w * .16, h * .22, w * .3, h * .2, "#f4f4f0", "700"); words("Café", w * .51, h * .54, w * .4, h * .98, "#f4f4f0", "italic 700", SERIF); words("AL MARE", w * .86, h * .82, w * .26, h * .2, "#f4f4f0", "700"); });
  art("invy", 112, 112, (w, h) => { B(0, 0, w, h, "#23272d"); O(w / 2, h / 2, w * .49, h * .49, "#f4f4f0"); O(w / 2, h / 2, w * .45, h * .45, "#8fb7cf"); words("the", w / 2, h * .34, w * .4, h * .2, "#ffffff", "600"); words("INVY", w / 2, h * .58, w * .7, h * .32, "#ffffff"); });
  art("ray", 150, 150, (w, h) => { B(0, 0, w, h, "#f6d21c"); words("Ray White", w / 2, h * .84, w * .88, h * .2, "#4a4a48", "800"); });
  art("fishfascia", 560, 26, plate("#1d2f63", ["Fishing   ·   Bait   ·   Tackle   ·   Outdoor   ·   Lifestyle", .54, .74, "#e8ecf4", "600"]));
  art("fishroof", 260, 104, plate("#30353a", ["INVERLOCH FISHING", .33, .3, "#9fd6ee", "900"], ["AND OUTDOORS", .7, .3, "#e8f3f8", "900"]));
  art("gather", 400, 96, plate("#1c1f1e", ["GATHER & DEVOUR", .4, .5, "#efe6cf", "700", SERIF, .03], ["BREAKFAST  ·  LUNCH  ·  DINNER  ·  WINE BAR", .8, .19, "#c9b98f", "600"]));
  art("studio1", 700, 34, plate("#efeee9", ["YOGA", .54, .8, "#3a3d42", "700", SERIF, .3, .13, .22], ["PILATES", .54, .8, "#3a3d42", "700", SERIF, .3, .46, .3], ["REFORMER", .54, .8, "#3a3d42", "700", SERIF, .3, .82, .32]));
  art("you", 190, 34, plate("#2c2a2a", ["you project.", .5, .74, "#cfc4b8", "600", SANS, .08]));
  art("salt", 300, 118, plate("#2a2a63", ["Blue Salt", .36, .54, "#cdb27a", "italic 400", SERIF], ["JEWELLERS", .77, .27, "#d8c493", "500", SANS, .08]));
  art("zen", 220, 60, plate("#dcebe2", ["Zen Nails", .38, .56, "#3f7f63", "700", SERIF], ["DESIGN & BEAUTY", .82, .22, "#c4687c", "700"]));
  art("bankName", 440, 42, plate("#8a1f4c", ["Bendigo Bank", .54, .62, "#f6eef1", "700", SANS, 0, .24, .4], ["Community Bank Inverloch", .54, .4, "#f0d6e0", "600", SANS, 0, .76, .36]));
  art("vetName", 420, 42, plate("#eef1f5", ["INVERLOCH VETERINARY CLINIC", .54, .62, "#27325c", "800"]));
  art("chutney", 420, 42, (w, h) => { B(0, 0, w, h, "#ece9e3"); B(4, 4, w * .26, h - 8, "#f7f4ee"); words("KEBABS", w * .14, h * .54, w * .22, h * .74, "#c22a2a", "900"); words("chutney bar", w * .64, h * .5, w * .6, h * .84, "#b5352c", "400", SERIF); });
  art("chutney2", 230, 62, plate("#cf3a26", ["chutney bar", .4, .62, "#fbeee6", "400", SERIF], ["TANDOORI INDIAN", .83, .22, "#fbd9c8", "600"]));
  art("foot", 380, 42, (w, h) => { B(0, 0, w, h, "#3f86cf"); words("Inlet Foot Clinic", w * .36, h * .54, w * .6, h * .62, "#ffffff", "600"); B(w * .76, 0, w * .24, h, "#e8f0ef"); words("PODIATRY", w * .88, h * .54, w * .2, h * .4, "#2f8f93", "700"); });
  art("break", 130, 74, plate("#f2f2f4", ["the break", .42, .42, "#3c3f52", "italic 400", SERIF], ["MASSAGE", .78, .16, "#6a6d7c", "600", SANS, .1]));
  art("redcross", 380, 94, plate("#e9ecef", ["Australian Red Cross", .38, .42, "#c8202c", "800"], ["OP SHOP", .78, .24, "#3c4148", "700", SANS, .1]));
  art("coffee", 150, 44, plate("#23458c", ["coffee", .54, .62, "#f1f4fa", "italic 700", SERIF]));
  { const rows = []; let y = 354; for (const { key, w, h, draw } of arts.sort((a, b) => b.h - a.h)) { let r = rows.find(r => r.x + w + 4 <= AW && r.h >= h); if (!r) { rows.push(r = { x: 0, y, h }); y += h + 4; } if (r.y + h > AH) throw new Error("Williams Street: no room for the sign " + key);
    pen.save(); pen.translate(r.x, r.y); pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); draw(w, h); pen.restore(); tile(key, r.x, r.y, w, h); r.x += w + 4; } }
  // one of them on a wall: a, b along the bottom, left to right, then c, d back along the top. [s0, s1] of its width
  const print = (key, a, b, c, d, [s0, s1] = [0, 1]) => { const [x, y, w, h] = TILE[key], u0 = (x + w * s0) / AW, u1 = (x + w * s1) / AW, v0 = 1 - (y + h) / AH, v1 = 1 - y / AH; quad(pics, a, b, c, d, WHITE1); pics.U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); };

  // ---- the tools for one front. Everything faces the street unless it says otherwise
  const BW = 1.92, BH = 1.376;
  function on(key, base, ends = FRONTS[key]) {
    const q = line(ends), X = (u, o, h) => { const [x, z] = q.at(u, o); return [x, base + h, z]; }, N = q.n, K = { ...q, X, base };
    const face = K.face = (u0, u1, h0, h1, o, t, k = solid) => quad(k, X(u0, o, h0), X(u1, o, h0), X(u1, o, h1), X(u0, o, h1), typeof t === "number" ? rgb(t) : t);
    K.box = (u0, u1, o0, o1, h0, h1, hex, k = solid) => { const t = rgb(hex), s = rgb(hex, .9), d = rgb(hex, .62); face(u0, u1, h0, h1, o1, t, k); quad(k, X(u1, o0, h0), X(u0, o0, h0), X(u0, o0, h1), X(u1, o0, h1), s); quad(k, X(u0, o0, h0), X(u0, o1, h0), X(u0, o1, h1), X(u0, o0, h1), s); quad(k, X(u1, o1, h0), X(u1, o0, h0), X(u1, o0, h1), X(u1, o1, h1), s); quad(k, X(u0, o1, h1), X(u1, o1, h1), X(u1, o0, h1), X(u0, o0, h1), t); quad(k, X(u0, o0, h0), X(u1, o0, h0), X(u1, o1, h0), X(u0, o1, h0), d); };
    // a ceiling, from [o0, h0] out to [o1, h1]: lit as a wall facing the street is, or the light off the grass turns it green
    K.under = (u0, u1, o0, h0, o1, h1, hex) => { const t = rgb(hex), n = [N[0] * .98, .2, N[1] * .98]; for (const p of [X(u0, o0, h0), X(u1, o0, h0), X(u1, o1, h1), X(u0, o0, h0), X(u1, o1, h1), X(u0, o1, h1)]) { under.P.push(...p); under.C.push(...t); under.N.push(...n); } };
    // sheeting along the front, its line in section from the wall out to the gutter: [[o, h], ...], in ribs `step` wide. A flat underside is up to the caller
    K.sheeting = (u0, u1, S, hex, step = .38, low = true, hexLow = 0xb9b7ae) => { const n = Math.max(1, Math.round((u1 - u0) / step)); for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, t = rgb(hex, i % 2 ? 1 : 1.12); for (let j = 1; j < S.length; j++) quad(solid, X(a, ...S[j]), X(b, ...S[j]), X(b, ...S[j - 1]), X(a, ...S[j - 1]), t); }
      if (low) for (let j = 1; j < S.length; j++) K.under(u0, u1, S[j - 1][0], S[j - 1][1] - .05, S[j][0], S[j][1] - .05, hexLow);
      for (let j = 1; j < S.length; j++) { const e = rgb(hex, .8), p = S[j - 1], r = S[j]; quad(solid, X(u0, p[0], p[1] - .05), X(u0, r[0], r[1] - .05), X(u0, ...r), X(u0, ...p), e); quad(solid, X(u1, r[0], r[1] - .05), X(u1, p[0], p[1] - .05), X(u1, ...p), X(u1, ...r), e); } };
    // a flat shape on the front (its corners anticlockwise from the bottom left), `thick` back from o
    K.shape = (R, o, hex, thick = 0, rim = hex) => { const tris = THREE.ShapeUtils.triangulateShape(R.map(p => new THREE.Vector2(...p)), []); for (const [a, b, c] of tris) { tri(solid, X(R[a][0], o, R[a][1]), X(R[b][0], o, R[b][1]), X(R[c][0], o, R[c][1]), rgb(hex)); if (thick) tri(solid, X(R[a][0], o - thick, R[a][1]), X(R[c][0], o - thick, R[c][1]), X(R[b][0], o - thick, R[b][1]), rgb(hex, .8)); }
      if (thick) R.forEach((p, i) => { const s = R[(i + 1) % R.length]; quad(solid, X(p[0], o, p[1]), X(p[0], o - thick, p[1]), X(s[0], o - thick, s[1]), X(s[0], o, s[1]), rgb(rim, .92)); }); };
    K.sign = (key, u0, u1, h0, h1, o, part) => print(key, X(u0, o, h0), X(u1, o, h0), X(u1, o, h1), X(u0, o, h1), part);
    // brickwork
    K.bricks = (u0, u1, h0, h1, o, hex) => { face(u0, u1, h0, h1, o, rgb(hex), brick); brick.U.push(u0 / BW, h0 / BH, u1 / BW, h0 / BH, u1 / BW, h1 / BH, u0 / BW, h0 / BH, u1 / BW, h1 / BH, u0 / BW, h1 / BH); };
    // boards: standing up (`wide` each, in a few tones), or weatherboards with a shadow under each
    K.boards = (u0, u1, h0, h1, o, tones, wide = .15) => { const n = Math.max(1, Math.round((u1 - u0) / wide)); for (let i = 0; i < n; i++) face(u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, h0, h1, o, rgb(tones[(i * 7 + (i >> 2)) % tones.length])); };
    K.weather = (u0, u1, h0, h1, o, hex, gap = .2) => { face(u0, u1, h0, h1, o, hex); for (let h = h0 + gap; h < h1 - .03; h += gap) face(u0, u1, h - .022, h, o + .012, rgb(hex, .62)); };
    // a window: its frame, then n panes across (rail: the heights of bars across it), with a picture behind the glass or just dark glass
    K.window = (u0, u1, h0, h1, o, { n = 1, rail = [], pic, frame = 0x24282b, edge = .055, tone = 0x26343c } = {}) => { K.box(u0, u1, o - .06, o, h0, h1, frame); const H = [h0, ...rail, h1], w = (u1 - u0) / n;
      for (let i = 0; i < n; i++) for (let j = 1; j < H.length; j++) { const a = u0 + w * i + edge, b = u0 + w * (i + 1) - edge, c = H[j - 1] + edge, d = H[j] - edge; if (pic && j === 1) K.sign(pic, a, b, c, d, o + .012, [i / n, (i + 1) / n]); else face(a, b, c, d, o + .012, rgb(tone, 1 + ((i + j) % 3) * .14), shine); } };
    K.door = (u0, u1, h1, o, { frame = 0x24282b, pic = "door0", pair = false, h0 = .02 } = {}) => { K.box(u0, u1, o - .06, o, h0, h1, frame); const n = pair ? 2 : 1, w = (u1 - u0) / n; for (let i = 0; i < n; i++) { const a = u0 + w * i + .06, b = u0 + w * (i + 1) - .06; if (pic) K.sign(pic, a, b, h0 + .06, h1 - .06, o + .012); else face(a, b, h0 + .06, h1 - .06, o + .012, 0x2b3a42, shine); } for (let i = 0; i < n; i++) { const x = pair ? (i ? u0 + w + .1 : u0 + w - .14) : u1 - .16; K.box(x, x + .04, o + .014, o + .05, .85, 1.35, 0xc9cdd0); } };
    K.post = (u, o, h0, h1, r, hex, solidOne = true) => { K.box(u - r, u + r, o - r, o + r, h0, h1, hex); if (solidOne) grid?.post(...q.at(u, o), r + .03, (a, b) => [a, b]); };
    // a rail between two points, [u, o, h], square in section
    K.bar = (a, b, r, hex) => { const p = X(...a), s = X(...b), d = [s[0] - p[0], s[1] - p[1], s[2] - p[2]], l = Math.hypot(...d) || 1, up = Math.abs(d[1]) > l * .9 ? [1, 0, 0] : [0, 1, 0], x = (e, f) => [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], unit = e => { const k = Math.hypot(...e); return e.map(v => v / k * r); }, c = unit(x(d, up)), e = unit(x(d, c)), O4 = [[1, 1], [-1, 1], [-1, -1], [1, -1]], P = (w, i) => [0, 1, 2].map(k => w[k] + c[k] * O4[i][0] + e[k] * O4[i][1]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(solid, P(p, j), P(p, i), P(s, i), P(s, j), rgb(hex, i % 2 ? .86 : 1)); } };
    // concrete that follows the ground, `lift` over it
    K.pave = (u0, u1, o0, o1, lift, hex, step = 1.5) => { const nu = Math.max(1, Math.round((u1 - u0) / step)), no = Math.max(1, Math.round((o1 - o0) / step)), P = (u, o) => { const [x, z] = q.at(u, o); return [x, ground(x, z) + (typeof lift === "function" ? lift(u, o) : lift), z]; }; for (let i = 0; i < nu; i++) for (let j = 0; j < no; j++) { const a = u0 + (u1 - u0) * i / nu, b = u0 + (u1 - u0) * (i + 1) / nu, c = o0 + (o1 - o0) * j / no, d = o0 + (o1 - o0) * (j + 1) / no; quad(solid, P(a, d), P(b, d), P(b, c), P(a, c), rgb(hex, (i + j) % 2 ? 1 : .965)); } };
    K.gh = (u, o) => { const [x, z] = q.at(u, o); return ground(x, z) - base; };
    return K;
  }
  const floorAt = (key, u, o = 1, up = .16) => { const [x, z] = lineOf(key).at(u, o); return ground(x, z) + up; };
  // walls round a ring of [x, z] (clockwise on the map), and its roof
  const body = (R, lo, hi, hex, roof, skip = []) => { R.forEach((p, i) => { if (skip.includes(i)) return; const s = R[(i + 1) % R.length], t = rgb(hex, i % 2 ? 1 : .94); quad(solid, [p[0], lo, p[1]], [s[0], lo, s[1]], [s[0], hi, s[1]], [p[0], hi, p[1]], t); }); if (roof != null) for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(R.map(p => new THREE.Vector2(p[0], p[1])), [])) { const A = R[a], B2 = R[b], C = R[c], up = (B2[1] - A[1]) * (C[0] - A[0]) - (B2[0] - A[0]) * (C[1] - A[1]) > 0; const P = (up ? [A, B2, C] : [A, C, B2]).map(p => [p[0], hi, p[1]]); tri(solid, ...P, rgb(roof)); } };
  const wall = R => { let a = 0; R.forEach((p, i) => { const s = R[(i + 1) % R.length]; a += p[0] * s[1] - s[0] * p[1]; }); return a < 0 ? R : [...R].reverse(); };  // (so its walls face out)
  const at2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // a table and two chairs, at [u, o] on a front
  const table = (K, u, o, h, top, chair) => { K.box(u - .36, u + .36, o - .36, o + .36, h + .71, h + .75, top); K.box(u - .03, u + .03, o - .03, o + .03, h, h + .71, 0x3a3d40); K.box(u - .2, u + .2, o - .2, o + .2, h, h + .03, 0x3a3d40); for (const s of [-1, 1]) { const c = u + s * .68; K.box(c - .2, c + .2, o - .2, o + .2, h + .43, h + .47, chair); K.box(c + s * .17, c + s * .21, o - .2, o + .2, h + .47, h + .86, chair); for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) K.box(c + a - .015, c + a + .015, o + b - .015, o + b + .015, h, h + .43, 0x8d9396); } grid?.post(...K.at(u, o), .75, (a, b) => [a, b]); };
  const aframe = (K, u, o, h, hex) => { for (const s of [-1, 1]) quad(solid, ...(s > 0 ? [K.X(u - .3, o + .24, h), K.X(u + .3, o + .24, h), K.X(u + .3, o + .02, h + .95), K.X(u - .3, o + .02, h + .95)] : [K.X(u + .3, o - .24, h), K.X(u - .3, o - .24, h), K.X(u - .3, o - .02, h + .95), K.X(u + .3, o - .02, h + .95)]), rgb(hex)); K.face(u - .22, u + .22, h + .2, h + .2, o, hex); grid?.post(...K.at(u, o), .3, (a, b) => [a, b]); };

  // what you stand on out there: the paving, not the ground under it
  const walk = (x, z) => { let g = ground(x, z); for (const p of T.pads || []) if (p.surfaceAt) g = Math.max(g, p.surfaceAt(x, z, g)); return g; };
  // a timber table with a bench each side, along the front; an umbrella, folded or open
  const picnic = (K, u, o, h, hex = 0x8a6a4c) => { for (let i = 0; i < 4; i++) K.box(u - .9, u + .9, o - .37 + i * .19, o - .2 + i * .19, h + .7, h + .75, i % 2 ? hex : 0x7d5f43); for (const s of [-.66, .66]) { K.box(u - .9, u + .9, o + s - .13, o + s + .13, h + .42, h + .47, hex); for (const e of [-.62, .62]) K.box(u + e - .04, u + e + .04, o + s - .04, o + s + .04, h, h + .42, 0x5d4632); } for (const e of [-.62, .62]) K.box(u + e - .04, u + e + .04, o - .3, o + .3, h + .02, h + .7, 0x5d4632); grid?.polygon([[u - .9, o + .8], [u + .9, o + .8], [u + .9, o - .8], [u - .9, o - .8]].map(p => K.at(...p))); };
  const folded = (K, u, o, h) => { K.box(u - .02, u + .02, o - .02, o + .02, h, h + 2.5, 0x2a2a2a); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283, p = (t, r, y) => K.X(u + Math.cos(t) * r, o + Math.sin(t) * r, h + y); quad(solid, p(b, .07, 2.5), p(a, .07, 2.5), p(a, .2, 1.15), p(b, .2, 1.15), rgb(i % 3 ? 0x1c1c1e : 0xc9a24a)); } };
  const opened = (K, u, o, h, r, hex) => { K.box(u - .025, u + .025, o - .025, o + .025, h, h + 2.3, 0x3a3a3c); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, p = (t, q, y) => K.X(u + Math.cos(t) * q, o + Math.sin(t) * q, h + y), c = K.X(u, o, h + 2.55); tri(solid, p(b, r, 2.12), p(a, r, 2.12), c, rgb(hex, i % 2 ? 1 : 1.2)); tri(solid, p(a, r, 2.12), p(b, r, 2.12), K.X(u, o, h + 2.5), rgb(hex, .7)); quad(solid, p(b, r, 1.95), p(a, r, 1.95), p(a, r, 2.12), p(b, r, 2.12), rgb(hex, .9)); } };

  // (14 cm proud of the model's own wall, which has shelves of its own drawn on it)
  // ==== 3 Williams Street: A Slice of Paradise Bakery. Red brick under a black iron verandah that curls down at the front, and a black board on top with an arch in it.
  // You go in across the corner: glass and doors on the slant between two brick piers, under the square corner of the roof (town.json has that corner cut off the walls)
  { const [B0, B1] = BAKERY, q0 = lineOf("bakery"), K = on("bakery", floorAt("bakery", 15), [q0.at(0, .14), q0.at(q0.L, .14)]), RED = 0x9f5344, BLACK = 0x1d1e21, e0 = B0 + ENTRY[0], h1 = (u, o) => { const [x, z] = K.at(u, o); return walk(x, z) - K.base; };
    const SIDE = [[-54.1, -371.141], [-64.5, -371.97]], S = on("bakery", K.base, SIDE), s0 = 1.86, SOF = 2.98, TOP = 5.25;  // (s: metres back along the side wall from the corner; SOF: the ceiling over the way in)
    K.bricks(B0, e0, -1.2, 4.2, .075, RED); K.box(B0 - .02, B0 + .28, 0, .16, -1.2, 4.2, 0x84382d);
    // the side, on the yard: brick, the red board, two small windows, and the black ribbed edge of the roof along the top
    S.bricks(s0, 10.3, -1.2, 4.2, .02, RED); S.sign("bakery4", 2.75, 5.95, 1.0, 2.6, .05); S.box(2.7, 6.0, .02, .045, .95, 2.65, 0x8f2620); S.window(6.3, 7.2, 1.7, 2.35, .06, { n: 2 }); S.door(8.2, 9.1, 2.1, .06, { pic: null, frame: 0x2a2c2e });
    for (let u = 3.3; u < 10.29; u += .35) S.face(u, Math.min(10.3, u + .35), 4.2, 4.86, .03, rgb(BLACK, Math.round(u / .35) % 2 ? 1 : 1.35)); S.box(3.3, 10.3, -.1, .06, 4.86, 4.93, 0x2c2d30);
    // the way in. A to C: along the glass from the front pier to the back one
    const A = K.at(e0, -.02), C = S.at(s0, -.34), E = on("bakery", K.base, [A, C]), Q = E.L, corner = K.at(B1 + .1, .075);
    { const pier = [K.at(e0, .075), K.at(e0, -.32)], back = [S.at(s0, .02), S.at(s0, -.34)]; for (const [a, b] of [[pier[0], pier[1]], [back[1], back[0]]]) { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), W = on("bakery", K.base, [a, b]); W.bricks(0, w, -1.2, SOF, 0, RED); } }  // (their returns)
    E.box(0, Q, -.02, .1, -1.2, .02, 0xb8b2a5); E.face(0, Q, .02, SOF, .03, 0x131416); const mid = Math.min(1.7, Q * .62);
    E.door(.1, mid, 2.25, .12, { pair: true, pic: "door1" }); E.window(.1, mid, 2.25, 2.9, .12, { n: 2 }); E.window(mid, Q - .1, .12, 2.9, .12, { n: 1, rail: [2.25], pic: "bakery" });
    E.box(Q - .72, Q - .2, .135, .15, .35, 1.95, 0xb8342e); E.face(Q - .64, Q - .28, 1.4, 1.75, .155, 0xf1e9dc);  // (the red drinks poster on the glass)
    { const a = K.at(e0, .075), b = corner, c = S.at(s0, .02), d = S.at(s0, -.34), y = K.base + SOF, n = [K.n[0] * .98, .2, K.n[1] * .98], t = rgb(0xcfc4ae); for (const p of [a, b, c, a, c, d, a, d, A]) { under.P.push(p[0], y, p[1]); under.C.push(...t); under.N.push(...n); }
      const cap = THREE.ShapeUtils.triangulateShape([a, b, c, d].map(p => new THREE.Vector2(...p)), []); for (const T3 of cap) { const [p, q, r] = T3.map(i => [a, b, c, d][i]), up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0; tri(solid, ...(up ? [p, q, r] : [p, r, q]).map(v => [v[0], K.base + 4.9, v[1]]), rgb(0x8f9596)); } }
    { const wrap = [K.at(e0, .075), corner, S.at(s0, .02)], y0 = K.base + SOF, y1 = K.base + 4.9; for (let i = 1; i < 3; i++) { const [p, q] = [wrap[i - 1], wrap[i]]; quad(solid, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], rgb(0x232427, i > 1 ? .9 : 1)); } }  // (the band over it, round the corner)
    { const [mx, mz] = E.at(Q * .36, .75), g = walk(mx, mz) - K.base + .02; E.box(.15, 1.6, .3, 1.2, g - .05, g + .012, 0x5b2f2c); }  // (the mat)
    // the window on the street
    K.window(B0 + .42, B0 + 2.68, .62, 2.78, .14, { n: 2, rail: [2.3], pic: "bakery" }); K.box(B0 + .34, B0 + 2.76, .07, .2, .53, .62, 0x2a2c2e);
    // the verandah
    const V = [[.1, 3.95], [1.55, 3.86], [2.2, 3.7], [2.62, 3.44], [2.84, 3.12]]; K.sheeting(B0 - .02, B1 + .12, V, 0x3a3b3e, .3, true, 0x8b867c); K.box(B0 - .04, B1 + .14, 2.8, 2.92, 3.02, 3.14, 0x131416);
    for (const u of [B0 + .15, B0 + 3.2, B1 - .1]) K.post(u, 2.66, -1.0, 3.2, .055, 0x1a1b1d);
    // the board, with the arch
    { const a = B0 + .3, b = B1 + .1, c = (a + b) / 2, r = 2.0, R = [[a, 4.0], [b, 4.0], [b, TOP], [c + r, TOP]]; for (let i = 1; i < 12; i++) { const t = i / 12 * Math.PI; R.push([c + r * Math.cos(t), TOP + .68 * Math.sin(t)]); } R.push([c - r, TOP], [a, TOP]); K.shape(R, .3, 0x17181a, .3, 0x2c2d30); K.sign("bakery1", a + .1, b - .1, 4.09, 5.24, .315); K.sign("bakery2", c - 1.5, c + 1.5, 5.24, 5.68, .315); for (const u of [c - 2.4, c, c + 2.4]) K.bar([u, .3, u === c ? 5.93 : 5.23], [u, .85, u === c ? 6.13 : 5.48], .02, 0x3a3c3e); }
    // and the one round the side
    S.box(-.02, 3.3, -.24, .14, 4.0, TOP, 0x17181a); S.sign("bakery3", .12, 3.14, 4.05, TOP - .05, .155);
    K.box(B0 - .02, B0 + .32, -.1, .14, 4.15, 5.25, BLACK);
    // out the front, from the posts to the kerb: two timber tables, umbrellas folded up between them, and the blue screens along the road and round the end
    { const o = 5.25; let last = B0 + .15; for (const u of [B0 + 2.35, B0 + 4.55, B1 + .3]) { const h = Math.max(h1(last, o), h1(u, o)); K.box(last + .05, u - .05, o - .02, o + .02, h + .1, h + .9, 0x23458c); K.sign("coffee", u - .95, u - .2, h + .18, h + .4, o + .03); for (const p of [last, u]) K.box(p - .035, p + .035, o - .035, o + .035, h - .4, h + 1.0, 0x17181a); grid?.polygon(plan("bakery", last, u, o - .05, o + .05)); last = u; } const h = h1(last, 4.3); K.box(last - .02, last + .02, 3.45, o - .05, h + .1, h + .9, 0x23458c); K.box(last - .035, last + .035, 3.38, 3.45, h - .3, h + 1.0, 0x17181a); grid?.polygon(plan("bakery", last - .05, last + .05, 3.4, o)); }
    for (const u of [12.25, 15.25]) picnic(K, u, 4.0, h1(u, 4)); for (const u of [B0 + .75, B0 + 3.2, B1 - .55]) folded(K, u, 3.15, h1(u, 3.15));
    // the yard beside it: open concrete from the road with a table along the wall, then a black iron fence with a pair of gates, and behind that the bins, more tables and a paling fence
    { const [Y0, Y1] = YARD, lift = () => .165, g = (u, o) => K.gh(u, o) + .165; K.pave(Y0 - .95, Y1 + .5, -10, -.02, lift, 0xaaa398); K.pave(e0 + .5, Y0 - .95, -1.6, -.02, lift, 0xaaa398, .8);
      const f0 = Y0 + .55, f1 = Y1 + .02, o = -BACK, run = [[f0, f0 + 1.35, true], [f0 + 1.4, f0 + 2.75, true], [f0 + 2.8, f1, false]];
      for (const [a, b, gate] of run) { const h = Math.max(g(a, o), g(b, o)), n = Math.round((b - a) / .13), hi = gate ? 1.72 : 1.55; for (const y of [.16, hi - .12]) K.bar([a, o, h + y], [b, o, h + y], .024, 0x17181a); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, post = i === 0 || i === n, r = post ? .035 : .011; K.box(u - r, u + r, o - r, o + r, h - (post ? .4 : -.1), h + (post ? hi + .06 : hi), 0x17181a); } }
      grid?.polygon(plan("bakery", f0, f1, o - .06, o + .06));
      K.box(f0 + 1.42, f0 + 2.73, o - .1, o - .06, g(f0 + 2, o) + .2, g(f0 + 2, o) + 1.5, 0x26282a);  // (dark shade cloth on one gate)
      { const u = 3.55, [x, z] = S.at(u, 1.15); picnic(S, u, 1.15, walk(x, z) - K.base); const [a, b] = S.at(u + 1.15, 1.05); folded(S, u + 1.15, 1.05, walk(a, b) - K.base); }
      picnic(K, 18.95, -8.3, g(18.95, -8.3)); opened(K, 18.95, -8.0, g(18.95, -8), 1.5, 0x222326);
      for (const [u, lid] of [[19.6, 0x6b2430], [20.3, 0x2f7a3a], [21.0, 0x6b2430]]) { const w = -5.6, h = g(u, w); K.box(u - .29, u + .29, w - .33, w + .33, h, h + .95, 0x2c3330); K.box(u - .32, u + .32, w - .37, w + .37, h + .95, h + 1.03, lid); } grid?.polygon([[19.3, -5.25], [21.3, -5.25], [21.3, -5.95], [19.3, -5.95]].map(p => K.at(...p)));
      { const h = K.gh(19.7, -10), n = 38; for (let i = 0; i < n; i++) { const a = Y0 - .1 + (Y1 + .3 - Y0) * i / n, b = Y0 - .1 + (Y1 + .3 - Y0) * (i + 1) / n - .01; K.face(a, b, h - .4, h + 1.85, -10, rgb([0x8d8577, 0x978f80, 0x837b6e][i * 7 % 3])); } grid?.polygon(plan("bakery", Y0, Y1, -10.1, -9.95)); } } }

  // ==== 1A: The Nest. Two storeys: timber-look below and in two hoods with round ends up top, white sheeting between, a deep white awning across
  { const K = on("nest", floorAt("nest", 9)), L = K.L, D = DEPTH.nest, PALE = 0xe7e9e5, WOOD = [0x8c4f33, 0x9a5a3b, 0x80462d, 0xa36242, 0x8a4c31], DARK = 0x1f2326, H = 7.0;
    { const over = ground(-83.9, -387) + 3.1; body(wall(BODIES.nest), K.base - 2, over, 0xdcdeda); const R = wall(NEST_TOP); body(R, over, K.base + H - .2, 0xdcdeda, 0xb7bcbd, globalThis.anOwnInlet ? [R.findIndex((p, i) => p[0] < -80 && R[(i + 1) % 4][0] < -80)] : []); }
    K.boards(0, L, -1.2, 3.35, .03, WOOD, .16);
    // the shops: Sunni Rae's from the left, the way up to the offices, then the corner shop with its splayed glass
    K.window(.5, 3.1, .12, 2.95, .1, { n: 2, rail: [2.3], pic: "clothes", frame: DARK }); K.window(4.3, 6.7, .02, 2.95, .1, { n: 2, rail: [2.3], frame: DARK, pic: "clothes" }); K.box(5.46, 5.5, .11, .15, .9, 1.4, 0xc9cdd0);
    K.door(8.1, 9.7, 2.35, .1, { pair: true, pic: null, frame: DARK }); K.window(8.1, 9.7, 2.35, 2.95, .1, { frame: DARK });
    K.window(10.9, L - .35, .12, 2.95, .1, { n: 3, rail: [2.3], frame: DARK, tone: 0x33424a });
    for (const u of [4.0, 7.4, 10.4]) K.box(u - .06, u + .06, .03, .1, 2.0, 2.3, 0x2b2e30);
    K.box(0, L, 0, .5, -1.2, -.02, 0xb8b2a5);
    // the awning
    K.box(-.12, L + .12, 0, 2.7, 3.35, 4.42, PALE); K.under(-.1, L + .1, .02, 3.34, 2.68, 3.34, 0xdfe0dc); for (let u = 1.2; u < L; u += 2.55) K.under(u - .09, u + .09, 1.4, 3.33, 1.58, 3.33, 0xfff6df); for (const u of [3.8, 9.3, 12.2]) K.face(u, u + .015, 3.35, 4.42, 2.705, 0xc6c9c5);
    K.sign("sunni", 4.15, 9.0, 3.42, 4.36, 2.72);
    // upstairs: white sheeting with its ribs, dark windows under each hood
    for (let u = 0; u < L - .01; u += .42) { const b = Math.min(L, u + .42); K.face(u, b, 4.42, H - .1, .03, 0xe9ebe6); K.box(u, u + .035, .03, .075, 4.42, H - .1, 0xd8dbd6); }
    K.box(-.04, L + .04, -.2, .12, H - .1, H + .06, 0x33383c);
    for (const [a, b] of [[.4, 4.9], [L - 4.9, L - .4]]) K.window(a, b, 4.6, 5.72, .12, { n: 3, frame: DARK });
    K.box(L / 2 - 1.45, L / 2 + 1.45, .03, .16, 4.86, 5.48, 0x3f444b); K.sign("nest", L / 2 - 1.38, L / 2 + 1.38, 4.91, 5.43, .175);
    { const disc = (r, o, hex) => { const R = []; for (let i = 0; i < 24; i++) R.push([L / 2 + r * Math.cos(i / 24 * 6.2832), 6.2 + r * Math.sin(i / 24 * 6.2832)]); K.shape(R, o, hex); }; disc(.56, .1, 0x26292c); disc(.5, .115, 0xf0f1ee); disc(.34, .13, 0x26292c); disc(.18, .145, 0xf0f1ee); }
    // a hood: straight along, then round at its inner end. `s`: 1 for the left one
    const hood = (e0, e1, s) => { const O1 = 1.45, r = O1 - .1, c = s > 0 ? e1 - r : e0 + r, h0 = 5.95, h1 = 7.45, path = s > 0 ? [[e0, .06], [e0, O1], [c, O1]] : [[c, O1], [e1, O1], [e1, .06]], arc = []; for (let i = 1; i <= 10; i++) { const t = i / 10 * Math.PI / 2; arc.push([c + s * r * Math.sin(t), O1 - r + r * Math.cos(t)]); } const pts = s > 0 ? [...path, ...arc, [e1, .06]] : [[e0, .06], ...arc.reverse(), ...path];
      const go = []; pts.forEach((p, i) => { if (!i) return; const a = pts[i - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]), n = Math.max(1, Math.round(l / .17)); for (let k = 0; k < n; k++) go.push([[a[0] + (p[0] - a[0]) * k / n, a[1] + (p[1] - a[1]) * k / n], [a[0] + (p[0] - a[0]) * (k + 1) / n, a[1] + (p[1] - a[1]) * (k + 1) / n]]); });
      go.forEach(([a, b], i) => { quad(solid, K.X(...a, h0), K.X(...b, h0), K.X(...b, h1), K.X(...a, h1), rgb(WOOD[(i * 7 + (i >> 2)) % 5])); quad(solid, K.X(...a, h1), K.X(...b, h1), K.X(...b, h1 + .06), K.X(...a, h1 + .06), rgb(0x2b2e31)); });
      for (let i = 1; i + 1 < pts.length; i++) { const [a, b, d] = [pts[0], pts[i], pts[i + 1]], n = [K.n[0] * .98, .2, K.n[1] * .98], t = rgb(0xe3e4e0); tri(solid, K.X(...a, h1 + .06), K.X(...b, h1 + .06), K.X(...d, h1 + .06), rgb(0x8f9596)); for (const p of [a, d, b]) { under.P.push(...K.X(...p, h0)); under.C.push(...t); under.N.push(...n); } } };
    hood(-.08, 5.6, 1); hood(L - 5.6, L + .08, -1);
    K.pave(-.4, L + .4, .02, 1.0, .135, 0xbdb6a8); grid?.polygon(BODIES.nest); }

  // ==== 1: Serious Surf Stuff. Charcoal panels, an orange wall at one end, a roof that climbs to the north over timber lining, the sign up on its frame
  { const K = on("surf", floorAt("surf", 7.7, 1, .3)), L = K.L, CHAR = 0x4d545d, ORANGE = 0xd9682c, top = u => 3.45 + .118 * u, D = DEPTH.surf, lo = K.base - 2, R = wall(BODIES.surf), hi = K.base + 3.3;
    body(R, lo, hi, CHAR, 0xc4c7c5, []);
    // the front, up to the slope of the roof, with a 7 m deep room behind it
    const P = (u, o, h) => K.X(u, o, h); quad(solid, P(0, .02, -2), P(L, .02, -2), P(L, .02, top(L)), P(0, .02, top(0)), rgb(CHAR)); quad(solid, P(L, .02, 3), P(L, -7, 3), P(L, -7, top(L)), P(L, .02, top(L)), rgb(CHAR, .9)); quad(solid, P(0, -7, 3), P(0, .02, 3), P(0, .02, top(0)), P(0, -7, top(0)), rgb(CHAR, .9)); quad(solid, P(L, -7, 3), P(0, -7, 3), P(0, -7, top(0)), P(L, -7, top(L)), rgb(CHAR, .8));
    for (const u of [.75, 6.35, 9.45]) K.face(u, u + .02, 0, top(u) - .05, .032, 0x3a4048);
    K.box(-.02, .36, 0, .1, -1.6, top(0) - .03, ORANGE);
    const lean = (a, b, h0, n, pic) => { const w = (b - a) / n; for (let i = 0; i < n; i++) { const c = a + w * i, d = c + w, y0 = top(c) - .72, y1 = top(d) - .72; quad(solid, P(c, .06, h0), P(d, .06, h0), P(d, .06, y1), P(c, .06, y0), rgb(0xd7dadb)); print(pic, P(c + .05, .075, h0 + .05), P(d - .05, .075, h0 + .05), P(d - .05, .075, y1 - .06), P(c + .05, .075, y0 - .06), [i / n, (i + 1) / n]); } };
    lean(.95, 6.05, .5, 4, "clothes"); lean(9.65, L - .35, .5, 2, "gifts");
    K.face(6.45, 9.35, -.4, top(6.45) - .5, .045, 0x15181b); K.window(6.75, 9.05, .02, 2.55, .11, { n: 4, rail: [2.1], frame: 0xb9bec1, tone: 0x1d272d }); K.box(6.35, 9.45, .02, .9, -.7, -.02, 0x8f9296);
    // the roof, out 1.75 m over the front
    { const a = -.75, b = L + .45, o = 3.5, back = -7.2, t = .42, Q = (u, q, d = 0) => P(u, q, top(u) + d); const n = 22; for (let i = 0; i < n; i++) { const c = a + (b - a) * i / n, d = a + (b - a) * (i + 1) / n; quad(solid, Q(c, o, t), Q(d, o, t), Q(d, back, t), Q(c, back, t), rgb(0xc9cccc, i % 2 ? 1 : .95)); } quad(solid, Q(a, o), Q(b, o), Q(b, o, t), Q(a, o, t), rgb(0x6d757d)); for (let i = 1; i < 9; i++) { const u = a + (b - a) * i / 9; quad(solid, Q(u - .01, o + .01), Q(u + .01, o + .01), Q(u + .01, o + .01, t), Q(u - .01, o + .01, t), rgb(0x4f565d)); }
      quad(solid, Q(b, o), Q(b, back), Q(b, back, t), Q(b, o, t), rgb(0x6d757d, .9)); quad(solid, Q(a, back), Q(a, 0), Q(a, 0, t), Q(a, back, t), rgb(0x6d757d, .9)); quad(solid, Q(a, 0), Q(a, o), Q(a, o, t), Q(a, 0, t), rgb(ORANGE)); quad(solid, Q(b, back), Q(a, back), Q(a, back, t), Q(b, back, t), rgb(0x6d757d, .8));
      const N = [K.n[0] * .98, .2, K.n[1] * .98]; for (let i = 0; i < 12; i++) { const c = a + (b - a) * i / 12, d = a + (b - a) * (i + 1) / 12, w = rgb([0xa8663a, 0x9c5c33, 0xb06d40][i % 3]); for (const p of [Q(c, .03), Q(d, .03), Q(d, o), Q(c, .03), Q(d, o), Q(c, o)]) { under.P.push(...p); under.C.push(...w); under.N.push(...N); } } }
    // the sign, two boards in a shallow V on a steel frame
    { const c = 7.4, h0 = top(c) + .75; for (const s of [-1, 1]) { K.box(c + s * 1.95 - .05, c + s * 1.95 + .05, -1.5, -1.4, h0 - .3, h0 + 3.25, 0x7d868e); } K.box(c - .05, c + .05, .15, .25, h0 - .3, h0 + 3.0, 0x7d868e); const y0 = h0 + 1.0, y1 = h0 + 3.0, A = [c - 1.95, -1.4], Bm = [c, .27], C = [c + 1.95, -1.4]; for (const [p, q] of [[A, Bm], [Bm, C]]) { print("surf", K.X(...p, y0), K.X(...q, y0), K.X(...q, y1), K.X(...p, y1)); const b = v => [v[0], v[1] - .04]; quad(solid, K.X(...b(q), y0), K.X(...b(p), y0), K.X(...b(p), y1), K.X(...b(q), y1), rgb(0x3f464d)); quad(solid, K.X(...p, y0 - .55), K.X(...q, y0 - .55), K.X(...q, y0 - .06), K.X(...p, y0 - .06), rgb(0xa9aeb0)); } }
    // (the long south wall, on the lane beside The Nest, has its mural in inverloch-lane.mjs)
    K.pave(-.3, L + .3, .02, 1.6, .145, 0xbdb6a8); grid?.polygon(BODIES.surf); }

  // ==== 9: the Invy Cafe, Al Mare. It stands right on the footpath: brick and red timber under a deep black board that gets deeper to the north
  { const K = on("cafe", floorAt("cafe", 7.5, 1, .17)), L = K.L, RED = 0xc05f49, WOOD = [0x7a3b28, 0x8a4630, 0x6d3323, 0x95503a, 0x753725], BLACK = 0x23272d;
    body(wall(BODIES.childcare), K.base - 2.5, K.base + 3.9, 0xcfc6b4, 0x6e7274); body(wall(BODIES.cafe), K.base - 2, K.base + 3.4, 0xb9afa0, 0xc4c7c5);
    K.bricks(0, L, -1.4, 3.1, .03, RED); K.boards(4.0, L - .05, 2.3, 3.2, .06, WOOD, .13); K.boards(5.6, 6.35, .9, 2.3, .06, WOOD, .13);
    // the open bar, its counter and lights; the menu window; the door; the folding windows
    K.box(.45, 3.75, .02, .09, .95, 2.45, 0x1a1c1e); K.sign("cafe", .55, 3.65, 1.02, 2.38, .105, [0, .02]); K.face(.55, 3.65, 1.02, 2.38, .1, 0x3a2620); K.sign("bakery", .6, 3.6, 1.05, 2.0, .11, [.05, .5]); K.box(.4, 3.8, .02, .32, .88, .95, 0x4a4d50); for (let u = .8; u < 3.6; u += .4) K.box(u - .03, u + .03, .2, .26, 2.15, 2.24, 0xffe7ad); K.box(.45, 3.75, .02, .12, 2.45, 3.05, 0xb9bdbf); K.box(3.8, 4.0, .02, .16, -.4, 3.15, 0x4a3428);
    K.window(4.15, 5.55, .45, 2.3, .11, { rail: [1.0, 1.7], frame: 0xb9bdc0 }); K.sign("cafe", 4.2, 5.5, 1.06, 1.64, .125, [.33, .72]);
    K.door(6.45, 7.35, 2.3, .11, { frame: 0x8f9599, pic: "door2" }); K.window(7.5, L - .4, .95, 2.3, .11, { n: 5, pic: "cafe", frame: 0xb9bdc0 }); K.box(7.45, L - .35, .02, .22, .87, .95, 0xa8aeb1);
    // the board: out 1.5 m, its foot level, its top climbing
    { const a = -1.0, b = L + .5, o = 1.5, y0 = 3.12, t = u => 4.2 + .1 * u, X = K.X; quad(solid, X(a, o, y0), X(b, o, y0), X(b, o, t(b)), X(a, o, t(a)), rgb(BLACK)); quad(solid, X(a, -.6, y0), X(a, o, y0), X(a, o, t(a)), X(a, -.6, t(a)), rgb(BLACK, .85)); quad(solid, X(b, o, y0), X(b, -2.6, y0), X(b, -2.6, t(b)), X(b, o, t(b)), rgb(BLACK, .95)); quad(solid, X(a, o, t(a)), X(b, o, t(b)), X(b, o - .14, t(b)), X(a, o - .14, t(a)), rgb(0x8d9396)); quad(solid, X(b, o - .14, y0), X(a, o - .14, y0), X(a, o - .14, t(a)), X(b, o - .14, t(b)), rgb(BLACK, .8));
      quad(solid, X(a, o - .1, y0 + .3), X(b, o - .1, y0 + .3), X(b, -.6, y0 + .32), X(a, -.6, y0 + .32), rgb(0xa9adab)); K.under(a, b, -.02, y0 - .005, o - .01, y0 - .005, 0xa5683f); for (const u of [1, 3.2, 5.4, 7.6, 9.8]) K.under(u - .08, u + .08, .8, y0 - .015, .96, y0 - .015, 0xfff3d2);
      K.sign("invy", 2.55, 3.95, 3.2, 4.5, o + .015); K.sign("alMare", 4.4, 10.3, 3.2, 4.52, o + .015); const S = on("cafe", K.base, [K.at(b, o), K.at(b, -2.6)]); S.sign("alMare", .4, 3.7, 3.3, 4.1, .015); }
    // the brick pier and iron gate at the south end; the concrete out to the kerb, and what's on it
    K.box(-1.75, -1.2, -.35, .1, -.6, 1.35, 0x9c4a38); for (let u = -1.1; u < -.05; u += .13) K.bar([u, -.1, -.1], [u, -.1, 1.45], .012, 0x3a3230); K.bar([-1.15, -.1, 1.35], [0, -.1, 1.35], .02, 0x3a3230); K.bar([-1.15, -.1, .1], [0, -.1, .1], .02, 0x3a3230);
    let out = 12; for (const u of [0, L / 2, L]) for (let o = 3; o < out; o += .1) { const [x, z] = K.at(u, o); if (m.roadSurfaceAt?.(x, z) != null) { out = o; break; } } out = Math.min(out - .2, 9.6); if (out > 2.6) K.pave(-1.4, L + 1.3, .04, out, (u, o) => .2 - .09 * Math.max(0, o - out + 1), 0xc0baad, 1.0);  // (over the mapped path, which comes through here)
    const f = (u, o) => K.gh(u, o) + .2; table(K, 6.5, 3.3, f(6.5, 3.3), 0xb9a58a, 0xe8e6df); table(K, 9.6, 3.3, f(9.6, 3.3), 0xb9a58a, 0x9a6a45); for (const [a, b] of [[5.3, 7.7], [8.3, 11.1]]) { const h = f((a + b) / 2, 4.3); K.box(a, b, 4.25, 4.31, h + .1, h + .92, 0x26282a); for (const u of [a, b]) K.box(u - .03, u + .03, 4.22, 4.34, h - .1, h + .98, 0x17181a); grid?.polygon(plan("cafe", a, b, 4.2, 4.36)); }
    { const u = 6.5, o = 3.3, h = f(u, o); K.box(u - .025, u + .025, o - .025, o + .025, h, h + 2.35, 0xb79b72); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = (i + 1) / 8 * 6.283, p = (t, r, y) => K.X(u + Math.cos(t) * r, o + Math.sin(t) * r, h + y), c = K.X(u, o, h + 2.45); tri(solid, p(b, 1.25, 2.0), p(a, 1.25, 2.0), c, rgb(0xf0efec, i % 2 ? 1 : .95)); quad(solid, p(b, 1.27, 1.86), p(a, 1.27, 1.86), p(a, 1.25, 2.0), p(b, 1.25, 2.0), rgb(0xe3e1dc)); } } aframe(K, 3.0, 2.9, f(3, 2.9), 0x1e2021);
    { const h = f(12.4, 3.6); for (let i = 0; i < 6; i++) K.box(11.6, 13.4, 3.2 + i * .15, 3.33 + i * .15, h + .42, h + .47, i % 2 ? 0x8fb2cf : 0xdfe6ea); for (const [a, b] of [[11.65, 3.25], [13.25, 3.25], [11.65, 3.95], [13.25, 3.95]]) K.box(a, a + .1, b, b + .1, h, h + .42, 0x7fa3c2); grid?.polygon(plan("cafe", 11.6, 13.4, 3.2, 4.1)); }
    grid?.polygon(BODIES.cafe); grid?.polygon(BODIES.childcare); }

  // ==== 6: Ray White. A navy weatherboard house, its gable to the street, on a timber deck behind hedges
  { const K = on("ray", floorAt("ray", 0, 1, .5)), L = K.L, NAVY = 0x43506a, W0 = 2.55, mid = (W0 + L) / 2, EAVE = 2.75, APEX = 5.3, X = K.X, ROOF = 0xb9bfc1;
    const lo = K.base - 2.5; body(wall(BODIES.ray), lo, K.base + EAVE - .02, NAVY, null);
    // the front: the wing on the left, the gable
    K.weather(0, L, -1.3, EAVE, .03, NAVY); K.shape([[W0, EAVE], [L, EAVE], [mid, APEX]], .03, 0x3d4961); for (const u of [W0 + 1.5, W0 + 3.0, mid, L - 3.0, L - 1.5]) K.face(u - .02, u + .02, EAVE, EAVE + (APEX - EAVE) * (1 - Math.abs(u - mid) / (mid - W0)) - .05, .045, 0x313b4f); K.box(W0 - .1, L + .05, .03, .09, EAVE - .06, EAVE + .06, 0x343e52);
    // its roof, running back, and the wing's
    { const D = 14.6, o = .65, e = .6, s = (APEX - EAVE) / (mid - W0), Y = u => APEX + .08 - s * Math.abs(u - mid); for (const [a, b] of [[W0 - e, mid], [mid, L + e]]) { const n = 10; for (let i = 0; i < n; i++) { const p = -D + (D + o) * i / n, q = -D + (D + o) * (i + 1) / n; quad(solid, X(a, q, Y(a)), X(b, q, Y(b)), X(b, p, Y(b)), X(a, p, Y(a)), rgb(ROOF, i % 2 ? 1 : .96)); } quad(solid, X(a, o, Y(a) - .2), X(b, o, Y(b) - .2), X(b, o, Y(b)), X(a, o, Y(a)), rgb(0x8d9496)); const n3 = [K.n[0] * .98, .2, K.n[1] * .98]; for (const p of [X(a, .02, Y(a) - .2), X(b, .02, Y(b) - .2), X(b, o, Y(b) - .2), X(a, .02, Y(a) - .2), X(b, o, Y(b) - .2), X(a, o, Y(a) - .2)]) { under.P.push(...p); under.C.push(...rgb(0x9aa0a2)); under.N.push(...n3); } }
      tri(solid, X(L, -D, EAVE), X(W0, -D, EAVE), X(mid, -D, APEX), rgb(NAVY, .85)); for (const [u, h] of [[W0 - e, .2], [L + e, .2]]) quad(solid, ...(u < mid ? [X(u, -D, Y(u) - h), X(u, o, Y(u) - h), X(u, o, Y(u)), X(u, -D, Y(u))] : [X(u, o, Y(u) - h), X(u, -D, Y(u) - h), X(u, -D, Y(u)), X(u, o, Y(u))]), rgb(0x8d9496, .9));
      quad(solid, X(-.45, .5, EAVE - .35), X(W0 - .3, .5, EAVE + .06), X(W0 - .3, -D, EAVE + .06), X(-.45, -D, EAVE - .35), rgb(ROOF, .97)); quad(solid, X(-.45, .5, EAVE - .5), X(W0 - .3, .5, EAVE - .1), X(W0 - .3, .5, EAVE + .06), X(-.45, .5, EAVE - .35), rgb(0x8d9496)); quad(solid, X(-.45, -D, EAVE - .5), X(-.45, .5, EAVE - .5), X(-.45, .5, EAVE - .35), X(-.45, -D, EAVE - .35), rgb(0x8d9496, .9));
      // the wing on the right, set back, with its own low roof
      const back = -7.55; K.boards(L + .02, L + 4.95, -1.3, EAVE - .35, back + .04, [NAVY, 0x3d4961], .6); quad(solid, X(L - .1, back + .7, EAVE - .02), X(L + 5.5, back + .7, EAVE - .5), X(L + 5.5, -D, EAVE - .5), X(L - .1, -D, EAVE - .02), rgb(ROOF, .97)); quad(solid, X(L - .1, back + .7, EAVE - .2), X(L + 5.5, back + .7, EAVE - .68), X(L + 5.5, back + .7, EAVE - .5), X(L - .1, back + .7, EAVE - .02), rgb(0x8d9496)); K.window(L + .7, L + 3.9, .5, 2.0, back + .1, { n: 2, frame: 0xe4e6e6 }); K.face(L + .8, L + 2.2, .6, 1.9, back + .125, 0xc9ced2);
      const S = on("ray", K.base, [K.at(L, 0), K.at(L, back)]); S.weather(0, 7.5, -1.3, EAVE - .02, .02, NAVY); S.window(1.2, 2.6, .4, 2.2, .07, { frame: 0xe4e6e6 }); K.box(mid + .7, mid + .95, -3.2, -2.95, APEX - .6, APEX + .75, 0xb4b9ba); }
    // white frames: a tall window, the doors with glass each side, the big window of listings; the yellow sign
    const WF = 0xe8eaea; K.window(.95, 1.95, .35, 2.25, .09, { frame: WF, rail: [1.3] }); K.window(W0 + .55, W0 + 1.15, .02, 2.35, .09, { frame: WF }); K.door(W0 + 1.15, W0 + 2.75, 2.35, .09, { pair: true, frame: WF, pic: null }); K.window(W0 + 2.75, W0 + 3.35, .02, 2.35, .09, { frame: WF, rail: [.8] }); K.window(W0 + 4.1, L - .55, .3, 2.5, .09, { frame: WF, pic: "agent" }); K.box(W0 + 3.52, W0 + 3.86, .03, .07, 1.0, 1.55, 0xf0d44a);
    K.box(mid - .72, mid + .72, .03, .14, 2.98, 4.42, 0xe0bf18); K.sign("ray", mid - .69, mid + .69, 3.01, 4.39, .155);
    // the deck, its rail, the steps at the south end, then the bed of hedges behind sleepers
    const { out, u0, u1 } = DECK6, WD = [0x6b4534, 0x744c39, 0x64402f]; for (let o = .02; o < out - .01; o += .14) { const b = Math.min(out, o + .135); quad(solid, X(u0, b, 0), X(u1, b, 0), X(u1, o, 0), X(u0, o, 0), rgb(WD[Math.round(o / .14) % 3])); } for (const [a, b] of [[u0, u1]]) K.face(a, b, -2.2, 0, out, 0x4a3127); for (const u of [u0, u1]) { const s = u === u0; quad(solid, ...(s ? [X(u, 0, -2.2), X(u, out, -2.2), X(u, out, 0), X(u, 0, 0)] : [X(u, out, -2.2), X(u, 0, -2.2), X(u, 0, 0), X(u, out, 0)]), rgb(0x4a3127, .9)); }
    { const S = 0xbfc6ca, U = []; for (let i = 0; i <= 9; i++) U.push(u0 + (u1 - u0) * i / 9); for (const u of U) K.box(u - .025, u + .025, out - .1, out - .05, 0, 1.0, S); K.bar([u0, out - .075, 1.0], [u1, out - .075, 1.0], .028, S); for (const h of [.2, .36, .52, .68, .84]) K.bar([u0, out - .075, h], [u1, out - .075, h], .008, S); for (const u of [u1 - .04]) { K.bar([u, .1, 1.0], [u, out - .075, 1.0], .028, S); for (const h of [.3, .6]) K.bar([u, .1, h], [u, out - .075, h], .008, S); } }
    for (let i = 0; i < 3; i++) K.box(u0 - .34 * (i + 1), u0 - .34 * i, .35, out - .15, -.16 * (i + 1) - 1.2, -.16 * (i + 1), i % 2 ? 0x744c39 : 0x6b4534);
    { const o0 = 2.36, o1 = 3.95; for (let u = .3; u < 15.9; u += 1.6) { const b = Math.min(15.9, u + 1.6), h = Math.max(K.gh(u, o1), K.gh(b, o1)) + .42; K.box(u, b, o1, o1 + .1, h - 1.2, h, 0x8d8577); K.box(u + .02, b, o1 + .1, o1 + .115, h - .23, h - .21, 0x5f594e); K.box(b - .08, b + .08, o1 + .02, o1 + .2, h - 1.2, h + .06, 0x7c7467); quad(solid, X(u, o1, h - .06), X(b, o1, h - .06), X(b, o0, h - .06), X(u, o0, h - .06), rgb(0x4d3a2b)); }
      let seed = 6; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (const [a, b] of [[.45, 5.1], [6.5, 15.5]]) for (let u = a; u < b; u += .42) for (let j = 0; j < 3; j++) { const h = K.gh(u, o1) + .36, o = 2.62 + j * .42, y = h + .82 + rnd() * .12; K.box(u, Math.min(b, u + .42), o, o + .42 + (j > 1 ? .02 + ((Math.round(u / .42) * 3) % 5) * .025 : 0), h - .1, y, [0x8c9a3c, 0x7a8b36, 0xa0a646, 0x6d8033][Math.floor(rnd() * 4)]); }
      for (let o = .15; o < 2.2; o += .4) { const h = K.gh(16, o) + .1; K.box(15.64, 16.2 + (Math.round(o / .4) % 3) * .03, o, o + .4, h - .6, Math.max(h + .8, -.35 + rnd() * .15), [0x7a8b36, 0x6d8033, 0x8c9a3c][Math.floor(rnd() * 3)]); }  // (and round the deck's south end)
      K.box(5.35, 6.3, 3.0, 3.35, K.gh(5.8, 3.2) + .7, K.gh(5.8, 3.2) + .78, 0x6b4534); }
    { const S = on("ray", K.base); S.box(-.35, .15, 3.0, 3.05, S.gh(-.1, 3) - .2, S.gh(-.1, 3) + 1.5, 0xe9c91c); }
    (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const [u, o] = K.from(x, z); if (o < 0 || o > out || u > u1) return g; if (u >= u0) return Math.max(g, K.base); return u > u0 - 1.02 && o > .3 ? Math.max(g, K.base - .16 * Math.ceil((u0 - u) / .34)) : g; } });
    grid?.polygon(BODIES.ray); for (const R of THINGS.ray) grid?.polygon(R); }

  // ==== 8: Inverloch Fishing and Outdoors, and Gather & Devour, along one raised deck
  { const base = Math.max(floorAt("eight", .5, 1, .32), floorAt("eight", 6, 1, .5)), K = on("eight", base), L = K.L, S = DECK8.split, WHITE = 0xe9e8e3, NAVY = 0x24386f, X = K.X, D2 = -.42;  // (D2: the restaurant's floor, a step lower)
    body(wall(BODIES.eight), base - 2.5, base + 4.1, 0xe2e1db, 0xc2c6c5);
    K.face(0, L, -2.5, 4.75, .03, WHITE); K.box(0, L, -.25, .1, 4.7, 4.8, 0xd3d2cc); K.face(0, .02, 0, 4.75, .03, WHITE); K.box(.1, 1.65, -.5, .06, 4.8, 5.4, WHITE); K.box(L - 3.2, L - 1.2, -.9, -.1, 4.8, 5.7, WHITE); K.box(1.9, 3.0, -1.4, -.5, 4.6, 5.3, 0xa8aca9);
    // the fishing shop: black walls, white frames, the picture along the top, a board in a V over it
    K.face(.15, S - .1, -.02, 2.9, .05, 0x1d1f22); K.window(.75, 3.5, .06, 2.5, .12, { n: 3, pic: "fish", frame: 0xe4e6e6 }); K.door(3.6, 4.65, 2.5, .12, { frame: 0xe4e6e6, pic: "door0" }); K.window(4.75, 7.5, .06, 2.5, .12, { n: 3, pic: "fish", frame: 0xe4e6e6 }); K.box(7.75, 8.45, .06, .8, 0, 1.15, 0xc9cdcf);
    K.sign("mural", .12, S - .15, 3.28, 4.66, .115); K.box(.06, S - .09, .03, .1, 3.22, 4.685, 0x3b3f43);
    { const c = 4.6, y0 = 4.85, y1 = 5.85, A = [c - 1.5, -1.0], M = [c, .1], C = [c + 1.5, -1.0]; for (const [p, q] of [[A, M], [M, C]]) { print("fishroof", X(...p, y0), X(...q, y0), X(...q, y1), X(...p, y1)); const b = v => [v[0], v[1] - .04]; quad(solid, X(...b(q), y0), X(...b(p), y0), X(...b(p), y1), X(...b(q), y1), rgb(0x25292d)); } for (const u of [c - 1.4, c + 1.4]) K.box(u - .04, u + .04, -1.12, -1.04, 4.7, 5.8, 0x4a4f54); }
    // its verandah: navy posts with braces, white iron
    K.sheeting(-.1, S, [[.12, 3.2], [2.7, 2.98]], 0xdfe2e2, .38, true, 0xd9d8d2); K.box(-.1, S, 2.66, 2.74, 2.68, 2.96, NAVY); K.sign("fishfascia", 1.2, S - 1.2, 2.71, 2.93, 2.752); for (const u of [.12, 2.9, 5.75, S - .12]) { K.post(u, 2.6, -.05, 2.7, .06, NAVY); for (const s of [-1, 1]) { const e = u + s * .62; if (e > 0 && e < S) K.bar([u, 2.6, 2.05], [e, 2.6, 2.68], .035, NAVY); } }
    // the restaurant: dark windows, a dark band with its name on a board above, a slatted screen at the far end
    K.face(S + .1, L - .1, D2 - .1, 2.75, .05, 0xdad8d1); K.window(S + .5, S + 3.3, D2 + .5, 2.2, .12, { n: 3, pic: "cafe" }); K.door(S + 3.6, S + 5.2, D2 + 2.5, .12, { pair: true, pic: null, h0: D2 + .02 }); K.window(S + 5.5, L - 1.0, D2 + .5, 2.2, .12, { n: 3, pic: "cafe" });
    K.box(S + 2.0, S + 7.0, .03, .16, 3.4, 4.62, 0x2a2d2c); K.sign("gather", S + 2.08, S + 6.92, 3.46, 4.56, .175);
    K.sheeting(S, L + .9, [[.12, 3.0], [2.7, 2.72]], 0xd5d8d7, .38, true, 0xcfcdc5); K.box(S, L + .9, 2.66, 2.74, 2.4, 2.72, 0x33373a); for (const u of [S + 3.4, S + 6.8, L + .75]) K.post(u, 2.6, D2 - 1.6, 2.42, .055, 0xdfe0dc); for (let i = 0; i < 12; i++) K.box(L + .72, L + .78, .2 + i * .2, .3 + i * .2, D2, 2.35, 0x55595b);
    for (const u of [S + 2.0, S + 5.4, S + 7.6]) table(K, u, 1.35, D2, 0x6a4a35, 0x2f3336);
    // the decks: warm timber by the fishing shop with a ramp up the middle, dark by the restaurant with steps at the south end
    const o1 = DECK8.out, [r0, r1] = DECK8.ramp, [s0, s1] = DECK8.step, foot = (u, o) => K.gh(u, o) + .15, top = (u, o) => u < S ? (u > r0 && u < r1 && o > .9 ? (() => { const g = foot((r0 + r1) / 2, o1 + .5); return g + (0 - g) * Math.min(1, (o1 + .5 - o) / (o1 - .4)); })() : 0) : u > s0 && o > 1.7 ? Math.max(foot(u, o), D2 - .19 * Math.ceil((o - 1.7) / .35)) : D2;
    const boards = (a, b, o, e, tones) => { for (let i = 0, n = Math.round((e - o) / .15); i < n; i++) { const p = o + (e - o) * i / n, q = o + (e - o) * (i + 1) / n; quad(solid, X(a, q, top((a + b) / 2, q - .001)), X(b, q, top((a + b) / 2, q - .001)), X(b, p, top((a + b) / 2, p + .001)), X(a, p, top((a + b) / 2, p + .001)), rgb(tones[i % 3])); } };
    const WARM = [0x7d5a43, 0x86624a, 0x74533d], COOL = [0x54504c, 0x5c5854, 0x4e4a47]; boards(0, r0, .02, o1, WARM); boards(r1, S, .02, o1, WARM); boards(r0, r1, .02, .9, WARM); boards(r0, r1, .9, o1 + .5, WARM); boards(S, s0, .02, o1, COOL); boards(s0, L + .9, .02, 1.7, COOL);
    K.box(S - .04, S - .002, .02, o1 - .02, D2 - .1, -.002, 0x74533d);
    const skirt = (a, b, h, hex, o = o1) => { const n = Math.max(1, Math.round((b - a) / .25)); for (let i = 0; i < n; i++) K.face(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, -2.4, h, o, rgb(hex, i % 2 ? 1 : .88)); }; skirt(0, r0, 0, 0xd9dbd8); skirt(r1, S, 0, 0xd9dbd8); skirt(S, s0, D2, 0x2f3234);
    for (const [u, s] of [[r0, 1], [r1, -1]]) quad(solid, ...(s > 0 ? [X(u, o1, -2), X(u, .9, -2), X(u, .9, 0), X(u, o1, 0)] : [X(u, .9, -2), X(u, o1, -2), X(u, o1, 0), X(u, .9, 0)]), rgb(0xcfd1ce)); quad(solid, X(0, 0, -2.4), X(0, o1, -2.4), X(0, o1, 0), X(0, 0, 0), rgb(0xcfd1ce));
    for (let i = 0; i < 4; i++) { const h = D2 - .19 * (i + 1); K.box(s0, L + .9, 1.7 + i * .35 - (i ? 0 : .001), 1.7 + (i + 1) * .35, h - 1.2, h, i % 2 ? 0x54504c : 0x5c5854); }
    // rails: timber with wires on the left, steel on the right
    const TB = 0x7a4a34, rail = (a, b, h, wood) => { const n = Math.max(1, Math.round((b - a) / 1.7)); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; if (wood) K.box(u - .05, u + .05, o1 - .11, o1 - .01, h - .3, h + 1.0, TB); else K.box(u - .025, u + .025, o1 - .09, o1 - .04, h, h + 1.0, 0xb9c0c4); } if (wood) K.box(a - .06, b + .06, o1 - .15, o1 + .03, h + 1.0, h + 1.05, TB); else K.bar([a, o1 - .065, h + 1.0], [b, o1 - .065, h + 1.0], .026, 0xb9c0c4); for (const y of [.15, .3, .45, .6, .75, .88]) K.bar([a, o1 - .06, h + y], [b, o1 - .06, h + y], .006, 0xc9cdcf); };
    rail(.05, r0, 0, true); rail(r1, S - .02, 0, true); rail(S + .06, s0, D2, false); for (const u of [r0, r1]) { K.box(u - .05, u + .05, .95, 1.05, -.3, 1.0, TB); K.bar([u, 1.0, 1.02], [u, o1 - .06, 1.02], .04, TB); }
    for (const [a, b, c] of [[.35, 1.55, 0x1f2224], [1.95, 3.1, 0x2a2d30], [5.3, 6.4, 0x2b4a57], [6.8, 8.1, 0x1e2b1f]]) K.box(a, b, o1 + .002, o1 + .02, .1, .72, c);
    // three feather flags, plain
    const flag = (u, o, h, hex) => { K.bar([u, o, h], [u, o, h + 3.5], .02, 0x8d9396); const E = [[.0, 3.5], [.28, 3.42], [.5, 3.1], [.56, 2.6], [.5, 1.3], [.36, .95], [0, 1.0]]; for (const s of [1, -1]) for (let i = 1; i + 1 < E.length; i++) { const p = [E[0], E[i], E[i + 1]].map(([a, b]) => X(u + a, o + s * .004, h + b)); tri(solid, ...(s > 0 ? [p[0], p[2], p[1]] : p), rgb(hex, i % 2 ? 1 : .93)); } }; flag(.3, o1 + .16, foot(.3, o1 + .2), 0x5d4f78); flag(r1 + .5, o1 + .16, foot(r1 + .5, o1 + .2), 0x2f6fb8); flag(S - .8, o1 + .16, foot(S - .8, o1 + .2), 0x595d66);
    (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const [u, o] = K.from(x, z); if (o < 0 || o > o1 + .5 || u < 0 || u > L + .9) return g; if (o > o1 && !(u > r0 && u < r1) && !(u > s0)) return g; return Math.max(g, base + top(u, o)); } });
    grid?.polygon(BODIES.eight); for (const R of THINGS.eight) grid?.polygon(R); }

  // ==== 10: two storeys of white: a nail salon and the You Project's studio below, Blue Salt Jewellers up the stairs
  { const K = on("ten", floorAt("ten", 4, 1, .18)), L = K.L, WHITE = 0xecebe6, DARK = 0x3f4347, U1 = 12.2, X = K.X, H = 6.6, G = BODIES.ten, D = 15.8;
    body(wall(G), K.base - 2.5, K.base + 3.25, WHITE, 0xb9bdbb);
    K.box(0, U1, -D + .3, .03, 3.2, H, WHITE); K.face(0, L, -2, 3.3, .03, WHITE);
    // upstairs: its roof with dark eaves, two dark windows and the sign between them, the balcony at the south end
    { const a = -.5, b = U1 + .75, o = .7, back = -D, y = q => H + .02 + (.7 - q) * .035; const n = 18; for (let i = 0; i < n; i++) { const c = a + (b - a) * i / n, d = a + (b - a) * (i + 1) / n; quad(solid, X(c, o, y(o) + .22), X(d, o, y(o) + .22), X(d, back, y(back) + .22), X(c, back, y(back) + .22), rgb(0xb6bbb9, i % 2 ? 1 : .95)); } K.face(a, b, y(o), y(o) + .22, o, DARK); K.under(a, b, .03, y(o), o, y(o), 0xd7d6d0); quad(solid, X(b, o, y(o)), X(b, back, y(back)), X(b, back, y(back) + .22), X(b, o, y(o) + .22), rgb(DARK, .9)); quad(solid, X(a, back, y(back)), X(a, o, y(o)), X(a, o, y(o) + .22), X(a, back, y(back) + .22), rgb(DARK, .9)); }
    K.window(1.3, 3.75, 4.15, 5.75, .1, { n: 3 }); K.box(1.22, 3.83, .03, .2, 5.75, 5.95, 0x33373a); K.window(8.5, 11.4, 4.15, 5.85, .1, { n: 3, tone: 0x4a5a63 }); K.box(8.42, 11.48, .03, .2, 5.85, 6.05, 0x33373a);
    K.box(4.7, 7.95, .03, .3, 4.0, 5.3, 0x24245a); K.sign("salt", 4.74, 7.91, 4.04, 5.26, .315); { const S = on("ten", K.base, [K.at(7.95, .3), K.at(7.95, .03)]); S.face(0, .27, 4.0, 5.3, .005, 0x24245a); }
    { const y = 3.32; K.box(U1, L, -4.5, .05, y - .06, y, 0x9a958c); for (const h of [.3, .62, .95]) { K.box(U1 + .03, L, -.02, .03, y + h, y + h + .16, DARK); const S = on("ten", K.base, [K.at(L, .03), K.at(L, -4.5)]); S.box(0, 4.5, -.05, 0, y + h, y + h + .16, DARK); } for (const [u, o] of [[L - .05, 0], [L - .05, -4.4], [U1 + .1, 0]]) K.box(u - .04, u + .04, o - .04, o + .04, y, y + 1.12, DARK); const S = on("ten", K.base, [K.at(U1, .03), K.at(U1, -D + .3)]); S.window(1.0, 3.0, 3.4, 5.5, .06, { n: 2 }); }
    // the salon: three windows and a door in the white wall, a dark ledge over them
    for (const [a, b] of [[.7, 1.45], [2.0, 2.75], [4.65, 5.4]]) { K.window(a, b, .55, 2.3, .09, { frame: 0xf4f4f1, pic: "gifts" }); K.box(a - .06, b + .06, .03, .16, .47, .55, 0xdad9d3); } K.door(3.3, 4.15, 2.3, .09, { frame: 0x2f3336, pic: null }); for (const u of [3.03, 4.4]) { K.box(u - .1, u + .1, .04, .2, 1.45, 1.7, 0x3f6b45); K.box(u - .07, u + .07, .04, .16, 1.32, 1.45, 0x6b5138); }
    K.box(-.05, 5.75, .03, .75, 2.86, 3.1, 0x3c4145); K.box(1.55, 4.55, .75, .81, 2.78, 3.5, 0xc9d8cf); K.sign("zen", 1.6, 4.5, 2.82, 3.46, .82);
    // the studio: brown glass from wall to wall, doors in the middle, a white box awning with what they teach along it
    K.face(5.85, L - .15, -.05, 2.8, .05, 0x3a3230); K.window(6.0, 9.2, .3, 2.65, .1, { n: 2, pic: "studio", frame: 0x2b2624 }); K.door(9.5, 11.3, 2.25, .1, { pair: true, frame: 0x2b2624, pic: null }); K.window(9.5, 11.3, 2.25, 2.65, .1, { frame: 0x2b2624 }); K.window(11.6, L - .3, .3, 2.65, .1, { n: 2, pic: "studio", frame: 0x2b2624 });
    K.box(5.75, L + .25, .03, 1.35, 2.88, 3.5, 0xefeee9); K.under(5.77, L + .23, .05, 2.87, 1.33, 2.87, 0xd9d7d1); K.sign("studio1", 6.1, L - .05, 3.0, 3.4, 1.365); K.box(9.3, 11.5, 1.2, 1.26, 2.52, 2.86, 0x232121); K.sign("you", 9.34, 11.46, 2.55, 2.83, 1.275);
    { const lip = K.gh(10.4, 1.6) + .15; quad(solid, X(9.2, 2.2, K.gh(9.2, 2.2) + .15), X(11.6, 2.2, K.gh(11.6, 2.2) + .15), X(11.6, .05, .0), X(9.2, .05, .0), rgb(0xa8a49b)); for (const u of [9.2, 11.6]) { K.bar([u, .3, .92], [u, 1.9, lip + .92], .02, 0x2b2b2b); K.bar([u, .3, 0], [u, .3, .92], .02, 0x2b2b2b); K.bar([u, 1.9, lip - .2], [u, 1.9, lip + .92], .02, 0x2b2b2b); } }
    grid?.polygon(G); }

  // ==== 12: the old post office arcade: brown brick under a sage green roof, two white gables over its doors, up steps between brick planters
  { const base = floorAt("twelve", .6, .8, .1), K = on("twelve", base), L = K.L, BR = 0xb27a5e, GREEN = 0x9db0a0, CREAM = 0xe3dbc2, X = K.X, D = DEPTH.twelve, EAVE = 2.75, VO = 1.12;
    body(wall(BODIES.twelve), base - 2.5, base + 3.0, 0x8f5a43, null); K.bricks(0, L, -2.4, 3.0, .03, BR); { const S = on("twelve", base, [K.at(L, .03), K.at(L, -D)]); S.bricks(0, D, -2.4, 3.0, .03, BR); const N2 = on("twelve", base, [K.at(0, -D), K.at(0, .03)]); N2.bricks(0, D, -2.4, 3.0, .03, BR); }
    // the roof: hipped, down over the verandah in one
    { const e = .55, a = -e, b = L + e, f = VO + .2, k = -D - e, mid = (f + k) / 2, r = (f - k) / 2 * .52, h = EAVE - .12, R0 = a + (f - k) / 2, R1 = b - (f - k) / 2, n = 30, y = h + r; for (let i = 0; i < n; i++) { const c = a + (b - a) * i / n, d = a + (b - a) * (i + 1) / n, up = u => Math.min(1, (u - a) / (R0 - a), (b - u) / (b - R1)), t = rgb(GREEN, i % 2 ? 1 : 1.07), q = (u, s) => { const w = up(u); return s > 0 ? X(u, f + (mid - f) * w, h + r * w) : X(u, k + (mid - k) * w, h + r * w); }; quad(solid, X(c, f, h), X(d, f, h), q(d, 1), q(c, 1), t); quad(solid, X(d, k, h), X(c, k, h), q(c, -1), q(d, -1), t); }
      tri(solid, X(a, k, h), X(a, f, h), X(R0, mid, y), rgb(GREEN, .93)); tri(solid, X(b, f, h), X(b, k, h), X(R1, mid, y), rgb(GREEN, .93)); K.face(a, b, h - .2, h, f, 0x7f9584); K.under(a, b, .03, h - .06, f, h - .19, 0xe2ddd0); for (const [u, s] of [[a, 1], [b, -1]]) quad(solid, ...(s > 0 ? [X(u, k, h - .2), X(u, f, h - .2), X(u, f, h), X(u, k, h)] : [X(u, f, h - .2), X(u, k, h - .2), X(u, k, h), X(u, f, h)]), rgb(0x7f9584, .92)); K.bar([R0, mid, y], [R1, mid, y], .07, 0x8ba08f);
      // the two gables
      for (const c of [4.3, 11.95]) { const w = 1.55, g = 1.05, o = f + .12, zz = -.9; K.shape([[c - w, h - .02], [c + w, h - .02], [c, h + g]], o, 0xeeece6); for (let j = 1; j < 5; j++) { const yy = h - .02 + g * j / 5, ww = w * (1 - j / 5); K.face(c - ww, c + ww, yy - .015, yy, o + .01, 0xd2d0c8); } K.bar([c - w - .12, o + .05, h - .1], [c, o + .05, h + g + .05], .06, 0xf4f3ee); K.bar([c, o + .05, h + g + .05], [c + w + .12, o + .05, h - .1], .06, 0xf4f3ee); quad(solid, X(c - w - .15, o + .1, h - .06), X(c, o + .1, h + g + .1), X(c, zz, h + g + .1), X(c - w - .15, zz, h - .06), rgb(GREEN, 1.04)); quad(solid, X(c, o + .1, h + g + .1), X(c + w + .15, o + .1, h - .06), X(c + w + .15, zz, h - .06), X(c, zz, h + g + .1), rgb(GREEN, .97)); } }
    // windows, the doors under the gables, cream posts
    const WF = 0xd8d0b8; for (const [a, b, n, p] of [[.5, 3.1, 2, null], [5.6, 7.6, 2, null], [7.75, 10.4, 2, null], [13.5, 16.5, 2, null]]) K.window(a, b, .62, 2.35, .08, { n, rail: [1.95], frame: WF, tone: 0x3a4a50 }); K.door(3.6, 4.95, 2.35, .08, { frame: WF, pair: true, pic: null }); K.door(11.2, 12.7, 2.35, .08, { frame: 0x4a3a30, pair: true, pic: null });
    for (const u of [.1, 2.75, 5.85, 8.3, 10.65, 13.25, L - .1]) K.post(u, VO, -1.6, EAVE - .3, .055, CREAM);
    // the verandah's floor, the planters, and the steps between them
    const lowest = Math.min(K.gh(0, 2), K.gh(L, 2)) - .4; K.box(0, L, .03, VO + .1, lowest, 0, 0xb5aea0); for (const [a, b] of [[8.4, 10.6], [13.3, L - .05]]) { const h = .1, o0 = 1.25, o1 = 1.95; K.box(a, b, o0, o1 - .001, lowest, h - .05, 0x4a3a2c); K.bricks(a, b, lowest, h, o1, BR); K.box(a, b, o1 - .1, o1 + .01, h, h + .05, 0x9a6048); for (const u of [a, b]) { const s = u === a, S = on("twelve", base, s ? [K.at(u, o0), K.at(u, o1)] : [K.at(u, o1), K.at(u, o0)]); S.bricks(0, .7, lowest, h, .005, BR); } for (let u = a + .3; u < b - .2; u += .55) for (let j = 0; j < 5; j++) { const t = j * 1.26 + u, p = [X(u + Math.cos(t) * .16, 1.6 + Math.sin(t) * .16, h - .05), X(u + Math.cos(t + .8) * .16, 1.6 + Math.sin(t + .8) * .16, h - .05), X(u + Math.cos(t + .4) * .2, 1.6 + Math.sin(t + .4) * .2, h + .3)]; tri(solid, p[1], p[0], p[2], rgb([0x5b7048, 0x6e8455, 0x4d6340][j % 3])); } }
    const g0 = K.gh(11.95, 2.2) + .17, ns = Math.max(1, Math.round(-g0 / .17)); for (let i = 0; i < ns; i++) { const h = g0 * (i + 1) / (ns + 1), o = VO + .1 + i * .3; K.box(10.65, 13.25, o, o + .3, lowest, h, i % 2 ? 0xb1aa9c : 0xa9a294); } for (const u of [10.72, 13.18]) { K.bar([u, VO + .15, .92], [u, VO + .1 + ns * .3, g0 + .92], .02, 0x6b7074); K.bar([u, VO + .15, 0], [u, VO + .15, .92], .02, 0x6b7074); K.bar([u, VO + .1 + ns * .3, g0 - .2], [u, VO + .1 + ns * .3, g0 + .92], .02, 0x6b7074); }
    K.pave(-.2, L + .4, 2.25, 4.1, .16, 0xbdb6a8);
    (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const [u, o] = K.from(x, z); if (u < 0 || u > L || o < 0) return g; if (o <= VO + .1) return Math.max(g, base); const i = Math.floor((o - VO - .1) / .3); return u > 10.65 && u < 13.25 && i < ns ? Math.max(g, base + g0 * (i + 1) / (ns + 1)) : g; } });
    grid?.polygon(BODIES.twelve); for (const R of THINGS.twelve) grid?.polygon(R); }

  // ==== 14 to 16: the row on High Street's corner: the bank, the vet, the Chutney Bar, the foot clinic, and the Red Cross shop round the corner
  { const G = BODIES.row, SHEET = 0xd5d2c7, PIER = 0x5d626b, CREAM = 0xe6d6ab, TEAL = 0x4f9da3, lowest = Math.min(...G.slice(0, 4).map(p => ground(...p))) - 1, A = on("row", 0), hi = floorAt("row", 0, 1, .06) + 3.95;
    body(wall(G), lowest, hi, 0xd8cca9, 0xa9adaa);
    const shops = [[0, 5.6, "bankName", { pic: "bank" }], [5.6, 10.4, "vetName", { pic: "vet" }], [10.4, 15.2, "chutney", { pic: "cafe" }], [15.2, A.L, "foot", { pic: "vet" }]], VD = 2.55;
    shops.forEach(([a, b, sign, { pic }], i) => { const base = floorAt("row", (a + b) / 2, 1, .06), K = on("row", base), w = b - a, X = K.X, fh = .56, fy = 2.95, last = i === 3, e = last ? 1.55 : 0;  // (the foot clinic's end is a blank grey wall with the massage sign on it)
      K.face(a, b, lowest - base, 3.0, .04, last ? 0x6a6f78 : PIER); K.face(a, b, 2.95, hi - base + .02, .03, SHEET); for (let u = a + .3; u < b; u += .3) K.face(u, u + .03, fy + fh, hi - base, .042, 0xc3c0b5); K.box(a, b, -.2, .1, hi - base, hi - base + .1, 0xb4b1a6);
      const g0 = a + .45, g1 = b - .4 - e, d = i % 2 ? g1 - 1.05 : i === 0 ? a + 2.6 : g1 - 1.05; if (i === 0) { K.window(g0, d - .06, .35, 2.6, .1, { n: 2, pic }); K.door(d, d + 1.05, 2.25, .1, { pic: "door2" }); K.window(d, d + 1.05, 2.25, 2.6, .1); K.box(d + 1.25, g1, .04, .1, .1, 2.6, 0x4c515a); K.box(d + 1.45, d + 2.05, .1, .2, .75, 1.75, 0x8a1f4c); K.box(d + 1.55, d + 1.95, .2, .22, 1.25, 1.55, 0x20262b); }
      else { K.window(g0, d - .06, .28, 2.62, .1, { n: 2, rail: [2.15], pic }); K.door(d, d + 1.05, 2.2, .1, { pic: i === 2 ? null : "door2" }); K.window(d, d + 1.05, 2.2, 2.62, .1); }
      if (last) K.sign("break", b - 1.62, b - .22, 1.35, 2.2, .055);
      // the verandah over the footpath, its board with the name
      const lo = last ? fy : fy; K.sheeting(a, b, [[.05, fy + .32], [VD, fy + .12]], 0xb4b8b5, .42, true, 0xdcd9ce); K.box(a + .01, b - .01, VD, VD + .08, fy - .06, fy + fh - .06, 0x2f3336); K.sign(sign, a + .05, b - .05 - e, fy - .02, fy + fh - .1, VD + .095); K.post(b - .15, VD - .1, lowest - base + .6, fy, .045, 0x4a4e52);
      if (i === 2) { K.box(a + 1.3, b - .5, -.02, .3, 3.98, 4.86, 0xb93320); K.sign("chutney2", a + 1.34, b - .54, 4.0, 4.84, .315); } if (i === 0) { K.box(a + 3.9, a + 5.0, -.4, -.3, 3.9, 4.95, 0xf2eef0); K.box(a + 4.05, a + 4.85, -.3, -.28, 4.05, 4.8, 0x8a1f4c); }
      if (i === 1) aframe(K, b - 1.0, 1.9, K.gh(b - 1, 1.9) + .06, 0xe6ecf4);
      K.pave(a, b, .02, VD + .15, .05, i % 2 ? 0xbab2a3 : 0xc0b9ab); });
    // the corner: cream walls under a teal edge, the shop's board up on the parapet
    for (const [key, i] of [["corner", 0], ["high", 1]]) { const base = floorAt(key, lineOf(key).L * .4, 1, .06), K = on(key, base), L = K.L, fy = 2.95; K.face(0, L, lowest - base, hi - base + .02, .03, CREAM); K.box(0, L, -.2, .08, hi - base, hi - base + .1, 0xb4b1a6);
      if (!i) { K.window(.9, 3.3, .55, 2.35, .1, { n: 2, pic: "clothes", frame: 0xe6e2d6 }); K.door(3.6, 4.65, 2.35, .1, { frame: 0xe6e2d6, pic: "door1" }); K.window(4.95, 8.3, .55, 2.35, .1, { n: 3, pic: "clothes", frame: 0xe6e2d6 }); K.box(1.9, 7.1, .03, .3, fy + .78, fy + 2.15, 0xcfd3d6); K.sign("redcross", 1.95, 7.05, fy + .82, fy + 2.11, .315); }
      else { K.window(1.0, 4.2, .75, 2.35, .1, { n: 3, pic: "gifts", frame: 0xe6e2d6 }); K.window(7.0, 9.0, 1.1, 2.3, .1, { n: 2, frame: 0xe6e2d6 }); K.box(L - .15, L + 0, 0, .1, lowest - base, hi - base, CREAM); } K.pave(0, L, .02, i ? 2.0 : 2.7, .05, 0xc0b9ab); }
    // (its verandah goes round the corner in one, so it's laid out on the map: the wall's line, and the edge's)
    { const base = floorAt("corner", 3, 1, .06), inn = [G[1], G[2], G[3]], c = lineOf("corner"), r = lineOf("row"), h = lineOf("high"), meet = (p, d, q, e) => { const k = d[0] * e[1] - d[1] * e[0], t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k; return [p[0] + d[0] * t, p[1] + d[1] * t]; }, VO = 2.6, out = [meet(r.at(0, VO), r.u, c.at(0, VO), c.u), meet(c.at(0, VO), c.u, h.at(0, 1.9), h.u), h.at(h.L, 1.9)], y0 = 2.9, y1 = 3.45;
      inn.unshift(r.at(r.L - 1.55, .05)); out.unshift(r.at(r.L - 1.55, VO)); for (let i = 1; i < out.length; i++) { const [a, b, p, q] = [out[i - 1], out[i], inn[i - 1], inn[i]], P = ([x, z], y) => [x, base + y, z], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3)), at = (s, e, t) => [s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        for (let k = 0; k < n; k++) quad(solid, P(at(a, b, k / n), y0), P(at(a, b, (k + 1) / n), y0), P(at(a, b, (k + 1) / n), y1), P(at(a, b, k / n), y1), rgb(TEAL, k % 2 ? 1 : .9)); quad(solid, P(a, y1), P(b, y1), P(q, y1 + .12), P(p, y1 + .12), rgb(0xb4b8b5)); for (const v of [P(p, y0 + .1), P(q, y0 + .1), P(b, y0 + .02), P(p, y0 + .1), P(b, y0 + .02), P(a, y0 + .02)]) { under.P.push(...v); under.C.push(...rgb(0xdcd9ce)); under.N.push(nx * .98, .2, nz * .98); } }
      for (const [x, z] of [at2(out[1], out[2], .06), at2(out[1], out[2], .94), at2(out[2], out[3], .6)]) { const g = ground(x, z), s = .05, y = base + y0, R = [[x - s, z - s], [x - s, z + s], [x + s, z + s], [x + s, z - s]]; R.forEach((p, i) => { const q = R[(i + 1) % 4]; quad(solid, [p[0], g - .1, p[1]], [q[0], g - .1, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], rgb(0xcfc6a8, i % 2 ? 1 : .9)); }); grid?.post(x, z, .09, (a, b) => [a, b]); } }
    grid?.polygon(G); }

  // ---- all of it, in as few pieces as there are finishes
  const I = new THREE.Matrix4().elements, f32 = a => new Float32Array(a), parts = [];
  const bricks = document.createElement("canvas"); { bricks.width = 256; bricks.height = 176; const g = bricks.getContext("2d"), T0 = ["#f2ece6", "#e4dcd4", "#fff8f2", "#d9cfc6", "#eee6de"]; g.fillStyle = "#c9c4bc"; g.fillRect(0, 0, 256, 176); for (let r = 0; r < 16; r++) for (let i = -1; i < 8; i++) { g.fillStyle = T0[((i + 8) % 8 * 5 + r * 7 + (r * r) % 5) % 5]; g.fillRect(i * 32 + (r % 2 ? 16 : 0) + 1, r * 11 + 1, 30, 9); if (i === -1 && r % 2) g.fillRect(7 * 32 + 17, r * 11 + 1, 30, 9); } }
  if (solid.P.length) parts.push({ positions: f32(solid.P), colors: f32(solid.C), matrix: I, roughness: .86, styled: true });
  if (under.P.length) parts.push({ positions: f32(under.P), colors: f32(under.C), normals: f32(under.N), matrix: I, roughness: .95, doubleSide: true });
  if (shine.P.length) parts.push({ positions: f32(shine.P), colors: f32(shine.C), matrix: I, roughness: .16, metalness: .25 });
  if (brick.P.length) parts.push({ positions: f32(brick.P), colors: f32(brick.C), uvs: f32(brick.U), map: bricks, matrix: I, roughness: .92 });
  let art1 = sheet; if (small) { art1 = document.createElement("canvas"); art1.width = AW * 2 / 3 | 0; art1.height = AH * 2 / 3 | 0; const g = art1.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(sheet, 0, 0, art1.width, art1.height); sheet.width = sheet.height = 0; }  // (a phone gets the picture at two thirds: 3 MB, not 6)
  if (pics.P.length) parts.push({ positions: f32(pics.P), colors: f32(pics.C), uvs: f32(pics.U), map: art1, matrix: I, roughness: .5 });
  const guest = m.addParts(parts), triangles = (solid.P.length + under.P.length + shine.P.length + brick.P.length + pics.P.length) / 9;
  for (const k of [solid, under, shine, brick, pics]) for (const n in k) if (Array.isArray(k[n])) k[n].length = 0;  // (handed over: the lists aren't kept)
  return { guest, triangles };
}
