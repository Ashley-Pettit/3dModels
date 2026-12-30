// The top row in all three towns: three groups built alike, with Take photo in the first on a phone too (Ash, 30 December 2026: "Polish the top btns on mobile and desktop, noting photo is soon coming to mobile")
// Run with node --test tools/test-top-buttons.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), css = app.slice(0, app.indexOf("<body")), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };

test("Settings, Share, Take photo and Make it an app are one group, with Join a friend put in it after Share, and none has a place of its own to fall out of", () => {
  const lead = between('<div class="bs-lead" id="bsLead"', '<div class="bs-me" id="bsMe"'); assert.deepEqual([...lead.matchAll(/<button[^>]* id="(\w+)"/g)].map(q => q[1]), ["bsMeBtn", "bsShareBtn", "bsPicBtn", "bsAppBtn"]); assert.match(app, /\$\("bsShareBtn"\)\?\.after\(invBtn\); \$\("bsFly"\)\?\.append\(invPick, invCard\);/);
  for (const k of ["me", "share", "invite", "pic", "app"]) assert.ok(!new RegExp(`\\.bs-${k}-btn[^{}]*\\{[^}]*\\bleft: \\d`).test(css), `bs-${k}-btn`); });

test("a swipe that starts on one of them, with a thumb on Move, still looks round, as it did when they stood on their own", () => assert.match(app, /closest\?\.\("#bsFly \.bs-joy, #bsFly > button, #bsFly > \.bs-lead > button, /));

test("Take photo's third in it on a phone, and everything on the row fits, from 320 px up", () => {
  assert.match(css, /@media \(pointer: coarse\) \{ body\.bstown \.bs-fly-x\.bs-pic-btn \{ display: inline-flex;/); assert.ok(!/bs-pic-btn \{[^}]*\b(top|right|left): /.test(css), "no place of its own"); assert.match(app, /if \(lead\?\.offsetWidth\) fly\.style\.setProperty\("--bs-leadw"/);
  // as measured in Chrome: a group of three is 112 wide; On foot and Sky view 161, 149 with less round the words, 119 with Sky on its own; Go to 80, or 38 without its word
  const row = w => (w - 32 - 112 - (w <= 345 ? 119 : w <= 399 ? 149 : 161) - (w <= 385 ? 38 : 80)) / 2; for (const [k, px] of [["bs-town-mode button", 399], ["bsGpsBtn", 385], ["bs-long", 345]]) assert.match(css, new RegExp(`\\(max-width: ${px}px\\) \\{ [.#a-zA-Z -]*${k}`), k);
  for (const w of [320, 345, 346, 360, 375, 385, 386, 390, 393, 399, 400, 402, 412, 430, 440]) assert.ok(row(w) >= 5, `${w} px: ${row(w)} px either side`); });

test("every tool has a picture, so on a phone they're all pictures and one size, whichever way up it is", () => { const tools = between('<div class="bs-slides"', '<div class="bs-admin" id="bsAdmin"'); for (const id of ["bsNamesBtn", "bsTideBtn", "bsEoBtn", "bsLidBtn", "bsSvcBtn"]) { const b = tools.slice(tools.indexOf(`id="${id}"`)); assert.match(b.slice(0, b.indexOf("</button>")), /<svg /, id); assert.match(b.slice(0, b.indexOf(">")), /aria-label=/, id); }
  assert.match(css, /@media \(pointer: coarse\) and \(max-width: 999px\) \{ \.bs-fly \.bs-slides > :is\(#bsTideBtn, #bsEoBtn, #bsLidBtn\) \{ width: 34px;/); });
