// The small things the app adds throw no shadow (apply_cast in tools/lidar/model_lidar.py). node --test tools/test-inverloch-cast.mjs
// The code is read out of the built model and run on shapes made here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), model = readFileSync(new URL('../town3d/' + host.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const from = model.indexOf('/*anCast1*/'), { anCast } = new Function(model.slice(from, model.indexOf('/*anBlocks1*/', from)) + ';return{anCast}')();
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], flat = { yAt: () => 0 };

const box = (P, x, y, z, w, h, d) => { const c = (i, j, k) => [x + i * w, y + j * h, z + k * d], q = (a, b, e, f) => P.push(...a, ...b, ...e, ...a, ...e, ...f);
  q(c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)); q(c(1, 0, 0), c(0, 0, 0), c(0, 1, 0), c(1, 1, 0)); q(c(1, 0, 1), c(1, 0, 0), c(1, 1, 0), c(1, 1, 1)); q(c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), c(0, 1, 0)); q(c(0, 1, 1), c(1, 1, 1), c(1, 1, 0), c(0, 1, 0)); };
const mesh = (P, more = {}) => { const n = P.length / 3, C = Float32Array.from(P, (_, i) => Math.floor(i / 9) / n), a = (array, itemSize) => ({ array, itemSize, count: array.length / itemSize });
  return { castShadow: true, matrix: { elements: more.matrix || ID }, geometry: { attributes: { position: a(Float32Array.from(P), 3), color: a(C, 3) }, index: null, groups: [], userData: { ...more.userData }, drawRange: { start: 0, count: Infinity } } }; };
const tris = (g, n = 1e9) => { const P = g.attributes.position.array, C = g.attributes.color.array, out = []; for (let i = 0; i < Math.min(P.length, n * 3); i += 9) out.push([...P.slice(i, i + 9), C[i]].join()); return out; };
const drawn = d => { let n; d.onBeforeShadow?.(0, d, 0, 0, d.geometry); n = d.geometry.drawRange.count; d.onAfterShadow?.(0, d, 0, 0, d.geometry); return n; };

test('walls and posts throw a shadow, and pickets, handles and paving do not', () => {
  const P = []; for (let i = 0; i < 20; i++) box(P, i * .15, .2, 0, .07, 1.1, .02); box(P, 5, 0, 0, 6, 3, .2); for (let i = 0; i < 9; i++) box(P, 6 + i * .3, 1, .3, .12, .12, .05); box(P, 12, 0, 0, .2, 4, .2); box(P, 0, .02, 4, 20, .1, 3);
  const d = mesh(P), all = tris(d.geometry); anCast(d, flat); assert.equal(drawn(d), 2 * 10 * 3, 'the wall and the post, and nothing else'); assert.equal(d.geometry.drawRange.count, Infinity, 'and all of it is there to be seen');
  const got = tris(d.geometry); assert.deepEqual([...got].sort(), [...all].sort(), 'no triangle lost or changed'); const shade = tris(d.geometry, 60); assert.deepEqual(shade, all.filter(t => shade.includes(t)), 'in the order they were in');
});
test('a thing of all small bits throws none; one of all big ones is left as it was', () => {
  const P = []; for (let i = 0; i < 20; i++) box(P, i, 1, 0, .1, .1, .1); const d = mesh(P); anCast(d, flat); assert.equal(d.castShadow, false);
  const Q = []; for (let i = 0; i < 20; i++) box(Q, i * 3, 0, 0, 2, 3, 1); const e = mesh(Q); anCast(e, flat); assert.equal(e.castShadow, true); assert.equal(e.onBeforeShadow, undefined);
});
test('what moves is not judged by how high it stood, and what is kept hold of is left alone', () => {
  const P = []; for (let i = 0; i < 20; i++) box(P, i * 3, 0, 0, 2, .3, 1); const car = mesh(P, { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 9, 0, 9, 1] }); anCast(car, flat); assert.equal(drawn(car), Infinity); assert.equal(car.castShadow, true);
  const kept = mesh(P, { userData: { keepArrays: true } }); anCast(kept, flat); assert.equal(kept.castShadow, true);
});
test("it's in the model, before the shapes are packed, and Ultra with high quality shadows keeps them all", () => {
  assert.match(model, /r\.onMesh\|\|globalThis\.anFineShadow\|\|anCast\(q,this\.hf\);anPack\(q\.geometry\)/); assert.match(host, /globalThis\.anFineShadow = lock === "ultra" && !globalThis\.anUltraShadow;/);
});
