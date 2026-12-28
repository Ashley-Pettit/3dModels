// How far the view turns on a click or tap to walk (Ash, 28 December 2026: "Pivot appears to be oversteering in Inverloch, particularly on desktop, particularly potentially on
// widescreen. In middle 40% no pivot up from 30. Dial down the autopilot, no mobile changes"). The app's own sums, out of app.html
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { goGain, goTurn, goDash, GO_FAR, goFace, goYaw, goEase } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${between("  const GO_TURN = 1.2", "  // on foot where a town makes its walls solid")} return { goGain, goTurn, goDash, GO_FAR, goFace, goYaw, goEase };`)();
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
test("left is as right, and a spot behind you is never more than half way round", () => {
  for (const mouse of [true, false]) for (const t of [0.4, 1.2, 3.1]) { assert.equal(goTurn(-t, 1.3, mouse), -goTurn(t, 1.3, mouse)); assert.ok(goTurn(t, 2.9, mouse) <= Math.PI); }
});
// (Ash, the same day: "Regarding auto walking. If I click far into the distance, plz auto sprint")
test("a click a long way off is half as fast again, and back to the walk before you get there", () => {
  assert.equal(GO_FAR, 30); for (const d of [10, 30, 200]) assert.equal(goDash(d), 1.5); for (const d of [0, 0.5, 1.5, 3]) assert.equal(goDash(d), 1); let last = 1; for (let d = 3; d <= 10; d += 0.25) { assert.ok(goDash(d) >= last); last = goDash(d); }
  assert.ok(app.includes("G.far = !!G.mouse && gd >= GO_FAR;"), "a mouse's click only"); assert.ok(/const dash = G\.far && [^;]*!BS\.town\?\.tag\?\.active\?\.\(\) \? goDash\(gd\) : 1;/.test(app), "and not in Escape Artist");
});
// (and that night: "In the middle 40%, do an immediate rotate then walk or sprint there")
test("a mouse's click in the middle faces the spot itself, at once; anything else turns as it did", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) for (const s of sides.filter(s => s <= 0.4)) for (const k of [1, -1]) { const t = k * Math.atan(s * Math.tan(FOV / 2 / D) * wide), Q = { y0: 1, ...goFace(t, goGain(s, true), true, true) };
    assert.equal(Q.turn, t); assert.ok(Q.secs > 0 && Q.secs < 0.15, `${s} on ${wide}: ${Q.secs} s`); assert.equal(goYaw(Q, 1), 1 + t); assert.ok(Math.abs(goYaw(Q, 0.5) - (1 + t / 2)) < 1e-12); }
  for (const mouse of [true, false]) { const Q = { y0: 1, ...goFace(0.5, 1.2, mouse, false) }; assert.equal(Q.secs, undefined); assert.equal(Q.turn, goTurn(0.5, 1.2, mouse)); for (const p of [0, 0.2, 0.7, 1]) assert.equal(goYaw(Q, p), 1 + Q.turn * goEase(p)); }
  assert.ok(app.includes("mid = mouse && side <= GO_MID_MOUSE;"), "never a finger's tap"); assert.ok(/via, look: hit\.look, [^}]*mouse, gain \}/.test(app), "nor a walk round a house's corners, which turns the view its own way");
});
