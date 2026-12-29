// A'Beckett Street's footpath outside Inlet Fish & Chips: always a clear way past (Ash, 24 December 2026). Run with node --test tools/test-inverloch-abeckett-footpath.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { place, inside } from "./inverloch/places-stub.mjs"; import { fights } from "./flicker/planes.mjs"; import * as inlet from "../town3d/inverloch-inlet.mjs?v=17";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), walks = JSON.parse(fs.readFileSync(new URL("../town3d/inverloch-walks.json", import.meta.url), "utf8"));
const num = re => { const m = app.match(re); assert.ok(m, `not found: ${re}`); return m.slice(1).map(Number); };

test("the tables stand by the glass and the bin by the kerb, with 1.8 m or more between them and the kerb", () => {
  const [OUT] = num(/const long = r \+ Math\.PI \/ 2, OUT = ([\d.]+);/), [S, O] = num(/const S = ([\d.]+), O = ([\d.]+), \[bx, bz\] = at\(S, O\)/), KERB = 4.1;
  assert.ok(OUT + 1.75 / 2 <= 2.2 && OUT - 1.75 / 2 >= .3, "the tables, from the wall out"); assert.ok(KERB - (OUT + .875) >= 1.8); assert.ok(O - .34 >= 3.2 && O + .34 <= KERB, "the bin is at the kerb");
  const tables = app.match(/for \(const s2 of \[(-6\.2[^\]]*)\]\) \{ const \[cx, cz\] = at\(s2, OUT\)/)[1].split(",").map(Number); assert.equal(tables.length, 3); for (const t of tables) assert.ok(Math.abs(t - S) > 2, "a table beside the bin");
  const posts = app.match(/for \(const \[a, o\] of \[\[-1\.05, ([\d.]+)\], \[1\.05, [\d.]+\], \[-1\.05, ([\d.]+)\]/); assert.ok(posts[2] - posts[1] > 2.2, "room to walk under the sign tower"); });

test("no tree in the middle of the path, the light at the kerb, and nothing solid that isn't drawn", () => {
  assert.doesNotMatch(app, /"t":\[\[95\.5,34\.1/); assert.match(app, /if \(Math\.hypot\(x - 95\.5, z - 34\.2\) < 1\) \{ x -= 0\.18; z \+= 1\.2; \}/); assert.match(app, /if \(block\.stands\(x,z\) && !globalThis\.anSouth\?\.front\(\.\.\.block\.at\(x,z\)\) && Math\.hypot/); assert.match(app, /return \{ at, place, inPilot, stands,/); });

test("the town's people walk past the shop: one line, unbroken, from the fenced block to the corner", () => {
  const P = walks.lines.flatMap(l => { let x = l[2], z = l[3]; const p = [[x, z]]; for (let i = 4; i < l.length; i += 2) p.push([x += l[i], z += l[i + 1]]); const q = []; for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 3)); for (let k = 0; k <= n; k++) q.push([(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n) / 10, (p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n) / 10]); } return q; });
  for (let s = -12; s <= 14; s += .5) { const x = -86 + .9893 * s, z = -353.15 + .1459 * s; assert.ok(P.some(([a, b]) => { const dx = a - x, dz = b - z, along = dx * .9893 + dz * .1459, out = -dx * .1459 + dz * .9893; return Math.abs(along) < .5 && out > .5 && out < 4.1; }), `nobody walks past at ${x.toFixed(1)}`); } });

// (only when inverloch-beckett-south.mjs can't load: it has the table that's in Rod's photo, by the garden bed, and its own test walks past that)
test("Paul the Pieman's tables stand by his glass, with room to walk past", () => {
  const [out] = num(/if \(pie && !globalThis\.anSouth\) \[[\d., ]+\]\.forEach\(t => table\(pie, t, ([\d.]+), 0xc8202a\)\)/); assert.ok(out - .38 >= .55 && out + .38 <= 1.4, `${out} m out`); });  // (the window's sill is 0.55 m out, the garden bed 3.3)

// (the known issues of 29 December 2026: "A thin green line shows along the front of the paving at Inlet Fish and Chips from some angles")
test("the shop's paving has no gap under its front edge or beside the red wall, where the grass showed", () => { const { YARD, LIP, RED } = inlet, [, a, b, c] = YARD, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], out = p => (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1];
  for (const p of LIP) { const front = out(p) + .1; assert.ok(front < -.005 && front > -.02, `the lip's face is ${(-front * 100).toFixed(1)} cm back from the edge`); } assert.ok(Math.hypot(LIP[0][0] - a[0], LIP[0][1] - a[1]) < .16 && Math.hypot(LIP[1][0] - b[0], LIP[1][1] - b[1]) < .16, "all the way along");
  for (let k = .02; k < 1; k += .05) { const p = [0, 1].map(j => RED[0][j] + (RED[1][j] - RED[0][j]) * k), q = [p[0] - .1, p[1]]; assert.ok(inside(YARD, ...q), `bare ground at the foot of the red wall, at ${q.map(v => v.toFixed(1))}`); }
  for (const small of [false, true]) { const { parts, floor, land } = place(["inlet"], { small }), C = LIP.map((p, i) => [p[0] + (LIP[1 - i][0] - p[0]) * .02, p[1] + (LIP[1 - i][1] - p[1]) * .02]); assert.deepEqual(fights(parts).filter(f => String(f.at).split(",").at(-1) > -365).map(f => `${f.area} at ${f.at}: ${f.of}`), []);
    for (const p of C) assert.ok(floor(...p) - land(...p) > .27); } });
