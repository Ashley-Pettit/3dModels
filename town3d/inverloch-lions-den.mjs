// The Lions Den at Inverloch's Recreation Reserve (Ash, 23 December 2026: "yes go" to the Lions Den next, from his dad's photos), in place of the model's own
// box: the Lions' long charcoal shed and the taller one built on its east end, the electronic scoreboard, the Lions' community notice board, the mulch
// and mesh fence along the street, and the gravel in front.
//
// The long shed stands on OpenStreetMap's outline (22.4 by 6.8 m, ODbL; the new one isn't on the map). The rest is from Rod's 15 photos of 18 December 2026,
// which carry where he stood, which way he faced and his lens: the sheds and 14 of the cameras were solved for together (about 110 points, most within 3 pixels of
// 1400), so sizes are good to 10 or 15 cm. The long shed came out 22.5 by 6.9 m by itself. No picture of his is in here. The signs have the real words in plain
// lettering, without the hotel's emblem, or anyone's phone number, email or name as a contact. The Lions' emblem is the real one, from the picture Ash sent on
// 1 January 2027 ("Add to replace with authority given"): lions-international.webp, fetched by load() behind the loading screen. Without it, it's the plain disc it was.
//
// u: metres along the front from its west end, east being up; v: metres back from the front (north, to the street); h: over the floor.
const O = [-219.3, -617.4], Q = [-197.2, -613.5], L = Math.hypot(Q[0] - O[0], Q[1] - O[1]), UX = (Q[0] - O[0]) / L, UZ = (Q[1] - O[1]) / L, VX = UZ, VZ = -UX;
export const at = (u, v) => [O[0] + UX * u + VX * v, O[1] + UZ * u + VZ * v];
export const uv = (x, z) => { const a = x - O[0], b = z - O[1]; return [a * UX + b * UZ, a * VX + b * VZ]; };
export const gone = (x, z) => (x + 207.7) ** 2 + (z + 618.8) ** 2 < 81;  // the model's own box, which the app asks it to leave out

export const OLD = { u0: 0, u1: 22.3, v0: 0, v1: 6.93, eave: 2.84, ridge: 3.28 }, NEW = { u0: 22.21, u1: 33.95, v0: -1.32, v1: 8.58, eave: 3.25, ridge: 4.13 };
export const DOORS = { sliding: [0, 3.62, 6.69, 10.33], door: [13.11, 13.8], rollers: [[23.65, 26.86], [28.45, 31.63]], end: [-.4, .61] };
const box4 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], slant = -.29, on = t => [-4.33 + t * Math.cos(slant), 2.63 + t * Math.sin(slant)];
export const SCREEN = { t0: 0, t1: 3.66, h0: 2.1, h1: 3.95 }, HOARD = { t0: -.25, t1: 4.03, h0: .42, h1: 2.05 }, BOARD = { u0: 24.42, u1: 27.02, v: 10.86 }, FENCE = { u0: -12, u1: 36.6, v: 12.8 };
const thin = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; return [[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]]; };
// (his photos have one more, from the new shed's back corner to the street fence. It shut off the whole back of the sheds, so it's left out: Ash, 23 December 2026)
export const LOGS = [[[39.6, 3.45], [39.1, 5.6]], [[39.08, 5.72], [39.2, 8.6]]];
export const SOLID = [box4(OLD.u0, OLD.u1, OLD.v0, OLD.v1), box4(NEW.u0, NEW.u1, NEW.v0, NEW.v1), thin(on(HOARD.t0), on(HOARD.t1), .3), thin([BOARD.u0, BOARD.v], [BOARD.u1, BOARD.v], .2), Object.assign(thin([FENCE.u0, FENCE.v], [FENCE.u1, FENCE.v], .12), { fence: true }), ...LOGS.map(([a, b]) => Object.assign(thin(a, b, .34), { fence: true }))];
// the ground: gravel in front and at both ends, reaching the track round the oval, and mulch behind, up to the fence
export const GRAVEL = [[[-14, -7], [3.3, -10.5], [3.3, .5], [-14, .5]], [[3.3, -10.5], [11, -16.3], [22.6, -16.3], [22.6, .5], [3.3, .5]], [[22.6, -16.3], [44, -16.3], [44, .5], [22.6, .5]], [[33.6, .5], [34.05, .5], [34.05, 8.5], [33.6, 8.5]], [[34.05, .5], [44, .5], [44, 13.2], [34.05, 13.2]], [[-14, .5], [.3, .5], [.3, 6.3], [-3.7, 7.1], [-14, 7.1]], [[-14, 7.1], [-3.8, 7.1], [-3.8, 13.2], [-14, 13.2]]];
export const MULCH = [[[-3.9, 7], [.2, 6.1], [.2, 13.2], [-3.9, 13.2]], [[.2, 6.7], [22.5, 6.7], [22.5, 13.2], [.2, 13.2]], [[22.5, 8.4], [34, 8.4], [34, 13.2], [22.5, 13.2]]];
const RIM = [[-14, -7], [3.3, -10.5], [11, -16.3], [44, -16.3], [44, 13.2], [-14, 13.2]];  // (round the lot: it tucks into the grass along here)
const SLABS = [box4(22.21, 35.2, -2.62, -1.3), box4(33.93, 35.2, -1.3, .55)];
// what the model leaves out there, for clearPolygons: its tan path under the gravel, and a tree his photos show isn't there. Clockwise on the map, clear of the middle of every building
const latLon = q => { const [x, z] = at(...q); return [-38.637 - z / 111008.5, 145.73 + x / 87072]; };
export const clearings = [[[-13.3, -7.4], [-13.3, -.5], [3.3, -.5], [3.3, -10.9]], [[3.3, -10.9], [3.3, -.5], [22.6, -.5], [22.6, -15.8], [10.3, -15.8]], [[17.4, 8.8], [17.4, 11.2], [19.8, 11.2], [19.8, 8.8]]].map(R => ({ latLon: R.map(latLon), roads: true }));
export const noPeople = (x, z) => { const [u, v] = uv(x, z); return u > -.6 && u < 35.4 && v > -2.8 && v < 9; };

let emblem = null;
export async function load(base = import.meta.url) { if (emblem) return emblem; try { const im = new Image(); im.src = new URL("lions-international.webp?v=1", base).href; await Promise.race([im.decode(), new Promise((_, no) => setTimeout(no, 8000, new Error("too slow")))]); emblem = im; } catch (e) { console.warn("Inverloch: the Lions' emblem could not be loaded", e); } return emblem; }

export function installLionsDen(THREE, T, m, { grid, gravel, mulch } = {}) {
  let seed = 2001; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; }, land = (u, v) => m.groundAt(...at(u, v));
  let base = -1e9; for (const R of [...SLABS, box4(0, 22.3, -.1, .1)]) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 2; j++) base = Math.max(base, land(R[0][0] + (R[1][0] - R[0][0]) * i / 12, R[0][1] + (R[2][1] - R[0][1]) * j / 2)); base += .08;
  const X = (u, v, h) => { const [x, z] = at(u, v); return [x, base + h, z]; }, heap = () => ({ P: [], C: [], U: [] }), solid = heap(), iron = heap(), signs = heap(), mesh = heap();
  const tri = (a, b, c, t, k = solid) => { k.P.push(...a, ...b, ...c); k.C.push(...t, ...t, ...t); }, quad = (a, b, c, d, t, k = solid) => { tri(a, b, c, t, k); tri(a, c, d, t, k); };
  const ring = (R, h0, h1, hex, k = 1) => { const lo = R.map(p => X(...p, h0)), hi = R.map(p => X(...p, h1)); quad(...hi, rgb(hex, k)); quad(...lo, rgb(hex, k * .6)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], rgb(hex, k * (i % 2 ? .9 : 1))); } };
  const box = (u0, u1, v0, v1, h0, h1, hex, k) => ring(box4(u0, u1, v0, v1), h0, h1, hex, k);
  const pole = (u, v, h0, h1, r, hex, n = 8) => { const o = k => [u + Math.cos(k * Math.PI * 2 / n) * r, v + Math.sin(k * Math.PI * 2 / n) * r]; for (let k = 0; k < n; k++) { quad(X(...o(k), h0), X(...o(k + 1), h0), X(...o(k + 1), h1), X(...o(k), h1), rgb(hex, .84 + (k % 3) * .08)); tri(X(...o(k), h1), X(...o(k + 1), h1), X(u, v, h1), rgb(hex)); } };
  const out = (a, b, off) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l * off, y = -(b[0] - a[0]) / l * off; return p => [p[0] + x, p[1] + y]; };  // (towards whoever has a on their left and b on their right)
  const flat = (a, b, h0, h1, off, hex, k) => { const o = out(a, b, off); quad(X(...o(a), h0), X(...o(b), h0), X(...o(b), h1), X(...o(a), h1), rgb(hex, k)); };
  const part = (a, b, s, e) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [s, e].map(q => [a[0] + (b[0] - a[0]) * q / l, a[1] + (b[1] - a[1]) * q / l]); };
  // corrugated iron on a wall from a to b, from h0 to top(s) (s: metres along), `off` proud. Its ribs are 76 mm apart, four to the picture
  const clad = (a, b, h0, top, { off = 0, breaks = [], tint = 1 } = {}) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = off ? out(a, b, off) : p => p, K = [0, ...breaks, l], hi = typeof top === "number" ? () => top : top; for (let i = 0; i + 1 < K.length; i++) { const [p, q] = part(a, b, K[i], K[i + 1]).map(o), s = K[i] / .304, e = K[i + 1] / .304; quad(X(...p, h0), X(...q, h0), X(...q, hi(K[i + 1])), X(...p, hi(K[i])), rgb(0xffffff, tint), iron); iron.U.push(s, 0, e, 0, e, 1, s, 0, e, 1, s, 1); } };
  const DARK = 0x6a686b, TRIM = 0x59575a, PIPE = 0xdfe1dd, ZINC = 0xb4babc, LOW = -.9;  // (charcoal, lighter and warmer than it looks: the town's light takes a dark colour down to navy)

  // ---- the two sheds: walls, gables, low roofs in bare zinc, dark edges
  const shed = (S, ends) => { const { u0, u1, v0, v1, eave, ridge } = S, c = (v0 + v1) / 2, w = v1 - v0, peak = s => eave + (ridge - eave) * (1 - Math.abs(s - w / 2) / (w / 2)), over = .06;
    clad([u0, v0], [u1, v0], LOW, eave); clad([u1, v1], [u0, v1], LOW, eave, { tint: .96 }); if (ends.w) clad([u0, v1], [u0, v0], LOW, peak, { breaks: [w / 2] }); if (ends.e) clad([u1, v0], [u1, v1], LOW, peak, { breaks: [w / 2] });
    const n = Math.round((u1 - u0) / .76); for (let i = 0; i < n; i++) { const a = u0 - over + (u1 - u0 + over * 2) * i / n, b = u0 - over + (u1 - u0 + over * 2) * (i + 1) / n, t = rgb(ZINC, i % 2 ? .96 : 1.04), h = eave + .05; for (const v of [v0 - over, v1 + over]) quad(X(a, v, h), X(b, v, h), X(b, c, ridge + .05), X(a, c, ridge + .05), t); }
    for (const [v, s] of [[v0 - over, -1], [v1 + over, 1]]) box(u0 - over, u1 + over, Math.min(v, v + s * .09), Math.max(v, v + s * .09), eave - .1, eave + .06, TRIM);
    for (const u of [u0 - over, u1 + over]) for (const v of [v0 - over, v1 + over]) quad(X(u, v, eave - .1), X(u, c, ridge - .1), X(u, c, ridge + .07), X(u, v, eave + .07), rgb(TRIM)); };
  shed(OLD, { w: 1 }); shed(NEW, { w: 1, e: 1 });
  const pipe = (u, v, h0, h1) => box(u - .05, u + .05, v - .05, v + .05, h0, h1, PIPE);
  pipe(10.57, -.07, -.3, 2.76); pipe(22.27, -1.4, -.3, 3.17); pipe(27.54, -1.4, -.3, 3.17); pipe(28, 8.65, -.3, 3.17); pipe(22.27, 8.65, -.3, 3.17); pipe(22.05, 7, -.3, 2.76); pipe(10, 7, 2.22, 2.76);

  // ---- the front of the long shed: three sliding doors on a rail, then the Lions' door and their triangle
  { const D = DOORS.sliding; for (let i = 0; i < 3; i++) { clad([D[i] + (i ? .02 : .04), 0], [D[i + 1] + (i < 2 ? .1 : 0), 0], .03, 2.68, { off: i === 1 ? .05 : .09, tint: .92 }); flat([D[i + 1] - .03, 0], [D[i + 1] + .03, 0], .03, 2.68, .1, TRIM); if (i < 2) box(D[i + 1] - .1, D[i + 1] + .06, -.16, -.02, -.02, .1, 0x8b9196); }
    box(0, 10.4, -.13, -.01, 2.69, 2.77, 0xa9b2b8); box(10.12, 10.17, -.13, -.09, .95, 1.2, 0x15171a);
    const [a, b] = DOORS.door; flat([a - .05, 0], [b + .05, 0], 0, 2.1, .015, TRIM); flat([a, 0], [b, 0], .02, 2.06, .03, 0x605e61); box(a + .06, a + .16, -.09, -.03, .98, 1.04, 0xb9bdbd); }
  // its west end: the meter box, and the plumber's sign
  ring([[-.16, 6.26], [0, 6.26], [0, 6.76], [-.16, 6.76]], .94, 1.61, 0xe2d8c2); flat([0, 6.6], [0, 6.42], LOW, .94, .05, TRIM);

  // ---- the new shed: two roller doors, lights, the side door, and the concrete along the front and round the corner
  for (const [a, b] of DOORS.rollers) { const v = NEW.v0, H = 2.64, n = 24; flat([a - .1, v], [b + .1, v], 0, H + .1, .015, TRIM); for (let i = 0; i < n; i++) flat([a, v], [b, v], .03 + (H - .03) * i / n, .03 + (H - .03) * (i + 1) / n, .03, DARK, i % 2 ? 1.12 : .86); flat([a, v], [b, v], .02, .09, .04, 0x9aa0a3); box((a + b) / 2 - .2, (a + b) / 2 + .2, v - .08, v - .03, .85, .89, 0x14171a); }
  for (const u of [25.22, 30.04]) box(u - .1, u + .1, NEW.v0 - .16, NEW.v0 - .02, 2.78, 2.92, 0xc9cbc6); box(NEW.u1 + .02, NEW.u1 + .16, -.05, .15, 2.8, 2.94, 0xc9cbc6);
  { const [a, b] = DOORS.end, u = NEW.u1; flat([u, a - .05], [u, b + .05], 0, 2.1, .015, TRIM); flat([u, a], [u, b], .02, 2.06, .03, 0x605e61); box(u + .03, u + .1, a + .08, a + .15, .98, 1.05, 0xc9cccc); }
  for (const R of SLABS) ring(R, -.7, .0, 0xb7b5ab); { const R = [[.3, -.02], [2.95, -.02], [2.9, -3.3], [1.25, -3.3]], P = R.map(([u, v]) => { const [x, z] = at(u, v); return [x, land(u, v) + .1, z]; }); quad(...P, rgb(0x9b9a92)); }
  pole(22.75, 4.2, 4, 5.35, .025, 0x4a4d4f, 5); box(22.68, 22.82, 4.1, 4.3, 4.85, 5.05, 0xc9ccca); { const g = land(34.2, 7.75) - base; pole(34.22, 7.75, g - .1, g + .14, .09, 0xe4e5e1); pole(34.22, 7.75, g + .14, g + .24, .19, 0xf0f1ee, 10); }

  // ---- the lettering: one drawing, each board with its own place on it
  const words = [], board = (a, b, h0, h1, key, off = .03, tip) => words.push({ key, a, b, h0, h1, off, tip, w: Math.hypot(b[0] - a[0], b[1] - a[1]), h: h1 - h0 });
  board([17.62, 0], [18.76, 0], 1.36, 2.19, "den", .04, 1); board([0, .88], [0, .3], 2.16, 2.84, "tinman", .03); { const u = NEW.u1; flat([u, 3.03], [u, 4.25], 1.12, 3.52, .02, 0xd9dcdd); board([u, 3.05], [u, 4.23], 1.14, 3.5, "club", .035); }
  for (const [u, v, e] of [[13.48, 0, 0], [NEW.u1, .1, 1]]) { const p = k => { const a = k * Math.PI / 5, s = Math.cos(a) * .075, h = 1.72 + Math.sin(a) * .075; return e ? X(u + .04, v + s, h) : X(u + s, v - .04, h); }; for (let k = 0; k < 10; k++) tri(p(k), p(k + 1), e ? X(u + .04, v, 1.72) : X(u, v - .04, 1.72), rgb(k % 2 ? 0xd9a520 : 0x24489a)); }  // (the small plaques on their doors)

  // ---- the electronic scoreboard, dark, on two steel posts over the hotel's hoarding: it faces the oval
  { const g = land(...on(1.8)) - base, H = SCREEN, S = HOARD, a = on(H.t0), b = on(H.t1), c = on(S.t0), d = on(S.t1), back = out(a, b, -.2), back2 = out(c, d, -.05);
    ring([a, b, back(b), back(a)], g + H.h0, g + H.h1, 0xc6ccce); flat(...part(a, b, .05, 3.61), g + H.h0 + .05, g + H.h1 - .05, .012, 0x545456); for (let i = 1; i < 8; i++) flat(...part(a, b, 3.66 * i / 8 - .004, 3.66 * i / 8 + .004), g + H.h0 + .05, g + H.h1 - .05, .015, 0x626264);
    ring([c, d, back2(d), back2(c)], g + S.h0, g + S.h1, 0xd2d8da); board(c, d, g + S.h0 + .02, g + S.h1 - .02, "espy", .012);
    const B = [back2(d), back2(c)]; for (let i = 0; i < 8; i++) flat(...part(...B, .5 * i + .24, .5 * i + .28), g + S.h0, g + S.h1, .02, 0xaab1b4); const R = [back(b), back(a)]; for (let i = 0; i < 6; i++) flat(...part(...R, .61 * i + .28, .61 * i + .36), g + H.h0 + .04, g + H.h1 - .04, .02, 0xa2a9ad); for (const h of [.6, 1.25]) flat(...R, g + H.h0 + h, g + H.h0 + h + .05, .025, 0xe2e6e7);
    for (const t of [.72, 2.95]) { const p = out(a, b, -.31)(on(t)); ring(box4(p[0] - .08, p[0] + .08, p[1] - .08, p[1] + .08), g - .3, g + 3.72, 0xb2b9bc); pole(...p, g - .2, g + .1, .32, 0xb2b1a8, 7); } }

  // ---- the Lions' community notice board, read from the street
  { const { u0, u1, v } = BOARD, g = land((u0 + u1) / 2, v) - base, BLUE = 0x1f4fb0, a = [u1, v], b = [u0, v], t = 1.7, s = .86, w = u1 - u0; for (const u of [u0 - .06, u1 + .06]) { pole(u, v, g - .2, g + 1.78, .05, 0x9aa2a5); grid?.post(...at(u, v), .08, (p, q) => [p, q]); }
    box(u0, u1, v - .05, v + .03, g + s, g + t, BLUE); const k = [[.05, .86], [.92, 1.7], [1.76, w - .05]]; ["people", "join", "market"].forEach((key, i) => board(...part(a, b, ...k[i]), g + s + .05, g + t - .05, key, .045)); board(...part(a, b, .68, 1.92), g + t, g + t + .27, "notice", .02, .2); { const p = (w, h) => X(u0 + 1.3 + w, v + .005, g + t + h); quad(p(.62, 0), p(-.62, 0), p(-.372, .27), p(.372, .27), rgb(0xc9ccc9)); } }

  // ---- the mesh fence along the street: black posts, a wire along the top, mesh you can see through
  { const { u0, u1, v } = FENCE, n = Math.round((u1 - u0) / 2.7), H = 1.62, y = u => land(u, v) - base; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; pole(u, v, y(u) - .2, y(u) + H + .06, .032, 0x1d2022, 6); if (i < n) { const e = u0 + (u1 - u0) * (i + 1) / n, a = y(u), b = y(e); quad(X(u, v, a + .04), X(e, v, b + .04), X(e, v, b + H), X(u, v, a + H), rgb(0xffffff), mesh); mesh.U.push(0, 0, 20, 0, 20, 12, 0, 0, 20, 12, 0, 12); for (const h of [.08, H]) quad(X(u, v, a + h - .012), X(e, v, b + h - .012), X(e, v, b + h + .012), X(u, v, a + h + .012), rgb(0x2a2e30)); } } }

  // ---- the logs that edge the parking, and the small sign by them
  for (const [a, b] of LOGS) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], y = [a, b].map(p => land(...p) - base + .17), o = (p, h, k) => { const c = k * Math.PI / 4; return X(p[0] + n[0] * Math.cos(c) * .16, p[1] + n[1] * Math.cos(c) * .16, h + Math.sin(c) * .16); }; for (let k = 0; k < 8; k++) { quad(o(a, y[0], k), o(b, y[1], k), o(b, y[1], k + 1), o(a, y[0], k + 1), rgb(0xab9f8c, .82 + (k % 3) * .1)); tri(o(a, y[0], k), o(a, y[0], k + 1), X(...a, y[0]), rgb(0xc2b299)); tri(o(b, y[1], k), o(b, y[1], k + 1), X(...b, y[1]), rgb(0xc2b299)); } }
  { const p = [39.7, 3.35], g = land(...p) - base; box(p[0] - .04, p[0] + .04, p[1] - .04, p[1] + .04, g - .2, g + 1.3, 0xa89f92); box(p[0] - .07, p[0] - .04, p[1] - .3, p[1] + .22, g + .74, g + 1.12, 0xb4a998); grid?.post(...at(...p), .08, (a, b) => [a, b]); }

  // ---- the ground, in pieces of a metre or so, a hand's width over the land
  const clip = (R, ax, k, s) => { const r = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], p = (a[ax] - k) * s, q = (b[ax] - k) * s; if (p >= 0) r.push(a); if (p * q < 0) { const t = p / (p - q); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return r; };
  const inside = (R, u, v) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > v) !== (R[j][1] > v) && u < (R[j][0] - R[i][0]) * (v - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
  const RISE = .075, ALL = [...GRAVEL, ...MULCH], off = (u, v, [[a, c], , [b, d]]) => Math.hypot(Math.max(a - u, 0, u - b), Math.max(c - v, 0, v - d));
  // (it comes out of the grass over its last metre, all along the rim; and within 3 m of the concrete it comes up to that, so there's no step where the land falls away)
  const rim = (u, v) => Math.min(...RIM.map(([a, b], i) => { const [c, d] = RIM[(i + 1) % RIM.length], x = c - a, y = d - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * t, v - b - y * t); }));
  const lift = (u, v) => { const g = land(u, v) - .07 + (RISE + .07) * Math.min(1, rim(u, v)), t = 1 - Math.min(...SLABS.map(R => off(u, v, R))) / 3; return t > 0 ? Math.max(g, g + (base - .03 - g) * Math.min(1, t * 1.25)) : g; };
  const sheet = (Z, more = 0) => { const P = [];
    for (const R of Z) { const a0 = Math.floor(Math.min(...R.map(p => p[0]))), a1 = Math.max(...R.map(p => p[0])), b0 = Math.floor(Math.min(...R.map(p => p[1]))), b1 = Math.max(...R.map(p => p[1])); for (let i = a0; i < a1; i++) for (let j = b0; j < b1; j++) { const S = clip(clip(clip(clip(R, 0, i, 1), 0, i + 1, -1), 1, j, 1), 1, j + 1, -1); if (S.length < 3) continue; const C = S.map(([u, v]) => { const [x, z] = at(u, v); return [x, lift(u, v) + more, z]; }); for (let k = 1; k + 1 < C.length; k++) P.push(...C[0], ...C[k], ...C[k + 1]); } } return P; };
  const stones = sheet(GRAVEL), bark = sheet(MULCH, .02);
  const topAt = (x, z) => { const [u, v] = uv(x, z); if (u < -14 || u > 44 || v < -16.3 || v > 13.2) return null; if (SLABS.some(R => inside(R, u, v))) return base; return ALL.some(R => inside(R, u, v)) ? lift(u, v) : null; };
  (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const t = topAt(x, z); return t == null ? g : Math.max(g, t); } });
  for (const R of SOLID) grid?.polygon(Object.assign(R.map(p => at(...p)), { fence: R.fence }));

  // ---- the pictures, all drawn here: iron, mesh and the signs
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const ribs = () => { const [c, g] = canvas(128, 4), s = g.createLinearGradient(0, 0, 32, 0); s.addColorStop(0, "#545254"); s.addColorStop(.3, "#706e71"); s.addColorStop(.55, "#807e81"); s.addColorStop(.8, "#646266"); s.addColorStop(1, "#545254"); for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 32, 0); g.fillStyle = s; g.fillRect(0, 0, 32, 4); g.restore(); } return c; };
  const { DRAW } = (() => { const f = (g, text, x, y, w, size, font, fill, left) => { let s = size; do { g.font = font.replace("$", s); s -= 1; } while (g.measureText(text).width > w && s > 5); g.fillStyle = fill; g.textAlign = left ? "left" : "center"; g.textBaseline = "middle"; g.fillText(text, x, y); }, SANS = "bold $px Arial, Helvetica, sans-serif", ITAL = "italic bold $px Arial, Helvetica, sans-serif", SERIF = "bold $px Georgia, 'Times New Roman', serif", rows = (g, w, h, R) => { for (const [text, y, size, font, fill, k = .9, x = .5, left] of R) f(g, text, w * x, h * y, w * k, h * size, font, fill, left); }, fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); }, disc = (g, x, y, r) => { if (emblem) { const w = r * 2.3, h = w * emblem.naturalHeight / emblem.naturalWidth; g.imageSmoothingQuality = "high"; g.drawImage(emblem, x - w / 2, y - h / 2, w, h); return; } g.fillStyle = "#e0ab2b"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#24489a"; g.beginPath(); g.arc(x, y, r * .66, 0, 7); g.fill(); };  // (the Lions' emblem, or a plain gold and blue disc if it didn't load)
    return { DRAW: { den: (g, w, h) => { fill(g, w, h, "#e9ebea"); disc(g, w / 2, h * .42, h * .13); rows(g, w, h, [["INVERLOCH LIONS", .68, .1, SANS, "#2b3a4c", .5], ["Frank McGarvey", .79, .09, SANS, "#2b3a4c", .44], ["DEN", .9, .1, SANS, "#2b3a4c", .3]]); },
      tinman: (g, w, h) => { fill(g, w, h, "#e6e8e6"); rows(g, w, h, [["TINMAN", .27, .26, SANS, "#1c1e20"], ["TUCKER", .52, .26, SANS, "#1c1e20"], ["ROOF PLUMBING", .8, .13, SANS, "#1c1e20"]]); },
      club: (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#c9d3ee"); s.addColorStop(.45, "#4a66c6"); s.addColorStop(1, "#1d3aa6"); g.fillStyle = s; g.fillRect(0, 0, w, h); disc(g, w / 2, h * .32, w * .27); rows(g, w, h, [["LIONS CLUB of INVERLOCH", .05, .045, SANS, "#1b3a94", .94], ["& DISTRICT Inc.", .1, .042, SANS, "#1b3a94", .6], ["The Lions Den", .605, .07, SANS, "#f1f3f7", .92], ...["Come join us", "now to help", "do our amazing", "work in the", "Inverloch", "community"].map((t, i) => [t, .69 + i * .048, .042, ITAL, "#f0cf7a", .8])]); },
      espy: (g, w, h) => { fill(g, w, h, "#e8e9e6"); g.fillStyle = "#a9cfd6"; g.fillRect(0, 0, w * .285, h); g.fillStyle = "#d9c9bd"; g.beginPath(); g.moveTo(0, h * .3); g.lineTo(w * .2, h * .52); g.lineTo(w * .285, h * .66); g.lineTo(w * .285, h); g.lineTo(0, h); g.fill(); g.fillStyle = "#8d6a62"; g.beginPath(); g.moveTo(0, h * .16); g.lineTo(w * .09, h * .22); g.lineTo(w * .21, h * .5); g.lineTo(w * .15, h * .54); g.lineTo(0, h * .42); g.fill(); g.fillStyle = "#4a3a38"; g.fillRect(w * .11, h * .8, w * .13, h * .2); g.fillRect(0, h * .78, w * .05, h * .22);
        rows(g, w, h, [["SPORTS BAR  |  DINING ROOM  |  LIVE MUSIC  |  FUNCTIONS", .22, .075, SANS, "#4c2430", .64, .64], ["INVERLOCH'S", .43, .12, SERIF, "#5c2230", .34, .335, 1], ["FAVOURITE", .59, .12, SERIF, "#5c2230", .34, .335, 1], ["MEETING PLACE", .75, .12, SERIF, "#5c2230", .42, .335, 1]]); g.fillStyle = "#5c2230"; g.beginPath(); g.ellipse(w * .87, h * .62, h * .23, h * .29, 0, 0, 7); g.fill(); rows(g, w, h, [["ESPLANADE", .57, .085, SERIF, "#ecdcc0", .115, .87], ["HOTEL", .68, .085, SERIF, "#ecdcc0", .09, .87]]); },
      notice: (g, w, h) => { fill(g, w, h, "#eceeed"); rows(g, w, h, [["LIONS", .3, .46, SERIF, "#1f58b8", .4], ["COMMUNITY NOTICE BOARD", .76, .32, SANS, "#1f58b8", .78]]); },
      people: (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#d9c9c6"); s.addColorStop(.55, "#8f78ab"); s.addColorStop(1, "#6a4f95"); g.fillStyle = s; g.fillRect(0, 0, w, h); disc(g, w / 2, h * .29, h * .2); g.fillStyle = "#eab02c"; g.fillRect(0, h * .55, w, h * .09); g.fillRect(0, h * .88, w, h * .09); rows(g, w, h, [["We are", .595, .08, SANS, "#4a3570", .4, .25], ["Ordinary People doing", .7, .1, ITAL, "#f4f2f6"], ["Amazing Things for", .78, .09, ITAL, "#f4f2f6"], ["our Community", .85, .08, ITAL, "#f4f2f6"], ["Come join us", .925, .08, SANS, "#4a3570", .5, .7]]); },
      join: (g, w, h) => { fill(g, w, h, "#e6ecec"); rows(g, w, h, [["BY ENJOYING", .13, .13, SANS, "#2c63b4"], ["YOURSELF", .29, .13, SANS, "#2c63b4"], ["YOU'RE HELPING", .45, .13, SANS, "#2c63b4", .94], ["OTHERS!", .61, .13, SANS, "#2c63b4"], ["JOIN LIONS", .82, .19, SANS, "#d03a30", .94]]); },
      market: (g, w, h) => { fill(g, w, h, "#e8edec"); disc(g, w / 2, h * .13, h * .1); rows(g, w, h, [["Inverloch", .33, .13, SANS, "#22305c"], ["Community", .46, .12, SANS, "#d24438"], ["Farmers Market", .59, .12, SANS, "#d24438", .94], ["@ The Glade", .73, .08, SANS, "#2b2f36"], ["8am - 1pm", .82, .08, SANS, "#2b2f36"], ["Last Sunday each month", .91, .08, SANS, "#2b2f36", .92]]); } } }; })();
  { const S = 1024, rows = [], [c, g] = canvas(S, S); fillAll(); function fillAll() { g.fillStyle = "#222"; g.fillRect(0, 0, S, S); }
    for (const q of [...words].sort((a, b) => b.h * (b.key === "espy" ? 1 : 1.35) - a.h * (a.key === "espy" ? 1 : 1.35))) { const PX = q.key === "espy" ? 178 : 240, w = Math.round(q.w * PX), h = Math.round(q.h * PX); let r = rows.find(r => r.h >= h && r.x + w + 4 <= S); if (!r) { const l = rows[rows.length - 1]; rows.push(r = { x: 0, y: l ? l.y + l.h + 4 : 0, h }); } g.save(); g.translate(r.x, r.y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); DRAW[q.key](g, w, h); g.restore(); q.at = [(r.x + 1) / S, 1 - (r.y + h - 1) / S, (r.x + w - 1) / S, 1 - (r.y + 1) / S]; r.x += w + 4; }
    const last = rows[rows.length - 1]; if (last.y + last.h > S) console.warn("Inverloch: the Lions Den's signs don't fit their sheet");
    // (tip: a triangle, or a board with its top corners cut off. The share of the width each top corner comes in, 1 for a point)
    for (const q of words) { const o = out(q.a, q.b, q.off), [s0, t0, s1, t1] = q.at, k = q.tip === 1 ? .5 : q.tip || 0, [p, r] = part(q.a, q.b, q.w * k, q.w * (1 - k)), A = X(...o(q.a), q.h0), B = X(...o(q.b), q.h0), C = X(...o(r), q.h1), D = X(...o(p), q.h1), w = rgb(0xffffff); quad(A, B, C, D, w, signs); const sc = s0 + (s1 - s0) * (1 - k), sd = s0 + (s1 - s0) * k; signs.U.push(s0, t0, s1, t0, sc, t1, s0, t0, sc, t1, sd, t1); } signs.map = c; }
  const matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], made = (k, more) => ({ positions: new Float32Array(k.P), colors: new Float32Array(k.C), ...(k.U.length ? { uvs: new Float32Array(k.U) } : {}), roughness: .85, doubleSide: true, matrix, ...more });
  // (the mesh is a drawing with holes in it: the material skips what's clear, so nothing has to be drawn in order)
  const wire = () => { const [c, g] = canvas(64, 64); g.clearRect(0, 0, 64, 64); g.strokeStyle = "#2b2f31"; g.lineWidth = 3.4; for (const [a, b, d, e] of [[-4, -4, 68, 68], [-4, 68, 68, -4]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } return c; };
  const parts = [made(solid), made(iron, { map: ribs(), roughness: .7 }), made(signs, { map: signs.map, roughness: .7 }), made(mesh, { map: wire(), onMesh: M => { const t = M.material; if (t) { t.alphaTest = .3; t.transparent = false; t.needsUpdate = true; } M.castShadow = false; } }),
    { positions: new Float32Array(stones), color: rgb(0x8b8c8b), roughness: .96, doubleSide: true, matrix, onMesh: gravel }, { positions: new Float32Array(bark), color: rgb(0x9c7a5a), roughness: .96, doubleSide: true, matrix, onMesh: mulch }];
  m.addParts(parts);
  return { base, topAt, triangles: (solid.P.length + iron.P.length + signs.P.length + mesh.P.length + stones.length + bark.length) / 9 };
}
