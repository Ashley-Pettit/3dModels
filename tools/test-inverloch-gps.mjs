// The places Inverloch's GPS knows (town3d/inverloch-gps.mjs). Run: node --test tools/test-inverloch-gps.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { GROUPS, PLACES, WORDS, SAME, fit, find } = await import("../town3d/inverloch-gps.mjs");
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), links = JSON.parse(readFileSync(new URL("../local/inv/places.json", import.meta.url), "utf8")).places;
const block = app.slice(app.indexOf("const invPlaces = "), app.indexOf("const suggestions = ")), popular = [...block.matchAll(/\{ text: "([^"]+)", sub: "([^"]*)"/g)].map(q => ({ text: q[1], sub: q[2], words: WORDS[q[1]] || "", x: 0, z: 0 }));
const all = [...popular, ...PLACES], first = (q, x = -160, z = -346) => find(q, all, x, z).map(p => p.text);

test("every place has a name of its own, a group and somewhere on the map", () => {
  assert.ok(PLACES.length > 75, `${PLACES.length}`); assert.equal(new Set(all.map(p => p.text.toLowerCase())).size, all.length, "a name twice");
  for (const p of PLACES) { assert.ok(GROUPS.includes(p.group), p.text); assert.ok(p.x > -6540 && p.x < 3990 && p.z > -3410 && p.z < 4440, p.text); assert.ok(!p.text.includes("—") && !p.sub.includes("—"), p.text); }
  for (const g of GROUPS) assert.ok(PLACES.some(p => p.group === g && !p.quiet), `${g} is empty before you type`); });

test("what Ash asked for is there when you type it", () => {
  for (const [q, name] of [["netball", "The netball courts"], ["skate park", "The skate park"], ["boat ramp", "The boat ramp"], ["war", "The war memorial"], ["anzac", "The war memorial"], ["eagles nest", "Eagles Nest"], ["caves", "The Caves"], ["racv", "RACV Inverloch Resort"], ["shack", "Shack Bay"]])
    assert.equal(first(q).find(t => t === name), name, `${q}: ${first(q).slice(0, 4)}`);
  assert.equal(first("netball")[0], "The netball courts"); assert.equal(first("skate park")[0], "The skate park"); assert.equal(first("boat ramp")[0], "The boat ramp"); assert.equal(first("eagles nest")[0], "Eagles Nest"); });

test("whole words come before beginnings, and the small ones after", () => {
  const w = first("war"); assert.ok(w.indexOf("The war memorial") < w.indexOf("Warrawee Club")); assert.ok(w.indexOf("Inverloch RSL") < w.indexOf("Warrawee Club"));
  const b = first("boat ramp"); assert.ok(b.indexOf("The yacht club's boat ramp") < b.indexOf("Boat ramp car park")); assert.ok(first("toilets").length >= 6); assert.ok(first("playground").length >= 4);
  assert.equal(fit("homewares", PLACES[0]), -1); assert.deepEqual(find("", all), []); assert.deepEqual(first("zzz"), []); });

test("the nearest comes first when they fit as well as each other", () => { assert.equal(first("toilets", -2441, 1030)[0], "Toilets at the surf beach"); assert.equal(first("toilets", 960, -280)[0], "Toilets at the Angling Club"); });

test("Jump stands you where the link to the same place does, where it has one", () => { const at = links.map(p => [p.at[0], p.at[1], p.at[2]].join()), looks = PLACES.filter(p => p.look), bare = n => n.toLowerCase().replace(/^the /, ""); assert.ok(looks.length >= 8);
  const own = looks.filter(p => !at.includes(p.look.join())), names = links.map(p => bare(p.name)); assert.ok(looks.length - own.length >= 8); for (const p of own) assert.ok(!names.includes(bare(p.text)), `${p.text}: ${p.look}, and its link stands somewhere else`); });

test("the words are for places the app has, and the app uses the list", () => {
  assert.ok(popular.length >= 19, `${popular.length}`); for (const n of Object.keys(WORDS)) assert.ok(popular.some(p => p.text === n), n); for (const n of SAME) assert.equal(n, n.toLowerCase());
  for (const w of ["inverloch-gps.mjs?v=", "T.gpsMore = placesAsset;", "T.gpsMore?.find?.(q, own, hx, hz)", "for (const g of M?.GROUPS || [])"]) assert.ok(app.includes(w), w); });
