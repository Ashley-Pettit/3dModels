// Use mouse on a computer: arrows at the sides of the screen to turn you, for when you're hard up against a wall with nowhere to click (Ash, 29 December 2026)
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), line = a => { const i = app.indexOf(a); assert.ok(i > 0, a); return app.slice(i, app.indexOf("\n", i)); };
const edgeTurn = new Function(line("const EDGE_CLICK =") + line("const edgeTurn =") + " return { edgeTurn, EDGE_CLICK, EDGE_FAST };")(), { EDGE_CLICK, EDGE_FAST } = edgeTurn, turn = edgeTurn.edgeTurn;
test("a click turns an eighth of the way round, the right way, and eases to a stop", () => { for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.1]) for (const way of [1, -1]) {
  const E = { way, held: false, left: EDGE_CLICK, v: 0 }; let yaw = 0, t = 0; while (E.left > 1e-4 && t < 4) { const d = turn(E, dt); assert.ok(d * way <= 0, "never back the other way"); yaw += d; t += dt; }
  assert.ok(Math.abs(yaw + way * EDGE_CLICK) < 2e-3, `${yaw} at ${dt}`); assert.ok(t < 1.2, `${t} s`); } });
test("held, it keeps going round, at one speed, and stops soon after you let go", () => { const E = { way: 1, held: true, left: EDGE_CLICK, v: 0 }; let yaw = 0; for (let i = 0; i < 240; i++) yaw += turn(E, 1 / 60);
  assert.ok(yaw < -2 * Math.PI, "more than once round in 4 s"); assert.equal(E.v, EDGE_FAST); E.held = false; const was = yaw; for (let i = 0; i < 60; i++) yaw += turn(E, 1 / 60); assert.ok(was - yaw < 0.25, `${was - yaw}`); assert.ok(E.left < 1e-3); });
test("only on a computer, only with Use mouse, only on foot", () => { const L = line("F.edge = null; F.on.edge = () =>"); for (const w of ["F.simple", "T.walk", "!F.drive", "!T.tween"]) assert.ok(L.includes(w), w);
  assert.match(app, /if \(desk\) for \(const \[b, way\] of \[\[\$\("bsTurnL"\), -1\], \[\$\("bsTurnR"\), 1\]\]\)/); assert.match(app, /\.bs-turn \{ display: none;/); assert.match(app, /@media \(hover: hover\) and \(pointer: fine\) \{ body\.bstown \.bs-turn \{ display: grid;/); });
test("you can press them: what they sit in lets presses through to the town", () => assert.match(app, /\.bs-turn\.on \{[^}]*visibility: visible; pointer-events: auto; \}/));
test("the controls and the tutorial say so", () => { assert.match(app, /\[\["Drag"\], "Look around, or use the arrows at the sides"\]/); assert.match(app, /push the mouse to the side of the screen and click the arrow/); });
test("they're curved, ↶ and ↷, the right one the left one's mirror (Ash, 29 December 2026: \"Use ↶ rather than < for navigation. Same for to the right\")", () => {
  const d = id => app.match(new RegExp(`id="${id}"[^>]*><svg viewBox="0 0 24 24" aria-hidden="true"><path d="([^"]+)"`))[1];
  assert.equal(d("bsTurnL"), "M21.5 14.5a7 7 0 0 0-14 0v3.4M2.7 13.1l4.8 4.8 4.8-4.8"); assert.equal(d("bsTurnR"), "M2.5 14.5a7 7 0 0 1 14 0v3.4M21.3 13.1l-4.8 4.8-4.8-4.8"); });
