// The Anderson Inlet Angling Club and the shore round it (town3d/inverloch-angling-club.mjs, inverloch-angling-shore.mjs), on the town's own land: node --test tools/test-inverloch-angling-shore.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-angling-shore.mjs?v=2";
import * as C from "../town3d/inverloch-angling-club.mjs?v=4";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { fights } from "./flicker/planes.mjs";
const read = f => readFileSync(new URL("../" + f, import.meta.url)), text = f => read(f).toString("utf8"), app = text("app.html"), SRC = text("town3d/inverloch-angling-shore.mjs"), CLUB = text("town3d/inverloch-angling-club.mjs"), town = JSON.parse(text("town3d/town.json")), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush", "foreshore"] }, HERE = ["angling", "anglingShore"], BOTH = [false, true].map(small => ({ small, ...place(HERE, { small, ...LEND }) })), least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]), on = small => small ? " on a phone" : "";
const pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]), esplanade = town.roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, line: pts(r[5]) })), street = (x, z) => Math.max(...esplanade.map(w => w.half - toLine(w.line, x, z))), back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]);
const { PATH, WIDE, ARMS, TRACKS, TRACK_WIDE, GRAVEL, BUSH, SHORE, BLUE, DARK } = S, door = C.at(26.9, -5.45);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(HERE, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 25500, `${a} triangles`); assert.ok(b < a * .79, `${b} on a phone, ${a} on a computer`); });

test("you can walk past the club, to both its doors, over the gravel, down both tracks and out of the gap by the toilets, right to the water", () => {
  const WAYS = { "the path": PATH, "the way to the east door": [...ARMS[1].slice().reverse(), ...ARMS[0].slice().reverse(), door], "the front door": [[1002.6, -266], C.at(13.65, 5.2), C.at(13.65, .4)], "the narrow track": [PATH[7], ...TRACKS[0], [1021, -205]], "the wide track": [PATH.at(-1), ...TRACKS[1], [1060, -200]], "the little track from the lawn": [[1069.8, -248.2], [1069.2, -246], [1067.9, -244], ...TRACKS[2].slice(1)],
    "in off the street": [[1055, -300], [1055.4, -290], [1050, -272], [1056, -258], [1055.6, -252.5]], "the gap": [[971.6, -277], [970.6, -270], [969.6, -262], [968, -215]], "round the back of the club": [[1022.6, -287.6], [1016, -290.2], [1008, -289.6], [992.6, -289], [988.6, -283.4], [986.4, -272.4]], "the lawn": [[1073.4, -298.6], [1073.4, -292], [1074.4, -284.4], [1079.4, -279], [1080.4, -270]], "under the verandah": [C.at(-1.2, -.7), C.at(2.4, -.7), C.at(4.2, -.7)] };
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .36, `${n}: ${r.toFixed(2)} m at ${say(at)}${on(small)}`); }
  for (const { small, floor, land } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { let was = null; for (const p of along(l, .1)) { const h = floor(...p); if (was != null) assert.ok(Math.abs(h - was) < .2, `${n}: a ${(h - was).toFixed(2)} m step at ${say(p)}${on(small)}`); was = h; } } assert.ok(floor(...C.at(13.65, -.5)) - land(...C.at(13.65, 5)) > .15); } });

test("the bush stops you, all round every piece of it", () => {
  for (const { small, room } of BOTH) for (const [n, R] of Object.entries(BUSH)) { const edge = n === "e2" ? R.slice(0, R.findIndex(p => p[0] === 1148) + 1) : [...R, R[0]]; for (const p of along(edge, .5)) assert.ok(room(...p) < 1.05, `${n}: a gap at ${say(p)}, ${room(...p).toFixed(2)} m${on(small)}`); }
  for (const { room } of BOTH) for (const p of [...BLUE, ...DARK, S.TEPEE, S.POLE, S.AREA, S.MARKER, ...S.TREES.gums, ...Object.values(S.TREES).filter(p => !p[0][0])]) assert.equal(room(...p), 0, say(p));
  // (and nothing's grown over the path or the tracks)
  for (const R of Object.values(BUSH)) { for (const p of along(PATH, .4)) assert.ok(!inside(R, ...p) && toLine([...R, R[0]], ...p) > WIDE / 2 + .4, `the path at ${say(p)}`); TRACKS.forEach((t, i) => { for (const p of along(t, .4)) assert.ok(!inside(R, ...p) && toLine([...R, R[0]], ...p) > TRACK_WIDE[i] / 2 + .4, `track ${i} at ${say(p)}`); }); } });

test("the land is level with the club's slab, and the ridge of lawn that hid the water is gone", () => {
  for (const [q, land] of Object.entries(LANDS)) { const F = C.floorOf(land); for (const [u, v] of [[2, -11.4], [9, -11.4], [16, -11.4], [24, -11.6], [-1, -5], [-1, -1], [28.4, -8]]) { const up = F - land(...C.at(u, v)); assert.ok(up > -.02 && up < .55, `${q}: the slab's ${up.toFixed(2)} m over the grass at ${u}, ${v}`); }
    for (let x = 912; x <= 1085; x += 4) { if ((x > 1023 && x < 1031) || (x > 1054 && x < 1070)) continue; let foot = -200; while (toLine(SHORE.foot, x, foot) > .6) foot -= .25; const top = Math.max(...[12, 16, 20, 26, 32].map(d => land(x, foot + d))); assert.ok(top < 3.75, `${q}: ${top.toFixed(1)} m up out on the sand at x ${x}`); assert.ok(land(x, -200) > 1, "still above the tide"); }
    // from the gap, standing on the path, there's sea to be seen: nothing's over the line from your eyes to the water 200 m off
    const eye = land(973, -277) + 1.65; for (let d = 12; d < 90; d += 2) { const z = -277 + d; assert.ok(land(972 - d * .1, z) < eye + (-.9 - eye) * d / 200, `${q}: the land's in the way ${d} m out`); } }
  for (const f of ["height.png", "ground.webp", "ground-2k.webp"]) assert.ok(app.includes(`${f}?v=${createHash("sha256").update(read("town3d/" + f)).digest("hex").slice(0, 8)}`), `${f}'s ?v= (tools/inverloch/angling_shore.py writes it)`); });

test("the old path, the lanes and the car park with its painted bays are gone, and the street isn't cut into", () => {
  const all = S.clearings.map(back), strip = S.clearings.filter(c => c.roads).map(back); for (const r of all) { const n = r.length, turns = r.map((a, i) => { const b = r[(i + 1) % n], c = r[(i + 2) % n]; return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); }); assert.equal(new Set(turns).size, 1, `the model takes no notice of a ring with a dent in it: ${r.map(say).join(" / ")}`); }
  for (const l of [[[956.5, -271.8], [965.4, -272.7], [982, -265], [1061.2, -245.7], [1060.8, -254.6], [1056.4, -264]], [[1020.8, -297], [1033.4, -283.2], [1030.8, -270.7], [1054.6, -266.6], [1049.9, -283.6], [1050.2, -287.1], [1052.4, -296.6]], [[1033.4, -283.2], [1049.9, -283.6]]]) for (const p of along(l, .5)) assert.ok(strip.some(r => inside(r, ...p)), `the old one's left at ${say(p)}`);
  for (const r of strip) for (const p of along([...r, r[0]], .5)) assert.ok(street(...p) < .06, `${street(...p).toFixed(2)} m into the road at ${say(p)}`);
  const lots = LOTS.filter(L => /^Angling Club/.test(L.name)); assert.equal(lots.length, 3); assert.equal(LOTS.indexOf(lots[0]), 37, "after what was there, so nobody else's cars change"); assert.ok(lots.every(L => L.bare && L.rows.every(r => r.plain)));
  // (each parked car is on the gravel or the grass at its edge, off every post, the path, the trees and the street)
  for (const L of lots) for (const { a, b, n, cars } of L.rows) for (const k of cars) { const at = (p, t) => [0, 1].map(j => p[0][j] + (p[1][j] - p[0][j]) * t), q = [at(a, (k + .15) / n), at(a, (k + .85) / n), at(b, (k + .85) / n), at(b, (k + .15) / n)], mid = q.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4], [0, 0]); assert.ok(inside(GRAVEL, ...mid) || toLine([...GRAVEL, GRAVEL[0]], ...mid) < 2.6, `${L.name} ${k} at ${say(mid)}`);
    for (const p of [...BLUE, ...DARK, S.POLE, ...along(S.FENCE, .5), ...Object.values(S.TREES).filter(p => !p[0][0])]) assert.ok(!inside(q, ...p) && toLine([...q, q[0]], ...p) > .15, `${L.name}, ${k}: too near ${say(p)}`); for (const p of along(PATH, .5)) assert.ok(toLine([...q, q[0]], ...p) > WIDE / 2 + .2); for (const p of q) assert.ok(street(...p) < -2); } });

test("the town's walkers keep to the path, and go down both tracks", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), near = lines.map(l => along(l, .2).filter(([x, z]) => x > 958 && x < 1090 && z > -296 && z < -215)).filter(l => l.length); assert.equal(near.length, 5, `${near.length} lines`);
  const ways = [[...PATH, [1057.4, -250.8], TRACKS[1][1]], [[953.4, -272.6], [954.5, -276.6], [956, -278], PATH[0]], [door, ...ARMS[0]], ARMS[1], [ARMS[1][1], ...TRACKS[0]], TRACKS[1]]; for (const { small, room } of BOTH) for (const l of near) for (const p of l) { assert.ok(Math.min(...ways.map(w => toLine(w, ...p))) < .75, `off the path at ${say(p)}`); assert.ok(room(...p) > .35, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`); }
  for (const t of TRACKS.slice(0, 2)) assert.ok(near.some(l => Math.hypot(l.at(-1)[0] - t.at(-1)[0], l.at(-1)[1] - t.at(-1)[1]) < 1), "nobody goes to the beach"); assert.ok(S.noPeople(990, -255) && S.noPeople(1040, -275) && !S.noPeople(...PATH[4]) && !S.noPeople(970, -266)); });

test("the path to the east door starts where the slope down from it ends", () => { const [x, z] = C.at(C.EAST, -5.39); assert.ok(Math.hypot(ARMS[0][0][0] - x, ARMS[0][0][1] - z) < .02, `${x.toFixed(2)}, ${z.toFixed(2)}`); });

test("the calendar for its open day stands on the lawn out the front, and nothing's in the way of it", async () => {
  const { PLACES } = await import("../town3d/inverloch-whats-on.mjs?v=8"), { x, z, look } = PLACES.angling; for (const { room } of BOTH) { assert.ok(room(x, z) > 1, `${room(x, z).toFixed(2)}`); for (const p of along([[look[0], look[1]], [x, z]], .2)) assert.ok(room(...p) > .5, say(p)); } assert.ok(Math.abs(Math.atan2(look[0] - x, look[1] - z) - look[2]) < .1); });

test("the guesses are owned up to, nobody's name or number is on it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(CLUB, /Guesses:/); for (const s of [SRC, CLUB]) assert.ok(!/@|www\.|https?:|\b04\d\d \d{3} \d{3}\b|\b\d{4} \d{4}\b/.test(s)); assert.ok(!/Robyn|Hridaya|Harmony|Gippsland Bridge/.test(CLUB));
  const L = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...L.slice(0, L.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => +q[2] > 960 && +q[2] < 1085 && +q[3] < -200 && +q[3] > -302); assert.ok(mine.length >= 7, `${mine.length}`); for (const q of mine) for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd be stood in something`); });
