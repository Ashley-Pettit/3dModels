// Inverloch's war memorial, where Rod's photos and the aerial have it (town3d/README.md, "Inverloch: the war memorial, as it really is")
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LANDMARKS } from "../town3d/inverloch-landmarks.mjs";
import * as G from "../town3d/inverloch-gps.mjs";
const root = new URL("../", import.meta.url), read = f => readFileSync(new URL(f, root), "utf8"), app = read("app.html"), one = re => { const m = app.match(re); assert.ok(m, String(re)); return m[1]; };
const is = (name, end) => new Function(`return ${one(new RegExp(`${name} = (\\[[^\\n]*?\\])${end}`))};`)(), M = is("const TOWN_MEMORIAL", ";"), POLES = is("TOWN_MEMORIAL_POLES", ";"), BRICK = is("TOWN_BRICK", ", TOWN_CONCRETE"), STONE = is("TOWN_CONCRETE", ";");
// the town's metres to the model's (townLL and fromLatLon)
const at = (x, z) => [-196.783 + x * 1.00131, -387.42 + z * 1.00424], frame = (a, b) => at(M[0] + Math.cos(M[2]) * a + Math.sin(M[2]) * b, M[1] - Math.sin(M[2]) * a + Math.cos(M[2]) * b), near = ([x, z], [u, v], d, what) => assert.ok(Math.hypot(x - u, z - v) < d, `${what}: ${x.toFixed(2)}, ${z.toFixed(2)}`);

test("it stands, and its flagpoles do, where they were measured, and its sign, Go to, the red sign and its link agree", () => {
  near(at(M[0], M[1]), [-179.18, -370.87], .1, "the memorial"); near(frame(...POLES[0]), [-183.5, -372.4], .25, "the western pole"); near(frame(...POLES[1]), [-179.53, -375.5], .25, "the northern pole");
  const q = LANDMARKS.find(l => l.n === "The war memorial"), g = G.PLACES.find(p => p.text === "The war memorial"); near([q.x, q.z], at(M[0], M[1]), .1, "its sign"); assert.ok(q.top > 3.2 && q.top < 4);
  const link = JSON.parse(read("local/inv/places.json")).places.find(p => p.slug === "war-memorial").at, menu = read("town3d/inverloch-prime-menu.mjs").match(/id: "war-memorial"[^\n]*at: \[([^\]]+)\]/)[1].split(",").map(Number);
  for (const [x, z, yaw] of [link, menu, g.look]) { const d = Math.hypot(x - q.x, z - q.z), off = Math.abs(Math.atan2(x - q.x, z - q.z) - yaw); assert.ok(d > 6 && d < 9 && off < .05, `${d.toFixed(1)} m off, ${off.toFixed(2)} round`);
    assert.ok(q.x - x > 0 && q.z - z > 0, "from the north-west, where its plaque is"); } });

test("the brick and the concrete meet along one line, and you can stand on both", () => {
  const turn = R => R.map(([x, y], i) => { const [u, v] = R[(i + 1) % R.length], [s, t] = R[(i + 2) % R.length]; return (u - x) * (t - v) - (v - y) * (s - u); }), convex = R => { const t = turn(R); return t.every(v => v > 0) || t.every(v => v < 0); };
  assert.ok(convex(BRICK)); assert.ok(convex([...STONE.slice(0, 4), [-1.838, 3.25]])); assert.deepEqual(BRICK[3], STONE[0]); assert.deepEqual(BRICK[4], STONE.at(-1)); });

test("no made-up words on it: what can't be read has none", () => {
  const i = app.indexOf("    // ---- the war memorial, off Rod's photos"), it = app.slice(i, app.indexOf("    // ---- the last touches from Street View", i)), words = [...it.matchAll(/written\(\d+, \d+, (\[[^\]]*\])/g)].flatMap(m => JSON.parse(m[1])); assert.ok(i > 0);
  assert.deepEqual(words, ["COMMEMORATING", "INVERLOCH VOLUNTEERS", "GREAT WAR 1914-18", "IN MEMORY OF", "THOSE WHO", "GAVE THEIR LIVES", "FOR KING AND COUNTRY", "1939 - 1945", "LEST WE FORGET"]); });
