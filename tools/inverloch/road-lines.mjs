#!/usr/bin/env node
// Inverloch's road paint, beyond the model's own broken centre lines: works out every stroke from the street list (town3d/town.json, as the
// model lays it) and writes them to town3d/inverloch-lines.mjs, which town3d/inverloch-streets.mjs hands to the model. It was worked out on the
// phone each time the town opened until 22 December 2026 (invRoadPaintPlan in app.html).
//
//     node tools/inverloch/road-lines.mjs            write the file (do this whenever town.json changes)
//     node tools/inverloch/road-lines.mjs --check    only say whether it's up to date (tools/test-inverloch-road-paint.cjs does too)
//
// What it paints (Ash, 20 December 2026: "Go throughout all on Inverloch fixing up roads, add lines"; 22 December: "Look for missing road
// lines and add"):
// - a give way line where a sealed side street ends at a main road (the highway, a main road or a collector: classes 0 to 2). Bars 0.6 m long
//   with a bar's gap between, 0.3 m wide across the lane coming in and 0.15 m on across the way out, and unbroken centre line leading up to
//   it: how The Esplanade's side streets are marked in BobTanGo's photo from the air, 7 December 2025, CC BY 4.0
//   (https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg: Nautilus Road and Pymble Avenue);
// - the same where back streets meet. One street carries straight on and has the way: the more important, then the one that runs further in
//   all. At a crossroads the other always gives way, as Nautilus Road does at Bayview Avenue in the same photo; where one ends at a back
//   street it does if that street runs 200 m or more and this one leads somewhere (courts, closes, places and lanes are left alone). Which junctions, apart from
//   those in the photo, is by that rule, not surveyed;
// - the centre dashes the model leaves out where a street carries on past a side street, or under another name;
// - a holding line at every way into a roundabout: right across a one-way lane beside a splitter island, across the left half of a two-way street,
//   and an unbroken centre line leading up to the island or the holding line;
// - the give way and stop lines OpenStreetMap has signs for on the back streets (SIGNED);
// - a painted median where a street forks into two one-way lanes round an island the model doesn't raise (Sandy Mount Avenue each side of
//   Powlett Street, Ramsey Boulevard's fork at Venus Street): an unbroken line 1.85 m off the middle of each lane, one line where they
//   close up, hatching where it is wide enough. The measures are the Bass Highway's (invBassHighway in app.html);
// - the highway's edge lines where invBassHighway hasn't painted them: unbroken, 0.75 m in from each edge of the two-way highway (class 0),
//   with a gap where a street or a service road comes in on that side; and along the lanes into and out of the two roundabouts out of town.
// - what Rod's photos and the state's aerial photo show at the south side of Sandy Mount Avenue's corner with Bayview Avenue and down past the Recreation Reserve: the
//   raised crossing's teeth, the bike lanes' lines, the stop line and the refuge (strokes, in town3d/inverloch-reserve-way-in.mjs). There's a real island there, so no median.
//   And the same at the top of Reilly Street, from photos of the scout hall's corner: the lines round its island, the stop line and the dashes beside it (town3d/inverloch-reilly-verge.mjs).
//   And in front of the BP: the lines round the island in Williams Street, the give way dashes and the ones past the drive (town3d/inverloch-bp-corner.mjs).
//   (The other three ways into the roundabout there have their own, off the aerial: town3d/inverloch-bayview-ring.mjs lays them, as some run over the asphalt it puts between the lanes.)
//   (Ullathornes Road's roundabout has its own, off Rod's photos and the aerial: town3d/inverloch-ullathornes.mjs lays them, as most run over the asphalt it puts between the lanes.)
// - what Rod's photos and the aerial show in the street itself that these rules don't give (UNBROKEN, BARE and SIDES): The Esplanade's line down the middle unbroken round the
//   bend past The Ripple and the yacht club, and none at all past the Angling Club, by the caravan park; and Bayview Avenue's bike lanes between Reilly Street and the BP.
// Left alone: the Esplanade Hotel's junction (the model paints its own two, and its turning lanes are too short to want more) and Reilly
// Street's line at the clock (the town centre's own).
//
// Model metres: x east, z south. We drive on the left, so a driver heading (dx, dz) has (dz, -dx) on the left.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { strokes as wayIn } from "../../town3d/inverloch-reserve-way-in.mjs";
import { strokes as reilly } from "../../town3d/inverloch-reilly-verge.mjs";
import { strokes as bpCorner } from "../../town3d/inverloch-bp-corner.mjs";

const SIGNED = [[-274.6, -354.6, 0], [-139.9, -223.6, 0], [-36.8, -353.7, 0]];  // [x, z, a stop line?]: Alma, Scarborough and Hopetoun Streets
const OWN = [[-57, -322, 34], [-164.6, -354.8, 9], [-394.4, -672.6, 1], [-130.6, -627.1, 1], [-130.9, -618.8, 1], [-16.6, -601.2, 1], [-14.5, -616.7, 1], [.5, -615.2, 1], [.6, -600.8, 1], [-1874, -570.4, 8]];  // [x, z, within this many metres]: the hotel junction, Reilly Street at the clock, Sandy Mount Avenue and Reilly Street coming up to Bayview Avenue, the four ways into the roundabout by the BP (Williams Street, then Bayview Avenue from the west, Williams Street from the north, Bayview Avenue from the east), and Ullathornes Road's roundabout
const SHORT = [[-12, -590, 9.7], [-32, -614, 20], [-2, -626, 18.5], [8, -608, 16], [-1874, -570.4, 26.6], [-1875.5, -550, 8.6], [-1957, -580.2, 3.2]];  // [x, z, within this many metres]: where the line between the two lanes stops short of an island, which has lines of its own round it: Williams Street by the BP and the other three ways into that roundabout, Ullathornes Road's roundabout from the north and the south, and the start of the concrete down the middle of Headland Way
const ISLANDS = [[-57, -322, 60], [-399.3, -614.3, 1]];  // forks that have islands of their own (so no painted median): the hotel junction's three, Sandy Mount Avenue by the Recreation Reserve
const EDGED = [[-1767.4, -1356.8, -1300.5, -1106.4], [-330.6, -1193.6, -533.9, -1149.9]];  // the two-way lengths of highway invBassHighway gives edge lines: [x, z, x, z], from the end where the plain highway carries on
const RURAL = [[258, -1331]];  // the roundabout out of town whose lanes get edge lines from their own points (Powlett Street's, on the highway, has smooth ones: APPROACH)
// Powlett Street's roundabout: one unbroken edge line each side of the highway's and the Kongwak road's approaches, from tools/inverloch/approaches.py (Ash, 23 December
// 2026: "Fix how the road connects and the lines"). They were in pieces that didn't meet, with more beside the islands, which have a kerb
const HUB = [-723.3, -1108.5], APPROACH = JSON.parse(readFileSync(new URL("approach-edges.json", import.meta.url), "utf8"));
const LINED = new Set(["Inverloch-Kongwak Road"]);  // a country road that isn't the highway, with edge lines all the way, 0.5 m in: they stopped dead 110 m from the roundabout
// The one by the farm has holding lines and centre lines of its own (invRoundabout259 in app.html), these far out along each way in: [x, z] of where they end
const FARM = [259, -1330.5], FARM_ENDS = [[163.6, -1315.7], [386.2, -1315], [226.8, -1279.8], [341.1, -1449.2]];
// (and the brick crossing for the bush track on Surrey Place, right across the street: town3d/inverloch-ayr-creek.mjs)
const onBricks = (x, z) => Math.hypot(x + 1561.55, z + 513.25) < 3.4;
const atFarm = (x, z) => FARM_ENDS.some(([a, b]) => { const dx = a - FARM[0], dz = b - FARM[1], L = Math.hypot(dx, dz), t = ((x - FARM[0]) * dx + (z - FARM[1]) * dz) / L; return t > 0 && t < L + 2 && Math.abs((x - FARM[0]) * dz - (z - FARM[1]) * dx) / L < 9; });
const HIGHWAY = 41;  // metres from Powlett Street's roundabout: past that the highway's lanes have the lines invBassHighway paints
// Centre dashes the model should lay by its own rule that don't come out, [x, z] of the middle of each: found by comparing its rule with the paint in the running
// model, 22 December 2026 (model v78). A'Beckett Street's and Reilly Street's in the town centre aren't here: those have their own
const LOST = [[-1183.9, -464.1], [242.2, -738], [-879.5, -674.5], [-1692.3, -470.9], [-1785.5, -518.4], [-1505.2, 433.5], [-1494.8, 439.2], [-2201.1, 389.7], [-2304.4, 376.8], [656.9, -429], [-220.9, -912.9], [190.4, -1090.3], [-972.9, -51.8], [-971.4, -63.6], [-2294.5, -198.6], [-1415.4, -214.1], [-1524.2, -779.5], [1173.8, -1116.4], [73.6, -599.7], [109.6, -596.1], [217.2, -582.7], [241.1, -579.6], [2224, -2656.4], [-2120.1, -165.6], [1860, -1026.8], [1748.3, -979.7], [1660.8, -991.7], [1674.2, -992.2], [1676, -986.2], [1664.8, -982.7], [-2078.1, -35.9], [1374.1, -1100.3], [1673.8, -1112.4], [-871.3, -142.7], [-2212.7, -580.9], [1527.8, -478.5], [1601.3, -363.9]];
// A street, and where on it it starts and ends, [x, z]. UNBROKEN: a line down the middle with no gaps in it. BARE: nothing down the middle. From 959 it's the end of the line past the raised crossing by the club
const UNBROKEN = [["The Esplanade", [62, -221.5], [161, -207.5]], ["The Esplanade", [961, -298], [973.5, -299.3]]];
const BARE = [["The Esplanade", [973.5, -299.3], [1776.9, -259.1]]];
// SIDES: the same, then which side of it (1 the north) and how far in from the edge of the asphalt: a bike lane's line. BIKES: by hand, where that lane carries on past the end of that piece of the avenue: beside
// the island on the north side, and dashes over the BP's drive on the south
const SIDES = [["Bayview Avenue", [-122, -626], [-57.9, -617.7], 1, 2.1], ["Bayview Avenue", [-124, -626.2], [-62, -618.2], -1, 2.1]];
const BIKES = [[-57.4, -621.86, -44, -618.6, .16], ...[-58, -54.2, -50.4, -46.6].map(x => [x, -613.45 + (x + 58) * .02, x + 1.1, -613.43 + (x + 58) * .02, .16])];
const RING = 2, ONE = 4, CELL = 30;

export function plan(roads, names) {
  const A = roads.filter(q => q[0] <= 4 && q[5].length >= 4).map(([cls, surf, flags, w, name, p]) => ({ cls, surf, flags, w: w / 10, name: names[name] || "", p: p.map(v => v / 10) }));
  const R = A.filter(r => r.cls <= 3);  // the streets; A has the service roads too
  for (const r of A) { r.cum = [0]; for (let k = 2; k < r.p.length; k += 2) r.cum.push(r.cum.at(-1) + Math.hypot(r.p[k] - r.p[k - 2], r.p[k + 1] - r.p[k - 1])); r.len = r.cum.at(-1); }
  const runs = new Map(); for (const r of R) runs.set(r.name || r, (runs.get(r.name || r) || 0) + r.len);
  const reach = r => runs.get(r.name || r);  // how far a street goes in all, however many pieces it's in
  const grid = new Map(), key = (i, j) => i * 4096 + j;
  for (const r of R) for (let k = 0; k + 3 < r.p.length; k += 2) { const s = { r, ax: r.p[k], az: r.p[k + 1], bx: r.p[k + 2], bz: r.p[k + 3] };
    for (let i = Math.floor((Math.min(s.ax, s.bx) - 14) / CELL); i <= Math.floor((Math.max(s.ax, s.bx) + 14) / CELL); i++)
      for (let j = Math.floor((Math.min(s.az, s.bz) - 14) / CELL); j <= Math.floor((Math.max(s.az, s.bz) + 14) / CELL); j++) { const c = key(i, j); grid.has(c) ? grid.get(c).push(s) : grid.set(c, [s]); } }
  const near = (x, z) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
  const segDist = (x, z, s) => { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - s.ax - dx * t, z - s.az - dz * t); };
  // how far (x, z) is inside the edge of any of these streets (negative: clear of them all)
  const inside = (x, z, set) => { let best = -1e9; for (const s of near(x, z)) if (set.has(s.r)) best = Math.max(best, s.r.w / 2 - segDist(x, z, s)); return best; };
  const endOf = (r, e) => { const n = r.p.length, i = e ? n - 2 : 0, j = e ? n - 4 : 2, dx = r.p[i] - r.p[j], dz = r.p[i + 1] - r.p[j + 1], L = Math.hypot(dx, dz) || 1; return { x: r.p[i], z: r.p[i + 1], dx: dx / L, dz: dz / L }; };
  // the point s metres along a street, and which way it runs there (null past its ends)
  const spot = (r, s) => { if (s < -1e-6 || s > r.len + 1e-6) return null; let k = 0; while (k < r.cum.length - 2 && r.cum[k + 1] < s) k++;
    const len = r.cum[k + 1] - r.cum[k] || 1, t = (s - r.cum[k]) / len, dx = r.p[k * 2 + 2] - r.p[k * 2], dz = r.p[k * 2 + 3] - r.p[k * 2 + 1]; return { x: r.p[k * 2] + dx * t, z: r.p[k * 2 + 1] + dz * t, dx: dx / len, dz: dz / len }; };
  // the point t metres back along a street from its end, and the way its traffic is heading there (towards the end)
  const back = (r, e, t) => { const q = spot(r, e ? r.len - t : t); return q && (e ? q : { ...q, dx: -q.dx, dz: -q.dz }); };
  // the roundabouts: the pieces of each ring, its middle, its radius to the middle of its lane, and its lane's width
  const rings = []; { const pieces = R.filter(r => r.flags & RING), seen = new Set();
    for (const r0 of pieces) { if (seen.has(r0)) continue; const group = [r0]; seen.add(r0);
      for (let k = 0; k < group.length; k++) for (const o of pieces) if (!seen.has(o) && [0, 1].some(a => [0, 1].some(b => { const A = endOf(group[k], a), B = endOf(o, b); return Math.hypot(A.x - B.x, A.z - B.z) < .6; }))) { seen.add(o); group.push(o); }
      let x = 0, z = 0, n = 0; for (const r of group) for (let k = 0; k < r.p.length; k += 2) { x += r.p[k]; z += r.p[k + 1]; n++; } x /= n; z /= n;
      let rad = 0; for (const r of group) for (let k = 0; k < r.p.length; k += 2) rad += Math.hypot(r.p[k] - x, r.p[k + 1] - z) / n;
      rings.push({ x, z, r: rad, w: Math.max(...group.map(r => r.w)), set: new Set(group) }); } }
  const ringAt = E => rings.find(g => Math.abs(Math.hypot(E.x - g.x, E.z - g.z) - g.r) < 2.5), atRing = r => [0, 1].some(e => ringAt(endOf(r, e)));
  const within = (list, x, z) => list.some(([a, b, d]) => Math.hypot(x - a, z - b) < d);
  const out = { bars: [], lines: [], edges: [], dashes: [], spots: [], skip: [] };  // bars, lines, edges and dashes: [x0, z0, x1, z1, width]; spots: [x, z, street, kind, how far back or how long]: where each is, for checking. skip: [x, z], where each of the model's own dashes to leave out starts
  const r1 = v => Math.round(v * 10) / 10, note = (x, z, name, kind, much) => out.spots.push([r1(x), r1(z), name, kind, r1(much)]);

  // a line across the lane coming in at `at` (heading the way its traffic does), from `from` to `half` metres left of the middle; `tee`: thinner
  // bars on across the way out, so it runs right across the mouth; `centre`: the dashes back from there, for an unbroken centre line up to them
  // (an end the model takes for a junction: not where the only other thing there is more of the same street, straight on)
  const junction = (r, e) => { const E = endOf(r, e), ends = []; for (const o of R) if (o !== r) for (const k of [0, 1]) { const q = endOf(o, k); if (Math.hypot(q.x - E.x, q.z - E.z) < 1.5) ends.push([o, q]); }
    if (ends.length >= 2) return true; if (ends.length) return !(ends[0][0].name === r.name && -(ends[0][1].dx * E.dx + ends[0][1].dz * E.dz) > .85);
    return near(E.x, E.z).some(q => q.r !== r && segDist(E.x, E.z, q) <= q.r.w / 2 + .5); };
  // The model's own dashes along a street, as [from, to] in metres back from a junction at `s` on it, leading out `way`
  const broken = r => { if (r.flags & (RING | ONE) || r.surf !== 0 || r.len <= 9 || r.w < 6 && r.cls > 1) return []; const n = Math.max(1, Math.round(r.len / 12)), step = r.len / n, cut = [junction(r, 0), junction(r, 1)], out = [];
    for (let i = 0; i < n; i++) { const s = (i + .5) * step - 1.5; if (!(cut[0] && s < 6 || cut[1] && s + 3 > r.len - 6)) out.push(s); } return out; };
  const broke = new Map(), dashesOut = (r, s, way) => { if (!broke.has(r)) broke.set(r, broken(r)); return broke.get(r).map(d => { const q = spot(r, d); return way > 0 ? [d - s, d + 3 - s, [q.x, q.z]] : [s - d - 3, s - d, [q.x, q.z]]; }).filter(d => d[1] > 0).sort((a, b) => a[0] - b[0]); };
  // is this on, or `by` metres from, the asphalt of some other street than r (so not more of r under the same name)
  const crosses = (r, x, z, by) => near(x, z).some(s => s.r !== r && !(r.name && s.r.name === r.name) && segDist(x, z, s) < s.r.w / 2 + by);
  // an unbroken centre line from t0 metres back to a metre short of a dash (so it doesn't run into it), or 15.5 m back. One nearer than 4 m is left out by the model (out.skip)
  const leadIn = (r, along, t0, length, dashes) => { const first = dashes.find(d => d[0] > t0 + 4); const to = Math.min(first ? Math.min(first[0] - 1, Math.max(t0 + 4, 20)) : Math.max(t0 + 4, 15.5), length - 1), pts = [];
    for (let t = t0; ; t = Math.min(t + 1, to)) { const q = along(t); if (!q || t > t0 + 1.5 && crosses(r, q.x, q.z, .9)) break; pts.push([q.x, q.z]); if (t >= to) break; } if (pts.length < 3) return; stretch(pts, .16); for (const d of dashes) if (d[1] > t0 && d[0] <= t0 + 4) out.skip.push(d[2]); };
  const giveWay = (r, at, along, length, { half, from, tee, centre, stop }) => { const lx = at.dz, lz = -at.dx, bar = (o0, o1, w, to) => to.push([at.x + lx * o0, at.z + lz * o0, at.x + lx * o1, at.z + lz * o1, w]);
    if (stop) bar(from, half, .45, out.bars); else for (let o = from; o + .6 <= half + .01; o += 1.2) bar(o, o + .6, .3, out.bars);
    if (tee) for (let o = from - 1.2; o >= -half - .01; o -= 1.2) bar(o, o + .6, .15, out.lines);
    if (centre) leadIn(r, along, at.t + .15, length, centre); };
  // a line through these points in as few strokes as keep within 4 cm of them (each stroke is laid on the road by itself, so fewer is quicker), 12 m at most
  const stretch = (pts, w) => { for (let i = 0; i < pts.length - 1;) { let j = i + 1; for (let k = i + 2; k < pts.length; k++) { const [ax, az] = pts[i], [bx, bz] = pts[k], l = Math.hypot(bx - ax, bz - az); if (l > 12 || pts.slice(i + 1, k).some(([x, z]) => Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / l > .04)) break; j = k; }
      out.lines.push([...pts[i], ...pts[j], w]); i = j; } };

  // the two one-way lanes of a fork: the same street, one's start at the other's end, their other ends a junction's width apart
  const own = r => [0, 1].some(e => { const E = endOf(r, e); return within(ISLANDS, E.x, E.z); });
  const forks = [], lanes = R.filter(r => r.flags & ONE && !(r.flags & RING) && r.surf === 0 && !atRing(r) && !own(r));
  for (let i = 0; i < lanes.length; i++) for (let j = i + 1; j < lanes.length; j++) { const a = lanes[i], b = lanes[j]; if (a.name !== b.name) continue;
    const a0 = endOf(a, 0), a1 = endOf(a, 1), b0 = endOf(b, 0), b1 = endOf(b, 1), d0 = Math.hypot(a0.x - b1.x, a0.z - b1.z), d1 = Math.hypot(a1.x - b0.x, a1.z - b0.z);
    if (Math.min(d0, d1) <= 1.5 && Math.max(d0, d1) <= 12) { forks.push([a, b]); a.fork = b.fork = true; } }

  // ---- side streets ending at a main road, the ways into the roundabouts, and the signed ones
  for (const r of R) { if (r.flags & RING || r.surf !== 0 || r.len < 14) continue;
    for (const e of [0, 1]) { const E = endOf(r, e);
      if (within(OWN, E.x, E.z)) continue;
      const one = !!(r.flags & ONE), ring = ringAt(E); if (ring && Math.hypot(ring.x - FARM[0], ring.z - FARM[1]) < 3) continue;
      let clear, half = r.w / 2 - .2, whole = one, kind = "give way";
      if (ring) { kind = "ring";
        // its other half, beside a splitter island: the same street, leaving the ring where this one comes in (or the other way about)
        const far = endOf(r, 1 - e), twin = R.find(o => o !== r && o.name === r.name && o.surf === 0 && !(o.flags & RING) && [0, 1].some(a => { const A = endOf(o, a), B = endOf(o, 1 - a);
          return Math.abs(Math.hypot(A.x - ring.x, A.z - ring.z) - ring.r) < 2.5 && Math.hypot(B.x - far.x, B.z - far.z) < 1.5; }));
        if (twin) { if (e === 0) continue; whole = true; half = Math.min(r.w, r.cls <= 1 ? 5 : 4.5) / 2 - .2; }  // (the lane the model lays there; a street's points run the way its traffic does, so the one ending at the ring comes in)
        else if (one && e === 0) continue;
        clear = (x, z) => Math.hypot(x - ring.x, z - ring.z) > ring.r + ring.w / 2 + .35;
      } else {
        if (one && e === 0) continue;  // (a one-way street's start: its traffic is leaving)
        // what it meets: other streets' ends here, and streets passing by
        const ends = [], mids = new Set();
        for (const s of near(E.x, E.z)) { const o = s.r; if (o === r || o.flags & RING) continue;
          const n = o.p.length, atStart = Math.hypot(o.p[0] - E.x, o.p[1] - E.z) < 1.5, atEnd = Math.hypot(o.p[n - 2] - E.x, o.p[n - 1] - E.z) < 1.5;
          if (atStart || atEnd) { if (!ends.some(q => q.r === o)) ends.push({ r: o, ...endOf(o, atEnd ? 1 : 0) }); }
          else if (segDist(E.x, E.z, s) <= o.w / 2 + .5) mids.add(o); }
        const signed = SIGNED.find(([x, z]) => { for (let t = 2; t <= 24; t += 2) { const q = back(r, e, t); if (q && Math.hypot(q.x - x, q.z - z) < 5) return true; } return false; });
        let across = null;
        if (mids.size) { const main = Math.min(...[...mids].map(o => o.cls)); if (signed || (main <= 2 && r.cls >= main)) across = new Set([...mids, ...ends.map(q => q.r)]); }
        else if (ends.length >= 2) { let pair = null;  // two that run on from one another are the road it meets
          for (let a = 0; a < ends.length; a++) for (let b = a + 1; b < ends.length; b++) { const dot = ends[a].dx * ends[b].dx + ends[a].dz * ends[b].dz; if (dot < -.8 && (!pair || dot < pair[0])) pair = [dot, ends[a].r, ends[b].r]; }
          if (pair && (signed || (Math.min(pair[1].cls, pair[2].cls) <= 2 && r.cls > Math.min(pair[1].cls, pair[2].cls)))) across = new Set(ends.map(q => q.r)); }
        if (!across) continue;
        if (signed) kind = signed[2] ? "stop" : "signed";
        clear = (x, z) => inside(x, z, across) < -.35;
      }
      // back along the street to just clear of what it meets
      let at = null; for (let t = 0; t <= 30; t += .25) { const q = back(r, e, t); if (!q) break; if (clear(q.x, q.z)) { at = { ...q, t }; break; } }
      if (!at) continue;
      const two = !whole && !ring;
      giveWay(r, at, t => back(r, e, t), r.len, { half, from: !whole ? .16 : r.fork ? -Math.min(half, 1.75) : -half, tee: two && kind !== "stop", centre: two && dashesOut(r, e ? r.len : 0, e ? -1 : 1), stop: kind === "stop" });  // (a fork's lane: from its median's line)
      if (ring && !one && r.w >= 6) {  // a two-way street into a roundabout: its centre line, from the holding line, or from the little island the app builds in a wide one (townRoundabouts)
        const isle = r.w >= 7.5 ? ring.r + ring.w / 2 + .5 + Math.max(3, Math.min(5.5, ring.r * .35)) + .4 : 0; let t0 = at.t + .15; if (isle) for (; t0 < 20; t0 += .1) { const q = back(r, e, t0); if (!q || Math.hypot(q.x - ring.x, q.z - ring.z) > isle) break; }
        leadIn(r, t => back(r, e, t), t0, r.len, dashesOut(r, e ? r.len : 0, e ? -1 : 1)); }
      note(at.x, at.z, r.name, kind, at.t);
    } }

  // ---- between the two lanes into a roundabout in town: a centre line from where the lanes part (up to there and no further: it ran on over the grass to the
  // point of the splitter island, 23 December 2026), and 5 m on along the street. (Not the highway's own, which has a painted median there: invBassHighway in app.html)
  const led = new Map();  // the ends of streets such a line runs on along: [which ends], so there are no dashes put back there
  for (const r of R) { if (!(r.flags & ONE) || r.flags & RING || r.surf !== 0) continue; const ring = ringAt(endOf(r, 1)); if (!ring || RURAL.some(([x, z]) => Math.hypot(x - ring.x, z - ring.z) < 12) || r.cls === 0) continue;
    const far = endOf(r, 0), twin = R.find(o => o !== r && o.name === r.name && o.flags & ONE && !(o.flags & RING) && ringAt(endOf(o, 0)) === ring && Math.hypot(endOf(o, 1).x - far.x, endOf(o, 1).z - far.z) < 1.5); if (!twin) continue;
    const lane = (o, s) => { const w = Math.min(o.w, o.cls <= 1 ? 5 : 4.5); return w + (o.w - w) * Math.max(0, 1 - s / Math.min(25, o.len / 2)); };  // (s: from where the lanes part)
    const mid = t => { const p = spot(r, t); let best = null; for (let s = 0; s <= twin.len; s += .5) { const q = spot(twin, twin.len - s), d = Math.hypot(q.x - p.x, q.z - p.z); if (!best || d < best.d) best = { d, s, q }; } return { x: (p.x + best.q.x) / 2, z: (p.z + best.q.z) / 2, gap: best.d - lane(r, t) / 2 - lane(twin, best.s) / 2 }; };
    const pts = []; for (let t = 0; t < r.len; t += .5) { const q = mid(t); if (q.gap > -.16 || within(SHORT, q.x, q.z)) break; if (Math.hypot(q.x - ring.x, q.z - ring.z) < ring.r + ring.w / 2 + 2) break; pts.push([q.x, q.z]); }
    const on = R.find(o => o !== r && o !== twin && o.name === r.name && !(o.flags & (ONE | RING)) && [0, 1].some(e => Math.hypot(endOf(o, e).x - far.x, endOf(o, e).z - far.z) < 1.5));
    if (on) { const e = [0, 1].find(k => Math.hypot(endOf(on, k).x - far.x, endOf(on, k).z - far.z) < 1.5); led.set(on, [...(led.get(on) || []), e]); const first = dashesOut(on, e ? on.len : 0, e ? -1 : 1)[0], to = Math.min(on.len - 1, first ? Math.max(0, first[0] - 1) : 5); for (let t = 1; t <= to + .01; t += 1) { const q = back(on, e, t); pts.unshift([q.x, q.z]); } }
    if (pts.length > 2) { stretch(pts, .16); note(pts.at(-1)[0], pts.at(-1)[1], r.name, "to an island", pts.length); } }

  // ---- the back streets: each junction taken whole. Its arms are the ways out of it: the street, where on it the junction is, and which way along it leads out
  const nodes = [], node = (x, z) => { if (!nodes.some(n => Math.hypot(n[0] - x, n[1] - z) < 3)) nodes.push([x, z]); };
  for (const r of R) if (!(r.flags & RING)) for (const e of [0, 1]) { const E = endOf(r, e); node(E.x, E.z); }
  for (const list of grid.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; if (a.r === b.r || (a.r.flags | b.r.flags) & RING) continue;
    const ax = a.bx - a.ax, az = a.bz - a.az, bx = b.bx - b.ax, bz = b.bz - b.az, d = ax * bz - az * bx; if (Math.abs(d) < 1e-6) continue;
    const s = ((b.ax - a.ax) * bz - (b.az - a.az) * bx) / d, t = ((b.ax - a.ax) * az - (b.az - a.az) * ax) / d; if (s >= 0 && s <= 1 && t >= 0 && t <= 1) node(a.ax + ax * s, a.az + az * s); }
  const armsAt = (x, z) => { const arms = []; for (const r of new Set(near(x, z).map(s => s.r))) { if (r.flags & RING) continue; let best = [1e9, 0];
      for (let k = 0; k + 1 < r.cum.length; k++) { const dx = r.p[k * 2 + 2] - r.p[k * 2], dz = r.p[k * 2 + 3] - r.p[k * 2 + 1], t = Math.max(0, Math.min(1, ((x - r.p[k * 2]) * dx + (z - r.p[k * 2 + 1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(r.p[k * 2] + dx * t - x, r.p[k * 2 + 1] + dz * t - z); if (d < best[0]) best = [d, r.cum[k] + t * (r.cum[k + 1] - r.cum[k])]; }
      if (best[0] > 2) continue; const s = best[1]; if (s > 3) arms.push({ r, s: r.len - s < 3 ? r.len : s, way: -1 }); if (r.len - s > 3) arms.push({ r, s: s < 3 ? 0 : s, way: 1 }); }
    for (const a of arms) { a.room = a.way > 0 ? a.r.len - a.s : a.s; const q = spot(a.r, a.s + a.way * Math.min(8, a.room)), d = Math.hypot(q.x - x, q.z - z) || 1; a.dx = (q.x - x) / d; a.dz = (q.z - z) / d; }
    return arms; };
  // a street that goes nowhere: nothing else meets its far end, or only more of itself that goes nowhere either
  const court = (r, e, deep = 0) => { const E = endOf(r, e), next = armsAt(E.x, E.z).filter(a => a.r !== r); if (!next.length) return true;
    return next.length === 1 && deep < 4 && next[0].r.name === r.name && court(next[0].r, next[0].way > 0 ? 1 : 0, deep + 1); };
  const on = new Map();  // each street that carries straight on: [past its start, past its end]
  for (const [x, z] of nodes) { if (rings.some(g => Math.hypot(x - g.x, z - g.z) < g.r + g.w + 4) || within(OWN, x, z) || within(ISLANDS, x, z)) continue;
    const arms = armsAt(x, z); if (arms.length < 2 || arms.length > 4 || arms.some(a => a.r.surf !== 0)) continue;
    let main = null; for (let i = 0; i < arms.length; i++) for (let j = i + 1; j < arms.length; j++) { const a = arms[i], b = arms[j], dot = a.dx * b.dx + a.dz * b.dz; if (a.r !== b.r && dot > (arms.length === 2 ? -.5 : -.8)) continue;  // (one that passes by is its own, round a bend too)
      const rank = [Math.min(a.r.cls, b.r.cls), Math.max(a.r.cls, b.r.cls), a.r === b.r || a.r.name && a.r.name === b.r.name ? 0 : 1, -Math.max(reach(a.r), reach(b.r)), dot]; if (!main || rank.reduce((s, v, k) => s || Math.sign(v - main.rank[k]), 0) < 0) main = { a, b, rank }; }
    if (!main) continue;
    for (const a of [main.a, main.b]) if (a.s === 0 || a.s === a.r.len) { if (!on.has(a.r)) on.set(a.r, [false, false]); on.get(a.r)[a.s === 0 ? 0 : 1] = true; }
    const across = new Set([main.a.r, main.b.r]), cross = arms.length === 4;
    for (const a of arms) { if (across.has(a.r) || a.r.flags & ONE || a.r.cls < main.rank[0] || a.room < 14) continue;
      if (!cross && (reach(main.a.r) < 200 || / (Court|Close|Place|Mews|Lane)$/.test(a.r.name) || court(a.r, a.way > 0 ? 1 : 0))) continue;
      const along = t => { const q = t <= a.room ? spot(a.r, a.s + a.way * t) : null; return q && { x: q.x, z: q.z, dx: -a.way * q.dx, dz: -a.way * q.dz }; };
      let at = null; for (let t = 0; t <= 20; t += .25) { const q = along(t); if (!q) break; if (inside(q.x, q.z, across) < -.35) { at = { ...q, t }; break; } }
      if (!at || out.spots.some(s => Math.hypot(s[0] - at.x, s[1] - at.z) < 4)) continue;  // (it has its line)
      giveWay(a.r, at, along, a.room, { half: a.r.w / 2 - .2, from: .16, tee: !cross, centre: dashesOut(a.r, a.s, a.way) });
      note(at.x, at.z, a.r.name, cross ? "crossroads" : "back street", at.t); } }

  // ---- the dashes the model leaves out. It lays one 3 m long and 0.32 m wide every 12 m or so along each piece of a street, but not within 6 m of an end
  // that's at a junction, even where the street carries straight on as another piece (a hole of 30 m at the side street), and some
  // don't come out where a side street's asphalt lies over them (LOST). In the middle of a crossroads there are none, and that's left so
  const lost = (x, z) => LOST.some(([a, b]) => Math.hypot(a - x, b - z) < .5);
  for (const r of R) { if (r.flags & (RING | ONE) || r.surf !== 0 || r.len <= 9 || r.w < 6 && r.cls > 1) continue; const n = Math.max(1, Math.round(r.len / 12)), step = r.len / n, ends = on.get(r) || [false, false], cut = [junction(r, 0), junction(r, 1)];
    for (let i = 0; i < n; i++) { const s = (i + .5) * step - 1.5, q = spot(r, Math.max(0, s)), mx = q.x + q.dx * 1.5, mz = q.z + q.dz * 1.5, first = cut[0] && s < 6, last = cut[1] && s + 3 > r.len - 6;
      if (first || last ? first && !ends[0] || last && !ends[1] || led.get(r)?.includes(first ? 0 : 1) : !lost(mx, mz)) continue;
      if (rings.some(g => Math.hypot(mx - g.x, mz - g.z) < g.r + g.w / 2 + 3) || within(OWN, mx, mz) || within(ISLANDS, mx, mz) || atFarm(mx, mz)) continue;
      out.dashes.push([q.x, q.z, q.x + q.dx * 3, q.z + q.dz * 3, .32]); note(mx, mz, r.name, "dash", 3); } }
  // (the edge of the town centre's own block cuts one of its dashes to half a metre outside the hotel on A'Beckett Street: the rest of it, from the cut.
  // Ash, 23 December 2026, with a picture of the end of the street)
  out.dashes.push([-99.66, -341.26, -97.14, -340.92, .32]); note(-98.4, -341.1, "A'Beckett Street", "dash", 3);

  for (const r of R) for (const s of broken(r)) { const q = spot(r, s), e = spot(r, s + 3); if (atFarm(q.x, q.z) || atFarm(e.x, e.z) || [0, 1, 2, 3].some(k => { const c = spot(r, s + k); return onBricks(c.x, c.z); })) out.skip.push([q.x, q.z]); }

  // ---- painted medians
  const touches = (o, r) => { for (let k = 0; k < o.p.length; k += 2) for (let q = 0; q + 3 < r.p.length; q += 2) if (segDist(o.p[k], o.p[k + 1], { ax: r.p[q], az: r.p[q + 1], bx: r.p[q + 2], bz: r.p[q + 3] }) < .75) return true; return false; };
  for (const [a, b] of forks) { const La = a.len, Lb = b.len, n = Math.max(2, Math.ceil(Math.max(La, Lb) / 2));
    // what cuts across between the two lanes (a street that only joins one of them from its outer side doesn't): no median there
    const by = new Set(); for (const r of [a, b]) for (let k = 0; k < r.p.length; k += 2) for (const s of near(r.p[k], r.p[k + 1])) by.add(s.r);
    const cross = [...by].filter(o => o !== a && o !== b && o.surf === 0 && !(o.flags & RING) && (touches(o, a) || touches(a, o)) && (touches(o, b) || touches(b, o)));
    let last = null, hatch = 0, far = 0;
    const nose = h => { if (h && h.spread > .08) out.lines.push([h.mx - h.ux * h.spread, h.mz - h.uz * h.spread, h.mx + h.ux * h.spread, h.mz + h.uz * h.spread, .15]); };
    for (let k = 0; k <= n; k++) { const t = k / n, p = back(a, 0, Math.min(La - 1e-4, La * t)), q = back(b, 1, Math.min(Lb - 1e-4, Lb * t)); if (!p || !q) continue;  // side by side: a from its start, b from its end
      const mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, sep = Math.hypot(q.x - p.x, q.z - p.z), ux = sep ? (q.x - p.x) / sep : 0, uz = sep ? (q.z - p.z) / sep : 0, spread = Math.max(0, sep / 2 - 1.85);
      let here = { mx, mz, ux, uz, spread, d: La * t };
      for (const o of cross) { for (let i = 0; i + 3 < o.p.length && here; i += 2) if (segDist(mx, mz, { ax: o.p[i], az: o.p[i + 1], bx: o.p[i + 2], bz: o.p[i + 3] }) < o.w / 2 + .6) here = null; if (!here) break; }
      if (here && last) {
        if (spread > .08 || last.spread > .08) for (const side of [-1, 1]) out.lines.push([last.mx + last.ux * last.spread * side, last.mz + last.uz * last.spread * side, mx + ux * spread * side, mz + uz * spread * side, .15]);
        else out.lines.push([last.mx, last.mz, mx, mz, .15]);
        if (spread > .95 && here.d >= hatch) { const hx = mx - last.mx, hz = mz - last.mz, hl = Math.hypot(hx, hz) || 1, reach = spread - .35;
          out.lines.push([mx - hx / hl * 1.2 - ux * reach, mz - hz / hl * 1.2 - uz * reach, mx + hx / hl * 1.2 + ux * reach, mz + hz / hl * 1.2 + uz * reach, .42]); hatch = here.d + 5; }
        far = Math.max(far, sep);
      }
      if (here && !last || !here && last) nose(here || last);  // its blunt end, where a street cuts across
      last = here; }
    nose(last);
    const A = endOf(a, 0), B = endOf(a, 1); note((A.x + B.x) / 2, (A.z + B.z) / 2, a.name, "median", far);
  }

  // ---- edge lines. The model lays a street as its points set out to each side, mitred at the bends, so the lines are too: each point's step out to the
  // driver's left of the way the points run, per metre of offset
  const outOf = h => { const n = h.p.length / 2, dir = k => { const dx = h.p[k * 2 + 2] - h.p[k * 2], dz = h.p[k * 2 + 3] - h.p[k * 2 + 1], d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; }, o = [];  // (dir: of the length from point k to the next)
    for (let k = 0; k < n; k++) { const a = dir(Math.max(0, k - 1)), b = dir(Math.min(n - 2, k)); let tx = a[0] + b[0], tz = a[1] + b[1]; const t = Math.hypot(tx, tz) || 1; tx /= t; tz /= t; const mitre = 1 / Math.max(.6, a[0] * tx + a[1] * tz); o.push([tz * mitre, -tx * mitre]); }
    return (s, off) => { let k = 0; while (k < n - 2 && h.cum[k + 1] < s) k++; const t = (s - h.cum[k]) / (h.cum[k + 1] - h.cum[k] || 1), x = h.p[k * 2] + (h.p[k * 2 + 2] - h.p[k * 2]) * t, z = h.p[k * 2 + 1] + (h.p[k * 2 + 3] - h.p[k * 2 + 1]) * t;
      return [x + (o[k][0] + (o[k + 1][0] - o[k][0]) * t) * off, z + (o[k][1] + (o[k + 1][1] - o[k][1]) * t) * off, x, z]; }; };
  for (const h of R) { if (h.cls !== 0 && !LINED.has(h.name) || h.flags & (RING | ONE) || h.surf !== 0) continue; const n = h.p.length / 2, off = h.w / 2 - (h.cls ? .5 : .75), cum = h.cum;
    if (h.len < 30) continue;
    const point = outOf(h), along = (x, z) => { let best = null; for (let k = 0; k + 1 < n; k++) { const ax = h.p[k * 2], az = h.p[k * 2 + 1], dx = h.p[k * 2 + 2] - ax, dz = h.p[k * 2 + 3] - az, len = cum[k + 1] - cum[k];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len * len || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (!best || d < best.d) best = { d, s: cum[k] + t * len, tx: dx / len, tz: dz / len }; } return best; };
    // where a street or a service road meets it: [how far along, half the gap, which side (1 the left of the way the points run, -1 the right, 0 both)]
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let k = 0; k < n; k++) { x0 = Math.min(x0, h.p[k * 2]); x1 = Math.max(x1, h.p[k * 2]); z0 = Math.min(z0, h.p[k * 2 + 1]); z1 = Math.max(z1, h.p[k * 2 + 1]); }
    const gaps = [];
    for (const o of A) { if (o === h || o.cls === 0) continue; const m = o.p.length / 2;
      for (let q = 0; q < m; q++) { const x = o.p[q * 2], z = o.p[q * 2 + 1]; if (x < x0 - 2 || x > x1 + 2 || z < z0 - 2 || z > z1 + 2) continue;
        const at = along(x, z); if (at.d > 1.5) continue;
        let side = 0; if (q === 0 || q === m - 1) { const j = q ? m - 2 : 1; side = (o.p[j * 2] - x) * at.tz - (o.p[j * 2 + 1] - z) * at.tx > 0 ? 1 : -1; }  // (it ends here: the side it leaves by)
        gaps.push([at.s, o.w / 2 + 3.5, side]); } }
    let painted = 0;
    for (const side of [1, -1]) for (let k = 0; k + 1 < n; k++) { let from = null;  // a length at a time, in 2 m steps, strokes of up to 12 m
      const steps = Math.max(1, Math.round((cum[k + 1] - cum[k]) / 2)), ds = (cum[k + 1] - cum[k]) / steps;
      const flush = to => { if (from !== null && to - from > .5) { const a = point(from, off * side), b = point(to, off * side); out.edges.push([a[0], a[1], b[0], b[1], .16]); painted += to - from; } from = null; };
      for (let i = 0; i < steps; i++) { const s = cum[k] + (i + .5) * ds, c = point(s, 0);
        const keep = !gaps.some(g => Math.abs(s - g[0]) < g[1] && (!g[2] || g[2] === side)) && !EDGED.some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), t = ((c[2] - ax) * dx + (c[3] - az) * dz) / len; return t > 3 && t < len + 1 && Math.abs((c[2] - ax) * dz - (c[3] - az) * dx) / len < 6; })  // (3 m into the near end of those, whose lines start square to the map, not to the road)
          && !rings.some(g => Math.hypot(c[2] - g.x, c[3] - g.z) < g.r + g.w / 2 + 3) && !(h.cls && c[3] > -1300);  // (up to there: APPROACH)
        if (!keep) flush(s - ds / 2); else { if (from === null) from = s - ds / 2; if (s + ds / 2 - from >= 12 - 1e-6) { flush(s + ds / 2); } } }
      flush(cum[k + 1]); }
    if (painted) note(h.p[0], h.p[1], h.name, "edge", painted);
  }
  // the lanes beside the splitter islands of the roundabouts out of town. The model narrows each from the whole road's width where it parts from the
  // other to 5 m, over 25 m; the outer edge is on the driver's left both ways, and there's a line by the island too where the two are clear of each other
  for (const h of R) { if (h.cls > 1 || !(h.flags & ONE) || h.flags & RING || h.surf !== 0) continue; const e = [0, 1].find(k => ringAt(endOf(h, k))); if (e === undefined) continue; const ring = ringAt(endOf(h, e)); if (!RURAL.some(([x, z]) => Math.hypot(x - ring.x, z - ring.z) < 12)) continue;
    const point = outOf(h), narrow = Math.min(h.w, 5), taper = Math.min(25, h.len / 2), wide = s => narrow + (h.w - narrow) * Math.max(0, 1 - (e ? s : h.len - s) / taper), far = endOf(h, 1 - e);
    const twin = R.find(o => o !== h && o.name === h.name && o.flags & ONE && ringAt(endOf(o, 1 - e)) === ring && Math.hypot(endOf(o, e).x - far.x, endOf(o, e).z - far.z) < 1.5);
    let painted = 0; for (const side of [1, -1]) { let run = []; const n = Math.round(h.len); for (let i = 0; i <= n; i++) { const s = h.len * i / n, q = point(s, (wide(s) / 2 - (side > 0 ? .75 : .5)) * side), c = point(s, 0);
      const ok = Math.hypot(q[0] - ring.x, q[1] - ring.z) > ring.r + ring.w / 2 + .6 && !(h.cls === 0 && ring.r > 20 && Math.abs(c[0] - ring.x) > HIGHWAY) && (side > 0 || twin && -inside(c[0], c[1], new Set([twin])) + twin.w / 2 > 6.2);
      if (ok) run.push([q[0], q[1]]); if (!ok || i === n) { if (run.length > 1) { stretch(run, .16); painted += run.length - 1; } run = []; } } }
    if (painted) note(endOf(h, e).x, endOf(h, e).z, h.name, "lane edge", painted); }
  for (const [ax, az, bx, bz] of APPROACH) { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 12)); for (let i = 0; i < n; i++) out.edges.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, ax + (bx - ax) * (i + 1) / n, az + (bz - az) * (i + 1) / n, .16]); }
  note(HUB[0], HUB[1], "Powlett Street", "approach", APPROACH.length);
  // ---- UNBROKEN, BARE and SIDES: the piece of that street that goes by both ends, and how far along it each of them is
  const pieceOf = (name, ...ends) => { let best = null; for (const r of R) { if (r.name !== name) continue; const S = ends.map(([x, z]) => { let b = [1e9, 0]; for (let k = 0; k + 1 < r.cum.length; k++) { const dx = r.p[k * 2 + 2] - r.p[k * 2], dz = r.p[k * 2 + 3] - r.p[k * 2 + 1], t = Math.max(0, Math.min(1, ((x - r.p[k * 2]) * dx + (z - r.p[k * 2 + 1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(r.p[k * 2] + dx * t - x, r.p[k * 2 + 1] + dz * t - z); if (d < b[0]) b = [d, r.cum[k] + t * (r.cum[k + 1] - r.cum[k])]; } return b; });
      const far = S.reduce((n, q) => n + q[0], 0); if (!best || far < best.far) best = { r, far, s: S.map(q => q[1]).sort((a, b) => a - b) }; } if (!best || best.far > 4) throw new Error(`road-lines: ${name} isn't where it was`); return best; };
  for (const [list, line] of [[UNBROKEN, true], [BARE, false]]) for (const [name, a, b] of list) { const { r, s: [s0, s1] } = pieceOf(name, a, b), mid = q => { const S = pieceOf(name, [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]); return S.r === r && S.s[0] > s0 && S.s[0] < s1; }, near2 = q => { let d = 1e9; for (let k = 0; k + 3 < r.p.length; k += 2) d = Math.min(d, segDist((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, { ax: r.p[k], az: r.p[k + 1], bx: r.p[k + 2], bz: r.p[k + 3] })); return d < .5; };
    for (const k of ["dashes", "lines"]) out[k] = out[k].filter(q => !(near2(q) && mid(q)));  // (what these rules had put there)
    for (const d of broken(r)) if (d + 3 > s0 && d < s1) { const q = spot(r, d); out.skip.push([q.x, q.z]); }  // (and what the model puts there)
    if (line) { const pts = []; for (let t = s0; ; t = Math.min(t + 1, s1)) { const q = spot(r, t); pts.push([q.x, q.z]); if (t >= s1) break; } stretch(pts, .16); } const q = spot(r, (s0 + s1) / 2); note(q.x, q.z, name, line ? "unbroken" : "bare", s1 - s0); }
  for (const [name, a, b, side, inn] of SIDES) { const { r, s: [s0, s1] } = pieceOf(name, a, b), point = outOf(r), off = r.w / 2 - inn, way = (point(s0, off)[1] < point(s0, -off)[1] ? 1 : -1) * side, pts = []; for (let t = s0; ; t = Math.min(t + 1, s1)) { pts.push(point(t, off * way).slice(0, 2)); if (t >= s1) break; } stretch(pts, .16); note(pts[0][0], pts[0][1], name, "bike lane", s1 - s0); }
  out.lines.push(...BIKES);
  out.lines.push(...wayIn(), ...reilly(), ...bpCorner()); note(-394, -659, "Sandy Mount Avenue", "by hand"); note(-131, -612, "Reilly Street", "by hand"); note(-12, -590, "Williams Street", "by hand");
  return out;
}

const ROOT = new URL("../../", import.meta.url), OUT = new URL("town3d/inverloch-lines.mjs", ROOT);
// the file: every stroke as five whole numbers, its two ends in centimetres from the one before's first end and its width in centimetres. Sorted, so neighbours are small steps apart
export function file(p) { const all = [...p.bars, ...p.lines, ...p.edges, ...p.dashes].map(s => s.map(v => Math.round(v * 100))).sort((a, b) => Math.floor(a[0] / 20000) - Math.floor(b[0] / 20000) || a[1] - b[1] || a[0] - b[0]);
  const n = []; let x = 0, z = 0; for (const [x0, z0, x1, z1, w] of all) { n.push(x0 - x, z0 - z, x1 - x0, z1 - z0, w); x = x0; z = z0; }
  const bytes = []; for (const v of n) { let u = v < 0 ? -v * 2 - 1 : v * 2; do { bytes.push(u & 127 | (u > 127 ? 128 : 0)); u >>>= 7; } while (u); }  // (zigzag, seven bits to a byte)
  const count = {}; for (const s of p.spots) count[s[3]] = (count[s[3]] || 0) + 1;
  return `// Written by tools/inverloch/road-lines.mjs from town3d/town.json: don't edit it, change that and run it again. Inverloch's road paint, ${all.length} strokes:\n// ${Object.entries(count).map(([k, v]) => `${v} ${k}`).join(", ")}.\n`
    + `// SKIP: where the model's own dashes that an unbroken line takes the place of start, in decimetres.\nexport const SKIP = ${JSON.stringify(p.skip.flatMap(q => q.map(v => Math.round(v * 10))))};\n`
    + `export const COUNT = ${all.length};\nexport const LINES = "${Buffer.from(bytes).toString("base64")}";\n`; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { roads, names } = JSON.parse(readFileSync(new URL("town3d/town.json", ROOT), "utf8")), p = plan(roads, names), text = file(p), count = {}; for (const s of p.spots) count[s[3]] = (count[s[3]] || 0) + 1;
  console.log(count, { bars: p.bars.length, lines: p.lines.length, edges: p.edges.length, dashes: p.dashes.length, bytes: text.length });
  if (process.argv.includes("--check")) { let old = ""; try { old = readFileSync(OUT, "utf8"); } catch { } if (old !== text) { console.error("town3d/inverloch-lines.mjs is out of date: run node tools/inverloch/road-lines.mjs"); process.exit(1); } console.log("the file is up to date"); }
  else { writeFileSync(OUT, text); console.log("wrote town3d/inverloch-lines.mjs"); }
}
