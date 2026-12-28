// The town's Christmas tree, on the flat of the lawn at The Glade, between the Soundshell and The Esplanade. It's only there while Ash has it switched on for everyone (Settings, Just you), and nothing of it's
// fetched or made till then (Rod, 28 December 2026: "Market, Carnival & Christmas tree can be enabled by Admin to permanently display seasonal features". Ash: "yes both").
//
// It's made up. Inverloch's carols are sung here every December, but nobody's sent a photo of a tree. Eight metres and a bit, with a star, baubles, gold tinsel, two strings of lights that take turns, a few
// presents and a white picket fence that keeps you off it. It stands clear of every stall on market day (tools/test-inverloch-xmas-tree.mjs).
export const AT = [41, -200.5], HIGH = 8.5, WIDE = 2.5, FENCE = 3;          // metres: its middle, how high its star goes, and how far out its lowest boughs and its fence are
export const FROM = [12.5, -214];                                           // the foot of The Esplanade's steps: what its sign faces
const TAU = Math.PI * 2, FACE = Math.atan2(FROM[0] - AT[0], FROM[1] - AT[1]), TIERS = 11, HEM = .95, STEP = .64;
const lin = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255].map(v => ((v / 255) ** 2.2));
const dice = seed => () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
// how far out its boughs come at a height
export const reach = y => WIDE * Math.max(.02, 1 - .93 * Math.max(0, y - HEM) / ((TIERS - 1) * STEP)) ** .9;
// its fence: eight corners, with a flat side towards the steps
export const ring = () => Array.from({ length: 8 }, (_, i) => { const a = FACE + (i + .5) * TAU / 8; return [AT[0] + FENCE * Math.sin(a), AT[1] + FENCE * Math.cos(a)]; });

// everything about it as triangles, round its own foot (0, 0, 0). ground(x, z): how much higher the lawn is there than at its foot. [what doesn't change, one string of lights, the other, the star]
export function shapes({ small = false, ground = () => 0 } = {}) {
  const rnd = dice(1225), pick = L => L[Math.floor(rnd() * L.length)];
  const mesh = () => { const P = [], N = [], C = [];
    const tri = (a, b, c, col, n) => { if (!n) { const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]); n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); } for (const p of [a, b, c]) { P.push(...p); N.push(...n); C.push(...col); } };
    const quad = (a, b, c, d, col, n) => { tri(a, b, c, col, n); tri(a, c, d, col, n); };
    // a box standing on something: its middle, half its size, turned
    const box = (x, y, z, w, h, d, turn, col) => { const c = Math.cos(turn), s = Math.sin(turn), q = (i, j, k) => [x + i * w * c + k * d * s, y + j * h, z - i * w * s + k * d * c]; quad(q(-1, 0, 1), q(1, 0, 1), q(1, 1, 1), q(-1, 1, 1), col); quad(q(1, 0, -1), q(-1, 0, -1), q(-1, 1, -1), q(1, 1, -1), col); quad(q(1, 0, 1), q(1, 0, -1), q(1, 1, -1), q(1, 1, 1), col); quad(q(-1, 0, -1), q(-1, 0, 1), q(-1, 1, 1), q(-1, 1, -1), col); quad(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1), col); };
    // a ball, lit as if it were round
    const G = (1 + Math.sqrt(5)) / 2, V = [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]].map(p => p.map(v => v / Math.hypot(1, G))), I = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const ball = (x, y, z, r, col) => { for (const f of I) for (const i of f) { P.push(x + V[i][0] * r, y + V[i][1] * r, z + V[i][2] * r); N.push(...V[i]); C.push(...col); } };
    // a bulb: eight little faces
    const bulb = (x, y, z, r, col) => { const q = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]].map(p => [x + p[0], y + p[1], z + p[2]]); for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const a = q[i], b = q[(i + 1) % 4], t = [x, y + s * r * 1.3, z]; s > 0 ? tri(a, b, t, col) : tri(b, a, t, col); } };
    // a drum: from y0 to y1, n sides
    const drum = (y0, y1, r0, r1, n, col, lid) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; quad(p(a, r0, y0), p(b, r0, y0), p(b, r1, y1), p(a, r1, y1), col); if (lid) tri([0, y1, 0], p(a, r1, y1), p(b, r1, y1), lid); } };
    return { tri, quad, box, ball, bulb, drum, done: () => ({ positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(C) }) }; };
  const S = mesh(), on = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

  // the tub, the trunk, and the dark inside of it, so you don't see through
  S.drum(-.12, .62, .6, .7, 12, lin(0x9c2128), lin(0x3a2c22)); S.drum(.5, .6, .705, .715, 12, lin(0xd9a93c)); S.drum(.5, 1.5, .14, .13, 6, lin(0x5a4230)); S.drum(1.15, HIGH - .75, WIDE * .62, .06, 10, lin(0x14341f));
  // the boughs: tier on tier of them, each hanging out and down to a point, two deep, no two quite the same
  const GREEN = [0x1f5434, 0x26613c, 0x194729, 0x2c6a43].map(lin), hung = [];
  for (let k = 0; k < TIERS; k++) { const f = k / (TIERS - 1), y0 = HEM + k * STEP, r = reach(y0), n = Math.max(7, Math.round((small ? 16 : 20) - 12 * f));
    for (const deep of [0, 1]) for (let i = 0; i < n; i++) { const a = (i + deep * .5 + (rnd() - .5) * .3) / n * TAU, R = r * (deep ? .82 : 1) * (.94 + .12 * rnd()), y = y0 + (deep ? .27 : 0) + (rnd() - .5) * .07, da = TAU / n * .62, col = pick(GREEN), tip = col.map(v => v * 1.35), dark = col.map(v => v * .78);
      const inn = on(a, R * .16, y + .9 - .3 * f), left = on(a - da, R * .62, y + .27), right = on(a + da, R * .62, y + .27), back = on(a, R * .64, y + .38), end = on(a, R, y - .1); S.tri(inn, left, back, dark); S.tri(inn, back, right, col); S.tri(left, end, back, col); S.tri(back, end, right, tip); if (!deep && k < TIERS - 1) hung.push([a, R, y, k, i]); } }
  // baubles off the tips, one bough in three
  const BALLS = [0xc4202c, 0xe0a83a, 0xc9d0d4, 0x2a62b5, 0xc4202c, 0xe0a83a].map(lin);
  for (const [a, R, y, k, i] of hung) if ((i + k) % (small ? 4 : 3) === 0) { const s = .15 - .05 * k / TIERS; S.ball(...on(a, R * .96, y - .1 - s), s, BALLS[(i * 5 + k * 3) % BALLS.length]); }
  // gold tinsel, winding up it one way
  { const T = small ? 130 : 200, G1 = lin(0xffd968), G2 = lin(0xe0a83c); let was = null; for (let i = 0; i <= T; i++) { const u = i / T, y = HEM + .35 + u * (HIGH - HEM - 1.75) - .07 * Math.abs(Math.sin(u * 60)), a = -u * 5.5 * TAU, r = reach(y) * .9, w = i % 2 ? .075 : .03, now = [on(a, r + .05, y - w), on(a, r + .02, y + w)]; if (was) S.quad(was[0], now[0], now[1], was[1], i % 2 ? G1 : G2); was = now; } }
  // the lights, the other way, every second one on the other string
  const A = mesh(), B = mesh(), warm = lin(0xffe2a8); { const L = small ? 84 : 130; for (let i = 0; i < L; i++) { const u = (i + .5) / L, v = 1 - (1 - u) ** .62, y = HEM + .12 + v * (HIGH - HEM - 1.45), a = 1 + 6.4 * TAU * v; (i % 2 ? A : B).bulb(...on(a, reach(y) * .97 + .02, y), .042, warm); } }
  // the star: five points, thick in the middle, one face to the steps and one to the Soundshell
  const Z = mesh(); { const y = HIGH - .5, c = Math.cos(FACE), s = Math.sin(FACE), p = (a, r, d) => { const u = Math.sin(a) * r, h = Math.cos(a) * r; return [u * c + d * s, y + h, -u * s + d * c]; }, gold = lin(0xffd24a), deep = lin(0xe0a02c); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU, r0 = i % 2 ? .2 : .5, r1 = i % 2 ? .5 : .2; for (const d of [.13, -.13]) { const q = [p(0, 0, d), p(a, r0, 0), p(b, r1, 0)]; Z.tri(...(d > 0 ? [q[0], q[2], q[1]] : q), i % 2 ? gold : deep); } } }

  // presents round the tub, on the lawn
  for (const [a, r, w, h, d, box, tie] of [[.3, 1.35, .3, .34, .24, 0xb3222e, 0xf0e2b4], [1.25, 1.55, .22, .5, .22, 0x2b5da8, 0xe6e9ec], [2.2, 1.3, .36, .24, .28, 0x2f7a48, 0xd8353f], [3.3, 1.5, .26, .3, .26, 0xe0b13f, 0xb3222e], [4.25, 1.4, .32, .4, .22, 0xe9e4da, 0x2f7a48], [5.2, 1.6, .24, .26, .3, 0x7a3f93, 0xf0c14e]]) { const [x, , z] = on(a + FACE, r, 0), y = ground(x, z) - .03, t = a * 2.3, T = lin(tie);
    S.box(x, y, z, w, h, d, t, lin(box)); S.box(x, y, z, .035, h + .012, d + .012, t, T); S.box(x, y, z, w + .012, h + .012, .035, t, T); for (const e of [-1, 1]) { const c = Math.cos(t + .6), s = Math.sin(t + .6), Y = y + h + .012, q = (u, v, up) => [x + e * u * c + v * s, Y + up, z - e * u * s + v * c]; S.quad(q(0, 0, 0), q(.13, -.06, .02), q(.17, 0, .1), q(.12, .06, .02), T); } }

  // the fence: a post at each corner, two rails, and pickets with points on
  { const R = ring().map(([x, z]) => [x - AT[0], z - AT[1]]), W = lin(0xeeeae0), W2 = lin(0xd9d4c8), each = small ? 6 : 9;
    for (let i = 0; i < 8; i++) { const a = R[i], b = R[(i + 1) % 8], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = Math.atan2(-dz, dx), ya = ground(...a), yb = ground(...b), nx = dz / L, nz = -dx / L, at = (u, o = 0) => [a[0] + dx * u + nx * o, a[1] + dz * u + nz * o];
      S.box(a[0], ya - .1, a[1], .045, .92, .045, t + TAU / 16, W);
      // (nx, nz: out from the tree. The pickets are on the outside of the rails, 5 mm off them)
      const out = nx * a[0] + nz * a[1] > 0 ? 1 : -1, y = u => ya + (yb - ya) * u;
      for (const h of [.2, .52]) { const p = (u, o, up) => { const [x, z] = at(u, o * out); return [x, y(u) + h + up, z]; }, u0 = .055 / L, u1 = 1 - .055 / L; S.quad(p(u0, .014, 0), p(u1, .014, 0), p(u1, .014, .07), p(u0, .014, .07), W2); S.quad(p(u0, -.014, 0), p(u0, -.014, .07), p(u1, -.014, .07), p(u1, -.014, 0), W2); S.quad(p(u0, .014, .07), p(u1, .014, .07), p(u1, -.014, .07), p(u0, -.014, .07), W2); }
      for (let j = 0; j < each; j++) { const u = (j + 1) / (each + 1), [x, z] = at(u, .019 * out), [x2, z2] = at(u, .036 * out), g = Math.min(ground(x, z), y(u) + .1) + .05, e = [dx / L * .038, dz / L * .038], q = (X, Z, s, h) => [X + s * e[0], g + h, Z + s * e[1]];
        for (const [X, Z] of [[x2, z2], [x, z]]) { S.quad(q(X, Z, -1, 0), q(X, Z, 1, 0), q(X, Z, 1, .63), q(X, Z, -1, .63), W); S.tri(q(X, Z, -1, .63), q(X, Z, 1, .63), q(X, Z, 0, .71), W); } for (const s of [-1, 1]) S.quad(q(x2, z2, s, 0), q(x, z, s, 0), q(x, z, s, .63), q(x2, z2, s, .63), W); } } }
  return [S, A, B, Z].map(q => q.done());
}

// the board on the side towards the steps: where its corners go, and what it says
export const BOARD = { wide: 1.5, high: .4, low: .24, off: .062, says: "Merry Christmas" };
export function board(ground = () => 0) { const r = FENCE * Math.cos(TAU / 16) + BOARD.off, c = Math.cos(FACE), s = Math.sin(FACE), y = ground(s * r, c * r) + BOARD.low, p = (u, h) => [s * r + u * c, y + h, c * r - u * s], w = BOARD.wide / 2, q = [[p(-w, 0), 0, 0], [p(w, 0), 1, 0], [p(w, BOARD.high), 1, 1], [p(-w, BOARD.high), 0, 1]], P = [], U = []; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k][0]); U.push(q[k][1], q[k][2]); } return { positions: new Float32Array(P), uvs: new Float32Array(U) }; }
export function letters(make = () => document.createElement("canvas")) { const c = make(); c.width = 512; c.height = 136; const g = c.getContext("2d"); g.fillStyle = "#8f1f29"; g.fillRect(0, 0, 512, 136); g.strokeStyle = "#e8c36a"; g.lineWidth = 5; g.strokeRect(9, 9, 494, 118); g.fillStyle = "#fbf3dc"; g.font = "italic 700 62px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(BOARD.says, 256, 72, 460); return c; }

// up and down again: X.setEnabled(on, where you are). False if you're standing where it goes: it waits till you've moved. It's all made as it goes up, and let go of as it's packed away.
// frame(): the two strings of lights take turns, near enough to see
export function installXmasTree(THREE, T, m, { grid, small = false, canvas } = {}) {
  const X = { enabled: false, setEnabled, frame, dispose, at: AT }, Y = () => m.groundAt(...AT); let parts = null, wall = null, sheet = null, turn = 0, next = 0, dead = false;
  const inside = (p, by) => p && Math.hypot(p.x - AT[0], p.z - AT[1]) < FENCE + (p.radius ?? .35) + by;
  function up() { const y = Y(), ground = (x, z) => m.groundAt(AT[0] + x, AT[1] + z) - y, matrix = () => new THREE.Matrix4().makeTranslation(AT[0], y, AT[1]).elements, [body, a, b, star] = shapes({ small, ground }), lit = { color: [1, 1, 1], roughness: .4 }; sheet = letters(canvas);
    parts = m.addParts([{ ...body, color: [1, 1, 1], roughness: .78, doubleSide: true, matrix: matrix() }, { ...a, ...lit, matrix: matrix() }, { ...b, ...lit, matrix: matrix() }, { ...star, ...lit, doubleSide: true, matrix: matrix() }, { ...board(ground), map: sheet, color: [1, 1, 1], roughness: .7, doubleSide: true, matrix: matrix() }]);
    try { parts.setEmissive(3, 1, .72, .2, .9); } catch {} glow(); wall = grid?.polygon(ring()); }
  function down() { try { parts?.remove(); } catch {} if (wall) grid?.remove?.(wall); if (sheet?.width) sheet.width = sheet.height = 0; /* (Safari keeps a picture until it next clears up) */ parts = wall = sheet = null; }
  const glow = () => { try { parts.setEmissive(1, 1, .74, .34, turn ? 1.5 : .35); parts.setEmissive(2, 1, .74, .34, turn ? .35 : 1.5); } catch {} };
  function setEnabled(on, at) { if (dead) return false; if (!on === !X.enabled) return true; if (on) { if (inside(at, .1)) return false; try { up(); } catch (e) { console.warn("Inverloch: the Christmas tree couldn't be put up", e); down(); dead = true; return false; } } else down(); X.enabled = !!on; return true; }
  function frame(now, pos) { if (!parts || now < next) return; next = now + 900; if (!pos || Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 160) return; turn ^= 1; glow(); }
  function dispose() { if (dead && !parts) return; dead = true; down(); }
  return X; }
