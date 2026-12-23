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

const streets = town.roads.filter(r => r[0] < 6 && !(r[2] & 1)).map(r => ({ w: Math.max(r[3] / 10, r[0] === 4 ? 3 : 0), p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
const away = (x, z) => { let d = 1e9; for (const { w, p } of streets) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t) - w / 2); } return d; };

test("each built driveway is one straight-sided shape from the paving to the street", () => {
  assert.ok(plan.join.length > 110); let ends = 0;
  for (const j of plan.join) { const [colour, high, lines] = j; assert.ok(Array.isArray(lines[0]) && (j.length === 3 || j[3] === 1), "not tidied: run tools/inverloch/tidy_drives.py"); assert.equal(colour.length, 3); assert.ok(high >= 3 && high < 14); assert.ok(lines.length >= 2 && lines.length <= 4);
    const wide = lines.map(q => Math.hypot(q[2] - q[0], q[3] - q[1]) / 100); for (const w of wide) assert.ok(w > 1.8 && w < 9.5, `${w} m wide`);
    const a = lines[0], b = lines[lines.length - 1], L = Math.hypot(a[0] + a[2] - b[0] - b[2], a[1] + a[3] - b[1] - b[3]) / 200; assert.ok(L > .3 && L < 17, `${L} m long`);
    // (its sides don't cross, and each line goes the same way across)
    for (const q of lines) assert.ok((q[2] - q[0]) * (a[2] - a[0]) + (q[3] - q[1]) * (a[3] - a[1]) > 0, "a line across it is back to front");
    if (away((b[0] + b[2]) / 200, (b[1] + b[3]) / 200) < .6) ends++; }
  assert.ok(ends > plan.join.length * .9, `${ends} of ${plan.join.length} end at a street`);
});
test("and one even slope: over a footpath without a dip after it, up to the street, with the ground brought up to its sides", () => {
  const ground = (x, z) => 5 + x * .01, road = (x, z) => away(x, z) < 0 ? ground(x, z) + .22 : off(x, z) < 0 ? ground(x, z) + .11 : null, some = plan.join.filter((_, i) => i % 5 === 0), { tiles, at } = layJoins({ join: some }, { road, ground }); assert.ok(tiles.length > 3);
  for (const t of tiles) { assert.equal(t.pos.length, t.col.length); for (const g of [t, t.soil]) { assert.ok(g.idx.length && g.idx.every(i => i < g.pos.length / 3)); assert.ok(g.pos.every(Number.isFinite));
      for (let i = 0; i < g.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => g.idx[i + k] * 3), P = g.pos, n = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]); assert.ok(n > -1e-4, "a triangle faces down"); }
      for (let i = 0; i < g.pos.length; i += 3) { const h = g.pos[i + 1] - ground(g.pos[i], g.pos[i + 2]); assert.ok(h > .005 && h < .56, `${h} m up`); } } }
  let up = 0; for (const [, , lines] of some) { const a = lines[0], b = lines[lines.length - 1], p = [(a[0] + a[2]) / 200, (a[1] + a[3]) / 200], q = [(b[0] + b[2]) / 200, (b[1] + b[3]) / 200]; if (away(...q) > .3) continue; let most = 0;
    for (let k = 1; k < 20; k++) { const x = p[0] + (q[0] - p[0]) * k / 20, z = p[1] + (q[1] - p[1]) * k / 20, y = at(x, z, true); if (y == null) continue; const h = y - ground(x, z), r = road(x, z); assert.ok(r == null || y > r + .01, "under what it goes over"); assert.ok(h > most - .03, `a dip: ${most} then ${h}`); most = Math.max(most, h); } if (most > .2) up++; }
  assert.ok(up > some.length * .7, `${up} of ${some.length} come up to the street`);
});
test("no driveway's corner is past the kerb", () => { const K = []; for (const r of JSON.parse(fs.readFileSync(at("town3d/inverloch-kerbs-plan.json"), "utf8")).runs) { let x = 0, z = 0; const p = []; for (let i = 0; i < r.p.length; i += 2) { x += r.p[i]; z += r.p[i + 1]; p.push([x / 100, z / 100]); } for (let i = 1; i < p.length; i++) K.push([p[i - 1], p[i]]); }
  for (const [, , lines] of plan.join) { const a = lines[0], b = lines[lines.length - 1], vx = b[0] + b[2] - a[0] - a[2], vz = b[1] + b[3] - a[1] - a[3], L = Math.hypot(vx, vz), dx = vx / L * 1.2, dz = vz / L * 1.2;
    for (const [x, z] of [[b[0] / 100, b[1] / 100], [b[2] / 100, b[3] / 100]]) for (const [p, q] of K) { const ex = q[0] - p[0], ez = q[1] - p[1], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const cx = x - p[0], cz = z - p[1], t = (cx * ez - cz * ex) / D, u = (cz * dx - cx * dz) / D; if (t > 0 && t < 1 && u >= 0 && u <= 1) assert.ok(t * 1.2 < .3, `${x}, ${z} is ${(t * 1.2).toFixed(2)} m past it`); } } });
test("the drives of the homes for sale are laid the same way", () => { const ground = () => 5, { tiles, at } = layJoins({ sale: plan.sale }, { road: (x, z) => away(x, z) < 0 ? 5.22 : null, ground }); assert.ok(plan.sale.length > 5);
  for (const t of tiles) assert.ok([...t.pos, ...t.soil.pos].every(Number.isFinite)); for (const [, , A, B] of plan.sale) { const y = at((A[6] + B[6]) / 200, (A[7] + B[7]) / 200, true); assert.ok(y > 5.04 && y < 5.3, `${y}`); } });
test("the app lays them before the kerbs, which look at each", () => { const a = app.indexOf("driveAsset[0].installJoins(T, m, driveAsset[1])"), b = app.indexOf("T.kerbs.laid = T.kerbs.finish("); assert.ok(a > 0 && a < b); assert.match(fs.readFileSync(at("town3d/inverloch-driveways.mjs"), "utf8"), /T\.kerbs\.seen\(/); });
