// Inverloch on High on a phone that's up to it (30 December 2026). Ash: "I ideally want high end phones running on high". An iPhone with 8 GB or more opens on High; an Android phone with 8 GB or more is taken there by Auto once it's
// run well; both come down to Medium if they can't keep up. Run with node --test tools/test-inverloch-high-on-phones.mjs
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), pairCode = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn("));
const LEVEL = { older: "low", newer: "high" }, IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148", ANDROID = "Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36";

// the levels' code in a made-up page, as test-inverloch-held-to-30.mjs has it. fps: how quick the page is, at each level. Somebody's walking about the whole time
async function open({ saved = { gv: 2 }, kind = "newer", ua = IPHONE, memory, fps = 60, place = "inv", lock = "auto", saver = false } = {}) {
  let now = 0, frame = null; const T = { on: true, tag: { active: () => false } }, box = { children: [] }, models = [], due = [], page = { fps }, key = "an3d-" + place, store = { [key]: JSON.stringify(saved) }, window = {}; window.top = window;
  class D extends Date { static now() { return 1e12 + now; } }
  const quick = () => typeof page.fps === "function" ? page.fps(T.pair?.quality) : page.fps;
  const env = { Date: D, BS: { town: T, fly: { get pos() { return { x: now / 1000, y: 0, z: 0 }; }, yaw: 0, pitch: 0 } }, exLoad: null, anPhone: { kind, pics: 1, ...(LEVEL[kind] ? { level: LEVEL[kind] } : {}) }, navigator: { userAgent: ua, deviceMemory: memory, ...(saver ? { connection: { saveData: true } } : {}) }, matchMedia: () => ({ matches: true }), invGraphics: { preset: lock }, invGraphicsPresets: ["auto", "low", "medium", "high"],
    document: { hidden: false, addEventListener() {}, removeEventListener() {} }, localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { store[k] = v; } }, exploreName: () => "Inverloch", $: () => ({ hidden: true }), bsNote() {}, console: { ...console, warn() {} }, window, performance: { now: () => now },
    // (one clock: everybody asking for the next frame gets the same one, as in a browser)
    requestAnimationFrame(f) { if (!frame) due.push(frame = { at: now + 1000 / quick(), go: [] }); frame.go.push(f); }, setTimeout(f, ms) { due.push({ at: now + (ms || 0), go: [f] }); } };
  const lib = { highInPlace: true, canYieldQualityCommit: true, create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root;
    const M = { made: o.quality, asked: [], shadow: env.anHighShadow, ready: Promise.resolve(), dispose() {}, addParts: () => ({ setMatrix() {} }), async setQualityInPlace(q) { M.asked.push(q); return true; } }; models.push(M); return M; } };
  const context = vm.createContext(env), m = vm.runInContext(pairCode + ";townModelPair", context)(T, lib, box, { place }, {}, {}); await m.ready;
  const run = async s => { const end = now + s * 1000; for (;;) { for (let j = 0; j < 3; j++) await new Promise(r => setImmediate(r)); const q = due.reduce((a, b) => a && a.at <= b.at ? a : b, null); if (!q || q.at > end) { now = end; return; }
    due.splice(due.indexOf(q), 1); if (q === frame) frame = null; now = q.at; for (const f of q.go) f(now); } };
  return { T, page, models, run, shadow: () => context.anHighShadow, get kept() { return JSON.parse(store[key]); } }; }

test("an iPhone with 8 GB or more is built on High, once, and stays there", async () => {
  const t = await open(); assert.equal(t.models[0].made, "high"); await t.run(60); assert.equal(t.T.pair.quality, "high"); assert.equal(t.models.length, 1); assert.deepEqual(t.models[0].asked, []); assert.equal(t.T.pair.top, "high"); assert.match(t.T.pair.graphicsNow(), /^Auto has it on High/); assert.doesNotMatch(t.T.pair.graphicsNow(), /more memory/);
  assert.equal(t.shadow(), 1024, "with Medium's lighter shadows, as a computer's High has"); });

test("held to 30 frames a second, in Low Power Mode or inside Claude, it's still on High. How often it's drawn is asked of townPace, which knows a slow screen from a slow phone (test-inverloch-frame-pace.mjs)", async () => {
  const t = await open({ fps: 30 }); await t.run(60); assert.equal(t.T.pair.quality, "high"); assert.equal(typeof t.models[0].pace.takeFrame, "function"); assert.equal(t.models[0].made, "high"); assert.equal(t.models.length, 1); });

test("while it's drawn at a slower rate to keep up, Auto doesn't add detail", async () => {
  const android = { kind: "", ua: ANDROID, memory: 8 }, t = await open(android); await t.run(12); assert.equal(t.T.pair.quality, "medium"); Object.defineProperty(t.models[0].pace, "eased", { value: true, configurable: true }); await t.run(90); assert.equal(t.T.pair.quality, "medium");
  Object.defineProperty(t.models[0].pace, "eased", { value: false }); await t.run(60); assert.equal(t.T.pair.quality, "high"); });

test("Medium was all Auto gave one before, so that's forgotten, once. What it settles on from now is kept, and so is a level that's fixed", async () => {
  for (const saved of [{ gv: 2, aq: "medium" }, { gv: 2, aq: "medium", hz: 1, q: "medium", ms: 9000 }, { gv: 2, aq: "low", hz: 1 }, { gv: 2, aq: "medium", hz: 2 }]) { const t = await open({ saved }); assert.equal(t.models[0].made, "high"); assert.equal(t.kept.hz, 3); }
  const kept = await open({ saved: { gv: 2, aq: "medium", hz: 3 } }); assert.equal(kept.models[0].made, "low"); await kept.run(8); assert.equal(kept.T.pair.quality, "medium"); const fixed = await open({ lock: "low" }); assert.equal(fixed.models[0].made, "low"); });

test("one that can't keep High up comes down to Medium, and opens there next time", async () => {
  const t = await open({ fps: q => q === "high" ? 24 : 60 }); await t.run(30); assert.equal(t.T.pair.quality, "medium"); assert.equal(t.kept.aq, "medium"); assert.deepEqual(t.models[0].asked, ["medium"]); assert.equal(t.models.length, 1);
  for (const fps of [28, 35, 45]) { const fine = await open({ fps }); await fine.run(60); assert.equal(fine.T.pair.quality, "high", fps + " is enough to stay (Ash, 30 December 2026)"); } });

test("an Android phone with 8 GB opens as it did and is taken up to High once it's run well. The next visit opens there", async () => {
  const android = { kind: "", ua: ANDROID, memory: 8 }, t = await open(android); assert.equal(t.models[0].made, "low"); await t.run(12); assert.equal(t.T.pair.quality, "medium"); await t.run(60); assert.equal(t.T.pair.quality, "high"); assert.equal(t.kept.aq, "high"); assert.deepEqual(t.models[0].asked, ["medium", "high"]); assert.equal(t.models.length, 1);
  assert.equal((await open({ ...android, saved: t.kept })).models[0].made, "high"); const so = await open({ ...android, fps: q => q === "low" ? 60 : 45 }); await so.run(90); assert.equal(so.T.pair.quality, "medium", "not one that's only just managing Medium"); });

test("every other phone stops where it did, and so do Moorooka and Logan", async () => {
  for (const o of [{ kind: "middle" }, { kind: "", ua: ANDROID, memory: 4 }, { kind: "", ua: ANDROID }, { place: "moo" }, { place: "logan" }]) { const t = await open(o); await t.run(5); assert.equal(t.T.pair.top, "medium", JSON.stringify(o)); assert.notEqual(t.models[0].made, "high"); }
  assert.equal((await open({ kind: "older" })).T.pair.top, "low"); assert.equal((await open({ saver: true })).T.pair.top, "low", "data saver"); });
