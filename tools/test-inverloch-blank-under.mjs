// The screen under a town is blank (Ash, 27 December 2026, of the "old Awesome News weather screen that sits underneath every town": "Make this a blank screen to avoid
// loading unnecessary stuff"): no forecast card, no 3D canvas of its own and no weather scenes, and a town that can't start goes back to the picker and says why.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8").split("\n");
const BEGIN = "    // BEGIN WEATHER_SCENES", END = "    // END WEATHER_SCENES";
let inside = false; const scenes = [], rest = [];
for (const l of app) { if (l === BEGIN) { assert.ok(!inside, "BEGIN twice"); inside = true; } (inside ? scenes : rest).push(l); if (l === END) { assert.ok(inside, "END with no BEGIN"); inside = false; } }
const code = rest.map(l => l.replace(/(^|\s)\/\/ .*$/, "")).join("\n"), old = scenes.join("\n");

test("each lot of weather scenes is marked, and only built when the site has news", () => {
  assert.equal(inside, false);
  const at = app.flatMap((l, i) => l === BEGIN ? [i] : []);
  assert.ok(at.length >= 5, `${at.length} lots`);
  for (const i of at) assert.match(app[i - 1], /^ {4}if \(!NO_NEWS\) \{/, `line ${i}: ${app[i - 1]}`);
});

test("nothing a town uses is started in a scene that isn't built", () => {
  // (Inverloch's flags were: the list began in the surf beach's scene, and the town centre added its own to it)
  const made = new Set([...code.matchAll(/\bW\.(\w+) = /g)].map(m => m[1]));
  for (const [, k] of code.matchAll(/\bW\.(\w+)\.push\(/g)) assert.ok(made.has(k), `W.${k} is added to, but only begun in a weather scene`);
});

test("no forecast card, no second 3D canvas, no message about a 3D sky", () => {
  assert.match(code, /if \(!NO_NEWS\) bsHUD\(\);/);
  assert.match(code, /if \(NO_NEWS\) \{ canvas\.width = canvas\.height = 1; renderer = \{/);
  assert.ok(!/3D sky can't draw|bsNoGl/.test(code), "the old message is back");
  assert.match(old, /W\.cloudU = /); assert.match(old, /W\.mooBowls = /);  // (the marks are round the right things)
  assert.ok(!/W\.invTG = |W\.invClock = |W\.invSpot = /.test(old));  // (Inverloch's town centre, which its model copies, is still built)
});

test("a town that can't start goes back to the picker, with why", () => {
  assert.match(code, /if \(\/webgl\/i\.test\(msg\)\) msg = NO_3D;/);
  assert.match(code, /function townNoStart\(msg\) \{ BS\.pickNote = msg;/);
  assert.match(code, /class="tp-note" role="alert">\$\{esc\(BS\.pickNote\)\}/);
});
