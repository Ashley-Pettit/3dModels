// Moorooka's short links: the list (tools/moorooka/links.json), and what's in from it (local/moo/places.json and its pictures), which build.py makes the pages from.
// Run: node --test tools/test-inverloch-moorooka-links.mjs (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PLACES } from "../town3d/moorooka-gps.mjs";
const at = f => new URL(`../${f}`, import.meta.url), read = f => JSON.parse(readFileSync(at(f), "utf8")).places, LIST = read("tools/moorooka/links.json"), IN = read("local/moo/places.json"), INV = read("local/inv/places.json");
// a JPEG's size, from its frame header
const size = b => { for (let i = 2; i < b.length;) { assert.equal(b[i], 0xff); const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return null; };

test("every link has an address nothing else on the site has, words to go with it, and a spot on the map", () => { const taken = new Set([...INV.map(p => p.slug), ...["moorooka", "inverloch", "logan", "beta", "explore", "join", "view", "race", "help", "rex", "ar", "town3d", "local", "tools"]]);
  const all = LIST.flatMap(p => [p.slug, ...p.was || []]); assert.equal(new Set(all).size, all.length, "one twice"); for (const a of all) { assert.match(a, /^[a-z0-9-]{2,32}$/); assert.ok(!taken.has(a), `${a} is taken`); }  // (was: an address it used to have, which still works)
  for (const p of LIST) { assert.ok(p.name && /\.$/.test(p.what), p.slug); assert.ok(p.what.length < 140, `${p.slug}: too long for a preview`); assert.doesNotMatch(p.name + p.what, /\u2014/);
    assert.equal(!!p.wait, !p.at, `${p.slug}: one that's waiting has "go", and the rest have "at"`); if (p.wait) { assert.ok(PLACES.some(q => q.text === p.go), `${p.slug}: no ${p.go} in Go to`); continue; }  // (tools/test-inverloch-moorooka-gps.mjs checks where Go to stands you)
    assert.ok(p.at.length === 4 && p.at.every(Number.isFinite) && Math.abs(p.at[0]) < 1610 && Math.abs(p.at[1]) < 1610 && Math.abs(p.at[3]) < .5, p.slug); } });

test("what's in is what the list says, each with its picture, and nothing that's still waiting", () => { assert.deepEqual(IN, LIST.filter(p => !p.wait), "run node tools/moorooka/link_pictures.cjs words"); assert.ok(IN.length >= 8);
  assert.deepEqual(readdirSync(at("local/moo/places")).sort(), IN.map(p => `${p.slug}.jpg`).sort());
  for (const p of IN) { const b = readFileSync(at(`local/moo/places/${p.slug}.jpg`)); assert.deepEqual(size(b), [1200, 630], p.slug); assert.ok(b.length < 200000, `${p.slug}: ${b.length} bytes, too big for some apps' previews`); } });
