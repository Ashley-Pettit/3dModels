// The scout hall's corner, and the reserve's side of Reilly Street down to the netball club's drive (town3d/inverloch-reilly-verge.mjs), on the town's own land: node --test tools/test-inverloch-reilly-verge.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as V from "../town3d/inverloch-reilly-verge.mjs?v=1";
import { strokes } from "../town3d/inverloch-reserve-way-in.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-reilly-verge.mjs"), town = JSON.parse(text("town3d/town.json")), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const { R, from, KERB, PATH, WIDE, FENCE, GATE, ISLAND, TREES, POLES, PLANTER, BED } = V, LEND = { lend: ["ripple", "gladeBush", "surfside"] }, BOTH = [false, true].map(small => ({ small, ...place(["reillyVerge"], { small, ...LEND }) })), least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const pts = p => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2] / 10, p[i * 2 + 1] / 10]), ways = town.roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, line: pts(r[5]) })), street = (x, z) => Math.max(...ways.map(w => w.half - toLine(w.line, x, z))), back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]);
const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; });

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["reillyVerge"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 7200, `${a} triangles`); assert.ok(b < a * .8, `${b} on a phone, ${a} on a computer`); });

test("you can walk along the path, over the crossing and down the grass, and the wire and its gate keep you out", () => {
  const WAYS = { "the footpath": PATH, "the crossing": [PATH.at(-1), R(9.9, -4.5), R(9.3, 5.2)], "the grass": [R(12, -7.6), R(28, -8.2), R(44, -8.6), R(150, -9.1)] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); }
    for (const [n, l] of [["the wire by the hall", FENCE.front], ["the gate", GATE], ["the wire along the avenue", FENCE.west], ["the wire by the carnival", FENCE.back]]) for (const p of along(l, .15)) assert.ok(room(...p) < .15, `${n}: a gap at ${say(p)}${small ? " on a phone" : ""}`); } });

test("the island stands in the middle of the street, and leaves room for a car that keeps to its lane", () => {
  // (a car that drives itself keeps a quarter of the street's width off its middle, and is .98 m either side of that: app.html's laneOf)
  const half = town.roads.find(r => pts(r[5]).some(([x, z]) => Math.hypot(x + 130.9, z + 618.8) < .1) && r[3] > 100)[3] / 10 / 4; assert.ok(half > 2.5, `${half}`);
  for (const r of [...ISLAND, V.REST]) for (const p of along([...r, r[0]], .2)) { const [s, e] = from(...p); assert.ok(s > -4.2 && s < 16.5 && Math.abs(e) < half - .98 - .2, `${e.toFixed(2)} m off the middle at ${say(p)}`); }
  // (you step up on to it: 15 cm over the street, and 3 in the gap)
  for (const { floor, land } of BOTH) { const up = p => floor(...p) - land(...p), [a, b, gap] = [R(3, .2), R(13, 0), R(9.3, 0)].map(up); for (const h of [a, b]) assert.ok(Math.abs(h - gap - .12) < .01, `${h.toFixed(2)} and ${gap.toFixed(2)}`); }
  const [a, b] = V.BOARDS.map(p => from(...p)); assert.ok(Math.abs(a[1]) < .6 && Math.abs(b[1]) < 1.2); });

test("its lines are in the street's paint, the model's own broken line is left off beside it, and the old stop line's gone", () => {
  const all = text("town3d/inverloch-lines.mjs"), mine = V.strokes(); assert.ok(mine.length > 12 && mine.every(q => q.length === 5 && q.every(Number.isFinite))); assert.ok(strokes().length > 10);
  for (const q of mine) for (const p of along([[q[0], q[1]], [q[2], q[3]]], .3)) assert.ok(street(...p) > -.05, `off the road at ${say(p)}`);
  for (const s of [0, 8, 20]) assert.ok(V.noDash(...R(s, 0)), `${s}`); assert.ok(!V.noDash(...R(40, 0)) && !V.noDash(...R(10, 6))); assert.match(text("tools/inverloch/road-lines.mjs"), /out\.lines\.push\(\.\.\.wayIn\(\), \.\.\.reilly\(\)\)/); assert.ok(all.length > 1000); });

test("the footpath that was made up is gone, whole, and the street isn't cut into", () => {
  const strip = V.clearings.filter(c => c.roads).map(back), all = V.clearings.map(back);
  // (the model takes no notice of a ring with a dent in it)
  for (const r of all) { const n = r.length, turns = r.map((a, i) => { const b = r[(i + 1) % n], c = r[(i + 2) % n]; return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); }); assert.equal(new Set(turns).size, 1, `a dent: ${r.map(say).join(" / ")}`); }
  for (let s = 2; s < KERB.end - .2; s += 1.5) for (const e of [-5.6, -7.5, -9.5]) assert.ok(strip.some(r => inside(r, ...R(s, e))), `left at ${say(R(s, e))}`);
  // (over the edge of the road only round the corner, where invCentreFootpaths lays the asphalt again: the end of Reilly Street leans over that way a bit)
  for (const r of strip) for (const p of along([...r, r[0]], .5)) { const [s] = from(...p); assert.ok(street(...p) < (s < 7.4 ? .45 : .02), `${street(...p).toFixed(2)} m into the road at ${say(p)}`); }
  assert.match(app, /globalThis\.anVerge = rodAsset\?\.PLACES\?\.reillyVerge/); assert.match(app, /if \(globalThis\.anVerge\) \{\s+const \{ R, arc: inside, bay, KERB:/); });

test("everything on the grass is off the road, and the trees are clear of the wire", () => {
  for (const [x, z] of TREES) { const [, e] = from(x, z); assert.ok(e < KERB.edge - .7, `${e.toFixed(2)}`); assert.ok(street(x, z) < -.4, say([x, z])); } for (const p of POLES) { const [, e] = from(...p); assert.ok(e > 5.4 && e < 6.6, `${e}`); assert.ok(street(...p) < 0, say(p)); }
  for (const p of [...PLANTER, ...BED, ...Object.values(FENCE).flat()]) assert.ok(street(...p) < -.5, say(p)); for (const p of along(PATH.slice(0, -1), .5)) assert.ok(street(...p) < -.9, `the footpath's ${(-street(...p)).toFixed(2)} m off the road at ${say(p)}`); });

test("people walk on the footpath and across the corner, clear of everything, and not down the grass", () => {
  const near = lines.filter(l => l.some(p => { const [s, e] = from(...p); return s > 2 && s < 150 && e < -5.4 && e > -14; })); assert.equal(near.length, 1, `${near.length} lines`);
  for (const { room } of BOTH) for (const p of along(near[0], .2)) { const [s, e] = from(...p); if (p[0] < -210 || e > -5.6) continue; assert.ok(toLine([...PATH, R(9.9, -5.6)], ...p) < WIDE / 2 - .3, `${toLine(PATH, ...p).toFixed(2)} m off the path's middle at ${say(p)}`); assert.ok(room(...p) > .35, `${room(...p).toFixed(2)} m at ${say(p)}`); assert.ok(s < 14); }
  assert.ok(V.noPeople(...ISLAND[0][3]) || V.noPeople(-131.4, -615)); assert.ok(V.noPeople(-147.5, -571) && !V.noPeople(...PATH[4])); });

test("the scout hall's drive starts at the gate, and its end and the carnival's boards are as they are in the photos", () => {
  const scouts = text("town3d/inverloch-scouts.mjs"), carnival = text("town3d/inverloch-carnival.mjs"); assert.match(scouts, /win\(1\.3, 2\.32, 1\.76, 2\.16\)/); assert.ok(!/const TREES/.test(carnival)); for (const n of ["entry", "open"]) assert.match(carnival, new RegExp(`\\n  ${n}: \\[`));
  // (and what was there is off: two windows at eye level, bushes where there's bare ground, and a drive out through the fence to the avenue)
  assert.ok(!/win\(\.9, 2\.1\)/.test(scouts)); const drive = scouts.match(/K\.lay\("gravel", P\((.*?)\)\);/)[1]; assert.match(drive, /\[-8\.3, -17\.9\], \[-4\.9, -16\.2\]/); });

test("the guesses are owned up to, nobody's name or number is on it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); const words = [...SRC.slice(SRC.indexOf("export const art"), SRC.indexOf("export function build")).matchAll(/text\("([^"]*)"/g)].map(q => q[1]); assert.deepEqual([...new Set(words)].sort(), ["40", "REILLY ST"]); assert.ok(!/@|www\.|https?:|\b\d{4} \d{3,4}\b/.test(SRC));
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["The scout hall's corner", [-141, -612], 22], ["The island in Reilly Street", [-131.6, -611], 8], ["The old trees down Reilly Street", TREES[2], 32], ["Round the back of the scout hall", [-160, -566.7], 8]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .35, `${n}: ${l.toFixed(1)} m off, ${(off * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .2); } });
