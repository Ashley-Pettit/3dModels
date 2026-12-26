// The corners in Moorooka's kerbRound (tools/moorooka/round_corners.py), laid by the model's own code: a kerb round each, from one street's kerb to the other's, and no end of kerb sticking out past it.
// (Moorooka's: only names that start test-inverloch- are run by the pull request check.)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { kerbs } from "./moorooka/kerb_lines.mjs";

const { laid, town } = await kerbs(), b = Buffer.from(town.kerbRound, "base64"), v = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const list = Array.from({ length: v.length / 6 }, (_, i) => Array.from({ length: 6 }, (_, k) => v[i * 6 + k] / 10));
const bits = laid.map(([P, R]) => [P[0], P[2], R[0], R[2]]), cell = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12), grid = new Map();
for (const q of bits) for (const k of new Set([cell(q[0], q[1]), cell(q[2], q[3]), cell((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)])) (grid.get(k) || grid.set(k, []).get(k)).push(q);
const near = (x, z) => { const o = new Set(); for (const a of [-12, 0, 12]) for (const c of [-12, 0, 12]) for (const q of grid.get(cell(x + a, z + c)) || []) o.add(q); return [...o]; };
const off = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };

test("the model has the patch, and the pages ask for it", () => {
  assert.match(execFileSync("python3", [new URL("moorooka/corner_model.py", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /corners in kerbRound/);
  for (const page of ["app.html", "beta/app.html"]) assert.ok(+readFileSync(new URL("../" + page, import.meta.url), "utf8").match(/moorooka-model\.js\?v=(\d+)", assets/)[1] >= 119, page);
});

test("there's a kerb the whole way round each of them", () => {
  assert.ok(list.length > 300, `${list.length} corners`);
  for (const [x, z, ax, az, bx, bz] of list) { const L = near(x, z); for (let j = 0; j <= 8; j++) { const u = j / 8, w = 1 - u, px = w * w * ax + 2 * w * u * x + u * u * bx, pz = w * w * az + 2 * w * u * z + u * u * bz, d = Math.min(...L.map(q => off(px, pz, q))); assert.ok(d < 0.12, `${d.toFixed(2)} m off it at ${px.toFixed(1)}, ${pz.toFixed(1)}`); } }
});

test("no street's kerb runs on past where the round starts", () => {
  for (const [x, z, ...s] of list) { const round = Array.from({ length: 9 }, (_, j) => { const u = j / 8, w = 1 - u; return [w * w * s[0] + 2 * w * u * x + u * u * s[2], w * w * s[1] + 2 * w * u * z + u * u * s[3]]; }), on = (a, c) => round.some(q => Math.hypot(q[0] - a, q[1] - c) < 0.06);
    for (const [ax, az] of [[s[0], s[1]], [s[2], s[3]]]) { const l = Math.hypot(x - ax, z - az), dx = (x - ax) / l, dz = (z - az) / l;
      for (const q of near(x, z)) { if (on(q[0], q[1]) && on(q[2], q[3])) continue; const ends = [[q[0], q[1]], [q[2], q[3]]].map(([a, c]) => [(a - ax) * dx + (c - az) * dz, Math.abs((a - ax) * dz - (c - az) * dx)]);
        assert.ok(!(ends.every(e => e[1] < 0.3) && ends.some(e => e[0] > 0.3 && e[0] < l)), `a kerb runs on past the start of the round at ${ax}, ${az}`); } } }
});
