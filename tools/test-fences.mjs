// Fences don't stop anybody, on foot or driving, in Inverloch and Moorooka (Ash, 29 December 2026: "Remove collision from fences"). Walls do. Run with node --test tools/test-fences.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, readdirSync } from "node:fs";
import { FENCES as INV } from "../town3d/inverloch-fences.mjs"; import { FENCES as MOO } from "../town3d/moorooka-fences.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), source = readFileSync(new URL("../src/explore/collision.mjs", import.meta.url), "utf8");
const grid = () => new Function(source.slice(source.indexOf("function invCivicCollision"), source.indexOf("// Native wall rings")) + "\nreturn invCivicCollision((x, z) => [x, z], () => false);")();
const panel = (x, long = 12, thick = .1) => [[x - long / 2, 10 - thick / 2], [x + long / 2, 10 - thick / 2], [x + long / 2, 10 + thick / 2], [x - long / 2, 10 + thick / 2]];
// straight at it from 4 m off, on foot (in steps of a frame) and in a car
const walk = (G, x) => { const p = { x, z: 6 }; for (let i = 0; i < 90; i++) { const z = p.z; p.z += .1; G.slide(p, x, z, .35); p.x = x; } return p.z > 12; }, drive = (G, x) => G.canDrive(x, 4, 0, x, 16, 0, 2.25, .95);

test("a fence that says so lets you through, on foot and driving, and a wall the same size doesn't", () => {
  const G = grid(); G.polygon(Object.assign(panel(0), { fence: true })); G.polygon(panel(40)); G.asFence(() => G.polygon(panel(80))); G.polygon(panel(120));
  assert.deepEqual([0, 40, 80, 120].map(x => walk(G, x)), [true, false, true, false]); assert.deepEqual([0, 40, 80, 120].map(x => drive(G, x)), [true, false, true, false]);
  assert.equal(G.trace(0, 4, 0, 16, () => true), null, "a click goes through it to the ground behind"); assert.ok(G.trace(40, 4, 40, 16, () => true));
  assert.ok(G.taken(0, 10, 0, 0, .35) > 0, "but nothing's put down standing in one"); });

test("one drawn by hand is found by its middle, whichever comes first, it or the list. What's over 32 cm thick never is one", () => {
  const G = grid(); G.polygon(panel(0)); G.polygon(panel(40)); G.polygon(panel(80, 8, 6)); assert.equal(walk(G, 0), false, "no list yet"); G.fences([0.04, 10, 80, 10, 120, 10]); G.polygon(panel(120));
  assert.deepEqual([0, 40, 80, 120].map(x => walk(G, x)), [true, false, false, true]); assert.deepEqual([0, 40, 80, 120].map(x => drive(G, x)), [true, false, false, true]);
  const H = grid(); H.fences([0, 10]); H.polygon(panel(0)).firm = true; assert.ok(walk(H, 0), "the town's own fences too"); });

test("a tree or a parked car on a fence's spot still stops you", () => { const G = grid(); G.fences([0, 10]); G.plant(0, 10, .3); assert.equal(drive(G, 0), false); assert.equal(walk(G, 0), false); });

test("both lists are pairs of numbers, with nothing twice, and each town loads its own", () => {
  for (const [L, n] of [[INV, 900], [MOO, 150]]) { assert.equal(L.length % 2, 0); assert.ok(L.length / 2 > n && L.every(Number.isFinite)); const S = new Set(); for (let i = 0; i < L.length; i += 2) S.add(L[i] + "," + L[i + 1]); assert.equal(S.size, L.length / 2); }
  assert.match(app, /if \(inv\) import\(new URL\("inverloch-fences\.mjs\?v=\d+"[^\n]*T\.fenceList = q\.FENCES; [^\n]*\.fences\(q\.FENCES\)/); for (const l of app.split("\n")) if (/T\.invStatic = invCivicCollision/.test(l)) assert.match(l, /if \(T\.fenceList\) collision\.fences\(T\.fenceList\)/, "a new grid gets the list too"); assert.match(app, /T\.footWalls = W; import\(new URL\("moorooka-fences\.mjs\?v=\d+"[^\n]*W\.fences\(q\.FENCES\)/); });

test("everything the kit's `fence` draws is one, and no room you can walk round in is on the list", async () => {
  const list = readFileSync(new URL("../town3d/inverloch-rods-list.mjs", import.meta.url), "utf8"); assert.match(list, /K\.fence = \(\.\.\.q\) => G\.asFence\(\(\) => fence\(\.\.\.q\)\)/); assert.match(list, /build\(place\(name\), T, m, o\)/);
  // (22 and 4/20 Williams Street, 1 Albatross Drive, The Hub, Eagles Nest's lookout: [x, z, how far round])
  for (const [name, x, z, r] of [["4/20 Williams Street", 5, -529, 9], ["1 Albatross Drive", -2077, -528, 9], ["The Hub", -195, -386, 9], ["Eagles Nest", -5189, 3657, 6], ["the lookout's stairs", -5174, 3686, 9]]) for (let i = 0; i < INV.length; i += 2) assert.ok(Math.hypot(INV[i] - x, INV[i + 1] - z) > r, `${name}: ${INV[i]}, ${INV[i + 1]} is a wall or a rail there`); });
