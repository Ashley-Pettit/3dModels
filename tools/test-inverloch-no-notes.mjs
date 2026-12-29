// What's published has none of our notes in it, and is otherwise exactly what we wrote (tools/notes/strip.mjs): node --test tools/test-inverloch-no-notes.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { page, script, style } from "./notes/strip.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), count = s => s.split("\n").length;

test("only comments go, and every line stays on its own number", () => {
  const src = ["// Ash asked for this", "const a = 1; // and this", "/* over", "   two lines */ const u = \"https://x.test/* not one */\";", "const re = /\\/\\/[/*]/g, half = a / 2 / 1; /* gone */", "const t = `// kept ${a /* gone */ + 1} /* kept */`;", "let q = a/**/in{}; return_: for (;;) break return_;"].join("\n"), out = script(src);
  assert.equal(out, ["", "const a = 1;", "", " const u = \"https://x.test/* not one */\";", "const re = /\\/\\/[/*]/g, half = a / 2 / 1;", "const t = `// kept ${a  + 1} /* kept */`;", "let q = a in{}; return_: for (;;) break return_;"].join("\n")); assert.equal(count(out), count(src));
  assert.equal(new Function(script("const f = () => { return /* a note\n over a line */ 5; };\nreturn f();"))(), undefined, "a line end inside a note still ends the line, as it did"); assert.equal(script("a\n/* x */++b"), "a\n++b");
  for (const keep of ["/*! three.js, MIT */", "// @license MIT", "/* Copyright 2010 */", "const x = /* @__PURE__ */ f();"]) assert.equal(script(keep), keep, "a licence stays"); assert.throws(() => script("const = ; // broken"), "and a script that can't be read stops the build");
  assert.equal(script("import a from \"b\"; // x\nexport default a;", true), "import a from \"b\";\nexport default a;");
});
test("a page's own notes, its styles and its scripts, but not its data or its words", () => {
  const css = "a { content: \"/* kept */\"; background: url(//x.test/*.png) } /* Ash */ b/* x */.c { }"; assert.equal(style(css), "a { content: \"/* kept */\"; background: url(//x.test/*.png) }  b/**/.c { }");
  const html = "<!-- a note\nover two --><style>p { } /* n */</style><script type=\"application/json\">{\"a\":\"// kept <!-- kept -->\"}</script><textarea><!-- kept --></textarea><script>const s = \"<!-- kept -->\"; // n\n</script><script type=\"module\">import \"./a.mjs\"; // n\n</script><p>5 // kept</p><!--[if IE]>kept<![endif]-->";
  assert.equal(page(html), "\n<style>p { }</style><script type=\"application/json\">{\"a\":\"// kept <!-- kept -->\"}</script><textarea><!-- kept --></textarea><script>const s = \"<!-- kept -->\";\n</script><script type=\"module\">import \"./a.mjs\";\n</script><p>5 // kept</p><!--[if IE]>kept<![endif]-->");
});
test("the build does it last, to the whole site, and stops if it can't", () => {
  const b = text("build.py"); assert.ok(b.indexOf("\"notes\", \"strip.mjs\"), site], check=True)") > b.lastIndexOf("write_text("), "after the last thing's written"); assert.match(text("tools/notes/acorn-LICENSE"), /MIT License/);
  const dir = mkdtempSync(join(tmpdir(), "notes-")), run = () => execFileSync("node", [new URL("./notes/strip.mjs", import.meta.url).pathname, dir], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); mkdirSync(join(dir, "a")); writeFileSync(join(dir, "a", "m.mjs"), "export const a = 1; // Ash\n"); writeFileSync(join(dir, "p.html"), "<script>let a = 1; // Ash\n</script>"); writeFileSync(join(dir, "n.json"), "{\"a\":\"// Ash\"}"); writeFileSync(join(dir, "old.js"), "var a = 1; /* Ash */");
  assert.match(run(), /3 published files/); assert.equal(readFileSync(join(dir, "a", "m.mjs"), "utf8"), "export const a = 1;\n"); assert.equal(readFileSync(join(dir, "p.html"), "utf8"), "<script>let a = 1;\n</script>"); assert.equal(readFileSync(join(dir, "n.json"), "utf8"), "{\"a\":\"// Ash\"}"); assert.equal(readFileSync(join(dir, "old.js"), "utf8"), "var a = 1;");
  assert.match(run(), /0 published files/); writeFileSync(join(dir, "bad.mjs"), "const = 1; // Ash"); assert.throws(run, /couldn't be taken out/);
});
