// Inside the arcade at 10 A'Beckett Street (town3d/inverloch-arcade.mjs). Run: node --test tools/test-inverloch-arcade.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, back, front, installArcade, WEST, EAST, SOLID, WALK, COURT, SKY, inside, light } from "../town3d/inverloch-arcade.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html");
const line = app.slice(app.indexOf("const INV_TOWN = ") + 17).split("\n")[0], town = JSON.parse(line.replace(/;\s*$/, ""));
const ring = f => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]);
const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const off = (a, b, p) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };

test("the block's two buildings stand either side of the same way through", () => {
  const all = town.b.map(b => ring(b[2])), has = ([u, w]) => { const [x, z] = at(u, w); return all.some(r => r.some(q => Math.hypot(q[0] - x, q[1] - z) < .02)); };
  for (const p of [...WEST, ...EAST]) assert.ok(has(p), `no corner at ${p}`);
  // a spot in the arcade is in neither building, and one just past its walls is in one
  const built = (u, w) => all.some(r => inRing(r, ...at(u, w)));
  for (let w = .5; w < 35; w += .5) for (let u = -7; u < 4; u += .25) { const near = [WEST, EAST].some(L => L.some((p, i) => i && off(L[i - 1], p, [u, w]) < .1)); if (!near && w > back(u) && w < front(u)) assert.equal(built(u, w), !inside(u, w), `${u}, ${w}`); }
});

test("you can walk from the car park to A'Beckett Street, and round the courtyard", () => {
  const boxes = Object.entries(SOLID).map(([n, [a, b, c, d]]) => [n, [[a, c], [b, c], [b, d], [a, d]]]), walls = [WEST, EAST].flatMap(L => L.slice(1).map((p, i) => [L[i], p])), room = .66;  // (as far off a wall as anyone's stopped: a phone held sideways, bsRoom)
  for (const [name, way] of [["through", WALK], ["the courtyard", COURT]]) for (let i = 1; i < way.length; i++) { const [a, b] = [way[i - 1], way[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .1);
    for (let k = 0; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
      for (const [q, r] of walls) assert.ok(off(q, r, p) > room, `${name}: ${p.map(v => v.toFixed(1))} is against the wall ${q} to ${r}`);
      for (const [what, r] of boxes) assert.ok(!inRing(r, ...p) && r.every((q, j) => off(q, r[(j + 1) % 4], p) > room), `${name}: ${p.map(v => v.toFixed(1))} is against the ${what}`); } }
});

test("the people walking about go through it, not through its walls", () => {
  const model = p => { const [x, z] = at(...p); return [-196.7827 + x * 1.0013083, -387.4197 + z * 1.0042383]; }, { lines } = JSON.parse(read("town3d/inverloch-walks.json")), walks = lines.map(l => { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); return p; });
  const near = (p, m) => walks.some(w => w.some((q, i) => i && off(w[i - 1], q, model(p)) < m)); for (const p of WALK.slice(1, -1)) assert.ok(near(p, .3), `${p}`);
  const R = town.b.map(b => ring(b[2])).filter(r => r.some(([x, z]) => Math.hypot(x - at(-1.4, 8.6)[0], z - at(-1.4, 8.6)[1]) < 3)), back2 = ([X, Z]) => [(X + 196.7827) / 1.0013083, (Z + 387.4197) / 1.0042383];
  for (const w of walks) for (let i = 1; i < w.length; i++) for (let k = 0; k <= 20; k++) { const p = back2([w[i - 1][0] + (w[i][0] - w[i - 1][0]) * k / 20, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k / 20]); assert.ok(!R.some(r => inRing(r, ...p)), `through the building at ${p.map(v => v.toFixed(1))}`); }
});

test("it's lit by its doors and skylights, and the skylights are over it", () => {
  for (const [a, b, c, d] of SKY) for (const p of [[a, c], [b, c], [b, d], [a, d]]) assert.ok(inside(...p), `${p}`);
  assert.ok(light(-2.9, 12.8) > light(1.5, 7) && light(.2, .5) > light(.2, 6.4)); for (let w = 0; w < 36; w += 1) assert.ok(light(0, w) > .5 && light(0, w) <= 1.04);
});

test("the app loads it, and stands on its floor", () => { assert.match(app, /inverloch-arcade\.mjs\?v=\d+/); assert.match(app, /arcadeAsset\.installArcade\(/); assert.match(app, /A\.floorAt\(x, z\) \?\? deck/); });
test("no two surfaces of it share a spot, and flicker", () => {
  const ctx = new Proxy({}, { get: (o, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : o[k] ?? (() => {}), set: (o, k, v) => (o[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  const Color = class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }; let parts = [];
  installArcade({ Color }, { groundAt: () => 14, addParts: p => (parts = parts.concat(p)) }, { to: (x, z) => [x, z], grid: { polygon() {}, post() {}, box() {}, worldBox() {} } }); assert.ok(parts.length > 2 && parts.every(p => p.positions.length));
  assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []);
});
