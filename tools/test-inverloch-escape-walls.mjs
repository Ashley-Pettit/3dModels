// How a car comes off things: a fence as off a building, and more softly in a game of Escape Artist (Ash, 28 December 2026: "check that we've applied similar bounce to fences as per buildings,
// when playing escape, increase the bounce by around 10% so players get stuck less"). The car's own contact code, out of app.html, against the grid both are in
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b, from = 0) => { const i = app.indexOf(a, from), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const invCivicCollision = new Function(between("  // BEGIN GENERATED src/explore/collision.mjs", "  // END GENERATED src/explore/collision.mjs") + "\nreturn invCivicCollision;")();
const step = app.indexOf("for (let n = Math.max(1, Math.ceil(Math.abs(v) * dt / 1.2))"), soft = between("const give = ", "\n"), contact = between("          const free = (x, z, h) => civicStep(x,z,h)", "        if (bump > 1.5) snd.thud(", step).replace(/\}\s*$/, "}");
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), HL = 2.3, HW = 1;
// one step of the car, and what it did: { v, dir } after, moved or not
const hit = new Function("C", "car", "civicStep", "x", "z", "h", "d", "st", "wrap", `${soft} let bump = 0; const t = 1, roadFit = () => true, trafficTravel = () => 1; for (let i = 0; i < 1; i++) {${contact} return bump;`);
// from 3 cm off a face along x at z = 0, at this many degrees to it and this fast. (Nearer than about 1 cm the grid counts as touching, whichever way you're going)
const at = (ring, deg, v, tagWall) => { const G = invCivicCollision((x, z) => [x, z], () => false); G.polygon(ring); const a = deg * Math.PI / 180, h = Math.atan2(Math.cos(a), -Math.sin(a)), car = { x: 0, z: HL * Math.sin(a) + HW * Math.cos(a) + 0.03, h, dir: h, v }, st = 1 / 60;
  const civicStep = (x, z, h2) => G.canDrive(car.x, car.z, car.h, x, z, h2, HL, HW); hit({ tagWall }, car, civicStep, car.x + Math.sin(h) * v * st, car.z + Math.cos(h) * v * st, h, h, st, wrap); assert.equal(G.depth(car.x, car.z, car.h, HL, HW), 0, `${deg} degrees at ${v} m/s: into it`); return { v: +car.v.toFixed(6), dir: +car.dir.toFixed(6), x: +car.x.toFixed(6), z: +car.z.toFixed(6) }; };
// the steepest it can meet it, to half a degree, and still go along it
const steepest = (ring, tag) => { let d = 30; while (d < 90 && at(ring, d + 0.5, 40, tag).v > 0) d += 0.5; return d; };
const building = [[-20, 0], [20, 0], [20, -10], [-20, -10]], fence = [[-20, 0], [20, 0], [20, -0.1], [-20, -0.1]], game = () => false;

test("a car comes off a fence just as it does off a building, in a game or not", () => {
  for (const tag of [null, game]) for (const v of [6, 12, 25]) for (let deg = 20; deg <= 90; deg += 5) assert.deepEqual(at(fence, deg, v, tag), at(building, deg, v, tag), `${deg} degrees at ${v} m/s`);
});
test("head on, it bounces back with a fifth of its speed, and in a game with three tenths", () => {
  for (const ring of [building, fence]) { assert.equal(at(ring, 90, 20, null).v, -4); assert.equal(at(ring, 90, 20, game).v, -6); assert.equal(at(ring, 90, 20, undefined).v, -4); }
});
test("in a game it glances off a wall a few degrees steeper, on a fence as on a building", () => {
  for (const tag of [null, game]) assert.equal(steepest(fence, tag), steepest(building, tag)); const was = steepest(fence, null), now = steepest(fence, game); assert.ok(was >= 45 && now - was >= 2 && now - was <= 8, `${was} and ${now} degrees`);
});
