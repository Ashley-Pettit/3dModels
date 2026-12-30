// The skate park, the hall and the heritage walk (town3d/inverloch-skate-park.mjs), and the level ground under them (tools/ground/inverloch/skate_park_level.py)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ART, AWNING, EDGES, FLOOR, HALL, RAMPS, SERVICES, SOLID, STREET, TOILETS, WALK, at, clearings, installSkatePark, onRamp, uv } from "../town3d/inverloch-skate-park.mjs";
import { uv as court } from "../town3d/inverloch-netball.mjs";
import { invCivicCollision } from "../src/explore/collision.mjs";

const root = new URL("../", import.meta.url), read = p => readFileSync(new URL(p, root), "utf8"), app = read("app.html"), model = read("town3d/inverloch-model-v78-13cee243.js");
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
// (enough of three.js: colours, and cutting a flat outline into triangles)
const ears = P => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = P.map((_, i) => i); if (P.reduce((s, a, i) => s + a.x * P[(i + 1) % P.length].y - P[(i + 1) % P.length].x * a.y, 0) < 0) I.reverse(); const out = [];
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(P[a], P[b], P[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(P[a], P[b], P[q]) >= -1e-9 && A(P[b], P[c], P[q]) >= -1e-9 && A(P[c], P[a], P[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears } };
const land = (x, z) => { const [, v] = uv(x, z); return v > 14 ? 17.6 : v > 12 ? 16.9 : 16.08; }, T = {}, polys = [], parts = [];
const park = installSkatePark(THREE, T, { groundAt: land, addParts: L => parts.push(...L) }, { grid: { polygon: P => polys.push(P), post() {} } });
const h = (u, v) => { const y = park.topAt(...at(u, v)); return y == null ? null : +(y - park.base).toFixed(2); };

test("it's drawn: every part is whole, and light enough for a phone", () => { assert.ok(parts.length >= 8); for (const p of parts) { assert.ok(p.positions.length && p.positions.every(Number.isFinite)); if (p.uvs) assert.equal(p.uvs.length / 2, p.positions.length / 3); } assert.ok(park.triangles < 7000, `${park.triangles} triangles`); });
test("the ramps are as high as the photos have them", () => {
  for (const [u, v, want] of [[3, 4.5, 1], [3, 8, 1], [-8, 4.4, .55], [-8, 8.7, .95], [-24, 4.4, 1.6], [-25.5, 8, 1.87], [-37.3, 4, 1.45], [-37.3, 8, 1.8], [-8, 11, 1.05], [13.5, 3.6, .26], [24.7, 0, .74], [-20, 1.5, 0], [17, 0, 0], [-39.7, -19, 0]]) assert.ok(Math.abs(h(u, v) - want) < .03, `(${u}, ${v}): ${h(u, v)} m, not ${want}`);
  for (const { P } of RAMPS) assert.equal(P.filter(p => p[1] < .001).length >= 1, true, "each comes down to the floor");
});
test("the floor joins it all up, and nothing solid stands in the way along the hall or in from the path", () => {
  const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  for (let u = -40; u < 9; u += .5) { assert.equal(h(u, 1.4), 0, `along the hall at ${u}`); assert.ok(!SOLID.some(P => inside(P, u, 1.4))); }
  for (let t = 0; t <= 1; t += .05) assert.ok(!SOLID.some(P => inside(P, 10.8, 16 - 8 * t)) && h(10.8, 16 - 8 * t) != null, "down the bank from the path, west of the low fence"); assert.ok(FLOOR.length > 10);
});
test("nothing you can't see stops you between the path and the paintings: over the garden's kerb and the timber edge, both ways", () => {
  // (Ash, 30 December 2026: "Invisible wall". As the town's walls have it, 48 cm clear of anything, as on a phone held upright)
  const W = invCivicCollision((x, z) => [x, z], () => false); for (const P of polys) W.polygon(P);
  const walk = (a, b) => { const e = at(...b), p = { x: at(...a)[0], z: at(...a)[1] }, l = Math.hypot(e[0] - p.x, e[1] - p.z), dx = (e[0] - p.x) / l * .06, dz = (e[1] - p.z) / l * .06; for (let i = Math.round(l / .06); i--;) { const x = p.x, z = p.z; p.x += dx; p.z += dz; W.slide(p, x, z, .48); } return Math.hypot(p.x - e[0], p.z - e[1]); };
  for (let u = -16.5; u <= 0; u += .5) for (const [a, b] of [[[u, 17.5], [u, 10.1]], [[u, 10.1], [u, 17.5]]]) assert.ok(walk(a, b) < .1, `stopped at ${u}, going ${a[1] > b[1] ? "in" : "out"}`);
  assert.ok(walk([-7.6, 18], [-9.5, 1.2]) < .1, "from where Ash stood to the big painting"); assert.ok(walk([-8, 1.5], [-8, -3]) > 1, "and the hall's wall still stops you");
});
// Ash, 30 December 2026, off a list: "the skate park's big ramps have invisible walls at the sides". A rail still holds you, and from the floor the ramp's side does
test("up on a ramp you step off any side with no rail, on foot or in a car, and from the floor its side stops you", () => {
  const W = invCivicCollision((x, z) => [x, z], () => false), own = installSkatePark(THREE, {}, { groundAt: land, addParts() {} }, { grid: { polygon: W.polygon, post() {} } }), step = .05, stay = () => { for (const [u, v] of [[-20, 1], [-20, -9]]) own.frame({ x: at(u, v)[0], z: at(u, v)[1] }); };
  const walk = (a, b, room) => { stay(); const e = at(...b), p = { x: at(...a)[0], z: at(...a)[1] }, l = Math.hypot(e[0] - p.x, e[1] - p.z), dx = (e[0] - p.x) / l * step, dz = (e[1] - p.z) / l * step; own.frame(p); for (let i = Math.round(l / step); i--;) { const x = p.x, z = p.z; p.x += dx; p.z += dz; W.slide(p, x, z, room); own.frame(p); } return (e[0] - p.x) * dx / step + (e[1] - p.z) * dz / step < .1; };   // (all the way along: the end of a rail beside you can move you over a little)
  const drive = (a, b) => { stay(); const A = at(...a), B = at(...b), h = Math.atan2(B[0] - A[0], B[1] - A[1]), n = 80; let p = A; own.frame({ x: p[0], z: p[1] }, 3.2); for (let i = 1; i <= n; i++) { const q = [0, 1].map(k => A[k] + (B[k] - A[k]) * i / n); if (!W.canDrive(p[0], p[1], h, q[0], q[1], h, 2.25, .95)) return false; p = q; own.frame({ x: p[0], z: p[1] }, 3.2); } return true; };
  // each open side: from up on the ramp out over it, and from the floor beyond it in. (which way is up is whichever side of it has a ramp)
  assert.equal(EDGES.length, 8); for (const [[a, v], [b]] of EDGES) for (const k of [.25, .5, .75]) { const u = a + (b - a) * k, s = onRamp(u, v + .3) ? 1 : -1, up = [u, v + s * 1.2], down = [u, v - s * 1.6]; assert.ok(onRamp(...up) && !onRamp(...down)); for (const room of [.35, .48]) { assert.ok(walk(up, down, room), `held at ${u.toFixed(1)}, ${v}`); assert.ok(!walk(down, up, room), `through its side at ${u.toFixed(1)}, ${v}`); } }
  for (const [a, b] of [[[-23, 4.4], [-23, .8]], [[-24.7, 8.2], [-24.7, 11.4]], [[-37.2, 6.5], [-39.6, 6.5]], [[-37.35, 8.2], [-37.35, 11.4]]]) assert.ok(!walk(a, b, .35) && !walk(b, a, .35), `over the rail at ${a}`);
  for (const [a, b] of [[[3, 7.6], [3, 14.4]], [[-21.6, 8], [-21.6, 14.6]]]) { assert.ok(drive(a, b), `a car's held at ${a}`); assert.ok(!drive(b, a), "and not from the floor"); }
  assert.match(app, /T\.skatePark\.frame\?\.\(w\?\.x != null \? w : F\.pos, w \? 3\.2 : \.6\)/);
});
test("the way through by the toilets is level with the park, then runs down to Reilly Street with no step in it", () => {
  for (let v = 1; v > -11.5; v -= .5) assert.equal(h(8.9, v), 0, `under the awning at ${v}`); let last = 0; for (let u = 8.9; u < STREET - .05; u += .3) { const y = h(u, -9.2); assert.ok(y != null && Math.abs(last - y) < .03 && (u > 22 || y < .001), `${y} after ${last} at ${u.toFixed(1)}`); last = y; } assert.ok(AWNING.under > 2.2 && AWNING.u1 - TOILETS.u1 > 1.9);
});
test("the heritage walk: every heading, in order from the north end, on the right colour, and none on top of another", () => {
  assert.deepEqual(WALK.map(w => w[4]), ["NAVY HISTORY", "Womens Land Army", "GALLIPOLI", "WORLD WAR 2", "ARMY HISTORY", "KOREA", "plaque", "MALAYA", "VIETNAM", "RAAF HISTORY", "AFGHANISTAN", "PEACE KEEPING", "RESERVISTS", "banner"]);
  assert.deepEqual([SERVICES[0][0], SERVICES.at(-1)[1]], [0, HALL.v0]); for (const [a, b] of WALK) assert.ok(a <= 0 && b < a && b >= HALL.v0);
  for (const L of [WALK, ART]) for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const [a, b, c, d] = L[i], [e, f, g, k] = L[j]; assert.ok(!(b < e - .001 && f < a - .001 && c < k - .001 && g < d - .001), `${L[i][4]} over ${L[j][4]}`); }
});
test("the town makes room: the hall's outline is cut back, the old pieces are gone, and it's loaded, installed and drawn over level ground", () => {
  assert.doesNotMatch(app, /13\.7,-55\.6/); assert.match(app, /inverloch-skate-park\.mjs\?v=\d+/); assert.match(app, /globalThis\.anOwnSkatePark = !!skateAsset/); assert.match(app, /skateAsset\.installSkatePark\(/); assert.match(app, /for \(const own of \[roomsAsset, denAsset(?:, \w+)*, skateAsset(?:, \w+)*\]\)/); assert.ok(clearings[0].latLon.length > 4 && polys.length === SOLID.length + EDGES.length + 1);
  assert.match(model, /\.s==="skateboard"&&!globalThis\.anOwnSkatePark&&/); assert.match(model, /const anSk=anSkateLevel\(/); const worker = Buffer.from(/\bcf="([A-Za-z0-9+/=]{20000,})"/.exec(model)[1], "base64").toString(); assert.match(worker, /const anSk=anSkateLevel\(/);
});
test("the ground: level under the park and the hall, the town's own at its edges, on a 10 m and a 20 m grid", () => {
  const i = model.indexOf("function anSkateLevel"), level = new Function(model.slice(i, model.indexOf("dx,dz,y}}", i) + 9) + "; return anSkateLevel;")(), slope = (x, z) => 15.9 + Math.max(0, -443 - z) * .09;
  for (const step of [10, 20]) { const g = { xMin: -4000, zMin: -3440, dx: step, dz: step, nx: 9999, nz: 9999, baseYAt: slope }, p = level(g, []); assert.ok(p.nx * p.nz < 11000);
    for (let q = 0; q < p.nz; q++) for (let k = 0; k < p.nx; k++) { const x = p.xMin + k * p.dx, z = p.zMin + q * p.dz, y = p.y[q * p.nx + k], [u, v] = uv(x, z), [a, b] = court(x, z), COURT = 18.35; if (v < 12) assert.ok(y <= slope(x, z) + 1e-4);
      if (a > -33 && a < 20.4 && b > -20.3 && b < 20.4 && (a > -19.6 || b > -10.9)) assert.ok(Math.abs(y - COURT) < 1e-4, `the courts and the pavilion are level: ${y} at ${a.toFixed(1)}, ${b.toFixed(1)}`); if (a > -18 && a < 20 && b < -23.5) assert.ok(Math.abs(y - slope(x, z)) < 1e-4, "and the oval's as it was"); assert.ok(y < Math.max(slope(x, z), COURT) + 1e-4); if (!k || !q || k === p.nx - 1 || q === p.nz - 1) assert.ok(Math.abs(y - slope(x, z)) < 1e-4, "meets the town's ground"); if (u > -40 && u < 21 && v > -20 && v < 6) assert.ok(y < 16.1, `${y} at (${u.toFixed(1)}, ${v.toFixed(1)})`); } }
  assert.equal(level({ xMin: -4000, zMin: -3440, dx: 10, dz: 10, nx: 9999, nz: 9999, baseYAt: slope }, [{ i0: 0, i1: 9999, j0: 0, j1: 9999 }]), null, "never over another finer piece");
});
test("what it clears from the model misses the middle of every building, so no other roof changes colour", () => {
  const town = JSON.parse(read("town3d/town.json")), R = clearings[0].latLon.map(([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]);
  for (const b of town.buildings) { let x = 0, z = 0, c = false; const n = b.p.length / 2; for (let i = 0; i < n; i++) { x += b.p[i * 2] / 10 / n; z += b.p[i * 2 + 1] / 10 / n; } for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; assert.ok(!c, `${b.n || "a building"} at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
});

test("every piece the town waits for lines up with the name it's given", () => {
  const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), m = app.match(/\n {4}Promise\.all\(\[townModelLoad\(cfg\), ([^\]]+)\]\)\.then\(\(\[lib, ([^\]]+)\]\) => \{/);
  const waits = m[1].split(", "), names = m[2].split(", "); assert.equal(waits.length, names.length); assert.equal(names[waits.indexOf("skating")], "skateAsset");
  for (const name of names) assert.ok(!app.slice(app.indexOf("const skating"), m.index).includes(name), name + " is used before it's here");
});
