// Moorooka's bends: where one street meets the end of just one other, it's one road that changes its name, and nobody gives way there: node --test tools/test-inverloch-moorooka-bends.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), map = JSON.parse(read("town3d/moorooka/town.json"));
const pick = (a, b) => { const i = app.indexOf(a); assert.ok(i >= 0, a); return app.slice(i, app.indexOf(b, i) + b.length); };

// every street (not the paths), and the ends that meet at each spot
const streets = map.roads.filter(r => r[0] <= 3 && r[5].length >= 4), ends = new Map();
for (const r of streets) for (const j of [0, r[5].length - 2]) { const k = `${Math.round(r[5][j] / 5)},${Math.round(r[5][j + 1] / 5)}`; ends.set(k, [...(ends.get(k) || []), [r, r[5][j] / 10, r[5][j + 1] / 10]]); }
const bends = [...ends.values()].filter(L => L.length === 2 && L[0][0][4] !== L[1][0][4]).filter(([[, x, z]]) => streets.filter(r => { for (let i = 0; i < r[5].length; i += 2) if (Math.hypot(r[5][i] / 10 - x, r[5][i + 1] / 10 - z) < .8) return true; return false; }).length === 2).map(([[, x, z]]) => [x, z]);

test("every bend where a street changes its name is on the list, and nothing else is", () => {
  const list = new Function(pick("const MOO_BENDS = [", "];") + "\nreturn MOO_BENDS;")(), near = ([x, z], L) => L.some(([a, b]) => Math.hypot(a - x, b - z) < .6);
  assert.ok(bends.length > 15, `${bends.length} bends`); assert.deepEqual(bends.filter(b => !near(b, list)), [], "missing"); assert.deepEqual(list.filter(b => !near(b, bends)), [], "no longer a bend");
});
test("the model paints no give way line at any of them, and still does where a street really ends at another", () => {
  const w = {}; new Function("window", "MOO_BEAU_MARKS", "MOO_IPS", pick("const MOO_BENDS = [", "];") + "\n" + pick("window.anNoPaint = ", "\n"))(w, { bare: [], legs: {} }, { bare: [] });
  for (const [x, z] of bends) assert.equal(w.anNoPaint(x, z, "Any Street"), true, `${x}, ${z}`);
  const T = [...ends.values()].filter(L => L.length > 2 && new Set(L.map(([r]) => r[4])).size > 1).map(([[, x, z]]) => [x, z]);   // (streets are cut where others meet them, so a real corner has three ends or more)
  assert.ok(T.length > 200, `${T.length} corners`); assert.deepEqual(T.filter(([x, z]) => w.anNoPaint(x, z, "Any Street")), []);
  // (and it's the model that asks)
  assert.ok(read("town3d/moorooka/moorooka-model.js").includes("window.anNoPaint?.(E,x,anNames[anM])"));
});
