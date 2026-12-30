const assert = require("node:assert/strict");
const {test} = require("node:test");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const app = readFileSync(path.join(__dirname, "..", "app.html"), "utf8").replace(/\r\n/g, "\n");
const between = (first,last) => app.slice(app.indexOf(first),app.indexOf(last,app.indexOf(first)));

test("five-minute returns restart at exit, retry occupied bays, and ignore rescue cars",()=>{
  const make = vm.runInNewContext(between("  function invVehicleReturns(", "  function townCar(") + ";invVehicleReturns");
  const wait = 300000, calls = [];
  let now = 0, clear = false;
  const q = make(car => { calls.push(car.id); return clear; }, () => now), car={id:[14,-50]};
  q.leave(car); now = wait-1; q.tick(); assert.equal(calls.length,0);
  q.take({id:[14,-50]}); now += wait; q.tick(); assert.equal(calls.length,0);
  q.leave(car); now += wait; q.tick(); assert.equal(calls.length,1);
  clear = true; now += 14999; q.tick(); assert.equal(calls.length,1);
  now++; q.tick(); assert.equal(calls.length,2);
  q.leave({own:{rescue:true}}); now += wait; q.tick(); assert.equal(calls.length,2);
  for (let i=0;i<13;i++) { q.leave({id:[i,100]}); now+=wait; q.tick(); }
  assert.equal(calls.length,15);
});

test("cars go home one at a time, and never while a thumb is on a stick",()=>{
  const make = vm.runInNewContext(between("  function invVehicleReturns(", "  function townCar(") + ";invVehicleReturns");
  let now = 0, held = true; const home = [], q = make(car => { home.push(car.id[0]); return true; }, () => now, () => held);
  for (let i=0;i<3;i++) q.leave({id:[i,0]});
  now = 300000; q.tick(); assert.deepEqual(home,[]);
  held = false; q.tick(); q.tick(); assert.deepEqual(home,[0]);
  now += 500; q.tick(); now += 500; q.tick(); assert.deepEqual(home,[0,1,2]);
  now += 1e7; q.tick(); assert.equal(home.length,3);
});

test("a preset swap restores every borrowed car and mirrors returns while swapping",async()=>{
  const frames=[], models=[], T={}, BS={town:T};
  const model=()=>({ready:Promise.resolve(), poses:new Map(), dispose(){},
    driveCar(x0,z0,x,y,z) { if (x0<0) return false; this.poses.set(x0+","+z0,[x,y,z]); return true; },
    resetCar(x0,z0){ return this.poses.delete(x0+","+z0); }});
  const ctx = {navigator:{},matchMedia:()=>({matches:false}),localStorage:{getItem:()=>null},invGraphics:{preset:"medium"},
    invGraphicsPresets:["auto","low","medium","high"],performance:{now:()=>0},$:()=>({}),bsNote(){},BS,
    requestAnimationFrame:f=>frames.push(f)};
  const src=between("  function townModelPair(", "    return m;\n  }") + "    return m;\n  }" + "\n" + between("  function townPace(", "  // 11 Oceanic Drive.");
  // (a fixed level keeps nothing for a second town, so none's ever built: this one's made as if it could be, as Auto on a computer does)
  assert.ok(src.includes("const single = () =>"));
  const pair=vm.runInNewContext(src.replace("const single = () =>","const single = () => false &&").replace("T.pair = { initialPreset","T.pair = { changeQuality:changeQuality, initialPreset")+";townModelPair",ctx);
  const m=pair(T,{create() { const created=model(); models.push(created); return created; }},{children:[]},{place:"inv"},{},{});
  await m.ready;
  m.driveCar(1,1,8,0,12); m.driveCar(2,2,11,0,9); m.driveCar(3,3,-1,1,16);
  assert.equal(m.driveCar(-1,0,0,0,0),false);
  m.resetCar(1,1);
  const swapping=T.pair.changeQuality("high",0);
  await new Promise(resolve => setImmediate(resolve)); // the replacement has loaded and is waiting for the two-frame handover
  const high=models[1];
  assert.deepEqual([...high.poses.keys()],["2,2","3,3"]);
  m.resetCar(2,2); m.driveCar(3,3,24,0,-7);
  while(frames.length) frames.shift()();
  await swapping;
  assert.equal(T.pair.cur,high); assert.deepEqual([...high.poses],[["3,3",[24,0,-7]]]);
});
