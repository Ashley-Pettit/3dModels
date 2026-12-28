// Inverloch's netball pavilion: node --test tools/test-inverloch-netball.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { APRON, BOLLARDS, EDGE, FENCE, GATES, HALL, POLES, RAMP, ROOF, SEATS, SHEDS, SHELTER, TERRACE, WAY, at, noPeople, uv } from "../town3d/inverloch-netball.mjs";
import { PLACES } from "../town3d/inverloch-rods-list.mjs";
import { COURTS } from "../town3d/inverloch-rec-netball.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-netball.mjs");
test("it's the size the photos make it, beside the courts and off them", () => {
  assert.ok(Math.abs(HALL.v1 - HALL.v0 - 16.85) < .05); assert.ok(Math.abs(HALL.u1 - HALL.u0 - 9.1) < .05); assert.ok(ROOF.u1 < EDGE && HALL.u1 < ROOF.u1 && ROOF.h1 > ROOF.h0); for (const s of SHEDS) assert.ok(s.u1 < EDGE - 1.5 && (s.v0 > HALL.v1 || s.v1 < HALL.v0));
  const [u, v] = uv(...at(-28, 3)); assert.ok(Math.abs(u + 28) < 1e-9 && Math.abs(v - 3) < 1e-9);
});
test("no post, pole or bollard stands in a building or on a court", () => { for (const [u, v] of [...POLES, ...BOLLARDS]) { for (const b of [HALL, ...SHEDS]) assert.ok(!(u > b.u0 - .1 && u < b.u1 + .1 && v > b.v0 - .1 && v < b.v1 + .1), `${u}, ${v}`); assert.ok(!(Math.abs(u) < 17 && Math.abs(v) < 16)); } });
test("nothing of the town's stood there: no mapped building or house", () => {
  const town = JSON.parse(text("town3d/town.json")), h = new Int16Array(Uint8Array.from(Buffer.from(town.houses, "base64")).buffer), on = (x, z) => { const [u, v] = uv(x, z); return u > -34 && u < -20 && v > -15 && v < 15; };
  for (let i = 0; i < h.length; i += 10) assert.ok(!on(h[i] / 4, h[i + 1] / 4)); for (const b of town.buildings) for (let i = 0; i < b.p.length; i += 2) assert.ok(!on(b.p[i] / 10, b.p[i + 1] / 10));
});
test("the courts are as far apart as they are, with the seats, the fence and the gates round them and nothing on them", () => {
  const W = 7.625, L = 15.25; assert.ok(Math.abs(COURTS[1] - COURTS[0] - 2 * W - 3.7) < .1, "3.7 m between them, not 2.55"); assert.ok(COURTS[0] - W > EDGE + 2 && COURTS[1] + W < FENCE.u1 - 2, "room to run off at both sides");
  assert.ok(TERRACE.front < -L - 3 && TERRACE.back < TERRACE.front && FENCE.at(0) > L + 3); for (const [a, b] of SEATS) assert.ok(b - a > 3.9 && a > RAMP[2][0] && b < TERRACE.u1); const R = RAMP.map(p => at(...p)), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); assert.ok(TERRACE.up / len(R[0], R[3]) < .3, "the ramp's no steeper than it is"); for (const [u, v] of RAMP) assert.ok(!(Math.abs(u) < 19 && Math.abs(v) < 18.6));
  assert.ok(GATES[3] - GATES[2] > 1.32, "a phone held sideways fits through the gate"); for (let k = 1; k < GATES.length; k++) assert.ok(GATES[k] > GATES[k - 1]); assert.ok(SHELTER.u1 < WAY - .3 && SHELTER.v0 > GATES[2], "the shelter's on the pavilion's side of it"); assert.ok(APRON.length > 8);
});
test("it's put in with the rest of Rod's list, and nobody made up stands on what's solid", () => {
  assert.deepEqual(PLACES.netball.HALL, HALL); for (const p of [[-28, 0], [-23, -13.6], [0, -20.5], [0, 19], [-21, 24]]) assert.ok(noPeople(...at(...p)), p.join()); for (const p of [[-8.9, 0], [10, 3], [-21.5, 3], [-28, 22]]) assert.ok(!noPeople(...at(...p)), p.join());
});
test("the signs have no phone numbers or web addresses, and the page puts it in", () => { assert.doesNotMatch(src, /\d{4} \d{3,4}|www\.|\.com/i); assert.match(text("town3d/inverloch-rods-list.mjs"), /inverloch-netball\.mjs\?v=\d+/); assert.doesNotMatch(app, /installNetball/, "one of them, not two"); assert.match(src, /ACKNOWLEDGEMENT/); });
