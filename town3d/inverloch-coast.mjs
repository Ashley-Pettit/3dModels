// The Bunurong coast past the RACV resort: Eagles Nest, The Caves and Shack Bay (Ash, 23 December 2026: "make the inverloch model slight bigger ... it should
// cover a bit past eagles nest, rscv, and the caves and a little bit past it"). The ground, the cliffs, the road, the farms and the scrub are the model's
// (town3d/wider/, tools/inverloch/wider/build.py); this is what stands on them.
//
// Eagles Nest is a sandstone stack on a rock platform off the headland. Where it is, how long, how wide and how high are from Geoscience Australia's LiDAR
// (5 m, CC BY 4.0): about 46 m long and 15 m wide at the foot, with two spires, 1.4 m above the sea at its base. How it's worn (a pale blocky foot, thin pitted
// spires) was looked at in photos and drawn by hand; no picture of anyone's is in here. The stairs, the shelter, the lookout and the cave are where
// OpenStreetMap has them (ODbL); the other hollows are placed along the same cliffs by eye. Heights are drawn 1.5 times, as the ground's are.
const VEX = 1.5;
export const NEST = { x: -5107, z: 3795, dir: [.263, .965], base: 1.4 };
const nest = (p, q) => [NEST.x + NEST.dir[0] * p - NEST.dir[1] * q, NEST.z + NEST.dir[1] * p + NEST.dir[0] * q];
// each ring: how high (metres over the platform), where its middle is and how far it reaches, along the stack and across it
export const BODY = [[-2, 0, 0, 25, 9.8], [.4, 0, 0, 23.6, 8.8], [1.5, 0, 0, 22.4, 7.7], [2.8, .4, 0, 20.8, 6.9], [4, .6, .2, 18.6, 6], [5.2, .6, .3, 16, 5], [6.3, .4, .2, 13.2, 3.9], [7.2, 0, .1, 10.6, 2.7], [7.9, -.4, 0, 6, 1.3]];
export const SPIRES = [
  [[4.6, 8.4, 0, 5, 3.3], [6.4, 8.6, 0, 3.7, 2.6], [8, 8.8, .1, 2.8, 2.1], [9.4, 8.6, .2, 2.4, 1.8], [10.8, 8.9, .2, 2.2, 1.6], [12.2, 9.1, .1, 1.9, 1.35], [13.4, 9.3, .1, 1.35, 1.05], [14.2, 9.2, .1, .7, .6], [14.5, 9.2, .1, .15, .15]],
  [[4.6, -8.6, .2, 5.8, 3.6], [6.4, -8.6, .3, 4.5, 2.8], [7.8, -8.4, .4, 3.3, 2.1], [9, -8.5, .4, 2.4, 1.6], [10, -8.8, .3, 1.7, 1.3], [10.8, -8.7, .3, .9, .7], [11.1, -8.7, .3, .2, .2]]];
// the ways down the cliffs: Eagles Nest's (path 32) and Shack Bay's (31), each a line of [x, z]
export const STAIRS = [[[-5246.3, 3583], [-5243.3, 3575], [-5243.9, 3567.6], [-5242.6, 3558.3], [-5240.3, 3550.2], [-5240.1, 3538.7], [-5236.8, 3516.1], [-5231.8, 3506.3], [-5224.5, 3500.8], [-5213, 3498.6], [-5202, 3499.4]],
  [[-6333.6, 3921.3], [-6309.8, 3921.8], [-6292.7, 3933.1], [-6276, 3924.5], [-6262, 3916.8]]];
// the foot of the cliffs round The Caves, west to east then north (the sea on the right), and the caves in them: near [x, z], how wide and high (metres)
export const FOOT = [[-4396, 2866.5], [-4384, 2867.5], [-4370, 2868], [-4356, 2867.5], [-4343, 2867], [-4334, 2862], [-4328.5, 2852], [-4325, 2841], [-4324, 2829], [-4324.5, 2817], [-4322.5, 2805], [-4321, 2791], [-4321, 2778], [-4323, 2766]];
export const CAVES = [{ at: [-4379, 2868], w: 6.4, h: 3.5 }, { at: [-4354, 2867], w: 9, h: 4.6 }, { at: [-4324, 2828], w: 7.6, h: 4.1 }, { at: [-4321, 2793], w: 5.6, h: 3.1 }];
export const LOOKOUT = { x: -5169, z: 3703.4, to: [NEST.x, NEST.z] };
export const SHELTER = [[-5269.6, 3587.4], [-5265.9, 3584.9], [-5263.2, 3588.8], [-5266.9, 3591.4]];
export const SIGNS = [{ at: [-5283, 3517.5], from: [-5320, 3480], text: ["EAGLES NEST"] }, { at: [-4322, 2650], from: [-4300, 2615], text: ["THE CAVES"] }, { at: [-6352, 3930], from: [-6385, 3950], text: ["SHACK BAY"] }];

export function installCoast(THREE, m, { grid } = {}) {
  let seed = 1903; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = v => Math.max(0, Math.min(1, v));
  const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), l = (a, b, t) => a + (b - a) * t;
    return l(l(l(hash(X, Y, Z), hash(X + 1, Y, Z), u), l(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), l(l(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), l(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w); };
  const ground = (x, z) => m.groundAt(x, z), sheet = () => ({ P: [], C: [], U: [] });
  const tri = (S, a, b, c, t, t2 = t, t3 = t) => { S.P.push(...a, ...b, ...c); S.C.push(...t, ...t2, ...t3); }, quad = (S, a, b, c, d, t) => { tri(S, a, b, c, t); tri(S, a, c, d, t); };
  const WET = rgb(0x55463a), CREAM = rgb(0xdcc592), GOLD = rgb(0xc79a56), RUST = rgb(0xa9713c), PITTED = rgb(0x937754), DARK = rgb(0x6f5a42);
  // the rock's colour at a height over the platform: dark and wet at the foot, pale and gold in blocks, brown and pitted where the wind has it
  const rock = (x, h, z, top) => { const a = noise(x * .35, h * .8, z * .35), b = noise(x * 1.3 + 9, h * 2.1, z * 1.3), up = clamp((h - top) / 2.6);
    let c = mix(mix(GOLD, CREAM, clamp(a * 1.9 - .45)), RUST, clamp(b * 2.6 - 1.75)); c = mix(c, mix(PITTED, DARK, clamp(b * 2 - .5)), up); c = mix(c, WET, clamp(1 - (h - .15) / .75)); const k = .84 + .3 * noise(x * 2.3, h * 3.4 + 50, z * 2.3); return c.map(v => v * k); };
  // a lump of rock from rings: out(p, q) puts a ring's own metres on the map
  const loft = (S, rings, out, base, segs, top, rough, step = .42) => { const fine = []; for (let i = 0; i + 1 < rings.length; i++) { const a = rings[i], b = rings[i + 1], n = Math.max(1, Math.round((b[0] - a[0]) / step)); for (let k = 0; k < n; k++) fine.push(a.map((v, j) => v + (b[j] - v) * k / n)); } fine.push(rings[rings.length - 1]);
    const V = fine.map(([h, p0, q0, rp, rq], i) => Array.from({ length: segs }, (_, k) => { const a = k / segs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7, 1 / 2.7), X0 = c * rp, Z0 = s * rq;
      const big = noise(X0 * .24 + 40, h * .4, Z0 * .24 + 7) - .5, mid = noise(X0 * .62, h * .9 + 30, Z0 * .62) - .5, pit = noise(X0 * 1.9 + 3, h * 2.6, Z0 * 1.9) - .5, ledge = noise(3 + X0 * .05, h * 1.5, 11) - .5, far = rough * Math.min(rp, rq) * (big * .62 + mid * .5 + ledge * .42 + pit * (h > top ? .5 : .16));
      const [x, z] = out(p0 + X0 * sq + c * far, q0 + Z0 * sq + s * far); return [x, base + (h + (i && i < fine.length - 1 ? (rnd() - .5) * .22 : 0)) * VEX, z]; }));
    for (let i = 0; i + 1 < V.length; i++) for (let k = 0; k < segs; k++) { const j = (k + 1) % segs, a = V[i][k], b = V[i][j], c = V[i + 1][j], d = V[i + 1][k], t = q => rock(q[0], (q[1] - base) / VEX, q[2], top); if ((i + k) % 2) { tri(S, a, c, b, t(a), t(c), t(b)); tri(S, a, d, c, t(a), t(d), t(c)); } else { tri(S, a, d, b, t(a), t(d), t(b)); tri(S, b, d, c, t(b), t(d), t(c)); } }
    const e = V[V.length - 1], mid = [0, 1, 2].map(i => e.reduce((s, q) => s + q[i], 0) / segs); for (let k = 0; k < segs; k++) tri(S, e[k], mid, e[(k + 1) % segs], rock(mid[0], (mid[1] - base) / VEX, mid[2], top)); return V; };
  const box = (S, c, ax, w, h, d, y0, hex, k = 1) => { const [ux, uz] = ax, P = (a, b, y) => [c[0] + ux * a - uz * b, y, c[1] + uz * a + ux * b], lo = [P(-w / 2, -d / 2, y0), P(w / 2, -d / 2, y0), P(w / 2, d / 2, y0), P(-w / 2, d / 2, y0)], hi = lo.map(p => [p[0], y0 + h, p[2]]);
    quad(S, hi[3], hi[2], hi[1], hi[0], rgb(hex, k)); quad(S, lo[0], lo[1], lo[2], lo[3], rgb(hex, k * .6)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(S, lo[j], lo[i], hi[i], hi[j], rgb(hex, k * (i % 2 ? .82 : .94))); } };
  const beam = (S, a, b, t, hex, k = 1) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * t, nz = dx / l * t, R = p => [[p[0] - nx, p[1] - t, p[2] - nz], [p[0] + nx, p[1] - t, p[2] + nz], [p[0] + nx, p[1] + t, p[2] + nz], [p[0] - nx, p[1] + t, p[2] - nz]], A = R(a), B = R(b); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(S, A[i], A[j], B[j], B[i], rgb(hex, k * [.6, .85, 1, .85][i])); } };
  const WOOD = 0x9a8264, POST = 0x84705a, GREENS = [0x5d7040, 0x6b7d49, 0x51633a, 0x7a8a55];
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  const lump = (S, x, y, z, rx, ry, rz, t) => { const key = new Map(), a = rnd() * 6.28, o = i => { const k = [0, 1, 2].map(j => ico[i + j].toFixed(2)).join(); let w = key.get(k); if (w === undefined) key.set(k, w = .72 + rnd() * .5); const X = ico[i] * rx * w, Z = ico[i + 2] * rz * w; return [x + X * Math.cos(a) + Z * Math.sin(a), y + ico[i + 1] * ry * w, z - X * Math.sin(a) + Z * Math.cos(a)]; }; for (let i = 0; i < ico.length; i += 9) { const k = .82 + rnd() * .3; tri(S, o(i), o(i + 3), o(i + 6), t.map(v => v * k)); } };
  const parts = [], id = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], made = (S, more) => { if (S.P.length) parts.push({ positions: new Float32Array(S.P), colors: new Float32Array(S.C), ...(S.U.length ? { uvs: new Float32Array(S.U) } : {}), roughness: .92, doubleSide: true, matrix: id, ...more }); };

  // ---- Eagles Nest, and the rocks that have come off it
  { const S = sheet(), base = NEST.base * VEX; const V = loft(S, BODY, nest, base, 84, 6.4, .95); loft(S, SPIRES[0], nest, base, 26, 6.2, .8); loft(S, SPIRES[1], nest, base, 26, 6, .8);
    for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, far = 1.12 + rnd() * .7, [x, z] = nest(Math.cos(a) * 24 * far, Math.sin(a) * 9.5 * far), r = .35 + rnd() * rnd() * 1.7; lump(S, x, ground(x, z) + r * .25, z, r * 1.2, r * .85, r, mix(WET, RUST, rnd() * .55)); }
    // (salt bush and tussock hanging on where there's a ledge)
    for (let i = 0; i < 13; i++) { const row = V.filter(v => v[0][1] > base + 4.6 * VEX && v[0][1] < base + 7.1 * VEX), v = row[Math.floor(rnd() * row.length)], q = v[Math.floor(rnd() * v.length)], r = .5 + rnd() * .55; lump(S, q[0], q[1] + r * .2, q[2], r * 1.15, r * .7, r, rgb(GREENS[Math.floor(rnd() * 4)], .95)); }
    made(S); const ring = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = 1 / Math.pow(Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7, 1 / 2.7); ring.push(nest(c * 23.2 * f, s * 8.6 * f)); } grid?.polygon(ring); }

  // ---- The Caves: the foot of the cliff as the sea has cut it, a rough wall of beds with hollows in it that you can step into. It stands out from the
  // slope the ground has there (the LiDAR's is 5 m to a point: no overhangs, no holes) and runs back into it along the top
  { const S = sheet(), BUFF = rgb(0xcdb083), TAN = rgb(0xb08f60), BROWN = rgb(0x8a6c48), WETROCK = rgb(0x6a5540), STEP = .85, ROWS = 15, OUT = 5.6;
    let far = 0; const seg = FOOT.slice(1).map((b, i) => { const a = FOOT[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = { a, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], from: far }; far += l; return q; });
    const raw = d => { const q = seg.find(q => d <= q.from + q.l) || seg[seg.length - 1], t = d - q.from; return [q.a[0] + q.u[0] * t, q.a[1] + q.u[1] * t]; };
    const N = Math.round(far / STEP), line = Array.from({ length: N + 1 }, (_, i) => { const d = far * i / N, p = [0, 0]; for (let k = -3; k <= 3; k++) { const q = raw(Math.max(0, Math.min(far, d + k * 2))); p[0] += q[0] / 7; p[1] += q[1] / 7; } return { d, x: p[0], z: p[1] }; });
    line.forEach((q, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(N, i + 2)], l = Math.hypot(b.x - a.x, b.z - a.z); q.n = [-(b.z - a.z) / l, (b.x - a.x) / l]; });
    const near = d => { const f = Math.max(0, Math.min(N, d / far * N)), i = Math.min(N - 1, f | 0), t = f - i, a = line[i], b = line[i + 1], n = [a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t]; return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, n }; };
    // (the platform's height in front of the wall, evened out over 14 m: the wall and its hollows stand on that)
    const floor = line.map(q => ground(q.x + q.n[0] * (OUT + .5), q.z + q.n[1] * (OUT + .5))), foots = floor.map((_, i) => { let t = 0, n = 0; for (let k = -8; k <= 8; k++) if (floor[i + k] !== undefined) { t += floor[i + k]; n++; } return t / n - .12; });
    const foot = d => { const f = Math.max(0, Math.min(N, d / far * N)), i = Math.min(N - 1, f | 0); return foots[i] + (foots[i + 1] - foots[i]) * (f - i); };
    const tall = d => (5.6 + 4.2 * noise(d * .07, 2, 5) + 1.1 * noise(d * .4, 7, 1)) * Math.min(1, .12 + d / 9, .12 + (far - d) / 9);
    const face = (d, y) => OUT * Math.min(1, .15 + d / 10, .15 + (far - d) / 10) + 2.6 * (noise(d * .13, y * .22, 3) - .5) + 1.1 * (noise(d * .5, y * .9, 8) - .5) + .8 * (noise(1, y * 1.5 + d * .012, 4) - .5) - .8 * Math.exp(-y * y / 1.6) - y * .13;
    const put = (d, y, o) => { const q = near(d); return [q.x + q.n[0] * o, foot(d) + y * VEX, q.z + q.n[1] * o]; };
    const skin = (d, y) => { const bed = noise(2, y * .75 + d * .01, 6), thin = noise(d * .12, y * 2.6, 1), worn = noise(d * .55, y * .4, 9), c = mix(mix(BROWN, TAN, clamp(bed * 2 - .35)), BUFF, clamp(worn * 1.5 - .4)); return mix(c, WETROCK, clamp(1 - y / 1.3) * .85).map(v => v * (.78 + .34 * thin)); };
    const caves = CAVES.map(c => ({ ...c, d: line.reduce((b, q) => Math.hypot(q.x - c.at[0], q.z - c.at[1]) < Math.hypot(b.x - c.at[0], b.z - c.at[1]) ? q : b).d }));
    const inCave = (d, y, k = 1) => caves.some(c => { const a = Math.abs(d - c.d) / (c.w / 2 * k), b = y / (c.h * k); return a ** 2.3 + Math.max(0, b) ** 2.3 < 1; });
    const at = line.map(q => { const H = tall(q.d); return Array.from({ length: ROWS + 1 }, (_, k) => { const y = -.5 + (H + .5) * k / ROWS; return { d: q.d, y, p: put(q.d, y, face(q.d, y)), c: skin(q.d, y) }; }); });
    for (let i = 0; i < N; i++) for (let k = 0; k < ROWS; k++) { const a = at[i][k], b = at[i + 1][k], c = at[i + 1][k + 1], d = at[i][k + 1]; if (inCave((a.d + b.d) / 2, (a.y + b.y + c.y + d.y) / 4)) continue; if ((i + k) % 2) { tri(S, a.p, b.p, c.p, a.c, b.c, c.c); tri(S, a.p, c.p, d.p, a.c, c.c, d.c); } else { tri(S, a.p, b.p, d.p, a.c, b.c, d.c); tri(S, b.p, c.p, d.p, b.c, c.c, d.c); } }
    // the top, back to where the slope comes up to it: scree and scrub
    const cap = line.map((q, i) => { const t = at[i][ROWS], o0 = face(q.d, t.y), rows = [t.p]; let o = o0; while (o > o0 - 22 && ground(q.x + q.n[0] * o, q.z + q.n[1] * o) < t.p[1]) o -= .5; const e = [q.x + q.n[0] * (o - .6), 0, q.z + q.n[1] * (o - .6)]; e[1] = ground(e[0], e[2]) - .12; for (const f of [.33, .66]) { const p = [0, 1, 2].map(j => t.p[j] + (e[j] - t.p[j]) * f); p[1] += (noise(q.d * .5, f * 5, 2) - .35) * 1.3; rows.push(p); } rows.push(e); return rows; });
    const green = (d, f) => mix(skin(d, 7), rgb(noise(d * .3, f * 3, 4) > .5 ? 0x66794a : 0x7d8656), clamp(noise(d * .22, f * 2 + 9, 1) * 2.2 - .45) * Math.min(1, f + .35));
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const f = [k / 3, (k + 1) / 3], D = [line[i].d, line[i + 1].d]; tri(S, cap[i][k], cap[i + 1][k], cap[i + 1][k + 1], green(D[0], f[0]), green(D[1], f[0]), green(D[1], f[1])); tri(S, cap[i][k], cap[i + 1][k + 1], cap[i][k + 1], green(D[0], f[0]), green(D[1], f[1]), green(D[0], f[1])); }
    // each hollow: a worn lip over the wall's cut edge, then in, darker as it goes
    for (const c of caves) { const n = 30, ring = (k, o, jag) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n, C = Math.cos(a), s = Math.sin(a), X = Math.sign(C) * Math.abs(C) ** .87 * c.w / 2 * k, Y = s ** .87 * c.h * k, f = 1 + jag * (noise(X * .9 + c.d, Y * 1.1, (o.on ?? o) * .7 + 20) - .5), d = c.d + X * f, y = i === 0 || i === n ? -.4 : Y * f; return { p: put(d, y, typeof o === "number" ? o : face(d, y) + o.on), d, y }; });
      const mid = face(c.d, c.h + .4), R = [[1.34, { on: -.35 }, .1, 1], [1.17, { on: .16 }, .16, .96], [1.0, { on: .02 }, .2, .74], [.95, mid - 1.1, .24, .34], [.86, mid - 2.4, .26, .12], [.72, mid - 3.8, .26, .035]].map(([k, o, jag, v]) => ({ r: ring(k, o, jag), v }));
      for (let q = 0; q + 1 < R.length; q++) for (let i = 0; i < n; i++) { const A = R[q], B = R[q + 1], t = (w, v) => skin(w.d, w.y).map(x => x * v), a = A.r[i], b = A.r[i + 1], e = B.r[i + 1], g = B.r[i]; tri(S, a.p, b.p, e.p, t(a, A.v), t(b, A.v), t(e, B.v)); tri(S, a.p, e.p, g.p, t(a, A.v), t(e, B.v), t(g, B.v)); }
      // (the sand that's washed in, in the dark)
      { const W = 8, D = 7, o0 = mid + .35, o1 = mid - 4, V = Array.from({ length: D + 1 }, (_, j) => Array.from({ length: W + 1 }, (_, i) => { const o = o0 + (o1 - o0) * j / D, p = put(c.d + (i / W - .5) * c.w * 1.04, 0, o); return [p[0], ground(p[0], p[2]) + .07, p[2]]; })), t = j => mix(rgb(0xb09c78), rgb(0x17130f), clamp((j / D) * 1.5)).map(v => v * .95);
        for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { tri(S, V[j][i], V[j][i + 1], V[j + 1][i + 1], t(j), t(j), t(j + 1)); tri(S, V[j][i], V[j + 1][i + 1], V[j + 1][i], t(j), t(j + 1), t(j + 1)); } }
      grid?.polygon([[-.62, mid - 3.3], [.62, mid - 3.3], [.62, mid - 5], [-.62, mid - 5]].map(([k, o]) => { const p = put(c.d + k * c.w, 1, o); return [p[0], p[2]]; }));  // (its back wall)
      const back = R[R.length - 1].r; for (let i = 1; i < n; i++) tri(S, back[0].p, back[i].p, back[i + 1].p, rgb(0x0a0807)); }
    // you can't walk through the wall, except into a hollow
    let run = []; const shut = () => { if (run.length > 1) for (let i = 0; i + 1 < run.length; i += 3) { const a = run[i], b = run[Math.min(i + 3, run.length - 1)], w = q => { const p = put(q, 1, face(q, 1)), e = put(q, 1, 0); return [[p[0], p[2]], [e[0], e[2]]]; }, [p, q] = [w(a), w(b)]; grid?.polygon([p[0], q[0], q[1], p[1]]); } run = []; };
    for (const q of line) inCave(q.d, .6, .96) ? shut() : run.push(q.d); shut();
    for (let i = 0; i < 46; i++) { const d = 4 + rnd() * (far - 8), o = face(d, .3) + .5 + rnd() * rnd() * 9, r = .25 + rnd() * rnd() * 1.1; if (inCave(d, .5, .9) && o < OUT + 3) continue; const p = put(d, 0, o); lump(S, p[0], ground(p[0], p[2]) + r * .2, p[2], r * 1.3, r * .8, r, mix(WETROCK, TAN, rnd() * .8)); }
    made(S); }

  // ---- the stairs down to the beaches: timber treads with a rail each side
  for (const line of STAIRS) { const S = sheet(), wide = 1.7; let far = 0; const seg = line.slice(1).map((b, i) => { const a = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = { a, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], from: far }; far += l; return s; });
    const on = d => { const s = seg.find(q => d <= q.from + q.l) || seg[seg.length - 1], t = d - s.from; return { x: s.a[0] + s.u[0] * t, z: s.a[1] + s.u[1] * t, u: s.u }; };
    // each tread on the highest ground under it, never climbing back up on the way down
    const N = Math.round(far / .55), T = Array.from({ length: N + 1 }, (_, i) => { const q = on(far * i / N); q.y = Math.max(...[-.8, 0, .8].map(s => ground(q.x - q.u[1] * s, q.z + q.u[0] * s))) + .16; return q; });
    T.forEach((q, i) => { box(S, [q.x, q.z], q.u, .5, .1, wide, q.y - .1, WOOD, .9 + rnd() * .2); const nx = T[i + 1]; if (nx && Math.abs(nx.y - q.y) > .14) box(S, [(q.x + nx.x) / 2, (q.z + nx.z) / 2], q.u, .06, Math.abs(nx.y - q.y), wide, Math.min(q.y, nx.y) - .06, WOOD, .7); });
    for (const s of [-1, 1]) { let was = null; for (let i = 0; i <= N; i += 4) { const q = T[i], p = [q.x - q.u[1] * s * (wide / 2 + .06), q.y, q.z + q.u[0] * s * (wide / 2 + .06)]; box(S, [p[0], p[2]], q.u, .1, 1.55, .1, p[1] - .5, POST); if (was) for (const h of [1, .52]) beam(S, [was[0], was[1] + h, was[2]], [p[0], p[1] + h, p[2]], .045, WOOD, .95); was = p; } }
    made(S); }

  // ---- the lookout on the headland, facing the stack: a deck with a rail round its seaward sides; and the shelter over the sign by the car park
  { const S = sheet(), dx = LOOKOUT.to[0] - LOOKOUT.x, dz = LOOKOUT.to[1] - LOOKOUT.z, l = Math.hypot(dx, dz), u = [dx / l, dz / l], P = (a, b) => [LOOKOUT.x + u[0] * a - u[1] * b, LOOKOUT.z + u[1] * a + u[0] * b], y = Math.max(...[[-2, -3], [2, -3], [-2, 3], [2, 3], [0, 0]].map(q => ground(...P(...q)))) + .16;
    for (let i = 0; i < 20; i++) box(S, P(-1.9 + i * .2, 0), u, .18, .08, 6, y - .08, WOOD, .88 + rnd() * .24); for (const [a, b] of [[-1.9, -2.9], [1.9, -2.9], [-1.9, 2.9], [1.9, 2.9], [1.9, 0]]) box(S, P(a, b), u, .16, 1.6, .16, y - 1.55, POST, .8);
    const R = [[-2, -3], [0, -3], [2, -3], [2, -1], [2, 1], [2, 3], [0, 3], [-2, 3]]; R.forEach((q, i) => { const c = P(...q); box(S, c, u, .1, 1.12, .1, y, POST); const n = R[i + 1] && P(...R[i + 1]); if (n) for (const h of [1.08, .72, .36]) beam(S, [c[0], y + h, c[1]], [n[0], y + h, n[1]], .04, WOOD); });
    for (const s of [-1, 1]) grid?.polygon([[-2, s * 2.95], [2.05, s * 2.95], [2.05, s * 3.1], [-2, s * 3.1]].map(q => P(...q))); grid?.polygon([[1.95, -3], [2.1, -3], [2.1, 3], [1.95, 3]].map(q => P(...q)));
    { const c = P(-.7, 0), v = [-u[1], u[0]]; box(S, c, v, 1.8, .07, .42, y + .44, WOOD); for (const s of [-.7, .7]) box(S, [c[0] + v[0] * s, c[1] + v[1] * s], v, .1, .44, .36, y, POST); }
    const Y = Math.max(...SHELTER.map(q => ground(...q))), c = [0, 1].map(i => SHELTER.reduce((s, q) => s + q[i], 0) / 4), v = [SHELTER[1][0] - SHELTER[0][0], SHELTER[1][1] - SHELTER[0][1]], vl = Math.hypot(...v), n = [v[0] / vl, v[1] / vl];
    for (const q of SHELTER) { const p = [c[0] + (q[0] - c[0]) * .8, c[1] + (q[1] - c[1]) * .8]; box(S, p, n, .16, 3.1, .16, Y - .4, POST); grid?.post(p[0], p[1], .12, (a, b) => [a, b]); }
    const hi = SHELTER.map((q, i) => [q[0], Y + (i < 2 ? 2.95 : 2.6), q[1]]), up = hi.map(q => [q[0], q[1] + .12, q[2]]); quad(S, ...up, rgb(0x6d7a72)); quad(S, ...hi, rgb(0x57493a)); for (let i = 0; i < 4; i++) quad(S, hi[i], hi[(i + 1) % 4], up[(i + 1) % 4], up[i], rgb(0x4d5a52));
    box(S, c, n, 2, 1.15, .08, Y + .85, 0x5b4632); for (const s of [-.85, .85]) box(S, [c[0] + n[0] * s, c[1] + n[1] * s], n, .1, .95, .1, Y - .1, POST); made(S); }

  // ---- a routed timber sign at each car park (plain words: nobody's badge)
  { const S = sheet(), wood = sheet(), W = 1024, H = 128 * SIGNS.length, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    SIGNS.forEach(({ at: p, from, text }, i) => { g.fillStyle = "#5a3d26"; g.fillRect(0, i * 128, W, 128); g.fillStyle = "rgba(30,16,8,.25)"; for (let k = 0; k < 7; k++) g.fillRect(0, i * 128 + 8 + k * 18, W, 2); g.fillStyle = "#f4efe0"; g.font = "700 78px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text[0], W / 2, i * 128 + 68, W - 90);
      const dx = from[0] - p[0], dz = from[1] - p[1], l = Math.hypot(dx, dz), f = [dx / l, dz / l], n = [f[1], -f[0]], y = ground(...p), w = 2.9, h = .363 * 2, at = (a, b, k) => [p[0] + n[0] * a + f[0] * k, y + 1.05 + b, p[1] + n[1] * a + f[1] * k];
      box(wood, p, n, w, h, .09, y + 1.05, 0x5a3d26); for (const s of [-1.25, 1.25]) box(wood, [p[0] + n[0] * s, p[1] + n[1] * s], n, .16, 2.2, .16, y - .35, 0x4c3524);
      for (const s of [1, -1]) { const A = at(-w / 2 * s, .02, .07 * s), B = at(w / 2 * s, .02, .07 * s), C = at(w / 2 * s, h - .02, .07 * s), D = at(-w / 2 * s, h - .02, .07 * s), v0 = 1 - (i + 1) / SIGNS.length + .004, v1 = 1 - i / SIGNS.length - .004; quad(S, A, B, C, D, [1, 1, 1]); S.U.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1); }
      grid?.polygon([[-1.45, -.12], [1.45, -.12], [1.45, .12], [-1.45, .12]].map(([a, b]) => [p[0] + n[0] * a + f[0] * b, p[1] + n[1] * a + f[1] * b])); });
    made(wood); made(S, { map: c, roughness: .7 }); }

  m.addParts(parts);
  return { triangles: parts.reduce((s, p) => s + p.positions.length / 9, 0) };
}
