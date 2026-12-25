// The skate park, the hall and the heritage walk (town3d/inverloch-skate-park.mjs), and the level ground under them (tools/ground/inverloch/skate_park_level.py)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ART, AWNING, FAR, NEAR, away, nearPictures, FLOOR, HALL, RAMPS, SERVICES, SOLID, STREET, TOILETS, WALK, at, clearings, installSkatePark, uv } from "../town3d/inverloch-skate-park.mjs";
import { uv as court } from "../town3d/inverloch-netball.mjs";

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
test("the way through by the toilets is level with the park, then runs down to Reilly Street with no step in it", () => {
  for (let v = 1; v > -11.5; v -= .5) assert.equal(h(8.9, v), 0, `under the awning at ${v}`); let last = 0; for (let u = 8.9; u < STREET - .05; u += .3) { const y = h(u, -9.2); assert.ok(y != null && Math.abs(last - y) < .03 && (u > 22 || y < .001), `${y} after ${last} at ${u.toFixed(1)}`); last = y; } assert.ok(AWNING.under > 2.2 && AWNING.u1 - TOILETS.u1 > 1.9);
});
test("the heritage walk: every heading, in order from the north end, on the right colour, and none on top of another", () => {
  assert.deepEqual(WALK.map(w => w[4]), ["NAVY HISTORY", "Womens Land Army", "GALLIPOLI", "WORLD WAR 2", "ARMY HISTORY", "KOREA", "plaque", "MALAYA", "VIETNAM", "RAAF HISTORY", "AFGHANISTAN", "PEACE KEEPING", "RESERVISTS", "banner"]);
  assert.deepEqual([SERVICES[0][0], SERVICES.at(-1)[1]], [0, HALL.v0]); for (const [a, b] of WALK) assert.ok(a <= 0 && b < a && b >= HALL.v0);
  for (const L of [WALK, ART]) for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const [a, b, c, d] = L[i], [e, f, g, k] = L[j]; assert.ok(!(b < e - .001 && f < a - .001 && c < k - .001 && g < d - .001), `${L[i][4]} over ${L[j][4]}`); }
});
test("the town makes room: the hall's outline is cut back, the old pieces are gone, and it's loaded, installed and drawn over level ground", () => {
  assert.doesNotMatch(app, /13\.7,-55\.6/); assert.match(app, /inverloch-skate-park\.mjs\?v=\d+/); assert.match(app, /globalThis\.anOwnSkatePark = !!skateAsset/); assert.match(app, /skateAsset\.installSkatePark\(/); assert.match(app, /for \(const own of \[roomsAsset, denAsset(?:, \w+)*, skateAsset(?:, \w+)*\]\)/); assert.ok(clearings[0].latLon.length > 4 && polys.length === SOLID.length + 1);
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

// ---- the big pictures only when you're near (Ash, 25 December 2026: "lower load range")
test("the full pictures go on near by, one at a time and never under a thumb, and are let go further off", () => {
  class Source { constructor(data) { this.data = data; } } class Texture { constructor(image) { this.source = new Source(image); this.gone = 0; } get image() { return this.source.data; } clone() { const t = new Texture(); t.source = this.source; return t; } dispose() { this.gone++; } }
  const list = [["s1", "f1"], ["s2", "f2"]].map(p => p.map(name => ({ name }))), scene = () => ({ children: [{ name: "guest", children: [...list.map(([s]) => ({ material: { map: new Texture(s) } })), { material: { map: new Texture({}) } }, { material: {} }] }, { name: "life", children: [] }] });
  let t = 1e6, held = false; const real = performance.now, F = { pos: { x: 0, y: 17, z: 0 }, touches: new Map(), joys: [{ held: () => held }] }; performance.now = () => t;
  try { let S = scene(); const frame = nearPictures(list, 16, () => F), go = () => { t += 1000; for (let i = 0; i < 15; i++) frame({ insides: () => ({ scene: S }) }); return S.children[0].children.slice(0, 2).map(o => o.material.map.image.name).join(); }, stand = d => { [F.pos.x, F.pos.z] = at(26 + d, 0); };
    stand(FAR + 5); assert.equal(go(), "s1,s2"); stand(NEAR - 5); held = true; assert.equal(go(), "s1,s2", "a thumb on a stick"); held = false; F.touches.set(1, {}); assert.equal(go(), "s1,s2", "a finger on the view"); F.touches.clear();
    assert.equal(go(), "f1,s2", "one at a time"); assert.equal(go(), "f1,f2"); const big = S.children[0].children.slice(0, 2).map(o => o.material.map); stand((NEAR + FAR) / 2); assert.equal(go(), "f1,f2", "not to and fro on the line");
    stand(FAR + 5); held = true; assert.equal(go(), "f1,f2"); held = false; assert.equal(go(), "s1,f2"); assert.equal(go(), "s1,s2"); assert.deepEqual(big.map(b => b.gone), [1, 1], "let go");
    stand(0); go(); go(); S = scene(); assert.equal(go(), "f1,s2", "another model's own"); F.pos.y = 200; go(); assert.equal(go(), "s1,s2", "and from high up"); } finally { performance.now = real; } });
test("every wall with a picture is inside what counts as near, and the shops are not", () => { const from = (u, v) => { const [x, z] = at(u, v); return away(x, 17, z, 16); }; for (const [a, b] of WALK) for (const v of [a, b]) assert.equal(from(HALL.u0, v), 0); for (const [a, b] of ART) for (const u of [a, b]) assert.equal(from(u, 0), 0);
  for (const [x, z] of [[-100, -342], [-160, -346], [-46, -300]]) assert.ok(away(x, 20, z, 16) > NEAR, `${x} ${z}: ${away(x, 20, z, 16)}`); assert.match(app, /T\.skatePark\?\.frame\?\.\(\)/); assert.match(app, /fly: \(\) => BS\.fly \}\); \} catch \(e\) \{ console\.warn\("Inverloch: the skate park/); });
