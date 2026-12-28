// The corner of Williams Street in front of Inverloch's BP (town3d/inverloch-bp-corner.mjs): the island, its signs and paint, the green sign, the light and number 23, on the town's own land:
// node --test tools/test-inverloch-bp-corner.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-bp-corner.mjs?v=1";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), xz = r => r.map(([x, z]) => [x, z]), loop = r => [...r, r[0]];
const BOTH = [false, true].map(small => ({ small, ...place(["bpCorner"], { small, lend: ["reserveWayIn"] }) }));
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })).filter(r => r.kind <= 4 && r.line.some(([x, z]) => Math.hypot(x + 11, z + 592) < 60));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["bpCorner"], { land: LANDS.Medium, lend: ["reserveWayIn"] })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 1900, `${a} triangles`); assert.ok(b < a * .75, `${b} on a phone, ${a} on a computer`); });

test("the island's out of the way of the traffic on both sides, and only its pole stops you", () => {
  assert.ok(roads.length > 2, `${roads.length} roads near it`); for (const r of roads) for (const part of [S.NORTH, S.SOUTH]) for (const p of xz(part)) assert.ok(toLine(r.line, ...p) > 1.25, `a lane's middle is ${toLine(r.line, ...p).toFixed(2)} m from the island at ${say(p)}`);
  for (const { room } of BOTH) { for (const p of [[-15, -590], [-8, -589], [-13.6, -583], [-11.6, -590.8]]) assert.ok(room(...p) > 1.2, `${room(...p).toFixed(2)} m at ${say(p)}`); assert.ok(room(...S.POLE) < .02, "its pole"); assert.ok(room(...S.LIGHT) < .02, "the light's pole"); }
  // (asphalt goes under all of it, the two parts don't touch, and the pole's in the northern one)
  assert.ok(inside(xz(S.NORTH), ...S.POLE) && toLine(loop(xz(S.NORTH)), ...S.POLE) > .4); assert.ok(Math.min(...S.SOUTH.map(p => p[1])) - Math.max(...S.NORTH.map(p => p[1])) > 1.2, "the way through"); });

test("what takes the old island out keeps to the piece of asphalt that's laid there instead", () => {
  const cut = S.clearings.filter(c => c.roads); assert.ok(cut.length >= 1); for (const c of cut) for (const [lat, lon] of c.latLon) { const p = [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]; assert.ok(inside(S.GAP, ...p) && toLine(loop(S.GAP), ...p) > .04, `there'd be a hole in the road at ${say(p)}`); } });

test("the poles and signs on the BP's side are well clear of anything driving past", () => {
  for (const p of [...S.SIGN, S.LIGHT, S.GUIDE]) for (const r of roads) assert.ok(toLine(r.line, ...p) > 3, `${say(p)} is ${toLine(r.line, ...p).toFixed(2)} m from the middle of a lane`); });

test("its white lines go round the island, not over it (tools/inverloch/road-lines.mjs puts them in with the town's paint)", () => {
  const mine = S.strokes(); assert.ok(mine.length > 12, `${mine.length}`); assert.match(text("tools/inverloch/road-lines.mjs"), /bpCorner/);
  for (const [a, b, c, d] of mine) for (const part of [S.NORTH, S.SOUTH]) for (const t of [.1, .5, .9]) assert.ok(!inside(xz(part), a + (c - a) * t, b + (d - b) * t), `a line runs over the island at ${say([a, b])}`); });

test("number 23 stands where the shop was, clear of the street, the BP's fence and the house behind", () => {
  const own = town.b || town.buildings, near = (own || []).length; assert.ok(near > 100, "the town's houses"); assert.ok(S.gone(-46, -573.02)); assert.ok(!S.gone(-46, -585) && !S.gone(-60, -573));
  for (const R of [S.HOUSE, S.BACK, S.PORT]) for (const p of R) for (const r of roads) assert.ok(toLine(r.line, ...p) > r.half + 4, say(p));
  for (const { room } of BOTH) { assert.ok(room(-46, -573) < .01, "you can't walk into it"); assert.ok(room(-31, -570) > 1, "the grass in front's clear"); } });

test("the app leaves its own give way sign off the verge there: this one's on the island", () => {
  const m = app.match(/INV_OWN_SIGNS = \[\[(-?[\d.]+), (-?[\d.]+)\]\]/); assert.ok(m, "the list"); const p = [+m[1], +m[2]]; assert.ok(Math.hypot(p[0] - S.POLE[0], p[1] - S.POLE[1]) < 14, say(p)); assert.match(app, /townRoundabouts\(T, m, invRings\(m\)[^;]*, INV_OWN_SIGNS\)/); });
