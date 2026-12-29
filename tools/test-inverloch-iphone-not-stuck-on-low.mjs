// An iPhone that's plenty for Inverloch isn't left on Low because iOS holds the page to 30 frames a second, as it does in Low Power Mode or once the phone's warm (30 December 2026: "My phone just opened up auto to low graphics,
// it shouldn't do that, it's a decent phone"). node --test tools/test-inverloch-iphone-not-stuck-on-low.mjs
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = (a, b) => { const i = app.indexOf(a); assert.ok(i > 0, a); return app.slice(i, app.indexOf(b, i)); };
const PHONES = vm.runInNewContext(from("  const PHONES = {", "  const phoneKind") + ";PHONES"), pair = from("  function townModelPair(", "  function townModelOn(");
// opens Inverloch in a made-up page whose clock runs as fast as it likes, drawing `rate(level)` frames a second, and says what level it's on `secs` later and what was remembered
const open = async ({ kind = "newer", saved = null, rate, secs = 14, touch = true }) => {
  let now = 0, kept = saved && JSON.stringify(saved), level = "low"; const queue = [], later = (f, ms = 0) => { queue.push([now + Math.max(0, ms), queue.n = (queue.n || 0) + 1, f]); return queue.n; };
  const T = { on: true }, BS = { town: T }, box = { children: [] }, lib = { create(node, o) { const root = { dataset: {}, style: {}, querySelector: () => null }; node.children.push(root); node.lastElementChild = root; level = o.quality;
    return { level: o.quality, ready: Promise.resolve(), dispose() {}, setRemoved() {}, setQualityInPlace(q) { level = q; return Promise.resolve(true); }, addParts: () => ({ remove() {}, setMatrix() {} }) }; } };
  const env = { BS, exLoad: null, anPhone: kind ? { kind, pics: 1, ...PHONES[kind] } : undefined, HTMLCanvasElement: class {}, document: { hidden: false, createElement: () => ({}), addEventListener() {}, removeEventListener() {} }, navigator: {}, matchMedia: () => ({ matches: touch }), invGraphics: { preset: "auto" },
    invGraphicsPresets: ["auto", "low", "medium", "high"], localStorage: { getItem: () => kept, setItem: (k, v) => { kept = v; } }, exploreName: () => "Inverloch", townFlatParts: q => q, $: () => ({ hidden: true }), bsNote() {}, console, window: {}, performance: { now: () => now },
    requestAnimationFrame: f => later(() => f(now), 1000 / rate(level)), setTimeout: later, clearTimeout() {} };
  const m = vm.runInNewContext(pair + ";townModelPair", env)(T, lib, box, { place: "inv" }, {}, {}); await m.ready;
  for (let k = 0; k < 20000 && now < secs * 1000; k++) { await new Promise(ok => setImmediate(ok)); if (!queue.length) continue; queue.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const [t, , f] = queue.shift(); now = t; f(); }
  const was = JSON.parse(kept || "{}"); BS.town = null; return { level, aq: was.aq, says: T.pair.graphicsNow() }; };

test("held to 30 frames a second, a newer iPhone still goes up to Medium", async () => { const t = await open({ rate: () => 30 }); assert.equal(t.level, "medium"); assert.equal(t.aq, "medium"); });
test("one that was left on Low before has another go, and comes off it", async () => { assert.equal((await open({ saved: { gv: 2, aq: "low" }, rate: () => 30 })).level, "medium"); assert.equal((await open({ saved: { gv: 2, aq: "low" }, rate: () => 60 })).level, "medium"); });
test("a slow couple of seconds as it opens isn't the end of it: it looks twice", async () => { let n = 0; assert.equal((await open({ rate: () => ++n < 45 ? 20 : 30 })).level, "medium"); });
test("one that can't keep Medium up goes back to Low", async () => { assert.equal((await open({ rate: q => q === "low" ? 30 : 18 })).level, "low"); });
test("one that's slow even on Low stays there", async () => { assert.equal((await open({ rate: () => 18 })).level, "low"); });
test("an iPhone with 4 GB stays on Low, however quick it is", async () => { assert.equal((await open({ kind: "older", rate: () => 60 })).level, "low"); });
test("a middling iPhone can go up while it's held to 30, and Low is still remembered on one", async () => { assert.equal((await open({ kind: "middle", rate: () => 30 })).level, "medium"); assert.equal((await open({ kind: "middle", saved: { gv: 2, aq: "low" }, rate: () => 30 })).level, "low"); });
test("any other phone is as it was: 55 to leave Low", async () => { assert.equal((await open({ kind: "", rate: () => 40 })).level, "low"); assert.equal((await open({ kind: "", rate: () => 60 })).level, "medium"); });
