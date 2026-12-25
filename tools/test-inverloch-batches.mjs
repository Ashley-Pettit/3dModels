// Parked cars and far trees are drawn in batches (apply_batches in tools/lidar/model_lidar.py). node --test tools/test-inverloch-batches.mjs
// The two classes are read out of the built model and run with stand-ins for three.js's.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), model = readFileSync(new URL('../town3d/' + host.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const from = model.indexOf('/*anBatches1*/'), end = model.indexOf('class ', model.indexOf('class anTrees', from) + 8), code = model.slice(from, end);

const attribute = (array, itemSize) => ({ array, itemSize, version: 0, ranges: [], clearUpdateRanges() { this.ranges = []; }, addUpdateRange(a, n) { this.ranges.push([a, n]); }, set needsUpdate(v) { if (v) this.version++; } });
class Instanced { constructor(geometry, material, count) { Object.assign(this, { geometry, material, count, children: [], userData: {}, visible: true, instanceMatrix: attribute(new Float32Array(count * 16), 16), instanceColor: null }); }
  setColorAt(i, c) { (this.instanceColor ??= attribute(new Float32Array(this.instanceMatrix.array.length / 16 * 3).fill(1), 3)).array.set(c.v, i * 3); } add(q) { this.children.push(q); } removeFromParent() { this.gone = true; } dispose() {} }
class Box { constructor() { this.got = []; } union(b) { this.got.push(b); } getBoundingSphere(s) { s.of = [...this.got]; return s; } }
class Sphere {} class Colour { constructor(...v) { this.v = v; } }
const pick = r => code.match(r)[1], names = [pick(/m=new ([\w$]+)\(q\.geometry/), pick(/box=new ([\w$]+)/), pick(/boundingSphere=new ([\w$]+)/), pick(/setColorAt\(0,new ([\w$]+)\(/)];
const { anCars, anTrees } = new Function(...names, code + ';return{anCars,anTrees}')(Instanced, Box, Sphere, Colour);

let next = 1; const group = () => ({ list: [], add(q) { this.list.push(q); } });
const cars = (n, level, contact) => { const ids = Array.from({ length: n }, () => next++), meshes = ['near-body', 'near-trim', 'near-panes', 'mid', 'far'].map((k, i) => { const m = new Instanced({ k }, { k }, n); m.name = 'parked-car-' + k; ids.forEach((id, j) => { m.instanceMatrix.array[j * 16] = id; if (![1, 2].includes(i)) m.setColorAt(j, new Colour(id, 0, 0)); }); return m; });
  if (contact) { const c = new Instanced({}, {}, n); c.name = 'parked-car-contact'; meshes[0].children.push(c); } return { ids, body: meshes[0], meshes, lod: { level, bounds: 'b' + ids[0] } }; };
const drawn = m => m.visible ? Array.from({ length: m.count }, (_, i) => m.instanceMatrix.array[i * 16]) : [];

test('every group of cars is drawn at its own level, once, as one piece a level', () => {
  const g = group(), A = cars(3, 0, true), B = cars(4, 1), C = cars(2, 0), D = cars(5, 3), P = new anCars(g, [A, B, C, D]); P.update();
  const [[body, trim, panes], [mid], [far]] = P.levels; assert.equal(g.list.length, 5);
  assert.deepEqual(drawn(body), [...A.ids, ...C.ids]); assert.deepEqual(drawn(mid), B.ids); assert.deepEqual(drawn(far), []); assert.equal(far.visible, false);
  assert.equal(trim.instanceMatrix, body.instanceMatrix, 'the body, the trim and the glass share one list'); assert.equal(panes.count, 5); assert.equal(P.contact.count, 5);
  assert.deepEqual(Array.from(body.instanceColor.array.subarray(0, 15)).filter((_, i) => i % 3 === 0), [...A.ids, ...C.ids], 'each in its own colour');
  assert.deepEqual([body, trim, panes, mid, far].map(m => m.castShadow), [true, false, false, true, false], 'shadows from what had them');
  assert.deepEqual(body.boundingSphere.of, [A.lod.bounds, C.lod.bounds]); assert.deepEqual(body.instanceMatrix.ranges, [[0, 80]], 'only what is used is sent');
});

test('nothing is sent again until a group changes level or a car does', () => {
  const A = cars(3, 0), B = cars(4, 2), P = new anCars(group(), [A, B]); P.update(); const near = P.levels[0][0], mid = P.levels[1][0], far = P.levels[2][0], v = near.instanceMatrix.version;
  for (let i = 0; i < 50; i++) P.update(); assert.equal(near.instanceMatrix.version, v);
  A.body.instanceMatrix.array[16] = 0; A.body.instanceMatrix.needsUpdate = true; const w = far.instanceMatrix.version; P.update();  // (one hidden, or driven off)
  assert.deepEqual(drawn(near), [A.ids[0], 0, A.ids[2]]); assert.equal(far.instanceMatrix.version, w, 'the others are left alone');
  B.lod.level = 1; P.update(); assert.deepEqual([drawn(mid), drawn(far)], [B.ids, []]);
});

test('cars the app adds later join the same pieces', () => {
  const g = group(), A = cars(3, 0), P = new anCars(g, [A]); P.update(); const old = P.levels.flat(), B = cars(2, 0); P.more([B]); P.update();
  assert.ok(old.every(m => m.gone)); assert.deepEqual(drawn(P.levels[0][0]), [...A.ids, ...B.ids]);
});

test('four squares of far trees are one piece while all four are far, and themselves again as soon as one is not', () => {
  const g = group(), tree = (key, level) => { const mesh = new Instanced({}, {}, 2); mesh.name = 'tree-far'; mesh.setColorAt(0, new Colour(1, 1, 1)); mesh.instanceMatrix.array[0] = next++; mesh.visible = level === 2; return [key, { level, bounds: key }, mesh]; };
  const L = [tree('0:0:0', 2), tree('0:1:0', 2), tree('0:0:1', 2), tree('0:1:1', 2), tree('1:0:0', 2), tree('0:2:0', 2), tree('0:-1:0', 2)], T = new anTrees(g, L);
  assert.equal(T.all.length, 1, 'a kind on its own, or a square, stays as it is'); const one = T.all[0].m; assert.equal(one.count, 8); assert.equal(one.visible, false);
  T.update(); assert.equal(one.visible, true); assert.deepEqual(L.map(q => q[2].visible), [false, false, false, false, true, true, true]);
  L[1][1].level = 1; T.update(); assert.equal(one.visible, false); assert.deepEqual(L.slice(0, 4).map(q => q[2].visible), [true, false, true, true]);
});
