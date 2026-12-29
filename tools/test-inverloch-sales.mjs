// The properties for sale in Inverloch: node --test tools/test-inverloch-sales.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { AGENCIES, BOARD, CLOSE, CONTACTS, LINK_ONLY, OWN, ways, DECLARE, FREE, LOOKS, SHEET, TO, OFFER, bandAt, boards, email, hit, key, look, looksIn, missing, near, number, old, pins, read, site, when } from "../town3d/inverloch-sales.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), raw = text("town3d/inverloch-sales.json"), file = JSON.parse(raw), list = read(file), app = text("app.html"), town = JSON.parse(text("town3d/town.json"));

test("every listing has an address, a price and a link to a page of its own", () => {
  assert.ok(list.length > 50); assert.equal(new Set(list.map(s => s.address)).size, list.length); assert.equal(new Set(list.map(s => s.link)).size, list.length);
  for (const s of list) { assert.match(s.address, /\d.* [A-Z]/); assert.ok(s.price.length && s.price.length < 40, s.address); assert.match(s.link, /^https:\/\//); assert.ok(["homely.com.au", "raywhiteinverloch.com.au", "barryplant.com.au", "leoedwards.agentlive.com.au", "stockdaleleggo.com.au", "homesacreage.com.au"].includes(site(s.link)), s.link); }
});
test("a listing read later than the rest says its own day, and one behind a fence has its sign on the street side of it", async () => {
  assert.equal(list.find(s => s.address === "30 A'Beckett Street").on, "2026-12-25"); assert.equal(list[0].on, file.checked); assert.ok(list.every(s => /^2026-12-\d\d$/.test(s.on)));
  const { FENCES, at } = await import("../town3d/inverloch-abeckett-top.mjs"), s = list.find(q => q.address === "30 A'Beckett Street"), [a, b] = FENCES.lot30[0].map(q => at(...q)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), out = ((s.x - a[0]) * -(b[1] - a[1]) + (s.z - a[1]) * (b[0] - a[0])) / l; assert.ok(out > .12 && out < .4, `${out.toFixed(2)} m in front of it`);
});
test("a link that names a house names the right one", () => {
  const key = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const s of list) if (/homely|barryplant/.test(s.link)) assert.ok(s.link.includes("/" + key(s.address) + "-inverloch-vic-3996"), `${s.address}: ${s.link}`); else if (/stockdaleleggo/.test(s.link)) assert.ok(s.link.includes("/" + key(s.address.replace(/'/g, "")) + "-inverloch-vic-3996"), `${s.address}: ${s.link}`);
});
test("only what anyone can read on the listing: no phone numbers, emails or agents' names", () => { assert.doesNotMatch(raw, /\w@|@\w+\.|\b0\d{9}\b|\b0\d{3} \d{3} \d{3}\b|agent"/i); assert.deepEqual(Object.keys(file), ["checked", "sales", "houses", "homes"]); });
test("the list is what sales.csv makes, and the page asks for this one", () => {
  const rows = text("tools/inverloch/sales.csv").trim().split(/\r?\n/).slice(1); assert.equal(rows.length, list.length); for (const s of list) assert.ok(rows.some(r => r.includes(s.link)), s.address);
  assert.ok(app.includes("inverloch-sales.json?v=" + createHash("md5").update(raw).digest("hex").slice(0, 8)), "run tools/inverloch/sales.py");
});
test("each board stands on its own block, off the road, with room to the next, and its number on it", () => {
  const places = JSON.parse(text("tools/inverloch/sales-places.json")), roads = town.roads.filter(r => r[0] <= 5).map(r => [r[5], r[3] / 20]);
  const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
  let street = 0; for (const s of list) { if (s.address === "30 A'Beckett Street") assert.ok(inside(places[s.address].block, s.x - s.nx * .6, s.z - s.nz * .6)); else if (!inside(places[s.address].block, s.x, s.z)) { assert.match(s.address, /^Lot |^\d+[A-Za-z]\b|\//, `${s.address} isn't on its own block`); street++; }  // (a unit behind another house has its sign at the street)
    let best = Infinity; for (const [p, half] of roads) for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, az = p[i + 1] / 10, ux = p[i + 2] / 10 - ax, uz = p[i + 3] / 10 - az, t = Math.max(0, Math.min(1, ((s.x - ax) * ux + (s.z - az) * uz) / (ux * ux + uz * uz || 1))); best = Math.min(best, Math.hypot(ax + ux * t - s.x, az + uz * t - s.z) - half); } assert.ok(best > 1.6, `${s.address}: ${best.toFixed(1)} m from a road`); }
  assert.ok(street < 15, `${street} at the street`);
  for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z) > 2.5, `${list[i].address} and ${list[j].address}`);
  assert.deepEqual(["12 Bayview Avenue", "2/21 Lavington Street", "7a Halford Street", "Lot 2, 14 Norman Road", "5765-5775 Bass Highway"].map(number), ["12", "2/21", "7A", "Lot 2", "5765-5775"]); assert.ok(SHEET.art[1] + 6 + Math.ceil(list.length / SHEET.cols) * (SHEET.cell[1] + 2) <= SHEET.h + 2, "no room on the drawing for every number");
});
test("a click on a board finds it, and one beside or over it doesn't", () => {
  const s = list[0], y0 = list.map(() => 10), eye = { x: s.x + s.nx * 6, y: 11.6, z: s.z + s.nz * 6 }, at = (a, y) => { const d = [s.x + s.nz * a - eye.x, y - eye.y, s.z - s.nx * a - eye.z], l = Math.hypot(...d); return d.map(v => v / l); };
  assert.equal(hit(list, y0, eye, at(0, 11.3))?.s, s); assert.equal(hit(list, y0, eye, at(.8, 10.9))?.s, s); assert.equal(hit(list, y0, eye, at(1.6, 11.3)), null); assert.equal(hit(list, y0, eye, at(0, 13)), null); assert.equal(hit(list, y0, eye, at(0, 11.3), 2), null);
  assert.ok(CLOSE <= 8 && BOARD.high < 2.2);
});
test("in Free view a tap opens the board under it when the view is within 30 m, even from nearly overhead; Explore keeps its 8 m", () => {
  assert.equal(FREE, 30); assert.equal(CLOSE, 8);
  const s = list[0], y0 = list.map(() => 10), H = 664, W = 390, t = Math.tan(Math.PI / 6);
  // (the view d metres off, pt down from level, looking at the middle of the board, which is then at the middle of the screen)
  const from = (d, pt) => { const c = { x: s.x + s.nx * d * Math.cos(pt), y: 11.35 + d * Math.sin(pt), z: s.z + s.nz * d * Math.cos(pt) }, f = [-s.nx * Math.cos(pt), -Math.sin(pt), -s.nz * Math.cos(pt)], r = [s.nz, 0, -s.nx], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], up = u[1] < 0 ? u.map(v => -v) : u; return [c, (x, y, z) => { const v = [x - c.x, y - c.y, z - c.z], k = dot(v, f); return k < .5 ? null : [W / 2 + dot(v, r) * H / 2 / k / t, H / 2 - dot(v, up) * H / 2 / k / t, H / 2 / k / t]; }]; };
  const tap = (d, pt, dx = 0, dy = 0, seen) => { const [c, at] = from(d, pt); return near(list, y0, c, at, W / 2 + dx, H / 2 + dy, seen)?.s || null; };
  assert.equal(tap(14.5, .6), s); assert.equal(tap(29.5, .6), s); assert.equal(tap(29, 1.4), s); assert.equal(tap(29, .6, 20), s); assert.equal(tap(6, .3), s); assert.equal(tap(14, 1.4), s); assert.equal(tap(14, 1.4, 20, 18), s);
  assert.equal(tap(30.5, .6), null); assert.equal(tap(40, .7), null); assert.equal(tap(12, .6, 130), null); assert.equal(tap(12, .6, 0, 0, () => false), null);
  const src = text("town3d/inverloch-sales.mjs"); assert.match(src, /P\.tapAt = \(sx, sy\) => \{ if \(!P\.dead && !T\.walk\) \{ if \(P\.on \|\| held\(\)/); assert.match(src, /if \(!q \|\| off\(q\.s\) > CLOSE\) \{ P\.close\(\); return false; \}/);  // (never under a thumb; Explore as it was)
  assert.match(app, /if \(p\?\.one && !p\.dz && !ptrs\.size && e\.type === "pointerup"[^\n]*\n(?:[^\n]*\n){0,2}\s*const on = [^\n]*, sale = on \|\| \(T\.sales\?\.on \? !!T\.sales\.sale : !!T\.sales\?\.tapAt\(e\.clientX, e\.clientY\)\),/);
});
test("light to draw: the boards are one part and the pins another", () => { const y0 = list.map(() => 0), b = boards(list, y0), p = pins(list, y0, 8); assert.equal(p.positions.length, p.colors.length); assert.equal(b.positions.length / 3, b.uvs.length / 2); assert.equal(b.positions.length, b.colors.length); assert.ok(b.positions.length / 9 < 5000); assert.ok(p.positions.length / 9 < 9000); assert.ok([...b.positions, ...p.positions, ...p.colors].every(Number.isFinite)); });
// (Ash, 25 December 2026: "Use a colour that matches the agent, update the sign and the top down icon")
test("every listing says who it's with, and its sign and its pin are in that agency's colour", () => {
  const rows = text("tools/inverloch/sales.csv").trim().split(/\r?\n/).slice(1); for (const s of list) { assert.ok(AGENCIES[s.agency], `${s.address}: "${s.agency}" has no colour in AGENCIES`); assert.ok(rows.some(r => r.includes(s.link) && r.endsWith("," + s.agency)), `${s.address}: run tools/inverloch/sales.py --agents`); }
  for (const [host, who] of [["raywhiteinverloch.com.au", "Ray White"], ["barryplant.com.au", "Barry Plant"], ["leoedwards.agentlive.com.au", "@realty"], ["stockdaleleggo.com.au", "Stockdale & Leggo"], ["homesacreage.com.au", "Homes & Acreage"]]) for (const s of list) if (site(s.link) === host) assert.equal(s.agency, who, s.address);
  assert.ok(new Set(list.map(look)).size >= 6); assert.ok(!list.some(s => look(s) === LOOKS.ours), "one's still pink");
  // each band has its own place on the drawing, clear of the picture under the first and of the plain white the rest of the board uses
  const used = looksIn(list), at = used.map((_, i) => bandAt(i, list.length)); assert.equal(key(list), "yellow is Ray White, red Stockdale & Leggo, dark blue Barry Plant, light blue @realty, black the smaller agencies and green a sale by the owner"); assert.equal(new Set(at.map(String)).size, at.length); for (const [x, y] of at) { assert.ok(x + SHEET.band[0] <= SHEET.w && y + SHEET.band[1] < 170); assert.ok(y === 0 || x >= SHEET.art[0]); }
  const y0 = list.map(() => 0), b = boards(list, y0), each = b.uvs.length / list.length; list.forEach((s, i) => { const [x, y] = bandAt(used.indexOf(look(s)), list.length), u = b.uvs.slice(i * each, i * each + 12), U = u.filter((_, k) => !(k % 2)).map(v => v * SHEET.w), V = u.filter((_, k) => k % 2).map(v => (1 - v) * SHEET.h); assert.ok(Math.min(...U) >= x && Math.max(...U) <= x + 256 && Math.min(...V) >= y && Math.max(...V) <= y + 74, s.address); });
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); for (const [k, L] of Object.entries(LOOKS)) { const [a, c] = [lum(L.c), lum(L.ink)].sort((p, q) => q - p); assert.ok((a + .05) / (c + .05) > 4, `${k}: its words are hard to read`); }
});
test("two pins that overlap never have their tops in the same space", () => { for (const r of [2.2, 8, 30, 100]) { const { tops } = pins(list, list.map(() => 10), r); list.forEach((s, i) => { for (let j = 0; j < i; j++) if (Math.hypot(list[j].x - s.x, list[j].z - s.z) < r * 2) assert.ok(Math.abs(tops[i] - tops[j]) >= r * .099, `${s.address} and ${list[j].address}, ${r} m`); }); assert.ok(Math.max(...tops) < 10 + Math.max(9, r * 2.4) * 3, `${r}: ${Math.max(...tops)}`); } });
test("the date is said, and an old list says so", () => { assert.equal(when("2026-12-23"), "23 December 2026"); assert.equal(old("2026-12-23", new Date("2027-01-10")), false); assert.equal(old("2026-12-23", new Date("2027-03-01")), true); });
test("it's loaded with the town, and its listeners can never hold a thumb up", () => {
  const src = text("town3d/inverloch-sales.mjs"); assert.match(app, /const selling = inv \? Promise\.all\(/); assert.match(app, /T\.sales = S\.installSales\(/); assert.match(app, /T\.sales\?\.frame\(\)/); assert.match(app, /T\.sales\?\.dispose\(\)/); assert.match(app, /more: \[T\.whatson\?\.layer, sale \? null : T\.sales\?\.layer, T\.claims\?\.layer\]\.filter\(Boolean\)/);
  for (const line of src.split("\n")) if (/"pointer(down|up|cancel)"/.test(line)) assert.match(line, /passive: true/); assert.doesNotMatch(src, /touchstart|touchmove|preventDefault|fetch\(/); assert.match(text("town3d/logan/services/services.mjs"), /data-more=/);
});

test("the card offers the example house, and asks for this one in high res by email, with a declaration (Ash, 25 December 2026)", () => {
  assert.equal(TO, "Ashley@digital380.com.au"); const s = list[0], owner = { role: "owner", name: " Jo Bloggs ", sure: true };
  assert.equal(missing({})[0], "role"); assert.equal(missing({ role: "owner", name: " " })[0], "name"); assert.equal(missing({ role: "agent", name: "Jo", sure: true })[0], "agency"); assert.equal(missing({ role: "owner", name: "Jo" })[0], "sure"); assert.equal(missing(owner), null); assert.equal(missing({ role: "toString", name: "Jo", sure: true })[0], "role");
  const m = email(s, "Inverloch", owner, "25 December 2026"); assert.ok(m.subject.includes(s.address)); for (const w of [s.address, s.link, "Jo Bloggs", "I own this property.", DECLARE, "Price: free", "25 December 2026"]) assert.ok(m.body.includes(w), w); assert.doesNotMatch(m.body, /Agency/);
  const u = new URL(m.href); assert.equal(u.protocol, "mailto:"); assert.equal(u.pathname, TO); assert.equal(u.searchParams.get("body"), m.body); assert.equal(u.searchParams.get("subject"), m.subject); assert.ok(m.href.length < 1900, "some email apps cut a longer one off");
  const a = email(s, "Inverloch", { role: "agent", name: "Jo", agency: "Beach & Co, 012345", sure: true }, "25 December 2026"); assert.match(a.body, /Agency and licence number: Beach & Co, 012345/); assert.match(a.body, /owner's authority/);
  assert.match(app, /example: inv \? houseAsset && \{ go: \(\) => T\.startAt\?\.\(houseAsset\.FRONT\) \}/); const src = text("town3d/inverloch-sales.mjs"); assert.match(src, /See an example high res house/); assert.equal(OFFER, "Contact us if you'd like a free high res upgrade"); assert.match(src, /b\.append\(OFFER,/); assert.doesNotMatch(m.body, /\$\d|currently/i); });

test("Inverloch's card has the listing's link and no other way to the agent; Moorooka's still has its buttons (Rod, 25 December 2026)", () => { assert.deepEqual([...LINK_ONLY], ["Inverloch"]);
  const src = text("town3d/inverloch-sales.mjs"); assert.match(src, /W = plain \? \[\] : ways\(s, town\)/); assert.match(src, /if \(plain\) kids\.push\(a\)/); for (const s of list) assert.match(s.link, /^https:\/\//, s.address); });
test("there's a way to contact every agent, for a town whose cards have them, and none for a private seller (Ash, 25 December 2026)", () => {
  for (const [who, c] of [...Object.entries(CONTACTS), ...Object.entries(OWN)]) { assert.match(c.phone, /^(0[2378] \d{4} \d{4}|04\d\d \d{3} \d{3}|1300 \d{3} \d{3})$/, who); if (c.email) assert.match(c.email, /^[\w.]+@[\w.]+\.au$|^[\w.]+@raywhite\.com$/, who); for (const u of [c.web, c.ask]) if (u) assert.match(u, /^https:\/\//, who); }
  for (const a of Object.keys(AGENCIES)) if (a !== "For Sale By Owner") assert.ok(CONTACTS[a], `no way to contact ${a}`); for (const a of Object.keys(OWN)) assert.ok(list.some(s => s.address === a), `${a} isn't for sale now: take it out of OWN`);
  for (const s of list) { const W = ways(s, "Inverloch"), names = W.map(w => w[0]); if (s.agency === "For Sale By Owner") { assert.deepEqual(W, [], s.address); continue; } assert.equal(names[0], "Call", s.address); assert.equal(names.includes("Text"), /^tel:04/.test(W[0][1])); assert.ok(W.every(w => /^(tel:\d{10}|sms:04\d{8}|mailto:|https:\/\/)/.test(w[1])), s.address);
    const m = W.find(w => w[0] === "Email"); if (m) { const u = new URL(m[1]); assert.ok(u.searchParams.get("subject").includes(s.address)); assert.ok(u.searchParams.get("body").includes(s.link)); } }
  const pick = a => ways(list.find(s => s.address === a), "Inverloch").map(w => w[0]).join(); assert.equal(pick("12 Bayview Avenue"), "Call,Email,Website"); assert.equal(pick("1 Albatross Drive"), "Call,Text,Email,Website"); assert.equal(pick("50 Dixon Street"), "Call,Text"); });
