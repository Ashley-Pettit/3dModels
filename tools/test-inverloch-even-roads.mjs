// Ramsey Boulevard, without the humps the land gave it (tools/inverloch/even_roads.py): node --test tools/test-inverloch-even-roads.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LANDS } from "./inverloch/land.mjs";

const { roads, names } = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url)));
const piece = (i, back) => { const p = roads[i][5], out = []; for (let k = 0; k < p.length; k += 2) out.push([p[k] / 10, p[k + 1] / 10]); return back ? out.reverse() : out; };
// a point every metre along it, and which way is across
const along = P => { const out = []; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L)); for (let k = 0; k < n; k++) out.push([a + (c - a) * k / n, b + (d - b) * k / n, -(d - b) / L, (c - a) / L]); } return out; };
const ROAD = along([...piece(193, true), ...piece(198, true).slice(1), ...piece(661, true).slice(1)]);

test("it's still Ramsey Boulevard, from Pensioners Point to the hotel", () => {
  for (const i of [193, 198, 661]) assert.equal(names[roads[i][4]], "Ramsey Boulevard"); assert.ok(Math.abs(ROAD.length - 508) < 6, `${ROAD.length} m`);
});

test("it goes up and down about as much as the real one, and doesn't lean, on a computer and on a phone", () => {
  // (it was up to 12 in 100, 20.6 m of climbing and falling in 508, and leant up to 27 in 100. The survey has 3 in 100 at most. The first 46 m and the last 78 are as they were)
  for (const [q, land] of Object.entries(LANDS)) { const y = ROAD.map(([x, z]) => land(x, z)); let ups = 0;
    for (let s = 46; s < 430; s++) { const slope = (y[s + 10] - y[s]) * 10, [x, z, nx, nz] = ROAD[s], lean = (land(x + nx * 4.5, z + nz * 4.5) - land(x - nx * 4.5, z - nz * 4.5)) / 9 * 100; ups += Math.abs(y[s + 1] - y[s]);
      assert.ok(Math.abs(slope) < 5.5, `${q}: ${slope.toFixed(1)} in 100 at ${x.toFixed(0)}, ${z.toFixed(0)}`); assert.ok(Math.abs(lean) < 11, `${q}: leans ${lean.toFixed(1)} in 100 at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
    assert.ok(ups < 7.5, `${q}: ${ups.toFixed(1)} m up and down`); }
});

test("the corner of St Kilda Street, where Ash saw it, is close to flat", () => {
  // (from where he stood it went up at 6 in 100, then down at 11, leaning 20)
  for (const [q, land] of Object.entries(LANDS)) { const at = ROAD.filter(([x, z]) => Math.hypot(x + 220, z + 101) < 45).map(([x, z]) => land(x, z)); assert.ok(at.length > 80); assert.ok(Math.max(...at) - Math.min(...at) < .75, `${q}: ${(Math.max(...at) - Math.min(...at)).toFixed(2)} m between its highest and lowest`); }
});

// the other way from Pensioners Point: under the bank, and into Surf Parade (Ash the same night, with two pictures: "This road in the real world is almost flat")
const WEST = along([...piece(480), ...piece(861).slice(1)]);

test("west of Pensioners Point it's as gentle, all the way under the bank and into Surf Parade", () => {
  // (it was up to 18 in 100 and leant up to 66, because the bank came down over it, with a dip 1 to 2 m deep where the one becomes the other. The survey has 3 in 100 at most. The first 60 m eases into it)
  assert.equal(names[roads[480][4]], "Ramsey Boulevard"); assert.equal(names[roads[861][4]], "Surf Parade");
  for (const [q, land] of Object.entries(LANDS)) { const y = WEST.map(([x, z]) => land(x, z)); let ups = 0;
    for (let s = 60; s < 900; s++) { const slope = (y[s + 10] - y[s]) * 10, [x, z, nx, nz] = WEST[s], lean = (land(x + nx * 4.5, z + nz * 4.5) - land(x - nx * 4.5, z - nz * 4.5)) / 9 * 100; ups += Math.abs(y[s + 1] - y[s]);
      assert.ok(Math.abs(slope) < 5, `${q}: ${slope.toFixed(1)} in 100 at ${x.toFixed(0)}, ${z.toFixed(0)}`); assert.ok(Math.abs(lean) < 6, `${q}: leans ${lean.toFixed(1)} in 100 at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
    assert.ok(ups < 17, `${q}: ${ups.toFixed(1)} m up and down`); const near = y.slice(200, 310); assert.ok(Math.max(...near) - Math.min(...near) < 1, `${q}: ${(Math.max(...near) - Math.min(...near)).toFixed(2)} m between the highest and lowest where he stood`); }
});

const HILL = along([...piece(491, true), ...piece(263, true).slice(1)]);

test("Williams Street goes evenly up the hill from the bakery to the BP, so the lines on it run straight", () => {
  // (it went up in steps, 1 in 100 and then 9, up to 42 cm off an even slope: Ash, 30 December 2026, with a picture of the bike lane's lines waving, "is this line meant to be like this?")
  for (const i of [491, 263]) assert.equal(names[roads[i][4]], "Williams Street"); assert.ok(Math.abs(HILL.length - 199) < 4, `${HILL.length} m`);
  for (const [q, land] of Object.entries(LANDS)) for (const o of [-4.35, -3.1, 0, 3.1, 4.35]) { const y = HILL.map(([x, z, nx, nz]) => land(x + nx * o, z + nz * o));
    for (let s = 12; s < 182; s++) { const slope = (y[s + 6] - y[s]) / 6 * 100, bump = Math.abs(y[s] - (y[s - 12] + y[s + 12]) / 2); assert.ok(slope > 3 && slope < 6.6, `${q}: ${slope.toFixed(1)} in 100, ${s} m up and ${o} m across`); assert.ok(bump < .09, `${q}: ${bump.toFixed(2)} m off an even slope, ${s} m up and ${o} m across`); } }
});
