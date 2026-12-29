// The barbecue shed in Rainbow Park, its garden, the paths round it and the coloured fence (town3d/inverloch-bbq-shed.mjs), on the town's own land: node --test tools/test-inverloch-bbq-shed.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-bbq-shed.mjs?v=6";
import { BARK, SEATS } from "../town3d/inverloch-rainbow-park.mjs?v=10";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-bbq-shed.mjs"), A = S.at, say = p => p.map(v => v.toFixed(1)).join(", ");
// (built with the rest of the park, which it stands in)
const LEND = { lend: ["ripple", "gladeBush"] }, PARK = ["rainbow", "bbqShed"], BOTH = [false, true].map(small => ({ small, ...place(PARK, { small, ...LEND }) }));
const WALKS = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; });
const least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);

test("it builds whole and light, and no two surfaces in the park are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(PARK, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  const [a, b] = [false, true].map(small => place(["bbqShed"], { small, lend: [...LEND.lend, "rainbow"] }).made.triangles); assert.ok(a < 8800, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone, ${a} on a computer`); });

test("you can walk in at the gate, round the barbecue and out under the pergola, and round the outside of it", () => {
  const WAYS = { "in at the gate": [[-124.5, -222], A(-3.4, -5.4), A(-2.8, -3.4), A(-2.8, -.8), A(-1.6, .2)], "round the barbecue": [A(-1.6, .2), A(-1.4, 1.45), A(1.1, 1.45), A(1.2, -1.34), A(-.95, -1.34), A(-1.6, -.6)], "out of the middle": [A(-.2, 1.45), A(0, 3.6), A(.2, 8.6), A(.2, 14)], "to both tables under the pergola": [A(-1.75, 3.9), A(1.35, 3.9)],
    "round the end from the car park": [[-101.6, -222], [-104.4, -221.2], [-105.8, -218.3], [-105.1, -216.9], [-103.9, -215.2], [-104.2, -213], [-105.8, -211.3], A(3.5, 8.85), A(.2, 8.6)], "the short cut": [[-114.2, -231.5], [-111.6, -230.3], [-109.3, -227], [-107.2, -223.4], [-105.4, -220.3]] };
  for (const { small, room, floor } of BOTH) for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .36, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); let y = null; for (const p of along(l, .1)) { const h = floor(...p); if (y != null) assert.ok(Math.abs(h - y) < .12, `${n}: a step of ${(h - y).toFixed(2)} m at ${say(p)}`); y = h; } } });

test("the walls, the rails, the barbecue and the fence stop you, and there's one way in off the street", () => {
  const [HU, HV] = S.HALF; for (const { small, room } of BOTH) { const on = small ? " on a phone" : "", stops = (n, l, near = .3) => { for (const p of along(l, .15)) assert.ok(room(...p) < near, `${n}: a gap at ${say(p)}${on}`); };
    stops("the street wall", [A(-HU, -HV + .1), A(S.DOOR[0] - .05, -HV + .1)], .12); stops("the street wall", [A(S.DOOR[1] + .05, -HV + .1), A(HU, -HV + .1)], .12); stops("an end wall", [A(-HU + .1, -HV), A(-HU + .1, HV)], .12); stops("an end wall", [A(HU - .1, -HV), A(HU - .1, HV)], .12);
    stops("the rail", [A(-HU, S.OUT), A(-1.2, S.OUT)]); stops("the rail", [A(1.65, S.OUT), A(HU, S.OUT)]); stops("the rail's end", [A(HU, HV + .1), A(HU, S.OUT)]); stops("the fence", [S.FENCE.wall, ...S.FENCE.run], .2);
    for (const p of [A(0, 0), A(...S.TABLES[0]), A(...S.TABLES[1]), A(...S.TABLES[2]), A(...S.BINS.row), ...S.BINS.wheelies.map(q => A(...q)), ...S.BOLLARDS.map(q => A(...q)), ...S.GUMS]) assert.ok(room(...p) < .06, `${say(p)}: ${room(...p).toFixed(2)}${on}`); } });

// (they went out without: a comment had swallowed the line that draws them)
test("every table has its top, and a bench down each side", () => {
  for (const { parts, land, small } of BOTH) for (const [u, v] of S.TABLES) for (const [n, a, h] of [["the top", 0, .74], ["a bench", -.82, .45], ["a bench", .82, .45]]) { const [x, z] = A(u + a, v), g = land(x, z) + .07 + h, over = parts.some(p => { const q = p.positions; if (p.onGround) return false; for (let i = 0; i < q.length; i += 9) if (Math.abs(q[i + 1] - g) < .06 && Math.abs(q[i + 4] - g) < .06 && Math.abs(q[i + 7] - g) < .06 && inside([[q[i], q[i + 2]], [q[i + 3], q[i + 5]], [q[i + 6], q[i + 8]]], x, z)) return true; return false; }); assert.ok(over, `${n} of the table at ${u}, ${v} isn't there${small ? " on a phone" : ""}`); } });

test("the town's people keep to the footpaths laid here, clear of everything, and none of them is in the shed or the garden", () => {
  const near = WALKS.filter(l => along(l, .5).some(p => Math.hypot(p[0] + 116, p[1] + 212) < 22)); assert.ok(near.length >= 6, `${near.length} lines`);
  for (const l of near) { for (const { room } of BOTH) { const [r, at] = least(room, l); assert.ok(r > .48, `${r.toFixed(2)} m at ${say(at)}`); } for (const p of along(l, .5)) assert.ok(!S.noPeople(...p), `nobody made up goes at ${say(p)}, but there's a walk through it`); }
  for (const p of [A(0, 0), A(3, 4), A(0, 7), A(3.4, -5), [-117, -224], [-107, -230]]) assert.ok(S.noPeople(...p), say(p)); for (const p of [[-126.5, -207.9], [-119.8, -223.7], [-90, -205]]) assert.ok(!S.noPeople(...p), say(p));
  assert.match(text("tools/walkers/inverloch_walks.py"), /own_paths\.py/); });

test("the playground's behind it, clear of the gums and the shed, and the old shelter's gone", () => {
  const park = text("town3d/inverloch-rainbow-park.mjs"); assert.doesNotMatch(park, /pickets\(|RIDGE|export const (?:GUMS|FENCE|HALF)/); for (const g of S.GUMS) assert.ok(!inside(BARK, ...g) && toLine([...BARK, BARK[0]], ...g) > 1, say(g)); for (const p of [...BARK, ...SEATS]) assert.ok(S.from(p[0], p[1])[1] > 10.5 || Math.abs(S.from(p[0], p[1])[0]) > 9, `${say(p.slice(0, 2))} is in the shed's garden`);
  assert.equal((app.match(/Rainbow Park's barbecue shelter/g) || []).length, 0); });

test("nothing on it is anybody's number, name or page, the guesses are owned up to, and New to check looks at it", () => {
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]).join(" "); assert.match(says, /WYETH - McNAMARA PARK/); assert.match(says, /FREE B\.B\.Q/); assert.doesNotMatch(says, /\d{4}|www|\.com|@|\$/); assert.match(SRC, /Guesses:/);
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["Rainbow Park's barbecue shed", A(0, -1.9), 14], ["The shed's garden", A(1.8, -7.2), 12], ["The barbecue shed from the playground", A(.2, 2), 12]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], L = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / L)); assert.ok(L < far && off < .45, `${n}: ${L.toFixed(1)} m off, ${(off * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .1); for (const { room } of BOTH) assert.ok(room(x, z) > .5, `${n}: ${room(x, z).toFixed(2)}`); } });
