// The kerbs in Moorooka's kerbLine (tools/moorooka/bare_kerbs.py): dead ends, the outsides of the roundabouts, odd corners and gaps. Laid here by the model's own code.
// (Moorooka's: only names that start test-inverloch- are run by the pull request check.)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import { kerbs } from "./moorooka/kerb_lines.mjs";

const medium = await kerbs(), { laid, town } = medium, b = Buffer.from(town.kerbLine, "base64"), v = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), list = [];
for (let j = 0; j < v.length;) { const n = v[j], side = v[j + 1], P = [[v[j + 2] * 10, v[j + 3] * 10]]; j += 4; for (let k = 1; k < n; k++, j += 2) P.push([P[k - 1][0] + v[j], P[k - 1][1] + v[j + 1]]); list.push({ side, P: P.map(p => [p[0] / 100, p[1] / 100]) }); }
const cell = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12), grid = new Map();
for (const [P, R] of laid) { const q = [P[0], P[2], R[0], R[2], P[3] - P[0], P[5] - P[2]]; for (const k of new Set([cell(q[0], q[1]), cell(q[2], q[3]), cell((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)])) (grid.get(k) || grid.set(k, []).get(k)).push(q); }
const near = (x, z) => { const o = new Set(); for (const a of [-12, 0, 12]) for (const c of [-12, 0, 12]) for (const q of grid.get(cell(x + a, z + c)) || []) o.add(q); return [...o]; };
const off = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
const own = (x, z) => !!globalThis.anOwnKerb?.(x, z), along = P => P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);

test("the model has the patch, and the pages ask for it", () => {
  assert.match(execFileSync("python3", [new URL("moorooka/bare_model.py", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /lines in kerbLine/);
  for (const page of ["app.html", "beta/app.html"]) assert.ok(+readFileSync(new URL("../" + page, import.meta.url), "utf8").match(/moorooka-model\.js\?v=(\d+)", assets/)[1] >= 122, page);
});

test("there's a kerb all along each of them, with its back to the verge", () => {
  assert.ok(list.length > 500 && v.length < 14000, `${list.length} lines, ${v.length} numbers`); const m = list.reduce((n, l) => n + along(l.P), 0); assert.ok(m > 5500 && m < 7000, `${m} metres`);
  for (const { side, P } of list) for (let k = 1; k < P.length; k++) { const [ax, az] = P[k - 1], [bx, bz] = P[k], l = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2; if (l < 0.1 || own(x, z)) continue;
    let best = null, d = 9; for (const q of near(x, z)) { const e = off(x, z, q); if (e < d) { d = e; best = q; } } assert.ok(d < 0.12, `${d.toFixed(2)} m off it at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    assert.ok((best[4] * (az - bz) + best[5] * (bx - ax)) / l * side > 0.05, `its back's to the road at ${x.toFixed(1)}, ${z.toFixed(1)}`); }
});

test("each starts and ends on a street's own kerb, so there's no gap", () => {
  let loose = 0; for (const { P } of list) for (const [p, q] of [[P[0], P[1]], [P.at(-1), P.at(-2)]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, bits = near(p[0], p[1]).filter(e => Math.min(Math.hypot(e[0] - p[0], e[1] - p[1]), Math.hypot(e[2] - p[0], e[3] - p[1])) < 0.12);
    // (another piece meets it there, going on the other way)
    if (!bits.some(e => { const a = Math.hypot(e[0] - p[0], e[1] - p[1]) < Math.hypot(e[2] - p[0], e[3] - p[1]) ? [e[2], e[3]] : [e[0], e[1]]; return ((a[0] - p[0]) * (q[0] - p[0]) + (a[1] - p[1]) * (q[1] - p[1])) / l < 0.05; }) && !own(...p)) loose++; }
  assert.ok(loose <= 4, `${loose} ends with nothing on the other side`);
});

test("the 13 roundabouts have a kerb round the outside, all the way but the streets", () => {
  const page = readFileSync(new URL("../app.html", import.meta.url), "utf8"), a = page.indexOf("const MOO_RINGS = ["), R = [...page.slice(a, page.indexOf("\n  ];", a)).matchAll(/\n {4}\[(-?[\d.]+), (-?[\d.]+), ([\d.]+), \[(\[.*?\])\]\]/g)]; assert.equal(R.length, 13);
  for (const [, x, z, r, arms] of R) { const L = near(+x, +z).concat(near(+x + 12, +z), near(+x - 12, +z), near(+x, +z + 12), near(+x, +z - 12)), ways = JSON.parse(`[${arms}]`); let bare = 0, n = 0;
    // from the middle outwards, every 3 degrees: is there a kerb within 9 m of the road's middle? Not where a street comes in
    for (let t = -Math.PI; t < Math.PI; t += Math.PI / 60) { if (ways.some(([w, wide]) => { const d = Math.abs(Math.atan2(Math.sin(t - w), Math.cos(t - w))); return d < 1.2 && Math.sin(d) * (+r + 6) < wide / 2 + 1.5; })) continue; n++; let hit = false; for (let s = +r + 0.5; s < +r + 9 && !hit; s += 0.25) { const px = +x + Math.sin(t) * s, pz = +z + Math.cos(t) * s; hit = L.some(q => off(px, pz, q) < 0.3); } if (!hit) bare++; }
    assert.ok(n > 20 && bare <= 2, `${bare} of ${n} ways out from ${x}, ${z} have none`); }
});

test("nothing in them is on the same plane as another part", () => {
  const far = (m, d) => { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return Math.hypot(d[0] - g.boundingSphere.center.x, d[1] - g.boundingSphere.center.z); }, mid = list.filter((l, i) => i % 90 === 0).map(l => l.P[l.P.length >> 1]);
  const P = [...new Set(mid.map(d => medium.meshes.reduce((a, c) => far(c, d) < far(a, d) ? c : a)))].slice(0, 6), colours = c => { const out = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) out.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); return out; };
  assert.ok(P.length > 2); assert.deepEqual(fights(P.map(m => ({ positions: m.geometry.attributes.position.array, colors: colours(m.geometry.attributes.color) }))), []);
});
