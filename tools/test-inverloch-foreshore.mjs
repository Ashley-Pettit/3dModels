// The jetty, the toilets by it and the coach stop, from Rod's photos of 26 December 2026 (town3d/inverloch-jetty.mjs, inverloch-jetty-toilets.mjs, inverloch-coach-stop.mjs), on the town's own land:
//   node --test tools/test-inverloch-foreshore.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, PLACES, LANDS } from "./inverloch/places-stub.mjs";
import { fights } from "./flicker/planes.mjs";
import { RAMP_LOT } from "../town3d/inverloch-streets.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json")), { jetty, toilets, coach } = PLACES;
const roads = town.roads.map(r => ({ kind: r[0], half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) })), onStreet = (x, z, more = 0) => roads.some(r => r.kind <= 3 && toLine(r.line, x, z) < r.half + more);

test("each builds whole, with no two surfaces in the same spot, on a phone or a computer", () => {
  for (const small of [false, true]) { const { parts, made } = place(["jetty", "toilets", "coach"], { small }); for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.ok(made.triangles < 16500, `${made.triangles} triangles`); assert.deepEqual(fights(parts), []); }
});
test("you walk on to the jetty from the car park and right out to the end, and its sides stop you", () => {
  const { room, floor } = place(["jetty"]), mid = [[344.7, -157.7], ...jetty.WALK.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), [351.6, -122], [353.4, -118.4], [359.6, -114.1], [368, -114.6], [383.6, -116.6]]; let y = floor(...mid[0]) + .02;
  for (const p of along(mid)) { assert.ok(room(...p) > .42, `${room(...p).toFixed(2)} m of room at ${p.map(v => v.toFixed(1))}`); const h = floor(...p); assert.ok(h <= y + .02 && y - h < .05, `a step of ${(h - y).toFixed(2)} at ${p.map(v => v.toFixed(1))}`); y = h; } assert.ok(Math.abs(y - 3.075) < .001, "the end is as high as the town's jetty was");
  for (const p of along([[342.2, -156.4], [343.2, -157.4], [344.2, -157.7]])) assert.ok(room(...p) > .4, "the way on from the car park is open"); for (const S of jetty.SIDES) for (let i = 0; i + 1 < S.length; i++) assert.ok(room((S[i][0] + S[i + 1][0]) / 2, (S[i][1] + S[i + 1][1]) / 2) < .02, `you can walk off at ${S[i]}`);
});
test("the jetty stands over the land and the car park, not in it, with the ramp's edge against it", () => {
  for (const land of [LANDS.High, LANDS.Medium]) for (const r of jetty.DECK) for (const t of [.1, .5, .9]) for (const s of [.1, .5, .9]) { const n = r.length, a = [0, 1].map(k => r[0][k] + (r[1][k] - r[0][k]) * t), b = [0, 1].map(k => r[n - 1][k] + (r[n - 2][k] - r[n - 1][k]) * t), p = a.map((v, k) => v + (b[k] - v) * s), y = jetty.deckAt(...p); if (y == null) continue; assert.ok(y - land(...p) > (inside(RAMP_LOT.ring.map(q => [q[0], q[1]]), ...p) ? .17 : .04), `${(y - land(...p)).toFixed(2)} m over the land at ${p.map(v => v.toFixed(1))}`); }
  assert.match(app, /globalThis\.anOwnJetty = [\w. =]*!!rodAsset/); assert.match(app, /inv && !globalThis\.anOwnJetty\) try \{ invTimberPier/); const file = app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]; assert.ok(read("town3d/" + file).includes("x3(globalThis.anOwnJetty?"), "the town still draws its brown one");
  const P = town.piers[0]; for (let i = 0; i + 1 < P.length; i += 2) assert.ok(jetty.deckAt(P[i] / 10, P[i + 1] / 10) != null, `the town's people stand off the deck at ${P[i] / 10}, ${P[i + 1] / 10}`);
});
test("the toilets are on level ground, clear of the paths, and you can walk through behind the screen", () => {
  const { at, SLAB, BLOCK, L, SCREEN, Y, gone } = toilets; for (const [n, land] of Object.entries(LANDS)) for (const r of [SLAB]) for (const p of along([...r, r[0]], .4)) { const h = Y - land(...p); assert.ok(h > .02 && h < .4, `${n}: the slab is ${h.toFixed(2)} m over the land at ${p.map(v => v.toFixed(1))}`); }
  const { room, floor } = place(["toilets"]), way = [at(-2.2, 1), at(-1, 1), at(L + .8, 1), at(L + 2, 1)]; for (const p of along(way)) assert.ok(room(...p) > .42, `${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`); assert.equal(floor(...at(3, 1)), Y);
  const path = roads.filter(r => r.kind === 7); for (const p of BLOCK) assert.ok(path.every(r => toLine(r.line, ...p) > r.half + .3), "the path runs into the block"); const b = town.buildings[204].p; assert.ok(gone([0, 2, 4, 6].reduce((s, i) => s + b[i], 0) / 40, [1, 3, 5, 7].reduce((s, i) => s + b[i], 0) / 40), "the box it replaces");
});
test("the scrub is in the town's own list, off the paths, the car park and the bowls club", () => {
  const raw = Buffer.from(town.trees, "base64"), have = new Set(); for (let i = 0; i + 5 < raw.length; i += 6) have.add([raw.readInt16LE(i) / 4, raw.readInt16LE(i + 2) / 4, raw[i + 4], raw[i + 5]].join()); assert.equal(town.counts.trees, raw.length / 6); const T = toilets.SCRUB; assert.ok(T.length > 160);  // (the jetty's own is built now: inverloch-verges.mjs)
  const lot = RAMP_LOT.ring.map(p => [p[0], p[1]]); for (const t of T) { assert.ok(have.has(t.join()), `${t}: run tools/inverloch/rods_trees.py`); assert.ok(!inside(lot, t[0], t[1]) && toLine([...lot, lot[0]], t[0], t[1]) > .4, `${t} is in the car park`); assert.ok(!roads.some(r => toLine(r.line, t[0], t[1]) < r.half + .4), `${t} is on a path`); }
});
test("the coach stop is off the road, and there's room to wait in front of its seats", () => {
  const { at, PAD, LONG, FRONT, top } = coach, { room, floor } = place(["coach"]); for (const p of along([...PAD, PAD[0]], .5)) assert.ok(!onStreet(...p, -.35), `the pad's on the road at ${p.map(v => v.toFixed(1))}`); for (const p of along([at(.6, -.5), at(LONG - .6, -.5)])) assert.ok(room(...p) > .4); for (const p of along([at(4.6, -1), at(4.6, FRONT - .5)])) assert.ok(room(...p) > .32, `${room(...p).toFixed(2)} at ${p}`);
  assert.ok(Math.abs(floor(...at(5, -1)) - top(5, -1)) < .001); for (const land of Object.values(LANDS)) for (let t = .2; t < LONG; t += 1) for (const o of [-.3, -2, -4.2]) assert.ok(top(t, o) - land(...at(t, o)) > .03, `the land comes through at ${t}, ${o}`); assert.match(app, /if \(!globalThis\.anOwnCoach\) \{ const \[sx, sz\] = E\.stop/);
});
test("the V/Line bus stands at the stop: at the kerb, in the yellow box, its door where you wait, and clear of the traffic's lane", () => {
  const { from, U, LONG } = { ...coach, U: [.8383, .5452] }, q = app.match(/cars: \[\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), bus: true, name: "The V\/Line bus"/); assert.ok(q, "it's in Inverloch's rides"); const [x, z, h] = q.slice(1).map(Number), s = Math.sin(h), c = Math.cos(h);
  assert.ok(Math.abs(s + U[0]) < .01 && Math.abs(c + U[1]) < .01, "its nose is up the hill, the way that side goes"); const [hw, hl] = app.match(/bus: \[([\d.]+), ([\d.]+), 3\.12\]/).slice(1).map(Number), spot = (side, along) => from(x + c * side + s * along, z - s * side + c * along);
  for (const a of [-hl, hl]) for (const b of [-hw, hw]) { const [t, o] = spot(b, a); assert.ok(t > 1 && t < LONG - 1 && o > .12 && o < 3.25, `a corner's at ${t.toFixed(2)}, ${o.toFixed(2)}`); } const door = spot(hw, 4.61); assert.ok(door[1] < .3, "the door's on the kerb's side"); assert.ok(door[0] > 2.1 && door[0] < 2.75, `the door's at ${door[0].toFixed(2)}, not at the strip across to the shelter`);
  const E = town.roads.find(r => r[0] === 2 && toLine(Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]), x, z) < 6), mid = toLine(Array.from({ length: E[5].length / 2 }, (_, i) => [E[5][i * 2] / 10, E[5][i * 2 + 1] / 10]), x, z), lane = Math.min(1.75, E[3] / 10 / 4); assert.ok(mid - lane - hw - .98 > .3, `a car going past has ${(mid - lane - hw - .98).toFixed(2)} m`);
  assert.match(app, /const townBusParts = T => T\.cfg\?\.place === "inv" \? townPlaneParts\(undefined, "coach"\)/); assert.match(app, /bus: \(\) => townBusParts\(T\)/); assert.match(app, /G\.bus \? townBusParts\(T\)/);  // (the same one for everybody)
  const lines = read("town3d/inverloch-coach-stop.mjs"); assert.match(lines, /roadOverlay: true/); assert.ok(!/K\.mark\(\[at/.test(lines), "the yellow lines are laid on the road, not at one height over the land");
});
