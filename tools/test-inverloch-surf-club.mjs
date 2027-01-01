// The Inverloch Surf Life Saving Club, its garage, kiosk and way to the beach (town3d/inverloch-surf-club.mjs), on the town's own land: node --test tools/test-inverloch-surf-club.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { bays, insideRing } from "../town3d/inverloch-streets.mjs";
const { place, along, inside, toLine, LANDS } = await import("./inverloch/places-stub.mjs"), list = readFileSync(new URL("../town3d/inverloch-rods-list.mjs", import.meta.url), "utf8"), R = await import("../town3d/inverloch-surf-club.mjs?v=" + list.match(/inverloch-surf-club\.mjs\?v=(\d+)/)[1]);
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-surf-club.mjs"), lot = LOTS.find(l => l.name === "Surf beach");
const LEND = { lend: ["ripple", "gladeBush"] }, BOTH = [false, true].map(small => ({ small, ...place(["surfClub"], { small, ...LEND }) })), phone = small => small ? " on a phone" : "", say = p => p.map(v => v.toFixed(1)).join(", "), at = R.at;

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  const all = [...BOTH, place(["surfClub"], { land: LANDS.Medium, ...LEND })];
  for (const { parts } of all) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 26500, `${a} triangles`); assert.ok(b < a * .83, `${b} on a phone, ${a} on a computer`); });

const WAYS = { "into the garage, between the buggies, to the jet skis": [[-2424.6, 1019], [-2424.8, 1026], at(22.7, -1), at(22.7, 3), at(22.7, 5.6)], "in front of the garage to the way in": [at(27, -2.4), at(19, -2.4), at(17.5, -3.4), at(15, -3.7), at(14.7, -.4)],
  "along the front to the toilets": [at(12.4, -3.4), at(9, -3.6), at(7, -2.4), at(5.2, -1.8), at(5.15, -.7)], "from the car park between the posts to the kiosk's hatch": [[-2449.95, 1023.4], [-2449.95, 1028.6], at(-2.2, .4), at(-.8, 1.7)], "from the hatch to the members' door": [at(-.8, 1.7), at(-1, 5.6), at(-.8, 7.2)],
  "past the tables and down the track to the beach": [at(-3, 4), [-2453.6, 1040], [-2457, 1043.6], [-2470, 1045.6], [-2484, 1050.4], [-2497, 1055.4], [-2504, 1057.6], [-2511, 1060]], "across the grass, by the tables, to the bike hoops": [[-2409.1, 1024], [-2409.2, 1029], [-2404.4, 1033.2], [-2397, 1033.6], [-2392, 1033.4], [-2386.6, 1032.6]],
  "over the dune from the beach": [[-2434, 1068], [-2434, 1058], [-2434.6, 1054.4]] };
test("you can get about: into the garage, up to the kiosk and the doors, down to the beach and across the grass", () => {
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .1)) assert.ok(room(...p) > .4, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${phone(small)}`); });

test("the building, the deck, what's in the garage and the fences stop you", () => {
  for (const { small, room } of BOTH) { for (const [n, p] of Object.entries({ "west wing": at(6, 5), "its back": at(8, 13), kitchen: at(15, 12.4), tower: at(15, 4), deck: at(24, 13), "deck's end": at(29, 6), rack: at(25.7, 8.6), "the jet skis' trailer": at(22.7, 8.6), trailer: [-2397.3, 1027.2], van: [-2508.1, 1052.2], tank: at(2.3, 13.7) })) assert.equal(room(...p), 0, `${n}${phone(small)}`);
    // (all the way round the garage's walls, but for its door)
    const { u0, u1, v0, v1, u2, v2 } = R.IN, [d0, d1] = R.DOOR; for (const l of [[[d1, v0], [u1, v0], [u1, v1], [u2, v1], [u2, v2], [u0, v2], [u0, v0], [d0, v0]]]) for (const p of along(l.map(q => at(...q)), .3)) assert.ok(room(...p) < .06, `the garage's wall at ${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`);
    for (const p of along([at(.16, 11.2), at(.16, 18.3)], .3)) assert.ok(room(...p) < .06, `the brush fence at ${say(p)}${phone(small)}`); } });

test("you stand on the garage's floor and the concrete, and walk up over the dune without a step", () => {
  for (const { small, floor, land } of BOTH) { const inG = [at(22.7, 1), at(22.7, 5)].map(p => floor(...p)), out = at(22.7, -1); for (const y of inG) assert.ok(y > land(...out) + .28 && y < land(...out) + .5, `${y}`); assert.ok(Math.abs(inG[0] - floor(...out)) < .12, `the step up: ${(inG[0] - floor(...out)).toFixed(2)}${phone(small)}`);
    for (const l of [[[-2434, 1067], [-2434.6, 1049]], [[-2450, 1068], [-2450, 1049]], [[-2420, 1064], [-2420, 1047]], [[-2471, 1058], [-2440, 1056]], [[-2446, 1056], [-2397, 1051.4]]]) { let was = null; for (const p of along(l, .1)) { const y = floor(...p); if (was != null) assert.ok(Math.abs(y - was) < .13, `${(y - was).toFixed(2)} at ${say(p)}${phone(small)}`); was = y; } }
    const [x, z, h] = [-2436, 1053.8, R.duneAt(-2436, 1053.8)]; assert.ok(Math.abs(h - 1.65) < .01); assert.ok(Math.abs(floor(x, z) - land(x, z) - h - .035) < .01); } });

test("the car park's south side meets the club's concrete: its bays clear, the ute in its own, the posts between the sand and the asphalt", () => {
  const rows = lot.rows.map(r => bays(r)), ute = [-2427.65, 1021.05], own = rows.flat().find(b => insideRing(b.p, ...ute)); assert.ok(own && !own.full, "nobody else is parked in the ute's bay"); assert.deepEqual(rows.map(r => r.length), [18, 7, 5, 4, 3]);
  for (const [k, p] of lot.aprons.flat().map((p, i) => [i, p])) assert.ok(toLine([...R.APRON, R.APRON[0]], ...p) < 1.3, `the concrete's corner ${k}, ${say(p)}: ${toLine([...R.APRON, R.APRON[0]], ...p).toFixed(2)} m from where this file has it`);
  for (const b of rows.flat()) for (const p of [...b.p, b.mid]) { assert.ok(!R.APRON.length || !inside(R.APRON, ...p), `a bay on the concrete at ${say(p)}`); for (const { small, room } of BOTH) if (b !== own) assert.ok(room(...p) > .25, `a bay at ${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`); }
  // (the red flag's tied to the first of the kiosk's posts)
  for (const [x, z] of [...lot.posts, ...lot.trees]) for (const { small, room } of BOTH) assert.ok(room(x, z) > (x === -2447.9 ? .1 : .25), `the post or tree at ${x}, ${z}: ${room(x, z).toFixed(2)}${phone(small)}`);
  // the trail bike stands in an empty bay, off the concrete (the guided tour's buggy goes along that, since 1 January 2027), clear of the posts, the trees and the sign about joining (Inverloch's: Moorooka has one too, further up the file)
  const [x, z] = app.slice(app.indexOf("    inv: { planes: [{")).match(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: [-\d.]+, moto: "t"/).slice(1).map(Number), join = text("town3d/inverloch-landmarks.mjs").match(/Want to join the surf club\?".*?x: (-?[\d.]+), z: (-?[\d.]+)/).slice(1).map(Number); const its = rows.flat().filter(b => insideRing(b.p, x, z)); assert.ok(its.length === 1 && !its[0].full && its[0] !== own, `the bike's bay, ${its.length}`); assert.ok(!inside(R.APRON, x, z) && inside(R.APRON, ...join));
  for (const { room } of BOTH) { assert.ok(room(x, z) > 1.1, `${room(x, z)}`); assert.ok(room(...join) > .3); } for (const p of [...lot.posts, ...lot.trees, join]) assert.ok(Math.hypot(p[0] - x, p[1] - z) > 1.3, say(p)); });

test("its windows are between the floors and the roofs and don't overlap, and the garage's door is under the boards", () => {
  for (const [L, roof, lo, h0, h1] of [[R.WINDOWS.north, R.westRoof, R.WEST.foot, 3.79, 4.95], [R.WINDOWS.garage, R.eastRoof, R.EASTW.foot, 3.95, 5.66]]) L.forEach(([a, b], i) => { assert.ok(h0 > lo + .3 && h1 < Math.min(roof(a), roof(b)) - .3, `${a}`); if (i) assert.ok(a > L[i - 1][1] + .2); }); assert.ok(R.DOOR[2] < R.EASTW.foot - .3 && R.IN.h < R.FLOOR2); });

test("nobody made up stands in it, the town's own path through it is gone, and the model leaves its box out only when this has loaded", () => {
  for (const p of [at(5, 5), at(23, 3), at(29, 8), at(15, 0)]) assert.ok(R.noPeople(...p), say(p)); for (const p of [[-2460, 1044], [-2424, 1012], [-2434, 1075]]) assert.ok(!R.noPeople(...p), say(p)); assert.ok(R.clearings.length > 6 && R.clearings.every(c => c.roads && c.latLon.length > 2));
  assert.match(text("town3d/inverloch-model-v78-13cee243.js"), /if\(!globalThis\.anOwnClub\)\{/); assert.ok(app.includes("globalThis.anOwnClub = !!rodAsset?.PLACES?.surfClub;")); assert.ok(!/installSurfClub|clubAsset/.test(app)); assert.match(list, /thompsonReserve, surfClub/); });

test("New to check puts you somewhere clear, looking at the garage and the kiosk", () => {
  const L = app.slice(app.indexOf("const INV_NEW = [")), spot = name => L.match(new RegExp(`\\["${name}.*?", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)).slice(1).map(Number), sees = ([x, z, yaw], ring, far) => { const d = [-Math.sin(yaw), -Math.cos(yaw)]; return along([[x, z], [x + d[0] * far, z + d[1] * far]], .2).some(p => inside(ring, ...p)); };
  const garage = spot("The surf club, from Rod's photos"), kiosk = spot("The surf club's kiosk"), beach = spot("The way to the surf beach"); for (const { small, room } of BOTH) for (const q of [garage, kiosk, beach]) assert.ok(room(q[0], q[1]) > .6, `${say(q)}: ${room(q[0], q[1]).toFixed(2)}${phone(small)}`);
  assert.ok(sees(garage, [at(19, 0), at(26, 0), at(26, 8), at(19, 8)], 16)); assert.ok(sees(kiosk, [at(0, .4), at(1.5, .4), at(1.5, 3.4), at(0, 3.4)], 12)); assert.ok(sees(beach, [[-2470, 1043], [-2470, 1049], [-2486, 1054], [-2486, 1046]], 34)); });

test("nothing here is anybody's: no phone numbers, web addresses, prices or makers' names", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]).join(" "); assert.match(says, /KIOSK/); assert.match(says, /SURF RESCUE/); assert.doesNotMatch(says.replace("CALL 000", ""), /\d{2}|www|\.com|@|\$/); assert.doesNotMatch(SRC, /Can-?Am|Polaris|Holden|Isuzu|Tohatsu|Ampol|Bennett|Magnum|Streets|Boeing|Ray White|LSV ?\d|INV ?\d/i); });
