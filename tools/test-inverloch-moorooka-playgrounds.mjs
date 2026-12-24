// Moorooka's playgrounds (town3d/moorooka-playgrounds.mjs). Run: node --test tools/test-inverloch-moorooka-playgrounds.mjs
// (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), town = JSON.parse(read("town3d/moorooka/town.json")), shorts = k => { const b = Buffer.from(town[k], "base64"); return Array.from({ length: b.length >> 1 }, (_, i) => b.readInt16LE(i * 2)); };
// a canvas that draws nothing: only its size matters here
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 1 }) : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => { const g = ctx(), c = { width: 0, height: 0, getContext: () => g }; g.canvas = c; return c; } };
const { KIT } = await import("../town3d/moorooka-strip.mjs"), P = await import("../town3d/moorooka-playgrounds.mjs");
// the model's own ground, out of its height map: every point of it for a computer (5 m apart), every second one for a phone
const HEIGHTS = (() => { const b = readFileSync(new URL("../town3d/moorooka/height.png", import.meta.url)), idat = []; let w, h, n; for (let i = 8; i < b.length;) { const l = b.readUInt32BE(i), k = b.toString("latin1", i + 4, i + 8), d = b.subarray(i + 8, i + 8 + l); if (k === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); assert.equal(d[8], 8); n = { 2: 3, 6: 4 }[d[9]]; assert.ok(n && !d[12]); } if (k === "IDAT") idat.push(d); i += l + 12; }
  const raw = inflateSync(Buffer.concat(idat)), row = w * n, px = Buffer.alloc(row * h); for (let y = 0; y < h; y++) { const t = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const a = x >= n ? px[y * row + x - n] : 0, u = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0, p = a + u - c, [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - u), Math.abs(p - c)]; px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][t]; } }
  return { w, h, at: (r, c) => (px[(r * w + c) * n] * 256 + px[(r * w + c) * n + 1]) / 400 - 10 }; })();
const ground = step => { const { w, h, at } = HEIGHTS, [sx, sz] = town.meta.size, cx = sx / w, cz = sz / h; return (x, z) => { const a = (x + sx / 2 - cx / 2) / (cx * step), b = (z + sz / 2 - cz / 2) / (cz * step), c = Math.floor(a), r = Math.floor(b), u = a - c, v = b - r, H = (i, j) => at(i * step, j * step), A = H(r, c), B = H(r, c + 1), C = H(r + 1, c), D = H(r + 1, c + 1); return u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v); }; };
const PHONE = 2, COMPUTER = 1;
const put = at => { const model = { groundAt: at, sets: [], gone: 0, addParts: p => (model.sets.push(p), { remove: () => model.gone++ }) }, piece = P.install({}, model, { kit: KIT }), solids = []; piece.walls({ polygon: q => solids.push(q) }); return { model, piece, solids, parts: model.sets[0] }; };
const each = (parts, fn) => { for (const p of parts) for (let i = 0; i < p.positions.length; i += 9) fn([0, 3, 6].map(k => [p.positions[i + k], p.positions[i + k + 1], p.positions[i + k + 2]]), p); };
const PLANE = [-253.9, 462.3];

test("ten parks and one small picture, inside their budget", () => { const { parts } = put(ground(PHONE)), n = parts.reduce((t, p) => t + p.positions.length / 9, 0), maps = parts.filter(p => p.map).map(p => p.map);
  assert.equal(parts.length, 11, "a mesh for each park, and one for what's out of the picture"); assert.ok(n > 15000 && n < 20000, `${n} triangles`); assert.deepEqual(maps.map(c => [c.width, c.height]), [[512, 512]]);
  for (const p of parts) { assert.ok([...p.positions, ...p.normals, ...p.colors, ...(p.uvs || [])].every(Number.isFinite)); assert.equal(p.positions.length, p.normals.length); assert.equal(p.positions.length, p.colors.length); if (p.map) assert.equal(p.uvs.length * 3, p.positions.length * 2); } });

test("nothing within 25 m of the plane on Alexander Park's oval, or in its way as it takes off", () => { const { parts, solids } = put(ground(PHONE)); let near = 1e9;
  each(parts, T => { for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3], d = [b[0] - a[0], b[2] - a[2]], t = Math.max(0, Math.min(1, ((PLANE[0] - a[0]) * d[0] + (PLANE[1] - a[2]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); near = Math.min(near, Math.hypot(a[0] + d[0] * t - PLANE[0], a[2] + d[1] * t - PLANE[1])); }
    if (T.every(p => Math.abs(p[2] - PLANE[1]) < 9 && p[0] > PLANE[0] && p[0] < -132)) assert.ok(Math.max(...T.map(p => p[1])) - ground(PHONE)(T[0][0], T[0][2]) < 0.2, "only paint on the grass ahead of it"); });
  assert.ok(near > 25, `${near.toFixed(1)} m`); for (const q of solids) for (const [x, z] of q) assert.ok(Math.hypot(x - PLANE[0], z - PLANE[1]) > 25); });

for (const [name, cell] of [["a phone's ground", PHONE], ["a computer's ground", COMPUTER]]) test(`on ${name}, nothing that lies on it is under it or flickers with it`, () => { const g = ground(cell), { parts } = put(g); let low = 1e9, where;
  each(parts, T => { const u = T[1].map((v, i) => v - T[0][i]), w = T[2].map((v, i) => v - T[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); if (n[1] < l * 0.9 || l < 1e-6) return;
    for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.34, 0.33, 0.33]]) { const p = [0, 1, 2].map(i => T[0][i] * a + T[1][i] * b + T[2][i] * c), h = p[1] - g(p[0], p[2]); if (h < low) { low = h; where = p; } } });
  assert.ok(low > 0.019, `${(low * 100).toFixed(1)} cm at ${where.map(v => v.toFixed(1))}`); });

test("you stand on the soft-fall and the slabs, and on the ground everywhere else", () => { const g = ground(PHONE), { piece } = put(g), on = (x, z) => piece.floor(x, z, g(x, z)) - g(x, z);
  for (const [x, z, what] of [[595.5, -248, "Pegg's bark"], [493, -269, "the half court"], [481, -280, "the gym"], [-172, 534.5, "Alexander Park's rubber"], [-178, 853.5, "Moorooka Playground Park's bark"], [-862, 610, "Veterans Park's ground"], [-193.1, -1075, "Poinciana's shelter"]]) assert.ok(on(x, z) > 0.03 && on(x, z) < 0.5, `${what}: ${on(x, z)}`);
  for (const [x, z] of [[575, -250], [-209, 470], [0, 0], [-480, -880]]) assert.equal(on(x, z), 0); });

test("everything solid is a proper shape, small, and in a park", () => { const { solids } = put(ground(PHONE)); assert.ok(solids.length > 400); for (const q of solids) { assert.ok(q.length >= 3 && q.flat().every(Number.isFinite)); const a = Math.abs(q.reduce((t, p, i) => { const r = q[(i + 1) % q.length]; return t + p[0] * r[1] - r[0] * p[1]; }, 0) / 2); assert.ok(a > 0.001 && a < 16, `${a} m2 at ${q[0]}`); } });

test("a computer's sharper ground: drawn again on it, once, and not when nothing's changed", () => { let up = 0; const a = ground(PHONE), { model, piece } = put((x, z) => a(x, z) + up); piece.swapped(); assert.equal(model.sets.length, 1); up = 0.2; piece.swapped(); assert.equal(model.sets.length, 2); assert.equal(model.gone, 1); piece.swapped(); assert.equal(model.sets.length, 2); assert.ok(Math.abs(model.sets[1][0].positions[1] - model.sets[0][0].positions[1] - 0.2) < 1e-3); piece.remove(); assert.equal(model.gone, 2); });

test("what the model leaves out is really there in the survey: ten shelters, the oval's rugby posts, two made-up fences and a few trees", () => {
  const b = shorts("buildings"), stride = +read("town3d/moorooka/moorooka-model.js").match(/Qe=(\d+)/)[1]; let hit = 0; for (let i = 0; i < b.length; i += stride + b[i] * 2) { let x = 0, z = 0; for (let k = 0; k < b[i]; k++) { x += b[i + stride + k * 2] / 10 / b[i]; z += b[i + stride + k * 2 + 1] / 10 / b[i]; } if (P.gone(x, z)) hit++; } assert.equal(hit, 10);
  const mids = []; for (const q of town.pitches) if (q.t === "Oval" && /Football/.test(q.s)) { const p = q.p.map(v => v / 10), n = p.length / 2; let best = { a: 1e18 }; for (let i = 0; i < n; i++) { const j = (i + 1) % n; let r = p[j * 2] - p[i * 2], s = p[j * 2 + 1] - p[i * 2 + 1]; const o = Math.hypot(r, s); if (o < 0.5) continue; r /= o; s /= o; let l = 1e9, c = -1e9, h = 1e9, f = -1e9; for (let d = 0; d < n; d++) { const u = p[d * 2] * r + p[d * 2 + 1] * s, v = -p[d * 2] * s + p[d * 2 + 1] * r; l = Math.min(l, u); c = Math.max(c, u); h = Math.min(h, v); f = Math.max(f, v); } const a = (c - l) * (f - h); if (a < best.a) { const d = (l + c) / 2, m = (h + f) / 2; best = { a, x: d * r - m * s, z: d * s + m * r }; } } mids.push([best.x, best.z]); }
  const [oval, ...fences] = P.clear; assert.equal(mids.filter(([x, z]) => Math.hypot(x - oval[0], z - oval[1]) < oval[2]).length, 1, "the middle of the oval, as the model works it out");
  const f = shorts("fences"); for (const [x, z, r] of fences) { let n = 0; for (let i = 0; i + 3 < f.length; i += 4) if (Math.hypot((f[i] + f[i + 2]) / 20 - x, (f[i + 1] + f[i + 3]) / 20 - z) < r) n++; assert.equal(n, 1, `one fence by its middle at ${x}, ${z}`); }
  const t = shorts("trees"); let trees = 0; for (let i = 0; i < t.length; i += 3) if (P.ownTree(t[i] / 4, t[i + 1] / 4)) trees++; assert.ok(trees > 3 && trees < 16, `${trees} trees`); });

test("app.html loads it, and passes on what a piece asks to be kept clear", () => { const app = read("app.html"), list = app.slice(app.indexOf("const MOO_PIECES = ["), app.indexOf("];", app.indexOf("const MOO_PIECES = ["))); assert.match(list, /"moorooka-playgrounds\.mjs\?v=\d+"/);
  const line = app.match(/for \(const a of ownMoo\) for \(const \[x, z, r\] of a\.clear \|\| \[\]\) clearLatLon\.push\(.*\);/)?.[0]; assert.ok(line); const out = new Function("ownMoo", `const clearLatLon = []; ${line} return clearLatLon;`)([P, {}]), [, lon0, lat0] = [0, ...town.meta.origin], [mx, mz] = town.meta.metresPerDegree;
  out.forEach((c, i) => { assert.ok(Math.hypot((c.lon - lon0) * mx - P.clear[i][0], -(c.lat - lat0) * mz - P.clear[i][1]) < 0.02); assert.equal(c.r, P.clear[i][2]); }); assert.equal(out.length, P.clear.length); });
