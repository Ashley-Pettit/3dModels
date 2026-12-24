// Moorooka's skate park, half courts, dog park and Stimpson Park (town3d/moorooka-skate.mjs): what could break without anybody noticing
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KIT } from "../town3d/moorooka-strip.mjs";
import { ARCH, BANK, NO_FENCES, YARDS, cut, gone, install, lie, ownTree } from "../town3d/moorooka-skate.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/moorooka/town.json"));
const i16 = s => { const b = Buffer.from(s, "base64"); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - b.length % 2)); };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "canvas" ? { width: 64, height: 64 } : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
// put down on level ground, and on ground that slopes and rolls like the model's
const down = land => { const T = {}, polys = []; let parts = [], more = null; const P = install(T, { groundAt: land, addParts: L => (parts = L, { remove() {} }), setMore: e => more = e }, { kit: KIT }); P.walls({ polygon: p => polys.push(p) }); return { P, T, parts, polys, more, land, y: (x, z) => P.floor(x, z, land(x, z)) }; };
const level = down(() => 8), hilly = down((x, z) => 9 + (x + 1090) * 0.028 - (z - 925) * 0.02 + Math.sin(x / 7) * 0.12 + Math.cos(z / 6) * 0.1);
const slab = (a, b) => level.y(a - 1090, b + 925) - 8.045;  // over the skate park's floor, in metres from its middle

test("it's all drawn, and it's light: under 10,000 triangles and a quarter of a 1024 picture a place", () => {
  for (const { parts } of [level, hilly]) { let tris = 0, px = 0; for (const p of parts) { assert.ok(p.positions.length && p.positions.every(Number.isFinite)); if (p.uvs) assert.equal(p.uvs.length / 2, p.positions.length / 3); tris += p.positions.length / 9; if (p.map) px += p.map.width * p.map.height; }
    assert.ok(tris > 8000 && tris < 10000, `${tris} triangles`); assert.ok(px <= 1024 * 512, `${px} pixels`); assert.ok(parts.length <= 9, `${parts.length} draws`); }
});
test("the ramps are as high as they measured", () => {
  for (const [a, b, want] of [[-8.4, 4.6, 1.21], [0.1, -3.6, 0.47], [9, 2.7, 0.39], [5.95, -10.55, 0.89], [3, -13, 0.79], [2, 4, 0], [-4, -7, 0], [-10.4, -2.5, 0.17], [-12.9, -2.5, 0.79], [-6.6, 9, 1.04]]) assert.ok(Math.abs(slab(a, b) - want) < 0.04, `(${a}, ${b}): ${slab(a, b).toFixed(2)} m, not ${want}`);
  for (const r of BANK) assert.ok(r[4] >= 0 && r[4] < 0.92 && Math.hypot(r[2] - r[0], r[3] - r[1]) < 2.3);
});
test("no holes in the slab, nothing of the ground through it, and no step higher than the ones you can see", () => {
  const O = [...BANK.map(r => [r[5], r[6]]), [7.75, 9.12], [-3.24, 6.56], [-1, 15], [-7.54, 8.02], [-11.11, 4.22], [-13.1, -0.76], [-12.4, -4.75], [-8.6, -9.35]]; let big = 0;
  for (const t of [level, hilly]) for (let a = -13.4; a < 14.6; a += 0.1) for (let b = -14.2; b < 15.2; b += 0.4) if (inside(O, a, b)) { const x = a - 1090, z = b + 925, y = t.P.floor(x, z, -99); assert.ok(y > -9, `a hole at (${a.toFixed(1)}, ${b.toFixed(1)})`); assert.ok(y > t.land(x, z), `the ground's through it at (${a.toFixed(1)}, ${b.toFixed(1)})`); if (inside(O, a + 0.1, b)) big = Math.max(big, Math.abs(t.P.floor(x + 0.1, z, -99) - y)); }
  assert.ok(big < 0.45, `a step of ${big.toFixed(2)} m`);
});
test("no thin spikes in the floor, and the south steps stand as high over the paving as they measured, whatever the ground does", () => {
  // (a phone reads the ground every 10 m, so it can fall half a metre further from the slab: the paving has to stay up beside the steps)
  for (const t of [level, hilly]) { const f = (x, z) => t.y(x - 1090, z + 925); for (let b = -16; b < 19; b += 0.1) for (let a = -16; a < 21; a += 0.02) { if (a > 7 && a < 10.9 && b > 1 && b < 4.5) continue; const m = f(a, b); if (m > f(a - 0.08, b) + 0.12 && m > f(a + 0.08, b) + 0.12) assert.fail(`a spike at (${a.toFixed(2)}, ${b.toFixed(1)})`); }  // (but for the low box's own corners)
    for (const [a, b] of [[-3.24, 8.2], [-2.48, 9.63], [-1.96, 10.7], [-1.5, 11.83], [-1.14, 13.4]]) { const up = f(a - 0.12, b + 0.03) - f(a + 0.14, b - 0.03); assert.ok(up > 0.18 && up < 0.36, `${up.toFixed(2)} m up at (${a}, ${b})`); } }
});
test("nothing solid on the slab, on the courts but their hoops, or in the way in", () => {
  // (0.6 m each way: how close to a wall you can walk)
  const hit = (x, z) => level.polys.some(P => inside(P, x, z)), walk = (L, why) => { for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.15); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; for (let q = 0; q < 24; q++) for (const [u, v] of [[Math.cos(q / 24 * 6.2832) * (q % 3 + 1) * 0.2, Math.sin(q / 24 * 6.2832) * (q % 3 + 1) * 0.2]]) assert.ok(!hit(x + u, z + v), `${why}: something at (${x.toFixed(1)}, ${z.toFixed(1)})`); } } };
  const floor = [[-9, -6], [-3, -10], [4, -8.5], [9, -3], [12.5, 1], [7.5, 8.5], [-2, 6], [-7, 0.5]]; for (let a = -9; a < 12; a += 0.3) for (let b = -10; b < 8; b += 0.3) if (inside(floor, a, b)) assert.ok(!hit(a - 1090, b + 925), `on the slab at (${a.toFixed(1)}, ${b.toFixed(1)})`);
  walk([[-1070, 935.5], [-1076, 931.5], [-1082, 930], [-1090, 926], [-1092, 912.6]], "in off the paving and up the curved bank"); walk([[-1113.5, 902], [-1118, 893.5]], "the half court"); walk([[-738.5, 1207], [-741, 1214]], "the other half court"); walk([[-378.5, -933.9], [-356, -916.8]], "under the arch to the memorial");
  // (each yard's gate, from the path into the yard)
  const D = ([a, b]) => [a - 425, b + 935]; walk([[4.6, -17.4], [2.0, -19.2]].map(D), "the small dogs' gate"); walk([[1.9, -12], [4.25, -10.4]].map(D), "the big yard's north gate"); walk([[-17.2, 17.3], [-13.6, 19.3]].map(D), "the big yard's south gate");
});
test("the yards are shut everywhere but their gates", () => {
  for (const Y of YARDS) { const [[ax, az], [bx, bz]] = Y.gate; assert.ok(Math.hypot(ax - bx, az - bz) > 1.3 && Math.hypot(ax - bx, az - bz) < 1.9, "a gate's width"); for (const L of [Y.P, Y.more || []]) for (let i = 0; i + 1 < L.length; i++) { const x = (L[i][0] + L[i + 1][0]) / 2 - 425, z = (L[i][1] + L[i + 1][1]) / 2 + 935; assert.ok(level.polys.some(P => inside(P, x, z)), `no fence at (${x.toFixed(1)}, ${z.toFixed(1)})`); } }
});
test("it leaves out what it says it does, and all of that is still in the town", () => {
  const trees = i16(town.trees), fences = i16(town.fences), blocks = i16(town.buildings); let n = 0; for (let i = 0; i + 2 < trees.length; i += 3) if (ownTree(trees[i] / 4, trees[i + 1] / 4)) n++; assert.equal(n, 4, "trees");
  const mid = new Set(); for (let i = 0; i + 3 < fences.length; i += 4) for (const [k, [x, z]] of NO_FENCES.entries()) if (Math.hypot((fences[i] + fences[i + 2]) / 20 - x, (fences[i + 1] + fences[i + 3]) / 20 - z) < 0.2) mid.add(k); assert.equal(mid.size, NO_FENCES.length, "fences");
  let b = 0, i = 0; while (i < blocks.length) { const c = blocks[i]; let x = 0, z = 0; for (let k = 0; k < c; k++) { x += blocks[i + 7 + k * 2] / 10 / c; z += blocks[i + 8 + k * 2] / 10 / c; } if (gone(x, z)) b++; i += 7 + c * 2; } assert.equal(b, 1, "the box that stood for the toilets");
  assert.deepEqual(level.T.hideFences, NO_FENCES); assert.deepEqual(level.more.fences, NO_FENCES);
});
test("the app draws it and keeps those fences out when the map edits come in", () => {
  assert.match(app, /const MOO_PIECES = \[[^\]]*"moorooka-skate\.mjs\?v=\d+"/); assert.match(app, /fences: \[\.\.\.L\.flatMap\(e => e\.gone\.fences\), \.\.\.\(T\.hideFences \|\| \[\]\)\]/);
});
test("a computer's sharper ground: drawn again on it, and left alone when nothing moved", () => {
  let up = 0, n = 0; const P = install({}, { groundAt: () => 8 + up, addParts: () => (n++, { remove() {} }) }, { kit: KIT }), was = P.floor(-1090, 925, 0); P.swapped(); assert.equal(n, 1); up = 0.25; P.swapped(); assert.equal(n, 2); assert.ok(Math.abs(P.floor(-1090, 925, 0) - was - 0.25) < 1e-6);
});
test("the arch's words, and the two bits of geometry the rest leans on", () => {
  assert.deepEqual(ARCH.map(a => a[0]), ["VICTORY IN THE PACIFIC", "WORLD WAR TWO"]);
  const L = [[0, 0], [4, 0], [4, 1], [1, 1], [1, 3], [0, 3]], area = cut(L).reduce((t, [a, b, c]) => t + Math.abs((L[b][0] - L[a][0]) * (L[c][1] - L[a][1]) - (L[b][1] - L[a][1]) * (L[c][0] - L[a][0])) / 2, 0); assert.ok(Math.abs(area - 6) < 1e-9);
  const g = (x, z) => 5 + x * 0.1 + Math.sin(z) * 0.1, S = [[0, 0], [10, 0], [10, 10], [0, 10]], y = lie(g, S, 0.03, 0.05); for (let x = 0; x <= 10; x++) for (let z = 0; z <= 10; z++) assert.ok(y(x, z) > g(x, z)); assert.ok(Math.abs(Math.hypot(y(1, 0) - y(0, 0), y(0, 1) - y(0, 0)) - 0.03) < 1e-9);
});
