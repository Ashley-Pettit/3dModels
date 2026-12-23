// The edit menu's things, and taking out Inverloch's own trees, lights and poles (town3d/edit-things.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { THINGS, thingOf, thingParts, snapRow, onThing, invOwn } from "../town3d/edit-things.mjs";

test("the numbers in saved edits never change", () => assert.deepEqual(THINGS.slice(0, 9).map(t => [t[0], t[1]]), [[1, "bench"], [2, "bin"], [3, "table"], [4, "fence"], [5, "hedge"], [6, "pole"], [7, "giveway"], [8, "stop"], [9, "bollard"]]));

test("each thing stands on the ground, is a sensible size and light to draw", () => {
  for (const [n, id, , row] of THINGS) { const parts = thingParts(n); assert.equal(parts.length, 1, id); const p = parts[0].positions; let lo = 9, hi = -9, wide = 0; for (let i = 0; i < p.length; i += 3) { lo = Math.min(lo, p[i + 1]); hi = Math.max(hi, p[i + 1]); wide = Math.max(wide, Math.abs(p[i]), Math.abs(p[i + 2])); assert.ok([p[i], p[i + 1], p[i + 2]].every(Number.isFinite)); }
    assert.ok(Math.abs(lo) < .01, `${id} starts at ${lo}`); assert.ok(hi > .7 && hi < 9.5, `${id} is ${hi} m tall`); assert.ok(wide < 1.6, `${id} is ${wide} m wide`); assert.ok(p.length / 9 < 400, `${id}: ${p.length / 9} triangles`); if (row) assert.equal(row, 3); assert.equal(parts[0].normals.length, p.length); assert.equal(parts[0].colors.length, p.length); }
  assert.deepEqual(thingParts(99), []); assert.equal(thingOf(99), null);
});

test("a fence joins on to the end of the last one, whichever way it runs", () => {
  for (const h of [0, 1.2, -2.5]) { const a = [10, 20, h, 4], ends = [1, -1].map(s => [10 + Math.cos(h) * 3 * s, 20 - Math.sin(h) * 3 * s]);
    for (const e of ends) { const s = snapRow(4, e[0] + .8, e[1] - .6, [a]); assert.ok(Math.hypot(s.x - e[0], s.z - e[1]) < 1e-9 && s.h === h); }
    const on = snapRow(4, 10 + Math.cos(h), 20 - Math.sin(h), [a]); assert.ok(Math.hypot(on.x - ends[0][0], on.z - ends[0][1]) < 1e-9, "tapped on the last one: goes on past its nearer end"); }
  assert.equal(snapRow(4, 20, 20, [[10, 20, 0, 4]]), null); assert.equal(snapRow(5, 13, 20, [[10, 20, 0, 4]]), null, "a hedge doesn't join a fence"); assert.equal(snapRow(1, 13, 20, [[10, 20, 0, 1]]), null, "benches don't join");
  assert.ok(snapRow(4, 12.6, 20, [[10, 20, 0, 4], [13, 20, 0, 4]]).x === 16, "a place that's taken is passed over");
});

test("a tap on a fence counts all along it", () => { const q = [0, 0, Math.PI / 2, 4]; assert.ok(onThing(q, 0, 1.4)); assert.ok(!onThing(q, 1.4, 0)); assert.ok(onThing([0, 0, 0, 1], .5, .5)); });

// a made-up stage: two trees in two sets of copies, two lights with their lamps, three poles with lines between the first two
function stage() {
  const copies = (name, parent, corners, at) => { const a = new Float32Array(at.length * 16); at.forEach(([x, y, z], i) => { a[i * 16] = a[i * 16 + 5] = a[i * 16 + 10] = a[i * 16 + 15] = 1; a.set([x, y, z], i * 16 + 12); }); return { name, parent: { name: parent }, isInstancedMesh: true, count: at.length, instanceMatrix: { array: a }, geometry: { attributes: { position: { count: corners } }, boundingBox: { max: { x: 1, y: 4, z: 1 } } } }; };
  const T = [[0, 1, 0], [9, 1, 0]], trees = [copies("tree-near", "trees", 294, T), copies("tree-far", "trees", 90, T)], lamps = [copies("", "landmarks", 4, [[22, 0, 0], [32, 0, 0]]), copies("", "landmarks", 96, [[20, 0, 0], [30, 0, 0]])];
  const v = [], pole = x => { for (let k = 0; k < 36; k++) v.push(x + Math.sin(k) * 0, k % 2 ? 9.2 : 0, 50); for (let k = 0; k < 120; k++) v.push(x, 8.5, 50); }, lines = (a, b) => { for (let k = 0; k < 72; k++) v.push(k % 2 ? a : b, 8.7, 50); }; pole(0); pole(40); lines(0, 40); pole(200);
  const pos = { array: new Float32Array(v), count: v.length / 3, getX: i => pos.array[i * 3], getY: i => pos.array[i * 3 + 1], getZ: i => pos.array[i * 3 + 2] }, P = { name: "power-poles", geometry: { attributes: { position: pos } } }, all = [...trees, ...lamps, P];
  return { trees: { group: { traverse: f => trees.forEach(f) } }, scene: { traverse: f => all.forEach(f) }, T: trees, lamps, pos };
}
test("a tree, a light and a pole come out whole, and go back as they were", () => {
  const s = stage(), was = s.pos.array.slice(), o = invOwn(s, () => 0); assert.deepEqual([o.trees.length, o.lights.length, o.poles.length], [2, 2, 3]); assert.deepEqual(o.poles.map(p => [Math.round(p.x), p.lines != null]), [[0, false], [40, true], [200, false]]);
  o.setGone({ trees: [[9.01, 0]], lights: [[30, 0]], poles: [[0.02, 50]] });
  for (const m of s.T) { assert.equal(m.instanceMatrix.array[0], 1); assert.equal(m.instanceMatrix.array[16], 0); } for (const m of s.lamps) { assert.equal(m.instanceMatrix.array[0], 1); assert.equal(m.instanceMatrix.array[16], 0); }
  const flat = (a, n) => { for (let i = a; i < a + n; i++) for (let k = 0; k < 3; k++) if (s.pos.array[i * 3 + k] !== s.pos.array[a * 3 + k]) return false; return true; };
  assert.ok(flat(0, 156)); assert.ok(!flat(156, 156)); assert.ok(flat(312, 72), "the lines to it go too");
  o.setGone({ trees: [], lights: [], poles: [] }); assert.deepEqual(s.pos.array, was); assert.equal(s.T[1].instanceMatrix.array[16], 1); assert.equal(s.T[1].instanceMatrix.array[28], 9);
});
