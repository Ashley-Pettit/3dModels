// Everything a pull request has to pass, run here in the thread, and put on the pull request for whoever merges it.
//
//   node tools/check.mjs             your last commit, with the latest main brought in, as it would be once merged
//   node tools/check.mjs --record    the same, and the result goes on the commit on GitHub (push it first)
//   node tools/check.mjs --record --at <commit>    somebody else's: their pull request's newest commit
//
// It runs what "Explore PR check" does on GitHub (every tools/test-*, the build, and the built pages), on all the processors there are: about 5
// minutes in a cloud thread. That one's free only while the repository's public, and at 75 pull requests a day it would be most of the bill after
// (Ash, 29 December 2026, step 4 of going private: "Prepare, then go private"). It works in a copy of its own, in a temporary folder, so you can carry on here.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const CONTEXT = "Explore check (in a thread)", REPO = "Ashley-Pettit/3dModels";
// which tests there are, and what to make of what node says about them
export const tests = dir => readdirSync(dir).filter(f => /^test-.+\.(mjs|cjs)$/.test(f)).sort().map(f => `tools/${f}`);
export const tally = tap => { const n = k => Number((new RegExp(`^# ${k} (\\d+)$`, "m").exec(tap) || [])[1] || 0); return { tests: n("tests"), pass: n("pass"), fail: n("fail") + n("cancelled"), names: [...tap.matchAll(/^not ok \d+ - (.+)$/gm)].map(m => m[1]), files: [...new Set([...tap.matchAll(/location: '.*?(tools\/test-[^:']+)/g)].map(m => m[1]))] }; };
// GitHub shows 140 letters of it
export const said = (r, main, secs) => { const long = `${Math.max(1, Math.round(secs / 60))} min`; return (r.ok ? `${r.tests.toLocaleString("en-AU")} tests, the build and its pages passed with main at ${main} (${long})` : `${r.what} with main at ${main} (${long})`).slice(0, 140); };

async function main() {
  const arg = process.argv.slice(2), record = arg.includes("--record"), root = fileURLToPath(new URL("..", import.meta.url)), git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim(), t0 = Date.now(), stop = s => { console.error(s); process.exit(2); };
  git("fetch", "--quiet", "origin", "main"); const at = arg.includes("--at") ? arg[arg.indexOf("--at") + 1] : "HEAD"; let sha; try { sha = git("rev-parse", "--verify", `${at}^{commit}`); } catch { stop(`There's no commit ${at} here. Fetch its branch first.`); } const main = git("rev-parse", "origin/main").slice(0, 7);
  if (at === "HEAD" && git("status", "--porcelain", "--untracked-files=no")) console.log("Some changes here aren't committed. Only what's committed is checked.");
  const post = (state, description) => execFileSync("gh", ["api", "-X", "POST", `repos/${REPO}/statuses/${sha}`, "-f", `state=${state}`, "-f", `context=${CONTEXT}`, "-f", `description=${description}`, "--jq", ".state"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  if (record) try { post("pending", `Running, with main at ${main}`); } catch (e) { stop(`GitHub didn't take the result for ${sha.slice(0, 7)}. Is it pushed?\n${String(e.stderr || e.message).slice(0, 400)}`); }
  const dir = mkdtempSync(join(tmpdir(), "explore-check-")), copy = join(dir, "repo"), r = { ok: false, tests: 0, what: "" }, end = () => { try { git("worktree", "remove", "--force", copy); } catch {} rmSync(dir, { recursive: true, force: true }); };
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { end(); if (record) try { post("error", "Stopped before it finished"); } catch {} process.exit(130); });
  const run = (cmd, args) => new Promise(yes => { let out = ""; const p = spawn(cmd, args, { cwd: copy, env: { ...process.env, AN_COMMIT: "", GITHUB_SHA: "" } }); p.stdout.on("data", b => out += b); p.stderr.on("data", b => out += b); p.on("error", e => yes([1, String(e)])); p.on("close", code => yes([code, out])); });
  try {
    git("worktree", "add", "--quiet", "--detach", copy, sha); const clash = await run("git", ["-c", "user.name=Explore check", "-c", "user.email=check@localhost", "merge", "--quiet", "--no-edit", "origin/main"]);
    if (clash[0]) { r.what = "Clashes"; console.log("It clashes with main. Bring main into your branch and sort these out:\n" + (await run("git", ["diff", "--name-only", "--diff-filter=U"]))[1]); }
    else {
      const list = tests(join(copy, "tools")); console.log(`${list.length} test files, on ${availableParallelism()} processors, with main at ${main}`); const [code, out] = await run(process.execPath, ["--test", "--test-reporter=tap", `--test-concurrency=${availableParallelism()}`, ...list]), n = tally(out); r.tests = n.tests;
      if (code || n.fail || !n.pass) { r.what = `${n.fail || "Some"} of ${n.tests} tests failed`; console.log(`${r.what}:\n${n.names.map(s => "  " + s).join("\n")}\n\nTo try only those again: node --test ${n.files.join(" ")}\n\n${out.split("\n").filter(l => /^\s*(error|expected|actual):|location:/.test(l)).slice(0, 40).join("\n")}`); }
      else { console.log(`${n.pass} tests passed. Now the build.`); const b = await run("python3", ["build.py", join(dir, "site")]); if (b[0]) { r.what = "The build failed"; console.log(b[1].slice(-3000)); }
        else { const now = (await run("git", ["rev-parse", "HEAD"]))[1].trim(), c = await run("python3", ["tools/check-explore-pages.py", join(dir, "site"), now]); if (c[0]) { r.what = "The built pages aren't right"; console.log(c[1].slice(-3000)); } else r.ok = true; } }
    }
  } catch (e) { r.what = "The check itself went wrong"; console.log(String(e.stderr || e.stack || e).slice(0, 2000)); } finally { end(); }
  const say = said(r, main, (Date.now() - t0) / 1000); console.log(say); if (record) { post(r.ok ? "success" : "failure", say); console.log(`Put on ${sha.slice(0, 7)} on GitHub, as "${CONTEXT}".`); } process.exit(r.ok ? 0 : 1);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
