// Awesome News service worker: an offline backup only. While you're online it stays out of the way, so the browser loads
// everything itself (some work networks block requests a service worker makes, which showed as "can't reach this page").
// The page saves a copy of itself (see app.html), so the app still opens when you're offline.
const CACHE = "awesome-news-v7";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("awesome-news-") && k !== CACHE) {  // carry the last saved pages over, drop the rest
    try { const old = await caches.open(k), now = await caches.open(CACHE);
      for (const r of await old.keys()) if (!/\/data\/|\.(png|jpe?g|webp|mp3|json)$/.test(new URL(r.url).pathname)) { const hit = await old.match(r); if (hit) await now.put(r, hit); }
    } catch {}
    await caches.delete(k);
  }
  await self.clients.claim();
})()));

// A page saved before 24 December 2026 can't tell it's old in time (no STALE_GUARD: build.py), and an iPhone that reopens a tab uses the page it kept,
// however old, without asking the site (Ash, 25 December 2026: "Y loading old model occasionally?"). Every page asks version.json as it starts, and since
// this change says &g=1 when it does. So one that asks without it, within 45 s of asking for its town's model (either can be first), is an old copy still loading: it's sent
// to the live page. Only then, never in a game, and once (the b=live- in the address), so it can't go round and round. This only listens: the
// requests themselves are left to the browser.
const seen = new Map();  // (page: when it asked for its model, and for the version the old way)
const rescue = e => {
  const id = e.clientId, url = new URL(e.request.url); if (!id || url.origin !== self.location.origin) return;
  const model = /\/town3d\/.*-model[\w-]*\.js$/.test(url.pathname);
  if (!model && (!url.pathname.endsWith("/version.json") || url.searchParams.has("g"))) return;
  const was = seen.get(id) || {}, now = Date.now(); was[model ? "model" : "old"] = now; seen.set(id, was);
  if (seen.size > 20) seen.delete(seen.keys().next().value);
  if (!was.model || !was.old || Math.abs(was.model - was.old) > 45000) return;
  seen.delete(id);
  e.waitUntil((async () => { try {
    const page = await self.clients.get(id), to = new URL(page.url); if (/^live-/.test(to.searchParams.get("b") || "")) return;
    to.searchParams.set("b", "live-" + Date.now()); await page.navigate(to.href);
  } catch {} })());
};

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method === "GET" && req.mode !== "navigate") return rescue(e);
  if (req.method !== "GET" || req.mode !== "navigate" || new URL(req.url).origin !== self.location.origin) return;
  if (self.navigator.onLine !== false) return;  // online: the browser loads the page itself
  // "Offline" isn't always true on a phone just after it has thrown a page away, so the live page is tried first (4 s), and the saved copy, which can be
  // days old, only opens if that fails. With no connection it fails at once (Ash, 24 December 2026: "Then loaded old town")
  const url = new URL(req.url), saved = () => caches.match(url.origin + url.pathname).then(hit => hit || caches.match(new URL("./", self.registration.scope).href));
  const live = fetch(req), slow = new Promise((_, no) => setTimeout(no, 4000));
  e.respondWith(Promise.race([live, slow]).then(r => r.ok || r.type === "opaqueredirect" ? r : Promise.reject()).catch(() => saved().then(hit => hit || live)));
});
