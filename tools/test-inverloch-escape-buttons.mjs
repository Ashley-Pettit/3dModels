// Escape Artist: where its buttons go (Ash, 29 December 2026: "Polish the layout for btns for the escape artist"): node --test tools/test-inverloch-escape-buttons.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"), app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const css = src.slice(src.indexOf("/* Dodge, Gloat, Look back"), src.indexOf("@media (prefers-reduced-motion: reduce) { .bs-moves")).replace(/\/\*[\s\S]*?\*\//g, ""), phone = css.slice(css.indexOf("@media (pointer: coarse) {"));

test("nothing but the four and Unstick goes by who's the escape artist, so nothing on the page moves under a thumb at a catch", () => {
  assert.ok(phone.length > 2000); const his = [...phone.matchAll(/([^{}]*bstagit[^{}]*)\{([^{}]*)\}/g)]; assert.ok(his.length);
  for (const [, who, what] of his) assert.match(what.trim(), /^((--u[xy]: [^;]+|visibility: hidden);\s*)+$/, who.trim()); });

test("Chat makes way for Look back only once no thumb's down, and isn't shown on top of it till then", () => {
  assert.match(src, /if \(up !== !cop && !held\(\)\) document\.body\.classList\.toggle\("bstagup", up = !cop\)/); assert.match(phone, /body\.bstagit\.bsdrive:not\(\.bstagup, \.bsplane\) #bsFly \.bs-chat \{ visibility: hidden; \}/); });

test("the phone's places for them are all in one file", () => { const block = app.slice(app.indexOf("--tr:")); assert.doesNotMatch(block.slice(0, block.indexOf("</style>")).replace(/\/\*[\s\S]*?\*\//g, ""), /body\.bstag[^{},]*#bsFly \.bs-(car|flip|chat)/); });

test("each has a name, a number and a key, and the number and the ring are only written as the second changes", () => {
  assert.match(src, /\["", "Dodge", "V"\], \["bs-gloat", "Gloat", "1"\], \["bs-pow", "", "3"\], \["bs-back", "Look back", "F"\]/);
  assert.match(src, /if \(b\.left === n\) continue;.*put\(b\.count,.*setProperty\("--p"/); assert.match(src, /if \(desk\) b\.dataset\.key = key/); });
