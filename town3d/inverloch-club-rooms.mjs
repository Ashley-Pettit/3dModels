// The football and netball club rooms at Inverloch's Recreation Reserve (Ash, 23 December 2026: "Look through my dads whatsapp for the photos. Add
// football & netball club rooms"), in place of the model's own two-storey grey box: the brick pavilion with its verandah round three sides, the
// timekeepers box, the club's kiosk, and what stands round them.
//
// Where it stands is OpenStreetMap's outline (its roof: 41.9 by 16.4 m, ODbL). Everything else is from Rod's 13 photos of 18 December 2026, which carry
// where he stood and which way he faced: the building and his 13 cameras were solved for together (about 200 points, most of them within 3 pixels of 1400),
// with the brick courses (86 mm) for scale. Sizes are good to 10 or 15 cm. No picture of his is in here. The club's eagle and the sponsors' logos are
// theirs, so the signs are the same words in plain lettering, without the phone numbers.
//
// u: metres along the front from the post at its east end, west being up; v: metres back from the front posts (away from the oval); h: over the verandah's floor.
const E = [-299.1, -500.1], W = [-336.7, -518.5], L = Math.hypot(W[0] - E[0], W[1] - E[1]), UX = (W[0] - E[0]) / L, UZ = (W[1] - E[1]) / L, VX = UZ, VZ = -UX;
export const ROOF = { u0: -.67, u1: 42.08, v0: -.7, v1: 15.74 };
const MID = [(E[0] + W[0]) / 2, (E[1] + W[1]) / 2], UM = (ROOF.u0 + ROOF.u1) / 2;
export const at = (u, v) => [MID[0] + UX * (u - UM) + VX * (v - ROOF.v0), MID[1] + UZ * (u - UM) + VZ * (v - ROOF.v0)];
export const uv = (x, z) => { const a = x - MID[0], b = z - MID[1]; return [a * UX + b * UZ + UM, a * VX + b * VZ + ROOF.v0]; };
export const gone = (x, z) => (x + 321.5) ** 2 + (z + 501.95) ** 2 < 81;  // the model's own box, which the app asks it to leave out

export const WALL = { u0: 2.8, u1: 38.66, v0: 3.52, v1: 15.61 };
export const POSTS = [0, 2.91, 7.05, 11.07, 15.58, 20.16, 24.97, 29.64, 34.21, 38.74, 41.41], SIDE = [3.69, 7.4, 11.63, 15.4];
export const RAISED = { u0: 6.8, u1: 33.98, v0: 6.88, glass: 7.75 };   // the part of the roof that stands up, with the row of windows to the oval
export const roofAt = (u, v) => 3.66 + Math.min(.118 * (v - ROOF.v0), .16 * (u - ROOF.u0), .16 * (ROOF.u1 - u), .252 * (ROOF.v1 - v));
export const raisedAt = v => 5.85 - .25 * (v - RAISED.v0);
const soffit = (u, v) => 3.27 + .1 * Math.min(u - ROOF.u0, ROOF.u1 - u, v - ROOF.v0);
// the front's doors and windows: [u0, u1, h0, h1]
export const FRONT = { windows: [[11.44, 15.07, .43, 2.62], [20.27, 24.2, .43, 2.62]], entry: [16.83, 18.53, 0, 2.84], hatch: [25.18, 29.02, 1.01, 2.19], door: [30.66, 31.45, 0, 2.08], strip: [34.54, 37.37, 1.51, 2.1] };
export const BENCHES = { front: [[2.6, 8.48], [9.15, 13], [13.7, 17.62], [18.24, 22.3], [22.79, 28.82], [29.66, 31.5], [32.3, 36.12]], back: [[2.56, 8.46], [9.1, 13], [13.7, 17.56], [18, 22.1], [29.6, 31.46], [32.2, 36.06]] };
const turned = (p, a, w, d) => [[0, 0], [w, 0], [w, d], [0, d]].map(([i, j]) => [p[0] + i * Math.cos(a) - j * Math.sin(a), p[1] + i * Math.sin(a) + j * Math.cos(a)]);
export const BOX = turned([-7.64, -1.55], .11, 2.52, 3.12), KIOSK = turned([42.53, 3.56], -.2, 5.84, 2.29), TOWER = [48.49, -4.33];
const SHED = [17.9, 20.95, 15.61, 16.65], BIN = [25.3, 27.25, 15.61, 16.9], CAN = [35.8, 38.12, 16.4, 18.7];
const box4 = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]];
// what you can't walk through, as rings of [u, v]
export const SOLID = [box4([WALL.u0, WALL.u1, WALL.v0, WALL.v1]), BOX, KIOSK, box4([41.36, 41.52, 3.6, 15.5]), box4(SHED), box4(BIN), box4(CAN), box4([29.2, 31.1, 15.61, 16.15]),
  ...[...BENCHES.front.map(([a, b]) => [a, b, .2, .62]), ...BENCHES.back.map(([a, b]) => [a, b, 1.15, 1.8])].map(q => Object.assign(box4(q), { fence: true }))];  // (the benches don't: you go through them, as you do a fence)

// the ground: a floor of concrete, gravel round it at nearly the same height, and banks down to the oval and the land about. The survey's ground falls
// 1.4 m along the building (Explore's hills are half as high again as life). d: how far under the floor, before the land itself is allowed for
const SLAB = [[-.35, 41.9, -.6, 3.6], [-.35, 2.82, 3.5, 15.9], [38.64, 41.9, 3.5, 15.9]], GRAVEL = { u0: -20, u1: 56, v1: 24 }, KERB = .1;
const crest = u => u < -.35 ? -3 : u < 41.9 ? -.75 : -7;  // how far forward the level part goes
const inSlab = (u, v) => SLAB.some(([a, b, c, d]) => u >= a && u <= b && v >= c && v <= d);
const drop = (u, v) => KERB + (u < -.35 ? .45 : .3) * Math.max(0, crest(u) - v) + .13 * Math.max(0, -9.8 - u) + .13 * Math.max(0, v - 17.6) + .3 * Math.max(0, u - GRAVEL.u1);
// what the model leaves out where the gravel goes, for clearPolygons: its tan path (two surfaces in one place flicker) and a tree his photos show isn't there.
// Clockwise on the map, and none of them round the middle of the building, or every roof built after it would change colour
export const clearings = [[GRAVEL.u0, GRAVEL.u1, 15.95, GRAVEL.v1], [GRAVEL.u0, -.5, -3, 15.95], [42, GRAVEL.u1, -7, 15.95]].map(([a, b, c, d]) => ({ latLon: [[b, c], [a, c], [a, d], [b, d]].map(q => { const [x, z] = at(...q); return [-38.637 - z / 111008.5, 145.73 + x / 87072]; }), roads: true }));
export const isGravel = (u, v) => u >= GRAVEL.u0 && u <= GRAVEL.u1 && v <= GRAVEL.v1 && v >= crest(u) && !(u > -.35 && u < 41.9 && v < 3);

export function installClubRooms(THREE, T, m, { grid, lawn, gravel } = {}) {
  let seed = 1889; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; };
  const land = (u, v) => m.groundAt(...at(u, v));
  let base = -1e9; for (const [a, b, c, d] of SLAB) for (let u = a; u <= b; u += .8) for (let v = c; v <= d; v += .8) base = Math.max(base, land(u, v)); base += .12;
  const X = (u, v, h) => { const [x, z] = at(u, v); return [x, base + h, z]; };
  const heap = () => ({ P: [], C: [], U: [] }), solid = heap(), brick = heap(), slats = heap(), signs = heap(), under = { P: [], C: [], N: [] };
  const tri = (a, b, c, t, k = solid) => { k.P.push(...a, ...b, ...c); k.C.push(...t, ...t, ...t); }, quad = (a, b, c, d, t, k = solid) => { tri(a, b, c, t, k); tri(a, c, d, t, k); };
  // a ceiling: lit as a wall facing the oval, or the light off the grass turns it green. Wound to face down
  const ceil = (a, b, c, d, hex) => { const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0, Q = up ? [a, c, b, a, d, c] : [a, b, c, a, c, d], t = rgb(hex), n = [-VX * .98, .2, -VZ * .98]; for (const p of Q) { under.P.push(...p); under.C.push(...t); under.N.push(...n); } };
  const mapped = (k, a, b, c, d, t, [s0, t0, s1, t1]) => { quad(a, b, c, d, t, k); k.U.push(s0, t0, s1, t0, s1, t1, s0, t0, s1, t1, s0, t1); };  // (a, b along the bottom, c, d back along the top)
  // a box between two corners, all six sides
  const ring = (R, h0, h1, hex, k = 1) => { const lo = R.map(p => X(...p, h0)), hi = R.map(p => X(...p, h1)); quad(...hi, rgb(hex, k)); quad(...lo, rgb(hex, k * .6)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], rgb(hex, k * (i % 2 ? .9 : 1))); } };
  const box = (u0, u1, v0, v1, h0, h1, hex, k) => ring(box4([u0, u1, v0, v1]), h0, h1, hex, k);
  const pole = (u, v, h0, h1, r, hex, n = 6, r1 = r) => { const o = (k, q) => [u + Math.cos(k * Math.PI * 2 / n) * q, v + Math.sin(k * Math.PI * 2 / n) * q]; for (let k = 0; k < n; k++) { quad(X(...o(k, r), h0), X(...o(k + 1, r), h0), X(...o(k + 1, r1), h1), X(...o(k, r1), h1), rgb(hex, .82 + (k % 3) * .09)); tri(X(...o(k, r1), h1), X(...o(k + 1, r1), h1), X(u, v, h1), rgb(hex)); } };
  const bar = (a, b, r, hex) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), n = Math.abs(d[2]) > l * .9 ? [1, 0, 0] : [0, 0, 1], c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], unit = p => { const s = Math.hypot(...p); return p.map(x => x / s * r); }, s = unit(c(d, n)), t = unit(c(d, s));
    const o = (p, i, j) => X(p[0] + s[0] * i + t[0] * j, p[1] + s[1] * i + t[1] * j, p[2] + s[2] * i + t[2] * j), K = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; for (let i = 0; i < 4; i++) { const [p, q] = [K[i], K[(i + 1) % 4]]; quad(o(a, ...p), o(a, ...q), o(b, ...q), o(b, ...p), rgb(hex, i % 2 ? .86 : 1)); } };  // (a square bar between two points)
  // flat things on a wall: from a to b (left to right as you look at it), `off` proud of it
  const out = (a, b, off) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l * off, y = -(b[0] - a[0]) / l * off; return p => [p[0] + x, p[1] + y]; };
  const flat = (a, b, h0, h1, off, t, k) => { const o = out(a, b, off); quad(X(...o(a), h0), X(...o(b), h0), X(...o(b), h1), X(...o(a), h1), typeof t === "number" ? rgb(t, k) : t); };
  const part = (a, b, s, e) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l], [a[0] + (b[0] - a[0]) * e / l, a[1] + (b[1] - a[1]) * e / l]]; };  // (the bit of a wall from s to e metres along)
  const GLASS = 0x1c262b, FRAME = 0x3a3027;
  const win = (a, b, h0, h1, n, rail) => { flat(...[a, b], h0 - .05, h1 + .05, .02, FRAME); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = l / n; for (let i = 0; i < n; i++) for (const [p, q] of rail ? [[h0, rail - .03], [rail + .03, h1]] : [[h0, h1]]) flat(...part(a, b, w * i + .03, w * (i + 1) - .03), p, q, .035, GLASS, i % 2 ? 1.2 : 1); };
  const door = (a, b, h1, hex, frame = 0x6d6353) => { flat(a, b, 0, h1 + .05, .02, frame); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); flat(...part(a, b, .05, l - .05), .02, h1, .035, hex); };
  // a brick wall from a to b, its top following the soffit if there's no height given
  const BW = 1.92, BH = 1.376, wall = (a, b, h0, top) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 3)), hi = p => top ?? soffit(...p) + .02; for (let i = 0; i < n; i++) { const [p, q] = part(a, b, l * i / n, l * (i + 1) / n), s = l * i / n / BW, e = l * (i + 1) / n / BW, y0 = hi(p), y1 = hi(q), t = rgb(0xffffff);
      quad(X(...p, h0), X(...q, h0), X(...q, y1), X(...p, y0), t, brick); brick.U.push(s, h0 / BH, e, h0 / BH, e, y1 / BH, s, h0 / BH, e, y1 / BH, s, y0 / BH); } };
  const { u0, u1, v0, v1 } = WALL, LOW = -1.5, GREEN = 0x8d9f8a, BEAM = 0xb3bea6, SHEET = 0xb4bfab, TIMBER = 0xa78b63, OLD = 0x77705f, CEILING = 0x9d9b90;

  // ---- the floor, and the walls
  for (const [a, b, c, d] of SLAB) box(a, b, c, d, -.62, c < 0 ? 0 : .002, 0xb4ae9f);
  { const [a, b, , h] = FRONT.entry; wall([u0, v0], [a, v0], -.02); wall([b, v0], [u1, v0], -.02); wall([a, v0], [b, v0], h);
    const R = v0 + 1.25; wall([a, v0], [a, R], 0, h); wall([b, R], [b, v0], 0, h); quad(X(a, v0, h), X(b, v0, h), X(b, R, h), X(a, R, h), rgb(0x8f8a7c)); quad(X(a, v0 - .05, .004), X(b, v0 - .05, .004), X(b, R, .004), X(a, R, .004), rgb(0x8c867a));
    flat([a, R], [b, R], 0, h, 0, 0x1a1714); door([a + .12, R], [a + .84, R], 2.05, 0x2c3336, 0x4a3c2c); door([a + .86, R], [b - .12, R], 2.05, 0x2c3336, 0x4a3c2c); }
  wall([u0, v1], [u0, v0], LOW); wall([u1, v0], [u1, v1], LOW); wall([u1, v1], [u0, v1], LOW, 3.4);
  for (const [a, b, h0, h1] of FRONT.windows) win([a, v0], [b, v0], h0, h1, 2, 1.32);
  { const [a, b, h0, h1] = FRONT.hatch; flat([a - .06, v0], [b + .06, v0], h0 - .07, h1 + .05, .02, 0x6d5b42); for (let i = 0, n = 14; i < n; i++) flat([a, v0], [b, v0], h0 + (h1 - h0) * i / n, h0 + (h1 - h0) * (i + 1) / n, .035, 0x7f8f7c, i % 2 ? 1 : .86); }
  door([FRONT.door[0], v0], [FRONT.door[1], v0], FRONT.door[3], 0xcfc6b0); win([FRONT.strip[0], v0], [FRONT.strip[1], v0], FRONT.strip[2], FRONT.strip[3], 4);
  win([u0, 12.91], [u0, 9.69], 1.55, 2.14, 4); door([u0, 9.22], [u0, 8.43], 2.06, 0xd3cbb8); door([u0, 4.98], [u0, 4.16], 2.06, 0x6b3a1f);
  flat([u1, 4.45], [u1, 6.25], 0, 2.12, .02, 0x141a24); for (const [a, b] of [[4.5, 5.33], [5.37, 6.2]]) flat([u1, a], [u1, b], .02, 2.08, .035, 0x1d2a44);
  for (const [a, b] of [[3.5, 3.76], [23.2, 23.46]]) box(a, b, v0 - .26, v0 - .02, 3.28, 3.62, 0x17191a);  // speakers
  flat([24.4, v0], [24.96, v0], 1.61, 2.15, .02, 0x7fb6d6); flat([24.45, v0], [24.91, v0], 1.76, 2.02, .03, 0xf0f2ef);

  // ---- the back wall: a door, patched brickwork where windows were, downpipes, air conditioners, meters
  door([17.79, v1], [17.05, v1], 2.06, 0xbfb6a2); for (const [a, b] of [[15.66, 16.93], [13.91, 14.77], [11.62, 12.59], [20.03, 21.2], [18.2, 19.26], [22.6, 23.7]]) for (const [h0, h1] of [[1.75, 2.12], [.57, .99]]) if (!(a > 17 && a < 21 && h0 < 1)) for (let i = 0, r = Math.round((h1 - h0) / .086); i < r; i++) { const j = (i * 7 % 3) * .1; flat([b - j, v1], [a + (i * 5 % 3) * .1, v1], h0 + i * .086 + .008, h0 + (i + 1) * .086, .012, 0x6a4a42, .85 + (i * 3 % 4) * .09); }
  for (const u of [7.11, 15.36, 24.74, 34.28]) box(u - .05, u + .05, v1 + .01, v1 + .11, -.2, 3.3, u > 34 ? 0xdfe2de : GREEN); box(15.02, 15.09, v1 + .01, v1 + .08, -.2, 3.25, 0xa9b0b3); pole(33.47, v1 + .08, -.2, 3.95, .04, GREEN);
  for (const u of [19.76, 13.64]) { box(u, u + .95, v1 + .06, v1 + .44, 2.4, 3.28, 0xdcdcd4); const c = [u + .62, v1 + .445]; for (let k = 0; k < 10; k++) { const o = i => X(c[0] + Math.cos(i * .6283) * .27, c[1] + .005, 2.84 + Math.sin(i * .6283) * .27); tri(o(k), o(k + 1), X(c[0], c[1] + .005, 2.84), rgb(0x55595a)); } }
  box(34.35, 34.81, v1 + .01, v1 + .17, .77, 1.62, 0xe4e5e0); box(35.25, 35.65, v1 + .01, v1 + .16, 1.34, 1.98, 0x2653a6);
  { const lean = ([a, b, c, d], h0, h1, hex) => { const p = [X(a, c, h1), X(b, c, h1), X(b, d, h0), X(a, d, h0)], q = [X(a - .06, c, h1 + .03), X(b + .06, c, h1 + .03), X(b + .06, d + .08, h0), X(a - .06, d + .08, h0)], g = [X(a, c, -.5), X(b, c, -.5), X(b, d, -.5), X(a, d, -.5)]; quad(...q, rgb(hex, 1.12)); for (let i = 1; i < 4; i++) { const j = (i + 1) % 4; quad(g[i], g[j], p[j], p[i], rgb(hex, i === 2 ? 1 : .85)); }  /* (no back: it's the club rooms' own wall, and a second one there flickered) */ const n = Math.round((b - a) / .2); for (let i = 0; i < n; i += 2) quad(X(a + (b - a) * i / n, d + .01, -.4), X(a + (b - a) * (i + 1) / n, d + .01, -.4), X(a + (b - a) * (i + 1) / n, d + .01, h0 - .04), X(a + (b - a) * i / n, d + .01, h0 - .04), rgb(hex, .9)); };
    lean(SHED, 1.42, 1.78, 0x6c7b70); lean(BIN, 1.16, 1.45, 0x8e8b70); }
  box(29.2, 31.1, v1 + .02, v1 + .5, -.1, 1.75, 0x70777a, .75); for (let i = 0; i < 3; i++) box(29.55 + i * .47, 29.95 + i * .47, v1 + .45, v1 + .53, 1.0, 1.6, 0xd9dcda);
  pole(31.72, 16.7, -.4, 1.15, .58, 0x93a2a6, 12); for (let i = 0; i < 7; i++) box(32.92 + i * .26, 33.13 + i * .26, 15.85, 16.05, -.12, .24, 0xe2a22a);
  // the shipping container behind, blue gone to rust, its doors facing the car park
  { const [a, b, c, d] = CAN, H = 2.24; box(a, b, c, d, -.3, H, 0x586a86); const skin = (p, q, hot) => { const n = 12; for (let i = 0; i < n; i++) { const s = 2.3 / n; flat(...part(p, q, s * i, s * (i + 1)), -.02, H - .1, .012, rnd() < hot ? 0x9a6b5c : 0x5f7492, i % 2 ? 1 : .88); } }; skin([b, d], [a, d], .35); skin([a, d], [a, c], .4); flat([b, c], [b, d], -.02, H - .1, .012, 0x95695a); for (const s of [.4, .95, 1.4, 1.95]) flat(...part([b, c], [b, d], s, s + .05), 0, H - .15, .04, 0x6d6a78); flat(...part([b, c], [b, d], 1.14, 1.17), 0, H - .12, .02, 0x3c2a26); }

  // ---- the roof: cream-green sheeting on four falls, and the raised part with its row of windows
  const clip = (R, ax, k, s) => { const r = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], p = (a[ax] - k) * s, q = (b[ax] - k) * s; if (p >= 0) r.push(a); if (p * q < 0) { const t = p / (p - q); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return r; };
  const sheet = (R, ax, h, step = .76) => { const lo = Math.min(...R.map(p => p[ax])), hi = Math.max(...R.map(p => p[ax])); for (let i = Math.floor(lo / step); i * step < hi; i++) { const S = clip(clip(R, ax, i * step, 1), ax, (i + 1) * step, -1); if (S.length < 3) continue; const t = rgb(SHEET, i % 2 ? 1 : 1.07), P = S.map(p => X(p[0], p[1], h(p[0], p[1]))); for (let j = 1; j + 1 < P.length; j++) tri(P[0], P[j], P[j + 1], t); } };
  const { u0: r0, u1: r1, v0: f0, v1: f1 } = ROOF, { u0: c0, u1: c1, v0: cv, glass: cg } = RAISED, hipF = u => f0 + .16 * Math.min(u - r0, r1 - u) / .118, hipB = u => f1 - .16 * Math.min(u - r0, r1 - u) / .252;
  sheet([[r0, f0], [c0, f0], [c0, hipF(c0)]], 0, roofAt); sheet([[c0, f0], [c1, f0], [c1, cg], [c0, cg]], 0, roofAt); sheet([[c1, f0], [r1, f0], [c1, hipF(c1)]], 0, roofAt);
  sheet([[r0, f0], [c0, hipF(c0)], [c0, hipB(c0)], [r0, f1]], 1, roofAt); sheet([[r1, f0], [c1, hipF(c1)], [c1, hipB(c1)], [r1, f1]], 1, roofAt); sheet([[r0, f1], [c0, hipB(c0)], [c0, f1]], 0, roofAt); sheet([[r1, f1], [c1, hipB(c1)], [c1, f1]], 0, roofAt);
  sheet([[c0 - .05, cv], [c1 + .05, cv], [c1 + .05, f1], [c0 - .05, f1]], 0, (u, v) => raisedAt(v) + .015);
  // its edges: the gutter's green, then the pale beam under it
  { const R = box4([r0, r1, f0, f1]); for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4]; flat(a, b, 3.5, 3.68, 0, GREEN); flat(a, b, 3.25, 3.5, -.05, BEAM); } for (let u = r0; u < r1; u += 3) { const b = Math.min(r1, u + 3), q = (s, e, c, d) => ceil(X(s, c, soffit(s, c)), X(e, c, soffit(e, c)), X(e, d, soffit(e, d)), X(s, d, soffit(s, d)), CEILING); q(u, b, f0 + .05, v0); }
    for (const [s, e] of [[r0 + .05, u0], [u1, r1 - .05]]) for (let v = v0; v < f1; v += 3) { const w = Math.min(f1, v + 3); ceil(X(s, v, soffit(s, v)), X(e, v, soffit(e, v)), X(e, w, soffit(e, w)), X(s, w, soffit(s, w)), CEILING); } }
  { const top = raisedAt(cv), low = 5.26; flat([c0 - .05, cv], [c1 + .05, cv], top - .15, top + .02, .02, GREEN); flat([c0 - .02, cv], [c1 + .02, cv], low, top - .15, 0, 0xb9c39d); ceil(X(c0, cv, low), X(c1, cv, low), X(c1, cg, low), X(c0, cg, low), 0x8f9484);
    flat([c0, cg], [c1, cg], roofAt(20, cg) - .02, low, 0, 0x5d6a5c); const M = [6.95, 7.76, 8.73, 9.75, 10.77, 11.95, 13.09, 14.2, 15.31, 16.46, 17.62, 18.77, 19.97, 21.12, 22.27, 23.41, 24.56, 25.79, 26.94, 27.93, 29.26, 30.44, 31.58, 32.71, 33.83];
    for (let i = 0; i + 1 < M.length; i++) { flat([M[i] + .04, cg], [M[i + 1] - .04, cg], roofAt(20, cg) + .05, low - .06, .02, GLASS, i % 3 ? 1 : 1.35); if (i % 2) flat([M[i] - .035, cg], [M[i] + .035, cg], roofAt(20, cg), low, .05, 0x8a6b46); }
    for (const [u, hex, s] of [[c0, 0xaeb596, -1], [c1, 0xb9b8b0, 1]]) { const n = 6; for (let i = 0; i < n; i++) { const a = cg + (f1 - cg) * i / n, b = cg + (f1 - cg) * (i + 1) / n; quad(X(u, a, roofAt(u, a) - .1), X(u, b, roofAt(u, b) - .1), X(u, b, raisedAt(b)), X(u, a, raisedAt(a)), rgb(hex, i % 2 ? 1 : .97)); }
      quad(X(u, cv, low), X(u, cg, low), X(u, cg, raisedAt(cg)), X(u, cv, top), rgb(0xb9c39d, .95)); quad(X(u + s * .06, cv, top - .2), X(u + s * .06, f1, raisedAt(f1) - .1), X(u + s * .06, f1, raisedAt(f1) + .03), X(u + s * .06, cv, top + .02), rgb(GREEN)); } }
  // on it: two rows of solar panels, skylights, vents, the flue, the aerials
  { const panel = (u, a, b, lift, tilt) => { const c = [[u + .02, a], [u + .98, a], [u + .98, b], [u + .02, b]].map(([p, q], i) => X(p, q, roofAt(p, q) + lift + (i > 1 ? tilt : 0))); quad(...c, rgb(0xb9c0c4)); const d = [[u + .06, a + .04], [u + .94, a + .04], [u + .94, b - .04], [u + .06, b - .04]].map(([p, q], i) => X(p, q, roofAt(p, q) + lift + .012 + (i > 1 ? tilt : 0))); quad(...d, rgb(0x1b2534, Math.round(u) % 2 ? 1.25 : 1)); };
    for (let i = 0; i < 34; i++) panel(3.95 + i * 1.01, .5, 2.15, .07, 0); for (let i = 0; i < 19; i++) panel(10.95 + i * 1.01, 4.5, 6.1, .08, .16);
    const dome = (u, v, h) => { box(u - .46, u + .46, v - .46, v + .46, h - .1, h + .1, 0xc6cbc0); box(u - .36, u + .36, v - .36, v + .36, h + .1, h + .2, 0xeceeea); };
    for (const u of [7.6, 10, 30.4, 32.4]) dome(u, 3.6, roofAt(u, 3.6)); for (const u of [4.3, 37.2, 35.4]) dome(u, 14.2, roofAt(u, 14.2)); for (const u of [8.3, 9.9, 26.2, 27.5, 31.9]) dome(u, 14.2, raisedAt(14.2)); for (const u of [8.7, 33.2]) pole(u, 3.9, roofAt(u, 3.9), 4.75, .05, SHEET);
    for (const [u, v] of [[20.55, 10.3], [14.3, 10.9]]) { const h = raisedAt(v); box(u - .3, u + .3, v - .3, v + .3, h - .1, h + .28, 0x8a9a8c); box(u - .5, u + .5, v - .5, v + .5, h + .28, h + .4, 0xd2cdc2); }
    pole(19.6, 14.3, raisedAt(14.3) - .05, 5.17, .1, 0xaeb4b6, 8); pole(20.2, -.78, 3.2, 6.1, .03, 0x9fa8a4); pole(34.2, 7.5, 4.6, 9.5, .03, 0x4c4a48); bar([34.2, 7.5, 9.35], [35.9, 6.9, 9.35], .015, 0x6a6a68); for (const s of [.3, .55, .8]) bar([34.2 + 1.7 * s - .1, 7.5 - .6 * s - .28, 9.35], [34.2 + 1.7 * s + .1, 7.5 - .6 * s + .28, 9.35], .01, 0x6a6a68); }

  // ---- the verandah: posts in the club's gold and blue along the front, bare steel round the ends
  POSTS.forEach((u, i) => { const thick = i % 2 === 0 ? .075 : .05, S = 1.68; box(u - thick, u + thick, -thick, thick, 0, S, 0x24428f); box(u - thick - .003, u + thick + .003, -thick - .003, thick + .003, S, soffit(u, 0), 0xf0d022); if (i % 2 === 0) { const s = i > 5 ? 1 : i ? 1 : -1, w = u + (u > 41 ? .42 : u < 1 ? -.3 : .12); box(Math.min(u, w) - .05, Math.max(u, w) + .05, -.1, .04, 3.06, 3.17, 0xf0d022); box(w - .07, w + .07, f0 + .02, f0 + .16, 3.06, 3.48, 0xf0d022); bar([w, f0 + .1, 3.11], [w, 0, 3.11], .05, 0xf0d022); } grid?.post(...at(u, 0), .1, (a, b) => [a, b]); });
  for (const u of [0, POSTS[10]]) for (const v of SIDE) { pole(u, v, 0, soffit(u, v), .05, 0xc3c4bd, 8); if (u < 1) grid?.post(...at(u, v), .08, (a, b) => [a, b]); }
  // benches, two rows, white; the back row on timber
  const bench = ([a, b], v, h, k = 1) => { const W0 = 0xe9ebea; box(a, b, v, v + .3, h + .4, h + .44, W0); box(a, b, v + .36, v + .4, h + .52, h + .72, W0); const n = Math.max(1, Math.round((b - a - .8) / 1.9)); for (let i = 0; i <= n; i++) { const u = a + .4 + (b - a - .8) * i / n; box(u - .025, u + .025, v + .12, v + .17, h, h + .4, 0xbfc4c4); bar([u, v + .16, h + .4], [u, v + .38, h + .6], .025, 0xdfe2e1); } };
  for (const s of BENCHES.front) bench(s, .2, 0); for (const s of BENCHES.back) { box(s[0] + .05, s[1] + .1, .78, 1.85, 0, .17, OLD); bench(s, 1.3, .17); }
  // the timber steps under the west window, and their handrail
  box(31.95, 38.1, 2.45, v0 - .01, 0, .36, 0x77543c); box(31.75, 38.35, 2.12, v0 - .01, 0, .18, 0x836247);
  { const R = [[32, 2.3, 1.02], [32.45, 2.3, 1.36], [37.6, 2.3, 1.36], [38.1, 2.3, .98]]; for (let i = 0; i < 3; i++) bar(R[i], R[i + 1], .025, 0xa5adb0); for (const u of [32, 33, 34.1, 35.2, 36.3, 37.4, 38.1]) bar([u, 2.3, 0], [u, 2.3, u < 32.1 ? 1.02 : u > 38 ? .98 : 1.36], .022, 0xa5adb0); }
  bar([41.41, .05, 1.02], [41.41, 3.66, 1.02], .055, 0x8b8577);

  // ---- the lettering: one drawing, a board to a row
  const words = [];  // [key, width, height, draw]
  const board = (a, b, h0, h1, key, off = .03) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]); words.push({ key, a, b, h0, h1, off, w, h: h1 - h0 }); };
  const hung = (a, b, h0, h1, key) => { box(a, b, -.03, .02, h0, h1, 0x8f8f88); board([a, -.03], [b, -.03], h0, h1, key, .012); };
  hung(7.16, 11, 2.4, 3.25, "sand"); hung(11.15, 15.5, 2.38, 3.2, "park"); hung(20.25, 24.9, 2.42, 3.25, "gas"); board([25.93, v0], [28.28, v0], 2.28, 3.06, "bakery"); board([32.22, v0], [33.65, v0], 2.13, 2.49, "auskick"); board([16.72, v0], [18.62, v0], 2.85, 3.1, "name", .04);
  board([FRONT.entry[0] + .1, v0 + 1.25], [FRONT.entry[1] - .1, v0 + 1.25], 2.12, 2.72, "home", .02);
  // the sponsors' boards that screen the west end from the car park, plain sheets on the inside
  for (const [a, b, h0, h1, key] of [[3.6, 7.8, 1.7, 2.66, "hotondo"], [7.8, 11.5, 1.7, 2.62, "chapmans"], [11.5, 15.5, 1.7, 2.6, "hue"], [3.6, 7.5, .72, 1.68, "slice"], [7.5, 10.9, .72, 1.66, "cape"], [10.9, 15.5, .72, 1.66, ""]]) { box(41.41, 41.45, a, b, h0, h1, key ? 0x55585a : 0x23262a); if (key) board([41.45, a], [41.45, b], h0, h1, key, .012); }

  // ---- the two dark boxes, clad in battens
  const clad = (R, h0, h1) => { for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); mapped(slats, X(...a, h0), X(...b, h0), X(...b, h1), X(...a, h1), rgb(0xffffff, i % 2 ? .9 : 1), [0, 0, l / .4, 1]); } quad(...R.map(p => X(...p, h1)), rgb(0x3a3230)); quad(...R.map(p => X(...p, h0)), rgb(0x1c1816)); }, DARK = 0x363a3d;
  clad(BOX, 0, 2.52); clad(KIOSK, .1, 2.91);
  { const [a, b, c, d] = BOX, on = (p, q, s, e) => part(p, q, s, e); flat(...on(a, b, .22, 2.28), .98, 2.12, .05, DARK); const w = on(a, b, .36, 2.14); flat(...w, 1.08, 2.02, .06, GLASS); flat(...on(a, b, 1.22, 1.27), 1.08, 2.02, .07, DARK);
    { const p = on(a, b, .02, 2.06), o = out(a, b, .17), q = p.map(o); bar([...q[0], 2.24], [...q[1], 2.24], .11, 0x4a5a6b); }
    flat(...on(b, c, 1.41, 2.5), .02, 2.22, .05, DARK); flat(...on(b, c, 1.52, 2.4), .06, 2.12, .065, 0x43484b); board(...on(b, c, 1.56, 2.36), 1.2, 1.5, "times", .07);
    // the timber seat round three sides of it, down to the ground
    const deck = (p, q, s, e, wide) => { const [i, j] = part(p, q, s, e).map(out(p, q, -.015)), o = out(p, q, wide); ring([i, j, o(j), o(i)], -.06, .02, TIMBER, 1.06); ring([i, j, o(j), o(i)], -.42, -.075, TIMBER, .86); }; deck(a, b, -.62, 2.5, .62); deck(d, a, -.6, 3.74, .62); deck(c, d, 0, 3.14, .62);
    const s = [a[0] + .3, a[1] + .3]; bar([...s, 2.52], [...s, 2.68], .03, 0xb9b7ac); bar([...s, 2.7], [s[0] - .1, s[1] - .34, 2.7], .1, 0xd9d6c8); bar([b[0] - .2, b[1] + .4, 2.53], [.1, .4, 3.35], .025, 0xb8bcbc); }  // (its horn, and the cable's pipe across to the roof)
  { const [a, b, c, d] = KIOSK; flat(...part(a, b, 1.77, 4.97), 1.17, 2.34, .06, DARK); flat(...part(a, b, 2, 4.85), 1.3, 2.2, .07, 0x3e4245); board(...part(a, b, 2.12, 4.72), 1.36, 2.1, "club", .08);
    const p = part(a, b, 1.62, 4.92), o = out(a, b, .42); ring([p[0], p[1], o(p[1]), o(p[0])], 1.19, 1.25, 0x9a9a92); board(...part(b, c, .07, 2.21), 1.3, 2.43, "eagles", .03); flat(...part(c, d, 4.2, 5.4), .12, 2.32, .05, DARK); flat(...part(c, d, 4.32, 5.28), .16, 2.22, .06, 0x43484b);
    for (const k of KIOSK) { const q = [k[0] + (45.6 - k[0]) * .04, k[1] + (4.1 - k[1]) * .1]; pole(...q, -.5, .1, .24, 0xb4b2a8, 8); } }

  // ---- round about: cable-drum tables, a seat, half-barrel planters, bollards, wheelie bins
  const y = (u, v) => Math.max(land(u, v) - base + .07, -drop(u, v));  // the gravel's height there
  for (const [u, v, r] of [[47.7, -.2, .5], [50, 1.1, .52], [46.4, -5.2, .5]]) { const h = y(u, v), w = 0xa39a8c; pole(u, v, h, h + .08, r, w, 12); pole(u, v, h + .08, h + .86, r * .5, 0x7d6a53, 10); pole(u, v, h + .86, h + .95, r + .02, 0xb2aa9d, 12); grid?.post(...at(u, v), r, (a, b) => [a, b]); }
  { const a = [44.35, -1.25], b = [43, .45], o = out(a, b, .42), h = y(43.7, -.4); ring([a, b, o(b), o(a)], h + .36, h + .44, 0x8a6a52); for (const s of [.02, 1.95]) { const p = part(a, b, s, s + .2); ring([p[0], p[1], o(p[1]), o(p[0])], h, h + .36, 0x74563f); } const R = [a, b, o(b), o(a)]; grid?.polygon(R.map(p => at(...p))); }
  const LEAF = [0x5f7a3c, 0x6f8b48, 0x4f6a34], ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array, bush = (u, v, h, r, tall) => { for (let i = 0; i < ico.length; i += 9) { const o = j => X(u + ico[i + j] * r, v + ico[i + j + 2] * r, h + ico[i + j + 1] * tall); tri(o(0), o(3), o(6), rgb(LEAF[Math.floor(rnd() * 3)], .85 + rnd() * .3)); } };
  for (const [u, v, r] of [[48.75, 1.95, .34], [42.15, 3.25, .3]]) { const h = y(u, v); pole(u, v, h, h + .42, r * .8, 0x4a4643, 10, r); pole(u, v, h + .12, h + .18, r * .93, 0x24262a, 10); pole(u, v, h + .42, h + .95, .02, 0x8a6a4a, 5); bush(u, v, h + .85, r * .8, .42); grid?.post(...at(u, v), r, (a, b) => [a, b]); }
  for (const [u, v] of [[41.95, -1.05], [42.95, -1.6]]) { const h = y(u, v); pole(u, v, h - .1, h + .95, .06, 0xf0a81c, 8); pole(u, v, h + .8, h + .87, .063, 0xe9ebe9, 8); grid?.post(...at(u, v), .08, (a, b) => [a, b]); }
  for (const [u, lid] of [[-12.35, 0xb3322b], [-11.65, 0xe0b21e]]) { const v = -.4, h = y(u, v), c = 0x3a4540; ring([[u - .26, v - .3], [u + .26, v - .3], [u + .26, v + .3], [u - .26, v + .3]], h + .06, h + .92, c); ring([[u - .3, v - .36], [u + .3, v - .36], [u + .3, v + .34], [u - .3, v + .34]], h + .92, h + 1.0, lid); grid?.post(...at(u, v), .34, (a, b) => [a, b]); }
  // the phone tower at the edge of the oval: 25.6 m, its aerials round the top
  { const [u, v] = TOWER, h = y(u, v), D = 0x6e6a66; pole(u, v, h - .3, h + .3, .55, 0xaaa79d, 10); pole(u, v, h, 25.4, .3, D, 10, .2); pole(u, v, 25.4, 31.4, .03, 0xb8bcbc, 5); for (const [H, tall] of [[19.8, 1.7], [22.7, 2.7]]) for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5, p = [u + Math.cos(a) * .62, v + Math.sin(a) * .62], n = [-Math.sin(a) * .17, Math.cos(a) * .17], o = [Math.cos(a) * .09, Math.sin(a) * .09]; bar([u, v, H + tall / 2], [...p, H + tall / 2], .04, 0x55585a); ring([[p[0] - n[0], p[1] - n[1]], [p[0] + n[0], p[1] + n[1]], [p[0] + n[0] + o[0], p[1] + n[1] + o[1]], [p[0] - n[0] + o[0], p[1] - n[1] + o[1]]], H, H + tall, 0xd4d6d2); } grid?.post(...at(u, v), .5, (a, b) => [a, b]); }

  // ---- the ground round it. Squares of a metre or so, their lines on the edges that matter
  const lines = (from, to, keep) => { const s = new Set(keep.filter(k => k > from && k < to)); s.add(from); s.add(to); const k = [...s].sort((a, b) => a - b), r = []; for (let i = 0; i + 1 < k.length; i++) { const n = Math.max(1, Math.round((k[i + 1] - k[i]) / 1.05)); for (let j = 0; j < n; j++) r.push(k[i] + (k[i + 1] - k[i]) * j / n); } r.push(to); return r; };
  const US = lines(-23, 59, [GRAVEL.u0, -9.8, -.35, 2.8, 38.66, 41.9, GRAVEL.u1]), VS = lines(-12, 27, [-7, -3, -.75, 3, 15.6, 17.6, GRAVEL.v1]);
  const fill = (u, v) => base - drop(u, v), NEAR = [0, .55, 1.1].flatMap(r => r ? [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.cos(k * .7854) * r, Math.sin(k * .7854) * r]) : [[0, 0]]),
    skin = (u, v) => { let h = land(u, v) + .07; for (const [a, b] of NEAR) { const r = m.roadSurfaceAt?.(...at(u + a, v + b)); if (r != null) h = Math.max(h, r + .05); } return h; };  // (and over where the model's path was: you're still stood at its height there)
  const kind = (i, j) => { const u = (US[i] + US[i + 1]) / 2, v = (VS[j] + VS[j + 1]) / 2; if (i < 0 || j < 0 || i > US.length - 2 || j > VS.length - 2) return 0; if (u > 2.8 && u < 38.66 && v > 3 && v < 15.6) return 0; if (isGravel(u, v)) return 2;
    for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) if (fill(US[a], VS[b]) > land(US[a], VS[b]) + .02) return u < GRAVEL.u0 && v > -4.4 && v < 6.8 || u > GRAVEL.u1 && v > -7 || u > 37 && v > GRAVEL.v1 ? 2 : 1; return 0; };  // (gravel down the east bank too, where the drive round the oval comes up: inverloch-carnival.mjs's. And down the west one and its corner, to the car park: inverloch-mens-shed.mjs's)
  const K = US.map((_, i) => VS.map((_, j) => kind(i, j))), H = US.map((u, i) => VS.map((v, j) => { const near = [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]].map(([a, b]) => K[a]?.[b] ?? 0), g = land(u, v), f = fill(u, v); if (!near.some(Boolean)) return null; if (!near.includes(2)) return Math.max(f, g - .1); const top = Math.max(f, skin(u, v)); return near.includes(0) && !(u > -.4 && u < 42 && v > -.8 && v < 16) && top - g < .55 ? g - .12 : top; }));
  const ground = { 1: [], 2: [] }; for (let i = 0; i + 1 < US.length; i++) for (let j = 0; j + 1 < VS.length; j++) { const k = K[i][j]; if (!k) continue; const p = (a, b) => { const [x, z] = at(US[a], VS[b]); return [x, H[a][b], z]; }, [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; ground[k].push(...a, ...d, ...c, ...a, ...c, ...b); }
  const cell = (A, x) => { let lo = 0, hi = A.length - 2; if (x < A[0] || x > A[hi + 1]) return -1; while (lo < hi) { const c = lo + hi + 1 >> 1; if (A[c] <= x) lo = c; else hi = c - 1; } return lo; };
  const surface = (u, v) => { const i = cell(US, u), j = cell(VS, v); if (i < 0 || j < 0 || !K[i][j]) return null; const s = (u - US[i]) / (US[i + 1] - US[i]), t = (v - VS[j]) / (VS[j + 1] - VS[j]), [a, b, c, d] = [H[i][j], H[i + 1][j], H[i + 1][j + 1], H[i][j + 1]]; return s > t ? a + (b - a) * s + (c - b) * t : a + (c - d) * s + (d - a) * t; };
  const topAt = (x, z) => { const [u, v] = uv(x, z); if (u < -23 || u > 59 || v < -12 || v > 27) return null; if (inSlab(u, v)) return base + (u > 31.75 && u < 38.35 && v > 2.12 && v < v0 ? u > 31.95 && u < 38.1 && v > 2.45 ? .36 : .18 : 0); return surface(u, v); };
  (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const t = topAt(x, z); return t == null ? g : Math.max(g, t); } });
  // two mats of artificial grass where the players run out
  for (const R of [[[.4, -.6], [3.3, -.6], [1.8, -5.6], [-.9, -5.6]], [[33.8, -.6], [41.9, -.6], [42.8, -2.5], [39.3, -6.3], [34.5, -6.5]]]) { const a0 = Math.min(...R.map(p => p[0])), a1 = Math.max(...R.map(p => p[0])), b0 = Math.min(...R.map(p => p[1])); for (let i = 0; i + 1 < US.length; i++) for (let j = 0; j + 1 < VS.length; j++) { if (US[i + 1] < a0 || US[i] > a1 || VS[j + 1] < b0 || VS[j] > -.55) continue; const S = clip(clip(clip(clip(R, 0, US[i], 1), 0, US[i + 1], -1), 1, VS[j], 1), 1, VS[j + 1], -1); if (S.length < 3) continue; const P = S.map(([u, v]) => { const [x, z] = at(u, v), s = v > -.76 && u > -.35 && u < 41.9 ? base - KERB : surface(Math.min(Math.max(u, US[i] + 1e-6), US[i + 1] - 1e-6), Math.min(Math.max(v, VS[j] + 1e-6), VS[j + 1] - 1e-6)); return [x, Math.max(s ?? -1e9, m.groundAt(x, z)) + .035, z]; }); for (let k = 1; k + 1 < P.length; k++) tri(P[0], P[k], P[k + 1], rgb(0x5c7f4e, .97 + rnd() * .05)); } }

  for (const R of SOLID) grid?.polygon(Object.assign(R.map(p => at(...p)), { fence: R.fence })); grid?.post(...at(31.72, 16.7), .58, (a, b) => [a, b]);

  // ---- the pictures: bricks, battens and the boards, all drawn here
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const bricks = () => { const [c, g] = canvas(512, 352), bw = 64, bh = 22, T0 = ["#a68c70", "#9d8368", "#b0977b", "#977c61", "#a38a71", "#ab906f"]; g.fillStyle = "#82756a"; g.fillRect(0, 0, 512, 352); for (let r = 0; r < 16; r++) for (let i = -1; i < 8; i++) { const x = i * bw + (r % 2 ? bw / 2 : 0); const t = T0[((i + 8) % 8 * 5 + r * 7 + (r * r) % 5) % 6]; g.fillStyle = t; for (const o of [0, 512]) g.fillRect(x + o + 1, r * bh + 1, bw - 3, bh - 3); } return c; };
  const battens = () => { const [c, g] = canvas(128, 4); g.fillStyle = "#1d1513"; g.fillRect(0, 0, 128, 4); for (let i = 0; i < 8; i++) { g.fillStyle = ["#4b3530", "#463029", "#503a33", "#483229"][i % 4]; g.fillRect(i * 16, 0, 11, 4); } return c; };
  const DRAW = (() => { const f = (g, text, x, y, w, size, font, fill) => { let s = size; do { g.font = font.replace("$", s); s -= 1; } while (g.measureText(text).width > w && s > 6); g.fillStyle = fill; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y); }, SANS = "bold $px Arial, Helvetica, sans-serif", SERIF = "bold $px Georgia, 'Times New Roman', serif", ITAL = "italic $px Georgia, 'Times New Roman', serif", plain = (bg, rows) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); for (const [text, y, size, font, fill, k = .92] of rows) f(g, text, w / 2, h * y, w * k, h * size, font, fill); };
    return { sand: (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#8f8a9a"); s.addColorStop(.3, "#d9b066"); s.addColorStop(.55, "#e8c27c"); s.addColorStop(.62, "#6fa3c4"); s.addColorStop(.74, "#c98a62"); s.addColorStop(1, "#a35f45"); g.fillStyle = s; g.fillRect(0, 0, w, h); f(g, "The Sand Bar", w / 2, h * .4, w * .8, h * .6, ITAL, "#26201f"); f(g, "INVERLOCH", w / 2, h * .85, w * .5, h * .17, SERIF, "#3c2620"); },
      park: (g, w, h) => { g.fillStyle = "#e6e6e2"; g.fillRect(0, 0, w * .56, h); g.fillStyle = "#9fc0d4"; g.fillRect(0, h * .72, w * .56, h * .28); g.fillStyle = "#1d62b3"; g.fillRect(w * .56, 0, w * .44, h); f(g, "Parklands", w * .28, h * .42, w * .44, h * .5, ITAL, "#1c4d93"); f(g, "LAND NOW SELLING", w * .78, h * .5, w * .38, h * .3, SANS, "#ffffff"); },
      gas: (g, w, h) => { g.fillStyle = "#e9e8e4"; g.fillRect(0, 0, w, h); g.fillStyle = "#b8322e"; g.fillRect(0, h * .6, w, h * .4); f(g, "INVERLOCH GAS & HIRE", w / 2, h * .32, w * .92, h * .42, SERIF, "#9c2b2b"); f(g, "MECHANICAL REPAIRS   GAS DELIVERY   TYRES", w / 2, h * .8, w * .9, h * .2, SANS, "#f4f1ea"); },
      bakery: plain("#14211f", [["A Slice of Paradise", .24, .22, ITAL, "#4fb0ac"], ["BAKERY", .62, .5, SANS, "#c9d4c0", .7]]), auskick: plain("#e2e3df", [["INVERLOCH AUSKICK", .5, .42, SANS, "#2b2f63"]]), name: plain("#4c2a21", [["C.J. BUTCHER PAVILION", .54, .6, SERIF, "#c9a15a"]]), home: plain("#15181a", [["HOME OF THE", .27, .3, SERIF, "#a9b3a4", .7], ["SEA EAGLES", .7, .46, SERIF, "#c3ccbb"]]),
      hotondo: plain("#4b3a9c", [["HOTONDO HOMES", .42, .42, SANS, "#eeeaf6"], ["Inverloch", .8, .24, ITAL, "#d6cfee"]]), chapmans: plain("#17191b", [["CHAPMANS", .38, .46, SERIF, "#eeeeea", .8], ["Free Range Butchery", .76, .24, SERIF, "#d8d8d2", .7]]), hue: plain("#1a1c1f", [["HUE INVERLOCH", .38, .4, SANS, "#f0f0ec", .82], ["PAINTING SERVICES", .76, .22, SANS, "#d8473f", .7]]), slice: plain("#101d1e", [["A Slice of Paradise", .32, .36, ITAL, "#3fa5a5"], ["BAKERY", .72, .4, SANS, "#e9ebe4", .6]]), cape: plain("#1c3a78", [["CAPEVIEW", .5, .5, SANS, "#f1f3f6", .86]]),
      times: plain("#43484b", [["TIMEKEEPERS", .3, .42, SANS, "#eceeec"], ["BOX", .75, .42, SANS, "#eceeec"]]), club: plain("#3e4245", [["INVERLOCH-KONGWAK", .32, .3, SANS, "#f1f2ef", .94], ["FOOTBALL NETBALL CLUB", .68, .3, SANS, "#f1f2ef", .94]]),
      eagles: (g, w, h) => { g.fillStyle = "#e9eaee"; g.fillRect(0, 0, w, h); g.fillStyle = "#1b2560"; g.fillRect(h * .03, h * .03, w - h * .06, h * .94); f(g, "Home Of The", w / 2, h * .23, w * .7, h * .24, ITAL, "#f2c22e"); f(g, "SEA", w / 2, h * .5, w * .8, h * .3, SERIF, "#f2c22e"); f(g, "EAGLES", w / 2, h * .8, w * .8, h * .3, SERIF, "#f2c22e"); } }; })();
  // (packed in rows on one 1024 by 1024 sheet, 138 pixels to a metre, the small ones more)
  { const S = 1024, PX = 138, rows = [], [c, g] = canvas(S, S); g.fillStyle = "#222"; g.fillRect(0, 0, S, S); for (const q of [...words].sort((a, b) => b.h - a.h)) { const k = q.w < 1 ? 1.6 : 1, w = Math.round(q.w * PX * k), h = Math.round(q.h * PX * k); let r = rows.find(r => r.h >= h && r.x + w + 4 <= S); if (!r) { const l = rows[rows.length - 1]; rows.push(r = { x: 0, y: l ? l.y + l.h + 4 : 0, h }); }
      g.save(); g.translate(r.x, r.y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); DRAW[q.key](g, w, h); g.restore(); q.at = [(r.x + 1) / S, 1 - (r.y + h - 1) / S, (r.x + w - 1) / S, 1 - (r.y + 1) / S]; r.x += w + 4; }
    const last = rows[rows.length - 1]; if (last.y + last.h > S) console.warn("Inverloch: the club rooms' boards don't fit their sheet"); for (const q of words) { const o = out(q.a, q.b, q.off); mapped(signs, X(...o(q.a), q.h0), X(...o(q.b), q.h0), X(...o(q.b), q.h1), X(...o(q.a), q.h1), rgb(0xffffff), q.at); } signs.map = c; }
  const matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], made = (k, more) => ({ positions: new Float32Array(k.P), colors: new Float32Array(k.C), ...(k.U.length ? { uvs: new Float32Array(k.U) } : {}), roughness: .88, doubleSide: true, matrix, ...more });
  const parts = [made(solid), made(brick, { map: bricks(), roughness: .94 }), made(slats, { map: battens(), roughness: .8 }), made(signs, { map: signs.map, roughness: .7 })];
  parts.push({ positions: new Float32Array(under.P), colors: new Float32Array(under.C), normals: new Float32Array(under.N), roughness: .95, doubleSide: true, matrix });
  if (ground[1].length) parts.push({ positions: new Float32Array(ground[1]), color: [.105, .215, .052], roughness: .96, doubleSide: true, matrix, onMesh: lawn });
  if (ground[2].length) parts.push({ positions: new Float32Array(ground[2]), color: rgb(0x8b8c8b), roughness: .96, doubleSide: true, matrix, onMesh: gravel });
  m.addParts(parts);
  return { base, topAt, triangles: (solid.P.length + brick.P.length + slats.P.length + signs.P.length + ground[1].length + ground[2].length) / 9 };
}
// where nobody of the model's stands: on the raised ground, their feet would be under it
export const noPeople = (x, z) => { const [u, v] = uv(x, z); return u > -21 && u < 57 && v > -8 && v < 25; };
