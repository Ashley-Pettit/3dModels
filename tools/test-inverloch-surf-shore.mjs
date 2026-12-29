// The beach past the wire fence by Inverloch's surf club (town3d/inverloch-surf-shore.mjs), on the land tools/inverloch/surf_club_shore.py made: node --test tools/test-inverloch-surf-shore.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-surf-shore.mjs?v=2";
import { plants } from "../town3d/inverloch-surf-beach.mjs?v=3";
import { fights } from "./flicker/planes.mjs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), lend = ["ripple", "gladeBush"], BOTH = [false, true].map(small => ({ small, ...place(["surfClub", "surfShore"], { small, lend }) })), say = p => p.map(v => v.toFixed(1)).join(", "), land = LANDS.High;
const ROD = [-2390, 1034];   // (where he stood: off the bike hoops in one of his photos, and the club's fence in the next)

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  const own = [false, true].map(small => place(["surfShore"], { small, lend })); for (const { parts } of [...own, place(["surfShore"], { land: LANDS.Medium, lend })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = own.map(q => q.made.triangles); assert.ok(a < 5700, `${a} triangles`); assert.ok(b < a * .65, `${b} on a phone, ${a} on a computer`); });

test("from by the picnic tables you look over open sand to the sea, all the way round from the end of the scrub to the club's own dune", () => {
  for (const L of [LANDS.High, LANDS.Medium]) { const eye = L(...ROD) + 1.6; for (let a = 92; a <= 188; a += 4) { const t = a * Math.PI / 180, d = [Math.sin(t), -Math.cos(t)]; for (let r = 4; r < 135; r += 3) { const p = [ROD[0] + d[0] * r, ROD[1] + d[1] * r]; assert.ok(L(...p) < eye - .25, `the land's ${(L(...p) - eye).toFixed(1)} m over your eye ${r} m off at ${a} degrees`); } } }
  // (no tree of the model's is left on it either: what clears them covers the sand from the scrub's edge out to the dune's flat top)
  const R = S.clearings.map(c => c.latLon.map(([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5])); for (let x = -2404; x < -2114; x += 5) for (let z = S.edge(x) + 2; z < (x < -2387 ? 1064 : 1074); z += 4) assert.ok(R.some(r => inside(r, x, z)), say([x, z]));
  for (const r of R) { const s = new Set(r.map((p, i) => { const a = r[(i + 1) % r.length], b = r[(i + 2) % r.length], k = (a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0]); return Math.abs(k) < 1e-3 ? 0 : Math.sign(k); }).filter(Boolean)); assert.equal(s.size, 1, `a clearing with a dent in it takes out nothing: ${say(r[0])}`); } });

test("the old bank's still there, further back, with the scrub along the top of it, and the tool has the same line", () => {
  const py = read("tools/inverloch/surf_club_shore.py").match(/\nEDGE = np\.array\(\[(.*?)\], float\)/)[1].match(/-?[\d.]+/g).map(Number); S.EDGE.forEach(([x, z], i) => assert.deepEqual([py[i * 2], py[i * 2 + 1]], [x, z]));
  for (const x of [-2360, -2320, -2300, -2240, -2200, -2150]) assert.ok(land(x, S.edge(x) - 6) > land(x, S.edge(x) + 18) + 1.5, `${land(x, S.edge(x) - 6).toFixed(1)} over ${land(x, S.edge(x) + 18).toFixed(1)} at ${x}`);
  for (const { room, small } of BOTH) for (const L of [S.BUSH, S.CORNER]) for (const p of along(L, 1).slice(2, -2)) assert.ok(room(p[0], p[1] - .6) < .2, `you walk through it at ${say(p)}${small ? " on a phone" : ""}`); });

test("you can still walk down past the trailer to the beach, and out along the sand", () => {
  const way = [[-2456, 1044], [-2470, 1046], [-2486, 1050], [-2498, 1055.4], [-2501, 1062], [-2500, 1078]]; for (const { room } of BOTH) { for (const p of along(way, .4)) assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m at ${say(p)}`); for (const p of along([[-2440, 1096], [-2380, 1096], [-2320, 1096]], 1)) assert.ok(room(...p) > 1, say(p)); assert.ok(room(...S.MARKER) < .02); }
  // (the marker's off the way, the bush keeps off the road and the path down from Surf Parade)
  assert.ok(toLine(way, ...S.MARKER) > 2.4, `${toLine(way, ...S.MARKER).toFixed(1)}`); for (const [x, z] of S.BUSH) assert.ok(z > 1022 && Math.abs(x + 2270) > 12, say([x, z])); });

test("the young grass comes right in to the fence, and is all on the sand", () => {
  const P = plants().filter(([x]) => x > -2404); assert.ok(P.some(([, z]) => z < 1047), "none by the fence"); for (const [x, z] of P) assert.ok(z > S.edge(x) + 4, say([x, z])); });
