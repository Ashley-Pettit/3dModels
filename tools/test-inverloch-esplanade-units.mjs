// The townhouses across The Esplanade from The Glade (town3d/inverloch-esplanade-units.mjs), on the town's own land. Run with node --test tools/test-inverloch-esplanade-units.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-esplanade-units.mjs?v=1";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), say = p => p.map(v => v.toFixed(1)).join(", "), BOTH = [false, true].map(small => ({ small, ...place(["espUnits"], { small }) }));
const F = S.FRONT, B = S.BACK, row = f => { const a = f.units[0][0], b = f.units.at(-1)[1]; return [f.P(a, 0), f.P(b, 0), f.P(b, S.DEEP), f.P(a, S.DEEP)]; };

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["espUnits"], { land: LANDS.Medium })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 5100, `${a} triangles`); assert.ok(b < a * .92, `${b} on a phone, ${a} on a computer`); });

test("they stand where the aerial has them, clear of the road and of the restaurant next door", () => {
  // (the corners of the end walls along the street, and the ends of the row behind)
  for (const [f, u, n, x, z] of [[F, 0, 0, 36.7, -269.4], [F, 16.25, 0, 50.6, -261], [F, 27.5, S.DEEP, 54.8, -246.9], [F, 41.8, 0, 72.1, -247.1], [F, 41.8, S.DEEP, 66.9, -239.2], [B, 0, 0, 38.3, -290.1], [B, 40.2, 0, 78.1, -285]]) { const p = f.P(u, n); assert.ok(Math.hypot(p[0] - x, p[1] - z) < 1, `${say(p)}, and it's at ${x}, ${z}`); const q = f.of(...p); assert.ok(Math.hypot(q[0] - u, q[1] - n) < 1e-6); }
  const inlet = town.buildings[228].p.reduce((a, v, i) => (i % 2 ? a.at(-1).push(v / 10) : a.push([v / 10]), a), []); for (const r of [row(F), row(B), S.UNIT, [F.P(.6, S.FENCE(.6)), F.P(20, S.FENCE(20))]]) for (const p of along([...r, r[0]], .5)) assert.ok(!inside(inlet, ...p), `in the restaurant at ${say(p)}`);
  for (const { wide, pts } of town.roads.filter(r => r[0] <= 3).map(r => ({ wide: r[3] / 10, pts: r[5].reduce((a, v, i) => (i % 2 ? a.at(-1).push(v / 10) : a.push([v / 10]), a), []) }))) for (const p of along([F.P(.6, S.FENCE(.6) + 2.2), F.P(43.4, S.FENCE(43.4) + 2.2)], .5)) assert.ok(toLine(pts, ...p) > wide / 2 + .3, `the footpath is on the road at ${say(p)}`); });

test("you can walk along the footpath and up to the court, and not through a fence, a house or into the pool", () => {
  for (const { room, small } of BOTH) { const on = small ? " on a phone" : ""; for (const p of along(S.PATH.map(([u, a, b]) => F.P(u, (a + b) / 2)), .2)) assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m at ${say(p)}${on}`); for (const p of along([[75.5, -238], [76.2, -249], [71, -257], [69, -262], [69, -272]], .2)) assert.ok(room(...p) > .4, `the drive: ${room(...p).toFixed(2)} m at ${say(p)}${on}`);
    for (const p of along([[30.05, -258.3], F.P(.6, S.FENCE(.6)), F.P(43.4, S.FENCE(43.4)), F.P(43.4, 1.4)], .15)) assert.ok(room(...p) < .1, `a gap in the fence at ${say(p)}${on}`); for (const f of [F, B]) for (const [a, b] of f.units) assert.ok(room(...f.P((a + b) / 2, 4)) < .01); assert.ok(room(56, -271) < .01); } });

test("the navy box it stands in for is gone, and only that", () => {
  const mids = town.buildings.map(b => [0, 1].map(k => b.p.filter((_, i) => i % 2 === k).reduce((s, v) => s + v / 10, 0) / (b.p.length / 2))); assert.deepEqual(mids.map((m, i) => S.gone(...m) ? i : -1).filter(i => i >= 0), [230]);
  assert.ok(S.noPeople(...F.P(12, 11)) && S.noPeople(56, -271) && !S.noPeople(...F.P(20, 15.6)) && !S.noPeople(...F.P(3, 15)), "people keep to the footpath"); });
