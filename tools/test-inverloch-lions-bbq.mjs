// The Lions' barbecue shelter in The Glade (town3d/inverloch-lions-bbq.mjs), on the town's own land: node --test tools/test-inverloch-lions-bbq.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-lions-bbq.mjs?v=1";
import { LIONS_ROOF } from "../town3d/glade-market.mjs";
import { marketSites, siteDepth } from "../town3d/glade-market-data.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), app = text("app.html"), num = v => +v, SRC = text("town3d/inverloch-lions-bbq.mjs");
const BOTH = [false, true].map(small => ({ small, ...place(["lionsBbq"], { small }) }));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  BOTH.push({ small: false, ...place(["lionsBbq"], { land: LANDS.Medium }) });
  for (const { parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); for (const o of [{}, { reach: 1 }]) assert.deepEqual(fights(parts, o).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  BOTH.pop(); const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 3600, `${a} triangles`); assert.ok(b <= a, `${b} on a phone`); });

test("the slab clears the land all over, the grass comes up to it without a step, and you can walk through from end to end", () => {
  for (const { small, room, floor, land } of BOTH) { const on = p => floor(...p), top = on(B.spot(-3.4, 1.2)); for (let u = -4.3; u < 4.4; u += .3) for (let v = -3; v < 3; v += .3) { const p = B.spot(u, v); assert.ok(Math.abs(on(p) - top) < .001); assert.ok(top - land(...p) > .02, `${(top - land(...p)).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); }
    for (const l of [[[-9, -1.6], [9, -1.6]], [[0, -9], [0, -2]], [[-2.8, 2], [-2.8, 9]]]) { let y = null; for (const p of along(l.map(q => B.spot(...q)), .1)) { const h = on(p); if (y != null) assert.ok(Math.abs(h - y) < .09, `a step of ${(h - y).toFixed(2)} m at ${p.map(v => v.toFixed(1))}${small ? " on a phone" : ""}`); y = h; } }
    for (const p of along([[-9, -1.7], [9, -1.7]].map(q => B.spot(...q)), .1)) assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); assert.equal(room(...B.spot(.3, 0)), 0, "the barbecue stops you"); for (const [u, v] of B.POSTS) assert.equal(room(...B.spot(u, v)), 0); } });

test("the grass up to it never goes under the land, and ends on it", () => { for (const land of [LANDS.High, LANDS.Medium]) { const top = Math.max(...B.SLAB.map(p => land(...p))) + .015, { positions: P, over } = B.lawn(land, top); assert.ok(P.every(Number.isFinite) && P.length / 9 < 420, `${P.length / 9}`); for (let i = 1; i < P.length; i += 3) assert.ok(P[i] >= 0 && P[i] < 1.3, `${P[i]}`); assert.equal(over(12, 0), 0); } });

test("market day's stalls keep off its roof, and the plaque by the lawn, the path and the bush are clear of the young trees", () => {
  B.ROOF.forEach((p, i) => p.forEach((v, k) => assert.ok(Math.abs(v - LIONS_ROOF[i][k]) < .02, `glade-market.mjs has ${LIONS_ROOF[i]}, the roof's at ${p}`)));
  for (const { walls } of BOTH) for (const [id, x, z, yaw, wide] of marketSites) { const c = Math.cos(yaw), s = Math.sin(yaw), w = Math.min(3.47, wide - .36) / 2, d = siteDepth / 2, ring = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); for (const r of walls) assert.ok(!r.some(p => inside(ring, ...p)) && !ring.some(p => inside(r, ...p)), `stall ${id} and what's at ${r[0].map(v => v.toFixed(1))}`); }
  const roads = town.roads.map(r => ({ half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })); for (const [x, z] of B.YOUNG) for (const r of roads) assert.ok(toLine(r.line, x, z) > r.half + .4, `the tree at ${x}, ${z}`); });

test("there's one of it: the page's and the Glade's own are gone, and nothing here's anybody's badge, number or address", () => {
  assert.doesNotMatch(app, /invEsplanadeHeritage/); assert.deepEqual(Object.keys(JSON.parse(text("town3d/glade-soundshell-mesh.json"))), ["shell", "stone"]); assert.doesNotMatch(text("town3d/glade-soundshell.mjs"), /kit\.timber/);
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]).join(" "); assert.match(says, /LIONS/); assert.doesNotMatch(says, /\d{4}|www|\.com|@|\$/);
  const [x, z, yaw] = app.slice(app.indexOf("const INV_NEW = [")).match(/\["The Lions' barbecue shelter.*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(num), d = [-Math.sin(yaw), -Math.cos(yaw)];
  assert.ok(along([[x, z], [x + d[0] * 26, z + d[1] * 26]], .1).some(p => inside(B.SLAB, ...p)), "New to check looks at it"); for (const { room } of BOTH) assert.ok(room(x, z) > 1); });
