// Escape Artist: the rear-view mirror on a computer (Ash, 29 December 2026: "render a rear view mirror view, Basically a circle that always shows whats happening behind me. Not too big", "make sure the memory is free'd and that it is only loaded if
// escape artist is started"): node --test tools/test-inverloch-escape-rear.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SIZE } from "../town3d/escape-artist.mjs";
import { REAR, behindYou, gapFor, installRear, sees } from "../town3d/escape-rear.mjs";

const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${a} isn't ${b}`);

test("in anything, whichever way it faces: from over its tail, looking the other way, with none of it in the picture", () => { for (const [k, B] of [...Object.entries(SIZE), ["on foot", null]]) for (const h of [0, 1, 2.5, -2]) { const p = { x: 40, y: 3, z: -70, h }, v = behindYou(p, B), f = [Math.sin(h), Math.cos(h)], out = (v[0] - p.x) * f[0] + (v[2] - p.z) * f[1];
  assert.ok(out < (B ? Math.min(...B.map(b => b[1])) : -0.3), `${k}: clear of its tail`); assert.ok(v[1] > p.y + (B ? Math.max(...B.map(b => b[4])) : 1.3)); near(-Math.sin(v[3]), -f[0]); near(-Math.cos(v[3]), -f[1]); assert.ok(v[4] < 0 && v[4] > -0.3); } });

test("it sees 260 m on the ground, further from up high, and never the whole district", () => { near(sees(0), 260); near(sees(-5), 260); assert.ok(sees(80) > 1000); assert.equal(sees(5000), REAR.most); });

test("30 pictures a second at most, and fewer once the game's under about 48 frames a second", () => { assert.equal(gapFor(6.9), REAR.gap); assert.equal(gapFor(16.7), REAR.gap); assert.ok(gapFor(33) >= 60); assert.ok(gapFor(80) >= 180); assert.equal(gapFor(20, 60), 60, "near the line it stays as it is"); assert.equal(gapFor(16.7, 60), REAR.gap); assert.equal(gapFor(45, 180), 180); });

// a pretend graphics chip and town: what's made, what's let go of, and what's drawn
const town = ({ alpha = true, own = null } = {}) => { const live = new Set(), calls = []; let n = 0, view = [0, 0, 1366, 768], cut = false, t = 0; const thing = kind => { const o = { kind, id: ++n }; live.add(o); return o; }, drop = o => live.delete(o);
  const gl = new Proxy({ createTexture: () => thing("texture"), createProgram: () => thing("program"), createVertexArray: () => thing("vao"), createShader: () => thing("shader"), deleteTexture: drop, deleteProgram: drop, deleteVertexArray: drop, deleteShader: drop, getProgramParameter: () => true, isContextLost: () => false, getContextAttributes: () => ({ alpha }),
    texStorage2D: (...a) => calls.push(["storage", a[2], a[3], a[4]]), copyTexSubImage2D: (...a) => calls.push(["copy", a[6], a[7]]), drawArrays: () => calls.push(["circle"]) }, { get: (o, k) => k in o ? o[k] : /^[A-Z0-9_]+$/.test(k) ? k : () => {} });
  class Cam { constructor(fov, aspect, a, b) { Object.assign(this, { fov, aspect, near: a, far: b, position: { set: (...v) => { this.at = v; } }, rotation: { set: (...v) => { this.turn = v; } } }); } updateProjectionMatrix() {} }
  class Scene { constructor() { this.matrixWorldAutoUpdate = true; } onBeforeRender() {} onAfterRender() {} } const scene = new Scene(), camera = new Cam(60, 1.8, 0.4, 9e4); if (own) scene.onBeforeRender = own;
  const r = { domElement: { width: 1366, height: 768, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1366, height: 768 }) }, shadowMap: { autoUpdate: true }, getContext: () => gl, getPixelRatio: () => 1, getRenderTarget: () => null, resetState: () => calls.push(["reset"]), getViewport: o => o.copy({ x: view[0], y: view[1], z: view[2], w: view[3] }), setViewport: (...v) => { view = v; }, setScissor() {}, getScissorTest: () => cut, setScissorTest: v => { cut = v; },
    render(s, c) { s.onBeforeRender(r, s, c, null); calls.push([c === camera ? "main" : "behind", [...view], r.shadowMap.autoUpdate, cut, c]); s.onAfterRender(r, s, c); } };
  const page = []; const el = tag => { const cls = new Set(), e = { tag, setAttribute() {}, remove() { page.splice(page.indexOf(e), 1); }, getBoundingClientRect: () => ({ left: 929, top: 14, width: 154, height: 154 }), classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) } }; return e; };
  const W = { live, calls, scene, camera, r, page, you: { k: "car", x: 0, y: 0, z: 0, h: 0 }, get view() { return view; }, get cut() { return cut; } }; W.R = installRear({ m: { insides: () => ({ scene: W.scene, camera, renderer: r }) }, hud: { ownerDocument: { createElement: el }, append: (...a) => page.push(...a) }, you: () => W.you, box: k => SIZE[k] || null, ground: () => 0, now: () => t });
  W.frame = (ms = 17) => { t += ms; W.R.frame(); r.render(W.scene, camera); return calls.splice(0); }; return W; };
const kinds = a => a.map(v => v[0]).filter(k => k !== "reset").join(" ");

test("a frame: what's behind you into the corner first, copied off, the main view over the top, and the circle on that", () => { const W = town(), a = W.frame(); assert.equal(kinds(a), "storage behind copy main circle"); const b = a.find(v => v[0] === "behind"), m = a.find(v => v[0] === "main");
  assert.deepEqual(b[1], [0, 0, 256, 256]); assert.equal(b[2], false, "the shadows it has already"); assert.equal(b[3], true, "only that corner's wiped"); assert.equal(b[4].far, 260); assert.deepEqual(m[1], [0, 0, 1366, 768]); assert.equal(m[2], true); assert.equal(m[3], false); assert.deepEqual(W.view, [0, 0, 1366, 768]); assert.equal(W.cut, false); assert.equal(W.scene.matrixWorldAutoUpdate, true); });

test("every second frame at 60 a second, and the circle's there on all of them", () => { const W = town(); let behind = 0, circle = 0; for (let i = 0; i < 60; i++) { const k = kinds(W.frame(16.7)); behind += /behind/.test(k); circle += /circle/.test(k); } assert.equal(circle, 60); assert.equal(behind, 30); });

test("a slow PC gets fewer of them", () => { const W = town(); for (let i = 0; i < 60; i++) W.frame(40); let n = 0; for (let i = 0; i < 25; i++) n += /behind/.test(kinds(W.frame(40))); assert.ok(n <= 13, `${n} in a second`); });

test("the game's over: everything it made is let go of, the town's as it was, and nothing's drawn again", () => { const W = town(); W.frame(); assert.deepEqual([...W.live].map(o => o.kind).sort(), ["program", "texture", "vao"]); assert.equal(W.page.length, 2); assert.ok(Object.hasOwn(W.scene, "onBeforeRender"));
  W.R.dispose(); assert.equal(W.live.size, 0); assert.equal(W.page.length, 0); assert.ok(!Object.hasOwn(W.scene, "onBeforeRender") && !Object.hasOwn(W.scene, "onAfterRender")); assert.equal(kinds(W.frame()), "main"); W.R.dispose(); });

test("what's on the scene already still runs, and is put back. Something put on after it stays, and the mirror just passes through", () => { let ran = 0; const own = () => { ran++; }, W = town({ own }); W.frame(); assert.ok(ran >= 1); W.R.dispose(); assert.equal(W.scene.onBeforeRender, own);
  const V = town(); V.frame(); const was = V.scene.onBeforeRender, late = function (...a) { return was.call(this, ...a); }; V.scene.onBeforeRender = late; V.R.dispose(); assert.equal(V.scene.onBeforeRender, late); assert.equal(kinds(V.frame()), "main"); assert.equal(V.live.size, 0); });

test("the town's built again at other graphics: it moves to the new one, and off the old", () => { const W = town(); W.frame(); const old = W.scene; W.scene = new old.constructor(); assert.match(kinds(W.frame(40)), /behind copy main circle/); assert.ok(!Object.hasOwn(old, "onBeforeRender")); assert.equal([...W.live].length, 3); });

test("anything going wrong stops the mirror, not the game", () => { const W = town(), warn = console.warn; console.warn = () => {}; try { W.frame(); const draw = W.r.render; W.r.render = function (s, c) { if (c !== W.camera) throw new Error("no"); return draw.call(W.r, s, c); }; assert.equal(kinds(W.frame(40)), "main"); assert.equal(W.live.size, 0); assert.equal(kinds(W.frame(40)), "main"); assert.deepEqual(W.view, [0, 0, 1366, 768]); } finally { console.warn = warn; } });

test("in the game: a computer's only, fetched as a game starts, let go of as it ends", () => { const tag = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"); assert.ok(!/^import[^\n]*escape-rear/m.test(tag), "not with the town"); assert.equal(tag.split("escape-rear.mjs").length, 2);
  for (const want of ['import("./escape-rear.mjs?v=1")', "else if (desk && !rearAsk && m.insides)", "const it = looksBack(g, me()); mirror.on(it); rearShow(it);", "const tidyUp = () => { mirror.on(false); rearShow(false);", "rear?.dispose(); rear = null;"]) assert.ok(tag.includes(want), want); });
