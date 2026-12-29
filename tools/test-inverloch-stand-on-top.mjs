// What stands in Inverloch stands on top of what's laid there, on Low and after High is swapped in (town3d/README.md, "one ground for the whole visit").
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const at = p => new URL("../" + p, import.meta.url), app = fs.readFileSync(at("app.html"), "utf8"), model = fs.readFileSync(at("town3d/" + /src: TOWN3D \+ "(inverloch-model[^"?]+)/.exec(app)[1]), "utf8");

test("the model has its patches (put them back after a rebuild)", () => { for (const k of ["anGroundStep1", "anLife1", "anStand1", "anResit1", "anPeople1", "anLines1"]) assert.ok(model.includes(`/*${k}*/`), k); });

test("the ground keeps one step for the visit, set before each model is made", () => {
  assert.match(app, /const groundStep = graphics \? LV\.indexOf\(target\) === 2 \|\| target === "ultra" \? 1 : 2 : undefined;/);
  const i = app.indexOf("globalThis.anGroundStep = groundStep"), make = app.indexOf("const make = (q, own) =>"), create = app.indexOf("mm = lib.create(box", make); assert.ok(make < i && i < create); });

test("the kerbs start afresh in each model: a material of its own, and only its own pieces", async () => {
  const { installKerbs } = await import(at("town3d/inverloch-kerbs.mjs")), plan = { size: [100, 100], runs: [{ p: [0, 0, 3000, 0, 27000, 0] }], corners: [] };
  let batches = []; const m = { groundAt: () => 0, roadSurfaceAt: (x, z) => z > 0 && z < 8 ? .2 : null, addParts: p => { batches.push(p); }, insides: () => null }, T = {};
  const K = installKerbs(T, m, plan), mesh = () => ({ material: { dispose() {} }, visible: true });
  K.finish([.1, .1, .1]); const parts = batches.flat().filter(p => p.flatShading); assert.ok(parts.length > 1, "a kerb long enough for two squares");
  const lay = () => parts.map(p => { const d = mesh(); d.own = d.material; p.onMesh(d); return d; }), a = lay(), b = lay();
  assert.equal(b[0].material, b[0].own, "the first keeps its new model's material"); for (const d of b) { assert.equal(d.material, b[0].material); assert.notEqual(d.material, a[0].material); } });

test("the golden helicopter hides by the golden plane's rules, and the tables let you through", () => {
  assert.match(app, /P\.locked = P\.gold && T\.cfg\?\.place === "inv" && !townPerks\(\)\.goldPlane && !\(skipGold && !P\.heli\);/); assert.match(app, /C\.goldOut = \(keep, only\)/);
  const i = app.indexOf("// out the front: the picnic tables end on to the glass"), seg = app.slice(i, app.indexOf("// the empty block next door", i)); assert.ok(i > 0); assert.ok(!/collision\./.test(seg)); assert.ok(seg.includes("add(stood,")); });
