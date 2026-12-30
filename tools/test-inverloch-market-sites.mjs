// Market day at the Glade: every one of the Lions' 65 sites has its stall, and the places that are written down twice agree.
// Run with node --test tools/test-inverloch-market-sites.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createGladeMarket } from '../town3d/glade-market.mjs';
import { marketSites } from '../town3d/glade-market-data.mjs';
import { PLACES } from '../town3d/inverloch-whats-on.mjs';
import { invCivicCollision } from '../src/explore/collision.mjs';
import { STAIRS_FOOT, STAIRS_TOP } from '../town3d/glade-soundshell.mjs';
import { gladeWalkingRoute } from '../town3d/glade-walking.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const host = read('app.html'), roads = JSON.parse(read('town3d/town.json')).roads.map(r => r[5].map(v => v / 10));
const nothing = { depth: () => 0, worldBox: () => ({}) };

test('all 65 stalls go up, each in the middle of its site', () => {
  const { stalls } = createGladeMarket({}, nothing, gladeWalkingRoute);
  assert.equal(stalls.length, 65);
  assert.deepEqual(stalls.filter(s => !s.occupied).map(s => s.id), [], 'something is standing in these sites');
  for (const [id, x, z] of marketSites) { const s = stalls.find(q => q.id === id); assert.deepEqual([s.x, s.z], [x, z]); }
});

test('no two stalls are in the same space', () => {
  const { stalls } = createGladeMarket({}, nothing, gladeWalkingRoute);
  for (const a of stalls) for (const b of stalls) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.7, `${a.id} and ${b.id}`);
});

// (the market's up as the town opens, since 30 December 2026: three stalls stood on the old spot, so Jump put you somewhere behind it all, facing the other way)
test("What's on's Jump to the Glade lands you clear of the stalls, with the calendar in view", () => {
  const W = invCivicCollision((x, z) => [x, z], () => false), up = [], p = PLACES.glade, [x, z, yaw] = p.look;
  createGladeMarket({}, { ...W, worldBox: (...q) => { const s = W.worldBox(...q); up.push(s); return s; } }, gladeWalkingRoute); for (const s of up) s.hidden = false;
  assert.ok(up.length > 60 && W.depth(15.4, -195.6, 0, 0, .35) > 0, 'the old spot is in one'); assert.equal(W.depth(x, z, 0, 0, .8), 0, 'and this one has room round it');
  assert.ok(Math.abs(Math.atan2(x - p.x, z - p.z) - yaw) < .15 && Math.hypot(x - p.x, z - p.z) > 4, 'the calendar, on a phone held upright too');
});

test("the button's stand looks for the steps where they are", () => {
  const foot = host.match(/const FOOT = \[([-\d.]+), ([-\d.]+)\], free/);
  assert.deepEqual([+foot[1], +foot[2]], STAIRS_FOOT);
  assert.ok(STAIRS_TOP[1] < STAIRS_FOOT[1], 'and they go up the bank, away from the lawn');
});

test('the paths kept clear of stalls are the ones on the map, and the wooden stairs are on theirs', () => {
  const source = read('town3d/glade-market.mjs'), at = source.indexOf('const NATIVE_PATHS'), paths = [...source.slice(at, source.indexOf('];\n', at)).matchAll(/points: (\[\[[\s\S]*?\]\])/g)].map(m => JSON.parse(m[1]));
  assert.equal(paths.length, 4);
  const near = ([x, z]) => roads.some(r => r.some((_, i) => { if (i % 2 || i + 3 >= r.length) return false; const [ax, az, bx, bz] = r.slice(i, i + 4), d = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / d)); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < .3; }));
  for (const p of paths) for (const q of p) assert.ok(near(q), `${q} is on a path`);
  const [, ax, az, bx, bz] = host.match(/const INV_STAIRS = \{ a: \[([-\d.]+), ([-\d.]+)\], b: \[([-\d.]+), ([-\d.]+)\]/).map(Number);
  assert.ok(near([ax, az]) && near([bx, bz]), 'the wooden stairs run along the map’s path');
});
