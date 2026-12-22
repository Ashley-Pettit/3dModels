// Cars you hit are pushed (Ash, 22 December 2026: "if I hit a car I want it to push the car infront. Parked or not. The car I hit should
// experience normal force x1.5, I should experience x0.3", then on 23 December "Make other cars 1 rather than 1.5. Make me take .5"). The code is taken from app.html as it is, in a flat field.
//   node --test tools/test-inverloch-pushed-cars.mjs
import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm"; import { test } from "node:test";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = app.indexOf("    const SHOVE_OUT = "), code = app.slice(from, app.indexOf("    let shoveAt = 0; C.shoves", from));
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
  const drive = (v, secs, x = 0) => { const car = ctx.car; Object.assign(car, { x, z: 0, h: 0, v }); let least = v, wall = 0; for (let i = 0; i < secs * 60; i++) { ctx.now += 1000 / 60; const nz = car.z + car.v / 60; if (ctx.shoveHit(car.x, nz, 0, 0)) { wall++; car.v = 0; } else car.z = nz; ctx.shoveTick(1 / 60); least = Math.min(least, car.v); } return { v: car.v, wall }; };
  return { ctx, model, traffic, drive, log };
}
test("a parked car hit square on goes off at 65% of the speed you hit it at, and you keep about 68% of yours", () => {
  const W = field({ cars: [[0, 8]] }); W.ctx.car.v = 10; W.ctx.now = 1000; assert.equal(W.ctx.shoveHit(0, 3.7, 0, 0), false);
  const o = [...W.ctx.shoves.values()][0]; assert.ok(Math.abs(o.vz - 10 * 0.65) < 0.01, `it left at ${o.vz}`); assert.ok(Math.abs(W.ctx.car.v - 10 * (1 - 0.65 * 0.5)) < 0.01, `you're at ${W.ctx.car.v}`); assert.ok(Math.abs(o.vx) < 1e-9);
});
test("it slides, stops and is a parked car again, in every town", () => {
  for (const solid of [false, true]) { const W = field({ cars: [[0, 8]], solid }); W.drive(10, 0.6); assert.equal(W.ctx.shoves.size, 1); W.ctx.car.z = -200; W.ctx.car.v = 0; for (let i = 0; i < 600; i++) { W.ctx.now += 1000 / 60; W.ctx.shoveTick(1 / 60); }
    assert.equal(W.ctx.shoves.size, 0); const c = W.model[0]; assert.ok(c.z > 12 && c.z < 30, `it stopped at ${c.z}`); }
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
