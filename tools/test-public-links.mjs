// People's way to tell us something is the public repository, Inverloch-Prime, not this one: its links stop working for everybody else once it's private (Ash, 30 December 2026: "Later on the main one will become private").
// And Inverloch's privacy note has to be true: The Hub, the arcade and the surf club's garage are from photos of the inside. Run with node --test tools/test-public-links.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("the pages anybody can open send feedback to the public repository", () => {
  for (const f of ["app-ios/pages/privacy/index.html", "app-ios/pages/support/index.html", "local/moo/front/page.html", "tools/moorooka/front_page.mjs"]) {
    const page = read(f);
    assert.doesNotMatch(page, /Ashley-Pettit\/3dModels/i, f);
    assert.match(page, /github\.com\/Ashley-Pettit\/Inverloch-Prime\/issues\/new/, f);
  }
});

test("Inverloch's privacy note says which insides are from photos", () => {
  const app = read("app.html"), at = app.indexOf('const priv = el("div", "bs-me-sec bs-me-priv")'), note = app.slice(at, app.indexOf("\n", at));
  const [, inv, others] = /\$\{place === "inv" \? "(.*?)" : "(.*?)"\}/.exec(note);
  assert.match(inv, /The Hub, the arcade at 10 A'Beckett Street and the surf club's garage, were built from photos taken inside/);
  assert.doesNotMatch(inv, /no photos of the inside|from the outside only/);
  assert.match(others, /no photos of the inside of any building/);
});
