// No green lines across the roads in Inverloch: asphalt in the ground pictures under every street, corner pieces that run into each other and follow their streets, and a strip in a join with a step in it
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { installKerbs, makeKerbs, unpack } from "../town3d/inverloch-kerbs.mjs";

const read = f => readFileSync(new URL("../" + f, import.meta.url)), text = f => read(f).toString("utf8"), index = JSON.parse(text("town3d/inverloch-surface/index.json")), plan = JSON.parse(text("town3d/inverloch-kerbs-plan.json"));
const model = text("town3d/inverloch-model-v78-13cee243.js"), area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0);
const inside = (r, x, z) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [c, d] = r[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) k = !k; } return k; };

test("the ground pictures have had their asphalt put back since anything else painted them", () => {
  const made = createHash("sha256"); for (const n of index.tiles) made.update(read(`town3d/inverloch-surface/${n}.webp`)); assert.equal(made.digest("hex").slice(0, 12), index.made, "the list is of these pictures");
  assert.equal(index.under, index.made, "run python3 tools/ground/inverloch/under_streets.py --write, or the lawns show through the joins in the road");
});

test("corner pieces next to each other overlap, so no line of lawn is left between them", () => {
  const { corners } = unpack(plan), R = corners.map(c => Array.from({ length: c.p.length / 2 }, (_, i) => [c.p[i * 2], c.p[i * 2 + 1]])); let pairs = 0, apart = [];
  const far = (r, x, z) => r.reduce((m, [a, b], i) => { const [c, d] = r[(i + 1) % r.length], u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.min(m, Math.hypot(a + u * t - x, b + v * t - z)); }, Infinity);
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { if (Math.hypot(corners[i].x - corners[j].x, corners[i].z - corners[j].z) > 30) continue; const near = R[i].filter(p => far(R[j], ...p) < .1 || inside(R[j], ...p)); if (near.length < 3) continue; pairs++; if (!R[i].some(p => inside(R[j], ...p)) && !R[j].some(p => inside(R[i], ...p))) apart.push([i, j, R[i][0]]); }
  assert.ok(pairs >= 7, `${pairs} pairs`); assert.deepEqual(apart, []); for (const r of R) assert.ok(area(r) > 0, "each goes round with its inside on the left, which is how its strips know which way to face");
});

// a town that's flat, but for streets that rise and dip 6 cm every few metres
const bump = (x, z) => 5.22 + .06 * Math.abs(Math.sin((x + z) * 1.1));
test("a corner's edge goes up and down with the street it goes in under", () => {
  const { corners } = unpack(plan), get = road => makeKerbs(plan, { road, ground: () => 5 }).cornerParts(), level = get(() => 5.22), P = get(bump); assert.ok(level.length > 9 * 12000 && level.length < 9 * 12600, "no more to draw where the street's level"); assert.ok(P.length > level.length * 1.3);
  const spots = new Map(); for (let i = 0; i < P.length; i += 3) spots.set(`${P[i].toFixed(2)},${P[i + 2].toFixed(2)}`, P[i + 1]);
  // along each corner's edges under a street: never more than 2 cm over it or under it, going from spot to spot
  let edges = 0, bent = 0, worst = 0; for (const c of corners) for (let i = 0, n = c.marks.length; i < n; i++) { const j = (i + 1) % n; if (c.marks[i] !== "s" || c.marks[j] !== "s") continue; const [ax, az, bx, bz] = [c.p[i * 2], c.p[i * 2 + 1], c.p[j * 2], c.p[j * 2 + 1]], m = Math.round(Math.hypot(bx - ax, bz - az) / .8); if (m < 2) continue; edges++;
    const at = Array.from({ length: m + 1 }, (_, k) => { const x = ax + (bx - ax) * k / m, z = az + (bz - az) * k / m; return { k, up: bump(x, z) - 5, y: k && k < m ? spots.get(`${Math.fround(x).toFixed(2)},${Math.fround(z).toFixed(2)}`) : bump(x, z) - 5 }; }), has = at.filter(q => q.y != null); bent += has.length > 2;
    for (const q of at) { const b = has.find(o => o.k >= q.k), a = has.findLast(o => o.k <= q.k), y = b.k > a.k ? a.y + (b.y - a.y) * (q.k - a.k) / (b.k - a.k) : a.y; worst = Math.max(worst, Math.abs(y - q.up)); } }
  assert.ok(edges > 300 && bent > edges * .5, `${bent} of ${edges} bend`); assert.ok(worst < .021, `${(worst * 100).toFixed(1)} cm`);
  let up = 0, down = 0; for (let t = 0; t < P.length; t += 9) { const y = (P[t + 5] - P[t + 2]) * (P[t + 6] - P[t]) - (P[t + 3] - P[t]) * (P[t + 8] - P[t + 2]); if (y >= 0) up += y / 2; else down -= y / 2; } assert.ok(up > 8000 && down < .02, `${up} m2 facing up, ${down} down`);  // (they're drawn from above only)
});

test("a corner is lit as if it were flat and drawn from above only, so a splinter of one is never a black line", () => {
  const made = [], k = installKerbs({ pair: { quality: "medium" } }, { groundAt: () => 5, roadSurfaceAt: bump, addParts: l => made.push(...l) }, plan), out = k.finish([.06, .07, .08]), part = made.filter(p => p.wetAsphalt && p.positions.length === out.corners * 9); assert.equal(part.length, 1);
  assert.ok(!part[0].doubleSide); assert.equal(part[0].normals.length, part[0].positions.length); assert.ok(part[0].normals.every((v, i) => v === (i % 3 === 1 ? 1 : 0)));
});

test("the model stands a strip in every join between two streets that isn't level, in a mesh of its own", () => {
  assert.equal(model.split("/*anSeam1*/").length, 2); const cut = (name, args) => { const i = model.indexOf(`function ${name}(`); assert.ok(i > 0); let d = 0, k = model.indexOf("{", i); for (let j = k; ; j++) { if (model[j] === "{") d++; else if (model[j] === "}" && !--d) return Function(...args, model.slice(k + 1, j)); } };
  const anSeam = cut("anSeam", ["N", "K", "C", "c", "g"]), F = (...a) => Float64Array.from(a);
  // a street 5 m wide along x at .3 m, and a lane that comes up to it from the south (z over 0) at .2 m, already cut off at its edge
  const street = { corners: [F(-10, .3, 0), F(10, .3, 0), F(-10, .3, -5)], c: [1, 0, 0], g: 1, minX: -10, maxX: 10, minZ: -5, maxZ: 0 }, lane = z => [[F(-2, z, 0), F(2, z, 0), F(0, z, 6)]];
  const near = () => { const s = { ...street }; return [[s], [s]]; }, K = {}; anSeam(lane(.2), K, near(), [0, 1, 0], 1);  // (it's in both of the squares looked in, and gets one strip)
  assert.equal(K.anSeams.length, 1); const [P, Q, colour] = K.anSeams[0]; assert.deepEqual(colour, [1, 0, 0], "in the higher one's colour"); assert.ok(Math.abs(Math.hypot(P[0] - Q[0], P[2] - Q[2]) - 4) < 1e-6, "as long as the join");
  const faces = ([A, B]) => { const ex = B[0] - A[0], ez = B[2] - A[2]; return [-ez, ex]; }; assert.ok(faces(K.anSeams[0])[1] > 0, "seen from the lane, which is lower");
  const L = {}; anSeam(lane(.4), L, near(), [0, 1, 0], 1); assert.ok(faces(L.anSeams[0])[1] < 0, "from the street, when the lane's the higher"); assert.deepEqual(L.anSeams[0][2], [0, 1, 0]);
  const M = {}; anSeam(lane(.31), M, near(), [0, 1, 0], 1); assert.equal(M.anSeams.length, 0, "not for a centimetre"); const N = {}; anSeam(lane(.2), N, near(), [0, 1, 0], 0); assert.equal(N.anSeams.length, 0, "nor for a path");
  assert.match(model, /\]\);anSeam\(\w+,this,\w+,\w+,\w+\);const \w+=\{corners:/, "asked for every piece laid, not only the ones cut to fit"); assert.match(model, /name="road-seams"/); assert.match(model, /const N=o\.vertexCount\*3;/, "after what says how high the road is"); });
