import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("old github.io links go to the same page on prime3d.au, with what came after the address", () => {
  const dir = mkdtempSync(join(tmpdir(), "forward-")), put = (p, head) => { mkdirSync(join(dir, "site", p), { recursive: true }); writeFileSync(join(dir, "site", p, "index.html"), `<!doctype html><html><head>\n${head}\n</head><body>big</body></html>`); };
  try {
    put("", '<title>Home</title><link rel="canonical" href="https://prime3d.au/">'); put("logan/explore", '<title>Logan</title><link rel="canonical" href="https://prime3d.au/logan/explore/">'); put("moorooka/explore", '<title>M</title><link rel="canonical" href="https://moorooka.prime3d.au/">');
    put("lions-den", '<title>The Lions Den</title>\n<meta property="og:url" content="https://inverloch.prime3d.au/lions-den/">\n<meta property="og:image" content="https://inverloch.prime3d.au/lions-den/share.jpg">'); put("beta", "<title>beta</title>"); mkdirSync(join(dir, "out"));
    const r = spawnSync("python3", [new URL("forward/make.py", import.meta.url).pathname, join(dir, "site"), join(dir, "out")], { encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^4 pages/);
    const goes = (file, pathname, search = "", hash = "") => { let to = null; const page = readFileSync(join(dir, "out", file), "utf8"); new Function("location", page.match(/<script>([\s\S]*?)<\/script>/)[1])({ pathname, search, hash, replace: u => { to = u; } }); return to; };
    // the pages people have links to: their own page, which still has its title and picture
    assert.equal(goes("3dModels/logan/explore/index.html", "/3dModels/logan/explore/", "?at=1,2,3", "#x"), "https://prime3d.au/logan/explore/?at=1,2,3#x"); assert.equal(goes("3dModels/moorooka/explore/index.html", "/"), "https://moorooka.prime3d.au/moorooka/explore/");
    assert.equal(goes("3dModels/lions-den/index.html", "/"), "https://inverloch.prime3d.au/lions-den/"); assert.equal(goes("3dModels/index.html", "/3dModels/"), "https://prime3d.au/");
    assert.match(readFileSync(join(dir, "out/3dModels/lions-den/index.html"), "utf8"), /<title>The Lions Den<\/title>[\s\S]*og:image" content="https:\/\/inverloch\.prime3d\.au\/lions-den\/share\.jpg"/);
    // and anything else
    const lost = (...a) => goes("404.html", ...a); assert.equal(lost("/3dModels/inverloch/rex/spuds", "?rex=1"), "https://inverloch.prime3d.au/inverloch/rex/spuds?rex=1"); assert.equal(lost("/3dModels/new-place/"), "https://prime3d.au/new-place/"); assert.equal(lost("/3dModels"), "https://prime3d.au/");
    assert.equal(lost("/3dModels/constructor/x"), "https://prime3d.au/constructor/x"); for (const p of ["/", "/lessonideas/", "/3dModelsx/a"]) assert.equal(lost(p), null, p);
  } finally { rmSync(dir, { recursive: true, force: true }); } });
