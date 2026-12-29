// The stairs down to the beach at Shack Bay (town3d/inverloch-shack-bay.mjs), walked on the ground that's really there: node --test tools/test-inverloch-shack-bay.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside } from "./inverloch/places-stub.mjs";
import { WEST } from "./inverloch/land.mjs";
import { RISE, stairs } from "../town3d/inverloch-beach-stairs.mjs?v=2";
import * as S from "../town3d/inverloch-shack-bay.mjs?v=2";
import * as coast from "../town3d/inverloch-coast.mjs";
import { PLACES as GPS } from "../town3d/inverloch-gps.mjs";
import { fights } from "./flicker/planes.mjs";
const WAYS = Object.entries(WEST).map(([name, land]) => ({ name, land, way: stairs(land, S.LINE, S.FLAT), ...place(["shackBay"], { small: name === "Medium", land }) })), say = p => p.map(v => v.toFixed(1)).join(", "), text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const LANE = [-6332.5, 3922.6], SAND = [-6264, 3916];

test("you walk from the end of the lane to the sand and back, your feet on every step: no gap, no ground through the boards, nothing in your way", () => { for (const { name, way: s, T, room, floor, land } of WAYS) for (const o of [0, -.4, .4]) { const mid = Array.from({ length: Math.ceil(s.far / .02) + 1 }, (_, i) => s.at(Math.min(s.far, i * .02), o)), mouth = mid[0].map((v, i) => v - (S.LINE[1][i] - S.LINE[0][i]) / 5), all = [...along([LANE, mouth, mid[0]], .02), ...mid, ...along([mid.at(-1), SAND], .02)]; let was = null;
  for (const p of all) { const y = floor(...p), on = s.along(...p); assert.ok(room(...p) > .55, `${name}: ${room(...p).toFixed(2)} m at ${say(p)}`); if (was != null) assert.ok(Math.abs(y - was) < (on && on[0] > .1 && on[0] < s.far - .1 ? RISE * .5 : .45), `${name}: ${(y - was).toFixed(2)} m in 2 cm at ${say(p)}`); was = y; if (on) { assert.ok(T.deckAt(...p) != null, `${name}: nothing to stand on at ${say(p)}`); assert.ok(s.level(on[0]) > land(...p) + .02, `${name}: the ground's through it at ${say(p)}`); } } } });
test("the steps are steps, and only ever down; the rails stop you the whole way down both sides, and at neither end", () => { for (const { name, way: s, room } of WAYS) { s.steps.forEach((q, i) => { const n = s.steps[i + 1]; assert.ok(q.b - q.a > .18, `${name}: ${(q.b - q.a).toFixed(2)} m long`); if (n) assert.ok(Math.abs(q.y - n.y - RISE) < 1e-9); });
  for (let d = .05; d < s.far; d += .1) for (const e of [-1, 1]) { const p = s.at(d, e * 1.07); assert.ok(room(...p) < .2, `${name}: a gap in the rail ${d.toFixed(1)} m down, at ${say(p)}`); } for (const d of [0, s.far]) for (const o of [-.4, 0, .4]) assert.ok(room(...s.at(d, o)) > .55, `${name}: ${d}`); } });
test("the gravel goes from the lane to the first step without lying on the lane, no two surfaces share a spot, and it's light", () => { const { roads } = JSON.parse(text("town3d/wider/town.json")), P = roads[2][5], end = [P.at(-2) / 10, P.at(-1) / 10], back = [P.at(-4) / 10, P.at(-3) / 10], l = Math.hypot(end[0] - back[0], end[1] - back[1]), n = [-(end[1] - back[1]) / l, (end[0] - back[0]) / l], half = roads[2][3] / 20;
  for (const p of S.GRAVEL) assert.ok(Math.abs((p[0] - end[0]) * n[0] + (p[1] - end[1]) * n[1]) > half - .01, `${say(p)} is on the lane`); assert.ok(inside(S.GRAVEL, -6325, 3924));
  for (const { name, parts, made } of WAYS) { assert.deepEqual(fights(parts).map(f => `${name}: ${f.area} at ${f.at}: ${f.of}`), []); assert.ok(made.triangles < 5000, `${made.triangles}`); } });
test("the loose boards that were there are gone, and Go to and New to check take you to them", () => { assert.equal(coast.STAIRS, undefined); const [title, what, x, z, yaw] = JSON.parse(text("new-to-check/shack-bay-stairs.json")).inv; assert.match(title, /Shack Bay/); assert.ok(what.length > 40); assert.ok(Math.abs(yaw - Math.atan2(x - S.LINE[1][0], z - S.LINE[1][1])) < .25); for (const { room } of WAYS) assert.ok(room(x, z) > .8); assert.ok(GPS.length); });
