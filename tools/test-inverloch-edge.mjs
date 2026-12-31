// Just before the edge of Inverloch you're turned right round, on foot and in anything you drive or fly, and not in Sky view (app.html's bsTurnBack). Ash, 31 December 2026: "If I reach the end of the model, make me do a 180 just before"
import fs from "node:fs"; import test from "node:test"; import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf('  const LEAVING = "'), j = app.indexOf("  // stuck on foot (see bsFlyTick)", i); assert.ok(i > 0 && j > i);
const { LEAVING, bsTurnBack } = new Function(app.slice(i, j) + "; return { LEAVING, bsTurnBack };")(), LIM = [-1000, 1000, -500, 500], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// something going along at v, h radians round from +z (as a car's), for t seconds: where it got to, the nearest it came to the edge, how many times it was turned, and which way it ends up facing
const go = ({ x = 0, z = 0, h = 0, v, secs = 0.7, t = 8, fps = 60, back = false }) => { const S = {}; let near = Infinity, turns = 0, dt = 1 / fps; for (let k = 0; k < t * fps; k++) { x += Math.sin(h) * v * dt; z += Math.cos(h) * v * dt; near = Math.min(near, x - LIM[0], LIM[1] - x, z - LIM[2], LIM[3] - z); h += bsTurnBack(S, x, z, LIM, dt, secs); if (S.now) turns++; } return { x, z, h: wrap(h), near, turns }; };

test("walking, driving or flying at any side: round before the edge, once, and back the way you came", () => {
  for (const [v, secs] of [[1.4, 0.55], [5.5, 0.55], [14.3, 0.55], [20, 0.7], [45, 0.7], [90, 1], [-6, 0.7]]) for (const [x, z, h] of [[980 - Math.abs(v), 0, Math.PI / 2], [-980 + Math.abs(v), 0, -Math.PI / 2], [0, 480 - Math.abs(v), 0], [0, -480 + Math.abs(v), Math.PI]]) for (const fps of [60, 25]) {
    const h0 = v < 0 ? h + Math.PI : h, r = go({ x, z, h: h0, v, secs, fps, t: 40 / Math.abs(v) + 3 }); assert.equal(r.turns, 1, `${v} ${h}`); assert.ok(r.near > 0.5, `${v} m/s came to ${r.near.toFixed(1)} m`); assert.ok(r.near < 5 + Math.abs(v) * secs, `${v} m/s was turned at ${r.near.toFixed(1)} m, too soon`);
    assert.ok(Math.abs(Math.abs(wrap(r.h - h0)) - Math.PI) < 1e-6, "right round, to the last bit"); } });

test("at a slant it goes round by the side the town's on", () => { for (const a of [0.5, 1, 2.1, 2.6]) { const S = {}; let x = 990, z = 0, h = a, w = null; for (let k = 0; k < 60; k++) { x += Math.sin(h) * 10 / 60; z += Math.cos(h) * 10 / 60; const d = bsTurnBack(S, x, z, LIM, 1 / 60, 0.7); h += d; if (S.p > 0.5 && w == null) w = h; } assert.ok(Math.sin(w) < Math.sin(a), `${a}: half way round it's further from the edge, not nearer`); } });

test("nothing happens out in the town, beside the edge, standing at it, coming away from it, or as you're put somewhere else", () => {
  assert.equal(go({ v: 30, t: 10 }).turns, 0); assert.equal(go({ x: 998, z: -300, h: 0, v: 10, t: 30 }).turns, 0, "along it"); assert.equal(go({ x: 999.9, v: 0 }).turns, 0); assert.equal(go({ x: 999.9, h: -Math.PI / 2, v: 10 }).turns, 0);
  const S = {}; bsTurnBack(S, 0, 0, LIM, 1 / 60, 0.7); assert.equal(bsTurnBack(S, 999, 0, LIM, 1 / 60, 0.7), 0); assert.equal(S.now, false); });

test("what it says, and where it's used: on foot and in a vehicle, in Inverloch, and not from above or as somebody's passenger", () => { assert.equal(LEAVING, "Why would you ever want to leave Inverloch?"); assert.equal(app.split("bsTurnBack(S,").length, 4);
  assert.ok(app.includes('if (F.walk && !pin && BS.town?.cfg?.place === "inv" && !BS.town.tween) { const S = F.turnBack ||= {}')); assert.ok(app.includes('if (veh !== "ride" && T.cfg?.place === "inv" && !trk')); assert.equal(app.split("toast(LEAVING, 3200, true)").length, 3); });
