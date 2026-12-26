// The land under Inverloch's bowls club, on a computer and on a phone: node --test tools/test-inverloch-bowls-land.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { at, CLUB, G, GREENS, LOW, SHED, SITE } from "../town3d/inverloch-bowls.mjs";
import { LANDS } from "./inverloch/land.mjs";

const inside = (r, x, z) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [c, d] = r[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) k = !k; } return k; };
const all = fn => { for (const [q, land] of Object.entries(LANDS)) for (let u = -4; u <= 82; u += .25) for (let v = -12; v <= 41; v += .25) { const p = at(u, v); fn(q, land(...p), p, u, v); } };

test("no lawn comes up through the greens, the paths or the floors, on a phone or a computer", () => {
  // (club_land.py has it level at 10 m a spot. A phone has every second one, and the lawn stood 52 cm over the corner of the west green, 46 over the shelters' path)
  let n = 0; all((q, y, p, u, v) => { const green = GREENS.some(g => u > g[0] + .33 && u < g[2] - .33 && v > g[1] + .33 && v < g[3] - .33), top = inside(SITE, ...p) ? green ? LOW : G : inside(CLUB, ...p) || inside(SHED, ...p) ? G + .03 : null; if (top == null) return; n++; assert.ok(y < top - .05, `${q}: ${(y - top).toFixed(2)} m over it at ${u}, ${v}`); }); assert.ok(n > 80000);
});

test("it isn't far under them at the fences either, and it's one lie of the land on both", () => {
  for (const [q, land] of Object.entries(LANDS)) for (let i = 0; i < SITE.length; i++) { const [a, b] = [SITE[i], SITE[(i + 1) % SITE.length]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .5); for (let k = 0; k <= n; k++) { const y = land(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); assert.ok(y > G - .36 && y < G - .04, `${q}: ${(y - G).toFixed(2)} at the fence`); } }
  for (let u = -2; u <= 80; u += .5) for (let v = -4; v <= 38; v += .5) { const p = at(u, v); assert.ok(Math.abs(LANDS.High(...p) - LANDS.Medium(...p)) < .1, `${u}, ${v}`); }
});
