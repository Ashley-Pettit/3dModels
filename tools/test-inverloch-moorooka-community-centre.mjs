// Moorooka Community Centre (town3d/moorooka-community-centre.mjs): that it draws, fits its budget, takes the place of the right boxes, and can be walked round.
// Run: node --test tools/test-inverloch-moorooka-community-centre.mjs (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// a canvas that takes any drawing and does nothing with it: the shapes and the pictures' sizes are what's checked here
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? s => ({ width: String(s).length * 5 }) : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 8, height: 8, getContext() { return (ctx.canvas = this, ctx); } }) };
const file = f => new URL(`../${f}`, import.meta.url), app = readFileSync(file("app.html"), "utf8"), src = readFileSync(file("town3d/moorooka-community-centre.mjs"), "utf8"), town = JSON.parse(readFileSync(file("town3d/moorooka/town.json"), "utf8"));
const { KIT } = await import("../town3d/moorooka-strip.mjs"), M = await import("../town3d/moorooka-community-centre.mjs");
// the lot's ground, near enough: it falls to the street and to the west (the survey's, to within 0.4 m)
let sharper = 0;
const back = (x, z) => { const a = x - M.F.l[0], b = z - M.F.l[1]; return [a * M.F.X[0] + b * M.F.X[1], a * M.F.n[0] + b * M.F.n[1]]; }, groundAt = (x, z) => { const [a, o] = back(x, z); return 31.566 - 0.0683 * a - 0.0319 * o + sharper; };
let parts = [], added = 0; const Q = M.install({}, { groundAt, addParts: p => (parts = p, added++, { remove() { added--; } }) }, { kit: KIT }), walls = []; Q.walls({ polygon: p => walls.push(p) });
const ints = b => { const u = Buffer.from(b, "base64"); return new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };
const mids = (() => { const B = ints(town.buildings), out = []; for (let i = 0; i < B.length;) { const n = B[i]; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += B[i + 7 + k * 2]; z += B[i + 8 + k * 2]; } if (n) out.push([x / n / 10, z / n / 10]); i += 7 + 2 * n; } return out; })();

test("it draws, in numbers that are all numbers, inside its budget", () => { assert.equal(added, 1); assert.equal(parts.length, 2, "one mesh and one picture");
  for (const p of parts) for (const k of ["positions", "normals", "colors", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.ok(parts.reduce((n, p) => n + p.positions.length / 9, 0) < 7000); for (const p of parts) if (p.map) assert.ok(p.map.width * p.map.height <= 1024 * 512, `${p.map.width} x ${p.map.height}`);
  for (const p of parts) for (let i = 0; i < p.positions.length; i += 3) assert.ok(Math.hypot(p.positions[i] + 494, p.positions[i + 2] - 102) < 42 && p.positions[i + 1] > 26 && p.positions[i + 1] < 41, "a corner far from the place"); });

test("it takes the place of three of the survey's boxes and two of its trees, and no others", () => { assert.equal(mids.filter(q => M.gone(...q)).length, 3); const T = ints(town.trees); let n = 0; for (let i = 0; i + 2 < T.length; i += 3) n += M.ownTree(T[i] / 4, T[i + 1] / 4); assert.equal(n, 2); });

test("the stairs, the landing and the ramp go up and down without a jump", () => { const y = (x, o) => { const [a, b] = M.on(x, o); return Q.floor(a, b, groundAt(a, b)); }, climb = P => { let was = y(...P[0]), top = was; for (let i = 0; i + 1 < P.length; i++) for (let k = 1; k <= 40; k++) { const q = [0, 1].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * k / 40), h = y(...q); assert.ok(Math.abs(h - was) < 0.24, `a step of ${(h - was).toFixed(2)} at ${q.map(v => v.toFixed(2))}`); was = h; top = Math.max(top, h); } return top; };
  assert.ok(climb([[13.4, -13], [13.4, -18.5], [11.5, -18.5]]) > 32.9, "up to the doors"); assert.ok(climb([[-4, 1.1], [3.5, 1.1], [6.8, 1.1], [6.8, 4]]) > 31.6, "along the ramp"); assert.equal(Q.floor(0, 0, 12), 12, "nothing anywhere else"); });

test("you can walk in off the street on both drives, and not through the walls", () => { const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
  const shut = (x, o) => { for (let i = 0; i < 12; i++) { const [a, b] = M.on(x + Math.cos(i / 2) * 0.3, o + Math.sin(i / 2) * 0.3); if (walls.some(P => inside(P, a, b))) return true; } return false; }, way = P => { for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k <= 60; k++) { const q = [0, 1].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * k / 60); assert.ok(!shut(...q), `a wall at ${q.map(v => v.toFixed(2))}`); } };
  assert.ok(walls.every(P => P.length > 2 && P.flat().every(Number.isFinite))); way([[24, 12], [24, 0], [15, -2], [13.4, -13], [13.4, -18.2], [11.8, -18.2]]); way([[-4, 12], [-4, -4], [-1.4, -5.5], [-1.4, -20]]); way([[-4, 1.1], [3.2, 1.1], [6.8, 1.1], [6.8, 4.4]]);
  for (const q of [[7, -2], [16, -25], [0, -25], [26, -20], [31, -8], [4, 5.2], [16, 5.2], [6.8, 5.2]]) assert.ok(shut(...q), `${q} should be shut`); });

test("the app loads it, the hall keeps its name tag, the stand-in wall steps aside, and nothing runs while you play", () => { assert.match(app, /"moorooka-community-centre\.mjs\?v=\d+"/); assert.match(app, /own: true[^\n]*addr: "40 Gainsborough Street"/); assert.match(app, /N: \[-464\.59, 90\.89\], S: \[-516\.41, 81\.64\][^\n]*strip: true/);
  assert.doesNotMatch(src, /addEventListener|setInterval|setTimeout|requestAnimationFrame|fetch\(|new Image|\.(png|jpe?g|webp)"/); });

test("it's drawn again only when the ground under it has changed, as when a computer gets its sharper ground, and it goes when it's told to", () => { const was = parts; Q.swapped(); assert.equal(parts, was); sharper = 0.2; Q.swapped(); assert.notEqual(parts, was); assert.equal(added, 1, "the old one's gone"); assert.ok(Math.min(...parts[0].positions.filter((v, i) => i % 3 === 1)) > Math.min(...was[0].positions.filter((v, i) => i % 3 === 1)) + 0.1); sharper = 0; Q.remove(); assert.equal(added, 0); });
