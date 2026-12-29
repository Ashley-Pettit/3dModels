// People standing on the oval while a helicopter's brought in: the ambulance stops for them, the paramedics and whoever's signalling go round them, and you're eased out of anybody who's right where you are.
// Ash, 30 December 2026: "Fix the list known issues", one of which was "The ambulance and paramedics go straight through people standing on the oval". node --test tools/test-inverloch-oval-people.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as land from "../town3d/inverloch-landing.mjs";
import * as amb from "../town3d/inverloch-ambulance.mjs";

const OVAL = { a: 81.1, b: 58.59 }, DT = 1 / 30, text = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
// how near somebody is to the ambulance's sides (under 0: in it), and to the stretcher and the two with it
const toVan = (V, [a, b]) => { const f = [Math.sin(V.h), Math.cos(V.h)], t = Math.abs((a - V.a) * f[0] + (b - V.b) * f[1]) - amb.LONG / 2, w = Math.abs((a - V.a) * f[1] - (b - V.b) * f[0]) - amb.WIDE / 2; return Math.max(t, w); };
const toBed = (V, [a, b]) => { if (!V.bed) return 99; const f = [Math.sin(V.bed.h), Math.cos(V.bed.h)], t = Math.max(-.9, Math.min(.9, (a - V.bed.a) * f[0] + (b - V.bed.b) * f[1])); return Math.min(Math.hypot(a - V.bed.a - f[0] * t, b - V.bed.b - f[1] * t), ...V.meds.map(m => Math.hypot(a - m.a, b - m.b))); };
const heli = (a, b, up) => ({ id: "a", a, b, up, down: up < .9, turning: false, h: 0, own: true });
// a whole visit: in from the west, down in the middle, and it all gone again. people(t, C): who's standing where
function visit(people, each = () => {}, secs = 150) { const C = land.crew(OVAL); let t = 0; for (; t < secs; t += DT) { const q = t < 40 ? heli(-60 + Math.min(60, t * 2), 0, 25) : heli(0, 0, Math.max(0, 25 - (t - 40) * 8)); C.see([q], DT, null, () => true, people(t, C)); each(C, t); if (C.van.phase === "gone") break; } return { C, t }; }

test("somebody standing in the ambulance's way: it pulls up short of them, and comes on once they've moved", () => {
  const plain = visit(() => []); assert.equal(plain.C.van.phase, "gone");
  for (const at of [40, 60, 90, 120]) { const spot = amb.way(amb.IN, amb.ROAD)[at * 4].slice(0, 2); let near = 99, stopped = 0, moved = 0; const { C } = visit((t, C) => { if (stopped > 5) moved ||= t; return moved ? [] : [spot]; }, C => { if (moved) return; near = Math.min(near, toVan(C.van, spot)); if (C.van.phase === "in" && C.van.v < .05 && C.van.s > 5) stopped += DT; });
    assert.ok(near > .6 && near < 6, `${near.toFixed(1)} m short of them, ${at} m along`); assert.ok(moved > 0); assert.equal(C.van.phase, "gone", "and it all still happens"); } });

test("somebody who's gone off and left their phone there doesn't hold it up for ever: after 20 seconds it goes by at a walk", () => {
  const spot = amb.way(amb.IN, amb.ROAD)[240].slice(0, 2); let fast = 0, wait = 0; const { C, t } = visit(() => [spot], C => { const V = C.van; if (V.phase === "in" && toVan(V, spot) < 1) fast = Math.max(fast, V.v); if (V.phase === "in" && V.held && V.v < .05) wait += DT; }, 220);
  assert.ok(wait > amb.PATIENCE - 1 && wait < amb.PATIENCE + 2, `${wait.toFixed(1)} s`); assert.ok(fast > .5 && fast < 1.6, `${fast.toFixed(1)} m/s past them`); assert.equal(C.van.phase, "gone"); assert.ok(t < 200); });

test("beside it, not in front, it doesn't wait for you", () => { const L = amb.way(amb.IN, amb.ROAD), p = L[240], spot = [p[0] + Math.cos(p[2]) * 2, p[1] - Math.sin(p[2]) * 2]; let held = 0; visit(() => [spot], C => { held += C.van.held; }, 60); assert.equal(held, 0); });

test("the stretcher goes round anybody on its way over and back, and nobody jumps", () => {
  const V0 = land.crew(OVAL); let line = null; visit(() => [], C => { if (C.van.over && C.van.to && !line) line = [[C.van.a - Math.sin(C.van.h) * (amb.LONG / 2 + amb.READY), C.van.b - Math.cos(C.van.h) * (amb.LONG / 2 + amb.READY)], C.van.to.slice()]; }); assert.ok(line && V0);
  const [p, q] = line, d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; assert.ok(d > 8, `${d.toFixed(1)} m to go`);
  for (const f of [.35, .5, .65]) for (const w of [-.7, -.2, 0, .3, .8]) { const spot = [p[0] + u[0] * d * f + u[1] * w, p[1] + u[1] * d * f - u[0] * w]; let near = 99, was = null, jump = 0, trips = 0;
    const { C } = visit(() => [spot], C => { const V = C.van; near = Math.min(near, toBed(V, spot)); if (V.bed && was) jump = Math.max(jump, Math.hypot(V.bed.a - was[0], V.bed.b - was[1])); was = V.bed ? [V.bed.a, V.bed.b] : null; trips = Math.max(trips, V.trips); });
    assert.ok(near > .6, `${near.toFixed(2)} m from somebody ${f} of the way, ${w} m to the side`); assert.ok(jump < .25, `${jump.toFixed(2)} m in one go`); assert.equal(C.van.phase, "gone", "the patient's still away"); assert.equal(trips, 1); } });

test("a few people together: round the lot of them", () => { assert.equal(amb.dodge([0, 0], [0, 1], 1, []), 0); assert.equal(amb.dodge([0, 0], [0, 1], 1, [[0, 9]]), 0, "too far off yet"); assert.equal(amb.dodge([0, 0], [0, 1], -1, [[0, 4]]), 0, "behind them, going back");
  const s = amb.dodge([0, 0], [0, 1], 1, [[.2, 3]]); assert.ok(Math.abs(Math.abs(s - .2) - amb.CLEAR) < .01 && s < 0, "the nearer side"); const two = amb.dodge([0, 0], [0, 1], 1, [[-.4, 3], [.6, 3.5]]); assert.ok([-.4, .6].every(w => Math.abs(two - w) > amb.CLEAR - .02)); assert.ok(Math.abs(amb.dodge([0, 0], [0, 1], 1, [[0, 3]], .5) - amb.CLEAR) < .01, "it keeps to the side it's on"); });

test("whoever's signalling runs round people as well", () => { for (const w of [-.3, 0, .4]) { const D = land.crew(OVAL); for (let i = 0; i < 30; i++) D.see([heli(-40, 5, 25)], DT, null, null, []); const m = [D.man.a, D.man.b], to = D.at, d = Math.hypot(to[0] - m[0], to[1] - m[1]), u = [(to[0] - m[0]) / d, (to[1] - m[1]) / d], spot = [m[0] + u[0] * 12 + u[1] * w, m[1] + u[1] * 12 - u[0] * w]; let near = 99;
    for (let i = 0; i < 400; i++) { D.see([heli(-40, 5, 25)], DT, null, null, [spot]); near = Math.min(near, Math.hypot(D.man.a - spot[0], D.man.b - spot[1])); } assert.ok(near > .6, `${near.toFixed(2)} m`); assert.ok(Math.hypot(D.man.a - D.at[0], D.man.b - D.at[1]) < 1, "and gets there"); } });

test("you're eased out of anybody who comes right up to you, by the shortest way, and left alone otherwise", () => {
  const C = land.crew(OVAL); assert.deepEqual(C.aside(0, 0), [0, 0]); let done = 0, me = [2.4, .3]; visit(() => [me], (C, t) => { const [x, y] = C.aside(...me), d = Math.hypot(x, y); if (d) { done++; me = [me[0] + x, me[1] + y]; } assert.ok(toBed(C.van, me) > .55, `${toBed(C.van, me).toFixed(2)} at ${t.toFixed(1)}`); }); assert.ok(done > 0, "they did come to you, beside the helicopter's door"); assert.ok(Math.hypot(me[0] - 2.4, me[1] - .3) < 3, "and you're still about where you were");
  const V = amb.crew(); V.phase = "in"; const f = [Math.sin(V.h), Math.cos(V.h)], in1 = amb.aside(V, V.a + f[1] * .7, V.b - f[0] * .7), at = [V.a + f[1] * .7 + in1[0], V.b - f[0] * .7 + in1[1]]; assert.ok(toVan(V, at) > .25 && Math.hypot(...in1) < .7); V.phase = "away"; assert.deepEqual(amb.aside(V, V.a, V.b), [0, 0], "stopped where it waits, it's solid already"); });

test("each person's own phone says where they are, and only people on their feet count", () => { const P = text("town3d/inverloch-players.mjs"), app = text("app.html"); assert.match(P, /!q\.bot && !q\.high && !q\.free && \/\^\(walk\|builder\|chef\|sesp\)\$\//); assert.match(P, /if \(globalThis\.anOnFoot\?\.\(\)\) \{ const v = P\.fly/); assert.match(app, /if \(T\.walk && !T\.car\?\.in && !F\.home && !T\.tween\) T\.players\?\.ease\?\.\(F\.pos\);/); });
