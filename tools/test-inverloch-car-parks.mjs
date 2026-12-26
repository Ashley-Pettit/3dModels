import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { RAMP_LOT, RAMP_CLEAR, bays, roundRing, insideRing, noPeople, clearings } from "../town3d/inverloch-streets.mjs";

const plain = l => l.ring.map(([x, z]) => [x, z]);
const toEdge = (ring, [x, z]) => Math.min(...ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
  return Math.hypot(x - ax - ux * t, z - az - uz * t); }));
const { roads } = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url), "utf8"));
const streets = roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, p: r[5].map(v => v / 10) }));
const inStreet = (x, z) => streets.some(s => { for (let k = 0; k + 3 < s.p.length; k += 2) { const [ax, az, bx, bz] = s.p.slice(k, k + 4), ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(x - ax - ux * t, z - az - uz * t) < s.half - .3) return true; } return false; });

test("every bay in every car park is on its asphalt, off the gardens, off the streets and off its neighbours", () => {
  let n = 0; for (const l of LOTS) {
    const edge = plain(l), all = l.rows.flatMap(r => bays(r)), gardens = (l.gardens || []).map(g => roundRing(g.ring).pts); n += all.length;
    for (const b of all) for (const p of b.p) { const q = p.map((v, k) => v + (b.mid[k] - v) * .08);
      assert.ok(insideRing(edge, ...q), `${l.name}: on it at ${q.map(v => v.toFixed(1))}`); assert.ok(!gardens.some(g => insideRing(g, ...q)), `${l.name}: off the gardens`); assert.ok(!inStreet(...q), `${l.name}: off the street at ${q.map(v => v.toFixed(1))}`); }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(!insideRing(all[i].p, ...all[j].mid) && !insideRing(all[j].p, ...all[i].mid), `${l.name}: bays ${i} and ${j}`);
    for (const b of all) assert.ok(b.length > 4.5 && b.length < 6.5, `${l.name}: a bay ${b.length.toFixed(1)} m long`);
  }
  assert.equal(LOTS.length, 35); assert.ok(n > 380);
});

test("what the model has there is cut out only inside each car park, by convex rings", () => {
  for (const l of LOTS) { const edge = plain(l); assert.ok(l.clear.length, l.name);
    for (const r of l.clear) { let sign = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length], c = r[(i + 2) % r.length], k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(k) < .02) return; if (sign) assert.equal(Math.sign(k), sign, l.name + ": convex"); sign ||= Math.sign(k); });
      for (const p of r) assert.ok(insideRing(edge, ...p) && toEdge(edge, p) > .2, `${l.name}: a cut-out ends at ${p}`); } }
  assert.equal(clearings.length, RAMP_CLEAR.length + LOTS.reduce((n, l) => n + l.clear.length + (l.gone?.length || 0), 0));
});

test("each has a way in, and no kerb across it", () => {
  for (const l of LOTS) if (l.tone !== "gravel") assert.ok(roundRing(l.ring).open.some(Boolean), l.name + " has a way in");
  // (gravel ones have no kerb at all)
  for (const l of [...LOTS, RAMP_LOT]) { const { pts, open } = roundRing(l.ring); assert.equal(pts.length, open.length); if (l.tone !== "gravel") pts.forEach((p, i) => { if (open[i]) return; const q = pts[(i + 1) % pts.length]; assert.ok(!inStreet((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), `${l.name}: a kerb across a street at ${p.map(v => v.toFixed(1))}`); }); }
});

test("nobody stands in a car park", () => { for (const l of LOTS) for (const b of l.rows.flatMap(r => bays(r))) assert.ok(noPeople(...b.mid), l.name); });

test("the surf beach's, off Street View, the aerial photo and Rod's photos: 37 bays, the accessible ones kept free, and nothing standing in a bay or on the way through", () => {
  const l = LOTS.find(l => l.name === "Surf beach"), all = l.rows.flatMap(r => bays(r)); assert.equal(all.length, 37); assert.equal(l.accessible.length, 2);
  for (const [ax, az] of l.accessible) { const own = all.filter(b => insideRing(b.p, ax, az)); assert.equal(own.length, 1); assert.ok(!own[0].full); }
  for (const [x, z] of [...l.posts, ...l.trees, ...l.things.map(t => t.slice(1))]) assert.ok(!all.some(b => insideRing(b.p, x, z)), `${x}, ${z}`);
  for (const [x, z] of [...l.posts, ...l.trees]) if (x < -2400) assert.ok(!insideRing(plain(l), x, z), `${x}, ${z} is on the asphalt`);
  const { open } = roundRing(l.ring); assert.ok(open.includes(true) && open.includes(2) && open.includes(false));
});

test("the Glade's, from Ash's satellite picture: 38 bays off the road's bays, clear of the foreshore path, the lawn's path and the power pole", () => {
  const all = LOTS.filter(l => l.name.startsWith("The Glade")); assert.equal(all.length, 3);
  assert.deepEqual(all.map(l => l.rows.flatMap(r => bays(r)).length), [38, 3, 4]);
  const paths = roads.filter(r => r[0] >= 6).map(r => ({ half: r[3] / 20, p: r[5].map(v => v / 10) })), POLE = [-202.1, -118.4];
  for (const l of all) { const { pts } = roundRing(l.ring); assert.ok(!insideRing(pts, ...POLE) && toEdge(pts, POLE) > .8, l.name + ": the pole");
    // (its sandy shoulder is 75 cm)
    for (const s of paths) for (let k = 0; k + 3 < s.p.length; k += 2) { const [ax, az, bx, bz] = s.p.slice(k, k + 4), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az))); for (let i = 0; i <= n; i++) { const q = [ax + (bx - ax) * i / n, az + (bz - az) * i / n];
      if (Math.hypot(q[0] + 170, q[1] + 105) < 90) assert.ok(!insideRing(pts, ...q) && toEdge(pts, q) - s.half > .75, `${l.name}: a path at ${q.map(v => v.toFixed(1))}`); } }
    for (const [x, z] of l.trees || []) assert.ok(!insideRing(pts, x, z) && toEdge(pts, [x, z]) > .9, `${l.name}: a tree at ${x}, ${z}`); }
  // one path across the lawn, from the wooden stairs to the side of the Soundshell
  const lawn = roads.filter(r => r[0] === 7 && r[5].some((v, i) => i % 2 === 0 && v > -300 && v < 100 && r[5][i + 1] > -1900 && r[5][i + 1] < -1700)); assert.equal(lawn.length, 1); assert.equal(lawn[0][3], 28);
});
