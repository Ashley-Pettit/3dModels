// Inside the arcade at 10 A'Beckett Street, from the supermarket's car park through to A'Beckett Street (Ash, 23 December 2026: "try to render inside this arcade, look
// for photos online", then "for 3d modelling always ignore sources more than 2 years out of date").
//
// Drawn by hand from photos looked at on Google Maps, none of them in here and nothing traced: Coastal Clippers & Cuts' two of the walkway, May 2026 (from the car
// park's end, and back towards it past the courtyard); a visitor's of the courtyard, January 2025; Street View of both ends, October 2025; and the satellite view for
// where the two skylights and the two ways in are, which is how it's known to run at the building's own angle and not square to the map.
// Known: what's where in the walkway and the courtyard, the colours, the paving, the glass partition. Estimated: every size, to 30 cm or so. Hardly seen: the front half,
// past the partition, so it has its skylight, the two shops beside it and nothing made up. The way through the partition and the front doors are wider than the real ones,
// so you can walk through them.
//
// u: metres across, east from the middle of the way in; w: metres in from the car park's wall; h: over the floor.
export const R = [80.6, -5.574], D = [-0.1471, 0.9891];
export const at = (u, w) => [R[0] + D[1] * u + D[0] * w, R[1] - D[0] * u + D[1] * w];   // the town centre's own metres (INV_TOWN)
const line = (x0, z0, x1, z1) => u => { const s = (z1 - z0) / (x1 - x0), [x, z] = at(u, 0); return (z0 + (x - x0) * s - z) / (D[1] - D[0] * s); };
export const back = line(47.86, -10.93, 93.9, -3.4), front = line(66.8, 28.8, 83.5, 30.8);   // how far in the two outside walls are, at u

// the way through, as the walls either side of it (INV_TOWN.b has the same corners): north to south
export const WEST = [[-1.4, back(-1.4)], [-1.4, 8.6], [-6, 8.6], [-6, 17.6], [-1.4, 17.6], [-1.4, 18.5], [-3.4, 18.5], [-3.4, 34.9], [-2.25, 34.9], [-2.25, front(-2.25)]];
export const EAST = [[1.8, back(1.8)], [1.8, 8.7], [2.3, 8.7], [2.3, 18.5], [1.2, 18.5], [1.2, 34.9], [.55, 34.9], [.55, front(.55)]];
export const CEIL = 3.2, HIGH = 4.3, ROOF = 5.02;              // the walkway's ceiling, the courtyard's, and the roof
export const SKY = [[-4.3, -1.5, 9.6, 16], [-3.2, .2, 22.5, 27.6]];   // the skylights: over the courtyard, and over the front half
const SCREEN = [-1.85, 12.4, 15.2];                             // the timber screen between the courtyard and the walkway: u, and from w to w
// what you can't walk through: [u0, u1, w0, w1]
export const SOLID = { pier: [-2, -1.4, 16.9, 17.6], bed: [-1.95, -1.15, 12.3, 15.3], table: [-4.8, -3.6, 10.4, 12.8], marble: [-4.6, -3.8, 14.5, 15.3], bench: [-5.1, -2.7, 8.62, 9.1], bar: [-2.05, -1.55, 9.2, 10.5],
  pots: [-5.95, -5.25, 8.65, 9.35], pot: [-2.6, -2.1, 8.65, 9.05], round: [-1.1, -.4, 6.4, 7.1], flowers: [-1.38, -.95, 4.6, 5.9], chairs: [-1.38, -.8, 1.5, 2.9], board: [1.2, 1.75, 4.95, 5.35], sign: [1.75, 2.25, 15.9, 16.3],
  glass: [.4, 2.3, 18.38, 18.5], doorW: [-2.25, -1.85, 35.3, 35.4], doorE: [.15, .55, 35.3, 35.4] };
export const WALK = [[.35, -1.5], [.35, 16.6], [-.5, 17.9], [-.5, 19.2], [-.85, 21], [-.85, 37]];   // the way you'd walk it, for the tests
export const COURT = [[.35, 11.5], [-2.7, 11.5], [-2.7, 13.6], [-2.7, 16.1], [.35, 16.1]];           // and round the courtyard

// whether a spot's in the way through or the courtyard
export const inside = (u, w) => w >= back(u) && w <= front(u) && (w < 18.5 ? u < (w < 8.7 ? 1.8 : 2.3) && (u > -1.4 || w > 8.6 && w < 17.6 && u > -6) : w < 34.9 ? u > -3.4 && u < 1.2 : u > -2.25 && u < .55);

const MAROON = 0x742a3a, BLACK = 0x1b1c1e, WHITE = 0xeeece5, TIMBER = 0x9b7b57, OLD = 0x8d7a68, LIGHTS = [[.2, 4.4], [.2, 8.4], [.2, 12.4], [.4, 16.4], [-1, 20.6], [-1, 30], [-1, 33.4]];

// how light it is somewhere in there: the two ways in, the two skylights, the ceiling lights
export const light = (u, w, h = 1.5) => { const g = (a, b, su, sw) => Math.exp(-((u - a) ** 2 / (2 * su * su) + (w - b) ** 2 / (2 * sw * sw)));
  let L = .5 + .3 * Math.exp(-Math.max(0, w) / 4) + .3 * Math.exp(-Math.max(0, 35.6 - w) / 3.2) + .42 * g(-3, 12.8, 2.9, 3.4) + .36 * g(-1.5, 25, 2.6, 3); for (const [a, b] of LIGHTS) L += .12 * g(a, b, 1.6, 1.6);
  return Math.min(1.04, L) * (h < .7 ? .84 + .16 * Math.max(0, h) / .7 : 1); };

// ---- the pictures, all drawn here: bricks, pavers, and one sheet of windows, signs and boards
const SHEET = { larder: [0, 0, 288, 256], script: [288, 0, 96, 256], clippers: [384, 0, 256, 256], deli: [640, 0, 256, 256], frost: [896, 0, 128, 256], olive: [0, 256, 128, 256], boards: [128, 256, 128, 256], square: [256, 256, 256, 256],
  chalk: [512, 256, 96, 160], notice: [608, 256, 96, 160], door: [704, 256, 96, 256], dresses: [800, 256, 224, 128], store: [800, 384, 224, 128], curtain: [512, 416, 192, 96] };
function pictures() {
  let seed = 10; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const make = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); return c; }, shade = (g, a, x, y, w, h) => { g.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`; g.fillRect(x, y, w, h); };
  const bricks = make(512, 256, g => { g.fillStyle = "#a99f91"; g.fillRect(0, 0, 512, 256); const B = ["#80503f", "#74483b", "#8f5f4b", "#654036", "#855343", "#9a6b54", "#5a3b33", "#7a4c3e"], H = 256 / 12;
    for (let r = 0; r < 12; r++) for (let i = -1; i < 8; i++) { const x = i * 64 + (r % 2 ? 32 : 0), k = r * 8 + (i + 8) % 8, c = B[(k * 5 + (k >> 2) * 3 + r) % 8]; for (const q of [x, x + 512]) { g.fillStyle = c; g.fillRect(q + 1.5, r * H + 1.4, 61, H - 2.8); shade(g, .07, q + 1.5, r * H + 1.4, 61, 1.5); shade(g, -.13, q + 1.5, (r + 1) * H - 3, 61, 1.6); } }
    for (let i = 0; i < 900; i++) shade(g, rnd() > .5 ? .06 : -.09, rnd() * 512, rnd() * 256, 1 + rnd() * 4, 1 + rnd() * 2); });
  const pavers = make(512, 512, g => { g.fillStyle = "#6c6f67"; g.fillRect(0, 0, 512, 512); const P = ["#92968a", "#8b8f84", "#999c90", "#868b81", "#949587", "#8e9489"];
    for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { const x = i * 128 + (r % 2 ? 64 : 0), c = P[(r * 7 + (i + 4) % 4 * 5) % 6]; for (const q of [x, x + 512]) { g.fillStyle = c; g.fillRect(q + 1.2, r * 64 + 1.2, 125.6, 61.6); shade(g, .05, q + 1.2, r * 64 + 1.2, 125.6, 1.4); } }
    for (let i = 0; i < 1500; i++) shade(g, rnd() > .55 ? .05 : -.06, rnd() * 512, rnd() * 512, 2 + rnd() * 9, 1 + rnd() * 3); });
  const sheet = make(1024, 512, g => { const on = (k, f) => { const [x, y, w, h] = SHEET[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); }, box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const say = (t, x, y, font, c, spread = 0) => { g.fillStyle = c; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; if (!spread) { g.fillText(t, x, y); return; } const n = t.length - 1; [...t].forEach((q, i) => g.fillText(q, x + (i - n / 2) * spread, y)); };
    const sheen = (w, h) => { g.fillStyle = "rgba(255,255,255,.08)"; g.beginPath(); g.moveTo(w * .55, 0); g.lineTo(w * .8, 0); g.lineTo(w * .35, h); g.lineTo(w * .1, h); g.fill(); };
    const oval = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    on("larder", (w, h) => { box(0, 0, w, h, "#232528"); say("THE", w / 2, 40, "500 20px Arial, sans-serif", "#e9e8e4", 22); say("Larder.", w / 2, 116, "italic 76px 'Snell Roundhand', 'Brush Script MT', Georgia, serif", "#f3f2ee"); say("INVERLOCH", w / 2, 190, "500 24px Arial, sans-serif", "#e9e8e4", 21); say("CAFE   FOOD STORE   CATERING", w / 2, 218, "11px Arial, sans-serif", "#d8d7d2"); });
    on("script", (w, h) => { box(0, 0, w, h, "#25272a"); say("tl", w / 2, h / 2, "italic 120px 'Snell Roundhand', Georgia, serif", "#d9d9d6"); });
    // the barber's: a pale brick wall inside, round-topped mirrors, chairs, the name across the glass
    on("clippers", (w, h) => { box(0, 0, w, h, "#cbb193"); for (let r = 0; r < 16; r++) box(0, r * 11, w, 1, "rgba(120,90,60,.22)"); box(0, 176, w, 80, "#a98a63"); for (let i = 0; i < 5; i++) oval(28 + i * 50, 14 + (i % 2) * 9, 8, 3, "#fff3d6");
      for (const x of [50, 118, 186]) { g.fillStyle = "#c8963f"; g.beginPath(); g.arc(x, 92, 19, Math.PI, 0); g.lineTo(x + 19, 164); g.lineTo(x - 19, 164); g.fill(); g.fillStyle = "#4a3a30"; g.beginPath(); g.arc(x, 92, 16, Math.PI, 0); g.lineTo(x + 16, 162); g.lineTo(x - 16, 162); g.fill(); box(x - 15, 178, 32, 9, "#33261f"); box(x + 11, 150, 8, 32, "#3c2d24"); box(x - 2, 187, 5, 22, "#1d1a18"); oval(x, 211, 17, 4, "#1d1a18"); }
      oval(232, 170, 16, 24, "#4f5f39"); box(224, 188, 16, 22, "#d8cbb5"); say("COASTAL", w / 2, 128, "300 40px 'Century Gothic', Futura, Arial, sans-serif", "#fffaf0", 31); say("CLIPPERS & CUTS", w / 2, 160, "300 17px 'Century Gothic', Futura, Arial, sans-serif", "#fffaf0", 14.5); sheen(w, h); });
    // The Larder from its side: shelves of jars, an orange wall, the counter
    on("deli", (w, h) => { box(0, 0, w, h, "#3a2f29"); box(130, 20, 126, 90, "#b7502b"); for (let r = 0; r < 4; r++) { box(8, 58 + r * 36, 112, 3, "#17130f"); for (let i = 0; i < 11; i++) box(11 + i * 10, 44 + r * 36 + (i * 7 + r) % 5, 7, 14 - (i * 7 + r) % 5, ["#d8c9a4", "#8f3a2a", "#e8e2d2", "#5d7148", "#c79a3e"][(i * 3 + r) % 5]); }
      box(128, 132, 128, 40, "#cfd8d6"); for (let i = 0; i < 9; i++) oval(138 + i * 14, 160, 6, 5, ["#c98a3c", "#e6c98f", "#7a4a2b"][i % 3]); box(128, 172, 128, 84, "#4a4d4f"); box(128, 168, 128, 5, "#dcdcd8"); for (const x of [60, 150, 220]) oval(x, 12, 9, 3, "#fff0cc"); oval(228, 112, 15, 13, "#4f6b3a"); sheen(w, h); });
    on("frost", (w, h) => { box(0, 0, w, h, "#a9b3ae"); for (let i = 0; i < 40; i++) shade(g, rnd() > .5 ? .07 : -.04, rnd() * w, 0, 2 + rnd() * 12, h); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "rgba(255,255,255,.3)"); k.addColorStop(1, "rgba(60,70,68,.25)"); g.fillStyle = k; g.fillRect(0, 0, w, h); });
    on("olive", (w, h) => { for (let i = 0; i < 7; i++) { box(i * 18.3, 0, 18.3, h, ["#a7a27c", "#9b9771", "#b1ab86", "#a29c77"][i % 4]); box(i * 18.3, 0, 1.5, h, "#5f5b44"); } for (let i = 0; i < 90; i++) shade(g, rnd() > .5 ? .1 : -.1, rnd() * w, rnd() * h, 1.5, 6 + rnd() * 30); });
    on("boards", (w, h) => { const C = ["#8a5f3c", "#6f4a2f", "#a5774b", "#5b3f2c", "#bba98f", "#7c5536", "#94693f"]; for (let i = 0; i < 14; i++) { box(0, i * 18.3, w, 18.3, C[(i * 5 + 2) % 7]); box(0, i * 18.3, w, 1.6, "#2d2118"); } for (let i = 0; i < 130; i++) shade(g, rnd() > .55 ? .12 : -.13, rnd() * w, rnd() * h, 6 + rnd() * 34, 1.4); });
    // the square in the paving just inside: pavers laid corner on, a striped brick edge
    on("square", (w, h) => { box(0, 0, w, h, "#6c6f67"); g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); for (let r = -5; r < 5; r++) for (let i = -5; i < 5; i++) { g.fillStyle = ["#92968a", "#878c81", "#999c90"][(r * 3 + i + 30) % 3]; g.fillRect(i * 40 + 1, r * 40 + 1, 38, 38); } g.restore();
      const n = 26, s = w / n; for (let i = 0; i < n; i++) for (const [x, y] of [[i * s, 0], [i * s, h - s], [0, i * s], [w - s, i * s]]) { g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); box(x, y, s, s, "#c08a76"); g.strokeStyle = "#e2d2bd"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 2, y + s + 2); g.lineTo(x + s + 2, y - 2); g.stroke(); g.restore(); } });
    on("chalk", (w, h) => { box(0, 0, w, h, "#6b4b33"); box(6, 6, w - 12, h - 12, "#26292a"); say("Appointments", w / 2, 30, "italic 13px Georgia, serif", "#e9e8e2"); say("available", w / 2, 48, "italic 13px Georgia, serif", "#e9e8e2"); for (let i = 0; i < 6; i++) box(18 + (i % 2) * 5, 68 + i * 12, w - 40 - (i * 7) % 20, 1.6, "#bdbcb4"); });
    on("notice", (w, h) => { box(0, 0, w, h, "#3a3c3e"); box(4, 4, w - 8, h - 8, "#eceae4"); for (let i = 0; i < 9; i++) box(16, 20 + i * 14, w - 32 - (i * 11) % 26, i ? 2 : 6, "#5a5c5e"); });
    on("door", (w, h) => { box(0, 0, w, h, "#5b4f45"); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#c9b594"); k.addColorStop(.6, "#8c7a63"); k.addColorStop(1, "#4b4239"); g.fillStyle = k; g.fillRect(0, 0, w, h); box(12, 96, 24, 9, "#1f2022"); box(w - 14, 108, 5, 60, "#d5d7d8"); sheen(w, h); });
    on("dresses", (w, h) => { box(0, 0, w, h, "#4a4440"); box(8, 14, w - 16, 3, "#c9c5bd"); for (let i = 0; i < 13; i++) { const x = 18 + i * 15.6, c = ["#d9d2c4", "#4d6a86", "#b56a5c", "#eeeae0", "#6f8064", "#2f3b46", "#c49a55"][(i * 3) % 7]; g.fillStyle = c; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 7, 28); g.lineTo(x + 6, 84 + (i * 13) % 26); g.lineTo(x - 6, 84 + (i * 13) % 26); g.lineTo(x - 7, 28); g.fill(); } sheen(w, h); });
    on("store", (w, h) => { box(0, 0, w, h, "#3d4245"); for (let r = 0; r < 3; r++) { box(6, 38 + r * 36, w - 12, 3, "#c8ccce"); for (let i = 0; i < 17; i++) { const t = 12 + (i * 11 + r * 5) % 14; box(10 + i * 12.4, 38 + r * 36 - t, 9, t, ["#c33c33", "#e8e4da", "#3f6f9c", "#d9a93d", "#5b8a5a", "#7b5d8f"][(i * 5 + r) % 6]); } } sheen(w, h); });
    on("curtain", (w, h) => { box(0, 0, w, h, "#b9a659"); for (let i = 0; i < 24; i++) shade(g, i % 2 ? .1 : -.1, i * 8, 0, 8, h); sheen(w, h); }); });
  return { bricks, pavers, sheet };
}

// to: the town centre's metres to the model's. grid: the town's solid things
export function installArcade(THREE, m, { to, grid } = {}) {
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], bag = () => ({ P: [], C: [], U: [] }), brick = bag(), pave = bag(), art = bag(), solid = bag(), clear = bag(), over = bag(), col = new THREE.Color();
  const world = (u, w) => to(...at(u, w));
  // the floor: level across, falling to A'Beckett Street with the ground, a few centimetres over the paving at each end
  const N = 20, S = Array.from({ length: N + 1 }, (_, i) => { const w = -1 + i * 38 / N; return Math.max(...[-1.2, .5, 1.6].map(u => m.groundAt(...world(u, w)))) + .17 + .12 * Math.max(0, Math.min(1, w / 35.6)); });
  const floor = w => { const t = Math.max(0, Math.min(N - 1e-6, (w + 1) / 38 * N)), i = Math.floor(t); return S[i] + (S[i + 1] - S[i]) * (t - i); };
  const X = (u, w, h) => { const [x, z] = world(u, w); return [x, floor(w) + h, z]; };
  // four corners, each [u, w, h], as two triangles, as light as it is there (or k times that, or `own` for what shines by itself)
  const quad = (b, q, { hex = 0xffffff, k = 1, uv, own, base } = {}) => { col.setHex(hex); const c = [col.r, col.g, col.b], T = q.map(([u, w, h]) => base == null ? X(u, w, h) : [...((p) => [p[0], base + h, p[1]])(world(u, w))]), L = q.map(([u, w, h]) => own ?? light(u, w, h) * k);
    for (const i of [0, 1, 2, 0, 2, 3]) { b.P.push(...T[i]); b.C.push(c[0] * L[i], c[1] * L[i], c[2] * L[i]); if (uv) b.U.push(...uv[i]); } };
  // a flat stretch cut into pieces about `step` long, so the light falls across it. p(s, t): s and t from 0 to 1
  const sheetOf = (b, p, ls, lt, opt, uv, step = 1.3) => { const n = Math.max(1, Math.round(ls / step)), r = Math.max(1, Math.round(lt / step)); for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { const c = [[i / n, j / r], [(i + 1) / n, j / r], [(i + 1) / n, (j + 1) / r], [i / n, (j + 1) / r]]; quad(b, c.map(([s, t]) => p(s, t)), { ...opt, uv: uv && c.map(([s, t]) => uv(s, t)) }); } };
  // (3 cm longer at each end, so two that meet at an outside corner close it)
  const wall = (p, q, h0, h1, off = .03) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]) / off, a = p.map((v, i) => v - (q[i] - v) / e), z = q.map((v, i) => v + (v - p[i]) / e), l = Math.hypot(z[0] - a[0], z[1] - a[1]), nx = -(z[1] - a[1]) / l * off, nz = (z[0] - a[0]) / l * off, s0 = Math.abs(z[0] - a[0]) > Math.abs(z[1] - a[1]) ? a[0] : a[1], sg = Math.sign((z[0] - a[0]) + (z[1] - a[1])) || 1;
    sheetOf(brick, (s, t) => [a[0] + (z[0] - a[0]) * s + nx, a[1] + (z[1] - a[1]) * s + nz, h0 + (h1 - h0) * t], l, h1 - h0, {}, (s, t) => [(s0 + sg * l * s) / 1.92, (h0 + (h1 - h0) * t) / 1.032]); };
  const box = (u0, u1, w0, w1, h0, h1, hex, { own, k = 1, base, skip = "" } = {}) => { const o = f => ({ hex, own: own && own * f, k: k * f, base });
    if (!skip.includes("t")) quad(solid, [[u0, w0, h1], [u1, w0, h1], [u1, w1, h1], [u0, w1, h1]], o(1)); if (!skip.includes("b")) quad(solid, [[u0, w0, h0], [u1, w0, h0], [u1, w1, h0], [u0, w1, h0]], o(.55));
    for (const [c, f] of [[[[u0, w0], [u1, w0]], .82], [[[u0, w1], [u1, w1]], .86], [[[u0, w0], [u0, w1]], .92], [[[u1, w0], [u1, w1]], .76]]) quad(solid, [[...c[0], h0], [...c[1], h0], [...c[1], h1], [...c[0], h1]], o(f)); };
  const cut = k => { const [x, y, w, h] = SHEET[k], e = 1.2; return [(x + e) / 1024, (x + w - e) / 1024, 1 - (y + h - e) / 512, 1 - (y + e) / 512]; };
  // the four ways a wall can face, s along it, h up it, o out from it: e is the east wall, seen looking east, and so on. Left to right as you look at it
  const FACE = { e: U => (s, h, o) => [U - o, s, h], w: U => (s, h, o) => [U + o, s, h], n: W => (s, h, o) => [s, W + o, h], s: W => (s, h, o) => [s, W - o, h] }, FLIP = { w: 1, s: 1 };
  const picture = (side, where, s0, s1, h0, h1, name, { o = .055, own, k = 1, turn } = {}) => { const p = FACE[side](where), [a, b, c, d] = cut(name), [l, r] = !!FLIP[side] !== !!turn ? [b, a] : [a, b]; quad(art, [p(s0, h0, o), p(s1, h0, o), p(s1, h1, o), p(s0, h1, o)], { uv: [[l, c], [r, c], [r, d], [l, d]], own, k }); };
  const bar = (side, where, s0, s1, h0, h1, hex, out = .1) => { const p = FACE[side](where), a = p(s0, h0, .03), b = p(s1, h1, out); box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), h0, h1, hex); };
  // a window or a door in a brick wall: its picture, in a maroon frame, with its top lights
  const opening = (side, where, s0, s1, h0, h1, name, { panes = 1, top = 0, hex = MAROON, turn } = {}) => { const n = .07; picture(side, where, s0, s1, h0, h1, name, { turn, k: 1.05 });
    bar(side, where, s0 - n, s0, h0 - n, h1 + n, hex); bar(side, where, s1, s1 + n, h0 - n, h1 + n, hex); bar(side, where, s0, s1, h1, h1 + n, hex); bar(side, where, s0, s1, h0 - n, h0, hex); for (let i = 1; i < panes; i++) { const s = s0 + (s1 - s0) * i / panes; bar(side, where, s - .03, s + .03, h0, h1, hex, .085); }
    if (top) bar(side, where, s0, s1, top - .035, top + .035, hex, .09); };
  // small things stand level, on the floor where their middle is
  const thing = (u, w, turn = 0) => { const base = floor(w), c = Math.cos(turn), s = Math.sin(turn), P = (a, b) => [u + a * c - b * s, w + a * s + b * c];
    const bx = (a0, a1, b0, b1, h0, h1, hex, k = 1) => { const q = h => [[...P(a0, b0), h], [...P(a1, b0), h], [...P(a1, b1), h], [...P(a0, b1), h]], lo = q(h0), hi = q(h1); quad(solid, hi, { hex, k, base }); quad(solid, lo, { hex, k: k * .5, base }); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(solid, [lo[i], lo[j], hi[j], hi[i]], { hex, k: k * [.8, .9, .84, .76][i], base }); } };
    const round = (a, b, r0, r1, h0, h1, hex, n = 8, k = 1) => { const q = (i, r, h) => [...P(a + Math.cos(i * 2 * Math.PI / n) * r, b + Math.sin(i * 2 * Math.PI / n) * r), h]; for (let i = 0; i < n; i++) { quad(solid, [q(i, r0, h0), q(i + 1, r0, h0), q(i + 1, r1, h1), q(i, r1, h1)], { hex, k: k * (.78 + .2 * ((i * 3) % n) / n), base }); if (r1 > 0) quad(solid, [q(i, r1, h1), q(i + 1, r1, h1), q(i + 1, 0, h1), q(i, 0, h1)], { hex, k, base }); } };
    return { P, bx, round, base }; };

  // ---- the floor, the walls and the ceilings
  const deck = (u0, u1, w0, w1) => sheetOf(pave, (s, t) => { const a = typeof w0 === "function" ? w0(u0 + (u1 - u0) * s) : w0, b = typeof w1 === "function" ? w1(u0 + (u1 - u0) * s) : w1; return [u0 + (u1 - u0) * s, a + (b - a) * t, 0]; }, u1 - u0, 8, {}, (s, t) => { const a = typeof w0 === "function" ? w0(u0) : w0, b = typeof w1 === "function" ? w1(u0) : w1; return [(u0 + (u1 - u0) * s) / 1.8, (a + (b - a) * t) / 1.8]; });
  deck(-1.4, 1.8, back, 4.4); deck(-1.4, 1.8, 4.4, 8.7); deck(-1.4, 2.3, 8.7, 13.6); deck(-1.4, 2.3, 13.6, 18.5); deck(-6, -1.4, 8.6, 13); deck(-6, -1.4, 13, 17.6); deck(-3.4, 1.2, 18.5, 24); deck(-3.4, 1.2, 24, 29.5); deck(-3.4, 1.2, 29.5, 34.9); deck(-2.25, .55, 34.9, front);
  quad(art, [[-1.15, 1, .012], [1.55, 1, .012], [1.55, 3.7, .012], [-1.15, 3.7, .012]], { uv: (([a, b, c, d]) => [[a, d], [b, d], [b, c], [a, c]])(cut("square")) });
  // brick, every side that faces in. (in: which way round the corners go, so it stands 3 cm in front of the block's own walls)
  const top = (a, b) => [a, b].every(p => p[1] >= 8.5 && p[1] <= 17.7 && p[0] <= -1.3) && !(a[0] === -1.4 && b[0] === -1.4) ? HIGH : CEIL;
  for (let i = 0; i + 1 < WEST.length; i++) wall(WEST[i + 1], WEST[i], -.05, top(WEST[i], WEST[i + 1])); for (let i = 0; i + 1 < EAST.length; i++) if (i !== 3) wall(EAST[i], EAST[i + 1], -.05, CEIL);
  { const [a, b, c, d] = SOLID.pier; wall([b, c], [a, c], -.05, HIGH, .02); wall([b, d], [b, c], -.05, CEIL, .02); wall([a, c], [a, d], -.05, HIGH, .02); }
  const lid = (u0, u1, w0, w1, h) => sheetOf(solid, (s, t) => [u0 + (u1 - u0) * s, w0 + (w1 - w0) * t, h], u1 - u0, w1 - w0, { hex: WHITE, k: .9 });
  lid(-1.4, 1.8, back(0) + .05, 8.7, CEIL); lid(-1.4, 2.3, 8.7, 18.5, CEIL); const [A, B] = SKY;
  for (const [u0, u1, w0, w1] of [[-6, A[0], 8.6, 17.6], [A[1], -1.4, 8.6, 17.6], [A[0], A[1], 8.6, A[2]], [A[0], A[1], A[3], 17.6]]) lid(u0, u1, w0, w1, HIGH);
  for (const [u0, u1, w0, w1] of [[-3.4, B[0], 18.5, 34.9], [B[1], 1.2, 18.5, 34.9], [B[0], B[1], 18.5, B[2]], [B[0], B[1], B[3], 34.9]]) lid(u0, u1, w0, w1, CEIL); lid(-2.25, .55, 34.9, 35.5, CEIL);
  // over the courtyard's side of the walkway: the wall down from its high ceiling, a clear blind rolled down it, the maroon weight along the bottom
  sheetOf(solid, (s, t) => [-1.42, 8.6 + 9 * s, CEIL + (HIGH - CEIL) * t], 9, 1.1, { hex: WHITE, k: .86 }); box(-1.56, -1.5, 9.1, 16.8, 3.22, 4.24, 0x77777a, { k: .8 }); box(-1.6, -1.44, 9.1, 16.8, 3.02, 3.22, MAROON); box(-1.6, -1.46, 9.1, 16.8, 4.2, 4.28, BLACK);
  // the skylights: white sides up through the roof, maroon rafters to a ridge, glass; and the roof over the rest
  // (6 cm over the block's own roofs and 15 cm out over them, as those are big flat pieces and follow the ground only roughly: no slits between)
  const o = .15, cap = [[-1.4 - o, 1.8 + o, back, 8.6 - o], [-1.4, 2.3 + o, 8.6 - o, 18.5], [-6 - o, A[0], 8.6 - o, 17.6 + o], [A[1], -1.4, 8.6 - o, 17.6 + o], [A[0], A[1], 8.6 - o, A[2]], [A[0], A[1], A[3], 17.6 + o], [-3.4 - o, B[0], 18.5, 34.9 + o], [B[1], 1.2 + o, 18.5, 34.9 + o], [B[0], B[1], 18.5, B[2]], [B[0], B[1], B[3], 34.9 + o], [-2.25, .55, 34.9 + o, front]];
  const G = (u, w) => m.groundAt(...world(u, w)) - floor(w);  // (the block's roofs follow the ground, not this floor)
  for (const [u0, u1, a, b] of cap) { const f = (e, u) => typeof e === "function" ? e(u) : e; for (let i = 0; i < 3; i++) { const t0 = i / 3, t1 = (i + 1) / 3, c = [[u0, t0], [u1, t0], [u1, t1], [u0, t1]].map(([u, t]) => { const w = f(a, u) + (f(b, u) - f(a, u)) * t; return [u, w, ROOF + .12 + G(u, w)]; }); quad(over, c.reverse(), { hex: 0xb7b9b6, own: 1 }); } }
  for (const [[u0, u1, w0, w1], low] of [[A, HIGH], [B, CEIL]]) { const H = 5.5, mid = (u0 + u1) / 2, K = H + .62; for (const [a, b] of [[[u0, w0], [u1, w0]], [[u1, w0], [u1, w1]], [[u1, w1], [u0, w1]], [[u0, w1], [u0, w0]]]) sheetOf(solid, (s, t) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, low + (H - low) * t], Math.hypot(b[0] - a[0], b[1] - a[1]), 2, { hex: 0xf6f5f0, own: .97 });
    const n = Math.round((w1 - w0) / .8), t = .045; for (let i = 0; i <= n; i++) { const w = w0 + (w1 - w0) * i / n, p = Math.max(w0 + .03, w - t), q = Math.min(w1 - .03, w + t); for (const e of [u0, u1]) { quad(solid, [[e, p, H], [e, q, H], [mid, q, K], [mid, p, K]], { hex: MAROON, own: .95 }); for (const x of [p, q]) quad(solid, [[e, x, H - .1], [mid, x, K - .1], [mid, x, K], [e, x, H]], { hex: MAROON, own: .75 }); } }
    box(mid - .06, mid + .06, w0 - .02, w1 + .02, K - .12, K + .04, WHITE, { own: .95 }); for (const e of [u0, u1]) box(e - .05, e + .05, w0 - .05, w1 + .05, H - .06, H + .05, MAROON, { own: .9 });
    for (const e of [u0, u1]) quad(clear, [[e, w0, H + .02], [e, w1, H + .02], [mid, w1, K + .02], [mid, w0, K + .02]], { hex: 0xeaf3f6, own: 1 }); for (const w of [w0, w1]) quad(clear, [[u0, w, H + .02], [u1, w, H + .02], [mid, w, K + .02], [mid, w, K + .02]], { hex: 0xeaf3f6, own: 1 }); }
  for (const [u, w] of LIGHTS) { box(u - .32, u + .32, w - .32, w + .32, CEIL - .06, CEIL - .012, 0xf3f2ee, { own: .92, skip: "tb" }); quad(solid, [[u - .32, w - .32, CEIL - .06], [u + .32, w - .32, CEIL - .06], [u + .32, w + .32, CEIL - .06], [u - .32, w + .32, CEIL - .06]], { hex: 0xfff0c8, own: 1.12 }); }

  // ---- the way in from the car park: a maroon beam across, glass over it
  { const w = .35; box(-1.36, 1.76, w - .06, w + .06, 2.72, 2.9, MAROON, { own: .95 }); for (const u of [-1.32, .2, 1.72]) box(u - .04, u + .04, w - .04, w + .04, 2.9, CEIL, MAROON, { own: .85 }); }
  // the walkway's east side: a window, two doors, Coastal Clippers & Cuts' window, then where the wall steps back, two more shops
  opening("e", 1.8, .55, 1.65, .75, 2.9, "door", { panes: 1, top: 2.35 }); opening("e", 1.8, 2.25, 3.2, .06, 2.9, "door", { top: 2.2 }); opening("e", 1.8, 4, 4.9, .06, 2.9, "door", { top: 2.2, turn: true }); opening("e", 1.8, 5.55, 8.05, .72, 2.9, "clippers", { panes: 2, top: 2.45 });
  opening("e", 2.3, 9.5, 11.5, .72, 2.85, "curtain", { panes: 2, top: 2.4 }); opening("e", 2.3, 12.4, 13.3, .06, 2.85, "door", { top: 2.2 }); opening("e", 2.3, 14, 15.6, .72, 2.85, "frost", { panes: 2, top: 2.4 }); opening("e", 2.3, 16.7, 17.6, .06, 2.85, "door", { top: 2.2, turn: true });
  for (const [u, w, a, b] of [[1.38, 2.72, .38, .56], [1.36, 4.45, .34, .5]]) box(u - a, u + a, w - b, w + b, .004, .022, w < 4 ? 0x3c3d3e : 0xb98f5e, { skip: "b" });
  { const t = thing(1.47, 5.15, -.12), h = 1.02; for (const sg of [-1, 1]) { const p = [[-.27, sg * .2, .02], [.27, sg * .2, .02], [.27, sg * .03, h], [-.27, sg * .03, h]].map(([a, b, c]) => [...t.P(a, b), c]), [a, b, c, d] = cut("chalk"); quad(art, p, { base: t.base, uv: sg > 0 ? [[a, c], [b, c], [b, d], [a, d]] : [[b, c], [a, c], [a, d], [b, d]] }); } }
  { const t = thing(2, 16.1, -.1), h = .98; for (const sg of [-1, 1]) { const p = [[-.26, sg * .18, .02], [.26, sg * .18, .02], [.26, sg * .03, h], [-.26, sg * .03, h]].map(([a, b, c]) => [...t.P(a, b), c]), [a, b, c, d] = cut("notice"); quad(art, p, { base: t.base, uv: sg > 0 ? [[a, c], [b, c], [b, d], [a, d]] : [[b, c], [a, c], [a, d], [b, d]] }); } }
  // its west side: The Larder's own windows
  opening("w", -1.4, 1.9, 4.2, .72, 2.9, "deli", { panes: 3, top: 2.4 }); opening("w", -1.4, 5.7, 8, .72, 2.9, "deli", { panes: 3, top: 2.4, turn: true });

  // ---- the glass partition across the far end, with the way through it standing open
  { const w = 18.44, f = (u0, u1, h0, h1) => box(u0, u1, w - .04, w + .04, h0, h1, BLACK), p = (u0, u1, h0, h1) => { for (const s of ["n", "s"]) picture(s, w, u0, u1, h0, h1, "frost", { o: .012, k: 1.1 }); }; p(.4, 2.27, .06, 2.32); p(-1.37, 2.27, 2.38, 2.9);
    f(-1.37, 2.27, 2.32, 2.38); f(-1.37, 2.27, 2.9, 2.96); f(.4, 2.27, 0, .06); for (const u of [-1.37, .38, 1.32, 2.21]) f(u, u + .06, 0, 2.96); for (const u of [-.78, -.2, .85, 1.78]) f(u, u + .035, 2.38, 2.9); sheetOf(solid, (s, t) => [-1.4 + 3.7 * s, w, 2.96 + (CEIL - 2.96) * t], 3.7, .3, { hex: WHITE, k: .85 });
    // the door, folded back into the front half
    box(.42, .47, 18.52, 19.5, .02, .1, BLACK); box(.42, .47, 18.52, 19.5, 2.2, 2.28, BLACK); for (const x of [18.52, 19.42]) box(.42, .47, x, x + .08, .02, 2.28, BLACK); picture("e", .445, 18.6, 19.42, .1, 2.2, "frost", { o: 0 }); }

  // ---- the courtyard
  { // The Larder's black panel in its tall window, on the north side
    picture("n", 8.6, -5.1, -2.75, .72, 2.72, "larder", { k: 1.02 }); picture("n", 8.6, -5.1, -2.75, 2.79, 3.95, "frost", { k: .5 }); for (const [a, b, c, d] of [[-5.18, -5.1, .64, 4.03], [-2.75, -2.67, .64, 4.03], [-5.1, -2.75, .64, .72], [-5.1, -2.75, 2.72, 2.79], [-5.1, -2.75, 3.95, 4.03], [-3.96, -3.9, 2.79, 3.95]]) bar("n", 8.6, a, b, c, d, MAROON);
    // the west side: the window with its script, old boards, the sliding door on its rail
    picture("w", -6, 8.95, 10.15, .72, 2.5, "script", {}); for (const [a, b, c, d] of [[8.87, 8.95, .64, 2.58], [10.15, 10.23, .64, 2.58], [8.95, 10.15, .64, .72], [8.95, 10.15, 2.5, 2.58]]) bar("w", -6, a, b, c, d, MAROON);
    picture("w", -6, 10.35, 11.25, .02, 2.42, "boards", { o: .09 }); picture("w", -6, 11.25, 13.3, .04, 2.36, "olive", { o: .14 }); box(-5.97, -5.86, 13.3, 13.34, .04, 2.36, 0x6f6b50); bar("w", -6, 9.95, 13.7, 2.46, 2.74, 0xc9a83c, .12); bar("w", -6, 10.2, 13.6, 2.56, 2.62, BLACK, .16); for (const s of [11.6, 12.95]) bar("w", -6, s - .03, s + .03, 2.2, 2.6, BLACK, .19);
    // the timber frame, wound with fairy lights
    const pu = SCREEN[0], H = 2.62; for (const w of [9.3, 12.4, 15.2]) box(pu - .08, pu + .08, w - .08, w + .08, 0, H, OLD); box(pu - .07, pu + .07, 9, 16.9, H, H + .15, OLD); for (const w of [9.9, 11.5, 13.1, 14.7, 16.2]) box(-5.95, pu + .2, w - .07, w + .07, H + .15, H + .3, w % 2 > 1 ? OLD : 0xa69684);
    // the screen of old boards between the posts, and the garden bed along the walkway's side
    for (const [sd, o] of [["w", .02], ["e", .02]]) picture(sd, pu, SCREEN[1] + .08, SCREEN[2] - .08, .12, 1.18, "boards", { o }); box(pu - .05, pu + .05, SCREEN[1] + .08, SCREEN[2] - .08, 1.18, 1.23, OLD);
    { const [, u1, w0, w1] = SOLID.bed; box(pu + .05, u1 - .1, w0 + .1, w1 - .1, .1, .13, 0x4a382c, { skip: "b" }); for (let w = w0; w < w1 - .05; w += .235) box(u1 - .11, u1, w, w + .22, 0, .16, [0x84472f, 0x94543a, 0x77402d][Math.round(w * 9) % 3], { skip: "b" }); for (const w of [w0, w1 - .1]) box(pu + .08, u1 - .11, w, w + .1, 0, .16, 0x84472f, { skip: "b" }); }
    // bench under the panel, with a cushion
    box(-5.1, -2.7, 8.68, 9.08, .4, .46, 0x6d4a35); for (const u of [-5, -3.9, -2.85]) box(u, u + .06, 8.72, 9.04, 0, .4, 0x4d3527, { skip: "tb" }); { const t = thing(-2.98, 8.86, .25); t.bx(-.21, .21, -.08, .03, .46, .8, 0x9fb5a4); t.bx(-.17, .17, -.11, .06, .5, .76, 0x91aa97); } }
  const chair = (u, w, turn, metal, seat) => { const t = thing(u, w, turn); t.bx(-.18, .18, -.18, .18, .43, .47, seat); for (const [a, b] of [[-.17, -.17], [.14, -.17], [-.17, .14], [.14, .14]]) t.bx(a, a + .03, b, b + .03, 0, .43, metal); for (const a of [-.18, .15]) t.bx(a, a + .03, .15, .18, .47, .86, metal); t.bx(-.18, .18, .15, .18, .82, .87, metal); t.bx(-.06, .06, .155, .175, .47, .82, metal, .95); };
  { const t = thing(-4.2, 11.6); t.bx(-.5, .5, -1.15, 1.15, .72, .77, 0x202124, 1.15); for (const a of [-.44, .36]) for (const b of [-1.08, 1]) t.bx(a, a + .08, b, b + .08, 0, .72, 0x17181a); t.bx(-.05, .05, -.1, 0, .77, .86, 0xb5623a); t.bx(.12, .2, -.06, .04, .77, .92, 0xf0efec);
    for (const w of [10.85, 11.6, 12.35]) { chair(-5.02, w, Math.PI / 2, 0x1e1f21, 0xb08a5b); chair(-3.38, w, -Math.PI / 2, 0x1e1f21, 0xb08a5b); } for (const u of [-4.45, -3.95]) chair(u, 13.05, 0, 0x1e1f21, 0xb08a5b); }
  { const t = thing(-4.2, 14.9); t.bx(-.4, .4, -.4, .4, .72, .75, 0xe6e4de); t.round(0, 0, .03, .03, .04, .72, 0x222325, 6); t.round(0, 0, .24, .2, 0, .05, 0x222325, 8); for (const a of [-.1, .02]) t.bx(a, a + .07, -.05, .02, .75, .86, 0x26272a); chair(-3.5, 14.9, -Math.PI / 2, 0xeeeeea, 0xeeeeea); chair(-4.9, 14.95, Math.PI / 2 + .1, 0xeeeeea, 0xeeeeea); chair(-4.25, 15.65, .1, 0x1e1f21, 0xb08a5b); }
  // the bar along the frame, and its stools
  box(-2.05, -1.6, 9.35, 10.55, 1.02, 1.08, TIMBER); box(-1.98, -1.92, 10.4, 10.46, 0, 1.02, BLACK, { skip: "tb" }); for (const w of [9.65, 10.3]) { const t = thing(-2.42, w); t.round(0, 0, .19, .17, .7, .77, 0x17181a, 10); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) t.bx(a * .15 - .02, a * .15 + .02, b * .15 - .02, b * .15 + .02, 0, .7, 0xc29a66); t.bx(-.17, .17, -.17, .17, .22, .25, 0xb58f63); }
  // the walkway's own: a round table and its chairs, buckets of flowers on their stand, the spare chairs stacked by the way in
  { const t = thing(-.78, 6.75); t.round(0, 0, .34, .34, .71, .75, 0xa77c50, 12); t.round(0, 0, .03, .03, .04, .71, 0x222325, 6); t.round(0, 0, .22, .18, 0, .05, 0x222325, 8); t.bx(-.05, .03, -.04, .04, .75, .87, 0xefeeea); chair(-.8, 6.1, Math.PI, 0x1e1f21, 0xb08a5b); chair(-.75, 7.42, 0, 0xeeeeea, 0xeeeeea); }
  for (let i = 0; i < 6; i++) { const r = i % 2, t = thing(-1.24 + r * .2, 4.75 + (i >> 1) * .42 + r * .12), h = r ? 0 : .34; if (!r) t.bx(-.12, .12, -.2, .2, 0, .33, 0x2a2b2d); t.round(0, 0, .09, .115, h, h + .26, 0x1c1d1f, 7); for (let k = 0; k < 7; k++) { const a = k * .9, q = .05 + .07 * (k % 3) / 2, y = h + .3 + (k * 5 % 4) * .05, c = [Math.cos(a) * q, Math.sin(a) * q], s = .055; t.bx(c[0] - s, c[0] + s, c[1] - s, c[1] + s, y, y + .1, [0x9fc03a, 0x7da03a, 0xf0d23c, 0xc6d653, 0xefe9d6, 0x8fb13c, 0xf3b93a][(k + i) % 7]); } }
  for (const [w, n] of [[1.85, 5], [2.5, 4]]) for (let i = 0; i < n; i++) { const t = thing(-1.08 + i * .02, w - i * .03, Math.PI / 2); t.bx(-.24, .24, -.22, .22, .4 + i * .085, .45 + i * .085, 0x2c313b); t.bx(-.24, .24, .19, .24, .45 + i * .085, .84 + i * .085, 0x2c313b); if (!i) for (const [a, b] of [[-.22, -.2], [.19, -.2], [-.22, .18], [.19, .18]]) t.bx(a, a + .03, b, b + .03, 0, .4, 0x9a9da0); }

  // ---- what grows there: umbrella trees in black pots, low shrubs in the bed
  let seed = 7; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const LEAF = [0x3f6b33, 0x4e7d3b, 0x5f8f45, 0x36602e, 0x6f9d4c];
  const plant = (u, w, tall, wide, n, pot = .24) => { const t = thing(u, w); if (pot) t.round(0, 0, pot * .8, pot, 0, .42, 0x202124, 9); for (let i = 0; i < 3 && pot; i++) t.bx(-.05 + i * .04, -.03 + i * .04, -.02 + i * .02, i * .02, .4, tall * .75, 0x6a563f);
    for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = wide * Math.sqrt(rnd()), h = (pot ? .62 : .2) + (tall - (pot ? .62 : .2)) * rnd(), cu = Math.max(-5.9, u + Math.cos(a) * r), cw = Math.max(pot && w < 9.5 ? 8.72 : 0, w + Math.sin(a) * r), hex = LEAF[i % 5], s = (pot ? .17 : .09) * (.8 + rnd() * .5), k = .72 + .4 * (h / tall), n2 = pot ? 6 : 4;
      for (let j = 0; j < n2; j++) { const b = j * 6.28 / n2 + a, c = Math.cos(b), d = Math.sin(b), e = .3; quad(solid, [[cu, cw, h], [cu + (c * .55 - d * e) * s, cw + (d * .55 + c * e) * s, h - .15 * s], [cu + c * s, cw + d * s, h - .55 * s], [cu + (c * .55 + d * e) * s, cw + (d * .55 - c * e) * s, h - .15 * s]], { hex, k: k * (j % 2 ? 1 : .86), base: t.base }); } } };
  plant(-5.55, 9.05, 1.95, .5, 42); plant(-2.32, 8.95, 1.7, .36, 26, .2); plant(-2.4, 17.2, 1.6, .34, 20, .2); for (let w = 12.7; w < 15.1; w += .42) plant(-1.5, w, .42, .17, 7, 0);
  // the lights over it: strings between the beams, fairy lights along them, bulbs hanging
  { const thread = (a, b, sag, n, r = .006, hex = 0x26241f) => { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)]; if (p) quad(solid, [[p[0], p[1], p[2] - r], [q[0], q[1], q[2] - r], [q[0], q[1], q[2] + r], [p[0], p[1], p[2] + r]], { hex, k: 1 }); p = q; } };
    const glow = (u, w, h, s, hex, own = 1.15) => { quad(solid, [[u - s, w, h], [u, w - s, h], [u + s, w, h], [u, w + s, h]], { hex, own }); quad(solid, [[u - s, w, h], [u, w, h - s], [u + s, w, h], [u, w, h + s]], { hex, own }); quad(solid, [[u, w - s, h], [u, w, h - s], [u, w + s, h], [u, w, h + s]], { hex, own }); };
    for (let k = 0; k < 9; k++) { const w = 9.4 + k * .84, s = .1 + rnd() * .14; thread([-5.9, w, 2.86], [-1.9, w + .3, 2.8], s, 8); for (let i = 1; i < 12; i++) { const t = i / 12; glow(-5.9 + 4 * t, w + .3 * t, 2.86 - .06 * t - s * 4 * t * (1 - t) - .01, .013, 0xffd98a); } }
    for (const [w0, w1] of [[9.9, 13.1], [13.1, 16.2]]) for (const u of [-5.1, -3.9, -2.7]) { thread([u, w0, 2.74], [u, w1, 2.74], .22, 8, .009, 0x1a1a1b); for (let i = 1; i < 6; i++) { const t = i / 6, w = w0 + (w1 - w0) * t, h = 2.74 - .88 * t * (1 - t); box(u - .02, u + .02, w - .02, w + .02, h - .08, h, 0x1a1a1b, { skip: "t" }); glow(u, w, h - .13, .045, 0xf3e7c4, 1.05); } }
    for (const w of [12.55, 15.05]) { thread([SCREEN[0] - .16, w, 2.6], [SCREEN[0] - .16, w, 2.28], 0, 1, .012, 0xb08d57); box(SCREEN[0] - .19, SCREEN[0] - .13, w - .03, w + .03, 2.2, 2.28, 0x1a1a1b); glow(SCREEN[0] - .16, w, 2.12, .07, 0xffb347, 1.2); } }

  // ---- the front half: the shops either side of it, and the glass doors onto A'Beckett Street
  opening("w", -3.4, 28, 31.6, .72, 2.75, "dresses", { panes: 3, top: 2.4 }); opening("w", -3.4, 32.5, 33.4, .06, 2.75, "door", { top: 2.2 }); opening("e", 1.2, 28.6, 31.4, .72, 2.75, "store", { panes: 2, top: 2.4 }); opening("e", 1.2, 32.4, 33.3, .06, 2.75, "door", { top: 2.2, turn: true });
  { const w = 35.35, f = (u0, u1, h0, h1) => box(u0, u1, w - .045, w + .045, h0, h1, MAROON); f(-2.22, .52, 2.4, 2.5); f(-2.22, .52, 2.98, 3.06); for (const u of [-2.22, -1.89, .13, .45]) f(u, u + .06, 0, 2.4); for (const u of [-2.22, -1.55, -.88, -.21, .45]) f(u, u + .05, 2.5, 2.98); for (const [a, b] of [[-2.16, -1.89], [.19, .45]]) { f(a, b, 0, .08); quad(clear, [[a, w, .08], [b, w, .08], [b, w, 2.4], [a, w, 2.4]], { hex: 0xdce8ea, own: .9 }); } quad(clear, [[-2.17, w, 2.5], [.47, w, 2.5], [.47, w, 2.98], [-2.17, w, 2.98]], { hex: 0xdce8ea, own: .9 }); }

  const pics = pictures(), plain = M => { M.castShadow = M.receiveShadow = false; }, part = (b, more) => ({ positions: new Float32Array(b.P), colors: new Float32Array(b.C), ...(b.U.length ? { uvs: new Float32Array(b.U) } : {}), unlit: true, doubleSide: true, matrix: ID, onMesh: plain, ...more });
  // (nothing in here is lit by the sun, or it'd be the green of the grass on the ceilings: how light it is was worked out above. Only the roof is, and it keeps the sun off
  // the footpath out the front)
  m.addParts([{ positions: new Float32Array(over.P), colors: new Float32Array(over.C), roughness: .85, doubleSide: true, matrix: ID, onMesh: M => { M.castShadow = M.receiveShadow = true; } }, part(brick, { map: pics.bricks }), part(pave, { map: pics.pavers }), part(art, { map: pics.sheet }), part(solid), part(clear, { opacity: .2, onMesh: M => { plain(M); if (M.material) M.material.depthWrite = false; } })]);
  if (grid) for (const [u0, u1, w0, w1] of Object.values(SOLID)) grid.polygon([[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([u, w]) => world(u, w)));
  // how high the floor is at a spot in the model's metres, or null outside the arcade (for your feet, and the people walking about)
  const c0 = to(0, 0), c1 = to(100, 100), kx = (c1[0] - c0[0]) / 100, kz = (c1[1] - c0[1]) / 100;
  const floorAt = (x, z) => { const a = (x - c0[0]) / kx - R[0], b = (z - c0[1]) / kz - R[1]; if (a < -10 || a > 3 || b < -2 || b > 37) return null; const u = a * D[1] - b * D[0], w = a * D[0] + b * D[1]; return inside(u, w) ? floor(w) : null; };
  return { floor, floorAt, triangles: [brick, pave, art, solid, clear, over].reduce((n, b) => n + b.P.length / 9, 0) };
}
