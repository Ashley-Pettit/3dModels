// Unstick in a game of Escape Artist: quick when the car's wedged, slow when it's only getting nowhere, and never for backing up (Ash, 29 December 2026: "Unstick is coming up when I'm not stuck or too early.
// Consider if should have two triggers but not as fast if I'm not actually stuck"). It's app.html's own code and collision.mjs's own walls, with a car that pulls away as yours does: node --test tools/test-inverloch-escape-unstick.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { invCivicCollision } from "../src/explore/collision.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = app.indexOf("    const boxed = now => {"), code = app.slice(from, app.indexOf("    const unTick = (now, thr, hit) =>", from)); assert.ok(from > 0 && code.length < 6000);
// walls: [x, z, wide, long]. push(s): -1 to 1, what the stick's at. held(s): held still by the game. Gives when Unstick came up, and when it did itself
function drive({ walls = [], push = () => 1, secs = 10, held = () => false, tagOn = true }) {
  const W = invCivicCollision((x, z) => [x, z], () => false); for (const [x, z, w, l] of walls) W.worldBox(x, z, 0, w, l).firm = true;
  let t = 5000, did = null; const T = { invStatic: W, roadsAll: [], traffic: null }, C = { tagOn, softWall: !tagOn }, F = { numbTil: 0 }, unBtn = { hidden: true }, car = { x: 0, z: 0, h: 0, v: 0 }, out = { shown: [], did: null, car };
  const un = { trail: [], at: null }, env = { un, C, F, T, car, unBtn, auto: null, unPlace() {}, recover: () => { did = t; }, inside: () => true, fits: () => true, townTrafficBodies: { car: [0.98, 2.22] }, CAR: [], BUS: [], TRUCK: [], MOTO: [], Math };
  const tick = vm.runInNewContext(`${code}; tagUnTick`, env);
  for (let i = 0; i < (secs + 2) * 60; i++) { t = 5000 + i * 1000 / 60; const s = i / 60 - 2, still = s < 0 || held(s), thr = s < 0 ? 0 : still ? 0 : push(s), dt = 1 / 60; F.numbTil = held(s) ? t + 100 : 0;
    // (townCar's own: 5 m/s2 forward, 3 back, 11 to stop, and it comes off a wall at 30% of what it hit it at. It glances off at up to 50 degrees)
    if (thr > 0.05) car.v += (car.v < -0.2 ? 10 : 5 * (1 - Math.max(0, car.v) / 33)) * thr * dt; else if (thr < -0.05) car.v += (car.v > 0.2 ? -11 : -3 * (1 + Math.min(0, car.v) / 6.05)) * -thr * dt; else car.v -= Math.sign(car.v) * Math.min(Math.abs(car.v), 0.8 * dt);
    const go = [0, 0.29, -0.29, 0.57, -0.57, 0.87, -0.87].map(a => [Math.sin(a) * car.v * dt, Math.cos(a) * car.v * dt]).find(([x, z]) => W.canDrive(car.x, car.z, 0, car.x + x, car.z + z, 0, 2.22, 0.98)); if (go) { car.x += go[0]; car.z += go[1]; } else car.v = Math.abs(car.v) > 2 ? -car.v * 0.3 : 0;
    const was = unBtn.hidden; tick(t, thr); if (was && !unBtn.hidden) out.shown.push(Math.round(s * 100) / 100); if (did != null) { out.did = Math.round(s * 100) / 100; break; } }
  return out; }
const box = [[0, 2.9, 5, 1], [0, -2.9, 5, 1], [1.8, 0, 1, 7], [-1.8, 0, 1, 7]], pocket = [[0, 3.4, 6, 1], [2, 0, 1, 8], [-2, 0, 1, 8]];

test("wedged, with no way out forwards or back: there within a second or so, and it does itself a second later", () => { for (const push of [() => 1, () => -1, s => s % 0.8 < 0.4 ? 1 : -1]) { const o = drive({ walls: box, push }); assert.ok(o.shown[0] > 0.6 && o.shown[0] < 1.6, `there at ${o.shown}`); assert.ok(o.did - o.shown[0] > 0.9 && o.did < 3.2, `did itself at ${o.did}`); } });

test("backing up or setting off from a standstill, gently or not, never brings it up", () => { for (const push of [() => -1, () => 1, () => -0.6, () => 0.5, s => s < 1.2 ? 1 : -1, s => s < 1 ? -1 : 1]) { const o = drive({ push }); assert.deepEqual(o.shown, []); assert.equal(o.did, null); } });

test("into a wall, then backing off it: nothing", () => { const o = drive({ walls: pocket, push: s => s < 1.4 ? 1 : -1 }); assert.deepEqual(o.shown, []); assert.ok(o.car.z < -4); });

test("up against a wall you could back off from: only after four seconds of it, and it never does itself", () => { const o = drive({ walls: pocket, secs: 14 }); assert.equal(o.shown.length, 1, `${o.shown}`); assert.ok(o.shown[0] > 3.4 && o.shown[0] < 5, `${o.shown}`); assert.equal(o.did, null); });

test("going back and forth with 3 m to do it in, for eight seconds: it's there, for you to press", () => { const o = drive({ walls: [...pocket, [0, -5.4, 6, 1]], push: s => s % 2.6 < 1.3 ? 1 : -1, secs: 14 }); assert.ok(o.shown[0] > 3.4 && o.shown[0] < 9.5, `${o.shown}`); assert.equal(o.did, null); });

test("a three-point turn, a leg every second and a half, is over before it shows", () => { const o = drive({ push: s => s < 1.5 ? 1 : s < 3.5 ? -1 : 1, secs: 9 }); assert.deepEqual(o.shown, []); });

test("held still by the game (caught, gloating), it doesn't count, nor straight after", () => { const o = drive({ held: s => s < 3, secs: 6 }); assert.deepEqual(o.shown, []); });

test("in the race it's still after a second, by itself: but not for backing up", () => { const o = drive({ walls: pocket, tagOn: false }); assert.ok(o.shown[0] < 1.6 && o.did < 3); assert.deepEqual(drive({ push: () => -1, tagOn: false }).shown, []); });

test("on foot it's quick only if you're hemmed in", () => { assert.ok(app.includes("if (now - S.t < (C.tagOn && hemmed() ? 900 : 4000)) return false;")); });
