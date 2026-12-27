// The townhouses on the corner of Reilly Street and Bayview Avenue, with the footpaths round them (town3d/inverloch-townhouses.mjs), on the town's own land: node --test tools/test-inverloch-townhouses.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as S from "../town3d/inverloch-townhouses.mjs?v=1";
import { HOUSE, STORE } from "../town3d/inverloch-bp.mjs?v=12";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-townhouses.mjs"), { P, PATH, GATES, DRIVE, KERB, FENCE } = S, say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush"] }, BOTH = [false, true].map(small => ({ small, ...place(["townhouses"], { small, ...LEND }) })), least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const back = c => c.latLon.map(([a, b]) => [(b - 145.73) * 87072, -(a + 38.637) * 111008.5]), MID = [(PATH.o0 + PATH.o1) / 2, (PATH.u0 + PATH.u1) / 2];

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["townhouses"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 14500, `${a} triangles`); assert.ok(b < a * .8, `${b} on a phone, ${a} on a computer`); });

test("you can walk along both footpaths, up the driveway and down the lane, and the fences keep you out of the gardens", () => {
  const WAYS = { "Bayview Avenue": [P(-6, MID[0]), P(MID[1], MID[0])], "Reilly Street": [P(MID[1], MID[0]), P(MID[1], -20.6)], "the crossing": [P(MID[1], -4), P(51.6, -3.6)], "the driveway": [P(51.6, -17.8), P(44, -17.8), P(40, -17.4), P(-1, -17.4)], "the lane": [P(-4, 4.5), P(-4, -24)] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { const [r, at] = least(room, l); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(at)}${small ? " on a phone" : ""}`); }
    const stops = (n, l) => { for (const p of along(l, .15)) assert.ok(room(...p) < .15, `${n}: a gap at ${say(p)}${small ? " on a phone" : ""}`); };
    stops("the fence, gates and all", FENCE.map(q => P(...q))); stops("the panel by the driveway", [P(46.35, DRIVE[1]), P(46.35, S.BACK)]); stops("the paling by the lane", [P(S.EAST, 3.9), P(S.EAST, S.BACK)]); stops("the back fence", [P(S.EAST, S.BACK), P(46, S.BACK)]); stops("the garages", [P(39.6, -14), P(2, -14)]); stops("the front of the row", [P(0, -.44), P(39.7, -.44)]); } });

test("the paving's where the streets are, and the driveway's no steeper than you'd drive up", () => {
  for (const [name, land] of Object.entries(LANDS)) { const { floor } = place(["townhouses"], { land, ...LEND }); for (const p of [...along([P(-1, MID[0]), P(MID[1], MID[0])], 1), ...along([P(MID[1], MID[0]), P(MID[1], -20.6)], 1)]) { const h = floor(...p) - land(...p); assert.ok(h > .26 && h < .42, `${name}: ${h.toFixed(2)} m over the land at ${say(p)}`); }
    let last = null; for (const p of along([P(PATH.u1 - .1, -17.8), P(-2, -17.8)], .5)) { const h = floor(...p); if (last != null) assert.ok(Math.abs(h - last) < .5 / 5.5, `${name}: up ${(h - last).toFixed(2)} m in half a metre at ${say(p)}`); last = h; }
    // (nowhere does the land come up through it)
    for (let u = -2; u < 47; u += 1) for (const o of [-14.6, -17.5, -20.2]) { const p = P(u, o); if (u > 39.7 && (o > DRIVE[0] - .3 || o < DRIVE[1] + .1)) continue; assert.ok(floor(...p) - land(...p) > .05, `${name}: the land's through the driveway at ${say(p)}`); } } });

test("the house that was made up is gone, with the strip along Reilly Street, and the streets are whole", () => {
  const rings = S.clearings.map(back), strip = S.clearings.filter(c => c.roads).map(back), u = p => S.from(...p); assert.ok(rings.some(r => inside(r, -108.75, -605.75)), "the made-up house"); for (const p of [[-109.7, -585.7], [-98.4, -581.5], HOUSE[0], HOUSE[2], STORE[2]]) assert.ok(!rings.some(r => inside(r, ...p)), `${say(p)}: that's next door's`);
  assert.equal(strip.length, 1); for (const p of strip[0]) { const [a, o] = u(p); assert.ok(a < KERB.u - .01 && o < KERB.o - .01, `the ring's out on the road at ${say(p)}`); } for (const r of rings) for (const p of r) assert.ok(u(p)[1] < KERB.o - .01);
  for (const p of [P(20, -7), P(20, 1.5), P(43, 0), P(20, -17)]) assert.ok(S.noPeople(...p), say(p)); for (const p of [P(20, MID[0]), P(MID[1], -8), P(-4, 0)]) assert.ok(!S.noPeople(...p), say(p));
  assert.match(app, /globalThis\.anTownhouses = rodAsset\?\.PLACES\?\.townhouses/); assert.match(app, /if \(globalThis\.anTownhouses\) \{\s+const \{ P, KERB:/); });

test("people walk on the footpaths, clear of the fences and trees, and not up the grass", () => {
  const walks = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), hits = walks.filter(l => l.some(p => { const [u, o] = S.from(...p); return u > -8 && u < 53 && o > -20 && o < 8; })); assert.equal(hits.length, 1);
  for (const { room } of BOTH) for (const p of along(hits[0], .2)) { const [u, o] = S.from(...p); if (u < -6 || o < -20.7) continue; assert.ok(o > PATH.o0 + .3 || u > PATH.u0 + .3, `off the footpath at ${say(p)}`); assert.ok(u < PATH.u1 - .1 && o < PATH.o1 - .1, `on the grass at ${say(p)}`); assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m at ${say(p)}`); } });

test("the guesses are owned up to, nobody's name or number is on it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses\./); const words = [...SRC.slice(SRC.indexOf("export const art"), SRC.indexOf("export function build")).matchAll(/text\("([^"]*)"/g)].map(q => q[1]); assert.deepEqual([...new Set(words)], ["FOR", "SALE"]); assert.ok(!/@|\b\d{4} \d{4}\b/.test(SRC));
  const NEW = app.slice(app.indexOf("const INV_NEW = [")), at = n => { const q = NEW.match(new RegExp(`\\["${n}[^"]*", "[^"]*", (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\]`)); assert.ok(q, n); return q.slice(1).map(Number); };
  for (const [n, target, far] of [["The townhouses on Reilly Street", P(39, -4), 16], ["The townhouses' driveway", P(20, -15.5), 34], ["Footpaths and grass round the townhouses", P(20, 4), 24]]) { const [x, z, yaw, pitch] = at(n), d = [target[0] - x, target[1] - z], l = Math.hypot(...d), off = Math.acos(Math.min(1, (d[0] * -Math.sin(yaw) + d[1] * -Math.cos(yaw)) / l)); assert.ok(l < far && off < .3, `${n}: ${l.toFixed(1)} m off, ${(off * 57.3).toFixed(0)} degrees round`); assert.ok(Math.abs(pitch) < .2); for (const { room } of BOTH) assert.ok(room(x, z) > .5, `${n}: ${room(x, z).toFixed(2)}`); }
  assert.ok(GATES.north.length === 4 && toLine([P(...FENCE[0]), P(...FENCE[1])], ...P(GATES.north[0][0], 3.2)) < .01); });
