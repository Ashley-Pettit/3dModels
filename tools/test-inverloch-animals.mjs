// The kangaroo, the dolphin and the gull you can be, and the gulls, koalas and wombats about Inverloch (town3d/inverloch-animals.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as A from "../town3d/inverloch-animals.mjs";
import { fights } from "./flicker/planes.mjs";
import { PAD, PATH, SIGNS } from "../town3d/inverloch-prime-signs.mjs";
import { BLOCK, FRONT, SIDE, YARD } from "../town3d/inverloch-inlet.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/inverloch-animals.mjs"), town = JSON.parse(read("town3d/town.json"));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), KMH = 3.6;
// so many seconds of one, at 60 a second. I: the sticks and buttons, or what they are at t. What it did comes back as [when, what]
const run = (move, a, I, W, secs, each) => { const did = []; for (let i = 0; i < Math.round(secs * 60); i++) { const t = i / 60; for (const e of move(a, typeof I === "function" ? I(t) : I, W, 1 / 60)) did.push([t, e]); each?.(t); } return did; };
const flat = { floor: () => 0, wet: () => false }, sea = { depth: () => 5, level: () => 0, floor: () => 0 }, UP = { way: 0, push: 1 }, NONE = { way: null, push: 0 };
const hop = (...q) => run(A.moveRoo, ...q), swim = (...q) => run(A.moveDolphin, ...q), fly = (...q) => run(A.moveGull, ...q);

// ---- the kangaroo. Ash, 26 December 2026: "A kangaroo (make sure doesn't feel like a car)"
test("the kangaroo hops: most of it in the air, twice a second, its feet still while they're down", () => {
  const a = A.newRoo(0, 0, 0); hop(a, UP, flat, 3); let air = 0, n = 0, slide = 0, foot = null; const did = hop(a, UP, flat, 4, () => { n++; air += a.s === "fly"; if (a.s === "push") { const f = a.z + a.foot; if (foot != null && a.f > .02 && a.f < 1) slide = Math.max(slide, Math.abs(f - foot)); foot = f; } else foot = null; });
  const lands = did.filter(d => d[1] === "land").map(d => d[0]); assert.ok(air / n > .6, `${Math.round(air / n * 100)}% in the air`); assert.ok(lands.length >= 7 && lands.length <= 10, `${lands.length} hops in 4 s`); assert.ok(slide < .02, `its feet slid ${slide} m`); assert.ok(a.v * KMH > 45 && a.v * KMH < 65, `${a.v * KMH} km/h`); });

test("it goes where the stick points, from standing and at full speed, and doesn't roll on like a car", () => {
  let a = A.newRoo(0, 0, 0); hop(a, { way: Math.PI / 2, push: 1 }, flat, .6); assert.ok(a.x > .5 && Math.abs(a.z) < .3, `sideways straight away: ${a.x}, ${a.z}`);
  a = A.newRoo(0, 0, 0); hop(a, UP, flat, 3); let round = 0; hop(a, { way: Math.PI / 2, push: 1 }, flat, 2, t => { if (Math.abs(wrap(a.mh - Math.PI / 2)) > .1) round = t; }); assert.ok(round < 1.1, `a right angle took ${round} s`);
  a = A.newRoo(0, 0, 0); hop(a, UP, flat, 3); round = 0; hop(a, { way: Math.PI, push: 1 }, flat, 2, t => { if (Math.abs(wrap(a.mh - Math.PI)) > .1) round = t; }); assert.ok(round < 1.3, `turning back took ${round} s`);
  a = A.newRoo(0, 0, 0); hop(a, UP, flat, 3); const z = a.z; hop(a, NONE, flat, 3); assert.ok(a.z - z < 8 && a.v === 0 && a.s === "rest", `it went on ${a.z - z} m`); });

test("a light push and it walks, and Jump is a big one, on to a car but not over a house", () => {
  let a = A.newRoo(0, 0, 0); hop(a, { way: 0, push: .3 }, flat, 4); assert.ok(a.s === "crawl" && a.z > 1.5 && a.z < 6, `${a.s}, ${a.z} m`);
  a = A.newRoo(0, 0, 0); let top = 0; hop(a, t => ({ ...NONE, jump: t < .1 }), flat, 2, () => { top = Math.max(top, a.y); }); assert.ok(top > 1.7 && top < 2.6, `${top} m from standing`);
  const car = { floor: (x, z) => z > 20 && z < 60 ? 1.45 : 0 }; a = A.newRoo(0, 8, 0); hop(a, t => ({ ...UP, jump: t > .5 && t < .7 }), car, 3); assert.ok(a.z > 21 && Math.abs(a.y - 1.45) < 1.6, `up on it: ${a.z}, ${a.y}`);
  const house = { floor: (x, z) => z > 20 ? 5 : 0 }; a = A.newRoo(0, 0, 0); let in_ = -9; hop(a, t => ({ way: .4, push: 1, jump: t % 1 < .2 }), house, 6, () => { in_ = Math.max(in_, a.z); }); assert.ok(in_ < 20 && a.x > 5, `stopped by the wall (${in_}) and slid along it (${a.x})`); });

// ---- the dolphin: "extra fast if going underwater uses too much memory keep super light or just skim surface"
test("the dolphin's the fastest thing on the water, and leaps right out of it", () => {
  const a = A.newDolphin(0, 0, 0); swim(a, UP, sea, 2); assert.ok(a.v * KMH > 100, `${a.v * KMH} km/h after 2 s`); swim(a, UP, sea, 5); assert.ok(a.v * KMH > 140); swim(a, { ...UP, fast: true }, sea, 5); assert.ok(a.v * KMH > 190, `${a.v * KMH} km/h with Faster`);
  let top = 0; const did = swim(a, t => ({ ...UP, jump: t < .1 }), sea, 3, () => { top = Math.max(top, a.up); }); assert.ok(top > 3.5 && top < 7, `${top} m up`); assert.ok(did.some(d => d[1] === "leap") && did.some(d => d[1] === "splash")); });

test("Dive is just under, never deep, and the water's its own: no second look for being under it", () => {
  const a = A.newDolphin(0, 0, 0); swim(a, UP, sea, 4); let low = 0; swim(a, { ...UP, dive: true }, sea, 3, () => { low = Math.min(low, a.up); }); assert.ok(low < -.8 && low > -1.6, `${low} m`); assert.ok(!/ShaderMaterial|onBeforeCompile|RenderTarget|fog|TextureLoader|new Image|\.png|\.webp|\.jpg/i.test(src), "no shaders or pictures in it"); });

test("it's never aground, turns along a beach by itself, and never comes up through a jetty", () => {
  const shore = { ...sea, depth: (x, z) => 4 - Math.max(0, z - 80) * .2 }; let a = A.newDolphin(0, 0, 0), least = 9; swim(a, t => ({ ...UP, jump: t % 2 < .1 }), shore, 12, () => { least = Math.min(least, shore.depth(a.x, a.z)); }); assert.ok(least >= A.SWIM.shoal - 1e-6, `${least} m of water`); assert.ok(Math.abs(a.x) > 40, "round and along it");
  const jetty = { ...sea, floor: (x, z) => z > 60 && z < 64 ? 3 : 0 }; for (let from = 0; from < 50; from += 4) { a = A.newDolphin(0, from, 0); let high = -9; swim(a, t => ({ ...UP, jump: t % .4 < .1 }), jetty, 4, () => { if (a.z > 60 && a.z < 64) high = Math.max(high, a.up); }); assert.ok(high < 1.2, `${high} m up under the deck, from ${from}`); } });

// ---- the gull: "Make one controllable on the ground. Near surf beach"
test("the gull walks, takes off while Flap's held, glides when it's let go, and lands by itself", () => {
  let a = A.newGull(0, 0, 0); fly(a, { way: 0, push: .5 }, flat, 3); assert.ok(a.s === "ground" && a.y === 0 && a.z > 2 && a.z < 9, `${a.z} m on foot`);
  a = A.newGull(0, 0, 0); const up = fly(a, { ...UP, jump: true }, flat, 3); assert.ok(up.some(d => d[1] === "off") && a.s === "air" && a.y > 12, `${a.y} m up`); const y = a.y; let down = 0; fly(a, UP, flat, 60, t => { if (a.s === "air") down = t; }); assert.ok(a.s === "ground" && a.y === 0 && down > 9, `it glided for ${down} s from ${y} m`);
  const wall = { ...flat, floor: (x, z) => z > 30 ? 6 : 0 }; a = A.newGull(0, 0, 0); let in_ = -9; fly(a, UP, wall, 9, () => { if (a.y < 5) in_ = Math.max(in_, a.z); }); assert.ok(in_ < 30, "not through a wall on foot"); });

// (the sum that bends a leg had them the wrong way round until 27 December 2026: a kangaroo with a person's knees on backwards)
test("the kangaroo's knees point forwards and its heels are behind them, standing, grazing and hopping", () => {
  const b = new A.Body(A.kangaroo(), A.BE.roo.bones), a = A.newRoo(0, 0, 0), look = what => { A.poseRoo(b, a); for (const [hip, knee, heel] of [[9, 10, 11], [12, 13, 14]]) { assert.ok(b.at[knee][2] > b.at[hip][2] - .03, `${what}: its knee is ${(b.at[hip][2] - b.at[knee][2]).toFixed(2)} m behind its hip`); assert.ok(b.at[knee][2] > b.at[heel][2] + .05, `${what}: its knee's behind its heel`); } };
  look("standing"); hop(a, { way: 0, push: .3 }, flat, 3); look("on all fours"); hop(a, UP, flat, 2); hop(a, UP, flat, 2, () => look(`hopping, ${a.s} ${a.f.toFixed(2)}`)); });

// ---- what they look like
test("each is one light thing to draw: no pictures, stood on the ground, the right size, with nothing in the same place twice", () => {
  const size = { roo: [1.2, 1.9], dolphin: [2, 3.4], gull: [.3, .7] };
  for (const [name, shape, bones, pose, most] of [["roo", A.kangaroo(), A.BE.roo.bones, A.poseRoo, 2300], ["dolphin", A.dolphin(), A.BE.dolphin.bones, A.poseDolphin, 1500], ["gull", A.gull(), A.BE.gull.bones, A.poseGull, 1000]]) {
    const b = new A.Body(shape, bones), a = A.BE[name].make(0, 0, 0); pose(b, a); b.bend(); const p = b.part(1); assert.ok(p.indices.length / 3 < most, `${name}: ${p.indices.length / 3} triangles`); assert.ok([...p.positions, ...p.normals, ...p.colors].every(Number.isFinite), name);
    const at = k => [0, 1, 2].map(c => { let lo = 9, hi = -9; for (let i = c; i < k.length; i += 3) { lo = Math.min(lo, k[i]); hi = Math.max(hi, k[i]); } return [lo, hi]; }), [X, Y, Z] = at(p.positions), long = Math.max(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0]); assert.ok(long > size[name][0] && long < size[name][1], `${name}: ${long} m`); if (name !== "dolphin") assert.ok(Math.abs(Y[0]) < .03, `${name} stands ${Y[0]} m off the ground`);
    const loose = k => { const o = new Float32Array(p.indices.length * 3); p.indices.forEach((q, i) => { for (let c = 0; c < 3; c++) o[i * 3 + c] = k[q * 3 + c]; }); return o; }; assert.deepEqual(fights([{ positions: loose(p.positions), colors: loose(p.colors) }]), [], name); } });

test("bending one makes nothing new: the same lists, written over", () => {
  const b = new A.Body(A.kangaroo(), A.BE.roo.bones), a = A.newRoo(0, 0, 0), p = b.part(1), was = p.positions[4]; for (let i = 0; i < 40; i++) { A.moveRoo(a, UP, flat, 1 / 60); A.poseRoo(b, a); b.bend(); } assert.equal(b.part(1).positions, p.positions); assert.notEqual(p.positions[4], was); });

// ---- the ones that look after themselves: "add a few sporadically around. Very light for the automatic ones", "a couple more koalas", "a few random wombats - sporadic only"
const T3 = (() => { const b = Buffer.from(town.trees, "base64"); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); })();
const tree = (x, z) => { for (let i = 0; i + 2 < T3.length; i += 3) if (T3[i] / 4 === x && T3[i + 1] / 4 === z) return { kind: T3[i + 2] >> 8, tall: (T3[i + 2] & 255) / 10 }; return null; };
// a town to stand them in: level, the gums where the koalas go, and a list of what's been drawn
const world = ({ height = () => 3, water = () => 0, road = () => null } = {}) => { const at = { x: 1e5, y: 5, z: 1e5 }, drawn = [], M = []; for (const [x, z] of A.SPOTS.koalas) M.push(10, 0, 0, 0, 0, 12, 0, 0, 0, 0, 10, 0, x, 3, z, 1); const near = { isInstancedMesh: true, name: "tree-near", count: M.length / 16, instanceMatrix: { array: new Float32Array(M) } };
  const m = { getCamera: () => at, groundAt: height, waterLevel: water, roadSurfaceAt: road, insides: () => ({ scene: { children: [{ name: "trees", traverse: f => f(near) }] } }), addParts: L => { const q = { L, on: L[0].matrix.some(v => v), moves: 0, gone: false }; drawn.push(q); return { setMatrix: (i, k) => { q.on = Array.from(k).some(v => v); q.moves++; q.at = k; }, remove: () => { q.gone = true; } }; } };
  return { T: { footY: height }, m, at, drawn }; };
// (its clock, stepped)
const clock = (() => { let t = 0; const real = performance.now.bind(performance); return { use(f) { t = real(); performance.now = () => t; try { return f(ms => { t += ms; }); } finally { performance.now = real; } } }; })();

test("a few of each, in other places tomorrow, the same ones for everyone, and one of each you can count on", () => {
  const n = A.HOW_MANY; assert.ok(n.gulls >= 4 && n.gulls <= 9 && n.koalas >= 2 && n.koalas <= 4 && n.wombats >= 2 && n.wombats <= 4);
  for (const [k, salt] of [["gulls", 1], ["wombats", 2], ["koalas", 3]]) { const L = A.SPOTS[k], seen = new Set(); let same = 0; for (let d = 20000; d < 20060; d++) { const q = A.today(L, n[k], d, salt); assert.equal(q.length, n[k]); assert.equal(new Set(q).size, n[k]); assert.equal(q[0], L[0], "the first is always there"); assert.deepEqual(q, A.today(L, n[k], d, salt)); q.forEach(v => seen.add(v)); same += q.every(v => A.today(L, n[k], d + 1, salt).includes(v)); } assert.equal(seen.size, L.length, `${k}: all of them get a day`); assert.ok(same < 12, `${k}: the same two days running ${same} times in 60`); } });

test("they're off the streets, and each koala's gum is one the town has", () => {
  const roads = town.roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
  const street = (x, z) => { let best = 1e9; for (const { half, p } of roads) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(ax + dx * k - x, az + dz * k - z) - half); } return best; };
  for (const [x, z, r] of [...A.SPOTS.gulls, ...A.SPOTS.wombats]) assert.ok(street(x, z) > r, `${x}, ${z}: ${street(x, z)} m from a street`);
  for (const [x, z] of A.SPOTS.koalas) { const t = tree(x, z); assert.ok(t && t.kind === 1 && t.tall > 8, `a gum at ${x}, ${z}`); assert.ok(street(x, z) > 26, "not one beside a main road, which the model draws another way close up"); } });

test("only the ones near you are drawn or moved, once they've each been drawn behind the loading screen", () => clock.use(step => {
  const W = world(), P = A.install(W.T, W.m, { day: 20450 }); assert.equal(W.drawn.length, 13); assert.ok(W.drawn.every(q => q.on && q.L.length === 1 && q.L.apart), "one thing to draw each, and all in place at first");
  for (let i = 0; i < 700; i++) { step(17); P.frame(); } assert.ok(W.drawn.every(q => !q.on), "nobody near: none drawn"); const was = W.drawn.map(q => q.moves); for (let i = 0; i < 200; i++) { step(17); P.frame(); } assert.deepEqual(W.drawn.map(q => q.moves), was, "and nothing done for them");
  const k = P.all.find(q => q.kind === "koala"); Object.assign(W.at, { x: k.tree[0] + 6, y: 4.7, z: k.tree[1] - 6 }); for (let i = 0; i < 60; i++) { step(17); P.frame(); } const on = W.drawn.filter(q => q.on).length; assert.ok(on >= 1 && on < 7, `${on} drawn at The Glade`); P.dispose(); assert.ok(W.drawn.every(q => q.gone)); }));

test("walk up to a gull and it's off, and it comes down on dry ground close by, not on a road", () => clock.use(step => {
  const road = (x, z) => Math.abs(z - 1146) < 4 ? 3 : null, dry = x => x > -2452 ? 3 : -2, W = world({ height: dry, road }), P = A.install(W.T, W.m, { day: 20450, spots: { gulls: [A.SPOTS.gulls[0]], wombats: [], koalas: [] }, count: { gulls: 1, wombats: 0, koalas: 0 } }), g = P.all[0].A; Object.assign(W.at, { x: g.x + 12, y: 4.7, z: g.z });
  for (let i = 0; i < 300; i++) { step(17); P.frame(); } assert.equal(g.s, "ground", "it lets you look from a way off");
  for (let n = 0; n < 12; n++) { const from = [g.x, g.z]; Object.assign(W.at, { x: g.x + 2, y: 4.7, z: g.z + .5 }); let off = 0, down = 0; for (let i = 0; i < 900 && !down; i++) { step(17); P.frame(); if (g.s === "air") off = 1; else if (off) down = i * .017; } assert.ok(off && down && down < 12, `off, and down after ${down} s`); assert.ok(Math.hypot(g.x - from[0], g.z - from[1]) > 6 && Math.hypot(g.x - from[0], g.z - from[1]) < 40); assert.ok(dry(g.x) === 3, `dry at ${g.x}`); assert.equal(g.y, 3); } P.dispose(); }));

test("a koala has its back to you and its front to the bark, and no tree, no koala", () => clock.use(step => {
  const W = world(), P = A.install(W.T, W.m, { day: 20450, spots: { gulls: [], wombats: [], koalas: [A.SPOTS.koalas[0]] }, count: { gulls: 0, wombats: 0, koalas: 1 } }), q = P.all[0], [x, z, tx, tz] = A.SPOTS.koalas[0]; Object.assign(W.at, { x: x + 5, y: 4.7, z: z - 5 }); for (let i = 0; i < 30; i++) { step(17); P.frame(); }
  assert.ok(q.on && !q.gone); assert.ok(q.A.y > 6 && q.A.y < 12, `${q.A.y} m up`); assert.ok(Math.hypot(q.A.x - x, q.A.z - z) < .5, "against the trunk"); assert.ok(Math.sin(q.A.h) * (tx - x) + Math.cos(q.A.h) * (tz - z) > 0, "on the side people see"); P.dispose();
  const bare = world(); bare.m.insides = () => ({ scene: { children: [{ name: "trees", traverse() {} }] } }); const N = A.install(bare.T, bare.m, { day: 20450, spots: { gulls: [], wombats: [], koalas: [A.SPOTS.koalas[0]] }, count: { gulls: 0, wombats: 0, koalas: 1 } }); Object.assign(bare.at, { x, y: 4.7, z: z - 5 }); for (let i = 0; i < 30; i++) { step(17); N.frame(); } assert.ok(!bare.drawn[0].on, "its tree's gone"); N.dispose(); }));

test("a wombat keeps to its patch, a slow walk between feeds, in the same place for everyone", () => {
  const patch = A.SPOTS.wombats[0], one = () => { const W = world(), P = A.install(W.T, W.m, { day: 20450, spots: { gulls: [], wombats: [patch], koalas: [] }, count: { gulls: 0, wombats: 1, koalas: 0 } }); Object.assign(W.at, { x: patch[0] + 9, y: 4.7, z: patch[1] }); return P; };
  clock.use(step => { const P = one(), a = P.all[0].A, real = Date.now; let t = 1.7e12, fast = 0, far = 0, still = 0, n = 0, was = null; try { Date.now = () => t; for (let i = 0; i < 6000; i++) { step(34); t += 34; P.frame(); if (was) { const v = Math.hypot(a.x - was[0], a.z - was[1]) / .034; fast = Math.max(fast, v); still += v < .01; n++; } was = [a.x, a.z]; far = Math.max(far, Math.hypot(a.x - patch[0], a.z - patch[1])); }
    const Q = one(); step(34); Q.frame(); assert.ok(Math.hypot(Q.all[0].A.x - a.x, Q.all[0].A.z - a.z) < 1e-6, "someone who's just come sees it there too"); } finally { Date.now = real; } assert.ok(fast < 1.2, `${fast} m/s`); assert.ok(far <= patch[2] + 1e-6); assert.ok(still / n > .4, `standing ${still / n} of the time`); }); });

// ---- the others in town
test("somebody else's kangaroo hops, their dolphin swims and their gull flaps, on your screen, from where they say they are", () => {
  for (const k of ["roo", "dolphin", "gull"]) { const L = A.other(k); assert.equal(L.length, 1); assert.ok(L.creature.tall > 0); const seen = new Set(); let now = 1000; for (let i = 0; i < 60; i++) { now += 34; const M = L.creature.at({ x: i * .4, y: k === "gull" ? 9 : 0, z: 0, h: Math.PI / 2, p: 0, r: 0 }, { floor: () => 0, level: () => 0 }, now); assert.equal(M.length, 16); assert.ok(Array.from(M).every(Number.isFinite)); const P = L[0].positions; let top = -9, wide = 0; for (let j = 0; j < P.length; j += 3) { top = Math.max(top, P[j + 1]); wide = Math.max(wide, Math.abs(P[j])); } seen.add(Math.round((k === "roo" ? M[13] : k === "gull" ? top : wide) * 200)); } assert.ok(seen.size > 4, `${k} moves: ${seen.size}`); } });

// ---- the app
const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
test("the app has them, with nothing that listens, fetches or loads a picture, and a switch to leave them out", () => {
  for (const w of ['import(new URL("inverloch-animals.mjs?v=', "T.herd = animalAsset.install(T, m);", "T.herd?.frame();", "T.herd?.dispose(); T.herd = null;", '["animals", "The animals you can be and the ones about town (', 'exOff().has("animals")']) assert.equal(app.split(w).length, 2, w);
  assert.ok(!/addEventListener|fetch\(|setInterval|setTimeout|createElement|document\.|window\./.test(src)); });

test("the animals you can be are where they live, and Go to stands you by each, facing it", () => {
  const list = new Function("return " + cut("const INV_ANIMALS = [", "  // (what potters about").replace("const INV_ANIMALS = ", ""))(); assert.deepEqual(list.map(q => q.k), ["roo", "dolphin", "gull"]);
  for (const q of list) { const K = A.BE[q.k], S = q.stand, d = Math.hypot(S.x - q.x, S.z - q.z); assert.ok(d < K.near, `${q.name}: close enough for its button (${d} m)`); assert.ok(Math.abs(wrap(S.yaw - Math.atan2(S.x - q.x, S.z - q.z))) < .06, `${q.name}: facing it`); assert.ok(/^[A-Z][^:]*: the /.test(q.name), "a place, and what it is"); }
  const gull = list[2]; assert.ok(Math.hypot(gull.x - A.SPOTS.gulls[0][0], gull.z - A.SPOTS.gulls[0][1]) < 60, "with the others on the surf beach"); assert.ok(app.includes("animals: INV_ANIMALS")); assert.ok(app.includes("beast: g.beast, look: g.look")); assert.ok(app.includes("if (s.beast) T.car?.bring?.(s.beast);")); });

test("another player's animal is one the app knows how to show, and what they're told it is", () => {
  for (const k of ["roo", "dolphin", "gull"]) { assert.ok(A.BE[k]); assert.ok(cut("const RIDEK = new Set([", "]);").includes(`"${k}"`), k); assert.ok(new RegExp(`KEYS_FEW\\.${k} = `).test(app), `${k}'s keys`); } assert.ok(app.includes("for (const k of Object.keys(T.animalKit.BE)) SHAPES[k] = ")); });

// ---- "Move the drone away from 11 Norman Rd, somewhere near city, same for helicopter"
test("the helicopter is in the middle of town, a long way from 11 Norman Road, with room to take off", () => {
  const H = app.match(/more: \{ planes: \[\{ x: (-?[\d.]+), z: (-?[\d.]+), h: [\d.-]+, heli: true, name: "The helicopter"/); assert.ok(H);  // (the drone was too, until 29 December 2026: test-inverloch-drone.mjs)
  const clock = [-177, -359], norman = [-1592, 400]; for (const [what, p] of [["helicopter", H]]) { const x = +p[1], z = +p[2]; assert.ok(Math.hypot(x - norman[0], z - norman[1]) > 1200, `${what}: away from Norman Road`); assert.ok(Math.hypot(x - clock[0], z - clock[1]) < 180, `${what}: in town, ${Math.hypot(x - clock[0], z - clock[1])} m from the clock`); }
  const [x, z] = [+H[1], +H[2]], clear = Math.min(...town.buildings.map(b => { let d = 1e9; for (let i = 0; i < b.p.length; i += 2) { const j = (i + 2) % b.p.length, ax = b.p[i] / 10, az = b.p[i + 1] / 10, dx = b.p[j] / 10 - ax, dz = b.p[j + 1] / 10 - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(ax + dx * k - x, az + dz * k - z)); } return d; })); assert.ok(clear > 12, `${clear} m from a building: its blades are 6.9 m, and its tail 9.7`);
  for (let i = 0; i + 2 < T3.length; i += 3) assert.ok(Math.hypot(T3[i] / 4 - x, T3[i + 1] / 4 - z) > 12, "no tree by it"); });

test("they're all in New to check", () => { const list = cut("  const INV_NEW = [", "\n  ];"); for (const w of ["Be the kangaroo", "Be a seagull", "Seagulls about", "More koalas", "Wombats", "The helicopter's behind The Hub"]) assert.ok(list.includes(`["${w}", `), w); });

// ---- Ash, 29 December 2026: "from sky view if i click the kangaroo within 8m ask? Be the kangaroo?", and on the 31st, "Fix bug, click distance kangaroo, sky view": it asked from 220 m off, and for the ground 8 m round it
test("in Sky view a tap on the kangaroo from within 20 m finds it, and not from further off, nor one on the grass by it", () => {
  const roo = { k: "roo", K: A.BE.roo, x: -13, y: 5, z: -172, takenBy: null }, C = {}; new Function("C", "zoo", "an", "veh", cut("    const ROO_FAR = 20;", "    // get into the one a click picked"))(C, [{ k: "gull", K: A.BE.gull, x: 0, y: 5, z: 0 }, roo], null, "");
  // (the view `up` over the ground it stands on and `off` metres across from it, and a tap at x, y, z)
  const mid = 5 + A.BE.roo.mid, tap = (up, off, [x, y, z] = [-13, mid, -172], pad = .02) => { const from = { x: -13, y: 5 + up, z: -172 + off }, d = [x - from.x, y - from.y, z - from.z], l = Math.hypot(...d); return C.skyRoo({ ...from, dx: d[0] / l, dy: d[1] / l, dz: d[2] / l }, pad); };
  for (const [up, off] of [[3, 3], [6, 4], [10, 10], [12, 15], [20, 5], [20.8, 0]]) assert.equal(tap(up, off), roo, `${up} m up, ${off} m across: near enough`);
  for (const [up, off] of [[21.2, 0], [15, 15], [4, 20], [20, 15], [40, 30], [60, 40], [150, 100]]) for (const pad of [.02, .035]) assert.equal(tap(up, off, undefined, pad), null, `${up} m up, ${off} m across: too far off`);
  for (const pad of [.017, .035]) for (const [x, z] of [[-10.5, -172], [-15.5, -172], [-13, -169], [-13, -177], [-6, -172], [-5.1, -172]]) assert.equal(tap(12, 12, [x, 5, z], pad), null, `the grass at ${x}, ${z}`);
  assert.equal(tap(10, 12, [-11.7, mid, -172], .035), roo, "a fingertip off it"); roo.takenBy = "someone"; assert.equal(tap(10, 10), null, "somebody else is it");
  for (const w of ["T.rooAsk?.tap(R, wide, e.clientX, e.clientY)", "T.rooAsk?.frame();", "T.rooAsk?.remove();", "driveHide(); T.rooAsk?.hide();"]) assert.equal(app.split(w).length, 2, w); });

// ---- Ash, 30 December 2026, with a picture of it on the grass in front of the blue Inverloch Prime sign: "move kangaroo here"
test("the kangaroo lives by the three signs: on the grass, clear of the path and the shop, and not in front of a sign from the start or from where a tap on one walks you", () => {
  const n = v => +v, home = app.match(/\{ k: "roo", x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), name: "(.*?)",.*?\n\s*stand: \{ x: (-?[\d.]+), z: (-?[\d.]+), yaw: Math\.atan2\((-?[\d.]+), (-?[\d.]+)\)/s), [x, z] = home.slice(1, 3).map(n), stand = home.slice(5, 7).map(n), yaw = Math.atan2(n(home[7]), n(home[8]));
  const inside = (R, px, pz) => { let c = false; R.forEach(([ax, az], i) => { const [bx, bz] = R[(i + 1) % R.length]; if ((az > pz) !== (bz > pz) && px < (bx - ax) * (pz - az) / (bz - az) + ax) c = !c; }); return c; }, off = ([ax, az], [bx, bz], px = x, pz = z) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(ax + dx * k - px, az + dz * k - pz); }, ring = R => Math.min(...R.map((p, i) => off(p, R[(i + 1) % R.length])));
  assert.ok(inside(BLOCK, x, z)); for (const [what, R, least] of [["the path", PATH, 2.5], ["the paving by the signs", PAD, 2.5], ["the shop's yard", YARD, 1.5]]) assert.ok(!inside(R, x, z) && ring(R) > least, `${what}: ${ring(R).toFixed(2)} m`); for (const [a, b] of [FRONT, SIDE]) assert.ok(off(a, b) > 1.5);
  // (a click counts as on it within a metre of its middle, BE.roo.hit)
  const start = app.match(/walkStart: \{ x: (-98[\d.]*), z: (-?[\d.]+)/).slice(1).map(n); assert.ok(Math.hypot(start[0] - x, start[1] - z) > A.BE.roo.near + 1, "nobody starts with its button up");
  for (const q of SIGNS) for (const from of [start, stand, [q.at[0] + q.face[0] * 4.5, q.at[1] + q.face[1] * 4.5], [q.at[0] + q.face[0] * 9, q.at[1] + q.face[1] * 9]]) assert.ok(off(from, q.at) > A.BE.roo.hit + .8, `it's ${off(from, q.at).toFixed(2)} m from the line from ${from.map(v => v.toFixed(1))} to the ${q.id} sign`);
  // where Go to stands you: near enough for the button, looking at it, on the block, and further from the kerb's cars than from the kangaroo
  const d = Math.hypot(stand[0] - x, stand[1] - z); assert.ok(d > 3.5 && d < A.BE.roo.near - .5, `${d}`); assert.ok(Math.abs(wrap(yaw - Math.atan2(stand[0] - x, stand[1] - z))) < .02); assert.ok(inside(BLOCK, ...stand)); assert.ok(stand[1] < -354.5);
  const [name, what, ...at] = JSON.parse(read("new-to-check/kangaroo-at-the-signs.json")).inv; assert.match(name + what, /three signs/); assert.deepEqual(at.slice(0, 2), stand); assert.ok(Math.abs(wrap(at[2] - yaw)) < .01);
  assert.match(home[4], /^The Inverloch Prime signs: the kangaroo$/); assert.match(read("town3d/inverloch-prime-menu.mjs"), /id: "kangaroo", v: 2, silly: true, n: "Be a kangaroo", t: "On the grass beside these signs\./); });

test("one that's put away (`off: true` in INV_ANIMALS) isn't in the town, in Go to or on the sign, and is back in all three with that taken out", async () => {
  // (the dolphin: Ash, 31 December 2026, "Remove the dolphin". This passes with it away or back)
  const M = await import("../town3d/inverloch-prime-menu.mjs"), F = M.FUN.find(f => f.id === "dolphin"), line = app.match(/^  for \(const t of Object\.values\(TOWN_RIDES\)\) if \(t\.animals\) t\.animals = .*$/m)[0];
  const all = new Function("return " + cut("const INV_ANIMALS = [", "  // and in Moorooka").replace("const INV_ANIMALS = ", ""))(), left = off => { const R = { inv: { animals: all.map(({ off: was, ...q }) => q.k === "dolphin" && off ? { ...q, off } : q) }, logan: {} }; new Function("TOWN_RIDES", line)(R); return R.inv.animals; }, sign = L => F.when({ car: { ridesNow: () => new Map(L.map(q => [q, q])) } });
  assert.deepEqual(left(true).map(q => q.k), ["roo", "gull"]); assert.equal(sign(left(true)), false); assert.deepEqual(left(false).map(q => q.k), ["roo", "dolphin", "gull"]); assert.equal(sign(left(false)), true); assert.equal(F.when({}), false);
  // before anything reads the lists: the rides, Go to and the places on the map all take them from TOWN_RIDES
  assert.ok(app.indexOf(line) < app.indexOf("for (const home of RIDES.animals || [])")); assert.equal((app.match(/\banimals: INV_ANIMALS\b/g) || []).length, 1); assert.equal((app.match(/^[^/\n]*\bINV_ANIMALS\b/gm) || []).length, 2, "nothing goes round TOWN_RIDES to it");
  // the tour doesn't tell you to look for one that isn't there
  const away = all.find(q => q.k === "dolphin").off, { STOPS } = await import("../town3d/inverloch-tour-stops.mjs"); if (away) for (const s of STOPS) assert.doesNotMatch(String(s.t), /dolphin/i, s.id); });
