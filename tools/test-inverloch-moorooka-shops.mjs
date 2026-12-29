// Moorooka's shops: the same card as Inverloch's, over the fronts in app.html (town3d/moorooka-shops.mjs). Run: node --test tools/test-inverloch-moorooka-shops.mjs
// (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

class El { constructor(tag) { this.tag = tag; this.kids = []; this.hidden = false; this.on = {}; this._t = ""; }
  append(...k) { this.kids.push(...k); } replaceChildren(...k) { this.kids = k; } setAttribute() {} addEventListener(k, f) { this.on[k] = f; } remove() {} blur() {}
  set textContent(t) { this._t = t; } get textContent() { return this._t + this.kids.map(k => k.textContent).join(" "); }
  all(tag) { return this.kids.flatMap(k => [...(k.tag === tag ? [k] : []), ...k.all(tag)]); } }
globalThis.document = { createElement: t => new El(t), head: new El("head"), body: new El("body") };
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), src = readFileSync(new URL("../town3d/moorooka-shops.mjs", import.meta.url), "utf8"), i = app.indexOf("  const MOO_FRONTS = [");
const FRONTS = new Function(app.slice(i, app.indexOf("\n  ];", i)) + "\n  ];\nreturn MOO_FRONTS;")();
const S = await import("../town3d/inverloch-shops.mjs"), M = await import("../town3d/moorooka-shops.mjs"), L = M.list(FRONTS), shop = n => L.find(s => s.n === n), at = t => new Date(t), nb = t => t.replaceAll("\u00a0", " ");

test("every named shop has a card, with a name, an address and a front", () => { assert.ok(L.length > 300);
  for (const f of FRONTS) for (const q of f.shops) if (q.n && !q.plain) assert.ok(L.some(s => s.n === (M.DETAILS[q.n]?.n || M.nice(q.n)) || Object.keys(M.DETAILS).some(k => k.startsWith(q.n))), q.n);
  for (const s of L) { assert.ok(s.n && s.a && s.f.length, s.n); for (const f of s.f) assert.ok(f.slice(0, 7).every(Number.isFinite) && Math.hypot(f[2] - f[0], f[3] - f[1]) > 1, s.n); } });

test("a detail always belongs to a shop that's there, and says who gave it", () => {
  for (const [k, D] of Object.entries(M.DETAILS)) { const [n, a] = k.split("@"); assert.ok(FRONTS.some(f => (!a || f.addr.startsWith(a)) && f.shops.some(q => q.n === n)), `${k} isn't in MOO_FRONTS`);
    if (D.h || D.p || D.w || D.t) assert.ok(M.SAYS[D.s], `${k}: say where it came from`); if (D.p) assert.match(D.p, /^(07 \d{4} \d{4}|04\d\d \d{3} \d{3}|1300 \d{3} \d{3})$/, k); if (D.w) assert.match(D.w, /^https?:\/\//, k);
    if (D.h) { const W = S.week(D.h); assert.ok(W.some(d => d.length), k); for (const d of W) for (const [a0, b0] of d) assert.ok(b0 > a0, k); } } });

test("no Google listing is a source, and no card says where Street View saw it", () => { assert.doesNotMatch(src.slice(src.indexOf("export const DETAILS")), /google\.com|goo\.gl/i); for (const s of L) assert.doesNotMatch(`${s.n} ${s.k} ${s.t || ""}`, /Google|Street View|upgrade for|love potion|sober you up|best chips/i, s.n); });

test("Queensland's public holidays", () => { const H = y => [...M.holidays(y).keys()].sort();
  assert.deepEqual(H(2026), ["2026-01-01", "2026-01-26", "2026-04-03", "2026-04-04", "2026-04-05", "2026-04-06", "2026-04-25", "2026-05-04", "2026-08-12", "2026-10-05", "2026-12-25", "2026-12-26", "2026-12-28"]);
  assert.ok(M.holidays(2027).has("2027-04-26"), "Anzac Day on a Sunday"); assert.ok(M.holidays(2023).has("2023-08-16")); assert.ok(M.holidays(2025).has("2025-08-13")); });

test("open now, by Brisbane's clock", () => { const say = (n, t) => { const q = S.status(shop(n), at(t), M.MOOROOKA); return [q.open, nb(q.text)]; };
  assert.deepEqual(say("Greencross Vets", "2026-12-22T22:30:00Z"), [true, "Open now, till 6 pm"], "8:30 am in Brisbane, 9:30 in Melbourne");
  assert.deepEqual(say("Greencross Vets", "2026-12-24T22:30:00Z"), [false, "Closed now. Opens 8 am Tuesday"], "shut on public holidays");
  assert.deepEqual(say("Ho Choi", "2026-12-21T03:00:00Z"), [false, "Closed now. Opens 11 am tomorrow"]);
  assert.deepEqual(say("Inline Physio", "2027-01-08T10:00:00Z"), [false, "Closed now. Next hours given: 8 am Monday"], "nobody's said about the weekend");
  assert.deepEqual(say("Inline Physio", "2027-01-09T01:00:00Z"), [null, "No hours given for Saturdays, so ring first"]); });

test("a shop that's away for Christmas is shut till the day it's back", () => { const say = (n, t) => { const q = S.status(shop(n), at(t), M.MOOROOKA); return [q.open, nb(q.text)]; };  // (the times are Greenwich's: Brisbane's are 10 hours on)
  assert.deepEqual(say("Bare Knuckles BBQ", "2026-12-30T02:00:00Z"), [false, "Closed now. Opens 10 am Wednesday"]); assert.deepEqual(say("Bare Knuckles BBQ", "2027-01-06T01:00:00Z"), [true, "Open now, till 8 pm"]);
  assert.deepEqual(say("Skye Therapy", "2026-12-31T00:00:00Z")[0], false); assert.deepEqual(say("Skye Therapy", "2027-01-04T00:00:00Z"), [true, "Open now, till 5 pm"]);
  assert.deepEqual(say("Salisbury Doctors", "2026-12-29T00:00:00Z")[0], false); assert.deepEqual(say("Salisbury Doctors", "2027-01-04T00:00:00Z"), [true, "Open now, till 5 pm"]);
  assert.deepEqual(say("Queensland Ostomy Association", "2027-01-04T00:00:00Z")[0], false); assert.deepEqual(say("Queensland Ostomy Association", "2027-01-05T00:00:00Z"), [true, "Open now, till 3 pm"]);
  assert.deepEqual(say("MyOwnVet", "2026-12-31T03:00:00Z"), [true, "Open now, till 2 pm"]); assert.deepEqual(say("MyOwnVet", "2026-12-31T05:00:00Z")[0], false);
  assert.equal(!!M.DETAILS["BARE KNUCKLES BBQ"].t, Date.now() < Date.parse("2027-01-06"), "its Christmas line goes when it's back");
  for (const [k, D] of Object.entries(M.DETAILS)) for (const [day, h] of Object.entries(D.x || {})) { assert.match(day, /^20\d\d-\d\d-\d\d$/, k); assert.match(h, /^(off|\d\d:\d\d-\d\d:\d\d(,\d\d:\d\d-\d\d:\d\d)*)$/, k); } });

test("two shops with one name keep their own numbers", () => { const N = L.filter(s => s.n === "National Storage"); assert.deepEqual(N.map(s => [s.a.split(" ")[0], s.p]).sort(), [["1117-1133", "07 3518 2838"], ["312", "07 2115 7684"]]);
  assert.equal(shop("Motorama Car Buying Centre").p, "07 3215 7781"); assert.ok(!L.find(s => s.a.startsWith("1160")).p, "the used car yard at 1160 has nothing of its own yet"); });

test("a day nobody mentioned says so, on the card and not on the door", () => { const D = M.DETAILS["TerryWhite Chemmart"]; assert.deepEqual(S.hours(D, at("2026-12-22T00:00:00Z"), M.MOOROOKA).map(r => nb(r.join(" "))), ["Mon to Fri 8:30 am to 6 pm", "Sat 9 am to 2 pm", "Sun Not given"]);
  assert.deepEqual(M.plateLines(D).map(r => nb(r.join(" ").trim())), ["Mon to Fri 8:30 am to 6 pm", "Sat 9 am to 2 pm", "07 3848 7988"]); });

test("a tap opens the shop's own card close by, whoever else is on the wall", () => { const F = { pos: { x: 0, y: 2.4, z: 0 }, joys: [] }, root = new El("div"), P = M.install({ walk: true, on: true }, { groundAt: () => 0 }, { root, fly: () => F, fronts: FRONTS, now: () => at("2026-12-22T23:00:00Z") });
  for (const n of ["Ho Choi", "Moorooka Chiropractic Centre", "Kip McGrath", "PaintRight", "Cleo Hairdressing", "Gold Saint", "Domino's", "Starbucks", "The Willow Hotel", "Bec Martin", "Hair Chapter"]) { const s = shop(n), [x0, z0, x1, z1] = s.f[0], l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    for (const d of [4.5, 5.5, 20]) { P.close(); Object.assign(F.pos, { x: x + nx * d, z: z + nz * d }); const r = P.tap({ x: F.pos.x, y: 1.6, z: F.pos.z }, [-nx, 0, -nz], Infinity); assert.equal(r?.shop.n, n); assert.equal(root.kids[0].hidden, d > 5, `${n} from ${d} m`); if (d < 5) assert.match(root.kids[0].textContent, new RegExp(n.replace(/[.()]/g, "."))); else assert.ok(r.go); } } });

test("no shop's card is out of reach behind another's front", () => { const P = M.install({ walk: true, on: true }, { groundAt: () => 0 }, { root: new El("div"), fly: () => null, fronts: FRONTS });
  const hidden = L.filter(s => !s.f.some(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; return [1, 2, 3, 4, 5, 6, 7, 8, 9].some(k => { const q = P.find({ x: x0 + ux * l * k / 10 + uz * 4.5, z: z0 + uz * l * k / 10 - ux * 4.5, y: 1.6 }, [-uz, 0, ux])?.f.s; return q?.n === s.n && q.a === s.a; }); }));
  assert.deepEqual(hidden.map(s => s.n), []); });  // (Ampac's was, behind Greg's Office Furniture: 25 December 2026)

test("from Sky view every front opens a card, its own but for two on one wall, and both towns load the same shops module", () => { const P = M.install({ walk: false, on: true }, { groundAt: () => 0 }, { root: new El("div"), fly: () => null, fronts: FRONTS });
  const other = L.filter(s => !s.f.some(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l, x = (x0 + x1) / 2, z = (z0 + z1) / 2, d = [-nx * 30, -33, -nz * 30], n = Math.hypot(...d); return P.under({ x: x + nx * 30, y: 35, z: z + nz * 30 }, d.map(v => v / n), () => true)?.f.s.n === s.n; })); assert.ok(other.length < 9, other.map(s => s.n).join());
  assert.equal(/inverloch-shops\.mjs\?v=(\d+)/.exec(src.slice(src.indexOf("import {")))[1], /inverloch-shops\.mjs\?v=(\d+)/.exec(app)[1]); });

test("the yellow button suits what each business is, in both towns, and there's none where it'd be odd", () => { const says = n => S.asks(shop(n)), all = [...S.SHOPS, ...L];
  for (const [n, t] of Object.entries({ "Roo Kitchen & Bar": "Order a coffee", "Domino's": "Order a pizza", "Kingz Barbershop": "Book a haircut", "Moorooka Motel": "Book a room", "Motorama Toyota": "Buy a car", "GM Smash Repairs": "Get a dent fixed", "Snap Laundromat": "Do your washing", "Moorooka Community Centre": "Hire the hall" })) assert.equal(says(n), t + " in real life", n);
  for (const n of ["Zeitoon", "Slipstream", "Hiker Brewing Co."]) assert.equal(says(n), S.BOOKING, n);
  // schools, childcare, funerals, churches, drink and tobacco, tests, banks, petrol, the councillor, and what only sells to the trade
  const odd = /school|childcare|kindergarten|funeral|church|mosque|bottle shop|tobacconist|pathology|stoma|\bbank\b|petrol|servo|councillor|office$|fire (brigade|alarm)/i; for (const s of all) if (odd.test(s.k || "") && !/swim/i.test(s.k)) assert.equal(S.asks(s), "", `${s.n}: ${s.k}`);
  for (const n of ["Moorooka State School", "Guardian", "Tony Hollands Funerals", "QML Pathology", "Moorooka Ward Office", "Petal Peddlers", "Commonwealth Bank", "Helios Brewing Co"]) { assert.ok(shop(n), n); assert.equal(says(n), "", n); }
  for (const s of all) if (S.asks(s)) assert.ok(s.w || s.p, s.n); const used = new Set(all.map(s => S.asks(s))); assert.deepEqual(S.ASKS.filter(q => !used.has(q[1])).map(q => q[1]), [], "a line nothing uses");
  assert.equal(/inverloch-shops\.mjs\?v=(\d+)/.exec(src.slice(src.indexOf("import {")))[1], /inverloch-shops\.mjs\?v=(\d+)/.exec(app)[1], "both towns load the same card"); });

test("the app loads it, puts hours on the doors, and it adds no touch listeners", () => { for (const w of ["moorooka-shops.mjs?v=", "shopsAsset.install(T, m, { ...on, fronts: MOO_FRONTS })", "details.doorOf(s, f)", "details?.doorPart(doors, I)"]) assert.ok(app.includes(w), w); assert.doesNotMatch(src, /touch(start|move|end)|pointer(down|move|up)/);
  const doors = FRONTS.flatMap(f => f.shops.map(q => M.doorOf(q, f))).filter(Boolean); assert.ok(doors.length > 12 && doors.every(d => M.plateLines(d.D).length)); });

test("leaving a car puts its turning wheels away after the last time it's drawn", () => { const a = app.indexOf("sit(0); showRing(false);"), b = app.indexOf('if (was === "car") { mySpin?.hide();'), c = app.indexOf("veh = null; car = null; plane = null;", a); assert.ok(a > 0 && b > a && c > b); });
