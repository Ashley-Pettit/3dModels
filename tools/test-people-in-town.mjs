// Finding people: a name that comes while a list is open, somebody on the town bus, and the notes that say why nothing happened.
// Ash, 30 December 2026: "Fix the list known issues". node --test tools/test-people-in-town.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");

test("a name that comes while Join a friend is open goes into it, and into Go to", () => {
  const code = app.match(/let invNames = \[\]; const nameIn = [^\n]*/)[0], T = { gps: { renamed: (...a) => said.push(["go to", ...a]) } }, said = [], invPick = { hidden: false }, X = Function("T", "invPick", `${code} return { nameIn, put: L => { invNames = L; } };`)(T, invPick);
  X.put([["a", n => said.push(["a", n])], ["b", n => said.push(["b", n])]]); X.nameIn("b", "Sam"); assert.deepEqual(said, [["b", "Sam"], ["go to", "b", "Sam"]]); invPick.hidden = true; X.nameIn("a", "Jo"); assert.equal(said.length, 3, "shut: only Go to's asked");
  assert.match(app, /const fresh = q\.name !== name; q\.name = name; if \(fresh\) nameIn\(id, name\);/, "only when it's changed: names come again every 20 s");
  // (the row, its two buttons and what a press of Go to them says all go by the new one)
  assert.match(app, /invNames\.push\(\[q\.id, n => \{ q\.name = n; t\.querySelector\("b"\)\.textContent = n; row\.setAttribute\("aria-label", n\); go\.setAttribute\("aria-label", `Go to \$\{n\}`\); here\.setAttribute\("aria-label", `Bring \$\{n\} here`\); \}\]\);/); assert.match(app, /invNames = \[\[id, n => \{ to\.name = n;/); });

test("Go to's list takes the new name in place, and nobody else's row changes", () => { const code = app.match(/G\.renamed = [^\n]*/)[0], rows = { 1: { firstChild: { nodeValue: "A visitor" } }, 2: { firstChild: { nodeValue: "Jo" } } }, items = [{ head: "People in town" }, { text: "A visitor", who: "a" }, { text: "Jo", who: "b" }], G = {}, boxEl = { hidden: false };
  Function("G", "boxEl", "items", "ul", code)(G, boxEl, items, { querySelector: q => rows[q.match(/"(\d)"/)[1]] }); G.renamed("a", "Sam"); assert.equal(rows[1].firstChild.nodeValue, "Sam"); assert.equal(items[1].text, "Sam"); assert.equal(rows[2].firstChild.nodeValue, "Jo"); boxEl.hidden = true; G.renamed("b", "Al"); assert.equal(items[2].text, "Jo"); assert.match(app, /\(\) => T\.peers\?\.goTo\?\.\(q\.id\), q\.id\)\)\);/); });

test("on the town bus you're where the bus is, for everyone else, so they can find you and sit with you", () => { const code = app.match(/C\.busAt = [^\n]*/)[0], at = (veh, ride) => Function("C", "veh", "ride", "ground", `${code} return C.busAt();`)({}, veh, ride, () => 7);
  assert.deepEqual(at("ride", { local: { x: 1, y: 2, z: 3, h: 4 } }), [1, 2, 3, 4, "bus~t", 0, 0]); assert.equal(at("ride", { local: null, id: "x" }), null, "somebody's passenger: they're what shows"); assert.equal(at(null, null), null); assert.match(app, /if \(T\.car\?\.riding\?\.\(\)\) return T\.car\.busAt\?\.\(\) \|\| \[0, 0, 0, 0, "none", 0, 0\];/);
  assert.ok(/const RIDE_REACH = \{[^}]*\bbus: 18/.test(app), "a bus is something you can get in with them"); assert.ok(/const SEAT = \{[^}]*bus: "on the bus"/.test(app)); });

test("Explore keeps ordinary notes back, so the ones that say why nothing happened are forced", () => { const keep = Function(`return ${app.match(/const TOAST_KEEP = (\/.*\/);/)[1]}`)(), enter = app.slice(app.indexOf("    C.enter = () => {"), app.indexOf("      else if (c.ride) {", app.indexOf("    C.enter = () => {")));
  const said = [...enter.matchAll(/toast\((?:touch \? )?"((?:Wait|Land)[^"]*)"[^\n]*?, \d+(, true)?\)/g)]; assert.ok(said.length >= 4, `${said.length} of them`); for (const [, words, forced] of said) assert.ok(forced || keep.test(words), words); });

test("Inverloch's townspeople are moved every frame while there's one beside you, and only then", () => { const code = app.match(/let besideAt = 0, beside = null;[\s\S]*?if \(beside\) beside\.acc = 1; \};/)[0], w = { n: 3, acc: 0, home: [0, 5, 0, 100, 5, 0, 200, 5, 0] }, P = { folk: [] };
  const smooth = Function("P", "m", `${code} return smooth;`)(P, { insides: () => ({ scene: { children: [{ name: "sea" }, { name: "life", userData: { life: { walkers: w } } }] } }) }), go = (now, x, y = 6.7, z = 0) => { w.acc = 0; smooth(now, { x, y, z }); return w.acc; };
  assert.equal(go(1000, 50), 0, "50 m from anybody"); assert.equal(go(1300, 10), 1); assert.equal(go(1400, 50), 1, "looked for four times a second"); assert.equal(go(1600, 50), 0); assert.equal(go(2000, 0, 60), 0, "over them in a helicopter"); P.folk[1] = { x: 52, y: 5, z: 3 }; assert.equal(go(2300, 50), 1, "one who's walked over here"); P.folk[0] = 0; assert.equal(go(2600, 0), 0, "one who's been left out"); });
