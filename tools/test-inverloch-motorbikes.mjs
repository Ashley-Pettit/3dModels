// The motorbikes you can ride (town3d/motorbikes.mjs, and townCar in app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as M from "../town3d/motorbikes.mjs";
import { townTrafficBodies } from "../src/explore/collision.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/motorbikes.mjs"), ALL = Object.keys(M.KINDS), { ID, at } = M;
const near = (a, b, e, say) => assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < e, `${say}: ${a.map(v => v.toFixed(3))} and ${b.map(v => v.toFixed(3))}`);
const points = (q, m = ID) => Array.from({ length: q.positions.length / 3 }, (_, i) => at(m, q.positions.subarray(i * 3, i * 3 + 3)));
// (each face's points by themselves, as the check for two things in one place wants them)
const loose = (L, W) => L.map((q, i) => { const n = q.indices.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3); q.indices.forEach((v, j) => { P.set(q.positions.subarray(v * 3, v * 3 + 3), j * 3); C.set(q.colors.subarray(v * 3, v * 3 + 3), j * 3); }); return { positions: P, colors: C, matrix: W?.[i] }; });
const upto = i => M.RIDE.indexOf(i);

test("there's a sports bike, a cruiser and a trail bike, and every one's made of sound shapes, few enough for a phone", () => {
  assert.deepEqual(ALL, ["s", "c", "t"]);
  for (const k of ALL) for (const [what, L, most, draws] of [["parked", M.parked(k), 16000, 2], ["ridden", M.riding(k), 20000, M.RIDE.length], ["on the water", M.ski(k), 5000, 3]]) {
    assert.equal(L.length, draws, `${k} ${what}: ${L.length} shapes`); assert.ok(M.tris(L) < most, `${k} ${what}: ${M.tris(L)} triangles`);
    for (const q of L) { const n = q.positions.length; assert.ok(n && q.normals.length === n && q.colors.length === n && q.indices.every(i => i < n / 3)); assert.ok([...q.positions, ...q.normals, ...q.colors].every(Number.isFinite), `${k} ${what}: a point that isn't a number`);
      for (let i = 0; i < n; i += 3) assert.ok(Math.abs(Math.hypot(q.normals[i], q.normals[i + 1], q.normals[i + 2]) - 1) < 1e-3, `${k} ${what}: a face with no way it faces`); assert.ok(!q.unlit && !(q.opacity < 1), "every piece is drawn the way the town's others are, so nothing new is made ready as you get on"); } } });

test("a parked one stands on both tyres and its stand, leaning to its left", () => { for (const k of ALL) { const P = M.parked(k).flatMap(q => points(q)), K = M.KINDS[k], low = f => Math.min(...P.filter(f).map(p => p[1]));
  for (const [say, f] of [["front tyre", p => p[2] > .45], ["back tyre", p => p[2] < -.45], ["stand", p => p[0] > .3 && Math.abs(p[2]) < .3]]) assert.ok(Math.abs(low(f)) < .006, `${k}: its ${say}'s ${low(f).toFixed(3)} m off the ground`);
  const top = P.reduce((a, b) => b[1] > a[1] ? b : a); assert.ok(top[1] > 1 && top[1] < 1.5, `${k}: ${top[1]} m tall`); assert.ok(K.hip[1] > .7 && K.hip[1] < 1.1);
  const mid = P.filter(p => p[1] > .8).reduce((s, p, i, L) => s + p[0] / L.length, 0); assert.ok(mid > .08, `${k}: it leans the wrong way (${mid.toFixed(2)})`); } });

test("nothing on one is in the same place as anything else, which would flicker", () => { for (const k of ALL) { const L = M.riding(k); assert.deepEqual(fights(loose(M.parked(k)), { least: .0004 }), []); assert.deepEqual(fights(loose(L, M.pose(k, ID, {})).slice(0, -1), { least: .0004 }), []); assert.deepEqual(fights(loose(M.ski(k)), { least: .0004 }), []); } });

test("whatever it's doing, the rider's hands are on the bars", () => { for (const k of ALL) for (const steer of [-.6, -.3, 0, .3, .6]) for (const lean of [-.8, 0, .8]) for (const up of [0, .5]) for (const tuck of [0, 1]) { const W = M.pose(k, ID, { steer, lean, up, tuck }), g = M.KINDS[k].grip;
  for (const [arm, f] of [["left", 1], ["right", -1]]) near(at(W[upto(arm)], [g[0] * f, g[1], g[2]]), at(W[upto("bars")], [g[0] * f, g[1], g[2]]), .002, `${k}, ${arm} hand, steering ${steer}`); } });

test("steering right turns the front wheel right, and rolling forwards turns both forwards", () => { for (const k of ALL) { const K = M.KINDS[k], W = M.pose(k, ID, { steer: .4 }), nose = at(W[upto("bars")], [0, K.front[1], K.front[0] + K.front[1]]); assert.ok(nose[0] < -.1, `${k}: right is -x, and the front of its tyre went to ${nose[0]}`);
  const T = M.pose(k, ID, { front: .1, rear: .1 }); for (const [w, [z, R]] of [["front", K.front], ["rear", K.rear]]) assert.ok(at(T[upto(w)], [0, R, 0])[2] > z, `${k}: the top of its ${w} wheel goes forwards`);
  const R = M.roll(k, {}, .02); assert.ok(R.front > 0 && R.rear > 0); assert.ok(M.roll(k, {}, 9).front <= K.spin && M.roll(k, {}, -9).rear >= -K.spin, "held back at speed, or its spokes look to run backwards"); } });

test("on its back wheel, that wheel stays where it was, and others are told where the rest of it is", () => { for (const k of ALL) { const K = M.KINDS[k], up = .4, W = M.pose(k, ID, { up }), axle = [0, K.rear[1], K.rear[0]]; near(at(W[upto("rear")], [0, 0, 0]), axle, 1e-6, "the back axle"); assert.ok(at(W[upto("front")], [0, 0, 0])[1] > K.front[1] + .3, `${k}: its front wheel's up`);
  const [dy, dz] = M.tip(k, up); near(at(W[0], [0, 0, 0]), [0, dy, dz], 1e-6, "its middle"); assert.deepEqual(M.tip(k, 0).map(v => Math.abs(v) < 1e-12), [true, true]); } });

// so many seconds of riding one the same way, at 60 a second
const ride = (k, D, secs, W = {}) => { for (let i = 0; i < secs * 60; i++) M.balance(k, W, { v: 0, steer: 0, str: 0, turn: 2, slide: false, boost: false, top: 40, dt: 1 / 60, ...D }); return W; };
test("it leans into a bend, further the harder it's going, and no further than it can", () => { for (const k of ALL) { const K = M.KINDS[k], a = v => ride(k, { v, steer: .1, str: 1 }, 2).lean; assert.ok(a(4) > 0 && a(4) < a(9) && a(9) < a(16) && a(30) <= K.lean, `${k}: ${[4, 9, 16, 30].map(a)}`); assert.ok(K.lean < 1, "not lying on the road");
  assert.ok(Math.abs(ride(k, { v: 16, steer: -.1, str: -1 }, 2).lean + a(16)) < 1e-9, "the same to the left"); assert.equal(ride(k, { v: 0, steer: .5, str: 1 }, 2).lean, 0, "upright standing still"); assert.ok(Math.abs(ride(k, {}, 1, { lean: .6 }).lean) < .01, "and it comes back up"); } });

test("holding Boost keeps its front wheel up, however fast it's going, and it comes down when you let go", () => { for (const k of ALL) { const K = M.KINDS[k]; assert.equal(ride(k, { v: 8 }, 1).up, 0, "not without Boost"); assert.equal(ride(k, { v: 0, boost: true }, 1).up, 0, "not standing still"); const u = ride(k, { v: 8, boost: true }, 1).up; assert.ok(u > K.wheelie * .9 && u <= K.wheelie, `${k}: ${u}`);
  for (let v = 1; v <= 60; v++) { const w = ride(k, { v, boost: true }, 2).up; assert.ok(w > K.wheelie * .68, `${k} at ${v} m/s: ${w}`); assert.ok(ride(k, { v, boost: true, str: 1 }, 2).up > K.wheelie * .34, "and steering"); }
  // (and that's enough to see: the front tyre's 30 cm or more off the road)
  assert.ok(Math.sin(K.wheelie * .7) * (K.front[0] - K.rear[0]) > .24, k); assert.ok(Math.sin(K.wheelie) * (K.front[0] - K.rear[0]) > .3, k); assert.ok(ride(k, { v: 8 }, 2, { up: u }).up < .02); assert.ok(ride(k, { v: 40 }, 2, { up: u }).up < .02); } assert.ok(M.KINDS.t.wheelie > M.KINDS.s.wheelie && M.KINDS.s.wheelie > M.KINDS.c.wheelie); });

test("none of them is faster than a car, and the red one's the quickest, then the cruiser, then the trail bike", () => { const { s, c, t } = M.KINDS; assert.ok(s.go <= 1 && s.go > c.go && c.go > t.go && t.go > .6, `${s.go}, ${c.go}, ${t.go}`); for (const k of ALL) { const K = M.KINDS[k]; assert.ok(K.pull >= K.go && K.pull < 1.1, `${k} pulls ${K.pull}`); } });

test("somebody else's is drawn from only where it is: its wheels turn, its bars go the way it's going, and a jump doesn't spin them", () => { const W = {}; let x = 0, z = 0, h = 0; for (let i = 0; i < 90; i++) { h -= .02; x += Math.sin(h) * .2; z += Math.cos(h) * .2; M.follow("s", W, x, z, h, 1 / 60); } assert.ok(W.steer > .05 && W.steer < .5, `a right-hand bend: ${W.steer}`);
  const was = [W.front, W.steer]; M.follow("s", W, x + 900, z, h, 1 / 60); assert.deepEqual([W.front, W.steer], was); for (let i = 0; i < 90; i++) M.follow("s", W, W.x, W.z, h, 1 / 60); assert.ok(Math.abs(W.steer) < .01, "straight again, stopped"); });

const RIDES = [...app.slice(app.indexOf("    inv: { planes: [{")).slice(0, 9000).matchAll(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+|Math\.PI), (.*?)name: "([^"]+)", what: "([^"]+)" \}/g)].map(q => ({ x: +q[1], z: +q[2], h: q[3] === "Math.PI" ? Math.PI : +q[3], kind: q[4], moto: q[4].match(/moto: "(\w)"/)?.[1], name: q[5], what: q[6] }));
test("each stands somewhere of its own in Inverloch, by a name Go to finds with 'motorbike'", () => { const B = RIDES.filter(q => q.moto); assert.deepEqual([...new Set(B.map(q => q.moto))].sort(), [...ALL].sort()); assert.equal(new Set(B.map(q => q.name)).size, B.length); for (const q of B) { assert.match(q.name, /^(Motorbike|Jet ski): the /); assert.ok(q.what.length > 30); for (const o of RIDES) if (o !== q && !/spare/.test(o.kind)) assert.ok(Math.hypot(o.x - q.x, o.z - q.z) > 3.5, `${q.name} and ${o.name}`); } });

// (Moorooka's three, 27 December 2026)
const between = (from, to) => { const i = app.indexOf(from); return app.slice(i, app.indexOf(to, i)); }, MOO = [...between("    moo: { planes: [...MOO_PLANES", "    // (where the other golden helicopter stands").matchAll(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), moto: "(\w)", name: "([^"]+)", what: "([^"]+)" \}/g)].map(q => ({ x: +q[1], z: +q[2], moto: q[4], name: q[5], what: q[6] }));
test("and in Moorooka, off the road, with one of each", () => { assert.deepEqual(MOO.map(q => q.moto).sort(), [...ALL].sort()); const T = JSON.parse(read("town3d/moorooka/town.json"));
  for (const q of MOO) { assert.match(q.name, /^Motorbike: the /); assert.ok(q.what.length > 30); let near = [1e9]; for (const [, , name, w, , P] of T.roads) for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2] / 10, az = P[i - 1] / 10, bx = P[i] / 10 - ax, bz = P[i + 1] / 10 - az, k = Math.max(0, Math.min(1, ((q.x - ax) * bx + (q.z - az) * bz) / (bx * bx + bz * bz || 1))), d = Math.hypot(ax + bx * k - q.x, az + bz * k - q.z) - w / 20; if (d < near[0]) near = [d, T.names[name]]; }
    assert.ok(near[0] > 2, `${q.name} is ${near[0].toFixed(1)} m from the edge of ${near[1]}`); } });

test("walls, traffic and other players all know how small one is", () => { const [w, l] = townTrafficBodies.moto; assert.ok(w < townTrafficBodies.car[0] / 2 && l < townTrafficBodies.car[1]); for (const f of ["app.html", "beta/app.html", "src/explore/collision.mjs"]) { const t = read(f); assert.ok(t.includes(`actor.moto ? ${String(w * 2).replace(/^0/, "")} :`) && t.includes(`actor.moto ? ${l * 2} :`), f); }
  assert.match(app, /RIDEK = new Set\(\[[^\]]*"moto"/); assert.match(app, /const SEAT = \{[^}]*moto: "on a motorbike"/); assert.match(app, /me\.k\?\.startsWith\("moto~"\) \? "moto"/); assert.match(app, /SHAPES\.moto = \(c, lc\) =>/); });

test("it listens to nothing, fetches nothing and keeps nothing: the sticks are none of its business", () => { assert.doesNotMatch(src, /addEventListener|fetch\(|import\(|document\.|window\.|localStorage|setInterval|setTimeout/); assert.doesNotMatch(src, /^(?:export )?(?:const|let|var) [^\n(]*= new (?:Map|WeakMap|Set)/m, "no store of made shapes"); const line = app.match(/const biking = .*/)[0]; assert.match(line, /motorbikes\.mjs\?v=\d+/); assert.match(line, /\.catch\(/); });
test("one that's put away (`off: true` in TOWN_RIDES) isn't in the town or on the sign, and is back in both with that taken out", async () => {
  // (the sports bike: Ash, 30 December 2026, "Remove the sports bike, i might bring it back later". This passes with it away or back)
  const M = await import("../town3d/inverloch-prime-menu.mjs"), line = app.match(/^  for \(const t of Object\.values\(TOWN_RIDES\)\) t\.cars = t\.cars\.filter\(.*$/m)[0], red = "Motorbike: the red sports bike", F = M.FUN.find(f => f.id === "sports-bike");
  const left = off => { const R = { inv: { cars: [{ name: red, moto: "s", ...(off ? { off: true } : {}) }, { name: "Motorbike: the blue cruiser", moto: "c" }] } }; new Function("TOWN_RIDES", line)(R); return R.inv.cars; }, sign = L => F.when({ car: { ridesNow: () => new Map(L.map(q => [q, { x: 0, z: 0, h: 0 }])) } });
  assert.deepEqual(left(true).map(q => q.moto), ["c"]); assert.equal(sign(left(true)), false); assert.deepEqual(left(false).map(q => q.moto), ["s", "c"]); assert.equal(sign(left(false)), true); assert.equal(F.when({}), false);
  // before anything reads the lists, and after the ones with `more` have theirs added
  assert.ok(app.indexOf(line) > app.indexOf("if (t.more) { t.planes = [")); assert.ok(app.includes(`moto: "s", off: true, name: "${red}"`) || app.includes(`moto: "s", name: "${red}"`)); });
