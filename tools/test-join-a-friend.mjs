// Join a friend's link and the ways to send it (Ash, 29 December 2026, with a picture of the panel: "polish this"). The real code (exploreShareKids in app.html), on a made-up page.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const code = cut("  const LINE_ICONS = {", "  // how to put you back after a crash") + cut("  async function exploreShareKids(done) {", "  async function exploreShare() {"), URL0 = "https://inverloch.prime3d.au/inverloch/prime/";
const page = ({ clip = true, old = false, sheet = true } = {}) => { const S = { copied: [], shared: [], done: 0, clip };
  const el = tag => { const E = { tag, kids: [], cls: new Set(), attrs: {}, style: {}, text: "", append(...k) { E.kids.push(...k); }, replaceChildren(...k) { E.kids = k; E.text = ""; }, setAttribute(k, v) { E.attrs[k] = v; }, select() {}, remove() {}, classList: { toggle: (c, on) => { E.cls[on ? "add" : "delete"](c); } } };
    Object.defineProperty(E, "className", { set: v => { E.cls = new Set(v.split(" ")); } }); Object.defineProperty(E, "textContent", { set: v => { E.text = v; E.kids = []; }, get: () => E.text + E.kids.map(k => typeof k === "string" ? k : k.textContent).join("") }); return E; };
  const document = { createElement: el, body: { appendChild() {} }, execCommand: () => old }, navigator = { clipboard: { writeText: async t => { if (!S.clip) throw new Error("no"); S.copied.push(t); } }, ...(sheet ? { share: async d => { S.shared.push(d); } } : {}) };
  S.open = () => new Function("document", "navigator", "exploreLink", "townShareUrl", "setTimeout", code + "\nreturn exploreShareKids;")(document, navigator, () => ({ url: "", name: "Inverloch", prime: "Inverloch Prime" }), () => URL0, f => f())(() => S.done++); return S; };

test("the link's copied as it opens, and says so right beside it", async () => { const S = page(), [row] = await S.open(), [where, again] = row.kids; assert.deepEqual(S.copied, [URL0]); assert.equal(where.textContent, "inverloch.prime3d.au/inverloch/prime"); assert.equal(again.textContent, "Copied"); assert.ok(again.cls.has("done") && !row.cls.has("all"));
  await again.onclick(); assert.deepEqual(S.copied, [URL0, URL0], "press it to copy it again"); assert.equal(S.done, 0, "and it stays open"); });

test("if the browser won't copy it, you get the whole address, and Copy to try again", async () => { const S = page({ clip: false }), [row] = await S.open(), [where, again] = row.kids; assert.equal(where.textContent, URL0); assert.equal(again.textContent, "Copy"); assert.ok(row.cls.has("all") && !again.cls.has("done"));
  S.clip = true; await again.onclick(); assert.equal(again.textContent, "Copied"); assert.ok(!row.cls.has("all")); assert.equal((await page({ clip: false, old: true }).open())[0].kids[1].textContent, "Copied", "the old way of copying counts"); });

test("Email, WhatsApp, Facebook, and the phone's own sheet where there is one, each with its icon", async () => { const S = page(), [, to] = await S.open(); assert.deepEqual(to.kids.map(k => k.textContent), ["Email", "WhatsApp", "Facebook", "More"]); for (const k of to.kids) assert.match(k.kids[0].innerHTML, /^<svg .*<(path|rect)/, k.textContent);
  const [mail, wa, fb, more] = to.kids; assert.match(mail.href, /^mailto:/); assert.match(wa.href, /^https:\/\/wa\.me\//); assert.match(fb.href, /facebook\.com/); for (const a of [mail, wa, fb]) assert.ok(a.href.includes(encodeURIComponent(URL0)), a.href); assert.deepEqual([mail.target, wa.target, fb.target], ["_self", "_blank", "_blank"]);
  await more.onclick(); assert.equal(S.shared[0].url, URL0); mail.onclick(); assert.equal(S.done, 2, "each shuts it"); assert.equal((await page({ sheet: false }).open())[1].kids.length, 3); });

test("every button in Join a friend has an icon that's drawn, and nobody in it's called a player", () => { const panel = cut("    const invRow = (cls, icon", "    invBtn.onclick = () => {"), icons = [...panel.matchAll(/invRow\((?:"[^"]*"|[^,"]*\?[^,]*), "(\w+)"/g)].map(q => q[1]); assert.deepEqual([...new Set(icons)].sort(), ["add", "all", "eye", "go", "here", "pin"]);
  const drawn = new Function(cut("  const LINE_ICONS = {", "  const lineIcon = ") + "return LINE_ICONS;")(); for (const k of icons) assert.ok(drawn[k], k); assert.ok(!/["'`][^"'`]*\b[Pp]layers?\b[^"'`]*["'`]/.test(panel.replace(/^\s*\/\/.*$/gm, ""))); });
