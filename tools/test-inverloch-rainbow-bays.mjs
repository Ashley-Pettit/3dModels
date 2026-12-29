// The parking bays on Ramsey Boulevard beside Rainbow Park, the footpath along them and the trees past them (town3d/inverloch-rainbow-bays.mjs, and "Rainbow Park bays" in inverloch-lots.mjs), on the town's own land.
// Run with node --test tools/test-inverloch-rainbow-bays.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import { LOTS } from "../town3d/inverloch-lots.mjs";
import * as S from "../town3d/inverloch-rainbow-bays.mjs?v=2";
import * as B from "../town3d/inverloch-bbq-shed.mjs?v=7";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = text("app.html"), say = p => p.slice(0, 2).map(v => v.toFixed(1)).join(", "), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), LEND = { lend: ["ripple", "gladeBush"] };
const LOT = LOTS.find(l => l.name === "Rainbow Park bays"), ROW = LOT.rows[0], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], OUTLINE = LOT.ring.map(p => p.slice(0, 2)), BOTH = [false, true].map(small => ({ small, on: small ? " on a phone" : "", ...place(["bbqShed", "rainbowBays"], { small, lend: ["ripple", "gladeBush", "rainbow"] }) }));
const walks = JSON.parse(text("town3d/inverloch-walks.json")).lines.map(l => { let x = l[2], z = l[3]; const p = [[x / 10, z / 10]]; for (let i = 4; i < l.length; i += 2) p.push([(x += l[i]) / 10, (z += l[i + 1]) / 10]); return p; });

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  const own = [false, true].map(small => place(["rainbowBays"], { small, ...LEND }));
  for (const { parts } of [...own, place(["rainbowBays"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = own.map(q => q.made.triangles); assert.ok(a < 2600, `${a} triangles`); assert.ok(b < a * .8, `${b} on a phone, ${a} on a computer`); });

test("the bays' lines, the kerb and the path are where the aerial has them", () => {
  assert.equal(ROW.n, 11); assert.equal(LOT.rise, .05);
  // (the street end of the first, fourth, eighth and last of the twelve lines, and the kerb end of the first, the sixth, and the eleventh)
  for (const [i, p] of [[0, [-128.9, -218.8]], [3, [-134.3, -210.9]], [7, [-141.6, -200.3]], [11, [-148.9, -189.6]]]) assert.ok(far(mix(...ROW.b, i / 11), p) < .85, `line ${i + 1} starts at ${say(mix(...ROW.b, i / 11))}, not ${p}`);
  for (const [i, p] of [[0, [-126.4, -213.7]], [5, [-135.3, -200.4]], [10, [-144.3, -187.3]]]) assert.ok(toLine([-.25, 1].map(t => mix(mix(...ROW.a, i / 11), mix(...ROW.b, i / 11), t)), ...p) < .35, `line ${i + 1} is off ${p}`);
  for (const [p, o] of [[[-124.7, -215.8], 10.4], [[-146.2, -185.3], 10.7], [[-143.4, -183.9], 13.8], [[-132.1, -200.3], 13.4], [[-125.7, -209.5], 13.2]]) { const q = S.from(...p)[1]; assert.ok(Math.abs(q - o) < .1); assert.ok(Math.min(Math.abs(q - 10.65), Math.abs(q - S.FAR)) < .6, `${p}: ${q.toFixed(2)} m out`); } });

test("the path runs from the shed's to the two posts with no step in it, along the back of the kerb and clear of the cars and the fence", () => {
  for (const { room, floor, on } of BOTH) { let y = null; for (const p of along([[-119.6, -223.6], [-121.9, -217.4], ...S.MIDDLE, S.at(44.2, 13.4)], .1)) { assert.ok(room(...p) > .5, `${room(...p).toFixed(2)} m at ${say(p)}${on}`); const h = floor(...p); if (y != null) assert.ok(Math.abs(h - y) < .06, `a step of ${(h - y).toFixed(2)} m at ${say(p)}${on}`); y = h; }
    for (const p of [...S.POSTS, S.POLE, S.at(S.GUM[0], S.GUM[1])]) assert.ok(room(...p) < .1, `you'd walk through ${say(p)}${on}`); }
  for (const p of along([S.at(1, S.EDGE + .05), S.at(41, S.EDGE + .05)], .5)) { assert.ok(!inside(OUTLINE, ...p), `the path's on the asphalt at ${say(p)}`); assert.ok(toLine([...OUTLINE, OUTLINE[0]], ...p) < .35, `there's a gap to the kerb at ${say(p)}`); }
  for (const p of along([S.at(4, S.FAR), S.at(37, S.FAR)], .5)) assert.ok(toLine(B.FENCE.run, ...p) > 1.5, `the path's at the fence at ${say(p)}`); for (const p of B.FOOTPATH) assert.ok(!inside(S.PATH.map((q, i, L) => mix(q, L.reduce((s, r) => [s[0] + r[0] / 4, s[1] + r[1] / 4], [0, 0]), .002)), ...p), `the shed's path lies on this one at ${say(p)}`); });

test("the cars are in the bays, and the town's own pole and the car at the kerb are out of them", () => {
  assert.ok(ROW.cars.length >= 5 && ROW.cars.every(i => i >= 0 && i < 11)); assert.ok(app.includes("[-154.08,-186.3],")); const cut = LOT.clear.some(r => inside(r, -146.24, -195.24)); assert.ok(cut, "the model would stand its pole in the bays");
  for (const p of [...S.POSTS, S.POLE, ...S.CLUMP.map(q => S.at(q[0], q[1])), S.at(S.GUM[0], S.GUM[1])]) assert.ok(!inside(OUTLINE, ...p) && S.from(...p)[1] > 5.2, `${say(p)} is on the asphalt`); });

test("people walk along it, not over the bays or through the trees", () => {
  for (const p of along(S.MIDDLE, 1)) assert.ok(Math.min(...walks.map(l => toLine(l, ...p))) < .9, `nobody's on it at ${say(p)}`); for (const p of along(S.MIDDLE, .5)) assert.ok(!S.noPeople(...p) && !B.noPeople(...p), say(p));
  for (const l of walks) for (const p of along(l, .5)) { const [s, o] = S.from(...p); if (s < -2 || s > 55 || o < 4 || o > 20) continue; assert.ok(!inside(OUTLINE, ...p), `over the bays at ${say(p)}`); for (const { room, on } of BOTH) assert.ok(room(...p) > .5, `through something at ${say(p)}${on}`); } });

test("New to check looks down the path at them", () => { const m = app.slice(app.indexOf("const INV_NEW = [")).match(/\["The parking beside Rainbow Park".*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/); assert.ok(m); const [x, z, yaw] = m.slice(1).map(Number), t = S.at(24, 9), d = Math.atan2(x - t[0], z - t[1]);
  assert.ok(Math.abs((yaw - d + Math.PI * 3) % (Math.PI * 2) - Math.PI) < .35); for (const { room } of BOTH) assert.ok(room(x, z) > .6); });
