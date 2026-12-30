// The Move stick and Chat, on a phone held upright (Ash, 30 December 2026: "Move the joystick more left. Too close to chat"): node --test tools/test-stick-clear-of-chat.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), num = re => { const m = re.exec(app); assert.ok(m, String(re)); return Number(m[1]); };
const upright = /@media \(pointer: coarse\) and \(orientation: portrait\) and \(max-width: 500px\) \{ html:not\(\.inapp\) body \{ --jl: max\((\d+)px/, facebook = /html\.inapp \.bs-joy\[data-joy="move"\] \{ left: (\d+)px; \}/;
const mid = (w, extra) => (18 + 132 + w - 18 - 76) / 2 + extra;  // --mid, the middle of Chat, on foot and driving

test("there's room between the stick and Chat on every size of iPhone, in Facebook's browser as well", () => {
  assert.match(app, /body:is\(\.bswalk, \.bsdrive\) \{ --mid: calc\(\(max\(18px, env\(safe-area-inset-left\)\) \+ 132px \+ 100% - max\(18px, env\(safe-area-inset-right\)\) - 76px\) \/ 2\); \}/);
  const near = num(upright), fb = num(facebook), more = num(/- 76px\) \/ 2 \+ (\d+)px\); \}/);
  for (const w of [375, 390, 393, 402, 430, 440]) { assert.ok(mid(w, 0) - 32 - (near + 132) >= 40, `${w}`); assert.ok(mid(w, more) - 32 - (fb + 132) >= 20, `${w} in Facebook's browser`); } });

test("in Facebook's browser the stick's still well in from the edge, where a swipe closes the page", () => assert.ok(num(facebook) >= 36));

test("Sky view's stick is where Move is, so it doesn't hop as you go up", () => assert.equal(app.match(/left: var\(--jl, max\(18px, env\(safe-area-inset-left\)\)\)/g).length, 2));
