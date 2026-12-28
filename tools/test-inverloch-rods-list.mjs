// The places on Rod's list (town3d/inverloch-rods-list.mjs and a file for each), and the kit they share (inverloch-kit.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { bite, clear, inside, line, paint, toLine } from "../town3d/inverloch-kit.mjs";
import { BODIES, NEST_TOP } from "../town3d/inverloch-williams.mjs";
import * as park from "../town3d/inverloch-skate-park.mjs";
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
const build = (small, on = (x, z) => 15 - z * .01) => { let parts = []; const walls = [], T = {}, warn = console.warn, said = []; console.warn = (...a) => said.push(a.join(" ")); const r = list.installRodsList(THREE, T, { groundAt: on, addParts: p => { parts.push(...p); } }, { grid: { polygon: p => walls.push(p), post: (x, z, q) => walls.push([[x - q, z], [x + q, z]]) }, shade: k => () => k, small }); console.warn = warn; return { parts, walls, T, r, said }; }, B = build(false);

test("every place builds, whole and light, and they share what they draw with", () => {
  assert.deepEqual(B.said, []); assert.ok(Object.keys(P).length >= 3); for (const p of B.parts) { assert.ok(p.positions.length && p.positions.length % 9 === 0); for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); if (p.uvs) assert.equal(p.uvs.length * 3, p.positions.length * 2); if (p.colors) { assert.equal(p.colors.length, p.positions.length); assert.ok(p.colors.every(v => v >= 0 && v <= (p.onGround ? 1.701 : 1))); } assert.ok(p.styled); }
  // (a draw for each pattern, the signs, the plain pieces, the glass, the wire and each kind of ground, however many places there are)
  assert.ok(B.parts.length - B.r.out.parts <= 29, `${B.parts.length} pieces, ${B.r.out.parts} of them out of town`);  // (23 of the kit's; the big signs' boards; the ground made up round the Men's Shed, grass and bark; the asphalt and paint of Ullathornes Road's roundabout; and the coach stop's yellow lines, which the town lays on the road itself)
  assert.ok(B.parts.filter(p => p.map).length <= 9 + 5); assert.equal(B.r.picture[0], 2048); assert.ok(B.r.picture[1] <= 1024, `the picture is ${B.r.picture[1]} high`); assert.ok(B.r.second[1] <= 3072, `the second is ${B.r.second[1]} high`);  // (2,560 until 28 December 2026: the south side of A'Beckett Street is fourteen shopfronts, with 54 signs and windows)
 
  // (about 5% of what the town draws, and less on a phone. 42,000 of it is the caravan park on Goroke Street, a kilometre and a half from the rest: it's in 110 m blocks, drawn when you're there)
  assert.ok(B.r.triangles < 733000, `${B.r.triangles} triangles`);  // (556,000 until 27 December 2026: 4 Williams Street and the shops in front of it, the gravel car park near 18A Ramsey Boulevard and a hectare of bush round it, then Rainbow Park's barbecue shed and the Men's Shed. 612,000 that night, with the way in to the reserve and the townhouses on Reilly Street, and 637,000 with the scout hall's corner, Pensioners Point, and the Angling Club with 200 m of the bush by the beach. 663,500 on the 28th, with Bolding Place's power line, and the bush and the three tracks along Ramsey Boulevard. 667,500 with the shops down A'Beckett Street's south side, 674,000 with the Esplanade Hotel, and 680,000 with the yard behind the shops. 688,500 with the bush and the boulders along the track behind the Bowls Club, and the BP's corner. 695,000 with the beach by the surf club. 713,000 with the Soundshell and the big trees round The Glade's lawn; 7,700 went from The Glade's own file with its old shell. 717,000 with the townhouses across The Esplanade, 724,500 with Rainbow Park's south end, 726,500 with the parking beside it, and 728,300 with the bush behind the jetty's signs, for 66 of the town's own trees fewer)
  const small = build(true).r, S = small.triangles; assert.ok(S < B.r.triangles * .88, `${S} on a phone`);
  // (the places out of town are pieces of their own, which aren't drawn unless you're looking that way, with only the pictures they use)
  assert.ok(B.r.out.triangles < 50000 && small.out.triangles < 33000, `${B.r.out.triangles} triangles out of town, ${small.out.triangles} on a phone`); assert.ok(B.r.out.parts <= 15, `${B.r.out.parts} pieces`); assert.ok(B.r.out.picture[1] <= 256 && B.r.out.second[1] <= 512, `pictures ${B.r.out.picture} and ${B.r.out.second}`);
});
// (a ring with `roads: true` takes out any road in it, so one that runs out past a kerb leaves a hole in the street: the Men's Shed's did for a few hours, on Sandy Mount Avenue. The BP lays its own forecourt over the
// edge of its two streets, and the Thompson reserve's is the end of its own drive. The BP's corner takes out the old traffic island in Williams Street and lays its own asphalt there: test-inverloch-bp-corner.mjs)
test("nothing a place clears takes a bite out of a street", () => {
  const t = JSON.parse(read("town3d/town.json")), streets = t.roads.filter(r => r[0] <= 3).map(r => { const q = []; for (let i = 0; i < r[5].length; i += 2) q.push([r[5][i] / 10, r[5][i + 1] / 10]); return { q, w: r[3] / 20, n: t.names[r[4]] }; }), far = (q, x, z) => { let m = 1e9; for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k)); } return m; };
  for (const [name, p] of Object.entries(list.PLACES)) if (!["bp", "bpCorner", "thompsonReserve"].includes(name)) for (const c of p.clearings || []) { if (!c.roads) continue; const r = c.latLon.map(metres), xs = r.map(v => v[0]), zs = r.map(v => v[1]); for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 1) { if (!inside(r, x, z)) continue; const s = streets.find(s => far(s.q, x, z) < s.w - .6); assert.ok(!s, `${name} takes a piece out of ${s?.n} at ${x.toFixed(1)}, ${z.toFixed(1)}: stop its ring at the kerb`); } } });

test("no two pieces of ground lie in the same space", () => {
  // (two strokes of the same paint that meet are one to look at: which spots are tried changes with every place added, so sooner or later one is hit)
  // (and so are two pieces of the same ground where they join: only one that's still laid twice 1 cm to every side counts)
  const G = B.parts.filter(p => p.onGround), T = []; for (const [n, p] of G.entries()) for (let i = 0; i < p.positions.length; i += 9) { const q = p.positions; T.push({ y: Math.max(q[i + 1], q[i + 4], q[i + 7]), c: n + ":" + [...(p.colors ? p.colors.slice(i, i + 3) : [])].map(v => v.toFixed(3)), r: [[q[i], q[i + 2]], [q[i + 3], q[i + 5]], [q[i + 6], q[i + 8]]] }); }
  const cells = new Map(); T.forEach((t, k) => { const xs = t.r.map(p => p[0]), zs = t.r.map(p => p[1]); for (let a = Math.floor(Math.min(...xs) / 8); a <= Math.floor(Math.max(...xs) / 8); a++) for (let b = Math.floor(Math.min(...zs) / 8); b <= Math.floor(Math.max(...zs) / 8); b++) { const c = a + "_" + b; if (!cells.has(c)) cells.set(c, []); cells.get(c).push(k); } });
  let seed = 7, n = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; for (const [c, L] of cells) { const [a, b] = c.split("_").map(Number); for (let i = 0; i < 14; i++) { const x = (a + rnd()) * 8, z = (b + rnd()) * 8, at = L.filter(k => inside(T[k].r, x, z)).map(k => T[k]).sort((p, q) => p.y - q.y), on = at.map(t => t.y); if (on.length) n++; for (let k = 1; k < on.length; k++) assert.ok(on[k] - on[k - 1] > .0119 || (at[k].c === at[k - 1].c && [[.01, 0], [-.01, 0], [0, .01], [0, -.01]].some(([s, d]) => !inside(at[k].r, x + s, z + d) || !inside(at[k - 1].r, x + s, z + d))) || (at[k].c === at[k - 1].c && G[+at[k].c.split(":")[0]].colors), `${on.map(v => v.toFixed(3))} at ${x.toFixed(1)}, ${z.toFixed(1)}`); } } assert.ok(n > 500, String(n));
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
  assert.deepEqual(rings.map((r, i) => list.gone(...mid(r)) ? i : -1).filter(i => i >= 0), [0, 4, 5, 17, 18, 19, 21, 201, 204, 205, 210, 211, 212, 217, 225, 230, 240, 241, 252, 253, 257, 259, 260, 266, 275, 298, 299, 300, 311, 312]);
  const convex = r => { let s = 0; return r.every((a, i) => { const b = r[(i + 1) % r.length], c = r[(i + 2) % r.length], k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(k) < 1e-6) return true; if (s && Math.sign(k) !== s) return false; s = Math.sign(k); return true; }); };
  assert.ok(list.clearings.length >= 3); for (const { latLon } of list.clearings) { const r = latLon.map(metres); assert.ok(convex(r), JSON.stringify(r)); rings.forEach((q, i) => assert.ok(i === 222 || i === 224 || !inside(r, ...mid(q)), `building ${i}'s middle is in a clearing`)); }  // (222: Rainbow Park's shelter, taken out whole since rainbow-picnic-shelter.mjs, and the colours after it are used to that. 224: the map's outline of the Soundshell, which app.html took out the same way till it was built)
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
// Ash, 25 December 2026, with a picture: "Messy and inconsistent"
test("the school's name is one line of whole, even letters", () => {
  const { LETTERS, NAME, spread, LAWN } = P.school, far = Math.hypot(LAWN[3][0] - LAWN[2][0], LAWN[3][1] - LAWN[2][1]) - .06, L = spread(far); assert.equal(L.map(l => l[0]).join(""), NAME.replaceAll(" ", ""));
  const gaps = L.slice(1).map((l, i) => l[1] - L[i][2]); gaps.forEach((g, i) => assert.ok(i === 8 || i === 15 ? g > .2 && g < .36 : g > .025 && g < .06, `${L[i][0]} to ${L[i + 1][0]}: ${g.toFixed(3)} m`));
  // (the C on the first bend, the Y on the second, as on the real wall; nothing past either end of the wall)
  for (const [i, s] of [[7, 0], [15, far]]) assert.ok(Math.abs((L[i][1] + L[i][2]) / 2 - s) < .01, L[i][0]); assert.ok(L[0][1] > -2.42 && L.at(-1)[2] < far + 5.6);
  for (const [c, [w, draw]] of Object.entries(LETTERS)) { const q = draw(w).flat(); assert.ok(Math.abs(Math.min(...q.map(p => p[0]))) < .004 && Math.abs(Math.max(...q.map(p => p[0])) - w) < .012 && Math.abs(Math.max(...q.map(p => p[1])) - .35) < .004 && Math.abs(Math.min(...q.map(p => p[1]))) < .004, `${c} doesn't fill its box`); }
  assert.ok(!["inverlo", "primary", "school"].some(k => P.school.art[k]), "no pictures of it left");
});
test("you can walk up both ramps to the school's doors", () => {
  const { at, WEST, EAST } = P.school; for (const [side, pts] of [["west", [[-13, -12], [-10.1, -9.4], [-5.2, -4.1], [-.65, -1.1], [.3, -.95], [1.6, -.75]]], ["east", [[18, -12], [13, -7.6], [6.5, -4], [3.6, -2.2], [1.8, -1.4]]]]) for (const p of along(pts.map(q => at(...q)))) assert.ok(room(...p) > .4, `${side}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`);
  for (const r of [WEST, EAST]) for (const p of r) assert.ok(!onStreet(...p, 3), p.join());
});
test("there's room to fill up at the BP, and nothing of it stands on the street", () => {
  const { at, ISLANDS, ALONG, HOUSE, ICE, STORE, RAIL } = P.bp, lane = u => [-4, 8].map(t => at(u + ALONG[0] * t, ISLANDS[0][1] + ALONG[1] * t));
  for (const [i, u] of [(ISLANDS[0][0] + ISLANDS[1][0]) / 2, (ISLANDS[1][0] + ISLANDS[2][0]) / 2, ISLANDS[2][0] + 3.5].entries()) for (const p of along(lane(u), .5)) assert.ok(room(...p) > 1.4, `lane ${i + 1}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`);
  for (const p of RAIL) assert.ok(inside(P.bp.GARDEN, ...p), `the rail's out of its garden at ${p}`); for (const r of [HOUSE, ICE, STORE]) for (const p of r) { assert.ok(!onStreet(...p, 1.5), p.join()); rings.forEach((q, i) => assert.ok(P.bp.gone(...mid(q)) || !inside(q, ...p), `${p} is in building ${i}`)); }
  assert.match(app, /globalThis\.anOwnServo = [\w. =]*!!rodAsset/); const file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]; assert.ok(read("town3d/" + file).includes("globalThis.anOwnServo||b3("), "the town still draws the one it made up");
});
// the land, off height.png: metres in the town's own heights (it draws the hills half as high again)
const land = (() => { const png = readFileSync(new URL("../town3d/height.png", import.meta.url)), wide = png.readUInt32BE(16), deep = png.readUInt32BE(20), step = png[25] === 2 ? 3 : 4, data = []; for (let at = 8; at < png.length;) { const n = png.readUInt32BE(at); if (png.toString("latin1", at + 4, at + 8) === "IDAT") data.push(png.subarray(at + 8, at + 8 + n)); at += 12 + n; }
  const raw = inflateSync(Buffer.concat(data)), row = wide * step, px = Buffer.alloc(row * deep); for (let j = 0; j < deep; j++) { const f = raw[j * (row + 1)]; for (let i = 0; i < row; i++) { const a = i >= step ? px[j * row + i - step] : 0, b = j ? px[(j - 1) * row + i] : 0, c = i >= step && j ? px[(j - 1) * row + i - step] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[j * row + i] = raw[j * (row + 1) + 1 + i] + [0, a, b, a + b >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]; } }
  const high = (i, j) => (px[j * row + i * step] << 8 | px[j * row + i * step + 1]) / 500 - 20; return (x, z) => { const u = (x + 8010.62 / 2) / 8010.62 * wide - .5, v = (z + 6882.53 / 2) / 6882.53 * deep - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return 1.5 * ((high(i, j) * (1 - a) + high(i + 1, j) * a) * (1 - b) + (high(i, j + 1) * (1 - a) + high(i + 1, j + 1) * a) * b); }; })();
const clearWay = (name, pts, wide = .4) => { for (const p of along(pts)) assert.ok(room(...p) > wide, `${name}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); };
test("the bowls club's greens lie a step below its paths, on land that's flat, and you can walk in and round them", () => {
  const { at, G, LOW, GREENS, SITE, CLUB, SHED } = P.bowls; assert.ok(G - LOW > .2 && G - LOW < .35);
  for (const [a, b, c, d] of GREENS) for (let u = a + .5; u < c; u += 1.5) for (let v = b + .5; v < d; v += 1.5) assert.ok(land(...at(u, v)) < LOW - .01, `the land comes through a green at ${u}, ${v}: ${land(...at(u, v)).toFixed(2)}`);
  for (let u = -2.5; u < 80; u += 1.5) for (let v = -4.2; v < 38.9; v += 1.5) if (inside(SITE, ...at(u, v))) assert.ok(land(...at(u, v)) < G, `the land comes through a path at ${u}, ${v}`);
  clearWay("in at the west gate", [[-8, -1.2], [-4.4, -2.2], [-3.4, -2.45], [-1.8, -2.2], [-.9, -1.15], [2, -1], [27, -1], [30, -.65], [62, -.65], [77, -.65]].map(q => at(...q))); clearWay("between the greens", [[37.8, -.65], [37.8, 36]].map(q => at(...q))); clearWay("past the shelters", [[1, 36.88], [36, 36.88]].map(q => at(...q)));
  for (const r of [CLUB, SHED]) for (const p of r) { assert.ok(!onStreet(...p, 3)); rings.forEach((q, i) => assert.ok(i === 205 || !inside(q, ...p), `${p} is in building ${i}`)); }
  assert.match(app, /globalThis\.anOwnBowls = [\w. =]*!!rodAsset/); const file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]; assert.ok(read("town3d/" + file).includes("globalThis.anOwnBowls||"), "the town still draws the one it made up");
});
test("you can walk in off the car park, through the yacht club's yard, on to its deck and out to the ramp, and down the track", () => {
  const { at, SHED, DECK, NORTH, WEST, GATES, rackRing, tower, DRIVE } = P.yacht; clearWay("the drive and the yard", [[138, -151.5], [122, -152], at(-3, 6.2), at(-.6, 6.4), at(2.2, 8.8), at(11, 10), at(19.6, 10), at(23.2, -3.5), at(23, -9.5), [93, -132], [95.5, -129]]); clearWay("the track", [[133, -150.2], [129.5, -146.7], [127.3, -144.6], [122.3, -139.5], [115.2, -132.9], [108.6, -128.4], [100.6, -127.2]]); clearWay("the deck", [[11.98, 10], [11.98, 5.2], [13.2, 4.8]].map(q => at(...q))); clearWay("the path along the bank", [[95, -129.4], [87, -129], [79.5, -127.8], [71, -126], [62, -125]]);
  assert.ok(B.T.pads.some(p => p.surfaceAt(...at(14, 5), 6) > 6.6), "the deck's a floor"); assert.ok(room(...tower(1.2, 1.2)) > .9, "there's room to stand under the tower");
  const R = [SHED, rackRing(NORTH), rackRing(WEST)]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) for (const p of R[i]) assert.ok(!inside(R[j], ...p)); const high = [...SHED, ...DECK, ...rackRing(NORTH), ...rackRing(WEST)].map(p => land(...p)); assert.ok(Math.max(...high) - Math.min(...high) < .75, `the yard runs from ${Math.min(...high).toFixed(2)} to ${Math.max(...high).toFixed(2)}`); assert.ok(Math.max(...SHED.map(p => land(...p))) < P.yacht.G);
  for (const [a, b] of Object.values(GATES)) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 3.5); const lots = read("town3d/inverloch-lots.mjs"); assert.ok(lots.includes("[129.8, -149.05, 0, 1]"), "the car park's kerb is open to the drive"); assert.ok(DRIVE.every(p => p[0] < 130));
  assert.ok(P.yacht.noPeople(100, -155) && P.yacht.noPeople(97, -133) && !P.yacht.noPeople(60, -190));
});
test("you can walk up to both of the scout hall's doors, and round to its west side", () => {
  const { at, DECK, CDS, W, L, E2, V2 } = P.scouts, mid = (DECK[0] + DECK[1]) / 2; clearWay("the glass doors", [[9, 7.7], [.55, 7.7]].map(q => at(...q))); clearWay("the timber ramp", [[4, mid], [E2 + .5, mid]].map(q => at(...q))); clearWay("the drive, from inside its gate (shut: inverloch-reilly-verge.mjs)", [[-6.4, -15.4], [-6, -11], [-9.5, -7.2], [-14.5, -3.5], [-17, 0], [-17, 13]].map(q => at(...q)));
  const R = build(false, land), y = u => R.T.pads.reduce((g, p) => p.surfaceAt(...at(u, mid), g), land(...at(u, mid))); assert.ok(y(E2 + .3) > y(DECK[2] - .2) + .1, "the ramp climbs to the door"); for (const q of [[0, 0], [-W, 0], [0, L], [E2, V2], [CDS[1], CDS[3]]]) assert.ok(!onStreet(...at(...q), 2), q.join()); assert.ok(P.scouts.noPeople(...at(-5, 5)) && !P.scouts.noPeople(...at(5, 5)));
});
test("the brigade's drive runs from the street to its three back doors, over the land all the way", () => {
  const { at, S: _, BACK, DOORS, SHED, UNITS, TOWER, END, EAST, KERB } = P.cfa, uv = (u, v) => at(u, v), R = build(false, land); assert.deepEqual(R.said, []); for (const p of along([[4.6, 82], [4.6, BACK + 1.6]].map(q => uv(...q)), .5)) assert.ok(room(...p) > 1.4, `${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); for (const [a, b] of DOORS) clearWay("a back door", [[(a + b) / 2, 30], [(a + b) / 2, BACK + .6]].map(q => uv(...q)));
  const y = (u, v) => { const q = uv(u, v), g = land(...q); return R.T.pads.reduce((h, p) => p.surfaceAt(...q, h), g); }; for (const u of [KERB + .3, 4.6, 9, 11.5]) for (let v = BACK + .3; v < 73; v += .5) { const g = land(...uv(u, v)); assert.ok(y(u, v) > g + .05 && y(u, v) < g + 1.5, `${(y(u, v) - g).toFixed(2)} m over the land at ${u}, ${v}`); assert.ok(Math.abs(y(u, v + .5) - y(u, v)) < .13, `a step at ${u}, ${v}`); }
  for (const [a, b, c, d] of [SHED, ...UNITS]) for (const q of [[a, c], [b, c], [b, d], [a, d]]) assert.ok(!onStreet(...uv(...q), 1), q.join()); assert.ok(TOWER[0] + TOWER[2] < EAST(TOWER[1]) - .5 && P.rsl.HALL.w > EAST(63) + .3); const lane = roads.filter((r, i) => town.roads[i][4] >= 0 && town.names[town.roads[i][4]] === "Bolding Place"), gap = Math.min(...lane.map(r => toLine(r.line, ...uv(4.6, END)) - r.half)); assert.ok(Math.abs(gap) < .25, `it stops ${gap.toFixed(2)} m from the edge of Bolding Place`);
  const v = s => s.match(/inverloch-abeckett-top\.mjs\?v=(\d+)/)[1]; assert.equal(v(read("town3d/inverloch-cfa.mjs")), v(app), "one copy of the front's file, not two"); assert.ok(!read("town3d/inverloch-lots.mjs").includes('name: "RSL"'), "the made-up car park's gone");
});
test("the RSL: up the ramp, up the steps, and in and out of the car park", () => {
  const { at, HALL, WING, SHED, PARK, FENCE, noPeople: keep } = P.rsl, way = (what, q) => clearWay(what, q.map(p => at(...p))), R = build(false, land); assert.deepEqual(R.said, []);
  way("the path, the arch and the ramp", [[24, 66], [24.1, 63], [24.1, 60], [24.2, 54.6]]); way("the porch steps", [[19.4, 68], [19.4, 63.2]]); way("the way in", [[48.4, 80], [48.4, 46]]); way("the way out", [[34, 48], [34, 80]]); way("across the lawn from the street", [[19, 78], [19, 70]]);
  for (const [a, b, c, d] of [[HALL.w, WING, HALL.s, HALL.n], SHED]) for (const q of [[a, c], [b, c], [b, d], [a, d]]) assert.ok(!onStreet(...at(...q), 1), q.join()); assert.ok(keep(...at(18, 55)) && keep(...at(40, 60)) && !keep(...at(19, 78)));
  assert.ok(Math.max(...PARK.map(p => p[0])) < FENCE); const { MOTEL } = P.cfa.MOTEL ? P.cfa : { MOTEL: null }; assert.ok(!MOTEL || MOTEL.mid[3] < 36.3);
});
test("behind the Warrawee and the food trucks: the drive, the ramp, and up to every counter", () => {
  const { at, SHED, HALL, WING, VAN, BEVS, BLUE, BLACK, box4, noPeople: keep } = P.warrawee, way = (what, q) => clearWay(what, q.map(p => at(...p))), R = build(false, land); assert.deepEqual(R.said, []);
  way("the drive, street to street", [[96, -5], [95.6, 20], [95.1, 48], [88.4, 56], [87.4, 80]]); way("the ramp", [[77.7, 52], [77.7, 44.6]]); way("the kebab van", [[112.6, -4.6], [112.6, 1], [111.2, 3]]); way("Bev's, along the gravel", [[120.6, 50.5], [108.4, 51], [108.4, 53.4]]); way("in from the front to the back", [[113, 0], [113, 30], [106.6, 41], [106.6, 49.4]]);
  for (const B of [SHED, HALL, WING, VAN]) for (const q of [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]]) assert.ok(!onStreet(...at(...q), 1), q.join()); for (const p of [BEVS, BLUE, BLACK].flatMap(box4)) assert.ok(!onStreet(...p, 1), p.join()); assert.ok(keep(...at(80, 40)) && keep(...at(108, 2)) && !keep(...at(113, 30)));
});
test("Bear Street: up to Bluette's door, the SES's doors, the gym and the warehouse, and every shed off the road", () => {
  const { at, BLUETTE, SES, LOTS, WORKSHOP, LEANTO, SELF15, OFFICE, MURAL, STEPS, NORTH19, SOUTH19, EAST19, NORTH15, noPeople: keep } = P.bear, way = (what, q, r) => clearWay(what, q.map(p => at(...p)), r), R = build(false, land); assert.deepEqual(R.said, []);
  way("the path past Bluette", [[88, 176], [92.8, 173.9], [100, 173.9], [130, 173]]); way("up to its door", [[108.6, 175], [108.6, 167.6]]); way("the SES's and Lots A Storage's doors", [[131, 109], [119, 109], [119, 92], [131, 92]]); way("along the cream sheds", [[60, 193], [121, 193], [121, 205.6]]); way("the gym's roller door", [[143, 178], [153, 178]]); way("the warehouse", [[143, 126.4], [153.4, 126.4]]);
  for (const B of [BLUETTE, SES, LOTS, WORKSHOP, LEANTO, SELF15, OFFICE]) for (const q of [[B[0], B[2]], [B[1], B[2]], [B[1], B[3]], [B[0], B[3]]]) assert.ok(!onStreet(...at(...q), 1.5), q.join()); assert.ok(MURAL.every(p => !onStreet(...at(...p), 2))); assert.ok(keep(...at(108, 160)) && keep(...at(110, 130)) && !keep(...at(110, 173.5)));
  // the doors: in order from the east, none over another, none across a step in the roof
  for (const L of [NORTH19, SOUTH19, NORTH15]) L.forEach(([a, b], i) => { assert.ok(b > a); if (i) assert.ok(b < L[i - 1][0], `${a} over ${L[i - 1]}`); }); for (const L of [NORTH19, SOUTH19]) for (const [a, b] of L) if (a > STEPS[8]) assert.ok(!STEPS.some(s => s > a && s < b) || L === NORTH19, `${a} to ${b} is across a step`); assert.ok(EAST19.every(([a, b]) => a > 122.8 && b < 143.9) && NORTH15.length === 14);
  // (the estate leaves these to this file, and the old café and SES shed are gone from the app)
  const e = read("town3d/inverloch-estate.mjs"), v = s => s.match(/inverloch-estate\.mjs\?v=(\d+)/)[1]; assert.equal(v(read("town3d/inverloch-bear-street.mjs")), v(app), "one copy of the estate's file, not two"); assert.ok(!/invBluetteOnBear|invSesHq/.test(app)); for (const k of ["yamaha", "lots25", "self15", "gymFront"]) assert.match(e, new RegExp(`\\n  ${k}: \\{ r: \\[[^\\]]*\\], own: true`));
});
test("the beach end of the bowls club car park: along the gravel, through the gap to the fence, and people come and go past the posts", () => {
  const { at, EDGE, POSTS, GAP, FENCE, TREE } = P.beach, way = (what, q, r) => clearWay(what, q.map(p => at(...p)), r), R = build(false, land); assert.deepEqual(R.said, []);
  way("along the gravel", [[47, 1], [47, 36]]); way("through the gap", [[46, 16.4], [51.3, 16.3]], .34); way("the track to the club's side", [[43.7, 34], [49.5, 33.7], [55, 39.4]]); assert.ok(POSTS.every(v => v < GAP[0] || v > GAP[1])); assert.ok(TREE[0] > EDGE + 6 && FENCE.every(p => p[0] > TREE[0]));
  const L = read("town3d/inverloch-lots.mjs").match(/name: "Bowls club".*/)[0], ring = JSON.parse(L.match(/ring: (\[\[.*?\]\]), rows/)[1]), u = ([x, z]) => (x - 126) * .1801 + (z + 169.8) * .9836; assert.ok(Math.abs(Math.max(...ring.map(u)) - EDGE) < .1, "the asphalt stops where the gravel starts");
});
test("the arcade's front: you can walk the footpath under its verandah and in at every door, and so do the people walking about", () => {
  const { X, WALLS, EDGE, POSTS, noPeople } = P.arcade, way = q => q.map(p => X(...p)); clearWay("the footpath", way([[20.9, 36.6], [17, 37.4], [9.5, 37.6], [5, 38.18], [-2.66, 38.17], [-9, 38.15], [-12.07, 38.2], [-15, 37.75], [-27, 37.45], [-28.8, 37.7], [-33, 38.3]]), .3); clearWay("the arcade's doors", way([[-2.66, 38.2], [-2.66, 32.4]]), .9);
  for (const [name, u, w, d] of [["TerryWhite", -30.4, 38, 34.2], ["the green door", -22.3, 38, 36.8], ["Homes & Acreage", -19.9, 38, 36.8], ["Jeminy", -14.15, 36.6, 34.6], ["Bliss", -7, 36.8, 32.5], ["Zen", 2.6, 36.8, 32.5], ["Paperplay", 9.9, 37.4, 34.6]]) clearWay(name, way([[u, w], [u, d]]), .35);
  // (every walk that comes along here keeps clear of the posts, the boards and the seats: 25 cm is a shoulder)
  const { lines } = JSON.parse(read("town3d/inverloch-walks.json")); let n = 0; for (const l of lines) { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); for (const q of along(p)) if (noPeople(...q)) { n++; assert.ok(room(...q) > .25, `someone walks ${room(...q).toFixed(2)} m off something at ${q.map(v => v.toFixed(1))}`); } } assert.ok(n > 400, String(n));
  // the block's own plain walls, there for when this file doesn't load, stand behind these all the way along
  const centre = JSON.parse(app.match(/const INV_TOWN = (\{.*\});/)[1]).b.map(b => Array.from({ length: b[2].length / 2 }, (_, i) => [-196.7827 + b[2][i * 2] * 1.0013083, -387.4197 + b[2][i * 2 + 1] * 1.0042383]));
  for (let i = 1; i < WALLS.length; i++) { const [a, b] = [WALLS[i - 1], WALLS[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; for (let k = .4; k < L - .3; k += .5) { const u = a[0] + (b[0] - a[0]) * k / L, w = a[1] + (b[1] - a[1]) * k / L; if (u > -4.9 && u < -.4) continue; assert.ok(!centre.some(r => inside(r, ...X(u + o[0] * -.03, w + o[1] * -.03))), `the plain wall comes through at ${u.toFixed(1)}, ${w.toFixed(1)}`); assert.ok(centre.some(r => inside(r, ...X(u - o[0] * .6, w - o[1] * .6))), `nothing behind the wall at ${u.toFixed(1)}, ${w.toFixed(1)}`); } }
  for (const p of [...POSTS, ...EDGE]) assert.ok(!centre.some(r => inside(r, ...X(...p))), p.join()); assert.ok(!/label:"JEMINY"|INVERLOCH GENERAL STORE/.test(app), "the made-up fronts are still there");
  const v = s => s.match(/inverloch-arcade\.mjs\?v=(\d+)/)[1]; assert.equal(v(read("town3d/inverloch-arcade-front.mjs")), v(app), "one copy of the inside's file, not two");
});
test("you can walk out of the skate park past the toilets to Reilly Street, and up the netball courts' ramp and in at their gate", () => {
  const { DOORS, GATES, SEAT, BIN, TUSSOCKS } = P.skate, out = [[5, 2.5], [8.9, -1], [8.9, -9.4], [13.6, -9.2], [27, -9.2], [31, -9.2]].map(q => park.at(...q)); clearWay("past the toilets", out, .36); for (const p of along(out)) assert.ok(!park.SOLID.some(r => inside(r, ...p) || toLine([...r, r[0]], ...p) < .36), `the park's own walls are in the way at ${park.uv(...p).map(v => v.toFixed(1))}`);
  for (let u = 27.2; u < 29; u += .3) { const [x, z] = park.at(u, -9.2), g = 15 - z * .01; assert.ok(Math.abs(Math.max(...B.T.pads.map(p => p.surfaceAt(x, z, g))) - g - .25) < .02, `the concrete out to the footpath is a floor at ${u}`); }
  const apart = L => [...L].sort((a, b) => a[0] - b[0]).forEach((d, i, D) => { assert.ok(d[1] > d[0] && d[0] >= park.AWNING.v0 && d[1] <= -2.74); if (i) assert.ok(d[0] >= D[i - 1][1] - .05, `${d} over ${D[i - 1]}`); }); apart([...DOORS, ...GATES]);  // (a gate folded back can lie over the edge of a frame)
  assert.ok(SEAT.v0 > park.SIDE[0] && SEAT.u1 < park.BAY, "the seat's in the bay"); assert.ok(BIN[0] - .3 > park.STREET && !onStreet(...park.at(...BIN), .5) && BIN[1] - .45 > park.SIDE[1] + 2, "the bin's on the concrete, out of the way"); for (const [v, r] of TUSSOCKS) assert.ok(v - r * .5 > park.BLOCK.s - .1 && v + r * .5 < park.BLOCK.n + .1); for (let i = 1; i < TUSSOCKS.length; i++) assert.ok(TUSSOCKS[i][0] - TUSSOCKS[i - 1][0] > .8);
  const n = P.netball.at; clearWay("the ramp, and along behind the seats' edge", [[-23.8, -21], [-21.7, -22.3], [-19.17, -20.62], [19, -20.62]].map(q => n(...q)), .34); clearWay("in at the gate", [[-24, 18], [-22.8, 22.8], [-18, 22.8], [-10, 21.6], [18, 21.4]].map(q => n(...q))); clearWay("round the pavilion", [[-23.5, 10.9], [-28, 11], [-34.5, 10.5], [-35, 0], [-34.5, -9.6], [-28, -9.8], [-22, -10]].map(q => n(...q)), .36);
  assert.doesNotMatch(read("town3d/inverloch-skate-corner.mjs").replace(/^\/\/.*$/gm, ""), /\d{4} \d{3,4}\b|www\.|\.com|shire|council/i, "no numbers to ring, web addresses or badges on the signs");
});
test("the skate park's letters stand on its own wall in the town, and what the weather view has round them isn't there twice", () => {
  assert.match(app, /if \(skateAsset\?\.baseOf\) T\.skateBase = skateAsset\.baseOf\(m\)/); assert.match(app, /o\.userData\.weatherOnly && T\.skateBase != null/); assert.match(app, /T\.skateBase != null \? T\.skateBase \+ 0\.93/);
  const v = s => s.match(/inverloch-skate-park\.mjs\?v=(\d+)/)[1]; assert.equal(v(read("town3d/inverloch-skate-corner.mjs")), v(app), "one copy of the park's file, not two");
  // (Ash, 25 December 2026: "Fix fence blocking skate park sign". Metres out from the wall's face, to the street: the letters, their backs, then the front of the posts)
  const i = app.indexOf("new THREE.ExtrudeGeometry(traced"), [front, back] = [...app.slice(i, app.indexOf("their backs are crimson", i)).matchAll(/\(at\(s0, (-?[\d.]+)\)\)/g)].map(m => +m[1]), park3 = read("town3d/inverloch-skate-park.mjs"), post = -park3.match(/stake\(E - ([\d.]+), v, \.65, 2\.17\)/)[1] + +park3.match(/stake = \(u, v, h0, h1, r = ([\d.]+)\)/)[1];
  assert.ok(front > back && back - post > .01 && back - post < .05, `the letters' backs are ${((back - post) * 100).toFixed(1)} cm in front of the fence's posts`); assert.ok(Math.abs(front + .05) > .01, "and their faces aren't level with the wall's");
});
test("the app loads them, and has the old ones to fall back on", () => { assert.match(app, /inverloch-rods-list\.mjs\?v=\d+/); assert.match(app, /anOwnChurch = globalThis\.anOwnInlet = !!rodAsset/); assert.match(app, /if \(!globalThis\.anOwnChurch\) pave/); const l = read("town3d/inverloch-rods-list.mjs"); for (const k of Object.keys(P)) assert.match(l, new RegExp(`import \\* as ${k} from "\\./inverloch-[\\w-]+\\.mjs\\?v=\\d+"`)); });

test("Ramsey Boulevard's shops: who's there now, each on its own stretch of the row, and the old row only if this can't load", () => {
  const R = P.ramsey, shops = read("town3d/inverloch-shops.mjs"); assert.ok(R); assert.ok(!/n: "Hotondo Homes"/.test(shops)); assert.match(shops, /n: "Mind Body Day Spa"[^\n]*2 Ramsey Boulevard/);
  assert.match(app, /globalThis\.anOwnRamsey = !!rodAsset\?\.PLACES\?\.ramsey/); assert.match(app, /if \(globalThis\.anOwnRamsey\) ROWS\.shift\(\)/); assert.match(app, /if \(!globalThis\.anOwnRamsey\) hotel\.label\(door/);
});
// Ash, 25 December 2026, with two photos of the Thirsty Camel: "More detail plz"
test("the bottle shop's drive is open from the street to the yard, wide enough for a car, and you can walk along under the verandah", () => {
  const { at, uo, BODY, DRIVE_END, outline, noPeople } = P.shop, pub = outline(-114.8, -309.2), ring = r => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]]), R = ring(pub);
  for (const p of along([at(-2, 6), at(-2, -17.5), [-122.7, -313.6], [-125.6, -310.7]], .5)) { assert.ok(room(...p) > 1.25, `${room(...p).toFixed(2)} m at ${uo(...p).map(v => v.toFixed(1))}`); assert.ok(!inside(R, ...p), "the pub's still in the drive"); }
  clearWay("the footpath", [[24.5, 1.4], [3.6, 1.3], [1, 1.1], [-3, 1.2], [-9, 1.4]].map(q => at(...q)), .4); clearWay("the doors", [at(3.7, 2.2), at(3.7, .45)], .4);
  for (const p of [...BODY, ...DRIVE_END]) assert.ok(!onStreet(...p, 2), p.join()); const { lines } = JSON.parse(read("town3d/inverloch-walks.json")); let n = 0; for (const l of lines) { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); for (const q of along(p)) { const [u, o] = uo(...q); if (u > -7 && u < 18 && o > -1 && o < 3.3) { n++; assert.ok(room(...q) > .25, `someone walks ${room(...q).toFixed(2)} m off something at ${u.toFixed(1)}, ${o.toFixed(1)}`); } } } assert.ok(n > 50, String(n)); assert.ok(noPeople(...at(-3, -5)) && !noPeople(...at(-3, 1.2)));
});
test("the pub keeps the rest of its building, its middle and its colour, and no car parks across the drive", () => {
  const { outline, BODY } = P.shop, old = rings[9], c = mid(old), q = outline(...c); assert.ok(q && !outline(c[0] + 3, c[1]) && rings.filter(r => outline(...mid(r))).length === 1); const R = Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2], q[i * 2 + 1]]);
  assert.ok(Math.hypot(...mid(R).map((v, i) => v - [-114.8, -309.2][i])) < 1.9, "the model goes by its corners' middle to give it no awning"); for (const p of [[-95, -315], [-105, -290], [-122, -275]]) assert.ok(inside(R, ...p) && inside(old, ...p)); for (const p of BODY.slice(1, 3)) assert.ok(!inside(R, ...p));
  const file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]; assert.ok(read("town3d/" + file).includes("globalThis.anOutline?.(w,S)")); assert.match(app, /globalThis\.anOutline = rodAsset\?\.outline/); assert.match(app, /bayRun\(49, 75, 6\.4, 1\)/); assert.match(app, /shopDrive\(x\)/);
});
// Ash, 26 December 2026: "Redo beach cafe in Inverloch", "Beach box cafe"
test("Beach Box Cafe: in off the footpath, up the ramp and round the tables on the deck, down the lane, and past its screens along the footpath", () => {
  const { at, hall, from, HALL, WING, HOUSE, SCREENS, TREES, FRONT, WAY, noPeople } = P.beachBox, up = hall((WAY[0] + WAY[1]) / 2 + .2, -1.9);
  clearWay("the ramp", [at(-1, 4.2), at(-.4, 1.6), at(1.3, .9), at(1.7, .1), up, hall(-3.9, -.6)], .3); clearWay("the deck", [hall(-3.9, -.45), hall(-2.4, -.2), hall(-.4, -.3)], .2); clearWay("the lane", [at(-1.8, 4.2), at(-1.8, 0), hall(-7.4, 3), hall(-7.4, 12)], .4); clearWay("in behind the screens", [at(-.4, 1.4), at(1, 1), at(8.2, 1)], .25);
  for (const r of [HALL, WING, HOUSE]) for (const p of r) { assert.ok(!onStreet(...p, 2), p.join()); for (const [i, q] of rings.entries()) assert.ok(i === 225 || !inside(q, ...p), `it stands in building ${i} at ${p}`); }
  for (const t of [...SCREENS.map(q => at(...q)), ...TREES]) assert.ok(!onStreet(...t), `${t} is on the road`);
  // (nobody made up walks through it: 25 cm is a shoulder)
  const { lines } = JSON.parse(read("town3d/inverloch-walks.json")); let n = 0; for (const l of lines) { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); for (const q of along(p)) { const [s, o] = from(...q); if (s > -6 && s < 14 && o > -20 && o < 5.2) { n++; assert.ok(room(...q) > .25, `someone walks ${room(...q).toFixed(2)} m off something at ${s.toFixed(1)}, ${o.toFixed(1)}`); } } }
  assert.ok(noPeople(...hall(0, 5)) && noPeople(...at(4, 3)) && !noPeople(...at(-2, 4)));
  // its card is on its own front, and the shops next door have their building behind them (it was a tenth of its size, out in the inlet)
  const card = read("town3d/inverloch-shops.mjs").match(/n: "Beach Box Cafe"[^\n]*f: \[([-\d., ]+)\]/)[1].split(",").map(Number); for (const [k, p] of [at(0), at(FRONT)].entries()) assert.ok(Math.hypot(card[k * 2] - p[0], card[k * 2 + 1] - p[1]) < .2);
  assert.match(app, /globalThis\.anOutline = rodAsset\?\.outline \? \(x, z\) => rodAsset\.outline\(x, z\)\?\.map\(v => v \* 10\)/); assert.match(app, /anOwnBeachBox = !!rodAsset\?\.PLACES\?\.beachBox/); console.log("walks past the cafe:", n);
});
test("the police station: up to the door from either street, in off Bayview Avenue to the gate, the shelter clear of the drive, and nothing of the yard behind", () => {
  const { at, GATE, FENCE, FOYER, SCREEN, ARC, noPeople } = P.police, way = (what, q, r) => clearWay(what, q.map(p => at(...p)), r), R = build(false, land); assert.deepEqual(R.said, []);
  way("from the corner to the door", [[-3, -5], [-1.6, -3], [-1.3, 1], [-1.2, 4.3]], .3); way("along Bayview Avenue", [[-8, -6.6], [22, -6.6]], .4); way("the side street's path", [[-5.2, -5], [-5.2, 26]], .4); way("in to the gate", [[20.2, -12], [20.4, -4], [19.6, 4.2]], 1.1);
  assert.ok(ARC.every((p, i) => !i || p[0] < ARC[i - 1][0])); assert.ok(ARC[0][0] > FOYER[2] && ARC.at(-1)[0] < SCREEN); assert.ok(noPeople(...at(5, 5)) && !noPeople(...at(5, -6.6)));
  const [, x, z] = read("town3d/bayview-coach-shelters.mjs").match(/north: \{ x: (-?[\d.]+), z: (-?[\d.]+)/).map(Number), [dx, dz] = [x - at(0, 0)[0], z - at(0, 0)[1]], a = dx * Math.cos(.1309) + dz * Math.sin(.1309); assert.ok(a + 2 < 17 && a - 2 > 6, `the shelter's ${a.toFixed(1)} m along`);
  assert.ok(!/oliceForecourt/.test(app)); assert.doesNotMatch(read("town3d/inverloch-police.mjs").replace(/\/\/.*/g, ""), /camera|alarm|antenna|keypad/i); assert.ok(FENCE > 5 && GATE[1] - GATE[0] > 3); });

// Rod's photos, 14 December 2026
// (its barbecue shed and the coloured fence: tools/test-inverloch-bbq-shed.mjs)
test("Rainbow Park: you can walk round the playground, nothing's in the same space, and the made-up one is gone", () => {
  const { play, stop, BARK, SWING, NET, BASKET, PODS, RIDE, SPRING, BBQ, TABLES, SEATS, BINS, STOPS } = P.rainbow;
  clearWay("round the bark", [[-99.6, -207.4], [-93.6, -194], [-105.1, -185.2], [-112.6, -180.8]], .4); clearWay("under the bridge's side", [[1.7, 2.6], [4.4, 1.8]].map(q => play(...q)), .2);
  for (const q of [play(0, 0), play(5.5, -3.3), play(-1.4, -3.7), play(2.15, 3.55), ...SWING, NET, BASKET, ...PODS, RIDE, SPRING]) assert.ok(inside(BARK, ...q), `${q} is off the bark`);
  for (const q of [BBQ, ...TABLES, ...SEATS, ...BINS]) assert.ok(!inside(BARK, ...q), `${q} is on the bark`);
  const paths = roads.filter(r => r.kind > 3); for (const q of [...BARK, ...TABLES, ...SEATS, ...BINS, BBQ, ...STOPS.flatMap((s, i) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => stop(i, a * s.long, b * s.deep)))]) assert.ok(!onStreet(q[0], q[1], .5) && !paths.some(r => toLine(r.line, q[0], q[1]) < r.half), `${q.slice(0, 2)} is on a path`);
  const others = Object.entries(P).filter(([n]) => n !== "rainbow"); for (const [n] of others) delete P[n]; try { for (const small of [false, true]) assert.deepEqual(fights(build(small).parts), []); } finally { const own = P.rainbow; delete P.rainbow; Object.assign(P, Object.fromEntries(others), { rainbow: own }); }
  assert.match(app, /globalThis\.anOwnRainbow = !!rodAsset/); const file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0], model = read("town3d/" + file); assert.equal(model.split("globalThis.anOwnRainbow").length - 1, 2);
});

// Rod's photos, 14 December 2026: the rest of them
test("Ramsey Boulevard's houses stand on their own blocks, and the gums, the log and the lawn keep off the roads", () => {
  const { at, LOTS, HOUSES, TREES, LOGS, VERGE } = P.point, roomy = (x, z, more = 0) => roads.every(r => toLine(r.line, x, z) > r.half + more);
  for (const [n, [a, b, c, d]] of Object.entries(HOUSES)) { const i = LOTS.findIndex((s, i) => a >= s && a < LOTS[i + 1]); assert.ok(b <= LOTS[i + 1] && c > .5 && d < 21, n); for (const q of [at(a, c), at(b, c), at(b, d), at(a, d)]) assert.ok(roomy(...q, .8), `${n} at ${q}`); }
  for (const q of [...TREES.map(t => at(t[0], t[1])), ...LOGS.flat()]) assert.ok(roomy(...q, .15), `${q} is on a road or a path`); for (const q of VERGE) assert.ok(roomy(...at(...q)), `the lawn's on a path at ${at(...q)}`);
  // (the one on the corner of Venus Street is where its roof is on the aerial photo: its two ends along the boulevard)
  { const [a, b, c] = HOUSES.corner; for (const [q, real] of [[at(a, c), [-355.2, 81]], [at(b, c), [-366.5, 97.7]]]) assert.ok(Math.hypot(q[0] - real[0], q[1] - real[1]) < 1.2, `${q.map(v => v.toFixed(1))}, not ${real}`); }
  // (Pensioners Point, across the road, has a test of its own: test-inverloch-pensioners.mjs)
  const others = Object.entries(P).filter(([n]) => n !== "point"); for (const [n] of others) delete P[n]; try { for (const small of [false, true]) assert.deepEqual(fights(build(small).parts), []); } finally { const own = P.point; delete P.point; Object.assign(P, Object.fromEntries(others), { point: own }); }
});
