// Always up, for everyone: Ash's switches for Market day, the carnival and the Christmas tree in Settings, Admin, and what the town says and offers while they're on (app.html; how it's kept is in
// test-inverloch-market-day-shared.mjs, and the stand's going in test-inverloch-buttons.mjs): node --test tools/test-inverloch-always-up.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as W from "../town3d/inverloch-whats-on.mjs";
import * as M from "../town3d/inverloch-prime-menu.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); assert.ok(a > 0 && b > a, from); return app.slice(a, b); };
const el = (tag, cls, text) => ({ tag, cls, text, kids: [], at: {}, style: {}, setAttribute(k, v) { this.at[k] = v; }, append(...q) { this.kids.push(...q); } }), settle = () => new Promise(r => setTimeout(r, 2));
const day = (kept = false, mine = true) => ({ kept, on: kept, asked: 0, refresh() { this.asked++; return Promise.resolve(); }, keep(on) { if (!mine) return false; this.kept = this.on = on; return true; }, pressed: () => false });

test("Ash has a switch for each, and it says what happened", async () => { const src = cut("    const seasonSection = () => {", "    const soundSection = () => {"), said = [], T = { marketDay: day(), carnivalDay: day(true), xmasDay: day() }, sec = new Function("T", "el", "toast", "meDraw", src + "return seasonSection();")(T, el, t => said.push(t), () => said.push("drawn again")); await settle();
  const sw = sec.kids.filter(k => k.tag === "button"), name = b => b.kids[0].text; assert.deepEqual(sw.map(name), ["Market day", "Carnival", "Christmas tree"]); assert.deepEqual(sw.map(b => b.at["aria-checked"]), ["false", "true", "false"]); assert.ok(sw.every(b => b.at.role === "switch" && b.type === "button")); assert.deepEqual([T.marketDay.asked, T.carnivalDay.asked, T.xmasDay.asked], [1, 1, 1], "each asked for, as he could be anywhere in town");
  for (const b of sw) b.onclick(); assert.deepEqual([T.marketDay.kept, T.carnivalDay.kept, T.xmasDay.kept], [true, false, true]); assert.deepEqual(sw.map(b => b.at["aria-checked"]), ["true", "false", "true"]);
  assert.deepEqual(said, ["The stalls are up for everyone, all the time, and the big button's gone.", "The carnival's packed away for everyone, and the big button's back.", "The tree's up for everyone."]);
  const no = { marketDay: day(false, false) }, S2 = new Function("T", "el", "toast", "meDraw", src + "return seasonSection();")(no, el, t => said.push(t), () => said.push("drawn again")); S2.kids.find(k => k.tag === "button").onclick(); assert.equal(said.at(-1), "drawn again", "Admin's been locked since: the box for the password's back"); assert.equal(new Function("T", "el", "toast", src + "return seasonSection();")({}, el, () => {}), null);
  assert.match(app, /fold\("ash-up", "Always up, for everyone", place === "inv" \? seasonSection\(\) : null\)/); });

test("everybody's own switches for them in Settings go while they're always up", async () => { const market = kept => { const T = { marketDay: day(kept), glade: null }; const sec = new Function("T", "el", "toast", "F", cut("    const gladeMarketSection = () => {", "    // the Family Carnival, as its button has it") + "return gladeMarketSection();")(T, el, () => {}, {}); return sec; };
  assert.notEqual(market(false).style.display, "none"); assert.equal(market(true).style.display, "none");
  const src = cut("    const carnivalSection = () => {", "    // what's always up, for everybody (invKept)"), make = kept => new Function("T", "el", "toast", "F", src + "return carnivalSection();")({ carnival: { enabled: kept }, carnivalDay: day(kept) }, el, () => {}, {}); assert.equal(make(true), null); assert.equal(make(false).kids.filter(k => k.tag === "button").length, 1); });

test("nothing in town says to press a button that isn't there", () => { const e = W.EVENTS.find(q => q.n === "Inverloch Family Carnival"), p = M.PLACES.find(q => q.id === "carnival"), up = { carnivalDay: { kept: true } }, not = { carnivalDay: { kept: false } };
  assert.match(e.here(not), /press the yellow button/); assert.equal(e.here(up), ""); assert.match(e.here({}), /press the yellow button/); for (const T of [{ carnival: { enabled: true }, carnivalDay: { kept: false } }]) { assert.equal(e.here(T), "", "up, however it got there"); assert.match(p.up(T), /^It's up now/);  } assert.doesNotMatch(e.say, /button/); assert.match(p.t[0], /[Pp]ress the yellow button/); assert.ok(!p.up(not)); assert.match(p.up(up), /^It's up now/); assert.doesNotMatch(p.up(up), /button/);
  const menu = readFileSync(new URL("../town3d/inverloch-prime-menu.mjs", import.meta.url), "utf8"), on = readFileSync(new URL("../town3d/inverloch-whats-on.mjs", import.meta.url), "utf8"); assert.ok(menu.includes("(a.up?.(T) ? [a.up(T), ...a.t.slice(1)] : a.t)")); assert.ok(on.includes('e.say + (e.here?.(T) || "")')); });

test("the page puts the tree in with the rest", () => { for (const w of ["T.xmas = invXmas(T, m, cfg); T.xmasDay = invXmasDay(T); T.xmasDay.early();", "T.xmasDay?.frame(); T.xmas?.frame();", "T.xmasDay?.dispose(); T.xmasDay = null; T.xmas?.dispose(); T.xmas = null;", 'layer: "inverloch-xmas", at: [-188.3, -370.6]']) assert.equal(app.split(w).length, 2, w); });
