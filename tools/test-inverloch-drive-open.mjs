// You can walk into the Thirsty Camel's drive-through: node --test tools/test-inverloch-drive-open.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CORNER, at } from "../town3d/inverloch-bottle-shop.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const town = JSON.parse(app.match(/const INV_TOWN = (\{.*\});?\n/)[1].replace(/;$/, "")), world = (x, z) => [(145.72774 + x / (111320 * Math.cos(38.63351 * Math.PI / 180)) - 145.73) * 87072, (-38.637 + 38.63351 + z / 110540) * 111008.5];
// the strips that stop you walking into the shops' glass, as the page lays them
const strips = open => { const from = app.indexOf("    const front = (u, t, out) => ["), a = app.slice(from, app.indexOf("\n", from)), b = app.indexOf("    for (const u of units) {\n", from), body = app.slice(b, app.indexOf("\n    }\n", b) + 6), out = []; assert.ok(from > 0 && b > from && body.length < 900);
  new Function("units", "townInBlock", "collision", "globalThis", a + "\n" + body)(town.u, () => true, { box: (x, z, h, w, l) => { out.push({ x, z, h, w, l }); return {}; } }, { anOutline: open ? () => null : null }); return out; };
const on = (S, px, pz) => S.some(({ x, z, h, w, l }) => { const c = Math.cos(h), s = Math.sin(h), dx = px - x, dz = pz - z, a = dx * c - dz * s, b = dx * s + dz * c; return Math.abs(a) <= w / 2 && Math.abs(b) <= l / 2; });
// along the front, 30 cm out from it, in the town centre's own metres
const spot = k => [82.2 + (73.6 - 82.2) * k + .082 * .3, 54.9 + (54.2 - 54.9) * k - .997 * .3];

test("nothing stands across the drive, and the shop's own front beside it still has its strip", () => {
  const S = strips(true); for (let k = .02; k < .86; k += .02) assert.ok(!on(S, ...spot(k)), "a wall " + (k * 8.63).toFixed(1) + " m along"); for (const k of [.89, .95, .99]) assert.ok(on(S, ...spot(k)), "at " + k);
  const [x, z] = world(...spot(.87)); assert.ok(Math.hypot(x - at(.1, .3)[0], z - at(.1, .3)[1]) < .3, "the strip starts at the shop's corner, " + CORNER.map(v => v.toFixed(1)));
});
test("without the bottle shop's own model the old flat front is back, and so is its strip", () => { const S = strips(false); for (let k = .02; k < 1; k += .02) assert.ok(on(S, ...spot(k))); assert.equal(S.length, strips(true).length); });
