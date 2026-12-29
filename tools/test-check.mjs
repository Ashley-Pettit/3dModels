import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONTEXT, said, tally, tests } from "./check.mjs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("the check in a thread runs every test there is, as GitHub's does", () => {
  const all = tests(new URL(".", import.meta.url).pathname); assert.ok(all.length > 280 && all.includes("tools/test-check.mjs") && all.some(f => f.endsWith(".cjs"))); assert.ok(!all.includes("tools/check.mjs"));
  const yml = read(".github/workflows/explore-check.yml"); assert.ok(yml.includes("node --test tools/test-*.cjs tools/test-*.mjs")); assert.ok(yml.includes("python3 build.py _site") && yml.includes("tools/check-explore-pages.py _site")); });

test("it counts what node says, and names what failed", () => {
  const dir = mkdtempSync(join(tmpdir(), "check-test-")); try {
    writeFileSync(join(dir, "test-one.mjs"), 'import test from "node:test"; test("fine", () => {}); test("not this one", () => { throw new Error("no"); });');
    const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;  // (or node won't run tests inside a test)
    const { stdout, status } = spawnSync(process.execPath, ["--test", "--test-reporter=tap", join(dir, "test-one.mjs")], { encoding: "utf8", env }), n = tally(stdout); assert.equal(status, 1);
    assert.equal(n.pass, 1); assert.equal(n.fail, 1); assert.ok(n.names.includes("not this one"), n.names.join()); } finally { rmSync(dir, { recursive: true, force: true }); }
  const n = tally("# tests 3\n# pass 3\n# fail 0\n# cancelled 0\n"); assert.deepEqual([n.tests, n.pass, n.fail, n.names], [3, 3, 0, []]); });

test("what goes on the pull request says what happened, and fits", () => {
  assert.equal(said({ ok: true, tests: 2185 }, "98131ca", 304), "2,185 tests, the build and its pages passed with main at 98131ca (5 min)"); assert.equal(said({ ok: false, what: "2 of 2,185 tests failed" }, "98131ca", 200), "2 of 2,185 tests failed with main at 98131ca (3 min)");
  assert.ok(said({ ok: false, what: "x".repeat(300) }, "98131ca", 1).length <= 140); assert.ok(read("CLAUDE.md").includes(CONTEXT)); });
