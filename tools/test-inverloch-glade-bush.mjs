// The Glade's bush and the tracks through it (town3d/inverloch-glade-bush.mjs), on the town's own land: node --test tools/test-inverloch-glade-bush.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as G from "../town3d/inverloch-glade-bush.mjs?v=1";
import { marketSites, siteDepth } from "../town3d/glade-market-data.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), app = text("app.html"), num = v => +v;
const BOTH = [false, true].map(small => ({ small, ...place(["yacht", "gladeBush"], { small }) })), YACHT = [false, true].map(small => place(["yacht"], { small }).made.triangles), rings = Object.values(G.BUSH), inBush = (x, z) => rings.some(r => inside(r, x, z));

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  BOTH.push({ small: false, ...place(["yacht", "gladeBush"], { land: LANDS.Medium }) });
  for (const { parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (try the next SEED)`), []); }
  const [a, b] = [0, 1].map(i => BOTH[i].made.triangles - YACHT[i]); assert.ok(a < 28500, `${a} triangles`); assert.ok(b < a * .84, `${b} on a phone, ${a} on a computer`); BOTH.pop(); });

test("you can walk down one track, along the top of the beach by the lookout, and back up the other, and nowhere off them into the bush", () => {
  const TUNNEL = [[-19, -151.9], [-15.1, -143.5], [-17.4, -125.5]], WAYS = { "track 2": G.TRACK, "the steps to the beach path": [[59.2, -133.7], [57.6, -127.6], [56.4, -126]], "the beach path": G.BEACH, "on to the yacht club": [[62, -125.05], [71, -126], [79.5, -127.8]], "track 1": TUNNEL, "down to the sand": [[-17.4, -125.5], [-26.2, -120.4], [-34.1, -117.1], [-33.6, -114.6], [-39, -111.3], [-43, -107]] };
  for (const { small, room } of BOTH) { for (const [n, l] of Object.entries(WAYS)) for (const p of along(l, .25)) assert.ok(room(...p) > .36, `${n}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}${small ? " on a phone" : ""}`);
    // (either side of each track there's a fence or a post within three metres, once you're in off the lawn)
    for (const l of [[[-16.2, -146], [-15.1, -143.5], [-17, -128.6]], G.TRACK.slice(2, 13)]) l.slice(1).forEach((b, i) => { const a = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; for (const s of [-1, 1]) assert.ok(along([a, b], .5).every(p => [1, 1.5, 2, 2.5, 3].some(o => room(p[0] + n[0] * o * s, p[1] + n[1] * o * s) < .36)), `a gap beside ${a}`); }); } });

test("track 1 is the town's own path, which hasn't moved from under it", () => { const paths = town.roads.map(r => Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10])), mine = paths.find(p => p.some(q => q[0] === -15.1 && q[1] === -143.5)); assert.ok(mine); assert.deepEqual(mine.slice(-G.OLD.length), G.OLD);
  for (const [n, p] of paths.entries()) if (p !== mine) for (const q of along(p, 1)) assert.ok(!inBush(...q) || toLine(G.BEACH, ...q) < 1, `path ${n} goes through the bush at ${q.map(v => v.toFixed(1))}`); });

test("the lookout's boards clear the land all over, and that's where you stand", () => { for (const { land, floor } of BOTH) { let n = 0; for (let x = -10.6; x < -5; x += .2) for (let z = -124; z < -121.2; z += .2) { if (!inside(G.DECK, x, z)) continue; n++; assert.ok(floor(x, z) - land(x, z) > .03 && floor(x, z) - land(x, z) < .5, `${(floor(x, z) - land(x, z)).toFixed(2)} m over the land at ${x.toFixed(1)}, ${z.toFixed(1)}`); } assert.ok(n > 300); } });

test("market day's stalls, the kangaroo, the golden plane's spots and the shared path are all clear of it", () => {
  for (const { walls } of BOTH) for (const [id, x, z, yaw, wide] of marketSites) { const c = Math.cos(yaw), s = Math.sin(yaw), w = Math.min(3.47, wide - .36) / 2, d = siteDepth / 2, ring = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); for (const r of walls) assert.ok(!r.some(p => inside(ring, ...p)) && !ring.some(p => inside(r, ...p)), `stall ${id} and what's at ${r[0].map(v => v.toFixed(1))}`); }
  const roo = app.match(/\{ k: "roo", x: (-?[\d.]+), z: (-?[\d.]+),.*?\n\s*stand: \{ x: (-?[\d.]+), z: (-?[\d.]+),/s).slice(1).map(num), roam = JSON.parse(app.match(/roam: (\[\[-260, -1425\].*?\]\]), possum: INV_POSSUM/)[1]); assert.equal(roam.length, 6);
  for (const { room } of BOTH) { for (const p of [roo.slice(0, 2), roo.slice(2)]) { assert.ok(!inBush(...p)); assert.ok(room(...p) > 1.5, `${p}: ${room(...p)}`); } for (const p of roam) { assert.ok(!inBush(...p)); assert.ok(room(...p) > 6, `the golden plane at ${p}: ${room(...p).toFixed(1)}`); }
    for (const p of along([[-104.8, -148.4], [-57.2, -180], [-48.4, -183.7], [-12, -186.1], [3.8, -185.4], [11.2, -172.7]], .5)) assert.ok(room(...p) > 1.4, `the lawn's path at ${p.map(v => v.toFixed(1))}`); } });

test("what the model scatters is taken out in rings it can use, and it has an entry in New to check that stands on the lawn", () => {
  for (const { latLon: R } of G.clearings) { let s = 0; R.forEach((a, i) => { const b = R[(i + 1) % R.length], c = R[(i + 2) % R.length], v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); s ||= Math.sign(v); assert.equal(Math.sign(v), s); }); }
  const line = app.slice(app.indexOf("const INV_NEW = [")).match(/\["The Glade's bush and the tracks through it.*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(num), [x, z, yaw] = line; for (const { room } of BOTH) assert.ok(room(x, z) > 1); assert.ok(!inBush(x, z));
  const to = [x - Math.sin(yaw) * 6, z - Math.cos(yaw) * 6]; assert.ok(toLine(G.TRACK, ...to) < 1.5, "it looks down the track"); });
