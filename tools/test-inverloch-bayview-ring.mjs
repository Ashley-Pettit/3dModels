// The three islands on the ways into the roundabout at Williams Street and Bayview Avenue that aren't in front of the BP (town3d/inverloch-bayview-ring.mjs), the asphalt under all four and their lines:
// node --test tools/test-inverloch-bayview-ring.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, along, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-bayview-ring.mjs?v=1";
import * as BP from "../town3d/inverloch-bp-corner.mjs?v=3";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { plan } from "./inverloch/road-lines.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), xz = r => r.map(([x, z]) => [x, z]), loop = r => [...r, r[0]];
const lend = ["reserveWayIn"], BOTH = [false, true].map(small => ({ small, ...place(["bpCorner", "bayviewRing"], { small, lend }) })), PARTS = Object.entries(B.ISLANDS).flatMap(([n, q]) => q.parts.map(p => [n, xz(p)]));
const roads = town.roads.map(r => ({ kind: r[0], flags: r[2], half: r[3] / 20, name: town.names[r[4]], line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })).filter(r => r.kind <= 4 && r.line.some(([x, z]) => Math.hypot(x - B.MID[0], z - B.MID[1]) < 60));
// (the model lays each lane into a roundabout 5 m wide at most, or 4.5 m on a back street, and opens it out to its street's width at the far end)
const onLane = (x, z, more = 0) => roads.some(r => toLine(r.line, x, z) < (r.flags === 4 ? Math.min(r.half, r.kind <= 1 ? 2.5 : 2.25) : r.half) + more), inGap = (x, z) => B.GAPS.some(([, R]) => inside(R, x, z));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["bpCorner", "bayviewRing"], { land: LANDS.Medium, lend })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = [false, true].map(small => place(["bayviewRing"], { small, lend }).made.triangles); assert.ok(a < 2400, `${a} triangles`); assert.ok(b < a * .9, `${b} on a phone, ${a} on a computer`); });

test("the cars go round the islands, and only the poles stop you", () => {
  for (const r of roads) for (const [n, part] of PARTS) for (const p of along(loop(part), .2)) assert.ok(toLine(r.line, ...p) > 1.35, `a lane's middle is ${toLine(r.line, ...p).toFixed(2)} m from the ${n} island at ${say(p)}`);
  for (const { room } of BOTH) { for (const { pole: [at], cross } of Object.values(B.ISLANDS)) { assert.ok(room(...at) < .02, "its pole"); const c = [0, 1].map(k => cross.reduce((t, p) => t + p[k] / 4, 0)); assert.ok(room(...c) > .8, `${room(...c).toFixed(2)} m in the way through at ${say(c)}`); } for (const p of [[-24, -616], [0, -626], [10, -604.4], [-7.9, -596.5]]) assert.ok(room(...p) > 1.2, say(p)); } });

test("the islands stand on the asphalt, each in two parts with the way through between them, and the pole's in one of the parts", () => {
  for (const [n, part] of PARTS) for (const p of along(loop(part), .2)) assert.ok(onLane(...p, .1) || inGap(...p), `the ${n} island is off the road at ${say(p)}`);
  for (const [n, { parts: [a, b], cross, pole: [at, d], pads }] of Object.entries(B.ISLANDS)) { assert.ok(Math.min(...along(loop(xz(a)), .1).map(p => toLine(loop(xz(b)), ...p))) > 1.2, `the way through the ${n} one`); assert.ok([a, b].some(r => inside(xz(r), ...at) && toLine(loop(xz(r)), ...at) > .3), `the ${n} pole`);
    assert.ok(Math.abs(Math.hypot(...d) - 1) < .01); assert.ok((at[0] - B.MID[0]) * d[0] + (at[1] - B.MID[1]) * d[1] > 12, `the ${n} sign faces away from the ring, to who's coming in`); for (const [x, z] of pads) assert.ok(inside(cross, x, z)); } });

test("there's asphalt under every gap between the lanes, so no grass shows round an island", () => {
  // (up each street from the ring to where its two lanes meet, across from the middle of one to the middle of the other)
  const lanes = roads.filter(r => r.flags === 4), out = lanes.filter(r => Math.hypot(r.line[0][0] - B.MID[0], r.line[0][1] - B.MID[1]) < 13), back = lanes.filter(r => Math.hypot(r.line.at(-1)[0] - B.MID[0], r.line.at(-1)[1] - B.MID[1]) < 13); assert.equal(out.length, 4); assert.equal(back.length, 4); let n = 0;
  for (const a of out) { const end = a.line.at(-1), b = back.find(r => Math.hypot(r.line[0][0] - end[0], r.line[0][1] - end[1]) < 1.5); assert.ok(b, `${a.name}'s other lane`);
    for (const p of along(a.line, .5)) { if (Math.hypot(p[0] - B.MID[0], p[1] - B.MID[1]) < 15) continue; const q = along(b.line, .5).reduce((m, v) => Math.hypot(v[0] - p[0], v[1] - p[1]) < Math.hypot(m[0] - p[0], m[1] - p[1]) ? v : m); for (let t = 0; t <= 1; t += .05) { const v = [0, 1].map(k => p[k] + (q[k] - p[k]) * t); n++; assert.ok(onLane(...v, .02) || inGap(...v), `grass at ${say(v)}`); } } } assert.ok(n > 500, `${n} spots`); });

test("the paint's on the road, clear of the kerbs, and the town's own painter leaves it to this", () => {
  const islands = [...PARTS.map(([, p]) => p), ...[BP.NORTH, BP.SOUTH].map(xz)], bars = B.BARS.map(([a, b]) => [a, b]); for (const pts of [...B.PAINT.map(([p]) => p), ...bars]) for (const p of along(pts, .2)) { assert.ok(onLane(...p, 1.2) || inGap(...p), `paint off the road at ${say(p)}`); for (const r of islands) assert.ok(!inside(r, ...p) && toLine(loop(r), ...p) > .09, `paint on a kerb at ${say(p)}`); }
  const P = plan(town.roads, town.names); for (const [x, z, u, v] of P.bars) assert.ok(Math.hypot((x + u) / 2 - B.MID[0], (z + v) / 2 - B.MID[1]) > 24, `a bar of the painter's at ${say([x, z])}`);
  // (and each of these starts where the painter's line down the middle of the street stops)
  for (const i of [0, 3, 7]) { const [x, z] = B.PAINT[i][0][0]; assert.ok(P.lines.some(l => [[l[0], l[1]], [l[2], l[3]]].some(([a, b]) => Math.hypot(a - x, b - z) < .12)), `nothing to join on to at ${say([x, z])}`); } });

test("the model draws no islands of its own there, and the page still draws the garden in the middle", () => {
  assert.ok(list.ownSplitters(...B.MID) && !list.ownIslands(...B.MID) && !list.ownSplitters(-723.3, -1108.5)); assert.match(app, /own\.ownIslands\(x, z\) \|\| !!own\.ownSplitters\?\.\(x, z\)/);
  const v = f => new Set([...(text("town3d/inverloch-rods-list.mjs") + text("town3d/inverloch-bayview-ring.mjs")).matchAll(new RegExp(f + "\\.mjs\\?v=\\d+", "g"))].map(m => m[0])); assert.equal(v("inverloch-bp-corner").size, 1); });
