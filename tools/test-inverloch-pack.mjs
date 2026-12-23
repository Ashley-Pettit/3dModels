// Which way a shape faces and its colour are packed smaller (apply_pack in tools/lidar/model_lidar.py). node --test tools/test-inverloch-pack.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), model = readFileSync(new URL('../town3d/' + host.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const from = model.indexOf('/*anPack1*/'), code = model.slice(from, model.indexOf('/*anBlocks1*/', from));
class Attribute { constructor(array, itemSize, normalized = false) { Object.assign(this, { array, itemSize, normalized, count: array.length / itemSize, isBufferAttribute: true }); } }
const { anPack } = new Function(code.match(/extends ([\w$]+)\{/)[1], code + ';return{anPack}')(Attribute);
const shape = (n, f, userData = {}) => ({ userData, attributes: { position: new Attribute(new Float32Array(n * 3), 3), normal: new Attribute(Float32Array.from({ length: n * 3 }, (_, i) => f(i, true)), 3), color: new Attribute(Float32Array.from({ length: n * 3 }, (_, i) => f(i, false)), 3) }, setAttribute(k, a) { this.attributes[k] = a; } });
const wave = (i, up) => up ? Math.sin(i * 1.7) : Math.abs(Math.cos(i)) ** 6;

test('a third smaller, and as good as the same', () => {
  const g = shape(900, wave), { position, normal, color } = g.attributes; anPack(g); const N = g.attributes.normal, C = g.attributes.color;
  assert.equal(g.attributes.position, position, 'where things are is never touched'); assert.equal(position.array.byteLength + N.data.array.byteLength + C.data.array.byteLength, 900 * 24, '24 bytes a corner, not 36');
  for (let i = 0; i < 900; i++) for (const [k, at] of ['getX', 'getY', 'getZ'].entries()) { assert.ok(Math.abs(N[at](i) - normal.array[i * 3 + k]) <= .5 / 127 + 1e-6); assert.ok(Math.abs(C[at](i) - color.array[i * 3 + k]) <= .5 / 65535 + 1e-6); }
  // three.js reads three of every four numbers, scaled to 1, and counts the corners from the array: the same shader as before (a colour of four would be another)
  for (const a of [N, C]) assert.deepEqual([a.itemSize, a.normalized, a.count, a.isInterleavedBufferAttribute, a.offset, a.data.itemSize], [3, true, 900, true, 0, 4]);
  anPack(g); assert.equal(g.attributes.normal, N, 'and only once');
});

test('what would not survive it is left as it was', () => {
  const bright = shape(900, (i, up) => up ? 0 : 1.4), c = bright.attributes.color; anPack(bright); assert.equal(bright.attributes.color, c, 'colours brighter than white');
  const small = shape(100, wave), n = small.attributes.normal; anPack(small); assert.equal(small.attributes.normal, n, 'little shapes: nothing to save');
  const kept = shape(900, wave, { keepArrays: true }), k = kept.attributes.normal; anPack(kept); assert.equal(kept.attributes.normal, k);
});

test("the packed numbers are let go of once they're on the graphics chip, as the others are", () => assert.ok(/([\w$]+)\.array=[\w$]+\.get\([\w$]+\),\1\.data&&\(\1\.data\.array=\1\.array\)/.test(model)));
