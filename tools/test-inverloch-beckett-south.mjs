// A'Beckett Street's south side, from Gigi by Nature to the dentist (town3d/inverloch-beckett-south.mjs), on the town's own land: node --test tools/test-inverloch-beckett-south.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-beckett-south.mjs?v=1";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import { line } from "../town3d/inverloch-kit.mjs?v=12";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-beckett-south.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["arcade", "anglingShore"] }, BOTH = [false, true].map(small => ({ small, ...place(["beckettSouth"], { small, ...LEND }) })), on = small => small ? " on a phone" : "", least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const { A3, PIE, AGENT, BENNY, ROW, WEST } = B, L = Object.fromEntries(Object.entries({ A3, PIE, AGENT, BENNY, ROW, WEST }).map(([k, q]) => [k, line(...q)])), at = (k, u, o) => L[k].at(u, o);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["beckettSouth"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 7500, `${a} triangles`); assert.ok(b < a, `${b} on a phone, ${a} on a computer`); });

test("you can walk the footpath from Gigi by Nature to Alma Street, under every verandah, and up to every door", () => {
  const PATHS = { "the footpath": [at("A3", .6, 1.4), at("A3", 14.2, 1.4), at("PIE", 1, 1.3), at("PIE", 11.8, 1.3), at("AGENT", .5, 1.2), at("BENNY", .5, 1.4), at("BENNY", 8, 1.4), at("ROW", 1, 1.6), at("ROW", 30.6, 1.6), at("ROW", 42.8, 1.6), at("WEST", 1, 2.2), at("WEST", 25, 1.7), at("WEST", 36.6, 2.2)], "Gigi by Nature": [at("A3", 6.8, 1.4), at("A3", 6.8, -.9)], "salt&sand": [at("A3", 9.1, 1.4), at("A3", 9.1, -.9)], "the pie shop": [at("PIE", 10.1, 1.3), at("PIE", 10.1, .45)], "Benny's": [at("BENNY", 5.2, 1.4), at("BENNY", 5.2, -.6)],
    "Teepees": [at("ROW", 41.6, 1.6), at("ROW", 41.6, .45)], "Tomo": [at("WEST", 4.5, 2.2), at("WEST", 4.5, .45)], "the solicitors": [at("WEST", 9.8, 2.2), at("WEST", 9.8, .45)], "the vet": [at("WEST", 15.2, 2.2), at("WEST", 15.2, .45)], "the clinic, up its steps": [at("WEST", 18.3, 2.2), at("WEST", 18.3, -2.4), at("WEST", 22, -2.4)], "the dentist": [at("WEST", 31.4, 2.2), at("WEST", 31.4, -1.5)], "the row's shops": [at("ROW", 4, 1.6), at("ROW", 4, -.8)], "Treat Time": [at("ROW", 19.4, 1.6), at("ROW", 19.4, -.8)], "the massage shop": [at("ROW", 29.4, 1.6), at("ROW", 29.4, -.8)] };
  for (const { small, room, floor } of BOTH) for (const [n, l] of Object.entries(PATHS)) { const [r, p] = least(room, l); assert.ok(r > .34, `${n}: ${r.toFixed(2)} m at ${say(p)}${on(small)}`); }
  // (up the clinic's steps a step at a time, from the footpath, which stands 27 cm over the land)
  for (const { small, floor, land } of BOTH) { let was = null; for (const p of along(PATHS["the clinic, up its steps"], .05)) { const h = Math.max(floor(...p), land(...p) + .27); if (was != null) assert.ok(Math.abs(h - was) < .34, `a ${(h - was).toFixed(2)} m step at ${say(p)}${on(small)}`); was = h; } } });

test("the shops are solid, and nothing of them stands out in the street", () => {
  for (const { room } of BOTH) for (const [k, us, o] of [["A3", [3, 11], -4], ["PIE", [4], -.3], ["AGENT", [3], -1], ["BENNY", [2, 7], -2], ["ROW", [4, 13, 24, 36], -3], ["WEST", [3, 8, 14, 20, 29, 34], -4]]) for (const u of us) if (k !== "PIE") assert.equal(room(...at(k, u, o)), 0, `${k} at ${u}`); for (const { walls } of BOTH) for (const w of walls) for (const p of w) assert.ok(Math.max(...Object.values(L).map(q => { const u = (p[0] - q.at(0)[0]) * q.u[0] + (p[1] - q.at(0)[1]) * q.u[1], o = (p[0] - q.at(0)[0]) * q.n[0] + (p[1] - q.at(0)[1]) * q.n[1]; return u > -1.6 && u < q.L + 1 && o < 5.9 ? 1 : 0; })) === 1, `something solid out at ${say(p)}`); });

test("the town centre's own shops come out where these stand, and only there", () => {
  assert.deepEqual(B.OLD, [6, 7, 8, 18]); for (const [k, u, o] of [["A3", 5, -3], ["PIE", 5, 1], ["BENNY", 4, -5], ["ROW", 10, -10], ["ROW", 38, 1], ["WEST", 8, -6]]) { assert.ok(B.front(...at(k, u, o)), `${k} at ${u}, ${o}`); assert.ok(B.drops(...at(k, u, o), false)); assert.ok(!B.drops(...at(k, u, o), true), "what's laid flat stays"); }
  for (const p of [at("A3", 5, 6), at("ROW", 10, 5.4), [-168.4, -338], [-120, -333], [-190, -355]]) assert.ok(!B.front(...p), say(p)); assert.match(app, /globalThis\.anSouth = rodAsset\?\.PLACES\?\.beckettSouth/); assert.match(app, /!globalThis\.anSouth\) invABeckettWest/); });

test("tap a shop and it's that shop's card: each front is where its window is", () => {
  const front = { "Gigi by Nature": ["A3", 0, 8.03], "Salt & Sand Clothing": ["A3", 8.03, 14.37], "Mookah": ["ROW", 0, 5.4], "Style Mantra Inverloch": ["ROW", 5.4, 10.4], "Beachside Bargains": ["ROW", 10.4, 15.3], "Treat Time": ["ROW", 15.3, 20.5], "Dot + Lu": ["ROW", 20.5, 25.7], "Nurture Inverloch": ["ROW", 25.7, 31.05], "Teepees": ["ROW", 31.05, 43.2], "Tomo's Japanese": ["WEST", 0, 5.5], "Bass Coast Legal": ["WEST", 5.5, 10.8], "Inverloch Animal Doc": ["WEST", 10.8, 16.4], "A'Beckett Street Medical Clinic": ["WEST", 16.4, 26.1], "A'Beckett St Dental": ["WEST", 26.2, 36.5] };
  for (const [n, [k, a, b]] of Object.entries(front)) { const f = SHOPS.find(s => s.n === n).f; for (const [p, u] of [[[f[2], f[3]], a], [[f[0], f[1]], b]]) { const q = at(k, u, 0); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < .7, `${n}: ${say(p)}, not ${say(q)}`); } } });

test("the town's walkers go past the posts, the planters, the bins and the table", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), near = lines.flatMap(l => along(l, .2)).filter(([x, z]) => x < -141 && x > -266 && z < -334 && z > -357 && toLine([[-140, -337], [-186, -342], [-267, -354]], x, z) < 4); assert.ok(near.length > 300, `${near.length}`);
  for (const { small, room } of BOTH) for (const p of near) assert.ok(room(...p) > .3, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`); });

test("nobody made up stands in a doorway or a planter, and there's room for them on the footpath", () => {
  for (const p of [at("A3", 6.8, -.5), at("ROW", 4, -.5), at("ROW", 7.6, 2.7), at("WEST", 31.4, .4), at("BENNY", 5.2, -.3)]) assert.ok(B.noPeople(...p), say(p)); for (const p of [at("A3", 6, 1.6), at("ROW", 12, 1.6), at("WEST", 8, 2)]) assert.ok(!B.noPeople(...p), say(p)); });

test("the guesses are owned up to, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:/.test(SRC));
  const N = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...N.slice(0, N.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => /^(A'Beckett Street's south side, from|Paul the Pieman's, and|Treat Time, Dot|Teepees|Number 23, the clinic)/.test(q[1])); assert.equal(mine.length, 5); for (const q of mine) assert.ok(+q[2] > -285 && +q[2] < -138 && +q[3] < -335 && +q[3] > -362, q[1]); for (const q of mine) for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd be stood in something`); });
