// Go to's Jump stands you outside, facing the place. Run: node --test tools/test-inverloch-jump-outside.mjs (tools/jump/check.js tries every spot in the town itself)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf("function townFront(x, z, {"), src = app.slice(i, app.indexOf("\n  function townAtLink(", i));
const townFront = Function("bsClamp", `${src}; return townFront;`)((v, a, b) => Math.min(b, Math.max(a, v)));
// a town of boxes [x0, z0, x1, z1]: the first is the place's own building
const town = boxes => { const gap = ([a, b, c, d], x, z) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d));
  return { solid: (x, z, r) => boxes.some(q => gap(q, x, z) < r), wall: (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); for (let t = 0; t <= L; t += .1) if (boxes.some(q => gap(q, ax + (bx - ax) * t / L, az + (bz - az) * t / L) <= 0)) return t; return Infinity; } }; };
const faces = ([px, pz, yaw], x, z) => { const d = Math.hypot(x - px, z - pz); return (-Math.sin(yaw) * (x - px) - Math.cos(yaw) * (z - pz)) / d; };

test("the middle of a building: out on its street's side, a few steps from its wall, facing it", () => { const club = [-10, -6, 10, 6];
  for (const [street, side] of [[[0, 30], q => q[1] - 6], [[0, -30], q => -6 - q[1]], [[40, 0], q => q[0] - 10], [[-40, 0], q => -10 - q[0]]]) { const at = townFront(0, 0, { ...town([club]), deep: 6, street }), off = side(at); assert.ok(off > 3 && off < 14, `${off} m out`); assert.ok(faces(at, 0, 0) > .999); } });
test("a hall behind it, right up to its back: never in there", () => { const at = townFront(0, 0, { ...town([[-10, -6, 10, 6], [-30, 6, 30, 40]]), deep: 6, street: [0, 60] }); assert.ok(at[1] < -6.9 || Math.abs(at[0]) > 10.9); assert.ok(!town([[-30, 6, 30, 40]]).solid(at[0], at[1], .9)); });
test("not in the water, not out on the road if there's room beside it, and null with nowhere to go", () => { const on = { ...town([[-5, -5, 5, 5]]), deep: 5 };
  assert.ok(townFront(0, 0, { ...on, street: [0, 20], dry: (x, z) => z < 0 })[1] < 0); const at = townFront(0, 0, { ...on, street: [0, 20], road: (x, z) => z > 12 }); assert.ok(at[1] > 5 && at[1] <= 12, `${at}`);
  assert.equal(townFront(0, 0, { ...on, solid: () => true }), null); });
test("a clear side beats a bush in the way", () => { const bush = [-1, 8, 1, 10], at = townFront(0, 0, { ...town([[-8, -5, 8, 5], bush]), deep: 5, street: [0, 20] }); assert.ok(!town([bush]).solid(at[0], at[1], .9)); assert.ok(at[1] > 5); });

test("the big buildings in Go to each say where to stand, outside, and the shops can too", async () => { const { PLACES } = await import("../town3d/inverloch-gps.mjs"), shops = readFileSync(new URL("../town3d/inverloch-shops.mjs", import.meta.url), "utf8");
  const pop = app.slice(app.indexOf("const invPlaces = "), app.indexOf("const suggestions = ")); for (const n of ["The surf beach", "The Glade", "The Esplanade Hotel", "FoodWorks", "The post office", "Inverloch RSL", "Inverloch Bowls Club", "Anderson Inlet Angling Club", "Mitre 10", "The Hub"]) assert.match(pop, new RegExp(`\\{ text: "${n}"[^\\n]* look: \\[-?[\\d.]+, -?[\\d.]+, -?[\\d.]+`), n);
  for (const p of PLACES) if (p.look) { const [x, z] = p.look, d = Math.hypot(x - p.x, z - p.z); assert.ok(d < 90, `${p.text} is ${d.toFixed(0)} m from where Jump puts you`); if (d > 4) assert.ok(faces(p.look, p.x, p.z) > .5, `${p.text}: Jump has its back to it`); }
  assert.match(shops, /look: f\.s\.look \|\| \[/); });
test("Jump, the J list and New to check all ask", () => { for (const w of ["s.look || T.placeSpot?.(s.spot), s.near)", "const out = (look || T.clearSpot?.(x, z) === false) && T.frontOf?.(x, z); if (out) [px, pz] = out;", "if (!p.at || p.look || T.clearSpot(w.x, w.z)) return w;", "run: () => toNew(q)", "if (q) toNew(q);"]) assert.ok(app.includes(w), w); });
