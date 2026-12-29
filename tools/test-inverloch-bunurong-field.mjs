// The second plane and helicopter, at Bunurong Field west of town (Ash, 27 December 2026): node --test tools/test-inverloch-bunurong-field.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = read("app.html"), wide = JSON.parse(read("town3d/wider/town.json"));
const inv = app.slice(app.indexOf("    inv: { planes: [{"), app.indexOf("    logan: { planes: [{")), ride = n => { const q = inv.match(new RegExp(`\\{ x: (-?[\\d.]+), z: (-?[\\d.]+), h: (-?[\\d.]+), (heli: true, )?name: "${n}"`)); assert.ok(q, n); return { x: +q[1], z: +q[2], h: +q[3], heli: !!q[4] }; };
const P = ride("The plane at Bunurong Field"), H = ride("The helicopter at Bunurong Field");
// the north to south strip's middle line, off the ground's picture (town3d/wider/west.webp), and half its width; the hangar, off the map
const mid = z => -5268.5 - (z + 2036) * .1205, HALF = 12, END = -1320, shed = wide.buildings.find(b => b.k === "hangar" && Math.hypot(b.p[0] / 10 - P.x, b.p[1] / 10 - P.z) < 80), S = []; for (let i = 0; i < shed.p.length; i += 2) S.push([shed.p[i] / 10, shed.p[i + 1] / 10]);
const inside = (x, z, R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [u, v] = R[j]; if (b > z !== v > z && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; };
const off = (x, z, R) => { let d = 1e9; for (let i = 0; i < R.length; i++) { const [a, b] = R[i], [u, v] = R[(i + 1) % R.length], L = (u - a) ** 2 + (v - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (u - a) + (z - b) * (v - b)) / L)); d = Math.min(d, Math.hypot(a + (u - a) * t - x, b + (v - b) * t - z)); } return inside(x, z, R) ? -d : d; };

test("the plane's on the middle of the strip, pointing down it, with 700 m ahead and nothing in the way", () => {
  assert.ok(!P.heli); assert.ok(Math.abs(P.x - mid(P.z)) < 1.5); assert.ok(END - P.z > 680); const R = wide.buildings.map(b => { const o = []; for (let i = 0; i < b.p.length; i += 2) o.push([b.p[i] / 10, b.p[i + 1] / 10]); return o; }), b = Buffer.from(wide.trees, "base64"), T = []; for (let i = 0; i + 5 < b.length; i += 6) T.push([b.readInt16LE(i) / 4, b.readInt16LE(i + 2) / 4]);
  for (let d = 0; d <= 700; d += 5) { const x = P.x + Math.sin(P.h) * d, z = P.z + Math.cos(P.h) * d; assert.ok(Math.abs(x - mid(z)) < 4, `off the strip at ${d} m`); for (const r of R) assert.ok(off(x, z, r) > 10, `a building ${d} m down it`); for (const [u, v] of T) assert.ok(Math.hypot(u - x, v - z) > 10, `a tree ${d} m down it`); } });
test("the helicopter's between the strip and the hangar, its blades clear of both", () => { assert.ok(H.heli); assert.ok(off(H.x, H.z, S) > 6.9 + 3, `${off(H.x, H.z, S).toFixed(1)} m from the hangar`); assert.ok(mid(H.z) - HALF - H.x > 6.9 + 1.5, "over the strip"); assert.ok(Math.hypot(H.x - P.x, H.z - P.z) > 18); });
test("the first two are still first, so the sign and the police's plane still find them", () => { const L = [...inv.matchAll(/name: "((?:The (?:plane|helicopter))[^"]*)"/g)].map(q => q[1]); assert.deepEqual(L, ["The plane", "The helicopter", "The plane at Bunurong Field", "The helicopter at Bunurong Field"]); });
test("Go to has the field, and New to check stands you where you can see them both", async () => {
  const { PLACES, find } = await import("../town3d/inverloch-gps.mjs"), f = PLACES.find(p => p.text === "Bunurong Field"); assert.ok(f && Math.hypot(f.x - P.x, f.z - P.z) < 50); assert.ok(off(f.x, f.z, S) > 3); for (const w of ["airfield", "bunurong field"]) assert.ok(find(w, PLACES, -160, -346).some(p => p === f || p.text === f.text), w);
  const [x, z, yaw] = app.slice(app.indexOf("const INV_NEW = [")).match(/\["A second plane and helicopter, west of town", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(Number);
  for (const q of [P, H]) { const d = Math.hypot(q.x - x, q.z - z); assert.ok(d > 8 && d < 60); assert.ok((-Math.sin(yaw) * (q.x - x) - Math.cos(yaw) * (q.z - z)) / d > Math.cos(.42), "out of view"); } });
