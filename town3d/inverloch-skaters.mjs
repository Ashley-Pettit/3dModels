// Two kids at Inverloch's skate park (Ash, 25 December 2026: "Add a couple of kids staking at stake park. Keep simple for memory"). Each rolls to and fro between two of the park's own
// ramps, slower the higher they get. One goes the length of the park over the stepped box, hops off the end of it and does a kick turn on the ramp at each end; the other rocks between
// the two quarter pipes at the far end and never turns round. Nobody in particular: plain clothes and helmets, no brands.
//
// Low memory: six small shapes (72 KB) in the townspeople's own material, made by inverloch-players.mjs with its own. No pictures, no new shader, nothing fetched, no listeners, nothing solid.
// Worked out 30 times a second, and only with you within 150 m. The ramps' heights are read once, as the town opens, off what you'd walk on.
// u: metres east along the hall, v: metres out from it, as in inverloch-skate-park.mjs

const C = .9885, S = .1513, G = 6, TURN = .8, HOP = .42;  // (G: a gentler pull than the real 9.8, so they aren't too quick)
export const at = (u, v) => [-183.1 + C * (u - 8.05) + S * v, -443.2 + S * (u - 8.05) - C * v], MID = at(-17, 6), NEAR = 150;
// each one's line: how far out from the hall it is, how far along it may go, how high they've the speed for, where they hop going west and going east, and which side of the board they face
export const KIDS = [{ v: 4.3, u0: -19.4, u1: 2.05, E: .9, from: -14, turns: true, hop: [-9.2, -6.75], side: -1 }, { v: 7.8, u0: -36.65, u1: -26.85, E: 1.1, from: -31, turns: false, side: 1 }];

const LANE = [-38, 5, .1];
export function lane(kid, footY, base) { const [a, b, d] = LANE, n = Math.round((b - a) / d) + 1, H = new Float32Array(n); for (let i = 0; i < n; i++) H[i] = footY(...at(a + i * d, kid.v)) - base;
  return u => { const t = Math.max(0, Math.min(n - 1.001, (u - a) / d)), i = Math.floor(t); return H[i] + (H[i + 1] - H[i]) * (t - i); }; }

const ease = t => t * t * (3 - 2 * t);
export function skater(k, h) { const s = { k, h, u: k.from, dir: 1, face: 0, turn: 0, air: 0, low: .3, st: Math.random() * 6 };
  s.step = dt => { s.st += dt; s.air = Math.max(0, s.air - dt); const soon = h(s.u + s.dir * 1.1) - h(s.u); s.low += ((soon > .05 || s.air ? .9 : .2) - s.low) * Math.min(1, dt * 5);
    if (s.turn > 0) { const was = s.turn; s.turn = Math.max(0, was - dt); if (k.turns) s.face += Math.PI * (ease(1 - s.turn / TURN) - ease(1 - was / TURN)); if (!s.turn) { s.dir = -s.dir; if (k.turns) s.face = s.dir < 0 ? Math.PI : 0; } return; }
    const rise = (h(s.u + .1) - h(s.u - .1)) / .2, left = k.E - h(s.u), was = s.u; s.u += s.dir * Math.sqrt(2 * G * Math.max(.015, left)) * dt / Math.hypot(1, rise);
    if (k.hop) { const e = k.hop[s.dir > 0 ? 1 : 0]; if ((was - e) * (s.u - e) < 0) s.air = HOP; }
    if (left < .03 && rise * s.dir > .02 || s.u < k.u0 || s.u > k.u1) { s.u = Math.max(k.u0, Math.min(k.u1, s.u)); s.turn = k.turns ? TURN : .1; } };
  return s; }

export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const put = (M, i, x, y, z, p) => { const o = i * 16; for (let k = 0; k < 3; k++) { M[o + k] = x[k]; M[o + 4 + k] = y[k]; M[o + 8 + k] = z[k]; M[o + 12 + k] = p[k]; } M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1; };
// a limb from a to b: its shape hangs from 0 down to -1, its front the way `f` points
export const limb = (M, i, a, b, f) => { const d = add(a, b, -1), x = unit(cross(d, f)); put(M, i, x, d, unit(cross(x, d)), a); };
// where the i-th kid's pieces are, written straight into the copies' numbers: { board, thigh, shin, arm } hold both kids', `body` is that kid's own
const LEG = .315, ARM = .43;
export function pose(s, i, base, M) { const { u, h, k, low } = s, a = h(u - .2), b = h(u + .2), l = Math.hypot(.4, b - a), c = .4 / l, q = (b - a) / l, t = s.air / HOP, up = 4 * t * (1 - t), [x, z] = at(u, k.v), P = [x, base + (a + b) / 2 + .17 * up + .008, z];
  const along = [C * c, q, S * c], n = [-C * q, c, -S * q], over = cross(n, along), cf = Math.cos(s.face), sf = Math.sin(s.face), F = along.map((v, j) => v * cf + over[j] * sf), L = cross(n, F); put(M.board, i, L, n, F, P);
  const U = unit([n[0], n[1] + 1, n[2]]), D = L.map(v => v * k.side), go = s.dir * (k.turns ? s.dir : 1), W = unit(D.map((v, j) => v + F[j] * .45 * go)), hip = add(add(add(P, n, .097), U, .6 - .17 * low), D, -.05 * low), T = unit(add(U, W, .16 + .34 * low)), X = unit(cross(T, W)), Z = cross(X, T); put(M.body, 0, X, T, Z, hip);
  for (const [j, e] of [[0, -1], [1, 1]]) { const o = i * 2 + j, A = add(hip, F, .075 * e), B = add(add(P, n, .15), F, .19 * e), d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), knee = add(add([0, 1, 2].map(r => (A[r] + B[r]) / 2), D, Math.sqrt(Math.max(.0004, LEG * LEG - d * d / 4))), F, .04 * e); limb(M.thigh, o, A, knee, D); limb(M.shin, o, knee, B, D);
    const sh = add(add(hip, T, .35), X, .15 * e), w = Math.sin(s.st * 1.7 + j * 2.2 + i) * .1, lift = .5 - .45 * up - (s.turn ? .3 : 0) - .15 * low + w, r = unit(add(add(X.map(v => v * e * .85), Z, .35), [0, 1, 0], -lift)); limb(M.arm, o, sh, add(sh, r, ARM), Z); } }

export const SKIN = [0xd9a987, 0x9a6a48], SHORTS = [0x2c3850, 0x6f6049];
// the shapes, with the tools inverloch-players.mjs makes its players with: a kid each from the hips up, with a helmet; then a leg's two halves, an arm and a board with the shoes on it, one of each for all
export const kidShapes = (shape, ball) => { const kid = (tee, stripe, helmet, skin, shorts, hair) => () => { const s = shape(8).tube([[-.075, .1, .085], [.02, .118, .092]], () => shorts).tube([[0, .124, .096], [.14, .128, .096], [.2, .134, .097], [.35, .146, .094], [.42, .05, .046]], (a, i) => i === 1 ? stripe : tee).tube([[.4, .037, .04], [.48, .035, .038]], () => skin).tube(...ball(.565, .087, .112, skin, .008, 0, 4));
      for (const x of [-.15, .15]) s.tube(...ball(.345, .058, .062, tee, 0, 0, 3), x); s.tube([[.572, .101, .118], [.605, .103, .121], [.665, .072, .085], [.692, .001, .001]], () => helmet); if (hair) s.tube([[.36, .012, .012, -.135], [.45, .027, .025, -.13], [.55, .027, .025, -.105], [.575, .01, .01, -.09]], () => hair); return s; };
  return { kid0: kid(0xd9552c, 0xf1ede2, 0x202227, SKIN[0], SHORTS[0]), kid1: kid(0x2f8d84, 0xf0c14b, 0xe9e6dc, SKIN[1], SHORTS[1], 0x3a2417),
    thigh: () => shape(6).tube([[-1.09, .001, .001], [-1.04, .056, .058], [-.5, .063, .065], [.06, .07, .074]], () => 0xffffff), shin: () => shape(6).tube([[-1, .036, .04], [-.72, .042, .046]], () => 0x8b8d90).tube([[-.72, .041, .045], [-.3, .05, .053], [.05, .045, .048], [.1, .001, .001]], () => 0xffffff),
    kidArm: () => shape(6).tube([[-1.04, .001, .001], [-1.01, .021, .026], [-.86, .029, .033], [-.45, .032, .034], [.02, .038, .04]], () => 0xffffff),
    // (the grip on top, four wheels, a tip at each end, and a shoe over each truck, across the board)
    board: () => { const s = shape(), GRIP = 0x2a2b2e; s.box(-.1, .083, -.29, .1, .097, .29, GRIP);
      for (const e of [-1, 1]) for (const [q, n] of [[[-.1, .097, .29, .1, .097, .29, .07, .135, .39, -.07, .135, .39], [0, .93, -.36]], [[-.1, .083, .29, -.07, .121, .39, .07, .121, .39, .1, .083, .29], [0, -.93, .36]], [[-.07, .121, .39, -.07, .135, .39, .07, .135, .39, .07, .121, .39], [0, 0, 1]], [[-.1, .083, .29, -.1, .097, .29, -.07, .135, .39, -.07, .121, .39], [-.96, 0, .29]], [[.1, .083, .29, .07, .121, .39, .07, .135, .39, .1, .097, .29], [.96, 0, .29]]]) { const k = s.pos.length / 3; q.forEach((v, j) => s.pos.push(j % 3 === 2 ? v * e : v)); for (let j = 0; j < 4; j++) { s.nor.push(n[0], n[1], n[2] * e); s.col.push(GRIP); } s.idx.push(...(e > 0 ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3])); }
      for (const z of [-.2, .2]) { s.box(-.095, .034, z - .012, .095, .083, z + .012, 0x9ba0a4); for (const x of [-.1, .062]) s.box(x, 0, z - .028, x + .038, .056, z + .028, 0xe8dfc4); s.box(-.105, .097, z - .042, .11, .15, z + .042, 0x35383d).box(-.108, .097, z - .045, .114, .113, z + .045, 0xeeece6); } return s; } }; };
