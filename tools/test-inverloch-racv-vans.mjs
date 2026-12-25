// The caravan sites on the RACV resort's loop road (town3d/inverloch-racv-vans.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as park from "../town3d/inverloch-racv-vans.mjs";
import * as racv from "../town3d/inverloch-racv.mjs";
import { westKit, inside, rect, toLine } from "../town3d/west-kit.mjs";
import { fights } from "./flicker/planes.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]);
// (the road goes on west past the town's own map: wider/town.json has the rest of it)
const further = JSON.parse(text("town3d/wider/town.json")).join.map(([x, z, p]) => { const r = town.roads.find(r => [0, r[5].length - 2].some(i => Math.abs(r[5][i] - x) < 2 && Math.abs(r[5][i + 1] - z) < 2)); return r && { kind: r[0], half: r[3] / 20, line: pts([x, z, ...p]) }; }).filter(Boolean);
const ways = [...town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: pts(r[5]) })), ...further].filter(w => w.line.some(([x, z]) => x > -4060 && x < -3680 && z > 1020 && z < 1220)), cars = ways.filter(w => w.kind <= 4), walks = ways.filter(w => w.kind > 4);
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);
const along = r => r.flatMap((p, i) => { const q = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])); return Array.from({ length: n }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
const box = (list, long, wide) => list.map(([x, z, a]) => rect(x, z, a * Math.PI / 180, long, wide)), VANS = box(park.VANS, 6.6, 2.3), CARS = park.cars.map(c => rect(c.x, c.z, Math.atan2(Math.cos(c.heading), Math.sin(c.heading)), 4.4, 1.8));
const BUILT = [...park.BLOCKS, park.KITCHEN, park.STORE, ...park.HUTS], meet = (a, b) => along(a).some(p => inside(b, ...p)) || along(b).some(p => inside(a, ...p));

test("32 sites, 12 with an ensuite, as the resort says", () => { assert.equal(park.PADS.filter(p => p[3] > 5).length, 32); assert.equal(park.HUTS.length * 2, 12); assert.equal(park.VANS.length, 21); });
test("no van, car or building is on the road or a path, or in another", () => { const all = [...VANS, ...CARS, ...BUILT];
  all.forEach((r, i) => { for (const p of [...along(r), mid(r)]) { for (const w of cars) assert.ok(toLine(w.line, ...p) > w.half, `${mid(r)} is on the road`); for (const w of walks) assert.ok(toLine(w.line, ...p) > w.half, `${mid(r)} is on a path`); } all.forEach((q, j) => { if (j > i) assert.ok(!meet(r, q), `${mid(r)} and ${mid(q)}`); }); }); });
test("every van is on its slab, and the slabs and cars are on the gravel", () => { for (const r of VANS) assert.ok(park.SLABS.some(s => inside(s, ...mid(r))), `${mid(r)}`); for (const r of [...VANS, ...CARS, ...box(park.PADS.filter(p => p[3] > 5), 2, 1)]) assert.ok(park.GRAVEL.some(g => inside(g, ...mid(r))), `${mid(r)}`); });
test("the gravel runs under the road's edge, never out across it, and no piece of it crosses itself", () => { let near = 0; for (const g of park.GRAVEL) { assert.ok(Math.abs(area(g)) > 20); for (const p of along(g)) { const d = Math.min(...cars.filter(w => w.half > 1.5).map(w => toLine(w.line, ...p) - w.half)); assert.ok(d > -.95, `out on the road at ${p}`); if (d < 0) near++; }
    for (let i = 0; i < g.length; i++) for (let j = i + 2; j < g.length; j++) { if (!i && j === g.length - 1) continue; const [a, b, c, d] = [g[i], g[i + 1], g[j], g[(j + 1) % g.length]], s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); assert.ok(!(s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b)), `crosses itself by ${a}`); } } assert.ok(near > 200, `${near}`); });
test("trees keep off the road, the paths, the slabs and the buildings, and off each other", () => { park.TREES.forEach(([x, z], i) => { for (const w of ways) assert.ok(toLine(w.line, x, z) > w.half + .3, `${x}, ${z} is on a way`); assert.ok(![...VANS, ...CARS, ...BUILT, ...park.SLABS.slice(0, park.PADS.length)].some(r => inside(r, x, z)), `${x}, ${z}`); for (let j = 0; j < i; j++) assert.ok(Math.hypot(park.TREES[j][0] - x, park.TREES[j][1] - z) > 2.5); }); });
test("the made-up cabins are gone, each found in the town's list, and none is left with its deck on the loop road", () => {
  const raw = Buffer.from(town.cabins, "base64"), n = raw.length / 10, pins = racv.pins.map(p => [(p.lon - 145.73) * 87072, -(p.lat + 38.637) * 111008.5]), cabins = Array.from({ length: n }, (_, i) => [raw.readInt16LE(i * 10) / 4, raw.readInt16LE(i * 10 + 2) / 4]); let gone = 0;
  for (const [x, z] of cabins) { if (x < -4010 || x > -3490 || z < 1040 || z > 1340) continue; const cut = pins.some(p => Math.hypot(p[0] - x, p[1] - z) < .3); if (cut) gone++; else for (const w of cars) assert.ok(toLine(w.line, x, z) > w.half + 6, `a cabin's left at ${x}, ${z}`); } assert.ok(gone >= 10, `${gone}`); });
test("the path goes round the kitchen and the playground, where the map had it through them", () => { for (const w of walks) for (const p of w.line.flatMap((a, i) => i ? along([w.line[i - 1], a]) : [])) for (const r of [park.KITCHEN, park.PLAY, ...BUILT]) assert.ok(!inside(r, ...p), `${p}`); });
test("it says what's a guess, and has no logos, plates or cameras in it", () => { const src = text("town3d/inverloch-racv-vans.mjs"); assert.match(src, /Estimated: every height/); assert.doesNotMatch(src, /logo|number ?plate|camera|cctv|alarm/i); });
test("the page loads this version of it everywhere", () => { const v = f => [...text(f).matchAll(/inverloch-racv-vans\.mjs\?v=(\d+)/g)].map(m => m[1]); assert.deepEqual([...v("town3d/inverloch-racv.mjs"), ...v("town3d/inverloch-tennis.mjs")], ["1", "1"]);
  const c = f => [...text(f).matchAll(/inverloch-caravan-park\.mjs\?v=(\d+)/g)].map(m => m[1]); assert.deepEqual(new Set([...c("app.html"), ...c("town3d/inverloch-racv-vans.mjs")]).size, 1, "one copy of the caravan park's file"); });

// (three.js's own ear clipping isn't here: every ring these cut is convex, so a fan does)
class V2 { constructor(x, y) { this.x = x; this.y = y; } } const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, G = (1 + Math.sqrt(5)) / 2;
const V = [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]].map(p => p.map(v => v / Math.hypot(1, G))), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
const THREE = { Color: class { setHex(h) { this.r = lin(h >> 16 & 255); this.g = lin(h >> 8 & 255); this.b = lin(h & 255); return this; } }, Vector2: V2, ShapeUtils: { triangulateShape: v => v.slice(2).map((_, i) => [0, i + 1, i + 2]) }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(F.flatMap(f => f.flatMap(i => V[i]))) } } }; } } };
test("no two surfaces share a spot, and it's cheap to draw", () => { let parts = [], tris; for (const small of [false, true]) { tris = park.installSites(THREE, { groundAt: (x, z) => 25 - (x + 3860) * .035 + (z - 1090) * .02, addParts: p => { parts = p; }, roadSurfaceAt: () => null }, { small }).triangles; assert.ok(tris < (small ? 26000 : 31000), `${tris} triangles`); }
  assert.deepEqual(fights(parts, { least: .01 }).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); void westKit; });
