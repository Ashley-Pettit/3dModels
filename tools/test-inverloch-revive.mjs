// The Dino fight: bringing back a ghost by standing near them for 5 seconds (townRevive in app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), at = app.indexOf("  const RES_S = "), end = app.indexOf("\n  // a ghost, for a player", at);
assert.ok(at > 0 && end > at, "townRevive isn't where it was in app.html");
const { townRevive, RES_S, RES_NEAR, RES_KEEP, RES_CAR } = new Function(app.slice(at, end) + "\nreturn { townRevive, RES_S, RES_NEAR, RES_KEEP, RES_CAR };")();
const me = { x: 10, y: 2, z: 10 }, foot = () => RES_NEAR, who = (x, z = 10, y = 2, id = "a") => ({ id, name: id, x, y, z });
// n seconds of looks, 60 a second, from t; the last one back
const run = (R, list, t, secs, reach = foot) => { let r = null, n = Math.round(secs * 60); for (let i = 0; i <= n; i++) { r = R.look(me, list, t + i * 1000 / 60, reach); if (r?.done) return { ...r, at: i / 60 }; } return r; };

test("5 seconds near them brings them back, and not before", () => {
  assert.equal(RES_S, 5);
  const r = run(townRevive(), [who(12)], 1000, 6); assert.ok(r.done); assert.ok(Math.abs(r.at - 5) < 0.05, `took ${r.at} s`);
  assert.ok(!run(townRevive(), [who(12)], 1000, 4.9).done);
});

test("too far off, or up in the air, does nothing", () => {
  assert.equal(run(townRevive(), [who(10 + RES_NEAR + 0.1)], 0, 6), null);
  assert.equal(run(townRevive(), [who(11, 10, 20)], 0, 6), null);
  assert.equal(run(townRevive(), [], 0, 6), null);
});

test("a car can be a car's length off", () => {
  assert.ok(run(townRevive(), [who(10 + RES_CAR - 0.2)], 0, 6, () => RES_CAR).done);
});

test("walking off starts it again; a step back, or a blink, doesn't", () => {
  const R = townRevive(); assert.ok(run(R, [who(12)], 0, 3)); assert.equal(run(R, [who(30)], 3000, 1), null);
  const r = run(R, [who(12)], 4000, 4); assert.ok(!r.done && r.left > 0.9);
  const S = townRevive(); run(S, [who(12)], 0, 3); assert.ok(run(S, [], 3000, 0.4)); assert.ok(run(S, [who(10 + RES_NEAR + RES_KEEP - 0.1)], 3400, 2).done);
});

test("never done while they're out of sight", () => {
  const R = townRevive(); run(R, [who(12)], 0, 4.8); assert.ok(!run(R, [], 4800, 0.45)?.done);
});

test("a second friend coming nearer doesn't start it again", () => {
  const R = townRevive(); run(R, [who(12.5)], 0, 3); const r = run(R, [who(10.5, 10, 2, "b"), who(12.5)], 3000, 3); assert.ok(r.done && r.by.id === "a" && r.at < 2.1);
  const S = townRevive(); run(S, [who(12.5)], 0, 3); assert.ok(run(S, [who(10.5, 10, 2, "b")], 3000, 3).at < 2.1);  // (and if the first goes, the other carries on)
});

test("in and out of the fight are numbered, so a late copy can't undo a rescue", () => {
  assert.ok(!/rexSend\(\["out", rexFid\]/.test(app)); assert.ok(!/rexSend\(\["join", (?:rexFid|fid), [^\]]*(?:me0|16\))\]/.test(app));
});
