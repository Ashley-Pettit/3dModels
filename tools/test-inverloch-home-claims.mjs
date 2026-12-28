// "Claim this as my house", in Layers (town3d/home-claims.mjs, tools/board/homes.py): node --test tools/test-inverloch-home-claims.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as H from "../town3d/home-claims.mjs";
import { fights } from "./flicker/planes.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/home-claims.mjs");
const post = (id, time, b) => ({ event: "message", id, time, message: JSON.stringify(b) }), claim = (id, n, x, z, g = "inv", time = 100) => post(id, time, { k: "h", g, n, x, z, y: 0 });

test("a first name and nothing else (Ash: \"First name only\")", () => {
  for (const [typed, said] of [["sam", "Sam"], ["Sam Smith", "Sam"], ["SAM", "Sam"], ["AJ", "AJ"], ["mary-anne jones", "Mary-anne"], ["o'neil", "O'neil"], ["O\u2019Neil", "O'Neil"], ["Zo\u00eb", "Zo\u00eb"], ["  Rod  ", "Rod"], ["Sam,Mia", "Sam"], ["\u5c0f\u660e", "\u5c0f\u660e"]]) assert.equal(H.firstName(typed), said, typed);
  for (const none of ["", "   ", "12 High Street", "0412 345 678", "sam@home.com", "<b>Sam</b>", "S4m", "'-'", null, undefined, {}]) assert.equal(H.firstName(none), "", String(none));
  assert.equal(H.firstName("Bartholomewandlonger").length, H.LONGEST); assert.equal(H.says("Sam"), "Sam's house"); for (const n of ["Sam", "AJ", "O'neil"]) assert.equal(H.firstName(n), n, "it's the same the second time"); });

test("a claim that isn't one first name at a real spot in the town isn't shown, whoever sent it", () => {
  assert.deepEqual(H.settle([claim("aaaa1", "Sam", 1, 2)], "inv").map(c => [c.n, c.x, c.z]), [["Sam", 1, 2]]);
  const bad = [claim("bbbb1", "Sam Smith", 1, 2), claim("bbbb2", "sam", 1, 2), claim("bbbb3", "12 High St", 1, 2), claim("bbbb4", "Sam", 1, 2, "moo"), claim("bbbb5", "Sam", 1e6, 2), claim("bbbb6", "Sam", "1", 2), claim("bbbb7", "Sam", null, 2), claim("x", "Sam", 1, 2), claim("bbbb8", "Sam", 1, 2, "inv", 0),
    post("bbbb9", 5, { k: "n", n: "Sam", t: "a note on the noticeboard" }), { event: "message", id: "cccc1", time: 5, message: "not json" }, { event: "message", id: "cccc2", time: 5, message: "null" }, null, 7];
  assert.deepEqual(H.settle(bad, "inv"), []); assert.deepEqual(H.settle([claim("aaaa1", "Rude", 1, 2)], "inv", n => n !== "Rude"), [], "a swear word"); });

test("one name to a house: the first, till it's taken off. Anyone can take one off", () => {
  const a = claim("aaaa1", "Sam", 0, 0, "inv", 10), b = claim("aaaa2", "Mia", 3, 0, "inv", 20), far = claim("aaaa3", "Jo", 30, 0, "inv", 5), off = post("dddd1", 30, { k: "hx", h: "aaaa1" });
  assert.deepEqual(H.settle([b, a, far], "inv").map(c => c.n), ["Jo", "Sam"]); assert.deepEqual(H.settle([off, b, a, far], "inv").map(c => c.n), ["Jo", "Mia"]); assert.deepEqual(H.settle([{ k: "h", id: "aaaa1", time: 10, g: "inv", n: "Sam", x: 0, z: 0, y: 0 }, { k: "hx", h: "aaaa1", id: "aaaa1", time: 1 }], "inv"), [], "and as they're kept in the file"); });

test("the sign goes a couple of steps in front of you, on the house's side of the road, looking back at you", () => {
  const house = (x, z) => z < -12 && z > -22 && Math.abs(x) < 6, s = H.place({ x: 0, z: 0, yaw: 0 }, house, []); assert.ok(Math.abs(s.x) < .01 && Math.abs(s.z + 2.2) < .01); assert.ok(Math.cos(s.y - 0) > .99, "its face is to the south, to you");
  const road = [{ cls: 2, wd: 7, pts: [-50, 0, 50, 0] }], t = H.place({ x: 0, z: 2, yaw: 0 }, house, road); assert.ok(t.z < -3.5 - 1.3, `off the road: ${t.z}`); assert.ok(t.z > -12, "and not in the house"); assert.ok(Math.abs(H.kerb(road, 0, 0) + 3.5) < .01); assert.equal(H.kerb([], 0, 0), Infinity);
  assert.equal(H.place({ x: 0, z: 0, yaw: Math.PI }, house, []).why, "house"); assert.equal(H.place({ x: 0, z: -11, yaw: 0 }, house, []).why, "close"); assert.ok(!H.place({ x: 5, z: 0, yaw: -.25 }, house, []).why, "a little off to one side still finds it"); });

test("the signs: nothing in them flickers, they stand on the ground, and a click lands on the right one", () => {
  const list = [0, 1, 2, 3, 4, 5].map(i => ({ id: "aaaa" + i, n: "Sam", x: i * 12, z: i * 3, y: i * .9 })), y0 = list.map((_, i) => i * .3), g = H.signs(list, y0), n = g.positions.length / 3; assert.equal(g.colors.length, n * 3); assert.equal(g.uvs.length, n * 2); assert.ok([...g.uvs].every(v => v >= 0 && v <= 1)); assert.ok(n / 3 / list.length < 60, "light to draw");
  assert.deepEqual(fights([{ positions: g.positions, colors: g.colors, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }]), []);
  list.forEach((c, i) => { const eye = { x: c.x + Math.sin(c.y) * 4, y: y0[i] + 1.7, z: c.z + Math.cos(c.y) * 4 }, d = [c.x - eye.x, y0[i] + 1 - eye.y, c.z - eye.z], l = Math.hypot(...d), q = H.hit(list, y0, eye, d.map(v => v / l)); assert.equal(q?.i, i); assert.ok(Math.abs(q.t - l) < .1); assert.equal(H.hit(list, y0, eye, d.map(v => -v / l))?.i === i, false); assert.equal(H.hit(list, y0, eye, d.map(v => v / l), 1), null, "not through a wall"); });
  const [w, h] = H.sheet(H.MOST); assert.ok(w <= 1024 && h <= 4096, "a phone can hold the picture"); });

test("asking for a house to be updated writes an email to Ash, and sends nothing itself", () => {
  assert.equal(H.missing({ name: "", like: "Cream brick", sure: true })[0], "name"); assert.equal(H.missing({ name: "Sam", like: "x", sure: true })[0], "like"); assert.equal(H.missing({ name: "Sam", like: "Cream brick", sure: false })[0], "sure"); assert.equal(H.missing({ name: "Sam", like: "Cream brick", sure: true }), null);
  const m = H.email({ name: "sam smith", like: "Cream brick & a green roof", town: "Inverloch", link: "https://inverloch.prime3d.au/inverloch/explore/?at=1,2,3,0" }), u = new URL(m.href); assert.equal(u.protocol, "mailto:"); assert.match(u.pathname, /^Ashley@digital380\.com\.au$/); assert.equal(u.searchParams.get("subject"), "House update: Sam's house, Inverloch");
  for (const want of ["Cream brick & a green roof", "?at=1,2,3,0", H.OK]) assert.ok(u.searchParams.get("body").includes(want), want); assert.ok(!m.body.includes("Smith"), "the first name only"); });

test("the hourly job keeps the same claims the app shows (tools/board/homes.py)", () => {
  const dir = mkdtempSync(join(tmpdir(), "homes-")), kept = join(dir, "homes.json"), live = join(dir, "live"), run = lines => { writeFileSync(live, lines.map(l => JSON.stringify(l)).join("\n")); execFileSync("python3", [new URL("./board/homes.py", import.meta.url).pathname, kept, live]); return JSON.parse(readFileSync(kept, "utf8")); };
  const one = [claim("aaaa1", "Sam", 1.234, 2), claim("aaaa2", "Sam Smith", 50, 50), claim("aaaa3", "Zo\u00eb", 80, 2, "moo"), claim("aaaa4", "Shithead", 200, 2), post("aaaa5", 3, { k: "n", n: "A", t: "a note" })]; let d = run(one); assert.deepEqual(d.h.map(c => [c.id, c.g, c.n, c.x]), [["aaaa1", "inv", "Sam", 1.23], ["aaaa3", "moo", "Zo\u00eb", 80]]);
  d = run([]); assert.equal(d.h.length, 2, "they stay when the Worker's day is up"); d = run([post("eeee1", 200, { k: "hx", h: "aaaa1" })]); assert.deepEqual(d.h.map(c => c.id), ["aaaa3"], "and a name that's taken off leaves the file"); assert.deepEqual(d.x, ["aaaa1"]); assert.ok(!JSON.stringify(d).includes("Sam")); d = run([one[0]]); assert.deepEqual(d.h.map(c => c.id), ["aaaa3"], "for good");
  assert.deepEqual(H.settle([...d.h.map(c => ({ k: "h", ...c })), ...d.x.map(h => ({ k: "hx", h, id: h, time: 1 }))], "moo").map(c => c.n), ["Zo\u00eb"]); const yml = text(".github/workflows/board.yml"); assert.match(yml, /homes\.py/); assert.match(yml, /git add board\/inv\.json board\/homes\.json/); });

test("it's in Layers in Inverloch and Moorooka, not in Logan or the iPhone app, and never touches the sticks", () => {
  for (const want of [/more: \[T\.whatson\?\.layer, sale \? null : T\.sales\?\.layer, T\.claims\?\.layer\]/, /const claiming = \(inv \|\| cfg\.place === "moo"\) && !window\.EXPLORE_APP \? import/, /T\.claims\?\.frame\(\)/, /T\.claims\?\.dispose\(\)/, /BS\.town\.claims\?\.tapAt\(x, y\)/, /T\.claims\?\.tap\(cam, way, stop\)/, /dry: navigator\.webdriver === true/, /const MENUS = "[^"]*\.bs-home/]) assert.ok(want.test(app), String(want));
  for (const f of ["town3d/logan/services/services.mjs", "town3d/moorooka/council/council.mjs"]) assert.ok(/q\.once \? "menuitem"/.test(text(f)), f);
  assert.doesNotMatch(SRC, /touchstart|touchmove|touchend|pointerdown|pointermove|pointerup|setInterval/); assert.match(SRC, /held\(\)\) return; last = t; if \(P\.due\) draw\(\)/); });
