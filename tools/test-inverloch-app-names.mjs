// The iPhone app sends no name you typed and shows none that others did, as its privacy page says, and its invite links open the website (app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, `"${from.trim().slice(0, 50)}" isn't where it was in app.html`); return app.slice(a, b); };
const fight = win => new Function("window", "P", "fairName", cut("    const NAMED = { s: 1", "    let sendRex = null;") + "\nreturn nameless;")(win, { nameOf: id => id === "b" ? "Visitor 7L5" : null }, n => n);

test("the T-rex fight's words leave the app without the typed name", () => {
  const out = fight({ EXPLORE_APP: "ios" }), s = ["s", "f1", "Tom", 1, 2, 3];
  assert.deepEqual(out(s), ["s", "f1", "", 1, 2, 3]); assert.equal(s[2], "Tom", "the fight's own copy is left alone");
  assert.deepEqual(out(["join", "f1", "Tom", 9]), ["join", "f1", "", 9]); assert.deepEqual(out(["lob", "f1", "Tom", -1, ["Tom", "Visitor 7L5"]]), ["lob", "f1", "", -1, ["Host", "Visitor 7L5"]]);
  assert.deepEqual(out(["out", "f1", 12]), ["out", "f1", 12], "words with no name go as they are");
});

test("and come in without anyone else's", () => {
  const got = fight({ EXPLORE_APP: "ios" }); assert.deepEqual(got(["s", "f1", "Rod", 1, 2], "b"), ["s", "f1", "Visitor 7L5", 1, 2]);
  assert.deepEqual(got(["lob", "f1", "Rod", 8, ["Rod", "Linda"]], "b"), ["lob", "f1", "Visitor 7L5", 8, ["Visitor 7L5", "Visitor"]]); assert.equal(got(["back", "f1", "Rod", 1], "zz")[2], "A visitor");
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

test("no letters and no Tell the team form in the app: both send the name you typed and what you wrote", () => {
  assert.match(app, /if \(!OFF\.has\("mail"\) && !window\.EXPLORE_APP\) try \{ T\.mail = townMail\(T\); \}/); assert.equal((app.match(/= townMail\(/g) || []).length, 1, "letters start in one place");
  assert.match(app, /if \(q\.id === "post"\) return T\.mail \? T\.mail\.card\(q, show, shut\) : window\.EXPLORE_APP \? show\(q, "G'day!/, "the postie still says something");
  assert.match(readFileSync(new URL("../town3d/inverloch-prime-menu.mjs", import.meta.url), "utf8"), /if \(!globalThis\.EXPLORE_APP\) opt\("say", "Tell the team"/);
});

test("its Settings have the privacy page, a way to reach us, and nothing about sending your name", () => {
  const about = cut("      const APP_PAGES = ", "      // suggested map changes"), draw = win => new Function("window", "el", "place", "CLAIMING", about + "\nreturn { priv, help };")(win, () => ({ innerHTML: "" }), "inv", false), app1 = draw({ EXPLORE_APP: "ios" }), web = draw({});
  for (const page of ["privacy", "support"]) { assert.ok((app1.priv.innerHTML + app1.help.innerHTML).includes(`https://prime3d.au/inverloch-3d/${page}/`), page); assert.ok(readFileSync(new URL(`../app-ios/pages/${page}/index.html`, import.meta.url), "utf8").includes("Inverloch Prime")); }
  assert.ok(!/sends the name you typed/.test(app1.priv.innerHTML)); assert.match(web.priv.innerHTML, /sends the name you typed/); assert.doesNotMatch(web.priv.innerHTML, /claim a house/, "nobody can, for now"); assert.equal(web.help, null);
});

test("the noticeboard stands there in the app with nobody's notes: none fetched, no button, nothing to open", () => {
  const board = cut("  function townBoard(T, m) {", "\n  function townSiteKit("), stop = board.indexOf("if (window.EXPLORE_APP) { draw();"), up = board.slice(0, stop), after = board.slice(stop);
  assert.ok(stop > 0); assert.match(after.split("\n")[0], /return P; \}$/, "the app stops there"); assert.ok(!/fetch\(/.test(up), "nothing is fetched before it");
  for (const web of ['class="bd-add"', "bs-boardb", "fetch(B.file", 'JSON.stringify({ k: "r"']) assert.ok(after.includes(web) && !up.includes(web), `the website still has ${web}`);
});

test("the umpire, the radio and the T-rex are heard in the app: its own sounds come with no status, where a website says 200", async () => {
  const line = cut("      voiceLoad(set, keys) {", "\n"), sound = new ArrayBuffer(8), gets = async (win, reply) => { const vbuf = {}; new Function("window", "fetch", "vbuf", "TOWN3D", `return { ${line} }.voiceLoad("umpire", ["oi"])`)(win, reply, vbuf, "town3d/"); return vbuf["umpire/oi"]; };
  const from = (ok, status) => async () => ({ ok, status, arrayBuffer: async () => sound }), app1 = { EXPLORE_APP: "ios" };
  assert.equal(await gets(app1, from(false, 0)), sound, "in the app"); assert.equal(await gets({}, from(true, 200)), sound, "on the website");
  for (const win of [app1, {}]) { assert.equal(await gets(win, from(false, 404)), null, "one that isn't there"); assert.equal(await gets(win, async () => { throw new TypeError("Load failed"); }), null, "no internet"); }
  assert.equal(await gets({}, from(false, 0)), null);
});
