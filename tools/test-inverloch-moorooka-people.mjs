// People out walking in Moorooka (tools/walkers/): down the middle of the footpath
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), model = read("town3d/moorooka/moorooka-model.js"), town = JSON.parse(read("town3d/moorooka/town.json"));

test("people walk down the middle of a footpath, and 1.1 m out where the shops are paved to the wall", () => {
  // (a side of a street's number is how far the middle of its footpath is from the kerb; they walked 1.1 m further out than that, on the grass)
  const [, out] = model.match(/const A=p\.width\/2\+_\+\((.*?)\);E\[b\*2\]=/), more = new Function("g", "S", "return " + out);
  assert.equal(more([31, 0], 1), 0); assert.equal(more([0, 31], -1), 0); assert.equal(more([31, 0], -1), 1.1); assert.equal(more(undefined, 1), 1.1);
  // which side is which: the first number is the side the model has as 1, the second as -1
  assert.match(model, /v=g\?\[\[1,g\[0\]>0\?g\[0\]\/10:p\.cls<=2\?\.5:-1\],\[-1,g\[1\]>0\?g\[1\]\/10:p\.cls<=2\?\.5:-1\]\]/);
});

test("the numbers are the middle of a path 1.4 m wide: its near edge is never over the kerb", () => {
  const all = Object.values(town.footpaths).flat().filter(v => v > 0); assert.ok(all.length > 500, "most streets have one");
  assert.ok(all.filter(v => v / 10 < 0.7).length < all.length * 0.02, "a path that starts in the road");
});
