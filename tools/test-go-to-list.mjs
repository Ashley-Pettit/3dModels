// Go to's list: a picture for what each place is, and how far it is in a column of its own (Ash, 29 December 2026, with a picture of the box: "polish this"). Run: node --test tools/test-go-to-list.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SHOPS } from "../town3d/inverloch-shops.mjs";
import * as I from "../town3d/inverloch-gps.mjs";
import * as M from "../town3d/moorooka-gps.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { GPS_ART, gpsArt, gpsKind, gpsFar } = new Function(cut("  const GPS_ART = {", "  function townGps(") + "\nreturn { GPS_ART, gpsArt, gpsKind, gpsFar };")();
const kind = (text, head, sub = "", more = {}) => gpsKind({ text, sub, ...more }, head);

test("how far it is comes off the front of what's said about it, and nothing else does", () => {
  assert.deepEqual(gpsFar("220 m \u00b7 The supermarket, Reilly Street"), ["220 m", "The supermarket, Reilly Street"]); assert.deepEqual(gpsFar("2.2 km \u00b7 At the old airfield"), ["2.2 km", "At the old airfield"]); assert.deepEqual(gpsFar("260 m"), ["260 m", ""]);
  assert.deepEqual(gpsFar("400 m \u00b7 Today, 3 pm \u00b7 The Glade"), ["400 m", "Today, 3 pm \u00b7 The Glade"]); for (const t of ["", undefined, "210 m away", "1 A'Beckett Street", "Everyone here, one lap"]) assert.deepEqual(gpsFar(t), ["", t || ""]); });

test("the picture says what it is", () => {
  for (const [k, ...q] of [["plane", "The plane", "Try these first", "At the old airfield", { near: {} }], ["heli", "The helicopter", "Try these first", "Behind The Hub", { near: {} }], ["paw", "The kangaroo", "Try these first", "The Glade", { near: {} }], ["car", "The police car", "Things to ride"], ["truck", "The fire truck", "Things to ride"], ["bike", "The blue cruiser", "Things to ride", "Motorbike"], ["bus", "The V/Line bus", "Things to ride"], ["car", "The hotrod", "", "", { near: {} }],
    ["pub", "The Esplanade Hotel", "Popular places", "1 A'Beckett Street"], ["tree", "The Glade", "Popular places", "The soundshell and the market on market day"], ["skate", "The skate park", "Popular places", "Reilly Street"], ["shop", "FoodWorks", "Popular places", "The supermarket, Reilly Street"], ["waves", "The surf beach", "Popular places", "Inverloch Surf Life Saving Club"], ["tools", "Mitre 10", "Popular places", "Hardware"], ["bed", "RACV Inverloch Resort", "Popular places"], ["safe", "The SES shed", "Popular places", "23 Bear Street"], ["boat", "The pier", "Popular places", "The jetty beside the boat ramp"],
    ["day", "parkrun", "What's on", "Sat 2 Jan, 8 am"], ["bed", "BIG4 Inverloch Holiday Park", "Places to stay"], ["safe", "The police station", "Help and services"], ["bus", "The coach stop", "Getting around"], ["fuel", "The BP", "Getting around"], ["cup", "Escape Artist", "Games"], ["cup", "Race around Logan", "Things to do"], ["who", "Rod", "People in town", "210 m away"], ["turn", "Unstick on foot", "Go"],
    ["bus", "The bus", "Places on this map"], ["paw", "Daisy Hill Koala Centre", "Places on this map"], ["waves", "Brisbane River", "On the map"], ["road", "A'Beckett Street", "", "The street (its middle)"], ["pin", "12 A'Beckett Street, Inverloch"], ["home", "6 Beaudesert Road", "Home"], ["pin", "Somewhere else"], ["food", "MK Thai", "", "Thai restaurant"], ["cafe", "Botanicaf\u00e9", "Places to eat", "Cafe"], ["food", "Tomo's Japanese", "In the town centre", "Japanese restaurant"], ["shop", "Mookah", "In the town centre", "Clothing"]]) assert.equal(kind(...q), k, `${q[0]} (${q[1]})`); });

test("every picture there is can be drawn, and nothing asks for one there isn't", () => { for (const [k, t] of Object.entries(GPS_ART)) assert.match(t, /^(<(path|circle|rect|ellipse) [^<>]+\/>)+$/, k); const used = [...cut("  const GPS_RIDE = [", "  const gpsKind").matchAll(/\["(\w+)", \//g)].map(m => m[1]); assert.ok(used.length > 40); for (const k of [...used, "car", "pin", "home", "shop", "cafe", "wheel", "jump"]) assert.ok(GPS_ART[k], k); assert.equal(gpsArt("nonsense"), gpsArt("pin")); });

test("most places have a picture of their own, not the plain pin", () => { for (const [L, what] of [[I.PLACES, "Inverloch"], [M.PLACES, "Moorooka"]]) { const plain = L.filter(p => gpsKind(p, p.group || "Popular places") === "pin"); assert.ok(plain.length < L.length * .1, `${what}: ${plain.map(p => p.text)}`); } const shops = SHOPS.map(s => gpsKind({ text: s.n, sub: s.k }, "In the town centre")); assert.ok(!shops.includes("pin")); assert.ok(new Set(shops).size >= 7); });

test("on a touch screen the keyboard only comes up when you tap the box", () => {
  const line = cut("    const ready = () => {", "\n"), run = (coarse, showing = null) => { let n = 0; new Function("matchMedia", "inp", "showing", line + " ready();")(q => ({ matches: q === "(pointer: coarse)" && coarse }), { focus: () => n++ }, showing); return n; };
  assert.equal(run(true), 0); assert.equal(run(false), 1); assert.equal(run(false, () => {}), 0, "nor on a computer, when it's the guided tour that has it up: the keys would be the box's, not the town's");
  assert.equal((cut("  function townGps(", "    G.close = () => {").match(/inp\.focus\(/g) || []).length, 1); });  // (nowhere else in it, as it opens or after)
