// The second boat ramp and the yacht club round it (town3d/inverloch-yacht-club.mjs). Run with node --test tools/test-inverloch-yacht-club.mjs. No renderer: three is a stand-in.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { BOATS, CATS, CLUB, NORTH, PLAN, ROCKS, WEST, clearings, corners, inside, installYachtClub, noPeople, rampAt } from "../town3d/inverloch-yacht-club.mjs";
const read = f => readFileSync(new URL("../" + f, import.meta.url)), app = read("app.html").toString(), town = JSON.parse(read("town3d/town.json"));
class Color { setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } }
const THREE = { Color, Matrix4: class { constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; } }, IcosahedronGeometry: class { toNonIndexed() { const P = []; for (let i = 0; i < 180; i++) P.push(Math.sin(i * 1.7)); return { attributes: { position: { array: P } } }; } } };
const ground = (x, z) => Math.max(.3, 5.9 - Math.max(0, z + 126) * .13 + .15 * Math.sin(x / 9)), parts = [], solid = [];
const Y = installYachtClub(THREE, { groundAt: ground, addParts: p => parts.push(...p) }, { grid: { polygon: r => solid.push(r), post: () => {} } });

test("the ramp never rises on the way down, starts at the yard and ends on the sand", () => {
  const { ys, us } = Y.ramp; for (let i = 1; i < ys.length; i++) assert.ok(ys[i] <= ys[i - 1] + 1e-9, `rises at ${us[i]} m`);
  const lift = parts[0].positions; assert.ok(parts[0].onGround && parts[0].wetAsphalt); let top = 0, foot = 0; for (let i = 0; i < lift.length; i += 3) { const s = (lift[i] - PLAN.ramp.from[0]) * -.9258 + (lift[i + 2] - PLAN.ramp.from[1]) * .378; assert.ok(lift[i + 1] > .03, "under the ground"); if (s < .3) top = Math.max(top, lift[i + 1]); if (s > 25.5) foot = Math.max(foot, lift[i + 1]); }
  assert.ok(top < .5 && foot < .12, `${top} at the top, ${foot} at the foot`);
});

test("its sides are where Ash drew them, to a metre and a half", () => {
  // (his two orange lines, 23 December 2026, as places on the map)
  const w = PLAN.ramp.wide / 2; for (const [x, z] of [[93.1, -127.5], [71.1, -119.9], [96.3, -122.7], [77.6, -114]]) { let best = 9; for (let s = -2; s < 30; s += .1) for (const e of [-w, w]) { const p = rampAt(s, e); best = Math.min(best, Math.hypot(p[0] - x, p[1] - z)); } assert.ok(best < 1.9, `${best.toFixed(1)} m from ${x}, ${z}`); }
});

test("nothing stands on anything else, and the way from the car park to the ramp is open", () => {
  const B = [CLUB, NORTH, WEST].map(b => corners(b)); for (const [x, z] of [...BOATS, ...CATS]) for (const r of B) assert.ok(!inside(r, x, z), `a boat in a building at ${x}, ${z}`);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) for (const p of B[i]) assert.ok(!inside(B[j], ...p)); for (const r of solid) for (let s = 0; s <= 26; s += .5) for (const w of [-2, 0, 2]) assert.ok(!inside(r, ...rampAt(s, w)), "something solid on the ramp");
  for (const [x, z] of [...ROCKS.toe, ...ROCKS.top]) { for (let s = 0; s < 26; s += .5) assert.ok(Math.hypot(x - rampAt(s, 0)[0], z - rampAt(s, 0)[1]) > 2.6, "a rock on the ramp"); }
  assert.ok(noPeople(95, -152) && !noPeople(60, -190)); assert.ok(clearings.every(c => c.latLon.length > 3 && !c.roads));
});

test("the model leaves its own ramp out, the app hooks this one in, and the map's slipway path is gone", () => {
  assert.ok(read("town3d/inverloch-model-v78-13cee243.js").toString().includes("globalThis.anOwnRamp?[]:[[-38.63595,145.73085]]")); assert.match(app, /globalThis\.anOwnRamp = !!yachtAsset/); assert.match(app, /yachtAsset\.installYachtClub\(BS\.B\.THREE, m/);
  for (const r of town.roads) for (let i = 0; i + 1 < r[5].length; i += 2) if (r[0] >= 6) assert.ok(!(r[5][i] > 560 && r[5][i] < 990 && r[5][i + 1] > -1290 && r[5][i + 1] < -1100), "a path under the ramp or through the scrub");
  const v = f => createHash("sha256").update(read("town3d/" + f)).digest("hex").slice(0, 8); for (const f of ["height.png", "ground.webp", "ground-2k.webp"]) assert.ok(app.includes(`${f}?v=${v(f)}`), f);
});
