// The Inlet, the pub at 3 to 5 The Esplanade, and its deck (town3d/inverloch-the-inlet.mjs), on the town's own land: node --test tools/test-inverloch-the-inlet.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import * as pub from "../town3d/inverloch-the-inlet.mjs";
import { inside, line, placesKit, toLine } from "../town3d/inverloch-kit.mjs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import { fights } from "./flicker/planes.mjs";
import { at } from "../town3d/inverloch-inlet-room.mjs?v=1";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/inverloch-the-inlet.mjs"), { D, DECK, DEEP, FLOOR, WAYS, PORCH, BAY, ENTRY, WING, SLEEPERS, TABLES, Y, deckBase, KERB, RAMP, SPLAY } = pub;
// the land as the model has it: height.png's spots (every one on High, every second one each way on Medium and Low), two triangles to a square, and over them the finer level pieces the
// model's own code lays (tools/ground/inverloch/court_level.py)
const spots = (() => { const b = readFileSync(new URL("../town3d/height.png", import.meta.url)), Z = []; let p = 8, W = 0, H = 0, n3 = 3; while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString("latin1", p + 4, p + 8); if (t === "IHDR") { W = b.readUInt32BE(p + 8); H = b.readUInt32BE(p + 12); n3 = b[p + 17] === 6 ? 4 : 3; } if (t === "IDAT") Z.push(b.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const raw = inflateSync(Buffer.concat(Z)), row = W * n3, px = Buffer.alloc(row * H), paeth = (a, c, d) => { const q = a + c - d, x = Math.abs(q - a), y = Math.abs(q - c), z = Math.abs(q - d); return x <= y && x <= z ? a : y <= z ? c : d; };
  for (let y = 0; y < H; y++) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], a = x >= n3 ? px[y * row + x - n3] : 0, c = y ? px[(y - 1) * row + x] : 0, d = y && x >= n3 ? px[(y - 1) * row + x - n3] : 0; px[y * row + x] = v + (f === 1 ? a : f === 2 ? c : f === 3 ? (a + c) >> 1 : f === 4 ? paeth(a, c, d) : 0); } }
  return { W, H, at: (i, j) => { const k = j * row + i * n3; return ((px[k] * 256 + px[k + 1]) / 500 - 20) * 1.5; } }; })();
const anCourtLevel = new Function(/function anCourtLevel\(i,L\)\{.*?\/\*anCourts\*\//s.exec(read("town3d/inverloch-model-v78-13cee243.js"))[0] + "return anCourtLevel")();
const tri = (n, x, z) => { const u = (x - n.xMin) / n.dx, v = (z - n.zMin) / n.dz, i = Math.max(0, Math.min(Math.floor(u), n.nx - 2)), j = Math.max(0, Math.min(Math.floor(v), n.nz - 2)), a = u - i, h = v - j, y = (p, q) => n.y[(j + q) * n.nx + i + p]; return a + h <= 1 ? y(0, 0) + (y(1, 0) - y(0, 0)) * a + (y(0, 1) - y(0, 0)) * h : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - a) + (y(1, 0) - y(1, 1)) * (1 - h); };
const landOf = k => { const cx = 8010.62 / spots.W, cz = 6882.53 / spots.H, n = { xMin: -4005.31 + cx / 2, zMin: -3441.265 + cz / 2, dx: cx * k, dz: cz * k, nx: Math.floor((spots.W - 1) / k) + 1, nz: Math.floor((spots.H - 1) / k) + 1 }; n.y = Float64Array.from({ length: n.nx * n.nz }, (_, q) => spots.at(q % n.nx * k, Math.floor(q / n.nx) * k)); n.baseYAt = (x, z) => tri(n, x, z);
  const fine = anCourtLevel(n, []); return (x, z) => { const p = fine.find(p => x >= p.xMin && x <= p.xMax && z >= p.zMin && z <= p.zMax); return tri(p || n, x, z); }; };
const LANDS = { High: landOf(1), Medium: landOf(2) };
// (enough of three.js: colours, points, a lump, and cutting an outline into triangles)
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse(); for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };
const build = (small, land) => { let parts = []; const walls = [], T = {}, m = { groundAt: land, addParts: p => (parts = p) }, kit = placesKit(THREE, T, m, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]]) }, shade: () => () => {}, small, art: Object.fromEntries(Object.entries(pub.art).map(([n, a]) => ["pub." + n, a])) }); pub.build(kit.place(1, "pub"), T, m); return { r: kit.finish(), parts, walls, T }; };
// it's built twice: as a computer has it, on High's land, and as a phone does, on Medium's. `both` runs a test on each; B is the one it's on, and `land` what's under it
let B, land; const both = fn => { for (const [q, l] of Object.entries(LANDS)) { land = l; B = build(q !== "High", l); fn(q); } };
// (what's underfoot: the bays' asphalt lies 16 cm over the land, the concrete 3.5)
const BAYS = LOTS.find(l => l.name === "Inlet bays"), edge = BAYS.ring.map(p => p.slice(0, 2)), feet = (x, z) => (B.T.pads || []).reduce((g, p) => p.surfaceAt(x, z, g), land(x, z) + (inside(edge, x, z) ? .16 : .035)), room = (x, z) => Math.min(...B.walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z)));
const along = (pts, step, fn) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); for (let k = 0; k <= n; k++) fn([0, 1].map(j => a[j] + (b[j] - a[j]) * k / n)); } };
// walked along: never nearer a wall than this, and never a step up or down of more than 28 cm
const walk = (name, pts, wide = .3) => { let was = null; along(pts, .05, p => { const y = feet(...p), d = room(...p), at = p.map(v => v.toFixed(1)); assert.ok(d > wide, `${name}: ${d.toFixed(2)} m to a wall at ${at}`); if (was != null) assert.ok(Math.abs(y - was) < .28, `${name}: a step of ${(y - was).toFixed(2)} m at ${at}`); was = y; }); return was; };
const nearest = (ring, p) => ring.map((a, i) => { const b = ring[(i + 1) % ring.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return [a[0] + d[0] * t, a[1] + d[1] * t]; }).reduce((g, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(g[0] - p[0], g[1] - p[1]) ? q : g);
const E = line(...ENTRY), P = line(...PORCH);

test("it builds whole and light, with no two surfaces in the same spot", () => { const size = []; both(q => { for (const p of B.parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); size.push(B.r.triangles); assert.deepEqual(fights(B.parts).map(f => `${q}: ${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }); assert.ok(size[0] < 11000 && size[1] < size[0], size.join()); });
test("the land in front of it is level, as it is in the street, the same at every quality, and the drive goes up evenly behind", () => {
  // (Street View of October 2025: the porch's foot half a metre over the road, and the forecourt between them)
  const front = [P.at(1, .3), P.at(3, .3), P.at(5, .3), [11.9, -270.3], [13, -268.5], [16, -266.5], [19, -265], [19.6, -266.4]]; both(q => { for (const [x, z] of front) assert.ok(land(x, z) > 9.4 && land(x, z) < 10.05, `${q}: ${land(x, z).toFixed(2)} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    let was = land(4.3, -273); for (let z = -274; z > -292; z--) { const y = land(4.3 + (-273 - z) * .16, z), up = y - was; assert.ok(up > -.03 && up < .26, `${q}: the drive goes up ${up.toFixed(2)} m in one at ${z}`); was = y; } });
  for (const [x, z] of front) assert.ok(Math.abs(LANDS.High(x, z) - LANDS.Medium(x, z)) < .16, `${(LANDS.High(x, z) - LANDS.Medium(x, z)).toFixed(2)} m between them at ${x.toFixed(1)}, ${z.toFixed(1)}`);
});
test("no ground comes up through its floors", () => both(q => {
  // (Medium and Low keep every second spot of the land, and it rose through the cafe's porch, over the steps)
  for (let u = .2; u < P.L; u += .3) for (const o of [-.3, -1.2, -2, -2.6]) { const p = P.at(u, o); if (p[1] < -275.3 + (p[0] - 6.27) * .185 + .1) continue; assert.ok(land(...p) < Y - 2 - .05, `${q}: ${(land(...p) - Y + 2).toFixed(2)} m over the porch's floor at ${p.map(v => v.toFixed(1))}`); } for (let u = .5; u < 4.3; u += .4) for (const o of [.1, -1, -2.2]) assert.ok(land(...E.at(u, o)) < Y - 1.85 - .05, `${q}: over the entry's floor`);
  const A = line(SLEEPERS[0], SLEEPERS[3]); for (let u = .1; u < A.L - .6; u += .2) for (const o of [-.15, -.8, -1.4]) assert.ok(feet(...A.at(u, o)) > land(...A.at(u, o)) + .04, `${q}: over the ramp ${u.toFixed(1)} m up`);
}));
test("the deck stands in the parking bays, inside the kerb, its floor over the asphalt and its front clear of the traffic", () => {
  both(q => { for (let s = 0; s <= DECK.L; s += .5) { for (const o of [-DEEP + .05, -3, -1.6]) { const p = D(s, o); assert.ok(inside(edge, ...p), `off the bays at ${s}, ${o}`); assert.ok(deckBase(s) + FLOOR > land(...p) + .16 + .04, `${q}: the asphalt comes up through it at ${s}, ${o}`); } assert.ok(!inside(edge, ...D(s, -DEEP - .2)), "the kerb's behind it"); }
    // (the boards with its name start 23 cm over its base)
    for (const [s, o] of [[0, -1.2], [DECK.L / 2, .1], [DECK.L, -1.2]]) { const up = deckBase(s) - land(...D(s, o)) - .16; assert.ok(up > -.1 && up < .45, `${q}: its base is ${up.toFixed(2)} m over the asphalt at ${s}`); } });
  // nobody's parked in it, and the road's middle line is more than a lane away
  for (const r of BAYS.rows) for (const q of [...r.a, ...r.b]) assert.ok(DECK.from(...q)[0] < -1 || DECK.from(...q)[0] > DECK.L + 1); const t = JSON.parse(read("town3d/town.json")), road = t.roads.map((r, i) => [t.names[r[4]], Array.from({ length: r[5].length / 2 }, (_, k) => [r[5][k * 2] / 10, r[5][k * 2 + 1] / 10])]).filter(r => r[0] === "The Esplanade").map(r => r[1]); assert.ok(road.length); for (const s of [0, 6, 12.19]) assert.ok(Math.min(...road.map(r => toLine(r, ...D(s, 0)))) > 3.6, `${s}`);
  // the kerb is down across the drive and at the ramp off the road, and nowhere else along the front; nothing of the bays' own is laid behind it where it stops
  const n = BAYS.ring.length, gaps = BAYS.ring.flatMap((p, i) => p[3] ? [[p[3], ...[p, BAYS.ring[(i + 1) % n]].map(q => DECK.from(...q)[0])]] : []).filter(g => g[1] > -30 && g[1] < 40); assert.deepEqual(gaps.map(g => g.map(Math.round)), [[3, -12, -6], [3, -4, -1]]);
  assert.ok(Math.abs(gaps[1][1] - (RAMP[0] - SPLAY)) < .02 && Math.abs(gaps[1][2] - (RAMP[1] + SPLAY)) < .02, "the ramp's sides start where the kerb stops"); for (const s of [-5, 0, 6, 14, 19]) assert.ok(Math.abs(DECK.from(...nearest(edge, D(s, KERB(s))))[1] - KERB(s)) < .03, `the kerb's line at ${s}`);
});
test("you can walk on to the deck off the footpath, up the ramp and up the steps to the doors, and into the cafe", () => both(() => {
  const mid = (WAYS.path[0] + WAYS.path[1]) / 2; walk("off the footpath", [D(mid, -6.3), D(mid, -4)]); walk("up the ramp off the road", [D(-2.4, -3.6), D(-2.4, -6.3)]); walk("over the grass by the kerb", [D(9.4, -6.3), D(9.4, -5.2)]); walk("along the footpath", [D(-11, -6.3), D(21, -6.3)], .2); walk("along it", [D(1, -4.05), D(11.5, -4.05)]);
  const door = walk("the ramp", [[11.5, -271.1], [12.4, -271], [16.6, -270.1], E.at(.75, -1.6), E.at(1.5, -1.6)]); assert.ok(Math.abs(door - (Y - 1.85)) < .01); walk("the steps", [E.at(2.05, 3), E.at(2.05, -1.6)]); walk("the cafe", [P.at(2.92, 1.5), P.at(2.92, -1.2)]); walk("the drive", [[1.9, -270.6], [4.3, -275], [7.3, -291]], .28);
  // (the tables are nothing to walk into: Ash, 23 December 2026)
  for (const t of TABLES) assert.ok(room(...t) > .6, "a table's solid"); for (const s of [2.05, 9.15]) assert.ok(room(...D(s, -1)) > .7);
  for (const [n, p] of [["the cafe's low wall", P.at(1, -.1)], ["the long window", line(...BAY).at(3, -.12)], ["the cafe's door, shut", P.at(2.95, -2.56)], ["the main doors, shut", E.at(1.77, -2.42)], ["the right wing", line(...WING).at(5, -.4)], ["the deck's side", D(6, -.1)], ["the sleepers", SLEEPERS[2]]]) assert.ok(room(...p) < .05, n);
}));
test("with the inside up (inverloch-inlet-inside.mjs) both doors are ways in, and the bar's not solid behind them", () => both(q => {
  // (each door's in T.pubDoors: here, the number it was in the walls)
  assert.equal(B.T.pubDoors.length, 2); const shut = B.T.pubDoors.map(n => B.walls[n - 1]), solid = B.walls.filter(w => !shut.includes(w)), clear = (...p) => Math.min(...solid.map(r => inside(r, ...p) ? 0 : toLine([...r, r[0]], ...p)));
  for (const [n, way] of [["the cafe's", [[3.79, -1], [3.79, 2]]], ["the main ones", [[13.8, -4], [13.8, -1.4]]], ["the lobby into the bar", [[13.8, -1.4], [11, 1]]], ["down the room", [[11, 1], [9, 16]]]]) along(way.map(p => at(...p)), .05, p => assert.ok(clear(...p) > .34, `${q}: ${n}, ${clear(...p).toFixed(2)} m to a wall`)); }));
test("its card's fronts are its walls, and nobody made up stands in it", () => {
  const f = SHOPS.find(s => s.n === "Inlet Hotel").f, near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .05; for (const w of [WING, BAY, PORCH]) assert.ok(f.some(([x0, z0, x1, z1]) => near([x0, z0], w[1]) && near([x1, z1], w[0])), JSON.stringify(w));
  for (const p of [D(6, -2), [14, -268], [20, -280], P.at(3, -1)]) assert.ok(pub.noPeople(...p)); assert.ok(!pub.noPeople(...D(6, -6.3)), "people can use the footpath");
});
test("plain signs, nothing to fetch or listen to, and the old box to fall back on", () => {
  assert.doesNotMatch(src, /\d{4} \d{3,4}|www\.|\.com|https?:/i); assert.doesNotMatch(src.replace(/^\s*\/\/.*$/gm, ""), /addEventListener|fetch\(|setInterval|innerHTML/); assert.match(read("town3d/inverloch-rods-list.mjs"), /inverloch-the-inlet\.mjs\?v=\d+/); assert.match(app, /anOwnTheInlet = !!rodAsset\?\.PLACES\?\.theInlet/); assert.equal(app.split("if (!globalThis.anOwnTheInlet)").length, 3);
});
