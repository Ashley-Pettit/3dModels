// A swipe on a phone looks round wherever it starts (Ash, 29 December 2026: "Occasionally a pivot swipe on mobile is still ignored"). The view's own touch code and what follows a swipe that
// starts on something else, out of app.html, with made-up fingers. It can't show that an iPhone holds the stick
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const move = cut("        const t = F.touches.get(e.pointerId); if (!t) return; if (!t.look", "e.preventDefault(); },"), over = cut("    const OVER_PX = 18", "    F.onOver.pointercancel = F.onOver.pointerup;");
// held: a thumb's on Move, at 84, 536 (the stick's middle is 84, 576). waiting: the phone has just taken it, and the stick's waiting for it back
const game = ({ held = false, waiting = false } = {}) => { let now = 1000; const canvas = { canvas: 1 }, stick = { stick: 1 }, taps = [];
  const F = { yaw: 0, pitch: 0, walk: true, touches: new Map(), goTo: null, faceTo: null, on: {}, joys: [{ el: stick, move: true, held: () => held, waiting: () => waiting, claims: (x, y) => held && Math.hypot(x - 84, y - 536) < 48 }] };
  new Function("F", "canvas", "performance", "BS", "look", `F.on.pointermove = e => { ${move} };\n${over}`)(F, canvas, { now: () => now }, {}, (dx, dy, k) => { F.yaw -= dx * k; });
  F.on.pointerup = e => { const t = F.touches.get(e.pointerId); if (now - t.t0 < 450) taps.push(e); F.touches.delete(e.pointerId); };
  const on = { canvas, stick: { closest: () => stick }, button: { closest: () => ({ button: 1 }) }, label: { closest: () => null } };
  // steps of 20 px, one every `every` ms, starting on `what`
  const swipe = (what, x, y, dx, every = 16, first = 0, slow = 0) => { let late = 0; const e = (cx, target = on[what]) => ({ pointerId: 7, pointerType: "touch", clientX: cx, clientY: y, target, timeStamp: now - late, preventDefault() {} }); F.onOver.pointerdown(e(x)); now += first + slow; late = slow; for (let i = 1; i <= Math.abs(dx) / 20; i++) { now += every; F.onOver.pointermove(e(x + Math.sign(dx) * i * 20)); } const n = F.touches.size; F.onOver.pointerup(e(x + dx)); return { turned: -F.yaw / 0.0075 || 0, down: n, left: F.touches.size, taps: taps.length }; };
  return { F, swipe, on }; };

test("a second finger beside the Move stick looks round while a thumb's on it, all of the way, and is never a tap", () => {
  const r = game({ held: true }).swipe("stick", 180, 520, 100); assert.ok(Math.abs(r.turned - 100) < 1e-6, `${r.turned}`); assert.deepEqual([r.down, r.left, r.taps], [1, 0, 0]);
  assert.equal(game({ held: true }).swipe("stick", 180, 520, 0).taps, 0, "a tap there doesn't walk you");
});
test("the stick's own thumb never looks round: put down on it, given back near where it was, or while the stick's waiting for it", () => {
  assert.equal(game().swipe("stick", 180, 520, 100).turned, 0, "nobody on it yet: this is the thumb");
  assert.equal(game({ held: true }).swipe("stick", 110, 540, 100).turned, 0, "close to the thumb");
  assert.equal(game({ held: true, waiting: true }).swipe("stick", 180, 520, 100).turned, 0, "the phone took the thumb a moment ago");
});
test("a swipe that starts on a button looks round, all of the way. Holding it, or a stab that slips, doesn't", () => {
  assert.ok(Math.abs(game().swipe("button", 330, 500, -100).turned + 100) < 1e-6); assert.ok(Math.abs(game().swipe("button", 330, 500, -200, 50).turned + 200) < 1e-6, "a slow one");
  assert.ok(Math.abs(game().swipe("button", 330, 500, -100, 16, 0, 400).turned + 100) < 1e-6, "the page stalls 0.4 s before it hears of it");
  assert.equal(game().swipe("button", 330, 500, -40, 16, 300).turned, 0, "held 0.3 s, then the thumb shifts"); assert.equal(game().swipe("button", 330, 500, -100).taps, 0);
  const g = game(), e = x => ({ pointerId: 7, pointerType: "touch", clientX: x, clientY: 500, target: g.on.button, timeStamp: x < 330 ? 1060 : 1000, preventDefault() {} }); g.F.onOver.pointerdown(e(330)); g.F.onOver.pointermove(e(314)); g.F.onOver.pointerup(e(314)); assert.equal(Math.abs(g.F.yaw), 0, "a stab that slips 16 px");
});
test("nothing else is touched: a card, a mouse, or the view itself, which has its own", () => {
  assert.equal(game().swipe("label", 200, 300, 100).turned, 0); assert.equal(game({ held: true }).swipe("canvas", 200, 300, 100).turned, 0);
  const g = game(); g.F.onOver.pointerdown({ pointerId: 1, pointerType: "mouse", clientX: 5, clientY: 5, target: g.on.button }); g.F.onOver.pointermove({ pointerId: 1, pointerType: "mouse", clientX: 90, clientY: 5 }); assert.equal(Math.abs(g.F.yaw), 0);
});
test("a drag has the view at once, so the turn to a tapped spot can't go over the top of a quick one", () => {
  const { F } = game(), go = F.goTo = {}; F.faceTo = {}; F.touches.set(3, { x: 100, y: 300, sx: 100, sy: 300, t0: 0 }); const at = x => F.on.pointermove({ pointerId: 3, clientX: x, clientY: 300, preventDefault() {} });
  at(106); assert.ok(!go.keep && F.faceTo, "6 px: it could still be a tap"); at(140); assert.equal(go.keep, true); assert.equal(F.faceTo, null);
});
test("its listeners are passive, on phones only, and go when Explore closes", () => {
  assert.ok(app.includes("if (BS_PASSIVE) Object.entries(F.onOver).forEach(([k, f]) => document.addEventListener(k, f, { capture: true, passive: true }));")); assert.ok(app.includes("if (F.onOver) Object.entries(F.onOver).forEach(([k, f]) => document.removeEventListener(k, f, true));"));
});
// (Ash, 30 December 2026: "Pivot with two fingers on mobile is a bit sensitive. Dial it down by 20%")
test("two fingers on the view turn and tilt it a fifth less, on foot and in Sky view. One finger, one with a thumb on Move, and a pinch to zoom are as they were", () => {
  const F = { yaw: 0, pitch: 0, touches: new Map() }, bsClamp = (x, a, b) => Math.min(b, Math.max(a, x)), K = +cut("const TWO_FINGERS = ", ";").split("= ")[1], near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m}: ${a}, not ${b}`); assert.equal(K, 0.8);
  const look = new Function("F", "bsClamp", "TWO_FINGERS", cut("    const look = (dx, dy, k) =>", "\n") + "\nreturn look;")(F, bsClamp, K), go = n => { F.yaw = F.pitch = 0; F.touches = new Map([...Array(n)].map((_, i) => [i, {}])); look(100, 50, 0.006); return [F.yaw, F.pitch]; };
  near(go(1)[0], -0.6, "one finger"); near(go(1)[1], -0.3, "one finger"); near(go(2)[0], -0.48, "two"); near(go(2)[1], -0.24, "two");
  const g = game({ held: true }); g.F.touches.set(1, { x: 200, y: 300, sx: 200, sy: 300, t0: 0 }); assert.equal(g.F.touches.size, 1, "the thumb on Move isn't one of the view's");
  // Sky view: a finger at 100, 300 and one at 300, 300, each moved in turn, as a phone does
  const code = cut("            else if (ptrs.size === 2) { const [p1, p2]", "            e.preventDefault(); },").replace("else if", "if"), sky = (moves, earth = false) => { const ptrs = new Map([[1, { x: 100, y: 300 }], [2, { x: 300, y: 300 }]]), S = { yaw: 0, pitch: 0, zoom: 1 }, G = { pitch: 0 };
    const step = new Function("ptrs", "T", "F", "zoomTurn", "orbit", "earthOn", "bsTilt2", "bsClamp", "pan", "TWO_FINGERS", `let pinch = null; return (id, dx, dy) => { const p = ptrs.get(id); p.x += dx; p.y += dy; ${code} };`)(ptrs, {}, G, (z, t) => { S.zoom *= z; S.yaw += t; }, (y, p) => { S.yaw += y; S.pitch += p; }, () => earth, () => true, bsClamp, () => assert.fail("panned"), K);
    step(1, 0, 0); for (const m of moves) step(...m); return { yaw: S.yaw, zoom: S.zoom, pitch: S.pitch + G.pitch }; };
  for (const earth of [false, true]) { const up = sky([[1, 0, 40], [2, 0, 40]], earth); near(up.pitch, -0.004 * 80 * K, "both down 40 px"); near(up.yaw, 0, "and no turn"); near(up.zoom * 1e3, 1e3, "or zoom");
    const twist = sky([[1, 0, -100], [2, 0, 100]], earth); near(twist.yaw, Math.PI / 4 * K, "twisted 45 degrees"); near(twist.pitch, 0, "and no tilt");
    const pinch = sky([[1, 50, 0], [2, -50, 0]], earth); near(pinch.zoom, 2, "a pinch to half"); near(pinch.yaw, 0, "and no turn"); } });
// (Ash, 30 December 2026: "On mobile I'm not turning fast enough anymore when I drag. Needs to be about 25% more")
test("a finger's drag turns you a quarter further than it did: 43 degrees for 100 px, half that with Turn more slowly on foot, and two fingers each as far as they did before that day", () => {
  const [half, full] = move.match(/slowWalkingLook \? ([\d.]+) : ([\d.]+)\)/).slice(1).map(Number); assert.equal(full, 0.006 * 1.25); assert.equal(half, full / 2);
  const K = +cut("const TWO_FINGERS = ", ";").split("= ")[1]; assert.ok(Math.abs(full * K - 0.006) < 1e-12);
});
