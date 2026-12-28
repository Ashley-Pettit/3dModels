// How far the view turns on a click or tap to walk (Ash, 28 December 2026: "Pivot appears to be oversteering in Inverloch, particularly on desktop, particularly potentially on
// widescreen. In middle 40% no pivot up from 30. Dial down the autopilot, no mobile changes"). The app's own sums, out of app.html
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { goGain, goTurn } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${between("  const GO_TURN = 1.2", "  // on foot where a town makes its walls solid")} return { goGain, goTurn };`)();
const D = 180 / Math.PI, FOV = 60, sides = Array.from({ length: 101 }, (_, i) => i / 100);
// a click this far out to the side (0 the middle, 1 the edge) of a screen this wide for its height: how far round that spot is, and how far the view turns
const click = (side, wide, mouse) => { const t = Math.atan(side * Math.tan(FOV / 2 / D) * wide); return { spot: t * D, turned: goTurn(t, goGain(side, mouse), mouse) * D }; };

test("a finger's turn is what it was: none in the middle 30%, then up to 2.925 times the way you tapped", () => {
  const was = side => side <= 0.3 ? 0 : 1.95 * 1.5 * Math.sqrt((Math.min(side, 1) - 0.3) / 0.7);
  for (const s of sides) { assert.equal(goGain(s, false), was(s)); for (const t of [0.05, 0.26, 0.9, 1.6]) for (const k of [1, -1]) assert.equal(goTurn(k * t, was(s), false), Math.min(Math.PI, Math.max(-Math.PI, k * t * was(s)))); }
});
test("with a mouse, nothing in the middle 40%, on any screen", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) for (const s of sides) { const { turned } = click(s, wide, true); if (s <= 0.4) assert.equal(turned, 0, `${s}`); else assert.ok(turned > 0, `${s}`); }
});
test("with a mouse, more the nearer the edge, and never more than 10 degrees past what you clicked", () => {
  for (const wide of [4 / 3, 16 / 9, 21 / 9, 32 / 9]) { let last = 0; for (const s of sides) { const { spot, turned } = click(s, wide, true); assert.ok(turned >= last && turned <= spot + 10.001, `${s} on ${wide}: ${turned} for ${spot}`); last = turned; }
    const edge = click(1, wide, true); assert.ok(edge.turned > edge.spot + 5, "at the edge, a bit past it"); }
});
test("left is as right, and a spot behind you is never more than half way round", () => {
  for (const mouse of [true, false]) for (const t of [0.4, 1.2, 3.1]) { assert.equal(goTurn(-t, 1.3, mouse), -goTurn(t, 1.3, mouse)); assert.ok(goTurn(t, 2.9, mouse) <= Math.PI); }
});
