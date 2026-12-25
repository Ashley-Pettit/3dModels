// Footy on the oval and netball on the court: node --test tools/test-inverloch-players.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURT, JOBS, OVAL, SHAPES, WATCH, allowed, court, footy, installPlayers, netball, oval, strokes } from "../town3d/inverloch-players.mjs";
import * as kids from "../town3d/inverloch-skaters.mjs";
import * as park from "../town3d/inverloch-skate-park.mjs";
const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-players.mjs"), kidSrc = text("town3d/inverloch-skaters.mjs");

test("the oval is the one the model draws", () => { const n = JSON.parse(text("town3d/town.json")).pitches.find(p => p.s === "australian_football").p, r = []; for (let i = 0; i < n.length; i += 2) r.push([n[i] / 10, n[i + 1] / 10]);
  const x = r.reduce((s, q) => s + q[0], 0) / r.length, z = r.reduce((s, q) => s + q[1], 0) / r.length; assert.ok(Math.hypot(x - OVAL.x, z - OVAL.z) < .01); const far = k => Math.max(...r.map(q => Math.abs(oval.in(...q)[k]))) - 5; assert.ok(Math.abs(far(0) - OVAL.a) < .05 && Math.abs(far(1) - OVAL.b) < .05); });

test("ten minutes of footy: nobody over the line or on top of each other, and the ball never gets stuck", () => { const g = footy(); assert.equal(g.P.length, 36); let still = 0, worst = 0; const had = new Set();
  for (let i = 0; i < 18000; i++) { g.step(1 / 30); if (g.ball.by) { had.add(g.P.indexOf(g.ball.by)); still = 0; } else worst = Math.max(worst, ++still); for (const p of g.P) { assert.ok(Math.hypot(p.a / OVAL.a, p.b / OVAL.b) < 1); } }
  assert.ok(g.goals > 3, g.goals); assert.ok(had.size > 8, had.size); assert.ok(worst < 30 * 25, `${worst / 30} s with nobody holding it`); });

test("ten minutes of netball: everyone keeps to where their position may go, and goals go in", () => { const g = netball(); assert.deepEqual(g.P.slice(0, 7).map(p => p.job), JOBS); let still = 0, worst = 0;
  for (let i = 0; i < 18000; i++) { g.step(1 / 30); if (g.ball.by) still = 0; else worst = Math.max(worst, ++still); for (const p of g.P) { const [u, w] = allowed(p.job, p.a, p.b * p.s); assert.ok(Math.hypot(u - p.a, w - p.b * p.s) < 1, `${p.job} at ${p.a}, ${p.b}`); assert.ok(Math.abs(p.a) < COURT.a + .6 && Math.abs(p.b) < COURT.b + .6); } }
  assert.ok(g.goals > 10, g.goals); assert.ok(worst < 30 * 15, `${worst / 30} s with nobody holding it`); });

test("low memory: small whole shapes, no pictures, nothing fetched or listened for", () => { let bytes = 0; for (const [name, make] of Object.entries(SHAPES)) { const S = make(); assert.ok(S.pos.every(Number.isFinite), name); assert.equal(S.pos.length, S.nor.length); assert.equal(S.col.length * 3, S.pos.length); assert.ok(Math.max(...S.idx) < S.pos.length / 3); bytes += S.pos.length * 12 + S.idx.length * 2; }
  assert.ok(bytes < 130000, bytes); assert.ok(2 * JOBS.reduce((n, j) => n + strokes(j).length, 0) < 320); assert.doesNotMatch(src, /Texture|createElement|fetch\(|addEventListener/); });

test("the watchers stand off both grounds, and the page puts it all in", () => { for (const s of WATCH) if (s.length === 2) assert.ok(Math.abs(s[0]) > COURT.a + .5); const [u, v] = court.in(...court.out(3, -4)); assert.ok(Math.abs(u - 3) < 1e-9 && Math.abs(v + 4) < 1e-9);
  assert.match(app, /inverloch-players\.mjs\?v=\d+/); assert.match(app, /asset\.installPlayers\(T, m\)/); assert.match(app, /T\.players\?\.frame\(\)/); });

// a scene just real enough to put the players in
const stage = () => { class Attr { constructor(array, size) { this.array = array; this.itemSize = size; this.count = array.length / size; } setUsage() {} } class IAttr extends Attr {} class Geo { constructor() { this.attributes = {}; } setAttribute(k, v) { this.attributes[k] = v; } setIndex(v) { this.index = v; } }
  class Colour { set() { return this; } toArray(a, i) { a[i] = a[i + 1] = a[i + 2] = 1; } } class Matrix { constructor() { this.elements = new Float32Array(16); } clone() { return new Matrix(); } fromArray() { return this; } } class Group { constructor() { this.children = []; } add(q) { q.parent = this; this.children.push(q); } }
  class Inst { constructor(geometry, material, n) { Object.assign(this, { geometry, material, count: n, matrix: new Matrix(), instanceMatrix: new IAttr(new Float32Array(n * 16), 16) }); } setColorAt() {} computeBoundingSphere() { this.boundingSphere = { center: { set() {} }, radius: 0 }; } }
  const n = 14, bodies = new Inst(new Geo(), { color: new Colour() }, n), walkers = { n, bodies, heads: new Inst(new Geo(), bodies.material, n), deck: [], scale: Array(n).fill(1), street: Array(n).fill(true), len: Array(n).fill(2), home: new Float32Array(n * 3) }; for (let i = 0; i < n; i++) { const [x, z] = oval.out(i - 7, 0); walkers.home.set([x, 0, z], i * 3); }
  const life = { group: new Group(), walkers }; return { walkers, scene: { children: [{ name: "life", userData: { life } }] } }; };
test("whoever watches stands on what's been laid there, not in it (Ash, 25 December 2026: \"a few ppl are inside dirt\")", () => { const { walkers, scene } = stage(), model = { groundAt: () => 20, roadSurfaceAt: (x, z) => x > -200 ? 20.03 : null }, bank = (x, z) => 20 + (x < -285 && z > -510 ? 1.1 : 0), m = { ...model, insides: () => ({ scene }), getCamera: () => ({ x: -275, z: -559 }) };
  const P = installPlayers({ pair: { cur: model }, footY: bank }, m); P.frame(); assert.equal(P.watching, 14); let up = 0; for (let i = 0; i < 14; i++) { const [x, y, z] = walkers.home.slice(i * 3, i * 3 + 3), want = Math.max(bank(x, z), model.roadSurfaceAt(x, z) ?? 0); assert.ok(Math.abs(y - want) < 1e-3, `${x} ${z}: ${y}, not ${want}`); assert.ok(Math.abs(walkers.lie[i][7] - want) < 1e-3); if (want > 21) up++; } assert.ok(up >= 2);
  // (with nothing to say how high anything is, on the town's own ground as before)
  const bare = stage(); installPlayers({ pair: { cur: model } }, { ...m, insides: () => ({ scene: bare.scene }) }).frame(); assert.ok(Math.abs(bare.walkers.home[1] - 20) < .04); });

// ---- the two kids at the skate park (Ash, 25 December 2026: "Add a couple of kids staking at stake park. Keep simple for memory")
const kidTools = () => { const i = src.indexOf("function shape(sides"), j = src.indexOf("export const SHAPES"); return new Function(src.slice(i, j) + "; return { shape, ball8 };")(); };
// the ramps' heights as you'd walk on them, from the skate park's own list
const parkFloor = (x, z) => { const [u, v] = park.uv(x, z); let h = 0; for (const r of park.RAMPS) if (v >= r.v0 && v <= r.v1) for (let i = 1; i < r.P.length; i++) { const [a, p] = r.P[i - 1], [b, q] = r.P[i]; if (u >= a && u <= b) h = Math.max(h, p + (q - p) * (u - a) / (b - a || 1)); } return 16 + h; };
test("the kids keep skating between their ramps for ten minutes, and never leave them", () => { for (const k of kids.KIDS) { const h = kids.lane(k, parkFloor, 16), s = kids.skater(k, h); let turns = 0, hops = 0, top = 0, lo = 99, hi = -99, was = s.turn, air = 0, held = 0;
    for (let i = 0; i < 18000; i++) { const u = s.u; s.step(1 / 30); assert.ok(Math.abs(s.u - u) < .2, `${s.u - u} m in a thirtieth of a second`); assert.ok(s.u >= k.u0 - 1e-9 && s.u <= k.u1 + 1e-9 && Number.isFinite(s.face)); if (s.turn && !was) turns++; if (s.air > air) hops++; was = s.turn; air = s.air; top = Math.max(top, h(s.u)); lo = Math.min(lo, s.u); hi = Math.max(hi, s.u); held = s.u === u ? held + 1 : 0; assert.ok(held < 40, "stuck"); }
    assert.ok(turns > 60 && turns < 400, `${turns} turns`); assert.ok(top > .8 && top < k.E + .05, `${top.toFixed(2)} m up`); assert.ok(h(lo) > .75 && h(hi) > .75, "up both ramps"); assert.equal(hops > 20, !!k.hop); } });
test("every piece of a kid joins on, stands on the ramp, and they're light", () => { const h = kids.lane(kids.KIDS[0], parkFloor, 16), M = { board: new Float32Array(32), thigh: new Float32Array(64), shin: new Float32Array(64), arm: new Float32Array(64), body: new Float32Array(16) };
  kids.KIDS.forEach((k, i) => { const g = kids.lane(k, parkFloor, 16), s = kids.skater(k, g); for (let n = 0; n < 3000; n++) { s.step(1 / 30); kids.pose(s, i, 16, M); for (const a of Object.values(M)) assert.ok(a.every(Number.isFinite)); const [x, y, z] = M.board.slice(i * 16 + 12); assert.ok(y - parkFloor(x, z) > -.09 && y - parkFloor(x, z) < .3, `${y - parkFloor(x, z)}`); assert.ok(M.body[13] - y > .35, "sitting on the board");
      for (const j of [0, 1]) { const o = (i * 2 + j) * 16, end = a => [0, 1, 2].map(r => a[o + 12 + r] - a[o + 4 + r]), knee = end(M.thigh), top = M.shin.slice(o + 12, o + 15), foot = end(M.shin); assert.ok(Math.hypot(...knee.map((v, r) => v - top[r])) < 1e-3, "the knee joins"); assert.ok(Math.hypot(foot[0] - x, foot[1] - y, foot[2] - z) < .27, "a foot on the board"); const l = Math.hypot(...[4, 5, 6].map(r => M.thigh[o + r])); assert.ok(l > .24 && l < .37, `a ${l.toFixed(2)} m thigh`); } } });
  const { shape, ball8 } = kidTools(); let bytes = 0; for (const [name, make] of Object.entries(kids.kidShapes(shape, ball8))) { const S = make(); assert.ok(S.pos.every(Number.isFinite), name); assert.equal(S.pos.length, S.nor.length); assert.equal(S.col.length * 3, S.pos.length); bytes += S.pos.length * 12 + S.idx.length * 2;
    for (let t = 0; t < S.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(q => S.pos.slice(S.idx[t + q] * 3, S.idx[t + q] * 3 + 3)), p = b.map((v, q) => v - a[q]), w = c.map((v, q) => v - a[q]), n = [p[1] * w[2] - p[2] * w[1], p[2] * w[0] - p[0] * w[2], p[0] * w[1] - p[1] * w[0]], m = S.nor.slice(S.idx[t] * 3, S.idx[t] * 3 + 3); assert.ok(Math.hypot(...n) < 1e-7 || n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0, `${name}: a face the wrong way out`); } }
  assert.ok(bytes < 75000, bytes); assert.doesNotMatch(kidSrc, /Texture|createElement|fetch\(|addEventListener/); });
