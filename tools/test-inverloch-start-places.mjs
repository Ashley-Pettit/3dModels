// The start card's places, each with its picture from the ground. Run: node --test tools/test-inverloch-start-places.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { SIGNS, NEAR } from "../town3d/inverloch-prime-signs.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = app.indexOf("  const START_SPOTS = "), to = app.indexOf("  const INV_NEW = [", from);
const { START_SPOTS, startSpots, spotTiles } = new Function(app.slice(from, to) + "; return { START_SPOTS, startSpots, spotTiles };")();

test("six places in Inverloch, the town centre first, each with a small picture", () => {
  assert.deepEqual(START_SPOTS.inv.map(s => s[0]), ["Town centre", "Boat ramp", "Eagles Nest", "Skate park", "Environment Centre", "House for sale"]);
  assert.equal(START_SPOTS.inv[0][2], null);  // (the town's own start)
  for (const [, pic, at] of START_SPOTS.inv) { const n = statSync(new URL(`../town3d/start/${pic}.webp`, import.meta.url)).size; assert.ok(n > 1000 && n < 16000, `${pic} ${n}`); if (at) assert.ok(at.length === 4 && at.every(Number.isFinite)); } });

test("Inverloch starts on foot facing the three signs, near enough to tap them", () => {
  const [, x, z, yaw] = app.match(/\n    inv: \{ lib: "InverlochModel"[\s\S]*?walkStart: \{ x: (\S+), z: (\S+), yaw: (\S+), pitch/).map(Number), [mx, mz] = SIGNS[1].at;
  assert.ok(Math.hypot(x - mx, z - mz) < NEAR); assert.ok(Math.abs(yaw - Math.atan2(x - mx, z - mz)) < .05);
  for (const q of SIGNS) assert.ok((x - q.at[0]) * q.face[0] + (z - q.at[1]) * q.face[1] > 5, `in front of ${q.id}`); });

test("somebody new starts on foot in Inverloch and in Sky view elsewhere, and what you picked last time has the say", () => {
  const i = app.indexOf("const startPref = ") + "const startPref = ".length, pref = (place, kept, role = "", restored = false, walk = true) => new Function("ls", "T", "townRole", `return (${app.slice(i, app.indexOf("; },", i) + 3)})();`)(() => kept, { restored, walk, cfg: { place } }, () => role);
  assert.equal(pref("inv", null), "explore"); for (const p of ["moo", "logan"]) assert.equal(pref(p, null), "free", p);
  for (const p of ["inv", "moo", "logan"]) { assert.equal(pref(p, "free"), "free", p); assert.equal(pref(p, "explore"), "explore", p); assert.equal(pref(p, null, "worker"), "free", p); assert.equal(pref(p, null, "", true, false), "free", p); } });

test("six in Moorooka, the vet first, each with a small picture", () => {
  assert.deepEqual(START_SPOTS.moo.map(s => s[0]), ["The vet", "The shops", "Woolworths", "Skate park", "Pegg's Park", "Magic Mile"]);
  assert.equal(START_SPOTS.moo[0][2], null);
  for (const [, pic, at] of START_SPOTS.moo) { const n = statSync(new URL(`../town3d/moorooka/start/${pic}.webp`, import.meta.url)).size; assert.ok(n > 1000 && n < 16000, `${pic} ${n}`); if (at) assert.ok(at.length === 4 && at.every(Number.isFinite)); } });

test("a town with no places has no picker", () => { assert.equal(startSpots({ cfg: { place: "logan" } }).length, 0); assert.equal(spotTiles({ cfg: { place: "logan" } }, null, () => {}), null); });

test("on the start card and in Settings, and never in the middle of a race or Escape Artist", () => {
  assert.match(app, /card\.append\(el\("p", "bs-wel-lbl", "Where to start"\), seg3\)/); assert.match(app, /grp\("spots", "Go to a place", \[spotTiles\(T, undefined,/); assert.match(app, /T\.startAt = \(at, free\) => \{ if \(T\.race\?\.active\?\.\(\) \|\| T\.tag\?\.active\?\.\(\)\) return false;/); });
