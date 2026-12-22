// Inverloch's footpaths in the street list (tools/town/inverloch_footpaths.py): off the asphalt, joined up, and the newer ones there
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const file = readFileSync(new URL("../town3d/town.json", import.meta.url)), town = JSON.parse(file), names = town.names;
const pts = r => { const p = []; for (let i = 0; i < r[5].length; i += 2) p.push([r[5][i] / 10, r[5][i + 1] / 10]); return p; };
const roads = town.roads.map(r => ({ kind: r[0], seal: r[1], half: r[3] / 20, name: names[r[4]] || "", p: pts(r) })).filter(r => r.p.length > 1);
const paths = roads.filter(r => r.kind >= 6), streets = roads.filter(r => r.kind <= 3 && r.seal === 0);
// how far a spot is from a line, and which way the line runs there
const near = (p, line) => { let best = [1e9, 0, 0]; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((p[0] - ax) * dx + (p[1] - az) * dz) / L)), d = Math.hypot(p[0] - ax - dx * t, p[1] - az - dz * t); if (d < best[0]) best = [d, dx / Math.sqrt(L), dz / Math.sqrt(L)]; } return best; };
const walk = (line, step = 1) => { const out = []; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n, (bx - ax) / L, (bz - az) / L]); } return out; };
const by = name => streets.filter(s => s.name === name), pathAt = (x, z, r = 1.2) => paths.some(q => near([x, z], q.p)[0] < r);

test("the app asks for this street list", () => {
  const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), v = createHash("sha256").update(file).digest("hex").slice(0, 8);
  assert.ok(app.includes(`"town.json?v=${v}"`), `app.html should load town.json?v=${v}`);
  assert.equal(town.counts.roads, town.roads.length);
});

test("no footpath lies along a street's asphalt", () => {
  const box = r => r.p.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [1e9, 1e9, -1e9, -1e9]), B = streets.map(box), bad = [];
  for (const q of paths) { if (q.p[0][0] < -2700 || q.p[0][0] > 1300 || q.seal !== 3) continue; const on = new Map();
    for (const [x, z, dx, dz] of walk(q.p)) streets.forEach((s, i) => { const b = B[i]; if (x < b[0] - 9 || x > b[2] + 9 || z < b[1] - 9 || z > b[3] + 9) return; const [d, ux, uz] = near([x, z], s.p); if (d < s.half - .1 && Math.abs(ux * dx + uz * dz) > .9) on.set(s.name, (on.get(s.name) || 0) + 1); });
    for (const [n, m] of on) if (m > 9) bad.push(`${m} m on ${n} near ${q.p[0].map(Math.round)}`); }
  assert.deepEqual(bad, []);
});

test("Toorak Road and Venus Street's runs the whole way, on the side it's on", () => {
  // north from Ullathornes Road to Cashin Street, south to Ocean View Court, north to Sandy Mount Avenue. z runs south
  const line = [...by("Toorak Road"), ...by("Venus Street")];
  const side = (x, dir) => { const s = line.find(s => s.p.some((_, i) => i && Math.min(s.p[i - 1][0], s.p[i][0]) <= x && x <= Math.max(s.p[i - 1][0], s.p[i][0]))), i = s.p.findIndex((_, i) => i && Math.min(s.p[i - 1][0], s.p[i][0]) <= x && x <= Math.max(s.p[i - 1][0], s.p[i][0])), [a, b] = [s.p[i - 1], s.p[i]], z = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); for (let o = s.half + .8; o < 12.5; o += .4) if (pathAt(x, z + o * dir, .7)) return true; return false; };
  const missing = []; for (let x = -1920; x < -1262; x += 10) if (!side(x, -1)) missing.push(["north", x]); for (let x = -1232; x < -540; x += 10) if (!side(x, 1)) missing.push(["south", x]); for (let x = -528; x < -505; x += 5) if (!side(x, -1)) missing.push(["north", x]);
  assert.deepEqual(missing, []);
});

test("Cuttriss Street's, Edgar Street's and Cashin Street's have no gaps", () => {
  const along = (name, z0, z1, dir) => { const missing = []; for (let z = z0; z < z1; z += 10) { const s = by(name).find(s => s.p.some((_, i) => i && Math.min(s.p[i - 1][1], s.p[i][1]) <= z && z <= Math.max(s.p[i - 1][1], s.p[i][1]))), i = s.p.findIndex((_, i) => i && Math.min(s.p[i - 1][1], s.p[i][1]) <= z && z <= Math.max(s.p[i - 1][1], s.p[i][1])), [a, b] = [s.p[i - 1], s.p[i]], x = a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); let ok = false; for (let o = s.half + .8; o < 13; o += .4) ok ||= pathAt(x + o * dir, z, .7); if (!ok) missing.push(z); } return missing; };
  assert.deepEqual(along("Cuttriss Street", -955, -305, 1), []);
  assert.deepEqual(along("Edgar Street", -830, -700, 1), []);
  assert.deepEqual(along("Cashin Street", -720, -5, -1).filter(z => z > -495 || z < -515), []);  // (it goes round a corner of its own at Diane Place)
});

test("two paths of one kind that meet end to end meet on the straight, so there's no notch on the corner", () => {
  const ends = new Map(), way = (r, last) => { const q = r[5], at = last ? [q.at(-2) - q.at(-4), q.at(-1) - q.at(-3)] : [q[0] - q[2], q[1] - q[3]], l = Math.hypot(...at); return at.map(v => v / l); };
  for (const r of town.roads) if (r[0] >= 6 && r[5].length >= 4) for (const last of [0, 1]) { const k = [...(last ? r[5].slice(-2) : r[5].slice(0, 2)), ...r.slice(0, 4)].join(); ends.set(k, [...(ends.get(k) || []), [r, way(r, last)]]); }
  const notch = [...ends].filter(([, v]) => v.length === 2 && v[0][0] !== v[1][0]).map(([k, v]) => [k, v[0][1][0] * v[1][1][0] + v[0][1][1] * v[1][1][1]]).filter(([, c]) => c > -.99 && c < .1);
  assert.deepEqual(notch, []);
});
