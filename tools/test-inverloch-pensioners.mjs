// Pensioners Point, from Rod's 23 photos (town3d/inverloch-pensioners.mjs), on the town's own land: node --test tools/test-inverloch-pensioners.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-pensioners.mjs?v=1";
import { ROUTE, VAN, beside as byVan } from "../town3d/inverloch-wildlife.mjs";
import { hillsidePublicCanPlace, installHillsidePublic } from "../town3d/hillside-public.mjs";
import { beside } from "../town3d/inverloch-scrub.mjs?v=1";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-pensioners.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", "), town = JSON.parse(text("town3d/town.json"));
const LEND = { lend: ["ripple", "gladeBush", "thompsonReserve", "hub", "foreshore"] }, BOTH = [false, true].map(small => ({ small, ...place(["pensioners"], { small, ...LEND }) })), least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, p: r[5].reduce((L, v, i) => (i % 2 ? L.at(-1).push(v / 10) : L.push([v / 10]), L), []) })), PATHS = roads.filter(r => r.kind > 3 && r.kind !== 4), LANES = roads.filter(r => r.kind <= 4), off = (L, x, z) => Math.min(...L.map(r => toLine(r.p, x, z) - r.half));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["pensioners"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 9500, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone, ${a} on a computer`); });

test("the path and the lane the module goes by are the town's own", () => {
  for (const [L, name] of [[S.PATH, "path"], [S.LANE, "lane"]]) assert.ok(roads.some(r => L.every(p => r.p.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < .06))), name); });

test("you can walk along the path, down both ways to the beach, round the tables and under the old cypress, and Linda has room for her net", () => {
  const WAYS = { "the path": S.PATH, "down by the board": [[-324.6, 125.8], [-313.2, 131.7], [-305, 136]], "the track by the scrub": [[-341, 149.2], [-336.6, 151], [-333.9, 153.5], [-328, 157.5]], "between the tables": [[-325.6, 126.6], [-319.4, 132.4], [-322.6, 138.6], [-319, 143]], "under the old cypress": [[-330.4, 136.6], [-329.3, 139.6], [-328.8, 143], [-324, 144.4]], "to the seat": [[-317.4, 113.6], [-311.6, 114.6], [-308.6, 114.2]], "along the lane": S.LANE };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); }
    // (from the van's back to the water and back: she holds the net out at her side)
    for (const l of [ROUTE.out.slice(1), ROUTE.back.slice(0, -1)]) { const [r, at] = least(room, l); assert.ok(r > .7, `Linda: ${r.toFixed(2)} m at ${say(at)}`); } } });

test("the tables, the seat, the trunks, the low limb, the bins, the rails and the scrub stop you", () => {
  for (const { small, room } of BOTH) { for (const q of [...S.TABLES, S.SEAT, ...S.BINS, S.BOARD.slice(0, 2), S.OLD, S.BARE, ...S.THICK, S.YOUNG, S.POLE, S.GUM, ...S.BOLLARDS]) assert.ok(room(q[0], q[1]) < .4, `${say(q.slice(0, 2))}${small ? " on a phone" : ""}`); for (const l of [S.FENCE, S.RAIL, S.GUARD, [[-331.2, 142.4], [-331, 146.6]]]) for (const p of along(l, .15)) assert.ok(room(...p) < .3, `a gap at ${say(p)}`); assert.equal(room(-346, 162), 0); assert.equal(room(-362, 178), 0); } });

test("nothing stands on a street, the lane or the path", () => {
  for (const q of [...S.TABLES, S.SEAT, ...S.BINS, S.BOARD, S.STORY, S.ACCESS, ...S.RAIL, S.DOGS, S.TRACK, S.POLE, S.WAY, S.BEND, ...S.GUARD, ...S.LOG, S.OLD, S.BARE, ...S.THICK, S.YOUNG, S.GUM, ...S.BOLLARDS, ...S.FENCE, ...S.BUSH, ...S.SLABS.flat()]) { assert.ok(off(LANES, q[0], q[1]) > .4, `${say(q.slice(0, 2))} is ${off(LANES, q[0], q[1]).toFixed(1)} m off a street`); assert.ok(off(PATHS.filter(r => r.half > 1), q[0], q[1]) > .25, `${say(q.slice(0, 2))} is on the path`); }
  // (nor what's cleared: only the brown strip to the beach is a road of any kind)
  for (const c of S.clearings) { const r = c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]); if (c.roads) for (const p of along([...r, r[0]], .4)) assert.ok(off(PATHS.filter(q => q.half > 1), ...p) > 0 && off(LANES, ...p) > 1, `it takes a piece out of the path at ${say(p)}`); } });

test("the lawn, the sand and the concrete by the kerb run in under the path, so no line of the town's green shows along it", () => {
  for (const { parts, small } of BOTH) { const T = parts.filter(p => p.onGround).flatMap(p => { const q = p.positions, L = []; for (let i = 0; i < q.length; i += 9) L.push([[q[i], q[i + 2]], [q[i + 3], q[i + 5]], [q[i + 6], q[i + 8]]]); return L; });
    for (const [side, from, to] of [[-1.05, 1, 9], [-1.6, 1, 9], [-2.2, 1, 9], [1.05, 3, 7]]) for (const p of along(beside(S.PATH, side).slice(from, to + 1), .3).slice(2, -2)) assert.ok(T.some(t => inside(t, ...p)), `nothing under the path's edge at ${say(p)}${small ? " on a phone" : ""}`);
    for (const p of along(beside(S.LANE, -1.6).slice(1, 6), .3).slice(2, -2)) assert.ok(T.some(t => inside(t, ...p)), `nothing under the lane's edge at ${say(p)}`); } });

test("the van stands in a bay, level with the lane, and the way to it from the link to send is clear", () => {
  const [a, b] = [beside(S.LANE, S.BAY[0]), beside(S.LANE, S.BAY[1])], ring = [...a, ...b.reverse()]; for (const q of [[.99, 2.5], [-.99, 2.5], [.99, -2.5], [-.99, -2.5]].map(p => byVan(...p))) { assert.ok(inside(ring, ...q), `a wheel's off the bay at ${say(q)}`); for (const { floor, land } of BOTH) { const up = floor(...q) - land(...q); assert.ok(up > .1 && up < .17, `${up.toFixed(2)} m`); } }
  const { at } = JSON.parse(text("local/inv/places.json")).places.find(p => p.slug === "pensioners-point"), way = ([x, z]) => Math.atan2(x - at[0], z - at[1]) * 57.3, van = [[1, 2.55], [-1, 2.55], [1, -2.55], [-1, -2.55]].map(p => way(byVan(...p))), t = S.WAY[2] * Math.PI / 180, sign = [-1.25, 1.25].map(o => way([S.WAY[0] - Math.cos(t) * o, S.WAY[1] - Math.sin(t) * o])), pole = way(S.POLE);
  assert.ok(Math.max(...sign) < Math.min(...van) || Math.min(...sign) > Math.max(...van), `the green sign's in front of the van: ${sign.map(v => v.toFixed(0))} and ${Math.min(...van).toFixed(0)} to ${Math.max(...van).toFixed(0)} degrees`); assert.ok(pole > Math.max(...van) + 1 || pole < Math.min(...van) - 1, "the pole's in front of it"); });

test("the seat a map has here is left out, and only when Rod's is there", () => {
  const count = () => { let n = 0; installHillsidePublic({}).registerCollision({ worldBox: () => n++ }); return n; }, at = { x: -315.6534, z: 117.3027 }, can = () => hillsidePublicCanPlace({ nearestCar: () => null }, at, null, null); assert.equal(count(), 15); assert.equal(can(), false);
  globalThis.anOwnSeat = true; try { assert.equal(count(), 14); assert.equal(can(), true); } finally { delete globalThis.anOwnSeat; } assert.match(app, /globalThis\.anOwnSeat = !!rodAsset\?\.PLACES\?\.pensioners/); assert.match(app, /TOWN_ASKED = \[[^\]]*"anOwnSeat"/); });

test("nobody made up stands in the scrub or on a table, and what's left out stays out", () => {
  for (const p of [[-345, 162], [-317.7, 120.7], S.OLD, [-330.6, 151]]) assert.ok(S.noPeople(...p), say(p)); for (const p of [[-314, 126], [-326, 158], [-310, 118]]) assert.ok(!S.noPeople(...p), say(p));
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.doesNotMatch(SRC, /ISUZU|BASS COAST|\b\d{4} \d{3} \d{3}\b/i); });

test("New to check looks at each of them from somewhere you can stand", () => {
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["Pensioners Point, from Rod's photos", S.BOARD, 16], ["The old cypress at Pensioners Point", S.OLD, 14], ["The scrub at Pensioners Point", [-350, 161], 16]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), o = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && o < .8, `${n}: ${l.toFixed(1)} m off, ${(o * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .3); for (const { room } of BOTH) assert.ok(room(x, z) > .5, `${n}: ${room(x, z).toFixed(2)} m clear`); }
  const [, x, z] = app.match(/label: "Linda, Pensioners Point", look: \[(-?[\d.]+), (-?[\d.]+)/).map(Number); for (const { room } of BOTH) assert.ok(room(x, z) > .8, `the GPS puts you ${room(x, z).toFixed(2)} m from something`); });
