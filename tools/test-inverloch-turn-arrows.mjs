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
// (Ash, 29 December 2026: "This arrow isn't quite right. try to draw an arrow that correct indicates the turn amount")
test("each arrow bends as far as a click turns you, its own way", () => {
  const d = id => app.match(new RegExp(`id="${id}"[^>]*><svg viewBox="0 0 24 24" aria-hidden="true"><path d="([^"]+)"`))[1];
  const walk = path => { let x = 0, y = 0; const subs = []; for (const [, c, a] of path.matchAll(/([MLVHvhla])([^MLVHvhla]*)/g)) { const n = (a.match(/-?(?:\d+\.\d+|\d+)/g) || []).map(Number), was = [x, y];
    if (c === "M") [x, y] = n; else if (c === "L") [x, y] = n; else if (c === "l") { x += n[0]; y += n[1]; } else if (c === "v") y += n[0]; else if (c === "h") x += n[0]; else if (c === "a") { x += n[5]; y += n[6]; } else assert.fail(c);
    if (c === "M") subs.push([]); else subs.at(-1).push([...was, x, y]); } return subs; };
  const heading = ([ax, ay, bx, by]) => Math.atan2(bx - ax, ay - by);  // 0 is straight ahead (up the screen), more is to the right
  for (const [id, way] of [["bsTurnL", -1], ["bsTurnR", 1]]) { const [shaft, head] = walk(d(id)), tip = shaft.at(-1);
    assert.ok(Math.abs(heading(shaft[0])) < 1e-9, "sets off straight ahead"); assert.ok(Math.abs(heading(tip) - way * EDGE_CLICK) < 0.01, `${id} points ${heading(tip) * 180 / Math.PI} degrees round`);
    assert.ok(Math.hypot(tip[2] - head[0][2], tip[3] - head[0][3]) < 0.01, "the head's on the end of it"); for (const [x] of shaft.map(q => [q[2]])) assert.ok(x > 3 && x < 21); }
  const R = walk(d("bsTurnR")).flat(), L = walk(d("bsTurnL")).flat(); R.forEach((q, i) => q.forEach((v, k) => assert.ok(Math.abs((k % 2 ? v : 24 - v) - L[i][k]) < 0.01, "a mirror")));
});
