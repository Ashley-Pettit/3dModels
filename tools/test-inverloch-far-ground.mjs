// The ground a long way off has fewer triangles, at High and Ultra (apply_far_ground in tools/lidar/model_lidar.py). node --test tools/test-inverloch-far-ground.mjs
// Read out of the built model and run on ground made here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), model = readFileSync(new URL('../town3d/' + host.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const from = model.indexOf('/*anFarGround1*/'), code = model.slice(from, model.indexOf('function sy(', from));
class Mesh { constructor(geometry, material) { Object.assign(this, { geometry, material, visible: true }); } }
const { anThin, anFarGround } = new Function(code.match(/far=new ([\w$]+)\(make/)[1], code + ';return{anThin,anFarGround}')(Mesh);

const N = 129, square = (x0, h) => { const pos = new Float32Array(N * N * 3), nor = new Float32Array(N * N * 3), uv = new Float32Array(N * N * 2), idx = new Uint16Array(128 * 128 * 6); let f = 0;
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const x = x0 + i * 10, z = j * 10, a = (h(x + 10, z) - h(x - 10, z)) / 20, b = (h(x, z + 10) - h(x, z - 10)) / 20, l = Math.hypot(a, 1, b); pos.set([x, h(x, z), z], k * 3); nor.set([-a / l, 1 / l, -b / l], k * 3); uv.set([i / 128, j / 128], k * 2); if (i < 128 && j < 128) { idx.set([k, k + N, k + 1, k + 1, k + N, k + N + 1], f); f += 6; } } return { pos, nor, uv, idx }; };
const hills = (x, z) => Math.sin(x / 210) * 9 + Math.cos(z / 160) * 7 + Math.sin((x + z) / 45) * .35, flat = () => 3;
const edge = (t, x) => { const out = []; for (let i = 0; i < t.pos.length; i += 3) if (t.pos[i] === x) out.push(t.pos[i + 2] + ':' + t.pos[i + 1].toFixed(4)); return out.sort(); };

test('flat ground is nearly all edge; hills keep what shows, and much less than all of it', () => { const a = anThin(square(0, flat)), b = anThin(square(0, hills)); assert.ok(a.idx.length / 3 < 2400, String(a.idx.length / 3)); assert.ok(b.idx.length < a.idx.length * 14 && b.idx.length / 3 < 24000, String(b.idx.length / 3)); });
test('it covers the square once, facing up', () => { for (const h of [flat, hills]) { const t = anThin(square(0, h)), P = t.pos; let sum = 0; for (let i = 0; i < t.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => t.idx[i + k] * 3), up = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]); assert.ok(up > 0); sum += up / 2; } assert.ok(Math.abs(sum - 1280 * 1280) < 1); } });
test('its edges keep every point where it was, so nothing opens up beside it', () => { const whole = square(0, hills), thin = anThin(whole), next = square(1280, hills); assert.equal(edge(thin, 1280).length, N); assert.deepEqual(edge(thin, 1280), edge(whole, 1280)); assert.deepEqual(edge(thin, 1280), edge(next, 1280)); });
test("inside, it's never over the real ground by more than a few centimetres, or far under it", () => { const t = anThin(square(0, hills)), P = t.pos; let over = -9, under = 9; for (let i = 0; i < t.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => t.idx[i + k] * 3); for (const [u, v] of [[.33, .33], [.2, .6], [.6, .2]]) { const w = 1 - u - v, q = [0, 1, 2].map(k => P[a + k] * w + P[b + k] * u + P[c + k] * v), x = Math.round(q[0] / 10) * 10, z = Math.round(q[2] / 10) * 10; if (Math.hypot(x - q[0], z - q[2]) > .5) continue; const d = q[1] - hills(q[0], q[2]); over = Math.max(over, d); under = Math.min(under, d); } } assert.ok(over < .1 && under > -.75, `${over.toFixed(2)} over, ${under.toFixed(2)} under`); });
test('one or the other is drawn, by how far off you are, and it does not flick between them', () => {
  const G = new anFarGround(), list = [], t = square(0, flat), near = new Mesh({ boundingBox: null, computeBoundingBox() { this.boundingBox = { clone: () => ({ distanceToPoint: p => p }) }; } }, { shared: true }); G.add({ add: q => list.push(q) }, near, t, q => q);
  const [far] = list, on = () => { assert.notEqual(near.visible, far.visible); return far.visible; }; assert.equal(far.material, near.material); assert.equal(far.name, 'terrain'); assert.equal(on(), false);
  G.update(600); assert.equal(on(), false); G.update(630); assert.equal(on(), true); G.update(600); assert.equal(on(), true); G.update(540); assert.equal(on(), false);
  G.add({ add: q => list.push(q) }, near, { ...t, idx: t.idx.slice(6) }, q => q); assert.equal(list.length, 1, 'a square with a hole in it is left alone');
});
test('only where the ground is a point every 10 m, and the model asks it each time the trees are asked', () => { assert.match(model, /anFarG=i\.dx<15\?new anFarGround:null/); assert.match(model, /this\.anGround\?\.anFar\?\.update\([\w$]+\.position\)/); });
test('how long it takes', () => { const t = square(0, hills); anThin(t); const a = performance.now(); for (let i = 0; i < 32; i++) anThin(t); console.log(`# 32 squares: ${(performance.now() - a).toFixed(0)} ms`); });
