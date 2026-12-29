// A helicopter over the Recreation Reserve's oval: the footy stops, everyone runs to the boundary, somebody in hi-vis runs out to bring you down in the middle, and the ambulance drives on with the patient,
// who's carried into the helicopter (inverloch-ambulance.mjs). Ash, 29 December 2026: "If i fly the helicopter over the footy oval, move the players around the court, in inverloch they do this in emergencies. Show a person directing me where to land", then
// "at the oval when the footy players get off the field, put an ambulence there ready to take the patient. No H in the middle".
//
// The signals are near enough the ones ground crews use, as you see them from the front: both arms beckoning for come on, an arm out to the side you should go to with the other swinging over, both arms beating down for
// come down, and a wave once you're on the grass. Who does it in Inverloch is a guess: this is nobody in particular, with no service's name or badge.
//
// Small shapes in the townspeople's own material, made by inverloch-players.mjs with its own: no pictures, no new shader, nothing fetched, no listeners.
import * as amb from "./inverloch-ambulance.mjs?v=6";
export const SIZE = [amb.WIDE, amb.LONG], PAD = [0, 0], OVER = 18, HIGH = 110, STAND = 16, GONE = 6, RISE = 10;   // where you're brought down, in the oval's own metres (along it, across it); how far outside the line, and how high up, still counts; how far past the middle they stand; how long after you've gone it goes on (s); and how high up you are, once you've landed and taken off again, when they're all called straight back

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, UP = [0, 1, 0];
const put = (M, i, x, y, z, p, s = 1) => { const o = i * 16; for (let k = 0; k < 3; k++) { M[o + k] = x[k] * s; M[o + 4 + k] = y[k] * s; M[o + 8 + k] = z[k] * s; M[o + 12 + k] = p[k]; } M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// which signal: how far the helicopter has to go, in the way they're facing it ([to their left, towards them]), how far off the grass it is, and whether it's down
export function signal(left, near, up, down) { const d = Math.hypot(left, near); return down ? "hello" : d < 7 ? "down" : Math.abs(left) > Math.abs(near) * 1.15 ? left > 0 ? "left" : "right" : near > 0 ? "come" : "back"; }
// each arm's way out from its shoulder: [to their left, up, forwards]. e: 1 the left arm, -1 the right
export function arm(what, e, t) { const w = .5 + .5 * Math.sin(t * 5.2); if (what === "come") { const a = .15 + 1.15 * w; return unit([.22 * e, Math.cos(a), Math.sin(a)]); } if (what === "back") return unit([.16 * e, .1 - .75 * (1 - w), .55 + .5 * w]);
  if (what === "left" || what === "right") { if (e === (what === "left" ? 1 : -1)) return unit([e, .04, .12]); const a = .25 + 1.15 * w; return unit([e * Math.cos(a), Math.sin(a), .12]); }
  if (what === "down") { const a = .02 + .7 * w; return unit([e * Math.cos(a), -Math.sin(a), .16]); } if (what === "hello" && e < 0) return unit([-.3 + .28 * Math.sin(t * 7), 1, .14]); return unit([.2 * e, -1, .05]); }

// who's flying over it, and what everybody does about it. `see` is told where every helicopter is, 30 times a second, in the oval's own metres: { a, b, up, down, h }, and `free(a, b)`: none of the players is in the ambulance's way there, and `unseen(a, b)`: nobody would see it turn up there
const AWAY = Math.atan2(amb.IN.at(-1)[0], amb.IN.at(-1)[1]);   // (which way the ambulance is from the middle: whoever brings you in keeps out from between it and you)
export function crew(half) { const van = amb.crew(), S = { on: false, t: 0, gone: 0, man: null, what: "come", times: 0, van, heli: null, get busy() { return S.on || !!S.man || van.busy; },
    // (`about`: the ambulance, and the stretcher with the two who push it, while they're on the oval. Called back, the players go round them: [along, across, heading, half its length, half its width]. And there's no bounce till it's driving off)
    get about() { if (!van.busy || Math.hypot(van.a / half.a, van.b / half.b) > 1.03) return null; const L = [[van.a, van.b, van.h, amb.LONG / 2, amb.WIDE / 2]], b = van.bed; if (b) L.push([b.a, b.b, b.h, 1.6, .5]); return L; }, get hold() { return !!S.about && van.phase !== "out" && van.phase !== "back"; } };
  const over = h => h.up < HIGH && Math.hypot(h.a / (half.a + OVER), h.b / (half.b + OVER)) < 1;
  S.reset = () => { S.on = S.down = false; S.man = S.heli = null; S.gone = S.left = 0; van.reset(); };
  // (once you've been down and you're up past RISE you've left, wherever you go from there: Ash, 29 December 2026, "as i take off, let the footy restart a bit faster". Come well back down, or go right away and come back, and they clear it for you again.
  // `down`: one's been down since they cleared it. `left`: how high it's been since it left, or 0)
  S.reset(); S.see = (list, dt, free, unseen) => { const up = list.filter(over); if (up.some(q => q.down)) S.down = true; if (!up.length) S.left = 0; else if (S.left) { const back = Math.min(40, S.left * .6); S.left = up.some(q => q.up < back) ? 0 : Math.max(S.left, ...up.map(q => q.up)); }
    else if (S.on && S.down && up.every(q => q.up > RISE)) { S.left = Math.max(...up.map(q => q.up)); S.on = S.down = false; S.heli = null; }
    let h = null, far = 1e9; if (!S.left) for (const q of up) { const d = Math.hypot(q.a - PAD[0], q.b - PAD[1]) + q.up * .2; if (d < far) { far = d; h = q; } }
    if (h) { S.gone = 0; S.heli = h; if (!S.on) { S.on = true; S.times++; let to = Math.hypot(h.a, h.b) > 4 ? Math.atan2(-h.a, -h.b) : AWAY + Math.PI; const off = wrap(to - AWAY); if (Math.abs(off) < .9) to = AWAY + (off < 0 ? -.9 : .9); const w = [Math.sin(to), Math.cos(to)]; S.at = [PAD[0] + w[0] * STAND, PAD[1] + w[1] * STAND]; const edge = 1.03 / Math.hypot(w[0] / half.a, w[1] / half.b); S.from = [w[0] * edge, w[1] * edge];
        S.man ??= { a: S.from[0], b: S.from[1], h: to + Math.PI, st: 0, sp: 0, arms: [[-.2, -1, 0], [.2, -1, 0]] }; } }
    else if (S.on && (S.gone += dt) > GONE) { S.on = S.down = false; S.heli = null; }
    const low = S.heli && S.heli.up < 9 ? S.heli : null; if (S.on || van.phase !== "away") van.step(S.on, S.heli, dt, (a, b) => !(low && Math.hypot(low.a - a, low.b - b) < 11) && (!free || free(a, b)), unseen);
    // (they run in from the boundary to where they'll stand, across the middle from the way you came in, turn with you, and run off again once you've gone)
    const p = S.man; if (p) { S.t += dt; const q = S.heli, to = S.on ? S.at : S.from, da = to[0] - p.a, db = to[1] - p.b, d = Math.hypot(da, db), v = d < .3 ? 0 : Math.min(7.6, d * 2); p.sp += (v - p.sp) * Math.min(1, dt * 6); if (d > .05) { p.a += da / d * p.sp * dt; p.b += db / d * p.sp * dt; } p.st += p.sp > .3 ? (2.2 + 1.6 * p.sp) * dt : 0; if (!S.on && d < .5) S.man = null;
      p.h += wrap((p.sp > 2.5 || !q ? Math.atan2(da, db) : Math.atan2(q.a - p.a, q.b - p.b)) - p.h) * Math.min(1, dt * 7); const f = [Math.sin(p.h), Math.cos(p.h)], go = q ? [PAD[0] - q.a, PAD[1] - q.b] : [0, 0]; S.what = p.sp > 2.5 || !q ? "run" : signal(go[0] * f[1] - go[1] * f[0], -(go[0] * f[0] + go[1] * f[1]), q.up, q.down);
      for (const j of [0, 1]) { const to = S.what === "run" ? unit([j ? .2 : -.2, -1, (j ? 1 : -1) * Math.sin(p.st) * .9]) : arm(S.what, j ? 1 : -1, S.t), k = Math.min(1, dt * 10); p.arms[j] = unit(p.arms[j].map((n, i) => n + (to[i] - n) * k)); } }
    return S.busy; };
  return S; }

// ---- the shapes. `shape` and `ball8` are inverloch-players.mjs's
const VEST = 0xe4f03a, TAPE = 0xe3e8ea, ORANGE = 0xff6a1f, TROUSERS = 0x1f2b40, BOOT = 0x17181b, WHITE = 0xf6f6f2, SKIN = 0xd9a987;
export const landShapes = (shape, ball8) => ({
  crewBody: () => shape().tube([[.8, .178, .126], [.95, .172, .12]], () => TROUSERS).tube([[.88, .186, .134], [1, .187, .134], [1.055, .19, .134], [1.2, .2, .134], [1.255, .21, .134], [1.41, .198, .116], [1.46, .078, .07]], (a, i) => i === 1 || i === 3 ? TAPE : Math.abs(Math.abs(a) - 45) < 14 && i > 1 ? TAPE : i < 3 ? VEST : ORANGE),
  crewLeg: () => shape(8).tube([[-.82, .068, .076], [-.45, .074, .08], [0, .09, .096]], () => TROUSERS).box(-.05, -.875, -.08, .05, -.79, .17, BOOT),
  crewArm: () => shape(6).tube([[-.63, .032, .036], [-.56, .036, .038]], () => SKIN).tube([[-.58, .045, .047], [-.34, .048, .05], [-.28, .049, .051], [0, .062, .062], [.05, .032, .032]], (a, i) => i === 1 ? TAPE : VEST).tube([[-1.08, .012, .012], [-1.06, .034, .034], [-.66, .034, .034], [-.64, .016, .016]], () => ORANGE),   // (with an orange wand in the hand)
  crewHat: () => shape(8).tube([[1.655, .15, .175, .02], [1.67, .15, .175, .02]], () => WHITE).tube([[1.66, .118, .128, -.005], [1.75, .1, .11, -.005], [1.79, .001, .001, 0]], () => WHITE).tube([[1.44, .125, .06], [1.62, .124, .05]], a => Math.abs(Math.abs(a) - 90) < 32 ? 0x2a2d31 : SKIN),   // (a hard hat, and ear muffs)
  ...amb.vanShapes(shape, ball8) });
// how many of each there are, and which of them are the ambulance itself (always there) rather than the people
export const COUNT = { crewBody: 1, crewArm: 2, crewHat: 1, medBody: 2, medArm: 4, medHat: 2, head: 3, crewLeg: 6, bed: 1, patient: 1 }, VAN = { vanBody: 1, vanDoorL: 1, vanDoorR: 1, vanLamp: 6, vanCrew: 2 }, LAMPS = [0x1f4dff, 0x1f4dff, 0x1f4dff, 0xff2418, 0x1f4dff, 0xff2418];

// ---- where every piece goes, written straight into the copies' numbers. `out` and `turn` are the oval's (its metres to the town's), `floor` how high the grass is
const NONE = (M, i) => M.fill(0, i * 16, i * 16 + 15);
function stand(M, n, p, arms, [body, bi, arm, hat, hi], out, turn, floor, lift = 0) { const [x, z] = out(p.a, p.b), y = floor(x, z) + .03 + lift + Math.abs(Math.cos(p.st)) * Math.min(.07, p.sp * .012), h = turn(Math.sin(p.h), Math.cos(p.h)), F = [Math.sin(h), 0, Math.cos(h)], L = cross(UP, F), s = n ? 1 + n * .012 : 1.05, T = unit(add(UP, F, Math.min(.14, p.sp * .022))), Z = cross(L, T), o = [x, y, z];
  put(M[body], bi, L, T, Z, o, s); put(M.head, n, L, T, Z, o, s); put(M[hat], hi, L, T, Z, o, s);
  for (const [j, e] of [[0, -1], [1, 1]]) { const a = e * Math.sin(p.st) * Math.min(.85, p.sp * .16), down = unit(add(T.map(v => -v * Math.cos(a)), Z, Math.sin(a))), up = down.map(v => -v); put(M.crewLeg, n * 2 + j, L, up, cross(L, up), add(add(o, T, .875 * s), L, .092 * e * s), s);
    const [l, u, f] = arms[j], d = unit([0, 1, 2].map(k => L[k] * l + T[k] * u + Z[k] * f)), Y = d.map(v => -v), side = unit(cross(Y, Math.abs(d[0] * F[0] + d[2] * F[2]) > .9 ? UP : F)); put(M[arm], bi * 2 + j, side, Y, cross(side, Y), add(add(o, T, 1.375 * s), L, .222 * e * s), s); } }
// (their hands: on the rails in front of them, or behind if they're the one in front, or wherever `carry` has them)
const HOLD = [unit([-.02, -.72, .62]), unit([.02, -.72, .62])], LEAD = [unit([-.06, -.86, -.5]), unit([.06, -.86, -.5])], hands = m => m.arms || (m.lead ? LEAD : HOLD);
export function draw(S, M, out, turn, floor) { if (S.man) stand(M, 0, S.man, S.man.arms, ["crewBody", 0, "crewArm", "crewHat", 0], out, turn, floor); else { for (const k of ["crewBody", "crewHat", "head"]) NONE(M[k], 0); for (const j of [0, 1]) { NONE(M.crewArm, j); NONE(M.crewLeg, j); } }
  const bed = S.van.bed; S.van.meds.forEach((m, i) => { if (bed) { stand(M, 1 + i, m, hands(m), ["medBody", i, "medArm", "medHat", i], out, turn, floor, bed.up); return; } for (const k of ["medBody", "medHat"]) NONE(M[k], i); NONE(M.head, 1 + i); for (const j of [0, 1]) { NONE(M.medArm, i * 2 + j); NONE(M.crewLeg, 2 + i * 2 + j); } });
  const lay = (k, p) => { if (!p) return NONE(M[k], 0); const [x, z] = out(p.a, p.b), h = turn(Math.sin(p.h), Math.cos(p.h)), F = [Math.sin(h), 0, Math.cos(h)]; put(M[k], 0, cross(UP, F), UP, F, [x, floor(x, z) + .02 + p.up, z]); }; lay("bed", bed); lay("patient", bed && (S.van.patient || bed.full && bed)); }
export function park(V, M, out, turn, floor) { if (V.phase === "gone") { for (const k in VAN) for (let i = 0; i < VAN[k]; i++) NONE(M[k], i); return; } const [x, z] = out(V.a, V.b), h = turn(Math.sin(V.h), Math.cos(V.h)), F = [Math.sin(h), 0, Math.cos(h)], a = floor(x + F[0] * 1.9, z + F[2] * 1.9), b = floor(x - F[0] * 1.8, z - F[2] * 1.8), X = cross(UP, F), Z = unit([F[0] * 3.7, a - b, F[2] * 3.7]), T = cross(Z, X), at = (u, v, w) => add(add(add([x, (a + b) / 2 + .01, z], X, u), T, v), Z, w); put(M.vanBody, 0, X, T, Z, at(0, 0, 0));
  const o = V.doors * 1.83; [1, -1].forEach(e => { const d = add(X.map(v => -v * e * Math.cos(o)), Z, -Math.sin(o)); put(M[e > 0 ? "vanDoorL" : "vanDoorR"], 0, d, T, cross(d, T), at(e * .85, 0, -2.99)); });
  // (whoever's in the front: they're the two who bring the stretcher, so the cab's empty while that's out)
  for (const i of [0, 1]) if (V.bed) NONE(M.vanCrew, i); else put(M.vanCrew, i, X, T, Z, at(i ? .42 : -.42, 0, 0));
  // (one side and then the other while it's out; and just the lenses when it isn't. The last two are small ones, in the bull bar)
  const on = V.phase !== "away", k = Math.floor(V.t * 5) % 2; [[-.62, 2.575, .67], [.62, 2.575, .67], [-.56, 2.55, -2.67], [.56, 2.55, -2.67], [-.67, .65, 3.118], [.67, .65, 3.118]].forEach((q, i) => { const lit = on && (i % 2 === k), w = i > 3 ? .45 : 1; put(M.vanLamp, i, X.map(v => v * w), T.map(v => v * (lit ? 1.25 : .55) * w), Z.map(v => v * (i > 3 ? lit ? .3 : .16 : 1)), at(...q), 1); }); }
