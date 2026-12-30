// Another player up in Sky view isn't left standing where they went up from (Ash, 29 December 2026: "If a player is in sky view, remove their player from that location"). The real code from app.html, with made-up players.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, from); return app.slice(a, b); };
const upCode = cut("    const FIG = /", ", manOff") + ";\n" + cut("    const upTop = b =>", "\n"), seenCode = cut("    const known = b =>", "\n") + "\n" + upCode;
const about = (players, T = {}) => { const P = {}; new Function("P", "peers", "exSay", "performance", "T", `${seenCode}\n${cut("    const seenAs = ", "\n")}\n${cut("    P.list = () =>", "\n    // (holding on")}\n${cut("    P.arlos = () =>", "\n")}\nP.poseOf = ${cut("P.poseOf = id =>", "  // (where they are: the race").slice(11)}`)(P, new Map(Object.entries(players)), a => a, { now: () => 1000 }, T); return P; };
const who = (b, more = {}) => ({ name: "Rod", b: { x: 5, y: 1, z: 6, h: 2, p: 0, r: 0, k: "walk", fx: 0, free: false, ...b }, shown: { x: 5, y: 1, z: 6, h: 2, p: 0, r: 0 }, arlo: { x: 7, z: 6, h: 0, t: 900 }, ...more });

test("up in Sky view there's nobody there to draw, follow or walk a dog", () => {
  const down = about({ rod: who({}) }), up = about({ rod: who({ free: true }, { shown: null }) });
  assert.deepEqual([down.poseOf("rod").x, down.arlos().length], [5, 1]); assert.deepEqual([up.poseOf("rod"), up.arlos().length], [null, 0]);
});
test("they're still in town: Go to and invites have them, at the spot they went up from, even if they were never seen on foot", () => {
  const [q] = about({ rod: who({ free: true }, { shown: null }) }).list(); assert.deepEqual([q.name, q.free, q.high, q.x, q.z], ["Rod", true, false, 5, 6]);
});
test("up from a car, it's still there and still theirs: where it's drawn, not a place with nobody in it", () => {
  const P = about({ rod: who({ free: true, k: "car~m" }) }), [q] = P.list(); assert.deepEqual([q.k, q.free, P.poseOf("rod").x], ["car", true, 5]);
  const frame = cut("      for (const [id, q] of peers) { if (!q.b) continue;", "    const manAt = "); assert.match(frame, /depth > 1500 \|\| upTop\(q\.b\)\) q\.el\.hidden = true/, "with no name over it"); assert.match(frame, /\/\^moto~\/\.test\(q\.b\.k\) \? q\.b\.k \+ "u"/, "and a motorbike with nobody on it");
  assert.match(app, /!T\.walk && \(!T\.car\?\.in \|\| T\.car\.held\?\.\(\)\) && a\[4\] !== "none" \? 32 : 0/, "whoever's up there from a car says so");
});
test("a ghost in the T-rex fight stays, so a friend can bring them back", () => {
  const upTop = new Function(`${upCode}\nreturn upTop;`)(); assert.deepEqual([upTop({ k: "walk~a1", free: true }), upTop({ k: "ghost", free: true }), upTop({ k: "walk", free: false }), upTop(null)], [true, false, false, false]);
});
// (Ash, 30 December 2026: "If people have games off, do no render the dino or spud cars or anything to do with the fight")
test("with Games off nobody's in the potato hotrod or a ghost: a car of their colour with no seat for you, and a person", () => {
  const L = T => about({ rod: who({ k: "hotrod" }), ben: who({ k: "ghost" }), dad: who({ k: "car~0c8322b" }), jo: who({ k: "walk~a1" }) }, T).list().map(q => [q.k, q.kind]);
  assert.deepEqual(L({ gamesOn: true }), [["hotrod", "hotrod"], ["ghost", "ghost"], ["car", "car~0c8322b"], ["walk", "walk~a1"]]); assert.deepEqual(L({ gamesOn: false }), [["taken", "car"], ["walk", "walk"], ["car", "car~0c8322b"], ["walk", "walk~a1"]]);
  const reach = cut("    const RIDE_REACH = {", "\n"); assert.ok(!/\btaken:/.test(reach) && !/\btaken:/.test(cut("    const CLING_TOP = {", "\n")), "nothing to get in, or for the possum to hold on to");
  // what's drawn goes by that, and what they've taken by what they're really in: a car that's only drawn isn't one of the town's
  const frame = cut("      for (const [id, q] of peers) { if (!q.b) continue;", "        // where they are now, as near as can be told"); assert.match(frame, /: seenAs\(q\.b\.k\), \[base, lc\]/); assert.match(frame, /peerTook\?\.\(id, String\(q\.b\.k\)\.split\("~"\)\[0\], /);
});
test("the frame takes their figure, name and arrow away, and sets them down fresh", () => {
  const frame = cut("      for (const [id, q] of peers) { if (!q.b) continue;", "        // where they are now, as near as can be told");
  assert.match(frame, /const kind = gone\(q\.b\) \? "none" : /); assert.match(frame, /if \(!q\.parts\) \{ q\.el\.hidden = true; if \(gone\(q\.b\)\) \{ q\.shown = q\.glide = null; q\.el\.edge\.hidden = true; \} continue; \}/);
});
test("on the way down you're where you'll land, not under the view", () => {
  const mine = cut("    const mine = () => {", "\n    P.here ="), at = T => new Function("T", "F", "BS", "ground", "look", `let lastWalk = null;\n${mine}\nreturn mine();`)(T, { pos: { x: 100, y: 90, z: 0 }, yaw: 0, jumpH: 0 }, { fly: { home: { x: 1, z: 2, yaw: 0 } } }, () => 3, () => "walk");
  assert.deepEqual(at({ walk: true, tween: { b: { x: 40, y: 5, z: 9, yaw: 1 } } }).slice(0, 3), [40, 3, 9]); assert.deepEqual(at({ walk: true, tween: null }).slice(0, 3), [100, 3, 0]); assert.deepEqual(at({ walk: false, tween: { b: { yaw: 1, pitch: 0 } } }).slice(0, 3), [1, 3, 2], "up there: where you left yourself");
});
test("on a computer the note about who's up there is under how high you are, not on it", () => {  // (the height: 62 to 85 px down, and 60 to 98 in a window under 1,000 px wide)
  const up = "body\\.bstown\\.bsme:not\\(\\.bsdrive\\):not\\(\\.bswalk\\) ", at = r => +app.match(new RegExp(r))[1]; assert.match(app, new RegExp("@media not all and \\(pointer: coarse\\) \\{ " + up + "\\.bs-height:not"));
  assert.ok(at("@media not all and \\(pointer: coarse\\) \\{ " + up + "\\.bs-peer\\.bs-freenote \\{ top: (\\d+)px") >= 62 + 23 + 6); assert.ok(at("\\(max-width: 999px\\) \\{ " + up + "\\.bs-peer\\.bs-freenote \\{ top: (\\d+)px") >= 60 + 38 + 6); });
