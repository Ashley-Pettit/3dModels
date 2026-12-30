// explore-posts: the message box behind Explore's noticeboard, chat, letters, map suggestions, crash notes and visit counts.
//
// Why: on 21 December 2026 ntfy.sh began refusing every post sent from a web page (any Origin header: 403, "blocked", code 40399),
// so "Pin it" said "That didn't pin" (Ash: "Fix"). Ash chose a Worker of his own that keeps the posts itself, with no ntfy.
// It speaks ntfy's language so the app and the hourly jobs only change the address:
//   POST /<topic>                         body = the message (4 KB at most)  ->  {id, time, expires, event: "message", topic, message}
//   GET  /<topic>/json?poll=1&since=12h   (or since=all, or a unix time)      ->  one JSON line per message, oldest first
// Only Explore's own topics are accepted. Posts are kept 24 hours (the jobs copy what's kept for longer into their files every hour).
// A sender (a hash of their address, never the address) can post 20 times a minute at most.
// Storage: D1 database "explore-posts" (binding DB), table posts(id, topic, time, exp, msg, who).
// Map edits (Ash, 21 December 2026: "I can't remember the github key for the construction worker, is it possible to use a cloudflare
// worker instead?" ... "Yes"): a construction worker playing as Ash saves the town's map edits here, with a password, in place of the
// GitHub key; every town loads them with its published edits.json.
//   POST /edits/<town>        header X-Edits-Pass, body {town, v, paint, gone}   ->  {ok, id}
//   POST /edits/<town>/check  header X-Edits-Pass                                ->  {ok}  (Settings, Admin is opened with it)
//   GET  /edits/<town>/all                                                       ->  {paint: [...], gone: {kind: [...]}} (every save, in order)
// The password (the app calls it the admin password): only a salted hash is kept, in the settings table. 10 wrong tries an hour from one
// sender, then it waits. Everybody has the box for it since 30 December 2026 (Ash: "Make admin features no longer name based, instead under
// admin they type password"), so the first one typed can't just become it any more: README.md says how to change it.
// Tables: edits(id, town, time, json), settings(k, v), fails(who, time).
// Taking a post down (Ash, 21 December 2026: "The only thing I care about is removing post. Can cloudflare worker do that?" ... "Yes"),
// with the same map edits password, in place of the GitHub key:
//   POST /hide/<topic>   header X-Edits-Pass, body = the post's id   ->  {ok}  (gone from /<topic>/json straight away)
//   GET  /hide/<topic>                                               ->  ["id", ...] every post taken down (the app and the
//                                                                        hourly jobs skip these in their kept files too)
// Table: hidden(topic, id, time). To put one back: delete its row in the D1 console.
// What's kept for longer than a day (Ash, 29 December 2026, moving it off GitHub so the repo can go private: "okay do that"). GitHub's
// hourly jobs used to copy it into files on the repo's `board` and `usage` branches; now each post is filed as it comes in, and these
// give the same shapes those files had:
//   GET  /kept/board   ->  {at, m: [notes, 30 days], r: {note: [reports]}, h: [ids taken down]}
//   GET  /kept/homes   ->  {at, h: [claimed houses, till they're taken off], x: []}
//   GET  /kept/usage   header X-Edits-Pass  ->  {at, v: [visits, 400 days, each once with its longest time]}
//   GET  /kept/bring   ->  brought in what those files had, once
//   GET  /kept/said?ago=3600  ->  {at, m: [{id, time, g: which town, n: who, t: what they said}]} what's been said in Chat, a week at most, the
//                          newest 60, oldest first; ago: since this many seconds ago (Ash, 29 December 2026: "if someone msgs me whilst im not in
//                          the game, store the chats and play once im back"). Everyone in town sees Chat as it's said, so this needs no password
// Who's visited is only for Ash (his choice, 29 December 2026: "Prepare, then go private"): it has the names players typed. So that list, and
// the last day's visits (/<the visits' topic>/json), need the map edits password. Sending a visit doesn't.
// Table: kept(kind, id, time, n, j), kind being note, report, home, visit or said. n: a visit's length in seconds.
// Photos people send each other in the app (Ash, 30 December 2026: "i want to be able to share photos ... Opens for the player the next time they open the app"). Everybody's browser makes itself a key, and tells the others in
// town only its address, which is worked out from the key here and there (`box`). So whoever knows the address can send there, and only the one with the key can look inside. All of these need the header X-Photo-Key, the caller's own:
//   POST /photos            body = {to: [addresses], n: who from, g: which town} on the first line, then the JPEG in base64  ->  {ok, id, to: how many it went to}
//   GET  /photos            ->  {m: [{id, time, n, g, from: the sender's address}]} what's waiting for you, oldest first
//   GET  /photos/<id>       ->  the JPEG in base64, if it's waiting for you
//   POST /photos/<id>/had   ->  {ok}  (you've got it. Once everyone it went to has, it's deleted)
// 20 an hour from one sender, 20 waiting for one address, 400 in all, and gone after 30 days whoever hasn't come. In base64 as that's how D1 hands it over without the Worker having to take it to bits (10 ms is all it gets).
// To stop it all at once: INSERT OR REPLACE INTO settings (k, v) VALUES ('photos', 'off') in the D1 console. Tables: photos(id, time, who, sender, n, g, jpg), photo_to(photo, addr). They make themselves.
// This file is the copy of record; README.md beside it says how to put it live.

const BOARD = "explore-inverloch-board-v7k3q", USAGE = "explore-3dmodels-usage-v6q3p", SAID = "explore-3dmodels-said-m7c2r";
const TOPICS = new Set([
  BOARD,                               // Inverloch noticeboard (townBoard) and the houses people claim (town3d/home-claims.mjs)
  "awesome-news-moorooka-chat-q7m2",   // chat (tools/chat.py)
  "awesome-news-town-mail-k4p9",       // Moorooka Post Office letters (tools/mail.py)
  "awesome-news-town-plans-r8k3",      // suggested map changes (tools/plans.py)
  "explore-3dmodels-crash-k8w3t",      // crash notes
  USAGE,                               // visits (townUsage in app.html)
  SAID,                                // what's said in Explore's Chat, for whoever's away (townAway in app.html)
]);
const KEEP = 24 * 3600, MAX = 4096, PER_MIN = 20;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS", "Access-Control-Allow-Headers": "*", "Access-Control-Max-Age": "86400" };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const rid = () => { const a = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", b = crypto.getRandomValues(new Uint8Array(12)); return [...b].map(x => a[x % a.length]).join(""); };
const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("explore-posts:" + s)))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");

// Who's trying: their address, or on IPv6 the network it's in, as one home or phone has billions of those to try from
const from = ip => { if (!ip.includes(":")) return ip; const [a, b = ""] = ip.split("::").map(s => s.split(":").filter(Boolean)), all = [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b]; return all.slice(0, 4).map(h => parseInt(h, 16)).join(":"); };
// The admin password (the map edits password, it was), for a save or a take-down: {res} (a refusal to send back) or {set} (true if this one just became it)
// look: only reading, so it can't be what sets the password. Nor can anything else, unless whoever has the D1 console has just said so: a row 'edits-open' in settings, the time it's good until
async function password(req, env, now, look) {
  const who = await hash(from(req.headers.get("CF-Connecting-IP") || "")), pass = req.headers.get("X-Edits-Pass") || "";
  if ((await env.DB.prepare("SELECT COUNT(*) AS n FROM fails WHERE who = ? AND time > ?").bind(who, now - 3600).first("n")) >= 10) return { res: json({ error: "too many wrong tries, wait an hour" }, 429) };
  if (pass.length < 6) return { res: json({ error: "password too short" }, 401) };
  const salt = (await env.DB.prepare("SELECT v FROM settings WHERE k = 'edits-salt'").first("v")) || rid(), key = await hash(salt + ":" + pass);
  const have = await env.DB.prepare("SELECT v FROM settings WHERE k = 'edits-pass'").first("v");
  if (!have && (look || !(Number(await env.DB.prepare("SELECT v FROM settings WHERE k = 'edits-open'").first("v")) > now))) return { res: json({ error: "no password set yet" }, 401) };
  if (!have) await env.DB.batch([env.DB.prepare("DELETE FROM settings WHERE k = 'edits-open'"), env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('edits-salt', ?)").bind(salt), env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('edits-pass', ?)").bind(key)]);
  else if (have !== key) { await env.DB.prepare("INSERT INTO fails (who, time) VALUES (?, ?)").bind(who, now).run(); return { res: json({ error: "wrong password" }, 401) }; }
  return { set: !have };
}

const EDIT_MAX = 200000;
async function edits(req, env, parts, now) {
  const town = parts[1] || "", what = parts[2] || "";
  if (!/^[a-z0-9-]{2,30}$/.test(town)) return json({ error: "unknown town" }, 404);
  if (req.method === "GET" && what === "all") {
    const { results } = await env.DB.prepare("SELECT json FROM edits WHERE town = ? ORDER BY time, id").bind(town).all();
    const out = { paint: [], gone: {} };
    for (const r of results) { try { const e = JSON.parse(r.json); out.paint.push(...(e.paint || [])); for (const [k, v] of Object.entries(e.gone || {})) if (Array.isArray(v)) (out.gone[k] ||= []).push(...v); } catch {} }
    return new Response(JSON.stringify(out), { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  if (req.method !== "POST" || (what && what !== "check")) return json({ error: "not found" }, 404);
  // Always the password, whoever they say they are. (From 22 to 30 December 2026 the name Ash was enough to save: "don't worry about people guessing ash". Then: "Make admin features no longer name based".)
  // Every save is a row of its own, so a bad one can be taken out again (delete it from the edits table)
  const pw = await password(req, env, now); if (pw.res) return pw.res; if (what === "check") return json({ ok: true, set: pw.set });
  const body = await req.text(); if (!body || body.length > EDIT_MAX) return json({ error: body ? "too big" : "empty" }, 400);
  let e; try { e = JSON.parse(body); } catch { return json({ error: "not JSON" }, 400); }
  if (!e || !Array.isArray(e.paint) || typeof e.gone !== "object") return json({ error: "not map edits" }, 400);
  const id = rid(); await env.DB.prepare("INSERT INTO edits (id, town, time, json) VALUES (?, ?, ?, ?)").bind(id, town, now, JSON.stringify({ paint: e.paint, gone: e.gone })).run();
  return json({ ok: true, id });
}

// Taking a post down for everyone (Ash only: the map edits password). The post leaves the live list here at once; its id is kept
// for good, so the app and the hourly jobs can leave it out of what they've already filed
async function hide(req, env, parts, now) {
  const topic = parts[1] || "";
  if (!TOPICS.has(topic) || parts.length !== 2) return json({ error: "unknown topic" }, 404);
  if (req.method === "GET") {
    let ids = []; try { ids = (await env.DB.prepare("SELECT id FROM hidden WHERE topic = ? ORDER BY time").bind(topic).all()).results.map(r => r.id); } catch {}
    return new Response(JSON.stringify(ids), { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  if (req.method !== "POST") return json({ error: "not found" }, 404);
  const pw = await password(req, env, now); if (pw.res) return pw.res;
  const id = (await req.text()).trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return json({ error: "not a post id" }, 400);
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO hidden (topic, id, time) VALUES (?, ?, ?)").bind(topic, id, now),
    env.DB.prepare("DELETE FROM posts WHERE topic = ? AND id = ?").bind(topic, id),
    ...(topic === BOARD ? [env.DB.prepare("DELETE FROM kept WHERE kind IN ('note', 'home') AND id = ?").bind(id)] : []),
    ...(topic === SAID ? [env.DB.prepare("DELETE FROM kept WHERE kind = 'said' AND id = ?").bind(id)] : []),
  ]);
  return json({ ok: true });
}

// ---- what's kept
const DAY = 86400, LONG = { note: 30 * DAY, report: 30 * DAY, visit: 400 * DAY, said: 7 * DAY }, MOST = { note: 600, report: 3000, home: 2000, visit: 40000, said: 60 };
const text = (v, n) => String(v ?? "").trim().slice(0, n), num = v => typeof v === "number" && Number.isFinite(v);
const at2 = (v, k) => Math.round(v * 10 ** k) / 10 ** k;
// a post, as what's kept of it: {kind, id, n, j}, {off: a claim's id} to take a name off a house, or null. Only these fields, each checked and
// cut to size. (Swear words are taken out by the app as it shows a note, and it won't show a name with one)
function filed(topic, id, time, msg) {
  let b; try { b = JSON.parse(msg); } catch { return null; } if (!b || typeof b !== "object" || Array.isArray(b)) return null;
  if (topic === BOARD) {
    if (b.k === "r" && text(b.r, 20)) return { kind: "report", id, time, n: 0, j: { r: text(b.r, 20) } };
    if (b.k === "n" && text(b.t, 240)) return { kind: "note", id, time, n: 0, j: { n: text(b.n, 20) || "A local", t: text(b.t, 240), c: (Math.trunc(Number(b.c)) || 0) % 5 } };
    if (b.k === "hx") return typeof b.h === "string" && /^[\w-]{4,40}$/.test(b.h) ? { off: b.h } : null;
    if (b.k === "h") return ["inv", "moo"].includes(b.g) && typeof b.n === "string" && /^\p{L}[\p{L}\p{M}'-]{0,13}$/u.test(b.n) && num(b.x) && num(b.z) && num(b.y) && Math.max(Math.abs(b.x), Math.abs(b.z)) <= 9000
      ? { kind: "home", id, time, n: 0, j: { g: b.g, n: b.n, x: at2(b.x, 2), z: at2(b.z, 2), y: at2(b.y, 3) } } : null;
  }
  if (topic === SAID && b.k === "c") return ["moo", "logan", "inv"].includes(b.g) && text(b.t, 120) && text(b.n, 16) ? { kind: "said", id, time, n: 0, j: { g: b.g, n: text(b.n, 16), t: text(b.t, 120) } } : null;
  if (topic === USAGE && b.k === "v") {
    const i = String(b.i ?? ""), u = String(b.u ?? ""), s = Math.trunc(Number(b.s)), d = Math.trunc(Number(b.d)), from = String(b.r ?? "").replace(/[^a-z]/g, "").slice(0, 12);
    if (!/^[a-z0-9]{6,12}$/.test(i) || (u && !/^[a-z0-9]{4,12}$/.test(u)) || !(s > time - 2 * DAY && s <= time + 60) || !(d > 0 && d <= DAY)) return null;
    return { kind: "visit", id: i, time: s, n: d, j: { u, n: String(b.n ?? "").replace(/[<>]/g, "").trim().slice(0, 16), p: ["moo", "logan", "inv"].includes(b.p) ? b.p : "", m: b.m ? 1 : 0, a: b.a ? 1 : 0, v: String(b.v ?? "").replace(/[^0-9a-f]/g, "").slice(0, 7), ...(from ? { r: from } : {}) } };
  }
  return null;
}
// what filing it takes, to go in with the post itself. A visit sends its note again as it goes on, so the longest one counts; and
// taking a name off a house takes it out of the last day's posts too, so the name's nowhere
function filing(env, topic, id, time, msg) {
  const k = filed(topic, id, time, msg); if (!k) return [];
  if (k.off) return [env.DB.prepare("DELETE FROM kept WHERE kind = 'home' AND id = ?").bind(k.off), env.DB.prepare("DELETE FROM posts WHERE topic = ? AND id = ? AND msg LIKE '{\"k\":\"h\",%'").bind(topic, k.off)];
  const out = [env.DB.prepare("INSERT INTO kept (kind, id, time, n, j) VALUES (?, ?, ?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET n = excluded.n, j = excluded.j WHERE excluded.n > kept.n").bind(k.kind, k.id, k.time, k.n, JSON.stringify(k.j))];
  if (LONG[k.kind]) out.push(env.DB.prepare("DELETE FROM kept WHERE kind = ? AND time < ?").bind(k.kind, time - LONG[k.kind]));
  return out;
}
// Once, on 29 December 2026: what GitHub's hourly jobs had kept, and the last day's posts, brought in. It marks itself done, so asking again
// does nothing (a name taken off a house since can't come back). All of a kind goes in as one statement: a Worker only gets 50 a go
const BULK = "INSERT INTO kept (kind, id, time, n, j) SELECT value ->> 'kind', value ->> 'id', value ->> 'time', value ->> 'n', value -> 'j' FROM json_each(?) WHERE true ON CONFLICT (kind, id) DO UPDATE SET n = excluded.n, j = excluded.j WHERE excluded.n > kept.n";
async function bring(env, now) {
  if (await env.DB.prepare("SELECT v FROM settings WHERE k = 'kept-brought'").first("v")) return json({ ok: true, done: "already" });
  const file = async f => { const q = await fetch(`https://raw.githubusercontent.com/Ashley-Pettit/3dModels/${f}`, { headers: { "User-Agent": "explore-posts" } }); if (!q.ok) throw new Error(f + " " + q.status); return q.json(); };
  let board, homes, usage; try { [board, homes, usage] = await Promise.all([file("board/board/inv.json"), file("board/board/homes.json"), file("usage/usage/visits.json")]); } catch (e) { return json({ error: String(e.message || e) }, 502); }
  const all = [], off = new Set(homes.x || []), long = new Map(), put = k => { if (k.kind !== "visit") return void all.push(k); const was = long.get(k.id); if (!was || k.n > was.n) long.set(k.id, k); };
  for (const { id, time, n, t, c } of board.m || []) put({ kind: "note", id, time, n: 0, j: { n, t, c } });
  for (const [r, by] of Object.entries(board.r || {})) for (const id of by) put({ kind: "report", id, time: now, n: 0, j: { r } });
  for (const { id, time, ...j } of homes.h || []) put({ kind: "home", id, time, n: 0, j });
  for (const { i, s, d, ...j } of usage.v || []) put({ kind: "visit", id: i, time: s, n: d, j });
  for (const q of (await env.DB.prepare("SELECT id, topic, time, msg FROM posts WHERE topic IN (?, ?) ORDER BY time").bind(BOARD, USAGE).all()).results) { const k = filed(q.topic, q.id, q.time, q.msg); if (k?.off) off.add(k.off); else if (k) put(k); }
  const down = new Set([...(board.h || []), ...(await env.DB.prepare("SELECT id FROM hidden WHERE topic = ?").bind(BOARD).all()).results.map(q => q.id)]), list = [...all.filter(k => !(k.kind === "home" && off.has(k.id)) && !(k.kind !== "report" && down.has(k.id))), ...long.values()];
  await env.DB.batch([env.DB.prepare(BULK).bind(JSON.stringify(list)), env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('kept-brought', ?)").bind(String(now))]);
  return json({ ok: true, brought: list.reduce((n, k) => ({ ...n, [k.kind]: (n[k.kind] || 0) + 1 }), {}) });
}
async function kept(req, env, what, now) {
  if (what === "bring") return bring(env, now);
  if (what === "usage") { const pw = await password(req, env, now, true); if (pw.res) return pw.res; }
  const all = async kind => (await env.DB.prepare(`SELECT id, time, n, j FROM kept WHERE kind = ? AND time >= ? ORDER BY time ${kind === "home" ? "ASC" : "DESC"}, id LIMIT ${MOST[kind]}`).bind(kind, LONG[kind] ? now - LONG[kind] : 0).all()).results.flatMap(r => { try { return [{ ...r, j: JSON.parse(r.j) }]; } catch { return []; } });
  let out = null;
  if (what === "board") {
    const [notes, reports, down] = await Promise.all([all("note"), all("report"), env.DB.prepare("SELECT id FROM hidden WHERE topic = ? ORDER BY time").bind(BOARD).all()]), h = down.results.map(q => q.id), by = {};
    for (const q of reports) (by[q.j.r] ||= []).push(q.id);
    const m = notes.filter(q => !h.includes(q.id) && (by[q.id]?.length || 0) < 3).reverse().map(q => ({ id: q.id, time: q.time, k: "n", ...q.j }));
    out = { at: now, m, r: Object.fromEntries(m.filter(q => by[q.id]).map(q => [q.id, by[q.id].sort()])), h };
  }
  if (what === "said") { const ago = Math.trunc(Number(new URL(req.url).searchParams.get("ago"))); out = { at: now, m: (await all("said")).filter(q => !(ago > 0) || q.time >= now - ago).reverse().map(q => ({ id: q.id, time: q.time, ...q.j })) }; }
  if (what === "homes") out = { at: now, h: (await all("home")).map(q => ({ id: q.id, time: q.time, ...q.j })), x: [] };
  // (put together as they're kept, not unpacked and packed again: 400 days of them is a lot for the 10 ms a Worker gets)
  if (what === "usage") { const { results } = await env.DB.prepare("SELECT id, time, n, j FROM kept WHERE kind = 'visit' AND time >= ? ORDER BY time DESC LIMIT ?").bind(now - LONG.visit, MOST.visit).all();
    out = `{"at":${now},"v":[${results.reverse().map(r => `{"i":"${r.id}",${r.j.slice(1, -1)},"s":${r.time},"d":${r.n}}`).join(",")}]}`; }
  return out ? new Response(typeof out === "string" ? out : JSON.stringify(out), { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } }) : json({ error: "not found" }, 404);
}

// ---- photos, from one person to another
const PHOTO = { max: 900000, days: 30, hour: 20, waiting: 20, all: 400, most: 5 };
const PHOTO_TABLES = ["CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, time INTEGER NOT NULL, who TEXT NOT NULL, sender TEXT NOT NULL, n TEXT NOT NULL, g TEXT NOT NULL, jpg TEXT NOT NULL)", "CREATE INDEX IF NOT EXISTS photos_who ON photos (who, time)",
  "CREATE TABLE IF NOT EXISTS photo_to (photo TEXT NOT NULL, addr TEXT NOT NULL, PRIMARY KEY (addr, photo))", "CREATE INDEX IF NOT EXISTS photo_to_photo ON photo_to (photo)"];
const box = async key => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("explore-photo:" + key)))].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join("");
const ORPHANS = "DELETE FROM photos WHERE id NOT IN (SELECT photo FROM photo_to)";
async function photos(req, env, parts, now) {
  const key = req.headers.get("X-Photo-Key") || "", id = parts[1] || "", what = parts[2] || ""; if (!/^[0-9a-f]{32}$/.test(key)) return json({ error: "no key" }, 401);
  const mine = await box(key), one = (sql, ...a) => env.DB.prepare(sql).bind(...a).first("n"), plain = (body, type) => new Response(body, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "no-store" } });
  if (req.method === "GET" && !id) return plain(JSON.stringify({ m: (await env.DB.prepare("SELECT p.id, p.time, p.n, p.g, p.sender AS \"from\" FROM photo_to t JOIN photos p ON p.id = t.photo WHERE t.addr = ? AND p.time > ? ORDER BY p.time, p.id LIMIT 20").bind(mine, now - PHOTO.days * DAY).all()).results }), "application/json");
  if (req.method === "GET" && !what) { const jpg = await env.DB.prepare("SELECT p.jpg FROM photo_to t JOIN photos p ON p.id = t.photo WHERE t.addr = ? AND t.photo = ?").bind(mine, id).first("jpg"); return jpg ? plain(jpg, "text/plain") : json({ error: "not found" }, 404); }
  if (req.method !== "POST" || (id && what !== "had") || parts.length > 3) return json({ error: "not found" }, 404);
  if (id) { await env.DB.batch([env.DB.prepare("DELETE FROM photo_to WHERE addr = ? AND photo = ?").bind(mine, id), env.DB.prepare(ORPHANS)]); return json({ ok: true }); }
  if ((await env.DB.prepare("SELECT v FROM settings WHERE k = 'photos'").first("v")) === "off") return json({ error: "off" }, 403);
  const body = await req.text(), cut = body.indexOf("\n"), jpg = body.slice(cut + 1); if (body.length > PHOTO.max) return json({ error: "too big" }, 413);
  let h; try { h = JSON.parse(body.slice(0, cut)); } catch { return json({ error: "not a photo" }, 400); }
  const to = [...new Set(Array.isArray(h?.to) ? h.to : [])].filter(a => typeof a === "string" && /^[0-9a-f]{24}$/.test(a) && a !== mine).slice(0, PHOTO.most), n = text(String(h?.n ?? "").replace(/[<>\u0000-\u001f]/g, ""), 16);
  if (!to.length || !n || !["moo", "logan", "inv"].includes(h.g) || jpg.length < 200 || !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(jpg)) return json({ error: "not a photo" }, 400);  // (/9j/ is how every JPEG starts)
  const who = await hash(from(req.headers.get("CF-Connecting-IP") || "")); if ((await one("SELECT COUNT(*) AS n FROM photos WHERE who = ? AND time > ?", who, now - 3600)) >= PHOTO.hour) return json({ error: "too many, wait an hour" }, 429);
  await env.DB.batch([env.DB.prepare("DELETE FROM photo_to WHERE photo IN (SELECT id FROM photos WHERE time < ?)").bind(now - PHOTO.days * DAY), env.DB.prepare(ORPHANS)]);
  const open = []; for (const a of to) if ((await one("SELECT COUNT(*) AS n FROM photo_to WHERE addr = ?", a)) < PHOTO.waiting) open.push(a);
  if (!open.length || (await one("SELECT COUNT(*) AS n FROM photos")) >= PHOTO.all) return json({ error: "full" }, 409);
  const pid = rid(); await env.DB.batch([env.DB.prepare("INSERT INTO photos (id, time, who, sender, n, g, jpg) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(pid, now, who, mine, n, h.g, jpg), ...open.map(a => env.DB.prepare("INSERT INTO photo_to (photo, addr) VALUES (?, ?)").bind(pid, a))]);
  return json({ ok: true, id: pid, to: open.length });
}
// (the first time anybody asks, there are no tables yet)
async function photosFirst(req, env, parts, now) { const again = req.clone(); try { return await photos(req, env, parts, now); } catch (e) { if (!/no such table/i.test(String(e?.message || e))) throw e; for (const s of PHOTO_TABLES) await env.DB.prepare(s).run(); return photos(again, env, parts, now); } }

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url), parts = url.pathname.split("/").filter(Boolean), topic = parts[0] || "";
    if (!parts.length) return new Response("Explore's message box.", { headers: CORS });
    if (topic === "edits") return edits(req, env, parts, Math.floor(Date.now() / 1000));
    if (topic === "kept") return req.method === "GET" && parts.length === 2 ? kept(req, env, parts[1], Math.floor(Date.now() / 1000)) : json({ error: "not found" }, 404);
    if (topic === "photos") return photosFirst(req, env, parts, Math.floor(Date.now() / 1000));
    if (topic === "hide") return hide(req, env, parts, Math.floor(Date.now() / 1000));
    if (!TOPICS.has(topic)) return json({ error: "unknown topic" }, 404);
    const now = Math.floor(Date.now() / 1000);

    if ((req.method === "POST" || req.method === "PUT") && parts.length === 1) {
      const msg = await req.text();
      if (!msg || msg.length > MAX) return json({ error: msg ? "too long" : "empty" }, 400);
      const who = await hash(req.headers.get("CF-Connecting-IP") || "");
      const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE who = ? AND time > ?").bind(who, now - 60).first("n");
      if (n >= PER_MIN) return json({ error: "too many, wait a minute" }, 429);
      const id = rid(), exp = now + KEEP;
      await env.DB.batch([
        env.DB.prepare("INSERT INTO posts (id, topic, time, exp, msg, who) VALUES (?, ?, ?, ?, ?, ?)").bind(id, topic, now, exp, msg, who),
        env.DB.prepare("DELETE FROM posts WHERE exp < ?").bind(now),
        ...filing(env, topic, id, now, msg),
      ]);
      return json({ id, time: now, expires: exp, event: "message", topic, message: msg });
    }

    if (req.method === "GET" && parts[1] === "json") {
      if (topic === USAGE) { const pw = await password(req, env, now, true); if (pw.res) return pw.res; }
      const s = url.searchParams.get("since") || "all";
      let since = 0; const m = /^(\d+)([smhd])$/.exec(s);
      if (m) since = now - Number(m[1]) * { s: 1, m: 60, h: 3600, d: 86400 }[m[2]]; else if (/^\d+$/.test(s)) since = Number(s);
      const { results } = await env.DB.prepare("SELECT id, time, exp, msg FROM posts WHERE topic = ? AND time >= ? AND exp >= ? ORDER BY time LIMIT 2000").bind(topic, since, now).all();
      const body = results.map(r => JSON.stringify({ id: r.id, time: r.time, expires: r.exp, event: "message", topic, message: r.msg })).join("\n");
      return new Response(body ? body + "\n" : "", { headers: { ...CORS, "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
    }
    return json({ error: "not found" }, 404);
  },
};
