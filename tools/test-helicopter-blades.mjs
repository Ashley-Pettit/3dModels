// The helicopter's Engine stop and Engine start, Blades off and on at first (Ash, 29 December 2026: "in the helicopter I want a way to be able to turn the blades off"): node --test tools/test-helicopter-blades.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), line = a => { const i = app.indexOf(a); assert.ok(i > 0, a); return app.slice(i, app.indexOf("\n", i)); };
const townRotor = Function(line("  const townRotor = ") + "\nreturn townRotor;")(), run = (v, off, secs, fps = 60) => { for (let i = 0; i < secs * fps; i++) v = townRotor(v, off, 1 / fps); return v; };

test("switched off, they slow for a few seconds and stop dead. Switched on, they're up to speed about as soon as they always were", () => {
  assert.ok(run(1, true, 1) > .55, "no sudden stop"); assert.ok(run(1, true, 3) > .2 && run(1, true, 3.6) < .2, "the blur gives way to the blades at about 3.3 s"); assert.ok(run(1, true, 5) > 0); assert.equal(run(1, true, 6), 0);
  for (const fps of [10, 30, 120]) assert.equal(run(1, true, 6.5, fps), 0, `${fps} frames a second`); assert.equal(townRotor(0, true, .1), 0);
  assert.ok(run(0, false, 1.6) < .8 && run(0, false, 2) > .8, "enough to lift off in under two seconds"); assert.ok(run(0, false, 30) <= 1); });

// the button, as it's written, with a helicopter of ours
const part = () => { const a = app.indexOf('    const bladeBtn = document.createElement("button");'), b = app.indexOf('    const flipBtn = $("bsFlipBtn")', a); assert.ok(a > 0 && b > a); return app.slice(a, b); };
const cockpit = (P, { veh = "plane", held = null, rexRole = "", tagOn = false, near = false } = {}) => { const said = [], on = {}, btn = { dataset: {}, classList: { toggle: (k, v) => { btn[k] = v; } }, setAttribute() {}, addEventListener: (k, f, o) => { on[k] = [f, o]; } }, C = { tagOn };
  const almost = line("  const almostDown = "); Function("P", "C", "said", "btn", "veh", "held", "rexRole", "near", `const plane = P, T = { players: { near: () => near } }, LIFT = 20, BS_PASSIVE = true, document = { createElement: () => btn }, $ = () => null, toast = (...a) => said.push(a);\n${almost}\n${part()}\nbladeSay();`)(P, C, said, btn, veh, held, rexRole, near);
  return { C, said, btn, on, press: () => on.pointerdown[0]({ preventDefault() {}, stopPropagation() {} }) }; };

test("down, the button stops them and says how to start them, and stops an Autodrive that was about to lift off", () => {
  const P = { heli: true, off: false, air: false, v: 0, ap: {} }, K = cockpit(P); assert.equal(K.btn.textContent, "Engine stop"); K.press(); assert.deepEqual([P.off, P.ap, K.btn.textContent, K.btn.on], [true, null, "Engine start", true]); K.press(); assert.deepEqual([P.off, K.btn.textContent, K.btn.on], [false, "Engine stop", false]);
  assert.deepEqual(K.said, [], "no note: the button says it (Ash doesn't want notes that aren't critical)"); assert.deepEqual(K.on.pointerdown[1], { passive: true }); });

test("up in the air they stay on, and it says why. Nearly down, or sitting on a roof, is near enough", () => {
  const up = { heli: true, air: true, high: 40, v: 0 }, K = cockpit(up); K.press(); assert.ok(!up.off); assert.match(K.said[0][0], /^Land first/); assert.equal(K.said[0][2], true, "forced, or it never shows in Explore");
  for (const [high, v, off] of [[0, 0, true], [4, 3, true], [4, 30, false], [undefined, 0, false]]) { const P = { heli: true, air: true, high, v }; cockpit(P).press(); assert.equal(!!P.off, off, `${high} m up at ${v} m/s`); } });

test("with one of the paramedics near it on the footy oval they won't start, and it says why, however you try (Ash, 29 December 2026: \"If they are near the helicopter state turning on the blades would be unsafe\")", () => {
  const P = { heli: true, off: true, air: false, v: 0, x: 0, z: 0 }, K = cockpit(P, { near: true }); K.press(); assert.equal(P.off, true); assert.match(K.said[0][0], /unsafe/); assert.equal(K.said[0][2], true, "forced, or it never shows"); K.press(); assert.equal(K.said.length, 2, "each time you press it"); K.C.bladeKey(false); assert.equal(P.off, true); assert.equal(K.said.length, 3);
  const on = { heli: true, off: false, air: false, v: 0 }; cockpit(on, { near: true }).press(); assert.equal(on.off, true, "off is always fine"); const game = { heli: true, off: true, air: false, v: 0 }; cockpit(game, { near: true, tagOn: true }).press(); assert.equal(game.off, false, "not in Escape Artist"); assert.match(app, /if \(unsafe\(\)\) plane\.off = plane\.hush = true;/); });

test("R does it on a computer, and in a helicopter nothing else: not held down, not in the boss fight or Escape Artist, which have no button for it", () => {
  const P = { heli: true, off: false, air: false, v: 0 }; assert.equal(cockpit(P).C.bladeKey(false), true); assert.equal(P.off, true); assert.equal(cockpit(P).C.bladeKey(true), true); assert.equal(P.off, true);
  for (const o of [{ rexRole: "host" }, { tagOn: true }]) { assert.equal(cockpit(P, o).C.bladeKey(false), true); assert.equal(P.off, true); }
  assert.equal(cockpit({ heli: false }).C.bladeKey(false), false); assert.equal(cockpit(P, { veh: "car" }).C.bladeKey(false), false); assert.equal(cockpit(P, { held: {} }).C.bladeKey(false), false, "up in Sky view R is the view's");
  assert.ok(app.indexOf("car?.bladeKey?.(e.repeat)") > app.indexOf("tag?.sky?.()") && app.indexOf("car?.bladeKey?.(e.repeat)") < app.indexOf('if (e.code === "KeyR") { if (F.hot?.r)')); assert.match(app, /body\.bsboss \.bs-fly-x\.bs-blades, body\.bstag \.bs-fly-x\.bs-blades \{ display: none; \}/); });

test("with them off nothing moves it or turns it, going up or Autodrive starts them, and the sound goes with them", () => {
  const fly = app.slice(app.indexOf("        if (P.heli) {  // the helicopter: the rotor spins up"), app.indexOf("        // the golden plane's 360, as the golden helicopter's 180 above"));
  assert.match(fly, /if \(P\.off && \(climb > 0\.05 \|\| P\.ap\)\) bladesOff\(false\); if \(P\.off\) thr = str = 0;/); assert.match(fly, /up = !P\.off && P\.spin > 0\.8/); assert.match(fly, /boostOn = P\.air && !P\.off &&/); assert.match(fly, /P\.hush \? Math\.min\(1, P\.spin \/ 0\.6\) : 1\)/);
  assert.match(line("      set(rev, load, speed, boost, skid, on = 1) {") && app, /\* \(eng\.heli \? on : up\)\)/); });

test("it's there from getting in to getting out, never coming or going under a thumb, and each time you get in they're on", () => {
  assert.match(app, /bladeBtn\.hidden = !\(veh === "plane" && plane\.heli\);/); assert.equal(app.match(/bladeBtn\.hidden = /g).length, 3, "made hidden, getting in, getting out"); assert.match(app, /plane\.off = plane\.hush = false;/); assert.match(line("  const RIDE_BTNS = "), /\.bs-blades/); assert.match(app, /bladeBtn\.remove\(\);/); });

test("everyone else sees them stop, whoever swaps into the seat gets them as they are, and an older copy of the app takes no notice", () => {
  assert.match(app, /\| \(plane\.off \? 64 : 0\)/); assert.match(app, /still: !!\(\(\+a\[7\] \|\| 0\) & 64\)/); assert.match(app, /W\.v = townRotor\(W\.v, q\.b\.still, sec\);/); assert.match(app, /off: air && !!o\.off,/); assert.match(app, /if \(obj\.heli && d\.off\) bladesOff\(true\);/); });

test("New to check has it in all three towns, beside a helicopter", () => { const at = { INV_NEW: [-261, -475.5], MOO_NEW: [-464, -1533], LOGAN_NEW: [5842.3, -12977.7] }; for (const [k, [x, z]] of Object.entries(at)) { const m = app.slice(app.indexOf(`const ${k} = [`)).match(/\["Stop the helicopter's engine", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(Number); assert.ok(Math.hypot(m[0] - x, m[1] - z) < 8, k); assert.ok(Math.abs(Math.atan2(m[0] - x, m[1] - z) - m[2]) < .03, `${k} looks at it`); } });
