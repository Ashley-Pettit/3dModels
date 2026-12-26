// 18 Reilly Street, Inverloch Healthcare, and either side of it (town3d/inverloch-reilly.mjs), Rod's photos of 26 December 2026
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as reilly from "../town3d/inverloch-reilly.mjs";
import { inside, placesKit, toLine } from "../town3d/inverloch-kit.mjs";
import { LANDS } from "./inverloch/land.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json")), { P } = reilly;
const rings = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length), metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5];
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 3 && toLine(r.line, x, z) < r.half + more);
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse();
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const build = (land, small) => { let parts = []; const walls = [], T = {}, kit = placesKit(THREE, T, { groundAt: land, addParts: p => (parts = p) }, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]]) }, shade: k => () => k, small, art: Object.fromEntries(Object.entries(reilly.art).map(([n, a]) => ["reilly." + n, a])) }); reilly.build(kit.place(311 + 35 * 97, "reilly"), T); return { T, walls, made: kit.finish(), parts }; };
const HIGH = build(LANDS.High, false), PHONE = build(LANDS.Medium, true);

const off = (x, z) => Math.min(...HIGH.walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z)));
const way = (L, room) => { for (let i = 0; i + 1 < L.length; i++) for (let t = 0; t <= 1; t += .05) { const q = [0, 1].map(k => L[i][k] + (L[i + 1][k] - L[i][k]) * t), d = off(...P(...q)); assert.ok(d > room, `${d.toFixed(2)} m at ${q.map(v => v.toFixed(1))}`); } };

test("it builds on the land of either quality, light enough, with nothing sharing a spot", () => {
  for (const B of [HIGH, PHONE]) { for (const p of B.parts) for (const k of ["positions", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(B.parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  assert.ok(HIGH.made.triangles < 9000, `${HIGH.made.triangles} triangles`); assert.ok(PHONE.made.triangles < HIGH.made.triangles * .8, `${PHONE.made.triangles} on a phone`);
});
test("the four boxes these stand in for go, and no others; no building's middle is in a clearing", () => {
  assert.deepEqual(rings.map((r, i) => reilly.gone(...mid(r)) ? i : -1).filter(i => i >= 0), [252, 253, 257, 259]); for (const { latLon } of reilly.clearings) { const r = latLon.map(metres); rings.forEach((q, i) => assert.ok(!inside(r, ...mid(q)), `building ${i}`)); }
});
test("nothing stands on the street, and the footpath's clear past the seat", () => {
  for (const w of HIGH.walls) for (const p of w) assert.ok(!onStreet(...p), p.join()); way([[-39, 8.4], [41, 8.4]], .6);
});
test("up the path and the ramp to the healthcare's door, up its drive, in at the rusty gate, and up the units' drive", () => {
  way([[-1.98, 9], [-1.98, 10.9], [-3.17, 11]], .3); way([[-3.17, 11], [-3.17, 19.9]], .4); way([[-5.6, 9], [-5.6, 38]], 1.2); way([[23, 9], [22.9, 13], [18, 20], [18, 36]], 1.1); way([[28.4, 9], [28.4, 42]], 1.4);
});
test("the ramp goes up evenly to the porch's floor, on either land", () => {
  for (const land of Object.values(LANDS)) { const B = build(land, false); const y = b => { const [x, z] = P(-3.17, b); return B.T.pads.reduce((g, p) => Math.max(g, p.surfaceAt(x, z, land(x, z))), -1e9); }; let was = y(11.2); for (let b = 11.3; b < 20; b += .1) { const n = y(b); assert.ok(n - was < .09 && n - was > -.05, `${(n - was).toFixed(2)} m at ${b.toFixed(1)}`); was = n; } }
});
test("no phone number on the signs", () => { const words = Object.values(reilly.art).flatMap(a => [...a[3].toString().matchAll(/"([^"]*)"/g)].map(m => m[1])).filter(s => !s.startsWith("#")); assert.ok(words.includes("HEALTHCARE")); for (const s of words) assert.doesNotMatch(s, /\d{4}|www/, s); });
