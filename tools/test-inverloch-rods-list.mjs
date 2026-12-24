// The places on Rod's list (town3d/inverloch-rods-list.mjs and a file for each), and the kit they share (inverloch-kit.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { bite, clear, inside, line, paint, toLine } from "../town3d/inverloch-kit.mjs";
import { BODIES, NEST_TOP } from "../town3d/inverloch-williams.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json")), P = list.PLACES;
const rings = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);
const area = R => Math.abs(R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5];
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 3 && toLine(r.line, x, z) < r.half + more);
// (enough of three.js: colours, points, a lump, and cutting an outline into triangles. Openings aren't cut out here)
const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse();
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const build = small => { let parts = []; const walls = [], T = {}, warn = console.warn, said = []; console.warn = (...a) => said.push(a.join(" ")); const r = list.installRodsList(THREE, T, { groundAt: (x, z) => 15 - z * .01, addParts: p => (parts = p) }, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z], [x + q, z]]) }, shade: k => () => k, small }); console.warn = warn; return { parts, walls, T, r, said }; }, B = build(false);

test("every place builds, whole and light, and they share what they draw with", () => {
  assert.deepEqual(B.said, []); assert.ok(Object.keys(P).length >= 3); for (const p of B.parts) { assert.ok(p.positions.length && p.positions.length % 9 === 0); for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); if (p.uvs) assert.equal(p.uvs.length * 3, p.positions.length * 2); if (p.colors) { assert.equal(p.colors.length, p.positions.length); assert.ok(p.colors.every(v => v >= 0 && v <= (p.onGround ? 1.701 : 1))); } assert.ok(p.styled); }
  // (a draw for each pattern, the signs, the plain pieces, the glass, the wire and each kind of ground, however many places there are)
  assert.ok(B.parts.length <= 19, `${B.parts.length} pieces`); assert.ok(B.parts.filter(p => p.map).length <= 5); assert.ok(B.r.triangles < 60000, `${B.r.triangles} triangles`); assert.equal(B.r.picture[0], 2048); assert.ok(B.r.picture[1] <= 2048, `the picture is ${B.r.picture[1]} high`);
});
test("no two pieces of ground lie in the same space", () => {
  const G = B.parts.filter(p => p.onGround), T = []; for (const p of G) for (let i = 0; i < p.positions.length; i += 9) { const q = p.positions; T.push({ y: Math.max(q[i + 1], q[i + 4], q[i + 7]), r: [[q[i], q[i + 2]], [q[i + 3], q[i + 5]], [q[i + 6], q[i + 8]]] }); }
  const cells = new Map(); T.forEach((t, k) => { const xs = t.r.map(p => p[0]), zs = t.r.map(p => p[1]); for (let a = Math.floor(Math.min(...xs) / 8); a <= Math.floor(Math.max(...xs) / 8); a++) for (let b = Math.floor(Math.min(...zs) / 8); b <= Math.floor(Math.max(...zs) / 8); b++) { const c = a + "_" + b; if (!cells.has(c)) cells.set(c, []); cells.get(c).push(k); } });
  let seed = 7, n = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (const [c, L] of cells) { const [a, b] = c.split("_").map(Number); for (let i = 0; i < 14; i++) { const x = (a + rnd()) * 8, z = (b + rnd()) * 8, on = L.filter(k => inside(T[k].r, x, z)).map(k => T[k].y).sort((p, q) => p - q); if (on.length) n++; for (let k = 1; k < on.length; k++) assert.ok(on[k] - on[k - 1] > .012, `${on.map(v => v.toFixed(3))} at ${x.toFixed(1)}, ${z.toFixed(1)}`); } } assert.ok(n > 500, String(n));
});
// Ash, 25 December 2026, with a picture of the flats behind the BP: "Fix and look for similar. We've had this issue a lot b4 with two things competing"
test("no two surfaces share a spot, and flicker", () => {
  const box = (x0, x1, z0, z1, c) => { const q = (a, b) => [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 3, b[1]], [a[0], 0, a[1]], [b[0], 3, b[1]], [a[0], 3, a[1]]].flat(), k = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], positions = Float32Array.from(k.flatMap((p, i) => q(p, k[(i + 1) % 4]))); return { positions, colors: Float32Array.from({ length: positions.length }, () => c) }; };
  assert.equal(fights([box(0, 8, 0, 5, .2), box(6, 8, 1, 2, .6)]).length > 0, true, "a box that ends level with a wall is found"); assert.deepEqual(fights([box(0, 8, 0, 5, .2), box(6, 8.02, 1, 2, .6)]), [], "2 cm out is fine"); assert.deepEqual(fights([box(0, 8, 0, 5, .2), box(6, 7.97, 1, 2, .6)]), [], "and so is 3 cm in");
  assert.deepEqual(fights(B.parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []);
});
test("a bite out of a piece of ground leaves the rest, and nothing twice", () => {
  const sq = (x, z, s) => [[x, z], [x + s, z], [x + s, z + s], [x, z + s]]; const total = L => L.reduce((s, r) => s + area(r), 0); assert.ok(Math.abs(total(bite(sq(0, 0, 10), sq(3, 3, 4))) - 84) < 1e-6); assert.ok(Math.abs(total(bite(sq(0, 0, 10), sq(8, 8, 10))) - 96) < 1e-6); assert.equal(bite(sq(0, 0, 10), sq(20, 0, 3)).length, 1); assert.equal(total(bite(sq(2, 2, 3), sq(0, 0, 10))), 0);
  for (const r of bite(sq(0, 0, 10), [[2, 1], [9, 4], [4, 9]])) for (const p of r) assert.ok(!inside([[2.1, 1.2], [8.8, 4], [4, 8.8]], ...p));
});
test("a photo's colour comes out of the town's light as itself, near enough: lighter paint on a wall than on the ground", () => {
  for (const c of [[.35, .26, .17], [.07, .07, .08], [.33, .43, .38]]) { const w = paint(c, 0), g = paint(c, 1); w.forEach((v, i) => assert.ok(v > g[i] && v > c[i] && v <= 2.601, `${w}`)); } assert.ok(paint([.9, .9, .9], 0, 1).every(v => v <= 1));
});
test("the model leaves out only what these stand in for, and nothing it needs goes with the trees", () => {
  assert.deepEqual(rings.map((r, i) => list.gone(...mid(r)) ? i : -1).filter(i => i >= 0), [4, 5, 21, 311, 312]);
  const convex = r => { let s = 0; return r.every((a, i) => { const b = r[(i + 1) % r.length], c = r[(i + 2) % r.length], k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(k) < 1e-6) return true; if (s && Math.sign(k) !== s) return false; s = Math.sign(k); return true; }); };
  assert.ok(list.clearings.length >= 3); for (const { latLon } of list.clearings) { const r = latLon.map(metres); assert.ok(convex(r), JSON.stringify(r)); rings.forEach((q, i) => assert.ok(!inside(r, ...mid(q)), `building ${i}'s middle is in a clearing`)); }
  const [a, b] = clear([[0, 0], [10, 0], [10, 10], [0, 10]], [5, 5]).map(c => c.latLon.map(metres)); assert.ok(Math.abs(area(a) + area(b) - 92) < .1 && !inside(a, 5, 5) && !inside(b, 5, 5));
});
test("the church stands off the street, clear of the shops beside it", () => {
  for (const r of P.church.BODIES) for (const p of r) { assert.ok(!onStreet(...p, 1), p.join()); for (const [k, q] of Object.entries(BODIES)) assert.ok(!inside(q, ...p), k); } assert.ok(P.church.noPeople(-65, -414) && !P.church.noPeople(-65, -430));
});
test("there's room to drive down the lane with the mural, and to park behind The Nest", () => {
  const { LANE, REAR, FINS, STEPS } = P.lane, wall = line(...LANE), side = [NEST_TOP[1], NEST_TOP[2]]; for (let u = 10; u < wall.L; u += 1) { const p = wall.at(u, 0), d = toLine(side, ...p); assert.ok(d > 3.6, `${d.toFixed(2)} m at ${p}`); }
  assert.ok(Math.hypot(REAR[0][0] - NEST_TOP[2][0], REAR[0][1] - NEST_TOP[2][1]) < .01 && Math.hypot(REAR[1][0] - NEST_TOP[3][0], REAR[1][1] - NEST_TOP[3][1]) < .01, "the back is where the walls are"); const Q = line(...REAR); assert.ok(!inside(BODIES.nest, ...Q.at(9, -4)), "the bay's open"); assert.ok(inside(BODIES.nest, ...Q.at(3, -4)) && inside(BODIES.nest, ...Q.at(9, -9)));
  for (const r of FINS) for (const p of r) assert.ok(!onStreet(...p)); for (const p of STEPS) for (const [i, r] of rings.entries()) assert.ok(i === 23 || !inside(r, ...p), `the sleepers run through building ${i} at ${p}`);
});
test("Inlet stands back behind its tables, with the footpath clear outside them", () => {
  const { FRONT, YARD, TOWER } = P.inlet, F = line(...FRONT), shop = rings[16]; assert.ok(inside(shop, ...F.at(5, -.6)) && !inside(shop, ...F.at(5, .6)), "the building's front is where it's drawn"); for (const [u, o] of TOWER) assert.ok(!inside(shop, ...F.at(u, o)), "the tower's posts are out in the open"); for (const p of YARD) assert.ok(!onStreet(...p, 1.5), p.join());
  const out = Math.max(...TOWER.map(t => t[1])) + .06; for (let u = 0; u < 11; u += .5) { let o = out; while (o < 12 && !onStreet(...F.at(u, o))) o += .1; assert.ok(o - out > 2, `${(o - out).toFixed(1)} m past the tower at ${u}`); }
  assert.match(app, /if \(q\.inlet && globalThis\.anOwnInlet\) return;/);
});
// Ash, 24 December 2026, with a picture: "This wall appears bugged and on pavement"
test("Paperplay's end wall is on the building's own side, from its shopfront to its back corner, and not out on the footpath", () => {
  // (its outline is the town centre's own, INV_TOWN in app.html, in metres from there: town.json's is 30 cm narrower)
  const centre = JSON.parse(app.match(/const INV_TOWN = (\{.*\});/)[1]).b.map(b => Array.from({ length: b[2].length / 2 }, (_, i) => [-196.7827 + b[2][i * 2] * 1.0013083, -387.4197 + b[2][i * 2 + 1] * 1.0042383]));
  const [a, b] = P.inlet.PAPER, shop = centre.find(r => inside(r, -108, -362)), off = q => toLine([...shop, shop[0]], ...q);  // (the shopfront's face stands 25 cm out from the corner)
  assert.ok(off(a) < .3 && off(b) < .12, `${off(a).toFixed(2)} m off its front corner, ${off(b).toFixed(2)} m off its back one`); for (const t of [.05, .3, .6, .9]) assert.ok(off([0, 1].map(k => a[k] + (b[k] - a[k]) * t)) < .12, `${t} of the way along, it's off the building's side`);
});
// (how far a place is from the nearest thing that stops you: you're stopped 35 cm off)
const room = (x, z) => Math.min(...B.walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z))), along = (pts, step = .1) => pts.slice(1).flatMap((b, i) => { const a = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k) => [0, 1].map(j => a[j] + (b[j] - a[j]) * (k + 1) / n)); });
test("you can walk up both ramps to the school's doors", () => {
  const { at, WEST, EAST } = P.school; for (const [side, pts] of [["west", [[-13, -12], [-10.1, -9.4], [-5.2, -4.1], [-.65, -1.1], [.3, -.95], [1.6, -.75]]], ["east", [[18, -12], [13, -7.6], [6.5, -4], [3.6, -2.2], [1.8, -1.4]]]]) for (const p of along(pts.map(q => at(...q)))) assert.ok(room(...p) > .4, `${side}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`);
  for (const r of [WEST, EAST]) for (const p of r) assert.ok(!onStreet(...p, 3), p.join());
});
test("there's room to fill up at the BP, and nothing of it stands on the street", () => {
  const { at, ISLANDS, ALONG, HOUSE, HOME, ICE, STORE, RAIL } = P.bp, lane = u => [-4, 8].map(t => at(u + ALONG[0] * t, ISLANDS[0][1] + ALONG[1] * t));
  for (const [i, u] of [(ISLANDS[0][0] + ISLANDS[1][0]) / 2, (ISLANDS[1][0] + ISLANDS[2][0]) / 2, ISLANDS[2][0] + 3.5].entries()) for (const p of along(lane(u), .5)) assert.ok(room(...p) > 1.4, `lane ${i + 1}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`);
  for (const p of RAIL) assert.ok(inside(P.bp.GARDEN, ...p), `the rail's out of its garden at ${p}`); for (const r of [HOUSE, HOME, ICE, STORE]) for (const p of r) { assert.ok(!onStreet(...p, 1.5), p.join()); rings.forEach((q, i) => assert.ok(P.bp.gone(...mid(q)) || !inside(q, ...p), `${p} is in building ${i}`)); }
  assert.match(app, /globalThis\.anOwnServo = !!rodAsset/); const file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]; assert.ok(read("town3d/" + file).includes("globalThis.anOwnServo||b3("), "the town still draws the one it made up");
});
test("the app loads them, and has the old ones to fall back on", () => { assert.match(app, /inverloch-rods-list\.mjs\?v=\d+/); assert.match(app, /anOwnChurch = globalThis\.anOwnInlet = !!rodAsset/); assert.match(app, /if \(!globalThis\.anOwnChurch\) pave/); const l = read("town3d/inverloch-rods-list.mjs"); for (const k of Object.keys(P)) assert.match(l, new RegExp(`import \\* as ${k} from "\\./inverloch-[\\w-]+\\.mjs\\?v=\\d+"`)); });
