// On a phone, what the app adds to Moorooka isn't kept twice (25 December 2026). The page kept all of it as it was handed over, about 50 MB, to put it into another model when the graphics change; a phone never
// changes model once the town's open. (Named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import v8 from "node:v8";
import vm from "node:vm";
import { readFileSync } from "node:fs";

v8.setFlagsFromString("--expose-gc"); const gc = vm.runInNewContext("gc"), settle = async () => { for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 5)); gc(); } };
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), pairCode = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn("));

// the pair of models in a made-up page: a model is a list of what it was given, and each piece remembers where it was last put
async function open({ place = "moo", phone = true, saved = null, fast = true }) {
  let now = 0; const T = { on: true }, box = { children: [] }, models = [], spinner = { hidden: true }, timers = [];
  const env = { BS: { town: T }, exLoad: null, navigator: { deviceMemory: 8 }, matchMedia: () => ({ matches: phone }), invGraphics: {}, invGraphicsPresets: ["auto", "low", "medium", "high"], localStorage: { getItem: () => saved && JSON.stringify(saved), setItem() {} }, exploreName: () => place, townFlatParts: q => q, $: () => spinner, bsNote() {}, console, window: { __anForceUp: false }, performance: { now: () => now },
    requestAnimationFrame(f) { queueMicrotask(() => { now += fast ? 16 : 60; f(now); }); }, setTimeout(f, ms) { if (ms >= 500) { timers.push(f); return; } queueMicrotask(f); } };
  const lib = { create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root;
    const M = { level: o.quality, parts: [], ready: Promise.resolve(), dispose() { this.disposed = true; }, setRemoved(g) { M.gone = g; }, addParts(list) { const me = { n: list.length, at: null }; M.parts.push(me); return { setMatrix(i, m) { me.at = [...m]; }, remove() { M.parts.splice(M.parts.indexOf(me), 1); } }; } }; models.push(M); return M; } };
  const m = vm.runInNewContext(pairCode + ";townModelPair", env)(T, lib, box, { place }, {}, {}); return { m, T, models, async run(k = 1) { for (let i = 0; i < k; i++) { for (const f of timers.splice(0)) f(); for (let j = 0; j < 4; j++) await new Promise(r => setImmediate(r)); } } }; }
const add = (m, n = 1) => { const list = [{ positions: new Float32Array(900 + n), matrix: [n] }], h = m.addParts(list); h.setMatrix(0, [n, n, n]); return [h, new WeakRef(list[0].positions)]; };

test("a phone that opens straight on its level: nothing's kept, and the pieces still move and come out", async () => { for (const [place, saved] of [["moo", { gv: 2, lock: "medium" }], ["moo", { gv: 2, lock: "high" }], ["moo", { gv: 2, lock: "low" }], ["logan", { gv: 2, lock: "medium" }]]) {
  const t = await open({ place, saved }); await t.m.ready; const [h, bytes] = add(t.m); await settle(); assert.equal(bytes.deref(), undefined, `${place} ${saved.lock}: still held`);
  h.setMatrix(0, [7, 7, 7]); assert.deepEqual(t.models[0].parts[0].at, [7, 7, 7]); h.remove(); assert.equal(t.models[0].parts.length, 0); } });

// (it opened Low, then built Medium beside it: two towns at once, which closed Ash's iPhone. One since 26 December 2026: test-inverloch-moorooka-light.mjs)
test("a phone on Auto, quick or slow, builds the one town and keeps nothing: the pieces still move and come out", async () => { for (const fast of [true, false]) { const t = await open({ saved: { gv: 2 }, fast }); await t.m.ready; const [h, bytes] = add(t.m), [b] = add(t.m, 2); b.remove(); await settle(); assert.equal(bytes.deref(), undefined, "still held");
  await t.run(12); assert.deepEqual(t.models.map(M => M.level), ["medium"]); assert.equal(t.T.pair.cur, t.models[0]); h.setMatrix(0, [4, 4, 4]); assert.deepEqual(t.models[0].parts, [{ n: 1, at: [4, 4, 4] }]); const [c, late] = add(t.m, 5); await settle(); assert.equal(late.deref(), undefined); c.remove(); assert.equal(t.models[0].parts.length, 1); } });

test("a computer still changes its graphics there and then, both ways, with everything in place, and lets go of what's taken out", async () => { const t = await open({ phone: false, saved: { gv: 2, lock: "low" } }); await t.m.ready; const [h] = add(t.m, 1), [out, gone] = add(t.m, 2); out.remove(); await settle(); assert.equal(gone.deref(), undefined);
  for (const [i, q] of ["high", "low", "high"].entries()) { h.setMatrix(0, [i, i, i]); assert.equal(await t.T.pair.setGraphics(q), true); const M = t.models[i + 1]; assert.deepEqual([M.level, M.parts], [q, [{ n: 1, at: [i, i, i] }]]); assert.equal(t.models[i].disposed, true); } });

test("a phone that can't switch its shadows off in place stays as it is, not a second town without its shops", async () => { const t = await open({ saved: { gv: 2, lock: "medium" } }); await t.m.ready; add(t.m); assert.equal(await t.T.pair.setGraphics("low"), false); assert.equal(t.models.length, 1); assert.equal(t.models[0].disposed, undefined); assert.equal(t.models[0].parts.length, 1); });
