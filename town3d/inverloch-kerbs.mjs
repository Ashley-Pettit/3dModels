// Kerbs through the rest of Inverloch, with rounded corners and the grass brought up to them (Ash, 22 December 2026, number 5 on the ideas list:
// "Footpaths for the rest of town", whose proper kerbs stopped just past the shops). Where they run is worked out beforehand by
// tools/inverloch/kerbs.py and read from inverloch-kerbs-plan.json; this lays them on the streets as they really lie, once, as the town opens.
//
// Across a street's edge, going out onto the verge: a strip of concrete channel on the road, a 7 cm kerb, then the ground sloping down to where it was
// (the model's streets stand 22 to 30 cm above the grass). The slope is drawn with the ground's own material, so a painted driveway carries on up it.
//
//   drive   a painted driveway: the kerb drops to 1 cm, and the ground still comes up to it
//   ramp    a footpath: flush, with a ramp of concrete down to the path
//   apron   a driveway someone has built in front of a house, or paving with a kerb of its own. Not in the plan: found by `seen`, which looks at every
//           piece as it's added to the town. Up to 9 m of it, the kerb goes flush and the grass stops; more than that, the kerb stops as well
//
// Nothing here runs as you play but `frame` (which squares are near enough to draw) and `top` (what you're standing on).

const CHANNEL = .32, BACK = .2, UP = .07, BANK = 1.15;                      // metres: the channel's width, the kerb's back edge, its height, the grass's width
const STEP = 6, EASE = .5, FEATHER = .7, OWN = 9;                           // the longest straight piece, how quickly a kerb drops, how quickly the grass comes back, and how much paving counts as somebody's own
const ASPHALT = .135;                                                        // a street or lane is at least this far over the ground. A path is 11 cm
const TILE = 160, CELL = 16;
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = (...c) => c.map(lin);
const GREY = rgb(.62, .6, .55), PALE = rgb(.8, .78, .73), PATH = rgb(.77, .75, .7);
const key = (i, j) => (i + 4096) * 16384 + j + 4096;

// the plan, unpacked: centimetres to metres, steps to places
export function unpack(plan) {
  const line = p => { const out = new Float64Array(p.length); let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; out[i] = x / 100; out[i + 1] = z / 100; } return out; };
  const runs = plan.runs.map(r => { const p = line(r.p), n = p.length / 2, far = new Float64Array(n); for (let i = 1; i < n; i++) far[i] = far[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
    const m = list => (list || []).map(([a, b]) => [a / 100, b / 100]); return { p, far, long: far[n - 1], round: !!r.round, drive: m(r.drive), ramp: m(r.ramp), grass: (r.grass || []).map(m), cover: [] }; });
  const corners = plan.corners.map(([p, marks, tris]) => { const q = line(p), n = marks.length; let x = 0, z = 0, k = 0; for (let i = 0; i < n; i++) if (marks[i] === "-") { x += q[i * 2]; z += q[i * 2 + 1]; k++; } return { p: q, marks, tris, x: x / (k || 1), z: z / (k || 1), taken: false }; });
  return { runs, corners };
}

// spans of [from, to], put in order and joined up where they're less than `gap` apart
export function joinSpans(list, gap = .4) { const out = []; for (const [a, b] of [...list].sort((p, q) => p[0] - q[0])) { const l = out[out.length - 1]; if (l && a - l[1] < gap) l[1] = Math.max(l[1], b); else out.push([a, b]); } return out; }

export function makeKerbs(plan, { road, ground, rings = [] }) {
  const { runs, corners } = unpack(plan), cells = new Map(), wide = new Set(), spots = new Map(), stamp = [];
  let segs = 0; const R = [], I = [];  // each straight bit: its run, and which of the run's points it ends at
  runs.forEach((r, k) => { for (let i = 1; i < r.far.length; i++) { const id = segs++; R.push(k); I.push(i); stamp.push(0); const ax = r.p[i * 2 - 2], az = r.p[i * 2 - 1], bx = r.p[i * 2], bz = r.p[i * 2 + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8));
    for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n; for (const ox of [-2, 2]) for (const oz of [-2, 2]) { const c = key(Math.floor((x + ox) / CELL), Math.floor((z + oz) / CELL)); let l = cells.get(c); if (!l) cells.set(c, l = []); if (l[l.length - 1] !== id && !l.includes(id)) l.push(id); }
      for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) wide.add(key(Math.floor(x / CELL) + u, Math.floor(z / CELL) + v)); } } });
  for (const c of corners) { const k = key(Math.floor(c.x / CELL), Math.floor(c.z / CELL)); (spots.get(k) || spots.set(k, []).get(k)).push(c); }
  const asphalt = (x, z) => { const y = road(x, z); return y == null || y - ground(x, z) < ASPHALT ? null : y; };

  // A piece somebody has added to the town. If it's flat, low and not grass, note where it lies along a kerb. (A picture laid on the ground doesn't
  // count: they're mostly lawn. Nor does asphalt, which `asphalt` finds, but it can have filled in a corner already.)
  let turn = 0;
  function seen(part) {
    const P = part?.positions; if (!P || P.length < 9 || part.map || part.roadOverlay || (part.opacity ?? 1) < .95) return;
    const M = part.matrix, lies = !!part.onGround, X = part.indices, n = X ? X.length : P.length / 3, K = part.colors, own = part.color || [1, 1, 1], wet = !!part.wetAsphalt; if (M && (Math.abs(M[13]) > 5000 || !M[0] && !M[1] && !M[2])) return;  // (parked out of sight)
    const v = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let t = 0; t + 2 < n; t += 3) {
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
        if (!wet) for (const id of cells.get(key(i, j)) || []) { if (stamp[id] === turn) continue; stamp[id] = turn;
          const r = runs[R[id]], q = I[id] * 2, ax = r.p[q - 2], az = r.p[q - 1], dx = r.p[q] - ax, dz = r.p[q + 1] - az, L = Math.hypot(dx, dz) || 1, ox = dz / L * .55, oz = -dx / L * .55; let a = 0, b = 1;  // (the line 55 cm out from the kerb)
          for (let c = 0; c < 3 && a < b; c++) { const f = edge(c, ax + ox, az + oz), g = edge(c, ax + dx + ox, az + dz + oz); if (f < 0 && g < 0) b = -1; else if (f < 0) a = Math.max(a, f / (f - g)); else if (g < 0) b = Math.min(b, f / (f - g)); }
          if (b > a) r.cover.push([r.far[I[id] - 1] + a * L, r.far[I[id] - 1] + b * L]); }
      }
    }
  }

  // The corners' asphalt, as heights over the ground: each spot on a street is as high as the street, and the curve goes evenly from one to the other
  function cornerParts() {
    const out = []; for (const c of corners) { if (c.taken) continue; const n = c.marks.length, h = new Array(n).fill(null); for (let i = 0; i < n; i++) if (c.marks[i] === "s") { const y = road(c.p[i * 2], c.p[i * 2 + 1]); if (y != null) h[i] = y - ground(c.p[i * 2], c.p[i * 2 + 1]); }
      if (h.filter(v => v != null).length < 2) { c.taken = true; continue; }  // (there's no street here now)
      const from = h.findIndex(v => v != null); for (let k = 0; k < n;) { const i = (from + k) % n; if (h[i] != null) { k++; continue; } let e = k; while (h[(from + e) % n] == null) e++; const a = h[(from + k - 1) % n], b = h[(from + e) % n]; for (let q = k; q < e; q++) h[(from + q) % n] = a + (b - a) * (q - k + 1) / (e - k + 1); k = e; }
      const put = i => out.push(c.p[i * 2], h[i], c.p[i * 2 + 1]); if (c.tris) for (let t = 0; t < c.tris.length; t += 3) { put(c.tris[t]); put(c.tris[t + 2]); put(c.tris[t + 1]); } else for (let i = 1; i + 1 < n; i++) { put(0); put(i + 1); put(i); } }
    return new Float32Array(out);
  }

  // The kerbs, in squares: { x, z, kerb: { pos, col, idx }, bank: { pos, idx } }. The corners have to be in first
  const laid = [], laidCells = new Map();
  function build() {
    const tiles = new Map(), stats = { metres: 0, aprons: 0, own: 0, left: 0 };
    const tile = (x, z) => { const i = Math.floor(x / TILE), j = Math.floor(z / TILE), k = key(i, j); let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (i + .5) * TILE, z: (j + .5) * TILE, kerb: { pos: [], col: [], idx: [] }, bank: { pos: [], idx: [] } }); return t; };
    const loose = (x, z) => rings.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 45);
    for (const r of runs) {
      const cover = joinSpans(r.cover).filter(([a, b]) => b - a > 1), apron = cover.filter(([a, b]) => b - a <= OWN).map(([a, b]) => [a - .08, b + .08]), own = cover.filter(([a, b]) => b - a > OWN); stats.aprons += apron.length; stats.own += own.length;
      const cut = [...r.ramp.map(([a, b]) => [a - .1, b + .1]), ...apron], drop = [...cut.map(c => [...c, 0]), ...r.drive.map(c => [...c, .14])], N = r.far.length;
      const at = [0, r.long]; for (let i = 1; i < N; i++) { at.push(r.far[i]); const L = r.far[i] - r.far[i - 1], n = Math.ceil(L / STEP); for (let k = 1; k < n; k++) at.push(r.far[i - 1] + L * k / n); }
      for (const [a, b] of drop) at.push(a - EASE, a, b, b + EASE); for (const [a, b] of cut) at.push(a - FEATHER, b + FEATHER); for (const [a, b] of own) at.push(a, b); for (const g of r.grass) for (const [s] of g) at.push(s); if (!r.round) at.push(EASE, FEATHER, r.long - EASE, r.long - FEATHER);
      const near = r.round ? s => s : s => s, S = at.map(near).filter(s => s >= 0 && s <= r.long).sort((a, b) => a - b), stations = []; let last = -1, i = 1, corner = 1;
      for (const s of S) { while (corner < N && r.far[corner] < s - .03) corner++; const isCorner = corner < N && Math.abs(r.far[corner] - s) < .03; if (s - last < .06 && !isCorner) continue; if (s - last < 1e-6) continue; last = s; stations.push(s); }
      const way = i => { const L = r.far[i] - r.far[i - 1] || 1; return [(r.p[i * 2] - r.p[i * 2 - 2]) / L, (r.p[i * 2 + 1] - r.p[i * 2 - 1]) / L]; };
      let was = null;
      for (const s of stations) {
        while (i < N - 1 && r.far[i] < s - .001) i++;
        const d = way(i), t = (s - r.far[i - 1]) / (r.far[i] - r.far[i - 1] || 1); let x = r.p[i * 2 - 2] + (r.p[i * 2] - r.p[i * 2 - 2]) * t, z = r.p[i * 2 - 1] + (r.p[i * 2 + 1] - r.p[i * 2 - 1]) * t, nx = d[1], nz = -d[0], m = 1;
        const next = Math.abs(r.far[i] - s) < .002 ? i + 1 < N ? way(i + 1) : r.round ? way(1) : null : s < .002 && r.round ? way(N - 1) : null;
        if (next) { const ax = nx + next[1], az = nz - next[0], l = Math.hypot(ax, az); if (l > .3) { nx = ax / l; nz = az / l; m = 1 / Math.max(.5, nx * d[1] - nz * d[0]); } }
        const out = (o, w = 0) => [x + nx * o * m, z + nz * o * m];
        // is there still a street this side and none that? (Near a roundabout, whose edges the plan only has roughly, look for the edge)
        const has = o => asphalt(...out(o)) != null; let ok = !own.some(([a, b]) => s > a + .01 && s < b - .01);
        if (ok && (!has(-.06) || has(.35))) { ok = false; if (loose(x, z)) { const dir = has(-.06) ? 1 : -1; for (let o = .3; o <= 2.6; o += .3) if (has(dir * o) !== (dir > 0)) { let a = dir * (o - .3), b = dir * o; for (let k = 0; k < 6; k++) { const c = (a + b) / 2; if (has(c) === (dir > 0)) a = c; else b = c; } [x, z] = out((a + b) / 2); ok = has(-.06) && !has(.35); break; } } }
        if (!ok) { stats.left++; was = null; continue; }
        const y = asphalt(...out(-.06)), y0 = asphalt(...out(-CHANNEL)) ?? y, end = r.round ? 9 : Math.min(s, r.long - s);
        let up = Math.min(1, end / EASE), grow = Math.min(1, end / FEATHER), inCut = false; for (const [a, b, low] of drop) { const o = s < a ? a - s : s > b ? s - b : 0; if (o < EASE) up = Math.min(up, low + (1 - low) * o / EASE); } for (const [a, b] of cut) { const o = s < a ? a - s : s > b ? s - b : 0; if (o < FEATHER) grow = Math.min(grow, o / FEATHER); if (o === 0) inCut = true; }
        let w = BANK; for (const g of r.grass) { if (s < g[0][0] - .3 || s > g[g.length - 1][0] + .3) continue; let k = 0; while (k < g.length - 1 && g[k + 1][0] < s) k++; const a = g[k], b = g[Math.min(k + 1, g.length - 1)]; w = Math.min(w, b[0] > a[0] ? a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))) : a[1]); }
        w = Math.max(.03, w * grow); const top = y + .014 + UP * up, foot = out(BACK + w), fy = ground(...foot) + .012;
        const p = (o, h) => { const q = out(o); return [q[0], h, q[1]]; }, me = { s, x, z, nx: nx * m, nz: nz * m, top, w, inCut, kerb: [p(-CHANNEL, y0 + .012), p(0, y + .012), p(.05, top - .005), p(BACK, top)], bank: [p(BACK - .03, top - .007), [foot[0], Math.min(fy, top - .007), foot[1]]] };
        if (was && s - was.s < STEP + .5) lay(tile((was.x + x) / 2, (was.z + z) / 2), was, me, stats); else me.t = null;
        was = me;
      }
      // the ramps down to the paths: from the road's edge to a metre and a bit out, where the path itself carries on
      for (const [a, b] of r.ramp) { const spot = s => { let i = 1; while (i < N - 1 && r.far[i] < s) i++; const d = way(i), t = (s - r.far[i - 1]) / (r.far[i] - r.far[i - 1] || 1); return [r.p[i * 2 - 2] + (r.p[i * 2] - r.p[i * 2 - 2]) * t, r.p[i * 2 - 1] + (r.p[i * 2 + 1] - r.p[i * 2 - 1]) * t, d[1], -d[0]]; };
        const m = (a + b) / 2; if (own.some(q => m > q[0] && m < q[1]) || apron.some(q => m > q[0] && m < q[1])) continue; const e = [a, m, b].map(spot).map(([x, z, nx, nz]) => { const y = asphalt(x - nx * .06, z - nz * .06), fx = x + nx * (BACK + BANK), fz = z + nz * (BACK + BANK); return y == null || asphalt(fx, fz) != null ? null : [[x - nx * .02, y + .012, z - nz * .02], [x + nx * BACK, y + .014, z + nz * BACK], [fx, ground(fx, fz) + .122, fz]]; });
        if (e.some(q => !q)) continue; const t = tile(e[1][0][0], e[1][0][2]).kerb, o = t.pos.length / 3; for (const q of e) for (const v of q) { t.pos.push(...v); t.col.push(...PATH); } for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { const u = o + k * 3 + j; t.idx.push(u, u + 4, u + 1, u, u + 3, u + 4); } }
    }
    return { tiles: [...tiles.values()], stats };
  }
  const TONE = [GREY, GREY, PALE, PALE];
  function lay(t, a, b, stats) {
    const K = t.kerb, B = t.bank; stats.metres += b.s - a.s;
    const row = q => { if (q.t !== t) { q.t = t; q.k = K.pos.length / 3; q.kerb.forEach((v, j) => { K.pos.push(...v); K.col.push(...TONE[j]); }); q.b = -1; } }, edge = q => { if (q.b < 0) { q.b = B.pos.length / 3; B.pos.push(...q.bank[0], ...q.bank[1]); } };
    row(a); row(b); for (let j = 0; j < 3; j++) K.idx.push(a.k + j, b.k + j + 1, a.k + j + 1, a.k + j, b.k + j, b.k + j + 1);
    const bank = !(a.inCut && b.inCut); if (bank) { edge(a); edge(b); B.idx.push(a.b, b.b + 1, a.b + 1, a.b, b.b, b.b + 1); }
    // for `top`: this bit, a kerb and what's behind it
    const id = laid.length / 12; laid.push(a.x, a.z, b.x, b.z, (a.nx + b.nx) / 2, (a.nz + b.nz) / 2, a.top, b.top, bank ? a.w : 0, bank ? b.w : 0, 0, 0);
    const x0 = Math.min(a.x, b.x) - 1.6, x1 = Math.max(a.x, b.x) + 1.6, z0 = Math.min(a.z, b.z) - 1.6, z1 = Math.max(a.z, b.z) + 1.6; for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const c = key(i, j); (laidCells.get(c) || laidCells.set(c, []).get(c)).push(id); }
  }

  // how high the kerb or the grass behind it is at a spot, or null where there's neither
  function top(x, z) {
    let best = null; for (const id of laidCells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []) { const o = id * 12, ax = laid[o], az = laid[o + 1], dx = laid[o + 2] - ax, dz = laid[o + 3] - az, L = dx * dx + dz * dz || 1, t = ((x - ax) * dx + (z - az) * dz) / L; if (t < -.02 || t > 1.02) continue;
      const far = (x - ax - dx * t) * laid[o + 4] + (z - az - dz * t) * laid[o + 5], y = laid[o + 6] + (laid[o + 7] - laid[o + 6]) * t, w = laid[o + 8] + (laid[o + 9] - laid[o + 8]) * t; if (far < .02 || far > BACK + w) continue;
      const h = far <= BACK ? y : y + (ground(x, z) - y) * (far - BACK) / (w || 1); if (best == null || h > best) best = h; }
    return best;
  }
  return { runs, corners, seen, cornerParts, build, top };
}

const FAR = { low: 150, medium: 250, high: 380, ultra: 560 };

// Into the town. `m` is its model, `plan` the JSON. Call `seen` for each piece added while the town is put together, then `finish` once they're all in
export function installKerbs(T, m, plan) {
  const ground = (x, z) => m.groundAt(x, z), kerbs = makeKerbs(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground, rings: m.roundabouts?.() || [] }), ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; let tiles = [], soil = null, one = null, count = 0;
  const earth = () => { const s = m.insides?.()?.scene; let g = null; s?.traverse(o => { if (!g && o.isMesh && o.name === "terrain" && o.geometry?.attributes?.uv) g = o; }); return g; };
  return {
    seen: p => { try { kerbs.seen(p); } catch {} },
    finish(asphalt) {
      const corner = kerbs.cornerParts(), pull = (d, a, b) => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: a, polygonOffsetUnits: b }); };
      if (corner.length) m.addParts([{ positions: corner, color: asphalt, matrix: ID, onGround: true, wetAsphalt: true, doubleSide: true, roughness: .92, onMesh: d => pull(d, -2, -4) }]);
      const { tiles: list, stats } = kerbs.build(); soil = earth();
      const [wide, deep] = plan.size, Att = soil?.geometry.attributes.uv.constructor;  // (the ground's picture covers the whole model, its middle at 0, 0)
      for (const t of list) { const me = { x: t.x, z: t.z, on: true, meshes: [], bank: null }, parts = [];
        if (t.kerb.idx.length) parts.push({ positions: new Float32Array(t.kerb.pos), colors: new Float32Array(t.kerb.col), indices: t.kerb.idx, matrix: ID, roughness: .95, flatShading: true, onMesh: d => { if (one) { d.material.dispose(); d.material = one; d.castShadow = false; } else { pull(d, -3, -6); one = d.material; } me.meshes.push(d); } });
        if (soil && t.bank.idx.length) { const P = t.bank.pos, uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < P.length / 3; i++) { uv[i * 2] = P[i * 3] / wide + .5; uv[i * 2 + 1] = .5 - P[i * 3 + 2] / deep; }
          parts.push({ positions: new Float32Array(P), indices: t.bank.idx, matrix: ID, onMesh: d => { d.castShadow = false; d.material.dispose(); d.material = soil.material; d.geometry.setAttribute("uv", new Att(uv, 2)); me.bank = d; me.meshes.push(d); } }); }
        if (parts.length) { m.addParts(parts); tiles.push(me); } }
      (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const y = kerbs.top(x, z); return y != null && y > g ? y : g; } });
      return { ...stats, tiles: tiles.length, corners: corner.length / 9 };
    },
    // a few times a second: only the squares near enough to make out. (And if the ground's material has been swapped, for new graphics, so has ours)
    frame(eye) { if (++count % 12 === 0) this.show(eye); },
    show(eye) { const far = FAR[T.pair?.quality] || FAR.medium, up = eye.y - ground(eye.x, eye.z);
      if (soil && !soil.parent) { soil = earth(); if (soil) for (const t of tiles) if (t.bank) t.bank.material = soil.material; } else if (soil) for (const t of tiles) if (t.bank && t.bank.material !== soil.material) t.bank.material = soil.material;
      for (const t of tiles) { const on = Math.hypot(Math.max(0, Math.abs(eye.x - t.x) - TILE / 2), Math.max(0, Math.abs(eye.z - t.z) - TILE / 2), up) < far; if (on !== t.on) { t.on = on; for (const d of t.meshes) d.visible = on; } } },
    top: kerbs.top, kerbs,
  };
}
