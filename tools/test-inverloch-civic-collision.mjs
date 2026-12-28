// Run with node tools/test-inverloch-civic-collision.mjs. No renderer or network required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { invCivicCollision as make, invAddDesignedWalls as addWalls } from '../src/explore/collision.mjs';

const source = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const identity = (x,z) => [x,z];
const makeIndex = () => make(identity,(x,z) => Math.abs(x) <= 100 && Math.abs(z) <= 100);
const radius = .35;

// A display window's near-plane guard protects a walking camera without displacing a parked car.
const display = makeIndex();
const panel = display.box(0, 0, 0, 0.5, 5);
panel.walkClearance = true;
assert.ok(display.depth(0, 0, 0, 0, radius) > 0);
assert.equal(display.depth(0, 0, 0, 2.1, .8), 0);

// A narrow post between all five original car probes. A fast step crosses two grid cells.
const fixtures = makeIndex();
fixtures.post(-16,.8,.17);
assert.ok(fixtures.depth(-16,0,0,2.1,.8) > 0);
assert.equal(fixtures.canDrive(-19,0,0,-13,0,0,2.1,.8),false);
assert.equal(fixtures.canDrive(-19,0,0,-19,5,0,2.1,.8),true);
assert.equal(fixtures.depth(1000,1000,0,2.1,.8),0);

// Signs, street lights and other thin posts stop nobody, on foot or in a car (Ash, 28 December 2026)
const thin = makeIndex();
for (const r of [.03,.08,.11,.16]) thin.post(0,0,r);
assert.equal(thin.depth(0,0,0,2.1,.8),0);
assert.equal(thin.depth(0,0,0,0,radius),0);
assert.equal(thin.canDrive(-6,0,Math.PI/2,6,0,Math.PI/2,2.1,.8),true);
thin.post(0,0,.2);
assert.ok(thin.depth(0,0,0,0,radius) > 0, 'a trunk still does');

// Both endpoint rectangles clear the post, but the nose sweeps it during a turn.
const turn = makeIndex();
turn.post(1.42,1.42,.17);
assert.equal(turn.depth(0,0,0,2.1,.8),0);
assert.equal(turn.depth(0,0,Math.PI/2,2.1,.8),0);
assert.equal(turn.canDrive(0,0,0,0,0,Math.PI/2,2.1,.8),false);

const wall = makeIndex();
wall.box(0,0,0,2,30);
assert.ok(wall.canDrive(1.6,0,0,1.72,0,0,2.1,.8));
assert.equal(wall.canDrive(1.6,0,0,1.5,0,0,2.1,.8),false);
assert.equal(wall.canDrive(1.6,0,0,1.6,1,0,2.1,.8),false);
const walk = { x: -.95, z: 3 };
wall.slide(walk, -1.45, -3);
assert.ok(walk.x < -1.34 && walk.z > 2.95, 'walk alongside wall');

// With room to keep (so the view doesn't cut into the wall), you stop that far off, slide along at that, and are eased back out if you're nearer.
const shove = (grid, from, dx, dz, room, steps = 60) => { const p = { ...from }; for (let i = 0; i < steps; i++) { const x = p.x, z = p.z; p.x += dx; p.z += dz; grid.slide(p, x, z, room); } return p; };
const headOn = shove(wall, { x: -5, z: 0 }, .18, 0, .7);
assert.ok(headOn.x < -1.69 && headOn.x > -1.9, 'stops 70 cm off, or a step short of it');
assert.ok(shove(wall, { x: -5, z: 0 }, .18, 0).x > -1.52, 'and 35 cm off without');
const along = shove(wall, { x: -5, z: -10 }, .13, .13, .7);
assert.ok(along.z > -3 && along.x < -1.69, 'slides along at that distance');
const close = shove(wall, { x: -1.4, z: 0 }, 0, 0, .7);
assert.ok(close.x < -1.69 && close.x > -1.72 && Math.abs(close.z) < 1e-6, 'eased out while standing still, and no further');
// A doorway 90 cm wide is narrower than that room both sides: you still go through, a little off the middle or straight on, and don't shake about in it.
const door = makeIndex(); door.box(-3.45,0,0,6,.3); door.box(3.45,0,0,6,.3);
for (const x of [-.09, 0, .08]) assert.ok(shove(door, { x, z: -4 }, 0, .18, .7, 90).z > 4, `through the doorway from ${x}`);
const inDoor = shove(door, { x: 0, z: 0 }, 0, 0, .7, 1); assert.ok(Math.hypot(inDoor.x, inDoor.z) < .021);
// Nothing gets through a wall, or closer than 35 cm to one, whichever way it's pushed.
for (let k = 0; k < 40; k++) { const a = k * .7, p = { x: -4, z: -6 }; for (let i = 0; i < 200; i++) { const x = p.x, z = p.z, b = a + Math.sin(i * .11 + k) * 1.2; p.x += Math.sin(b) * .18; p.z += Math.cos(b) * .18; door.slide(p, x, z, .7); assert.ok(door.depth(p.x, p.z, 0, 0, .35) < 1e-6); } }
walk.x = 4;
wall.slide(walk,-3,3);
assert.ok(walk.x < -1.34, 'walk cannot cross a wall in a single tick');

// The mapped library wing projects in front of its glazed doors. The canopy and landing
// are open at walking height, with the path rail on one side and the building behind.
const D = JSON.parse(source.match(/^\s*const INV_TOWN = (.*);$/m)[1]);
const lib = makeIndex(), [ex,ez,,,nx,nz] = D.lib;
for (const [,kind,f] of D.b) if (kind === 1) lib.polygon(Array.from({length:f.length/2},(_,i) => [f[2*i],f[2*i+1]]));
const entry = (along,out) => [ex+nz*along+nx*out, ez-nx*along+nz*out];
lib.box(...entry(-.98,4.8),Math.atan2(nx,nz),.084,5.44);
for (const out of [.5,1.7,3,6,8]) assert.equal(lib.depth(...entry(-2.1,out),0,0,radius),0);
assert.ok(lib.depth(...entry(-2.1,-1),0,0,radius) > 0);
assert.ok(lib.depth(...entry(-.98,4.8),0,0,radius) > 0);

const cars = makeIndex(), id = [-8,5];
cars.addCars([{x:id[0],z:id[1],heading:Math.PI/4}]);
assert.ok(cars.depth(...id,0,0,radius) > 0);
cars.take(id);
assert.equal(cars.depth(...id,0,0,radius),0,'driving clears the original bay');
cars.park(id,12,13,Math.PI/2,3,.01,.02);
const restored = [];
cars.restoreCars({driveCar: (...pose) => restored.push(pose)});
assert.deepEqual(restored,[[...id,12,3,13,Math.PI/2,.01,.02]]);
assert.ok(cars.depth(13.9,13,0,0,radius) > 0);
assert.equal(cars.depth(...id,0,0,radius),0);
cars.hideCars([id]);
assert.equal(cars.depth(12,13,0,0,radius),0);
cars.hideCars([]);
assert.ok(cars.depth(12,13,0,0,radius) > 0);
cars.take(id);
cars.park(id,200,300,0);
assert.equal(cars.depth(200,300,0,0,radius),0,'pilot stays local');
// Renderer rings use world metres even if the civic block has a different transform.
const rings = [[-1618,411,-1612,411,-1612,421,-1618,421],
               [-1612,416,-1609,416,-1609,419,-1612,419]];
for (const town of [{}, { invStatic: make((x,z) => [x+100,z-100], () => false) }]) {
  addWalls(town, rings);
  assert.ok(town.invStatic.depth(-1616,415,0,0,radius) > 0);
  assert.equal(town.invStatic.depth(-1610,413,0,0,radius),0,'recess beside the second mass stays clear');
  assert.equal(town.invStatic.canDrive(-1623,415,0,-1614,415,0,2.1,.8),false);
}
// Native footprints are in world coordinates even when the guest precinct uses a different origin.
const town = make((x,z) => [x+900,z-70], () => false), home = [-640,-927];
town.addTown({polygons:[[-601,-906,-593,-906,-593,-898,-601,-898]],circles:[[11,-182,.2],[24.1,-184.8,.16]]},
  [{id:home,x:home[0],z:home[1],heading:0,halfWidth:.98,halfLength:2.22}]);
assert.equal(town.wholeTown,true);
assert.equal(town.canDrive(-609,-902,Math.PI/2,-590,-902,Math.PI/2,2.22,.98),false);
assert.ok(town.depth(11,-182,0,0,.35)>0);
assert.equal(town.depth(18.6,-178.55,0,2.22,.98),0);
town.take(home); town.park(home,320,400,Math.PI/2,2,0,0);
assert.equal(town.depth(...home,0,0,.35),0);
assert.ok(town.depth(322,400,0,0,.35)>0);
town.hideCars([home]); assert.equal(town.depth(320,400,0,0,.35),0);
town.hideCars([]); town.park(home,325,400,0,2,0,0);
assert.equal(town.depth(320,400,0,0,.35),0);
const hostCar = {x:300,z:380,h:0};
town.own(hostCar,false); assert.ok(town.depth(300,380,0,0,.35)>0);
town.own(hostCar,true); assert.equal(town.depth(300,380,0,0,.35),0);

// The Reilly ute has a tapered nose. The legacy lane trace passes the nose at
// station 224.25 m, then overlaps the visible body when travelling back to 223.58 m.
const reilly = makeIndex(), uteId = [-149.75,-502.75], uteHeading = 172.7*Math.PI/180;
const ute = {id:uteId,x:uteId[0],z:uteId[1],heading:uteHeading,halfWidth:.912,halfLength:2.312};
reilly.addTown({polygons:[],circles:[]},[ute]);
const nose = [-147.333966,-506.815468], lane = [-147.241350,-507.559728], side = [-147.416704,-506.150596];
for (const h of [3.01778354,3.01778354+Math.PI]) {
  assert.equal(reilly.depth(...nose,h,2.22,.98),0);
  assert.ok(reilly.canDrive(...lane,h,...nose,h,2.22,.98));
  assert.ok(reilly.canDrive(...nose,h,...lane,h,2.22,.98));
  assert.ok(reilly.depth(...side,h,2.22,.98)>0);
  assert.equal(reilly.canDrive(...nose,h,...side,h,2.22,.98),false);
}
reilly.take(uteId);
assert.equal(reilly.depth(...side,3.01778354,2.22,.98),0);
const uteBay = reilly.originalBay(uteId);
assert.ok(reilly.bayFree(uteBay,uteId));
reilly.park(uteId,30,40,0,2,0,0);
assert.equal(reilly.obstacle(30,40,0,0,.35).edges.length,4);
reilly.park(uteId,uteBay.x,uteBay.z,uteBay.h);
assert.equal(reilly.depth(...nose,3.01778354,2.22,.98),0);
reilly.hideCars([uteId]); assert.equal(reilly.depth(...side,3.01778354,2.22,.98),0);
reilly.hideCars([]); assert.ok(reilly.depth(...side,3.01778354,2.22,.98)>0);
const differentModel = makeIndex();
differentModel.addTown({polygons:[],circles:[]},[{...ute,halfLength:2.1}]);
assert.equal(differentModel.obstacle(...uteId,uteHeading,0,.35).edges.length,4);

// The V/Line bus must clear the coach stop's tall sign in both directions on leaving the kerb (it was in A'Beckett Street, by an awning's post, until 28 December 2026).
const bay = source.match(/cars: \[\{ x: ([-.\d]+), z: ([-.\d]+), h: (-2\.1475), bus: true, name: "The V\/Line bus"/);
assert.ok(bay);
const [busX,busZ,busH]=bay.slice(1).map(Number), busStop=makeIndex();
busStop.post(-22.104,-267.532,.3);
assert.ok(busStop.depth(-21.5,-268,busH,5.55,1.27)>0);
assert.equal(busStop.depth(busX,busZ,busH,5.55,1.27),0);
for (const step of [-2.5,2.5]) assert.ok(busStop.canDrive(busX,busZ,busH,
  busX+step*Math.sin(busH),busZ+step*Math.cos(busH),busH,5.55,1.27));

// While a game of Escape Artist's on (ease), a car goes through a fence, a seat and a bollard, but not a wall, a parked car, or a thin wall of somewhere it's told about. On foot they all stop you.
const paddock = makeIndex(), fence = paddock.worldBox(0,10,0,12,.1), seat = paddock.worldBox(30,10,0,1.6,.6), house = paddock.worldBox(60,10,0,8,6), indoors = paddock.worldBox(90,10,0,5,.16);
paddock.post(120,10,.17,(x,z) => [x,z]); paddock.post(150,10,.4,(x,z) => [x,z]);
const across = x => paddock.canDrive(x,4,0,x,16,0,2.25,.95), spots = [0,30,60,90,120,150];
assert.deepEqual(spots.map(across), [false,false,false,false,false,false]); assert.equal(paddock.brushes(0,10,0,2.25,.95),false);
paddock.ease([[90,10,3]]);
assert.deepEqual(spots.map(across), [true,true,false,false,true,false]);
assert.ok(paddock.brushes(0,10,0,2.25,.95)); assert.ok(!paddock.brushes(0,2,0,2.25,.95)); assert.ok(!paddock.brushes(60,10,0,2.25,.95));
for (const x of spots) assert.ok(paddock.depth(x,10,0,0,.35) > 0, `on foot at ${x}`);
paddock.ease(null); assert.deepEqual(spots.map(across), [false,false,false,false,false,false]);
void [fence,seat,house,indoors];
console.log('A\'Beckett static collision fixtures passed');
