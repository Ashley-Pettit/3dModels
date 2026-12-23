const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');

const app = readFileSync(join(__dirname, '../app.html'), 'utf8');
const data = readFileSync(join(__dirname, '../town3d/town.json'));
const { roads, names } = JSON.parse(data);

test('Powlett roundabout has clockwise traffic and four single-lane links to the north and south', () => {
  const from = (x,z) => roads.filter(r => r[5][0] === x && r[5][1] === z);
  const ring = from(-7120,-10856).find(r => r[2] & 2);
  assert.equal(ring[2] & 6, 6);
  const points = ring[5];
  assert.deepEqual(points.slice(-2),points.slice(0,2));
  let area = 0;
  for (let i=2; i<points.length; i+=2) area += points[i-2]*points[i+1] - points[i-1]*points[i];
  assert.ok(area > 0, 'clockwise in east/south coordinates');
  for (const [name,x,z,u,v] of [
    ['Powlett Street',-6998,-10988,-6519,-10072],
    ['Powlett Street',-6519,-10072,-7247,-10831],
    ['Inverloch-Kongwak Road',-7415,-11265,-7254,-12440],
    ['Inverloch-Kongwak Road',-7254,-12440,-7119,-11314],
  ]) {
    const r = from(x,z).find(q => names[q[4]] === name && q[5].at(-2) === u && q[5].at(-1) === v);
    assert.ok(r, name);
    assert.equal(r[2] & 4, 4);
    assert.equal(r[3], 85);  // (as wide as the road they join, so the asphalt doesn't pinch there: 23 December 2026)
  }
  const version = createHash('sha256').update(data).digest('hex').slice(0,8);
  assert.ok(app.includes('town.json?v=' + version), 'refresh the cached road network');
});

test('the seal meets both ends of the divided road and leaves the roundabout lawn open', () => {
  const start = app.indexOf('function invBassHighway(m, THREE)');
  const end = app.indexOf('const invRings =',start);
  assert.ok(start > 0 && end > start);
  const draw = new Function('INV_LINE','INV_ASPHALT',app.slice(start,end)+';return invBassHighway;')(1,2);
  let parts;
  const model = {
    groundAt: (x,z) => x*.02 + z*.01,
    roadSurfaceAt(x,z) { return this.groundAt(x,z)+.34; },
    addParts(p) { parts = p; },
  };
  // The islands, their kerbs and the approaches' lines are inverloch-approach.mjs's since 23 December 2026: only the seal and the paint further out are here.
  draw(model, { Matrix4:class {}, Vector2:class {}, Color:class {toArray(){return []}},
    ShapeUtils:{triangulateShape:()=>[]} });
  const [seal,paint] = parts;
  assert.equal(parts.length, 2);
  assert.ok(seal.wetAsphalt && seal.onGround);
  assert.ok(!paint.onGround);
  const covers = ({positions:p},x,z) => {
    for (let i=0; i<p.length; i+=9) {
      const cross = [0,3,6].map(a => {
        const j=i+a, k=i+(a+3)%9;
        return (p[k]-p[j])*(z-p[j+2]) - (p[k+2]-p[j+2])*(x-p[j]);
      });
      if (cross.every(v => v>=0) || cross.every(v => v<=0)) return true;
    }
    return false;
  };
  for (const [x,z] of [[-1299,-1102],[-1299,-1110],[-1040,-1043],[-535,-1153],[-535,-1146]]) {
    assert.ok(covers(seal,x,z), `missing asphalt at ${x},${z}`);
  }
  assert.ok(!covers(seal,-723.3,-1108.5));
  assert.ok(paint.positions.length > 0);
  for (let i=0; i<paint.positions.length; i+=3) {
    const [x,y,z] = paint.positions.subarray(i,i+3);
    assert.ok(Math.abs(y-model.roadSurfaceAt(x,z)-.06) < .01);
    if (Math.abs(x+1110)<4) assert.ok(z < -1046, 'Cashin Street turn kept open');
    if (Math.abs(x+973)<4) assert.ok(z < -1054, 'Bear Street turn kept open');
  }
});
