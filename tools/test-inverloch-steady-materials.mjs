// Nothing in Inverloch has three.js look its shader up again on every frame (30 December 2026, from the crash file of Ash's PC in the middle of Escape Artist: "I care about making the game stable").
// The patch is tools/town/steady_materials.py. node --test tools/test-inverloch-steady-materials.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), model = read("town3d/inverloch-model-v78-13cee243.js");

test("the model holds the patch", () => { assert.match(execFileSync("python3", [new URL("town/steady_materials.py", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /keeps its materials steady/); });

test("nothing see-through of the model's own is drawn from both sides in two goes: three.js changes the material over and back for that, every frame", () => {
  const made = [...model.matchAll(/\{[^{}]*(?:\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}[^{}]*)*\}/g)].map(m => m[0]).filter(s => /transparent:!0/.test(s) && /side:be\b/.test(s) && s.length < 1500);
  assert.ok(made.length >= 3, `${made.length} found`); for (const s of made) assert.match(s, /forceSinglePass[:=]!0/, s.slice(0, 200)); });

test("a see-through shape has both its sides in it: the far ones first, turned about and facing the other way, then as it was", () => {
  class Attr { constructor(array, itemSize, normalized) { Object.assign(this, { array, itemSize, normalized, count: array.length / itemSize }); } }
  class Geo { attributes = {}; index = null; setAttribute(k, a) { this.attributes[k] = a; } setIndex(a) { this.index = a; } }
  const code = model.match(/function anBoth\(g\)\{.*\}\n/)[0], both = new Function("ze", "Ie", code + "return anBoth")(Geo, Attr);
  const shape = index => { const g = new Geo(); g.setAttribute("position", new Attr(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 2, 0, 0, 2, 1, 0]), 3)); g.setAttribute("normal", new Attr(new Float32Array(Array(6).fill([0, 0, 1]).flat()), 3)); g.setAttribute("color", new Attr(new Uint8Array(18).map((_, i) => i), 3, true)); if (index) g.setIndex(new Attr(new Uint16Array(index), 1)); return g; };
  for (const index of [null, [0, 1, 2, 2, 1, 3]]) { const g = shape(index), was = index || [0, 1, 2, 3, 4, 5], b = both(g), I = [...b.index.array], n = was.length;
    assert.equal(b.attributes.position.count, 12); assert.equal(I.length, 2 * n); assert.deepEqual(I.slice(n), was.map(v => v + 6), "as it was, last");
    for (let i = 0; i < n; i += 3) assert.deepEqual(I.slice(i, i + 3), [was[i], was[i + 2], was[i + 1]], "the other way round, first");
    assert.deepEqual([...b.attributes.normal.array.slice(0, 18)].map(v => v + 0), Array(6).fill([0, 0, -1]).flat()); assert.deepEqual([...b.attributes.normal.array.slice(18)], [...g.attributes.normal.array]);
    const c = b.attributes.color; assert.ok(c.array instanceof Uint8Array && c.normalized); assert.deepEqual([...c.array.slice(0, 18)], [...c.array.slice(18)]); } });

test("a piece the app changes, or that lies on the ground, keeps its own shape and is drawn once", () => { assert.ok(model.includes("anB=anT&&!r.onMesh&&!r.onGround&&!r.roadOverlay")); assert.ok(model.includes("forceSinglePass:anT,")); });

test("one paint and one shadow material for each way of drawing: by itself, as one of many, and as one of many with a colour each", () => {
  const code = /new je\(([\w$.?:()]+),this\.carMat,/g, left = [...model.matchAll(code)].length; assert.equal(left, 4, "only the parked cars' own, which are given theirs on the next line");
  assert.ok(model.includes("h.material=f.material=p.material=this.carMatC,u.material=this.carMatI,")); assert.ok(model.includes("L.isInstancedMesh?L.instanceColor?anDepthC:anDepthI:a,")); });
