// Inverloch Men's Shed, its garage, yard and garden, and the car park out the front (town3d/inverloch-mens-shed.mjs), on the town's own land: node --test tools/test-inverloch-mens-shed.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-mens-shed.mjs?v=2";
import { at as roomsAt, isGravel } from "../town3d/inverloch-club-rooms.mjs?v=5";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-mens-shed.mjs"), A = S.at, say = p => (p || []).map(v => v.toFixed(1)).join(", "), { long: L, inner: LI, deep: D } = S.SIZE;
const LEND = { lend: ["ripple", "gladeBush", "shop"] }, BOTH = [false, true].map(small => ({ small, ...place(["mensShed"], { small, ...LEND }) })), base = land => land(...A(15.4, 7.4)) + .1;
const least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const WALKS = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; });

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["mensShed"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  const [a, b] = BOTH.map(q => q.parts.reduce((n, p) => n + p.positions.length / 9, 0)); assert.ok(a < 10800, `${a} triangles`); assert.ok(b < a * .75, `${b} on a phone, ${a} on a computer`); });

test("the land's level under it, on every graphics level: none of the hill comes up through a floor", () => {
  for (const [level, land] of Object.entries(LANDS)) { const F = base(land), { floor } = place(["mensShed"], { land, ...LEND }), clear = (n, x, z, least) => { const h = floor(x, z) - land(x, z); assert.ok(h >= least, `${level}: the land's ${(-h).toFixed(2)} m over ${n} at ${say([x, z])}`); };
    assert.ok(Math.abs(land(...A(3, 3)) - land(...A(27, 12))) < .02, "level from end to end"); for (let u = LI + .1; u < L; u += .4) for (let v = .1; v < D; v += .4) clear("the walkway", ...A(u, v), .02);
    for (let x = -368.8; x < -360; x += .5) for (let z = -497.8; z < -489; z += .5) clear("the garage's floor", x, z, .02); for (const [a, b, c] of S.SLAB) for (const [i, j] of [[.33, .33], [.1, .1], [.8, .1], [.1, .8]]) clear("the slab", ...A(a[0] + (b[0] - a[0]) * i + (c[0] - a[0]) * j, a[1] + (b[1] - a[1]) * i + (c[1] - a[1]) * j), .02);
    // (and the lawn's as high as the wall that holds it up, all along)
    for (const [x, z, h] of S.WALL.slice(0, 6)) { const y = floor(x - .5, z - .1) - F; assert.ok(y > h - .22 && y < h + .06, `${level}: the lawn's at ${y.toFixed(2)}, the wall's top at ${h} by ${say([x, z])}`); } } });

test("you can walk up to every door, up and down the steps and right through the covered walkway, and round behind", () => {
  const WAYS = { "from the car park to the roller door": [[-357, -514], A(-4, -9), A(1, -4.6), A(3, -.5)], "to the east wing's door": [A(3, -1.5), A(5.4, -.5)], "over the lawn to the steps": [[-388, -515], A(29.8, -7), A(29.8, -1.8)], "down the steps and through the walkway": [A(29.8, -1.8), A(29.8, -.3), A(29.55, .6), A(29.55, 14)], "to the wall's door": [A(29.55, 7.3), A(28.4, 7.3)],
    "behind the garage to the back door": [[-352.6, -501], [-352.6, -488], [-357.5, -485], [-361.5, -486], [-367, -484.4], A(-2, 11), A(-.6, 10.3)], "into the garage": [[-364.5, -503], [-364.5, -496]], "in off the street": [[-404, -532], [-380, -530.5], [-362, -524], [-357, -514]], "to the club rooms": [[-357, -514], [-346, -512]], "down the avenue": [[-409.2, -480.5], [-407.15, -495.1], [-405.75, -503.9], [-404.3, -515.7], [-403.1, -526]] };
  for (const { small, room, floor } of BOTH) for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .36, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); let y = null; for (const p of along(l, .1)) { const h = floor(...p); if (y != null) assert.ok(Math.abs(h - y) < (/steps/.test(n) ? .3 : .2), `${n}: a step of ${(h - y).toFixed(2)} m at ${say(p)}`); y = h; } } });

test("the walls, the wall of sleepers, the wire fences and the hedge stop you", () => {
  for (const { small, room } of BOTH) { const on = small ? " on a phone" : "", stops = (n, l, near = .3) => { for (const p of along(l, .15)) assert.ok(room(...p) < near, `${n}: a gap at ${say(p)}${on}`); };
    stops("the shed", [A(0, .1), A(LI, .1), A(LI, D - .1), A(0, D - .1), A(0, .1)], .12); stops("the walkway's west side", [A(L, .1), A(L, D - .1)]); stops("the lawn's edge", S.WALL.map(p => p.slice(0, 2)), .2); stops("the corner's fence", [[-393.6, -479.85], [-406.1, -482.2], [-405.3, -495.1]], .2); stops("the hedge", [[-391.6, -478.8], [-385, -477.8], [-377.6, -477.2]], .7);
    for (const p of [A(10, 7), [-366, -492], [S.POLE[0], S.POLE[1]], [-366.5, -478.6], A(-.6, 12.3), A(10.2, -1.35), A(23.95, -1.6)]) assert.ok(room(...p) < .06, `${say(p)}: ${room(...p).toFixed(2)}${on}`); } });

test("nobody made up is in the shed, the yard or the garden, and none of the town's walks goes through them", () => {
  for (const p of [A(10, 7), A(29.5, 7), A(12, -1), [-366, -492], [-356, -492], [-366, -484], [-385, -478]]) assert.ok(S.noPeople(...p), say(p)); for (const p of [[-407.2, -495], [-385, -515], [-360, -520], [-390, -531], [-385, -474]]) assert.ok(!S.noPeople(...p), say(p));
  for (const l of WALKS) for (const p of along(l, .5)) assert.ok(!S.noPeople(...p), `there's a walk through it at ${say(p)}`); });

test("the gravel runs on from the club rooms', and the map's tan tracks are taken up under it", () => {
  for (let v = -6; v < 22.5; v += 1.5) { const p = roomsAt(55.4, v); assert.ok(inside(S.PARK, ...p) && isGravel(55.4, v), `a gap in the gravel at ${say(p)}`); }
  const roads = S.clearings.filter(c => c.roads); assert.ok(roads.length >= 5); const back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]); for (const p of [[-400, -533.5], [-380, -530.8], [-360, -528.1], [-361, -520.2], [-353.5, -508.9], [-348.5, -502.3]]) assert.ok(roads.some(c => inside(back(c), ...p)), `the map's track is still there at ${say(p)}`); });

test("nothing on it is anybody's number, name or page, the guesses are owned up to, and New to check looks at it", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]).join(" "); assert.match(says, /Inverloch Men's Shed/); assert.match(says, /Merv Riley/); assert.match(says, /DISABLED/); assert.doesNotMatch(says, /\d{3}|www|\.com|@|\$|Micronair|Cardinia/i); assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out: cameras/);
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["Inverloch Men's Shed", A(9, 0), 20], ["The Men's Shed's garage", [-366, -495.2], 18], ["The Men's Shed's banner", A(L, 7.4), 12], ["Behind the Men's Shed", A(0, 11), 14]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .45, `${n}: ${l.toFixed(1)} m off, ${(off * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .15); for (const { room } of BOTH) assert.ok(room(x, z) > .5, `${n}: ${room(x, z).toFixed(2)}`); } });
