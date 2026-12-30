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

// each place a kerb goes across one of the town's own lanes: its middle, half how wide it is, the way the lane runs and what it's made of, and the run it's on
const openings = plan.runs.flatMap((r, k) => { const p = [], far = [0]; let x = 0, z = 0; for (let i = 0; i < r.p.length; i += 2) { x += r.p[i]; z += r.p[i + 1]; p.push([x / 100, z / 100]); if (i) far.push(far.at(-1) + Math.hypot(r.p[i], r.p[i + 1]) / 100); }
  const at = s => { let i = 1; while (i < far.length - 1 && far[i] < s) i++; const L = far[i] - far[i - 1], t = (s - far[i - 1]) / L, [a, b] = [p[i - 1], p[i]], n = [(b[1] - a[1]) / L, (a[0] - b[0]) / L]; return o => [a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o]; };
  return (r.flat || []).filter(q => q.length > 2).map(([a, b, dx, dz, of, back]) => Object.assign([...at((a + b) / 200)(0), (b - a) / 200], { a: a / 100, b: b / 100, long: far.at(-1), at, way: [dx / 100, dz / 100], of, back })); });
// (a street that isn't sealed turns off as a lane does)
const TURNS = r => r[0] === 4 || r[0] === 5 || r[0] === 3 && r[1];

test("they go through the town, never across a street, and across a lane only where they're flush with the road", () => {
  const k = makeKerbs(plan, { road, ground: flat }); k.cornerParts(); const { stats } = k.build(); assert.ok(stats.metres > 100000, `${Math.round(stats.metres)} m laid`);
  const across = new Set(), FLUSH = new Set(HIGH.slice(0, 4)); for (const r of town.roads) { if (r[0] > 5 || r[2] & 1) continue; for (let i = 2; i < r[5].length; i += 2) { const ax = r[5][i - 2] / 10, az = r[5][i - 1] / 10, dx = r[5][i] / 10 - ax, dz = r[5][i + 1] / 10 - az, n = Math.max(1, Math.round(Math.hypot(dx, dz) / 1.5)); for (let q = 0; q <= n; q++) { const h = k.top(ax + dx * q / n, az + dz * q / n); if (h != null && !(TURNS(r) && FLUSH.has(+(h - .014).toFixed(3)) && openings.some(([x, z, half]) => Math.hypot(ax + dx * q / n - x, az + dz * q / n - z) < half + .3))) across.add(`${town.names[r[4]] || "a lane"} at ${Math.round(ax + dx * q / n)}, ${Math.round(az + dz * q / n)}`); } } }
  assert.deepEqual([...across], []);
});

// Ash, 29 December 2026, "Fix the list known issues": the kerb stopped dead each side of a lane, with bare ground between its end and the lane
test("where a lane or a drive turns off, the kerb goes right across it, flush, and is up again each side", () => {
  assert.ok(openings.length > 45, `${openings.length} of them`); const k = makeKerbs(plan, { road, ground: flat }); k.build(); let up = 0;
  const lanes = town.roads.filter(r => TURNS(r) && !(r[2] & 1)).map(r => ({ of: r[1], half: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), off = (l, x, z) => Math.min(...l.p.slice(1).map((b, i) => { const a = l.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }));
  for (const q of openings) { const say = `${q[0].toFixed(1)}, ${q[1].toFixed(1)}`, [x, z] = q.at((q.a + q.b) / 2)(.1); if (q.back) continue; assert.ok(q[2] > 1.2 && q[2] < 4.8, `${q[2] * 2} m wide at ${say}`); assert.ok(q.a > 1 && q.b < q.long - 1, `there's kerb each side at ${say}`);
    assert.ok(lanes.some(l => l.of === q.of && off(l, x, z) < l.half + .1), `there's a lane at ${say}`); assert.ok(q.way[0] * (x - q[0]) + q.way[1] * (z - q[1]) > 0, `its ramp goes away from the street at ${say}`);
    const y = k.top(x, z), was = road(...q.at((q.a + q.b) / 2)(-.35)); if (y == null || was == null) continue; assert.ok(Math.abs(y - was - .014) < .0125, `${((y - was) * 100).toFixed(1)} cm up at ${say}`); if (k.top(...q.at(q.a - .9)(.1)) - was > .05 && k.top(...q.at(q.b + .9)(.1)) - was > .05) up++; }
  assert.ok(up > 35, `up again both sides at ${up}`);
});
// Ash, 30 December 2026: "The kerb stops each side of Sarah Court, Giardini Court and Ceres Place, and at three wide openings", "The kerb ends abruptly on a country road", and an old lane that isn't there any more
test("it goes across the streets that aren't sealed, the caravan park's way in and its bays, to the end of Toorak Road, and past where the old lane was", () => {
  const near = (x, z, r = 3) => openings.filter(q => Math.hypot(q[0] - x, q[1] - z) < r + q[2]);
  for (const [name, x, z] of [["Sarah Court", 0, 0], ["Giardini Court", 0, 0], ["Ceres Place", 0, 0]]) { const r = town.roads.find(r => town.names[r[4]] === name), p = r[5], ends = [[p[0], p[1]], [p.at(-2), p.at(-1)]].map(e => e.map(v => v / 10)); assert.ok(ends.some(e => near(...e).length), name); }
  assert.equal(near(-2413.6, 683.9, 6).filter(q => !q.back).length, 3, "one for each of the way in's three lanes");
  const bays = openings.filter(q => q.back); assert.deepEqual(bays.map(q => q.back), [30, 30]); for (const [at, long] of [[658, 25], [724.5, 60]]) assert.ok(bays.some(q => Math.abs(q[1] - at) < 1 && Math.abs(q[2] * 2 - long) < 1), `the bays at ${at}`);
  const k = makeKerbs(plan, { road, ground: flat }); k.build(); const side = (a, b, off) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], gaps = []; for (let s = 0; s <= L; s += .5) if (![-.4, -.3, -.2, -.1, 0, .1, .2, .3, .4].some(o => k.top(a[0] + u[0] * s + u[1] * (off + o), a[1] + u[1] * s - u[0] * (off + o)) != null)) gaps.push(+s.toFixed(1)); return gaps; };
  assert.deepEqual(side([-1304, 4.8], [-1262, 9.7], 0), [], "Toorak Road's north side");
  for (const [a, b] of [[[489.9, -547.5], [501.9, -546.1]], [[554.2, -941], [542.2, -941.2]]]) assert.deepEqual(side(a, b, 0), [], `the old lane's end at ${a}`);
  assert.ok(!openings.some(q => Math.hypot(q[0] - 495.9, q[1] + 546.8) < 6 || Math.hypot(q[0] - 548.2, q[1] + 941.1) < 6), "and it's up there, not flush"); assert.ok(near(950.5, -1128.8).length, "the lane into Thompson Reserve");
});

test("and there's a ramp from it down to the lane, as wide as the lane and its colour, but none where somebody's paved it", () => {
  const lane = (x, z) => tar(x, z) ?? (x >= 20 && x <= 23 && z < 0 ? .15 : null), k = makeKerbs(street({ flat: [[2000, 2300, 0, -100, 1]] }), { road: lane, ground: flat }), ramp = made => made.tiles.flatMap(t => { const v = []; for (let i = 0; i < t.kerb.pos.length; i += 3) if (Math.abs(t.kerb.col[i] - .438) < 1e-6) v.push(t.kerb.pos.slice(i, i + 3)); return v; });
  const v = ramp(k.build()); assert.ok(v.length > 8); for (const [x, y, z] of v) { assert.ok(x > 19.95 && x < 23.05, `${x} m`); assert.ok(z < .03 && z > -1.4 && y < .245 && y > .155, `${y} m up, ${z} m out`); } assert.ok(Math.min(...v.map(p => p[1])) < .165, "it gets down to the lane");
  const dark = makeKerbs(street({ flat: [[2000, 2300, 0, -100, 0]] }), { road: lane, ground: flat }).build(), low = [...dark.tar].filter((_, i) => i % 3 === 1); assert.ok(low.length > 20 && Math.min(...low) < .165 && Math.max(...low) < .245, "an asphalt one's laid with the asphalt"); const hill = makeKerbs(street({ flat: [[2000, 2300, 0, -100, 0]] }), { road: (x, z) => { const y = lane(x, z); return y == null ? null : y + 20; }, ground: () => 20 }).build().tar; assert.deepEqual([...hill].map(v => +v.toFixed(3)), [...dark.tar].map(v => +v.toFixed(3)), "on a hill it's given as how far over the ground it is, which the model adds"); for (let t = 0; t < dark.tar.length; t += 9) { const [ax, , az, bx, , bz, cx, , cz] = dark.tar.slice(t, t + 9); assert.ok((bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0, "and faces up"); }
  assert.equal(up(k, 21.5), .014); assert.equal(up(k, 10), .084); assert.equal(up(k, 30), .084);
  const own = makeKerbs(street({ flat: [[2000, 2300, 0, -100, 1]] }), { road: lane, ground: flat }); own.seen(slab(19.5, 23.5, -6, 0, .3)); assert.equal(ramp(own.build()).length, 0);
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
