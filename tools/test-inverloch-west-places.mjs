import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as look from "../town3d/inverloch-lookout.mjs?v=3";
import * as eagles from "../town3d/inverloch-eagles.mjs?v=4";
import * as racv from "../town3d/inverloch-racv.mjs";
import * as camp from "../town3d/inverloch-caravan-park.mjs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { inside, rect, toLine, smooth } from "../town3d/west-kit.mjs";

const read = f => JSON.parse(readFileSync(new URL("../town3d/" + f, import.meta.url), "utf8")), town = read("town.json"), wider = read("wider/town.json");
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
const onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 4 && toLine(r.line, x, z) < r.half + more);
const mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);
const convex = r => { let sign = 0; return r.every((a, i) => { const b = r[(i + 1) % r.length], c = r[(i + 2) % r.length], k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(k) < .01) return true; if (sign && Math.sign(k) !== sign) return false; sign = Math.sign(k); return true; }); };
const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5];

test("the lookout: the walkway meets the path at one end and the deck at the other, and nothing is planted on them", () => {
  const end = eagles.PATH.at(-1), first = look.WALK[0], last = look.WALK.at(-1); assert.ok(Math.hypot(end[0] - first[0], end[1] - first[1]) < .01); assert.ok(Math.min(...look.DECK.map(p => Math.hypot(p[0] - last[0], p[1] - last[1]))) < 1.5);
  const wide = Math.max(...look.DECK.map(p => Math.hypot(p[0] - mid(look.DECK)[0], p[1] - mid(look.DECK)[1]))); assert.ok(wide > 5 && wide < 9, wide);
  assert.ok(!LOTS.some(l => l.name === "Eagles Nest"), "its car park is inverloch-eagles.mjs's"); for (const p of [...eagles.PATH, ...eagles.SIDE]) assert.ok(!inside(eagles.ASPHALT, ...p), `a path on the asphalt at ${p}`);
});
test("the RACV: no two of its buildings overlap, and none stands on a lane or in a car park", () => {
  const all = [racv.HIGH, racv.LOW, ...racv.PLACES.map(p => p.ring)], lots = LOTS.filter(l => l.name.startsWith("RACV")); assert.equal(lots.length, 2); assert.equal(racv.PLACES.length, 42);
  for (const r of all) { for (const q of [...r, mid(r)]) { assert.ok(!onStreet(...q), `on a lane at ${q}`); assert.ok(!lots.some(l => inside(l.ring, ...q)), `in a car park at ${q}`); } }
  for (let i = 0; i < all.length; i++) for (let j = 0; j < all.length; j++) if (i !== j && !(i < 2 && j < 2)) for (const p of [...all[i], mid(all[i])]) assert.ok(!inside(all[j], ...p), `${i} and ${j} at ${p}`);
});
test("the RACV: every box of the model's it replaces is found, and nothing else goes", () => {
  const c = b => { let x = 0, z = 0; for (let k = 0; k < b.p.length; k += 2) { x += b.p[k]; z += b.p[k + 1]; } return [x / b.p.length / 5, z / b.p.length / 5]; }, hit = [...town.buildings, ...wider.buildings].map(c).filter(p => racv.gone(...p)); assert.equal(hit.length, 27);
  for (const [x, z] of hit) assert.ok(x < -3860 && x > -4160);
});
test("the caravan park: vans, tents and buildings keep off the road, the tracks and each other", () => {
  const tracks = camp.TRACKS.map(t => smooth(t, 5)); for (const [x, z] of [...camp.VANS, ...camp.TENTS]) { assert.ok(!onStreet(x, z, 1), `on the road at ${x}, ${z}`); assert.ok(tracks.every(t => toLine(t, x, z) > 2.2), `on a track at ${x}, ${z}`); assert.ok(!camp.BUILDINGS.some(b => inside(rect(...b.at, b.turn, b.long, b.deep), x, z)), `in a building at ${x}, ${z}`); }
  const box = ([x, z, deg]) => rect(x, z, deg * Math.PI / 180, 6.4, 2.4), A = camp.VANS.map(box); A.forEach((r, i) => { for (const p of r) { assert.ok(!onStreet(...p), `van ${camp.VANS[i]} reaches the road`); assert.ok(!camp.BUILDINGS.some(b => inside(rect(...b.at, b.turn, b.long, b.deep), ...p)), `van ${camp.VANS[i]} reaches a building`); A.forEach((q, j) => { if (i !== j) assert.ok(!inside(q, ...p), `vans ${camp.VANS[i]} and ${camp.VANS[j]}`); }); } });
  for (let i = 0; i < camp.VANS.length; i++) for (let j = i + 1; j < camp.VANS.length; j++) assert.ok(Math.hypot(camp.VANS[i][0] - camp.VANS[j][0], camp.VANS[i][1] - camp.VANS[j][1]) > 5.4, `${camp.VANS[i]} and ${camp.VANS[j]}`);
  for (const b of camp.BUILDINGS) assert.ok(!onStreet(...b.at, 3));
});
test("what's cleared is cleared by convex pieces, and none of the old boxes is left in the caravan park", () => {
  for (const M of [look, racv, camp]) for (const { latLon } of M.clearings) assert.ok(convex(latLon.map(metres)));
  const raw = Buffer.from(town.cabins, "base64"), n = town.counts.cabins, size = raw.length / n, pins = camp.pins.map(p => metres([p.lat, p.lon])), polys = camp.clearings.map(c => c.latLon.map(metres)); for (let i = 0; i < n; i++) { const x = raw.readInt16LE(i * size) / 4, z = raw.readInt16LE(i * size + 2) / 4; if (x < 1067 || x > 1762 || z < -297 || z > -150) continue; assert.ok(polys.some(r => inside(r, x, z)) || pins.some(p => Math.hypot(p[0] - x, p[1] - z) < .3), `${x}, ${z}`); }
});
