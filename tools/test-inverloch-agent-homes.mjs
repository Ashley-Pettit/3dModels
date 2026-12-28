// What each real estate agent is selling, from Sky view: node --test tools/test-inverloch-agent-homes.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// (just enough of a page for the signs and the bar to be made on)
class El { constructor(tag) { this.tag = tag; this.kids = []; this.at = {}; this.on = {}; this.style = {}; this.hidden = false; this.classList = { contains: () => false, toggle() {}, add() {}, remove() {} }; } append(...k) { for (const c of k) if (c instanceof El) c.up = this; this.kids.push(...k); } remove() { if (this.up) { this.up.kids = this.up.kids.filter(k => k !== this); this.up = null; } } replaceChildren(...k) { this.kids = k; } setAttribute(k, v) { this.at[k] = String(v); }
  addEventListener(k, f) { this.on[k] = f; } get textContent() { return this.text ?? this.kids.map(k => typeof k === "string" ? k : k.textContent).join(""); } set textContent(v) { this.text = v; } getBoundingClientRect() { return { left: 0, top: 0, right: 390, bottom: this.tag === "canvas" ? 844 : 180, width: 390, height: this.tag === "canvas" ? 844 : 74 }; } getContext() { return new Proxy({}, { get: (o, k) => k === "measureText" ? () => ({ width: 10 }) : o[k] ?? (() => {}), set: (o, k, v) => (o[k] = v, true) }); } find(cls) { for (const k of this.kids) if (k instanceof El) { if ((k.className || "").split(" ").includes(cls)) return k; const q = k.find(cls); if (q) return q; } return null; } }
const make = t => new El(t); globalThis.document = { createElement: make, createElementNS: (_, t) => make(t), head: make("head"), body: make("body"), querySelectorAll: () => [], querySelector: () => null, getElementById: () => null }; globalThis.matchMedia = () => ({ matches: false }); globalThis.addEventListener = globalThis.removeEventListener = () => {};
const { SHOPS } = await import("../town3d/inverloch-shops.mjs"), { installSales, pins, read } = await import("../town3d/inverloch-sales.mjs"), A = await import("../town3d/inverloch-agent-homes.mjs");
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), file = JSON.parse(text("town3d/inverloch-sales.json")), list = read(file), app = text("app.html"), shops = text("town3d/inverloch-shops.mjs"), sales = text("town3d/inverloch-sales.mjs"), mod = text("town3d/inverloch-agent-homes.mjs"), offices = SHOPS.filter(s => s.k === "Real estate"), agencies = [...new Set(list.map(s => s.agency))];
const town = () => { const cam = { x: 0, y: 2000, z: 1500, yaw: 0, pitch: -.84 }, made = [], T = { walk: false, tween: null, whatson: { rested: [], rest(v) { this.rested.push(v); } } }, F = { pos: { x: 0, y: 200, z: 0 }, yaw: 0, pitch: -.7, ceil: 4000 }, m = { groundAt: () => 10, getCamera: () => cam, fov: () => 60, addParts: p => { made.push(...p); return { remove() { made.splice(made.indexOf(p[0]), 1); } }; } }, root = make("div"), said = [], { houses, homes, ...plain } = file;
  T.toMode = walk => { T.walk = walk; }; const S = T.sales = installSales(T, m, plain, { root, canvas: make("canvas"), fly: () => F, free: () => { T.walk = false; }, toast: t => said.push(t), town: "Inverloch" }); return { T, F, S, m, made, root, said, up: n => made.some(p => !p.map && p.positions.length === pins(list.slice(0, n), list.slice(0, n).map(() => 10), 52).positions.length) }; };

const now = performance.now; let ahead = 0; performance.now = () => now.call(performance) + ahead; const tick = S => { ahead += 1000; S.frame(); };  // (the pins are laid four times a second)

test("every real estate office in town asks what it's selling, by the name its homes are listed under", () => {
  const { S } = town(); assert.ok(offices.length >= 5); for (const s of offices) { const H = S.homesOf(s), n = list.filter(q => q.agency === (s.sells || s.n)).length; assert.equal(H.n, n, s.n); assert.equal(H.ask, `What houses is ${s.sells || s.n} selling in Inverloch?`); if (n) assert.match(H.note, new RegExp(`^${n} for sale\\. See (it|them) from Sky view\\.$`)); else assert.match(H.none, /^No houses for sale in Inverloch on our list, as of \d+ \w+ \d{4}\.$/); }
  // (the three with the most to sell all have an office here. If the list ever calls one something else, its office would say it had none)
  for (const a of ["Ray White", "Stockdale & Leggo", "Barry Plant"]) assert.ok(agencies.includes(a) && offices.some(s => (s.sells || s.n) === a), a); assert.equal(S.homesOf({ n: "A cafe", k: "Cafe" }), null);
});
test("only that agent's pins are up, and it's all as it was afterwards", () => {
  const { S, T, up } = town(); let told = 0; const spots = S.just("Barry Plant", () => told++), n = list.filter(s => s.agency === "Barry Plant").length; assert.equal(spots.length, n); assert.ok(S.on && S.only === "Barry Plant" && up(n) && !up(list.length)); assert.equal(S.layer.on(), false, "Layers doesn't say every home's pin is up");
  S.just(); assert.equal(told, 1); assert.ok(!S.on && !S.only && !up(n));
  // with everyone's on to start with, they come back; from one agent to another; and For sale in Layers, or going back on foot, ends it
  S.show(true); tick(S); assert.ok(up(list.length)); S.just("Ray White", () => told++); assert.ok(up(51) && !up(list.length)); S.just("Barry Plant", () => told++); assert.equal(told, 2); assert.ok(up(n)); S.just(); assert.ok(S.on && !S.only); tick(S); assert.ok(up(list.length)); S.show(false); assert.ok(!S.on);
  S.just("Barry Plant", () => told++); S.layer.toggle(); assert.equal(told, 4); assert.ok(S.on && !S.only && S.layer.on()); S.layer.toggle(); assert.ok(!S.on); S.just("Barry Plant", () => told++); T.walk = true; tick(S); assert.equal(told, 5); assert.ok(!S.on && !S.only);
});
test("it goes up from the office to look at them, says whose they are, and its x puts it all back", () => {
  const { T, F, S, m, root } = town(), at = { T, m, S, name: "Homes & Acreage", on: "23 December 2026", pin: () => make("svg"), root, canvas: make("canvas"), fly: () => F }; T.walk = true;
  T.race = { active: () => true }; assert.equal(A.showAgent(at), false, "not in a race"); T.race = null; T.tag = { active: () => true }; assert.equal(A.showAgent(at), false, "nor in Escape Artist"); T.tag = null; assert.ok(T.walk && !S.only);
  assert.equal(A.showAgent(at), true); assert.equal(T.walk, false); const bar = root.find("bs-agent"); assert.equal(bar.textContent, "Homes & Acreage: 1 for saleTap the pin for its listing. Checked 23 December.\u00d7"); assert.ok(T.tween.ms > 1000 && T.tween.b.y > 100 && T.tween.a.y === 200); assert.deepEqual(T.whatson.rested, [true]);
  bar.kids.at(-1).on.click({ stopPropagation() {} }); assert.equal(root.find("bs-agent"), null); assert.deepEqual(T.whatson.rested, [true, false]); assert.ok(!S.only && !S.on);
});
test("all of an agent's homes fit on the screen, on a phone either way up, a tablet and a computer", () => {
  const t = Math.tan(Math.PI / 6); for (const [w, h] of [[390, 844], [844, 390], [820, 1180], [1280, 720]]) for (const a of agencies) { const pts = list.filter(s => s.agency === a).map(s => [s.x, 20, s.z]), o = { aspect: w / h, box: [104 / w / 2 - 1, 1 - 104 / w / 2, 300 / h > .6 ? -.4 : 300 / h - 1, 1 - Math.min(.6, 420 / h)] }, v = A.view(pts, o), say = `${a} at ${w} x ${h}`;
    assert.ok(v.out <= Math.floor(pts.length / 7), `${say}: ${v.out} left out`); assert.ok(v.y > 100 && v.y < 3900, `${say}: ${v.y} m up`); if (w > h) assert.equal(v.yaw, 0, "north at the top");
    const on = pts.filter(([x, y, z]) => { const sn = Math.sin(v.yaw), cs = Math.cos(v.yaw), sp = Math.sin(v.pitch), cp = Math.cos(v.pitch), vx = x - v.x, vy = y - v.y, vz = z - v.z, z1 = sn * vx + cs * vz, d = sp * vy - cp * z1; return d > 1 && Math.abs((cs * vx - sn * vz) / d / t / o.aspect) < 1 && Math.abs((cp * vy + sp * z1) / d / t) < 1; }).length; assert.ok(on >= pts.length - v.out, `${say}: ${on} of ${pts.length}`); }
});
test("it's fetched when the question's pressed, with a spinner till then", () => {
  assert.ok(!app.includes("inverloch-agent-homes")); assert.ok(!shops.includes("inverloch-agent-homes.mjs?v=")); assert.equal((sales.match(/inverloch-agent-homes\.mjs\?v=/g) || []).length, 1); assert.match(sales, /load: \(\) => import\("\.\/inverloch-agent-homes\.mjs\?v=\d+"/);
  assert.match(shops, /pin\.replaceWith\(spin\)/); assert.match(shops, /\.bs-shop \.homes i \{[^}]*animation: shopSpin/); assert.match(shops, /That didn't load\. Check you're online/); assert.ok(app.includes("{ homes: s => T.sales?.homesOf?.(s) || null }"));
  // (the tap that opens a card comes up as a click on whatever's under the finger: it doesn't press what's just come up)
  assert.match(shops, /settle\(\); P\.shop = s;/); assert.match(shops, /card\.inert = true; P\.wait = setTimeout/); assert.match(text("town3d/inverloch-prime-signs.mjs"), /P\.leave\?\.\(\); settle\(\);/);
  // (and nothing of it can hold a thumb up)
  assert.deepEqual([...new Set([...mod.matchAll(/addEventListener\("(\w+)"/g)].map(q => q[1]))], ["click"]);
  const v = (src, f) => [...new Set([...src.matchAll(new RegExp(f.replace(".", "\\.") + "\\?v=(\\d+)", "g"))].map(q => q[1]))]; assert.deepEqual(v(app, "inverloch-shops.mjs"), v(text("town3d/moorooka-shops.mjs"), "inverloch-shops.mjs")); assert.equal(v(app, "inverloch-sales.mjs").length, 1);
});
// (Moorooka's offices, 27 December 2026: the same question, off its own list)
test("Moorooka's offices ask it too, by the names their homes are listed under", async () => {
  const M = await import("../town3d/moorooka-shops.mjs"), i = app.indexOf("  const MOO_FRONTS = ["), fronts = new Function(app.slice(i, app.indexOf("\n  ];", i)) + "\n  ];\nreturn MOO_FRONTS;")(), theirs = M.list(fronts).filter(s => /real estate/i.test(s.k || "")), homes = read(JSON.parse(text("town3d/moorooka-sales.json")));
  assert.equal(theirs.length, 5); const has = n => homes.filter(h => h.agency === n).length; for (const [n, least] of [["Atlas Brisbane", 5], ["Ray White Moorooka", 1], ["REMAX HRG", 1]]) { assert.ok(theirs.some(s => s.n === n), `${n} has no office`); assert.ok(has(n) >= least, `${n}: ${has(n)} homes`); }
  // (the biggest seller with an office in the model is one of them, and nobody's office is given another's homes)
  for (const s of theirs) assert.ok(!s.sells || has(s.sells), s.n); assert.match(app, /inv \|\| cfg\.place === "moo" \? \{ homes: s => T\.sales\?\.homesOf\?\.\(s\) \|\| null \}/); assert.match(text("town3d/moorooka-shops.mjs"), /homes \? \{ homes \} : \{\}/);
});
