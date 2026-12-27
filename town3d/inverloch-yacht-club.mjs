// Inverloch's second boat ramp and its rock walls (Ash, 23 December 2026, with a satellite picture he'd drawn the ramp's two sides on: "Fix the 2nd boat ramp and the
// area there"). The South Gippsland Yacht Club beside it, first made here from that picture, is in inverloch-yacht.mjs since Rod photographed it (24 December 2026).
// The model's own ramp was a slab 8 m wide and 45 m long that stood off the beach, straight out to sea, with lawn all round it.
//
// Where the ramp runs is his two lines and OpenStreetMap's slipway (way 1117561265, ODbL), which agree to about 2 m. The rest is read off his picture by eye,
// to a few metres, and rounded: no picture is in here, and nothing is traced. The rocks west of the ramp are from Rod's photo of it from the beach. The ground was fitted to it by tools/inverloch/yacht_club.py, which reads PLAN: run that again after moving anything in it.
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
// the rock wall along the shore, from the foot of the ramp round to in front of the car park: its foot, and the top of it
export const ROCKS = { toe: [[81.5, -113], [91, -115.2], [100, -113], [109, -110.6], [119, -106.5], [129, -102.6], [138, -104], [146, -108]], top: [[85.5, -117.6], [93, -120.4], [101, -118.6], [110, -116], [120, -112.4], [130, -108.6], [138, -109.6], [146, -113.6]] };
// and the other side of the ramp, from beside it out along the beach, below the path's fence
export const WESTERN = { toe: [[86.4, -125.3], [80.6, -123], [75.6, -121], [71, -119.4], [64, -119.1], [56, -119.4]], top: [[86.6, -126.4], [81.4, -125.4], [76, -123.9], [71, -122.8], [64, -122.3], [56, -122.4]] };
// and on from it to where the boat ramp's own starts (inverloch-streets.mjs), with a way down to the sand through it by the car park. It was lawn from the track to the beach there. Rod's photos of the track behind
// the bowls club (24 December 2026) have grey boulders right beside it; how far out they go is off the state's aerial photo. The top keeps a metre and more off the track's black posts
export const EAST = [
  { toe: [[146, -108], [149, -109.3], [151.7, -110.5]], top: [[146, -113.6], [149, -115.4], [151.3, -117]] },
  { toe: [[155.5, -111.3], [160, -111.9], [165, -112.3], [170, -112.7], [175, -113.2], [180, -113.4], [185, -113.5], [190, -113.9], [195, -114.7], [200, -116], [205, -117.6], [210, -119.3], [215, -120.8]],
    top: [[154.7, -117.9], [160, -118.8], [165, -119.4], [170, -119.8], [175, -120.1], [180, -120.7], [185, -121.3], [190, -121.9], [195, -122.9], [200, -124.3], [205, -125.3], [210, -125.9], [215.4, -126]] }];
const latLon = ring => ring.map(([x, z]) => [-38.637 - z / 111008.5, 145.73 + x / 87072]);
const strip = () => [[-3, -4], [L + 3, -4], [L + 3, 4], [-3, 4]].map(p => rampAt(...p));
// the model's own trees and boxes where any of it goes
const ringed = W => [...W.top, ...W.toe.slice().reverse()], WALLS = [ROCKS, WESTERN, ...EAST].map(ringed);
// (a length at a time: a ring with a dent in it takes out nothing at all, and a tree the model made up stood in the rocks by the ramp for that)
// It goes 1.6 m past the top as well: a little conifer stood right on the edge. And ONE is a big tree out on the rocks behind the bowls club, where the aerial has none
const past = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [q[0] + (q[0] - p[0]) / l * 1.6, q[1] + (q[1] - p[1]) / l * 1.6]; };
const lengths = W => W.toe.slice(1).map((p, i) => [W.toe[i], p, past(p, W.top[i + 1]), past(W.toe[i], W.top[i])]), ONE = [[215.6, -129], [224, -129.6], [224, -123], [215.6, -122.4]];
export const clearings = [...YARD, strip(), ONE, ...[ROCKS, WESTERN, ...EAST].flatMap(lengths)].map(r => ({ latLon: latLon(r) }));
export const gone = () => false;
export const noPeople = (x, z) => x > 56 && x < 216 && z > -172 && z < -100 && [...YARD, ...SCRUB, strip(), ...WALLS].some(r => inside(r, x, z));

export function installYachtClub(THREE, m, { grid } = {}) {
  let seed = 1908; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; }, F = a => new Float32Array(a), I4 = new THREE.Matrix4().elements, same = (x, z) => [x, z];
  const heap = () => ({ P: [], C: [] }), solid = heap(), slab = heap();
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
  // its two edges: a low concrete beam down into the ground
  for (const e of [-1, 1]) for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], rise = s => .1 * Math.min(1, Math.max(0, s - .4) / 1.5) * Math.min(1, Math.max(0, L - 3.5 - s) / 2), up = rise(a), up1 = rise(b), P = (s, w, y) => { const p = rampAt(s, w * e); return [p[0], y, p[1]]; }, t = tone(a), side = t.map(v => v * .8), ya = high(i, half * e), yb = high(i + 1, half * e); if (up + up1 < .01) continue;  // (it dies away at both ends, where the ramp lies on the ground)
    quad(P(a, half, ya + up), P(b, half, yb + up1), P(b, half + .22, yb + up1), P(a, half + .22, ya + up), t); quad(P(a, half, ya - .05), P(b, half, yb - .05), P(b, half, yb + up1), P(a, half, ya + up), side);
    quad(P(a, half + .22, ya + up), P(b, half + .22, yb + up1), P(b, half + .22, yb - 2.2), P(a, half + .22, ya - 2.2), side); }
  // ---- the rock walls
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array, DARK = [0x4f4d49, 0x5c5954, 0x45443f, 0x68645d, 0x56534e];
  const blob = ([x, z], y, rx, ry, rz, hex, rough, low = 1) => { const key = new Map(), a = rnd() * 6.28, ca = Math.cos(a), sa = Math.sin(a), q = []; for (let i = 0; i < ico.length; i += 3) { const k = ico[i].toFixed(2) + ico[i + 1].toFixed(2) + ico[i + 2].toFixed(2); let s = key.get(k); if (s === undefined) key.set(k, s = 1 - rough + rnd() * rough * 2); const px = ico[i] * rx * s, pz = ico[i + 2] * rz * s; q.push([x + px * ca + pz * sa, y + ico[i + 1] * ry * s, z - px * sa + pz * ca]); }
    for (let i = 0; i < q.length; i += 3) { const h = (q[i][1] + q[i + 1][1] + q[i + 2][1]) / 3 - y; if (h < -ry * .55) continue; tri(q[i], q[i + 1], q[i + 2], rgb(hex, (h > 0 ? 1.05 : low) * (.93 + rnd() * .14))); } };
  // (behind the bowls club they're greyer, some nearly white and some rusty, going over to the dark of the one next to it at each end)
  const GREY = [0x86837c, 0x73706a, 0x9b9890, 0x67605a, 0x7f7064], greyer = at => { const k = Math.min(1, (at[0] - 146) / 9, (215 - at[0]) / 14); return rnd() < k ? GREY : DARK; };
  let rocks = 0; for (const [W, rows, size, TONES] of [[ROCKS, 5, 1, DARK], [WESTERN, 4, .66, [0x6a6964, 0x77766f, 0x5a5954, 0x84827a, 0x706f69]], ...EAST.map(W => [W, 5, 1, greyer])]) for (let i = 0; i + 1 < W.toe.length; i++) { const [a, b, c, d] = [W.toe[i], W.toe[i + 1], W.top[i], W.top[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.35 / size)), deep = Math.min(rows, Math.max(1, Math.round((Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(d[0] - b[0], d[1] - b[1])) / 2.1 / size)));
    for (let p = 0; p < n; p++) for (let q = 0; q < deep; q++) { const s = (p + .5 + (rnd() - .5) * .7) / n, t = (q + .5 + (rnd() - .5) * .6) / deep, at = mix(mix(a, b, s), mix(c, d, s), t), r = (.7 + rnd() * .5) * size; blob(at, land(...at) + r * .2, r * 1.2, r * .74, r * 1.05, (TONES.call ? TONES(at) : TONES)[Math.floor(rnd() * 5)], .26, .8); rocks++; } }
  const deckAt = (x, z) => x > 55 && x < 216 && z > -127 && z < -102 && WALLS.some(r => inside(r, x, z)) ? land(x, z) + .35 : null;  // (you climb over them)

  const parts = [{ positions: F(slab.P), colors: F(slab.C), roughness: .92, doubleSide: true, matrix: I4, onGround: true, wetAsphalt: true, onMesh: d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); } },
    { positions: F(solid.P), colors: F(solid.C), roughness: .9, doubleSide: true, matrix: I4 }];
  m.addParts(parts);
  return { deckAt, ramp: { from: rampAt(0, 0), to: rampAt(L, 0), ys, us }, rocks, triangles: (solid.P.length + slab.P.length) / 9 };
}
