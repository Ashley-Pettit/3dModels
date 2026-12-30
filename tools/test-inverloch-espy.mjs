// The Esplanade Hotel, from Rod's photos (town3d/inverloch-espy.mjs), with the bottle shop's drive on one side of it and Ramsey Boulevard's shops on the other: node --test tools/test-inverloch-espy.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, PLACES, LANDS } from "./inverloch/places-stub.mjs";
import * as H from "../town3d/inverloch-espy.mjs?v=5";
import { ISLANDS, outline, inset } from "../town3d/inverloch-junction.mjs?v=3";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-espy.mjs"), say = p => p.map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush", "anglingShore", "arcade"] }, HERE = ["shop", "ramsey", "espy"], BOTH = [false, true].map(small => ({ small, ...place(HERE, { small, ...LEND }) })), ALONE = [false, true].map(small => place(["espy"], { small, ...LEND })), on = small => small ? " on a phone" : "";
const { at, along: down, side, WEST, CORNER, TWO, END, COLUMNS, PIERS, POLES, DOOR, LAMP, SHRUBS, RAIL, BED, PLANTED } = H, least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
// every corner of what it draws, in the hotel's own measure: u along the front, o out from it, h over the solve's zero
const A = at(0, 0), E = [at(1, 0)[0] - A[0], at(1, 0)[1] - A[1]], N = [at(0, 1)[0] - A[0], at(0, 1)[1] - A[1]], uo = (x, z) => { const a = x - A[0], b = z - A[1]; return [a * E[0] + b * E[1], a * N[0] + b * N[1]]; };
const dots = ({ parts, land }) => { const B = land(...at(DOOR, .8)) + .52, out = []; for (const p of parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) out.push([...uo(p.positions[i], p.positions[i + 2]), p.positions[i + 1] - B]); return out; };
const tq = (u, o) => { const a = u - 35.15, b = o + 2.76; return [a * -.4326 + b * -.9016, a * .9016 + b * -.4326]; };

test("it builds whole and light with its neighbours, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(HERE, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = ALONE.map(q => q.made.triangles); assert.ok(a < 5800, `${a} triangles`); assert.ok(b < a * .88, `${b} on a phone`); });

test("it's as big as the photos have it: gutters 5.9 m up, a ridge at 9.9, dormers in Ramsey Boulevard's side, and a balcony 4.4 m out", () => {
  for (const Q of ALONE) { const P = dots(Q).filter(([u, o]) => u > -8 && u < 42 && o > -34 && o < 6); const top = f => Math.max(...P.filter(f).map(p => p[2]));
    const ridge = top(([u, o]) => u > -6 && u < 31 && o < -3 && o > -6); assert.ok(Math.abs(ridge - 9.9) < .12, `the ridge is ${ridge.toFixed(2)} m up`);
    assert.ok(Math.abs(top(([u, o]) => u > -8 && u < 32 && o > 1.1 && o < 1.4) - 5.95) < .12); const dorm = P.filter(([u, o]) => { const [t, q] = tq(u, o); return t > 5.9 && t < 17 && q < -.5 && q > -.7; }); assert.ok(Math.abs(Math.max(...dorm.map(p => p[2])) - 7.78) < .1);
    assert.ok(P.some(([u, o, h]) => Math.abs(o - 4.4) < .06 && u > 28.5 && u < 33.6 && h > 3.9 && h < 4.4), "the balcony's wall"); } });

test("the front runs on to the bottle shop's drive, its end wall's under the roof, and the shop next door starts at its last corner", () => {
  const S = PLACES.shop, corner = at(WEST), end = S.END ? S.END.at(0) : [-114.45, -332.28]; assert.ok(Math.hypot(corner[0] - end[0], corner[1] - end[1]) < .45, `${say(corner)} and ${say(end)}`);  // (the front stands .4 m out from the model's own wall, which that one's on: a piece round the corner closes it)
  const p = side(END), R = PLACES.ramsey.at(0, .24); assert.ok(Math.hypot(p[0] - R[0], p[1] - R[1]) < 1.1, `${say(p)} and ${say(R)}`); { const [t] = tq(...uo(...R)); assert.ok(END - t > .005 && END - t < .06, `you can see in between them: ${(t - END).toFixed(3)} m`); } assert.ok(H.wide(CORNER) === CORNER && Math.abs(H.wide(0) - WEST) < 1e-9);
  for (const { land } of ALONE) { const B = land(...at(DOOR, .8)) + .52, s = land(...S.at(0, .5)) + .3; assert.ok(Math.abs(B - s) < .5); } });

test("you can walk past the front door, round the corner under the balcony, down to the sports bar and on to the shops", () => {
  const WAYS = { "past the front door": [at(-4, 1.25), at(CORNER - 4, 1.25)], "round the corner": [at(28, 1.6), at(33, 1.7), at(35.4, -.6), side(1, 1.5), side(9, 1.3)], "by the columns": [at(29.5, 1.8), at(33.4, 2.75), at(36.5, -.7), side(1.2, 2.6), side(9, 1.6)], "past the garden bed": [side(9, 1.2), side(25, 1.2), side(32, 1.2)],
    "in at the sports bar": [side(26.9, 1.2), side(26.9, -.25)], "through the porch": [at(DOOR - 2.6, 1.2), at(DOOR + 2.6, 1.2)], "up to the front door": [at(DOOR, 1.2), at(DOOR, .45)], "out to the road at the corner": [at(34.8, 2.4), at(34.8, 4.7)] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { const [r, p] = least(room, l); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(uo(...p))}${on(small)}`); }
    for (const p of [at(5, -.5), at(20, -.5), side(12, -.5), side(23, -.5), side(30, -.5), ...COLUMNS.map(c => at(...c.p)), ...PIERS.map(q => side(...q)), ...POLES.map(q => at(...q)), side(...LAMP), side(...SHRUBS[1].slice(0, 2)), side(29.9, 2.95)]) assert.equal(room(...p), 0, `you can walk through ${say(uo(...p))}${on(small)}`); } });

test("its columns, poles, rail and bed are on the footpath, off the road", () => {
  // (the kerb, from the town centre's own footpath: app.html's invCentreFootpaths)
  const KERB = [[-84.3, -333.8], [-80.5, -333.31], [-76, -332.7], [-71.81, -332.14], [-65.26, -330.51], [-64.9, -327.15], [-66.6, -325], [-69.5, -321.38], [-72.3, -317.87], [-75.11, -314.36], [-82.57, -304.88], [-86.17, -299.38], [-90.47, -291.98], [-110, -291.98], [-110, -333.8]];
  for (const [n, p] of [...COLUMNS.map(c => ["a column", at(...c.p)]), ...PIERS.map(q => ["a pier", side(...q)]), ...POLES.map(q => ["a flagpole", at(...q)]), ["the street lamp", side(...LAMP)], ...RAIL.map(q => ["the rail", at(...q)]), ...SHRUBS.map(([t, q]) => ["a shrub", side(t, q)]), ["the bed", side(BED[0], 4.45)], ["the bed", side(BED[1], 3.4)]]) assert.ok(inside(KERB, ...p), `${n} at ${say(p)} is out in the road`); });

test("nobody stands in it, and the town's walkers keep to the way through, clear of the walls and the columns", () => {
  for (const p of [at(5, -2), at(31, -3), side(12, -2), ...COLUMNS.map(c => at(...c.p)), side(...PIERS[0])]) assert.ok(H.noPeople(...p), say(p)); for (const p of [at(15, 1.4), side(16, 1.2), side(4, 1.5)]) assert.ok(!H.noPeople(...p), say(p));
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), near = lines.flatMap(l => along(l, .2)).filter(([x, z]) => x > -116 && x < -64 && z > -338 && z < -298); assert.ok(near.length > 350, `${near.length}`);
  for (const { small, room } of BOTH) for (const p of near) assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m at ${say(uo(...p))}${on(small)}`); assert.match(text("tools/walkers/own_paths.py"), /"the Esplanade Hotel": \(PUB, ESPY/); });

test("the old hotel's only there if this can't load, and the beer garden goes by the real front door", () => {
  assert.match(app, /anOwnEspy = !!rodAsset\?\.PLACES\?\.espy/); assert.match(app, /"anOwnScrub", "anOwnEspy"/); assert.match(app, /const own=globalThis\.anOwnEspy;/); assert.match(app, /const door=own\?16\.16:18\.6;/); assert.ok(Math.abs(DOOR + 5.64 - 16.16) < 1e-9);
  const i = app.indexOf("const own=globalThis.anOwnEspy;"), j = app.indexOf("// The beer garden and the footpath along A'Beckett, redone"), old = app.slice(i, j); assert.ok(i > 0 && j > i); assert.equal(old.match(/if \(!own\)/g).length, 3); for (const s of ["const plan=[[0,0]", "[2.7,6.6,10.4", "const outer=[[Wd-6.8"]) assert.ok(old.includes(s), s);
  const V = text("town3d/inverloch-ramsey.mjs"); assert.ok(!/PORCH|ANNEX|HOTEL/.test(V), "Ramsey Boulevard's shops still have the pub's side in them");
  // (the tables and the lights' posts stand clear of the way in)
  const own = [...app.matchAll(/const (benches|posts) = own \? \[([^\]]+)\]/g)].map(m => m[2].split(",").map(Number).filter(Number.isFinite)); assert.equal(own.length, 2); for (const L of own) for (const s of L) assert.ok(Math.abs(s - 16.16) > 2.2, `${s} is in front of the door`); });

test("the traffic islands are planted inside their kerbs, clear of the ways through, and only once", () => {
  const J = text("town3d/inverloch-junction.mjs"); assert.match(J, /if \(!globalThis\.anOwnEspy\) plants \+= plant\(B/); assert.match(app, /inverloch-junction\.mjs\?v=([3-9]|\d\d+)"/);
  for (const [name, way, n] of PLANTED) { const I = ISLANDS.find(q => q.name === name); assert.ok(I && !I.beds, name); const kerb = outline(I); if (way) { for (const p of way) { const d = Math.min(...kerb.map((a, i) => { const b = kerb[(i + 1) % kerb.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l)); return Math.hypot(p[0] - a[0] - (b[0] - a[0]) * t, p[1] - a[1] - (b[1] - a[1]) * t); })); assert.ok(d > .2 && d < .75, `${name}'s way through ends ${d.toFixed(2)} m from its kerb`); assert.ok(inside(kerb, ...p)); } }
    const wide = inset(kerb, -.1), xs = wide.map(p => p[0]), zs = wide.map(p => p[1]); assert.ok(n > 10); for (const { parts } of ALONE) { let c = 0; for (const p of parts) if (p.map) for (let i = 0; i < p.positions.length; i += 3) { const x = p.positions[i], z = p.positions[i + 2]; if (x > Math.min(...xs) - .5 && x < Math.max(...xs) + .5 && z > Math.min(...zs) - .5 && z < Math.max(...zs) + .5 && inside(inset(kerb, -1.6), x, z)) { c++; assert.ok(inside(wide, x, z), `${name}: a leaf at ${say([x, z])} is over the road`); } } assert.ok(c > n * 12, `${name}: ${c}`); } } });

test("the guesses are owned up to, there's nobody's name or brand in it, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:|beer brand|Peroni|Pepper/i.test(SRC));
  const NEW = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...NEW.slice(0, NEW.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => /^(The Esplanade Hotel, from Rod's photos|The hotel's side on Ramsey Boulevard|The shop next to the hotel)$/.test(q[1])); assert.equal(mine.length, 3); for (const q of mine) assert.ok(+q[2] > -125 && +q[2] < -40 && +q[3] < -285 && +q[3] > -350, q[1]);
  for (const q of mine) for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd start in something`); });
