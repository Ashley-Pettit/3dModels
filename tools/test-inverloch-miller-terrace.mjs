// 1 Miller Terrace, on the corner of Ramsey Boulevard (invMillerTerrace1 in app.html), stood on its land: node --test tools/test-inverloch-miller-terrace.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LANDS } from "./inverloch/land.mjs";
import { fights } from "./flicker/planes.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf("  function invMillerTerrace1(T, model, THREE) {"), SRC = app.slice(i, app.indexOf("\n  }\n", i) + 4), O = [-415.46505, 146.17962];
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, THREE = { Color: class { constructor(h) { this.h = h; } toArray() { return [this.h >> 16 & 255, this.h >> 8 & 255, this.h & 255].map(lin); } }, Matrix4: class { makeTranslation(x, y, z) { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; return this; } } };
const build = land => { const parts = [], walls = []; new Function("invCivicCollision", `${SRC}\nreturn invMillerTerrace1;`)(() => ({ polygon: p => walls.push(p) }))({}, { groundAt: land, addParts: L => parts.push(...L) }, THREE);
  const { positions: q, colors: c } = parts[0], tone = new THREE.Color(0xaaa59a).toArray(), tops = []; for (let k = 0; k < q.length; k += 9) if (tone.every((v, j) => Math.abs(v - c[k + j]) < 1e-4)) tops.push([q[k + 1], (q[k] + q[k + 3] + q[k + 6]) / 3 + O[0], (q[k + 2] + q[k + 5] + q[k + 8]) / 3 + O[1]]); return { parts, walls, tops, floor: Math.max(...tops.map(t => t[0])) - .11 }; };

test("its floor's where the garage door meets the drive, with no part of the house in the bank", () => {
  // (the floor was the ground at the middle of the house: the garage door, 2.06 m high, was 1.3 m into the bank, and would have been 2.5 once the boulevard was levelled)
  for (const [q, land] of Object.entries(LANDS)) { const { floor, walls } = build(land), door = [[-3, -17.09], [-3.71, -15.1], [-4.42, -13.13]].map(([x, z]) => land(O[0] + x, O[1] + z) - floor);
    assert.ok(door.every(d => Math.abs(d) < .5) && Math.abs(door[1] - .1) < .01, `${q}: ground at the door ${door.map(d => d.toFixed(2))}`); for (const [x, z] of walls.slice(0, 4).flat()) assert.ok(land(x, z) < floor + .7, `${q}: ${(land(x, z) - floor).toFixed(2)} m up the wall at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
});

test("there are steps up to the front door that you could climb, down to the ground", () => {
  for (const [q, land] of Object.entries(LANDS)) { const { tops } = build(land), ys = [...new Set(tops.map(t => +t[0].toFixed(3)))].sort((a, b) => b - a), low = tops.filter(t => Math.abs(t[0] - ys.at(-1)) < .001); assert.ok(ys.length > 3 && ys.length < 9, `${q}: ${ys.length} steps`);
    ys.slice(1).forEach((y, k) => assert.ok(ys[k] - y < .18, `${q}: a step ${(ys[k] - y).toFixed(2)} m high`)); for (const [y, x, z] of low) assert.ok(y - land(x, z) > -.05 && y - land(x, z) < .3, `${q}: the bottom step's ${(y - land(x, z)).toFixed(2)} m off the ground`); }
});

test("nothing in it flickers", () => { for (const land of Object.values(LANDS)) assert.deepEqual(fights(build(land).parts), []); });
