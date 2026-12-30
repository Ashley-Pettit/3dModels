// Go to's search on a poor connection, messages clear of the panels, the line about tapping a car again, and each town its own app (Ash, 30 December 2026: "Fix the list known issues").
// Run: node --test tools/test-inverloch-panels-on-a-phone.mjs. The built pages' app ids and version.json are checked in tools/check-explore-pages.py
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = read("app.html"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const wait = ms => new Promise(r => setTimeout(r, ms));

// Go to's box with a finder that answers when it's told to. here: what's on the map for what's typed
const box = (here = []) => {
  const B = { rows: [], said: "", picked: [], asked: 0, on: {} }, inp = { value: "", addEventListener: (k, f) => { B.on[k] = f; }, blur() {} }, list = { scrollTop: 0 };
  const fetch = (u, { signal }) => new Promise((ok, no) => { B.asked++; B.give = names => ok({ json: async () => names.map(n => ({ display_name: n, lat: "-38.6", lon: "145.7" })) }); B.lose = () => no(new Error("offline")); signal.addEventListener("abort", () => no(new Error("aborted"))); });
  new Function("B", "inp", "ul", "fetch", "here", `const G = { close: () => { B.shut = true; } }, QLD = false, net = null, dead = false, F = { pos: { x: 0, z: 0 } }, toLL = () => [-38.6, 145.7], suggestions = () => ["the usual"], local = () => here, gaming = false, gamesTab = () => {}; let ctl = null, sugT = 0, items = [];
    const show = L => { B.rows = items = L; ul.scrollTop = 0; }, say = t => { B.said = t; }, pick = k => B.picked.push(items[k].text);` + cut("    const suggest = async (q", "    inp.onkeyup = ")).call(null, B, inp, list, fetch, here);
  B.type = t => { inp.value = t; B.on.input(); }; B.enter = () => inp.onkeydown({ key: "Enter", stopPropagation() {}, preventDefault() {} }); B.names = () => B.rows.map(r => r.text); B.list = list; return B; };

test("what's on the map comes up as you type, without waiting for the finder online", async () => {
  const B = box([{ text: "FoodWorks" }]); B.type("food"); assert.deepEqual(B.names(), ["FoodWorks"]); assert.equal(B.asked, 0); await wait(330); assert.equal(B.asked, 1);
  B.list.scrollTop = 40; B.give(["Foodworks Lane, Inverloch"]); await wait(5); assert.deepEqual(B.names(), ["FoodWorks", "Foodworks Lane, Inverloch"]); assert.equal(B.list.scrollTop, 40, "where you'd scrolled to is kept"); assert.equal(B.said, ""); });

test("a house number's addresses go first, but not once you've had time to go for what's there", async () => {
  const quick = box([{ text: "Scarborough Street" }]); quick.type("12 scarb"); await wait(330); quick.give(["12, Scarborough Street"]); await wait(5); assert.deepEqual(quick.names(), ["12, Scarborough Street", "Scarborough Street"]);
  const slow = box([{ text: "Scarborough Street" }]); slow.type("12 scarb"); await wait(1400); slow.give(["12, Scarborough Street"]); await wait(5); assert.deepEqual(slow.names(), ["Scarborough Street", "12, Scarborough Street"]); });

test("it says what it's doing, and when it's offline it says so", async () => {
  const B = box(); B.type("zzqq"); assert.match(B.said, /^Looking for an address/); await wait(330); B.lose(); await wait(5); assert.match(B.said, /online/);
  const none = box(); none.type("zzqq"); await wait(330); none.give([]); await wait(5); assert.match(none.said, /^Nothing found/);
  const near = box([{ text: "FoodWorks" }]); near.type("food"); await wait(330); near.lose(); await wait(5); assert.equal(near.said, "", "there's something to go to, so nothing about the finder"); });

test("Enter on a house number waits for the address. On a name it goes to the first there is", async () => {
  const B = box([{ text: "Scarborough Street" }]); B.type("12 scarb"); B.enter(); assert.deepEqual(B.picked, []); await wait(330); B.give(["12, Scarborough Street"]); await wait(5); assert.deepEqual(B.picked, ["12, Scarborough Street"]);
  const name = box([{ text: "FoodWorks" }]); name.type("food"); name.enter(); assert.deepEqual(name.picked, ["FoodWorks"]);
  const on = box([{ text: "Scarborough Street" }]); on.type("12 scarb"); on.enter(); on.type("12 scarbo"); await wait(330); on.give(["12, Scarborough Street"]); await wait(5); assert.deepEqual(on.picked, [], "typing on after Enter takes it back"); });

test("tapping a car says to tap it again, on foot and from Sky view", () => {
  const says = [...app.matchAll(/toast\((?:c\.go \? `Tap it again to \$\{c\.say\}\.` : )?c\.own\?\.moto \? "Tap the motorbike again to ride\." : "Tap the car again to drive\.", (\d+)(, true)?\)/g)]; assert.equal(says.length, 2);
  for (const s of says) assert.ok(s[2], "forced: in a town a message that isn't on TOAST_KEEP's list doesn't show"); });

test("a place isn't said twice in Go to", () => { const line = cut('sub: where || (typeof q.at === "string"', ", x, z, near: q"), sub = (name, at) => new Function("q", "where", `return { ${line} }.sub;`)({ name, at }, "");
  assert.equal(sub("The plane in Alexander Park", "in Alexander Park"), ""); assert.equal(sub("The plane", "at the old airfield"), "At the old airfield"); assert.equal(sub("The bus", undefined), ""); });

test("messages keep clear of the panels' titles, and Moorooka's top row clear of itself", () => {
  const css = app.slice(0, app.indexOf("</style>", app.indexOf(".bs-me:not([hidden])) .toast"))); for (const [size, open] of [["(max-width: 699px)", "bs-me"], ["(max-width: 699px), (max-height: 520px)", "bs-invite-pick"], ["(min-width: 700px) and (max-width: 1160px)", "bs-me"]]) assert.ok(css.includes(`@media ${size} { body.bsfly:has(.${open}:not([hidden])) .toast {`), `${size}, ${open}`);
  assert.match(css, /@media \(min-width: 1000px\) \{ body\.bstown:has\([^{]*#?bsLidBtn[^{]*\.bs-town-mode \{ left: min\(50%, calc\(100% - 522px\)\); \} \}/); });

test("each town asks for its own version.json", () => { assert.match(app, /new URL\(document\.querySelector\('meta\[name="an-version"\]'\)\?\.content \|\| "version\.json", location\.href\)/); assert.match(read("build.py"), /q\("an-version"\) \|\| "version\.json"/); });

test("the iPhone app's support page says what a phone has", () => { const t = read("app-ios/pages/support/index.html"); assert.doesNotMatch(t, /right stick/); assert.match(t, /Move stick/); });
