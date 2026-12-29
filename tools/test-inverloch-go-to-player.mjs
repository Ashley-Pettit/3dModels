// Go to a player, in something: it comes too, unless they're in something with a seat for you, and then you ride with them (Ash, 29 December 2026). The real code from app.html, with a made-up town: node --test tools/test-inverloch-go-to-player.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, from); return app.slice(a, b); };
const joinCode = cut("        T.joinPlayer = id => {", "        const openList = on =>"), seatCode = cut("    C.seatIn = q =>", "    C.rideWith = id =>"), bringCode = cut("    C.bringTo = (q, px, pz)", "    unBtn.onclick = e =>"), driverCode = cut("    P.driverOf = id =>", "    // (holding on, the possum"), saidCode = cut("    const invSaid = (how", "    P.goTo = id =>");
const REACH = { car: 9, hotrod: 9, bus: 18, plane: 15, possum: 7 };

// you, in `veh` (null on foot), with `list` for the players in town
const town = ({ veh = "car", list = [], drivers = {}, riders = [], possums = [], can = "by", sky = false, race = false, tag = false } = {}) => { const log = [], C = {}, F = { pos: { set: (x, y, z) => log.push(["stood", x, z]) }, eye: 1.7, goTo: {}, home: sky ? { veh: true } : null };
  const T = { walk: !sky, tween: {}, race: { locked: () => race }, tag: { active: () => tag }, car: C, peers: { list: () => list, riders: () => riders, possums: () => possums, driverOf: id => drivers[id] || null } };
  Object.assign(C, { held: () => sky, out: () => log.push(["out"]), rideWith: id => { log.push(["ride", id]); return true; }, bringTo: (q, x, z) => { log.push(["bring", q.id, x, z]); return veh ? can : false; } });
  new Function("C", "RIDE_REACH", "veh", "ride", seatCode)(C, REACH, veh, null);
  new Function("T", "F", "m", "ground", "setMode", "toMode", joinCode)(T, F, {}, () => 0, on => { T.walk = on; log.push(["mode", on]); }, (on, back) => { T.walk = on; log.push(["back in it", on, back]); });
  return { go: id => T.joinPlayer(id), log, F, T, did: k => log.some(e => e[0] === k) }; };
const at = (id, k, more) => ({ id, k, x: 100, y: 0, z: 50, h: 0, ...more });

test("in a car, to somebody on foot: the car comes, and you stay in it", () => { const t = town({ list: [at("dad", "walk")] }); assert.equal(t.go("dad"), "by"); assert.deepEqual(t.log, [["bring", "dad", 100, 56]]); assert.equal(t.F.goTo, null); });
test("in a car, to somebody driving: you ride with them", () => { for (const k of ["car", "bus", "plane"]) { const t = town({ list: [at("dad", k)] }); assert.equal(t.go("dad"), "ride"); assert.deepEqual(t.log, [["ride", "dad"]]); } });
test("no seat for you, on a motorbike, as an animal or with the spud car's turret taken: you keep your car", () => { for (const q of [at("dad", "moto"), at("dad", "roo"), at("dad", "possum"), at("dad", "hotrod", { full: true })]) { const t = town({ list: [q] }); assert.equal(t.go("dad"), "by", q.k); assert.ok(!t.did("ride") && !t.did("out"), q.k); } assert.equal(town({ list: [at("dad", "hotrod")] }).go("dad"), "ride"); });
test("to a passenger: in with whoever's driving them", () => { const t = town({ list: [at("mum", "car")], drivers: { dad: "mum" } }); assert.equal(t.go("dad"), "ride"); assert.deepEqual(t.log, [["ride", "mum"]]); });
test("your own passenger, or the possum on your roof: nothing moves", () => { for (const w of [{ riders: [{ id: "dad" }] }, { possums: [{ id: "dad" }], list: [at("dad", "possum")] }]) { const t = town(w); assert.equal(t.go("dad"), "mine"); assert.deepEqual(t.log, []); } });
test("on foot, or in something that can't come: beside them on foot, or in with them", () => { let t = town({ veh: null, list: [at("dad", "walk")] }); assert.equal(t.go("dad"), "with"); assert.deepEqual(t.log.slice(-2), [["out"], ["stood", 100, 56]]); t = town({ veh: null, list: [at("dad", "car")] }); assert.equal(t.go("dad"), "ride"); });
test("from Sky view, with your car parked under you: back in it first", () => { const t = town({ sky: true, list: [at("dad", "walk")] }); assert.equal(t.go("dad"), "by"); assert.deepEqual(t.log[0], ["back in it", true, true]); });
test("not in a race or Escape Artist, nor to somebody who's gone", () => { for (const w of [{ race: true }, { tag: true }]) { const t = town({ ...w, list: [at("dad", "walk")] }); assert.equal(t.go("dad"), false); assert.deepEqual(t.log, []); } const t = town({}); assert.equal(t.go("dad"), false); assert.deepEqual(t.log, [], "you stay in your car, where you were"); });

// where a car's put: what bringTo asks takeTo for
const bring = ({ q = at("dad", "walk"), list = [], indoors = () => null, wall = () => null } = {}) => { const C = {}; let by; C.takeTo = (x, z, px, pz, b) => { by = b; return "by"; };
  const T = { indoors: { where: indoors }, openHouse: { holds: () => false }, peers: { list: () => [q, ...list] }, invStatic: { trace: (ax, az, bx, bz, meets) => { const B = wall(bx, bz); return B && meets(B, .5) ? { t: .5 } : null; } } }; new Function("C", "T", "RIDE_REACH", bringCode)(C, T, REACH); C.bringTo(q, 1, 2); return by; };
test("the car's put close by them, not through a wall, not on somebody else and not in a building", () => { let by = bring(); assert.equal(by.close, true); assert.deepEqual([by.x, by.z, by.not(103, 50)], [100, 50, false]);
  by = bring({ wall: x => x > 100 ? {} : null }); assert.ok(by.not(103, 50) && !by.not(97, 50)); assert.ok(!bring({ wall: () => ({ car: true }) }).not(103, 50), "a parked car between you is fine");
  by = bring({ list: [at("mum", "car", { x: 103 }), at("tom", "walk", { x: 90 })] }); assert.ok(by.not(103, 50) && by.not(107, 50) && by.not(91, 50) && !by.not(96, 50)); by = bring({ indoors: x => x > 101 ? {} : null }); assert.ok(by.not(103, 50) && !by.not(97, 50)); });
test("they're indoors: the nearest road", () => assert.equal(bring({ indoors: () => ({}) }), null));
test("beside something takes no for an answer", () => assert.match(app, /if \(!inside\(x, z\) \|\| q\.not\?\.\(x, z\) \|\| !fits\(SH, x, z, q\.h\)/));

// who's driving whom, from what each of them sends
const drivers = peers => { const P = { myId: () => "me", list: () => [...peers].filter(([, q]) => q.b.k !== "none").map(([id, q]) => ({ id, name: q.name, x: 5, z: 6 })) }; new Function("P", "peers", "exSay", driverCode)(P, peers, a => a); return P; };
test("a passenger says whose, and Go to lists them with their driver", () => { const P = drivers(new Map([["mum", { name: "Mum", b: { k: "car" } }], ["dad", { name: "Dad", b: { k: "none", by: "mum" } }], ["rod", { name: "Rod", b: { k: "none", by: "me" } }], ["old", { name: "Old", b: { k: "none" } }]]));
  assert.deepEqual(["mum", "dad", "rod", "old", "gone"].map(P.driverOf), [null, "mum", "me", null, null]); assert.deepEqual(P.aboard(), [{ id: "dad", name: "Dad", by: "Mum", x: 5, z: 6 }]); });
test("two of them swapping seats doesn't go round for ever", () => { const P = drivers(new Map([["a", { b: { k: "none", by: "b" } }], ["b", { b: { k: "none", by: "a" } }]])); assert.equal(P.driverOf("a"), null); });
test("it's sent in the place the drone's remote has, and read back only for a passenger", () => { assert.match(app, /const by = a\[4\] === "none" && T\.car\?\.rideId\?\.\(\); if \(by\) a\[9\] = by;/); assert.match(app, /if \(s\.k === "none" && typeof w === "string"\) s\.by = /); });

test("what it says", () => { const said = (how, by, free) => new Function("T", "P", "invWhere", "invAway", `${saidCode}\nreturn invSaid;`)({ car: { rideId: () => by } }, { nameOf: () => "Mum", list: () => [at("dad", "walk", { free })] }, () => ({ x: 100, z: 90 }), d => `${d} m away`)(how, "Dad", "dad");
  assert.equal(said("ride", "dad"), "You're riding with Dad."); assert.equal(said("ride", "mum"), "You're riding with Dad. Mum is driving."); assert.equal(said("by"), "You're with Dad."); assert.equal(said("with", null, true), "Dad is in Sky view. This is where they went up from."); assert.equal(said("car"), "You're on the nearest road to Dad, 40 m away."); assert.equal(said("air"), "Dad is just ahead."); assert.equal(said("mine"), "Dad is already with you."); assert.match(said(false), /Couldn't find Dad/); });
test("every button goes the same way", () => { assert.match(app, /\(\) => T\.peers\?\.goTo\?\.\(q\.id\)/); assert.match(app, /T\.peers\?\.goTo\?\.\(pl\.dataset\.townPlayer\)/); assert.doesNotMatch(app, /\btoPlayer\b/); });
