// What's on the town centre's flat roofs (roofDetail in app.html, apply_roofs in tools/lidar/model_lidar.py). node --test tools/test-inverloch-roofs.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fights } from './flicker/planes.mjs';

const app = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), model = readFileSync(new URL('../town3d/' + app.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const from = app.indexOf('  function roofDetail('), code = app.slice(from, app.indexOf('  globalThis.anRoofDetail = roofDetail;', from)), roofDetail = new Function(code + 'return roofDetail;')();
const RED = [.3, .05, .02], build = (ring, o = {}) => { const p = { positions: [], colors: [] }, made = roofDetail(ring, 10, { roof: RED, ...o }, (...v) => { assert.equal(v.length, 13); assert.ok(v.every((k, i) => i === 12 ? k.every(c => c >= 0 && c <= 1) : Number.isFinite(k))); for (const k of [0, 1, 2, 0, 2, 3]) { p.positions.push(...v.slice(k * 3, k * 3 + 3)); p.colors.push(...v[12]); } }); return { p, made }; };
const RINGS = { oblong: [0, 0, 30, 0, 30, 16, 0, 16], turned: [0, 0, 20, 12, 10, 28, -10, 16], 'an L': [0, 0, 40, 0, 40, 12, 18, 12, 18, 30, 0, 30], 'cut corner': [0, 0, 22, 0, 26, 5, 26, 20, 0, 20] };
const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) if (R[i + 1] > z !== R[j + 1] > z && x < (R[j] - R[i]) * (z - R[i + 1]) / (R[j + 1] - R[i + 1]) + R[i]) c = !c; return c; };
const back = R => { const o = []; for (let i = R.length - 2; i >= 0; i -= 2) o.push(R[i], R[i + 1]); return o; };

test('it all stays on the roof, whichever way round the outline goes, and is seen from above', () => { for (const [name, R] of Object.entries(RINGS)) for (const ring of [R, back(R)]) for (const rim of [0, .5]) { const { p, made } = build(ring, { rim, units: rim ? [8, 8] : [] }), P = p.positions; assert.ok(made > 60 && made < 900, `${name}: ${made}`); assert.equal(P.length, made * 9);
  const cx = P.reduce((s, v, i) => i % 3 ? s : s + v, 0) / (P.length / 3), cz = P.reduce((s, v, i) => i % 3 === 2 ? s + v : s, 0) / (P.length / 3);
  for (let i = 0; i < P.length; i += 3) { assert.ok(P[i + 1] >= 10 && P[i + 1] < 11.1); assert.ok(inside(ring, P[i] + (cx - P[i]) * .002, P[i + 2] + (cz - P[i + 2]) * .002) || name === 'an L', `${name} ${P[i]} ${P[i + 2]}`); }
  for (let i = 0; i < P.length; i += 9) { const y = [P[i + 1], P[i + 4], P[i + 7]]; if (Math.max(...y) - Math.min(...y) > 1e-9) continue; const ny = (P[i + 5] - P[i + 2]) * (P[i + 6] - P[i]) - (P[i + 3] - P[i]) * (P[i + 8] - P[i + 2]); assert.ok(ny > 0, `${name}: facing down`); } } });
test('nothing on it is in the same place as anything else, or as the roof', () => { for (const [name, R] of Object.entries(RINGS)) for (const rim of [0, .5]) { const { p } = build(R, { rim, units: rim ? [8, 8] : [] }), deck = { positions: [], colors: [] }; if (name !== 'an L') for (let i = 2; i + 2 < R.length; i += 2) { for (const k of [0, i, i + 2]) { deck.positions.push(R[k], 10, R[k + 1]); deck.colors.push(...RED); } } assert.deepEqual(fights([p, deck]), [], `${name}, rim ${rim}`); } });
test('the same every time, a phone gets less, and a shed gets nothing', () => { const R = RINGS.oblong; assert.deepEqual(build(R).p, build(R).p); assert.ok(build(R, { few: true }).made < build(R).made * .7); assert.equal(build([0, 0, 5, 0, 5, 5, 0, 5]).made, 0); assert.ok(build(R, { extras: false }).made < build(R).made); });
test("the model asks for it on its flat roofs in town, and doesn't need it", () => { assert.match(model, /\/\*anRoofs1\*\/const anU=\[\];/); assert.match(model, /m&&globalThis\.anRoofDetail\?\.\(a,_-\.05,\{roof:T,wall:Wt\(S,\.96\),rim:\.5,units:anU,few:!!globalThis\.anRoofFew\}/); assert.ok(app.includes('globalThis.anRoofFew = touch;')); });
