// Nothing in the app is written in twice or built twice: 50 to 54 Lohr Avenue was, so every wall and tree of it was drawn twice (23 December 2026).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lines = readFileSync(new URL("../app.html", import.meta.url), "utf8").split("\n");
const twice = found => [...found].filter(([, at]) => at.length > 1).map(([name, at]) => `${name}: lines ${at.join(" and ")}`);
const gather = re => { const m = new Map(); lines.forEach((l, i) => { const k = l.match(re)?.[1]; if (k) m.set(k, [...(m.get(k) || []), i + 1]); }); return m; };

test("each function at the top of the app is there once", () => { const all = gather(/^  (?:async )?function (\w+)/); assert.ok(all.size > 500); assert.deepEqual(twice(all), [], "keep one: the later of the two is the one that runs"); });

test("each of Inverloch's own buildings and streets is built once", () => { const all = gather(/^\s+if \((?:inv && )?m\.addParts\) (inv\w+)\(T, m, BS\.B\.THREE\);/); assert.ok(all.size > 250); assert.deepEqual(twice(all), [], "take one of the calls out"); });
