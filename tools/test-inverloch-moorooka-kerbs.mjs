// Moorooka's kerbs, laid by the model's own code (tools/moorooka/kerb_lines.mjs): low at every driveway and whole beside it, their feet under the road, and no more of them to draw.
// (Moorooka's: only names that start test-inverloch- are run by the pull request check.)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import { kerbs } from "./moorooka/kerb_lines.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), drives = JSON.parse(read("tools/moorooka/driveways.json"));
const medium = await kerbs(), high = await kerbs({ high: true }), plain = await kerbs({ drops: "" }), { town } = medium;
const drops = (s => { const b = Buffer.from(s, "base64"), v = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), out = []; for (let i = 0; i < v.length; i += 3) out.push([v[i] / 10, v[i + 1] / 10, v[i + 2] / 10]); return out; })(town.kerbDrop);
const SLOPE = 0.6, cellOf = (x, z) => Math.floor(x / 16) * 65536 + Math.floor(z / 16), filed = (L, at) => { const M = new Map(); for (const q of L) { const [x, z] = at(q), k = cellOf(x, z); (M.get(k) || M.set(k, []).get(k)).push(q); } return (x, z) => { const o = []; for (const a of [-16, 0, 16]) for (const b of [-16, 0, 16]) o.push(...(M.get(cellOf(x + a, z + b)) || [])); return o; }; };
const dropsBy = filed(drops, d => d);
// the lines the kerbs follow, 8 m at a time at most: [x, z, the way along x, z, the way out x, z, how long]
const lines = medium.laid.map(([P, R]) => { const l = Math.hypot(R[0] - P[0], R[2] - P[2]), w = Math.hypot(P[3] - P[0], P[5] - P[2]); return [P[0], P[2], (R[0] - P[0]) / l, (R[2] - P[2]) / l, (P[3] - P[0]) / w, (P[5] - P[2]) / w, l]; }).filter(l => l[6] > 0.01), linesBy = filed(lines, l => [l[0] + l[2] * l[6] / 2, l[1] + l[3] * l[6] / 2]);
// where a place is on a kerb: [how far off its line, how far along that piece, the piece]
const onKerb = (x, z) => { let best = [9]; for (const l of linesBy(x, z)) { const s = Math.max(0, Math.min(l[6], (x - l[0]) * l[2] + (z - l[1]) * l[3])), d = Math.hypot(l[0] + l[2] * s - x, l[1] + l[3] * s - z); if (d < best[0]) best = [d, s, l]; } return best; };
// the kerb's height over the ground at a place, off its triangles
const surface = K => { const M = new Map(); for (const m of K.meshes) { const p = m.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 9) { const t = p.subarray(i, i + 9), area = (t[3] - t[0]) * (t[8] - t[2]) - (t[6] - t[0]) * (t[5] - t[2]); if (Math.abs(area) < 1e-5) continue;
    const x0 = Math.min(t[0], t[3], t[6]), x1 = Math.max(t[0], t[3], t[6]), z0 = Math.min(t[2], t[5], t[8]), z1 = Math.max(t[2], t[5], t[8]); for (let a = Math.floor(x0 / 2); a <= Math.floor(x1 / 2); a++) for (let b = Math.floor(z0 / 2); b <= Math.floor(z1 / 2); b++) { const k = a * 65536 + b; (M.get(k) || M.set(k, []).get(k)).push([t, area]); } } }
  return (x, z) => { let y = -99; for (const [t, area] of M.get(Math.floor(x / 2) * 65536 + Math.floor(z / 2)) || []) { const u = ((x - t[0]) * (t[8] - t[2]) - (t[6] - t[0]) * (z - t[2])) / area, v = ((t[3] - t[0]) * (z - t[2]) - (x - t[0]) * (t[5] - t[2])) / area; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) y = Math.max(y, t[1] + (t[4] - t[1]) * u + (t[7] - t[1]) * v); } return y - K.ground.yAt(x, z); }; };
const surfaces = new Map([[medium, surface(medium)], [high, surface(high)]]), own = (x, z) => !!globalThis.anOwnKerb?.(x, z);

test("the model has the patch, and the pages ask for it", () => {
  assert.match(execFileSync("python3", [new URL("moorooka/kerb_model.py", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /drops at the driveways/);
  for (const page of ["app.html", "beta/app.html"]) assert.ok(+read(page).match(/moorooka-model\.js\?v=(\d+)", assets/)[1] >= 114, page);
});

test("the kerb's 2 to 3 cm high all across every driveway, on Medium and on High, and whole beside it", () => {
  assert.ok(drops.length > 4500, "the list's there");
  for (const [name, K] of [["Medium", medium], ["High", high]]) { const top = surfaces.get(K); let low = 0, beside = 0;
    for (const [x, z, half] of drops) { if (own(x, z)) continue;  // (a piece of the town draws the kerb there itself)
      const [off, s, l] = onKerb(x, z); assert.ok(off < 0.12, `a drop at ${x}, ${z} isn't on a kerb`);
      // (on the piece its middle's on: round a bend the next one goes another way. 2 cm in from its line: where two pieces meet at a bend, the edge is up to 1.5 cm in)
      for (const t of [-half + 0.05, -half / 2, 0, half / 2, half - 0.05]) { if (s + t < 0.05 || s + t > l[6] - 0.05) continue; const h = top(l[0] + l[2] * (s + t) + l[4] * 0.02, l[1] + l[3] * (s + t) + l[5] * 0.02); low++; assert.ok(h > 0.012 && h < 0.033, `${name}: the kerb's ${(h * 100).toFixed(1)} cm high in the driveway at ${x}, ${z}`); }
      for (const t of [-half - SLOPE - 0.1, half + SLOPE + 0.1]) { if (s + t < 0.05 || s + t > l[6] - 0.05) continue; const X = l[0] + l[2] * (s + t), Z = l[1] + l[3] * (s + t); if (dropsBy(X, Z).some(d => d[0] !== x && Math.hypot(d[0] - X, d[1] - Z) < d[2] + SLOPE + 0.3)) continue; beside++; const h = top(X + l[4] * 0.05, Z + l[5] * 0.05); assert.ok(h > 0.09, `${name}: the kerb's only ${(h * 100).toFixed(1)} cm high beside the driveway at ${x}, ${z}`); } }
    assert.ok(low > 15000 && beside > 3000, `${low} and ${beside} looked at`); }
});

test("every driveway that was painted to a kerb has one", () => {
  const none = drives.filter(({ ring }) => { const a = ring[3], b = ring.at(-4), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; if (onKerb(x, z)[0] > 0.3 || own(x, z)) return false; return !dropsBy(x, z).some(d => Math.hypot(d[0] - x, d[1] - z) < d[2] + 0.5); });
  assert.ok(none.length <= 6, `${none.length} haven't, at ${none.slice(0, 5).map(d => d.at.join()).join("  ")}: run tools/moorooka/kerb_drops.py --write`);  // (a few at a corner where the kerb stops half way across)
});

test("the kerb's face comes down to the road all along, so nothing painted under it shows", () => {
  for (const K of [medium, high]) for (const m of K.meshes) for (const k of ["position", "normal"]) assert.ok(m.geometry.attributes[k].array.every(Number.isFinite), "a corner that's nowhere");
  // the foot is 9 cm out from the kerb's edge: 8 out, the face is under the road
  const top = surfaces.get(medium); let n = 0, over = 0; for (const [i, l] of lines.entries()) { if (i % 3 || l[6] < 1 || own(l[0] + l[2] * l[6] / 2, l[1] + l[3] * l[6] / 2)) continue; const h = top(l[0] + l[2] * l[6] / 2 - l[4] * 0.08, l[1] + l[3] * l[6] / 2 - l[5] * 0.08); if (h < -9) continue; n++; if (h > 0.01) over++; }
  assert.ok(n > 9000 && over < n * 0.005, `at ${over} of ${n} places the kerb's foot is over the road`);
});

test("hardly more to draw than before the drops (242,604 triangles on Medium, then 18,000 more for the 345 corners in kerbRound and 43,000 for the 6 km in kerbLine, all over the town)", () => {
  assert.ok(medium.meshes.length <= 242 && high.meshes.length <= 242); assert.ok(plain.triangles < 205000, `${plain.triangles} without the drops`); assert.ok(medium.triangles < 310000 && high.triangles < 320000, `${medium.triangles} and ${high.triangles}`);
});

test("nothing in a kerb is on the same plane as another part of it", () => {
  // (the kerbs nearest to one drop in every 400)
  const far = (m, d) => { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return Math.hypot(d[0] - g.boundingSphere.center.x, d[1] - g.boundingSphere.center.z); };
  const P = [...new Set(drops.filter((d, i) => i % 400 === 0).map(d => medium.meshes.reduce((a, b) => far(b, d) < far(a, d) ? b : a)))].slice(0, 6);
  // (a corner's colour is packed since tools/moorooka/light.py: asked for, not read out of the list)
  const colours = c => { const out = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) out.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); return out; };
  assert.ok(P.length > 1); assert.deepEqual(fights(P.map(m => ({ positions: m.geometry.attributes.position.array, colors: colours(m.geometry.attributes.color) }))), []);
});
