// The middle of the roundabout at Williams Street and Bayview Avenue (town3d/inverloch-bayview-middle.mjs): node --test tools/test-inverloch-bayview-middle.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as M from "../town3d/inverloch-bayview-middle.mjs?v=1";
import * as B from "../town3d/inverloch-bayview-ring.mjs?v=4";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { fights } from "./flicker/planes.mjs";
const town = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url), "utf8")), BOTH = [false, true].map(small => place(["bayviewMiddle"], { small })), loop = r => [...r, r[0]], out = ([x, z]) => Math.hypot(x - M.MID[0], z - M.MID[1]);

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["bayviewMiddle"], { land: LANDS.Medium }), place(["bpCorner", "bayviewRing", "bayviewMiddle"], { lend: ["reserveWayIn"] })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts), []); }
  const [a, b] = BOTH.map(q => q.made.triangles); assert.ok(a < 5000, `${a} triangles`); assert.ok(b < a * .8, `${b} on a phone, ${a} on a computer`); });

test("the gravel's four quarters and the cross fill the middle, with no gap and nothing laid twice", () => {
  for (const n of [3, 5]) { const C = M.cross(n), G = [0, 1, 2, 3].map(k => M.quarter(k, n)); for (let r = .1; r < M.IN - .06; r += .13) for (let a = 0; a < 6.28; a += .05) { const p = M.at(r, a), k = [C, ...G].filter(R => inside(R, ...p)).length; if ([C, ...G].every(R => toLine(loop(R), ...p) > .01)) assert.equal(k, 1, `${k} at ${r.toFixed(2)} m, ${a.toFixed(2)}`); } } });

test("the posts stand on the bluestone and the shrubs on the gravel, clear of each other and of the kerb", () => {
  const C = M.cross(5); assert.equal(M.POSTS.length, 16); for (const p of M.POSTS) assert.ok(inside(C, ...p) && toLine(loop(C), ...p) > .4);
  for (const [e, s, r, h, kind] of M.SHRUBS) { const p = [M.MID[0] + e, M.MID[1] + s]; assert.ok(!inside(C, ...p), `the ${kind} one at ${e}, ${s} grows in the paving`); assert.ok(out(p) + r * .7 < M.IN + .1, `the ${kind} one at ${e}, ${s} is over the concrete`); assert.ok(h < 1.3); for (const q of M.POSTS) assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) > .3 + r * .6, `the ${kind} one at ${e}, ${s} is in a post`); } });

test("the cars go round it, and you can step up on it and walk across", () => {
  for (const r of town.roads) { if (r[0] > 4) continue; const pts = Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]); if (pts.some(p => out(p) < 40)) assert.ok(toLine(pts, ...M.MID) - M.RIM > 1.9, `a lane's middle is ${(toLine(pts, ...M.MID) - M.RIM).toFixed(2)} m off its kerb`); }
  for (const { room, floor, land } of BOTH) { for (let u = -7.5; u <= 7.5; u += .1) { const p = [M.at(0, 0)[0] + Math.cos(.166) * u - Math.sin(.166) * .62 * -1, M.at(0, 0)[1] + Math.sin(.166) * u + Math.cos(.166) * .62 * -1]; assert.ok(room(...p) > .25, `${room(...p).toFixed(2)} m to spare ${u.toFixed(1)} m along the paving`); const up = floor(...p) - land(...p); assert.ok(out(p) > M.RIM || (up > .39 && up < .48), `${up}`); } } });

test("nothing else draws a middle there: not the model, not the page", () => { assert.ok(list.ownIslands(...M.MID)); assert.deepEqual(M.MID, B.MID); assert.ok(list.noPeople(...M.at(4, 1))); });
