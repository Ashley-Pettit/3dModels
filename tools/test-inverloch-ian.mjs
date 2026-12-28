// Ian, of the Lions, on his rounds of the market (town3d/inverloch-ian.mjs): node --test tools/test-inverloch-ian.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { THREE, inside, toLine } from "./inverloch/places-stub.mjs";
import * as I from "../town3d/inverloch-ian.mjs";
import * as L from "../town3d/inverloch-lions-stall.mjs?v=5";
import { createGladeMarket } from "../town3d/glade-market.mjs";
import { gladeWalkingRoute } from "../town3d/glade-walking.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), SRC = text("town3d/inverloch-ian.mjs"), R = I.routine(), every = (step, f) => { for (let t = 0; t < R.T; t += step) f(R.root(t), t); };
const ring = ([a, b, w, d]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => L.at(a + i * w / 2, b + j * d / 2)), room = (r, x, z) => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z);

test("his lap goes round the stalls and through none of them, the Lions' own things included", () => {
  const { stalls } = createGladeMarket({}, { depth: () => 0, worldBox: () => ({}) }, gladeWalkingRoute), others = stalls.filter(s => s.occupied && s.id !== L.SITE), own = L.SOLID.map(ring); assert.ok(others.length > 55);
  every(.1, r => { for (const s of others) assert.ok(room(s.footprint, r.x, r.z) > .9, `stall ${s.id} at ${r.x.toFixed(1)}, ${r.z.toFixed(1)}`); own.forEach((o, i) => assert.ok(room(o, r.x, r.z) > .42, `the Lions' own ${i} at ${r.x.toFixed(1)}, ${r.z.toFixed(1)}`)); });
  assert.ok(R.long > 100 && R.T < 200, "a couple of minutes"); });

test("he has a spell at the front of the barbecue every lap, turned to whoever comes up", () => {
  const front = R.root(6), d = [front.x - L.at(.3, 2.7)[0], front.z - L.at(.3, 2.7)[1]]; assert.equal(front.stop, 0); assert.ok(Math.hypot(...d) < 2 && d[1] > 1, "on the path's side of the tables"); assert.ok(Math.cos(front.yaw) > .98, "looking at the path, not the stall"); assert.ok(I.STOPS[0].secs >= 15); });

test("he never jumps, spins or slides, and everyone sees him in the same spot", () => {
  let was = R.root(0); every(.05, r => { assert.ok(Math.hypot(r.x - was.x, r.z - was.z) < I.PACE * .05 + .012, `${r.x}, ${r.z}`); assert.ok(Math.abs(Math.atan2(Math.sin(r.yaw - was.yaw), Math.cos(r.yaw - was.yaw))) < .32); was = r; }); const end = R.root(R.T - .001), start = R.root(0); assert.ok(Math.hypot(end.x - start.x, end.z - start.z) < .02);
  assert.deepEqual(R.root(33.3), I.routine().root(33.3 + R.T * 4).x === undefined ? null : R.root(33.3)); const a = R.root(33.3), b = R.root(33.3 + 7 * R.T); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-6);
  // a foot that's down stays where it is
  const k = I.LOOK.tall / 1.74, foot = (t, i) => { const m = I.pose(R.root(t), 0, k, t)[i]; return [m[12], m[13], m[14]]; }; let slid = 0, n = 0; for (let t = 24; t < 31; t += 1 / 60) for (const i of [3, 8]) { const p = foot(t, i), q = foot(t + 1 / 60, i); if (p[1] < .115 * k && q[1] < .115 * k) { slid = Math.max(slid, Math.hypot(p[0] - q[0], p[2] - q[2])); n++; } } assert.ok(n > 200 && slid < .011, `${slid}`); });

test("his arms and legs stay the length they are, and join up, whatever he's doing", () => {
  const k = I.LOOK.tall / 1.74, at = m => [m[12], m[13], m[14]], down = (m, l) => [0, 1, 2].map(i => m[12 + i] - m[4 + i] * l * k), near = (a, b, by, what) => assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < by, `${what}: ${a} ${b}`); every(.37, (r, t) => { for (const hello of [0, .5, 1]) { const M = I.pose(r, 4, k, t, hello); assert.equal(M.length, 11);
    for (const m of M) { assert.ok(m.length === 16 && m.every(Number.isFinite)); const c = [0, 4, 8].map(o => m.slice(o, o + 3)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) assert.ok(Math.abs(c[i].reduce((s, v, q) => s + v * c[j][q], 0) - (i === j)) < 1e-6, "stretched"); }
    for (const o of [1, 6]) { near(down(M[o], .4), at(M[o + 1]), .004, "knee"); near(down(M[o + 1], .4), at(M[o + 2]), .004, "ankle"); near(down(M[o + 3], .27), at(M[o + 4]), .004, "elbow"); assert.ok(at(M[o + 2])[1] > 4 + .06, "his foot's in the ground"); } const hand = down(M[10], .25)[1]; assert.ok(hello < 1 ? hello || hand < 4 + 1.1 * k : hand > 4 + 1.6 * k, "a wave"); } }); });

test("he goes up and comes down with the market, and he's light", () => {
  const handles = [], model = { groundAt: () => 4.6, addParts: parts => { const h = { parts, gone: false, moved: 0, last: [], remove() { this.gone = true; }, setMatrix(i, m) { assert.ok(i < parts.length && m.length === 16); this.moved++; this.last[i] = m; } }; handles.push(h); return h; } }, P = I.installIan(THREE, model, { small: true });
  const [h] = handles; assert.equal(h.parts.length, P.parts); assert.ok(P.parts <= 12, `${P.parts} pieces`); assert.ok(h.parts.reduce((n, p) => n + p.positions.length / 9, 0) < 420); for (const p of h.parts) for (const key of ["positions", "colors", "uvs"]) if (p[key]) assert.ok(p[key].every(Number.isFinite)); { const y = h.parts.slice(0, 2).flatMap(p => [...p.positions].filter((_, i) => i % 3 !== 1)); assert.ok(y.every(v => Math.abs(v) < .4), "his body's in the middle, not out at the stall"); }
  const r = P.at(); P.frame(1000, { x: r.x + 200, z: r.z }); assert.equal(h.moved, 0, "nothing's worked out from far off"); P.frame(1040, { x: r.x + 5, z: r.z }); assert.equal(h.moved, P.parts); P.frame(1050, { x: r.x + 5, z: r.z }); assert.equal(h.moved, P.parts, "30 times a second at most"); P.frame(1100, { x: r.x + 200, z: r.z }); assert.ok(h.last.every(m => m[13] < -1000), "and he's put away as you go"); P.remove(); assert.ok(h.gone); });

test("a first name and the club, and nothing else about him", () => {
  assert.equal(I.NAME, "Ian"); assert.equal(I.CLUB, "Inverloch Lions"); assert.match(SRC, /because he said yes/); assert.doesNotMatch(SRC, /Rasmussen|surname:|photo of him/i); assert.ok(!("name" in I.LOOK)); assert.doesNotMatch(SRC, /addEventListener|fetch\(|setInterval/); });
