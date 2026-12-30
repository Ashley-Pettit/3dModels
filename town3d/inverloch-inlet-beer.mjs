// Getting a beer at The Inlet (Ash, 30 December 2026: "i want to be able to walk inside the inlet hotel and get a beer"). Walk up to the bar and there's one button: order one, and whoever's behind the bar walks to the taps,
// pours a schooner and puts it down in front of you. Pick it up and it's in your hand wherever you go, and the same button drinks it, a fifth at a time. Then it's another one, or put the glass down. Getting into anything to drive
// or fly puts it down for you. It does nothing else: no counting, no prize, and nothing in the town changes for having had one.
//
// Not in the iPhone app or the Android one (window.EXPLORE_APP, app.html): there the bar's just a bar, with somebody polishing a glass behind it. (`beer: false`)
//
// Light: the one behind the bar is six small pieces, moved only while you're in there or at the door; the glass in your hand is four, drawn last and over the top of everything, so it's never cut by the front of the view or by a
// wall you're close to. One button, and it never comes, goes or changes while a thumb's on a stick unless it's the button you pressed.
import { BAR, TOP, TAPS, KINDS, barU, light, pen } from "./inverloch-inlet-room.mjs?v=1";
import { FACES, ARM, HOLD, GLASS, HIP, NECK, SHOULDER, along, elbow, foreArm, upperArm, glass, head, legs, torso, wideAt, mix, sat, ease, sub, add, unit, cross } from "./inverloch-inlet-people.mjs?v=1";

const PI = Math.PI, NONE = new Array(16).fill(0), WHO = FACES[0];
export const SIPS = 5, POUR = 2.1, REACH = 1.5, PICK = 2.6;   // (how many goes it takes; how long it runs, s; how near the bar you order from, and how far off you can pick one up, m)
// which taps get used, where each is along the bar, and where its spout and its handle are
export const TAPPED = [0, 1, 4, 5, 6].map(i => { const [a, b] = TAPS[i >> 2], v = mix(a, b, (i % 4) / 3), u = barU(v) - .2; return { i, v, name: KINDS[i][0], spout: [u - .115, v, TOP + .215], lever: [u - .075, v, TOP + .37] }; });
// the clear bits of bar one's put down on
export const SPOTS = [[4.5, 5.45], [7.5, 8.05]]; const spotFor = v => SPOTS.map(([a, b]) => Math.max(a, Math.min(b, v))).reduce((p, q) => Math.abs(q - v) < Math.abs(p - v) ? q : p);
// how far you are from the bar's front, from the cut corner round to its far end
export const offBar = (u, v) => { let d = Infinity; for (let i = 1; i < 3; i++) { const [a, b] = [BAR[i], BAR[i + 1]], x = b[0] - a[0], y = b[1] - a[1], k = sat(((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y)); d = Math.min(d, Math.hypot(a[0] + x * k - u, a[1] + y * k - v)); } return d; };

// ---- the pieces: everyone's and yours. `steps`: worked out one at a time
const soft = (p, n) => { const k = .86 + .16 * n[2]; return [k, k * .975, k * .94]; }, still = (u, v, t) => (p, n) => { const c = Math.cos(t), s = Math.sin(t); return light([u + p[0] * c - p[1] * s, v + p[0] * s + p[1] * c, HIP + p[2]], [n[0] * c - n[1] * s, n[0] * s + n[1] * c, n[2]]); };
export const PIECES = ["body", "head", "upperR", "foreR", "upperL", "foreL", "cloth", "rim", "beer", "froth", "shell", "stream", "hand", "mine", "top", "glass"];
export function* shapes({ small = false, beer = true } = {}) { const S = {}, q = WHO, s = small ? 12 : 18; let D = S.body = pen({ lit: still(3.95, 5.2, -PI / 2) }); torso(D, q, { small }); legs(D, q, { small }); yield; D = S.head = pen({ lit: still(3.95, 5.2, -PI / 2) }); head(D, q, 0, { small }); yield;
  for (const [k, right] of [["R", true], ["L", false]]) { upperArm(S["upper" + k] = pen({ lit: soft }), q, { small }); foreArm(S["fore" + k] = pen({ lit: soft }), q, { right, grip: right, small }); } yield;
  D = S.cloth = pen({ lit: soft }); D.loft([[-.05, .02, .02, .02], [-.035, .05, .035, .03], [0, .06, .04, .035], [.035, .05, .03, .035], [.05, .015, .02, .02]], 9, "#eceae2", { place: p => [p[0] + .008 * Math.sin(p[2] * 90), p[1], p[2] + .008 * Math.sin(p[0] * 80)] });
  for (const w of ["rim", "beer", "froth", "shell"]) glass(S[w] = pen({ lit: soft }), w, { sides: s }); D = S.stream = pen({ lit: soft }); D.round(0, 0, [[.0052, 0], [.0045, 1]], 7, "#e0981f", { top: false }); yield;
  // yours: the hand and the glass it's round, about the middle of the glass's foot
  if (beer) { const own = { skin: "#d9a182", shirt: "#33506b", sleeve: .3 }, n = small ? 16 : 28; D = S.hand = pen({ lit: (p, k) => { const v = .8 + .2 * k[2] - .13 * k[0] - .05 * k[1]; return [v * 1.02, v * .96, v * .9]; } }); foreArm({ ...D, loft: (R, a, c, o = {}) => D.loft(R, a, c, { ...o, place: p => home((o.place || (z => z))(p)) }), rod: (a, b, ...m) => D.rod(home(a), home(b), ...m), ball: (x, y, h, r, ...m) => D.ball(...home([x, y, h]), r, ...m) }, own, { right: true, grip: true, fine: !small, small }); glass(D, "rim", { sides: n }); for (const [k, w] of [["mine", "beer"], ["top", "froth"], ["glass", "shell"]]) glass(S[k] = pen({ lit: soft }), w, { sides: n }); }
  return S; }
const GRIP = .064, home = p => [p[0] + HOLD.x, p[1] - ARM.fore - HOLD.y, p[2] + GRIP];   // (GRIP: how far up the glass a hand is)

const CSS = `.bs-pub { display: contents; } #bsFly .bs-fly-x.bs-beer { top: auto; right: auto; left: 50%; bottom: calc(166px + env(safe-area-inset-bottom)); transform: translateX(-50%); box-sizing: border-box; width: max-content; max-width: 230px; height: auto; min-height: 48px; padding: 0 20px; border-radius: 999px; background: #ffd257; color: #1b1830; font: 800 .95rem/1.12 var(--ui, system-ui, sans-serif); z-index: 2; touch-action: manipulation; box-shadow: 0 3px 12px rgba(0, 0, 0, .28); }
#bsFly .bs-fly-x.bs-beer[hidden], #bsFly .bs-fly-x.bs-beerdown[hidden] { display: none; } #bsFly .bs-fly-x.bs-beer:disabled { background: rgba(255, 255, 255, .88); opacity: 1; cursor: default; } #bsFly .bs-fly-x.bs-beer:focus-visible, #bsFly .bs-fly-x.bs-beerdown:focus-visible { outline: 3px solid #7ed0ff; outline-offset: 2px; }
#bsFly .bs-fly-x.bs-beerdown { top: auto; right: auto; left: 50%; bottom: calc(222px + env(safe-area-inset-bottom)); transform: translateX(-50%); box-sizing: border-box; width: max-content; height: auto; min-height: 40px; padding: 0 16px; border-radius: 999px; background: var(--bs-scrim, rgba(20, 24, 32, .72)); color: #fff; font: 700 .82rem/1.1 var(--ui, system-ui, sans-serif); z-index: 2; touch-action: manipulation; }
body:has(#bsCarBtn:not([hidden])) #bsFly .bs-fly-x.bs-beer { bottom: calc(222px + env(safe-area-inset-bottom)); } body:has(#bsCarBtn:not([hidden])) #bsFly .bs-fly-x.bs-beerdown { bottom: calc(278px + env(safe-area-inset-bottom)); }
@media (pointer: coarse) { body.bswalk #bsFly .bs-fly-x.bs-beer { left: var(--mid, 50%); bottom: calc(var(--tb, 24px) + 148px); padding: 0 16px; max-width: 170px; text-wrap: balance; } body.bswalk #bsFly .bs-fly-x.bs-beerdown { left: var(--mid, 50%); bottom: calc(var(--tb, 24px) + 204px); min-height: 44px; } body.bswalk:has(#bsCarBtn:not([hidden])) #bsFly .bs-fly-x.bs-beer { bottom: calc(var(--tb, 24px) + 204px); } body.bswalk:has(#bsCarBtn:not([hidden])) #bsFly .bs-fly-x.bs-beerdown { bottom: calc(var(--tb, 24px) + 260px); } }
@media (orientation: landscape) and (max-height: 500px) and (pointer: coarse) { body.bswalk #bsFly .bs-fly-x.bs-beer { left: 50%; bottom: calc(14px + env(safe-area-inset-bottom)); } body.bswalk #bsFly .bs-fly-x.bs-beerdown { left: 50%; bottom: calc(68px + env(safe-area-inset-bottom)); } }`;

export function installBeer(THREE, T, m, { made, small = false, root, fly, wait = () => false, busy = () => false, toast = () => {}, plain, shared, place, beer = true, sent = () => {}, snd = () => null } = {}) {
  const P = { dead: false, state: "idle", holding: false, left: 0, had: 0, kind: null }, first = PIECES.indexOf("hand"), names = PIECES.filter((k, i) => made[k] && (beer || i < first)), at = Object.fromEntries(names.map((k, i) => [k, i])); let up = true;
  // ---- yours is hung off the view itself, the moment before it's drawn, so it never trails behind it; and drawn eight times as big, eight times as far off, which looks the same and is clear of where the view's cut off in front
  const FARTHER = 8, big = new THREE.Matrix4().makeScale(FARTHER, FARTHER, FARTHER), mineOf = (d, order) => { const mt = d.material; mt.transparent = true; mt.opacity = order === 903 ? .1 : 1; mt.depthWrite = order !== 903; d.renderOrder = order; d.frustumCulled = false; d.onBeforeRender = (r, s, c) => { if (order === 900) r.clearDepth(); d.matrixWorld.multiplyMatrices(c.matrixWorld, big).multiply(d.matrix); }; };
  const H = m.addParts(names.map((k, i) => { const own = i >= first, clear = k === "shell" || k === "glass"; return plain(made[k], shared({ matrix: NONE.slice(), ...(own || clear ? { opacity: clear ? .1 : .999 } : {}), ...(clear ? { doubleSide: true } : {}), onMesh: d => { if (own) mineOf(d, 900 + i - first); else if (clear) d.material.depthWrite = false; } })); }));
  const set = (k, M) => { if (at[k] != null) H.setMatrix(at[k], M || NONE); };

  // ---- the one behind the bar. S: where they are along it (v), which way they're turned, how far they're leaning, how full the glass is, and what they're up to since when
  const S = { v: 5.0, turn: -PI / 2, lean: .02, yaw: 0, tip: 0, level: 0, froth: 0, job: "idle", t0: 0, home: 5.0, next: 0, tap: null, to: 0, g: [4.3, 4.85, 1.16], on: true }, U0 = 3.93;
  const go = (job, t) => { S.job = job; S.t0 = t; }, walk = (to, dt, speed = 1.7) => { const d = to - S.v, k = Math.min(Math.abs(d), speed * dt * Math.min(1, .25 + Math.abs(d) * 3)); S.v += Math.sign(d) * k; S.turn += (-PI / 2 + Math.max(-.75, Math.min(.75, d * 1.6)) - S.turn) * Math.min(1, dt * 7); return Math.abs(d) < .02; };
  const beerIn = (k, f, M, level, froth) => { const r = wideAt(level) / wideAt(GLASS.full), h = (level - .012) / (GLASS.full - .012); set(k, level > .014 ? M(r, h, .012 * (1 - h)) : null); set(f, froth > .02 ? M(r, froth, level - GLASS.full * froth) : null); };
  const draw = (t, eye) => { const c = Math.cos(S.turn), s = Math.sin(S.turn), r = [c, s, 0], a = S.lean + .01 * Math.sin(t * 1.4), f0 = [-s, c, 0], f = [f0[0] * Math.cos(a), f0[1] * Math.cos(a), -Math.sin(a)], y = [f0[0] * Math.sin(a), f0[1] * Math.sin(a), Math.cos(a)], hip = [U0 + (S.fwd || 0), S.v, HIP + .004 * Math.sin(t * 9) * (S.moving || 0)], spot = p => add(add(add(hip, r, p[0]), f, p[1]), y, p[2]);
    set("body", place(hip, r, f, y)); { const w = S.turn + S.yaw, g = [-Math.sin(w), Math.cos(w), 0], k = Math.cos(S.tip), e = Math.sin(S.tip); set("head", place(spot([0, 0, NECK - HIP]), [Math.cos(w), Math.sin(w), 0], [g[0] * k, g[1] * k, -e], [g[0] * e, g[1] * e, k])); }
    const arm = (k, side, wrist, bend, thumb) => { const sh = spot([side * SHOULDER[0], SHOULDER[1], SHOULDER[2] - .03]), [e, b] = elbow(sh, wrist, bend); set("upper" + k, place(sh, ...along(sub(e, sh), [side, 0, .3]))); const A = along(sub(b, e), thumb); set("fore" + k, place(e, ...A)); return { A, e, b }; };
    // the right hand has the glass (or has just let go of it): the wrist goes where the glass needs it, whichever way the forearm ends up lying
    const G = S.g, out = [r[0] * .6, r[1] * .6, -.8]; let d = unit([G[0] - hip[0], G[1] - hip[1], 0]), w; for (let i = 0; i < 4; i++) { const A = along(d, [0, 0, 1]); w = add(add(add(G, [0, 0, 1], GRIP), A[0], HOLD.x), A[1], -HOLD.y); const sh = spot([SHOULDER[0], SHOULDER[1], SHOULDER[2] - .03]), [e, b] = elbow(sh, w, out); d = unit(sub(b, e)); } arm("R", 1, w, out, [0, 0, 1]);
    const L = S.l || spot([-.2, .16, .02]); arm("L", -1, L, [-r[0] * .7, -r[1] * .7, -.7], S.lup || [0, 0, 1]); set("cloth", S.wipe ? place(add(L, [f0[0] * .1, f0[1] * .1, .01]), r, f0) : null);
    // the glass
    if (S.on) { const o = S.at || G, M = (k, h, z) => place([o[0], o[1], o[2] + z], [k, 0, 0], [0, k, 0], [0, 0, h]); set("rim", M(1, 1, 0)); set("shell", M(1, 1, 0)); beerIn("beer", "froth", M, S.level, S.froth); } else for (const k of ["rim", "shell", "beer", "froth"]) set(k);
    if (S.run) { const p = S.tap.spout, o = G[2] + Math.max(.012, S.level); set("stream", place([p[0], p[1], o], [1, 0, 0], [0, 1, 0], [0, 0, p[2] - o + .004])); } else set("stream"); };
  const rest = () => { const c = Math.cos(S.turn), s = Math.sin(S.turn); return [U0 - s * .33 + c * .03, S.v + c * .33 + s * .03, 1.17]; };   // (where a glass is held, in front of them)
  const near = (p, q, dt, k = 9) => { for (let i = 0; i < 3; i++) p[i] += (q[i] - p[i]) * Math.min(1, dt * k); };
  const tend = (t, dt, eye) => { const s = t - S.t0, was = S.v; S.wipe = false; S.lup = null; let lean = .02, fwd = 0, look = null; const J = S.job;
    if (J === "idle") { if (t > S.next) { S.next = t + 6 + Math.random() * 9; S.home = 4.55 + Math.random() * .85; } walk(S.home, dt, .7); near(S.g, rest(), dt, 6); const c = Math.cos(S.turn), n = Math.sin(S.turn), k = t * 5; S.on = true; S.wipe = true; const o = [S.g[0], S.g[1], S.g[2] + .1]; S.l = [o[0] - n * .02 - c * (.1 + .018 * Math.sin(k)), o[1] + c * .02 - n * (.1 + .018 * Math.sin(k)), o[2] + .03 * Math.cos(k) + .01]; S.lup = [0, 0, 1]; look = [S.g[0] + .4, S.g[1], 1.1]; }
    else S.l = null;
    if (J === "go") { if (walk(S.tap.v + .17, dt)) go("under", t); near(S.g, rest(), dt); look = S.tap.lever; }
    if (J === "under" || J === "pour" || J === "off") { walk(S.tap.v + .17, dt); lean = .1; fwd = .07; const p = S.tap.spout, G = [p[0], p[1], p[2] - GLASS.h - .022]; near(S.g, G, dt, 11); const pull = J === "pour" ? 1 : J === "under" ? sat((s - .1) / .3) : 1 - sat(s / .25); S.l = [S.tap.lever[0] - .05 - .035 * pull, S.tap.lever[1] + .075, S.tap.lever[2] - .045 - .015 * pull]; look = [p[0], p[1], p[2] - .1]; if (J === "under" && s > .38) { S.g = G; go("pour", t); snd()?.pour(POUR); } }
    S.run = J === "pour"; if (J === "pour") { const k = sat(s / POUR); S.level = mix(.013, GLASS.full, k ** .9); S.froth = ease((k - .25) / .7); if (k >= 1) go("off", t); }
    if (J === "off" && s > .25) go("bring", t);
    if (J === "bring") { if (walk(S.to + .17, dt)) go("down", t); near(S.g, rest(), dt); look = eye; }
    if (J === "down") { walk(S.to + .17, dt); lean = .2 * ease(s / .35); fwd = .1 * ease(s / .35); near(S.g, [barU(S.to) - .08, S.to, TOP + .008], dt, 10); look = eye; if (s > .6) { S.at = [barU(S.to) - .08, S.to, TOP + .008]; go("let", t); snd()?.thud(); P.state = "served"; } }
    if (J === "let") { const k = ease(s / .5); lean = .2 * (1 - k); fwd = .1 * (1 - k); S.g = [S.at[0] - .16 * k, S.at[1] - .05 * k, S.at[2] + .02 + .1 * k]; look = eye; if (s > .55) go("served", t); }
    if (J === "served") { near(S.g, [U0 + .3, S.v - .26, .99], dt, 5); look = eye; }
    // (picked up: a clean glass, and back to polishing it)
    if (J === "taken") { near(S.g, [U0 + .1, S.v - .28, .92], dt, 7); look = eye; if (s > .7) { S.at = null; S.level = S.froth = 0; S.on = true; go("idle", t); S.next = t + 4; P.state = "idle"; } }
    S.moving = Math.min(1, Math.abs(S.v - was) / Math.max(.001, dt)); S.lean += (lean - S.lean) * Math.min(1, dt * 7); S.fwd = (S.fwd || 0) + (fwd - (S.fwd || 0)) * Math.min(1, dt * 7);
    // looking: at you if you're about, or at what they're doing
    if (eye && (J === "idle" || !look) && Math.hypot(eye[0] - U0, eye[1] - S.v) < 4.5) look = eye; let a = 0, b = .06; if (look) { const x = look[0] - U0, y = look[1] - S.v; a = Math.atan2(-x, y) - S.turn; a = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(a), Math.cos(a)))); b = Math.max(-.3, Math.min(.55, Math.atan2(1.62 - look[2], Math.hypot(x, y)))); } const k = Math.min(1, dt * 5); S.yaw += (a - S.yaw) * k; S.tip += (b - S.tip) * k; draw(t, eye); };

  // ---- yours. Y: how it's being held. k: how far up it's come (0 out of sight, 1 there), and a mouthful, from its start to its end
  const Y = { k: 0, sip: -1, level: 0, want: 0, froth: 1, sway: 0, was: null, go: 0 };
  const hold = (t, dt, F) => { if (!P.holding && Y.k <= 0) { if (Y.shown) { Y.shown = false; for (const k of ["hand", "mine", "top", "glass"]) set(k); } return; } Y.shown = true; Y.k = sat(Y.k + (P.holding ? dt / .45 : -dt / .3)); const E = m.insides()?.camera?.projectionMatrix?.elements; if (!E) return;
    let drink = 0; if (Y.sip >= 0) { Y.sip += dt / 1.25; const q = Y.sip; drink = ease(q / .3) * (1 - ease((q - .72) / .28)); if (q > .34) Y.level = Math.max(Y.want, Y.level - dt * .075); if (q >= 1) { Y.sip = -1; Y.level = Y.want; } }
    // (it sways a little as you walk)
    const x = F?.pos?.x ?? 0, z = F?.pos?.z ?? 0; if (Y.was) Y.sway = Math.min(1, Y.sway * Math.max(0, 1 - dt * 5) + Math.hypot(x - Y.was[0], z - Y.was[1]) * 1.6); Y.was = [x, z]; const b = Y.sway, in1 = ease(Y.k), hw = 1 / E[0], hh = 1 / E[5], D0 = .43, tall = hh > hw;
    const o = [mix(Math.min(.165, hw * D0 * (tall ? .42 : .5)), .004, drink) + .006 * b * Math.sin(t * 5.2), mix(-Math.min(.17, hh * D0 * (tall ? .46 : .58)), -.118, drink) - .2 * (1 - in1) + .004 * Math.sin(t * 1.5) + .007 * b * Math.abs(Math.sin(t * 5.2)), mix(-D0, -.2, drink)], tilt = mix(.05, 1.12 + .3 * (1 - Y.level / GLASS.full), drink), roll = mix(.09, 0, drink), turn = mix(.6, .95, drink);
    // the glass's own three ways, in the view's: x across, y up, z towards you. (Its foot's at o, but it's tipped about its rim as you drink)
    const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll), h = [-sr, cr * ct, cr * st], y0 = [-Math.sin(turn), 0, -Math.cos(turn)], dot = y0[0] * h[0] + y0[2] * h[2], y = unit([y0[0] - h[0] * dot, -h[1] * dot, y0[2] - h[2] * dot]), X = cross(y, h), base = add(o, h, -GLASS.h * .55), M = (r, k, up1) => { const p = add(base, h, up1); return [X[0] * r, X[1] * r, X[2] * r, 0, y[0] * r, y[1] * r, y[2] * r, 0, h[0] * k, h[1] * k, h[2] * k, 0, p[0], p[1], p[2], 1]; };
    set("hand", M(1, 1, 0)); set("glass", M(1, 1, 0)); beerIn("mine", "top", M, Y.level, Y.froth * mix(.35, 1, sat(Y.level / GLASS.full))); };

  // ---- the button, and what it does next
  let main = null, off = null, said = "", style = null, away = 0, gone = 0; if (beer && root) { const el = (cls, key) => { const b = document.createElement("button"); b.type = "button"; b.className = "bs-fly-x " + cls; b.hidden = true; if (key) b.dataset.key = key; root.append(b); return b; }; style = document.createElement("style"); style.textContent = CSS; document.head.append(style); main = el("bs-beer", "E"); off = el("bs-beerdown"); off.textContent = "Put it down"; main.addEventListener("click", e => { e.stopPropagation(); main.blur(); P.press(true); }); off.addEventListener("click", e => { e.stopPropagation(); off.blur(); P.drop(); label(true); }); }
  const foot = () => { const F = fly?.(); return !!F?.walk && !F.drive && !T.car?.in && !busy(); }, empty = () => P.holding && P.had >= SIPS && Y.sip < 0; let eyeNow = null;
  P.reach = (u, v) => offBar(u, v) < REACH; const byBar = () => up && !!eyeNow && P.reach(eyeNow[0], eyeNow[1]), canPick = () => up && P.state === "served" && !!eyeNow && Math.hypot(eyeNow[0] - S.at[0], eyeNow[1] - S.at[1]) < PICK;
  // what the button says now: "" for none, and * in front of it when there's nothing to press yet
  P.says = () => { if (!beer || !foot()) return ""; if (P.holding) return Y.sip >= 0 ? "*Cheers" : !empty() ? "Drink" : byBar() && P.state === "idle" ? "Another beer" : "Put the glass down"; if (P.state === "pouring") return byBar() || eyeNow && Math.hypot(eyeNow[0] - 5, eyeNow[1] - S.v) < 4 ? "*Pouring\u2026" : ""; if (P.state === "served") return canPick() ? "Pick up your beer" : ""; return byBar() ? "Order a beer" : ""; };
  const label = pressed => { if (!main) return; const w = P.says(), two = P.holding && foot() && !empty() ? "Put it down" : ""; if (w === said && off.hidden === !two || !pressed && wait()) return; said = w; main.hidden = !w; main.disabled = w[0] === "*"; const t = w.replace("*", ""); if (main.textContent !== t) main.textContent = t; off.hidden = !two; };
  P.order = () => { if (P.state !== "idle" || !eyeNow) return false; const v = eyeNow[1], t = performance.now() / 1000; S.to = spotFor(v); const by = [...TAPPED].sort((a, b) => Math.abs(a.v - S.to) - Math.abs(b.v - S.to)); S.tap = by[Math.floor(Math.random() * 2)]; P.kind = S.tap.name; P.state = "pouring"; go("go", t); return true; };
  P.pick = () => { if (!canPick()) return false; P.holding = true; P.had = 0; Y.level = Y.want = GLASS.full; Y.froth = 1; Y.sip = -1; Y.was = null; S.on = false; S.level = S.froth = 0; go("taken", performance.now() / 1000); P.state = "taken"; snd()?.clink(.6); sent(true); return true; };
  P.drink = () => { if (!P.holding || Y.sip >= 0 || P.had >= SIPS) return false; P.had++; Y.sip = 0; Y.want = P.had >= SIPS ? 0 : mix(.012, GLASS.full, 1 - P.had / SIPS); setTimeout(() => { if (!P.dead) snd()?.gulp(); }, 430); return true; };
  // down it goes: on the bar or a table if you're in there, and out of your hand either way
  P.drop = quiet => { if (!P.holding) return false; P.holding = false; Y.sip = -1; if (!quiet) snd()?.thud(); sent(false); if (quiet) label(); return true; };
  P.press = pressed => { const w = P.says(); if (!w || w[0] === "*") return false; let did; if (w === "Order a beer") did = P.order(); else if (w === "Another beer") { P.drop(); did = P.order(); } else if (w === "Pick up your beer") did = P.pick(); else if (w === "Drink") did = P.drink(); else did = P.drop(); label(pressed); return did; };

  P.frame = (t, dt, eye, F) => { if (P.dead) return; eyeNow = eye; if (P.holding && (T.car?.in || F?.drive || !F?.walk)) P.drop(true); if (up) tend(t, dt, F?.walk ? eye : null); hold(t, dt, F); label();
    // (one poured and left there: it's taken away after a while)
    if (P.state === "served") { const far = !eye || Math.hypot(eye[0] - S.at[0], eye[1] - S.at[1]) > 7; gone = far ? gone + dt : 0; if (gone > 20) { gone = 0; S.on = false; go("taken", t); P.state = "taken"; } } else gone = 0; };
  // (nobody near enough for any of it: the button goes too)
  P.away = () => { if (!eyeNow) return; eyeNow = null; label(); if (said) eyeNow = [99, 99, 0]; };
  // (the room's gone out of sight. What's in your hand stays there)
  P.show = on => { up = on; if (!on) { for (const k of names) if (!["hand", "mine", "top", "glass"].includes(k)) set(k); if (P.state !== "idle") { P.state = "idle"; S.at = null; S.level = S.froth = 0; S.on = true; go("idle", 0); } } };
  P.S = S; P.Y = Y; P.dispose = () => { if (P.dead) return; if (P.holding) { P.holding = false; sent(false); } P.dead = true; main?.remove(); off?.remove(); style?.remove(); try { H.remove(); } catch {} };
  return P; }
