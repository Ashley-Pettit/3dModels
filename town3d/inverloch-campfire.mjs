// Scouts round the fire pit by their hall on Reilly Street, Inverloch (Ash, 25 December 2026: "Add scouts near the scout hall"). Three toast marshmallows, two sit on the log, and
// their leader in the big hat waves when you walk up. Nobody in particular: navy shirts with a yoke in green (Scouts) or yellow (Cubs) and a scarf, in plain shapes, with no badges
// or emblems. The scarf's colours are a guess. (There's no fire in Rod's photos: the marshmallows need one.)
//
// Low memory: ten small shapes (149 KB) in the townspeople's own material, made by inverloch-players.mjs with its own. No pictures, no new shader, nothing fetched, no listeners, nothing
// solid. Worked out 30 times a second, and only with you within 90 m.
// u: metres east along the hall's north wall, v: metres south, as in inverloch-scouts.mjs (which draws the pit and the log; the test checks they still agree)

const O = [-147.51, -597.84], A = [.98405, .1779], B = [-.1779, .98405], LEG = .315, ARM = .43;
export const at = (u, v) => [O[0] + A[0] * u + B[0] * v, O[1] + A[1] * u + B[1] * v], FIRE = [-1.3, 21.25], LOG = [[1.72, 22.65], [1.6, 21.15], .4], NEAR = 90, HELLO = 9;
// who: where they stand, which of the four they are (below), how big, what they're doing, and how far off the ground (on the flat stones round the pit)
const on = t => [LOG[0][0] + (LOG[1][0] - LOG[0][0]) * t - .03, LOG[0][1] + (LOG[1][1] - LOG[0][1]) * t];
export const SCOUTS = [{ at: [-1.75, 19.8], kind: 0, does: "toast", up: .035 }, { at: [-2.78, 21.35], kind: 1, does: "toast", size: .92, up: .035 }, { at: [-2.05, 22.55], kind: 2, does: "toast" },
  { at: on(.24), kind: 1, does: "sit", size: .92 }, { at: on(.76), kind: 0, does: "sit" }, { at: [.05, 19.75], kind: 3, does: "stand", size: 1.27 }];

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, UP = [0, 1, 0];
const put = (M, i, x, y, z, p, s = 1, long = s) => { const o = i * 16; for (let k = 0; k < 3; k++) { M[o + k] = x[k] * s; M[o + 4 + k] = y[k] * long; M[o + 8 + k] = z[k] * s; M[o + 12 + k] = p[k]; } M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1; };
// a limb from a to b: its shape hangs from 0 down to -1, its front the way `f` points
const limb = (M, i, a, b, f, s) => { const d = add(a, b, -1), long = Math.hypot(...d), y = unit(d), x = unit(cross(y, f)); put(M, i, x, y, unit(cross(x, y)), a, s, long); };
const slot = SCOUTS.map((s, i) => SCOUTS.slice(0, i).filter(q => q.kind === s.kind).length), STICK = SCOUTS.map((s, i) => s.does === "toast" ? SCOUTS.slice(0, i).filter(q => q.does === "toast").length : -1);
export const COUNT = [0, 1, 2, 3].map(k => SCOUTS.filter(s => s.kind === k).length), STICKS = SCOUTS.filter(s => s.does === "toast").length;

// where every piece of the i-th one goes at `t` seconds, written straight into the copies' numbers. `floor` is the height they stand at, `hello` is 0 to 1 as you come close, `you` where you are
export function pose(i, t, floor, M, hello = 0, you = null) { const { does, kind, at: [u, v], size: s = 1, up = .006 } = SCOUTS[i], [x, z] = at(u, v), fire = at(...FIRE), sit = does === "sit"; let dx = fire[0] - x, dz = fire[1] - z;
  if (kind === 3 && you && hello) { const l = Math.hypot(dx, dz), m = Math.hypot(you[0] - x, you[1] - z) || 1; dx = dx / l * (1 - hello) + (you[0] - x) / m * hello; dz = dz / l * (1 - hello) + (you[1] - z) / m * hello; }
  const F = unit([dx, 0, dz]), L = cross(UP, F), sway = Math.sin(t * .7 + i * 2.1) * .025, T = unit(add(add(UP, F, (does === "toast" ? .13 : sit ? .1 : .02) + Math.sin(t * .45 + i) * .015), L, sway)), X = unit(cross(T, F)), Z = cross(X, T);
  const base = floor + up, hip = sit ? [x, floor + LOG[2] + .07 * s, z] : add([x, base + .68 * s, z], F, -.02); put(M["scout" + kind], slot[i], X, T, Z, hip, s);
  for (const [j, e] of [[0, -1], [1, 1]]) { const o = i * 2 + j, H = add(hip, X, .072 * s * e), swing = sit ? Math.sin(t * 1.6 + i * 1.7 + j * Math.PI) * .09 : 0, foot = sit ? add(add([x, base + .075 * s, z], F, .34 + swing), L, .09 * e) : add(add([x, base + .075 * s, z], F, .05 * e * (i % 2 ? 1 : -1)), L, .1 * s * e);
    const d = Math.hypot(foot[0] - H[0], foot[1] - H[1], foot[2] - H[2]), q = LEG * s, mid = [0, 1, 2].map(k => (H[k] + foot[k]) / 2), bend = Math.sqrt(Math.max(.0004, q * q - d * d / 4)), way = unit(sit ? add(F, UP, .9) : F), knee = add(mid, way, bend); limb(M.scoutThigh, o, H, knee, F, s); limb(M.scoutShin, o, knee, foot, F, s); put(M.boot, o, L, UP, F, [foot[0], foot[1] - .075 * s, foot[2]], s);
    const S = add(add(hip, T, .345 * s), X, .148 * s * e), wave = kind === 3 && j === 1 ? hello : 0; let r = does === "toast" ? j ? add(add(Z, T, -.42), X, -.22) : add(add(Z, T, -.75), X, .2) : sit ? add(add(Z, T, -.72), X, .02 * e) : add(add(T, X, -.24 * e), Z, -.16).map(k => -k);
    if (wave) r = add(r.map(k => k * (1 - wave)), add(add(UP, X, .42 + .34 * Math.sin(t * 8)), F, .15), wave); r = unit(r); const hand = add(S, r, ARM * s); limb(M.scoutArm, o, S, hand, Z, s);
    if (does === "toast" && j) { const tip = [fire[0] - F[0] * .3, base + .52 + Math.sin(t * .9 + i * 2) * .05, fire[1] - F[2] * .3]; limb(M.stick, STICK[i], hand, tip, UP, 1); } } }
// the flames: three, each growing and shrinking in its own time
export function burn(t, floor, M) { const [x, z] = at(...FIRE); [[0, 0, 1], [.13, .08, .7], [-.12, .07, .62]].forEach(([a, b, s], i) => { const k = s * (1 + .16 * Math.sin(t * 7.1 + i * 2) + .1 * Math.sin(t * 12.7 + i)), c = Math.cos(t * .8 + i * 2), q = Math.sin(t * .8 + i * 2); put(M.flame, i, [c, 0, -q], UP, [q, 0, c], [x + a, floor + .12, z + b], s, k); }); }

export const SKIN = [0xd9a987, 0xe6b999, 0xa77650, 0xcf9c78], SHORTS = [0x3c4657, 0x3c4657, 0x6d6350, 0x5d5747];
// the shapes, with the tools inverloch-players.mjs makes its players with: four people from the hips up, and one each of a leg's halves, a boot, an arm, a stick and a flame for all
export const campShapes = (shape, ball) => { const NAVY = 0x25314f, SCARF = 0x8a2f3c, EDGE = 0xe0b84a;
  const top = (skin, shorts, yoke, hat, hair, tail) => () => { const s = shape(8).tube([[-.075, .1, .085], [.02, .118, .092]], () => shorts).tube([[0, .124, .096], [.2, .134, .097], [.27, .142, .096], [.35, .146, .094], [.42, .05, .046]], (a, i) => i < 2 ? NAVY : yoke);
    for (const x of [-.15, .15]) s.tube(...ball(.345, .058, .062, yoke, 0, 0, 3), x);
    // (the scarf: rolled round the neck, its ends down the front through a ring, and its point down the back)
    s.tube([[.375, .088, .078], [.4, .092, .083], [.432, .058, .055]], (a, i) => i ? SCARF : EDGE).box(-.034, .2, .085, .034, .375, .113, SCARF).box(-.02, .315, .1, .02, .347, .124, EDGE).box(-.062, .27, -.112, .062, .385, -.088, SCARF);
    s.tube([[.4, .037, .04], [.48, .035, .038]], () => skin).tube(...ball(.565, .087, .112, skin, .008, 0, 4));
    if (hair) s.tube([[.55, .092, .088, -.022], [.62, .099, .108, -.012], [.675, .073, .081, -.005], [.697, .001, .001]], () => hair); if (tail) s.tube([[.36, .012, .012, -.135], [.45, .027, .025, -.13], [.55, .027, .025, -.105], [.575, .01, .01, -.09]], () => hair);
    // (a felt hat with a wide flat brim)
    if (hat) s.tube([[.6, .09, .108], [.607, .2, .218], [.614, .2, .218], [.622, .095, .113]], () => hat).tube([[.618, .096, .114], [.645, .094, .112], [.7, .083, .098], [.72, .05, .064], [.721, .001, .001]], (a, i) => i ? hat : 0x4a3a2c); return s; };
  return { scout0: top(SKIN[0], SHORTS[0], 0x4f8f5f, 0, 0x4a3020), scout1: top(SKIN[1], SHORTS[1], 0xdcb23c, 0, 0xb98a4a, true), scout2: top(SKIN[2], SHORTS[2], 0x4f8f5f, 0x8c7a5a), scout3: top(SKIN[3], SHORTS[3], 0x25314f, 0x9a8460, 0x6b5a4a),
    scoutThigh: () => shape(6).tube([[-1.09, .001, .001], [-1.04, .054, .056], [-.5, .062, .064], [.06, .07, .074]], () => 0xffffff), scoutShin: () => shape(6).tube([[-1, .036, .04], [-.5, .046, .049]], () => 0x5a6272).tube([[-.5, .044, .047], [-.3, .049, .052], [.05, .045, .048], [.1, .001, .001]], () => 0xffffff),
    scoutArm: () => shape(6).tube([[-1.04, .001, .001], [-1.01, .021, .026], [-.86, .029, .033], [-.45, .032, .034], [.02, .038, .04]], () => 0xffffff), boot: () => shape().box(-.045, 0, -.07, .045, .085, .15, 0xffffff),
    stick: () => shape(5).tube([[-1, .006, .006], [.12, .009, .009]], () => 0x7a5c3c).tube([[-1.03, .001, .001], [-1.025, .026, .026], [-.965, .026, .026], [-.96, .001, .001]], () => 0xf4efe6), flame: () => shape(6).tube([[0, .1, .1], [.1, .125, .125], [.3, .06, .06], [.5, .001, .001]], (a, i) => [0xffd257, 0xf59a26, 0xe65a1c][i]) }; };
// the camp itself: `make` puts a shape's copies in the scene; draw(c) is asked for each time round, with where you are
export function camp(make, footY) { const [x, z] = at(...FIRE), Q = [x, z, 6], floor = SCOUTS.map(s => footY(...at(...s.at))), pit = footY(x, z), n = SCOUTS.length, two = f => i => f(SCOUTS[i >> 1].kind), M = {}, all = [];
  const one = (name, count, colour) => { const q = make(name, count, colour, Q); all.push(q); M[name] = q.instanceMatrix.array; return q; }; COUNT.forEach((k, i) => { one("scout" + i, k).castShadow = true; }); for (const q of [one("scoutThigh", n * 2, two(k => SHORTS[k])), one("scoutShin", n * 2, two(k => SKIN[k]))]) q.castShadow = true; one("scoutArm", n * 2, two(k => SKIN[k])); one("boot", n * 2, two(k => k === 3 ? 0x4a3a2c : 0x33302e)); one("stick", STICKS); one("flame", 3);
  let t = 0, hello = 0; const draw = (c, dt) => { t += dt; const d = c ? Math.hypot(c.x - x, c.z - z) : 99; hello += ((d < HELLO ? 1 : 0) - hello) * Math.min(1, dt * 4); SCOUTS.forEach((s, i) => pose(i, t, floor[i], M, hello, c && [c.x, c.z])); burn(t, pit, M); for (const q of all) q.instanceMatrix.needsUpdate = true; };
  draw(null, 0); return { draw, near: c => Math.hypot(c.x - x, c.z - z) < NEAR }; }
