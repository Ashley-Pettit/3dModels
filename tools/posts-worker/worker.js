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
//   POST /edits/<town>/check  header X-Edits-Pass                                ->  {ok}  (Settings checks the password)
//   GET  /edits/<town>/all                                                       ->  {paint: [...], gone: {kind: [...]}} (every save, in order)
// The password: the first one checked or saved becomes it (only a salted hash is kept, in the settings table). 10 wrong tries an
// hour from one sender, then it waits. Tables: edits(id, town, time, json), settings(k, v), fails(who, time).
// Deployed by hand in the Cloudflare dashboard; this file is the copy of record (tools/posts-worker/README.md).

const TOPICS = new Set([
  "explore-inverloch-board-v7k3q",     // Inverloch noticeboard (townBoard, tools/board/board.py)
  "awesome-news-moorooka-chat-q7m2",   // chat (tools/chat.py)
  "awesome-news-town-mail-k4p9",       // Moorooka Post Office letters (tools/mail.py)
  "awesome-news-town-plans-r8k3",      // suggested map changes (tools/plans.py)
  "explore-3dmodels-crash-k8w3t",      // crash notes
  "explore-3dmodels-usage-v6q3p",      // visits (tools/usage/usage.py)
]);
const KEEP = 24 * 3600, MAX = 4096, PER_MIN = 20;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS", "Access-Control-Allow-Headers": "*", "Access-Control-Max-Age": "86400" };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const rid = () => { const a = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", b = crypto.getRandomValues(new Uint8Array(12)); return [...b].map(x => a[x % a.length]).join(""); };
const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("explore-posts:" + s)))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");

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
  const who = await hash(req.headers.get("CF-Connecting-IP") || ""), pass = req.headers.get("X-Edits-Pass") || "";
  if ((await env.DB.prepare("SELECT COUNT(*) AS n FROM fails WHERE who = ? AND time > ?").bind(who, now - 3600).first("n")) >= 10) return json({ error: "too many wrong tries, wait an hour" }, 429);
  if (pass.length < 6) return json({ error: "password too short" }, 401);
  const salt = (await env.DB.prepare("SELECT v FROM settings WHERE k = 'edits-salt'").first("v")) || rid(), key = await hash(salt + ":" + pass);
  const have = await env.DB.prepare("SELECT v FROM settings WHERE k = 'edits-pass'").first("v");
  if (!have) await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('edits-salt', ?)").bind(salt), env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('edits-pass', ?)").bind(key)]);
  else if (have !== key) { await env.DB.prepare("INSERT INTO fails (who, time) VALUES (?, ?)").bind(who, now).run(); return json({ error: "wrong password" }, 401); }
  if (what === "check") return json({ ok: true, set: !have });
  const body = await req.text(); if (!body || body.length > EDIT_MAX) return json({ error: body ? "too big" : "empty" }, 400);
  let e; try { e = JSON.parse(body); } catch { return json({ error: "not JSON" }, 400); }
  if (!e || !Array.isArray(e.paint) || typeof e.gone !== "object") return json({ error: "not map edits" }, 400);
  const id = rid(); await env.DB.prepare("INSERT INTO edits (id, town, time, json) VALUES (?, ?, ?, ?)").bind(id, town, now, JSON.stringify({ paint: e.paint, gone: e.gone })).run();
  return json({ ok: true, id });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url), parts = url.pathname.split("/").filter(Boolean), topic = parts[0] || "";
    if (!parts.length) return new Response("Explore's message box.", { headers: CORS });
    if (topic === "edits") return edits(req, env, parts, Math.floor(Date.now() / 1000));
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
      ]);
      return json({ id, time: now, expires: exp, event: "message", topic, message: msg });
    }

    if (req.method === "GET" && parts[1] === "json") {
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
