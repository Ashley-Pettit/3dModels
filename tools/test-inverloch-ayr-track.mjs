// The bush track from Ullathornes Road to Ayr Creek Reserve in Inverloch (town3d/inverloch-ayr-track.mjs, and the path, trees and house tools/inverloch/ayr_track.py puts in town.json):
// node --test tools/test-inverloch-ayr-track.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, along, LANDS } from "./inverloch/places-stub.mjs";
import * as A from "../town3d/inverloch-ayr-track.mjs?v=3";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), lend = ["ripple", "gladeBush", "surfside"];
const BOTH = [false, true].map(small => ({ small, ...place(["ayrTrack"], { small, lend }) })), rows = (k, n) => { const b = Buffer.from(town[k], "base64"); return Array.from({ length: b.length / 2 / n }, (_, i) => Array.from({ length: n }, (_, j) => b.readInt16LE((i * n + j) * 2))); };
const ways = town.roads.map(r => ({ kind: r[0], half: r[2] === 4 ? Math.min(r[3] / 20, 2.25) : r[3] / 20, name: town.names[r[4]], line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .08, WHOLE = [...A.PATH, ...A.REST.slice(1)];
const metres = ([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], houses = rows("houses", 10).map(h => ({ x: h[0] / 4, z: h[1] / 4, w: h[2] / 10, d: h[3] / 10, a: h[4] / 10 * Math.PI / 180, h })).filter(h => h.x > -1880 && h.x < -1580 && h.z > -715 && h.z < -490);
const takes = (x, z) => A.clearings.some(c => inside(c.latLon.map(metres), x, z)), into = (h, x, z, more = 0) => { const X = (x - h.x) * Math.cos(h.a) - (z - h.z) * Math.sin(h.a), Z = (x - h.x) * Math.sin(h.a) + (z - h.z) * Math.cos(h.a); return Math.abs(X) < h.w / 2 + more && Math.abs(Z) < h.d / 2 + more; };

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["ayrTrack"], { land: LANDS.Medium, lend })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 31000, `${a} triangles`); assert.ok(b < a * .72, `${b} on a phone, ${a} on a computer`);
});

test("it's in the set that's only drawn when you look that way, with every picture it uses", () => {
  for (const n of list.OUT.ayrTrack) { const [p, k] = n.split("."); assert.ok(list.PLACES[p].art[k], n); } for (const [, n] of text("town3d/inverloch-ayr-track.mjs").matchAll(/"((?:ripple|gladeBush|surfside)\.\w+)"/g)) assert.ok(list.OUT.ayrTrack.includes(n), n);
});

test("the map's path is this one, and so is the line people walk along", () => {
  const way = ways.find(r => r.kind === 7 && same(r.line.at(-1), A.PATH[0])), back = [...way.line].reverse(); for (const [i, p] of WHOLE.slice(0, -1).entries()) assert.ok(same(back[i], p), `${say(back[i])}, not ${say(p)}`); assert.ok(toLine(way.line, ...WHOLE.at(-1)) < .05, "the end of the gravel's on the map's line as well");
  const walk = JSON.parse(text("town3d/inverloch-walks.json")).lines.find(l => l[0] === 619 && l[1] === 620), P = [[walk[2] / 10, walk[3] / 10]]; for (let i = 4; i < walk.length; i += 2) P.push([P.at(-1)[0] + walk[i] / 10, P.at(-1)[1] + walk[i + 1] / 10]);
  for (const p of along(P, 1)) if (p[0] < WHOLE.at(-1)[0]) assert.ok(toLine(WHOLE, ...p) < .12, `somebody walks ${toLine(WHOLE, ...p).toFixed(2)} m off it at ${say(p)}`); assert.ok(P.at(-1)[0] > -1868.5, "they stop at the kerb");
});

// (a lane into a roundabout is drawn 4.5 m wide at most: tools/inverloch/asphalt.py)
test("the gravel stops at the kerb, at both ends", () => { for (const p of along(WHOLE, .25)) if (p[0] > -1868) for (const r of ways) if (r.kind < 7) assert.ok(toLine(r.line, ...p) > r.half + .9, `it goes out on ${r.name} at ${say(p)}`); });

test("you can walk the whole of it, and the path up from Julia Street, with nothing in the way", () => {
  const link = ways.find(r => r.kind === 7 && same(r.line[0], [-1690.8, -509.3])), street = ways.find(r => r.name === "Julia Street"); assert.ok(toLine(A.PATH, ...link.line.at(-1)) < .9, "it comes out on the track"); assert.ok(toLine(street.line, ...link.line[0]) < street.half + .1 && toLine(street.line, ...link.line[1]) > street.half + 1);
  for (const { room } of BOTH) { for (const p of along(A.PATH, .5)) assert.ok(room(...p) > .85, `${room(...p).toFixed(2)} m to spare at ${say(p)}`); for (const p of along(link.line, .5)) assert.ok(room(...p) > .7, say(p)); for (const g of Object.values(A.GUMS)) assert.ok(room(g[0], g[1]) < .02, `you can walk through the gum at ${say(g.slice(0, 2))}`); for (const x of [-1812, -1790, -1779, -1760, -1735, -1700]) assert.ok(room(x, A.fenceAt(x)) < .02, `the fence at ${x}`); }
});

test("everything's off the track, and what's in the yards' side is this side of the fence", () => {
  for (const [n, L, r] of [["a gum", Object.values(A.GUMS), 1.3], ["a tree", A.THIN, 1.4], ["a bush", A.BUSHES, 1.5], ["a clump", A.STRAPPY, 1.1], ["a cordyline", A.CORDYLINES, 1.4], ["a picket", A.PICKETS, 1.2]]) for (const p of L) assert.ok(toLine(A.PATH, p[0], p[1]) > r, `${n} at ${say(p.slice(0, 2))} is ${toLine(A.PATH, p[0], p[1]).toFixed(2)} m from the middle of the track`);
  for (const [n, E] of Object.entries(A.EDGE)) for (const p of along(E, .5)) assert.ok(toLine(WHOLE, ...p) > 1.55, `${n} comes out to ${say(p)}`); for (const f of [A.PALING, A.RAIL]) for (const p of along(f, .5)) assert.ok(toLine(A.PATH, ...p) > 1.9, say(p));
  for (const p of [...Object.values(A.GUMS), ...A.THIN, ...A.BUSHES, ...A.STRAPPY, ...A.CORDYLINES]) if (p[0] > A.FENCE[0] && p[0] < A.FENCE[1]) assert.ok(p[1] < A.fenceAt(p[0]) - .3, `${say(p.slice(0, 2))} is through the fence`);
  for (const h of houses) if (!takes(h.x, h.z)) { for (let x = A.FENCE[0]; x < A.FENCE[1]; x += .5) assert.ok(!into(h, x, A.fenceAt(x)), `the fence goes through the house at ${h.x}, ${h.z}`); for (const p of [...Object.values(A.GUMS), ...A.THIN, ...A.BUSHES]) assert.ok(!into(h, p[0], p[1]), `${say(p.slice(0, 2))} is in a house`); }
});

// (these two aren't drawn: the house by Glendale Court is another one, from -1786.5 to -1766 and -675 to -657)
const UNDRAWN = h => (h.x === -1771.5 && h.z === -678.75) || (h.x === -1776.5 && h.z === -667);
test("eight made-up houses go, the one with the long pale roof is where it is, and the block's trees are clear of all of it", () => {
  const block = houses.filter(h => h.x > -1786 && h.x < -1677 && h.z > -690 && h.z < -600); assert.deepEqual(block.filter(h => !takes(h.x, h.z)).map(h => [h.x, h.z]).sort((a, b) => a[0] - b[0]), [[-1776.5, -667], [-1771.5, -678.75], [-1746.5, -637.75], [-1698.5, -638.75]]); assert.equal(block.length, 12); assert.ok(!houses.some(h => !block.includes(h) && takes(h.x, h.z)));
  const trees = rows("trees", 3).map(t => [t[0] / 4, t[1] / 4, t[2] >> 8]), k = trees.findIndex(([x, z]) => x === -1749.5 && z === -591.25), mine = trees.slice(k, k + 225); assert.equal(trees.length, town.counts.trees); assert.equal(town.roads.length, town.counts.roads); assert.ok(mine.length === 225 && mine.every(([x, z]) => x > -1850 && x < -1674 && z > -702 && z < -537), "the block's trees are where this looks for them");
  for (const [x, z, kind] of mine) { assert.ok(kind < 2); assert.ok(!takes(x, z), `${say([x, z])} would be cleared`); assert.ok(toLine(A.PATH, x, z) > 8.9); for (const r of ways) if (r.kind < 7) assert.ok(toLine(r.line, x, z) > r.half + 1.4, `a tree on ${r.name} at ${say([x, z])}`); for (const h of houses) assert.ok(takes(h.x, h.z) || UNDRAWN(h) || !into(h, x, z, .3), `a tree in the house at ${h.x}, ${h.z}`); assert.ok(!(x > -1787 && x < -1764.5 && z > -676.5 && z < -655.5), `a tree in the house by Glendale Court, at ${say([x, z])}`); }
});
