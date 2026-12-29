// The netball courts' surface: as few pieces as the ground lets it have, no gaps and never more than a hair off it. node --test tools/test-inverloch-netball-surface.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { installReserve } from "../town3d/inverloch-rec-netball.mjs";

class Color { constructor(h) { this.h = h; } toArray() { return [(this.h >> 16 & 255) / 255, (this.h >> 8 & 255) / 255, (this.h & 255) / 255]; } }
const lay = ground => { let part; const model = { groundAt: ground, addParts: p => { part = p[0]; } }, kit = installReserve({ Color }, { worldBox() {} }); kit.install(model); const P = part.positions, C = part.colors, T = []; for (let i = 0; i < P.length; i += 9) T.push({ p: [0, 3, 6].map(k => [P[i + k], P[i + k + 1], P[i + k + 2]]), c: C[i].toFixed(3) + C[i + 1].toFixed(3) }); return { T, n: kit.profile(model).triangles }; };
const blue = T => T.filter(t => t.c === (0x5f / 255).toFixed(3) + (0x9c / 255).toFixed(3)), area = T => T.reduce((s, { p: [a, b, c] }) => s + Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) / 2, 0), WHOLE = 39.3 * 37.3;

test("level ground: the blue is two pieces, and the lot is under 2,500", () => { const { T, n } = lay(() => 12.4); assert.equal(blue(T).length, 2); assert.ok(n < 2500, String(n)); assert.ok(Math.abs(area(blue(T)) - WHOLE) < .1); });
test("a slope is as easy", () => { const { T, n } = lay((x, z) => x * .03 - z * .01); assert.equal(blue(T).length, 2); assert.ok(n < 2500, String(n)); });
test("bumpy ground: it follows it, covers it once, and has no gaps", () => {
  const ground = (x, z) => 12 + Math.sin(x * .35) * .12 + Math.cos(z * .28) * .1, T = blue(lay(ground).T); assert.ok(T.length > 200 && T.length < 60000, String(T.length)); assert.ok(Math.abs(area(T) - WHOLE) < .1);
  let off = 0; for (const { p: [a, b, c] } of T) for (const [u, v] of [[.33, .33], [.5, .5], [.5, 0], [0, .5], [.2, .6]]) { const w = 1 - u - v, q = [0, 1, 2].map(k => a[k] * w + b[k] * u + c[k] * v); off = Math.max(off, Math.abs(q[1] - .012 - ground(q[0], q[2]))); } assert.ok(off < .004, `${(off * 1000).toFixed(1)} mm off the ground`);
  // every side is shared by two pieces, or is on the outside
  const key = p => p.map(v => v.toFixed(3)).join(), sides = new Map(); for (const { p } of T) for (let k = 0; k < 3; k++) { const s = [key(p[k]), key(p[(k + 1) % 3])].sort().join("|"); sides.set(s, (sides.get(s) || 0) + 1); }
  let once = 0; for (const [s, n] of sides) { assert.ok(n <= 2); if (n === 1) { const [a, b] = s.split("|").map(q => q.split(",").map(Number)); once += Math.hypot(a[0] - b[0], a[2] - b[2]); } } assert.ok(Math.abs(once - 2 * (39.3 + 37.3)) < .5, `${once.toFixed(1)} m of side with nothing next to it`);
});
