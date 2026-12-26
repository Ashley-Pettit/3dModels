// The bush on the corner of Cashin Street, across from Mitre 10 (town3d/inverloch-cashin-bush.mjs), on the town's own land: node --test tools/test-inverloch-cashin-bush.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
const { place, along, inside, toLine, LANDS, PLACES } = await import("./inverloch/places-stub.mjs"), text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), list = text("town3d/inverloch-rods-list.mjs"), app = text("app.html"), SRC = text("town3d/inverloch-cashin-bush.mjs"), town = JSON.parse(text("town3d/town.json"));
const B = await import("../town3d/inverloch-cashin-bush.mjs?v=" + list.match(/inverloch-cashin-bush\.mjs\?v=(\d+)/)[1]), { TRACK, DRIVE, FOOTPATH, GUM, SIGN, STOP, FRONT, BEHIND, GARDEN, CYPRESS, CLUMPS, BED, trackZ } = B;
const lend = ["ripple", "gladeBush"], BOTH = [false, true].map(small => ({ small, ...place(["cashinBush"], { small, lend }) })), phone = small => small ? " on a phone" : "", say = p => p.map(v => v.toFixed(1)).join(", ");
const pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]), roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: pts(r[5]) }));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const land of [LANDS.High, LANDS.Medium]) for (const small of [false, true]) { const { parts } = place(["cashinBush"], { small, land, lend }); for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(q => `${q.area} square metres at ${q.at}: ${q.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 8000, `${a} triangles`); assert.ok(b < a * .92, `${b} on a phone, ${a} on a computer`); });

test("the paths it's set out from are the town's own, and all of them stay clear, the drive too", () => {
  for (const [n, l, half] of [["track", TRACK, .9], ["footpath", FOOTPATH, .9], ["drive", DRIVE, 1.4]]) { const r = roads.find(q => l.every(p => q.line.some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < .2))); assert.ok(r, `the town has no ${n} there now`); assert.ok(Math.abs(r.half - half) < .01, n); for (const { small, room } of BOTH) for (const p of along(l, .2)) assert.ok(room(...p) > half + .1, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${phone(small)}`); }
  for (const { walls } of BOTH) for (const w of walls) for (const p of along([...w, w[0]], .3)) for (const r of roads) if (r.kind <= 3 && r.line.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 90)) assert.ok(toLine(r.line, ...p) > r.half + .6, `something's in a street at ${say(p)}`); });

const WAYS = { "from the bus stop round the gum to the sign": [[-1122.8, -972], [-1128.4, -970.4], [-1130, -965], [-1131.6, -963.2]], "off the footpath on to the lawn, past the bed": [[-1133, -949.6], [-1141.6, -949.8], [-1141.2, -955.6], [-1140.9, -961.5], [-1141.6, -967], [-1141.4, -973]], "over the paddock to the end of the belt": [[-1124.4, -977], [-1132, -988], [-1133.6, -998]], "between the posts from the drive to the track": [[-1166.4, -972], [-1160, -979], [-1155.2, -978.6], [-1155.2, -982.1]] };
test("you can get about, and the gums, the sign, the posts and the bus stop stop you", () => {
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .1)) assert.ok(room(...p) > .38, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${phone(small)}`); for (const [n, p] of Object.entries({ gum: GUM, sign: SIGN, stop: STOP, ...Object.fromEntries([...FRONT, ...BEHIND, ...GARDEN, ...CYPRESS, ...CLUMPS].map((q, i) => ["plant " + i, q])) })) assert.ok(room(p[0], p[1]) < .1, `${n}${phone(small)}`); } });

test("the limb goes over the track high enough to walk under, and nothing else hangs lower than that over the paths", () => {
  for (const { small, parts, land } of BOTH) { let over = 1e9; for (const { positions: P, onGround } of parts) if (!onGround) for (let i = 0; i < P.length; i += 9) for (let a = 0; a <= 1; a += .25) for (let b = 0; a + b <= 1; b += .25) { const [x, y, z] = [0, 1, 2].map(k => P[i + k] * (1 - a - b) + P[i + 3 + k] * a + P[i + 6 + k] * b); if (toLine(TRACK, x, z) < .85 || toLine(FOOTPATH, x, z) < .85) over = Math.min(over, y - land(x, z)); }
    assert.ok(over > 2.05 && over < 3.4, `${over.toFixed(2)} m over the path${phone(small)}`); } });

test("the belt keeps north of the track, the bed holds its plants and its sign, and nobody made up stands in either", () => {
  for (const [x, z, , w] of [...FRONT, ...BEHIND]) { assert.ok(trackZ(x) - z > 3.2, `a gum ${(trackZ(x) - z).toFixed(1)} m off the track at ${x}, ${z}`); if (w > 3) assert.ok(B.noPeople(x, z), `${x}, ${z}`); } for (const p of [...CLUMPS, SIGN]) assert.ok(inside(BED, p[0], p[1]), say(p.slice(0, 2))); assert.ok(!B.noPeople(-1130, -960) && !B.noPeople(-1160, -984.8) && !B.noPeople(-1145, -950));
  const all = [...FRONT, ...BEHIND]; for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 4, `two gums in one spot at ${say(a.slice(0, 2))}`); assert.ok(PLACES.cashinBush); const kit = s => s.match(/inverloch-kit\.mjs\?v=(\d+)/)[1]; assert.equal(kit(SRC), kit(list)); });

test("the lawn goes over the asphalt round the care home, up to its walls and not into them", () => {
  const { parts, land } = BOTH[0], T = parts.filter(p => p.onGround).flatMap(({ positions: p }) => Array.from({ length: p.length / 9 }, (_, k) => [0, 3, 6].map(j => [p[k * 9 + j], p[k * 9 + j + 2]]))), laid = (x, z) => T.some(r => inside(r, x, z)); assert.ok(land(-1145, -955) > 20);
  for (const p of [[-1140, -940], [-1145, -955], [-1155, -965], [-1165, -980], [-1185, -993], [-1170, -950], [-1180, -970], [-1200, -940]]) assert.ok(laid(...p), `no lawn at ${say(p)}`); for (const p of [[-1190, -950], [-1205, -975], [-1210, -1000], [-1126, -940]]) assert.ok(!laid(...p), `lawn at ${say(p)}`); });

test("New to check puts you somewhere clear, looking at the gum and the sign, and up the track", () => {
  const L = app.slice(app.indexOf("const INV_NEW = [")), spot = n => L.match(new RegExp(`\\["${n}.*?", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)).slice(1).map(Number), sees = ([x, z, yaw], q, r, far) => { const d = [-Math.sin(yaw), -Math.cos(yaw)]; return along([[x, z], [x + d[0] * far, z + d[1] * far]], .2).some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < r); };
  const a = spot("The bush across from Mitre 10"), b = spot("Under the limb"); for (const { room } of BOTH) for (const q of [a, b]) assert.ok(room(q[0], q[1]) > .8, say(q)); assert.ok(sees(a, SIGN, 1, 16)); assert.ok(sees(b, [-1146, -978.6], 2.5, 20)); });

test("nothing here is anybody's: no phone numbers, web addresses, badges or council names, and it says what's a guess", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g), ...SRC.matchAll(/"([A-Z][A-Z -]+)"/g)].map(q => q[2] ?? q[1]).join(" "); assert.match(says, /Care Community/); assert.match(says, /KEEP TO/); assert.doesNotMatch(says, /\d|www|\.com|@|\$|shire|ventia|opal/i); assert.match(SRC, /\/\/ Guesses: /); assert.doesNotMatch(SRC.replace(/^\s*\/\/.*$/gm, ""), /addEventListener|fetch\(|setInterval|innerHTML/); });
