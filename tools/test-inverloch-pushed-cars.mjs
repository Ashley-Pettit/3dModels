// Cars you hit are pushed (Ash, 22 December 2026: "if I hit a car I want it to push the car infront. Parked or not. The car I hit should
// experience normal force x1.5, I should experience x0.3", then on 23 December "Make my car more effected by collision so it's
// roughly 50% of standard physics for my car. Decrease the effect on other cars so they get around 120%", and "turn handbrake on parked cars"). The code is taken from app.html as it is, in a flat field.
//   node --test tools/test-inverloch-pushed-cars.mjs
import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm"; import { test } from "node:test";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = app.indexOf("    const SHOVE = C.shoveK = "), code = app.slice(from, app.indexOf("    let shoveAt = 0; C.shoves", from));
assert.ok(from > 0 && code.length > 2000);
function field({ cars = [], traffic = [], wallZ = Infinity, solid = false } = {}) {
  const model = cars.map(([x, z, heading = 0, bus = false]) => ({ id: [x, z], x, z, heading, bus })), log = { rejoined: 0 };
  const T = { traffic: { cars: traffic, take: C => { const i = traffic.indexOf(C); if (i < 0) return null; traffic.splice(i, 1); return { x: C.x, z: C.z, h: C.h, y: 0, trafficCar: C }; }, rejoin: G => { log.rejoined++; traffic.push(G.trafficCar); return true; } }, invStatic: solid ? { take() {}, park() {}, own() {} } : null };
  const ctx = vm.createContext({ performance: { now: () => ctx.now }, now: 0, Math, Map, townTrafficBodies: { walk: [0.32, 0.32, 1.75], car: [0.98, 2.22, 1.4], bus: [1.27, 5.55, 3.12] }, T, F: { pos: { x: 0, z: 0 } }, owns: [], moved: new Map(), taken: new Map(), returns: null, C: {},
    m: { driveCar: (a, b, x, y, z, h) => { const c = model.find(q => q.id[0] === a && q.id[1] === b); if (!c) return false; c.x = x; c.z = z; c.heading = h; return true; } },
    parked: (x, z, r) => { let best = null, d = r; for (const c of model) { const e = Math.hypot(c.x - x, c.z - z); if (e <= d) { d = e; best = { ...c, distance: e }; } } return best; },
    ground: Object.assign(() => 0, { bed: () => 0 }), inside: () => true, CAR: "car", BUS: "bus", fits: (shape, x, z, h) => z + Math.abs(Math.cos(h)) * 2.22 + Math.abs(Math.sin(h)) * 0.98 < wallZ, lie: () => [0, 0, 0], showOwn() {}, snd: { thud() {} },
    bsClamp: (v, a, b) => Math.max(a, Math.min(b, v)), wrap: n => Math.atan2(Math.sin(n), Math.cos(n)) });
  vm.runInContext("var car = { x: 0, y: 0, z: 0, h: 0, v: 0 };" + code.replace(/^    const /gm, "    var ") + "; var strayNow = () => { strayAt = 0; strayTick(); };", ctx);
  // your car, ahead at v for so many seconds, as the drive steps it: any way but through one that won't budge
  const drive = (v, secs, x = 0) => { const car = ctx.car; Object.assign(car, { x, z: 0, h: 0, v }); let least = v, wall = 0; for (let i = 0; i < secs * 60; i++) { ctx.now += 1000 / 60; const nz = car.z + car.v / 60; if (ctx.shoveHit(car.x, nz, 0, 0)) { wall++; car.v = 0; } else car.z = nz + ctx.knock.z; ctx.shoveTick(1 / 60); least = Math.min(least, car.v); } return { v: car.v, wall }; };
  return { ctx, model, traffic, drive, log };
}
const hitAt = (shares, x = 0, h = 0) => { const W = field({ cars: [[0, 8, h]] }); Object.assign(W.ctx.C.shoveK, shares); W.ctx.car.v = 10; W.ctx.car.x = x; W.ctx.now = 1000; const edge = h ? 8 - 0.93 - 2.22 : 8 - 2.25 - 2.22; assert.equal(W.ctx.shoveHit(x, edge + 0.1, 0, 0), false); return { W, o: [...W.ctx.shoves.values()][0], me: W.ctx.car.v }; };
test("square on, two real cars share it: yours loses half of what a real one would, theirs gets 1.2 times", () => {
  const real = hitAt({ me: 1, out: 1 }), ours = hitAt({ me: 0.5, out: 1.2 });
  assert.ok(Math.abs(real.o.vz - 6.5) < 0.01 && Math.abs(real.me - 3.5) < 0.01, `the real thing, with a spring of 0.3: ${real.o.vz} and ${real.me}`);
  assert.ok(Math.abs(ours.o.vz / real.o.vz - 1.2) < 0.01, `theirs ${ours.o.vz}`); assert.ok(Math.abs((10 - ours.me) / (10 - real.me) - 0.5) < 0.01, `yours ${ours.me}`); assert.ok(Math.abs(ours.o.vx) < 1e-9);
  assert.ok(ours.W.ctx.knock.z < 0, "you stop where you touch"); assert.ok(ours.W.ctx.car.winded > ours.W.ctx.now, "and the engine takes a moment");
});
test("off centre it turns you too, half as far as a real one, and slides you off it", () => {
  const real = hitAt({ me: 1, out: 1 }, 1.2), ours = hitAt({ me: 0.5, out: 1.2 }, 1.2), left = hitAt({ me: 0.5, out: 1.2 }, -1.2); assert.ok(Math.abs(real.o.spin) > 0.5); const k = ours.W.ctx.car.knocked;
  assert.ok(Math.abs(k) > 0.1 && Math.abs(k) <= 1.2); assert.ok(Math.abs(k + left.W.ctx.car.knocked) < 1e-6, "the same either side"); assert.ok(ours.me > hitAt({ me: 0.5, out: 1.2 }).me, "a glancing hit takes less off you");
});
test("a parked car has its handbrake on: it stops sooner than one out of the traffic, and leaning on it slows you", () => {
  const slide = brake => { const W = field({ cars: [[0, 8]] }); W.drive(10, 0.1); W.ctx.car.v = 10; W.ctx.car.z = 3.4; W.ctx.shoveHit(0, 3.7, 0, 0); const o = [...W.ctx.shoves.values()][0]; assert.equal(o.brake, true); o.brake = brake; W.ctx.car.z = -200; W.ctx.car.v = 0; const z0 = o.z; for (let i = 0; i < 400; i++) { W.ctx.now += 1000 / 60; W.ctx.shoveTick(1 / 60); } return W.model[0].z - z0; };
  const on = slide(true), off = slide(false); assert.ok(on > 1.5 && off > on * 1.6, `${on} m with it on, ${off} m without`);
  const W = field({ cars: [[0, 8]] }); W.ctx.car.v = 6; const end = W.drive(6, 1.2); assert.ok(end.v < 3, `pushing it with no throttle you slow to ${end.v}`); assert.ok(W.model[0].z > 9, "but it does move");
});
test("a bus is five times the car: it hardly moves, and you feel it", () => { const car = hitAt({ me: 0.5, out: 1.2 }), W = field({ cars: [[0, 11.3, 0, true]] }); W.ctx.car.v = 10; W.ctx.now = 1000; W.ctx.shoveHit(0, 11.3 - 5.55 - 2.12, 0, 0); const o = [...W.ctx.shoves.values()][0]; assert.ok(o.vz < car.o.vz * 0.4 && W.ctx.car.v < car.me, `${o.vz} ${W.ctx.car.v}`); });
test("it slides, stops and is a parked car again, in every town", () => {
  for (const solid of [false, true]) { const W = field({ cars: [[0, 8]], solid }); W.drive(10, 0.6); assert.equal(W.ctx.shoves.size, 1); W.ctx.car.z = -200; W.ctx.car.v = 0; for (let i = 0; i < 600; i++) { W.ctx.now += 1000 / 60; W.ctx.shoveTick(1 / 60); }
    assert.equal(W.ctx.shoves.size, 0); const c = W.model[0]; assert.ok(c.z > 10 && c.z < 24, `it stopped at ${c.z}`); }
});
test("hit off centre it turns, away from the side it was hit", () => {
  const turn = x => { const W = field({ cars: [[0, 8]] }); W.drive(12, 1, x); return W.model[0].heading; }, l = turn(-1), r = turn(1);
  assert.ok(Math.abs(l) > 0.05 && Math.abs(Math.abs(l) - Math.abs(r)) < 0.02 && Math.sign(l) !== Math.sign(r), `${l} ${r}`);
});
test("a moving car out of the traffic is pushed too, and goes back to it once you're well away", () => {
  const C = { x: 0, z: 9, h: 0, v: 5, y: 0 }, W = field({ traffic: [C] }), end = W.drive(15, 0.7); assert.equal(W.traffic.length, 0); const G = W.ctx.owns[0]; assert.ok(G.offRoad && G.z > 11); assert.ok(end.v > 9, `you keep going: ${end.v}`);
  W.ctx.car = null; for (let i = 0; i < 600; i++) { W.ctx.now += 1000 / 60; W.ctx.shoveTick(1 / 60); } assert.equal(W.ctx.shoves.size, 0); assert.equal(W.log.rejoined, 0); W.ctx.F.pos.x = 400; W.ctx.now += 6000; W.ctx.shoveTick(1 / 60); assert.equal(W.log.rejoined, 1); assert.equal(W.ctx.owns.length, 0);
});
test("it knocks the next one on, and one against a wall stops you", () => {
  const W = field({ cars: [[0, 8], [0, 15]] }); W.drive(14, 1.5); assert.ok(W.model[1].z > 16, `the second is at ${W.model[1].z}`); W.drive(20, 3); assert.ok(W.model[1].z - W.model[0].z > 4.38, `not in one another: ${W.model[1].z - W.model[0].z}`);
  const X = field({ cars: [[0, 8]], wallZ: 10.4 }), end = X.drive(10, 2); assert.ok(end.wall > 0); assert.ok(X.model[0].z < 8.4); assert.ok(X.ctx.car.z < 4.6, `you're at ${X.ctx.car.z}`);
});
test("Logan's buildings are walls to the car's own corners, made a square at a time as you come to them", async () => {
  const cut = name => { const i = app.indexOf(`  function ${name}(`), j = app.indexOf("\n  }\n", i); return app.slice(i, j + 5); }, sx = 1000, sz = 1000, n = 1;
  // one building, 10 by 6 m at (100, 50), turned 30 degrees or as near as the file holds it
  const buf = new ArrayBuffer(8 + 7 * n), dv = new DataView(buf); dv.setUint32(0, 826427212, true); dv.setUint32(4, n, true); new Uint16Array(buf, 8, 1)[0] = Math.round((100 / sx + 0.5) * 65535); new Uint16Array(buf, 10, 1)[0] = Math.round((50 / sz + 0.5) * 65535); new Uint8Array(buf, 12, 3).set([20, 12, Math.round(Math.PI / 6 / Math.PI * 256)]);
  const m = {}, T = {}, ctx = vm.createContext({ Math, Map, Set, WeakMap, Array, Object, Infinity, DataView, Uint16Array, Uint8Array, Float32Array, Int32Array, Promise, console, TOWN3D: "", townAsset: (c, f) => f, fetch: async f => ({ arrayBuffer: async () => buf, json: async () => ({ meta: { size: [sx, sz] }, precinct: { houses: [] } }) }), m, T });
  vm.runInContext(cut("invCivicCollision") + cut("townLoganSolid") + "; townLoganSolid(m, T);", ctx); for (let i = 0; i < 20 && !T.carWalls; i++) await new Promise(r => setTimeout(r, 5));
  assert.ok(m.solidAt(100, 50)); assert.equal(m.solidAt(100, 58), false); assert.ok(T.carWalls.depth(100, 50, 0, 2.22, 0.98) > 1); assert.equal(T.carWalls.depth(100, 70, 0, 2.22, 0.98), 0);
  let z = 70; while (T.carWalls.canDrive(100, z, Math.PI, 100, z - 0.1, Math.PI, 2.22, 0.98)) z -= 0.1; for (const [u, v] of [[2.2, 0.95], [2.2, -0.95]]) assert.equal(m.solidAt(100 + v, z - u), false, "no corner's in it"); assert.ok(z > 52 && z < 60, `stopped at ${z}`);
  const pos = { x: 100, z: 50 + 7.0 }; T.footWalls.slide(pos, 100, 50 + 7.4, 0.35); assert.equal(m.solidAt(pos.x, pos.z), false); });
