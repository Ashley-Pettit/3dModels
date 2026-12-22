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

export function installDriveways(T, m, plan) {
  const ground = (x, z) => m.groundAt(x, z), ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], up = n => { const a = new Float32Array(n); for (let i = 1; i < n; i += 3) a[i] = 1; return a; };
  const earth = () => { const s = m.insides?.()?.scene; let g = null; s?.traverse(o => { if (!g && o.isMesh && o.name === "terrain" && o.geometry?.attributes?.uv) g = o; }); return g; };
  // The ground's own material (the very one, not a copy: the haze is added to a copy a second time, and it breaks), but drawn a touch nearer, as the
  // footpaths are, or seen low and from a way off the path comes through
  const NEAR = { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }, PLAIN = { polygonOffset: false, polygonOffsetFactor: 0, polygonOffsetUnits: 0 };
  const nearer = d => { d.onBeforeRender = () => Object.assign(d.material, NEAR); d.onAfterRender = () => Object.assign(d.material, PLAIN); };
  let soil = earth(), count = 0; const list = layDriveways(plan, { road: (x, z) => m.roadSurfaceAt(x, z), ground }), tiles = [], parts = [], Att = soil?.geometry.attributes.uv.constructor, [wide, deep] = plan.size;
  if (!soil) return null;
  for (const t of list) { const me = { x: t.x, z: t.z, on: true, meshes: [], own: null }; tiles.push(me);
    if (t.own.idx.length) { const P = t.own.pos, uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < P.length / 3; i++) { uv[i * 2] = P[i * 3] / wide + .5; uv[i * 2 + 1] = .5 - P[i * 3 + 2] / deep; }
      parts.push({ positions: new Float32Array(P), normals: up(P.length), indices: t.own.idx, matrix: ID, onMesh: d => { d.castShadow = false; d.material.dispose(); d.material = soil.material; nearer(d); d.geometry.setAttribute("uv", new Att(uv, 2)); me.own = d; me.meshes.push(d); } }); }
    if (t.built.idx.length) parts.push({ positions: new Float32Array(t.built.pos), normals: up(t.built.pos.length), colors: new Float32Array(t.built.col), indices: t.built.idx, matrix: ID, roughness: .95, onMesh: d => { d.castShadow = false; Object.assign(d.material, NEAR); me.meshes.push(d); } });
  }
  if (parts.length) m.addParts(parts);
  return { tiles, count: plan.over.length,
    frame(eye) { if (++count % 12 === 6) this.show(eye); },
    // only the squares near enough to make out (and if the ground's material has been swapped, for new graphics, so has ours)
    show(eye) { const far = FAR[T.pair?.quality] || FAR.medium, above = eye.y - ground(eye.x, eye.z);
      if (!soil.parent) soil = earth() || soil; for (const t of tiles) { if (t.own && t.own.material !== soil.material) t.own.material = soil.material; const on = Math.hypot(Math.max(0, Math.abs(eye.x - t.x) - TILE / 2), Math.max(0, Math.abs(eye.z - t.z) - TILE / 2), above) < far; if (on !== t.on) { t.on = on; for (const d of t.meshes) d.visible = on; } } } };
}
