// 1 Albatross Drive, the house for sale you can walk into (Ash, 23 December 2026). Run with node --test tools/test-inverloch-open-house.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { ADDRESS, CEIL, DECKS, FLOOR, ROOMS, SOLID, WALLS, at, clearings, floorAt, from, solids } from "../town3d/inverloch-open-house.mjs";
const text = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-open-house.mjs");

test("it's a house that's for sale, on its own block, in place of the model's stand-in", () => {
  const sales = JSON.parse(text("town3d/inverloch-sales.json")).sales, s = sales.find(q => q[0] === ADDRESS); assert.ok(s, "still on the list of what's for sale: if it's sold, say so on its card or shut the door");
  const block = JSON.parse(text("tools/inverloch/sales-places.json")); const ring = (block.places || block)[ADDRESS].block, on = (x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > z) !== (ring[j][1] > z) && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c; return c; };
  for (const [a, b] of [[-.45, -.45], [12.45, -.45], [14.65, 6], [14.65, 13.7], [12.4, 21], [-.45, 21], [15.75, 22.1]]) assert.ok(on(...at(a, b)), `${a}, ${b} is off the block`); const [a, b] = from(...at(3.2, 7.1)); assert.ok(Math.abs(a - 3.2) < .001 && Math.abs(b - 7.1) < .001);
  assert.equal(clearings.length, 3); assert.match(app, /if \(houseAsset\) clearLatLon\.push\(\.\.\.houseAsset\.clearings\)/); });

test("you can walk from the footpath into every room, and out to the patio and the deck", () => {
  const S = solids(), R = .35, STEP = .05, W = 420, H = 640, A0 = -2, B0 = -8, free = (a, b) => !S.some(([a0, a1, b0, b1]) => { const da = Math.max(a0 - a, 0, a - a1), db = Math.max(b0 - b, 0, b - b1); return da * da + db * db < R * R; });
  const seen = new Uint8Array(W * H), k = (a, b) => Math.round((b - B0) / STEP) * W + Math.round((a - A0) / STEP), q = [k(4.9, -7)]; seen[q[0]] = 1; for (let i = 0; i < q.length; i++) { const c = q[i] % W, r = Math.floor(q[i] / W); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c + dc, y = r + dr, n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || seen[n]) continue; if (free(A0 + x * STEP, B0 + y * STEP)) { seen[n] = 1; q.push(n); } } }
  for (const [name, a0, a1, b0, b1] of ROOMS) { let n = 0; for (let a = a0 + .35; a <= a1 - .3; a += STEP) for (let b = b0 + .35; b <= b1 - .3; b += STEP) n += seen[k(a, b)]; assert.ok(n * STEP * STEP > (name === "Toilet" ? .05 : name === "Pantry" || /robe|vanity|lobby/.test(name) ? .1 : .5), `${name}: only ${(n * STEP * STEP).toFixed(2)} m2 you can stand on`); }
  // and nowhere else: every spot you can get to indoors is on a room's floor, or in a doorway between two (no holes in the walls)
  for (let a = .2; a < 11.8; a += STEP) for (let b = 1.4; b < 20.4; b += STEP) { if (!seen[k(a, b)] || (a > 8.4 && b > 8 && b < 13)) continue; assert.ok(ROOMS.some(([, a0, a1, b0, b1]) => a > a0 - .2 && a < a1 + .2 && b > b0 - .2 && b < b1 + .2), `you can get into the walls at ${a.toFixed(2)}, ${b.toFixed(2)}`); }
  for (const [name, a, b] of [["the patio", 9.4, 9.2], ["the deck", 13.6, 17], ["the back deck", 8, 21.5]]) assert.ok(seen[k(a, b)], `can't get to ${name}`); });

test("it's a level floor with a step up to it, over the ground, and a ceiling you fit under", () => {
  for (const [name, a0, a1, b0, b1] of ROOMS) assert.equal(floorAt(...at((a0 + a1) / 2, (b0 + b1) / 2)), FLOOR, name); assert.equal(floorAt(...at(3, -5)), null); assert.equal(floorAt(...at(9, 30)), null); for (const d of DECKS) assert.ok(d[4] <= 0 && d[4] > -.2); assert.ok(CEIL >= 2.6); });

test("light, with nothing fetched, no pictures, and nothing that listens for a touch", () => {
  assert.doesNotMatch(src, /fetch\(|https?:\/\/(?!creative)|addEventListener|\bmap:|new Image|\.jpe?g|\.png/); assert.ok(src.length < 60000); assert.match(app, /T\.openHouse\?\.frame\(\)/); assert.match(app, /T\.openHouse\?\.dispose\(\)/); assert.match(app, /if \(bsIndoors\(T\)\) return \.3;/); assert.ok(WALLS.length > 25 && SOLID.length > 20); });
