// Who made the artworks, and the card that says so: node --test tools/test-inverloch-artworks.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INVERLOCH, MOOROOKA, NEAR, LEAVE, SKY, away, hit, skyHit, install } from "../town3d/artworks.mjs"; import { at } from "../town3d/inverloch-hub.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), all = [...INVERLOCH, ...MOOROOKA], flat = () => 10;
// standing d metres out from the middle of a side, looking at it
const look = (s, d, back = d) => { const mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, h = 10 + (s.lo + s.hi) / 2, eye = { x: mx + s.n[0] * back, y: 11.6, z: mz + s.n[1] * back }, v = [mx - eye.x, h - eye.y, mz - eye.z], l = Math.hypot(...v);
  return [{ x: mx + s.n[0] * d, z: mz + s.n[1] * d }, eye, v.map(q => q / l)]; };

test("every artwork names who made it and where that came from", () => { for (const a of all) { assert.ok(a.title && a.by && a.about, a.title); assert.match(a.from, /^https:\/\//); assert.ok(a.sides.length); } });
test("the clock's eight pictures are eight different ones, each by its own artist", () => {
  const tiles = INVERLOCH.slice(0, 8); assert.equal(new Set(tiles.map(t => t.title)).size, 8);
  assert.deepEqual(tiles.map(t => t.by), ["Kathy Everitt", "Ted Smythe", "Jill Hill", "Janice Orchard", "Ivan Fell", "John Mutsaers", "Janice Orchard", "Valda Cooper"]);
});
// (8 m till later that night: "also another 2m for artworks on foot")
test("a click from within 10 m finds the artwork in front of you, and not from further off or from behind it", () => {
  assert.equal(NEAR, 10); assert.ok(LEAVE > NEAR + 2);
  for (const a of all) for (const s of a.sides) { assert.equal(hit(all, flat, ...look(s, 1.2)), a, a.title); assert.equal(hit([a], flat, ...look(s, 9.9)), a, a.title + " from 9.9 m"); assert.notEqual(hit([a], flat, ...look(s, 10.2)), a, a.title + " from 10.2 m");
    assert.equal(hit([a], flat, ...look(s, 1.2, 3.5)), a, a.title + ", seen from behind you"); }
  const s = INVERLOCH[8].sides[0], [you, eye, way] = look(s, 1.2); assert.equal(hit(INVERLOCH, flat, you, eye, way.map(v => -v)), null); assert.equal(hit(INVERLOCH, flat, you, eye, [0, 1, 0]), null);
  assert.ok(away(INVERLOCH[8], you.x, you.z) < 1.3);
});
test("the clock's blocks in the list are where the page draws them", () => {
  const [cx, cz, turn] = JSON.parse(app.match(/const TOWN_CLOCK = (\[[^\]]+\])/)[1]), M = (x, z) => [(145.72774 + x / (111320 * Math.cos(38.63351 * Math.PI / 180)) - 145.73) * 87072, (-38.637 + 38.63351 + z / 110540) * 111008.5];
  assert.ok(app.includes("[TOWN_CLOCK[0] + .82 + .69 * k, TOWN_CLOCK[1] - .78 - .725 * k]"));
  for (let k = 0; k < 4; k++) { const [x, z] = M(cx + .82 + .69 * k, cz - .78 - .725 * k), e = INVERLOCH[k].sides[0], w = INVERLOCH[k + 4].sides[0];
    assert.ok(Math.hypot((e.a[0] + e.b[0] + w.a[0] + w.b[0]) / 4 - x, (e.a[1] + e.b[1] + w.a[1] + w.b[1]) / 4 - z) < .02); // (w looks the way the clock's western face does, and e the other way)
    assert.ok(Math.hypot(w.n[0] - Math.sin(turn), w.n[1] - Math.cos(turn)) < .01 && Math.hypot(e.n[0] + w.n[0], e.n[1] + w.n[1]) < .01); }
});
// Ash, 29 December 2026, of the clock's pictures: "it only works some of the time, i think its cooldown related. remove if it is"
test("shut one and it, or the next one, opens on the very next click; a click on the open one shuts it", () => {
  class El { style = { setProperty: (k, v) => { this.at = v; } }; classList = { toggle: (k, on) => { this.left = on; } }; constructor() { this.kids = []; this.hidden = false; this.on = {}; } append(...k) { this.kids.push(...k); } replaceChildren(...k) { this.kids = k; } setAttribute() {} remove() {} addEventListener(k, f) { this.on[k] = f; } }
  const was = globalThis.document, clock = performance.now; let now = 1000; globalThis.document = { createElement: () => new El(), head: new El() }; performance.now = () => now;
  try { const art = INVERLOCH.find(q => /Community House/.test(q.title)), s = art.sides[0], mid = [0, 1].map(k => (s.a[k] + s.b[k]) / 2), root = new El(), F = { pos: { x: mid[0] + s.n[0] * 3, y: 1.7, z: mid[1] + s.n[1] * 3 } }, T = { walk: true }, m = { groundAt: () => 0, fov: () => 60, getCamera: () => ({ ...F.pos, yaw: Math.atan2(s.n[0], s.n[1]), pitch: 0 }) };
    const A = install(T, m, "inv", { root, canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }) }, fly: () => F }), card = root.kids[0], click = () => A.tapAt(400, 300), way = [-s.n[0], 0, -s.n[1]];
    assert.equal(click(), true); assert.equal(card.hidden, false); assert.equal(A.over(F.pos, way), false, "no pointing finger on the one that's open"); assert.equal(click(), false, "a click on it shuts it, and walks you"); assert.ok(card.hidden);
    assert.equal(A.over(F.pos, way), true); assert.equal(click(), true, "straight away"); card.kids[0].kids[1].on.click({ stopPropagation() {} }); assert.ok(card.hidden, "the \u00d7"); assert.equal(click(), true);
    // (a phone on its side: the card's told how far across you tapped, and goes left of anything past the middle. 30 December 2026: it covered what you'd tapped)
    assert.deepEqual([card.at, card.left], ["50.0%", false]); A.close(); assert.equal(A.tapAt(500, 300), true); assert.deepEqual([card.at, card.left], ["62.5%", true]); A.close(); click();
    const near = { ...F.pos }; F.pos.x += 40; now += 300; A.frame(); assert.ok(card.hidden); Object.assign(F.pos, near); assert.equal(click(), true);
  } finally { globalThis.document = was; performance.now = clock; } });
test("a click on the ground in front of one isn't on it, nor one over a block's top, which is on the picture behind", () => {
  const to = (you, x, y, z) => { const eye = { x: you.x, y: 11.65, z: you.z }, v = [x - eye.x, y - eye.y, z - eye.z], l = Math.hypot(...v); return hit(INVERLOCH, flat, you, eye, v.map(q => q / l)); };
  for (const a of INVERLOCH) for (const s of a.sides) if (!s.lo) { const mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, p = d => ({ x: mx + s.n[0] * d, z: mz + s.n[1] * d }); assert.equal(to(p(2.5), p(.5).x, 10, p(.5).z), null, a.title); assert.equal(to(p(2.5), mx, 10.1, mz), a, a.title); }
  const s = INVERLOCH[4].sides[0], mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2; assert.equal(hit([INVERLOCH[4]], flat, { x: mx + s.n[0] * 2, z: mz + s.n[1] * 2 }, { x: mx + s.n[0] * 2, y: 11.65, z: mz + s.n[1] * 2 }, [-s.n[0] * .98, -.18, -s.n[1] * .98]), null);
});
test("the Community House's mural is as long as its painted wall, and stops short of The Hub's front doors", () => { const s = INVERLOCH.find(q => /Community House/.test(q.title)).sides[0], [p, q] = [at(14.1, -15), at(14.1, -24.1)]; assert.ok(Math.hypot(s.a[0] - p[0], s.a[1] - p[1]) < .05 && Math.hypot(s.b[0] - q[0], s.b[1] - q[1]) < .05); });
test("Settings, Graphics and sound: every drop-down's the width of the panel, not of its longest choice", () => { assert.match(app, /\.bs-me-graphics select \{[^}]*width: 100%; min-width: 0;/); assert.match(app, /\.bs-me, \.bs-me-grpin, \.bs-me-sec \{ grid-template-columns: minmax\(0, 1fr\);/); });
test("Explore asks it on a click or a tap, and it listens for nothing itself", () => {
  const src = readFileSync(new URL("../town3d/artworks.mjs", import.meta.url), "utf8"); assert.equal((src.match(/addEventListener/g) || []).length, 1);
  assert.ok(app.includes("BS.town.art?.tapAt(x, y)") && app.includes("T.art = artsAsset.install(") && app.includes("T.art?.frame()") && app.includes("T.art?.dispose()") && app.includes("artworks.mjs?v="));
});
// Ash, 29 December 2026, with a picture of the clock's four blocks from the air: "allow click from sky view"
const aim = (eye, x, y, z) => { const v = [x - eye.x, y - eye.y, z - eye.z], l = Math.hypot(...v); return v.map(q => q / l); }, mid = s => [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2];
test("in Sky view a click on any artwork from the air finds it, and a block's top is the picture on the side you see", () => { for (const a of all) for (const s of a.sides) { const [x, z] = mid(s), h = 10 + (s.lo + s.hi) / 2;
    for (const [up, back] of [[8, 10], [12, 14]]) { const eye = { x: x + s.n[0] * back, y: 10 + up, z: z + s.n[1] * back }; assert.equal(skyHit([a], flat, eye, aim(eye, x, h, z))?.art, a, a.title); } }
  for (const a of INVERLOCH.slice(0, 8)) { const s = a.sides[0], [x, z] = mid(s), eye = { x: x + s.n[0] * 12, y: 24, z: z + s.n[1] * 12 }, top = aim(eye, x - s.n[0] * .16, 11, z - s.n[1] * .16); assert.equal(skyHit(all, flat, eye, top, .0128).art, a, a.title); }
  const s = INVERLOCH[8].sides[0], [x, z] = mid(s), eye = { x: x - s.n[0] * 9, y: 24, z: z - s.n[1] * 9 }; assert.equal(skyHit([INVERLOCH[8]], flat, eye, aim(eye, x, 12, z), .03), null, "not a wall's from behind it"); });
// (150 m for its first hour. Ash, that night: "20m")
test("and a fingertip beside one, not further off, nor from over 20 m", () => { const a = INVERLOCH[7], s = a.sides[0], [x, z] = mid(s), from = d => ({ x: x + s.n[0] * d * .7, y: 10 + d * .7, z: z + s.n[1] * d * .7 }), eye = from(18), beside = k => aim(eye, x + s.X[0] * (s.l / 2 + k), 10.3, z + s.X[1] * (s.l / 2 + k));
  assert.equal(SKY, 20); assert.equal(skyHit([a], flat, eye, beside(.5)), null, "it isn't on it"); assert.equal(skyHit([a], flat, eye, beside(.5), .03).art, a); assert.equal(skyHit([a], flat, eye, beside(1.5), .03), null);
  for (const [d, ok] of [[19, true], [21.5, false]]) { const far = from(d), way = aim(far, x, 10.5, z); for (const pad of [0, .03]) assert.equal(!!skyHit([a], flat, far, way, pad), ok, `${d} m, ${pad}`); } });
test("it opens where you are, and shuts as you fly off or land; not behind a building, on foot, or under a thumb", () => { class El { style = { setProperty: (k, v) => { this.at = v; } }; classList = { toggle: (k, on) => { this.left = on; } }; constructor() { this.kids = []; this.hidden = false; } append(...k) { this.kids.push(...k); } replaceChildren(...k) { this.kids = k; } setAttribute() {} remove() {} addEventListener() {} }
  const was = globalThis.document, clock = performance.now; let now = 1000, thumb = false, view = null; globalThis.document = { createElement: () => new El(), head: new El() }; performance.now = () => now;
  try { const a = INVERLOCH[5], s = a.sides[0], [x, z] = mid(s), at = { x: x + s.n[0] * 12, y: 12, z: z + s.n[1] * 12 }, F = { pos: { ...at }, joys: [{ held: () => thumb }] }, T = { walk: false }, root = new El(), A = install(T, { groundAt: () => 0, fov: () => 60, getCamera: () => view }, "inv", { root, canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }) }, fly: () => F }), card = root.kids[0], tick = () => { now += 300; A.frame(); }, way = aim(at, x, .55, z), tap = (pad, clear) => A.skyTap(F.pos, way, pad, clear);
    // (and from Sky view, worked out from the line: 30 degrees round to the right, with a view 60 degrees tall and twice as wide)
    assert.equal(tap(), true); assert.deepEqual([card.at, card.left], ["50.0%", false], "no camera to ask"); A.close(); view = { yaw: Math.atan2(s.n[0], s.n[1]) + Math.PI / 6, pitch: 0 }; assert.equal(tap(), true); assert.deepEqual([card.at, card.left], ["75.0%", true]); view = null; A.close();
    let asked = 0; assert.equal(tap(0, d => { asked = d; return false; }), false, "a building's in the way"); assert.ok(asked > 12 && asked < 17); assert.ok(card.hidden); assert.equal(tap(), true); assert.equal(A.art, a); tick(); assert.equal(card.hidden, false, "it stays up, 17 m off");
    F.pos.x += 5; tick(); assert.equal(card.hidden, false); F.pos.x += 9; thumb = true; tick(); assert.equal(card.hidden, false, "nothing changes under a thumb"); assert.equal(tap(), false); thumb = false; tick(); assert.ok(card.hidden, "flown off");
    Object.assign(F.pos, at); assert.equal(tap(), true); assert.equal(A.skyTap(F.pos, [0, 1, 0]), false); assert.ok(card.hidden, "a click on something else"); assert.equal(tap(), true); T.walk = true; tick(); assert.ok(card.hidden, "landed"); assert.equal(tap(), false, "on foot it's as it was");
  } finally { globalThis.document = was; performance.now = clock; } });
test("Sky view's own click asks it, straight on first and a fingertip off last, and never with a listener of its own", () => { const i = app.indexOf("const open = () => { if (BS.town !== T) return; const wide"), up = app.slice(i, app.indexOf("shopT = setTimeout(open, 300)", i)); assert.ok(i > 0); const order = ["if (art(0))", "T.prime?.skyTap(", "T.lands?.skyTap(", "T.shops?.skyTap(", "!art(wide)", "T.rooAsk?.tap(R, wide, true"].map(q => up.indexOf(q)); assert.ok(order.every((n, k) => n > 0 && (!k || n > order[k - 1])), order.join()); });
