// The view doesn't hop when you're helped round something on foot, and goes back behind a car gently (all three towns). Ash, 28 December 2026: "there are issues with the camera viewport jumping around".
// Run with node --test tools/test-inverloch-steady-view.mjs
import test from "node:test"; import assert from "node:assert/strict"; import vm from "node:vm"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const code = cut("  function bsUnstick(F, dx, dz)", "  function bsFlyTick(dt)") + cut("  function bsSteady(F, to, jump, dt)", "  function bsStrike()");
// a fence along z = 0 that you're on the south side of, pushing north into it: free(x, z) is anywhere 35 cm clear of it
const world = () => { let now = 1000; const fence = { depth: (x, z, a, b, r) => Math.max(0, r - Math.abs(z)) }, env = { BS: { town: { invStatic: fence } }, performance: { now: () => now }, bsClamp: (v, a, b) => Math.min(b, Math.max(a, v)), bsIndoors: () => false, Math }; const G = vm.runInNewContext(`${code}; ({ bsUnstick, bsGlide, bsSettle, bsSteady, bsFeet, GLIDE })`, env); return { ...G, tick: ms => (now += ms) }; };

test("helped along a fence, you're moved half a metre at once, and the view goes there smoothly", () => {
  const W = world(), F = { pos: { x: 0, z: .36 }, room: 1 }, seen = []; let x = 0, most = 0; for (let f = 0; f < 240; f++) { if (f % 21 === 20) { const was = F.pos.x; W.bsUnstick(F, 0, -1); assert.ok(Math.abs(Math.abs(F.pos.x - was) - .5) < .001, "still half a metre, still sideways"); } const [gx, gz] = W.bsGlide(F), at = F.pos.x + gx; seen.push(at); if (f) most = Math.max(most, Math.abs(at - x)); x = at; assert.ok(Math.abs(gz) < .01); W.tick(1000 / 60); }
  assert.ok(most < .04, `the most it moves in one frame is ${(most * 100).toFixed(1)} cm (it was 50)`); assert.ok(Math.abs(seen.at(-1)) > 4, "and it gets along the fence as quickly as it did"); W.tick(400); assert.deepEqual([...W.bsGlide(F)], [0, 0]); assert.equal(F.glide, null); });

test("two steps close together don't make it jump either", () => { const W = world(), F = { pos: { x: 0, z: .36 }, room: 1 }; W.bsUnstick(F, 0, -1); W.tick(120); const a = F.pos.x + W.bsGlide(F)[0]; W.bsUnstick(F, 0, -1); const b = F.pos.x + W.bsGlide(F)[0]; assert.ok(Math.abs(a - b) < 1e-9); });

test("the view goes back behind a car without a jolt, at any speed of frame, and stops the moment you look round yourself", () => {
  for (const fps of [20, 60, 144]) { const W = world(), S = {}, off = [Math.PI * .95, .3], dt = 1 / fps; let prev = off[0], rate = 0, jolt = 0, t = 0; while (Math.abs(off[0]) > .02 && t < 9) { W.bsSettle(S, off, dt, true, false); const r = (prev - off[0]) / dt; jolt = Math.max(jolt, Math.abs(r - rate)); rate = r; prev = off[0]; t += dt; assert.ok(r >= -1e-9 && r < 1.95, `${(r * 57.3).toFixed(0)} degrees a second`); }
    assert.ok(t > 1.5 && t < 5, `there in ${t.toFixed(1)} s at ${fps} frames a second`); assert.ok(jolt < (fps < 30 ? .35 : .15), `its speed changes by ${jolt.toFixed(2)} at most between frames`); assert.ok(Math.abs(off[1]) < .03); }
  { const W = world(), S = {}, off = [1, 0]; for (let i = 0; i < 60; i++) W.bsSettle(S, off, 1 / 60, true, false); const at = off[0]; W.bsSettle(S, off, 1 / 60, true, true); assert.equal(off[0], at); assert.equal(S.k, 0); }
  // stop and start at a crawl: it eases off and on again, where it only went in the frames you were moving
  { const W = world(), S = {}, off = [2, 0]; let prev = 2, rate = 0, jolt = 0; for (let i = 0; i < 400; i++) { W.bsSettle(S, off, 1 / 60, i % 30 < 15, false); const r = (prev - off[0]) * 60; jolt = Math.max(jolt, Math.abs(r - rate)); rate = r; prev = off[0]; } assert.ok(jolt < .2, `${jolt.toFixed(2)}`); } });

test("zoomed out, you and the view go up a kerb and over a gap in the ground as gently as your eyes do", () => {
  // Williams Street, as measured: 30 cm up, a gap 6 cm wide with nothing in it, then 39 cm up. Walked over at 5 m/s, every way a frame can fall on the gap
  for (let start = 0; start < 10; start++) { const W = world(), ground = (x, z) => 20 + (z > 0 && z < 4 ? .3 : z >= 4.06 ? .39 : 0), F = { pos: { x: 0, y: 21.9, z: -2 + start * .0085 }, eye: 1.9 }; let was = null, raw = null, most = 0, rawMost = 0;
    for (let f = 0; f < 420; f++) { F.pos.z += 5 / 60; const g = ground(0, F.pos.z); W.bsSteady(F, g + F.eye, 0, 1 / 60); const y = W.bsFeet(F, ground); if (was != null) { most = Math.max(most, Math.abs(y - was)); rawMost = Math.max(rawMost, Math.abs(g - raw)); } was = y; raw = g; assert.ok(Math.abs(y - (F.pos.y - F.eye)) < 1e-9, "you're drawn right under your eyes"); }
    assert.ok(rawMost > .29 && most < .05, `up or down ${(most * 100).toFixed(1)} cm at most in a frame, where the ground goes ${(rawMost * 100).toFixed(0)}`); assert.ok(Math.abs(was - 20.39) < .01, "and it gets to the top"); }
  const W = world(); assert.equal(W.bsFeet({ pos: { x: 0, y: 0, z: 0 } }, () => 7), 7, "before you've taken a step, the ground itself"); });

test("both views on foot go by it, and nothing else about walking does", () => {
  assert.match(app, /const g = F\.glide && T\.walk && !F\.drive \? bsGlide\(F\) : STILL; m\.setCamera\(F\.pos\.x \+ g\[0\], F\.pos\.y, F\.pos\.z \+ g\[1\]/); assert.match(app, /g = bsGlide\(F\), x = F\.pos\.x \+ g\[0\], z = F\.pos\.z \+ g\[1\], y = bsFeet\(F, ground\)/); assert.match(app, /d < dist \|\| now - outAt < 900 \? 6 : 2/); assert.equal(app.match(/F\.glide\b/g).length, 4); assert.match(app, /bsSettle\(settle, off, dt, idle > \(veh === "drone" \? 0\.15 : 1\.2\) && o\.v > \(settle\.k \? 0\.3 : 1\)/); });
