// The footy's umpire, on the Recreation Reserve's oval. They trail the play like any umpire, until you walk onto the ground: then the whistle goes, they run over, stand in front of you and yell
// at you to get off, pointing the way out, till you do (Ash, 29 December 2026: "if I walk onto the footy oval and its not in the heli scene have an umpire come over and yell at me").
//
// Not in the helicopter scene: from when the oval's cleared to when the ambulance has gone they stand off with the players and leave you be. Nor in a vehicle, in Sky view, or in a game of your own
// (Escape Artist, a race): the ground's fair game then. Everybody has their own umpire, as they have their own match: nobody else sees you told off.
//
// A plain orange top and black shorts: no club, league or badge, and nobody's likeness. It's drawn by inverloch-players.mjs with the players, out of the same few shapes in the same material, and only
// while they are. The yells are seven short recordings (voice/umpire, 90 KB the lot), fetched behind the loading screen; with the sound or Town sounds off there's still the speech bubble.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;

// what they yell: the bubble's words, and how long the recording goes for (s)
export const LINES = {
  "oi": ["OI! Get off the ground!", 1.8], "game-on": ["There's a game on, mate! Off you GO!", 2.5], "fence": ["Behind the fence! NOW!", 1.9], "fifty": ["RIGHT! That's a fifty metre penalty!", 2.7],
  "again": ["I won't tell you again! OFF!", 2.1], "you-again": ["YOU again? Get off! Go on!", 2.4], "stay-off": ["And STAY off!", 1] };
const ROUND = ["game-on", "fence", "fifty", "again"];

// (metres, and metres a second. IN: how far over the line you are before it counts. EAR: how close they are before they start. FACE: how far in front of you they pull up; NEVER any closer than BUMP)
export const IN = 1.2, EAR = 20, FACE = 3.4, BUMP = 1.6, FAST = 13.5, PLAY = 5.6;

// ---- the umpire, in the oval's own metres, as the players are: { a, b, h, st, sp }. step(dt, w), where w is
//   ball, P: the match's; you: { a, b, look, half } on foot and near, or null (look: which way you're facing, half: how far round to each side you can see); busy: the helicopter scene
export function umpire(OVAL, { EDGE = 1.7, GATE = [27.7, -63.5], heads = 36 } = {}) {
  const U = { a: 6, b: 9, va: 0, vb: 0, h: 0, st: 0, sp: 0, mode: "game", yells: 0, blows: 0, visits: 0, say: null, sayT: 0, shout: 0, point: 0, up: 0, lean: 0 };
  let on = 0, was = null, wait = 0, since = 0, turn = 0, spot = null, told = false, chase = false;
  const inside = (r, a, b) => { const k = Math.hypot(a / (OVAL.a * r), b / (OVAL.b * r)); return k > 1 ? [a / k, b / k] : [a, b]; };
  // towards a spot, quicker the further it is, on top of however fast that spot's moving itself (fa, fb)
  const run = (ta, tb, top, dt, face, fa = 0, fb = 0) => { const da = ta - U.a, db = tb - U.b, d = Math.hypot(da, db), v = d < .15 ? 0 : d * 2.4; let wa = fa + (d ? da / d * v : 0), wb = fb + (d ? db / d * v : 0); const w = Math.hypot(wa, wb); if (w > top) { wa *= top / w; wb *= top / w; }
    const k = Math.min(1, dt * 6); U.va += (wa - U.va) * k; U.vb += (wb - U.vb) * k; U.a += U.va * dt; U.b += U.vb * dt; U.sp = Math.hypot(U.va, U.vb); if (U.sp > .3) U.st += (2.2 + 1.6 * Math.min(U.sp, 8)) * dt;
    const to = face && (U.sp < 2.5 || Math.hypot(face.a - U.a, face.b - U.b) < 9) ? Math.atan2(face.a - U.a, face.b - U.b) : U.sp > .5 ? Math.atan2(U.va, U.vb) : null; if (to != null) U.h += wrap(to - U.h) * Math.min(1, dt * 9); };
  // (round the players, not through them, and closer by them while they're after you. ease: how much of the way at once, so a player running past nudges them, and doesn't knock them)
  const clear = (P, by = 1.1, ease = 1) => { for (const p of P) { const da = U.a - p.a, db = U.b - p.b, d = Math.hypot(da, db); if (d >= by) continue; const k = (by - d) / (d || 1) * ease; U.a += d ? da * k : by * ease; U.b += db * k; } };
  const yell = key => { U.say = key; U.sayT = 0; U.yells++; };
  const quiet = () => { U.say = null; on = 0; told = false; U.mode = "game"; };
  // where they stand off for a helicopter: just outside the line, in the nearest gap between two of the players (each has a place, evenly round it), and not across the gate
  const stand = () => { const gap = TAU / heads, at = Math.atan2(GATE[1] / OVAL.b, GATE[0] / OVAL.a) - gap / 2, n = Math.round((Math.atan2(U.b / OVAL.b, U.a / OVAL.a) - at) / gap - .5); const t = at + ((((n % heads) + heads) % heads || 1) + .5) * gap; return [Math.cos(t) * (OVAL.a + EDGE), Math.sin(t) * (OVAL.b + EDGE)]; };
  U.busy = false;
  U.step = (dt, { ball, P = [], you = null, busy = false, look = null }) => {
    if (U.say && (U.sayT += dt) > LINES[U.say][1] + 1.9) U.say = null;
    // how fast you're going, from where you were. A jump somewhere else isn't a walk
    let ya = 0, yb = 0, jump = false; if (you) { if (was) { ya = (you.a - was.a) / dt; yb = (you.b - was.b) / dt; if (Math.hypot(ya, yb) > 40) { ya = yb = 0; jump = true; } ya = was.va + (ya - was.va) * Math.min(1, dt * 8); yb = was.vb + (yb - was.vb) * Math.min(1, dt * 8); } was = { a: you.a, b: you.b, va: ya, vb: yb }; } else was = null;
    const over = you && Math.hypot(you.a / OVAL.a, you.b / OVAL.b) >= 1, trespass = you && Math.hypot(you.a / (OVAL.a - IN), you.b / (OVAL.b - IN)) < 1;
    const out = Math.hypot(U.a / OVAL.a, U.b / OVAL.b); let point = 0, up = 0, lean = 0;
    if (busy) { if (!U.busy) { quiet(); spot = stand(); } U.busy = true; run(spot[0], spot[1], 7, dt, look || { a: 0, b: 0 }); if (Math.hypot(spot[0] - U.a, spot[1] - U.b) > 2) clear(P); }
    else { U.busy = false;
      if (U.mode === "game" || U.mode === "off") { on = trespass ? on + dt : 0; if (on > .45) { U.mode = "you"; U.blows++; U.visits++; since = 0; wait = 1; turn = 0; told = false; } }
      if (U.mode === "you") { since += dt; const d = you ? Math.hypot(you.a - U.a, you.b - U.b) : 0;
        if (!you || jump && over) quiet();
        else if (over) { if (told && d < 32) { yell("stay-off"); wait = 2.6; U.mode = "off"; } else quiet(); }
        else {
          // they pull up in front of you, where you can see them, coming round you if you've your back turned. Then it's one yell after another, less often if you just stand there
          const from = Math.atan2(U.a - you.a, U.b - you.b), side = Math.min(.4, (you.half ?? .6) * .42), off = you.look == null ? 0 : wrap(from - you.look), goal = Math.abs(off) > side ? wrap(clamp(off, -side, side) - off) : 0, near = d < FACE + 5, way = from + (near ? clamp(goal, -.55, .55) : 0), reach = near && Math.abs(goal) > .3 ? FACE + .6 : FACE;
          let [ta, tb] = inside(.985, you.a + Math.sin(way) * reach, you.b + Math.cos(way) * reach); run(ta, tb, FAST, dt, you, ya, yb); clear(P, .8, Math.min(1, dt * 8));
          if ((wait -= dt) <= 0 && d < (told ? EAR + 8 : EAR)) { const key = !turn ? U.visits > 1 ? "you-again" : "oi" : ROUND[(U.visits + turn + 2) % ROUND.length]; yell(key); told = true; wait = LINES[key][1] + (turn > ROUND.length ? 6.4 : turn ? 2.9 : 1.9); turn++; }
          if (since < 1) up = 1; else if (d < 9) { point = 1; lean = U.say && U.sayT < LINES[U.say][1] ? 1 : .35; } } }
      else if (U.mode === "off") { if (!you || (wait -= dt) <= 0) quiet(); else { run(U.a, U.b, 2, dt, you); point = wait > 1.2 ? 1 : 0; lean = U.say && U.sayT < 1 ? 1 : 0; } }
      if (U.mode === "game") { // (a short kick off the ball, or off where it's coming down, on the side they're on already, and never in the way. They pull up when they've caught up with it, and are off again as it goes)
        const q = ball.time ? { a: ball.to[0], b: ball.to[1] } : ball, da = U.a - q.a, db = U.b - q.b, d = Math.hypot(da, db) || 1, [ta, tb] = inside(.93, q.a + da / d * 15, q.b + db / d * 15); chase = d > 26 || d < 9 || chase && Math.hypot(ta - U.a, tb - U.b) > 2; if (chase) run(ta, tb, d > 45 ? 7.5 : PLAY, dt, d < 24 ? ball : null); else run(U.a, U.b, 1, dt, ball); clear(P); } }
    // (never over the line, but for standing off it; and never on top of you: they step round, along the line if that's where you've got them, no further than they have to in any one picture)
    if (!busy) { const lim = Math.max(.99, Math.min(out, Math.hypot(U.a / OVAL.a, U.b / OVAL.b))); for (let i = 0; i < 90; i++) { [U.a, U.b] = inside(lim, U.a, U.b); if (!you || U.mode === "game") break; const da = U.a - you.a, db = U.b - you.b, e = Math.hypot(da, db); if (e >= BUMP - .01) break; const w = Math.atan2(da, db) + (i ? .04 : Math.min(.15, dt * 4)); U.a = you.a + Math.sin(w) * BUMP; U.b = you.b + Math.cos(w) * BUMP; } }
    // (how far each arm's come up, and how loud they are this moment: the mouth goes with it)
    const ease = (v, to, k) => v + (to - v) * Math.min(1, dt * k); U.point = ease(U.point, point, 7); U.up = ease(U.up, up, 9); U.lean = ease(U.lean, lean, 7); const t = U.sayT; U.shout = U.say && t < LINES[U.say][1] ? .35 + .65 * Math.abs(Math.sin(t * 9.5) * Math.cos(t * 3.1)) : 0;
    if (you && U.point > .02) { // the nearest way off the ground, from where you are
      const r = Math.hypot(you.a / OVAL.a, you.b / OVAL.b) || 1; U.way = r > .02 ? Math.atan2(you.a / (OVAL.a * OVAL.a), you.b / (OVAL.b * OVAL.b)) : 0; }
    return U; };
  U.rest = quiet;
  return U; }

// ---- the shapes: the players' own limbs and head in an umpire's colours, with a face, as you see this one up close. `leg` and the other two are inverloch-players.mjs's
const ORANGE = 0xff6a13, DARK = 0x17181b, WHITE = 0xf4f4f0, SKIN = 0xd9a987, HAIR = 0x4a2f1c;
export const umpireShapes = (shape, ball8, leg) => ({
  umpBody: () => shape().tube([[.8, .172, .12], [.95, .162, .112]], () => DARK).tube([[.9, .178, .126], [1.12, .184, .126], [1.3, .21, .128], [1.41, .192, .11], [1.46, .077, .068]], () => ORANGE).tube([[1.445, .084, .075], [1.475, .07, .062]], () => DARK)
    .tube([[1.43, .052, .055], [1.53, .048, .052]], () => SKIN).tube(...ball8(1.61, .1, .135, SKIN, .01, 0, 7)).tube([[1.6, .106, .1, -.022], [1.68, .114, .12, -.012], [1.745, .085, .092, -.005], [1.77, .001, .001, 0]], () => HAIR)
    // eyes under a frown, a nose, an ear each side, and the whistle on its cord
    .box(-.046, 1.606, .07, -.018, 1.628, .112, DARK).box(.018, 1.606, .07, .046, 1.628, .112, DARK).box(-.052, 1.636, .07, -.014, 1.647, .118, HAIR).box(.014, 1.636, .07, .052, 1.647, .118, HAIR).box(-.012, 1.572, .08, .012, 1.612, .132, SKIN).box(-.112, 1.585, -.012, -.085, 1.635, .02, SKIN).box(.085, 1.585, -.012, .112, 1.635, .02, SKIN)
    .box(-.02, 1.19, .1, .02, 1.225, .155, DARK).box(-.004, 1.22, .1, .004, 1.4, .136, DARK),
  umpLeg: () => leg(DARK, WHITE, ORANGE, DARK),
  umpArm: () => shape(8).tube([[-.665, .001, .001], [-.64, .028, .032], [-.55, .036, .038], [-.3, .042, .044], [-.2, .046, .048]], () => SKIN).tube([[-.27, .058, .06], [0, .062, .062], [.045, .034, .034]], () => ORANGE).box(-.011, -.715, -.012, .011, -.6, .012, SKIN),
  umpMouth: () => shape(8).box(-.027, -.5, 0, .027, .5, .03, 0x4a1512) });
export const COUNT = { umpBody: 1, umpLeg: 2, umpArm: 2, umpMouth: 1 };

// where every piece goes: into `to`, the copies' numbers by shape name. (x, y, z: their feet in the town; h, way: which way they face, and which way they point, in the town)
export function draw(U, to, put, x, y, z, h, way, t) {
  const s = 1.06, run = Math.min(1, U.sp * .16), sw = Math.sin(U.st) * run, f = Math.min(.2, U.sp * .024) + U.lean * .16 + U.shout * .05, sh = Math.sin(h), ch = Math.cos(h), sf = Math.sin(f), cf = Math.cos(f); y += .045 + Math.abs(Math.cos(U.st)) * Math.min(.07, U.sp * .012);
  const at = (X, Y, Z) => [x + ch * X * s + sh * (sf * Y + cf * Z) * s, y + (cf * Y - sf * Z) * s, z - sh * X * s + ch * (sf * Y + cf * Z) * s];
  put(to.umpBody, 0, h, f, s, s, s, x, y, z);
  // (an open mouth, as tall as they're loud; nothing at all between yells)
  const open = U.shout * .05; put(to.umpMouth, 0, h, f, open ? s : 0, open * s, open ? s : 0, ...at(0, 1.548, .083));
  const side = wrap(way - h), left = side > 0;  // (they point with whichever arm's nearer the way out, and jab a finger at you with the other)
  for (let q = 0; q < 2; q++) { const d = q ? 1 : -1; put(to.umpLeg, q, h, f * .4 + d * sw, s, s, s, ...at(d * .092, .86, 0));
    const swing = f - d * sw * .9 - Math.min(.5, U.sp * .06), pointing = (q === 1) === left, jab = Math.sin(t * 11) * (.06 + U.shout * .3); let turn = h, pitch = swing;
    if (pointing) { turn = h + clamp(side, -2.2, 2.2) * U.point; pitch += (-1.62 + jab * .25 - pitch) * U.point; } else pitch += (-1.3 + jab - pitch) * U.point * (U.lean > .5 ? 1 : .55);
    if (q === 0 && U.up > .01) pitch += (-3 - pitch) * U.up;  // (an arm straight up as the whistle goes)
    put(to.umpArm, q, turn, pitch, s, s, s, ...at(d * .222, 1.375, 0)); } }

// ---- the bubble over their head. It's on the page from the start and only moved and faded, so nothing comes or goes under a thumb. None where there's no page (the tests)
export function bubble() {
  if (typeof document === "undefined" || !document.getElementById) return null; const box = document.getElementById("bsTown") || document.body; if (!box?.append) return null;
  const el = document.createElement("div"), who = document.createElement("b"), text = document.createTextNode(""); el.className = "bs-peer said bs-umpire"; who.textContent = "Umpire"; el.append(who, text); el.style.opacity = "0"; el.setAttribute("aria-hidden", "true"); box.append(el);
  let shown = false, line = "", where = "";
  return { el, hide() { if (shown) { shown = false; el.style.opacity = "0"; } }, remove() { el.remove(); },
    // (over a spot in the town, from the camera `c`, `fov` degrees tall; kept on the screen, and put away if it's behind you)
    show(words, c, fov, x, y, z) { const w = box.clientWidth, h = box.clientHeight, f = 1 / Math.tan(fov * Math.PI / 360) * h / 2, dx = x - c.x, dy = y - c.y, dz = z - c.z, sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), ahead = -dx * sn - dz * cs, far = ahead * cp + dy * sp; if (far < .6) return this.hide();
      const X = w / 2 + (dx * cs - dz * sn) / far * f, Y = h / 2 - (dy * cp - ahead * sp) / far * f; if (X < -60 || X > w + 60 || Y > h + 40) return this.hide();
      if (words !== line) text.data = line = words; const half = Math.min(112, w / 2 - 6), go = `translate(${Math.round(clamp(X, half + 6, w - half - 6))}px, ${Math.round(clamp(Y, 96, h - 20))}px) translate(-50%, -100%)`; if (go !== where) el.style.transform = where = go; if (!shown) { shown = true; el.style.opacity = "1"; } } }; }
