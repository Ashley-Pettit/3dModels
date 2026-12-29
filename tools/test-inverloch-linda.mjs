// Talking to Linda about the wildlife: node --test tools/test-inverloch-linda.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// (just enough of a page for her card to be made on)
class El { constructor(tag) { this.tag = tag; this.kids = []; this.at = {}; this.on = {}; this.style = {}; this.dataset = {}; this.hidden = false; } append(...k) { for (const c of k) if (c instanceof El) c.up = this; this.kids.push(...k); } remove() { if (this.up) this.up.kids = this.up.kids.filter(k => k !== this); } replaceChildren(...k) { this.kids = []; this.append(...k); } setAttribute(k, v) { this.at[k] = String(v); } addEventListener(k, f) { this.on[k] = f; }
  get textContent() { return this.text ?? this.kids.map(k => typeof k === "string" ? k : k.textContent).join(" "); } set textContent(v) { this.text = v; } getBoundingClientRect() { return { left: 0, top: 0, width: 390, height: 844 }; } all(cls) { return this.kids.flatMap(k => k instanceof El ? [...((k.className || "").split(" ").includes(cls) ? [k] : []), ...k.all(cls)] : []); } }
globalThis.document = { createElement: t => new El(t), head: new El("head") }; const click = e => e.on.click({ stopPropagation() {} });
const L = await import("../town3d/inverloch-linda.mjs"), S = await import("../town3d/inverloch-linda-says.mjs"), read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), shell = read("town3d/inverloch-linda.mjs"), says = read("town3d/inverloch-linda-says.mjs"), notes = read("town3d/README.md");
const words = [S.HELLO, ...S.TOPICS.flatMap(t => [t.q, t.a])];

test("a website is the only way she gives to get in touch: Wildlife Victoria's emergency page, and Bunurong Wildlife Care's", () => {
  for (const w of words) assert.ok(!/@|https?:|www\.|\.(com|org|net|au)\b|\b(email|e-mail|sms|facebook|instagram|post box|po box)\b/i.test(w), w);
  const links = [...new Set([...says.matchAll(/https?:\/\/[^"'`\s)]+/g)].map(m => m[0]))]; assert.deepEqual(links, ["https://wildlifevictoria.org.au/report-a-wildlife-emergency/", "https://bunurongwildlifecare.au/"]); for (const [name, url] of Object.values(S.SITES)) assert.equal(new URL(url).host, name);
  assert.ok(!/tel:|mailto:|sms:/.test(says + shell)); assert.ok(!/https?:/.test(shell.replace(/^\/\/.*$/gm, "")));
});
test("she gives general tips only: nothing about one kind of animal and no numbers, and what she says is in the notes word for word", () => {
  assert.ok(S.TOPICS.length >= 3 && S.TOPICS.length <= 6); assert.equal(new Set(S.TOPICS.map(t => t.q)).size, S.TOPICS.length); const part = notes.slice(notes.indexOf("## Inverloch: talk to Linda"), notes.indexOf("\n## ", notes.indexOf("## Inverloch: talk to Linda") + 5));
  for (const w of words) { assert.ok(!/\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|dozen|hundred|thousand)\b/i.test(w), `a number: ${w}`); assert.ok(!/plover|bird|wombat|koala|kangaroo|wallab|joey|echidna|possum|bat|snake|lizard|turtle|frog|shark|octopus|whale|dolphin|seal|penguin|swan|duck|magpie|godwit|stint/i.test(w), `one kind of animal: ${w}`); assert.ok(!/[\u2013\u2014]/.test(w), w); }
  for (const t of S.TOPICS) { assert.match(t.q, /^[A-Z].*\?$/); assert.ok(t.a.length > 30 && t.a.length < 170 && /[.]$/.test(t.a), t.a); assert.ok(part.includes(t.q) && part.includes(t.a), `not in the notes: ${t.q}`); assert.ok(t.site == null || S.SITES[t.site]); }
  assert.match(S.TOPICS[0].a, /hurt wild animal, call Wildlife Victoria/); assert.equal(S.TOPICS[0].site, "wv");
});
test("a tap lands on her, not past her, behind you or over a wall", () => {
  const eye = { x: 0, y: 2.2, z: 0 }, at = [0, 0, -6], to = (x, y, z) => { const v = [x - eye.x, y - eye.y, z - eye.z], l = Math.hypot(...v); return v.map(k => k / l); };
  for (const p of [[0, 1, -6], [.4, .3, -6], [0, 2.3, -6]]) assert.ok(L.hit(at, eye, to(...p)) > 5); for (const p of [[1.2, 1, -6], [0, 3.4, -6], [0, 1, 6]]) assert.equal(L.hit(at, eye, to(...p)), null); assert.equal(L.hit(at, eye, to(0, 1, -6), 4), null); assert.ok(L.hit([0, 0, -30], eye, to(.8, 1, -30)) > 29, "easier to hit from further off");
});
const town = (says, far = 5) => { const her = { x: 0, z: -far }, held = [], T = { walk: true, wildlife: { at: () => her, high: () => 0, hold: v => held.push(v), tag: new El("div") } }, F = { pos: { x: 0, y: 2.2, z: 0 }, yaw: .3, pitch: 0, joys: [{ held: () => false }] }, m = { getCamera: () => ({ x: 0, y: 2.2, z: 0, yaw: 0, pitch: 0 }), fov: () => 60 }, root = new El("div"), P = L.installLinda(T, m, { root, canvas: new El("canvas"), fly: () => F, touch: true, says }); return { T, F, P, root, held, her, card: root.kids[0] }; };
const now = performance.now; let ahead = 0; performance.now = () => now.call(performance) + ahead; const settle = () => new Promise(r => setTimeout(r, 0)), centre = [195, 422 + 731 * (1.2 / 5)];

test("tap her and she stops, with a spinner till what she says has come, then says who to call; ask, and she answers; and off she goes when you're done", async () => {
  let come; const { P, card, held, T, F } = town(() => new Promise(r => { come = r; })); assert.ok(card.hidden); assert.equal(T.wildlife.tag.dataset.say, "Tap to talk"); assert.equal(P.tapAt(10, 60), false); assert.equal(P.tapAt(...centre), true); assert.ok(!card.hidden && P.on); assert.deepEqual(held, [true]); assert.equal(card.all("wait").length, 1); assert.equal(T.wildlife.tag.dataset.say, undefined); assert.ok(card.inert, "the tap that opened it can't press it");
  assert.ok(Math.abs(F.faceTo.turn + .3) < 1e-9, "you turn to her"); assert.ok(P.tilt < -.25 && P.tilt > -.7, "and look down a little, so she's over the card"); come(S); await settle(); assert.equal(card.all("wait").length, 0);
  const [hurt, pick, help, more] = S.TOPICS, asks = () => card.all("ask").map(b => b.textContent), press = t => click(card.all("ask").find(b => b.textContent === t.q)); assert.ok(card.textContent.includes(`${S.HELLO} ${hurt.a}`)); assert.equal(card.all("site")[0].href, "https://wildlifevictoria.org.au/report-a-wildlife-emergency/"); assert.equal(card.all("site")[0].textContent, "Go to wildlifevictoria.org.au"); assert.deepEqual(asks(), [pick.q, help.q, more.q]);
  press(help); assert.ok(card.textContent.includes(help.a) && !card.textContent.includes(S.HELLO)); assert.equal(card.all("site").length, 0); assert.deepEqual(asks(), [hurt.q, pick.q, more.q], "who to call is always there to ask"); press(more); assert.equal(card.all("site")[0].href, "https://bunurongwildlifecare.au/"); press(hurt); assert.ok(card.textContent.includes(hurt.a)); assert.equal(card.all("site")[0].href, "https://wildlifevictoria.org.au/report-a-wildlife-emergency/");
  // the view tips down over the next moment, and back when she's done with you
  for (let i = 0; i < 60; i++) { ahead += 30; P.frame(); } const low = F.pitch; assert.ok(low < -.2); assert.equal(P.close(), true); assert.deepEqual(held, [true, false]); assert.equal(T.wildlife.tag.dataset.say, "Tap to talk"); assert.equal(P.close(), false); for (let i = 0; i < 60; i++) { ahead += 30; P.frame(); } assert.ok(Math.abs(F.pitch) < .02);
});
test("walk off, or get in something, and she's on her way; a thumb on a stick opens and shuts nothing", async () => {
  const { P, F, held, card } = town(async () => S); let thumb = true; F.joys[0].held = () => thumb; assert.equal(P.tapAt(...centre), false); assert.equal(P.tap({ x: 0, y: 2.2, z: 0 }, [0, -.2, -.98]), null); thumb = false; assert.ok(P.tapAt(...centre)); F.pos.z = 60; thumb = true; ahead += 400; P.frame(); assert.ok(!card.hidden, "not under a thumb"); thumb = false; ahead += 400; P.frame(); assert.ok(card.hidden); assert.deepEqual(held, [true, false]);
});
test("from further off a tap walks you up to her, she waits, and the chat starts when you're there. In a game she's left alone", () => {
  const { P, T, F, held, card } = town(async () => S, 25), way = (() => { const v = [0, -1, -25], l = Math.hypot(...v); return v.map(k => k / l); })(); assert.equal(P.tapAt(195, 445), false); const q = P.tap({ x: 0, y: 2.2, z: 0 }, way); assert.ok(q.linda && Math.abs(q.go.z + 21) < 1e-9 && q.go.x === 0); assert.deepEqual(held, [true], "she stops for you"); assert.ok(card.hidden);
  const step = () => { ahead += 300; P.frame(); }, walk = z => { P.tap({ x: 0, y: 2.2, z: 0 }, way); F.goTo = { x: 0, z: -21 }; step(); assert.ok(card.hidden); F.pos.z = z; }; F.goTo = { x: 0, z: -21 }; step(); step(); assert.ok(card.hidden && held.length === 1, "still on your way"); F.pos.z = -20.6; F.goTo = null; step(); assert.ok(!card.hidden && P.on, "there"); assert.equal(P.close(), true); F.pos.z = 0; held.length = 0;
  walk(-9); F.goTo = null; step(); assert.ok(card.hidden, "stopped short"); assert.deepEqual(held, [true, false]); F.pos.z = 0; held.length = 0; walk(-9); F.goTo = { x: 40, z: 0 }; step(); assert.deepEqual(held, [true, false], "off somewhere else"); F.pos.z = 0; held.length = 0; walk(-20.6); F.goTo = null; F.joys[0].held = () => true; step(); assert.ok(card.hidden, "not under a thumb"); assert.deepEqual(held, [true, false]); F.joys[0].held = () => false; step(); step(); assert.ok(card.hidden);
  F.pos.z = 0; held.length = 0; assert.equal(P.tap({ x: 0, y: 2.2, z: 0 }, way, 12), null, "there's a wall in the way"); assert.deepEqual(held, []); T.car = { in: true }; assert.ok(P.tap({ x: 0, y: 2.2, z: 0 }, way)); assert.deepEqual(held, []);
  // (her van: a tap on her counts with it beside or behind her, not in front)
  const by = town(async () => S); by.T.car = { pickRay: () => ({ t: 2 }) }; assert.equal(by.P.tapAt(...centre), false); by.T.car.pickRay = () => ({ t: 4.4 }); assert.equal(by.P.tapAt(...centre), true); assert.ok(app.indexOf("const her = T.linda?.tap(") > app.indexOf("const vh = T.car?.pickRay?.(") && app.indexOf("const her = T.linda?.tap(") < app.indexOf("if (vh && !(vh.want?.own"));
  const near = town(async () => S); near.T.tag = { active: () => true }; assert.equal(near.P.tapAt(...centre), false); near.T.tag = null; near.T.walk = false; assert.equal(near.P.tapAt(...centre), false);
});
test("it says so if it can't load, and asks afresh when you try again", async () => {
  const tried = [], { card, P } = town(async n => { tried.push(n); if (!n) throw new Error("offline"); return S; }), warn = console.warn; console.warn = () => {}; try { P.open(); await settle(); await settle(); assert.match(card.textContent, /didn't load/); click(card.all("again")[0]); await settle(); await settle(); } finally { console.warn = warn; } assert.deepEqual(tried, [0, 1]); assert.ok(card.textContent.includes(S.HELLO));
});
test("what she says is fetched when you first talk to her, and the page has her on every kind of tap", () => {
  assert.ok(!app.includes("inverloch-linda-says")); assert.match(shell, /says = n => import\("\.\/inverloch-linda-says\.mjs\?v=\d+" \+ \(n \? "&again=" \+ n : ""\)\)/); for (const src of [shell, says]) assert.deepEqual([...new Set([...src.matchAll(/addEventListener\("(\w+)"/g)].map(m => m[1]))], ["click"]);
  for (const w of ["!!BS.town.linda?.tapAt(x, y)", "const her = T.linda?.tap(cam, ", "if (T.linda?.close()) return true;", "T.linda?.frame();", "T.linda?.dispose(); T.linda = null;", "T.linda = asset.installLinda(T, m, {"]) assert.ok(app.includes(w), w); assert.ok(app.match(/const MENUS = "([^"]+)"/)[1].split(", ").includes(".bs-linda"));
  // (the classes she uses aren't ones the page has a look for already)
  for (const c of ["her", "you", "site", "ask", "wait", "again"]) assert.ok(!new RegExp(`^\\.${c}\\b`, "m").test(app.slice(0, app.indexOf("</style>"))), c);
});
