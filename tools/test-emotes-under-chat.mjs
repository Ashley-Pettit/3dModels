// Chat and the emotes behind one button (Ash, 29 December 2026: "Merge emotes under chat"): what opens it, what's in it on foot, in a car and in the iPhone app, and what shuts it. The real code (townTalk in
// app.html), on a made-up page.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), a = app.indexOf("  function townTalk({"), code = app.slice(a, app.indexOf("\n  const TOWN_EMOTES = ", a)); assert.ok(a > 0 && code.length < 4500);
const page = (isApp = false) => { const doc = { activeElement: null }, waits = [], said = [], S = { now: 5000, filled: 0 };
  const el = (id, kids = []) => { const E = { id, hidden: true, attrs: {}, dataset: {}, L: {}, value: "", classList: { set: new Set(), add: c => E.classList.set.add(c) }, contains: q => q === E || kids.includes(q), setAttribute: (k, v) => { E.attrs[k] = v; }, addEventListener: (k, f, o) => { E.L[k] = [f, o]; }, removeEventListener: k => { delete E.L[k]; },
    focus: () => { doc.activeElement = E; }, blur: () => { if (doc.activeElement !== E) return; doc.activeElement = null; E.onblur?.(); } }; return E; };
  const input = el("input"), sendBtn = el("send"), wave = el("wave"), btn = el("btn"), bar = el("bar", [input, sendBtn]), emotes = el("emotes", [wave]); btn.textContent = "Chat"; btn.dataset.key = "Enter";
  const talk = new Function("document", code + "\nreturn townTalk;")(doc)({ btn, bar, input, emotes, app: isApp, fill: () => S.filled++, say: t => said.push(t), later: f => waits.push(f), clock: () => S.now });
  return { doc, talk, btn, bar, input, emotes, wave, sendBtn, said, S, wait: () => { while (waits.length) waits.shift()(); }, open: () => [!bar.hidden, !emotes.hidden] }; };
const key = (p, k) => { let stopped = 0; p.input.onkeydown({ key: k, stopPropagation: () => stopped++, preventDefault() {} }); assert.equal(stopped, 1, "the game doesn't hear what you type"); };

test("there's one button: no Emote button, or anything that looks for it", () => { assert.ok(!/bsEmoteBtn|bs-fly-x bs-emote/.test(app)); assert.equal((app.match(/id="bsChatBtn"/g) || []).length, 1); assert.ok(app.indexOf('id="bsChatBar"') < app.indexOf('id="bsEmotes"'), "the emotes come after the box"); });

test("on foot with someone about, Chat opens the box ready to type in and the emotes, and again shuts both", () => { const p = page(); assert.equal(p.talk.show(true), false, "nothing while there's no button"); p.talk.tick(true, true, false); assert.equal(p.btn.hidden, false);
  p.btn.onclick(); assert.deepEqual(p.open(), [true, true]); assert.equal(p.doc.activeElement, p.input); assert.equal(p.S.filled, 1); assert.equal(p.btn.attrs["aria-expanded"], "true"); p.btn.onclick(); p.wait(); assert.deepEqual(p.open(), [false, false]); assert.equal(p.btn.attrs["aria-expanded"], "false"); });

test("T opens it without the cursor in the box, so 1 to 7 are the emotes'", () => { const p = page(); p.talk.tick(true, true, false); assert.equal(p.talk.menu(), true); assert.deepEqual(p.open(), [true, true]); assert.equal(p.doc.activeElement, null); assert.equal(p.talk.menu(), true); assert.deepEqual(p.open(), [false, false]); });

test("typing: Enter and Send both say it and shut it, Esc shuts it and says nothing", () => { for (const how of ["Enter", "Send", "Escape"]) { const p = page(); p.talk.tick(true, true, false); p.talk.show(true); p.input.value = "G'day"; if (how === "Send") p.bar.onsubmit({ preventDefault() {} }); else key(p, how); p.wait(); assert.deepEqual(p.open(), [false, false], how); assert.deepEqual(p.said, how === "Escape" ? [] : ["G'day"], how); p.talk.show(true); assert.equal(p.input.value, "", "empty next time"); } });

test("a tap elsewhere shuts it. One on an emote or on Send doesn't, before it's landed", () => {
  const go = f => { const p = page(); p.talk.tick(true, true, false); p.talk.show(true); f(p); p.wait(); return p.open()[0]; };
  assert.equal(go(p => p.input.blur()), false); assert.equal(go(p => { p.input.blur(); p.doc.activeElement = p.wave; }), true, "a computer gives the button the cursor"); assert.equal(go(p => { p.input.blur(); p.doc.activeElement = p.sendBtn; }), true);
  assert.equal(go(p => { p.emotes.L.pointerdown[0](); p.S.now += 300; p.input.blur(); }), true, "an iPhone doesn't"); assert.equal(go(p => { p.emotes.L.pointerdown[0](); p.S.now += 2000; p.input.blur(); }), false); assert.deepEqual(page().emotes.L.pointerdown[1], { passive: true }, "it can't hold a touch up"); });

test("in a car, or as the possum, it's the box by itself, and getting in puts the emotes away", () => { const p = page(); p.talk.tick(true, true, false); p.talk.show(false); p.talk.tick(false, true, false); assert.deepEqual(p.open(), [true, false]); p.talk.shut(); assert.equal(p.btn.hidden, false); assert.equal(p.talk.menu(), false, "T is the car's"); p.talk.show(true); assert.deepEqual(p.open(), [true, false]); });

test("the button's there while anyone is, and doesn't come or go under a held thumb", () => { const p = page(); p.talk.tick(true, false, false); assert.equal(p.btn.hidden, true); p.talk.tick(true, true, true); assert.equal(p.btn.hidden, true, "it waits for the thumb"); p.talk.tick(true, true, false); assert.equal(p.btn.hidden, false); p.talk.tick(true, false, true); assert.equal(p.btn.hidden, false); p.talk.tick(true, false, false); assert.equal(p.btn.hidden, true);
  assert.match(app, /talk\.tick\(.*F\.joys\?\.some\(j => j\.held\(\)\)\);/); });

// Ash, 29 December 2026: "bug, a player is here". In Sky view, Enter said "Chat opens when another player is here", beside a note saying "Rod is here, in Sky view". Chat never opened up there, whoever was here, and Rod had gone but his note hadn't
test("up in Sky view it's the box by itself, whoever's up there or on foot, and Enter opens it", () => { const p = page(); p.talk.tick(false, false, false); assert.equal(p.btn.hidden, true); assert.equal(p.talk.show(true), false, "nobody here"); p.talk.tick(false, true, false); assert.equal(p.btn.hidden, false);
  assert.equal(p.talk.show(true), true); assert.deepEqual(p.open(), [true, false]); assert.equal(p.doc.activeElement, p.input); key(p, "Escape"); assert.equal(p.talk.menu(), false, "no emotes up there"); p.talk.tick(true, true, false); p.talk.show(false); p.talk.tick(false, true, false); assert.deepEqual(p.open(), [true, false], "going up puts them away"); assert.equal(p.btn.hidden, false, "and leaves the button where it was");
  assert.match(app, /talk\.tick\(!!T\.walk && !T\.car\?\.in, nFolk > 0 \|\| isAsh\(\), /, "nothing in the game's own call asks which view you're in, but for the emotes"); });

test("the note about who's in Sky view goes when they do, the last of them too", () => { const a = app.indexOf("    let noteAt = 0, noteN = 0"), code = app.slice(a, app.indexOf("\n    const label = id =>", a)), note = { hidden: true }, words = { textContent: "" }, peers = new Map([["r", { name: "Rod", b: { free: true, k: "walk" } }]]), F = { joys: [{ held: () => F.thumb }] };
  const tick = new Function("noteEl", "noteTx", "peers", "F", "meBox", "invPick", "invCard", `${code}\nreturn freeNote;`)(note, words, peers, F, { hidden: true }, { hidden: true }, { hidden: true });
  tick(1000); assert.deepEqual([note.hidden, words.textContent], [false, "Rod is here, in Sky view"]); peers.clear(); F.thumb = true; tick(2000); assert.equal(note.hidden, false, "not under a held thumb"); F.thumb = false; tick(3000); assert.equal(note.hidden, true);
  const f = app.indexOf("    P.frame = () => { const now"), call = app.indexOf("      freeNote(now);", f), out = app.indexOf("      if (!peers.size && !mine3) return;", f); assert.ok(f > 0 && call > f && call < out, "looked at before the frame stops short for an empty town"); });

test("the iPhone app has no typed chat: its button says Emote and there's never a box", () => { const p = page(true); p.talk.tick(true, true, false); assert.equal(p.btn.textContent, "Emote"); p.btn.onclick(); assert.deepEqual(p.open(), [false, true]); assert.ok(p.emotes.classList.set.has("alone")); assert.equal(p.doc.activeElement, null); p.talk.tick(false, true, false); assert.equal(p.btn.hidden, true, "nothing to open in a car, or in Sky view"); assert.equal(p.talk.show(true), false); });

test("leaving the town puts it all away", () => { const p = page(); p.talk.tick(true, true, false); p.talk.show(true); p.talk.close(); assert.deepEqual([p.btn.hidden, ...p.open()], [true, false, false]); assert.equal(p.btn.onclick, null); assert.equal(p.emotes.L.pointerdown, undefined); });

test("New to check has it in every town", () => { for (const k of ["INV_NEW", "LOGAN_NEW", "MOO_NEW"]) { const L = app.slice(app.indexOf(`const ${k} = [`)); assert.ok(L.slice(0, L.indexOf("\n  ];")).includes('["Emotes are under Chat", '), k); assert.ok(L.slice(0, L.indexOf("\n  ];")).includes('["Chat from Sky view", '), k); } assert.ok(!app.includes("Emote and Chat are top left")); });
