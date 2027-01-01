// Inverloch's surf beach as it was rebuilt in 2026: the ground (tools/inverloch/surf_beach.py) and the young grass on it (town3d/inverloch-surf-beach.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { plants, build, top, X1, WAY, PIECES } from "../town3d/inverloch-surf-beach.mjs?v=5";

const read = p => readFileSync(new URL("../" + p, import.meta.url)), sha = b => createHash("sha256").update(b).digest("hex").slice(0, 8), app = read("app.html").toString();

// height.png, unpacked: metres above sea level at a spot (x east, z south, from the middle of the model)
const png = read("town3d/height.png"), wide = png.readUInt32BE(16), deep = png.readUInt32BE(20), step = png[25] === 2 ? 3 : 4, data = []; for (let at = 8; at < png.length;) { const n = png.readUInt32BE(at); if (png.toString("latin1", at + 4, at + 8) === "IDAT") data.push(png.subarray(at + 8, at + 8 + n)); at += 12 + n; }
const raw = inflateSync(Buffer.concat(data)), row = wide * step, px = Buffer.alloc(row * deep);
for (let j = 0; j < deep; j++) { const f = raw[j * (row + 1)]; for (let i = 0; i < row; i++) { const a = i >= step ? px[j * row + i - step] : 0, b = j ? px[(j - 1) * row + i] : 0, c = i >= step && j ? px[(j - 1) * row + i - step] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[j * row + i] = raw[j * (row + 1) + 1 + i] + [0, a, b, a + b >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]; } }
const W = 8010.62, D = 6882.53, high = (i, j) => (px[j * row + i * step] << 8 | px[j * row + i * step + 1]) / 500 - 20;
const height = (x, z) => { const u = (x + W / 2) / W * wide - .5, v = (z + D / 2) / D * deep - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (high(i, j) * (1 - a) + high(i + 1, j) * a) * (1 - b) + (high(i, j + 1) * (1 - a) + high(i + 1, j + 1) * a) * b; };

test("the app asks for this ground", () => { for (const f of ["height.png", "ground.webp", "ground-2k.webp"]) assert.ok(app.includes(`"${f}?v=${sha(read("town3d/" + f))}"`), `app.html should load ${f}?v=${sha(read("town3d/" + f))}`); });

test("the dune is as high as it was designed, below the old bank behind it, all the way from the bend in the road to Ozone Street", () => {
  // x, the old bank's edge, how high the top was to be (4 m in the west, 3 m at Ozone Street), and whether the old bank stands over it (east of the surf club it's further back: test-inverloch-surf-shore.mjs)
  for (const [x, bank, m, over] of [[-2900, 1181, 4, false], [-2750, 1138, 4, false], [-2436, 1061, 3.5, false], [-2350, 1069, 3.35, false], [-2200, 1068, 3.2, false], [-2060, 1071.5, 3.1, true], [-1950, 1063.5, 3, false]]) {
    const crest = height(x, bank + 14); assert.ok(Math.abs(crest - m) < .7, `${crest.toFixed(2)} m at ${x}, for ${m}`); assert.ok(height(x, bank + 46) < 2.5, `down to the beach at ${x}`); if (over) assert.ok(height(x, bank - 6) > m + 2, `the bank behind it at ${x}`); }
});

test("Wreck Creek's mouth and the water's edge are where they were", () => {
  for (const [x, z, m] of [[-2600, 1100, 2.0], [-2590, 1130, 2.1], [-2580, 1160, 1.4]]) assert.ok(Math.abs(height(x, z) - m) < .35, `${height(x, z).toFixed(2)} at ${x}, ${z}`);
  for (const [x, edge] of [[-2800, 1236], [-2600, 1204], [-2450, 1178], [-2300, 1155], [-2100, 1150], [-1950, 1151]]) { let z = edge - 60; while (height(x, z) > .3 && z < edge + 60) z++; assert.ok(Math.abs(z - edge) < 8, `the water's edge at ${x} is at ${z}`); }
});

test("the surf club can see the sea", () => { const eye = height(-2436, 1050) * 1.5 + 2.2; for (let z = 1052; z < 1180; z += 2) assert.ok(height(-2436, z) * 1.5 < eye - (eye - .5) * (z - 1050) / 160, `the ground's in the way at ${z}`); });

test("the young grass is on the dune, off the way through, and light enough for a phone", () => {
  const P = plants(); assert.ok(P.length > 2500 && P.length < 4100, `${P.length} plants`); for (const [x, z] of P) { assert.ok(height(x, z) > 2.3, `${height(x, z).toFixed(1)} m at ${x.toFixed(0)}, ${z.toFixed(0)}`); assert.ok(x < WAY[0] || x > WAY[1]); const [a, b] = top(x); assert.ok(z > a && z < b + 2 && x < X1); }
  const parts = build(() => 0); assert.equal(parts.length, PIECES); assert.ok(parts.reduce((n, p) => n + p.positions.length / 9, 0) < 24500); assert.ok(parts.every(p => p.positions.length === p.colors.length && p.positions.every(Number.isFinite)));
});
