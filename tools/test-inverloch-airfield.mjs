// The old Inverloch Airfield (town3d/inverloch-airfield.mjs) and the plane based on it (Rod, 25 December 2026)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as A from "../town3d/inverloch-airfield.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), [W, E, N, S] = A.STRIP, inv = app.slice(app.indexOf("    inv: { planes: [{")), at = inv.match(/x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+)/).slice(1).map(Number);
const build = () => { const laid = [], walls = [], posts = [], wires = []; A.build({ small: false, ground: () => 38, lay: (k, r) => laid.push([k, r]), box: p => posts.push(p), beam: (...a) => wires.push(a), wallIn: r => walls.push(r) }); return { laid, walls, posts, wires }; };
test("the plane stands on the worn line where the hangar's track meets it, pointing down the strip with 800 m or more to go", () => { const [x, z, h] = at; assert.deepEqual([x, z], A.PLANE); assert.ok(z > A.WORN[0] + 5 && z < A.WORN[1] - 5); assert.ok(x > A.TRACK[0] && x < A.TRACK[1]);
  assert.ok(Math.sin(h) < -.999, "due west"); assert.ok(x - W > 800); assert.ok(E - x > 100); });
test("it's fenced all round but for the track, and nothing stands on the strip", () => { const { laid, walls, posts, wires } = build(); assert.equal(walls.length, 5); assert.ok(posts.length > 100 && wires.length > 200); for (const [x, z] of posts) assert.ok(Math.min(Math.abs(x - W), Math.abs(x - E), Math.abs(z - N), Math.abs(z - S)) < .01, `a post at ${x}, ${z}`);
  assert.ok(!posts.some(([x, z]) => z > S - 1 && x > A.TRACK[0] - 1 && x < A.TRACK[1] + 1), "a post in the way out"); assert.ok(laid.every(([, r]) => r.every(([x, z]) => x > W && x < E && z > N && z <= A.HANGAR))); });
test("nobody made up stands on it", () => { assert.ok(A.noPeople(...A.PLANE)); assert.ok(!A.noPeople(17.5, -1332)); });
// Ash, 29 December 2026: "move the golden plane when it spawns to somewhere that makes sense"
test("the golden plane's on the strip too, on the mown grass with a run of its own, clear of the other plane's, of Skip and of the way in", () => { const [, x, z, h] = inv.match(/goldPlane: \{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), at: "at the old airfield" \}/).map(Number), WING = 5.6;
  assert.ok(Math.sin(h) < -.999 && x - W > 800, "due west, with 800 m or more to go"); assert.ok(z + WING < S - 6 && z - WING > A.WORN[1], "its wings on the grass, off the worn line and off the fence"); assert.ok(z - A.PLANE[1] > WING * 2 + 4, "the two could go at once"); assert.ok(x + 6 < A.TRACK[0] - 13, "not in the way in");
  const [, sx, sz] = app.match(/const SKIP = \{[^\n]*?x: (-?[\d.]+), z: (-?[\d.]+)/).map(Number); assert.ok(Math.hypot(sx - x, sz - z) > 20); assert.match(app, /kept = RIDES\.goldPlane, spot = kept \? \[kept\.x, kept\.z\]/); assert.match(app, /h: kept \? kept\.h : Math\.random/); });
