// Moorooka's groundwork: the versions on its map, and the concrete with no curly lines (tools/moorooka/groundwork.py, versions.py).
// (Moorooka's: only names that start test-inverloch- are run by the pull request check.)
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const file = p => readFileSync(new URL("../" + p, import.meta.url)), read = p => file(p).toString("utf8");
const app = read("app.html"), model = read("town3d/moorooka/moorooka-model.js"), line = app.match(/^    moo: \{ lib: "MoorookaModel".*$/m)[0];
const between = (s, a, b) => { const i = s.indexOf(a); assert.ok(i >= 0 && s.indexOf(a, i + 1) < 0, "there once: " + a); return s.slice(i + a.length, s.indexOf(b, i + a.length)); };

test("the map, the heights and the ground pictures are asked for by their own versions", () => {
  for (const name of ["town.json", "height.png", "ground.webp", "ground-1k.webp"]) {
    const v = createHash("sha256").update(file("town3d/moorooka/" + name)).digest("hex").slice(0, 8);
    assert.ok(line.includes(`"${name}?v=${v}"`), `${name} has changed: run python3 tools/moorooka/versions.py`);
  }
  // the model takes them, and still finds its sharp ground, its yards and its floods
  assert.equal(model.split('function gv(i,t){const e=typeof t.assets=="string"?t.assets:t.assets&&t.assets.base||null;').length, 2);
  assert.match(app, /cfg\.place === "moo" \? \{ base: cfg\.assets, town: cfg\.assets \+ cfg\.pre\[0\], height: cfg\.assets \+ cfg\.pre\[1\], ground: /);
});

test("no curly lines in the concrete, and the road keeps its own", () => {
  const road = between(model, "// asphalt: stains, fine aggregate, and here and there a crack", "// concrete: "), slab = between(model, "// concrete: ", "// everything else (garden beds, bare earth)");
  assert.equal(road.split("crack").length - 1, 3); assert.ok(slab.includes("col[2] = ") && !slab.includes("crack"));
});

test("the flicker tools can still find what they change in Moorooka's page and model", () => {
  for (const tool of ["poke.js", "doubles.js"]) { const s = read("tools/flicker/" + tool); assert.ok(s.includes("/^(inverloch|moorooka)$/"));
    for (const [text, where] of [["if(!g||!g.isBufferGeometry||g.userData.keepArrays)return;", model], ["const BS = { B: null", app], ["const free = function () { this.array = null; };", app]]) { assert.ok(s.includes(text), tool + ": " + text); assert.ok(where.includes(text), "gone from the town: " + text); } }
});
