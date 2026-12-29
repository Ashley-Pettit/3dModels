// The floating names over Inverloch in Sky view that Rod asked for on 30 December 2026, and the main street's as Town Centre (tools/town/inverloch_place_names.py): node --test tools/test-inverloch-sky-names.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PLACES, SAME } from "../town3d/inverloch-gps.mjs";
import { CLUB, NORTH, SOUTH } from "../town3d/inverloch-tennis.mjs";
import { NEST } from "../town3d/inverloch-coast.mjs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = read("app.html"), file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0], model = read("town3d/" + file), town = JSON.parse(read("town3d/town.json")).meta;
const from = model.indexOf('[{id:"town",name:"'), list = new Function("return " + model.slice(from, model.indexOf("];function", from) + 1))(), at = p => [(p.lon - town.origin[0]) * town.metresPerDegree[0], -(p.lat - town.origin[1]) * town.metresPerDegree[1]], named = n => list.find(p => p.name === n);
const ASKED = ["Yacht Club", "Angling Club", "RSL", "Inlet Hotel", "Corner Store", "Industrial Area", "Transfer Station", "Police Station", "Flat Rocks"];

test("the model holds them all, once each, and the main street's says Town Centre", () => {
  execFileSync("python3", [fileURLToPath(new URL("town/inverloch_place_names.py", import.meta.url)), "--check"]);
  for (const n of ASKED) assert.equal(list.filter(p => p.name === n).length, 1, n); assert.equal(named("Town Centre").id, "town"); assert.ok(!named("A'Beckett Street")); assert.equal(new Set(list.map(p => p.id)).size, list.length); assert.equal(new Set(list.map(p => p.name)).size, list.length); });

test("each stands over the place Go to has by that name", () => {
  const near = (n, x, z, m = 45) => { const [X, Z] = at(named(n)); assert.ok(Math.hypot(X - x, Z - z) < m, `${n}: ${Math.round(Math.hypot(X - x, Z - z))} m off`); }, go = t => { const p = PLACES.find(q => q.text === t); return [p.x, p.z]; }, pop = t => app.match(new RegExp(`text: "${t}", sub: "[^"]*", x: (-?[\\d.]+), z: (-?[\\d.]+)`)).slice(1).map(Number);
  near("Yacht Club", ...go("The yacht club")); near("Transfer Station", ...go("Inverloch Transfer Station")); near("Police Station", ...go("The police station")); near("Flat Rocks", ...go("Flat Rocks")); near("RSL", ...pop("Inverloch RSL")); near("Angling Club", ...pop("Anderson Inlet Angling Club"));
  near("Inlet Hotel", 15, -270); near("Corner Store", 944, -315); near("Industrial Area", -1072, -792); });

test("none of them is put ahead of a name that was there before it and stands beside it", () => { const old = list.filter(p => !ASKED.includes(p.name) && p.kind !== "water");
  for (const n of ASKED) { const p = named(n), [x, z] = at(p); assert.ok(p.maxDist > 1000 && p.lift > 10 && p.view.length === 3, n); for (const q of old) { const [X, Z] = at(q); if (Math.hypot(X - x, Z - z) < 200) assert.ok(q.priority <= p.priority || n === "Yacht Club" && q.id === "bowls", `${n} is ahead of ${q.name}`); } } });

test("Go to doesn't list a place twice, and stands you where it already did", () => {
  const same = new Set([...SAME, ...PLACES.flatMap(p => p.is || [])]); for (const n of ["Yacht Club", "Angling Club", "RSL", "Corner Store", "Transfer Station", "Police Station"]) assert.ok(same.has(n.toLowerCase()), n); assert.ok(PLACES.some(p => p.text === "Flat Rocks"));
  const stand = new Function("return " + app.match(/const INV_PLACE_STAND = (\{[^}]*\});/)[1])(); for (const p of ASKED.map(named)) { if (p.id === "inlethotel") continue; const s = stand[p.id], [x, z] = at(p); assert.ok(s?.length === 3 && Math.hypot(s[0] - x, s[1] - z) < 215, p.name); } });

// Ash, 30 December 2026: "The icon for the tennis court doesn't take me to the tennis court. It's about 15m out. Try to place the labels more accurately"
const map = JSON.parse(read("town3d/town.json")), inRing = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const a = p[i] / 10, b = p[i + 1] / 10, d = p[j] / 10, e = p[j + 1] / 10; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const onRoof = (x, z) => map.buildings.some(b => b.p && inRing(x, z, b.p)), go = t => { const p = PLACES.find(q => q.text === t); assert.ok(p, t); return [p.x, p.z]; }, apart = ([a, b], [c, d]) => Math.hypot(a - c, b - d);

test("Tennis Club is over the courts, and the oval has its own name", () => { const T = at(named("Tennis Club")), off = (F, [x, z]) => { const [u, v] = F.uv(x, z); return Math.hypot(Math.max(F.u[0] - u, u - F.u[1], 0), Math.max(F.v[0] - v, v - F.v[1], 0)); };
  assert.ok(!named("Tennis Club & Oval")); for (const p of [T, go("The tennis courts")]) { assert.ok(off(SOUTH, p) < 2.5 && off(NORTH, p) < 20 && apart(p, [CLUB.x, CLUB.z]) < 10, `${p}: ${off(SOUTH, p).toFixed(1)} m off the four courts, ${off(NORTH, p).toFixed(1)} off the two`); }
  assert.ok(apart(at(named("Thompson Reserve")), go("Thompson Reserve")) < 1); assert.ok(apart(at(named("Thompson Reserve")), T) > 250); });

test("a name stands on the thing it names, and so does Go to's marker for it", () => {
  assert.ok(onRoof(...at(named("Primary School")))); assert.ok(apart(at(named("Eagles Nest")), [NEST.x, NEST.z]) < 1); const [x, z] = at(named("Inverloch Jetty")), P = map.piers[0]; let least = 1e9;
  for (let i = 3; i < P.length; i += 2) { const [a, b, c, d] = P.slice(i - 3, i + 1).map(v => v / 10), t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); least = Math.min(least, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); } assert.ok(least < 2, `${least.toFixed(1)} m off the jetty`);
  for (const t of ["The football and netball club rooms", "The scout hall", "The Lions Den", "Broadbeach health club", "Inverloch Surf Life Saving Club", "Inverloch Primary School", "Inverloch Coast Care Community", "The Uniting Church", "The BP"]) assert.ok(onRoof(...go(t)), `${t} isn't on its building`);
  for (const [n, t, m] of [["Police Station", "The police station", 1], ["Primary School", "Inverloch Primary School", 1], ["Yacht Club", "The yacht club", 1], ["Point Norman", "Point Norman", 1], ["Transfer Station", "Inverloch Transfer Station", 1], ["Flat Rocks", "Flat Rocks", 1], ["Recreation Reserve", "The footy oval", 10], ["Surf Beach & Life Saving Club", "Inverloch Surf Life Saving Club", 10]]) assert.ok(apart(at(named(n)), go(t)) < m, `${n} and Go to's ${t} are ${apart(at(named(n)), go(t)).toFixed(0)} m apart`); });
