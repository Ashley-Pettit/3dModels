/*
  Logan LiDAR Viewer's service worker: lets the installed app open without a connection (the screen around the view; the map
  squares themselves are kept by js/tiles-worker.js) and takes part in updates.

  The app's own files come from the network first, so a new version arrives on the next open; the copy kept here is used only
  when the network doesn't answer. The page checks version.json and offers Update; this worker takes over when told to.
*/
const BUILD = "__BUILD__";
const SHELL = "llv-shell-" + BUILD;
const FILES = ["./", "index.html", "css/logan-brand.css", "css/app.css", "js/app.js", "js/gl.js", "js/tiles-worker.js", "js/services.js", "outline.json", "base/index.json", "places.json", "manifest.webmanifest",
  "icons/icon-192.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) =>
{
  e.waitUntil(caches.open(SHELL).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => null)))));
});

self.addEventListener("activate", (e) =>
{
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("llv-shell-") && k !== SHELL).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("message", (e) => { if (e.data === "skip") self.skipWaiting(); });

const scope = new URL(self.registration.scope);

self.addEventListener("fetch", (e) =>
{
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) || url.pathname.endsWith("version.json")) return;
  // the ready-made squares are kept by the tile loader (js/tiles-worker.js), not here
  if (url.pathname.includes("/base/") && !url.pathname.endsWith("index.json")) return;
  e.respondWith(fromNetwork(req));
});

async function fromNetwork(req)
{
  try
  {
    const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 5000))]);
    if (r && r.ok && r.type === "basic") { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); }
    return r;
  }
  catch (err)
  {
    const hit = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    if (req.mode === "navigate") { const home = await caches.match("index.html") || await caches.match("./"); if (home) return home; }
    throw err;
  }
}
