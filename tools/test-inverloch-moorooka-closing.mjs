// A closed town is let go of (25 December 2026). Each time Moorooka started again in the same page, from Settings > Reopen or after a phone took its graphics back, all of the old one stayed in memory
// beside the new: about 600 MB a time at phone size. What held it was small: a button's old press, Settings as it was last drawn, two hidden buttons, a list of what's near you.
// (Named so the pull request check, which runs tools/test-inverloch-*, picks it up. In a real browser: node tools/memory/reopen.cjs)
import test from "node:test";
import assert from "node:assert/strict";
import v8 from "node:v8";
import vm from "node:vm";
import { readFileSync } from "node:fs";

v8.setFlagsFromString("--expose-gc"); const gc = vm.runInNewContext("gc"), settle = async () => { for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 5)); gc(); } };
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const listOf = n => JSON.parse(between(`  const ${n} = `, ";\n").slice(`  const ${n} = `.length));
const letGo = `const TOWN_LEFT_ON = ${JSON.stringify(listOf("TOWN_LEFT_ON"))}, TOWN_ASKED = ${JSON.stringify(listOf("TOWN_ASKED"))};\n` + between("  function townLetGo(T) {", "\n  }") + "\n  }", opening = between("    const old = { tip: tip.textContent,", "    jump.hidden = true; tip.textContent = \"Loading");
const page = () => { const E = {}, $ = id => E[id] ||= { id, textContent: "", hidden: true, onclick: null, kids: [], replaceChildren(...k) { this.kids = k; } }; return { E, $, BS: { fly: {} }, window: {}, globalThis: {} }; };
const on = p => new Function("$", "BS", "window", "globalThis", `${letGo}\nreturn { open(T) { const tip = $("bsFlyTip"), jump = $("bsFlyJump");\n${opening}\n jump.onclick = () => T.hall; }, close: townLetGo };`)(p.$, p.BS, p.window, p.globalThis);

test("towns opened one after another in the same page: each closed one can go, and the Jump button is Explore's own again", async () => {
  const p = page(), P = on(p), own = () => "Explore's own"; p.$("bsFlyJump").onclick = own; const gone = [];
  for (let i = 0; i < 4; i++) { const T = { hall: new Float64Array(1000), n: i }; P.open(T); assert.equal(p.$("bsFlyJump").onclick(), T.hall); p.$("bsMe").kids = [() => T]; p.$("bsEmotes").kids = [() => T]; p.BS.mapStyle = () => T; p.BS.fly.heightAt = () => T; p.window.anScene = p.window.anCam = p.window.anRenderer = p.window.anTerrain = { T }; p.globalThis.anStandY = () => T; p.$("bsChatIn").onkeydown = p.$("bsChatIn").onblur = p.$("bsKeysX").onclick = p.$("bsTownRiseIn").oninput = () => T; p.globalThis.anRails = p.globalThis.anNoPeople = () => T; gone.push(new WeakRef(T)); P.close(T); }
  assert.equal(p.$("bsFlyJump").onclick, own); await settle(); assert.deepEqual(gone.map(r => r.deref()?.n), [undefined, undefined, undefined, undefined]); });

test("closing a town ends with letting go of it, after its own parts have closed", () => { const off = between("  function townModelOff() {", "\n  }"); assert.ok(off.trimEnd().endsWith("townLetGo(T);")); assert.ok(off.indexOf("T.model?.dispose()") < off.indexOf("townLetGo(T);")); });

test("what a part of the town puts on the page, it takes off when the town closes", () => {
  const L = app.split("\n"), at = []; L.forEach((l, i) => { const m = /^  (?:async )?function (town\w+)/.exec(l); if (m) at.push([i, m[1]]); else if (/^  (?:async )?function |^  const \w+ = /.test(l)) at.push([i, ""]); }); let seen = 0; const left = [];
  at.forEach(([i, name], k) => { if (!name) return; const body = L.slice(i, at[k + 1]?.[0]).join("\n"), d = /\b(?:\w+)\.dispose = \(\) => \{|\bdispose\(\) \{|\bdispose: \(\) => \{/.exec(body); if (!d) return;
    const names = new Set([...body.matchAll(/(?:\$\("bsFly"\)(?: \|\| \w+\))?|document\.body)\??\.append(?:Child)?\(([^;()]*)\);/g)].flatMap(m => m[1].split(",").map(s => s.trim())).filter(s => /^[A-Za-z_$][\w$]*$/.test(s)));
    for (const n of names) { if (["a", "ta", "el", "b", "d"].includes(n)) continue; seen++; const off = new RegExp(`(?<![\\w$])${n.replace("$", "\\$")}\\??\\.remove\\(|\\[[^\\]]*(?<![\\w$])${n.replace("$", "\\$")}(?![\\w$])[^\\]]*\\]\\) \\w+\\??\\.remove\\(`); if (!off.test(body)) left.push(`${name}: ${n}`); } });
  assert.ok(seen > 30, `only ${seen} found: has the way they're put on changed?`); assert.deepEqual(left, []); });

test("Settings and the emotes are emptied, the mouse box's timer stops, and Moorooka's list of what's near you goes with the town", async () => {
  assert.match(between("  function bsFlyOff() {", "\n  }"), /clearInterval\(F\.boxT\); if \(F\.on\.boxSize\) removeEventListener\("resize", F\.on\.boxSize\);/);
  const i = app.indexOf("(() => {\n  let tLast = null"), code = app.slice(i, app.indexOf("\n})();", i) + 6); assert.ok(i > 0); let now = 1e5, tick = null, frames = [], town = null; const window = { anTownNow: () => town };
  new Function("window", "document", "requestAnimationFrame", "setInterval", "performance", "console", code)(window, { hidden: false }, f => frames.push(f), f => { tick = f; }, { now: () => now }, { warn(...a) { throw new Error(a.join(" ")); } });
  const step = () => { now += 6000; tick(); for (let k = 0; k < 6; k++) { now += 20; for (const f of frames.splice(0)) f(); window.anScene?.onBeforeRender(window.anRenderer); } };
  const play = () => { let warmed = 0; const map = { image: { width: 8, height: 8 }, version: 1 }, mesh = { isMesh: true, userData: {}, children: [], layers: { mask: 1 }, geometry: { boundingSphere: { center: { x: 5, y: 0, z: 5 }, radius: 4 } }, matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, material: { map } };
    window.anRenderer = { initTexture() { warmed++; } }; window.anCam = { position: { x: 0, y: 2, z: 0 } }; window.anScene = { userData: {}, onBeforeRender() {}, children: [{ name: "buildings", children: [mesh], userData: {} }] }; town = { on: true, cfg: { place: "moo" }, model: { groundAt: () => 0 } };
    for (let k = 0; k < 4; k++) step(); assert.ok(warmed > 0, "it never got to work"); return [window.anScene, window.anRenderer, mesh, map].map(o => new WeakRef(o)); };
  const held = play(); town = null; window.anScene = window.anCam = window.anRenderer = null; tick(); await settle(); assert.deepEqual(held.map(r => !!r.deref()), [false, false, false, false]); play(); });

// Chrome keeps the getter of the first one made with the layout its copies share, and that getter could see the whole town: the first Moorooka of the page was never let go (25 December 2026)
test("no town's model hands over a getter: they're all plain functions", () => { let seen = 0; for (const m of app.matchAll(/lib: "\w+Model", src: TOWN3D \+ (?:\(LG_OLD \? "[^"]+" : )?"([^"?]+)\?v=/g)) { seen++; const b = readFileSync(new URL(`../town3d/${m[1]}`, import.meta.url), "utf8"); assert.doesNotMatch(b, /\{\.\.\.[a-z],[^;]{0,900}\bget \w+\(\)\{/, m[1]); assert.doesNotMatch(b, /\bget \w+\(\)\{return [a-z]\.\w+\}/, m[1]); } assert.equal(seen, 3); });

// Once you'd left with the X, the page you pick the next town from still held the one you'd left: through the chat box, a button and what the model asks as it's built (25 December 2026)
test("what a town puts on Explore's own buttons, and what it answers for the model, comes off when it closes", () => {
  const L = app.split("\n"), at = []; L.forEach((l, i) => { const m = /^  (?:async )?function (\w+)/.exec(l) || /^  const (\w+) = /.exec(l); if (m) at.push([i, m[1]]); }); const off = listOf("TOWN_LEFT_ON"), asked = listOf("TOWN_ASKED"), left = []; let seen = 0, names = 0;
  const closing = between("  function townModelOff() {", "\n  }") + between("  function townLetGo(T) {", "\n  }");
  at.forEach(([i, name], k) => { if (!/^town[A-Z]/.test(name) || /^town(ModelOff|LetGo)$/.test(name)) return; const body = L.slice(i, at[k + 1]?.[0]).join("\n");
    const ids = {}; for (const [, v, id] of body.matchAll(/(?:const |let |, )(\w+) = \$\("(\w+)"\)/g)) (ids[v] ||= new Set()).add(id);  // (the same short name can stand for two of them, in different places)
    for (const v in ids) for (const on of new Set([...body.matchAll(new RegExp(`(?<![\\w$.])${v}\\.(on\\w+) = (?!null)`, "g"))].map(m => m[1]))) { seen++; /* (one that's cleared as the town opens hasn't been cleared as it closes: the tide's Now button was missed that way) */ if (name !== "townModelOn" && new RegExp(`(?<![\\w$.])${v}\\.${on} = (?:[\\w.]+ = )*null`).test(body)) continue;
      if ([...ids[v]].some(id => (off.includes(id) && ["onclick", "oninput", "onkeydown", "onkeyup", "onblur"].includes(on)) || new RegExp(`"${id}"[^\\n]{0,120}\\.${on} = null`).test(closing) || (id === "bsFlyJump" && /T\.jumpBack/.test(closing)))) continue;
      left.push(`${name}: #${[...ids[v]].join(" or #")}.${on}`); }
    if (name === "townModelOn") for (const [, n] of body.matchAll(/(?:globalThis|window)\.(an[A-Z]\w*) = (?:says\(|\([\w, ]*\) =>|\w+ => |stripAsset\?\.|rodAsset\?\.outline|streetsAsset\.|ownMoo\.(?:some|find))/g)) { names++; if (!asked.includes(n) && !new RegExp(`globalThis\\.${n} = null`).test(closing)) left.push(`${name}: ${n}`); } });
  assert.ok(seen > 15, `only ${seen} buttons found: has the way they're set changed?`); assert.ok(names > 20, `only ${names} names found`); assert.deepEqual([...new Set(left)], []); });

// Safari's engine kept the painted signs of every town after the first, though nothing could see them any more, about 200 MB each time Moorooka started again: they're emptied as it closes (25 December 2026)
test("a closing Moorooka empties the pictures painted for it, but not one the next town uses too, and not while it's open", async () => {
  const code = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn(")), pic = more => ({ width: 512, height: 256, getContext() {}, ...more });
  const open = (place, phone = true) => { let now = 0; const T = { on: true }, box = { children: [] }, made = [], spinner = { hidden: true };
    const env = { BS: { town: T }, exLoad: null, navigator: { deviceMemory: 8 }, matchMedia: () => ({ matches: phone }), invGraphics: {}, invGraphicsPresets: ["auto", "low", "medium", "high"], localStorage: { getItem: () => JSON.stringify({ gv: 2, lock: "medium" }), setItem() {} }, exploreName: () => place, townFlatParts: q => q, $: () => spinner, bsNote() {}, console, window: {}, performance: { now: () => now }, requestAnimationFrame(f) { queueMicrotask(() => { now += 16; f(now); }); }, setTimeout(f, ms) { if (ms < 500) queueMicrotask(f); } };
    const lib = { create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root; const M = { level: o.quality, ready: Promise.resolve(), closed: 0, dispose() { M.closed++; }, addParts: () => ({ remove() {} }) }; made.push(M); return M; } };
    return { m: vm.runInNewContext(code + ";townModelPair", env)(T, lib, box, { place }, {}, {}), T, made }; };
  { const t = open("moo"); await t.m.ready; const a = pic(), b = pic(), kept = pic({ kept: true }), img = { width: 9, height: 9 }; t.m.addParts([{ map: a }, { map: a }, {}, { map: kept }]); const h = t.m.addParts([{ map: b }, { map: img }]); assert.deepEqual([a.width, b.width], [512, 512]); h.remove(); t.m.dispose(); assert.equal(t.made[0].closed, 1); assert.deepEqual([a.width, a.height, b.width, b.height], [0, 0, 0, 0]); assert.deepEqual([kept.width, kept.height, img.width], [512, 256, 9]); }
  { const t = open("moo", false); await t.m.ready; const a = pic(); t.m.addParts([{ map: a }]); assert.equal(await t.T.pair.setGraphics("low"), true); assert.equal(a.width, 512, "a change of graphics isn't closing"); t.m.dispose(); assert.equal(a.width, 0); }
  for (const place of ["inv", "logan"]) { const t = open(place); await t.m.ready; const a = pic(); t.m.addParts([{ map: a }]); t.m.dispose(); assert.equal(a.width, 512, place); }
  assert.match(readFileSync(new URL("../town3d/moorooka-workshops.mjs", import.meta.url), "utf8"), /stripes = document\.createElement\("canvas"\); c\.kept = true/); });
