// Escape Artist: no Turn left, Drive for me or Turn right while there's a game on (Ash, 31 December 2026: "Hide these 3 btns during escape artist"): node --test tools/test-inverloch-escape-drive-for-me.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), from = a => { const i = app.indexOf(a); assert.ok(i > 0, a); return i; };
const keys = app.slice(from("    const ezNone = () =>"), from("    ezGo.onclick = e =>")), rules = app.slice(from("    C.tagRules = (on, high = 0) =>"), from("    // you're the police, in a car that isn't your police car"));
// a car, with the code for the three keys and for a game starting and ending
const drive = (kind = "car", touch = false) => { const W = vm.runInNewContext(`const C = {}, T = { roadsAll: [1] }, names = new Set(), log = [], document = { body: { classList: { contains: c => names.has(c) } } }, touch = ${touch};
  let veh = "car", car = {}, held = null, auto = null, keysKind = "${kind}"; const autoPin = () => {}, ezShow = () => {}, gmDesk = () => false, toast = s => log.push(s), autoEnd = () => { auto = null; }, showKeys = k => log.push("keys " + k), cruise = turn => { auto = { cruise: true, turn, done: false }; return true; };
  ${keys} ${rules} ({ C, names, log, get auto() { return auto; } })`); return W; };

test("the three buttons are hidden by the game's own name on the page, as they are in a race, and by nothing else new", () => {
  assert.match(app, /body\.bstown:is\(\.bsracing, \.bstag\) \.bs-fly-x\.bs-ez \{ display: none !important; \}/); });

test("G, < and > do nothing in a game, and it's as it was before and after", () => { const W = drive();
  W.C.autoGo(); assert.ok(W.auto); W.C.autoGo(); assert.ok(W.auto.done); W.C.tagRules(true, 200);
  for (const go of [() => W.C.autoGo(), () => W.C.autoTurn(1), () => W.C.autoTurn(-1)]) { assert.equal(go(), true, "used up, so no other key gets it"); assert.equal(W.auto, null); }
  W.names.add("bstag"); W.C.tagRules(false); W.C.autoGo(); assert.equal(W.auto, null, "the winners are still up"); W.names.delete("bstag"); W.C.autoTurn(-1); assert.equal(W.auto.turn, -1); });

test("a car that's driving itself stops as the game starts", () => { const W = drive(); W.C.autoGo(); assert.ok(W.auto); W.C.tagRules(true, 200); assert.equal(W.auto, null); assert.equal(W.C.tagHigh, 200); });

test("the list of controls is redrawn as a game starts and ends, in a car on a computer only, and hasn't the three in it", () => { const seen = (kind, touch) => { const W = drive(kind, touch); W.C.tagRules(true, 200); W.C.tagRules(true, 200); W.C.tagRules(false); return [...W.log]; };
  assert.deepEqual(seen("car"), ["keys car", "keys car"]); assert.deepEqual(seen("walk"), []); assert.deepEqual(seen("car", true), []);
  assert.ok(app.includes(': C.tagOn ? [] : [[["G"], "Drive for me, and stop"], [["<", ">"], "The next left, the next right"]]')); });
