// Patch notes (Settings, About): how far back it goes, and how it's laid out (Ash, 29 December 2026: "Can't see in change log"): node --test tools/test-inverloch-patch-notes.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const root = new URL("..", import.meta.url), read = p => readFileSync(new URL(p, root), "utf8"), app = read("app.html"), build = read("build.py"), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));
const start = "    const patchNotes = () => {", code = cut(app, start, "    const meClose = () => {"); assert.ok(app.includes(start));

// just enough of a page to draw it in
class El { constructor(tag) { Object.assign(this, { tag, kids: [], className: "", up: null, at: {} }); } get textContent() { return this.kids.map(k => typeof k === "string" ? k : k.textContent).join(""); } set textContent(t) { this.kids = [String(t)]; } setAttribute(k, v) { this.at[k] = v; }
  put(L, i = this.kids.length) { for (const k of L) if (k instanceof El) k.up = this; this.kids.splice(i, 0, ...L); } append(...L) { this.put(L); } before(...L) { this.up.put(L, this.up.kids.indexOf(this)); } replaceWith(e) { this.before(e); this.up.kids.splice(this.up.kids.indexOf(this), 1); }
  all(f) { return this.kids.filter(k => k instanceof El).flatMap(k => [...(f(k) ? [k] : []), ...k.all(f)]); } querySelector(t) { return this.all(k => k.tag === t)[0] || null; } focus() { El.on = this; } }
const el = (tag, cls, text) => { const e = new El(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const open = json => { const F = {}, make = new Function("$", "el", "F", code + "\nreturn patchNotes();"), s = make(id => id === "explore-patch-notes" ? { textContent: json } : null, el, F); s.open = true; s.ontoggle(); return s; };
const note = (i, date) => ({ sha: String(i).padStart(40, "0"), subject: `Change ${i}`, body: i % 2 ? `What it does ${i}` : "", date: date.toISOString() });
const rows = s => s.all(k => k.tag === "li"), heads = s => s.all(k => k.tag === "h4").map(k => k.textContent), button = s => s.all(k => k.tag === "button")[0];

test("it goes back 100 changes, newest first, with no merges and nothing about who wrote them", () => { assert.match(build, /^PATCH_NOTES = 100$/m); const fn = cut(build, "def patch_notes(commit):", "\n\npatch_notes_marker"), dir = decodeURIComponent(root.pathname);
  const out = JSON.parse(execFileSync("python3", ["-c", `import json, os, re, subprocess, sys\nhere = sys.argv[1]\nPATCH_NOTES = 100\n${fn}\nprint(json.dumps(patch_notes(sys.argv[2])))`, dir, execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim()], { encoding: "utf8", maxBuffer: 1e8 }));
  assert.equal(out.length, 100); assert.equal(new Set(out.map(q => q.sha)).size, 100); for (const q of out) { assert.match(q.sha, /^[0-9a-f]{40}$/); assert.ok(q.subject); assert.ok(!/^Merge (pull request|branch|remote)/.test(q.subject), q.subject); assert.ok(!/Co-Authored-By:/i.test(q.body.split("\n\n").at(-1)), q.body); assert.ok(Number.isFinite(Date.parse(q.date))); } assert.ok(JSON.stringify(out).length < 200000, "it's in every page"); });

test("by day, 20 at a time, till they're all there, then a link to the rest", () => { const now = new Date(), at = (days, h) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, h), L = Array.from({ length: 47 }, (_, i) => note(i, i < 25 ? new Date(at(0, 0).getTime() + (25 - i) * 1000) : i < 40 ? at(1, 23 - (i % 20)) : at(9, 12)));
  const s = open(JSON.stringify(L)); assert.equal(rows(s).length, 20); assert.deepEqual(heads(s), ["Today"]); assert.equal(button(s).textContent, "Show 20 more"); assert.equal(s.kids.at(-1), button(s), "under the list");
  button(s).onclick(); assert.equal(rows(s).length, 40); assert.deepEqual(heads(s), ["Today", "Yesterday"], "each day once, though it was cut in two"); assert.equal(button(s).textContent, "Show 7 more"); assert.equal(El.on.textContent, "Change 20", "on to the first of the new ones, for a keyboard");
  button(s).onclick(); assert.equal(rows(s).length, 47); assert.equal(heads(s).length, 3); assert.match(heads(s)[2], /^\w+day,? \d+ \w+$/); assert.equal(button(s), undefined); assert.equal(s.kids.at(-1).textContent, "Older changes are on GitHub"); assert.equal(new Set(rows(s).map(r => r.querySelector("summary").textContent)).size, 47); });

test("what each says: the change, what it does, when, and its version", () => { const s = open(JSON.stringify([note(1, new Date(2026, 11, 28, 14, 5)), note(2, new Date(2026, 11, 28, 15, 0))])), [a, b] = rows(s); assert.equal(a.querySelector("summary").textContent, "Change 2", "newest first, whatever order they came in"); assert.equal(a.querySelector("p"), null); assert.equal(b.querySelector("p").textContent, "What it does 1"); assert.match(b.querySelector("time").textContent, /28 Dec 2026.*2:05/); assert.match(b.querySelector("a").href, /\/commit\/0{39}1$/); });

test("none to show, or nonsense: it says so", () => { for (const bad of ["[]", "", "{", "{}"]) assert.equal(open(bad).textContent, "Patch notesPatch notes are unavailable for this build."); });
