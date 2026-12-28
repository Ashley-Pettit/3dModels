// Moorooka State School (town3d/moorooka-state-school.mjs): that it draws, fits its budget, takes the place of the right boxes, is fenced all along the street, and says nothing but its name.
// Run: node --test tools/test-inverloch-moorooka-state-school.mjs (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// a canvas that takes any drawing and only remembers the words: the shapes and the pictures' sizes are what's checked here
const words = new Set(), ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? s => ({ width: String(s).length * 5 }) : k === "fillText" ? s => words.add(String(s)) : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 8, height: 8, getContext() { return (ctx.canvas = this, ctx); } }) };
const file = f => new URL(`../${f}`, import.meta.url), app = readFileSync(file("app.html"), "utf8"), src = readFileSync(file("town3d/moorooka-state-school.mjs"), "utf8"), town = JSON.parse(readFileSync(file("town3d/moorooka/town.json"), "utf8"));
const { KIT } = await import("../town3d/moorooka-strip.mjs"), M = await import("../town3d/moorooka-state-school.mjs");
// the grounds, near enough: the survey's heights every so often along the street (X) and back from it (O)
const X = [-10, 0, 16, 38, 50, 62, 74, 98, 122], O = [-24, -16, -8, 0, 8, 16], H = [[41.8, 39.2, 38.3, 37.9, 34.8, 34.1, 34.2, 34.1, 33.6], [41.9, 39.7, 38.7, 37.9, 36, 34.4, 34.5, 34.1, 33.8], [41.7, 39.8, 38.8, 38, 37, 35.7, 34.4, 34.3, 34], [41.7, 39.8, 38.9, 38, 37.1, 36.1, 35.1, 34.7, 34.7], [42.1, 40.5, 39.3, 38, 37.1, 36.4, 35.6, 35.3, 35.4], [42.3, 41.4, 39.9, 38, 37, 36.3, 35.8, 35.8, 35.9]];
const back = (x, z) => { const a = x - M.F.l[0], b = z - M.F.l[1]; return [a * M.F.X[0] + b * M.F.X[1], a * M.F.n[0] + b * M.F.n[1]]; }, cell = (L, v) => { let i = 0; while (i < L.length - 2 && v > L[i + 1]) i++; return [i, Math.max(0, Math.min(1, (v - L[i]) / (L[i + 1] - L[i])))]; };
KIT.kit({ groundAt: () => 0 }); const kits = new Set(words);  // (the kit paints a parking sign of its own, used or not)
let sharper = 0; const groundAt = (x, z) => { const [a, o] = back(x, z), [i, u] = cell(X, a), [j, v] = cell(O, o); return (H[j][i] * (1 - u) + H[j][i + 1] * u) * (1 - v) + (H[j + 1][i] * (1 - u) + H[j + 1][i + 1] * u) * v + sharper; };
let parts = [], added = 0; const Q = M.install({}, { groundAt, addParts: p => (parts = p, added++, { remove() { added--; } }) }, { kit: KIT }), walls = []; Q.walls({ polygon: p => walls.push(p) });
const ints = b => { const u = Buffer.from(b, "base64"); return new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };
const mids = (() => { const B = ints(town.buildings), out = []; for (let i = 0; i < B.length;) { const n = B[i]; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += B[i + 7 + k * 2]; z += B[i + 8 + k * 2]; } if (n) out.push([x / n / 10, z / n / 10]); i += 7 + 2 * n; } return out; })();
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
const shut = (x, z) => { for (let i = 0; i < 12; i++) if (walls.some(P => inside(P, x + Math.cos(i / 2) * 0.3, z + Math.sin(i / 2) * 0.3))) return true; return false; }, along = (P, fn) => { for (let i = 0; i + 1 < P.length; i++) { const n = Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) * 5); for (let k = 0; k <= n; k++) fn(...[0, 1].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * k / n)); } };

test("it draws, in numbers that are all numbers, inside its budget and inside the school's corner of the street", () => { assert.equal(added, 1); assert.equal(parts.length, 3, "one mesh, one picture, and the fence's bars");
  for (const p of parts) for (const k of ["positions", "normals", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.ok(parts.reduce((n, p) => n + p.positions.length / 9, 0) < 7000); assert.ok(parts.reduce((n, p) => n + (p.map ? p.map.width * p.map.height : 0), 0) <= 1024 * 512);
  for (const p of parts) for (let i = 0; i < p.positions.length; i += 3) { const [a, o] = back(p.positions[i], p.positions[i + 2]), y = p.positions[i + 1]; assert.ok(a > -11 && a < 150 && o > -67 && o < 22 && y > 31 && y < 54, `a corner at ${a.toFixed(1)}, ${o.toFixed(1)}, ${y.toFixed(1)}`); } });

test("the only words on it are the school's name", () => assert.deepEqual([...words].filter(w => !kits.has(w)).sort(), ["Moorooka", "State School"]));

test("it takes the place of two of the survey's outlines, and no others", () => { assert.ok(mids.length > 8000); assert.equal(mids.filter(q => M.gone(...q)).length, 2); });

test("the fence runs from the neighbours' to the pool with both gates shut, and its bars stand on the ground", () => { along(M.FENCE, (x, o) => assert.ok(shut(...M.on(x, o)), `a gap at ${x.toFixed(1)}, ${o.toFixed(1)}`));
  const P = parts[2]; assert.ok(P.opacity < 1 && P.map); for (let i = 0; i < P.positions.length; i += 18) { const [x, y, z] = P.positions.slice(i, i + 3), h = y - groundAt(x, z); assert.ok(h > 0.02 && h < 0.4, `a panel ${h.toFixed(2)} m over the ground`); } });

test("the footpath's clear all the way round the corner, and so is the spot where Tom Price stands", () => { along([[-8, 12.4], [40, 14.9], [75, 16.6], [101, 17.7], [112, 18.2], [118.5, 14.6], [131, 1.2], [144, -12]].map(q => M.on(...q)), (x, z) => assert.ok(!shut(x, z), `a wall at ${back(x, z).map(v => v.toFixed(1))}`));
  const [, x, z] = app.match(/id: "price"[^\n]*?x: (-?[\d.]+), z: (-?[\d.]+)/).map(Number); assert.ok(!shut(x, z)); const [a, o] = back(x, z), i = M.FENCE.findIndex((p, k) => k && p[1] <= o && M.FENCE[k - 1][1] >= o && p[0] > 118); const p = M.FENCE[i - 1], q = M.FENCE[i]; assert.ok(a > p[0] + (q[0] - p[0]) * (o - p[1]) / (q[1] - p[1]) + 1, "he's outside the fence"); });

test("the app loads it, the school keeps its name tag, and nothing runs while you play", () => { assert.match(app, /"moorooka-state-school\.mjs\?v=\d+"/); assert.match(app, /own: true[^\n]*addr: "1 Sherley Street"/); assert.doesNotMatch(src, /addEventListener|setInterval|setTimeout|requestAnimationFrame|fetch\(|new Image|\.(png|jpe?g|webp)"/); });

test("it's drawn again only when the ground under it has changed, as when a computer gets its sharper ground, and it goes when it's told to", () => { const was = parts; Q.swapped(); assert.equal(parts, was); sharper = 0.2; Q.swapped(); assert.notEqual(parts, was); assert.equal(added, 1); sharper = 0; Q.remove(); assert.equal(added, 0); });
