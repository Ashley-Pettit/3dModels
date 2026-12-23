import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, roofAt, SOLID, FRONT, BAND } from "../town3d/inverloch-surf-club.mjs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { bays, insideRing } from "../town3d/inverloch-streets.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("the surf club stands on its mapped wall, clear of the car park's bays, bollards and trees", () => {
  const club = JSON.parse(read("town3d/town.json")).buildings.find(b => b.n === "Inverloch Surf Life Saving Club"), [x, z] = at(0, 0); assert.ok(Math.hypot(club.p[0] / 10 - x, club.p[1] / 10 - z) < .1);
  const lot = LOTS.find(l => l.name === "Surf beach"), rings = SOLID.map(([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]].map(p => at(...p)));
  for (const ring of rings) { for (const b of lot.rows.flatMap(r => bays(r))) for (const p of [...b.p, b.mid]) assert.ok(!insideRing(ring, ...p)); for (const p of [...lot.posts, ...lot.trees]) assert.ok(!insideRing(ring, p[0], p[1]), p.join()); for (const p of ring) assert.ok(!insideRing(lot.ring.map(q => [q[0], q[1]]), ...p)); }
});

test("its upstairs windows are between the floor and the roof, and don't overlap", () => {
  const up = [...FRONT.up].sort((a, b) => a[0] - b[0]); up.forEach(([u0, u1, h0, h1], i) => { assert.ok(h0 > BAND + .1 && h1 < Math.min(roofAt(u0), roofAt(u1)) - .2, `${u0}`); if (i) assert.ok(u0 > up[i - 1][1] + .2); });
});

test("the model can leave its own out, and the app asks it to only when this one has loaded", () => {
  assert.match(read("town3d/inverloch-model-v78-13cee243.js"), /if\(!globalThis\.anOwnClub\)\{/); assert.match(read("app.html"), /globalThis\.anOwnClub = !!clubAsset/);
});
