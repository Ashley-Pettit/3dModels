// The guided tour of Inverloch Prime (Ash, 30 December 2026: "I want it to tour inverloch for me, i can start or pause or stop the tour at any time ... Occasionally fly, occasionally drive, start with a walk. It should
// occasionally teleport so its not boring with long drives"). This is what runs it; the stops, their words and the ways between them are in inverloch-tour-stops.mjs.
// It's only fetched for somebody who gets it: Settings, Admin, Guided tour, off to start with (invTourFor in app.html).
//
// How it goes: each stop is a list of things to do, and each of those is a generator that's stepped once a frame, before you're moved (step, from bsFlyTick). So a pause is just not stepping it, and it carries on from the same place.
// - On foot it's you that's moved, along a line rounded at its corners, with the view easing round to what there is to see. In a car, a boat or in the air it's the town's own Autodrive, or the same stick and flying a person has.
// - Between places that are too far apart the screen goes navy with the next stop's name on it, and it comes back once the new place is drawn, so whatever a jump has to load is behind that.
// - Take over whenever you like: the Move stick, the driving keys, a click to walk, getting in or out of something, Sky view or a jump of your own all pause it. Looking round doesn't: the view comes back to the tour by itself.
// - Emma and Stuart tell you about each stop (inverloch-tour-voice.mjs), a line at a time, with its words on the card. That pauses, skips and stops with it, and the tour doesn't move on till they've finished.
// - Some lines show you how something's done, on the screen you'd do it on (SHOW): Go to with a place typed in, an artwork's card, the buttons lit up. It's only shown: nothing's picked or saved. Touch it and it's yours, and the tour waits.
// - It's only ever your own view and your own person. To anybody else in town you're somebody walking, driving or flying past.
import { tourVoice } from "./inverloch-tour-voice.mjs?v=3";
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = k => k * k * (3 - 2 * k), GO_KEY = /^(Key[WASDCX]|Space|Arrow)/;
// how far off its line you can be and it's still the tour walking you (metres). Any further and you've gone off by yourself: Resume takes you back there first
const OFF = 3;

// a line with its corners rounded (each pass cuts them, so it never leaves the inside of the line you gave it), and how far along each point is
export function trail(points, passes = 3) {
  let P = points.map(p => p.slice()); for (let n = 0; n < passes && P.length > 2; n++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], mix = f => a.map((v, k) => v + (b[k] - v) * f); if (i) Q.push(mix(0.25)); if (i + 2 < P.length) Q.push(mix(0.75)); } Q.push(P[P.length - 1]); P = Q; }
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = S[S.length - 1]; let k = 0;
  const at = s => { s = clamp(s, 0, L); if (S[k] > s) k = 0; while (k + 2 < S.length && S[k + 1] < s) k++; const f = S[k + 1] > S[k] ? (s - S[k]) / (S[k + 1] - S[k]) : 0; return P[k].map((v, i) => v + (P[Math.min(k + 1, P.length - 1)][i] - v) * f); };
  const near = (x, z, from = 0, reach = 60) => { let best = from, d = Infinity; for (let s = from; s <= Math.min(L, from + reach); s += 1) { const p = at(s), e = Math.hypot(p[0] - x, p[1] - z); if (e < d) { d = e; best = s; } } return [best, d]; };
  return { P, L, at, near };
}
// eases one number to another without a jerk: v is [where it is, how fast it's going]
const glide = (v, to, dt, secs, most) => { const w = 2 / secs, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = clamp(v[0] - to, -most * secs, most * secs), t = (v[1] + w * d) * dt; v[1] = (v[1] - w * t) * e; v[0] = v[0] - d + (d + t) * e; };

const CSS = `
.bs-tour-veil { position: absolute; inset: 0; z-index: 0; display: grid; place-items: center; background: #0b2239; color: #fff; opacity: 0; pointer-events: none; transition: opacity .32s ease; }
.bs-tour-veil.on { opacity: 1; }
.bs-tour-veil b { font: 800 clamp(26px, 5.2vw, 46px)/1.15 var(--ui, system-ui, sans-serif); letter-spacing: -.01em; padding: 0 24px; text-align: center; }
.bs-tour { position: absolute; z-index: 5; left: 50%; bottom: calc(18px + env(safe-area-inset-bottom)); transform: translateX(-50%); box-sizing: border-box; width: min(460px, calc(100% - 32px)); padding: 11px 14px 12px; border-radius: 16px; color: #fff; pointer-events: auto;
  background: rgba(24, 27, 44, .86); box-shadow: 0 6px 24px rgba(0, 0, 0, .28); -webkit-user-select: none; user-select: none; font: 500 14px/1.4 var(--ui, system-ui, sans-serif); }
.bs-tour[hidden] { display: none; }
.bs-tour-t { display: flex; align-items: baseline; gap: 10px; }
.bs-tour-t b { flex: 1; font-size: 16px; font-weight: 700; min-width: 0; }
.bs-tour-t span { font-size: 12px; opacity: .78; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bs-tour p { margin: 3px 0 9px; }
.bs-tour-b { display: flex; gap: 8px; }
.bs-tour-b button { flex: 1; min-height: 44px; border: 0; border-radius: 11px; font: inherit; font-weight: 650; color: #fff; background: rgba(255, 255, 255, .16); cursor: pointer; touch-action: manipulation; }
.bs-tour-b button.main { flex: 1.5; color: #14182b; background: #ffd23f; }
.bs-tour-b button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
@media (hover: hover) { .bs-tour-b button:hover { background: rgba(255, 255, 255, .26); } .bs-tour-b button.main:hover { background: #ffdd6e; } }
/* a phone held up: up under the buttons, clear of the sticks and what's in the corners down there. Held sideways: low in the middle, between them */
@media (pointer: coarse) and (orientation: portrait) { .bs-tour { bottom: auto; top: calc(104px + env(safe-area-inset-top)); width: calc(100% - 24px); padding: 9px 12px 10px; font-size: 13.5px; } .bs-tour-t b { font-size: 15px; } .bs-tour p { margin: 2px 0 8px; } }
@media (orientation: landscape) and (max-height: 520px) { .bs-tour { bottom: calc(8px + env(safe-area-inset-bottom)); width: min(400px, calc(100% - 392px)); padding: 7px 10px 8px; font-size: 12.5px; line-height: 1.3; border-radius: 14px; } .bs-tour-t b { font-size: 14px; } .bs-tour p { margin: 1px 0 6px; } .bs-tour-b { gap: 6px; } .bs-tour-b button { min-height: 40px; } }
/* what would only be in the way while it's showing you round. It's all still there, and it's back as soon as you pause */
/* (the Tour button makes that row longer: On foot and Sky view move along to make room, as they do for Arlo's. A small phone held sideways: only its picture) */
@media (min-width: 1000px) { body.bstown:has(#bsTourBtn:not([hidden])) .bs-town-mode { left: min(50%, calc(100% - 597px)); } body.bstown:has(#bsTourBtn:not([hidden])):has(.bs-slides > .bs-arlo:not([hidden])) .bs-town-mode { left: min(50%, calc(100% - 701px)); } }
@media (pointer: coarse) and (orientation: landscape) and (max-width: 760px) { .bs-fly .bs-slides > #bsTourBtn { width: 34px; padding: 0; justify-content: center; } #bsTourBtn > span { display: none; } }
/* (a small window: the list of keys would be under the card) */
@media (max-width: 1180px) { body:has(.bs-tour:not([hidden])) .bs-keys { opacity: 0; pointer-events: none; } }
body.bstour :is(.bs-upchip, .bs-unstick, #bsCarBtn, .bs-keys, .bs-arlo-tag, #toast), body.bstour:not(.bsplane) .inv-embed-labels { opacity: 0 !important; pointer-events: none !important; }
/* (a computer has what you can press in a car or a boat low in the middle too, in one tray: out of the way while it's driving, and draw() stands the card on top of it once you've got it) */
@media (hover: hover) and (pointer: fine) { body.bstour :is(.bs-ridebar, .bs-ridebtn) { visibility: hidden !important; } }
/* (a phone: the drone's four, up the right side of what it's showing you. They're back when you pause) */
@media (pointer: coarse) { body.bstour :is(.bs-dhome, .bs-dfollow, .bs-coo, .bs-grip) { visibility: hidden !important; } }
/* what it's showing you: the button lit up, and the card out of the way of the screen that's open (bstourshow) */
.bs-tour-lit { outline: 3px solid #ffd23f !important; outline-offset: 3px; animation: bs-tour-lit 1.1s ease-in-out infinite; }
@keyframes bs-tour-lit { 50% { outline-color: rgba(255, 210, 63, .35); } }
body.bstourshow .bs-gps-box { max-height: calc(100% - 256px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); }
body.bstour.bstourkeys :is(.bs-keys, #bsFly .bs-keys) { opacity: 1 !important; }
@media (pointer: coarse) and (orientation: portrait) { body.bstourshow .bs-tour { top: auto; bottom: calc(196px + env(safe-area-inset-bottom)); } body.bstourshow .bs-gps-box { max-height: calc(100% - 424px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); } }
/* (a phone on its side has the artwork's card on the right: this one goes between that and the stick) */
@media (orientation: landscape) and (max-height: 520px) { body.bstourart .bs-tour { left: 162px; transform: none; width: min(400px, calc(100% - 510px)); } body.bstourshow .bs-gps-box { max-height: calc(100% - 186px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); } }
@media (prefers-reduced-motion: reduce) { .bs-tour-veil { transition-duration: .01s; } .bs-tour-lit { animation: none; } }`;

export function installTour(T, { stops: ALL, fly, here, toast, icon, talking }) {
  const F0 = fly(), C = T.car, box = document.getElementById("bsFly"), row = document.querySelector("#bsFly .bs-slides"); if (!F0 || !C || !box || !row) return null;
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const css = make("style"); css.textContent = CSS; document.head.append(css);
  // ---- the button, and what's on the screen while it's going
  const btn = make("button", "bs-fly-x bs-tour-go"); btn.type = "button"; btn.id = "bsTourBtn"; btn.innerHTML = icon; btn.append(make("span", "", "Tour")); btn.setAttribute("aria-label", "Guided tour"); btn.title = "Guided tour: sit back and be shown round"; btn.hidden = true;
  const veil = make("div", "bs-tour-veil"), veilName = make("b"); veil.setAttribute("aria-hidden", "true"); veil.append(veilName);
  const card = make("section", "bs-tour"), top = make("div", "bs-tour-t"), name = make("b"), count = make("span"), text = make("p"), foot = make("div", "bs-tour-b"), bPause = make("button", "main", "Pause"), bNext = make("button", "", "Next"), bStop = make("button", "", "Stop");
  card.setAttribute("aria-label", "Guided tour"); text.setAttribute("aria-live", "polite"); for (const b of [bPause, bNext, bStop]) b.type = "button"; top.append(name, count); foot.append(bPause, bNext, bStop); card.append(top, text, foot); card.hidden = true;
  row.prepend(btn); box.prepend(veil); box.append(card);
  // (a press on the card is the card's: never a look round, a walk or a shot at the town behind it)
  for (const t of ["pointerdown", "pointerup", "click", "dblclick"]) card.addEventListener(t, e => e.stopPropagation(), { passive: true });

  let run = null, fix = null, paused = false, why = "", i = 0, stops = [], S = null, again = 0, idle = 9, clock = 0, real = 0, going = false, shown = "", allowed = false, seen = performance.now(), lastPose = null, letGo = false, told = -1, asked = false, held = null;
  const cam = { y: [0, 0], p: [0, 0], off: [0, 0], was: null }, want = { ride: null, x: 0, z: 0, yaw: 0, pitch: 0 }, swing = [0, 0, 1];
  const ground = (x, z) => T.model.groundAt?.(x, z) ?? 0, games = () => T.race?.active?.() || T.tag?.active?.() || C.rexInfo?.()?.live || C.inGame?.();
  const at = () => C.in ? C.where?.() || fly().pos : fly().pos, thumbs = F => !!F?.joys?.some(j => j.held());

  // ---- the generators' own words. Each one's given how long the frame was
  function* wait(secs) { for (let t = 0; t < secs;) t += yield; }
  const dark = on => veil.classList.toggle("on", on);
  // the screen's back once the new place is drawn: a few quick frames in a row, or 2.6 seconds at most
  function* settle(least) { let t = 0, good = 0; while (t < least || (good < 5 && t < 2.6)) { yield; t += real; good = real < 0.07 ? good + 1 : 0; } }
  // out of whatever the tour's in, and that goes back to where it lives (what's been driven off would be left all over town). Never something you got into yourself
  const drop = () => { if (!C.in) return; const w = want.ride; if (w && w.is()) { if (w.G) w.G.goHome = true; if (w.home) { C.raceWarp(...w.home); C.carPoke(c => { c.v = 0; }); } C.out(); if (w.G) w.G.goHome = false; } else C.out(); };
  const look = (yaw, pitch) => { const F = fly(); cam.y = [yaw, 0]; cam.p = [pitch, 0]; cam.off = [0, 0]; cam.was = null; F.yaw = yaw; F.pitch = pitch; };
  function* jump(spot, title) { going = true; veilName.textContent = title || ""; dark(true); yield* wait(0.4); drop(); want.ride = null; aim([0, 0, 1]);
    if (T.startAt(spot) === false) return false; T.night?.tour(!!S?.night, 0); look(spot[2], spot[3] || 0); Object.assign(want, { x: spot[0], z: spot[1], yaw: spot[2], pitch: spot[3] || 0 }); going = false; yield* settle(title ? 1.15 : 0.4); return true; }
  // (the screen's back, and what's said about it starts, once)
  const arrive = () => { dark(false); if (told !== i) { told = i; const L = linesOf(stops[i]); talk = { L, n: 0, on: false, t: L[0]?.at ?? 0.35 }; } };

  // ---- what's said: a stop's lines one after another, each with its words on the card. It goes by how long each one is, so it's the same with the sound off. With it on, the next one waits for the voice to be done as well
  // (talk: this stop's lines, which one it's up to, whether that's being said, and how long till it starts or ends. far: which of the stop's acts it's on, and how far through that)
  let talk = null, far = [0, 0], up = null;
  const voice = tourVoice({ snd: () => T.snd, talking }), linesOf = q => (q.say || []).map((l, n) => ({ ...l, id: q.id + (n ? n + 1 : "") })).filter(l => !l.when || l.when(T));
  const soon = (k, n = 0) => { const out = []; for (; k < stops.length && out.length < 3; k++, n = 0) out.push(...linesOf(stops[k]).slice(n).map(l => l.id)); return out.slice(0, 3); }, hush = k => { told = -1; talk = null; put(); voice.cut(); voice.want(k == null ? [] : soon(k)); };
  const said = (n = Infinity) => !talk || talk.n >= Math.min(n, talk.L.length), due = l => !l.on || far[0] > l.on[0] || (far[0] === l.on[0] && far[1] >= l.on[1]);
  const chat = dt => { const q = talk, l = q?.L[q.n]; if (!l || told !== i) return; q.t -= dt;
    if (q.on) { up?.tick(l.secs - q.t); if (q.t > 0 || voice.busy) return; q.on = false; const n = q.L[++q.n]; q.t = n?.at ?? 0.45; if (up && up.kind !== n?.show?.[0]) put(); }
    else if (q.t <= 0 && due(l)) { q.on = true; q.t = l.secs; voice.cue(l.id, 0, soon(i, q.n + 1)); if (l.show) put(l); } };

  // ---- what a line shows you while it's said. Each: put up with what's after its name in the line's `show`, and gives back { tick: every frame, with how far into the line it is, off }. The next line can carry on with the same one
  const lit = new Set(), light = (...sel) => { for (const e of lit) e.classList.remove("bs-tour-lit"); lit.clear(); for (const e of sel.length ? document.querySelectorAll(sel.join()) : []) { e.classList.add("bs-tour-lit"); lit.add(e); } };
  const SHOW = {
    light: (...sel) => { light(...sel); return {}; },
    // an artwork's own card, as a tap on it opens
    art: title => { const A = T.art, q = A?.list?.find(q => q.title === title); if (!q) return {}; A.open(q, 0.3); document.body.classList.add("bstourshow", "bstourart"); return { off: () => { document.body.classList.remove("bstourart"); if (A.art === q) A.close(); } }; },
    // Go to, as you'd use it. steps: [seconds into the line, "light" its button, "open", "type" (what), "how" (you, auto or jump), "games"]. T.gps.show does each of them, and says if you touch it
    goto: () => { const G = T.gps?.show; if (!G) return {}; let word = "", from = 0, n = 0; const DOES = { light: () => light("#bsGpsBtn"), open: () => { light(); document.body.classList.add("bstourshow"); G.open(() => { up = null; pause("Go to is yours now. Resume carries on with the tour."); }); }, type: w => { word = w; }, how: k => G.how(k), games: () => G.games() };
      return { line(l) { this.steps = l.show[1]; this.k = 0; }, tick(t) { for (let q; (q = this.steps[this.k]) && t >= q[0]; this.k++) { DOES[q[1]](q[2]); if (q[1] === "type") { from = q[0]; n = 0; } } const m = Math.min(word.length, Math.floor((t - from) / 0.16) + 1); if (word && this.steps.some(q => q[2] === word) && m > n) { n = m; G.type(word.slice(0, n)); } }, off: () => G.close() }; },
    // how to work what you're in: the list of keys on a computer, and the stick and its buttons on a phone
    keys: (...sel) => { document.body.classList.add("bstourkeys"); light(...sel); return {}; }
  };
  const put = l => { if (up && l && up.kind === l.show[0] && up.line) { up.line(l); return; } if (up) { up.off?.(); up = null; } light(); document.body.classList.remove("bstourshow"); document.body.classList.remove("bstourkeys"); if (!l || thumbs(fly())) return;
    const [kind, ...with_] = l.show, q = SHOW[kind](...with_); up = { tick() {}, ...q, kind }; up.line?.(l); };

  // the ride called this. is(): are you in it? free(): could you be?
  // the road rules, for a drive with a.law (Ash, 31 December 2026: "In this follow the road rules. 50km/h"). Autodrive keeps left, follows whatever's in front and indicates by itself, and asks this how fast it may go: a.law at most, easing off
  // for each place in a.give, and stopping short of it while there's somebody to give way to (12 seconds at most, so nobody can keep it there).
  // give: [x, z (the line), how fast to go over it, "cars" or "people", and where they'd be: x, z and how far round, and { ease: how hard it slows down for it (metres a second, every second), stop: it's a stop sign,
  // so it stops whoever's about, and for this long (seconds), short: how far from the line its middle stops }]. Over the line it's away again, foot down (Ash, 31 December 2026: "slow down a bit earlier for the pedestrian crossing but then speed up again quickly")
  const busy = (who, x, z, r, w, ux, uz) => { const there = (a, b) => Math.hypot(a - x, b - z) < r; if ((T.peers?.list?.() || []).some(q => there(q.x, q.z))) return true;
    if (who === "people") return [...(T.walkers?.near?.() || []), ...(T.folk?.() || []).filter(q => q.shown)].some(q => there(q.x, q.z));
    return (T.traffic?.cars || []).some(D => { const v = D.v || 0, dx = D.x - w.x, dz = D.z - w.z; if (D.x == null || D.away || v < 0.8 || (dx * ux + dz * uz < 0 && Math.abs(dx * uz - dz * ux) < 3)) return false;  // (not one that's stopped, or that's behind you)
      return [0, 0.7, 1.4, 2.1, 2.8].some(t => there(D.x + Math.sin(D.h) * v * t, D.z + Math.cos(D.h) * v * t)); }); };
  const rules = a => { const give = a.give || [], waited = give.map(() => 0), stood = give.map(() => 0), law = dt => { const w = at(), ux = Math.sin(w.heading), uz = Math.cos(w.heading); let v = a.law; law.held = false;
      give.forEach(([x, z, past, who, X, Z, r, { ease = 2.2, stop = 0, short = 3.2 } = {}], k) => { const d = (x - w.x) * ux + (z - w.z) * uz; if (d < 0 || Math.hypot(x - w.x, z - w.z) > 45) return; const halt = stood[k] < stop, wait = halt || d > 2.4 && d < 24 && waited[k] < 12 && busy(who, X, Z, r, w, ux, uz);
        if (halt && d < short + 1.5 && Math.abs(w.speed) < 0.3) { stood[k] += dt; law.held = true; } else if (wait && !halt && Math.abs(w.speed) < 1) { waited[k] += dt; law.held = true; } v = Math.min(v, Math.sqrt((wait ? 0 : past * past) + 2 * (wait ? 2.2 : ease) * Math.max(0, d - (wait ? short : 1)))); });
      return v === a.law && Math.abs(w.speed) < v - 0.4 ? v + 1.6 : v; }; return law; };
  const NAME = q => q.src?.name || q.home?.name, rideOf = what => { const carAt = Array.isArray(what), P = carAt ? null : C.planes.find(q => NAME(q) === what), G = carAt || P ? null : C.owns.find(q => NAME(q) === what), A = carAt || P || G ? null : C.zoo?.find(q => q.k === what);
    // (one of the cars parked along the streets, by where it stands: the nearest to there, a few doors up if that one's out. home: where it goes back to)
    if (carAt) { const q = T.model.nearestCar?.(what[0], what[1], 6) || T.model.nearestCar?.(what[0], what[1], 60); return q ? { what, o: q, home: [q.x, q.z, q.heading], free: () => true, is: () => !!C.in && C.where?.()?.kind === "car" && C.carPoke?.(c => !!c.id && String(c.id) === String(q.id)) === true, in: () => C.getIn({ ...q, distance: 0 }) } : null; }
    // (the drone: the nearest one, by its remote. Everybody has one of their own, so nobody else can have it)
    if (what === "The drone") { const o = C.droneAt?.(); return o ? { what, D: true, o, home: o.drone, free: () => true, is: () => !!C.in && C.where?.()?.kind === "drone", in: () => C.getIn({ remote: true }) } : null; }
    const o = P || G || A; if (!o) return null;
    return { what, P, G, A, o, free: () => !o.takenBy && !o.locked && !o.shut, is: () => { const w = C.in && C.where?.(); if (!w) return false; if (P) return w.kind === "plane" && Math.hypot(w.x - P.x, w.z - P.z) < 1; if (A) return w.kind === "animal" && w.animal === A.k; return w.kind === "car" && C.carPoke?.(c => c.own === G) === true; }, in: () => C.getIn(P ? { plane: P } : A ? { animal: A } : { own: G, gold: false }) }; };
  const getIn = R => { const F = fly(); if (R.is()) return true; if (C.in || !R.free() || !T.walk || T.tween) return false; F.goTo = F.faceTo = null;
    R.in(); if (!R.is()) { if (C.in) C.out(); return false; } want.ride = R; lastPose = null; return true; };
  // put it, and you in it, somewhere (behind the navy, or as it sets off): [x, z, which way it faces, how high up, how fast]
  const place = (R, p) => { if (R.A) { R.A.x = p[0]; R.A.z = p[1]; R.A.h = p[2]; R.A.y = ground(p[0], p[1]); } C.raceWarp(p[0], p[1], p[2], R.P || R.D ? ground(p[0], p[1]) + (p[3] || 0) : undefined); if (!R.P) C.carPoke(c => { c.v = p[4] || 0; }); if (R.P) { R.P.air = (p[3] || 0) > 1; R.P.v = p[4] || 0; if (R.P.air) R.P.spin = 1; } C.camReset?.(); };

  // ---- a line being steered along: a spot on it, moved over to its right (left is less than 0), with which way it goes there; the next so many metres of it, every 2; and how far over to go for somebody on foot who's on it or close to it in the next 24
  // (null: there's nobody). By whichever side they leave more room, or the other if there's a wall there, and till they're 3 m behind
  const PAST = 7, ROOM = 2.1, beside = (line, s, over) => { const p = line.at(s), a = line.at(s - 0.5), b = line.at(s + 0.5), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / d, z = (b[1] - a[1]) / d; return [p[0] - z * over, p[1] + x * over, Math.atan2(x, z)]; };
  const along = (line, s, ahead) => { const P = []; for (let k = s; k <= Math.min(line.L, s + ahead); k += 2) P.push(beside(line, k, 0)); return P; };
  const roundThem = (line, s, w) => { const L = []; for (const q of [...(T.walkers?.near?.() || []), ...(T.folk?.() || []).filter(q => q.shown), ...(T.peers?.list?.() || [])]) { if (Math.hypot(q.x - w.x, q.z - w.z) > 24) continue;
      const [k, d] = line.near(q.x, q.z, Math.max(0, s - 3), 27), [x, z, h] = beside(line, k, 0); if (d < 2 * ROOM) L.push([k, (q.z - z) * Math.sin(h) - (q.x - x) * Math.cos(h)]); }
    const first = Math.min(...L.filter(q => Math.abs(q[1]) < ROOM).map(q => q[0])); if (first === Infinity) return null; const them = L.filter(q => Math.abs(q[0] - first) < 5).map(q => q[1]);
    return them.flatMap(v => [v - ROOM, v + ROOM]).filter(o => them.every(v => Math.abs(o - v) > ROOM - 0.01)).sort((a, b) => Math.abs(a) - Math.abs(b)).find(o => { const [x, z, h] = beside(line, first, o); return !T.invStatic?.depth?.(x, z, h, 1.55, 1); }) ?? 0; };

  // ---- what a stop can ask for
  const DO = {
    // walk: a line to follow. v: metres a second. see: [[from, to, x, z, how high off the ground]], what to look at between those shares of the way; the rest of the time you look where you're going
    *walk(a) { const F = fly(), line = trail([[F.pos.x, F.pos.z], ...a.walk]), top = a.v || 3.7; let s = 0, v = a.roll || 0, off = [0, 0];
      for (let g = again; s < line.L - 0.05;) { const dt = yield; if (g !== again) { const p = line.at(s); off = [F.pos.x - p[0], F.pos.z - p[1]]; g = again; v = 0; }
        const left = line.L - s, to = a.thru ? top : Math.min(top, Math.max(0.5, Math.sqrt(2 * 1.8 * left))); v += clamp(to - v, -4 * dt, 2.6 * dt); s = Math.min(line.L, s + v * dt);
        const p = line.at(s), ahead = line.at(Math.min(line.L, s + Math.max(2.2, top * 0.9))), k = s / line.L, e = Math.exp(-dt * 3); off[0] *= e; off[1] *= e; stand(p[0] + off[0], p[1] + off[1]);
        far[1] = k; const q = a.see?.find(q => k >= q[0] && k < q[1]); if (q) face(q.slice(2), dt); else if (Math.hypot(ahead[0] - p[0], ahead[1] - p[1]) > 0.4) turn(Math.atan2(-(ahead[0] - p[0]), -(ahead[1] - p[1])), a.pitch ?? -0.01, dt); else turn(want.yaw, want.pitch, dt); } },
    // stay: seconds. till: and till this many of the stop's lines have been said. see: a spot to look at (or a function of T, for something that moves about), or turn: how far to pan round, slowly, and pitch
    *stay(a) { const y0 = cam.y[0], p0 = a.pitch ?? cam.p[0]; for (let t = 0; t < a.stay || (a.till && !said(a.till) && t < a.stay + 30);) { const dt = yield; t += dt; far[1] = Math.min(1, t / a.stay); stand(want.x, want.z); if (a.see) face(typeof a.see === "function" ? a.see(T) || [want.x, want.z - 9] : a.see, dt); else turn(y0 + (a.turn || 0) * ease(Math.min(1, t / a.stay)), p0, dt, 0.35); } },
    // somewhere else in the same stop, by a quick fade with no name on it: as `at`
    *cut(a) { veilName.textContent = ""; dark(true); yield* wait(0.36); going = true; if (T.startAt(a.cut) === false) return false; look(a.cut[2], a.cut[3] || 0); Object.assign(want, { x: a.cut[0], z: a.cut[1], yaw: a.cut[2], pitch: a.cut[3] || 0 }); going = false; yield* settle(0.3); dark(false); },
    // get in what's called this, from where you stand. put: and be somewhere else in it (behind the navy). cam: where the view starts, as drive's has it. False if somebody's in it, and the tour goes on to the next stop
    // (in it already, from the stop before: it just carries on)
    *ride(a) { if (want.ride?.what === a.ride && want.ride.is()) return; const lit = a.put && !veil.classList.contains("on"); if (lit) { dark(true); yield* wait(0.4); } const R = rideOf(a.ride); if (!R || !getIn(R)) return false; if (a.put) { place(R, a.put); C.clearRoad?.(); } if (a.cam) aim(a.cam); yield* settle(a.put ? 0.7 : 0.3); if (lit) dark(false); },
    // straight into the plane, already up: [x, z, which way it faces, how high over the ground, how fast]. (The one at the airfield, or the other one if somebody has it)
    *air(a) { const [x, z, h, up, v] = a.air; if (!C.raceSwap("plane", x, z, h, ground(x, z) + up)) return false; const w = C.where(), P = C.planes.find(P => Math.hypot(P.x - w.x, P.z - w.z) < 1 && !P.heli); want.ride = P && rideOf(NAME(P)); lastPose = null; if (!want.ride) return false; P.v = v; yield* settle(0.6); },
    // drive to a spot by the streets, in the left lane, by the town's own Autodrive. over: near enough to be done with it. law: by the road rules, and no quicker than this (metres a second); give: where to give way (rules, above). A car left in the way goes home: all along it as it sets off, then what's coming up, twice a second, for one left there since (C.clearRoad)
    // (said: it ends that many seconds after the last thing that's said about it, wherever it's got to, if that's before it's there)
    *drive(a) { const law = a.law ? rules(a) : null, o = at(), D = Math.hypot(o.x - a.drive[0], o.z - a.drive[1]) || 1; let g = -1, slow = 0, look = 0, quiet = 0; for (let t = 0; t < (a.most || 60);) { if (g !== again) { g = again; if (!C.driveTo(a.drive[0], a.drive[1], { law, by: a.by })) return; C.clearRoad?.(); look = 0.5; } const dt = yield; if (g !== again) continue; t += dt; if ((look -= dt) <= 0) { look = 0.5; C.clearRoad?.(70); } view(a.cam, t, dt); const w = at(), d = Math.hypot(w.x - a.drive[0], w.z - a.drive[1]); far[1] = Math.max(far[1], 1 - d / D); if (d < (a.over || 7)) break; if (a.said && said() && (quiet += dt) >= a.said) break; slow = Math.abs(w.speed) < 0.6 && !law?.held ? slow + dt : 0; if (slow > 5 || !C.autoOn()) break; } C.autoStop(); },
    // steer it along a line yourself: off the road, on the sand, on the water, or an animal. The line can be a function of T, for one that goes by the tide. v: metres a second. In the buggy a car somebody's left on the line goes home, as it does for drive, and
    // it goes round whoever's walking there, no quicker than PAST (Ash, 1 January 2027: "Make the buggy not run into a parked car. Follow the footpath")
    *steer(a) { const F = fly(), w0 = at(), line = trail([[w0.x, w0.z], ...(typeof a.steer === "function" ? a.steer(T) : a.steer)]), car = w0.kind === "car"; let s = 0, slow = 0, look = 0, side = 0;
      for (let t = 0; t < (a.most || 60);) { const dt = yield; t += dt; const w = at(), near = line.near(w.x, w.z, s, 40); s = near[0]; far[1] = s / line.L; if (s > line.L - (a.over || 5)) break;
        if (car && (look -= dt) <= 0) { look = 0.5; C.clearRoad?.(0, along(line, s, 70)); } const by = car ? roundThem(line, s, w) : null; side += clamp((by ?? 0) - side, -3 * dt, 3 * dt);
        const k = s + Math.max(5, Math.abs(w.speed) * 0.75), to = beside(line, k, side), top = by == null ? a.v || 12 : Math.min(PAST, a.v || 12), v = Math.min(top, Math.max(2.5, Math.sqrt(2 * 3 * (line.L - s)) + (a.thru ? top : 0)));
        const h = Math.atan2(to[0] - w.x, to[1] - w.z), err = wrap(h - w.heading), push = clamp((v * (1 - 0.45 * Math.min(1, Math.abs(err))) - w.speed) / 4, -0.6, 1);
        if (w.kind === "animal") { const k = clamp(v / (a.full || 14), 0.2, 1), f = wrap(h - (F.yaw + Math.PI)); drive(-Math.sin(f) * k, Math.cos(f) * k); } else drive(clamp(-err * 1.9, -1, 1), push);
        view(a.cam, t, dt); slow = Math.abs(w.speed) < 0.4 ? slow + dt : 0; if (slow > 4) break; } drive(0, 0); },
    // fly the drone along a line of [x, z, metres over the ground], on its own sticks. eye: from how far along to how far along you see through its camera (0 to 1)
    *drone(a) { const F = fly(), w0 = at(), line = trail([[w0.x, w0.z, 2], ...a.drone]), stick = v => Math.abs(v) < 0.01 ? 0 : clamp(Math.sign(v) * (0.15 + Math.abs(v) * 0.85), -1, 1); let s = 0, eye = false, slow = 0;
      for (let t = 0; t < (a.most || 60);) { const dt = yield; t += dt; const w = at(); s = line.near(w.x, w.z, s, 40)[0]; const left = line.L - s, k = far[1] = s / line.L; if (left < (a.over || 2)) break;
        const to = line.at(s + Math.max(4, w.speed * 0.9)), up = line.at(s + Math.max(2, w.speed * 0.7)), h = Math.atan2(to[0] - w.x, to[1] - w.z), err = wrap(h - w.heading), high = w.y - ground(w.x, w.z);
        // (straight up to start with, coming round as it goes, and slower for a corner and into the end. On its sticks it'd spin round at 120 degrees a second: 63 here)
        const v = high < 1.6 && s < 2 ? 0 : clamp(Math.sqrt(2 * 2.5 * left) / 9.7, 0.12, (a.v || 9.7) / 9.7) * clamp(1.1 - Math.abs(err), 0.05, 1);
        if (eye !== !!(a.eye && k >= a.eye[0] && k < a.eye[1])) { eye = !eye; if (w.cam !== eye) C.coo(); }
        if (w.cam) drive(stick(clamp(-err * 1.2, -1, 1)), stick(v)); else { const f = wrap(w.heading + clamp(err, -1.1 * dt, 1.1 * dt) - (F.yaw + Math.PI)), m = high > 0.6 ? 0.16 + v * 0.84 : 0; drive(-Math.sin(f) * m, Math.cos(f) * m); }
        F.vert = clamp((ground(w.x, w.z) + up[2] - w.y) / 1.6, -1, 1); view(a.cam, t, dt); slow = v > 0.2 && Math.abs(w.speed) < 0.5 ? slow + dt : 0; if (slow > 4) break; }
      drive(0, 0); F.vert = 0; },
    // fly it along a line of [x, z, metres over the ground]. see: [[from, to, x, z]], what the view comes round to. side: where the view comes round to while it's down among the trees
    *fly(a) { const P = want.ride?.P; if (!P) return false; const w0 = at(), line = trail([[w0.x, w0.z, Math.max(4, w0.y - ground(w0.x, w0.z))], ...a.fly]); let s = 0, off = false; const top = a.v || 26, hold = a.side || 0, back = { t0: performance.now(), x: 0, z: 0, label: "the tour" };
      back.by = (P, dt) => { back.t0 = performance.now(); if (paused) return P.heli ? { climb: 0, str: 0, thr: 0 } : { climb: clamp((Math.max(back.y || 0, ground(P.x, P.z) + 90, ground(P.x + Math.sin(P.h) * 120, P.z + Math.cos(P.h) * 120) + 90) - P.y) / 30, -0.5, 0.7), str: 0.5, thr: 1 };
        const near = line.near(P.x, P.z, s, 120); s = near[0]; const to = line.at(s + Math.max(14, Math.abs(P.v) * 1.15)), h = Math.atan2(to[0] - P.x, to[1] - P.z), err = wrap(h - P.h), up = Math.max(ground(P.x, P.z), ground(P.x + Math.sin(P.h) * 40, P.z + Math.cos(P.h) * 40), ground(P.x + Math.sin(P.h) * 90, P.z + Math.cos(P.h) * 90)); back.y = up + to[2];
        if (!P.heli) return { climb: clamp((back.y - P.y) / 26, -0.55, 0.7), str: clamp(-err * 1.5, -0.8, 0.8), thr: P.v > top ? 0 : 1 };
        const low = P.y - ground(P.x, P.z) < 7, left = line.L - s, v = low ? 2 : Math.min(top, Math.max(3, Math.sqrt(2 * 4 * left))) * (1 - 0.6 * Math.min(1, Math.abs(err))); return { climb: clamp((back.y - P.y) / 7, -0.7, 0.75), str: clamp(-err * 1.7, -0.7, 0.7), thr: clamp(v / 50, 0, 1) }; };
      for (let t = 0; t < (a.most || 90) && !off;) { back.t0 = performance.now(); P.ap = back; const dt = yield; t += dt; off = s > line.L - (a.over || 12); const k = far[1] = s / line.L, q = a.see?.find(q => k >= q[0] && k < q[1]); if (q) { const y = Math.atan2(P.x - q[2], P.z - q[3]); round(clamp(wrap(y - P.h - Math.PI), -1.35, 1.35), q[4] ?? -0.05, q[5] || 1.15, dt); } else round(P.y - ground(P.x, P.z) < 18 ? hold : 0, a.pitch || 0, a.out || 1.1, dt); }
      if (!a.hold) P.ap = null; }
  };
  // where you stand, where you look, and how the view comes round to it. What you turn it by yourself is added on, and let go of a couple of seconds after
  const stand = (x, z) => { const F = fly(); F.pos.x = x; F.pos.z = z; if (F.wv) F.wv[0] = F.wv[1] = 0; F.faceTo = null; want.x = x; want.z = z; };
  const turn = (yaw, pitch, dt, secs = 0.75) => { const F = fly(); if (cam.was) { const dy = wrap(F.yaw - cam.was[0]), dp = F.pitch - cam.was[1]; idle = Math.abs(dy) + Math.abs(dp) > 1e-4 ? 0 : idle + dt; cam.off[0] = wrap(cam.off[0] + dy); cam.off[1] += dp; }
    if (idle > 2.2) { const e = Math.exp(-dt * 1.6); cam.off[0] *= e; cam.off[1] *= e; } glide(cam.y, cam.y[0] + wrap(yaw - cam.y[0]), dt, secs, 1.15); glide(cam.p, pitch, dt, secs, 0.6);
    F.yaw = cam.y[0] + cam.off[0]; F.pitch = clamp(cam.p[0] + cam.off[1], -1.4, 1.4); cam.was = [F.yaw, F.pitch]; want.yaw = cam.y[0]; want.pitch = cam.p[0]; };
  const face = (q, dt) => { const F = fly(), dx = q[0] - F.pos.x, dz = q[1] - F.pos.z; turn(Math.atan2(-dx, -dz), clamp(Math.atan2(ground(q[0], q[1]) + (q[2] ?? 1.6) - F.pos.y, Math.hypot(dx, dz)), -0.6, 0.6), dt); };
  const drive = (x, y) => { const F = fly(); F.stick.x = x; F.stick.y = y; F.tourStick = true; };
  // the view in a car, a boat or in the air: round from behind (radians), up or down, and how far back, on top of the town's own (F.swing, in townCar)
  const sw = [[0, 0], [0, 0], [1, 0]], round = (y, p, out, dt) => { glide(sw[0], y, dt, 1.3, 0.8); glide(sw[1], p, dt, 1.3, 0.4); glide(sw[2], out * (innerHeight > innerWidth ? 1.25 : 1), dt, 1.3, 0.8); swing[0] = sw[0][0]; swing[1] = sw[1][0]; swing[2] = sw[2][0]; };
  const aim = q => { sw[0] = [q[0], 0]; sw[1] = [q[1] || 0, 0]; sw[2] = [q[2] || 1, 0]; swing[0] = q[0]; swing[1] = q[1] || 0; swing[2] = q[2] || 1; };
  const view = (keys, t, dt) => { let q = [0, 0, 0, 1]; for (const k of keys || []) if (t >= k[0]) q = k; round(q[1], q[2] || 0, q[3] || 1, dt); };

  function* act(a) { for (const k in DO) if (a[k] != null) return yield* DO[k](a); }
  function* play(from) { let ok = false;
    for (i = from; i < stops.length; i++) { S = stops[i]; if (!(S.on && ok)) { if (!(yield* jump(S.at, S.title || S.n))) return end(); } ok = true;
      // (what it starts in is got into, and put where it goes, before you see anything)
      for (const [k, a] of S.acts.entries()) { if (k || !(a.put || a.air)) arrive(); far = [k, 0]; if ((yield* act(a)) === false) { ok = false; break; } } arrive(); if (ok) yield* finish(); }
    end("That's the tour. The town's yours now: press Go to for anywhere you'd like to see again."); }
  // what's left to say about a stop is said before it's left: where you stand, or pulled up in what you're in
  function* finish() { far = [Infinity, 0]; for (let t = 0; !said() && t < 30;) { const dt = yield; t += dt; if (!C.in) { stand(want.x, want.z); turn(want.yaw, want.pitch, dt); } else if (C.where?.()?.kind === "car") drive(0, C.where().speed > 0.8 ? -0.6 : 0); } }
  // back to where it was up to, if you've gone off somewhere: on your feet, or in what it was driving. (held: that, till you're there, so a pause on the way back doesn't lose it)
  function* back() { const R = want.ride, w = { ...want }, p = lastPose; held = R && [R, p]; if (!R) { yield* jump([w.x, w.z, w.yaw, w.pitch], S.n); arrive(); return true; }
    yield* jump([R.o.x + 2.5, R.o.z, 0, 0], S.n); const ok = getIn(R); if (ok && p) place(R, p); yield* settle(0.5); held = null; arrive(); return ok; }

  // ---- what's on the screen, only ever changed with no thumb on a stick
  const draw = () => { const now = talk && told === i ? talk.L[talk.on || !talk.n ? talk.n : talk.n - 1] : S && linesOf(S)[0], key = run ? [S?.id, paused, why, i, paused && !!C.in, now?.id].join() : "off"; if (key === shown || thumbs(fly())) return; shown = key; document.body.classList.toggle("bstour", !!run && !paused); btn.setAttribute("aria-pressed", String(!!run)); card.hidden = !run; if (!run || !S) return;
    const tray = paused && C.in ? document.querySelector(".bs-ridebar")?.getBoundingClientRect() : null; card.style.bottom = tray?.height ? Math.round(innerHeight - tray.top + 10) + "px" : "";
    name.textContent = S.n; count.textContent = `${i + 1} of ${stops.length}`; const line = paused ? why || "Paused. Look round for as long as you like." : now?.words || S.t || ""; if (text.textContent !== line) text.textContent = line; bPause.textContent = paused ? "Resume" : "Pause"; };
  // where what it's driving is, for Resume to put it back there
  const pose = () => { const w = C.in ? C.where?.() : null; return w ? [w.x, w.z, w.heading, w.y != null ? w.y - ground(w.x, w.z) : 0, w.speed || 0] : null; };
  // (lastPose is from the picture before if you've just got out: there's nothing to ask by now. It used to be lost, and Resume left the screen navy for the rest of the stop)
  const pause = say => { if (!run || paused) return; paused = true; asked = false; why = say || ""; fix = null; if (held) { [want.ride, lastPose] = held; held = null; } else if (want.ride?.is()) lastPose = pose(); put(); const F = fly(); dark(false); if (F.tourStick) { F.stick.x = F.stick.y = F.vert = 0; F.tourStick = false; } if (C.autoOn?.()) C.autoStop(); draw(); };
  // (asked: pressed with a thumb still on the Move stick, a key down, or the view still on its way down from Sky view. The tour would only pause itself again in the next picture, so it waits till that's over: step)
  const resume = () => { if (!run || !paused) return; if (games()) return toast("Finish the game you're in first.", 2600, true); const F = fly(), R = want.ride, off = !T.walk || (R ? !R.is() : C.in || strayed(F)); asked = hands(F) || (!off && !!T.tween); if (asked) return; paused = false; why = ""; F.goTo = null; if (talk?.on && talk.L[talk.n].show) put(talk.L[talk.n]); const following = C.droneOn?.(); if (following) C.droneKey(following.mode === "home" ? "KeyH" : "KeyV"); if (!off) { if (!R) { cam.y = [F.yaw, 0]; cam.p = [F.pitch, 0]; cam.off = [0, 0]; cam.was = null; } again++; } else { going = true; fix = back(); } draw(); };
  const start = () => { if (run) return paused ? resume() : pause(); if (games()) return toast("Finish the game you're in first.", 2600, true); stops = ALL.filter(q => !q.when || q.when(T)); if (!stops.length) return; const x = document.querySelector(".bs-me-x"); if (x?.offsetParent) x.click();  // (Settings, if that's where you've just turned it on)
    T.night?.load(); paused = asked = false; why = ""; fix = held = null; S = stops[0]; i = 0; want.ride = null; going = true; hush(0); run = play(0); draw(); };
  const next = () => { if (!run) return; if (i + 1 >= stops.length) return stop(); paused = asked = false; why = ""; fix = held = null; if (fly().tourStick) drive(0, 0); going = true; run = play(i + 1); i++; S = stops[i]; hush(i); draw(); };
  // over: the sticks, the view and the flying are let go of. say: it got to the end by itself, on foot
  const end = say => { const F = fly(), P = want.ride?.P; run = fix = held = null; T.night?.tour(null); hush(); far = [0, 0]; paused = asked = letGo = false; why = ""; if (P?.ap?.by) P.ap = null; if (F) { if (F.tourStick) { F.stick.x = F.stick.y = F.vert = 0; F.tourStick = false; } F.swing = null; } dark(false); if (say) toast(say, 6000, true); draw(); };
  // (Stop: you're left right where you are, in whatever you're in, and it's yours to drive or fly from there (Ash, 31 December 2026: "if im in the tour and i press stop, keep me in the vehicle, atm there is code that takes me to on foot at the relevant
  // point. Don't do that"). A car, the buggy or the boat pulls up, the helicopter and the drone hover, with the drone's camera off as it is when you pick it up, and the kangaroo stands there. The plane flies on, level, at the speed it was doing: on a computer that's the
  // town's own "let go of the mouse" (P.byMouse), till you take a key or the mouse to it. On a phone it's the plane's own power lever. The view comes round behind it over half a second (letGo, in frame))
  const stop = () => { if (!run) return; const R = want.ride, its = C.in && R?.is(), P = its && R.P, mine = its && !paused; if (mine) { if (C.autoOn?.()) C.autoStop(); if (R.D && C.where()?.cam) C.coo(); } if (P && !P.heli && P.air && (mine || P.ap?.by) && !globalThis.matchMedia?.("(pointer: coarse)").matches) P.byMouse = true; end(); if (mine) { letGo = true; fly().swing = swing; } };
  btn.addEventListener("click", e => { e.stopPropagation(); btn.blur(); if (run) stop(); else start(); });
  bPause.addEventListener("click", () => paused ? resume() : pause()); bNext.addEventListener("click", next); bStop.addEventListener("click", stop);

  // has somebody taken over? What the tour's doing itself is taken off the sticks at the end of every frame, so anything there now is theirs
  const hands = F => !!(F.mw || F.vert || F.flyHand || F.turnBy || F.boost || F.stick.x || F.stick.y || F.joys?.some(j => j.move && j.held()) || [...F.keys].some(k => GO_KEY.test(k))), strayed = F => Math.hypot(F.pos.x - want.x, F.pos.z - want.z) > OFF;
  const taken = F => { if (!T.walk) return "You're in Sky view. Resume takes you back to the tour."; if (T.tween || F.goTo || C.droneOn?.() || hands(F)) return "You've got the controls. Resume picks up where it was.";
    const R = want.ride; if (R ? !R.is() : C.in) return R ? "You got out. Resume takes you back to the tour." : "You're driving. Resume takes you back to the tour."; if (!R && strayed(F)) return "You've gone off by yourself. Resume takes you back to the tour."; return ""; };
  const step = dt => { const F = fly(); if (!run || !F) return; const now = performance.now(); real = Math.min(1, (now - clock) / 1000); clock = now; F.swing = paused ? null : swing;
    if (games()) return end(); if (paused) { if (asked && !hands(F) && !T.tween) resume(); return; } if (dt <= 0) return; if (going) F.goTo = null; else { const say = taken(F); if (say) return pause(say); if (want.ride) lastPose = pose(); }
    const g = fix || run, r = g.next(Math.min(dt, 0.1)); if (r.done && g === fix) { fix = null; if (r.value === false) { going = true; run = play(i + 1); } else again++; } else if (g === run) chat(Math.min(dt, 0.1)); };
  // after everything's moved: the stick's let go of again, and the card's brought up to date
  const frame = () => { const F = fly(), now = performance.now(), gone = now - seen; seen = now; if (!F || !here()) return voice.tick(0, false); voice.tick(Math.min(gone, 100) / 1000, !!run && !paused && !fix); if (F.tourStick) { F.stick.x = F.stick.y = F.vert = 0; F.tourStick = false; }
    if (letGo) { const e = Math.exp(-Math.min(gone, 100) / 160); swing[0] *= e; swing[1] *= e; swing[2] = 1 + (swing[2] - 1) * e; if (!C.in || Math.abs(swing[0]) + Math.abs(swing[1]) + Math.abs(swing[2] - 1) < 0.004) { letGo = false; F.swing = null; } }
    if (run && !paused && gone > 90000) pause("Paused while you were away."); draw(); if (btn.hidden === allowed && !thumbs(F)) btn.hidden = !allowed; };
  return { step, frame, start, pause, resume, next, stop, get on() { return !!run; }, get paused() { return paused; }, get at() { return S?.id || null; }, get saying() { return voice.saying; }, get list() { return stops; }, go: k => { stops = ALL.filter(q => !q.when || q.when(T)); const n = stops.findIndex(q => q.id === k); if (n < 0) return false; paused = asked = false; fix = held = null; S = stops[n]; i = n; going = true; hush(n); run = play(n); return true; },
    allow: on => { allowed = !!on; if (!on && run) stop(); }, dispose: () => { if (run) end(); for (const e of [btn, veil, card, css]) e.remove(); document.body.classList.remove("bstour"); } };
}
