// Bolding Place beside Inverloch's Recreation Reserve: the power poles and wires there and down Sandy Mount Avenue, the signs, and the corner across from the Men's Shed (town3d/inverloch-bolding-place.mjs),
// with the tip of grass where the gravel road leaves the reserve's drive (town3d/inverloch-reserve-way-in.mjs), on the town's own land: node --test tools/test-inverloch-bolding-place.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-bolding-place.mjs?v=4";
import { PARK } from "../town3d/inverloch-mens-shed.mjs?v=7";
import { HEDGE } from "../town3d/inverloch-reserve-toilets.mjs?v=4";
import { RING, TIP } from "../town3d/inverloch-reserve-way-in.mjs?v=6";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-bolding-place.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", "), L = (u, o) => S.LANE.at(u, o), loop = r => [...r, r[0]];
const BOTH = [false, true].map(small => ({ small, ...place(["bolding"], { small }) })), POLES = [...S.AVENUE, ...S.UP].map(q => q.p);
const roads = JSON.parse(text("town3d/town.json")).roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 4 && toLine(r.line, x, z) < r.half + more);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["bolding"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 2100, `${a} triangles`); assert.ok(b < a * .82, `${b} on a phone, ${a} on a computer`); });

test("every pole and post stands off the street, and stops you", () => {
  for (const p of POLES) assert.ok(!onStreet(...p, .3), `a pole's on the street at ${say(p)}`); for (const s of S.SIGNS) assert.ok(!onStreet(...s.p, .3), say(s.p)); for (const g of S.GUIDES) assert.ok(!onStreet(...L(...g), .2), say(L(...g)));
  for (const { room, small } of BOTH) for (const p of [...POLES, ...S.SIGNS.map(s => s.p), ...S.GUIDES.map(g => L(...g))]) assert.ok(room(...p) < .02, `${say(p)}${small ? " on a phone" : ""}`);
  // (the white posts are between the lane and the hedge)
  for (const g of S.GUIDES) assert.ok(toLine(HEDGE.mid, ...L(...g)) > 1.1, `a white post's in the hedge at ${say(L(...g))}`); });

test("the wires are well over anyone's head, and go on to the town's own line", () => {
  for (const { parts, land, small } of BOTH) { let low = 99, over = 0; const [x, z] = S.NEXT.p, y = land(x, z) + S.NEXT.over; let ends = 0;
    for (const p of parts) for (let i = 0; i < p.positions.length; i += 3) { const [X, Y, Z] = p.positions.slice(i, i + 3); if (Math.hypot(X - x, Z - z) < 1.2 && Math.abs(Y - y) < .06) ends++; const h = Y - land(X, Z); if (h < 1 || !onStreet(X, Z)) continue; over++; low = Math.min(low, h); }
    assert.ok(over > 40, `${over}`); assert.ok(low > 5.5, `something hangs ${low.toFixed(1)} m over the street${small ? " on a phone" : ""}`); assert.ok(ends >= 6, `${ends} ends at the next pole`); } });

test("nobody out walking brushes a pole, a post or the fence", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }).filter(p => p.some(q => Math.hypot(q[0] + 395, q[1] + 540) < 160));
  assert.ok(lines.length > 10, `${lines.length}`); const { room } = BOTH[0]; for (const l of lines) for (const p of along(l, .25)) assert.ok(room(...p) > .6, `${room(...p).toFixed(2)} m at ${say(p)}`); });

test("you can walk from the lane down the ramp to the drive, past the pit, and the fence stops you", () => {
  const mid = ([[u0], [u1]]) => (u0 + u1) / 2, u = mid(S.PATH); for (const { room } of BOTH) { for (const p of along([L(u, 0), L(u, 8.5), L(14, 8.5)], .15)) assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m at ${say(p)}`); for (const p of along(S.FENCE.map(p => L(...p)), .2)) assert.ok(room(...p) < .1, `a gap in the fence at ${say(p)}`); }
  // the ramps meet the asphalt and the paths; the pit and the plants are clear of the concrete, and the path's clear of the bank behind the avenue's kerb
  for (const { edge, foot, pad: [a, b, c, d] } of S.RAMPS) { const R = [...edge, ...foot].map(p => L(...p)); for (const p of [[a, c], [b, c], [b, d], [a, d]]) assert.ok(inside(R, ...L(...p)), `the pad's off the ramp at ${p}`); for (const [, o] of edge) assert.ok(Math.abs(o) < 1.6 && Math.abs(o) > 1.4); }
  for (const r of [S.PATH, S.DRIVE]) { const R = r.map(p => L(...p)); assert.ok(!inside(R, ...L(...S.PIT)) && toLine(loop(R), ...L(...S.PIT)) > .6, "the pit"); for (const [a, o, r2] of S.AGAPANTHUS) assert.ok(toLine(loop(R), ...L(a, o)) > r2 * .5, "the agapanthus"); } });

test("the no stopping signs look at you as you come up the lane, and the hall's sign says where it is", () => {
  const art = Object.keys(S.art); for (const s of S.SIGNS) assert.ok(art.includes(s.pic)); assert.ok(art.includes("rsl") && art.includes("rslBack")); assert.match(SRC, /R\.S\.L\. HALL/); assert.doesNotMatch(SRC, /www\.|\.com|\d{4} \d{3}/i);
  // (the hall is up the lane, the way its sign points)
  const [x, z] = S.AVENUE[4].p, d = [-338 - x, -462 - z], l = Math.hypot(...d); assert.ok((d[0] * S.LANE.u[0] + d[1] * S.LANE.u[1]) / l > .95); });

test("the yellow post and the bent pole are on the tip of grass where the gravel road leaves the drive", () => {
  const { room } = place(["reserveWayIn"], { lend: ["surfside", "ripple", "gladeBush"] }); for (const p of [TIP.post, TIP.bent]) { for (const r of [PARK, RING]) { assert.ok(!inside(r, ...p), `${say(p)} is on the gravel`); } assert.ok(Math.min(toLine(loop(PARK), ...p), toLine(loop(RING), ...p)) < 2.4); assert.ok(room(...p) < .02, say(p)); } });

test("the app has it, and New to check looks at each of them from somewhere you can stand", () => {
  assert.match(text("town3d/inverloch-rods-list.mjs"), /import \* as bolding from "\.\/inverloch-bolding-place\.mjs\?v=(?:[4-9]|\d{2,})"/); assert.match(app, /inverloch-rods-list\.mjs\?v=8[5-9]|inverloch-rods-list\.mjs\?v=9\d|inverloch-rods-list\.mjs\?v=[1-9]\d{2}/);
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const e = NEW.match(new RegExp(`\\["${n}", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(e, n); return e.slice(1).map(Number); };
  for (const [n, target, far] of [["Bolding Place, from Rod's photos", S.UP[0].p, 22], ["The power line down Sandy Mount Avenue", S.AVENUE[3].p, 60], ["The bent pole by the footy oval", TIP.bent, 14]]) { const [x, z, yaw] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .6, `${n}: ${l.toFixed(0)} m off, ${off.toFixed(2)} to one side`); assert.ok(BOTH.every(q => q.room(x, z) > .8), n); } });
