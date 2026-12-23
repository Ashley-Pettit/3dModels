// A test copy of one version of the site: node tools/sticks/ios/build.mjs <commit> <out folder>. Puts recorder.js first in each town's page and lets
// it see BS (as tools/sticks/two-finger.js does). Nothing else is changed, unless the commit has a try after it (<commit>+thumb-back): tries/thumb-back.mjs.
import { execFileSync as run } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), [what, out] = process.argv.slice(2), [ref, tryName] = what.split("+"), repo = path.resolve(here, "../../..");
const sha = run("git", ["rev-parse", ref], { cwd: repo, encoding: "utf8" }).trim(), tree = path.join(path.resolve(out), "src-" + sha.slice(0, 7)), site = path.join(path.resolve(out), sha.slice(0, 7) + (tryName ? "+" + tryName : ""), "3dModels"), changes = tryName ? (await import(path.join(here, "tries", tryName + ".mjs"))).default : [];
if (!fs.existsSync(site)) {
  if (!fs.existsSync(tree)) run("git", ["worktree", "add", "--force", "--detach", tree, sha], { cwd: repo, stdio: "inherit" });
  run("python3", ["build.py", site], { cwd: tree, stdio: "inherit", env: { ...process.env, AN_COMMIT: sha, GITHUB_SHA: sha } });
  const rec = fs.readFileSync(path.join(here, "recorder.js"), "utf8");
  for (const town of ["inverloch", "moorooka", "logan"]) { const f = path.join(site, town, "explore/index.html"); let s = fs.readFileSync(f, "utf8");
    if (!s.includes("  const BS = { B: null")) throw new Error(town + ": BS not found"); if (!s.includes("<head>")) throw new Error(town + ": no <head>");
    s = s.replace("  const BS = { B: null", "  const BS = window.BS = { B: null");
    for (const [a, b, n] of changes) { const c = s.split(a).length - 1; if (c !== n) throw new Error(`${town}: found ${c} of ${a.slice(0, 60)}`); s = s.split(a).join(b); }
    const m = s.match(/<meta name="an-commit"[^>]*>/)?.[0] || ""; s = s.replace("<head>", () => "<head>" + m + "<script>" + rec + "</script>"); fs.writeFileSync(f, s); }
}
console.log(sha.slice(0, 7) + (tryName ? "+" + tryName : ""));
