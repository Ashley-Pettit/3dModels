// Moorooka's shopfronts, brighter in the shade: node --test tools/test-inverloch-moorooka-shade.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = n => readFileSync(new URL("../" + n, import.meta.url), "utf8"), model = read("town3d/moorooka/moorooka-model.js"), app = read("app.html"), strip = read("town3d/moorooka-strip.mjs");
const fn = model.match(/\/\*anShade1\*\/(function anShade\(m,k\)\{.*\})\n/)?.[1];
test("the model has it, and every piece the town's given goes through it", () => { assert.ok(fn, "run tools/moorooka/shade_model.py"); assert.equal(model.split("new Qt(r,anShade(c,s.shade))").length, 2); assert.ok(model.split("#include <lights_fragment_end>").length > 3, "the shader still has the line it goes after"); });
test("only what asks for it changes, and only the sky's light, not the sun's", () => { const anShade = new Function(`${fn}; return anShade`)(), mat = () => ({ isMeshStandardMaterial: true }); for (const k of [undefined, 0, 1]) assert.deepEqual(anShade(mat(), k), mat()); assert.deepEqual(anShade({ isMeshBasicMaterial: true }, 2), { isMeshBasicMaterial: true });
  const m = anShade(mat(), 2), e = { fragmentShader: "a\n#include <lights_fragment_end>\nb" }; m.onBeforeCompile(e); assert.equal(e.fragmentShader, "a\n#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=2.00;\nb"); assert.equal(m.customProgramCacheKey(), "anShade2.00", "so its shader's its own, and the same one for every shop"); });
test("Beaudesert Road's shops and the other shopfronts get the same", () => { const k = +strip.match(/export const SHADE = ([\d.]+);/)[1]; assert.equal(k, 2); assert.ok(strip.includes("m.addParts(K.out.map(p => ({ shade: SHADE, ...p })))")); assert.equal(+app.match(/const shady = list => list\.map\(p => \(\{ shade: ([\d.]+), \.\.\.p \}\)\)/)[1], k); assert.equal(app.split("m.addParts(shady(parts.splice(0)))").length, 3); });
