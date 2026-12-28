// The helicopter you fly in every town (townHeliParts in app.html): node --test tools/test-inverloch-helicopter.mjs
// (that no two of its surfaces share a spot is in test-inverloch-no-flicker.mjs, with the other things you drive)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf("  const TOWN_HELI_TAIL = "), src = app.slice(i, app.indexOf("\n  }\n", i) + 4), { townHeliParts, TOWN_HELI_TAIL } = Function(src + "\nreturn { townHeliParts, TOWN_HELI_TAIL };")();
const RED = townHeliParts("#c8322b"), GOLD = townHeliParts("#e2ad1c"), count = L => L.reduce((n, p) => n + p.positions.length / 9, 0), box = p => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let k = 0; k < p.positions.length; k++) { lo[k % 3] = Math.min(lo[k % 3], p.positions[k]); hi[k % 3] = Math.max(hi[k % 3], p.positions[k]); } return { lo, hi }; };

test("it's five parts, sound and light enough: the body, the rotor, the blur, the glass and the tail rotor", () => {
  for (const L of [RED, GOLD]) { assert.equal(L.length, 5); assert.ok(count(L) > 2000 && count(L) < 3600, `${count(L)} triangles`); for (const p of L) for (const k of ["positions", "normals", "colors"]) { assert.equal(p[k].length, p.positions.length); assert.ok(p[k].every(Number.isFinite), k); }
    assert.deepEqual(L.map(p => p.opacity || 1), [1, 1, .2, .42, 1]); assert.ok(L[2].unlit); } });

test("each piece faces the way it's lit from: one that doesn't comes out dark", () => {
  for (const p of RED) { const q = p.positions, n = p.normals; for (let k = 0; k < q.length; k += 9) { const u = [0, 1, 2].map(j => q[k + 3 + j] - q[k + j]), v = [0, 1, 2].map(j => q[k + 6 + j] - q[k + j]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = [0, 1, 2].map(j => n[k + j] + n[k + 3 + j] + n[k + 6 + j]); assert.ok(f[0] * m[0] + f[1] * m[1] + f[2] * m[2] > -1e-9, `at ${[...q.slice(k, k + 3)].map(v => v.toFixed(2))}`); } } });

test("it stands on its skids and it's the size it was, so what it bumps into and where you ride on it still fit", () => {
  const { lo, hi } = box(RED[0]); assert.ok(Math.abs(lo[1]) < .02, `its skids are at ${lo[1].toFixed(3)}`); assert.ok(hi[2] > 2.1 && hi[2] < 2.5, `nose at ${hi[2].toFixed(2)}`); assert.ok(lo[2] < -5.3 && lo[2] > -6, `tail at ${lo[2].toFixed(2)}`); assert.ok(hi[0] < 1.1 && lo[0] > -1.1, "no wider than its skids"); assert.ok(hi[1] < 2.8);
  const r = box(RED[1]), d = box(RED[2]); assert.ok(Math.abs(r.hi[0] - 4.3) < .02 && Math.abs(d.hi[0] - 4.3) < .02, "the blur's as wide as the blades"); assert.ok(r.lo[1] + 2.45 > 2.1, "the blades clear the roof");
  const t = box(RED[4]), up = TOWN_HELI_TAIL[1] - Math.max(t.hi[1], -t.lo[1]); assert.ok(up > .9, `the tail rotor's ${up.toFixed(2)} m off the ground`); assert.ok(t.lo[0] + TOWN_HELI_TAIL[0] > .13, "and clear of the boom"); });

test("the golden one's gold all over, and neither has a real maker's or owner's name", () => {
  const share = L => { let g = 0, n = 0; const c = L[0].colors; for (let k = 0; k < c.length; k += 3) { n++; if (Math.abs(c[k] - (226 / 255) ** 2.2) < .01 && Math.abs(c[k + 1] - (173 / 255) ** 2.2) < .01) g++; } return g / n; }; assert.ok(share(GOLD) > .3); assert.equal(share(RED), 0); assert.doesNotMatch(src, /VH-|Bell|Airbus|Eurocopter|Robinson|Westpac/); });

test("the game moves all five: hidden together, the glass with the body, the blur for both rotors, and other players' too", () => {
  assert.match(app, /if \(car === "heli"\) return townHeliParts\(stripe\);/); assert.match(app, /hideAll\(P\.parts, P\.heli \? 5 : 3\)/); assert.match(app, /if \(P\.heli\) \{ P\.parts\.setMatrix\(3, M\.elements\.slice\(\)\); P\.parts\.setMatrix\(4, fast \? NONE\.slice\(\) : M\.clone\(\)\.multiply\(tailHub\)/);
  for (const [k, c] of [["heli", "#c8322b"], ["goldheli", "#e2ad1c"]]) assert.ok(app.includes(`${k}: () => townPlaneParts("${c}", "heli").filter((q, i) => i !== 2)`), k);  // (the body, the rotor, the glass and the tail rotor: four, and each is placed)
  const a = app.indexOf('if (base === "heli" || kind === "goldheli") {'), put = app.slice(a, app.indexOf("\n        if (kind", a)); for (const n of [1, 2, 3]) assert.ok(put.includes(`q.parts.setMatrix(${n},`), `part ${n} of another player's`); });

test("New to check shows it in every town, from close by", () => {
  const at = { INV_NEW: [-261, -475.5], LOGAN_NEW: [5842.3, -12977.7], MOO_NEW: [-464, -1533] }; for (const [k, [x, z]] of Object.entries(at)) { assert.ok(app.includes(`x: ${x}, z: ${z}, h:`), `${k}: the helicopter isn't there any more`); const m = app.slice(app.indexOf(`const ${k} = [`)).match(/\["The helicopter has more to look at", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(Number), d = Math.hypot(m[0] - x, m[1] - z); assert.ok(d > 7 && d < 13, `${k}: ${d.toFixed(1)} m off`); assert.ok(Math.abs(Math.atan2(m[0] - x, m[1] - z) - m[2]) < .02, `${k} looks at it`); } });
