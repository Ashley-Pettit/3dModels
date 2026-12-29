// Where Inverloch's golden car is hidden (Ash, 29 December 2026: "move the golden car somewhere not so obvious"): node --test tools/test-inverloch-gold-car.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STORE, LONG } from "../town3d/inverloch-beckett-back.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), inv = app.slice(app.indexOf("    inv: { planes: [{"), app.indexOf("    logan: { planes: [{"));
const all = [...inv.matchAll(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), gold: true, name: "The golden car", what: "([^"]+)" \}/g)].map(m => ({ x: +m[1], z: +m[2], h: +m[3], what: m[4] })), car = all[0];
// how far a point is from the shed (its own length and width) and out from the pub's side wall
const { at: [cx, cz], u: [ux, uz], long, wide } = STORE, shed = (x, z) => { const a = Math.abs((x - cx) * ux + (z - cz) * uz) - long / 2, b = Math.abs((x - cx) * -uz + (z - cz) * ux) - wide / 2; return Math.hypot(Math.max(a, 0), Math.max(b, 0)); };
const [ax, az] = LONG.at(0), [bx, bz] = LONG.at(LONG.L), wall = (x, z) => ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / LONG.L, side = Math.sign(wall(cx, cz));

test("it's behind the pub's shed, not out by The Hub", () => { assert.equal(all.length, 1); assert.ok(Math.hypot(car.x + 232.5, car.z + 375.5) > 100);
  // (on the far side of the shed from the yard and the car park, within 10 m of it, and on the pub's outside)
  assert.ok((car.x - cx) * -uz + (car.z - cz) * ux > wide / 2 && shed(car.x, car.z) < 10, "past the shed's back wall"); assert.ok(wall(car.x, car.z) * side > 0, "outside the pub"); });

test("it drives straight out between the shed and the wall", () => { const s = Math.sin(car.h), c = Math.cos(car.h);
  for (let d = 0; d <= 14; d += .5) for (const along of [-2.25, 0, 2.25]) for (const out of [-1, 1]) { const x = car.x + s * (d + along) + c * out, z = car.z + c * (d + along) - s * out;
    assert.ok(shed(x, z) > .5, `${d} m on: ${shed(x, z)} from the shed`); assert.ok(wall(x, z) * side > .5, `${d} m on: ${wall(x, z) * side} from the pub`); } });

test("nothing players read gives it away", () => { assert.doesNotMatch(inv.replace(/^\s*\/\/.*$/gm, "").replace(car.what, ""), /golden car(?!")/i); assert.match(app, /if \(!q \|\| q\.gold \|\| q\.park \|\| !q\.name/, "Go to leaves it out"); });
