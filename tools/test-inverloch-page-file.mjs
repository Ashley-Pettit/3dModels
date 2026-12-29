// A town's page holds its script in plain Latin characters, so a browser keeps it at one byte a character, not two (latin, in tools/pages/own_town.py): node --test tools/test-inverloch-page-file.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { execFileSync } from "node:child_process"; import { runInNewContext } from "node:vm";
const root = new URL("..", import.meta.url).pathname, py = (code, input) => execFileSync("python3", ["-c", `import sys; sys.stdin.reconfigure(encoding="utf-8"); sys.stdout.reconfigure(encoding="utf-8"); sys.path.insert(0, ${JSON.stringify(root + "tools/pages")}); from own_town import latin, own_town\n${code}`], { input, encoding: "utf8", maxBuffer: 1 << 28 });
test("the script says the same with the codes in, in strings, templates and patterns", () => {
  const code = 'const a = "It\u2019s \u{1F600} caf\u00e9", b = `\u2192 ${a.length} \\\u2013 \\\\\u2013`, c = /[\u2018\u2019]/.test("\u2019"), d = /^\u{1F600}$/u.test("\u{1F600}"), e = "\\n\u2026"; JSON.stringify([a, b, c, d, e])', out = py("sys.stdout.write(latin(sys.stdin.read()))", code);
  assert.ok(![...out].some(ch => ch.codePointAt(0) > 255)); assert.notEqual(out, code); assert.equal(runInNewContext(out), runInNewContext(code)); });
test("Inverloch's own page has none left in its script", () => {
  const n = py(`s = open(${JSON.stringify(root + "app.html")}, encoding="utf-8").read(); body = own_town(s, "inv")[0]; k = body.index("const PAGE_TOWN = "); a = body.rindex("<script>", 0, k); b = body.index("</script>", k); print(sum(ord(c) > 255 for c in body[a:b]), sum(ord(c) > 255 for c in s))`, "").trim().split(" ").map(Number);
  assert.equal(n[0], 0); assert.ok(n[1] > 100); });
