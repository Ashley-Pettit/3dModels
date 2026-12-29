// Where Inverloch's potato hotrod is parked (Ash, 29 December 2026: "Move the spud car to be somewhere a bit hidden"): node --test tools/test-inverloch-spud-car.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), all = [...app.matchAll(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: ([^,]+), hotrod: true, name: "The hotrod", what: "([^"]+)" \}/g)].map(m => ({ x: +m[1], z: +m[2], h: m[3], what: m[4] }));
const rod = all.find(q => /The Hub/.test(q.what));

test("it's off the corner of A'Beckett Street, up behind the food truck, nose out to the drive", () => {
  assert.equal(all.length, 3, "one in each town"); assert.ok(rod, "Inverloch's"); assert.ok(rod.z < -425, `${rod.z}: over 50 m back from the street`); assert.equal(rod.h, "Math.PI / 2");
  // (between the truck, whose near side is at about z -434.2, and the container, at about -438.6: it's 2.9 m wide over the wheels)
  assert.ok(rod.z + 1.45 < -434.2 && rod.z - 1.45 > -438.6, `${rod.z}`); });

test("what the game says about it matches", () => {
  assert.match(rod.what, /between the green food truck and the blue container/); assert.ok(!/hotrod[^\n]{0,120}on the lawn by The Hub/.test(app));
  const at = app.match(/inv: \{ name: "Inverloch", dir: "inverloch", at: "([^"]+)", lawn: "([^"]+)" \}/); for (const s of at.slice(1)) assert.match(s, /blue container/); });
