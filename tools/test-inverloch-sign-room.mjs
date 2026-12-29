// The pictures that hold the shops' signs (`pack` in town3d/inverloch-kit.mjs): nothing on top of anything else, close together, and one more big sign doesn't cost a phone much.
import test from "node:test"; import assert from "node:assert/strict";
import { THREE } from "./inverloch/places-stub.mjs"; import { pack, placesKit } from "../town3d/inverloch-kit.mjs"; import { PLACES, OUT, APART } from "../town3d/inverloch-rods-list.mjs";

const near = Object.keys(PLACES).filter(n => !OUT[n] && !APART[n]), ART = Object.fromEntries(near.flatMap(n => Object.entries(PLACES[n].art || {}).map(([k, a]) => [n + "." + k, a])));
const kit = art => placesKit(THREE, {}, { groundAt: () => 0, addParts: () => null }, { art });
// every pair that shares a spot
const over = L => { const S = [...L].sort((a, b) => a[2] - b[2]), out = []; S.forEach(([n, x, y, w, h], i) => { for (let j = i + 1; j < S.length && S[j][2] < y + h; j++) { const [m, X, , W] = S[j]; if (X < x + w && x < X + W) out.push(n + " and " + m); } }); return out; };
const placed = (size, wide) => { const { at, tall } = pack(size, wide), L = size.map(([n, w, h]) => [n, ...at[n], w, h]); return { L, tall }; };

test("signs of any size go side by side, all of them, and none over the edge", () => {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; assert.deepEqual(over([["a", 0, 0, 10, 10], ["b", 9, 9, 5, 5], ["c", 10, 0, 5, 5]]), ["a and b"], "one on top of another is found");
  for (const [many, wide] of [[1, 64], [40, 300], [600, 2048]]) { const size = Array.from({ length: many }, (_, i) => ["s" + i, 5 + Math.floor(rnd() ** 2 * (wide - 5)), 5 + Math.floor(rnd() ** 2 * 200)]), { L, tall } = placed(size, wide), area = size.reduce((t, q) => t + q[1] * q[2], 0);
    assert.deepEqual(over(L), []); for (const [n, x, y, w, h] of L) assert.ok(x >= 0 && y >= 0 && x + w <= wide && y + h <= tall, n); if (many > 500) assert.ok(area / wide / tall > .93, `${(area / wide / tall * 100).toFixed(1)}% full`); }
  assert.deepEqual(placed([["one", 64, 9], ["two", 64, 5]], 64).L.map(q => q[2]), [0, 9]); assert.equal(pack([], 64).tall, 0); assert.throws(() => pack([["wall", 65, 9]], 64), /wall is 65 wide/); });

test("the town's two pictures are nearly all signs, and one more big sign adds 128 rows at most", () => {
  const { spots, made } = (k => ({ spots: k.spots, made: k.finish() }))(kit(ART)), rows = [made.picture[1], made.second[1]], L = no => Object.entries(spots).filter(([, q]) => q[4] === no).map(([n, [x, y, w, h]]) => [n, x - 2, y - 2, w + 4, h + 4]);
  for (const no of [0, 1]) { assert.deepEqual(over(L(no)), []); const used = Math.max(...L(no).map(q => q[2] + q[4])), full = L(no).reduce((t, q) => t + q[3] * q[4], 0) / 2048 / used; assert.ok(used <= rows[no]); assert.ok(full > (no ? .95 : .9), `picture ${no + 1} is ${(full * 100).toFixed(1)}% full`); }
  // 6 m by 1.2 m at 100 pixels to the metre, as big as a shop's name gets
  for (const no of [0, 1]) { const more = kit({ ...ART, "new.sign": [6, 1.2, 100, () => {}, false, no] }).finish(), now = [more.picture[1], more.second[1]]; assert.ok(now[no] - rows[no] <= 128, `${rows[no]} rows to ${now[no]}`); assert.equal(now[1 - no], rows[1 - no]); } });
