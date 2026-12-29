// The end of Escape Artist: everyone who played flies in over town in a car, 35 m up, the winner first (Ash, 29 December 2026: "At the end display the winners as cars that fly in over Inverloch at 35m, starting with 1st
// place - show player names, score, if not 0 show gloating points"). It's over wherever you finished, looking at the middle of town, so there's nothing new to load. Each phone puts on its own, from the points they all agree on.
// Any tap, click or key ends it. It starts straight away, thumbs down or not (Ash, that morning: "Load the winners screen without such a long delay after the game ends"): it's laid over the top, and a stick with a thumb on it stays where it is, seen and all, till it's let go of. It only
// ends once every finger's up. So nothing under a thumb changes
export const SHOW = { high: 35, up: 0.9, in: 1.9, gaps: [1.5, 1.4, 0.7], award: 0.75, hold: 3, most: 8 };  // (how high up, how long the view takes to get there, how long a car takes to fly in, how long after the last it sets off, how long between one award and the next, how long they all stay, and how many there are)
const PAINT = ["ffb703", "dfe6ee", "d9793a", "2f80ed", "27ae60", "e63972", "8e44ad", "16b8c4"], TOWN = [-160, -430], JETTY = [329, -144];

// who's in it: rows are everyone's points, most first. gloats: the game's own list of them. A draw shares a place, and who left isn't in it
export const lineUp = (rows, gloats = []) => { const L = rows.filter(r => !r.left).slice(0, SHOW.most); return L.map(r => ({ id: r.id, name: r.name, pts: r.pts, place: 1 + L.filter(q => q.pts > r.pts).length, gloat: gloats.reduce((n, g) => n + (g.id === r.id ? g.won || 0 : 0), 0) })); };
// What else there was to win (Ash, 29 December 2026: "Do 2, 3", of the ideas he'd been sent. The second was end-of-game awards: longest run, most dodges, cheekiest gloater and quickest catch, as the winners fly in). One person each, out of the game's
// own lists, so it's the same on every phone. Level on one, it goes to whoever has fewer of them so far, then to whoever has fewer points, so they get about. Nobody who left early, and nothing for something nobody did.
// g: { chain, rolls, gloats }. rows: everyone's points, most first ({ id, name, pts, left }). end: when it finished (s)
export const awards = ({ chain, rolls = [], gloats = [] }, rows, end) => { const who = rows.filter(r => !r.left), got = new Map(), out = [], mins = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}`, per = L => { const n = new Map(); for (const q of L) n.set(q.id, (n.get(q.id) || 0) + 1); return n; };
  const runs = new Map(), quick = new Map(); chain.forEach((c, i) => { const til = Math.min(end, chain[i + 1]?.t ?? end); runs.set(c.id, Math.max(runs.get(c.id) || 0, til - c.t)); if (i && !c.left) quick.set(c.id, Math.max(quick.get(c.id) ?? -Infinity, chain[i - 1].t - c.t)); });
  const give = (em, what, n, least, much) => { const L = who.filter(r => n.has(r.id) && n.get(r.id) >= least); if (!L.length) return; const top = Math.max(...L.map(r => n.get(r.id))), r = L.filter(r => n.get(r.id) === top).sort((a, b) => (got.get(a.id) || 0) - (got.get(b.id) || 0) || a.pts - b.pts || (a.id < b.id ? -1 : 1))[0]; got.set(r.id, (got.get(r.id) || 0) + 1); out.push({ em, what, id: r.id, name: r.name, much: much(top) }); };
  give("\ud83c\udfc3", "Longest run", runs, 10, mins); give("\ud83e\udd38", "Most dodges", per(rolls.filter(r => r.hit)), 1, String); give("\ud83d\ude1c", "Cheekiest gloater", per(gloats.filter(g => g.won > 0)), 1, String); give("\u26a1", "Quickest catch", quick, -Infinity, s => `${Math.max(1, Math.round(-s))} s`); return out; };
export const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
export const setsOff = i => { let t = SHOW.up * 0.6; for (let k = 0; k < i; k++) t += SHOW.gaps[Math.min(k, SHOW.gaps.length - 1)]; return t; };
// (when the awards go up, one after another once everyone's in, and how long it all takes)
export const handsOut = (n, i) => setsOff(n - 1) + SHOW.in + 0.3 + i * SHOW.award;
export const lasts = (n, prizes = 0) => setsOff(n - 1) + SHOW.in + (prizes ? 0.3 + prizes * SHOW.award : 0) + SHOW.hold;
// where each stops: across the screen and up it (-1 to 1), and how far off (m). wide: the screen's width over its height. The winner's in front in the middle, second and third either side, and the rest in rows behind
export const spots = (n, wide) => { const tall = wide < 1, out = []; for (let i = 0; i < n; i++) { if (i === 0) out.push([0, tall ? -0.42 : -0.52, tall ? 12 : 9.5]); else if (i < 3) out.push([(i === 1 ? -1 : 1) * (tall ? 0.5 : Math.min(0.56, 1.05 / wide)), tall ? -0.06 : -0.26, tall ? 15 : 12]);
    else { const per = tall ? 2 : 5, k = i - 3, row = Math.floor(k / per), inRow = Math.min(per, n - 3 - row * per), at = k % per - (inRow - 1) / 2; out.push([at * (tall ? 0.94 : Math.min(0.42, 0.85 / wide)), (tall ? 0.24 : 0.3) + row * (tall ? 0.25 : 0.34), (tall ? 21 : 18) + row * 4]); } } return out; };

// X: { T, m, root, fly, now, numb, tune, el, desk, held }. held(): whether there's a finger down that was there before
export function installWinners(X) {
  const { T, m, root, now, numb, tune, el } = X, S = {}; let on = null;
  const style = document.createElement("style"); style.textContent = `
body.bswins .bs-fly > :not(.bs-wins):not(.bs-joy), body.bswins:not(.bswinsheld) .bs-fly > .bs-joy, body.bswins .bs-peer, body.bswins .bs-peer-edge, body.bswins .bs-streets, body.bswins .bs-tags, body.bswins .inv-label { visibility: hidden !important; }
.bs-wins { position: absolute; inset: 0; z-index: 40; overflow: hidden; touch-action: none; pointer-events: auto; cursor: pointer; color: #fff; font-family: var(--ui); user-select: none; -webkit-user-select: none; }
.bs-wins h3 { position: absolute; left: 0; right: 0; top: calc(14px + env(safe-area-inset-top)); margin: 0; padding: 0 16px; text-align: center; font: 800 clamp(1.5rem, 5vw, 2.6rem)/1.15 var(--ui); text-shadow: 0 2px 0 #1b1830, 0 3px 14px rgba(0, 0, 0, 0.55); }
@media (max-height: 500px) { .bs-wins h3 { top: calc(5px + env(safe-area-inset-top)); font-size: 1.5rem; } }
.bs-wins > small { position: absolute; left: 0; right: 0; bottom: calc(14px + env(safe-area-inset-bottom)); text-align: center; font: 700 0.85rem/1.3 var(--ui); text-shadow: 0 1px 6px rgba(0, 0, 0, 0.8); }
.bs-win { position: absolute; left: 0; top: 0; width: max-content; max-width: 210px; padding: 5px 12px 6px; border-radius: 14px; background: rgba(20, 22, 34, 0.86); text-align: center; line-height: 1.2; opacity: 0; will-change: transform; }
.bs-win.in { opacity: 1; transition: opacity 0.25s; }
.bs-win b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 800 1rem/1.2 var(--ui); }
.bs-win span { display: block; font: 700 0.9rem/1.25 var(--ui); white-space: nowrap; }
.bs-win small { display: block; font: 700 0.78rem/1.25 var(--ui); color: #ffb3d6; white-space: nowrap; }
.bs-win em { display: block; margin: 3px -5px 0; padding: 2px 7px 3px; border-radius: 9px; background: rgba(255, 255, 255, 0.16); font: 800 0.78rem/1.25 var(--ui); white-space: nowrap; } .bs-win.p1 em { background: rgba(27, 24, 48, 0.14); }
.bs-win.p1 { background: #ffc93c; color: #1b1830; padding: 7px 16px 8px; } .bs-win.p1 b { font-size: 1.25rem; } .bs-win.p1 span { font-size: 1.05rem; } .bs-win.p1 small { color: #8a0f4c; font-size: 0.86rem; }
@media (max-width: 520px) { .bs-win { max-width: 132px; padding: 4px 9px 5px; } .bs-win b { font-size: 0.88rem; } .bs-win span { font-size: 0.8rem; } .bs-win small { font-size: 0.72rem; } .bs-win.p1 { max-width: 190px; } .bs-win em { font-size: 0.7rem; } .bs-win.won { max-width: 168px; } }`;
  const wrap = el("div", "bs-wins"), head = el("h3"), foot = el("small", "", X.desk ? "Click to carry on" : "Tap to carry on"); wrap.append(head, foot);  // (on the page only while it's on)
  const ease = k => 1 - (1 - k) ** 3, mix = (a, b, k) => a + (b - a) * k, turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, smooth = k => k * k * (3 - 2 * k);
  // a point on the screen, d metres off, as a place in town, and back again. (Which way the view faces: -sin(yaw), -cos(yaw))
  const axes = (yaw, pitch) => { const s = Math.sin(yaw), c = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch); return { f: [-s * cp, sp, -c * cp], r: [c, 0, -s], u: [s * sp, cp, c * sp] }; };
  const wide = () => Math.max(0.3, (root.clientWidth || innerWidth) / Math.max(1, root.clientHeight || innerHeight)), tan = () => Math.tan((m.fov?.() || 60) * Math.PI / 360);
  const spot = (c, A, sx, sy, d) => { const t = tan(), w = wide(); return [0, 1, 2].map(i => [c.x, c.y, c.z][i] + A.f[i] * d + A.r[i] * sx * d * t * w + A.u[i] * sy * d * t); };
  const seen = (c, A, p) => { const v = [p[0] - c.x, p[1] - c.y, p[2] - c.z], dot = a => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], d = dot(A.f), t = tan(); return d < 1 ? null : [dot(A.r) / (d * t * wide()), dot(A.u) / (d * t), d]; };
  const skip = e => { if (!on) return; if (e?.type === "keydown") { if (e.repeat || /^(Shift|Control|Alt|Meta)/.test(e.key)) return; } e?.stopPropagation?.(); if (now() - on.t0 < 700 || (e?.type === "click" && on.was && !on.fresh)) return; if (down()) on.til = 0; else stop(); };  // (another finger still down: once it's up. was, fresh: a thumb lifted off a stick isn't a tap)
  let downs = 0; const down = () => downs > 0 || !!X.held?.(), fingers = e => { downs = e.touches?.length || 0; if (on && e.type === "touchstart") on.fresh = true; };
  const hear = yes => { const f = yes ? "addEventListener" : "removeEventListener"; window[f]("touchstart", fingers, { passive: true, capture: true }); for (const k of ["touchend", "touchcancel"]) window[f](k, fingers, { passive: true, capture: true }); window[f]("click", skip, true); window[f]("keydown", skip, true); };  // (only while it's on)
  const stop = () => { const S0 = on; if (!S0) return; on = null; downs = 0; hear(false); for (const c of S0.cars) { T.peers?.put?.(c.key, c.name, null); c.tag.remove(); } wrap.remove(); style.remove(); document.body.classList.remove("bswins", "bswinsheld"); numb(0); S0.done?.(); };
  // L: lineUp's. title: what it says at the top. done: what to do after. prizes: the awards, which go up over whoever won them once everyone's in. Returns false where it can't be shown
  S.can = L => { const F = X.fly(); return !(on || !L.length || !F || !m.setCamera || !T.peers?.put || T.tween); };
  S.start = (L, title, done, prizes = []) => { if (!S.can(L)) return false; const F = X.fly(), c0 = m.getCamera?.() || { x: F.pos.x, y: F.pos.y, z: F.pos.z, yaw: F.yaw, pitch: F.pitch }, x = F.pos.x, z = F.pos.z, far = Math.hypot(TOWN[0] - x, TOWN[1] - z) > 260, to = far ? TOWN : JETTY;
    const yaw = Math.atan2(x - to[0], z - to[1]), y = Math.max(m.groundAt(x, z) || 0, m.waterLevel?.() ?? -1e9) + SHOW.high + 3; head.textContent = title;
    const cars = L.map((p, i) => { const tag = el("div", `bs-win p${p.place}`), key = `*w${i}`; tag.append(el("b", "", `${p.place < 4 ? ["\ud83e\udd47", "\ud83e\udd48", "\ud83e\udd49"][p.place - 1] : nth(p.place)} ${p.name}`), el("span", "", `${p.pts} point${p.pts === 1 ? "" : "s"}`)); if (p.gloat) tag.append(el("small", "", `Gloating ${p.gloat > 0 ? "+" : "\u2212"}${Math.abs(p.gloat)}`)); wrap.append(tag);
      return { key, id: p.id, name: p.name, tag, at: setsOff(i), k: `car~${i % 3}${PAINT[p.place === 1 ? 0 : Math.max(1, i % PAINT.length)]}g`, side: i % 2 ? -1 : 1, was: null }; });
    const was = !!X.held?.(); on = { t0: now(), was, c0, view: { x, y, z, yaw, pitch: -0.13 }, cars, done, prizes: prizes.filter(q => L.some(p => p.id === q.id)), handed: 0 }; on.til = lasts(L.length, on.prizes.length); document.head.append(style); root.append(wrap); document.body.classList.add("bswins"); if (was) document.body.classList.add("bswinsheld"); hear(true); return true; };
  // each frame, last of all, so it has the say over the view
  S.frame = () => { if (!on) return false; const t = (now() - on.t0) / 1000, V = on.view, k = smooth(Math.min(1, t / SHOW.up)), A = axes(V.yaw, V.pitch), L = spots(on.cars.length, wide()); numb(now() + 400);
    if (t > on.til && !down()) { stop(); return false; } if (on.was && !on.gone && !down()) { on.gone = true; document.body.classList.remove("bswinsheld"); }
    const sway = Math.sin(t * 0.5) * 0.02, C = { x: mix(on.c0.x, V.x, k), y: mix(on.c0.y, V.y, k), z: mix(on.c0.z, V.z, k), yaw: turn(on.c0.yaw, V.yaw + sway, k), pitch: mix(on.c0.pitch, V.pitch, k) }; m.setCamera(C.x, C.y, C.z, C.yaw, C.pitch); const B = axes(C.yaw, C.pitch), w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight;
    on.cars.forEach((c, i) => { const s = t - c.at; if (s < 0) return; if (!c.sung) { c.sung = true; try { T.snd?.whoosh?.(); } catch {} }
      // in from over town, off to its own side: wide and low, then up and round to face you, a quarter turned
      const e = ease(Math.min(1, s / SHOW.in)), end = spot(V, A, ...L[i]), a = [V.x + A.f[0] * 190 + A.r[0] * 95 * c.side, V.y - 12, V.z + A.f[2] * 190 + A.r[2] * 95 * c.side], b = [end[0] + A.f[0] * 60 - A.r[0] * 34 * c.side, end[1] + 7, end[2] + A.f[2] * 60 - A.r[2] * 34 * c.side], on3 = e => [0, 1, 2].map(j => (1 - e) ** 2 * a[j] + 2 * e * (1 - e) * b[j] + e * e * end[j]);
      const p = on3(e), q = on3(Math.min(1, e + 0.01)), going = e < 0.985 ? Math.atan2(q[0] - p[0], q[2] - p[2]) : c.h ?? 0; if (e < 0.985) c.h = going; const rest = V.yaw + (L[i][0] > 0 ? -0.5 : 0.5), sit = smooth(Math.max(0, Math.min(1, (s / SHOW.in - 0.62) / 0.38))), bob = Math.sin(t * 1.9 + i * 1.7) * 0.13 * sit;
      T.peers.put(c.key, c.name, { x: p[0], y: p[1] + bob, z: p[2], h: turn(going, rest, sit), p: (1 - sit) * 0.1, r: (1 - sit) * -0.45 * c.side * Math.min(1, s * 3) + Math.sin(t * 1.3 + i) * 0.03 * sit, k: c.k });
      if (sit > 0.75 && !c.shown) { c.shown = true; c.tag.classList.add("in"); if (i < 3) tune(i === 0 ? [659, 784, 1047] : i === 1 ? [587, 784] : [523, 659]); }
      const v = seen(C, B, [p[0], p[1] + bob + 1.75, p[2]]); if (v) c.tag.style.transform = `translate(${((v[0] + 1) / 2 * w).toFixed(1)}px, ${((1 - v[1]) / 2 * h).toFixed(1)}px) translate(-50%, -100%)`; });
    for (const n = on.cars.length; on.handed < on.prizes.length && t > handsOut(n, on.handed);) { const q = on.prizes[on.handed++], c = on.cars.find(c => c.id === q.id), e = el("em", "", `${q.em} ${q.what} ${q.much}`); c.tag.append(e); c.tag.classList.add("won"); try { e.animate?.([{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.6 }, { transform: "scale(1)", opacity: 1 }], 320); } catch {} tune([[784, 988], [880, 1109], [988, 1245], [1047, 1319]][(on.handed - 1) % 4], 90); }
    return true; };
  S.stop = () => { if (on) on.done = null; stop(); }; S.on = () => !!on;
  S.dispose = S.stop;
  return S;
}
