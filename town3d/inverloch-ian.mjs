// Ian, of the Lions, walking round The Glade's market in his club shirt and cap on market day (Ash, 28 December 2026: "at the market stall, put the people who are most active at the front of the
// barbecue", then "Ian from lions is keen" and "Make Ian walk around the market in his lions gear").
//
// He's the one volunteer with a name, because he said yes, through Ash. It's his first name and nothing else, and it isn't a likeness: he's the same plain figure as the others at the stall
// (inverloch-lions-stall.mjs), in the club's blue shirt and cap with a hi-vis vest over it, and a name badge. Anybody else goes in the same way: once they've said yes themselves.
//
// He does a lap of the stalls, stops for a word at two of them, and has a spell at the front of the barbecue each time round. He waves when you come up. Worked out from the clock, so everyone sees
// him in the same spot; only while the market's up and you're near. Nothing listens or fetches.
import { LIMB, at, figure } from "./inverloch-lions-stall.mjs?v=6";

export const NAME = "Ian", CLUB = "Inverloch Lions", PACE = 1.05, NEAR = 75, HELLO = 8.5, LABEL = 45;
export const LOOK = { tall: 1.78, skin: 0, cap: true, tint: 0x8f8c88, legs: 0x2c3448, vest: true };  // (vest: Ash, that night, "Ian should have the high vis vest, not the other guy")
const badge = [.095, .034, 520, (g, w, h, { box, text }) => { box("#e8b13a", 0, 0, w, h); box("#fbfaf6", w * .03, h * .09, w * .94, h * .82); text(NAME, w / 2, h * .54, h * .7, w * .8, "#1c3c96", { weight: 800 }); }];
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// the way round, in town metres. A stop: where, what he turns to look at, and for how long (s)
const FRONT = at(.5, 4.35);
export const STOPS = [{ at: FRONT, look: at(.5, 9), secs: 18 }, { at: [16.6, -190.7], look: [16.9, -194.5], secs: 6 }, { at: [27, -204.6], look: [27, -208], secs: 6 }];
export const WAYS = [[[-7.4, -188.7], [-3, -188.35], [3, -188.6], [9.5, -190.1]], [[24, -191.4], [33, -192.3], [38.6, -193.3], [40.2, -196.6], [39.4, -200.6], [35, -203.2]], [[17, -203.4], [7, -203], [-1, -202.7], [-7, -202.6], [-11.5, -201.4], [-14.7, -198.2], [-15.2, -194], [-13.6, -190.7], [-11, -189.3]]];

// a smooth line through the points, a spot every 10 cm or so: [x, z, how far along]
export function line(P) { const out = []; let far = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 10));
  for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, q = [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)), last = out[out.length - 1]; if (last) far += Math.hypot(q[0] - last[0], q[1] - last[1]); out.push([q[0], q[1], far]); } } return out; }
const spot = (L, s) => { s = clamp(s, 0, L[L.length - 1][2]); let a = 0, b = L.length - 1; while (b - a > 1) { const c = a + b >> 1; L[c][2] <= s ? a = c : b = c; } const k = (s - L[a][2]) / (L[b][2] - L[a][2] || 1); return [mix(L[a][0], L[b][0], k), mix(L[a][1], L[b][1], k)]; };
const heading = (L, s) => { const e = L[L.length - 1][2], a = spot(L, Math.max(0, s - .35)), b = spot(L, Math.min(e, s + .35)); return Math.atan2(b[0] - a[0], b[1] - a[1]); };

// where he is `t` seconds in: x, z, which way he faces (yaw), how fast he's going (0 to 1 of PACE) and how far he's walked (for his feet)
const GO = .9, TURN = 1.3;
export function routine() {
  const n = STOPS.length, legs = WAYS.map((w, i) => line([STOPS[i].at, ...w, STOPS[(i + 1) % n].at])), long = L => L[L.length - 1][2], look = STOPS.map(q => Math.atan2(q.look[0] - q.at[0], q.look[1] - q.at[1])), plan = []; let T = 0, far = 0;
  for (let i = 0; i < n; i++) { const L = legs[i], stand = STOPS[i].secs, walk = long(L) / PACE + GO; plan.push({ from: T, secs: stand, i }); T += stand; plan.push({ from: T, secs: walk, i, L, far }); T += walk; far += long(L); }
  const root = t => { t = ((t % T) + T) % T; let j = plan.length - 1; while (j && plan[j].from > t) j--; const p = plan[j], s = t - p.from, i = p.i;
    if (!p.L) { const came = legs[(i + n - 1) % n], inn = heading(came, long(came)), out = heading(legs[i], 0), [x, z] = STOPS[i].at, a = ease(s / TURN), b = ease((s - p.secs + TURN) / TURN); return { x, z, yaw: inn + wrap(look[i] - inn) * a + wrap(out - look[i]) * b, v: 0, far: 0, turning: Math.sin(Math.PI * a) + Math.sin(Math.PI * b), stop: i, s }; }
    const E = long(p.L), end = p.secs, k = s < GO ? PACE * s * s / (2 * GO) : s > end - GO ? E - PACE * (end - s) ** 2 / (2 * GO) : PACE * (s - GO / 2), [x, z] = spot(p.L, k); return { x, z, yaw: heading(p.L, k), v: clamp(Math.min(s, end - s) / GO, 0, 1), far: k, turning: 0, stop: -1, s }; };
  return { T, root, legs, long: far }; }

// ---- how he stands at any moment: a place for every piece, as the 16 numbers of its matrix. All in his own metres first: x to his left, y up, z ahead
const STRIDE = 1.12, DOWN = .56;  // (a stride is two steps. DOWN: how much of it each foot's on the ground)
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// (the joint between two ends, bent towards `hint`, and the far end, brought in if it's out of reach)
const joint = (a, c, l1, l2, hint) => { const d = sub(c, a), D = clamp(Math.hypot(...d), Math.abs(l1 - l2) + .02, (l1 + l2) * .999), u = unit(d), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), w = unit(add(hint, u, -dot(hint, u))); return [add(add(a, u, k), w, h), add(a, u, D)]; };
export const PIECES = ["thigh", "shin", "foot", "upper", "fore"];  // (after the body: his left ones, then his right)
export function pose(r, y, k, t, hello = 0, head = 0) {
  const w = r.v, sn = Math.sin(r.yaw), cs = Math.cos(r.yaw), beat = r.far / STRIDE, shuffle = r.turning * Math.abs(Math.sin(r.s * 5)) * .035, low = (.052 * w + .008) - .012 * w * Math.cos(beat * 4 * Math.PI), sway = .014 * w * Math.sin(beat * 2 * Math.PI + .6), out = [];
  // (his own metres, for a man 1.74 m tall, to a matrix in the town's)
  const world = (X, Y, Z, o) => [X, Y, Z].flatMap(v => [cs * v[0] + sn * v[2], v[1], cs * v[2] - sn * v[0], 0]).concat([r.x + (cs * o[0] + sn * o[2]) * k, y + o[1] * k, r.z + (cs * o[2] - sn * o[0]) * k, 1]);
  const limb = (a, b, front = [0, 0, 1]) => { const Y = unit(sub(a, b)), X = unit(cross(Y, front)); return world(X, Y, cross(X, Y), a); };
  { const lean = .05 * w, roll = .02 * w * Math.sin(beat * 2 * Math.PI), c = Math.cos(lean), s = Math.sin(lean), a = Math.cos(roll), b = Math.sin(roll); out.push(world([a, b, 0], [-b * c, a * c, s], [b * s, -a * s, c], [sway + .9 * b * c, .9 * (1 - a * c) - low, -.9 * s])); }
  for (const e of [1, -1]) { const u = (((beat + (e < 0 ? .5 : 0)) % 1) + 1) % 1, S = STRIDE * DOWN, hip = [LIMB.hip[0] * e + sway, LIMB.hip[1] - low, 0]; let z, up, tip;
    if (u < DOWN) { const g = u / DOWN; z = S / 2 - S * g; tip = -.22 * (1 - ease(g / .16)) + .55 * ease((g - .74) / .26); up = .13 * Math.sin(Math.max(0, tip)) + .05 * Math.sin(Math.max(0, -tip)); z += .05 * ease((g - .74) / .26); } else { const g = (u - DOWN) / (1 - DOWN); z = -S / 2 + .05 * (1 - g) + S * ease(g); tip = mix(.55, -.22, ease(g * 1.1)); up = .13 * Math.sin(Math.max(0, tip)) * (1 - g) + .055 * Math.sin(Math.PI * g) + .05 * Math.sin(Math.max(0, -tip)) * g; }
    const a = [.1 * e, LIMB.ankle + up * w + (e > 0 ? shuffle : r.turning * .035 - shuffle), z * w], [knee, ankle] = joint(hip, a, LIMB.thigh, LIMB.shin, [.08 * e, 0, 1]), T = tip * w; out.push(limb(hip, knee), limb(knee, ankle), world([1, 0, 0], [0, Math.cos(T), Math.sin(T)], [0, -Math.sin(T), Math.cos(T)], ankle));
    // his arms swing against his legs. The right one's up for a wave when you're near
    const swing = -.42 * w * Math.cos(2 * Math.PI * (u - .02)) + .025 * Math.sin(t * .9 + e), sh = [LIMB.shoulder[0] * e + sway, LIMB.shoulder[1] - low, 0], bend = .22 + .25 * w, wave = e < 0 ? ease(hello) : 0;
    let U = unit([.13 * e, -Math.cos(swing), Math.sin(swing)]), F = unit([.02 * e, -Math.cos(swing + bend), Math.sin(swing + bend)]); if (wave > 0) { const q = Math.sin(t * 7.5) * .32; U = unit([mix(U[0], -.86, wave), mix(U[1], .3, wave), mix(U[2], .22, wave)]); F = unit([mix(F[0], -.28 + q, wave), mix(F[1], .95, wave), mix(F[2], .12, wave)]); }
    const elbow = add(sh, U, LIMB.upper), hand = add(elbow, F, LIMB.fore); out.push(limb(sh, elbow, [0, .2, 1]), limb(elbow, hand, [0, .2, 1])); }
  return out; }

const AWAY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -1e5, 0, 1];
// into the market. `frame(now, pos)`: asked every frame while it's up (glade-market.mjs), and worked out 30 times a second while you're within NEAR
export function installIan(THREE, model, { small = false } = {}) {
  const R = routine(), F = figure(THREE, LOOK, { small, badge }), nb = F.body.length, limbs = [1, -1].flatMap(() => PIECES.map(p => ({ ...F[p] }))), H = model.addParts([...F.body, ...limbs].map(p => ({ ...p, matrix: AWAY }))), P = {}; let moved = 0, hello = 0, on = false, said = "", gy = null;
  const box = typeof document === "undefined" || !document.getElementById ? null : document.getElementById("bsTown") || document.body, tag = box && Object.assign(document.createElement("div"), { className: "bs-peer bs-mayor", textContent: NAME, hidden: true }); if (tag) { tag.dataset.say = CLUB; box.append(tag); }
  const away = () => { if (on) { on = false; for (let i = 0; i < nb + limbs.length; i++) H.setMatrix(i, AWAY); } if (tag && !tag.hidden) tag.hidden = true; };
  // where a spot is on the screen, or null behind you (as the other locals' names)
  const seen = (c, x, y, z) => { const w = box.clientWidth, h = box.clientHeight, f = 1 / Math.tan((model.fov ? model.fov() : 60) * Math.PI / 360), cp = Math.cos(c.pitch), A = [-Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp], X = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], Y = cross(X, A), d = [x - c.x, y - c.y, z - c.z], far = dot(d, A); return far < 1 ? null : [Math.round(w / 2 + dot(d, X) / far * f * h / 2), Math.round(h / 2 - dot(d, Y) / far * f * h / 2)]; };
  P.at = (t = Date.now() / 1000) => R.root(t); P.routine = R; P.parts = nb + limbs.length;
  P.frame = (now, pos) => { const t = Date.now() / 1000, r = R.root(t), d = Math.hypot(pos.x - r.x, pos.z - r.z); if (d > NEAR) { away(); return; } const c = tag && model.getCamera?.();
    if (now - moved >= 32) { const dt = Math.min(.1, (now - moved) / 1000); moved = now; hello += ((d < HELLO ? 1 : 0) - hello) * Math.min(1, dt * 4); if (hello < .004) hello = 0; const g = model.groundAt(r.x, r.z); gy = gy == null || Math.abs(g - gy) > .6 ? g : gy + (g - gy) * Math.min(1, dt * 9); const M = pose(r, gy, F.k, t, hello); for (let i = 0; i < nb; i++) H.setMatrix(i, M[0]); for (let i = 1; i < M.length; i++) H.setMatrix(nb + i - 1, M[i]); on = true; }
    if (!tag) return; const s = c && c.yaw != null && d < LABEL ? seen(c, r.x, gy + LOOK.tall + .3, r.z) : null, where = s ? `translate(${s[0]}px, ${s[1]}px) translate(-50%, -100%)` : ""; if (tag.hidden !== !s) tag.hidden = !s; if (s && where !== said) tag.style.transform = said = where; };
  P.remove = () => { tag?.remove(); try { H.remove(); } catch {} };
  return P; }
