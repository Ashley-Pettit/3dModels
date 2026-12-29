// A'Beckett Street's south side, from Gigi by Nature to the dentist (town3d/inverloch-beckett-south.mjs), on the town's own land: node --test tools/test-inverloch-beckett-south.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as B from "../town3d/inverloch-beckett-south.mjs?v=7";
import { drops as behind } from "../town3d/inverloch-beckett-back.mjs?v=7";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import { line } from "../town3d/inverloch-kit.mjs?v=14";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-beckett-south.mjs"), say = p => (p || []).map(v => v.toFixed(1)).join(", ");
const LEND = { lend: ["arcade", "anglingShore"] }, BOTH = [false, true].map(small => ({ small, ...place(["beckettSouth"], { small, ...LEND }) })), on = small => small ? " on a phone" : "", least = (room, l) => along(l, .1).reduce((m, p) => { const r = room(...p); return r < m[0] ? [r, p] : m; }, [9, null]);
const { A3, PIE, AGENT, BENNY, ROW, WEST } = B, L = Object.fromEntries(Object.entries({ A3, PIE, AGENT, BENNY, ROW, WEST }).map(([k, q]) => [k, line(...q)])), at = (k, u, o) => L[k].at(u, o);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["beckettSouth"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 8700, `${a} triangles`); assert.ok(b < a, `${b} on a phone, ${a} on a computer`); });

test("you can walk the footpath from Gigi by Nature to Alma Street, under every verandah, and up to every door", () => {
  const PATHS = { "the footpath": [at("A3", .6, 1.4), at("A3", 14.2, 1.4), at("PIE", 1, 1.3), at("PIE", 11.8, 1.3), at("AGENT", .5, 1.2), at("BENNY", .5, 1.4), at("BENNY", 8, 1.4), at("ROW", 1, 1.6), at("ROW", 30.6, 1.6), at("ROW", 42.8, 1.6), at("WEST", 1, 2.2), at("WEST", 25, 1.7), at("WEST", 36.6, 2.2)], "Gigi by Nature": [at("A3", 6.8, 1.4), at("A3", 6.8, -.9)], "salt&sand": [at("A3", 9.1, 1.4), at("A3", 9.1, -.9)], "the pie shop": [at("PIE", 10.1, 1.3), at("PIE", 10.1, .45)], "Benny's": [at("BENNY", 5.2, 1.4), at("BENNY", 5.2, -.6)],
    "Teepees": [at("ROW", 41.6, 1.6), at("ROW", 41.6, .45)], "Tomo": [at("WEST", 4.5, 2.2), at("WEST", 4.5, .45)], "the solicitors": [at("WEST", 9.8, 2.2), at("WEST", 9.8, .45)], "the vet": [at("WEST", 15.2, 2.2), at("WEST", 15.2, .45)], "the clinic, up its steps": [at("WEST", 18.3, 2.2), at("WEST", 18.3, -2.4), at("WEST", 22, -2.4)], "the dentist": [at("WEST", 31.4, 2.2), at("WEST", 31.4, -1.5)], "the row's shops": [at("ROW", 4, 1.6), at("ROW", 4, -.8)], "Treat Time": [at("ROW", 19.4, 1.6), at("ROW", 19.4, -.8)], "the massage shop": [at("ROW", 29.4, 1.6), at("ROW", 29.4, -.8)] };
  for (const { small, room, floor } of BOTH) for (const [n, l] of Object.entries(PATHS)) { const [r, p] = least(room, l); assert.ok(r > .34, `${n}: ${r.toFixed(2)} m at ${say(p)}${on(small)}`); }
  // (up the clinic's steps a step at a time, from the footpath, which stands 27 cm over the land)
  for (const { small, floor, land } of BOTH) { let was = null; for (const p of along(PATHS["the clinic, up its steps"], .05)) { const h = Math.max(floor(...p), land(...p) + .27); if (was != null) assert.ok(Math.abs(h - was) < .34, `a ${(h - was).toFixed(2)} m step at ${say(p)}${on(small)}`); was = h; } } });

test("the shops are solid, and nothing of them stands out in the street", () => {
  for (const { room } of BOTH) for (const [k, us, o] of [["A3", [3, 11], -4], ["PIE", [4], -.3], ["AGENT", [3], -1], ["BENNY", [2, 7], -2], ["ROW", [4, 13, 24, 36], -3], ["WEST", [3, 8, 14, 20, 29, 34], -4]]) for (const u of us) if (k !== "PIE") assert.equal(room(...at(k, u, o)), 0, `${k} at ${u}`); for (const { walls } of BOTH) for (const w of walls) for (const p of w) assert.ok(Math.max(...Object.values(L).map(q => { const u = (p[0] - q.at(0)[0]) * q.u[0] + (p[1] - q.at(0)[1]) * q.u[1], o = (p[0] - q.at(0)[0]) * q.n[0] + (p[1] - q.at(0)[1]) * q.n[1]; return u > -1.6 && u < q.L + 1 && o < 5.9 ? 1 : 0; })) === 1, `something solid out at ${say(p)}`); });

test("the town centre's own shops come out where these stand, and only there", () => {
  assert.deepEqual(B.OLD, [6, 7, 8, 18]); for (const [k, u, o] of [["A3", 5, -3], ["PIE", 5, 1], ["BENNY", 4, -5], ["ROW", 10, -10], ["ROW", 38, 1], ["WEST", 8, -6]]) { assert.ok(B.front(...at(k, u, o)), `${k} at ${u}, ${o}`); assert.ok(B.drops(...at(k, u, o), false)); assert.ok(!B.drops(...at(k, u, o), true), "what's laid flat stays"); }
  for (const p of [at("A3", 5, 6), at("ROW", 10, 5.4), [-168.4, -338], [-120, -333], [-190, -355]]) assert.ok(!B.front(...p), say(p)); assert.match(app, /globalThis\.anSouth = rodAsset\?\.PLACES\?\.beckettSouth/); assert.match(app, /!globalThis\.anSouth\) invABeckettWest/); });

// (the town centre's own verandahs on this wall, by its own code: the pie shop's, the one over the arcade's way in, the agency's and Benny's. In the town's metres)
const between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); }, town = ([x, z]) => [-196.78 + x * 1.0013, -387.42 + z * 1.00424];
const VERANDAHS = (() => { const A = [42.2, 51.6], B = [19.1, 48.8], C = [10.5, 47.7], out = (a, b) => app.match(new RegExp(`\\[${[...a, ...b].join(",")},(-?[\\d.]+),(-?[\\d.]+),`)).slice(1).map(Number), bake = {}, arcadeMouth = {}, agent = {}, bennys = {};
  const [t0, t1] = app.match(/registerFront\(\[42\.2,51\.6\],\[19\.1,48\.8\], \[\[([\d.]+),bake\],\[([\d.]+),arcadeMouth\],\[1,agent\]\]\)/).slice(1).map(Number), on = t => A.map((v, k) => v + (B[k] - v) * t), bay = (a, b, [nx, nz], shop) => ({ x1: a[0], z1: a[1], x2: b[0], z2: b[1], nx, nz, shop }), n = out(A, B);
  const bays = [bay(A, on(t0), n, bake), bay(on(t0), on(t1), n, arcadeMouth), bay(on(t1), B, n, agent), bay(B, C, out(B, C), bennys)];
  return new Function("awningBays", "bake", "arcadeMouth", "agent", between("      const eaveEnds = new Map();", "      for (const b of awningBays) {\n") + "return awningBays.map(b => {" + between("        const {shop} = b, run = ", "        // (from just inside the wall's face") + "const roof = [[x1, z1], [x2, z2], q, p];" + between("        if (in0) p = ", "        const dx=") + "return { roof, board: [p, q] }; });")(bays, bake, arcadeMouth, agent); })();

test("Alex Scott and Staff's roof and red boards aren't left out with the shops beside them: they touch neither, and no part of them is where one of those was", () => {
  // (townModelBlock in app.html: what shares a corner, to 2 mm, is one shape, left out whole if its middle is; and then each triangle, if its own middle is)
  const [pie, mouth, agent, benny] = VERANDAHS, gap = (a, b) => Math.min(...a.flatMap(p => b.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])))), out = p => { const q = town(p); return B.drops(...q, false) || behind(...q, false); }, mid = P => [0, 1].map(k => P.reduce((s, p) => s + p[k], 0) / P.length), box = P => [0, 1].map(k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2);
  for (const k of ["roof", "board"]) { assert.ok(gap(pie[k], mouth[k]) > .008, `the ${k} touches the pie shop's`); assert.ok(gap(agent[k], benny[k]) > .1, `the ${k} touches Benny's`); assert.ok(gap(mouth[k], agent[k]) < .001, `the ${k} is one piece over the arcade's way in and the agency`); assert.ok(!out(box([...mouth[k], ...agent[k]])), `the ${k} would be left out whole`); }
  assert.ok(out(box(pie.roof)) && out(box(benny.roof)), "the ones beside it still go");
  for (const [n, { roof: [a, b, c, d], board }] of Object.entries({ mouth, agent })) { for (const t of [[a, b, c], [a, c, d], [b, c, d], [a, b, d]]) assert.ok(!out(mid(t)), `a piece of the ${n}'s roof would be`); for (const e of board) assert.ok(!out(e), `an end of the ${n}'s board would be`); }
  assert.ok(Math.hypot(agent.board[1][0] - agent.roof[2][0], agent.board[1][1] - agent.roof[2][1]) > .015, "the board's end and the roof's would be in one plane"); });

test("their roof sign has a roof to stand on: iron under each of its legs, and a lining over your head", () => {
  const V = between("          { const b = agentBay, L = ", "          const geo = "), n = k => +V.match(new RegExp(`\\b${k} = (-?[\\d.]+)`))[1], [Wf, th, outA, s0] = [n("Wf"), n("th") * Math.PI / 180, n("outA"), n("s0")], back = Wf - .3, [, , agent] = VERANDAHS, [a, b] = [agent.roof[0], agent.roof[1]].map(town), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], spot = (s, o) => [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o];
  const legs = [spot(s0, outA - .13), ...[1, -1].map(q => spot(s0 + q * back * Math.cos(th), outA - back * Math.sin(th) - .1))]; assert.match(V, /leg\(ax - nx \* 0\.13/); assert.match(V, /leg\(ax \+ dx \* \(Wf - 0\.3\)/);
  // (every surface over a spot, lowest first, as heights over the land)
  const over = ({ parts, land }, [x, z]) => { const out = []; for (const { positions: P, onGround } of parts) { if (onGround) continue; for (let i = 0; i + 8 < P.length; i += 9) { const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.slice(i, i + 9), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) continue; const p = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, q = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (p >= 0 && q >= 0 && p + q <= 1) out.push(p * ay + q * by + (1 - p - q) * cy - land(x, z)); } } return out.sort((a, b) => a - b); };
  // (the town centre's own sheet is between the two: 11 cm thick, on the land at every spot)
  const sheet = o => .08 + 3.15 + .24 * (1 - o / 3.2) + .11, cover = (g, p) => { const o = (p[0] - a[0]) * -u[1] + (p[1] - a[1]) * u[0], h = over(g, p).filter(y => y > 3 && y < 4); return { iron: h.at(-1) - sheet(o), lining: sheet(o) - .11 - h[0] }; };
  for (const g of BOTH) { for (const p of legs) { const { iron } = cover(g, p); assert.ok(iron > .01 && iron < .055, `the iron is ${(iron * 100).toFixed(1)} cm over the sheet at ${say(p)}, and the plates on it are 6${on(g.small)}`); }
    for (let s = -3.5; s < l; s += .25) for (let o = .02; o < 3.1; o += .22) { const p = spot(s, o), { iron, lining } = cover(g, p), n = `${s.toFixed(2)}, ${o.toFixed(2)}${on(g.small)}`; assert.ok(iron > .01, `the sheet comes through the iron at ${n}`); assert.ok(lining > .005, `the sheet comes through the lining at ${n}, or you'd see the sky`); assert.ok(o < .2 || !over(g, p).some(y => y > .6 && y < 3), `something to walk into at ${n}`); } } });

test("Ultra doesn't draw the old verandahs' frames over the shops' own", () => {
  // (the model reads this by itself on Ultra, and stands beams, rafters and glass where the old fronts were: both sides of the street have been drawn from photos since)
  assert.deepEqual(JSON.parse(text("town3d/detail-abeckett-ultra-v1.json")), { fronts: [], trees: [] }); });

test("tap a shop and it's that shop's card: each front is where its window is", () => {
  const front = { "Gigi by Nature": ["A3", 0, 8.03], "Salt & Sand Clothing": ["A3", 8.03, 14.37], "Mookah": ["ROW", 0, 5.4], "Style Mantra Inverloch": ["ROW", 5.4, 10.4], "Beachside Bargains": ["ROW", 10.4, 15.3], "Treat Time": ["ROW", 15.3, 20.5], "Dot + Lu": ["ROW", 20.5, 25.7], "Nurture Inverloch": ["ROW", 25.7, 31.05], "Teepees": ["ROW", 31.05, 43.2], "Tomo's Japanese": ["WEST", 0, 5.5], "Bass Coast Legal": ["WEST", 5.5, 10.8], "Inverloch Animal Doc": ["WEST", 10.8, 16.4], "A'Beckett Street Medical Clinic": ["WEST", 16.4, 26.1], "A'Beckett St Dental": ["WEST", 26.2, 36.5] };
  for (const [n, [k, a, b]] of Object.entries(front)) { const f = SHOPS.find(s => s.n === n).f; for (const [p, u] of [[[f[2], f[3]], a], [[f[0], f[1]], b]]) { const q = at(k, u, 0); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < .7, `${n}: ${say(p)}, not ${say(q)}`); } } });

test("the town's walkers go past the posts, the planters, the bins and the table", () => {
  const lines = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(([, , x, z, ...d]) => { const p = [[x / 10, z / 10]]; for (let i = 0; i < d.length; i += 2) { x += d[i]; z += d[i + 1]; p.push([x / 10, z / 10]); } return p; }), near = lines.flatMap(l => along(l, .2)).filter(([x, z]) => x < -141 && x > -266 && z < -334 && z > -357 && toLine([[-140, -337], [-186, -342], [-267, -354]], x, z) < 4); assert.ok(near.length > 300, `${near.length}`);
  for (const { small, room } of BOTH) for (const p of near) assert.ok(room(...p) > .3, `${room(...p).toFixed(2)} m at ${say(p)}${on(small)}`); });

test("nobody made up stands in a doorway or a planter, and there's room for them on the footpath", () => {
  for (const p of [at("A3", 6.8, -.5), at("ROW", 4, -.5), at("ROW", 7.6, 2.7), at("WEST", 31.4, .4), at("BENNY", 5.2, -.3)]) assert.ok(B.noPeople(...p), say(p)); for (const p of [at("A3", 6, 1.6), at("ROW", 12, 1.6), at("WEST", 8, 2)]) assert.ok(!B.noPeople(...p), say(p)); });

test("the guesses are owned up to, and New to check looks at it", () => {
  assert.match(SRC, /Guesses:/); assert.match(SRC, /Left out:/); assert.ok(!/@|www\.|https?:/.test(SRC));
  const N = app.slice(app.indexOf("  const INV_NEW = [")), mine = [...N.slice(0, N.indexOf("\n  ];")).matchAll(/\["([^"]*)", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)].filter(q => /^(A'Beckett Street's south side, from|Paul the Pieman's, and|Treat Time, Dot|Teepees|Number 23, the clinic)/.test(q[1])); assert.equal(mine.length, 5); for (const q of mine) assert.ok(+q[2] > -285 && +q[2] < -138 && +q[3] < -335 && +q[3] > -362, q[1]); for (const q of mine) for (const { room } of BOTH) assert.ok(room(+q[2], +q[3]) > .35, `${q[1]}: you'd be stood in something`); });
