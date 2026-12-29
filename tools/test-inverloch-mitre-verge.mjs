// Across the road from Mitre 10: the grass up to the highway, and the signs and the big gums on the far side (town3d/inverloch-mitre-verge.mjs), on the town's own land.
// Run with node --test tools/test-inverloch-mitre-verge.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as V from "../town3d/inverloch-mitre-verge.mjs?v=3";
import * as M from "../town3d/inverloch-mitre10.mjs?v=5";
import * as E from "../town3d/inverloch-estate.mjs?v=12";
import { PLACES, OUT, APART } from "../town3d/inverloch-rods-list.mjs";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = text("app.html"), say = p => p.slice(0, 2).map(v => v.toFixed(1)).join(", "), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], LEND = { lend: ["ripple", "gladeBush"] };
const BOTH = [false, true].map(small => ({ small, on: small ? " on a phone" : "", ...place(["mitreVerge"], { small, ...LEND }) })), SLAB = V.SLABS.map(r => mid(r[0], r[2]));
const THINGS = [...V.LAMPS, ...V.YOUNG, ...V.OLD, ...V.MORE, V.NAME[0], ...V.FIRE, ...V.BUS, ...SLAB, ...V.WAY, ...V.WINERY, ...V.FRONT, ...V.BEHIND];

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["mitreVerge"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 15000, `${a} triangles`); assert.ok(b < a * .7, `${b} on a phone, ${a} on a computer`); assert.ok(BOTH[0].made.parts < 12); });

test("it's a piece of its own, so none of it's drawn from the middle of town", () => { for (const n of [...Object.keys(OUT), ...Object.keys(APART)]) assert.ok(PLACES[n], n); assert.ok(APART.mitreVerge && !OUT.mitreVerge); assert.equal(PLACES.mitreVerge.LAMPS.length, V.LAMPS.length); });

test("the roads are clear of it", () => {
  // the service road and Cashin Street, by their middles and how wide they are (town.json), and the highway's two lanes (invBassHighway in app.html)
  const roads = [[[[-1114.9, -999.6], [-1103.7, -1001.8], [-880.9, -1053.4]], 3.25], [[[-1110.3, -1040], [-1114.9, -999.6], [-1124.8, -930.9]], 3.25], [[[-1163, -1054.2], [-1143, -1051.1], [-1119, -1047.4], [-1110, -1046.9], [-1081, -1046], [-1073, -1045.7], [-1044, -1046.8], [-1014, -1049.3], [-986, -1053]], 4.2], [[[-1163, -1047.8], [-1143, -1044.1], [-1119, -1041.1], [-1110, -1040], [-1081, -1037.9], [-1073, -1038], [-1044, -1038.2], [-1014, -1040.9], [-986, -1045]], 4.2]];
  for (const p of THINGS) for (const [L, half] of roads) assert.ok(toLine(L, p[0], p[1]) > half + .5, `${say(p)} is ${toLine(L, p[0], p[1]).toFixed(1)} m from the middle of a road`);
  // and the bays are clear of what's on the grass
  const bays = [[16.3, -9.75], [18.3, -17.2], [49, -28.75], [54.4, -27.6], [57.4, -25.24]].map(q => M.at(...q)); for (const p of [...V.LAMPS, ...V.YOUNG, ...V.OLD, ...V.SLABS.flat(), ...V.BUS]) assert.ok(!inside(bays, p[0], p[1]) && toLine([...bays, bays[0]], p[0], p[1]) > .8, `${say(p)} is in the bays`); });

test("from where Rod stood, things are the same way round as in his photos", () => {
  // how many degrees round from the middle of the photo each is in it. (By eye, off the picture; the light on the corner says which way the photo's looking)
  const turn = (p, q) => Math.atan2(q[0] - p[0], p[1] - q[1]) * 180 / Math.PI, check = (from, list) => { const off = turn(from, list[0][1]) - list[0][2]; for (const [n, q, a, by = 2.5] of list) { const d = turn(from, q) - off - a; assert.ok(Math.abs(d) < by, `${n} is ${d.toFixed(1)} degrees out`); } };
  check([-1098.5, -999.3], [["the light on the corner", V.LAMPS[0], -18.8], ["the light by the highway", V.LAMPS[1], 32], ["the street's name", V.NAME[0], -34.8], ["the green sign", mid(...V.WAY), -11.1], ["the light over the highway", V.LAMPS[2], -17.4], ["the first young tree", V.YOUNG[0], 10.4], ["the grey one", V.YOUNG[1], 14.2], ["the little round one", V.YOUNG[2], 28.9], ["the big trunk", V.FRONT[4 - 1], 3]]);
  check([-1098.2, -998.3], [["the light by the highway", V.LAMPS[1], -16], ["the far light", V.LAMPS[3], -1.5], ["the light old gum", V.OLD[0], 8], ["the big old gum", V.OLD[1], 21.4], ["the shelter", mid(...V.BUS), 19.1], ["the fire danger sign", mid(...V.FIRE), 16.6], ["the big trunk of the second lot", V.FRONT[8], -10.7], ["the dark young one", V.YOUNG[8], 5.5]]); });

test("the kerb's on the edge of the road, with no step in the grass behind it", () => {
  // the road's edge, 3.25 m from its middle, and the corner's asphalt (inverloch-kerbs-plan.json)
  const plan = JSON.parse(text("town3d/inverloch-kerbs-plan.json")).corners.map(([p]) => { let x = 0, z = 0; const o = []; for (let i = 0; i < p.length; i += 2) o.push([(x += p[i]) / 100, (z += p[i + 1]) / 100]); return o; }).find(o => o.some(q => Math.hypot(q[0] + 1108.78, q[1] + 1007.75) < .05)); assert.ok(plan, "the plan has the corner");
  for (const p of V.CORNER.slice(2, 12)) assert.ok(Math.min(...plan.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))) < .06, say(p)); for (const p of V.EAST) assert.ok(Math.abs(toLine([[-1103.7, -1001.8], [-880.9, -1053.4]], ...p) - 3.25) < .03, say(p));
  for (const { floor, land, on } of BOTH) for (const P of [V.CORNER.slice(0, 12), V.EAST]) for (const p of along(P, 2)) { const Q = P.length > 9 ? [-1100, -1020] : [p[0], p[1] - 9], l = Math.hypot(Q[0] - p[0], Q[1] - p[1]); let y = null; for (let d = .25; d < 2; d += .1) { const q = [p[0] + (Q[0] - p[0]) / l * d, p[1] + (Q[1] - p[1]) / l * d], h = floor(...q) - land(...q); if (y != null) assert.ok(Math.abs(h - y) < .05, `a step of ${(h - y).toFixed(2)} m at ${say(q)}${on}`); y = h; } assert.ok(y < .02, say(p)); } });

test("you can walk over the grass, along the footpath and into the shelter, and not through a trunk, the shelter's back or the bush", () => {
  for (const { room, on } of BOTH) { for (const p of along([[-1096, -1011.6], [-1099, -1014], [-1101, -1022], [-1090, -1029.6], [-1062, -1031.4], [-1048, -1031], [-1040, -1029.8]], .25)) assert.ok(room(...p) > .45, `${room(...p).toFixed(2)} m at ${say(p)}${on}`);
    for (const p of along([[-1053.4, -1017.6], [-1048, -1018.9], [-1045.5, -1020.4]], .25)) assert.ok(room(...p) > .45, `${say(p)}${on}`); for (const p of [...V.LAMPS, ...V.YOUNG, ...V.OLD, ...V.FRONT, ...V.WAY.map((q, i, L) => mid(q, mid(...L)))]) assert.ok(room(p[0], p[1]) < .9, `you'd walk through ${say(p)}${on}`); assert.ok(room(...mid(...V.BUS)) < .02);
    for (const p of along([[-1106, -1052], [-1104, -1066]], .1)) if (room(...p) < .02) return; assert.fail("the bush doesn't stop you"); } });

test("the made-up trees are out", () => { assert.ok(app.includes("if (x > -1120 && x < -1010 && z > -1069) { P.length = was[0]; C.length = was[1]; }")); for (const [u, v] of E.TREES) { const [x, z] = E.at(u, v); assert.ok(!(z < -1010 && x > -1115 && x < -995), `the estate's own tree at ${say([x, z])}`); }
  for (const c of V.clearings) assert.ok(c.latLon.length > 3); for (const p of [[-1080, -1025], [-1045, -1022], [-1100, -1070]]) assert.ok(V.noPeople(...p), say(p)); for (const p of [[-1100, -1003], [-1113, -1020], [-1090, -1043], [-1046, -990]]) assert.ok(!V.noPeople(...p), say(p)); });

test("New to check looks over the grass at them", () => { const m = app.slice(app.indexOf("const INV_NEW = [")).match(/\["Across the road from Mitre 10".*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/); assert.ok(m); const [x, z, yaw] = m.slice(1).map(Number), t = V.FRONT[3], d = Math.atan2(x - t[0], z - t[1]); assert.ok(Math.abs((yaw - d + Math.PI * 3) % (Math.PI * 2) - Math.PI) < .3); for (const { room } of BOTH) assert.ok(room(x, z) > .6); });
