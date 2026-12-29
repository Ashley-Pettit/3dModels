// The stairs from the path at Eagles Nest down to the beach (Ash, 30 December 2026, of the top of them: "fix", and of the flight to the sand: "add collision so i can climb up or down it properly").
// inverloch-coast.mjs had them as a row of loose boards at whatever slope the ground was, up to 74 cm apart, with nothing to stand on: you walked down the cliff underneath. inverloch-eagles.mjs builds these.
//
// Where they go is off the state's aerial photo: one straight flight from the end of the gravel with a landing part way, a bend at the foot of it, down the side of the hill, and round to the sand. The aerial has them
// pale, rails and all, so it's all the one weathered timber as the rails at the top. How high each step is, where there's a longer board and how far the legs reach are worked out from the ground here, which is
// drawn half as high again as it is: those are guesses.
//
// Shack Bay's, the next beach along, are built with these sums too (inverloch-shack-bay.mjs has its line): `line` is where they go and `flat` the level stretches, [from, to] in metres along.
//
// `stairs(ground)` is only sums, so a test can walk it: `steps`, each from `a` to `b` metres along at height `y`; `level(d)`, how high you stand; `deckAt(x, z)`, the same by where you are (null: not on them).
import { line, four } from "./inverloch-kit.mjs?v=13";

export const LINE = [[-5250, 3586.5], [-5239.4, 3575.6], [-5238.7, 3570.4], [-5237.2, 3556.7], [-5236.4, 3542.2], [-5235.2, 3533.4], [-5232.2, 3520], [-5230, 3513.9], [-5224.2, 3504.2], [-5215.2, 3495.9], [-5210.8, 3497.7]];
// how wide between the rails, how high a step is and the least there is to stand on, and how far over the ground it keeps. The level stretch part way down the first flight [from, to]
export const WIDE = 2, RISE = .185, GOING = .265, CLEAR = .05, FLAT = [[5, 6.2]], RAIL = 1;
const HALF = WIDE / 2, OUT = 1 + .07 / HALF, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function stairs(ground, L = LINE, even = FLAT) {
  // ---- a ribbon down the line: at each bend, `m` is the way across it to the right-hand edge. A sharp one has a landing, square on to each flight
  const legs = L.slice(1).map((b, i) => line(L[i], b)), nodes = [], flat = even.map(f => [...f]); let far = 0;
  const put = (c, d, m, bend = false) => nodes.push({ c, d, m, bend });
  L.forEach((c, i) => { const p = legs[i - 1], q = legs[i], A = (p || q).n, B = (q || p).n, k = HALF / (1 + A[0] * B[0] + A[1] * B[1]), m = [(A[0] + B[0]) * k, (A[1] + B[1]) * k], turn = Math.acos(clamp(A[0] * B[0] + A[1] * B[1], -1, 1));
    if (turn > .35) { const r = HALF * Math.tan(turn / 2) + .05; put(p.at(p.L - r), far - r, A.map(v => v * HALF)); put(c, far, m, true); put(q.at(r), far + r, B.map(v => v * HALF)); flat.push([far - r, far + r]); } else put(c, far, m);
    if (q) far += q.L; });
  const seg = d => { let i = 0; while (i < nodes.length - 2 && nodes[i + 1].d < d) i++; return i; };
  const at = (d, o = 0) => { const i = seg(d), a = nodes[i], b = nodes[i + 1], t = (d - a.d) / (b.d - a.d); return [0, 1].map(j => a.c[j] + a.m[j] * o + (b.c[j] + b.m[j] * o - a.c[j] - a.m[j] * o) * t); };
  // ---- the lowest each spot can be: over the ground there, all the way across, and no lower than anywhere further down, so it never climbs again on the way down
  const N = Math.ceil(far / .1), need = new Float64Array(N + 1); for (let i = N, y = -1e9; i >= 0; i--) { for (const o of [-1.08, -.6, 0, .6, 1.08]) y = Math.max(y, ground(...at(far * i / N, o)) + CLEAR); need[i] = y; }
  const least = d => need[clamp(Math.floor(d / far * N), 0, N)], held = d => flat.some(([a, b]) => d > a + 1e-6 && d < b - 1e-6);
  // ---- the steps: down one as soon as there's room to, so it's a flight where the hill's steep and a few long boards where it isn't
  const steps = []; for (let d = 0, y = least(0); d < far - 1e-6;) { let e = d + GOING; while (e < far && (held(e) || least(e) > y - RISE)) e += .05; if (e > far - GOING * .7) e = far; steps.push({ a: d, b: e, y }); d = e; y -= RISE; }
  // how high you stand: flat on each step, and a quick slope from one to the next for your feet to follow
  const index = d => { let lo = 0, hi = steps.length - 1; while (lo < hi) { const k = (lo + hi + 1) >> 1; if (steps[k].a <= d) lo = k; else hi = k - 1; } return lo; };
  const level = d => { const i = index(d), s = steps[i], u = steps[i - 1], n = steps[i + 1], R = .09, ease = t => t * t * (3 - 2 * t); if (n && s.b - d < R) return s.y + (n.y - s.y) * ease((d - s.b + R) / (2 * R)); if (u && d - s.a < R) return u.y + (s.y - u.y) * ease((d - s.a + R) / (2 * R)); return s.y; };
  // (the rails go by a straight line from the edge of one step to the edge of the next)
  const slope = d => { const i = index(d), s = steps[i], a = i ? s.y + RISE / 2 : s.y, b = i < steps.length - 1 ? s.y - RISE / 2 : s.y; return a + (b - a) * (d - s.a) / (s.b - s.a); };
  // ---- where you are on it
  const box = [0, 1].flatMap(j => { const v = nodes.flatMap(n => [-1.2, 1.2].map(o => n.c[j] + n.m[j] * o)); return [Math.min(...v), Math.max(...v)]; });
  const along = (x, z, wide = OUT) => { if (x < box[0] || x > box[1] || z < box[2] || z > box[3]) return null; let best = null;
    for (let i = 0; i + 1 < nodes.length; i++) { const a = nodes[i], b = nodes[i + 1], ux = b.c[0] - a.c[0], uz = b.c[1] - a.c[1], l2 = ux * ux + uz * uz, px = x - a.c[0], pz = z - a.c[1]; if (Math.abs(px * uz - pz * ux) > 1.35 * Math.sqrt(l2)) continue;
      let t = (px * ux + pz * uz) / l2, o = 0; for (let k = 0; k < 4; k++) { const mx = a.m[0] + (b.m[0] - a.m[0]) * t, mz = a.m[1] + (b.m[1] - a.m[1]) * t, qx = px - ux * t, qz = pz - uz * t; o = (qx * mx + qz * mz) / (mx * mx + mz * mz); t = ((px - mx * o) * ux + (pz - mz * o) * uz) / l2; }
      if (t < -1e-6 || t > 1 + 1e-6 || Math.abs(o) > wide) continue; if (!best || Math.abs(o) < Math.abs(best[1])) best = [a.d + (b.d - a.d) * t, o]; }
    return best || (n => n && [n.d, 0])(nodes.find(n => n.bend && Math.hypot(x - n.c[0], z - n.c[1]) < Math.hypot(...n.m) * OUT)) || null; };  // (right on the corner of a sharp bend, the pieces either side can both just miss you)
  const deckAt = (x, z) => { const q = along(x, z); return q && level(q[0]); };
  // ---- each side's rail: its corners, then a post at least every `gap` metres [x, z, metres along]
  const side = (s, gap = 1.7) => { const P = []; for (const n of nodes) { const p = [n.c[0] + n.m[0] * s * OUT, n.c[1] + n.m[1] * s * OUT, n.d], q = P.at(-1); if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < .3) { if (n !== nodes.at(-1)) continue; P.pop(); } P.push(p); }
    return { corners: P, posts: P.flatMap((p, i) => { const q = P[i + 1]; if (!q) return [p]; const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / gap)); return Array.from({ length: n }, (_, k) => p.map((v, j) => v + (q[j] - v) * k / n)); }) }; };
  return { far, nodes, flat, steps, at, level, slope, along, deckAt, side };
}

// drawn with a place's kit: the boards, their fronts and undersides, a bearer down each side, and the posts and rails, which stop you, with the drop behind them
export function build(K, T, { hex, wood = 0xa39479, small = K.small, line: way = LINE, flat = FLAT } = {}) {
  const S = stairs(K.ground, way, flat), { steps, at, side, slope } = S, { solid, rgb, quad } = K, P = (d, o, y) => { const [x, z] = at(d, o); return [x, y, z]; }, E = .97;
  // (the fronts are close to the boards in colour: any darker, and from the beach the far steps shimmer as you move)
  steps.forEach(({ a, b, y }, i) => { const next = steps[i + 1], n = Math.max(1, Math.round((b - a) / (small ? .9 : .45))), low = next ? next.y : y - .6;
    for (let k = 0; k < n; k++) { const p = a + (b - a) * k / n + (k ? .008 : 0), q = a + (b - a) * (k + 1) / n; quad(solid, P(p, -E, y), P(p, E, y), P(q, E, y), P(q, -E, y), rgb(wood, .95 + (i * 7 + k * 3) % 5 * .022)); }
    quad(solid, P(b, -E, y), P(b, E, y), P(b, E, low), P(b, -E, low), rgb(wood, .88));
    K.ceil([at(a, -E), at(a, E), at(b, E), at(b, -E)], y - .06, wood, .6);
    for (const s of [-1, 1]) quad(solid, P(a, s * 1.0, y + .02), P(b, s * 1.0, y + .02), P(b, s * 1.0, y - .26), P(a, s * 1.0, y - .26), rgb(hex, .8)); });
  for (const s of [-1, 1]) { const { corners, posts } = side(s); let was = null;
    posts.forEach(([x, z, d], i) => { const q = posts[i + 1] || posts[i - 1], u = line([x, z], q).u, y = slope(clamp(d, 0, S.far)), g = K.ground(x, z), foot = Math.min(y - .3, g - .3), top = y + RAIL, now = [x, top, z]; K.box([x, z], u, .1, top - .02 - foot, .1, foot, hex, .92 + (i % 3) * .05);
      if (was) { K.beam([was[0], was[1] + .01, was[2]], [now[0], now[1] + .01, now[2]], .065, hex, 1.05, .03); K.beam([was[0], was[1] - .48, was[2]], [now[0], now[1] - .48, now[2]], .028, hex, 1, .055); } was = now; });
    for (let i = 0; i + 1 < corners.length; i++) { const Q = line(corners[i], corners[i + 1]); K.wallIn(four(Q, -.03, Q.L + .03, -.06, .06)); } }
  if (T) { const before = T.deckAt; T.deckAt = (x, z) => { const a = before?.(x, z) ?? null, b = S.deckAt(x, z); return b == null ? a : a == null ? b : Math.max(a, b); }; }
  return S;
}
