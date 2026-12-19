const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const app = readFileSync(join(__dirname, '../app.html'), 'utf8');
const town = JSON.parse(app.match(/^\s*const INV_TOWN = (.*);$/m)[1]);
// Run the street builder with its mapped roads. Keep the triangles that would be sent to Three.
const start = app.indexOf('const road = bag(), foot = bag(), ramps = bag()');
const end = app.indexOf('// October 2025 Street View: zebra', start);
assert.ok(start > 0 && end > start);
const build = new Function('D', 'put', `
  const pts2 = f => Array.from({length:f.length/2}, (_,i) => f.slice(2*i,2*i+2));
  const G0 = 2.2, INV_LINE = 0, INV_DASH_WIDTH = .32, INV_DASH_EVERY = 12;
  const bag = () => ({}), mtx = () => null;
  const THREE = {
    BoxGeometry: class {},
    Float32BufferAttribute: class { constructor(values) { this.values = values; } },
    BufferGeometry: class {
      setAttribute(name, data) { this[name] = data.values; }
      computeVertexNormals() {}
      dispose() {}
    },
  };
  ${app.slice(start,end)}
`);
const tops = [];
build(town, (_, mesh, colour) => {
  if (![0xc9c1b2, 0xcfc8ba, 0xe3ded3].includes(colour)) return;
  for (let i = 0; i < mesh.position.length; i += 9) {
    const [x,,z,u,,v,a,,b] = mesh.position.slice(i,i+9);
    if ((v-z)*(a-x) > (u-x)*(b-z)) tops.push({colour, points:[[x,z],[u,v],[a,b]]});
  }
});

function paved(x,z,colour) {
  return tops.some(t => (!colour || colour === t.colour) && t.points.every(([a,b],i,p) => {
    const [u,v] = p[(i+1)%3];
    return (u-a)*(z-b) - (v-b)*(x-a) <= 1e-7;
  }));
}

test('the Hub path meets the landing west of the handrail and leaves lawn on the east', () => {
  const [x,z,,,nx,nz] = town.lib;
  const at = (s,o) => paved(x+nz*s+nx*o,z-nx*s+nz*o,0xcfc8ba);
  for (let o = 1.91; o < 8; o += .1) {
    for (const s of [-3.3,-2.15,-1.1]) assert.ok(at(s,o), `gap at ${s}, ${o}`);
    if (o < 6) assert.ok(!at(.3,o));
  }
});

test('street paving stops at the brick plaza and mulch bed', () => {
  for (const [x,z] of [[14,23],[18,24],[20.9,24.6],[21,25.6]]) {
    assert.ok(!paved(x,z,0xc9c1b2) && !paved(x,z,0xe3ded3));
  }
  assert.ok(paved(11,23) && paved(23.5,25));
});

test('walks reach the angled lane edges and both Reilly corners without blocking traffic', () => {
  for (const [x,z] of [[-40.8,17], [45,-13.8], [45,-19], [38.9,27.8], [27,26.1]]) {
    assert.ok(paved(x,z,0xc9c1b2), `missing paving at ${x}, ${z}`);
  }
  for (const [x,z] of [[-43.2,17], [45,-16], [33,25]]) assert.ok(!paved(x,z,0xc9c1b2));
});
