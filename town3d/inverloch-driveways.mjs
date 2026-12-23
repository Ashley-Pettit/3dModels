// Driveways laid over Inverloch's footpaths (Ash, 22 December 2026: "where there is a driveway, the driveway should sit ontop so that I see the colour
// of the driveway"). The footpaths stand 11 cm over the ground the driveways are painted on, so they ran straight across every one. Where they cross is
// worked out beforehand by tools/ground/inverloch/straight_drives.py and read from inverloch-driveways.json: each is a piece of the driveway, up over
// the path and down again. This lays them on the paths as they really lie, once, as the town opens.
//
// A painted driveway's piece is drawn with the ground's own material, so it's whatever colour the ground has there: it carries on with no join. One
// somebody has built is in the colour they built it in. Nothing here runs as you play but `show`, a few times a second.

const OVER = .025, FOOT = .014;                 // metres: how far over the path, and over the ground at the end of the slope. (Clear of both, or they'd flicker)
const TILE = 480, FAR = { low: 260, medium: 420, high: 700, ultra: 1000 };

// the pieces as positions and triangles, in squares: { x, z, own: painted ones, built: [{ pos, col, idx }] }
export function layDriveways(plan, { road, ground }) {
  const tiles = new Map(), lin = c => c / 255;
  for (const [colour, x0, z0, V, F] of plan.over) {
    const X = x0 / 100, Z = z0 / 100, i = Math.floor(X / TILE), j = Math.floor(Z / TILE), k = i + "_" + j; let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (i + .5) * TILE, z: (j + .5) * TILE, own: { pos: [], idx: [] }, built: { pos: [], col: [], idx: [] } });
    const to = colour ? t.built : t.own, at = []; for (let q = 0; q < V.length; q += 3) at.push([(x0 + V[q]) / 100, (z0 + V[q + 1]) / 100, V[q + 2] / 100]);
    // each triangle in four, or a dip or a rise in the path between its corners comes through
    const half = new Map(), mid = (a, b) => { const k = a < b ? a * 4096 + b : b * 4096 + a; let i = half.get(k); if (i === undefined) { half.set(k, i = at.length); const p = at[a], q = at[b]; at.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); } return i; }, idx = [];
    for (let f = 0; f < F.length; f += 3) { const a = F[f], b = F[f + 1], c = F[f + 2], d = mid(a, b), e = mid(b, c), g = mid(c, a); idx.push(a, d, g, d, b, e, g, e, c, d, e, g); }
    // how high the path stands here, taken a little in from its very edge. (None now? Nothing to lay)
    const lift = (x, z) => { const y = road(x, z); return y == null ? null : y - ground(x, z); }, on = at.filter(p => p[2] > .99); if (!on.length) continue;
    const cx = on.reduce((s, p) => s + p[0], 0) / on.length, cz = on.reduce((s, p) => s + p[1], 0) / on.length, path = lift(cx, cz); if (path == null || path < .03 || path > .3) continue;
    const base = to.pos.length / 3; for (const [x, z, h] of at) { let up = path * h; if (h > .99) { const l = lift(x + (cx - x) * .04, z + (cz - z) * .04); up = l != null && l > .03 && l < path + .06 ? l : path; } to.pos.push(x, ground(x, z) + up + FOOT + (OVER - FOOT) * h, z); if (colour) to.col.push(lin(colour[0]), lin(colour[1]), lin(colour[2])); }
    for (const f of idx) to.idx.push(base + f);
  }
  return [...tiles.values()];
}

// The driveways that stopped short of the street, carried on to it (Ash, 23 December 2026: "Connect driveways properly in Inverloch"), in `plan.join` from
// tools/inverloch/join_drives.py: [colour, how high the driveway lies (cm), the points along its front, the points along the street]. Each is a sheet from
// one to the other: on the ground, up over a footpath if there's one between, and up to the street. Laid before the kerbs, which drop where they see one.
// `at` gives the height of one at a spot, for your feet.
const ROW = .35, SLOPE = .28, LIFT = .022;      // metres: how often it's measured along the way, how steep it gets, and how far it lies over a path or the street's edge
export function layJoins(plan, { road, ground }) {
  const tiles = new Map(), quads = [], cells = new Map(), lin = c => c / 255, cell = (i, j) => i * 8192 + j;
  for (const [colour, high, A, B] of [...(plan.join || []), ...(plan.sale || [])]) {  // (sale: the drives of the homes for sale that weren't in the town, from tools/inverloch/sales.py)
    const n = A.length / 2, a = i => [A[i * 2] / 100, A[i * 2 + 1] / 100], b = i => [B[i * 2] / 100, B[i * 2 + 1] / 100], mid = a(n >> 1), k = Math.floor(mid[0] / TILE) + "_" + Math.floor(mid[1] / TILE);
    let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (Math.floor(mid[0] / TILE) + .5) * TILE, z: (Math.floor(mid[1] / TILE) + .5) * TILE, pos: [], nor: [], col: [], idx: [] });
    let far = 0; for (let i = 0; i < n; i++) { const p = a(i), q = b(i); far = Math.max(far, Math.hypot(q[0] - p[0], q[1] - p[1])); } const K = Math.max(2, Math.ceil(far / ROW)), up = high / 100 + .013, G = [];  // (a centimetre and a bit over the driveway, as it starts a hand's width inside it)
    for (let i = 0; i < n; i++) { const p = a(i), q = b(i), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ds = L / K, g = [], r = [];
      // (on to the street itself, if the model has its edge a little further off than the plan does)
      for (let e = 0; e < .6 && road(q[0], q[1]) == null; e += .1) { q[0] += (q[0] - p[0]) / L * .1; q[1] += (q[1] - p[1]) / L * .1; } if (road(q[0], q[1]) == null) [q[0], q[1]] = b(i);
      const at = []; for (let j = 0; j <= K; j++) { const x = p[0] + (q[0] - p[0]) * j / K, z = p[1] + (q[1] - p[1]) * j / K, y = ground(x, z), w = road(x, z); at.push([x, z]); g.push(y); r.push(w != null && w - y > .03 && w - y < .6 ? w - y : 0); }
      const y = g.map((v, j) => { let h = v + up; for (const k of [j - 1, j, j + 1]) if (r[k]) h = Math.max(h, Math.min(v + .6, g[k] + r[k] + LIFT)); return h; }); let s0 = K; while (s0 > 1 && r[s0] && r[s0 - 1]) s0--;
      if (r[K]) for (const j of [s0 - 1, s0 - 2]) if (j > 0) y[j] = Math.max(y[j], Math.min(g[j] + .6, g[s0] + r[s0] + LIFT));  // (level with the street for a hand and a half past its edge, over the kerb's flat back)
      if (!r[K]) y[K] = g[K] + FOOT;  // (it ends on a painted driveway, not a street: down to the ground)
       for (let j = K - 1; j > 0; j--) y[j] = Math.max(y[j], y[j + 1] - SLOPE * ds); for (let j = 1; j < K; j++) y[j] = Math.max(y[j], y[j - 1] - SLOPE * ds); y[0] = Math.max(g[0] + up, Math.min(y[0], g[0] + up + .03));
      G.push(at.map((v, j) => [v[0], y[j], v[1], g[j]])); }
    const c = colour.map(lin), put = (v, nx, ny, nz, m = 1) => { t.pos.push(v[0], v[1], v[2]); t.nor.push(nx, ny, nz); t.col.push(c[0] * m, c[1] * m, c[2] * m); return t.pos.length / 3 - 1; };
    const P = G.map(l => l.map(v => put(v, 0, 1, 0))), over = (a, b, c) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < K; j++) { const q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], w = [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]], f = over(q[0], q[1], q[2]); t.idx.push(w[0], f ? w[1] : w[2], f ? w[2] : w[1], w[0], f ? w[2] : w[3], f ? w[3] : w[2]);
        const id = quads.push(q) - 1, x = q.map(v => v[0]), z = q.map(v => v[2]); for (let u = Math.floor(Math.min(...x) / 4); u <= Math.floor(Math.max(...x) / 4); u++) for (let v = Math.floor(Math.min(...z) / 4); v <= Math.floor(Math.max(...z) / 4); v++) { const C = cell(u, v); (cells.get(C) || cells.set(C, []).get(C)).push(id); } }
    // its two sides, down into the ground, where it stands clear of it
    for (const [i, o] of [[0, 1], [n - 1, n - 2]]) for (let j = 0; j < K; j++) { const p = G[i][j], q = G[i][j + 1]; if (p[1] - p[3] < up + .02 && q[1] - q[3] < up + .02) continue; const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; let nx = (q[2] - p[2]) / l, nz = -(q[0] - p[0]) / l; if (nx * (G[o][j][0] - p[0]) + nz * (G[o][j][2] - p[2]) > 0) { nx = -nx; nz = -nz; }
      const w = [p, q, [q[0], q[3] - .05, q[2]], [p[0], p[3] - .05, p[2]]].map(v => put(v, nx, 0, nz, .8)), f = (q[2] - p[2]) * nx - (q[0] - p[0]) * nz > 0; t.idx.push(w[0], f ? w[1] : w[2], f ? w[2] : w[1], w[0], f ? w[2] : w[3], f ? w[3] : w[2]); }
  }
  const at = (x, z) => { let best = null; for (const id of cells.get(cell(Math.floor(x / 4), Math.floor(z / 4))) || []) { const q = quads[id]; for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) { const A = q[a], B = q[b], C = q[c], d = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]); if (Math.abs(d) < 1e-9) continue;
        const u = ((x - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (z - A[2])) / d, v = ((B[0] - A[0]) * (z - A[2]) - (x - A[0]) * (B[2] - A[2])) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const y = A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v; if (best == null || y > best) best = y; } } return best; };
  return { tiles: [...tiles.values()], at };
}
// (before the kerbs are finished: they look at each piece as it goes in)
export function installJoins(T, m, plan) {
  const { tiles, at } = layJoins(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground: (x, z) => m.groundAt(x, z) }), ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], meshes = [];
  const parts = tiles.map((t, k) => ({ positions: new Float32Array(t.pos), normals: new Float32Array(t.nor), colors: new Float32Array(t.col), indices: t.idx, matrix: ID, roughness: .95, onMesh: d => { d.castShadow = false; Object.assign(d.material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); if (!k) meshes.length = 0; meshes.push({ x: t.x, z: t.z, d }); } }));  // (from scratch, when the graphics change and they're laid again)
  for (const p of parts) T.kerbs?.seen(p);
  if (parts.length) m.addParts(parts); (T.pads ??= []).push({ x: 0, z: 0, c: 1, s: 0, surfaceAt: (x, z, g) => { const y = at(x, z); return y != null && y > g ? y : g; } });
  return { meshes, at, count: (plan.join || []).length, show(eye, up) { const far = FAR[T.pair?.quality] || FAR.medium; for (const q of meshes) q.d.visible = Math.hypot(Math.max(0, Math.abs(eye.x - q.x) - TILE / 2 - 12), Math.max(0, Math.abs(eye.z - q.z) - TILE / 2 - 12), up) < far; } };
}

export function installDriveways(T, m, plan) {
  const ground = (x, z) => m.groundAt(x, z), ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], up = n => { const a = new Float32Array(n); for (let i = 1; i < n; i += 3) a[i] = 1; return a; };
  // the town's own ground, the piece with the middle of the town in it: past Eagles Nest and out to Shack Bay it's pieces with pictures of their own, and they come first
  const earth = () => { const s = m.insides?.()?.scene; let g = null, any = null; const mid = o => { const q = o.geometry; if (!q.boundingBox) q.computeBoundingBox?.(); const b = q.boundingBox; return !b || b.min.x <= 1 && b.max.x >= -1 && b.min.z <= 1 && b.max.z >= -1; };
    s?.traverse(o => { if (g || !o.isMesh || o.name !== "terrain" || !o.geometry?.attributes?.uv) return; any ||= o; if (mid(o)) g = o; }); return g || any; };
  // The ground's own material (the very one, not a copy: the haze is added to a copy a second time, and it breaks), but drawn a touch nearer, as the
  // footpaths are, or seen low and from a way off the path comes through
  const NEAR = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }, PLAIN = { polygonOffset: false, polygonOffsetFactor: 0, polygonOffsetUnits: 0 };
  const nearer = d => { d.onBeforeRender = () => Object.assign(d.material, NEAR); d.onAfterRender = () => Object.assign(d.material, PLAIN); };
  let soil = earth(), room = m.insides?.()?.scene, count = 0; const list = layDriveways(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground }), tiles = [], parts = [], Att = soil?.geometry.attributes.uv.constructor, [wide, deep] = plan.size;
  if (!soil) return null;
  // (each onMesh runs again when a sharper town takes this one's place, on a computer: a piece has that town's ground from then on, not this one's, or it isn't drawn. See inverloch-kerbs.mjs)
  const keep = (me, town, d) => { if (me.town !== town) { me.town = town; me.meshes = []; me.on = true; } me.meshes.push(d); }, sceneOf = d => { while (d.parent) d = d.parent; return d; };
  for (const t of list) { const me = { x: t.x, z: t.z, on: true, meshes: [], own: null, fresh: false, town: 0 }; let sown = 0, laid = 0; tiles.push(me);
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
      for (const t of tiles) { if (t.own && t.own.material !== soil.material && (!t.fresh || sceneOf(t.own) === room)) { if (t.fresh) { t.fresh = false; t.own.material.dispose(); t.own.visible = t.on; } t.own.material = soil.material; } const on = Math.hypot(Math.max(0, Math.abs(eye.x - t.x) - TILE / 2), Math.max(0, Math.abs(eye.z - t.z) - TILE / 2), above) < far; if (on !== t.on) { t.on = on; for (const d of t.meshes) d.visible = on && !(t.fresh && d === t.own); } } } };
}
