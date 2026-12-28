// How far the view turns on a click or tap to walk (Ash, 28 December 2026: "Pivot appears to be oversteering in Inverloch, particularly on desktop, particularly potentially on
// widescreen. In middle 40% no pivot up from 30. Dial down the autopilot, no mobile changes"). The app's own sums, out of app.html
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { goGain, goTurn, goDash, GO_FAR, goFace, goYaw, goEase, goSwing } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${between("  const GO_TURN = 1.2", "  // on foot where a town makes its walls solid")} return { goGain, goTurn, goDash, GO_FAR, goFace, goYaw, goEase, goSwing };`)();
const D = 180 / Math.PI, FOV = 60, sides = Array.from({ length: 101 }, (_, i) => i / 100);
// a click this far out to the side (0 the middle, 1 the edge) of a screen this wide for its height: how far round that spot is, and how far the view turns
const click = (side, wide, mouse) => { const t = Math.atan(side * Math.tan(FOV / 2 / D) * wide); return { spot: t * D, turned: goTurn(t, goGain(side, mouse), mouse) * D }; };

test("a finger's turn is what it was: none in the middle 30%, then up to 2.925 times the way you tapped", () => {
  const was = side => side <= 0.3 ? 0 : 1.95 * 1.5 * Math.sqrt((Math.min(side, 1) - 0.3) / 0.7);
  for (const s of sides) { assert.equal(goGain(s, false), was(s)); for (const t of [0.05, 0.26, 0.9, 1.6]) for (const k of [1, -1]) assert.equal(goTurn(k * t, was(s), false), Math.min(Math.PI, Math.max(-Math.PI, k * t * was(s)))); }
});
test("with a mouse, the slow turn as you go is only outside the middle 40%, on any screen", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) for (const s of sides) { const { turned } = click(s, wide, true); if (s <= 0.4) assert.equal(turned, 0, `${s}`); else assert.ok(turned > 0, `${s}`); }
});
test("with a mouse, more the nearer the edge, and never more than 10 degrees past what you clicked", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) { let last = 0; for (const s of sides) { const { spot, turned } = click(s, wide, true); assert.ok(turned >= last && turned <= spot + 10.001, `${s} on ${wide}: ${turned} for ${spot}`); last = turned; }
    const edge = click(1, wide, true); assert.ok(edge.turned > edge.spot + 5, "at the edge, a bit past it"); }
});
// (Ash, that night, asked if a click outside the middle should face the spot at least, as one in the middle does: "Yes")
test("outside the middle, a mouse's click always ends facing the spot, or a bit past it", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) for (const s of sides.filter(s => s > 0.4)) { const { spot, turned } = click(s, wide, true); assert.ok(turned > spot - 1e-9 && turned <= spot + 10.001, `${s} on ${wide}: ${turned} for ${spot}`); }
});
test("left is as right, and a spot behind you is never more than half way round", () => {
  for (const mouse of [true, false]) for (const t of [0.4, 1.2, 3.1]) { assert.equal(goTurn(-t, 1.3, mouse), -goTurn(t, 1.3, mouse)); assert.ok(goTurn(t, 2.9, mouse) <= Math.PI); }
});
// (Ash, the same day: "Regarding auto walking. If I click far into the distance, plz auto sprint")
// (and "sprint is a little bit too fast": it was half as fast again)
test("a click a long way off is 30% faster, and back to the walk before you get there", () => {
  assert.equal(GO_FAR, 30); for (const d of [10, 30, 200]) assert.equal(goDash(d), 1.3); for (const d of [0, 0.5, 1.5, 3]) assert.equal(goDash(d), 1); let last = 1; for (let d = 3; d <= 10; d += 0.25) { assert.ok(goDash(d) >= last); last = goDash(d); }
  assert.ok(app.includes("G.far = !!G.mouse && gd >= GO_FAR;"), "a mouse's click only"); assert.ok(/const dash = G\.far && [^;]*!BS\.town\?\.tag\?\.active\?\.\(\) \? goDash\(gd\) : 1;/.test(app), "and not in Escape Artist");
});
// (and that night: "In the middle 40%, do an immediate rotate then walk or sprint there")
// (then: "maybe the word immediately was wrong, do a very fast rotate, check that it feels nice, make changes accordingly")
test("a mouse's click in the middle: a very fast turn to face the spot itself, that starts and stops gently; anything else turns as it did", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) for (const s of sides.filter(s => s <= 0.4)) for (const k of [1, -1]) { const t = k * Math.atan(s * Math.tan(FOV / 2 / D) * wide), Q = { y0: 1, ...goFace(t, goGain(s, true), true, true) };
    assert.equal(Q.turn, t); assert.ok(Q.secs >= 0.18 && Q.secs < 0.36, `${s} on ${wide}: ${Q.secs} s`); assert.equal(goYaw(Q, 0), 1); assert.ok(Math.abs(goYaw(Q, 1) - 1 - t) < 1e-12);
    // (60 frames a second: how far the view turns in each, in degrees)
    const at = i => k * goYaw(Q, Math.min(1, i / 60 / Q.secs)) * D, step = Array.from({ length: Math.ceil(Q.secs * 60) }, (_, i) => at(i + 1) - at(i)), most = Math.max(...step);
    assert.ok(step.every(d => d >= -1e-9) && most < 3, `${s} on ${wide}: ${most}`); if (s > 0.1) assert.ok(step[0] < most * 0.65 && step.at(-1) < most * 0.35, "gently in, and gently out"); }
  for (const mouse of [true, false]) { const Q = { y0: 1, ...goFace(0.5, 1.2, mouse, false) }; assert.equal(Q.secs, undefined); assert.equal(Q.turn, goTurn(0.5, 1.2, mouse)); for (const p of [0, 0.2, 0.7, 1]) assert.equal(goYaw(Q, p), 1 + Q.turn * goEase(p)); }
  assert.ok(app.includes("mid = mouse && side <= GO_MID_MOUSE;"), "never a finger's tap"); assert.ok(/via, look: hit\.look, [^}]*mouse, gain \}/.test(app), "nor a walk round a house's corners, which turns the view its own way");
});
test("clicked again part way round, the turn carries on from the speed it was going, and never past the spot", () => {
  assert.ok(app.includes("G.m = bsClamp((F.goV || 0) * G.secs / (G.turn || 1e-6), -1, 1.6);")); const ps = Array.from({ length: 201 }, (_, i) => i / 200);
  for (const m of [0, 0.5, 1, 1.6]) { let last = 0; for (const p of ps) { const y = goSwing(p, m); assert.ok(y >= last - 1e-9 && y <= 1 + 1e-9, `${m} at ${p}: ${y}`); last = y; } assert.ok(Math.abs(goSwing(1e-6, m) / 1e-6 - m) < 0.01, "from the speed it had"); }
  for (const p of ps) assert.ok(goSwing(p, -1) > -0.02, "turning the other way, it's hardly carried on the wrong way at all"); assert.equal(goSwing(1, -1), 1);
});
// (Ash, the same night: "there is a bug with click to walk, it's not walking exactly where i click, feels like maybe is trying to drive like a car")
const { goSpot } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${between("  const GO_TURN = 1.2", "  // on foot where a town makes its walls solid")} return { goSpot };`)(), { invCivicCollision } = await import("../src/explore/collision.mjs");
const EYE = 1.9, me = { x: 0, y: EYE, z: 0 }, aim = (x, y, z, from = me) => { const d = [x - from.x, y - from.y, z - from.z], l = Math.hypot(...d); return { ...from, dx: d[0] / l, dy: d[1] / l, dz: d[2] / l }; }, off = (p, x, z) => Math.hypot(p.x - x, p.z - z), flat = () => 0, town = (...boxes) => { const G = invCivicCollision((x, z) => [x, z], () => false); for (const [x, z, w, l, car] of boxes) { const B = G.box(x, z, 0, w, l); if (car) B.car = true; } return G; };
test("you're sent to the spot you clicked on the paving, to the centimetre, near or far", () => {
  const pave = () => 0.3; for (const d of [1.5, 4, 11, 24, 37, 80]) for (const a of [0, 0.7, 2.5, 4.4]) { const x = Math.sin(a) * d, z = Math.cos(a) * d, { ground, wall } = goSpot(aim(x, 0.3, z), me, { stand: pave, bare: flat }); assert.ok(off(ground, x, z) < 0.02, `${d} m off, out by ${off(ground, x, z).toFixed(3)}`); assert.equal(wall, null); }
  // (as it was: the bare ground under it)
  const was = goSpot(aim(0, 0.3, 24), me, { stand: flat }).ground; assert.ok(off(was, 0, 24) > 4, "a fifth too far");
  // up a kerb and down a step: whichever you clicked
  const kerb = (x, z) => z > 10 ? 0.15 : 0; assert.ok(off(goSpot(aim(0, 0, 9), me, { stand: kerb }).ground, 0, 9) < 0.02); assert.ok(off(goSpot(aim(1, 0.15, 14), me, { stand: kerb }).ground, 1, 14) < 0.02); assert.equal(goSpot(aim(0, 3, 10), me, { stand: flat }).ground, null, "the sky isn't anywhere"); });
test("a click on a house takes you to its wall, wherever on it you click, and never through it", () => {
  const grid = town([0, 15, 12, 10]); for (const [x, y] of [[0, 0.4], [3, 1.2], [-4, 2.4], [2, 5]]) { const { wall } = goSpot(aim(x, y, 10), me, { stand: flat, grid }); assert.ok(wall && Math.abs(wall.z - 9.55) < 0.1 && Math.abs(wall.x - x * 0.955) < 0.2, `${x}, ${y}: ${JSON.stringify(wall)}`); }
  const past = goSpot(aim(21, 0, 30), me, { stand: flat, grid }); assert.equal(past.wall, null, "beside it, to the ground behind"); assert.ok(off(past.ground, 21, 30) < 0.02); });
test("a fence: clicked on, you go up to it. Seen over with a way round, you carry on", () => {
  const long = town([0, 8, 40, 0.1]), end = town([-5.2, 8, 10, 0.1]); assert.ok(Math.abs(goSpot(aim(0, 0.6, 8), me, { stand: flat, grid: long }).wall.z - 7.5) < 0.1);
  assert.ok(goSpot(aim(0, 0, 30), me, { stand: flat, grid: long }).wall, "over a long one: there's no way through, so up to it"); assert.equal(goSpot(aim(0, 0, 30), me, { stand: flat, grid: end }).wall, null, "past the end of one"); assert.equal(goSpot(aim(0, 0, 6), me, { stand: flat, grid: long }).wall, null, "short of it"); });
test("a parked car: up beside it, or over it to the ground behind", () => { const grid = town([0, 10, 1.8, 4.4, true]); assert.ok(Math.abs(goSpot(aim(0, 0.8, 7.8), me, { stand: flat, grid }).wall.z - 7.35) < 0.1); assert.equal(goSpot(aim(0, 1.6, 7.8), me, { stand: flat, grid }).wall, null); });
test("a tree's trunk, a wall you're up against or a house behind the camera aren't in the way", () => {
  const G = invCivicCollision((x, z) => [x, z], () => false); G.plant(0, 6, 0.4); assert.equal(goSpot(aim(0, 0, 20), me, { stand: flat, grid: G }).wall, null); assert.equal(goSpot(aim(0, 0, 20), me, { stand: flat, grid: town([0, 0, 6, 6]) }).wall, null, "inside something: out you go");
  // zoomed out: the eye's 12 m behind you, on the other side of a house
  const eye = { x: 0, y: 6, z: -12 }; const { ground, wall } = goSpot(aim(0, 0, 9, eye), me, { stand: flat, grid: town([0, -7, 8, 6]) }); assert.equal(wall, null); assert.ok(off(ground, 0, 9) < 0.02); });
test("the first thing a line meets, the nearest of several, from any side", () => { const G = town([0, 10, 4, 2], [0, 20, 4, 2]), any = () => true; assert.ok(Math.abs(G.trace(0, 0, 0, 40, any).t * 40 - 9) < 1e-9); assert.ok(Math.abs(G.trace(0, 40, 0, 0, any).t * 40 - 19) < 1e-9); assert.equal(G.trace(5, 0, 5, 40, any), null); assert.ok(Math.abs(G.trace(0, 0, 0, 40, (B, t) => t > .3).t * 40 - 19) < 1e-9, "one that doesn't count is passed over"); assert.equal(G.trace(0, 0, 0, 5, any), null, "too short to get there"); });
