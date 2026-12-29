// The small helicopter: the surf rescue one in Moorooka and Logan, saved for Inverloch, and the golden one everywhere (townHeliParts in app.html. Inverloch's own is in test-inverloch-air-ambulance.mjs): node --test tools/test-inverloch-helicopter.mjs
// (that no two of its surfaces share a spot is in test-inverloch-no-flicker.mjs, with the other things you drive)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf("  const TOWN_HELI_TAIL = "), src = app.slice(i, app.indexOf("\n  }\n", app.indexOf("  function townHeliParts(")) + 4), { townHeliParts, TOWN_HELI_TAIL } = Function(src + "\nreturn { townHeliParts, TOWN_HELI_TAIL };")();
const RED = townHeliParts("#c8322b"), GOLD = townHeliParts("#e2ad1c"), count = L => L.reduce((n, p) => n + p.positions.length / 9, 0), box = p => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let k = 0; k < p.positions.length; k++) { lo[k % 3] = Math.min(lo[k % 3], p.positions[k]); hi[k % 3] = Math.max(hi[k % 3], p.positions[k]); } return { lo, hi }; };

test("it's five parts, sound and light enough: the body, the rotor, the blur, the glass and the tail rotor", () => {
  for (const L of [RED, GOLD]) { assert.equal(L.length, 5); assert.ok(count(L) > 2000 && count(L) < 4050, `${count(L)} triangles`); for (const p of L) for (const k of ["positions", "normals", "colors"]) { assert.equal(p[k].length, p.positions.length); assert.ok(p[k].every(Number.isFinite), k); }
    assert.deepEqual(L.map(p => p.opacity || 1), [1, 1, .2, .42, 1]); assert.ok(L[2].unlit); } });

test("each piece faces the way it's lit from: one that doesn't comes out dark", () => {
  for (const p of RED) { const q = p.positions, n = p.normals; for (let k = 0; k < q.length; k += 9) { const u = [0, 1, 2].map(j => q[k + 3 + j] - q[k + j]), v = [0, 1, 2].map(j => q[k + 6 + j] - q[k + j]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = [0, 1, 2].map(j => n[k + j] + n[k + 3 + j] + n[k + 6 + j]); assert.ok(f[0] * m[0] + f[1] * m[1] + f[2] * m[2] > -1e-9, `at ${[...q.slice(k, k + 3)].map(v => v.toFixed(2))}`); } } });

test("it stands on its skids and it's the size it was, so what it bumps into and where you ride on it still fit", () => {
  const { lo, hi } = box(RED[0]); assert.ok(Math.abs(lo[1]) < .02, `its skids are at ${lo[1].toFixed(3)}`); assert.ok(hi[2] > 2.1 && hi[2] < 2.5, `nose at ${hi[2].toFixed(2)}`); assert.ok(lo[2] < -5.3 && lo[2] > -6, `tail at ${lo[2].toFixed(2)}`); assert.ok(hi[0] < 1.1 && lo[0] > -1.1, "no wider than its skids"); assert.ok(hi[1] < 2.8);
  const r = box(RED[1]), d = box(RED[2]); assert.ok(Math.abs(r.hi[0] - 4.3) < .02 && Math.abs(d.hi[0] - 4.3) < .02, "the blur's as wide as the blades"); assert.ok(r.lo[1] + 2.45 > 2.1, "the blades clear the roof");
  const t = box(RED[4]), up = TOWN_HELI_TAIL[1] - Math.max(t.hi[1], -t.lo[1]); assert.ok(up > .9, `the tail rotor's ${up.toFixed(2)} m off the ground`); assert.ok(t.lo[0] + TOWN_HELI_TAIL[0] > .13, "and clear of the boom"); });

test("the golden one's gold all over, and neither has a real maker's or owner's name", () => {
  const share = L => { let g = 0, n = 0; const c = L[0].colors; for (let k = 0; k < c.length; k += 3) { n++; if (Math.abs(c[k] - (226 / 255) ** 2.2) < .01 && Math.abs(c[k + 1] - (173 / 255) ** 2.2) < .01) g++; } return g / n; }; assert.ok(share(GOLD) > .3); assert.equal(share(RED), 0); assert.doesNotMatch(src, /VH-|Bell|Airbus|Eurocopter|Robinson|Westpac/); });

test("it's painted like a surf life saving one: white nose, red cabin, yellow tail. The golden one isn't", () => {
  // (which way round each colour lies: how far along it, nose to +z, the middle of all that's painted it is)
  const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), of = (L, h) => { const [r, g, b] = lin(h), { positions: p, colors: c } = L[0]; let n = 0, z = 0; for (let k = 0; k < c.length; k += 3) if (Math.abs(c[k] - r) + Math.abs(c[k + 1] - g) + Math.abs(c[k + 2] - b) < .004) { n++; z += p[k + 2]; } return [n / (c.length / 3), z / n]; };
  const white = of(RED, "#f5f4ee"), red = of(RED, "#c81a1f"), yellow = of(RED, "#f5bd0c"); for (const [k, v] of Object.entries({ white, red, yellow })) assert.ok(v[0] > .08, `${k}: ${v[0]}`);
  assert.ok(yellow[1] < -1 && red[1] > yellow[1], `${yellow[1]}, ${red[1]}`); for (const h of ["#f5f4ee", "#c81a1f", "#f5bd0c"]) assert.equal(of(GOLD, h)[0], 0);
  // (RESCUE is on both sides, as long and as high up)
  const L = RED[0], ink = lin("#f5f4ee"), side = s => { const Z = [], Y = []; for (let k = 0; k < L.colors.length; k += 9) if ([0, 3, 6].every(q => Math.abs(L.colors[k + q] - ink[0]) < .002 && s * L.positions[k + q] > .3 && L.positions[k + q + 2] < .8 && L.positions[k + q + 2] > -.6 && L.positions[k + q + 1] > .7 && L.positions[k + q + 1] < 1.05)) for (const q of [0, 3, 6]) { Z.push(L.positions[k + q + 2]); Y.push(L.positions[k + q + 1]); } return [Math.min(...Z), Math.max(...Z), Math.min(...Y), Math.max(...Y)]; };
  const A = side(1), B = side(-1); assert.ok(A[1] - A[0] > 1 && A.every((v, i) => Math.abs(v - B[i]) < .01), `${A} and ${B}`); });

test("the game moves all five: hidden together, the glass with the body, the blur for both rotors, and other players' too", () => {
  assert.match(app, /if \(car === "heli"\) return townHeliParts\(stripe\);/); assert.match(app, /hideAll\(P\.parts, P\.heli \? 5 : 3\)/); assert.match(app, /if \(P\.heli\) \{ P\.parts\.setMatrix\(3, M\.elements\.slice\(\)\); P\.parts\.setMatrix\(4, fast \? NONE\.slice\(\) : M\.clone\(\)\.multiply\(P\.tailHub\)/);
  assert.ok(app.includes(`heli: () => townHeliOf(T).make("#c8322b").filter((q, i) => i !== 2)`)); assert.ok(app.includes(`goldheli: () => townPlaneParts("#e2ad1c", "heli").filter((q, i) => i !== 2)`));  // (the body, the rotor, the glass and the tail rotor: four, and each is placed)
  const a = app.indexOf('if (base === "heli" || kind === "goldheli") {'), put = app.slice(a, app.indexOf("\n        if (kind", a)); for (const n of [1, 2, 3]) assert.ok(put.includes(`q.parts.setMatrix(${n},`), `part ${n} of another player's`); });

test("New to check has its new colours too, from the same spot", () => { for (const k of ["LOGAN_NEW", "MOO_NEW"]) { const L = app.slice(app.indexOf(`const ${k} = [`)), at = n => L.match(new RegExp(`\\["${n}", "[^"]*", (.*?)\\]`))[1]; assert.equal(at("The helicopter's a surf rescue one"), at("The helicopter has more to look at"), k); } });

test("New to check shows it where it still is, from close by", () => {
  const at = { LOGAN_NEW: [5842.3, -12977.7], MOO_NEW: [-464, -1533] }; for (const [k, [x, z]] of Object.entries(at)) { assert.ok(app.includes(`x: ${x}, z: ${z}, h:`), `${k}: the helicopter isn't there any more`); const m = app.slice(app.indexOf(`const ${k} = [`)).match(/\["The helicopter has more to look at", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(Number), d = Math.hypot(m[0] - x, m[1] - z); assert.ok(d > 7 && d < 13, `${k}: ${d.toFixed(1)} m off`); assert.ok(Math.abs(Math.atan2(m[0] - x, m[1] - z) - m[2]) < .02, `${k} looks at it`); } });
