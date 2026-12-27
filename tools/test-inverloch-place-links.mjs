// Links to a spot: ?at= in the app (townAtLink, townSpotNow) and the short addresses build.py makes from local/inv/places.json
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url), app = readFileSync(new URL("app.html", root), "utf8"), build = readFileSync(new URL("build.py", root), "utf8");
const { places } = JSON.parse(readFileSync(new URL("local/inv/places.json", root), "utf8"));
const i = app.indexOf("  function townAtLink(search)"), j = app.indexOf("  function townShareUrl(", i); assert.ok(i > 0 && j > i);
const { townAtLink, townSpotNow } = new Function("bsClamp", app.slice(i, j) + "return { townAtLink, townSpotNow };")((v, a, b) => Math.max(a, Math.min(b, v)));

test("a link's spot is read, and anything that isn't one is ignored", () => {
  assert.deepEqual(townAtLink("?at=-175.4,-601.5,0.864,0.03"), { x: -175.4, z: -601.5, yaw: 0.864, pitch: 0.03, up: 0 });
  assert.deepEqual(townAtLink("?at=1,2,3&from=Tom"), { x: 1, z: 2, yaw: 3, pitch: 0, up: 0 }); assert.equal(townAtLink("?at=1,2,3,-0.5,120").up, 120);
  for (const bad of ["", "?at=", "?at=1,2", "?at=1,,3", "?at=a,b,c", "?at=1,2,3,4,5,6", "?at=Infinity,0,0", "?race=1"]) assert.equal(townAtLink(bad), null, bad);
});
test("Link to this spot says where you are, and opens on the same view", () => {
  const T = { walk: true, model: { groundAt: () => 10 } }, F = { pos: { x: -175.42, y: 11.7, z: -601.48 }, yaw: 0.864 + 4 * Math.PI, pitch: 0.031 };
  assert.deepEqual(townAtLink("?at=" + townSpotNow(T, F)), { x: -175.4, z: -601.5, yaw: 0.86, pitch: 0.03, up: 0 });
  T.walk = false; F.pos.y = 130; assert.equal(townAtLink("?at=" + townSpotNow(T, F)).up, 120);  // (Free view: how high up)
  T.car = { in: true, where: () => ({ x: 5, z: 6 }) }; assert.deepEqual(townAtLink("?at=" + townSpotNow(T, F)), { x: 5, z: 6, yaw: 0.86, pitch: 0, up: 0 });  // (in a car: on foot where it is)
});
test("the app goes there, once, before anything else decides where you start", () => {
  const at = app.indexOf("const at = townAtLink(location.search)"); assert.ok(at > app.indexOf("const plain = !/[?&](at|go|to|place|jump|race|rex)=/i") && at < app.indexOf("const hereT = setInterval(")); assert.match(app.slice(at, at + 260), /qs\.delete\("at"\)/);
});
test("every place has a short address, its words, its picture and a spot inside the town", () => {
  assert.ok(places.length >= 25); assert.equal(new Set(places.map(p => p.slug)).size, places.length); assert.ok(places.some(p => p.slug === "lions-den"));
  for (const p of places) { assert.match(p.slug, /^[a-z0-9-]{2,32}$/); assert.ok(p.name && p.what, p.slug); assert.ok(townAtLink("?at=" + p.at.join(",")), p.slug); assert.ok(p.at[0] > -6500 && p.at[0] < 3900 && p.at[1] > -3300 && p.at[1] < 4400 && (p.at[1] < 3300 || p.at[0] < -3900), p.slug);
    const jpg = new URL(`local/inv/places/${p.slug}.jpg`, root); assert.ok(existsSync(jpg), p.slug); assert.ok(readFileSync(jpg).length < 200000, p.slug + "'s picture is over 200 KB"); }
});
test("a place's page keeps its spot whatever a site adds to the link", () => { assert.match(build, /fixed=True\), encoding="utf-8"\)/); assert.match(build, /json\.dumps\(go \+ extra\) if fixed else/); });
test("a link that says how you came (?via=poster) passes it on, and only a plain word gets through", () => {
  const line = build.split("\n").find(l => l.startsWith("var from = ")).replace(/\{\{/g, "{").replace(/\}\}/g, "}").replace(/\\\\/g, "\\"), from = (search, referrer = "") => new Function("location", "document", line + " return from;")({ search }, { referrer });
  assert.equal(from("?via=poster"), "poster"); assert.equal(from("?x=1&via=poster&y=2"), "poster"); assert.equal(from("?via=poster", "https://www.google.com/"), "poster"); assert.equal(from("?fbclid=1"), "facebook"); assert.equal(from("", "https://www.google.com/"), "google");
  for (const bad of ["", "?via=", "?via=%3Cb%3E", "?via=x", "?via=averyverylongword"]) assert.equal(from(bad), undefined, bad);
});
