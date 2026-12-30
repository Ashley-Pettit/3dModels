// What Explore keeps for longer than a day (the noticeboard, the houses people claim, and the visits), in Ash's Worker (tools/posts-worker/worker.js), run here on a real SQLite: node --test tools/test-inverloch-kept-posts.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import * as H from "../town3d/home-claims.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), src = text("tools/posts-worker/worker.js"), app = text("app.html"), readme = text("tools/posts-worker/README.md");
const worker = (await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"))).default, BOARD = "explore-inverloch-board-v7k3q", USAGE = "explore-3dmodels-usage-v6q3p";
// D1, as far as the Worker uses it. The tables are the ones the notes give
const D1 = () => { const db = new DatabaseSync(":memory:"); for (const s of ["CREATE TABLE posts (id TEXT PRIMARY KEY, topic TEXT NOT NULL, time INTEGER NOT NULL, exp INTEGER NOT NULL, msg TEXT NOT NULL, who TEXT NOT NULL DEFAULT '')", "CREATE TABLE settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)", "CREATE TABLE fails (who TEXT NOT NULL, time INTEGER NOT NULL)", "CREATE TABLE hidden (topic TEXT NOT NULL, id TEXT NOT NULL, time INTEGER NOT NULL, PRIMARY KEY (topic, id))", ...readme.match(/^CREATE [^\n;]*kept[^\n;]*/gm)]) db.exec(s);
  const prepare = sql => { const s = db.prepare(sql), q = args => ({ bind: (...a) => q(a), all: async () => ({ results: s.all(...args) }), first: async k => { const r = s.get(...args); return r ? k ? r[k] : r : null; }, run: async () => s.run(...args), go: () => s.run(...args) }); return q([]); };
  return { db, prepare, batch: async L => { assert.ok(L.length < 50); db.exec("BEGIN"); try { L.forEach(s => s.go()); db.exec("COMMIT"); } catch (e) { db.exec("ROLLBACK"); throw e; } } }; };
const PASS = "a-test-word"; let sender = 0; const box = () => { const env = { DB: D1() }, ask = (path, o = {}) => worker.fetch(new Request("https://x.test/" + path, { ...o, headers: { "CF-Connecting-IP": "10.0.0." + ++sender, ...o.headers } }), env);
  return { env, ask, get: async w => (await ask("kept/" + w)).json(), visits: async () => (await (await ask("kept/usage", { headers: { "X-Edits-Pass": PASS } })).json()).v, set: () => { env.DB.db.prepare("INSERT INTO settings VALUES ('edits-open', ?)").run(String(Math.floor(Date.now() / 1000) + 900)); return ask("edits/inverloch/check", { method: "POST", headers: { "X-Edits-Pass": PASS } }); }, post: async (topic, b) => { const r = await ask(topic, { method: "POST", body: typeof b === "string" ? b : JSON.stringify(b) }); assert.equal(r.status, 200); return r.json(); }, live: async t => (await (await ask(t + "/json?poll=1&since=all", { headers: { "X-Edits-Pass": PASS } })).text()).split("\n").filter(Boolean).map(l => JSON.parse(l)) }; };
const back = async (days, f) => { const was = Date.now; Date.now = () => was() - days * 864e5; try { return await f(); } finally { Date.now = was; } };

test("a note stays 30 days, three reports take it down, and so does Ash", async () => {
  const B = box(); await B.set(); const a = await B.post(BOARD, { k: "n", n: "  Sam ", t: "Lost dog", c: 7 }), b = await B.post(BOARD, { k: "n", t: "Rude" }), c = await B.post(BOARD, { k: "n", n: "Jo", t: "Taken down" }); await back(31, () => B.post(BOARD, { k: "n", n: "Old", t: "Gone by now" })); await back(20, () => B.post(BOARD, { k: "n", n: "Mid", t: "Still up" }));
  for (const junk of ["not json", "[1]", { k: "n", t: "  " }, { k: "zz" }]) await B.post(BOARD, junk);
  await B.post(BOARD, { k: "r", r: b.id }); let d = await B.get("board"); const by = id => d.m.find(q => q.id === id); assert.equal(d.m[0].t, "Still up", "the oldest first"); assert.deepEqual(d.m.map(q => q.t).sort(), ["Lost dog", "Rude", "Still up", "Taken down"]); assert.deepEqual(by(a.id), { id: a.id, time: a.time, k: "n", n: "Sam", t: "Lost dog", c: 2 }); assert.equal(by(b.id).n, "A local"); assert.equal(d.r[b.id].length, 1);
  await B.post(BOARD, { k: "r", r: b.id }); await B.post(BOARD, { k: "r", r: b.id }); assert.ok(!(await B.get("board")).m.some(q => q.id === b.id));
  const r = await B.ask("hide/" + BOARD, { method: "POST", body: c.id, headers: { "X-Edits-Pass": PASS } }); assert.equal(r.status, 200); d = await B.get("board"); assert.ok(!d.m.some(q => q.id === c.id)); assert.deepEqual(d.h, [c.id]); assert.ok(!JSON.stringify(B.env.DB.db.prepare("SELECT * FROM kept").all()).includes("Taken down"));
});

test("a claimed house stays till its name's taken off, and then the name's nowhere", async () => {
  const B = box(), sam = await back(500, () => B.post(BOARD, { k: "h", g: "inv", n: "Sam", x: 10.123, z: -20.5, y: 1.23456 })), zoe = await B.post(BOARD, { k: "h", g: "moo", n: "Zo\u00eb", x: 1, z: 2, y: 0 });
  for (const bad of [{ n: "Sam Smith" }, { n: "12" }, { n: "" }, { g: "logan" }, { x: "1" }, { z: 1e6 }]) await B.post(BOARD, { k: "h", g: "inv", n: "Al", x: 50, z: 50, y: 0, ...bad });
  let d = await B.get("homes"); assert.deepEqual(d.h, [{ id: sam.id, time: sam.time, g: "inv", n: "Sam", x: 10.12, z: -20.5, y: 1.235 }, { id: zoe.id, time: zoe.time, g: "moo", n: "Zo\u00eb", x: 1, z: 2, y: 0 }]);
  const as = async p => H.ask(async u => { const url = new URL(u); return B.ask(url.pathname.slice(1) + url.search); }); assert.deepEqual(H.settle(await as(), "inv").map(c => c.n), ["Sam"], "what the app makes of it"); assert.deepEqual(H.settle(await as(), "moo").map(c => c.n), ["Zo\u00eb"]);
  await B.post(BOARD, { k: "hx", h: zoe.id }); const got = await as(); assert.ok(got.whole); assert.deepEqual(H.settle(got, "moo"), []); assert.deepEqual((await B.get("homes")).h.map(c => c.n), ["Sam"]); assert.ok(!(await B.live(BOARD)).some(e => e.message.includes("Zo\u00eb")), "nor in the last day's posts");
  const note = await B.post(BOARD, { k: "n", n: "Jo", t: "Hi" }); await B.post(BOARD, { k: "hx", h: note.id }); assert.ok((await B.get("board")).m.some(q => q.id === note.id) && (await B.live(BOARD)).some(e => e.id === note.id), "that only works on a house");
});

test("a visit's kept once, with its longest time, for 400 days", async () => {
  const B = box(); await B.set(); const s = Math.floor(Date.now() / 1000) - 600, v = { k: "v", i: "abc123def0", u: "user1234", n: "Tom<b>", p: "inv", s, d: 60, m: 1, a: 0, v: "7eb8b954", r: "google" }; for (const d of [60, 360, 300]) await B.post(USAGE, { ...v, d });
  for (const bad of [{ i: "x" }, { d: 0 }, { s: s - 5 * 86400 }, { d: "lots" }]) await B.post(USAGE, { ...v, i: "zzz999zzz9", ...bad }); await back(401, () => B.post(USAGE, { ...v, i: "old000old0", s: Math.floor(Date.now() / 1000) - 60 }));
  assert.deepEqual((await B.visits()), [{ i: "abc123def0", u: "user1234", n: "Tomb", p: "inv", m: 1, a: 0, v: "7eb8b95", r: "google", s, d: 360 }]); assert.equal((await B.live(USAGE)).filter(e => e.message.includes("abc123def0")).length, 3, "the live list's as it was");
});

test("who's visited is only for whoever has the admin password, and anyone can still be counted", async () => {
  const B = box(), v = { k: "v", i: "abc123def0", u: "user1234", n: "Sam", p: "inv", s: Math.floor(Date.now() / 1000) - 600, d: 60 }, look = (path, pass) => B.ask(path, pass ? { headers: { "X-Edits-Pass": pass } } : {}), LIVE = USAGE + "/json?poll=1&since=all"; await B.post(USAGE, v);
  for (const p of ["kept/usage", LIVE]) assert.equal((await look(p, "first-in")).status, 401, "reading can't be what sets the password"); assert.equal(B.env.DB.db.prepare("SELECT COUNT(*) AS n FROM settings").get().n, 0); await B.set();
  for (const p of ["kept/usage", LIVE]) { for (const pass of ["", "short", "not-the-word"]) { const r = await look(p, pass); assert.equal(r.status, 401, `${p} ${pass}`); assert.ok(!(await r.text()).includes("Sam")); } const r = await look(p, PASS); assert.equal(r.status, 200); assert.ok((await r.text()).includes("Sam")); }
  const from = { "CF-Connecting-IP": "10.9.9.9" }; for (let i = 0; i < 10; i++) assert.equal((await B.ask("kept/usage", { headers: { ...from, "X-Edits-Pass": "guess-" + i } })).status, 401); assert.equal((await B.ask("kept/usage", { headers: { ...from, "X-Edits-Pass": PASS } })).status, 429, "ten guesses and it stops listening");
  assert.equal((await B.ask("kept/board")).status, 200); assert.equal((await B.ask(BOARD + "/json?poll=1&since=all")).status, 200); assert.equal((await B.ask("kept/homes")).status, 200);
});

test("Settings, Usage asks with the saved password, and one that's turned down locks Admin, so it isn't sent twice", async () => {
  const at = app.indexOf("  const usageNo ="), src = app.slice(at, app.indexOf("  // Is it Ash, by the name typed?", at)); let pass = "", status = 200; const sent = [], get = async (u, o) => { sent.push([u, o.headers["X-Edits-Pass"]]); return new Response(JSON.stringify({ v: [{ i: "a", s: 1, d: 5 }, { i: "b", s: 2, d: 5 }, { i: "c", s: 3, d: 0 }] }), { status }); };
  const load = new Function("editsPass", "fetch", "USAGE_FILE", src + "\nreturn usageLoad;")(() => pass, get, "https://x.test/kept/usage"), why = async () => { try { await load(); return ""; } catch (e) { return e.why; } };
  assert.equal(await why(), "none"); assert.equal(sent.length, 0); pass = PASS; assert.deepEqual((await load()).map(v => v.i), ["b", "a"]); assert.deepEqual(sent, [["https://x.test/kept/usage", PASS]]);
  status = 401; assert.equal(await why(), "wrong"); status = 429; assert.equal(await why(), "wait"); status = 502; assert.equal(await why(), 502); assert.match(app, /if \(e\?\.why === "wrong"\) \{ adminSet\(""\);/);
});

test("what GitHub had kept comes in once, with the last day's posts, and nothing that's been taken off", async () => {
  const B = box(); await B.set(); const was = globalThis.fetch, t = Math.floor(Date.now() / 1000), files = { "board/board/inv.json": { m: [{ id: "note1note1", time: t - 9e5, k: "n", n: "Ash", t: "Hey dad!", c: 3 }], r: {}, h: ["downdown1"] }, "board/board/homes.json": { h: [{ id: "home1home1", time: t - 9e4, g: "inv", n: "Ash", x: 1, z: 2, y: 3 }, { id: "home2home2", time: t - 9e4, g: "inv", n: "Off", x: 40, z: 2, y: 3 }], x: [] }, "usage/usage/visits.json": { v: [{ i: "long11", u: "", n: "A", p: "moo", s: t - 9e4, d: 500, m: 0, a: 0, v: "" }, { i: "short1", u: "", n: "B", p: "moo", s: t - 900, d: 60, m: 0, a: 0, v: "" }] } };
  B.env.DB.db.prepare("INSERT INTO posts VALUES (?, ?, ?, ?, ?, '')").run("p1", USAGE, t - 60, t + 9e4, JSON.stringify({ k: "v", i: "short1", u: "", n: "B", p: "moo", s: t - 900, d: 800 })); B.env.DB.db.prepare("INSERT INTO posts VALUES (?, ?, ?, ?, ?, '')").run("p2", BOARD, t - 60, t + 9e4, JSON.stringify({ k: "hx", h: "home2home2" }));
  try { globalThis.fetch = async u => { const k = Object.keys(files).find(f => String(u).endsWith(f)); return new Response(JSON.stringify(files[k]), { status: k ? 200 : 404 }); };
    assert.deepEqual((await (await B.ask("kept/bring")).json()).brought, { note: 1, home: 1, visit: 2 }); assert.deepEqual((await B.visits()).map(q => [q.i, q.d, q.n]), [["long11", 500, "A"], ["short1", 800, "B"]]); assert.deepEqual((await B.get("homes")).h, [files["board/board/homes.json"].h[0]]); assert.equal((await B.get("board")).m[0].t, "Hey dad!");
    await B.post(BOARD, { k: "hx", h: "home1home1" }); assert.equal((await (await B.ask("kept/bring")).json()).done, "already"); assert.deepEqual((await B.get("homes")).h, []); } finally { globalThis.fetch = was; }
});

test("the app asks the Worker for all three, and nothing it loads for Inverloch, Moorooka or Logan is from this repository on GitHub", () => {
  for (const k of ["board", "usage"]) assert.ok(app.includes(`"https://explore-posts.ashley-98e.workers.dev/kept/${k}"`), k); assert.match(H.KEPT ?? text("town3d/home-claims.mjs"), /workers\.dev\/kept\/homes/); for (const f of [app, text("town3d/home-claims.mjs")]) assert.ok(!/raw\.githubusercontent\.com\/Ashley-Pettit\/3dModels/i.test(f));
  assert.ok(!/^export (?!default)/m.test(src), "Cloudflare takes any other export for a Worker of its own");
});
