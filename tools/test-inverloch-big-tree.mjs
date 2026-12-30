// The big street tree by Inverloch's war memorial (TOWN_BIG_TREE in app.html; town3d/README.md, "Inverloch: the big tree by the memorial"): node --test tools/test-inverloch-big-tree.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = read("app.html"), one = re => { const m = app.match(re); assert.ok(m, String(re)); return JSON.parse(m[1]); };
const [OX, OZ, T] = one(/const TOWN_PLAZA = (\[[^\]]*\]);/), TREE = one(/const TOWN_BIG_TREE = (\[[^\]]*\]),/), [A0, A1, B0, B1] = one(/TOWN_TREE_BED = (\[[^\]]*\]);/), CLOCK = one(/const TOWN_CLOCK = (\[[^\]]*\]);/);
// the model's metres to the plaza's own frame, and back (townLL and fromLatLon)
const frame = (X, Z) => { const x = (X + 196.783) / 1.00131 - OX, z = (Z + 387.42) / 1.00424 - OZ; return [Math.cos(T) * x + Math.sin(T) * z, Math.cos(T) * z - Math.sin(T) * x]; };
const model = (a, b) => [-196.783 + 1.00131 * (OX + Math.cos(T) * a - Math.sin(T) * b), -387.42 + 1.00424 * (OZ + Math.sin(T) * a + Math.cos(T) * b)];
const it = (() => { const i = app.indexOf("      // ---- the big street tree by the memorial"); assert.ok(i > 0); return app.slice(i, app.indexOf("      // the two timber posts by the way out", i)); })();

test("it stands in its bed, where the aerial photo has it, and not among the ones Ash had taken out by the clock", () => {
  assert.ok(TREE[0] > A0 + 1 && TREE[0] < A1 - 1 && TREE[1] > B0 + 1 && TREE[1] < B1 - 1); const [x, z] = model(...TREE); assert.ok(Math.hypot(x + 170.6, z + 366.7) < .3, `${x.toFixed(2)}, ${z.toFixed(2)}`);
  const [c, d] = model(0, 0), clock = [-196.783 + 1.00131 * CLOCK[0], -387.42 + 1.00424 * CLOCK[1]]; assert.ok(c < x && d < z); assert.ok(Math.hypot(x - clock[0], z - clock[1]) > 11);
  assert.match(app, /const TOWN_STREET_TREES = \[\[45\.8, 30\.4, \.87, 5\], \[66\.07,/); });

test("people walk between its bed and the seat, not through either", () => {
  const { lines } = JSON.parse(read("town3d/inverloch-walks.json")); let n = 0;
  for (const [, , x0, z0, ...d] of lines) { let x = x0 / 10, z = z0 / 10; for (let i = 0; i < d.length; i += 2) { const u = d[i] / 10, v = d[i + 1] / 10, L = Math.ceil(Math.hypot(u, v) / .2) || 1; for (let k = 0; k <= L; k++) { const [a, b] = frame(x + u * k / L, z + v * k / L); if (Math.abs(a) > 12 || b < -9 || b > 4) continue; n++;
    assert.ok(a < A0 - .4 || a > A1 || b < B0 - .4 || b > B1 + .4, `in the bed at ${a.toFixed(1)}, ${b.toFixed(1)}`); assert.ok(Math.hypot(a - 3.9, b - 1.6) > 1.2, `in the seat at ${a.toFixed(1)}, ${b.toFixed(1)}`); } x += u; z += v; } } assert.ok(n > 40, `${n}`); });

test("its trunk stops you, and it's light: one small picture, fewer leaves on a phone, and nothing going on while you're in the town", () => {
  assert.match(it, /collision\.plant\(\.\.\.pl\(A, B\)/); assert.match(it, /few \? 192 : 512/); const [, a, b] = it.match(/lumps = few \? (\d+) : (\d+)/).map(Number), [, c, d] = it.match(/cards = few \? (\d+) : (\d+)/).map(Number); assert.ok(b * d * 2 < 2600 && a * c * 2 < b * d * 2 * .65, `${b * d * 2} and ${a * c * 2} triangles`);
  assert.equal([...it.matchAll(/mesh\(/g)].length, 1); assert.doesNotMatch(it, /addEventListener|setInterval|setTimeout|fetch\(|requestAnimationFrame|Math\.random/); });

test("What's new stands you where you can see it", () => { const [, , x, z, yaw] = JSON.parse(read("new-to-check/big-tree-by-the-memorial.json")).inv, [X, Z] = model(...TREE), off = Math.abs(Math.atan2(x - X, z - Z) - yaw), [a, b] = frame(x, z);
  assert.ok(off < .06, off.toFixed(3)); assert.ok(Math.hypot(x - X, z - Z) > 10 && Math.hypot(x - X, z - Z) < 22); assert.ok(!(a > A0 && a < A1 && b > B0 && b < B1)); });
