// Williams Street's shops (town3d/inverloch-williams.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FRONTS, BAKERY, YARD, ENTRY, BACK, DEPTH, BODIES, THINGS, gone, noPeople, lineOf } from "../town3d/inverloch-williams.mjs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), will = read("town3d/inverloch-williams.mjs"), town = JSON.parse(read("town3d/town.json"));
const ring = b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10]), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length);
const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [p, q] = R[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };

test("each front faces the street", () => {
  for (const k of ["bakery", "nest", "surf", "cafe"]) assert.ok(lineOf(k).n[0] > .95, k); for (const k of ["ray", "eight", "ten", "twelve", "row"]) assert.ok(lineOf(k).n[0] < -.95, k); assert.ok(lineOf("high").n[1] > .95);
  for (const k in FRONTS) { const q = lineOf(k), [u, o] = q.from(...q.at(3.2, 1.7)); assert.ok(Math.abs(u - 3.2) < 1e-9 && Math.abs(o - 1.7) < 1e-9, k); }
  assert.ok(BAKERY[0] > 10 && BAKERY[1] === YARD[0] && DEPTH.nest > 20);
});

test("the bakery's building ends where the bakery does, and its yard is open to the street", () => {
  const q = lineOf("bakery"), R = town.buildings.map(ring).find(r => inside(r, -75, -362)), P = R.map(p => q.from(...p)), most = Math.max(...P.map(([u]) => u));
  assert.ok(Math.abs(most - BAKERY[1]) < .2, `the wall stops at ${most.toFixed(2)}`); for (let u = YARD[0] + .3; u < 20.6; u += .5) for (let o = -7; o < 0; o += 1) { const p = q.at(u, o); assert.ok(!inside(R, ...p) && !inside(BODIES.nest, ...p), p.join()); }
  // the way in: the corner's cut off the walls where the doors are set back, so you can stand under the roof there
  const [a, b, back] = ENTRY, near = (u, o) => P.some(([x, y]) => Math.hypot(x - u, y - o) < .15); assert.ok(near(BAKERY[0] + a, 0) && near(BAKERY[0] + b, -back)); assert.ok(!inside(R, ...q.at(BAKERY[1] - .4, -.5)) && inside(R, ...q.at(BAKERY[0] + a - .5, -.5)));
  assert.ok(BACK > 4 && !noPeople(...q.at(20, -3)) && noPeople(...q.at(20, -BACK)));
});

test("only the five buildings these replace are left out of the model", () => {
  const B = town.buildings.map(ring), out = B.map((r, i) => gone(...mid(r)) ? i : -1).filter(i => i >= 0); assert.deepEqual(out, [22, 23, 174, 176, 242]);
  // and a new one doesn't stand in anything that's still there (8, 12 and 14 to 16 are cleared by app.html)
  const cleared = new Set([...out, 173, 175, 239]); for (const [k, R] of Object.entries(BODIES)) B.forEach((r, i) => { if (cleared.has(i)) return; for (const p of R) assert.ok(!inside(r, ...p), `${k} in building ${i}`); });
});

test("the buildings keep clear of each other, and nobody walks through them", () => {
  const E = Object.entries(BODIES); for (const [a, R] of E) for (const [b, S] of E) if (a !== b && !(/cafe|rear/.test(a) && /cafe|rear/.test(b))) for (const p of R) assert.ok(!inside(S, ...p), `${a} in ${b}`);
  const { lines } = JSON.parse(read("town3d/inverloch-walks.json")), all = [...Object.values(BODIES), ...Object.values(THINGS).flat()]; let n = 0;
  for (const [, , x0, z0, ...r] of lines) { let x = x0, z = z0; for (let i = 0; i < r.length; i += 2) { const k = Math.ceil(Math.hypot(r[i], r[i + 1]) / 2); for (let j = 0; j <= k; j++) { const p = [(x + r[i] * j / k) / 10, (z + r[i + 1] * j / k) / 10]; if (p[0] < -100 || p[0] > 20 || p[1] < -490 || p[1] > -350) continue; n++; for (const R of all) assert.ok(!inside(R, ...p), p.join()); } x += r[i]; z += r[i + 1]; } }
  assert.ok(n > 500); assert.ok(noPeople(-60, -384) && !noPeople(-40, -384));
});

test("a shop you can tap has its front where it's drawn", () => {
  const on = { "A Slice of Paradise Bakery": "bakery", "Sunni Rae": "nest", "Serious Surf Stuff": "surf", "Invy Cafe": "cafe", "Ray White Inverloch": "ray", "Inverloch Fishing and Outdoors": "eight", "Gather & Devour": "eight", "The You Project": "ten", "Shade & Honey": "ten", "The Oak Clinic": "nest", "Bass Coast Therapy": "nest", "Al Mare Bar": "cafe", "Community Bank Inverloch": "row", "Inverloch Veterinary Clinic": "row", "Chutney Bar": "row", "Inlet Foot Clinic": "row", "The Break Massage": "row" };
  for (const [n, k] of Object.entries(on)) { const s = SHOPS.find(s => s.n === n), q = lineOf(k); assert.ok(s, n); const [a, o] = q.from(s.f[0], s.f[1]), [b, p] = q.from(s.f[2], s.f[3]); assert.ok(Math.abs(o) < .25 && Math.abs(p) < .25, `${n} is ${o.toFixed(2)}, ${p.toFixed(2)} off its wall`); assert.ok(a > b && b > -.3 && a < q.L + .3, n); }
  // (moved off the street: Dot + Lu, and Zen Nails, which Shade & Honey has the place of)
  for (const n of ["Dot + Lu", "Zen Nails Design"]) assert.match(SHOPS.find(s => s.n === n).a, /A'Beckett/); assert.ok(!SHOPS.some(s => /Green Heart/.test(s.n) || (/^Zen/.test(s.n) && /Williams/.test(s.a)))); assert.match(will, /SHADE & HONEY/); assert.doesNotMatch(will, /Zen Nails"/);
});

test("the app loads it, and has the older ones to fall back on", () => {
  assert.match(app, /inverloch-williams\.mjs\?v=\d+/); assert.match(app, /for \(const own of \[roomsAsset, denAsset(, \w+)*, willAsset(, \w+)*\]\)/); assert.match(app, /!willAsset\) invWilliamsRetailDeck/); assert.match(app, /!willAsset\) invWilliamsHighShops/); assert.match(app, /invWilliamsSouthHigh\(T, m, BS\.B\.THREE, !!willAsset\)/);
  assert.match(app, /globalThis\.anOwnWilliams = !!willAsset/);
});
