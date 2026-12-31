// Inverloch on a computer opens straight on the level Auto settled on last time, not on Low with High built beside it once you're playing (28 December 2026)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const code = between("    const target = manual ?", "    // Inverloch's ground is measured every 10 m"), LV = ["low", "medium", "high"];
// what it opens on, then what it's headed for
const opens = ({ place = "inv", touch = false, straight = false, lock = null, best = touch ? "medium" : "high", seen = {} }) => { const clamp = q => LV[Math.min(LV.indexOf(q), LV.indexOf(best))];
  return new Function("manual", "lock", "known", "best", "seen", "graphics", "touch", "loganPhone", "mooPhone", "straight", code + "return [first, target];")(!!lock, lock, LV.includes(seen.aq) ? clamp(seen.aq) : null, best, seen, place === "inv" ? {} : null, touch, place === "logan" && touch, place === "moo" && touch, straight); };

test("a computer Auto settled on High opens on High, however long High took to build", () => {
  for (const ms of [1762, 7073, 110936]) assert.deepEqual(opens({ seen: { q: "high", ms, aq: "high" } }), ["high", "high"]); assert.deepEqual(opens({ seen: { aq: "medium", q: "high", ms: 7073 } }), ["medium", "medium"]); assert.deepEqual(opens({ seen: { aq: "low" } }), ["low", "low"]);
});
test("a first visit, and one that closed before High had kept up, still open light", () => { assert.deepEqual(opens({}), ["low", "high"]); assert.deepEqual(opens({ seen: { q: "high", ms: 7073 } }), ["low", "high"]); });
test("a fixed level, a phone and the other towns are as they were", () => {
  assert.deepEqual(opens({ lock: "ultra" }), ["ultra", "ultra"]); assert.deepEqual(opens({ touch: true, seen: { q: "medium", ms: 7000, aq: "medium" } }), ["low", "medium"]); assert.deepEqual(opens({ touch: true, seen: { q: "medium", ms: 3000, aq: "medium" } }), ["medium", "medium"]);
  const newer = { touch: true, straight: true }; assert.deepEqual(opens(newer), ["medium", "medium"], "a newer iPhone is built on Medium, once"); assert.deepEqual(opens({ ...newer, seen: { q: "high", ms: 30000, aq: "high" } }), ["medium", "medium"]); assert.deepEqual(opens({ ...newer, seen: { aq: "low" } }), ["low", "low"]);
  for (const place of ["moo", "logan"]) { assert.deepEqual(opens({ place, seen: { q: "high", ms: 7000, aq: "high" } }), ["low", "high"]); assert.deepEqual(opens({ place, seen: { q: "high", ms: 3000, aq: "high" } }), ["high", "high"]); }
});
