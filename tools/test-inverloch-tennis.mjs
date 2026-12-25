// The tennis courts at the RACV resort and the Inverloch Tennis Club (town3d/inverloch-tennis.mjs), and the level ground under them
// (tools/ground/inverloch/court_level.py): node --test tools/test-inverloch-tennis.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as tennis from "../town3d/inverloch-tennis.mjs";
import { inside, toLine } from "../town3d/inverloch-kit.mjs";
import { PLACES } from "../town3d/inverloch-rods-list.mjs";
import * as racv from "../town3d/inverloch-racv.mjs";

const { RESORT, SOUTH, NORTH, CLUB, HALL, GATES, LIGHTS, SAILS, STONE, CREAM, HUT, RING } = tennis, ALL = { resort: RESORT, south: SOUTH, north: NORTH };
const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]);
const mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length), tool = text("tools/ground/inverloch/court_level.py"), SITES = JSON.parse(/^SITES = (\[[\s\S]*?^\])/m.exec(tool)[1].replace(/,\s*\]/g, "]").replace(/([[, -])\.(\d)/g, "$10.$2"));
const model = text("town3d/inverloch-model-v78-13cee243.js"), worker = Buffer.from(/\bcf="([A-Za-z0-9+/=]{20000,})"/.exec(model)[1], "base64").toString();

test("eight courts, where OpenStreetMap has them, with room to run off all round inside the fence", () => {
  const mapped = town.pitches.filter(p => p.s === "court").map(p => mid(pts(p.p))), ours = Object.values(ALL).flatMap(F => F.courts.map(u => F.at(u, 0))); assert.equal(ours.length, 8); assert.equal(mapped.length, 8); assert.ok(!town.pitches.some(p => p.s === "tennis"), "the model would draw its own as well");
  for (const c of mapped) assert.ok(Math.min(...ours.map(o => Math.hypot(o[0] - c[0], o[1] - c[1]))) < 1.3, c.join());  // (the satellite picture puts one a metre from where it's mapped)
  for (const [n, F] of Object.entries(ALL)) { F.courts.forEach((u, i) => { assert.ok(F.u[0] < u - 5.485 - 2.5 && F.u[1] > u + 5.485 + 2.5, n); if (i) assert.ok(u - F.courts[i - 1] > 10.97 + 3, "they don't touch"); }); assert.ok(F.v[0] < -11.885 - 3 && F.v[1] > 11.885 + 3, n); const [a, b] = F.uv(...F.at(3, -7)); assert.ok(Math.abs(a - 3) < .01 && Math.abs(b + 7) < .01); }
});

test("the ground's level under every court, and past its fence", () => {
  for (const [n, F] of Object.entries(ALL)) { const site = SITES.find(s => s[0] < F.x && F.x < s[1] && s[2] < F.z && F.z < s[3]); assert.ok(site, n); assert.ok(Math.abs(site[4] - F.c) < 1e-9 && Math.abs(site[5] - F.s) < 1e-9, "it lies the way the courts do"); const r = site[7].find(q => Math.abs(q[0] - F.x) + Math.abs(q[1] - F.z) < .01); assert.equal(r[6], F.level, n);
    // (a step of that ground is 2.5 m: any triangle of it that reaches under the paint has all three corners on the level)
    const step = 2.505 * (Math.abs(F.c) + Math.abs(F.s)); assert.ok(r[2] <= F.u[0] - step && r[3] >= F.u[1] + step && r[4] <= F.v[0] - step && r[5] >= F.v[1] + step, n); }
  for (const [what, js] of [["the page's copy", model], ["the worker's", worker]]) { assert.ok(js.includes("function anCourtLevel(i,L){"), what); assert.match(js, /anCourtLevel\((\w+),(\w+)\)\.forEach\(o=>\2\.push\(o\)\);/, what); for (const F of Object.values(ALL)) assert.ok(js.includes(JSON.stringify([F.x, F.z]).slice(1, -1)), what); }
});

test("it's dead flat there, meets the town's own ground at its edges, and is a bank between, not a cliff", () => {
  const code = /function anCourtLevel\(i,L\)\{.*?\/\*anCourts\*\//s.exec(worker)[0], anCourtLevel = new Function(code + "return anCourtLevel")();
  for (const step of [1, 2]) { const dx = 10.013275 * step, dz = 9.974681 * step, base = (x, z) => 25 + (x + 3747) * .03 + (z - 1262) * .05, h = (x, z) => x < -1000 ? base(x, z) : 25 + (x - 493) * -.02 + (z + 1042) * .025, i = { xMin: -6563.70176, zMin: -3436.27766, dx, dz, nx: Math.floor(1055 / step) + 1, nz: Math.floor(793 / step) + 1, baseYAt: h };
    const every = anCourtLevel(i, []), L = every.filter(P => Object.values(ALL).some(F => F.x > P.xMin && F.x < P.xMax && F.z > P.zMin && F.z < P.zMax)); assert.equal(every.length, SITES.length); assert.equal(L.length, 2); assert.equal(anCourtLevel(i, every).length, 0, "never two pieces in one place");
    for (const P of L) { const at = (x, z) => { const a = (x - P.xMin) / P.dx, b = (z - P.zMin) / P.dz, p = Math.min(a | 0, P.nx - 2), q = Math.min(b | 0, P.nz - 2), s = a - p, t = b - q, y = (m, n) => P.y[(q + n) * P.nx + p + m]; return s + t <= 1 ? y(0, 0) + (y(1, 0) - y(0, 0)) * s + (y(0, 1) - y(0, 0)) * t : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - s) + (y(1, 0) - y(1, 1)) * (1 - t); };
      for (const F of Object.values(ALL)) { if (F.x < P.xMin || F.x > P.xMax || F.z < P.zMin || F.z > P.zMax) continue; for (let u = F.u[0]; u <= F.u[1]; u += .7) for (let v = F.v[0]; v <= F.v[1]; v += .7) assert.ok(Math.abs(at(...F.at(u, v)) - F.level) < 1e-3, `${u}, ${v}`); }
      for (let q = 0; q < P.nz; q++) for (let p = 0; p < P.nx; p++) { const x = P.xMin + p * P.dx, z = P.zMin + q * P.dz, y = P.y[q * P.nx + p]; if (!p || !q || p === P.nx - 1 || q === P.nz - 1) assert.ok(Math.abs(y - h(x, z)) < 1e-3, "no step at the edge"); if (p && q) { assert.ok(Math.abs(y - P.y[q * P.nx + p - 1]) < .75 * P.dx && Math.abs(y - P.y[(q - 1) * P.nx + p]) < .75 * P.dz, `a step at ${x.toFixed(1)}, ${z.toFixed(1)}`); } } } }
});

// what can be walked into, as the page has it
const walls = [], posts = [], paper = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "rnd" ? () => .5 : k === "ground" ? () => 25 : k === "rgb" ? () => [0, 0, 0] : k === "wallIn" ? r => walls.push(r) : k === "post" ? (x, z, r = .1) => posts.push([x, z, r]) : k === "on" ? (a, b) => new Proxy({ L: Math.hypot(b[0] - a[0], b[1] - a[1]), X: () => [0, 0, 0] }, { get: (o, q) => q in o ? o[q] : () => {} }) : () => {}, set: (t, k, v) => (t[k] = v, true) });
tennis.build(paper);
const shut = (x, z) => walls.some(r => inside(r, x, z)), near = (x, z, r) => shut(x, z) || Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * Math.PI / 6) * r, z + Math.sin(i * Math.PI / 6) * r]).some(p => shut(...p)) || posts.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + r);

test("a fence right round each, that you can only get through by its gate", () => {
  for (const [n, F] of Object.entries(ALL)) { const [g0, g1] = GATES[n], [u0, u1, v0, v1] = [F.u[0] + .15, F.u[1] - .15, F.v[0] + .15, F.v[1] - .15], side = { resort: 1, south: 0, north: 2 }[n]; let open = 0;
    for (let i = 0; i < 4; i++) { const along = i % 2 ? [v0, v1] : [u0, u1], fixed = [v0, u1, v1, u0][i]; for (let t = along[0] + .1; t < along[1] - .1; t += .1) { const p = i % 2 ? [fixed, t] : [t, fixed], edge = i === side && Math.min(Math.abs(t - g0), Math.abs(t - g1)) < .08, gate = i === side && t > g0 && t < g1; if (edge) continue; if (gate) open++; assert.equal(shut(...F.at(...p)), !gate, `${n}, side ${i}, ${t.toFixed(1)}`); } } assert.ok(open >= 9, "a metre of gate");
    // straight in, with your elbows
    const m = (g0 + g1) / 2; for (let d = -1.4; d < 3; d += .1) { const p = side === 1 ? [u1 - d, m] : side === 0 ? [m, v0 + d] : [m, v1 - d]; assert.ok(!near(...F.at(...p), .32), `${n}'s gate, ${d.toFixed(1)} m in`); } }
});
test("you can walk from the club's cars to the verandah, along it, and in to the courts, and round the nets", () => {
  const way = (F, ...p) => { for (let i = 0; i + 1 < p.length; i++) for (let t = 0; t <= 1; t += .02) { const q = [0, 1].map(k => p[i][k] + (p[i + 1][k] - p[i][k]) * t); assert.ok(!near(...F.at(...q), .3), `blocked at ${q.map(v => v.toFixed(1))}`); } }; way(CLUB, [-16, 0], [-12.6, 3.4], [-10.6, 6.4], [1.6, 6.4], [1.6, 8.7]); way(CLUB, [-10.4, 4.6], [-9.7, 4.6]); way(CLUB, [1.6, 6.4], [11, 6.4], [13.6, 5]);
  for (const F of Object.values(ALL)) for (const u of F.courts.slice(1).map((u, i) => (u + F.courts[i]) / 2)) way(F, [u + .45, -3], [u + .45, -.4]); for (const F of Object.values(ALL)) for (const u of F.courts) assert.ok(shut(...F.at(u, 0)), "not through a net");
});
test("no pole, sail, wall or shed stands in anything", () => {
  const off = (F, u, v, m = 0) => u < F.u[0] - m || u > F.u[1] + m || v < F.v[0] - m || v > F.v[1] + m, club = p => CLUB.uv(...p), hall = (u, v) => u > HALL.u0 - .4 && u < HALL.u1 + .4 && v > HALL.v0 - .4 && v < HALL.deck + .4;
  assert.equal(LIGHTS.length, 14); for (const [F, u, v] of LIGHTS) { for (const G of [SOUTH, NORTH]) assert.ok(off(G, ...G.uv(...F.at(u, v)), .1), "it's behind the fence"); assert.ok(!hall(...club(F.at(u, v)))); }
  for (const c of SAILS) for (const [u, v, h] of c) { assert.ok(h > 2.2, "you can walk under it"); assert.ok(!hall(u, v)); for (const F of [SOUTH, NORTH]) assert.ok(off(F, ...F.uv(...CLUB.at(u, v)), .4)); }
  for (const [u, v] of [...STONE, [CREAM.u0, CREAM.v0], [CREAM.u1, CREAM.v0], [HUT.u1, HUT.v0], [HUT.u1, HUT.v1]]) assert.ok(off(RESORT, u, v, .3)); for (const u of [HALL.u0, HALL.u1]) for (const v of [HALL.v0, HALL.deck]) for (const F of [SOUTH, NORTH]) assert.ok(off(F, ...F.uv(...CLUB.at(u, v)), 2.5));
});
test("the clubhouse stands in for the box the town had, nobody made up stands on the courts, and the sign has only the name", () => {
  const boxes = town.buildings.map(b => mid(pts(b.p))); assert.deepEqual(boxes.map((m, i) => tennis.gone(...m) ? i : -1).filter(i => i >= 0), [298]); assert.deepEqual(PLACES.tennis.HALL, HALL); for (const F of Object.values(ALL)) assert.ok(tennis.noPeople(...F.at(2, 3))); assert.ok(tennis.noPeople(...CLUB.at(0, 0)) && !tennis.noPeople(...CLUB.at(0, 6.4)) && !tennis.noPeople(...RESORT.at(22, -3)));
  assert.doesNotMatch(text("town3d/inverloch-tennis.mjs"), /\d{4} \d{3,4}|www\.|\.com/i);
});
test("the resort's loop road is sealed and wide enough for two cars, and its roundabout is paved inside the road's own ring", () => {
  const roads = [214, 215, 216, 217, 218, 219].map(i => town.roads[i]); for (const r of roads) { assert.deepEqual(r.slice(0, 4), [4, 0, 0, 55]); assert.ok(pts(r[5]).some(([x]) => x < -3500), "it's the resort's"); } const ring = pts(roads[0][5]), c = mid(ring.slice(1)); assert.ok(Math.hypot(c[0] - RING.x, c[1] - RING.z) < 1); for (const p of ring) { const d = Math.hypot(p[0] - RING.x, p[1] - RING.z); assert.ok(d + 2.75 < RING.r && d - 2.75 > RING.bed, d.toFixed(2)); }
  // (its paving doesn't reach the car park or the courts)
  for (const [u, v] of [[-16.2, -15.9], [HUT.u0, HUT.v0]]) assert.ok(Math.hypot(RESORT.at(u, v)[0] - RING.x, RESORT.at(u, v)[1] - RING.z) > RING.r + 3); assert.ok(toLine([RESORT.at(-21.3, -8.3), RESORT.at(-21.3, 15.8)], RING.x, RING.z) > RING.r);
});
test("the lawn along the resort's front lies between its glass and the path, and the path keeps off the building", () => {
  const path = pts(town.roads[419][5]), halls = [racv.HIGH, racv.LOW, ...racv.WINGS.map(w => w.ring)], lawn = tennis.FRONT, along = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => [0, 1].map(k => a[k] + (b[k] - a[k]) * i / n)); assert.ok(path.some(([x, z]) => Math.hypot(x + 3745, z - 1333.4) < .1), "it's the path along the front");
  for (const u of [2, 12, 22, 34, 46]) for (const v of [1.4, -1, -3]) assert.ok(inside(lawn, ...racv.at(u, v)), `${u}, ${v}`);
  for (let i = 0; i + 1 < path.length; i++) for (const q of along(path[i], path[i + 1])) for (const r of halls) assert.ok(!inside(r, ...q) && toLine([...r, r[0]], ...q) > 1.5, q.map(v => v.toFixed(1)).join());
  // (its edge is under the path or a building all the way, but where it ends: by the terrace, in the gap where the dry grass carries on, and at the last room)
  let bare = 0; lawn.forEach((a, i) => { const b = lawn[(i + 1) % lawn.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const q of along(a, b).slice(1)) if (toLine(path, ...q) > .9 && !halls.some(r => inside(r, ...q))) bare += l / 24; }); assert.ok(bare < 32, `${bare.toFixed(1)} m of its edge shows`);
  assert.doesNotMatch(text("town3d/inverloch-racv.mjs"), /0x74a043/, "not the flat green one as well");
});
