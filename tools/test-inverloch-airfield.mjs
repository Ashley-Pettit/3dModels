// The old Inverloch Airfield (town3d/inverloch-airfield.mjs) and the plane based on it (Rod, 25 December 2026)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as A from "../town3d/inverloch-airfield.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), [W, E, N, S] = A.STRIP, inv = app.slice(app.indexOf("    inv: { planes: [{")), at = inv.match(/x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+)/).slice(1).map(Number);
const build = () => { const laid = [], walls = [], posts = [], wires = [], boards = []; A.build({ small: false, ground: () => 38, lay: (k, r) => laid.push([k, r]), box: p => posts.push(p), beam: (...a) => wires.push(a), wallIn: r => walls.push(r), board: (...q) => boards.push(q) }); return { laid, walls, posts, wires, boards }; };
test("the plane stands on the worn line where the hangar's track meets it, pointing down the strip with 800 m or more to go", () => { const [x, z, h] = at; assert.deepEqual([x, z], A.PLANE); assert.ok(z > A.WORN[0] + 5 && z < A.WORN[1] - 5); assert.ok(x > A.TRACK[0] && x < A.TRACK[1]);
  assert.ok(Math.sin(h) < -.999, "due west"); assert.ok(x - W > 800); assert.ok(E - x > 100); });
test("it's fenced all round but for the track, and nothing stands on the strip", () => { const { laid, walls, posts, wires } = build(); assert.equal(walls.length, 5); assert.ok(posts.length > 100 && wires.length > 200); for (const [x, z] of posts) assert.ok(Math.min(Math.abs(x - W), Math.abs(x - E), Math.abs(z - N), Math.abs(z - S)) < .01, `a post at ${x}, ${z}`);
  assert.ok(!posts.some(([x, z]) => z > S - 1 && x > A.TRACK[0] - 1 && x < A.TRACK[1] + 1), "a post in the way out"); assert.ok(laid.every(([, r]) => r.every(([x, z]) => x > W && x < E && z > N && z <= A.HANGAR))); });
test("nobody made up stands on it", () => { assert.ok(A.noPeople(...A.PLANE)); assert.ok(!A.noPeople(17.5, -1332)); });
// Ash, 29 December 2026: "move the golden plane when it spawns to somewhere that makes sense"
test("the golden plane's on the strip every visit, where Skip hands it over, with a run of its own beside the other plane's", () => { const [, x, z, h] = inv.match(/goldPlane: \{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), at: "at the old airfield" \}/).map(Number), WING = 5.6;
  const G = new Function(app.slice(app.indexOf("  const INV_SKY = {"), app.indexOf("  const SKIP = {")) + "return INV_SKY.gold;")(); assert.deepEqual([x, z], [G.x[0], G.z]); assert.ok(Math.abs(h - G.h) < .001);
  assert.ok(Math.sin(h) < -.999 && x - W > 800, "due west, with 800 m or more to go"); assert.ok(z - WING > N + 5, "clear of the fence"); assert.ok(A.PLANE[1] - z > WING * 2 + 4, "the two could go at once");
  assert.match(app, /kept = RIDES\.goldPlane, spot = kept \? \[kept\.x, kept\.z\]/); assert.match(app, /h: kept \? kept\.h : Math\.random/); });
// Ash, 30 December 2026: "'Scenic Flights' - Indicate it's for entertainment purposes only. Scenic Flights are not really available from this private airstrip."
test("a board by Skip says it's for entertainment only, clear of both planes and the track, and you read it from the airfield's own link", () => { const { boards } = build(); assert.equal(boards.length, 1); const [name, a, b, , , o] = boards[0]; assert.ok(A.art[name][5], "on the second picture: the first is full"); assert.ok(o.both);
  for (const [x, z] of [a, b]) { assert.ok(z - A.PLANE[1] > 5.6 + 5, "clear of the wing"); assert.ok(z < S - 5 && x < A.TRACK[0] - 1); }
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]), b[0] - a[0]], [lx, lz] = JSON.parse(readFileSync(new URL("../local/inv/places.json", import.meta.url), "utf8")).places.find(p => p.slug === "airfield").at, to = [lx - mid[0], lz - mid[1]];
  assert.ok((n[0] * to[0] + n[1] * to[1]) / Math.hypot(...n) / Math.hypot(...to) > .6, "square enough on to read"); assert.match(A.SAYS.join(" "), /FOR ENTERTAINMENT ONLY.*Real scenic flights aren't available from this private airstrip/); });
test("and so do Skip, the plane as you get in it, Go to and the signs' lists", async () => { assert.match(app, /My scenic flights are for entertainment only: real ones aren't available from this private airstrip/); assert.match(inv.slice(0, 600), /For entertainment only: real scenic flights aren't available from this private airstrip/);
  const L = app.split("\n").find(l => l.includes("C.notReal = true")); assert.ok(L.includes('T.cfg?.place === "inv"') && L.includes("!plane.heli") && L.includes("!sky") && L.includes("!C.tagOn")); assert.match(L, /toast\("Scenic Flights is for entertainment only\. [^"]*private airstrip\.", 6000, true\)/);
  const M = await import("../town3d/inverloch-prime-menu.mjs"); assert.match(M.FUN.find(f => f.id === "plane").t, /entertainment only/); assert.match(M.PLACES.find(p => p.id === "airfield").t.join(" "), /entertainment only.*private airstrip/); });
