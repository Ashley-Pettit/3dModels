// What's new, in Settings (it was New to check, and only for Ash and his testers, till 30 December 2026: "Make whats new public"): every new thing is a file of its own in new-to-check/,
// the build says when each went live, and the newest is first (CLAUDE.md, "What's new: add what you change"). Ash, 29 December 2026: "check why these things haven't been going into" it. They had been: threads clashed at the top of one long list,
// so they put theirs a few lines down, nothing sorted it, and only the first five showed.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url)), read = f => readFileSync(join(root, f), "utf8"), app = read("app.html");
const LISTS = { inv: "INV_NEW", logan: "LOGAN_NEW", moo: "MOO_NEW" }, cut = (s, a, b) => { const i = s.indexOf(a); assert.ok(i > 0, a); return s.slice(i, s.indexOf(b, i)); };
const lists = s => Object.fromEntries(Object.entries(LISTS).map(([t, k]) => [t, runInNewContext(`[${cut(s, `const ${k} = [`, "\n  ];").split("\n").slice(1).join("\n")}]`)]));
const mine = lists(app), was = JSON.parse(read("tools/pages/new_to_check_before.json")), files = readdirSync(join(root, "new-to-check")).filter(f => f.endsWith(".json")).map(f => { const { for: only, ...o } = JSON.parse(read(`new-to-check/${f}`)); return [f, o, only]; });
const py = (code, cwd = root) => JSON.parse(execFileSync("python3", ["-c", code], { cwd, encoding: "utf8", maxBuffer: 64e6, env: { ...process.env, PYTHONPATH: root, PYTHONDONTWRITEBYTECODE: "1" } }));

test("a new thing goes in new-to-check/, not in app.html's lists", () => {
  const fresh = Object.entries(mine).flatMap(([t, L]) => { const had = new Set(Object.values(was[t]).flat()); return L.map(q => q[0]).filter(n => !had.has(n)).map(n => `${t}: ${n}`); }); if (!fresh.length) return;
  // (one that got into main anyway is for whoever sees it to move, not for every other pull request to stop on)
  let main = []; try { main = Object.entries(lists(execFileSync("git", ["show", "origin/main:app.html"], { cwd: root, encoding: "utf8", maxBuffer: 256e6, stdio: ["ignore", "pipe", "ignore"] }))).flatMap(([t, L]) => L.map(q => `${t}: ${q[0]}`)); } catch {}
  assert.deepEqual(fresh.filter(n => !main.includes(n)), [], `Take these out of app.html's What's new lists, and put each in a file of its own, new-to-check/<what it is>.json: {"inv": ["Its name", "What it is and how to see it", x, z, yaw, pitch]}, with "logan" and "moo" too if they have it. If a test of yours looks for it in app.html, have it read that file. (CLAUDE.md, "What's new: add what you change")`); });

test("every file says what it is, where to stand and which way to face, in a town there is", () => {
  const near = { inv: [0, 0, 9000], logan: [5800, -13200, 9000], moo: [0, 0, 5000] }, names = {};
  for (const [f, o] of files) { assert.match(f, /^[a-z0-9][a-z0-9-]*\.json$/, f); assert.ok(Object.keys(o).length, f);
    for (const [t, q] of Object.entries(o)) { assert.ok(LISTS[t], `${f}: ${t} isn't inv, logan or moo`); assert.equal(q.length, 6, `${f}: ${t} should be [name, what, x, z, yaw, pitch]`); const [name, what, ...at] = q;
      assert.ok(name.trim() && what.trim() && at.every(Number.isFinite), f); assert.ok(Math.hypot(at[0] - near[t][0], at[1] - near[t][1]) < near[t][2] && Math.abs(at[3]) < 1.58, `${f}: ${t} is nowhere near the town, or looks past straight up or down`);
      assert.ok(!mine[t].some(p => p[0] === name), `${f}: "${name}" is in app.html's ${LISTS[t]} as well. Take the old one out`); (names[t] ||= []).push(name); } }
  for (const [t, L] of Object.entries(names)) assert.equal(new Set(L).size, L.length, `two files have the same name in ${t}`); });

test("what everybody reads isn't written to Ash or his testers, and doesn't give away what's hidden", () => {
  for (const [f, o, only] of files) { assert.ok(only === undefined || only === "admin", `${f}: "for" can only be "admin"`); if (only) continue;
    for (const q of Object.values(o)) assert.doesNotMatch(q[0] + ". " + q[1], /\b(?:Ash|Rod|Hotrod|Ben)\b|\badmins?\b|just you\b|new to check|golden car\b|stick drops|[\w.]+@\w/i, `${f}: everybody sees this. Write it for a visitor, or put "for": "admin" first in the file if it's only for Ash and his testers (CLAUDE.md, "What's new: add what you change")`); }
  assert.ok(files.some(q => q[2]) && files.some(q => !q[2])); });

test("it went live when its file came into main: a merge, not when it was written; and one that's put back is new again", () => {
  const dir = mkdtempSync(join(tmpdir(), "new-to-check-")); try {
    const git = (at, ...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@localhost", "-c", "commit.gpgsign=false", ...a], { cwd: dir, stdio: "ignore", env: { ...process.env, GIT_AUTHOR_DATE: `@${at * 60} +0000`, GIT_COMMITTER_DATE: `@${at * 60} +0000` } });
    const put = (f, s) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), s); }, one = n => JSON.stringify({ inv: [n, "what", 1, 2, 0, 0], moo: [n, "what", 1, 2, 0, 0] });
    const list = k => `  const ${k} = [\n    ["Old", "what", 1, 2, 0, 0],\n    ["Dated \\"one\\"", "what", 1, 2, 0, 0],\n  ];\n`; put("app.html", Object.values(LISTS).map(list).join("")); put("tools/pages/new_to_check_before.json", JSON.stringify(Object.fromEntries(Object.keys(LISTS).map(t => [t, { "1970-01-01T01:00Z": ['Dated "one"'], "": ["Old"] }]))));
    git(1, "init", "-q", "-b", "main"); git(1, "add", "."); git(1, "commit", "-qm", "one"); git(1, "checkout", "-qb", "side"); put("new-to-check/first.json", one("Written first, live last")); git(100, "add", "."); git(100, "commit", "-qm", "side");
    git(1, "checkout", "-q", "main"); put("new-to-check/again.json", one("Put back")); put("new-to-check/second.json", one("Live second")); git(200, "add", "."); git(200, "commit", "-qm", "two"); git(210, "rm", "-q", "new-to-check/again.json"); git(210, "commit", "-qm", "out");
    put("new-to-check/again.json", one("Put back")); git(250, "add", "."); git(250, "commit", "-qm", "back"); git(300, "merge", "-q", "--no-ff", "-m", "merge", "side"); put("new-to-check/second.json", one("Live second, reworded")); git(400, "commit", "-qam", "reworded"); put("new-to-check/mine.json", one("Not in main yet")); put("new-to-check/ash.json", `{"for": "admin", "moo": ["Only for Ash", "what", 1, 2, 0, 0]}`);
    const got = py(`import json; from tools.pages import new_to_check as N; print(json.dumps(N.made(${JSON.stringify(dir)}, open(${JSON.stringify(join(dir, "app.html"))}).read(), 500 * 60)))`);
    assert.deepEqual(Object.fromEntries(got.moo.more.map(q => [q[0], q[6]])), { "Written first, live last": 300, "Live second, reworded": 200, "Put back": 250, "Not in main yet": 500, "Only for Ash": 500 }); assert.deepEqual(got.moo.more.filter(q => q[7]).map(q => q[0]), ["Only for Ash"]); assert.deepEqual(got.inv.at, [0, 60]); assert.deepEqual(got.logan, { more: [], at: [0, 60] });
  } finally { rmSync(dir, { recursive: true, force: true }); } });

test("the built list has all of them, newest first, with the last few on show and the rest under their day", () => {
  const built = py('import json; from tools.pages import new_to_check as N; app = open("app.html", encoding="utf-8").read(); s = N.put(".", "x " + N.SLOT, app); print(json.dumps(s))'), box = { ...Object.fromEntries(Object.entries(LISTS).map(([t, k]) => [k, mine[t]])) };
  const code = cut(app, "  const TOWN_NEW = {", "  // ---- New (Ash only)").replace("const NEW_AT = {};", built.slice(2)) + "TOWN_NEW.moo = MOO_NEW; this.news = townNews; this.at = NEW_AT;"; assert.ok(!built.includes("</")); runInNewContext(code, box);
  for (const t of Object.keys(LISTS)) { assert.equal(box.at[t].at.length, mine[t].length, `${t}: the build and the page don't count the same`); const L = box.news(t); assert.equal(L.length, mine[t].length + files.filter(([, o]) => o[t]).length); for (let i = 1; i < L.length; i++) assert.ok(L[i][1] <= L[i - 1][1], `${t} ${i}`);
    assert.ok(L.filter(q => q[1]).length > 100, t); assert.ok(L.every(q => q[1] <= Date.now() / 6e4 + 1), t);
    // a visitor gets the files that aren't admin's, and none of the old lists
    const seen = box.news(t, false).map(([q]) => q[0]); assert.deepEqual([...seen].sort(), files.filter(([, o, only]) => o[t] && !only).map(([, o]) => o[t][0]).sort(), t); assert.ok(seen.length >= 8, t); }
  // as Settings draws it
  const el = (tag, cls, text) => ({ tag, cls, text, kids: [], append(...k) { this.kids.push(...k); }, get childElementCount() { return this.kids.length; }, at: {}, setAttribute(k, v) { this.at[k] = v; }, getAttribute(k) { return this.at[k]; } }), now = Date.now(), A = { news: [...Array(30)].map((_, i) => ({ name: `n${i}`, what: i ? "w" : "w".repeat(200), at: i < 28 ? now - i * 864e5 / 3 : 0, run() {} })) };
  const sec = runInNewContext(`(() => { ${cut(app, "        const clock = new Intl.DateTimeFormat", "        sec.append(el(\"p\"")}\n${cut(app, "        for (const q of A.news.slice(0, 8))", "        return sec; };")} return sec; })()`, { A, el, sec: el("div"), meClose() {}, Intl, Date, Map, Math });
  const [rows, days] = [sec.kids.filter(k => k.cls === "bs-me-newi").map(k => k.kids[0]), sec.kids.filter(k => k.tag === "details")]; assert.equal(rows.length, 8); assert.ok(rows.every(b => b.tag === "button" && b.onclick)); assert.ok(rows[0].kids[0].tag === "time" && /\d:\d\d/.test(rows[0].kids[0].text) && rows[0].kids[1] === "n0");
  // a long one has a chevron for the rest of what it is, and a short one doesn't need it
  const all = sec.kids.find(k => k.cls === "bs-me-newi").kids[1]; assert.deepEqual(sec.kids.filter(k => k.cls === "bs-me-newi").map(k => k.kids.length), [2, 1, 1, 1, 1, 1, 1, 1]); assert.equal(all.at["aria-label"], "Read all of n0"); for (const want of ["true", "false"]) { all.onclick(); assert.equal(all.at["aria-expanded"], want); }
  assert.ok(days.length >= 5 && days.every(d => d.kids.length === 1), "a day's filled in as it's opened"); assert.equal(days.at(-1).kids[0].text, "Before that"); assert.equal(new Set(days.map(d => d.kids[0].text)).size, days.length);
  for (const d of days) { d.open = true; d.ontoggle(); d.ontoggle(); } assert.equal(days.reduce((n, d) => n + d.kids.length - 1, 0), 22); });

test("everybody has it in Settings, and only Ash and his testers get the older ones and the admin ones", () => {
  assert.match(app, /T\.news = \(\) => townNews\(cfg\.place, isExploreTester\(\)\)\.map\(/); assert.match(app, /T\.news \? flat\("new", "What's new", \(\) => \[newsSec\(\)\]\) : null/); assert.doesNotMatch(app, /Copy where I am/, "Ash, 31 December 2026: \"Remove copy where I am from settings\""); assert.match(app, /testing = isExploreTester\(\), newsSec = /);
  // (one that takes you somewhere doesn't in the middle of a race or Escape Artist, and gets you out of what you're in)
  assert.match(cut(app, "        const toNew = q => {", "        const goldOnes"), /if \(T\.startAt\(\[c\.x, c\.z, q\[4\], q\[5\]\]\) === false\) toast\(/); assert.equal(app.split('"Finish the race first.", 2600, true)').length, 3, "it says why (in a town, a toast that isn't forced doesn't show)"); });
