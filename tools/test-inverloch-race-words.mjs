// A race with friends: its words get to the others, land once each, and carry no typed name in the iPhone app (townPeers and townRace in app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, `"${from.trim().slice(0, 50)}" isn't where it was in app.html`); return app.slice(a, b); };

test("what the race says goes out (it was inside a comment from 11 to 23 December 2026)", () => {
  const P = {}, out = [], set = new Function("P", "peers", "room", cut("    // for a race (townRace): who you are in the room", "    let asked = true;") + "\nreturn f => { sendRace = f; };")(P, new Map([["b", { name: "Tom" }]]), { id: "a" });
  set(d => out.push(d)); P.raceSend(["host", "", "Tom"]);
  assert.deepEqual(out, [["host", "", "Tom"]]); assert.equal(P.myId(), "a"); assert.equal(P.nameOf("b"), "Tom");
});

test("the same words again, by the other message broker, are let go", () => {
  let now = 0; const twice = new Function("performance", cut("    const heard = new Map(), twice = ", "    R.got = ") + "\nreturn twice;")({ now: () => now });
  const emp = ["fx", "r1", "emp", "me", 1, 2, 3]; assert.equal(twice(emp, "a"), false); now = 350; assert.equal(twice([...emp], "a"), true);
  assert.equal(twice([...emp], "b"), false, "another player's is its own"); assert.equal(twice(["fx", "r1", "joke", "me"], "a"), false);
  now = 9000; assert.equal(twice(emp, "a"), false, "a while later it's a new one");
});

test("the iPhone app sends no typed name with a race, and shows none", () => {
  const src = cut("    const myName = () => window.EXPLORE_APP", "\n    const banner = "), make = win => new Function("window", "playerName", "fairName", "T", "esc", src + "\nreturn { myName, theirName };")(win, () => "Tom", n => n, { peers: { nameOf: () => "Visitor 7L5" } }, t => String(t));
  const site = make({}), ios = make({ EXPLORE_APP: "ios" });
  assert.equal(site.myName(), "Tom"); assert.equal(site.theirName("Rod", "b", "Someone"), "Rod"); assert.equal(ios.myName(), ""); assert.equal(ios.theirName("Rod", "b", "Someone"), "Visitor 7L5");
});
