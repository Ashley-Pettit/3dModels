// The things you drive, looked over for two surfaces in one spot (Ash, 25 December 2026, with a picture: "Fix and look for similar. We've had this issue a lot b4 with two things
// competing"). They take turns to be in front, and flicker. tools/flicker/planes.mjs finds them from the shapes alone, in a second, so it's done for every pull request.
// The buildings on Rod's list have the same test in test-inverloch-rods-list.mjs, and tools/flicker/check.js looks at the whole town in a browser.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";

const L = readFileSync(new URL("../app.html", import.meta.url), "utf8").split("\n");
const find = re => { const i = L.findIndex(l => re.test(l)); assert.ok(i >= 0, `not in app.html any more: ${re}`); return i; }, end = i => { while (!/^  \}/.test(L[++i])); return i; };
// (their own code, out of app.html: the shapes' helper to the hot rod, the two colour helpers above it, and the helicopter)
const code = [L[find(/^  const townLin = /)], L[find(/^  const townMix = /)], ...L.slice(find(/^  function townGeo\(/), end(find(/^  function townHotrodParts\(/)) + 1), ...L.slice(find(/^  const TOWN_HELI_TAIL = /), end(find(/^  function townAmbulanceParts\(/)) + 1), ...L.slice(find(/^  function townPlaneParts\(/), end(find(/^  function townPlaneParts\(/)) + 1)].join("\n");
const make = Function(code + "\nreturn { townSesParts, townVanParts, townPumperParts, townHotrodParts, townQantyParts, townPlaneParts, townAmbulanceParts };")();
// each part's triangles as they stand (the lights and glows that are laid over others on purpose are left out)
const flat = q => { const I = q.indices && [...q.indices], by = A => A && (I ? Float32Array.from(I.flatMap(i => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]])) : A); return { ...q, positions: by(q.positions), colors: by(q.colors), matrix: null }; };

// `apart`: its parts are each placed on their own (the hot rod's wheels), so they're looked at one at a time
for (const [name, parts, apart] of [["the SES truck", make.townSesParts("truck")], ["Rescue 31", make.townSesParts("boat")], ["the wildlife van", make.townVanParts()], ["the fire truck", make.townPumperParts()], ["the hot rod", make.townHotrodParts(), true],
  ["the little dinosaur", make.townQantyParts(), true], ["the bus", make.townPlaneParts("#2f7fc4", "bus")], ["the V/Line coach", make.townPlaneParts(undefined, "coach")], ["the red car", make.townPlaneParts("#c8322b", true)], ["the golden car", make.townPlaneParts("#e8b923", true)], ["the plane", make.townPlaneParts("#1f6fb2"), true], ["Inverloch's plane", make.townPlaneParts("#1f6fb2", false, { wing: "INVERLOCH" }), true], ["the helicopter", make.townPlaneParts("#c8322b", "heli"), true], ["the golden helicopter", make.townPlaneParts("#e2ad1c", "heli"), true], ["the air ambulance", make.townAmbulanceParts(), true]])
  test(`${name}: no two surfaces share a spot`, () => { const all = parts.filter(q => q.positions && !q.unlit).map(flat); assert.ok(all.reduce((n, q) => n + q.positions.length / 9, 0) > 150, "its shape is read");
    assert.deepEqual((apart ? all.map(q => [q]) : [all]).flatMap(q => fights(q, { least: .002 })).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); });
