import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), A = Function("return " + app.match(/const INV_AB_BAYS = (\{[^}]+\});/)[1])();

test("A'Beckett Street's angled bays run unbroken from the crossing to the corner", () => {
  const nose = i => A.x + i * A.step, first = nose(0) - A.lean, last = nose(A.n);
  assert.ok(first > -149.7, `the first line's tail clears the kerb by the crossing: ${first}`); assert.ok(last < -68.4 && last > -70, `the last line's nose is at the corner's kerb: ${last}`);
  assert.ok(nose(A.block) < -109.9 && nose(A.block + 1) > -109.9, "the block paints up to where its paving stops, and the footpaths' builder carries on");
  const angle = Math.atan2(4.8, A.lean) * 180 / Math.PI, width = A.step * Math.sin(angle * Math.PI / 180); assert.ok(angle > 55 && angle < 65, `${angle}`); assert.ok(width > 2.5 && width < 2.8, `each bay is ${width} m wide`);
  assert.equal(new Set(A.empty).size, A.empty.length); assert.ok(A.empty.every(i => i >= 0 && i < A.n));
});

test("the square bays and the build-out are gone", () => { assert.doesNotMatch(app, /bayRun\(49\.5, 95, 2\.72, -1\)/); assert.doesNotMatch(app, /\[-105\.8,-350\.93,\.19\]/); assert.match(app, /const INV_PAVE_CIVIC = \[\[-109\.9,/); });
