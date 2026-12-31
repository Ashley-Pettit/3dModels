// A quick iPhone that Safari holds to 30 frames a second isn't a slow one (30 December 2026). Ash: "It set the graphics to low. This is a bug. On high quality phone". Safari holds a page to 30 when it's shown inside another
// site (as Claude shows its copy of Inverloch) until it's touched, and any page in Low Power Mode. The opening test wanted 55, so it got Low, and opened on Low from then on. (The ones with 8 GB open straight on Medium: test-inverloch-phones-on-medium.mjs.) Run with node --test tools/test-inverloch-held-to-30.mjs
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), pairCode = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn("));
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148", MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15", CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

// the levels' code in a made-up page, as test-inverloch-one-town.mjs has it. kind: which iPhone. framed: shown inside another site. fps: how quick the page is
async function open({ saved = { gv: 2 }, kind = "middle", phone = true, ua = IPHONE, framed = false, fps = 60, place = "inv" } = {}) {
  let now = 0; const T = { on: true, tag: { active: () => false } }, box = { children: [] }, models = [], timers = [], page = { fps }, key = "an3d-" + place, store = { [key]: JSON.stringify(saved) }, window = {}; window.top = framed ? {} : window;
  class D extends Date { static now() { return 1e12 + now; } }
  const env = { Date: D, BS: { town: T }, exLoad: null, anPhone: { kind, pics: 1, ...(kind === "older" ? { level: "low" } : kind === "newer" ? { level: "medium" } : {}) }, navigator: { userAgent: ua, deviceMemory: undefined }, matchMedia: () => ({ matches: phone }), invGraphics: { preset: "auto", frameTarget: 60 }, invGraphicsPresets: ["auto", "low", "medium", "high"],
    document: { hidden: false, addEventListener() {}, removeEventListener() {} }, localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { store[k] = v; } }, exploreName: () => "Inverloch", $: () => ({ hidden: true }), bsNote() {}, console: { ...console, warn() {} }, window, performance: { now: () => now },
    requestAnimationFrame(f) { queueMicrotask(() => { now += 1000 / page.fps; f(now); }); }, setTimeout(f, ms) { if (ms >= 500) { timers.push([f, ms]); return; } queueMicrotask(() => { now += ms; f(); }); } };
  const lib = { highInPlace: true, canYieldQualityCommit: true, create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root;
    const M = { made: o.quality, asked: [], ready: Promise.resolve(), dispose() {}, addParts: () => ({ setMatrix() {} }), async setQualityInPlace(q) { M.asked.push(q); return true; } }; models.push(M); return M; } };
  const m = vm.runInNewContext(pairCode + ";townModelPair", env)(T, lib, box, { place }, {}, {}); await m.ready;
  const run = async s => { const end = now + s * 1000; while (now < end) { const q = timers.splice(0); if (!q.length) { await new Promise(r => setImmediate(r)); now += 100; continue; } now += Math.min(...q.map(t => t[1])); for (const [f] of q) f(); for (let j = 0; j < 6; j++) await new Promise(r => setImmediate(r)); } };
  return { T, page, models, run, get kept() { return JSON.parse(store[key]); } }; }

test("a quick iPhone held to 30 goes up to Medium, stays there, and opens on it next time", async () => {
  for (const framed of [true, false]) { const t = await open({ framed, fps: 30 }); await t.run(60); assert.equal(t.T.pair.quality, "medium"); assert.deepEqual(t.models[0].asked, ["medium"], "once, not up and down"); assert.equal(t.kept.aq, "medium"); assert.equal(t.models.length, 1); }
  const q = await open({ fps: 60 }); await q.run(20); assert.equal(q.T.pair.quality, "medium", "and at 60, as ever"); });

test("a Low it was left on by the old test is tried again, once. A level fixed in Settings is left alone", async () => {
  const t = await open({ saved: { gv: 2, aq: "low" }, framed: true, fps: 30 }); await t.run(20); assert.equal(t.T.pair.quality, "medium"); assert.equal(t.kept.hz, 1);
  const again = await open({ saved: { gv: 2, aq: "low", hz: 1 }, fps: 30 }); await again.run(20); assert.equal(again.T.pair.quality, "low", "after that, what Auto settles on is kept"); assert.equal(again.kept.aq, "low");
  const fixed = await open({ saved: { gv: 2, lock: "low" }, fps: 30 }); assert.equal(fixed.kept.lock, "low"); });

test("one that really can't keep up still gets Low: at the start, or once you're playing", async () => {
  const slow = await open({ fps: 24 }); await slow.run(20); assert.equal(slow.T.pair.quality, "low"); assert.equal(slow.kept.aq, "low"); const near = await open({ fps: 40 }); await near.run(20); assert.equal(near.T.pair.quality, "low", "40 isn't a hold, so it's timed as it was");
  const later = await open({ fps: 30 }); await later.run(12); assert.equal(later.T.pair.quality, "medium"); later.page.fps = 20; await later.run(40); assert.equal(later.T.pair.quality, "low"); });

test("an iPhone with 4 GB or less, another phone and a computer are as they were, except Safari inside another site", async () => {
  const old = await open({ kind: "older", fps: 30, framed: true }); await old.run(20); assert.equal(old.T.pair.quality, "low"); const android = await open({ kind: "", ua: "Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36", framed: true, fps: 30 }); await android.run(20); assert.equal(android.T.pair.quality, "low");
  const pc = await open({ kind: "", phone: false, ua: CHROME, framed: true, fps: 30 }); await pc.run(20); assert.equal(pc.T.pair.quality, "low"); const safari = await open({ kind: "", phone: false, ua: MAC, fps: 30 }); await safari.run(20); assert.equal(safari.T.pair.quality, "low"); const inside = await open({ kind: "", phone: false, ua: MAC, framed: true, fps: 30 }); await inside.run(20); assert.equal(inside.T.pair.quality, "high"); });

test("the other towns don't have it", async () => { const t = await open({ place: "moo", saved: { gv: 2, aq: "medium" }, fps: 30 }); assert.equal(t.kept.hz, undefined); });
