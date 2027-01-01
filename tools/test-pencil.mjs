// The pencil (construction worker's tools): a close button of its own, and a road with no white lines. Run: node --test tools/test-pencil.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");

test("the tools close themselves, and the pencil is out of sight while they're open", () => {
  assert.match(app, /id="bsAdminX" aria-label="Stop editing"/); assert.match(app, /body\.bsadmin \.bs-fly-x\.bs-edit \{ display: none; \}/); assert.match(app, /b\.id === "bsAdminX"\) \{ btn\.click\(\)/); });

test("a road with no lines keeps its mark, and only a road can have it", () => {
  const src = app.slice(app.indexOf("    const tidy = o => {", app.indexOf("function townAdmin(")), app.indexOf("    let mine = blank(), pub"));
  const tidy = new Function("GONE_N", "r2", "blank", src + "; return tidy;")({}, v => Math.round(v * 100) / 100, () => ({ v: 1, paint: [], gone: {} }));
  const p = [0, 0, 20, 0], out = tidy({ paint: [{ k: 2, w: 6.5, p }, { k: 2, w: 6.5, p, n: 1 }, { k: 3, w: 1.5, p, n: 1 }] }).paint;
  assert.deepEqual(out.map(s => s.n), [undefined, 1, undefined]); assert.match(app, /if \(st\.k === 2 && !st\.n && w >= 6/); });

// (Day or Night went in above it: Ash, 1 January 2027, "Add a toggle in settings at the top for day or night")
test("Your character is the first section in Settings, and the mouse controls are called Use mouse", () => {
  assert.match(app, /meBox\.append\(head, \.\.\.\[sky, grp\("you", "Your character", \[as, you, ht\]\)/); assert.match(app, /opt\(true, "Use mouse"/); assert.match(app, /\["gmaps", "Use mouse"\]/); });
