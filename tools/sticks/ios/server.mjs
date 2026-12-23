// Serves the test copies, keeps what the page writes down, and passes the test's questions to it.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib";
const TYPE = { html: "text/html; charset=utf-8", js: "text/javascript", mjs: "text/javascript", json: "application/json", css: "text/css", png: "image/png", jpg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", wasm: "application/wasm", mp3: "audio/mpeg", webmanifest: "application/manifest+json" };
export function serve(root, port = 8765, onEvents = () => {}) {
  let page = null, seq = 0; const cmds = [], waits = new Map(), zip = new Map();
  const srv = http.createServer((q, r) => { const u = new URL(q.url, "http://x");
    if (u.pathname === "/__log") { let b = ""; q.on("data", d => b += d).on("end", () => { r.end("ok"); try { const j = JSON.parse(b); page = j.page; for (const e of j.ev) if (e[1] === "answer") { waits.get(e[2].id)?.(e[2].r); waits.delete(e[2].id); } onEvents(j.page, j.ev.filter(e => e[1] !== "answer")); } catch {} }); return; }
    if (u.pathname === "/__cmd") { r.setHeader("content-type", "application/json"); r.setHeader("cache-control", "no-store"); r.end(JSON.stringify(cmds.shift() || {})); return; }
    let f = path.join(root, path.normalize(decodeURIComponent(u.pathname))); if (!f.startsWith(path.resolve(root))) { r.statusCode = 403; return r.end(); }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, "index.html"); const ext = path.extname(f).slice(1), size = fs.statSync(f).size; r.setHeader("content-type", TYPE[ext] || "application/octet-stream"); r.setHeader("cache-control", "max-age=600");
      if (/html|js|json|css|svg/.test(ext) && size > 2000 && /gzip/.test(q.headers["accept-encoding"] || "")) { const z = zip.get(f) || zlib.gzipSync(fs.readFileSync(f), { level: 5 }); if (size > 1e5) zip.set(f, z); r.setHeader("content-encoding", "gzip"); return r.end(z); }
      const m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || ""); if (m) { const a = m[1] ? +m[1] : size - +m[2], b = m[1] && m[2] ? +m[2] : size - 1; r.statusCode = 206; r.setHeader("content-range", `bytes ${a}-${b}/${size}`); r.setHeader("content-length", b - a + 1); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
      r.setHeader("content-length", size); fs.createReadStream(f).pipe(r); } catch { r.statusCode = 404; r.end("not here"); } }).listen(port);
  return { page: () => page, close: () => srv.close(), drop: () => { cmds.length = 0; page = null; },
    ask: (what, arg, ms = 15000) => new Promise((ok, no) => { const id = ++seq, t = setTimeout(() => { waits.delete(id); no(new Error("the page didn't answer: " + what)); }, ms); waits.set(id, v => { clearTimeout(t); ok(v); }); cmds.push({ id, do: what, arg }); }) };
}
