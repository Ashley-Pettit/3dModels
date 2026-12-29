// The published site without our notes. build.py runs this over the built folder, last: node tools/notes/strip.mjs _site
//
// The pages went out with every comment in the source: who asked for what, in their words, and testers' names. Making the repo private wouldn't
// hide those, as anyone can open a page's source (29 December 2026, step 3 of Ash's plan: "Strip the notes out of the published pages").
// The source keeps them all. Only the copy that's published loses them.
//
// It takes out comments and nothing else, and proves it: a real JavaScript parser (acorn, beside this) says where each comment is, and what's
// left has to read back as exactly the same code, piece by piece, on the same lines, or the build stops. (Same lines, so a crash note's line
// number means what it did before.) Licence notices stay.
import { readFileSync, writeFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { parse, tokenizer, tokTypes } from "./acorn.mjs";

const WHICH = /\.(html|mjs|js|css)$/;
const KEEP = /^!|@license|@preserve|@cc_on|copyright|licen[cs]ed? under|SPDX-|sourceMappingURL|sourceURL|[@#]__PURE__/i;
const lines = s => s.replace(/[^\n]/g, "");  // (what's left of a comment: its line ends)

// the comments out of `s`, given as [start, end], with the spaces before one that ends its line. gap: what to leave where one was all that kept two things apart
function cut(s, spots, gap = " ") {
  let out = "", at = 0;
  for (let [a, b] of spots) {
    const left = lines(s.slice(a, b)), ends = b >= s.length || s[b] === "\n" || s[b] === "\r";
    if (ends) while (a > at && (s[a - 1] === " " || s[a - 1] === "\t")) a--;
    out += s.slice(at, a) + (left || (ends || a === 0 || /\s/.test(s[a - 1]) || /\s/.test(s[b]) ? "" : gap)); at = b;
  }
  return out + s.slice(at);
}

const O = module => ({ ecmaVersion: "latest", sourceType: module ? "module" : "script", allowHashBang: true, allowReturnOutsideFunction: true });
const print = v => v instanceof Object ? `${v.pattern}/${v.flags}` : v;  // (a regular expression, as it's written)
const ours = c => c.end > c.start && !KEEP.test(c.value);

export function script(src, module = false, name = "script") {
  if (!/\/[/*]/.test(src)) return src;
  const comments = [], types = [], values = []; parse(src, { ...O(module), onComment: (block, value, start, end) => comments.push({ value, start, end }), onToken: t => { types.push(t.type); values.push(print(t.value)); } });
  const spots = comments.filter(c => ours(c) && src[c.start] === "/").map(c => [c.start, c.end]); if (!spots.length) return src;
  // what's left, read again: the same pieces in the same order, and as many lines (each comment leaves its line ends behind, so they're the same lines)
  const out = cut(src, spots), check = () => { let i = 0, ok = true; return { next: t => ok &&= t.type === types[i] && print(t.value) === values[i++], ok: () => ok && (i === types.length || (i === types.length - 1 && types[i] === tokTypes.eof)) }; };
  const quick = check(); try { for (const t of tokenizer(out, O(module))) if (!quick.next(t)) break; } catch { quick.next({}); }
  // (the quick look can take a / for a pattern where it's a divide, as only reading the whole thing tells. Then the whole thing's read)
  if (!quick.ok()) { const full = check(); parse(out, { ...O(module), onToken: t => { full.next(t); } }); if (!full.ok()) throw new Error(`${name}: it doesn't read the same without its notes`); }
  if (lines(out).length !== lines(src).length) throw new Error(`${name}: its lines have moved`);
  return out;
}
// has a file got any of our notes in it? Quicker than reading it properly, and most of the big ones (three.js and the towns' models, already packed small) haven't
const any = (src, module) => { let n = 0; try { for (const t of tokenizer(src, { ...O(module), onComment: (block, value, start, end) => { if (ours({ value, start, end })) n++; } })) if (n) return true; } catch { return true; } return n > 0; };

export function style(src) {
  const spots = []; for (let i = 0; i < src.length; i++) { const c = src[i];
    if (c === "\\") i++;
    else if (c === '"' || c === "'") { for (i++; i < src.length && src[i] !== c && src[i] !== "\n"; i++) if (src[i] === "\\") i++; }
    else if (c === "u" && /^url\(\s*[^"'\s]/i.test(src.slice(i, i + 40))) { const e = src.indexOf(")", i); if (e < 0) break; i = e; }
    else if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2), end = e < 0 ? src.length : e + 2; if (!KEEP.test(src.slice(i + 2, end))) spots.push([i, end]); i = end - 1; } }
  return spots.length ? cut(src, spots, "/**/") : src;  // (b/* */.c is one thing, and b .c is another)
}

// a page: its own notes, its styles and its scripts. (The same script is in every town's page, so it's only done once)
const done = new Map(), once = (kind, src, f) => { const k = kind + createHash("sha1").update(src).digest("hex"); if (!done.has(k)) done.set(k, f()); return done.get(k); };
export function page(html, name = "page") {
  const parts = /<!--[\s\S]*?-->|(<(script|style|textarea|title)\b(?:"[^"]*"|'[^']*'|[^>"'])*>)([\s\S]*?)(<\/\2\s*>)/gi;
  return html.replace(parts, (all, open, tag, inside, close, at) => {
    if (!tag) { if (/^<!--(\[if|<!|!)/i.test(all) || KEEP.test(all.slice(4))) return all; return lines(all); }
    tag = tag.toLowerCase(); if (!inside.trim()) return all;
    if (tag === "style") return open + once("s", inside, () => style(inside)) + close;
    if (tag !== "script") return all;
    const type = (/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(open) || [])[1]?.toLowerCase() || "";
    if (type && type !== "module" && !/javascript|ecmascript/.test(type)) return all;
    return open + once(type === "module" ? "m" : "j", inside, () => script(inside, type === "module", `${name}, the script at ${at}`)) + close; });
}

export function file(path) {
  const ext = WHICH.exec(path)?.[1]; if (!ext) return 0;
  const was = readFileSync(path, "utf8"); let now = was;
  if (ext === "html") now = page(was, path); else if (ext === "css") now = style(was);
  else if (any(was, true)) { let mod = ext === "mjs" || /^\s*(?:import\b\s*[^(.]|export\b)/m.test(was); try { now = script(was, mod, path); } catch (e) { if (!(e instanceof SyntaxError) || ext === "mjs") throw e; now = script(was, !mod, path); } }
  if (now !== was) writeFileSync(path, now); return was.length - now.length;
}

// the whole site, the biggest first, on as many processors as there are (four at most)
if (!isMainThread && workerData?.notes) parentPort.on("message", p => { try { parentPort.postMessage([file(p)]); } catch (e) { parentPort.postMessage([0, String(e.message || e)]); } });
else if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = Date.now(), all = [], walk = d => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.isFile() && WHICH.test(p)) all.push([statSync(p).size, p]); } };
  if (!process.argv[2]) { console.error("node tools/notes/strip.mjs <the built site>"); process.exit(1); } walk(process.argv[2]); all.sort((a, b) => b[0] - a[0]); let n = 0, off = 0, next = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism())) }, () => new Promise((yes, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { notes: true } }), more = () => next < all.length ? w.postMessage(all[next++][1]) : w.terminate().then(yes);
    w.on("error", no); w.on("message", ([k, bad]) => { if (bad) return void w.terminate().then(() => no(new Error(bad))); if (k) { n++; off += k; } more(); }); more(); }))).catch(e => { console.error("The notes couldn't be taken out: " + e.message); process.exit(1); });
  console.log(`Took our notes out of ${n} published files: ${(off / 1e6).toFixed(1)} MB lighter, in ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
