// Moorooka's driveways, carried on to the kerb (tools/moorooka/driveways.py, driveway_things.py): each outline that was painted, against the streets and what stands there.
// (Moorooka's: only names that start test-inverloch- are run by the pull request check.)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const town = JSON.parse(read("town3d/moorooka/town.json")), drives = JSON.parse(read("tools/moorooka/driveways.json")), app = read("app.html");
const ints = s => { const b = Buffer.from(s, "base64"); return new Int16Array(b.buffer, b.byteOffset, b.length >> 1); };

// the carriageways the model puts a kerb along: straights, and the rounds where they bend
const straights = [], bends = [];
for (const [cls, , flags, width, , p] of town.roads) if (cls <= 3 && !(flags & 1) && p.length >= 4) {
  const w = width / 20, q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i] / 10, p[i + 1] / 10]);
  for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1e-6) straights.push([a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, l, w]); }
  for (const c of q.slice(1, -1)) bends.push([...c, w]);
}
// how far a point is from the nearest kerb's line: over 0 on the road, under 0 on the verge
const onRoad = (x, z) => { let d = -99;
  for (const [ax, az, ux, uz, l, w] of straights) { const dx = x - ax, dz = z - az; if (Math.abs(dx) > l + 30 || Math.abs(dz) > l + 30) continue; const s = dx * ux + dz * uz; if (s >= 0 && s <= l) d = Math.max(d, Math.min(w - Math.abs(dz * ux - dx * uz), s, l - s)); }
  for (const [cx, cz, w] of bends) d = Math.max(d, w - Math.hypot(x - cx, z - cz));
  return d; };
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < P[i][0] + (z - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) k = !k; return k; };

test("no driveway goes past the kerb, and every one reaches it", () => {
  assert.ok(drives.length > 1000, "the list's there");
  for (const { at, to, ring } of drives) {
    // the first three and the last three are its sides, from the house to the kerb: what's between is along the kerb
    const kerb = ring.slice(3, -3), middle = ring.map((p, i) => { const q = ring[(i + 1) % ring.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
    // (between two points round a street's end, the straight line cuts the curve by a few centimetres: that's under the kerb, and the paint stops at the asphalt there)
    for (const [P, most] of [[ring, 0.03], [middle, 0.1]]) for (const [x, z] of P) assert.ok(onRoad(x, z) < most, `the driveway at ${at} is ${onRoad(x, z).toFixed(2)} m on to the road at ${x}, ${z}`);
    if (to === "kerb") for (const [x, z] of kerb) assert.ok(onRoad(x, z) > -0.2, `the driveway at ${at} stops ${(-onRoad(x, z)).toFixed(2)} m short of the kerb`);
    const wide = Math.hypot(kerb.at(-1)[0] - kerb[0][0], kerb.at(-1)[1] - kerb[0][1]); assert.ok(wide > 2.9 && wide < 15, `the driveway at ${at} is ${wide.toFixed(1)} m wide at the kerb`);
  }
});

test("no tree stands on one, and no front fence runs across one", () => {
  const cell = new Map(), key = (x, z) => Math.floor(x / 20) + "," + Math.floor(z / 20);
  for (const d of drives) for (const [x, z] of d.ring) { const k = key(x, z); if (!cell.has(k)) cell.set(k, new Set()); cell.get(k).add(d); }
  const near = (x, z) => { const out = new Set(); for (const dx of [-20, 0, 20]) for (const dz of [-20, 0, 20]) for (const d of cell.get(key(x + dx, z + dz)) || []) out.add(d); return out; };
  const on = (x, z) => { for (const d of near(x, z)) if (inside(d.ring, x, z)) return d; return null; };
  const trees = ints(town.trees); let bad = 0;
  for (let i = 0; i < trees.length; i += 3) if (on(trees[i] / 4, trees[i + 1] / 4)) bad++;
  assert.equal(bad, 0, bad + " trees stand on a driveway: run tools/moorooka/driveway_things.py");
  const a = app.indexOf("const MOO_LITE = ["), rows = app.slice(a, app.indexOf("\n  ];", a)).split("\n").filter(r => r.includes(" f: [")); assert.ok(rows.length > 2000);
  for (const row of rows) {
    const H = Function("return (" + row.slice(row.indexOf("{"), row.lastIndexOf("}") + 1) + ")")(), { N, S } = H, L = Math.hypot(S[0] - N[0], S[1] - N[1]), u = [(S[0] - N[0]) / L, (S[1] - N[1]) / L];
    const cuts = [...(H.c || []), H.gap, H.d && H.d[2] >= 0 ? H.d : null].filter(Boolean); let run = 0;
    for (let s = H.from || 0; s <= (H.to ?? L); s += 0.1) { const x = N[0] + u[0] * s + u[1] * 0.25, z = N[1] + u[1] * s - u[0] * 0.25; run = !cuts.some(c => s >= c[0] - 0.15 && s <= c[1] + 0.15) && on(x, z) ? run + 0.1 : 0; assert.ok(run < 0.6, `the front fence from ${N} to ${S} runs across a driveway ${s.toFixed(1)} m along: run tools/moorooka/driveway_things.py`); }
  }
});

test("no roundabout's Give Way sign stands on one", () => {
  const a = app.indexOf("const MOO_RINGS = ["), rings = Function("return [" + app.slice(app.indexOf("\n", a), app.indexOf("\n  ];", a)) + "\n]")();
  assert.ok(rings.length > 10); assert.ok(app.includes("W(R + half + back, w / 2 + 0.9"), "the signs are placed as they were when this was written");
  for (const [cx, cz, R, streets] of rings) for (const [turn, w, , back = 3.5] of streets) {
    const along = R + 3 + back, out = w / 2 + 0.9, x = cx + Math.sin(turn) * along - Math.cos(turn) * out, z = cz + Math.cos(turn) * along + Math.sin(turn) * out;
    const d = drives.find(q => inside(q.ring, x, z)); assert.ok(!d, `the Give Way sign at ${x.toFixed(1)}, ${z.toFixed(1)} stands on the driveway at ${d?.at}: say how far back it stands in MOO_RINGS`);
  }
});
