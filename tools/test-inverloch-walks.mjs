// Where Inverloch's people walk (town3d/inverloch-walks.json, by tools/walkers/inverloch_walks.py)
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const file = readFileSync(new URL("../town3d/inverloch-walks.json", import.meta.url)), { lines, box, up } = JSON.parse(file);
const town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url)));
const walks = lines.map(l => { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); return { a: l[0], b: l[1], p }; });
const inBox = ([x, z]) => x > box[0] - 1 && x < box[2] + 1 && z > box[1] - 1 && z < box[3] + 1;

test("the app asks for these walks", () => {
  const v = createHash("sha256").update(file).digest("hex").slice(0, 8);
  assert.ok(readFileSync(new URL("../app.html", import.meta.url), "utf8").includes(`"inverloch-walks.json?v=${v}"`), `app.html should load inverloch-walks.json?v=${v}`);
});

test("lines that share a join meet there", () => {
  const at = new Map(), bad = [];
  for (const w of walks) for (const [n, q] of [[w.a, w.p[0]], [w.b, w.p.at(-1)]]) { const was = at.get(n); if (!was) at.set(n, q); else if (Math.hypot(was[0] - q[0], was[1] - q[1]) > .15) bad.push([n, was, q]); }
  assert.deepEqual(bad, []);
});

test("nobody walks out onto a street", () => {
  const segs = town.roads.filter(r => r[0] <= 3).flatMap(r => { const o = []; for (let i = 2; i < r[5].length; i += 2) o.push([r[5][i - 2] / 10, r[5][i - 1] / 10, r[5][i] / 10, r[5][i + 1] / 10, r[3] / 20]); return o; }), bad = [];
  for (const w of walks) for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
    for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; if (inBox([x, z])) continue;  // (round the centre they come from the ground itself)
      for (const [ax, az, bx, bz, hw] of segs) { if (Math.min(ax, bx) - 9 > x || Math.max(ax, bx) + 9 < x || Math.min(az, bz) - 9 > z || Math.max(az, bz) + 9 < z) continue; const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(x - ax - dx * t, z - az - dz * t) < hw - .3) { bad.push([Math.round(x), Math.round(z)]); break; } } } }
  assert.deepEqual(bad.slice(0, 5), []);
});

// Ash, 24 December 2026, with a picture: "person stuck and in concrete, inverloch near supermarket"
test("people stand on the paving, not in it", () => {
  assert.equal(up.length % 3, 0); assert.ok(up.length > 3000, "run tools/walkers/inverloch_steps.js after inverloch_walks.py");
  const at = new Map(); for (let i = 0, x = 0, z = 0; i < up.length; i += 3) { x += up[i]; z += up[i + 1]; assert.ok(up[i + 2] > 0 && up[i + 2] <= 75, `${up[i + 2]} cm at ${x / 2}, ${z / 2}`); at.set(x + "," + z, up[i + 2]); }
  assert.equal(at.size, up.length / 3, "a square is in there twice");
  // outside FoodWorks, along its front on Reilly Street, and outside 9 Williams Street
  for (const [x, z] of [[-113.4, -439.8], [-124.6, -441.5], [-43.2, -455.4], [-25, -431.1]]) assert.ok(at.get(Math.floor(x * 2) + "," + Math.floor(z * 2)) >= 5, `nothing to stand on at ${x}, ${z}`);
});

// Ash, 24 December 2026: "Also fix the people's walk paths around the new buildings"
test("people walk past the new buildings, and right along", () => {
  const near = (x, z) => { let best = 99, at = null; for (const w of walks) for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d < best) { best = d; at = w; } } return [best, at]; };
  const up1 = new Map(), top = i => { while (up1.has(i)) i = up1.get(i); return i; }; for (const w of walks) { const a = top(w.a), b = top(w.b); if (a !== b) up1.set(a, b); }
  // the length of the school's front, the church from one side of its drive to the other, and Paperplay's end wall to Inlet's tables
  for (const [name, ...pts] of [["school", [-168, -641], [-137.2, -637.2], [-120.8, -634.8]], ["church", [-48.4, -414.4], [-46.6, -432.4], [-45.2, -451.6]], ["Inlet", [-108, -354], [-92, -351.8]]]) {
    const on = pts.map(([x, z]) => { const [d, w] = near(x, z); assert.ok(d < 1.5, `${name}: nobody walks at ${x}, ${z} (${d.toFixed(1)} m off)`); return top(w.a); });
    assert.equal(new Set(on).size, 1, `${name}: the footpath's in pieces`); }
});
