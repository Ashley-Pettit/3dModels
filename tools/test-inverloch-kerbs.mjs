// Inverloch's kerbs (town3d/inverloch-kerbs.mjs, planned by tools/inverloch/kerbs.py): up to date, off the streets and lanes, and out of the way of what crosses them
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { makeKerbs, joinSpans, installKerbs } from "../town3d/inverloch-kerbs.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url)), sha = b => createHash("sha256").update(b).digest("hex").slice(0, 8), townFile = read("town3d/town.json"), planFile = read("town3d/inverloch-kerbs-plan.json"), town = JSON.parse(townFile), plan = JSON.parse(planFile);
const HIGH = [.34, .3, .26, .22, .16, .15, .13, .11];  // how far over the ground the model lays each kind of street and path

// the town as flat ground, with its streets and paths on it
const CELL = 20, cells = new Map(), segs = [];
for (const r of town.roads) for (let i = 2; i < r[5].length; i += 2) { const s = { ax: r[5][i - 2] / 10, az: r[5][i - 1] / 10, bx: r[5][i] / 10, bz: r[5][i + 1] / 10, half: r[3] / 20, y: HIGH[r[0]], round: r[0] <= 5, first: i === 2, last: i === r[5].length - 2 }; segs.push(s);
  for (let x = Math.floor((Math.min(s.ax, s.bx) - 8) / CELL); x <= Math.floor((Math.max(s.ax, s.bx) + 8) / CELL); x++) for (let z = Math.floor((Math.min(s.az, s.bz) - 8) / CELL); z <= Math.floor((Math.max(s.az, s.bz) + 8) / CELL); z++) { const k = x + "," + z; (cells.get(k) || cells.set(k, []).get(k)).push(s); } }
const road = (x, z) => { let y = null; for (const s of cells.get(Math.floor(x / CELL) + "," + Math.floor(z / CELL)) || []) { const dx = s.bx - s.ax, dz = s.bz - s.az, t = ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1); if (!s.round && (t < 0 && s.first || t > 1 && s.last)) continue; const q = Math.min(1, Math.max(0, t)); if (Math.hypot(x - s.ax - dx * q, z - s.az - dz * q) <= s.half && (y == null || s.y > y)) y = s.y; } return y; };

// one straight street, 6.5 m wide, with its verge on the north side (going east, the verge is on the left)
const street = (more = {}) => ({ town: "", size: [6000, 6000], runs: [{ p: [0, 0, 6000, 0], ...more }], corners: [] }), flat = () => 0, tar = (x, z) => x > -5 && x < 65 && z >= 0 && z <= 6.5 ? .22 : null;
const slab = (x0, x1, z0, z1, y, color = [.6, .6, .6], more = {}) => ({ positions: [x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0], color, ...more }), up = (k, x, r = tar) => { const y = k.top(x, -.1); return y == null ? null : +(y - (r(x, .06) ?? 0)).toFixed(3); };

test("the plan was made from this street list, and the app asks for this plan", () => {
  assert.equal(plan.town, sha(townFile), "town.json has changed: run python3 tools/inverloch/kerbs.py");
  assert.deepEqual(plan.size, town.meta.size);
  assert.ok(read("app.html").includes(`"inverloch-kerbs-plan.json?v=${sha(planFile)}"`), `app.html should load inverloch-kerbs-plan.json?v=${sha(planFile)}`);
});

test("they go through the town, and never across a street or a lane", () => {
  const k = makeKerbs(plan, { road, ground: flat }); k.cornerParts(); const { stats } = k.build(); assert.ok(stats.metres > 100000, `${Math.round(stats.metres)} m laid`);
  const across = new Set(); for (const r of town.roads) { if (r[0] > 5 || r[2] & 1) continue; for (let i = 2; i < r[5].length; i += 2) { const ax = r[5][i - 2] / 10, az = r[5][i - 1] / 10, dx = r[5][i] / 10 - ax, dz = r[5][i + 1] / 10 - az, n = Math.max(1, Math.round(Math.hypot(dx, dz) / 1.5)); for (let q = 0; q <= n; q++) if (k.top(ax + dx * q / n, az + dz * q / n) != null) across.add(`${town.names[r[4]] || "a lane"} at ${Math.round(ax + dx * q / n)}, ${Math.round(az + dz * q / n)}`); } }
  assert.deepEqual([...across], []);
});

test("the corners are filled in at the height of the streets they join", () => {
  const k = makeKerbs(plan, { road, ground: flat }), p = k.cornerParts(); assert.ok(p.length > 9 * 5000); let low = 9, high = 0, few = 0; for (let i = 1; i < p.length; i += 3) { low = Math.min(low, p[i]); high = Math.max(high, p[i]); if (p[i] < HIGH[5]) few++; } assert.ok(low >= HIGH[7] - 1e-6 && few < 12 && high <= HIGH[0] + 1e-6, `${low} to ${high}, ${few} low`);  // (a few beside a roundabout sit on a path here, as this flat town hasn't the curves the model lays there)
});

test("asphalt goes in under a street where a car park meets it, low enough not to show anywhere else", () => {
  const k = makeKerbs(plan, { road, ground: flat }), p = k.underParts(); assert.ok(p.length > 9 * 200, `${p.length / 9} triangles`);
  for (let i = 1; i < p.length; i += 3) assert.ok(p[i] > 0 && p[i] < HIGH[4], `${p[i]} m`);
  let up = 0; for (let t = 0; t < p.length; t += 9) if ((p[t + 5] - p[t + 2]) * (p[t + 6] - p[t]) - (p[t + 3] - p[t]) * (p[t + 8] - p[t + 2]) > 0) up++; assert.ok(up > p.length / 9 * .98, "they face up");
});

test("a kerb is 8 cm up, drops at a painted driveway, and is flush where a path comes to the road", () => {
  const k = makeKerbs(street({ drive: [[1000, 1500]], ramp: [[3000, 3200]] }), { road: tar, ground: flat }); k.build();
  assert.equal(up(k, 5), .084); assert.equal(up(k, 12), .024); assert.equal(up(k, 31), .014); assert.equal(up(k, 45), .084); assert.equal(k.top(5, .5), null, "nothing on the road");
  assert.ok(k.top(5, -.8) < .3 && k.top(5, -.8) > .1, "the grass slopes down behind it"); assert.equal(k.top(5, -1.5), null); assert.equal(k.top(31, -.8), null, "and doesn't cover the path");
});

test("a ramp is as wide as its path, no more: at the playground's path off Mariner Place's bend, and the kerb carries on both sides of it", () => {
  const [ax, az, bx, bz] = town.roads.find(r => r[0] === 7 && Math.hypot(r[5][0] + 20902, r[5][1] - 3079) < 5)[5].map(v => v / 10), L = Math.hypot(bx - ax, bz - az), off = (x, z) => ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / L; let found = 0;
  for (const r of plan.runs) { const p = [], far = [0]; let x = 0, z = 0; for (let i = 0; i < r.p.length; i += 2) { x += r.p[i]; z += r.p[i + 1]; p.push([x / 100, z / 100]); if (i) far.push(far.at(-1) + Math.hypot(r.p[i], r.p[i + 1]) / 100); }
    const at = s => { let i = 1; while (i < far.length - 1 && far[i] < s) i++; const t = (s - far[i - 1]) / (far[i] - far[i - 1]); return [0, 1].map(k => p[i - 1][k] + (p[i][k] - p[i - 1][k]) * t); };
    for (const [a, b] of r.ramp || []) { const m = at((a + b) / 200); if (Math.hypot(m[0] + 2088.8, m[1] - 311.2) > 3) continue; found++; assert.ok(a > 1000 && b / 100 < far.at(-1) - 10, "there's kerb each side"); for (const s of [a, b]) assert.ok(Math.abs(Math.abs(off(...at(s / 100))) - 1.4) < .04, `${off(...at(s / 100))} m from the middle`); } }
  assert.equal(found, 1);
});

test("a path's ramp runs the way the path does, and ends square across it", () => {
  const ends = ramp => { const k = makeKerbs(street({ ramp: [ramp] }), { road: tar, ground: flat }), out = k.build(), P = out.tiles[0].kerb.pos, C = out.tiles[0].kerb.col, v = []; for (let i = 0; i < P.length; i += 3) if (Math.abs(C[i] - .517) < 1e-6) v.push([P[i], P[i + 2]]); return v.filter((_, i) => i % 3 === 2); };
  const straight = ends([3000, 3200, 0, -100]); assert.ok(straight.length > 3); for (const [x, z] of straight) { assert.ok(x > 29.9 && x < 32.1); assert.ok(Math.abs(z - straight[0][1]) < 1e-6); }
  // a path that comes in at 45 degrees: its ramp slides across with it, and the end is square to the path, not to the kerb
  const slant = ends([3000, 3200, 71, -71]), along = slant.map(([x, z]) => (x - z) * Math.SQRT1_2); assert.ok(Math.max(...along) - Math.min(...along) < .02); assert.ok(slant[0][0] > 31 && slant[0][1] < slant.at(-1)[1] - 1);
});

test("it makes way for what's been built: a driveway, more than a driveway, but not a lawn, a wall or something parked out of sight", () => {
  const laid = part => { const k = makeKerbs(street(), { road: tar, ground: flat }); k.seen(part); k.build(); return k; };
  const drive = laid(slab(20, 24, -6, 0, .12)); assert.equal(up(drive, 22), .014); assert.equal(up(drive, 30), .084); assert.equal(drive.top(22, -.8), null, "no grass on it");
  const own = laid(slab(20, 34, -6, 0, .3)); assert.equal(up(own, 27), null); assert.equal(up(own, 40), .084);
  for (const [what, part] of Object.entries({ lawn: slab(20, 24, -6, 0, .1, [.2, .4, .1]), wall: { positions: [20, 0, -.5, 24, 0, -.5, 24, 2, -.5], color: [1, 1, 1] }, roof: slab(20, 24, -6, 0, 3), hidden: slab(20, 24, -6, 0, .12, [.6, .6, .6], { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -9000, 0, 1] }) })) assert.equal(up(laid(part), 22), .084, what);
  assert.equal(up(laid({ ...slab(0, 4, -6, 0, .12), matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 20, 0, 0, 1] }), 22), .014, "wherever its matrix puts it");
});

// the BP's way in is 10 m wide, and its kerb stopped there (29 December 2026)
test("a driveway the plan says to go across gets a flush kerb however wide it is, and nothing else does", () => {
  const over = flat => { const k = makeKerbs(street(flat ? { flat: [[2000, 3400]] } : {}), { road: tar, ground: () => 0 }); k.seen(slab(20, 34, -6, 0, .3)); k.build(); return k; };
  const k = over(true); for (const x of [20.5, 27, 33.5]) assert.equal(up(k, x), .014, `at ${x} m`); assert.equal(k.top(27, -.8), null, "no grass on it"); assert.equal(up(k, 40), .084); assert.equal(up(over(false), 27), null);
});

test("it follows a street the app has made wider or narrower, and stops at a car park", () => {
  const wider = (x, z) => tar(x, x > 20 && x < 40 ? z + 1.5 : z), k = makeKerbs(street(), { road: wider, ground: flat }); k.build(); assert.equal(k.top(30, -.1), null); assert.ok(k.top(30, -1.6) > .29); assert.equal(up(k, 10), .084);
  const thinner = (x, z) => x > 20 && x < 40 && z < 1 ? null : tar(x, z), t = makeKerbs(street(), { road: thinner, ground: flat }); t.build(); assert.ok(t.top(30, .9) > .29);
  const park = (x, z) => x > 20 && x < 40 && z > -20 && z <= 0 ? .2 : tar(x, z), c = makeKerbs(street(), { road: park, ground: flat }); c.build(); for (const o of [-.1, -1, -2.5]) assert.equal(c.top(30, o), null);
});

test("it's laid once, and all that runs as you play is which squares to draw", () => {
  const made = [], meshes = [], m = { groundAt: flat, roadSurfaceAt: tar, addParts: parts => { for (const p of parts) { made.push(p); const d = { material: { dispose() {} }, geometry: { setAttribute() {} } }; p.onMesh?.(d); meshes.push(d); } }, insides: () => null };
  const T = { pair: { quality: "medium" } }, k = installKerbs(T, m, street()), out = k.finish([.06, .07, .08]); assert.equal(out.tiles, 1); assert.equal(made.length, 1, "no grass where the ground's own material can't be found"); const n = made.length;
  for (let i = 0; i < 12; i++) k.frame({ x: 30, y: 2, z: 3 }); assert.notEqual(meshes[0].visible, false); for (let i = 0; i < 12; i++) k.frame({ x: 900, y: 2, z: 3 }); assert.equal(meshes[0].visible, false); for (let i = 0; i < 12; i++) k.frame({ x: 30, y: 2, z: 3 }); assert.equal(meshes[0].visible, true); assert.equal(made.length, n);
  assert.equal(T.pads.length, 1); assert.ok(T.pads[0].surfaceAt(30, -.1, 0) > .29); assert.equal(T.pads[0].surfaceAt(30, -5, 0), 0);
});

test("spans join up over a small gap", () => assert.deepEqual(joinSpans([[5, 6], [0, 2], [2.2, 3]]), [[0, 3], [5, 6]]));
