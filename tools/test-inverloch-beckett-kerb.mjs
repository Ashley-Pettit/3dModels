// What's along the kerb in A'Beckett Street, in front of the pie shop, the agency and Benny's (town3d/inverloch-beckett-kerb.mjs), and the kerb itself (app.html): node --test tools/test-inverloch-beckett-kerb.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as M from "../town3d/inverloch-beckett-kerb.mjs?v=3";
import { ROW, BENNY } from "../town3d/inverloch-beckett-south.mjs?v=7";
import { line } from "../town3d/inverloch-kit.mjs?v=14";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-beckett-kerb.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["ripple", "gladeBush", "anglingShore", "arcade"] }, HERE = ["beckettSouth", "beckettKerb"], BOTH = [false, true].map(small => ({ small, ...place(HERE, { small, ...LEND }) })), on = small => small ? " on a phone" : "", least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const { at, KERB, BEDS, TABLES, BOLLARDS, BOX, WIFI, PHONE, ZONE, WAY } = M, F = line(...ROW), B = line(...BENNY);
// (a spot, as the street's own measure has it: metres east along the middle, and south of it)
const from = (x, z) => { let s = x / 1.0013 + 196.5, m = 9; for (let i = 0; i < 40; i++) { const p = at(s, m), q = at(s + .1, m), r = at(s, m + .1), a = [(q[0] - p[0]) * 10, (q[1] - p[1]) * 10], b = [(r[0] - p[0]) * 10, (r[1] - p[1]) * 10], d = a[0] * b[1] - a[1] * b[0], e = [x - p[0], z - p[1]]; s += (e[0] * b[1] - e[1] * b[0]) / d; m += (a[0] * e[1] - a[1] * e[0]) / d; } return [s, m]; };

test("it builds whole and light with the shops behind it, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(HERE, { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const a = place(["beckettKerb"], LEND).made.triangles, b = place(["beckettKerb"], { small: true, ...LEND }).made.triangles; assert.ok(a < 2300, `${a} triangles`); assert.ok(b < a, `${b} on a phone`); });

test("the kerb is where this has it, and where the street's bays, lamps and paving go by", () => {
  const row = new Function("abWestEase", "abWest", "return " + app.match(/const abRowIn = (s => [^\n]+?);\n/)[1])(t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, { to: +app.match(/const abWest = \{ from: -60, shops: -47, to: ([\d.]+) \}/)[1] });
  for (let s = -32; s < M.END; s += .5) assert.ok(Math.abs(10 - row(s) - KERB(s)) < 1e-9, `${s}: ${10 - row(s)}, not ${KERB(s)}`); assert.equal(row(M.END + .1), 0); assert.equal(row(-34), 0);
  assert.match(app, /southKerb = s => Math\.min\(abWestKerb\(s\), 10 - abRowIn\(s\)\)/); assert.match(app, /const southIn = abSouthIn = x => x < abWest\.to \? 10 - Math\.min\(abWestKerb\(x\), 10 - abRowIn\(x\)\)/); assert.match(app, /streetAt\(st, 10\.2 - abSouthIn\(st\)\)/); assert.match(app, /const st = ax \+ ux \* s, row = sd \* ux > 0 && st > -33 && st < abWest\.to/);
  // (the three bays that went keep their places in the list, so nobody's parked car changed)
  assert.match(app, /else if \(x > 9\.9 && x < abWest\.to\) \{[^\n]*\n[^\n]*bays\.push\(\{ gone: true \}\); continue;/); assert.match(app, /if \(bay\.gone\) \{ if \(\(i \* 7 \+ 3\) % 10 < 6\) W\.invParkedGone = \+\+gone; \}/); });

test("the verandahs' posts stand on the footpath, not in the parking bays", () => {
  for (const u of [.22, 5.33, 10.34, 15.1, 15.55, 20.54, 25.52, 30.83]) { const [s, m] = from(...F.at(u, 3.18)); assert.ok(m > KERB(s) + .3, `the post ${u} m along is ${(m - KERB(s)).toFixed(2)} m behind the kerb`); }
  for (const [u, o] of [[1.15, 3.8], [27.6, 3.65]]) { const [s, m] = from(...F.at(u, o)); assert.ok(m > KERB(s) + .05, `the bins ${u} m along are out in the road`); } });

test("you can walk past it all, sit down at a table, post a letter, and go through the beds to the road at the brick path", () => {
  const WAYS = { "along the footpath": [at(36, 11.2), at(33, 11.1), at(27, 11.1), at(20, 11), at(14, 11), at(9, 11.2)], "to the road": [at(19.05, 11), at(19.05, 6.2)], "to the post box": [at(27.1, 11), at(27.1, 10.1)], "to the phone": [at(26.1, 11), at(26.1, 10.4)], "between the tables": [at(19.3, 10.6), at(19.3, 8.9)], "from the crossing": [at(40.3, 6), at(40.3, 11)] };
  for (const { small, room } of BOTH) for (const [n, l] of Object.entries(WAYS)) { const [r, p] = least(room, l); assert.ok(r > .4, `${n}: ${r.toFixed(2)} m at ${say(p)}${on(small)}`); }
  for (const { room } of BOTH) for (const p of [...TABLES, ...BOLLARDS, BOX, WIFI, PHONE, ZONE, [29, 7.9], [24, 7.9], [15.4, 7.9]]) assert.equal(room(...at(...p)), 0, say(p)); });

test("you stand on the new paving all the way along, not in it, and the bricks and beds lie on it", () => {
  // (the town centre only counts the pieces of its paving that are big enough to stand on, and some here were cut smaller: you sank 8 cm between Treat Time and the massage shop)
  for (const { floor, land, parts } of BOTH) { for (let s = -28.5; s < 33; s += .7) for (let m = KERB(s) + .1; m < 10; m += .3) { const p = at(s, m); assert.ok(Math.abs(floor(...p) - land(...p) - .26) < 1e-6, `${(floor(...p) - land(...p)).toFixed(3)} at ${say([s, m])}`); } const out = at(-5, 8); assert.equal(floor(...out), land(...out));
    // (`onGround`: heights over the land. 1 to 5 cm over the paving, which is .26, and 1 cm or more off the kerb's own top, .28, where they cross it)
    const flat = parts.filter(p => p.onGround).flatMap(p => { const o = []; for (let i = 0; i < p.positions.length; i += 3) { const x = p.positions[i], y = p.positions[i + 1], z = p.positions[i + 2]; if (x > -187 && x < -160 && z < -339 && z > -349.5) { const [s, m] = from(x, z); if (m < 9.7 && m > KERB(s) - .05 && s < M.END + .1) o.push([s, m, y]); } } return o; }); assert.ok(flat.length > 100);
    for (const [s, m, y] of flat) assert.ok(y > .269 && y < .312 && (m > KERB(s) + .25 || y > .29), `${y.toFixed(3)} at ${say([s, m])}`); } });

test("the street tree's bed by Style Mantra lies on the road, against the kerb", () => {
  // (the road's 18 cm over the land there; the bricks and bark were 16 and 17, under it)
  for (const { parts } of BOTH) { const o = parts.filter(p => p.onGround).flatMap(p => { const o = []; for (let i = 0; i < p.positions.length; i += 3) { const x = p.positions[i], z = p.positions[i + 2]; if (x > -197 && x < -192 && z < -344.5 && z > -347) { const [s, m] = from(x, z); if (m < 8.5) o.push([s, m, p.positions[i + 1]]); } } return o; }); assert.ok(o.length > 11, `${o.length}`);
    for (const [s, m, y] of o) { assert.ok(y > .194 && y < .23, `${y.toFixed(3)} at ${say([s, m])}`); assert.ok(m < KERB(s) - .02 && m > 5.95, say([s, m])); } }
  assert.match(app, /if \(x > 1\.9 && x < 4\.3\) paint\(x, 7\.4 - si, \.14, \.09\); else paint\(x, 7\.85 - si, \.10, \.95\);/); });

test("the beds are behind the kerb, clear of the brick path and the shops", () => {
  for (const R of BEDS) for (const [x, z] of R) { const [s, m] = from(x, z); assert.ok(m > KERB(s) + .2 && m < 8.8, `${say([s, m])}`); assert.ok(s < WAY[0] + .01 || s > WAY[1] - .01); assert.ok(toLine([B.at(0), B.at(B.L)], x, z) > 3); }
  for (const p of [...TABLES, BOX, WIFI, PHONE]) assert.ok(!BEDS.some(R => inside(R, ...at(...p))), say(p)); });

test("the town's walkers go past the tables", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), near = lines.flatMap(l => along(l, .2)).filter(([x, z]) => x < -158 && x > -218 && z < -336 && z > -348); assert.ok(near.length > 200, `${near.length}`);
  for (const { small, room } of BOTH) for (const p of near) assert.ok(room(...p) > .3, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`); for (const p of near) assert.ok(!M.noPeople(...p), say(p)); for (const p of [TABLES[1], BOX, [24, 7.9]]) assert.ok(M.noPeople(...at(...p)), say(p)); });

test("the guesses are owned up to, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:|Telstra/i.test(SRC));
  const N = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...N.slice(0, N.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => /^(The garden beds and tables in front of Benny's|The footpath from Mookah|The street's summer banners)/.test(q[1])); assert.equal(mine.length, 3); for (const q of mine) assert.ok(+q[2] > -225 && +q[2] < -150 && +q[3] < -335 && +q[3] > -362, q[1]); for (const q of mine) for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd be stood in something`); });
