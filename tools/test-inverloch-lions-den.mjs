import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, uv, gone, OLD, NEW, DOORS, SCREEN, HOARD, BOARD, FENCE, LOGS, SOLID, GRAVEL, MULCH, clearings } from "../town3d/inverloch-lions-den.mjs";
import { gone as roomsGone } from "../town3d/inverloch-club-rooms.mjs";
import { insideRing } from "../town3d/inverloch-streets.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), town = JSON.parse(read("town3d/town.json"));
const ring = b => Array.from({ length: b.p.length / 2 }, (_, i) => [b.p[i * 2] / 10, b.p[i * 2 + 1] / 10]), mid = r => [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length), others = town.buildings.map(ring).filter(r => !gone(...mid(r)));

test("the long shed stands on the mapped outline, and only that building is left out", () => {
  const own = town.buildings.map(ring).filter(r => gone(...mid(r))); assert.equal(own.length, 1); assert.ok(!roomsGone(...mid(own[0])));
  for (const q of [[OLD.u0, OLD.v0], [OLD.u1, OLD.v0], [OLD.u1, OLD.v1], [OLD.u0, OLD.v1]]) { const p = at(...q); assert.ok(Math.min(...own[0].map(o => Math.hypot(o[0] - p[0], o[1] - p[1]))) < .5, q.join()); }
  const [u, v] = uv(...at(30, 9)); assert.ok(Math.abs(u - 30) < 1e-9 && Math.abs(v - 9) < 1e-9);
});

test("nothing solid is on the oval, the street or another building, and there are ways round", () => {
  const line = ring(town.pitches.find(p => p.s === "australian_football"));
  for (const R of SOLID) for (const q of R) { assert.ok(!insideRing(line, ...at(...q)), q.join()); assert.ok(q[1] < 14, q.join()); for (const b of others) assert.ok(!insideRing(b, ...at(...q)), q.join()); }
  const open = (u, v) => assert.ok(!SOLID.some(R => insideRing(R, u, v)), `${u}, ${v}`);
  for (let u = -8; u < 43; u += .25) open(u, -3.4);                     // along the front
  for (let v = -3; v < 12; v += .25) { open(36.5, v); open(-7, v); }     // and up each end
  for (let u = -3; u < 33.5; u += .25) open(u, 9.6);                     // and behind, between the sheds and the notice board
});

test("you can walk right round the sheds, with a metre to spare either side", () => {
  const loop = [[-7, -3.6], [36.5, -3.6], [36.5, 9.7], [-7, 9.7], [-7, -3.6]], edge = (q, [ax, ay], [bx, by]) => { const x = bx - ax, y = by - ay, t = Math.max(0, Math.min(1, ((q[0] - ax) * x + (q[1] - ay) * y) / (x * x + y * y))); return Math.hypot(q[0] - ax - x * t, q[1] - ay - y * t); };
  for (let i = 0; i < 4; i++) { const [a, b] = [loop[i], loop[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let k = 0; k <= n; k++) { const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    for (const R of SOLID) { assert.ok(!insideRing(R, ...q), q.join()); R.forEach((p, j) => assert.ok(edge(q, p, R[(j + 1) % R.length]) > .95, `${q.map(x => x.toFixed(2))}: ${edge(q, p, R[(j + 1) % R.length]).toFixed(2)} m`)); } } }
});

test("the doors fit the walls, and the boards clear the ground", () => {
  const front = [[DOORS.sliding[0], DOORS.sliding[3]], DOORS.door]; for (const [a, b] of front) assert.ok(a < b && a >= OLD.u0 && b < NEW.u0); assert.ok(DOORS.door[0] > DOORS.sliding[3] + 1);
  for (const [a, b] of DOORS.rollers) assert.ok(a > NEW.u0 && b < NEW.u1); assert.ok(DOORS.rollers[0][1] < DOORS.rollers[1][0]); assert.ok(DOORS.end[0] > NEW.v0 && DOORS.end[1] < NEW.v1);
  assert.ok(NEW.ridge > NEW.eave && NEW.eave > OLD.ridge - .1); assert.ok(HOARD.h0 > .3 && HOARD.h1 < SCREEN.h0); assert.ok(BOARD.v < FENCE.v - 1 && BOARD.v > NEW.v1 + 1); assert.equal(LOGS.length, 2);
});

test("the ground's pieces are convex, and the model's clearings miss the middle of every building", () => {
  const turns = R => new Set(R.map((p, i) => { const q = R[(i + 1) % R.length], r = R[(i + 2) % R.length]; return Math.sign((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0])); }));
  for (const R of [...GRAVEL, ...MULCH]) assert.equal(turns(R).size, 1, JSON.stringify(R));
  const xz = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]; for (const c of clearings) { const R = c.latLon.map(xz); assert.equal(turns(R).size, 1); for (const r of town.buildings.map(ring)) assert.ok(!insideRing(R, ...mid(r))); }
  assert.match(read("app.html"), /installLionsDen\(BS\.B\.THREE, T, m, \{ grid: T\.invStatic/);
});

test("the signs carry no phone number, email or web address", () => {
  const s = read("town3d/inverloch-lions-den.mjs"), draw = s.slice(s.indexOf("DRAW: {"), s.indexOf("{ const S = 1024")); assert.ok(draw.length > 2000);
  for (const [, words] of draw.matchAll(/\["([^"]+)", \.\d/g)) assert.doesNotMatch(words, /\d{4}|\.com|\.au|[a-z]@[a-z]/i);
});

test("the Lions' emblem is the real one, one picture loaded before the signs are drawn, and every sign that has it shares it", () => {
  const E = read("town3d/lions-emblem.mjs"), [, file] = E.match(/new URL\("([\w-]+\.webp)\?v=\d+", base\)/), b = readFileSync(new URL("../town3d/" + file, import.meta.url)), app = read("app.html");
  assert.equal(b.toString("latin1", 8, 12), "WEBP"); assert.ok(b.length < 60000, `${b.length} bytes`); assert.match(app, /inverloch-lions-den\.mjs\?v=\d+"[^\n]*await asset\.load\(\)/);
  const asks = ["inverloch-lions-den", "inverloch-lions-stall", "inverloch-lions-bbq", "inverloch-soundshell"].flatMap(f => [...read(`town3d/${f}.mjs`).matchAll(/lions-emblem\.mjs\?v=(\d+)/g)].map(q => q[1])); assert.ok(asks.length >= 5); assert.equal(new Set(asks).size, 1, "a different ?v= is a second copy, with no picture in it");
  assert.match(app, /T\.lionsEmblem = denAsset\.lionsEmblem/); assert.match(app, /T\.lionsEmblem\?\.\(g, x, 600, 99\)/);
});
