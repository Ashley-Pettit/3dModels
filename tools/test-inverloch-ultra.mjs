// The two Ultras (Ash, 25 December 2026): Ultra with high quality shadows, which a phone can't have, and Ultra standard, with the lighter shadows
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const saved = (preset, phone, more = {}) => { const store = { "an3d-inv-graphics": JSON.stringify({ gv: 2, preset, frameTarget: 60, ...more }) }; const g = new Function("localStorage", "matchMedia", between("  const invGraphicsKey = ", "  // parts with shared points") + "return invGraphics;")({ getItem: k => store[k] ?? null, setItem: (k, v) => (store[k] = v) }, () => ({ matches: phone })); return { g, kept: JSON.parse(store["an3d-inv-graphics"]) }; };

test("a phone that was on Ultra is on Ultra standard now, and stays there; a computer keeps what it had", () => {
  const p = saved("ultra", true); assert.equal(p.g.preset, "ultra-standard"); assert.equal(p.kept.preset, "ultra-standard"); assert.equal(saved("ultra-standard", true).g.preset, "ultra-standard");
  assert.equal(saved("ultra", false).g.preset, "ultra"); assert.equal(saved("ultra-standard", false).g.preset, "ultra-standard"); for (const q of ["auto", "low", "medium", "high"]) for (const phone of [true, false]) assert.equal(saved(q, phone).g.preset, q); assert.equal(saved("nonsense", false).g.preset, "auto"); assert.equal(saved("ultra", true, { gv: 1 }).g.preset, "auto");
});
test("the list: both on a computer, by their names, and only Ultra standard on a phone", () => {
  const line = between("    const presets = lib.qualityPresets ?", "\n"), list = touch => new Function("lib", "touch", "invGraphicsPresets", line + "return presets;")({ qualityPresets: ["low", "medium", "high", "ultra"] }, touch, []);
  assert.deepEqual(list(false), ["auto", "low", "medium", "high", "ultra-standard", "ultra"]); assert.deepEqual(list(true), ["auto", "low", "medium", "high", "ultra-standard"]);
  const names = new Function(between("    const LV = [\"low\"", "\n") + "return PRESET_NAMES;")(); assert.deepEqual([names["ultra-standard"], names.ultra], ["Ultra standard", "Ultra with high quality shadows"]); for (const p of list(false)) assert.ok(names[p], p); assert.match(app, /T\.pair\.presets\.map\(p => \[p, T\.pair\.PRESET_NAMES\[p\]\]\)/);
});
test("Ultra standard is Ultra to the model, with Medium's shadows; the other one has half the points across it had (28 December 2026), and no small things' shadows", () => {
  const lock = between("    let lock = initialPreset === ", "\n"), of = p => new Function("initialPreset", lock + "return lock;")(p); assert.deepEqual(["auto", "high", "ultra-standard", "ultra"].map(of), [null, "high", "ultra", "ultra"]);
  const size = between("      globalThis.anUltraShadow = ", ";").split("= ").slice(1).join("= "), px = p => new Function("initialPreset", "lock", "return " + size)(p, of(p)); assert.deepEqual(["ultra-standard", "ultra", "high", "auto"].map(px), [1024, 2048, 0, 0]); assert.doesNotMatch(app, /anFineShadow =/);
  const model = read("town3d/" + app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]), e = model.slice(model.indexOf("let e=/*anGroundStep1*/"), model.indexOf("const n=", model.indexOf("let e=/*anGroundStep1*/"))), run = (quality, shadow, high = 0) => { globalThis.anGroundStep = 1; globalThis.anUltraShadow = shadow; globalThis.anHighShadow = high; try { return new Function("o0", e + "return e.shadow;").call({ quality }, { ultra: { shadow: 4096 }, high: { shadow: 2048 }, medium: { shadow: 1024 } }); } finally { delete globalThis.anGroundStep; delete globalThis.anUltraShadow; delete globalThis.anHighShadow; } };
  assert.deepEqual([run("ultra", 0), run("ultra", 2048), run("ultra", 1024), run("high", 0), run("high", 0, 1024), run("ultra", 2048, 1024), run("medium", 1024, 2048)], [4096, 2048, 1024, 2048, 1024, 2048, 1024], "run python3 tools/town/shadows.py"); assert.doesNotMatch(app, /initialPreset === "ultra"(?! && m)/, "what comes with Ultra comes with both: T.pair.lock");
});
