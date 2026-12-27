// The information shelter by beach track 27, the track and the bush round it (town3d/inverloch-info-shelter.mjs), on the town's own land: node --test tools/test-inverloch-info-shelter.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-info-shelter.mjs?v=1";
import * as G from "../town3d/inverloch-glade-bush.mjs?v=3";
import { SPOTS } from "../town3d/inverloch-animals.mjs?v=5";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-info-shelter.mjs"), num = v => +v, say = p => p.map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush"] }, BOTH = [false, true].map(small => ({ small, ...place(["infoShelter"], { small, ...LEND }) }));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  BOTH.push({ small: false, ...place(["infoShelter"], { land: LANDS.Medium, ...LEND }) });
  for (const { parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  BOTH.pop(); const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 9500, `${a} triangles`); assert.ok(b < a * .9, `${b} on a phone, ${a} on a computer`); });

test("it's where the aerial has its roof, not in Rainbow Park, and there's one of it", () => {
  assert.ok(Math.hypot(S.spot(0, 0)[0] + 105.4, S.spot(0, 0)[1] + 135.3) < .5); assert.doesNotMatch(text("town3d/inverloch-rainbow-park.mjs"), /INFO|information shelter|maps/); });

test("you can walk under it and round the boards, sit on the seat, and take the track right through the bush to the beach", () => {
  const WAYS = { "to the beach": [...S.TRACK, [-103.1, -96.6], [-102.4, -90]], "in from the grass": [[-111, -138.4], S.spot(-2.4, -.2), S.spot(-1.05, -.2), S.spot(-1.05, .9)], "round the boards": [S.spot(-1.05, -1.05), S.spot(1.05, -1.05), S.spot(1.05, 1.05), S.spot(-1.05, 1.05)], "in from the track": [[-104, -141], S.spot(.2, -2.6), S.spot(.2, -1.1)], "to the seat": [[-104.1, -142.4], [-102.4, -141.7]], "to the table": [[-117, -137], [-115.8, -133.7]] };
  for (const { small, room, floor } of BOTH) for (const [n, l] of Object.entries(WAYS)) { let y = null; for (const p of along(l, .1)) { assert.ok(room(...p) > .36, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${small ? " on a phone" : ""}`); const h = floor(...p); if (y != null) assert.ok(Math.abs(h - y) < .12, `${n}: a step of ${(h - y).toFixed(2)} m at ${say(p)}`); y = h; } } });

test("the posts, the boards and the bush stop you, all the way round it, and it joins the Glade's", () => {
  for (const { small, room } of BOTH) { for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6], [0, 0]]) assert.equal(room(...S.spot(a, b)), 0); for (const r of [S.BUSH.west, S.BUSH.east.slice(0, -5)]) for (const p of along(r, .5)) assert.ok(room(...p) < 1.05, `the bush at ${say(p)}: ${room(...p).toFixed(2)}${small ? " on a phone" : ""}`); }
  for (const p of S.BUSH.east.slice(-4)) assert.ok(inside(G.BUSH.west, ...p) || toLine([...G.BUSH.west, G.BUSH.west[0]], ...p) < 2.5, `${say(p)} leaves a gap`); });

test("people keep off it but for the track, no gull or wombat is left in the bush, and the two old gums stay", () => {
  for (const p of along(S.TRACK, .5)) assert.ok(!S.noPeople(...p), say(p)); for (const p of [[-112, -118], [-92, -112], S.spot(0, 0), S.TABLE, S.SEAT, [-96, -146]]) assert.ok(S.noPeople(p[0], p[1]), say(p.slice(0, 2)));
  for (const [x, z, r = 0] of [...SPOTS.gulls, ...SPOTS.wombats, ...SPOTS.koalas.map(k => [k[2], k[3]])]) for (const ring of Object.values(S.BUSH)) assert.ok(!inside(ring, x, z) && toLine([...ring, ring[0]], x, z) > r, `one at ${x}, ${z}`);
  const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]; for (const { latLon } of S.clearings) for (const g of [[-124.5, -112.5], [-128.25, -119]]) assert.ok(!inside(latLon.map(metres), ...g), `${g}`); });

test("the boards say nothing anybody else wrote, and New to check looks at the shelter", () => {
  const says = [...SRC.matchAll(/(?:text|history)\((["'`])(.*?)\1/g)].map(q => q[2]).join(" "); assert.match(says, /INVERLOCH IN THE OLD DAYS/); assert.doesNotMatch(says, /\d{4}|www|\.com|@|\$/);
  const [x, z, yaw] = app.slice(app.indexOf("const INV_NEW = [")).match(/\["The information shelter, where it really is".*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(num), d = [-Math.sin(yaw), -Math.cos(yaw)];
  assert.ok(along([[x, z], [x + d[0] * 14, z + d[1] * 14]], .1).some(p => inside(S.FLOOR, ...p))); for (const { room } of BOTH) assert.ok(room(x, z) > 1); });
