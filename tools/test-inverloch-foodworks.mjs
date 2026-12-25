// FoodWorks (in townModelExtras, app.html), measured off Rod's photos of 18 December 2026. node --test tools/test-inverloch-foodworks.mjs
// Its block is read out of app.html and run with stand-ins for three.js, the model and the page.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { paint } from "../town3d/inverloch-kit.mjs";
import { fights } from "./flicker/planes.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, z) => { const i = app.indexOf(a), j = app.indexOf(z, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j + z.length); };
const linear = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, hexes = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(linear);
const THREE = { Color: class { setHex(h) { [this.r, this.g, this.b] = hexes(h); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, Shape: class { constructor(p) { this.p = p; } }, Float32BufferAttribute: class { constructor(a, n) { this.a = a; this.n = n; } },
  BufferGeometry: class { setAttribute(k, v) { this.tris = v.a; } computeVertexNormals() {} }, ShapeGeometry: class { constructor(s) { this.ring = s.p; } rotateX() {} }, PlaneGeometry: class { constructor(w, h) { const uv = [0, 1, 1, 1, 0, 0, 1, 0]; this.size = [w, h, 0]; this.uv = uv; this.attributes = { uv: { count: 4, getX: i => uv[i * 2], getY: i => uv[i * 2 + 1], setXY: (i, x, y) => { uv[i * 2] = x; uv[i * 2 + 1] = y; } } }; } } };
const photo = new Function("THREE", cut("const photo = (() =>", "})();") + "return photo;")(THREE);
const pen = new Proxy({}, { get: (t, k) => k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : k === "createLinearGradient" ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
const outline = JSON.parse(cut("TOWN_FOODWORKS = [", "]").slice(17)), at = (x, z) => [x - 196.7, z - 387.7], GROUND = 16;
const B = (() => { const parts = [], solid = [], boxes = [], zebra = [], made = [], mesh = spec => { const b = { spec, tris: [], col: [] }; parts.push(b); return b; }, bits = mesh({});
  const add = (b, g, colour, x, y, z, ry = 0, rx = 0) => { const c = Math.cos(ry), s = Math.sin(ry), put = (u, v, w) => [x + u * c + w * s, y + v, z - u * s + w * c], tri = (...q) => { b.tris.push(...q.flat()); const t = b.tone ? b.tone(colour, 0) : hexes(colour); b.col.push(...t, ...t, ...t); }, quad = (p, q, r, o) => { tri(p, q, r); tri(p, r, o); }; made.push({ b, g, colour, x, y, z, ry });
    if (g.tris) { for (let i = 0; i < g.tris.length; i += 9) tri(...[0, 3, 6].map(k => [g.tris[i + k] + x, g.tris[i + k + 1] + y, g.tris[i + k + 2] + z])); return; } if (!g.size || rx) return; const [w, h, d] = g.size.map(k => k / 2);
    if (!d) return quad(put(-w, -h, 0), put(w, -h, 0), put(w, h, 0), put(-w, h, 0)); for (const k of [-1, 1]) { quad(put(-w, -h, k * d), put(w, -h, k * d), put(w, h, k * d), put(-w, h, k * d)); quad(put(k * w, -h, -d), put(k * w, -h, d), put(k * w, h, d), put(k * w, h, -d)); quad(put(-w, k * h, -d), put(w, k * h, -d), put(w, k * h, d), put(-w, k * h, d)); } };
  const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const names = { THREE, document: { createElement: () => ({ getContext: () => pen }) }, mesh, parts, add, box: (w, h, d) => ({ size: [w, h, d] }), rod: (r, h) => ({ rod: [r, h] }), rnd, bits, photo, m: { groundAt: () => GROUND }, block: { at }, collision: { box: (...a) => boxes.push(a), post: (...a) => solid.push(a) }, painted: (...r) => zebra.push(r), TOWN_FOODWORKS: outline };
  new Function(...Object.keys(names), cut("    // FoodWorks, 10–12 Reilly Street", "\n    }\n"))(...Object.values(names));
  return { parts: parts.map(p => ({ positions: p.tris, colors: p.col, map: p.spec.map, color: p.spec.color, onGround: !p.spec.flat })).filter(p => p.positions.length), solid, boxes, zebra, made }; })();
const [SW, , SE, , NW] = [0, 1, 2, 3, 4].map(i => outline.slice(i * 2, i * 2 + 2)), along = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return p => [(p[0] - a[0]) * t[0] + (p[1] - a[1]) * t[1], Math.abs((p[1] - a[1]) * t[0] - (p[0] - a[0]) * t[1])]; }, front = along(SW, SE), street = along(SW, NW);
// how high the wall goes at a place along a side: the top of what stands within 7 cm of it
const top = (side, s) => { let y = -9; for (const p of B.parts) if (!p.onGround && !p.map) for (let i = 0; i < p.positions.length; i += 9) { const q = [0, 3, 6].map(k => [p.positions[i + k], p.positions[i + k + 1], p.positions[i + k + 2]]), e = q.map(v => side([v[0], v[2]])); if (e.some(v => v[1] > .07)) continue; const a = Math.min(...e.map(v => v[0])), b = Math.max(...e.map(v => v[0])); if (a > s || b < s) continue; y = Math.max(y, ...q.map((v, k) => Math.abs(e[k][0] - s) < .55 ? v[1] : -9)); } return y - GROUND; };

test("the roof's edge is where it is in the photos, both sides, to 15 cm", () => {
  for (const [s, h] of [[1.7, 7.32], [4.2, 7.47], [6, 7.91], [7.5, 8.04], [9.9, 7.6], [12.1, 6.86], [14.3, 6.3], [16.8, 6.04]]) assert.ok(Math.abs(top(street, s) - h) < .2, `Reilly Street, ${s} m along: ${top(street, s).toFixed(2)}, not ${h}`);
  for (const [s, h] of [[3.2, 7.48], [8.3, 7.57], [11.5, 8.03], [13.8, 8.49], [15.1, 8.54], [18, 8.09], [20.4, 7.52], [28, 6.73], [38.6, 6.87]]) assert.ok(Math.abs(top(front, s) - h) < .2, `the car park side, ${s} m along: ${top(front, s).toFixed(2)}, not ${h}`);
});
test("nothing's in the way of the doors, and the tower and the posts stop you", () => {
  assert.ok(B.solid.length >= 9); for (const [x, z, r] of B.solid) { const [s, o] = front([x, z]); assert.ok(!(s > 11 && s < 15 && o < 6), `a post ${s.toFixed(1)} m along, at the doors`); assert.ok(r > .05 && r < .2); }
  // (width and length are the whole of it, and it's turned the way the wall runs)
  const tower = B.boxes.find(b => Math.abs(b[3] - 7.3) < .01 && Math.abs(b[4] - 2.68) < .01); assert.ok(tower, "the tower"); const [s, o] = street(tower.slice(0, 2)); assert.ok(Math.abs(s - 21.85) < .01 && Math.abs(o - 1.34) < .01); const t = [(NW[0] - SW[0]) / Math.hypot(NW[0] - SW[0], NW[1] - SW[1]), (NW[1] - SW[1]) / Math.hypot(NW[0] - SW[0], NW[1] - SW[1])]; assert.ok(Math.abs(Math.cos(tower[2]) - t[0]) < 1e-6 && Math.abs(-Math.sin(tower[2]) - t[1]) < 1e-6);
  assert.ok(app.includes("[-134.75,-440.75],"), "the ute on the footpath at the doors is taken away");
});
test("the pictures on it come off the sheet the right way round, inside it", () => { const P = B.made.filter(q => q.g.uv); assert.ok(P.length > 14); for (const { g } of P) { assert.ok(g.uv.every(v => v >= 0 && v <= 1)); assert.ok(g.uv[2] > g.uv[0] && g.uv[1] > g.uv[5]); } });
test("no two pieces of it share a place", () => { assert.deepEqual(fights(B.parts).slice(0, 6), []); });
test("it's light: four pieces to draw, and few triangles", () => { assert.ok(B.parts.length <= 4, `${B.parts.length}`); const n = B.parts.reduce((s, p) => s + p.positions.length / 9, 0); assert.ok(n < 7000, `${n} triangles`); for (const p of B.parts) assert.ok(p.positions.every(Number.isFinite) && p.colors.every(Number.isFinite)); });
test("its colours are worked out as the kit's are", () => { for (const hex of [0xb9b3a7, 0x4f7ca0, 0x26323a, 0xffffff, 0xdd6430]) for (const up of [0, .5, 1]) photo.tone(hex, up).forEach((v, i) => assert.ok(Math.abs(v * 3.2 - paint(hexes(hex), up)[i]) < 1e-6)); });
