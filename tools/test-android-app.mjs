// The Android app (app-android/): what its page gets from the phone, and that it leaves out what the iPhone app does. node --test tools/test-android-app.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = read("app.html"), js = read("app-android/web/phone.js");

// a page with just enough in it, and a phone that writes down what it's asked for
const open = ({ esc = () => {}, first = false, going = null } = {}) => { const asked = [], heard = {}, went = [], seen = [], navigator = {}, body = { dispatchEvent: e => { went.push(`${e.type} ${e.code}`); if (e.type === "keydown") esc(seen); } };
  const window = { Capacitor: { nativePromise: async (who, method, what) => { asked.push([who, method, what]); } } };
  class Reader { readAsDataURL(b) { b.arrayBuffer().then(a => { this.result = `data:${b.type};base64,${Buffer.from(a).toString("base64")}`; this.onload(); }); } }
  class Observer { observe() {} takeRecords() { return seen.splice(0); } disconnect() {} }
  class Key { constructor(type, o) { Object.assign(this, { type }, o); } }
  const document = { addEventListener: (t, f) => { heard[t] = f; }, documentElement: {}, body, activeElement: null, querySelectorAll: q => going && q === ".bs-gps-box input" ? [going] : [], querySelector: q => first && q === ".bs-wel-go" ? { offsetParent: body } : null };
  new Function("window", "navigator", "document", "FileReader", "MutationObserver", "KeyboardEvent", "fetch", js)(window, navigator, document, Reader, Observer, Key, async u => ({ blob: async () => new Blob([u], { type: "image/jpeg" }) }));
  return { asked, heard, went, window, navigator }; };
const settle = () => new Promise(r => setTimeout(r, 20)), pic = () => new File(["hello"], "inverloch-photo.jpg", { type: "image/jpeg" });

test("a link and a photo go to the phone's own share sheet", async () => { const W = open(); await W.navigator.share({ title: "Race", text: "Come on", url: "https://inverloch.prime3d.au/" });
  assert.deepEqual(W.asked[0], ["PhoneFiles", "share", { title: "Race", text: "Come on https://inverloch.prime3d.au/", files: [] }]);
  await W.navigator.share({ files: [pic()] }); assert.deepEqual(W.asked[1][2].files, [{ name: "inverloch-photo.jpg", type: "image/jpeg", data: Buffer.from("hello").toString("base64") }]);
  assert.ok(W.navigator.canShare({ files: [pic()] })); assert.ok(W.navigator.canShare({ url: "x" })); assert.ok(!W.navigator.canShare({ files: [new File(["x"], "a.pdf", { type: "application/pdf" })] })); assert.ok(!W.navigator.canShare({}));
  await assert.rejects(W.navigator.share({ files: [new File(["x"], "a.pdf", { type: "application/pdf" })] }), TypeError); });

test("a photo the page downloads goes in the phone's pictures, and a link anywhere else is left alone", async () => { const W = open(); let stopped = 0; const click = a => W.heard.click({ target: { closest: () => a }, preventDefault: () => { stopped++; } });
  click({ href: "blob:https://localhost/1", download: "inverloch-photo.jpg" }); await settle(); assert.equal(stopped, 1); assert.equal(W.asked[0][1], "save"); assert.equal(W.asked[0][2].name, "inverloch-photo.jpg"); assert.equal(W.asked[0][2].type, "image/jpeg");
  click({ href: "https://prime3d.au/logan-lidar/app/x.exe", download: "" }); click(null); await settle(); assert.equal(stopped, 1); assert.equal(W.asked.length, 1); });

test("Back is Esc: it says if it shut something, and never starts the town from the first screen", () => {
  const shuts = open({ esc: seen => seen.push({}) }); assert.equal(shuts.window.anBack(), true); assert.deepEqual(shuts.went, ["keydown Escape", "keyup Escape"]);
  assert.equal(open().window.anBack(), false, "nothing open, so the phone asks for one more to leave"); const W = open({ first: true, esc: seen => seen.push({}) }); assert.equal(W.window.anBack(), false); assert.deepEqual(W.went, []);
  const heard = [], box = up => ({ offsetParent: up ? {} : null, dispatchEvent: e => { heard.push(e.type); } }), G = open({ going: box(true) }); G.window.anBack(); assert.deepEqual([heard.length, G.went.length], [2, 0], "Go to only hears Esc in its own box");
  const shut = open({ going: box(false) }); shut.window.anBack(); assert.deepEqual([heard.length, shut.went.length], [2, 2], "and not when it's shut"); });

test("app.html says which app it is, leaves the same out of both, and looks for no website files in it", () => {
  assert.match(app, /window\.EXPLORE_APP === "android" \? "Android" : "iPhone"\} app \$\{window\.EXPLORE_APP_BUILD\}/); assert.ok(!/EXPLORE_APP\s*[!=]==?\s*"ios"/.test(app), "what's left out goes by there being an app, not which");
  for (const s of ['navigator && location.protocol === "https:" && !window.EXPLORE_APP) navigator.serviceWorker', 'window && location.protocol === "https:" && !window.EXPLORE_APP) setTimeout(() => caches']) assert.ok(app.includes(s), s);
  assert.match(app, /\$\{window\.EXPLORE_APP === "android" \? "android" : "support"\}\//); assert.ok(read("app-android/pages/index.html").includes("Inverloch-Prime.apk")); });

test("the app asks the phone for the internet and nothing else, and the testers' key is only theirs", () => {
  assert.deepEqual([...read("app-android/android/app/src/main/AndroidManifest.xml").matchAll(/uses-permission android:name="([^"]+)"/g)].map(m => m[1]), ["android.permission.INTERNET"]);
  const g = read("app-android/android/app/build.gradle"), release = /release \{[\s\S]*?\n {8}\}/.exec(g.slice(g.indexOf("buildTypes")))[0]; assert.match(release, /signingConfigs\.play/); assert.ok(!release.includes("tester")); assert.equal((g.match(/applicationIdSuffix "\.test"/g) || []).length, 2); });
