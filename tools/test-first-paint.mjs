// The first thing you see when a town opens is its picture (Ash, 29 December 2026: "when i click the hyperlink, i get a quick flash of a messy screen. Fix that. The first thing I see should be the image").
// The pages themselves are checked once they're built: check_first_paint in tools/check-explore-pages.py
import test from "node:test"; import { createHash } from "node:crypto"; import assert from "node:assert/strict"; import { existsSync, readFileSync, statSync } from "node:fs";
const root = new URL("../", import.meta.url), app = readFileSync(new URL("app.html", root), "utf8"), paint = readFileSync(new URL("tools/pages/first_paint.py", root), "utf8"), build = readFileSync(new URL("build.py", root), "utf8");
const css = app.slice(0, app.indexOf("</style>")), script = app.slice(app.lastIndexOf("<script>"));

test("the old news page is gone, and nothing asks for a piece of it", () => {
  for (const id of ["home", "dock", "lbListen", "tabs", "view", "wx", "wxWeek", "savedBtn", "dockListen", "brandmark", "stamp", "title"]) {
    assert.ok(!app.includes(`id="${id}"`), id); assert.ok(!script.includes(`$("${id}")`), `the script still asks for ${id}`); }
  assert.ok(!app.includes("Local news apps</b>")); assert.match(script, /function render\(\) \{ showVersion\(\); \}/); });

test("a small copy of each picture is there to go in the page, the same shape as the sharp one it stands in for", () => {
  for (const town of ["moorooka", "inverloch"]) for (const shape of ["wide", "tall"]) { const f = new URL(`town3d/loading/${town}-${shape}-soft.webp`, root); assert.ok(existsSync(f), `${f}`); assert.ok(statSync(f).size < 14000, `${town} ${shape}: too big to sit in the page`); }
  assert.match(css, /\.ex-load\.inverloch \{ --soft: var\(--soft-inverloch, none\)/); assert.match(css, /\.ex-load\.moorooka \{ --soft: var\(--soft-moorooka, none\)/); assert.match(css, /var\(--pic\) center \/ cover no-repeat, var\(--soft, none\) center \/ cover no-repeat, #12324d/); });

test("the plain pages pick the town as the app does, and the list of towns takes the cover off", () => {
  for (const [hash, town] of [["explore-inverloch", "inv"], ["explore-moorooka", "moo"], ["explore-logan", "logan"]]) { assert.ok(paint.includes(`"${hash}":"${town}"`)); assert.ok(script.includes(`rawHash === "${hash}" ? "${town}"`)); }
  assert.match(paint, /sessionStorage\.getItem\("an-ex-town"\)/); const picker = script.slice(script.indexOf("  function townPicker() {"), script.indexOf("  async function loadStatic("));
  assert.match(picker, /document\.body\.append\(d\); document\.getElementById\("exBoot"\)\?\.remove\(\);/); });

test("a shared link's card is still there for whatever makes its preview, and comes back if the town never opens", () => {
  assert.match(paint, /bot\|crawl\|spider\|preview\|externalhit/); assert.match(paint, /removeAttribute\("data-first"\)\},8000\)/); assert.equal((build.match(/first_paint\.hop_page\(/g) || []).length, 3); });

// Ash, 31 December 2026: "Redo the Inverloch loading screen with the name Inverloch 3D"
test("Inverloch's loading screen says Inverloch 3D: the page's first paint, the app's own, and the caption in its picture", () => {
  const card = readFileSync(new URL("tools/inverloch/torn_card.py", root), "utf8"), called = JSON.parse(paint.match(/^CALLED = (\{.*?\})/m)[1]), mine = script.match(/const EX_CALLED = (\{.*?\});/)[1];
  assert.deepEqual(called, { inv: "Inverloch 3D", moo: "Moorooka Prime" }); assert.deepEqual(new Function(`return ${mine}`)(), { Inverloch: called.inv, Moorooka: called.moo }); assert.equal(card.match(/^CALLED = "(.*?)"/m)[1], called.inv);
  assert.ok(paint.includes('content:"{CALLED[slug]}"')); assert.ok(script.includes("name = prime ? EX_CALLED[where] : "));
  // the picture's number is made from the file itself, so nobody's left with the one that said Inverloch Prime
  for (const shape of ["wide", "tall"]) assert.ok(css.includes(`inverloch-${shape}.webp?v=${createHash("sha256").update(readFileSync(new URL(`town3d/loading/inverloch-${shape}.webp`, root))).digest("hex").slice(0, 8)}`), shape); });
