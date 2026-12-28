// The homes for sale in Moorooka, on the same signs as Inverloch's (town3d/inverloch-sales.mjs): node --test tools/test-inverloch-moorooka-sales.mjs
// (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BOARD, CLOSE, CONTACTS, LOOKS, SETTLE, SHEET, bandAt, boards, installSales, look, looksIn, number, read, site, tall, ways } from "../town3d/inverloch-sales.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), raw = text("town3d/moorooka-sales.json"), file = JSON.parse(raw), list = read(file), app = text("app.html"), src = text("town3d/inverloch-sales.mjs");
const town = JSON.parse(text("town3d/moorooka/town.json")), lots = JSON.parse(text("town3d/moorooka/council/lots.json")), unit = s => s.address.includes("/");
const [head, ...rows] = text("tools/moorooka/sales.csv").trim().split(/\r?\n/).map(l => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map(m => m[1].replace(/^"|"$/g, "").replace(/""/g, '"')).slice(0, 5));

test("every home has an address and a listing of its own, and the list is what sales.csv makes", () => {
  assert.deepEqual(head, ["address", "price", "link", "checked", "agency"]); assert.ok(list.length >= 1); assert.equal(rows.length, list.length); assert.deepEqual(rows.map(r => [...r.slice(0, 3), r[4]]), list.map(s => [s.address, s.price, s.link, s.agency]), "run tools/moorooka/sales.py");
  assert.equal(new Set(list.map(s => s.address)).size, list.length); assert.equal(new Set(list.map(s => s.link)).size, list.length);
  for (const r of rows) assert.match(r[3], /^20\d\d-\d\d-\d\d$/, r[0]); assert.equal(file.checked, rows.map(r => r[3]).sort()[0], "the card's date is the oldest one: it never says a price is newer than it is");
  assert.ok(app.includes("moorooka-sales.json?v=" + createHash("md5").update(raw).digest("hex").slice(0, 8)), "run tools/moorooka/sales.py");
});

test("a link that names a house names the right one", () => {
  const key = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const s of list) { assert.match(s.link, /^https:\/\//); assert.ok(["homely.com.au", "domain.com.au", "harcourts.net", "raywhitemoorooka.com.au"].includes(site(s.link)), s.link); if (!/raywhite/.test(s.link)) assert.match(s.link, new RegExp(`[/-]${key(s.address)}-moorooka-qld-4105`), s.address); }
});

test("only the address, the price as listed, the link and the agency: no phone numbers, emails, names or wording, and nothing about who's home", () => {
  assert.deepEqual(Object.keys(file), ["checked", "sales"]); for (const r of file.sales) assert.equal(r.length, 7);
  assert.doesNotMatch(raw, /@|\b0\d[\d ]{7,}\b|vacant|tenant|\bagency\b|"agent"/i); for (const s of list) { assert.match(s.address, /^\d+[A-Z]?(\/\d+[A-Z]?)? [A-Z][A-Za-z' ]+ (Street|Road|Avenue|Terrace|Drive|Place|Outlook|Crescent|Grove|Parade|Lane|Way)$/); assert.ok(s.price.length <= 60, s.address); }
});

test("each sign is on its own block, or just inside the front of the complex for a unit, and looks at its own street", () => {
  const SHORT = { Street: "St", Road: "Rd", Avenue: "Ave", Terrace: "Tce", Drive: "Dr", Place: "Pl", Outlook: "Otlk", Crescent: "Cres", Grove: "Gr", Parade: "Pde" };
  const rings = r => r[5].map(p => { let x = 0, z = 0; const out = []; for (let i = 0; i < p[0].length; i += 2) { x += p[0][i]; z += p[0][i + 1]; out.push([x / 10, z / 10]); } return out; });
  const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
  const near = (p, x, z) => { let best = { d: Infinity }; for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], ux = p[i + 1][0] - ax, uz = p[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), qx = ax + ux * t, qz = az + uz * t, d = Math.hypot(qx - x, qz - z); if (d < best.d) best = { d, x: qx, z: qz }; } return best; };
  const roads = town.roads.filter(r => r[0] < 6).map(r => ({ name: town.names[r[4]], half: r[3] / 20, p: r[5].reduce((a, v, i) => (i % 2 ? a.at(-1).push(v / 10) : a.push([v / 10]), a), []) }));
  for (const s of list) {
    const short = s.address.replace(/\w+$/, w => SHORT[w] || w), own = lots.lots.find(r => r[0] === short), flat = !own && lots.strata.find(r => r[0] === short); assert.ok(own || flat, `${s.address} isn't in council's property file`); assert.equal(!own, unit(s), s.address);
    const block = own ? rings(own) : lots.lots.filter(r => r[2] === flat[2] && r[1] === "0").flatMap(rings); assert.ok(block.length, s.address);
    for (const a of [-BOARD.w / 2, 0, BOARD.w / 2]) assert.ok(block.some(R => inside(R, s.x + s.nz * a, s.z - s.nx * a)), `${s.address}: its sign is over the edge of its block`);
    // off every road, and looking at the street it's named for with the street out in front: 20 m or so from the kerb at most
    for (const r of roads) assert.ok(near(r.p, s.x, s.z).d > r.half + 2, `${s.address}: ${r.name}`);
    const street = roads.filter(r => r.name === s.address.replace(/^\S+ /, "")).map(r => ({ ...near(r.p, s.x, s.z), half: r.half })).sort((a, b) => a.d - b.d)[0]; assert.ok(street, `${s.address}: its street`); assert.ok(street.d < street.half + 21, `${s.address}: ${street.d.toFixed(1)} m from its street`);
    assert.ok(((street.x - s.x) * s.nx + (street.z - s.z) * s.nz) / street.d > .7, `${s.address}: it doesn't look at its street`);
    assert.ok(block.some(R => inside(R, s.x, s.z) && !inside(R, s.x + s.nx * (unit(s) ? 3 : 6), s.z + s.nz * (unit(s) ? 3 : 6))), `${s.address}: it's a long way back from the street`);
  }
  for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z) > 3, `${list[i].address} and ${list[j].address}`);
  assert.ok(SHEET.art[1] + 6 + Math.ceil(list.length / SHEET.cols) * (SHEET.cell[1] + 2) <= tall(list.length) + 2, "no room on the drawing for every number"); assert.equal(number("12A Moriac Street"), "12A"); assert.equal(number("57/35 Hamilton Road"), "57/35");
});

test("they're Inverloch's signs, loaded with the town, with a line in Layers", () => {
  const v = [...app.matchAll(/import\(new URL\("inverloch-sales\.mjs\?v=(\d+)"/g)].map(m => m[1]); assert.equal(v.length, 2); assert.equal(v[0], v[1], "both towns ask for the same signs");
  assert.match(app, /: cfg\.place === "moo" \? Promise\.all\(\[import\(new URL\("inverloch-sales\.mjs/); assert.match(app, /T\.sales\?\.swapped\?\.\(\)/); assert.match(app, /more: \[T\.whatson\?\.layer, sale \? null : T\.sales\?\.layer, T\.claims\?\.layer\]\.filter\(Boolean\)/);
  const menu = text("town3d/moorooka/council/council.mjs"); assert.match(menu, /data-more=/); assert.match(menu, /sec\("Property"\) \+ moreItems\(\)/); assert.match(menu, /mq\.toggle\(\); draw\(\); showCard\(\);/); assert.doesNotMatch(src, /touchstart|touchmove|preventDefault|fetch\(/);
});

// ---- the module itself, in a page and a town that only write down what they're asked for
class El { constructor(tag) { this.tag = tag; this.kids = []; this.hidden = false; this.on = {}; this._t = ""; } append(...k) { this.kids.push(...k.map(q => typeof q === "string" ? { textContent: q, kids: [], all: () => [] } : q)); } replaceChildren(...k) { this.kids = []; this.append(...k); } focus() { El.at = this; } click() { El.went = this.href; } setAttribute() {} addEventListener(k, f) { this.on[k] = f; } remove() {} blur() {}
  set textContent(t) { this._t = t; } get textContent() { return this._t + this.kids.map(k => k.textContent).join(" "); } all(tag) { return this.kids.flatMap(k => [...(k.tag === tag ? [k] : []), ...k.all(tag)]); } }
const setUp = (more = {}) => { const pen = new Proxy({}, { get: (_, k) => k === "measureText" ? () => ({ width: 10 }) : () => {}, set: () => true }), root = new El("div"), heard = []; globalThis.document = { createElement: t => t === "canvas" ? { getContext: () => pen } : new El(t), head: new El("head"), body: { classList: { contains: () => false } }, querySelector: () => null };
  globalThis.addEventListener = (k, f, o) => heard.push([k, o]); globalThis.removeEventListener = () => {}; const W = { level: 20, made: [], gone: 0, cam: { x: 0, y: 23, z: 0, yaw: 0, pitch: 0 } }, F = { pos: { x: 0, y: 23, z: 0 } };
  const m = { groundAt: () => W.level, getCamera: () => W.cam, addParts: parts => { W.made.push(parts); return { remove: () => { W.gone++; } }; }, ...more }, T = { walk: true }, canvas = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 800 }) };
  return { W, F, T, root, heard, P: installSales(T, m, file, { root, canvas, fly: () => F, toast: () => {}, free: () => {}, town: "Moorooka", bright: true, now: () => new Date("2026-12-28") }) }; };
const lowest = parts => Math.min(...parts[0].positions.filter((_, i) => i % 3 === 1));

test("the drawing's only as tall as the numbers need, and Inverloch's is the size it was", () => {
  const inverloch = JSON.parse(text("town3d/inverloch-sales.json")).sales.length; assert.equal(tall(inverloch), SHEET.h); assert.ok(tall(list.length) <= 512); assert.equal(tall(1), 256);
  // each number's corner of the drawing is inside it, whatever its height
  const { uvs } = boards(list, list.map(() => 0)), v = uvs.filter((_, i) => i % 2); assert.ok(Math.min(...v) >= 0 && Math.max(...v) <= 1); const low = 1 - Math.min(...v); assert.ok(low * tall(list.length, looksIn(list).length) > SHEET.art[1] + SHEET.cell[1], "the numbers are under the picture");
});

test("no detail is put on the houses, and the boards are one thing to draw", () => { const { P, W } = setUp(); assert.equal(P.houses, undefined); assert.equal(W.made.length, 1); assert.equal(W.made[0].length, 1); assert.ok(W.made[0][0].positions.length / 9 < 60 * list.length); });

test("when a computer changes to its sharper ground the signs go with it, and nothing's redone where the ground's the same", () => {
  const { P, W } = setUp(), was = lowest(W.made[0]); P.swapped(); assert.equal(W.made.length, 1); W.level = 20.01; P.swapped(); assert.equal(W.made.length, 1);
  W.level = 20.28; P.swapped(); assert.equal(W.made.length, 2); assert.equal(W.gone, 1); assert.ok(Math.abs(lowest(W.made[1]) - was - .28) < 1e-4); P.swapped(); assert.equal(W.made.length, 2); P.dispose(); W.level = 21; P.swapped(); assert.equal(W.made.length, 2);
});

test("the card has the address, the price as listed, the link and the day it was checked, and says so when there's no price", () => {
  const { P, root } = setUp(), card = root.kids[0]; for (const s of list) { P.open(s); assert.equal(card.all("h2")[0].textContent, s.address); assert.equal(card.all("a").at(-1).href, s.link); assert.equal(card.all("p")[0].textContent, s.price || "No price on the listing"); assert.match(card.textContent, new RegExp(`Opens ${site(s.link)} in your browser\\. Price as listed on \\d+ \\w+ 20\\d\\d; it may have changed since`)); }
});

test("its signs, pins and the card's tag are in each agent's colours (Ash, 25 December 2026)", () => { const { P, root } = setUp(), used = looksIn(list); assert.ok(!used.includes(LOOKS.ours), "one's still pink"); assert.equal(used.length, 12);
  for (const s of P.list) { P.open(s); assert.ok(root.kids[0].textContent.includes(`Listed with ${s.agency}`)); } assert.match(P.layer.what, /^A pin on the 28 .* charcoal is Atlas Brisbane, .*orange Place.* with the others in their own colours\. Tap one/); assert.doesNotMatch(P.layer.colour + P.layer.what, /pink|ff4fa3/);
  // each band has a place of its own on the drawing, clear of the picture, the plain white and the numbers, and each board uses its own
  const H = tall(list.length, used.length), at = used.map((_, i) => bandAt(i, list.length)), cells = [SHEET.art[1] + 6, SHEET.art[1] + 6 + Math.ceil(list.length / SHEET.cols) * (SHEET.cell[1] + 2)]; assert.ok(H <= 512); assert.equal(new Set(at.map(String)).size, at.length);
  for (const [x, y] of at) { assert.ok(x + SHEET.band[0] <= SHEET.w && y + SHEET.band[1] <= H); assert.ok(y + SHEET.band[1] < 170 ? y === 0 || x >= SHEET.art[0] : y >= cells[1], `${x}, ${y}`); }
  const b = boards(list, list.map(() => 0)), each = b.uvs.length / list.length; list.forEach((s, i) => { const [x, y] = bandAt(used.indexOf(look(s)), list.length), u = b.uvs.slice(i * each, i * each + 12), U = u.filter((_, k) => !(k % 2)).map(v => v * SHEET.w), V = u.filter((_, k) => k % 2).map(v => (1 - v) * H); assert.ok(Math.min(...U) >= x && Math.max(...U) <= x + 256 && Math.min(...V) >= y - .01 && Math.max(...V) <= y + 74, s.address); });
});

test("the boards are drawn at their own brightness: this town's model gives them no light of their own", () => { assert.match(app, /town: inv \? "Inverloch" : "Moorooka", bright: !inv/); const { W } = setUp(); assert.equal(!!W.made[0][0].unlit, true); });

test("every home's card has ways to contact its agent (Ash, 25 December 2026)", () => { const { P, root } = setUp({}), card = root.kids[0];
  for (const s of list) { assert.ok(CONTACTS[s.agency], `${s.address}: no way to contact "${s.agency}"`); const W = ways(s, "Moorooka"); assert.equal(W[0][0], "Call"); assert.ok(W.length >= 2, s.address); assert.ok(W.every(w => /^(tel:(0\d{9}|1300\d{6})|sms:04\d{8}|mailto:|https:\/\/)/.test(w[1])), s.address);
    P.open(s); const links = card.all("a").map(a => a.href); for (const w of W.filter(w => w[0] !== "Email")) assert.ok(links.includes(w[1]), `${s.address}: ${w[0]}`); assert.equal(links.filter(l => l.startsWith("mailto:")).length, CONTACTS[s.agency].email ? 1 : 0); assert.equal(links.at(-1), s.link); }
});

test("the tap that opens the card can't also press what comes up under the finger", async () => { const { P, root } = setUp(), card = root.kids[0]; P.open(list[0]); assert.equal(card.inert, true); await new Promise(r => setTimeout(r, SETTLE + 60)); assert.equal(card.inert, false);
  P.open(list[1]); assert.equal(card.inert, false, "it was up already"); P.close(true); P.open(list[2]); assert.equal(card.inert, true); P.dispose();
});

test("a tap off the middle of the view finds the sign under it", () => {
  assert.match(app, /cfg\.place === "moo" && !m\.fov\) m\.fov = /, "Moorooka's model can't say how wide its view is, so app.html does: without it a tap is worked out for 50 degrees when it's 60");
  const { P, W, F } = setUp({ fov: () => 60 }), s = P.list[0], t = Math.tan(Math.PI / 6);
  const from = (d, turn) => { const x = s.x + s.nx * d, z = s.z + s.nz * d, yaw = Math.atan2(x - s.x, z - s.z) + turn; F.pos = { x, y: 23, z }; W.cam = { x, y: 23, z, yaw, pitch: 0 }; const vx = s.x - x, vz = s.z - z, right = Math.cos(yaw) * vx - Math.sin(yaw) * vz, ahead = -(Math.sin(yaw) * vx + Math.cos(yaw) * vz), k = 400 / ahead / t; return [640 + right * k, 400 - (20 + 1.35 - 23) * k]; };
  for (const turn of [0, .5, -.5]) { const [x, y] = from(6, turn); assert.equal(P.tapAt(x, y), true, `turned ${turn}`); assert.equal(P.sale, s); assert.equal(P.tapAt(x + 260, y), false); assert.equal(P.sale, null); }
  const [x, y] = from(CLOSE + 2, 0); assert.equal(P.tapAt(x, y), false, "not from more than 8 m");
  from(20, 0); const l = Math.hypot(20, 1.65), q = P.tap(W.cam, [-s.nx * 20 / l, -1.65 / l, -s.nz * 20 / l], Infinity); assert.ok(q?.go && Math.hypot(q.go.x - s.x, q.go.z - s.z) < 4, "from further off, a click says where to walk to");
});

test("nothing listens until Layers turns the pins on, and then only passively", () => { const { P, heard } = setUp(); assert.equal(heard.length, 0); P.layer.toggle(); assert.ok(P.layer.on()); assert.equal(heard.length, 3); for (const [, o] of heard) assert.equal(o.passive, true); assert.match(P.layer.what, new RegExp(`${list.length} properties listed for sale`)); assert.equal(P.layer.head, "Property"); });
