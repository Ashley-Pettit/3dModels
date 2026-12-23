import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pipesOf } from "../town3d/logan/services/services.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), themes = town => JSON.parse(read(`town3d/${town}/services/index.json`)).themes;

test("What's here only turns on pipes the town's list has, so they can all be turned off again", () => {
  assert.deepEqual(pipesOf(themes("inverloch")), ["w"]); assert.deepEqual(pipesOf(themes("logan")), ["w", "s", "d"]);
  for (const town of ["inverloch", "logan"]) for (const id of pipesOf(themes(town))) assert.ok(themes(town).some(t => t.id === id), `${town} ${id}`);
  const s = read("town3d/logan/services/services.mjs"); assert.match(s, /for \(const t of pipesOf\(index\.themes\)\) on\.add\(t\)/); assert.doesNotMatch(s, /of PIPES\) on\.add/);
});
