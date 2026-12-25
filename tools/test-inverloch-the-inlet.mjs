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

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/inverloch-the-inlet.mjs"), { D, DECK, DEEP, FLOOR, WAYS, PORCH, BAY, ENTRY, WING, SLEEPERS, TABLES, Y, deckBase, KERB, RAMP, SPLAY, PATH } = pub;
// height.png's land, as high as the model draws it, evenly between its spots
const land = (() => { const b = readFileSync(new URL("../town3d/height.png", import.meta.url)), Z = []; let p = 8, W = 0, H = 0, n3 = 3; while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString("latin1", p + 4, p + 8); if (t === "IHDR") { W = b.readUInt32BE(p + 8); H = b.readUInt32BE(p + 12); n3 = b[p + 17] === 6 ? 4 : 3; } if (t === "IDAT") Z.push(b.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const raw = inflateSync(Buffer.concat(Z)), row = W * n3, px = Buffer.alloc(row * H), paeth = (a, c, d) => { const q = a + c - d, x = Math.abs(q - a), y = Math.abs(q - c), z = Math.abs(q - d); return x <= y && x <= z ? a : y <= z ? c : d; };
  for (let y = 0; y < H; y++) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], a = x >= n3 ? px[y * row + x - n3] : 0, c = y ? px[(y - 1) * row + x] : 0, d = y && x >= n3 ? px[(y - 1) * row + x - n3] : 0; px[y * row + x] = v + (f === 1 ? a : f === 2 ? c : f === 3 ? (a + c) >> 1 : f === 4 ? paeth(a, c, d) : 0); } }
  const at = (i, j) => { const k = j * row + i * n3; return ((px[k] * 256 + px[k + 1]) / 500 - 20) * 1.5; }; return (x, z) => { const u = (x + 4005.31) / 8010.62 * W - .5, v = (z + 3441.265) / 6882.53 * H - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - c) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * c; }; })();
// (enough of three.js: colours, points, a lump, and cutting an outline into triangles)
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse(); for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };
const build = small => { let parts = []; const walls = [], T = {}, m = { groundAt: land, addParts: p => (parts = p) }, kit = placesKit(THREE, T, m, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]]) }, shade: () => () => {}, small, art: Object.fromEntries(Object.entries(pub.art).map(([n, a]) => ["pub." + n, a])) }); pub.build(kit.place(1, "pub"), T, m); return { r: kit.finish(), parts, walls, T }; }, B = build(false);
// (what's underfoot: the bays' asphalt lies 16 cm over the land, the concrete 3.5)
const BAYS = LOTS.find(l => l.name === "Inlet bays"), feet = (x, z) => (B.T.pads || []).reduce((g, p) => p.surfaceAt(x, z, g), land(x, z) + (inside(BAYS.ring.map(p => p.slice(0, 2)), x, z) ? .16 : .035)), room = (x, z) => Math.min(...B.walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z)));
// walked along: never nearer a wall than this, and never a step up or down of more than 28 cm
const walk = (name, pts, wide = .3) => { let was = null; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05); for (let k = 0; k <= n; k++) { const p = [0, 1].map(j => a[j] + (b[j] - a[j]) * k / n), y = feet(...p), d = room(...p); assert.ok(d > wide, `${name}: ${d.toFixed(2)} m to a wall at ${p.map(v => v.toFixed(1))}`); if (was != null) assert.ok(Math.abs(y - was) < .28, `${name}: a step of ${(y - was).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); was = y; } } return was; };
const nearest = (ring, p) => ring.map((a, i) => { const b = ring[(i + 1) % ring.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return [a[0] + d[0] * t, a[1] + d[1] * t]; }).reduce((g, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(g[0] - p[0], g[1] - p[1]) ? q : g);
const E = line(...ENTRY), P = line(...PORCH);

test("it builds whole and light, with no two surfaces in the same spot", () => { for (const p of B.parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.ok(B.r.triangles < 11000, `${B.r.triangles} triangles`); assert.ok(build(true).r.triangles < B.r.triangles); assert.deepEqual(fights(B.parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); });
test("the land in front of it is level, as it is in the street, and the drive goes up evenly behind", () => {
  // (Street View of October 2025: the porch's foot half a metre over the road, and the forecourt between them)
  for (const [x, z] of [P.at(1, .3), P.at(5, .3), [13, -268.5], [16, -266.5], [19, -265]]) assert.ok(land(x, z) > 9.45 && land(x, z) < 10.05, `${land(x, z).toFixed(2)} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  let was = land(4.3, -273); for (let z = -274; z > -292; z--) { const y = land(4.3 + (-273 - z) * .16, z), up = y - was; assert.ok(up > .02 && up < .22, `the drive goes up ${up.toFixed(2)} m in one at ${z}`); was = y; }
});
test("the deck stands in the parking bays, inside the kerb, its floor over the asphalt and its front clear of the traffic", () => {
  const lot = BAYS, edge = lot.ring.map(([x, z]) => [x, z]); for (let s = 0; s <= DECK.L; s += .5) { for (const o of [-DEEP + .05, -3, -1.6]) { const p = D(s, o); assert.ok(inside(edge, ...p), `off the bays at ${s}, ${o}`); assert.ok(deckBase(s) + FLOOR > land(...p) + .16 + .04, `the asphalt comes up through it at ${s}, ${o}`); } assert.ok(!inside(edge, ...D(s, -DEEP - .2)), "the kerb's behind it"); }
  // nobody's parked in it, and the road's middle line is more than a lane away
  for (const r of lot.rows) for (const q of [...r.a, ...r.b]) assert.ok(DECK.from(...q)[0] < -1 || DECK.from(...q)[0] > DECK.L + 1); const t = JSON.parse(read("town3d/town.json")), road = t.roads.map((r, i) => [t.names[r[4]], Array.from({ length: r[5].length / 2 }, (_, k) => [r[5][k * 2] / 10, r[5][k * 2 + 1] / 10])]).filter(r => r[0] === "The Esplanade").map(r => r[1]); assert.ok(road.length); for (const s of [0, 6, 12.19]) assert.ok(Math.min(...road.map(r => toLine(r, ...D(s, 0)))) > 3.6, `${s}`);
  // the kerb is down across the drive and at the ramp off the road, and nowhere else along the front; nothing of the bays' own is laid behind it where it stops
  const n = lot.ring.length, gaps = lot.ring.flatMap((p, i) => p[3] ? [[p[3], ...[p, lot.ring[(i + 1) % n]].map(q => DECK.from(...q)[0])]] : []).filter(g => g[1] > -30 && g[1] < 40); assert.deepEqual(gaps.map(g => g.map(Math.round)), [[3, -12, -6], [3, -4, -1]]);
  assert.ok(Math.abs(gaps[1][1] - (RAMP[0] - SPLAY)) < .02 && Math.abs(gaps[1][2] - (RAMP[1] + SPLAY)) < .02, "the ramp's sides start where the kerb stops"); for (const s of [-5, 0, 6, 14, 19]) assert.ok(Math.abs(DECK.from(...nearest(edge, D(s, KERB(s))))[1] - KERB(s)) < .03, `the kerb's line at ${s}`);
});
test("you can walk on to the deck off the footpath or at its end, up the ramp and up the steps to the doors, and into the cafe", () => {
  const mid = (WAYS.path[0] + WAYS.path[1]) / 2, end = (WAYS.end[0] - 3.62) / 2; walk("off the footpath", [D(mid, -6.3), D(mid, -4)]); walk("up the ramp off the road", [D(-2.4, -3.6), D(-2.4, -6.3)]); walk("over the grass by the kerb", [D(9.4, -6.3), D(9.4, -5.2)]); walk("along the footpath", [D(-11, -6.3), D(21, -6.3)], .2); walk("at the end", [D(-1.5, end), D(4, end)]); walk("along it", [D(1, -4.05), D(11.5, -4.05)]);
  const door = walk("the ramp", [[11.5, -271.1], [12.4, -271], [16.6, -270.1], E.at(.75, -1.6), E.at(1.5, -1.6)]); assert.ok(Math.abs(door - (Y - 1.85)) < .01); walk("the steps", [E.at(2.05, 3), E.at(2.05, -1.6)]); walk("the cafe", [P.at(2.92, 1.5), P.at(2.92, -1.2)]); walk("the drive", [[1.9, -270.6], [4.3, -275], [7.3, -291]], .28);
  // (the tables are nothing to walk into: Ash, 23 December 2026)
  for (const t of TABLES) assert.ok(room(...t) > .6, "a table's solid"); for (const s of [2.05, 9.15]) assert.ok(room(...D(s, -1)) > .7);
  for (const [n, p] of [["the cafe's low wall", P.at(1, -.1)], ["the long window", line(...BAY).at(3, -.3)], ["the right wing", line(...WING).at(5, -.4)], ["the deck's side", D(6, -.1)], ["the sleepers", SLEEPERS[2]]]) assert.ok(room(...p) < .05, n);
});
test("its card's fronts are its walls, and nobody made up stands in it", () => {
  const f = SHOPS.find(s => s.n === "Inlet Hotel").f, near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .05; for (const w of [WING, BAY, PORCH]) assert.ok(f.some(([x0, z0, x1, z1]) => near([x0, z0], w[1]) && near([x1, z1], w[0])), JSON.stringify(w));
  for (const p of [D(6, -2), [14, -268], [20, -280], P.at(3, -1)]) assert.ok(pub.noPeople(...p)); assert.ok(!pub.noPeople(...D(6, -6.3)), "people can use the footpath");
});
test("plain signs, nothing to fetch or listen to, and the old box to fall back on", () => {
  assert.doesNotMatch(src, /\d{4} \d{3,4}|www\.|\.com|https?:/i); assert.doesNotMatch(src.replace(/^\s*\/\/.*$/gm, ""), /addEventListener|fetch\(|setInterval|innerHTML/); assert.match(read("town3d/inverloch-rods-list.mjs"), /inverloch-the-inlet\.mjs\?v=\d+/); assert.match(app, /anOwnTheInlet = !!rodAsset\?\.PLACES\?\.theInlet/); assert.equal(app.split("if (!globalThis.anOwnTheInlet)").length, 3);
});
