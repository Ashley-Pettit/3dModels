// The six homes on the south side of A'Beckett Street in Inverloch (town3d/inverloch-abeckett-homes.mjs): node --test tools/test-inverloch-abeckett-homes.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine } from "./inverloch/places-stub.mjs";
import * as H from "../town3d/inverloch-abeckett-homes.mjs?v=3";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { SALT, at as top } from "../town3d/inverloch-abeckett-top.mjs";
import { at, from, box4 } from "../town3d/inverloch-home-parts.mjs?v=3";
import { fights } from "./flicker/planes.mjs";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), town = JSON.parse(read("town3d/town.json")), lend = ["ripple", "gladeBush"], BOTH = [false, true].map(small => ({ small, ...place(["abeckettHomes"], { small, lend }) }));
const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], takes = (x, z) => H.clearings.some(c => inside(c.latLon.map(metres), x, z)), raw = Buffer.from(town.houses, "base64"), houses = Array.from({ length: raw.length / 20 }, (_, i) => [raw.readInt16LE(i * 20) / 4, raw.readInt16LE(i * 20 + 2) / 4]);
const ways = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, name: town.names[r[4]], line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), mids = Object.fromEntries(Object.entries(H.WALLS).map(([n, [a, b, c, d]]) => [n, at((a + b) / 2, (c + d) / 2)]));

test("they build whole and light, and no two surfaces are in the same spot", () => {
  for (const { parts, small, made } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); assert.ok(made.triangles < (small ? 21500 : 32500), `${made.triangles} triangles`); }
});
test("the plain boxes that stood there go, and nothing else does", () => {
  const went = houses.filter(h => takes(...h)); assert.equal(went.length, 12, JSON.stringify(went)); for (const [x, z] of [[-298, -342.75], [-312, -346.25], [-329.75, -349.25], [-346.5, -353], [-364.25, -353], [-383, -353.75]]) assert.ok(went.some(h => h[0] === x && h[1] === z), `${x}, ${z}`);
  for (const b of town.buildings) { const P = Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10]), c = [0, 1].map(j => P.reduce((s, p) => s + p[j], 0) / P.length); assert.ok(!takes(...c), `a mapped building at ${c}`); }
  for (const [u, v] of [[SALT.main[0], SALT.main[2]], [SALT.main[1], SALT.main[3]], [SALT.cabin[1], SALT.cabin[3]]]) assert.ok(!takes(...top(u, v)), "Saltwater House, next door");
});
test("each stands on its own lot: off both streets, clear of the next one, and behind its fence", () => {
  const streets = ways.filter(w => w.kind <= 3), L = Object.entries(H.WALLS); for (const [n, [a, b, c, d]] of L) { assert.ok(d < H.FENCE - 4, n); for (const p of box4(a, b, c, d)) for (const w of streets) assert.ok(toLine(w.line, ...p) > w.half + 1.5, `${n} is ${(toLine(w.line, ...p) - w.half).toFixed(1)} m off ${w.name}`); for (const [m, [e, f, g, h]] of L) if (m !== n) assert.ok(a >= f || e >= b || c >= h || g >= d, `${n} runs into ${m}`); }
  for (const [n, [a, b]] of Object.entries(H.DRIVES)) assert.ok(b - a > 2.8 && b - a < 7, n);
});
test("their walls stop you, and their drives and fences don't", () => {
  for (const { room } of BOTH) { for (const [n, m] of Object.entries(mids)) assert.equal(room(...m), 0, n); for (const [n, [a, b]] of Object.entries(H.DRIVES)) for (let v = H.FENCE + .5; v > -192.8; v -= .5) assert.ok(room(...at((a + b) / 2, v)) > .8, `${n}'s drive at v ${v}`); for (const u of [-289, -304, -350, -372]) assert.ok(room(...at(u, H.FENCE)) > .9, `the fence at u ${u}`); }
});
test("you can press on each of the six to claim it, and nobody made up stands in them", () => { assert.equal(H.HOMES.length, 6); for (const r of H.HOMES) assert.ok(list.homes.includes(r)); for (const m of Object.values(mids)) assert.ok(H.noPeople(...m)); assert.ok(!H.noPeople(...at(-300, -184)), "the footpath's free"); assert.ok(from(...at(3, 4)).every((v, i) => Math.abs(v - [3, 4][i]) < .01)); });
