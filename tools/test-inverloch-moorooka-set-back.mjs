// Moorooka's buildings off the road and the footpath (tools/moorooka/set_back.py): the ones the game draws, where it draws them, against the streets.
// (Moorooka's: only names that start test-inverloch- are run by the pull request check.)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(read("town3d/moorooka/town.json")), ints = s => { const b = Buffer.from(s, "base64"); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const how = JSON.parse(execFileSync("node", [new URL("moorooka/buildings.mjs", import.meta.url).pathname], { encoding: "utf8", maxBuffer: 1 << 26 })), v = ints(town.buildings), list = [];
for (let i = 0, n = 0; i < v.length; i += 7 + v[i] * 2, n++) list.push({ n, P: Array.from({ length: v[i] }, (_, k) => [v[i + 7 + k * 2] / 10 + (how[n][1]?.[0] ?? 0), v[i + 8 + k * 2] / 10 + (how[n][1]?.[1] ?? 0)]), gone: how[n][0] });
// the streets by 32 m square: bridges don't count
const grid = new Map(), key = (a, b) => a * 4096 + b;
for (const [cls, , flags, width, , p] of town.roads) { if (cls > 3 || flags & 1) continue; for (let i = 0; i + 3 < p.length; i += 2) { const s = [p[i] / 10, p[i + 1] / 10, p[i + 2] / 10, p[i + 3] / 10, width / 20];
  for (let a = Math.floor((Math.min(s[0], s[2]) - 16) / 32); a <= Math.floor((Math.max(s[0], s[2]) + 16) / 32); a++) for (let b = Math.floor((Math.min(s[1], s[3]) - 16) / 32); b <= Math.floor((Math.max(s[1], s[3]) + 16) / 32); b++) (grid.get(key(a, b)) || grid.set(key(a, b), []).get(key(a, b))).push(s); } }
const clear = (x, z) => { let best = 99; for (const [ax, az, bx, bz, w] of grid.get(key(Math.floor(x / 32), Math.floor(z / 32))) || []) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z) - w); } return best; };
for (const b of list) { b.off = 99; if (!b.gone) b.P.forEach(([x, z], k) => { const [u, w] = b.P[(k + 1) % b.P.length], m = Math.max(1, Math.ceil(Math.hypot(u - x, w - z) / 0.5)); for (let j = 0; j < m; j++) b.off = Math.min(b.off, clear(x + (u - x) * j / m, z + (w - z) * j / m)); }); }

test("every building's outline is still one the model can draw, and they're all there", () => {
  assert.equal(list.length, 8880); assert.equal(how.length, 8880); for (const { n, P } of list) assert.ok(P.length >= 3 && P.flat().every(q => Math.abs(q) < 1700), `building ${n}`);
});

test("none stands out over the road", () => {
  // (a few with shopfronts of their own, which would have to move too, are right on the kerb, and so is a big shed that Dexter Street ends at)
  const over = list.filter(b => b.off < -0.2); assert.deepEqual(over.map(b => [b.n, +b.off.toFixed(2)]), []); assert.ok(list.filter(b => b.off < 0).length <= 4);
});

test("and hardly any is within a step of the kerb", () => {
  const near = list.filter(b => b.off < 1); assert.ok(near.length <= 16, `${near.length}: ${near.map(b => b.n).join()}. Run tools/moorooka/set_back.py`);
});

test("the lines in MOO_STYLE still find their buildings", () => {
  // what was styled by hand goes by where a building's middle is: one that's changed since would lose its walls and its roof
  for (const page of ["app.html", "beta/app.html"]) { const app = read(page), a = app.indexOf("const MOO_STYLE = ["), style = new Function(`return [${app.slice(a + 19, app.indexOf("\n  ];", a))}\n];`)(), mid = list.map(({ n, P }) => { const s = how[n][1] || [0, 0]; return [P.reduce((t, p) => t + p[0], 0) / P.length - s[0], P.reduce((t, p) => t + p[1], 0) / P.length - s[1]]; });
    const lost = style.filter(q => !mid.some(m => Math.abs(q.at[0] - m[0]) < 0.6 && Math.abs(q.at[1] - m[1]) < 0.6)); assert.ok(style.length > 100, `${style.length} lines`); assert.ok(lost.length <= 1, `${page}: ${lost.length} find nothing: ${JSON.stringify(lost.slice(0, 6))}`); }
});
