// The ground past the RACV resort, The Caves and Eagles Nest, to Shack Bay (Ash, 23 December 2026): town3d/wider/, from tools/inverloch/wider/build.py
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { BODY, CAVES, FOOT, LOOKOUT, NEST, SIGNS, STAIRS } from "../town3d/inverloch-coast.mjs";

const at = f => new URL("../" + f, import.meta.url), read = f => readFileSync(at(f)), text = f => read(f).toString("utf8"), sha = f => createHash("sha256").update(read(f)).digest("hex").slice(0, 8);
const app = text("app.html"), town = () => JSON.parse(text("town3d/town.json")), wider = JSON.parse(text("town3d/wider/town.json")), M = wider.meta;
const X0 = M.shift[0] - M.size[0] / 2, X1 = M.shift[0] + M.size[0] / 2, Z0 = M.shift[1] - M.size[1] / 2, Z1 = M.shift[1] + M.size[1] / 2, OX = -M.core[0] / 2, OZ = M.core[1] / 2;
const size = f => { const b = read(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const mergeApp = (() => { const i = app.indexOf("  function invWiderTown(t, w)"), j = app.indexOf("\n  }", i) + 4; assert.ok(i > 0 && j > i); return new Function(app.slice(i, j) + "return invWiderTown;")(); })();
const model = text("town3d/" + app.match(/"(inverloch-model-v\d+-[0-9a-f]+\.js)\?v=/)[1]), mark = "/*anWider1*/";

test("the app asks for these files by what's in them", () => { for (const f of ["height.png", "town.json", "west.webp", "west-2k.webp", "south.webp"]) assert.ok(app.includes(`"wider/${f}?v=${sha("town3d/wider/" + f)}"`), `app.html should load wider/${f}?v=${sha("town3d/wider/" + f)}`); });
test("the new ground is on the town's own grid, so nothing in town moves", () => {
  const old = town().meta, [w, h] = size("town3d/height.png"); assert.deepEqual(old.grid, [w, h]); assert.deepEqual(size("town3d/wider/height.png"), M.grid); assert.deepEqual(M.core, old.size);
  assert.ok(Math.abs(M.size[0] / M.grid[0] - old.size[0] / w) < 1e-9 && Math.abs(M.size[1] / M.grid[1] - old.size[1] / h) < 1e-9, "a cell is the same size");
  assert.ok(Math.abs(X1 - old.size[0] / 2) < 1e-6 && Math.abs(Z0 + old.size[1] / 2) < 1e-6, "it shares the north east corner"); assert.equal(M.breaks[0], M.grid[0] - w);
});
test("it reaches a bit past Eagles Nest, The Caves and the RACV resort", () => { for (const [x, z] of [[NEST.x, NEST.z], ...CAVES.map(c => c.at), [-4100, 1330], [-6214, 3873]]) assert.ok(x > X0 + 300 && x < X1 && z < Z1 - 300, `${x}, ${z}`); });
test("the model and its worker both have the wider ground", () => { assert.equal(model.split(mark).length, 2); const worker = Buffer.from(model.match(/="([A-Za-z0-9+/=]{20000,})"/)[1], "base64").toString("utf8"); assert.equal(worker.split(mark).length, 2); for (const s of ["anSet(", "anFine(", "anMerge("]) assert.ok(worker.includes(s)); });
test("the app and the model join the lists the same way, with every cut off street carried on", () => {
  const src = model.slice(model.indexOf(mark), model.indexOf("function anFine(")), mergeModel = new Function(src + "return anMerge;")(), a = town(), b = town(), was = town(), n = was.roads.length; mergeApp(a, wider); mergeModel(b, wider);
  assert.deepEqual(a.roads, b.roads); assert.deepEqual(a.names, b.names); assert.deepEqual(a.buildings, b.buildings); assert.equal(a.roads.length, n + wider.roads.length);
  assert.equal(a.roads.slice(0, n).filter((r, i) => r[5].length !== was.roads[i][5].length).length, wider.join.length, "town.json's streets at the old edge have moved: run tools/inverloch/wider/build.py");
  for (const [i, r] of a.roads.entries()) for (let k = 2; k < r[5].length; k += 2) assert.ok(Math.hypot(r[5][k] - r[5][k - 2], r[5][k + 1] - r[5][k - 1]) < 12000, `street ${i} jumps`);
  const bytes = s => Buffer.from(s, "base64"); assert.equal(bytes(a.trees).length, bytes(was.trees).length + bytes(wider.trees).length); assert.ok(bytes(a.trees).subarray(0, bytes(was.trees).length).equals(bytes(was.trees))); assert.equal(bytes(a.cars).length % 8, 0);
  assert.ok(a.roads.some(r => a.names[r[4]] === "Cape Paterson - Inverloch Road" && r[5].some((v, k) => k % 2 === 0 && v < -60000)), "the coast road runs on to Shack Bay");
});
test("nothing new stands on the town's own ground", () => {
  for (const r of wider.roads) for (let k = 0; k < r[5].length; k += 2) assert.ok(r[5][k] / 10 < OX + 4.1 || r[5][k + 1] / 10 > OZ - 4.1); for (const b of wider.buildings) { let x = 0, z = 0; for (let k = 0; k < b.p.length; k += 2) { x += b.p[k] / 5 / b.p.length; z += b.p[k + 1] / 5 / b.p.length; } assert.ok(x < OX + 9 || z > OZ - 9, `${x}, ${z}`); }
  const T = new Int16Array(new Uint8Array(Buffer.from(wider.trees, "base64")).buffer); for (let k = 0; k < T.length; k += 3) assert.ok(T[k] / 4 < OX || T[k + 1] / 4 > OZ);
});
test("the cliffs' finer ground is on the grid at every quality, in blocks that don't overlap, and meets the ground round it", () => {
  const seen = new Set(); for (const { c: [a, b, c, d], k, h, w } of wider.fine) { for (const v of [a, b, c, d]) assert.equal(v % 2, 0); assert.ok((b <= M.breaks[0] || (a >= M.breaks[0] && d <= M.breaks[1])) && d < M.grid[1]);  /* (all on the one ground picture) */ const nx = (b - a) * k + 1, nz = (d - c) * k + 1; assert.equal(Buffer.from(h, "base64").length, nx * nz * 2); assert.equal(Buffer.from(w, "base64").length, nx * nz); for (let i = a; i < b; i++) for (let j = c; j < d; j++) { const q = i + "," + j; assert.ok(!seen.has(q), "blocks overlap at " + q); seen.add(q); } }
  for (const { c: [a, b, c, d], k, w } of wider.fine) { const W = Buffer.from(w, "base64"), nx = (b - a) * k + 1; for (let i = a; i < b; i++) { if (!seen.has(i + "," + (c - 1))) assert.equal(W[(i - a) * k], 0); if (!seen.has(i + "," + d)) assert.equal(W[(d - c) * k * nx + (i - a) * k], 0); } }
});
test("Eagles Nest is as long, wide and high as the LiDAR has it, and its places are on the new ground", () => {
  const foot = BODY[1]; assert.ok(foot[3] * 2 > 40 && foot[3] * 2 < 52 && foot[4] * 2 > 12 && foot[4] * 2 < 20); assert.ok(LOOKOUT.x < OX && FOOT.every(([x]) => x < OX) && SIGNS.length === 3); for (const s of STAIRS) for (let i = 1; i < s.length; i++) assert.ok(Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]) < 30);
});
test("light enough for a phone", () => { const kb = f => statSync(at("town3d/wider/" + f)).size / 1024; assert.ok(kb("height.png") + kb("town.json") + kb("west-2k.webp") + kb("south.webp") < 900); });
