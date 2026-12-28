// The lawn at The Glade and the trees round it (town3d/inverloch-glade-lawn.mjs), on the town's own land. Run with node --test tools/test-inverloch-glade-lawn.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as L from "../town3d/inverloch-glade-lawn.mjs?v=1";
import { createGladeMarket } from "../town3d/glade-market.mjs";
import { gladeWalkingRoute } from "../town3d/glade-walking.mjs";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), lend = ["ripple", "gladeBush"], say = p => p.map(v => v.toFixed(1)).join(", "), BOTH = [false, true].map(small => ({ small, ...place(["gladeLawn"], { small, lend }) }));
const paths = JSON.parse(text("town3d/town.json")).roads.map(r => ({ wide: r[3] / 10, pts: r[5].reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v / 10) : a.push([v / 10]), a), []) })), off = p => Math.min(...paths.map(r => toLine(r.pts, ...p) - r.wide / 2));
const TREES = { trunk: [...L.TRUNK, .6], leaning: [...L.LEANING, .8], slope: [...L.SLOPE, .25], white: [...L.WHITE, .9], ...Object.fromEntries(Object.entries(L.TOP).map(([k, p]) => [k, [...p, k === "tall" || k === "old" || k === "wide" ? .75 : .3]])), ...Object.fromEntries(L.GROVE.map(([x, z], i) => ["grove " + i, [x, z, .4]])), ...Object.fromEntries(L.OAKS.map(([x, z], i) => ["oak " + i, [x, z, .3]])) };

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["gladeLawn"], { land: LANDS.Medium, lend })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 16500, `${a} triangles`); assert.ok(b < a * .8, `${b} on a phone, ${a} on a computer`); });

test("every tree stands clear of the paths, stops you, and is by itself", () => {
  for (const [k, [x, z, r]] of Object.entries(TREES)) { assert.ok(off([x, z]) > r, `${k} is ${off([x, z]).toFixed(2)} m off a path, and ${r} m thick`); for (const { room, small } of BOTH) assert.ok(room(x, z) < .05, `you can walk through ${k}${small ? " on a phone" : ""}`); }
  const all = Object.entries(TREES); for (const [i, [k, a]] of all.entries()) for (const [q, b] of all.slice(i + 1)) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 2, `${k} and ${q}`); });

test("the tables are on their pads, each pad runs in under the path, and you can get round them", () => {
  L.TABLES.forEach(([x, z, t], i) => { const u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]]; for (const [a, b] of [[-1.2, -1.05], [1.2, -1.05], [1.2, 1.05], [-1.2, 1.05]]) assert.ok(inside(L.PADS[i], x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b), `table ${i}`); const d = L.PADS[i].map(off); assert.ok(Math.min(...d) < 0 && Math.min(...d) > -.6, say(d)); assert.ok(off([x, z]) > 1.2);
    for (const { room } of BOTH) { assert.ok(room(x, z) < .05); assert.ok(room(x + u[0] * 1.75, z + u[1] * 1.75) > .36); } }); });

test("all 65 of the Lions' stalls still go up on market day, none of them in a tree or on a table", () => {
  for (const { room } of BOTH) { const { stalls } = createGladeMarket({}, { depth: (x, z, yaw, deep, wide) => { const c = Math.cos(yaw), s = Math.sin(yaw); for (let a = -1; a <= 1; a += .2) for (let b = -1; b <= 1; b += .2) { const u = a * wide, v = b * deep; if (room(x + u * c + v * s, z - u * s + v * c) < .01) return 1; } return 0; }, worldBox: () => ({}) }, gladeWalkingRoute);
    assert.deepEqual(stalls.filter(s => !s.occupied).map(s => s.id), []); assert.equal(stalls.length, 65); } });

test("where a golden plane can turn up is open lawn, and the market leaves it alone", () => {
  const app = text("app.html"), roam = JSON.parse(app.match(/roam: (\[\[-260, -1425\].*?\]\])/)[1]), at = roam.find(p => p[0] > -80 && p[0] < 40 && p[1] < -190 && p[1] > -240); assert.ok(at, "one's on this lawn"); assert.ok(text("town3d/glade-market.mjs").includes(`{ at: [${at.join(", ")}], radius: 6 }`));
  assert.ok(off(at) > 5); for (const { room } of BOTH) assert.ok(room(...at) > 6, `${room(...at).toFixed(1)} m`); });

test("each made-up tree it takes out is in a clearing of its own", () => {
  const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]; assert.equal(L.clearings.length, L.MADE_UP.length); L.clearings.forEach((c, i) => assert.ok(inside(c.latLon.map(metres), ...L.MADE_UP[i]))); });
