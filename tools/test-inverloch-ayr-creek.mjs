// The bush track past Surrey Place in Inverloch and the footbridge over Ayr Creek (town3d/inverloch-ayr-creek.mjs, and the paths, houses and trees tools/inverloch/ayr_creek.py puts in town.json):
// node --test tools/test-inverloch-ayr-creek.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, along, LANDS } from "./inverloch/places-stub.mjs";
import * as C from "../town3d/inverloch-ayr-creek.mjs?v=5";
import * as first from "../town3d/inverloch-ayr-track.mjs?v=6";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { fights } from "./flicker/planes.mjs";
import { noDash } from "../town3d/inverloch-streets.mjs?v=44";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), lend = ["ripple", "gladeBush", "ayrTrack"], MINE = 366;
const BOTH = [false, true].map(small => ({ small, ...place(["ayrCreek"], { small, lend }) })), rows = (k, n) => { const b = Buffer.from(town[k], "base64"); return Array.from({ length: b.length / 2 / n }, (_, i) => Array.from({ length: n }, (_, j) => b.readInt16LE((i * n + j) * 2))); };
const ways = town.roads.map(r => ({ kind: r[0], half: r[2] === 4 ? Math.min(r[3] / 20, 2.25) : r[3] / 20, name: town.names[r[4]], line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .08;
const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], RINGS = C.clearings.map(c => c.latLon.map(metres)), takes = (x, z) => RINGS.some(r => inside(r, x, z));
const houses = rows("houses", 10).map(h => ({ x: h[0] / 4, z: h[1] / 4, w: h[2] / 10, d: h[3] / 10, a: h[4] / 10 * Math.PI / 180 })).filter(h => h.x > -1660 && h.x < -1320 && h.z > -660 && h.z < -410), into = (h, x, z, more = 0) => { const X = (x - h.x) * Math.cos(h.a) - (z - h.z) * Math.sin(h.a), Z = (x - h.x) * Math.sin(h.a) + (z - h.z) * Math.cos(h.a); return Math.abs(X) < h.w / 2 + more && Math.abs(Z) < h.d / 2 + more; };
const TRACKS = { PATH: C.PATH, NORTH: C.NORTH, EAST: C.EAST, SOUTH: C.SOUTH, LANE: C.LANE, CONCRETE: C.CONCRETE }, OVER = [C.at(16.5, 0), C.at(8, 0), C.at(-.9, 0), C.at(-4.45, -6.12)];

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["ayrCreek"], { land: LANDS.Medium, lend })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 42000, `${a} triangles`); assert.ok(b < a * .72, `${b} on a phone, ${a} on a computer`);
});

test("it's in the set that's only drawn when you look that way, with every picture it uses", () => {
  for (const n of list.APART.ayrCreek) { const [p, k] = n.split("."); assert.ok(list.PLACES[p].art[k], n); } for (const [, n] of text("town3d/inverloch-ayr-creek.mjs").matchAll(/"((?:ripple|gladeBush|surfside|ayrTrack)\.\w+)"/g)) assert.ok(list.APART.ayrCreek.includes(n), n);
});

test("the map's paths are these, and so are the lines people walk along", () => {
  const on = (line, P, n) => { const has = way => { const k = way.findIndex(p => same(p, line[0])); return k >= 0 && line.every((p, i) => way[k + i] && same(way[k + i], p)); }; assert.ok(ways.some(r => r.kind === 7 && has(r.line)), n); };
  on([...C.PATH].reverse(), 0, "the main track"); on([...first.REST].reverse().slice(1), 0, "on to the first half"); on([...C.EAST].reverse(), 0, "to Diane Place"); on([...OVER, ...C.NORTH.slice(0, -1)].map(p => p.map(v => Math.round(v * 10) / 10)), 0, "over the bridge and up through the reserve"); on(C.SOUTH, 0, "along the creek"); on(C.LANE, 0, "the lane"); on([...C.CONCRETE].reverse(), 0, "the concrete path");
  const walk = (a, b) => { const q = JSON.parse(text("town3d/inverloch-walks.json")).lines.find(l => l[0] === a && l[1] === b), P = [[q[2] / 10, q[3] / 10]]; for (let i = 4; i < q.length; i += 2) P.push([P.at(-1)[0] + q[i] / 10, P.at(-1)[1] + q[i + 1] / 10]); return P; };
  for (const [a, b, ...L] of [[294, 295, [C.at(16.5, 0), ...C.EAST], [C.EAST.at(-2), [-1343.4, -536.9]]], [295, 296, [...OVER, C.PATH.at(-1)]], [296, 297, [...C.NORTH, [-1408, -660.1], [-1385.5, -689], [-1379.7, -728.2]]], [296, 617, C.PATH, C.LANE], [617, 618, C.PATH, C.LANE, [C.PATH[0], [-1555.4, -511.3]]], [617, 768, C.LANE, [C.LANE.at(-1), [-1471.5, -470.9]]]]) for (const p of along(walk(a, b), 1)) { const d = Math.min(...L.map(l => toLine(l, ...p))); assert.ok(d < .3, `somebody walks ${d.toFixed(2)} m off it at ${say(p)}`); }
  for (const [a, b, c, d] of [[294, 295, 295, 296], [295, 296, 296, 297], [296, 617, 617, 618], [634, 618, 618, 635]]) assert.ok(same(walk(a, b).at(-1), walk(c, d)[0]), `${a}-${b} meets ${c}-${d}`); assert.ok(same(walk(295, 338)[0], walk(294, 295).at(-1)) && same(walk(617, 768)[0], walk(296, 617).at(-1)));
});

test("you can walk all of it with nothing in the way", () => {
  for (const { room } of BOTH) for (const [n, P] of Object.entries(TRACKS)) for (const p of along(P, .5)) assert.ok(room(...p) > (n === "LANE" ? .6 : n === "CONCRETE" ? .7 : n === "EAST" ? .75 : n === "SOUTH" ? .68 : .8), `${n}: ${room(...p).toFixed(2)} m to spare at ${say(p)}`);
  for (const [n, L, r] of [["a gum", Object.values(C.GUMS), 1.3], ["a thin tree", C.THIN, 1.3], ["a slim one", C.SLIM, 1.2], ["a she-oak", C.OAKS, 1.5], ["a bush", C.BUSHES, 1.3]]) for (const p of L) for (const [t, P] of Object.entries(TRACKS)) assert.ok(toLine(P, p[0], p[1]) > r, `${n} at ${say(p.slice(0, 2))} is ${toLine(P, p[0], p[1]).toFixed(2)} m from the middle of ${t}`);
});

test("the bridge: you walk up its ramp, over the arch and down either side, with no step to trip on, and its rails keep you on", () => {
  const { BRIDGE: B } = C; for (const { floor, land, room } of BOTH) { const run = (pts, n) => { let last = null, L = []; for (const [s, o] of along(pts, .1)) { const p = C.at(s, o), y = floor(...p); if (last != null) assert.ok(Math.abs(y - last) < .06, `${n}: a step of ${(y - last).toFixed(2)} m at ${s.toFixed(1)}, ${o.toFixed(1)}`); last = y; L.push(y - land(...p)); assert.ok(room(...p) > .6, `${n}: ${room(...p).toFixed(2)} m to spare at ${s.toFixed(1)}, ${o.toFixed(1)}`); } return L; };
    const foot = [(C.RAMP.foot[0][0] + C.RAMP.foot[1][0]) / 2, (C.RAMP.foot[0][1] + C.RAMP.foot[1][1]) / 2], up = run([[foot[0] + .1, foot[1] + .16], [-.96, -.95], [-.92, 0], [4, 0], [8, 0], [16.5, 0], [16.5, -2.9]], "up, over and off to the north"); run([[16.5, 0], [16.5, 2.8]], "off to the south"); assert.ok(up[0] < .2, `its foot's ${up[0].toFixed(2)} m up`); assert.ok(Math.max(...up) > .6 && Math.min(...up) > -.01);
    const y = s => floor(...C.at(s, 0)), mid = y(5.8), chord = (y(.7) + y(10.9)) / 2; assert.ok(Math.abs(mid - chord - .42) < .06, `the arch rises ${(mid - chord).toFixed(2)} m`);
    for (const s of [1, 3, 5.8, 9, 12, 15]) for (const o of [-1, 1]) assert.ok(room(...C.at(s, o * (B.half + .06))) < .1, `you'd go through the rail at ${s}`); }
  for (const s of C.POSTS) assert.ok(s > 0 && s < B.end); assert.ok(Math.hypot(C.from(...C.at(5, 1))[0] - 5, C.from(...C.at(5, 1))[1] - 1) < 1e-9);
});

test("the crossing on Surrey Place is in the middle of the street, and the street's own centre dashes stop for it", () => {
  const s = ways.find(r => r.name === "Surrey Place" && toLine(r.line, ...C.CROSSING.mid) < 3); assert.ok(toLine(s.line, ...C.CROSSING.mid) < .5); assert.ok(C.CROSSING.across < s.half + .1); let n = 0; for (const p of along(s.line, .25)) if (Math.hypot(p[0] - C.CROSSING.mid[0], p[1] - C.CROSSING.mid[1]) < 6.5 && noDash(...p)) n++; assert.ok(n > 0, "a dash is left out there");
  for (const p of [...along(C.PATH, .5), ...along(first.REST, .5)]) assert.ok(toLine(s.line, ...p) > s.half + .9, `the gravel's out on the street at ${say(p)}`);
});

test("the six houses by the crossing are where they are, off the track and its fences, and a seventh's inside one of them", () => {
  const at = (x, z) => houses.find(h => Math.hypot(h.x - x, h.z - z) < .3); const six = [[-1577.5, -531], [-1578, -545.25], [-1597.5, -543.25], [-1542.5, -533.25], [-1525.25, -531.75], [-1515, -537.75]].map(p => at(...p)); six.forEach((h, i) => { assert.ok(h, `house ${i}`); assert.ok(!takes(h.x, h.z), `house ${i} would be cleared`); }); const hid = at(-1525, -531.5); assert.ok(into(six[4], hid.x - 3, hid.z - 3) && into(six[4], hid.x + 3, hid.z + 3));
  for (const [ox, oz] of [[-1582, -526.75], [-1540, -521.75], [-1536.25, -538.75], [-1524.5, -522.75]]) assert.ok(!at(ox, oz), `one's still at ${ox}, ${oz}`);
  for (const h of houses) if (!takes(h.x, h.z)) { for (const [n, P] of Object.entries(TRACKS)) for (const p of along(P, .5)) assert.ok(!into(h, ...p, .8), `${n} goes through the house at ${h.x}, ${h.z}`); for (const [n, P] of Object.entries(C.PALINGS)) for (const p of along(P, .5)) assert.ok(!into(h, ...p), `the ${n} fence goes through the house at ${h.x}, ${h.z}`); }
});

test("the bush's trees are back from the tracks, off the streets, out of the houses and not cleared", () => {
  const trees = rows("trees", 3).map(t => [t[0] / 4, t[1] / 4, t[2] >> 8]), mine = trees.slice(-MINE); assert.equal(trees.length, town.counts.trees); assert.equal(town.roads.length, town.counts.roads); assert.ok(mine.every(([x, z]) => x > -1432 && x < -1324 && z > -641 && z < -424), "they're where this looks for them");
  for (const [x, z, kind] of mine) { assert.ok(kind < 2); assert.ok(!takes(x, z), `${say([x, z])} would be cleared`); for (const [n, P] of Object.entries(TRACKS)) assert.ok(toLine(P, x, z) > 2.9, `one at ${say([x, z])} is ${toLine(P, x, z).toFixed(1)} m from ${n}`); for (const r of ways) if (r.kind < 7) assert.ok(toLine(r.line, x, z) > r.half + 1, `a tree on ${r.name} at ${say([x, z])}`); for (const h of houses) assert.ok(takes(h.x, h.z) || !into(h, x, z, .3), `a tree in the house at ${h.x}, ${h.z}`); }
});

test("nobody made up stands in the bush or off the side of the bridge, and they can on the tracks", () => { for (const [n, P] of Object.entries(TRACKS)) for (const p of along(P, 1)) if (n !== "EAST" && n !== "SOUTH" || Math.hypot(p[0] - C.at(8, 0)[0], p[1] - C.at(8, 0)[1]) > 14) assert.ok(!C.noPeople(...p), `${n} at ${say(p)}`); assert.ok(C.noPeople(...C.at(6, 3)) && C.noPeople(-1400, -499)); });
