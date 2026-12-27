// The iPhone app sends no name you typed and shows none that others did, as its privacy page says, and its invite links open the website (app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, `"${from.trim().slice(0, 50)}" isn't where it was in app.html`); return app.slice(a, b); };
const fight = win => new Function("window", "P", cut("    const NAMED = { s: 1", "    let sendRex = null;") + "\nreturn nameless;")(win, { nameOf: id => id === "b" ? "Player 7L5" : null });

test("the T-rex fight's words leave the app without the typed name", () => {
  const out = fight({ EXPLORE_APP: "ios" }), s = ["s", "f1", "Tom", 1, 2, 3];
  assert.deepEqual(out(s), ["s", "f1", "", 1, 2, 3]); assert.equal(s[2], "Tom", "the fight's own copy is left alone");
  assert.deepEqual(out(["join", "f1", "Tom", 9]), ["join", "f1", "", 9]); assert.deepEqual(out(["lob", "f1", "Tom", -1, ["Tom", "Player 7L5"]]), ["lob", "f1", "", -1, ["Host", "Player 7L5"]]);
  assert.deepEqual(out(["out", "f1", 12]), ["out", "f1", 12], "words with no name go as they are");
});

test("and come in without anyone else's", () => {
  const got = fight({ EXPLORE_APP: "ios" }); assert.deepEqual(got(["s", "f1", "Rod", 1, 2], "b"), ["s", "f1", "Player 7L5", 1, 2]);
  assert.deepEqual(got(["lob", "f1", "Rod", 8, ["Rod", "Linda"]], "b"), ["lob", "f1", "Player 7L5", 8, ["Player 7L5", "Player"]]); assert.equal(got(["back", "f1", "Rod", 1], "zz")[2], "A player");
});

test("the website is as it was", () => { const d = ["lob", "f1", "Tom", -1, ["Tom"]]; assert.equal(fight({})(d), d); assert.equal(fight({})(d, "b"), d); });

test("an invite link made in the app opens the website", () => {
  const src = cut("  function townShareUrl(kind", "\n  // (and a phone's own Share button"), at = (win, href, place = "inv") => { const u = new URL(href); return new Function("window", "BS", "location", src + "\nreturn townShareUrl;")(win, { town: { cfg: { place } } }, { pathname: u.pathname || "/", protocol: u.protocol, hostname: u.hostname, origin: u.origin }); };
  // (Inverloch's go to its own address wherever it's opened. The others' stay on the copy you're on, and the app's go to prime3d.au)
  for (const page of ["https://inverloch.prime3d.au/", "https://prime3d.au/inverloch/explore/", "https://ashley-pettit.github.io/3dModels/inverloch/explore/"]) assert.equal(at({}, page)("race", { race: "1" }), "https://inverloch.prime3d.au/inverloch/race/?race=1", page);
  assert.equal(at({ EXPLORE_APP: "ios" }, "capacitor://localhost/")("race", { race: "1", from: "Tom" }), "https://inverloch.prime3d.au/inverloch/race/?race=1&from=Tom");
  assert.equal(at({ EXPLORE_APP: "ios" }, "capacitor://localhost/", "moo")("race", { race: "1" }), "https://prime3d.au/moorooka/race/?race=1");
  for (const home of ["https://moorooka.prime3d.au/", "https://ashley-pettit.github.io/3dModels/"]) assert.equal(at({}, home + "moorooka/explore/", "moo")("race", { race: "1" }), home + "moorooka/race/?race=1");
  assert.equal(at({}, "http://localhost:8765/3dModels/inverloch/explore/")("race", { race: "1" }), "http://localhost:8765/3dModels/inverloch/race/?race=1", "a copy on a computer keeps to itself");
  assert.equal(at({}, "http://localhost/")("race"), null);
});
