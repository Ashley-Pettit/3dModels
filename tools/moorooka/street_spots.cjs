// Where "Find your street" stands you (the front page, front_page.mjs): for every street in the model that has a name, a clear spot on the footpath about half way along it, looking down the
// street, written to local/moo/streets.json. Run it again if the streets, footpaths, fences or trees move a good way. It takes a few minutes, and doesn't take any pictures.
//   node tools/moorooka/street_spots.cjs http://localhost:8765/3dModels
// How to serve a build is at the top of open_town.cjs. A spot has nothing solid within 80 cm, isn't in a wall or on a road, keeps 14 m from the nearest corner where the street's long enough, and has nothing in
// its way for the first few steps. A street with nowhere like that is left out, and said so.
const fs = require("fs"), path = require("path"), { open, near, ROOT } = require("./open_town.cjs");
const OUT = path.join(ROOT, "local/moo/streets.json"), town = JSON.parse(fs.readFileSync(path.join(ROOT, "town3d/moorooka/town.json"), "utf8"));
const SKIP = /^(Crossover|Ipswich Motorway)$/;  // (not somewhere anyone lives, or could stand)
const pairs = L => Array.from({ length: L.length / 2 }, (_, i) => [L[i * 2] / 10, L[i * 2 + 1] / 10]), edge = pairs(town.boundary), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inside = (x, y, P = edge) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
// every street's points, 5 m apart: [x, z, which way it runs, half its width, a walking track?]
const streets = new Map(), all = [], segs = town.roads.filter(r => r[0] !== 7).flatMap(([, , , wide, , line]) => { const P = pairs(line); return P.slice(1).map((b, i) => [P[i], b, wide / 20]); });
// how far a spot is off the edge of the nearest road, whoever's it is (less than nothing: it's on one)
const offRoad = (x, z) => segs.reduce((t, [a, b, w]) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.min(t, Math.hypot(a[0] + dx * k - x, a[1] + dz * k - z) - w); }, 99);
for (const [kind, , , wide, name, line] of town.roads) { const P = pairs(line), id = all.length; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = far(a, b), n = Math.max(1, Math.round(l / 5)), d = [(b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)];
  for (let k = 0; k < n; k++) { const t = (k + .5) / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, d, wide / 20, kind === 7, name, id]; all.push(q); if (name >= 0) { const s = town.names[name]; if (!streets.has(s)) streets.set(s, []); streets.get(s).push(q); } } } }
// the way it runs: from one end of the line to the other, so the middle is the middle of the street and not of the list
const spots = []; const tries = [];
for (const [n, Q] of [...streets].sort((a, b) => a[0].localeCompare(b[0]))) { if (SKIP.test(n)) continue; const here = Q.filter(q => inside(q[0], q[1])), M = here.length > Q.length / 2, P = M ? here : Q, cx = P.reduce((t, q) => t + q[0], 0) / P.length, cz = P.reduce((t, q) => t + q[1], 0) / P.length;
  const corner = q => all.reduce((t, r) => r[5] === q[5] || r[4] !== q[4] ? t : Math.min(t, far(q, r)), 99), len = P.length * 5, C = [];
  for (const q of P) { const c = corner(q), away = far(q, [cx, cz]); for (const s of q[4] ? [0] : [1, -1]) for (const w of [1, -1]) { const [dx, dz] = [q[2][0] * w, q[2][1] * w], ox = -dz * s, oz = dx * s, off = q[4] ? 0 : q[3] + 1.8, x = q[0] + ox * off, z = q[1] + oz * off, ahead = P.filter(r => (r[0] - x) * dx + (r[1] - z) * dz > 5).length * 5;
    // (you look down the street and a little across it, at the houses on the other side: its middle, 26 m on)
    const yaw = q[4] ? Math.atan2(-dx, -dz) : Math.atan2(x - (q[0] + dx * 26 - ox * 3), z - (q[1] + dz * 26 - oz * 3)); if (Math.abs(x) > 1600 || Math.abs(z) > 1600 || (!q[4] && offRoad(x, z) < 1.2)) continue;
    C.push({ x, z, yaw, cost: away * .5 + (c < 14 && len > 60 ? (14 - c) * 6 : 0) + (ahead < 45 ? (45 - ahead) * .8 : 0) }); } }
  C.sort((a, b) => a.cost - b.cost); tries.push({ n, M, C: C.slice(0, 28) }); }
(async () => { const T = await open(process.argv[2], { quality: process.env.QUALITY || "medium", width: 640, height: 400 });
  const ask = [], ref = []; for (const [i, s] of tries.entries()) for (const [k, c] of s.C.entries()) for (const d of [0, 1.6, 3.2]) { ask.push([+(c.x - Math.sin(c.yaw) * d).toFixed(2), +(c.z - Math.cos(c.yaw) * d).toFixed(2)]); ref.push([i, k, d]); }
  console.log(tries.length, "streets,", ask.length, "places to look at"); const clear = await T.page.evaluate(near, ask), walls = await T.page.evaluate(L => L.map(([x, z]) => (BS.town.footWalls?.depth(x, z, 0, 0, .5) || 0) > 0 || !!BS.town.model.solidAt?.(x, z)), ask);
  for (const [j, [i, k, d]] of ref.entries()) { const c = tries[i].C[k]; if (walls[j] || clear[j][0] < (d ? .45 : .8)) c.no = `${d} m on: ${walls[j] ? "a wall" : clear[j]}`; }
  for (const s of tries) { const c = s.C.find(q => !q.no); if (!c) { console.log("LEFT OUT", s.n, s.C[0]?.no || "(off the edge)"); continue; } spots.push({ n: s.n, ...(s.M ? {} : { out: 1 }), at: [+c.x.toFixed(1), +c.z.toFixed(1), +Math.atan2(Math.sin(c.yaw), Math.cos(c.yaw)).toFixed(2)] }); }
  await T.close(); fs.writeFileSync(OUT, `{\n  "about": "Where Find your street stands you, on Moorooka Prime's front page: x east, z south, and the way you look. out: next door to Moorooka. Written by tools/moorooka/street_spots.cjs.",\n  "streets": [\n${spots.map(s => "    " + JSON.stringify(s)).join(",\n")}\n  ]\n}\n`);
  console.log(`${spots.length} streets in ${path.relative(ROOT, OUT)}, ${spots.filter(s => !s.out).length} of them in Moorooka`); process.exit(0); })().catch(e => { console.error(e); process.exit(2); });
