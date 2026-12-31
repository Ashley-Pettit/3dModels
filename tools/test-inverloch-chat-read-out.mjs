// Whose chat is read out, and in which voice (Ash, 29 December 2026: "Always read out a passenger in your vehicle", "Use the PC's built-in voice until the download finishes", "Make it 60m. Also if there are less than 3 players,
// always read the chat"). The real code from app.html, with made-up players and voices.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, from); return app.slice(a, b); };
const hearsCode = cut("  const townHears = ", "\n  const TOWN_EMOTES"), chattedCode = cut("    const chatted = (t, id)", "\n    // a label: the name"), knownCode = cut("    const known = b =>", "\n");

const town = ({ others = 2, me = { x: 0, z: 0 }, q, rider = false, riding = false, rest = [], justBack = false }) => { const said = [], peers = new Map([["dad", { name: "Dad", ...q }], ...rest.map((p, i) => ["p" + i, p])]);
  new Function("window", "peers", "clean", "T", "toast", "F", "riders", "folk", "chatVoice", "away", "document", "backAt", `${hearsCode}\n${knownCode}\n${chattedCode}\nreturn chatted;`)({}, peers, t => t, { car: { riding: () => riding } }, () => {}, { pos: me }, new Map(rider ? [["dad", {}]] : []), () => others, (t, newest) => { said.push(t); assert.equal(newest, justBack); }, { heard: (n, s, seen, read) => { assert.deepEqual([n, s, seen], ["Dad", "G'day", true]); assert.equal(read, said.length === 1, "told if it was read out"); } }, { hidden: false }, performance.now() - (justBack ? 1000 : 9000))("G'day", "dad"); return said.length; };
const at = x => ({ b: { x, y: 0, z: 0, k: "walk" }, shown: { x, y: 0, z: 0 } }), aboard = { b: { x: 0, y: 0, z: 0, k: "none" }, shown: { x: 900, y: 0, z: 0 } };

test("three or more in town: within 60 m, and no further", () => { assert.equal(town({ q: at(59) }), 1); assert.equal(town({ q: at(61) }), 0); });
test("it goes by where they say they are, not where they were last drawn", () => assert.equal(town({ q: { ...at(50), shown: { x: 500, y: 0, z: 0 } } }), 1));
test("fewer than three in town: from anywhere, even before it's known where they are", () => { assert.equal(town({ others: 1, q: at(2000) }), 1); assert.equal(town({ others: 1, q: { b: { x: 0, y: -1e5, z: 0, k: "none" } } }), 1); });
test("someone riding with you: always, however far off they got in", () => { assert.equal(town({ q: aboard, rider: true }), 1); assert.equal(town({ q: aboard, riding: true }), 1, "a passenger beside you"); assert.equal(town({ q: aboard }), 0, "in someone else's car"); });
// Ash, 31 December 2026: "If more than 4 people are in the model, only read out what the nearest 4 players are saying (aprox is fine)"
test("more than four others: only the nearest four", () => { const near = [5, 10, 15, 20].map(at); assert.equal(town({ others: 5, q: at(12), rest: near }), 1, "third nearest"); assert.equal(town({ others: 5, q: at(30), rest: near }), 0, "fifth nearest, though within 60 m"); assert.equal(town({ others: 4, q: at(30), rest: near.slice(1) }), 1, "four others: all of them"); assert.equal(town({ others: 6, q: at(70), rest: [80, 90, 100, 110, 120].map(at) }), 0, "the nearest of all, but past 60 m"); });
test("bots, and anybody who hasn't said where they are, don't take a place", () => { const near = [5, 10, 15].map(at); assert.equal(town({ others: 4, q: at(30), rest: [...near, { ...at(1), bot: true }] }), 1); assert.equal(town({ others: 5, q: at(30), rest: [...near, { b: { x: 0, y: -1e5, z: 0, k: "none" } }] }), 1); assert.equal(town({ others: 5, q: aboard, rider: true, rest: [0, 0, 0, 0].map(at) }), 1, "whoever's riding with you is read all the same"); });
test("just back from another window: it's read as the newest", () => assert.equal(town({ q: at(5), justBack: true }), 1));

const voice = ({ phone = false, canSpeak = true } = {}) => { const log = [], S = { loaded: false }; let ok, bad;
  const AI = { get loaded() { return S.loaded; }, ready: () => { log.push("get"); return new Promise((y, n) => { ok = () => { S.loaded = true; y(); }; bad = n; }); }, sayAs: async t => { log.push("emma:" + t); return "u"; } };
  class U { constructor(t) { this.text = t; } } class A { play() { queueMicrotask(() => this.onended?.()); return Promise.resolve(); } }
  const tts = { paused: false, getVoices: () => [], speak: u => { log.push("own:" + u.text); queueMicrotask(() => u.onend?.()); } };
  const say = new Function("isIOS", "matchMedia", "canSpeak", "tts", "aiOK", "aiBroken", "AI", "Audio", "SpeechSynthesisUtterance", "document", "URL", "setTimeout", "clearTimeout", cut("  const chatVoice = (", "\n  // One audio player") + "\nreturn chatVoice;")(
    phone, () => ({ matches: false }), canSpeak, tts, true, false, AI, A, U, { addEventListener() {}, removeEventListener() {} }, { revokeObjectURL() {} }, (f, ms) => ms === 250 ? setTimeout(f, 0) : ms === 800 ? setTimeout(f, 5) : 0, clearTimeout);
  return { log, say, got: () => ok(), failed: () => bad(new Error("no")), rest: () => new Promise(r => setTimeout(r, 20)) }; };

test("a computer's own voice reads until Emma's here, and she's asked for once", async () => { const v = voice(); v.say("one"); await v.rest(); v.say("two"); await v.rest(); assert.deepEqual(v.log, ["get", "own:one", "own:two"]); v.got(); await v.rest(); v.say("three"); await v.rest(); assert.deepEqual(v.log.slice(3), ["emma:three"]); });
test("if Emma can't be had, its own voice carries on", async () => { const v = voice(); v.say("one"); await v.rest(); v.failed(); await v.rest(); v.say("two"); await v.rest(); assert.deepEqual(v.log, ["get", "own:one", "own:two"]); });
test("a phone never downloads her, and a browser with no voice of its own waits for her", async () => { const p = voice({ phone: true }); p.say("one"); await p.rest(); assert.deepEqual(p.log, ["own:one"]); const n = voice({ canSpeak: false }); n.say("one"); await n.rest(); assert.deepEqual(n.log, ["emma:one"]); });
test("as you come back: one line, the last, however many land at once, and in place of what was waiting", async () => { const v = voice({ phone: true }); for (const t of ["one", "two", "three"]) v.say(t, true); await v.rest(); assert.deepEqual(v.log, ["own:three"]); const w = voice({ phone: true }); for (const t of ["a", "b", "c", "d"]) w.say(t); w.say.back(); await w.rest(); assert.deepEqual(w.log, ["own:a", "own:d"]); w.say("***", true); await w.rest(); assert.equal(w.log.length, 2); });
