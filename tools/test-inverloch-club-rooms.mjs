import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, uv, gone, ROOF, WALL, POSTS, SIDE, FRONT, BENCHES, BOX, KIOSK, TOWER, SOLID, roofAt, raisedAt, RAISED, isGravel, clearings } from "../town3d/inverloch-club-rooms.mjs";
import { insideRing } from "../town3d/inverloch-streets.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), town = JSON.parse(read("town3d/town.json"));
const ring = b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10]), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);

test("the club rooms' roof sits on the mapped outline", () => {
  const b = town.buildings.map(ring).find(r => gone(...mid(r))); assert.ok(b);
  for (const p of [[ROOF.u0, ROOF.v0], [ROOF.u1, ROOF.v0], [ROOF.u1, ROOF.v1], [ROOF.u0, ROOF.v1]].map(q => at(...q))) assert.ok(Math.min(...b.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))) < .6, p.join());
  assert.equal(town.buildings.map(ring).filter(r => gone(...mid(r))).length, 1);  // only that one building is left out
  const [u, v] = uv(...at(7, 9)); assert.ok(Math.abs(u - 7) < 1e-9 && Math.abs(v - 9) < 1e-9);
});

test("nothing solid is on the oval's line, in another building, or across the way along the verandah", () => {
  const oval = town.pitches.find(p => p.s === "australian_football"), line = ring(oval);
  for (const R of [...SOLID, [TOWER]]) for (const q of R) { assert.ok(!insideRing(line, ...at(...q)), q.join()); for (const b of town.buildings.map(ring)) if (!gone(...mid(b))) assert.ok(!insideRing(b, ...at(...q)), q.join()); }
  for (let u = 0; u <= 41; u += .25) for (const v of [2.35, 2.85]) assert.ok(!SOLID.some(R => insideRing(R, u, v)), `${u}, ${v}`);
  for (const u of POSTS) for (const [a, b] of BENCHES.back) assert.ok(u >= 0 && a < b);
});

test("its doors, windows and roof fit its walls", () => {
  const holes = [...FRONT.windows, FRONT.entry, FRONT.hatch, FRONT.door, FRONT.strip].sort((a, b) => a[0] - b[0]); holes.forEach(([a, b, h0, h1], i) => { assert.ok(a > WALL.u0 && b < WALL.u1 && h0 < h1 && h1 < 3.2); if (i) assert.ok(a > holes[i - 1][1] + .3); });
  assert.ok(Math.abs(raisedAt(ROOF.v1) - roofAt(20, ROOF.v1)) < .1); assert.ok(raisedAt(RAISED.v0) - roofAt(20, RAISED.glass) > 1); assert.equal(SIDE.length, 4);
  for (const R of [BOX, KIOSK]) for (const q of R) assert.ok(isGravel(...q) || q[1] > -3, q.join());
});

test("the model's clearings miss the middle of every building, so no other roof changes colour", () => {
  const xz = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]; for (const c of clearings) { const R = c.latLon.map(xz); assert.equal(R.length, 4); for (const b of town.buildings) { const r = ring(b); assert.ok(!insideRing(R, r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length)); } }
  assert.match(read("app.html"), /for \(const own of \[roomsAsset, denAsset(?:, \w+)*\]\)/); assert.match(read("app.html"), /window\.anGoneKeepColours = \(x, z\) => !!was\?\.\(x, z\) \|\| own\.gone\(x, z\)/);
});
