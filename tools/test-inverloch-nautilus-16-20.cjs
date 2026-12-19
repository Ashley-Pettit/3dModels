// 16 and 20 Nautilus Road (invNautilusRoad16And20 in app.html): every point the houses are built from is a number.
// The porch's middle stud stood straight up, so the beam drawn along it had no length on the ground and divided by zero.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const app = readFileSync(join(__dirname, '../app.html'), 'utf8');

test('the houses at 16 and 20 Nautilus Road have no NaN points', () => {
  const start = app.indexOf('  function invNautilusRoad16And20(T, model, THREE) {');
  const end = app.indexOf('\n  }\n', start);
  assert.ok(start > 0 && end > start);
  const build = new Function('invCivicCollision', app.slice(start, end + 4) + '; return invNautilusRoad16And20;')(() => ({ polygon() {} }));
  let parts;
  const THREE = {
    Color: class { constructor(hex) { this.r = (hex >> 16 & 255) / 255; this.g = (hex >> 8 & 255) / 255; this.b = (hex & 255) / 255; } },
    Vector2: class { constructor(x, y) { this.x = x; this.y = y; } },
    Matrix4: class { makeTranslation(x, y, z) { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; return this; } },
    ShapeUtils: { triangulateShape: ring => ring.slice(2).map((_, i) => [0, i + 1, i + 2]) },
  };
  build({}, { groundAt: (x, z) => 6 + x * .01 - z * .005, addParts(p) { parts = p; } }, THREE);
  assert.equal(parts.length, 1);
  const { positions, colors } = parts[0];
  assert.ok(positions.length > 3000 && positions.length === colors.length && positions.length % 9 === 0);
  const bad = []; positions.forEach((v, i) => { if (!Number.isFinite(v)) bad.push(i); });
  assert.deepEqual(bad, [], 'every point is a number');
});
