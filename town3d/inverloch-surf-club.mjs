// The Inverloch Surf Life Saving Club, 163 Surf Parade (Ash, 23 December 2026: "Yes" to rebuilding it from Street View; "Only use new photos, it changes a
// lot", "Discard any photos from before 2022", "Don't use anything from that 2014 photo"). In place of the model's own grey box, which it leaves out where
// globalThis.anOwnClub is set (tools/lidar/model_lidar.py, apply_own_club).
//
// Where it stands is OpenStreetMap's outline (way 205424781, ODbL): its north wall, and its east corner. The rest was looked at in photos and drawn by hand, no
// picture of anyone's is in here: the car park side in Google Street View, October 2025, from Surf Parade at both ends (walls, doors and windows worked out
// from their angles, good to 20 cm or so); the beach side, the roofs and the deck in photos from the air of 2024 and 2025, the newest in the Bass Coast
// Post, 12 December 2025 (good to half a metre). The club's badge is theirs, so its sign here is the red and yellow of the patrol flags.
//
// u: metres along the front from the west end of the mapped wall, v: metres back from the front (towards the sea), h: over the concrete outside.
const W = [-2451.1, 1033.7], E = [-2422.3, 1030.7], L = Math.hypot(E[0] - W[0], E[1] - W[1]), DX = (E[0] - W[0]) / L, DZ = (E[1] - W[1]) / L;
export const at = (u, v) => [W[0] + DX * u - DZ * v, W[1] + DZ * u + DX * v];

const BRICK = [0xe6cda6, 0xe0c69d, 0xead3af, 0xe3c9a1], CLAD = [0x9db0ba, 0x91a5b0], ROOF = 0x4a6c9c, TRIM = 0x2c4058, STEEL = 0x8f9a9e, GLASS = 0x24323b, FRAME = 0xe9ebe9, DOOR = 0xd9c9b0, ZINC = 0x8a949c, NAVY = 0x222c38, DECK = 0x8d8a84;
export const BAND = 2.72;  // where the brick stops and the boards start: the floor upstairs, and the deck
// how high the roofs are along the front. Both fall to the west, the way the canopy does, and curve over at the west end
const ROOF_W = [[2.5, 4.72], [3.7, 5.12], [6, 5.62], [9.3, 6.02], [12.1, 6.24], [15.4, 6.46]], ROOF_E = [[18.6, 5.32], [19.7, 5.45], [24, 6], [27, 6.42], [30.1, 6.9]];
export const roofAt = u => { const R = u < 17 ? ROOF_W : ROOF_E; let i = 1; while (i < R.length - 1 && u > R[i][0]) i++; const [a, b] = [R[i - 1], R[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
const BACK = 10.5;                                             // how deep the main part is
export const SOLID = [                                         // what you can't walk or drive through: [u0, u1, v0, v1]
  [3.8, 15.4, 0, BACK], [15.4, 19.5, 2, BACK], [19.5, 29.2, 0, BACK], [15.4, 15.65, -1.75, 0], [8.4, 15.2, BACK, 14], [15.2, 31.9, BACK, 13.6], [29.2, 31.9, 1.2, BACK], [2.3, 3.8, 1.6, 6.4]];
// windows and doors on the front: [u0, u1, h0, h1, panes]
export const FRONT = { up: [[5.33, 6.09, 3.45, 4.5, 1], [7.75, 8.5, 3.45, 4.5, 1], [10.03, 10.78, 3.45, 4.5, 1], [13.55, 14.3, 3.45, 4.5, 1], [20.82, 23.2, 3.62, 5.22, 3], [24.8, 27.1, 3.62, 5.22, 3], [28.2, 28.62, 3.62, 5.22, 1]],
  garage: [20.83, 26.6, 0, 2.18], steel: [[10.9, 12.03], [7.32, 8.45]], open: [8.45, 9.2], louvre: [9.85, 10.9] };

export function installSurfClub(THREE, m, { grid } = {}) {
  let seed = 163; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const P = [], C = [], col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; };
  let base = -1e9; for (let u = 3.8; u <= 29.2; u += 1) base = Math.max(base, m.groundAt(...at(u, -.3))); base += .29;  // (the concrete's top: inverloch-streets.mjs lays it 0.29 over the ground)
  const X = (u, v, h) => { const [x, z] = at(u, v); return [x, base + h, z]; };
  const tri = (a, b, c, t) => { P.push(...a, ...b, ...c); C.push(...t, ...t, ...t); }, quad = (a, b, c, d, t) => { tri(a, b, c, t); tri(a, c, d, t); };
  // a box, all six sides
  const box = (u0, u1, v0, v1, h0, h1, hex, k = 1) => { const c = h => [X(u0, v0, h), X(u1, v0, h), X(u1, v1, h), X(u0, v1, h)], lo = c(h0), hi = c(h1); quad(...hi, rgb(hex, k)); quad(...lo, rgb(hex, k * .6));
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], rgb(hex, k * (i % 2 ? .9 : 1))); } };
  // a wall from a to b (u, v), from h0 up to top(t) (t: 0 at a, 1 at b), in courses: brick is blocks, each its own shade; boards are strips, light and dark
  const wall = (a, b, h0, top, kind) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t, h) => X(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h), hi = typeof top === "number" ? () => top : top, most = Math.max(...[0, .25, .5, .75, 1].map(hi)), brick = kind === "brick";
    const tall = brick ? .272 : .17, n = Math.max(1, Math.round(l / (brick ? .8 : 2.4))); let row = 0;
    for (let h = h0; h < most - 1e-3; h += tall, row++) for (let i = 0; i < n + (brick && row % 2 ? 1 : 0); i++) { const s = brick && row % 2 ? .5 : 0, t0 = Math.max(0, (i - s) / n), t1 = Math.min(1, (i + 1 - s) / n), y0 = Math.min(hi(t0), h + tall), y1 = Math.min(hi(t1), h + tall); if (y0 <= h && y1 <= h) continue;
      quad(q(t0, Math.min(h, y0)), q(t1, Math.min(h, y1)), q(t1, y1), q(t0, y0), brick ? rgb(BRICK[Math.floor(rnd() * 4)], .97 + rnd() * .06) : rgb(CLAD[row % 2])); } };
  // a flat piece on a wall, `off` proud of it. side: which wall (n: the front, s: the back, e, w)
  const flat = (side, where, s0, s1, h0, h1, off, t) => { const p = (s, h) => side === "n" ? X(s, where - off, h) : side === "s" ? X(s, where + off, h) : side === "e" ? X(where + off, s, h) : X(where - off, s, h); quad(p(s0, h0), p(s1, h0), p(s1, h1), p(s0, h1), t); };
  // a window: a white frame 3 cm proud, and its panes 2 cm more
  const win = (side, where, s0, s1, h0, h1, n = 1, frame = FRAME) => { flat(side, where, s0 - .06, s1 + .06, h0 - .06, h1 + .06, .03, rgb(frame)); const w = (s1 - s0) / n; for (let i = 0; i < n; i++) flat(side, where, s0 + w * i + (i ? .03 : 0), s0 + w * (i + 1) - (i < n - 1 ? .03 : 0), h0, h1, .05, rgb(GLASS, i % 2 ? 1.25 : 1)); };
  const pole = (u, v, h0, h1, r, hex) => { const o = k => [u + Math.cos(k * 1.0472) * r, v + Math.sin(k * 1.0472) * r]; for (let k = 0; k < 6; k++) quad(X(...o(k), h0), X(...o(k + 1), h0), X(...o(k + 1), h1), X(...o(k), h1), rgb(hex, .8 + (k % 3) * .1)); };
  // a sheet of roof between two edges: from (u0, v) to (u1, v) at the heights h(u), 16 cm thick, with its ribs
  const roof = (us, v0, v1, h, thick = .16) => { for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], n = Math.max(1, Math.round((b - a) / .62));
      for (let k = 0; k < n; k++) { const p = a + (b - a) * k / n, q = a + (b - a) * (k + 1) / n; quad(X(p, v0, h(p)), X(q, v0, h(q)), X(q, v1, h(q)), X(p, v1, h(p)), rgb(ROOF, k % 2 ? 1 : 1.09)); }
      quad(X(a, v0, h(a) - thick), X(b, v0, h(b) - thick), X(b, v1, h(b) - thick), X(a, v1, h(a) - thick), rgb(0xb9bfbf, .8)); for (const v of [v0, v1]) quad(X(a, v, h(a) - thick), X(b, v, h(b) - thick), X(b, v, h(b)), X(a, v, h(a)), rgb(TRIM)); }
    for (const u of [us[0], us[us.length - 1]]) quad(X(u, v0, h(u) - thick), X(u, v1, h(u) - thick), X(u, v1, h(u)), X(u, v0, h(u)), rgb(TRIM)); };
  const DOWN = -1.6, under = u => roofAt(u) - .17;  // (the walls go down into the ground, which drops away behind)

  // ---- the west wing: toilets below, boards above
  { const [u0, u1] = [3.8, 15.4], top = t => under(u0 + (u1 - u0) * t); wall([u0, 0], [u1, 0], DOWN, BAND, "brick"); wall([u0, 0], [u1, 0], BAND, top, "clad"); wall([u0, 0], [u0, BACK], DOWN, BAND, "brick"); wall([u0, 0], [u0, BACK], BAND, under(u0), "clad");
    wall([u1, 0], [u1, 2], DOWN, BAND, "brick"); wall([u1, 0], [u1, 1], BAND, under(u1), "clad"); wall([u0, BACK], [u1, BACK], DOWN, BAND, "brick"); wall([u0, BACK], [u1, BACK], BAND, top, "clad");
    for (const [a, b] of FRONT.steel) { flat("n", 0, a, b, .02, 2.12, .03, rgb(ZINC)); flat("n", 0, (a + b) / 2 - .09, (a + b) / 2 + .09, 1.1, 1.28, .05, rgb(0x2f6fb4)); }
    { const [a, b] = FRONT.louvre; for (let h = .02, i = 0; h < 2.1; h += .15, i++) flat("n", 0, a, b, h, h + .15, .03, rgb(CLAD[i % 2])); } flat("n", 0, ...FRONT.open, .02, 2.12, .03, rgb(0x16181a));
    flat("n", 0, 5.55, 5.88, 1.85, 2.15, .03, rgb(0xaeb4b6)); flat("n", 0, 6.65, 6.9, 4.25, 4.5, .03, rgb(0xc9cfd0));  // vents
    for (const v of [2.2, 3.2, 4.2]) win("w", u0, v, v + .5, 3.35, 4.6);
    // the brick screen on the end, and its flat top
    wall([2.3, 1.6], [2.3, 6.4], DOWN, 2.25, "brick"); wall([2.3, 1.6], [3.8, 1.6], DOWN, 2.25, "brick"); wall([2.3, 6.4], [3.8, 6.4], DOWN, 2.25, "brick"); box(2.2, 3.79, 1.5, 6.5, 2.25, 2.37, STEEL); }

  // ---- the east wing: the garage below, boards above
  { const [u0, u1] = [19.5, 29.2], top = t => under(u0 + (u1 - u0) * t); wall([u0, 0], [u1, 0], DOWN, BAND, "brick"); wall([u0, 0], [u1, 0], BAND, top, "clad"); wall([u1, 0], [u1, BACK], DOWN, BAND, "brick"); wall([u1, 0], [u1, BACK], BAND, under(u1), "clad");
    wall([u0, 0], [u0, 2], DOWN, BAND, "brick"); wall([u0, 0], [u0, 1], BAND, under(u0), "clad"); wall([u0, BACK], [u1, BACK], BAND, top, "clad");
    const [a, b, , h] = FRONT.garage; flat("n", 0, a - .08, b + .08, 0, h + .08, .025, rgb(0xa58f6c)); for (let i = 0; i < 8; i++) flat("n", 0, a, b, .02 + h / 8 * i, h / 8 * (i + 1), .045, rgb(DOOR, i % 2 ? 1 : .955));
    win("e", u1, 2.4, 4.6, 3.1, 5.1, 2, 0x3a4248); win("e", u1, 6.6, 9, 2.85, 5.05, 2, 0x3a4248); }

  for (const [a, b, h0, h1, n] of FRONT.up) win("n", 0, a, b, h0, h1, n);

  // ---- the brick tower between them, open at the top with the air conditioners in it, and the way in under it
  { const u0 = 14.57, u1 = 20.5, v0 = .95, v1 = 6.9, H = 7.24, I = .22; wall([u0, v0], [u1, v0], BAND, H, "brick"); wall([u0, v1], [u1, v1], 5, H, "brick"); wall([u0, v0], [u0, v1], 5, H, "brick"); wall([u1, v0], [u1, v1], 5, H, "brick");
    wall([u0 + I, v0 + I], [u1 - I, v0 + I], 6.3, H, "brick"); wall([u0 + I, v1 - I], [u1 - I, v1 - I], 6.3, H, "brick"); wall([u0 + I, v0 + I], [u0 + I, v1 - I], 6.3, H, "brick"); wall([u1 - I, v0 + I], [u1 - I, v1 - I], 6.3, H, "brick");
    quad(X(u0, v0, 6.32), X(u1, v0, 6.32), X(u1, v1, 6.32), X(u0, v1, 6.32), rgb(0x8f9698)); for (const [a, b, c, d] of [[u0 - .03, u1 + .03, v0 - .03, v0 + I + .02], [u0 - .03, u1 + .03, v1 - I - .02, v1 + .03], [u0 - .03, u0 + I + .02, v0 + I + .02, v1 - I - .02], [u1 - I - .02, u1 + .03, v0 + I + .02, v1 - I - .02]]) box(a, b, c, d, H, H + .07, 0x8a8f8a);
    for (const u of [16.2, 17.9]) box(u, u + 1.15, 2.6, 3.1, 6.34, 7.12, 0xd9dcda);
    // its sign: a white square with the patrol flag's red and yellow
    box(16.5, 17.68, v0 - .14, v0 - .015, 5.38, 6.56, 0xf1f1ec); flat("n", v0 - .14, 16.75, 17.43, 5.98, 6.3, .02, rgb(0xc8202c)); flat("n", v0 - .14, 16.75, 17.43, 5.66, 5.98, .02, rgb(0xf3c51f));
    // the way in: brick back wall 2 m in, a floor over it, glass doors in dark frames
    wall([15.4, 2], [19.5, 2], DOWN, BAND + 1, "brick"); quad(X(15.4, .95, BAND + .02), X(19.5, .95, BAND + .02), X(19.5, 2, BAND + .02), X(15.4, 2, BAND + .02), rgb(0xd8d6cc)); quad(X(15.4, -.4, .015), X(19.5, -.4, .015), X(19.5, 2, .015), X(15.4, 2, .015), rgb(0xb4b3ab));
    flat("n", 2, 17.35, 19.4, .03, 2.2, .03, rgb(NAVY)); for (let i = 0; i < 3; i++) flat("n", 2, 17.45 + i * .64, 17.97 + i * .64, .15, 2.08, .05, rgb(0x46565f, i === 1 ? 1.2 : 1)); }
  // the canopy over it: up from the west to the east, on a boarded blade wall and a post
  { const hc = u => 3.36 + (u - 14.9) * .187, us = [14.7, 17.4, 20.2]; roof(us, -2, .93, hc, .13); const b = [15.4, 15.65]; wall([b[0], -1.7], [b[0], 0], -.4, hc(b[0]) - .14, "clad"); wall([b[1], -1.7], [b[1], 0], -.4, hc(b[0]) - .14, "clad"); pole(15.53, -1.75, -.3, hc(15.4) - .13, .1, STEEL); pole(19.6, -1.75, -.3, hc(19.6) - .13, .09, STEEL); }

  // ---- the roofs
  roof(ROOF_W.map(p => p[0]).map(u => Math.min(u, 14.52)), -.65, BACK + .6, roofAt); roof(ROOF_E.map(p => p[0]).map(u => Math.max(u, 20.56)).filter((u, i, a) => !i || u > a[i - 1]), -.65, BACK + .6, roofAt);
  roof([18.9, 20.54], -.65, .9, roofAt); roof([14.54, 15.9], -.65, .9, roofAt);   // (their ends, in front of the tower)
  roof([14.54, 17.5, 20.54], 6.95, BACK + .6, u => 5.75 + (u - 14.54) * .1); wall([15.4, BACK], [19.5, BACK], BAND, 5.7, "clad");
  // solar panels, three rows on the west roof
  for (const [a, b, v] of [[4.4, 9.4, 1.8], [4.6, 9.6, 4.4], [6.6, 12.6, 7.3]]) { const n = Math.round((b - a) / 1.05), w = (b - a) / n; for (let i = 0; i < n; i++) { const p = a + w * i + .03, q = a + w * (i + 1) - .03, hp = roofAt(p) + .1, hq = roofAt(q) + .1; quad(X(p, v, hp), X(q, v, hq), X(q, v + 1.65, hq + .12), X(p, v + 1.65, hp + .12), rgb(0x18222f, i % 2 ? 1.15 : 1)); quad(X(p, v + 1.65, roofAt(p)), X(q, v + 1.65, roofAt(q)), X(q, v + 1.65, hq + .12), X(p, v + 1.65, hp + .12), rgb(0x9aa0a4)); } }

  // ---- the beach side: two parts built out from the back, each under its own lower roof
  const out = (u0, u1, v1, h0, h1) => { const h = v => h0 + (h1 - h0) * (v - BACK) / (v1 - BACK); wall([u0, v1], [u1, v1], BAND, h1 - .1, "clad"); for (const u of [u0, u1]) wall([u, BACK], [u, v1], BAND, t => h0 + (h1 - h0) * t - .1, "clad");
    const a = u0 - .3, b = u1 + .3, y = v1 + .35, n = Math.round((b - a) / .62); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; quad(X(p, BACK + .02, h(BACK)), X(q, BACK + .02, h(BACK)), X(q, y, h(y)), X(p, y, h(y)), rgb(ROOF, i % 2 ? .97 : 1.06)); }
    quad(X(a, y, h(y) - .15), X(b, y, h(y) - .15), X(b, y, h(y)), X(a, y, h(y)), rgb(TRIM)); for (const u of [a, b]) quad(X(u, BACK + .02, h(BACK) - .15), X(u, y, h(y) - .15), X(u, y, h(y)), X(u, BACK + .02, h(BACK)), rgb(TRIM)); };
  out(8.4, 15.2, 14, 5.35, 4.95); wall([8.4, 14], [15.2, 14], DOWN * 2, BAND, "brick"); wall([8.4, BACK], [8.4, 14], DOWN * 2, BAND, "brick"); wall([15.2, 13.6], [15.2, 14], DOWN * 2, BAND, "brick");
  for (const u of [8.9, 12, 13.6]) { win("s", 14, u, u + 1.05, 4.05, 4.45); win("s", 14, u, u + 1.05, 1.5, 1.9); }
  out(15.2, 20.3, 12.6, 5.5, 5.2); win("s", 12.6, 16, 16.8, 3.7, 4.5); win("s", 12.6, 18.7, 19.5, 3.7, 4.5);
  win("s", BACK, 4.9, 5.7, 3.5, 4.6); win("s", BACK, 6.7, 7.4, 3.5, 4.4);
  win("s", BACK, 21, 23.4, BAND + .08, 4.95, 3, 0x3a4248); win("s", BACK, 24.3, 26.7, 3.45, 4.95, 3, 0x3a4248); win("s", BACK, 27.6, 28.3, 3.3, 4.95, 1);

  // ---- the deck, round the back and up the east side, boarded in underneath
  { const D = 13.6, S = 31.9, N = 1.2; wall([15.2, D], [S, D], DOWN * 2, BAND - .14, "clad"); wall([S, N], [S, D], DOWN * 2, BAND - .14, "clad"); wall([29.2, N], [S, N], DOWN * 2, BAND - .14, "clad"); flat("s", D, 15.7, 17.6, -.1, 2.1, .03, rgb(0x55686f));
    const boards = (u0, u1, v0, v1) => { const n = Math.round((v1 - v0) / .5); for (let i = 0; i < n; i++) { const a = v0 + (v1 - v0) * i / n, b = v0 + (v1 - v0) * (i + 1) / n; quad(X(u0, a, BAND), X(u1, a, BAND), X(u1, b, BAND), X(u0, b, BAND), rgb(DECK, i % 2 ? 1 : .94)); } };
    boards(15.2, 20.3, 12.6, D + .08); boards(20.3, 29.2, BACK, D + .08); boards(29.2, S + .08, N - .08, D + .08);
    const edge = (a, b, c, d) => box(a, b, c, d, BAND - .16, BAND - .012, TRIM); edge(15.2, S + .1, D + .02, D + .1); edge(S + .02, S + .1, N - .1, D + .02); edge(29.2, S + .02, N - .1, N - .02);
    // the railing: posts, a top rail and wires
    const rail = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.7), p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], along = a[1] === b[1]; for (let i = 0; i <= n; i++) pole(...p(i / n), BAND, BAND + 1.04, .03, STEEL);
      const bar = (h, w, hex) => along ? box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1] - w, a[1] + w, h - w, h + w, hex) : box(a[0] - w, a[0] + w, Math.min(a[1], b[1]), Math.max(a[1], b[1]), h - w, h + w, hex); bar(BAND + 1.06, .035, 0x6d7a80); for (const h of [.25, .5, .75]) bar(BAND + h, .009, 0x9aa5aa); };
    rail([15.25, D], [S, D]); rail([S, D], [S, N]); rail([S, N], [29.25, N]);
    // tables and benches on it
    for (const [u, v, side] of [[21.4, 12.5, 0], [23.8, 12.5, 0], [26.2, 12.5, 0], [28.6, 12.4, 0], [30.6, 10, 1], [30.6, 7.2, 1], [30.6, 4.4, 1]]) { const s = (a, b, c, d, e, f, x) => side ? box(u + c, u + d, v + a, v + b, BAND + e, BAND + f, x) : box(u + a, u + b, v + c, v + d, BAND + e, BAND + f, x);
      s(-.8, .8, -.35, .35, .7, .76, 0x9c9588); for (const c of [-.72, .48]) s(-.8, .8, c, c + .24, .42, .47, 0x8c867a); for (const a of [-.6, .52]) s(a, a + .08, -.66, .66, .02, .4, 0x565c5f); } }

  // ---- round it: the water tank behind the west wing, and the grey shed at the end of the car park
  { const t = [5.7, 12.4], g = m.groundAt(...at(...t)) - base; pole(...t, g - .5, g + 1.75, 1.35, 0xd3cfbf); const o = k => X(t[0] + Math.cos(k * 1.0472) * 1.35, t[1] + Math.sin(k * 1.0472) * 1.35, g + 1.75), mid = X(...t, g + 2); for (let k = 0; k < 6; k++) tri(o(k), o(k + 1), mid, rgb(0xddd9ca)); grid?.post(...at(...t), 1.35, (a, b) => [a, b]); }
  { const g = m.groundAt(...at(41.6, 3.6)) - base, [u0, u1, v0, v1] = [38, 45.2, 2, 5.2]; for (const [a, b] of [[[u0, v0], [u1, v0]], [[u0, v1], [u1, v1]], [[u0, v0], [u0, v1]], [[u1, v0], [u1, v1]]]) wall(a, b, g - .4, g + 2.3, "clad"); box(u0 - .15, u1 + .15, v0 - .15, v1 + .15, g + 2.3, g + 2.42, 0xa7adae); flat("n", v0, 39, 41.4, g + .05, g + 2.05, .03, rgb(ZINC)); grid?.polygon([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => at(...p))); }

  // the scrub on the bank between the club and the beach: low, thick and wind-blown
  const GREENS = [0x5d7040, 0x6b7d49, 0x51633a, 0x7a8a55], ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array, put = [];
  for (let tries = 0; put.length < 46 && tries < 900; tries++) { const u = 1 + rnd() * 36, v = 15.6 + rnd() * 9.5, r = .9 + rnd() * .9; if (put.some(q => Math.hypot(q[0] - u, q[1] - v) < (q[2] + r) * .62) || v - r < (u > 14.5 ? 14.2 : 14.7)) continue; put.push([u, v, r]);
    const g = m.groundAt(...at(u, v)) - base, a = rnd() * 6.28, tall = .7 + rnd() * .55, key = new Map(), t = GREENS[Math.floor(rnd() * 4)], o = i => { const k = [0, 1, 2].map(j => ico[i + j].toFixed(2)).join(); let w = key.get(k); if (w === undefined) key.set(k, w = .8 + rnd() * .4); const x = ico[i] * r * w, z = ico[i + 2] * r * w; return X(u + x * Math.cos(a) + z * Math.sin(a), v - x * Math.sin(a) + z * Math.cos(a), g + tall * .35 + ico[i + 1] * tall * w); };
    for (let i = 0; i < ico.length; i += 9) tri(o(i), o(i + 3), o(i + 6), rgb(t, .88 + rnd() * .24)); }

  for (const [u0, u1, v0, v1] of SOLID) grid?.polygon([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => at(...p)));
  m.addParts([{ positions: new Float32Array(P), colors: new Float32Array(C), roughness: .85, doubleSide: true, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }]);
  return { triangles: P.length / 9, base };
}
