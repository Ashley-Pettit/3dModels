// The roundabout on Ullathornes Road and Headland Way in Inverloch (town3d/inverloch-ullathornes.mjs, and the streets and trees tools/inverloch/ullathornes.py puts in town.json):
// node --test tools/test-inverloch-ullathornes.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, along, LANDS } from "./inverloch/places-stub.mjs";
import * as U from "../town3d/inverloch-ullathornes.mjs?v=1";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { plan } from "./inverloch/road-lines.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), xz = r => r.map(([x, z]) => [x, z]), loop = r => [...r, r[0]];
const lend = ["ripple", "gladeBush", "surfside"], BOTH = [false, true].map(small => ({ small, ...place(["ullathornes"], { small, lend }) }));
const roads = town.roads.map(r => ({ kind: r[0], flags: r[2], half: r[3] / 20, name: town.names[r[4]], line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), near = roads.filter(r => r.kind <= 5 && r.line.some(([x, z]) => Math.hypot(x + 1900, z + 575) < 75));
const rows = (k, n) => { const b = Buffer.from(town[k], "base64"); return Array.from({ length: b.length / 2 / n }, (_, i) => Array.from({ length: n }, (_, j) => b.readInt16LE((i * n + j) * 2))); };
const kerbs = JSON.parse(text("town3d/inverloch-kerbs-plan.json")).runs.map(r => { let x = 0, z = 0; return Array.from({ length: r.p.length / 2 }, (_, i) => [(x += r.p[i * 2]) / 100, (z += r.p[i * 2 + 1]) / 100]); }).filter(k => k.some(([x, z]) => Math.hypot(x - U.MID[0], z - U.MID[1]) < 40));
const onStreet = (x, z, more = 0) => near.some(r => toLine(r.line, x, z) < r.half + more);
// (the model lays each lane into a roundabout 4.5 m wide at most, and opens it out to its street's width at the far end: tools/inverloch/asphalt.py)
const onLane = (x, z, more = 0) => near.some(r => toLine(r.line, x, z) < (r.flags === 4 ? Math.min(r.half, 2.25) : r.half) + more);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["ullathornes"], { land: LANDS.Medium, lend })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 19000, `${a} triangles`); assert.ok(b < a * .7, `${b} on a phone, ${a} on a computer`);
});

test("it's in the set that's only drawn when you look that way, with every picture it uses", () => {
  assert.deepEqual(Object.keys(list.OUT), ["ullathornes"]); for (const n of list.OUT.ullathornes) { const [p, k] = n.split("."); assert.ok(list.PLACES[p].art[k], n); }
  const used = [...text("town3d/inverloch-ullathornes.mjs").matchAll(/"((?:ripple|gladeBush|surfside)\.\w+)"/g)].map(m => m[1]); for (const n of used) assert.ok(list.OUT.ullathornes.includes(n), n);
});

test("the model's cars go round the islands, one lane each side", () => {
  const lanes = near.filter(r => r.flags === 4), ring = near.find(r => r.flags & 2); assert.equal(lanes.filter(r => ["Ullathornes Road", "Headland Way"].includes(r.name)).length, 6);
  for (const r of [...lanes, ring]) for (const q of U.ISLANDS) for (const p of along(loop(xz(q.ring)), .2)) assert.ok(toLine(r.line, ...p) > 1.6, `${r.name}'s cars keep to ${toLine(r.line, ...p).toFixed(2)} m from ${q.name} at ${say(p)}`);
  assert.ok(Math.min(...ring.line.map(([x, z]) => Math.hypot(x - U.MID[0], z - U.MID[1]))) > U.RIM + 2.4, "clear of the bricks"); for (const [x, z] of ring.line) assert.ok(Math.abs(Math.hypot(x - U.MID[0], z - U.MID[1]) - 7.1) < .1);
});

test("the islands sit in the asphalt between the lanes, clear of one another, with room to cross between them", () => {
  for (const q of U.ISLANDS) for (const p of xz(q.ring)) assert.ok(near.some(r => toLine(r.line, ...p) < r.half + .02) || U.GAPS.some(([, R]) => inside(R, ...p)), `${q.name} is off the road at ${say(p)}`);
  for (const [i, a] of U.ISLANDS.entries()) for (const b of U.ISLANDS.slice(i + 1)) for (const p of along(loop(xz(a.ring)), .1)) assert.ok(toLine(loop(xz(b.ring)), ...p) > 1.4 && !inside(xz(b.ring), ...p), `${a.name} and ${b.name}`);
  const way = roads.find(r => r.kind === 7 && r.line.some(([x, z]) => Math.hypot(x + 1875.1, z + 555.2) < .1)); for (const p of along(way.line, .1)) for (const q of U.ISLANDS) assert.ok(!inside(xz(q.ring), ...p), `the way over the road goes through ${q.name}`);
});

test("only what stands up stops you: the garden, the signs, the bollards and the lights", () => {
  for (const { room } of BOTH) { for (const p of [[-1874, -565.2], [-1874.2, -575.6], [-1868, -570.4], [-1880.4, -570.4], [-1875.1, -555.2], [-1891.2, -572.6], [-1863, -595.6], [-1850, -595.8], [-1866.2, -553.6]]) assert.ok(room(...p) > .5, `${room(...p).toFixed(2)} m at ${say(p)}`);
    for (const p of [U.MID, ...U.SIGNS, ...U.LIGHTS, ...U.BOLLARDS, U.LONE, U.GUIDE, ...U.OAKS]) assert.ok(room(p[0], p[1]) < .02, `nothing at ${say([p[0], p[1]])}`); }
  // (you walk up onto the islands and the bricks)
  const { floor, land } = BOTH[0]; for (const [x, z, h] of [[-1874.4, -558.2, .3], [-1887, -572.4, .3], [-1930, -577.7, .3], [-1874, -566.6, .3], [-1874, -574.2, .3]]) assert.ok(floor(x, z) - land(x, z) > h && floor(x, z) - land(x, z) < .5, `${(floor(x, z) - land(x, z)).toFixed(2)} m up at ${say([x, z])}`);
});

test("everything beside the road is off it, and off the footpaths", () => {
  const paths = roads.filter(r => r.kind === 7 && r.line.some(([x, z]) => Math.hypot(x + 1880, z + 575) < 60)), foot = p => Math.min(...paths.map(r => toLine(r.line, p[0], p[1]) - r.half));
  for (const p of [...U.BOLLARDS, U.LONE, ...U.LIGHTS, U.GUIDE, ...U.OAKS, ...U.GUMS, U.POLE, ...U.SIGNS.filter(s => s[3] === "ring"), ...U.LIDS]) { assert.ok(!onLane(p[0], p[1], .55), `${say([p[0], p[1]])} is on the road or its kerb`); assert.ok(foot(p) > .08, `${say([p[0], p[1]])} is ${foot(p).toFixed(2)} m from a footpath`); }
  for (const s of U.SIGNS.filter(s => s[3] === "keep")) assert.ok(U.ISLANDS.some(q => inside(xz(q.ring), s[0], s[1])), `a keep left sign that isn't on an island: ${say([s[0], s[1]])}`);
  for (const e of Object.values(U.EDGE)) for (const p of along(e, .5)) assert.ok(!onLane(...p, 1.9) && foot(p) > .9, `the bush comes out to ${say(p)}`); for (const r of U.FLOOR) for (const p of r) assert.ok(!onLane(...p, 1.9));
  for (const f of [U.FENCE, U.PALING, U.WEST]) for (const p of along(f, .3)) assert.ok(!onLane(...p, 1) && foot(p) > .1, `a fence at ${say(p)}`);
});

test("the paint's on the road, and the town's own painter leaves it to this", () => {
  for (const [pts] of U.PAINT) for (const p of along(pts, .3)) assert.ok(onStreet(...p) || U.GAPS.some(([, R]) => inside(R, ...p)), `paint off the road at ${say(p)}`); for (const { way: [a, b], at } of U.BARS) for (const [x, z] of at) for (const [u, v] of [[.31, .21], [.31, -.21], [-.31, .21], [-.31, -.21]]) { const p = [x + a * u - b * v, z + b * u + a * v]; assert.ok(kerbs.every(k => toLine(k, ...p) > .3), `a bar's on the kerb at ${say(p)}`); assert.ok(onStreet(...p, 1.4), say(p)); } assert.deepEqual(U.BARS.map(b => b.at.length), [5, 5, 5]);
  const P = plan(town.roads, town.names); for (const k of ["bars", "lines", "edges", "dashes"]) for (const [x, z, u, v] of P[k]) for (const p of [[x, z], [u, v]]) assert.ok(Math.hypot(p[0] - U.MID[0], p[1] - U.MID[1]) > 26 || p[0] > -1866 && k === "edges", `${k} of the painter's at ${say(p)}`);
});

test("nine made-up houses and the trees at the front go, the brick one stays, and nothing's planted in a house, on the drive or on the road", () => {
  const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], gone = (x, z) => U.clearings.some(c => inside(c.latLon.map(metres), x, z)), houses = rows("houses", 10).map(h => ({ x: h[0] / 4, z: h[1] / 4, w: h[2] / 10, d: h[3] / 10, a: h[4] / 10 * Math.PI / 180, h }));
  const here = houses.filter(h => h.x > -1866 && h.x < -1812 && h.z > -700 && h.z < -575); assert.equal(here.length, 10); assert.deepEqual(here.filter(h => !gone(h.x, h.z)).map(h => [h.x, h.z, ...h.h.slice(6)]), [[-1838, -607, 1, 0, 8, 1]]); assert.ok(!houses.some(h => !here.includes(h) && gone(h.x, h.z)));
  const trees = rows("trees", 3).map(t => [t[0] / 4, t[1] / 4, t[2] >> 8]), mine = trees.slice(-64), stay = houses.filter(h => !gone(h.x, h.z)); assert.equal(trees.length, town.counts.trees); assert.equal(town.roads.length, town.counts.roads);
  for (const [x, z, kind] of mine) { assert.ok(kind < 2 && x > -1862 && x < -1785 && z > -700 && z < -555, `the last 64 trees are the bush's: ${say([x, z])}`); assert.ok(!gone(x, z), `${say([x, z])} would be cleared`); assert.ok(!onStreet(x, z, 2)); for (const h of stay) { const X = (x - h.x) * Math.cos(h.a) - (z - h.z) * Math.sin(h.a), Z = (x - h.x) * Math.sin(h.a) + (z - h.z) * Math.cos(h.a); assert.ok(Math.abs(X) > h.w / 2 + .4 || Math.abs(Z) > h.d / 2 + .4, `a tree in the house at ${h.x}, ${h.z}`); } assert.ok(!inside(U.DRIVE, x, z), `a tree on the drive at ${say([x, z])}`); }
});

test("the page leaves this ring's islands to it, and asks for the right versions", () => {
  assert.ok(list.ownIslands(...U.MID) && !list.ownIslands(-723.3, -1108.5)); assert.match(app, /for \(const own of \[crossAsset, rodAsset\]\) if \(own\?\.ownIslands\)/); assert.match(app, /invRings\(m\)\.filter\(\(\[x, z\]\) => !rodAsset\?\.ownIslands\?\.\(x, z\)\)/);
  assert.match(text("town3d/inverloch-rods-list.mjs"), /inverloch-ullathornes\.mjs\?v=1"/);
});
