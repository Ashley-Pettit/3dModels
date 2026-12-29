// Moorooka's two Highs (Ash, 25 December 2026, of Inverloch's two Ultras: "Do the same thing for shadows"): High with high quality shadows is High as it was, for computers only, and High standard has Medium's
// lighter ones. (Named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const LV = ["low", "medium", "high"], NAMES = { low: "Low", medium: "Medium", high: "High" }, code = between("    const twoHighs = ", "    const manual = !!lock;");
const town = (place, touch, lock = null, std) => new Function("cfg", "touch", "lock", "seen", "LV", "NAMES", code + "return { light, nameOf, choices, set: v => { lock = v; } };")({ place }, touch, lock, { std }, LV, NAMES);
const shadow = (place, touch, lock, std, q) => { const T = town(place, touch, lock, std); return new Function("q", "light", "graphics", "touch", between("      globalThis.anHighShadow = ", ";").replace("globalThis.anHighShadow =", "return ") + ";")(q, T.light, place === "inv" ? {} : null, touch); };

test("the list: both Highs on a computer, only High standard on a phone, and Logan's as it was", () => {
  assert.deepEqual(town("moo", false).choices.map(c => c[1]), ["Auto", "Low", "Medium", "High standard", "High with high quality shadows"]); assert.deepEqual(town("moo", true).choices.map(c => c[0]), ["auto", "low", "medium", "high-standard"]);
  for (const touch of [true, false]) assert.deepEqual(town("logan", touch).choices, [["auto", "Auto"], ["low", "Low"], ["medium", "Medium"], ["high", "High"]]); assert.match(app, /for \(const \[v, n\] of P\.choices\) select\.add\(new Option\(n, v\)\);/); });

test("a phone fixed on High has the lighter shadows, whatever it had saved; a computer has what was picked, and Auto's High is as it was", () => {
  assert.deepEqual([shadow("moo", true, "high"), shadow("moo", true, "high", true), shadow("moo", false, "high", true), shadow("moo", false, "high"), shadow("moo", false, null, true), shadow("logan", true, "high", true)], [1024, 1024, 1024, 0, 0, 0]);
  assert.deepEqual([shadow("inv", false, "high"), shadow("inv", false, null), shadow("inv", true, "high")], [1024, 1024, 1024], "Inverloch's High has Medium's shadows, Auto's too (28 December 2026), and a phone's since Auto goes to High there (30 December)");
  assert.deepEqual([town("moo", false, "high", true).nameOf("high"), town("moo", false, "high").nameOf("high"), town("moo", false).nameOf("high"), town("moo", false, "high", true).nameOf("medium")], ["High standard", "High with high quality shadows", "High", "Medium"]); });

test("the model makes its shadows the size it's told, on High only, and draws them over Medium's shorter reach", () => { const M = read("town3d/moorooka/moorooka-model.js"), i = M.indexOf('n=e==="high"&&globalThis.anHighShadow'), line = M.slice(i, M.indexOf(";", i)); assert.ok(i > 0, "run python3 tools/town/shadows.py");
  const size = (e, told) => { globalThis.anHighShadow = told; try { return new Function("e", "c_", "let n;" + line + ";return n.shadow;")(e, { high: { shadow: 2048 }, medium: { shadow: 1024 }, low: { shadow: 0 } }); } finally { delete globalThis.anHighShadow; } };
  assert.deepEqual([size("high", 0), size("high", 1024), size("medium", 1024), size("low", 1024)], [2048, 1024, 1024, 0]); assert.ok(M.includes("this.sun.shadow.mapSize.x<2048?55:90")); });

test("from one High to the other there and then: the shadows' picture is made again at its new size, and nothing else", async () => { const body = between("    const sunSize = () => ", "    // what Settings says: the level showing"), log = [], sun = { isDirectionalLight: true, castShadow: true, shadow: { mapSize: { x: 2048, set(w) { this.x = w; } }, map: { dispose() { log.push("let go"); } } } };
  const S = new Function("touch", "sun", "log", `let lock = null; const seen = {}, cfg = { place: "moo" }, LV = ["low", "medium", "high"], NAMES = {}, motion = [], loganPhone = false, mooPhone = false, currentTown = () => true, save = o => Object.assign(seen, o), fullSharp = () => {}, inPlace = () => false, changeQuality = async q => { log.push("built " + q); return true; };
    let activeQuality = "high", pendingQuality = null, settledAt = 0; const cur = { lgDebug: () => ({ scene: { traverse: f => f(sun) }, renderer: { shadowMap: {} } }) };\n${code}\n${body}\nreturn { setGraphics, light, seen, get lock() { return lock; } };`)(false, sun, log);
  await S.setGraphics("high-standard"); assert.deepEqual([S.lock, S.seen.std, sun.shadow.mapSize.x, sun.shadow.map], ["high", true, 1024, null]); assert.deepEqual(log, ["let go"]);
  await S.setGraphics("high"); assert.deepEqual([S.lock, S.seen.std, sun.shadow.mapSize.x], ["high", undefined, 2048]); await S.setGraphics("high-standard"); await S.setGraphics("auto"); assert.deepEqual([S.lock, sun.shadow.mapSize.x], [null, 2048]); assert.ok(!log.some(l => l.startsWith("built"))); });
