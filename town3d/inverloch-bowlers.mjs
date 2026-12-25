// Eight people playing bowls at Inverloch's bowls club, four on each of two rinks of the west green (Ash, 25 December 2026: "Add people playing bowls at the Inverloch bowls club, keep it
// light", then "follow the netball rules but decrease 260 to 200"). One rink's in whites, the other's there for the barefoot bowls on the club's chalk board. Two at each end: whoever's turn
// it is picks one up, steps on to the mat, goes down and rolls it, the jack first, then two bowls each. It slows as a real one does and curls in as it slows. The two at the far end walk in for
// a look, the bowls go to their end, and they bowl it all back. No score, and nobody in particular: plain clothes, no club emblem or brand.
//
// Low memory: seven small shapes of their own in the townspeople's own material, and the arms, heads, ball and square inverloch-players.mjs has already (that file puts them in). No pictures, no
// new shader, nothing fetched, no listeners, nothing solid. Worked out 30 times a second and only with you within 200 m; the bowls, mats and shoes are only drawn within 70 m.
import { add, limb, put, unit } from "./inverloch-skaters.mjs?v=2";

// where: two of the west green's seven rinks (inverloch-bowls.mjs has the club's corner, its 3.5% and which way it lies). a: metres across a rink, c: metres down it, towards the clubhouse
const O = [179.8, -142.1], S = 1.035, A = [.9588, -.2840], MID_V = 18.25; export const RINKS = [2, 4].map(k => 2.9 + k * 5.3);
export const out = (r, a, c) => [O[0] + S * (A[0] * RINKS[r] + A[1] * MID_V) + a * A[0] - c * A[1], O[1] + S * (A[1] * RINKS[r] - A[0] * MID_V) + a * A[1] + c * A[0]];
export const MIDDLE = [0, 1].map(k => (out(0, 0, 0)[k] + out(1, 0, 0)[k]) / 2), NEAR = 200, CLOSE = 70;

const MAT = 15, WAIT = 16.7, PILE = 16.1, JACK = 12, BIG = .062, SMALL = .034, WHO = [0, 0, 1, 0, 1];  // (WHO: which of the pair has the jack, then each bowl)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), keys = (K, t) => { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [a, p] = K[i - 1], [b, q] = K[i]; return p + (q - p) * ease((t - a) / (b - a)); };
const SWING = [[0, .7], [.35, .5], [.8, -.95], [1.2, .35], [1.5, 1.15], [2.1, 0]], LET_GO = 1.2, THIGH = .405, ARM = .6;

// ---- a person's joints, on their rink: [a, up, c]. `low` is how far down they are, `arm` how far forward the bowling arm is from hanging straight
export function joints(p) { const f = [Math.sin(p.h), 0, Math.cos(p.h)], l = [f[2], 0, -f[0]], go = Math.min(1, p.sp), low = p.low, hip = add([p.a, .892 - .39 * low - .028 * go, p.c], f, .16 * low), lean = (k, t) => unit([f[0] * Math.sin(t) * k, Math.cos(t), f[2] * Math.sin(t) * k]), T = lean(1, .04 + .96 * low), H = lean(1, .02 + .42 * low);
  const legs = [-1, 1].map((e, j) => { const w = p.st + (j ? Math.PI : 0), z = Math.sin(w) * .27 * go + low * (e > 0 ? .5 : -.24), foot = add(add([p.a, .09 + Math.max(0, Math.cos(w)) * .07 * go + (e < 0 ? .05 * low : 0), p.c], l, .1 * e), f, z), top = add(hip, l, .088 * e), way = foot.map((v, k) => v - top[k]), d = Math.hypot(...way), n = unit(add(f, way, -(f[0] * way[0] + f[2] * way[2]) / (d * d)));
    return { top, foot, knee: add([0, 1, 2].map(k => (top[k] + foot[k]) / 2), n, Math.sqrt(Math.max(.0004, THIGH * THIGH - d * d / 4))) }; });
  const arms = [-1, 1].map(e => { const from = add(add(hip, T, .505), l, .205 * e), w = e < 0 ? p.arm + p.up * 2.6 : .34 * low, t = w + Math.sin(p.st + (e < 0 ? Math.PI : 0)) * -.3 * go; return { from, to: add(from, unit(add([f[0] * Math.sin(t), -Math.cos(t), f[2] * Math.sin(t)], l, .1 * e)), ARM) }; });
  return { f, l, T, H, hip, neck: add(hip, T, .585), legs, arms }; }

// ---- a rink: who's where, and what's rolling. e: which end a pair is at, -1 the far end from the clubhouse, 1 the near one
export function rink(r) { const P = [0, 1, 2, 3].map(n => { const e = n < 2 ? -1 : 1; return { n, team: n % 2, e, a: n % 2 ? .85 : -.85, c: e * WAIT, h: e < 0 ? 0 : Math.PI, sp: 0, st: 0, low: 0, arm: 0, up: 0, want: 0 }; });
  const home = (i, e) => [(i - 2) * .16, e * PILE], balls = WHO.map((w, i) => ({ i, r: i ? BIG : SMALL, a: home(i, -1)[0], y: i ? BIG : SMALL, c: home(i, -1)[1], roll: null, by: null })), G = { P, balls, e: -1, i: 0, ph: "pick", t: 0, ends: 0, thrown: 0 }, jack = balls[0];
  const walk = (p, a, c, dt, h) => { const da = a - p.a, dc = c - p.c, d = Math.hypot(da, dc), v = d < .02 ? 0 : Math.min(1.15, d * 3 + .08); p.sp += (v - p.sp) * Math.min(1, dt * 8); if (d > .001) { const k = Math.min(1, v * dt / d); p.a += da * k; p.c += dc * k; } p.st = p.sp > .05 ? p.st + dt * (1.5 + 4.4 * p.sp) : 0; const to = d > .25 ? Math.atan2(da, dc) : h; p.h += wrap(to - p.h) * Math.min(1, dt * 6); return d < .03 && Math.abs(wrap(h - p.h)) < .06; };
  // where along its way it is with q of it behind it: straight at first, then curling in more and more
  const along = (R, q) => [R.a0 + (R.a1 - R.a0) * q + R.bend * 2.6 * q * (1 - q * q), R.c0 + (R.c1 - R.c0) * q];
  const roll = (b, a1, c1, T, bend, y0 = b.r) => { b.by = null; b.roll = { a0: b.a, c0: b.c, a1, c1, T, bend, y0, t: 0 }; };
  // somewhere round the jack that it can get to without going through the others
  const aim = (b, side) => { const far = -G.e; if (!b.i) return { a1: (Math.random() - .5) * .4, c1: far * (JACK + (Math.random() - .5) * 1.4), bend: 0 }; let best = null, room = -9;
    for (let n = 0; n < 40 && room < .02; n++) { const w = { a0: b.a, c0: b.c, a1: jack.a + (Math.random() - .5) * 1.9, c1: jack.c + (Math.random() - .55) * 2.2 * far, bend: side * (.9 + Math.random() * .3) }; let gap = 9; for (const o of balls) if (o !== b && o.i < b.i) for (let k = 0; k <= 40; k++) { const [x, z] = along(w, .7 + k * .0075); gap = Math.min(gap, Math.hypot(x - o.a, z - o.c) - o.r - b.r); } if (gap > room) { room = gap; best = w; } } return best; };
  G.step = dt => { G.t += dt; const { e, i } = G, mine = e < 0 ? 0 : 2, face = e < 0 ? 0 : Math.PI, me = P[mine + WHO[i]], b = balls[i], next = ph => { G.ph = ph; G.t = 0; }; let busy = null;
    if (G.ph === "pick") { busy = me; walk(me, me.a, me.c, dt, face); me.want = G.t < .9 ? 1 : 0; me.arm += ((G.t < .9 ? .35 : .7) - me.arm) * Math.min(1, dt * 6); if (G.t > .6 && !b.by) { b.by = me; b.from = [b.a, b.y, b.c]; b.held = 0; } if (G.t > 1.5) next("step"); }
    else if (G.ph === "step") { busy = me; if (walk(me, 0, e * MAT, dt, face)) next("swing"); }
    else if (G.ph === "swing") { busy = me; walk(me, 0, e * MAT, dt, face); me.want = G.t < 1.35 ? 1 : 0; me.arm = keys(SWING, G.t); if (G.t >= LET_GO && b.by) { const w = aim(b, (i + r) % 2 ? 1 : -1), d = Math.abs(w.c1 - b.c); roll(b, w.a1, w.c1, d * .41, w.bend, b.y); G.thrown++; } if (G.t > 2.6) next("roll"); }
    else if (G.ph === "roll") { if (!b.roll && G.t > 1) { if (i && Math.hypot(b.a - jack.a, b.c - jack.c) < .6) P[2 - mine + WHO[i]].cheer = 1.6; if (i < 4) { G.i++; next("pick"); } else next("look"); } }
    // the pair at the far end come in for a look, then it all goes to their end and it's their turn
    else if (G.ph === "look") { const N = [P[2 - mine], P[3 - mine]]; if (G.t > 1.2) { let there = 0; for (const p of N) if (walk(p, (p.team ? .95 : -.95), jack.c - e * .5, dt, Math.atan2(jack.a - p.a, jack.c - p.c))) there++; if (there === 2 && G.t > 3 || G.t > 9) { for (const o of balls) roll(o, ...home(o.i, -e), 3.6 + o.i * .25, 0); next("back"); } } }
    else if (G.ph === "back") { if (balls.every(o => !o.roll) && P.every(p => Math.abs(p.c - p.e * WAIT) < .05)) { G.e = -e; G.i = 0; G.ends++; next("pick"); } }
    for (const o of balls) if (o.roll) { const R = o.roll; R.t += dt; const k = Math.min(1, R.t / R.T), q = 1 - (1 - k) * (1 - k); [o.a, o.c] = along(R, q); o.y = o.r + (R.y0 - o.r) * (1 - ease(R.t / .22)); if (k >= 1) o.roll = null; }
    for (const p of P) { p.cheer = Math.max(0, (p.cheer || 0) - dt); p.up += ((p.cheer ? 1 : 0) - p.up) * Math.min(1, dt * 6); p.low += (p.want - p.low) * Math.min(1, dt * 5.5); if (p === busy) continue; p.want = 0; p.arm += (0 - p.arm) * Math.min(1, dt * 5); if (G.ph === "look" && p.e === -e && G.t > 1.2) continue;
      const on = balls.find(o => o.roll) || jack, to = p.e < 0 ? 0 : Math.PI, d = Math.hypot(on.a - p.a, on.c - p.c), h = d > 1.5 ? to + clamp(wrap(Math.atan2(on.a - p.a, on.c - p.c) - to), -.7, .7) : to; walk(p, p.team ? .85 : -.85, p.e * WAIT, dt, h); }
    for (const o of balls) if (o.by) { const to = joints(o.by).arms[0].to; o.held += dt; const k = ease(o.held / .3); o.a = o.from[0] + (to[0] - o.from[0]) * k; o.y = o.from[1] + (to[1] - .05 - o.from[1]) * k; o.c = o.from[2] + (to[2] - o.from[2]) * k; } };
  return G; }

// ---- where every piece goes, written straight into the copies' numbers. `base` is how high the green is
export function pose(games, base, M, close) { const w = v => [v[0] * A[0] - v[2] * A[1], v[1], v[0] * A[1] + v[2] * A[0]];
  games.forEach((G, r) => { const [x0, z0] = out(r, 0, 0), at = v => { const q = w(v); return [q[0] + x0, q[1] + base, q[2] + z0]; };
    G.P.forEach((p, n) => { const i = r * 4 + n, J = joints(p), X = w(J.l), k = .955 + i * 5 % 8 * .012, sc = v => at([p.a + (v[0] - p.a) * k, v[1] * k, p.c + (v[2] - p.c) * k]), T = w(J.T), H = w(J.H), F = w(J.f), fwd = Q => [X[1] * Q[2] - X[2] * Q[1], X[2] * Q[0] - X[0] * Q[2], X[0] * Q[1] - X[1] * Q[0]], big = v => v.map(q => q * k);
      put(M.shirt, i, big(X), big(T), big(fwd(T)), sc(J.hip)); for (const q of [M.head, M.hat]) put(q, i, big(X), big(H), big(fwd(H)), add(sc(J.neck), H, -1.445 * k));
      J.legs.forEach((L, j) => { const o = i * 2 + j, a = sc(L.top), b = sc(L.knee), c = sc(L.foot); limb(M.thigh, o, a, b, F); limb(M.shin, o, b, c, F); if (close) put(M.shoe, o, X, [0, 1, 0], F, c); });
      J.arms.forEach((L, j) => { const o = i * 2 + j, a = sc(L.from), b = sc(L.to), d = unit(add(a, b, -1)), z = unit([X[1] * d[2] - X[2] * d[1], X[2] * d[0] - X[0] * d[2], X[0] * d[1] - X[1] * d[0]]), x = [d[1] * z[2] - d[2] * z[1], d[2] * z[0] - d[0] * z[2], d[0] * z[1] - d[1] * z[0]]; put(M.arm, o, x, d, z, a); }); });
    if (close) G.balls.forEach((b, n) => put(M.ball, r * 5 + n, [b.r, 0, 0], [0, b.r, 0], [0, 0, b.r], at([b.a, b.y + .004, b.c]))); });
}
// (a mat at each end of each rink, laid once: flat, 3 cm over the turf)
export function lay(M, base) { RINKS.forEach((_, r) => [-1, 1].forEach((e, j) => { const [x, z] = out(r, 0, e * MAT); put(M, r * 2 + j, [A[0] * .38, 0, A[1] * .38], [A[1] * .62, 0, -A[0] * .62], [0, 1, 0], [x, base + .03, z]); })); }

const SKIN = [0xffffff, 0xf3e2d4, 0xd9b797, 0xffffff, 0xf7ece4, 0xa9805f, 0xffffff, 0xe6c6a8], WHITE = 0xf4f3ee;
export const COLOURS = { shirt: i => [WHITE, 0x8fb4d6, WHITE, 0x8fb4d6, 0xd98a4a, 0x3f7f78, 0xe3c35a, 0x9c4f63][i], hat: i => [WHITE, WHITE, 0xe9e2cf, WHITE, 0xd9c79a, 0x35506e, 0xe9e2cf, 0xc9b184][i], trousers: i => i < 8 ? WHITE : [0x5d6f8a, 0xb49d78, 0x4a5160, 0x8a8f78][(i >> 1) - 4], shoe: i => i < 8 ? 0xe9e7e0 : [0xd9a987, 0x93694f, 0xd9a987, 0xc3997a][(i >> 1) - 4], skin: i => SKIN[i], arm: i => SKIN[i >> 1], ball: i => i % 5 ? i % 2 === (i > 4 ? 0 : 1) ? 0x1b1c20 : 0x7a2233 : 0xf6f1cf, mat: () => 0x2f3437 };
// the shapes, with the tools inverloch-players.mjs makes its players with: a shirt from the hips up, a hat with the hair under it, a leg's two halves, a shoe
export const bowlerShapes = (shape, ball) => ({
  shirt: () => { const s = shape(8).tube([[-.13, .001, .001], [-.12, .186, .142], [.06, .178, .136], [.3, .186, .13], [.46, .196, .118], [.545, .09, .08], [.575, .066, .064]], () => 0xffffff); for (const x of [-.205, .205]) s.tube([[.3, .066, .07], [.5, .068, .072], [.56, .05, .054], [.585, .001, .001]], () => 0xffffff, x); return s; },
  hat: () => shape(8).tube([[1.575, .104, .099, -.024], [1.65, .109, .112, -.014]], () => 0xa29a8e).tube([[1.646, .1, .11], [1.652, .185, .2], [1.66, .185, .2], [1.672, .116, .13], [1.755, .1, .114], [1.777, .001, .001]], (a, i) => i === 3 ? 0xb9b7b0 : 0xffffff),
  bowlThigh: () => shape(6).tube([[-1.07, .001, .001], [-1, .06, .064], [-.5, .068, .073], [.02, .078, .086], [.1, .001, .001]], () => 0xffffff), bowlShin: () => shape(6).tube([[-1.05, .058, .066], [-.5, .055, .06], [0, .06, .064], [.08, .001, .001]], () => 0xffffff),
  shoe: () => shape().box(-.047, -.084, -.085, .047, -.012, .165, 0xffffff) });
