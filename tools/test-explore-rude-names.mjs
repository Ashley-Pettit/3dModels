// Rude names aren't shown to anybody, in any of the three towns: whoever has one is "Visitor 123" (Ash, 30 December 2026). The real code from app.html:
// node --test tools/test-explore-rude-names.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, from); return app.slice(a, b); };
const filter = cut("  const INV_BOARD_BAD = ", "\n  function townBoard("), fair = new Function(filter + "\nreturn fairName;")();
const window = {}, rude = ["Fuck", "shit head", "BigDick", "BigDick69", "dickhead", "xXcuntXx", "FuckYou", "F.u.c.k", "sh1t", "Nigger", "Mr Wanker", "wanker99", "69Bitch", "fück", "fuckface", "Fuckboy", "cuntface", "ShitHead", "slutty1", "Penis", "MrPenis", "Hitler88", "boobs", "Pedo", "paedophile"];

test("a rude name is dropped, run together, with numbers or spelt round it", () => { for (const n of rude) { assert.equal(fair(n), "", n); assert.equal(fair(n, "Visitor 12A"), "Visitor 12A", n); } });
test("ordinary names stay as they were typed", () => { for (const n of ["Tom", "Tom 1", "Rod", "Hotrod", "Ben", "Bangerz", "McDonald", "DeShawn", "JohnSmith", "Hancock", "Cockburn", "Dickson", "Dickens", "Harshit", "Ishita", "Fagan", "Titania", "Cassie", "Bass Coast", "Peacock", "Scunthorpe", "Matsushita", "Wankel", "Phuc", "Kiki", "Zoë", "José", "Nguyễn", "王伟", "🦘 Skip", "B.J. Smith", "GiveUsHits", "Visitor 123", "R2D2", "Nazira", "Nazim", "Pedro", ""]) assert.equal(fair(n, "no"), n, n); });
test("asked over and over it stays quick, and doesn't keep every name it's seen", () => { const t = performance.now(); for (let i = 0; i < 2000; i++) fair("Tom " + i); for (let i = 0; i < 50000; i++) fair("Tom"); assert.ok(fair.seen === undefined || fair.seen.size <= 301); assert.ok(performance.now() - t < 1000); });

const store = o => ({ getItem: k => o[k] ?? null, setItem: (k, v) => { o[k] = String(v); } });
test("your own: you're a Visitor to yourself and to everyone you're sent to", () => {
  const mine = n => new Function("localStorage", "testerName", "window", `${filter}\n${cut("  const playerName = () => {", "\n  // Yourself, seen")}\nreturn playerName();`)(store({ "an-player": n, "an-player-id": "123" }), s => s, window);
  assert.equal(mine("Tom"), "Tom"); for (const n of rude) assert.match(mine(n), /^Visitor /, n); });
test("somebody else's, from an older copy of the app that sends it as it was typed: over their head, in a race and in what the T-rex says", () => {
  const peers = new Map(["ab-c9f", "dad001"].map(k => [k, { el: { dataset: {} } }])), said = [], named = new Function("window", "peers", "TOPS", "toast", "playerName", "P", "nameIn", `${filter}\n${cut("    const named = (raw, id) =>", "\n    // a bot in Escape Artist")}\nreturn named;`)(window, peers, [], t => said.push(t), () => "Tom", {}, () => {});
  named(["BigDick69"], "ab-c9f"); named("Dad", "dad001"); assert.equal(peers.get("ab-c9f").name, "Visitor C9F"); assert.equal(peers.get("dad001").name, "Dad"); assert.deepEqual(said, ["Visitor C9F is here.", "Dad is here."]);
  const P = { nameOf: id => peers.get(id)?.name }, rex = new Function("window", "P", `${filter}\n${cut("    const NAMED = {", "\n    let sendRex")}\nreturn nameless;`)(window, P);
  const from = ["lob", "f1", "Shithead", 20, ["Shithead", "Dad", "cunt"]]; assert.deepEqual(rex(from, "ab-c9f"), ["lob", "f1", "", 20, ["Visitor", "Dad", "Visitor"]]); assert.equal(from[2], "Shithead"); assert.deepEqual(rex(["join", "f1", "Dad", 1], "dad001"), ["join", "f1", "Dad", 1]); assert.deepEqual(rex(["hit", "f1", 5], "dad001"), ["hit", "f1", 5]);
  const race = new Function("window", "T", "esc", `${filter}\n${"const " + cut("theirName = (n, id, or) =>", ";")};\nreturn theirName;`)(window, { peers: P }, s => s); assert.equal(race("Fuck", "ab-c9f", "Someone"), "Visitor C9F"); assert.equal(race("Fuck", "gone", "Someone"), "Someone"); assert.equal(race("Dad", "dad001", "Someone"), "Dad"); });
test("in an invite link, and in Escape Artist", () => { const links = app.match(/qs\.get\("from"\)/g).length; assert.ok(links >= 3); assert.equal(app.match(/fairName\(\(qs\.get\("from"\)/g).length, links); assert.match(app, /myName: playerName, fair: fairName,/); const tag = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"); assert.match(tag, /tidy = t => fair\(String\(t/); });
test("typed on the start card or in Settings, it asks for another and keeps the one you had", () => {
  assert.match(app, /const saved = fairName\(/); assert.match(app, /if \(inp && !fairName\(/);
  const kept = { "an-player": "Tom" }, said = [], inp = { value: "BigDick", id: "" }; let line = cut("      inp.onchange = () => { try { const v = inp.value", "\n"); if (line.includes("//")) line = line.slice(0, line.indexOf("  //")) || line;
  new Function("inp", "localStorage", "toast", "P", "tell", `${filter}\n${line}`)(inp, store(kept), t => said.push(t), {}, () => {}); inp.onchange(); assert.deepEqual([kept["an-player"], inp.value, said[0]], ["Tom", "Tom", "Please try another name."]); });
