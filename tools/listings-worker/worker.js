// inverloch-listings: fetches Inverloch's property listings once a day and keeps them as one list.
//
// Ash, 25 December 2026: "Setup worker for Inverloch to fetch listings", with https://prime3d.au/inverloch/explore/fetch_listings.php.
// Each day it: 1. runs that script, which rewrites property_listings.json beside it; 2. reads that file; 3. reads Stockdale & Leggo Inverloch's own
// page, because the script's web host can't connect to it. A source that fails keeps what it had last time, with the date it last worked.
// @realty answers 403 (refused) to the script. That's their call, so this doesn't try it another way: theirs are the ones Rod adds by hand.
//   GET /        the list: {suburb, updated, count, sources, listings: [{address, price, link, agency, type, status, source, first_seen}]}
//   GET /status  how the last run went, with what the script said
// No photos, no wording and no people's names are kept (the town's own rule for listings: tools/inverloch/sales.py).
// Storage: KV namespace "inverloch-listings" (binding LISTINGS). Cron: 0 20 * * * (6 am Brisbane, 7 am in Inverloch in summer).
// Deployed by hand in the Cloudflare dashboard; this file is the copy of record (README.md here).

const SCRIPT = "https://prime3d.au/inverloch/explore/fetch_listings.php", FILE = "https://prime3d.au/inverloch/explore/property_listings.json";
const STOCKDALE = p => `https://www.stockdaleleggo.com.au/buy/?cpage=${p}&repsid=c1&office_id=18`;
const UA = "Prime3D-listings/1.0 (+https://prime3d.au)", PAGES = 6, STALE = 26 * 3600e3, RETRY = 30 * 60e3;
const HEAD = { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=900" };
const json = (o, status = 200, more = {}) => new Response(JSON.stringify(o, null, 1), { status, headers: { ...HEAD, ...more } });
const get = async (url, ms = 30000) => { const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r; };

const plain = s => s.replace(/<[^>]*>/g, " ").replace(/&#0*38;|&amp;/g, "&").replace(/&#0*39;|&#8217;|&rsquo;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const key = address => address.toLowerCase().replace(/,?\s*inverloch.*$/, "").replace(/[^a-z0-9/]+/g, " ").trim();
const tidy = address => address.replace(/\s*\/\s*/g, "/").replace(/\binverloch\b/i, "Inverloch");  // ("2 / 75 Wonthaggi Road, INVERLOCH")
const web = u => /^https:\/\//.test(u || "") ? u : "";

// Stockdale's page is 3 MB and holds two lists: the Inverloch office's own, then every other office's. This reads only as far as the end of the first
const START = "rep-office-listings-header", LIST = "rep-listing-list";
async function officeList(res) {
  const rd = res.body.getReader(), td = new TextDecoder(); let buf = "", on = false;
  for (;;) {
    const { done, value } = await rd.read(); buf += done ? td.decode() : td.decode(value, { stream: true });
    if (!on) { const i = buf.indexOf(START); if (i >= 0) { buf = buf.slice(i); on = true; } else buf = buf.slice(-START.length); }
    if (on) { const a = buf.indexOf(LIST), b = a < 0 ? -1 : buf.indexOf(LIST, a + LIST.length); if (b >= 0) { rd.cancel().catch(() => {}); return buf.slice(a, b); } }
    if (done) return on ? buf : null;
  }
}
function homes(html) {
  return html.split("rep-is-sale rep-property").slice(1).map(h => { const one = re => plain(h.match(re)?.[1] || "");
    return { address: tidy(one(/rep-property-address">([\s\S]*?)<\/div>/)), price: one(/rep-property-price">([\s\S]*?)<\/div>/), link: web(one(/href="([^"?]+)/)), type: one(/rep-type ">([\s\S]*?)<\/div>/), status: one(/rep-property-status[^>]*>([\s\S]*?)<\/div>/) || "For Sale" }; });
}
const here = h => /inverloch/i.test(h.address) && !/sold|leased/i.test(h.status) && h.link;

async function stockdale() {
  const out = new Map();
  for (let p = 1; p <= PAGES; p++) {
    const html = await officeList(await get(STOCKDALE(p))); if (html === null) { if (p === 1) throw new Error("the page has changed: no office list on it"); break; }
    const all = homes(html), was = out.size; if (p === 1 && !all.length) throw new Error("the page has changed: no homes read from it");
    for (const h of all) out.set(h.link, h); if (!all.length || out.size === was || !html.includes("next page-numbers")) break;
  }
  return [...out.values()].filter(here).map(h => ({ ...h, agency: "Stockdale & Leggo", type: h.type === "Residential" ? "" : h.type }));
}

async function prime(quick) {  // (quick: only read what the script last wrote. It takes about 26 s, and Cloudflare stops work left over from a visit at 30)
  const said = quick ? "not run this time: its last file was read" : (await (await get(SCRIPT, 90000)).text()).replace(/\/home\/\S*\//g, "").slice(0, 4000);  // (not the server's own folders)
  const d = await (await get(`${FILE}?t=${Date.now()}`)).json(); if (!Array.isArray(d.properties)) throw new Error("property_listings.json has no list in it");
  return { said, list: d.properties.map(p => ({ address: tidy(p.address || ""), price: p.asking_price || "", link: web(Object.values(p.listing_urls || {})[0]), agency: /@realty/.test(p.agency) ? "@realty" : p.agency || "", type: p.property_type === "Other" ? "" : p.property_type || "", status: p.status || "For Sale" })).filter(here) };
}

// One list from both. A failed source keeps its last good one. A home both have is listed once, the script's own first
function merge(old, got, now) {
  const seen = new Map((old?.listings || []).map(l => [key(l.address), l.first_seen])), sources = {}, by = new Map();
  for (const [name, r] of Object.entries(got)) {
    const list = r.error ? (old?.listings || []).filter(l => l.source === name) : r.list;
    sources[name] = r.error ? { ok: false, error: r.error, last_ok: old?.sources?.[name]?.last_ok || null } : { ok: true, last_ok: now }; let n = 0;
    for (const l of list) { const k = key(l.address); if (by.has(k)) continue; n++; by.set(k, { address: l.address, price: l.price, link: l.link, agency: l.agency, type: l.type, status: l.status, source: name, first_seen: seen.get(k) || now }); }
    sources[name].count = n;
  }
  const listings = [...by.values()].sort((a, b) => a.address.localeCompare(b.address, "en", { numeric: true }));
  return { suburb: "Inverloch", state: "VIC", postcode: "3996", updated: now, count: listings.length, sources, listings };
}

async function run(env, quick = false) {
  const now = new Date().toISOString(), old = await env.LISTINGS.get("list", "json"), got = {}, why = e => ({ error: String(e?.message || e).slice(0, 300) }); let said = "";
  await env.LISTINGS.put("tried", String(Date.now()));
  try { const r = await prime(quick); said = r.said; got["prime3d.au"] = { list: r.list }; } catch (e) { got["prime3d.au"] = why(e); }
  try { got["Stockdale & Leggo"] = { list: await stockdale() }; } catch (e) { got["Stockdale & Leggo"] = why(e); }
  const list = merge(old, got, now); await env.LISTINGS.put("list", JSON.stringify(list));
  await env.LISTINGS.put("status", JSON.stringify({ ran: now, count: list.count, sources: list.sources, script: said.split("\n").map(s => s.trim()).filter(Boolean) }));
  console.log(`${list.count} listings`, JSON.stringify(list.sources)); return list;
}

export default {
  parts: { SCRIPT, FILE, run, stockdale },  // (for the test: Cloudflare only allows handlers as exports of their own)
  async scheduled(event, env, ctx) { ctx.waitUntil(run(env)); },
  async fetch(req, env, ctx) {
    if (req.method === "OPTIONS") return new Response(null, { headers: { ...HEAD, "Access-Control-Allow-Methods": "GET, OPTIONS" } });
    if (req.method !== "GET") return json({ error: "read only" }, 405);
    const path = new URL(req.url).pathname; if (path !== "/" && path !== "/status") return json({ error: "try / or /status" }, 404);
    const list = await env.LISTINGS.get("list", "json");
    // nothing yet, or a day's run was missed: start a quick one behind the scenes, at most every half hour however many people ask
    if ((!list || Date.now() - Date.parse(list.updated) > STALE) && Date.now() - Number(await env.LISTINGS.get("tried") || 0) > RETRY) { await env.LISTINGS.put("tried", String(Date.now())); ctx.waitUntil(run(env, true)); }
    if (path === "/status") return json((await env.LISTINGS.get("status", "json")) || { ran: null }, 200, { "Cache-Control": "no-store" });
    return list ? json(list) : json({ suburb: "Inverloch", updated: null, count: 0, listings: [], note: "first run under way: try again in a minute" }, 200, { "Cache-Control": "no-store" });
  } };
