// Moorooka's workshops off Ipswich Road (town3d/moorooka-workshops.mjs). Moorooka's, but only names that start like this are run
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const noop = () => {}, pen = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "measureText" ? () => ({ width: 10 }) : k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop: noop }) : typeof k === "string" ? noop : undefined, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => { const c = { width: 0, height: 0 }; let g; c.getContext = () => g ??= Object.assign(pen(), { canvas: c }); return c; } };
const { SITES, CLEARED, FENCES, BLOCKS, gone, side, install } = await import("../town3d/moorooka-workshops.mjs"), { KIT } = await import("../town3d/moorooka-strip.mjs");
const file = p => new URL("../" + p, import.meta.url), app = readFileSync(file("app.html"), "utf8"), town = JSON.parse(readFileSync(file("town3d/moorooka/town.json"), "utf8"));

const raw = Buffer.from(town.buildings, "base64"), B = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), homes = []; for (let i = 0; i < B.length;) { const n = B[i], p = Array.from({ length: n }, (_, j) => [B[i + 7 + j * 2] / 10, B[i + 8 + j * 2] / 10]); i += 7 + 2 * n; homes.push([p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n]); }
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const streets = town.roads.filter(r => r[0] <= 5).map(r => ({ w: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), road = (x, z) => { let d = 1e9; for (const s of streets) for (let i = 1; i < s.p.length; i++) d = Math.min(d, seg(x, z, s.p[i - 1], s.p[i]) - s.w); return d; };  // (metres off the nearest street's edge)
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const sheds = Object.entries(SITES).flatMap(([s, q]) => Object.entries(q).map(([k, v]) => [`${s} ${k}`, v]));

test("every building it draws over is one the survey has, once, and nothing else is left out", () => {
  const ats = [...sheds.map(([, q]) => q.at).filter(Boolean), ...CLEARED]; for (const [a, b] of ats) assert.equal(homes.filter(([x, z]) => Math.abs(x - a) < .6 && Math.abs(z - b) < .6).length, 1, `${a}, ${b}`);
  assert.equal(homes.filter(([x, z]) => gone(x, z)).length, ats.length);
});

test("the sheds are off the streets, and none stands in another", () => {
  for (const [k, { p }] of sheds) p.forEach(([x, z], i) => { const [a, b] = p[(i + 1) % p.length]; for (const t of [0, .25, .5, .75]) { const d = road(x + (a - x) * t, z + (b - z) * t); assert.ok(d > .5, `${k} is ${d.toFixed(1)} m off the street`); } });
  sheds.forEach(([k, { p }], n) => { const x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), z0 = Math.min(...p.map(q => q[1])), z1 = Math.max(...p.map(q => q[1])); for (const [w, { p: r }] of sheds.slice(n + 1)) { let hit = 0; for (let x = x0; x < x1; x += .5) for (let z = z0; z < z1; z += .5) if (inside(p, x, z) && inside(r, x, z)) hit++; assert.ok(hit * .25 < 6, `${k} and ${w} share ${hit * .25} m2`); } });
});

test("fences, vans and pallets are off the streets", () => {
  for (const [s, F] of Object.entries(FENCES)) for (const [, pts] of F) for (const [x, z] of pts) assert.ok(road(x, z) > .3, `${s}: a fence at ${x}, ${z}`);
  for (const [s, L] of Object.entries(BLOCKS)) for (const [x, z, l, w, deg] of L) { const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180); for (const [f, r] of [[-l, -w], [l, -w], [l, w], [-l, w]]) assert.ok(road(x + c * f - n * r, z + n * f + c * r) > .3, `${s}: ${x}, ${z}`); }
});

test("it draws, all of it finite, in two meshes a street, and light", () => {
  const got = [], m = { groundAt: (x, z) => 12 + x * .004 - z * .003, addParts: ps => (got.push(...ps), { remove: noop }) }, warn = console.warn, said = []; console.warn = (...a) => said.push(a.join(" ")); const q = install({}, m, { kit: KIT }); console.warn = warn; assert.deepEqual(said, []);
  assert.equal(got.length, Object.keys(SITES).length * 2); let n = 0; const maps = new Set(); for (const g of got) { n += g.positions.length / 9; assert.equal(g.positions.length % 9, 0); assert.equal(g.uvs.length * 3, g.positions.length * 2); for (const a of [g.positions, g.normals, g.uvs, g.colors || []]) for (const v of a) assert.ok(Number.isFinite(v)); if (g.map) maps.add(g.map); }
  assert.ok(n > 2000 && n < 24000, `${n} triangles`); let px = 0; for (const c of maps) px += c.width * c.height; assert.ok(px <= 2 * 1024 * 1024, `${px} pixels of picture`);
  const solid = []; q.walls({ polygon: p => solid.push(p) }); assert.ok(solid.length >= sheds.length); for (const p of solid) for (const v of p.flat()) assert.ok(Number.isFinite(v)); assert.equal(q.piece, "moorooka-workshops.mjs");
});

test("the app loads it, and the fronts it draws are on its walls", () => {
  assert.match(app, /"moorooka-workshops\.mjs\?v=\d+"/); const F = app.slice(app.indexOf("const MOO_FRONTS = ["), app.indexOf("const MOO_STYLE = [")), own = [...F.matchAll(/addr: "([^"]+)", a: \[(-?[\d.]+), (-?[\d.]+)\], b: \[(-?[\d.]+), (-?[\d.]+)\][^\n]*/g)].filter(q => /Kensal|Evesham|Baldock|Lucy|Unwin|Dexter/.test(q[1]) && F.slice(F.lastIndexOf("{ kind", q.index), q.index + q[0].length).includes("own: true")); assert.ok(own.length >= 4, String(own.length));
  for (const [, addr, a, b, c, d] of own) { const x = (+a + +c) / 2, z = (+b + +d) / 2; assert.ok(sheds.some(([, q]) => q.p.some((_, i) => seg(x, z, ...side(q.p, i)) < .6)), addr); }
});
