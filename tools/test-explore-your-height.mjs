// Your height (Ash, 31 December 2026: "Set default height to 1.8m", "Wipe preferences force 1.8m if player changes save to browser storage and use that")
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const file of ["app.html", "beta/app.html"]) {
  const app = readFileSync(new URL("../" + file, import.meta.url), "utf8"), line = app.split("\n").find(l => l.includes("function townEyeHeight()"));
  const phone = kept => { const store = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); }, removeItem: k => { delete kept[k]; } }; return new Function("localStorage", line + "\nreturn townEyeHeight;")(store); };
  test(`${file}: everybody starts at 1.8 m, and what was picked before is thrown away`, () => {
    assert.equal(phone({})(), 1.8); const kept = { "an3d-height": "2.2", "an3d-height-2": "2.4", "an-player": "Tom" }; assert.equal(phone(kept)(), 1.8); assert.deepEqual(kept, { "an-player": "Tom" }, "and nothing else is"); });
  test(`${file}: one picked in Settings from now on is kept in the browser and used`, () => {
    const slide = app.split("\n").find(l => l.includes("htIn.oninput = ")), kept = {}, F = { walk: () => 0, eye: 1.8 }, htIn = { value: "1.5" }, htOut = {};
    new Function("htIn", "htOut", "localStorage", "BS", slide)(htIn, htOut, { setItem: (k, v) => { kept[k] = v; } }, { fly: F }); htIn.oninput();
    assert.equal(F.eye, 1.5, "there and then"); assert.equal(htOut.textContent, "1.5 m"); const again = phone(kept); assert.equal(again(), 1.5, "and next time"); assert.equal(again(), 1.5);
    for (const [v, want] of [["9", 2.4], ["0.2", 1], ["tall", 1.8]]) assert.equal(phone({ "an3d-height-3": v })(), want); });
}
test("a phone that won't keep anything still starts at 1.8", () => { const line = readFileSync(new URL("../app.html", import.meta.url), "utf8").split("\n").find(l => l.includes("function townEyeHeight()")); assert.equal(new Function("localStorage", line + "\nreturn townEyeHeight();")({ getItem() { throw new Error("no"); } }), 1.8); });
