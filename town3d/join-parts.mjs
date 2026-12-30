// Fewer, bigger pieces (Ash, 22 December 2026: less lag in the main street). Everything the app adds to a town with addParts (each house, fence, awning
// and path) is a piece of its own, and a phone draws each piece by itself, twice where it casts a shadow: Inverloch had over a thousand. While
// the town is being set up the plain ones are held back here, then added as one piece for each finish in each 480 m square. They look the same.
//
// Left as they are: anything with a picture on it, anything that glows, paint on the road, asphalt (it shines in the rain), what asks for its
// mesh (onMesh), whatever is parked out of sight until it's wanted, and lists marked `apart` (what moves every frame).
//
// The handle addParts gives back still works. A piece that's moved, lit or taken out later leaves the big one (which is made again without it)
// and stands alone from then on. That's slow, so mark what does it often `apart`.
// (480 m: they're light, 250,000 triangles in all, so the most you'd draw for nothing is a few thousand, and smaller squares mean more pieces to draw: 344 at
// 120 m, 134 at 480. Looking west along A'Beckett Street, 350 of them were in view one by one, 218 at 120 m and 83 at 480)
const SIZE = 480, BIG = 30000;  // metres, and the most corners a piece can have and still be joined up
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

export const canJoin = p => !p.map && !p.glowMap && !p.roadOverlay && !p.wetAsphalt && !p.onMesh && !(p.metalness > .05) && !(p.emissive && (p.emissiveIntensity ?? 1) > 0 && Array.from(p.emissive).some(v => v > 0))
  && p.positions?.length >= 9 && corners(p) <= BIG && !(p.matrix && (Math.abs(p.matrix[13]) > 5000 || !p.matrix[0] && !p.matrix[1] && !p.matrix[2]));
const corners = p => { const n = p.indices ? p.indices.length : p.positions.length / 3; return n - n % 3; };
// (finishes a shade apart are the same one: 0.8 to 1 all look like painted board)
const finish = p => (p.roughness ?? .9) >= .78 ? .9 : Math.round((p.roughness ?? .9) * 5) / 5;

// Bare houses: no shadow falls on them (Ash, 24 December 2026: "From low res buildings remove shadows. Dont do it for nicely styled ones"). A house added as
// little more than flat walls and a roof showed only the shadow of its own eaves, as a ragged band along the wall. Told by its walls: under 2 triangles to
// the square metre and three quarters of them in flat pieces of 2 m2 or more, or under 0.8 whatever the pieces. It still throws its shadow on the ground.
// What's made with care says `styled` (Williams Street, the homes for sale), and what has a picture on it or lies on the ground never counts.
export function bare(parts) { let wall = 0, flat = 0, n = 0, low = Infinity, high = -Infinity;
  for (const p of parts) { if (p.styled) return false; if (p.onGround || p.unlit || p.map || !p.positions) continue; const P = p.positions, I = p.indices, m = p.matrix || ID, c = corners(p);
    for (let i = 0; i < c; i += 3) { n++; const q = []; for (let k = 0; k < 3; k++) { const v = (I ? I[i + k] : i + k) * 3, x = P[v], y = P[v + 1], z = P[v + 2]; q.push(m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z); }
      const ux = q[3] - q[0], uy = q[4] - q[1], uz = q[5] - q[2], vx = q[6] - q[0], vy = q[7] - q[1], vz = q[8] - q[2], a = uy * vz - uz * vy, b = uz * vx - ux * vz, d = ux * vy - uy * vx, l = Math.hypot(a, b, d);
      if (!(l > 1e-9) || Math.abs(b) > .2 * l) continue; wall += l / 2; if (l > 4) flat += l / 2; low = Math.min(low, q[1] + m[13], q[4] + m[13], q[7] + m[13]); high = Math.max(high, q[1] + m[13], q[4] + m[13], q[7] + m[13]); } }
  return wall > 25 && high - low > 2 && (n < .8 * wall || n < 2 * wall && flat > .75 * wall); }

// one part as loose triangles where it stands, into these arrays from corner `at` on: positions, normals (worked out as three.js does where it has none) and colours
export function bake(p, pos, nor, col, at = 0) {
  const P = p.positions, I = p.indices, n = corners(p), m = p.matrix || ID, own = p.color || [1, 1, 1], K = p.colors, given = p.normals && !p.flatShading ? p.normals : null;
  // the normals' matrix: the inverse of the turn and scale, flipped over (times the determinant, which doesn't matter once they're made 1 long)
  const a0 = m[5] * m[10] - m[6] * m[9], a1 = m[6] * m[8] - m[4] * m[10], a2 = m[4] * m[9] - m[5] * m[8], b0 = m[2] * m[9] - m[1] * m[10], b1 = m[0] * m[10] - m[2] * m[8], b2 = m[1] * m[8] - m[0] * m[9], c0 = m[1] * m[6] - m[2] * m[5], c1 = m[2] * m[4] - m[0] * m[6], c2 = m[0] * m[5] - m[1] * m[4];
  const turn = m[0] * a0 + m[1] * a1 + m[2] * a2 < 0, sg = turn ? -1 : 1;  // (mirrored: the corners go round the other way, so it still faces out)
  let S = given; if (I && !given && !p.flatShading) { S = new Float32Array(P.length);  // (shared corners: the average of the faces round each, bigger ones counting for more)
    for (let i = 0; i + 2 < n; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[c] - P[b], uy = P[c + 1] - P[b + 1], uz = P[c + 2] - P[b + 2], vx = P[a] - P[b], vy = P[a + 1] - P[b + 1], vz = P[a + 2] - P[b + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      S[a] += x; S[a + 1] += y; S[a + 2] += z; S[b] += x; S[b + 1] += y; S[b + 2] += z; S[c] += x; S[c + 1] += y; S[c + 2] += z; } }
  for (let i = 0; i < n; i++) { const k = i % 3, j = turn && k ? i - k + 3 - k : i, v = (I ? I[j] : j) * 3, o = (at + i) * 3, x = P[v], y = P[v + 1], z = P[v + 2];
    pos[o] = m[0] * x + m[4] * y + m[8] * z + m[12]; pos[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; pos[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    if (S && nor) { const a = S[v], b = S[v + 1], c = S[v + 2], nx = (a0 * a + b0 * b + c0 * c) * sg, ny = (a1 * a + b1 * b + c1 * c) * sg, nz = (a2 * a + b2 * b + c2 * c) * sg, l = Math.hypot(nx, ny, nz) || 1; nor[o] = nx / l; nor[o + 1] = ny / l; nor[o + 2] = nz / l; }
    if (K) { col[o] = K[v] * own[0]; col[o + 1] = K[v + 1] * own[1]; col[o + 2] = K[v + 2] * own[2]; } else { col[o] = own[0]; col[o + 1] = own[1]; col[o + 2] = own[2]; } }
  if (!S && nor) for (let o = at * 3, e = (at + n) * 3; o < e; o += 9) { const ax = pos[o] - pos[o + 3], ay = pos[o + 1] - pos[o + 4], az = pos[o + 2] - pos[o + 5], bx = pos[o + 6] - pos[o + 3], by = pos[o + 7] - pos[o + 4], bz = pos[o + 8] - pos[o + 5], x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, l = Math.hypot(x, y, z) || 1;
    for (let k = o; k < o + 9; k += 3) { nor[k] = x / l; nor[k + 1] = y / l; nor[k + 2] = z / l; } }
  return n;
}

// a times b, and the inverse of a part's matrix (its place, turn and scale)
const times = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const undo = m => { const a = m[5] * m[10] - m[6] * m[9], b = m[2] * m[9] - m[1] * m[10], c = m[1] * m[6] - m[2] * m[5], d = m[0] * a + m[4] * b + m[8] * c || 1, o = [a / d, b / d, c / d, 0, (m[6] * m[8] - m[4] * m[10]) / d, (m[0] * m[10] - m[2] * m[8]) / d, (m[2] * m[4] - m[0] * m[6]) / d, 0, (m[4] * m[9] - m[5] * m[8]) / d, (m[1] * m[8] - m[0] * m[9]) / d, (m[0] * m[5] - m[1] * m[4]) / d, 0, 0, 0, 0, 1];
  o[12] = -(o[0] * m[12] + o[4] * m[13] + o[8] * m[14]); o[13] = -(o[1] * m[12] + o[5] * m[13] + o[9] * m[14]); o[14] = -(o[2] * m[12] + o[6] * m[13] + o[10] * m[14]); return o; };

// add: the town's own addParts. Returns { add, finish }: add takes the place of addParts until finish, which hands over the big pieces. `seen` is
// shown each piece as it comes (the kerbs look for driveways)
//
// A big piece keeps its own numbers in the page, as well as the graphics chip's, so that a part can be taken out of it later: 25 MB of them in Inverloch. But only whoever has the handle addParts gave back can ask for
// that, and most throw it away as they get it. So the browser says when a handle's gone for good (`Gone`, a FinalizationRegistry), and once a big piece has none left its numbers go too: 21 of the 25 MB (Ash, 29 December
// 2026, of the memory check: "Drop the spare copies of joined-up pieces"). Keep a handle only if you'll use it.
export function joinParts(add, seen, Gone = globalThis.FinalizationRegistry) {
  const bins = new Map(); let open = true, held = 0, passed = 0, left = 0, spared = 0;
  const spare = bin => { if (open || bin.asks || !bin.pos) return; for (const k of ["pos", "nor", "col"]) spared += bin[k]?.byteLength || 0; bin.pos = bin.nor = bin.col = null; for (const t of bin.items) t.bin = null; bin.items.clear(); bin.whole = true; };
  // (told as the browser clears up, some time after. What it's told with is the list, never the handle, or the handle would never go)
  const gone = Gone ? new Gone(list => { for (const bin of new Set(list.map(t => t.in))) if (bin) { bin.asks--; spare(bin); } for (const t of list) t.in = null; }) : null;
  const hand = bin => { bin.handle = bin.pos.length ? add([{ positions: bin.pos, ...(bin.nor ? { normals: bin.nor } : {}), colors: bin.col, matrix: ID, ...bin.like }]) : null; };
  // the first time: every part baked straight into the big one, and let go
  const lay = bin => { let n = 0; for (const t of bin.items) n += corners(t.part); bin.pos = new Float32Array(n * 3); bin.nor = bin.like.unlit || bin.like.onGround ? null : new Float32Array(n * 3); bin.col = new Float32Array(n * 3); n = 0;
    for (const t of bin.items) { t.at = n; t.n = bake(t.part, bin.pos, bin.nor, bin.col, n); n += t.n; t.was = t.part.matrix ? undo(t.part.matrix) : null; t.part = null; } hand(bin); };
  // some of a big one's parts out of it again: what's left closes up
  const close = (bin, out) => { const keep = [...bin.items].filter(t => !out.has(t)), n = keep.reduce((s, t) => s + t.n, 0) * 3, next = { pos: new Float32Array(n), nor: bin.nor && new Float32Array(n), col: new Float32Array(n) }; let at = 0;
    for (const t of keep) { for (const k of ["pos", "nor", "col"]) if (bin[k]) next[k].set(bin[k].subarray(t.at * 3, (t.at + t.n) * 3), at * 3); t.at = at; at += t.n; }
    bin.handle?.remove(); Object.assign(bin, next); bin.items = new Set(keep); hand(bin); };
  // one part on its own: before the end as it was given, after it as it stands (so a new place for it is worked out from the old one)
  const apart = t => { const bin = t.bin; t.bin = null; left++; if (open) { bin.items.delete(t); t.handle = add([t.part]); t.part = null; return; }
    const cut = k => bin[k].slice(t.at * 3, (t.at + t.n) * 3), part = { positions: cut("pos"), ...(bin.nor ? { normals: cut("nor") } : {}), colors: cut("col"), matrix: ID, ...bin.like }; close(bin, new Set([t])); t.handle = add([part]); t.moved = t.was; };
  return {
    get stats() { return { held, passed, left, spared, big: [...bins.values()].filter(b => b.whole || b.items.size).length }; },
    add(parts) { if (open && seen) for (const p of parts) seen(p); if (!open || parts.apart) { passed += parts.length; return add(parts); }
      const list = parts.map(part => ({ part })), alone = [], plain = bare(parts); for (const t of list) if (!canJoin(t.part)) { t.i = alone.length; alone.push(t.part); t.part = null; }
      const rest = alone.length ? add(alone) : null; passed += alone.length;
      for (const t of list) { if (t.i !== undefined) continue; const p = t.part, P = p.positions, m = p.matrix || ID; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (let k = 0; k + 2 < P.length; k += 3) { const x = P[k], y = P[k + 1], z = P[k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        const x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2;  // its middle, where it stands
        const like = { ...(p.unlit ? { unlit: true } : { roughness: finish(p) }), ...(p.doubleSide ? { doubleSide: true } : {}), ...(p.onGround ? { onGround: true } : {}), ...(p.opacity < 1 ? { opacity: p.opacity } : {}), ...(plain && !p.onGround && !p.unlit ? { noShade: true } : {}) };
        const key = [Math.floor((m[0] * x + m[4] * y + m[8] * z + m[12]) / SIZE), Math.floor((m[2] * x + m[6] * y + m[10] * z + m[14]) / SIZE), JSON.stringify(like)].join(); let bin = bins.get(key); if (!bin) bins.set(key, bin = { like, items: new Set(), handle: null, asks: 0 }); bin.items.add(t); t.bin = t.in = bin; held++; }
      for (const bin of new Set(list.map(t => t.in))) if (bin) bin.asks++;  // (how many handles could still ask for something out of it)
      const of = i => { const t = list[i]; if (t?.bin) apart(t); return t; };
      const mine = {
        setMatrix(i, a) { const t = of(i); if (!t) return; if (t.i !== undefined) rest.setMatrix(t.i, a); else t.handle?.setMatrix(0, t.moved ? times(Array.from(a), t.moved) : a); },
        setEmissive(i, r, g, b, k) { const t = list[i]; if (!t || t.bin && !(k > 0 && (r > 0 || g > 0 || b > 0))) return; of(i); if (t.i !== undefined) rest.setEmissive(t.i, r, g, b, k); else t.handle?.setEmissive(0, r, g, b, k); },  // (told it doesn't glow: it doesn't)
        remove() { rest?.remove(); const out = new Map(); for (const t of list) { if (t.bin) { if (open) t.bin.items.delete(t); else (out.get(t.bin) || out.set(t.bin, new Set()).get(t.bin)).add(t); t.bin = null; } else t.handle?.remove(); t.handle = t.part = null; } for (const [bin, set] of out) close(bin, set); },
      }; gone?.register(mine, list); return mine; },
    finish() { if (!open) return this.stats; open = false; for (const [k, b] of bins) if (b.items.size) lay(b); else bins.delete(k); if (gone) for (const b of bins.values()) spare(b); return this.stats; },
  };
}

// What's too small to see from where you are isn't drawn: less than a pixel and a half tall on the screen (a low fence 700 m off, a patch of ground
// seen edge on across town). Called a few times a second with the town's own model. It only ever hides and shows pieces the app added, never one
// that's moved (it could turn up beside you before the next look) or is parked out of sight. Returns how many are hidden.
// It also takes shadows off what you'd never miss them from, each a piece to draw again: a flat picture (a sign on a wall) and the trim of the parked
// cars, whose bodies cast the same shadow
const shape = new WeakMap(), state = new WeakMap(), cars = new WeakMap();
export function smallThings(model, least = 1.5) {
  const { scene, camera: c, renderer } = model?.insides?.() || {}, H = renderer?.domElement?.height; if (!c || !H || !scene) return 0;  // (insides: tools/lidar/model_lidar.py)
  const life = scene.children.find(g => g.name === "life"); if (life && cars.get(life) !== life.children.length) { cars.set(life, life.children.length); for (const o of life.children) if (o.name === "parked-car-near-trim" || o.name === "parked-car-far") o.castShadow = false; }
  const { x: cx, y: cy, z: cz } = c.position, px = H / (2 * Math.tan(c.fov * Math.PI / 360)); let n = 0;
  for (const g of scene.children) { if (g.name !== "guest") continue;
    for (const o of g.children) { if (!o.isMesh || o.isInstancedMesh) continue; const m = o.matrix.elements; let q = state.get(o);
      if (!q) { state.set(o, q = { moves: false, hid: false, was: o.userData.fixed ? null : m.slice() }); if (o.castShadow && o.material?.map && (o.geometry.index || o.geometry.attributes?.position)?.count <= 36) o.castShadow = false; } if (q.moves || !o.visible && !q.hid) continue;
      if (q.was && q.was.some((v, i) => v !== m[i])) { q.moves = true; if (q.hid) { o.visible = !!(m[0] || m[1] || m[2]); q.hid = false; } continue; }  // (moved, or put away: that's a matrix of noughts, and was drawn for good, at 0, 0, seven animals of it: 30 December 2026)
      const k = Math.hypot(m[0], m[1], m[2]); if (k < 1e-6 || m[13] < -5000) continue;
      const G = o.geometry; let b = shape.get(G); if (!b) { if (!G.boundingBox) G.computeBoundingBox(); const { min: a, max: z } = G.boundingBox; shape.set(G, b = { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2, z: (a.z + z.z) / 2, tall: z.y - a.y, wide: Math.hypot(z.x - a.x, z.z - a.z) }); }
      const x = m[0] * b.x + m[4] * b.y + m[8] * b.z + m[12] - cx, y = m[1] * b.x + m[5] * b.y + m[9] * b.z + m[13] - cy, z = m[2] * b.x + m[6] * b.y + m[10] * b.z + m[14] - cz;
      const upright = m[5] > k * .99, wide = k * (upright ? b.wide : Math.hypot(b.wide, b.tall)), tall = upright ? k * b.tall : wide, d = Math.hypot(x, y, z) - wide / 2;  // (from its near edge)
      const small = d > 60 && (tall + wide * Math.min(1, (Math.abs(y) + tall / 2) / d)) / d * px < least;
      if (o.visible === small) o.visible = !small; q.hid = small; if (small) n++; } }
  return n;
}

// On foot, nothing that's been built is drawn past 1.3 km (Ash, 29 December 2026: "stop at 1 km on foot ... Leave flying and Sky view alone"). There was no limit at all: every house, street and shop in the way you
// looked was drawn, 8 km off or not, behind the ones across the road. It's a fifth of the drawing, and at most one dot in 700 looks any different. The ground, the water, the trees and the parked cars have their
// own ways, and the model's own landmarks (the jetty and so on) are always there.
// What you'd miss on the skyline is drawn to 4 km: the resort up on its hill from the surf beach, The Caves and Eagles Nest along the cliffs ([x, z, how far round it]).
// What lies flat (paving, lawns, kerbs, the lines on the roads: `low`, which the model works out) stops at 400 m: from head height it's edge on, thinner than a dot by then. The roads themselves stop at 700 m, where the ground's own picture has them anyway (Ash, 30 December 2026: "Look at reducing
// draw distance of intense things ... without decreasing detail of buildings"). Buildings were 1 km and are 1.3: that was to the near edge of pieces up to 500 m deep, so plenty further
// off showed, and once those were cut up the roofs along the hill went as you looked back from the jetty. Compare that view before making it less.
// Called with smallThings, with how far to draw (0: everything), and measured to the near edge of each piece, so nothing goes that you could be standing by. It uses three.js's layers, not `visible`, which other
// things set. What has ever moved is left alone, and so is all of it from more than 15 m up: on a phone everything went to the graphics chip behind the loading screen, so nothing's sent as it comes back.
export const FAR_OFF = 1300, SKYLINE = [[-3850, 1340, 260], [-4350, 2825, 130], [-5107, 3795, 130]], SEEN = 4000, LOW_OFF = 400, ROAD_OFF = 700; const LINES = new Set(["road-markings", "road-seams"]), BUILT = new Set(["guest", "buildings", "roads", "road-markings", "road-seams"]), UP = 15, SLACK = 40, known = new WeakMap(), gone = new WeakMap();
export function farThings(model, most) {
  const { scene, camera: c } = model?.insides?.() || {}; if (!scene || !c) return 0; let off = gone.get(scene); if (!off) gone.set(scene, off = new Set());
  const show = o => { o.layers.mask = known.get(o).mask; off.delete(o); }, { x, y, z } = c.position; if (most && y - (model.groundAt?.(x, z) ?? 0) > UP) most = 0;
  if (!most) { for (const o of off) show(o); return 0; }
  const look = o => { for (const q of o.children) look(q); if (!o.isMesh || o.isInstancedMesh) return; let k = known.get(o); const e = o.matrixWorld.elements;
    if (!k) { const s = o.geometry?.boundingSphere; if (!(s?.radius > 0)) return; const n = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10])); if (!(n > 1e-6)) return;  // (no size yet, as before it's first drawn: next time)
      known.set(o, k = { x: e[0] * s.center.x + e[4] * s.center.y + e[8] * s.center.z + e[12], z: e[2] * s.center.x + e[6] * s.center.y + e[10] * s.center.z + e[14], r: s.radius * n, at: [e[0], e[8], e[12], e[14]], mask: 0, moves: false, low: o.userData?.low || LINES.has(o.name) ? LOW_OFF : o.name === "roads" ? ROAD_OFF : 0, least: 0 }); if (!k.low && SKYLINE.some(([a, b, r]) => Math.hypot(k.x - a, k.z - b) < r)) k.least = SEEN; }
    if (k.moves) return; if (Math.abs(e[12] - k.at[2]) > .05 || Math.abs(e[14] - k.at[3]) > .05 || Math.abs(e[0] - k.at[0]) > .01 || Math.abs(e[8] - k.at[1]) > .01) { k.moves = true; if (off.has(o)) show(o); return; }
    const d = Math.hypot(k.x - x, k.z - z) - k.r, to = k.low ? Math.min(most, k.low) : Math.max(most, k.least), was = off.has(o); if (!was && d > to + SLACK) { if (!o.layers.mask) return; k.mask = o.layers.mask; o.layers.mask = 0; off.add(o); } else if (was && d < to) show(o); };
  // (the streets are in a group with no name, with the ground: until 30 December 2026 they were missed, and drawn from any distance)
  for (const g of scene.children) if (BUILT.has(g.name)) look(g); else if (!g.name && !g.isMesh) for (const q of g.children) if (BUILT.has(q.name)) look(q);
  for (const o of off) if (!o.parent) off.delete(o); return off.size;
}

// What never moves isn't worked out again. three.js goes over everything in the town before each frame, 3,900 things, and works out where each one is from scratch, because the scene says it may have moved, and so
// does every group in it. Here the ones that stay put are told so: the ground, streets, buildings, trees and bins, and the groups the app's own pieces come in. A piece in one of those that does move says so when it does
// (setMatrix, in the model), so it's still followed. Called with smallThings, and does each group once, or again if there's more in it. Returns how many things it settled
const STILL = new Set(["guest", "buildings", "trees", "street-bins"]), settled = new WeakMap();
export function stillThings(model) {
  const { scene } = model?.insides?.() || {}; if (!scene?.updateMatrixWorld) return 0; let n = 0; const hold = o => { if (o.matrixAutoUpdate) { o.matrixAutoUpdate = false; n++; } };
  for (const g of scene.children) { if (settled.get(g) === g.children.length || !(STILL.has(g.name) || !g.name && !g.isMesh && g.children.some(q => q.name === "terrain"))) continue;
    g.updateMatrixWorld(true); if (g.name === "guest") hold(g); else g.traverse(hold); settled.set(g, g.children.length); }
  hold(scene); return n;
}
