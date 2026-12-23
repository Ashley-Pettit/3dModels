// The model's big pieces are cut into blocks and nothing's lost (apply_blocks in tools/lidar/model_lidar.py). node --test tools/test-inverloch-blocks.mjs
// The cutter is read out of the built model and run on shapes made here, with stand-ins for three.js's classes.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), name = host.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0];
const model = readFileSync(new URL('../town3d/' + name, import.meta.url), 'utf8');
const from = model.indexOf('/*anBlocks1*/'), code = model.slice(from, model.indexOf('/*anSettle1*/', from));

class Attribute { constructor(array, itemSize, normalized = false) { Object.assign(this, { array, itemSize, normalized, count: array.length / itemSize, isBufferAttribute: true }); } }
class Geometry { constructor() { Object.assign(this, { attributes: {}, index: null, groups: [], morphAttributes: {}, userData: {}, drawRange: { start: 0, count: Infinity } }); }
  setAttribute(k, a) { this.attributes[k] = a; } setIndex(a) { this.index = a; } computeBoundingBox() {} computeBoundingSphere() {} }
class Mesh { constructor(geometry, material) { Object.assign(this, { geometry, material, name: '', visible: true, userData: {}, matrix: { copy(m) { this.from = m; } } }); } }
const [, G] = code.match(/const q=new ([\w$]+),m=/), [, A] = code.match(/q\.setAttribute\(name,new ([\w$]+)\(/), [, M] = code.match(/const q=new ([\w$]+)\(g,d\.material\)/);
const { anBlocks, anInBlocks } = new Function(G, A, M, code + ';return{anBlocks,anInBlocks}')(Geometry, Attribute, Mesh);

// a field of little triangles, each its own colour
const field = (n, wide, indexed) => { const g = new Geometry(), P = [], C = [], N = [], I = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let t = 0; t < n; t++) { const x = rnd() * wide, z = rnd() * wide / 3; for (let c = 0; c < 3; c++) { P.push(x + c % 2, t % 9, z + (c >> 1)); C.push(t % 251 / 251, c / 3, .5); N.push(0, 1, 0); } }
  g.setAttribute('position', new Attribute(new Float32Array(P), 3)); g.setAttribute('color', new Attribute(new Float32Array(C), 3)); g.setAttribute('normal', new Attribute(new Float32Array(N), 3));
  if (indexed) { for (let i = 0; i < n * 3; i++) I.push(i); for (let t = 0; t + 1 < n; t += 5) I.push(t * 3 + 2, t * 3 + 1, t * 3); g.setIndex(new Attribute(Uint32Array.from(I), 1)); } return g; };
const triangles = g => { const P = g.attributes.position.array, C = g.attributes.color.array, I = g.index?.array, n = I ? I.length : P.length / 3, out = []; for (let i = 0; i < n; i += 3) { let s = ''; for (let c = 0; c < 3; c++) { const v = (I ? I[i + c] : i + c) * 3; s += [P[v], P[v + 1], P[v + 2], C[v], C[v + 1]].join() + ';'; } out.push(s); } return out; };
const across = g => { const P = g.attributes.position.array; let a = 1e9, b = -1e9; for (let i = 0; i < P.length; i += 3) { a = Math.min(a, P[i]); b = Math.max(b, P[i]); } return b - a; };

for (const indexed of [false, true]) test(`every triangle is in one block, unchanged (${indexed ? 'shared' : 'loose'} corners)`, () => {
  const g = field(40000, 1000, indexed), all = triangles(g), blocks = anBlocks(g, 9000, 110);
  assert.ok(blocks.length >= 5 && blocks.length <= 12, `${blocks.length} blocks`);
  const got = blocks.flatMap(triangles); assert.equal(got.length, all.length); assert.deepEqual([...got].sort(), [...all].sort());
  for (const b of blocks) { assert.ok(triangles(b).length <= 9000); assert.ok(across(b) < 600); assert.deepEqual(Object.keys(b.attributes), Object.keys(g.attributes)); if (indexed) assert.ok(b.index.array instanceof Uint16Array); }
  // and in the order they were in, so what's painted over what doesn't change
  const at = new Map(all.map((t, i) => [t, i])); for (const b of blocks) { const o = triangles(b).map(t => at.get(t)); assert.ok(o.every((v, i) => !i || v > o[i - 1])); }
});

test('what is small, or kept hold of, is left whole', () => {
  assert.equal(anBlocks(field(8000, 1000), 9000, 110), null, 'few triangles');
  assert.equal(anBlocks(field(20000, 90), 9000, 110), null, 'one place');
  const kept = field(20000, 1000); kept.userData.keepArrays = true; assert.equal(anBlocks(kept, 9000, 110), null);
  const freed = field(20000, 1000); freed.attributes.color.array = null; assert.equal(anBlocks(freed, 9000, 110), null);
});

test("a part's blocks look and act like the part", () => {
  const d = Object.assign(new Mesh(field(40000, 1000), { shared: true }), { name: 'roads', castShadow: true, receiveShadow: true, renderOrder: 3, matrixAutoUpdate: false }), L = anInBlocks(d, 9000, 110);
  assert.equal(L[0], d, 'the first is the part itself, which its handle holds');
  for (const q of L) { assert.equal(q.material, d.material); assert.deepEqual([q.name, q.castShadow, q.receiveShadow, q.renderOrder, q.matrixAutoUpdate], ['roads', true, true, 3, false]); }
});

test('the model uses it for the streets, the buildings and what the app adds, and its handles reach every block', () => {
  assert.equal(model.split('...anInBlocks(').length - 1, 3, 'streets, their paint and the buildings'); assert.ok(/\.anBits=anInBlocks\(/.test(model));
  assert.ok(/\.anBits\.forEach\(q=>\{q\.matrix\.copy\(/.test(model), 'moved together'); assert.ok(/\.anBits\?\.forEach\(q=>q\.geometry\.dispose\(\)\)/.test(model), 'let go together');
  assert.ok(readdirSync(new URL('../town3d/', import.meta.url)).includes(name));
});
