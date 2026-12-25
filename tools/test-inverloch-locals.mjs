// The locals (townLocals in app.html): they stand on the paving, face the right way and wear what they were given
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, uv } from "../town3d/inverloch-estate.mjs";
import { PO } from "../town3d/inverloch-post-office.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), one = (re, what) => { const m = app.match(re); assert.ok(m, `${what} isn't there any more`); return m[1]; };
const LOCALS = Function(`return ${one(/\n  const MOO_LOCALS = (\[\n[\s\S]*?\n  \]);/, "MOO_LOCALS")}`)();

test("Inverloch's postie faces the street, out the front of the Post Office", () => {
  const P = Function(`return ${one(/T\.invPostie = (\{[^}]*\});/, "the postie's spot")}`)(), [u, v] = uv(P.x, P.z), [x, z] = at(u, v + 1); assert.ok(u > PO[0] && u < PO[1] && v > PO[3] && v < PO[3] + 4, `${u}, ${v}`);
  assert.ok(Math.sin(P.yaw) * (x - P.x) + Math.cos(P.yaw) * (z - P.z) > .99, "he looks at the street");
});

test("they stand on whatever you would: the paving, or what's drawn there, but not a floor over a metre up", () => {
  const feet = (land, foot, q = {}) => Function("g", "T", "performance", `return ${one(/const feet = (q => \{.*\});\n/, "feet")}`)(() => land, foot == null ? {} : { footY: () => foot }, { now: () => 1000 })({ x: 0, z: 0, ...q });
  assert.equal(feet(10, 10.3), 10.3); assert.equal(feet(10, 10), 10); assert.equal(feet(10, 9.8), 10); assert.equal(feet(10, null), 10); assert.equal(feet(10, 10, { lift: .09 }), 10.09); assert.equal(feet(10, 10.2, { lift: .09 }), 10.2); assert.equal(feet(10, 60), 10);
  // looked up again half a second on, so paving that goes in late lifts them; every time for the ones who walk
  let foot = 10, now = 1000; const f = Function("g", "T", "performance", `return ${one(/const feet = (q => \{.*\});\n/, "feet")}`)(() => 10, { footY: () => foot }, { now: () => now }), still = { x: 0, z: 0 }, walks = { x: 0, z: 0, path: [] };
  assert.equal(f(still), 10); assert.equal(f(walks), 10); foot = 10.2; assert.equal(f(still), 10); assert.equal(f(walks), 10.2); now += 600; assert.equal(f(still), 10.2);
  assert.match(app, /Math\.abs\(y - q\.at\) > 0\.01\) \{ q\.at = y;/); assert.match(app, /M\.compose\(V\.set\(q\.x, y, q\.z\)/);
});

test("what they were given to wear gets to them, and it's all something the town can draw", () => {
  const map = one(/const folk = (LOCALS\.map\(q => \(\{[^\n]*\}\)\));\n/, "folk"), folk = Function("LOCALS", "document", `return ${map}`)(LOCALS, { createElement: () => ({}) }), dressed = LOCALS.filter(q => q.look);
  assert.ok(dressed.length >= 7); for (const q of dressed) { const f = folk.find(k => k.id === q.id); assert.equal(f.wear, q.look, q.name); assert.equal(typeof f.look, "number", `${q.name} faces a way, not a hairdo`); }
  assert.match(app, /townPlaneParts\(q\.top, q\.kind, q\.wear \|\| null\)/); const K = n => Object.keys(Function(`return ${one(new RegExp(`const ${n} = (\\{[\\s\\S]*?\\});`), n)}`)()), [tops, hairs, colours] = ["TOWN_OUTFITS", "TOWN_HAIRS", "TOWN_HAIRC"].map(K);
  for (const q of dressed) { const [top, hair, colour] = q.look.split("."); assert.ok(top === "-" || tops.includes(top), `${q.name}: ${top}`); assert.ok(hairs.includes(hair), `${q.name}: ${hair}`); assert.ok(colours.includes(colour), `${q.name}: ${colour}`); }
});

test("the Mayor stands on the council's lawn", () => { const m = one(/(const land = m\.groundAt\(me\.x, me\.z\)[^\n]*?);  \/\//, "the Mayor's height"), y = (land, foot) => Function("m", "T", "me", `${m}; return y;`)({ groundAt: () => land }, { footY: () => foot }, { x: 0, z: 0 }); assert.equal(y(43.33, 43.58), 43.58); assert.equal(y(43.33, 43.33), 43.33); assert.equal(y(43.33, 50), 43.33); });
