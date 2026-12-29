// The town's Christmas tree, on the lawn out the front of The Hub, 16 A'Beckett Street, from the four photos Rod took of it on 28 December 2026 ("Create model of the Christmas tree that can be enabled/disabled by
// admin or time of year"). It's up in December and the first week of January, and Ash can put it up or pack it away for everyone whenever he likes (Settings, Just you): invXmasDay in app.html. Nothing of it's fetched
// or made while it's away. (There was a made-up one at The Glade for a day, before the photos came.)
//
// How it was measured: the four photos were solved together (about 3 pixels out in 1,600), off the Rotary clock and The Hub's posters, corner and flagpoles, which were measured already. It's 5.15 m to its tip, which
// leans 20 cm to the east, on a red drum inside a white picket fence two metres square. Red and gold baubles: big ones up to about three metres, small ones between them and all the way up. No star.
//
// Guessed: the side nobody photographed, where each bauble is (as many as in the photos, not each in its place), and that its little lights twinkle.
export const AT = [-188.32, -370.64], TURN = 5.8 * Math.PI / 180, HIGH = 5.15, LEAN = .2, FENCE = 2, DRUM = .7;   // metres: its middle, which way its fence is turned, its tip, how far over that is, the fence's sides, the drum
const TAU = Math.PI * 2, HEM = .5, C = Math.cos(TURN), S = Math.sin(TURN);
const lin = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255].map(v => ((v / 255) ** 2.2));
const dice = seed => () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
// how far out its greenery comes at a height, read off the photos
const OUT = [[.42, .74], [.62, .82], [1, .77], [1.7, .68], [2.44, .57], [3.05, .46], [3.4, .4], [4.35, .25], [4.8, .15], [HIGH, .05]];
export const reach = y => { for (let i = 1; i < OUT.length; i++) if (y <= OUT[i][0]) { const [a, p] = OUT[i - 1], [b, q] = OUT[i]; return p + (q - p) * Math.max(0, (y - a) / (b - a)); } return OUT.at(-1)[1]; };
// how far over it is at a height: straight at the bottom, bending to the east
export const over = y => LEAN * Math.max(0, (y - HEM) / (HIGH - HEM)) ** 1.6;
// the fence's corners, round its middle, and what stops you: the tree itself. (You go through the fence, as you do every one: CLAUDE.md)
export const corners = () => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [(a * C - b * S) * FENCE / 2, (a * S + b * C) * FENCE / 2]);
export const ring = () => Array.from({ length: 8 }, (_, i) => [AT[0] + (DRUM + .06) * Math.sin((i + .5) * TAU / 8), AT[1] + (DRUM + .06) * Math.cos((i + .5) * TAU / 8)]);

// everything about it as triangles, round its own foot (0, 0, 0). ground(x, z): how much higher the lawn is there than at its foot. [what's matt, the baubles, one string of lights, the other]
export function shapes({ small = false, ground = () => 0 } = {}) {
  const rnd = dice(1228), pick = L => L[Math.floor(rnd() * L.length)];
  const mesh = () => { const P = [], N = [], K = [];
    const tri = (a, b, c, col, n) => { if (!n) { const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]); n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); } const each = Array.isArray(n[0]); [a, b, c].forEach((p, i) => { P.push(...p); N.push(...(each ? n[i] : n)); K.push(...(Array.isArray(col[0]) ? col[i] : col)); }); };
    const quad = (a, b, c, d, col, n) => { tri(a, b, c, col, n); tri(a, c, d, col, n); };
    return { tri, quad, done: () => ({ positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(K) }) }; };
  // round it at a height: a from south, r out. And which way that faces, as a cone does
  const on = (a, r, y) => [over(y) + Math.sin(a) * r, y, Math.cos(a) * r], face = (a, up = .2) => { const l = Math.hypot(1, up); return [Math.sin(a) / l, up / l, Math.cos(a) / l]; };
  const M = mesh();

  // the drum: red, with a gold rim, and a dark lid
  { const n = small ? 14 : 20, RED = lin(0xa3171c), RIM = lin(0xc39a3c), LID = lin(0x14251a), top = .45, p = (i, r, y) => [Math.sin(i / n * TAU) * r, y, Math.cos(i / n * TAU) * r];
    for (let i = 0; i < n; i++) { const N = [i, i + 1, i + 1].map(k => face(k / n * TAU, 0)), N2 = [i, i + 1, i].map(k => face(k / n * TAU, 0)), side = (r, y0, y1, col) => { M.tri(p(i, r, y0), p(i + 1, r, y0), p(i + 1, r, y1), col, N); M.tri(p(i, r, y0), p(i + 1, r, y1), p(i, r, y1), col, N2); };
      side(DRUM, -.12, top - .035, RED); side(DRUM + .015, top - .035, top, RIM); M.tri([0, top, 0], p(i, DRUM + .015, top), p(i + 1, DRUM + .015, top), LID); M.tri(p(i, DRUM, top - .035), p(i + 1, DRUM + .015, top - .035), p(i, DRUM + .015, top - .035), RIM); } }

  // the dark inside of it, in rings that follow the outline, so you don't see through
  { const n = small ? 9 : 12, ys = OUT.map(q => q[0]).concat(small ? [] : [2.05, 3.9]).sort((a, b) => a - b), deep = lin(0x13261a), shade = lin(0x1b3321), k = .86; for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, y0 = ys[j] + (j ? 0 : .04), y1 = ys[j + 1] - (j === ys.length - 2 ? .06 : 0), q = [on(a, reach(ys[j]) * k, y0), on(b, reach(ys[j]) * k, y0), on(b, reach(ys[j + 1]) * k, y1), on(a, reach(ys[j + 1]) * k, y1)], N = [a, b, b, a].map(t => face(t)); const col = (i + j) % 2 ? deep : shade; M.tri(q[0], q[1], q[2], col, [N[0], N[1], N[2]]); M.tri(q[0], q[2], q[3], col, [N[0], N[2], N[3]]); } }

  // the greenery: tufts of needles all over it, thick as a brush. Each is a few long thin leaves from one spot, fanned out, darker where they start; lit as the cone they're on is, so it's soft and not glittery
  { const TINT = [0x28492a, 0x345a35, 0x1f3b22, 0x3f683d, 0x2b5030].map(lin), rows = small ? 22 : 36, each = small ? 3 : 5; let k = 0;
    for (let j = 0; j < rows; j++) { const t = (j + .5) / rows, y = HEM - .02 + (HIGH - HEM - .1) * t, r = reach(y), n = Math.max(4, Math.round(TAU * r / (small ? .23 : .155)));
      for (let i = 0; i < n; i++, k++) { const a = (i + (j % 2) * .5 + (rnd() - .5) * .5) / n * TAU, h = y + (rnd() - .5) * .08, l = (small ? .25 : .19) * (.8 + rnd() * .5) * (.62 + .38 * Math.min(1, r / .5)), root = on(a, r * .84, h), tint = pick(TINT), dark = tint.map(v => v * .5), light = tint.map(v => v * 1.35), n0 = face(a, .35), roll = rnd() * TAU;
        for (let q = 0; q < each; q++) { const w = roll + q / each * TAU, side = Math.cos(w) * .75, lift = Math.sin(w) * .75, out = r * .84 + l * (.62 + rnd() * .3), tip = on(a + side * l / Math.max(.2, r), Math.min(out, r * 1.1 + .03), h + lift * l), b = (small ? .028 : .019) + .009 * rnd(), c = [Math.cos(a) * Math.sin(w) * b, Math.cos(w) * b, -Math.sin(a) * Math.sin(w) * b];
          M.tri([root[0] - c[0], root[1] + c[1], root[2] - c[2]], [root[0] + c[0], root[1] - c[1], root[2] + c[2]], tip, [dark, dark, light], n0); } } }
    // the tip: a few more, straight up
    for (let q = 0; q < 6; q++) { const a = q / 6 * TAU, r = .05; M.tri(on(a - .5, r, HIGH - .22), on(a + .5, r, HIGH - .22), on(a + .3, .045, HIGH - (q % 2) * .06), [TINT[2], TINT[2], TINT[3]], face(a, .6)); } }

  // the baubles. In the photos: big ones, 20 cm, from the hem to three metres, as many gold as red; small ones, 10 cm, red and a few gold, in between and up to the top
  const G = (1 + Math.sqrt(5)) / 2, V0 = [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]].map(p => p.map(v => v / Math.hypot(1, G))), F0 = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(f => f.map(i => V0[i]));
  const F1 = F0.flatMap(([a, b, c]) => { const m = (p, q) => { const v = p.map((x, i) => x + q[i]), l = Math.hypot(...v); return v.map(x => x / l); }, d = m(a, b), e = m(b, c), f = m(c, a); return [[a, d, f], [d, b, e], [f, e, c], [d, e, f]]; });
  const B = mesh(), ball = ([x, y, z], r, col, fine) => { for (const f of fine ? F1 : F0) B.tri(...f.map(v => [x + v[0] * r, y + v[1] * r, z + v[2] * r]), col, f); };
  const RED = [0xb0121b, 0xa50f1a, 0xb91a20].map(lin), GOLD = [0xc7a03a, 0xb8922f, 0xd0ab4c].map(lin), hung = [];
  const hang = (y, a, r, gold, fine) => { const p = on(a, reach(y) + r * .45, y); if (hung.some(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < q[3] + r + .012)) return false; hung.push([...p, r]); ball(p, r, pick(gold ? GOLD : RED), fine); return true; };
  for (let i = 0, k = 0; i < 62; i++) { const t = (i + .5) / 62, y = .62 + 2.5 * (1 - (1 - t) ** .82), a = i * 2.39996 + rnd() * .5; if (hang(y, a, .088 + rnd() * .016, k % 2, true)) k++; }
  for (let i = 0; i < 64; i++) { const t = (i + .5) / 64, y = 1 + (HIGH - 1.4) * t, a = i * 2.39996 + 1.1 + rnd() * .6; hang(y, a, y > 4.3 ? .042 : .05, i % 5 > 2, false); }

  // the little lights, warm, every second one on the other string: they show when the sun's off them
  const L1 = mesh(), L2 = mesh(), warm = lin(0xffe2a8); for (let i = 0, n = small ? 70 : 120; i < n; i++) { const t = (i + .5) / n, y = HEM + .15 + (HIGH - HEM - .4) * (1 - (1 - t) ** .7), a = i * 2.39996 + 2.2, r = .017, [x, , z] = on(a, reach(y) * 1.05 + .035, y), q = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]].map(p => [x + p[0], y, z + p[2]]), m = i % 2 ? L1 : L2; for (let k = 0; k < 4; k++) for (const s of [1, -1]) { const c = q[k], d = q[(k + 1) % 4], e = [x, y + s * r * 1.4, z]; s > 0 ? m.tri(d, c, e, warm) : m.tri(c, d, e, warm); } }

  // the fence: four white panels, two rails and twelve pointed pickets each, and a square post at every corner
  { const W = lin(0xeef0ef), W2 = lin(0xdfe2e2), R = corners(), each = 12;
    const box = (x, y0, z, hw, y1, hd, u, v, col, lid = true) => { const q = (a, b, y) => [x + a * hw * u[0] + b * hd * v[0], y, z + a * hw * u[1] + b * hd * v[1]], ring = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 4; i++) { const a = ring[i], b = ring[(i + 1) % 4]; M.quad(q(...a, y0), q(...b, y0), q(...b, y1), q(...a, y1), col); } if (lid) M.quad(...ring.map(a => q(...a, y1)), col); };
    for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4], u = [(b[0] - a[0]) / FENCE, (b[1] - a[1]) / FENCE], v = [-u[1], u[0]], ya = ground(...a), yb = ground(...b), y = s => ya + (yb - ya) * s / FENCE, at = (s, o) => [a[0] + u[0] * s + v[0] * o, a[1] + u[1] * s + v[1] * o];
      box(a[0], ya - .1, a[1], .042, ya + .955, .042, u, v, W);
      // (v points in, towards the tree. The rails are 3 cm thick and the pickets go up the outside of them, 5 mm off)
      for (const [h0, h1] of [[.07, .15], [.76, .84]]) { const p = (s, o, h) => { const [x, z] = at(s, o); return [x, y(s) + h, z]; }, s0 = .045, s1 = FENCE - .045, o0 = -.015, o1 = .015; M.quad(p(s1, o0, h0), p(s0, o0, h0), p(s0, o0, h1), p(s1, o0, h1), W2); M.quad(p(s0, o1, h0), p(s1, o1, h0), p(s1, o1, h1), p(s0, o1, h1), W2); M.quad(p(s0, o1, h1), p(s1, o1, h1), p(s1, o0, h1), p(s0, o0, h1), W2); M.quad(p(s0, o0, h0), p(s1, o0, h0), p(s1, o1, h0), p(s0, o1, h0), W2); }
      for (let k = 0; k < each; k++) { const s = .042 + (FENCE - .084) * (k + .5) / each, w = .034, foot = y(s) + .035, top = y(s) + .895, p = (d, o, h) => { const [x, z] = at(s + d, o); return [x, h, z]; }; for (const [o, turn] of [[-.032, 1], [-.02, -1]]) { const d = w * turn; M.quad(p(d, o, foot), p(-d, o, foot), p(-d, o, top), p(d, o, top), W); M.quad(p(d, o, top), p(-d, o, top), p(-d * .45, o, top + .035), p(d * .45, o, top + .035), W); }
        for (const d of [w, -w]) { const q = [p(d, -.032, foot), p(d, -.02, foot), p(d, -.02, top), p(d, -.032, top)]; if (d > 0) q.reverse(); M.quad(...q, W2); } } } }
  return [M, B, L1, L2].map(q => q.done());
}

// up and down again: X.setEnabled(on, where you are). False if you're standing where it goes: it waits till you've moved. It's all made as it goes up, and let go of as it's packed away.
// frame(): the two strings of lights take turns, near enough to see
export function installXmasTree(THREE, T, m, { grid, small = false } = {}) {
  const X = { enabled: false, setEnabled, frame, dispose, at: AT }, Y = () => m.groundAt(...AT); let parts = null, wall = null, turn = 0, next = 0, dead = false;
  const inside = (p, by) => { if (!p) return false; const a = p.x - AT[0], b = p.z - AT[1], r = FENCE / 2 + (p.radius ?? .35) + by; return Math.abs(a * C + b * S) < r && Math.abs(b * C - a * S) < r; };
  function up() { const y = Y(), ground = (x, z) => m.groundAt(AT[0] + x, AT[1] + z) - y, matrix = () => new THREE.Matrix4().makeTranslation(AT[0], y, AT[1]).elements, [body, balls, a, b] = shapes({ small, ground }), lit = { color: [1, 1, 1], roughness: .4 };
    parts = m.addParts([{ ...body, color: [1, 1, 1], roughness: .85, doubleSide: true, matrix: matrix() }, { ...balls, color: [1, 1, 1], roughness: .28, metalness: .15, matrix: matrix() }, { ...a, ...lit, matrix: matrix() }, { ...b, ...lit, matrix: matrix() }]);
    glow(); wall = grid?.polygon(ring()); }
  function down() { try { parts?.remove(); } catch {} if (wall) grid?.remove?.(wall); parts = wall = null; }
  const glow = () => { try { parts.setEmissive(2, 1, .74, .34, turn ? 1.5 : .5); parts.setEmissive(3, 1, .74, .34, turn ? .5 : 1.5); } catch {} };
  function setEnabled(on, at) { if (dead) return false; if (!on === !X.enabled) return true; if (on) { if (inside(at, .1)) return false; try { up(); } catch (e) { console.warn("Inverloch: the Christmas tree couldn't be put up", e); down(); dead = true; return false; } } else down(); X.enabled = !!on; return true; }
  function frame(now, pos) { if (!parts || now < next) return; next = now + 900; if (!pos || Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 160) return; turn ^= 1; glow(); }
  function dispose() { if (dead && !parts) return; dead = true; down(); }
  return X; }
