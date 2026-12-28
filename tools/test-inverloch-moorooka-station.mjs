// Moorooka Station, shut and being rebuilt (town3d/moorooka-station.mjs), and what the model leaves out for it (tools/moorooka/station_shut.py)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as station from "../town3d/moorooka-station.mjs";
import { KIT } from "../town3d/moorooka-strip.mjs";

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(read("town3d/moorooka/town.json")), app = read("app.html"), model = read("town3d/moorooka/moorooka-model.js"), swaps = read("tools/moorooka/station_shut.py");
const pairs = d => Array.from({ length: d.length / 2 }, (_, i) => [d[i * 2] / 10, d[i * 2 + 1] / 10]), int16 = k => { const b = Buffer.from(town[k], "base64"); return new Int16Array(b.buffer, b.byteOffset, b.length / 2); };
const off = (P, x, z) => { let best = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return best; };
const routes = town.trainRoutes.map(pairs);

// a page to draw on that draws nothing, but remembers the words
const words = [], pen = c => new Proxy({ canvas: c, measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }), fillText: t => words.push(t) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true });
globalThis.document = { createElement: () => { const c = { width: 0, height: 0 }; c.getContext = () => pen(c); return c; } };
const land = (x, z) => 12.1 + Math.max(-2.4, Math.min(0.9, (x + 1168) * 0.03)) + (z - 130) * 0.006, spot = { id: "station" }; let parts = null, drawn = 0;
const piece = station.install({}, { groundAt: land, spots: () => [spot], addParts: p => { parts = p; drawn++; return { remove() {} }; } }, { kit: KIT }), solid = []; piece.walls({ polygon: p => solid.push(p) });

test("each thing the model leaves out is still there to leave out", () => {
  const B = int16("buildings"), mids = []; for (let i = 0; i < B.length; i += 7 + B[i] * 2) { let x = 0, z = 0; for (let k = 0; k < B[i]; k++) { x += B[i + 7 + k * 2] / 10 / B[i]; z += B[i + 8 + k * 2] / 10 / B[i]; } mids.push([x, z]); }
  assert.equal(mids.filter(p => station.gone(...p)).length, 2, "the old station's two boxes"); assert.deepEqual(town.stations.filter(s => station.shut(s.p[0] / 10, s.p[1] / 10)).map(s => s.n), ["Moorooka"]);
  const ways = town.roads.filter(r => { const p = pairs(r[5]); return p.length > 1 && station.ownWay((p[0][0] + p[p.length - 1][0]) / 2, (p[0][1] + p[p.length - 1][1]) / 2); }); assert.equal(ways.length, 3); assert.ok(ways.every(r => r[0] > 3), "paths, never a street");
  const F = int16("fences"); let fences = 0; for (let i = 0; i + 3 < F.length; i += 4) if (station.ownFence((F[i] + F[i + 2]) / 20, (F[i + 1] + F[i + 3]) / 20)) fences++; assert.equal(fences, 3); assert.equal(pairs(town.busStops).filter(p => station.ownStop(...p)).length, 1, "only the stop that's shut");
});

test("only the old siding is cut, and the trains' own tracks are left alone", () => {
  const was = JSON.stringify(town.rails), now = station.rails(town.rails); assert.equal(JSON.stringify(town.rails), was); assert.equal(now.length, town.rails.length + 1); const kept = new Set(now.map(r => JSON.stringify(r))); assert.equal(town.rails.filter(r => !kept.has(JSON.stringify(r))).length, 1);
  for (const [, d] of now) { assert.ok(d.length >= 4 && d.length % 2 === 0 && d.every(Number.isInteger)); if (!was.includes(JSON.stringify(d))) for (const [x, z] of pairs(d)) assert.ok(z <= 50 || z >= 197, `${x}, ${z}`); }
  for (const p of [...station.P3E, ...station.P3W, ...station.PAD]) for (const [, d] of now) assert.ok(off(pairs(d), ...p) > 1.4, `platform 3 or the fill is on a track at ${p}`);
});

test("it's one mesh and one small picture, all of it finite", () => {
  assert.equal(parts.length, 2); const n = parts.reduce((t, p) => t + p.positions.length / 9, 0); assert.ok(n > 1500 && n < 4000, String(n)); for (const p of parts) assert.ok(p.positions.every(Number.isFinite) && p.normals.every(Number.isFinite)); const pic = parts.find(p => p.map).map; assert.ok(pic.width <= 1024 && pic.height <= 512, `${pic.width} x ${pic.height}`);
});

test("a train goes through without touching anything", () => {
  // (each train is 1.42 m either side of its track, and up to 4 m over the rails)
  for (const p of parts) for (let i = 0; i < p.positions.length; i += 3) { const [x, y, z] = p.positions.slice(i, i + 3); if (y < land(x, z) + 0.6) continue; for (const [k, R] of routes.entries()) assert.ok(off(R, x, z) > 1.55, `${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)} is ${off(R, x, z).toFixed(2)} m from track ${k}`); }
});

test("the barriers are off the lane the town's traffic uses", () => {
  const streets = town.roads.filter(r => r[0] === 0 && r[3] === 96).map(r => pairs(r[5])); // Ipswich Road's two sides: cars run 3.4 m left of the line and are 0.9 m either side of that
  for (const P of solid.slice(0, 4)) for (const p of P) { const d = Math.min(...streets.map(s => off(s, ...p))); assert.ok(d > 4.35, `${p.map(v => v.toFixed(1))} is ${d.toFixed(2)} m from the middle of the road`); }
});

test("you can't walk in off the road or round the south end", () => {
  const cross = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; }, stops = (a, b) => solid.some(P => P.some((p, i) => cross(a, b, p, P[(i + 1) % P.length])));
  for (const road of [[...station.BARRIER, ...station.FENCE.slice(1)], station.SOUTH, station.WIRE]) for (let i = 0; i + 1 < road.length; i++) { const [a, b] = [road[i], road[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (let t = 0.02; t < 1; t += 0.4 / l) { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; assert.ok(stops([p[0] + n[0] * 2, p[1] + n[1] * 2], [p[0] - n[0] * 2, p[1] - n[1] * 2]), `a gap at ${p.map(v => v.toFixed(1))}`); } }
});

test("it says it's shut, on the fence and in Go to, and stands you outside", () => {
  for (const t of ["Moorooka Station", "is closed while it\u2019s rebuilt.", "Reopens late 2027."]) assert.ok(words.includes(t), t); assert.match(spot.what, /2 March 2026/); assert.match(spot.what, /late 2027/); assert.match(app, /what: s\.what/); assert.match(app, /"moorooka-station\.mjs\?v=\d+"/);
  const { x, z } = spot.stand; for (const P of solid) for (const [i, a] of P.entries()) assert.ok(off([a, P[(i + 1) % P.length]], x, z) > 1, "too near a fence"); const kerb = town.roads.filter(r => r[0] === 0 && r[3] === 96).map(r => off(pairs(r[5]), x, z)); assert.ok(Math.min(...kerb) > 5.3, "on the road");
});

test("it's drawn again only when the ground under it has changed", () => { const n = drawn; piece.swapped(); assert.equal(drawn, n); });

test("the model's switches fit it, or are in it already", () => {
  const S = [...swaps.matchAll(/^    \((['"])(.*?)\1, (['"])(.*)\3\),$/gm)].map(m => [m[2], m[4]].map((s, i) => m[i ? 3 : 1] === "'" ? s.replaceAll("\\'", "'") : s)); assert.equal(S.length, 10);
  for (const [a, b] of S) { const n = model.split(a).length - 1; assert.ok(model.includes(b) || n === 1, `${n} of: ${a}`); } for (const k of ["anShut", "anOwnWay", "anOwnFence", "anOwnStop", "anOwnMast", "anNoStroll", "anRails"]) assert.ok(swaps.includes(k + "&&") || swaps.includes(k + "?"), k), assert.ok(app.includes(`globalThis.${k} = `), k);
});
