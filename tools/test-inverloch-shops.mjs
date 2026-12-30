// Inverloch's shops: tap one for its hours, phone number and the way there (town3d/inverloch-shops.mjs). Run: node --test tools/test-inverloch-shops.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// just enough of a page for the card
class El { constructor(tag) { this.tag = tag; this.kids = []; this.hidden = false; this.attrs = {}; this.on = {}; this.classList = { contains: () => false }; this._t = ""; }
  append(...k) { this.kids.push(...k); } replaceChildren(...k) { this.kids = k; } setAttribute(k, v) { this.attrs[k] = v; } addEventListener(k, f) { this.on[k] = f; } remove() { this.gone = true; } blur() {}
  set textContent(t) { this._t = t; } get textContent() { return this._t + this.kids.map(k => k.textContent).join(" "); }
  all(tag) { return this.kids.flatMap(k => [...(k.tag === tag ? [k] : []), ...k.all(tag)]); } }
globalThis.document = { createElement: t => new El(t), head: new El("head"), body: new El("body") };
const S = await import("../town3d/inverloch-shops.mjs");
const src = readFileSync(new URL("../town3d/inverloch-shops.mjs", import.meta.url), "utf8"), app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const shop = n => S.SHOPS.find(s => s.n.startsWith(n)), at = t => new Date(t), nb = t => t.replaceAll("\u00a0", " ");

test("every shop has a name, what it is, an address and a front", () => {
  assert.ok(S.SHOPS.length > 50); assert.equal(new Set(S.SHOPS.map(s => s.n)).size, S.SHOPS.length, "a name twice");
  for (const s of S.SHOPS) { assert.ok(s.n && s.k && s.a, s.n); for (const f of Array.isArray(s.f[0]) ? s.f : [s.f]) { assert.ok(f.length >= 4 && f.length <= 7, s.n); const L = Math.hypot(f[2] - f[0], f[3] - f[1]); assert.ok(L > 1.5 && L < 60, `${s.n}: a front ${L.toFixed(1)} m long`); }
    if (s.p) assert.match(s.p, /^(0[35] \d{4} \d{4}|04\d\d \d{3} \d{3}|1300 \d{3} \d{3})$/, s.n); if (s.w) assert.match(s.w, /^https:\/\//, s.n); if (s.h || s.p) assert.ok(S.source(s).includes(s.on || S.CHECKED), `${s.n}: say where it came from`); } });

test("every shop's hours can be read, and run forwards", () => {
  for (const s of S.SHOPS) for (const h of [s.h, s.winter].filter(Boolean)) { const W = S.week(h); assert.equal(W.length, 7); assert.ok(W.some(d => d.length), s.n); for (const d of W) d.forEach(([a, b], i) => { assert.ok(a >= 0 && b > a && b <= 1440 && (!i || a > d[i - 1][1]), `${s.n}: ${h}`); }); } });

test("no Google listing is a source", () => { assert.doesNotMatch(src.slice(0, src.indexOf("// ---- the time in Inverloch")), /google\.com|goo\.gl/i); });

test("the time is Inverloch's, summer and winter, wherever you play from", () => {
  assert.deepEqual(S.melbourne(at("2026-12-22T10:15:00Z")), { y: 2026, m: 12, d: 22, min: 21 * 60 + 15 });
  assert.deepEqual(S.melbourne(at("2026-07-01T14:30:00Z")), { y: 2026, m: 7, d: 2, min: 30 }); });

test("Victoria's public holidays", () => {
  const H = y => [...S.holidays(y).keys()].sort();
  assert.deepEqual(H(2026), ["2026-01-01", "2026-01-26", "2026-03-09", "2026-04-03", "2026-04-04", "2026-04-05", "2026-04-06", "2026-04-25", "2026-06-08", "2026-11-03", "2026-12-25", "2026-12-26", "2026-12-28"]);
  assert.deepEqual(H(2027), ["2027-01-01", "2027-01-26", "2027-03-08", "2027-03-26", "2027-03-27", "2027-03-28", "2027-03-29", "2027-04-25", "2027-06-14", "2027-11-02", "2027-12-25", "2027-12-26", "2027-12-27", "2027-12-28"]);
  assert.ok(S.holidays(2028).has("2028-01-03")); });

test("open now, or when it next opens", () => {
  const say = (n, t) => { const q = S.status(shop(n), at(t)); return [q.open, nb(q.text)]; };
  assert.deepEqual(say("Paul", "2026-12-22T23:00:00Z"), [true, "Open now, till 5 pm"]);
  assert.deepEqual(say("Paul", "2026-12-22T20:00:00Z"), [false, "Closed now. Opens 7:30 am today"]);
  assert.deepEqual(say("Paul", "2026-12-24T23:00:00Z"), [false, "Closed now. Opens 7:30 am Sunday"], "shut Christmas Day and Boxing Day");
  assert.deepEqual(say("TerryWhite", "2026-12-24T06:00:00Z"), [false, "Closed now. Opens 9 am Saturday"], "Christmas Eve's early close, then Christmas Day");
  assert.deepEqual(say("TerryWhite", "2026-12-24T05:00:00Z"), [true, "Open now, till 4:30 pm"]);
  assert.deepEqual(say("Esplanade", "2026-12-26T02:00:00Z"), [null, "It's Boxing Day, so ring first"], "nobody has said");
  assert.deepEqual(say("Esplanade", "2026-12-18T11:30:00Z"), [true, "Open now, till late"]);
  assert.deepEqual(say("Tomo", "2026-12-23T04:30:00Z"), [false, "Closed now. Opens 6 pm today"], "between lunch and dinner");
  assert.deepEqual(say("Bunurong", "2027-08-10T02:00:00Z"), [false, "Closed now"], "shut in August");
  assert.deepEqual(say("Treat", "2027-07-04T06:30:00Z"), [false, "Closed now. Opens 10 am tomorrow"], "a winter Sunday, shut at 4");
  assert.deepEqual(say("Benny", "2026-12-22T23:00:00Z"), [null, ""]); });

test("hours read like a sign on the door", () => {
  const H = (n, t = "2026-12-22T10:00:00Z") => S.hours(shop(n), at(t)).map(q => nb(q.join(" ")));
  assert.deepEqual(H("Paul"), ["Every day 7:30 am to 5 pm"]); assert.deepEqual(H("Salt"), ["Mon and Tue 10 am to 4:30 pm", "Wed Closed", "Thu and Fri 10 am to 4:30 pm", "Sat 10 am to 4 pm", "Sun 10 am to 2 pm"]);
  assert.deepEqual(H("Esplanade"), ["Mon to Thu 11 am to 10 pm", "Fri and Sat 10 am to late", "Sun 11 am to 10 pm"]);
  assert.deepEqual(H("Treat"), ["Every day 10 am to 5 pm"]); assert.deepEqual(H("Treat", "2027-07-04T00:00:00Z"), ["Mon to Sat 10 am to 5 pm", "Sun 10 am to 4 pm"]);
  const X = S.special(shop("TerryWhite"), at("2026-12-22T10:00:00Z")); assert.deepEqual(X.days.map(q => nb(q.join(" "))), ["Thu 24 Dec 8:30 am to 4:30 pm", "Christmas Day Closed", "Boxing Day 9 am to 2 pm", "Mon 28 Dec 9 am to 3 pm", "Thu 31 Dec 8:30 am to 4:30 pm"]);
  assert.deepEqual(S.special(shop("Teepees"), at("2026-12-22T10:00:00Z")), { days: [], unknown: ["Christmas Day", "Boxing Day", "Mon 28 Dec"] }); });

test("phone numbers dial", () => { assert.equal(S.tel("03 5674 1722"), "tel:+61356741722"); assert.equal(S.tel("0432 062 388"), "tel:+61432062388"); assert.equal(S.tel("1300 077 557"), "tel:1300077557"); });

// flat ground, a player and two sticks
const world = () => { const F = { pos: { x: 0, y: 2.4, z: 0 }, thumb: false, joys: [{ held: () => F.thumb }] }, T = { walk: true, on: true }, root = new El("div");
  return { F, T, root, P: S.installShops(T, { groundAt: () => 0 }, { root, fly: () => F, now: () => at("2026-12-22T23:00:00Z") }) }; };
const front = s => { const [x0, z0, x1, z1] = Array.isArray(s.f[0]) ? s.f[0] : s.f, L = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / L, nz = -(x1 - x0) / L; return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, nx, nz }; };
const aim = (a, b) => { const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d); return d.map(v => v / L); };

test("a tap on each shop's window or name board opens its own card close by, and only walks you there from further off", () => { const { F, P, root } = world();
  for (const s of S.SHOPS) { const q = front(s), eye = { x: q.x + q.nx * 4.5, y: 2.4, z: q.z + q.nz * 4.5 }, off = { x: q.x + q.nx * 6, y: 2.4, z: q.z + q.nz * 6 }, c = root.kids[0], way = (e, out, h) => aim([e.x, e.y, e.z], [q.x + q.nx * out, h, q.z + q.nz * out]);
    for (const [out, h] of [[0, 1.6], [2.6, 3.4]]) { P.close(); Object.assign(F.pos, eye); const r = P.tap(eye, way(eye, out, h), Infinity); assert.equal(r?.shop.n, s.n, `${s.n}: ${r?.shop.n}`); assert.equal(r.go, null); assert.equal(c.hidden, false); assert.equal(c.all("h2")[0].textContent, s.n); } } });

test("the yellow booking button is one tap to their website, with nothing else written on it, or says the number it rings", () => { const { P, root } = world(), book = n => { P.open(shop(n)); return root.kids[0].all("a").find(a => /booking in real life/.test(a.textContent)); };
  const mk = book("MK Thai"); assert.equal(mk.textContent.trim(), "Want to make a booking in real life?"); assert.equal(mk.href, shop("MK Thai").w); assert.equal(mk.target, "_blank");
  const gd = book("Gather & Devour"); assert.match(gd.textContent, /Call 03 7056 8431/); assert.equal(gd.href, "tel:+61370568431"); });

test("The Local's yellow button says Order a coffee in real life, word for word, and is one tap to its website", () => { const { P, root } = world(); P.open(shop("The Local")); const Y = root.kids[0].all("a").filter(a => a.className === "book"); assert.equal(Y.length, 1);
  assert.equal(Y[0].textContent, "Order a coffee in real life"); assert.equal(Y[0].href, "https://www.thelocalcafe.com.au/"); assert.equal(Y[0].target, "_blank"); assert.equal(Y[0].rel, "noopener"); });

test("the other businesses' buttons suit what they are, and go somewhere", () => { const { P, root } = world(), says = n => S.asks(shop(n));
  for (const [n, t] of Object.entries({ "Paul the Pieman": "Order a pie", "Inverloch Fish & Chips": "Order fish and chips", "Coastal Clippers": "Book a haircut", "Motel on A'Beckett": "Book a room", "Inverloch Bikes": "Hire a bike", "FoodWorks": "Order groceries", "Inverloch Library": "Borrow a book", "Barry Plant": "Find a home", "Serious Surf Stuff": "Buy a surfboard" })) assert.equal(says(n), t + " in real life", n);
  for (const s of S.SHOPS) { P.open(s); const Y = root.kids[0].all("a").filter(a => a.className === "book"), t = S.asks(s); assert.equal(Y.length, t ? 1 : 0, s.n); if (!t) continue; assert.match(t, /^[A-Z][^.!]* in real life\??$/, s.n); assert.equal(Y[0].href, s.w || S.tel(s.p), s.n); assert.equal(Y[0].textContent, s.w ? t : ` ${t} Call ${s.p}`.trim(), s.n); }
  for (const n of ["Thirsty Camel", "Inverloch Fire Station", "Community Bank", "BP Inverloch", "Shack Bay Brewing", "Benny's"]) assert.equal(says(n), "", `${n}: no button`);
  assert.equal(says("Mookah"), "", "nobody rings a shop to buy an outfit"); });

test("the Environment Centre says whose home it is, right under its name, and on the Prime signs", async () => { const { P, root } = world(), says = "Home of the South Gippsland Conservation Society"; P.open(shop("Bunurong"));
  assert.deepEqual(root.kids[0].all("p").slice(0, 3).map(p => p.textContent), [says, "Shell museum, dinosaur fossils and shop", "1 Ramsey Boulevard"]); P.open(shop("Paul")); assert.equal(root.kids[0].all("p")[0].textContent, "Bakery and cafe", "nobody else has one");
  const { PLACES } = await import("../town3d/inverloch-prime-menu.mjs"); assert.ok(PLACES.find(p => p.id === "environment-centre").t[0].startsWith(says)); });

test("from across the street a tap walks you to the shop, with no card", () => { const { F, P, root } = world(), q = front(shop("Paul")), eye = { x: q.x + q.nx * 6, y: 2.4, z: q.z + q.nz * 6 }; Object.assign(F.pos, eye);
  const r = P.tap(eye, aim([eye.x, eye.y, eye.z], [q.x, 1.6, q.z]), Infinity); assert.equal(r.shop.n, "Paul the Pieman"); assert.ok(Math.abs(Math.hypot(r.go.x - q.x, r.go.z - q.z) - 3.4) < 0.1, "to its front"); assert.equal(root.kids[0].hidden, true); });

test("a tap that isn't on a shop leaves you walking, and puts the card away", () => { const { F, P, root } = world(), q = front(shop("Paul")), eye = { x: q.x + q.nx * 4.5, y: 2.4, z: q.z + q.nz * 4.5 }, to = (o, h) => aim([eye.x, eye.y, eye.z], [q.x + q.nx * o, h, q.z + q.nz * o]); Object.assign(F.pos, eye);
  assert.ok(P.tap(eye, to(0, 1.6), Infinity)); assert.equal(P.tap(eye, to(4, 0), 6), null, "the ground out the front"); assert.equal(root.kids[0].hidden, true);
  assert.equal(P.tap(eye, to(0, 1.6), 1), null, "something stands in front of it"); assert.equal(P.tap({ x: q.x + q.nx * 60, y: 2.4, z: q.z + q.nz * 60 }, aim([60, 2.4, 0], [0, 1.6, 0]).map((v, i) => i === 0 ? -q.nx : i === 2 ? -q.nz : 0), Infinity), null, "too far off");
  const back = { x: q.x - q.nx * 9, y: 2.4, z: q.z - q.nz * 9 }; assert.notEqual(P.tap(back, aim([back.x, back.y, back.z], [q.x, 1.6, q.z]), Infinity)?.shop.n, "Paul the Pieman", "from behind"); });

test("nothing comes or goes while a thumb is on a stick", () => { const { F, P, root } = world(), q = front(shop("Paul")), eye = { x: q.x + q.nx * 4.5, y: 2.4, z: q.z + q.nz * 4.5 }, way = aim([eye.x, eye.y, eye.z], [q.x, 1.6, q.z]), run = n => { for (let i = 0; i < n; i++) P.frame(); }, card = root.kids[0]; Object.assign(F.pos, eye);
  F.thumb = true; assert.equal(P.tap(eye, way, Infinity), null); run(3000); assert.equal(card.hidden, true); F.thumb = false;
  P.tap(eye, way, Infinity); F.pos.x += 500; F.thumb = true; run(300); assert.equal(card.hidden, false, "walked off, thumb still down: it waits"); F.thumb = false; run(60); assert.equal(card.hidden, true); });

test("getting into something puts the card away", () => { const { F, T, P, root } = world(), q = front(shop("Paul")); Object.assign(F.pos, { x: q.x + q.nx * 8, z: q.z + q.nz * 8 }); P.open(shop("Paul")); for (let i = 0; i < 300; i++) P.frame(); assert.equal(root.kids[0].hidden, false);
  T.car = { in: true }; for (let i = 0; i < 60; i++) P.frame(); assert.equal(root.kids[0].hidden, true); });

test("the card's buttons: call, directions, website", () => { const { P, root } = world(); P.open(shop("Paul")); const A = root.kids[0].all("a").map(a => [a.textContent, a.href]);
  assert.deepEqual(A.map(a => a[0]), ["Call 03 5674 1722", "Directions", "Website", "Order a pie in real life"]); assert.equal(A[3][1], A[2][1]); assert.equal(A[0][1], "tel:+61356741722"); assert.match(decodeURIComponent(A[1][1]), /Paul the Pieman, 5 A'Beckett Street, Inverloch VIC 3996$/); assert.equal(A[2][1], "https://www.paulthepieman.com/");
  P.open(shop("Paperplay")); assert.match(decodeURIComponent(root.kids[0].all("a")[1].href), /Paperplay, 10 A'Beckett Street/); P.open(shop("Benny")); assert.match(root.kids[0].textContent, /No hours or phone number found/); });

test("from Sky view: every business opens by its front, and by its roof, from the air", () => { const { P } = world(), solid = () => true; let roofs = 0;
  for (const s of S.SHOPS) { const q = front(s), eye = { x: q.x + q.nx * 12, y: 14, z: q.z + q.nz * 12 }, E = [eye.x, eye.y, eye.z], up = { x: eye.x, y: 24, z: eye.z }; assert.equal(P.under(eye, aim(E, [q.x, 2, q.z]), solid)?.f.s.n, s.n, "its front"); assert.equal(P.under(up, aim([up.x, up.y, up.z], [q.x, 2, q.z]), solid), null, "over 20 m off"); if (P.under(eye, aim(E, [q.x - q.nx * 4, 4, q.z - q.nz * 4]), solid)?.f.s === s) roofs++; }
  assert.ok(roofs > S.SHOPS.length * .93, `${roofs} of ${S.SHOPS.length} roofs`); });

test("Sky view's card: hours and the booking button, gone with a tap on the road, when you've moved on or are on foot, and never changed under a thumb", () => { const { F, T, P, root } = world(), card = root.kids[0], s = shop("Tomo"), q = front(s), eye = { x: q.x + q.nx * 11, y: 14, z: q.z + q.nz * 11 }, E = [eye.x, eye.y, eye.z], roof = aim(E, [q.x - q.nx * 3, 4, q.z - q.nz * 3]), run = n => { for (let i = 0; i < n; i++) P.frame(); }, no = () => false;
  assert.equal(P.skyTap(eye, roof, no), false, "on foot it's P.tap's"); T.walk = false; Object.assign(F.pos, eye); assert.equal(P.skyTap(eye, roof, no), true); assert.match(card.textContent, /Tomo.*Want to make a booking in real life\?/); run(300); assert.equal(card.hidden, false);
  F.thumb = true; assert.equal(P.skyTap(eye, aim(E, [q.x + q.nx * 14, 0, q.z + q.nz * 14]), no), false); assert.equal(card.hidden, false, "a thumb's down"); F.thumb = false; P.skyTap(eye, aim(E, [q.x + q.nx * 14, 0, q.z + q.nz * 14]), no); assert.equal(card.hidden, true, "the road");
  P.skyTap(eye, roof, no); F.pos.x += 80; run(60); assert.equal(card.hidden, true, "moved on"); Object.assign(F.pos, eye); P.skyTap(eye, roof, no); T.walk = true; run(60); assert.equal(card.hidden, true, "on foot"); T.walk = false;
  assert.equal(P.skyTap(eye, [0, 1, 0], no, " esplanade hotel "), true); assert.match(card.textContent, /Esplanade Hotel/, "by its floating name");
  assert.equal(P.under(eye, aim(E, [q.x - q.nx * 20, 4, q.z - q.nz * 20]), no)?.f.s === s, false, "a yard out the back isn't the shop"); });

test("the app uses it, and it adds no touch listeners", () => {
  for (const w of ["inverloch-shops.mjs?v=", "shopsAsset.installShops(T, m, on)", "T.shops?.tap(cam,", "T.shops?.frame();", "T.shops?.dispose(); T.shops = null;", "BS.town?.shops?.close()", "T.shops?.places()", "T.shops?.skyTap(R,", "pointerdown: e => { clearTimeout(shopT);", "lastTap = null; clearTimeout(shopT); T.shops?.close(); zoomAt("]) assert.ok(app.includes(w), w);
  assert.doesNotMatch(src, /touchstart|touchmove|touchend|pointerdown|pointermove|pointerup|wheel"/); assert.match(src, /held\(\)\) return null/); });

test("the shopfronts: awnings behind their boards, bars in front of the goods, Ray White, and level signs", () => {
  const model = readFileSync(new URL("../town3d/" + /src: TOWN3D \+ "(inverloch-model[^"?]+)/.exec(app)[1], import.meta.url), "utf8");
  for (const mark of ["anAwning1", "anWindows1", "anCornerPosts1", "anRoofUnits1"]) assert.ok(model.includes("/*" + mark + "*/"), mark + ": run tools/lidar/model_lidar.py");
  assert.doesNotMatch(app, /DRIFT INVERLOCH/); assert.ok(S.SHOPS.some(s => s.n === "Ray White Inverloch") && !S.SHOPS.some(s => /Drift/.test(s.n)));
  assert.equal(app.split('"RAY WHITE INVERLOCH"').length - 1, 3); assert.match(app, /\{ tables: true, level: true, oneSign: true, noBlade: true \}\]\]\], 5\.7, \{ \.\.\.HIGHER, post: 0x2f3236 \}\]/); });

test("Ramsey Boulevard's four shops: single storey, level, one sign and one set of posts each", () => {
  assert.match(app, /const STRIP = \{ noPath: true, level: true, sky: 17\.2, oneSign: true, noBlade: true \}/);
  for (const [n, cap] of [["HOTONDO HOMES", "boards"], ["PARADISE PIZZA", "arch"], ["INVERLOCH FISH & CHIPS", "brick"], ["MK THAI", "panels"]]) assert.match(app, new RegExp(`"${n}", "#[^\\]]*\\{ \\.\\.\\.STRIP, cap: "${cap}"`), n);
  assert.match(app, /globalThis\.anNoPost = \(x, z\)/); const model = readFileSync(new URL("../town3d/inverloch-model-v78-13cee243.js", import.meta.url), "utf8"); assert.equal(model.split("globalThis.anNoPost").length, 2);
  // the hook covers the four shops' kerb side and stops at the pub
  const f = new Function("x", "z", "return (" + /globalThis\.anNoPost = (\(x, z\) => \{.*?\});/.exec(app)[1] + ")(x, z)"); assert.ok(f(-92.5, -294.5) && f(-110, -266.5)); assert.ok(!f(-84, -307) && !f(-126, -262)); });

test("2 to 8 A'Beckett Street: no shop to let, one sign each, and what hangs level isn't draped on the ground", () => {
  assert.doesNotMatch(app, /"FOR LEASE", "#/); assert.match(app, /\[0, 15\.8, "INLET FISH & CHIPS",[^\]]*inlet: true, level: true/);
  assert.match(app, /const PARADE = \{ brick: true, level: "parade", oneSign: true, noBlade: true/); assert.match(app, /onGround: !b\.spec\.flat/);
  const [front, side] = S.SHOPS.find(s => s.n === "Inlet Fish & Chips").f, long = f => Math.hypot(f[0] - f[2], f[1] - f[3]); assert.ok(Math.abs(long(front) - 11.1) < .2, "the whole of its front can be tapped, back behind the tables"); assert.ok(Math.abs(long(side) - 5.5) < .2, "and the end wall with its sign");
});

test("every parked car is stood by anPark, which keeps its place in the list", () => {
  const model = readFileSync(new URL("../town3d/" + /src: TOWN3D \+ "(inverloch-model[^"?]+)/.exec(app)[1], import.meta.url), "utf8");
  const body = /anPark\(t,e,n\)\{(.*?)\}addParkedShape/s.exec(model)[1], park = new Function("t", "e", "n", body);
  // a road 6 m wide along z, with the car 0.55 m in from its edge: over the edge by 0.25, so it moves 0.3 in
  const at = []; const me = { roadSurfaceAt: x => Math.abs(x) < 3 ? .3 : null, sit: (x, z) => at.push([x, z]) };
  park.call(me, 2.45, 10, 0); assert.ok(Math.abs(at[0][0] - 2.15) < .06 && at[0][1] === 10); park.call(me, 1, 10, Math.PI); assert.deepEqual(at[1], [1, 10]);
  park.call(me, 3.4, 10, 0); assert.ok(at[2][0] > 3.79 && at[2][0] < 3.95, "one whose middle is off the road goes the other way");
});

test("A'Beckett Street's angled bays lean with the traffic beside them, which goes east", () => {
  const A = Function("return " + /const INV_AB_BAYS = (\{[^}]+\});/.exec(app)[1])(); assert.ok(A.step > 0, "the row runs west to east"); assert.ok(A.lean > 0, "each nose is further east than its tail");
  assert.match(app, /line\(streetAt\(n - A\.lean, TAIL\), streetAt\(n, NOSE\)/); assert.match(app, /tail = i => along\(TAILS,nose\(i\)-A\.lean\)/); });
