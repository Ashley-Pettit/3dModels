// L.A. Auto Service's painted doors, the lane beside it and Topwater Marine (town3d/inverloch-la-auto.mjs), Rod's photos of 26 December 2026
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as la from "../town3d/inverloch-la-auto.mjs";
import * as estate from "../town3d/inverloch-estate.mjs";
import * as post from "../town3d/inverloch-post-office.mjs";
import { inside, placesKit, toLine } from "../town3d/inverloch-kit.mjs";
import { LANDS } from "./inverloch/land.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json"));
const rings = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length), metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5];
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 3 && toLine(r.line, x, z) < r.half + more);
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse();
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const build = (land, small) => { let parts = []; const walls = [], T = {}, kit = placesKit(THREE, T, { groundAt: land, addParts: p => (parts = p) }, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]]) }, shade: k => () => k, small, art: Object.fromEntries(Object.entries(la.art).map(([n, a]) => ["laAuto." + n, a])) }); la.build(kit.place(311 + 41 * 97, "laAuto"), T); return { T, walls, made: kit.finish(), parts }; };
const HIGH = build(LANDS.High, false), PHONE = build(LANDS.Medium, true);
const off = (x, z) => Math.min(...HIGH.walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z)));

test("it builds on the land of either quality, light enough, with nothing sharing a spot", () => {
  for (const B of [HIGH, PHONE]) { for (const p of B.parts) for (const k of ["positions", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(B.parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  assert.ok(HIGH.made.triangles < 9000, `${HIGH.made.triangles} triangles`); assert.ok(PHONE.made.triangles < HIGH.made.triangles * .9, `${PHONE.made.triangles} on a phone`);
});
test("the marine's sign and sides go on the walls app.html draws", () => {
  const f = app.slice(app.indexOf("function invDixonWorkshop64("), app.indexOf("function invToorakRoad79To81(")); assert.match(f, /origin=\[-1116\.073,-610\.801\], width=7\.916, depth=24\.544/); assert.match(f, /pt=\(u,v,y\)=>\[u\+\.1082\*v,y,\.1079\*u-v\]/); assert.match(f, /\+\.069,eave=floor\+3\.35;/); assert.deepEqual([la.MARINE.wide, la.MARINE.deep, ...la.MARINE.at(0, 0)], [7.916, 24.544, -1116.073, -610.801]); assert.ok(!estate.SIGNS.top, "its sign's on the wall now, not on posts");
});
test("it's on the estate's grid, and the painting is on the workshop's own doors", () => {
  for (const p of [[29.5, 382.4], [57, 361]]) assert.ok(Math.hypot(...la.at(...p).map((q, i) => q - estate.at(...p)[i])) < 1e-9); const [a, b, v] = la.DOORS, [w, , , s] = post.LA; assert.ok(Math.abs(a - w - .98) < .01 && Math.abs(b - w - 8.42) < .01 && Math.abs(s - v - .1) < .01, "inverloch-post-office.mjs has its doors .98 to 8.42 along, .1 back");
  for (const c of estate.cars) { const [u, q] = estate.uv(c.x, c.z); assert.ok(!(u > a - .5 && u < b + .5 && q > v && q < 394), `a car in front of the painting at ${u.toFixed(1)}, ${q.toFixed(1)}`); }
});
test("nothing stands on the street, the lane's clear up to the gate, and the gate shuts it", () => {
  for (const w of HIGH.walls) for (const p of w) assert.ok(!onStreet(...p), p.join()); for (let v = 393; v > 383.4; v -= .2) assert.ok(off(...la.at(41.5 + (393 - v) * .32, v)) > .9, `at ${v.toFixed(1)}`); for (let u = 42.85; u < 47.6; u += .1) assert.ok(off(...la.at(u, 382)) < .1, `a gap at ${u.toFixed(1)}`);
});
test("no phone number or web address on the signs", () => { const words = Object.values(la.art).flatMap(a => [...a[3].toString().matchAll(/"([^"]*)"/g)].map(m => m[1])).filter(s => !s.startsWith("#")); assert.ok(words.includes("TOPWATER MARINE")); for (const s of words) assert.doesNotMatch(s, /\d{4}|www|\.com/, s); });
