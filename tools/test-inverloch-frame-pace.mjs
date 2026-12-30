// How often Inverloch is drawn looks after itself (30 December 2026). Ash, of the Frame-rate target in Settings: "Can you remove this and just make it automatic?", then "why hard code numbers?"
// townPace in app.html, played to made-up screens and devices, with the model's own sharpness beside it. Run with node --test tools/test-inverloch-frame-pace.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), model = read("town3d/" + app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]);
const townPace = new Function(app.slice(app.indexOf("  function townPace("), app.indexOf("  // 11 Oceanic Drive.")) + "return townPace;")();
const cut = model.indexOf("class jf{"), Sharp = new Function("k", model.slice(cut, model.indexOf("}const no=", cut) + 1) + ";return jf;")((o, key, v) => { o[key] = v; });

// a screen that refreshes `hz` times a second, and a device that takes `cost(sharpness)` ms to draw a frame: the next refresh it can answer is the first one after it's done. `round`: Safari's whole milliseconds
function device({ hz = 60, cost = () => 5, round = false, jitter = 0, max = 2, ready } = {}) {
  let v = 0, seed = 7; const D = { hz, cost, pace: townPace(ready), sharp: new Sharp(max, 1), t: 0, skips: [], rand: () => (seed = seed * 16807 % 2147483647) / 2147483647 };
  // `s` seconds of it: how many were drawn a second, how sharp, and how far apart they came
  D.run = s => { const end = D.t + s * 1000, at = []; while (D.t < end) {
    const step = 1000 / D.hz, shown = D.t + jitter * (D.rand() - .5), e = D.pace.takeFrame(round ? Math.round(shown) : shown, D.sharp.ratio <= D.sharp.floor); let busy = 1;
    if (e !== undefined) { at.push(D.t); D.sharp.update(D.t / 1000, e, D.pace.target); busy = D.cost(D.sharp.ratio, D.t); }
    D.t += Math.max(1, Math.ceil(busy / step - 1e-6)) * step; }
    const gaps = at.slice(1).map((x, i) => x - at[i]); return { fps: at.length / s, gaps, spread: Math.max(...gaps) - Math.min(...gaps), ratio: D.sharp.ratio, often: D.pace.often }; };
  return D; }
const near = (a, b, by = 1.5) => assert.ok(Math.abs(a - b) <= by, a + " isn't about " + b);

test("a device that keeps up is drawn in step with its own screen, never more than about 75 times a second, every picture up as long as the last", () => {
  for (const [hz, want] of [[60, 60], [59.94, 60], [50, 50], [75, 75], [90, 45], [100, 50], [120, 60], [144, 72], [165, 55], [240, 60]]) { const d = device({ hz }); d.run(4); const r = d.run(20);
    near(r.fps, want, 1); assert.equal(r.often, want, hz + " Hz"); assert.ok(r.spread < .01, hz + " Hz is even"); assert.equal(r.ratio, 2, "and sharp"); assert.equal(d.pace.eased, false); } });

test("the times a browser gives are rough, and it still isn't fooled", () => {
  for (const o of [{ round: true }, { jitter: 6 }, { round: true, jitter: 6 }, { hz: 120, jitter: 2 }, { hz: 144, round: true }]) { const d = device(o); d.run(4); const r = d.run(60); near(r.fps, o.hz === 144 ? 72 : 60, 1); assert.equal(r.ratio, 2, JSON.stringify(o)); } });

test("Low Power Mode, or a page held to 30: 30 is all it's asked for, so it isn't blurred for being slow, whenever it goes on or off", () => {
  const d = device({ hz: 30, round: true }); let r = d.run(60); near(r.fps, 30, 1); assert.equal(r.ratio, 2); assert.equal(r.often, 30);
  d.hz = 60; d.run(4); r = d.run(20); near(r.fps, 60, 1); assert.equal(r.often, 60); d.hz = 30; d.run(5); r = d.run(60); assert.equal(r.often, 30); assert.equal(r.ratio, 2); near(r.fps, 30, 1);
  const wide = device({ hz: 120 }); wide.run(10); wide.hz = 60; wide.run(4); r = wide.run(20); near(r.fps, 60, 1); assert.equal(r.often, 60); });

test("a slow device isn't taken for a slow screen: it's blurred first, as it was, and 60 is kept if that's enough", () => {
  const d = device({ cost: s => 10 * s }); assert.equal(d.run(3).often, 60); d.run(12); const r = d.run(30); assert.ok(r.ratio < 2); near(r.fps, 60, 6); assert.equal(d.pace.eased, false); });

test("nor is one whose graphics chip is behind, so the next refresh or two are late even with nothing drawn", () => {
  for (const ms of [22, 30, 48, 70]) { let free = 0; const d = device({ cost: () => 2 }), step = 1000 / 60, take = d.pace.takeFrame; const run = s => { const end = d.t + s * 1000; while (d.t < end) { const e = take(d.t, d.sharp.ratio <= 1);
      if (e !== undefined) { d.sharp.update(d.t / 1000, e, d.pace.target); free = Math.max(free, d.t) + ms * d.sharp.ratio / 2; } d.t = Math.max(d.t + step, Math.ceil((free - ms / 2) / step - 1e-6) * step); } };
    run(40); assert.ok(d.sharp.ratio < 2, ms + " ms: blurred to help"); } });

test("one that can't keep 60 however blurred goes to a steady 30, and stays there but for a short try now and then, further and further apart", () => {
  const d = device({ cost: () => 24 }); d.run(25); assert.equal(d.pace.often, 30); assert.equal(d.pace.eased, true); let tries = 0, was = 30, at = [];
  for (let s = 0; s < 900; s++) { d.run(1); if (d.pace.often === 60 && was === 30) { tries++; at.push(s); } was = d.pace.often; } assert.ok(tries <= 7, tries + " tries in 15 minutes: " + at);
  // drawn at anything from 30 to 60, turn about, it's steadied
  let k = 0; const u = device({ cost: () => (k++ % 3 ? 20 : 10) }); u.run(1); assert.ok(u.run(3).spread > 10); u.run(25); assert.equal(u.pace.often, 30); assert.ok(u.run(4).spread < .01, "steady"); });

test("and back to 60 once there's room, for good", () => {
  let slow = true; const d = device({ cost: () => slow ? 24 : 6 }); d.run(25); assert.equal(d.pace.often, 30); slow = false; d.run(30); const r = d.run(60); near(r.fps, 60, 1); d.run(60); assert.equal(d.run(60).ratio, 2, "sharp again");
  const e = device({ cost: () => 24 }); e.run(25); assert.equal(e.pace.often, 30); e.pace.fresh(); assert.equal(e.pace.often, 60, "and straight away when the detail's changed"); });

test("a fast screen comes down a step at a time, and never under about 28", () => {
  let ms = 18; const d = device({ hz: 144, cost: () => ms }); d.run(40); assert.equal(d.pace.often, 48); ms = 60; d.run(60); assert.ok(d.pace.often >= 28, String(d.pace.often)); assert.ok(d.pace.often < 48);
  const slow = device({ hz: 60, cost: () => 60 }); slow.run(60); assert.equal(slow.pace.often, 30, "20 a second is for the detail to put right"); });

test("nothing's decided while the town's opening, and time away doesn't count", () => {
  let on = false; const d = device({ cost: () => 24, ready: () => on }); d.run(40); assert.equal(d.pace.often, 60); on = true; d.run(30); assert.equal(d.pace.often, 30);
  const a = device(); a.run(10); a.pace.reset(); a.t += 600000; const r = a.run(20); near(r.fps, 60, 1); assert.equal(r.ratio, 2); });

test("there's no setting for it, and the model asks", () => {
  assert.doesNotMatch(app, /Frame-rate target"|30 fps|setFrameTarget|invGraphics\.frameTarget/); assert.match(app, /frameTarget: pace, beforeQualityCommit/);
  assert.ok(model.includes('typeof s.frameTarget?.takeFrame=="function"?s.frameTarget:new n3(s.frameTarget)')); assert.ok(model.includes("this.pacing.takeFrame(t,this.resolution.ratio<=this.resolution.floor)")); });
