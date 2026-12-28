// Inverloch's Post Office corner (town3d/inverloch-post-office.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, uv, PO, LA, SHED, BIKES, GARAGE, LINK, PLANTER, HEDGE, POSTS, FENCES, SIGNPOST, DRUM, DIGGER, TABLE, APRON, FLOOR, VERANDAH, ART, apron, noPeople, installPostOffice } from "../town3d/inverloch-post-office.mjs";
import * as estate from "../town3d/inverloch-estate.mjs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url), "utf8"));
const lanes = town.roads.filter(r => r[0] <= 3).map(r => ({ w: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })).filter(l => l.p.some(([x, z]) => Math.hypot(x + 1140, z + 620) < 400));
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const road = (u, v) => { const [x, z] = at(u, v); let d = 1e9; for (const l of lanes) for (let i = 1; i < l.p.length; i++) d = Math.min(d, seg(x, z, l.p[i - 1], l.p[i]) - l.w); return d; };  // (metres off the nearest street's edge)
const within = ([u, v], [a, b, c, d], e = 0) => u > a - e && u < b + e && v > c - e && v < d + e, cross = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; };
// the land there, near enough: it falls 0.9 m from the north-east corner of the Post Office to the south-west
const land = (u, v) => 25.05 + (u - 11) * .05 + (386 - v) * .022;

test("it's on the estate's own grid, and the estate leaves these three to it", () => {
  for (const p of [[11, 386.1], [29.5, 382.4]]) assert.ok(Math.hypot(...at(...p).map((q, i) => q - estate.at(...p)[i])) < 1e-9); for (const [k, r] of [["post", PO], ["laAuto", LA], ["bikes54", BIKES]]) { assert.ok(estate.SHEDS[k].own, k); assert.deepEqual(estate.SHEDS[k].r, r); }
  assert.deepEqual(Object.keys(estate.SHEDS).filter(k => estate.SHEDS[k].own).sort(), ["bikes54", "gymFront", "laAuto", "lots25", "post", "self15", "yamaha"]);  // (the other four are inverloch-bear-street.mjs's)
  assert.ok(!("post" in estate.SIGNS) && !("la" in estate.SIGNS));
});

test("it's all off the streets, and nothing stands in anything else", () => {
  for (const [n, r] of Object.entries({ PO, LA, BIKES, GARAGE, LINK, PLANTER, HEDGE })) for (const p of [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]]) assert.ok(road(...p) > .8, `${n} is ${road(...p).toFixed(1)} m off the street`);
  for (const p of [SIGNPOST, DRUM, DIGGER, TABLE, ...FENCES.flatMap(f => f.p)]) assert.ok(road(...p) > .8, String(p)); const B = { PO, LA, BIKES, GARAGE, LINK, PLANTER }, K = Object.keys(B);
  for (const [i, a] of K.entries()) for (const b of K.slice(i + 1)) { const u = Math.min(B[a][1], B[b][1]) - Math.max(B[a][0], B[b][0]), v = Math.min(B[a][3], B[b][3]) - Math.max(B[a][2], B[b][2]); assert.ok(u <= .001 || v <= .001, `${a} and ${b}`); }
  for (const s of POSTS) assert.ok(s > 0 && s < PO[3] - PO[2]); for (const t of estate.TREES) for (const r of Object.values(B)) assert.ok(!within(t, r, .3), `a tree in ${r}`);
});

test("no parked car is through its fences, its walls or the hedge", () => {
  for (const c of estate.cars) { const [u, v] = uv(c.x, c.z); if (u > 60 || v < 335) continue; const [a, b] = uv(c.x + Math.sin(c.heading), c.z + Math.cos(c.heading)), p = a - u, q = b - v, R = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([f, s]) => [u + p * f * 2.3 - q * s * .95, v + q * f * 2.3 + p * s * .95]);
    for (const { p: P } of FENCES) for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < 4; k++) assert.ok(!cross(R[k], R[(k + 1) % 4], P[i], P[i + 1]), `the car at ${u.toFixed(1)}, ${v.toFixed(1)} is through a fence`); for (const r of [PO, LA, BIKES, GARAGE, LINK, PLANTER, HEDGE]) for (const k of R) assert.ok(!within(k, r), `the car at ${u.toFixed(1)}, ${v.toFixed(1)}`); }
});

test("the built-up asphalt meets the ground at its edges and the slab at the door", () => {
  const [a, b, c, d] = APRON; for (let v = c; v <= d; v += .5) { assert.ok(Math.abs(apron(a, v, land(a, v)) - land(a, v) - .09) < .001); assert.ok(Math.abs(apron(b, v, land(b, v)) - land(b, v) - .09) < .06, `${b}, ${v}`); } for (let u = a; u <= b; u += .5) assert.ok(Math.abs(apron(u, d, land(u, d)) - land(u, d) - .09) < .001, `${u}, ${d}`);
  assert.ok(Math.abs(apron(17, 386.2, land(17, 386.2)) - FLOOR) < .06); assert.ok(VERANDAH - apron(9.5, 386.2, land(9.5, 386.2)) < .08); for (let u = a; u < b; u += .5) for (let v = c; v < d; v += .5) assert.ok(Math.abs(apron(u + .5, v, land(u + .5, v)) - apron(u, v, land(u, v))) < .17, `a step at ${u}, ${v}`);
  assert.ok(estate.PAINT.some(p => p[0] === "." && p.slice(1).join() === APRON.join()), "the estate lays nothing under it");
});

test("the shared picture's parts don't run into each other", () => {
  const A = Object.entries(ART); for (const [i, [n, [x, y, w, h]]] of A.entries()) { assert.ok(x >= 0 && y >= 0 && x + w <= 1024 && y + h <= 1024, n); for (const [m, [a, b, c, d]] of A.slice(i + 1)) assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y, `${n} and ${m}`); }
});

test("each shop's card is on its own front", () => {
  for (const [n, r, side] of [["Inverloch Post Office", PO, "s"], ["L.A. Auto Service", LA, "s"], ["Inverloch Bikes", BIKES, "w"]]) { const f = SHOPS.find(s => s.n === n).f, [a, b] = [uv(f[0], f[1]), uv(f[2], f[3])]; for (const p of [a, b]) assert.ok(Math.abs(side === "s" ? p[1] - r[3] : p[0] - r[0]) < .2 && within(p, r, .2), `${n}: ${p}`); const ux = f[2] - f[0], uz = f[3] - f[1], l = Math.hypot(ux, uz), m = [(f[0] + f[2]) / 2 + uz / l, (f[1] + f[3]) / 2 - ux / l]; assert.ok(!within(uv(...m), r), `${n} faces the street`); }
});

test("it builds in three pieces, all of it finite and light, with a floor to stand on", () => {
  const pen = new Proxy({ measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }); globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  class C { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } } let parts, made = 0; const solid = { polygon: () => made++, post: () => made++ };
  const m = { groundAt: (x, z) => land(...uv(x, z)), addParts: p => (parts = p) }, r = installPostOffice({ Color: C }, {}, m, { grid: solid, small: true });
  assert.equal(r.parts, 3); assert.equal(parts.length, 3); assert.ok(r.triangles > 5000 && r.triangles < 9000, String(r.triangles)); assert.ok(made > 25, String(made)); for (const p of parts) { assert.equal(p.positions.length % 9, 0); for (const n of p.positions) assert.ok(Number.isFinite(n)); if (p.normals) { assert.equal(p.normals.length, p.positions.length); assert.equal(p.uvs.length * 3, p.positions.length * 2); for (const n of p.normals) assert.ok(n >= -1.001 && n <= 1.001); } if (p.colors) for (const n of p.colors) assert.ok(n >= 0 && n <= 1.5); }
  assert.equal(r.floorAt(...at(17, 387)), FLOOR); assert.equal(r.floorAt(...at(9.5, 380)), VERANDAH); assert.ok(r.floorAt(...at(10.8, 380)) > VERANDAH + .15); assert.equal(r.floorAt(...at(17, 380)), null); assert.equal(r.floorAt(...at(3, 380)), null); assert.equal(r.floorAt(...at(17, 395)), null);
  assert.ok(noPeople(...at(9.5, 380)) && noPeople(...at(35, 370)) && noPeople(...at(9, 354)) && !noPeople(...at(3, 380)) && !noPeople(...at(100, 100))); assert.match(app, /inverloch-post-office\.mjs\?v=\d+/);
});

test("the shed down L.A. Auto's side is shut in between its wall and the fence, which runs straight back past it (Rod's photo, 26 December 2026)", () => {
  assert.ok(SHED[1] < LA[0] && SHED[1] > LA[0] - .1, "against the wall"); assert.ok(SHED[3] < LA[3] - 2 && SHED[2] > LA[2], "set back from the front"); const [shared, across] = [FENCES[2].p, FENCES[3].p]; assert.ok(shared.every(p => p[0] < SHED[0] - .1 || p[1] < SHED[2])); assert.ok(shared.filter(p => p[1] < 390).every((p, i, L) => !i || p[1] < L[i - 1][1])); assert.ok(shared.at(-1)[1] < SHED[2]);
  assert.ok(across.at(-1)[0] <= shared[2][0]); assert.ok(noPeople(...at(28.6, 372)));
  // New to check stands you in front of it, clear of the wall, the fence and the car parked there
  const [x, z, yaw] = app.match(/\["The side of L\.A\. Auto, from Rod's photo".*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)/).slice(1).map(Number), [u, v] = uv(x, z), [a, b] = uv(x - Math.sin(yaw) * 5, z - Math.cos(yaw) * 5); assert.ok(u > 27.6 + .6 && u < LA[0] - .6 && v > SHED[3] + 2, `${u}, ${v}`); assert.ok(within([a, b], SHED, .3), `${a}, ${b}`);
  for (const c of estate.cars) { const p = uv(c.x, c.z); assert.ok(Math.hypot(p[0] - u, p[1] - v) > 2.9, "a parked car"); } });
