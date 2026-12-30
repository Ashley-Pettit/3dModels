// The parked cars' lighter trim (apply_trim in tools/lidar/model_lidar.py), made by the model's own code. node --test tools/test-inverloch-car-trim.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), b = readFileSync(new URL('../town3d/' + host.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const cut = (a, z) => { const i = b.indexOf(a); assert.ok(i >= 0, a); return b.slice(i, b.indexOf(z, i)); };
const make = new Function('k', 'ie', 'P', 'Wt', cut('class ae{', '}build()') + '}build(){return this.pos}}' + cut('function zc(', 'function Fc(') + cut('function mf(', 'const Mf=') + cut('function kc(', 'function _a(')
  + 'return(i,few)=>{const t=new ae,e=new ae,n=new ae;kc(i,t,e,P(1),n,few);return{body:t.build(),trim:e.build(),panes:n.build()}}')((o, k, v) => o[k] = v, { clamp: (x, a, c) => Math.min(c, Math.max(a, x)) }, () => [1, 1, 1], c => c);
const size = P => [0, 1, 2].map(c => { let a = 1e9, z = -1e9; for (let i = c; i < P.length; i += 3) { a = Math.min(a, P[i]); z = Math.max(z, P[i]); } return [a, z]; });

test('each kind has a third less trim, and the same body, glass and size', () => { for (const i of [0, 1, 2]) { const all = make(i), few = make(i, true);
  assert.ok(few.trim.length < all.trim.length * .7, `${few.trim.length / 9} of ${all.trim.length / 9}`); assert.ok(few.trim.every(Number.isFinite)); assert.deepEqual(few.body, all.body); assert.deepEqual(few.panes, all.panes); assert.deepEqual(size(few.trim), size(all.trim)); } });
test('only the parked ones: a car you drive, and the traffic, are whole', () => { assert.equal(b.split('Oc(e-1,!0)').length, 2); assert.match(b, /carShapes\(t\)\{return t\?Oc\(t-1,globalThis\.anCarInto\?"near":void 0\):/); assert.match(b, /this\.ctx\.hasDetail\?Oc\(0\):null/); });
