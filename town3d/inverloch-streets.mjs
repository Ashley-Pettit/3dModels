// Inverloch's boat ramp and its car park (Ash, 22 December 2026: "Fix up the boat ramp"), kept out of app.html as a module of Inverloch's own.
//
// Where things are: the car park's outline, the lanes, the paths, the slipway and the pier are OpenStreetMap's (way 186249854 and its
// neighbours, ODbL). How it's laid out inside (the long angled bays, the gardens, the row facing the water, the two rock walls, the wide
// top of the ramp) is read off BobTanGo's photo from the air, 7 December 2025, CC BY 4.0:
// https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg . Its camera was worked out from the pier, the toilets and
// the gravel track (within 2 pixels), so a spot in the photo is good to about 1 m across the view and 3 m along it. Council says the car park
// is sealed and lined ("asphalt resurfacing of the sealed car park", "reinstatement of line marking"), and Better Boating Victoria's plan of
// February 2022 gives 29 bays for a car and trailer. Bay sizes, planting, rocks and which bays are full are made up. More in README.md.
//
// Explore metres: x east, z south, heights over the model's own ground unless it says otherwise.

const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const ASPHALT = 0x44484d, LINE = 0xf2f0e6, KERB = 0xd9d4c9, KERB_SIDE = 0xb3aea3, CONCRETE = 0xb4b3ab, SOIL = 0x6b5a45;
export const TOP = .16;  // the asphalt over the ground: the same as the model's own lanes
const RISE = .14;        // a kerb over the asphalt
const latLon = ([x, z]) => [-38.637 - z / 111008.5, 145.73000000000002 + x / 87072];
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

// ---- The car park. ring: its edge, [x, z, how round the corner is, true if there's no kerb from here to the next]. A row's bays lie between
// the lines a and b, n of them, with a white line between each two; close draws one along that side too; long marks bays for a car and trailer.
export const RAMP_LOT = {
  ring: [[305.6, -135.2, 1], [306.1, -140.6, 4], [301.7, -160.9, 9], [295.4, -196.9, 2], [277, -194.9, 3], [264.4, -204.4, 3], [258.6, -224.4, 2], [260.5, -227.2, 1],
    [270.6, -231.1, 2.5], [269.4, -237.2, 0, true], [269.2, -238.4, 0, true], [286, -243.4, 0, true], [300.7, -247.6, 0, true], [314.4, -252.3, 0, true], [314.2, -250.9], [313.7, -245.6, 2.5], [327, -232, 5], [334.3, -201, 1.2, true], [335.3, -195.6, 1.2],
    [343.4, -156, 3], [347.4, -148.6, 0, true], [332.5, -143.1, 0, true], [328.6, -141.7], [327.7, -137.4, 1]],
  // the planted gardens, and the plain concrete island between the way in and the way out
  gardens: [
    { ring: [[312.2, -150.4, .6], [324, -152.1, .5], [312.5, -155.5, .6]], bushes: 7, r: .75 },
    { ring: [[294.8, -209.6, .8], [281.2, -229.4, 1], [274.8, -227.1, 1], [290.4, -210.1, .8]], bushes: 13, r: 1, trees: [[286.2, -219.2], [280.6, -226]] },
    { ring: [[289.9, -229.7, 1], [309.4, -233.1, .8], [306, -236.6, .8], [289.2, -232.6, 1]], bushes: 14, r: .8 },
    { ring: [[284.6, -239.2, .8], [301, -244, .8], [300.4, -246, .8], [283.9, -241.4, .8]], plain: true },
  ],
  rows: [
    { a: [[311.1, -159.9], [304.3, -218.5]], b: [[325.4, -154.5], [317.4, -213.3]], n: 16, long: true, cars: [0, 1, 3, 4, 6, 7, 9, 12, 15] },
    { a: [[304.3, -218.5], [299.3, -224]], b: [[316.3, -216.8], [317.4, -221.4]], n: 2, long: true, cars: [1] },
    { a: [[264.7, -206.4], [260.6, -222]], b: [[276.5, -207.9], [272.4, -223.5]], n: 4, long: true, cars: [0, 2] },
    { a: [[306.6, -136.1], [327.2, -138.2]], b: [[306.2, -141.5], [326.8, -143.6]], n: 8, cars: [0, 1, 3, 4, 5, 7] },
    { a: [[303.9, -152], [297.6, -186.5]], b: [[306.3, -152.4], [300, -186.9]], n: 5, side: true, close: "b", cars: [0, 2, 3] },
    { a: [[277.8, -195.6], [293, -197.25]], b: [[277.2, -201], [292.4, -202.65]], n: 6, cars: [1, 4] },
    { a: [[340.5, -166.5], [335.4, -192]], b: [[337, -165.8], [331.9, -191.3]], n: 2, long: true, side: true, close: "b", cars: [1] },  // to rig the boat, out of the way of the ramp
  ],
  hatch: [[304.5, -218.3], [317.3, -213.5], [316.4, -216.6]],
  arrows: [[306.6, -178, -.17, .98], [302.6, -203.5, -.11, .99], [318.3, -147.2, .96, .27], [327.4, -147.6, .96, .27], [329.8, -160.5, -.16, -.99], [325.5, -200, -.17, -.985], [319.5, -226.8, -.55, -.83], [291.5, -237.6, -.96, -.28]],
  lines: [
    [[311.1, -159.9], [304.3, -218.5], .1, 1, 1],                                                  // the long bays' west ends, dashed: you drive out over it
    [[302.6, -246.6], [313.2, -250.3], .3, .6, .6],                                                // give way, on the way out
    [[270.4, -231.2], [281.2, -235.2], .12, .6, .6], [[281.2, -235.2], [313.2, -244.6], .12, .6, .6], [[269.6, -233.7], [280.3, -237.7], .12, .6, .6], [[280.3, -237.7], [313.6, -247.4], .12, .6, .6],  // the shared path across it
    [[333, -145.1], [346.3, -150], .2],                                                            // where to wait, clear of the top of the ramp
  ],
};
// The model's own two lanes inside it, taken out (everything that stands in a ring goes with them: they're all asphalt here). Convex, and a
// few centimetres in from the edge, so no grass shows
export const RAMP_CLEAR = [  // (each overlaps the next a little, so nothing is left along a join)
  [[306.6, -139], [326.5, -141], [346.6, -149], [343, -156.5], [302, -161.5]], [[302, -161.2], [343, -156.2], [335, -196], [295.9, -196.6]], [[295.9, -196.3], [335, -195.7], [326.6, -231.8], [289, -231.8]],
  [[277.2, -195.4], [295.9, -197.4], [289.3, -231.8], [275.5, -228]], [[277.5, -195.4], [275.8, -228], [259.2, -224.3], [264.8, -204.7]], [[276, -231.5], [326.6, -231.5], [313.5, -244.6], [281, -234.6]],
  [[272, -232], [281, -234.4], [313.4, -244.4], [313.6, -249.8], [270.6, -236.4]],  // (short of The Esplanade's own asphalt: a ring that cuts a street leaves a hairline across it)
];

// ---- The ramp, along the grey jetty beside it (invWestJettyParts in app.html): u out from the jetty's shore end, w west of its middle line.
// Concrete from the car park's edge: a wide apron first, then two lanes 3.8 m wide, straight, down to where the water is 1.6 m deep
const SHORE = [332.8, -134.7], TURN = Math.atan2(10.6, 28.8), DX = Math.sin(TURN), DZ = Math.cos(TURN);
export const rampAt = (u, w) => [SHORE[0] + u * DX - w * DZ, SHORE[1] + u * DZ + w * DX];
export const RAMP = { u0: -8, neck: -2, w0: -2.6, w1: -10.2, jetty: -1.3, apron: -18.5, apronEnd: -13.9 };

// ---- The rock walls either side, from the photo: the toe and the top of each, point for point. Pale rock by the ramp and round the point,
// dark basalt to the west and along the gravel car park (Council's rock wall works of 2024)
export const ROCKS = [
  { tone: "pale", toe: [[326.4, -130.8], [319.9, -128.4], [310.5, -128.4]], top: [[327.2, -136.2], [318, -135], [309.5, -134]] },
  { tone: "dark", toe: [[310.5, -128.4], [301.2, -128.4], [276.5, -128.4], [246.4, -127.5], [215, -125.8]], top: [[309.5, -134], [300, -133.6], [276, -133.6], [246, -132.6], [215.4, -131]] },
  { tone: "pale", toe: [[352.7, -155], [357, -163.8], [363, -170.6], [375.7, -173.6], [389, -176.2], [400.4, -178.9]], top: [[347.6, -157.6], [349.6, -167], [355.8, -176], [373.4, -179.4], [387.4, -182], [398.6, -184.6]] },
  { tone: "dark", toe: [[400.4, -178.9], [414, -185], [425.5, -193.5], [432.5, -206]], top: [[398.6, -184.6], [411.6, -190.2], [420.8, -197.4], [427, -208.4]] },
];

export const clearings = RAMP_CLEAR.map(r => ({ latLon: r.map(latLon), roads: true }));

// (point in ring)
const inside = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, zi] = ring[i], [xj, zj] = ring[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
export const insideRing = inside;
// where the model's people and their beach umbrellas don't stand (it scatters them round the foreshore by height alone): the car park, the ramp, the rocks
const WALLS = ROCKS.map(w => [...w.toe, ...[...w.top].reverse()]);
const RAMP_SPOT = [rampAt(-9, -1), rampAt(46, -1), rampAt(46, -11), rampAt(-9, -19)];
export const noPeople = (x, z) => x > 210 && x < 435 && z > -255 && z < -88 && (inside(RAMP_LOT.ring, x, z) || inside(RAMP_SPOT, x, z) || WALLS.some(w => inside(w, x, z)));

// a ring with its corners rounded: [x, z] points, and for each whether a kerb runs from it to the next
export function roundRing(ring) {
  const pts = [], open = [], n = ring.length;
  for (let i = 0; i < n; i++) {
    const p = ring[i], a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], r = p[2] || 0, no = !!p[3];
    const la = len(p, a), lb = len(p, b), ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    const half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2, back = Math.min(r / Math.tan(half), la * .48, lb * .48);
    if (!(r > 0) || Math.PI / 2 - half < .02) { pts.push([p[0], p[1]]); open.push(no); continue; }
    const s = [p[0] + ua[0] * back, p[1] + ua[1] * back], e = [p[0] + ub[0] * back, p[1] + ub[1] * back], k = Math.max(2, Math.ceil((Math.PI - half * 2) / .35)), was = !!a[3];
    for (let j = 0; j <= k; j++) { const t = j / k, m = [s[0] * (1 - t) ** 2 + 2 * p[0] * t * (1 - t) + e[0] * t * t, s[1] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + e[1] * t * t]; pts.push(m); open.push(j === k ? no : was && no); }
  }
  return { pts, open };
}

// where each bay is: its four corners [a side, a side, b side, b side], its middle and which way it points (from b to a)
export function bays(row) {
  const out = []; for (let i = 0; i < row.n; i++) {
    const p = [mix(...row.a, i / row.n), mix(...row.a, (i + 1) / row.n), mix(...row.b, (i + 1) / row.n), mix(...row.b, i / row.n)], a = mix(p[0], p[1], .5), b = mix(p[2], p[3], .5);
    const f = row.side ? [p[1][0] - p[0][0], p[1][1] - p[0][1]] : [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...f);
    out.push({ p, a, b, mid: mix(a, b, .5), dir: [f[0] / l, f[1] / l], length: l, full: !!row.cars?.includes(i) }); }
  return out;
}

const COLOURS = [0xdadcdc, 0x2f4f7a, 0xe6e6e2, 0x35393d, 0xb8bcbf, 0x8e1f22, 0xe9e9e4, 0x5b6470, 0x23272b, 0x7a8791, 0xd8d3c4];

export function installRamp(THREE, m, { grid } = {}) {
  let seed = 20261222; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; };
  const buf = () => ({ P: [], C: [] });
  const tri = (B, a, b, c, t) => { B.P.push(...a, ...b, ...c); B.C.push(...t, ...t, ...t); };
  const up = (B, a, b, c, t) => (b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0]) ? tri(B, a, c, b, t) : tri(B, a, b, c, t);  // (wound to face the sky)
  const quad = (B, a, b, c, d, t) => { tri(B, a, b, c, t); tri(B, a, c, d, t); }, flat = (B, a, b, c, d, t) => { up(B, a, b, c, t); up(B, a, c, d, t); };
  const V = ([x, z], y) => [x, y, z];
  const L = RAMP_LOT, edge = roundRing(L.ring), holes = L.gardens.map(g => roundRing(g.ring).pts);

  // ---- the asphalt, in one piece with the gardens left out of it
  const tar = buf(); { const v2 = r => r.map(p => new THREE.Vector2(p[0], p[1])), all = [edge.pts, ...holes].flat(), t = rgb(ASPHALT);
    for (const f of THREE.ShapeUtils.triangulateShape(v2(edge.pts), holes.map(v2))) up(tar, ...f.map(i => V(all[i], TOP)), t); }

  // ---- kerbs: up from the asphalt, a flat top, down to the ground behind. `out` is the side away from the asphalt
  const base = buf(), top = rgb(KERB), face = rgb(KERB_SIDE);
  const kerb = (a, b, na, nb) => { const o = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
    quad(base, V(a, TOP - .03), V(b, TOP - .03), V(o(b, nb, .03), TOP + RISE), V(o(a, na, .03), TOP + RISE), face);
    flat(base, V(o(a, na, .03), TOP + RISE), V(o(b, nb, .03), TOP + RISE), V(o(b, nb, .2), TOP + RISE), V(o(a, na, .2), TOP + RISE), top);
    quad(base, V(o(a, na, .2), TOP + RISE), V(o(b, nb, .2), TOP + RISE), V(o(b, nb, .3), -.1), V(o(a, na, .3), -.1), face); };
  const outward = (pts, sign) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    let nx = u[1] / lu + v[1] / lv, nz = -u[0] / lu - v[0] / lv; const l = Math.hypot(nx, nz) || 1, c = Math.max(.5, l / 2); return [nx / l / c * sign, nz / l / c * sign]; });
  const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const runKerb = (pts, open, sign) => { const n = outward(pts, sign * Math.sign(area(pts))); for (let i = 0; i < pts.length; i++) if (!open?.[i]) { const j = (i + 1) % pts.length; kerb(pts[i], pts[j], n[i], n[j]); } };
  runKerb(edge.pts, edge.open, 1);

  // ---- the gardens: a kerb, mulch, bushes, and a small tree or two
  const solid = buf(), GREENS = [0x5d7f3a, 0x6f8f45, 0x4f7038, 0x7f9a55, 0x8a9b62];
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  const blob = ([x, z], y, rx, ry, rz, hex, rough = .22) => { const key = new Map(), a = rnd() * 6.28, ca = Math.cos(a), sa = Math.sin(a), q = [];
    for (let i = 0; i < ico.length; i += 3) { const k = ico[i].toFixed(2) + ico[i + 1].toFixed(2) + ico[i + 2].toFixed(2); let s = key.get(k); if (s === undefined) key.set(k, s = 1 - rough + rnd() * rough * 2);
      const px = ico[i] * rx * s, pz = ico[i + 2] * rz * s; q.push([x + px * ca + pz * sa, y + ico[i + 1] * ry * s, z - px * sa + pz * ca]); }
    for (let i = 0; i < q.length; i += 3) tri(solid, q[i], q[i + 1], q[i + 2], rgb(hex, .9 + rnd() * .2)); };
  const stick = (p, y0, y1, r, hex) => { const c = k => [p[0] + Math.cos(k * 1.2566) * r, p[1] + Math.sin(k * 1.2566) * r], t = rgb(hex); for (let k = 0; k < 5; k++) quad(solid, V(c(k), y0), V(c(k + 1), y0), V(c(k + 1), y1), V(c(k), y1), t); };
  const surface = (x, z) => m.groundAt(x, z) + TOP;
  L.gardens.forEach((g, gi) => { const pts = holes[gi]; runKerb(pts, null, -1);
    const t = rgb(g.plain ? CONCRETE : SOIL); for (const f of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), [])) up(base, ...f.map(i => V(pts[i], TOP + RISE - .02)), t);
    if (g.plain) return;
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), put = [];
    const roomy = (x, z, r) => { for (let k = 0; k < 8; k++) if (!inside(pts, x + Math.cos(k * .7854) * r, z + Math.sin(k * .7854) * r)) return false; return true; };
    for (let tries = 0; put.length < g.bushes && tries < 900; tries++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), r = g.r * (.7 + rnd() * .5);
      if (!roomy(x, z, r * .75) || put.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * .72) || g.trees?.some(q => Math.hypot(q[0] - x, q[1] - z) < .9)) continue;
      put.push([x, z, r]); blob([x, z], surface(x, z) + RISE + r * .38, r, r * .75, r, GREENS[Math.floor(rnd() * GREENS.length)]); grid?.post(x, z, r * .6, (a, b) => [a, b]); }
    for (const p of g.trees || []) { const y = surface(...p) + RISE; stick(p, y - .1, y + 2.4, .13, 0x6d5a48); blob(p, y + 3.3, 1.7, 1.25, 1.7, 0x5d7f3a); blob([p[0] + .8, p[1] - .5], y + 2.7, 1.1, .8, 1.1, 0x4f7038); grid?.post(...p, .2, (a, b) => [a, b]); } });

  // ---- the paint
  const paint = [], stroke = (p, q, w = .1) => { const l = len(p, q), nx = -(q[1] - p[1]) / l * w / 2, nz = (q[0] - p[0]) / l * w / 2, c = [[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]];
    for (const i of [0, 1, 2, 0, 2, 3]) paint.push(c[i][0], 0, c[i][1]); };
  const poly = pts => { for (let i = 1; i + 1 < pts.length; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) paint.push(p[0], 0, p[1]); };
  const dashed = (p, q, w, on, off) => { const l = len(p, q), n = Math.max(1, Math.round((l + off) / (on + off))), step = (l + off) / n; for (let i = 0; i < n; i++) stroke(mix(p, q, i * step / l), mix(p, q, (i * step + step - off) / l), w); };
  for (const r of L.rows) { for (let i = 0; i <= r.n; i++) stroke(mix(...r.a, i / r.n), mix(...r.b, i / r.n)); for (const k of r.close || "") stroke(...r[k]); }
  for (const [p, q, w, on, off] of L.lines) on ? dashed(p, q, w, on, off) : stroke(p, q, w);
  { const h = L.hatch; stroke(h[0], h[1]); stroke(h[1], h[2]); stroke(h[2], h[0]); for (let t = .22; t < 1; t += .13) stroke(mix(h[0], h[1], t), mix(h[0], h[2], t), .28); }
  for (const [x, z, dx, dz] of L.arrows) { const l = Math.hypot(dx, dz), u = [dx / l, dz / l], at = (a, b) => [x + u[0] * a - u[1] * b, z + u[1] * a + u[0] * b]; stroke(at(-1.5, 0), at(.45, 0), .16); poly([at(.4, -.42), at(.4, .42), at(1.6, 0)]); }

  // ---- cars in the bays, and a boat trailer behind the ones in the long bays (at the ramp there's nobody without one)
  const cars = [], STEEL = 0xa9afb3, RUBBER = 0x1d1f21;
  const trailer = (at, dir) => { const a = (u, v) => [at[0] + dir[0] * u - dir[1] * v, at[1] + dir[1] * u + dir[0] * v], y = surface(...at), t = rgb(STEEL), dark = rgb(STEEL, .72);
    const bar = (p, q, w, h, y0) => { const l = len(p, q), n = [-(q[1] - p[1]) / l * w / 2, (q[0] - p[0]) / l * w / 2], c = [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]].map(k => [V(k, y + y0), V(k, y + y0 + h)]);
      quad(solid, c[0][1], c[1][1], c[2][1], c[3][1], t); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(solid, c[i][0], c[j][0], c[j][1], c[i][1], i % 2 ? t : dark); } };
    for (const s of [-1, 1]) { bar(a(-2.6, .75 * s), a(1.6, .75 * s), .09, .12, .45); bar(a(1.6, .75 * s), a(3.3, .05 * s), .09, .12, .45); bar(a(-2.2, .28 * s), a(1.4, .28 * s), .12, .1, .62);
      bar(a(-1.1, .98 * s), a(.1, .98 * s), .3, .05, .78);  // mudguard
      const hub = a(-.5, .98 * s), w = rgb(RUBBER); for (const e of [-.1, .1]) for (let k = 0; k < 8; k++) { const o = j => { const th = j * .7854, c = Math.cos(th) * .33, h = Math.sin(th) * .33; return [hub[0] + dir[0] * c - dir[1] * e, y + .33 + h, hub[1] + dir[1] * c + dir[0] * e]; }; tri(solid, [hub[0] - dir[1] * e, y + .33, hub[1] + dir[0] * e], o(k), o(k + 1), w); } }
    for (const u of [-2.6, -.5, 1.6]) bar(a(u, -.75), a(u, .75), .09, .1, .45);
    bar(a(3.2, 0), a(3.9, 0), .08, .1, .45); bar(a(2.5, 0), a(2.6, 0), .1, .7, .5);  // the drawbar and the winch post
    grid?.worldBox(...a(-.5, 0), Math.atan2(dir[0], dir[1]), 2, 4.4); };
  let nth = 0; for (const r of L.rows) for (const b of bays(r)) { if (!b.full) continue; const colour = COLOURS[nth % COLOURS.length], kind = [1, 0, 2, 1, 2][nth % 5]; nth++;
    const spot = r.long ? (() => { const s = b.length / 2 - 3; return [b.mid[0] + b.dir[0] * s, b.mid[1] + b.dir[1] * s]; })() : b.mid;
    cars.push({ x: +spot[0].toFixed(2), z: +spot[1].toFixed(2), heading: Math.atan2(b.dir[0], b.dir[1]), colour, kind: r.long && kind === 0 ? 1 : kind });
    if (r.long) trailer([spot[0] - b.dir[0] * 6.7, spot[1] - b.dir[1] * 6.7], b.dir); }

  // ---- the ramp: level across, never rising towards the water, in half metre steps on the sand. Its first 6 m, the apron, run from the
  // asphalt as that lies (a slope one way) to level, from the jetty's own path on the west side to the foot of the timber pier's ramp on the east
  const slab = buf(), R = RAMP, ground = (u, w) => m.groundAt(...rampAt(u, w)), on = u => Math.min(1, Math.max(0, (u - R.u0) / (R.neck - R.u0)));
  const high = u => Math.max(...[0, .25, .5, .75, 1].map(t => ground(u, R.w0 + (R.w1 - R.w0) * t)));
  let u1 = R.u0; while (u1 < 46 && ground(u1, (R.w0 + R.w1) / 2) > -2.4) u1 += 1;
  const us = [R.u0 - .5]; for (let u = R.u0; u < u1 - 1e-6; u += .5) us.push(u); us.push(u1);  // (from half a metre in, just under the asphalt, so no grass shows between them)
  const ys = us.map(u => high(u) + .05); for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.max(ys[i], ys[i + 1]);
  const water = m.waterLevel?.() ?? .3, spot = (u, w, y) => { const p = rampAt(u, w); return [p[0], y - m.groundAt(...p), p[1]]; };
  const tone = (u, y) => { const k = (Math.floor((u - R.u0) / 3) % 2 ? .95 : 1) * (Math.round((u - R.u0) * 2) % 2 ? .93 : 1);  // the joints every 3 m, and the grooves tyres grip on
    if (y > water + 1.1) return rgb(CONCRETE, k); const t = Math.min(1, (water + 1.1 - y) / .9), a = rgb(CONCRETE, k), b = rgb(0x6f7257, k); return a.map((v, i) => v + (b[i] - v) * t); };  // (green where the tide wets it)
  const LANES = [0, .25, .5, .75, 1].map(t => R.w0 + (R.w1 - R.w0) * t);
  for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], t = tone(a, (ys[i] + ys[i + 1]) / 2), wide = b <= R.neck + 1e-6;
    const far = u => R.apron + (R.apronEnd - R.apron) * on(u), row = u => wide ? [R.jetty, ...LANES, ...[1, 2, 3].map(k => R.w1 + (far(u) - R.w1) * k / 3)] : LANES;
    // (over the lanes it goes from the asphalt's slope to level; outside them it stays a few centimetres over the ground)
    const y = (u, k, w) => { const g = ground(u, w) + TOP - .01, l = wide && k === 0 ? ground(u, w) + .08 : wide && k > 5 ? ground(u, w) + .06 + (ys[us.indexOf(u)] - ground(u, w) - .06) * (1 - (k - 5) / 3) : ys[us.indexOf(u)], q = on(u); return g + (l - g) * q; };
    const A = row(a), B = row(b); for (let k = 0; k + 1 < A.length; k++) flat(slab, spot(a, A[k], y(a, k, A[k])), spot(b, B[k], y(b, k, B[k])), spot(b, B[k + 1], y(b, k + 1, B[k + 1])), spot(a, A[k + 1], y(a, k + 1, A[k + 1])), t); }
  // a low concrete edge down both sides of the lanes, into the ground, and the line between the two lanes down to the water
  const beam = (w, s) => { for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]]; if (a < R.neck - 1e-6) continue; const ya = ys[i], yb = ys[i + 1], t = tone(a, (ya + yb) / 2), P = (u, d, y) => V(rampAt(u, w + d), y), up0 = .13 * Math.min(1, (a - R.neck) / 1.5), up1 = .13 * Math.min(1, (b - R.neck) / 1.5);
      flat(solid, P(a, 0, ya + up0), P(b, 0, yb + up1), P(b, .22 * s, yb + up1), P(a, .22 * s, ya + up0), t); quad(solid, P(a, 0, ya - .02), P(b, 0, yb - .02), P(b, 0, yb + up1), P(a, 0, ya + up0), t.map(v => v * .85)); quad(solid, P(a, .22 * s, ya + up0), P(b, .22 * s, yb + up1), P(b, .22 * s, yb - 1.3), P(a, .22 * s, ya - 1.3), t.map(v => v * .8)); } };
  beam(R.w0, 1); beam(R.w1, -1);
  { const w = (R.w0 + R.w1) / 2, n = us.findIndex((u, i) => ys[i] < water + .5); for (let u = R.neck; u + 1.5 < us[n < 0 ? us.length - 1 : n]; u += 3) stroke(rampAt(u, w), rampAt(u + 1.5, w), .12); }

  // ---- the rocks
  const PALE = [0xb9b0a2, 0xc6beb1, 0xa79f92, 0xcfc8bc, 0x9b958a], DARK = [0x565a5e, 0x4a4e52, 0x63676a, 0x3f4347, 0x6d7072]; let count = 0;
  const walls = WALLS.map(ring => { return { ring, x0: Math.min(...ring.map(p => p[0])), x1: Math.max(...ring.map(p => p[0])), z0: Math.min(...ring.map(p => p[1])), z1: Math.max(...ring.map(p => p[1])) }; });
  ROCKS.forEach(w => { for (let i = 0; i + 1 < w.toe.length; i++) { const l = (len(w.toe[i], w.toe[i + 1]) + len(w.top[i], w.top[i + 1])) / 2, n = Math.max(1, Math.round(l / 1.35)), deep = (len(w.toe[i], w.top[i]) + len(w.toe[i + 1], w.top[i + 1])) / 2, rows = Math.max(2, Math.round(deep / 1.25));
      for (let a = 0; a < n; a++) for (let b = 0; b < rows; b++) { const s = (a + .5 + (rnd() - .5) * .7) / n, t = (b + .5 + (rnd() - .5) * .6) / rows, p = mix(mix(w.toe[i], w.toe[i + 1], s), mix(w.top[i], w.top[i + 1], s), t), r = .62 + rnd() * .42;
        blob(p, m.groundAt(...p) + r * .22, r * 1.12, r * .72, r * .95, (w.tone === "pale" ? PALE : DARK)[Math.floor(rnd() * 5)], .26); count++; } } });
  // you climb over them: up from the edge to about as high as they stand
  const deckAt = (x, z) => { for (const w of walls) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1 && inside(w.ring, x, z)) {
    let d = 1; for (let i = 0, j = w.ring.length - 1; i < w.ring.length; j = i++) { const [ax, az] = w.ring[j], [bx, bz] = w.ring[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); }
    return m.groundAt(x, z) + .45 * d; } return null; };

  // (what lies flat casts no shadow: it would only fall on itself, and the asphalt came out darker than the streets)
  const F = a => new Float32Array(a), onMesh = d => { d.castShadow = false; };
  m.addParts([
    { positions: F(tar.P), color: rgb(ASPHALT), roughness: .92, doubleSide: true, matrix: I4, onGround: true, wetAsphalt: true, onMesh },
    { positions: F(slab.P), colors: F(slab.C), roughness: .92, doubleSide: true, matrix: I4, onGround: true, wetAsphalt: true, onMesh },
    { positions: F(base.P), colors: F(base.C), roughness: .92, doubleSide: true, matrix: I4, onGround: true, onMesh },
    { positions: F(solid.P), colors: F(solid.C), roughness: .93, doubleSide: true, matrix: I4 },
    { positions: F(paint), color: rgb(LINE), unlit: true, doubleSide: true, matrix: I4, roadOverlay: true },
  ]);
  if (cars.length) m.addCars?.(cars);
  return { deckAt, cars, rocks: count, ramp: { from: rampAt(R.u0, (R.w0 + R.w1) / 2), to: rampAt(u1, (R.w0 + R.w1) / 2), ys }, triangles: (tar.P.length + slab.P.length + base.P.length + solid.P.length + paint.length) / 9 };
}
