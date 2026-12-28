// The track along the water behind Inverloch's Bowls Club (town3d/inverloch-shore-track.mjs), with the bush down one side of it and the boulders down the other (EAST in town3d/inverloch-yacht-club.mjs),
// on the town's own land: node --test tools/test-inverloch-shore-track.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-shore-track.mjs?v=2";
import { EAST } from "../town3d/inverloch-yacht-club.mjs?v=3";
import { fights } from "./flicker/planes.mjs";
const BOTH = [false, true].map(small => ({ small, ...place(["shoreTrack", "bowls"], { small }) })), say = p => p.map(v => v.toFixed(1)).join(", ");

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  const own = [false, true].map(small => place(["shoreTrack"], { small })); for (const { parts } of [...own, place(["shoreTrack"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = own.map(q => q.made.triangles); assert.ok(a < 6700, `${a} triangles`); assert.ok(b < a * .6, `${b} on a phone, ${a} on a computer`); });

test("the track stays clear from end to end, the bush stops you, and you can get to both seats and the marker", () => {
  const mid = Array.from({ length: 125 }, (_, i) => 176 + i * .5); for (const { room, small } of BOTH) { const on = small ? " on a phone" : "";
    for (const x of mid) for (const d of [-.7, 0, .7]) assert.ok(room(x, S.track(x) + d) > .4, `${room(x, S.track(x) + d).toFixed(2)} m at ${say([x, S.track(x) + d])}${on}`);
    for (const x of mid) if (x > S.FROM + 1 && x < S.TO - 1) assert.ok(room(x, S.track(x) - 5.2) < .01, `you can walk into the bush at ${say([x, S.track(x) - 5.2])}${on}`);
    for (const x of [...S.SEATS, S.MARKER]) assert.ok(room(x, S.track(x) - 1.1) > .3, `${room(x, S.track(x) - 1.1).toFixed(2)} m in front of ${x}${on}`); } });

test("each length of the bush you can't walk through is convex, and nobody out walking is put in it", () => {
  for (const r of S.BUSH) { const t = r.map((p, i) => { const a = r[(i + 1) % 4], b = r[(i + 2) % 4]; return Math.sign((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])); }); assert.equal(new Set(t).size, 1, say(r[0])); const c = [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / 4); assert.ok(S.noPeople(...c), say(c)); }
  for (const x of [180, 200, 220]) assert.ok(!S.noPeople(x, S.track(x)), "people do walk the track"); });

test("the boulders keep off the track, past its black posts", () => {
  for (const W of EAST) for (const [x, z] of W.top) if (x > 174.7) assert.ok(z - S.track(x) > 1.2, `${(z - S.track(x)).toFixed(2)} m at ${say([x, z])}`);
  for (const W of EAST) { const r = [...W.top, ...W.toe.slice().reverse()]; for (const p of along(Array.from({ length: 40 }, (_, i) => [175 + i, S.track(175 + i) + .9]), .5)) assert.ok(!inside(r, ...p) && toLine([...r, r[0]], ...p) > .15, say(p)); } });
