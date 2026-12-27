// The way in to Inverloch's Recreation Reserve and its edge up Sandy Mount Avenue and round the corner (town3d/inverloch-reserve-way-in.mjs), on the town's own land: node --test tools/test-inverloch-reserve-way-in.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-reserve-way-in.mjs?v=1";
import { PARK, clearings as SHED } from "../town3d/inverloch-mens-shed.mjs?v=3";
import { beside } from "../town3d/inverloch-scrub.mjs?v=1";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-reserve-way-in.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", "), town = JSON.parse(text("town3d/town.json"));
const LEND = { lend: ["ripple", "gladeBush", "surfside"] }, BOTH = [false, true].map(small => ({ small, ...place(["reserveWayIn"], { small, ...LEND }) })), least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const streets = town.roads.filter(r => r[0] <= 3).map(r => ({ name: town.names[r[4]] || "", flags: r[2], w: r[3] / 10, p: r[5].reduce((L, v, i) => (i % 2 ? L.at(-1).push(v / 10) : L.push([v / 10]), L), []) })), into = (x, z) => Math.max(...streets.map(s => s.w / 2 - toLine(s.p, x, z)));
const back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["reserveWayIn"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 12500, `${a} triangles`); assert.ok(b < a * .97, `${b} on a phone, ${a} on a computer`); });

test("you can walk in either side of the booth, right along the footpath, over the crossing, and up the bank from the lawn", () => {
  const WAYS = { "in, past the booth's south side": [[-403, -530], [-398, -529.4], [-386, -528.4], [-372, -530]], "out, past its north side": [[-372, -532], [-386, -533.7], [-398, -534.6], [-403, -535]], "the footpath": S.PATH, "over the crossing": [[-400.2, -646], [-389.6, -644.4], [-388.3, -644.3]], "the gravel road": [[-354, -537], [-357, -548], [-362, -562], [-363.2, -575], [-360, -590], [-352, -604], [-338, -617], [-318, -628], [-290, -631], [-262, -628.5], [-234, -621]] };
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .36, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); }
  // (no step on the bank, and it's as high as the photos have it, against the fence)
  for (const { floor, land } of BOTH) { const up = [[-378, -626], [-385.2, -625], [-387.6, -624.6]]; let last = null; for (const p of along(up, .15)) { const h = floor(...p); if (last != null) assert.ok(Math.abs(h - last) < .2, `a step of ${Math.abs(h - last).toFixed(2)} at ${say(p)}`); last = h; } const top = Math.max(...along(up, .15).map(p => floor(...p) - land(...p))); assert.ok(top > 1.3 && top < 1.6, `the bank's ${top.toFixed(2)} m high`); } });

test("the booth, the wire, the islands' posts and the trees stop you", () => {
  for (const { small, room } of BOTH) { const stops = (n, l, near = .3) => { for (const p of along(l, .15)) assert.ok(room(...p) < near, `${n}: a gap at ${say(p)}${small ? " on a phone" : ""}`); }; stops("the booth", [[-393, -531.4], [-391.2, -531.4]], .05); stops("the fence up the avenue", S.FENCE); for (const w of Object.values(S.WIRE)) stops("the wire by the drive", w.map(p => p.slice(0, 2)));
    for (const p of [[-394, -661.2], [-394.45, -658.05], [-387.3, -652.6], S.GUM, ...S.TREES.map(t => t.slice(0, 2))]) assert.ok(room(...p) < .1, say(p)); } });

test("the footpath and the planting keep off the streets, and the islands stand between the lanes with room each side", () => {
  // (it comes to the kerb where you cross, and keeps 40 cm of grass everywhere else)
  for (const p of along(S.PATH, 1)) assert.ok(into(...p) < -.8 - (Math.hypot(p[0] + 388.3, p[1] + 644.6) < 3 ? .1 : .4), `the footpath is ${(-into(...p) - .8).toFixed(1)} m from the road at ${say(p)}`); for (const t of S.TREES) assert.ok(into(t[0], t[1]) < -4, say(t));
  // (it starts where the Men's Shed's ends, at the drive's concrete, and finishes at the bus shelter)
  assert.ok(Math.hypot(S.PATH.at(-1)[0] + 214.6, S.PATH.at(-1)[1] + 631) < .6);
  // (a car's about .95 m either side of its lane's middle, so it goes by with half a metre to spare)
  const lanes = streets.filter(s => s.name === "Sandy Mount Avenue" && s.flags & 4 && s.p.some(([x, z]) => Math.hypot(x + 399.3, z + 614.3) < .1)); assert.equal(lanes.length, 2); for (const s of lanes) for (const p of along([...S.NOSE, S.NOSE[0]], .2)) assert.ok(toLine(s.p, ...p) > 1.5, `the corner's island is ${toLine(s.p, ...p).toFixed(2)} m from the middle of a lane at ${say(p)}`);
  const avenue = streets.find(s => s.name === "Sandy Mount Avenue" && s.p.some(([x, z]) => Math.hypot(x + 409.9, z + 534.9) < .1)); for (const R of S.REFUGE) for (const p of R) assert.ok(toLine(avenue.p, ...p) < 1.4, say(p)); for (const p of [[-411, -526], [-412, -517.5]]) assert.ok(S.noDash(...p)); for (const p of [[-408, -548], [-414, -500]]) assert.ok(!S.noDash(...p)); });

test("the white lines are in the town's road paint, and there's no painted island under the real one", async () => {
  const { plan } = await import("./inverloch/road-lines.mjs"), p = plan(town.roads, town.names), mine = S.strokes(), key = s => s.map(v => v.toFixed(3)).join(), all = new Set(p.lines.map(key)); assert.ok(mine.length > 90 && mine.every(s => all.has(key(s))));
  const own = new Set(mine.map(key)); for (const s of [...p.lines, ...p.bars]) if (!own.has(key(s))) for (const [x, z] of [[s[0], s[1]], [s[2], s[3]], [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2]]) assert.ok(!inside(S.NOSE, x, z), `somebody else's line on the island at ${say([x, z])}`); for (const s of mine) assert.ok(!inside(S.NOSE, (s[0] + s[2]) / 2, (s[1] + s[3]) / 2) && !S.REFUGE.some(r => inside(r, (s[0] + s[2]) / 2, (s[1] + s[3]) / 2)), say(s)); });

test("the gravel takes the tan track's place, joins the car park and the Lions' Den, and what's cleared stops at the kerbs", async () => {
  const { GRAVEL, at } = await import("../town3d/inverloch-lions-den.mjs"), road = town.roads[153][5], track = []; for (let i = 0; i < road.length; i += 2) track.push([road[i] / 10, road[i + 1] / 10]);
  const mid = track.filter(([x, z]) => z < -537 && x < -236); assert.ok(mid.length > 10); for (const p of along(mid, 2)) assert.ok(inside(S.RING, ...p), `the walkers' track is off the gravel at ${say(p)}`); assert.ok(inside(PARK, -354, -535.5) && inside(S.RING, -354, -536.5)); const den = GRAVEL.map(r => r.map(p => at(...p))); assert.ok(den.some(r => inside(r, -231.6, -622) || inside(r, -230.5, -622)));
  for (const c of [...S.clearings, ...SHED].filter(c => c.roads)) { const r = back(c); for (const p of along([...r, r[0]], .5)) assert.ok(into(...p) < .3, `it takes out a street at ${say(p)}`); } });

test("the oval's light towers go where they stand, clear of everything, and the model asks", () => {
  for (const [a, b] of S.TOWERS) { assert.deepEqual(S.tower(...a), b); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 36); } assert.equal(S.tower(0, 0), null); assert.match(app, /globalThis\.anTower = rodAsset\?\.PLACES\?\.reserveWayIn\?\.tower \|\| null/); assert.match(app, /TOWN_ASKED = \[[^\]]*"anTower"/); assert.ok(text("town3d/" + app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]).includes("globalThis.anTower?."), "a rebuilt model puts one in the car park again");
  const OVAL = town.pitches.find(p => p.s === "australian_football").p, R = []; for (let i = 0; i < OVAL.length; i += 2) R.push([OVAL[i] / 10, OVAL[i + 1] / 10]); for (const [, b] of S.TOWERS) assert.ok(!inside(R, ...b), `${say(b)} is on the ground`); });

test("nobody made up stands in the beds, and what's left out stays out", () => {
  for (const p of [[-386, -622], [-392.1, -531.4], [-399, -515], [-394, -660]]) assert.ok(S.noPeople(...p), say(p)); for (const p of [[-375, -600], [-391.5, -616], [-404, -520], [-360, -575]]) assert.ok(!S.noPeople(...p), say(p));
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.doesNotMatch(SRC, /\$\d|IKFNC|\b\d{4} \d{3} \d{3}\b/); });

test("New to check looks at each of them from somewhere you can stand", () => {
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["The way in to the reserve", S.BOOTH.at, 14], ["The corner of Sandy Mount and Bayview Avenues", [-394, -660], 16], ["The trees along Sandy Mount Avenue", [-388, -630], 40], ["The gravel road round the oval", S.TOWERS[0][1], 15]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .8, `${n}: ${l.toFixed(1)} m off, ${(off * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .3); for (const { room } of BOTH) assert.ok(room(x, z) > .5, `${n}: ${room(x, z).toFixed(2)} m clear`); } });
