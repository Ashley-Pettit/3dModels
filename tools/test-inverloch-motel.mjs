// The Inverloch Motel (town3d/inverloch-motel.mjs), Rod's photos of 26 December 2026
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as motel from "../town3d/inverloch-motel.mjs";
import { inside, placesKit, toLine } from "../town3d/inverloch-kit.mjs";
import { LANDS } from "./inverloch/land.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json")), { E, W } = motel;
const rings = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length), metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5];
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 3 && toLine(r.line, x, z) < r.half + more);
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse();
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const build = (land, small) => { let parts = []; const walls = [], T = {}, kit = placesKit(THREE, T, { groundAt: land, addParts: p => (parts = p) }, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]]) }, shade: k => () => k, small, art: Object.fromEntries(Object.entries(motel.art).map(([n, a]) => ["motel." + n, a])) }); motel.build(kit.place(311 + 31 * 97, "motel"), T); return { walls, made: kit.finish(), parts }; };
const HIGH = build(LANDS.High, false), PHONE = build(LANDS.Medium, true);

test("it builds on the land of either quality, light enough, with nothing sharing a spot", () => {
  for (const B of [HIGH, PHONE]) { for (const p of B.parts) for (const k of ["positions", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(B.parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  assert.ok(HIGH.made.triangles < 11000, `${HIGH.made.triangles} triangles`); assert.ok(PHONE.made.triangles < HIGH.made.triangles * .75, `${PHONE.made.triangles} on a phone`);
});
test("one storey, where the photos have it: no higher than a palm's crown, its eave a door and a half up", () => {
  const top = Math.max(...HIGH.parts.filter(p => p.map === undefined && !p.onGround).flatMap(p => { const o = []; for (let i = 0; i < p.positions.length; i += 3) if (inside([W(-30, -4), E(28, -4), E(28, -13), W(-30, -13)], p.positions[i], p.positions[i + 2])) o.push(p.positions[i + 1]); return o; })), g = LANDS.High(...E(15, 0)); assert.ok(top - g < 4.2 && top - g > 3, `${(top - g).toFixed(2)} m`);
});
test("the model's two-storey block goes, and only that; no other building's middle is in a clearing", () => {
  assert.deepEqual(rings.map((r, i) => motel.gone(...mid(r)) ? i : -1).filter(i => i >= 0), [201]); for (const { latLon } of motel.clearings) { const r = latLon.map(metres); rings.forEach((q, i) => assert.ok(!inside(r, ...mid(q)), `building ${i}`)); }
  assert.match(app, /if \(!rodAsset\?\.PLACES\?\.motel\) invMotelFrontage/);
});
test("nothing stands on a street, and you can walk the path and drive in", () => {
  for (const w of HIGH.walls) for (const p of w) assert.ok(!onStreet(...p), p.join()); for (const p of [...motel.BED, ...motel.FRAME, ...motel.MARKET]) assert.ok(!onStreet(...p, 1), p.join());
  const off = (x, z) => Math.min(...HIGH.walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z))); for (const [L, room] of [[motel.PATHS.front, .7], [motel.PATHS.roses, .6], [motel.PATHS.crossing, .7], [motel.DRIVE.slice(0, 5), 1.7]]) for (let i = 0; i + 1 < L.length; i++) for (let t = 0; t <= 1; t += .1) { const p = [0, 1].map(k => L[i][k] + (L[i + 1][k] - L[i][k]) * t); assert.ok(off(...p) > room, `${off(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); }
});
test("the pickets keep you out of the garden all the way along", () => {
  for (let a = .5; a < 41; a += .5) assert.ok(HIGH.walls.some(r => inside(r, ...E(a, -.03))), `E ${a}`); for (let a = -26; a < -.5; a += .5) assert.ok(HIGH.walls.some(r => inside(r, ...W(a, -.03))), `W ${a}`);
});
test("no phone number on the signs", () => { const words = Object.values(motel.art).flatMap(a => [...a[3].toString().matchAll(/"([^"]*)"/g)].map(m => m[1])).filter(s => !s.startsWith("#")); assert.ok(words.includes("MOTEL")); for (const s of words) assert.doesNotMatch(s, /\d{4}/, s); });
