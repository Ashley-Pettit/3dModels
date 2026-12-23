// Inverloch's second boat ramp and what stands round it: the South Gippsland Yacht Club's clubhouse, its two boat sheds, the sandy yard full of dinghies, the
// scrub and the rock wall (Ash, 23 December 2026, with a satellite picture he'd drawn the ramp's two sides on: "Fix the 2nd boat ramp and the area there").
// The model's own ramp was a slab 8 m wide and 45 m long that stood off the beach, straight out to sea, with lawn all round it.
//
// Where the ramp runs is his two lines and OpenStreetMap's slipway (way 1117561265, ODbL), which agree to about 2 m. The rest is read off his picture by eye,
// to a few metres, and rounded: no picture is in here, and nothing is traced. Heights, walls, doors, windows and which boats are out are made up: only roofs
// show from above. The ground was fitted to it by tools/inverloch/yacht_club.py, which reads PLAN: run that again after moving anything in it.
//
// Metres: x east, z south. `ramp`: from the yard down to the sand, how wide, and how high each end is. `flat`: ground brought to about one height.
export const PLAN = {
  "ramp": {"from": [97, -125.8], "to": [73, -116], "wide": 5.2, "top": 6.25, "foot": 4.95},
  "sand": [
    [[79, -169.5], [90, -170], [107, -169], [113, -162], [121, -155.5], [132, -152.5], [133, -146], [121, -147.5], [112, -151.5], [109.5, -155], [90, -148], [90, -141], [97, -135.5], [102, -130], [101, -124.5], [96, -122.5], [90, -125], [85, -130], [81.8, -138], [78.6, -152], [75.6, -161.5], [77, -168]],
    [[134, -131], [136, -122], [127, -114.5], [116.5, -115.5], [117.5, -121.5], [126, -125]]],
  "scrub": [
    [[58, -166], [73, -167], [75, -151], [81, -136], [86, -128.5], [80, -124.5], [70, -121.5], [58, -121]],
    [[111, -150], [121, -146], [119, -143.5], [113, -138.5], [106, -132.5], [100, -134.5], [101, -140]],
    [[105, -126.5], [110, -128.5], [117, -136], [123, -140.5], [130, -140], [132, -132], [125, -127], [116, -123], [113, -117.5], [102, -120.5]],
    [[111, -167], [128, -167], [128, -155.5], [121, -157.5], [114, -163.5]]],
  "flat": [[[89, -139], [89, -155], [109, -159], [109, -143]], [[73, -161], [78, -162], [82, -139], [76, -138]]]
};
const { ramp: R, sand: YARD, scrub: SCRUB } = PLAN;
const L = Math.hypot(R.to[0] - R.from[0], R.to[1] - R.from[1]), DX = (R.to[0] - R.from[0]) / L, DZ = (R.to[1] - R.from[1]) / L;
export const rampAt = (s, w) => [R.from[0] + DX * s - DZ * w, R.from[1] + DZ * s + DX * w];  // (s: metres down it; w: across, up the beach side being less than 0)
const rampUV = (x, z) => { const a = x - R.from[0], b = z - R.from[1]; return [a * DX + b * DZ, -a * DZ + b * DX]; };
export const inside = (ring, x, z) => { let k = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [ax, az] = ring[i], [bx, bz] = ring[j]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) k = !k; } return k; };
// a building: its middle, which way its long side runs (radians from east, towards the south), how long and how deep
export const CLUB = { at: [99, -148.8], turn: -.314, long: 20, deep: 10.4 }, NORTH = { at: [98.5, -164.4], turn: .03, long: 15.8, deep: 5.2 }, WEST = { at: [76.9, -150.2], turn: 1.277, long: 23, deep: 4.4 };
const HUTS = [{ at: [91.6, -132.4], turn: -.3, long: 3.4, deep: 3.2, high: 2.4, hex: 0x3b453c, roof: 0x2f3631 }, { at: [94.6, -135.6], turn: -.3, long: 2.8, deep: 2.4, high: 2.2, hex: 0xb9b2a0, roof: 0xc9c5b8 }];
export const corners = (b, o = 0) => { const c = Math.cos(b.turn), s = Math.sin(b.turn), u = b.long / 2 + o, v = b.deep / 2 + o; return [[-u, -v], [u, -v], [u, v], [-u, v]].map(([p, q]) => [b.at[0] + p * c - q * s, b.at[1] + p * s + q * c]); };
// the rock wall along the shore, from the foot of the ramp round to in front of the car park: its foot, and the top of it
export const ROCKS = { toe: [[81.5, -113], [91, -115.2], [100, -113], [109, -110.6], [119, -106.5], [129, -102.6], [138, -104], [146, -108]], top: [[85.5, -117.6], [93, -120.4], [101, -118.6], [110, -116], [120, -112.4], [130, -108.6], [138, -109.6], [146, -113.6]] };
// [x, z, which way the bow points (radians from east), length, hull, cover or 0, a mast's height or 0]
export const BOATS = [[82.6, -153.4, 1.1, 3.9, 0xe2c62f, 0, 0], [85.2, -152.2, .9, 3.6, 0xc9604f, 0xd9b8a8, 0], [84.6, -147.6, 1.4, 4.2, 0xeeeeea, 0, 5.6], [84.9, -143.2, 1.25, 3.8, 0xb86a5a, 0xc7b7ae, 0], [86.6, -139.2, .8, 4, 0xe8e8e4, 0x8fa0ab, 0],
  [81.6, -157.6, 1.35, 4.4, 0xe9e9e6, 0x3a5a86, 0], [83.6, -160.4, 1.3, 4.2, 0xdedfdc, 0x34507a, 0], [97.2, -159.2, .45, 4.4, 0xf1f1ee, 0, 6], [101.4, -160, .3, 4.2, 0xa9b0b3, 0xc5cacb, 0], [91.4, -160.2, 1.5, 4, 0xf0f0ec, 0, 5.4], [90.2, -138.2, .5, 4.1, 0xf2f2ee, 0, 0]];
export const CATS = [[82.2, -165.6, 1.52, 1], [85.3, -165.4, 1.55, 1], [88.4, -165.7, 1.5, 0]];  // (beach catamarans in a row: x, z, which way they point, a mast or not)
const latLon = ring => ring.map(([x, z]) => [-38.637 - z / 111008.5, 145.73 + x / 87072]);
const strip = () => [[-3, -4], [L + 3, -4], [L + 3, 4], [-3, 4]].map(p => rampAt(...p));
// the model's own trees and boxes where any of it goes
export const clearings = [...YARD, strip(), ...[CLUB, NORTH, WEST].map(b => corners(b, 1.5)), [...ROCKS.top, ...ROCKS.toe.slice().reverse()]].map(r => ({ latLon: latLon(r) }));
export const gone = () => false;
export const noPeople = (x, z) => x > 56 && x < 148 && z > -172 && z < -100 && ([...YARD, ...SCRUB, strip()].some(r => inside(r, x, z)) || inside([...ROCKS.top, ...ROCKS.toe.slice().reverse()], x, z));

export function installYachtClub(THREE, m, { grid } = {}) {
  let seed = 1908; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; }, F = a => new Float32Array(a), I4 = new THREE.Matrix4().elements, same = (x, z) => [x, z];
  const heap = () => ({ P: [], C: [], U: [] }), solid = heap(), slab = heap(), sign = heap();
  const tri = (a, b, c, t, k = solid) => { k.P.push(...a, ...b, ...c); k.C.push(...t, ...t, ...t); }, quad = (a, b, c, d, t, k = solid) => { tri(a, b, c, t, k); tri(a, c, d, t, k); };
  const land = (x, z) => m.groundAt(x, z), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  // ---- the ramp: level across, never rising on the way down, in half metre steps. It's lifted over the ground by what the ground needs, 6 cm at least
  const half = R.wide / 2, us = []; for (let s = -1; s < L + 1.21; s += .5) us.push(s);
  const over = s => { let y = -1e9; for (let k = 0; k <= 8; k++) y = Math.max(y, land(...rampAt(s, -half + R.wide * k / 8))); return y + .06; }, ys = us.map(over); for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.max(ys[i], ys[i + 1]);
  // (over its last 7 m it tilts to lie on the sand, or its lower side would stand clear of the beach)
  const lie = s => { const t = Math.max(0, Math.min(1, (s - L + 7) / 7)); return t * t * (3 - 2 * t); }, high = (i, w) => ys[i] + (Math.min(ys[i], land(...rampAt(us[i], w)) + .05) - ys[i]) * lie(us[i]);
  const spot = (s, w, y) => { const p = rampAt(s, w); return [p[0], y - land(...p), p[1]]; }, across = [-1, -.5, 0, .5, 1].map(t => t * half);
  const tone = s => { const k = (Math.floor(s / 3) % 2 ? .95 : 1) * (Math.round(s * 2) % 2 ? .94 : 1), a = rgb(0xb7b2a6, k), t = Math.max(0, Math.min(1, (s - L + 5) / 5)); return mix(a, rgb(0xcdb98f, k), t * .8); };  // (joints every 3 m, grooves for tyres, and sand over its foot)
  for (let i = 0; i + 1 < us.length; i++) for (let k = 0; k < 4; k++) quad(spot(us[i], across[k], high(i, across[k])), spot(us[i], across[k + 1], high(i, across[k + 1])), spot(us[i + 1], across[k + 1], high(i + 1, across[k + 1])), spot(us[i + 1], across[k], high(i + 1, across[k])), tone(us[i]), slab);
  // its two edges: a low concrete beam down into the ground, and along the bank a wall of old sleepers
  for (const e of [-1, 1]) for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], rise = s => .1 * Math.min(1, Math.max(0, s - .4) / 1.5) * Math.min(1, Math.max(0, L - 3.5 - s) / 2), up = rise(a), up1 = rise(b), P = (s, w, y) => { const p = rampAt(s, w * e); return [p[0], y, p[1]]; }, t = tone(a), side = t.map(v => v * .8), ya = high(i, half * e), yb = high(i + 1, half * e); if (up + up1 < .01) continue;  // (it dies away at both ends, where the ramp lies on the ground)
    quad(P(a, half, ya + up), P(b, half, yb + up1), P(b, half + .22, yb + up1), P(a, half + .22, ya + up), t); quad(P(a, half, ya - .05), P(b, half, yb - .05), P(b, half, yb + up1), P(a, half, ya + up), side);
    quad(P(a, half + .22, ya + up), P(b, half + .22, yb + up1), P(b, half + .22, yb - 2.2), P(a, half + .22, ya - 2.2), side); }
  const slope = s => { const i = Math.max(0, Math.min(us.length - 2, Math.floor((s + 1) / .5))); return ys[i] + (ys[i + 1] - ys[i]) * Math.max(0, Math.min(1, (s - us[i]) / .5)); };
  // a box along any line on the map: from a to b, `w` wide, y0 to y1 (each end's own heights)
  const beam = (a, b, w, a0, a1, b0, b1, hex, k = 1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2, c = [[a, 1, a0, a1], [b, 1, b0, b1], [b, -1, b0, b1], [a, -1, a0, a1]].map(([p, s, y0, y1]) => [[p[0] + nx * s, y0, p[1] + nz * s], [p[0] + nx * s, y1, p[1] + nz * s]]);
    quad(c[0][1], c[1][1], c[2][1], c[3][1], rgb(hex, k * 1.06)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(c[i][0], c[j][0], c[j][1], c[i][1], rgb(hex, k * (i % 2 ? .86 : .96))); } };
  // (which side is the bank: the one with the higher ground)
  const bank = [-1, 1].map(e => [e, [4, 8, 12, 16].reduce((t, s) => t + land(...rampAt(s, (half + 2.5) * e)), 0)]).sort((a, b) => b[1] - a[1])[0][0];
  for (let s = 3; s < 17.9; s += 2.5) { const a = rampAt(s, (half + .45) * bank), b = rampAt(s + 2.46, (half + .45) * bank), ya = slope(s), yb = slope(s + 2.46); for (const [h, k] of [[0, .8], [.24, 1], [.48, .9]]) beam(a, b, .18, ya + h - (h ? 0 : .8), ya + h + .22, yb + h - (h ? 0 : .8), yb + h + .22, 0x7d6a52, k * (.94 + rnd() * .12)); beam(rampAt(s, (half + .62) * bank), rampAt(s + .16, (half + .62) * bank), .16, ya - .8, ya + .86, ya - .8, ya + .86, 0x6a5945); }

  // ---- buildings. `at`: u along the long side, v across it, h over the floor
  const frame = (b, floor) => { const c = Math.cos(b.turn), s = Math.sin(b.turn); return (u, v, h) => [b.at[0] + u * c - v * s, floor + h, b.at[1] + u * s + v * c]; };
  const grounds = b => { const q = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const [a, d] = [corners(b), 0], u = i / 8, v = j / 4, p = mix(mix(a[0], a[1], u), mix(a[3], a[2], u), v); q.push(land(...p)); } return [Math.min(...q), Math.max(...q)]; };
  const block = (at, u0, u1, v0, v1, h0, h1, hex, k = 1) => { const c = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; quad(...c.map(p => at(...p, h1)), rgb(hex, k * 1.05)); quad(...c.map(p => at(...p, h0)), rgb(hex, k * .6)); c.forEach((p, i) => { const q = c[(i + 1) % 4]; quad(at(...p, h0), at(...q, h0), at(...q, h1), at(...p, h1), rgb(hex, k * (i % 2 ? .9 : 1))); }); };
  // a gable roof along u: two slopes with some thickness, and the two gable ends
  const gable = (at, hu, hv, wall, rise, eave, hex, under, ends) => { for (const s of [-1, 1]) { const lo = wall - rise * eave / hv, A = [-hu - eave, (hv + eave) * s, lo], B = [hu + eave, (hv + eave) * s, lo], C = [hu + eave, 0, wall + rise], D = [-hu - eave, 0, wall + rise], up = q => at(q[0], q[1], q[2] + .1); quad(up(A), up(B), up(C), up(D), rgb(hex, s > 0 ? 1 : .93)); quad(at(...A), at(...B), at(...C), at(...D), rgb(under));
      quad(at(...A), at(...B), up(B), up(A), rgb(under, 1.1)); for (const e of [-1, 1]) { const a = e < 0 ? A : B, d = e < 0 ? D : C; quad(at(...a), at(...d), up(d), up(a), rgb(under, 1.1)); tri(at(hu * e, -hv * (s < 0 ? 1 : 0), wall), at(hu * e, hv * (s > 0 ? 1 : 0), wall), at(hu * e, 0, wall + rise), rgb(ends)); } } };
  const opening = (at, side, along, w, h0, h1, off, hex, edge = 0) => { // on a wall: side is "u" or "v" with the wall's place, along the other way
    const [axis, wall, s] = side, P = (a, h, o) => axis === "v" ? at(a, wall + s * o, h) : at(wall + s * o, a, h); if (edge) quad(P(along - w / 2 - .08, h0 - .08, off), P(along + w / 2 + .08, h0 - .08, off), P(along + w / 2 + .08, h1 + .08, off), P(along - w / 2 - .08, h1 + .08, off), rgb(edge)); quad(P(along - w / 2, h0, off + .015), P(along + w / 2, h0, off + .015), P(along + w / 2, h1, off + .015), P(along - w / 2, h1, off + .015), rgb(hex)); };
  const roller = (at, side, along, w, h, hex) => { opening(at, side, along, w, 0, h, .02, hex, 0x6d7377); const [axis, wall, s] = side, P = (a, y) => axis === "v" ? at(a, wall + s * .05, y) : at(wall + s * .05, a, y); for (let y = .3; y < h - .1; y += .3) quad(P(along - w / 2, y), P(along + w / 2, y), P(along + w / 2, y + .05), P(along - w / 2, y + .05), rgb(hex, .8)); };
  { // the clubhouse: pale boards under a long grey-green roof, solar panels on its north side, roller doors to the yard, windows to the water
    const [lo, hi] = grounds(CLUB), floor = hi + .12, at = frame(CLUB, floor), hu = CLUB.long / 2, hv = CLUB.deep / 2, W = 3.1;
    block(at, -hu, hu, -hv, hv, lo - floor - .3, .02, 0x9a958a); block(at, -hu, hu, -hv, hv, .02, W, 0xcfcdbf);
    for (let h = .45; h < W; h += .42) for (const [axis, wall, len] of [["v", hv, hu], ["u", hu, hv]]) for (const s of [-1, 1]) { const P = (a, y) => axis === "v" ? at(a, s * (wall + .012), y) : at(s * (wall + .012), a, y); quad(P(-len, h), P(len, h), P(len, h + .03), P(-len, h + .03), rgb(0xb3b1a3)); }
    gable(at, hu, hv, W, 1.35, .6, 0x96a094, 0x6f776e, 0xc4c2b3);
    const pitch = v => W + 1.35 * (1 - Math.abs(v) / hv) + .1; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const u0 = -hu + 1.6 + i * 1.08, v1 = -1 - j * 1.72, v0 = v1 - 1.64, y = v => pitch(v) + .07; quad(at(u0, v0, y(v0)), at(u0 + 1.02, v0, y(v0)), at(u0 + 1.02, v1, y(v1)), at(u0, v1, y(v1)), rgb(0x22303f)); }
    quad(at(3.4, -4.4, pitch(-4.4) + .05), at(9, -4.4, pitch(-4.4) + .05), at(9, -3.5, pitch(-3.5) + .05), at(3.4, -3.5, pitch(-3.5) + .05), rgb(0x59645c));  // (a strip of clear sheeting)
    for (const v of [-2.6, 1.6]) roller(at, ["u", -hu, -1], v, 3.2, 2.6, 0xa9b0ae); roller(at, ["v", -hv, -1], -5, 3, 2.6, 0xa9b0ae);
    opening(at, ["v", -hv, -1], 3.2, 1.9, 0, 2.15, .02, 0x33424a, 0xf0efe9); for (const u of [-.6, 6.6]) opening(at, ["v", -hv, -1], u, 1.7, 1, 2.1, .02, 0x3a4c57, 0xf0efe9);
    for (const u of [-7.6, -4.6, -1.6, 1.4, 4.4, 7.4]) opening(at, ["v", hv, 1], u, 2.4, .75, 2.4, .02, 0x3d5361, 0xf0efe9); for (const v of [-2.4, 2.4]) opening(at, ["u", hu, 1], v, 2, 1, 2.2, .02, 0x3a4c57, 0xf0efe9);
    for (const [u, w] of [[3.2, 8.6]]) { const y0 = 2.38, y1 = 2.98, P = (a, y) => at(a, -hv - .07, y); const q = [P(u + w / 2, y0), P(u - w / 2, y0), P(u - w / 2, y1), P(u + w / 2, y1)]; for (const i of [0, 1, 2, 0, 2, 3]) { sign.P.push(...q[i]); sign.U.push(...[[0, 0], [1, 0], [1, 1], [0, 1]][i]); } quad(...[P(u - w / 2 - .05, y0 - .05), P(u + w / 2 + .05, y0 - .05), P(u + w / 2 + .05, y1 + .05), P(u - w / 2 - .05, y1 + .05)].map(p => p), rgb(0x1f3c66)); }
    grid?.polygon(corners(CLUB)); }
  { // the shed along the north side: white roof, cream walls, four doors to the yard
    const [lo, hi] = grounds(NORTH), floor = hi + .06, at = frame(NORTH, floor), hu = NORTH.long / 2, hv = NORTH.deep / 2, W = 2.7; block(at, -hu, hu, -hv, hv, lo - floor - .3, W, 0xd6d0bd); gable(at, hu, hv, W, .75, .35, 0xe9eae8, 0xa9aaa6, 0xcfc9b6);
    for (const u of [-5.8, -1.95, 1.95, 5.8]) roller(at, ["v", hv, 1], u, 3, 2.35, 0x8f979a); grid?.polygon(corners(NORTH)); }
  // the long open-fronted shed down the west side, in five bays that step with the ground, sterns and bows showing out of the dark
  for (let i = 0; i < 5; i++) { const l = WEST.long / 5, c = Math.cos(WEST.turn), s = Math.sin(WEST.turn), o = (i - 2) * l, b = { at: [WEST.at[0] + c * o, WEST.at[1] + s * o], turn: WEST.turn, long: l, deep: WEST.deep }, [lo, hi] = grounds(b), floor = hi + .05, at = frame(b, floor), hu = l / 2, hv = WEST.deep / 2;
    // (v less than 0 is the yard's side)
    block(at, -hu, hu, -hv, hv, lo - floor - .3, .04, 0x9b9384); block(at, -hu, hu, hv - .12, hv, .04, 2.5, 0x8d9497); if (i === 0) block(at, -hu, -hu + .1, -hv + .27, hv - .13, .04, 2.5, 0x8d9497); if (i === 4) block(at, hu - .1, hu, -hv + .27, hv - .13, .04, 2.5, 0x8d9497)  /* (behind the corner post, not on it) */;
    quad(at(-hu, hv - .2, .06), at(hu, hv - .2, .06), at(hu, hv - .2, 2.45), at(-hu, hv - .2, 2.45), rgb(0x2a2d2e)); for (const u of [-hu, hu - .14]) block(at, u, u + .14, -hv + .1, -hv + .24, .04, 2.72, 0x6c6459);
    { const e = .3, A = [-hu, -hv - e, 2.86], B = [hu, -hv - e, 2.86], C = [hu, hv + e, 2.46], D = [-hu, hv + e, 2.46], up = q => at(q[0], q[1], q[2] + .08); quad(up(A), up(B), up(C), up(D), rgb(0xa3a9ab, i % 2 ? 1 : .97)); quad(at(...A), at(...B), at(...C), at(...D), rgb(0x5d6264)); quad(at(...A), at(...B), up(B), up(A), rgb(0x7d8385)); quad(at(...C), at(...D), up(D), up(C), rgb(0x7d8385)); for (const [p, q] of [[A, D], [B, C]]) quad(at(...p), at(...q), up(q), up(p), rgb(0x7d8385)); }
    if (i !== 2) for (const u of [-1.15, 1.05]) hull(at(u, .1, 0), WEST.turn - Math.PI / 2, 3.6, [0xe9e9e4, 0xd8c04a, 0x9fb6c4, 0xc8543f][Math.floor(rnd() * 4)], 0, 0, .35); }
  grid?.polygon(corners(WEST));
  for (const b of HUTS) { const [lo, hi] = grounds(b), at = frame(b, hi + .04), hu = b.long / 2, hv = b.deep / 2; block(at, -hu, hu, -hv, hv, lo - hi - .3, b.high, b.hex); block(at, -hu - .15, hu + .15, -hv - .15, hv + .15, b.high, b.high + .09, b.roof); opening(at, ["v", -hv, -1], 0, .95, .02, 2, .02, 0x59605a, 0x888d86); grid?.polygon(corners(b)); }

  // ---- boats: an open dinghy on a low cradle, its cover over it or its mast up
  function hull([x, y, z], turn, l, hex, cover, mast, lift = .42) { const c = Math.cos(turn), s = Math.sin(turn), P = (u, v, h) => [x + (u * c - v * s) * l, y + h, z + (u * s + v * c) * l], sec = [[-.5, .16, .02], [-.2, .19, 0], [.15, .165, .02], [.5, .012, .14]], H = l * .13 + .12, t = rgb(hex), low = rgb(hex, .8);
    for (let i = 0; i < 3; i++) { const [a, wa, ka] = sec[i], [b, wb, kb] = sec[i + 1]; for (const e of [-1, 1]) { quad(P(a, wa * e, lift + H), P(b, wb * e, lift + H), P(b, wb * e * .62, lift + kb), P(a, wa * e * .62, lift + ka), e > 0 ? t : t.map(v => v * .92)); quad(P(a, wa * e * .62, lift + ka), P(b, wb * e * .62, lift + kb), P(b, 0, lift + kb - .07), P(a, 0, lift + ka - .07), low); }
      const dk = cover ? H + .05 : H - .16, ct = cover ? rgb(cover, i % 2 ? .95 : 1) : rgb(0xc9c4b4, .8), ridge = cover ? .16 : 0; for (const e of [-1, 1]) quad(P(a, 0, lift + dk + ridge), P(b, 0, lift + dk + ridge * (i === 2 ? .2 : 1)), P(b, wb * e * (cover ? 1.06 : .9), lift + dk), P(a, wa * e * (cover ? 1.06 : .9), lift + dk), ct); }
    quad(P(-.5, -.16, lift + H), P(-.5, .16, lift + H), P(-.5, .1, lift + .02), P(-.5, -.1, lift + .02), low); if (lift > .4) for (const u of [-.28, .22]) for (const e of [-1, 1]) { const a = P(u, .11 * e, 0), d = .05; quad([a[0] - d, y - .15, a[2]], [a[0] + d, y - .15, a[2]], [a[0] + d, y + lift + .06, a[2]], [a[0] - d, y + lift + .06, a[2]], rgb(0x54585a)); quad([a[0], y - .15, a[2] - d], [a[0], y - .15, a[2] + d], [a[0], y + lift + .06, a[2] + d], [a[0], y + lift + .06, a[2] - d], rgb(0x54585a)); }
    if (mast) pole(P(.18, 0, 0), y + lift + H * .3, y + mast, .035, 0xd5d8da); }
  function pole([x, , z], y0, y1, r, hex) { const c = k => [x + Math.cos(k * 1.5708) * r, z + Math.sin(k * 1.5708) * r]; for (let k = 0; k < 4; k++) { const [a, b] = [c(k), c(k + 1)]; quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], rgb(hex, k % 2 ? .85 : 1)); } }
  for (const [x, z, turn, l, hex, cover, mast] of BOATS) { hull([x, land(x, z), z], turn, l, hex, cover, mast); grid?.post(x, z, .8, same); for (const e of [-1, 1]) grid?.post(x + Math.cos(turn) * l * .3 * e, z + Math.sin(turn) * l * .3 * e, .55, same); }
  for (const [x, z, turn, up] of CATS) { const c = Math.cos(turn), s = Math.sin(turn), y = land(x, z), P = (u, v, h) => [x + u * c - v * s, y + h, z + u * s + v * c]; for (const e of [-1, 1]) for (const [a, wa, b, wb] of [[-2.3, .12, .9, .16], [.9, .16, 2.4, .03]]) for (const f of [-1, 1]) { quad(P(a, e + wa * f, .52), P(b, e + wb * f, .52), P(b, e, .1), P(a, e, .1), rgb(0xf0f0ec, f > 0 ? 1 : .9)); quad(P(a, e, .55), P(b, e, .55), P(b, e + wb * f, .52), P(a, e + wa * f, .52), rgb(0xf4f4f0)); }
    quad(P(-1.5, -1, .6), P(.7, -1, .6), P(.7, 1, .6), P(-1.5, 1, .6), rgb(0x3c4247)); for (const u of [-1.55, .7]) { const a = P(u, -1.05, .57), b = P(u, 1.05, .57); beam([a[0], a[2]], [b[0], b[2]], .08, y + .55, y + .63, y + .55, y + .63, 0xc9cdcf); } if (up) pole(P(.7, 0, 0), y + .6, y + 7, .04, 0xd5d8da); grid?.post(x, z, 1.2, same); }

  // ---- the scrub: low round coast wattle and tea tree, close enough together to be one mass, a bit lower on the sea side
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array, GREENS = [0x59653a, 0x4c5a34, 0x66703f, 0x545f3d, 0x6f7748], DARK = [0x4f4d49, 0x5c5954, 0x45443f, 0x68645d, 0x56534e];
  const blob = ([x, z], y, rx, ry, rz, hex, rough, low = 1) => { const key = new Map(), a = rnd() * 6.28, ca = Math.cos(a), sa = Math.sin(a), q = []; for (let i = 0; i < ico.length; i += 3) { const k = ico[i].toFixed(2) + ico[i + 1].toFixed(2) + ico[i + 2].toFixed(2); let s = key.get(k); if (s === undefined) key.set(k, s = 1 - rough + rnd() * rough * 2); const px = ico[i] * rx * s, pz = ico[i + 2] * rz * s; q.push([x + px * ca + pz * sa, y + ico[i + 1] * ry * s, z - px * sa + pz * ca]); }
    for (let i = 0; i < q.length; i += 3) { const h = (q[i][1] + q[i + 1][1] + q[i + 2][1]) / 3 - y; if (h < -ry * .55) continue; tri(q[i], q[i + 1], q[i + 2], rgb(hex, (h > 0 ? 1.05 : low) * (.93 + rnd() * .14))); } };
  const shut = [CLUB, NORTH, WEST, ...HUTS].map(b => corners(b, 1.4)), bushes = [];
  for (const ring of SCRUB) { const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); for (let k = 0; k < 2600; k++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), r = 1.25 + rnd() * .95; if (!inside(ring, x, z)) continue; const [s, w] = rampUV(x, z);
      if (s > -3 && s < L + 3 && Math.abs(w) < half + 1.1 + r || shut.some(q => inside(q, x, z)) || YARD.some(q => inside(q, x, z)) || path(x, z) < 1.1 + r || bushes.some(b => Math.hypot(b[0] - x, b[1] - z) < (b[2] + r) * .74)) continue; bushes.push([x, z, r]); } }
  // the sandy track from the car park to the ramp's top (town.json has it: OpenStreetMap way 911735969): no scrub on it
  function path(x, z) { const T = [[139.5, -137.8], [122.6, -142.3], [115.6, -137], [107.9, -129.2], [100.3, -127.2]]; let d = 1e9; for (let i = 0; i + 1 < T.length; i++) { const [a, b] = [T[i], T[i + 1]], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } return d; }
  for (const [x, z, r] of bushes) { const h = r * (.75 + rnd() * .35) * (z > -126 ? .75 : 1.1); blob([x, z], land(x, z) + h * .5, r * 1.12, h, r * 1.12, GREENS[Math.floor(rnd() * 5)], .16, .72); grid?.post(x, z, r * .6, same); }

  // ---- the rock wall
  let rocks = 0; for (let i = 0; i + 1 < ROCKS.toe.length; i++) { const [a, b, c, d] = [ROCKS.toe[i], ROCKS.toe[i + 1], ROCKS.top[i], ROCKS.top[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.35)), rows = 5; for (let p = 0; p < n; p++) for (let q = 0; q < rows; q++) { const s = (p + .5 + (rnd() - .5) * .7) / n, t = (q + .5 + (rnd() - .5) * .6) / rows, at = mix(mix(a, b, s), mix(c, d, s), t), r = .7 + rnd() * .5; blob(at, land(...at) + r * .2, r * 1.2, r * .74, r * 1.05, DARK[Math.floor(rnd() * 5)], .26, .8); rocks++; } }
  const wall = [...ROCKS.top, ...ROCKS.toe.slice().reverse()], deckAt = (x, z) => x > 90 && x < 147 && z > -121 && z < -102 && inside(wall, x, z) ? land(x, z) + .35 : null;  // (you climb over them)

  const parts = [{ positions: F(slab.P), colors: F(slab.C), roughness: .92, doubleSide: true, matrix: I4, onGround: true, wetAsphalt: true, onMesh: d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); } },
    { positions: F(solid.P), colors: F(solid.C), roughness: .9, doubleSide: true, matrix: I4 }];
  if (typeof document !== "undefined") try { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 72; const g = cv.getContext("2d"); g.fillStyle = "#1f3c66"; g.fillRect(0, 0, 1024, 72); g.fillStyle = "#f4f4ef"; g.font = "700 46px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SOUTH GIPPSLAND YACHT CLUB", 512, 38, 980);
    parts.push({ positions: F(sign.P), uvs: F(sign.U), map: cv, color: [1, 1, 1], roughness: .7, doubleSide: true, matrix: I4 }); } catch { }
  m.addParts(parts);
  return { deckAt, ramp: { from: rampAt(0, 0), to: rampAt(L, 0), ys, us }, bushes: bushes.length, rocks, triangles: (solid.P.length + slab.P.length) / 9 };
}
