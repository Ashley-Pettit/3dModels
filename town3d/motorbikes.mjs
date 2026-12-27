// The motorbikes you can ride (Ash, 26 December 2026: "Add motorbikes that I can ride"). Three of them, none a copy of a real one: a sports bike, a cruiser and a trail bike.
//
//   KINDS          what each is like to ride: its size, its speed and its engine note
//   parked(k)      one standing by itself, leaning on its stand with the bars turned: two shapes, so two draws
//   riding(k)      the same bike with someone on it, in RIDE pieces that move against each other: the bars and front wheel steer, both wheels turn, the rider's
//                  arms follow the bars, and their body goes with the bike
//   pose(k, M, s)  where each of those pieces goes this frame, for a bike standing at M
//   ski(k)         what it is on water: a jet ski under the same rider
//
// A bike's own frame: the ground at y = 0 midway between its wheels, z forwards, y up, and so its left at +x. Nothing here touches the page, the sticks or the network.
const lin = hex => { const v = parseInt(hex.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255].map(c => Math.pow(c / 255, 2.2)); };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nz = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;

// ---- 4 by 4 matrices, column by column as the towns' models take them
export const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const times = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const chain = (...m) => m.reduce(times), move = p => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1], size = k => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1];
// a turn of a round the line u (of length 1) through the middle, then the same about a point
const turn = (u, a) => { const c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = u; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]; };
const about = (p, u, a) => chain(move(p), turn(u, a), move(mul(p, -1)));
export const at = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

// ---- shapes
// A paint is a colour, or a function that gives one for a spot: worked out in the middle of each face, so two colours meet at a clean edge. One marked `soft` is worked out
// at every point instead and runs smoothly from one to the next, and a paint may answer with one of those
let softs = 0; const soft = f => Object.assign(f, { soft: ++softs });
// chrome has nothing to reflect here, so what it would show is painted on: pale where it looks up at the sky, dark at the horizon, warm where it looks down at the road
const SHINE = [[-1, "#8f887b"], [-.4, "#5c5852"], [-.1, "#23272d"], [.1, "#8c969f"], [.45, "#eaf0f5"], [1, "#c9d3dc"]].map(([y, c]) => [y, lin(c)]);
const shine = y => { let i = 1; while (i < SHINE.length - 1 && y > SHINE[i][0]) i++; const [a, c] = SHINE[i - 1], [b, d] = SHINE[i]; return mix(c, d, clamp((y - a) / (b - a), 0, 1)); };
const chrome = soft((p, n) => shine(n[1])), steel = soft((p, n) => mix(shine(n[1]), lin("#8d949b"), .55));  // (steel: bare metal that's been about a bit)
// (the same on a flat side, h either way from the middle y: it curves a little towards its edges, so the sky's along the top of it)
const cover = (y, h) => soft((p, n) => shine(Math.abs(n[0]) > .8 ? clamp((p[1] - y) / h, -1, 1) * .62 + .14 : n[1]));
const curve = (a, b, c, d, t) => a.map((v, k) => .5 * (2 * b[k] + (c[k] - v) * t + (2 * v - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - v - 3 * c[k] + d[k]) * t * t * t));
// a list of numbers or points, with n steps between each pair, smoothly
const smooth = (L, n) => { const o = []; for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) o.push(curve(L[Math.max(0, i - 1)], L[i], L[i + 1], L[Math.min(L.length - 1, i + 2)], k / n)); o.push(L[L.length - 1]); return o; };
const mean = r => mul(r.reduce(add, [0, 0, 0]), 1 / r.length);
function geo() {
  const P = [], N = [], K = [], I = [], g = {
    P, N, K, I, tris: () => I.length / 3,
    v(p, n, c) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); K.push(c[0], c[1], c[2]); return P.length / 3 - 1; },
    // a smooth surface through rows of points (`round`: each row is a loop, and the outside faces out). A paint is asked (spot, which way it faces, row, along it)
    skin(R, col, { round = false, caps = false, capCol = col } = {}) { const n = R.length, w = R[0].length, W = round ? w : w - 1, M = R.map(r => r.map(() => [0, 0, 0])), hit = new Map();
      for (let i = 0; i + 1 < n; i++) for (let j = 0; j < W; j++) { const k = (j + 1) % w, a = R[i][j], b = R[i][k], c = R[i + 1][k], d = R[i + 1][j], f = cross(sub(b, a), sub(c, a)), h = cross(sub(c, a), sub(d, a)); M[i][j] = add(M[i][j], add(f, h)); M[i][k] = add(M[i][k], f); M[i + 1][k] = add(M[i + 1][k], add(f, h)); M[i + 1][j] = add(M[i + 1][j], h); }
      const mids = R.map(mean), back = round && M.reduce((t, r, i) => t + r.reduce((q, m, j) => q + dot(m, sub(R[i][j], mids[i])), 0), 0) < 0;
      for (const r of M) r.forEach((m, j) => { r[j] = nz(back ? mul(m, -1) : m); });
      const ask = (paint, p, m, i, j) => typeof paint === "function" && !paint.soft ? paint(p, m, i, j) : paint, tint = (paint, p, m, i, j) => typeof paint === "function" ? paint(p, m, i, j) : paint;
      const put = (i, j, paint) => { const key = `${i} ${j} ${paint.soft || paint}`; let id = hit.get(key); if (id == null) hit.set(key, id = g.v(R[i][j], M[i][j], tint(paint, R[i][j], M[i][j], i, j))); return id; };
      for (let i = 0; i + 1 < n; i++) for (let j = 0; j < W; j++) { const k = (j + 1) % w, paint = ask(col, mean([R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]]), nz(add(add(M[i][j], M[i][k]), add(M[i + 1][k], M[i + 1][j]))), i + .5, j + .5), a = put(i, j, paint), b = put(i, k, paint), c = put(i + 1, k, paint), d = put(i + 1, j, paint);
        back ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); }
      if (caps) for (const e of [0, n - 1]) { const r = R[e], m = mids[e]; let f = [0, 0, 0]; r.forEach((p, j) => { f = add(f, cross(sub(p, m), sub(r[(j + 1) % w], m))); }); f = nz(f); const out = dot(f, sub(m, mids[e ? n - 2 : 1])) < 0, u = out ? mul(f, -1) : f, paint = ask(capCol, m, u, e, 0), o = g.v(m, u, tint(paint, m, u, e, 0)), q = r.map(p => g.v(p, u, tint(paint, p, u, e, 0)));
        for (let j = 0; j < w; j++) { const k = (j + 1) % w; out ? I.push(o, q[k], q[j]) : I.push(o, q[j], q[k]); } }
      return g; },
    // something long that swells and narrows, front to back: S is [z, middle's height, half its width, how far up, how far down, how square (2 is round), how far to the side].
    // Its paint is asked (spot, which way it faces, row, the way round in radians: 0 the left side, a quarter turn the top)
    body(S, rows, segs, col, o = {}) { const L = smooth(S.map(s => [s[0], s[1], s[2], s[3], s[4], s[5] ?? 2.2, s[6] ?? 0]), rows), paint = typeof col === "function" && !col.soft ? (p, n, i, j) => col(p, n, i, (j + .5) / segs * TAU) : col;
      return g.skin(L.map(([z, y, w, u, d, e, x]) => Array.from({ length: segs }, (_, j) => { const a = (j + .5) / segs * TAU, c = Math.cos(a), s = Math.sin(a), q = 2 / e; return [x + w * Math.sign(c) * Math.abs(c) ** q, y + (s > 0 ? u : d) * Math.sign(s) * Math.abs(s) ** q, z]; })), paint, { round: true, caps: true, ...o }); },
    // a tube along a bent line. r: how thick, or r(how far along, 0 to 1). flat: [across, the other way], for an oval one
    tube(pts, r, segs, col, { sub: n = 5, flat = [1, 1], side = X, caps = true, capCol } = {}) { const L = pts.length > 2 ? smooth(pts, n) : pts, m = L.length; let s = side;
      const R = L.map((p, i) => { const t = nz(sub(L[Math.min(m - 1, i + 1)], L[Math.max(0, i - 1)])); s = nz(sub(s, mul(t, dot(s, t)))); const u = cross(t, s), k = typeof r === "function" ? r(i / (m - 1)) : r, [a, b] = Array.isArray(k) ? k : [k * flat[0], k * flat[1]];
        return Array.from({ length: segs }, (_, j) => { const q = (j + .5) / segs * TAU; return add(p, add(mul(s, Math.cos(q) * a), mul(u, Math.sin(q) * b))); }); });
      return g.skin(R, col, { round: true, caps, capCol: capCol ?? col }); },
    // turned on a lathe: [how far along dir, how far out] from p. A null in the list is a hard edge
    lathe(prof, p, dir, segs, col) { const t = nz(dir), s = nz(cross(Math.abs(t[1]) > .9 ? X : Y, t)), u = cross(t, s); let run = [];
      const flush = () => { if (run.length > 1) g.skin(run.map(([d, r]) => Array.from({ length: segs }, (_, j) => { const q = j / segs * TAU; return add(add(p, mul(t, d)), add(mul(s, Math.cos(q) * r), mul(u, Math.sin(q) * r))); })), col, { round: true }); run = []; };
      for (const q of prof) { if (!q) { const l = run[run.length - 1]; flush(); run = [l]; } else run.push(q); } flush(); return g; },
    box(x0, x1, y0, y1, z0, z1, col) { const F = [[X, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [[-1, 0, 0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], [Y, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [[0, -1, 0], [x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], [Z, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]];
      for (const [n, ...f] of F) { const q = f.map(p => g.v(p, n, col)); I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } return g; },
    // a flat or gently bulging piece between corners a, b, c, d (in order round it), pushed out by `out` metres in the middle, n by n
    panel(a, b, c, d, out, col, n = 4) { const U = nz(cross(sub(c, a), sub(d, b))), R = []; for (let i = 0; i <= n; i++) { const u = i / n, r = []; for (let j = 0; j <= n; j++) { const v = j / n, p = add(mul(add(mul(a, 1 - v), mul(b, v)), 1 - u), mul(add(mul(d, 1 - v), mul(c, v)), u)); r.push(add(p, mul(U, out * 16 * u * (1 - u) * v * (1 - v)))); } R.push(r); } return g.skin(R, col); },
    // a sheet given by at(u, v), both 0 to 1, n steps by m
    sheet(n, m, at, col) { return g.skin(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => at(i / n, j / m))), col); },
    // two circles on a side of the bike and all that's between them, [z, y, radius] each, from x0 out to x1 with a rounded edge
    oval(x0, x1, a, b, col, n = 14) { const dz = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dz, dy) || 1, base = Math.atan2(dy, dz), sp = Math.acos(clamp((a[2] - b[2]) / D, -1, 1)), ring = (x, k) => { const o = [];
        for (let i = 0; i <= n / 2; i++) { const q = base - sp + 2 * sp * i / (n / 2); o.push([x, b[1] + Math.sin(q) * b[2] * k, b[0] + Math.cos(q) * b[2] * k]); } for (let i = 0; i <= n / 2; i++) { const q = base + sp + (TAU - 2 * sp) * i / (n / 2); o.push([x, a[1] + Math.sin(q) * a[2] * k, a[0] + Math.cos(q) * a[2] * k]); } return o; };
      const w = x1 - x0; return g.skin([ring(x0, 1), ring(x0 + w * .6, 1), ring(x0 + w * .88, .94), ring(x1, .8)], col, { round: true, caps: true }); },
    // a mudguard: round the middle of a wheel [z, y] at R, from one angle to another (0 forwards, a quarter turn up), half its width w, its edges turned down by lip
    guard([z, y], R, a0, a1, w, lip, col, rows = 12) { return g.skin(Array.from({ length: rows + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / rows, e = .72 + .28 * Math.min(1, 5 * Math.min(i, rows - i) / rows);
        return [[-1, 1], [-1, .3], [-.8, .05], [-.4, -.06], [0, -.09], [.4, -.06], [.8, .05], [1, .3], [1, 1]].map(([k, d]) => { const q = R - lip * d * (d > 0 ? e : 1); return [k * w * e, y + Math.sin(a) * q, z + Math.cos(a) * q]; }); }), col); },
    // another shape's, put in where m says
    take(o, m) { const b = P.length / 3, n = o.P.length; if (!m) { for (let i = 0; i < n; i++) { P.push(o.P[i]); N.push(o.N[i]); } } else for (let i = 0; i < n; i += 3) { P.push(...at(m, [o.P[i], o.P[i + 1], o.P[i + 2]])); N.push(...nz(sub(at(m, [o.N[i], o.N[i + 1], o.N[i + 2]]), [m[12], m[13], m[14]]))); } for (const c of o.K) K.push(c); for (const i of o.I) I.push(b + i); return g; },
    // as the towns' models take one, without the faces that have no size (where something's end comes to a point) or the points only they used
    part(x = {}) { const T = [], id = new Map(), p = i => P.slice(i * 3, i * 3 + 3); for (let t = 0; t < I.length; t += 3) { const a = p(I[t]); if (len(cross(sub(p(I[t + 1]), a), sub(p(I[t + 2]), a))) > 1e-9) for (let e = 0; e < 3; e++) { const i = I[t + e]; if (!id.has(i)) id.set(i, id.size); T.push(id.get(i)); } }
      const pick = L => { const o = new Float32Array(id.size * 3); for (const [i, k] of id) for (let e = 0; e < 3; e++) o[k * 3 + e] = L[i * 3 + e]; return o; }; return { positions: pick(P), normals: pick(N), colors: pick(K), indices: new Uint32Array(T), color: [1, 1, 1], roughness: .8, doubleSide: true, ...x }; } };
  return g;
}
const DULL = { roughness: .78 }, GLOSS = { roughness: .3, metalness: .25, emissive: [.045, .045, .05] }, WHEEL = { roughness: .55, metalness: .1, emissive: [.012, .012, .013] };
const BLACK = lin("#17181a"), INK = lin("#0d0e10"), RUBBER = lin("#1b1c1e"), TREAD = lin("#26282b"), GUN = lin("#3a3e43"), CARBON = lin("#24272b"), ALLOY = lin("#9aa1a8"), LEATHER = lin("#1d1b1c"), WHITE = lin("#eef0ee"), LENS = lin("#fdf6da"), STOP = lin("#c3161c"), AMBER = lin("#f08a1a"), PLATE = lin("#e9ebe4"), GLASS = lin("#a9b7c2");
const both = f => { f(1); f(-1); }, rows = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

// ---- a wheel, about its own axle (which runs along x). R: how big, W: how fat, rim: how far out the rim is. It's one piece, as it turns
function wheel({ R, W, rim, wire = 0, spokes = 5, knobs = false, metal, tape = null, disc = 0, discs = [-1, 1], cog = 0 }) { const g = geo(), segs = 28, c = R - W * .46;
  g.lathe(rows(8, k => { const a = (k - .5) * 3.9; return [Math.sin(a) * W / 2, c + Math.cos(a) * (R - c) * (Math.cos(a) < 0 ? 1.1 : 1)]; }), [0, 0, 0], X, segs, knobs ? RUBBER : p => Math.abs(p[0]) < W * .33 ? RUBBER : TREAD);
  if (knobs) for (let i = 0; i < 22; i++) for (const [x, w, off] of [[0, .2, 0], [-.31, .13, .5], [.31, .13, .5]]) { const h = Math.sqrt(1 - (x * 2) ** 2) * (R - c) + c; g.take(geo().box(-W * w, W * w, -.004, .013, -R * .075, R * .075, TREAD), chain(turn(X, (i + off) / 22 * TAU), move([x * W, h, 0]), turn(Z, -x * 1.7))); }
  // the rim: a channel, open to the middle, with a stripe round its edge
  const e = W * .4; g.lathe([[-e, rim + .012], null, [-e, rim - .004], [-e * .8, rim - .012], [-e * .45, rim - .02], [e * .45, rim - .02], [e * .8, rim - .012], [e, rim - .004], null, [e, rim + .012]], [0, 0, 0], X, segs, metal);
  if (tape) for (const k of [-1, 1]) g.lathe([[k * (e + .003), rim + .01], [k * (e + .003), rim + .001]], [0, 0, 0], X, segs, tape);
  const hub = Math.max(.035, W * .36); g.lathe([[-hub, .012], [-hub, .036], null, [-hub * .5, .03], [hub * .5, .03], null, [hub, .036], [hub, .012]], [0, 0, 0], X, 12, metal);
  if (wire) for (let i = 0; i < wire; i++) { const k = i % 2 ? 1 : -1, a = i / wire * TAU, b = a + (i % 4 < 2 ? .32 : -.32); g.tube([[k * hub * .85, Math.cos(b) * .034, Math.sin(b) * .034], [k * e * .2, Math.cos(a) * (rim - .015), Math.sin(a) * (rim - .015)]], .0038, 3, metal, { caps: false }); }
  else for (let i = 0; i < spokes; i++) both(k => { const a = i / spokes * TAU, b = a + k * .2, m = a + k * .05; g.tube([[0, Math.cos(m) * .03, Math.sin(m) * .03], [0, Math.cos(b) * (rim - .013), Math.sin(b) * (rim - .013)]], t => [e * (.62 - .2 * t), .0135 - .003 * t], 6, metal, { caps: false }); });
  if (disc) for (const k of discs) { const x = k * (hub + .012); g.lathe([[x - .0025, disc * .68], [x - .0025, disc], null, [x + .0025, disc], null, [x + .0025, disc * .68]], [0, 0, 0], X, 24, steel); g.lathe([[x, .03], [x, disc * .7]], [0, 0, 0], X, 10, GUN); }
  if (cog) g.lathe([[hub + .02, .03], [hub + .02, cog], null, [hub + .026, cog], null, [hub + .026, .03]], [0, 0, 0], X, 24, steel);
  return g; }

// ---- the three bikes. Each says what it's like, then draws itself into `d` (what's dull: rubber, leather, cast iron) and `s` (what shines), and its bars, fork and
// front mudguard into `f`, which steers. `hip`, `knee`, `foot`, `neck` and `grip` are where the rider goes: the left one of each, the right being its mirror
export const KINDS = {
  s: { id: "s", name: "sports bike", front: [.7, .3], rear: [-.7, .315], head: [0, .84, .43], rake: .42, hip: [.095, .925, -.29], knee: [.215, .82, .1], foot: [.178, .425, -.13], neck: [0, 1.32, .14], grip: [.29, .855, .385], tuck: .16,
    // how it goes, next to a car: how fast, how hard it pulls, how sharply it turns, how far it'll lean, and how far up its front wheel comes on Boost. `note` is its engine's (townSound: how low it
    // ticks over, how far it climbs, and for a thumper how many beats to a turn and how deep). `spin`: how far a wheel may turn in one go, or its spokes look to run backwards
    // (all three go and pull about a quarter less than they did: Ash, 26 December 2026, "The motorbikes are a bit fast". This one's flat out where a car is, and the others are behind it)
    go: 1, pull: 1.05, turn: 1.15, lean: .84, wheelie: .34, note: [58, 250, 0, 0], spin: .5, paint: "#d3202a", helmet: "#d3202a", jacket: "#202228", trim: "#d3202a" },
  c: { id: "c", name: "cruiser", front: [.83, .335], rear: [-.79, .33], head: [0, .88, .46], rake: .56, hip: [.1, .8, -.27], knee: [.265, .815, .16], foot: [.29, .415, .4], neck: [0, 1.32, -.2], grip: [.41, 1.055, .13], tuck: -.02,
    go: .85, pull: .85, turn: 1, lean: .7, wheelie: .22, note: [27, 92, .16, .6], spin: .13, paint: "#1c2a4a", helmet: "#121316", jacket: "#33261d", trim: "#8a5a34" },
  t: { id: "t", name: "trail bike", front: [.76, .35], rear: [-.69, .335], head: [0, .98, .42], rake: .48, hip: [.09, 1.03, -.2], knee: [.215, .9, .18], foot: [.2, .47, -.02], neck: [0, 1.58, .02], grip: [.38, 1.205, .25], tuck: .06,
    go: .77, pull: 1, turn: 1.35, lean: .8, wheelie: .5, note: [44, 175, .14, .36], spin: .13, paint: "#f2b705", helmet: "#f2f3f1", jacket: "#1f3f8f", trim: "#f2b705" } };
const DRAW = {
  // low bars, a full fairing, a tail up in the air
  s(d, s, f, K) { const RED = lin(K.paint), GOLD = lin("#c79a3a"), SMOKE = lin("#1a242e");
    // the fairing: one smooth shell from the beak to the belly, two lamps in its face, a white line along it, and dark below that and where the radiator looks out behind the wheel
    s.body([[.8, .9, .02, .02, .02, 2], [.755, .905, .075, .05, .05, 2.2], [.65, .925, .15, .09, .105, 2.3], [.53, .925, .2, .12, .175, 2.4], [.44, .885, .218, .155, .24, 2.6], [.395, .74, .225, .125, .3, 2.8], [.35, .66, .228, .15, .35, 2.8], [.28, .6, .228, .195, .375, 3], [.12, .53, .226, .255, .33, 3], [-.04, .48, .208, .27, .29, 2.8], [-.17, .385, .165, .2, .2, 2.6], [-.25, .31, .085, .09, .11, 2.2]], 3, 28, (p, n, i, a) => { const h = Math.sin(a), [x, y, z] = p;
      return z < -.2 ? CARBON : n[2] > .5 && y < .7 && z > .26 ? (Math.floor(y * 40) % 2 ? INK : CARBON) : z > .655 && z < .765 && h > .1 && h < .7 && Math.abs(x) > .03 ? LENS : h < -.42 ? CARBON : h < -.2 ? WHITE : h > -.05 && h < .5 && (z > .03 && z < .075 || z > .12 && z < .175) ? CARBON : RED; });
    s.sheet(6, 8, (u, v) => { v = v * 2 - 1; return [v * (.15 + .015 * u - .05 * u * u), 1.005 + .165 * Math.sin(u * 1.35) - .055 * v * v * (1 - .3 * u), .62 - .27 * u - .085 * v * v]; }, soft(p => mix(SMOKE, lin("#53687a"), clamp((p[1] - 1.05) / .2, 0, .6))));
    both(k => { s.tube([[k * .17, .985, .5], [k * .24, 1.05, .47], [k * .3, 1.07, .45]], .009, 6, BLACK, { sub: 3 }); s.body([[.478, 1.075, .03, .02, .02, 2, k * .335], [.458, 1.078, .062, .03, .028, 2.6, k * .335], [.436, 1.078, .064, .03, .028, 2.6, k * .335]], 2, 12, RED, { capCol: (p, n) => n[2] < 0 ? GLASS : RED }); });
    // the tank, with a black pad down its back for your chest, and the cap
    s.body([[.41, .86, .06, .045, .05], [.32, .9, .145, .085, .09, 2.4], [.16, .915, .17, .098, .13, 2.5], [0, .9, .142, .082, .13, 2.4], [-.13, .855, .1, .052, .1, 2.2], [-.19, .83, .07, .03, .06]], 3, 20, (p, n, i, a) => Math.sin(a) > .8 && p[2] < .05 ? CARBON : RED);
    s.lathe([[0, .04], [.008, .04], null, [.008, .034], [.01, .001]], [0, 1.008, .2], [0, 1, .12], 14, steel);
    // the seat, and the tail behind it with a pad for one more
    d.body([[-.12, .862, .07, .02, .03], [-.23, .848, .118, .026, .05, 2.8], [-.35, .86, .138, .03, .06, 2.8], [-.42, .892, .132, .032, .06, 2.6], [-.455, .905, .105, .022, .05]], 3, 14, LEATHER);
    s.body([[-.17, .795, .08, .03, .05], [-.35, .83, .134, .034, .08, 2.5], [-.45, .86, .13, .045, .084, 2.5], [-.55, .895, .118, .06, .082, 2.4], [-.73, .955, .08, .044, .055], [-.86, .988, .052, .025, .034], [-.888, .992, .047, .021, .03]], 3, 20, (p, n, i, a) => { const h = Math.sin(a); return h < -.7 ? CARBON : h < -.2 ? WHITE : RED; }, { capCol: (p, n) => n[2] < 0 ? STOP : RED });
    d.body([[-.49, .945, .07, .018, .03], [-.57, .964, .092, .022, .03, 2.8], [-.7, .997, .064, .018, .03, 2.6], [-.74, 1.002, .042, .01, .02]], 2, 12, LEATHER);
    d.tube([[0, .92, -.74], [0, .79, -.85], [0, .7, -.905]], .014, 6, BLACK, { flat: [2.2, .7], sub: 3 }); d.box(-.085, .085, .62, .72, -.93, -.92, PLATE); both(k => { d.tube([[0, .785, -.852], [k * .13, .785, -.866]], .008, 5, BLACK); s.body([[-.895, .785, .012, .012, .012, 2, k * .14], [-.87, .785, .022, .016, .016, 2, k * .14], [-.845, .785, .012, .01, .01, 2, k * .14]], 1, 8, AMBER); });
    // what's in behind the fairing: the engine's side, the rails the seat's on, the spring, and the swingarm with its little guard over the tyre
    d.body([[.3, .5, .12, .18, .22, 3], [.05, .48, .16, .2, .24, 3], [-.2, .47, .145, .16, .17, 3], [-.3, .46, .1, .08, .08, 3]], 2, 14, GUN); d.guard(K.rear, .338, .5, 1.95, .098, .03, CARBON, 8);
    both(k => { d.tube([[k * .11, .8, -.05], [k * .11, .6, -.2], [k * .1, .47, -.25]], t => [.018, .034], 7, GUN, { sub: 3 }); d.tube([[k * .1, .6, -.2], [k * .1, .82, -.44]], .012, 6, GUN); s.tube([[k * .1, .42, -.23], [k * .125, .4, -.42], [k * .118, .325, -.7]], t => [.017, .044 - .02 * t], 8, ALLOY, { sub: 3 }); s.lathe([[0, .026], [.014, .022], [.016, .001]], [k * .13, .315, -.7], [k, 0, 0], 8, GUN);
      // pegs, and a plate behind each heel
      d.tube([[k * .13, .41, -.12], [k * .215, .395, -.1]], .013, 7, BLACK); d.panel([k * .147, .54, -.2], [k * .147, .5, -.09], [k * .147, .39, -.11], [k * .147, .4, -.2], k * .004, CARBON, 2); });
    d.tube([[0, .66, -.27], [0, .47, -.33]], .022, 8, INK); for (let i = 0; i < 5; i++) s.lathe([[-.006, .024], [0, .034], [.006, .024]], [0, .63 - i * .03, -.2795 - i * .0095], [0, -1, -.3], 10, RED);
    // the pipe: a short fat can on the right
    s.lathe([[0, .03], [.05, .05], [.09, .058], [.3, .058], null, [.3, .05], [.37, .036], null, [.36, .028], [.3, .02]], [-.165, .36, -.24], [-.12, .42, -.88], 14, p => p[2] < -.5 ? CARBON : steel); d.tube([[-.05, .24, .08], [-.12, .235, -.08], [-.16, .3, -.2], [-.166, .362, -.245]], .024, 8, GUN, { sub: 3 });
    // ---- what steers: the fork, gold down to the axle, two calipers, the little mudguard and the bars
    both(k => { f.tube([[k * .107, .84, .47], [k * .107, .5, .612]], .027, 10, GOLD); f.tube([[k * .107, .52, .604], [k * .107, .3, .7]], .02, 8, steel); f.box(k * .107 - .024, k * .107 + .024, .265, .335, .672, .728, GUN); f.box(k * .074 - .016, k * .074 + .016, .33, .43, .57, .625, BLACK);
      f.tube([[k * .1, .872, .455], [k * .2, .865, .42], [k * .345, .845, .36]], .0125, 8, GUN, { sub: 3 }); f.tube([[k * .235, .86, .407], [k * .345, .845, .36]], .019, 9, RUBBER); f.lathe([[0, .021], [.012, .021], null, [.012, .021], [.0121, .001]], [k * .345, .845, .36], [k * .92, -.12, -.38], 8, ALLOY); f.tube([[k * .2, .868, .435], [k * .22, .868, .485], [k * .33, .85, .45]], .0065, 5, steel, { sub: 3 }); });
    f.box(-.135, .135, .855, .88, .43, .5, GUN); f.box(-.135, .135, .7, .725, .5, .56, GUN); f.box(-.06, .06, .89, .95, .5, .53, INK);
    f.guard(K.front, .318, .72, 2.55, .062, .04, RED, 10); },

  // long and low: a big twin with its pipes down one side, wide bars, and a teardrop tank
  c(d, s, f, K) { const BLUE = lin(K.paint), CREAM = lin("#e8dfc8"), TAN = lin("#6b4026"), SEAM = mix(TAN, BLACK, .4), CASE = lin("#2a2c2f");
    // the tank, blue over cream with a bright strip between
    s.body([[.44, .885, .035, .03, .035], [.385, .888, .1, .066, .065], [.26, .89, .152, .1, .088], [.08, .875, .16, .1, .09], [-.07, .845, .125, .08, .075], [-.19, .81, .062, .045, .045]], 4, 24, (p, n, i, a) => Math.sin(a) < -.1 ? CREAM : BLUE);
    both(k => s.tube([[k * .037, .879, .44], [k * .102, .8775, .385], [k * .153, .876, .26], [k * .161, .861, .08], [k * .126, .833, -.07], [k * .064, .803, -.188]], .0048, 5, chrome, { sub: 4 }));
    // the dash along the top of it, with the dial
    s.body([[.3, .985, .02, .012, .02], [.2, .988, .034, .014, .02], [-.02, .955, .026, .012, .02], [-.15, .875, .014, .01, .02]], 3, 12, chrome); s.lathe([[0, .044], [.02, .044], [.026, .038], null, [.026, .038], [.0265, .001]], [0, .99, .2], [0, 1, -.1], 16, p => Math.hypot(p[0], p[2] - .1975) < .036 ? CREAM : chrome);
    // the saddle, sprung and pleated, and a pad behind it
    d.body([[-.13, .775, .055, .02, .04], [-.23, .745, .115, .025, .05, 2.4], [-.35, .725, .17, .035, .05, 2.5], [-.45, .745, .175, .055, .06, 2.5], [-.51, .785, .15, .05, .06]], 4, 16, (p, n, i, a) => Math.floor(i) % 2 && Math.sin(a) > .3 ? SEAM : TAN);
    d.body([[-.52, .79, .08, .025, .03], [-.6, .81, .115, .03, .04, 2.6], [-.76, .815, .1, .028, .04, 2.4], [-.84, .8, .06, .02, .03]], 4, 14, (p, n, i, a) => Math.floor(i) % 2 && Math.sin(a) > .3 ? SEAM : TAN);
    // the back mudguard over a fat tyre, its rails, light and plate
    s.guard(K.rear, .385, .95, 3.35, .112, .085, BLUE, 16); both(k => s.tube([[k * .118, .55, -.52], [k * .124, .705, -.68], [k * .12, .69, -.92]], .014, 8, chrome, { sub: 4 }));
    s.lathe([[0, .02], [.03, .042], [.05, .044], null, [.05, .04], [.065, .034], [.072, .001]], [0, .62, -1.09], [0, .18, -1], 14, p => p[2] < -1.139 ? STOP : chrome); d.tube([[0, .55, -1.14], [0, .47, -1.17]], .012, 5, BLACK); d.box(-.09, .09, .4, .51, -1.19, -1.18, PLATE); both(k => { s.tube([[0, .56, -1.12], [k * .15, .56, -1.12]], .008, 6, chrome); s.lathe([[-.02, .01], [-.01, .026], [.02, .026], null, [.02, .022], [.028, .001]], [k * .155, .56, -1.12], [0, 0, -1], 10, p => p[2] < -1.139 ? AMBER : chrome); });
    // the frame, and the engine in it: two finned cylinders leaning apart over a round case
    both(k => { d.tube([[k * .03, .86, .43], [k * .1, .58, .38], [k * .125, .29, .3], [k * .13, .235, .1], [k * .13, .235, -.3], [k * .13, .33, -.44], [k * .115, .55, -.42], [k * .05, .66, -.41]], .017, 7, INK, { sub: 4 }); d.tube([[k * .13, .345, -.4], [k * .135, .33, -.79]], [.02, .032], 7, INK);
      // (a spring each side, coil by coil, over its rod)
      s.tube([[k * .16, .64, -.6], [k * .16, .37, -.78]], .012, 7, chrome); for (let i = 0; i < 8; i++) s.lathe([[-.009, .016], [0, .029], [.009, .016]], add([k * .16, .6, -.627], mul([0, -.0265, -.0177], i)), [0, -.27, -.18], 9, chrome); s.lathe([[0, .031], [.075, .031]], [k * .16, .645, -.597], [0, -.27, -.18], 10, BLUE); });
    d.tube([[0, .82, .4], [0, .77, .1], [0, .7, -.3], [0, .62, -.5]], .03, 7, INK, { sub: 3 });
    d.lathe([[-.118, .001], [-.118, .13], [-.095, .155], [.095, .155], [.118, .13], [.118, .001]], [0, .365, .06], X, 20, CASE); d.body([[-.02, .37, .11, .11, .12, 3], [-.22, .37, .115, .1, .115, 3], [-.33, .375, .09, .07, .08, 3]], 2, 14, CASE);
    for (const q of [-1, 1]) { const a = q * .39 + .04, u = [0, Math.cos(a), Math.sin(a)], o = [0, .365, .06], F = [[.13, .066]]; for (let i = 0; i < 7; i++) F.push([.15 + i * .027, .066], [.154 + i * .027, .098], [.162 + i * .027, .098], [.166 + i * .027, .066]);
      d.lathe(F, o, u, 14, p => { const r = sub(p, o); return dot(r, r) - dot(r, u) ** 2 > .0064 ? ALLOY : INK; }); s.lathe([[.335, .084], [.35, .1], [.385, .1], [.405, .08], [.412, .03], [.412, .001]], o, u, 14, chrome); s.tube([add(o, [-.104, .06, q * .035]), add(o, [-.088, .345 * u[1], .35 * u[2]])], .011, 7, chrome); }
    // chrome on both sides of it: the long cover on the left, the cam cover and the round air cleaner on the right
    s.oval(.12, .182, [.06, .365, .118], [-.25, .37, .094], cover(.365, .11), 20); s.oval(-.12, -.158, [.1, .35, .062], [-.03, .39, .07], cover(.37, .08), 16); s.lathe([[0, .1], [.045, .108], [.062, .1], null, [.062, .1], [.072, .05], null, [.072, .05], [.074, .001]], [-.115, .635, .045], [-1, 0, 0], 20, p => p[0] < -.1865 ? BLUE : cover(.635, .1));
    // the pipes: out of the front of one cylinder and the back of the other, and away down the right-hand side to two long cans
    s.tube([[-.055, .7, .25], [-.11, .66, .34], [-.165, .5, .375], [-.19, .34, .3], [-.197, .275, .12], [-.197, .262, -.12]], .0235, 9, chrome, { sub: 5 }); s.tube([[-.07, .69, -.1], [-.15, .67, -.06], [-.196, .56, -.05], [-.2, .42, -.1], [-.2, .372, -.22]], .0235, 9, chrome, { sub: 5 });
    for (const [y, z0, z1] of [[.262, -.12, -.98], [.372, -.22, -1.06]]) s.lathe([[0, .024], [.05, .042], [.12, .047], [z0 - z1 - .06, .047], [z0 - z1, .04], null, [z0 - z1, .034], [z0 - z1 - .1, .03]], [-.2, y, z0], [0, 0, -1], 14, p => Math.hypot(p[0] + .2, p[1] - y) < .0345 && p[2] < z0 - .1 ? INK : chrome);
    // feet forward: a peg and a pedal each side, and the hoop that saves the engine if it goes over
    both(k => { s.tube([[k * .12, .3, .36], [k * .24, .33, .4]], .011, 7, chrome); d.tube([[k * .225, .335, .4], [k * .335, .34, .4]], .019, 8, RUBBER); s.tube([[k * .235, .38, .43], [k * .3, .42, .5]], .009, 6, chrome); s.tube([[k * .09, .62, .4], [k * .24, .62, .42], [k * .335, .52, .425], [k * .33, .37, .42], [k * .2, .255, .38], [k * .11, .25, .34]], .013, 8, chrome, { sub: 5 }); });
    // ---- what steers
    const F = y => .83 - (y - .335) * .627;  // (where along the fork a height is)
    both(k => { f.tube([[k * .112, 1, F(1)], [k * .112, .3, F(.3)]], .022, 9, chrome); f.tube([[k * .112, .66, F(.66)], [k * .112, .3, F(.3)]], .032, 10, chrome); f.lathe([[0, .036], [.17, .036]], [k * .112, .69, F(.69)], [0, .847, -.531], 10, BLUE);
      f.tube([[k * .06, 1.01, .435], [k * .14, 1.075, .4], [k * .27, 1.095, .29], [k * .37, 1.07, .185], [k * .47, 1.035, .07]], .0135, 8, chrome, { sub: 4 }); f.tube([[k * .355, 1.074, .2], [k * .47, 1.035, .07]], .021, 9, RUBBER); f.tube([[k * .33, 1.08, .25], [k * .375, 1.075, .255], [k * .47, 1.045, .14]], .0075, 5, chrome, { sub: 3 });
      f.tube([[k * .3, 1.09, .26], [k * .335, 1.17, .28], [k * .36, 1.225, .27]], .0075, 6, chrome, { sub: 3 }); f.lathe([[-.014, .001], [-.012, .034], [0, .052], [.008, .054], null, [.008, .05], [.0085, .001]], [k * .375, 1.255, .265], [0, .06, -1], 16, p => p[2] < .2575 ? GLASS : chrome);
      f.tube([[k * .1, .8, .56], [k * .19, .81, .575]], .008, 6, chrome); f.lathe([[-.03, .008], [-.015, .026], [.018, .028], null, [.018, .024], [.027, .001]], [k * .2, .81, .58], Z, 10, p => p[2] > .5965 ? AMBER : chrome); });
    f.box(-.15, .15, .985, 1.012, .385, .46, GUN); f.box(-.15, .15, .8, .83, .49, .565, GUN);
    f.lathe([[-.13, .012], [-.115, .06], [-.06, .098], [.02, .108], [.034, .112], null, [.034, .112], [.034, .097], null, [.034, .097], [.044, .07], [.05, .001]], [0, .895, .62], Z, 20, p => p[2] > .6535 && Math.hypot(p[0], p[1] - .895) < .0965 ? LENS : chrome);
    f.guard(K.front, .378, .55, 3.05, .076, .07, BLUE, 14); both(k => f.tube([[k * .08, .56, .905], [k * .1, .345, .84]], .008, 5, chrome)); f.box(.075, .125, .33, .45, .7, .765, GUN); f.box(-.155, .155, .305, .365, .81, .855, GUN); },

  // tall and light, with a beak of a mudguard and tyres for the sand
  t(d, s, f, K) { const YEL = lin(K.paint), NAVY = lin("#17305f"), DARK = lin("#25282c");
    // the tank and its wings, the long flat seat, and the tail
    s.body([[.345, 1, .045, .03, .06], [.27, 1.012, .105, .058, .1, 2.4], [.14, 1, .13, .062, .13, 2.5], [0, .975, .108, .042, .11, 2.4], [-.1, .955, .07, .02, .07]], 3, 18, (p, n, i, a) => Math.sin(a) > .3 ? DARK : YEL); s.lathe([[0, .034], [.018, .034], null, [.018, .034], [.02, .001]], [0, 1.06, .2], [0, 1, .05], 12, BLACK);
    both(k => s.sheet(8, 6, (u, v) => [k * (.12 + .105 * Math.sin((1 - u) * 1.5) * (1 - .25 * v)), .95 - .1 * v * (1 - u) - .27 * v * (.55 + .45 * Math.sin(u * 3)) + .045 * u, .475 - .02 * v - u * (.47 - .14 * v)], (p, n, i, j) => j > 4 || i + j * 1.4 > 10 ? NAVY : j > 3 && i < 5 ? WHITE : YEL));
    d.body([[.06, 1.015, .05, .02, .05], [-.12, .985, .08, .024, .05, 2.8], [-.36, .975, .098, .026, .05, 3], [-.62, 1, .082, .024, .045, 2.8], [-.7, 1.005, .05, .015, .03]], 3, 14, (p, n, i, a) => Math.sin(a) < .1 ? NAVY : BLACK);
    s.sheet(7, 6, (u, v) => { v = v * 2 - 1; return [v * (.105 - .03 * u), .945 + .13 * u + .02 * Math.sin(u * 3) - .05 * v * v, -.42 - .57 * u]; }, YEL); s.panel([.032, 1.055, -.995], [-.032, 1.055, -.995], [-.035, 1.02, -.975], [.035, 1.02, -.975], .006, STOP, 2); d.tube([[0, 1.04, -.93], [0, .92, -1.0]], .012, 5, BLACK, { flat: [2.4, .7] }); d.box(-.075, .075, .84, .94, -1.025, -1.015, PLATE);
    both(k => { s.panel([k * .1, .94, -.22], [k * .125, .915, -.52], [k * .13, .7, -.42], [k * .125, .7, -.22], k * .012, (p, n, i, j) => i > 4 || j > 4 ? NAVY : WHITE, 6); s.tube([[0, 1.0, -.86], [k * .11, .99, -.88]], .007, 5, BLACK); s.body([[-.905, .99, .012, .014, .014, 2, k * .12], [-.88, .99, .026, .017, .017, 2, k * .12], [-.855, .99, .012, .012, .012, 2, k * .12]], 1, 8, AMBER); });
    // the frame, one upright cylinder with its fins, the plate under it, and the spring behind
    both(k => { d.tube([[k * .025, .96, .42], [k * .05, .66, .37], [k * .085, .37, .27], [k * .095, .31, .08], [k * .1, .33, -.14], [k * .1, .47, -.23], [k * .085, .8, -.16], [k * .075, .9, .04], [k * .03, .97, .36]], .0165, 7, INK, { sub: 4 }); d.tube([[k * .08, .86, -.12], [k * .08, .92, -.55]], .011, 6, INK); s.tube([[k * .095, .46, -.22], [k * .1, .44, -.42], [k * .092, .34, -.69]], t => [.015, .036 - .013 * t], 8, ALLOY, { sub: 3 });
      d.tube([[k * .11, .425, -.03], [k * .235, .43, -.015]], .015, 7, GUN); });
    d.lathe([[-.1, .001], [-.1, .1], [-.082, .122], [.082, .122], [.1, .1], [.1, .001]], [0, .43, .07], X, 18, GUN); d.body([[.02, .43, .085, .085, .1, 3], [-.14, .43, .085, .075, .085, 3], [-.2, .43, .06, .05, .06, 3]], 2, 12, GUN); s.oval(.09, .135, [.07, .43, .086], [-.06, .425, .06], ALLOY, 14); s.oval(-.09, -.132, [.06, .42, .088], [-.05, .45, .05], ALLOY, 14);
    { const u = nz([0, .985, .17]), o = [0, .43, .07], F = [[.1, .058]]; for (let i = 0; i < 6; i++) F.push([.13 + i * .025, .058], [.134 + i * .025, .084], [.141 + i * .025, .084], [.145 + i * .025, .058]); d.lathe(F, o, u, 12, p => { const r = sub(p, o); return dot(r, r) - dot(r, u) ** 2 > .0046 ? ALLOY : INK; }); d.lathe([[.27, .072], [.285, .086], [.33, .08], [.35, .05], [.352, .001]], o, u, 12, GUN); }
    d.sheet(3, 4, (u, v) => [(v - .5) * (.19 + .02 * u), .33 - .055 * Math.sin(u * 1.6) + .16 * (v - .5) ** 2, .29 - .34 * u], ALLOY); d.tube([[0, .69, .07], [0, .68, -.04], [0, .7, -.11]], .026, 9, INK, { sub: 2 }); d.body([[-.02, .655, .03, .05, .04, 3], [-.07, .655, .03, .05, .04, 3]], 1, 10, GUN); d.body([[-.1, .78, .06, .07, .11, 3], [-.24, .8, .085, .07, .12, 3], [-.36, .84, .07, .05, .09, 3]], 1, 12, INK);
    s.tube([[0, .7, -.21], [0, .5, -.26]], .014, 7, steel); for (let i = 0; i < 7; i++) s.lathe([[-.008, .022], [0, .038], [.008, .022]], [0, .69 - i * .026, -.2125 - i * .0065], [0, -1, -.25], 9, YEL);
    // the pipe, out the front, back past the right knee, and up to a can beside the seat
    s.tube([[-.02, .7, .19], [-.05, .69, .28], [-.11, .6, .3], [-.13, .53, .2], [-.128, .56, .02], [-.135, .66, -.16], [-.142, .73, -.28]], .02, 9, steel, { sub: 5 }); s.lathe([[0, .022], [.05, .046], [.08, .05], [.36, .05], null, [.36, .042], [.39, .03], null, [.385, .022], [.33, .016]], [-.143, .735, -.29], [-.05, .27, -.96], 14, p => p[2] < -.62 ? DARK : steel);
    // the chain, on the left
    for (const [a, b] of [[[.06, .468, -.12], [.06, .4, -.69]], [[.06, .392, -.12], [.06, .272, -.69]]]) d.tube([a, b], .008, 4, INK, { flat: [.8, 1.3] });
    // ---- what steers: long legs, their guards, the mudguard high under the lamp, wide bars with shields for your hands
    const F = y => .76 - (y - .35) * .521;
    both(k => { f.tube([[k * .112, 1.06, F(1.06)], [k * .112, .62, F(.62)]], .026, 9, steel); f.tube([[k * .112, .68, F(.68)], [k * .112, .31, F(.31)]], .021, 8, chrome); f.panel([k * .125, .7, F(.7) + .035], [k * .15, .7, F(.7) - .03], [k * .145, .33, F(.33) - .03], [k * .125, .31, F(.31) + .035], k * .014, YEL, 3); f.box(k * .112 - .02, k * .112 + .02, .32, .385, .735, .79, GUN);
      f.tube([[k * .045, 1.085, .41], [k * .1, 1.14, .395], [k * .24, 1.2, .315], [k * .43, 1.21, .215]], .0125, 8, DARK, { sub: 4 }); f.tube([[k * .315, 1.205, .277], [k * .43, 1.21, .215]], .0195, 9, RUBBER); f.tube([[k * .27, 1.2, .33], [k * .31, 1.2, .355], [k * .42, 1.2, .295]], .0065, 5, steel, { sub: 3 });
      f.sheet(6, 3, (u, v) => { v -= .5; return [k * (.27 + .19 * u), 1.205 + v * (.1 - .03 * Math.abs(u - .5)), .39 - .1 * u * u + .02 * Math.cos(v * 3)]; }, (p, n, i) => i > 4 ? NAVY : YEL); });
    f.tube([[-.11, 1.165, .392], [.11, 1.165, .392]], .008, 6, DARK); f.box(-.06, .06, 1.145, 1.185, .375, .412, YEL); f.box(-.15, .15, 1.035, 1.06, .355, .43, GUN); f.box(-.15, .15, .87, .9, .44, .515, GUN);
    f.sheet(9, 8, (u, v) => { v = v * 2 - 1; return [v * (.062 + .05 * Math.sin(u * 2.6)), .835 + .085 * Math.sin(u * 2.3) - .035 * v * v - .02 * u, .33 + .78 * u - .04 * v * v * u]; }, YEL);
    f.sheet(6, 6, (u, v) => { v = v * 2 - 1; return [v * (.085 + .045 * Math.sin(u * 2.8)), .905 + .27 * u, .615 - .1 * u - .055 * v * v]; }, (p, n, i) => i > 5 ? NAVY : WHITE); f.body([[.595, .972, .064, .042, .042, 3], [.63, .97, .062, .04, .04, 3], [.632, .97, .056, .034, .034, 3]], 1, 14, DARK, { capCol: LENS }); } };

// where a rider's shoulder (the left one) and hips are on a bike
const joints = K => { const [, hy, hz] = K.hip, S = K.neck, up = nz(sub(S, [0, hy, hz])); return { up, hip: [0, hy - .01, hz], sh: [.182, S[1] - .055 * up[1] - .01, S[2] - .055 * up[2]] }; };

// ---- the rider: a leather jacket, jeans, boots, gloves and a helmet. `legs` stay with the bike; `top` is from the hips up, with the head; and an arm each
function rider(K, jacket) { const COAT = lin(jacket || K.jacket), TRIM = lin(K.trim), JEAN = lin(K.id === "c" ? "#2f3f5a" : K.id === "t" ? "#e8e6df" : "#1d1f24"), BOOT = lin(K.id === "c" ? "#3a2616" : "#1a1a1c"), GLOVE = lin(K.id === "c" ? "#2a1c12" : "#17181b"), HAT = lin(K.helmet), VISOR = lin("#10161d"), PEAK = lin("#1f3f8f"), t = K.id === "t", c = K.id === "c", sp = K.id === "s";
  const legs = geo(), top = geo(), arm = [geo(), geo()], [hx, hy, hz] = K.hip, S = K.neck, { up, hip: H, sh } = joints(K), fwd = nz(cross(X, up));
  both(k => { const h = [k * hx, hy, hz], n = [k * K.knee[0], K.knee[1], K.knee[2]], a = [k * K.foot[0], K.foot[1] + .07, K.foot[2] - .03];
    legs.tube([h, add(mix(h, n, .5), [0, .012, 0]), n, add(mix(n, a, .45), [0, 0, -.018]), a], u => u < .5 ? .092 - .054 * u : .065 - .036 * (u - .5) + .012 * Math.sin((u - .5) * 6.3), 10, (p, N) => t && len(sub(p, n)) < .1 && N[2] > .1 ? PEAK : sp && len(sub(p, n)) < .1 && Math.abs(N[0]) > .4 ? TRIM : JEAN, { sub: 4 });
    // the boot: up to the shin, and a foot on its peg
    const m = mix(n, a, .52); legs.tube([m, mix(m, a, .6), add(a, [0, -.012, .004])], u => .058 - .008 * u, 9, BOOT, { sub: 3 });
    legs.take(geo().body([[-.085, .004, .034, .045, .03, 2.6], [-.05, .01, .042, .06, .036, 2.8], [.03, .004, .044, .055, .03, 2.8], [.11, -.006, .044, .034, .02, 2.8], [.165, -.012, .03, .018, .012, 2.4]], 2, 12, (p, N, i, q) => Math.sin(q) < -.6 ? INK : BOOT), chain(move(add(a, [0, -.045, 0])), turn(X, c ? -.32 : sp ? .35 : .05), turn(Y, k * .09))); });
  // hips, waist, chest and shoulders, round a back that bends as much as the bars ask
  const bend = sp ? .05 : c ? .02 : .015, W = [[.158, .118], [.15, .112], [.172, .122], [.196, .118], [.17, .092], [.06, .058]];
  top.tube([add(H, mul(up, -.035)), H, add(mix(H, S, .5), mul(fwd, -bend)), add(mix(H, S, .8), mul(fwd, -bend * .7)), add(S, mul(up, -.035)), add(S, mul(up, .035))], u => { const q = u * (W.length - 1), i = Math.min(W.length - 2, Math.floor(q)), k = q - i, e = k * k * (3 - 2 * k); return [W[i][0] + (W[i + 1][0] - W[i][0]) * e, W[i][1] + (W[i + 1][1] - W[i][1]) * e]; }, 16, p => { const h = dot(sub(p, H), up) / len(sub(S, H)); return h < .07 ? (c ? BOOT : JEAN) : !c && h > .55 && h < .67 ? (t ? WHITE : TRIM) : t && h > .67 ? TRIM : COAT; }, { sub: 4 });
  // the head, looking up the road whatever the back's doing
  const C = add(S, [0, .118, sp ? .085 : t ? .035 : .02]), hat = geo();
  hat.body([[-.15, .012, .03, .05, .05, 2], [-.125, .012, .085, .092, .09, 2.1], [-.05, .008, .122, .132, .125, 2.2], [.04, 0, .124, .134, .14, 2.3], [.105, -.008, .1, .108, .135, 2.3], [.14, -.03, .062, .07, .092, 2.3], [.158, -.055, .025, .03, .045, 2]], 3, 18, (p, N, i, a) => { const b = Math.abs(a - TAU / 4); return p[2] < .1 && (sp ? b < .2 : t && b > .3 && b < .75) ? (sp ? WHITE : TRIM) : HAT; });
  const face = (l, h, wide, r, col) => hat.sheet(3, 10, (u, v) => { const e = l + (h - l) * u, z = wide * (v * 2 - 1); return [Math.sin(z) * Math.cos(e) * .128 * r, Math.sin(e) * .14 * r + .004, Math.cos(z) * Math.cos(e) * .152 * r]; }, col);
  face(-.1, .52, 1.12, 1.045, soft(p => mix(VISOR, lin("#5b7183"), clamp((p[1] - .02) / .09, 0, .55))));
  if (t) { face(-.14, -.06, .95, 1.09, lin("#d9d9d4")); hat.sheet(4, 6, (u, v) => { v = v * 2 - 1; return [v * (.1 - .02 * u), .105 + .035 * u - .02 * v * v, .075 + .15 * u - .02 * v * v]; }, PEAK); hat.body([[.12, -.075, .055, .03, .035, 2.6], [.185, -.075, .035, .022, .028, 2.4]], 2, 10, HAT); }
  top.take(hat, chain(move(C), turn(X, sp ? .1 : 0))); top.tube([add(S, mul(up, -.02)), add(S, [0, .06, C[2] - S[2]])], .058, 10, t ? COAT : BLACK);
  // an arm: shoulder, elbow out to the side, wrist, and a hand shut round the grip
  const g = K.grip, el = add(mix(sh, g, .5), mul(nz(t ? [.8, .5, -.35] : c ? [.6, -.75, -.3] : [.75, -.5, -.45]), t ? .15 : c ? .12 : .13)), wr = add(g, mul(nz(sub(el, g)), .055));
  arm.forEach((q, i) => { const m = p => [i ? -p[0] : p[0], p[1], p[2]], e = m(el); q.tube([m(add(sh, [-.045, .012, 0])), m(sh), e, m(wr)], u => .06 - .008 * u + .012 * Math.sin(Math.min(1, u * 2.4) * 3.1) - .014 * Math.max(0, u - .55), 10, p => !c && len(sub(p, e)) < .062 ? TRIM : COAT, { sub: 4 });
    q.tube([m(add(wr, mul(nz(sub(el, g)), .045))), m(wr)], .049, 10, GLOVE); const d = nz(sub(m(g), m(wr))); q.take(geo().body([[-.05, 0, .03, .034, .034, 2.6], [-.02, .004, .043, .043, .04, 2.6], [.022, 0, .042, .04, .038, 2.6], [.046, -.004, .028, .028, .028, 2.4]], 2, 10, GLOVE), chain(move(m(g)), turn(nz(cross(Z, d)), Math.acos(clamp(d[2], -1, 1))))); });
  return { legs, top, arm }; }

// ---- put together
const spec = K => ({ s: [{ R: .3, W: .12, rim: .218, metal: lin("#26292d"), tape: lin(K.paint), disc: .15, spokes: 5 }, { R: .315, W: .185, rim: .22, metal: lin("#26292d"), tape: lin(K.paint), disc: .105, discs: [-1], cog: .095, spokes: 5 }],
  c: [{ R: .335, W: .115, rim: .255, metal: chrome, wire: 28, disc: .145, discs: [1] }, { R: .33, W: .175, rim: .215, metal: chrome, wire: 28, disc: .14, discs: [-1] }],
  t: [{ R: .35, W: .09, rim: .278, metal: lin("#2b2e33"), wire: 24, knobs: true, disc: .12, discs: [1] }, { R: .335, W: .125, rim: .238, metal: lin("#2b2e33"), wire: 24, knobs: true, disc: .105, discs: [-1], cog: .1 }] }[K.id]);
const axle = w => [0, w[1], w[0]], line = K => [0, Math.cos(K.rake), -Math.sin(K.rake)], steered = (K, a) => about(K.head, line(K), -a);
// (made afresh each time and not kept: a phone has little enough memory, and one's only made when a bike's first stood in town, got on, or got on by somebody else)
const pieces = k => { const K = KINDS[k], d = geo(), s = geo(), f = geo(); DRAW[k](d, s, f, K); return { d, s, f, w: spec(K).map(wheel) }; };
// its stand: folded up under it, or down
const STAND = { s: [.13, .3, -.05], c: [.14, .25, .02], t: [.11, .33, -.06] };
export const LEAN = .19;  // (how far it leans on its stand, in radians: to its left)

export const parked = k => { const K = KINDS[k], b = pieces(k), d = geo(), s = geo(), p = STAND[k], T = steered(K, -.42), front = geo().take(b.w[0], times(T, move(axle(K.front)))), rear = geo().take(b.w[1], move(axle(K.rear)));
  // leaning over lifts a round tyre off the ground a little, and turning the bars does the front one's: so tip it and set it down until both are on the ground
  const low = (g, m) => { let y = 9; for (let i = 0; i < g.P.length; i += 3) y = Math.min(y, at(m, [g.P[i], g.P[i + 1], g.P[i + 2]])[1]); return y; }; let L = turn(Z, -LEAN);
  for (let i = 0; i < 3; i++) { const f = low(front, L), r = low(rear, L), t = (f - r) / (K.front[0] - K.rear[0]); L = times(chain(turn(X, t), move([0, -(f + r) / 2, 0])), L); }
  d.take(b.d).take(rear).take(front); s.take(b.s).take(b.f, T);
  const ex = p[0] + (p[1] * .55 + .12) * .62, ez = p[2] + .07, e = [ex, -(L[1] * ex + L[9] * ez + L[13]) / L[5] + .006, ez]; d.tube([p, e], .012, 7, GUN); d.box(ex - .025, ex + .035, e[1] - .002, e[1] + .012, ez - .025, ez + .035, GUN);
  return [geo().take(d, L).part(DULL), geo().take(s, L).part(GLOSS)]; };

// the pieces of one being ridden, in this order. The last is its brake light, for when you brake
export const RIDE = ["dull", "shiny", "bars", "front", "rear", "body", "left", "right", "brake"];
const glow = K => { const g = geo(), [w, y, z] = { s: [.034, .99, -.89], c: [.036, .632, -1.168], t: [.036, 1.038, -1.0] }[K.id]; g.box(-w, w, y - .02, y + .02, z - .006, z, lin("#ff2a22")); return g.part({ roughness: .5, emissive: [1, .05, .03] }); };
export const riding = (k, jacket) => { const K = KINDS[k], b = pieces(k), r = rider(K, jacket), d = geo().take(b.d).take(r.legs), p = STAND[k]; d.tube([p, add(p, [.03, -.03, -.26])], .012, 6, GUN);
  return [d.part(DULL), b.s.part(GLOSS), b.f.part(GLOSS), b.w[0].part(WHEEL), b.w[1].part(WHEEL), r.top.part(DULL), r.arm[0].part(DULL), r.arm[1].part(DULL), glow(K)]; };

// where each piece goes, for a bike standing at M. s: { steer (radians, right is more), front, rear (how far each wheel has turned), up (the front wheel off the road, radians),
// lean (how far over it is already, in M: the rider goes a bit further), brake, wet (it's a jet ski: only the rider and nothing of the bike) }
const GONE = new Array(16).fill(0); GONE[15] = 1;
export function pose(k, M, s = {}) { const K = KINDS[k], r = joints(K), up = s.up || 0, B = up ? times(M, about(axle(K.rear), X, -up)) : M;
  const T = steered(K, clamp(s.steer || 0, -.5, .5)), body = chain(about(r.hip, Z, clamp((s.lean || 0) * .22, -.2, .2)), about(r.hip, X, (s.tuck || 0) * K.tuck + up * .45));
  const reach = i => { const f = i ? -1 : 1, a = [r.sh[0] * f, r.sh[1], r.sh[2]], g = [K.grip[0] * f, K.grip[1], K.grip[2]], S = at(body, a), G = at(T, g), u = sub(g, a), v = sub(G, S), w = cross(u, v), l = len(w), R = l > 1e-7 ? turn(mul(w, 1 / l), Math.atan2(l, dot(u, v))) : ID; return times(B, chain(move(S), R, size(len(v) / len(u)), move(mul(a, -1)))); };
  const dry = !s.wet, bars = times(B, T); return [dry ? B : GONE, dry ? B : GONE, dry ? bars : GONE, dry ? chain(bars, move(axle(K.front)), turn(X, s.front || 0)) : GONE, dry ? chain(B, move(axle(K.rear)), turn(X, s.rear || 0)) : GONE, times(B, body), reach(0), reach(1), dry && s.brake ? B : GONE]; }

// where the bike is while its front wheel's `up` radians off the road, for anyone told only where it is and how it's tipped: how far up and how far along its middle goes
export const tip = (k, up) => { const [z, R] = KINDS[k].rear, b = -z, c = Math.cos(up), s = Math.sin(up); return [R - R * c + b * s, R * s + b * c - b]; };
// both wheels turned by d metres. No further in one go than half way to the next spoke, or at speed they'd look to be going backwards
export const roll = (k, W, d) => { const K = KINDS[k]; W.front = ((W.front || 0) + clamp(d / K.front[1], -K.spin, K.spin)) % TAU; W.rear = ((W.rear || 0) + clamp(d / K.rear[1], -K.spin, K.spin)) % TAU; return W; };
// how far over it is, how far its front wheel's up and how tucked in its rider is (W: { lean, up, tuck }), eased on by dt seconds. It leans into a bend by how hard the bend pushes, less at a
// walk, and round with the back wheel when that's sliding; the front wheel's up for as long as Boost's held, a bit lower flat out or steering hard (Ash, 28 December 2026: "If I hold boost on a motorbike it should typically do a wheelie with its front tire up". It was only from slow); and its rider tucks in when it's quick.
// D: { v (metres a second), steer (radians, right is more), str (the stick, -1 to 1), turn (how sharply everything's set to turn: 1 is as it would), slide, boost, top (flat out without Boost), dt }
export const balance = (k, W, D) => { const K = KINDS[k], sp = Math.abs(D.v), push = D.v * D.v / 2.6 * Math.tan(D.steer) * D.turn * K.turn / 9.8, to = (a, b, r) => (a || 0) + (b - (a || 0)) * Math.min(1, D.dt * r);
  const over = D.slide ? D.str * .5 : K.lean * Math.tanh(push / 1.2) * Math.min(1, sp / 9), lift = D.boost && D.v > .5 ? K.wheelie * (1 - .3 * clamp(1.6 * D.v / D.top - .8, 0, 1)) * (1 - .5 * Math.abs(D.str)) : 0;
  W.lean = to(W.lean, over, 6); W.up = to(W.up, lift, lift > (W.up || 0) ? 5 : 3.5); W.tuck = to(W.tuck, D.boost || sp > 24 ? 1 : 0, 3); return W; };
// a bike somebody else is on, from nothing but where it is each time: its wheels turn by how far it's gone, its bars by how it's swinging round, and its rider tucks in when it's quick
export const follow = (k, W, x, z, h, dt) => { if (W.x != null && dt > 0) { const go = (x - W.x) * Math.sin(h) + (z - W.z) * Math.cos(h), round = Math.atan2(Math.sin(h - W.h), Math.cos(h - W.h)), e = Math.min(1, dt * 6);
    if (Math.abs(go) < 8) { roll(k, W, go); const v = go / dt; W.steer += ((Math.abs(v) > .4 ? clamp(-Math.atan(round / go * 1.45), -.5, .5) : 0) - W.steer) * e; W.tuck += ((v > 24 ? 1 : 0) - W.tuck) * e / 2; } }
  W.steer ||= 0; W.tuck ||= 0; W.x = x; W.z = z; W.h = h; return W; };

// ---- on water: a jet ski, drawn round where that bike's rider sits, so whoever's on it stays as they are. Its third piece is their legs, for when there's someone on it. `sinks`: how
// far its waterline is up it
export const ski = k => { const K = KINDS[k], s = geo(), d = geo(), C = lin(K.paint), seat = K.hip[1] - .1, y = Math.min(.5, K.foot[1] - .06), g = K.grip;
  s.body([[1.5, y + .12, .03, .03, .06], [1.28, y + .05, .25, .1, .2, 2.4], [.85, y - .02, .47, .11, .27, 2.6], [.2, y - .05, .56, .09, .29, 3], [-.7, y - .05, .55, .08, .28, 3.4], [-1.25, y - .04, .5, .07, .22, 3.6]], 4, 26, (p, n, i, a) => { const h = Math.sin(a); return h < -.3 ? WHITE : h < 0 ? BLACK : C; });
  s.body([[1.16, y + .1, .06, .07, .1], [.9, y + .2, .2, .16, .2, 2.5], [.55, (y + g[1]) / 2 + .02, .21, (g[1] - y) / 2 - .02, .3, 2.5], [.3, (y + g[1]) / 2 - .03, .16, (g[1] - y) / 2 - .06, .3, 2.5], [.1, y + .2, .11, Math.max(.05, seat - y - .22), .22, 2.6]], 4, 20, (p, n, i, a) => { const h = Math.sin(a); return i > 5 && i < 13 && h > .85 ? BLACK : i > 3 && h > .1 && h < .4 ? WHITE : C; });
  const D = seat - y - .02; s.body([[.16, seat - .1, .1, .03, D - .08, 2.6], [-.1, seat - .07, .135, .03, D - .05, 2.6], [-.5, seat - .06, .15, .03, D - .04, 2.6], [-.9, seat - .03, .13, .03, D - .01, 2.6], [-1.08, seat - .1, .08, .03, D - .09, 2.4]], 3, 16, C); d.body([[.18, seat - .07, .09, .03, .06, 2.4], [-.05, seat - .035, .14, .035, .07, 2.6], [-.42, seat - .02, .165, .035, .08, 2.8], [-.55, seat + .015, .16, .04, .1, 2.8], [-.92, seat + .04, .135, .035, .1, 2.6], [-1.03, seat + .01, .09, .025, .07, 2.4]], 3, 14, LEATHER);
  both(f => d.tube([[f * .03, g[1] + .01, g[2] + .1], [f * g[0] * .55, g[1] + .02, g[2] + .07], [f * (g[0] + .06), g[1], g[2]]], .017, 8, RUBBER, { sub: 3 })); d.box(-.2, .2, y - .28, y - .12, -1.34, -1.24, BLACK);
  return Object.assign([d.part(DULL), s.part(GLOSS), rider(K).legs.part(DULL)], { sinks: y - .12 }); };
export const tris = L => L.reduce((n, p) => n + p.indices.length / 3, 0);
