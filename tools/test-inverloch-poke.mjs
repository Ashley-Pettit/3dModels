// Nothing comes up through anything else on the ground (Ash, 23 December 2026: "look around inverloch for random artifacts like this one. fix accordingly").
// The search itself is tools/flicker/poke.js; this holds what it led to.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), model = read("town3d/inverloch-model-v78-13cee243.js");

// the model's own anSettle, with its ground made up: level, with a bump 12 cm high in the middle
const at = model.indexOf("/*anSettle1*/"), end = model.indexOf("indices:idx||void 0}}", at) + "indices:idx||void 0}}".length, src = model.slice(at, end);
const cutName = src.match(/;([\w$]+)\(hf,point\(/)[1], matName = src.match(/new ([\w$]+)\(\)\.fromArray/)[1];
const hf = { yAt: (x, z) => 10 + .12 * Math.max(0, 1 - Math.hypot(x, z) / 3) };
const halve = (a, b) => a.map((v, i) => (v + b[i]) / 2), cut = (h, a, b, c, out, deep = 0) => { if (deep === 5) return out(a, b, c); const d = halve(a, b), e = halve(b, c), f = halve(c, a); cut(h, a, d, f, out, deep + 1); cut(h, d, b, e, out, deep + 1); cut(h, f, e, c, out, deep + 1); cut(h, d, e, f, out, deep + 1); };
class Matrix { fromArray(a) { this.elements = a.slice(); return this; } invert() { const e = this.elements; assert.deepEqual([e[0], e[5], e[10]], [1, 1, 1]); this.elements = e.map((v, i) => i > 11 && i < 15 ? -v : v); return this; } }
const settle = new Function(cutName, matName, src + ";return anSettle")(cut, Matrix), ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const slab = (y, x0 = -4, x1 = 4) => new Float32Array([x0, y, -4, x0, y, 4, x1, y, 4, x0, y, -4, x1, y, 4, x1, y, -4]);
const lowest = p => { let l = 9; const P = p.positions, I = p.indices, n = I ? I.length : P.length / 3; for (let i = 0; i < n; i++) { const o = (I ? I[i] : i) * 3; l = Math.min(l, P[o + 1] - hf.yAt(P[o], P[o + 2])); } return l; };

test("paving the ground comes up through is lifted to just over it, and only there", () => {
  const p = { positions: slab(10.03), matrix: ID, color: [1, 1, 1] }, q = settle(hf, p); assert.ok(q !== p && q.positions.length > p.positions.length); assert.ok(lowest(q) >= .0079, `${lowest(q)}`);
  for (let i = 0; i < q.positions.length; i += 3) { const h = q.positions[i + 1]; assert.ok(h >= 10.03 - 1e-4 && h < 10.15, `${h}`); if (Math.hypot(q.positions[i], q.positions[i + 2]) > 3) assert.ok(Math.abs(h - 10.03) < 1e-4); }
  assert.equal(p.positions.length, 18, "the part it was given isn't changed: it's laid again if a sharper town takes over");
});
test("what's clear of the ground, well under it, buried by itself, upright or with an onMesh is left as it was", () => {
  for (const p of [{ positions: slab(10.2) }, { positions: slab(9.4) }, { positions: slab(9.95) }, { positions: new Float32Array([-4, 9, 0, 4, 9, 0, 4, 12, 0]) }, { positions: slab(10.03), onMesh() {} }]) { const part = { matrix: ID, ...p }; assert.equal(settle(hf, part), part); }
});
test("one thing over another stays over it, with its colours, and shared points still work", () => {
  const near = p => { let b = 9, y = 0; for (let i = 0; i < p.positions.length; i += 3) { const d = Math.hypot(p.positions[i], p.positions[i + 2]); if (d < b) { b = d; y = p.positions[i + 1]; } } return y; };
  const under = settle(hf, { positions: slab(10.02), matrix: ID }), over = settle(hf, { positions: slab(10.04), matrix: ID }); assert.ok(near(over) > near(under));
  const c = new Float32Array(18).fill(.25), q = settle(hf, { positions: slab(10.03), colors: c, matrix: ID }); assert.equal(q.colors.length, q.positions.length); assert.ok(q.colors.every(v => Math.abs(v - .25) < 1e-6));
  const s = settle(hf, { positions: new Float32Array([-4, 10.03, -4, -4, 10.03, 4, 4, 10.03, 4, 4, 10.03, -4]), indices: [0, 1, 2, 0, 2, 3], matrix: ID }); assert.ok(s.indices.length > 6 && lowest(s) >= .0079);
  const m = ID.slice(); m[12] = 5; const moved = settle(hf, { positions: slab(10.03, -9, -1), matrix: m }); assert.ok(moved.positions.length > 18); let far = -99; for (let i = 0; i < moved.positions.length; i += 3) far = Math.max(far, moved.positions[i]); assert.ok(Math.abs(far + 1) < 1e-4, "still in its own measure");
});
test("the model holds the rest of it, and the app asks for one ground on a computer", () => {
  for (const s of ["anSettle(this.hf,", "anSettleBuilt(", "/*anDecks1*/", "globalThis.anFineGround?{..."]) assert.ok(model.includes(s), s + ": run tools/lidar/model_lidar.py");
  assert.match(app, /globalThis\.anFineGround = cfg\.place === "inv" && !manual && top === "high";/);
});
test("in the town that takes over from the first, the kerbs and driveways have materials of its own", async () => {
  const { installKerbs } = await import("../town3d/inverloch-kerbs.mjs"), plan = { town: "x", size: [100, 100], runs: [{ p: [0, 0, 3000, 0] }], corners: [] };
  const land = { isMesh: true, name: "terrain", geometry: { attributes: { uv: { constructor: class { constructor(a) { this.array = a; } } } } }, material: { n: 1 } }, room = kids => { const s = { traverse(f) { kids.forEach(f); } }; kids.forEach(k => k.parent = s); return s; };
  let scene = room([land]), log = []; const m = { groundAt: () => 0, roadSurfaceAt: (x, z) => z >= 0 && z < 7 ? .25 : null, insides: () => ({ scene }), addParts(p) { log.push(...p); return build(p, scene); } }, build = (list, s) => list.map(p => { const d = { isMesh: true, visible: true, parent: s, material: { own: true, dispose() {} }, geometry: { setAttribute() {} } }; p.onMesh?.(d); return d; });
  const k = installKerbs({}, m, plan); k.finish([0, 0, 0]); const first = log.length; assert.ok(first >= 2);
  const next = { ...land, material: { n: 2 } }, s2 = room([next]), again = build(log, s2); assert.ok(again.every(d => d.material !== land.material), "none has the first town's ground"); assert.ok(again.some(d => !d.visible), "the grass waits for its own");
  scene = s2; k.show({ x: 15, y: 2, z: 3 }); assert.ok(again.some(d => d.material === next.material)); assert.ok(again.every(d => d.visible));
});
test("the grass up to a kerb has the town's ground, not the coast's further west", async () => {
  const { installKerbs } = await import("../town3d/inverloch-kerbs.mjs"), uv = { constructor: class { constructor(a) { this.array = a; } } }, piece = (n, x0, x1) => ({ isMesh: true, name: "terrain", material: { n }, geometry: { attributes: { uv }, boundingBox: { min: { x: x0, z: -900 }, max: { x: x1, z: 900 } } } });
  const kids = [piece("west", -6500, -4000), piece("edge", -4000, -2000), piece("town", -1000, 1000)], scene = { traverse(f) { kids.forEach(f); } }; kids.forEach(k => k.parent = scene); const made = [];
  const m = { groundAt: () => 0, roadSurfaceAt: (x, z) => z >= 0 && z < 7 ? .25 : null, insides: () => ({ scene }), addParts(p) { for (const q of p) { const d = { material: { dispose() {} }, geometry: { setAttribute() {} } }; q.onMesh?.(d); made.push(d.material.n); } } };
  installKerbs({}, m, { town: "x", size: [100, 100], runs: [{ p: [0, 0, 3000, 0] }], corners: [] }).finish([0, 0, 0]); assert.ok(made.includes("town") && !made.includes("west"));
});
