// The properties for sale in Inverloch: node --test tools/test-inverloch-sales.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BOARD, CLOSE, boards, hit, old, pins, read, site, when } from "../town3d/inverloch-sales.mjs";

const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), raw = text("town3d/inverloch-sales.json"), file = JSON.parse(raw), list = read(file), app = text("app.html"), town = JSON.parse(text("town3d/town.json"));

test("every listing has an address, a price and a link to a page of its own", () => {
  assert.ok(list.length > 50); assert.equal(new Set(list.map(s => s.address)).size, list.length); assert.equal(new Set(list.map(s => s.link)).size, list.length);
  for (const s of list) { assert.match(s.address, /\d.* [A-Z]/); assert.ok(s.price.length && s.price.length < 40, s.address); assert.match(s.link, /^https:\/\//); assert.ok(["homely.com.au", "raywhiteinverloch.com.au", "barryplant.com.au", "leoedwards.agentlive.com.au"].includes(site(s.link)), s.link); }
});
test("a link that names a house names the right one", () => {
  const key = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const s of list) if (/homely|barryplant/.test(s.link)) assert.ok(s.link.includes("/" + key(s.address) + "-inverloch-vic-3996"), `${s.address}: ${s.link}`);
});
test("only what anyone can read on the listing: no phone numbers, emails or agents' names", () => { assert.doesNotMatch(raw, /@|\b0\d{9}\b|\b0\d{3} \d{3} \d{3}\b|agent"/i); assert.deepEqual(Object.keys(file), ["checked", "sales"]); });
test("the list is what sales.csv makes, and the page asks for this one", () => {
  const rows = text("tools/inverloch/sales.csv").trim().split(/\r?\n/).slice(1); assert.equal(rows.length, list.length); for (const s of list) assert.ok(rows.some(r => r.includes(s.link)), s.address);
  assert.ok(app.includes("inverloch-sales.json?v=" + createHash("md5").update(raw).digest("hex").slice(0, 8)), "run tools/inverloch/sales.py");
});
test("each board stands by a street, off the road, facing it, with room to the next", () => {
  const roads = town.roads.filter(r => r[0] <= 5).map(r => [r[5], r[3] / 20]);
  for (const s of list) { let best = Infinity, faces = false; for (const [p, half] of roads) for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, az = p[i + 1] / 10, ux = p[i + 2] / 10 - ax, uz = p[i + 3] / 10 - az, t = Math.max(0, Math.min(1, ((s.x - ax) * ux + (s.z - az) * uz) / (ux * ux + uz * uz || 1))), dx = ax + ux * t - s.x, dz = az + uz * t - s.z, d = Math.hypot(dx, dz) - half; best = Math.min(best, d); if (d < 14 && (dx * s.nx + dz * s.nz) / Math.hypot(dx, dz) > .9) faces = true; }
    assert.ok(best > 1.8 && best < 14, `${s.address}: ${best.toFixed(1)} m from the road`); assert.ok(faces, `${s.address} doesn't look square at a street`); /* (on a corner the other street can be the nearer one) */ }
  for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z) > 2.5, `${list[i].address} and ${list[j].address}`);
});
test("a click on a board finds it, and one beside or over it doesn't", () => {
  const s = list[0], y0 = list.map(() => 10), eye = { x: s.x + s.nx * 6, y: 11.6, z: s.z + s.nz * 6 }, at = (a, y) => { const d = [s.x + s.nz * a - eye.x, y - eye.y, s.z - s.nx * a - eye.z], l = Math.hypot(...d); return d.map(v => v / l); };
  assert.equal(hit(list, y0, eye, at(0, 11.3))?.s, s); assert.equal(hit(list, y0, eye, at(.8, 10.9))?.s, s); assert.equal(hit(list, y0, eye, at(1.6, 11.3)), null); assert.equal(hit(list, y0, eye, at(0, 13)), null); assert.equal(hit(list, y0, eye, at(0, 11.3), 2), null);
  assert.ok(CLOSE <= 8 && BOARD.high < 2.2);
});
test("light to draw: the boards are one part and the pins three", () => { const y0 = list.map(() => 0), b = boards(list, y0), p = pins(list, y0, 8); assert.equal(b.positions.length / 3, b.uvs.length / 2); assert.equal(b.positions.length, b.colors.length); assert.ok(b.positions.length / 9 < 5000); assert.ok((p.pink.length + p.dark.length + p.white.length) / 9 < 9000); assert.ok([...b.positions, ...p.pink].every(Number.isFinite)); });
test("the date is said, and an old list says so", () => { assert.equal(when("2026-12-23"), "23 December 2026"); assert.equal(old("2026-12-23", new Date("2027-01-10")), false); assert.equal(old("2026-12-23", new Date("2027-03-01")), true); });
test("it's loaded with the town, and its listeners can never hold a thumb up", () => {
  const src = text("town3d/inverloch-sales.mjs"); assert.match(app, /const selling = inv \? Promise\.all\(/); assert.match(app, /T\.sales = S\.installSales\(/); assert.match(app, /T\.sales\?\.frame\(\)/); assert.match(app, /T\.sales\?\.dispose\(\)/); assert.match(app, /more: T\.sales \? \[T\.sales\.layer\] : null/);
  for (const line of src.split("\n")) if (/"pointer(down|up|cancel)"/.test(line)) assert.match(line, /passive: true/); assert.doesNotMatch(src, /touchstart|touchmove|preventDefault|fetch\(/); assert.match(text("town3d/logan/services/services.mjs"), /data-more=/);
});
