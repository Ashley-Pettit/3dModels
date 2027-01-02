// Use mouse, in a car on a computer: it heads for the spot you point at, as fast as that's far, straight behind the car is the brake (or reverse, from a standstill), right is the Handbrake, scroll is Boost and the brake, and Autodrive is On, On click or Off (Ash, 1 January 2027: "In everything not just escape artist", "Only affect 'Use mouse' controls not
// wasd and not mobile"): node --test tools/test-explore-mouse-drive.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a); assert.ok(i > 0, a); const j = app.indexOf(b, i); assert.ok(j > i, b); return app.slice(i, j); }, line = a => cut(a, "\n");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), near = (a, b, by, what = "") => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not ${b}`);

// ---- the steering's sums
const bodies = new Function(line("  const townTrafficBodies = ") + " return townTrafficBodies;")(), { aim, pace, pedal, gap, back, on, rev, behind } = new Function("bsClamp", "townTrafficBodies", cut("  function townMouseSpot(R, car, ground, far) {", "  function townRayAt(") + " return { aim: townMouseAim, pace: townMousePace, pedal: townMousePedal, gap: townMouseGap, back: townMouseBack, on: townMouseOn, rev: townMouseRev, behind: townMouseBehind };")(clamp, bodies);
// the view 7 m behind a car pointing down +z (its right is -x) and 3 m up, looking at a spot f ahead of it and s to its right
const look = (f, s, v = 8, ground = () => 0) => { const x = -s, z = f, y = 3 + ground(0, -7), gy = ground(x, z); return aim({ x: 0, y, z: -7, dx: x, dy: gy - y, dz: z + 7 }, { x: 0, z: 0, h: 0, v }, ground); };
// where a car that holds that bend is after going d metres: how near it comes to the spot
const miss = (k, f, s) => { let x = 0, z = 0, h = 0, best = 1e9; for (let i = 0; i < 6000; i++) { h += k * .01; x += Math.sin(h) * .01; z += Math.cos(h) * .01; best = Math.min(best, Math.hypot(z - f, x - s)); } return best; };

test("the bend it takes goes through the spot you point at: left, right, near and far, and behind you to back up to", () => {
  for (const [f, s] of [[15, 3], [15, -3], [13, 8], [9, 5], [8, -10]]) { const q = look(f, s, 5); assert.equal(Math.sign(q.a), Math.sign(s), "right is more than 0"); near(q.a, Math.atan2(s, f), .03, `the way to ${f}, ${s}`); assert.ok(miss(q.k, f, s) < .25, `${f} ahead and ${s} across: it misses by ${miss(q.k, f, s).toFixed(2)} m`); }
  assert.ok(Math.abs(look(40, 3, 15).k) < Math.abs(look(20, 3, 15).k) / 2.5, "far ahead is a small correction, close a tight turn"); const back = look(-5, 2, -2); assert.ok(back.k > 0 && back.a > Math.PI / 2, "backing up, the tail goes the way you point"); });
test("a hand that isn't quite still doesn't wag the nose, and dead ahead is straight on", () => { assert.equal(look(20, 0).k + 0, 0); near(look(14, .1).k, .2 * 2 * .1 / 196, 1e-5, "a tenth of a metre out: a fifth of the turn"); near(look(14, 1).k, 2 / 197, 1e-4, "a metre out: all of it"); });
test("at speed nothing nearer than it can steer for, and up at the sky it's straight for it", () => {
  const v = 100 / 3.6, near7 = look(7, .8, v); near(near7.k, 2 * Math.sin(near7.a) / (v * (.4 + .04 * v)), .0005, "the spot 7 m ahead, at 100 km/h, is taken as one 42 m ahead");
  const sky = aim({ x: 0, y: 3, z: -7, dx: -.5, dy: .3, dz: 1 }, { x: 0, z: 0, h: 0, v }, () => 0); assert.ok(sky.a > 0 && Number.isFinite(sky.k) && sky.k > 0 && sky.k < .03); assert.deepEqual(aim({ x: 0, y: 5, z: 0, dx: 0, dy: -1, dz: 0 }, { x: 0, z: 0, h: 0, v: 0 }, () => 0), { a: 0, k: 0, gap: .6 * 2.22, rear: -.6 * 2.22, behind: false, side: 0 }, "straight down on the car"); });
test("it finds the spot on a hill, up or down", () => { for (const g of [.12, -.12]) { const q = look(13, 4, 5, (x, z) => z * g); assert.ok(miss(q.k, 13, 4) < .3, `a hill of ${g}`); } });
test("every car's own way of turning is allowed for: as much of the wheel as that bend takes, and the turn that comes of it is that bend", () => {
  const src = line("        const axle = car.bus ? 6.4"), str = line("        if (ptr) str = slide"); assert.ok(line("          let h = car.h - (slide").includes("(car.v / axle) * Math.tan(car.steer) * bend"));
  for (const o of [{}, { bus: true }, { hotrod: true }, { striped: true }]) { const k = .03, lock = .5, got = new Function("car", "k", "lock", "bsClamp", `const gc = false, slide = false, v = 8, C = {}, MB = { turn: 1 }, R = { carTurn: 110 }, ptr = { a: .2, k }; let str = 0; ${src}\n${str}\nreturn Math.tan(str * lock) / axle * bend;`)(o, k, lock, clamp); near(got, k, 1e-9, JSON.stringify(o)); } });

// ---- how fast: by how far off the spot is, and what the bend takes. An ordinary car's wheel, as steer has it, and the same view as above
const wheelOf = k => ({ L: Math.atan(k * 2.6 / 2), u: 8, fade: 1.2 }), paceAt = (f, s, ground = () => 0) => { const x = -s, z = f, y = 3 + ground(0, -7); return pace({ x: 0, y, z: -7, dx: x, dy: ground(x, z) - y, dz: z + 7 }, { x: 0, z: 0, h: 0, v: 8 }, ground, wheelOf) * 3.6; };
test("point close to go slow, far to go fast: about 50 km/h for 7 m, and flat out from 20 m. It only ever rises from the car's tail to there", () => { near(paceAt(7, 0), 51, 2); near(paceAt(11, 0), 73, 2); near(paceAt(15, 0), 94, 2); near(paceAt(3, 0), 29, 2); assert.ok(paceAt(0, 0) < 15, "on the car itself: a crawl"); assert.ok(paceAt(20.5, 0) > 900); assert.ok(paceAt(19, 0) < 120); assert.ok(paceAt(45, 1) > 200); let was = 0; for (let f = -1.3; f < 20; f += .5) { const q = paceAt(f, 0); assert.ok(q > was, `${f} m`); was = q; }
  assert.ok(pace({ x: 0, y: 3, z: -7, dx: 0, dy: .2, dz: 1 }, { x: 0, z: 0, h: 0, v: 8 }, () => 0, wheelOf) > 900, "up at the sky"); near(paceAt(14, 0, (x, z) => z * .1), 89, 4, "up a hill"); });
test("straight behind the car is the brake, as wide as the car. To one side of that it's a tight turn, and there isn't much between the two", () => {
  for (const [f, s] of [[-1.5, 0], [-2.5, .9], [-4, -.9], [-5, 0]]) assert.equal(paceAt(f, s), 0, `${f}, ${s}`); for (const s of [2.5, -2.5, 4]) assert.ok(paceAt(-3, s) >= 15, `${s} across: still going round`); let was = -1; for (let s = .9; s < 2.6; s += .1) { const q = paceAt(-3, s); assert.ok(q >= was); was = q; }
  const wide = (f, s, size) => gap(f, s, size); assert.equal(wide(-3.4, 1.2, bodies.bus), 0, "a bus is longer and wider"); assert.ok(wide(-2, 0, bodies.bus) > 1, "and that's still the bus"); assert.equal(wide(-.8, .4, bodies.moto), 0); assert.ok(wide(-.8, .9, bodies.moto) > .5); });
// (an ordinary car's own push and brake, as steer has them)
const drive = (v, to, secs) => { let m = 0; for (let i = 0; i < secs * 60; i++) { const [go, still] = pedal(v, to); if (still) v -= Math.sign(v) * Math.min(Math.abs(v), .1); v += go > .05 ? (v < -.2 ? 10 : 5 * (1 - v / 33)) * go / 60 : go < -.05 ? 11 * go / 60 : -Math.sign(v) * Math.min(Math.abs(v), (.6 + Math.abs(v) * .08) / 60); m += v / 60; } return [v, m]; };
test("braking there is as hard as the right button, to a stop", () => { assert.deepEqual(pedal(20, 0), [-1, false]); assert.deepEqual(pedal(.5, 0), [0, true]); for (const kmh of [30, 60, 110]) { const v = kmh / 3.6, [end, m] = drive(v, 0, 6); assert.equal(end, 0); assert.ok(m < v * v / 22 + 1 && m > 0, `${kmh} km/h: ${m.toFixed(1)} m`); } assert.equal(drive(-4, 0, 3)[0], 0, "rolling back: it stops as well"); });
test("held still like that, or creeping, isn't being stuck: Unstick would have come up after 3 seconds, and in a race it puts you back on the road by itself. Up against a wall with the mouse further ahead still is", () => { const src = line("        sit(dt, signal); unTick("), run = (paced, to) => { let got; new Function("sit", "unTick", "paced", "car", "const dt = 0, signal = 0, now = 0, thr = 1, bump = 0, brake = false; " + src)(() => {}, (t, thr) => { got = thr; }, paced, { pace: to }); return got; }; assert.equal(run(true, 0), 0); assert.equal(run(true, 1), 0); assert.equal(run(true, 9), 1); assert.equal(run(true, -4), -1, "backing into something can be"); assert.equal(run(false, null), 1, "the keys, a phone"); });
test("it's braked straight: the mouse a bit to one side of the middle doesn't turn the wheels, and off the strip it's all of the turn", () => { const src = line("        if (ptr && !slide) str = "), run = (f, s) => new Function("ptr", "str", "townMouseBack", `const slide = false, v = 20, go = 1, car = {}; ${src}\nreturn str;`)({ gap: gap(f, s, bodies.car) }, 1, back); for (const s of [0, .5, -.9]) assert.equal(run(-3, s), 0); assert.equal(run(-3, 2), 1); assert.equal(run(6, 0), 1); });
test("how hard it pulls away goes by the spot as well: gently for one that's close, all of it from about 45 km/h's worth", () => { const near4 = pedal(0, 3)[0], mid = pedal(0, 7)[0]; assert.ok(near4 > .5 && near4 < .65); assert.ok(mid > near4 && mid < 1); assert.equal(pedal(0, 12.5)[0], 1); assert.equal(pedal(0, Infinity)[0], 1); });
test("a quick click straight behind is the brake too: it stops Autodrive, or takes a little off, and never sets off for there. Further back than 6 m it's a place to drive to", () => {
  const src = cut("      if (!tap) { const R = townRayAt(", "      const hit = townClickAt(m, F, sx, sy, 700, true); if (!hit || !inside"), run = (at, auto, tap = false, v = 9) => { const log = [], F = {}, C = { autoOn: () => auto, autoStop: () => log.push("stop") }, got = new Function("tap", "C", "townRayAt", "townMouseSpot", "townMouseGap", "mouseSize", "wheelSet", "F", "car", "townMouseBehind", `const m = 0, sx = 0, sy = 0, ground = 0; ${src} return false;`)(tap, C, () => 1, () => at, gap, () => bodies.car, (up, down) => log.push(down > 0 && !up ? "brake" : "?"), F, { v }, behind); if (F.tap) log.push(F.tap[0]); return [got, ...log]; };
  assert.deepEqual(run([-3, .3], true), [true, "stop"]); assert.deepEqual(run([-3, .3], false), [true, "brake"]); assert.deepEqual(run([-3, 2], true), [true, "stop"], "a little to one side, in a turn"); assert.deepEqual(run([-3, 3], true), [false]); assert.deepEqual(run([-.5, .3], true), [false]); assert.deepEqual(run([9, 0], true), [false]); assert.deepEqual(run([-15, 0], true), [false]); assert.deepEqual(run([-3, 0], true, true), [false], "WASD's");
  for (const at of [[-3, .3], [-3, -2], [-2, 1.2]]) assert.deepEqual(run(at, false, false, 0), [true, -1], `standing still, ${at}: a nudge back`); assert.deepEqual(run([-3, .3], true, false, 0), [true, "stop"], "waiting at a corner by itself"); assert.deepEqual(run([-15, 0], false, false, 0), [false]); assert.deepEqual(run([9, 0], false, false, 0), [false]); });

// ---- backing up from a standstill (Ash, 2 January 2027: "if im stationary, clicking behind the car should reverse")
const hold = (steps, v = 0) => { const src = cut("        if (!(F.mdOn && F.stick.y > 0.05)) { if (v > -0.1) car.rev = false; }", "        // Use mouse, the left button held: as fast as") + "; let go = 1, tap = 0; const paced = !!ptr && F.mdOn;\n" + cut("        if (paced && car.pace != null) { const [p, still]", "        // the handbrake is not much of a brake"), pacing = line("        if (ptr && paced) { let to = car.rev") + "\n" + line("          to = Math.min(to, vmax + 3);");
  const step = new Function("car", "F", "ptr", "v", "townMousePedal", "townMouseRev", "townMousePace", `const dt = 1 / 60, brake = false, vmax = 33, C = {}, T = {}, ground = 0, mouseSize = () => 0, townMouseOn = () => false; let load = 0; ${src}\n${pacing.replaceAll("\n", "\n")}\nreturn [v, go];`), car = {}, seen = []; let x = 0;
  for (const [down, f, secs, s = 0] of steps) { const F = { mdOn: down, stick: { y: down ? 1 : 0 } }, rear = -f - .6 * 2.22, ptr = { a: f < 0 ? Math.PI : 0, gap: gap(f, s, bodies.car), rear, behind: behind(rear, s, bodies.car), R: 0 }; for (let i = 0; i < secs * 60; i++) { let [w, go] = step(car, F, ptr, v, pedal, rev, () => ptr.gap ? Math.min(f < 0 ? 4.5 : 99, 120 / 3.6 * (ptr.gap / 21.3) ** .9) : 0); if (!down) go = 0; w += go > .05 ? (w < -.2 ? 10 : 5 * (1 - w / 33)) * go / 60 : go < -.05 ? (w > .2 ? -11 : -3 * (1 + Math.min(0, w) / 6.05)) * -go / 60 : -Math.sign(w) * Math.min(Math.abs(w), (.6 + Math.abs(w) * .08) / 60); v = w; x += v / 60; } seen.push(+(v * 3.6).toFixed(1)); } return [seen, x]; };
test("pressed behind it while it's standing still, it backs up: slowly for a spot by its tail, faster for one further back, and it stops as you let go", () => { const [[a]] = hold([[true, -2, 3]]), [[b, c]] = hold([[true, -4.5, 3], [false, -4.5, 9]]); assert.ok(a < -4 && a > -9, `by its tail: ${a} km/h`); assert.ok(b < -14 && b > -22, `3 m back: ${b}`); assert.equal(c, 0); near(rev(0), -1, 1e-9); near(rev(9), -6, 1e-9); });
test("braked to a stop there, it goes straight on into reverse in the same hold, from any speed", () => { for (const kmh of [3, 5, 9, 20, 54, 100]) { const stop = kmh / 3.6 / 11, [seen] = hold([[true, -3, stop + .7], [true, -3, 1.5]], kmh / 3.6); assert.ok(seen[0] < -2, `${kmh} km/h: ${seen}`); assert.ok(seen[1] < -6, `${kmh} km/h: ${seen}`); } });
test("a little to one side of straight behind it as well, where it used to creep forwards first. Let go in the middle of it and it only rolls", () => { const [seen] = hold([[true, -3.5, 2.6, 1.5]], 10); assert.ok(seen[0] < -3, `${seen}`); const [[a, b]] = hold([[true, -3, .4], [false, -3, 9]], 8); assert.ok(a > 3); assert.equal(b, 0); });
test("well to one side and on the move it's still the tight turn, never reverse", () => { const [seen] = hold([[true, -3, 4, 4.5]], 10); assert.ok(seen[0] > 14 && seen[0] < 18, `${seen}`); });
test("backing up, pointing ahead goes forwards, and behind again brakes and backs up", () => { const [seen] = hold([[true, -4, 2], [true, 9, 3], [true, -4, .5], [true, -4, 3]]); assert.ok(seen[0] < -9); assert.ok(seen[1] > 25); assert.ok(seen[2] > 0 && seen[2] < seen[1]); assert.ok(seen[3] < -9, `${seen}`); });
test("behind it is as wide as the car and a bit, and wider further back. Beside it isn't, so there's still a tight turn from a standstill", () => { const at = (f, s) => behind(-f - .6 * 2.22, s, bodies.car); for (const [f, s] of [[-1.5, 0], [-2, 1.5], [-4, 3], [-4, -3.5]]) assert.ok(at(f, s), `${f}, ${s}`); for (const [f, s] of [[-1, 0], [0, 3], [-2, 3], [-3, -4.5], [5, 0]]) assert.ok(!at(f, s), `${f}, ${s}`); });
test("backed up by the mouse its tail goes for the spot, and a quick tap there with Autodrive off is a nudge back", () => { const src = line("        if (ptr && !slide) str = "), run = (rear, rv) => new Function("ptr", "str", "car", "townMouseBack", `const slide = false, v = -3, go = -1; ${src}\nreturn str;`)({ a: 1.9, gap: 3, rear }, .6, { rev: rv }, back); assert.equal(run(1, true), .6, "off to one side: the tail still goes that way"); assert.equal(Math.sign(run(1, false)), -1, "bounced off something: the nose comes round"); assert.match(app, /else if \(tap > 0 && ptr && !F\.mdOn && v < 2\.5 && ptr\.behind\) \{ go = -1; F\.tap = \[-1, performance\.now\(\) \+ 300\]; \}/); assert.match(app, /else if \(ptr && \(tap > 0 && !F\.mdOn && !ptr\.gap \|\| brake && F\.mdOn && \(!ptr\.gap \|\| car\.rev\)\)\) go = 0;/); });
test("it eases off for a tight bend, to a speed the car can take it at", () => { for (const [f, s] of [[25, 20], [20, 10], [10, 10], [8, -6], [4, 7]]) { const v = paceAt(f, s) / 3.6, lock = .55 / (1 + (v / 8) ** 2 * 1.2), most = Math.tan(lock) * 2 / 2.6, k = 2 * Math.abs(s) / (f * f + s * s); assert.ok(v <= 4.51 || most > k, `${f} ahead and ${s} across at ${Math.round(v * 3.6)} km/h: it can turn ${most.toFixed(3)}, and needs ${k.toFixed(3)}`); } assert.ok(paceAt(25, 20) < 85 && paceAt(25, 20) > 50); assert.ok(paceAt(25, 2) > 100, "a small correction isn't a bend"); });
test("only the left button held with the mouse: Boost, the handbrake, the keys and a passenger's push are flat out, and so is pointing at somebody ahead in Escape Artist or a race", () => {
  const s = line("        const paced = "); for (const w of ["!!ptr", "F.mdOn", "!boosting", "!teamOn", "!brake", '!has("KeyW", "ArrowUp")']) assert.ok(s.includes(w), w); assert.match(app, /Math\.abs\(ptr\.a\) < 1\.3 && \(C\.tagOn \|\| T\.race\?\.active\?\.\(\)\) && townMouseOn\(ptr\.R, T\.peers\?\.list\?\.\(\) \|\| \[\]\)\) to = Infinity;/);
  const R = { x: 0, y: 3, z: -7, dx: 0, dy: -.1961, dz: .9806 }; assert.ok(on(R, [{ x: .5, y: 0, z: 6 }])); assert.ok(!on(R, [{ x: 5, y: 0, z: 6 }]), "beside it"); assert.ok(!on(R, [{ x: 0, y: 0, z: -20 }]), "behind you"); assert.ok(!on(R, [{ x: .5, y: 0, z: 6, high: true }]), "up in Sky view"); assert.ok(!on(R, [])); });
test("the pedal it comes to: all of it well under the speed, none at it, and the brake over it, and it settles there", () => { assert.equal(pedal(0, 13)[0], 1); near(pedal(12, 12)[0], 0, 1e-9); assert.ok(pedal(20, 12)[0] < -.7); near(pedal(12.5, 12)[0], 0, 1e-9, "a little over: it only rolls"); near(drive(25, 10, 4)[0], 10, .6); near(drive(0, 3, 4)[0], 3, .5); });

// ---- backing up
test("backing up, the nose comes round to the spot you point at, and a spot behind you is still backed up to", () => {
  for (const a of [.3, -.3, 1, -1, 1.6]) assert.equal(Math.sign(back(a, 0)), -Math.sign(a)); assert.equal(back(0, 0) + 0, 0); assert.ok(Math.abs(back(.05, 0)) < .04, "a hand that isn't quite still"); assert.equal(back(.9, 0), -1); assert.equal(back(2.9, .4), .4, "right behind: as it was"); assert.equal(back(-2.9, -.4), -.4);
  const turn = 4 / 2.6 * 2; let h = 0, steer = 0; const to = 1.2; /* a spot far off, 69 degrees to the right: the heading falls as it turns right (h -= v / axle * tan(steer) * bend), and it's going backwards */ for (let i = 0; i < 240; i++) { steer += (back(to + h, 0) * .44 - steer) * 7 / 60; h -= -turn * Math.tan(steer) / 60; } near(h, -to, .08, "facing it 4 s later");
  assert.match(app, /v < 0\.5 \? str : v < -0\.1 \|\| v < 0\.5 && go < -0\.05 \? townMouseBack\(ptr\.a, str\) : /); });

// ---- who it's for
test("only Use mouse on a computer, never while it's driving itself, on the keys, held still or on the tour", () => {
  const gate = cut("        let ptr = null; F.aimX = 0; if (", "{ ptr = townMouseAim("); for (const w of ["F.simple", "!auto", "!F.byKeys", "!(F.numbTil > performance.now())", "!(T.tour?.on && !T.tour.paused)", "F.pointAt()"]) assert.ok(gate.includes(w), w);
  assert.match(app, /F\.pointAt = \(\) => \{[^\n]*F\.mouseRide\(\) !== "car"/); assert.match(line("    F.mouseRide = () =>"), /F\.simple|bsgmap/); assert.match(line("  const bsUseMouse = () =>"), /contains\("bsgmap"\) && matchMedia\("\(hover: hover\) and \(pointer: fine\)"\)\.matches/);
  assert.match(app, /if \(rides === "car"\) \{ T\.car\.wheel\?\.\(/); assert.match(line("      const follow = F.simple"), /veh === "car" \|\| veh === "plane"/); });
test("left is the pedal and right is the Handbrake, and nothing else, and either can be added to the other", () => { const log = [], F = { stick: { x: 0, y: 0 } }, btn = { classList: { toggle: (c, on) => log.push(on) } }, { mdSteer: go, mdHand } = new Function("F", "flies", "flySteer", "mdAim", "$", line("    const mdHand = on =>") + "\n" + line("    const mdSteer = (D, held") + "\nreturn { mdSteer, mdHand };")(F, () => false, 0, () => { F.stick.x = 1; }, () => btn), now = () => [F.stick.x, F.stick.y, !!F.hand];
  go({ car: "car", b: 0 }); assert.deepEqual(now(), [0, 1, false]); go({ car: "car", b: 0 }, 3); assert.deepEqual(now(), [0, 1, true]); go({ car: "car", b: 0 }, 2); assert.deepEqual(now(), [0, 0, true]); go({ car: "car", b: 0 }, 1); assert.deepEqual(now(), [0, 1, false]); go({ car: "car", b: 2 }); assert.deepEqual(now(), [0, 0, true]); mdHand(false); assert.equal(F.hand, false); assert.deepEqual(log, [true, false, true, false]); go({ car: "possum", b: 0, sx: 900 }); assert.deepEqual(now(), [1, 1, false]); go({ car: "animal", b: 2, sx: 900 }); assert.equal(F.stick.y, -1);
  assert.match(app, /if \(D\?\.car\) \{ clearTimeout\(F\.mdT\); mdHand\(false\);/, "let go of"); assert.match(app, /else if \(sesBoat && F\.hand\) \{ thr = 0;/, "the SES boat has no handbrake: it's the brake there"); });
// the view's own pointermove, for the mouse, run as it is: each move is [x, buttons]
const moves = (drag, list, ride = "car") => { const log = [], F = { drag, simple: true, mouseCar: () => ride === "car", stick: { x: 0, y: 0 } }, body = cut("        if (e.pointerType === \"mouse\") { const D = F.drag; F.mx", "        const t = F.touches.get(e.pointerId); if (!t) return; if (!t.look");
  const f = new Function("e", "F", "look", "mdGo", "mdSteer", "mwGo", "mwSteer", "mdHand", "flies", "flyStop", "canvas", "document", "clearTimeout", body); for (const [x, buttons] of list) f({ pointerType: "mouse", clientX: x, clientY: 0, buttons }, F, dx => log.push(`look ${dx}`), D => { D.on = true; log.push("go"); }, (D, held) => log.push(held ?? "steer"), 0, 0, () => {}, k => k !== "car" && k !== "possum", () => {}, { style: {} }, {}, () => log.push("no wait")); return [log, F.drag]; };
const press = (b, car, on) => ({ b, car, on, t: 0, x: 100, y: 0, sx: 100, sy: 0 });
test("in a car both buttons held never look round, however soon the second one comes and whichever it is: they're the two pedals", () => {
  for (const b of [0, 2]) { const first = b === 0 ? 1 : 2, [log] = moves(press(b, "car", true), [[100, 3], [180, 3], [260, 3], [260, first], [300, first]]); assert.deepEqual(log.filter(q => q !== "no wait"), [3, 3, 3, first, first]); }
  const [log, D] = moves(press(0, "car", false), [[100, 3], [200, 3]]); assert.deepEqual(log, ["no wait", "go", 3, "no wait", 3], "Autodrive's on On click, and left was waiting to see if it's a click"); assert.ok(D.on);
  const [drag, E] = moves({ ...press(0, undefined, false) }, [[140, 1], [180, 1], [180, 3], [260, 3], [260, 2]]); assert.deepEqual(drag.filter(q => q !== "no wait"), ["look 40", "go", 3, 3, 2], "a drag that looks round, as the car drives itself: the Handbrake takes it back"); assert.equal(E.far, false, "so the view goes back behind");
  assert.ok(!/both/i.test(cut("    const KEYS_MOUSE = () =>", "\n")), "nor does the list of controls say so"); });
test("flying and the animals keep both buttons for looking round", () => { for (const k of ["plane", "heli", "drone", "possum"]) { const [log] = moves(press(0, k, true), [[100, 3], [180, 3]], k); assert.ok(log.includes("look 80") && !log.includes(3), k); } assert.match(app, /\[\["Hold both"\], "Drag to look around"\]/); });
test("a quick tap is the same small nudge however quick, and is there for one frame at least", () => { const s = line("      let tap = 0; if (F.tap)"), run = (F, t, veh = "car") => new Function("F", "veh", "performance", s + " return tap;")(F, veh, { now: () => t }); const F = { tap: [1, 130] }; assert.equal(run(F, 20), 1); assert.equal(run(F, 100), 1); assert.equal(run(F, 140), 1, "a slow frame still gets it"); assert.equal(run(F, 150), 0); assert.equal(run({ tap: [-1, 130] }, 20), -1); assert.equal(run({ tap: [1, 130] }, 20, "plane"), 0); });
test("Go to's car that takes you there is Drive Me with Use mouse and on a phone, and Autodrive still with WASD on a computer", () => { const f = (gmap, mouse) => new Function("document", "matchMedia", line("  const bsDriveMe = () =>") + "\nreturn bsDriveMe();")({ body: { classList: { contains: () => gmap } } }, () => ({ matches: mouse })); assert.equal(f(true, true), "Drive Me"); assert.equal(f(true, false), "Drive Me", "a phone"); assert.equal(f(false, false), "Drive Me", "a phone, whatever's kept on it"); assert.equal(f(false, true), "Autodrive", "WASD");
  const go = cut("    boxEl.innerHTML = `<form>", "    G.dispose = "); assert.deepEqual([...go.replace(/^ *\/\/.*|\/\/ \(.*|\/\*.*?\*\//gm, "").matchAll(/["`>](Autodrive\b[^"`<]*)/g)].map(q => q[1]), ["Autodrive: hold on! Any driving key takes the wheel back."], "the only one written out is WASD's"); });

// ---- Autodrive: On, On click, Off
const ride = ({ mouse = true, kept = {}, road = true } = {}) => vm.runInNewContext(`const C = {}, T = { roadsAll: [1] }, F = { keys: new Set(), stick: { x: 0, y: 0 }, goes: 0 }, names = new Set(), log = [], timers = [], document = { body: { classList: { contains: c => names.has(c) } } }, gmDesk = () => mouse, autoPin = () => {}, ezShow = () => {}, toast = s => log.push(s);
  const cls = () => { const s = new Set(); return { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) }; }, localStorage = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); }, removeItem: k => { delete kept[k]; } }, setTimeout = (f, ms) => timers.push([f, ms]), clearTimeout = () => {}, clock = { t: 1e12 }, Date = { now: () => clock.t };
  const ezNote = { classList: cls() }, ezGo = { classList: cls(), offsetWidth: 1, getClientRects: () => [1], closest: () => ({ append() {} }) }; let veh = "car", car = { v: 0 }, held = null, auto = null;
  const cruise = turn => { if (!road) return false; auto = { cruise: true, turn, done: false }; return true; };
  ${cut("    const ezNone = () =>", "    ezGo.onclick = e =>")} ({ C, F, T, names, log, kept, timers, clock, note: () => ezNote.classList.contains("show"), flash: () => ezGo.classList.contains("flash"), ezFlash, ezHush, ezSet, get auto() { return auto; }, set auto(a) { auto = a; } })`, { mouse, kept, road, performance });
test("it opens on Off, and G goes On, On click, Off and round again", () => { const W = ride(), seen = [W.C.ezMode()]; for (let i = 0; i < 4; i++) { W.C.autoGo(); seen.push(W.C.ezMode()); } assert.deepEqual(seen, ["off", "on", "click", "off", "on"]); });
test("the first G drives and the next stops it", () => { const W = ride(); W.C.autoGo(); assert.ok(W.auto.cruise && !W.auto.done); W.C.autoGo(); assert.ok(W.auto.done); });
test("On click is kept in the browser, and On isn't. Off kept from the day it opened on On click is still Off", () => { const W = ride(); W.C.autoGo(); assert.deepEqual(W.kept, {}); W.C.autoGo(); assert.equal(W.kept["an3d-autodrive"], "click"); assert.equal(ride({ kept: { ...W.kept } }).C.ezMode(), "click"); W.C.autoGo(); assert.deepEqual(W.kept, {}); W.C.autoGo(); W.auto = null; assert.equal(W.C.ezMode(), "off", "the wheel taken back from On: it's what it was before"); assert.equal(ride({ kept: { "an3d-autodrive": "off" } }).C.ezMode(), "off"); });
test("no street to follow: G still gets to On click", () => { const W = ride({ road: false }); W.C.autoGo(); assert.equal(W.C.ezMode(), "click"); assert.equal(W.log.length, 1); W.C.autoGo(); assert.equal(W.C.ezMode(), "off"); W.ezSet("on"); assert.equal(W.C.ezMode(), "off", "On pressed with the mouse: it says so, and changes nothing"); });
test("G stops Drive Me, and leaves Autodrive as it was", () => { const W = ride(); W.auto = { done: false, hoon: true }; W.C.autoGo(); assert.ok(W.auto.done); assert.equal(W.C.ezMode(), "off"); });
test("with WASD, G is Drive for me and Stop, as it was", () => { const W = ride({ mouse: false }); W.C.autoGo(); assert.ok(W.auto.cruise); W.C.autoGo(); assert.ok(W.auto.done); W.auto = null; W.C.autoGo(); assert.ok(W.auto.cruise); assert.deepEqual(W.kept, {}); });
test("in Escape Artist it's Off, G and the buttons do nothing, and it's yours again after", () => { const W = ride({ kept: { "an3d-autodrive": "click" } }), was = { ...W.kept }; W.C.tagOn = true; assert.equal(W.C.ezMode(), "off"); W.C.autoGo(); W.ezSet("on"); assert.equal(W.auto, null); assert.deepEqual(W.kept, was); W.C.tagOn = false; W.names.add("bstag"); assert.equal(W.C.ezMode(), "off", "the winners are still up"); assert.equal(W.C.ezOff(), false, "but the list of controls is drawn for after"); W.names.delete("bstag"); assert.equal(W.C.ezMode(), "click"); });
test("Off, a click never sets it off and the pedals answer at once", () => { assert.match(line("    C.clickDrive = "), /\(!tap && ezMode\(\) === "off"\)\) return false;/); assert.match(app, /if \(k === "car"\) \{ if \(e\.button === 2 \|\| BS\.town\.car\.ezMode\?\.\(\) === "off"\) mdGo\(D\); else F\.mdT = setTimeout\(/); });
test("every click that sets it off flashes the three. The note's only once you've held the left button to drive three times", () => { const W = ride(); W.ezFlash(); assert.ok(W.flash() && !W.note()); W.F.goes = 2; W.ezFlash(); assert.ok(!W.note()); W.F.goes = 3; W.ezFlash(); assert.ok(W.flash() && W.note()); assert.match(line("      if (!C.driveTo(hit.x, hit.z)) return false;"), /if \(!tap\) ezFlash\(\); return true;/); });
test("left alone the note goes by itself, and isn't back for an hour", () => { const W = ride(); W.F.goes = 3; W.ezFlash(); const [f, ms] = W.timers.at(-1); assert.ok(ms >= 8000 && ms <= 20000); W.clock.t += ms; f(); assert.ok(!W.note()); W.clock.t += 3540000; W.ezFlash(); assert.ok(W.flash() && !W.note(), "59 minutes: only the flash"); W.clock.t += 120000; W.ezFlash(); assert.ok(W.note()); });
test("its cross puts it away for good, in this browser", () => { const W = ride(); W.F.goes = 3; W.ezFlash(); W.ezHush(true); assert.ok(!W.note()); const V = ride({ kept: W.kept }); V.F.goes = 9; V.clock.t += 1e11; V.ezFlash(); assert.ok(V.flash() && !V.note()); assert.match(app, /x\.onclick = e => \{ e\.stopPropagation\(\); ezHush\(true\); \};/); });

// ---- the wheel
const wheelCode = cut("    let whAt = 0,", "    // the possum plants things");
const wheel = (place = "inv") => {
  const W = { t: 1000, F: {} }, btn = { classList: { toggle() {} } };
  Object.assign(W, new Function("F", "performance", "boostBtn", "bsClamp", "place",
    `const C = {}, veh = "car", car = {}; ${wheelCode} return { C, wheelOff };`)(W.F, { now: () => W.t }, btn, clamp, place));
  W.after = ms => { W.t += ms; W.wheelOff(); return [!!W.F.boost, !!W.F.brake]; };
  return W;
};
test("Inverloch uses 100 ms of Boost per notch, with the same queue limit and fractional trackpad steps", () => {
  const burst = (steps, gap = 20, place = "inv") => {
    const W = wheel(place);
    let on = 0;
    for (let t = 0; t < steps.length * gap + 1600; t++) {
      if (t % gap === 0 && t / gap < steps.length) W.C.wheel(steps[t / gap]);
      if (W.after(1)[0]) on++;
    }
    return on;
  };
  for (const delta of [-67, -100, -120]) assert.equal(burst([delta]), 100);
  assert.equal(burst([-100, -100, -100]), 300);
  assert.equal(burst([-300]), 300);
  assert.equal(burst(Array(40).fill(-100)), 39 * 20 + 1500);
  assert.equal(burst([-20, -20, -20, -20, -20], 8), 80, "two 40 px steps, 20 px still waiting");
  for (const place of ["moo", "logan"]) assert.equal(burst([-100], 20, place), 200);
});

// Use the actual mouse aim, lock, steering response and heading step. Hold speed constant to compare the same bend.
const headingStep = new Function("bsClamp", "townMouseBack", `return (car, { place = "inv", boost = false, brake = false, charge = 1, spent = false,
  auto = null, ptr = null, input = 1, dt = 1/60, fade = 1.2, snap = 7 } = {}) => {
  const v = car.v, C = {}, K = 1, R = { carTurn: 200, lockFade: fade, steerSnap: snap }, gc = false, thr = Math.sign(v), go = thr, slide = false, st = dt;
  let str = input;
  ${line("        const boosting = boost && !brake")}
  ${cut("        const KS = K /", "        // (the speed it's after, for the next frame.")}
  ${cut("        car.steer += (str * lock", "        car.v = v; let bump")}
  ${line("          let h = car.h - (slide")}
  const rate = (car.h - h) / dt;
  car.h = h;
  return rate;
}`)(clamp, back);
const turningCar = (v, input = {}) => {
  const car = { v, h: 0, steer: 0 };
  for (let i = 0; i < 300; i++) headingStep(car, input);
  car.h = 0;
  return car;
};
test("another 25% over the previous Boost on a settled bend, including partial mouse turns and reverse", () => {
  for (const v of [15, 100 / 3.6, -10]) for (const input of [{}, { input: -.4 }, { ptr: look(12, 2, v) }, { ptr: look(7, -15, v) }]) {
    const car = turningCar(v, input), normal = headingStep({ ...car }, input);
    assert.notEqual(normal, 0);
    near(headingStep(car, { ...input, boost: true }), normal * 1.25 * 1.25, 1e-10);
  }
});
test("speed still cuts normal lock, but cannot shrink the extra turn past road speed", () => {
  for (const mouse of [false, true]) {
    const rates = [120, 160, 210].map(kmh => {
      const input = mouse ? { ptr: look(7, 15, kmh / 3.6) } : {};
      const car = turningCar(kmh / 3.6, input), normal = headingStep({ ...car }, input);
      const boosted = headingStep(car, { ...input, boost: true });
      return [normal, boosted - normal].map(r => r * 180 / Math.PI);
    });
    near(rates[0][0], 37, .1);
    near(rates[2][0], 21.82, .1);
    for (const [, extra] of rates) near(extra, 20.82, .02);
  }
});
test("a single wheel tap turns immediately, leaves normal steering alone and ends on the next unboosted frame", () => {
  for (const hz of [30, 60, 120]) {
    const v = 100 / 3.6, car = { v, h: 0, steer: 0 }, other = { ...car }, W = wheel(), dt = 1 / hz, ptr = look(7, 15, v);
    W.C.wheel(-100);
    W.t -= 500 * dt;
    for (let frame = 0; frame < hz / 10 + 3; frame++) {
      const boost = W.after(1000 * dt)[0], rate = headingStep(car, { boost, dt, ptr }), normal = headingStep(other, { dt, ptr });
      if (frame < hz / 10) assert.ok(rate - normal > .42, "the bonus is there in full from the first tick");
      else near(rate, normal, 1e-12);
      assert.equal(car.steer, other.steer);
    }
    near((other.h - car.h) * 180 / Math.PI, 2.45, .01);
  }
});
test("no extra turn at rest, without steering, with a blocked or empty Boost, on Autodrive or in other towns", () => {
  for (const options of [{ brake: true }, { charge: 0 }, { spent: true }, { auto: {} }, { place: "moo" }, { place: "logan" },
    { input: 0 }, { ptr: look(15, 0) }, { ptr: look(-3, .4) }]) {
    const car = turningCar(25);
    assert.equal(headingStep({ ...car }, { boost: true, ...options }), headingStep(car, options));
  }
  assert.equal(headingStep({ v: 0, steer: 0, h: 0 }, { boost: true }), 0);
});
test("a deliberate mouse turn gets an immediate bonus even with strong steering limits, without amplifying a tiny twitch", () => {
  const v = 210 / 3.6, rate = (s, boost) => headingStep({ v, steer: 0, h: 0 }, { ptr: look(7, s, v), boost, fade: 3, snap: .1 });
  assert.ok(rate(12, true) - rate(12, false) > .36);
  assert.ok(rate(.05, true) < .003);
  near(rate(-12, true), -rate(12, true), 1e-10);
});
test("a notch down is the brake and then reverse, and ends Boost. Never the Handbrake, which is Space", () => { assert.ok(!/F\.hand/.test(cut("    let whAt = 0,", "    // the possum plants things"))); assert.match(app, /\$\("bsHandBtn"\)\.dataset\.key = "Space"; \}/); const W = wheel(); W.C.wheel(-300); assert.deepEqual(W.after(50), [true, false]); W.C.wheel(100); assert.deepEqual(W.after(50), [false, true]); assert.deepEqual(W.after(500), [false, false]); W.C.wheel(100); W.C.wheel(-100); assert.deepEqual(W.after(10), [true, false]); });
test("a trackpad's small steps add up, and a stray one does nothing", () => { const W = wheel(); W.C.wheel(-4); assert.deepEqual(W.after(10), [false, false]); for (let i = 0; i < 12; i++) { W.C.wheel(-5); W.t += 16; } assert.deepEqual(W.after(10), [true, false]); });
// (the wheel's own clock, the line that makes it a pedal, and steer's own brake and reverse)
const scrolled = (v, notches, secs, { gap = 60, wait = false } = {}) => { const W = { t: 1000, F: {} }, btn = { classList: { toggle() {} } }, run = new Function("F", "performance", "boostBtn", "bsClamp", "dt", `const C = {}, VREV = 22 / 3.6, sesBoat = false, place = "inv"; let veh = "car", car = {}; ${wheelCode}
  const step = v => { wheelOff(); let thr = 1, boost = true; ${line("      if (F.brake && veh === \"car\") thr = -1;")}\n if (${wait}) { thr = 0; v = 0; } ${line("        if (F.brake && thr < 0) {")}\n const go = F.brake ? thr : 0; if (go < -0.05) v += (v > 0.2 ? -11 : -3 * (1 + Math.min(0, v) / VREV)) * -go * dt; else v -= Math.sign(v) * Math.min(Math.abs(v), (0.6 + Math.abs(v) * 0.08) * dt); return [v, boost]; }; return { C, step };`)(W.F, { now: () => W.t }, btn, clamp, 1 / 60);
  let x = 0, sent = 0, low = 0, back = 0; for (let i = 0; i < secs * 60; i++) { while (sent < notches && W.t - 1000 >= sent * gap) { run.C.wheel(100); sent++; } const was = v; let b; [v, b] = run.step(v); if (W.F.brake && !wait) assert.equal(b, false, "no boost"); x += v / 60; if (v < 0) back -= v / 60; low = Math.min(low, v); W.t += 1000 / 60; } return { v: v * 3.6, x, low: low * 3.6, back }; };
test("scrolled down it brakes, whatever the left button's doing, and takes the wheel back from Autodrive", () => { near(50 - scrolled(50 / 3.6, 1, .36).v, 13.9, 2, "a notch, in km/h"); assert.ok(scrolled(50 / 3.6, 2, 1).v > 15, "two don't stop it"); assert.match(app, /\|\| has\("Space"\) \|\| F\.hand \|\| F\.brake\)\) autoEnd\(\);/); });
test("and then it backs up: about a metre for a notch standing still, further the more you scroll, up to S's own speed", () => { const one = scrolled(0, 1, 5), three = scrolled(0, 3, 9), lots = scrolled(0, 60, 3.6); assert.ok(one.back > .4 && one.back < 1.3, `${one.back.toFixed(2)} m`); assert.equal(one.v, 0, "and stops by itself"); assert.ok(three.back > 3 * one.back); assert.ok(lots.v < -14 && lots.v >= -22.1, `${lots.v}`); });
test("a burst that stops it goes on into reverse, gently: a notch's worth, not all that was left. Keep scrolling and it keeps going", () => { for (const [kmh, n] of [[15, 2], [30, 5], [50, 8], [50, 14]]) { const r = scrolled(kmh / 3.6, n, 8); assert.ok(r.back > .1 && r.back < 1.3, `${kmh} km/h, ${n}: ${r.back.toFixed(2)} m back`); } assert.ok(scrolled(50 / 3.6, 50, 3.5).low < -8); });
test("held on a race's grid it doesn't roll off it backwards", () => assert.equal(scrolled(0, 5, 2, { wait: true }).back, 0));
