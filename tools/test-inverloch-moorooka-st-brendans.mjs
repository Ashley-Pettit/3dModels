// St Brendan's (town3d/moorooka-st-brendans.mjs): that it draws, fits its budget, takes the place of the right boxes, lets you up to the church's doors and not into the school, and says only its name.
// Run: node --test tools/test-inverloch-moorooka-st-brendans.mjs (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// a canvas that takes any drawing and only remembers the words: the shapes and the pictures' sizes are what's checked here
const words = new Set(), ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? s => ({ width: String(s).length * 5 }) : k === "fillText" ? s => words.add(String(s)) : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 8, height: 8, getContext() { return (ctx.canvas = this, ctx); } }) };
const file = f => new URL(`../${f}`, import.meta.url), app = readFileSync(file("app.html"), "utf8"), src = readFileSync(file("town3d/moorooka-st-brendans.mjs"), "utf8"), town = JSON.parse(readFileSync(file("town3d/moorooka/town.json"), "utf8"));
const { KIT } = await import("../town3d/moorooka-strip.mjs"), M = await import("../town3d/moorooka-st-brendans.mjs");
// the ground, near enough: the survey's heights every so often along the street (X) and back from it (O)
const X = [-12, 0, 10, 20, 36, 52, 68, 84, 100], O = [-34, -22, -10, 0, 8, 15], H = [[32.9, 33.1, 33, 34.3, 34.4, 34.5, 34.8, 34.6, 33.8], [33.6, 34, 34.3, 34.6, 35, 35.2, 35.7, 35.8, 34.6], [34.1, 34.8, 35, 35.2, 35.5, 35.8, 35.9, 35.9, 35.2], [34.6, 35.2, 35.5, 35.7, 35.9, 36.1, 36.2, 36, 35.6], [35.1, 35.6, 35.9, 36.1, 36.3, 36.4, 36.4, 36.2, 35.9], [35.3, 35.7, 36, 36.3, 36.6, 36.6, 36.4, 36.1, 35.9]];
const back = (x, z) => { const a = x - M.F.l[0], b = z - M.F.l[1]; return [a * M.F.X[0] + b * M.F.X[1], a * M.F.n[0] + b * M.F.n[1]]; }, cell = (L, v) => { let i = 0; while (i < L.length - 2 && v > L[i + 1]) i++; return [i, Math.max(0, Math.min(1, (v - L[i]) / (L[i + 1] - L[i])))]; };
KIT.kit({ groundAt: () => 0 }); const kits = new Set(words);  // (the kit paints a parking sign of its own, used or not)
let sharper = 0; const groundAt = (x, z) => { const [a, o] = back(x, z), [i, u] = cell(X, a), [j, v] = cell(O, o); return (H[j][i] * (1 - u) + H[j][i + 1] * u) * (1 - v) + (H[j + 1][i] * (1 - u) + H[j + 1][i + 1] * u) * v + sharper; };
const T = {}; let parts = [], added = 0; const Q = M.install(T, { groundAt, addParts: p => (parts = p, added++, { remove() { added--; } }) }, { kit: KIT }), walls = []; Q.walls({ polygon: p => walls.push(p) });
const ints = b => { const u = Buffer.from(b, "base64"); return new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };
const mids = (() => { const B = ints(town.buildings), out = []; for (let i = 0; i < B.length;) { const n = B[i]; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += B[i + 7 + k * 2]; z += B[i + 8 + k * 2]; } if (n) out.push([x / n / 10, z / n / 10]); i += 7 + 2 * n; } return out; })();
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
const shut = (a, o) => { const [x, z] = M.on(a, o); for (let i = 0; i < 12; i++) if (walls.some(P => inside(P, x + Math.cos(i / 2) * 0.3, z + Math.sin(i / 2) * 0.3))) return true; return false; }, along = (P, fn) => { for (let i = 0; i + 1 < P.length; i++) { const n = Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) * 6); for (let k = 0; k <= n; k++) fn(...[0, 1].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * k / n)); } };

test("it draws, in numbers that are all numbers, inside its budget and on its own block", () => { assert.equal(added, 1); assert.equal(parts.length, 3, "one mesh, one picture, and the fence's bars");
  for (const p of parts) for (const k of ["positions", "normals", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.ok(parts.reduce((n, p) => n + p.positions.length / 9, 0) < 7000); assert.ok(parts.reduce((n, p) => n + (p.map ? p.map.width * p.map.height : 0), 0) <= 1024 * 512);
  for (const p of parts) for (let i = 0; i < p.positions.length; i += 3) { const [a, o] = back(p.positions[i], p.positions[i + 2]), y = p.positions[i + 1]; assert.ok(a > -12 && a < 104 && o > -41 && o < 20 && y > 32 && y < 49, `a corner at ${a.toFixed(1)}, ${o.toFixed(1)}, ${y.toFixed(1)}`); } });

test("the only words on it are the church's name and the school's", () => assert.deepEqual([...words].filter(w => !kits.has(w)).sort(), ["CATHOLIC PRIMARY SCHOOL", "Catholic Church", "St Brendan's"]));

test("it takes the place of three of the survey's outlines and one tree, and the three cars it leaves out are cars the town has", () => { assert.ok(mids.length > 8000); assert.equal(mids.filter(q => M.gone(...q)).length, 3); const t = ints(town.trees); let n = 0; for (let i = 0; i + 2 < t.length; i += 3) n += M.ownTree(t[i] / 4, t[i + 1] / 4); assert.equal(n, 1);
  const c = ints(town.cars), near = q => { for (let i = 0; i + 3 < c.length; i += 4) if (Math.hypot(c[i] / 4 - q[0], c[i + 1] / 4 - q[1]) < 0.3) return true; return false; }; assert.equal(T.tidyCars.length, 3); assert.ok(T.tidyCars.every(near), "town.json has moved them: put CARS right"); });

test("you can walk in between the piers, up the steps and to the church's doors", () => { const way = [[3.3, 13], [3.3, 7], [4.8, 4], [4.8, -0.8]]; along(way, (a, o) => assert.ok(!shut(a, o), `a wall at ${a.toFixed(2)}, ${o.toFixed(2)}`)); let was = null; along(way, (a, o) => { const [x, z] = M.on(a, o), y = Q.floor(x, z, groundAt(x, z)); if (was != null) assert.ok(Math.abs(y - was) < 0.24, `a jump of ${(y - was).toFixed(2)} at ${o.toFixed(2)}`); was = y; }); assert.ok(was > 36.8); for (const q of [[4.8, -1.5], [-2, -4], [12, -5], [10.5, -12], [15, -13], [40, -10], [65, -5], [80, 3], [92, -10]]) assert.ok(shut(...q), `${q} should be shut`); });

test("the wall, the fence and the gate close the school's front off, and the footpath's clear", () => { for (let a = 57; a < 102; a += 0.2) { let k = false; for (let o = 13; o > 5; o -= 0.1) k ||= shut(a, o); assert.ok(k, `you could walk in at ${a.toFixed(1)}`); } along([[-14, 12.9], [20, 12.6], [45, 12.8], [70, 12.6], [103, 12.2]], (a, o) => assert.ok(!shut(a, o), `a wall on the footpath at ${a.toFixed(1)}`)); });

test("the app loads it, both keep their name tags, the stand-in walls step aside, and nothing runs while you play", () => { assert.match(app, /"moorooka-st-brendans\.mjs\?v=\d+"/); assert.match(app, /own: true[^\n]*addr: "27 Hawtree Street"[^\n]*\n[^\n]*St Brendan's Church/); assert.match(app, /own: true[^\n]*addr: "17 Hawtree Street"[^\n]*St Brendan's School/); assert.doesNotMatch(app, /Moorooka Presbyterian/);
  for (const n of [7, 9, 11, 15, 17, 19, 21, 23, 25, 27, 29]) assert.match(app, new RegExp(`strip: true \\},  // ${n} Hawtree Street`)); assert.doesNotMatch(src, /addEventListener|setInterval|setTimeout|requestAnimationFrame|fetch\(|new Image|\.(png|jpe?g|webp)"/); });

test("it's drawn again only when the ground under it has changed, as when a computer gets its sharper ground, and it goes when it's told to", () => { const was = parts; Q.swapped(); assert.equal(parts, was); sharper = 0.2; Q.swapped(); assert.notEqual(parts, was); assert.equal(added, 1); sharper = 0; Q.remove(); assert.equal(added, 0); });
