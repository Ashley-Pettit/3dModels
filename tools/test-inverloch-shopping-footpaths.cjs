const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const app = readFileSync(join(__dirname, '../app.html'), 'utf8');
const { roads } = require('../town3d/town.json');
const start = app.indexOf('  function invCentreFootpaths(');
const end = app.indexOf('  // 2-4 Williams Street, from Ash', start);
assert.ok(start > 0 && end > start);
const constant = name => {
  const [line] = app.match(new RegExp(`  const ${name} = [^;]+;`));
  return line;
};
const row = new Function(constant('INV_AB_BAYS') + ';return INV_AB_BAYS')();
const build = new Function(constant('INV_ASPHALT') + constant('INV_AB_BAYS') + app.slice(start, end) + ';return invCentreFootpaths')();
const [clear, civicStop] = new Function(constant('INV_PAVE_CLEAR') + constant('INV_PAVE_CIVIC') + ';return [INV_PAVE_CLEAR, INV_PAVE_CIVIC]')();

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
    [-55.2,-354],[-53.8,-360],[-52.9,-374],[-52.6,-380],[-51.8,-388],[-52.4,-391],[-53.5,-394],[-52.1,-403],
    [-50.6,-412],[-48,-430],[-41,-441.15],[-39.8,-451.2],[-36.7,-476.9],[-36,-482.85],[-34.78,-492.68],[-35.6,-503],[-36.37,-510]];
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
    [-25.1,-581.5],[-27.5,-593.5],[-11.6,-627.4],[7,-630],[-26.2,-620],[3.6,-624.7],[11.4,-614],[8.7,-600.5],[-3.4,-590.2],[-30,-605.3],[.55,-697],[21.5,-697],[41.75,-804.5]]) {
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
  // (The Reefs' drive, and the one 17 and 19 share. There was paving at these four spots, out the front of shops that were made up there, until 28 December 2026: they're the houses' own gardens and grass)
  assert.ok(height(-14.2,-506.4)>.1 && height(-30.3,-530.2)>.1);
  for (const p of [[-33.5,-514],[-13,-521],[-37,-522],[-36,-542.5]]) assert.equal(height(...p),0);
  assert.equal(height(-32.6,-521),0);
  assert.equal(height(-12,-528),0);
});

test('only the parking and the rounded corners add road, with each parked car inside a bay', () => {
  assert.equal(parts.length,3);
  assert.ok(!parts[0].wetAsphalt && parts[1].wetAsphalt && parts[2].wetAsphalt);
  // (A'Beckett Street's row is asphalt like the street's, in with the corners' since 23 December 2026: the aprons left are Williams Street's, a loading zone in three
  // panels and four bays in front of The Nest, and six bays from the surf shop on)
  assert.equal(parts[1].positions.length,(3+4+6)*2*9);
  const own = row.n-row.block-row.empty.filter(i => i>=row.block).length;
  assert.equal(cars.length,own+3+4);
  for (const {x,z,heading} of cars) {
    // (west of the empty lot's end a car can stand on the town centre's own street, which isn't laid here)
    assert.ok(Number.isFinite(heading) && (covers(parts[1],x,z) || covers(parts[2],x,z) || x<-99.8 && x>-114), `no bay under ${x}, ${z}`);
    assert.equal(height(x,z),0);
  }
});

test('road sampling tolerates missing and clipped edges without invalid vertices or excessive geometry', () => {
  for (const m of [parts, draw(() => null).parts, draw((x,z) => {
    const d = Math.abs(x-Math.round(x));
    return d<.05 ? groundAt(x,z)+.3 : null;
  }).parts]) {
    assert.ok(m[0].positions.length/9 < 5200, `${m[0].positions.length/9} triangles`);  // (4,500 until 29 December 2026: the white dots at the BP roundabout's six crossings are 400 of them)
    assert.equal(m[0].colors.length,m[0].positions.length);
    for (const p of m) assert.ok(p.positions.every(Number.isFinite));
  }
});

const inside = (ring,x,z) => {
  const side = ring.map(([a,b],i) => {
    const [c,d] = ring[(i+1)%ring.length];
    return Math.sign((c-a)*(z-b)-(d-b)*(x-a));
  });
  return side.every(v => v>0) || side.every(v => v<0);
};

test('the older paths underneath are cut out, and what stands beside them is not', () => {
  // A path the model had in the same place, under the new one: it showed through in patches, or as a second kerb.
  for (const [x,z] of [[-90,-349],[-75,-347],[-60,-344],[-30,-363],[-29.5,-388],[-25,-420],[-30,-342.5],[-75,-328]]) {
    assert.ok(clear.some(ring => inside(ring,x,z)), `old path left at ${x}, ${z}`);
    assert.ok(parts.some(p => covers(p,x,z)), `nothing laid in its place at ${x}, ${z}`);
  }
  // The model takes everything out of a ring: power poles by The Local and the hotel, a street light and a pole on Williams Street.
  for (const [x,z] of [[-36.4,-347.6],[-83.2,-332.8],[-28,-418.8],[-30.1,-419]]) {
    assert.ok(!clear.some(ring => inside(ring,x,z)), `a ring takes out the pole at ${x}, ${z}`);
  }
  for (const ring of [...clear,civicStop]) {
    const turns = ring.map((p,i) => {
      const q = ring[(i+1)%ring.length], r = ring[(i+2)%ring.length];
      return Math.sign((q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0]));
    });
    assert.ok(turns.every(t => t===turns[0] && t), `not convex: ${JSON.stringify(ring)}`);
  }
});

test('where the kerb goes round a corner, the bit it cuts off is asphalt', () => {
  for (const [x,z] of [[-57.4,-338.8],[-38.5,-359.75],[-37.9,-348.4],[-24.7,-453.85],[-63.5,-329.6]]) {
    assert.ok(covers(parts[2],x,z), `no asphalt at ${x}, ${z}`);
    assert.ok(!covers(parts[0],x,z), `paving left at ${x}, ${z}`);
    assert.equal(height(x,z),0);
  }
});

test('the paths have no side walls, and their kerbs start from the street as it lies', () => {
  const leaves = [0x68783b,0x8c985b,0x526236,0x848341];
  const {positions,colors} = parts[0];
  for (let i=0;i<positions.length;i+=9) {
    if (leaves.includes(colors[i])) continue;
    const [a,b,c,d,e,f,g,h,k] = positions.subarray(i,i+9);
    const u=[d-a,e-b,f-c], v=[g-a,h-b,k-c];
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(...n);
    assert.ok(l<1e-4 || Math.abs(n[1])/l>.8, `stands on edge at ${a}, ${c}`);
  }
  // The foot of the Williams Street kerb outside No. 8, with the street 3 cm lower than the height written down for it.
  const low = draw((x,z) => groundAt(x,z)+.27).parts[0].positions;
  let foot=9;
  for (let i=0;i<low.length;i+=3) {
    if (low[i]>-36.3 && low[i]<-35 && low[i+2]>-383 && low[i+2]<-379) foot=Math.min(foot,low[i+1]);
  }
  assert.ok(Math.abs(foot-.274)<.002, `the kerb's foot is at ${foot}, not on the street`);
});
