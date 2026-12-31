// The path from The Hub to the war memorial, and the lawn up to it and the bricks (town3d/inverloch-memorial-path.mjs; town3d/README.md, "The two halves line up"): node --test tools/test-inverloch-memorial-path.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as path from "../town3d/inverloch-memorial-path.mjs";
import { along, inside, place, toLine } from "./inverloch/places-stub.mjs";
import { fights } from "./flicker/planes.mjs";

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = read("app.html"), { NEAR, PAST, FAR, BRICKS, NORTH, HIGH, TOP, PAVED, PIECES } = path, WHOLE = [...NEAR, ...PAST, ...FAR];
const BOTH = [false, true].map(small => ({ small, ...place(["memorialPath"], { small }) })), area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test("it builds whole and light at both sizes, facing up, with no two surfaces in the same spot, and stops nobody", () => { for (const { small, parts, walls } of BOTH) { assert.equal(parts.length, 3); assert.equal(walls.length, 0); assert.deepEqual(fights(parts), [], small ? "phone" : "computer"); let n = 0;
  for (const { positions: p, colors: c } of parts) { assert.ok(p.every(Number.isFinite) && c.every(Number.isFinite)); for (let i = 0; i < p.length; i += 9) { n++; assert.ok((p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) > 0, `one faces down at ${p[i]}, ${p[i + 2]}`); } } assert.ok(n < 420, `${n}`); } });

test("its pieces fill it, with no gap and nothing twice", () => { const sum = PIECES.reduce((s, [, r]) => s + area(r), 0); assert.ok(Math.abs(sum - area(WHOLE)) < .02, `${sum.toFixed(2)} and ${area(WHOLE).toFixed(2)} square metres`); });

test("it's as wide as the real one, bends as it does, and meets the town's own path at both ends", () => {
  for (const p of along(NEAR, .5)) if (p[0] < -185.5) { const w = toLine(FAR, ...p); assert.ok(w > 2 && w < 2.8, `${w.toFixed(2)} m wide at ${p.map(v => v.toFixed(1))}`); }
  const mid = (a, b) => [0, 1].map(j => (a[j] + b[j]) / 2), line = [[-197.8, -375.2], [-191, -374.2], [-188.4, -374.1]]; for (const p of line) assert.ok(inside(WHOLE, ...p), `${p}`); assert.ok(inside(WHOLE, ...mid([-177.4, -382.1], [-175.1, -380.8]).map((v, j) => v + [-.1, .1][j])));
  // (the town's straight one stops at these, which are convex and clockwise on the map, and cover all of it but where it bends out over the lawn)
  for (const r of PAVED) for (let i = 0; i < r.length; i++) { const [a, b, c] = [0, 1, 2].map(k => r[(i + k) % r.length]); assert.ok((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0); } });

test("there's nothing to trip on from The Hub to the bricks, and the grass is level with both", () => { for (const { small, floor, land } of BOTH) {
  let was = null; for (const p of along([[-197.6, -375.2], [-191, -374.2], [-186, -374.3], [-181.5, -377], [-176.8, -381.1]], .15)) { const h = floor(...p); assert.ok(Math.abs(h - land(...p) - HIGH) < .02, `${small}: ${(h - land(...p)).toFixed(2)} m up at ${p.map(v => v.toFixed(1))}`); assert.ok(was === null || Math.abs(h - was) < .06); was = h; }
  const step = (a, b) => { let y = null; for (const p of along([a, b], .1)) { const h = floor(...p); assert.ok(y === null || Math.abs(h - y) < .05, `${small}: a step of ${Math.abs(h - y).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); y = h; } };
  step([-190, -374], [-190, -370.5]); step([-190, -374.5], [-190, -378]); step([-184.7, -369], [-188.5, -368.6]); step([-177, -375.45], [-177.4, -378]); } assert.ok(TOP > HIGH); assert.ok(BRICKS.length === 2 && NORTH.length === 2); });

test("people stay on it", () => { let n = 0; for (const [, , x0, z0, ...d] of JSON.parse(read("town3d/inverloch-walks.json")).lines) { let x = x0 / 10, z = z0 / 10; for (let i = 0; i < d.length; i += 2) { const to = [x + d[i] / 10, z + d[i + 1] / 10]; for (const p of along([[x, z], to], .25)) if (p[0] > -197.8 && p[0] < -177 && p[1] < -372 && p[1] > -382) { n++; assert.ok(inside(WHOLE, ...p) || toLine([...WHOLE, WHOLE[0]], ...p) < .1, `on the grass at ${p.map(v => v.toFixed(1))}`); } [x, z] = to; } } assert.ok(n > 80, `${n}`); });

test("the town's straight one stops where it starts, and the timber seat behind the rock is gone", () => {
  for (const w of ["globalThis.anWalk = rodAsset?.PLACES?.memorialPath || null;", "...(globalThis.anWalk?.PAVED || [])]"]) assert.ok(app.includes(w), w);
  const i = app.indexOf("// the bin on the lawn's edge"); assert.ok(i > 0); const next = app.slice(i, i + 900); assert.doesNotMatch(next, /\[\[3\.9, 1\.6/); assert.match(next, /Ash had it taken out/); });
