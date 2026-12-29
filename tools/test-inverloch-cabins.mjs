// Inverloch Cabins, 18 Williams Street (town3d/inverloch-cabins.mjs), and the street's other businesses that were missing (26 December 2026)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, from, art, BODY, TREE, VEE, WALL, FENCE, noPeople } from "../town3d/inverloch-cabins.mjs";
import { PLACES } from "../town3d/inverloch-rods-list.mjs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import { inside, toLine } from "../town3d/inverloch-kit.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json"));
const ring = b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10]), old = ring(town.buildings[249]);
const PATH = [[-14.5, -490.42], [-11.58, -510]];   // (the footpath out the front, 1.7 m wide: invCentreFootpaths in app.html)

test("it stands on the building's own outline, and its measure works both ways", () => {
  const q = from(...at(3.2, 1.7)); assert.ok(Math.abs(q[0] - 3.2) < .01 && Math.abs(q[1] - 1.7) < .01); for (const p of BODY) assert.ok(inside(old, ...p) || toLine([...old, old[0]], ...p) < .3, p.join()); assert.ok(noPeople(...at(4, -6)) && !noPeople(...at(-2, 0)));
});

test("the drive's clear all the way back, under the canopy", () => { for (let o = 5; o > -30; o -= .5) for (const u of [WALL + .6, -2.3, -.5]) assert.ok(!inside(BODY, ...at(u, o)), `${u}, ${o}`); });

test("the lawn sign, the fence and the tree keep off the footpath and the road, and out of the walkers' way", () => {
  const road = town.roads.filter(r => r[0] <= 3).map(r => [r[3] / 20, Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10])]), things = [...VEE.map(p => at(...p)), at(FENCE, 4.2), TREE];
  for (const p of things) { assert.ok(toLine(PATH, ...p) > 1.1, `on the path: ${p}`); assert.ok(!road.some(([half, line]) => toLine(line, ...p) < half + .5), `on the road: ${p}`); }
  let n = 0; for (const [, , x0, z0, ...r] of JSON.parse(read("town3d/inverloch-walks.json")).lines) { let x = x0, z = z0; const L = [[x / 10, z / 10]]; for (let i = 0; i < r.length; i += 2) L.push([(x += r[i]) / 10, (z += r[i + 1]) / 10]); if (!L.some(([a, b]) => Math.hypot(a + 12, b + 495) < 40)) continue; n++; for (const p of things) assert.ok(toLine(L, ...p) > .75, `someone walks into ${p}`); for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k <= 1; k += .05) assert.ok(!inside(BODY, L[i][0] + (L[i + 1][0] - L[i][0]) * k, L[i][1] + (L[i + 1][1] - L[i][1]) * k)); } assert.ok(n > 5);
});

test("the app loads it, and leaves its own older front out when it does", () => {
  assert.deepEqual(Object.keys(PLACES.cabins.art), Object.keys(art)); assert.match(app, /invWilliamsCabins\(T, m, BS\.B\.THREE, !!rodAsset\?\.PLACES\?\.cabins\)/); assert.match(app, /if \(!own\) \{\s*const main = shell\(0,0,21\.65/); assert.match(app, /let i=own\?10:0; i<27/);
  for (const n of Object.values(art)) assert.equal(n[5], 1, "on the second picture: the first is full"); assert.ok(PLACES.beachBox.art.drape, "the bottlebrush borrows the gums' leaves");
});

test("the street's missing businesses can be tapped, and nobody's listed where they've left", () => {
  const S = n => SHOPS.find(s => s.n === n); for (const [n, a] of Object.entries({ "Inverloch Cabins": /^18 W/, "Shade & Honey": /^10A W/, "The Oak Clinic": /^Suite 2, 1A W/, "Bass Coast Therapy": /^Level 1, 1A W/, "Al Mare Bar": /^9 W/, "Inverloch Childcare": /^11 W/ })) assert.match(S(n)?.a || "", a, n);
  assert.match(S("Inlet Foot Clinic").as, /ortho advantage/); assert.match(S("Zen Nails Design").a, /^10D A'Beckett/); assert.ok(!SHOPS.some(s => /^12 Williams/.test(s.a)), "nobody's been found at 12");
});
