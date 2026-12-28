// Inverloch is one town for the whole visit, on a computer too, and each tab has a crash note of its own (29 December 2026). Ash: "Investigate recent crashes in Inverloch: they were on pc". A computer on Auto that was slow for
// 12 seconds built a second Inverloch beside the first to step down. Run with node --test tools/test-inverloch-one-town.mjs
import test from "node:test";
import assert from "node:assert/strict";
import v8 from "node:v8";
import vm from "node:vm";
import { readFileSync } from "node:fs";

v8.setFlagsFromString("--expose-gc"); const gc = vm.runInNewContext("gc"), settle = async () => { for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r, 5)); gc(); } };
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), pairCode = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn("));

// the levels' code in a made-up page, as test-inverloch-moorooka-copies.mjs has it: a town is what it was given and the levels it's been asked for. fps: how quick the page is
async function open({ saved = { gv: 2, aq: "high" }, preset = "auto", phone = false, inHigh = true, mem = 8, playing = () => false } = {}) {
  let now = 0; const T = { on: true, tag: { active: playing } }, box = { children: [] }, models = [], timers = [], page = { fps: 60 }, store = { "an3d-inv": JSON.stringify(saved) };
  class D extends Date { static now() { return 1e12 + now; } }
  const env = { Date: D, BS: { town: T }, exLoad: null, navigator: { deviceMemory: mem }, matchMedia: () => ({ matches: phone }), invGraphics: { preset, frameTarget: 60 }, invGraphicsPresets: ["auto", "low", "medium", "high"], document: { hidden: false, addEventListener() {}, removeEventListener() {} }, localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { store[k] = v; } },
    exploreName: () => "Inverloch", $: () => ({ hidden: true }), bsNote() {}, console: { ...console, warn() {} }, window: {}, performance: { now: () => now }, requestAnimationFrame(f) { queueMicrotask(() => { now += 1000 / page.fps; f(now); }); }, setTimeout(f, ms) { if (ms >= 500) { timers.push([f, ms]); return; } queueMicrotask(() => { now += ms; f(); }); } };
  const lib = { ...(inHigh ? { highInPlace: true } : {}), canYieldQualityCommit: true, create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root;
    const M = { made: o.quality, asked: [], parts: 0, ready: Promise.resolve(), dispose() { M.disposed = true; }, addParts() { M.parts++; return { setMatrix() {} }; }, async setQualityInPlace(q) { if (!inHigh && (q === "high" || M.made === "high")) return false; M.asked.push(q); return true; } }; models.push(M); return M; } };
  const m = vm.runInNewContext(pairCode + ";townModelPair", env)(T, lib, box, { place: "inv" }, {}, {}); await m.ready;
  const run = async s => { const end = now + s * 1000; while (now < end) { const q = timers.splice(0); if (!q.length) { await new Promise(r => setImmediate(r)); now += 100; continue; } now += Math.min(...q.map(t => t[1])); for (const [f] of q) f(); for (let j = 0; j < 6; j++) await new Promise(r => setImmediate(r)); } };
  return { m, T, models, page, run, env, walking: { pos: { get x() { return now / 1000; }, y: 0, z: 0 }, yaw: 0, pitch: 0 }, get aq() { return JSON.parse(store["an3d-inv"]).aq; } }; }
const held = async t => { const ref = (() => { const parts = [{ positions: new Float32Array(1000) }]; t.m.addParts(parts); return new WeakRef(parts); })(); await settle(); return !!ref.deref(); };

test("a computer on Auto that slows down steps down in the one town, and back up when it's quick, and keeps no second copy of what it's handed", async () => {
  const t = await open(); assert.deepEqual(t.models.map(M => M.made), ["high"]); assert.equal(await held(t), false, "nothing kept to lay again"); t.env.BS.fly = t.walking;
  t.page.fps = 20; await t.run(40); assert.equal(t.models.length, 1, "no second town"); assert.equal(t.models[0].asked[0], "medium"); assert.equal(t.T.pair.quality, t.models[0].asked.at(-1)); assert.notEqual(t.T.pair.quality, "high");
  t.page.fps = 60; for (let i = 0; i < 60 && t.T.pair.quality !== "high"; i++) await t.run(10); assert.equal(t.T.pair.quality, "high", "back up once it's been quick a while"); assert.equal(t.models.length, 1); assert.equal(t.models[0].asked.at(-1), "high"); assert.equal(t.models[0].disposed, undefined); });

test("in the middle of a game too, as nothing's built", async () => { const t = await open({ playing: () => true }); t.page.fps = 20; await t.run(30); assert.equal(t.models.length, 1); assert.equal(t.models[0].asked[0], "medium"); });

test("a first visit opens light and goes up to High in the same town", async () => { const t = await open({ saved: { gv: 2 } }); assert.deepEqual(t.models.map(M => M.made), ["low"]); assert.equal(await held(t), false); await t.run(12); assert.equal(t.models.length, 1); assert.deepEqual(t.models[0].asked, ["high"]); assert.equal(t.T.pair.quality, "high"); assert.equal(t.aq, "high"); });

test("a model that can't do High in place still steps the way it did, but never in the middle of a game", async () => {
  const t = await open({ inHigh: false }); assert.equal(await held(t), true); t.page.fps = 20; await t.run(30); assert.deepEqual(t.models.map(M => M.made).slice(0, 2), ["high", "medium"]); assert.equal(t.models[0].disposed, true); assert.equal(t.models[1].parts, 1, "with everything in it");
  const g = await open({ inHigh: false, playing: () => true }); g.page.fps = 20; await g.run(40); assert.deepEqual(g.models.map(M => M.made), ["high"], "it waits for the end of the game"); });

test("a phone is as it was: Low and Medium in the one town, and never High", async () => { const t = await open({ phone: true, saved: { gv: 2, aq: "medium" } }); assert.deepEqual(t.models.map(M => M.made), ["low"]); assert.equal(await held(t), false); await t.run(15); assert.deepEqual(t.models[0].asked, ["medium"]); t.page.fps = 20; await t.run(40); assert.equal(t.models.length, 1); assert.deepEqual(t.models[0].asked, ["medium", "low"]); assert.equal(t.env.anPlant(), 3, "three thousandths of a second a frame, as ever"); });

test("the model has it: High in place, a step down on a computer that eases at once, and every level but Ultra keeps what plants its trees", () => {
  const model = read("town3d/inverloch-model-v78-13cee243.js"); assert.match(model, /wn\.highInPlace=!0/); assert.match(model, /this\.quality!=="ultra"&&\(this\.prepareTrees=/); assert.match(model, /t!=="low"&&t!=="medium"&&t!=="high"\?Promise\.resolve\(!1\)/); assert.match(model, /anDown=anL\.indexOf\(t\)<anL\.indexOf\(this\.quality\)&&!window\.matchMedia\("\(pointer: coarse\)"\)\.matches/);
  assert.match(app, /inverloch-model-v78-13cee243\.js\?v=\d+/); assert.match(app, /globalThis\.anHighShadow = light\(\) \|\| graphics && !touch \? 1024 : 0;/); });

// ---- the crash note
const crumbCode = app.slice(app.indexOf("  const CRASH_NTFY = "), app.indexOf('  const TOWN3D = "town3d/";'));
const device = () => { const kept = new Map(), sent = []; let now = 1e12;
  const localStorage = new Proxy({ getItem: k => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, String(v)), removeItem: k => void kept.delete(k) }, { ownKeys: () => [...kept.keys()], getOwnPropertyDescriptor: (t, k) => kept.has(k) ? { enumerable: true, configurable: true, value: kept.get(k) } : undefined });
  const tab = ({ phone = false } = {}) => { const hears = {}, waits = [], ticks = new Set(), document = { hidden: false, querySelector: () => null }; class D extends Date { static now() { return now; } }
    const env = { BS: { town: { cfg: { place: "inv" } } }, localStorage, document, navigator: { userAgent: "a browser" }, screen: { width: 1920, height: 1080 }, devicePixelRatio: 1, performance: { now: () => 0 }, matchMedia: () => ({ matches: phone }), window: {}, Date: D, addEventListener: (k, f) => (hears[k] ??= []).push(f), fetch: async (u, o) => { sent.push(JSON.parse(o.body)); }, setTimeout: (f, ms) => waits.push([now + ms, f]), setInterval: f => { ticks.add(f); return f; }, clearInterval: f => ticks.delete(f), Math, JSON, Object, String, Infinity };
    const note = vm.runInNewContext(crumbCode + ";exCrumb", env), T = { note, alive: true, say: (k, e = {}) => (hears[k] || []).forEach(f => f(e)), document, tick() { if (!T.alive) return; for (const f of [...ticks]) f(); for (const w of waits.splice(0)) w[0] <= now ? w[1]() : waits.push(w); } }; tabs.push(T); return T; }, tabs = [];
  return { kept, sent, tab, pass(s) { for (let i = 0; i < s; i++) { now += 1000; for (const t of tabs) t.tick(); } } }; };

test("a second tab doesn't take the first for a crash, and a real one's still told", () => {
  { const d = device(), a = d.tab(); a.note("open"); d.pass(10); const b = d.tab(); b.note("open"); d.pass(30); assert.deepEqual(d.sent, [], "both alive"); d.pass(60); assert.equal(d.kept.size, 0, "nothing left behind once their first minute's up"); }
  { const d = device(), a = d.tab(); a.note("open"); d.pass(10); a.alive = false; d.pass(3); d.tab().note("open"); d.pass(19); assert.equal(d.sent.length, 0); d.pass(3); assert.equal(d.sent.length, 1); assert.deepEqual([d.sent[0].k, d.sent[0].p, d.sent[0].secs, d.sent[0].gap], ["crash", "inv", 10, 3]); d.pass(60); d.tab(); d.pass(30); assert.equal(d.sent.length, 1, "once"); }
  { const d = device(), a = d.tab({ phone: true }); a.note("open"); d.pass(8); a.alive = false; d.pass(2); d.tab({ phone: true }).note("open"); d.pass(5); assert.equal(d.sent.length, 1, "a phone shows one page at a time, and may close the next one too: it's told after 4 s, as it was"); } });

test("closed, reloaded, put away or past its first minute isn't a crash", () => {
  for (const how of ["pagehide", "away", "minute"]) { const d = device(), a = d.tab(); a.note("open"); d.pass(how === "minute" ? 70 : 10); if (how === "pagehide") a.say("pagehide"); if (how === "away") { a.document.hidden = true; a.say("visibilitychange"); } a.alive = false; d.pass(5); d.tab(); d.pass(40); assert.deepEqual(d.sent, [], how); d.pass(100); d.tab(); assert.equal(d.kept.size, 0, `${how}: tidied up`); } });
