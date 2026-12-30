// For sale's own button, where Pipes was, and Pipes inside Layers (Ash, 28 December 2026: "Put the pipes menu into layers, then take out for sale and put that where pipes was").
// Run with node --test tools/test-inverloch-for-sale-button.mjs. The button's own code is lifted out of app.html and run with stand-ins; Moorooka has it as well as Inverloch, and Logan, with nothing for sale, doesn't
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), services = read("town3d/logan/services/services.mjs"), council = read("town3d/moorooka/council/council.mjs");
const words = vm.runInNewContext(`(() => { ${app.slice(app.indexOf("  const LAYERS_ICON = "), app.indexOf("  const FLOOD_LAYERS_BCC = "))} return SVC_WORDS; })()`);

class El { constructor() { this.attrs = { "aria-haspopup": "menu", "aria-expanded": "false", "aria-pressed": "false" }; this.innerHTML = "pipes"; this.className = ""; this.title = "Pipes (9)"; this.dataset = { key: "9" }; this.hidden = true; const L = this.names = new Set(); this.classList = { add: n => L.add(n), remove: n => L.delete(n), toggle: (n, on) => on ? L.add(n) : L.delete(n), contains: n => L.has(n) }; this.style = {}; }
  getAttribute(k) { return this.attrs[k] ?? null; } setAttribute(k, v) { this.attrs[k] = String(v); } removeAttribute(k) { delete this.attrs[k]; } contains() { return false; } querySelector() { return null; } querySelectorAll() { return []; } remove() {} appendChild() {} focus() {} }
const open = async (place, sales = true) => { const els = {}, $ = id => els[id] ??= new El(), made = [], seen = []; let on = false, now = 1000;
  const layer = { on: () => on, toggle: () => { on = !on; if (on && T.walk) { T.walk = false; seen.push("up to Sky view"); } } }, T = { walk: true, sales: sales ? { layer } : null, whatson: { layer: { id: "whatson" } } };
  const lib = { view: v => seen.push(v === "eo" ? "Layers" : "Pipes"), frame() {}, dispose() {} }, dyn = "loading ||= import(", src = app.slice(app.indexOf("  function townServices("), app.indexOf("  function townGpsRibbon(")); assert.ok(src.includes(dyn));
  const ctx = { $, SVC_WORDS: words, SALE_ICON: "sign", BS: { B: { THREE: { PerspectiveCamera: class {}, Vector3: class {} } } }, URL, document: { baseURI: "https://example.test/", createElement: () => new El(), addEventListener() {}, removeEventListener() {}, querySelector: () => null }, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => "1", setItem() {} }, performance: { now: () => now }, toast() {}, esc: x => x, adminOn: () => false, console, clearInterval() {}, setTimeout, fetchIt: async () => ({ create: async c => { made.push(c); return lib; } }) };
  const make = vm.runInNewContext(src.replace(dyn, "loading ||= fetchIt(") + ";townServices", ctx), S = make(T, {}, {}, () => 0, { place, services: "s/", assets: "town3d/", eo: place !== "moo" }, () => {}, null, null);
  return { S, T, layers: $("bsEoBtn"), btn: $("bsSvcBtn"), list: $("bsSvcList"), made, seen, tick: ms => { now += ms; S.frame(); }, set: v => { on = v; } }; };

test("one press goes up to Sky view with the pins on, and the next turns them off", async () => { for (const place of ["inv", "moo"]) { const w = await open(place); const { btn, T, seen } = w;
  assert.equal(btn.hidden, false); assert.match(btn.innerHTML, /For sale/); assert.match(btn.attrs["aria-label"], /^For sale: /); assert.equal(btn.title, btn.attrs["aria-label"] + " (9)"); assert.ok(!("aria-haspopup" in btn.attrs) && !("aria-expanded" in btn.attrs), "it's a switch, not a menu");
  btn.onclick(); assert.deepEqual(seen, ["up to Sky view"]); assert.equal(btn.attrs["aria-pressed"], "true"); btn.onclick(); assert.equal(btn.attrs["aria-pressed"], "false"); assert.equal(seen.length, 1);
  btn.onclick(); T.walk = true; btn.onclick(); assert.equal(T.walk, false, "back on foot with them on, it takes you up to them"); assert.equal(btn.attrs["aria-pressed"], "true");
  w.set(false); w.tick(500); assert.equal(btn.attrs["aria-pressed"], "false", "and it follows what an agent's card does"); assert.equal(w.made.length, 0, "nothing's fetched for it"); } });

test("Pipes is in Layers, and For sale isn't in it twice", async () => { for (const place of ["inv", "moo"]) { const w = await open(place); await w.layers.onclick(); await new Promise(ok => setTimeout(ok, 5)); assert.deepEqual(w.seen, ["Layers"]); const c = w.made[0]; assert.equal(c.pipesIn, true); assert.equal(c.btn, null); assert.deepEqual([...c.more].map(q => q.id), ["whatson"]); assert.equal(w.list.hidden, false);
  w.btn.onclick(); assert.equal(w.list.hidden, true, "pressing For sale shuts Layers"); }
  // the pipes' own list, and Layers with it in
  assert.match(services, /return moreHtml\(\) \+ \(PIPES_IN \? pipesHtml\(\)/); assert.match(services, /const pipesHtml = \(\) => sec\("Pipes"\)/); assert.match(services, /PIPES_IN \|\| !PIPES\.includes\(t\)/, "and the Layers button lights for them");
  assert.match(council, /moreHeads\(\) \+ \(PIPES_IN \? sec\("Pipes"\) \+ shown\.filter\(L => PIPED\.has\(L\.id\)\)/); assert.match(council, /PIPES_IN \|\| !PIPED\.has\(id\)/); for (const s of [services, council]) assert.doesNotMatch(s, /ctx\.btn\.setAttribute/, "there may be no Pipes button"); });

test("Logan has nothing for sale and keeps Pipes, and so does any town whose list of homes couldn't be fetched", async () => { assert.equal(words.logan.sale, undefined);
  for (const w of [await open("logan"), await open("inv", false)]) { assert.equal(w.btn.innerHTML, "pipes"); assert.match(w.btn.attrs["aria-label"], /^Pipes: /); assert.equal(w.btn.attrs["aria-haspopup"], "menu"); await w.btn.onclick(); await new Promise(ok => setTimeout(ok, 5)); assert.deepEqual(w.seen, ["Pipes"]); assert.equal(w.made[0].pipesIn, false); assert.equal(w.made[0].btn, w.btn); } });

test("leaving a town puts the button back as the page has it", async () => { const w = await open("moo"); w.S.dispose(); assert.equal(w.btn.innerHTML, "pipes"); assert.equal(w.btn.attrs["aria-haspopup"], "menu"); assert.equal(w.btn.title, "Pipes (9)"); assert.equal(w.btn.hidden, true); assert.equal(w.btn.onclick, null); });

test("Prime's tour of the buttons says the same", async () => { const { steps } = await import("../town3d/inverloch-prime-menu.mjs"); for (const touch of [false, true]) { const names = steps(touch).map(s => s.n); assert.ok(names.includes("For sale") && !names.includes("Pipes")); assert.equal(names.indexOf("For sale"), names.indexOf("Layers") + 1); } });
