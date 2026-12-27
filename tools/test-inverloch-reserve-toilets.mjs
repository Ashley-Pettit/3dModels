// The toilets in Inverloch's Recreation Reserve, their paths and the hedge along Bolding Place (town3d/inverloch-reserve-toilets.mjs), on the town's own land: node --test tools/test-inverloch-reserve-toilets.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-reserve-toilets.mjs?v=1";
import { PARK } from "../town3d/inverloch-mens-shed.mjs?v=2";
import { at as roomsAt, isGravel, uv } from "../town3d/inverloch-club-rooms.mjs?v=5";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-reserve-toilets.mjs"), A = S.at, say = p => (p || []).map(v => v.toFixed(1)).join(", "), { long: L, deep: D } = S.SIZE;
const LEND = { lend: ["ripple", "gladeBush"] }, BOTH = [false, true].map(small => ({ small, ...place(["reserveToilets"], { small, ...LEND }) })), least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["reserveToilets"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 4600, `${a} triangles`); assert.ok(b < a * .82, `${b} on a phone, ${a} on a computer`); });

test("the paths take you from the gravel to both gates and right round the front, and the brick, the gates and the hedge stop you", () => {
  const WAYS = { "to the gents": [A(-.57, -7.4), A(-.57, 3.6), A(.8, 3.5)], "to the ladies": [A(14.4, -5.9), A(12.1, -.9), A(11.7, 3.6), A(10.4, 3.5)], "along the front": [A(-.57, -.62), A(11.6, -.62)], "behind it": [A(-1.6, 5.2), A(12.6, 5.2)], "round the switchboard": [[-352, -481.2], [-346.8, -481.2], [-347, -477.6]] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .36, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); }
    const stops = (n, l, near = .3) => { for (const p of along(l, .15)) assert.ok(room(...p) < near, `${n}: a gap at ${say(p)}${small ? " on a phone" : ""}`); }; stops("the front", [A(0, .1), A(L, .1)], .12); stops("the west end", [A(.1, 0), A(.1, S.SIZE.screen), A(S.SIZE.west, S.SIZE.screen - .1)], .12); stops("the back", [A(S.SIZE.west, D - .1), A(S.SIZE.east, D - .1)], .12); stops("the hedge", S.HEDGE.lane.map(([x, z]) => [x, z - .8]), .4); }
  // (each path starts on the gravel)
  const gravel = (x, z) => inside(PARK, x, z) || isGravel(...uv(x, z)); assert.ok(gravel(...A(-.57, -7.6)), "the west path"); assert.ok(gravel(...A(14.6, -6.1)), "the east path"); });

test("the walls go down to the land all round, and the hedge keeps off the lane", () => {
  for (const land of Object.values(LANDS)) { const base = land(...A(0, 0)) + .03; for (const [a, b] of [[0, 0], [L, 0], [0, S.SIZE.screen], [L, S.SIZE.screen], [S.SIZE.west, D], [S.SIZE.east, D], [L / 2, D]]) { const h = land(...A(a, b)) - base; assert.ok(h > -.7 && h < .4, `the land's ${h.toFixed(2)} m off the floor at ${a}, ${b}`); } }
  const lane = [[-416.2, -479.6], [-299.8, -463.2], [-243.2, -454.7]]; for (const p of along(S.HEDGE.lane, 1)) assert.ok(toLine(lane, ...p) > 2.3, `the hedge is ${toLine(lane, ...p).toFixed(1)} m from the middle of the lane at ${say(p)}`); });

test("the model's box and its clump of trees are gone, and nobody made up stands in it", () => {
  const rings = S.clearings.map(back); for (const p of [[-337, -480], [-352, -478], [-346, -479], [-330, -470.5]]) assert.ok(rings.some(r => inside(r, ...p)), say(p)); for (const p of [[-366, -492], roomsAt(20, 10)]) assert.ok(!rings.some(r => inside(r, ...p)), `${say(p)}: that's somebody else's`);
  for (const p of [A(5, 2), A(.8, 3.5), [-349.6, -478.8], [-330, -471.5]]) assert.ok(S.noPeople(...p), say(p)); for (const p of [A(-.57, -5), [-335, -492], [-320, -478], [-340, -468.4]]) assert.ok(!S.noPeople(...p), say(p)); });

test("the guesses are owned up to, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /plate\("GENTS"\)/); assert.match(SRC, /plate\("LADIES"\)/);
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["The reserve's brick toilets", A(L / 2, 0), 16], ["The hedge along Bolding Place", [-347, -475.3], 14]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .45, `${n}: ${l.toFixed(1)} m off, ${(off * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .15); for (const { room } of BOTH) assert.ok(room(x, z) > .5, `${n}: ${room(x, z).toFixed(2)}`); } });
