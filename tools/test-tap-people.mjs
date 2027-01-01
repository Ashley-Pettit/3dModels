// Tapping the people you can talk to, in every town: the locals (townLocals) and the race's host, and who a tap belongs to (Ash, 1 January 2027: "Pressing click on Linda doesn't work on mobile, check other
// people"). Linda's own are in test-inverloch-linda.mjs, which Rod and the visitor guide share. Out of app.html, as the page has them: node --test tools/test-tap-people.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const code = cut("  function townTaps(T, who, free = () => true) {", "  function townLocals(T, m) {"), make = (BS, touch = true) => new Function("BS", "BS_PASSIVE", `${code} return townTaps;`)(BS, touch);
const rect = (left, top, w, h) => ({ left, top, width: w, height: h, right: left + w, bottom: top + h }), tag = (...r) => ({ hidden: false, getBoundingClientRect: () => rect(...r) });
const street = touch => { const asked = [], BS = { fly: { pos: { x: 0, y: 1.7, z: 0 } } }, T = { walk: true }, a = { x: 0, z: -10, y: 0, tag: tag(150, 200, 90, 24), stop: 1.1, ask: () => asked.push("a") }, b = { x: 0, z: -20, y: 0, tag: tag(20, 100, 90, 24), stop: 1.1, ask: () => asked.push("b") }; let free = true;
  return { BS, T, a, b, asked, P: make(BS, touch)(T, () => [b, a], () => free), busy: () => { free = false; } }; }, eye = { x: 0, y: 1.7, z: 0 }, to = (x, y, z) => { const v = [x - eye.x, y - eye.y, z - eye.z], l = Math.hypot(...v); return v.map(k => k / l); };

test("tap somebody and you walk up to just short of them, and they'll talk again though you've shut their card", () => {
  const { P, asked, BS } = street(), q = P.tap(eye, to(0, 1, -10)); assert.ok(Math.abs(q.go.z + 8.9) < 1e-9 && Math.abs(q.go.x) < 1e-9); assert.deepEqual(asked, ["a"], "the nearer one"); BS.fly.pos.z = -8.6; assert.deepEqual(P.tap({ ...eye, z: -8.6 }, [0, -.1, -.995]), {}, "close enough already: nowhere to go");
  assert.equal(P.tap(eye, to(0, 4, -10)), null, "over their heads"); assert.equal(P.tap(eye, to(2, 1, -10)), null); assert.equal(P.tap(eye, to(0, 1, 10)), null, "behind you"); assert.equal(P.tap(eye, to(0, 1, -10), 6), null, "a wall in the way"); assert.ok(P.tap(eye, to(0, 1, -10), 9.5), "or right behind them");
});
test("their name is them, however far off: only looked at, it asks for nothing", () => {
  const { P, asked, b } = street(); assert.deepEqual(P.nameAt(60, 110, true), {}); assert.equal(P.over(eye, to(0, 1, -10)), true); assert.deepEqual(asked, []); assert.ok(Math.abs(P.nameAt(60, 110).go.z + 18.9) < 1e-9); assert.deepEqual(asked, ["b"]); assert.equal(P.nameAt(60, 160), null); assert.ok(P.nameAt(14, 110), "a fingertip's a bit wide of it"); b.tag.hidden = true; assert.equal(P.nameAt(60, 110), null);
  assert.equal(street(false).P.nameAt(14, 110), null, "a mouse has to be on it");
});
test("nobody's tapped from a car, Sky view, a race or a game", () => {
  for (const o of [{ walk: false }, { car: { in: true } }, { race: { active: () => true } }, { tag: { active: () => true } }, { tween: {} }]) { const { P, T } = street(); Object.assign(T, o); assert.equal(P.nameAt(60, 110), null); assert.equal(P.tap(eye, to(0, 1, -10)), null); assert.equal(P.over(eye, to(0, 1, -10)), false); } const s = street(); s.busy(); assert.equal(s.P.nameAt(60, 110), null, "the race's panel is up"); const d = street(); d.BS.fly.drive = "car"; assert.equal(d.P.nameAt(60, 110), null);
});
test("the page asks for them first: a name before what's behind it, a person before the shop, and from Sky view after a place's name", () => {
  const who = cut("const onWho = (x, y) =>", "\n"), at = w => { const i = who.indexOf(w); assert.ok(i > 0, w); return i; }; assert.ok(at("peers?.tapAt") < at("F.on.nameTap(x, y)") && at("F.on.nameTap(x, y)") < at("whatson?.tapAt"));
  assert.match(app, /const talkers = T => \[T\?\.guide, T\?\.rod, T\?\.linda, T\?\.locals\?\.taps, T\?\.race\?\.taps\]/); const click = app.indexOf("|| [T.locals?.taps, T.race?.taps].map(q => q?.tap(cam, "); assert.ok(click > app.indexOf("const her = T.linda?.tap(cam, ") && click < app.indexOf("const th = m.pickThing?.(sx, sy);\n"));
  const sky = app.indexOf("[T.rod, T.linda].some(q => q?.nameAt?.(e.clientX, e.clientY))"); assert.ok(sky > app.indexOf("if (!driveTap && flyToName(e)) return;")); assert.ok(app.includes("P.taps = townTaps(T, () => folk.filter(q => !q.tap)") && app.includes("R.taps = townTaps(T, () => [{ x: HO.x, z: HO.z"));
});
// stood beside a parked car, every tap picked it, whichever way you tapped, and a second got you in
test("beside a parked car, a tap on somebody is theirs, unless the car's in front of them", () => {
  const run = new Function("C", "onCar", "F", "c", "d", "e", "sx", "sy", "ray", `${cut("      if (c && d.touch) { let far = 0.5;", "    addEventListener(\"pointerdown\", clickDown").replace(/\};\s*(\/\/[^\n]*)?\s*$/, "")}`), tap = ({ touch = true, front = Infinity, person = null }) => { let got = null, asked = null; const F = { on: { talker: (x, y, r, stop) => { asked = stop; return person != null && person < stop + 1; } } }; run({ clickCar: () => { got = "car"; } }, (c, r, far) => far >= front, F, {}, { touch }, { timeStamp: 7 }, 1, 2, {}); return [got ?? "person", F.ate, asked]; };
  assert.deepEqual(tap({}), ["car", 7, Infinity]); assert.deepEqual(tap({ person: 12 }), ["person", undefined, Infinity], "the car isn't under the finger"); assert.deepEqual(tap({ person: 12, front: 3 }).slice(0, 2), ["car", 7]); assert.deepEqual(tap({ person: 3, front: 5 }).slice(0, 2), ["person", undefined], "they're in front of it"); assert.deepEqual(tap({ person: 3, touch: false }), ["car", 7, null], "a mouse's click has to be on the car already");
});
