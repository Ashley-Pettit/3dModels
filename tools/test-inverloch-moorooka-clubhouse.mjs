// The Clubhouse, 76 Koala Road (town3d/moorooka-clubhouse.mjs): the old bowls club and its greens
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as club from "../town3d/moorooka-clubhouse.mjs";
import { KIT } from "../town3d/moorooka-strip.mjs";

const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(read("town3d/moorooka/town.json")), app = read("app.html");
const pairs = d => Array.from({ length: d.length / 2 }, (_, i) => [d[i * 2] / 10, d[i * 2 + 1] / 10]), int16 = k => { const b = Buffer.from(town[k], "base64"); return new Int16Array(b.buffer, b.byteOffset, b.length / 2); };
const off = (P, x, z) => { let best = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return best; };

// a page to draw on that draws nothing, but remembers the words
const words = [], pen = c => new Proxy({ canvas: c, measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }), fillText: t => words.push(t) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true });
globalThis.document = { createElement: () => { const c = { width: 0, height: 0 }; c.getContext = () => pen(c); return c; } };
// (near enough the survey's ground: each green level, rising 25 cm by its edge and 35 cm just past it)
const land = (x, z) => { for (const [i, P] of club.LEVELS.entries()) { const out = Math.max(...P.map((a, k) => { const b = P[(k + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return (-(b[1] - a[1]) * (x - a[0]) + (b[0] - a[0]) * (z - a[1])) / l; })); if (out < 2) return [29.9, 29.43, 28.41][i] + 0.35 * Math.max(0, Math.min(1, (out + 4) / 5.6)); } return x < 200 ? 28.8 : 29.4; };
let parts = null, drawn = 0; const piece = club.install({}, { groundAt: land, addParts: p => { parts = p; drawn++; return { remove() {} }; } }, { kit: KIT }), solid = []; piece.walls({ polygon: p => solid.push(p) });
const cross = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; }, stops = (a, b) => solid.some(P => P.some((p, i) => cross(a, b, p, P[(i + 1) % P.length])));
// (a way that somebody 0.3 m either side of the line can walk too)
const clear = P => P.slice(1).every((b, i) => { const a = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * 0.3, (b[0] - a[0]) / l * 0.3]; return [-1, 0, 1].every(s => !stops([a[0] + n[0] * s, a[1] + n[1] * s], [b[0] + n[0] * s, b[1] + n[1] * s])); });
const front = (x, o) => [club.FRONT.l[0] + club.FRONT.X[0] * x + club.FRONT.n[0] * o, club.FRONT.l[1] + club.FRONT.X[1] * x + club.FRONT.n[1] * o];

test("what it takes the place of is still there to take", () => {
  const B = int16("buildings"), mids = []; for (let i = 0; i < B.length; i += 7 + B[i] * 2) { let x = 0, z = 0; for (let k = 0; k < B[i]; k++) { x += B[i + 7 + k * 2] / 10 / B[i]; z += B[i + 8 + k * 2] / 10 / B[i]; } mids.push([x, z]); } assert.equal(mids.filter(p => club.gone(...p)).length, 1, "the model's box");
  const F = int16("fences"); let fences = 0; for (let i = 0; i + 3 < F.length; i += 4) if (club.ownFence((F[i] + F[i + 2]) / 20, (F[i + 1] + F[i + 3]) / 20)) fences++; assert.equal(fences, 2, "the two back fences across the pitch");
  const G = JSON.parse(app.match(/const MOO_BOWLS = \{ greens: (\[\[.*?\]\])/)[1]); assert.equal(G.filter(p => club.ownGreen(...p)).length, 3, "the three striped greens"); assert.match(app, /if \(globalThis\.anOwnGreen\?\.\(cx, cz\)\) continue;/); assert.match(app, /globalThis\.anOwnGreen = says\("ownGreen"\)/); assert.match(app, /"moorooka-clubhouse\.mjs\?v=\d+"/);
});

test("its tag, its card and its place in Go to stay, and only the made-up sign goes", () => {
  assert.match(app, /a\?\.place\?\.\(MOO_FRONTS, MOO_LOCALS\)/); const line = app.match(/\{ kind: "sign", addr: "76 Koala Road".*\},?\n/)[0], f = new Function("return " + line.trim().replace(/,$/, ""))(), was = JSON.stringify(f.shops); club.place([f]); assert.equal(f.own, true); assert.equal(JSON.stringify(f.shops), was); assert.equal(f.shops[0].n, "The Clubhouse Moorooka"); assert.equal(f.shops[0].jump, true);
  // (Go to puts you out the front, on the concrete and off the road)
  const [w] = [((f.a[0] + f.b[0]) / 2 - club.FRONT.l[0]) * club.FRONT.X[0] + ((f.a[1] + f.b[1]) / 2 - club.FRONT.l[1]) * club.FRONT.X[1]], p = front(w, f.jumpOut); assert.ok(clear([front(w - 1, f.jumpOut + 0.8), p, front(w + 1, f.jumpOut + 0.8)]) && clear([p, front(w, f.jumpOut - 2.2)]), `no room at ${p}`); const kerb = town.roads.filter(r => r[0] <= 3).map(r => off(pairs(r[5]), ...p) - r[3] / 20); assert.ok(Math.min(...kerb) > 0.5, "on the road");
});

test("it's three draws and one picture, inside its budget and all of it finite", () => {
  assert.equal(parts.length, 3); const n = parts.reduce((t, p) => t + p.positions.length / 9, 0); assert.ok(n > 4000 && n < 8000, String(n)); for (const p of parts) assert.ok(p.positions.every(Number.isFinite) && p.normals.every(Number.isFinite)); const pics = parts.filter(p => p.map); assert.equal(pics.length, 1); assert.ok(pics[0].map.width <= 1024 && pics[0].map.height <= 512, `${pics[0].map.width} x ${pics[0].map.height}`);
});

test("you can walk up the ramp to the door, through the gate and in from the parking, but not through the walls", () => {
  assert.ok(clear([front(10.05, 9), front(10.05, 6.4)]), "to the foot of the ramp"); assert.ok(clear([front(10.05, 5), front(10.05, -0.4)]), "up it"); let y = piece.floor(...front(10.1, 5.4), land(...front(10.1, 5.4))); for (let o = 5.3; o > -0.8; o -= 0.1) { const p = front(10.1, o), t = piece.floor(...p, land(...p)); assert.ok(Math.abs(t - y) < 0.2, `a step of ${(t - y).toFixed(2)} at ${o.toFixed(1)}`); y = t; } assert.equal(y, 30);
  assert.ok(stops(front(10, 0), front(10, -4)), "the door's shut"); assert.ok(stops(front(4, 2), front(4, -3)) && stops(front(13, 2), front(13, -3))); for (const P of [club.MAIN, club.WING, club.BACK]) { const c = [P.reduce((t, p) => t + p[0], 0) / P.length, P.reduce((t, p) => t + p[1], 0) / P.length]; for (const [i, a] of P.entries()) { const b = P[(i + 1) % P.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; void c; assert.ok(stops([m[0] + n[0] * 2.4, m[1] + n[1] * 2.4], [m[0] - n[0] * 1.6, m[1] - n[1] * 1.6]), `side ${i} at ${m.map(v => v.toFixed(1))}`); } }
  assert.ok(clear([[221.5, -362.55], [225.2, -362.0], [229, -363.5], [231.5, -369]]), "through the gate by the wall"); assert.ok(clear([[222.4, -358], [222.5, -361.4], [223.9, -362.1], [225.6, -361.9], [229, -363.5]]), "up the stones and through it"); for (const [x] of club.GAPS) { const [a, b] = club.FENCE, t = (x - a[0]) / (b[0] - a[0]), p = [x, a[1] + (b[1] - a[1]) * t]; assert.ok(clear([[p[0] + 1.9, p[1] - 2.3], [p[0] - 1.6, p[1] + 1.9]]), `the gap at ${p.map(v => v.toFixed(1))}`); } assert.ok(stops([255, -421.5], [252, -417.5]), "but not through the fence beside them");
});

test("the greens are level, clear of the ground and no more than a step up", () => {
  for (const P of club.LEVELS) { const q = club.lie(P, land), c = [0, 1].map(k => q.P.reduce((t, p) => t + p[k] / 4, 0)); for (const [i, a] of q.P.entries()) for (let t = 0.03; t < 1; t += 0.1) { const b = q.P[(i + 1) % 4], p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = [p[0] + (c[0] - p[0]) * 0.02, p[1] + (c[1] - p[1]) * 0.02], up = piece.floor(...e, land(...e)) - land(...p); assert.ok(up > 0 && up < 0.6, `${up.toFixed(2)} at ${p.map(v => v.toFixed(0))}`); } assert.equal(piece.floor(...c, 0), q.y); }
  for (const p of club.MAIN) for (const P of club.LEVELS) assert.ok(off([...P, P[0]], ...p) > 0.8, "the building's off the greens");
});

test("nothing solid stands on the road, and the signs are plain words", () => {
  const roads = town.roads.filter(r => r[0] <= 3).map(r => [pairs(r[5]), r[3] / 20]); for (const P of solid) for (const p of P) for (const [r, w] of roads) assert.ok(off(r, ...p) > w - 0.3, `${p.map(v => v.toFixed(1))} is on the road`);
  for (const t of ["MOOROOKA", "BOWLS", "CLUB", "BEAN", "GREEN", "Welcome", "ENTRANCE"]) assert.ok(words.includes(t), t); const n = drawn; piece.swapped(); assert.equal(drawn, n, "drawn again only when the ground's changed");
});

test("the driveway's open from the road to the door: no fence across it, the kerb left out just there, and a wedge of grass by the garden", () => {
  const lot = app.match(/^.*\/\/ 70 Koala Road.*$/m)[0]; assert.ok(!/\bf:/.test(lot), "the page's own fence is across the driveway again");
  // (the model's kerb, cut every 6 m along the road: three lengths go on this side, none on the other)
  const road = town.roads.find(r => town.names[r[4]] === "Koala Road" && r[5][0] === 1265), [a, b] = pairs(road[5]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 6), X = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], w = road[3] / 20, cut = side => Array.from({ length: n }, (_, i) => [a[0] + X[0] * l * (i + 0.5) / n + X[1] * w * side, a[1] + X[1] * l * (i + 0.5) / n - X[0] * w * side]).filter(p => club.ownKerb(...p)).length;
  assert.equal(cut(1), 3); assert.equal(cut(-1), 0);
  const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
  for (const p of [front(10, 8.8), front(4, 1), front(4, -0.3), [199, -368], [210, -359], [214, -357.5], [220, -362.4]]) assert.ok(inside(club.FORE, ...p), `no concrete at ${p.map(v => v.toFixed(1))}`); assert.ok(!inside(club.FORE, 214.8, -360)); assert.ok(clear([[211.5, -355], [210.4, -359], front(10.6, 8), front(10.6, 5.2)]), "from the road to the foot of the ramp");
});

test("the trees along the front are the pictures' own, not the model's, and off the road and the paths", () => {
  const b = Buffer.from(town.trees, "base64"), T = new Int16Array(b.buffer, b.byteOffset, b.length / 2), mine = []; for (let i = 0; i + 2 < T.length; i += 3) { const x = T[i] / 4, z = T[i + 1] / 4; if (x > 226 && x < 270 && z > -362 && z < -345) mine.push(club.ownTree(x, z)); } assert.deepEqual(mine, [true, true, true, true]);
  for (const [x, z, h, r, low] of club.TREES) { assert.ok(h < 12 && low > 1.8 && r < 6); for (const w of town.roads.filter(q => q[0] <= 3)) assert.ok(off(pairs(w[5]), x, z) > w[3] / 20 + 1, `a trunk on the road at ${x}, ${z}`); }
});

test("Go to and its link put you out the front, clear of everything and off the road", async () => {
  const { PLACES } = await import("../town3d/moorooka-gps.mjs"), P = PLACES.filter(p => p.text === "The Clubhouse Moorooka"), link = JSON.parse(read("tools/moorooka/links.json")).places.find(p => p.slug === "the-clubhouse"); assert.equal(P.length, 1);
  assert.ok(link.at || link.go === P[0].text, "the link has somewhere to stand");
  for (const [n, [x, z, yaw]] of [["Go to", P[0].look], ["the link", link.at || P[0].look]]) { for (const w of town.roads.filter(q => q[0] <= 3)) assert.ok(off(pairs(w[5]), x, z) > w[3] / 20 + 0.3, `${n} is on the road`); assert.ok(!stops([x - 0.5, z], [x + 0.5, z]) && !stops([x, z - 0.5], [x, z + 0.5]), n); const [dx, dz] = [front(8, 0)[0] - x, front(8, 0)[1] - z], a = Math.atan2(-dx, -dz) - yaw; assert.ok(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.5, `${n} doesn't face the front`); }
});

test("people out walking keep to the footpath beside it, and the young trees stand on the grass", () => {
  // (the model walks them down the middle of a street's footpath since 27 December 2026, tools/walkers/on_the_path.py, and a step at a time nearer the road where that's taken. It was 1.1 m outside it: along the fence here)
  const side = (name, x0, near, sign) => { const r = town.roads.find((q, i) => town.names[q[4]] === name && q[5][0] === x0 && (r => r || true)(town.footpaths[i])), [a, b] = pairs(r[5]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), X = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-X[1] * sign, X[0] * sign], mid = r[3] / 20 + town.footpaths[town.roads.indexOf(r)][sign > 0 ? 0 : 1] / 10; return { mid, at: (s, o) => [a[0] + X[0] * s + n[0] * o, a[1] + X[1] * s + n[1] * o], along: ([x, z]) => (x - a[0]) * X[0] + (z - a[1]) * X[1], out: ([x, z]) => (x - a[0]) * n[0] + (z - a[1]) * n[1] }; };
  const K = side("Koala Road", 1265, 0, -1), V = side("Vendale Avenue", 2570, 0, 1);
  for (const [R, from, to] of [[K, [186, -364], [271, -351]], [V, [262, -412], [306, -376]]]) for (let s = R.along(from); s < R.along(to); s += 1.5) { assert.ok(club.noStroll(...R.at(s, R.mid + 1.1)), "they'd walk along the fence"); assert.ok(!club.noStroll(...R.at(s, R.mid)), "the middle of the footpath's theirs"); let o = R.mid + 0.6; while (club.noStroll(...R.at(s, o))) o -= 0.5; assert.ok(o > R.mid - 0.65 && o < R.mid + 0.65, `and not on the footpath: ${o.toFixed(2)} for ${R.mid}`); const p = R.at(s, o), q = R.at(s + 1.5, o); assert.ok(!stops(p, q), `something solid on the footpath at ${p.map(v => v.toFixed(1))}`); }
  for (const [x, z] of club.SAPLINGS) assert.ok(V.out([x, z]) < V.mid - 0.65 - 0.3 && V.out([x, z]) > 6.5, `a tree on the footpath at ${x}, ${z}`);
});
