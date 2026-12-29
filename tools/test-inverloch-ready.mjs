// What Inverloch still has to do once it's up is done behind its loading screen, and what's left over waits its turn (townReady, townSoon: Ash, 29 December 2026, "when the game
// first starts there is a little lag"). Runs the app's own code: node --test tools/test-inverloch-ready.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8").replaceAll("\r\n", "\n"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const code = cut("  const READY_MAX = ", "  function townModelPair(");
// a pretend clock: each timer runs in turn, with the promises between them settled
function world({ place = "inv", loading = true, material = 3 } = {}) {
  let now = 1000; const q = [], W = { drawn: 0, sent: 0, asked: [], log: [], held: false, hidden: false, loading, made: () => {} };
  const scene = { items: Array.from({ length: material }, (_, i) => ({ isMesh: true, type: "Mesh", layers: { test: () => true }, geometry: { attributes: {} }, material: { id: i, visible: true } })), traverseVisible(f) { this.items.forEach(f); } }, camera = { layers: {} };
  const has = new Map(), renderer = { render(a) { if (a === scene) W.drawn++; else W.sent++; }, properties: { get: M => has.get(M) || {} }, extensions: { has: () => W.parallel !== false },
    compileAsync(list, eye, whole) { const L = []; list.traverse(o => L.push(o)); assert.equal(eye, camera); assert.equal(whole, scene, "lit as the town is"); W.asked.push(L.length); L.forEach(o => has.set(o.material, { currentProgram: {} })); return new Promise(ok => { W.made = ok; if (!W.slow) ok(); }); } };
  const T = W.T = { on: false, dead: false, cfg: { place }, pair: { quality: "high", cur: { insides: () => ({ scene, camera, renderer }), invalidate() { W.again = true; } } } }, BS = { town: T, fly: { joys: [{ held: () => W.held }] } };
  const later = (f, ms = 0) => { q.push({ at: now + ms, f }); return q.length; };
  const [ready, soon] = new Function("BS", "document", "performance", "setTimeout", "console", "W", code.replace(/\bexLoad\b/g, "W.loading") + "\nreturn [townReady, townSoon];")(BS, { get hidden() { return W.hidden; } }, { now: () => now }, later, { warn: (...a) => W.log.push(a) }, W);
  if (place === "inv") T.ready = ready(T); W.soon = (ms, name, f) => soon(T, ms, () => { W.log.push([name, now]); return f?.(); }); W.BS = BS; W.scene = scene; W.renderer = renderer; W.now = () => now;
  W.run = async ms => { const stop = now + ms; for (;;) { await new Promise(ok => setImmediate(ok)); q.sort((a, b) => a.at - b.at); if (!q.length || q[0].at > stop) break; const j = q.shift(); now = Math.max(now, j.at); j.f(); } now = Math.max(now, stop); };
  W.names = () => W.log.map(l => l[0]); return W;
}
test("behind the loading screen it all goes in at once, in its own order, and the town isn't drawn until its programs are made", async () => {
  const W = world(), T = W.T; W.soon(6000, "stripes"); W.soon(4000, "cars", async () => { W.scene.items.push({ ...W.scene.items[0], material: { id: 9, visible: true } }); }); W.soon(7000, "hydrants");
  await W.run(500); assert.deepEqual(W.log, [], "not before the town's on"); T.on = true; T.ready.start(); assert.ok(T.ready.busy(), "the loading screen waits");
  W.renderer.render(W.scene); W.renderer.render({}); assert.equal(W.drawn, 0, "nothing of the town yet"); assert.equal(W.sent, 1, "what's sent ahead to the chip still goes");
  await W.run(300); assert.deepEqual(W.names(), ["cars", "stripes", "hydrants"]); assert.deepEqual(W.asked, [3, 1], "one lot at once, then only what the cars brought"); assert.ok(!T.ready.busy());
  W.renderer.render(W.scene); assert.equal(W.drawn, 1); assert.ok(W.again, "and it's asked to draw"); });
test("a slow graphics chip or a piece that never comes holds the town back 4 s, no more", async () => {
  const W = world(), T = W.T; W.slow = true; W.soon(4000, "cars", () => new Promise(() => {})); T.on = true; T.ready.start(); await W.run(3900); assert.ok(T.ready.busy()); await W.run(900); assert.ok(!T.ready.busy()); W.renderer.render(W.scene); assert.equal(W.drawn, 1); });
test("what's left when it lifts waits for its old time, one at a time with a rest, and never under a thumb", async () => {
  const W = world({ loading: false }), T = W.T, t0 = W.now(); W.soon(4000, "cars"); W.soon(4000, "notes"); W.soon(6000, "stripes"); T.on = true; T.ready.start(); W.renderer.render(W.scene); assert.equal(W.drawn, 1, "nothing's held back while you play");
  await W.run(3900); assert.deepEqual(W.log, []); await W.run(200); assert.deepEqual(W.names(), ["cars"]); await W.run(1000); assert.deepEqual(W.names(), ["cars", "notes"]); assert.ok(W.log[1][1] - W.log[0][1] >= 600, "a rest between");
  W.held = true; await W.run(9000); assert.equal(W.log.length, 2, "a thumb's on a stick"); W.held = false; await W.run(300); assert.deepEqual(W.names(), ["cars", "notes", "stripes"]); assert.ok(W.log[2][1] - t0 > 6000); });
test("one that goes wrong doesn't stop the rest", async () => { const W = world(), T = W.T; W.soon(1, "bad", () => { throw new Error("no"); }); W.soon(2, "good"); T.on = true; T.ready.start(); await W.run(200); assert.ok(W.names().includes("good")); assert.ok(!T.ready.busy()); });
test("a town that's closed is let go of", async () => { const W = world(), T = W.T; W.soon(1, "cars"); T.on = true; T.ready.start(); T.dead = true; W.BS.town = null; await W.run(200); assert.deepEqual(W.log, []); W.renderer.render(W.scene); assert.equal(W.drawn, 1); });
test("no early programs on Ultra (it draws another way) or where the browser can't make them side by side", async () => {
  for (const f of [W => { W.T.pair.quality = "ultra"; }, W => { W.parallel = false; }]) { const W = world(); f(W); W.soon(4000, "cars"); W.T.on = true; W.T.ready.start(); await W.run(200); assert.deepEqual(W.asked, []); assert.deepEqual(W.names(), ["cars"]); assert.ok(!W.T.ready.busy()); } });
test("a sharper look has all its programs made again, before it's drawn", async () => { const W = world(), T = W.T; T.on = true; T.ready.start(); await W.run(200); const p = T.ready.programs(1500); W.renderer.render(W.scene); assert.equal(W.drawn, 0); await W.run(50); await p; W.renderer.render(W.scene); assert.deepEqual(W.asked, [3, 3]); assert.equal(W.drawn, 1); });
test("the loading screen never goes with the town held back: at its limit, it's drawn, ready or not", async () => { const W = world(), T = W.T; T.on = true; T.ready.start(); await W.run(200); W.slow = true; const p = T.ready.programs(); await W.run(50); W.renderer.render(W.scene); assert.equal(W.drawn, 0);
  T.ready.show(); W.renderer.render(W.scene); assert.equal(W.drawn, 1); await W.run(4100); await p; W.renderer.render(W.scene); assert.equal(W.drawn, 2); assert.ok(!T.ready.busy()); assert.match(app, /T\.ready\?\.show\(\); exLoadDone\(\);/); });
test("a change of graphics while you play never holds the view back: you'd walk on unseen, and it'd jump", () => { const calls = app.match(/.{0,40}T\.ready\?\.programs\(/g); assert.equal(calls.length, 1); assert.match(calls[0], /if \(exLoad\) await T\.ready\?\.programs\($/); });
test("the other towns keep their clocks", async () => { const W = world({ place: "logan" }); assert.equal(W.T.ready, undefined); W.soon(4000, "cars"); W.T.on = true; await W.run(3900); assert.deepEqual(W.log, []); await W.run(200); assert.deepEqual(W.names(), ["cars"]); });
test("app.html: Inverloch only, started as the town comes on, and waited for", () => { assert.match(app, /if \(cfg\.place === "inv"\) T\.ready = townReady\(T\);/); assert.match(app, /T\.on = true; T\.ready\?\.start\(\);/); assert.match(app, /if \(!drawn && !T\.pair\?\.sharpening && !T\.ready\?\.busy\(\)/);
  assert.match(app, /await Promise\.all\(\[T\.ready\?\.first, new Promise\(ok => setTimeout\(ok, 1500\)\)\]\);/, "a first visit's speed is measured once that's done"); assert.equal(app.match(/townSoon\(T, \d+,/g).length, 4); });
