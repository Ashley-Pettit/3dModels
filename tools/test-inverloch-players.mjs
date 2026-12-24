// Footy on the oval and netball on the court: node --test tools/test-inverloch-players.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURT, JOBS, OVAL, PLANE, SHAPES, WATCH, allowed, court, footy, netball, oval, strokes } from "../town3d/inverloch-players.mjs";
const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-players.mjs");

test("the oval is the one the model draws", () => { const n = JSON.parse(text("town3d/town.json")).pitches.find(p => p.s === "australian_football").p, r = []; for (let i = 0; i < n.length; i += 2) r.push([n[i] / 10, n[i + 1] / 10]);
  const x = r.reduce((s, q) => s + q[0], 0) / r.length, z = r.reduce((s, q) => s + q[1], 0) / r.length; assert.ok(Math.hypot(x - OVAL.x, z - OVAL.z) < .01); const far = k => Math.max(...r.map(q => Math.abs(oval.in(...q)[k]))) - 5; assert.ok(Math.abs(far(0) - OVAL.a) < .05 && Math.abs(far(1) - OVAL.b) < .05); });

test("ten minutes of footy: nobody over the line, on top of each other or in the plane, and the ball never gets stuck", () => { const g = footy(), pl = oval.in(PLANE.x, PLANE.z); assert.equal(g.P.length, 36); let still = 0, worst = 0; const had = new Set();
  for (let i = 0; i < 18000; i++) { g.step(1 / 30); if (g.ball.by) { had.add(g.P.indexOf(g.ball.by)); still = 0; } else worst = Math.max(worst, ++still); for (const p of g.P) { assert.ok(Math.hypot(p.a / OVAL.a, p.b / OVAL.b) < 1); assert.ok(Math.hypot(p.a - pl[0], p.b - pl[1]) > PLANE.r - 1.5); } }
  assert.ok(g.goals > 3, g.goals); assert.ok(had.size > 8, had.size); assert.ok(worst < 30 * 25, `${worst / 30} s with nobody holding it`); });

test("ten minutes of netball: everyone keeps to where their position may go, and goals go in", () => { const g = netball(); assert.deepEqual(g.P.slice(0, 7).map(p => p.job), JOBS); let still = 0, worst = 0;
  for (let i = 0; i < 18000; i++) { g.step(1 / 30); if (g.ball.by) still = 0; else worst = Math.max(worst, ++still); for (const p of g.P) { const [u, w] = allowed(p.job, p.a, p.b * p.s); assert.ok(Math.hypot(u - p.a, w - p.b * p.s) < 1, `${p.job} at ${p.a}, ${p.b}`); assert.ok(Math.abs(p.a) < COURT.a + .6 && Math.abs(p.b) < COURT.b + .6); } }
  assert.ok(g.goals > 10, g.goals); assert.ok(worst < 30 * 15, `${worst / 30} s with nobody holding it`); });

test("low memory: small whole shapes, no pictures, nothing fetched or listened for", () => { let bytes = 0; for (const [name, make] of Object.entries(SHAPES)) { const S = make(); assert.ok(S.pos.every(Number.isFinite), name); assert.equal(S.pos.length, S.nor.length); assert.equal(S.col.length * 3, S.pos.length); assert.ok(Math.max(...S.idx) < S.pos.length / 3); bytes += S.pos.length * 12 + S.idx.length * 2; }
  assert.ok(bytes < 130000, bytes); assert.ok(2 * JOBS.reduce((n, j) => n + strokes(j).length, 0) < 320); assert.doesNotMatch(src, /Texture|createElement|fetch\(|addEventListener/); });

test("the watchers stand off both grounds, and the page puts it all in", () => { for (const s of WATCH) if (s.length === 2) assert.ok(Math.abs(s[0]) > COURT.a + .5); const [u, v] = court.in(...court.out(3, -4)); assert.ok(Math.abs(u - 3) < 1e-9 && Math.abs(v + 4) < 1e-9);
  assert.match(app, /inverloch-players\.mjs\?v=\d+/); assert.match(app, /asset\.installPlayers\(T, m\)/); assert.match(app, /T\.players\?\.frame\(\)/); });
