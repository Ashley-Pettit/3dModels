// Dirty Three Wines, 64 Cashin Street (town3d/inverloch-dirty-three.mjs), on the town's own land:
//   node --test tools/test-inverloch-dirty-three.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as dirtyThree from "../town3d/inverloch-dirty-three.mjs";
import * as estate from "../town3d/inverloch-estate.mjs";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { inside, placesKit, toLine } from "../town3d/inverloch-kit.mjs";
import { LANDS } from "./inverloch/land.mjs";
import { fights } from "./flicker/planes.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), app = text("app.html"), SRC = text("town3d/inverloch-dirty-three.mjs");
const pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]), ways = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: pts(r[5]) })), street = (x, z) => Math.max(...ways.filter(w => w.kind <= 3).map(w => w.half - toLine(w.line, x, z)));
const along = (r, step = .4) => r.flatMap((p, i) => { const q = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step); return Array.from({ length: n }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
// (enough of three.js: colours, points, a lump, and cutting an outline into triangles)
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse();
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };
const build = (P, small, land) => { let parts = []; const walls = [], T = {}, m = { groundAt: land, addParts: p => (parts = p) }, kit = placesKit(THREE, T, m, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z - q], [x + q, z - q], [x + q, z + q], [x - q, z + q]]) }, shade: () => () => {}, small, art: Object.fromEntries(Object.entries(P).flatMap(([n, p]) => Object.entries(p.art).map(([k, a]) => [n + "." + k, a]))) }); Object.entries(P).forEach(([n, p], i) => p.build(kit.place(1 + i, n), T, m)); return { r: kit.finish(), parts, walls, T }; };
const BOTH = Object.entries(LANDS).map(([q, land]) => ({ q, land, ...build({ dirtyThree }, q !== "High", land) })), room = (walls, p) => Math.min(...walls.map(r => inside(r, ...p) ? 0 : toLine([...r, r[0]], ...p)));

const { P, YARD, DRIVE, SHED, SOUTH, NORTH } = dirtyThree;

test("it builds whole and light on both lands, with no two surfaces in the same spot", () => { for (const { q, r, parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${q}: ${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(({ r }) => r.triangles); assert.ok(Math.max(a, b) <= 8000, `${a}, ${b}`); assert.ok(Math.min(a, b) < Math.max(a, b) * .8, `${a}, ${b}`); });
test("nothing stands in the street", () => { for (const { q, walls } of BOTH) for (const r of walls) for (const p of along(r)) assert.ok(street(...p) < 0, `${q}: something's ${street(...p).toFixed(2)} m on to a street at ${p.map(v => v.toFixed(1))}`); });
test("in at the gates, along to the door, down the terrace, and through to the back", () => { const ways = { "in and through": [[4.5, -.4], [12, -.3], [42.3, -.4], [42.1, -4]], "to the door": [[12, -.3], [14.6, -2.6], [16, -4.4]], "down the terrace": [[16, -4.4], [16.4, -3.3], [20.5, -3.35], [39, -3.35]], "past the front": [[12, -.3], [11.4, -6], [11.4, -11]] };
  for (const { q, walls } of BOTH) { for (const [n, l] of Object.entries(ways)) for (const p of along([...l, ...[...l].reverse().slice(1, -1)])) { const w = room(walls, P(...p)); assert.ok(w > .3, `${q}, ${n}: ${w.toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); }
    for (const p of [[20, -8], [39, -6], [6.9, -8], [30, SOUTH], [30, NORTH]]) assert.equal(room(walls, P(...p)), 0, `${q}: you could walk through ${p}`); } });
test("the estate leaves the ground to this, and none of it twice", () => { const plan = estate.groundPlan(), v = (s, f) => s.match(new RegExp(`${f}\\.mjs\\?v=(\\d+)`))[1]; for (const [a0, a1, b0, b1] of [YARD, DRIVE]) for (let a = a0 + .3; a < a1; a += .5) for (let b = b0 + .25; b < b1; b += .5) assert.equal(estate.kindAt(plan, a, 250 - b), 0, `${a}, ${b}`);
  assert.equal(estate.kindAt(plan, 48, 256), 4); assert.equal(estate.kindAt(plan, 5, 256), 1); assert.ok(!estate.SIGNS.dirty); assert.equal(v(app, "inverloch-estate"), v(text("town3d/inverloch-bear-street.mjs"), "inverloch-estate")); assert.equal(v(SRC, "inverloch-kit"), v(text("town3d/inverloch-rods-list.mjs"), "inverloch-kit"));
  assert.match(app, /!rodAsset\?\.PLACES\?\.dirtyThree\) invCashinCellar64/); assert.ok(list.PLACES.dirtyThree); const [a0, a1, b0, b1] = SHED, d = town.buildings.filter(({ p }) => { const q = pts(p), m = [0, 1].map(k => q.reduce((s, r) => s + r[k] / q.length, 0)); return dirtyThree.clearings.some(({ latLon }) => inside(latLon.map(([la, lo]) => [(lo - 145.73) * 87072, -(la + 38.637) * 111008.5]), ...m)); }); assert.equal(d.length, 0); assert.ok(a0 < a1 && b0 < b1); });
test("no phone number or web address on the signs", () => { const words = Object.values(dirtyThree.art).flatMap(a => [...a[3].toString().matchAll(/"([^"]*)"/g)].map(m => m[1])).filter(s => !s.startsWith("#")); assert.ok(words.includes("WINERY + CELLAR DOOR")); for (const s of words) assert.doesNotMatch(s, /\d{4}|www|\.com/, s); });
