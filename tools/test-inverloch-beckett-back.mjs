// Behind A'Beckett Street's shops, from Rod's photos (town3d/inverloch-beckett-back.mjs): the back of the bakery, the yard behind the Thirsty Camel, the pub's garden, the gravel where the shops park: node --test tools/test-inverloch-beckett-back.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, LANDS } from "./inverloch/places-stub.mjs";
import * as Y from "../town3d/inverloch-beckett-back.mjs?v=1";
import { at as shop, uo, DRIVE_END } from "../town3d/inverloch-bottle-shop.mjs?v=8";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-beckett-back.mjs"), say = p => p.map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush", "anglingShore", "arcade"] }, HERE = ["shop", "ramsey", "espy", "beckettBack"], BOTH = [false, true].map(small => ({ small, ...place(HERE, { small, ...LEND }) })), ALONE = [false, true].map(small => place(["beckettBack"], { small })), on = small => small ? " on a phone" : "";
const { BAK, OUT, GABLE, JOIN, END, TOP, ROW, COOL, WING, SLATS, SHED, YARD, GRAVEL, GARDEN, FORKLIFT, GUM } = Y, gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// every corner of what it draws, but the ground
const dots = ({ parts }) => { const out = []; for (const p of parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) out.push([p.positions[i], p.positions[i + 1], p.positions[i + 2]]); return out; };
// from the street, up the drive, across the yard and down to the end of the gravel
const WAY = [shop(-2, 6), shop(-2, -12), shop(-1.9, -19.7), [-125.8, -308.6], [-131, -306.2], [-138.6, -304.6], [-141.8, -298], [-140.8, -291], [-142.1, -286.5], [-142.6, -277]];

test("it builds whole and light with its neighbours, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(HERE, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = ALONE.map(q => q.made.triangles); assert.ok(a < 7100, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone`); });

test("the backs are as big as the photo has them, both 5.4 m high: 10.6 m of iron, and 13.5 m of block to meet the arcade (12.9 in life)", () => {
  assert.ok(Math.abs(JOIN - GABLE - 13.45) < .1 && Math.abs(END - JOIN - 10.6) < .01, `${JOIN - GABLE} and ${END - JOIN}`);
  for (const Q of ALONE) { const base = Q.land(...BAK.at(JOIN, 1)), P = dots(Q).map(([x, y, z]) => [...BAK.from(x, z), y - base]); for (const [a, b] of [[GABLE, JOIN], [JOIN, END]]) { const top = Math.max(...P.filter(([u, o, h]) => h < 6 && u > a - .02 && u < b + .02 && Math.abs(o - OUT) < .03).map(p => p[2])); assert.ok(Math.abs(top - TOP) < .08, `${top.toFixed(2)} m`); } } });

test("you can walk from the street right through to the gravel, and there's room to drive it", () => {
  for (const { small, room } of BOTH) { for (const p of along(WAY, .2)) assert.ok(room(...p) > 1.25, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`);
    for (const p of along([BAK.at(GABLE - 2, OUT + 3.4), BAK.at(END - 3, OUT + 3.4)], .2)) assert.ok(room(...p) > .6, `past the skips: ${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`); } });

test("what's solid stops you: the walls, the container, the skips, the cool room, the kegs, the fence, the forklift, the shed and the gum", () => {
  const S = [BAK.at(8, .1), BAK.at(JOIN + 5, -2), BAK.at(7.5, OUT + 1.2), BAK.at(11, OUT + 1.4), BAK.at(13.5, OUT + 1.4), ROW.at((COOL[0] + COOL[1]) / 2, 2), ROW.at(16.3, .8), ROW.at(14.7, .6), [(SLATS[0][0] + SLATS[1][0]) / 2, (SLATS[0][1] + SLATS[1][1]) / 2], FORKLIFT.slice(0, 2), [(SHED[0][0] + SHED[2][0]) / 2, (SHED[0][1] + SHED[2][1]) / 2], GUM];
  for (const { small, room } of BOTH) for (const p of S) assert.equal(room(...p), 0, `you can walk through ${say(p)}${on(small)}`); });

test("what's parked is on the gravel, clear of the walls, of each other and of the way through", () => {
  assert.equal(Y.cars.length, 5); for (const [i, c] of Y.cars.entries()) { const f = [Math.sin(c.heading), Math.cos(c.heading)], n = [f[1], -f[0]], box = [-2.35, 0, 2.35].flatMap(a => [-.95, 0, .95].map(b => [c.x + f[0] * a + n[0] * b, c.z + f[1] * a + n[1] * b]));
    for (const p of box) { assert.ok(inside(GRAVEL, ...p), `car ${i}: ${say(p)} is off the gravel`); for (const { room } of BOTH) assert.ok(room(...p) > .3, `car ${i}: ${room(...p).toFixed(2)} m at ${say(p)}`); for (const q of along(WAY, .5)) assert.ok(gap(p, q) > 1.3, `car ${i} is in the way at ${say(q)}`); }
    for (const [j, d] of Y.cars.entries()) if (j > i) assert.ok(gap([c.x, c.z], [d.x, d.z]) > 2.6, `cars ${i} and ${j}`); } });

test("the yard's concrete goes in under the end of the drive, so no grass shows in between", () => {
  for (const { small, parts } of BOTH) { const T = parts.filter(p => p.onGround), hit = (x, z) => T.some(p => { for (let i = 0; i < p.positions.length; i += 9) { const V = [0, 3, 6].map(k => [p.positions[i + k], p.positions[i + k + 2]]); if (inside(V, x, z)) return true; } return false; }); let n = 0;
    for (const p of along([DRIVE_END[1], DRIVE_END[2], shop(.3, -19)], .25)) { const [u, o] = uo(...p), q = shop(u < -4.7 ? u + .3 : u - (o > -22 ? .1 : 0), Math.max(o, -22.12)); n++; assert.ok(hit(...q), `grass at ${say(q)}${on(small)}`); } assert.ok(n > 20); } });

test("the pub's back walls are painted clear of the model's own, right round the corner, with the awning and its name on the paint", () => {
  const w = +SRC.match(/const CREAM = 0xe2ddcb, w = ([.\d]+);/)[1]; assert.ok(w > .08, "the model's windows stand 5 cm out from its walls"); for (const Q of ALONE) { const P = dots(Q), y = Q.land(...WING.at(5.5, .5)); for (const q of [WING, Y.NOOK, Y.LONG]) for (const h of [y - 2.4, y + 3.8]) assert.ok(P.some(p => gap([p[0], p[2]], q.at(q === Y.NOOK ? 0 : q.L, 0)) < .2 && Math.abs(p[1] - h) < .01)); } });

test("nobody made up stands in it, and the town's walkers don't come through", () => {
  for (const p of [[-132, -306], [-144, -285], [-122, -305], BAK.at(12, 1), BAK.at(JOIN + 5, -3)]) assert.ok(Y.noPeople(...p), say(p)); assert.ok(!Y.noPeople(...BAK.at(12, 6)));
  for (const l of JSON.parse(text("town3d/inverloch-walks.json")).lines) { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); for (const q of along(p, .5)) assert.ok(![YARD, GRAVEL, GARDEN].some(R => inside(R, ...q)), `someone walks at ${say(q)}`); } });

// (the arcade, its own back wall and the board are in the town centre's metres in app.html, and the fence is here)
test("the gallery's board hangs on the front of the paling fence, and the old plain wall behind it is gone", () => {
  assert.ok(!/B\(RW, 6\.5, 0, 4\.4/.test(app)); const [, gu, over] = app.match(/const GU = ([\d.]+), GW = LEN \+ ([\d.]+);/), w = 33.3 + +over, X = 28.4 + .9896 * gu - .144 * w, Z = 49.985 + .144 * gu + .9896 * w;
  const lat = -38.63351 - Z / 110540, lon = 145.72774 + X / (111320 * Math.cos(38.63351 * Math.PI / 180)), p = [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5], [u, o] = BAK.from(...p); assert.ok(u > GABLE + .75 && u < 5.4, `${u.toFixed(2)} m along`); const out = o - (OUT + 2.05); assert.ok(out > .1 && out < .18, `${out.toFixed(2)} m in front of the fence`); });

test("the guesses are owned up to, there's nobody's name or brand in it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:|kennedy|veolia|toyota|bass coast/i.test(SRC));
  const NEW = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...NEW.slice(0, NEW.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)], AT = { "The back of the bakery": BAK.at(12, OUT), "Behind the Thirsty Camel": shop(-2, -18), "The butcher's window": shop(15.8, 0) };
  for (const [n, [x, z]] of Object.entries(AT)) { const q = mine.find(e => e[1] === n); assert.ok(q, n); const off = Math.atan2(+q[2] - x, +q[3] - z) - +q[4]; assert.ok(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < .2, `${n}: it looks ${off.toFixed(2)} off it`); for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .5, `${n}: you'd start in something`); } });
