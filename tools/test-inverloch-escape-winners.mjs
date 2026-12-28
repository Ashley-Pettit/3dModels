// Escape Artist's ending: who flies in, in what order, and where they stop
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { SHOW, lasts, lineUp, nth, setsOff, spots } from "../town3d/escape-winners.mjs";
const src = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"), rows = (...p) => p.map(([id, pts, left]) => ({ id, name: id, pts, left: !!left }));

test("everyone who stayed is in it, most points first, with a draw sharing a place", () => {
  const L = lineUp(rows(["a", 12], ["b", 9], ["c", 9], ["d", 0], ["e", 30, true])); assert.deepEqual(L.map(p => p.id), ["a", "b", "c", "d"]); assert.deepEqual(L.map(p => p.place), [1, 2, 2, 4]); assert.deepEqual([1, 2, 3, 4, 11, 21].map(nth), ["1st", "2nd", "3rd", "4th", "11th", "21st"]);
  assert.equal(lineUp(rows(...Array.from({ length: 14 }, (_, i) => ["p" + i, 20 - i]))).length, SHOW.most);
});
test("gloating points are what each gloat came to, good or bad", () => {
  const L = lineUp(rows(["a", 12], ["b", 9], ["c", 2]), [{ id: "a", won: 4 }, { id: "a", won: 4 }, { id: "b", won: -3 }, { id: "a", won: 0 }]); assert.deepEqual(L.map(p => p.gloat), [8, -3, 0]);
});
test("first place sets off first, 35 m up, and it's over in a reasonable time", () => {
  assert.equal(SHOW.high, 35); for (let i = 1; i < SHOW.most; i++) assert.ok(setsOff(i) > setsOff(i - 1)); assert.ok(lasts(2) < 8 && lasts(SHOW.most) < 14);
});
test("nobody's off the screen or on top of anyone else, on a phone either way up or a wide screen", () => {
  for (const wide of [390 / 844, 844 / 390, 16 / 9, 21 / 9]) for (let n = 1; n <= SHOW.most; n++) { const L = spots(n, wide); assert.equal(L.length, n);
    for (const [x, y] of L) assert.ok(Math.abs(x) < 0.9 && Math.abs(y) < 0.95, `${wide} ${n}: ${x}, ${y}`); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(L[i][0] - L[j][0]) > 0.3 || Math.abs(L[i][1] - L[j][1]) > 0.18, `${wide} ${n}: ${i} on ${j}`); }
});
test("it's how a game ends, and a new game stops it", () => {
  assert.match(src, /winners\.start\(c\.show, c\.title,/); assert.match(src, /closing = null; winners\.stop\(\);/); assert.match(src, /winners\.frame\(\);/); assert.match(src, /winners\.dispose\(\);/);
});
