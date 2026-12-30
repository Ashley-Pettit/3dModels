// The arcade at 7 A'Beckett Street, Inverloch (town3d/inverloch-scott-arcade.mjs), on the town's own land: node --test tools/test-inverloch-scott-arcade.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-scott-arcade.mjs?v=7";
import { GLASS, POSTS } from "../town3d/inverloch-beckett-back.mjs?v=8";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-scott-arcade.mjs"), say = p => p.map(v => v.toFixed(1)).join(", ");
const BOTH = [false, true].map(small => ({ small, ...place(["scottArcade"], { small }) }));
// (with what's past the glass at the far end)
const LEND = { lend: ["ripple", "gladeBush", "anglingShore", "arcade", "shop"] }, WITH = [false, true].map(small => ({ small, ...place(["beckettBack", "scottArcade"], { small, ...LEND }) }));
// (across it and along it, from a spot in the town)
const back = (x, z) => { const a = x - S.at(0, 0)[0], b = z - S.at(0, 0)[1], [c, d] = [S.at(1, 0)[0] - S.at(0, 0)[0], S.at(1, 0)[1] - S.at(0, 0)[1]], [e, f] = [S.at(0, 1)[0] - S.at(0, 0)[0], S.at(0, 1)[1] - S.at(0, 0)[1]], D = c * f - d * e; return [(a * f - b * e) / D, (c * b - d * a) / D]; };

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level, with the yard next door in as well", () => {
  for (const { parts } of [...BOTH, ...WITH, place(["scottArcade"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 2500, `${a} triangles`); assert.ok(b < a, `${b} on a phone, ${a} on a computer`); });

test("you can walk right through from the street to the car park: past the tables, through the open side of the glass and out between the posts", () => {
  const way = [[.35, -1], [.35, 1.3], [-.5, 2.1], [-.5, 6.2], [.2, 12], [.1, 24], [-.9, 28.6], [-.9, 32], [-.8, 34], [-.8, 37.2]].map(p => S.at(...p)); for (const { room, small } of WITH) for (const p of along(way, .2)) assert.ok(room(...p) > .38, `${room(...p).toFixed(2)} m at ${back(...p).map(v => v.toFixed(1))}${small ? " on a phone" : ""}`);
  // (and the tables, the wall that steps in, the pot, the fixed side of the glass and the posts do stop you)
  for (const { room } of WITH) for (const p of [...S.TABLES.map(w => S.at(1.05, w)), S.at(1.65, 31), S.at(1.65, 27), S.POT, S.at(.7, S.LEN + GLASS), ...POSTS.map(([u, o]) => S.at(u, S.LEN + o))]) assert.ok(room(...p) < .02, say(p)); });

test("the roof stops at the glass, with nothing of it hanging out past the gable", () => { assert.ok(Math.abs(S.LEN + GLASS - S.END) < .1); for (const { parts } of BOTH) for (const p of parts) { if (p.onGround) continue; for (let i = 0; i < p.positions.length; i += 3) { const [u, w] = back(p.positions[i], p.positions[i + 2]); assert.ok(w < S.LEN + .01 && (w < S.END + .1 || Math.abs(u) > S.IN - .1), `${u.toFixed(2)}, ${w.toFixed(2)}`); } } });

test("nothing hangs low over anyone's head, and it all keeps between the two buildings", () => {
  for (const { parts, floor, small } of BOTH) for (const p of parts) { if (p.onGround) continue; for (let i = 0; i < p.positions.length; i += 3) { const [x, y, z] = p.positions.slice(i, i + 3), [u, w] = back(x, z), h = y - floor(x, z); if (w > .3 && w < S.LEN - .3) assert.ok(Math.abs(u) < S.HALF + .01, `${u.toFixed(2)} m across at ${w.toFixed(1)}`); if (w > 0 && w < S.LEN + 2 && Math.abs(u) < 1.05 && !(w < 7) && !(w > 19.6 && w < 21) && !(w > 29.4 && w < 30.5 && u > .5)) assert.ok(h < .15 || h > 2.05, `${h.toFixed(2)} m up at ${u.toFixed(2)}, ${w.toFixed(1)}${small ? " on a phone" : ""}`); } } });

test("you stand on the pavers all the way through and out to the kerb, and they don't run on to the car park", () => {
  for (const { floor, land } of BOTH) for (const [u, w] of [[0, .5], [0, 10], [-1.2, 20], [0, 33], [-6, 35], [1.5, 36.3]]) { const p = S.at(u, w), h = floor(...p) - land(...p); assert.ok(h > .14 && h < .19, `${h.toFixed(3)} m at ${u}, ${w}`); }
  const t = JSON.parse(text("town3d/town.json")); for (const r of t.roads) { if (r[0] > 4) continue; const q = []; for (let i = 0; i < r[5].length; i += 2) q.push([r[5][i] / 10, r[5][i + 1] / 10]); for (const p of S.PAVED) if (back(...p)[1] > 5) assert.ok(toLine(q, ...p) > r[3] / 20 - .3, `the pavers are on a lane at ${say(p)}`); } assert.ok(inside(S.PAVED, ...S.at(0, 20))); });

test("it's in the app instead of the one that was there, and keeps its lights at night", () => {
  assert.ok(!/const WIN = \[0, 0\.5, 0, 1\], LIST/.test(app), "the old one's still drawn"); assert.match(app, /for \(let w = 3\.45; w < 33; w \+= 6\.6\) lights\(/); });

test("there's no phone number or web address in it, and it says what's made up", () => { assert.ok(!/\b5674\b|www\.|https?:|\.com/i.test(SRC)); assert.match(SRC, /the listings are made up/); });
