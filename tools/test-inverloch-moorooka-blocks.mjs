// What the app adds to Moorooka is drawn in blocks that share one list of corners, and nothing's lost (tools/moorooka/blocks.py); its standing cars have lighter trim (townCarTrim in app.html).
// node --test tools/test-inverloch-moorooka-blocks.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const model = readFileSync(new URL('../town3d/moorooka/moorooka-model.js', import.meta.url), 'utf8'), app = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const from = model.indexOf('/*anMooBlocks1*/'), code = model.slice(from, model.indexOf('/*anMooBlocksEnd*/', from));
class V { constructor() { this.set(0, 0, 0); } set(x, y, z) { Object.assign(this, { x, y, z }); return this; } distanceTo(b) { return Math.hypot(this.x - b.x, this.y - b.y, this.z - b.z); } }
class Box { constructor() { this.min = new V(); this.max = new V(); } clone() { return new Box(); } getCenter(v) { return v.set((this.min.x + this.max.x) / 2, (this.min.y + this.max.y) / 2, (this.min.z + this.max.z) / 2); } }
class Sphere { constructor() { this.center = new V(); this.radius = 0; } clone() { return new Sphere(); } }
class Attribute { constructor(array, itemSize) { Object.assign(this, { array, itemSize, count: array.length / itemSize }); } }
class Geometry { constructor() { Object.assign(this, { attributes: {}, index: null, groups: [], userData: {}, drawRange: { start: 0, count: Infinity } }); } setAttribute(k, a) { this.attributes[k] = a; } setIndex(a) { this.index = a; }
  setDrawRange(start, count) { this.drawRange = { start, count }; } computeBoundingBox() { this.boundingBox = new Box(); } computeBoundingSphere() { this.boundingSphere = new Sphere(); } }
class Mesh { constructor(geometry, material = { transparent: false }) { Object.assign(this, { geometry, material, name: '', visible: true, castShadow: true, receiveShadow: true, renderOrder: 0, matrix: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], copy() {} } }); this.matrixWorld = this.matrix; } }
const [, G] = code.match(/const q=i\?new ([\w$]+):g/), [, M] = code.match(/const m=i\?new ([\w$]+)\(q,d\.material\)/);
const { anMooBlocks, anCarSun } = new Function(G, M, code + ';return{anMooBlocks,anCarSun}')(Geometry, Mesh);

// boxes without lids of every size, over 900 m of flat ground, some lying on it and some up in the air
const field = (n, indexed) => { const g = new Geometry(), P = [], C = [], I = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let b = 0; b < n; b++) { const x = rnd() * 900, z = rnd() * 300, s = [.1, .3, .6, 2, 6][b % 5], y = b % 3 ? 3 : 0, q = [[x, z], [x + s, z], [x + s, z + s], [x, z + s]];
    for (let i = 0; i < 4; i++) { const [a, c] = [q[i], q[(i + 1) % 4]]; for (const [p, h] of [[a, 0], [c, 0], [c, s], [a, 0], [c, s], [a, s]]) { P.push(p[0], y + h * (b % 3 ? 1 : .05), p[1]); C.push(b / n, i / 4, .5); } } }
  g.setAttribute('position', new Attribute(new Float32Array(P), 3)); g.setAttribute('color', new Attribute(new Float32Array(C), 3)); if (indexed) { for (let i = 0; i < P.length / 3; i++) I.push(i); g.setIndex(new Attribute(Uint32Array.from(I), 1)); } return g; };
const read = (g, [a, n] = [g.drawRange.start, g.drawRange.count]) => { const P = g.attributes.position.array, C = g.attributes.color.array, I = g.index?.array, out = []; for (let i = a; i < a + n; i += 3) { let s = ''; for (let c = 0; c < 3; c++) { const v = (I ? I[i + c] : i + c) * 3; s += [P[v], P[v + 1], P[v + 2], C[v], C[v + 1]].join() + ';'; } out.push(s); } return out; };
const flat = { yAt: () => 0 }, see = (m, away, tall = 780) => { const s = m.geometry.boundingSphere, cam = { projectionMatrix: { elements: [0, 0, 0, 0, 0, 1.73] }, matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, s.center.x + s.radius + away, s.center.y, s.center.z, 1] } }; m.onBeforeRender({ domElement: { height: tall } }, null, cam, m.geometry); return m.geometry.drawRange.count; };

for (const indexed of [false, true]) test(`every triangle is in one block, unchanged, off one copy (${indexed ? 'shared' : 'loose'} corners)`, () => {
  const g = field(3000, indexed), all = read(g, [0, 3000 * 24]), d = new Mesh(g), L = anMooBlocks(d, flat);
  assert.equal(L[0], d, 'the first is the part itself, which its handle holds'); assert.ok(L.length >= 6, `${L.length} blocks`);
  assert.deepEqual(L.flatMap(m => read(m.geometry)).sort(), all.sort());
  for (const m of L) { assert.equal(m.material, d.material); for (const k in g.attributes) assert.equal(m.geometry.attributes[k], g.attributes[k], 'one copy on the graphics chip'); assert.equal(m.geometry.index, g.index);
    const { min, max } = m.geometry.boundingBox; assert.ok(m.geometry.drawRange.count / 3 <= 5000 || Math.max(max.x - min.x, max.z - min.z) < 90); assert.ok(m.geometry.boundingSphere.radius > 1 && m.geometry.boundingSphere.radius < 400); }
});
test('the sun leaves out what is small or on the ground, and the finer shadows keep all of it', () => {
  const L = anMooBlocks(new Mesh(field(3000)), flat);
  for (const m of L) { const g = m.geometry, whole = { ...g.drawRange }, sun = w => m.onBeforeShadow({ getRenderTarget: () => ({ width: w }) }, m, null, { projectionMatrix: { elements: [2 / 110] } }, g);
    sun(1024); const kept = read(g); assert.ok(kept.length > 0 && kept.length < whole.count / 3 / 2); for (const t of kept) { const y = t.split(';').slice(0, 3).map(c => +c.split(',')[1]); assert.ok(Math.max(...y) > 1); }
    m.onAfterShadow(null, m, null, null, g); assert.deepEqual(g.drawRange, whole); sun(2048); assert.deepEqual(g.drawRange, whole); m.onAfterShadow(null, m, null, null, g); }
});
test('close up all of it is drawn, and further off only what you could see', () => {
  const m = anMooBlocks(new Mesh(field(3000)), flat)[0], n = [5, 100, 250, 500, 1200].map(a => see(m, a)); assert.equal(n[0], m.geometry.userData.anRun.all); assert.equal(n[1], n[0], 'nothing goes within 100 m');
  assert.ok(n[2] < n[1] && n[3] < n[2] && n[4] <= n[3], n.join()); assert.ok(see(m, 250, 2000) > n[2], 'more dots, more detail'); see(m, 5);
});
test('left whole: few triangles, see-through, or kept hold of', () => {
  assert.equal(anMooBlocks(new Mesh(field(20)), flat).length, 1); assert.equal(anMooBlocks(new Mesh(field(3000), { transparent: true }), flat).length, 1); const g = field(3000); g.userData.keepArrays = true; assert.equal(anMooBlocks(new Mesh(g), flat).length, 1);
});
test("the sun sees a parked car's body and glass, not its trim", () => { const g = new Geometry(), m = new Mesh(g); g.groups = [0, 1, 2].map(i => ({ start: i * 9, count: 9, materialIndex: i })); anCarSun(m); assert.deepEqual(g.groups.map(q => { m.onBeforeShadow(0, m, 0, 0, g, 0, q); return g.drawRange.count; }), [Infinity, 0, Infinity]); m.onAfterShadow(0, m, 0, 0, g); assert.equal(g.drawRange.count, Infinity); });
test('the model uses it, and a part\'s blocks move and go together', () => {
  for (const s of ['e.add(...anMooBlocks(h,this.hf))', 'a.anBits.forEach(q=>{q!==a&&(q.matrix.copy(a.matrix)', 'r.anBits.forEach(q=>q.geometry.dispose())', 'forceSinglePass:!0', 'g.depthWrite=!1,g.forceSinglePass=!0', 'this.scene.matrixAutoUpdate=!1']) assert.equal(model.split(s).length, 2, s);
  assert.ok(+app.match(/moorooka-model\.js\?v=(\d+)/)[1] >= 118);
});
test('a car that only stands there has lighter trim, and the same outside', () => {
  const line = k => app.slice(app.indexOf(k), app.indexOf('\n', app.indexOf(k))), part = app.slice(app.indexOf('  const TOWN_DRIVES = ['), app.indexOf('  // ...and that car\'s window panes')), trim = app.slice(app.indexOf('const townCarFew = []'), app.indexOf('  window.anCarShape = '));
  const { townCarPart, townCarMore } = new Function(`${line('const TOWN_CAR_SHAPES =')}\nconst townCarCache = [];\n${trim}\n${part}\nreturn { townCarPart, townCarMore };`)();
  for (const k of [0, 1, 2]) { const whole = townCarPart(k, '#a8262c').positions, a = { positions: whole.slice(0, whole.length - townCarMore(k).length * 18) }  /* (without its mirrors and such, which one you drive has as well: test-inverloch-at-the-wheel.mjs) */, b = townCarPart(k, '#a8262c', true), size = p => [0, 1, 2].flatMap(e => { let lo = 9, hi = -9; for (let i = e; i < p.length; i += 3) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); } return [lo, hi]; });
    assert.ok(b.positions.length < a.positions.length * .85, `${a.positions.length / 9} to ${b.positions.length / 9}`); assert.deepEqual(size(b.positions), size(a.positions)); assert.equal(b.normals.length, b.positions.length); assert.ok(b.positions.every(Number.isFinite)); }
});
