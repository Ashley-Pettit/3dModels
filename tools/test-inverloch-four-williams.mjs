// 4 Williams Street, its fence, the shops it's on the back of and the house next door (town3d/inverloch-four-williams.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside } from "./inverloch/places-stub.mjs";
import { fights } from "./flicker/planes.mjs";
import * as four from "../town3d/inverloch-four-williams.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url)));
const B = place(["four"]), S = place(["four"], { small: true });

test("nothing in it shares a plane with anything else, on a computer or a phone", () => { for (const q of [B, S]) assert.deepEqual(fights(q.parts), []); assert.ok(S.made.triangles < B.made.triangles * .85); });

test("you can walk along the shops, round the corner and past the fence, and up onto the verandah", () => {
  // the footpath app.html lays there: past the low wall to the ramp, then each section of it on round the corner and along the front (on the fence's side of the middle)
  const laid = app.match(/if \(globalThis\.anFour\) \{\n[\s\S]{0,1200}?\n\s+pave\(\[(.*)\]\);/)[1].match(/\[\[-?[\d.,-]+\],\[-?[\d.,-]+\]\]/g).map(q => JSON.parse(q.replace(/,\./g, ",0."))).map(([[a, b], [c, d]]) => [a * .3 + c * .7, b * .3 + d * .7]); assert.ok(laid.length > 8);
  for (const p of along([[-42.2, -310.7], [-42.4, -307], [-42.6, -304.5], [-42.75, -303], ...laid])) assert.ok(B.room(...p) > .55, `${B.room(...p).toFixed(2)} m at ${p}`);
  for (const p of along([four.at(-1.4, -2), four.at(-1.4, -21.5)])) assert.ok(B.room(...p) > .9, `under the awning at ${p}`);
  const up = four.at(15.05, -1.2), out = four.at(15.05, 1.6); assert.ok(B.room(...up) > .5 && B.floor(...up) > B.land(...up) + .1); for (const p of along([out, up], .1)) assert.ok(B.room(...p) > .5, `the way up at ${p}`);
});

test("the fence goes all the way round, and the walls stop you", () => {
  for (const [a, b] of [[four.STEEL[0], four.STEEL[1]], [four.STEEL[1], four.STEEL[2]], four.PALING, four.LOW]) for (const p of along([a, b], .5)) assert.ok(B.room(...p) < .12, `a gap at ${p}`);
  for (const [a, b] of [[3, -2], [10, -3], [20, -2], [15, -6], [5, -15]]) assert.equal(B.room(...four.at(a, b)), 0); assert.ok(four.noPeople(...four.at(8, 6)) && !four.noPeople(...four.at(-1.4, -8)));
});

test("only the plain block next door is left out of the model for it, and nothing of its own stands in a building that's still there", () => {
  const rings = town.buildings.map(b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10])), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length); assert.deepEqual(rings.map((r, i) => four.gone(...mid(r)) ? i : -1).filter(i => i >= 0), [275]);
  for (const R of [four.BODY, four.SHED, four.NEXTDOOR, four.SIDE, four.CAFE]) rings.forEach((r, i) => { if (i === 20 || i === 275) return; for (const p of R) assert.ok(!inside(r, ...p), `in building ${i}`); });
});

test("the page keeps its older cottage and awning for when this can't be loaded", () => { assert.match(app, /globalThis\.anFour = rodAsset\?\.PLACES\?\.four \|\| null/); assert.match(app, /!globalThis\.anFour\) invWilliams4/); assert.match(app, /const own = globalThis\.anFour, SOUTH/); assert.match(app, /INVY CAFE\|SUNNI RAE\)\$/); });

test("the patch over the awning is on the wall all the way along, and nothing behind shows over the roofline", () => {
  // how high the front is, t metres along it from the house (Ash, 27 December 2026, with a picture of it: "The top of this appears bugged?")
  const high = t => { const i = four.TOP.findIndex((p, i) => i && t <= p[0] && four.TOP[i - 1][0] < p[0]), [a, b] = [four.TOP[i - 1], four.TOP[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }, [t0, t1, h0, h1] = four.BARE;
  for (let t = t0; t <= t1; t += .1) assert.ok(high(t) - h1 > .08, `${t.toFixed(1)} m along`); assert.ok(h0 > 3.92 + .5, "clear of the awning"); assert.equal(four.TOP.at(-1)[0], four.LONG);
  // from across the road at eye height, everything of the shops' own that's behind the front is under the line of sight over its top
  const eye = [-22, 1.9 + .15], over = (a, t) => { const h = high(t) + .05; return h + (h - eye[1]) * a / -eye[0]; }; let seen = 0;
  for (const p of B.parts) for (let i = 0; i < p.positions.length; i += 3) { const [x, y, z] = [p.positions[i], p.positions[i + 1], p.positions[i + 2]], X = x + 40.17, Z = z + 312.51, a = X * .9908 + Z * .1351, t = X * .1351 - Z * .9908; if (a < .1 || a > 7.7 || t < 5.4 || t > 22.3) continue; seen++; assert.ok(y - 12.45 <= over(a, t) + .02, `${(y - 12.45).toFixed(2)} m up, ${a.toFixed(1)} m behind the front, ${t.toFixed(1)} m along`); }
  assert.ok(seen > 50);
});

// Ash, 27 December 2026, asked "Want me to fix its height and white front next?": "Yes". It was 75 cm short of the shops beside it, and its top ran up the hill with the street
test("The Local's top is level, just under the shops' beside it, its front goes down into the footpath, and there's room to walk past", () => {
  const [A, , , E] = four.CAFE, top = four.LOC + four.HIGH, shops = 12.45 + four.TOP.at(-1)[1], L = Math.hypot(E[0] - A[0], E[1] - A[1]), at = (u, o) => [A[0] + (E[0] - A[0]) * u / L - (E[1] - A[1]) * o / L, A[1] + (E[1] - A[1]) * u / L + (E[0] - A[0]) * o / L];
  assert.ok(shops - top > .1 && shops - top < .3, `${(shops - top).toFixed(2)} m under the shops`);
  for (const q of [B, S]) { const front = []; for (const p of q.parts) for (let i = 0; i < p.positions.length; i += 9) { const V = [0, 3, 6].map(k => [...p.positions.slice(i + k, i + k + 3)]), W = V.map(([x, y, z]) => [((x - A[0]) * (E[0] - A[0]) + (z - A[1]) * (E[1] - A[1])) / L, y, ((x - A[0]) * (E[1] - A[1]) - (z - A[1]) * (E[0] - A[0])) / -L]); if (W.every(w => w[0] > -.1 && w[0] < L + .1 && Math.abs(w[2]) < .12)) front.push(W); }
    assert.ok(front.length > 60); assert.ok(at(0, 1)[0] < A[0], "out is towards the street");
    for (let u = .05; u < L - .05; u += .4) { const over = front.filter(W => Math.min(...W.map(w => w[0])) <= u && Math.max(...W.map(w => w[0])) >= u).flat().map(w => w[1]), land = q.land(...at(u, .15)); assert.ok(Math.abs(Math.max(...over) - top) < .06, `${(Math.max(...over) - top).toFixed(2)} m off level, ${u.toFixed(1)} m along`); assert.ok(Math.min(...over) < land - .05, `it's off the ground ${u.toFixed(1)} m along`); } }
  // you can see into the cafe through both windows and the door (Ash, 15 December 2026: "Shop windows for the local, and inver conv, follow normal pattern")
  for (const q of [B, S]) for (const u of [1.24, 2.89, 5.48]) { const [x, z] = at(u, 0), y = four.LOC + 2; assert.ok(q.parts.some(p => { if (!p.map || !p.uvs) return false; for (let i = 0; i < p.positions.length; i += 9) { const V = [0, 3, 6].map(k => [...p.positions.slice(i + k, i + k + 3)]); if (V.every(v => Math.hypot(v[0] - x, v[2] - z) < 1.6) && Math.min(...V.map(v => v[1])) < y && Math.max(...V.map(v => v[1])) > y) return true; } return false; }), `nothing behind the glass ${u} m along`); }
  for (const p of along([at(0, 1.4), at(L, 1.4)])) assert.ok(B.room(...p) > .9, `${B.room(...p).toFixed(2)} m at ${p}`); assert.equal(B.room(...at(4, -5)), 0); assert.ok(four.noPeople(...at(4, -5)) && !four.noPeople(...at(4, 1)));
});

test("the wave stays on The Local's side wall, clear of the ground and the top", () => {
  const [lo, hi] = four.WAVE, top = four.LOC + four.HIGH; for (const p of along([four.NW, four.NE], .5)) assert.ok(B.land(...p) < lo - .05, `${(B.land(...p) - lo).toFixed(2)} m at ${p}`); assert.ok(hi < top - .02 && hi > top - .1 && hi - lo > 4);
  // the page only paints that when this has loaded: no walls, shopfront or sign of its own as well
  assert.match(app, /\[lo, hi\] = own \? own\.WAVE : \[/); assert.match(app, /onGround: !own/);
});
