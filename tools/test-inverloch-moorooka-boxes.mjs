// Moorooka's painted boxes (town3d/moorooka-boxes.mjs). Run: node --test tools/test-inverloch-moorooka-boxes.mjs
// (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => { const g = ctx(), c = { width: 0, height: 0, getContext: () => g }; g.canvas = c; return c; } };
const { KIT } = await import("../town3d/moorooka-strip.mjs"), P = await import("../town3d/moorooka-boxes.mjs"), { MOOROOKA, sided, hit } = await import("../town3d/artworks.mjs"), { fights } = await import("./flicker/planes.mjs");
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), ground = (x, z) => 20 + x * .03 - z * .02;
const model = { groundAt: ground, sets: [], gone: 0, addParts: p => (model.sets.push(p), { remove: () => model.gone++ }) }, piece = P.install({}, model, { kit: KIT }), parts = model.sets[0], solids = []; piece.walls({ polygon: q => solids.push(q) });

test("five boxes, small ones, each with its picture", () => { assert.equal(P.BOXES.length, 5); assert.equal(solids.length, 5); assert.equal(P.clear.length, 5); const tris = parts.reduce((t, p) => t + p.positions.length / 9, 0); assert.ok(tris < 250, `${tris} triangles`);
  assert.equal(parts.length, 2, "one mesh, and one for the pictures"); assert.equal(parts.filter(p => p.map).length, 1); for (const p of parts) { assert.ok([...p.positions, ...p.normals].every(Number.isFinite)); if (p.map) assert.ok(p.map.width * p.map.height <= 1024 * 384, `${p.map.width} x ${p.map.height}`); } });
test("nothing in one is in the same space as something else", () => assert.deepEqual(fights(parts), []));
test("the front looks the way it says", () => { for (const b of P.BOXES) { const { n } = P.axes(b); assert.ok(Math.abs((Math.atan2(n[0], -n[1]) * 180 / Math.PI + 360) % 360 - b.face) < 1e-6); } });
test("each names its artist, and a tap on any side from within 2 m finds it", () => { const list = [...MOOROOKA, ...piece.art.map(sided)]; for (const [i, a] of list.entries()) { assert.ok(a.title && a.by && a.about); if (i >= MOOROOKA.length) assert.match(a.from, /^https:\/\/artforcebrisbane\.com\.au\/artwork\//); assert.equal(a.sides.length, 4);
  for (const s of a.sides) { const mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, g = ground(mx, mz), e = { x: mx + s.n[0] * 1.2, y: g + 1.6, z: mz + s.n[1] * 1.2 }, v = [mx - e.x, -.7, mz - e.z], l = Math.hypot(...v); assert.equal(hit(list, ground, e, e, v.map(q => q / l)), a, a.title); } } });
test("drawn again only when the ground under one changes", () => { piece.swapped(); assert.equal(model.sets.length, 1); model.groundAt = (x, z) => ground(x, z) + .3; piece.swapped(); assert.equal(model.sets.length, 2); assert.equal(model.gone, 1); });
test("the page loads it, and the credits take a piece's artworks", () => { assert.match(app, /"moorooka-boxes\.mjs\?v=\d+"/); assert.match(readFileSync(new URL("../town3d/artworks.mjs", import.meta.url), "utf8"), /T\.pieces \|\| \[\]\)\.flatMap\(p => p\.art/); assert.ok(app.indexOf("T.pieces = []") < app.indexOf("T.art = artsAsset.install(")); });
