// The six brick units across Reilly Street from the scout hall in Inverloch (town3d/inverloch-reilly-units.mjs): node --test tools/test-inverloch-reilly-units.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine } from "./inverloch/places-stub.mjs";
import * as R from "../town3d/inverloch-reilly-units.mjs?v=2";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { at, box4 } from "../town3d/inverloch-home-parts.mjs?v=2";
import { fights } from "./flicker/planes.mjs";
const town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url), "utf8")), BOTH = [false, true].map(small => ({ small, ...place(["reillyUnits"], { small, lend: ["ripple", "gladeBush"] }) })), mean = P => [0, 1].map(j => P.reduce((s, p) => s + p[j], 0) / P.length);
const own = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], takes = (x, z) => R.clearings.some(c => inside(c.latLon.map(metres), x, z));
const boxes = { ...R.UNITS, ...Object.fromEntries(Object.entries(R.GARAGES).map(([n, r]) => [n + "'s garage", r])) }, streets = town.roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));

test("they build whole and light, and no two surfaces are in the same spot", () => { for (const { parts, small, made } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); assert.ok(made.triangles < (small ? 9800 : 14800), `${made.triangles} triangles`); } });
test("the five plain boxes go, and none of the finished ones round them", () => { const went = own.filter(P => R.gone(...mean(P))); assert.equal(went.length, 5); for (const P of went) assert.ok(Object.values(R.UNITS).some(r => inside(box4(...r), ...mean(P))) || Math.hypot(mean(P)[0] + 93.7, mean(P)[1] + 563.3) < .2, `one at ${mean(P)}`);
  for (const P of own) { const c = mean(P); if (!R.gone(...c)) for (const r of Object.values(boxes)) assert.ok(!inside(box4(...r), ...c) && !P.some(p => inside(box4(...r), ...p)), `the one at ${c}`); assert.ok(!takes(...c), `the clearing takes the middle of the one at ${c}`); } });
test("none stands in another or on the street, and you can walk and drive right up to the garages", () => { const L = Object.entries(boxes); for (const [n, [a, b, c, d]] of L) { for (const [m, [e, f, g, h]] of L) if (m !== n) assert.ok(a >= f - .001 || e >= b - .001 || c >= h - .001 || g >= d - .001, `${n} and ${m}`); for (const p of box4(a, b, c, d)) for (const s of streets) assert.ok(toLine(s.line, ...p) > s.half + 3, n); }
  for (const { room } of BOTH) { for (const [n, [a, b, c, d]] of L) assert.equal(room(...at((a + b) / 2, (c + d) / 2)), 0, n); for (let u = R.DRIVE[0]; u < R.DRIVE[1]; u += .5) assert.ok(room(...at(u, (R.DRIVE[2] + R.DRIVE[3]) / 2)) > 1.5, `the drive at u ${u}`); for (let v = R.COURT[2] + 1; v < R.COURT[3] - 1; v += .5) assert.ok(room(...at((R.COURT[0] + R.COURT[1]) / 2, v)) > .9, `the court at v ${v}`); } });
test("each can be claimed, and nobody made up stands in one", () => { assert.equal(R.HOMES.length, 6); for (const r of R.HOMES) { assert.ok(list.homes.includes(r)); assert.ok(R.noPeople(...mean(r))); } assert.ok(!R.noPeople(...at(-131, 52)), "the footpath's free"); });
