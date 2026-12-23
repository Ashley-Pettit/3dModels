// After a crash: back where you were, with nothing said (Ash, 24 December 2026: "If the 3d model crashes, don't show crash toast but respawn me
// at last know location"). townBackHow, and what's around it in app.html
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), i = app.indexOf("  function townBackHow("), j = app.indexOf("\n", i); assert.ok(i > 0);
const how = new Function(app.slice(i, j) + "\nreturn townBackHow;")(), back = { x: 1, z: 2 }, t = 1e12;

test("the first crash puts you back just as you were", () => {
  assert.deepEqual(how(back, null, t), { how: "there", n: 1 });
  assert.equal(how(back, { t: t - 4 * 60000, n: 2 }, t).how, "there");  // (the last one was a while ago)
});
test("again within 40 s: the same spot, on the ground; only the third starts fresh", () => {
  const a = how(back, null, t), b = how(back, { t, n: a.n }, t + 20000), c = how(back, { t: t + 20000, n: b.n }, t + 40000);
  assert.equal(b.how, "ground"); assert.equal(c.how, "fresh");
  assert.equal(how(back, { t }, t + 20000).how, "ground");  // (a note from before there was a count)
});
test("an update or a new preset isn't a crash", () => {
  for (const b of [{ upd: true }, { restart: "preset" }]) assert.deepEqual(how(b, { t, n: 2 }, t + 1000), { how: "there", n: 1 });
  assert.equal(how({ restart: "crash" }, { t, n: 1 }, t + 1000).how, "ground");
});
test("nothing is said about a crash, and where you are is kept as it happens", () => {
  for (const s of ["The phone took back the 3D view", "The phone reloaded the page (", "The page reloaded: refreshed", "The town hit a problem and started again", "Started fresh: the page kept closing"]) assert.ok(!app.includes(`"${s}`), s);
  const f = app.indexOf("    const fail = msg => { exCrumb.fail(msg)"), k = app.indexOf("T.keepHere?.(); townModelOff();", f); assert.ok(f > 0 && k > f && k - f < 2500);
});
