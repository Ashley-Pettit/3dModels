// The towns are models people look round together, a community tool, not a game (Ash, 29 December 2026: "try to remove references to game and player. Use terminology for a model or community tool.
// Except for the game parts like the dino, the escape artist and race"). So nothing you can read in a town calls you a player, or the town a game, outside those three.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = read("app.html");
// the words of a file without its notes: whole lines of them, the ones after some code, and /* these */
const words = s => s.split("\n").map(l => /^\s*(\/\/|\*|<!--)/.test(l) ? "" : l.replace(/\/\*.*?\*\//g, "").replace(/(^|[;,{}()\]\s])\/\/ .*$/, "$1"));
const SAYS = /["'`>][^"`<>]*\b(?:(?:other|another|new|each|every|any other|nearby) players?|players? (?:name|in town|near|can)|your player|multiplayer|play(?:ing)? as|(?:works best in|back to|click(?:ed)?(?: back)? on|outside|out of|kept in|made up for|running|car in) the game|the game(?:'s sound| works| crashes))\b[^"`<>]*/gi;
// Settings, Go to and Join a friend were each being redone the night this was written, and say these till that's in: take a line out of here once app.html hasn't got it
const REDONE = ["Players in town", "Private mode is on: other players can't see you.", "Private mode is off. Other players can see you now.", "Play as", "each visit sends its player name", "is kept for a week with your player name", "so you and the other players can't see each other."];
const said = f => words(read(f)).flatMap((l, i) => [...l.matchAll(SAYS)].map(m => `${f}:${i + 1} ${m[0].slice(0, 160)}`));

test("nothing in the town calls you a player, or it a game", () => {
  // (Escape Artist's own files aren't looked at, a real carnival's stall says what it says, what starts "Town model:" is only for the console, and the fight's the T-rex's)
  const files = ["app.html", ...readdirSync(new URL("../town3d", import.meta.url)).filter(f => f.endsWith(".mjs") && !/^escape-/.test(f)).map(f => `town3d/${f}`), "app-ios/pages/privacy/index.html", "app-ios/pages/support/index.html"];
  assert.deepEqual(files.flatMap(said).filter(s => !/EVERY PLAYER WINS A PRIZE|"Town model: |each player in the fight/.test(s) && !REDONE.some(w => s.includes(w))), [], "Say people, someone else or a visitor, and the town or the model (CLAUDE.md, \"A model, not a game\")"); });

test("somebody with no name is a visitor, in every town and in the iPhone app", () => {
  assert.match(app, /n = "Visitor " \+ id; \} return n; \};/); assert.match(app, /window\.EXPLORE_APP \? "Visitor " \+ \(String\(id\)/); assert.match(app, /\.slice\(0, 16\) \|\| "Visitor";/); });

test("the games keep their words", () => {
  for (const s of ["You're playing Escape Artist: leave it with", "is fighting ${mum ? \"Mumma T-rex\" : \"a T-rex\"}", 'exSay("Show games", "Show extras")']) assert.ok(app.includes(s), s);
  const tag = read("town3d/escape-artist.mjs"); for (const s of ["Play again", "There's a game of Escape Artist on.", "Game length"]) assert.ok(tag.includes(s), s); });

test("Google's told it's a model of a town, not a video game", () => {
  for (const f of ["build.py", "tools/moorooka/front_page.mjs", "local/moo/front/page.html"]) { const s = read(f); assert.ok(!/"VideoGame"|GameApplication|playMode|gamePlatform/.test(s), f); assert.match(s, /TravelApplication/, f); } });
