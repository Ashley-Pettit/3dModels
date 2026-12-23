// Each town's page carries only its own town's code (tools/pages/own_town.py), and never less than it needs.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const root = new URL("..", import.meta.url).pathname, py = code => execFileSync("python3", ["-c", `import json, sys; sys.path.insert(0, ${JSON.stringify(root + "tools/pages")}); from own_town import own_town, statement, TEST\n${code}`], { encoding: "utf8", maxBuffer: 1 << 28 });
const app = readFileSync(join(root, "app.html"), "utf8");
const small = script => { const f = join(mkdtempSync(join(tmpdir(), "own-")), "a.html"); writeFileSync(f, `<p>hi</p>\n<script>\n(() => {\n  const PAGE_TOWN = null;\n${script}\n})();\n</script>\n`); return t => { const [page, cut] = JSON.parse(py(`p, c = own_town(open(${JSON.stringify(f)}, encoding="utf-8").read(), "${t}"); print(json.dumps([p, sorted(c)]))`)); return { page, cut }; }; };

test("another town's own buildings go, with what only they use; a town's own stay", () => {
  const t = small(["  // a note", "  const INV_X = [1, 2];", "  function invHouse(T, m, THREE) {", "    return INV_X;", "  }", "  function mooHouse(T) {", "    return shared(T);", "  }", "  function shared(T) {", "    return T;", "  }",
    "  function townModelOn(T, m, cfg, inv) {", "        if (inv && m.addParts) invHouse(T, m, BS.B.THREE);", "        if (cfg.place === \"moo\") try { mooHouse(T); } catch (e) { console.warn(e); }", "    return shared(T);", "  }", "  townModelOn();"].join("\n"));
  const inv = t("inv"), moo = t("moo"), logan = t("logan"); assert.deepEqual(inv.cut, ["mooHouse"]); assert.deepEqual(moo.cut, ["INV_X", "invHouse"]); assert.deepEqual(logan.cut, ["INV_X", "invHouse", "mooHouse"]);
  assert.ok(inv.page.includes("invHouse(T, m, BS.B.THREE)") && !moo.page.includes("invHouse")); assert.ok(moo.page.includes('const PAGE_TOWN = "moo";')); assert.ok(!inv.page.includes("// a note")); assert.ok(logan.page.includes("function shared"));
});

test("anything mentioned outside its town's own test stays in", () => {
  const t = small(["  function invA(T) {", "    return 1;", "  }", "  function invB(T) {", "    return 2;", "  }", "  const invC = 3, other = 4;", "  function townModelOn(inv, x) {", "    if (inv || x) invA();", "    if (inv && x) x(); invB();", "    if (inv) x(invC);", "    return other;", "  }", "  function invD() {", "    return 5;", "  }", "  function peers(inv) {", "    if (inv && inv.x) invD();", "  }", "  peers();", "  townModelOn();"].join("\n"));
  assert.deepEqual(t("moo").cut, []);
});

test("each town's real page parses (own_town checks it), keeps its own code, and is a good deal lighter", () => {
  const out = JSON.parse(py(`s = open(${JSON.stringify(join(root, "app.html"))}, encoding="utf-8").read(); print(json.dumps({t: [len(p.encode()), sorted(c)] for t in TEST for p, c in [own_town(s, t)]}))`)), all = Buffer.byteLength(app);
  assert.ok(out.inv[0] < all * .88 && out.moo[0] < all * .65 && out.logan[0] < all * .6, JSON.stringify(Object.values(out).map(v => v[0])));
  assert.ok(!out.inv[1].some(k => /^(inv|INV_)/.test(k)), "nothing of Inverloch's off its own page"); assert.ok(!out.moo[1].some(k => /^(moo|MOO_)/.test(k)), "nor Moorooka's");
  for (const k of ["invLohrAvenue50To54", "invBunurongCarPark"]) assert.ok(out.moo[1].includes(k) && out.logan[1].includes(k), k);
});
