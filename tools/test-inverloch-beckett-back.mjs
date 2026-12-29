// The backs of the A'Beckett Street shops and the yard behind the bottle shop, from Rod's photos (town3d/inverloch-beckett-back.mjs, and the back of town3d/inverloch-bottle-shop.mjs):
// node --test tools/test-inverloch-beckett-back.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, PLACES, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-beckett-back.mjs?v=7";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-beckett-back.mjs"), say = p => p.map(v => v.toFixed(1)).join(", "), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const LEND = { lend: ["ripple", "gladeBush", "anglingShore", "arcade"] }, HERE = ["beckettSouth", "shop", "ramsey", "espy", "beckettBack", "scottArcade"], BOTH = [false, true].map(small => ({ small, ...place(HERE, { small, ...LEND }) })), ALONE = [false, true].map(small => place(["beckettBack"], { small, lend: [...LEND.lend, "shop"] })), on = small => small ? " on a phone" : "";
const { at, uo, STUDIO, ARCADE, BLOCK, SHED, DEEP, KERB, LEN, GUM, BED, SLATS, PALINGS, CONCRETE, GRAVEL, GARDEN, NOOK, LONG, cars } = B, S = PLACES.shop.at;
// every corner of what it draws but the ground, in the wall's own measure: u along it, o out from it, h over the land there, and the town's x, z and height
const dots = ({ parts, land }) => { const out = []; for (const p of parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) { const [x, y, z] = [p.positions[i], p.positions[i + 1], p.positions[i + 2]]; out.push([...uo(x, z), y - land(x, z), x, z, y]); } return out; };
// in off the street, up the drive, across the yard and out by the gum to the car park, as you'd drive it
const WAY = [S(-2, 6), S(-2, -12), S(-2.05, -17.5), [-122.7, -313.6], [-126.6, -309.6], [-128.4, -307.7], [-129.55, -306.45], [-133, -305], [-138.5, -301.8], [-143.8, -296.2], [-149.5, -293.8], [-156.5, -294.3]];

test("it builds whole and light with its neighbours, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(HERE, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = ALONE.map(q => q.made.triangles); assert.ok(a < 9200, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone`); });

test("it's the size the photos have it, by the blocks' courses: 13.5 m of block to meet the map's wall (13.1 in life), 10.6 of iron, 5.3 m high, and 3.9 m for the studio", () => {
  assert.ok(Math.abs(BLOCK[1] - BLOCK[0] - 13.5) < .01 && Math.abs(SHED[1] - SHED[0] - 10.58) < .01 && Math.abs(STUDIO[1] - STUDIO[0] - 5.84) < .01);
  for (const Q of ALONE) { const P = dots(Q), foot = u => Q.land(...at(u, .5)), top = f => Math.max(...P.filter(f).map(p => p[5])), near = (v, want, what, by = .12) => assert.ok(Math.abs(v - want) < by, `${what} is ${v.toFixed(2)} m up, not ${want}`);
    near(top(([u, o]) => u > STUDIO[0] && u < STUDIO[1] && o > .2 && o < .5) - foot(-6), 4.05, "the studio"); near(top(([u, o]) => Math.abs(u) < .3 && o > .3 && o < .6) - foot(0), 5.02, "the gable's point");
    // (its top comes down with the land, so it's about as high at both ends)
    const end = (v, w) => top(([u, o]) => Math.abs(u - v) < .015 && Math.abs(o - w) < .015) - foot(v); near(end(BLOCK[0], .34), 5.3, "the block wall at the arcade"); near(end(BLOCK[1], .34), 5.33, "the block wall at the shed"); near(end(SHED[1], .4), 5.55, "the shed's far end", .15);
    const [x, z] = at(...GUM), T = P.filter(p => gap([p[3], p[4]], [x, z]) < 12 && p[2] > 6); assert.ok(Math.max(...T.map(p => p[2])) > 11 && Math.min(...T.map(p => p[0])) < GUM[0] - 3.8 && Math.max(...T.map(p => p[0])) > GUM[0] + 7, "the gum's crown is 11 m across"); } });

test("you can walk from the street down the arcade, along the back, round the gum, through the yard and out by the drive", () => {
  const W = { "through the arcade and past the glass": [at(.35, -LEN - 1), at(.35, -LEN + 1.3), at(-.5, -LEN + 2.1), at(-.5, -LEN + 6.2), at(.2, -LEN + 12), at(.1, -LEN + 24), at(-.9, -4.6), at(-.9, -1.4), at(-.8, 1.4), at(-.8, KERB + 1.6)], "along the back": [at(-9, KERB + 1.2), at(8, KERB + 1.2), at(20, KERB + 1.2)], "round the gum into the yard": [at(20, KERB + 1.2), at(24.5, 5.4), at(29.5, 4.6), [-139.5, -301], [-134.5, -304]],
    "past the forklift and the kegs": [[-134.5, -303.5], [-130.6, -304.6], [-129.1, -306.2], [-126.7, -309.7], [-124.4, -311.6], [-122.2, -314.6]], "out through the drive": [[-122.2, -314.6], S(-1.8, -16), S(-1.8, -8), S(-2.4, 1.4)], "across to the brick's far door": [[-134.5, -304], [-136, -308], [-136.5, -314.6]] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(W)) { const [r, p] = along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(p)} (${say(uo(...p))})${on(small)}`); }
    for (const p of [at(-8.8, -1), at(-6, -3), at(-2.2, -2), at(4, -1), at(14.2, -5), at(20, -4), at(1.2, -2.9), at(1.8, .2), at(6.5, 1.8), at(10.5, 2.4), at(12.9, 2.5), at(...GUM), [-131, -312.6], B.KEGS, B.LIFT, B.STORE.at, S(-5, -16)]) assert.equal(room(...p), 0, `you can walk through ${say(p)}${on(small)}`);
    for (const l of [SLATS, PALINGS, B.GAP]) for (const p of along(l, .3)) assert.ok(room(...p) < .15, `there's a hole in the fence at ${say(p)}`); } });

// Ash, 29 December 2026, of the maroon rail at the back of the arcade: "this pink fence should be straight and against the wood"
test("the rail runs straight along the palings, level and hard up against them, with nothing of it out on the pavers", () => {
  const F = [at(...B.PALING[0]), at(...B.PALING[1])], off = p => toLine(F, p[3], p[4]); for (const Q of ALONE) { const near = dots(Q).filter(([u, o, h]) => u > .3 && u < 2 && o > .42 && o < 2.94 && h > .3 && h < 1.3); assert.ok(near.length > 50);
    for (const p of near) assert.ok(off(p) < .14, `something's ${off(p).toFixed(2)} m out from the palings at ${say(p.slice(0, 3))}`);
    for (const h of [.74, 1.12]) { const y = Q.land(...at(1.8, 1.8)) + h, R = near.filter(p => Math.abs(p[5] - y) < .03 && off(p) > .07); assert.ok(R.length > 8 && Math.min(...R.map(p => p[1])) < .5 && Math.max(...R.map(p => p[1])) > 2.88, `the rail ${h} m up`); assert.ok(Math.max(...R.map(p => p[5])) - Math.min(...R.map(p => p[5])) < .051, "it isn't level"); } } });

test("and there's room to drive it, from the street right through to the car park, with nothing parked in the way", () => {
  for (const { small, room } of BOTH) for (const p of along(WAY, .2)) assert.ok(room(...p) > 1.05, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`);
  for (const [i, c] of cars.entries()) { const f = [-Math.sin(c.heading), -Math.cos(c.heading)], n = [-f[1], f[0]]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [c.x + f[0] * a * 2.35 + n[0] * b * .95, c.z + f[1] * a * 2.35 + n[1] * b * .95]; for (const q of along(WAY, .4)) assert.ok(gap(p, q) > 1.3, `car ${i} is in the way at ${say(q)}`); } } });

test("no grass shows along the way, from the end of the drive to the car park's asphalt", () => {
  const from = along(WAY, .25), i = from.findIndex(p => p[1] > -313.6 && p[0] < -122), j = from.findIndex(p => p[0] < -149.4); assert.ok(i > 0 && j > i + 60, `${i} to ${j}`); for (const { small, parts } of BOTH) { const T = []; for (const p of parts) if (p.onGround) for (let k = 0; k < p.positions.length; k += 9) T.push([0, 3, 6].map(q => [p.positions[k + q], p.positions[k + q + 2]]));
    for (const c of from.slice(i, j)) for (const d of [-.9, 0, .9]) { const p = [c[0], c[1] + d]; assert.ok(T.some(V => inside(V, ...p)), `grass at ${say(p)}${on(small)}`); } } });

test("you stand on the bricks from the arcade out to the kerb, and so do the bins, not in them", () => { for (const { floor, land, parts, small } of BOTH) { for (const o of [-30, -18, -4, -.4, .6, 1.8, 3.1]) assert.ok(Math.abs(floor(...at(0, o)) - land(...at(0, o)) - .16) < .02, `${o}`); for (const u of [-9, -3]) assert.ok(Math.abs(floor(...at(u, 1.6)) - land(...at(u, 1.6)) - .16) < .02, `${u}`);
  for (const [u] of B.BINS) { const p = at(u, 2.74), y = Math.min(...dots({ parts, land }).filter(q => Math.abs(q[0] - u) < .3 && Math.abs(q[1] - 2.9) < .3 && q[2] < .5).map(q => q[2])); assert.ok(Math.abs(y - .16) < .03, `a bin's ${y.toFixed(2)} m over the land${on(small)}`); }
  const e = [-151.1, -293.7]; assert.ok(floor(...e) - land(...e) > .1 && floor(-149.7, -293.5) - land(-149.7, -293.5) < .06, "the slope up to the car park"); } });

test("the town's own walls here go when this has come, and the ones along the arcade and the street stay", () => {
  assert.match(app, /globalThis\.anBacks = rodAsset\?\.PLACES\?\.beckettBack \|\| null/); assert.match(app, /\|\| !!globalThis\.anBacks\?\.drops\(\.\.\.m\.fromLatLon\(\.\.\.townLL\(x, z\)\), flat\)/);
  // (the agency's plain back wall, which stood in front of the studio's window, and the bakery's back, its side by the yard, and its roof)
  for (const p of [[-4.7, .1], [-2.4, -.4], [-6.6, 1.3], [6.3, .3], [10.8, .5], [6.3, -10.8], [10.6, -15.3], [10.2, -26.7], [15, -8.4], [15.1, -3.9]]) assert.ok(B.drops(...at(...p), false), say(p));
  // (the bakery's side walls and the shops' fronts stay)
  for (const p of [[1.8, -11], [1.8, -22.2], [14.2, -26.8], [14.5, -19.9], [6, -33.4], [-6, -33.4]]) assert.ok(!B.drops(...at(...p), false), say(p)); assert.ok(!B.drops(...at(-4.7, .1), true));
  for (let o = -31.4; o < -3; o += .5) assert.ok(PLACES.beckettSouth.drops(...at(-1.82, o), false), `the agency's old wall at ${o}`);
  const D = JSON.parse(app.match(/const INV_TOWN = (\{.*\});?\n/)[1].replace(/;$/, "")), r = D.b[5][2], P = r.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), []).map(([x, z]) => uo(1.0013 * x - 196.78, 1.00424 * z - 387.42)); assert.ok(Math.abs(P[2][0] - BLOCK[0]) < .1 && Math.abs(P[3][0] - BLOCK[1]) < .1 && P[3][1] < .8, "the bakery's outline isn't where this has it"); });

test("nobody made up stands in it, the town's walkers don't come through, and the lane and the arcade are free", () => {
  for (const p of [at(-8, 2.7), at(-6, -2), at(6.5, 1.5), at(12, 2.4), at(20, -3), at(...GUM), at(28.3, .8), [-130.5, -312.5], [-124, -305], [-135.5, -303], [-139, -286], B.STORE.at]) assert.ok(B.noPeople(...p), say(p)); for (const p of [at(0, -20), at(0, 1.6), at(9, 5)]) assert.ok(!B.noPeople(...p), say(p));
  for (const l of JSON.parse(text("town3d/inverloch-walks.json")).lines) { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); for (const q of along(p, .5)) assert.ok(![CONCRETE, GRAVEL, GARDEN].some(R => inside(R, ...q)), `someone walks at ${say(q)}`); } });

test("the cars are parked on the yard, not in a wall or one another, and the car park opens onto it, with its kerb back along the gum's bed", () => {
  const box = c => { const f = [-Math.sin(c.heading), -Math.cos(c.heading)], n = [-f[1], f[0]]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c.x + f[0] * a * 2.35 + n[0] * b * .95, c.z + f[1] * a * 2.35 + n[1] * b * .95]); };
  for (const c of cars) for (const p of [...along([...box(c), box(c)[0]], .4), [c.x, c.z]]) { assert.ok([CONCRETE, GRAVEL].some(R => inside(R, ...p) || toLine([...R, R[0]], ...p) < .5), `a car's off the ground laid for it at ${say(p)}`); for (const { room } of BOTH) assert.ok(room(...p) > .05, `a car's in something at ${say(p)}`); for (const d of cars) if (d !== c) assert.ok(!inside(box(d), ...p)); }
  const R = LOTS.find(l => l.name === "A'Beckett shops").ring, i = R.findIndex(p => p[0] === -150.4), [a, b] = [R[i], R[i + 1]]; assert.equal(a[3], 1, "there's a kerb across the way into the yard"); assert.ok(gap(a, b) > 7);
  const j = R.findIndex(p => p[0] === -168.9), k = uo(R[i - 1][0], R[i - 1][1]); assert.ok(j >= 0 && R[j][3] === 1 && R[j + 1][3] === 1, "there's a kerb across the roller doors"); assert.ok(!R[i - 1][3] && Math.abs(k[0] - BED[0]) < .1 && Math.abs(k[1] - KERB) < .1, `the kerb by the gum starts at ${say(k)}`); });

test("the bottle shop's canopy goes right to the back, with a second row of panels on it, and the brick's as high as in the photo", () => {
  for (const small of [false, true]) { const { parts, land } = place(["shop"], { small, ...LEND }), g = land(...S(0, .5)) + .3, P = []; for (const p of parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) P.push([...PLACES.shop.uo(p.positions[i], p.positions[i + 2]), p.positions[i + 1] - g]);
    const over = P.filter(([u, o, h]) => u < .1 && u > -7 && h > 3.6); assert.ok(Math.min(...over.map(p => p[1])) < -18, "the canopy stops short"); const tall = over.filter(([, o]) => o < -14 && o > -16); assert.ok(Math.abs(Math.max(...tall.map(p => p[2])) - 5.36) < .06); assert.ok(Math.abs(Math.max(...P.filter(([u, o]) => u > 4.2 && u < 4.25 && o < -17.9 && o > -18.3).map(p => p[2])) - 3.39) < .05); } });

test("the pub's walls round the garden are painted clear of the model's own and its windows, all the way to the far corner", () => {
  for (const Q of ALONE) { const P = dots(Q), y = Q.land(-119.93, -309.08); for (const [q, o] of [[NOOK, .1], [LONG, .13]]) for (const h of [y - 2.4, y + 3.8]) for (const u of [q === NOOK ? -.24 : 0, q.L]) assert.ok(P.some(p => gap([p[3], p[4]], q.at(u, o)) < .03 && Math.abs(p[5] - h) < .01), `${say(q.at(u, o))} at ${h.toFixed(1)}`); } });

test("the guesses are owned up to, there's no phone number or brand in it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:|5674|toyota|carlton|peroni|veolia|bass coast/i.test(SRC)); for (const a of Object.values(B.art)) assert.ok(!/\d{4}/.test(String(a[3]).match(/text\("[^"]*"/g)?.join(" ") || ""));
  const NEW = app.slice(app.indexOf("  const INV_NEW = [")), all = [...NEW.slice(0, NEW.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)], AT = { "The back of the arcade, and the hair studio": at(-3, .3), "The back of the bakery": at(18, .3), "Behind the Thirsty Camel": S(-2, -18), "The butcher's window": S(15.8, 0) };
  for (const [n, [x, z]] of Object.entries(AT)) { const q = all.find(e => e[1] === n); assert.ok(q, n); const off = Math.atan2(+q[2] - x, +q[3] - z) - +q[4]; assert.ok(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < .25, `${n}: it looks ${off.toFixed(2)} off it`); for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .5, `${n}: you'd start in something`); } });
