// Inverloch's driveways where they cross the footpaths (town3d/inverloch-driveways.mjs, and the plan from tools/ground/inverloch/straight_drives.py)
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createHash } from "node:crypto";
import { layDriveways, layJoins } from "../town3d/inverloch-driveways.mjs";
const at = f => new URL(`../${f}`, import.meta.url), text = fs.readFileSync(at("town3d/inverloch-driveways.json"), "utf8"), plan = JSON.parse(text), app = fs.readFileSync(at("app.html"), "utf8"), town = JSON.parse(fs.readFileSync(at("town3d/town.json"), "utf8"));
const paths = town.roads.filter(r => r[0] >= 6 && !(r[2] & 1)).map(r => ({ w: r[3] / 10, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
const off = (x, z) => { let d = 1e9; for (const { w, p } of paths) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t) - w / 2); } return d; };

test("the page asks for this plan", () => assert.ok(app.includes("inverloch-driveways.json?v=" + createHash("sha256").update(text).digest("hex").slice(0, 8))));

test("every piece faces up, and is on its footpath only where it says so", () => {
  assert.ok(plan.over.length > 300); assert.deepEqual(plan.size, town.meta.size);
  for (const [colour, x0, z0, V, F] of plan.over) { assert.ok(colour === 0 || colour.length === 3); const n = V.length / 3, p = i => [(x0 + V[i * 3]) / 100, (z0 + V[i * 3 + 1]) / 100];
    for (const i of F) assert.ok(i >= 0 && i < n);
    for (let t = 0; t < F.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => p(F[t + k])); assert.ok((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > -1e-3, "a triangle faces down"); } }
  for (const [, x0, z0, V] of plan.over.filter((_, i) => i % 9 === 0)) for (let i = 0; i < V.length; i += 3) { const d = off((x0 + V[i]) / 100, (z0 + V[i + 1]) / 100), h = V[i + 2] / 100; assert.ok(d < 1.3, `${d} m from the path`); if (h > .99) assert.ok(d < .25, `${d} m off the path, but up on it`); }
});

test("it lies just over the path, and comes down to the ground each side", () => {
  const ground = (x, z) => 5 + x * .01, road = (x, z) => off(x, z) < 0 ? ground(x, z) + .11 : null, some = { ...plan, over: plan.over.filter((_, i) => i % 12 === 0) }, tiles = layDriveways(some, { road, ground }); let top = 0, foot = 0;
  for (const t of tiles) for (const g of [t.own, t.built]) { assert.ok(g.idx.every(i => i < g.pos.length / 3)); for (let i = 0; i < g.pos.length; i += 3) { const h = g.pos[i + 1] - ground(g.pos[i], g.pos[i + 2]); assert.ok(h > .013 && h < .136, `${h} m up`); if (h > .134) top++; if (h < .016) foot++; } }
  assert.ok(top > 200 && foot > 50, `${top} on top, ${foot} at the foot`);
});

test("no path there now: nothing is laid", () => assert.equal(layDriveways({ ...plan, over: plan.over.slice(0, 20) }, { road: () => null, ground: () => 0 }).reduce((n, t) => n + t.own.idx.length + t.built.idx.length, 0), 0));

test("the short driveways reach the street: up over a footpath, never under it, and level with the street's edge at the end", () => {
  assert.ok(plan.join.length > 90); const streets = town.roads.filter(r => r[0] < 6 && !(r[2] & 1)).map(r => ({ w: Math.max(r[3] / 10, r[0] === 4 ? 3 : 0), p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
  const away = (x, z) => { let d = 1e9; for (const { w, p } of streets) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t) - w / 2); } return d; };
  const ground = (x, z) => 5 + x * .01, road = (x, z) => away(x, z) < 0 ? ground(x, z) + .22 : off(x, z) < 0 ? ground(x, z) + .11 : null; let ends = 0;
  for (const j of plan.join) { const [colour, high, A, B] = j; assert.equal(colour.length, 3); assert.equal(A.length, B.length); assert.ok(high >= 3 && high < 14);
    for (const i of [0, A.length / 2 - 1]) { const L = Math.hypot(A[i * 2] - B[i * 2], A[i * 2 + 1] - B[i * 2 + 1]) / 100; assert.ok(L > .3 && L < 13, `${L} m long`); } if (away(B[6] / 100, B[7] / 100) < .5) ends++; }
  assert.ok(ends > plan.join.length * .9, `${ends} of ${plan.join.length} end at a street`);
  const { tiles, at: high } = layJoins({ join: plan.join.filter((_, i) => i % 6 === 0) }, { road, ground }); assert.ok(tiles.length > 3);
  for (const t of tiles) { assert.ok(t.idx.every(i => i < t.pos.length / 3)); assert.equal(t.pos.length, t.nor.length); assert.equal(t.pos.length, t.col.length);
    for (let i = 0; i < t.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => t.idx[i + k] * 3), P = t.pos, n = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]); if (t.nor[a + 1] === 1) assert.ok(n > -1e-6, "a triangle faces down"); }
    for (let i = 0; i < t.pos.length; i += 3) if (t.nor[i + 1] === 1) { const [x, y, z] = [t.pos[i], t.pos[i + 1], t.pos[i + 2]], r = road(x, z); assert.ok(y > (r ?? ground(x, z)) + .01, "under what it goes over"); assert.ok(y < ground(x, z) + .32); assert.ok(Math.abs(high(x, z) - y) < .3); } }
});
test("the app lays them before the kerbs, which look at each", () => { const a = app.indexOf("driveAsset[0].installJoins(T, m, driveAsset[1])"), b = app.indexOf("T.kerbs.laid = T.kerbs.finish("); assert.ok(a > 0 && a < b); assert.match(fs.readFileSync(at("town3d/inverloch-driveways.mjs"), "utf8"), /for \(const p of parts\) T\.kerbs\?\.seen\(p\)/); });
