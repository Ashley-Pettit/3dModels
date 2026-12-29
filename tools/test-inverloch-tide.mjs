// Inverloch's real tide: node --test tools/test-inverloch-tide.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HIGH, LOW, STEP, followTide, height, level, next, say } from "../town3d/inverloch-tide.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), at = (d, h, m) => Date.UTC(2026, 11, d, h - 11, m);  // (December in Inverloch: daylight time)
// high and low waters published for Inverloch: day, hour, minute, metres
const SAID = [[23, 4, 37, 1.27], [23, 10, 22, 2.09], [23, 16, 53, .29], [24, 0, 9, 2.52], [25, 7, 0, 1.15], [25, 12, 40, 2.17], [26, 20, 0, .12], [28, 3, 51, 2.82], [28, 9, 48, .75], [29, 16, 42, 2.46], [29, 22, 44, .34]];

test("it's within half an hour and 25 cm of the published tides", () => {
  for (const [d, h, m, v] of SAID) { const t = at(d, h, m), q = next(t - 90 * 6e4); assert.ok(Math.abs(height(t) - v) < .25, `${d} ${h}:${m}: ${height(t).toFixed(2)} for ${v}`); assert.ok(Math.abs(q.ms - t) < 30 * 6e4, `${d} ${h}:${m}: ${Math.round((q.ms - t) / 6e4)} minutes out`); assert.equal(q.high, v > 1.6); }
});
test("years from now it's still a tide: two highs and two lows a day, between sensible heights", () => {
  for (const y of [2027, 2031, 2040]) { let t = Date.UTC(y, 5, 1), n = 0; while (t < Date.UTC(y, 5, 30)) { const q = next(t); const h = height(q.ms); assert.ok(h > -.4 && h < 3.3); assert.ok(q.ms > t); t = q.ms + 6e5; n++; } assert.ok(n > 100 && n < 118, `${y}: ${n} turns in 29 days`); }
});
test("Rescue 31 floats at the lowest and the jetty's low landing is dry at the highest", () => {
  const bed = -1.38, landing = 1.05; assert.ok(LOW * 1.5 - bed > .3); assert.ok(HIGH * 1.5 < landing);  // (world heights, 1.5 times real; sesWet in app.html wants 0.3 m)
  for (let t = at(1, 0, 0); t < at(31, 0, 0); t += 36e5) { const v = level(t); assert.ok(v >= LOW && v <= HIGH); }
});
test("it says which way the tide's going and when it turns", () => { const q = say(at(23, 20, 15)); assert.equal(q.now, "Coming in"); assert.match(q.turn, /^High 12:\d\d/); assert.equal(say(at(23, 16, 53)).now, "Low"); });
test("the water moves a little at a time, never under a thumb, and stops when you take over", () => {
  let ms = at(23, 18, 0), clock = 0, thumb = false; const moved = [], was = [globalThis.performance, globalThis.document]; Object.defineProperty(globalThis, "performance", { value: { now: () => clock }, configurable: true }); globalThis.document = { hidden: false };
  try { const T = followTide({ set: v => moved.push(v), held: () => thumb, now: () => ms }), run = min => { for (let i = 0; i < min * 12; i++) { ms += 5000; clock += 5001; T.frame(); } };
    clock = 1e5; T.frame(); assert.equal(moved.length, 1); run(60); assert.ok(moved.length > 5 && moved.length < 40, `${moved.length} moves in an hour`); for (let i = 1; i < moved.length; i++) assert.ok(Math.abs(moved[i] - moved[i - 1]) < STEP * 1.7);
    let n = moved.length; thumb = true; run(30); assert.equal(moved.length, n); thumb = false; run(1); assert.ok(moved.length > n); n = moved.length; document.hidden = true; run(30); assert.equal(moved.length, n); document.hidden = false;
    T.stop(); run(60); assert.equal(moved.length, n); T.start(); assert.equal(moved.length, n + 1); assert.ok(Math.abs(moved.at(-1) - level(ms)) < 1e-9);
  } finally { Object.defineProperty(globalThis, "performance", { value: was[0], configurable: true }); globalThis.document = was[1]; }
});
test("nothing to fetch and nothing to listen for", () => { const src = text("town3d/inverloch-tide.mjs"); assert.doesNotMatch(src, /fetch\(|addEventListener|setInterval|setTimeout|new Float|Image/); assert.ok(src.length < 9000); const app = text("app.html"); assert.match(app, /T\.tide\?\.frame\(\)/); assert.match(app, /held: \(\) => !!\(BS\.fly\?\.joys\?\.some\(j => j\.held\(\)\) \|\| BS\.fly\?\.touches\?\.size\)/); });
// Rod, 25 December 2026: "Can Rescue 31 go up & down with the tide?" She was put on the water as the town opened, before the real tide was known, and stayed at that height
test("Rescue 31 is put back on the water each time it moves, by the real tide or by the slider", () => { const app = text("app.html"); assert.match(app, /set: v => \{ m\.setTide\(v\); T\.car\?\.settleBoat\?\.\(\); \}/); assert.match(app, /m\.setTide\(\+tideIn\.value\); T\.car\?\.settleBoat\?\.\(\);/);
  const line = app.split("\n").find(l => l.includes("C.settleBoat = ")); let water = -1; const drawn = [], boat = { ses: true, wet: true, y: -1 }, driven = { ses: true, wet: true, y: 5 }, away = { ses: true, wet: true, y: 6, takenBy: "Rod" }, truck = { ses: true, wet: false, y: 7 }, van = { van: true, y: 8 }, C = {};
  new Function("C", "owns", "car", "sesWet", "lie", "showOwn", line)(C, [boat, driven, away, truck, van], { own: driven }, () => false, () => [water, 0, 0], G => drawn.push(G));
  C.settleBoat(); assert.equal(drawn.length, 0, "nothing to do if it hasn't moved"); for (const w of [-.5, .9, -1.05]) { water = w; C.settleBoat(); assert.equal(boat.y, w); } assert.deepEqual([...new Set(drawn)], [boat]); assert.deepEqual([driven.y, away.y, truck.y, van.y], [5, 6, 7, 8]); });
