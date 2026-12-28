// The top of A'Beckett Street: the fire station, two motels, the exchange, the Warrawee Club, the food vans and Saltwater House
// (town3d/inverloch-abeckett-top.mjs). Run: node --test tools/test-inverloch-abeckett-top.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as A from "../town3d/inverloch-abeckett-top.mjs";
import { insideRing } from "../town3d/inverloch-streets.mjs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import { LANDS } from "./inverloch/land.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), town = JSON.parse(read("town3d/town.json"));
const ring = b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10]), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);
const street = town.roads.find(r => r[4] >= 0 && town.names[r[4]] === "A'Beckett Street")[5].reduce((a, v, i, P) => (i % 2 ? a : [...a, [P[i] / 10, P[i + 1] / 10]]), []);
const off = (q, line) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y))); return Math.hypot(q[0] - a[0] - x * t, q[1] - a[1] - y * t); }));

// just enough of three.js, a page and the model to build it on a slope
class Color { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } }
const g2 = new Proxy({}, { get: (o, k) => k === "measureText" ? t => ({ width: t.length * 4 }) : k === "createLinearGradient" ? () => ({ addColorStop() {} }) : o[k] ?? (() => {}), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document = { createElement: () => ({ getContext: () => g2 }) };
const slope = (x, z) => 60 + x * .09 - z * .02, land = slope, build = (land = slope) => { const T = {}, parts = [], solid = [], posts = []; const out = A.installABeckettTop({ Color }, T, { groundAt: land, addParts: p => parts.push(...p) }, { grid: { polygon: p => solid.push(p), post: (x, z) => posts.push([x, z]), plant: (x, z) => posts.push([x, z]) }, shade: () => () => {} }); return { T, parts, solid, posts, out }; };

test("only the model's own boxes on these lots are left out", () => {
  const own = town.buildings.map(ring).filter(r => A.gone(...mid(r))); assert.equal(own.length, A.OWN.length); assert.ok(own.some((_, i) => town.buildings.filter(b => A.gone(...mid(ring(b))))[i].n === "Warrawee")); assert.ok(!A.gone(-263, -342.2), "not the dentist");
  for (const c of A.clearings) { const R = c.latLon.map(([la, lo]) => [(lo - 145.73) * 87072, -(la + 38.637) * 111008.5]), turn = new Set(R.map((p, i) => { const q = R[(i + 1) % 4], r = R[(i + 2) % 4]; return Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])); })); assert.equal(turn.size, 1); for (const b of town.buildings) assert.ok(!insideRing(R, ...mid(ring(b)))); }
});

test("nothing solid stands on the street, the footpath or another building", () => {
  for (const R of A.SOLID) for (const q of R) { const [x, z] = A.at(...q); assert.ok(off([x, z], street) > 8.8, `${q}: ${off([x, z], street).toFixed(1)} m from the middle of the street`); for (const b of town.buildings.map(ring)) if (!A.gone(...mid(b))) assert.ok(!insideRing(b, x, z), q.join()); }
  for (const q of A.POSTS) assert.ok(off(A.at(...q), street) > 9); const [u, v] = A.uv(...A.at(30, 9)); assert.ok(Math.abs(u - 30) < 1e-9 && Math.abs(v - 9) < 1e-9);
});

test("you can walk into the open bay, along both sides of the pumper, and round to every front", () => {
  const { solid, T } = build(), open = (u, v) => assert.ok(!solid.some(R => insideRing(R, ...A.at(u, v))), `${u}, ${v}`), [d0, d1] = A.STATION.doors[1];
  for (let v = -5; v < 17; v += .5) { open(d0 + .3, v); open(d1 - .3, v); } for (let v = -5; v < 3.6; v += .2) open(19.8, v); for (let v = -5; v < 60; v += .5) open(69.8, v); for (let v = -5; v < 40; v += .5) open(-21.6, v);
  const at = (u, v) => { const [x, z] = A.at(u, v); return T.pads[0].surfaceAt(x, z, land(x, z)); }, floor = at(9, 9); for (let v = -5.2; v < 9; v += .25) for (const u of [3, 9, 14]) { if (u !== 9 && v > 6.5) continue;  // (their doors are down)
    const s = at(u, v + .25) - at(u, v); assert.ok(Math.abs(s) < .16, `a step of ${s.toFixed(2)} m at ${u}, ${v}`); assert.ok(at(u, v) >= land(...A.at(u, v))); } assert.ok(Math.abs(at(3, 6.7) - floor) < .05, "the concrete meets the doors");
});

test("it stays light, and every corner is a number", () => {
  const { parts, out } = build(); assert.ok(out.triangles < 32000, `${out.triangles}`); assert.ok(parts.length <= 18); for (const p of parts) { assert.ok(p.positions.length > 0 && p.positions.length % 9 === 0); assert.ok(p.positions.every(Number.isFinite)); if (p.uvs) assert.equal(p.uvs.length / 2, p.positions.length / 3, "a corner without its place in the picture"); if (p.colors) assert.equal(p.colors.length, p.positions.length); }
});

test("each place has its card, on its own front, and the signs carry no phone number, email or web address", () => {
  const fronts = { "Inverloch Fire Station": [A.STATION.office, A.STATION.bays], "Motel on A'Beckett": [A.MOTEL.main], "Warrawee Club": [A.CLUB.front], "Inverloch Central Motor Inn": [A.INN.main], "Saltwater House": [A.SALT.main] };
  for (const [n, R] of Object.entries(fronts)) { const s = SHOPS.find(q => q.n === n); assert.ok(s, n); const F = Array.isArray(s.f[0]) ? s.f : [s.f]; assert.equal(F.length, R.length); F.forEach((f, i) => { const [u0, u1, v0, v1] = R[i], south = n === "Saltwater House", a = A.uv(f[0], f[1]), b = A.uv(f[2], f[3]), want = south ? [[u0, v1], [u1, v1]] : [[u1, v0], [u0, v0]]; [a, b].forEach((p, k) => assert.ok(Math.hypot(p[0] - want[k][0], p[1] - want[k][1]) < .15, `${n}: ${p}`)); }); }
  for (const w of Object.values(A.WORDS).flat()) assert.doesNotMatch(w, /\d{4}|\.com|\.au|@/); const app = read("app.html"); assert.match(app, /inverloch-abeckett-top\.mjs\?v=\d+/); assert.match(app, /installABeckettTop\(BS\.B\.THREE, T, m, \{ grid: T\.invStatic/);
});

test("the motel goes round the corner at the end of its drive, inside its fence, and you can walk along the verandah to every door", () => {
  const real = LANDS.High, { solid, T } = build(real), M = A.MOTEL, [u0, u1, v0, v1] = M.back, shut = (u, v) => solid.some(R => insideRing(R, ...A.at(u, v))), gap = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
  assert.equal(M.long[3], v0, "the two wings meet"); assert.equal(M.long[0], u0, "and are level down the west side");
  // the fences round the back, as inverloch-warrawee.mjs has them, in the same measure
  const back = [[76.75, 55], [75.2, 73.9], [62, 76.2], [52.5, 78.9]]; assert.ok(read("town3d/inverloch-warrawee.mjs").includes("[75.2, 73.9], [62, 76.2], [52.5, 78.9]"), "the fence has moved: check the wing's still inside it");
  for (const p of [[u0, v1], [u1, v1], [u1, v0]]) for (let i = 0; i < 3; i++) assert.ok(gap(p, back[i], back[i + 1]) > .7, `the corner at ${p} is ${gap(p, back[i], back[i + 1]).toFixed(2)} m from the fence`);
  for (let v = 37; v < 65.3; v += .3) assert.ok(!shut(62, v), `the verandah's blocked at 62, ${v}`); for (let u = 62; u < 72.2; u += .3) assert.ok(!shut(u, 65.3), `the verandah's blocked at ${u}, 65.3`); for (const p of [[57, 70], [66, 70], [72, 73], [74, 66.72], [51.2, 73]]) assert.ok(shut(...p), `you'd walk through ${p}`);
  const at = (u, v) => { const [x, z] = A.at(u, v); return T.pads[0].surfaceAt(x, z, real(x, z)); }; for (let u = 62; u < 72.4; u += .25) assert.ok(Math.abs(at(u + .25, 65.3) - at(u, 65.3)) < .02, `a step in the verandah at ${u}`);
  for (const u of [64, 68, 72]) { let y = at(u, 62.6); for (let v = 62.7; v < 65.3; v += .1) { const h = at(u, v); assert.ok(h - y < .5, `too high a step up to the verandah at ${u}, ${v.toFixed(1)}: ${(h - y).toFixed(2)} m`); y = h; } }  // (it's a step up from the drive at the east end, as the land falls away)
});

test("New to check stands in the drive, looking at the motel's back wing", () => { const app = read("app.html"), m = app.slice(app.indexOf("const INV_NEW = [")).match(/\["The motel's back wing".*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/); assert.ok(m); const [x, z, yaw] = m.slice(1).map(Number), [u, v] = A.uv(x, z), t = A.at(66, 66); assert.ok(u > 63 && u < 72.5 && v > 40 && v < 62); assert.ok(Math.abs(yaw - Math.atan2(x - t[0], z - t[1])) < .1); });
