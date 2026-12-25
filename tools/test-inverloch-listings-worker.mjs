// The listings Worker (tools/listings-worker/worker.js), with made-up pages: nothing here goes on the internet.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const src = readFileSync(new URL("./listings-worker/worker.js", import.meta.url), "utf8");
const { default: worker } = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64")), W = worker.parts;
const home = (a, price, status = "For Sale") => `<div class="lp-item rep-is-sale rep-property"  ><a href="https://www.stockdaleleggo.com.au/listing/${a.replace(/\W+/g, "-").toLowerCase()}/?office_id=18"></a><div class="rep-property-status x">${status}</div><div class="lp-price rep-property-price">${price}</div><div class="rep-property-address">${a}</div><div class="lp-attribute rep-type ">House</div></div>`;
const page = (mine, others, next) => "x".repeat(5000) + `<div class="rep-office-listings-header">Inverloch</div><div class="lp-item-list rep-listing-list">${mine.join("")}${next ? '<a class="next page-numbers">' : ""}</div><div class="rep-listing-list">${others.join("")}</div>`;
const store = () => { const m = new Map(); return { m, LISTINGS: { get: async (k, t) => m.has(k) ? (t === "json" ? JSON.parse(m.get(k)) : m.get(k)) : null, put: async (k, v) => void m.set(k, v) } }; };
const file = { properties: [{ address: "1 Test Street, Inverloch VIC 3996", asking_price: "$1", agency: "Homes & Acreage", agents: ["A Person"], listing_urls: { a: "https://example.com/1" }, property_type: "House", status: "For Sale" }] };
const web = pages => { const asked = []; globalThis.fetch = async u => { u = String(u); asked.push(u); if (u === W.SCRIPT) return new Response("OK\nWrote 1 listings to /home/someone/public_html/property_listings.json"); if (u.startsWith(W.FILE)) return Response.json(file); const p = +new URL(u).searchParams.get("cpage"); return pages[p] ? new Response(pages[p]) : new Response("no", { status: 403 }); }; return asked; };
const quiet = async f => { const l = console.log; console.log = () => {}; try { return await f(); } finally { console.log = l; } };

test("it runs the script, then reads every page of the office's own list and nobody else's", async () => {
  const asked = web({ 1: page([home("2 / 75 Sea Road, INVERLOCH VIC 3996", "$2"), home("9 Far Street, Venus Bay VIC 3956", "$3")], [home("5 Other Office Road, Inverloch VIC 3996", "$9")], true), 2: page([home("3 Test Street, Inverloch VIC 3996", "$4"), home("4 Test Street, Inverloch VIC 3996", "$5", "Sold"), home("1 Test Street, Inverloch VIC 3996", "$1")], [], false) });
  const l = await quiet(() => W.run(store())); assert.equal(asked[0], W.SCRIPT);
  assert.deepEqual(l.listings.map(x => x.address), ["1 Test Street, Inverloch VIC 3996", "2/75 Sea Road, Inverloch VIC 3996", "3 Test Street, Inverloch VIC 3996"]);
  assert.equal(l.listings[0].source, "prime3d.au"); assert.ok(!JSON.stringify(l).includes("A Person"));
});
test("a source that fails keeps its last good list, and says so", async () => {
  const env = store(); web({ 1: page([home("3 Test Street, Inverloch VIC 3996", "$4")], [], false) }); const a = await quiet(() => W.run(env)); web({}); const b = await quiet(() => W.run(env));
  assert.equal(b.count, 2); const s = b.sources["Stockdale & Leggo"]; assert.equal(s.ok, false); assert.equal(s.error, "HTTP 403"); assert.equal(s.last_ok, a.updated); assert.equal(b.listings[1].first_seen, a.listings[1].first_seen);
  assert.ok(!env.m.get("status").includes("/home/"));
});
test("a page that no longer reads as a list is a failure, not an empty list", async () => { web({ 1: "<html>new site</html>" }); await assert.rejects(W.stockdale(), /page has changed/); });
test("people asking can start a missed run, but only once every half hour", async () => {
  const env = store(), waits = [], ctx = { waitUntil: p => waits.push(p) }, asked = web({}); const ask = (path, init) => worker.fetch(new Request("https://w" + path, init), env, ctx);
  await quiet(async () => { assert.equal((await (await ask("/")).json()).count, 0); await ask("/"); await ask("/status"); await Promise.all(waits); }); assert.equal(waits.length, 1); assert.ok(!asked.includes(W.SCRIPT));
  assert.equal((await (await ask("/")).json()).count, 1); assert.equal((await ask("/", { method: "POST" })).status, 405); assert.equal((await ask("/x")).status, 404);
});
