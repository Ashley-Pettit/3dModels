// Somebody else's car on the water: a boat, for whoever's riding in it and anybody looking on (app.html's hulled, in townCar, and hullAt, in townPeers).
// Ash, 31 December 2026: "When in someone else's car, the model does not swap to a boat"
import fs from "node:fs"; import test from "node:test"; import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };

test("the driver says so when what they see themselves is the runabout, and not when it's a boat of its own", () => {
  const says = car => new Function("car", cut("    const hulled = () =>", "    C.fxFlags =") + "; return hulled();")(car);
  for (const car of [{}, { own: { carKind: 1 } }, { gold: true, own: {} }, { hotrod: true, own: {} }, { van: true, own: {} }, { fire: true, own: {} }, { U: { car: 0 }, own: {} }]) { assert.equal(says({ ...car, boat: true }), true); assert.equal(says({ ...car, boat: false }), false); }
  for (const car of [{ ses: true }, { moto: "s" }, { U: { wet: { as: "redboat" } } }, { own: { cop: true } }]) assert.equal(says({ ...car, boat: true }), false, JSON.stringify(car)); assert.equal(says(null), false);
  // (the same ones the driver's own screen draws as the runabout)
  assert.ok(app.includes("if (boat && !car.ses && !car.moto && !car.U?.wet) boatDraw(true);")); assert.ok(app.includes('C.fxFlags = () => veh === "car" && car ? (hulled() ? 128 : 0) |')); assert.ok(app.includes("boat: !!((+a[7] || 0) & 128)")); });

const NONE = Array(16).fill(0), kit = () => { const made = [], set = n => ({ at: Array(n).fill("car"), gone: 0, setMatrix(i, e) { this.at[i] = e; }, remove() { this.gone++; } });
  const M = { elements: [], compose(p, q) { M.elements = [p.x, p.y, p.z, q.h, q.p]; } }, V = { set: (x, y, z) => ({ x, y, z }) }, Q = { setFromEuler: e => e }, E = { set: (p, h) => ({ p, h }) };
  const f = new Function("m", "townRunabout", "M", "V", "Q", "E", "ONE", "NONE", cut("    const hullOff = q =>", "    const drop = id =>") + "; return { hullAt, hullOff };")({ addParts: L => { const s = set(L.length); made.push(s); return s; } }, () => [{ positions: [] }], M, V, Q, E, 1, NONE);
  return { ...f, made, set }; };

test("on the water the boat's drawn where they are and the car isn't, and back on land it's the car again", () => { const K = kit(), q = { n: 2, parts: K.set(2), spin: { hid: 0, hide() { this.hid++; } }, b: { boat: false } }, s = { x: 10, y: 0.05, z: -4, h: 1.2, p: 0, r: 0 };
  K.hullAt(q, s, 0, 1); assert.equal(K.made.length, 0, "nothing's made for a car on the road"); assert.deepEqual(q.parts.at, ["car", "car"]);
  q.b.boat = true; K.hullAt(q, s, 0, 1); assert.equal(K.made.length, 1); assert.deepEqual(q.parts.at, [NONE, NONE]); assert.equal(q.spin.hid, 1); assert.deepEqual(K.made[0].at[0].slice(0, 4).map(v => +v.toFixed(2)), [10, -0.27, -4, 1.2]);
  q.b.vx = 30; for (let i = 0; i < 200; i++) K.hullAt(q, s, 0, 0.2); assert.ok(Math.abs(q.nose - 0.12) < 0.001, "its nose comes up, and no further"); assert.equal(K.made.length, 1, "it's made once");
  q.b.boat = false; q.parts.at = ["car", "car"]; K.hullAt(q, s, 0, 1); assert.deepEqual(q.parts.at, ["car", "car"]); assert.deepEqual(K.made[0].at[0], NONE);
  K.hullOff(q); assert.equal(q.hull, null); assert.equal(K.made[0].gone, 1); });

test("it goes with them: as they get out, get in something else or leave town", () => { assert.ok(cut("    const drop = id => { riders", "peers.delete(id)").includes("hullOff(q)")); assert.ok(app.includes("q.parts = null; hullOff(q);")); assert.ok(app.includes("if (q.b.boat || q.hull) hullAt(q, s, now, e);")); });
