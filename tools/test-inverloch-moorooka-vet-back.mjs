// The back of the vet and the car park beside it (town3d/moorooka-vet-back.mjs): that it draws, fits its budget, takes the place of the right things, doesn't flicker, and that you can
// walk and drive in off Durack Street, all the way round and out again, on a floor with no steps in it.
// Run: node --test tools/test-inverloch-moorooka-vet-back.mjs (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import v8 from "node:v8";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";

// a canvas that takes any drawing and does nothing with it: the shapes and the pictures' sizes are what's checked here
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? s => ({ width: String(s).length * 5 }) : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 8, height: 8, getContext() { return (ctx.canvas = this, ctx); } }) };
const file = f => new URL(`../${f}`, import.meta.url), app = readFileSync(file("app.html"), "utf8"), src = readFileSync(file("town3d/moorooka-vet-back.mjs"), "utf8"), town = JSON.parse(readFileSync(file("town3d/moorooka/town.json"), "utf8"));
const { KIT } = await import("../town3d/moorooka-strip.mjs"), M = await import("../town3d/moorooka-vet-back.mjs");
// the ground there, near enough: it falls to the west, 6 cm a metre (the survey's, to within 0.15 m)
let sharper = 0;
const groundAt = (x, z) => { const [a, o] = M.off(x, z); return 35.72 + 0.0615 * o - 0.004 * a + 0.04 * Math.sin(a / 5) * Math.sin(o / 6) + sharper; };
// (the page's THREE cuts the roofs into triangles; here, an ear cutter of a few lines)
const THREE = { Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: P => { const I = P.map((_, i) => i), S = Math.sign(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p.x * q.y - q.x * p.y; }, 0)), X = (a, b, c) => ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) * S, out = [];
  for (let n = 0; I.length > 2 && n < 99; n++) for (let i = 0; i < I.length; i++) { const a = I.at(i - 1), b = I[i], c = I[(i + 1) % I.length]; if (X(P[a], P[b], P[c]) <= 1e-9 || I.some(k => ![a, b, c].includes(k) && X(P[a], P[b], P[k]) > 0 && X(P[b], P[c], P[k]) > 0 && X(P[c], P[a], P[k]) > 0)) continue; out.push([a, b, c]); I.splice(i, 1); break; } return out; } } };
let parts = [], added = 0; const Q = M.install({}, { groundAt, addParts: p => (parts = p, added++, { remove() { added--; } }) }, { THREE, kit: KIT }), walls = []; Q.walls({ polygon: p => walls.push(p) });
const ints = b => { const u = Buffer.from(b, "base64"); return new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };

test("it draws, in numbers that are all numbers, inside its budget, and all of it on its own lot", () => { assert.equal(added, 1); assert.equal(parts.length, 2, "one mesh and one picture");
  for (const p of parts) for (const k of ["positions", "normals", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k);
  const n = parts.reduce((t, p) => t + p.positions.length / 9, 0); assert.ok(n > 5000 && n < 11000, `${n} triangles`); for (const p of parts) if (p.map) assert.ok(p.map.width * p.map.height <= 1024 * 512, `${p.map.width} x ${p.map.height}`);
  for (const p of parts) for (let i = 0; i < p.positions.length; i += 3) { const [a, o] = M.off(p.positions[i], p.positions[i + 2]); assert.ok(a > -13 && a < 45.5 && o > -53 && o < 3 && p.positions[i + 1] > 30 && p.positions[i + 1] < 46, `a corner far from the place: ${a.toFixed(1)}, ${o.toFixed(1)}`); } });

test("no two surfaces share a spot", () => assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${M.off(f.at[0], f.at[2]).map(v => v.toFixed(1))}, ${f.at[1]} m up: ${f.of.join(" and ")}`), []));

test("it takes the place of the childcare centre's box and what's left of the old back fence, and nothing else", () => {
  const B = ints(town.buildings), mids = []; for (let i = 0; i < B.length;) { const n = B[i]; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += B[i + 7 + k * 2]; z += B[i + 8 + k * 2]; } if (n) mids.push([x / n / 10, z / n / 10]); i += 7 + 2 * n; } assert.equal(mids.filter(q => M.gone(...q)).length, 1);
  const F = ints(town.fences); let fences = 0; for (let i = 0; i + 3 < F.length; i += 4) fences += M.ownFence((F[i] + F[i + 2]) / 20, (F[i + 1] + F[i + 3]) / 20); assert.equal(fences, M.FENCES.length); });

const ground = (a, o) => groundAt(...M.on(a, o)), stand = (a, o) => Q.floor(...M.on(a, o), ground(a, o));
const along = (P, step, f) => { for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = Math.ceil(l / step); for (let k = i ? 1 : 0; k <= n; k++) f(P[i][0] + (P[i + 1][0] - P[i][0]) * k / n, P[i][1] + (P[i + 1][1] - P[i][1]) * k / n, Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])); } };
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
const solid = walls.map(P => P.map(q => M.off(...q)));  // (in the vet's own numbers, as everything below is)
// in off the street, up the driveway, along the back, round into the lane beside the vet and to its end; and out through the empty bays
const IN = [[-14, -44], [-8, -41.6], [-2.5, -39.6], [2.5, -37], [7, -35.6], [13.5, -35], [16, -31.5], [15, -26], [11, -24.7], [1.8, -24.7]], OUT = [[11, -24.7], [7.3, -27], [7, -32], [3.6, -36.2], [-2.5, -39.8], [-8, -41.6], [-14, -44]];

test("the floor has no steps in it, in and out in a car and round on foot", () => {
  for (const [name, P, most] of [["in", IN, 0.05], ["out", OUT, 0.05], ["from the footpath into the lane", [[-6.6, -17.9], [-2, -17.9], [5, -17.8], [5, -24]], 0.03], ["to the vet's back door", [[-5.1, -10.5], [-2.4, -10.5]], 0.05]]) { let was = null; along(P, 0.1, (a, o) => { const y = stand(a, o); if (was != null) assert.ok(Math.abs(y - was) < most, `${name}: a step of ${(y - was).toFixed(2)} at ${a.toFixed(1)}, ${o.toFixed(1)}`); was = y; }); }
  // the concrete is clear of the ground all over, and never far over it by the vet
  for (let a = -1; a < 24; a += 1) for (let o = a > 17 ? -13 : -16.6; o > -36; o -= 1) assert.ok(stand(a, o) > ground(a, o) + 0.03, `the ground's through it at ${a}, ${o}`); assert.ok(stand(0, -17.5) - ground(0, -17.5) < 0.3); assert.equal(Q.floor(0, 0, 12), 12, "nothing anywhere else"); });

test("a car fits all the way in and out, with room over it, and you can't walk through what's solid", () => {
  const car = (a, o, h) => { for (const [f, s] of [[2.25, 1], [2.25, -1], [0, 1], [0, -1], [-2.25, 1], [-2.25, -1], [2.25, 0], [-2.25, 0]]) { const x = a + Math.cos(h) * f - Math.sin(h) * s, y = o + Math.sin(h) * f + Math.cos(h) * s; const i = solid.findIndex(P => inside(P, x, y)); if (i >= 0) return `${x.toFixed(1)}, ${y.toFixed(1)}`; } return null; };
  for (const P of [IN, OUT]) along(P, 0.25, (a, o, h) => { const hit = car(a, o, h); assert.equal(hit, null, `a car at ${a.toFixed(1)}, ${o.toFixed(1)} is in a wall at ${hit}`); });
  assert.ok(walls.every(P => P.length > 2 && P.flat().every(Number.isFinite))); for (const [a, o] of [[-1.1, -14.2], [-2.13, -12.5], [5, -16.2], [-2.1, -19.9], [-1.5, -19.4], [-2, -20.8], [-1.8, -23.5], [-1.2, -22], [3.65, -27.75], [6.15, -20], [12.6, -19.5], [12.6, -28.4], [-2.2, -32.6], [1.7, -41.5], [8, -40], [24.4, -25], [22, -37.8], [20, -12], [16.35, -13], [20, -5], [38, -25], [0, -48.04]]) assert.ok(solid.some(P => inside(P, a, o)), `${a}, ${o} should be shut`); });

test("the view from behind a car stays under the building, and out of its rooms", () => {
  const spot = (a, o, y) => { const [x, z] = M.on(a, o); return { x, z, y: y ?? stand(a, o) }; }, lid = (a, o, car) => Q.lid(...M.on(a, o), car), rooms = solid.filter(P => Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) > 40); assert.equal(rooms.length, 3, "the garage, and the ground floor in front in two");
  // (stepped in from 8 m back, as the app does it)
  for (const P of [IN, OUT, [[5, -19.3], [5.1, -19.3]], [[5, -19.3], [5, -19.4]], [[21, -18], [20.9, -18]], [[21, -34], [21, -33.9]]]) along(P, 0.25, (a, o, h) => { const car = spot(a, o), at = d => [a - Math.cos(h) * d, o - Math.sin(h) * d], shut = d => lid(...at(d), car) === -Infinity; let d = 8; while (d > 2.5 && [1, 0.8, 0.55, 0.3].some(f => shut(d * f))) d -= 1.25;
    const q = at(d), y = lid(...q, car); if (d > 2.5) assert.ok(!rooms.some(P => inside(P, ...q)), `the view of a car at ${a.toFixed(1)}, ${o.toFixed(1)} is in a room`); if (d > 2.5 && q[0] > -2 && q[0] < 24 && q[1] > -36 && q[1] < -19) assert.ok(y < 36.7 && y > car.y + 1.5, `the view of a car at ${a.toFixed(1)}, ${o.toFixed(1)} is at ${y}`); });
  // (out of a bay by the vet, the view's still out in the lane and higher: it sees the car under the deck's edge)
  for (let o = -20; o > -25; o -= 0.5) { const car = spot(5, o), at = o + 7; if (at < -18.7) continue; const y = lid(5, Math.min(at, -15.8), car), t = (-18.7 - o) / (Math.min(at, -15.8) - o); assert.ok(car.y + 1 + (y - car.y - 1) * t < 36.9, `a car at ${o} is hidden from a view at ${y}`); }
  assert.equal(lid(5, -12, spot(5, -19)), -Infinity, "in the vet's back rooms"); assert.equal(lid(20, -40, spot(20, -34)), -Infinity, "through the back wall"); assert.equal(lid(-2, -22, spot(3, -26)), -Infinity, "in under the stair");
  for (const [q, car, what] of [[[-14, -36], spot(-14, -44), "on Durack Street"], [[5, -5], spot(5, 3), "out the front"], [[8, -30], spot(8, -38, 45), "up in the air"], [[60, -30], spot(60, -38), "somewhere else"]]) assert.equal(lid(...q, car), null, what); });

test("the app loads it, before the clean-up that goes last, and nothing runs while you play", () => { assert.match(app, /"moorooka-vet-back\.mjs\?v=\d+"/); assert.ok(app.indexOf('"moorooka-vet-back.mjs') < app.indexOf('"moorooka-tidy.mjs')); assert.match(app, /q\.lid\(x, z, o\)/);
  assert.doesNotMatch(src, /addEventListener|setInterval|setTimeout|requestAnimationFrame|fetch\(|new Image|\.(png|jpe?g|webp)"/); });

test("it's drawn again only when the ground under it has changed, as when a computer gets its sharper ground, and it goes when it's told to", () => { const was = parts; Q.swapped(); assert.equal(parts, was); sharper = 0.2; Q.swapped(); assert.notEqual(parts, was); assert.equal(added, 1, "the old one's gone"); assert.ok(stand(5, -17.5) > ground(5, -17.5) + 0.03, "and the concrete's clear of it"); sharper = 0; Q.swapped(); Q.remove(); assert.equal(added, 0); });

test("a town that's closed can go: nothing in this file holds on to it", async () => { v8.setFlagsFromString("--expose-gc"); const gc = vm.runInNewContext("gc"), town = (() => { const m = { groundAt: (x, z) => groundAt(x, z), addParts: () => ({ remove() {} }), big: new Float64Array(1000) }; assert.ok(M.install({}, m, { THREE, kit: KIT })); return new WeakRef(m); })();
  for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r, 5)); gc(); } assert.equal(town.deref(), undefined); });
