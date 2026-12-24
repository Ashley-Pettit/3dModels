// Footy on the oval and netball on the court: node --test tools/test-inverloch-players.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURT, JOBS, OVAL, SHAPES, WATCH, allowed, court, footy, installPlayers, netball, oval, strokes } from "../town3d/inverloch-players.mjs";
const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-players.mjs");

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
