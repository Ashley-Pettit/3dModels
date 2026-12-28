// The wreck of the Amazon, off the surf beach (Ash, 27 December 2026: "Research the sunken ship near Inverloch surf beach. Add it. Add an info button"). A wooden three-masted barque, 40 m long and
// 7.8 m wide, driven ashore on 15 December 1863. The info button and what it says are in inverloch-landmarks.mjs ("The wreck of the Amazon").
//
// Where: the middle of her is 38.64874 S 145.69653 E, and she's 28.5 m long and side on to the beach. Heritage Victoria and Flinders University measured that in November 2018 (The Amazon (1863) Shipwreck
// Project, January 2019, CC BY 4.0), with a hand-held GPS that's good to about 3 m. It's between the tide marks, so the town's tide covers her and uncovers her.
// What's there: "ballast stones and wooden frames", the same report says. How the timbers look is off the Amazon 1863 Project's eight photos of 11 October 2025, the last time any of her was out of the
// sand: thick oak ribs leaning side by side, worn into ridges, black where they're wet and brown where they've dried, and lumps of rusted iron. None of those photos is in the repo.
//
// Guesses: which ribs stand and how high, the planks still on them, how the stones lie, and the timbers lying about. Nobody has published a plan of this part of her.
// Not here: her bow. It broke off, a storm floated it 60 to 70 m along the beach in September 2024, and since September 2026 it's been under the new dune (surf_beach.py).
//
// Metres: x east, z south, y up. On her: s along from her middle (to the east, the surf club's way), v across (out to sea).
// One piece and one small picture, made as the town opens. In play, `frame` only picks whether you're near enough to draw it. It listens for nothing and fetches nothing.
import { paint } from "./inverloch-kit.mjs?v=12";

export const WRECK = { x: -2914.3, z: 1303.2, turn: -.419, long: 28.5, wide: 7.2 }, SEEN = 800;   // (SEEN: how far off she's drawn)
const C = Math.cos(WRECK.turn), S = Math.sin(WRECK.turn), HALF = WRECK.long / 2;
export const at = (s, v) => [WRECK.x + C * s - S * v, WRECK.z + S * s + C * v];
// half her width: a little narrower at both ends, more so at the west one
export const half = s => { const q = s / HALF; return WRECK.wide / 2 * (1 - (q < 0 ? .4 : .14) * q * q); };
// round the outside of her, for what you can't walk through
const ENDS = [-HALF - .3, -10, -5, 0, 5, 10, HALF + .3]; export const RING = [...ENDS.map(s => at(s, -half(s) - .55)), ...[...ENDS].reverse().map(s => at(s, half(s) + .55))];

// how high the ribs stand down each side, along her: [s, metres]. The beach side's stands higher, and the surf has broken the other
const HIGH = { beach: [[-14.3, .4], [-11, .8], [-8, 1.15], [-5.4, .8], [-3.4, .2], [-1.6, 0], [.4, .5], [3.4, 1], [6.6, 1.2], [9, .66], [11.4, .95], [14.3, .5]], sea: [[-14.3, .2], [-10.4, .5], [-7, .72], [-4.4, .4], [-1.8, 0], [1.6, .1], [4.4, .55], [7.6, .78], [10.4, .34], [14.3, .12]] };
const along = (L, s) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < s) i++; const [a, b] = [L[i], L[i + 1]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };

// ---- the picture: old wood down the left three quarters (its grain runs up it, and it meets itself top and bottom), and rust and stone down the right
const PX = 256, TILE = 1.28, WOOD = .75;   // (256 pixels to 1.28 m)
export function grain(px = PX) {
  let seed = 1863; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d", globalThis.anOnce), k = px / 256, wood = px * WOOD;
  g.fillStyle = "#b9b2aa"; g.fillRect(0, 0, px, px); g.lineCap = "round"; g.save(); g.beginPath(); g.rect(0, 0, wood, px); g.clip();
  // (each line wanders a whole number of times on the way up, so it's in the same place at the top as at the foot)
  const line = (x, wide, hex, sway, turns, from = 0, to = 1) => { g.strokeStyle = hex; g.lineWidth = wide * k; g.beginPath(); for (let i = 0; i <= 24; i++) { const t = from + (to - from) * i / 24; g.lineTo((x + Math.sin(t * 6.2832 * turns + x) * sway) * k, t * px); } g.stroke(); };
  for (let i = 0; i < 150; i++) line(rnd() * 192, .8 + rnd() * 2.2, ["#8f877f", "#a39a90", "#cfc8be", "#ddd6cb", "#7a726b"][i % 5], 1 + rnd() * 2.4, 1 + i % 2);
  for (let i = 0; i < 26; i++) { const a = rnd() * .7; line(rnd() * 192, 1.4 + rnd() * 3.2, i % 3 ? "#3c3734" : "#57504b", 1 + rnd() * 2.6, 1 + i % 2, a, a + .12 + rnd() * .3); }   // (the deep cracks)
  for (let i = 0; i < 7; i++) line(4 + i * 27 + rnd() * 9, 2.2, "#46403c", 2.2, 1);
  for (let i = 0; i < 5; i++) { const x = (14 + rnd() * 164) * k, y = (20 + rnd() * 216) * k; for (const [r, hex] of [[6, "#8d857c"], [4, "#5d5650"], [2, "#2f2b29"]]) { g.fillStyle = hex; g.beginPath(); g.ellipse(x, y, r * .7 * k, r * 1.5 * k, 0, 0, 6.3); g.fill(); } } g.restore();
  // (stones packed together, each a shade of its own and lit from above; what's near the top is drawn again under the foot, so it meets itself)
  g.save(); g.beginPath(); g.rect(wood, 0, px - wood, px); g.clip(); g.fillStyle = "#5e5953"; g.fillRect(wood, 0, px, px); for (let i = 0; i < 420; i++) { const v = Math.floor(120 + rnd() * 110), r = (2.2 + rnd() * rnd() * 6) * k, x = wood + rnd() * (px - wood), y = rnd() * px, a = rnd() * 3; for (const Y of [y, y - px, y + px]) for (const [d, q, w] of [[0, 1, .5], [-.12, .84, 1], [-.3, .5, 1.12]]) { const h = Math.min(255, Math.floor(v * w)); g.fillStyle = `rgb(${h},${h},${Math.floor(h * .97)})`; g.beginPath(); g.ellipse(x, Y + d * r, r * q, r * q * .8, a, 0, 6.3); g.fill(); } } g.restore();
  return c;
}

const LIFT = 3.2, MEAN = .62, lin = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
const OAK = [0x51453a, 0x3d352f, 0x5f4f40, 0x35302c, 0x493d34, 0x6b5a48], WET = 0x24211f, PINE = [0x675747, 0x54483c, 0x73624f], RUST = [0x6e3d20, 0x4d2b25, 0x86582a, 0x5a3423], STONE = [0x66635b, 0x78736a, 0x53524e, 0x857e70, 0x6c675a], WEED = [0x3c3118, 0x4a3b1e, 0x2f2713], GREEN = 0x3d4a28;

// All of her as one piece. `ground` is the height of the sand at a spot; small: fewer stones and plainer ribs, for a phone
export function build(ground, { small = false } = {}) {
  let seed = 27121863; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, span = (a, b) => a + rnd() * (b - a), pick = L => L[Math.floor(rnd() * L.length)], P = [], U = [], K = [], had = new Map();
  // a colour as it is in the photos, worked back out of the town's light for the way a face lies (0 upright, 8 flat)
  const tone = (hex, k, up) => { const key = hex * 4096 + Math.round(k * 32) * 16 + up; let t = had.get(key); if (!t) had.set(key, t = paint(lin(hex).map(v => v * Math.round(k * 32) / 32), up / 8, LIFT * MEAN).map(v => Math.min(1, v / LIFT / MEAN))); return t; };
  // three corners, each [x, y, z, its colour, how bright], anticlockwise from outside
  const tri = (a, b, c, ua, ub, uc) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); if (l < 1e-7) return; const up = Math.round(Math.abs(n[1]) / l * 8); for (const [p, q] of [[a, ua], [b, ub], [c, uc]]) { P.push(p[0], p[1], p[2]); U.push(q[0], q[1]); K.push(...tone(p[3], p[4], up)); } };
  const spot = (s, v, y) => { const [x, z] = at(s, v); return [x, y, z]; }, sand = (s, v) => ground(...at(s, v));

  // ---- a length of old timber: rings of corners, [middle, how far along her and across her its section is turned out, how big], joined up, with a worn end on the last one (and the first, if `both`).
  // Its section is a square with uneven corners. `hue(j)`: the colour and brightness of ring j
  const SECT = small ? [[-.5, -.36], [.3, -.5], [.5, .16], [.06, .5], [-.46, .4]] : [[-.5, -.3], [-.26, -.5], [.4, -.46], [.5, .12], [.24, .5], [-.44, .42]];
  const timber = (rings, wide, deep, hue, { worn = .1, both = false } = {}) => { const flip = rnd() < .5 ? -1 : 1, n = SECT.length, w = SECT.map(() => span(.86, 1.12)), v0 = rnd(), R = rings.map(([c, a, b, k], j) => SECT.map(([p, q], i) => { const o = j === rings.length - 1 || (both && !j) ? 1 : 0, e = o * (rnd() - .35) * worn * (j ? 1 : -1), d = rings[Math.min(j + 1, rings.length - 1)][0], f = rings[Math.max(0, j - 1)][0], L = Math.hypot(d[0] - f[0], d[1] - f[1], d[2] - f[2]) || 1;
      return [0, 1, 2].map(h => c[h] + a[h] * p * flip * wide * k * w[i] + b[h] * q * deep * k * w[(i + 2) % n] + (d[h] - f[h]) / L * e).concat(hue(j)); }));
    let run = 0; const V = rings.map(([c], j) => { if (j) { const p = rings[j - 1][0]; run += Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]); } return v0 + run / TILE; });
    // (which way round the corners go, so that every face looks out)
    const [c0, a, b] = rings[0], d = rings[1][0].map((v, h) => v - c0[h]), turn = ((a[1] * b[2] - a[2] * b[1]) * d[0] + (a[2] * b[0] - a[0] * b[2]) * d[1] + (a[0] * b[1] - a[1] * b[0]) * d[2]) * flip > 0, face = (p, q, r, x, y, z) => turn ? tri(p, q, r, x, y, z) : tri(p, r, q, x, z, y);
    for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, l = Math.hypot(...[0, 1, 2].map(h => R[0][i2][h] - R[0][i][h])) / TILE, u0 = rnd() * Math.max(0, WOOD - l - .01), u1 = u0 + Math.min(l, WOOD - .01); for (let j = 0; j + 1 < R.length; j++) { face(R[j][i], R[j][i2], R[j + 1][i2], [u0, V[j]], [u1, V[j]], [u1, V[j + 1]]); face(R[j][i], R[j + 1][i2], R[j + 1][i], [u0, V[j]], [u1, V[j + 1]], [u0, V[j + 1]]); } }
    // (an end: a fan from a point a little proud of it, or sunk)
    for (const j of both ? [0, R.length - 1] : [R.length - 1]) { const q = R[j], m = [0, 1, 2].map(h => q.reduce((t, p) => t + p[h], 0) / n), e = span(-.03, .07) * (j ? 1 : -1), o = rings[Math.min(j + 1, rings.length - 1)][0], f = rings[Math.max(0, j - 1)][0], L = Math.hypot(...o.map((v, h) => v - f[h])) || 1, mid = m.map((v, h) => v + (o[h] - f[h]) / L * e).concat(hue(j)), u = span(.1, WOOD - .16), v = rnd(); for (let i = 0; i < n; i++) { const p = q[i], r = q[(i + 1) % n]; (j ? face : (x, y, z, ...t) => face(x, z, y, t[0], t[2], t[1]))(mid, p, r, [u, v], [u + SECT[i][0] * .2, v + SECT[i][1] * .2], [u + SECT[(i + 1) % n][0] * .2, v + SECT[(i + 1) % n][1] * .2]); } } };
  const HER = [C, 0, S], OUT = [-S, 0, C];   // (along her, and across her)

  // ---- the ribs, in pairs down each side, leaning out. Those at the east end, where the bow came away, stand shoulder to shoulder and lean along her, as the bow's do in the photos
  const stood = []; for (const [side, dir] of [["beach", -1], ["sea", 1]]) for (let s = -HALF + .2, i = 0; s < HALF - .1; i++) { const close = side === "beach" && s > 9.6, w = span(.26, .38), deep = span(.25, .36), most = along(HIGH[side], s), h = most * span(.5, 1.12) * (rnd() < .14 ? .4 : 1), here = s; s += close ? w + .05 : i % 2 ? w + span(.2, .44) : w + .05; if (h < .09 || !close && rnd() < .06) continue;
    const out = span(.2, .56), tip = close ? .58 + rnd() * .14 : span(-.2, .24), v = dir * half(here), y = sand(here, v), hex = pick(OAK), k = span(.8, 1.15), bend = span(-.05, .12), P3 = q => spot(here + tip * q, v + dir * (out * q + bend * q * q), y + q), twist = span(-.25, .25), a = [HER[0] + OUT[0] * twist, 0, HER[2] + OUT[2] * twist], b = [OUT[0] - HER[0] * twist, 0, OUT[2] - HER[2] * twist];
    // (down in the sand, then up to where it starts to go, then its tip)
    const steps = [[-.35, 1.06], ...(h > .5 && !small ? [[h * .52, 1], [h * .86, .88]] : h > .3 ? [[h * .8, .96]] : []), [h, h > .3 ? span(.56, .86) : .9]], off = [span(-.09, .09), span(-.08, .08)]; timber(steps.map(([q, f], j) => { const c = P3(q); return [j === steps.length - 1 ? c.map((t, i) => t + (a[i] * off[0] + b[i] * off[1]) * Math.min(1, h * 1.6)) : c, a, b, f]; }), w, deep, j => j ? [hex, k * (.74 + .4 * steps[j][0] / h)] : [WET, 1], { worn: .12 + h * .2 }); stood.push([here, dir, h, v, y, out]); }

  // ---- what's left of her planking, on the outside of the ribs: strakes a hand's breadth apart, broken off at both ends
  for (const [dir, s0, s1, low, wide] of [[-1, -12.2, -5.9, .06, .27], [-1, -10.4, -6.6, .38, .26], [-1, 2.2, 9.3, .05, .28], [-1, 4.1, 8.2, .37, .27], [1, -9.7, -5.2, .03, .26], [1, 4.2, 9.4, .05, .27]]) { const n = Math.max(2, Math.round((s1 - s0) / (small ? 2.4 : 1.3))), hex = pick(PINE), k = span(.75, 1), R = Array.from({ length: n + 1 }, (_, j) => { const s = s0 + (s1 - s0) * j / n, v = dir * (half(s) + .2 + .4 * (low + wide / 2)), y = sand(s, dir * half(s)) + low + wide / 2 + Math.sin(s * 1.7) * .02; return [spot(s, v, y), [OUT[0] * .37 * dir, .93, OUT[2] * .37 * dir], [OUT[0] * .93 * dir, -.37, OUT[2] * .93 * dir], 1]; }); timber(R, wide, .075, () => [hex, k], { worn: .5, both: true }); }

  // ---- down the middle: the long timber that ran over her keel, showing in two lengths, and beams and planks lying where they fell
  const lying = (s, v, turn, long, wide, deep, up, tip, hex) => { const n = small ? 2 : 3, c = Math.cos(turn), d = Math.sin(turn), A = [C * c - S * d, 0, S * c + C * d], B = [-A[2], 0, A[0]], y = sand(s, v) + up; timber(Array.from({ length: n + 1 }, (_, j) => { const t = (j / n - .5) * long, [x, z] = at(s, v); return [[x + A[0] * t, y + tip * t + Math.sin(j * 2.1 + s) * .02, z + A[2] * t], B, [0, 1, 0], 1 - .08 * Math.abs(j / n - .5)]; }), wide, deep, j => [hex, .82 + .1 * (j % 2)], { worn: .22, both: true }); };
  const KEEL = [[-5.6, .15, .02, 7.4, .42, .4, .12, .012, OAK[0]], [6.2, -.1, -.03, 5.2, .42, .4, .1, -.02, OAK[4]]]; for (const q of KEEL) lying(...q);
  for (const q of [[-10.2, 1.2, 1.12, 4.3, .28, .25, .16, .05, OAK[2]], [.6, -1.5, .5, 4, .27, .26, .1, -.04, OAK[1]], [2.4, 2.1, -.3, 3.4, .3, .09, .06, .03, PINE[0]], [10.8, .7, 1.5, 3.1, .26, .24, .2, .1, OAK[5]], [-1.4, -4.9, .16, 3.7, .29, .08, .05, .02, PINE[2]], [12.6, -5.2, -.5, 2.4, .24, .22, .05, .06, OAK[3]], [-13, 4.3, .7, 2.1, .26, .1, .04, -.03, PINE[1]]]) lying(...q);

  // ---- her ballast: a low bank of shingle down the middle, and stones over it
  const bed = (s, v) => .34 * Math.max(0, 1 - (s / 12.4) ** 2) * Math.max(0, 1 - (v / 2.5) ** 2) * (.8 + .2 * Math.sin(s * 1.3 + v)) - .07, NS = small ? 12 : 20, NV = small ? 4 : 6, corner = (i, j) => { const s = -12.4 + 24.8 * i / NS, v = -2.5 + 5 * j / NV; return [...spot(s, v, sand(s, v) + bed(s, v)), 0x8a8172, .9 + .14 * Math.sin(i * 2.3 + j * 1.7)]; };
  const pebbly = (i, j) => [j % 2 ? .985 : WOOD + .015, 24.8 * i / NS / TILE / 3];   // (the packed stones at three times their size, folded back and forth so they meet)
  for (let i = 0; i < NS; i++) for (let j = 0; j < NV; j++) { const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1); tri(a, d, c, pebbly(i, j), pebbly(i, j + 1), pebbly(i + 1, j + 1)); tri(a, c, b, pebbly(i, j), pebbly(i + 1, j + 1), pebbly(i + 1, j)); }
  // a rough lump: twenty faces (eighty if `fine`), pulled about. rx along her, ry up, rz across, turned by `turn`; what's under it isn't drawn
  const T = (1 + Math.sqrt(5)) / 2, unit = p => { const l = Math.hypot(...p); return p.map(v => v / l); }, ICO = [[-1, T, 0], [1, T, 0], [-1, -T, 0], [1, -T, 0], [0, -1, T], [0, 1, T], [0, -1, -T], [0, 1, -T], [T, 0, -1], [T, 0, 1], [-T, 0, -1], [-T, 0, 1]].map(unit), FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const FINE = [[...ICO], []], half2 = new Map(), mid = (i, j) => { const k = Math.min(i, j) * 99 + Math.max(i, j); if (!half2.has(k)) { half2.set(k, FINE[0].length); FINE[0].push(unit(ICO[i].map((v, h) => v + ICO[j][h]))); } return half2.get(k); }; for (const [i, j, k] of FACES) { const a = mid(i, j), b = mid(j, k), c = mid(k, i); FINE[1].push([i, a, c], [a, j, b], [c, b, k], [a, b, c]); }
  const lump = (s, v, y, rx, ry, rz, hexes, rough, { fine = false, turn = rnd() * 6.28, low = -.45 } = {}) => { const [V, F] = fine ? FINE : [ICO, FACES], c = Math.cos(turn), d = Math.sin(turn), u = WOOD + .03 + rnd() * .08, t = rnd(), uv = i => [u + (V[i][0] + 1) * .05, t + (V[i][1] + V[i][2]) * .09], Q = V.map(p => { const w = span(1 - rough, 1 + rough), a = p[0] * rx * w, b = p[2] * rz * w, [X, Z] = at(s + a * c - b * d, v + a * d + b * c); return [X, y + p[1] * ry * w, Z, pick(hexes), span(.8, 1.14) * (.86 + .14 * p[1])]; }); for (const [i, j, k] of F) if (V[i][1] + V[j][1] + V[k][1] > low * 3) tri(Q[i], Q[j], Q[k], uv(i), uv(j), uv(k)); };
  for (let i = 0; i < (small ? 34 : 80); i++) { const s = span(-11.8, 11.8), v = (rnd() + rnd() - 1) * 2.8, r = .08 + rnd() * rnd() * .22; lump(s, v, sand(s, v) + Math.max(0, bed(s, v)) + r * .22, r * span(.9, 1.3), r * span(.6, .85), r, [pick(STONE)], .16); }

  // ---- iron, rusted into knobbly slabs: what held her beams to her sides. They stand on edge in twos, as they do in the photos
  for (const [s, v, turn] of [[-7.1, -2.75, 1.3], [3.7, -2.8, 1.75], [8.2, 2.45, 1.45], ...(small ? [] : [[-9.8, 2, 1.2], [12.1, -2.3, 1.9]])]) for (const o of [0, .44]) { const q = [s + o, v + span(-.06, .06)], h = span(.22, .29), hexes = [pick(RUST), pick(RUST), RUST[1]]; lump(...q, sand(...q) + h * .62, h * .72, h, .075, hexes, .2, { fine: !small, turn, low: -1 }); }

  // ---- brown weed caught on the ribs: straps hanging down, then curling away over the sand to a point, some of it green
  const tall = stood.filter(q => q[2] > .45), strap = (L, hex) => { const k = span(.85, 1.1), E = L.map(([s, v, y, w], i) => { const p = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)], ds = n[0] - p[0], dv = n[1] - p[1], l = Math.hypot(ds, dv), [a, b] = l > .06 ? [-dv / l, ds / l] : [1, 0]; return [-1, 1].map(e => [...spot(s + a * w * e, v + b * w * e, y), hex, k * (1 - .06 * i)]); });
    for (let i = 0; i + 1 < E.length; i++) { const [[p, q], [r, t]] = [E[i], E[i + 1]], v = .1 + i * .12; tri(p, r, t, [.8, v], [.8, v + .12], [.84, v + .12]); tri(p, t, q, [.8, v], [.84, v + .12], [.84, v]); } };
  for (let i = 0; i < (small ? 7 : 15) && tall.length; i++) { const [s, dir, h, v, , out] = pick(tall), hex = i % 5 ? pick(WEED) : GREEN, q = h * span(.2, .5); for (let j = small ? 2 : 4; j--;) { const a = s + span(-.24, .24), w = span(.022, .045), foot = dir * (.24 + rnd() * .1), turn = span(-.9, .9), L = [[a, v + dir * (out * q + .23), sand(a, v) + q, w], [a + span(-.03, .03), v + foot, sand(a, v + foot) + .035, w * 1.25]]; let g = turn, c = a, d = v + foot; for (let m = 0; m < (small ? 1 : 3); m++) { const go = span(.09, .19); c += Math.sin(g) * go; d += dir * Math.cos(g) * go; g += span(-1.1, 1.1); L.push([c, d, sand(c, d) + .03 - .006 * m + .004 * j, w * (small ? .3 : [1.1, .8, .15][m])]); } strap(L, hex); } }

  // ---- bolts, still standing up out of the long timbers
  if (!small) for (let i = 0; i < 14; i++) { const [s0, v0, turn, long, , , up, tip] = KEEL[i % 2], t = span(-.46, .46) * long, s = s0 + t, v = v0 + turn * t + span(-.13, .13), y = sand(s0, v0) + up + tip * t + .15, h = span(.09, .17), hex = i % 3 ? RUST[1] : 0x3f6456, r = .013, lean = [span(-.03, .03), span(-.03, .03)], c = (j, e) => [...spot(s + Math.cos(j * 2.0944) * r + lean[0] * e, v + Math.sin(j * 2.0944) * r + lean[1] * e, y + h * e), hex, .8 + .3 * e], uv = [[.8, .5], [.82, .5], [.82, .55], [.8, .55]]; for (let j = 0; j < 3; j++) { tri(c(j, 0), c(j, 1), c(j + 1, 1), uv[0], uv[3], uv[2]); tri(c(j, 0), c(j + 1, 1), c(j + 1, 0), uv[0], uv[2], uv[1]); } tri(c(0, 1), c(2, 1), c(1, 1), uv[0], uv[1], uv[2]); }
  return { positions: new Float32Array(P), uvs: new Float32Array(U), colors: new Float32Array(K), ribs: stood };
}

// grid: what you walk into; small: a phone
export function installAmazon(T, m, { grid, small } = {}) {
  const her = build((x, z) => m.groundAt(x, z), { small }), A = { mesh: null, triangles: her.positions.length / 9 }, list = [{ positions: her.positions, uvs: her.uvs, colors: her.colors, map: grain(small ? 128 : 256), color: [LIFT, LIFT, LIFT], roughness: .92, doubleSide: true, styled: true, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], onMesh: d => { A.mesh = d; d.name = "amazon-wreck"; } }];
  list.apart = true; m.addParts(list); grid?.polygon(RING); let n = 0;
  A.show = eye => { if (A.mesh) A.mesh.visible = Math.hypot(eye.x - WRECK.x, eye.z - WRECK.z, eye.y - 1) < SEEN; };
  A.frame = eye => { if (++n % 15 === 0) A.show(eye); };
  return A;
}
