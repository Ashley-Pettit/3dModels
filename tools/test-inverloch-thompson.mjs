// Thompson Reserve's cricket pitch (town3d/inverloch-thompson.mjs), and the shop signs the rebuilt fronts replaced (Rod, 25 December 2026)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "../town3d/inverloch-thompson.mjs";
import { inside } from "../town3d/inverloch-kit.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/town.json")), ring = q => Array.from({ length: q.p.length / 2 }, (_, i) => [q.p[i * 2] / 10, q.p[i * 2 + 1] / 10]);
test("Thompson Reserve is a cricket ground: only the Recreation Reserve gets footy posts", () => { const footy = town.pitches.filter(p => p.s === "australian_football"), cricket = town.pitches.filter(p => p.s === "cricket"); assert.equal(footy.length, 1); assert.equal(cricket.length, 1);
  const R = ring(cricket[0]), mid = [0, 1].map(k => (Math.min(...R.map(p => p[k])) + Math.max(...R.map(p => p[k]))) / 2); assert.ok(Math.hypot(mid[0] - T.MID[0], mid[1] - T.MID[1]) < 6, "the pitch is in the middle"); for (const u of [-14, 14]) for (const v of [-4, 4]) assert.ok(inside(R, ...T.at(u, v))); });
test("the pitch is 22 m long, its lines and stumps are the laws' and all on it", () => { const laid = [], marks = [], boxes = []; T.build({ lay: (k, r) => laid.push(r), mark: (p, w) => marks.push([p, w]), box: (...a) => boxes.push(a), ground: () => 15 });
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); assert.equal(laid.length, 1); assert.ok(Math.abs(d(laid[0][0], laid[0][1]) - 22) < .01); assert.ok(Math.abs(d(laid[0][1], laid[0][2]) - T.WIDE) < .01); assert.ok(Math.abs(T.BOWLING * 2 - 20.12) < .001); assert.equal(boxes.length, 8);
  const R = laid[0], big = R.map(([x, z]) => [T.MID[0] + (x - T.MID[0]) * 1.001, T.MID[1] + (z - T.MID[1]) * 1.001]); for (const [p] of marks) for (const q of p) assert.ok(inside(big, ...q)); for (const b of boxes) assert.ok(inside(big, ...b[0])); assert.ok(T.noPeople(...T.MID)); assert.ok(!T.noPeople(...T.at(20, 0))); });
test("the arcade's shops don't get their old name boards as well as their fronts", () => { const line = app.split("\n").find(l => l.includes("replacedSigns.add(old)")); for (const n of ["HOMES & ACREAGE", "PAPERPLAY", "BLISS"]) assert.ok(line.includes(`"${n}"`), n); });
