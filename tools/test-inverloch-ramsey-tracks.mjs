// The foreshore along Ramsey Boulevard, from the fitness stop to Pensioners Point (town3d/inverloch-ramsey-tracks.mjs), on the town's own land: node --test tools/test-inverloch-ramsey-tracks.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-ramsey-tracks.mjs?v=1";
import { beside } from "../town3d/inverloch-scrub.mjs?v=1";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-ramsey-tracks.mjs"), town = JSON.parse(text("town3d/town.json")), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush", "pensioners", "thompsonReserve", "anglingShore", "infoShelter", "reillyVerge"] }, BOTH = [false, true].map(small => ({ small, ...place(["ramseyTracks"], { small, ...LEND }) })), on = small => small ? " on a phone" : "";
const least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]), pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]);
const roads = town.roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, line: pts(r[5]) })), street = (x, z) => Math.max(...roads.map(w => w.half - toLine(w.line, x, z))), back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]), shut = r => [...r, r[0]];
const { PATH, WAYS, BUSH, EDGE, LAWN, GRAVEL, HEDGE } = S, { n24, n23, n22, old, out } = WAYS;

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["ramseyTracks"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 24500, `${a} triangles`); assert.ok(b < a * .76, `${b} on a phone, ${a} on a computer`); });

test("you can walk the shared path from end to end, down all three tracks to the sand, along the old path and out of the gap in its rail", () => {
  const ALL = { "the shared path": PATH, "track 24": [...n24, [-172, -16]], "track 23": n23, "the old path": old, "the gap": [...old.slice(6, 9), ...out, [-200, 20]], "track 22": [...n22, [-226, 78]], "the lawn": [[-262, -9], [-262.4, -14], [-255.8, -24.6], [-255.6, -32.6], [-248.6, -35.2], [-243, -40.2], [-240.8, -44.4], [-240, -50], [-239, -53.6]], "to the car park": [[-275, 20], [-278.4, 19.4], [-281, 19.4]] };
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(ALL)) { const [r, at] = least(room, l); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(at)}${on(small)}`); }
  for (const { small, floor } of BOTH) for (const [n, l] of Object.entries(ALL)) { let was = null; for (const p of along(l, .1)) { const h = floor(...p); if (was != null) assert.ok(Math.abs(h - was) < .2, `${n}: a ${(h - was).toFixed(2)} m step at ${say(p)}${on(small)}`); was = h; } }
  // (24 and 23 meet the old path at its two ends)
  for (const w of [n24, n23]) assert.ok(Math.min(...old.map(p => toLine(w, ...p))) < 1.2); });

test("the bush stops you all along the path and down the tracks, and nothing's grown over either", () => {
  for (const { small, room } of BOTH) for (const [n, e] of Object.entries(EDGE)) for (const p of along(e, .4)) assert.ok(room(...p) < .75, `${n}: a gap at ${say(p)}, ${room(...p).toFixed(2)} m${on(small)}`);
  for (const [k, R] of Object.entries(BUSH)) for (const [n, l, w] of [["the path", PATH, 1.2], ["24", n24, .95], ["23", n23, .95], ["22", n22, .95], ["the old path", old, .72], ["the gap", out, .9]]) for (const p of along(l, .4)) assert.ok(!inside(R, ...p) && toLine(shut(R), ...p) > w + .15, `${k} is over ${n} at ${say(p)}`);
  for (const { room } of BOTH) for (const p of [...S.BLACK, ...S.TIMBER, S.NAME, S.BLUE, S.SHARED, S.FORTY, S.CYPRESS, S.DEAD, ...Object.values(LAWN)]) assert.equal(room(p[0], p[1]), 0, say(p)); });

test("the trees and the made-up path that stood here are gone, and the street isn't cut into", () => {
  const all = S.clearings.map(back), strip = S.clearings.filter(c => c.roads).map(back); for (const r of all) { const n = r.length, turns = r.map((a, i) => { const b = r[(i + 1) % n], c = r[(i + 2) % n]; return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); }); assert.equal(new Set(turns).size, 1, `the model takes no notice of a ring with a dent in it: ${r.map(say).join(" / ")}`); }
  for (const p of along([[-270.8, -11.9], [-263.4, -12.2]], .5)) assert.ok(strip.some(r => inside(r, ...p)), `the made-up path's left at ${say(p)}`);
  for (const r of strip) for (const p of along(shut(r), .5)) assert.ok(street(...p) < .06, `${street(...p).toFixed(2)} m into the road at ${say(p)}`);
  for (const R of Object.values(BUSH)) for (const [x, z] of R) assert.ok(all.some(r => inside(r, x, z) || toLine(shut(r), x, z) < 2.6), `whatever stood at ${say([x, z])} is still there`);
  for (const [x, z] of [...S.BLACK, ...S.TIMBER, S.NAME, S.BLUE, S.SHARED, S.FORTY, ...Object.values(LAWN), ...S.YOUNG]) { assert.ok(street(x, z) < -.3, `in the road at ${say([x, z])}`); assert.ok(toLine(PATH, x, z) > 1.3, `on the path at ${say([x, z])}`); } });

test("what somebody else had growing in the way is left out while this is here", async () => {
  assert.match(app, /globalThis\.anOwnScrub = !!rodAsset\?\.PLACES\?\.ramseyTracks/); assert.match(app, /"anOwnSeat", "anOwnScrub"/); assert.equal(text("town3d/hillside-public.mjs").match(/globalThis\.anOwnScrub/g).length, 4);
  const { SPOTS } = await import("../town3d/inverloch-animals.mjs?v=6").catch(() => ({})); for (const L of Object.values(SPOTS || {})) for (const q of [].concat(L)) if (Array.isArray(q) && Number.isFinite(q[0])) for (const R of Object.values(BUSH)) assert.ok(!inside(R, q[0], q[1]), `an animal's in the bush at ${say(q)}`); });

test("people park on the gravel and the grass between it, nose to the path, clear of the posts, the hedge and the road", () => {
  const lots = LOTS.filter(L => /^Ramsey Boulevard,/.test(L.name)); assert.equal(lots.length, 3); assert.equal(LOTS.indexOf(lots[0]), 40, "after what was there, so nobody else's cars change"); assert.ok(lots.every(L => L.bare && L.rows.every(r => r.plain))); let cars = 0;
  for (const L of lots) for (const { a, b, n, cars: on } of L.rows) for (const k of on) { cars++; const at = (p, t) => [0, 1].map(j => p[0][j] + (p[1][j] - p[0][j]) * t), q = [at(a, (k + .15) / n), at(a, (k + .85) / n), at(b, (k + .85) / n), at(b, (k + .15) / n)];
    for (const p of [...S.BLACK, ...S.TIMBER, ...along(HEDGE, .5)]) assert.ok(!inside(q, ...p) && toLine(shut(q), ...p) > .2, `${L.name}, ${k}: too near ${say(p)}`); for (const p of along(PATH, .5)) assert.ok(!inside(q, ...p) && toLine(shut(q), ...p) > 1.5, `${L.name}, ${k}: over the path at ${say(p)}`); for (const p of q) assert.ok(street(...p) < .1, `${L.name}, ${k}: ${street(...p).toFixed(2)} m into the road at ${say(p)}`); }
  assert.ok(cars >= 9, `${cars} cars`); });

test("the town's walkers keep to the path, go down all three tracks to the sand, and along the old path", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), near = lines.map(l => along(l, .2).filter(([x, z]) => x > -300 && x < -184 && z > -56 && z < 84 && toLine([[-300, 84], [-240, -36], [-215, -58]], x, z) < 90 && x > -322 + (84 - z) * .42)).filter(l => l.length);
  const ways = [PATH, n24, n23, n22, old, out, [[-184, -26], n24.at(-1)]], off = near.flat().filter(p => toLine(PATH, ...p) < 60 && inside([[-296, 80], [-262, -10], [-226, -52], [-186, -30], [-212, 12], [-240, 74]], ...p)); assert.ok(off.length > 200, `${off.length}`);
  for (const { small, room } of BOTH) for (const p of off) { assert.ok(Math.min(...ways.map(w => toLine(w, ...p))) < 1, `off the path at ${say(p)}`); assert.ok(room(...p) > .3, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`); }
  for (const w of [n24, n22, out]) assert.ok(lines.some(l => l.some(p => Math.hypot(p[0] - w.at(-1)[0], p[1] - w.at(-1)[1]) < 1.5)), `nobody gets to the sand at ${say(w.at(-1))}`); for (const p of along(old, 2)) assert.ok(lines.some(l => toLine(l, ...p) < .8), `nobody on the old path at ${say(p)}`); });

test("nobody made up stands in the bush, on a gum or in the hedge, and there's room for them on the path, the tracks and the lawn", () => {
  for (const R of Object.values(BUSH)) { const c = R.reduce((m, p) => [m[0] + p[0] / R.length, m[1] + p[1] / R.length], [0, 0]); if (inside(R, ...c)) assert.ok(S.noPeople(...c), say(c)); } for (const p of [...Object.values(LAWN), HEDGE[0]]) assert.ok(S.noPeople(p[0], p[1]), say(p));
  for (const l of [PATH, n24, n23, n22, old, out]) for (const p of along(l, 1)) assert.ok(!S.noPeople(...p), say(p)); assert.ok(!S.noPeople(-265, -18) && !S.noPeople(-236, -56) && !S.noPeople(-300, -20)); });

test("the wall of bush starts the same way off the path all along, and the gravel stops short of it", () => {
  const edge = beside(PATH, -1.95); for (const n of ["a1", "b1", "d1", "e1"]) for (const p of along(EDGE[n], 1)) assert.ok(toLine(edge, ...p) < .1, `${n} at ${say(p)}`); for (const R of GRAVEL) for (const p of along(shut(R), .5)) assert.ok(toLine(PATH, ...p) > 1.2 && street(...p) < .3, `${say(p)}: ${street(...p).toFixed(2)}`); });

test("the guesses are owned up to, nobody's name, number or picture is on it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:|\b04\d\d \d{3} \d{3}\b|\b\d{4} \d{4}\b/.test(SRC));
  const L = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...L.slice(0, L.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => +q[2] > -300 && +q[2] < -190 && +q[3] > -60 && +q[3] < 90); assert.ok(mine.length >= 6, `${mine.length}`); for (const q of mine) for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd be stood in something`); });
