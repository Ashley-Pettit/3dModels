// The Christmas tree outside The Hub (town3d/inverloch-xmas-tree.mjs) and how the page fetches it (app.html, invXmas): node --test tools/test-inverloch-xmas-tree.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import * as X from "../town3d/inverloch-xmas-tree.mjs";
import { fights } from "./flicker/planes.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), slope = (x, z) => .03 * x - .02 * z;
class Matrix4 { constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; } makeTranslation(x, y, z) { this.elements[12] = x; this.elements[13] = y; this.elements[14] = z; return this; } }
const town = () => { const W = { up: [], walls: new Set(), glow: [] }; W.m = { groundAt: (x, z) => 4 + slope(x, z), addParts: L => { const h = { L, setEmissive: (...a) => W.glow.push(a), remove: () => W.up.splice(W.up.indexOf(h), 1) }; W.up.push(h); return h; } }; W.grid = { polygon: r => { W.walls.add(r); return r; }, remove: r => W.walls.delete(r) }; W.X = X.installXmasTree({ Matrix4 }, {}, W.m, { grid: W.grid }); return W; };

test("it's six metres, slim, inside its fence, on the lawn, and light", () => { for (const small of [false, true]) { const L = X.shapes({ small, ground: slope }); assert.equal(L.length, 2); let top = 0, out = 0, low = 9; for (const { positions: P, normals: N, colors: C } of L) { assert.ok(P.length && P.length === N.length && P.length === C.length && P.length % 9 === 0);
    for (let i = 0; i < P.length; i += 3) { assert.ok(Number.isFinite(P[i] + P[i + 1] + P[i + 2]) && Math.abs(Math.hypot(N[i], N[i + 1], N[i + 2]) - 1) < 1e-3); top = Math.max(top, P[i + 1]); low = Math.min(low, P[i + 1] - slope(P[i], P[i + 2])); out = Math.max(out, Math.hypot(P[i], P[i + 2])); } }
  assert.ok(top > 6 && top <= X.HIGH + .01, `${top} m`); assert.ok(out < X.FENCE * Math.SQRT2 + .1, `${out} m out`); assert.ok(low > -.25 && low < 0, "its feet are in the lawn"); const n = L.reduce((n, q) => n + q.positions.length / 9, 0); assert.ok(n < (small ? 3700 : 7500), `${n} triangles`); }
  for (let y = 1; y < 6; y += .2) assert.ok(X.reach(y) < X.reach(y - .2) && X.reach(y) + .15 < X.FENCE - .05); assert.deepEqual(X.shapes()[0].positions, X.shapes()[0].positions, "the same every time"); });

test("no two flat pieces of it in the same place", () => assert.deepEqual(fights(X.shapes({ ground: slope }).map(q => ({ ...q, matrix: new Matrix4().elements }))), []));

test("its fence is square with the street, clear of the bin, and nothing sends you to stand in it", () => { const R = X.ring(), U = [.99172, .1284]; assert.equal(R.length, 4); for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4], d = [b[0] - a[0], b[1] - a[1]]; assert.ok(Math.abs(Math.hypot(...d) - 2.4) < .01); const along = Math.abs(d[0] * U[0] + d[1] * U[1]) / 2.4; assert.ok(along < .001 || along > .999); }
  const off = (x, z) => Math.max(Math.abs((x - X.AT[0]) * U[0] + (z - X.AT[1]) * U[1]), Math.abs((z - X.AT[1]) * U[0] - (x - X.AT[0]) * U[1])) - X.FENCE; assert.ok(off(-186.5, -367.4) > .3, "the bin");
  const from = app.indexOf("  const INV_NEW = ["), list = app.slice(from, app.indexOf("\n  ];", from)); let n = 0; for (const m of list.matchAll(/", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\],?$/gm)) { n++; assert.ok(off(+m[1], +m[2]) > .5, m[0]); } assert.ok(n > 100); });

test("up, and all of it down again. Not on top of you", () => { const W = town(); assert.equal(W.up.length, 0, "nothing's made till it's wanted"); assert.equal(W.X.setEnabled(false), true);
  assert.equal(W.X.setEnabled(true, { x: X.AT[0] + 1, z: X.AT[1] }), false); assert.equal(W.X.setEnabled(true, { x: X.AT[0] + 3.5, z: X.AT[1], radius: 3 }), false, "nor on your car"); assert.equal(W.up.length + W.walls.size, 0);
  assert.equal(W.X.setEnabled(true, { x: X.AT[0] + 5, z: X.AT[1] }), true); assert.ok(W.X.enabled); assert.equal(W.up.length, 1); assert.equal(W.walls.size, 1); const L = W.up[0].L, wall = [...W.walls][0]; assert.equal(L.length, 2); for (const p of L) assert.deepEqual([...p.matrix.slice(12, 15)], [X.AT[0], 4 + slope(...X.AT), X.AT[1]]); assert.ok(wall.tree && wall.tall && wall.every(([x, z]) => Math.hypot(x - X.AT[0], z - X.AT[1]) < X.FENCE), "the tree stops you, not its fence");
  assert.equal(W.X.setEnabled(true), true); assert.equal(W.up.length, 1, "once"); assert.equal(W.X.setEnabled(false), true); assert.ok(!W.X.enabled); assert.equal(W.up.length + W.walls.size, 0); W.X.frame(1e6, {}); W.X.setEnabled(true); W.X.dispose(); assert.equal(W.up.length + W.walls.size, 0); assert.equal(W.X.setEnabled(true), false); });

test("the page fetches none of it till it's on, and only once", async () => { const source = app.slice(app.indexOf("  function invXmas("), app.indexOf("  function invXmasDay(")), log = [], T = { invStatic: {}, xmasDay: { follow: () => log.push("again") } }; let now = 1e6, fail = false; const tree = { enabled: false, setEnabled(on) { log.push("tree " + on); this.enabled = on; return true; }, frame: () => log.push("frame"), dispose: () => log.push("gone") };
  const env = { BS: { town: T, B: { THREE: {} }, fly: { pos: {} } }, BS_PASSIVE: true, exLoad: {}, performance: { now: () => now }, document: { baseURI: "https://x.test/a/" }, URL, console: { warn: () => log.push("warned") } }, settle = () => new Promise(r => setTimeout(r, 5));
  const P = vm.runInNewContext(source + ";invXmas", env)(T, {}, { assets: "town3d/" }, async base => { log.push("fetched " + base); if (fail) throw new Error("offline"); return { installXmasTree: (three, t, m, o) => { assert.ok(o.small && o.grid === T.invStatic); return tree; } }; });
  assert.equal(P.setEnabled(false), true); P.frame(); assert.deepEqual(log, []); fail = true; assert.equal(P.setEnabled(true), false); await settle(); assert.deepEqual(log.splice(0), ["fetched https://x.test/a/town3d/", "warned"]); assert.equal(P.setEnabled(true), false); await settle(); assert.deepEqual(log, [], "not again for a minute"); fail = false; now += 61e3;
  assert.equal(P.setEnabled(true), false); assert.equal(P.setEnabled(true), false); await settle(); assert.deepEqual(log.splice(0), ["fetched https://x.test/a/town3d/", "again"], "behind the loading screen it goes straight up"); assert.equal(P.setEnabled(true), true); assert.ok(P.enabled); P.frame(); P.dispose(); assert.deepEqual(log, ["tree true", "frame", "gone"]); });

test("the module and the page agree on when it's up", () => { const time = new Function(app.slice(app.indexOf("  const invXmasTime = "), app.indexOf("  function invXmasDay(")) + "return invXmasTime;")(); for (let d = 0; d < 366; d++) for (const h of [0, 11, 13, 23]) { const t = new Date(Date.UTC(2026, 6, 1 + d, h)); assert.equal(X.inSeason(t), time(t), t.toISOString()); } });
