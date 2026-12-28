import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RAMP_LOT, RAMP_CLEAR, ROCKS, RAMP, rampAt, bays, roundRing, insideRing, noPeople, clearings } from "../town3d/inverloch-streets.mjs";
import { WALK as JETTY } from "../town3d/inverloch-jetty.mjs";

const edge = RAMP_LOT.ring.map(([x, z]) => [x, z]);
const toEdge = (ring, [x, z]) => Math.min(...ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
  return Math.hypot(x - ax - ux * t, z - az - uz * t); }));

test("the model's lanes are cut out only inside the car park, by convex rings that cover them", () => {
  for (const r of RAMP_CLEAR) {
    let sign = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length], c = r[(i + 2) % r.length], k = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
      if (k && sign) assert.equal(k, sign, "convex: " + JSON.stringify(r)); sign ||= k; });
    for (let i = 0; i < r.length; i++) for (let t = 0; t < 1; t += .1) { const b = r[(i + 1) % r.length], p = [r[i][0] + (b[0] - r[i][0]) * t, r[i][1] + (b[1] - r[i][1]) * t];
      assert.ok(insideRing(edge, ...p) && toEdge(edge, p) > .05, "inside the asphalt: " + p); }
  }
  assert.ok(clearings.slice(0, RAMP_CLEAR.length).every(c => c.roads && c.latLon.every(([a, o]) => a < -38.63 && a > -38.64 && o > 145.73 && o < 145.74)));
  // the lanes as town.json has them (way 159254669), 1.5 m short of The Esplanade's asphalt
  const lane = [[280.7, -236.4], [298, -213.2], [305.9, -152.2], [331.2, -156.7], [324.1, -197.5], [320.7, -216.6], [315.2, -228.8], [305.3, -243.6]];
  for (let i = 0; i + 1 < lane.length; i++) for (let t = 0; t <= 1; t += .05) { const p = lane[i].map((v, k) => v + (lane[i + 1][k] - v) * t); assert.ok(RAMP_CLEAR.some(r => insideRing(r, ...p)), "cut: " + p.map(v => v.toFixed(1))); }
});

test("every bay is on the asphalt, off the gardens and off its neighbours", () => {
  const all = RAMP_LOT.rows.flatMap(r => bays(r)), gardens = RAMP_LOT.gardens.map(g => roundRing(g.ring).pts);
  for (const b of all) for (const p of b.p) {
    const q = p.map((v, k) => v + (b.mid[k] - v) * .06);
    assert.ok(insideRing(edge, ...q), "on the asphalt: " + q); for (const g of gardens) assert.ok(!insideRing(g, ...q), "off the garden: " + q);
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(!insideRing(all[i].p, ...all[j].mid) && !insideRing(all[j].p, ...all[i].mid), `bays ${i} and ${j}`);
  assert.equal(RAMP_LOT.rows.filter(r => r.long).reduce((n, r) => n + r.n, 0), 24); for (const b of all) assert.ok(b.length > 4.9 && b.length < 21, "length " + b.length);
});

test("the ramp runs on from the car park, clear of the jetty and the pier", () => {
  const edgeOf = [[332.5, -143.1], [328.6, -141.7]], [a, b] = [rampAt(RAMP.u0, RAMP.w0), rampAt(RAMP.u0, RAMP.apron)], [p, q] = edgeOf;
  const t = (a[0] - p[0]) / (q[0] - p[0]); assert.ok(t > 0 && t < 1 && Math.abs(p[1] + (q[1] - p[1]) * t - a[1]) < .1 && Math.hypot(b[0] - 343.35, b[1] + 147.11) < .1, "its top is the car park's edge");
  // (right across, from under the jetty's side to the timber pier's: its deck is where the state's aerial photo has it, 26 December 2026)
  assert.ok(RAMP.w0 > -1.42 && RAMP.w0 < 0); for (const u of [0, 4, 8, 12, 16, 20]) { const [x, z] = rampAt(u, RAMP.w1), side = JETTY.slice(4).map(w => w[0]).concat([[351.45, -118.8]]), i = side.findIndex((p, k) => k + 1 < side.length && side[k + 1][1] >= z); if (i < 0) continue; const [a, b] = [side[i], side[i + 1]], at = a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); assert.ok(at - x < .65 && at - x > -.75, `${(at - x).toFixed(2)} m between the ramp and the pier ${u} m down`); }
});

test("nobody stands in the car park or on the ramp, and the rocks keep off both", () => {
  for (const p of [[312, -225], [330, -160], rampAt(10, -6)]) assert.ok(noPeople(...p), String(p)); for (const p of [[250, -150], [360, -125], [380, -220], [0, 0]]) assert.ok(!noPeople(...p), String(p));
  for (const w of ROCKS) { assert.equal(w.toe.length, w.top.length); for (const p of [...w.toe, ...w.top]) assert.ok(!insideRing(edge, ...p), "rock on the asphalt: " + p); }
});

test("the rocks keep off the footpath along the foreshore, by a rock's width", () => {
  const town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url), "utf8")), R = town.roads.map(r => r[5]).find(r => r.includes(2714) && r.includes(-1388));
  assert.ok(R, "the footpath"); const path = []; for (let i = 0; i < R.length; i += 2) path.push([R[i] / 10, R[i + 1] / 10]);
  const near = p => Math.min(...path.slice(1).map((b, i) => { const a = path[i], u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(p[0] - a[0] - u[0] * t, p[1] - a[1] - u[1] * t); }));
  for (const w of ROCKS) for (const line of [w.toe, w.top]) for (let i = 0; i + 1 < line.length; i++) for (let t = 0; t <= 1; t += .1) { const p = line[i].map((v, k) => v + (line[i + 1][k] - v) * t); assert.ok(near(p) > 2, `rocks at ${p.map(v => v.toFixed(1))} are ${near(p).toFixed(1)} m from the middle of the path`); }
});
