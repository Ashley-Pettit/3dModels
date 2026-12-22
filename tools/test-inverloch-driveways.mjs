// Inverloch's driveways where they cross the footpaths (town3d/inverloch-driveways.mjs, and the plan from tools/ground/inverloch/straight_drives.py)
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { createHash } from "node:crypto";
import { layDriveways } from "../town3d/inverloch-driveways.mjs";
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
