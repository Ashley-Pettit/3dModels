// Patch notes (Settings, About): every change to the game from the last 7 days is there, and how it's laid out (Ash, 29 December 2026: "i feel the patch notes is often missing things?"): node --test tools/test-inverloch-patch-notes.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const root = new URL("..", import.meta.url), here = decodeURIComponent(root.pathname), read = p => readFileSync(new URL(p, root), "utf8"), app = read("app.html"), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));
const start = "    const patchNotes = () => {", code = cut(app, start, "    const meClose = () => {"); assert.ok(app.includes(start));
const git = (dir, ...a) => execFileSync("git", a, { cwd: dir, encoding: "utf8", maxBuffer: 1e8, stdio: ["ignore", "pipe", "pipe"] }).trim();
// what build.py puts in the page, for the repository in dir
const notes = (dir, at = "HEAD") => JSON.parse(execFileSync("python3", ["-c", "import json, sys\nsys.path.insert(0, sys.argv[1])\nfrom tools.pages.patch_notes import patch_notes\nprint(json.dumps(patch_notes(sys.argv[2], sys.argv[3])))", here, git(dir, "rev-parse", at), dir], { encoding: "utf8", maxBuffer: 1e8 }));

test("every change to the game that went into main in the last 7 days is in them", () => {
  const got = new Set(notes(here).map(q => q.sha)), end = Date.parse(git(here, "show", "-s", "--format=%cI", "HEAD"));
  // worked out again the long way, from what each merge changed. Left out: what only touches these, and the few that say they're behind the scenes
  const other = /^(tools|\.github|\.agents|\.claude|desktop|logan-lidar|app-ios|ar-ios|beta)\/|\.md$|^LICENSE$|^\.git/, quiet = /^(Hold[^:]*: )?(Behind the scenes\b|New to check:|(Notes?|Tools?|Tests?|README|WIP)( only)?:)/i;
  const early = new Set(cut(read("tools/pages/patch_notes.py"), "BEHIND_BEFORE = {", "}").match(/\d+/g)), missing = []; let game = 0;
  for (const q of git(here, "log", "--first-parent", "--diff-merges=first-parent", "--no-renames", "--name-only", "--format=%x01%H%x00%cI%x00%s%x00%b%x00", "-1500").split("\x01").slice(1)) {
    const [sha, date, subject, body, files] = q.split("\0"); if (end - Date.parse(date) > 7 * 864e5) continue;
    if (/\[skip ci\]|^(Merge (remote-tracking )?(branch )?|Bring (in )?)'?(origin\/)?main\b/i.test(subject)) continue; const name = /^Merge pull request/.test(subject) ? body.trim().split("\n")[0] : subject; if (!files.trim().split("\n").some(f => f && !other.test(f)) || quiet.test(name) || early.has(/#(\d+) from/.exec(subject)?.[1])) continue;
    game++; if (!got.has(sha.slice(0, 7))) missing.push(name); }
  assert.deepEqual(missing, []); assert.equal(got.size, game, "and nothing else is");
});

test("they're small enough to be in every page, give nothing away, and quote nobody", () => { const L = notes(here), s = JSON.stringify(L); assert.ok(s.length < 250000, `${s.length}`); assert.equal(new Set(L.map(q => q.sha)).size, L.length);
  for (const q of L) { assert.match(q.sha, /^[0-9a-f]{7}$/); assert.ok(q.subject && !/^Merge (pull request|branch|remote)|\[skip ci\]|hold for ash/i.test(q.subject), q.subject); assert.ok(!/\bAsh(?: said)?[:,] ?["“\d]|Merge pull request/.test(q.subject + q.body), q.subject + q.body); assert.ok(Number.isFinite(Date.parse(q.date))); assert.ok(!/Co-Authored-By|Claude-Session/i.test(q.body), q.body);
    for (const line of [q.subject, ...q.body.split("\n")]) assert.ok(!/gold(en)? car\b.*\b(hid|behind|beside|shed|pub)/i.test(line), line); } });

// a little repository of its own, with what used to go missing
test("a busy day, one written long before it went in, several in one, and what's left out", t => {
  const dir = mkdtempSync(join(tmpdir(), "patch-notes-")); t.after(() => rmSync(dir, { recursive: true, force: true })); let pr = 0;
  const at = (day, min = 0) => new Date(Date.UTC(2026, 11, day, 0, min)).toISOString(), run = (date, ...a) => execFileSync("git", ["-c", "user.name=T", "-c", "user.email=t@localhost", "-c", "commit.gpgsign=false", ...a], { cwd: dir, env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, stdio: "pipe" });
  const save = (date, file, text) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text + Math.random()); run(date, "add", "."); run(date, "commit", "-m", text); };
  const branch = (from, ...what) => { const b = `b${++pr}`; run(at(1), "checkout", "-q", "-b", b, from); for (const [date, file, text] of what) save(date, file, text); run(at(1), "checkout", "-q", "main"); return [pr, b]; }, merge = ([n, b], date, name) => run(date, "merge", "--no-ff", "-m", `Merge pull request #${n} from Ash/${b}`, "-m", name, b);
  run(at(1), "init", "-q", "-b", "main"); save(at(1), "app.html", "The start"); const first = git(dir, "rev-parse", "HEAD");
  merge(branch("main", [at(2), "town3d/old.mjs", "Too long ago"]), at(2, 5), "Too long ago");
  const held = branch("main", [at(3), "town3d/board.mjs", "The board's button goes at 4 m"]);
  merge(branch("main", ...Array.from({ length: 120 }, (_, i) => [at(20, i), "town3d/pub.mjs", `Step ${i}`])), at(20, 200), "Inverloch: the pub");
  merge(branch("main", [at(20, 201), "tools/test-x.mjs", "A test"], [at(20, 202), "town3d/README.md", "The notes"]), at(20, 203), "The tests are quicker");
  merge(branch("main", [at(20, 204), "app.html", "Addresses"]), at(20, 205), "Behind the scenes: new addresses");
  merge(branch("main", [at(20, 206), "town3d/car.mjs", "Inverloch: the golden car is hidden behind the pub's shed\n\nBehind the shed."]), at(20, 207), "Inverloch: the golden car is hidden behind the pub's shed");
  merge(branch("main", [at(20, 208), "town3d/a.mjs", "The jetty has lights\n\nAsh: \"lights please\""], [at(20, 209), "town3d/b.mjs", "The boats rock"], [at(20, 210), "tools/test-b.mjs", "Its test"]), at(20, 211), "Hold for Ash: the jetty (hold for Ash) (Ash: \"Fix the jetty\")");
  const [, b] = branch("main", [at(20, 212), "town3d/c.mjs", "Swans on the lagoon"]); run(at(20, 213), "merge", "--no-ff", "-m", `Merge branch '${b}'`, b); merge(branch("main", [at(20, 214), "town3d/d.mjs", "Test drive any car"]), at(20, 215), "Test drive any car (Ash, 20 December 2026)");
  merge(held, at(21), "The board's button goes at 4 m"); save(at(21, 1), "local/one.json", "Straight in, with one line (#99)");
  const L = notes(dir); assert.deepEqual(L.map(q => q.subject), ["Straight in, with one line", "The board's button goes at 4 m", "Test drive any car", "Swans on the lagoon", "The jetty", "Inverloch: a change to the golden car", "Inverloch: the pub"]);
  assert.equal(Date.parse(L[1].date), Date.parse(at(21)), "when it went in, not when it was written"); assert.equal(L[4].body, "• The jetty has lights\n• The boats rock"); assert.equal(L[5].body, ""); assert.ok(!JSON.stringify(L).includes("shed"));
  assert.deepEqual(notes(dir, first).map(q => q.subject), ["The start"], "the very first"); assert.deepEqual(JSON.parse(execFileSync("python3", ["-c", "import json, sys\nsys.path.insert(0, sys.argv[1])\nfrom tools.pages.patch_notes import patch_notes\nprint(json.dumps([patch_notes('', '.'), patch_notes('0' * 40, sys.argv[2])]))", here, dir], { encoding: "utf8" })), [[], []], "no history: none, and the build goes on");
});

// just enough of a page to draw it in
class El { constructor(tag) { Object.assign(this, { tag, kids: [], className: "", up: null, at: {} }); } get textContent() { return this.kids.map(k => typeof k === "string" ? k : k.textContent).join(""); } set textContent(t) { this.kids = [String(t)]; } setAttribute(k, v) { this.at[k] = v; }
  append(...L) { for (const k of L) if (k instanceof El) k.up = this; this.kids.push(...L); } remove() { this.up.kids.splice(this.up.kids.indexOf(this), 1); } get open() { return !!this.on; } set open(v) { if (this.on !== v) { this.on = v; this.ontoggle?.(); } }
  all(f) { return this.kids.filter(k => k instanceof El).flatMap(k => [...(f(k) ? [k] : []), ...k.all(f)]); } querySelector(t) { return this.all(k => k.tag === t)[0] || null; } focus() { El.on = this; } }
const el = (tag, cls, text) => { const e = new El(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const open = (json, ash = false) => { const s = new Function("$", "el", "F", "isAsh", code + "\nreturn patchNotes();")(id => id === "explore-patch-notes" ? { textContent: json } : null, el, {}, () => ash); s.open = true; return s; };
const note = (i, date) => ({ sha: String(i).padStart(7, "0"), subject: `Change ${i}`, body: i % 2 ? `What it does ${i}` : "", date: date.toISOString() });
const rows = s => s.all(k => k.tag === "li"), folds = s => s.all(k => k.className === "bs-me-patch-day"), heads = s => folds(s).map(k => k.kids[0].textContent), button = s => s.all(k => k.tag === "button")[0], links = s => s.all(k => k.tag === "a");

test("a fold for each day, the newest open, 20 at a time", () => { const now = new Date(), at = (days, h) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, h), L = Array.from({ length: 47 }, (_, i) => note(i, i < 45 ? new Date(at(0, 0).getTime() + (45 - i) * 1000) : i < 46 ? at(1, 12) : at(5, 12)));
  const s = open(JSON.stringify(L)), [a, b, c] = folds(s); assert.equal(folds(s).length, 3); assert.deepEqual(heads(s).slice(0, 2), ["Today45 changes", "Yesterday1 change"]); assert.match(heads(s)[2], /^\w+day,? \d+ \w+1 change$/); assert.deepEqual([a.open, b.open, c.open], [true, false, false]);
  assert.equal(rows(s).length, 20, "nothing's made for a day till it's opened"); assert.equal(button(a).textContent, "Show 20 more"); button(a).onclick(); assert.equal(rows(a).length, 40); assert.equal(El.on.textContent, "Change 20", "on to the first of the new ones, for a keyboard"); assert.equal(button(a).textContent, "Show 5 more");
  button(a).onclick(); assert.equal(rows(a).length, 45); assert.equal(button(a), undefined); b.open = true; c.open = true; b.open = false; b.open = true; assert.equal(rows(s).length, 47); assert.equal(button(b), undefined); assert.equal(new Set(rows(s).map(r => r.querySelector("summary").textContent)).size, 47); });

test("what each says: the change, what's in it, when it went in, and its version, a link only for Ash", () => { const json = JSON.stringify([note(1, new Date(2026, 11, 28, 14, 5)), note(2, new Date(2026, 11, 28, 15, 0))]), s = open(json), [a, b] = rows(s); assert.equal(a.querySelector("summary").textContent, "Change 2", "newest first, whatever order they came in"); assert.equal(a.querySelector("p"), null); assert.equal(b.querySelector("p").textContent, "What it does 1");
  assert.match(b.querySelector("time").textContent, /28 Dec 2026.*2:05/); assert.equal(b.querySelector("span").textContent, "Version 0000001"); assert.equal(links(s).length, 0, "GitHub won't open for players once it's private");
  const mine = open(json, true); assert.match(rows(mine)[1].querySelector("a").href, /\/commit\/0{6}1$/); assert.equal(links(mine).at(-1).textContent, "Older changes are on GitHub"); });

test("none to show, or nonsense: it says so", () => { for (const bad of ["[]", "", "{", "{}"]) assert.equal(open(bad).textContent, "Patch notesPatch notes are unavailable for this build."); });
