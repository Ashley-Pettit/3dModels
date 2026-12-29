// Footy on the Recreation Reserve's oval and netball on the court by the pavilion, with whoever stood about on the oval moved out to its boundary.
// Ash, 24 December 2026, with a picture of each game: "Add these uniforms to the people and make them play. Remove the other people from the area or
// move to around the field. Keep it low memory", then "They don't need to play properly".
//
// The uniforms are the pictures' colours in plain shapes: no club emblem, league badge, sponsor or the dress's artwork, and nobody's likeness.
// Low memory: every player is copies of a few small shapes in the townspeople's own material (so no new shader and no pictures), worked out 30 times a
// second and only with you near. No listeners, nothing fetched, nothing solid. A model swapped in later gets its own (frame looks for a new scene).
// The two kids at the skate park next door go in the same way (inverloch-skaters.mjs), and so do the scouts round their fire across the road (inverloch-campfire.mjs) and the people at the bowls club (inverloch-bowlers.mjs).
import { KIDS, MID, NEAR as KID_NEAR, SHORTS, SKIN as KID_SKIN, at as kidSpot, kidShapes, lane, pose, skater } from "./inverloch-skaters.mjs?v=2";
import { FIRE, at as campSpot, camp, campShapes } from "./inverloch-campfire.mjs?v=1";
import * as bowls from "./inverloch-bowlers.mjs?v=1";
import * as land from "./inverloch-landing.mjs?v=7";

// ---- where: the oval's middle, its long way and its half sizes to the white line (the model works them out of town.json the same way), and Bangerz's court
export const OVAL = { x: -275.204, z: -559.304, turn: 0.30419, a: 81.1, b: 58.59 }, COURT = { x: -182.62, z: -481.56, turn: 0.177, u: -8.9, a: 7.625, b: 15.25 };
const frameOf = o => { const c = Math.cos(o.turn), s = Math.sin(o.turn), x0 = o.x + (o.u || 0) * c, z0 = o.z + (o.u || 0) * s; return { out: (a, b) => [x0 + a * c - b * s, z0 + a * s + b * c], in: (x, z) => [(x - x0) * c + (z - z0) * s, -(x - x0) * s + (z - z0) * c], turn: (a, b) => Math.atan2(a * c - b * s, a * s + b * c) }; };
export const oval = frameOf(OVAL), court = frameOf(COURT);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---- the games. Each player is { a, b, va, vb, h, ... } in its own ground's metres; `arms` is what the arms are doing: 0 swinging, 1 up, 2 holding a ball
const player = (team, a, b, more) => ({ team, a, b, va: 0, vb: 0, h: 0, st: Math.random() * 6, sp: 0, arms: 0, kick: 0, ...more });
function move(p, ta, tb, top, dt, face) { const da = ta - p.a, db = tb - p.b, d = Math.hypot(da, db), v = d < .25 ? 0 : Math.min(top, d * 1.6), k = Math.min(1, dt * 4), wa = d ? da / d * v : 0, wb = d ? db / d * v : 0;
  p.va += (wa - p.va) * k; p.vb += (wb - p.vb) * k; p.a += p.va * dt; p.b += p.vb * dt; p.sp = Math.hypot(p.va, p.vb); p.st += (p.sp > .3 ? 2.2 + 1.6 * p.sp : 0) * dt; p.kick = Math.max(0, p.kick - dt);
  const to = p.sp > .9 || !face ? p.sp > .3 ? Math.atan2(p.va, p.vb) : null : Math.atan2(face.a - p.a, face.b - p.b); if (to != null) p.h += wrap(to - p.h) * Math.min(1, dt * 7); }
function apart(P, gap) { for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const da = P[j].a - P[i].a, db = P[j].b - P[i].b, d = Math.hypot(da, db); if (d >= gap) continue; const k = (gap - d) / 2 / (d || 1), x = d ? da * k : gap / 2, y = db * k; P[i].a -= x; P[i].b -= y; P[j].a += x; P[j].b += y; } }
const nearest = (P, q, ok) => { let best = null, far = 1e9; for (const p of P) { if (ok && !ok(p)) continue; const d = Math.hypot(p.a - q.a, p.b - q.b); if (d < far) { far = d; best = p; } } return best; };
// a ball in the air: from where it was let go to where it's meant to come down, over `up` metres in the middle
function fly(ball, to, y, time, up) { ball.by = null; ball.t = 0; ball.time = time; ball.up = up; ball.from = [ball.a, ball.b, ball.y]; ball.to = [to.a, to.b, y]; }
function flying(ball, dt) { ball.t += dt; const k = Math.min(1, ball.t / ball.time), f = ball.from, t = ball.to; ball.a = f[0] + (t[0] - f[0]) * k; ball.b = f[1] + (t[1] - f[1]) * k; ball.y = f[2] + (t[2] - f[2]) * k + ball.up * 4 * k * (1 - k); ball.spin += dt * 9; return k >= 1; }

// eighteen a side. They hold their places and drift with the ball; whoever has it runs, then kicks to somebody further up, or at goal
export const EDGE = 1.7, GATE = [27.7, -63.5];   // (how far outside the line they stand when they're cleared off it, and the gate in the fence, which they leave clear for the ambulance)
const SPOTS = [[-66, 0], [-58, -22], [-58, 22], [-36, 0], [-32, -30], [-32, 30], [0, -40], [0, 40], [6, 5], [-3, 1], [4, -8], [-8, 9], [32, -28], [34, 4], [32, 28], [57, -20], [66, 0], [57, 20]];
export function footy() {
  const P = []; for (const team of [0, 1]) SPOTS.forEach(([a, b], i) => { const s = team ? -1 : 1; P.push(player(team, a * s + (team ? 1.3 : -1.3), b * s, { base: [a * s, b * s], mid: i > 7 && i < 12, n: i })); });
  const ball = { a: 0, b: 0, y: .12, by: null, t: 0, wait: 1.5, spin: 0 }, G = { P, ball, goals: 0 }; let run = 0, mark = null, dead = 0;
  const kick = p => { const s = p.team ? -1 : 1, left = Math.hypot(OVAL.a * s - p.a, p.b); p.kick = .45; ball.a = p.a; ball.b = p.b; ball.y = .5; ball.last = p;
    if (left < 45) { const b = (Math.random() - .5) * 7; fly(ball, { a: (OVAL.a + (s > 0 ? 3.6 - .2 * b - Math.abs(b) * .08 : 5.25 - Math.abs(b) * .13)) * s, b }, 4, .5 + left / 17, 5); mark = null; dead = 1; return; }  // (as far as the net behind the goals: inverloch-oval.mjs)
    const on = P.filter(q => q.team === p.team && q !== p && (q.a - p.a) * s > 8 && Math.hypot(q.a - p.a, q.b - p.b) < 46); mark = on.length ? on[Math.floor(Math.random() * on.length)] : nearest(P, p, q => q.team === p.team && q !== p);
    const d = Math.hypot(mark.a - p.a, mark.b - p.b); fly(ball, inside(mark.a + clamp(mark.va, -3, 3), mark.b + clamp(mark.vb, -3, 3)), 2, .5 + d / 17, 2 + d / 7); };
  // (never to come down over the line, where nobody would get to it)
  const inside = (a, b) => { const r = Math.hypot(a / (OVAL.a - 5), b / (OVAL.b - 5)); if (r > 1) { a /= r; b /= r; } return { a, b }; };
  // a helicopter's coming in (inverloch-landing.mjs): each runs to a place of their own just outside the line, the nearest that keeps them all apart, and whoever had the ball takes it with them. Then they're called back for a fresh start
  // (they run back on, quicker than they'd play, till somebody has the ball)
  // the ambulance and its two, still about as the players come back on: they go round, a metre or so clear, by whichever end's nearer, and out of the way of the front of it
  const round = ([a, b, h, l, k]) => { const s = Math.sin(h), c = Math.cos(h); for (const p of P) { let f = (p.a - a) * s + (p.b - b) * c, w = (p.a - a) * c - (p.b - b) * s; const e = l + 1.25 - Math.abs(f), g = k + 1.15 - Math.abs(w), side = w < 0 ? -1 : 1; if (e <= 0 || g <= 0) continue; if (e < g && f < 0) f -= Math.min(e, .3); else { w += side * Math.min(g, .3); f += (f < 0 ? -1 : 1) * .1; } p.a = a + f * s + w * c; p.b = b + f * c - w * s; } };
  G.about = null; G.hold = false; G.off = null; G.back = false; G.clear = on => { if (!on === !G.off) return; ball.time = 0; mark = null; dead = 0; ball.back = false; if (!on) { G.off = null; ball.by = null; ball.a = ball.b = 0; ball.y = .12; ball.wait = 3; G.back = true; return; }
    ball.by ??= nearest(P, ball); const way = p => Math.atan2(p.b / OVAL.b, p.a / OVAL.a), L = [...P].sort((p, q) => way(p) - way(q)), gap = Math.PI * 2 / L.length; let c = 0, s = 0; L.forEach((p, i) => { const d = way(p) - i * gap; c += Math.cos(d); s += Math.sin(d); }); const at = Math.atan2(GATE[1] / OVAL.b, GATE[0] / OVAL.a) - gap / 2, from = at + Math.round((Math.atan2(s, c) - at) / gap) * gap; G.off = new Map(L.map((p, i) => [p, [Math.cos(from + i * gap) * (OVAL.a + EDGE), Math.sin(from + i * gap) * (OVAL.b + EDGE)]])); };
  G.step = dt => { if (G.off) { for (const p of P) { const [a, b] = G.off.get(p); move(p, a, b, 6.8, dt, G.look || { a: 0, b: 0 }); p.arms = p === ball.by ? 2 : 0; } apart(P, .9); ball.a = ball.by.a; ball.b = ball.by.b; return; }
    const by = ball.by; if (by) { ball.a = by.a; ball.b = by.b; run -= dt; const near = nearest(P, by, q => q.team !== by.team); if (Math.hypot(near.a - by.a, near.b - by.b) < 1.5) run -= dt * 2; if (run <= 0) kick(by); }
    else if (ball.time) { if (flying(ball, dt)) { ball.time = 0; if (dead) { dead = 0; G.goals++; ball.wait = 2; ball.back = true; } else { const p = nearest(P, ball); if (Math.hypot(p.a - ball.a, p.b - ball.b) < 2.6) { ball.by = p; run = 1.2 + Math.random() * 2.6; } mark = null; } } }
    else { ball.y = Math.max(.12, ball.y - dt * 5); if ((ball.wait -= dt) <= 0) { if (ball.back) { ball.back = false; ball.a = ball.b = 0; ball.wait = 1.5; } else { const p = nearest(P, ball); if (Math.hypot(p.a - ball.a, p.b - ball.b) < 1.3) { ball.by = p; run = .8 + Math.random() * 2; } } } }
    if (ball.by) G.back = false; if (G.hold && G.back) ball.wait = Math.max(ball.wait, .5); const c1 = ball.time || ball.wait > 0 ? null : nearest(P, ball, q => q.team === 0 && q !== ball.by), c2 = ball.time || ball.wait > 0 ? null : nearest(P, ball, q => q.team === 1 && q !== ball.by), at = ball.back ? { a: 0, b: 0 } : ball, over = ball.time ? { a: ball.to[0], b: ball.to[1] } : at;
    for (const p of P) { let ta, tb, top = 5; const s = p.team ? -1 : 1;
      if (p === ball.by) { ta = p.a + s * 12; tb = p.b * .93 + Math.sin(p.st * .25 + p.n) * 5; top = 5.6; }
      else if (p === mark) { ta = ball.to[0]; tb = ball.to[1]; top = 6.5; }
      else if ((p === c1 || p === c2) && !(ball.by && ball.by.team === p.team)) { ta = ball.a; tb = ball.b; top = 5.9; }
      else { const d = Math.hypot(over.a - p.base[0], over.b - p.base[1]), k = p.mid ? .8 : .5 * Math.exp(-d / 50) + .12, w = p.n * 2.4 + (p.team ? .5 : 0); ta = p.base[0] + (over.a - p.base[0]) * k + Math.sin(w) * (p.mid ? 7 : 1.5) + (p.team ? .9 : -.9); tb = p.base[1] + (over.b - p.base[1]) * k + Math.cos(w) * (p.mid ? 7 : 1.5); top = p.mid ? 5 : 4.2; }
      const r = Math.hypot(ta / (OVAL.a - 3), tb / (OVAL.b - 3)); if (r > 1) { ta /= r; tb /= r; } move(p, ta, tb, G.back ? 7.6 : top, dt, ball);
      p.arms = p === ball.by ? 2 : ball.time && !dead && ball.time - ball.t < .55 && Math.hypot(ball.to[0] - p.a, ball.to[1] - p.b) < 2.4 ? 1 : 0; }
    apart(P, 1.05); if (G.about) G.about.forEach(round); };
  return G; }

// seven a side, each kept to where their position may go. Nobody runs with the ball: catch, turn, pass, and the two shooters shoot
export const JOBS = ["GS", "GA", "WA", "C", "WD", "GD", "GK"], RING = 4.9;
const THIRD = COURT.b / 3, LIMIT = { GS: [THIRD, 15.25, 1], GA: [-THIRD, 15.25, 1], WA: [-THIRD, 15.25, 0], C: [-15.25, 15.25, 0], WD: [-15.25, THIRD, 0], GD: [-15.25, THIRD, 1], GK: [-15.25, -THIRD, 1] };
const PLACE = { GS: [1.4, 12.6], GA: [-2.6, 10.6], WA: [4.4, 8], C: [-1.2, 1.5], WD: [4.2, -1.5], GD: [-3.6, -4.2], GK: [.6, -12.4] };
// (w: metres towards the end this team shoots at)
export const allowed = (job, u, w) => { const [lo, hi, ring] = LIMIT[job]; w = clamp(w, lo + .35, hi - .35); u = clamp(u, -COURT.a + .35, COURT.a - .35); if (!ring) for (const e of [-1, 1]) { const dw = w - e * COURT.b, d = Math.hypot(u, dw), r = RING + .35; if (d < r) { u = u / (d || 1) * r; w = e * COURT.b + dw / (d || 1) * r; } } return [u, w]; };
export function netball() {
  const P = []; for (const team of [0, 1]) for (const job of JOBS) { const s = team ? -1 : 1, [u, w] = PLACE[job]; P.push(player(team, u * s, w * s, { job, s, n: P.length })); } for (const p of P) p.on = P.find(q => q.team !== p.team && JOBS.indexOf(q.job) === 6 - JOBS.indexOf(p.job));
  const ball = { a: 0, b: 0, y: 1.2, by: P[3], t: 0, wait: 0, spin: 0 }, G = { P, ball, goals: 0 }; let hold = 1.5, to = P[3], turn = 0, shot = false, clock = 0;
  const pass = p => { ball.last = p; p.kick = .3; const hoop = COURT.b * p.s, d0 = Math.hypot(p.a, hoop - p.b);
    if ((p.job === "GS" || p.job === "GA") && d0 < RING) { const inn = Math.random() < .75; shot = inn ? 2 : 1; fly(ball, { a: inn ? 0 : .3, b: hoop - .19 * p.s }, 3.1, .75 + d0 * .05, 1.1); return; }
    const on = P.filter(q => q.team === p.team && q !== p), want = q => (q.b - p.b) * p.s + (q.job === "GS" || q.job === "GA" ? 3 : 0) + Math.random() * 7 - Math.abs(Math.hypot(q.a - p.a, q.b - p.b) - 6); on.sort((x, y) => want(y) - want(x)); to = on[0];
    fly(ball, { a: to.a + to.va * .4, b: to.b + to.vb * .4 }, 1.5, .22 + Math.hypot(to.a - p.a, to.b - p.b) / 11, .5); };
  G.step = dt => { clock += dt;
    if (ball.by) { ball.a = ball.by.a; ball.b = ball.by.b; if ((hold -= dt) <= 0) pass(ball.by); }
    else if (ball.time) { if (flying(ball, dt)) { ball.time = 0; if (shot) { if (shot === 2) { G.goals++; ball.wait = 1.6; turn = 1 - turn; to = P[turn * 7 + 3]; } else { to = nearest(P, ball, q => q.job !== "WA" && q.job !== "C" && q.job !== "WD"); ball.wait = 0; } } else { ball.by = to; hold = .8 + Math.random() * .9; if ((to.job === "GS" || to.job === "GA") && Math.hypot(to.a, COURT.b * to.s - to.b) < RING) hold += .8; } } }
    else { ball.y = Math.max(.11, ball.y - dt * 4); if ((ball.wait -= dt) <= 0) { if (shot === 2) { ball.a = to.a; ball.b = to.b; if (Math.hypot(to.a, to.b) > 1) ball.wait = .2; else { ball.by = to; hold = 1.1; shot = false; } } else { shot = false; ball.a += (to.a - ball.a) * Math.min(1, dt * 6); ball.b += (to.b - ball.b) * Math.min(1, dt * 6); if (Math.hypot(to.a - ball.a, to.b - ball.b) < .8) { ball.by = to; hold = 1; } } } }
    const team = (ball.by || to).team, again = shot === 2 && !ball.time;
    for (const p of P) { let u, w, top = 3.4; const [pu, pw] = PLACE[p.job];
      if (p === ball.by) { u = p.a; w = p.b * p.s; top = .01; }
      else if (again) { u = p.job === "C" ? p.team === turn ? 0 : 1.1 : pu * p.s; w = p.job === "C" ? p.team === turn ? 0 : -1.4 : pw; top = 4.2; }
      else if (p === to && ball.time && !shot) { u = ball.to[0]; w = ball.to[1] * p.s; top = 4.5; }
      else if (p.team === team) { u = pu * p.s + Math.sin(clock * .7 + p.n * 1.9) * 2; w = pw + Math.cos(clock * .55 + p.n * 2.3) * 1.8; }
      else { const o = p.on, da = ball.a - o.a, db = ball.b - o.b, d = Math.hypot(da, db), held = o === ball.by, ga = -o.a, gb = COURT.b * o.s - o.b, g = Math.hypot(ga, gb) || 1; u = o.a + (held || d < .5 ? ga / g : da / d) * 1.05; w = (o.b + (held || d < .5 ? gb / g : db / d) * 1.05) * p.s; top = 3.7; }
      [u, w] = allowed(p.job, u, w); move(p, u, w * p.s, top, dt, p === ball.by ? { a: hold < .8 && Math.hypot(p.a, COURT.b * p.s - p.b) < RING ? 0 : to === p ? 0 : to.a, b: COURT.b * p.s } : ball); [u, w] = allowed(p.job, p.a, p.b * p.s); p.a = u; p.b = w * p.s;
      const shoots = p === ball.by && (p.job === "GS" || p.job === "GA") && Math.hypot(p.a, COURT.b * p.s - p.b) < RING; p.arms = shoots ? 3 : p === ball.by ? 2 : p.on === ball.by && Math.hypot(p.a - ball.by.a, p.b - ball.by.b) < 1.8 ? 1 : p === to && ball.time && !shot && ball.time - ball.t < .3 ? 2 : 0; }
    apart(P, .9); };
  return G; }

// ---- the shapes. `tube` is rings of [height, half width, half depth] one on the other, coloured by which way each face looks (0 is the front, + is their left)
const SKIN = 0xd9a987, NAVY = 0x16244f, GOLD = 0xf6bd16, WHITE = 0xf4f4f0, SKY = 0x7fb0e0, ROYAL = 0x2a49a8, MAROON = 0x7c1733, BLACK = 0x17181b, TEAL = 0x12776f;
function shape(sides = 12) { const pos = [], nor = [], col = [], idx = []; const S = { pos, nor, col, idx,
  tube(rings, paint, x0 = 0, z0 = 0) { const at = (r, k) => { const t = (k - .5) / sides * Math.PI * 2; return [x0 + Math.sin(t) * r[1], r[0], z0 + Math.cos(t) * r[2] + (r[3] || 0), Math.sin(t), Math.cos(t)]; };
    for (let i = 0; i + 1 < rings.length; i++) { const lo = rings[i], hi = rings[i + 1], dy = hi[0] - lo[0], ny = dy ? (lo[1] - hi[1]) / dy : lo[1] > hi[1] ? 9 : -9; for (let k = 0; k < sides; k++) { const n = pos.length / 3, side = k > sides / 2 ? k - sides : k, c = paint(side / sides * 360, i); for (const [r, q] of [[lo, k], [lo, k + 1], [hi, k + 1], [hi, k]]) { const [x, y, z, a, b] = at(r, q), l = Math.hypot(1, ny); pos.push(x, y, z); nor.push(a / l, ny / l, b / l); col.push(Array.isArray(c) ? c[r === hi ? 1 : 0] : c); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); } } return S; },
  box(x0, y0, z0, x1, y1, z1, c) { for (const [q, n] of [[[x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1], [0, 0, 1]], [[x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0], [0, 0, -1]], [[x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1], [1, 0, 0]], [[x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0], [-1, 0, 0]], [[x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0], [0, 1, 0]]]) { const k = pos.length / 3; pos.push(...q); for (let i = 0; i < 4; i++) { nor.push(...n); col.push(c); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); } return S; } }; return S; }
const ball8 = (y, r, up, c, z = 0, from = 0, n = 5) => { const R = []; for (let i = from; i <= n; i++) { const t = i / n * Math.PI; R.push([y - Math.cos(t) * up, Math.max(.001, Math.sin(t) * r), Math.max(.001, Math.sin(t) * r), z]); } return [R, () => c]; };
export const SHAPES = {
  // navy, white and gold down the front, the gold on their left; and the hoops of blue, white and maroon
  home: () => shape().tube([[.8, .172, .12], [.95, .162, .112]], () => NAVY).tube([[.9, .176, .124], [1.12, .182, .124], [1.3, .208, .126], [1.41, .19, .108], [1.46, .075, .066]], a => { const f = Math.abs(a) > 90 ? Math.sign(a || 1) * 180 - a : a; return Math.abs(f) < 20 ? WHITE : f > 0 ? GOLD : NAVY; }).tube([[1.445, .082, .073], [1.475, .068, .06]], () => NAVY),
  away: () => shape().tube([[.8, .172, .12], [.95, .162, .112]], () => WHITE).tube([[.9, .176, .124], [.96, .177, .124], [1.03, .179, .124], [1.1, .181, .124], [1.18, .19, .125], [1.26, .201, .126], [1.33, .207, .124], [1.41, .19, .108], [1.46, .075, .066]], (a, i) => [NAVY, MAROON, SKY, WHITE, ROYAL, WHITE, ROYAL, NAVY][i]).tube([[1.445, .082, .073], [1.475, .068, .06]], () => NAVY),
  // a dress each: navy running to teal with gold piping, and black with white
  homeDress: () => dress([NAVY, 0x1c3f86, TEAL], GOLD, NAVY), awayDress: () => dress([BLACK, BLACK, BLACK], WHITE, WHITE),
  homeLegs: () => leg(NAVY, NAVY, GOLD, 0x1f8fa8), awayLegs: () => leg(WHITE, NAVY, NAVY, 0x202226), bareLegs: () => leg(BLACK, 0x23262c, WHITE, 0x1b1d22, true),
  arm: () => shape(6).tube([[-.63, .03, .034], [-.55, .034, .036], [-.3, .04, .042], [0, .052, .052], [.045, .03, .03]], () => SKIN),
  head: () => shape(8).tube([[1.43, .052, .055], [1.53, .048, .052]], () => SKIN).tube(...ball8(1.61, .1, .135, SKIN, .01)),
  short: () => shape(8).tube([[1.6, .106, .1, -.022], [1.68, .114, .12, -.012], [1.745, .085, .092, -.005], [1.77, .001, .001, 0]], () => WHITE),
  long: () => shape(8).tube([[1.57, .104, .098, -.026], [1.67, .113, .118, -.014], [1.745, .085, .092, -.005], [1.77, .001, .001, 0]], () => WHITE).tube([[1.32, .012, .012, -.175], [1.45, .032, .028, -.17], [1.66, .036, .03, -.145], [1.7, .012, .012, -.12]], () => WHITE),
  ball: () => shape(10).tube(...ball8(0, 1, 1, WHITE, 0, 0, 6)), stroke: () => { const S = shape(); S.pos.push(-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0); for (let i = 0; i < 4; i++) { S.nor.push(0, 0, 1); S.col.push(WHITE); } S.idx.push(0, 1, 2, 0, 2, 3); return S; } };
const KID = { ...kidShapes(shape, ball8), ...campShapes(shape, ball8), ...land.landShapes(shape, ball8) }, BOWLER = bowls.bowlerShapes(shape, ball8);
function dress([top, mid, hem], trim, bib) { const S = shape().tube([[.68, .245, .235], [.695, .243, .232], [.98, .15, .108]], (a, i) => i ? [hem, mid] : trim).tube([[.98, .15, .108], [1.16, .17, .118], [1.3, .176, .114], [1.4, .15, .095], [1.45, .072, .062]], (a, i) => Math.abs(Math.abs(a) - 90) < 10 && i < 3 ? trim : i ? top : [mid, top]).tube([[1.435, .08, .07], [1.455, .068, .06]], () => trim);
  return S.box(-.105, 1.13, .1, .105, 1.29, .135, bib).box(-.105, 1.13, -.135, .105, 1.29, -.1, bib); }
function leg(shorts, sock, cuff, shoe, bare) { return shape(8).tube([[-.8, .042, .048], [-.6, .056, .062], [-.42, .052, .056]].slice(0, bare ? 2 : 3).map(r => bare ? [r[0] === -.6 ? -.74 : r[0], .044, .05] : r), () => sock).tube(bare ? [[-.74, .042, .048], [-.56, .056, .06], [-.4, .052, .056]] : [[-.45, .056, .061], [-.4, .055, .059]], () => bare ? SKIN : cuff).tube([[-.4, .05, .054], [-.2, .068, .07], [-.14, .074, .078]], () => SKIN).tube([[-.24, .086, .092], [.02, .084, .094]].map(r => bare && r[0] < 0 ? [-.1, .078, .084] : r), () => shorts).box(-.046, -.86, -.07, .046, -.785, .15, shoe); }

// ---- the letters on the bibs, as strokes in a box one wide and one high
const L = { G: [[1, .82, .8, 1], [.8, 1, .2, 1], [.2, 1, 0, .8], [0, .8, 0, .2], [0, .2, .2, 0], [.2, 0, 1, 0], [1, 0, 1, .48], [1, .48, .55, .48]], S: [[1, .9, .8, 1], [.8, 1, .1, 1], [.1, 1, .05, .55], [.05, .55, .95, .47], [.95, .47, .95, 0], [.95, 0, .05, 0]], A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.2, .34, .8, .34]], W: [[0, 1, .25, 0], [.25, 0, .5, .8], [.5, .8, .75, 0], [.75, 0, 1, 1]], C: [[1, .9, .8, 1], [.8, 1, .2, 1], [.2, 1, 0, .8], [0, .8, 0, .2], [0, .2, .2, 0], [.2, 0, 1, .05]], D: [[0, 0, 0, 1], [0, 1, .7, 1], [.7, 1, 1, .7], [1, .7, 1, .3], [1, .3, .7, 0], [.7, 0, 0, 0]], K: [[0, 0, 0, 1], [0, .4, 1, 1], [.35, .6, 1, 0]] };
export const strokes = job => { const out = [], w = .068, h = .105, n = job.length, all = n * w + (n - 1) * .022; for (const back of [0, 1]) [...job].forEach((c, i) => { const x0 = -all / 2 + i * (w + .022); for (const [a, b, d, e] of L[c]) { const x1 = x0 + a * w, y1 = 1.157 + b * h, x2 = x0 + d * w, y2 = 1.157 + e * h; out.push([(x1 + x2) / 2, (y1 + y2) / 2, Math.hypot(x2 - x1, y2 - y1) + .014, Math.atan2(y2 - y1, x2 - x1), back]); } }); return out; };

// ---- a player's place, turned to `h`, leaning `f`, `sx` wide, `sy` high, written straight into the copies' numbers
function put(M, i, h, f, sx, sy, sz, x, y, z) { const o = i * 16, c = Math.cos(h), s = Math.sin(h), cf = Math.cos(f), sf = Math.sin(f); M[o] = c * sx; M[o + 1] = 0; M[o + 2] = -s * sx; M[o + 4] = s * sf * sy; M[o + 5] = cf * sy; M[o + 6] = c * sf * sy; M[o + 8] = s * cf * sz; M[o + 9] = -sf * sz; M[o + 10] = c * cf * sz; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1; }

// (from how far the games are played and drawn, and the letters. 180 m, not 260, and counting how high you are: Ash, 25 December 2026, "so they stop running at the shops". All of A'Beckett Street is past it)
// The kids at the skate park and the scouts are in the same group and have ranges of their own, so the group is still there to 260
// (on foot 135 m, a quarter less: Ash, 29 December 2026, "On foot render the netball and footy players distance decreased". Driving, flying and Sky view as they were: globalThis.anOnFoot, app.html)
export const NEAR = 180, ON_FOOT = 135, AROUND = 260, READ = 60;
const HAIR = [0x2b1d14, 0x5a3a22, 0xc79a55, 0x171313, 0x8a5a30, 0xe0bf80, 0x3d2718], TINT = [0xffffff, 0xf3e2d4, 0xffffff, 0xd9b797, 0xf7ece4, 0xa9805f];

export function installPlayers(T, m) {
  const F = footy(), N = netball(), all = [...F.P, ...N.P], games = [[F, oval, 0], [N, court, 36]]; for (let i = 0; i < 600; i++) { F.step(1 / 30); N.step(1 / 30); }  // (twenty seconds in when you get there)
  const L = land.crew(OVAL), show = land.together(L); let post = null, van = null, mineWas = false, told = -1e9, laid = false, box = null; let room = null, group = null, K = null, meshes = [], last = 0, model = null, letters = [], on = false, riders = null, scouts = null, rinks = null, green = null;
  N.P.forEach((p, i) => { for (const s of strokes(p.job)) letters.push([36 + i, ...s]); });
  const lifeOf = scene => scene.children.find(g => g.name === "life")?.userData.life;
  // whoever the town stood on the oval goes out to the boundary to watch, and a few to the side of the court
  const watch = life => { const w = life.walkers; if (!w) return 0; const who = []; for (let i = 0; i < w.n; i++) { if (w.deck[i] || w.scale[i] < .1) continue; const [a, b] = oval.in(w.home[i * 3], w.home[i * 3 + 2]), [u, v] = court.in(w.home[i * 3], w.home[i * 3 + 2]); if (Math.hypot(a / (OVAL.a + 1.5), b / (OVAL.b + 1.5)) < 1 || Math.abs(u) < 10 && Math.abs(v) < 17) who.push(i); }
    who.forEach((i, k) => { let x, z, h; const spot = WATCH[k % WATCH.length], more = Math.floor(k / WATCH.length) * 1.1; if (spot.length !== 2) { const t = spot[0] + more / 60, off = spot[2] ?? 4, a = Math.cos(t) * (OVAL.a + off), b = Math.sin(t) * (OVAL.b + off); [x, z] = oval.out(a, b); h = oval.turn(-a, -b); } else { [x, z] = court.out(spot[0], spot[1] + more); h = court.turn(1, 0); }
      const y = foot(x, z), s = w.scale[i]; w.home[i * 3] = x; w.home[i * 3 + 1] = y; w.home[i * 3 + 2] = z; w.len[i] = 0; (w.lie ??= [])[i] = new Float32Array(25).fill(y); w.street[i] = false;
      for (const q of [w.bodies, w.heads]) { put(q.instanceMatrix.array, i, h, 0, s, s, s, x, y, z); q.instanceMatrix.needsUpdate = true; } K.m.fromArray(w.bodies.instanceMatrix.array, i * 16); life.anLimbs?.(i, K.m, 0); }); return who.length; };
  const ground = (x, z) => { const g = model.groundAt(x, z), r = model.roadSurfaceAt?.(x, z); return r > g ? r : g; };
  // (whoever watches stands on what's been laid there since: two of them were up to their chests in the bank in front of the football club's rooms. Ash, 25 December 2026: "a few ppl are inside dirt")
  const foot = (x, z) => { const g = ground(x, z), y = T.footY?.(x, z); return y > g && y < g + 2 ? y : g; };
  const build = scene => { const life = lifeOf(scene), like = life?.walkers?.bodies; if (!like) return false; model = T.pair?.cur || m; last = 0; const Inst = like.constructor, Geo = like.geometry.constructor, IAtt = like.instanceMatrix.constructor, Att = Object.getPrototypeOf(IAtt), Color = like.material.color.constructor, tint = new Color(), Group = life.group.constructor; K = { m: like.matrix.clone() }; meshes = []; group = new Group(); group.name = "sport"; group.visible = false; on = false; green = null; const shapes = {};
    const cut = name => { const S = (SHAPES[name] || KID[name] || BOWLER[name])(), g = new Geo(), rgb = new Float32Array(S.pos.length); S.col.forEach((c, i) => tint.set(c).toArray(rgb, i * 3)); g.setAttribute("position", new Att(new Float32Array(S.pos), 3)); g.setAttribute("normal", new Att(new Float32Array(S.nor), 3)); g.setAttribute("color", new Att(rgb, 3)); g.setIndex(new Att(new Uint16Array(S.idx), 1)); return g; };
    const make = (name, n, colour, where, into = group) => { const g = shapes[name] ??= cut(name);
      const q = new Inst(g, like.material, n); q.name = `sport-${name}`; for (let i = 0; i < n; i++) q.setColorAt(i, tint.set(colour ? colour(i) : WHITE1)); q.instanceMatrix.setUsage(35048); q.computeBoundingSphere(); const [x, z, r] = where, s = q.boundingSphere; s.center.set(x, ground(x, z) + 1, z); s.radius = r; into.add(q); if (into === group) meshes.push(q); return q; };
    const O = [OVAL.x, OVAL.z, 100], C = [...court.out(0, 0), 24], B = [-240, -530, 150];  // (who's in each, so it's skipped when it's all behind you)
    K.home = make("home", 18, null, O); K.away = make("away", 18, null, O); K.homeLegs = make("homeLegs", 36, null, O); K.awayLegs = make("awayLegs", 36, null, O); K.short = make("short", 36, i => HAIR[i * 5 % 7], O);
    K.homeDress = make("homeDress", 7, null, C); K.awayDress = make("awayDress", 7, null, C); K.bareLegs = make("bareLegs", 28, i => TINT[(36 + (i >> 1)) % 6], C); K.long = make("long", 14, i => HAIR[(i * 3 + 2) % 7], C); K.stroke = make("stroke", letters.length, i => letters[i][0] < 43 ? GOLD : BLACK, C);
    K.arm = make("arm", 100, i => TINT[(i >> 1) % 6], B); K.head = make("head", 50, i => TINT[i % 6], B); K.ball = make("ball", 2, i => i ? 0xf3efd2 : 0xc8261c, B); K.play = meshes.slice(); on = true;
    if (T.footY && T.skateBase != null) { riders ??= KIDS.map(k => skater(k, lane(k, T.footY, T.skateBase))); const Q = [...MID, 24]; K.kid = KIDS.map((k, i) => make("kid" + i, 1, null, Q)); K.thigh = make("thigh", 4, i => SHORTS[i >> 1], Q); K.shin = make("shin", 4, i => KID_SKIN[i >> 1], Q); K.kidArm = make("kidArm", 4, i => KID_SKIN[i >> 1], Q); K.board = make("board", 2, null, Q); for (const q of [...K.kid, K.board]) q.castShadow = true; roll(0); }
    // (whoever brings a helicopter in, a group of their own, only there while one is; and the ambulance, which is always about when the footy is)
    post = new Group(); post.name = "landing"; post.visible = false; van = new Group(); van.name = "ambulance"; van.visible = false; { const Q = [OVAL.x, OVAL.z, 105], put = (list, into) => { for (const [k, n] of Object.entries(list)) { const q = K.land[k] = make(k, n, k === "vanLamp" ? i => land.LAMPS[i] : null, Q, into); K.landTo[k] = q.instanceMatrix.array; } }; K.land = {}; K.landTo = {}; put(land.COUNT, post); put(land.VAN, van); for (const k of ["vanBody", "vanDoorL", "vanDoorR", "bed"]) K.land[k].castShadow = true; L.reset(); laid = false; life.group.add(post); life.group.add(van); }
    scouts = T.footY ? camp(make, T.footY) : null;
    // (the bowls club: a group of its own, as it's across town, drawn from the shapes above where they fit)
    if (T.footY) { const c = bowls.COLOURS, Q = [...bowls.MIDDLE, 24], put = (name, n, colour) => make(name, n, colour, Q, green); green = new Group(); green.name = "bowlers"; green.visible = false; rinks ??= [0, 1].map(r => { const g = bowls.rink(r); for (let i = 0; i < 600 + r * 1000; i++) g.step(1 / 30); return g; });
      K.green = { shirt: put("shirt", 8, c.shirt), head: put("head", 8, c.skin), hat: put("hat", 8, c.hat), arm: put("arm", 16, c.arm), thigh: put("bowlThigh", 16, c.trousers), shin: put("bowlShin", 16, c.trousers), shoe: put("shoe", 16, c.shoe), ball: put("ball", 10, c.ball) }; K.mat = put("stroke", 4, c.mat);
      K.turf = T.footY(...bowls.MIDDLE); bowls.lay(K.mat.instanceMatrix.array, K.turf); life.group.add(green); bowl(0, true); }
    life.group.add(group); P.watching = watch(life); draw(true); return true; };
  // (the kids: a step on, then where every piece of them goes)
  const roll = dt => { const [board, thigh, shin, arm] = [K.board, K.thigh, K.shin, K.kidArm].map(q => q.instanceMatrix.array); riders.forEach((s, i) => { if (dt) s.step(dt); pose(s, i, T.skateBase, { board, thigh, shin, arm, body: K.kid[i].instanceMatrix.array }); }); for (const q of [K.board, K.thigh, K.shin, K.kidArm, ...K.kid]) q.instanceMatrix.needsUpdate = true; };
  // (the bowlers: a step on, then where every piece of them goes. The small things only when you're near enough to see them)
  const bowl = (dt, close) => { const { shoe, ball } = K.green, all = Object.values(K.green); if (dt) for (const g of rinks) g.step(dt); shoe.visible = ball.visible = K.mat.visible = close; bowls.pose(rinks, K.turf, Object.fromEntries(Object.entries(K.green).map(([k, q]) => [k, q.instanceMatrix.array])), close); for (const q of all) if (close || q.visible) q.instanceMatrix.needsUpdate = true; };
  const draw = read => { let n = 0; for (const [g, land, from] of games) { const net = from > 0, b = g.ball; g.P.forEach((p, i) => { const id = from + i, [x, z] = land.out(p.a, p.b), h = land.turn(Math.sin(p.h), Math.cos(p.h)), s = (net ? .96 : 1.04) + (id * 7 % 5) * .015, run = net ? Math.min(.42, p.sp * .16) : Math.min(.9, p.sp * .2), sw = Math.sin(p.st) * run, f = Math.min(.16, p.sp * .028), y = ground(x, z) + (net ? .025 : .045) + Math.abs(Math.cos(p.st)) * Math.min(.07, p.sp * .014) + (p.arms === 1 && !net ? .22 : 0);
        const [body, legs, hair, k] = net ? [i < 7 ? K.homeDress : K.awayDress, K.bareLegs, K.long, i % 7] : [i < 18 ? K.home : K.away, i < 18 ? K.homeLegs : K.awayLegs, K.short, i % 18], sh = Math.sin(h), ch = Math.cos(h), sf = Math.sin(f), cf = Math.cos(f);
        put(body.instanceMatrix.array, k, h, f, s, s, s, x, y, z); put(K.head.instanceMatrix.array, id, h, f, s, s, s, x, y, z); put(hair.instanceMatrix.array, i, h, f, s, s, s, x, y, z);
        for (let q = 0; q < 2; q++) { const d = q ? 1 : -1, lx = d * .092 * s, ly = .86 * s, ax = d * (net ? .19 : .212) * s, ay = 1.375 * s, kick = q ? 0 : p.kick && !net ? -1.3 * Math.sin(p.kick / .45 * Math.PI) : 0;
          put(legs.instanceMatrix.array, (net ? i : k) * 2 + q, h, f + (kick || d * sw), s, s, s, x + ch * lx + sh * sf * ly, y + cf * ly, z - sh * lx + ch * sf * ly);
          const arm = p.arms === 3 ? -2.75 : p.arms === 1 ? -2.85 + q * .25 : p.arms === 2 ? net ? -1.25 : q ? -.75 : -d * sw : -d * sw * .9 - (p.sp > 2 ? .25 : 0); put(K.arm.instanceMatrix.array, id * 2 + q, h, f + arm, s, s, s, x + ch * ax + sh * sf * ay, y + cf * ay, z - sh * ax + ch * sf * ay); }
        if (p === b.by) { const [ox, oy, oz] = p.arms === 3 ? [0, 2.02, .27] : net ? [0, 1.24, .62] : [.2, 1.0, .4]; b.y = oy * s; K.at = [x + (ch * ox + sh * oz) * s, y + oy * s, z + (-sh * ox + ch * oz) * s, h]; } });
      let q = b.by && K.at; if (!q) { const [x, z] = land.out(b.a, b.b); q = [x, ground(x, z) + b.y, z, b.time ? land.turn(b.to[0] - b.from[0], b.to[1] - b.from[1]) : 0]; } net ? put(K.ball.instanceMatrix.array, 1, q[3], b.spin, .111, .111, .111, q[0], q[1], q[2]) : put(K.ball.instanceMatrix.array, 0, q[3], b.by ? .9 : b.time ? b.spin : 1.57, .088, .14, .088, q[0], q[1], q[2]); }
    // the letters ride on the dress: across it, up it, and out from the bib, each stroke turned its own way
    K.stroke.visible = read; if (read) { const S = K.stroke.instanceMatrix.array; for (const [id, x, y, len, turn, back] of letters) { const i = id - 36, B = (i < 7 ? K.homeDress : K.awayDress).instanceMatrix.array, o = i % 7 * 16, t = n++ * 16, c = Math.cos(turn), s = Math.sin(turn), e = back ? -1 : 1, z = e * .1395; for (let k = 0; k < 3; k++) { const X = B[o + k] * e, Y = B[o + 4 + k], Z = B[o + 8 + k]; S[t + k] = (X * c + Y * s) * len; S[t + 4 + k] = (Y * c - X * s) * .017; S[t + 8 + k] = Z * e; S[t + 12 + k] = B[o + 12 + k] + X * x + Y * y + Z * z; } S[t + 15] = 1; } }
    for (const q of meshes) if (q !== K.stroke || read) q.instanceMatrix.needsUpdate = true; };
  // every helicopter there is, in the oval's own metres: yours, anybody else's, and any that's been left standing on it. Each says whose it is, the same on everybody's phone. (Not your own copy of one somebody else is in, which stays, out of sight, where they took it from: it was
  // taken for one standing there, so when another player landed, got back in and flew off, the oval was never given back. Nor one that's still hidden)
  const choppers = (now, mine) => { const out = [], one = (id, x, y, z, h, own) => { if (Math.abs(x - OVAL.x) > 130 || Math.abs(z - OVAL.z) > 130) return; const [a, b] = oval.in(x, z), up = y - ground(x, z); out.push({ id, a, b, up, down: up < .9, h: (h || 0) + OVAL.turn, own }); };
    const at = mine?.heli ? mine : null; if (at) one(T.peers?.myId?.() || "me", at.x, at.y, at.z, at.heading, true); for (const q of T.peers?.list?.() || []) if (/heli$/.test(q.k || "") && Number.isFinite(q.x)) one(q.id, q.x, q.y, q.z, q.h);
    (T.car?.planes || []).forEach((P, i) => { if (P.heli && !P.takenBy && !P.locked && !P.shut && !(at && P.x === at.x && P.z === at.z)) one(`@${i}`, P.x, Number.isFinite(P.y) ? P.y : ground(P.x, P.z), P.z, P.h); }); return out; };
  // (is there anybody to tell? Whoever's about, but not a bot)
  const others = () => (T.peers?.list?.() || []).some(q => !q.bot && Math.hypot(q.x - OVAL.x, q.z - OVAL.z) < 350);
  // (none of the players running across there, nor a car on the street; and somewhere you'd not see it turn up: behind you, or a long way off)
  const free = (a, b) => { if (!F.P.every(p => p.sp < .3 || Math.hypot(p.a - a, p.b - b) > 3.2)) return false; if (Math.hypot(a / OVAL.a, b / OVAL.b) < 1.3) return true; const [x, z] = oval.out(a, b); return !(T.traffic?.cars || []).some(q => Math.hypot(q.x - x, q.z - z) < 5); };
  const unseen = c => (a, b) => { const [x, z] = oval.out(a, b), dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); return d > 140 || Number.isFinite(c.yaw) && d > 12 && dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw) > .1 * d; };
  const landing = (now, step, c) => { let mine = null; try { mine = T.car?.where?.() || null; } catch {} show.tick(now / 1000, T.peers?.myId?.() || "me", P.tell && others() ? P.tell : null); const busy = L.see(choppers(now, mine), step, free, unseen(c)), V = L.van; F.clear(L.on); F.look = L.heli; F.about = L.about; F.hold = L.hold; if (post.visible !== busy) post.visible = busy;
    const own = L.all.find(h => h.own && !h.left); if (own && !mineWas && !own.down && now - told > 60000) { told = now; P.say?.(L.all.some(h => h !== own && !h.left) ? "There's another helicopter here. Follow the signals to a spot of your own. The ambulance has a patient for you too." : "They're clearing the oval for you. Follow the signals in. The ambulance is bringing your patient.", 5200); } mineWas = !!own;
    if (busy) { land.draw(L, K.landTo, oval.out, oval.turn, foot); for (const n in land.COUNT) K.land[n].instanceMatrix.needsUpdate = true; } if (busy || laid !== V.phase) { laid = V.phase; land.park(V, K.landTo, oval.out, oval.turn, foot); for (const n in land.VAN) K.land[n].instanceMatrix.needsUpdate = true; }
    // (you can't walk or drive through it once it's stopped, if there's nobody where it stopped)
    const W = T.invStatic; if (!W?.worldBox || !W.remove) return; const still = V.phase === "away" || V.phase === "there"; if (box && !still) { W.remove(box); box = null; } else if (!box && still) { const [x, z] = oval.out(V.a, V.b); if (Math.hypot(c.x - x, c.z - z) > 4.5 && (mine?.x == null || Math.hypot(mine.x - x, mine.z - z) > 7)) box = W.worldBox(x, z, oval.turn(Math.sin(V.h), Math.cos(V.h)), land.SIZE[0], land.SIZE[1]); } };
  // (what inverloch-town-sound.mjs listens to: the games, the kids and where each is, and the fire)
  const P = { oval, court, kidAt: r => kidSpot(r.u, r.k.v), fire: campSpot(...FIRE), get riders() { return riders; }, get rinks() { return rinks; }, get green() { return green; },
    watching: 0, say: null, landing: L, show, tell: null, heard: (word, id) => show.got(word, id, performance.now() / 1000),   // (tell: everybody else in town, in app.html. heard: their word of it)
    get post() { return post; }, get van() { return van; }, footy: F, netball: N, get group() { return group; }, get meshes() { return meshes; }, letters: letters.length,
    frame() { const scene = m.insides?.()?.scene; if (!scene) return; if (scene !== room || !group?.parent) { if (!build(scene)) return; room = scene; }
      const now = performance.now(), dt = (now - last) / 1000; if (dt < 1 / 31) return; last = now; const c = m.getCamera?.(); if (!c) return; const step = Math.min(dt, .1); if (green) { const d = Math.hypot(c.x - bowls.MIDDLE[0], c.z - bowls.MIDDLE[1]); green.visible = d < bowls.NEAR; if (green.visible) bowl(step, d < bowls.CLOSE); }
      const up = c.y - 18, off = Math.min(Math.hypot(c.x + 240, up, c.z + 530), Math.hypot(c.x - OVAL.x, up, c.z - OVAL.z)), about = off < AROUND, near = off < (globalThis.anOnFoot?.() ? ON_FOOT : NEAR); if (about !== group.visible) group.visible = about; if (near !== on) { on = near; for (const q of K.play) q.visible = near; if (!near) { L.reset(); laid = false; post.visible = false; F.clear(false); if (box) { T.invStatic.remove(box); box = null; } } } if (van.visible !== near) van.visible = near; if (!about) return;
      if (near) { landing(now, step, c); F.step(step); N.step(step); const [u, v] = court.in(c.x, c.z); draw(Math.hypot(u, v) < READ); } if (K.board && Math.hypot(c.x - MID[0], c.z - MID[1]) < KID_NEAR) roll(step); if (scouts?.near(c)) scouts.draw(c, step); } };
  return P; }
const WHITE1 = 0xffffff;
// round the boundary (the angle round it, from its east end, and how far out where the fence is further than 4 m: they stand behind it), and beside the court (across it, along it)
export const WATCH = [[1.35], [1.43], [1.52], [1.72], [1.95], [.62], [.7], [2.17], [-17.4 + 8.9, -4], [-17.4 + 8.9, -2.8], [-17.4 + 8.9, 3.6], [-1.4, 0, 9.1], [-1.46, 0, 8.9], [-2.1, 0, 6.6]];
