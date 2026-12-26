// The yards on Wonthaggi Road's service road past the mini golf, and the track beside them (town3d/inverloch-wonthaggi-yards.mjs), on the town's own land: node --test tools/test-inverloch-wonthaggi-yards.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import * as lucky from "../town3d/inverloch-lucky13.mjs";
import * as E from "../town3d/inverloch-estate.mjs";
const { place, along, inside, LANDS, PLACES } = await import("./inverloch/places-stub.mjs"), text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), list = text("town3d/inverloch-rods-list.mjs"), app = text("app.html"), SRC = text("town3d/inverloch-wonthaggi-yards.mjs");
const Y = await import("../town3d/inverloch-wonthaggi-yards.mjs?v=" + list.match(/inverloch-wonthaggi-yards\.mjs\?v=(\d+)/)[1]), { at, uv, FN, EDGE, SHED, REAR, GATE, LEAF, TRUCK, OPEN, TRACK, PALING, TREES } = Y;
const lend = ["ripple", "gladeBush"], BOTH = [false, true].map(small => ({ small, ...place(["yards", "lucky"], { small, lend }) })), phone = small => small ? " on a phone" : "", say = p => uv(...p).map(v => v.toFixed(1)).join(", "), rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]].map(p => at(...p));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const land of [LANDS.High, LANDS.Medium]) for (const small of [false, true]) { const { parts } = place(["yards", "lucky"], { small, land, lend }); for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(q => `${q.area} square metres at ${q.at}: ${q.of.join(" and ")}`), []); }
  const [a, b] = [false, true].map(small => place(["yards"], { small, lend: ["lucky", ...lend] }).made.triangles); assert.ok(a < 7600, `${a} triangles`); assert.ok(b < a * .84, `${b} on a phone, ${a} on a computer`); });

const WAYS = { "along the footpath, past it all": [at(168, FN(168) - 1.1), at(186, FN(186) - 1.1), at(205, FN(205) - 1.1), at(216, FN(216) - 1.1)], "in at the gate, up to the shed's door": [at(190.6, FN(190.6) - 3), at(191.1, -60), at(191.4, -50), at(194, -34), at(194.4, -27.9)],
  "round the truck and past the firewood": [at(191.1, -60), at(194.6, -57.4), at(195, -51), at(200.6, -51.6), at(203.4, -56)], "along the open shed and the red car": [at(194, -40), at(198.4, -41), at(200.4, -44.6)], "down the side to the shed at the back": [at(188, -46), at(188, -24), at(188, -8), at(189, 4)], "in at the builders' gate": [at(170, -59), at(170.4, -50), at(172.6, -40)],
  "in to the track between the posts": [at(209.6, FN(209.6) - 1.2), [-897.45, -1041.4], TRACK[1], TRACK[2]], "down the track": TRACK.slice(1) };
test("you can get about: along the path, in at the gate, round the yard and down the track", () => { for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .1)) assert.ok(room(...p) > .38, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${phone(small)}`); });

test("the fences, the sheds and what's in the yard stop you", () => {
  const T = (a, b) => at(TRUCK.u + TRUCK.way[0] * a - TRUCK.way[1] * b, TRUCK.v + TRUCK.way[1] * a + TRUCK.way[0] * b), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (const { small, room } of BOTH) { for (const [n, p] of Object.entries({ "the shed": at((SHED.u0 + SHED.u1) / 2, (SHED.v0 + SHED.v1) / 2), "the one behind": at((REAR[0] + REAR[1]) / 2, 0), "the truck's tray": T(1, 0), "its cab": T(5, 0), "the firewood": at(...Y.along(9.6).map((q, i) => q + [.8, 2.2][i])), "the red cages": at(186.9, -55.4), "the open shed": mid(OPEN.a, [OPEN.b[0] + 2.6, OPEN.b[1] + 1.8]) })) assert.equal(room(...p), 0, `${n}${phone(small)}`);
    const shut = { "the wire east of the gate": [at(...Y.along(.1)), at(...Y.along(14.4))], "the shut leaf": [at(GATE[0], FN(GATE[0])), at(GATE[1], FN(GATE[1]))], "the open one": [at(GATE[2], FN(GATE[2])), at(...LEAF)], "the builders' wire, behind their banners": [at(172.2, FN(172.2)), at(185.2, FN(185.2))], "the paling fence": PALING, "the yard's east side": [at(205.4, -50), at(205.6, 4)] };
    for (const [n, l] of Object.entries(shut)) for (const p of along(l, .3)) assert.ok(room(...p) < .16, `${n} at ${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`); } });

test("nothing stands in the road, the shed stands where the town's plain house was, and the trees keep off the track and the shed", () => {
  for (const { walls } of BOTH) for (const w of walls) for (const p of along([...w, w[0]], .4)) { const [u, v] = uv(...p); if (u > 171 && u < 216) assert.ok(v > EDGE(u) + .5, `something's in the road at ${say(p)}`); }
  const Z = q => [(q[1] - 145.73) * 87072, -(q[0] + 38.637) * 111008.5]; assert.ok(Y.clearings.some(c => inside(c.latLon.map(Z), -918.5, -993.75)), "the packed house is still there"); assert.ok(inside(rect(SHED.u0 - 1.5, SHED.u1 + 1.5, SHED.v0 - 1.5, SHED.v1 + 1.5), -918.5, -993.75));
  for (const [x, z] of TREES) { for (const q of along(TRACK, .3)) assert.ok(Math.hypot(q[0] - x, q[1] - z) > 1.3, `a tree on the track at ${x}, ${z}`); const [u] = uv(x, z); assert.ok(u > 204.6, `a tree in the yard at ${x}, ${z}`); } });

test("the builders' way in, banners and colour are the photo's, and each file is loaded as one copy", () => {
  const L = text("town3d/inverloch-lucky13.mjs"); assert.match(L, /wire\(NE\(185\.4\), NE\(172\.1\)\); wire\(NE\(168\), NE\(164\.9\)/); assert.equal(L.match(/WALL = (0x[0-9a-f]+)/)[1], SRC.match(/WALL = (0x[0-9a-f]+)/)[1]); assert.equal(FN(180), lucky.FN(180)); assert.ok(PLACES.yards && PLACES.lucky);
  const plan = E.groundPlan(); for (const [u, v] of [[190, -40], [200, -20], [198, -60]]) assert.equal(E.kindAt(plan, u, v), 0, `the estate paints ${u}, ${v}`); const kit = s => s.match(/inverloch-kit\.mjs\?v=(\d+)/)[1]; assert.equal(kit(SRC), kit(list)); assert.ok(Y.noDash(...at(200, 1.2 - .3768 * 200))); assert.ok(!Y.noDash(...at(100, 1.2 - .3768 * 100)) && !Y.noDash(-900, -1000)); });

test("New to check puts you somewhere clear, looking at the yard and up the track", () => {
  const L = app.slice(app.indexOf("const INV_NEW = [")), spot = n => L.match(new RegExp(`\\["${n}.*?", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)).slice(1).map(Number), sees = ([x, z, yaw], ring, far) => { const d = [-Math.sin(yaw), -Math.cos(yaw)]; return along([[x, z], [x + d[0] * far, z + d[1] * far]], .2).some(p => inside(ring, ...p)); };
  const a = spot("The yards past the mini golf"), b = spot("The track beside the yards"); for (const { room } of BOTH) for (const q of [a, b]) assert.ok(room(q[0], q[1]) > .9, say(q)); assert.ok(sees(a, rect(GATE[0], GATE[2] + 3, FN(190) - 2, -50), 30)); assert.ok(sees(b, [[-898, -1036], [-893, -1036], [-892, -1028], [-898, -1028]], 18)); });

test("nothing here is anybody's: no phone numbers, web addresses, prices or makers' names, and it says what's a guess", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g), ...SRC.matchAll(/\["([A-Z][^"]*)"/g)].map(q => q[2] ?? q[1]).join(" "); assert.match(says, /HARVEY'S/); assert.match(says, /FIREWOOD/); assert.doesNotMatch(says, /\d|www|\.com|@|\$/); assert.doesNotMatch(SRC, /Kubota|Isuzu|Hino|Nissan|Mitsubishi|T AND L|T & L|Cromax|VACC|5674|0401|0419|0407/i); assert.match(SRC, /\/\/ Guesses: /); assert.doesNotMatch(SRC.replace(/^\s*\/\/.*$/gm, ""), /addEventListener|fetch\(|setInterval|innerHTML/); });
