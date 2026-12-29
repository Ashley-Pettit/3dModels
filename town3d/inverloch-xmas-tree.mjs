// The town's Christmas tree, on the lawn outside The Hub, 16 A'Beckett Street, between the war memorial's bricks and the yellow Visitor Information sign. From Rod's four photos of 28 December 2026
// ("Create model of the Christmas tree that can be enabled/disabled by admin or time of year"). None of them is in here. It took over from a made-up one on The Glade's lawn.
//
// Six metres of green tinsel boughs, tall and slim, in a red tub, hung with red and gold baubles that get smaller towards the top, inside a square of white picket fence. Where it stands is worked out from three of the photos,
// against the clock, the bin, the memorial and the sign: good to a metre or so. The fence is square with the street. Its height is off the fence's panels, taken to be the usual 2.4 m.
// It's there at Christmas (SEASON), unless Ash has it up all year or not at all (Settings, Just you): app.html, invXmasDay. Nothing of it's fetched or made till it's wanted.
export const AT = [-188.2, -368.7], HIGH = 6.1, WIDE = .97, FENCE = 1.2;     // metres: its middle, how high its top is, how far out its lowest boughs are, and half its fence's side
export const SEASON = [[12, 1], [1, 6]];                                     // the first and last days it's up, a month and a day each. The dates are a guess: it was up on 28 December
const U = [.99172, .1284], TAU = Math.PI * 2, HEM = .62, LINES = 26;          // U: along A'Beckett Street
const lin = hex => [hex >> 16 & 255, hex >> 8 & 255, hex & 255].map(v => ((v / 255) ** 2.2));
const dice = seed => () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
// is it up, on this day of the year, in Inverloch?
export function inSeason(now = new Date()) { const p = Object.fromEntries(new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", month: "numeric", day: "numeric" }).formatToParts(now).map(q => [q.type, +q.value])), d = p.month * 100 + p.day, [[a, b], [c, e]] = SEASON; return d >= a * 100 + b || d <= c * 100 + e; }
// how far out its boughs come at a height, off the first photo
const SIDE = [[HEM, WIDE], [1.6, .84], [2.6, .65], [3.6, .46], [4.8, .31], [HIGH - .08, .04]];
export const reach = y => { for (let i = 0; i + 1 < SIDE.length; i++) { const [a, r] = SIDE[i], [b, q] = SIDE[i + 1]; if (y <= b) return r + (q - r) * Math.max(0, y - a) / (b - a); } return .04; };
// its fence: four corners, square with the street
export const ring = (r = FENCE) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [AT[0] + (U[0] * u - U[1] * v) * r, AT[1] + (U[1] * u + U[0] * v) * r]);

// everything about it as triangles, round its own foot (0, 0, 0). ground(x, z): how much higher the lawn is there than at its foot. [the boughs and the fence, the baubles and the tub, which shine]
export function shapes({ small = false, ground = () => 0 } = {}) {
  const rnd = dice(1228), pick = L => L[Math.floor(rnd() * L.length)];
  const mesh = () => { const P = [], N = [], C = [];
    const tri = (a, b, c, col, n) => { if (!n) { const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]); n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); } for (const p of [a, b, c]) { P.push(...p); N.push(...n); C.push(...col); } };
    const quad = (a, b, c, d, col, n) => { tri(a, b, c, col, n); tri(a, c, d, col, n); };
    // a ball, lit as if it were round
    const G = (1 + Math.sqrt(5)) / 2, V = [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]].map(p => p.map(v => v / Math.hypot(1, G))), I = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const ball = (x, y, z, r, col, fine) => { const add = v => { P.push(x + v[0] * r, y + v[1] * r, z + v[2] * r); N.push(...v); C.push(...col); }, mid = (a, b) => { const m = a.map((q, i) => q + b[i]), l = Math.hypot(...m); return m.map(q => q / l); }; for (const f of I) { const [a, b, c] = f.map(i => V[i]); if (!fine) { add(a); add(b); add(c); continue; } const p = mid(a, b), q = mid(b, c), s = mid(c, a); for (const t of [[a, p, s], [p, b, q], [s, q, c], [p, q, s]]) t.forEach(add); } };
    // a drum: from y0 to y1, n sides, lit as if it were round
    const drum = (y0, y1, r0, r1, n, col, lid) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; quad(p(a, r0, y0), p(b, r0, y0), p(b, r1, y1), p(a, r1, y1), col); if (lid) tri([0, y1, 0], p(a, r1, y1), p(b, r1, y1), lid); } };
    return { tri, quad, ball, drum, done: () => ({ positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(C) }) }; };
  const S = mesh(), B = mesh(), on = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

  // the tub, with a lip round the top, and the dark inside of the tree, so you don't see through
  B.drum(-.12, .56, .74, .78, small ? 14 : 20, lin(0xb01c22), lin(0x231a14)); B.drum(.49, .545, .8, .8, small ? 14 : 20, lin(0xc4262b)); S.drum(.5, HIGH - .25, WIDE * .8, .03, 12, lin(0x0f2a18));
  // the boughs: line on line of short tinsel sprigs, each hanging out and down to a point, no two quite the same
  const GREEN = [0x1d4d2e, 0x245a36, 0x173f26, 0x2a6640].map(lin), rows = small ? 20 : LINES, gap = (HIGH - HEM - .12) / rows;
  for (let k = 0; k < rows; k++) { const y0 = HEM + .1 + k * gap, r = reach(y0), n = Math.max(5, Math.round(r * (small ? 17 : 21)));
    for (let i = 0; i < n; i++) { const a = (i + (k % 2) * .5 + (rnd() - .5) * .5) / n * TAU, R = r * (.92 + .16 * rnd()), y = y0 + (rnd() - .5) * .1, da = TAU / n * .72, col = pick(GREEN), tip = col.map(v => v * 1.4), dark = col.map(v => v * .72), l = gap * 1.5;
      const inn = on(a, R * .55, Math.min(HIGH - .06, y + l * .9)), left = on(a - da, R * .8, y + l * .25), right = on(a + da, R * .8, y + l * .25), back = on(a, R * .9, y + l * .42), end = on(a, R + .05, y - l * .45); S.tri(inn, left, back, dark); S.tri(inn, back, right, col); S.tri(left, end, back, col); S.tri(back, end, right, tip); } }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; S.tri(on(a, .07, HIGH - .34), on(a + TAU / 5, .07, HIGH - .34), [0, HIGH, 0], pick(GREEN)); }
  // the baubles: red and gold, as big as a head at the bottom and as small as an egg at the top, spread the way seeds are on a cone so there's no pattern to them
  { const RED = [0xb5121b, 0xc81e25].map(lin), GOLD = [0xc99a2e, 0xd8ae45].map(lin), n = small ? 78 : 112; for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = 1 - Math.sqrt(1 - t * .985), y = HEM + .16 + u * (HIGH - HEM - .5), a = i * 2.39996 + (rnd() - .5) * .5, big = 1 - u, s = (.04 + .075 * big) * (rnd() < .3 ? .62 : 1); B.ball(...on(a, reach(y) + s * .55, y), s, pick(rnd() < .56 ? RED : GOLD), !small && s > .092); } }

  // the fence: a square post at each corner, two rails, and round-topped pickets outside them
  { const R = ring().map(([x, z]) => [x - AT[0], z - AT[1]]), W = lin(0xf2f2ef), W2 = lin(0xdedfdc), each = 17, H = 1.02;
    const box = (x, z, y, w, h, col) => { const q = (i, j, k) => [x + (U[0] * i - U[1] * k) * w, y + j * h, z + (U[1] * i + U[0] * k) * w]; for (const f of [[[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]], [[1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]], [[1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]], [[-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]]) S.quad(...f.map(c => q(...c)), col); };
    for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), e = [dx / L, dz / L], o = [e[1], -e[0]], out = o[0] * a[0] + o[1] * a[1] > 0 ? 1 : -1, ya = ground(...a), yb = ground(...b), y = u => ya + (yb - ya) * u / L, p = (u, d, h) => [a[0] + e[0] * u + o[0] * out * d, y(u) + h, a[1] + e[1] * u + o[1] * out * d];
      box(a[0], a[1], ya - .12, .05, 1.2, W); box(a[0], a[1], ya + 1.081, .06, .035, W2);
      for (const h of [.2, .74]) { const u0 = .055, u1 = L - .055, f = (d0, h0, d1, h1) => S.quad(p(u0, d0, h + h0), p(u1, d0, h + h0), p(u1, d1, h + h1), p(u0, d1, h + h1), W2); f(.016, 0, .016, .08); f(-.016, .08, -.016, 0); f(.016, .08, -.016, .08); f(-.016, 0, .016, 0); }
      for (let j = 0; j < each; j++) { const u = (j + 1) / (each + 1) * L, lo = Math.max(.05, ground(...p(u, .03, 0).filter((_, k) => k !== 1)) - y(u) + .05), w = .034; for (const d of [.022, .04]) { S.quad(p(u - w, d, lo), p(u + w, d, lo), p(u + w, d, H - .04), p(u - w, d, H - .04), W); S.quad(p(u - w, d, H - .04), p(u + w, d, H - .04), p(u + w * .55, d, H), p(u - w * .55, d, H), W); }
        for (const s of [-1, 1]) S.quad(p(u + s * w, .022, lo), p(u + s * w, .04, lo), p(u + s * w, .04, H - .04), p(u + s * w, .022, H - .04), W2); S.quad(p(u - w * .55, .022, H), p(u + w * .55, .022, H), p(u + w * .55, .04, H), p(u - w * .55, .04, H), W2); } } }
  return [S, B].map(q => q.done());
}

// up and down again: X.setEnabled(on, where you are). False if you're standing where it goes: it waits till you've moved. It's all made as it goes up, and let go of as it's packed away
export function installXmasTree(THREE, T, m, { grid, small = false } = {}) {
  const X = { enabled: false, setEnabled, frame() {}, dispose, at: AT }, Y = () => m.groundAt(...AT); let parts = null, wall = null, dead = false;
  const inside = (p, by) => p && Math.max(Math.abs((p.x - AT[0]) * U[0] + (p.z - AT[1]) * U[1]), Math.abs((p.z - AT[1]) * U[0] - (p.x - AT[0]) * U[1])) < FENCE + (p.radius ?? .35) + by;
  // (the fence doesn't stop you, as no fence does. The tree does: Ash's rule for big ones)
  function up() { const y = Y(), ground = (x, z) => m.groundAt(AT[0] + x, AT[1] + z) - y, matrix = () => new THREE.Matrix4().makeTranslation(AT[0], y, AT[1]).elements, [body, shiny] = shapes({ small, ground });
    parts = m.addParts([{ ...body, color: [1, 1, 1], roughness: .85, doubleSide: true, matrix: matrix() }, { ...shiny, color: [1, 1, 1], roughness: .28, metalness: .15, doubleSide: true, matrix: matrix() }]);
    wall = grid?.polygon(Object.assign(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [AT[0] + .85 * Math.sin(a), AT[1] + .85 * Math.cos(a)]; }), { tree: true, tall: true })); }
  function down() { try { parts?.remove(); } catch {} if (wall) grid?.remove?.(wall); parts = wall = null; }
  function setEnabled(on, at) { if (dead) return false; if (!on === !X.enabled) return true; if (on) { if (inside(at, .1)) return false; try { up(); } catch (e) { console.warn("Inverloch: the Christmas tree couldn't be put up", e); down(); dead = true; return false; } } else down(); X.enabled = !!on; return true; }
  function dispose() { if (dead && !parts) return; dead = true; down(); }
  return X; }
