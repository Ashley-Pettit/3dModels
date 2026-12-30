// The fence round the Recreation Reserve's oval, its boards, the nets behind the goals and the timekeepers' building (town3d/inverloch-oval.mjs), on the town's own land: node --test tools/test-inverloch-oval.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-oval.mjs?v=4";
import { OVAL, WATCH, footy, oval } from "../town3d/inverloch-players.mjs";
import { DRIVE, DRIVE_EAST } from "../town3d/inverloch-carnival.mjs?v=10";
import { RING, TOWERS } from "../town3d/inverloch-reserve-way-in.mjs?v=6";
import * as club from "../town3d/inverloch-club-rooms.mjs";
import { mem, search } from "../town3d/escape-bot.mjs";
import { line } from "../town3d/inverloch-kit.mjs?v=15";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-oval.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const BOTH = [false, true].map(small => ({ small, ...place(["oval"], { small }) }));
// how far a spot is outside the town's white line (less than nothing: inside it), and from the fence
const EDGE = Array.from({ length: 7200 }, (_, i) => [Math.cos(i / 7200 * 2 * Math.PI) * OVAL.a, Math.sin(i / 7200 * 2 * Math.PI) * OVAL.b]), past = (x, z) => { const [a, b] = oval.in(x, z), d = Math.min(...EDGE.map(e => Math.hypot(a - e[0], b - e[1]))); return Math.hypot(a / OVAL.a, b / OVAL.b) > 1 ? d : -d; };
const fence = (x, z) => Math.min(...S.RUNS.map(r => toLine(r.pts, x, z))), watchers = WATCH.filter(s => s.length !== 2).map(([t, , off = 4]) => oval.out(Math.cos(t) * (OVAL.a + off), Math.sin(t) * (OVAL.b + off)));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["oval"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 1900, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone, ${a} on a computer`); });

test("the fence is outside the white line all the way round, on the grass, and it stops you", () => {
  for (const r of S.RUNS) for (const p of along(r.pts, .5)) { const d = past(...p); assert.ok(d > 1.2 && d < 9, `${d.toFixed(1)} m past the line at ${say(p)}`); assert.ok(!inside(DRIVE, ...p) && !inside(DRIVE_EAST, ...p), `on the gravel at ${say(p)}`); if (inside(RING, ...p)) assert.ok(toLine([...RING, RING[0]], ...p) < .75, `${toLine([...RING, RING[0]], ...p).toFixed(1)} m on to the gravel at ${say(p)}`); }
  for (const { room } of BOTH) for (const r of S.RUNS) for (const p of along(r.pts, .3)) assert.ok(room(...p) < .2, `a gap at ${say(p)}`); });

test("you can get in at the gate, by the car park and past the club rooms, and out again: a bot finds the way too", () => {
  const [a, b] = S.GATE; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 5.5); const solid = [...club.SOLID.map(r => r.map(p => club.at(...p)))], post = club.at(...club.TOWER);
  for (const { walls } of BOTH) { const all = [...walls, ...solid], near = (x, z) => Math.min(Math.hypot(x - post[0], z - post[1]) - .5, ...all.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z)));
    for (const [n, l] of Object.entries({ "the gate": [[-226, -601], [-229.8, -611.5], [-226, -622]], "by the car park": [[-330, -540], [-338.6, -526.8], [-346, -527.5]], "past the club rooms": [[-300, -520], [-289.5, -501.4], [-287.6, -496.5], [-284, -490]] })) for (const p of along(l, .2)) assert.ok(near(...p) > .6, `${n}: ${near(...p).toFixed(2)} m at ${say(p)}`);
    // (Escape Artist's bots look for a way round over a square of 125 m)
    const open = (x, z, r) => near(x, z) > r; for (const [from, to] of [[[-275, -560], [-352, -522]], [[-270, -590], [-240, -626]], [[-215, -540], [-184, -540]], [[-362, -590], [-335, -580]]]) { let way = null; for (const go = search(mem(), open, ...from, ...to, .45, 2); !way;) way = go(4000); assert.ok(way.there, `no way from ${say(from)} to ${say(to)}`); } } });

test("the light towers and their boxes stand clear outside the fence, and so does whoever's watching", () => {
  for (const [, t] of TOWERS) assert.ok(past(...t) > 0 && fence(...t) > .9, `the tower at ${say(t)} is ${fence(...t).toFixed(1)} m from it`);
  const side = p => { const [a, b] = oval.in(...p); return Math.hypot(a / OVAL.a, b / OVAL.b) > 1; }; for (const p of watchers) { assert.ok(side(p)); assert.ok(fence(...p) > .9, `${say(p)}: ${fence(...p).toFixed(1)} m`); assert.ok(!S.SOLID.some(r => inside(r, ...p)) && S.NETS.every(n => toLine(n, ...p) > .8) && !S.noPeople(...p), say(p));
    // (none of them's inside it: the way from the middle of the ground out to them goes through the fence, or the opening in front of the club rooms)
    const Q = line([OVAL.x, OVAL.z], p), cut = along([[OVAL.x, OVAL.z], p], .1).some(q => fence(...q) < .15), t = Math.atan2(...oval.in(...p).reverse().map((v, i) => v / (i ? OVAL.a : OVAL.b))); assert.ok(cut || t > 1.45 && t < 2.3, `${say(p)} is on the ground (${t.toFixed(2)}, ${Q.L.toFixed(0)} m out)`); } });

test("nobody out walking brushes the fence, the nets or the building", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }).filter(p => p.some(q => Math.hypot(q[0] + 275, q[1] + 560) < 120));
  assert.ok(lines.length > 20); const { room } = BOTH[0]; for (const l of lines) for (const p of along(l, .25)) assert.ok(room(...p) > 1.2, `${room(...p).toFixed(1)} m at ${say(p)}`); });

test("the nets are behind the goals, and a goal lands at the foot of one", () => {
  S.NETS.forEach((N, k) => { const at = N.map(p => oval.in(...p)); assert.ok(Math.abs(at[2][1]) < .5, "the middle pole's behind the middle of the goal"); assert.ok(Math.min(...at.map(q => q[1])) < -11 && Math.max(...at.map(q => q[1])) > 11); assert.ok(at.every(q => Math.sign(q[0]) === (k ? 1 : -1))); for (const p of N) assert.ok(fence(...p) > .3 && fence(...p) < .7 && past(...p) > 1.6, say(p)); });
  const g = footy(); let seen = 0; for (let i = 0; i < 30 * 900; i++) { g.step(1 / 30); const { a, b } = g.ball; if (Math.abs(a) < OVAL.a + 1 || Math.abs(b) > 5) continue; seen++; const p = oval.out(a, b); assert.ok(toLine(S.NETS[a > 0 ? 1 : 0], ...p) > .15 && past(...p) < past(...S.NETS[a > 0 ? 1 : 0][2]) + .3, `the ball's through the net at ${say(p)}`); } assert.ok(seen > 20, `${seen}`); });

test("every board has its words, each says a trade, and none says whose it is", () => {
  for (const r of S.RUNS) if (r.boards) { const L = S.SHOWN[r.boards]; assert.equal(L.length, (r.pts.length - 1) * 2, r.boards); for (const [i, n] of L.entries()) { assert.ok(S.art[n], n); assert.notEqual(n, L[i + 1]); } } assert.ok(Object.values(S.art).every(a => a[0] === 3.6 && a[5] === 1)); assert.doesNotMatch(SRC, /www\.|\.com|\d{4} \d{3}|pty/i); });

test("Go to, the sign and its link all stand you behind the west goals, in front of the net, looking up the ground", async () => {
  const G = await import("../town3d/inverloch-gps.mjs"), M = await import("../town3d/inverloch-prime-menu.mjs"), links = JSON.parse(text("local/inv/places.json")).places, look = G.PLACES.find(p => p.text === "The footy oval").look, at = M.PLACES.find(p => p.id === "footy-oval").at, link = links.find(p => p.slug === "footy-oval").at;
  assert.deepEqual(at.slice(0, 3), look); assert.deepEqual(link, at); const [x, z, yaw] = look, [a, b] = oval.in(x, z), up = oval.out(0, 0); assert.ok(a < -OVAL.a - 2 && Math.abs(b) < .5, `${say([a, b])}`); assert.ok(Math.abs(Math.atan2(x - up[0], z - up[1]) - yaw) < .02); for (const { room } of BOTH) assert.ok(room(x, z) > 1, `${room(x, z).toFixed(1)} m`); });

test("the building's by the car park, behind the line, and the app has it all", () => {
  for (const r of S.SOLID) for (const p of along([...r, r[0]], .25)) assert.ok(past(...p) > 1.4, `${past(...p).toFixed(2)} m at ${say(p)}`); for (const b of S.BOLLARDS) assert.ok(BOTH.every(q => q.room(...S.at(...b)) < .2)); assert.match(text("town3d/inverloch-rods-list.mjs"), /import \* as oval from "\.\/inverloch-oval\.mjs\?v=(?:[4-9]|\d{2,})"/);
  const at = n => { const e = app.match(new RegExp(`\\["${n}", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(e, n); return e.slice(1).map(Number); };
  for (const [n, target, far] of [["The footy oval's fence, from Rod's photos", S.NETS[0][2], 36], ["The timekeepers' building", S.at(5, 2), 20]]) { const [x, z, yaw] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .5, `${n}: ${l.toFixed(0)} m off, ${off.toFixed(2)} to one side`); assert.ok(BOTH.every(q => q.room(x, z) > 1), n); } });
