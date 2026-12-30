// The guided tour of Inverloch Prime (Ash, 30 December 2026): its stops and their words, how it starts, pauses, hands over, carries on and stops (town3d/inverloch-tour.mjs, inverloch-tour-stops.mjs), and that it's off, with
// nothing fetched, till Ash turns it on (invTourFor in app.html). On a stand-in for the town: no renderer or network. node --test tools/test-inverloch-tour.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { installTour, trail } from "../town3d/inverloch-tour.mjs";
import { STOPS } from "../town3d/inverloch-tour-stops.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), near = (a, b, d = 0.01) => assert.ok(Math.abs(a - b) <= d, `${a} isn't ${b}`), count = s => app.split(s).length - 1;

test("the stops: each has a name of its own, somewhere to stand and a line or two about it", () => { const ids = new Set(), T = { gamesOn: true };
  for (const S of STOPS) { assert.match(S.id, /^[a-z]+$/); assert.ok(!ids.has(S.id), S.id); ids.add(S.id); assert.ok(S.at.length === 4 && S.at.every(Number.isFinite), S.id); assert.ok(S.acts.length, S.id);
    const t = typeof S.t === "function" ? S.t(T) : S.t; assert.ok(t.length > 40 && t.length <= 175, `${S.id}: ${t.length}`); assert.ok(S.n.length <= 32, S.id); for (const s of [S.n, t]) { assert.doesNotMatch(s, /[\u2014\u2013]/, S.id); assert.doesNotMatch(s, /\bplayers?\b/i, S.id); }
    for (const a of S.acts) { const way = a.walk || a.steer || a.fly; if (way) for (const p of way) assert.ok(p.length === (a.fly ? 3 : 2) && p.every(Number.isFinite), S.id); } } });

test("it starts with a walk, and there's driving, flying, a boat and somewhere to walk into along the way", () => { assert.ok(STOPS[0].acts.some(a => a.walk)); assert.ok(!STOPS[0].acts.some(a => a.ride || a.air)); const all = STOPS.flatMap(S => S.acts);
  assert.ok(all.filter(a => a.drive).length >= 2); assert.ok(all.filter(a => a.fly).length >= 2); assert.ok(STOPS.filter(S => !S.on).length > STOPS.length / 2, "most are jumped to"); for (const id of ["glade", "hub", "arcade", "eagles", "house"]) assert.ok(STOPS.some(S => S.id === id), id); });

test("it never gets into what starts a game, or gives away a hidden one", () => { for (const a of STOPS.flatMap(S => S.acts)) assert.doesNotMatch(String(a.ride || ""), /hotrod|golden|police|possum/i); });

test("the games are only pointed out while they're on", () => { const S = STOPS.find(S => S.id === "games"); assert.equal(S.when({ gamesOn: false }), false); assert.equal(S.when({ gamesOn: true }), true); assert.match(S.t, /Escape Artist/); });

test("a line's corners are rounded, and it keeps its ends", () => { const L = trail([[0, 0], [10, 0], [10, 10]]); assert.deepEqual(L.at(0), [0, 0]); const e = L.at(L.L); near(e[0], 10); near(e[1], 10); assert.ok(L.L < 20 && L.L > 14.2); for (let s = 0; s <= L.L; s += .1) { const [x, z] = L.at(s); assert.ok(x <= 10.001 && z >= -.001 && !(x > 9.99 && z < 1)); }
  const [s, d] = L.near(5, .2); assert.ok(Math.abs(s - 5) < 1 && d < .6); const one = trail([[0, 0, 5], [10, 0, 15]]); near(one.at(5)[2], 10); });

// ---- a stand-in for the town: a flat one with nothing in the way, a helicopter and a kerb full of nothing
const world = (stops, { games = false } = {}) => { const nodes = {}, node = tag => { const on = {}, set = new Set(); const e = { tag, kids: [], hidden: false, textContent: "", style: {}, dataset: {}, on, classList: { toggle(c, v) { v ? set.add(c) : set.delete(c); }, contains: c => set.has(c), add: c => set.add(c), remove: c => set.delete(c) }, append(...k) { e.kids.push(...k); }, prepend(...k) { e.kids.unshift(...k); }, setAttribute(k, v) { e[k] = v; }, addEventListener(t, f) { on[t] = f; }, blur() {}, remove() { e.gone = true; }, click() { on.click?.({ stopPropagation() {} }); } }; return e; };
  const box = node("div"), row = node("div"), body = node("body"); let clock = 1000; globalThis.document = { createElement: node, getElementById: id => id === "bsFly" ? box : null, querySelector: s => s === "#bsFly .bs-slides" ? row : null, head: node("head"), body }; globalThis.innerHeight = 700; globalThis.innerWidth = 1200;
  Object.defineProperty(globalThis, "performance", { configurable: true, value: { now: () => clock } });
  const F = { pos: { x: 0, y: 2, z: 0 }, yaw: 0, pitch: 0, stick: { x: 0, y: 0 }, lookStick: { x: 0, y: 0 }, keys: new Set(), joys: [{ move: true, held: () => W.thumb }], wv: [0, 0] }, P = { home: { name: "The helicopter" }, heli: true, x: 50, y: 0, z: 0, h: 0, v: 0, air: false }; let inP = false;
  const C = { get in() { return inP; }, owns: [], planes: [P], zoo: [], where: () => inP ? { kind: "plane", heli: true, x: P.x, y: P.y, z: P.z, heading: P.h, speed: P.v } : null, getIn: w => { if (w.plane !== P || P.takenBy) return false; inP = true; return true; }, out: () => { inP = false; P.ap = null; P.x = 50; P.z = 0; P.y = 0; }, carPoke: () => null, raceWarp: () => true, autoStop() {}, autoOn: () => false, rexInfo: () => null };
  const T = { on: true, walk: () => 2, tween: null, gamesOn: true, car: C, model: { groundAt: () => 0 }, race: { active: () => false }, tag: { active: () => W.game }, startAt(at) { [F.pos.x, F.pos.z, F.yaw, F.pitch] = at; T.walk = () => 2; W.jumps++; return true; } };
  const W = { F, T, P, C, body, row, box, thumb: false, game: games, jumps: 0, told: [], node, step(n = 1) { for (let k = 0; k < n; k++) { clock += 1000 / 60; W.tour.step(1 / 60); if (inP && P.ap?.by) { const s = P.ap.by(P, 1 / 60); P.v += (s.thr * 50 - P.v) / 60; P.h -= s.str / 60; P.y += s.climb * 10 / 60; P.x += Math.sin(P.h) * P.v / 60; P.z += Math.cos(P.h) * P.v / 60; } W.tour.frame(); } }, wait(ms) { clock += ms; } };
  W.tour = installTour(T, { stops, fly: () => F, here: () => true, toast: t => W.told.push(t), icon: "" }); W.tour.allow(true); W.btn = row.kids[0]; W.card = box.kids.find(k => k.tag === "section"); W.press = n => W.card.kids[2].kids[n].click(); return W; };
const TWO = [{ id: "one", n: "One", t: "First.", at: [100, 100, 0, 0], acts: [{ walk: [[100, 80], [120, 80]] }] }, { id: "two", n: "Two", t: "Second.", at: [0, 40, 0, 0], acts: [{ stay: 3, turn: .5 }] }];

test("nothing's on the screen but its button till you start it, and the button starts it", () => { const W = world(TWO); W.step(2); assert.equal(W.card.hidden, true); assert.equal(W.btn.hidden, false); assert.equal(W.jumps, 0); W.btn.click(); W.step(200); assert.equal(W.tour.on, true); assert.equal(W.card.hidden, false); assert.equal(W.jumps, 1); assert.equal(W.tour.at, "one"); assert.ok(W.F.pos.z < 99); });

test("pause holds it where it is, and resume carries on from there", () => { const W = world(TWO); W.tour.start(); W.step(260); W.press(0); assert.ok(W.tour.paused); const { x, z } = W.F.pos; W.step(120); near(W.F.pos.x, x); near(W.F.pos.z, z); W.press(0); W.step(60); assert.equal(W.tour.paused, false); assert.equal(W.jumps, 1, "no jump to carry on"); assert.ok(Math.hypot(W.F.pos.x - x, W.F.pos.z - z) > .5); });

test("the Move stick, a driving key or a click to walk takes over, and looking round doesn't", () => { for (const take of [W => { W.thumb = true; }, W => { W.F.stick.y = .4; }, W => { W.F.keys.add("KeyW"); }, W => { W.F.goTo = { x: 1, z: 1 }; }, W => { W.T.walk = null; }]) { const W = world(TWO); W.tour.start(); W.step(200); W.F.yaw += .4; W.step(5); assert.equal(W.tour.paused, false); take(W); W.step(1); assert.equal(W.tour.paused, true); } });

test("nothing on the screen's changed under a thumb: it waits till you let go", () => { const W = world(TWO); W.tour.start(); W.step(200); const words = W.card.kids[1].textContent; W.thumb = true; W.step(30); assert.ok(W.tour.paused); assert.equal(W.card.kids[1].textContent, words); W.thumb = false; W.step(1); assert.notEqual(W.card.kids[1].textContent, words); });

test("gone off by yourself, resume brings you back", () => { const W = world(TWO); W.tour.start(); W.step(260); const { x, z } = W.F.pos; W.F.goTo = { x: 5, z: 5 }; W.step(1); W.F.goTo = null; W.F.pos.x = -300; W.step(5); W.tour.resume(); W.step(90); assert.equal(W.jumps, 2); near(W.F.pos.x, x, 3); near(W.F.pos.z, z, 3); assert.equal(W.tour.paused, false); });

test("it goes on to the next stop, and says so when it's over", () => { const W = world(TWO); W.tour.start(); W.step(200); W.press(1); W.step(120); assert.equal(W.tour.at, "two"); W.step(600); assert.equal(W.tour.on, false); assert.equal(W.card.hidden, true); assert.match(W.told.at(-1), /That's the tour/); });

const FLY = [{ id: "up", n: "Up", t: "Up.", at: [48, 0, 0, 0], acts: [{ ride: "The helicopter" }, { fly: [[50, 60, 30], [50, 400, 30]], v: 30 }] }, { id: "after", n: "After", t: "After.", at: [0, 200, 0, 0], acts: [{ stay: 3 }] }];
test("stop in the air: the helicopter goes home and you're on your feet", () => { const W = world(FLY); W.tour.start(); W.step(700); assert.ok(W.C.in && W.P.y > 5, String(W.P.y)); W.tour.stop(); W.step(200); assert.equal(W.C.in, false); assert.equal(W.tour.on, false); assert.equal(W.P.x, 50); assert.equal(W.F.stick.y, 0); assert.equal(W.F.swing, null); });
test("somebody else has the helicopter: it goes on to the next stop", () => { const W = world(FLY); W.P.takenBy = "Sam"; W.tour.start(); W.step(400); assert.equal(W.C.in, false); assert.equal(W.tour.at, "after"); });
test("a game that starts ends the tour, and it won't start in one", () => { const W = world(TWO); W.tour.start(); W.step(200); W.game = true; W.step(1); assert.equal(W.tour.on, false); W.tour.start(); assert.equal(W.tour.on, false); assert.match(W.told.at(-1), /Finish the game/); });
test("the phone locked for a while: it's paused when you're back", () => { const W = world(TWO); W.tour.start(); W.step(200); W.wait(200000); W.step(2); assert.ok(W.tour.paused); });
test("turned off while it's going: it stops and the button goes", () => { const W = world(TWO); W.tour.start(); W.step(200); W.tour.allow(false); W.step(2); assert.equal(W.tour.on, false); assert.equal(W.btn.hidden, true); W.tour.dispose(); assert.ok(W.btn.gone && W.card.gone); });

// ---- in app.html
test("off till Ash turns it on, and nothing's fetched till somebody gets it", () => { const a = app.indexOf("  function invTourFor("), b = app.indexOf("  function invWho(", a), code = app.slice(a, b); assert.ok(a > 0 && b > a); assert.match(code, /layer: "inverloch-tour", key: "an3d-inv-tour", first: "off"/); let loads = 0, follow = null;
  const S = vm.runInNewContext(`${code}; invTourFor({ car: {} })`, { invWho: (T, o) => { follow = o.follow; return { shown: () => false }; }, URL: class { constructor() { loads++; } }, TOWN3D: "", document: {}, BS: {}, console, Promise }); assert.equal(typeof S.load, "function"); follow(false); assert.equal(loads, 0);
  assert.equal(count("inverloch-tour.mjs?v="), 1); assert.equal(count("inverloch-tour-stops.mjs?v="), 1); assert.match(app, /fold\("ash-tour", "Guided tour", place === "inv" \? tourSec\(\) : null\)/); });
test("without a tour the town's as it was: every hook asks for one first", () => { assert.equal(count("BS.town?.tour?.step(dt)"), 1); assert.match(app, /T\.tourFor\?\.frame\(\); T\.tour\?\.frame\(\);/); assert.match(app, /T\.tour\?\.dispose\(\); T\.tour = null; T\.tourFor\?\.dispose\(\); T\.tourFor = null;/); assert.match(app, /if \(swing\) D \*= swing\[2\]/); assert.match(app, /else if \(A\.by\) \{/);
  const step = app.indexOf("BS.town?.tour?.step(dt)"); assert.ok(step < app.indexOf("if (F.drive) return F.drive(dt);", step - 10), "the tour goes first"); });
test("no listener of its own can hold up a thumb", () => { const src = text("town3d/inverloch-tour.mjs"); assert.doesNotMatch(src, /touchmove|touchstart|preventDefault|setPointerCapture/); assert.match(src, /\{ passive: true \}/); });

// ---- Take a car (Ash, 31 December 2026: "In this follow the road rules. 50km/h")
const LAW = [{ id: "car", n: "Car", t: "Car.", at: [48, 0, 0, 0], acts: [{ ride: "The helicopter" }, { drive: [50, 200], law: 50 / 3.6, give: [[50, 60, 8, "people", 50, 64, 7], [50, 120, 4, "cars", 50, 126, 7]] }] }, { id: "after", n: "After", t: "After.", at: [0, 200, 0, 0], acts: [{ stay: 3 }] }];
const drive = () => { const W = world(LAW); let law = null; W.C.driveTo = (x, z, o) => { law = o.law; return true; }; W.C.autoOn = () => true; W.T.walkers = { near: () => W.folk || [] }; W.T.traffic = { cars: [] }; W.tour.start(); for (let i = 0; i < 400 && !law; i++) W.step(1); assert.ok(law, "it asks how fast it may go");
  return Object.assign(W, { law, cap(z, v = 8) { Object.assign(W.P, { x: 50, z, h: 0, v }); return law(1 / 60) * 3.6; } }); };
test("Take a car goes no quicker than 50, and says to Autodrive to go by the rules", () => { const D = STOPS.find(S => S.id === "drive").acts.find(a => a.drive); near(D.law * 3.6, 50); assert.deepEqual(D.give.map(g => g[3]), ["people", "cars", "cars"]); for (const g of D.give) assert.ok(g.length === 7 && g[2] * 3.6 <= 31);
  const W = drive(); near(W.cap(5), 50); near(W.cap(180), 50); assert.ok(W.cap(57) < 40, "easing off for the crossing"); assert.ok(W.cap(118) < 20, "and more for the give way line");
  for (const w of ["{ click: !o.law, law: o.law || null, goal: [gx, gz] }", "if (A.law) vt = Math.min(vt, A.law(dt));", "if (auto && was.law) auto.law = was.law;"]) assert.equal(count(w), 1, w); });
test("it stops short of the crossing for somebody on it, and goes on once they're over, or after a while", () => { const W = drive(); W.folk = [{ x: 51, z: 64 }]; assert.ok(W.cap(45) > 20, "not yet"); near(W.cap(57, 0), 0); assert.ok(W.law.held); W.folk = []; assert.ok(W.cap(57, 0) > 20); assert.equal(W.law.held, false);
  W.folk = [{ x: 51, z: 64 }]; for (let i = 0; i < 60 * 13; i++) W.cap(57, 0); assert.ok(W.cap(57, 0) > 20, "nobody can keep it there"); });
test("it gives way to a car that's coming, not to one that's stopped, going away or behind it", () => { const W = drive(), T = W.T.traffic, wait = D => { T.cars = [D]; return W.cap(116.9, 0) < 1; };
  assert.equal(wait({ x: 80, z: 126, h: -Math.PI / 2, v: 10 }), true); assert.equal(wait({ x: 80, z: 126, h: Math.PI / 2, v: 10 }), false); assert.equal(wait({ x: 62, z: 126, h: -Math.PI / 2, v: 0 }), false); assert.equal(wait({ x: 50, z: 105, h: 0, v: 10 }), false); assert.equal(wait({ x: 80, z: 126, h: -Math.PI / 2, v: 10, away: true }), false); });
