// Inverloch's helicopter, the air ambulance (townAmbulanceParts and TOWN_HELIS in app.html), and that the surf rescue one's a word away: node --test tools/test-inverloch-air-ambulance.mjs
// (that no two of its surfaces share a spot is in test-inverloch-no-flicker.mjs, with the other things you drive)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SIZE, installEscapeArtist } from "../town3d/escape-artist.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf("  const TOWN_HELI_TAIL = "), src = app.slice(i, app.indexOf("\n", app.indexOf("  let townAmbOne = null;"))), own = src.slice(src.indexOf("  function townAmbulanceParts("));
const load = (code = src) => Function(code + "\nreturn { townHeliParts, townAmbulanceParts, TOWN_AMB_MAST, TOWN_AMB_TAIL, TOWN_HELI_TAIL, TOWN_HELIS, TOWN_HELI_INV, townHeliOf };")(), H = load(), P = H.townAmbulanceParts(), INV = { cfg: { place: "inv" } };
const tris = L => L.reduce((n, p) => n + p.positions.length / 9, 0), box = p => { const lo = [99, 99, 99], hi = [-99, -99, -99]; for (let k = 0; k < p.positions.length; k++) { lo[k % 3] = Math.min(lo[k % 3], p.positions[k]); hi[k % 3] = Math.max(hi[k % 3], p.positions[k]); } return { lo, hi }; }, lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const painted = (h, f = () => true) => { const c = P[0].colors, q = P[0].positions, w = lin(h), out = []; for (let k = 0; k < c.length; k += 9) { const m = [0, 1, 2].map(j => (q[k + j] + q[k + 3 + j] + q[k + 6 + j]) / 3); if (w.every((v, j) => Math.abs(c[k + j] - v) < .002) && f(m)) { const a = [0, 1, 2].map(j => q[k + 3 + j] - q[k + j]), b = [0, 1, 2].map(j => q[k + 6 + j] - q[k + j]); out.push([m, Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) / 2]); } } return out; }, area = L => L.reduce((n, [, a]) => n + a, 0);

test("it's five parts in the same order as the others: the body, the rotor, the blur, the glass and the tail rotor, sound and light enough", () => {
  assert.equal(P.length, 5); assert.ok(tris(P) > 6000 && tris(P) < 9000, `${tris(P)} triangles`); for (const p of P) for (const k of ["positions", "normals", "colors"]) { assert.equal(p[k].length, p.positions.length); assert.ok(p[k].every(Number.isFinite), k); }
  assert.deepEqual(P.map(p => p.opacity || 1), [1, 1, .2, .5, 1]); assert.ok(P[2].unlit); });

test("each piece faces the way it's lit from: one that doesn't comes out dark", () => {
  let bad = 0; for (const p of P) { const q = p.positions, n = p.normals; for (let k = 0; k < q.length; k += 9) { const u = [0, 1, 2].map(j => q[k + 3 + j] - q[k + j]), v = [0, 1, 2].map(j => q[k + 6 + j] - q[k + j]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = [0, 1, 2].map(j => n[k + j] + n[k + 3 + j] + n[k + 6 + j]); if (f[0] * m[0] + f[1] * m[1] + f[2] * m[2] < -1e-9) bad++; } } assert.equal(bad, 0); });

test("it's the real one's size, on its wheels, and its blades clear the roof and the ground", () => {
  const { lo, hi } = box(P[0]), r = box(P[1]), d = box(P[2]), t = box(P[4]), [, y] = H.TOWN_AMB_MAST, tail = H.TOWN_AMB_TAIL; assert.ok(Math.abs(lo[1]) < .02, `its wheels are at ${lo[1].toFixed(3)}`); assert.ok(hi[2] - lo[2] > 13.2 && hi[2] - lo[2] < 14, `${(hi[2] - lo[2]).toFixed(1)} m long`); assert.ok(hi[0] < 2.3 && lo[0] > -2.3);
  assert.ok(Math.abs(d.hi[0] - 6.9) < .02 && r.hi[0] <= 6.92, "the blur's as wide as the blades"); assert.ok(y + r.lo[1] > 3.24, "the blades clear the engines"); assert.ok(tail[1] + t.lo[1] > 2.1, "the tail rotor's over your head"); assert.ok(tail[0] + t.hi[0] < -.12, "and clear of the fin"); });

test("it's painted like theirs: a white cabin, a red tail, blue between them, red and white slashes low down each side. No badge, operator's name or registration", () => {
  const white = painted("#f4f5f3", m => m[2] > -2.2 && m[2] < 3 && Math.abs(m[0]) > .9), blue = painted("#173a94", m => m[2] < -2 && m[2] > -3.9), red = painted("#dd2a17", m => m[2] < -4); assert.ok(area(white) > 8, `${area(white)}`); assert.ok(area(blue) > 3, `${area(blue)}`); assert.ok(area(red) > 12, `${area(red)}`);
  for (const s of [1, -1]) { const L = painted("#dd2a17", m => s * m[0] > .8 && m[1] > .7 && m[1] < .97 && m[2] > -1 && m[2] < 2.4).map(([m]) => m[2] - (.99 - m[1]) * .585).sort((a, b) => a - b), n = L.filter((v, k) => !k || v - L[k - 1] > .15).length; assert.ok(n >= 7 && n <= 9, `${n} slashes`); }
  assert.doesNotMatch(own, /VH-|Babcock|Leonardo|Agusta|"[^"]*VICTORIA/); });

test("AMBULANCE and HEMS read the right way round from each side, and lie just off the skin", () => {
  assert.ok(own.includes('write("AMBULANCE"') && own.includes('write("HEMS"')); const L = own.match(/const PEN = (\{.*?\}); const|const PEN = (\{.*?\});/), PEN = Function("return " + (L[1] || L[2]))(); for (const c of "AMBULANCEHEMS") assert.ok(PEN[c], c);
  // (the first letter's end of the word is towards the nose on the left side, and towards the tail on the right: an L's foot sticks out the way the word runs)
  for (const s of [1, -1]) { const W = painted("#f4f5f3", m => s * m[0] > .2 && m[2] < -3.9 && m[2] > -6.2); assert.ok(W.length > 60, `${W.length}`); const mid = -4.98, at = u => mid - s * (u - 26.5) * .041, foot = W.filter(([m]) => Math.abs(m[2] - at(4 * 6 + 3)) < .06); assert.ok(foot.length && foot.every(([m]) => m[1] < 1.75), "the L's foot is where it should be"); } });

test("Inverloch has it, the other towns and the golden one keep the small one, and one word puts the surf rescue one back", () => {
  assert.equal(H.townHeliOf(INV), H.TOWN_HELIS.ambulance); for (const place of ["moo", "logan"]) assert.equal(H.townHeliOf({ cfg: { place } }), H.TOWN_HELIS.rescue); assert.equal(H.townHeliOf(INV, true), H.TOWN_HELIS.rescue);
  const back = load(src.replace('const TOWN_HELI_INV = "ambulance";', 'const TOWN_HELI_INV = "rescue";')); assert.equal(back.townHeliOf(INV), back.TOWN_HELIS.rescue); assert.deepEqual(back.townHeliOf(INV).tail, H.TOWN_HELI_TAIL); assert.equal(back.townHeliOf(INV).make("#c8322b").length, 5);
  assert.equal(H.TOWN_HELIS.ambulance.make(), H.TOWN_HELIS.ambulance.make(), "made once for the two that stand in town"); });

test("what goes by a helicopter's size goes by the one you're in: the rotors, the view, where you get out, how near you walk, and Escape Artist's box", () => {
  for (const w of ["P.kit = townHeliOf(T, P.gold)", "multiply(P.heli ? P.mast : hub)", "D = P.kit.back + ", ": plane?.kit?.up || 2.4)", "const by = P.kit?.out || 1.9", "...(P.kit?.tap || [4.6, 11, 7])", "T.heliBox = townHeliOf(T).box", "makeTranslation(...K.mast)", "makeTranslation(...K.tail)"]) assert.ok(app.includes(w), w);
  assert.match(installEscapeArtist.toString(), /if \(T\.heliBox\) SIZE\.heli = \[T\.heliBox\]/); assert.deepEqual(SIZE.heli[0], H.TOWN_HELIS.rescue.box); const b = H.TOWN_HELIS.ambulance.box, { lo, hi } = box(P[0]); assert.ok(b[1] > lo[2] - .1 && b[2] < hi[2] + .1 && b[4] < 3.9); assert.ok(H.TOWN_HELIS.ambulance.out > 1.77, "you get out clear of its wheels"); });

test("New to check shows it from close by, and the surf rescue one's gone from Inverloch's list", () => {
  const L = app.slice(app.indexOf("const INV_NEW = ["), app.indexOf("\n  ];", app.indexOf("const INV_NEW = ["))), m = L.match(/\["The helicopter's the air ambulance", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(Number), [x, z] = [-261, -475.5], d = Math.hypot(m[0] - x, m[1] - z); assert.ok(app.includes(`x: ${x}, z: ${z}, h:`)); assert.ok(d > 10 && d < 16, `${d.toFixed(1)} m off`); assert.ok(Math.abs(Math.atan2(m[0] - x, m[1] - z) - m[2]) < .12, "looks at it"); assert.ok(!L.includes("surf rescue one\", ")); });
