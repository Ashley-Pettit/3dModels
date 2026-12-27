// Inverloch's animals (Ash, 26 December 2026: "Add a few more things I can control in Inverloch. A kangaroo (make sure doesn't feel like a car), A dolphin - extra
// fast ... Seagull, add a few sporadically around. Very light for the automatic ones. Make one controllable on the ground. Near surf beach. Add a couple more koalas
// around Inverloch - uncontrollable. Sporadic. Same a few random wombats - sporadic only").
//
// Three you can be (app.html's townCar has the buttons, the view and getting in and out; what they look like and how they move is here), and a handful that look after
// themselves: gulls, koalas up gum trees and wombats, in different places each day but the same for everyone in town.
//
// How they're drawn: each animal is one mesh, bent here on its few bones before it's drawn, so a kangaroo is one draw and not fourteen. The corners are worked out by
// the page and not the graphics chip because that would need a shader of its own. Only what's near you is bent.
//
// For the sticks: nothing here listens, fetches, paints a picture or changes the page. Every mesh is made as the town opens.

const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, step = (a, b, v) => ease((v - a) / (b - a)), near = (now, to, dt, rate) => now + (to - now) * (1 - Math.exp(-dt * rate));
const rgb = hex => [16, 8, 0].map(k => { const c = (hex >> k & 255) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), blend = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---- shapes: rings of points joined one to the next. Every point has a colour and hangs off one bone, or two (`w`: how much of the second)
class Shape {
  P = []; C = []; I = []; A = []; B = []; W = [];
  get n() { return this.P.length / 3; }
  dot(p, c, [a, b = a, w = 0]) { this.P.push(p[0], p[1], p[2]); this.C.push(c[0], c[1], c[2]); this.A.push(a); this.B.push(b); this.W.push(w); return this.n - 1; }
  // rings: [{ pts, col: one colour or one each, bone }], each with the same number of points. The ends are closed. Turned to face out by where its middle is
  loft(rings, open = false) {
    const n = rings[0].pts.length, at = rings.map(r => r.pts.map((p, k) => this.dot(p, Array.isArray(r.col[0]) ? r.col[k] : r.col, r.bone))), I = [], mid = rings.map(r => r.pts.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]));
    let out = 0; const face = (a, b, c, m) => { const p = i => this.P.slice(i * 3, i * 3 + 3), A = p(a), B = p(b), D = p(c), N = cross(sub(B, A), sub(D, A)); out += N[0] * (A[0] + B[0] + D[0] - m[0] * 3) + N[1] * (A[1] + B[1] + D[1] - m[1] * 3) + N[2] * (A[2] + B[2] + D[2] - m[2] * 3); I.push(a, b, c); };
    for (let i = 0; i + 1 < rings.length; i++) { const m = [0, 1, 2].map(k => (mid[i][k] + mid[i + 1][k]) / 2); for (let k = 0; k < n; k++) { const j = (k + 1) % n; face(at[i][k], at[i][j], at[i + 1][k], m); face(at[i][j], at[i + 1][j], at[i + 1][k], m); } }
    if (!open) for (const [i, turn] of [[0, 1], [rings.length - 1, 0]]) { const c = this.dot(mid[i], Array.isArray(rings[i].col[0]) ? rings[i].col[0] : rings[i].col, rings[i].bone); for (let k = 0; k < n; k++) { const j = (k + 1) % n; turn ? I.push(c, at[i][j], at[i][k]) : I.push(c, at[i][k], at[i][j]); } }
    if (out < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    this.I.push(...I); return this; }
  // a tube along a line of [x, y, z, half its width, half its height, colour, bone, half its height below the middle]. A colour can be a function of how far up (-1 to 1) and
  // across the point is. `n`: points to a ring
  tube(line, n = 10) { const frames = line.map(([x, y, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = unit([1 - t[0] * t[0], -t[0] * t[1], -t[0] * t[2]]); return [s, cross(t, s)]; });
    const over = frames.reduce((k, f) => k + f[1][1], 0) < -.02 ? -1 : 1;  // (`up` is up, whichever way the line runs)
    return this.loft(line.map(([x, y, z, rs, ru, col, bone, rl = ru], i) => { const [s, u] = frames[i], pts = [], cols = [];
      for (let k = 0; k < n; k++) { const q = k / n * TAU, e = Math.cos(q), d = Math.sin(q), c = e * rs * over, v = d * (d < 0 ? rl : ru) * over; pts.push([x + s[0] * c + u[0] * v, y + s[1] * c + u[1] * v, z + s[2] * c + u[2] * v]); cols.push(typeof col === "function" ? col(d, e) : col); }
      return { pts, col: cols, bone }; })); }
  // a ball, squashed as you like
  ball([x, y, z], [rx, ry, rz], col, bone, n = 8, m = 5) { const line = []; for (let i = 0; i <= m; i++) { const a = (i / m - .5) * Math.PI * .98, c = Math.cos(a); line.push([x, y, z + Math.sin(a) * rz, c * rx, c * ry, col, bone]); } return this.tube(line, n); }
  // something thin (a fin, an ear, a foot's web): stations of [front edge, back edge, how thick], `up` the way its thickness goes, `col` its two sides' colours
  fin(stations, up, col, bone) { return this.loft(stations.map(([f, b, th], i) => { const at = k => [mix(f[0], b[0], k), mix(f[1], b[1], k), mix(f[2], b[2], k)], off = (p, k) => [p[0] + up[0] * k, p[1] + up[1] * k, p[2] + up[2] * k];
    const c = typeof col === "function" ? col(i / (stations.length - 1)) : col, b2 = typeof bone === "function" ? bone(i / (stations.length - 1)) : bone; return { pts: [f, off(at(.3), th / 2), off(at(.65), th * .4), b, off(at(.65), -th * .4), off(at(.3), -th / 2)], col: [c[0], c[0], c[0], c[0], c[1], c[1]], bone: b2 }; })); }
}

// ---- a body: a shape and its bones, bent into P and lit into N. bones: [bone it hangs from, x, y, z of its joint]
export class Body {
  constructor(shape, bones, extra) {
    this.shape = shape; this.bones = bones; this.n = shape.n; this.P = Float32Array.from(shape.P); this.N = new Float32Array(this.n * 3); this.I = shape.I; this.mesh = null; this.extra = extra || null;
    this.R = bones.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]); this.at = bones.map(b => b.slice(1)); this.A = Uint8Array.from(shape.A); this.B = Uint8Array.from(shape.B); this.W = Float32Array.from(shape.W); this.light(); }
  // turn a bone: nose down (x), to its left (y), on to its right side (z), each measured from how the animal was drawn, not from the bone it hangs off. Its joint goes where that bone's end is
  turn(i, x = 0, y = 0, z = 0) { const [up, bx, by, bz] = this.bones[i], cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z), R = this.R[i];
    R[0] = cy * cz + sy * sx * sz; R[1] = -cy * sz + sy * sx * cz; R[2] = sy * cx; R[3] = cx * sz; R[4] = cx * cz; R[5] = -sx; R[6] = -sy * cz + cy * sx * sz; R[7] = sy * sz + cy * sx * cz; R[8] = cy * cx;
    if (up >= 0) { const Q = this.R[up], q = this.bones[up], a = this.at[up], X = bx - q[1], Y = by - q[2], Z = bz - q[3], at = this.at[i]; at[0] = a[0] + Q[0] * X + Q[1] * Y + Q[2] * Z; at[1] = a[1] + Q[3] * X + Q[4] * Y + Q[5] * Z; at[2] = a[2] + Q[6] * X + Q[7] * Y + Q[8] * Z; }
    return this.at[i]; }
  // where the first bone is
  put(x, y, z) { const a = this.at[0]; a[0] = x; a[1] = y; a[2] = z; }
  bend() { const { P, A, B, W, R, at, bones } = this, S = this.shape.P;
    for (let i = 0, j = 0; i < this.n; i++, j += 3) { const a = A[i], w = W[i], x = S[j], y = S[j + 1], z = S[j + 2]; let Q = R[a], q = bones[a], t = at[a], X = x - q[1], Y = y - q[2], Z = z - q[3];
      let px = t[0] + Q[0] * X + Q[1] * Y + Q[2] * Z, py = t[1] + Q[3] * X + Q[4] * Y + Q[5] * Z, pz = t[2] + Q[6] * X + Q[7] * Y + Q[8] * Z;
      if (w) { const b = B[i]; Q = R[b]; q = bones[b]; t = at[b]; X = x - q[1]; Y = y - q[2]; Z = z - q[3]; px += (t[0] + Q[0] * X + Q[1] * Y + Q[2] * Z - px) * w; py += (t[1] + Q[3] * X + Q[4] * Y + Q[5] * Z - py) * w; pz += (t[2] + Q[6] * X + Q[7] * Y + Q[8] * Z - pz) * w; }
      P[j] = px; P[j + 1] = py; P[j + 2] = pz; }
    this.extra?.(this); this.light(); }
  light() { const { P, N, I, mesh } = this; N.fill(0);
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]); if (l) { N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } else N[i + 1] = 1; }
    if (mesh) { const g = mesh.geometry.attributes; g.position.needsUpdate = g.normal.needsUpdate = true; } }
  // what addParts takes. The model's own lists are these very ones, so bending them is all it takes to change the picture (`keepArrays`: it neither packs them nor lets them go). Moorooka's
  // model copies what it's given, so there it's handed these back. (`live`: what that model goes by, tools/moorooka/live_part_model.py)
  part(reach, shade = true) { return { positions: this.P, normals: this.N, colors: Float32Array.from(this.shape.C), indices: this.I, color: [1, 1, 1], roughness: .85, live: true, onMesh: d => { this.mesh = d; const g = d.geometry; g.userData.keepArrays = true; for (const [k, own] of [["position", this.P], ["normal", this.N]]) { const a = g.attributes[k]; if (a.array !== own) a.array = own; a.setUsage(35048); }
    g.computeBoundingSphere(); g.boundingSphere.center.set(0, reach * .3, 0); g.boundingSphere.radius = reach; if (!shade) d.castShadow = false; } }; }
}

// the bend of a leg or an arm from joint to end, in the flat of the animal's side: the angles of its two bones (measured from straight up, towards the front) so it reaches from
// (y, z) to (ty, tz). `way`: which side its knee or elbow goes, 1 for in front (a kangaroo's knee) and -1 for behind (its elbow, or a bird's heel). It was the other way round until
// 27 December 2026, so the kangaroo's knees bent backwards
function reachTo(y, z, ty, tz, a, b, way) { const dy = ty - y, dz = tz - z, d = clamp(Math.hypot(dy, dz), Math.abs(a - b) + 1e-3, (a + b) * .9995), to = Math.atan2(dz, dy), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), first = to - way * k;
  return [first, Math.atan2(z + Math.sin(to) * d - z - Math.sin(first) * a, Math.cos(to) * d - Math.cos(first) * a)]; }

// ---- the kangaroo: an eastern grey. Drawn half way between standing and hopping, looking along +z, its feet on y = 0
const ROO = { back: rgb(0x998a79), side: rgb(0xb0a190), belly: rgb(0xd3c8b7), face: rgb(0x918272), nose: rgb(0x231f1e), paw: rgb(0x4a413a), ear: rgb(0xd6b5a5), dark: rgb(0x62564b) };
const ROO_BONES = [[-1, 0, .80, -.10], [0, 0, .93, .06], [1, 0, 1.20, .42], [2, 0, 1.43, .54], [3, .035, 1.497, .537], [3, -.035, 1.497, .537], [0, 0, .76, -.30], [6, 0, .585, -.62], [7, 0, .405, -.98],
  [0, .115, .80, -.06], [9, .155, .53, .20], [10, .14, .06, -.17], [0, -.115, .80, -.06], [12, -.155, .53, .20], [13, -.14, .06, -.17], [1, .10, 1.10, .375], [15, .125, .925, .347], [1, -.10, 1.10, .375], [17, -.125, .925, .347]];
export function kangaroo(fine = true) { const S = new Shape(), K = ROO, n = fine ? 12 : 8, m = fine ? 9 : 6;
  const coat = u => u > .1 ? blend(K.side, K.back, step(.1, .8, u)) : blend(K.side, K.belly, step(.05, .75, -u)), front = u => u > 0 ? blend(K.side, K.back, step(0, .7, u)) : blend(K.side, K.belly, step(0, .4, -u));
  S.tube([[0, .74, -.36, .02, .02, K.back, [0]], [0, .755, -.33, .09, .10, coat, [0]], [0, .80, -.25, .15, .165, coat, [0]], [0, .845, -.12, .185, .205, coat, [0]], [0, .90, .02, .18, .20, coat, [0, 1, .4]], [0, .965, .15, .155, .175, coat, [0, 1, .85]], [0, 1.045, .27, .132, .15, front, [1]],
    [0, 1.125, .36, .112, .128, front, [1]], [0, 1.205, .42, .092, .106, front, [1, 2, .5]], [0, 1.275, .462, .076, .088, front, [2]], [0, 1.34, .498, .066, .076, front, [2]], [0, 1.405, .53, .062, .068, front, [2, 3, .5]], [0, 1.455, .552, .03, .03, K.back, [3]]], n);
  const face = u => u > 0 ? blend(K.face, K.back, step(0, .6, u)) : blend(K.face, K.belly, step(.1, .6, -u)), muzzle = u => blend(K.face, K.dark, step(-.3, .7, u));
  S.tube([[0, 1.459, .482, .02, .02, K.back, [3]], [0, 1.459, .502, .054, .057, face, [3]], [0, 1.456, .552, .068, .073, face, [3]], [0, 1.442, .612, .062, .067, face, [3]], [0, 1.421, .672, .049, .054, face, [3]], [0, 1.402, .73, .041, .044, muzzle, [3]], [0, 1.388, .775, .037, .038, muzzle, [3]], [0, 1.379, .803, .027, .027, K.dark, [3]], [0, 1.377, .814, .008, .008, K.nose, [3]]], n);
  S.ball([0, 1.399, .798], [.02, .013, .016], K.nose, [3], 6, 4);
  for (const s of [1, -1]) { const L = s > 0 ? 0 : 1, th = L ? 12 : 9, arm = L ? 17 : 15;
    S.ball([s * .0565, 1.463, .615], [.009, .0145, .0145], K.nose, [3], 6, 4); if (fine) S.ball([s * .064, 1.4685, .6205], [.0018, .003, .003], [.8, .8, .8], [3], 4, 2);
    // an ear: grey behind, pink in front
    S.fin([[.0, .014, .007], [.26, .026, .010], [.55, .029, .009], [.82, .018, .007], [1, .003, .004]].map(([t, w, d]) => { const x = s * (.035 + .046 * t), y = 1.497 + .165 * t, z = .537 - .02 * t; return [[x + s * w * .9, y, z + w * .4], [x - s * w * .9, y, z - w * .1], d]; }), [s * .28, 0, -.96], t => [blend(K.back, K.dark, t * .6), blend(K.ear, K.dark, step(.7, 1, t))], [4 + L]);
    S.tube([[s * .07, 1.13, .36, .03, .035, front, [1]], [s * .10, 1.08, .375, .036, .04, front, [1, arm, .5]], [s * .122, .985, .355, .028, .031, K.side, [arm]], [s * .125, .925, .347, .024, .026, K.side, [arm, arm + 1, .5]], [s * .115, .86, .395, .021, .022, K.face, [arm + 1]], [s * .105, .80, .445, .017, .018, K.dark, [arm + 1]], [s * .10, .772, .468, .021, .017, K.paw, [arm + 1]], [s * .095, .742, .494, .010, .009, K.paw, [arm + 1]]], m - 1);
    // a thigh, a shin and one long foot
    const hip = [s * .10, .83, -.08], knee = [s * .155, .53, .20], hock = [s * .14, .075, -.16], on = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], leg = (u, v) => blend(K.side, K.back, step(-.2, .9, v * s < 0 ? 0 : .5 + u * .4));
    S.tube([[-.2, .02, .05, 0], [-.12, .055, .11, 0], [.1, .08, .165, .35], [.35, .082, .16, .8], [.6, .07, .125, 1], [.85, .054, .084, 1], [1.02, .043, .06, 1], [1.09, .02, .03, 1]].map(([t, a, b, w]) => [...on(hip, knee, t), a, b, leg, [0, th, w]]), m + 1);
    S.tube([[-.05, .028, .036, .5], [.05, .043, .056, .9], [.25, .042, .056, 1], [.5, .032, .041, 1], [.8, .023, .028, 1], [1, .021, .025, 1], [1.05, .012, .014, 1]].map(([t, a, b, w]) => [...on(knee, hock, t), a, b, blend(K.side, K.dark, step(.55, 1, t)), [th, th + 1, w]]), m);
    S.tube([[.045, -.20, .012, .016], [.05, -.175, .027, .044], [.042, -.08, .031, .038], [.036, .05, .035, .032], [.030, .15, .033, .026], [.024, .22, .021, .02], [.018, .28, .014, .014], [.012, .315, .004, .004]].map(([y, z, a, b], i) => [s * (.14 - i * .001), y, z, a, b, blend(K.dark, K.paw, i / 5 > 1 ? 1 : i / 5), [th + 2]]), m); }
  S.tube([[.785, -.26, .10, .11, 0, 0, 1], [.72, -.39, .089, .097, 0, 6, .7], [.625, -.55, .077, .083, 6, 7, .3], [.53, -.72, .067, .071, 6, 7, .85], [.44, -.90, .058, .061, 7, 8, .3], [.365, -1.08, .048, .05, 7, 8, .85], [.31, -1.25, .039, .041, 8, 8, 0], [.27, -1.40, .03, .031, 8, 8, 0], [.25, -1.50, .018, .018, 8, 8, 0], [.245, -1.53, .004, .004, 8, 8, 0]]
    .map(([y, z, a, b, p, q, w], i) => [0, y, z, a, b, u => blend(blend(K.side, K.back, step(-.3, .7, u)), K.dark, step(5, 9, i)), [p, q, w]]), m + 1);
  return S; }

// how long its thigh and shin are, and which way they and its arms point as drawn (from straight up, towards the front)
const span = (B, i, j) => Math.hypot(B[j][2] - B[i][2], B[j][3] - B[i][3]), points = (B, i, j) => Math.atan2(B[j][3] - B[i][3], B[j][2] - B[i][2]);
const LEG = [span(ROO_BONES, 9, 10), span(ROO_BONES, 10, 11), points(ROO_BONES, 9, 10), points(ROO_BONES, 10, 11)], BALL = [.05, -.32];  // (BALL: its heel from the ball of its foot, up and along)
const HAND = [.77, .475], ARM = [span(ROO_BONES, 15, 16), Math.hypot(HAND[0] - ROO_BONES[16][2], HAND[1] - ROO_BONES[16][3]), points(ROO_BONES, 15, 16), Math.atan2(HAND[1] - ROO_BONES[16][3], HAND[0] - ROO_BONES[16][2])];
// A line through points spaced along 0 to 1, smooth (keys: [when, value, ...])
const through = (keys, k) => { let i = 0; while (i < keys.length - 2 && k > keys[i + 1][0]) i++; const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(keys.length - 1, i + 2)], L = c[0] - b[0], t = clamp((k - b[0]) / L, 0, 1), t2 = t * t, t3 = t2 * t;
  return b.slice(1).map((v, j) => { const m0 = (c[j + 1] - a[j + 1]) / (c[0] - a[0] || 1) * L, m1 = (d[j + 1] - b[j + 1]) / (d[0] - b[0] || 1) * L; return v * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + c[j + 1] * (3 * t2 - 2 * t3) + m1 * (t3 - t2); }); };

// the kangaroo as it stands (A: what moveRoo keeps). Its height off the ground is A.up; everything here is from the ground under it
//   A.run    0 upright, 1 stretched out and hopping        A.graze  0 up, 1 down on its hands
//   A.s      "rest", "push" (its feet on the ground), "fly" or "crawl", and A.f how far through that it is
//   A.foot   how far in front of it the balls of its feet are       A.look   which way its head's turned
export function poseRoo(b, A) { const r = A.run, g = A.graze * (1 - r), u = 1 - Math.max(r, g), t = A.t, push = A.s === "push", fly = A.s === "fly", k = A.f, crawl = A.s === "crawl", kick = A.kick > 0 ? A.kick : 0;
  // the beat of a hop: 1 as its feet come down, -1 as they leave the ground
  const beat = push ? Math.cos(Math.PI * k) : fly ? -Math.cos(Math.PI * k) : 0, lag = push ? Math.cos(Math.PI * Math.max(0, k - .35)) : fly ? -Math.cos(Math.PI * Math.max(0, k - .22)) : 0, breath = Math.sin(t * 1.9) * .012;
  const lean = kick ? Math.sin(Math.PI * Math.min(1, kick)) : 0, dip = A.dip || 0;
  // how high its hips are
  let H = .745 * u + .60 * g + (push ? through([[0, .84], [.45, .70], [1, .93]], k)[0] : fly ? mix(.93, .84, ease(k)) : .80) * r - dip * .16;
  const z = -.10 + lean * -.10, hop = push || fly ? 1 : 0; b.put(0, H, z);
  const T0 = (-.46 + breath) * u + .42 * g + (.13 - .07 * beat * hop) * r - lean * .42, T1 = (-.60 + breath * 1.6) * u + .84 * g + (.14 - .10 * beat * hop) * r - lean * .5 + dip * .2;
  b.turn(0, T0); b.turn(1, T1, A.look * .12);
  const nod = A.nod || 0; b.turn(2, -.30 * u + 1.12 * g + (-.05 - .05 * lag * hop) * r - lean * .3, A.look * .45); b.turn(3, (.04 + nod) * u + (.95 + nod) * g + .03 * r - lean * .1, A.look, A.tilt || 0);
  const flick = q => { const f = (t * .37 + q) % 1; return f < .06 ? Math.sin(f / .06 * Math.PI * 2) * .35 : 0; };
  b.turn(4, -.1 * u - .5 * r, A.look + flick(0), -flick(.45)); b.turn(5, -.1 * u - .5 * r, A.look + flick(.62), flick(.13));
  // its tail: on the ground when it's standing or grazing, out behind and beating against its legs as it hops
  { const base = b.turn(6, 0), s = Math.asin(clamp((base[1] - .085) / .77, .1, .94)), air = [.30 + .17 * beat, .30 + .24 * lag, .24 + .30 * lag], sway = Math.sin(t * .8) * .06 * (1 - r) - A.look * .10;
    const down = [.501 - s, .464 - s, .283 - .06], q = clamp(r * 1.25 - .1 + (fly ? .3 : 0), 0, 1); b.turn(6, mix(down[0], air[0], q), sway); b.turn(7, mix(down[1], air[1], q), sway * 2); b.turn(8, mix(down[2], air[2], q), sway * 3); }
  // its legs. On the ground the balls of its feet stay where they came down while its body goes over them; in the air they trail, fold up under it and reach for the next one
  for (const L of [0, 1]) { const th = L ? 12 : 9, hip = b.turn(th, 0); let heel, pitch;
    const planted = (f, p) => [BALL[0] * Math.cos(p) - BALL[1] * Math.sin(p), f + BALL[0] * Math.sin(p) + BALL[1] * Math.cos(p)];
    if (fly) { const s = planted(A.off ?? -.5, 1.2), e = planted(A.reach ?? .4, .22), h0 = .93, h1 = .84, w = L ? .02 : -.02, K = [[0, s[0] - h0, s[1], 1.2], [.26 + w, -.36, -.62, 1.75], [.52 + w, -.40, -.30, 1.25], [.8, -.56, .02, .35], [1, e[0] - h1, e[1], .22]], q = through(K, k);
      heel = [H + q[0], q[1]]; pitch = q[2]; }
    else if (kick) { const q = kick < .3 ? ease(kick / .3) : kick < .5 ? 1 : 1 - ease((kick - .5) / .5), th2 = kick < .3 ? 0 : kick < .42 ? ease((kick - .3) / .12) : 1 - ease((kick - .42) / .4); heel = [mix(BALL[0], .62 + .18 * th2, q), mix(-.17, .22 + .42 * th2, q)]; pitch = mix(0, -1.05, q); }
    else { const c = crawl ? A.f : 0, swing = crawl && c < .5 ? Math.sin(c * 2 * Math.PI) * .10 : 0, p = push ? through([[0, .22], [.4, .04], [.72, .45], [1, 1.2]], k)[0] * Math.max(r, .55) : swing * 3; heel = planted(A.foot, p); heel[0] += swing; pitch = p; }
    const [a1, a2] = reachTo(hip[1], hip[2], heel[0], heel[1], LEG[0], LEG[1], 1); b.turn(th, a1 - LEG[2]); b.turn(th + 1, a2 - LEG[3]); b.turn(th + 2, pitch); }
  // its arms: held up in front of its chest, or down on the ground
  for (const L of [0, 1]) { const i = L ? 17 : 15, sh = b.turn(i, 0), s = L ? -1 : 1, up = [-.25 * u + -.45 * r - .1 * lag * r - lean * .5, -.95 * u - .95 * r - .12 * lag * r - lean * .4 + Math.sin(t * 1.3 + L) * .03];
    if (g > .02) { const lift = crawl && A.f >= .5 ? Math.sin((A.f - .5) * 2 * Math.PI) * .07 : 0, [a1, a2] = reachTo(sh[1], sh[2], .03 + lift, sh[2] + (A.hand ?? .04), ARM[0], ARM[1], -1); up[0] = mix(up[0], a1 - ARM[2], g); up[1] = mix(up[1], a2 - ARM[3], g); }
    b.turn(i, up[0], 0, s * -.05); b.turn(i + 1, up[1], 0, s * .02); } }

// ---- how the kangaroo moves (Ash: "make sure doesn't feel like a car"). It goes in hops. Push the stick and it springs off that way, whichever way it was facing: it can only
// push off, turn or slow down while its feet are on the ground, about twice a second, so the faster it goes the longer its hops are, and there's no steering round a bend and
// no reverse (pull back and it turns round in one hop). Its head turns to where you're pushing at once, and the rest of it follows on the next hop. A light push and it walks
// on all fours and its tail, as they do. Leave it and it stands up, looks about, and in a while goes down to graze.
//   I  what you're asking: way (which way, or null), push (0 to 1), fast, jump, kick          W  the town: floor(x, z), how high whatever it would stand on there is (Infinity: it can't)
export const HOP = { beat: 2.1, top: 15, fast: 20, bound: 9.6, light: .45, size: 1.08 };  // (size: how much bigger than life it's drawn)
export const newRoo = (x, z, h, y = 0) => ({ x, y, z, h, mh: h, v: 0, vy: 0, gy: y, s: "rest", f: 0, t: 0, run: 0, graze: 0, foot: .15, hand: .04, look: 0, nod: 0, tilt: 0, dip: 0, kick: 0, rest: 0, reach: .3, off: -.4 });
const chance = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export function moveRoo(A, I, W, dt) { const did = []; for (let left = Math.min(dt, .1); left > 1e-6;) { const d = Math.min(left, 1 / 60); left -= d; hop(A, I, W, d, did); } return did; }
function hop(A, I, W, dt, did) {
  const go = I.push > .15 && I.way != null, light = go && I.push < HOP.light, want = go && !light ? mix(4.8, I.fast ? HOP.fast : HOP.top, (I.push - HOP.light) / (1 - HOP.light)) : 0, turn = go ? wrap(I.way - A.mh) : 0;
  if (I.jump && !A.held) A.ask = .5; else A.ask = Math.max(0, (A.ask || 0) - dt); A.held = !!I.jump;
  A.t += dt; const on = A.s === "rest" || A.s === "crawl", at = W.floor(A.x, A.z), up = f => f <= A.y + .4;
  const nose = [Math.sin(A.mh) * .5, Math.cos(A.mh) * .5], open = (x, z) => up(W.floor(x, z)) && up(W.floor(x + nose[0], z + nose[1]));
  const to = (x, z) => { if (open(x, z)) { A.x = x; A.z = z; return true; } const v = A.v; A.hit = true; if (up(W.floor(x + nose[0], A.z)) && up(W.floor(x, A.z))) { A.x = x; A.v = v * .97; return true; } if (up(W.floor(A.x, z + nose[1])) && up(W.floor(A.x, z))) { A.z = z; A.v = v * .97; return true; } A.v = 0; return false; };
  // feet down: it gathers itself for the next hop, and which way and how fast that goes is settled now
  const down = from => { const v = A.v, sharp = Math.abs(turn) > 1.9 && v > 6; A.s = "push"; A.f = 0; A.v0 = v * (from ? 1 : .94); A.far = 0; A.mh0 = A.mh; A.dh = clamp(turn, -1, 1) === turn || v < 5.5 ? turn : clamp(turn, -mix(1.7, .85, step(5, 15, v)), mix(1.7, .85, step(5, 15, v)));
    const to = sharp ? Math.min(want, 5) : want; A.v1 = v + clamp(to - v, -7.5, from ? 4.8 : 3.6); if (A.v1 < 1.4 && !to) A.v1 = 0; A.reach = from ? A.foot : mix(.2, .42, step(2, 9, v)); if (!from) A.foot = A.reach;
    const stop = !A.v1 && !(A.ask || I.jump); A.T = from ? .13 : stop ? .2 : clamp(mix(.62, .94, step(4, 10, v)) / Math.max(v, 1), .06, .17) * (A.big ? 1.3 : 1); A.stop = stop; };
  if (A.kick > 0) { A.kick += dt / .66; if (A.kick > .36 && !A.kicked) { A.kicked = true; did.push("kick"); } if (A.kick >= 1) A.kick = 0; A.v = 0; }
  else if (on) { A.v = 0;
    if (I.kick && !A.wasKick) { A.kick = .001; A.kicked = false; A.s = "rest"; A.foot = .15; }
    else if (A.ask > 0 || want) { A.mh = A.h; down(true); }
    else if (light) { if (A.s !== "crawl") { A.s = "crawl"; A.f = .5; A.foot = Math.max(.2, A.foot); }
      const v = 1.05 * mix(.55, 1, I.push / HOP.light), was = A.f; A.h += clamp(wrap(I.way - A.h), -1.7 * dt, 1.7 * dt); A.mh = A.h; A.f = (A.f + dt * 1.1) % 1; A.v = v; if (!to(A.x + Math.sin(A.h) * v * dt, A.z + Math.cos(A.h) * v * dt)) A.f = was;
      if (A.f < .5) { A.foot = mix(-.13, .33, ease(A.f * 2)); A.hand = (A.hand ?? 0) - v * dt / HOP.size; } else { A.foot -= v * dt / HOP.size; A.hand = mix(-.2, .25, ease(A.f * 2 - 1)); if (was < .5) did.push("pat"); } }
    else { A.s = "rest"; A.foot = near(A.foot, .15, dt, 7); A.hand = near(A.hand ?? .04, .04, dt, 5); }
    if (at < A.y - .5) { A.s = "fly"; A.vy = 0; A.g = 22; A.air = 0; A.f = 0; A.big = false; A.off = A.foot; } else if (at < Infinity) A.y = near(A.y, at, dt, 22); }
  else if (A.s === "push") { A.f += dt / A.T; const k = Math.min(1, A.f), v = A.v = mix(A.v0, A.v1, A.stop ? ease(k) : k * k); A.mh = A.mh0 + A.dh * ease(k); const d = v * dt; to(A.x + Math.sin(A.mh) * d, A.z + Math.cos(A.mh) * d); A.far += d; A.foot = A.reach - A.far / HOP.size;
    const f = W.floor(A.x, A.z); if (f < Infinity && f > A.y - .6) A.y = f;
    if (A.f >= 1) { A.off = A.foot; const big = A.ask > 0 || I.jump;
      if (A.stop && !big) { A.s = "rest"; A.rest = 0; A.foot = clamp(A.foot, -.05, .3); A.mh = A.h; }
      else { // off it goes. A normal hop is as long in the air whatever its speed; if there's something in the way it could get on to or over, it goes that much higher
        let lift = .22 + .021 * A.v + (A.v < 3 ? -.06 : 0), T = 1 / HOP.beat - A.T, over = 0; if (!A.v1 && !big) { lift = .1; T = .22; }
        for (let s = .5; s < A.v * .5 + 1.2 && A.v > 3; s += .5) { const r = W.floor(A.x + Math.sin(A.mh) * s, A.z + Math.cos(A.mh) * s) - A.y; if (r > over && r < 1.75) over = r; }
        A.g = 8 * lift / (T * T); if (over > .3) { lift = Math.max(lift, over + .45); A.g = 26; } A.vy = Math.sqrt(2 * A.g * lift); A.big = false;
        if (big) { A.ask = 0; A.vy = HOP.bound; A.g = 20; A.big = true; if (go) A.v = Math.max(A.v, Math.min(want || 4, A.v0 + 5)); did.push("jump"); }
        A.s = "fly"; A.f = 0; A.air = 0; } } }
  else { A.air += dt; if (A.ask > 0 && !A.big && A.vy < 2) A.vy -= 60 * dt;  /* (Jump pressed in the middle of a hop: down it comes, to push off again at once) */ if (go) { const r = (A.big ? 1.5 : .8) * dt; A.mh += clamp(turn, -r, r); } const aim = go && Math.abs(turn) < 1.9 ? want : 0; A.v += clamp(aim - A.v, (go ? -5 : -9) * dt, 5 * dt); A.v = Math.max(0, A.v); to(A.x + Math.sin(A.mh) * A.v * dt, A.z + Math.cos(A.mh) * A.v * dt); A.y += A.vy * dt - A.g * dt * dt / 2; A.vy -= A.g * dt;
    const f = W.floor(A.x, A.z), h = A.y - f, left = f < Infinity ? (A.vy + Math.sqrt(Math.max(0, A.vy * A.vy + 2 * A.g * Math.max(0, h)))) / A.g : 1; A.f = clamp(A.air / (A.air + left || 1), 0, 1);
    if (f < Infinity && A.vy <= 0 && h <= 0) { const hard = -A.vy; A.y = f; A.vy = 0; did.push(A.big || hard > 8 ? "thump" : "land"); A.dip = A.big ? 1 : clamp(hard / 14, 0, .6); down(false); A.big = false; } }
  // how it holds itself
  const busy = A.s === "push" || A.s === "fly", v = A.v; A.h = busy ? A.h + wrap(A.mh - A.h) * (1 - Math.exp(-dt * 13)) : A.h; A.run = near(A.run, busy ? (A.stop ? .25 : mix(.5, 1, step(3, 9, v))) : 0, dt, busy ? 9 : 5); A.dip = near(A.dip, 0, dt, 7);
  A.rest = A.s === "rest" && !A.kick && !go ? A.rest + dt : 0; const cycle = (A.rest - 6) % 17; A.graze = near(A.graze, A.s === "crawl" || (A.rest > 6 && cycle < 9) ? 1 : 0, dt, busy ? 10 : A.s === "crawl" ? 6 : 2.4);
  const i = Math.floor(A.t / 2.6), glance = chance(i) < .4 ? 0 : (chance(i + .5) - .5) * 1.9; A.look = near(A.look, go ? clamp(wrap(I.way - A.h), -1.15, 1.15) : A.kick ? 0 : glance * (1 - .6 * A.graze), dt, go ? 11 : 4); A.nod = near(A.nod, A.graze > .5 ? Math.sin(A.t * 7) * .05 * (Math.sin(A.t * .9) > -.2 ? 1 : 0) : (chance(i + .25) - .6) * .3, dt, 8); A.tilt = near(A.tilt, A.graze > .5 || go ? 0 : (chance(i + .8) - .5) * .3, dt, 4);
  // (what the view follows: the ground it's hopping over, not every hop, but up with it for a big one)
  const under = at < Infinity ? at : A.y; A.gy = near(A.gy, A.big ? mix(under, A.y, .7) : Math.max(under, A.y - 1.1), dt, 9); A.wasKick = !!I.kick; A.hit = false; }

// ---- the dolphin: a Burrunan, Gippsland's own, 2.45 m. Drawn stretched out level along +z, the middle of it at y = 0
const FIN = { cape: rgb(0x66747f), side: rgb(0x98a5b0), belly: rgb(0xe6e3dc), eye: rgb(0x101214) };
const DOLPHIN_BONES = [[-1, 0, 0, .30], [0, 0, 0, -.05], [1, 0, .01, -.50], [2, 0, .015, -.85], [3, 0, .01, -1.10], [0, 0, .01, .72], [0, .17, -.10, .50], [0, -.17, -.10, .50]];
export function dolphin(fine = true) { const S = new Shape(), K = FIN, n = fine ? 14 : 9, skin = u => u > .15 ? blend(K.side, K.cape, step(.15, .62, u)) : blend(K.side, K.belly, step(.12, .62, -u)), chin = u => u > .1 ? blend(K.side, K.cape, step(.1, .5, u)) : blend(K.side, K.belly, step(-.05, .3, -u));
  S.tube([[0, -.045, 1.215, .012, .010, K.side, [5]], [0, -.045, 1.19, .036, .025, chin, [5]], [0, -.043, 1.11, .045, .033, chin, [5]], [0, -.034, 1.045, .054, .045, chin, [5]], [0, -.004, 1.0, .088, .086, chin, [5]], [0, .014, .92, .127, .130, skin, [5]], [0, .02, .78, .166, .168, skin, [5, 0, .4]], [0, .02, .55, .205, .208, skin, [0]], [0, .01, .25, .226, .232, skin, [0, 1, .15]],
    [0, 0, -.05, .216, .230, skin, [0, 1, .55]], [0, 0, -.35, .180, .200, skin, [1, 2, .35]], [0, .01, -.62, .130, .158, skin, [2, 3, .15]], [0, .015, -.85, .080, .115, skin, [2, 3, .6]], [0, .015, -1.02, .045, .078, skin, [3]], [0, .01, -1.14, .028, .046, K.cape, [3, 4, .5]], [0, .01, -1.2, .012, .016, K.cape, [4]]], n);
  for (const s of [1, -1]) { S.ball([s * .121, -.012, .905], [.008, .013, .015], K.eye, [5], 6, 4);
    S.fin([[0, .62, .47, .040], [.4, .575, .435, .030], [.75, .50, .39, .018], [1, .425, .395, .004]].map(([t, f, k, th]) => { const x = s * (.155 + .27 * t), y = -.105 - .13 * t; return [[x, y, f], [x, y - .008, k], th]; }), [s * .35, .94, 0], [K.cape, K.side], [s > 0 ? 6 : 7]);
    S.fin([[0, -1.02, -1.19, .045], [.3, -1.075, -1.225, .032], [.62, -1.165, -1.285, .020], [.86, -1.255, -1.335, .010], [1, -1.33, -1.345, .003]].map(([t, f, k, th]) => [[s * .33 * t, .01, f], [s * .33 * t, .01, k], th]), [0, 1, 0], [K.cape, K.side], [4]); }
  S.fin([[0, .10, -.30, .052], [.18, .02, -.285, .044], [.45, -.10, -.295, .032], [.72, -.21, -.325, .020], [.92, -.305, -.36, .010], [1, -.36, -.375, .003]].map(([t, f, k, th]) => [[0, .195 + .245 * t, f], [0, .195 + .245 * t, k], th]), [1, 0, 0], [K.cape, K.cape], t => [0, 1, .5]);
  return S; }
//   A.beat  where its tail is in its stroke     A.push  how hard it's beating      A.arch  bent over, as in a leap     A.side  bent to one side, as in a turn
export function poseDolphin(b, A) { const w = A.beat, a = .3 + .7 * A.push, arch = A.arch, side = A.side; b.put(0, 0, .30);
  b.turn(0, .035 * a * Math.sin(w) + arch * .10, side * -.10); b.turn(5, .05 * a * Math.sin(w + 2.6) + arch * .26 - (A.nod || 0), side * -.42 + (A.look || 0) * .5);
  b.turn(1, .06 * a * Math.sin(w - .6) - arch * .08, side * .10); b.turn(2, .15 * a * Math.sin(w - 1.3) - arch * .30, side * .32); b.turn(3, .30 * a * Math.sin(w - 2) - arch * .52, side * .52); b.turn(4, .48 * a * Math.sin(w - 2.9) - arch * .60, side * .6);
  for (const i of [6, 7]) b.turn(i, .12 * Math.sin(w * .5) + arch * .1, 0, (i === 6 ? 1 : -1) * (-.10 + .12 * Math.sin(w * .5) - side * (i === 6 ? .5 : -.5))); }

// ---- how the dolphin moves: along the top of the water, very fast (Ash: "extra fast ... or just skim surface"). It leans into its turns, leaps clear every second or two once it's
// moving, and Leap sends it right up. Dive takes it just under, where all you see is the water over it: nothing underwater is ever drawn, and the view stays up in the air.
//   I  way, push, fast, jump, dive          W  depth(x, z), how deep the water is there (nothing under SWIM.shoal: that's ashore)
export const SWIM = { top: 42, fast: 58, shoal: .75 };
export const newDolphin = (x, z, h, y = 0) => ({ x, z, h, y, up: -.1, v: 0, vy: 0, p: 0, r: 0, s: "swim", t: 0, beat: 0, push: .2, arch: 0, side: 0, yr: 0, next: 1.2, gy: 0 });
export function moveDolphin(A, I, W, dt) { const did = []; for (let left = Math.min(dt, .1); left > 1e-6;) { const d = Math.min(left, 1 / 60); left -= d; swim(A, I, W, d, did); } return did; }
function swim(A, I, W, dt, did) { A.t += dt; const go = I.push > .15 && I.way != null, turn = go ? wrap(I.way - A.h) : 0, back = Math.abs(turn) > 2 && A.v > 9, air = A.s === "air", ok = (x, z) => W.depth(x, z) >= SWIM.shoal;
  const want = !go ? 0 : (I.fast ? SWIM.fast : mix(5, SWIM.top, (I.push - .15) / .85)) * (back ? .3 : 1); if (!air) A.v += clamp((want - A.v) * (want > A.v ? 1.3 : back ? 3 : 1.5), -30, 17) * dt; else if (want > A.v) A.v += Math.min(want - A.v, 17) * .7 * dt;  // (so leaping over and over doesn't leave it going nowhere)
  // the bank coming up: it bends away from it by itself, to whichever side is deeper
  let most = mix(3.4, 1.35, step(4, 40, A.v)) * (back ? 1.5 : 1) * (air ? .35 : 1), aim = clamp(turn * 3.2, -most, most); const far = 2.5 + A.v * .55, deep = a => { let d = 9; for (const k of [.35, .7, 1]) d = Math.min(d, W.depth(A.x + Math.sin(a) * far * k, A.z + Math.cos(a) * far * k)); return d; };
  if (A.v > 2 && deep(A.h) < 1.1) { let best = 0, bd = -9; for (const o of [.45, -.45, .9, -.9, 1.4, -1.4, 2.1, -2.1]) { const d = Math.min(deep(A.h + o), 2) - Math.abs(o) * .12 + (Math.sign(o) === A.way && A.off > 0 ? .8 : 0); if (d > bd) { bd = d; best = o; } } A.way = Math.sign(best); A.off = 2.5; aim = A.way * Math.max(most, 2.4) * (air ? .5 : 1); A.v -= A.v * .9 * dt; }
  A.off = Math.max(0, (A.off || 0) - dt);
  A.yr = near(A.yr, aim, dt, 6); A.h += A.yr * dt;
  { const d = A.v * dt, n = Math.max(1, Math.ceil(d / .6)); for (let i = 0; i < n; i++) { const x = A.x + Math.sin(A.h) * d / n, z = A.z + Math.cos(A.h) * d / n; if (ok(x, z)) { A.x = x; A.z = z; continue; }
      if (ok(x, A.z)) A.x = x; else if (ok(A.x, z)) A.z = z; else { let best = A.h, bd = -1; for (let k = 0; k < 16; k++) { const a = A.h + k / 16 * TAU, e = W.depth(A.x + Math.sin(a) * 3, A.z + Math.cos(a) * 3); if (e > bd) { bd = e; best = a; } } A.h += wrap(best - A.h) * Math.min(1, dt * 6); } A.v *= .9; break; } }
  const tap = I.jump && !A.held; A.held = !!I.jump; const dive = !!I.dive && !air; if (tap && !(air && A.big)) A.ask = .8; else A.ask = Math.max(0, (A.ask || 0) - dt);
  if (!air) { const under = Math.min(1.05, W.depth(A.x, A.z) - .5), aimY = dive ? -Math.max(.3, under) : -.10 + .05 * Math.sin(A.t * 1.5); A.vy += ((aimY - A.up) * (dive ? 22 : 34) - A.vy * 8.5) * dt; A.up += A.vy * dt;
    A.next -= A.v > 13 && !dive ? dt : 0;
    // (never up into a jetty: it waits until there's nothing over it, or over where it would come down)
    const clear = vy => { if (!W.floor) return true; const S = Math.sin(A.h), C = Math.cos(A.h), far = A.v * vy / 6.5 + 2, top = W.level() + .4; for (let d = 0; d <= far; d += 1.8) if (W.floor(A.x + S * d, A.z + C * d) > top) return false; return true; };
    if (A.ask > 0 && clear(9)) { A.vy = 6.4 + .115 * Math.min(A.v, 46) + (A.up < -.7 ? 2.2 : 0); A.big = true; A.ask = 0; A.up = Math.max(A.up, -.35); } else if (!dive && A.up < -.4 && A.vy > 2 && A.v > 8 && clear(7)) { A.vy = 5 + .07 * Math.min(A.v, 46); A.big = true; }  // (up out of a dive: it breaches)
    else if (A.next <= 0 && A.up > -.3 && clear(5)) { A.vy = 3 + .055 * Math.min(A.v, 46); A.big = false; } else return swimming(A, dt, go, dive);
    A.s = "air"; A.next = 1 + chance(Math.floor(A.t * 7)) * 1.1; A.spin = 0; did.push(A.big ? "leap" : "skip"); }
  else { if (A.ask > 0) A.vy -= 45 * dt; if (tap && A.big && A.up > .5 && !A.spin) { A.spin = .001; did.push("spin"); } A.vy -= 13 * dt; A.up += A.vy * dt; if (A.up <= -.12 && A.vy < 0) { did.push(A.big ? "splash" : "dip"); A.s = "swim"; A.vy *= A.big ? .42 : .3; A.wait = .12; A.spin = 0; } }
  swimming(A, dt, go, dive); }
function swimming(A, dt, go, dive) { const air = A.s === "air"; A.wait = Math.max(0, (A.wait || 0) - dt); A.push = near(A.push, air ? .25 : clamp(.18 + A.v / 24 + (go ? .15 : 0), 0, 1), dt, 5); A.beat += dt * (air ? 5 : 3.2 + 15 * Math.min(1, A.v / 34));
  const nose = air ? Math.atan2(A.vy, Math.max(5, A.v * .62)) : clamp(Math.atan2(A.vy, Math.max(4, A.v)) * .9, -.5, .6); A.p = near(A.p, nose, dt, air ? 9 : 8); A.arch = near(A.arch, air ? clamp(.35 - A.vy * .05, 0, A.big ? .95 : .55) : dive ? .12 : 0, dt, 6); A.side = near(A.side, clamp(-A.yr * .28, -.7, .7), dt, 6);
  if (A.spin) { A.spin = Math.min(1, A.spin + dt / .85); A.r = -TAU * ease(A.spin); if (A.spin >= 1) { A.spin = 0; A.r = 0; A.spun = true; } } else A.r = near(A.r, clamp(A.yr * -.42, -.95, .95), dt, 5);
  A.gy = near(A.gy, Math.max(0, A.up) * .6, dt, 7); }

// ---- the gull: a silver gull, 41 cm from its bill to its tail and 1.05 m across its wings. Its feet on y = 0, looking along +z. Its wings aren't on bones: each point of one knows
// where it goes with the wing out and with it folded along its side, and goes part of the way between
const GULL = { white: rgb(0xf3f3f0), grey: rgb(0x8d979f), pale: rgb(0xd9dde0), black: rgb(0x17181a), red: rgb(0xc93a22), dark: rgb(0x8c2a1a), iris: rgb(0xf6f4ea) };
const GULL_BONES = [[-1, 0, .19, .02], [0, 0, .215, .125], [1, 0, .275, .155], [0, .022, .14, .005], [0, -.022, .14, .005], [0, 0, .175, -.09]];
const ARM1 = .24, ARM2 = .31, STATIONS = [0, .14, .3, .45, .6, .75, .88, 1];
const wingOut = (s, c, a1, a2, sweep) => { const L = through([[0, .07, .125], [.45, .108 - sweep * .5, .118], [.75, .07 - sweep * 1.1, .086], [1, -.045 - sweep * 1.8, .014]], s), d = Math.min(s, .45) / .45 * ARM1, e = Math.max(0, s - .45) / .55 * ARM2;
  return [.042 + d * Math.cos(a1) + e * Math.cos(a1 + a2), .208 + d * Math.sin(a1) + e * Math.sin(a1 + a2) + .014 * Math.sin(Math.PI * Math.min(1, c * 1.3)) * (1 - s * .7), L[0] - c * L[1]]; };
const wingIn = (s, c) => { const L = through([[0, .088, .205, .040, .026], [.3, .03, .200, .058, .046], [.6, -.07, .190, .052, .040], [.82, -.17, .184, .028, .020], [1, -.262, .181, .012, .006]], s), q = c * 2 - 1; return [L[2] * (1 - .42 * c * c) + .002, L[1] + q * L[3], L[0] - .02 * c]; };
export function gull(fine = true) { const S = new Shape(), K = GULL, n = fine ? 10 : 7, W = [0], back = u => u > .25 ? blend(K.white, K.grey, step(.25, .6, u)) : K.white;
  S.tube([[0, .167, -.238, .030, .004, K.white, [5]], [0, .170, -.185, .032, .010, K.white, [5]], [0, .174, -.12, .040, .030, K.white, [5, 0, .5]], [0, .178, -.05, .056, .054, back, [0]], [0, .186, .03, .061, .061, back, [0]], [0, .199, .088, .052, .054, back, [0, 1, .4]], [0, .223, .127, .037, .039, K.white, [1]], [0, .250, .146, .030, .031, K.white, [1, 2, .5]], [0, .268, .154, .026, .026, K.white, [2]]], n);
  S.ball([0, .283, .163], [.0315, .033, .038], K.white, [2], n, 6); S.tube([[0, .279, .192, .0095, .0105, K.red, [2]], [0, .277, .213, .0080, .0085, K.red, [2]], [0, .274, .235, .0055, .0065, K.dark, [2]], [0, .268, .249, .0020, .0030, K.dark, [2]]], 6);
  for (const s of [1, -1]) { const L = s > 0 ? 3 : 4; S.ball([s * .0275, .290, .1765], [.0045, .0075, .0075], K.red, [2], 6, 3); S.ball([s * .0295, .290, .1770], [.0040, .0058, .0058], K.iris, [2], 6, 3); S.ball([s * .0318, .290, .1775], [.0028, .0033, .0033], K.black, [2], 5, 3);
    S.tube([[s * .022, .150, .002, .013, .013, K.white, [L]], [s * .022, .115, .004, .0065, .0065, K.red, [L]], [s * .022, .060, -.002, .0048, .0048, K.red, [L]], [s * .022, .010, .006, .0055, .0050, K.red, [L]]], 5);
    S.fin([[-.026, .058, .006], [0, .066, .009], [.026, .058, .006]].map(([x, f, th]) => [[s * .022 + x, .006, f], [s * .022 + x * .2, .008, -.004], th]), [0, 1, 0], [K.red, K.red], [L]);
    const from = S.n; S.loft(STATIONS.map(q => { const c4 = [0, .3, .68, 1, .68, .3], th = [0, .5, .35, 0, -.35, -.5], tip = step(.62, .72, q), spot = Math.abs(q - .88) < .01;
      return { pts: c4.map((c, i) => { const p = wingOut(q, c, .1, -.1, 0); return [s * p[0], p[1] + th[i] * .014 * (1 - q * .7), p[2]]; }), col: c4.map((c, i) => { const top = i < 4, base = top ? (c === 1 && q < .6 ? K.white : K.grey) : K.pale; return spot && c < .5 ? K.white : blend(base, K.black, tip); }), bone: [0] }; }));
    W.push([from, S.n, s, STATIONS.flatMap(q => [[q, 0, 0], [q, .3, .5], [q, .68, .35], [q, 1, 0], [q, .68, -.35], [q, .3, -.5]]).concat([[0, .5, 0], [1, .5, 0]])]); }
  S.wings = W.slice(1); return S; }
// (put on after the bones: A.fold 1 folded, 0 out; A.a1 and A.a2, how far up its arm and the outer half are; and which way up the bird is, from its first bone)
const wings = b => { const A = b.state, { P, R, at, bones } = b, Q = R[0], q = bones[0], t = at[0]; for (const [from, , s, list] of b.shape.wings) list.forEach(([u, c, th], i) => { const o = wingOut(u, c, A.a1, A.a2, A.sweep || 0), f = wingIn(u, c), k = A.fold, up = th * .014 * (1 - u * .7);
    const x = s * (mix(o[0], f[0] + th * .010, k)), y = mix(o[1] + up, f[1], k), z = mix(o[2], f[2], k) , X = x - q[1], Y = y - q[2], Z = z - q[3], j = (from + i) * 3; P[j] = t[0] + Q[0] * X + Q[1] * Y + Q[2] * Z; P[j + 1] = t[1] + Q[3] * X + Q[4] * Y + Q[5] * Z; P[j + 2] = t[2] + Q[6] * X + Q[7] * Y + Q[8] * Z; }); };
//   A.fold, A.beat (where its wings are in a beat), A.flap (how hard)     A.step (where its feet are), A.stride     A.peck  A.cry  A.look     A.legs 1 tucked up behind
export function poseGull(b, A) { const air = 1 - A.fold, f = A.flap, w = Math.sin(A.beat); A.a1 = mix(.16 + .02 * Math.sin(A.t * 1.7), .22 + .72 * w, f); A.a2 = mix(-.30, -.28 - .55 * Math.cos(A.beat), f); A.sweep = mix(.02, 0, f) + (A.tuck || 0) * .09;
  const peck = A.peck || 0, cry = A.cry || 0, bob = A.stride * Math.sin(A.step * 2) * .010; b.put(0, .19 - .012 * f * w - (A.sit || 0) * .07 - peck * .012, .02);
  b.turn(0, peck * .42 - cry * .22 + air * .10, 0, A.stride * Math.sin(A.step) * .05); b.turn(1, peck * 1.25 - cry * .55 + air * .75, (A.look || 0) * .5); const n = b.turn(2, peck * 1.35 - cry * .75 + air * .10, A.look || 0, A.tilt || 0); n[2] += bob; n[1] -= bob * .3; b.turn(5, peck * .2 + air * -.04 + cry * .1);
  for (const [i, s] of [[3, 1], [4, -1]]) { const p = A.step + (s > 0 ? 0 : Math.PI), at = b.turn(i, mix(-Math.sin(p) * .5 * A.stride, 1.75, A.legs || 0)); at[1] = mix(.14 + Math.max(0, Math.cos(p)) * .022 * A.stride, at[1], A.legs || 0) - (A.sit || 0) * .10; }
  b.state = A; b.extra = wings; }

// ---- how the gull moves: it walks, runs and takes off with Flap, as the pigeon does, but once it's up it glides a long way on very little, leaning into its turns. Dive drops it.
// On the water it sits and paddles.   W  floor(x, z), and wet(x, z): whether that's the top of the water
// (how fast it walks, runs and flies, and flies slowest and quickest; how high it goes; how fast it dives and sinks; its wing beats, and its steps standing still and for each m/s more.
// Another bird that moves this way has its own of these, `w` on it: Moorooka's, in moorooka-animals.mjs)
export const WING = { walk: 1.9, run: 4.6, fly: 14.5, fast: 21, slow: 9, up: 140, dive: 26, sink: 1.15, beat: 23, pace: [5, 3.1] };
export const newGull = (x, z, h, y = 0) => ({ x, y, z, h, v: 0, vy: 0, gy: y, s: "ground", p: 0, r: 0, t: 0, fold: 1, beat: 0, flap: 0, step: 0, stride: 0, peck: 0, cry: 0, look: 0, tilt: 0, legs: 0, sit: 0, tuck: 0, rest: 0 });
export function moveGull(A, I, W, dt) { const did = []; for (let left = Math.min(dt, .1); left > 1e-6;) { const d = Math.min(left, 1 / 60); left -= d; wing(A, I, W, d, did); } return did; }
function wing(A, I, W, dt, did) { A.t += dt; const G = A.w || WING, go = I.push > .15 && I.way != null, turn = go ? wrap(I.way - A.h) : 0; let yaw = 0;
  if (A.s === "ground") { const wet = W.wet?.(A.x, A.z), top = wet ? 1.3 : I.push > .8 || I.fast ? G.run : G.walk; if (go) A.h += clamp(turn, -7 * dt, 7 * dt);
    A.v = near(A.v, go ? top * Math.min(1, I.push * 1.3) * Math.max(.1, Math.cos(turn)) : 0, dt, 11); A.wet = !!wet;
    if (I.jump) { A.s = "air"; A.vy = 4.4; A.v = Math.max(A.v, 5.5); A.wet = false; did.push("off"); } }
  else { const most = I.dive ? 1.2 : 2.1; yaw = go ? clamp(turn * 2.6, -most, most) : 0; A.yr = near(A.yr || 0, yaw, dt, 5); A.h += A.yr * dt;
    const want = I.dive ? G.dive : I.fast ? G.fast : go ? mix(G.slow, G.fly, I.push) : G.slow + .5; A.v = near(A.v, want, dt, 1.3);
    if (I.jump) A.vy = Math.min(6.5, A.vy + 19 * dt); else if (I.dive) A.vy = Math.max(-17, A.vy - 20 * dt); else A.vy = near(A.vy, -G.sink - Math.abs(A.yr) * .5, dt, 1.7); }
  { const d = A.v * dt, n = Math.max(1, Math.ceil(d / .35)); for (let i = 0; i < n; i++) { const x = A.x + Math.sin(A.h) * d / n, z = A.z + Math.cos(A.h) * d / n, f = W.floor(x, z);
      if (f === Infinity) { A.v = Math.min(A.v, 2); if (A.s === "air") A.h += 2.2 * dt; break; }
      if (f > A.y + (A.s === "ground" ? .4 : .12)) { if (A.s === "air" && f - A.y < 1) A.y = f; else { if (go || A.s === "air") { A.s = "air"; A.vy = Math.max(A.vy, 5); } A.v = Math.min(A.v, 2.5); break; } }  // (something in the way: up over it)
      A.x = x; A.z = z; } }
  const f = W.floor(A.x, A.z), over = f < Infinity ? f : A.y;
  if (A.s === "ground") { if (over < A.y - .5) { A.s = "air"; A.vy = 0; A.v = Math.max(A.v, 5); } else A.y = near(A.y, over, dt, 20); }
  else { A.y += A.vy * dt; if (A.y > over + G.up && A.vy > 0) A.vy = 0; if (A.y <= over && A.vy <= .6) { did.push(A.vy < -6 ? "bump" : "down"); A.s = "ground"; A.y = over; A.vy = 0; A.v = Math.min(A.v, 3.5); A.yr = 0; } if (A.y < over) A.y = over; }
  const air = A.s === "air", beat = air && (I.jump || A.v < 6); A.fold = near(A.fold, air ? 0 : 1, dt, air ? 16 : 9); A.legs = near(A.legs, air && A.y > over + 1.2 ? 1 : 0, dt, 7); A.flap = near(A.flap, air ? (beat ? 1 : I.dive ? 0 : .16) : 0, dt, 9); A.beat += dt * (beat ? G.beat : air ? 9 : 0); A.tuck = near(A.tuck, air && I.dive ? 1 : 0, dt, 6);
  if (beat) { A.wing = (A.wing || 0) - dt; if (A.wing <= 0) { A.wing = TAU / G.beat; did.push("flap"); } }
  A.stride = near(A.stride, !air && !A.wet ? clamp(A.v / 1.4, 0, 1) : 0, dt, 12); A.step += dt * (A.v < .1 ? 0 : G.pace[0] + A.v * G.pace[1]); A.sit = near(A.sit, !air && A.wet ? 1 : 0, dt, 8);
  A.p = near(A.p, air ? clamp(A.vy * .055, -.95, .5) : 0, dt, 6); A.r = near(A.r, air ? clamp((A.yr || 0) * -.42, -.95, .95) : 0, dt, 5);
  A.rest = !air && !go ? A.rest + dt : 0; pecking(A, dt, go); A.cry = near(A.cry, A.calling > 0 ? 1 : 0, dt, 12); A.calling = Math.max(0, (A.calling || 0) - dt); A.gy = near(A.gy, A.y, dt, air ? 14 : 9); }
// left alone it looks about and pecks at things
function pecking(A, dt, go) { const i = Math.floor(A.t / 1.7), c = chance(i + (A.seed || 0) * 31), f = A.t / 1.7 - i, idle = A.s === "ground" && !go && A.rest > .6; A.look = near(A.look, go ? clamp(A.yr || 0, -.5, .5) * .5 : idle ? (chance(i * 3 + 7 + (A.seed || 0)) - .5) * 2 * (c < .45 ? .3 : 1) : 0, dt, 9);
  A.peck = near(A.peck, idle && !A.wet && c < .45 && !A.calling ? Math.max(0, Math.sin(clamp(f * 1.3, 0, 1) * Math.PI * 2 - .4)) : 0, dt, 22); }

// ---- the ones that look after themselves. A common wombat, 1 m nose to tail
const WOM = { back: rgb(0x5f5145), side: rgb(0x78685a), low: rgb(0x8c7c6c), dark: rgb(0x3d342d), nose: rgb(0x231e1c), claw: rgb(0xb9ab98) };
const WOMBAT_BONES = [[-1, 0, .27, 0], [0, 0, .27, .30], [0, .115, .20, .20], [0, -.115, .20, .20], [0, .12, .20, -.27], [0, -.12, .20, -.27], [1, .07, .355, .43], [1, -.07, .355, .43]];
export function wombat() { const S = new Shape(), K = WOM, fur = u => u > 0 ? blend(K.side, K.back, step(0, .7, u)) : blend(K.side, K.low, step(.1, .8, -u));
  S.tube([[0, .235, -.49, .04, .05, K.back, [0]], [0, .240, -.465, .125, .135, fur, [0]], [0, .252, -.37, .182, .180, fur, [0], .188], [0, .262, -.20, .205, .200, fur, [0], .205], [0, .260, 0, .205, .196, fur, [0], .202], [0, .258, .17, .188, .184, fur, [0, 1, .25], .188], [0, .262, .29, .164, .166, fur, [0, 1, .65], .165], [0, .264, .385, .152, .150, fur, [1]], [0, .258, .47, .142, .132, fur, [1]], [0, .242, .55, .122, .106, fur, [1]], [0, .228, .61, .096, .082, K.side, [1]], [0, .222, .642, .066, .058, K.dark, [1]], [0, .222, .655, .025, .025, K.dark, [1]]], 11);
  S.ball([0, .250, .640], [.040, .024, .020], K.nose, [1], 7, 4);
  for (const s of [1, -1]) { S.ball([s * .104, .290, .545], [.010, .012, .012], K.nose, [1], 5, 3); S.fin([[0, .040, .024], [.5, .042, .018], [1, .018, .008]].map(([t, w, th]) => [[s * (.075 + .030 * t) + w * .8, .365 + .072 * t, .435 - w * .2], [s * (.075 + .030 * t) - w * .8, .365 + .072 * t, .430 + w * .2], th]), [0, 0, 1], [K.side, K.back], [s > 0 ? 6 : 7]);
    for (const [L, z, w] of [[s > 0 ? 2 : 3, .20, 1], [s > 0 ? 4 : 5, -.27, 1.1]]) S.tube([[s * .105, .24, z, .070 * w, .085 * w, K.side, [0]], [s * .116, .15, z, .070 * w, .080 * w, K.side, [L]], [s * .120, .08, z + .005, .060, .064, K.back, [L]], [s * .120, .032, z + .020, .060, .068, K.dark, [L]], [s * .120, .004, z + .028, .054, .070, K.dark, [L]]], 7); }
  return S; }
//   A.step, A.stride (its waddle)     A.graze 1 nose down     A.look
export function poseWombat(b, A) { const w = A.stride, s = A.step; b.put(0, .27 + Math.abs(Math.sin(s)) * .008 * w, 0); b.turn(0, .02 * Math.sin(s * 2) * w + A.graze * .06, Math.sin(s) * .05 * w, Math.sin(s) * .06 * w); b.turn(1, A.graze * (.55 + .05 * Math.sin(A.t * 6)) - .05, A.look - Math.sin(s) * .05 * w);
  for (const [i, p] of [[2, 0], [3, Math.PI], [4, Math.PI * .85], [5, Math.PI * 1.85]]) { const at = b.turn(i, -Math.sin(s + p) * .42 * w); at[1] = .20 + Math.max(0, Math.cos(s + p)) * .035 * w; } const f = (A.t * .31) % 1, k = f < .05 ? Math.sin(f / .05 * Math.PI) * .3 : 0; b.turn(6, k, A.look); b.turn(7, -k, A.look); }

// ---- a koala, holding on to a trunk. The bark's flat, at z = 0 (the model's gums have square trunks), and it's on the +z side of it, its bottom at y = 0
const KO = { fur: rgb(0x8f9094), back: rgb(0x77787d), pale: rgb(0xe4e0d8), nose: rgb(0x1c1a1c), eye: rgb(0x2a1a10), claw: rgb(0x2b2828) };
const KOALA_BONES = [[-1, 0, 0, 0], [0, 0, .50, .125], [1, .11, .70, .135], [1, -.11, .70, .135]];
export function koala() { const S = new Shape(), K = KO, c = .105, coat = u => blend(K.fur, K.back, step(-.2, .8, u)), n = 10;
  S.tube([[0, -.035, c - .02, .03, .03, K.pale, [0]], [0, -.015, c + .005, .115, .095, K.pale, [0]], [0, .055, c + .025, .158, .130, u => blend(K.fur, K.pale, step(.2, .7, Math.abs(u)) * .5), [0]], [0, .16, c + .03, .165, .135, coat, [0]], [0, .28, c + .02, .150, .122, coat, [0]], [0, .39, c + .005, .125, .102, coat, [0]], [0, .47, c + .005, .095, .085, K.fur, [0, 1, .4]], [0, .52, c + .01, .05, .05, K.fur, [1]]], n);
  // its head, big round ears with white fluff, a long black nose
  const y = .60, z = c + .035; S.ball([0, y, z], [.135, .118, .118], K.fur, [1], 11, 7); S.ball([0, y - .055, z + .062], [.070, .045, .055], K.pale, [1], 8, 4); S.fin([[0, .018, .030], [.35, .026, .042], [.8, .030, .044], [1, .016, .024]].map(([t, w, th]) => [[w, y + .030 - .072 * t, z + .118], [-w, y + .030 - .072 * t, z + .118], th]), [0, 0, 1], [K.nose, K.nose], [1]);
  for (const s of [1, -1]) { S.ball([s * .062, y + .022, z + .098], [.012, .014, .011], K.eye, [1], 6, 4); S.ball([s * .130, y + .088, z - .002], [.062, .062, .030], K.fur, [s > 0 ? 2 : 3], 9, 5); S.ball([s * .126, y + .078, z + .020], [.042, .045, .020], K.pale, [s > 0 ? 2 : 3], 7, 4);
    // an arm reaching up and round, and a leg bent out to the side, each ending in black claws in the bark
    const limb = line => S.loft(line.map(([x, Y, Z, r, col], i) => { const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], t = unit([s * (q[0] - p[0]), q[1] - p[1], q[2] - p[2]]), u = unit(cross(t, [0, 0, 1])), v = cross(t, u), pts = []; for (let k = 0; k < 7; k++) { const e = k / 7 * TAU; pts.push([0, 1, 2].map(j => [s * x, Y, Z][j] + (u[j] * Math.cos(e) + v[j] * Math.sin(e)) * r)); } return { pts, col, bone: [0] }; }));
    limb([[.075, .385, c + .01, .058, K.fur], [.140, .425, c - .005, .054, K.fur], [.195, .475, .070, .046, K.fur], [.225, .530, .045, .040, K.back], [.235, .575, .030, .030, K.claw], [.236, .592, .026, .012, K.claw]]);
    limb([[.090, .085, c + .01, .078, K.fur], [.165, .105, c + .005, .068, K.fur], [.225, .085, .075, .054, K.fur], [.245, .035, .050, .044, K.back], [.250, -.005, .034, .034, K.claw], [.250, -.022, .028, .012, K.claw]]); }
  return S; }
//   A.look, A.nod
export function poseKoala(b, A) { b.turn(0, 0); b.turn(1, A.nod || 0, A.look, A.tilt || 0); const f = (A.t * .23) % 1, k = f < .05 ? Math.sin(f / .05 * Math.PI) * .3 : 0; b.turn(2, A.nod || 0, A.look, (A.tilt || 0) - k); b.turn(3, A.nod || 0, A.look, (A.tilt || 0) + k * .5); }

// ---- where one stands, as the 16 numbers of its place, turn and size (nose up `p`, on to its left side `-r`)
const GONE = new Array(16).fill(0);
const placed = (x, y, z, h, p, r, k) => { const a = Math.cos(h), b = Math.sin(h), c = Math.cos(-p), d = Math.sin(-p), e = Math.cos(r), f = Math.sin(r); return [(a * e + b * d * f) * k, c * f * k, (-b * e + a * d * f) * k, 0, (-a * f + b * d * e) * k, c * e * k, (b * f + a * d * e) * k, 0, b * c * k, -d * k, a * c * k, 0, x, y, z, 1]; };

// ---- foam, for the dolphin: drops thrown up as it leaps and comes down, and blobs of it left on the water, which spread a little and shrink away. One mesh, all of it worked out from
// where the dolphin is
export class Foam { constructor(drops = 28, blobs = 210) { this.D = Array.from({ length: drops }, () => ({ t: 9, life: 1 })); this.B = Array.from({ length: blobs }, () => ({ t: 9, life: 1 })); this.d = this.b = 0; this.owed = 0; this.was = null; const n = drops * 4 + blobs * 6, I = []; this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); for (let i = 0; i < n; i++) this.N[i * 3 + 1] = 1;
    for (let i = 0; i < drops; i++) { const a = i * 4; I.push(a, a + 1, a + 2, a, a + 2, a + 3, a, a + 3, a + 1, a + 1, a + 3, a + 2); } for (let i = 0; i < blobs; i++) for (let k = 1; k < 5; k++) { const a = drops * 4 + i * 6; I.push(a, a + k, a + k + 1); }
    this.I = I; this.body = { shape: { C: new Float32Array(n * 3).fill(.9) }, P: this.P, N: this.N, I, mesh: null }; this.quiet = true; }
  // (drawn after the water, which is see-through itself, so it lies on it)
  part() { const p = Body.prototype.part.call(this.body, 60, false); return { ...p, roughness: .25, opacity: .6, doubleSide: true, onMesh: d => { p.onMesh(d); d.renderOrder = 3; d.material.depthWrite = false; } }; }
  blob(x, z, h, vx, vz, r, long, life) { Object.assign(this.B[this.b = (this.b + 1) % this.B.length], { x, z, h, vx, vz, r, long, life, t: 0, k: Array.from({ length: 6 }, () => .65 + Math.random() * .6) }); }
  // so many drops from (x, y, z), up and out so fast and along with whatever threw them, and a ring of foam where it was
  throw(x, y, z, n, up, out, along = 0, h = 0) { for (let i = 0; i < n; i++) { const d = this.D[this.d = (this.d + 1) % this.D.length], a = Math.random() * TAU, q = out * (.35 + Math.random() * .8), S = Math.sin(a), C = Math.cos(a); Object.assign(d, { x: x + S * .3, y, z: z + C * .3, vx: S * q + Math.sin(h) * along, vz: C * q + Math.cos(h) * along, vy: up * (.45 + Math.random() * .75), t: 0, life: .5 + Math.random() * .5, size: .04 + Math.random() * .07 }); this.blob(x + S * .4, z + C * .4, a + TAU / 4, S * out * .55, C * out * .55, .10 + Math.random() * .12, 1 + Math.random(), .7 + Math.random() * .6); } }
  // a step on, from where the dolphin is. `y`: the top of the water
  step(A, y, dt) { const w = this.was || A, far = Math.hypot(A.x - w.x, A.z - w.z); if (A.s === "swim" && A.v > 2.5 && far < 9) { this.owed += dt * (14 + Math.min(A.v, 40) * 5.6) * (A.up > -.45 ? 1 : .5);
      const S = Math.sin(A.h), C = Math.cos(A.h); for (; this.owed >= 1; this.owed--) { const k = Math.random(), side = Math.random() < .5 ? -1 : 1, mid = Math.random() < .4, a = side * (mid ? Math.random() * .22 : .17 + Math.random() * .12), out = side * (mid ? .4 : 1 + Math.random() * .9), b = -.3 - Math.random() * .8; this.blob(mix(w.x, A.x, k) + C * a + S * b, mix(w.z, A.z, k) - S * a + C * b, A.h, C * out, -S * out, .025 + Math.random() * Math.random() * .10 + (mid ? .02 : 0), 1.2 + Math.random() * 1.6, .45 + Math.random() * .7); } } this.was = { x: A.x, z: A.z };
    const { P } = this; let busy = false, j = 0; for (const d of this.D) { d.t += dt; const k = d.t / d.life, live = k < 1; if (live) { busy = true; d.vy -= 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; } const s = live && d.y > y - .1 ? d.size * (1 - k * k) : 0, x = live ? d.x - A.x : 0, h = live ? d.y - y : -1, z = live ? d.z - A.z : 0;
      P[j++] = x; P[j++] = h + s * 1.2; P[j++] = z; P[j++] = x + s; P[j++] = h - s * .5; P[j++] = z; P[j++] = x - s * .6; P[j++] = h - s * .5; P[j++] = z + s * .8; P[j++] = x - s * .6; P[j++] = h - s * .5; P[j++] = z - s * .8; }
    for (const d of this.B) { d.t += dt; const k = d.t / d.life; if (!(k < 1)) { for (let q = 0; q < 18; q++) P[j++] = 0; continue; } busy = true; const slow = 1 - k * .6; d.x += d.vx * dt * slow; d.z += d.vz * dt * slow; const r = d.r * (.6 + 1.5 * k) * (1 - k * k), S = Math.sin(d.h), C = Math.cos(d.h), x = d.x - A.x, z = d.z - A.z;
      for (let q = 0; q < 6; q++) { const a = q / 6 * TAU, u = Math.sin(a) * r * d.k[q], v = Math.cos(a) * r * d.long * d.k[q]; P[j++] = x + C * u + S * v; P[j++] = .05; P[j++] = z - S * u + C * v; } }
    if (this.body.mesh && (busy || !this.quiet)) this.body.mesh.geometry.attributes.position.needsUpdate = true; this.quiet = !busy; return busy; }
}

// ---- its sounds, made as they play from the game's own hiss (nothing to download). `s`: the game's sound; `k`: how loud
const note = (s, f, len, loud, type = "sine", late = 0) => { const a = s.a, t = a.currentTime + late, o = a.createOscillator(), g = a.createGain(); o.type = type; f.forEach(([at, hz], i) => i ? o.frequency.exponentialRampToValueAtTime(hz, t + at * len) : o.frequency.setValueAtTime(hz, t)); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(loud, t + len * .18); g.gain.setValueAtTime(loud, t + len * .55); g.gain.linearRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(s.out); o.start(t); o.stop(t + len + .03); };
const wash = (s, len, from, to, loud, late = 0) => { const a = s.a, t = a.currentTime + late, n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); n.buffer = s.hiss; n.loop = true; f.type = "bandpass"; f.Q.value = .7; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(loud, t + Math.min(.05, len * .2)); g.gain.exponentialRampToValueAtTime(.0005, t + len); n.connect(f); f.connect(g); g.connect(s.out); n.start(t, Math.random()); n.stop(t + len + .03); };
const cry = (s, hz, len, loud, late) => { note(s, [[0, hz * .8], [.24, hz * 1.16], [.5, hz], [1, hz * .68]], len, loud * .5, "sawtooth", late); note(s, [[0, hz * .806], [.24, hz * 1.17], [.5, hz * 1.007], [1, hz * .685]], len, loud, "triangle", late); };
const SOUNDS = { land: (s, k) => wash(s, .10, 420, 170, .16 * k), thump: (s, k) => { note(s, [[0, 74], [1, 38]], .20, .22 * k); wash(s, .16, 380, 150, .30 * k); }, pat: (s, k) => wash(s, .05, 700, 420, .05 * k), jump: (s, k) => wash(s, .24, 320, 1300, .10 * k), kick: (s, k) => { wash(s, .16, 500, 2400, .20 * k); note(s, [[0, 95], [1, 50]], .16, .16 * k, "sine", .05); },
  leap: (s, k) => { wash(s, .34, 900, 2600, .16 * k); }, skip: (s, k) => wash(s, .16, 1100, 2100, .06 * k), splash: (s, k) => { wash(s, .75, 1500, 420, .34 * k); wash(s, .30, 380, 140, .26 * k); }, dip: (s, k) => wash(s, .28, 1300, 600, .10 * k), spin: (s, k) => whistle(s, k * .8),
  flap: (s, k) => { wash(s, .10, 620, 330, .05 * k); wash(s, .07, 950, 500, .03 * k, .05); }, off: (s, k) => wash(s, .14, 700, 360, .07 * k), down: (s, k) => wash(s, .06, 1200, 700, .03 * k), bump: (s, k) => wash(s, .14, 500, 200, .14 * k) };
const whistle = (s, k) => { note(s, [[0, 4200], [.35, 7600], [.6, 5200], [1, 8800]], .42, .045 * k); note(s, [[0, 6100], [.5, 9200], [1, 5600]], .30, .035 * k, "sine", .5); for (let i = 0; i < 7; i++) wash(s, .016, 5200, 4200, .09 * k, .86 + i * .034); };
const squawk = (s, k) => { const hz = 1080 + Math.random() * 260, n = 2 + Math.floor(Math.random() * 3); let at = 0; for (let i = 0; i < n; i++) { const len = .28 + Math.random() * .16; cry(s, hz * (1.03 - i * .03), len, .075 * k * (1 - i * .1), at); at += len + .10 + Math.random() * .1; } };

// ---- the three you can be: how each is made and moved, what's on its buttons, and where the view goes. (app.html's townCar does the rest: getting in and out, the sticks and the view)
//   is      what the button calls it        tall   how high its name goes, for others        mid, hit   how high its middle is, and how near that a click has to be
//   near    how close you must be to become it, and `stop` where walking up to it stops         free   true: the view stays where you put it, and doesn't swing round behind
//   view    how high the view looks, how far back it is, and how far up
export const BE = {
  roo: { is: "kangaroo", shape: kangaroo, bones: ROO_BONES, pose: poseRoo, make: newRoo, move: moveRoo, size: HOP.size, wide: 2.4, tall: 2.0, hit: 1.0, mid: .9, near: 6, stop: 2.6, free: true, jump: "Jump", hand: "Kick", view: A => [A.gy, 5.4 + Math.min(2.4, A.v / 7), 1.35] },
  dolphin: { is: "dolphin", shape: dolphin, bones: DOLPHIN_BONES, pose: poseDolphin, make: newDolphin, move: moveDolphin, size: 1.1, wide: 2.0, tall: 1.0, hit: 1.5, mid: .1, near: 20, stop: 8, jump: "Leap", hand: "Dive", call: "Whistle", say: whistle, view: A => [A.y + A.gy, 5.2 + Math.min(5, A.v / 10), 1.4] },
  gull: { is: "seagull", shape: gull, bones: GULL_BONES, pose: poseGull, make: newGull, move: moveGull, size: 1.35, wide: 1.2, tall: .85, hit: .6, mid: .22, near: 4.5, stop: 2, jump: "Flap", hand: "Dive", call: "Squawk", say: squawk, view: A => [A.gy, A.s === "air" ? 3.4 + Math.min(3, A.v / 7) : 2.5, A.s === "air" ? .8 : .7] } };
const drawn = (A, K) => A.k === "dolphin" ? placed(A.x, A.y + A.up * 1, A.z, A.h, A.p, A.r, K.size) : placed(A.x, A.y, A.z, A.h, A.k === "roo" ? A.slope || 0 : A.p, A.k === "roo" ? 0 : A.r, K.size);

// one of them, where it lives. Its place, way and speed (x, y, z, h, v) are on it, as townCar expects of anything you can get into
export function ride(home, m, level) { const K = BE[home.k], A = Object.assign(K.make(home.x, home.z, home.h), { home, k: home.k, K, takenBy: null }), body = new Body(K.shape(), K.bones), foam = home.k === "dolphin" ? new Foam() : null, bits = K.bits?.() || null; let parts = null, water = null, shown = null;
  const list = [{ ...body.part(K.wide), matrix: placed(home.x, 0, home.z, home.h, 0, 0, K.size) }]; list.apart = true;
  A.draw = () => { if (!parts) return; if (A.takenBy) { if (shown !== "gone") { parts.setMatrix(0, GONE); water?.setMatrix(0, GONE); shown = "gone"; } return; } K.pose(body, A); body.bend(); parts.setMatrix(0, drawn(A, K)); shown = "here"; };
  // (put away when nobody's near it, and drawn again when somebody is)
  A.away = () => { if (parts && shown !== "gone") { parts.setMatrix(0, GONE); water?.setMatrix(0, GONE); shown = "gone"; } };
  // (where it's been left, or put: standing, or in water deep enough)
  A.settle = W => { Object.assign(A, { v: 0, vy: 0, p: 0, r: 0, ask: 0, kick: 0, big: false, out: true }); if (A.k === "dolphin") { A.y = W.level(); A.s = "swim"; A.up = -.1; A.gy = 0; for (let r = 0; r < 400 && W.depth(A.x, A.z) < SWIM.shoal; r += 2) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = A.x + Math.sin(a) * r, z = A.z + Math.cos(a) * r; if (W.depth(x, z) >= SWIM.shoal + .3) { A.x = x; A.z = z; break; } } }
    else { const f = W.floor(A.x, A.z); if (f < Infinity) A.y = f; A.gy = A.y; A.s = A.k === "roo" ? "rest" : "ground"; A.mh = A.h; A.foot = .15; A.rest = 0; A.slope = 0; } A.draw(); };
  // what's said of it to the others in town. The kangaroo's own hops aren't in it (their screens hop it themselves), only its big jumps
  A.pose = W => { const f = A.k === "roo" && !A.big ? W.floor(A.x, A.z) : Infinity; return { k: A.k, x: A.x, y: A.k === "dolphin" ? A.y + A.up : Math.min(A.y, f), z: A.z, h: A.h, p: A.k === "roo" ? 0 : A.p, r: A.k === "roo" ? 0 : A.r }; };
  A.goHome = () => { Object.assign(A, K.make(home.x, home.z, home.h, level(home.x, home.z, A))); if (home.k === "dolphin") { A.y = level(home.x, home.z, A); A.gy = 0; } A.out = false; A.draw(); };
  A.rides = (I, W, dt) => { A.out = true; if (foam) A.y = W.level(); const did = K.move(A, I, W, dt); if (foam) { for (const e of did) { const y = A.y; if (e === "leap") foam.throw(A.x, y, A.z, 9, 4.2, 2.2, A.v * .35, A.h); else if (e === "splash") foam.throw(A.x, y, A.z, 16, 6.2, 3.4, A.v * .3, A.h); else if (e === "skip" || e === "dip") foam.throw(A.x, y, A.z, 4, 2.4, 1.4, A.v * .35, A.h); }
      if (foam.step(A, A.y, dt)) { water.setMatrix(0, placed(A.x, A.y, A.z, 0, 0, 0, 1)); foam.on = true; } else if (foam.on) { foam.on = false; water.setMatrix(0, GONE); } }
    else if (home.k === "roo") { const up = f => f < Infinity && Math.abs(f - A.y) < .7 ? f : A.y, s = Math.sin(A.h) * .6, c = Math.cos(A.h) * .6; A.slope = near(A.slope || 0, A.s === "fly" ? 0 : clamp(Math.atan2(up(W.floor(A.x + s, A.z + c)) - up(W.floor(A.x - s, A.z - c)), 1.2), -.4, .4), dt, 8); }
    fling(did, dt); A.draw(); return did; };
  A.wake = () => { if (parts) return; A.goHome(); parts = m.addParts(list); if (foam || bits) { const f = [{ ...(foam || bits).part(), matrix: placed(home.x, A.y, home.z, 0, 0, 0, 1) }]; f.apart = true; water = m.addParts(f); water.setMatrix(0, GONE); } A.draw(); };
  A.remove = () => { try { parts?.remove(); water?.remove(); } catch {} parts = water = null; };
  // (what another town's kicks up: thrown by what it did, `bits` on its K. Drawn only while there's some of it)
  const fling = (did, dt) => { if (!bits) return; for (const e of did) K.fling(bits, A, e); if (bits.step(A, dt)) { water?.setMatrix(0, placed(A.x, A.y, A.z, 0, 0, 0, 1)); bits.on = true; } else if (bits.on) { bits.on = false; water?.setMatrix(0, GONE); } };
  // left alone where it lives: the kangaroo grazes, the gull pecks about, and the dolphin swims slowly round and round (by the clock, so it's in the same place for everyone)
  A.idle = (W, dt, now) => { if (A.k === "dolphin" && !A.out) { const [x, z, r] = home.round, q = now / 9000 % TAU; A.h = q + Math.PI / 2; A.x = x + Math.sin(q) * r; A.z = z + Math.cos(q) * r; A.y = W.level(); A.v = r / 9; A.t = now / 1000 % 1e4; A.beat = A.t * 4.2; A.push = .12; A.up = -.16 + .10 * Math.sin(A.t * .8); A.p = .05 * Math.cos(A.t * .8); A.r = -.06; A.side = -.10; A.arch = .05 + .05 * Math.sin(A.t * .8); } else { if (foam) A.y = W.level(); fling(K.move(A, { way: null, push: 0 }, W, dt), dt); } A.draw(); };
  return A; }
// what the others in town are: their animal, bent on this screen by how it's been going. S: { x, y, z, h, p, r }, W: the town's floor and water, as for your own
export function other(k) { const K = BE[k], body = new Body(K.shape(false), K.bones), A = K.make(0, 0, 0); let last = 0, x = 0, z = 0; const list = [{ ...body.part(K.wide), matrix: GONE.slice() }]; list.creature = { size: K.size, tall: K.tall,
    at(S, W, now) { const dt = clamp((now - last) / 1000, .001, .1), gone = Math.hypot(S.x - x, S.z - z), v = last && gone < 12 ? gone / dt : 0; last = now; x = S.x; z = S.z; A.v = near(A.v, v, dt, 6); A.t += dt; const h = A.h, turn = wrap(S.h - h) / dt; A.h = S.h;
      if (k === "roo") { const f = W.floor(S.x, S.z), up = S.y - f, big = up > .75; A.run = near(A.run, A.v > 1.6 || big ? mix(.5, 1, step(3, 9, A.v)) : 0, dt, 7); A.graze = near(A.graze, A.v > .25 && A.v < 1.6 ? 1 : 0, dt, 4); A.rest = 0; let lift = 0;
          if (big) { A.s = "fly"; A.f = near(A.f, .5, dt, 5); A.off = -.4; A.reach = .35; } else if (A.v > 1.6) { A.c = ((A.c || 0) + dt * HOP.beat) % 1; const on = .24; A.s = A.c < on ? "push" : "fly"; A.f = A.c < on ? A.c / on : (A.c - on) / (1 - on); A.reach = mix(.2, .42, A.run); A.off = -.5 * A.run; A.foot = mix(A.reach, A.off, A.f); lift = A.s === "fly" ? 4 * (.22 + .021 * A.v) * A.f * (1 - A.f) : 0; }
          else if (A.v > .25) { A.s = "crawl"; A.f = (A.f + dt * 1.1) % 1; A.foot = A.f < .5 ? mix(-.13, .33, ease(A.f * 2)) : mix(.33, -.13, A.f * 2 - 1); A.hand = A.f < .5 ? mix(.25, -.2, A.f * 2) : mix(-.2, .25, ease(A.f * 2 - 1)); } else { A.s = "rest"; A.foot = near(A.foot, .15, dt, 7); A.hand = .04; }
          K.pose(body, A); body.bend(); return placed(S.x, S.y + lift, S.z, S.h, 0, 0, K.size); }
      if (k === "dolphin") { const y = W.level(), air = S.y > y + .25; A.push = near(A.push, clamp(.18 + A.v / 24, 0, 1), dt, 5); A.beat += dt * (air ? 5 : 3.2 + 15 * Math.min(1, A.v / 34)); A.arch = near(A.arch, air ? .6 : 0, dt, 6); A.side = near(A.side, clamp(-turn * .28, -.7, .7), dt, 4); }
      else { const G = A.w || WING, air = S.y - W.floor(S.x, S.z) > .35; A.fold = near(A.fold, air ? 0 : 1, dt, 12); A.legs = air ? 1 : 0; const up = (S.y - (A.py ?? S.y)) / dt; A.up = near(A.up || 0, up, dt, 5); A.flap = near(A.flap, air ? (A.up > .4 ? 1 : .16) : 0, dt, 8); A.beat += dt * (A.up > .4 ? G.beat : 9); A.stride = near(A.stride, air ? 0 : clamp(A.v / 1.4, 0, 1), dt, 10); A.step += dt * (A.v < .1 ? 0 : G.pace[0] + A.v * G.pace[1]); }
      A.py = S.y; K.pose(body, A); body.bend(); return placed(S.x, S.y, S.z, S.h, S.p || 0, S.r || 0, K.size); } }; return list; }
// a sound of theirs (an event from moving, or "call"), and how loud
export const heard = (snd, k, what, loud = 1) => { const s = snd?.live?.(); if (!s || loud < .03) return; try { what === "call" ? BE[k].say?.(s, loud) : SOUNDS[what]?.(s, loud); } catch {} };

// ---- the ones that look after themselves (Ash: "a few sporadically around. Very light for the automatic ones", "a couple more koalas", "a few random wombats - sporadic only"). Each day
// some of each list, the same ones for everyone in town. Only the ones near you are drawn and moved; the rest cost a sum each.
//   gulls    [x, z, how far they wander]: on the sand, by the water and wherever there might be a chip
//   wombats  [x, z, how far]: on grass
//   koalas   [x, z of a gum tree, x, z of where people see it from]: a tree the town has, whatever the graphics are on, and not one beside a main road (the model draws those another way close up)
export const SPOTS = {
  gulls: [[-2441, 1138, 5],                                                    // (the surf beach, near the one you can be)
    [-2506, 1130, 5], [-2410, 1150, 4], [-2100, 1124, 5], [-1764, 1092, 5], [-1588, 1004, 5],  // (more of the sand, along to the surf club and Surf Parade)
    [-20, -108, 4], [-110.5, -138, 2.5], [324, -124, 3.5], [368, -115, .8], [484, -240, 5],       // (The Glade's beach, the grass by the information shelter, the boat ramp, out on the fishing jetty, past the caravans)
    [-212, 12, 4], [-276, 140, 5], [-69, -280.5, 4]],                                          // (the foreshore, the point, and the grass across from the pizza and the fish and chips)
  wombats: [[-2411.6, 1032, 3.4],                                              // (on the grass beside the surf club)
    [-150.5, -113.5, 4], [398, -224, 4], [-322, -179, 5], [-268, -656, 3.5], [-79, -755, 5], [-1439, 664, 5], [-1733, 940, 5], [-2051, 1015, 5], [-1988, 250, 4]],
  koalas: [[-71, -181.25, -66.2, -174],                                        // (over the shared path, between the information shelter and The Glade)
    [-348.25, -614.75, -347.5, -612.4], [403.75, -222.5, 406.4, -218.6], [425, -742.25, 415.8, -746.1], [274.5, -168, 292.4, -171.6], [-382, 10.75, -374.7, -13.2],
    [-318.5, -304.75, -287.4, -295.3], [-221.25, 8.25, -253.9, -18.6], [-182, -686.5, -191.4, -655.4], [-2586, 1082, -2587.7, 1081.7], [-1172.75, 264, -1168.4, 265.8]] };
export const HOW_MANY = { gulls: 7, wombats: 3, koalas: 3 };
export const dayOf = (t = Date.now()) => Math.floor((t / 36e5 + 10) / 24);  // (Inverloch's own day)
// so many of a list on a day: the first of it always, so there's one you can count on, then a few of the rest, shuffled
export function today(list, n, day, salt = 0) { const L = list.map((v, i) => [i ? chance(day * 13.7 + i * 5.3 + salt) : -1, v]).sort((a, b) => a[0] - b[0]); return L.slice(0, n).map(q => q[1]); }
// the flat of a gum's trunk that looks most towards (tx, tz), so far up it (0 to 1): where, and which way it faces. M: the tree's 16 numbers. Its trunk is square, its corners on its own x and z
export function bark(M, up, tx, tz, [wide, taper, tall] = GUM.trunk) { const w = wide - taper * up / tall, y = M[13] + M[5] * up; let best = null; for (const a of [1, -1]) for (const b of [1, -1]) { const p = [M[0] * w * a, M[2] * w * a], q = [M[8] * w * b, M[10] * w * b], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = [p[0] - q[0], p[1] - q[1]], l = Math.hypot(...e); let n = [e[1] / l, -e[0] / l]; if (n[0] * mid[0] + n[1] * mid[1] < 0) n = [-n[0], -n[1]];
    const d = n[0] * mid[0] + n[1] * mid[1], see = n[0] * (tx - M[12]) + n[1] * (tz - M[14]); if (!best || see > best.see) best = { see, x: M[12] + mid[0], y, z: M[14] + mid[1], h: Math.atan2(n[0], n[1]), wide: l, out: d }; } return best; }
// what there can be of them. `act` is how each goes about: stand (it pecks about where it lives, and it's off when you come up to it; `runs`, on foot), round (a slow round of a few
// places, by the clock) or tree (up a gum)
export const ABOUT = {
  gulls: { kind: "gull", act: "stand", make: newGull, move: moveGull, pose: poseGull, shape: () => gull(false), bones: GULL_BONES, size: 1.35, wide: 1.2, far: 100, shade: false, salt: 1 },
  wombats: { kind: "wombat", act: "round", pose: poseWombat, shape: wombat, bones: WOMBAT_BONES, size: 1.15, wide: 1.1, far: 130, salt: 2, pace: .55, beat: 6.4 },
  koalas: { kind: "koala", act: "tree", pose: poseKoala, shape: koala, bones: KOALA_BONES, size: 1.3, wide: 1.1, far: 90, salt: 3 } };
// the town's gums: which of the scene's trees they are, the trunk (how far its corners are from its middle at the bottom, how much less than that at its top, and how high that is) and how far up it
// the koala holds on, all of it for a tree 1 m high
export const GUM = { is: o => o.name === "tree-near", trunk: [.05, .02, .66], up: .44 };
// (another town, moorooka-animals.mjs, has its own lists, its own kinds, its own gums and its own way to find the scene and what's in the way. A spot's `keep`: how far from it one goes)
export function install(T, m, { day = dayOf(), spots = SPOTS, count = HOW_MANY, about = ABOUT, gum = GUM, scene: find = () => m.insides?.()?.scene, blocked = () => false, where = "Inverloch" } = {}) {
  const P = { frame() {}, dispose() {}, all: [] }; if (!m.addParts || !m.getCamera) return P;
  const ground = (x, z) => T.footY ? T.footY(x, z) : m.groundAt(x, z), solid = (x, z) => !!T.invStatic && T.invStatic.depth(x, z, 0, .3, .3) > 0 || blocked(x, z), dry = (x, z) => m.groundAt(x, z) > m.waterLevel() + .05 || ground(x, z) > m.waterLevel() + .4, open = (x, z) => !solid(x, z) && dry(x, z) && m.roadSurfaceAt?.(x, z) == null, all = P.all;
  const add = (K, A) => { const body = new Body(K.shape(), K.bones), q = { kind: K.kind, K, A, body, size: K.size, far: K.far, on: true, at: 0 }, list = [{ ...body.part(K.wide, K.shade !== false), matrix: GONE.slice() }]; list.apart = true; q.list = list; all.push(q); return q; };
  for (const [name, K] of Object.entries(about)) today(spots[name] || [], count[name] || 0, day, K.salt).forEach((spot, i) => { const [x, z, r, n4] = spot;
    if (K.act === "stand") { const A = K.make(x, z, chance(day + i) * TAU, 0); A.seed = i + 1; A.t = i * 3.1; A.rest = 1; const q = add(K, A); q.home = [x, z, r]; q.keep = n4 || Infinity; }
    else if (K.act === "tree") add(K, { x, y: 0, z, h: 0, t: i * 4.7, look: 0, nod: 0, tilt: 0, seed: i }).tree = [x, z, r, n4];
    else { const A = { x, y: 0, z, h: 0, t: i * 2.3, step: 0, stride: 0, graze: 1, look: 0 }, q = add(K, A);
      // its round: five places to nose about in, so many seconds at each and a waddle between them. Worked out from the clock, so it's in the same place for everyone
      const pts = Array.from({ length: 5 }, (_, k) => { const a = (k + chance(day * 3 + i * 7 + k) * .7) / 5 * TAU, d = r * (.35 + .65 * chance(day * 5 + i * 11 + k)); return [x + Math.sin(a) * d, z + Math.cos(a) * d]; }).filter(p => open(...p)); if (pts.length < 2) pts.push([x, z], [x + .8, z + .6]);
      q.round = []; let t = 0; pts.forEach((p, k) => { const n = pts[(k + 1) % pts.length], d = Math.hypot(n[0] - p[0], n[1] - p[1]), stay = 7 + 9 * chance(day + i * 13 + k * 3); q.round.push({ p, n, h: Math.atan2(n[0] - p[0], n[1] - p[1]), t, stay, walk: d / K.pace }); t += stay + d / K.pace; }); q.lap = t; } });
  // a koala's tree, in whatever town is showing: none, and there's no koala
  let scene = null; const gums = () => { const g = scene?.children.find(c => c.name === "trees"), want = all.filter(q => q.tree); for (const q of want) q.trunk = null; g?.traverse(o => { if (!o.isInstancedMesh || !gum.is(o)) return; const M = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) for (const q of want) if (Math.abs(M[i * 16 + 12] - q.tree[0]) < .2 && Math.abs(M[i * 16 + 14] - q.tree[1]) < .2) q.trunk = [o, i]; });
    for (const q of want) { const M = q.trunk && Array.from(q.trunk[0].instanceMatrix.array.slice(q.trunk[1] * 16, q.trunk[1] * 16 + 16)), b = M?.[5] ? bark(M, gum.up, q.tree[2], q.tree[3], gum.trunk) : null; q.gone = !b; if (b) Object.assign(q.A, { x: b.x, y: b.y, z: b.z, h: b.h }); } };
  for (const q of all) { q.A.y = ground(q.A.x, q.A.z); q.list[0].matrix = placed(q.A.x, q.A.y, q.A.z, q.A.h, 0, 0, q.size); q.parts = m.addParts(q.list); }
  const eye = { x: 0, y: 0, z: 0, v: 0, t: 0 }, birdW = { floor: ground, wet: (x, z) => { const w = m.waterLevel(); return m.groundAt(x, z) < w - .12 && ground(x, z) < w + .02; } };
  // (for one that runs off: nothing in the way, all along it)
  const way = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .8); for (let i = 1; i <= n; i++) if (!open(mix(x0, x1, i / n), mix(z0, z1, i / n))) return false; return true; };
  // a bird: it stands about, pecks, and wanders a little way. Come right up to it, or fast, and it's off, to somewhere else close by
  const bird = (q, d, dt) => { const A = q.A, K = q.K, [hx, hz, r] = q.home, I = { way: null, push: 0 };
    if (q.to && A.s === "air") { const dx = q.to[0] - A.x, dz = q.to[1] - A.z, left = Math.hypot(dx, dz); I.way = Math.atan2(dx, dz); I.push = .5; q.up -= dt; if (q.up > 0) I.jump = true; else if (left < 7 + A.y - q.to[2] || q.up < -9) { I.jump = false; A.v = near(A.v, 3.4, dt, 2.2); A.vy = near(A.vy, -2.6, dt, 3); }
      if (q.keep < Infinity && q.up <= 0 && left < 3.2) { I.way = null; I.push = 0; A.v = Math.min(A.v, 1.1); A.x = near(A.x, q.to[0], dt, 2.5); A.z = near(A.z, q.to[1], dt, 2.5); } }  // (somewhere tight: down where it meant to be, not a few metres past)
    else if (!q.fast && d < 3.2 + Math.min(6, eye.v * .35)) { if (!(q.shy > 0)) { q.shy = 1.2; const away = Math.atan2(A.x - eye.x, A.z - eye.z), back = Math.hypot(A.x - hx, A.z - hz) > Math.min(26, q.keep * .7); for (let k = 0; k < 9; k++) { const a = (back ? Math.atan2(hx - A.x, hz - A.z) : away) + (chance(A.t * 7 + k) - .5) * (.9 + k * .5), c = chance(A.t * 3 + k), far = Math.min(11 + 8 * c, q.keep * (.55 + .5 * c)), x = A.x + Math.sin(a) * far, z = A.z + Math.cos(a) * far; if (!open(x, z) || Math.hypot(x - hx, z - hz) > q.keep) continue;
          if (K.runs) { if (!way(A.x, A.z, x, z)) continue; q.walk = [x, z]; q.wait = 0; q.fast = true; break; }
          q.to = [x, z, ground(x, z)]; q.up = .75 + .3 * chance(A.t + k); I.jump = true; I.way = a; I.push = .6; break; } } }
    else { if (A.s === "ground") q.wait = (q.wait ?? 2 + 5 * chance(A.seed)) - dt; if (q.walk) { const dx = q.walk[0] - A.x, dz = q.walk[1] - A.z; if (Math.hypot(dx, dz) < (q.fast ? .9 : .3) || q.wait < -5) { if (q.fast) q.to = q.walk; q.walk = null; q.fast = false; q.wait = 3 + 8 * chance(A.t); } else { I.way = Math.atan2(dx, dz); I.push = q.fast ? 1 : .35; } } else if (q.wait < 0) { const c = q.to || q.home, a = chance(A.t * 1.7) * TAU, e = (r || 4) * chance(A.t * 2.3), x = c[0] + Math.sin(a) * e, z = c[1] + Math.cos(a) * e; if (open(x, z) && Math.hypot(x - hx, z - hz) < q.keep) q.walk = [x, z]; q.wait = 0; } }
    q.shy = Math.max(0, (q.shy || 0) - dt); for (const e of K.move(A, I, birdW, dt)) if (e === "off" && d < 40) heard(T.snd, K.kind, chance(A.t) < .5 ? "call" : "off", (1 - d / 40) * .7); K.pose(q.body, A); };
  const waddle = (q, d, dt, now) => { const A = q.A; let t = now / 1000 % q.lap, k = q.round.length - 1; while (k > 0 && t < q.round[k].t) k--; const s = q.round[k]; t -= s.t; const go = t > s.stay, f = go ? clamp((t - s.stay) / s.walk, 0, 1) : 0, x = mix(s.p[0], s.n[0], f), z = mix(s.p[1], s.n[1], f), before = q.round[(k + q.round.length - 1) % q.round.length].h;
    A.h = before + wrap(s.h - before) * step(s.stay - 1.6, s.stay + .4, t); A.x = x; A.z = z; A.y = ground(x, z); A.t = now / 1000 % 1e4; A.stride = near(A.stride, go && f < 1 ? 1 : 0, dt, 6); A.step = A.t * q.K.beat; A.graze = near(A.graze, go ? .15 : Math.sin(A.t * .5 + s.t) > -.75 ? 1 : .1, dt, 3); const to = wrap(Math.atan2(eye.x - x, eye.z - z) - A.h); A.look = near(A.look, d < 5 && Math.abs(to) < 1.6 ? clamp(to, -.7, .7) : 0, dt, 3); A.close = d; q.K.pose(q.body, A); };
  const doze = (q, d, dt, now) => { const A = q.A; A.t = now / 1000 % 1e4 + A.seed * 31; const i = Math.floor(A.t / 9), to = wrap(Math.atan2(eye.x - A.x, eye.z - A.z) - A.h), see = d < 16 && Math.abs(to) < 1.7; A.look = near(A.look, see ? clamp(to, -1.35, 1.35) : (chance(i) - .5) * 1.7, dt, see ? 1.6 : .7); A.nod = near(A.nod, see ? clamp(Math.atan2(A.y + .75 - eye.y, d), -.1, .7) : .15 * chance(i + .3), dt, 1.2); A.tilt = near(A.tilt, (chance(i + .6) - .5) * .35, dt, .8); q.K.pose(q.body, A); };
  let last = 0, start = 0; const tick = () => { const c = m.getCamera(); if (!c) return; const t = performance.now(), dt = Math.min(.1, (t - last) / 1000), now = Date.now(); if (dt < .015) return; last = t; if (!start) start = t; const room = find(); if (room && room !== scene) { scene = room; gums(); }
    const v = Math.hypot(c.x - eye.x, c.z - eye.z) / dt; eye.v = near(eye.v, v < 80 ? v : 0, dt, 5); eye.x = c.x; eye.y = c.y; eye.z = c.z;
    for (const q of all) { const A = q.A, d = Math.hypot(A.x - c.x, A.y + .4 - c.y, A.z - c.z), act = q.K.act;
      // (each is left in its place for the first few seconds, however far off, so it's been drawn once behind the loading screen and nothing's sent to the graphics chip as you walk up)
      if (q.gone || d > q.far && t - start > 8000) { if (q.on) { q.on = false; q.parts.setMatrix(0, GONE); } continue; }
      const busy = act === "stand" && (A.s === "air" || q.fast); q.at += dt; if (!busy && d > 14 && q.at < (d > 45 ? .1 : .05)) continue; const e = Math.min(.1, q.at); q.at = 0; q.on = true;
      act === "stand" ? bird(q, d, e) : act === "round" ? waddle(q, d, e, now) : doze(q, d, e, now); q.body.bend(); q.parts.setMatrix(0, placed(A.x, A.y, A.z, A.h, A.p || 0, A.r || 0, q.size)); } };
  P.frame = () => { try { tick(); } catch (e) { P.frame = () => {}; for (const q of all) try { q.parts.setMatrix(0, GONE); } catch {} console.warn(where + ": the animals about town stopped", e); } };  // (never the whole town with them)
  P.dispose = () => { for (const q of all) try { q.parts.remove(); } catch {} all.length = 0; }; return P; }
// (for another town's animals: moorooka-animals.mjs draws, moves and sounds its own with these)
export { Shape, SOUNDS, GONE, TAU, clamp, mix, wrap, ease, step, near, rgb, blend, through, chance, reachTo, note, wash, placed };
