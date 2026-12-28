// Moorooka's car parks (town3d/moorooka-lots.mjs, laid out by tools/moorooka/lots.py). Moorooka's, but only names that start like this are run
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOTS, GROUND, LAID, HIGH, BED, inside, install } from "../town3d/moorooka-lots.mjs";
import { KIT } from "../town3d/moorooka-strip.mjs";
import { fights } from "./flicker/planes.mjs";

const file = p => new URL("../" + p, import.meta.url), app = readFileSync(file("app.html"), "utf8"), town = JSON.parse(readFileSync(file("town3d/moorooka/town.json"), "utf8"));
const list = (key, n) => { const b = Buffer.from(town[key], "base64"), a = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return Array.from({ length: a.length / n }, (_, i) => [...a.subarray(i * n, i * n + n)]); };
const every = (a, n) => Array.from({ length: (a || []).length / n }, (_, i) => a.slice(i * n, i * n + n)), pairs = a => every(a, 2);
// a box l long and w wide at x, z, pointing `deg` (0 south, 90 east), shrunk by `less` all round
const boxed = (x, z, deg, l, w, less = 0) => { const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), u = l / 2 - less, v = w / 2 - less; return [[u, v], [u, -v], [-u, -v], [-u, v]].map(([f, r]) => [x + s * f + c * r, z + c * f - s * r]); };
const apart = (P, Q) => [P, Q].some(R => R.some((p, i) => { const q = R[(i + 1) % R.length], nx = -(q[1] - p[1]), nz = q[0] - p[0], d = T => T.map(t => t[0] * nx + t[1] * nz), a = d(P), b = d(Q); return Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a); }));  // (both have to bulge outwards)
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const WIDTH = 2.4, bays = LOTS.flatMap(L => every(L.bays, 5).map(([x, z, deg, long, kind]) => ({ L, x, z, deg, long, kind })));
const cars = list("cars", 4).map(([x, z, h], i) => ({ i, x: x / 4, z: z / 4, deg: h / 10 }));

test("every bay is a bay: a car fits, off its neighbours, the gardens and the kerbs", () => {
  assert.ok(LOTS.length >= 12 && bays.length > 150, `${LOTS.length} car parks, ${bays.length} bays`);
  for (const b of bays) { const P = boxed(b.x, b.z, b.deg, b.long, WIDTH, .15), at = `${b.L.name}: the bay at ${b.x}, ${b.z}`; assert.ok(b.kind === 2 || (b.long > 4.5 && b.long < (b.kind === 3 ? 7.2 : 6.5)), `${at} is ${b.long} m long`);
    for (const o of bays) if (o !== b && b.kind !== 2 && o.kind !== 2 && Math.hypot(o.x - b.x, o.z - b.z) < 7.2) assert.ok(apart(P, boxed(o.x, o.z, o.deg, o.long, WIDTH, .15)), `${at} is over the one at ${o.x}, ${o.z}`);
    for (const g of b.L.beds) { const R = pairs(g.ring); assert.ok(!P.some(p => inside(R, ...p)) && !R.some(p => inside(P, ...p)), `${at} is in a garden`); }
    for (const [, ...k] of b.L.kerbs) { const R = pairs(k); for (let i = 0; i + 1 < R.length; i++) for (const t of [0, .25, .5, .75, 1]) assert.ok(!inside(P, R[i][0] + (R[i + 1][0] - R[i][0]) * t, R[i][1] + (R[i + 1][1] - R[i][1]) * t), `${at} has a kerb through it`); }
    for (const [x, z] of pairs(b.L.posts)) assert.ok(!inside(P, x, z), `${at} is on a post`); }
});

test("each has somewhere to drive in, an accessible bay unless it's tiny, and says what it was laid out from", () => {
  for (const L of LOTS) { assert.match(L.from, /^(picture|rule)$/, L.name); const own = bays.filter(b => b.L === L); assert.ok(own.length < 8 || own.some(b => b.kind === 1), `${L.name} has an accessible bay`); assert.equal(every(L.signs, 3).length, own.filter(b => b.kind === 1).length, `${L.name}: a sign in each`);
    // 5.5 m behind each bay with nothing planted, kerbed or parked in it (the tool asks for 5.8), or what the pictures show where that's less (clear). Not a striped one (2), those end to end along a
    // wall (3), that you pull into from beside them, or where cars stand with nothing painted (4)
    for (const b of own) { if (b.kind > 1) continue; const a = b.deg * Math.PI / 180, room = Math.min(5.5, (L.clear ?? 5.8) - .3), far = b.long / 2 + room / 2, P = boxed(b.x - Math.sin(a) * far, b.z - Math.cos(a) * far, b.deg, room, 1.9);
      for (const g of L.beds) { const R = pairs(g.ring); assert.ok(!P.some(p => inside(R, ...p)) && !R.some(p => inside(P, ...p)), `${L.name}: a garden right behind the bay at ${b.x}, ${b.z}`); }
      for (const o of own) if (o !== b) assert.ok(!inside(P, o.x, o.z), `${L.name}: the bay at ${o.x}, ${o.z} is right behind the one at ${b.x}, ${b.z}`); } }
});

test("the town's cars are parked in them: none on a line, a kerb or a garden, and the accessible bays kept free (run tools/moorooka/lots.py --cars after moving any)", () => {
  const parked = new Map(); for (const c of cars) for (const L of LOTS) { if (Math.hypot(L.at[0] - c.x, L.at[1] - c.z) > 60) continue; const P = boxed(c.x, c.z, c.deg, 4.4, 1.76), at = `${L.name}: car ${c.i} at ${c.x}, ${c.z}`;
    for (const g of L.beds) { const R = pairs(g.ring); assert.ok(!P.some(p => inside(R, ...p)) && !R.some(p => inside(P, ...p)), `${at} is in a garden`); }
    for (const [, ...k] of L.kerbs) { const R = pairs(k); for (let i = 0; i + 1 < R.length; i++) { const n = Math.ceil(Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]) / .4); for (let j = 0; j <= n; j++) assert.ok(!inside(P, R[i][0] + (R[i + 1][0] - R[i][0]) * j / n, R[i][1] + (R[i + 1][1] - R[i][1]) * j / n), `${at} is on a kerb`); } }
    for (const [x0, z0, x1, z1] of [...every(L.lines, 4), ...every(L.gold, 5)]) for (let j = 0; j <= 10; j++) assert.ok(!inside(P, x0 + (x1 - x0) * j / 10, z0 + (z1 - z0) * j / 10), `${at} is on a line`);
    const b = bays.filter(b => b.L === L && Math.hypot(b.x - c.x, b.z - c.z) < 1.2)[0]; if (!b) continue; assert.ok(b.kind !== 1 && b.kind !== 2, `${at} is in a bay kept free`); const turn = Math.abs(((c.deg - b.deg) % 180 + 180) % 180); assert.ok(Math.min(turn, 180 - turn) < 3, `${at} is crooked`); parked.set(b, (parked.get(b) || 0) + 1); }
  for (const [b, n] of parked) assert.equal(n, 1, `${b.L.name}: ${n} cars in the bay at ${b.x}, ${b.z}`); for (const L of LOTS) assert.ok(bays.filter(b => b.L === L && parked.has(b)).length >= 1, `${L.name} has cars in it`);
});

// the ground as the model has it: heights on its own grid (GROUND), two flat triangles in each square, or in every two by two of them (mesh 2, a phone's); here bumpier than any real car park (`rough`,
// from top to bottom in metres)
const bumpy = (mesh, rough = .3) => { const y = (a, b) => 20 + a * .022 * mesh - b * .014 * mesh + (Math.abs(Math.sin(a * mesh * 12.9898 + b * mesh * 78.233) * 43758.5453) % 1 - .5) * rough; return (x, z) => { const u = (x - GROUND[0]) / GROUND[2] / mesh, v = (z - GROUND[1]) / GROUND[3] / mesh, a = Math.floor(u), b = Math.floor(v), o = u - a, l = v - b, h = y(a, b), f = y(a + 1, b), g = y(a, b + 1), e = y(a + 1, b + 1); return o + l <= 1 ? h + (f - h) * o + (g - h) * l : e + (g - e) * (1 - o) + (f - e) * (1 - l); }; };
// (three.js's own way of cutting a shape into triangles isn't in the repo: this does the same job for the test)
class Vector2 { constructor(x, y) { this.x = x; this.y = y; } }
const triangulateShape = P => { const Q = P.map((_, i) => i), out = [], X = (a, b, c) => (P[b].x - P[a].x) * (P[c].y - P[a].y) - (P[b].y - P[a].y) * (P[c].x - P[a].x), k = Math.sign(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p.x * q.y - q.x * p.y; }, 0));
  for (let n = 0; Q.length > 2 && n < 999; n++) for (let i = 0; i < Q.length; i++) { const a = Q[(i + Q.length - 1) % Q.length], b = Q[i], c = Q[(i + 1) % Q.length]; if (X(a, b, c) * k <= 1e-9 || Q.some(p => p !== a && p !== b && p !== c && X(a, b, p) * k > 0 && X(b, c, p) * k > 0 && X(c, a, p) * k > 0)) { if (Q.length === 3) { Q.length = 0; break; } continue; } out.push([a, b, c]); Q.splice(i, 1); break; } return out; };
const THREE = { Vector2, ShapeUtils: { triangulateShape } }, ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const built = ground => { const got = [], said = [], warn = console.warn; let gone = 0; console.warn = (...a) => said.push(a.join(" ")); const m = { groundAt: ground, addParts: p => { got.push(...p); return { remove: () => gone++ }; } }, q = install({}, m, { THREE, kit: KIT }); console.warn = warn; assert.deepEqual(said, []); return { got, q, m, gone: () => gone }; };

test("each is one thing to draw, with no pictures, and they're light", () => {
  const { got } = built(bumpy(1, .1)); assert.equal(got.length, LOTS.length); let n = 0; for (const p of got) { assert.ok(!p.map); n += p.positions.length / 9; for (const a of [p.positions, p.normals, p.colors]) for (const v of a) assert.ok(Number.isFinite(v)); } assert.ok(n > 4000 && n < 20000, `${n} triangles`);
});

test("nothing painted or laid sinks into the ground, on a phone's or a computer's", () => {
  for (const mesh of [1, 2]) { const g = bumpy(mesh), { got } = built(g); got.forEach((p, k) => { const P = p.positions, N = p.normals; for (let i = 0; i < P.length; i += 9) { if (N[i + 1] < .97) continue; for (const w of [[1 / 3, 1 / 3, 1 / 3], [.5, .5, 0], [0, .5, .5], [.5, 0, .5]]) { const [x, y, z] = [0, 1, 2].map(c => P[i + c] * w[0] + P[i + 3 + c] * w[1] + P[i + 6 + c] * w[2]); assert.ok(y - g(x, z) > .004, `${LOTS[k].name}: ${((y - g(x, z)) * 1000).toFixed(0)} mm at ${x.toFixed(1)}, ${z.toFixed(1)}`); } } }); }
});

test("no two surfaces share a spot, and flicker", () => {
  for (const mesh of [1, 2]) assert.deepEqual(fights(built(bumpy(mesh)).got).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []);
});

test("you stand on the kerbs, the gardens and the concrete, and it's flat in a bay; it's drawn again when the ground changes, and only then", () => {
  let g = bumpy(2); const { got, q, gone } = built((x, z) => g(x, z)), up = (x, z) => q.floor(x, z, g(x, z)) - g(x, z);
  for (const L of LOTS) { for (const b of L.beds) { const R = pairs(b.soil[0]), c = [R.reduce((t, p) => t + p[0], 0) / R.length, R.reduce((t, p) => t + p[1], 0) / R.length]; assert.ok(Math.abs(up(...c) - (b.path ? HIGH : BED)) < .001, `${L.name}: ${up(...c)}`); }
    for (const [, ...k] of L.kerbs) { const [a, b] = pairs(k), l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = [(a[0] + b[0]) / 2 - (b[1] - a[1]) / l * .08, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l * .08]; assert.ok(up(...p) > .09, `${L.name}: on the kerb at ${p}`); } }
  for (const b of bays) assert.ok([0, .03].some(h => Math.abs(up(b.x, b.z) - h) < 1e-6), `${b.L.name}: flat in the bay at ${b.x}, ${b.z}`);  // (.03: on concrete) assert.equal(q.floor(0, 0, 7), 7);
  const solid = []; q.walls({ polygon: p => solid.push(p) }); assert.ok(solid.length > 10); for (const p of solid) for (const v of p.flat()) assert.ok(Number.isFinite(v)); for (const b of bays) assert.ok(!solid.some(p => p.some(c => seg(...c, [b.x - .1, b.z], [b.x + .1, b.z]) < 1)), "nothing solid in a bay");
  q.swapped(); assert.equal(gone(), 0); g = bumpy(1); q.swapped(); assert.equal(gone(), 1); assert.equal(got.length, LOTS.length * 2); q.remove(); assert.equal(gone(), 2); assert.equal(q.piece, "moorooka-lots.mjs");
});

test("the app loads it, and its numbers are where the tool writes them", () => {
  assert.equal([...app.matchAll(/"moorooka-lots\.mjs\?v=\d+"/g)].length, 1); const code = readFileSync(file("town3d/moorooka-lots.mjs"), "utf8"); assert.ok(code.indexOf("// ---- written by tools/moorooka/lots.py, from here\n") < code.indexOf("export const LOTS = [") && code.indexOf("export const LOTS = [") < code.indexOf("// ---- to here\n"));
});

test("pieces of concrete side by side meet, and so do pieces of bitumen: no gap for the ground to show through", () => {
  // along the join of two pieces, both have the same corners: a side that only one triangle has is on the outside of what's laid, not a join
  const { got } = built(bumpy(1)), hue = LAID.map(h => KIT.rgb(h)); let n = 0; LOTS.forEach((L, k) => { const P = got[k].positions, C = got[k].colors, key = i => [0, 1, 2].map(c => P[i + c].toFixed(2)).join();
    for (const kinds of [[0, 1, 2, 3, 4], [5, 6]]) { const rings = (L.slabs || []).filter(q => kinds.includes(q[0])).map(([, ...q]) => pairs(q)), sides = new Map(); if (!rings.length) continue;
      for (let i = 0; i < P.length; i += 9) { if (!kinds.some(h => hue[h].every((c, j) => Math.abs(C[i + j] - c) < 1e-4))) continue; n++; for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) { const p = [key(i + a), key(i + b)].sort().join("|"); sides.set(p, (sides.get(p) || 0) + 1); } }
      for (const [p, c] of sides) { if (c !== 1) continue; const [a, b] = p.split("|").map(q => { const [x, , z] = q.split(",").map(Number); return [x, z]; }), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], on = rings.filter(R => [a, m, b].every(q => R.some((p, i) => seg(...q, p, R[(i + 1) % R.length]) < .02))).length; assert.ok(on < 2 || Math.hypot(a[0] - b[0], a[1] - b[1]) < .03, `${L.name}: a gap at ${m.map(v => v.toFixed(1))}`); } } });
  assert.ok(n > 4000, `${n} triangles of it`);
});

test("it's cut along the ground's own creases, so it lies flat: the grid it goes by is the model's", () => {
  // (the model's heights start half a square in from the town's corner, in height.png's own squares)
  const png = readFileSync(file("town3d/moorooka/height.png")), size = [png.readUInt32BE(16), png.readUInt32BE(20)]; town.meta.size.forEach((s, i) => { assert.ok(Math.abs(GROUND[2 + i] - s / size[i]) < 1e-4); assert.ok(Math.abs(GROUND[i] + s / 2 - s / size[i] / 2) < 1e-4); });
  // what's painted or laid is never more than a centimetre off where it's meant to be, wherever the ground bends
  const g = bumpy(1), { got } = built(g), most = Math.max(...got.map(p => { let worst = 0; for (let i = 0; i < p.positions.length; i += 9) { if (p.normals[i + 1] < .97) continue; const q = [0, 1, 2].map(k => p.positions[i + k * 3 + 1] - g(p.positions[i + k * 3], p.positions[i + k * 3 + 2])); if (Math.max(...q) - Math.min(...q) > .002 || q[0] > .064) continue; const [x, y, z] = [0, 1, 2].map(c => (p.positions[i + c] + p.positions[i + 3 + c] + p.positions[i + 6 + c]) / 3); worst = Math.max(worst, Math.abs(y - g(x, z) - q[0])); } return worst; })); assert.ok(most < .011, `${(most * 1000).toFixed(0)} mm`);
});
