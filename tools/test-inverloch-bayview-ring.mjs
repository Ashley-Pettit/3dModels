// The three islands on the ways into the roundabout at Williams Street and Bayview Avenue that aren't in front of the BP (town3d/inverloch-bayview-ring.mjs), the asphalt under all four and their lines:
// node --test tools/test-inverloch-bayview-ring.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, along, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-bayview-ring.mjs?v=2";
import * as BP from "../town3d/inverloch-bp-corner.mjs?v=4";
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
  const [a, b] = [false, true].map(small => place(["bayviewRing"], { small, lend }).parts.reduce((n, p) => n + p.positions.length / 9, 0)); assert.ok(a < 3000, `${a} triangles`); assert.ok(b < a * .9, `${b} on a phone, ${a} on a computer`); });

// Ash, 29 December 2026, with a picture: "You just redid this but it doesn't feel right. Either footpath or concrete middle bit is out". The islands were right and the footpaths were up to 11 m along the street from them
test("a footpath comes to the kerb on both sides of the road in line with the way through each island", () => {
  const from = app.indexOf("function invCentreFootpaths("), at = app.indexOf("Round the roundabout they're where", from); assert.ok(at > 0, "the paths round it");
  const code = app.slice(at, app.indexOf("path([[", app.indexOf("0xc9c8c0", at))), kerb = [...code.matchAll(/\[(-?[\d.]+),(-?[\d.]+),(\.[23]\d*)\]\]/g)].map(m => [+m[1], +m[2]]); assert.ok(kerb.length >= 7, `${kerb.length} ends at a kerb`);
  for (const [n, cross] of [...Object.entries(B.ISLANDS).map(([n, q]) => [n, q.cross]), ["the BP's", BP.CROSS]]) {
    // across the street is the way the two long sides of the way through run, from the middle of them
    const c = [0, 1].map(k => cross.reduce((t, p) => t + p[k] / 4, 0)), street = n === "west" || n === "east" ? [0, 1] : [1, 0], along = [street[1], street[0]];
    const ends = kerb.map(p => [(p[0] - c[0]) * street[0] + (p[1] - c[1]) * street[1], (p[0] - c[0]) * along[0] + (p[1] - c[1]) * along[1]]).filter(([d]) => Math.abs(d) < 10).filter(([, o]) => Math.abs(o) < 3.2);
    if (n !== "the BP's") for (const s of [-1, 1]) assert.ok(ends.some(([d]) => d * s > 3), `the ${n} one: no path to the kerb on one side (${ends.map(say)})`); else assert.ok(ends.some(([d]) => d > 3), "the BP's: none on its east side"); } });

// (the app's own stood on the verges as well, two of them in the middle of the new paths)
test("nothing else says give way on the verges: each island has its own sign", () => {
  const own = JSON.parse(app.match(/INV_OWN_SIGNS = (\[\[.+?\]\]);/)[1]), [cx, cz, s, w] = [-7.856, -607.931, 11.045 + 4.25 + 3.5, .9]; assert.equal(own.length, 4);
  // (where townRoundabouts would put them: which way each street comes in, and how wide it is)
  for (const [a, wide] of [[1.5163, 17.818], [-.1504, 20.274], [2.9656, 18.909], [-1.8039, 18.994]]) { const [ux, uz] = [Math.sin(a), Math.cos(a)], p = [cx + ux * s - uz * (wide / 2 + w), cz + uz * s + ux * (wide / 2 + w)]; assert.ok(own.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1), `one at ${say(p)}`); } });

// The same day, from Sky view: "Render distance issue". The concrete was 0.5 to 2 cm over the lanes beside it, and the streets are drawn nearer than they are
test("the way through each island clears the road by 3 cm or more, and is drawn nearer than the road is", () => {
  const land = LANDS.Medium, { parts } = place(["bayviewRing"], { small: true, lend }), own = parts.filter(p => p.colors && !p.onGround && p.onMesh), d = { material: {} }; const isles = own.find(p => { p.onMesh(d); return d.material.polygonOffsetFactor === -3; }); assert.ok(isles, "the islands' own piece"); assert.ok(d.material.polygonOffsetUnits <= -6);
  const P = isles.positions, tops = (x, z) => { let y = -1e9; for (let i = 0; i < P.length; i += 9) { const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.slice(i, i + 9), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-9) continue; const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001) y = Math.max(y, u * ay + v * by + (1 - u - v) * cy); } return y; };
  for (const [n, cross] of [...Object.entries(B.ISLANDS).map(([n, q]) => [n, q.cross]), ["the BP's", BP.CROSS]]) for (const u of [.05, .5, .95]) for (const v of [.2, .5, .8]) { const p = [0, 1].map(k => (cross[0][k] * (1 - u) + cross[1][k] * u) * (1 - v) + (cross[3][k] * (1 - u) + cross[2][k] * u) * v), y = tops(...p); assert.ok(y > -1e8, `a hole in the ${n} one at ${say(p)}`);
    const under = Math.max(...B.GAPS.filter(([, R]) => inside(R, ...p)).map(([h]) => h(...p)), n === "east" ? .21 : .29); assert.ok(y - land(...p) - under >= .03, `the ${n} one is ${(100 * (y - land(...p) - under)).toFixed(1)} cm over the road at ${say(p)}`); } });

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
  for (const i of [0, 3, 8]) { const [x, z] = B.PAINT[i][0][0]; assert.ok(P.lines.some(l => [[l[0], l[1]], [l[2], l[3]]].some(([a, b]) => Math.hypot(a - x, b - z) < .12)), `nothing to join on to at ${say([x, z])}`); } });

test("the model draws no islands of its own there, and the page still draws the garden in the middle", () => {
  assert.ok(list.ownSplitters(...B.MID) && !list.ownIslands(...B.MID) && !list.ownSplitters(-723.3, -1108.5)); assert.match(app, /own\.ownIslands\(x, z\) \|\| !!own\.ownSplitters\?\.\(x, z\)/);
  const v = f => new Set([...(text("town3d/inverloch-rods-list.mjs") + text("town3d/inverloch-bayview-ring.mjs")).matchAll(new RegExp(f + "\\.mjs\\?v=\\d+", "g"))].map(m => m[0])); assert.equal(v("inverloch-bp-corner").size, 1); });
