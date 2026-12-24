// Moorooka's clean-up (town3d/moorooka-tidy.mjs): what it leaves out, and that no ground comes up through the paving. Moorooka's, but only names that start like this are run
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const noop = () => {}, pen = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === "measureText" ? () => ({ width: 10 }) : /Gradient$/.test(String(k)) ? () => ({ addColorStop: noop }) : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => { const c = { width: 0, height: 0 }; let g; c.getContext = () => g ??= Object.assign(pen(), { canvas: c }); return c; } };
const { TWICE, HOUSE, GROUNDS, PANELS, CARS, LAMPS, gone, ownFence, settle, deck, deckOn, install } = await import("../town3d/moorooka-tidy.mjs"), { KIT } = await import("../town3d/moorooka-strip.mjs");
const file = p => new URL("../" + p, import.meta.url), read = p => readFileSync(file(p), "utf8"), app = read("app.html"), town = JSON.parse(read("town3d/moorooka/town.json"));
const i16 = s => { const b = Buffer.from(s, "base64"); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - b.length % 2)); };
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };

// the model's ground, as it reads it: every second point of the survey's on a phone, every one on a computer
const HEIGHTS = (() => { const b = readFileSync(file("town3d/moorooka/height.png")), idat = []; let w, h, n; for (let i = 8; i < b.length;) { const l = b.readUInt32BE(i), k = b.toString("latin1", i + 4, i + 8), d = b.subarray(i + 8, i + 8 + l); if (k === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); n = { 2: 3, 6: 4 }[d[9]]; } if (k === "IDAT") idat.push(d); i += l + 12; }
  const raw = inflateSync(Buffer.concat(idat)), row = w * n, px = Buffer.alloc(row * h); for (let y = 0; y < h; y++) { const t = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const a = x >= n ? px[y * row + x - n] : 0, u = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0, p = a + u - c, [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - u), Math.abs(p - c)]; px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][t]; } }
  return { w, h, at: (r, c) => (px[(r * w + c) * n] * 256 + px[(r * w + c) * n + 1]) / town.meta.heightScale - town.meta.heightOffset }; })();
const land = step => { const { w, h, at } = HEIGHTS, [sx, sz] = town.meta.size, cx = sx / w, cz = sz / h, H = { dx: cx * step, dz: cz * step, xMin: -sx / 2 + cx / 2, zMin: -sz / 2 + cz / 2 }, nx = Math.floor((w - 1) / step) + 1, nz = Math.floor((h - 1) / step) + 1, on = (v, n) => Math.min(Math.max(v, 0), n - 1.0001);
  H.yAt = (x, z) => { const a = on((x - H.xMin) / H.dx, nx), b = on((z - H.zMin) / H.dz, nz), c = Math.floor(a), r = Math.floor(b), u = a - c, v = b - r, q = (i, j) => at(i * step, j * step); return u + v <= 1 ? q(r, c) + (q(r, c + 1) - q(r, c)) * u + (q(r + 1, c) - q(r, c)) * v : q(r + 1, c + 1) + (q(r + 1, c) - q(r + 1, c + 1)) * (1 - u) + (q(r, c + 1) - q(r + 1, c + 1)) * (1 - v); }; return H; };
const model = (h, sets = []) => ({ groundAt: h.yAt, lgDebug: () => ({ hf: h }), addParts: p => (sets.push(p), { remove: noop }) });
const PHONE = land(2), COMPUTER = land(1), GROUNDS2 = [["a phone's ground", PHONE], ["a computer's", COMPUTER]];
// spots all over a triangle: [x, y, z]
const spots = ([a, b, c], n = 8) => { const out = []; for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) out.push([0, 1, 2].map(k => (a[k] * (n - u - v) + b[k] * u + c[k] * v) / n)); return out; };

const B = i16(town.buildings), homes = []; for (let i = 0; i < B.length;) { const n = B[i], P = Array.from({ length: n }, (_, j) => [B[i + 7 + j * 2] / 10, B[i + 8 + j * 2] / 10]); homes.push({ P, at: [P.reduce((s, q) => s + q[0], 0) / n, P.reduce((s, q) => s + q[1], 0) / n] }); i += 7 + 2 * n; }

test("of each building the survey has twice, the first is left out and the second stays, however many times the town's built", () => {
  for (let go = 0; go < 3; go++) { const out = homes.map(h => gone(...h.at)), left = out.flatMap((g, i) => g ? [i] : []); assert.equal(left.length, TWICE.length + 1);
    const house = left.filter(i => Math.hypot(homes[i].at[0] - HOUSE[0], homes[i].at[1] - HOUSE[1]) < 0.3); assert.equal(house.length, 1, "the house drawn here instead");
    for (const i of left) if (i !== house[0]) { const a = homes[i], b = homes[i + 1]; assert.ok(!out[i + 1], `both of the two at ${a.at} are left out`); let n = 0, both = 0; const xs = a.P.map(p => p[0]), zs = a.P.map(p => p[1]); for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.5) for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.5) if (inside(a.P, x, z)) { n++; if (inside(b.P, x, z)) both++; } assert.ok(both > n * 0.95, `the next building isn't the same one as ${a.at}`); } }
});

test("back fences go from the sports grounds and nowhere else, and all of that's still in the survey", () => {
  const F = i16(town.fences), mids = []; for (let i = 0; i + 3 < F.length; i += 4) { const [a, b, c, d] = [F[i], F[i + 1], F[i + 2], F[i + 3]].map(v => v / 10); if (Math.hypot(a - c, b - d) >= 1) mids.push([(a + c) / 2, (b + d) / 2]); }
  assert.deepEqual(GROUNDS.map(g => mids.filter(m => inside(g.P, ...m)).length), [46, 35, 13, 6]); assert.equal(mids.filter(m => ownFence(...m)).length, 100 + PANELS.length);
});

test("the cars and street lights it hides are where it says: two in roundabouts, five in Beaudesert Road's lanes", () => {
  const C = i16(town.cars); for (const [x, z] of CARS) { let n = 0; for (let i = 0; i < C.length; i += 4) if (Math.abs(C[i] / 4 - x) < 0.13 && Math.abs(C[i + 1] / 4 - z) < 0.13) n++; assert.equal(n, 1, `no car at ${x}, ${z} any more`); }
  const off = (x, z) => { let d = 99; for (const r of town.roads) if (r[2] & 1 && r[0] === 0) for (let i = 0; i + 3 < r[5].length; i += 2) { const [a, b, c, e] = r[5].slice(i, i + 4).map(v => v / 10), l = (c - a) ** 2 + (e - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l)); d = Math.min(d, Math.hypot(x - a - (c - a) * t, z - b - (e - b) * t) - r[3] / 20); } return d; };
  for (const [x, z] of LAMPS) assert.ok(off(x, z) < -1, `the light at ${x}, ${z} isn't in the road`);
});

test("settle: nothing of the ground through a flat slab, wherever it lies, and one that's clear is given back as it is", () => {
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; let cut = 0;
  for (const [name, h] of GROUNDS2) for (const [x, z] of [[-353.6, 438.5], [-585, 1140], [-248, -566], [-563, 1081], [120, -300], [700, 420]]) { const at = [[-9, -6], [9, -6], [9, 6], [-9, 6]].map(([a, b]) => [x + a, h.yAt(x + a, z + b) + 0.05, z + b]);
    const part = { positions: new Float32Array(at.flat()), colors: new Float32Array(12).fill(0.5), indices: [0, 2, 1, 0, 3, 2], matrix: ID }, [q] = settle([part], { lgDebug: () => ({ hf: h }) }), I = q.indices; if (q !== part) cut++; let area = 0;
    for (let i = 0; i < I.length; i += 3) { const T = [0, 1, 2].map(k => [0, 1, 2].map(j => q.positions[I[i + k] * 3 + j])); area += Math.abs((T[1][0] - T[0][0]) * (T[2][2] - T[0][2]) - (T[2][0] - T[0][0]) * (T[1][2] - T[0][2])) / 2; for (const p of spots(T, 5)) assert.ok(p[1] > h.yAt(p[0], p[2]) + 0.018, `${name}, ${x}, ${z}: the ground's ${(h.yAt(p[0], p[2]) - p[1]).toFixed(3)} m over it`); }
    assert.ok(Math.abs(area - 216) < 0.5, `${area.toFixed(1)} m2 of it, not 216`); assert.equal(q.colors.length, q.positions.length); assert.ok(q.colors.every(v => Math.abs(v - 0.5) < 1e-6)); }
  assert.ok(cut >= 6, "hardly any needed it: is it the real ground?");
  const flat = { yAt: () => 5, dx: 10, dz: 10, xMin: 0, zMin: 0 }, clear = { positions: new Float32Array([2, 5.05, 2, 12, 5.05, 2, 2, 5.05, 12]), matrix: ID }; assert.equal(settle([clear], { lgDebug: () => ({ hf: flat }) })[0], clear);
});

test("what it draws: the concrete's clear of the ground under every canopy, it's one light piece, and you stand on what's drawn", () => {
  for (const [name, h] of GROUNDS2) { const sets = [], T = {}, q = install(T, model(h, sets), { kit: KIT }), tris = q.parts.reduce((s, p) => s + p.positions.length / 9, 0);
    assert.equal(q.parts.length, 1, "one thing to draw"); assert.ok(q.parts.every(p => p.positions.every(Number.isFinite))); assert.ok(tris < 2300, `${tris} triangles`);
    assert.equal(q.laid.length, 6); q.laid.forEach((L, i) => { assert.ok(L.length, `canopy ${i} isn't drawn`); for (const t of L) for (const p of spots(t)) { const up = p[1] - h.yAt(p[0], p[2]); assert.ok(up > 0.028 && up < 0.3, `${name}, canopy ${i}: ${up.toFixed(3)} m over the ground`); }
      for (const [a, b, c] of L) { const x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3; assert.ok(Math.abs(q.floor(x, z, h.yAt(x, z)) - (a[1] + b[1] + c[1]) / 3) < 0.002, "you'd stand somewhere else"); } });
    // the car parks lay three of them: those are left to them, whichever they are
    const L = q.laid[0][0], x = (L[0][0] + L[1][0] + L[2][0]) / 3, z = (L[0][2] + L[1][2] + L[2][2]) / 3, other = install({ pieces: [{ piece: "moorooka-lots.mjs", floor: (a, b, g) => Math.hypot(a - x, b - z) < 40 ? g + 0.05 : g }] }, model(h), { kit: KIT }); assert.equal(other.laid[0].length, 0); assert.ok(other.laid[5].length); }
});

test("Beaudesert Road at Rocklea: over the ground and the tracks, no higher than it needs, and every other bridge is left to the model", () => {
  const split = (E, t) => { const e = [E[0] / 10, E[1] / 10]; for (let n = 2; n < E.length; n += 2) { const [s, r, a, o] = E.slice(n - 2, n + 2).map(v => v / 10), l = Math.max(1, Math.ceil(Math.hypot(a - s, o - r) / t)); for (let c = 1; c <= l; c++) e.push(s + (a - s) * c / l, r + (o - r) * c / l); } return e; };
  let laid = 0; for (const [name, h] of GROUNDS2) for (const [p, r] of town.roads.entries()) if (r[2] & 1) { const b = split(r[5], r[0] <= 3 ? 6 : 5), n = b.length / 2, S = new Float32Array(n * 3), W = S.slice(), V = S.slice(), w = r[3] / 20;
    for (let k = 0; k < n; k++) { const i = Math.max(k - 1, 0), j = Math.min(k + 1, n - 1), ux = b[j * 2] - b[i * 2], uz = b[j * 2 + 1] - b[i * 2 + 1], l = Math.hypot(ux, uz) || 1; for (const [A, o] of [[S, w], [W, 0], [V, -w]]) A.set([b[k * 2] - uz / l * o, 3, b[k * 2 + 1] + ux / l * o], k * 3); }
    const deep = deck(p, S, W, V, null, h); if (!deep) { assert.ok([S, W, V].every(A => A.every((v, i) => i % 3 !== 1 || v === 3)), "another bridge was moved"); assert.equal(deckOn(p, W[3], W[5]), undefined); continue; }
    laid++; assert.equal(town.names[r[4]], "Beaudesert Road"); for (let k = 1; k + 2 < n; k++) for (const [A, C] of [[S, W], [W, V]]) for (const t of [[[A, k], [A, k + 1], [C, k + 1]], [[A, k], [C, k + 1], [C, k]]]) for (const q of spots(t.map(([a, i]) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]))) { const up = q[1] - h.yAt(q[0], q[2]); assert.ok(up > 0.025 && up < 1.3, `${name}: ${up.toFixed(2)} m over the ground at ${q[0].toFixed(0)}, ${q[2].toFixed(0)}`); assert.ok(up < deep, "its sides stop short of the ground"); assert.ok(Math.abs(deckOn(p, q[0], q[2]) - q[1]) < 0.002); }
    for (let k = 1; k < n; k++) assert.ok(Math.abs(W[k * 3 + 1] - W[k * 3 - 2]) < 0.25 * Math.hypot(W[k * 3] - W[k * 3 - 3], W[k * 3 + 2] - W[k * 3 - 1]), "a step in the road"); }
  assert.equal(laid, 4, "both ways, on both grounds");
});

test("the school's pool: a level concourse over the ground, and no way through the fence to the water", () => {
  const solids = [], q = install({}, model(PHONE), { kit: KIT }); q.walls({ polygon: P => solids.push(P) }); const X = [0.98611, 0.16602], at = (x, o) => [-248.2 + X[0] * x - X[1] * o, 171.4 + X[1] * x + X[0] * o], floor = (x, o) => { const p = at(x, o); return q.floor(...p, PHONE.yAt(...p)); };
  const y = floor(0, -12); for (let x = -15; x < 17.8; x += 1.5) for (let o = -14.5; o < 11.2; o += 1.5) { assert.ok(Math.abs(floor(x, o) - y) < 1e-9, "not level"); assert.ok(y > PHONE.yAt(...at(x, o)) + 0.03, "the ground's over it"); }
  // from every spot on the concourse outside the fence, half a metre at a time, to the pool
  const hit = (x, o) => { const p = at(x, o); return solids.some(P => inside(P, ...p) || P.some((a, i) => { const b = P[(i + 1) % P.length], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)); return Math.hypot(p[0] - a[0] - (b[0] - a[0]) * t, p[1] - a[1] - (b[1] - a[1]) * t) < 0.3; })); };
  const seen = new Set(["0,-24"]), go = [[0, -24]]; while (go.length) { const [i, j] = go.pop(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const k = a + "," + b; if (seen.has(k) || a < -31 || a > 38 || b < -29 || b > 22 || hit(a / 2, b / 2)) continue; seen.add(k); go.push([a, b]); } }
  assert.ok(seen.size > 300, `only ${seen.size} spots on the concourse`); assert.ok(![...seen].some(k => { const [a, b] = k.split(",").map(v => v / 2); return a > -6.4 && a < 18.3 && b > -7.4 && b < 3.6; }), "you can walk into the pool");
});

test("a bin on a drive stands on top of it, and on the lawn beside it on the ground", () => {
  const T = {}, h = PHONE; install(T, model(h), { kit: KIT }); const at = [[-9, -6], [9, -6], [9, 6], [-9, 6]].map(([a, b]) => [-353.6 + a, h.yAt(-353.6 + a, 438.5 + b) + 0.06, 438.5 + b]), slab = { positions: new Float32Array(at.flat()), indices: [0, 2, 1, 0, 3, 2] }, wall = { positions: new Float32Array([-360, h.yAt(-360, 430), 430, -350, h.yAt(-350, 430), 430, -350, 60, 430]) };
  T.settle([slab, wall], true); const up = (x, z) => globalThis.anStandY(x, z) - h.yAt(x, z); for (const [x, z] of [[-353.6, 438.5], [-360, 434], [-346, 443]]) assert.ok(up(x, z) > 0.018 && up(x, z) < 0.4, `${up(x, z).toFixed(3)} m over the ground`); assert.equal(up(-353.6, 446), 0); assert.equal(up(-355, 430.01), 0);
});

test("every bin and letterbox that stands in a parked car has somewhere to go, and looking changes nothing", () => {
  const was = readFileSync(file("town3d/moorooka/yards.bin")), out = execFileSync("python3", [fileURLToPath(file("tools/moorooka/tidy_things.py"))], { encoding: "utf8" }); assert.match(out, /^\d+ stand in a parked car; \d+ could move, [\d.]+ m at most; 0 left\s*$/); assert.ok(was.equals(readFileSync(file("town3d/moorooka/yards.bin"))));
});

test("a computer's sharper ground: drawn again on it, and left alone when nothing moved", () => {
  let up = 0, n = 0; const m = { groundAt: () => 8 + up, addParts: () => (n++, { remove: noop }) }, T = {}, q = install(T, m, { kit: KIT }), was = q.floor(-236, 160, 0); q.swapped(); assert.equal(n, 1); up = 0.25; q.swapped(); assert.equal(n, 2); assert.ok(Math.abs(q.floor(-236, 160, 0) - was - 0.25) < 1e-6);
});

test("the app and the model ask it: last of the pieces, its settle and deck wired in, and the model's three changes are in or could go in", () => {
  const list = app.slice(app.indexOf("const MOO_PIECES = ["), app.indexOf("];", app.indexOf("const MOO_PIECES = ["))), names = [...list.matchAll(/^\s*"(moorooka-[\w-]+\.mjs)\?v=\d+"/gm)].map(m => m[1]); assert.equal(names.at(-1), "moorooka-tidy.mjs", "it looks at what the others have laid, so it goes last");
  assert.match(app, /globalThis\.anDeck = ownMoo\.find\(a => a\.deck\)\?\.deck \|\| null/); assert.match(app, /T\.deckOn\?\.\(B\.i, x, z\)/); assert.equal(app.match(/T\.settle\?\.\(/g).length, 2); assert.match(app, /T\.settle\?\.\(out, true\)/); assert.match(app, /\.\.\.\(T\.hideLights \|\| \[\]\)/); assert.match(app, /\.\.\.\(T\.tidyCars \|\| \[\]\)/);
  const tool = read("tools/moorooka/tidy_model.py"), s = read("town3d/moorooka/moorooka-model.js"), text = n => tool.match(new RegExp(`^${n} = "(.*)"$`, "m"))[1]; assert.equal(s.split(text("LOOP")).length, 2, "the model's bridges have changed: put tidy_model.py right"); if (s.includes("anDeck")) assert.ok(s.includes("anB||n.quad(") && s.includes("$(9225791)") && s.includes("globalThis.anStandY(f,u)")); else for (const n of ["WALL", "YARD"]) assert.equal(s.split(text(n)).length, 2, n);
});
