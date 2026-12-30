// Moorooka opens light on a phone and turns itself up (26 December 2026). Ash, with Safari's "A problem repeatedly occurred" on it: "Fix moorooka, keep initial load light and dial up if possible". A first visit built the
// town twice, side by side, and every visit after that sat at 1.5 GB, where Safari starts closing pages. How to weigh it: tools/memory/README.md. (Named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const pairCode = between("  function townModelPair(", "  function townModelOn(");

// ---- the pair of models in a made-up page with a clock of its own: `frame` is how long each frame takes, `loading` is the loading screen, `held` a thumb on a stick
const open = async ({ phone = true, saved = null, frame = 16, place = "moo", held = false } = {}) => {
  let now = 0, n = 0; const q = [], at = (f, t) => { q.push({ f, t, n: n++ }); return n; }, box = { children: [] }, models = [], stored = {}, S = { frame, held }, T = { on: false };
  const env = { BS: { town: T, fly: { joys: [{ held: () => S.held }], keys: new Set() } }, exLoad: {}, document: { hidden: false }, navigator: { deviceMemory: 8 }, matchMedia: () => ({ matches: phone }), invGraphics: {}, invGraphicsPresets: ["auto", "low", "medium", "high"], localStorage: { getItem: () => saved && JSON.stringify(saved), setItem(k, v) { stored[k] = JSON.parse(v); } },
    exploreName: () => place, townFlatParts: p => p, $: () => ({ hidden: true }), bsNote() {}, console, window: {}, performance: { now: () => now }, setTimeout: (f, ms = 0) => at(f, now + ms), requestAnimationFrame: f => at(() => f(now), now + S.frame) };
  const lib = { create(node, o) { const root = { dataset: {}, style: {} }; node.children.push(root); node.lastElementChild = root; const sun = { isDirectionalLight: true, castShadow: true, shadow: { intensity: 1 } }, shadowMap = { autoUpdate: true, needsUpdate: false };
    const M = { level: o.quality, sun, shadowMap, ready: Promise.resolve(), dispose() {}, addParts: () => ({ setMatrix() {}, remove() {} }), lgDebug: () => ({ scene: { children: [], traverse: f => f(sun) }, renderer: { shadowMap, domElement: { width: 786, clientWidth: 393 } }, pixelRatioMax: 2 }) }; models.push(M); return M; } };
  const m = vm.runInNewContext(pairCode + ";townModelPair", env)(T, lib, box, { place }, {}, {}); await m.ready;
  const run = async ms => { const end = now + ms, seen = []; for (;;) { q.sort((a, b) => a.t - b.t || a.n - b.n); if (!q.length || q[0].t > end) break; const e = q.shift(); now = Math.max(now, e.t); e.f(); await new Promise(r => setImmediate(r)); seen.push(models[0].sun.shadow.intensity); } now = end; return seen; };
  const lit = () => { const M = models[0]; assert.equal(M.shadowMap.autoUpdate, M.sun.shadow.intensity > 0, "drawn when they show, and only then"); return M.shadowMap.autoUpdate; };
  // (the town's up, then the loading screen goes some seconds later, as it does)
  const play = async () => { T.on = true; await run(6000); env.exLoad = null; }; return { T, m, models, env, S, stored, run, lit, play }; };

test("a phone builds one Moorooka, the first time and every time: Medium, or Low if that's all it can do. A computer still opens light and swaps", async () => {
  for (const saved of [null, { gv: 2 }, { gv: 2, aq: "medium", q: "medium", ms: 9000 }, { gv: 2, aq: "medium", q: "medium", ms: 3000 }]) { const t = await open({ saved }); await t.play(); await t.run(40000); assert.deepEqual(t.models.map(M => M.level), ["medium"], JSON.stringify(saved)); assert.equal(t.T.pair.sharpening, false); }
  const slow = await open({ saved: { gv: 2, aq: "low" } }); await slow.play(); await slow.run(9000); assert.deepEqual(slow.models.map(M => M.level), ["low"]);
  const pc = await open({ phone: false, saved: { gv: 2 } }); await pc.play(); await pc.run(9000); assert.deepEqual(pc.models.map(M => M.level), ["low", "high"]); });

test("its shadows are drawn once behind the loading screen, off before it goes, and come up by themselves over half a second once it's run well for three", async () => {
  const t = await open(); t.T.on = true; await t.run(1400); assert.equal(t.lit(), true, "drawn first, so nothing's left to make"); await t.run(300); assert.equal(t.lit(), false); assert.equal(t.T.pair.quality, "low"); await t.run(30000); assert.equal(t.lit(), false, "not while it's loading");
  t.env.exLoad = null; await t.run(2500); assert.equal(t.lit(), false, "not straight away"); assert.match(t.T.pair.graphicsNow(), /shadows come on/); const up = await t.run(4000); assert.equal(t.lit(), true); assert.equal(t.T.pair.quality, "medium");
  const steps = up.slice(1).map((v, i) => v - up[i]).filter(v => v); assert.equal(up.at(-1), 1); assert.ok(steps.length >= 8 && steps.every(v => v > 0 && v < .15), "up a little at a time: " + steps.map(v => v.toFixed(2))); assert.equal(t.models.length, 1); });

test("never while a thumb is on a stick, or in a race", async () => {
  const t = await open(); await t.play(); t.S.held = true; await t.run(30000); assert.equal(t.lit(), false); t.S.held = false; await t.run(1500); assert.equal(t.lit(), true);
  const r = await open(); let racing = true; r.T.race = { active: () => racing }; await r.play(); await r.run(30000); assert.equal(r.lit(), false); racing = false; await r.run(6000); assert.equal(r.lit(), true); });

test("a phone held to 30 frames a second (Low Power Mode) still gets them; one that can't keep up doesn't, and opens on Low next time", async () => {
  const low = await open({ frame: 33 }); await low.play(); await low.run(9000); assert.equal(low.lit(), true); await low.run(20000); assert.equal(low.lit(), true, "and keeps them");
  const slow = await open({ frame: 60 }); slow.models[0].lgDebug = (was => () => { const d = was(); d.renderer.domElement.width = 393; return d; })(slow.models[0].lgDebug); await slow.play(); await slow.run(40000); assert.equal(slow.lit(), false); assert.equal(slow.stored["an3d-moo"]?.aq, "low"); assert.equal(slow.models.length, 1); });

test("if they slow it they go off again, and stay off a while", async () => { const t = await open(); await t.play(); await t.run(5000); assert.equal(t.lit(), true); t.S.frame = 50; await t.run(9000); assert.equal(t.lit(), false); t.S.frame = 16; await t.run(60000); assert.equal(t.lit(), false); assert.equal(t.models.length, 1); });

test("a level fixed in Settings has its shadows from the start, and picking one while it's opening is what you get", async () => {
  const t = await open({ saved: { gv: 2, lock: "medium" } }); await t.play(); await t.run(9000); assert.equal(t.lit(), true); assert.equal(t.T.pair.quality, "medium"); assert.equal(await t.T.pair.setGraphics("low"), true); await t.run(30000); assert.equal(t.lit(), false);
  const u = await open(); await u.play(); assert.equal(u.lit(), false); assert.equal(await u.T.pair.setGraphics("medium"), true); assert.equal(u.lit(), true); const v = await open(); await v.play(); assert.equal(await v.T.pair.setGraphics("low"), true); await v.run(30000); assert.equal(v.lit(), false); });

// ---- the signs' pictures: sent to the graphics chip as they're added, and their canvases emptied
test("on a phone each sign's picture is sent and its canvas emptied, the model's own too, but not one that's painted on again", () => {
  class Canvas { constructor(w, h) { this.width = w; this.height = h; } } const code = between("    let quay = null; const weigh", "    // Ordinary native cars use their surveyed home position"), gone = between("  const PICTURE_GONE = {", "\n");
  class Thing { constructor(more) { Object.assign(this, { children: [], visible: true, frustumCulled: true }, more); for (const c of this.children) c.parent = this; } traverse(f) { f(this); for (const c of this.children) c.traverse(f); } traverseVisible(f) { if (this.visible) { f(this); for (const c of this.children) c.traverseVisible(f); } } }
  const pic = more => ({ source: { data: Object.assign(new Canvas(512, 256), more) } }), mesh = map => new Thing({ isMesh: true, geometry: { attributes: {} }, material: { map } }), own = pic(), a = pic(), again = pic({ kept: true }), canvases = [own, a, again].map(t => t.source.data), sent = [];
  const scene = new Thing({ children: [new Thing({ name: "square", children: [mesh(own)] })] }), env = { exLoad: {}, touch: true, mooPhone: true, console, HTMLCanvasElement: Canvas, cur: { lgDebug: () => ({ scene, camera: { clone: () => "eye" }, renderer: { initTexture: t => sent.push([t, t.source.data.width]), render() {} } }) } }; env.PICTURE_GONE = new Function("console", `${gone}\nreturn PICTURE_GONE;`)({ warn() {} });
  const letGo = new Function("env", `with (env) { ${code}\n return letGo; }`)(env); const g = new Thing({ name: "guest", children: [mesh(a), mesh(again), mesh(null)] }); scene.children.push(g); letGo();
  assert.deepEqual(sent.map(q => q[1]), [512, 512, 512], "sent while it was still there"); assert.deepEqual(new Set(sent.map(q => q[0])), new Set([own, a, again])); assert.deepEqual(canvases.map(c => c.width), [0, 0, 512]); for (const t of [own, a]) { assert.deepEqual(t.source.data, { width: 512, height: 256 }); assert.equal(t.anSent, true); } assert.equal(again.source.data, canvases[2], "that one can be sent again"); });

test("the shops' pictures are 0.7 the size on a phone, laid out as if they were whole, and the joke people read is whole. On a computer nothing's changed", () => {
  const once = { willReadFrequently: true }, line = between("    const small = T.pair?.oneTown", "\n"), sized = phone => new Function("T", "window", "document", `${line}\nreturn sized;`)({ pair: { oneTown: phone } }, { anOnce: phone ? once : undefined }, { createElement: () => ({ width: 0, height: 0, getContext(k, o) { this.how = o; return { scale: (x, y) => { this.at = [x, y]; } }; } }) });
  const [c] = sized(true)(321, 128); assert.deepEqual([c.width, c.height], [225, 90]); assert.ok(Math.abs(c.at[0] * 321 - 225) < 1e-9 && Math.abs(c.at[1] * 128 - 90) < 1e-9, "to its very edges"); const [d] = sized(false)(321, 128); assert.deepEqual([d.width, d.height, d.at], [321, 128, undefined]); assert.equal(sized(true)(0.4, 0.4)[0].width, 1); assert.deepEqual([c.how, d.how], [once, undefined]);
  const shops = between("  function townShops(", "\n  }\n"); for (const n of ["sign", "tall", "lace", "fronts"]) assert.match(shops, new RegExp(`const ${n} = \\([^\\n]*(?:\\n[^\\n]*){0,24}?= sized\\(`), n); assert.match(shops, /const letters = lines => \{ const cv = tall\(jw, jh2, lines, \[[^\]]*\], null, jW, 1\)/); });

test("a picture that's painted once is painted in the page on a phone, wherever Moorooka paints one", () => {
  assert.match(app, /window\.anOnce = window\.anSmallGround \? \{ willReadFrequently: true \} : undefined;/); for (const f of ["strip", "workshops", "shops"]) { const s = read(`town3d/moorooka-${f}.mjs`); assert.match(s, /getContext\("2d", globalThis\.anOnce\)/, f); assert.doesNotMatch(s, /getContext\("2d"\)/, f); } assert.match(read("town3d/moorooka/moorooka-model.js"), /getContext\("2d",window\.anOnce\)/); });

// ---- the model: made with a fraction of the throwing away (tools/moorooka/light.py)
test("the model holds the patch, and both pages ask for the same one", () => {
  assert.match(execFileSync("python3", [new URL("moorooka/light.py", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /holds light/); const v = s => [...s.matchAll(/moorooka-model\.js\?v=(\d+)/g)].map(m => m[1]); assert.deepEqual(new Set([...v(app), ...v(read("beta/app.html"))]).size, 1); });

const model = read("town3d/moorooka/moorooka-model.js"), cut = "}function Z_("; globalThis.window = globalThis; assert.equal(model.split(cut).length, 2); (0, eval)(model.replace(cut, "}globalThis.__light={Shape:se,building:$_};function Z_("));
const { Shape, building } = globalThis.__light;

test("a shape's corners take 24 bytes and come out where they were put, facing the same way, in the same colour", () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, s = new Shape(), want = []; const add = (t, k) => { for (let i = 0; i < k; i++) { const p = Array.from({ length: 9 }, () => rnd() * 400 - 200), c = [rnd(), rnd(), rnd()], g = rnd() < .5 ? 1 : 0; t.tri(...p, c, g); want.push([p, c, g]); } };
  add(s, 900); const more = new Shape(); add(more, 400); const g = s.build(more), { position, normal, color, glow } = g.attributes; assert.equal(position.count, 3900); assert.equal(position.array.byteLength + normal.data.array.byteLength + color.data.array.byteLength, 3900 * 24 + 0 * 1, "24 bytes each"); assert.equal(glow.data, normal.data, "the light goes with the way it faces");
  want.forEach(([p, c, l], t) => { const u = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], v = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n);
    for (let k = 0; k < 3; k++) { const i = t * 3 + k; ["X", "Y", "Z"].forEach((a, j) => { assert.ok(Math.abs(position["get" + a](i) - p[k * 3 + j]) < 2e-5); assert.ok(Math.abs(normal["get" + a](i) - n[j] / L) < .005); assert.ok(Math.abs(color["get" + a](i) - c[j]) < 1e-5); }); assert.ok(Math.abs(glow.getW(i) * 6.35 - l) < 1e-6); } });
  assert.equal(s.anN + more.anN, 0, "emptied for the next"); });

test("a house is made once: from far off it's the first part of the same list, its walls and roof, without the windows and doors", () => {
  globalThis.anStyle = globalThis.anSet = () => null; globalThis.anShadeWall = undefined; building.road = () => [0, -20]; const make = (far, both) => { const s = new Shape(); if (both) s.anD = new Shape(); building(s, { yAt: () => 0 }, [0, 0, 12, 0, 12, 9, 0, 9], 4, 5.6, [150, 150, 150], 0, true, () => .5, 0, true, far); return s; };
  const whole = make(false), once = make(false, true), plain = make(true); assert.ok(plain.anN > 30 && whole.anN > plain.anN); assert.equal(once.anN + once.anD.anN, whole.anN, "all of it, in two parts"); assert.equal(once.anN, plain.anN); assert.deepEqual([...once.anR.p.slice(0, once.anN * 3)], [...plain.anR.p.slice(0, plain.anN * 3)]); assert.equal(once.anD.anR.p.length > 0, true); });

test("a picture is one on the graphics chip however often it's used, and is let go of with the last, unless the town keeps it", () => {
  const code = model.slice(model.indexOf("const anPics=new WeakMap;"), model.indexOf("/*anLightEnd*/")); class Texture { constructor(c) { this.c = c; this.repeat = { set: (...a) => { this.at = a; } }; this.gone = 0; } dispose() { this.gone++; } } const { anPic, anPicGone } = new Function("De", "Te", "Js", code + "return{anPic,anPicGone}")(Texture, "srgb", 1000), c = { width: 9 };
  const a = anPic(c); assert.equal(anPic(c), a); assert.notEqual(anPic(c, [2, 1]), a); anPicGone(a); assert.equal(a.gone, 0); anPicGone(a); assert.equal(a.gone, 1); const d = { width: 9 }, b = anPic(d); b.anSent = true; d.width = 0; assert.equal(anPic(d), b, "emptied, it's still the one that was sent"); anPicGone(b); anPicGone(b); assert.equal(b.gone, 0); d.width = 9; assert.notEqual(anPic(d), b, "painted again, it's a new one"); });

test("the crash note counts a list that several pieces share once, and packed ones at their size", () => { const line = between("              m.scene.traverse(o => { objs++; const g = o.geometry; if (g) for", "\n"); let gb = 0, objs = 0; const sg = new Set(), shared = { count: 100, itemSize: 3 }, packed = { count: 100, stride: 4, anBytes: 8 }, geo = () => ({ attributes: { position: shared, color: { data: packed, itemSize: 3 } }, index: { count: 30, itemSize: 1 } });
  const code = line.slice(0, line.indexOf("gb += ")) + line.slice(line.indexOf("gb += "), line.indexOf(";", line.indexOf("gb += "))) + "; } });"; new Function("m", "sg", "add", `let objs = 0, gb = 0; ${code.trim()}\nadd(gb);`)({ scene: { traverse: f => { f({ geometry: geo() }); f({ geometry: geo() }); } } }, sg, v => { gb = v; }); assert.equal(gb, 100 * 12 + 100 * 8 + 2 * 30 * 4); });
