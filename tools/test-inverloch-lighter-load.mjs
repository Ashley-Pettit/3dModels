// What's finished with is let go of while Inverloch opens (25 December 2026). Ash's iPhone kept closing the page before the town was up: "crash during load on iOS". The page got to 2.2 GB in Safari's
// engine, most of it lists and pictures nobody needed any more. How to weigh it: tools/memory/README.md
import test from "node:test";
import assert from "node:assert/strict";
import v8 from "node:v8";
import vm from "node:vm";
import { readFileSync } from "node:fs";

v8.setFlagsFromString("--expose-gc"); const gc = vm.runInNewContext("gc"), settle = async () => { for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r, 5)); gc(); } };
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };

// ---- handing each piece to the graphics chip as it's added
const code = between("    let quay = null; const weigh", "    // Ordinary native cars use their surveyed home position"), gone = between("  const PICTURE_GONE = {", "\n");
class Canvas { constructor(w, h) { this.width = w; this.height = h; } }
class Thing { constructor(more) { Object.assign(this, { children: [], visible: true, frustumCulled: true }, more); } traverse(f) { f(this); for (const c of this.children) c.traverse(f); } traverseVisible(f) { if (!this.visible) return; f(this); for (const c of this.children) c.traverseVisible(f); } }
class Scene extends Thing { constructor() { super({ isScene: true }); } }
class Basic { constructor() { this.isMeshBasicMaterial = true; } }
const mesh = (mb, more = {}) => new Thing({ isMesh: true, geometry: { index: null, attributes: { position: { array: { byteLength: mb * 1e6 } } } }, material: {}, ...more }), guest = (...kids) => new Thing({ name: "guest", children: kids });
const town = (own = [mesh(1)]) => { const scene = new Scene(), sent = [], pictures = [], said = []; scene.children = [new Thing({ name: "buildings", children: own }), new Thing({ isMesh: true, geometry: { attributes: {} }, material: new Basic() })];
  const renderer = { autoClear: true, initTexture: t => pictures.push(t), render(s, eye) { sent.push({ all: [...s.children], culled: s.children.some(o => o.frustumCulled), wipes: this.autoClear, paint: s.overrideMaterial, eye }); if (renderer.breaks) throw new Error("lost"); } };
  const env = { exLoad: {}, mooPhone: false, graphics: {}, touch: false, cur: { insides: () => ({ scene, renderer, camera: { clone: () => "a camera of its own" } }) }, HTMLCanvasElement: Canvas, console: { warn: (...a) => said.push(a.join(" ")) } }; env.PICTURE_GONE = new Function("console", `${gone}\nreturn PICTURE_GONE;`)(env.console);
  const P = new Function("env", `with (env) { ${code}\n return { letGo, get waiting() { return quay && quay.all.children.length; }, get quay() { return quay; } }; }`)(env);
  return { scene, renderer, sent, pictures, said, env, P, add(g) { scene.children.push(g); P.letGo(); return g; } }; };

test("shapes are sent about 8 MB at a time, the model's own with the first, each of them once, in a pass that paints nothing", () => {
  const own = [mesh(1), mesh(1, { visible: false }), mesh(1, { isInstancedMesh: true }), mesh(1, { isSkinnedMesh: true })], T = town(own), a = T.add(guest(mesh(3))), b = T.add(guest(mesh(2, { frustumCulled: false }))); assert.equal(T.sent.length, 0, "not yet"); const c = T.add(guest(mesh(2.5)));
  assert.equal(T.sent.length, 1); const S = T.sent[0]; assert.deepEqual(new Set(S.all.filter(o => o.geometry.attributes.position)), new Set([own[0], a.children[0], b.children[0], c.children[0]])); assert.equal(S.culled, false, "all of them, wherever you look"); assert.equal(S.wipes, false, "what's on the screen stays");
  assert.equal(S.paint.colorWrite, false); assert.equal(S.paint.depthWrite, false); assert.equal(S.eye, "a camera of its own"); assert.equal(T.renderer.autoClear, true); assert.deepEqual([own[0], a.children[0], b.children[0]].map(o => o.frustumCulled), [true, true, false], "each as it was");
  T.P.letGo(); T.add(guest(mesh(5))); assert.equal(T.sent.length, 1); T.add(guest(mesh(4))); assert.equal(T.sent.length, 2); assert.equal(T.sent[1].all.length, 2, "nothing twice"); assert.deepEqual(T.said, []); });

test("a sign's picture is sent as it's added, and only its size is kept", () => {
  const T = town(), cv = new Canvas(2048, 512), t = { source: { data: cv } }, photo = { source: { data: { width: 9, height: 9, src: "a file" } } }; T.add(guest(mesh(1, { material: { map: t } }), mesh(1, { material: { map: photo } })));
  assert.deepEqual(T.pictures, [t], "drawn ones only"); assert.deepEqual(t.source.data, { width: 2048, height: 512 }); assert.equal(photo.source.data.src, "a file"); t.needsUpdate = true; assert.equal(T.said.length, 1, "asking for it again says so, and leaves the sign up"); });

// (26 December 2026: weighed in Safari on a simulated iPhone, a canvas is held three times over, and until the engine next clears up)
test("on a phone the canvas it was painted on is emptied as well, unless it's one that's used again. On a computer it's left alone", () => { for (const [touch, kept, left] of [[true, false, 0], [true, true, 2048], [false, false, 2048]]) {
  const T = town(); T.env.touch = touch; const cv = Object.assign(new Canvas(2048, 512), kept ? { kept } : {}), t = { source: { data: cv } }; T.add(guest(mesh(1, { material: { map: t } }))); if (kept) { assert.equal(t.source.data, cv, "one that's wanted again can be sent again"); assert.ok(!t.anSent); } else assert.deepEqual(t.source.data, { width: 2048, height: 512 }); assert.equal(cv.width, left); assert.equal(!!cv.anGone, !left); assert.deepEqual(T.said, []); }
  { const T = town(), cv = new Canvas(512, 1024), a = { source: { data: cv } }, b = { source: { data: cv } }; T.env.touch = true; T.add(guest(mesh(1, { material: { map: a } }), mesh(1, { material: { map: b, emissiveMap: b } }))); assert.deepEqual(T.pictures, [a, b], "two pieces that come together with one picture, laid on differently, both have it"); assert.deepEqual(b.source.data, { width: 512, height: 1024 }); assert.equal(cv.width, 0); }
  { const T = town(), cv = new Canvas(2048, 1112), same = { equals: () => true }, a = { source: { data: cv }, repeat: same }, b = { source: { data: cv }, repeat: same }, one = mesh(1, { material: { map: a } }), two = mesh(1, { material: { map: b, emissiveMap: b } }); T.env.touch = true; T.add(guest(one, two)); assert.deepEqual(T.pictures, [a], "laid on the same way: one copy on the graphics chip"); assert.equal(two.material.map, a); assert.equal(two.material.emissiveMap, a); assert.equal(cv.width, 0); assert.deepEqual(T.said, []); }
  assert.match(app, /map: townKept\(mat\.map\?\.image\), mapRepeat/, "the weather's own pictures are kept: the next town opened uses them"); assert.match(readFileSync(new URL("../town3d/inverloch-wildlife.mjs", import.meta.url), "utf8"), /art\.kept = true/); });

// (Ash, 28 December 2026, with a picture of the wildlife van all black: "bug when sharing vehicle, driver may have press i". Its logo is one picture for every van. Putting the Lights on makes a new van for whoever's looking on
// and takes the old one away, and the picture with it: with only its size left here, there was nothing to send for the new one)
test("a picture several things share is still there to send again after one of them's taken away", () => { const T = town(), cv = Object.assign(new Canvas(1024, 1024), { kept: true }), t = { source: { data: cv } }; T.env.touch = true; T.add(guest(mesh(1, { material: { map: t } }))); assert.deepEqual(T.pictures, [t]); assert.equal(t.source.data, cv); assert.equal(Object.getOwnPropertyDescriptor(t, "needsUpdate"), undefined, "and it can be asked for"); });

test("once the loading screen's gone nothing's sent early, and nothing's held on to", () => {
  const T = town(); T.add(guest(mesh(3))); assert.ok(T.P.waiting > 0); T.env.exLoad = null; const cv = new Canvas(64, 64), late = guest(mesh(30, { material: { map: { source: { data: cv } } } })); T.add(late);
  assert.equal(T.sent.length, 0); assert.equal(T.pictures.length, 0); assert.equal(late.children[0].material.map.source.data, cv); assert.equal(T.P.quay, null); });

test("if it can't be sent, the town still opens: said once, and every shape's as it was", () => { const T = town(); T.renderer.breaks = true; const g = T.add(guest(mesh(9))); assert.equal(T.said.length, 1); assert.equal(g.children[0].frustumCulled, true); assert.equal(T.renderer.autoClear, true); assert.equal(T.P.waiting, 0); });

// (it held the whole first town of the page in Chrome and in Safari's engine, until it was made outside: tools/memory/reopen.cjs)
test("what stops a picture being asked for again is made outside any town", () => { assert.ok(app.indexOf("  const PICTURE_GONE = {") < app.indexOf("  function townModelPair(")); assert.doesNotMatch(code, /defineProperty\([^)]*\{/); });

// ---- one town for the visit: nothing's kept for laying a second
const pairSource = app.slice(app.indexOf("  function townModelPair("), app.indexOf("  function townModelOn("));
const pair = async ({ preset, phone, inPlace = true }) => { const T = { on: false }, models = [], box = { children: [] }, env = { BS: { town: T }, navigator: { deviceMemory: 8 }, matchMedia: () => ({ matches: phone }), invGraphics: { preset, frameTarget: 60 }, invGraphicsPresets: ["auto", "low", "medium", "high"], localStorage: { getItem: () => null, setItem() {} }, exLoad: null,
    $: () => ({ hidden: true }), bsNote() {}, console, window: {}, performance: { now: () => 0 }, requestAnimationFrame() {}, setTimeout() {} };
  const lib = { create(node, options) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root; const M = { quality: options.quality, ready: Promise.resolve(), dispose() {}, addParts: () => ({ setMatrix() {} }) }; if (inPlace) M.setQualityInPlace = async () => false; models.push(M); return M; } };
  const m = vm.runInNewContext(pairSource + ";townModelPair", env)(T, lib, box, { place: "inv" }, {}, {}); await m.ready; return { m, T, models }; };
const kept = async how => { const P = await pair(how), held = (() => { const parts = [{ positions: new Float32Array(1000) }]; P.m.addParts(parts); return new WeakRef(parts); })(); await settle(); return [!!held.deref(), P]; };

test("a phone, or a level that's fixed, doesn't keep what it's handed the model. A computer on Auto does, to lay it again in the sharper town", async () => {
  assert.equal((await kept({ preset: "medium", phone: true }))[0], false, "a phone at a fixed level"); assert.equal((await kept({ preset: "auto", phone: true }))[0], false, "a phone on Auto, which changes in place"); assert.equal((await kept({ preset: "high", phone: false }))[0], false, "a computer at a fixed level");
  const [there, P] = await kept({ preset: "auto", phone: false }); assert.equal(there, true, "a computer on Auto"); assert.equal(P.models.length, 1); assert.equal((await kept({ preset: "auto", phone: true, inPlace: false }))[0], true, "an older model that can't change in place"); });

// ---- the lists each place was gathered in
test("a place's lists are emptied once they've been handed over", async () => {
  for (const f of ["kit", "streets", "abeckett-top", "estate", "post-office", "williams", "open-house"]) { const src = read(`town3d/inverloch-${f}.mjs`); assert.match(src, /\(handed over: the lists/, f); assert.match(src, /\.length = 0/, f); }
  const { placesKit } = await import("../town3d/inverloch-kit.mjs"), g = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
  const was = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => g }) }; let parts = null; const kit = placesKit({ Color: class { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(9) } } }; } } }, {}, { groundAt: () => 0, addParts: p => { parts = p; } }), K = kit.place({}, "x");
  K.box([0, 0], [1, 0], 2, 3, 1, 0, 0x884422); const n = K.solid.P.length; assert.ok(n > 0); const r = kit.finish(); globalThis.document = was; assert.equal(K.solid.P.length + K.solid.C.length, 0); assert.ok(parts.some(p => p.positions.length === n), "what was handed over is whole"); assert.ok(r.triangles >= n / 9); });
