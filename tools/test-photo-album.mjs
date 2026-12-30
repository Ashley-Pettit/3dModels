// The photos you take on a computer (town3d/photo-album.mjs, and picAlbum in app.html): node --test tools/test-photo-album.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { installPhotoAlbum, where, writeTo } from "../town3d/photo-album.mjs";
const read = p => readFileSync(new URL(p, import.meta.url), "utf8"), app = read("../app.html"), src = read("../town3d/photo-album.mjs"), code = src.replace(/^\s*\/\/.*$/gm, "");
globalThis.IDBKeyRange ??= { bound: (a, b) => k => k >= a && k <= b }; URL.createObjectURL = () => "blob:x"; URL.revokeObjectURL = () => {};
const turn = () => new Promise(r => setImmediate(r)), E = { stopPropagation() {}, preventDefault() {} };

// just enough of a page, a store and a computer: `W.boxes` counts everything that would put a box of the computer's own up
const page = ({ dir = null, kept = null, full = false, broken = false } = {}) => { const W = { boxes: [], toasts: [], order: [], over: false, focus: true, full, clicks: 0 }, made = [];
  const el = tag => { const c = new Set(), e = { tag, hidden: false, inert: false, textContent: "", kids: [], attrs: {}, classList: { add: k => c.add(k), remove: k => c.delete(k), has: k => c.has(k) }, setAttribute(k, v) { e.attrs[k] = v; }, removeAttribute(k) { delete e[k]; }, append(...L) { e.kids.push(...L); }, replaceChildren(...L) { e.kids = L; }, matches: () => W.over, focus() {}, blur() {}, remove() { e.gone = true; }, click() { W.clicks++; W.saved = e.download; }, getContext: () => ({ drawImage() {} }), toBlob(r, type) { r(type); } }; made.push(e); return e; };
  const doc = W.doc = { createElement: el, body: el("body"), pointerLockElement: null, get fullscreenElement() { return W.full ? {} : null; }, exitFullscreen: async () => { W.full = false; W.order.push("out of full screen"); }, hasFocus: () => { W.asked = (W.asked || 0) + 1; return W.focus || W.asked > 4; } };
  const store = W.store = new Map(kept ? [["dir", kept]] : []), ask = async (mode, go) => broken ? null : go({ get: k => store.get(k), put: (v, k) => (store.set(k, v), k), delete: k => (store.delete(k), "gone"), getAll: r => [...store.keys()].filter(k => r(k)).sort().map(k => store.get(k)) }) ?? null;
  const F = W.F = { keys: new Set(["KeyW"]), on: { freeFor: () => W.order.push("mouse") }, fullAgain: () => W.order.push("full again") }, find = (cls, i = 0) => made.filter(e => e.className === cls)[i];
  const win = { navigator: { userAgent: "Windows NT 10.0", clipboard: { write: async L => { W.copied = L; } } }, ClipboardItem: class { constructor(o) { this.o = o; } }, createImageBitmap: async () => ({ width: 4, height: 3 }), ...(dir === "none" ? {} : { showDirectoryPicker: async o => { W.boxes.push("folder"); W.order.push(`box, ${F.keys.size} keys held, ${find("bs-picswait").hidden ? "no" : "a"} note`); W.opts = o; if (!dir) throw Object.assign(new Error(), { name: "AbortError" }); return dir; } }) };
  W.A = installPhotoAlbum({ root: el("div"), fly: () => F, toast: (t, ms, force) => W.toasts.push([t, force]), ask, win, doc }); W.find = find; W.btn = text => made.find(e => e.tag === "button" && e.textContent === text && !e.hidden); W.said = () => find("say").textContent; W.up = () => find("bs-piccard").classList.has("on"); W.grid = () => find("all").kids; return W; };
const folder = (name, files = {}, subs = {}) => ({ name, files, subs, bad: false, allowed: "granted", async queryPermission() { return this.allowed; }, async requestPermission() { this.allowed = "granted"; return "granted"; }, async getDirectoryHandle(n) { return subs[n] ||= folder(n); },
  async getFileHandle(n, o) { if (this.bad) throw Object.assign(new Error(), { name: "NotAllowedError" }); if (!o?.create && !(n in files)) throw Object.assign(new Error(), { name: "NotFoundError" }); return { createWritable: async () => ({ write: async b => { files[n] = b; }, close: async () => {} }) }; } });

test("taking photos, looking through them and copying one never puts a box of the computer's up", async () => {
  const W = page({ dir: folder("Holiday") }); for (const n of ["a.jpg", "b.jpg", "c.jpg"]) await W.A.take({ name: n, blob: n }); assert.ok(W.up()); assert.equal(W.said(), "\u2713 Photo saved to your album"); assert.equal([...W.store.keys()].length, 3);
  W.btn("See photos").onclick(E); await turn(); await turn(); assert.ok(W.A.up && !W.up()); assert.equal(W.grid().length, 3); assert.equal(W.F.keys.size, 0, "you're not still walking behind it"); W.grid()[0].onclick(E); W.btn("Copy picture").onclick(E); await turn(); assert.equal(await W.copied[0].o["image/png"], "image/png"); assert.deepEqual([W.boxes, W.clicks], [[], 0]);
  const L = [...W.store.values()].map(p => p.name); assert.deepEqual(L, ["a.jpg", "b.jpg", "c.jpg"], "in the order they were taken, even in the same millisecond"); assert.doesNotMatch(code, /showOpenFilePicker|showSaveFilePicker/); assert.equal(code.split("showDirectoryPicker(").length, 2); });

test("the newest is first, and one's deleted only on the second press", async () => {
  const W = page(); await W.A.take({ name: "a.jpg", blob: 1 }); await W.A.take({ name: "b.jpg", blob: 2 }); await W.A.open(); W.grid()[0].onclick(E); const del = W.btn("Delete"); del.onclick(E); await turn(); assert.equal(W.store.size, 2); assert.match(del.textContent, /Delete it from your album\?/); del.onclick(E); await turn(); await turn(); assert.deepEqual([...W.store.values()].map(p => p.name), ["a.jpg"]); assert.equal(W.grid().length, 1);
  const none = page(); await none.A.open(); assert.ok(!none.find("none").hidden && none.find("all").hidden); });

test("choose a folder once: the ones you've taken go in it, and new ones by themselves. Pictures itself gets a folder of their own inside it", async () => {
  const pics = folder("Pictures"), W = page({ dir: pics, full: true }); await W.A.take({ name: "a.jpg", blob: 1 }); await W.A.open(); W.focus = false; W.btn("Choose a folder").onclick(E); for (let i = 0; i < 40 && !W.toasts.length; i++) await new Promise(r => setTimeout(r, 100));
  assert.deepEqual(W.order, ["mouse", "out of full screen", "box, 0 keys held, a note", "full again"], "the game lets go before the box is up, and says it's waiting"); assert.ok(W.asked > 4, "and the note stays till the browser has its window back"); assert.ok(W.find("bs-picswait").hidden);
  assert.deepEqual(pics.subs["Explore photos"].files, { "a.jpg": 1 }); assert.deepEqual(pics.files, {}); await W.A.take({ name: "b.jpg", blob: 2 }); await W.A.take({ name: "b.jpg", blob: 3 }); assert.deepEqual(pics.subs["Explore photos"].files, { "a.jpg": 1, "b.jpg": 2, "b-2.jpg": 3 }); assert.equal(W.said(), "\u2713 Photo saved to Pictures \u203a Explore photos"); assert.deepEqual(W.boxes, ["folder"]); assert.equal(W.opts.startIn, "pictures");
  assert.equal(where({ dir: { name: "Holiday" }, sub: "" }), "Holiday"); });

test("the folder you chose before is kept, however it was kept. If the browser wants asking again, photos are still in the album meanwhile, and catch up", async () => {
  for (const keep of [d => d, d => ({ dir: d, sub: "" })]) { const d = folder("Holiday"), W = page({ kept: keep(d) }); await W.A.take({ name: "a.jpg", blob: 1 }); assert.deepEqual(d.files, { "a.jpg": 1 }); assert.equal(W.said(), "\u2713 Photo saved to Holiday"); assert.deepEqual(W.boxes, []); }
  const d = folder("Holiday"); d.allowed = "prompt"; const W = page({ kept: d }); await W.A.take({ name: "a.jpg", blob: 1 }); assert.equal(W.said(), "\u2713 Photo saved to your album"); await W.A.open(); W.btn("Turn it back on").onclick(E); for (let i = 0; i < 40 && !W.toasts.length; i++) await new Promise(r => setTimeout(r, 100)); assert.deepEqual(d.files, { "a.jpg": 1 }); assert.deepEqual(W.boxes, [], "it's the browser's own question, not a folder box");
  W.btn("Stop").onclick(E); await turn(); await turn(); assert.ok(!W.store.has("dir")); await W.A.take({ name: "b.jpg", blob: 2 }); assert.deepEqual(d.files, { "a.jpg": 1 }); });

test("nothing's lost: a folder that's gone, a browser that won't keep them, a box you shut", async () => {
  const d = folder("Holiday"), W = page({ kept: d }); await turn(); d.bad = true; await W.A.take({ name: "a.jpg", blob: 1 }); assert.equal(W.said(), "\u2713 Photo saved to your album. Holiday couldn't be reached"); assert.equal(W.store.size, 2);
  const B = page({ broken: true }); await B.A.take({ name: "a.jpg", blob: 1 }); assert.match(B.said(), /can't keep your photos/); assert.ok(!B.btn("See photos")); B.btn("Save it to your computer").onclick(E); assert.deepEqual([B.clicks, B.saved], [1, "a.jpg"]);
  const S = page({ dir: null }); await S.A.take({ name: "a.jpg", blob: 1 }); await S.A.open(); S.btn("Choose a folder").onclick(E); await new Promise(r => setTimeout(r, 900)); assert.ok(S.find("bs-picswait").hidden && S.A.up); assert.equal(S.store.size, 1); assert.deepEqual(S.toasts, []);
  const N = page({ dir: "none" }); await N.A.open(); assert.ok(!N.btn("Choose a folder"), "a browser that can't: the album's still there"); });

test("in the page: on a computer, fetched when it's first wanted, and gone with the town. The switch for it is Ash's", () => {
  assert.match(app, /const picAlbum = \(\) => picBook \|\|= import\(new URL\("photo-album\.mjs\?v=\d+"/); assert.match(app, /picBusy = false; if \(C\.photos\?\.own\) return C\.photos\.take\(\{ blob, name \}\); if \(picPick\) return picPC\(\{ blob, name \}\);/); assert.match(app, /picWait\.remove\(\); C\.photos\?\.shut\(\);/); assert.match(app, /const MENUS = "[^"]*\.bs-pics, \.bs-picswait, /); assert.match(app, /F\.fullAgain = firstFull;/);
  assert.match(app, /fold\("ash-photos", "Taking photos", isAsh\(\) && T\.car\?\.photos \? photoSec\(\) : null\)/); assert.match(app, /if \(T\.car\?\.photos\?\.own\) \{ const b = act\("photos", "Your photos"/);
  // Explore keeps back a toast it doesn't know (TOAST_KEEP), so these get past it
  const known = new RegExp(/TOAST_KEEP = \/(.*)\/;/.exec(app)[1]); for (const m of code.matchAll(/toast\((`[^`]*`|"[^"]*"), \d+(, true)?\)/g)) assert.ok(m[2] || known.test(m[1].slice(1)), m[1]);
  assert.doesNotMatch(code, /addEventListener|setInterval|fetch\(/); assert.equal(typeof writeTo, "function"); });

// "Have you built both? Give me an admin toggle to switch in settings" (Ash, 30 December 2026)
test("the album's on for everybody. Only Ash can switch it off, only for himself, and none waiting is lost as he turns it back on", async () => {
  const from = app.indexOf("    const picDesk = !picIOS"), part = app.slice(from, app.indexOf("    // Take photo anywhere, on a computer (Ash,", from)); assert.ok(from > 0 && part.length < 3000);
  const make = ({ ash = true, mouse = true, ios = false, loads = true } = {}) => { const W = { kept: {}, took: [], gone: 0, made: 0, opened: 0, read: 0, pc: [], shut: [] }, album = () => (W.made++, { take: async q => { W.took.push(q.name); }, open: () => { W.opened++; }, dispose: () => { W.gone++; } });
    const names = ["picIOS", "matchMedia", "isAsh", "localStorage", "TOWN3D", "document", "$", "BS", "T", "toast", "picPick", "picPC", "picDown", "picKept", "picShut", "okShut", "bigShut", "console", "bring"], T = {};
    const go = new Function(...names, `const C = {}; let pics = [], picAt = "a", picWas = "a"; const F = null; ${part.replace(/import\(/, "bring(")} return { C, wait: L => { pics = L; }, at: () => [picAt, picWas] };`);
    W.P = go(ios, () => ({ matches: mouse }), () => ash, { getItem: k => W.kept[k] ?? null, setItem: (k, v) => { W.kept[k] = v; }, removeItem: k => { delete W.kept[k]; } }, "town3d/", { baseURI: "https://prime3d.au/inverloch/explore/" }, () => null, { town: T }, T, (...t) => W.shut.push(t), true, q => W.pc.push(q.name), () => {}, () => { W.read++; }, () => { W.P?.wait([]); }, () => {}, () => {}, { warn() {} },
      async u => { W.from = String(u); if (!loads) throw Error("no signal"); return { installPhotoAlbum: album }; }); return W; };
  const W = make(), C = W.P.C; assert.equal(C.photos.own, true, "on to start with"); C.photos.set(false); assert.deepEqual([C.photos.own, W.kept["an3d-album"]], [false, "0"]); W.read = 0; W.P.wait([{ name: "a" }, { name: "b" }]); C.photos.set(true); assert.equal(C.photos.own, true); await turn(); await turn(); assert.deepEqual(W.took, ["a", "b"]); assert.equal(W.made, 1); assert.match(W.from, /^https:\/\/prime3d\.au\/inverloch\/explore\/town3d\/photo-album\.mjs\?v=\d+$/); assert.deepEqual(W.P.at(), [null, null]); assert.equal(W.read, 1, "the folder's read again");
  await C.photos.take({ name: "c" }); assert.equal(W.made, 1); C.photos.set(false); await turn(); assert.deepEqual([C.photos.own, W.gone, W.read], [false, 1, 2]); C.photos.set(true); assert.deepEqual(W.kept, {}); await C.photos.open(); assert.deepEqual([W.made, W.opened], [2, 1], "a new one, with the folder as it is now");
  // somebody else, even with it off in their browser, and a phone or tablet
  const other = make({ ash: false }); assert.equal(other.P.C.photos.own, true); other.kept["an3d-album"] = "0"; assert.equal(other.P.C.photos.own, true); assert.equal(make({ ios: true }).P.C.photos, null); assert.equal(make({ mouse: false }).P.C.photos, null);
  // no signal as it's fetched: the photo goes the usual way
  const off = make({ loads: false }); await off.P.C.photos.take({ name: "d" }); assert.deepEqual(off.pc, ["d"]); });
