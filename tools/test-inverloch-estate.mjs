// Inverloch's industrial estate (town3d/inverloch-estate.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { at, uv, SHEDS, STORE, TREES, PALMS, POLES, TOWER, FENCES, SIGNS, cars, groundPlan, kindAt, noPeople, gone, clearings, installEstate } from "../town3d/inverloch-estate.mjs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";

const file = p => new URL("../" + p, import.meta.url), app = readFileSync(file("app.html"), "utf8"), town = JSON.parse(readFileSync(file("town3d/town.json"), "utf8"));
const lanes = town.roads.filter(r => r[0] <= 3).map(r => ({ w: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })).filter(l => l.p.some(([x, z]) => Math.hypot(x + 1060, z + 800) < 500));
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const road = (u, v) => { const [x, z] = at(u, v); let d = 1e9; for (const l of lanes) for (let i = 1; i < l.p.length; i++) d = Math.min(d, seg(x, z, l.p[i - 1], l.p[i]) - l.w); return d; };  // (metres off the nearest street's edge)
const rect = c => { const [u, v] = uv(c.x, c.z), [a, b] = uv(c.x + Math.sin(c.heading), c.z + Math.cos(c.heading)), p = a - u, q = b - v; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([f, s]) => [u + p * f * 2.3 - q * s * .95, v + q * f * 2.3 + p * s * .95]); };
const cross = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; };
const within = ([u, v], [a, b, c, d], e = 0) => u > a - e && u < b + e && v > c - e && v < d + e, sheds = Object.entries(SHEDS);

test("the grid goes there and back", () => { for (const p of [[0, 0], [118, 45], [160, 390]]) { const q = uv(...at(...p)); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < .01); } });

test("the sheds are off the streets, and none is in another's place", () => {
  assert.ok(sheds.length >= 40); for (const [k, { r: [a, b, c, d] }] of sheds) { assert.ok(b > a && d > c, k); for (const p of [[a, c], [b, c], [b, d], [a, d], [(a + b) / 2, c], [(a + b) / 2, d]]) assert.ok(road(...p) > 1, `${k} is ${road(...p).toFixed(1)} m off the street`); }
  for (const [i, [k, s]] of sheds.entries()) for (const [q, t] of sheds.slice(i + 1)) { const u = Math.min(s.r[1], t.r[1]) - Math.max(s.r[0], t.r[0]), v = Math.min(s.r[3], t.r[3]) - Math.max(s.r[2], t.r[2]); assert.ok(u < .35 || v < .35, `${k} and ${q} share ${u.toFixed(1)} by ${v.toFixed(1)} m`); }
});

test("the buildings it replaces are left out by name, never by outline, so no other roof in town changes colour", () => {
  const { origin: O, metresPerDegree: M } = town.meta, polys = clearings.map(c => c.latLon.map(([la, lo]) => [(lo - O[0]) * M[0], (O[1] - la) * M[1]])), inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  let n = 0; for (const b of town.buildings) { let x = 0, z = 0; for (let i = 0; i < b.p.length; i += 2) { x += b.p[i]; z += b.p[i + 1]; } x /= b.p.length * 5; z /= b.p.length * 5; if (gone(x, z)) n++; assert.ok(!polys.some(P => inside(P, x, z)), `the building at ${x.toFixed(1)}, ${z.toFixed(1)} is cleared by outline`); }
  assert.equal(n, 27); for (const [k, { r: [a, b, c, d] }] of sheds) { const hits = [.12, .3, .7, .88].filter(t => { const p = at(a + (b - a) * t, d - .3); return polys.some(P => inside(P, ...p)); }).length; assert.ok(hits >= 3, `${k}'s outline isn't cleared`); }
});

test("trees, palms and poles are off the streets and out of the sheds", () => { for (const [u, v] of [...TREES, ...PALMS, ...POLES, TOWER]) { assert.ok(road(u, v) > .4, `${u}, ${v}`); for (const [k, s] of sheds) assert.ok(!within([u, v], s.r, .3), `${u}, ${v} in ${k}`); } });

test("no parked car is through a fence, a shed or another car", () => {
  const R = cars.map(rect); R.forEach((P, i) => { for (const f of FENCES) for (let k = 0; k < 4; k++) assert.ok(!cross(P[k], P[(k + 1) % 4], f[1], f[2]), `car ${i} through a fence`); for (const [k, s] of [...sheds, ["Storage", { r: STORE }]]) for (const p of P) assert.ok(!within(p, s.r), `car ${i} in ${k}`);
    for (let j = i + 1; j < R.length; j++) for (let k = 0; k < 4; k++) for (let q = 0; q < 4; q++) assert.ok(!cross(P[k], P[(k + 1) % 4], R[j][q], R[j][(q + 1) % 4]), `cars ${i} and ${j}`); });
});

test("the plan paints no street, and people aren't stood in a shed", () => {
  const plan = groundPlan(); assert.equal(plan.length, 412 * 928); for (const [u, v] of [[70, 182.5], [138.5, 100], [138.5, 300]]) assert.ok(road(u, v) < 0, `${u}, ${v} isn't the street`); assert.ok([1, 2, 3, 4].every(k => plan.includes(k)));
  for (const [, { r: [a, b, c, d] }] of sheds) assert.ok(noPeople(...at((a + b) / 2, (c + d) / 2))); assert.ok(!noPeople(...at(-20, 200))); assert.ok(kindAt(plan, 60, 60) > 0);
});

test("every business you can tap there has its front on a building or beside its sign", () => {
  const own = SHOPS.filter(s => { const f = [].concat(s.f)[0]?.length ? s.f[0] : s.f, [u, v] = uv((f[0] + f[2]) / 2, (f[1] + f[3]) / 2); return u > -5 && u < 210 && v > -52 && v < 402; }); assert.ok(own.length >= 25, String(own.length));
  for (const s of own) for (const f of Array.isArray(s.f[0]) ? s.f : [s.f]) { const u = (f[0] + f[2]) / 2, v = (f[1] + f[3]) / 2; assert.ok(road(...uv(u, v)) > .5, `${s.n}'s front is on the street`); }
});

test("it builds in ten pieces, all of it finite, and light", () => {
  const pen = new Proxy({ measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }); globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  class C { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } } let parts, made = 0; const solid = { polygon: () => made++, post: () => made++, plant: () => made++ };
  const m = { groundAt: () => 10, roadSurfaceAt: (x, z) => road(...uv(x, z)) < 0 ? 10.22 : null, addParts: p => (parts = p) }, r = installEstate({ Color: C, CanvasTexture: class {}, Texture: class {}, SRGBColorSpace: "srgb", RepeatWrapping: 1000 }, {}, m, { grid: solid, small: true });
  assert.ok(r.parts <= 10 && parts.length === r.parts); assert.ok(r.triangles > 8000 && r.triangles < 24000, String(r.triangles)); assert.ok(made > 100); for (const p of parts) { assert.equal(p.positions.length % 9, 0); for (const n of p.positions) assert.ok(Number.isFinite(n)); }
  assert.ok(Object.keys(SIGNS).length > 16); assert.match(app, /inverloch-estate\.mjs\?v=\d+/);
});

test("the ground pictures' ?v= are their own", () => { for (const n of ["ground.webp", "ground-2k.webp"]) assert.ok(app.includes(`${n}?v=${createHash("sha256").update(readFileSync(file("town3d/" + n))).digest("hex").slice(0, 8)}`), n); });
