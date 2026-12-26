// Moorooka's planes and helicopters stand on real sports grounds with room round them, every day of a year (MOO_OVALS, mooDayRides and `roam` in app.html, against town.json).
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const read = p => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/moorooka/town.json"));
const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, `app.html has ${a}`); return app.slice(i, j); };
const { MOO_PLANES, MOO_OVALS, mooDayRides } = new Function(cut("  const MOO_PLANES = [", "  // (Ash, 15 November 2026: \"Move the golden car") + cut("  const MOO_OVALS = [", "  // (Inverloch's bus stood in") + "return { MOO_PLANES, MOO_OVALS, mooDayRides };")();
const { planes, roam } = new Function("MOO_PLANES", "mooDayRides", "MOO_POSSUM", "MOO_PIGEON", "MOO_RED6", "MOO_GOLD_CAR", "MOO_ANIMALS", `return {${cut("    moo: { planes: [...MOO_PLANES", "    // (the plane at the old Inverloch Airfield")}}.moo;`)(MOO_PLANES, () => [], {}, {}, {}, {}, []);

// ---- the town: x east and z south, in metres
const i16 = s => { const b = Buffer.from(s, "base64"); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1))); };
const pairs = a => { const out = []; for (let i = 0; i + 1 < a.length; i += 2) out.push([a[i] / 10, a[i + 1] / 10]); return out; };
const buildings = [], trees = [], fences = [], roads = town.roads.map(([cls, , , w, name, p]) => ({ cls, half: w / 20, name: town.names[name], p: pairs(p) }));
{ const a = i16(town.buildings); for (let i = 0; i < a.length; i += 7 + 2 * a[i]) buildings.push(pairs(a.subarray(i + 7, i + 7 + 2 * a[i]))); }
// (how wide a tree 1 m tall is drawn, by kind, and each can be 1.2 times that: H1 and p_ in moorooka-model.js)
{ const a = i16(town.trees), WIDE = [0.445, 0.551, 0.572, 0.66, 0.243, 0.2, 0.967]; for (let i = 0; i + 2 < a.length; i += 3) trees.push({ x: a[i] / 4, z: a[i + 1] / 4, r: 1.2 * WIDE[a[i + 2] >> 8] * (a[i + 2] & 255) / 10 }); }
{ const a = i16(town.fences); for (let i = 0; i + 3 < a.length; i += 4) fences.push([[a[i] / 10, a[i + 1] / 10], [a[i + 2] / 10, a[i + 3] / 10]]); }
const pitches = town.pitches.map(q => { const p = pairs(q.p); let A = 0; p.forEach(([x, z], i) => { const [u, v] = p[(i + 1) % p.length]; A += x * v - u * z; }); return { ...q, p, area: Math.abs(A) / 2 }; });
// a sports ground has room to run about on. The rest are courts, cricket nets, the skate park and the bowling greens (which town.json calls ovals)
const grounds = pitches.filter(q => /Oval|Sports Field/.test(q.t) && q.area > 2000), courts = pitches.filter(q => !grounds.includes(q));

const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [u, v] = p[j]; if (b > z !== v > z && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; };
const dot = (ax, az, bx, bz) => ax * bx + az * bz, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toLine = (x, z, [ax, az], [bx, bz]) => { const t = clamp(dot(x - ax, z - az, bx - ax, bz - az) / (dot(bx - ax, bz - az, bx - ax, bz - az) || 1), 0, 1); return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t); };
const cross = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); };
const apart = (a, b, c, d) => cross(a, b, c, d) ? 0 : Math.min(toLine(...a, c, d), toLine(...b, c, d), toLine(...c, a, b), toLine(...d, a, b));  // (between two lines; a spot is a line with no length)
const sides = p => p.map((q, i) => [q, p[(i + 1) % p.length]]), toShape = (a, b, p) => inside(p, ...a) ? 0 : Math.min(...sides(p).map(([c, d]) => apart(a, b, c, d)));
const near = (p, [x, z], r) => p.some(([u, v]) => Math.abs(u - x) < r && Math.abs(v - z) < r);
// how far the nearest of each kind of thing is from a line on the ground
const seen = new Map(), room = (a, b = a) => { const k = a + "|" + b; if (seen.has(k)) return seen.get(k);
  const out = { building: Math.min(...buildings.filter(p => near(p, a, 320)).map(p => toShape(a, b, p))), trunk: Math.min(...trees.map(t => toLine(t.x, t.z, a, b))), tree: Math.min(...trees.map(t => toLine(t.x, t.z, a, b) - t.r)),
    fence: Math.min(...fences.map(([c, d]) => apart(a, b, c, d))), road: Math.min(...roads.filter(r => r.cls <= 4).flatMap(r => r.p.slice(1).map((q, i) => apart(a, b, r.p[i], q) - r.half))), court: Math.min(...courts.map(q => toShape(a, b, q.p))) };
  seen.set(k, out); return out; };
const street = (x, z) => { let best = [Infinity, ""]; for (const r of roads) if (r.cls <= 3 && r.name) r.p.slice(1).forEach((q, i) => { const d = toLine(x, z, r.p[i], q) - r.half; if (d < best[0]) best = [d, r.name]; }); return best[1]; };
const EDGE = Math.min(...town.meta.size) / 2 - 40, DAY = 20811, YEAR = Array.from({ length: 366 }, (_, i) => mooDayRides(DAY + i));  // (day 20811 is 24 December 2026)
const RUN = 120, WIDE = 10, ahead = (P, m) => [P.x + Math.sin(P.h) * m, P.z + Math.cos(P.h) * m];
const stands = (P, what) => { const at = [P.x, P.z]; assert.ok(Math.abs(P.x) < EDGE && Math.abs(P.z) < EDGE, `${what}: on the map`); assert.ok(grounds.some(q => inside(q.p, ...at)), `${what}: on a sports ground`);
  const R = room(at); for (const k of ["building", "trunk", "fence", "road"]) assert.ok(R[k] >= 12, `${what}: 12 m from any ${k}, not ${R[k].toFixed(1)}`); assert.ok(R.court >= 25, `${what}: 25 m from any court or skate park, not ${R.court.toFixed(1)}`); return R; };

test("every plane and helicopter stands on a real sports ground with room round it, every day of a year", () => {
  for (const rides of YEAR) { assert.deepEqual(rides.map(P => [!!P.heli, !!P.gold]), [[false, false], [true, false], [true, false], [true, true]]);
    for (const P of rides) assert.ok(stands(P, P.name).tree >= 12, `${P.name}: 12 m from the edge of any tree`);
    const all = [...planes, ...rides].map(P => [P.x, P.z]).concat(roam); all.forEach((a, i) => all.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 35, `35 m between ${a} and ${b}`))); } });

test("the ones that don't move, and the open spots for the other golden helicopter, too", () => {
  assert.equal(planes.length, 3); for (const P of planes) stands(P, P.name);
  assert.ok(roam.length > 1, "with one or none, townCar goes back to 18 m beside a plane"); for (const [x, z] of roam) assert.ok(stands({ x, z }, `the spot at ${x}, ${z}`).tree >= 12); });

test("the plane has the room it needs to get off the ground", () => {
  // its own sums (townCar): the power falls away towards its top speed, and it lifts off at planeLift with the stick up. Half way up is half the power
  const set = k => +new RegExp(`${k}: \\[(\\d+(?:\\.\\d+)?),`).exec(app)[1], lift = set("planeLift") / 3.6, top = set("planeTop") / 3.6, push = set("planeAccel");
  const roll = stick => { let v = 0, s = 0; while (v <= lift) { v += push * stick * (1 - v / top) / 60; s += v / 60; } return s; };
  assert.ok(Math.abs(roll(1) - 54) < 2, `about 54 m with the stick full up, not ${roll(1).toFixed(0)}`); assert.ok(roll(0.5) < RUN - 10, `off the ground inside ${RUN} m with it half way, not ${roll(0.5).toFixed(0)}`);
  const runs = new Set(); for (const rides of YEAR) { const P = rides[0], R = room([P.x, P.z], ahead(P, RUN)); runs.add(P.name);
    for (const k of ["building", "tree", "fence", "road", "court"]) assert.ok(R[k] >= WIDE, `${P.name}: ${WIDE} m each side for ${RUN} m clear of any ${k}, not ${R[k].toFixed(1)}`);
    assert.ok(ahead(P, 1000).every(v => Math.abs(v) < EDGE), `${P.name}: the edge of the map is over a kilometre ahead`);
    for (const Q of [...rides.slice(1), ...planes, ...roam.map(([x, z]) => ({ x, z }))]) assert.ok(toLine(Q.x, Q.z, [P.x, P.z], ahead(P, 300)) >= 25, `${P.name}: nothing else parked in its way`); }
  assert.ok(runs.size > 1); });

test("they change each day, the same for everyone, and say the right street", () => {
  YEAR.forEach((rides, i) => { assert.deepEqual(rides, mooDayRides(DAY + i)); if (i) assert.notEqual(rides[0].name, YEAR[i - 1][0].name, "a different oval for the plane each day");
    for (const P of rides) if (!P.gold) { const o = MOO_OVALS.find(o => P.name.endsWith(` on the oval off ${o[3]}`)), [x, z] = P.heli ? o : o[4]; assert.deepEqual([P.x, P.z], [x, z]); assert.ok(P.at.endsWith(o[3]) && P.what.includes(o[3])); } });
  for (const o of MOO_OVALS) { assert.equal(street(o[0], o[1]), o[3], "the nearest street with a name"); for (const [a, b] of [[1, 3], [3, 4]]) assert.ok(YEAR.filter(r => r.slice(a, b).some(P => P.x === o[0] && P.z === o[1])).length > 30, `${o[3]} has its turns`); } });
