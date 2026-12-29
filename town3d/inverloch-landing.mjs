// A helicopter over the Recreation Reserve's oval: the footy stops, everyone runs to the boundary, and somebody in hi-vis runs out to bring you down on a big white H in the middle.
// Ash, 29 December 2026: "If i fly the helicopter over the footy oval, move the players around the court, in inverloch they do this in emergencies. Show a person directing me where to land".
//
// The signals are near enough the ones ground crews use, as you see them from the front: both arms beckoning for come on, an arm out to the side you should go to with the other swinging over, both arms beating down for
// come down, and a wave once you're on the grass. Who does it in Inverloch, and how the pad's marked, are guesses: this is nobody in particular, with no service's name or badge.
//
// Six small shapes (35 KB) in the townspeople's own material, made by inverloch-players.mjs with its own and only there while a helicopter is: no pictures, no new shader, nothing fetched, no listeners, nothing solid.
export const PAD = [0, 0], OVER = 14, HIGH = 110, STAND = 16, GONE = 6, CONES = 8;   // the H, in the oval's own metres (along it, across it); how far outside the line, and how high up, still counts; how far past the H they stand; how long after you've gone it goes on (s)

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, UP = [0, 1, 0];
const put = (M, i, x, y, z, p, s = 1) => { const o = i * 16; for (let k = 0; k < 3; k++) { M[o + k] = x[k] * s; M[o + 4 + k] = y[k] * s; M[o + 8 + k] = z[k] * s; M[o + 12 + k] = p[k]; } M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), away = 1e4;

// which signal: how far the helicopter has to go, in the way they're facing it ([to their left, towards them]), how far off the grass it is, and whether it's down
export function signal(left, near, up, down) { const d = Math.hypot(left, near); return down ? "hello" : d < 7 ? "down" : Math.abs(left) > Math.abs(near) * 1.15 ? left > 0 ? "left" : "right" : near > 0 ? "come" : "back"; }
// each arm's way out from its shoulder: [to their left, up, forwards]. e: 1 the left arm, -1 the right
export function arm(what, e, t) { const w = .5 + .5 * Math.sin(t * 5.2); if (what === "come") { const a = .15 + 1.15 * w; return unit([.22 * e, Math.cos(a), Math.sin(a)]); } if (what === "back") return unit([.16 * e, .1 - .75 * (1 - w), .55 + .5 * w]);
  if (what === "left" || what === "right") { if (e === (what === "left" ? 1 : -1)) return unit([e, .04, .12]); const a = .25 + 1.15 * w; return unit([e * Math.cos(a), Math.sin(a), .12]); }
  if (what === "down") { const a = .02 + .7 * w; return unit([e * Math.cos(a), -Math.sin(a), .16]); } if (what === "hello" && e < 0) return unit([-.3 + .28 * Math.sin(t * 7), 1, .14]); return unit([.2 * e, -1, .05]); }

// who's flying over it, and what everybody does about it. `see` is told where every helicopter is, 30 times a second, in the oval's own metres: { a, b, up, down }
export function crew(half) { const S = { on: false, t: 0, gone: 0, man: null, what: "come", times: 0 };
  const over = h => h.up < HIGH && Math.hypot(h.a / (half.a + OVER), h.b / (half.b + OVER)) < 1;
  S.see = (list, dt) => { let h = null, far = 1e9; for (const q of list) if (over(q)) { const d = Math.hypot(q.a - PAD[0], q.b - PAD[1]) + q.up * .2; if (d < far) { far = d; h = q; } }
    if (h) { S.gone = 0; if (!S.on) { S.on = true; S.times++; S.t = 0; const l = Math.hypot(h.a - PAD[0], h.b - PAD[1]) || 1, w = l > 4 ? [(PAD[0] - h.a) / l, (PAD[1] - h.b) / l] : [0, 1]; S.at = [PAD[0] + w[0] * STAND, PAD[1] + w[1] * STAND]; S.man = { a: PAD[0] + w[0] * 44, b: PAD[1] + w[1] * 44, h: Math.atan2(-w[0], -w[1]), st: 0, sp: 0, arms: [[-.2, -1, 0], [.2, -1, 0]] }; } S.heli = h; }
    else if (S.on && (S.gone += dt) > GONE) { S.on = false; S.man = S.heli = null; } if (!S.on) return false;
    // (they run out to where they'll stand, across the H from the way you came in, then turn with you)
    S.t += dt; const p = S.man, q = S.heli, da = S.at[0] - p.a, db = S.at[1] - p.b, d = Math.hypot(da, db), v = d < .3 ? 0 : Math.min(7.2, d * 2); p.sp += (v - p.sp) * Math.min(1, dt * 6); if (d > .05) { p.a += da / d * p.sp * dt; p.b += db / d * p.sp * dt; } p.st += p.sp > .3 ? (2.2 + 1.6 * p.sp) * dt : 0;
    p.h += wrap((p.sp > 2.5 ? Math.atan2(da, db) : Math.atan2(q.a - p.a, q.b - p.b)) - p.h) * Math.min(1, dt * 7); const f = [Math.sin(p.h), Math.cos(p.h)], go = [PAD[0] - q.a, PAD[1] - q.b]; S.what = p.sp > 2.5 ? "run" : signal(go[0] * f[1] - go[1] * f[0], -(go[0] * f[0] + go[1] * f[1]), q.up, q.down);
    for (const j of [0, 1]) { const to = S.what === "run" ? unit([j ? .2 : -.2, -1, (j ? 1 : -1) * Math.sin(p.st) * .9]) : arm(S.what, j ? 1 : -1, S.t), k = Math.min(1, dt * 10); p.arms[j] = unit(p.arms[j].map((n, i) => n + (to[i] - n) * k)); } return true; };
  return S; }

// ---- the shapes. `shape` and `ball8` are inverloch-players.mjs's
const VEST = 0xe4f03a, TAPE = 0xe3e8ea, ORANGE = 0xff6a1f, TROUSERS = 0x1f2b40, BOOT = 0x17181b, WHITE = 0xf6f6f2, SKIN = 0xd9a987;
export const landShapes = (shape, ball8) => ({
  crewBody: () => shape().tube([[.8, .178, .126], [.95, .172, .12]], () => TROUSERS).tube([[.88, .186, .134], [1, .187, .134], [1.055, .19, .134], [1.2, .2, .134], [1.255, .21, .134], [1.41, .198, .116], [1.46, .078, .07]], (a, i) => i === 1 || i === 3 ? TAPE : Math.abs(Math.abs(a) - 45) < 14 && i > 1 ? TAPE : i < 3 ? VEST : ORANGE),
  crewLeg: () => shape(8).tube([[-.82, .068, .076], [-.45, .074, .08], [0, .09, .096]], () => TROUSERS).box(-.05, -.875, -.08, .05, -.79, .17, BOOT),
  crewArm: () => shape(6).tube([[-.63, .032, .036], [-.56, .036, .038]], () => SKIN).tube([[-.58, .045, .047], [-.34, .048, .05], [-.28, .049, .051], [0, .062, .062], [.05, .032, .032]], (a, i) => i === 1 ? TAPE : VEST).tube([[-1.08, .012, .012], [-1.06, .034, .034], [-.66, .034, .034], [-.64, .016, .016]], () => ORANGE),   // (with an orange wand in the hand)
  crewHat: () => shape(8).tube([[1.655, .15, .175, .02], [1.67, .15, .175, .02]], () => WHITE).tube([[1.66, .118, .128, -.005], [1.75, .1, .11, -.005], [1.79, .001, .001, 0]], () => WHITE).tube([[1.44, .125, .06], [1.62, .124, .05]], a => Math.abs(Math.abs(a) - 90) < 32 ? 0x2a2d31 : SKIN),   // (a hard hat, and ear muffs)
  padLine: () => shape().box(-.5, 0, -.5, .5, .012, .5, WHITE), padCone: () => shape(8).tube([[0, .21, .21], [.035, .21, .21]], () => ORANGE).tube([[.035, .14, .14], [.24, .092, .092], [.38, .06, .06], [.56, .022, .022]], (a, i) => i === 1 ? WHITE : ORANGE) });

// ---- where every piece goes, written straight into the copies' numbers. `out` and `turn` are the oval's (its metres to the town's), `floor` how high the grass is
export function draw(S, M, out, turn, floor) { const p = S.man, [x, z] = out(p.a, p.b), y = floor(x, z) + .03 + Math.abs(Math.cos(p.st)) * Math.min(.07, p.sp * .012), h = turn(Math.sin(p.h), Math.cos(p.h)), F = [Math.sin(h), 0, Math.cos(h)], L = cross(UP, F), s = 1.05, T = unit(add(UP, F, Math.min(.14, p.sp * .022))), Z = cross(L, T), o = [x, y, z];
  put(M.crewBody, 0, L, T, Z, o, s); put(M.head, 0, L, T, Z, o, s); put(M.crewHat, 0, L, T, Z, o, s);
  for (const [j, e] of [[0, -1], [1, 1]]) { const a = e * Math.sin(p.st) * Math.min(.85, p.sp * .16), down = unit(add(T.map(v => -v * Math.cos(a)), Z, Math.sin(a))), hip = add(add(o, T, .875 * s), L, .092 * e * s); put(M.crewLeg, j, L, down.map(v => -v), cross(L, down.map(v => -v)), hip, s);
    const [l, u, f] = p.arms[j], d = unit([0, 1, 2].map(k => L[k] * l + T[k] * u + Z[k] * f)), Y = d.map(v => -v), side = unit(cross(Y, Math.abs(d[0] * F[0] + d[2] * F[2]) > .9 ? UP : F)); put(M.crewArm, j, side, Y, cross(side, Y), add(add(o, T, 1.375 * s), L, .222 * e * s), s); } }
// the H and its cones, laid once
export function lay(M, out, turn, floor) { const flat = (i, a, b, along, wide) => { const [x, z] = out(a, b), h = turn(1, 0), o = i * 16; put(M.padLine, i, [Math.sin(h), 0, Math.cos(h)], UP, cross([Math.sin(h), 0, Math.cos(h)], UP), [x, floor(x, z) + .055, z]); for (let k = 0; k < 3; k++) { M.padLine[o + k] *= along; M.padLine[o + 8 + k] *= wide; } };
  flat(0, PAD[0], PAD[1] - 1.9, 6.4, .8); flat(1, PAD[0], PAD[1] + 1.9, 6.4, .8); flat(2, PAD[0], PAD[1], .8, 2.98); for (let i = 0; i < CONES; i++) { const a = (i + .5) / CONES * Math.PI * 2, [x, z] = out(PAD[0] + Math.cos(a) * 8.6, PAD[1] + Math.sin(a) * 8.6); put(M.padCone, i, [1, 0, 0], UP, [0, 0, 1], [x, floor(x, z) + .02, z]); } }
