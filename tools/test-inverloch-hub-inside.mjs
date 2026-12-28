// Inside The Hub (town3d/inverloch-hub-inside.mjs), on the town's own land: node --test tools/test-inverloch-hub-inside.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as hub from "../town3d/inverloch-hub.mjs";
import * as ins from "../town3d/inverloch-hub-inside.mjs";
import { place, along } from "./inverloch/places-stub.mjs";
import { fights } from "./flicker/planes.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), SRC = text("town3d/inverloch-hub-inside.mjs"), CODE = SRC.replace(/^\s*\/\/.*$/gm, ""), { at, uv } = hub, { THINGS, OPEN } = ins;
// both, as the town has them: on a computer and on a phone, each on its own land
const BOTH = [false, true].map(small => ({ q: small ? "phone" : "computer", ...place(["hub", "hubInside"], { small }) }));
const inRoom = (u, v) => OPEN.some(([a, b, c, d]) => u >= a && u <= b && v >= c && v <= d);
// the ways people go, in the Hub's own metres (east along the fronts, south)
const WAYS = {
  "in at the front doors and down the timber to the hall's foyer": [[-3.7, 1.5], [-3.7, -8], [-3.7, -19.6], [-6, -20.3], [-8.8, -20.5], [-9.6, -21.6], [-12.6, -22.4]],
  "from the lobby into the visitor centre and up to the counter": [[-3.7, -4.6], [-1.3, -4.72], [1, -4.72], [3.2, -4.72], [5.05, -4.6]],
  "round the fossils to the jungle and the dinosaur hunters": [[1, -4.72], [1.15, -6.6], [1.5, -6.95], [3.3, -6.98], [4.8, -6.98]],
  "between the racks to the brochures and the counter's end": [[1, -4.4], [3.25, -4.4], [3.32, -1.6], [3.49, -.87], [3.8, -.63], [4.95, -.63], [5.05, -2.4], [5.1, -4.4]],
  "to the kids' corner in the window": [[1, -4.4], [1.1, -2.2], [1.25, -1.2]],
  "out along the corridor to Reilly Street": [[-9.4, -21.6], [-8.9, -23.2], [-3.6, -24.4], [-.4, -26.6], [2.2, -27.9], [9.2, -27.9], [13.6, -28]],
  "to the hall's doors, and to the timber from the wreck": [[-9.4, -23.2], [-12.4, -23.7], [-13.45, -23.4]],
  "to the toilets": [[-6.7, -24.5], [-6.7, -26.8]],
  "on to the deck": [[-4.2, -19.4], [-6.6, -18.1], [-6.9, -17.7]],
  "past the Community House": [[-3.2, -20], [-3.2, -23.4], [-3.4, -24.6]],
  "to the end of the little passage by the offices": [[-1.2, -28.2], [-2.2, -29.4], [-2.2, -32]] };

test("it builds whole, with no two surfaces in the same spot (nor indoors, up close), and it's light", () => {
  for (const { q, parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); const say = f => `${q}: ${f.area} square metres at ${uv(f.at[0], f.at[2]).map(v => v.toFixed(2))}, ${f.at[1]} m up: ${f.of.join(" and ")}`;
    assert.deepEqual(fights(parts).map(say), []); assert.deepEqual(fights(parts, { reach: 1 }).filter(f => { const [u, v] = uv(f.at[0], f.at[2]); return u > -15.6 && u < 14.5 && v > -33.2 && v < .5; }).map(say), []); }
  const [a, b] = [false, true].map(small => place(["hubInside"], { small, lend: ["hub"] }).made.triangles); assert.ok(a < 7100, `${a} on a computer`); assert.ok(b < 6400, `${b} on a phone`); });
test("you can walk in at either street and through the lot", () => { for (const { q, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .1)) assert.ok(room(...at(...p)) > .37, `${q}, ${n}: ${room(...at(...p)).toFixed(2)} m to spare at ${p.map(v => v.toFixed(2))}`); });
test("the floor's level from one street door to the other, over the land, with a step up to the deck", () => { for (const { q, floor, land } of BOTH) { const FL = hub.floorLevel(land);
  for (const [n, l] of Object.entries(WAYS)) { let was = null; for (const p of along(l, .1)) { const [x, z] = at(...p), h = floor(x, z); if (was != null) assert.ok(Math.abs(h - was) < .13, `${q}, ${n}: a step of ${(h - was).toFixed(2)} m at ${p.map(v => v.toFixed(2))}`); was = h; if (inRoom(...p)) { assert.ok(Math.abs(h - FL - (ins.onDeck(...p) ? .12 : 0)) < .001, `${q}, ${n}: ${(h - FL).toFixed(2)} m off the floor at ${p.map(v => v.toFixed(2))}`); assert.ok(land(x, z) < FL - .005, `${q}, ${n}: the land's through the floor at ${p.map(v => v.toFixed(2))}`); } } } } });
test("the land doesn't come up through any of its floors (the little passage's is 12 mm up, for a corner that's 4 mm over)", () => { for (const { q, land } of BOTH) { const FL = hub.floorLevel(land); for (const [a, b, c, d] of OPEN) for (let u = a; u <= b; u += .5) for (let v = c; v <= d; v += .5) assert.ok(land(...at(u, v)) < FL + (d === ins.N ? .008 : 0), `${q}: ${(land(...at(u, v)) - FL).toFixed(3)} m up at ${u.toFixed(1)}, ${v.toFixed(1)}`); } });
test("nobody gets out through the glass, into a shut room, or into a courtyard", () => { for (const { q, room } of BOTH) { const S = .2, seen = new Set(["-19,-50"]), todo = [[-19, -50]];
  // (everywhere you can get to from the passage, with the street doors shut)
  while (todo.length && seen.size < 12e3) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [i + a, j + b], k = n.join(), [u, v] = [n[0] * S, n[1] * S]; if (seen.has(k) || v > -3.05 && u < 0 || u > 11.3 || room(...at(u, v)) <= .3) continue; seen.add(k); todo.push(n); } }
  const spots = [...seen].map(k => k.split(",").map(v => v * S)), out = spots.filter(p => !inRoom(...p)); assert.deepEqual(out.slice(0, 5), [], `${q}: ${out.length} spots outside its rooms`); for (const [n, u, v] of [["the visitor centre", 1, -4.8], ["the foyer", -9.4, -21.6], ["the corridor", 6, -28], ["the deck", -7, -17.6], ["behind the counter", 7.1, -6.6]]) assert.ok(spots.some(p => Math.hypot(p[0] - u, p[1] - v) < .3), `${q}: you can't get to ${n}`); } });
test("everything that stands about is inside a room", () => { for (const [n, [a, b, c, d]] of Object.entries(THINGS)) { assert.ok(a < b && c < d, n); assert.ok(inRoom((a + b) / 2, (c + d) / 2), `${n} is in no room`); } });
test("its picture's its own, and what it borrows is there", () => { const names = [...CODE.matchAll(/(?:\.pic|K\.pic|part|K\.piece)\("([\w.]+)"/g)].map(m => m[1]), Hub = hub.art; for (const n of new Set(names)) assert.ok(n.startsWith("hub.") ? Hub[n.slice(4)] : ins.art[n], `no picture called ${n}`); for (const [n, a] of Object.entries(ins.art)) assert.ok(names.includes(n) || CODE.includes(`"${n}"`), `${n} is never used`); });
test("it loads one copy of The Hub, and after it", () => { const L = text("town3d/inverloch-rods-list.mjs"); assert.deepEqual([...new Set([L, SRC].flatMap(s => [...s.matchAll(/inverloch-hub\.mjs\?v=\d+/g)].map(m => m[0])))].length, 1); assert.match(L, /hubInside\?v=\d+|inverloch-hub-inside\.mjs\?v=\d+/); });
test("it says what's a guess, with plain signs of ours, and nothing to fetch or listen to", () => { assert.match(SRC, /\/\/ Guessed: /); assert.doesNotMatch(CODE, /\d{4} \d{3,4}\b|www\.|\.com|https?:|camera|cctv|alarm|addEventListener|fetch\(|setInterval|innerHTML|\$\d/i); });
