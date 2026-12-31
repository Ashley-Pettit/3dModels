// Phones stop at Medium on Auto (1 January 2027). Ash, the morning his iPhone sat on "Still loading": "Dial back phones to load to medium". Newer iPhones opened on High from 30 December, and an Android phone with 8 GB was taken up to
// it. A level somebody's fixed is still theirs. Run with node --test tools/test-inverloch-phones-on-medium.mjs
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), pairCode = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn("));
const LEVEL = { older: "low", newer: "medium" }, IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148", ANDROID = "Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36";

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

test("an iPhone with 8 GB or more is built on Medium, once, and stays there however well it runs", async () => {
  for (const fps of [30, 40, 60, 120]) { const t = await open({ fps }); assert.equal(t.models[0].made, "medium"); await t.run(120); assert.equal(t.T.pair.quality, "medium", fps + " frames a second"); assert.equal(t.models.length, 1); assert.deepEqual(t.models[0].asked, []); assert.equal(t.T.pair.top, "medium"); assert.match(t.T.pair.graphicsNow(), /^Auto has it on Medium/); assert.doesNotMatch(t.T.pair.graphicsNow(), /more memory|High/); } });

test("one that had settled on High opens on Medium from now on, and so does an Android phone Auto had taken up", async () => {
  for (const saved of [{ gv: 2, aq: "high", hz: 3, q: "high", ms: 9000 }, { gv: 2, aq: "high", hz: 3, q: "high", ms: 3000 }, { gv: 2, aq: "medium", hz: 3 }, { gv: 2, aq: "low", hz: 1 }, { gv: 2 }]) { const t = await open({ saved }); assert.equal(t.models[0].made, "medium", JSON.stringify(saved)); assert.equal(t.kept.hz, 3); await t.run(60); assert.equal(t.T.pair.quality, "medium"); assert.equal(t.models.length, 1); }
  const t = await open({ kind: "", ua: ANDROID, memory: 8, saved: { gv: 2, aq: "high", q: "high", ms: 3000 } }); assert.notEqual(t.models[0].made, "high"); await t.run(120); assert.equal(t.T.pair.quality, "medium"); assert.deepEqual(t.models[0].asked, ["medium"]); assert.equal(t.kept.aq, "medium"); });

test("one that can't keep Medium up comes down to Low, and opens there next time", async () => {
  const t = await open({ fps: q => q === "medium" ? 24 : 40 }); await t.run(30); assert.equal(t.T.pair.quality, "low"); assert.equal(t.kept.aq, "low"); assert.deepEqual(t.models[0].asked, ["low"]); assert.equal(t.models.length, 1); assert.equal((await open({ saved: t.kept })).models[0].made, "low"); });

test("a level that's fixed is left alone, High too, and Settings says it takes more memory than Auto would", async () => {
  for (const lock of ["low", "medium", "high"]) { const t = await open({ lock }); assert.equal(t.models[0].made, lock); await t.run(30); assert.equal(t.T.pair.quality, lock); (lock === "high" ? assert.match : assert.doesNotMatch)(t.T.pair.graphicsNow(), /more memory than Auto would use on this phone/); } assert.equal((await open({ lock: "high" })).shadow(), 1024, "with Medium's lighter shadows, as a computer's High has"); });

test("an Android phone opens light and goes up to Medium, no further, with 8 GB or more as with less", async () => {
  for (const memory of [undefined, 4, 8, 16]) { const t = await open({ kind: "", ua: ANDROID, memory }); assert.equal(t.models[0].made, "low"); await t.run(120); assert.equal(t.T.pair.quality, "medium"); assert.deepEqual(t.models[0].asked, ["medium"], memory + " GB"); assert.equal(t.models.length, 1); } });

test("every other phone stops where it did, and so do Moorooka and Logan. A 4 GB iPhone and data saver stay on Low", async () => {
  for (const o of [{ kind: "middle" }, { place: "moo" }, { place: "logan" }]) { const t = await open(o); await t.run(5); assert.equal(t.T.pair.top, "medium", JSON.stringify(o)); assert.notEqual(t.models[0].made, "high"); }
  assert.equal((await open({ kind: "older" })).T.pair.top, "low"); assert.equal((await open({ saver: true })).T.pair.top, "low", "data saver"); });
