// The plane you can fly, painted as a scenic flights one (Ash, 29 December 2026: "Let's go with a scenic flights plane instead"): the name where you'd read it, the right way round, and the golden and
// police planes as they were. test-inverloch-no-flicker.mjs looks for surfaces that share a spot.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fights } from "./flicker/planes.mjs";
const app = fs.readFileSync(new URL("../app.html", import.meta.url), "utf8"), L = app.split("\n"), find = re => { const i = L.findIndex(l => re.test(l)); assert.ok(i >= 0, String(re)); return i; }, end = i => { let k = i + 1; while (L[k] !== "  }") k++; return k; };
const { townPlaneParts, townWord, TOWN_DOTS } = Function([...L.slice(find(/^  const TOWN_DOTS = /), find(/^  function townHeliParts\(/)).filter(l => !/^  \/\//.test(l)), ...L.slice(find(/^  function townPlaneParts\(/), end(find(/^  function townPlaneParts\(/)) + 1)].join("\n") + "\nreturn { townPlaneParts, townWord, TOWN_DOTS };")();
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), INK = lin("#0b5c80"), box = p => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p[i]); hi[i % 3] = Math.max(hi[i % 3], p[i]); } return [...lo, ...hi]; };
// the pieces of the words: every triangle in their colour, with the way it faces
const words = P => { const { positions: p, normals: n, colors: c } = P[0], out = []; for (let i = 0; i < p.length; i += 9) if ([0, 1, 2].every(q => Math.abs(c[i + q] - INK[q]) < .001)) out.push({ n: [n[i], n[i + 1], n[i + 2]], p: [0, 3, 6].map(k => [p[i + k], p[i + k + 1], p[i + k + 2]]) }); return out; };

test("a word is its dots and nothing else, whichever row it's split at", () => { for (const split of [9, 6]) for (const w of ["SCENIC FLIGHTS", "SURF RESCUE"]) { const dots = new Set(); for (const [c, r, n, h] of townWord(w, split)) for (let i = 0; i < n; i++) for (let j = 0; j < h; j++) { const k = `${c + i},${r + j}`; assert.ok(!dots.has(k), `${k} twice`); dots.add(k); if (split === 6) assert.ok(r + h <= 6 || r === 6); }
  const want = [...w].flatMap((ch, k) => TOWN_DOTS[ch].flatMap(([r, c, n]) => Array.from({ length: n }, (_, i) => `${k * 6 + c + i},${r}`))); assert.equal(dots.size, want.length); assert.ok(want.every(k => dots.has(k)), w); } });

test("SCENIC FLIGHTS is on both sides, on top of the wing and under it, each the right way round", () => {
  // (looked at from where you'd read it: right is across the way you look and up. FLIGHTS ends in S and starts with F, so its first letters have an upright at their left edge and its last don't)
  const W = words(townPlaneParts()); for (const [name, look, up, zone] of [["left", [-1, 0, 0], [0, 1, 0]], ["right", [1, 0, 0], [0, 1, 0]], ["top, from behind", [0, -1, 0], [0, 0, 1]], ["under, from in front", [0, 1, 0], [0, 0, 1]]]) {
    const T = W.filter(t => t.n[0] * look[0] + t.n[1] * look[1] + t.n[2] * look[2] < -.9), right = [look[1] * up[2] - look[2] * up[1], look[2] * up[0] - look[0] * up[2], look[0] * up[1] - look[1] * up[0]], u = q => right[0] * q[0] + right[1] * q[1] + right[2] * q[2], v = q => up[0] * q[0] + up[1] * q[1] + up[2] * q[2];
    assert.ok(T.length > 80, `${name}: ${T.length}`); const all = T.flatMap(t => t.p), U = all.map(u), V = all.map(v), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), dot = (v1 - v0) / 7;
    // (the first letter, S: its top row starts one dot in, and its last row ends one dot short of its right edge. Backwards, or upside down, that's the other way about)
    const row = r => T.filter(t => { const m = (v(t.p[0]) + v(t.p[1]) + v(t.p[2])) / 3; return m < v1 - r * dot && m > v1 - (r + 1) * dot; }).flatMap(t => t.p.map(u)).filter(q => q < u0 + dot * 5.01); const first = row(0), last = row(6);
    assert.ok(Math.abs(Math.min(...first) - u0 - dot) < dot * .3, `${name}: its top row starts ${((Math.min(...first) - u0) / dot).toFixed(1)} dots in`); assert.ok(Math.abs(Math.min(...last) - u0) < dot * .3 && Math.abs(Math.max(...last) - u0 - 4 * dot) < dot * .3, `${name}: its last row`); } });

test("Inverloch's say INVERLOCH on top of the wing, one word right across it, read from behind, and nothing else is different", () => {
  const I = townPlaneParts(undefined, false, { wing: "INVERLOCH" }), T = townPlaneParts(), G = townPlaneParts("gold", false, { wing: "INVERLOCH" }), top = P => words(P).filter(t => t.n[1] > .9), rest = P => words(P).filter(t => t.n[1] <= .9);
  assert.deepEqual(rest(I), rest(T), "SCENIC FLIGHTS stays on the sides and underneath"); assert.deepEqual(I.slice(1), T.slice(1)); assert.deepEqual(G[0].positions, I[0].positions, "and on the golden one"); assert.deepEqual(fights(I), fights(T)); assert.deepEqual(townPlaneParts("#16296e", false, { wing: "INVERLOCH" }), townPlaneParts("#16296e"), "not the police's");
  // every dot of the word, and no other, from where the pilot's camera is: across is -x, down is -z
  const q = top(I).flatMap(t => t.p), x1 = Math.max(...q.map(p => p[0])), z1 = Math.max(...q.map(p => p[2])), n = "INVERLOCH".length * 6 - 1, X = .145, Z = .1, on = new Set(); assert.ok(Math.abs(x1 + Math.min(...q.map(p => p[0])) - 0) < .3 && x1 < 4.3 && Math.min(...q.map(p => p[0])) > -4.3 && Math.min(...q.map(p => p[2])) > -.18, "between the bands at the tips, clear of the flaps");
  const left = n * X / 2, inside = (px, pz) => top(I).some(({ p: [a, b, c] }) => { const s = (u, v) => (v[0] - u[0]) * (pz - u[2]) - (v[2] - u[2]) * (px - u[0]), k = [s(a, b), s(b, c), s(c, a)]; return k.every(v => v >= 0) || k.every(v => v <= 0); }); for (let c = 0; c < n; c++) for (let r = 0; r < 7; r++) if (inside(left - (c + .4) * X, .6 - (r + .45) * Z)) on.add(`${c},${r}`);
  const want = [..."INVERLOCH"].flatMap((ch, k) => TOWN_DOTS[ch].flatMap(([r, c, m]) => Array.from({ length: m }, (_, i) => `${k * 6 + c + i},${r}`))); assert.deepEqual([...on].sort(), want.sort());
  assert.match(app, /const townWing = T => T\.cfg\?\.place === "inv" \? \{ wing: "INVERLOCH" \} : null;/); assert.equal(app.split("false, townWing(T))").length, 4, "yours, a friend's, and a friend's golden one"); });

test("the golden plane and the police's have none of it, and it's still the size it was", () => {
  const G = townPlaneParts("#e2ad1c"), T = townPlaneParts(), count = P => P.reduce((n, p) => n + p.positions.length / 9, 0); for (const c of ["#e2ad1c", "#16296e", "#c8322b"]) assert.equal(words(townPlaneParts(c)).length, 0, c);
  assert.equal(T.length, G.length); box(T[0].positions).forEach((v, i) => assert.ok(Math.abs(v - box(G[0].positions)[i]) < .03, `side ${i}: ${v}`)); assert.deepEqual(T.slice(1), G.slice(1)); assert.ok(count(T) < 2000, `${count(T)} triangles`); for (const p of T) for (const a of [p.positions, p.normals, p.colors]) assert.ok(a.every(Number.isFinite)); });

test("Inverloch's golden one is the scenic flights plane in gold: the same shape to the last corner, and gold where that's white", () => { const G = townPlaneParts("gold"), T = townPlaneParts(); assert.deepEqual(G[0].positions, T[0].positions); assert.deepEqual(G.slice(1), T.slice(1)); assert.ok(G[0].colors.every(Number.isFinite));
  const at = (P, h) => { let n = 0; const c = lin(h); for (let i = 0; i < P[0].colors.length; i += 3) if (c.every((v, q) => Math.abs(v - P[0].colors[i + q]) < .001)) n++; return n; }; assert.equal(at(G, "#f3f3ee"), 0); assert.equal(at(G, "#e6ad1e"), at(T, "#f3f3ee")); assert.equal(app.split('T.cfg?.place === "inv" ? "gold" : "#e2ad1c"').length, 3); });

test("New to check shows it in every town, from where the plane was looked at before", () => { for (const k of ["INV_NEW", "LOGAN_NEW", "MOO_NEW"]) { const M = app.slice(app.indexOf(`const ${k} = [`)), at = n => M.match(new RegExp(`\\["${n}", "[^"]*", (.*?)\\]`))[1]; assert.equal(at("The plane's a scenic flights one"), at("The plane has more to look at"), k); } });
