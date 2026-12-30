// Kerbs through the rest of Inverloch, with rounded corners and the grass brought up to them (Ash, 22 December 2026, number 5 on the ideas list:
// "Footpaths for the rest of town", whose proper kerbs stopped just past the shops). Where they run is worked out beforehand by
// tools/inverloch/kerbs.py and read from inverloch-kerbs-plan.json; this lays them on the streets as they really lie, once, as the town opens.
//
// Across a street's edge, going out onto the verge: a strip of concrete channel on the road, a 7 cm kerb, then the ground sloping down to where it was
// (the model's streets stand 22 to 30 cm above the grass). The slope is drawn with the ground's own material, so a painted driveway carries on up it.
//
//   drive   a painted driveway: the kerb drops to 1 cm, and the ground still comes up to it
//   ramp    a footpath: flush, with a ramp of concrete down to the path
//   flat    a driveway somebody's built that the kerb's to go right across, flush, however wide it is (the BP's), or one of the town's own lanes or drives turning off: those come with the way they
//           run and what they're made of, and have a ramp from the kerb down to them. (The kerb stopped dead each side of a lane: Ash, 29 December 2026, "Fix the list known issues")
//   apron   a driveway someone has built in front of a house, or paving with a kerb of its own. Not in the plan: found by `seen`, which looks at every
//           piece as it's added to the town. Up to 9 m of it, the kerb goes flush and the grass stops; more than that, the kerb stops as well
//   walk    a footpath running right along behind the kerb: concrete from one to the other, and no grass (The Esplanade, along The Glade)
//
// Nothing here runs as you play but `frame` (which squares are near enough to draw) and `top` (what you're standing on).

const CHANNEL = .32, BACK = .2, UP = .07, BANK = 1.15;                      // metres: the channel's width, the kerb's back edge, its height, the grass's width
const STEP = 6, EASE = .5, FEATHER = .7, OWN = 9, LEAST = 4;                           // the longest straight piece, how quickly a kerb drops, how quickly the grass comes back, how much paving counts as somebody's own, and the least kerb worth having
const ASPHALT = .135;                                                        // a street or lane is nearly always this far over the ground, and a path 11 cm. (Hillside Avenue is 11 cm as well)
const REACH = 2.6;                                                           // how far to look for a street's edge where it isn't where the plan has it: a turning lane somebody added, or a roundabout
const TILE = 240, CELL = 16;
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = (...c) => c.map(lin);
const GREY = rgb(.62, .6, .55), PALE = rgb(.8, .78, .73), PATH = [.517, .498, .456];  // (a ramp the colour the model's footpaths come out, seen from above at midday: 196, 190, 176)
const LANE = { 1: [.438, .345, .201], 3: PATH };  // (and the colours its lanes do, the same way: gravel and concrete. Asphalt ones are laid with the asphalt, `tar`)
const key = (i, j) => (i + 4096) * 16384 + j + 4096;

// the plan, unpacked: centimetres to metres, steps to places
export function unpack(plan) {
  const line = p => { const out = new Float64Array(p.length); let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; out[i] = x / 100; out[i + 1] = z / 100; } return out; };
  const runs = plan.runs.map(r => { const p = line(r.p), n = p.length / 2, far = new Float64Array(n); for (let i = 1; i < n; i++) far[i] = far[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
    const m = list => (list || []).map(([a, b]) => [a / 100, b / 100]); return { p, far, long: far[n - 1], round: !!r.round, drive: m(r.drive), flat: m(r.flat), lane: (r.flat || []).filter(q => q.length > 2).map(([a, b, x, z, of, back]) => [a / 100, b / 100, x / 100, z / 100, LANE[of] || "tar", back ? back / 100 : BANK]), ramp: (r.ramp || []).map(([a, b, x, z]) => [a / 100, b / 100, (x || 0) / 100, (z || 0) / 100]), grass: (r.grass || []).map(m), walk: (r.walk || []).map(m), cover: [], tar: [], mine: [] }; });
  const corners = plan.corners.map(([p, marks, tris]) => { const q = line(p), n = marks.length; let x = 0, z = 0, k = 0; for (let i = 0; i < n; i++) if (marks[i] === "-") { x += q[i * 2]; z += q[i * 2 + 1]; k++; } return { p: q, marks, tris, x: x / (k || 1), z: z / (k || 1), taken: false }; });
  const under = (plan.under || []).map(([h, p, tris]) => ({ h: h / 100, p: line(p), tris }));
  return { runs, corners, under };
}

// spans of [from, to], put in order and joined up where they're less than `gap` apart
export function joinSpans(list, gap = .4) { const out = []; for (const [a, b] of [...list].sort((p, q) => p[0] - q[0])) { const l = out[out.length - 1]; if (l && a - l[1] < gap) l[1] = Math.max(l[1], b); else out.push([a, b]); } return out; }

// The ones of these [from, to, …] that are within `reach` of a place, for places that come more or less in order
function nearby(list, reach) { const L = [...list].sort((p, q) => p[0] - q[0]), out = []; let k = 0; return s => { while (k > 0 && L[k - 1][1] + reach >= s) k--; while (k < L.length && L[k][1] + reach < s) k++; out.length = 0; for (let i = k; i < L.length && L[i][0] - reach <= s; i++) out.push(L[i]); return out; }; }

export function makeKerbs(plan, { road, ground }) {
  const { runs, corners, under } = unpack(plan), cells = new Map(), wide = new Set(), spots = new Map(), stamp = [];
  let segs = 0; const R = [], I = [];  // each straight bit: its run, and which of the run's points it ends at
  runs.forEach((r, k) => { for (let i = 1; i < r.far.length; i++) { const id = segs++; R.push(k); I.push(i); stamp.push(0); const ax = r.p[i * 2 - 2], az = r.p[i * 2 - 1], bx = r.p[i * 2], bz = r.p[i * 2 + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8));
    for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n; for (const ox of [-2, 2]) for (const oz of [-2, 2]) { const c = key(Math.floor((x + ox) / CELL), Math.floor((z + oz) / CELL)); let l = cells.get(c); if (!l) cells.set(c, l = []); if (l[l.length - 1] !== id && !l.includes(id)) l.push(id); }
      for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) wide.add(key(Math.floor(x / CELL) + u, Math.floor(z / CELL) + v)); } } });
  for (const c of corners) { const k = key(Math.floor(c.x / CELL), Math.floor(c.z / CELL)); (spots.get(k) || spots.set(k, []).get(k)).push(c); }

  // A piece somebody has added to the town. If it's flat, low and not grass, note where it lies along a kerb. (A picture laid on the ground doesn't
  // count: they're mostly lawn. Asphalt goes on a list of its own, and can have filled in a corner already.)
  let turn = 0;
  function seen(part) {
    const P = part?.positions; if (!P || P.length < 9 || part.map || part.roadOverlay || (part.opacity ?? 1) < .95) return;
    const M = part.matrix, lies = !!part.onGround, X = part.indices, n = X ? X.length : P.length / 3, K = part.colors, own = part.color || [1, 1, 1], wet = !!part.wetAsphalt; if (M && (Math.abs(M[13]) > 5000 || !M[0] && !M[1] && !M[2])) return;  // (parked out of sight)
    const v = [0, 0, 0, 0, 0, 0, 0, 0, 0], upright = !M || !M[1] && !M[4] && !M[6] && !M[9];
    for (let t = 0; t + 2 < n; t += 3) {
      if (upright) { const a = (X ? X[t] : t) * 3, b = (X ? X[t + 1] : t + 1) * 3, c = (X ? X[t + 2] : t + 2) * 3, y = P[a + 1]; if (Math.max(Math.abs(P[b + 1] - y), Math.abs(P[c + 1] - y)) > 1.5 && !lies) continue; const ux = P[b] - P[a], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wz = P[c + 2] - P[a + 2]; if (Math.abs(uz * wx - ux * wz) < .01) continue; }  // (most of a house is walls: past those quickly)
      for (let c = 0; c < 3; c++) { const i = (X ? X[t + c] : t + c) * 3, x = P[i], y = P[i + 1], z = P[i + 2]; if (M) { v[c * 3] = M[0] * x + M[4] * y + M[8] * z + M[12]; v[c * 3 + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; v[c * 3 + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; } else { v[c * 3] = x; v[c * 3 + 1] = y; v[c * 3 + 2] = z; } }
      const mx = (v[0] + v[3] + v[6]) / 3, mz = (v[2] + v[5] + v[8]) / 3; if (!wide.has(key(Math.floor(mx / CELL), Math.floor(mz / CELL)))) continue;
      const ux = v[3] - v[0], uy = v[4] - v[1], uz = v[5] - v[2], wx = v[6] - v[0], wy = v[7] - v[1], wz = v[8] - v[2], ny = uz * wx - ux * wz, nx = uy * wz - uz * wy, nz = ux * wy - uy * wx; if (Math.abs(ny) < .02 || Math.abs(ny) < .85 * Math.hypot(nx, ny, nz)) continue;
      const lift = c => v[c * 3 + 1] - (lies ? 0 : ground(v[c * 3], v[c * 3 + 2])); if ([0, 1, 2].some(c => { const h = lift(c); return h > .45 || h < -.25; })) continue;
      if (!wet) { const i = (X ? X[t] : t) * 3, r = (K ? K[i] : 1) * own[0], g = (K ? K[i + 1] : 1) * own[1], b = (K ? K[i + 2] : 1) * own[2]; if (g > r * 1.12 && g > b * 1.3) continue; }
      const side = ny > 0 ? 1 : -1, x0 = Math.min(v[0], v[3], v[6]) - .8, x1 = Math.max(v[0], v[3], v[6]) + .8, z0 = Math.min(v[2], v[5], v[8]) - .8, z1 = Math.max(v[2], v[5], v[8]) + .8; turn++;
      // which side of each of its three edges a spot is on: more than nothing is in
      const edge = (c, x, z) => { const a = c * 3, b = (c + 1) % 3 * 3; return ((v[b + 2] - v[a + 2]) * (x - v[a]) - (v[b] - v[a]) * (z - v[a + 2])) * side; };
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
        for (const c of spots.get(key(i, j)) || []) if (!c.taken && edge(0, c.x, c.z) > 0 && edge(1, c.x, c.z) > 0 && edge(2, c.x, c.z) > 0) c.taken = true;
        for (const id of cells.get(key(i, j)) || []) { if (stamp[id] === turn) continue; stamp[id] = turn;
          const r = runs[R[id]], q = I[id] * 2, ax = r.p[q - 2], az = r.p[q - 1], dx = r.p[q] - ax, dz = r.p[q + 1] - az, L = Math.hypot(dx, dz) || 1, ox = dz / L * .55, oz = -dx / L * .55; let a = 0, b = 1;  // (the line 55 cm out from the kerb)
          for (let c = 0; c < 3 && a < b; c++) { const f = edge(c, ax + ox, az + oz), g = edge(c, ax + dx + ox, az + dz + oz); if (f < 0 && g < 0) b = -1; else if (f < 0) a = Math.max(a, f / (f - g)); else if (g < 0) b = Math.min(b, f / (f - g)); }
          if (b > a) (wet ? r.tar : r.cover).push([r.far[I[id] - 1] + a * L, r.far[I[id] - 1] + b * L]); }
      }
    }
  }

  // No kerb inside this ring, [[x, z], ...]: somebody has moved the street's edge there and laid one of their own (outside the bakery: invCentreFootpaths)
  function leave(ring) {
    const within = (x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [p, q] = ring[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
    // (only what the ring's own box reaches: it's every kerb in town, at every 40 cm, for each ring, and nearly all of it is streets away. Looking at the lot made 1.5 GB of short lists as the town opened)
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const misses = (ax, az, bx, bz) => Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(az, bz) < z0 || Math.min(az, bz) > z1;
    for (const c of corners) if (within(c.x, c.z)) c.taken = true;
    for (const r of runs) for (let i = 1; i < r.far.length; i++) { if (misses(r.p[i * 2 - 2], r.p[i * 2 - 1], r.p[i * 2], r.p[i * 2 + 1])) continue; const L = r.far[i] - r.far[i - 1], n = Math.max(1, Math.ceil(L / .4)); for (let k = 0; k < n; k++) { const t = (k + .5) / n; if (within(r.p[i * 2 - 2] + (r.p[i * 2] - r.p[i * 2 - 2]) * t, r.p[i * 2 - 1] + (r.p[i * 2 + 1] - r.p[i * 2 - 1]) * t)) r.mine.push([r.far[i - 1] + L * k / n, r.far[i - 1] + L * (k + 1) / n]); } }
  }

  // The corners' asphalt, as heights over the ground: each spot on a street is as high as the street, and the curve goes evenly from one to the other. Where a street
  // rises or dips between two of those spots by more than 2 cm, the corner's edge goes with it: it ran straight on, up to 10 cm over the street or under it, and the lawn
  // showed through between them (26 December 2026)
  function cornerParts() {
    const over = (x, z) => { const y = road(x, z); return y == null ? null : y - ground(x, z); }, out = [];
    for (const c of corners) { if (c.taken) continue; const n = c.marks.length, h = new Array(n).fill(null);
      // (where the model draws a street narrower than the plan has it, on out to where it is)
      for (let i = 0; i < n; i++) if (c.marks[i] === "s") { const x = c.p[i * 2], z = c.p[i * 2 + 1], l = Math.hypot(x - c.x, z - c.z) || 1, ux = (x - c.x) / l, uz = (z - c.z) / l, first = over(x, z); h[i] = first;
          for (let o = .15; !(h[i] >= ASPHALT) && o < 2.5; o += .15) { const q = over(x + ux * o, z + uz * o); if (q == null || first != null && q < ASPHALT) continue; c.p[i * 2] = x + ux * (o + .2); c.p[i * 2 + 1] = z + uz * (o + .2); h[i] = over(c.p[i * 2], c.p[i * 2 + 1]) ?? q; if (first == null && q < ASPHALT) break; } }
      if (h.filter(v => v != null).length < 2) { c.taken = true; continue; }  // (there's no street here now)
      const from = h.findIndex(v => v != null); for (let k = 0; k < n;) { const i = (from + k) % n; if (h[i] != null) { k++; continue; } let e = k; while (h[(from + e) % n] == null) e++; const a = h[(from + k - 1) % n], b = h[(from + e) % n]; for (let q = k; q < e; q++) h[(from + q) % n] = a + (b - a) * (q - k + 1) / (e - k + 1); k = e; }
      const at = i => [c.p[i * 2], h[i], c.p[i * 2 + 1]], bends = c.marks.split("").map((_, i) => { const j = (i + 1) % n, a = at(i), b = at(j), m = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .8), P = [a]; if (m < 2 || c.marks[i] !== "s" || c.marks[j] !== "s") return [];
        for (let k = 1; k < m; k++) { const [x, y, z] = [0, 1, 2].map(q => a[q] + (b[q] - a[q]) * k / m); P.push([x, over(x, z) ?? y, z]); } P.push(b);
        const go = (f, l) => { let most = .02, at = 0; for (let k = f + 1; k < l; k++) { const o = Math.abs(P[k][1] - P[f][1] - (P[l][1] - P[f][1]) * (k - f) / (l - f)); if (o > most) { most = o; at = k; } } return at ? [...go(f, at), P[at], ...go(at, l)] : []; }; return go(0, m); });
      const lay = (...T) => { const P = T.map(at), side = T.map((i, k) => bends[i].length && T[(k + 1) % 3] === (i + 1) % n ? bends[i] : []);
        const ring = P.flatMap((p, k) => [p, ...side[k]]), one = side.filter(s => s.length).length === 1, from = one ? P[(side.findIndex(s => s.length) + 2) % 3] : ring.length > 3 ? [0, 1, 2].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3) : P[0];
        for (let k = 0; k < ring.length; k++) { const p = ring[k], q = ring[(k + 1) % ring.length]; if (p !== from && q !== from) out.push(...from, ...q, ...p); } };
      if (c.tris) for (let t = 0; t < c.tris.length; t += 3) lay(c.tris[t], c.tris[t + 1], c.tris[t + 2]); else for (let i = 1; i + 1 < n; i++) lay(0, i, i + 1); }
    return new Float32Array(out);
  }

  // The asphalt that goes in under a street where a car park meets it, so there's no grass to be seen between them (tools/inverloch/seams.py)
  function underParts() { const out = []; for (const u of under) for (let t = 0; t < u.tris.length; t += 3) for (const i of [u.tris[t], u.tris[t + 2], u.tris[t + 1]]) out.push(u.p[i * 2], u.h, u.p[i * 2 + 1]); return new Float32Array(out); }

  // The kerbs, in squares: { x, z, kerb: { pos, col, idx }, bank: { pos, idx } }. The corners have to be in first
  const laid = [], laidCells = new Map();
  function build() {
    const tiles = new Map(), tar = [], stats = { metres: 0, aprons: 0, own: 0, moved: 0, left: 0 };
    const tile = (x, z) => { const i = Math.floor(x / TILE), j = Math.floor(z / TILE), k = key(i, j); let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (i + .5) * TILE, z: (j + .5) * TILE, kerb: { pos: [], col: [], idx: [] }, bank: { pos: [], idx: [] } }); return t; };
    for (const r of runs) {
      const N = r.far.length, cover = joinSpans(r.cover).filter(([a, b]) => b - a > 1), asked = ([a, b]) => r.flat.some(([c, d]) => a < d && b > c), own = [...cover.filter(q => q[1] - q[0] > OWN && !asked(q)), ...joinSpans(r.mine)], apron = [...[...cover, ...joinSpans(r.tar).filter(([a, b]) => b - a > 1)].filter(([a, b]) => b - a <= OWN), ...r.flat].map(([a, b]) => [a - .08, b + .08]); stats.aprons += apron.length; stats.own += own.length;
      const cut = [...r.ramp.map(([a, b]) => [a - .1, b + .1]), ...apron], drop = [...cut.map(c => [...c, 0]), ...r.drive.map(c => [...c, .14])];
      const ownAt = nearby(own, 0), cutAt = nearby(cut, FEATHER), dropAt = nearby(drop, EASE), wide = g => [g[0][0], g[g.length - 1][0], g], grassAt = nearby(r.grass.map(wide), .3), walkAt = nearby(r.walk.map(wide), 0);
      const way = i => { const L = r.far[i] - r.far[i - 1] || 1; return [(r.p[i * 2] - r.p[i * 2 - 2]) / L, (r.p[i * 2 + 1] - r.p[i * 2 - 1]) / L]; };
      const spot = (s, i) => { const d = way(i), t = (s - r.far[i - 1]) / (r.far[i] - r.far[i - 1] || 1); let nx = d[1], nz = -d[0], m = 1; const next = Math.abs(r.far[i] - s) < .002 ? i + 1 < N ? way(i + 1) : r.round ? way(1) : null : s < .002 && r.round ? way(N - 1) : null;
        if (next) { const ax = nx + next[1], az = nz - next[0], l = Math.hypot(ax, az); if (l > .3) { nx = ax / l; nz = az / l; m = 1 / Math.max(.5, nx * d[1] - nz * d[0]); } }
        return { x: r.p[i * 2 - 2] + (r.p[i * 2] - r.p[i * 2 - 2]) * t, z: r.p[i * 2 - 1] + (r.p[i * 2 + 1] - r.p[i * 2 - 1]) * t, nx: nx * m, nz: nz * m }; };

      // One place along it: where the street's edge really is, how high, and what the kerb and the grass do there. Null where there's no edge to have one.
      // `lead` is how far over the edge was just before
      // (the inner edge of the channel lies on the road itself: worked out from the ground, it went under wherever the road doesn't follow the ground across)
      const channel = (x, z, y) => { const r = road(x, z); return r != null && Math.abs(r - y) < .25 ? r : y; };
      const station = (s, i, lead) => {
        for (const q of ownAt(s)) if (s > q[0] + .01 && s < q[1] - .01) return null; let inCut = false; const cuts = cutAt(s); for (const q of cuts) if (s >= q[0] - .001 && s <= q[1] + .001) inCut = true;
        const { x, z, nx, nz } = spot(s, i), over = o => { const X = x + nx * o, Z = z + nz * o, y = road(X, Z); return y == null ? null : [y, y - ground(X, Z)]; }, tar = o => { const q = over(o); return q && q[1] > .03 ? q[0] : null; };
        let e = inCut ? lead : 0, y = tar(e - .06); const half = (a, b, there) => { for (let k = 0; k < 6; k++) { const c = (a + b) / 2; if (there(c)) a = c; else b = c; } return a; };
        if (y == null) { const none = o => o < .8 ? tar(-o) == null : !(over(-o)?.[1] >= ASPHALT); let o = .2; while (o < REACH && none(o)) o += .15; if (o >= REACH) return null; e = -half(o - .15, o, none) - .02; y = tar(e - .06); if (y == null) return null; stats.moved++; }
        // the same street carrying on past where it's meant to end, not a path beside it, which is lower
        else if (!inCut) { const low = y - ground(x - nx * .06, z - nz * .06) < ASPHALT, more = o => { const q = over(o); return !!q && (q[1] >= ASPHALT || low && q[1] > .03 && q[0] > y - .08); };
          if (more(.35)) { let o = .5; while (o < REACH && more(o)) o += .15; if (o >= REACH) return null; e = half(o - .15, o, more); y = tar(e - .06); if (y == null || more(e + .35)) return null; stats.moved++; } }
        // (across a lane's opening it's as high as the street: a lane lies 6 cm lower, and where the street's edge falls a hand short, on a bend, the kerb dipped to the lane in the middle of it)
        const lane = inCut && r.lane.some(([a, b]) => s > a - .1 && s < b + .1); if (lane) { const q = tar(e - .35); if (q != null && q > y + .025) y = q; }
        const out = o => [x + nx * (e + o), z + nz * (e + o)], y0 = Math.max(channel(x + nx * (e - CHANNEL), z + nz * (e - CHANNEL), y), lane ? y - .02 : -99), end = r.round ? 9 : Math.min(s, r.long - s);
        let up = Math.min(1, end / EASE), grow = Math.min(1, end / FEATHER); for (const [a, b, low] of dropAt(s)) { const o = s < a ? a - s : s > b ? s - b : 0; if (o < EASE) up = Math.min(up, low + (1 - low) * o / EASE); } for (const q of cuts) { const o = s < q[0] ? q[0] - s : s > q[1] ? s - q[1] : 0; if (o < FEATHER) grow = Math.min(grow, o / FEATHER); }
        const along = g => { let k = 0; while (k < g.length - 1 && g[k + 1][0] < s) k++; const a = g[k], b = g[Math.min(k + 1, g.length - 1)]; return b[0] > a[0] ? a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))) : a[1]; };
        let w = BANK; for (const [, , g] of grassAt(s)) w = Math.min(w, along(g)); const path = walkAt(s).find(([a, b]) => s > a - .02 && s < b + .02); if (path) w = along(path[2]);
        // (concrete ends on the path, a hair over it; grass ends on the ground)
        w = Math.max(.03, w * grow); const top = y + .014 + UP * up, foot = out(BACK + w), g0 = ground(...foot), fy = Math.min(path ? Math.max(road(...foot) ?? 0, g0 + .118) + .006 : g0 + .012, top - .007), p = (o, h) => { const q = out(o); return [q[0], h, q[1]]; }, [ex, ez] = out(0);
        return { s, i, e, y, x: ex, z: ez, nx, nz, top, w, inCut, paved: !!path, lift: path ? fy - g0 : 0, t: null, kerb: [p(-CHANNEL, y0 + .015), p(0, y + .015), p(.05, top - .005), p(BACK, top)], bank: [p(BACK - .03, top - .007), [foot[0], fy, foot[1]]] };
      };

      const at = [0, r.long]; for (let i = 1; i < N; i++) { at.push(r.far[i]); const L = r.far[i] - r.far[i - 1], n = Math.ceil(L / STEP); for (let k = 1; k < n; k++) at.push(r.far[i - 1] + L * k / n); }
      for (const [a, b] of drop) at.push(a - EASE, a, b, b + EASE); for (const [a, b] of cut) at.push(a - FEATHER, b + FEATHER); for (const [a, b] of own) at.push(a, b); for (const g of [...r.grass, ...r.walk]) for (const [s] of g) at.push(s); if (!r.round) at.push(EASE, FEATHER, r.long - EASE, r.long - FEATHER);
      // Laid in pieces, each as long as it can be: closer together where the street's edge moves, where it stops, and where it rises or dips between two of them
      const bits = []; let i = 1, was = null, wasS = 0;
      // Where the street rises above a straight line from a to b (or drops well under it), or 0. It lies over the ground much the same way all along, and the ground is 20 times quicker to look up
      const crease = (a, sa, b, sb) => { const L = sb - sa, n = Math.ceil(L / .7), ax = a.x - a.nx * .15, az = a.z - a.nz * .15, dx = b.x - b.nx * .15 - ax, dz = b.z - b.nz * .15 - az, g0 = ground(ax, az), g1 = ground(ax + dx, az + dz); let most = 0, at = 0;
        for (let k = 1; k < n; k++) { const t = k / n, o = ground(ax + dx * t, az + dz * t) - g0 - (g1 - g0) * t, v = o > 0 ? o / .008 : -o / .025; if (v > most) { most = v; at = t; } } if (most > 1) return sa + Math.min(L - .25, Math.max(.25, L * at));
        if (L < 1.2) return 0; const e = .06 - .15, off = t => { const y = road(ax + dx * t - a.nx * e, az + dz * t - a.nz * e); return y != null && Math.abs(y - a.y - (b.y - a.y) * t) > .005; }; return off(.5) || L > 2.4 && (off(.25) || off(.75)) ? (sa + sb) / 2 : 0; };
      const lap = (a, sa, b, sb, seg, deep) => { const L = sb - sa; if (!a && !b) return;
        if (L > .5 && deep < 7) { let s = !a !== !b || Math.abs(a.e - b.e) > .12 ? (sa + sb) / 2 : 0; if (!s && L > .8) s = crease(a, sa, b, sb);
          if (s) { const c = station(s, seg, a ? a.e : b.e); lap(a, sa, c, s, seg, deep + 1); lap(c, s, b, sb, seg, deep + 1); return; } }
        if (a && b && Math.abs(a.e - b.e) < .5) bits.push([a, b]); };
      const S = at.filter(s => s >= 0 && s <= r.long).sort((a, b) => a - b); let last = -1, corner = 0;
      for (const s of S) { while (corner < N - 1 && r.far[corner] < s - .03) corner++; if (s - last < (Math.abs(r.far[corner] - s) < .03 ? 1e-6 : .06)) continue;
        while (i < N - 1 && r.far[i] < s - .001) i++; const me = station(s, i, was ? was.e : 0); if (!me) stats.left++; if (last >= 0) lap(was, wasS, me, s, i, 0); was = me; wasS = s; last = s; }
      // Where the road comes up through the channel between two spots, by a centimetre or three, the channel goes up over it. (Dark bites out of the concrete, in 355
      // places. Ash, 23 December 2026: "look around inverloch for random artifacts like this one")
      for (const [p, q] of bits) { const L = q.s - p.s; let up = 0; for (const t of L > 1.2 ? [.25, .5, .75] : [.5]) for (const o of L > .6 ? [.03, .6] : [.03]) { const at = k => (p.kerb[0][k] + (q.kerb[0][k] - p.kerb[0][k]) * t) * (1 - o) + (p.kerb[1][k] + (q.kerb[1][k] - p.kerb[1][k]) * t) * o, d = (road(at(0), at(2)) ?? -99) - at(1) + .014; if (d > up && d < .12) up = d; }
        if (up) for (const e of [p, q]) for (const v of [e.kerb[0], e.kerb[1]]) v[1] = Math.max(v[1], Math.min(v[1] + up, e.top + .004)); }
      // (a metre or two of it left between other things isn't worth having)
      for (let a = 0; a < bits.length;) { let b = a; while (b + 1 < bits.length && bits[b + 1][0] === bits[b][1]) b++; if (bits[b][1].s - bits[a][0].s > LEAST || r.long < LEAST) for (let k = a; k <= b; k++) { const [p, q] = bits[k]; lay(tile((p.x + q.x) / 2, (p.z + q.z) / 2), p, q, stats); } a = b + 1; }

      // the ramps down to the paths: from the road's edge to a metre and a bit out, where the path itself carries on
      // (they run the way the path runs, and end square across it: they were square to the kerb, so where a path meets a corner at an angle its ramp stuck out
      // either side of it. Ash, 23 December 2026: "Looks blocky")
      // (and at the back of the kerb they're a centimetre over it. They were level with it, so where a street bends or dips a sliver of the kerb came through: Mariner Place, 29 December 2026)
      // (a lane's goes down to the lane, which lies 6 cm or so under the street. Where somebody's paved over it, that's the way up already)
      const paved = [...cover, ...joinSpans(r.tar)];
      for (const [a, b, dx, dz, lane, back = BANK] of [...r.ramp, ...r.lane]) { const m = (a + b) / 2; if ([...own, ...(lane ? paved : apron)].some(q => m > q[0] && m < q[1])) continue;
        const at = []; for (let s = a, n = Math.max(2, Math.ceil((b - a) / .5)), k = 0; k <= n; k++, s = a + (b - a) * k / n) { let i = 1; while (i < N - 1 && r.far[i] < s) i++; at.push(station(s, i, 0)); } if (at.some(q => !q)) continue;
        const mid = at[at.length >> 1], [wx, wz] = dx || dz ? [dx, dz] : [mid.nx, mid.nz], go = q => Math.max(.4, wx * q.nx + wz * q.nz), end = Math.max(...at.map(q => q.x * wx + q.z * wz + BACK / go(q))) + back, fx = mid.x + wx * (end - mid.x * wx - mid.z * wz), fz = mid.z + wz * (end - mid.x * wx - mid.z * wz), f = road(fx, fz); if (lane ? f == null || f > mid.y - .02 : f != null && f > mid.y - .05 && f - ground(fx, fz) > ASPHALT) continue;
        const e = at.map(q => { const k = BACK / go(q), l = end - q.x * wx - q.z * wz, X = q.x + wx * l, Z = q.z + wz * l; return [[q.x - q.nx * .02, q.y + .012, q.z - q.nz * .02], [q.x + wx * k, q.y + .024, q.z + wz * k], [X, lane ? (road(X - wx * .1, Z - wz * .1) ?? ground(X, Z) + f - ground(fx, fz)) + .012 : ground(X, Z) + .122, Z]]; });
        if (lane === "tar") { for (let k = 0; k + 1 < e.length; k++) tar.push(...e[k][1], ...e[k + 1][2], ...e[k][2], ...e[k][1], ...e[k + 1][1], ...e[k + 1][2]); continue; }  // (from the back of the kerb, so the kerb shows right across)
        const t = tile(e[0][0][0], e[0][0][2]).kerb, o = t.pos.length / 3; for (const q of e) for (const v of q) { t.pos.push(...v); t.col.push(...(lane || PATH)); } for (let k = 0; k + 1 < e.length; k++) for (let j = 0; j < 2; j++) { const u = o + k * 3 + j; t.idx.push(u, u + 4, u + 1, u, u + 3, u + 4); } }
    }
    // (`tar` is how far over the ground, as what's laid on the ground is given to the model, which adds the ground itself. They were given as the height they're at, so every one of them hung in the air
    // as far over the ground as that is over the sea, seen only from above: 30 December 2026)
    const low = new Float32Array(tar); for (let i = 0; i < low.length; i += 3) low[i + 1] -= ground(low[i], low[i + 2]);
    return { tiles: [...tiles.values()], stats, tar: low };
  }
  const TONE = [GREY, GREY, PALE, PALE];
  function lay(t, a, b, stats) {
    const K = t.kerb, B = t.bank; stats.metres += b.s - a.s;
    const row = q => { if (q.t !== t) { q.t = t; q.k = K.pos.length / 3; for (let j = 0; j < 4; j++) { const v = q.kerb[j], c = TONE[j]; K.pos.push(v[0], v[1], v[2]); K.col.push(c[0], c[1], c[2]); } q.b = -1; } }, edge = q => { if (q.b < 0) { q.b = B.pos.length / 3; const [u, w] = q.bank; B.pos.push(u[0], u[1], u[2], w[0], w[1], w[2]); } };
    row(a); row(b); for (let j = 0; j < 3; j++) K.idx.push(a.k + j, b.k + j + 1, a.k + j + 1, a.k + j, b.k + j, b.k + j + 1);
    const bank = !(a.inCut && b.inCut), paved = bank && a.paved && b.paved; if (paved) { const k = K.pos.length / 3; for (const q of [a, b]) for (const v of [q.kerb[3], q.bank[1]]) { K.pos.push(...v); K.col.push(...PATH); } K.idx.push(k, k + 3, k + 1, k, k + 2, k + 3); } else if (bank) { edge(a); edge(b); B.idx.push(a.b, b.b + 1, a.b + 1, a.b, b.b, b.b + 1); }
    // for `top`: this bit, a kerb and what's behind it
    const id = laid.length / 12; laid.push(a.x, a.z, b.x, b.z, (a.nx + b.nx) / 2, (a.nz + b.nz) / 2, a.top, b.top, bank ? a.w : 0, bank ? b.w : 0, paved ? a.lift : 0, paved ? b.lift : 0);
    const x0 = Math.min(a.x, b.x) - 1.6, x1 = Math.max(a.x, b.x) + 1.6, z0 = Math.min(a.z, b.z) - 1.6, z1 = Math.max(a.z, b.z) + 1.6; for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const c = key(i, j); (laidCells.get(c) || laidCells.set(c, []).get(c)).push(id); }
  }

  // how high the kerb or the grass behind it is at a spot, or null where there's neither
  function top(x, z) {
    let best = null; for (const id of laidCells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []) { const o = id * 12, ax = laid[o], az = laid[o + 1], dx = laid[o + 2] - ax, dz = laid[o + 3] - az, L = dx * dx + dz * dz || 1, t = ((x - ax) * dx + (z - az) * dz) / L; if (t < -.02 || t > 1.02) continue;
      const far = (x - ax - dx * t) * laid[o + 4] + (z - az - dz * t) * laid[o + 5], y = laid[o + 6] + (laid[o + 7] - laid[o + 6]) * t, w = laid[o + 8] + (laid[o + 9] - laid[o + 8]) * t, lift = laid[o + 10] + (laid[o + 11] - laid[o + 10]) * t; if (far < .02 || far > BACK + w) continue;
      const h = far <= BACK ? y : y + (ground(x, z) + lift - y) * (far - BACK) / (w || 1); if (best == null || h > best) best = h; }
    return best;
  }
  return { runs, corners, seen, leave, cornerParts, underParts, build, top };
}

const FAR = { low: 150, medium: 250, high: 380, ultra: 560 };
// The scene a piece is in. (On a computer the town opens at Low and a sharper one takes its place, made with all the app has added, so each onMesh below runs
// again for that one. What's shared between pieces has to be that town's own: the haze is added to a material a second time in the next town, and then it
// isn't drawn at all. The kerbs, and the grass up to them, had gone from the whole town: 23 December 2026)
const sceneOf = d => { while (d.parent) d = d.parent; return d; };

// Into the town. `m` is its model, `plan` the JSON. Call `seen` for each piece added while the town is put together, then `finish` once they're all in
export function installKerbs(T, m, plan) {
  const ground = (x, z) => m.groundAt(x, z), kerbs = makeKerbs(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground }), ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; let tiles = [], soil = null, room = null, count = 0; const ones = [];
  // the town's own ground, the piece with the middle of the town in it: past Eagles Nest and out to Shack Bay it's pieces with pictures of their own, and they come first
  const earth = () => { const s = m.insides?.()?.scene; let g = null, any = null; const mid = o => { const q = o.geometry; if (!q.boundingBox) q.computeBoundingBox?.(); const b = q.boundingBox; return !b || b.min.x <= 1 && b.max.x >= -1 && b.min.z <= 1 && b.max.z >= -1; };
    s?.traverse(o => { if (g || !o.isMesh || o.name !== "terrain" || !o.geometry?.attributes?.uv) return; any ||= o; if (mid(o)) g = o; }); return g || any; };
  return {
    seen: p => { try { kerbs.seen(p); } catch {} },
    leave: kerbs.leave,
    finish(asphalt) {
      const up = n => { const a = new Float32Array(n); for (let i = 1; i < n; i += 3) a[i] = 1; return a; }, corner = kerbs.cornerParts(), pull = (d, a, b) => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: a, polygonOffsetUnits: b }); };
      const below = kerbs.underParts(); if (below.length) m.addParts([{ positions: below, color: asphalt, matrix: ID, onGround: true, wetAsphalt: true, doubleSide: true, roughness: .92, cut: true, onMesh: d => pull(d, -1, -2) }]);
      // (lit as if they were flat, and drawn from above only: a splinter of one that stands nearly on end between two streets was a black line across the mouth of Goroke Street, 26 December 2026)
      if (corner.length) m.addParts([{ positions: corner, normals: up(corner.length), color: asphalt, matrix: ID, onGround: true, wetAsphalt: true, roughness: .92, cut: true, onMesh: d => pull(d, -2, -4) }]);
      const { tiles: list, stats, tar } = kerbs.build(); soil = earth(); room = m.insides?.()?.scene;
      if (tar.length) m.addParts([{ positions: tar, normals: up(tar.length), color: asphalt, matrix: ID, onGround: true, wetAsphalt: true, roughness: .92, cut: true, onMesh: d => pull(d, -3, -6) }]);
      const [wide, deep] = plan.size, Att = soil?.geometry.attributes.uv.constructor;  // (the ground's picture covers the whole model, its middle at 0, 0. And the grass is lit as if it were flat, like the ground it joins)
      const parts = [], keep = (me, town, d) => { if (me.town !== town) { me.town = town; me.meshes = []; me.on = true; } me.meshes.push(d); };  // (town: 0 for the one it opens with, 1 for the next)
      for (const t of list) { const me = { x: t.x, z: t.z, on: true, meshes: [], bank: null, fresh: false, town: 0 }; let laid = 0, sown = 0; tiles.push(me);
        if (t.kerb.idx.length) parts.push({ positions: new Float32Array(t.kerb.pos), normals: up(t.kerb.pos.length), colors: new Float32Array(t.kerb.col), indices: t.kerb.idx, matrix: ID, roughness: .95, flatShading: true, onMesh: d => { const n = laid++; if (ones[n]) { d.material.dispose(); d.material = ones[n]; d.castShadow = false; } else { pull(d, -3, -6); ones[n] = d.material; } keep(me, n, d); } });
        if (soil && t.bank.idx.length) { const P = t.bank.pos, uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < P.length / 3; i++) { uv[i * 2] = P[i * 3] / wide + .5; uv[i * 2 + 1] = .5 - P[i * 3 + 2] / deep; }
          parts.push({ positions: new Float32Array(P), normals: up(P.length), indices: t.bank.idx, matrix: ID, onMesh: d => { const n = sown++; d.castShadow = false; if (n) d.visible = false; else { d.material.dispose(); d.material = soil.material; } me.fresh = !!n;  // (in the next town: not shown till it has that town's ground, below)
            d.geometry.setAttribute("uv", new Att(uv, 2)); me.bank = d; keep(me, n, d); } }); }
      }
      if (parts.length) m.addParts(parts);
      (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const y = kerbs.top(x, z); return y != null && y > g ? y : g; } });
      return { ...stats, tiles: tiles.length, corners: corner.length / 9 };
    },
    // a few times a second: only the squares near enough to make out. (And if the ground's material has been swapped, for new graphics, so has ours)
    frame(eye) { if (++count % 12 === 0) this.show(eye); },
    show(eye) { const far = FAR[T.pair?.quality] || FAR.medium, up = eye.y - ground(eye.x, eye.z);
      const s = m.insides?.()?.scene; if (soil && (s !== room || !soil.parent)) { const g = earth(); if (g) { soil = g; room = s; } }
      if (soil) for (const t of tiles) if (t.bank && t.bank.material !== soil.material && (!t.fresh || sceneOf(t.bank) === room)) { if (t.fresh) { t.fresh = false; t.bank.material.dispose(); t.bank.visible = t.on; } t.bank.material = soil.material; }
      for (const t of tiles) { const on = Math.hypot(Math.max(0, Math.abs(eye.x - t.x) - TILE / 2), Math.max(0, Math.abs(eye.z - t.z) - TILE / 2), up) < far; if (on !== t.on) { t.on = on; for (const d of t.meshes) d.visible = on && !(t.fresh && d === t.bank); } } },
    top: kerbs.top, kerbs,
  };
}
