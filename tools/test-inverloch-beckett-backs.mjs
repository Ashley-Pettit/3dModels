// The backs of the A'Beckett Street shops and the yard behind the bottle shop, from Rod's photos (town3d/inverloch-beckett-backs.mjs, and the back of town3d/inverloch-bottle-shop.mjs):
// node --test tools/test-inverloch-beckett-backs.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, PLACES, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-beckett-backs.mjs?v=1";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-beckett-backs.mjs"), say = p => p.map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush", "anglingShore", "arcade"] }, HERE = ["beckettSouth", "shop", "espy", "beckettBacks"], BOTH = [false, true].map(small => ({ small, ...place(HERE, { small, ...LEND }) })), ALONE = [false, true].map(small => place(["beckettBacks"], { small, lend: [...LEND.lend, "shop"] })), on = small => small ? " on a phone" : "";
const { at, uo, STUDIO, ARCADE, BLOCK, SHED, DEEP, KERB, LEN, GUM, GARDEN, REST, CONCRETE, GRAVEL, cars } = B, S = PLACES.shop.at;
// every corner of what it draws, in the wall's own measure: u along it, o out from it, h over the land there
const dots = ({ parts, land }) => { const out = []; for (const p of parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) { const x = p.positions[i], z = p.positions[i + 2]; out.push([...uo(x, z), p.positions[i + 1] - land(x, z), x, z]); } return out; };

test("it builds whole and light with its neighbours, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(HERE, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = ALONE.map(q => q.made.triangles); assert.ok(a < 7000, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone`); });

test("it's as high as the photos have it: 4.8 m for the studio, 6.3 for the block wall and the shed, and the gable's point at 5.6", () => {
  for (const Q of ALONE) { const P = dots(Q), top = f => Math.max(...P.filter(f).map(p => p[2])), near = (v, want, what) => assert.ok(Math.abs(v - want) < .16, `${what} is ${v.toFixed(2)} m up`);
    near(top(([u, o]) => u > STUDIO[0] && u < STUDIO[1] && o > .2 && o < .5), 4.9, "the studio"); near(top(([u, o]) => u > BLOCK[0] + .5 && u < 7 && o > .3 && o < .45), 6.45, "the block wall"); near(top(([u, o]) => Math.abs(u) < .3 && o > .3 && o < .6), 5.82, "the gable");
    const [x, , z] = [at(...GUM)[0], 0, at(...GUM)[1]], T = P.filter(p => Math.hypot(p[3] - x, p[4] - z) < 13 && p[2] > 7); assert.ok(Math.max(...T.map(p => p[2])) > 13 && Math.min(...T.map(p => p[0])) < GUM[0] - 4.5 && Math.max(...T.map(p => p[0])) > GUM[0] + 9, "the gum's crown is 14 m across"); } });

test("you can walk from the street down the arcade, along the back, round the gum, through the yard and out by the drive", () => {
  const W = { "through the arcade and its glass doors": [at(-.3, -LEN + .6), at(-.68, -6), at(-.68, -2.2), at(-.1, 1.4), at(-.1, KERB + 1.6)], "along the back": [at(-9, KERB + 1.2), at(8, KERB + 1.2), at(20, KERB + 1.2)], "round the gum into the yard": [at(20, KERB + 1.8), at(24.5, 7.2), at(30, 7.2), [-139, -300], [-134.5, -304]],
    "past the forklift and the kegs": [[-134.5, -303.5], [-130.6, -304.6], [-129.1, -306.2], [-126.7, -309.7], [-124.4, -311.6], [-122.2, -314.6]], "out through the drive": [[-122.2, -314.6], S(-1.8, -16), S(-1.8, -8), S(-2.4, 1.4)], "across to the brick's far door": [[-134.5, -304], [-136, -308], [-136.5, -314.6]] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(W)) { const [r, p] = along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(p)} (${say(uo(...p))})${on(small)}`); }
    for (const p of [at(-10.8, -1), at(-6, -3), at(-2.6, -1), at(4, -1), at(16.6, -5), at(22, -4), at(1.2, -2.9), at(...GUM), [-131, -312.6], B.KEGS, B.LIFT, B.STORE.at, S(-5, -16)]) assert.equal(room(...p), 0, `you can walk through ${say(p)}${on(small)}`);
    for (const l of [GARDEN, REST]) for (const p of along(l, .3)) assert.ok(room(...p) < .15, `there's a hole in the garden's fence at ${say(p)}`); } });

test("you stand on the bricks in the arcade and in front of the studio, not in them", () => { for (const { floor, land } of BOTH) { for (const o of [-30, -18, -4, -.4]) assert.ok(Math.abs(floor(...at(0, o)) - land(...at(0, o)) - .16) < .02, `${o}`); for (const u of [-10, -3, 2.6]) assert.ok(Math.abs(floor(...at(u, 1.2)) - land(...at(u, 1.2)) - .07) < .02, `${u}`); } });

test("what was made up here goes when this has come, and what's in the arcade and along the street stays", () => {
  assert.match(app, /globalThis\.anBacks = rodAsset\?\.PLACES\?\.beckettBacks \|\| null/); assert.match(app, /\|\| !!globalThis\.anBacks\?\.drops\(\.\.\.m\.fromLatLon\(\.\.\.townLL\(x, z\)\), flat\)/);
  // (the studio's plain front, its sign and bins, the gable at the end, the block wall, the gallery's board, the bakery's back wall and its roof)
  for (const p of [[-4.7, .1], [-4.5, .33], [-6.6, 1.3], [-3.6, 1.3], [0, -.15], [4.1, .22], [2.6, .9], [6.3, .3], [10.8, .5], [6.3, -10.8], [10.6, -15.3], [10.2, -26.7], [15, -8.4], [15.1, -3.9]]) assert.ok(B.drops(...at(...p), false), say(p));
  // (the arcade's floor, walls, roof and frames, its listings, the bakery's side walls, and the shops' fronts)
  for (const p of [[1.75, -15.2], [-1.75, -16.6], [.4, -16.6], [-1.66, -3.45], [1.68, -3.1], [1.8, -11], [1.8, -22.2], [14.2, -26.8], [14.5, -19.9], [6, -33.4], [-6, -33.4]]) assert.ok(!B.drops(...at(...p), false), say(p)); assert.ok(!B.drops(...at(-4.7, .1), true));
  const D = JSON.parse(app.match(/const INV_TOWN = (\{.*\});?\n/)[1].replace(/;$/, "")), r = D.b[5][2], P = r.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), []).map(([x, z]) => uo(1.0013 * x - 196.78, 1.00424 * z - 387.42)); assert.ok(Math.abs(P[2][0] - 1.8) < .1 && Math.abs(P[3][0] - 15.3) < .1 && P[3][1] < .8, "the bakery's outline isn't where this has it"); });

test("nobody stands in it, and the lane, the arcade and the middle of the yard are free", () => { for (const p of [at(-9, 2.5), at(-6, -2), at(7, 1.5), at(12, 2), at(22, -3), at(...GUM), at(29.4, 3.6), [-130.5, -312.5], [-124, -305], B.STORE.at]) assert.ok(B.noPeople(...p), say(p)); for (const p of [at(0, -20), at(0, 1.6), at(9, 5), [-135.5, -303], [-139, -297]]) assert.ok(!B.noPeople(...p), say(p)); });

test("the cars are parked on the yard, not in a wall or one another, and the car park opens onto it", () => {
  const box = c => { const f = [-Math.sin(c.heading), -Math.cos(c.heading)], n = [-f[1], f[0]]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c.x + f[0] * a * 2.35 + n[0] * b * .95, c.z + f[1] * a * 2.35 + n[1] * b * .95]); };
  for (const c of cars) for (const p of [...along([...box(c), box(c)[0]], .4), [c.x, c.z]]) { assert.ok([CONCRETE, GRAVEL].some(R => inside(R, ...p) || toLine([...R, R[0]], ...p) < .5), `a car's off the ground laid for it at ${say(p)}`); for (const { room } of BOTH) assert.ok(room(...p) > .05, `a car's in something at ${say(p)}`); for (const d of cars) if (d !== c) assert.ok(!inside(box(d), ...p)); }
  const L = LOTS.find(l => l.name === "A'Beckett shops"), i = L.ring.findIndex(p => p[0] === -150.4), [a, b] = [L.ring[i], L.ring[i + 1]]; assert.equal(a[3], 1, "there's a kerb across the way into the yard"); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 7); const j = L.ring.findIndex(p => p[0] === -168.9); assert.ok(j >= 0 && L.ring[j][3] === 1, "there's a kerb across the roller doors");
  const gap = [(a[0] + b[0]) / 2 - .6, (a[1] + b[1]) / 2 + 1.4]; for (const { room } of BOTH) assert.ok(room(...gap) > 1.6, `${room(...gap).toFixed(2)} m`); });

test("the bottle shop's canopy goes right to the back, with a second row of panels on it, and the brick's as high as in the photo", () => {
  for (const small of [false, true]) { const { parts, land } = place(["shop"], { small, ...LEND }), g = land(...S(0, .5)) + .3, P = []; for (const p of parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) P.push([...PLACES.shop.uo(p.positions[i], p.positions[i + 2]), p.positions[i + 1] - g]);
    const over = P.filter(([u, o, h]) => u < .1 && u > -7 && h > 3.6); assert.ok(Math.min(...over.map(p => p[1])) < -18, "the canopy stops short"); const tall = over.filter(([, o]) => o < -14 && o > -16); assert.ok(Math.abs(Math.max(...tall.map(p => p[2])) - 5.36) < .06); assert.ok(Math.abs(Math.max(...P.filter(([u, o]) => u > 4.2 && u < 4.25 && o < -17.9 && o > -18.3).map(p => p[2])) - 3.39) < .05); } });

test("the guesses are owned up to, there's no phone number or brand in it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:|5674|toyota|carlton|peroni|veolia/i.test(SRC)); for (const a of Object.values(B.art)) assert.ok(!/\d{4}/.test(String(a[3]).match(/text\("[^"]*"/g)?.join(" ") || ""));
  const NEW = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...NEW.slice(0, NEW.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => /^(Behind the A'Beckett Street shops, from Rod's photos|The old gum and the art studio's shed|The yard behind the bottle shop)$/.test(q[1])); assert.equal(mine.length, 3);
  for (const q of mine) { assert.ok(+q[2] > -190 && +q[2] < -116 && +q[3] < -280 && +q[3] > -320, q[1]); for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd start in something`); } });
