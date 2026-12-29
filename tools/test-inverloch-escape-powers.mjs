// Escape Artist's power-ups and landmarks: how often, what, where and who (Ash, 29 December 2026). The points they're worth are in test-inverloch-escape-artist.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LANDMARKS, POWERS, findWait, magnetFor, pickLandmark, pickPower } from "../town3d/escape-powers.mjs";
import { PERKS, RULES } from "../town3d/escape-artist.mjs";

const read = p => readFileSync(new URL(p, import.meta.url), "utf8"), app = read("../app.html"), src = read("../town3d/escape-powers.mjs"), tag = read("../town3d/escape-artist.mjs"), dice = seed => { let r = seed; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
const rows = o => Object.entries(o).map(([id, pts]) => ({ id, pts }));

test("the fewer your points, the more often you find one, and never sooner than the rules allow", () => { const R = rows({ a: 0, b: 20, c: 40 }), rnd = dice(7), mean = id => { let n = 0; for (let i = 0; i < 2000; i++) { const w = findWait(R, id, rnd); assert.ok(w >= RULES.findGap); n += w; } return n / 2000; };
  const [a, b, c] = ["a", "b", "c"].map(mean); assert.ok(a < 15 && c > 42 && a < b && b < c, `${a}, ${b}, ${c}`); assert.ok(c / a > 3, "more than three times as often"); assert.ok(mean("nobody") < 20); const even = findWait(rows({ a: 5, b: 5 }), "a", () => 0.5); assert.ok(even > 20 && even < 30, `${even} when it's level`); });

test("all five turn up, Autodrive never does for the escape artist, and no fast gloat before there's any gloating", () => { const rnd = dice(11), N = {}; for (let i = 0; i < 5000; i++) { const k = pickPower(rnd); N[k] = (N[k] || 0) + 1; } assert.deepEqual(Object.keys(N).sort(), ["bonus", "decoy", "fast", "jump", "magnet"]); assert.ok(Math.min(...Object.values(N)) > 400); for (let i = 0; i < 500; i++) assert.notEqual(pickPower(rnd, ["fast"]), "fast"); for (const k of Object.keys(POWERS)) if (k !== "auto") assert.ok(PERKS.includes(k), k); });

test("landmarks: all within 2 km of the middle of town, a fair way off, and not the same one twice running", () => { for (const [n, x, z] of LANDMARKS) { assert.ok(Math.hypot(x + 180, z + 350) < 2000, n); assert.ok(n.length < 24); } assert.equal(new Set(LANDMARKS.map(q => q[0])).size, LANDMARKS.length); const rnd = dice(3); let last = ""; for (let i = 0; i < 400; i++) { const p = { x: -180 + (rnd() - 0.5) * 1400, z: -350 + (rnd() - 0.5) * 1400 }, q = pickLandmark(p, last, rnd); assert.ok(q); assert.notEqual(q[0], last); const d = Math.hypot(q[1] - p.x, q[2] - p.z); assert.ok(d >= 260 && d <= 1500); last = q[0]; } });

test("the magnet: whoever's in front among the police for two seconds, and the nearest for one if that's somebody else", () => { assert.deepEqual(magnetFor([{ id: "a", pts: 3, d: 10 }, { id: "b", pts: 9, d: 90 }]), [["b", 2], ["a", 1]]); assert.deepEqual(magnetFor([{ id: "a", pts: 9, d: 10 }, { id: "b", pts: 3, d: 90 }]), [["a", 2]]); assert.deepEqual(magnetFor([{ id: "a", pts: 4, d: 80 }, { id: "b", pts: 4, d: 20 }]), [["b", 2]], "level on points: the nearer"); assert.deepEqual(magnetFor([]), []); });

test("one at a time, lost when you change sides, and Autodrive only from over 200 m back, three times as quick, to 35 m, by itself", () => { assert.ok(src.includes("if (has || auto || t < nextAt || air) return;")); assert.ok(src.includes("if (side !== it) {") && src.includes("lose(); nextAt")); assert.ok(src.includes("!(car && dA > RULES.autoFrom && ")); assert.equal(RULES.autoFrom, 200); assert.equal(RULES.autoTo, 35); assert.ok(src.includes('if (k === "auto") return void autoGo(g, t); has = k;'), "nothing to press"); assert.equal(RULES.decoy, 5); assert.deepEqual(RULES.magnet, [2, 1]); assert.equal(RULES.gloatFast, 2); assert.equal(RULES.jump, 50); assert.equal(RULES.land, 5);
  for (const want of ["C.tagJump = high =>", "C.tagDrag = (x, z, up = 0) =>", "C.tagRail = (x, z) =>", "C.tagPut = (x, z, h, up = 0) =>", "C.tagLand = v =>", "car.trick?.jump && car.hop > 5", "P.myKind = () =>"]) assert.ok(app.includes(want), want); assert.ok(tag.includes('"./escape-powers.mjs?v=3"')); });

test("no listener of its own, and nothing fetched", () => assert.ok(!/addEventListener|\bfetch\(|setInterval\(|setTimeout\(|new Image/.test(src)));
