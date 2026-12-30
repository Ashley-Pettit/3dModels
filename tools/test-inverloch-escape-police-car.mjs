// The town's own police car asks if you want to play Escape Artist, or nah (Ash, 28 December 2026): node --test tools/test-inverloch-escape-police-car.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { installEscapeArtist } from "../town3d/escape-artist.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/escape-artist.mjs");
// just enough of a page for the game's cards
class El { constructor(tag) { Object.assign(this, { tag, kids: [], style: { setProperty() {} }, dataset: {}, hidden: false, className: "", at: {} }); this.classList = { toggle() {}, add() {}, remove() {}, contains: () => false }; }
  get textContent() { return this.kids.map(k => typeof k === "string" ? k : k.textContent).join(""); } set textContent(t) { this.kids = [String(t)]; } get children() { return this.kids.filter(k => k instanceof El); } get firstChild() { return this.kids[0] ??= new El("svg"); }
  append(...L) { for (const k of L) { if (k instanceof El) k.up = this; this.kids.push(k); } } prepend(...L) { this.kids.unshift(...L); } replaceChildren(...L) { this.kids = []; this.append(...L); } remove() {} setAttribute(k, v) { this.at[k] = v; } addEventListener() {} blur() {} animate() {}
  click() { this.onclick?.({ stopPropagation() {} }); } all(f) { return this.children.flatMap(k => [...(f(k) ? [k] : []), ...k.all(f)]); } querySelectorAll() { return this.all(k => k.tag === "button" && k.up?.tag === "div"); } }
const setUp = (o = {}) => { const heard = [], sent = [], F = { joys: [{ held: () => o.thumb }], touches: new Set(), pos: { x: 0, z: 0 }, yaw: 0, stick: { x: 0 }, keys: new Set() }, root = new El("div");
  globalThis.document = { createElement: t => new El(t), head: new El("head"), body: new El("body"), activeElement: null }; globalThis.matchMedia = () => ({ matches: false }); globalThis.addEventListener = (k, f) => heard.push([k, f]); globalThis.removeEventListener = () => {};
  const S = { t: 0, F, sent, car: { in: false, unit: "" } }, T = { peers: { myId: () => "me", ids: () => ["ash"], list: () => [], nameOf: () => "Ash", tagSend: d => sent.push(d) }, car: { get in() { return S.car.in; }, where: () => ({ kind: "car", unit: S.car.unit }) }, race: { active: () => S.racing } };
  const G = installEscapeArtist(T, { addParts: () => ({ setMatrix() {}, remove() {} }) }, { root, fly: () => F, toast() {}, myName: () => "Tom", word: a => a, ground: () => 0, share: () => "", desk: !!o.desk, now: () => S.t });
  const [, panel, card] = root.children; return Object.assign(S, { G, card, panel, go: (secs = .1) => { for (const end = S.t + secs * 1000; S.t < end;) { S.t += 50; G.frame(); } }, getIn: (unit = "police") => { S.car = { in: true, unit }; if (unit === "police") G.police(); }, getOut: () => { S.car = { in: false, unit: "" }; },
    press: w => card.querySelectorAll().find(b => b.textContent.endsWith(w)).click(), key: code => { let gone = false; for (const [k, f] of heard) if (k === "keydown") f({ code, preventDefault() { gone = true; }, stopImmediatePropagation() {} }); return gone; } }); };

test("get in the police car and it asks, every time. Nah, and it's just a police car", () => { const S = setUp(); S.go(); assert.equal(S.card.hidden, true); S.getIn(); S.go(); assert.equal(S.card.hidden, false); assert.match(S.card.textContent, /^Want to play Escape Artist, or nah\?/); assert.deepEqual(S.card.querySelectorAll().map(b => b.textContent), ["Let's play", "Nah"]);
  S.press("Nah"); S.go(60); assert.equal(S.card.hidden, true, "it doesn't ask again while you're in it"); assert.equal(S.panel.hidden, true); assert.equal(S.sent.length, 0, "and nobody else hears about it"); S.getOut(); S.go(); S.getIn(); S.go(); assert.equal(S.card.hidden, false, "in again, asked again"); });

test("let's play opens the game with bots in it, ready to start, and everyone else is asked", () => { const S = setUp(); S.getIn(); S.go(); S.press("Let's play"); S.go(2.2); assert.equal(S.card.hidden, true); assert.equal(S.panel.hidden, false); assert.ok(S.panel.all(k => k.tag === "button").some(b => /^Start \u00b7 4 players/.test(b.textContent))); assert.ok(S.sent.some(d => d[0] === "host")); });

test("it goes when you get out, or by itself after 20 seconds", () => { const S = setUp(); S.getIn(); S.go(); S.getOut(); S.go(); assert.equal(S.card.hidden, true); S.getIn(); S.go(19); assert.equal(S.card.hidden, false); S.go(2); assert.equal(S.card.hidden, true); S.go(60); assert.equal(S.card.hidden, true); });

test("nothing comes or goes under a held thumb (the sticks)", () => { const o = { thumb: true }, S = setUp(o); S.getIn(); S.go(5); assert.equal(S.card.hidden, true); o.thumb = false; S.go(); assert.equal(S.card.hidden, false); o.thumb = true; S.go(30); assert.equal(S.card.hidden, false); S.getOut(); S.go(); assert.equal(S.card.hidden, false); o.thumb = false; S.go(); assert.equal(S.card.hidden, true);
  assert.doesNotMatch(src.slice(src.indexOf("const copAsk"), src.indexOf("const keys = e =>")), /addEventListener|setTimeout|fetch/); });

test("no other car asks, nor in a race, nor while you're getting a game together or playing one", () => { const S = setUp(); S.getIn("ute"); S.go(3); assert.equal(S.card.hidden, true); S.racing = true; S.getIn(); S.go(3); assert.equal(S.card.hidden, true); S.racing = false; S.go(); assert.equal(S.card.hidden, false); S.G.open(); assert.equal(S.card.hidden, true, "opened from Go to instead"); S.getIn(); S.go(3); assert.equal(S.card.hidden, true);
  assert.match(app, /if \(car\.unit === "police" && !car\.own\?\.cop\) T\.tag\?\.police\?\.\(\);/); });

test("What's new asks too, at anything that starts Escape Artist, on foot, and nobody else hears till you say yes", () => { const S = setUp(); S.go(); S.G.ask(); S.go(19); assert.equal(S.card.hidden, false, "you needn't be in the police car"); assert.equal(S.sent.length, 0); S.go(2); assert.equal(S.card.hidden, true);
  S.G.ask(); S.press("Nah"); S.go(3); assert.equal(S.card.hidden, true); assert.equal(S.sent.length, 0); S.G.ask(); assert.equal(S.G.esc(), true); assert.equal(S.card.hidden, true); S.G.ask(); S.press("Let's play"); S.go(2.2); assert.equal(S.card.hidden, true); assert.equal(S.panel.hidden, false); assert.ok(S.sent.some(d => d[0] === "host")); S.G.ask(); assert.equal(S.card.hidden, true, "not over a game you're getting together");
  const Q = setUp(); Q.G.got(["host", "abc", "Ash"], "ash"); Q.go(); Q.G.ask(); assert.match(Q.card.textContent, /^Ash wants to play/, "somebody's own ask stays up");
  assert.match(app, /else if \(\/\^Escape Artist\\b\/\.test\(q\[0\]\)\) T\.tag\?\.ask\?\.\(\);/); });

test("somebody else's game comes first: you're asked to that, and only that", () => { const S = setUp(); S.getIn(); S.go(); S.G.got(["host", "abc", "Ash"], "ash"); S.go(); assert.match(S.card.textContent, /^Ash wants to play Escape Artist/); S.press("Not now"); S.go(3); assert.equal(S.card.hidden, true); S.getOut(); S.go();
  S.getIn(); S.go(); S.press("Let's play"); assert.match(S.panel.textContent, /starts when Ash presses Start/, "yes puts you in the one that's going"); });

test("on a computer it's Y and N, as 1 and 2 are the car's Lights and Code 1. Escape's nah too", () => { const S = setUp({ desk: true }); S.getIn(); S.go(); assert.deepEqual(S.card.querySelectorAll().map(b => b.textContent), ["YLet's play", "NNah"]); assert.equal(S.key("Digit1"), false); assert.equal(S.key("Digit2"), false); assert.equal(S.card.hidden, false); assert.equal(S.key("KeyN"), true); assert.equal(S.card.hidden, true); assert.equal(S.key("KeyN"), false, "back to whatever else it does");
  S.getOut(); S.go(); S.getIn(); S.go(); assert.equal(S.G.esc(), true); assert.equal(S.card.hidden, true); S.getOut(); S.go(); S.getIn(); S.go(); assert.equal(S.key("KeyY"), true); assert.equal(S.panel.hidden, false);
  // (an invite's still 1 and 2)
  const Q = setUp({ desk: true }); Q.G.got(["host", "abc", "Ash"], "ash"); Q.go(); assert.deepEqual(Q.card.querySelectorAll().map(b => b.textContent), ["1I'm in", "2Not now"]); assert.equal(Q.key("KeyY"), false); assert.equal(Q.key("Digit2"), true); assert.equal(Q.card.hidden, true); });

test("the town's own police car is back in its spot as a game starts, not down the driveway where the police line up", () => { assert.equal(src.split("T.car?.copHome?.()").length, 3, "as you're put at the start, and as it goes, when nobody's left in it"); assert.match(app, /C\.copHome = \(\) => \{ for \(const G of owns\) if \(G\.unit === "police" && !G\.cop && !G\.takenBy && car\?\.own !== G && !atHome\(G\)\)/); });
