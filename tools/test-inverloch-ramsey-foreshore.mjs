// The gravel car park near 18A Ramsey Boulevard and the bush round it (town3d/inverloch-ramsey-foreshore.mjs), on the town's own land: node --test tools/test-inverloch-ramsey-foreshore.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as F from "../town3d/inverloch-ramsey-foreshore.mjs?v=1";
import * as S from "../town3d/inverloch-info-shelter.mjs?v=1";
import { SPOTS } from "../town3d/inverloch-animals.mjs?v=5";
import { fights } from "./flicker/planes.mjs";
const LEND = { lend: ["ripple", "gladeBush", "infoShelter"] }, BOTH = [false, true].map(small => ({ small, ...place(["foreshore"], { small, ...LEND }) })), say = p => p.map(v => v.toFixed(1)).join(", ");
const ARMS = [[[-189.6, -133.6], [-181.4, -127], [-180, -120], [-182.6, -112.6], [-187.8, -106.4], [-193, -100.4], [-197.2, -94], [-201.2, -86.4], [-205, -79.4], [-208, -74.6]], [[-183, -130], [-174, -127.6], [-165, -128.8], [-157, -131.4], [-149, -134.6], [-141.6, -138], [-133, -139.4]]];

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH, place(["foreshore"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 20000, `${a} triangles`); assert.ok(b < a * .76, `${b} on a phone, ${a} on a computer`); });

test("you can drive both arms of the gravel, walk the shared path, and take the grass track up between the posts", () => {
  const TRACK = [[-164, -140], [-163.68, -143.1], [-161.6, -148], [-157.6, -154.4], [-152.6, -161.2], [-148.4, -168], [-146.4, -174]];
  for (const { small, room } of BOTH) { for (const A of ARMS) for (const p of along(A, .5)) { assert.ok(room(...p) > 1.4, `a car won't fit at ${say(p)}: ${room(...p).toFixed(2)} m`); assert.ok(inside(F.GRAVEL, ...p), `off the gravel at ${say(p)}`); }
    for (const p of along(F.PATH, .4)) assert.ok(room(...p) > 1, `the path at ${say(p)}: ${room(...p).toFixed(2)} m${small ? " on a phone" : ""}`); for (const p of along(TRACK, .2)) assert.ok(room(...p) > .42, `the track at ${say(p)}: ${room(...p).toFixed(2)} m`); } });

test("the bush, the trunks and the logs stop you, and the bush joins the information shelter's", () => {
  for (const { room } of BOTH) { for (const [n, R] of Object.entries(F.BUSH)) for (const p of along([...R, R[0]], .5)) { if (n === "sea" && (p[0] > -122.4 || p[0] < -188 && p[1] > -64)) continue; assert.ok(room(...p) < 1.05, `${n}: a gap at ${say(p)}, ${room(...p).toFixed(2)} m`); } for (const p of [F.TRUNK, F.GUM, F.BANKSIA, F.POLE, ...F.CYPRESS, ...F.POSTS]) assert.equal(room(...p), 0, say(p)); for (const p of along(F.LOGS, .4)) assert.ok(room(...p) < .1, say(p)); }
  for (const p of S.BUSH.west.filter(p => p[0] < -121)) assert.ok(inside(F.BUSH.sea, ...p) || toLine([...F.BUSH.sea, F.BUSH.sea[0]], ...p) < .6, `${say(p)} leaves a gap`); });

test("nobody and nothing of the town's is left standing in the bush, and the made-up power pole among the cars is gone", () => {
  const ll = (x, z) => [-38.637 - z / 111008.5, 145.73000000000002 + x / 87072], out = (x, z) => { const q = ll(x, z); return F.clearings.some(c => inside(c.latLon, ...q)); };
  for (const [n, R] of Object.entries(F.BUSH)) for (const p of along([...R, R[0]], 3)) assert.ok(out(p[0] + (R.reduce((s, q) => s + q[0], 0) / R.length - p[0]) * .08, p[1] + (R.reduce((s, q) => s + q[1], 0) / R.length - p[1]) * .08), `${n}: the model's own trees stay at ${say(p)}`);
  assert.ok(out(-202.1, -118.4)); for (const p of [[-174, -157.5], [-105.3, -135.2], [-127.6, -164.8], [-213.4, -65.8]]) assert.ok(!out(...p), `${say(p)} is somebody else's`);
  // (the model takes convex rings)
  for (const { latLon: R } of F.clearings) { let sign = 0; R.forEach((a, i) => { const b = R[(i + 1) % R.length], c = R[(i + 2) % R.length], k = Math.sign(((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) * 1e12 | 0); if (!k) return; sign ||= k; assert.equal(k, sign, "convex"); }); }
  for (const k of ["gulls", "wombats"]) for (const [x, z, r] of SPOTS[k]) for (const [n, R] of Object.entries(F.BUSH)) assert.ok(!inside(R, x, z) && toLine([...R, R[0]], x, z) > r, `${k} at ${x}, ${z} are in the bush (${n})`); for (const [x, z] of SPOTS.koalas) assert.ok(!out(x, z), `the koala's gum at ${x}, ${z}`);
  assert.ok(F.noPeople(-170, -90) && F.noPeople(-172, -150) && !F.noPeople(-180, -118) && !F.noPeople(...F.PATH[5])); });
