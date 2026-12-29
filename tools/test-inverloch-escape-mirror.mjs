// Escape Artist: the look behind you (Ash, 29 December 2026: "i want a button that quickly shows me whats behind me, like press and hold something to check my mirror"): node --test tools/test-inverloch-escape-mirror.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SIZE, looksBack, newGame } from "../town3d/escape-artist.mjs";
import { MIRROR, behind, installMirror } from "../town3d/escape-mirror.mjs";

const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${a} isn't ${b}`), way = v => [-Math.sin(v[3]) * Math.cos(v[4]), Math.sin(v[4]), -Math.cos(v[3]) * Math.cos(v[4])];
// the usual view: r behind them, looking the way they face
const chase = (p, r = 8) => ({ x: p.x - Math.sin(p.h) * r, y: p.y + 3, z: p.z - Math.cos(p.h) * r, yaw: p.h + Math.PI });
const flat = { solid: () => false, floor: () => 0 };

test("in anything, whichever way it faces: from in front of it, looking back over it at what's behind", () => { for (const [k, B] of Object.entries(SIZE)) for (const h of [0, 1, 2.5, -2]) { const p = { x: 40, y: 0, z: -70, h }, v = behind(chase(p), p, B, flat), f = [Math.sin(h), Math.cos(h)], front = Math.max(...B.map(b => b[2])), top = Math.max(...B.map(b => b[4]));
  const out = (v[0] - p.x) * f[0] + (v[2] - p.z) * f[1]; assert.ok(out >= front + MIRROR.room - 1e-6, `${k}: clear of its nose`); near((v[0] - p.x) * f[1] - (v[2] - p.z) * f[0], 0); const d = way(v); near(d[0] / Math.cos(v[4]), -f[0]); near(d[2] / Math.cos(v[4]), -f[1]); assert.ok(d[1] < 0 && v[1] > top, `${k}: down over the top of it`);
  // somebody 12 m back, a car's roof height: in the picture (60 degrees tall), and not hidden by what you're in
  const at = 12 - Math.min(...B.map(b => b[1])), up = Math.atan2(1.65 - v[1], out + at) - v[4]; assert.ok(Math.abs(up) < Math.PI / 6, `${k}: in the picture`); const over = v[1] + (1.65 - v[1]) * out / (out + at); assert.ok(over > top - 0.75, `${k}: seen over it`); } });

test("as far out as the view you had, so zoomed out or at speed it's the same size", () => { const p = { x: 0, y: 0, z: 0, h: 0 }; near(behind(chase(p, 13), p, SIZE.car, flat)[2], 13); near(behind(chase(p, 2.5), p, SIZE.car, flat)[2], 2.25 + MIRROR.room); });

test("on foot: your own eyes just turn round, and zoomed out you're seen from in front", () => { const p = { x: 3, y: 1, z: 4, h: 0.7 }, eye = { x: 3, y: 2.7, z: 4, yaw: p.h + Math.PI }; const v = behind(eye, p, null, flat); assert.deepEqual(v.slice(0, 4), [3, 2.7, 4, 0.7]); assert.ok(Math.abs(v[4]) < 0.1);
  const w = behind(chase(p, 4.8), p, null, flat); near(Math.hypot(w[0] - p.x, w[2] - p.z), 4.8); assert.ok((w[0] - p.x) * Math.sin(p.h) > 0 && w[1] > p.y + 1.8); });

test("nowhere it knows of you (riding with somebody): the view turns round where it is", () => { const v = behind({ x: 1, y: 2, z: 3, yaw: 0.5 }, null, null, flat); assert.deepEqual(v.slice(0, 3), [1, 2, 3]); near(v[3], 0.5 + Math.PI); });

test("a wall in front: it's this side of it, and with your nose to one it's over your tail, never in the wall", () => { const p = { x: 0, y: 0, z: 0, h: 0 }, wall = at => ({ solid: (x, z) => z > at, floor: () => 0 });
  for (let at = 2.3; at < 9; at += 0.1) { const v = behind(chase(p), p, SIZE.car, wall(at)); assert.ok(v[2] < at, `a wall at ${at.toFixed(1)}: ${v[2]}`); assert.ok(v[2] > 2.25 + 1 || v[2] < -2.25, "not in among the bonnet"); near(v[3], 0); }
  // (30 m up, a building underneath isn't in the way)
  near(behind(chase({ ...p, y: 30 }), { ...p, y: 30 }, SIZE.plane, wall(1))[2], 8, 0.5); });

test("held past things: in at once, out again gently, and once it's over your tail it stays there till you let go", () => { const p = { x: 0, y: 0, z: 0, h: 0 }, S = {}, at = n => ({ solid: (x, z) => z > n, floor: () => 0 }), go = (n, dt = 0.05) => behind(chase(p), p, SIZE.car, at(n), S, dt)[2]; near(go(99), 8); assert.ok(go(6) < 6); const a = go(99); assert.ok(a < 6.5 && a > 5); near(go(99) - a, MIRROR.out * 0.05); assert.ok(go(2.6) < 0); assert.ok(go(99) < 0); near(behind(chase(p), p, SIZE.car, at(99), {}, 0)[2], 8); });

test("up a hill it isn't in the ground", () => { const p = { x: 0, y: 0, z: 0, h: 0 }, v = behind(chase(p), p, SIZE.car, { solid: () => false, floor: (x, z) => Math.max(0, z) * 0.6 }); assert.ok(v[1] >= v[2] * 0.6 + 0.7 - 1e-9); });

// a pretend page: the button, the keys and the town's view
const page = (desk = true) => { const on = {}, keys = [], cls = new Set(["off"]), P = { t: 0, set: [], cam: { x: 0, y: 3, z: -8, yaw: Math.PI, pitch: -0.2 }, you: { k: "car", x: 0, y: 0, z: 0, h: 0 }, keys, on, cls }; globalThis.document = { activeElement: null }; globalThis.addEventListener = (k, f) => keys.push([k, f]); globalThis.removeEventListener = (k, f) => { const i = keys.findIndex(q => q[0] === k && q[1] === f); assert.ok(i >= 0, k); keys.splice(i, 1); };
  const button = { classList: { toggle: (c, v) => v ? cls.add(c) : cls.delete(c) }, blur() {}, addEventListener: (k, f, o) => { on[k] = [f, o]; } };
  P.M = installMirror({ T: {}, m: { getCamera: () => P.cam, setCamera: (...a) => P.set.push(a) }, button, you: () => P.you, box: k => SIZE[k] || null, ground: () => 0, desk, now: () => P.t });
  P.finger = (k, id = 1) => on[k][0]({ pointerId: id }); P.frame = () => { const n = P.set.length; P.t += 16; P.M.frame(); return P.set.length > n; };
  P.key = (type, x = {}) => { let gone = false, stop = false; for (const [k, f] of [...keys]) if (k === type && !stop) f({ code: "KeyF", preventDefault() { gone = true; }, stopImmediatePropagation() { stop = true; }, ...x }); return gone && stop; }; return P; };

test("held, the view's behind you every frame. Let go, or the phone takes the finger, and it isn't touched again", () => { const P = page(false); P.M.on(true); assert.ok(!P.cls.has("off")); assert.equal(P.frame(), false); for (const end of ["pointerup", "pointercancel", "pointerleave"]) { P.finger("pointerdown"); assert.ok(P.cls.has("on")); assert.ok(P.frame() && P.frame()); near(P.set.at(-1)[3], 0); P.finger(end); assert.ok(!P.cls.has("on")); assert.equal(P.frame(), false); }
  P.finger("pointerdown", 1); P.finger("pointerdown", 2); P.finger("pointerup", 1); assert.ok(P.frame(), "the other finger still has it"); P.finger("pointerup", 2); assert.equal(P.frame(), false); });

test("no touch listener that can hold up the thumb on the Move stick, and none on a phone for keys", () => { const P = page(false); for (const [k, [, o]] of Object.entries(P.on)) if (/^(touch|pointer|gesture)/.test(k)) assert.equal(o?.passive, true, k); assert.deepEqual(P.keys.map(q => q[0]), ["blur"]); });

test("F on a keyboard, held with Shift for Boost or not. It never gets to be Sky view", () => { const P = page(); assert.equal(P.key("keydown"), false, "no game on: F is what it always was"); P.M.on(true); assert.ok(P.key("keydown")); assert.ok(P.frame()); assert.ok(P.key("keydown", { repeat: true })); P.key("keyup"); assert.equal(P.frame(), false); assert.ok(P.key("keydown", { shiftKey: true })); assert.ok(P.frame()); P.key("keyup");
  document.activeElement = { tagName: "INPUT" }; assert.equal(P.key("keydown"), false, "an f in Chat"); assert.equal(P.frame(), false); document.activeElement = null;
  // still down as the game ends: the view's back, and the key's repeats go nowhere till it's let go
  P.key("keydown"); P.M.on(false); assert.equal(P.frame(), false); assert.ok(P.cls.has("off")); assert.ok(P.key("keydown", { repeat: true })); P.key("keyup"); assert.equal(P.key("keydown"), false); });

test("the window's left with it held: it's let go of. And it takes its listeners with it", () => { const P = page(); P.M.on(true); P.key("keydown"); P.finger("pointerdown"); P.keys.find(q => q[0] === "blur")[1](); assert.equal(P.frame(), false); assert.equal(P.M.held(), false); P.M.dispose(); assert.equal(P.keys.length, 0); });

// (Ash, later that night: "police don't need look back, just the escape artist")
test("only the escape artist can see behind them, from the countdown on: caught, it's whoever caught them, and nobody once it's over", () => { let t = -5000; const of = me => newGame({ id: "g", me, ids: ["a", "b"], first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: () => null }), a = of("a"), b = of("b"), both = () => [looksBack(a, "a"), looksBack(b, "b")];
  assert.equal(a.state, "wait"); assert.deepEqual(both(), [true, false]); t = 6000; a.step(); b.step(); assert.equal(a.state, "on"); assert.deepEqual(both(), [true, false]);
  for (const g of [a, b]) g.got(["catch", "g", 1, "a", 6], "b"); assert.deepEqual([a.it(), b.it()], ["b", "b"]); assert.deepEqual(both(), [false, true]); for (const end of ["close", "done"]) { a.state = b.state = end; assert.deepEqual(both(), [false, false]); }; });

test("in the town: after the view's been put where it goes and before the names are drawn over it, in a game only", () => { const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), tag = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"); const f = app.slice(app.indexOf("function townModelFrame()")), i = ["m.setCamera(F.pos.x", "T.car?.frame()", "T.me?.frame()", "T.tag?.look?.()", "T.peers?.frame()", "T.tag?.frame()"].map(w => f.indexOf(w)); assert.ok(i.every((n, k) => n > 0 && (!k || n > i[k - 1])), String(i));
  for (const want of ["G.look = mirror.frame", "const it = looksBack(g, me()); mirror.on(it);", "const tidyUp = () => { mirror.on(false);", "mirror.dispose();"]) assert.ok(tag.includes(want), want); });
