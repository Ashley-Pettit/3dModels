// 4 Williams Street, its fence, the shops it's on the back of and the house next door (town3d/inverloch-four-williams.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside } from "./inverloch/places-stub.mjs";
import { fights } from "./flicker/planes.mjs";
import * as four from "../town3d/inverloch-four-williams.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url)));
const B = place(["four"]), S = place(["four"], { small: true });

test("nothing in it shares a plane with anything else, on a computer or a phone", () => { for (const q of [B, S]) assert.deepEqual(fights(q.parts), []); assert.ok(S.made.triangles < B.made.triangles * .85); });

test("you can walk along the shops, round the corner and past the fence, and up onto the verandah", () => {
  // the footpath app.html lays there: past the low wall to the ramp, then each section of it on round the corner and along the front (on the fence's side of the middle)
  const laid = app.match(/if \(globalThis\.anFour\) \{\n[\s\S]{0,1200}?\n\s+pave\(\[(.*)\]\);/)[1].match(/\[\[-?[\d.,-]+\],\[-?[\d.,-]+\]\]/g).map(q => JSON.parse(q.replace(/,\./g, ",0."))).map(([[a, b], [c, d]]) => [a * .3 + c * .7, b * .3 + d * .7]); assert.ok(laid.length > 8);
  for (const p of along([[-42.2, -310.7], [-42.4, -307], [-42.6, -304.5], [-42.75, -303], ...laid])) assert.ok(B.room(...p) > .55, `${B.room(...p).toFixed(2)} m at ${p}`);
  for (const p of along([four.at(-1.4, -2), four.at(-1.4, -21.5)])) assert.ok(B.room(...p) > .9, `under the awning at ${p}`);
  const up = four.at(15.05, -1.2), out = four.at(15.05, 1.6); assert.ok(B.room(...up) > .5 && B.floor(...up) > B.land(...up) + .1); for (const p of along([out, up], .1)) assert.ok(B.room(...p) > .5, `the way up at ${p}`);
});

test("the fence goes all the way round, and the walls stop you", () => {
  for (const [a, b] of [[four.STEEL[0], four.STEEL[1]], [four.STEEL[1], four.STEEL[2]], four.PALING, four.LOW]) for (const p of along([a, b], .5)) assert.ok(B.room(...p) < .12, `a gap at ${p}`);
  for (const [a, b] of [[3, -2], [10, -3], [20, -2], [15, -6], [5, -15]]) assert.equal(B.room(...four.at(a, b)), 0); assert.ok(four.noPeople(...four.at(8, 6)) && !four.noPeople(...four.at(-1.4, -8)));
});

test("only the plain block next door is left out of the model for it, and nothing of its own stands in a building that's still there", () => {
  const rings = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length); assert.deepEqual(rings.map((r, i) => four.gone(...mid(r)) ? i : -1).filter(i => i >= 0), [275]);
  for (const R of [four.BODY, four.SHED, four.NEXTDOOR, four.SIDE]) rings.forEach((r, i) => { if (i === 20 || i === 275) return; for (const p of R) assert.ok(!inside(r, ...p), `in building ${i}`); });
});

test("the page keeps its older cottage and awning for when this can't be loaded", () => { assert.match(app, /globalThis\.anFour = rodAsset\?\.PLACES\?\.four \|\| null/); assert.match(app, /!globalThis\.anFour\) invWilliams4/); assert.match(app, /const own = globalThis\.anFour, SOUTH/); assert.match(app, /INVY CAFE\|SUNNI RAE\)\$/); });
