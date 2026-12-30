// Inverloch's boat ramp, its car parks and its road paint (Ash, 22 December 2026: "Fix up the boat ramp", "fix car parks", "Look for missing road
// lines and add"), kept out of app.html as a module of Inverloch's own. The boat ramp and its car park are laid out here; the others come from inverloch-lots.mjs, which
// tools/inverloch/lots.py writes. One builder (kit) lays them all.
//
// The boat ramp. Where things are: the car park's outline, the lanes, the paths, the slipway and the pier are OpenStreetMap's (way 186249854 and its
// neighbours, ODbL). How it's laid out inside (the long angled bays, the gardens, the row facing the water, the two rock walls, the wide
// top of the ramp) is read off BobTanGo's photo from the air, 7 December 2025, CC BY 4.0:
// https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg . Its camera was worked out from the pier, the toilets and
// the gravel track (within 2 pixels), so a spot in the photo is good to about 1 m across the view and 3 m along it. Council says the car park
// is sealed and lined ("asphalt resurfacing of the sealed car park", "reinstatement of line marking"), and Better Boating Victoria's plan of
// February 2022 gives 29 bays for a car and trailer. Bay sizes, planting, rocks and which bays are full are made up. More in README.md.
//
// Explore metres: x east, z south, heights over the model's own ground unless it says otherwise.

import { LOTS } from "./inverloch-lots.mjs?v=25";    // (raise these when the files change)
import { LINES, SKIP } from "./inverloch-lines.mjs?v=14";
import { HUB, FILL, HOLLOW, TOPS, RIMS } from "./inverloch-approach.mjs?v=1";

const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const ASPHALT = 0x44484d, GRAVEL = 0xb09f80, LINE = 0xf2f0e6, KERB = 0xd9d4c9, KERB_SIDE = 0xb3aea3, CONCRETE = 0xb4b3ab, SOIL = 0x6b5a45, LOG = 0x8a7458;
export const TOP = .16;  // the asphalt over the ground: the same as the model's own lanes
const RISE = .14;        // a kerb over the asphalt
const latLon = ([x, z]) => [-38.637 - z / 111008.5, 145.73000000000002 + x / 87072];
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

// ---- The ramp's car park. ring: its edge, [x, z, how round the corner is, true if there's no kerb from here to the next]. A row's bays lie
// between the lines a (noses) and b (tails), n of them, with a white line between each two; close draws one along that side too; long marks
// bays for a car and trailer, side bays along the kerb, skip the ones left out, plain a row with no lines (on gravel).
export const RAMP_LOT = {
  ring: [[305.6, -135.2, 1], [306.1, -140.6, 4], [301.7, -160.9, 9], [295.4, -196.9, 2], [277, -194.9, 3], [264.4, -204.4, 3], [258.6, -224.4, 2], [260.5, -227.2, 1],
    [270.6, -231.1, 2.5], [269.4, -237.2, 0, true], [269.2, -238.4, 0, true], [286, -243.4, 0, true], [300.7, -247.6, 0, true], [314.4, -252.3, 0, true], [314.2, -250.9], [313.7, -245.6, 2.5], [327, -232, 5], [334.3, -201, 1.2, true], [335.3, -195.6, 1.2],
    [343.4, -156, 3], [343.35, -147.11, 0, true], [332.5, -143.1, 0, true], [328.6, -141.7], [327.7, -137.4, 1]],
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
    { a: [[306.6, -136.1], [327.2, -138.2]], b: [[306.2, -141.5], [326.8, -143.6]], n: 8, cars: [3, 4, 5, 7] },
    { a: [[303.9, -152], [297.6, -186.5]], b: [[306.3, -152.4], [300, -186.9]], n: 5, side: true, close: "b", cars: [0, 2, 3] },
    { a: [[277.8, -195.6], [293, -197.25]], b: [[277.2, -201], [292.4, -202.65]], n: 6, cars: [1, 4] },
    { a: [[340.5, -166.5], [335.4, -192]], b: [[337, -165.8], [331.9, -191.3]], n: 2, long: true, side: true, close: "b", cars: [1] },  // to rig the boat, out of the way of the ramp
  ],
  hatch: [[304.5, -218.3], [317.3, -213.5], [316.4, -216.6]],
  arrows: [[306.6, -178, -.17, .98], [302.6, -203.5, -.11, .99], [318.3, -147.2, .96, .27], [327.4, -147.6, .96, .27], [329.8, -160.5, -.16, -.99], [325.5, -200, -.17, -.985], [319.5, -226.8, -.55, -.83], [291.5, -237.6, -.96, -.28]],
  accessible: [[307.75, -138.95, .1, .995], [312.9, -139.45, .1, .995]],   // (the first and the third of the row by the rocks: Rod's photos, 26 December 2026. The yellow between them is inverloch-jetty-toilets.mjs)
  lines: [
    [[311.1, -159.9], [304.3, -218.5], .1, 1, 1],                                                  // the long bays' west ends, dashed: you drive out over it
    [[302.6, -246.6], [313.2, -250.3], .3, .6, .6],                                                // give way, on the way out
    [[270.4, -231.2], [281.2, -235.2], .12, .6, .6], [[281.2, -235.2], [313.2, -244.6], .12, .6, .6], [[269.6, -233.7], [280.3, -237.7], .12, .6, .6], [[280.3, -237.7], [313.6, -247.4], .12, .6, .6],  // the shared path across it
    [[333, -145.1], [343.1, -148.82], .2],                                                            // where to wait, clear of the top of the ramp
  ],
};
// The model's own two lanes inside it, taken out (everything that stands in a ring goes with them: they're all asphalt here). Convex, and a
// few centimetres in from the edge, so no grass shows
export const RAMP_CLEAR = [  // (each overlaps the next a little, so nothing is left along a join)
  [[306.6, -139], [326.5, -141], [342.9, -147.4], [343, -156.5], [302, -161.5]], [[302, -161.2], [343, -156.2], [335, -196], [295.9, -196.6]], [[295.9, -196.3], [335, -195.7], [326.6, -231.8], [289, -231.8]],
  [[277.2, -195.4], [295.9, -197.4], [289.3, -231.8], [275.5, -228]], [[277.5, -195.4], [275.8, -228], [259.2, -224.3], [264.8, -204.7]], [[276, -231.5], [326.6, -231.5], [313.5, -244.6], [281, -234.6]],
  [[272, -232], [281, -234.4], [313.4, -244.4], [313.6, -249.8], [270.6, -236.4]],  // (short of The Esplanade's own asphalt: a ring that cuts a street leaves a hairline across it)
];

// ---- The ramp, along the grey jetty beside it (invWestJettyParts in app.html): u out from the jetty's shore end, w west of its middle line.
// Concrete from the car park's edge: a wide apron first, then two lanes 4.6 m wide, straight, down to where the water is 1.6 m deep. All the way
// across from under the jetty's side to under the timber pier's (Ash, 23 December 2026: "Wider and fix broken concrete" and "boat ramp a tiny bit wider to the right", the jetty's side): it was 7.6 m, with a strip of grass by the jetty.
// 2 m wider again since 26 December 2026, when the timber pier went where it really stands (inverloch-jetty.mjs) and the car park's corner came in to meet it.
const SHORE = [332.8, -134.7], TURN = Math.atan2(10.6, 28.8), DX = Math.sin(TURN), DZ = Math.cos(TURN);
export const rampAt = (u, w) => [SHORE[0] + u * DX - w * DZ, SHORE[1] + u * DZ + w * DX];
export const RAMP = { u0: -8, neck: -2, w0: -1.4, w1: -12.6, apron: -14.19, apronEnd: -13.9 };

// ---- The rock walls either side, from the photo: the toe and the top of each, point for point. Pale rock by the ramp and round the point,
// dark basalt to the west and along the gravel car park (Council's rock wall works of 2024)
export const ROCKS = [
  { tone: "pale", toe: [[326.4, -130.8], [319.9, -128.4], [310.5, -128.4]], top: [[327.2, -136.2], [318, -135], [309.5, -134]] },
  // (its west half stood on the footpath, which comes down to the water there. Ash, 23 December 2026: "move the rocks to the left of here off the footpath")
  { tone: "dark", toe: [[310.5, -128.4], [301.2, -128.4], [276.5, -128.2], [257, -127], [243.4, -123.8], [229, -122.2], [215, -120.8]], top: [[309.5, -134], [300, -133.6], [276, -133.6], [257, -132.4], [243.4, -128.9], [229, -127.4], [215.4, -126]] },
  // (in two, for the timber stairs down to the beach. The first runs down beside the walk on to the jetty: Rod's photos, 26 December 2026)
  { tone: "pale", toe: [[350.4, -143], [351.4, -149.5], [351.9, -155.9]], top: [[347.6, -143.2], [346.8, -150], [347.1, -156.2]] },
  { tone: "pale", toe: [[353.4, -159.4], [357, -163.8], [363, -170.6], [375.7, -173.6], [389, -176.2], [400.4, -178.9]], top: [[348.1, -159.3], [349.6, -167], [355.8, -176], [373.4, -179.4], [387.4, -182], [398.6, -184.6]] },
  { tone: "dark", toe: [[400.4, -178.9], [414, -185], [425.5, -193.5], [432.5, -206]], top: [[398.6, -184.6], [411.6, -190.2], [420.8, -197.4], [427, -208.4]] },
];

export const clearings = [...RAMP_CLEAR, ...LOTS.flatMap(l => [...l.clear, ...(l.gone || [])])].map(r => ({ latLon: r.map(latLon), roads: true }));

// the town's own parked cars that stood half on a car park, or double-parked at its bays: the app hides them with the others it tidies away
export const tidyCars = LOTS.flatMap(l => l.tidy || []);

const inside = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, zi] = ring[i], [xj, zj] = ring[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
export const insideRing = inside;
// where the model's people and their beach umbrellas don't stand (it scatters them round the foreshore by height alone): the car parks, the ramp, the rocks
const WALLS = ROCKS.map(w => [...w.toe, ...[...w.top].reverse()]);
const RAMP_SPOT = [rampAt(-9, -1), rampAt(46, -1), rampAt(46, -11), rampAt(-9, -19)];
const YARDS = LOTS.map(l => { const xs = l.ring.map(p => p[0]), zs = l.ring.map(p => p[1]); return { ring: l.ring, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; });
export const noPeople = (x, z) => YARDS.some(l => x > l.x0 && x < l.x1 && z > l.z0 && z < l.z1 && inside(l.ring, x, z)) || x > 210 && x < 435 && z > -255 && z < -88 && (inside(RAMP_LOT.ring, x, z) || inside(RAMP_SPOT, x, z) || WALLS.some(w => inside(w, x, z)));

// a ring with its corners rounded: [x, z] points, and for each whether there is no kerb from it to the next (true, 2: a sandy shoulder down to the ground, or 3: what's behind is somebody else's,
// so no asphalt goes behind the kerb where it stops)
export function roundRing(ring) {
  const pts = [], open = [], n = ring.length, kind = p => p[3] > 1 ? p[3] : !!p[3];
  for (let i = 0; i < n; i++) {
    const p = ring[i], a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], r = p[2] || 0, no = kind(p);
    const la = len(p, a), lb = len(p, b), ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    const half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2, back = Math.min(r / Math.tan(half), la * .48, lb * .48);
    if (!(r > 0) || Math.PI / 2 - half < .02) { pts.push([p[0], p[1]]); open.push(no); continue; }
    const s = [p[0] + ua[0] * back, p[1] + ua[1] * back], e = [p[0] + ub[0] * back, p[1] + ub[1] * back], k = Math.max(2, Math.ceil((Math.PI - half * 2) / .35)), was = kind(a);
    for (let j = 0; j <= k; j++) { const t = j / k, m = [s[0] * (1 - t) ** 2 + 2 * p[0] * t * (1 - t) + e[0] * t * t, s[1] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + e[1] * t * t]; pts.push(m); open.push(j === k ? no : was && no); }
  }
  return { pts, open };
}

// where each bay is: its four corners [a side, a side, b side, b side], its middle and which way it points (from b to a)
export function bays(row) {
  const out = []; for (let i = 0; i < row.n; i++) { if (row.skip?.includes(i)) continue;
    const p = [mix(...row.a, i / row.n), mix(...row.a, (i + 1) / row.n), mix(...row.b, (i + 1) / row.n), mix(...row.b, i / row.n)], a = mix(p[0], p[1], .5), b = mix(p[2], p[3], .5);
    const f = row.side ? [p[1][0] - p[0][0], p[1][1] - p[0][1]] : [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...f);
    out.push({ p, a, b, mid: mix(a, b, .5), dir: [f[0] / l, f[1] / l], length: l, full: !!row.cars?.includes(i) }); }
  return out;
}

const COLOURS = [0xdadcdc, 0x2f4f7a, 0xe6e6e2, 0x35393d, 0xb8bcbf, 0x8e1f22, 0xe9e9e4, 0x5b6470, 0x23272b, 0x7a8791, 0xd8d3c4];

// Everything a car park is made of, laid into a few buffers: finish() hands them to the model as parts, few and big (one draw each)
function kit(THREE, m, grid, seed = 20261222) {
  const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; };
  const buf = () => ({ P: [], C: [] }), F = a => new Float32Array(a);
  const tri = (B, a, b, c, t) => { B.P.push(...a, ...b, ...c); B.C.push(...t, ...t, ...t); };
  const up = (B, a, b, c, t) => (b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0]) ? tri(B, a, c, b, t) : tri(B, a, b, c, t);  // (wound to face the sky)
  const quad = (B, a, b, c, d, t) => { tri(B, a, b, c, t); tri(B, a, c, d, t); }, flat = (B, a, b, c, d, t) => { up(B, a, b, c, t); up(B, a, c, d, t); };
  const V = ([x, z], y) => [x, y, z];
  // tar: what you drive on; base: kerbs and the like, lying on the ground; solid: what stands up (true heights); paint: the lines
  const tar = buf(), base = buf(), solid = buf(), paint = [], cars = [];

  // ---- kerbs: up from the asphalt, a flat top, down to the ground behind. `out` is the side away from the asphalt
  let rise = RISE;  // (a car park can have a lower one: `rise`)
  const top = rgb(KERB), face = rgb(KERB_SIDE);
  const kerb = (a, b, na, nb) => { const o = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
    quad(base, V(a, TOP - .03), V(b, TOP - .03), V(o(b, nb, .03), TOP + rise), V(o(a, na, .03), TOP + rise), face);
    flat(base, V(o(a, na, .03), TOP + rise), V(o(b, nb, .03), TOP + rise), V(o(b, nb, .2), TOP + rise), V(o(a, na, .2), TOP + rise), top);
    quad(base, V(o(a, na, .2), TOP + rise), V(o(b, nb, .2), TOP + rise), V(o(b, nb, .3), -.1), V(o(a, na, .3), -.1), face); };
  const kerbEnd = (p, n) => { const o = (d, y) => [p[0] + n[0] * d, y, p[1] + n[1] * d]; quad(base, o(0, TOP - .03), o(.03, TOP + rise), o(.2, TOP + rise), o(.3, -.1), face); };  // (closed off where it stops)
  const outward = (pts, sign) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    let nx = u[1] / lu + v[1] / lv, nz = -u[0] / lu - v[0] / lv; const l = Math.hypot(nx, nz) || 1, c = Math.max(.5, l / 2); return [nx / l / c * sign, nz / l / c * sign]; });
  // no kerb: the asphalt's edge, worn, and half a metre of sand down to the ground (each end square to the edge, as the kerbs are)
  const shoulder = (a, b, na, nb) => { const o = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d]; quad(base, V(a, TOP), V(b, TOP), V(o(b, nb, .12), TOP - .03), V(o(a, na, .12), TOP - .03), rgb(0x5f6060)); flat(base, V(o(a, na, .12), TOP - .03), V(o(b, nb, .12), TOP - .03), V(o(b, nb, .75), -.03), V(o(a, na, .75), -.03), rgb(0xb7ab8e)); };
  const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const runKerb = (pts, open, sign) => { const n = outward(pts, sign * Math.sign(area(pts))); for (let i = 0; i < pts.length; i++) if (open?.[i] === 2) { const j = (i + 1) % pts.length; shoulder(pts[i], pts[j], n[i], n[j]); } else if (!open?.[i]) { const j = (i + 1) % pts.length; kerb(pts[i], pts[j], n[i], n[j]); if (open?.[(i + pts.length - 1) % pts.length]) kerbEnd(pts[i], n[i]); if (open?.[j]) kerbEnd(pts[j], n[j]); } };
  const fill = (B, pts, holes, y, t) => { const v2 = r => r.map(p => new THREE.Vector2(p[0], p[1])), all = [pts, ...holes].flat(); for (const f of THREE.ShapeUtils.triangulateShape(v2(pts), holes.map(v2))) up(B, ...f.map(i => V(all[i], y)), t); };

  // ---- planting
  const GREENS = [0x5d7f3a, 0x6f8f45, 0x4f7038, 0x7f9a55, 0x8a9b62], ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  const blob = ([x, z], y, rx, ry, rz, hex, rough = .22) => { const key = new Map(), a = rnd() * 6.28, ca = Math.cos(a), sa = Math.sin(a), q = [];
    for (let i = 0; i < ico.length; i += 3) { const k = ico[i].toFixed(2) + ico[i + 1].toFixed(2) + ico[i + 2].toFixed(2); let s = key.get(k); if (s === undefined) key.set(k, s = 1 - rough + rnd() * rough * 2);
      const px = ico[i] * rx * s, pz = ico[i + 2] * rz * s; q.push([x + px * ca + pz * sa, y + ico[i + 1] * ry * s, z - px * sa + pz * ca]); }
    for (let i = 0; i < q.length; i += 3) tri(solid, q[i], q[i + 1], q[i + 2], rgb(hex, .9 + rnd() * .2)); };
  const stick = (p, y0, y1, r, hex) => { const c = k => [p[0] + Math.cos(k * 1.2566) * r, p[1] + Math.sin(k * 1.2566) * r], t = rgb(hex); for (let k = 0; k < 5; k++) quad(solid, V(c(k), y0), V(c(k + 1), y0), V(c(k + 1), y1), V(c(k), y1), t); };
  const surface = (x, z) => m.groundAt(x, z) + TOP;
  const garden = (g, pts) => { runKerb(pts, null, -1); fill(base, pts, [], TOP + RISE - .02, rgb(g.plain ? CONCRETE : SOIL)); if (g.plain) return;
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), put = [], size = g.r ?? .7;
    const roomy = (x, z, r) => { for (let k = 0; k < 8; k++) if (!inside(pts, x + Math.cos(k * .7854) * r, z + Math.sin(k * .7854) * r)) return false; return true; };
    for (let tries = 0; put.length < g.bushes && tries < 900; tries++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), r = size * (.7 + rnd() * .5);
      if (!roomy(x, z, r * .75) || put.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * .72) || g.trees?.some(q => Math.hypot(q[0] - x, q[1] - z) < .9)) continue;
      put.push([x, z, r]); blob([x, z], surface(x, z) + RISE + r * .38, r, r * .75, r, GREENS[Math.floor(rnd() * GREENS.length)]); grid?.plant(x, z, r * .6, (a, b) => [a, b]); }
    for (const p of g.trees || []) { const y = surface(...p) + RISE; stick(p, y - .1, y + 2.4, .13, 0x6d5a48); blob(p, y + 3.3, 1.7, 1.25, 1.7, 0x5d7f3a); blob([p[0] + .8, p[1] - .5], y + 2.7, 1.1, .8, 1.1, 0x4f7038); grid?.plant(...p, .2, (a, b) => [a, b]); } };

  // ---- the paint
  const stroke = (p, q, w = .1) => { const l = len(p, q), nx = -(q[1] - p[1]) / l * w / 2, nz = (q[0] - p[0]) / l * w / 2, c = [[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]];
    for (const i of [0, 1, 2, 0, 2, 3]) paint.push(c[i][0], 0, c[i][1]); };
  const poly = pts => { for (let i = 1; i + 1 < pts.length; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) paint.push(p[0], 0, p[1]); };
  const dashed = (p, q, w, on, off) => { const l = len(p, q), n = Math.max(1, Math.round((l + off) / (on + off))), step = (l + off) / n; for (let i = 0; i < n; i++) stroke(mix(p, q, i * step / l), mix(p, q, (i * step + step - off) / l), w); };

  // ---- a boat trailer, behind a car in a long bay (at the ramp there's nobody without one)
  const STEEL = 0xa9afb3, RUBBER = 0x1d1f21;
  const trailer = (at, dir) => { const a = (u, v) => [at[0] + dir[0] * u - dir[1] * v, at[1] + dir[1] * u + dir[0] * v], y = surface(...at), t = rgb(STEEL), dark = rgb(STEEL, .72);
    const bar = (p, q, w, h, y0) => { const l = len(p, q), n = [-(q[1] - p[1]) / l * w / 2, (q[0] - p[0]) / l * w / 2], c = [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]].map(k => [V(k, y + y0), V(k, y + y0 + h)]);
      quad(solid, c[0][1], c[1][1], c[2][1], c[3][1], t); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(solid, c[i][0], c[j][0], c[j][1], c[i][1], i % 2 ? t : dark); } };
    for (const s of [-1, 1]) { bar(a(-2.6, .75 * s), a(1.6, .75 * s), .09, .12, .45); bar(a(1.6, .75 * s), a(3.3, .05 * s), .09, .12, .45); bar(a(-2.2, .28 * s), a(1.4, .28 * s), .12, .1, .62);
      bar(a(-1.1, .98 * s), a(.1, .98 * s), .3, .05, .78);  // mudguard
      const hub = a(-.5, .98 * s), w = rgb(RUBBER); for (const e of [-.1, .1]) for (let k = 0; k < 8; k++) { const o = j => { const th = j * .7854, c = Math.cos(th) * .33, h = Math.sin(th) * .33; return [hub[0] + dir[0] * c - dir[1] * e, y + .33 + h, hub[1] + dir[1] * c + dir[0] * e]; }; tri(solid, [hub[0] - dir[1] * e, y + .33, hub[1] + dir[0] * e], o(k), o(k + 1), w); } }
    for (const u of [-2.6, -.5, 1.6]) bar(a(u, -.75), a(u, .75), .09, .1, .45);
    bar(a(3.2, 0), a(3.9, 0), .08, .1, .45); bar(a(2.5, 0), a(2.6, 0), .1, .7, .5);  // the drawbar and the winch post
    grid?.worldBox(...a(-.5, 0), Math.atan2(dir[0], dir[1]), 2, 4.4); };

  // ---- what a car park laid out from photos has besides (tools/inverloch/lots.py: the surf beach's)
  // a box along `dir`: u0 to u1 that way, v0 to v1 across it, y0 to y1 up from y
  const crate = (at, dir, y, u0, u1, v0, v1, y0, y1, hex) => { const l = Math.hypot(...dir), d = [dir[0] / l, dir[1] / l], a = (u, v) => [at[0] + d[0] * u - d[1] * v, at[1] + d[1] * u + d[0] * v], c = [a(u0, v0), a(u1, v0), a(u1, v1), a(u0, v1)], t = rgb(hex);
    quad(solid, ...c.map(p => V(p, y + y1)), t); quad(solid, ...c.map(p => V(p, y + y0)), rgb(hex, .6)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(solid, V(c[i], y + y0), V(c[j], y + y0), V(c[j], y + y1), V(c[i], y + y1), rgb(hex, i % 2 ? .92 : .78)); } };
  const TEA = [0x56663f, 0x64744a, 0x4a5a38, 0x707d54];
  const teaTree = ([x, z, h]) => { const y = m.groundAt(x, z), n = h > 4.8 ? 3 : 2, a0 = rnd() * 6.28;  // (leaning trunks from one foot, and a flat, wind-blown top)
    for (let i = 0; i < n; i++) { const a = a0 + i * 6.28 / n + rnd() * .6, r = h * (.2 + rnd() * .08), top = [x + Math.cos(a) * r, z + Math.sin(a) * r], ty = y + h * (.6 + rnd() * .12), t = rgb(0x5e5348, .85 + rnd() * .3), w = .11;
      for (let k = 0; k < 4; k++) { const c = (p, j, s) => [p[0] + Math.cos(j * 1.5708) * w * s, p[1] + Math.sin(j * 1.5708) * w * s]; quad(solid, V(c([x, z], k, 1.5), y - .1), V(c([x, z], k + 1, 1.5), y - .1), V(c(top, k + 1, .7), ty), V(c(top, k, .7), ty), t); }
      blob(top, ty + h * .1, h * .27, h * .15, h * .27, TEA[Math.floor(rnd() * 4)], .24); }
    blob([x, z], y + h * .84, h * .3, h * .16, h * .3, TEA[Math.floor(rnd() * 4)], .24); grid?.plant(x, z, .2, (a, b) => [a, b]); };
  const THINGS = {
    // the surf club's trailer: a yellow box, silver round the bottom, on two wheels, its drawbar on a jockey wheel
    trailer(at, dir) { const y = surface(...at), Y = 0xe3b92c; crate(at, dir, y, -1.9, 1.9, -1, 1, .55, .95, 0xb9bdbf); crate(at, dir, y, -1.9, 1.9, -1, 1, .95, 2.45, Y); crate(at, dir, y, -1.94, 1.94, -1.04, 1.04, 2.45, 2.52, 0xe9e9e4);
      crate(at, dir, y, 1.9, 3.1, -.06, .06, .45, .57, 0x6d7072); crate(at, dir, y, 2.75, 2.83, -.04, .04, .05, .75, 0xa9afb3); crate(at, dir, y, 1.91, 1.93, -.55, .55, 1.4, 2, 0x3a3f44);
      for (const v of [-1.02, .8]) crate(at, dir, y, -.55, .1, v, v + .22, 0, .64, RUBBER); grid?.worldBox(...at, Math.atan2(dir[0], dir[1]), 2.1, 4); },
    // a picnic table with its two benches
    table(at, dir) { const y = m.groundAt(...at), W = 0x6b5440; crate(at, dir, y, -.95, .95, -.38, .38, .7, .77, W); for (const v of [-.8, .54]) crate(at, dir, y, -.95, .95, v, v + .26, .42, .48, W); for (const u of [-.7, .6]) { crate(at, dir, y, u, u + .1, -.78, .78, .34, .42, 0x574433); for (const v of [-.4, .3]) crate(at, dir, y, u, u + .1, v, v + .1, -.1, .7, 0x574433); }
      grid?.worldBox(...at, Math.atan2(dir[0], dir[1]), 1.6, 1.9); },
    // two wheelie bins, a red lid and a yellow one
    bins(at, dir) { const y = surface(...at) + RISE; for (const [v, lid] of [[-.75, 0xa8322c], [.1, 0xd9b52f]]) { crate(at, dir, y, -.34, .34, v, v + .6, .04, .98, 0x2c4a3a); crate(at, dir, y, -.38, .38, v - .03, v + .63, .98, 1.05, lid); } grid?.worldBox(...at, Math.atan2(dir[0], dir[1]), 1.5, .7); },
    // a give way sign, facing `dir`: red round the edge, white inside, grey behind
    giveway(at, dir) { const y = m.groundAt(...at), d = Math.hypot(...dir), f = [dir[0] / d, dir[1] / d], P = (v, h, o) => [at[0] + f[0] * o - f[1] * v, y + h, at[1] + f[1] * o + f[0] * v]; stick(at, y - .1, y + 2.5, .035, 0x9ea3a5);
      tri(solid, P(-.42, 2.55, .06), P(.42, 2.55, .06), P(0, 1.82, .06), rgb(0xc22a26)); tri(solid, P(-.27, 2.465, .08), P(.27, 2.465, .08), P(0, 1.99, .08), rgb(0xf2f0e6)); tri(solid, P(-.42, 2.55, .045), P(.42, 2.55, .045), P(0, 1.82, .045), rgb(0x9ea3a5)); grid?.post(...at, .06, (a, b) => [a, b]); },
    // the beach's notice board: navy between two posts, a pale top
    board(at, dir) { const y = m.groundAt(...at); for (const u of [-.05]) for (const v of [-.62, .5]) crate(at, dir, y, u, u + .1, v, v + .12, -.1, 2.05, 0x8d9294); crate(at, dir, y, -.03, .03, -.49, .49, .75, 1.5, 0x22384c); crate(at, dir, y, -.03, .03, -.49, .49, 1.5, 1.95, 0xa9bcc4); grid?.worldBox(...at, Math.atan2(dir[0], dir[1]), 1.3, .2); },
  };
  const more = L => {
    for (const a of L.aprons || []) { fill(base, a, [], TOP + RISE - .012, rgb(CONCRETE)); a.forEach((p, i) => { const q = a[(i + 1) % a.length]; quad(base, V(p, TOP + RISE - .012), V(q, TOP + RISE - .012), V(q, -.1), V(p, -.1), rgb(CONCRETE, .8)); }); }
    for (const [x, z, h, kind] of L.posts || []) { const y = m.groundAt(x, z), t = kind ? 0xe0bd2d : 0x85765f, lift = (L.aprons || []).some(a => inside(a, x, z)) || inside(L.ring, x, z) ? .25 : 0; stick([x, z], y - .1, y + lift + h, kind ? .06 : .085, t); const c = k => V([x + Math.cos(k * 1.2566) * (kind ? .06 : .085), z + Math.sin(k * 1.2566) * (kind ? .06 : .085)], y + lift + h); for (let k = 1; k < 4; k++) tri(solid, c(0), c(k), c(k + 1), rgb(t, 1.1)); grid?.post(x, z, .1, (a, b) => [a, b]); }
    for (const p of L.trees || []) teaTree(p);
    for (const [p, q, wide, tall] of L.scrub || []) { const l = len(p, q), n = Math.round(l / .95), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; for (let i = 0; i <= n; i++) { const o = (rnd() - .5) * wide * .7, c = mix(p, q, i / n), at = [c[0] - u[1] * o, c[1] + u[0] * o], r = wide * (.42 + rnd() * .16), h = tall * (.75 + rnd() * .45); blob(at, m.groundAt(...at) + h * .42, r * 1.15, h * .58, r, TEA[Math.floor(rnd() * 4)], .24); }
      for (let i = 0; i * 1.5 < l; i++) grid?.plant(...mix(p, q, Math.min(1, i * 1.5 / l)), wide * .4, (a, b) => [a, b]); }
    // an accessible bay: a blue square with the wheelchair in white, each a centimetre and a half over what's under it. [x, z, and the way its top points]
    for (const [x, z, dx, dz] of L.accessible || []) { const at = (u, v, y) => [x + dx * u - dz * v, y, z + dz * u + dx * v], B = rgb(0x2f6fb4), W = rgb(LINE), y = TOP + .03; flat(base, at(-.8, -.8, TOP + .015), at(.8, -.8, TOP + .015), at(.8, .8, TOP + .015), at(-.8, .8, TOP + .015), B);
      const bar = (a, b, w) => { const l = len(a, b), n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; flat(base, at(a[0] + n[0], a[1] + n[1], y), at(b[0] + n[0], b[1] + n[1], y), at(b[0] - n[0], b[1] - n[1], y), at(a[0] - n[0], a[1] - n[1], y), W); };
      for (let k = 0; k < 9; k++) { const c = j => { const a = 1.1 + j * .5; return [-.22 + Math.cos(a) * .34, -.06 + Math.sin(a) * .34]; }; bar(c(k), c(k + 1), .09); }  // the wheel
      bar([.42, -.02], [-.08, -.02], .13); bar([-.03, -.08], [-.03, .34], .1); bar([-.03, .3], [-.42, .44], .1); bar([.18, 0], [.18, .26], .08); bar([.5, -.02], [.66, -.02], .16); }  // back, seat, leg, arm, head
    for (const [k, x, z, dx, dz] of L.things || []) THINGS[k]([x, z], [dx, dz]); };

  // ---- a whole car park
  let nth = Math.floor(rnd() * 11);
  const lay = L => { const edge = roundRing(L.ring), gardens = (L.gardens || []).map(g => roundRing(g.ring).pts), loose = L.tone === "gravel"; rise = L.rise ?? RISE;
    if (!L.bare) fill(tar, edge.pts, gardens, loose ? .07 : TOP, rgb(loose ? GRAVEL : ASPHALT));  // (bare: its surface is laid with the place it belongs to, as the school's is)
    if (!loose) runKerb(edge.pts, edge.open, 1);
    // where the kerb stops at a way in, with a street close behind it: asphalt behind its last metre and a half as well, or there's a scrap of grass between the two
    if (!loose) { const n = edge.pts.length, out = outward(edge.pts, Math.sign(area(edge.pts))); for (let i = 0; i < n; i++) for (const step of [1, -1]) { if (edge.open[step > 0 ? i : (i + n - 1) % n] || edge.open[step > 0 ? (i + n - 1) % n : i] !== true) continue;
      const o = (k, d) => [edge.pts[k][0] + out[k][0] * d, edge.pts[k][1] + out[k][1] * d]; if (![.4, .7, 1].some(d => m.roadSurfaceAt(...o(i, d)) != null)) continue;
      for (let k = i, far = 0; far < 1.5;) { const j = (k + step + n) % n, l = len(edge.pts[k], edge.pts[j]), t = Math.min(1, (1.6 - far) / l), end = d => mix(o(k, d), o(j, d), t); flat(tar, V(o(k, 0), TOP - .012), V(end(0), TOP - .012), V(end(.9), TOP - .012), V(o(k, .9), TOP - .012), rgb(ASPHALT)); far += l; k = j; } } }
    (L.gardens || []).forEach((g, i) => garden(g, gardens[i]));
    for (const r of L.rows) { if (!r.plain) { for (let i = 0; i <= r.n; i++) if (!(r.skip?.includes(i) && (i === 0 || r.skip.includes(i - 1)))) stroke(mix(...r.a, i / r.n), mix(...r.b, i / r.n)); for (const k of r.close || "") stroke(...r[k]); }
      for (const b of bays(r)) { if (!b.full) continue; const colour = COLOURS[nth % COLOURS.length], kind = [1, 0, 2, 1, 2][nth % 5]; nth++;
        const spot = r.long ? (() => { const s = b.length / 2 - 3; return [b.mid[0] + b.dir[0] * s, b.mid[1] + b.dir[1] * s]; })() : b.mid, back = !r.long && !r.side && rnd() < .15 ? Math.PI : 0;  // (one in seven backed in)
        cars.push({ x: +spot[0].toFixed(2), z: +spot[1].toFixed(2), heading: Math.atan2(b.dir[0], b.dir[1]) + back, colour, kind: r.long && kind === 0 ? 1 : kind, ...(r.long && { tow: true }) });
        if (r.long) trailer([spot[0] - b.dir[0] * 6.7, spot[1] - b.dir[1] * 6.7], b.dir); } }
    for (const [p, q, w, on, off] of L.lines || []) on ? dashed(p, q, w, on, off) : stroke(p, q, w);
    if (L.hatch) { const h = L.hatch; stroke(h[0], h[1]); stroke(h[1], h[2]); stroke(h[2], h[0]); for (let t = .22; t < 1; t += .13) stroke(mix(h[0], h[1], t), mix(h[0], h[2], t), .28); }
    for (const [x, z, dx, dz] of L.arrows || []) { const l = Math.hypot(dx, dz), u = [dx / l, dz / l], at = (a, b) => [x + u[0] * a - u[1] * b, z + u[1] * a + u[0] * b]; stroke(at(-1.5, 0), at(.45, 0), .16); poly([at(.4, -.42), at(.4, .42), at(1.6, 0)]); }
    more(L);
    // logs along the edge of a gravel one, 2.2 m long and 0.8 m apart
    for (const [p, q] of L.logs || []) { const l = len(p, q), n = Math.max(1, Math.round((l + .8) / 3)), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], k = [-u[1] * .15, u[0] * .15], t = rgb(LOG), dark = rgb(LOG, .75);
      for (let i = 0; i < n; i++) { const s = (l + .8) / n * i, a = [p[0] + u[0] * s, p[1] + u[1] * s], b = [a[0] + u[0] * 2.2, a[1] + u[1] * 2.2], ya = m.groundAt(...a) - .05, yb = m.groundAt(...b) - .05, o = (e, d) => [e[0] + k[0] * d, e[1] + k[1] * d];
        quad(solid, V(o(a, 1), ya + .38), V(o(b, 1), yb + .38), V(o(b, -1), yb + .38), V(o(a, -1), ya + .38), t); for (const d of [1, -1]) quad(solid, V(o(a, d), ya), V(o(b, d), yb), V(o(b, d), yb + .38), V(o(a, d), ya + .38), dark);
        for (const [e, y] of [[a, ya], [b, yb]]) quad(solid, V(o(e, 1), y), V(o(e, -1), y), V(o(e, -1), y + .38), V(o(e, 1), y + .38), dark); grid?.worldBox((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(u[0], u[1]), .3, 2.2); } }
  };

  // (what lies flat casts no shadow: it would only fall on itself, and the asphalt came out darker than the streets)
  const onMesh = d => { d.castShadow = false; };
  const finish = () => { const part = (B, more) => ({ positions: F(B.P), colors: F(B.C), roughness: .92, doubleSide: true, matrix: I4, ...more });
    const parts = [part(tar, { onGround: true, wetAsphalt: true, onMesh }), part(base, { onGround: true, onMesh }), part(solid, {}), { positions: F(paint), color: rgb(LINE), unlit: true, doubleSide: true, matrix: I4, roadOverlay: true }].filter(p => p.positions.length);
    m.addParts(parts); for (const B of [tar, base, solid]) B.P.length = B.C.length = 0; paint.length = 0; return parts.reduce((n, p) => n + p.positions.length / 9, 0); };  // (handed over: the lists aren't kept)
  return { rnd, rgb, buf, tri, quad, flat, V, F, solid, tar, blob, stroke, cars, lay, finish, onMesh };
}

// where to stand to see the surf beach's, which was drawn from photos (Jump to)
export const surfPark = { name: "Surf beach car park", target: [-2432, 1016], walk: { x: -2451.6, z: 1000.5, yaw: Math.atan2(-2451.6 + 2434, 1000.5 - 1024), pitch: -.06 } };

// The other car parks. Those within about 200 m of each other go in together, so a view of the town centre's costs four draws, not twenty
export function installLots(THREE, m, { grid } = {}) {
  const near = new Map(); LOTS.forEach((l, i) => { const x = l.ring.reduce((s, p) => s + p[0], 0) / l.ring.length, z = l.ring.reduce((s, p) => s + p[1], 0) / l.ring.length, k = Math.floor((x + 100) / 400) + "," + Math.floor((z + 100) / 400); (near.get(k) || near.set(k, []).get(k)).push(i); });
  let triangles = 0; const cars = [];
  // (Eagles Nest's was number 18 until it got a file of its own: the ones after it keep the number, and so the cars, they had)
  for (const group of near.values()) { const K = kit(THREE, m, grid, 22122026 + group[0] + (group[0] >= 18 ? 1 : 0)); for (const i of group) K.lay(LOTS[i]); triangles += K.finish(); cars.push(...K.cars); }
  return { lots: LOTS.length, groups: near.size, triangles, cars };  // (the caller adds the cars, all at once: each lot of cars added is more to draw)
}

// Does an unbroken line take the place of the model's own dash that starts here? (The model asks as it lays the streets: globalThis.anNoDash)
export function noDash(x, z) { for (let i = 0; i < SKIP.length; i += 2) if (Math.abs(SKIP[i] / 10 - x) < .6 && Math.abs(SKIP[i + 1] / 10 - z) < .6) return true; return false; }

// Powlett Street's roundabout on the highway (tools/inverloch/approaches.py works it out): the asphalt that fills its edges out smooth, and grass islands
// between the lanes, 15 cm over the road, with a kerb. Ash, 23 December 2026: "I don't like the gravel look, use grass or road as appropriate"; "Barrier is too
// high" (they were concrete, 0.6 m over it); "Fix grass rendering on concrete" (the model's own island came up through that: it leaves this one's out, ownIslands)
export const ownIslands = (x, z) => Math.hypot(x - HUB[0], z - HUB[1]) < 3;
export function installApproach(THREE, m, { asphalt = ASPHALT, lawn } = {}) {
  const col = new THREE.Color(), rgb = hex => { col.setHex(hex); return [col.r, col.g, col.b]; }, ROAD = .34, HIGH = ROAD + .15;  // (metres over the ground: the model lays this asphalt 0.34 m up)
  const at = (list, y) => { const out = new Float32Array(list.length / 2 * 3); for (let i = 0; i < list.length; i += 2) out.set([list[i] / 100, y, list[i + 1] / 100], i / 2 * 3); return out; };
  const P = [], C = [], quad = (a, b, c, d, t) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) C.push(...t); }, top = rgb(KERB), face = rgb(KERB_SIDE);
  for (const r of RIMS) { const n = r.length / 2, p = i => [r[(i + n) % n * 2] / 100, r[(i + n) % n * 2 + 1] / 100]; let area = 0; for (let i = 0; i < n; i++) { const a = p(i), b = p(i + 1); area += a[0] * b[1] - b[0] * a[1]; }
    const into = [...Array(n)].map((_, i) => { const a = p(i - 1), b = p(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = Math.sign(area) / l; return [-(b[1] - a[1]) * s, (b[0] - a[0]) * s]; });
    for (let i = 0; i < n; i++) { const a = p(i), b = p(i + 1), u = into[i], v = into[(i + 1) % n], q = (e, w, d, y) => [e[0] + w[0] * d, y, e[1] + w[1] * d];
      quad(q(a, u, 0, ROAD - .1), q(b, v, 0, ROAD - .1), q(b, v, .03, HIGH), q(a, u, .03, HIGH), face); quad(q(a, u, .03, HIGH), q(b, v, .03, HIGH), q(b, v, .2, HIGH), q(a, u, .2, HIGH), top); } }
  const part = { doubleSide: true, matrix: I4, onGround: true, roughness: .94 };
  m.addParts([{ ...part, positions: at(FILL, ROAD - .015), color: rgb(asphalt), wetAsphalt: true }, { ...part, positions: at(HOLLOW, .285), color: rgb(asphalt), wetAsphalt: true }, { ...part, positions: at(TOPS, HIGH - .02), color: [.105, .215, .052], roughness: .96, onMesh: lawn }, { ...part, positions: new Float32Array(P), colors: new Float32Array(C) }]);
  return { islands: RIMS.length, triangles: (FILL.length + TOPS.length) / 6 + P.length / 9 };
}

// The road paint (tools/inverloch/road-lines.mjs works it out and packs it): two triangles a stroke, for the model to lay on the road
export function roadLines() {
  const b = atob(LINES), pos = []; let i = 0, x = 0, z = 0; const next = () => { let v = 0, k = 1, c; do { c = b.charCodeAt(i++); v += (c & 127) * k; k *= 128; } while (c > 127); return v & 1 ? -(v + 1) / 2 : v / 2; };
  while (i < b.length) { x += next(); z += next(); const x0 = x / 100, z0 = z / 100, x1 = x0 + next() / 100, z1 = z0 + next() / 100, w = next() / 200, l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * w, nz = (x1 - x0) / l * w;
    pos.push(x0 + nx, 0, z0 + nz, x1 + nx, 0, z1 + nz, x1 - nx, 0, z1 - nz, x0 + nx, 0, z0 + nz, x1 - nx, 0, z1 - nz, x0 - nx, 0, z0 - nz); }
  return new Float32Array(pos);
}

export function installRamp(THREE, m, { grid } = {}) {
  const K = kit(THREE, m, grid), { rnd, rgb, buf, quad, flat, V, F, solid, blob, stroke, cars } = K; K.lay(RAMP_LOT);

  // ---- the ramp: level across, never rising towards the water, in half metre steps on the sand. Its first 6 m, the apron, run from the
  // asphalt as that lies (a slope one way) to level, from under the jetty's own path on the west side to the foot of the timber pier's ramp on the east
  const slab = buf(), R = RAMP, ground = (u, w) => m.groundAt(...rampAt(u, w)), on = (u, end = R.neck) => Math.min(1, Math.max(0, (u - R.u0) / (end - R.u0)));
  const high = u => Math.max(...[0, .25, .5, .75, 1].map(t => ground(u, R.w0 + (R.w1 - R.w0) * t)));
  let u1 = R.u0; while (u1 < 46 && ground(u1, (R.w0 + R.w1) / 2) > -2.4) u1 += 1;
  const us = [R.u0 - .5]; for (let u = R.u0; u < u1 - 1e-6; u += .5) us.push(u); us.push(u1);  // (from half a metre in, just under the asphalt, so no grass shows between them)
  const ys = us.map(u => high(u) + .05); for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.max(ys[i], ys[i + 1]);
  const water = m.waterLevel?.() ?? .3, spot = (u, w, y) => { const p = rampAt(u, w); return [p[0], y - m.groundAt(...p), p[1]]; };
  const tone = (u, y) => { const k = (Math.floor((u - R.u0) / 3) % 2 ? .95 : 1) * (Math.round((u - R.u0) * 2) % 2 ? .93 : 1);  // the joints every 3 m, and the grooves tyres grip on
    if (y > water + 1.1) return rgb(CONCRETE, k); const t = Math.min(1, (water + 1.1 - y) / .9), a = rgb(CONCRETE, k), b = rgb(0x6f7257, k); return a.map((v, i) => v + (b[i] - v) * t); };  // (green where the tide wets it)
  const LANES = [0, .25, .5, .75, 1].map(t => R.w0 + (R.w1 - R.w0) * t);
  for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], t = tone(a, (ys[i] + ys[i + 1]) / 2), wide = b <= R.neck + 1e-6;
    const far = u => R.apron + (R.apronEnd - R.apron) * on(u), row = u => wide ? [...LANES, ...[1, 2, 3].map(k => R.w1 + (far(u) - R.w1) * k / 3)] : LANES;
    // (over the lanes it goes from the asphalt's slope to level; outside them it stays a few centimetres over the ground)
    const y = (u, k, w) => { const g = ground(u, w) + TOP - .01, l = wide && k > 4 ? ground(u, w) + .06 + (ys[us.indexOf(u)] - ground(u, w) - .06) * (1 - (k - 4) / 3) : ys[us.indexOf(u)], q = on(u); return g + (l - g) * q; };
    const A = row(a), B = row(b); for (let k = 0; k + 1 < A.length; k++) flat(slab, spot(a, A[k], y(a, k, A[k])), spot(b, B[k], y(b, k, B[k])), spot(b, B[k + 1], y(b, k + 1, B[k + 1])), spot(a, A[k + 1], y(a, k + 1, A[k + 1])), t); }
  // the path beside it, up from the asphalt to the jetty's deck (3 m, as invWestJettyParts has it), with its two sides down into the ground (7 cm in from its
  // edges, behind the jetty's own timbers: level with those, they flickered)
  const deck = 3, half = 1.42, path = rgb(0xa5a399), side = path.map(v => v * .82), rise = u => { const e = ground(R.u0, 0) + TOP - .01; return e + (deck - e) * on(u, 0); };
  const pu = [R.u0 - .4]; for (let u = R.u0; u < 1e-6; u += .5) pu.push(Math.min(0, u));
  const py = (u, w) => u < R.u0 ? ground(u, w) + TOP - .05 : Math.max(rise(u), ground(u, w) + .06), across = [-1, -.5, 0, .5, 1].map(t => t * half);
  for (let i = 0; i + 1 < pu.length; i++) { const [a, b] = [pu[i], pu[i + 1]], P = (u, w, y = py(u, w)) => spot(u, w, y); for (let k = 0; k < 4; k++) flat(slab, P(a, across[k]), P(b, across[k]), P(b, across[k + 1]), P(a, across[k + 1]), path);
    for (const w of [.07 - half, half - .07]) quad(slab, P(a, w), P(b, w), P(b, w, py(b, w) - .7), P(a, w, py(a, w) - .7), side); }
  // a low concrete edge down both sides of the lanes, into the ground, and the line between the two lanes down to the water
  const beam = (w, s) => { for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]]; if (a < R.neck - 1e-6) continue; const ya = ys[i], yb = ys[i + 1], t = tone(a, (ya + yb) / 2), P = (u, d, y) => V(rampAt(u, w + d), y), up0 = .13 * Math.min(1, (a - R.neck) / 1.5), up1 = .13 * Math.min(1, (b - R.neck) / 1.5);
      flat(solid, P(a, 0, ya + up0), P(b, 0, yb + up1), P(b, .22 * s, yb + up1), P(a, .22 * s, ya + up0), t); quad(solid, P(a, 0, ya - .02), P(b, 0, yb - .02), P(b, 0, yb + up1), P(a, 0, ya + up0), t.map(v => v * .85)); quad(solid, P(a, .22 * s, ya + up0), P(b, .22 * s, yb + up1), P(b, .22 * s, yb - 1.3), P(a, .22 * s, ya - 1.3), t.map(v => v * .8)); } };
  beam(R.w0, 1); beam(R.w1 + .04, -1);  // (4 cm in on that side: level with the timber pier's bearer, they flickered)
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

  // (the slab before the paint, which is laid on whatever's there)
  m.addParts([{ positions: F(slab.P), colors: F(slab.C), roughness: .92, doubleSide: true, matrix: I4, onGround: true, wetAsphalt: true, onMesh: K.onMesh }]);
  const triangles = K.finish() + slab.P.length / 9;
  return { deckAt, cars, rocks: count, ramp: { from: rampAt(R.u0, (R.w0 + R.w1) / 2), to: rampAt(u1, (R.w0 + R.w1) / 2), ys }, triangles };
}
