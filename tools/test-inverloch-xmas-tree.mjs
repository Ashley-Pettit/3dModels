// The Christmas tree at The Glade (town3d/inverloch-xmas-tree.mjs) and how the page fetches it (app.html, invXmas): node --test tools/test-inverloch-xmas-tree.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import * as X from "../town3d/inverloch-xmas-tree.mjs";
import { marketSites } from "../town3d/glade-market-data.mjs";
import { fights } from "./flicker/planes.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), slope = (x, z) => .03 * x - .02 * z;
class Matrix4 { constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; } makeTranslation(x, y, z) { this.elements[12] = x; this.elements[13] = y; this.elements[14] = z; return this; } }
const canvas = () => { const said = []; return { width: 0, height: 0, said, getContext: () => new Proxy({}, { get: (t, k) => k === "fillText" ? w => said.push(w) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }) }; };
const town = () => { const W = { up: [], walls: new Set(), glow: [] }; W.m = { groundAt: (x, z) => 4 + slope(x, z), addParts: L => { const h = { L, setEmissive: (...a) => W.glow.push(a), remove: () => W.up.splice(W.up.indexOf(h), 1) }; W.up.push(h); return h; } }; W.grid = { polygon: r => { W.walls.add(r); return r; }, remove: r => W.walls.delete(r) }; W.X = X.installXmasTree({ Matrix4 }, {}, W.m, { grid: W.grid, canvas }); return W; };

test("it's eight metres and a bit, inside its fence, on the lawn, and light", () => { for (const small of [false, true]) { const L = X.shapes({ small, ground: slope }); assert.equal(L.length, 4); let top = 0, out = 0, low = 9; for (const { positions: P, normals: N, colors: C } of L) { assert.ok(P.length && P.length === N.length && P.length === C.length && P.length % 9 === 0);
    for (let i = 0; i < P.length; i += 3) { assert.ok(Number.isFinite(P[i] + P[i + 1] + P[i + 2]) && Math.abs(Math.hypot(N[i], N[i + 1], N[i + 2]) - 1) < 1e-3); top = Math.max(top, P[i + 1]); low = Math.min(low, P[i + 1] - slope(P[i], P[i + 2])); out = Math.max(out, Math.hypot(P[i], P[i + 2])); } }
  assert.ok(top > 8 && top <= X.HIGH + .01, `${top} m`); assert.ok(out < X.FENCE + .1, `${out} m out`); assert.ok(low > -.25 && low < 0, "its feet are in the lawn"); const n = L.reduce((n, q) => n + q.positions.length / 9, 0); assert.ok(n < (small ? 3400 : 5000), `${n} triangles`); }
  // the same every time
  assert.deepEqual(X.shapes()[0].positions, X.shapes()[0].positions); });

test("no two pieces of it in the same place", () => { const L = X.shapes({ ground: slope }).map(q => ({ ...q, matrix: new Matrix4().elements })), b = X.board(slope); assert.deepEqual(fights([...L, { positions: b.positions, matrix: new Matrix4().elements }]), []); });

test("there's room to walk between its fence and every stall on market day", () => { const R = X.ring(); assert.equal(R.length, 8); for (const [x, z] of R) assert.ok(Math.abs(Math.hypot(x - X.AT[0], z - X.AT[1]) - X.FENCE) < 1e-9);
  assert.ok(marketSites.length > 50); for (const [id, x, z, yaw, across] of marketSites) { const c = Math.cos(yaw), s = Math.sin(yaw), w = across / 2, corner = [[-w, -1.5], [w, -1.5], [w, 1.5], [-w, 1.5], [0, 1.5], [0, -1.5]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); for (const [a, b] of corner) assert.ok(Math.hypot(a - X.AT[0], b - X.AT[1]) > X.FENCE + 1.6, `stall ${id} is ${(Math.hypot(a - X.AT[0], b - X.AT[1]) - X.FENCE).toFixed(1)} m off`); } });

test("up, and all of it down again. Not on top of you", () => { const W = town(); assert.equal(W.up.length, 0, "nothing's made till it's wanted"); assert.equal(W.X.setEnabled(false), true);
  assert.equal(W.X.setEnabled(true, { x: X.AT[0] + 2, z: X.AT[1] }), false); assert.equal(W.X.setEnabled(true, { x: X.AT[0] + 5, z: X.AT[1], radius: 3 }), false, "nor on your car"); assert.equal(W.up.length + W.walls.size, 0);
  assert.equal(W.X.setEnabled(true, { x: X.AT[0] + 5, z: X.AT[1] }), true); assert.ok(W.X.enabled); assert.equal(W.up.length, 1); assert.equal(W.walls.size, 1); const L = W.up[0].L; assert.equal(L.length, 5); for (const p of L) assert.deepEqual([...p.matrix.slice(12, 15)], [X.AT[0], 4 + slope(...X.AT), X.AT[1]]);
  assert.deepEqual(L[4].map.said, ["Merry Christmas"]); assert.equal(W.X.setEnabled(true), true); assert.equal(W.up.length, 1, "once");
  assert.equal(W.X.setEnabled(false), true); assert.ok(!W.X.enabled); assert.equal(W.up.length + W.walls.size, 0); assert.equal(L[4].map.width, 0, "its picture's let go of"); W.X.frame(1e6, { x: X.AT[0], z: X.AT[1] }); W.X.setEnabled(true); W.X.dispose(); assert.equal(W.up.length + W.walls.size, 0); assert.equal(W.X.setEnabled(true), false); });

test("its two strings of lights take turns, about once a second, and only when you're near enough to see", () => { const W = town(); W.X.setEnabled(true); W.glow.length = 0; const near = { x: X.AT[0] + 20, z: X.AT[1] }, lit = () => W.glow.splice(0).map(a => a[0] + ":" + a[4]).join(" "); W.X.frame(1000, near); const one = lit(); W.X.frame(1100, near); assert.equal(lit(), ""); W.X.frame(2000, near); const two = lit(); assert.ok(one && two && one !== two); W.X.frame(3000, near); assert.equal(lit(), one); W.X.frame(9000, { x: X.AT[0] + 200, z: X.AT[1] }); assert.equal(lit(), ""); });

test("the page fetches none of it till it's on, and only once", async () => { const source = app.slice(app.indexOf("  function invXmas("), app.indexOf("  function invXmasDay(")), log = [], T = { invStatic: {}, xmasDay: { follow: () => log.push("again") } }; let now = 1e6, fail = false; const tree = { enabled: false, setEnabled(on) { log.push("tree " + on); this.enabled = on; return true; }, frame: () => log.push("frame"), dispose: () => log.push("gone") };
  const env = { BS: { town: T, B: { THREE: {} }, fly: { pos: {} } }, BS_PASSIVE: true, exLoad: {}, performance: { now: () => now }, document: { baseURI: "https://x.test/a/" }, URL, console: { warn: () => log.push("warned") } }, settle = () => new Promise(r => setTimeout(r, 5));
  const P = vm.runInNewContext(source + ";invXmas", env)(T, {}, { assets: "town3d/" }, async base => { log.push("fetched " + base); if (fail) throw new Error("offline"); return { installXmasTree: (three, t, m, o) => { assert.ok(o.small && o.grid === T.invStatic); return tree; } }; });
  assert.equal(P.setEnabled(false), true); P.frame(); assert.deepEqual(log, []); fail = true; assert.equal(P.setEnabled(true), false); await settle(); assert.deepEqual(log.splice(0), ["fetched https://x.test/a/town3d/", "warned"]); assert.equal(P.setEnabled(true), false); await settle(); assert.deepEqual(log, [], "not again for a minute"); fail = false; now += 61e3;
  assert.equal(P.setEnabled(true), false); assert.equal(P.setEnabled(true), false); await settle(); assert.deepEqual(log.splice(0), ["fetched https://x.test/a/town3d/", "again"], "behind the loading screen it goes straight up"); assert.equal(P.setEnabled(true), true); assert.ok(P.enabled); P.frame(); P.dispose(); assert.deepEqual(log, ["tree true", "frame", "gone"]); });
