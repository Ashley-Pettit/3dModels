// The homes in the village off Ullathornes Road, and their drives (tools/inverloch/village_homes.py): node --test tools/test-inverloch-village-homes.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { layJoins } from "../town3d/inverloch-driveways.mjs";

const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), T = JSON.parse(text("town3d/town.json")), plan = JSON.parse(text("town3d/inverloch-driveways.json")), app = text("app.html"), tool = text("tools/inverloch/village_homes.py");
const raw = Buffer.from(T.houses, "base64"), H = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), N = H.length / 10;
const all = Array.from({ length: N }, (_, n) => { const [x, z, w, d, t, shed, storeys, roof] = H.subarray(n * 10, n * 10 + 10), a = t / 10 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x / 4 + u * c + v * s, z / 4 - u * s + v * c]; return { n, x: x / 4, z: z / 4, w: w / 10, d: d / 10, shed, storeys, roof, at, ring: [at(-w / 20, -d / 20), at(w / 20, -d / 20), at(w / 20, d / 20), at(-w / 20, d / 20)] }; });
// its number is on the end of the list, or one of the old ones it took over
const old = JSON.parse(/^OLD = (\[\[.*\]\])$/m.exec(tool)[1]).map(o => o[0]), village = all.filter(h => h.n >= 6308 && h.n < 6308 + 38 || old.includes(h.n));
const line = (p, r) => { let m = Infinity; for (let i = 0; i + 3 < r.length; i += 2) { const [ax, az, bx, bz] = [r[i], r[i + 1], r[i + 2], r[i + 3]].map(v => v / 10), u = bx - ax, v = bz - az, t = Math.max(0, Math.min(1, ((p[0] - ax) * u + (p[1] - az) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(ax + u * t - p[0], az + v * t - p[1])); } return m; };
const streets = T.roads.filter(r => r[0] <= 4 && r[5].some((v, i) => !(i % 2) && v > -19000 && v < -16500 && r[5][i + 1] > -5600 && r[5][i + 1] < -4000)), edge = p => Math.min(...streets.map(r => line(p, r[5]) - r[3] / 20));
const round = h => { const P = []; for (let i = 0; i < 4; i++) { const [a, b] = [h.ring[i], h.ring[(i + 1) % 4]]; for (let k = 0; k < 24; k++) P.push([a[0] + (b[0] - a[0]) * k / 24, a[1] + (b[1] - a[1]) * k / 24]); } return P; };
const within = (h, [x, z], more = 0) => { const [a, b, , d] = h.ring, u = [(b[0] - a[0]) / h.w, (b[1] - a[1]) / h.w], v = [(d[0] - a[0]) / h.d, (d[1] - a[1]) / h.d], p = (x - a[0]) * u[0] + (z - a[1]) * u[1], q = (x - a[0]) * v[0] + (z - a[1]) * v[1]; return p > -more && p < h.w + more && q > -more && q < h.d + more; };
// the model's own dice, thrown for each house by where it is in the list, say which get a verandah
const dice = i => { let t = i >>> 0; return () => { t = t + 1831565813 >>> 0; let e = t; e = Math.imul(e ^ e >>> 15, e | 1); e ^= e + Math.imul(e ^ e >>> 7, e | 61); return ((e ^ e >>> 14) >>> 0) / 4294967296; }; };
const verandah = h => { const u = dice(h.n * 10 * 7919 + 17); if (h.roof === 2) u(); u(); const c = Math.max(2, Math.floor(h.w / 3.2)), door = Math.floor(u() * c); for (let i = 0; i < c; i++) if (i !== door) u(); for (let i = 0; i < Math.max(1, Math.floor(h.w / 3.8)) + 2 * Math.max(1, Math.floor(h.d / 4.2)); i++) u(); return u() < .36; };

test("49 homes, none on another, and none too near a street, its verandah included", () => {
  assert.equal(T.counts.houses, N); assert.equal(village.length, 49); assert.ok(village.every(h => !h.shed && h.storeys === 1 && h.x > -1880 && h.x < -1670 && h.z > -545 && h.z < -420));
  for (const h of village) { for (const p of round(h)) assert.ok(edge(p) > 1, `number ${h.n} is ${edge(p).toFixed(2)} m from a street`); for (const o of all) if (o !== h && Math.hypot(o.x - h.x, o.z - h.z) < 40) assert.ok(!round(o).some(p => within(h, p)) && !round(h).some(p => within(o, p)), `${h.n} is on ${o.n}`);
    if (verandah(h)) for (let u = -.5; u <= .5; u += .1) assert.ok(edge(h.at(u * h.w, h.d / 2 + 1.9)) > .4, `number ${h.n}'s verandah is over the kerb`); }
  assert.ok(village.some(verandah));
});

test("each drive goes from a front to a street, off everybody else's home, and a drive on a slope is one even sheet", () => {
  assert.equal(plan.village.length, 41); for (const [colour, high, A, B] of plan.village) { assert.equal(colour.length, 3); assert.ok(high >= 3 && A.length === 4 && B.length === 4); const m = P => [(P[0] + P[2]) / 200, (P[1] + P[3]) / 200], [a, b] = [m(A), m(B)], home = village.filter(h => within(h, a, .05)); assert.equal(home.length, 1, `at ${a}`);
    assert.ok(Math.abs(edge(b)) < .8, `${edge(b).toFixed(2)} m short of a street at ${b}`); for (let t = 0; t <= 1; t += .1) for (const h of all) if (h !== home[0]) assert.ok(!within(h, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], .8), `${b} goes over ${h.n}`); }
  const ground = (x, z) => 20 + x * .01 + z * .02, road = (x, z) => edge([x, z]) < 0 ? ground(x, z) + .22 : null, { tiles } = layJoins({ village: plan.village }, { road, ground }); assert.ok(tiles.length); for (const t of tiles) assert.ok(t.pos.every(Number.isFinite) && t.idx.length > 1000);
});

test("the trees on their spots are left out, only in this town, and the other tools keep the drives", () => {
  const row = app.split("\n").filter(l => l.includes("// the village off Ullathornes Road")); assert.equal(row.length, 1); assert.match(row[0], /^\s*if \(inv\) for \(const \[lat, lon\] of \[\[/); const P = JSON.parse(/ of (\[\[.*?\]\])\)/.exec(row[0])[1]).map(([lat, lon]) => [(lon - 145.73) * 87072, -(lat + 38.637) * 111008.5]); assert.ok(P.length > 20);
  const t = Buffer.from(T.trees, "base64"), Q = new Int16Array(t.buffer.slice(t.byteOffset, t.byteOffset + t.length)); for (let i = 0; i < Q.length; i += 3) { const p = [Q[i] / 4, Q[i + 1] / 4]; if (village.some(h => Math.abs(h.x - p[0]) < 20 && Math.abs(h.z - p[1]) < 20 && within(h, p, .5))) assert.ok(P.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < .1), `a tree at ${p}`); }
  assert.match(text("tools/ground/inverloch/straight_drives.py"), /'village': was\['village'\]/);
});
