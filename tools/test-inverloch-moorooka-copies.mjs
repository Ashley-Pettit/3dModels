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
  const env = { BS: { town: T }, navigator: { deviceMemory: 8 }, matchMedia: () => ({ matches: phone }), invGraphics: {}, invGraphicsPresets: ["auto", "low", "medium", "high"], localStorage: { getItem: () => saved && JSON.stringify(saved), setItem() {} }, exploreName: () => place, townFlatParts: q => q, $: () => spinner, bsNote() {}, console, window: { __anForceUp: false }, performance: { now: () => now },
    requestAnimationFrame(f) { queueMicrotask(() => { now += fast ? 16 : 60; f(now); }); }, setTimeout(f, ms) { if (ms >= 500) { timers.push(f); return; } queueMicrotask(f); } };
  const lib = { create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root;
    const M = { level: o.quality, parts: [], ready: Promise.resolve(), dispose() { this.disposed = true; }, setRemoved(g) { M.gone = g; }, addParts(list) { const me = { n: list.length, at: null }; M.parts.push(me); return { setMatrix(i, m) { me.at = [...m]; }, remove() { M.parts.splice(M.parts.indexOf(me), 1); } }; } }; models.push(M); return M; } };
  const m = vm.runInNewContext(pairCode + ";townModelPair", env)(T, lib, box, { place }, {}, {}); return { m, T, models, async run(k = 1) { for (let i = 0; i < k; i++) { for (const f of timers.splice(0)) f(); for (let j = 0; j < 4; j++) await new Promise(r => setImmediate(r)); } } }; }
const add = (m, n = 1) => { const list = [{ positions: new Float32Array(900 + n), matrix: [n] }], h = m.addParts(list); h.setMatrix(0, [n, n, n]); return [h, new WeakRef(list[0].positions)]; };

test("a phone that opens straight on its level: nothing's kept, and the pieces still move and come out", async () => { for (const [place, saved] of [["moo", { gv: 2, lock: "medium" }], ["moo", { gv: 2, lock: "high" }], ["moo", { gv: 2, lock: "low" }], ["logan", { gv: 2, lock: "medium" }]]) {
  const t = await open({ place, saved }); await t.m.ready; const [h, bytes] = add(t.m); await settle(); assert.equal(bytes.deref(), undefined, `${place} ${saved.lock}: still held`);
  h.setMatrix(0, [7, 7, 7]); assert.deepEqual(t.models[0].parts[0].at, [7, 7, 7]); h.remove(); assert.equal(t.models[0].parts.length, 0); } });

test("a phone on Auto that changes model behind the loading screen: the second one has every piece, where it was, and then nothing's kept", async () => {
  const t = await open({ saved: { gv: 2 } }); await t.m.ready; const [a, bytes] = add(t.m, 1), [b] = add(t.m, 2); b.remove(); t.m.setRemoved({ cars: [[1, 2]] }); await settle(); assert.ok(bytes.deref(), "it was let go of before the change");
  for (let i = 0; i < 12 && t.T.pair.cur !== t.models[1]; i++) await t.run(); await settle(); assert.equal(bytes.deref(), undefined, "still held once the loading screen's gone");  // (not 8 s into the game, when it's seen how the sharper one runs)
  await t.run(12); assert.deepEqual(t.models.map(M => M.level), ["low", "medium"]); assert.equal(t.models[0].disposed, true); assert.equal(t.T.pair.cur, t.models[1]); assert.deepEqual(t.models[1].parts, [{ n: 1, at: [1, 1, 1] }]); assert.deepEqual(t.models[1].gone, { cars: [[1, 2]] });
  a.setMatrix(0, [3, 3, 3]); assert.deepEqual(t.models[1].parts[0].at, [3, 3, 3]); const [c, late] = add(t.m, 5); await settle(); assert.equal(late.deref(), undefined); c.remove(); assert.equal(t.models[1].parts.length, 1); });

test("a slow phone that stays on Low keeps nothing either", async () => { const t = await open({ saved: { gv: 2 }, fast: false }); await t.m.ready; const [h, bytes] = add(t.m); await t.run(8); assert.equal(t.models.length, 1); await settle(); assert.equal(bytes.deref(), undefined); h.setMatrix(0, [4, 4, 4]); assert.deepEqual(t.models[0].parts[0].at, [4, 4, 4]); });

test("a computer still changes its graphics there and then, both ways, with everything in place, and lets go of what's taken out", async () => { const t = await open({ phone: false, saved: { gv: 2, lock: "low" } }); await t.m.ready; const [h] = add(t.m, 1), [out, gone] = add(t.m, 2); out.remove(); await settle(); assert.equal(gone.deref(), undefined);
  for (const [i, q] of ["high", "low", "high"].entries()) { h.setMatrix(0, [i, i, i]); assert.equal(await t.T.pair.setGraphics(q), true); const M = t.models[i + 1]; assert.deepEqual([M.level, M.parts], [q, [{ n: 1, at: [i, i, i] }]]); assert.equal(t.models[i].disposed, true); } });

test("a phone that can't switch its shadows off in place stays as it is, not a second town without its shops", async () => { const t = await open({ saved: { gv: 2, lock: "medium" } }); await t.m.ready; add(t.m); assert.equal(await t.T.pair.setGraphics("low"), false); assert.equal(t.models.length, 1); assert.equal(t.models[0].disposed, undefined); assert.equal(t.models[0].parts.length, 1); });
