// Mitre 10, its garden centre and yard, and Inverloch Gas & Hire (town3d/inverloch-mitre10.mjs), on the town's own land: node --test tools/test-inverloch-mitre10.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import { line } from "../town3d/inverloch-kit.mjs?v=12";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import * as E from "../town3d/inverloch-estate.mjs";
const { place, along, inside, LANDS } = await import("./inverloch/places-stub.mjs"), text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), list = text("town3d/inverloch-rods-list.mjs"), app = text("app.html"), SRC = text("town3d/inverloch-mitre10.mjs");
const M = await import("../town3d/inverloch-mitre10.mjs?v=" + list.match(/inverloch-mitre10\.mjs\?v=(\d+)/)[1]), at = M.at, F = line(at(...M.FRONT[0]), at(...M.FRONT[1])), f = (s, o) => F.at(s, o);
const BOTH = [false, true].map(small => ({ small, ...place(["mitre"], { small }) })), phone = small => small ? " on a phone" : "", say = p => M.uv(...p).map(v => v.toFixed(1)).join(", ");

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["mitre"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(q => `${q.area} square metres at ${q.at}: ${q.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 10800, `${a} triangles`); assert.ok(b < a * .86, `${b} on a phone, ${a} on a computer`); });

const WAYS = { "from the far bays over the road to the doors": [[-1081, -1012.4], f(18.4, 9), f(18.4, 5.2)], "along the front, past the gas bottles and the garden centre, to the gate": [f(14, 1.8), f(6, 1.9), at(45, -4.5), at(55, -9.7), at(61.6, -14.4), at(66, -17.1), at(80.4, -22), at(84, -24.6)],
  "round the corner and along Cashin Street": [f(17, 6), at(18.6, 1.05), at(9.4, 7.6), at(5.4, 11.8), at(7.15, 20.4), at(7.35, 43.4), at(6.4, 47)], "round the end of the boom, through the shed, to the yard": [[-1117.4, -951.2], at(7.4, 44.6), at(11, 44.6), at(12, 46.4), at(30, 46.6), at(47, 46.8), at(52, 47)],
  "up the yard and in to the garden centre": [at(51.6, 46), at(51.6, 39), at(53.3, 29.6), at(53.3, 20), at(52.6, 16.5), at(52.7, 9)], "up the yard to the containers and the gate": [at(60, 40), at(72, 20), at(76, 0), at(82, -14)],
  "over the forecourt to the office's door": [[-1014.5, -1018], at(100.6, -22.4), at(101.4, -20.6)], "behind the coffee van to the hire yard": [at(118, -28), at(128.8, -27), at(129, -22.45), at(123.3, -22.45), at(123.3, -17), at(121.8, -11), at(116, 0), at(114.5, 8)] };
test("you can get about: to the doors, along the paths, through the shed, round the yard and the hire yard", () => {
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .1)) assert.ok(room(...p) > .4, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${phone(small)}`); });

test("the walls, the glass, the fences and what's in the yard stop you", () => {
  for (const { small, room } of BOTH) { for (const [n, p] of Object.entries({ shop: at(25, 20), "the shed past the way through": at(25, 70), shelves: at(16, 44.1), "gas bottles": f(10, .4), "the garden centre's shelves": at(42.4, 5), "a water tank": at(50.9, 21.3), "the boom": W(4, 1.58), "the packs by the gate": at(79.2, -18.7), "a pallet of bags": at(66, -4.8), "an orange container": at(88.8, -6), "Gas & Hire's workshop": at(101, -8), "its office": at(105, -21.5), "the annex": at(93, -8), "the cream cabin": at(104, 6), "the gas tank": at(119.5, -13.6), "the coffee van": at(124, -24.2), "the grey container": at(125.5, -20) })) assert.equal(room(...p), 0, `${n}${phone(small)}`);
    const shut = { "Cashin Street's wall": [at(M.SHED.u0 + .1, 12.4), at(M.SHED.u0 + .1, 43.5)], "Cashin Street's wall past the door": [at(M.SHED.u0 + .1, 50.4), at(M.SHED.u0 + .1, 93.6)], "the front": [f(.3, -.1), f(35.4, -.1)], "the glass across the way in": [f(M.PORCH.s0 + .2, M.PORCH.o - .1), f(M.PORCH.s1 - .2, M.PORCH.o - .1)], "the garden centre's fence": M.GARDEN.map(p => at(...p)), "the wire along the front": M.WIRE.map(p => at(...p)), gates: M.GATES.map(p => at(...p)), "the wire down to the annex": M.SIDE.map(p => at(...p)), "the hire yard's wire": M.YARD.map(p => at(...p)) };
    for (const [n, l] of Object.entries(shut)) for (const p of along(l, .3)) assert.ok(room(...p) < .16, `${n} at ${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`); } });
function W(s, o) { return at(M.SHED.u0 + o, M.DOOR[0] + s); }

test("nothing stands on the road at the corner of Cashin Street, and the power pole's on the grass", () => {
  for (const { small, room } of BOTH) { for (const p of [[3.6, 1.2], [0, 2], [2, 0], [0, 12]]) assert.ok(room(...at(...p)) > 1.5, `${p}: ${room(...at(...p)).toFixed(2)}${phone(small)}`); assert.ok(room(...at(5.2, 4.6)) < .05); } });

test("you stand on the porch's floor, with no step along any of those ways higher than a kerb", () => {
  for (const { small, floor, land } of BOTH) { const [x, z] = f(18.4, 5.2); assert.ok(floor(x, z) >= land(x, z)); const p = f(18, 2); assert.ok(floor(...p) > land(...p) + .04 && floor(...p) < land(...p) + .4, `${floor(...p) - land(...p)}`);
    for (const [n, l] of Object.entries(WAYS)) { let was = null; for (const q of along(l, .1)) { const y = floor(...q); if (was != null) assert.ok(Math.abs(y - was) < .2, `${n}: ${(y - was).toFixed(2)} at ${say(q)}${phone(small)}`); was = y; } } } });

test("the cars stand clear in their bays, on both sides of the road, and the road has no line down it", () => {
  const near = (u, v) => v - M.roadEdge(u), far = (u, v) => M.farEdge(u) - v, rows = M.cars.map(c => M.uv(c.x, c.z)); assert.equal(rows.filter(([u, v]) => u > 28 && u < 62 && near(u, v) > 1.8 && near(u, v) < 6).length, 3); assert.equal(rows.filter(([u, v]) => u > 16 && u < 56 && far(u, v) > 2 && far(u, v) < 6).length, 3);
  for (const { room } of BOTH) for (const c of M.cars) assert.ok(room(c.x, c.z) > 1.1, say([c.x, c.z])); for (const [i, a] of M.cars.entries()) for (const b of [...M.cars.slice(i + 1), ...E.cars]) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.6, say([a.x, a.z]));
  for (const u of [8, 20, 45, 90, 128]) assert.ok(M.noDash(...at(u, (M.roadEdge(u) + M.farEdge(u)) / 2)), `${u}`); for (const p of [at(0, 30), [-1050, -1040], [-960, -1032]]) assert.ok(!M.noDash(...p)); assert.match(app, /Object\.values\(rodAsset\?\.PLACES \|\| \{\}\)\.flatMap\(p => p\.noDash \|\| \[\]\)/); });

test("the two it replaces stay away when this is there, the estate leaves it the ground, and each is loaded as one copy", () => {
  assert.match(app, /if \([^\n]*!rodAsset\?\.PLACES\?\.mitre[^\n]*invWonthaggiWorkshop/); assert.match(app, /if \([^\n]*!rodAsset\?\.PLACES\?\.mitre[^\n]*invCapeviewFrontage/); assert.match(list, /mitre \};|mitre,|, mitre/); const plan = E.groundPlan(); for (const [u, v] of [[25, 5], [56, 5], [70, 10], [80, -20], [104, -28], [115, 0], [25, 60]]) assert.equal(E.kindAt(plan, u, v), 0, `${u}, ${v}`);
  for (const k of ["mitre", "cape", "trade", "entry", "gas", "hire", "coffee"]) assert.ok(!E.SIGNS[k], k); for (const p of [at(25, 20), at(56, 5), at(75, -10), at(104, -22), at(118, -10)]) assert.ok(M.noPeople(...p), say(p)); for (const p of [at(0, 30), at(70, -26), at(100, -45)]) assert.ok(!M.noPeople(...p), say(p));
  const v = (src, n) => [...new Set([...src.matchAll(new RegExp(n + "\\.mjs\\?v=(\\d+)", "g"))].map(q => q[1]))]; assert.deepEqual(v(text("town3d/moorooka-shops.mjs"), "inverloch-shops"), v(app, "inverloch-shops")); });

test("the shops' cards are on the real fronts, with room to stand before them", () => {
  for (const n of ["Mitre 10", "Inverloch Gas & Hire", "Coffee Love Van"]) { const s = SHOPS.find(q => q.n === n), L = Array.isArray(s.f[0]) ? s.f : [s.f]; for (const [x0, z0, x1, z1, walk = 3.4] of L) { const Q = line([x0, z0], [x1, z1]), mid = [(x0 + x1) / 2, (z0 + z1) / 2], out = d => [mid[0] - Q.n[0] * d, mid[1] - Q.n[1] * d];
    for (const { small, room } of BOTH) { assert.ok(room(...out(walk)) > .5, `${n}: ${room(...out(walk)).toFixed(2)} at ${say(out(walk))}${phone(small)}`); assert.ok(Math.min(...along([[x0, z0], [x1, z1]], .3).map(p => room(...p))) < .2, `${n} has a wall or a doorway at ${say(mid)}`); } } } });

test("New to check puts you somewhere clear, looking at the way in, the trade door and the office", () => {
  const L = app.slice(app.indexOf("const INV_NEW = [")), spot = n => L.match(new RegExp(`\\["${n.replace(/[&]/g, "\\$&")}.*?", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)).slice(1).map(Number), sees = ([x, z, yaw], ring, far) => { const d = [-Math.sin(yaw), -Math.cos(yaw)]; return along([[x, z], [x + d[0] * far, z + d[1] * far]], .2).some(p => inside(ring, ...p)); };
  const a = spot("Mitre 10, from Rod's photos"), b = spot("Through Mitre 10's trade door"), c = spot("Inverloch Gas & Hire, and the coffee van"); for (const { small, room } of BOTH) for (const q of [a, b, c]) assert.ok(room(q[0], q[1]) > 1, `${say(q)}: ${room(q[0], q[1]).toFixed(2)}${phone(small)}`);
  assert.ok(sees(a, [f(15, 4.1), f(21.3, 4.1), f(21.3, 0), f(15, 0)], 24)); assert.ok(sees(b, [at(8.5, 43.8), at(20, 43.8), at(20, 50), at(8.5, 50)], 8)); assert.ok(sees(c, M.OFFICE.map(p => at(...p)), 16)); });

test("nothing here is anybody's: no phone numbers, web addresses, prices or makers' names", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g), ...SRC.matchAll(/, "([A-Z][^"]*)", w \*/g)].map(q => q[2] ?? q[1]).join(" "); assert.match(says, /MITRE 10/); assert.match(says, /INVERLOCH GAS & HIRE/); assert.doesNotMatch(says.replaceAll("MITRE 10", ""), /\d{2}|www|\.com|@|\$/); assert.doesNotMatch(SRC, /Stihl|Dulux|Elgas|Origin|Kleenheat|Supagas|Nissan|Toyota|Subaru|Mazda|Yamaha|Matador|Whites|5674/i); });
