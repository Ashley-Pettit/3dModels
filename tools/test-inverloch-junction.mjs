// The junction outside the bakery in Inverloch (town3d/inverloch-junction.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ISLANDS, POINT, LONG, LINES, STOP_LINE, STOP_SIGN, noDash, ownIslands, inside, outline, inset, strokes, BIKES, bikeStrokes, arrowTriangles, installJunction } from "../town3d/inverloch-junction.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json")), model = read("town3d/" + /src: TOWN3D \+ "(inverloch-model[^"?]+)/.exec(app)[1]);
const lanes = town.roads.filter(r => r[0] <= 3).map(r => ({ w: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })).filter(l => l.p.some(([x, z]) => Math.hypot(x + 52, z + 340) < 90 || Math.hypot(x + 23, z + 510) < 70));
const off = (x, z, l) => { let d = 1e9; for (let i = 1; i < l.p.length; i++) { const [a, b] = l.p[i - 1], dx = l.p[i][0] - a, dz = l.p[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - a - dx * t, z - b - dz * t)); } return d; };

test("a car in the middle of any lane clears every island", () => {
  for (const I of ISLANDS) for (const [x, z] of outline(I)) for (const l of lanes) assert.ok(off(x, z, l) > 1.4, `${I.name}: ${off(x, z, l).toFixed(2)} m from a lane's middle at ${x.toFixed(1)}, ${z.toFixed(1)}`);
});

test("each bed is inside its island, and the islands and beds keep apart", () => {
  for (const I of ISLANDS) for (const b of I.beds || []) for (const p of outline(b)) assert.ok(inside(outline(I), ...p), `${I.name} ${p}`);
  const all = [...ISLANDS, POINT, LONG].map(outline); all.forEach((R, i) => all.forEach((S, j) => { if (i !== j) for (const p of R) assert.ok(!inside(S, ...p), `${i} in ${j}`); }));
  for (const R of all) { const S = inset(R, .1); for (const p of S) assert.ok(inside(R, ...p)); }
});

test("the lines are short strokes on the road, clear of the islands", () => {
  const S = LINES.flatMap(strokes), R = ISLANDS.map(outline); assert.ok(S.length > 60 && S.length < 150);
  for (const [x0, z0, x1, z1, w] of S) { const L = Math.hypot(x1 - x0, z1 - z0); assert.ok(L > .3 && L < 12 && w >= .1 && w <= .3, `${L} ${w}`); for (const t of [0, .5, 1]) { const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; for (const r of R) assert.ok(!inside(r, x, z), `a line in an island at ${x.toFixed(1)}, ${z.toFixed(1)}`); assert.ok(lanes.some(l => off(x, z, l) < l.w + 3), `a line off the road at ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});

test("Williams Street's bike lanes carry on over High Street, up to the roundabout by the BP", () => {
  // (they stopped dead at High Street: Ash, 30 December 2026, "is this line meant to be like this?")
  const S = LINES.flatMap(strokes), street = lanes.filter(l => Math.abs(l.w - 6.35) < .01 && l.p.some(([x, z]) => Math.hypot(x + 32.1, z + 449.1) < 1)); assert.equal(street.length, 2);
  const mid = z => z > -449.1 ? -42 + (z + 372.9) * (9.9 / -76.2) : -32.1 + (z + 449.1) * (18.2 / -121.3), gap = (z, side) => Math.min(...S.map(([a, b, c, d]) => { const t = Math.max(0, Math.min(1, (z - b) / (d - b || 1e-9))), x = a + (c - a) * t, y = b + (d - b) * t; return (x - mid(z)) * side > 2 && (x - mid(z)) * side < 3.6 ? Math.abs(y - z) : 99; }));
  for (let z = -380; z > -552; z -= .5) { assert.ok(gap(z, -1) < .05, `a hole in the west side's at ${z}`); assert.ok(gap(z, 1) < (z < -437 && z > -463 ? .8 : .05), `a hole in the east side's at ${z}`); }
});

test("a bicycle is painted in the bike lane wherever one starts or stops, for riders keeping left, clear of the lines", () => {
  // (Ash, 30 December 2026: "draw bike symbols as they are in reality". Six in Street View of October 2025, two going north and four going south, and one more going north off his picture)
  const L = LINES.flatMap(strokes), S = bikeStrokes(), n = S.length / BIKES.length, seg = (x, z, [a, b, c, d, w]) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t) - w / 2; };
  assert.equal(BIKES.length, 7); assert.equal(BIKES.filter(([, d]) => d[1] < 0).length, 3);
  BIKES.forEach(([[x, z], d], k) => { assert.ok(Math.abs(Math.hypot(...d) - 1) < .01); const mid = z > -449.1 ? -42 + (z + 372.9) * (9.9 / -76.2) : -32.1 + (z + 449.1) * (18.2 / -121.3); assert.equal(Math.sign(x - mid), -Math.sign(-d[1]), `${k} is on the wrong side`);
    let near = 9; for (const [a, b, c, e, w] of S.slice(k * n, (k + 1) * n)) for (const p of [[a, b], [c, e]]) for (const l of L) near = Math.min(near, seg(...p, l) - w / 2); assert.ok(near > .02 && near < .6, `${k}: ${near.toFixed(2)} m from a line`); });
  for (const t of arrowTriangles()) for (const [x, z] of t) { assert.ok(L.every(l => seg(x, z, l) > .3)); assert.ok(lanes.some(l => off(x, z, l) < l.w)); }
});

test("the model leaves its own islands out there, and only there", () => {
  assert.ok(model.includes("/*anOwnGardens1*/"), "run tools/lidar/model_lidar.py"); const kerbs = [...model.matchAll(/\{planted:![01],kerb:\[(-?[\d.]+),(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]); assert.equal(kerbs.length, 5); for (const k of kerbs) assert.ok(ownIslands(...k), k.join());
  assert.ok(!ownIslands(-8, -608) && !ownIslands(-723, -1108)); assert.match(app, /inverloch-junction\.mjs\?v=\d+/); assert.match(app, /for \(const own of \[crossAsset, rodAsset\]\) if \(own\?\.ownIslands\) \{ const was = globalThis\.anOwnIslands; globalThis\.anOwnIslands = \(x, z\) => !!was\?\.\(x, z\) \|\| own\.ownIslands\(x, z\)/);
});

test("A'Beckett Street has a stop sign and a solid line, and the model's broken one is left out", () => {
  // (Ash, 31 December 2026, with Street View and the satellite picture: "Add stop sign and adjust stopping line")
  assert.ok(model.includes("/*anNoGiveWay1*/"), "run tools/lidar/model_lidar.py"); const ends = [...model.matchAll(/name:"([^"]+)",end:\[(-?[\d.]+),(-?[\d.]+)\]/g)].map(m => [m[1], +m[2], +m[3]]); assert.ok(ends.length >= 2);
  for (const [n, x, z] of ends) assert.equal(noDash(x, z), n === "A'Beckett Street", n); assert.match(app, /globalThis\.anNoDash = \(x, z\) => [^\n]*crossAsset\?\.noDash\?\.\(x, z\)/);
  const [a, b] = STOP_LINE, L = Math.hypot(b[0] - a[0], b[1] - a[1]); assert.ok(L > 5 && L < 7); assert.equal(strokes([STOP_LINE, .3]).length, 1, "solid"); assert.ok(LINES.some(l => l[0] === STOP_LINE));
  const [x, z] = STOP_SIGN.at; assert.ok(inside(outline(POINT), x, z), "in the bed on the corner"); assert.ok(Math.abs(Math.hypot(...STOP_SIGN.dir) - 1) < .01); assert.ok(STOP_SIGN.dir[0] < -.9, "facing back down the street");
  for (const l of lanes) assert.ok(off(x, z, l) > 2, "clear of the lanes");
});

test("it's all finite, and you can stand on an island", () => {
  let parts; const tri = { triangulateShape: pts => { const n = pts.length, out = []; for (let i = 1; i + 1 < n; i++) out.push([0, i, i + 1]); return out; } };
  class V { constructor(x, y) { this.x = x; this.y = y; } } class C { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } }
  const ico = { toNonIndexed: () => ({ attributes: { position: { array: new Float32Array([0, 1, 0, 1, 0, 0, 0, 0, 1]) } } }) }, THREE = { ShapeUtils: tri, Vector2: V, Color: C, IcosahedronGeometry: function () { return ico; }, Matrix4: function () { this.elements = []; } };
  const T = {}, m = { groundAt: () => 10, roadSurfaceAt: () => 10.3, addParts: p => (parts = p) }, r = installJunction(THREE, T, m, {}); assert.ok(r.plants > 80 && r.triangles < 12000, JSON.stringify(r));
  for (const p of parts) for (const v of p.positions) assert.ok(Number.isFinite(v)); assert.ok(parts[2].roadOverlay && parts[2].unlit);
  const top = T.pads[0].surfaceAt; assert.ok(Math.abs(top(-53.3, -328.3, 10.3) - 10.45) < 1e-9); assert.equal(top(-40, -345, 10.3), 10.3);
});
