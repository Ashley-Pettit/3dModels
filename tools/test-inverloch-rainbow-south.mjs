// Rainbow Park from the playground down to the shared path, and the gravel track to The Glade (town3d/inverloch-rainbow-south.mjs), on the town's own land. Run with node --test tools/test-inverloch-rainbow-south.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-rainbow-south.mjs?v=3";
import * as R from "../town3d/inverloch-rainbow-park.mjs?v=11";
import * as I from "../town3d/inverloch-info-shelter.mjs?v=4";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), app = text("app.html"), say = p => p.slice(0, 2).map(v => v.toFixed(1)).join(", "), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const LEND = { lend: ["ripple", "gladeBush", "foreshore"] }, ALL = ["rainbow", "infoShelter", "foreshore", "rainbowSouth"], BOTH = [false, true].map(small => ({ small, on: small ? " on a phone" : "", ...place(ALL, { small, lend: ["ripple", "gladeBush"] }) }));
const walks = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(l => { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); return p; });

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  const own = [false, true].map(small => place(["rainbowSouth"], { small, ...LEND }));
  for (const { parts } of [...own, place(["rainbowSouth"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = own.map(q => q.made.triangles); assert.ok(a < 9500, `${a} triangles`); assert.ok(b < a * .8, `${b} on a phone, ${a} on a computer`); });

test("the trees, the hoops, the seat and the paths are where Rod's photos and the aerial have them", () => {
  // (each worked out from two or more photos at once, to about half a metre)
  for (const [n, p, q] of [["the fluted cypress", S.FLUTED, [-108.7, -159.3]], ["the one that splits in three", S.SPLIT, [-114.6, -158.2]], ["the straight one", S.STRAIGHT, [-115.3, -170.5]], ["the lopped one", S.GATED, [-127, -146.6]], ["the hoops", S.HOOPS[0][0], [-110.7, -173.6]], ["the seat", S.SEAT, [-113.9, -177.4]],
    ["the first table", R.TABLES[1], [-114.8, -163.3]], ["the second", R.TABLES[2], [-129.1, -153.6]], ["the third", R.TABLES[0], [-134.7, -167.3]], ["the barbecue", R.BBQ, [-123.3, -170.2]], ["the shared path's sign", I.SIGN, [-108.2, -146.3]]]) assert.ok(far(p, q) < .95, `${n} is ${far(p, q).toFixed(2)} m off`);
  for (const p of [[-116.2, -137.8], [-121.2, -133.6], [-127, -129.9], [-134, -126.2], [-140, -121.7]]) assert.ok(toLine(S.PATH, ...p) < .35, `the shared path is ${toLine(S.PATH, ...p).toFixed(2)} m off at ${p}`); });

test("you can walk the path, the pebbles, the gravel and the way to the stairs, and drive a mower down to the gate", () => {
  const mid = S.DRIVE.park.slice(1).map((p, i) => p.map((v, j) => (v + S.DRIVE.sea[i + 1][j]) / 2)), side = [[-106.6, -177.6], [-109.5, -178.35], [-112.2, -179.1]], mouth = S.MOUTH.mat.map((p, i) => p.map((v, j) => (v + S.MOUTH.lawn[i][j]) / 2));
  for (const { room, floor, on } of BOTH) { for (const [n, l, wide] of [["the path", S.PATH, 1.25], ["the pebbles", side, .4], ["the gravel", [...S.GRAVEL, ...mouth], .9], ["to the stairs", S.STAIRS, .5], ["the track", mid.slice(0, 9), 1.3]]) { let y = null; for (const p of along(l, .2)) { assert.ok(room(...p) > wide, `${n}: ${room(...p).toFixed(2)} m at ${say(p)}${on}`); const h = floor(...p); if (y != null) assert.ok(Math.abs(h - y) < .12, `${n}: a step at ${say(p)}${on}`); y = h; } } } });

test("the trunks, the boulders, the gate and the posts stop you", () => {
  for (const { room, on } of BOTH) { for (const p of [S.FLUTED, S.SPLIT, S.STRAIGHT, S.GATED, S.STUMP, S.BED.giant, S.BED.thin, S.BED.dead, ...S.BED.young, ...S.POSTS, S.SIGNS.far, S.SIGNS.gate, ...S.BOULDERS.slice(0, 2)]) assert.ok(room(p[0], p[1]) < .05, `you'd walk through ${say(p)}${on}`); for (const p of along([S.GATE.hinge, S.GATE.end], .3)) assert.ok(room(...p) < .1, `the gate at ${say(p)}${on}`); }
  // (and none of it stands on a path)
  for (const p of [S.FLUTED, S.SPLIT, S.STUMP, S.BED.dead, ...S.BOULDERS, ...S.POSTS, S.SIGNS.far, I.SIGN, I.SEAT, S.BLUE, S.SEAT, ...R.TABLES]) for (const [l, w] of [[S.PATH, 1.25], [S.GRAVEL, 1.36]]) assert.ok(toLine(l, p[0], p[1]) > w + .1, `${say(p)} is on a path`); });

test("only the made-up trees in the way come out, and no building or car park goes with them", () => {
  const raw = Buffer.from(town.trees, "base64"), T = [], metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], rings = S.clearings.map(c => c.latLon.map(metres)); for (let i = 0; i + 5 < raw.length; i += 6) T.push([raw.readInt16LE(i) / 4, raw.readInt16LE(i + 2) / 4]);
  assert.deepEqual(T.filter(t => rings.some(r => inside(r, ...t))).map(say).sort(), ["-111.0, -154.3", "-117.5, -156.3", "-85.5, -173.3", "-88.0, -196.5", "-93.5, -212.3"]);
  for (const b of town.buildings) { const P = b.p.reduce((a, v, i) => (i % 2 ? a.at(-1).push(v / 10) : a.push([v / 10]), a), []), m = [0, 1].map(j => P.reduce((s, q) => s + q[j] / P.length, 0)); assert.ok(!S.gone(...m) && !rings.some(r => inside(r, ...m))); }
  // (a ring with `roads` takes up the road in it as well: only the paths go)
  const cut = S.clearings.filter(c => c.roads).map(c => c.latLon.map(metres)), streets = town.roads.filter(r => r[0] <= 3).map(r => r[5].reduce((a, v, i) => (i % 2 ? a.at(-1).push(v / 10) : a.push([v / 10]), a), [])); for (const r of cut) for (const p of r) for (const s of streets) assert.ok(toLine(s, ...p) > 5, `${say(p)} is on a street`); });

test("people walk round on the path and along the gravel, and nobody walks through the Soundshell's rails", () => {
  const on = p => Math.min(...walks.map(l => toLine(l, ...p))); for (const l of [S.PATH, S.GRAVEL]) for (const p of along(l, 1)) assert.ok(on(p) < .45, `nobody's on it at ${say(p)}: ${on(p).toFixed(2)} m`);
  for (const l of walks) for (const p of along(l, .5)) { if (p[0] < -140 || p[0] > 15 || p[1] < -200 || p[1] > -118) continue; assert.ok(!(p[0] > 9 && p[0] < 13 && p[1] > -179.2 && p[1] < -169), `through the ramp at ${say(p)}`); if (toLine(S.PATH, ...p) < 3 || toLine(S.GRAVEL, ...p) < 3) for (const { room, on } of BOTH) assert.ok(room(...p) > .55, `through something at ${say(p)}${on}`); }
  for (const p of along(S.PATH.slice(0, -1), 1)) assert.ok(!S.noPeople(...p), say(p)); });

test("the signs say nothing that's anybody's, and New to check looks at each part of it", () => {
  const src = text("town3d/inverloch-rainbow-south.mjs"), says = [...src.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]); assert.deepEqual([...new Set(says)].sort(), ["NO", "P", "VEHICLES"]);
  const list = app.slice(app.indexOf("const INV_NEW = ["), app.indexOf("];", app.indexOf("const INV_NEW = [")));
  for (const [name, at] of [["Rainbow Park's path goes round the old cypress", S.FLUTED], ["The gravel track down to the car park, and its gate", S.GATED], ["The gravel comes right up to the Soundshell's ramp", [9.5, -178]], ["The information shelter's gravel floor", I.spot(0, 0)]]) { const m = list.match(new RegExp(`\\["${name.replace(/'/g, "'")}".*?", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(m, name); const [x, z, yaw] = m.slice(1).map(Number), d = Math.atan2(x - at[0], z - at[1]), off = Math.abs((yaw - d + Math.PI * 3) % (Math.PI * 2) - Math.PI);
    assert.ok(off < .45, `${name}: it's ${off.toFixed(2)} off to the side`); for (const { room, on } of BOTH) assert.ok(room(x, z) > .6, `${name}: you'd stand in something${on}`); } });
