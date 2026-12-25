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
const letGo = between("  function townLetGo(T) {", "\n  }") + "\n  }", opening = between("    const old = { tip: tip.textContent,", "    jump.hidden = true; tip.textContent = \"Loading");
const page = () => { const E = {}, $ = id => E[id] ||= { id, textContent: "", hidden: true, onclick: null, kids: [], replaceChildren(...k) { this.kids = k; } }; return { E, $, BS: { fly: {} }, window: {}, globalThis: {} }; };
const on = p => new Function("$", "BS", "window", "globalThis", `${letGo}\nreturn { open(T) { const tip = $("bsFlyTip"), jump = $("bsFlyJump");\n${opening}\n jump.onclick = () => T.hall; }, close: townLetGo };`)(p.$, p.BS, p.window, p.globalThis);

test("towns opened one after another in the same page: each closed one can go, and the Jump button is Explore's own again", async () => {
  const p = page(), P = on(p), own = () => "Explore's own"; p.$("bsFlyJump").onclick = own; const gone = [];
  for (let i = 0; i < 4; i++) { const T = { hall: new Float64Array(1000), n: i }; P.open(T); assert.equal(p.$("bsFlyJump").onclick(), T.hall); p.$("bsMe").kids = [() => T]; p.$("bsEmotes").kids = [() => T]; p.BS.mapStyle = () => T; p.BS.fly.heightAt = () => T; p.window.anScene = p.window.anCam = p.window.anRenderer = p.window.anTerrain = { T }; p.globalThis.anStandY = () => T; gone.push(new WeakRef(T)); P.close(T); }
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
