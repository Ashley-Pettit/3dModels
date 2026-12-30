// The corner of Williams Street in front of Inverloch's BP (town3d/inverloch-bp-corner.mjs): the island, its signs and paint, the green sign, the light and number 23, on the town's own land:
// node --test tools/test-inverloch-bp-corner.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-bp-corner.mjs?v=9";
import { fights } from "./flicker/planes.mjs";
import { unpack } from "../town3d/inverloch-kerbs.mjs";
import { GAPS } from "../town3d/inverloch-bayview-ring.mjs?v=8";
import { FANS, inFrom } from "../town3d/inverloch-bp.mjs?v=17";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), xz = r => r.map(([x, z]) => [x, z]), loop = r => [...r, r[0]];
const BOTH = [false, true].map(small => ({ small, ...place(["bpCorner"], { small, lend: ["reserveWayIn"] }) }));
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })).filter(r => r.kind <= 4 && r.line.some(([x, z]) => Math.hypot(x + 11, z + 592) < 60));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["bpCorner"], { land: LANDS.Medium, lend: ["reserveWayIn"] })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 1900, `${a} triangles`); assert.ok(b < a * .85, `${b} on a phone, ${a} on a computer`); });

test("the island's out of the way of the traffic on both sides, and only its pole stops you", () => {
  assert.ok(roads.length > 2, `${roads.length} roads near it`); for (const r of roads) for (const part of [S.NORTH, S.SOUTH]) for (const p of xz(part)) assert.ok(toLine(r.line, ...p) > 1.25, `a lane's middle is ${toLine(r.line, ...p).toFixed(2)} m from the island at ${say(p)}`);
  for (const { room } of BOTH) { for (const p of [[-15, -590], [-8, -589], [-13.6, -583], [-11.6, -590.8]]) assert.ok(room(...p) > 1.2, `${room(...p).toFixed(2)} m at ${say(p)}`); assert.ok(room(...S.POLE) < .02, "its pole"); assert.ok(room(...S.LIGHT) < .02, "the light's pole"); }
  // (asphalt goes under all of it, the two parts don't touch, and the pole's in the northern one)
  assert.ok(inside(xz(S.NORTH), ...S.POLE) && toLine(loop(xz(S.NORTH)), ...S.POLE) > .4); assert.ok(Math.min(...S.SOUTH.map(p => p[1])) - Math.max(...S.NORTH.map(p => p[1])) > 1.2, "the way through"); });

test("the poles and signs on the BP's side are well clear of anything driving past", () => {
  for (const p of [...S.SIGN, S.LIGHT, S.GUIDE]) for (const r of roads) assert.ok(toLine(r.line, ...p) > 3, `${say(p)} is ${toLine(r.line, ...p).toFixed(2)} m from the middle of a lane`); });

test("the dashes past the BP's drive are the town painter's, and clear of the island, whose own lines are the ring's (inverloch-bayview-ring.mjs)", () => {
  const mine = S.strokes(); assert.equal(mine.length, 5); assert.match(text("tools/inverloch/road-lines.mjs"), /bpCorner/);
  for (const [a, b, c, d] of mine) for (const part of [S.NORTH, S.SOUTH]) for (const t of [.1, .5, .9]) assert.ok(toLine(loop(xz(part)), a + (c - a) * t, b + (d - b) * t) > 2, `one's by the island at ${say([a, b])}`); });

// It was a wedge 27 cm high with nothing on the end of it, seen from the grass (29 December 2026)
test("each end of the BP's drive goes down to the ground, from where its slope stops", () => {
  for (const [i, fan] of FANS.entries()) { const p = i ? S.DRIVE.at(-1) : S.DRIVE[0], at = d => inFrom(i ? S.DRIVE.length - 1 : 0, d), off = (q, d) => Math.hypot(q[0] - at(d)[0], q[1] - at(d)[1]), [top, foot] = [fan[0], fan.at(-1)];
    assert.ok(off(top, .13) < .07, `the top's ${off(top, .13).toFixed(2)} m from the slope's`); assert.ok(off(foot, 2.85) < .07, `the bottom's ${off(foot, 2.85).toFixed(2)} m from the slope's`); assert.ok(top[2] < S.LAID(...p) - .03 && top[2] > S.LAID(...p) - .06, "a centimetre under it, no more"); assert.equal(foot[2], 0);
    const bits = fan.slice(2).map((q, k) => (fan[k + 1][0] - top[0]) * (q[1] - top[1]) - (q[0] - top[0]) * (fan[k + 1][1] - top[1])); assert.ok(bits.every(v => Math.sign(v) === Math.sign(bits[0]) && Math.abs(v) > .01), "no piece folds back over another"); } });

// Ash, 29 December 2026: "The kerb is broken at the south end of the BP's driveway". The street's edge, the kerb, the asphalt and the drive each had a line of their own
test("past the BP the kerb is one line, the asphalt comes right out to it, and the drive starts at it", () => {
  const own = JSON.parse(text("tools/inverloch/edges.json")).find(e => /EDGE/.test(e.why)); assert.deepEqual(own.line, S.EDGE, "edges.json has the same points: change both, then run kerb_edges.py"); assert.deepEqual(own.flat.at(-1).map(i => S.EDGE[i]), [S.DRIVE[0], S.DRIVE.at(-1)]);
  const { runs } = unpack(JSON.parse(text("town3d/inverloch-kerbs-plan.json"))), runOf = p => runs.find(r => r.far.some((_, i) => Math.hypot(r.p[i * 2] - p[0], r.p[i * 2 + 1] - p[1]) < .011)), r = runOf(S.EDGE[0]); assert.ok(r, "a kerb starts along it"); for (const p of S.EDGE) assert.equal(runOf(p), r, `the kerb's not at ${say(p)}`);
  const far = p => r.far[r.far.findIndex((_, i) => Math.hypot(r.p[i * 2] - p[0], r.p[i * 2 + 1] - p[1]) < .011)]; assert.equal(r.flat.length, own.flat.length); own.flat.forEach((q, k) => q.forEach((i, e) => assert.ok(Math.abs(r.flat[k][e] - far(S.EDGE[i])) < .02, "flush along the whole of the BP's drive")));
  // no bend in it sharper than 13 degrees
  for (let i = 1; i + 1 < S.EDGE.length; i++) { const [a, b, c] = S.EDGE.slice(i - 1, i + 2), t = Math.atan2(b[0] - a[0], a[1] - b[1]) - Math.atan2(c[0] - b[0], b[1] - c[1]); assert.ok(Math.abs(t) < .23, `${(t * 57.3).toFixed(0)} degrees at ${say(b)}`); }
  for (let i = 1; i < S.EDGE.length; i++) for (const t of [.2, .5, .8]) { const [a, b] = S.EDGE.slice(i - 1, i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / l * .05, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / l * .05]; assert.ok(p[1] > -571.3 || GAPS.some(([, R]) => inside(R, ...p)), `no asphalt by the kerb at ${say(p)}`); }
  // (and south of the drive, where the town's asphalt went on past it, it's cut back to the kerb: a ring that bulges outwards all the way round, or the model can't take it)
  const W = S.WIDER, turns = W.map((a, i) => { const b = W[(i + 1) % W.length], c = W[(i + 2) % W.length]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); }); assert.ok(turns.every(v => Math.sign(v) === Math.sign(turns[0])), String(turns)); assert.equal(S.clearings.filter(c => c.roads).length, 1);
  for (let i = 1; i < 8; i++) { const [a, b] = S.EDGE.slice(i - 1, i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; assert.ok(inside(W, m[0] - .06, m[1]) && !inside(W, m[0] + .06, m[1]), say(m)); } });

// Ash, 30 December 2026, "Fix the list known issues": it was 4 m further north than the real one, and the street south of it was too wide
test("the BP's way in and the edge of Williams Street are where the aerial has them", () => {
  const near = (p, q, by) => assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < by, `${say(p)} isn't by ${say(q)}`); near(S.DRIVE[0], [-18.9, -577.4], .45); near(S.DRIVE.at(-1), [-18.1, -587.4], .45); near(inFrom(0, 2.85), [-20.8, -579.5], .5); near(inFrom(S.DRIVE.length - 1, 2.85), [-20.6, -588.7], .3);
  for (const p of [[-18.62, -576.7], [-19.13, -573.9], [-19.5, -571.8], [-19.9, -569.8]]) assert.ok(toLine(S.EDGE, ...p) < .12, `the edge is ${toLine(S.EDGE, ...p).toFixed(2)} m from ${say(p)}`); });

test("the dashes past it are 40 cm to a metre and a bit off the kerb, as in the aerial", () => {
  for (const [a, b, c, d, w] of S.strokes()) for (const [x, z] of [[a, b], [c, d]]) if (z < -571) { const o = toLine(S.EDGE, x, z) - w / 2; assert.ok(o > .4 && o < 1.4, `${o.toFixed(2)} m at ${say([x, z])}`); } });

test("number 23 stands where the shop was, clear of the street, the BP's fence and the house behind", () => {
  const own = town.b || town.buildings, near = (own || []).length; assert.ok(near > 100, "the town's houses"); assert.ok(S.gone(-46, -573.02)); assert.ok(!S.gone(-46, -585) && !S.gone(-60, -573));
  for (const R of [S.HOUSE, S.BACK, S.PORT]) for (const p of R) for (const r of roads) assert.ok(toLine(r.line, ...p) > r.half + 4, say(p));
  for (const { room } of BOTH) { assert.ok(room(-46, -573) < .01, "you can't walk into it"); assert.ok(room(-31, -570) > 1, "the grass in front's clear"); } });

test("the app leaves its own give way sign off the verge there: this one's on the island", () => {
  const m = app.match(/INV_OWN_SIGNS = \[\[(-?[\d.]+), (-?[\d.]+)\]/); assert.ok(m, "the list"); const p = [+m[1], +m[2]]; assert.ok(Math.hypot(p[0] - S.POLE[0], p[1] - S.POLE[1]) < 14, say(p)); assert.match(app, /townRoundabouts\(T, m, invRings\(m\)[^;]*, INV_OWN_SIGNS\)/); });
