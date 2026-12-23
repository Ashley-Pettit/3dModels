// Inverloch's netball pavilion: node --test tools/test-inverloch-netball.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BOLLARDS, EDGE, HALL, POLES, ROOF, SHEDS, at, installNetball, uv } from "../town3d/inverloch-netball.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-netball.mjs");
test("it's the size the photos make it, beside the courts and off them", () => {
  assert.ok(Math.abs(HALL.v1 - HALL.v0 - 16.85) < .05); assert.ok(Math.abs(HALL.u1 - HALL.u0 - 9.1) < .05); assert.ok(ROOF.u1 < EDGE && HALL.u1 < ROOF.u1 && ROOF.h1 > ROOF.h0); for (const s of SHEDS) assert.ok(s.u1 < EDGE - 1.5 && (s.v0 > HALL.v1 || s.v1 < HALL.v0));
  const [u, v] = uv(...at(-28, 3)); assert.ok(Math.abs(u + 28) < 1e-9 && Math.abs(v - 3) < 1e-9);
});
test("no post, pole or bollard stands in a building or on a court", () => { for (const [u, v] of [...POLES, ...BOLLARDS]) { for (const b of [HALL, ...SHEDS]) assert.ok(!(u > b.u0 - .1 && u < b.u1 + .1 && v > b.v0 - .1 && v < b.v1 + .1), `${u}, ${v}`); assert.ok(!(Math.abs(u) < 17 && Math.abs(v) < 16)); } });
test("nothing of the town's stood there: no mapped building or house", () => {
  const town = JSON.parse(text("town3d/town.json")), h = new Int16Array(Uint8Array.from(Buffer.from(town.houses, "base64")).buffer), on = (x, z) => { const [u, v] = uv(x, z); return u > -34 && u < -20 && v > -15 && v < 15; };
  for (let i = 0; i < h.length; i += 10) assert.ok(!on(h[i] / 4, h[i + 1] / 4)); for (const b of town.buildings) for (let i = 0; i < b.p.length; i += 2) assert.ok(!on(b.p[i] / 10, b.p[i + 1] / 10));
});
test("it makes whole, light pieces, on ground that slopes", () => {
  const ctx = new Proxy({}, { get: (_, k) => k === "measureText" ? t => ({ width: t.length * 10 }) : k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}, set: () => true }), was = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try { const made = [], solids = [], m = { groundAt: (x, z) => 18 + (x + z) * .02, addParts: p => made.push(...p) }, out = installNetball({}, {}, m, { grid: { polygon: p => solids.push(p), post: () => {} } });
    assert.ok(out.triangles > 2000 && out.triangles < 9000, out.triangles); assert.ok(made.length <= 7); for (const p of made) { assert.equal(p.positions.length % 9, 0); assert.equal(p.positions.length, p.colors.length); if (p.uvs) assert.equal(p.uvs.length / 2, p.positions.length / 3); assert.ok(p.positions.every(Number.isFinite)); } assert.ok(solids.length > 10);
  } finally { globalThis.document = was; }
});
test("the signs have no phone numbers or web addresses, and the page puts it in", () => { assert.doesNotMatch(src, /\d{4} \d{3,4}|www\.|\.com/i); assert.match(app, /inverloch-netball\.mjs\?v=\d+/); assert.match(app, /asset\.installNetball\(/); });
