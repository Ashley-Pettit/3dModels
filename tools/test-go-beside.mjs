// Go to a plane or a helicopter takes the car you're in right beside it: node --test tools/test-go-beside.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const beside = cut("const besideIt = q => {", "\n    // where something you could get into"), CAR = [[2.1, .8], [2.1, -.8], [-2.1, .8], [-2.1, -.8], [0, 0]];
// the car, put beside something, with `bad` saying where it can't stand
const go = (q, { bad = () => false, bus = false, wet = () => 0, place = "inv" } = {}) => { const car = { x: 0, z: 0, h: 1, v: 9, bus }, ground = () => 5; ground.bed = (x, z) => 5 - wet(x, z);
  const ok = Function("car", "BUS", "TRUCK", "MOTO", "CAR", "inside", "fits", "ground", "place", "dryInside", "vacant", "sit", "unReset", "snd", `${beside}; return besideIt;`)(car, [[5.4, 1.2], [5.4, -1.2], [-5.4, 1.2], [-5.4, -1.2]], CAR, CAR, CAR, () => true, (pts, x, z) => !bad(x, z), ground, place, (x, z) => wet(x, z) < .2, () => true, () => {}, () => {}, {})(q); return { car, ok }; };
const inIts = (q, car) => { const dx = car.x - q.x, dz = car.z - q.z, s = Math.sin(q.h), c = Math.cos(q.h); return [dx * c - dz * s, dx * s + dz * c]; };  // (to its left, ahead of it)

test("beside the plane: on its door's side, side on, clear of the wing and a few steps from the door", () => { for (const h of [-1.5708, 0, 1, 2.71]) { const q = { x: 668, z: -2703.5, h, wing: true }, { car, ok } = go(q), [left, ahead] = inIts(q, car); assert.ok(ok); assert.ok(left - .95 > 5.2 && left < 9, `${left} m to its left`); assert.ok(Math.abs(ahead) < 1); assert.equal(car.v, 0); assert.equal(car.h, h);
    const door = [car.x - Math.cos(car.h) * 1.8, car.z + Math.sin(car.h) * 1.8]; assert.ok(Math.hypot(door[0] - q.x, door[1] - q.z) < 6.5, "you step out towards it"); } });
test("something in the way: the other side, then further off, and never in front of it, where it takes off", () => { const q = { x: 10, z: 20, h: .7, wing: true }; let r = go(q, { bad: (x, z) => inIts(q, { x, z })[0] > 0 }); assert.ok(r.ok && inIts(q, r.car)[0] < -6); r = go(q, { bad: (x, z) => Math.hypot(x - q.x, z - q.z) < 12 }); assert.ok(r.ok && Math.hypot(r.car.x - q.x, r.car.z - q.z) < 18);
  for (let k = 0; k < 40; k++) { const wall = k / 40 * Math.PI * 2, at = go(q, { bad: (x, z) => Math.cos(Math.atan2(x - q.x, z - q.z) - wall) > -.6 }); if (at.ok) { const [left, ahead] = inIts(q, at.car); assert.ok(ahead < 4 || Math.abs(left) > 6, `${left}, ${ahead}`); } } assert.equal(go(q, { bad: () => true }).ok, false); });
test("on dry ground, in every town, and the bus a bit further off", () => { const q = { x: 0, z: 0, h: 0, wing: true }; for (const place of ["inv", "moo", "logan"]) { const { car, ok } = go(q, { wet: x => x > 0 ? 1 : 0, place }); assert.ok(ok && car.x < 0, place); } assert.ok(go(q, { bus: true }).car.x > go(q).car.x); });
test("the lists hand over what it is, and every way of going there uses it", () => { assert.match(app, /x, z, near: q, \.\.\.\(q\.unit/); assert.match(app, /beast: p\.beast, near: p\.ride \}\)\)/); assert.match(app, /jumpThere\(x, z, s\.label \|\| s\.text, s\.look, s\.near\)/); assert.match(app, /auto: how === "auto", near: s\.near \}/);
  assert.match(app, /if \(by && \(by\.wing \|\| !roadBy\(by\.x, by\.z, 15\)\) && besideIt\(by\)\)/); assert.match(app, /toDest > 25 && R\.dest\.near && ride\?\.kind === "car"/, "by road, the last bit over the paddock"); });
