const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const app = readFileSync(join(__dirname, '../app.html'), 'utf8');
const { roads } = require('../town3d/town.json');
const start = app.indexOf('  function invCentreFootpaths(');
const end = app.indexOf('  // 2-4 Williams Street, from Ash', start);
assert.ok(start > 0 && end > start);
const build = new Function(app.slice(start, end) + ';return invCentreFootpaths')();

// Use the local Williams road alignments and widths. The renderer also trims the corners
// at junctions, so keep the exact roundabout alignment as a visual check.
const lanes = [235, 263, 489, 260, 261, 262, 204].flatMap(i => {
  const [,,,width,,pts] = roads[i], lanes = [];
  for (let j = 2; j < pts.length; j += 2) {
    const [x,z,u,v] = pts.slice(j-2,j+2).map(n => n / 10);
    const dx = u-x, dz = v-z;
    lanes.push((a,b) => {
      const t = Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)));
      return Math.hypot(a-x-t*dx,b-z-t*dz) < width/20;
    });
  }
  return lanes;
});
const groundAt = (x,z) => 8 + x*.02 - z*.01;
const roadAt = (x,z) => lanes.some(inside => inside(x,z)) ? groundAt(x,z)+.30 : null;
function draw(roadSurfaceAt, town = {}) {
  let parts, cars;
  build(town, {groundAt, roadSurfaceAt, addParts(p) { parts=p; }, addCars(c) { cars=c; }}, {
    Color: class {
      setHex(rgb) { this.r=this.g=this.b=rgb; return this; }
      toArray() { return [this.r,this.g,this.b]; }
    },
    Matrix4: class {},
  });
  return {parts, cars, height(x,z) {
    const g = groundAt(x,z);
    return town.pads[0].surfaceAt(x,z,g)-g;
  }};
}
const { parts, cars, height } = draw(roadAt);

function covers({positions,colors},x,z,colour) {
  for(let i=0;i<positions.length;i+=9) {
    if (colour && colors[i]!==colour) continue;
    const [a,,b,c,,d,e,,f] = positions.subarray(i,i+9);
    if ((c-a)*(f-b) >= (d-b)*(e-a)) continue;
    if ((c-a)*(z-b)<=(d-b)*(x-a) && (e-c)*(z-d)<=(f-d)*(x-c) && (a-e)*(z-f)<=(b-f)*(x-e)) return true;
  }
  return false;
}

test('the kerb and paving follow the shop corner and continue behind the Williams parking', () => {
  const route = [[-98,-352.3],[-84,-350.5],[-70,-348.4],[-64,-347.5],[-60,-349],
    [-55.2,-354],[-53.8,-360],[-51.5,-374],[-53.3,-390],[-53.5,-394],[-52.1,-403],
    [-50.6,-412],[-48,-430],[-45,-452],[-42,-477],[-39.6,-488.5],[-36.37,-510]];
  for(let i=1;i<route.length;i++) {
    const [x,z]=route[i-1], [u,v]=route[i];
    for(let j=0;j<100;j++) {
      const a=x+(u-x)*j/100, b=z+(v-z)*j/100;
      assert.ok(height(a,b)>.08 && height(a,b)<.50, `gap or step at ${a}, ${b}`);
      assert.ok(covers(parts[0],a,b) && !covers(parts[1],a,b));
    }
  }
});

test('the existing civic slab and the new shop path meet without a step by the tree', () => {
  const town = {invCivicFoot: [
    -109,.26,-355, -109,.26,-352, -104,.26,-352,
    -109,.26,-355, -104,.26,-352, -104,.26,-355,
  ]};
  const {height} = draw(roadAt,town);
  assert.equal(town.invCivicFoot,undefined);
  let last=.26;
  for (let i=0;i<=134;i++) {
    const x=-108.5+i*.1, h=height(x,-353.8+(x+108.5)*.08);
    assert.ok(h>.25 && Math.abs(h-last)<.015, `step at ${x}, ${last} to ${h}`);
    last=h;
  }
});

test('deck, High Street and medical centre entries meet paths, with the side streets left open', () => {
  for (const [x,z] of [[-32,-391],[-26.6,-398.2],[-22,-438],[-19.9,-454],[-256,-349],[-268.5,-345],
    [-26.35,-585],[-26,-590],[-12,-632.5],[7,-630],[.55,-697],[21.5,-697],[41.75,-804.5]]) {
    assert.ok(height(x,z)>.06, `missing landing at ${x}, ${z}`);
  }
  for (const [x,z] of [[-34,-353],[-21,-448],[-275,-349],[-26,-588],[-38,-614],[14,-607],
    [-9,-608],[-3,-677],[35,-766],[54,-858]]) {
    assert.equal(height(x,z),0,`blocked junction at ${x}, ${z}`);
  }
});

test('driveways cross grass at intervals, without swallowing the through route', () => {
  const lawn = (x,side) => covers(parts[0],x,-362.6+(x+273.6)*20.7/156.6+side*6.4,0x799554);
  assert.ok(lawn(-325,1) && lawn(-325,-1));
  assert.ok(!lawn(-309,1) && !lawn(-302,-1));
  assert.ok(height(-33.5,-514)>.1 && height(-13,-521)>.1);
  assert.ok(height(-37,-522)>.075 && height(-36,-542.5)>.065);
  assert.equal(height(-32.6,-521),0);
  assert.equal(height(-12,-528),0);
});

test('only the two parking aprons add road, with each parked car inside a bay', () => {
  assert.equal(parts.length,2);
  assert.ok(!parts[0].wetAsphalt && parts[1].wetAsphalt);
  assert.equal(parts[1].positions.length,4*9);
  assert.equal(cars.length,8);
  for (const {x,z,heading} of cars) {
    assert.ok(Number.isFinite(heading) && covers(parts[1],x,z));
    assert.equal(height(x,z),0);
  }
});

test('road sampling tolerates missing and clipped edges without invalid vertices or excessive geometry', () => {
  for (const m of [parts, draw(() => null).parts, draw((x,z) => {
    const d = Math.abs(x-Math.round(x));
    return d<.05 ? groundAt(x,z)+.3 : null;
  }).parts]) {
    assert.ok(m[0].positions.length/9 < 4500);
    assert.equal(m[0].colors.length,m[0].positions.length);
    for (const p of m) assert.ok(p.positions.every(Number.isFinite));
  }
});
