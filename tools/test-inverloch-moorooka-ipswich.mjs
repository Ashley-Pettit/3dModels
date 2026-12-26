// Ipswich Road through the Magic Mile (tools/ground/ipswich_road): its islands, and the lanes the cars keep to beside them
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kerbs } from "./moorooka/kerb_lines.mjs";

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = read("app.html"), T = JSON.parse(read("town3d/moorooka/town.json"));
const taken = (s, name) => JSON.parse(s.match(new RegExp(`const ${name} = (\\{.*\\});\\n`))[1]);
const IPS = taken(app, "MOO_IPS"), laneOf = new Function("return " + app.match(/const townLaneOf = (r => \{[\s\S]*?\n {4}return [^\n]*\};)/)[1].replace(/;$/, ""))();
const roads = T.roads.map(([cls, , flags, w, name, p]) => ({ cls, one: flags & 4, wd: w / 10, name: T.names[name], p: Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]) }));
const mile = roads.filter(r => r.name === "Ipswich Road" && r.one && r.p.some(([x, z]) => x > -1150 && x < -280 && z > -1075 && z < 160) && r.p.length > 1 && r.p.every(([x, z]) => z < 165 && z > -1075));
const toLine = ([x, z], p) => { let best = 1e9; for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return best; };
// an island's two edges, and points every half a metre along each
const edges = I => [0, 2].map(k => I.map(q => [q[k], q[k + 1]])), dense = p => p.slice(1).flatMap((b, i) => { const a = p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });

test("the road is in one piece: every part of it starts and ends on another", () => {
  assert.equal(mile.length, 22);
  for (const r of mile) for (const q of [r.p[0], r.p.at(-1)]) assert.ok(roads.some(s => s !== r && s.p.length > 1 && [s.p[0], s.p.at(-1)].some(e => Math.hypot(e[0] - q[0], e[1] - q[1]) < 0.05)), `${q} joins nothing`);
});

test("the islands are as wide as islands are, and of a kind the page draws", () => {
  assert.equal(IPS.islands.length, 7);
  for (const I of IPS.islands) for (const [ex, ez, wx, wz, k] of I) { const w = Math.hypot(ex - wx, ez - wz); assert.ok(w > 0.5 && w < 4.5, `${w.toFixed(2)} m wide at ${ex}, ${ez}`); assert.ok([0, 18].includes(k & 19) && k < 32, `kind ${k}`); }
});

test("a car in either lane, each way, keeps off the islands", () => {
  for (const r of mile) { assert.equal(laneOf(r), 1.7, "two lanes each way"); for (const sd of [-1, 1]) {   // (the traffic keeps to the left one; the other's for overtaking, and for you)
    const lane = r.p.map((q, i) => { const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - (b[1] - a[1]) / l * sd * 1.7, q[1] + (b[0] - a[0]) / l * sd * 1.7]; });
    for (const I of IPS.islands) for (const e of edges(I)) for (const q of dense(e)) { const d = toLine(q, lane); assert.ok(d > 1.05, `an island is ${d.toFixed(2)} m from the middle of a lane at ${q.map(v => v.toFixed(1))}`); } } }
});

test("no street runs over an island, so the traffic and the GPS don't either", () => {
  const cross = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  for (const r of roads) if (r.cls <= 3) for (let i = 0; i + 1 < r.p.length; i++) for (const I of IPS.islands) for (const e of edges(I)) for (let k = 0; k + 1 < e.length; k++) assert.ok(!cross(r.p[i], r.p[i + 1], e[k], e[k + 1]), `${r.name} crosses an island at ${e[k]}`);
});

test("the page paints the whole of it, and the model none", () => {
  const [[r, line]] = IPS.bare, p = Array.from({ length: line.length / 2 }, (_, i) => [line[i * 2], line[i * 2 + 1]]);
  for (const q of mile) for (const e of dense(q.p)) if (Math.hypot(e[0] - p[0][0], e[1] - p[0][1]) > 30 && Math.hypot(e[0] - p.at(-1)[0], e[1] - p.at(-1)[1]) > 30) assert.ok(toLine(e, p) < r, `${e} is left to the model`);
  for (const [k, q] of IPS.lines) { assert.ok([0, 1, 2, 3, 4, 5, 6, 8].includes(k)); assert.ok(q.length >= 4 && q.length % 2 === 0); }
});

test("the beta has the same islands: it shares the map and the ground", () => { assert.deepEqual(taken(read("beta/app.html"), "MOO_IPS").islands, IPS.islands); });

test("there's a kerb round every corner, and the red patches stop at it", async () => {
  const { laid } = await kerbs(), near = laid.map(([P, R]) => [[P[0], P[2]], [R[0], R[2]]]).filter(([a]) => IPS.reds.some(Q => Math.hypot(Q[0][0] - a[0], Q[0][1] - a[1]) < 60));
  assert.equal(IPS.reds.length, 7);
  for (const Q of IPS.reds) for (const [i, [ax, az, bx, bz]] of Q.entries()) for (const e of [[ax, az], [bx, bz]]) {
    const d = Math.min(...near.map(l => toLine(e, l))); assert.ok(d < 0.75 && (i < 2 || d < 0.3), `cut ${i}: the kerb is ${d.toFixed(2)} m from the red's edge at ${e}`);
    for (const l of near) for (const [p, q] of [[[ax, az], [bx, bz]]]) { const s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); assert.ok(!(s(p, q, l[0]) * s(p, q, l[1]) < 0 && s(l[0], l[1], p) * s(l[0], l[1], q) < 0), `a kerb runs across the red at ${e}`); }
  }
});
