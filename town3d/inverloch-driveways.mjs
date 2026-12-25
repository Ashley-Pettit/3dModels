// Driveways laid over Inverloch's footpaths (Ash, 22 December 2026: "where there is a driveway, the driveway should sit ontop so that I see the colour
// of the driveway"). The footpaths stand 11 cm over the ground the driveways are painted on, so they ran straight across every one. Where they cross is
// worked out beforehand by tools/ground/inverloch/straight_drives.py and read from inverloch-driveways.json: each is a piece of the driveway, up over
// the path and down again. This lays them on the paths as they really lie, once, as the town opens.
//
// A painted driveway's piece is drawn with the ground's own material, so it's whatever colour the ground has there: it carries on with no join. One
// somebody has built is in the colour they built it in. Nothing here runs as you play but `show`, a few times a second.

const OVER = .025, FOOT = .014;                 // metres: how far over the path, and over the ground at the end of the slope. (Clear of both, or they'd flicker)
const TILE = 480, BLOCK = 204.8, FAR = { low: 260, medium: 420, high: 700, ultra: 1000 };

// the pieces as positions and triangles, in squares: { x, z, size, own: painted ones, built: [{ pos, col, idx }] }. The painted ones go by the ground's
// pictures' own squares, as each is only there to be seen while its picture is in
export function layDriveways(plan, { road, ground }) {
  const tiles = new Map(), lin = c => c / 255;
  for (const [colour, x0, z0, V, F] of plan.over) {
    const size = colour ? TILE : BLOCK, mid = q => { let a = 1e9, b = -1e9; for (let i = q; i < V.length; i += 3) { a = Math.min(a, V[i]); b = Math.max(b, V[i]); } return (a + b) / 200; }, i = Math.floor((x0 / 100 + mid(0)) / size), j = Math.floor((z0 / 100 + mid(1)) / size), k = size + "_" + i + "_" + j; let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (i + .5) * size, z: (j + .5) * size, size, own: { pos: [], idx: [] }, built: { pos: [], col: [], idx: [] } });
    const to = colour ? t.built : t.own, at = []; for (let q = 0; q < V.length; q += 3) at.push([(x0 + V[q]) / 100, (z0 + V[q + 1]) / 100, V[q + 2] / 100]);
    // each triangle in four, or a dip or a rise in the path between its corners comes through
    const half = new Map(), between = (a, b) => { const k = a < b ? a * 4096 + b : b * 4096 + a; let i = half.get(k); if (i === undefined) { half.set(k, i = at.length); const p = at[a], q = at[b]; at.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); } return i; }, idx = [];
    for (let f = 0; f < F.length; f += 3) { const a = F[f], b = F[f + 1], c = F[f + 2], d = between(a, b), e = between(b, c), g = between(c, a); idx.push(a, d, g, d, b, e, g, e, c, d, e, g); }
    // how high the path stands here, taken a little in from its very edge. (None now? Nothing to lay)
    const lift = (x, z) => { const y = road(x, z); return y == null ? null : y - ground(x, z); }, on = at.filter(p => p[2] > .99); if (!on.length) continue;
    const cx = on.reduce((s, p) => s + p[0], 0) / on.length, cz = on.reduce((s, p) => s + p[1], 0) / on.length, path = lift(cx, cz); if (path == null || path < .03 || path > .3) continue;
    const base = to.pos.length / 3; for (const [x, z, h] of at) { let up = path * h; if (h > .99) { const l = lift(x + (cx - x) * .04, z + (cz - z) * .04); up = l != null && l > .03 && l < path + .06 ? l : path; } to.pos.push(x, ground(x, z) + up + FOOT + (OVER - FOOT) * h, z); if (colour) to.col.push(lin(colour[0]), lin(colour[1]), lin(colour[2])); }
    for (const f of idx) to.idx.push(base + f);
  }
  return [...tiles.values()];
}

// The driveways somebody has built, from the paving in front of the garage to the kerb, in `plan.join` from tools/inverloch/tidy_drives.py: [colour, how
// high the paving lies (cm), lines across it from the paving to the street, each [left x, z, right x, z]]. Some stopped short of the street, and some had a
// footpath across on top of them (Ash, 23 December 2026: "Connect driveways properly in Inverloch", then of the bumps in them "Fix up the driveways around
// Inverloch"). Each is one sheet, and one even slope: it used to go up over a footpath, down again and up to the street. The ground is brought up to its
// sides, as the kerbs' is, where there was a dark step; over a footpath it stands a couple of centimetres clear. Laid before the kerbs, which drop where they see one.
// `at` gives the height of one at a spot, for your feet.
const ROW = .35, COLS = 6, LIFT = .022, KERB = .24;      // metres: how often it's measured along the way, strips across it, how far it lies over a path or the street's edge, and how much of the street's side is flat for the kerb's back
const FALL = 4.5, SHORE = [.25, 1.1], RAMP = .08;        // the ground at its sides: how many metres out for each it's up, no less and no more than; and over a footpath, which it stands just clear of
const PATH = [.517, .498, .456];                         // (as the model's footpaths come out: the kerbs' ramps are the same)
// a drive given as the points along its front and the points along the street (sales.py's), as lines across it: straight, then opening out over the last 1.1 m
function across(A, B) { const end = P => [P[0], P[1], P[P.length - 2], P[P.length - 1]], a = end(A), b = end(B), w = Math.hypot(b[2] - b[0], b[3] - b[1]) || 1, W = Math.hypot(a[2] - a[0], a[3] - a[1]), k = Math.min(.3, Math.max(0, (w - W) / 2 / w)), dx = (b[0] + b[2] - a[0] - a[2]) / 2, dz = (b[1] + b[3] - a[1] - a[3]) / 2, L = Math.hypot(dx, dz) || 1, s = 110 / L; if (L < 250 || !k) return [a, b];
  const p = i => b[i] + (b[(i + 2) % 4] - b[i]) * k; return [a, [p(0) - dx * s, p(1) - dz * s, p(2) - dx * s, p(3) - dz * s], b]; }
export function layJoins(plan, { road, ground }) {
  const tiles = new Map(), quads = [], cells = new Map(), lin = c => c / 255, cell = (i, j) => i * 8192 + j, edges = [], sides = [];
  const note = q => { const id = quads.push(q) - 1, x = q.map(v => v[0]), z = q.map(v => v[2]); for (let u = Math.floor(Math.min(...x) / 4); u <= Math.floor(Math.max(...x) / 4); u++) for (let v = Math.floor(Math.min(...z) / 4); v <= Math.floor(Math.max(...z) / 4); v++) { const C = cell(u, v); (cells.get(C) || cells.set(C, []).get(C)).push(id); } };
  const at = (x, z, sheets) => { let best = null; for (const id of cells.get(cell(Math.floor(x / 4), Math.floor(z / 4))) || []) { const q = quads[id]; if (sheets && q.side) continue; for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) { const A = q[a], B = q[b], C = q[c], d = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]); if (Math.abs(d) < 1e-9) continue;
        const u = ((x - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (z - A[2])) / d, v = ((B[0] - A[0]) * (z - A[2]) - (x - A[0]) * (B[2] - A[2])) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const y = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v; if (best == null || y > best) best = y; } } return best; };
  const over = (a, b, c) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0, face = (idx, w, q) => { for (const [b, c] of [[1, 2], [2, 3]]) { const f = over(q[0], q[b], q[c]); idx.push(w[0], w[f ? b : c], w[f ? c : b]); } };
  // (sale: the drives of the homes for sale that weren't in the town, from tools/inverloch/sales.py. village: those of the homes off Ullathornes Road, from tools/inverloch/village_homes.py)
  for (const [colour, high, lines, there] of [...(plan.join || []), ...[...(plan.sale || []), ...(plan.village || [])].map(([c, h, A, B]) => [c, h, across(A, B)])]) {
    const L = lines.map(q => q.map(v => v / 100)), last = L[L.length - 1], mx = (L[0][0] + L[0][2]) / 2, mz = (L[0][1] + L[0][3]) / 2, k = Math.floor(mx / TILE) + "_" + Math.floor(mz / TILE), up = high / 100 + .013;      // (a centimetre and a bit over the paving, as it starts on top of it)
    let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (Math.floor(mx / TILE) + .5) * TILE, z: (Math.floor(mz / TILE) + .5) * TILE, pos: [], col: [], idx: [], soil: { pos: [], idx: [] } });
    // where it's measured: down each strip from line to line, and on to the street itself if the model has its edge a little further off than the plan does
    const F = [], G = []; for (let i = 0; i <= COLS; i++) { const f = i / COLS, P = L.map(q => [q[0] + (q[2] - q[0]) * f, q[1] + (q[3] - q[1]) * f]), e = P[P.length - 1], w = P[P.length - 2], n = Math.hypot(e[0] - w[0], e[1] - w[1]) || 1, ux = (e[0] - w[0]) / n, uz = (e[1] - w[1]) / n;
      // (there: it ends on a rounded corner, which the kerbs lay later: go no further.) (the last step up is the street's edge. Some paving counts as road, and a footpath does, so it isn't simply where road starts)
      const first = -Math.min(18, Math.floor(n * 16)); let was = null, o = 0, full = 99; for (let q = first; q < (there ? 1 : Math.min(26, full + 7)); q++) { const X = e[0] + ux * q * .05, Z = e[1] + uz * q * .05, y = road(X, Z), h = y == null ? null : y - ground(X, Z); if (h != null && h > .1 && q > first && (was == null || h - was > .006)) { o = q; if (q >= 0 && full === 99) full = q; } was = h; } e[0] += ux * o * .05; e[1] += uz * o * .05;
      const at = [P[0]]; for (let q = 1; q < P.length; q++) { const [a, b] = [P[q - 1], P[q]], N = Math.max(1, Math.ceil(Math.max(...L.slice(q, q + 1).map(z => Math.max(Math.hypot(z[0] - L[q - 1][0], z[1] - L[q - 1][1]), Math.hypot(z[2] - L[q - 1][2], z[3] - L[q - 1][3])))) / ROW)); for (let j = 1; j <= N; j++) at.push([a[0] + (b[0] - a[0]) * j / N, a[1] + (b[1] - a[1]) * j / N]); }
      const s = [0]; for (let j = 1; j < at.length; j++) s.push(s[j - 1] + Math.hypot(at[j][0] - at[j - 1][0], at[j][1] - at[j - 1][1])); const g = at.map(p => ground(p[0], p[1])); F.push({ at, s, g, r: at.map((p, j) => { const y = road(p[0], p[1]); return y != null && y - g[j] > .03 && y - g[j] < .6 ? y - g[j] : 0; }) }); }
    // no lower than the paving, a footpath (or one that ends between this strip and the next) or the street, and straight from the one to the next: as a string pulled tight over them lies
    if (there) for (const o of F) if (!o.r[o.r.length - 1]) { const near = F.filter(q => q.r[q.r.length - 1]).sort((a, b) => Math.abs(F.indexOf(a) - F.indexOf(o)) - Math.abs(F.indexOf(b) - F.indexOf(o)))[0]; if (near) o.r[o.r.length - 1] = near.r[near.r.length - 1]; }  // (and as high there as the strip beside it)
    for (let i = 0; i <= COLS; i++) { const { at, s, g } = F[i], r = F[i].r.map((v, j) => { for (const q of [F[i - 1], F[i + 1]]) if (q && q.r[j] > v && q.r[j] < .135) v = q.r[j]; return v; }), K = at.length - 1;
      const least = g.map((v, j) => { let h = v + up; for (const k of j ? [j - 1, j, j + 1] : [0]) if (r[k]) h = Math.max(h, Math.min(v + .6, g[k] + r[k] + LIFT)); return h; });  // (and up by the time the path starts, not part way over it) let edge = K; while (edge > 1 && s[K] - s[edge - 1] < KERB) edge--; if (r[K]) for (let j = Math.max(1, edge - 1); j < K; j++) least[j] = Math.max(least[j], Math.min(g[j] + .6, g[K] + r[K] + LIFT));  // (level with the street over the kerb's flat back)
      if (!r[K]) least[K] = g[K] + .014;      // (it ends on a painted driveway, not a street: down to the ground)
      const top = []; for (let j = 0; j <= K; j++) { while (top.length > 1) { const a = top[top.length - 2], b = top[top.length - 1]; if ((least[b] - least[a]) * (s[j] - s[a]) <= (least[j] - least[a]) * (s[b] - s[a])) top.pop(); else break; } top.push(j); }
      const y = []; for (let q = 0; q + 1 < top.length; q++) { const a = top[q], b = top[q + 1]; for (let j = a; j <= b; j++) y[j] = Math.max(least[j], Math.min(g[j] + .5, least[a] + (least[b] - least[a]) * (s[j] - s[a]) / (s[b] - s[a] || 1))); }
      G.push(at.map((p, j) => [p[0], y[j], p[1], g[j], r[K] && s[j] > s[K] - KERB ? 1 : 0])); }
    const c = colour.map(lin), put = (v, c) => { t.pos.push(v[0], v[1], v[2]); t.col.push(c[0], c[1], c[2]); return t.pos.length / 3 - 1; }, W = G.map(l => l.map(v => put(v, c))), K = G[0].length - 1;
    for (let i = 0; i < COLS; i++) for (let j = 0; j < K; j++) { const q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]; face(t.idx, [W[i][j], W[i + 1][j], W[i + 1][j + 1], W[i][j + 1]], q); note(q); }
    // its sides, as far as the kerb: grass (the ground's own, whatever it has there) or a footpath, looked at every 10 cm and laid in as few pieces as show it
    sides.push(() => { for (const [i, o] of [[0, 1], [COLS, COLS - 1]]) { const E = []; for (let j = 0; j < K; j++) { const a = G[i][j], b = G[i][j + 1]; if (a[4]) break; const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; let nx = (b[2] - a[2]) / l, nz = -(b[0] - a[0]) / l; if (nx * (G[o][j][0] - a[0]) + nz * (G[o][j][2] - a[2]) > 0) { nx = -nx; nz = -nz; }
        for (let q = 0, n = Math.max(1, Math.round(l / .1)); q < n; q++) { const f = q / n, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f, y = a[1] + (b[1] - a[1]) * f, w = road(x + nx * .25, z + nz * .25), h = w == null ? 0 : w - ground(x + nx * .25, z + nz * .25); E.push({ x, y, z, nx, nz, on: h > .085 && h < .135 && w < y + .06 ? 1 : 0, first: !q }); } }
      for (let a = 0; a < E.length;) { let b = a; while (b < E.length && E[b].on === E[a].on) b++; if (E[a].on && b - a < 9) for (let j = a; j < b; j++) E[j].on = 0; a = b; }      // (paving that comes up to the street passes a footpath's height on the way)
     
      for (let a = 0; a + 1 < E.length;) { let b = a + 1; while (b + 1 < E.length && E[b].on === E[a].on) b++; const on = E[a].on, S = []; for (let j = a, was = -9; j <= b; j++) if (j === a || j === b || E[j].first && j - was > 2 && b - j > 2) { S.push(E[j]); was = j; }
        const rows = S.map(p => { const h = p.y - ground(p.x, p.z); let w = on ? RAMP : Math.min(SHORE[1], Math.max(SHORE[0], h * FALL)); while (w > .08 && at(p.x + p.nx * w, p.z + p.nz * w, 1) != null) w *= .7;  // (not in under where it opens out, or another driveway: the grass came up through them)
          const X = p.x + p.nx * w, Z = p.z + p.nz * w, r = on ? road(X, Z) : null, y0 = p.y - .004, foot = on && r != null ? r + .012 : ground(X, Z) + .012; return [[p.x, y0, p.z], [X, Math.min(foot, y0 - .002), Z]]; });
        const to = on ? t : t.soil, id = rows.map(q => q.map(v => { if (on) return put(v, PATH); to.pos.push(...v); return to.pos.length / 3 - 1; })); for (let j = 0; j + 1 < rows.length; j++) { const q = [rows[j][0], rows[j + 1][0], rows[j + 1][1], rows[j][1]]; face(to.idx, [id[j][0], id[j + 1][0], id[j + 1][1], id[j][1]], q); q.side = 1; note(q); } a = b; } } });
    // for the kerbs: just how wide it is where it meets the street
    const A = G[0][K], B = G[COLS][K], bx = (L[L.length - 2][0] + L[L.length - 2][2] - last[0] - last[2]) / 2, bz = (L[L.length - 2][1] + L[L.length - 2][3] - last[1] - last[3]) / 2, m = Math.hypot(bx, bz) || 1; const fx = bx / m * -.9, fz = bz / m * -.9; edges.push([A[0] + fx, A[2] + fz], [B[0] + fx, B[2] + fz], [B[0] + bx / m * 1.3, B[2] + bz / m * 1.3], [A[0] + bx / m * 1.3, A[2] + bz / m * 1.3]);
  }
  for (const lay of sides) lay();      // (once they're all down, so none has the next one's grass over it)
  return { tiles: [...tiles.values()], at, edges };
}
const flatUp = n => { const a = new Float32Array(n); for (let i = 1; i < n; i += 3) a[i] = 1; return a; }, SAME = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
// the town's own ground, the piece with the middle of the town in it: past Eagles Nest and out to Shack Bay it's pieces with pictures of their own, and they come first
const theGround = m => { const s = m.insides?.()?.scene; let g = null, any = null; const mid = o => { const q = o.geometry; if (!q.boundingBox) q.computeBoundingBox?.(); const b = q.boundingBox; return !b || b.min.x <= 1 && b.max.x >= -1 && b.min.z <= 1 && b.max.z >= -1; };
  s?.traverse(o => { if (g || !o.isMesh || o.name !== "terrain" || !o.geometry?.attributes?.uv) return; any ||= o; if (mid(o)) g = o; }); return g || any; }, sceneOf = d => { while (d.parent) d = d.parent; return d; };
// (before the kerbs are finished: they look at each piece as it goes in)
export function installJoins(T, m, plan) {
  const { tiles, at, edges } = layJoins(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground: (x, z) => m.groundAt(x, z) }), meshes = [], parts = [], [wide, deep] = plan.size; let soil = theGround(m), room = m.insides?.()?.scene; const Att = soil?.geometry.attributes.uv.constructor;
  // (each onMesh runs again when a sharper town takes this one's place: the grass isn't shown there till it has that town's ground. See installDriveways)
  let town = 0; const keep = (n, q) => { if (n !== town) { town = n; meshes.length = 0; } meshes.push(q); };
  for (const t of tiles) { let laid = 0, sown = 0;
    parts.push({ positions: new Float32Array(t.pos), normals: flatUp(t.pos.length), colors: new Float32Array(t.col), indices: t.idx, matrix: SAME, roughness: .95, onMesh: d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); keep(laid++, { x: t.x, z: t.z, d }); } });
    if (soil && t.soil.idx.length) { const P = t.soil.pos, uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < P.length / 3; i++) { uv[i * 2] = P[i * 3] / wide + .5; uv[i * 2 + 1] = .5 - P[i * 3 + 2] / deep; }
      parts.push({ positions: new Float32Array(P), normals: flatUp(P.length), indices: t.soil.idx, matrix: SAME, onMesh: d => { const n = sown++; d.castShadow = false; if (n) d.visible = false; else { d.material.dispose(); d.material = soil.material; } d.geometry.setAttribute("uv", new Att(uv, 2)); keep(n, { x: t.x, z: t.z, d, own: true, fresh: !!n }); } }); }
  }
  if (T.kerbs && edges.length) { const P = [], X = []; edges.forEach(([x, z], i) => { P.push(x, m.groundAt(x, z) + .1, z); if (i % 4 === 0) X.push(i, i + 1, i + 2, i, i + 2, i + 3); }); T.kerbs.seen({ positions: P, indices: X, color: [.5, .5, .5] }); }
  if (parts.length) m.addParts(parts);
  (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const y = at(x, z); return y != null && y > g ? y : g; } });
  return { meshes, at, count: (plan.join || []).length + (plan.sale || []).length, show(eye, up) { const far = FAR[T.pair?.quality] || FAR.medium; const s = m.insides?.()?.scene; if (soil && (s !== room || !soil.parent)) { const g = theGround(m); if (g) { soil = g; room = s; } }
    for (const q of meshes) { if (q.own && q.d.material !== soil.material && (!q.fresh || sceneOf(q.d) === room)) { if (q.fresh) { q.fresh = false; q.d.material.dispose(); } q.d.material = soil.material; } q.d.visible = !q.fresh && Math.hypot(Math.max(0, Math.abs(eye.x - q.x) - TILE / 2 - 12), Math.max(0, Math.abs(eye.z - q.z) - TILE / 2 - 12), up) < far; } } };
}

export function installDriveways(T, m, plan) {
  const ground = (x, z) => m.groundAt(x, z), ID = SAME, up = flatUp;
  const earth = () => theGround(m);
  // The ground's own material (the very one, not a copy: the haze is added to a copy a second time, and it breaks), but drawn a touch nearer, as the
  // footpaths are, or seen low and from a way off the path comes through
  const NEAR = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }, PLAIN = { polygonOffset: false, polygonOffsetFactor: 0, polygonOffsetUnits: 0 };
  const nearer = d => { d.onBeforeRender = () => Object.assign(d.material, NEAR); d.onAfterRender = () => Object.assign(d.material, PLAIN); };
  let soil = earth(), room = m.insides?.()?.scene, count = 0; const list = layDriveways(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground }), tiles = [], parts = [], Att = soil?.geometry.attributes.uv.constructor, [wide, deep] = plan.size;
  if (!soil) return null;
  // Which of the ground's pictures are in: a phone holds the nearest four. Without its picture there's no driveway on the ground, and the piece over the path was
  // a patch of grass lying across it. (null: can't tell, so show them all)
  const pictures = () => { const u = m.insides().renderer?.properties?.get(soil.material)?.uniforms; if (!u?.uKindRect0) return null; const got = new Set(); for (let i = 0; u["uKindRect" + i]; i++) { const r = u["uKindRect" + i].value; if (r?.w > .5) got.add(Math.round(r.x / BLOCK) + "_" + Math.round(r.y / BLOCK)); } return got; };
  // (each onMesh runs again when a sharper town takes this one's place, on a computer: a piece has that town's ground from then on, not this one's, or it isn't drawn. See inverloch-kerbs.mjs)
  const keep = (me, town, d) => { if (me.town !== town) { me.town = town; me.meshes = []; me.on = true; } me.meshes.push(d); };
  for (const t of list) { const me = { x: t.x, z: t.z, size: t.size, on: true, meshes: [], own: null, fresh: false, town: 0 }; let sown = 0, laid = 0; tiles.push(me);
    if (t.own.idx.length) { const P = t.own.pos, uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < P.length / 3; i++) { uv[i * 2] = P[i * 3] / wide + .5; uv[i * 2 + 1] = .5 - P[i * 3 + 2] / deep; }
      parts.push({ positions: new Float32Array(P), normals: up(P.length), indices: t.own.idx, matrix: ID, onMesh: d => { const n = sown++; d.castShadow = false; if (n) d.visible = false; else { d.material.dispose(); d.material = soil.material; } me.fresh = !!n; nearer(d); d.geometry.setAttribute("uv", new Att(uv, 2)); me.own = d; keep(me, n, d); } }); }
    if (t.built.idx.length) parts.push({ positions: new Float32Array(t.built.pos), normals: up(t.built.pos.length), colors: new Float32Array(t.built.col), indices: t.built.idx, matrix: ID, roughness: .95, onMesh: d => { d.castShadow = false; Object.assign(d.material, NEAR); keep(me, laid++, d); } });
  }
  if (parts.length) m.addParts(parts);
  return { tiles, count: plan.over.length,
    frame(eye) { if (++count % 12 === 6) this.show(eye); },
    // only the squares near enough to make out (and if the ground's material has been swapped, for new graphics, so has ours)
    show(eye) { const far = FAR[T.pair?.quality] || FAR.medium, above = eye.y - ground(eye.x, eye.z);
      T.joins?.show(eye, above); const s = m.insides?.()?.scene; if (s !== room || !soil.parent) { const g = earth(); if (g) { soil = g; room = s; } }
      const got = pictures(); for (const t of tiles) { if (t.own && t.own.material !== soil.material && (!t.fresh || sceneOf(t.own) === room)) { if (t.fresh) { t.fresh = false; t.own.material.dispose(); t.own.visible = t.on; } t.own.material = soil.material; } const on = (!got || !t.own || got.has(Math.floor(t.x / BLOCK) + "_" + Math.floor(t.z / BLOCK))) && Math.hypot(Math.max(0, Math.abs(eye.x - t.x) - t.size / 2), Math.max(0, Math.abs(eye.z - t.z) - t.size / 2), above) < far; if (on !== t.on) { t.on = on; for (const d of t.meshes) d.visible = on && !(t.fresh && d === t.own); } } } };
}
