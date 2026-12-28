// The Soundshell at The Glade (town3d/inverloch-soundshell.mjs), on the town's own land: its shape against what was measured off Rod's photos, and getting up onto the stage.
// Run with node --test tools/test-inverloch-soundshell.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-soundshell.mjs?v=1";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), BOTH = [false, true].map(small => ({ small, ...place(["soundshell"], { small }) })), say = p => p.map(v => v.toFixed(1)).join(", ");

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["soundshell"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 2300, `${a} triangles`); assert.ok(b < a * .85, `${b} on a phone, ${a} on a computer`); });

test("it's a sail, not a barrel: the lawn end stands higher and leans out, the back leans out the other way, and both sides are open arches", () => {
  const top = E => { const v = S.runsOut(E, S.IRON.r * Math.hypot(1, S.IRON.climb)); return [v, S.crown(v)]; }, [front, high] = top(S.IRON.front), [rear, low] = top(S.IRON.rear);
  assert.ok(Math.abs(high - 6.35) < .4 && high - low > 1.2, `${high.toFixed(2)} m over the stage at the lawn, ${low.toFixed(2)} at the back`); assert.ok(front > S.IRON.front.v + 3 && rear < S.IRON.rear.v - 3, `${rear.toFixed(1)} to ${front.toFixed(1)}`);
  // each side's arch comes down to its two feet, on their blocks, and is well over them in the middle
  for (const [t, [u, v]] of [[0, S.BLOCKS[2]], [1, S.BLOCKS[0]]]) { const [a, b, h] = S.sideArch(t); assert.ok(Math.hypot(a - u, b - v) < .55, `${say([a, b])} and its block ${say([u, v])}`); assert.ok(h < .7); } assert.ok(S.sideArch(.5)[2] > 1.1);
  // (where the state's aerial has the four feet and the corners of the green mat)
  for (const [[u, v], x, z] of [[S.BLOCKS[0], 23.9, -182.1], [S.BLOCKS[1], 9.5, -178.6], [S.TURF[2], 24.3, -187.9], [S.TURF[3], 6, -183.7]]) { const p = S.at(u, v); assert.ok(Math.hypot(p[0] - x, p[1] - z) < .5, `${say(p)}, and it's at ${x}, ${z}`); }
  for (const p of [[3, 4], [-8, -5], [0, 0]]) { const q = S.uv(...S.at(...p)); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6); } });

test("you can walk up the ramp, along the back to the stage and off the front, and not through the room or the rails", () => {
  for (const { room, floor, small } of BOTH) { const on = small ? " on a phone" : "", up = floor(...S.at(0, 0)); let last = null;
    for (const p of along([[-8.1, 1.6], [-8.1, -.4], [-8.1, -4.9], [-6.2, -5], [-6, -1], [0, .5], [0, 2.6], [0, 6]].map(q => S.at(...q)), .1)) { assert.ok(room(...p) > .36, `${room(...p).toFixed(2)} m at ${say(S.uv(...p))}${on}`); const y = floor(...p); if (last != null) assert.ok(Math.abs(y - last) < .36, `a ${(y - last).toFixed(2)} m step at ${say(S.uv(...p))}${on}`); last = y; }
    assert.ok(floor(...S.at(-8.1, -2)) < up && floor(...S.at(-8.1, -4.6)) > up - .01, "the ramp climbs to the stage"); for (const q of [[0, -5], [0, -3.1], [-8.55, -3], [-7.64, -2]]) assert.ok(room(...S.at(...q)) < .05, `you can walk through ${say(q)}${on}`); }
  assert.ok(S.noPeople(...S.at(0, 0)) && S.noPeople(...S.at(0, -5)) && !S.noPeople(...S.at(0, 9)), "nobody's put on the stage, and the lawn's free"); });

test("it's the only one: the old barrel, the shelter that stood in for it and the older mat are gone", () => {
  const app = text("app.html"); assert.doesNotMatch(app, /gladeShelter|INV_GLADE_SHELTER/); assert.deepEqual(Object.keys(JSON.parse(text("town3d/glade-soundshell-mesh.json"))), ["stone"]); assert.doesNotMatch(text("town3d/inverloch-rainbow-park.mjs"), /TURF/);
  // (what the model has there, a grey roof off the map, goes as it did)
  const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]; assert.ok(inside(S.clearings[0].latLon.map(metres), 18.6, -178.5)); });
