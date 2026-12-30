// Round the oval at Thompson Reserve (town3d/inverloch-thompson-reserve.mjs, with its bush by inverloch-scrub.mjs), on the town's own land: node --test tools/test-inverloch-thompson-reserve.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
const { place, along, inside, LANDS } = await import("./inverloch/places-stub.mjs"), R = await import("../town3d/inverloch-thompson-reserve.mjs?v=6"), C = await import("../town3d/inverloch-thompson.mjs");
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), app = text("app.html"), SRC = text("town3d/inverloch-thompson-reserve.mjs"), num = v => +v;
const LEND = { lend: ["ripple", "gladeBush", "hub"] }, BOTH = [false, true].map(small => ({ small, ...place(["thompsonReserve"], { small, ...LEND }) })), phone = small => small ? " on a phone" : "", say = p => p.map(v => v.toFixed(1)).join(", ");

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  BOTH.push({ small: false, ...place(["thompsonReserve"], { land: LANDS.Medium, ...LEND }) });
  for (const { parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  BOTH.pop(); const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 14200, `${a} triangles`); assert.ok(b < a * .9, `${b} on a phone, ${a} on a computer`); });

test("you can get about: down the drive, past the sheds to the huts, round the oval, into the nets and out to Cuttriss Street", () => {
  const WAYS = { "down the drive from the highway": [[746.2, -1262], [746.2, -1234], [749, -1218], [750.4, -1208.6]], "between the yard and the sheds, to the huts": [[750.4, -1208.6], [756.6, -1208], [757.8, -1201], [759.6, -1196.6], [760.4, -1190.6], [764, -1188.4]],
    "across the front of the sheds": [[759.6, -1196.6], [760.6, -1199.8]], "round behind them": [[747.6, -1222], [751.4, -1231], [760, -1233], [770.4, -1232.4]], "round the oval from Cuttriss Street": [[948, -1129.4], [912, -1127], [872, -1125.6], [868.2, -1133], [871.4, -1145], [862, -1168], [850, -1183.6], [829, -1197], [806, -1198.4]],
    "round the screen and in by the gate": [[806, -1198.4], [803.4, -1200.6], [802.6, -1203.4], [800.75, -1202.95], [799, -1202.2], [799.36, -1200.16], [797.2, -1199.6], [791, -1203]], "between two of the nets": [[791, -1203], [786.6, -1206.9], [781.2, -1227.9]], "by the gap in the inside fence to the far lane": [[791, -1203], [785.4, -1197.6], [783.1, -1196.4], [781, -1197.6], [778, -1210]],
    "on to the oval, between the pickets and the posts": [[764, -1188.4], [763.8, -1185], [768, -1179], [776, -1150]], "the BMX track": R.BMX.slice(1), "up to its start": [[930.4, -1201], [930.2, -1211], [925.5, -1210.6], [925.5, -1206.6]] };
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .1)) assert.ok(room(...p) > .4, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${phone(small)}`); });

test("the pavilion, the yard, the sheds, the huts, the nets, the posts and the bush stop you", () => {
  for (const { small, room } of BOTH) { for (const [n, p] of Object.entries({ pavilion: R.at(11, 7), "its low wing": R.at(9, 14), sheds: R.shed(12, 4), "the low shed": R.shed(9, 11), gate: [868.2, -1116.1], tower: [728.4, -1160.8] })) assert.equal(room(...p), 0, `${n}${phone(small)}`);
    for (const q of Object.keys(R.HUTS)) assert.equal(room(R.HUTS[q][0], R.HUTS[q][1]), 0, `${q}${phone(small)}`); for (const l of [R.PICKETS, R.SITE, R.SITE_WEST]) for (const p of along(l, .4)) assert.ok(room(...p) < .1, `the fence at ${say(p)}${phone(small)}`);
    for (const l of [...Object.values(R.BUSH), ...R.CLUMPS.map(r => [...r, r[0]])]) for (const p of along(l, .6)) assert.ok(room(...p) < .75, `the bush at ${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`);
    // (you're stopped at the outside of the nets all the way round, but for the gate)
    const open = along([...R.CAGE, R.CAGE[0]], .1).filter(p => room(...p) > .36); assert.ok(open.length && open.every(p => Math.hypot(p[0] - 798.7, p[1] + 1200) < 1.1), `open at ${open.slice(0, 3).map(say)}${phone(small)}`); } });

test("the tracks through the bush and the cricket pitch are clear, and nobody walking about town goes through any of it", () => {
  const tracks = [[[701.2, -1122.8], [699.6, -1113.2], [692.8, -1087.8], [677.9, -1085.3]], [[840.5, -1052.5], [853.4, -1047], [863, -1046]]]; for (const l of tracks) { for (const { small, room } of BOTH) for (const p of along(l, .3)) assert.ok(room(...p) > .7, `the track at ${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`); for (const p of along(l, .5)) assert.ok(!R.noPeople(...p), `the track at ${say(p)}`); }
  for (const { room } of BOTH) for (let a = 0; a < 6.3; a += .3) for (const r of [0, 6, 14]) assert.ok(room(786.1 + Math.cos(a) * r, -1106.1 + Math.sin(a) * r) > 3, `${a}, ${r}`); assert.ok(C.art || C.build);
  for (const p of [R.at(10, 8), R.shed(10, 4), [764.5, -1192.9], [785, -1215], [848, -1200], [746, -1240], [728.4, -1160.8]]) assert.ok(R.noPeople(...p), say(p)); for (const p of [[790, -1140], [868, -1140], [897, -1140], [925, -1185]]) assert.ok(!R.noPeople(...p), say(p)); });

test("the car park is sealed with its bays marked, the parked car's clear of everything, and the old plain buildings are gone", () => {
  const lot = LOTS.find(l => l.name === "Thompson Reserve"); assert.equal(lot.tone, "asphalt"); assert.equal(lot.rows.reduce((n, r) => n + r.n, 0), 16); assert.ok(!lot.logs && lot.rows.every(r => !r.plain)); assert.ok(!LOTS.some(l => /golf/i.test(l.name)));
  for (const { small, room } of BOTH) for (const c of R.cars) for (const [a, b] of [[0, 2.2], [0, -2.2], [.9, 0], [-.9, 0]]) { const s = Math.sin(c.heading), k = Math.cos(c.heading), p = [c.x + s * b + k * a, c.z + k * b - s * a]; assert.ok(room(...p) > .4, `${say(p)}: ${room(...p).toFixed(2)}${phone(small)}`); }
  assert.ok(R.gone(764.5, -1211.6) && R.gone(739.6, -1185.2) && !R.gone(764.5, -1192.9)); assert.ok(R.clearings.some(c => c.roads)); assert.ok(town.roads.length); });

// Ash's list of known issues, 30 December 2026: "The street is too narrow at one lane off Cuttriss Street". The road in was laid over its edge
test("the road in stops at Cuttriss Street's edge, with concrete up to the kerb, and none of it lies on the street", () => {
  const p = town.roads.filter(r => town.names[r[4]] === "Cuttriss Street" && r[0] <= 3).map(r => ({ half: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), back = (x, z) => Math.min(...p.map(r => Math.min(...r.p.slice(1).map((b, i) => { const a = r.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); })) - r.half));
  for (const { parts, small } of BOTH) { let near = 9; for (const q of parts) for (let i = 0; i < q.positions.length; i += 3) { const x = q.positions[i], z = q.positions[i + 2]; if (x > 940 && x < 956 && z > -1140 && z < -1118) near = Math.min(near, back(x, z)); } assert.ok(near > 0 && near < .2, `${near.toFixed(2)} m back from it${phone(small)}`); } });
test("New to check takes you to clear spots that look at the pavilion and down the BMX track", () => {
  const list = app.slice(app.indexOf("const INV_NEW = [")), at = name => list.match(new RegExp(`\\["${name}.*?", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)).slice(1).map(num), sees = ([x, z, yaw], ring, far) => { const d = [-Math.sin(yaw), -Math.cos(yaw)]; return along([[x, z], [x + d[0] * far, z + d[1] * far]], .2).some(p => inside(ring, ...p)); };
  const oval = at("Thompson Reserve, from Rod's photos"), bmx = at("The BMX track at Thompson Reserve"), box = [[728, -1160], [728, -1214], [800, -1214], [800, -1186]]; for (const { room } of BOTH) { assert.ok(room(oval[0], oval[1]) > 2); assert.ok(room(bmx[0], bmx[1]) > .5); }
  assert.ok(sees(oval, box, 60)); assert.ok(sees(bmx, [[920, -1196], [930, -1196], [930, -1186], [920, -1186]], 26)); });

test("nothing here is anybody's: no phone numbers, web addresses, prices or companies' names", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]).join(" ") + " " + [...SRC.matchAll(/"(DANGER|ASSEMBLY POINT|BUILDING SITE)"/g)].map(q => q[1]).join(" "); assert.match(says, /Thompson Reserve/); assert.doesNotMatch(says, /\d{3}|www|\.com|@|\$/); assert.doesNotMatch(SRC, /\bAIM\b|Kubale|Bunnings|Telstra/i); });
