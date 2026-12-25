// Free view back to Explore: how far ahead you land, and never in a building (Ash, 24 December 2026: "free view into explore jumps too far forward,
// make it less but ensure it continues to avoid going inside buildings"). Runs app.html's own walkFromHere and landHere over flat ground.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const from = app.indexOf("const walkFromHere = () =>"), to = app.indexOf("pitch: -0.04 }; };", app.indexOf("const landHere = ", from)) + "pitch: -0.04 }; };".length;
assert.ok(from > 0 && to > from, "walkFromHere and landHere are in app.html");
const make = new Function("F", "T", "ground", "far", "stride", "inner", "bsClamp", `${app.slice(from, to)} return { walkFromHere, landHere };`);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), town = [-9000, 9000, -9000, 9000];

// solid: is there a building at x, z. Looks for clear ground out to 32 m, as townCar's walkSpotNear does. The view faces -z, so ahead is -z
const land = ({ h, pitch, home, solid = () => false }) => {
  const F = { pos: { x: 0, y: h, z: 0 }, yaw: 0, pitch, eye: 1.9 };
  const walkSpotNear = (x, z) => { for (let r = 0; r <= 32; r += 2) for (let a = 0; a < 8; a++) { const px = x + Math.sin(a * Math.PI / 4) * r, pz = z + Math.cos(a * Math.PI / 4) * r; if (!solid(px, pz)) return { x: px, z: pz }; } return null; };
  const { walkFromHere, landHere } = make(F, { car: { walkSpotNear } }, () => 0, 7000, 0, town, clamp), here = walkFromHere();
  return { middle: -here.z, ...landHere(here, home) };
};

test("you land short of the middle of the view, by a third and 60 m at most", () => {
  for (const h of [15, 40, 90, 190, 600]) { const b = land({ h, pitch: -0.69 }), short = b.middle + b.z; assert.ok(Math.abs(short - Math.min(b.middle * 0.35, 60)) < 0.01, `${h} m up: ${short} short of ${b.middle}`); }
});

test("tilting up takes you no further than the tilt Free view opens at", () => {
  for (const h of [15, 190, 600]) { const as = land({ h, pitch: -0.69 }); for (const pitch of [-0.5, -0.2, -0.06, 0, 0.4]) assert.equal(land({ h, pitch }).z, as.z, `${h} m up at ${pitch}`); }
});

test("never back past where you stood", () => {
  const { middle } = land({ h: 190, pitch: -0.69 }), home = { x: 0, z: -(middle - 30) }; assert.ok(Math.abs(land({ h: 190, pitch: -0.69, home }).z - home.z) < 0.01);
});

test("over a building too big to look past, you land on your side of it", () => {
  const solid = (x, z) => Math.abs(x) < 120 && z < -60 && z > -400, b = land({ h: 190, pitch: -0.69, solid }); assert.ok(!solid(b.x, b.z)); assert.ok(b.z >= -60, `landed at ${b.z}`);
});
