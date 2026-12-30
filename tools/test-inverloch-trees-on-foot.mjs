// Trees are drawn a fifth less far, and none past 1,800 m, while you're on foot (apply_trees_on_foot in tools/lidar/model_lidar.py). node --test tools/test-inverloch-trees-on-foot.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const app = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), model = readFileSync(new URL('../town3d/' + app.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], import.meta.url), 'utf8');
const pick = new Function('f', 'return ' + model.match(/\/\*anTreesFoot2\*\/(globalThis\.anOnFoot.*?:f\.trees)\)/)[1]);
test('on foot every distance is four fifths of it and 1,800 m at most, and otherwise it is as it was', () => { const f = { trees: [235, 710, 3800] };
  for (const [on, want] of [[undefined, f.trees], [() => false, f.trees], [() => true, [188, 568, 1800]]]) { globalThis.anOnFoot = on; assert.deepEqual(pick(f).map(Math.round), want); }
  assert.equal(pick(f), pick(f), 'worked out once, not every frame'); assert.deepEqual(f.trees, [235, 710, 3800]); });
test('on foot is on foot: not in a car, a plane or Sky view', () => { const at = (town) => new Function('BS', 'return (' + app.match(/globalThis\.anOnFoot = (\(\) => [^;]+);/)[1] + ')()')({ town });
  assert.equal(at({ walk: true, car: { in: false } }), true); assert.equal(at({ walk: true }), true); for (const t of [undefined, { walk: false }, { walk: true, car: { in: true } }]) assert.equal(at(t), false); });
