// The junction outside the bakery in Inverloch, where Williams Street meets Hopetoun Street, A'Beckett Street, Ramsey Boulevard and The Esplanade (Ash, 23 December 2026,
// with a picture of it from the bakery: "Fix this road"). It was one bare sheet of asphalt with three small grey islands in it. Here are its islands, planted as they are:
// the long one in front of the bakery, the round one, and the three gardens in Ramsey Boulevard; the lines on the road; and the plants in the two beds on the bakery's corner.
//
// Drawn by hand, from looking at Street View of October 2025 and the satellite picture of 2026. Nothing is traced or measured from them, and none of them is in here: places and sizes
// are by eye, fitted to the streets, lanes and kerbs OpenStreetMap has (ODbL) and to the model's own. The kerbs, the paving and the angle parking round it are
// invCentreFootpaths' in app.html, and the shops are inverloch-williams.mjs's. More in README.md, "the junction outside the bakery".
//
// Explore metres: x east, z south. Heights are over the road as it lies.

const CONCRETE = 0xc9c4b8, SIDE = 0xa9a498, MULCH = 0x8e6c50, GRAVEL = 0x958a7d, STONE = 0x55585c, LINE = 0xf2f0e6;
const UP = .15;                                        // a kerb over the road

// the islands. ring: the kerb's foot, [x, z, how round the corner is]. beds: the planting, raised a little in the concrete; without any, the whole of it's a garden
// inside `rim` metres of concrete. n: how many plants, tall: how big they get
export const ISLANDS = [
  { name: "Williams Street", ring: [[-45.3, -349.4, .4], [-44.8, -346.6, 1.5], [-45.4, -342, 2], [-46.4, -338.4, 1.5], [-47.5, -336.9, .9], [-49.2, -337.2, .9], [-50, -338.3, .8], [-48.6, -341.6, 2], [-47.1, -345.4, 2]],
    beds: [{ ring: [[-45.45, -347.6, .2], [-45.25, -346.2, .2], [-46.4, -346, .2]], n: 1, tall: .5 }, { ring: [[-47.65, -342.9, .3], [-46, -342.5, .3], [-46.75, -339, .8], [-47.7, -337.6, .7], [-49.1, -337.9, .7], [-49.3, -338.6, .5], [-48.4, -341.2, 1]], n: 11, tall: .95 }] },
  { name: "the round one", round: [-53.3, -330.2, 2.2], beds: [{ round: [-53.5, -330.1, 1.15], edge: STONE, n: 7, tall: .3, flowers: true }] },
  { name: "Ramsey Boulevard, north", rim: .32, n: 24, tall: 1, ring: [[-68.81, -312.71], [-69, -312.31], [-69.01, -312.08], [-68.96, -311.86], [-68.72, -311.49], [-66.49, -309.5], [-66.05, -309.4], [-65.62, -309.52], [-59.86, -315.18], [-54.63, -322.31], [-54.52, -322.53], [-54.48, -323.03], [-54.71, -323.47], [-54.91, -323.62], [-56.4, -324.23], [-58.15, -325.31], [-58.61, -325.34], [-59.02, -325.14], [-60.51, -323.12]] },
  { name: "The Esplanade", rim: .32, n: 20, tall: 1, ring: [[-59.22, -306.8], [-59.45, -306.43], [-59.49, -306.21], [-59.4, -305.78], [-59.29, -305.59], [-56.45, -303.46], [-53.91, -301.78], [-50.67, -300.02], [-49.99, -299.8], [-49.55, -299.92], [-49.36, -300.06], [-49.22, -300.25], [-49.1, -300.69], [-49.09, -308.86], [-48.17, -317.46], [-48.24, -317.92], [-48.54, -318.29], [-48.97, -318.45], [-49.2, -318.45], [-49.63, -318.26], [-49.79, -318.09], [-55.04, -310.95]] },
  { name: "Ramsey Boulevard, south", rim: .3, n: 7, tall: .8, ring: [[-78.06, -300.93], [-78.21, -300.49], [-78.11, -300.04], [-77.98, -299.85], [-77.81, -299.69], [-77.37, -299.54], [-77.14, -299.55], [-76.72, -299.75], [-70.84, -304.75], [-70.67, -304.94], [-70.52, -305.42], [-70.66, -305.9], [-72.19, -307.3], [-72.67, -307.39], [-73.12, -307.22]] },
];
// (the last three keep the model's own kerb lines, so they sit in the gaps between its lanes. The model leaves its own five out: anOwnIslands, asked with the first point of each kerb)
export const ownIslands = (x, z) => Math.hypot(x + 60, z + 322) < 30;

// the beds on the bakery's corner, on the footpath. The point has a bed of its own and a banksia; the long one is paving in app.html's invCentreFootpaths (`bed`), planted here
export const POINT = { ring: [[-64.4, -342, .5], [-61.6, -341.35, .5], [-58.3, -339.75, 1], [-57.1, -340, .8], [-55.9, -342.2, .6], [-57.5, -344, .8], [-60.6, -342.9, 1], [-63.6, -343.3, .5]], n: 17, tall: .85, tree: [-59.5, -341.6] };
export const LONG = { ring: [[-56.05, -347.45], [-54.05, -346.15], [-52.5, -348.5], [-51.5, -356], [-50.75, -360.1], [-50.05, -364.1], [-51.8, -364.1], [-53.05, -356.1], [-53.7, -351.1]], n: 26, tall: .95 };

// A'Beckett Street's stop line and its sign, on the left as you drive up to it, in the bed on the bakery's corner (Ash, 31 December 2026, with Street View and the satellite picture of it: "Add stop sign and adjust
// stopping line"). They're by eye off his two pictures, fitted to the kerbs here. sign: where it stands and which way it faces, back down the street
export const STOP_LINE = [[-58.6, -339.1], [-62.45, -334.4]], STOP_SIGN = { at: [-62.4, -341.85], dir: [-.97, .24] };

// ---- the lines, [points, width, dash, gap] (no dash: unbroken). Everything's on the road
const W0 = [-42, -372.9], WD = [.1288, -.9917], along = (s, o) => [W0[0] + WD[0] * s - WD[1] * o, W0[1] + WD[1] * s + WD[0] * o];  // (s metres up Williams Street from where its two ways part, o to the right of its middle, going north)
const N0 = [-32.1, -449.1], ND = [.1484, -.9889], north = (s, o) => [N0[0] + ND[0] * s - ND[1] * o, N0[1] + ND[1] * s + ND[0] * o];  // (the same from High Street on, up to the roundabout by the BP)
const run = (at, a, b, o, o1 = o) => Array.from({ length: Math.ceil((b - a) / 11) + 1 }, (_, i, L = Math.ceil((b - a) / 11)) => at(a + (b - a) * i / L, o + (o1 - o) * i / L));  // (points no more than 11 m apart, from a to b)
export const LINES = [
  // Williams Street: a bike lane each side, and the middle carried down to the island. Street View of October 2025 has the lanes carry on past High Street (they stopped dead just short of it until
  // 30 December 2026): dashes over its mouth on that side, both lines as far as the shops go on that side, and only the one by the traffic from there and on the other, up to the BP's own dashes (inverloch-bp-corner.mjs) and the roundabout.
  // Where each starts and stops is off the same Street View and Ash's three pictures from the air (the same day: "fix lines if you need to"), to a metre or so
  ...[-4.35, -3.1, 3.1, 4.35].map(o => [[along(0, o), along(11, o), along(22, o), along(33, o), along(44, o), along(55, o), along(66, o)], .11]),
  ...[[3.1, 8.4], [4.35, 12.2]].map(([o, b]) => [[along(67, o), north(-1, o), north(b, o)], .13, 1, 1.4]),
  [run(north, 9.6, 122, 3.1), .11], [run(north, 13.4, 30, 4.35), .11], [[north(124.6, 3.2), north(131, 3.5)], .2, 1, 1.7],
  [[along(66, -3.1), along(76.3, -3.1), ...run(north, .5, 95, -3.1)], .11], [run(north, 95, 113.4, -3.1, -3.87), .11], [[north(115.5, -3.96), north(116.5, -4)], .2],
  [[along(6, 0), along(9, 0)], .2], [[along(-4.9, 0), along(-9.3, .1), [-43.35, -358.4]], .16],
  [[along(0, -4.35), [-47.75, -364]], .11], [[along(0, -3.1), [-46.45, -364]], .11],
  [[[-47.96, -362.8], [-49.15, -356], [-50.5, -349.6]], .11, 1.2, 1.8], [[[-46.66, -362.8], [-47.85, -356], [-48.9, -350.6]], .11, 1.2, 1.8],
  [[along(0, 3.1), [-38.75, -362]], .13, 1, 1.4],
  // the nose of the long island
  [[[-44.75, -354], [-46.05, -349.1]], .13], [[[-44.75, -354], [-44.55, -348.9]], .13], [[[-45.35, -351.6], [-44.65, -351]], .3], [[[-45.65, -350.3], [-44.6, -349.6]], .3],
  // past the islands: who keeps which side
  [[[-50.3, -337.9], [-55, -332.3]], .15, 1, 1], [[[-55.45, -328.7], [-58.3, -325.6]], .15, 1, 1], [[[-47.1, -336.4], [-49.7, -329.6], [-54, -323.1]], .15, 1, 1],
  [[[-42.3, -344], [-42.9, -335.5], [-44, -327]], .13, 1.6, 2.6],
  [[[-48.35, -322.8], [-49.65, -318.8]], .13], [[[-48.35, -322.8], [-48, -318]], .13], [[[-48.95, -320.6], [-48.25, -320]], .3],
  // A'Beckett Street's way out: its middle, opening into a painted island at the end with two bars across it, and dashes across the way in
  [[[-67.3, -336.5], [-70.4, -337.3]], .14], [[[-67.3, -336.5], [-64.3, -336.3], [-61.24, -335.9]], .13], [[[-67.3, -336.5], [-64.9, -335.6], [-62.45, -334.4]], .13],
  [[[-62.75, -336], [-63.75, -335.15]], .3], [[[-64.35, -336.2], [-65.05, -335.75]], .3], [[[-62.8, -333.95], [-65.3, -330.9]], .15, .9, .9],
  // and its stop line, right across the way out from the bakery's kerb, in line with the edge of Williams Street
  [STOP_LINE, .3],
];
// (the model paints a broken give way line there, at a slant of its own: this end of the street is left bare for the solid one. It asks as it lays the street, with the street's end: globalThis.anNoDash)
export const noDash = (x, z) => Math.hypot(x + 57.6, z + 332.8) < .5;

// ---- the bicycles painted in the bike lanes (Ash, 30 December 2026: "draw bike symbols as they are in reality"), [the middle of it, which way its riders go]. Six are in Street View of October 2025, two
// on the west side and four on the east, one wherever a lane starts or stops: white, with no green under them. They're where they are in it and in the satellite picture, to a metre or so, in the middle of the lane as it's drawn here. (The one
// by the BP on the east side is nearly worn away. The last one, in the
// west lane just short of High Street, is off Ash's second picture only: Street View has patched asphalt there. He said to add it, 30 December 2026)
const N = ND, S = WD.map(v => -v), S2 = ND.map(v => -v);
export const BIKES = [[[-46.84, -365.7], [.17, -.985]], [north(114.6, -4.75), N], [north(117, 3.75), S2], [north(14.6, 3.73), S2], [along(63.4, 3.73), S], [along(1.8, 3.73), S], [along(64.4, -3.73), WD]];
// the standard one, seen from behind as its rider comes to it: a metre wide, 1.45 m long, facing left. [u to the right, v ahead], from its middle
const ring = (u, v, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => [u + Math.cos(i / n * 2 * Math.PI) * a, v + Math.sin(i / n * 2 * Math.PI) * b]);
const BIKE = [ring(-.33, -.3, .165, .43), ring(.33, -.3, .165, .43), [[-.33, -.3], [-.25, .68]], [[-.4, .7], [-.14, .7]], [[-.27, .42], [.06, .4]], [[-.28, .34], [.02, -.28]], [[.08, .68], [.02, -.28]], [[-.03, .7], [.2, .7]], [[.06, .4], [.33, -.3]], [[.02, -.28], [.33, -.3]]];
const at = ([x, z], [dx, dz]) => ([u, v]) => [x + dx * v - dz * u, z + dz * v + dx * u];
export const bikeStrokes = () => BIKES.flatMap(([c, d]) => { const P = at(c, d); return BIKE.flatMap(l => l.slice(1).map((p, i) => [...P(l[i]), ...P(p), .065])); });

// and the left turn arrow in the lane by the shops across from the island, off Ash's first picture: [its middle, which way you drive]. Three corners to a triangle
export const ARROW = [[-44.8, -319.9], [-.09, .996]];
export const arrowTriangles = () => { const P = at(...ARROW), q = (a, b, c, d) => [[a, b, c], [a, c, d]]; return [...q([-.08, -1.4], [.08, -1.4], [.08, .45], [-.08, .35]), ...q([-.08, .35], [.08, .45], [-.42, .88], [-.42, .68]), [[-.42, .36], [-.42, 1.2], [-1.15, .78]]].map(t => t.map(P)); };

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [p, q] = R[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
const area = R => R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
// a ring with its corners rounded, or a circle, going round the same way every time
export function outline({ ring, round }) {
  if (round) return Array.from({ length: 28 }, (_, i) => [round[0] + Math.cos(i / 28 * 2 * Math.PI) * round[2], round[1] + Math.sin(i / 28 * 2 * Math.PI) * round[2]]);
  const out = [], n = ring.length; ring.forEach((p, i) => { const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], r = p[2] || 0; if (!r) return out.push([p[0], p[1]]);
    const la = len(p, a), lb = len(p, b), d = Math.min(r, la * .48, lb * .48), s = mix(p, a, d / la), e = mix(p, b, d / lb); for (let k = 0; k <= 4; k++) { const t = k / 4; out.push([s[0] * (1 - t) ** 2 + 2 * p[0] * t * (1 - t) + e[0] * t * t, s[1] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + e[1] * t * t]); } });
  return area(out) > 0 ? out : out.reverse();
}
// the same ring, d metres in
export const inset = (R, d) => R.map((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; let x = -u[1] / lu - v[1] / lv, z = u[0] / lu + v[0] / lv; const l = Math.hypot(x, z) || 1, k = d / Math.max(.6, l / 2) / l; return [p[0] + x * k, p[1] + z * k]; });
// a line cut into strokes: [x0, z0, x1, z1, width]
export function strokes([pts, w, on, off]) {
  const out = [], total = pts.slice(1).reduce((s, p, i) => s + len(pts[i], p), 0), at = s => { let i = 0; while (i < pts.length - 2 && s > len(pts[i], pts[i + 1])) s -= len(pts[i], pts[i + 1]), i++; return mix(pts[i], pts[i + 1], s / len(pts[i], pts[i + 1])); };
  if (!on) { for (let i = 1; i < pts.length; i++) out.push([...pts[i - 1], ...pts[i], w]); return out; }
  const n = Math.max(1, Math.round((total + off) / (on + off))), step = (total + off) / n; for (let i = 0; i < n; i++) out.push([...at(i * step), ...at(Math.min(total, i * step + step - off)), w]); return out;
}

export function installJunction(THREE, T, m, { grid } = {}) {
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; };
  let seed = 23122026; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const heap = () => ({ P: [], C: [] }), solid = heap(), leaf = heap(), tri = (H, a, b, c, t) => { H.P.push(...a, ...b, ...c); H.C.push(...t, ...t, ...t); }, quad = (H, a, b, c, d, t) => { tri(H, a, b, c, t); tri(H, a, c, d, t); };
  const up = (H, a, b, c, t) => (b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0]) ? tri(H, a, c, b, t) : tri(H, a, b, c, t);
  const road = (x, z) => m.roadSurfaceAt?.(x, z) ?? m.groundAt(x, z) + .3;
  // (the paving round the shops isn't road: how high it is comes from what you stand on)
  const paving = (x, z) => { let g = m.groundAt(x, z); for (const p of T.pads || []) if (p.surfaceAt) g = Math.max(g, p.surfaceAt(x, z, g)); return g; };

  // a ring filled in, in pieces under `most` metres across so it lies on the ground as that goes, each a shade of its own if it's mulch
  const fill = (R, y, h, hex, most, mottled) => { let F = THREE.ShapeUtils.triangulateShape(R.map(p => new THREE.Vector2(...p)), []).map(f => f.map(i => R[i]));
    for (let pass = 0; pass < 6; pass++) { const next = []; let cut = false; for (const f of F) { const M = f.map((p, i) => { const q = f[(i + 1) % 3]; return len(p, q) > most ? mix(...(p[0] < q[0] || p[0] === q[0] && p[1] < q[1] ? [p, q] : [q, p]), .5) : null; }), k = M.filter(Boolean).length; if (!k) { next.push(f); continue; } cut = true;
        if (k === 3) next.push([f[0], M[0], M[2]], [M[0], f[1], M[1]], [M[2], M[1], f[2]], [M[0], M[1], M[2]]);
        else if (k === 1) { const i = M.findIndex(Boolean), [a, b, c] = [f[i], f[(i + 1) % 3], f[(i + 2) % 3]]; next.push([a, M[i], c], [M[i], b, c]); }
        else { const i = M.findIndex(v => !v), [a, b, c] = [f[i], f[(i + 1) % 3], f[(i + 2) % 3]], p = M[(i + 1) % 3], q = M[(i + 2) % 3]; next.push([c, q, p], [q, a, b], [q, b, p]); } } F = next; if (!cut) break; }
    for (const f of F) up(solid, ...f.map(([x, z]) => [x, y(x, z) + h, z]), rgb(hex, mottled ? .88 + rnd() * .24 : 1)); };
  // the edge of something standing on the ground: up its side from h0 to h1, leaning in 3 cm, then a flat top `wide` across
  const rim = (R, y, h0, h1, wide, top, side) => { const A = inset(R, .03), B = inset(R, .03 + wide), at = (p, h) => [p[0], y(...p) + h, p[1]]; R.forEach((p, i) => { const j = (i + 1) % R.length; quad(solid, at(R[j], h0), at(p, h0), at(A[i], h1), at(A[j], h1), rgb(side)); if (wide) { up(solid, at(A[i], h1), at(A[j], h1), at(B[j], h1), rgb(top)); up(solid, at(A[i], h1), at(B[j], h1), at(B[i], h1), rgb(top)); } }); return B; };
  const drop = (R, y, h0, h1, hex) => R.forEach((p, i) => { const q = R[(i + 1) % R.length]; quad(solid, [p[0], y(...p) + h1, p[1]], [q[0], y(...q) + h1, q[1]], [q[0], y(...q) + h0, q[1]], [p[0], y(...p) + h0, p[1]], rgb(hex)); });

  // ---- what grows in them: tussocks, low shrubs, and a few in flower
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  const blob = (x, y, z, rx, ry, rz, hex, rough = .2) => { const key = new Map(), a = rnd() * 6.28, ca = Math.cos(a), sa = Math.sin(a), q = []; for (let i = 0; i < ico.length; i += 3) { const k = ico[i].toFixed(2) + ico[i + 1].toFixed(2) + ico[i + 2].toFixed(2); let s = key.get(k); if (s === undefined) key.set(k, s = 1 - rough + rnd() * rough * 2); const px = ico[i] * rx * s, pz = ico[i + 2] * rz * s; q.push([x + px * ca + pz * sa, y + ico[i + 1] * ry * s, z - px * sa + pz * ca]); }
    for (let i = 0; i < q.length; i += 3) tri(leaf, q[i], q[i + 1], q[i + 2], rgb(hex, .86 + rnd() * .28)); };
  const GRASS = [0x8b8a4f, 0x77803d, 0xa1975f, 0x6c7a3a], GREEN = [0x4d6b34, 0x5d7a3b, 0x3f5b30, 0x6b8343], BLOOM = [0x8a7a9c, 0xb08f9d, 0x7d8a5a];
  const tussock = (x, y, z, h) => { const n = 13, hex = GRASS[Math.floor(rnd() * 4)]; for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), r = h * (.28 + rnd() * .42), t = h * (.78 + rnd() * .3), c = Math.cos(a), s = Math.sin(a), w = h * .085; tri(leaf, [x + c * .06 - s * w, y, z + s * .06 + c * w], [x + c * .06 + s * w, y, z + s * .06 - c * w], [x + c * r, y + t, z + s * r], rgb(hex, .8 + rnd() * .4)); } };
  const plant = (R, y, { n, tall, flowers, tree }) => { const xs = R.map(p => p[0]), zs = R.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), put = tree ? [[...tree, .55]] : [], want = n + put.length;
    for (let tries = 0; put.length < want && tries < 1200; tries++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), r = tall * (.42 + rnd() * .26); let ok = inside(R, x, z); for (let k = 0; ok && k < 8; k++) ok = inside(R, x + Math.cos(k * .7854) * r * .7, z + Math.sin(k * .7854) * r * .7);
      if (!ok || put.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * .8)) continue; const i = put.length, g = y(x, z), kind = flowers ? 2 : i % 5; put.push([x, z, r]);
      if (kind === 0 || kind === 3) tussock(x, g - .02, z, r * 2); else if (kind === 2) { blob(x, g + r * .4, z, r, r * .62, r, flowers ? GREEN[1] : GREEN[i % 4]); for (let k = 0; k < 4; k++) blob(x + (rnd() - .5) * r * 1.3, g + r * .85, z + (rnd() - .5) * r * 1.3, r * .24, r * .17, r * .24, flowers ? [0xd9a441, 0xc7547a, 0xe6e2d4][k % 3] : BLOOM[(i + k) % 3], .1); } else blob(x, g + r * .5, z, r, r * .8, r, GREEN[i % 4]); }
    return put.length; };

  // ---- the islands
  let plants = 0;
  for (const I of ISLANDS) { const R = outline(I); T.kerbs?.leave?.(inset(R, -1.3));  // (the town's own kerbs keep off: they ran along the lanes each side of one)
    const B = rim(R, road, -.12, UP, I.beds ? .2 : I.rim, CONCRETE, SIDE);
    if (!I.beds) { drop(B, road, UP, UP - .05, SIDE); fill(B, road, UP - .05, GRAVEL, 1.5, true); if (!globalThis.anOwnEspy) plants += plant(B, (x, z) => road(x, z) + UP - .06, I); /* (inverloch-espy.mjs plants these three, off Rod's photos of the hotel across the road) */ continue; }
    fill(B, road, UP, CONCRETE, 2.4); for (const b of I.beds) { const r = outline(b), h = b.edge ? .13 : .06, w = b.edge ? .15 : 0, q = rim(r, road, UP - .01, UP + h, w, b.edge || MULCH, b.edge || SIDE); fill(q, road, UP + h - (b.edge ? .05 : 0), MULCH, .9, true); if (b.edge) drop(q, road, UP + h, UP + h - .05, b.edge); plants += plant(q, (x, z) => road(x, z) + UP + h - .05, b); } }

  // ---- the bakery's corner: the bed on the point, edged in concrete, with the banksia in it; and what grows in the long bed
  { const R = outline(POINT), B = rim(R, paving, -.02, .1, .13, CONCRETE, SIDE); drop(B, paving, .1, .06, SIDE); fill(B, paving, .06, MULCH, 1.1, true); plants += plant(B, (x, z) => paving(x, z) + .05, POINT); plants += plant(LONG.ring, (x, z) => paving(x, z) + .02, LONG);
    // (a coast banksia: a few leaning limbs from low down, a broad crown, the old cones brown in it)
    const [x, z] = POINT.tree, y = paving(x, z), limb = (a, b, r0, r1) => { for (let k = 0; k < 6; k++) { const c = (p, j, r) => [p[0] + Math.cos(j * 1.0472) * r, p[1], p[2] + Math.sin(j * 1.0472) * r]; quad(solid, c(a, k + 1, r0), c(a, k, r0), c(b, k, r1), c(b, k + 1, r1), rgb(0x6e6055, .85 + (k % 3) * .1)); } };
    limb([x, y - .1, z], [x + .12, y + 1.1, z - .05], .19, .15); limb([x + .12, y + 1.05, z - .05], [x - .95, y + 2.7, z + .35], .13, .07); limb([x + .12, y + 1.05, z - .05], [x + .95, y + 2.8, z + .3], .12, .07); limb([x + .12, y + 1.05, z - .05], [x + .1, y + 3.1, z - .85], .12, .06);
    for (const [a, h, b, r] of [[-1.25, 3, .45, 1.3], [1.2, 3.1, .35, 1.35], [.1, 3.3, -1.05, 1.35], [0, 4.1, .1, 1.5], [-.75, 3.8, -.6, 1.15], [.8, 3.9, -.55, 1.15], [.1, 3, 1.05, 1.15]]) blob(x + a, y + h, z + b, r, r * .74, r, [0x59683a, 0x66733f, 0x4c5c33][Math.floor(rnd() * 3)], .16);
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = 1.7 + rnd() * .5; blob(x + Math.cos(a) * r, y + 2.7 + rnd() * 1.3, z + Math.sin(a) * r, .07, .13, .07, 0xa9713c, .05); }
    grid?.plant(x, z, .24, (a, b) => [a, b]); }

  // ---- the signs. A frame facing (dx, dz): u to its right as you look at it, h up, o out
  const face = ([x, z], [dx, dz], y) => { const l = Math.hypot(dx, dz), f = [dx / l, dz / l]; return (u, h, o = 0) => [x + f[1] * u + f[0] * o, y + h, z - f[0] * u + f[1] * o]; };
  const board = (P, u0, u1, h0, h1, o, t, hex, back = 0x8d9396) => { const a = P(u0, h0, o), b = P(u1, h0, o), c = P(u1, h1, o), d = P(u0, h1, o), e = P(u0, h0, o - t), f = P(u1, h0, o - t), g = P(u1, h1, o - t), k = P(u0, h1, o - t); quad(solid, a, b, c, d, rgb(hex)); quad(solid, f, e, k, g, rgb(back)); quad(solid, e, a, d, k, rgb(back)); quad(solid, b, f, g, c, rgb(back)); quad(solid, d, c, g, k, rgb(back)); quad(solid, e, f, b, a, rgb(back, .7)); };
  const stake = (P, u, h, r = .035, hex = 0x9aa0a3) => board(P, u - r, u + r, -.1, h, r, r * 2, hex, hex), flat = (P, pts, o, hex, k = 1) => { for (let i = 2; i < pts.length; i++) tri(solid, P(...pts[0], o), P(...pts[i - 1], o), P(...pts[i], o), rgb(hex, k)); };
  const post = (x, z, r = .1) => grid?.post(x, z, r, (a, b) => [a, b]), onIsland = (x, z) => road(x, z) + UP;
  // (white arrows on black, which way to go round)
  const chevrons = (at, dir, way) => { const P = face(at, dir, onIsland(...at)); for (const u of [-.55, .55]) stake(P, u, .5); board(P, -.75, .75, .3, .78, .08, .04, 0x18191b); for (const u of [-.46, 0, .46]) { const s = way * .13; flat(P, way > 0 ? [[u - s, .36], [u, .36], [u + s, .54], [u, .54]] : [[u, .54], [u + s, .54], [u, .36], [u - s, .36]], .095, 0xf2f1ec); flat(P, way > 0 ? [[u, .54], [u + s, .54], [u, .72], [u - s, .72]] : [[u - s, .72], [u, .72], [u, .54], [u + s, .54]].reverse(), .095, 0xf2f1ec); } post(...at, .35); };
  chevrons([-45.95, -345.1], [.15, -1], -1); { const at = [-45.7, -345.75], P = face(at, [.15, -1], onIsland(...at)); stake(P, 0, 1.75); board(P, -.24, .24, 1.12, 1.76, .06, .025, 0xf2f1ec); flat(P, [[-.03, 1.62], [.05, 1.68], [-.06, 1.36], [-.13, 1.4]], .075, 0x18191b); flat(P, [[-.19, 1.26], [-.02, 1.33], [-.17, 1.46]], .075, 0x18191b); }  // (keep left)
  chevrons([-52.15, -329.35], [.8, .6], -1);
  { const at = [-52.35, -330.7], P = face(at, [.8, .6], onIsland(...at)); stake(P, 0, 2.5); const t = (r, o, hex) => flat(P, [[0, 2.05 - r * .1 - (r - .38) * .9], [r * 1.16, 2.62 + (r - .42) * .5], [-r * 1.16, 2.62 + (r - .42) * .5]], o, hex); t(.42, .06, 0xc22a26); t(.27, .075, 0xf2f1ec); { const o = .035, hex = 0x8d9396, r = .42; flat(P, [[0, 2.05 - r * .1 - .036], [-r * 1.16, 2.62], [r * 1.16, 2.62]], o, hex); } post(...at); }  // (give way)
  { const P = face([-54.55, -330.9], [-.75, -.66], onIsland(-54.55, -330.9)); for (const u of [-.85, .85]) stake(P, u, .62, .05, 0x7d7468); board(P, -1.05, 1.05, .4, .62, .09, .05, 0x8b8276, 0x7d7468); post(-54.55, -330.9, .5); }  // (the low rail)

  // A'Beckett Street's stop sign: 75 cm across on a grey post. Its letters are strokes, [across, up] in a box 4 wide and 6 high
  { const { at, dir } = STOP_SIGN, P = face(at, dir, paving(...at)), H = 2.42, oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [Math.cos(a) * r, H + Math.sin(a) * r]; }), k = .043, w = .017;
    stake(P, 0, H + .3, .03); flat(P, oct(.406), .05, 0xf2f1ec, 1.2); flat(P, oct(.382), .056, 0xb8232b, 1.7);  /* (brighter than the paint: a real one throws the light back, and this faces away from the sun till the afternoon) */ flat(P, oct(.406).reverse(), .036, 0x8d9396); post(...at, .06);
    [[[[3.7, 4.7], [3.2, 5.6], [.8, 5.6], [.3, 5], [.3, 3.9], [.8, 3.3], [3.2, 2.7], [3.7, 2.1], [3.7, 1], [3.2, .4], [.8, .4], [.3, 1.3]]], [[[0, 5.6], [4, 5.6]], [[2, 5.6], [2, 0]]], [[[.3, 1.1], [.3, 4.9], [.9, 5.6], [3.1, 5.6], [3.7, 4.9], [3.7, 1.1], [3.1, .4], [.9, .4], [.3, 1.1]]], [[[.4, 0], [.4, 5.6], [3.1, 5.6], [3.7, 5], [3.7, 3.2], [3.1, 2.6], [.4, 2.6]]]]
      .forEach((letter, i) => { const X = u => (u - 2) * k * .82 + (i - 1.5) * .166, Y = v => H + (v - 3) * k; for (const line of letter) for (let j = 1; j < line.length; j++) { const a = [X(line[j - 1][0]), Y(line[j - 1][1])], b = [X(line[j][0]), Y(line[j][1])], l = len(a, b), d = [(b[0] - a[0]) / l * w, (b[1] - a[1]) / l * w], e = .6;
        flat(P, [[a[0] - d[0] * e + d[1], a[1] - d[1] * e - d[0]], [b[0] + d[0] * e + d[1], b[1] + d[1] * e - d[0]], [b[0] + d[0] * e - d[1], b[1] + d[1] * e + d[0]], [a[0] - d[0] * e - d[1], a[1] - d[1] * e + d[0]]], .062, 0xf2f1ec, 1.2); } }); }

  // ---- the paint
  const paint = []; for (const [x0, z0, x1, z1, w] of [...LINES.flatMap(strokes), ...bikeStrokes()]) { const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L * w / 2, nz = (x1 - x0) / L * w / 2, c = [[x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]]; for (const i of [0, 1, 2, 0, 2, 3]) paint.push(c[i][0], 0, c[i][1]); }
  for (const t of arrowTriangles()) for (const [x, z] of t) paint.push(x, 0, z);

  const I4 = new THREE.Matrix4().elements, f32 = a => new Float32Array(a);
  const guest = m.addParts([{ positions: f32(solid.P), colors: f32(solid.C), matrix: I4, roughness: .92 }, { positions: f32(leaf.P), colors: f32(leaf.C), matrix: I4, roughness: .95, doubleSide: true },
    { positions: f32(paint), color: rgb(LINE), unlit: true, roadOverlay: true, doubleSide: true, matrix: I4 }]);
  // (you step up onto the concrete)
  const rings = ISLANDS.map(I => { const R = outline(I), xs = R.map(p => p[0]), zs = R.map(p => p[1]); return [R, Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; });
  (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { if (x < -80 || x > -44 || z < -350 || z > -299) return g; for (const [R, x0, x1, z0, z1] of rings) if (x > x0 && x < x1 && z > z0 && z < z1 && inside(R, x, z)) return Math.max(g, road(x, z) + UP); return g; } });
  return { guest, plants, triangles: (solid.P.length + leaf.P.length) / 9 + paint.length / 9 };
}
