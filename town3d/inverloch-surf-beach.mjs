// The young dune grass on Inverloch's rebuilt dune, in front of the surf club (Ash, 22 December 2026, number 3 on the ideas list: "Surf beach as it is
// now"). The dune itself is in the model's ground: tools/inverloch/surf_beach.py, whose lines these are.
//
// The dune by the club was planted on 26 September 2026 (South Gippsland Sentinel-Times). How far along it goes and how it's spaced aren't known: here
// it's 250 m, in rows 1.2 m apart.
// Everything's built once, as the town opens. In play, `frame` only picks which of its five pieces are near enough to draw.

import { installBeachDay, near, on, fewer } from "./inverloch-beach-day.mjs?v=2";
export const day = { near, on, fewer };                 // (where the people, towels and umbrellas on the sand are: the model leaves out its own there)

const X0 = -2560, STEP = 10;                      // the flat top of the dune every 10 m going east: its landward edge and its seaward one (z runs south)
const TOP = [[1100.1, 1124.1], [1102, 1125.8], [1100.5, 1124.1], [1098.9, 1122.4], [1097.4, 1120.7], [1095.8, 1119], [1089.4, 1112.4], [1076.5, 1099.4], [1068.3, 1091], [1068, 1090.5], [1068, 1090.4], [1068, 1090.2], [1068, 1090.1], [1068, 1089.9], [1068, 1089.8], [1068, 1089.6], [1068.2, 1089.6], [1064, 1090.2], [1048, 1090.6], [1046, 1091.4], [1046, 1091.6], [1046, 1091.2], [1045, 1090.8], [1044, 1090.4], [1043, 1090], [1042, 1089.6], [1041.5, 1089.2]];   // (from -2400 on it's further in since 28 December 2026: tools/inverloch/surf_club_shore.py)
export const X1 = X0 + STEP * (TOP.length - 1), WAY = [-2456, -2450.5];   // the way through to the beach, at the end of the club's own track
export const OVER = { line: [[-2504, 1066], [-2505.5, 1071], [-2508, 1084], [-2512, 1100], [-2520, 1122], [-2524, 1130]], half: 2.6 };   // and where the footpath from the kiosk comes over it: nothing's planted this near the line, so it goes on to the sand (the tour's buggy drives it: TRACK in inverloch-tour-stops.mjs)
export const APART = 1.35, PIECES = 5, SEEN = 140;
const GRASS = [[.5, .55, .32], [.56, .59, .36], [.6, .6, .39], [.46, .53, .34]], lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;

export function top(x) { const t = Math.min(TOP.length - 1.001, Math.max(0, (x - X0) / STEP)), i = Math.floor(t), f = t - i; return [0, 1].map(k => TOP[i][k] + (TOP[i + 1][k] - TOP[i][k]) * f); }
const onWay = (x, z) => OVER.line.some(([c, d], i) => { const n = OVER.line[i + 1]; if (!n) return false; const u = n[0] - c, v = n[1] - d, t = Math.min(1, Math.max(0, ((x - c) * u + (z - d) * v) / (u * u + v * v))); return Math.hypot(x - c - u * t, z - d - v * t) < OVER.half; });
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

// each young plant: [x, z, how big, which way round], in staggered rows along the dune
export function plants() {
  const rnd = dice(20260926), out = []; for (let row = 0; row < 43; row++) for (let x = X0 + 2 + row % 2 * APART / 2; x < X1 - 2; x += APART) { const [a, b] = top(x), z = a + 2 + row * APART * .87, px = x + (rnd() - .5) * .3, pz = z + (rnd() - .5) * .3, size = .75 + rnd() * .5, turn = rnd() * 6.28, dead = rnd() < (x > -2406 && z < 1070 ? .5 : .06); if (dead || z > b + 1.2 || px > WAY[0] - .9 && px < WAY[1] + .9 || onWay(px, pz)) continue; out.push([px, pz, size, turn]); }
  return out;
}

// All of it as pieces of the town, `PIECES` along the beach. `ground` is the height at a spot
export function build(ground) {
  const parts = Array.from({ length: PIECES }, () => ({ pos: [], col: [] })), long = (X1 - X0) / PIECES, at = x => parts[Math.min(PIECES - 1, Math.max(0, Math.floor((x - X0) / long)))], rnd = dice(7);
  const tri = (p, a, b, c, ka, kb, kc) => { p.pos.push(...a, ...b, ...c); for (const k of [ka, kb, kc]) p.col.push(...k.map(lin)); };
  for (const [x, z, size, turn] of plants()) { const p = at(x), y = ground(x, z) - .02, c = GRASS[Math.floor(rnd() * GRASS.length)], dark = c.map(v => v * .68); for (let k = 0; k < 6; k++) { const a = turn + k * 1.047 + rnd() * .5, lean = (.12 + rnd() * .2) * size, tall = (.3 + rnd() * .22) * size, wx = Math.sin(a) * .022, wz = -Math.cos(a) * .022; tri(p, [x + wx, y, z + wz], [x - wx, y, z - wz], [x + Math.cos(a) * lean, y + tall, z + Math.sin(a) * lean], dark, dark, c); } }
  return parts.map((p, i) => ({ x: X0 + long * (i + .5), z: top(X0 + long * (i + .5))[0] + 12, positions: new Float32Array(p.pos), colors: new Float32Array(p.col) }));
}

export function installSurfBeach(T, m, o) {
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], list = build((x, z) => m.groundAt(x, z)); let count = 0;
  const parts = list.map(p => { const normals = new Float32Array(p.positions.length); for (let i = 1; i < normals.length; i += 3) normals[i] = 1; return { positions: p.positions, normals, colors: p.colors, matrix: ID, doubleSide: true, roughness: .95, onMesh: d => { d.castShadow = false; p.mesh = d; } }; });
  parts.apart = true; m.addParts(parts); const show = eye => { for (const p of list) if (p.mesh) p.mesh.visible = Math.hypot(Math.max(0, Math.abs(eye.x - p.x) - (X1 - X0) / PIECES / 2), eye.z - p.z, eye.y - m.groundAt(p.x, p.z)) < SEEN; };
  let sand = null; try { sand = installBeachDay(T, m, o); } catch (e) { console.warn("Inverloch: the day at the beach", e); }
  return { list, show, sand, frame(eye) { if (++count % 15 === 0) show(eye); sand?.frame(eye); } };
}
