// The view starts behind a car as you get in, whichever way you were looking (all three towns). Ash, 2 January 2027: "when I first get in a car, it should set the camera to behind the car".
// Run with node --test tools/test-explore-view-behind-car.mjs
import test from "node:test"; import assert from "node:assert/strict"; import vm from "node:vm"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), line = /\n {6}(off = veh === "car" \?[^\n]*)\n {6}idle = 0; camSet = 0; last = /.exec(app)?.[1];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), bsClamp = (v, a, b) => Math.min(b, Math.max(a, v));
// got into something that faces h, looking yaw and pitch: which way the view then looks, from the way the thing faces (0 is straight over it from behind), and how far up or down it's been turned
const into = (veh, h, yaw, pitch, place = "inv") => { const G = { veh, camYaw: h + Math.PI, off: null, place, F: { yaw, pitch }, wrap, bsClamp, Math }; vm.runInNewContext(line, G); const at = G.camYaw + G.off[0]; return [wrap(Math.atan2(-Math.sin(at), -Math.cos(at)) - h), G.off[1]]; };

test("whichever way you were looking, you start behind what you drive, looking the way it faces", () => { assert.ok(line);
  for (const place of ["inv", "moo", "logan"]) for (const h of [0, 1, 2.5, -3]) for (const yaw of [-3, -1.5, 0, 1.5, 3]) for (const pitch of [-1.2, 0, .5]) { const [round, up] = into("car", h, yaw, pitch, place); assert.ok(Math.abs(round) < 1e-9, `${round}`); assert.equal(up, 0); } });

test("a plane, a ride, the drone and the animals start the way you were looking, as they did", () => {
  for (const veh of ["plane", "ride", "drone", "animal", "possum", "pigeon"]) { const [round, up] = into(veh, 0, 1, -.1); assert.ok(Math.abs(round - wrap(1 + Math.PI)) < 1e-9); assert.ok(Math.abs(up - .1) < 1e-9); } });

test("a race's grid and Escape Artist's police car still have their own view, set after it", () => { assert.match(app, /C\.camReset = \(\) => \{ const o = veh === "car" \? car : null; if \(!o\) return; camYaw = o\.h \+ Math\.PI; off = \[0, -0\.1\];/); assert.match(app, /car\?\.own !== G\) return false; C\.camReset\(\); return true; \};/); });
