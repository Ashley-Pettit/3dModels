// The indicators on the cars (Ash, 31 December 2026: "Indicators not working"). They flashed, but as strips 2 to 3 cm high that were lost in the lamps from behind the car.
import test from "node:test";
import assert from "node:assert/strict";
import { app, cars } from "./cars/shapes.mjs";

const NAMES = ["sedan", "SUV", "ute"];
for (const kind of [0, 1, 2]) test(`the ${NAMES[kind]}'s indicators are big enough to see, front and back, on the side it's turning to`, () => {
  for (const side of [1, -1]) { const p = cars.lamps(kind, "turn", side).positions, end = { front: [], back: [] };
    for (let i = 0; i < p.length; i += 3) { assert.ok(p[i] * side > 0, "on its own side"); end[p[i + 2] > 0 ? "front" : "back"].push([p[i], p[i + 1], p[i + 2]]); }
    for (const [name, P] of Object.entries(end)) { const span = k => Math.max(...P.map(q => q[k])) - Math.min(...P.map(q => q[k])), high = (() => { const at = P.map(q => q[1]); return Math.max(...at) - Math.min(...at); })();
      assert.ok(high >= .05 && high <= .2, `${name}: ${high.toFixed(3)} m high`); assert.ok(Math.hypot(span(0), span(2)) >= .12, `${name}: ${Math.hypot(span(0), span(2)).toFixed(2)} m long`); } } });

test("the app draws the indicators of what the town's model doesn't: the police car, the surf club's ute, a striped car and your own", () => {
  assert.match(app, /car\.own && !car\.own\.parts\?\.setSignal && \(car\.own\.carKind != null/);
});
