// Bots: made-up locals an admin adds from Settings, Admin, Bots, each with a name (Ash, 30 December 2026: "In admin i want to be able to add bots around town, make them kind of simple, drive and walk around town. I want
// to be able to set their names"). Inverloch only. Everybody in town sees the same ones, and they stay until an admin takes them out.
//
// Simple, and light:
//   what's kept    One short row a change, on Ash's Worker with the map edits (layer inverloch-bots, `EDITS_API`): [id, when, name, "walk" or "drive", x, z, born]. The newest row for an id is what it is now; one with no name's been
//                  taken out (`botsOf`).
//   where one is   Worked out, never sent. A bot's way round town comes out of its id and where it was added (`walkWay`, `driveWay`), and how far round it is comes off the clock, so every phone has it in the same place with nothing
//                  going between them. A walker goes up and down a few hundred metres of footpath; a driver goes round and round a loop of streets, on the left, slowing for its corners.
//   near you       It stops for whoever's in front of it, sits behind the car ahead and eases round what's poking into its lane (or a car that's stopped for good), then hurries to where it should be by now (`onward`).
//   what it costs  Nothing's drawn, or even made, till one's near you. Then a walker's five small pieces, as the town's own walkers are, and a driver's one more car of the town's traffic (`T.traffic.cars`), so it's as solid as they are.
// You can tell one from a visitor by its label: the name with "bot" after it, and not the yellow ring a real person's has. It isn't in the list of who's in town, or in Join a friend.
// They're put away in a race, a T-rex fight or Escape Artist. No listener, no timer, and nothing's made, taken away or asked for with a thumb down.
export const BOTS = { most: 12, letters: 16, walk: { pace: 1.3, least: 240, some: 150, more: 170, path: 45, verge: 1.3, seen: 170, named: 70 }, drive: { least: 900, most: 4200, seen: 400, named: 110, cls: 3, grip: 2.2, go: 1.8, brake: 2.2, slow: 3 } };  // (metres, m/s and m/s². path: how far off a footpath can be before the side of the street will do. cls: main roads to ordinary streets, not driveways, car parks or tracks)
export const NAMES = ["Kev", "Marg", "Davo", "Shaz", "Nev", "Bev", "Gaz", "Joyce", "Trev", "Cheryl", "Macca", "Deb", "Robbo", "Lorraine", "Stan", "Yvonne"];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n;
export const cleanName = s => String(s ?? "").replace(/[<>\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, "").replace(/\s+/g, " ").trim().slice(0, BOTS.letters).trim();
// the same numbers every time for the same words
export function dice(text) { let h = 1779033703; for (const c of String(text)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// who's in town, out of every row there's ever been: the newest for each, oldest bot first, and no more than there's room for
export function botsOf(rows) { const by = new Map();
  for (const q of rows || []) { if (!Array.isArray(q) || typeof q[0] !== "string" || !/^[a-z0-9]{3,12}$/.test(q[0]) || !Number.isFinite(q[1])) continue; const had = by.get(q[0]); if (!had || q[1] >= had[1]) by.set(q[0], q); }
  return [...by.values()].map(([id, when, name, kind, x, z, born]) => ({ id, when, name: cleanName(name), kind, x, z, born })).filter(b => b.name && (b.kind === "walk" || b.kind === "drive") && [b.x, b.z, b.born].every(Number.isFinite)).sort((a, b) => a.born - b.born || (a.id < b.id ? -1 : 1)).slice(0, BOTS.most); }

// ---- on foot: { S, at(s) → [x, z, heading], sAt(t), pace(s), from }. s goes there and back, 0 to S; t is the seconds since it was added, at `home`; from: how far off that the footpath is
// net: the footpaths, joined up (townWalkers, T.walkers.net): nodes, ways. streets (streetNet): half of town has no footpath, and there it's the verge, one side of the street
export function walkWay(net, home, id, streets = null) { const path = footWay(net, home, id); if (!streets || path && path.from <= BOTS.walk.path) return path; const verge = footWay(vergeNet(streets), home, id); return verge && (!path || verge.from < path.from) ? verge : path; }
// the streets as if each had a footpath down its middle; a way's `off` is how far out from there the verge is
function vergeNet(streets) { const nodes = {}, ways = []; for (const q of streets.steps) { if (q.back && q.back.n < q.n || q.cls < 1) continue; const at = [0]; for (let i = 2; i < q.p.length; i += 2) at.push(at[at.length - 1] + Math.hypot(q.p[i] - q.p[i - 2], q.p[i + 1] - q.p[i - 1])); const w = { pts: q.p, at, length: q.len, a: q.from, b: q.to, off: q.half + BOTS.walk.verge }; ways.push(w); (nodes[w.a] ||= []).push([w, 0]); (nodes[w.b] ||= []).push([w, 1]); }
  return { nodes, ways, where(w, s) { const A = w.at; let i = 0; while (i < A.length - 2 && A[i + 1] <= s) i++; const t = clamp((s - A[i]) / (A[i + 1] - A[i] || 1), 0, 1), P = w.pts; return [P[i * 2] + (P[i * 2 + 2] - P[i * 2]) * t, P[i * 2 + 1] + (P[i * 2 + 3] - P[i * 2 + 1]) * t]; } }; }
function footWay(net, home, id) { const rnd = dice(id), near = [];
  for (const w of net.ways) { const P = w.pts, A = w.at; let best = Infinity, s = 0; for (let j = 1; j < A.length; j++) { const ax = P[j * 2 - 2], az = P[j * 2 - 1], dx = P[j * 2] - ax, dz = P[j * 2 + 1] - az, t = clamp(((home[0] - ax) * dx + (home[1] - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(ax + dx * t - home[0], az + dz * t - home[1]); if (d < best) { best = d; s = A[j - 1] + (A[j] - A[j - 1]) * t; } } near.push([best, w, s]); }
  near.sort((a, b) => a[0] - b[0]); let got = null;
  // the nearest footpath that goes somewhere; a short bit by itself only if there's nothing else about
  for (const [off, w, s] of near.slice(0, 16)) { if (got && (got.L >= BOTS.walk.least || off > near[0][0] + 60)) break; for (let go = 0; go < 6 && !(got?.L >= BOTS.walk.least); go++) { const used = new Set([w]), out = roam(net, w, s, 1, BOTS.walk.some + rnd() * BOTS.walk.more, used, rnd), back = roam(net, w, s, -1, BOTS.walk.some + rnd() * BOTS.walk.more, used, rnd);
      const pts = beside([...back.reverse(), ...out.slice(1)], w.off || 0), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = len[len.length - 1]; if (!got || L > got.L + 1) got = { pts, len, L, d0: len[back.length - 1], off }; } }
  if (!got || got.L < 6) return null;
  const { pts, len, L, d0 } = got, S = 2 * L, v = BOTS.walk.pace * (0.88 + rnd() * 0.24), rest = [3 + rnd() * 6, 3 + rnd() * 6], one = L / v, all = 2 * one + rest[0] + rest[1];
  return { S, foot: true, from: got.off, time: all, pace: () => v, sAt(t) { const q = mod(t + d0 / v, all); return q < one ? q * v : q < one + rest[0] ? L : q < 2 * one + rest[0] ? L + (q - one - rest[0]) * v : 0; },
    at(s) { const q = mod(s, S), on = q <= L, d = on ? q : S - q; let i = 0, e = len.length - 1; while (e - i > 1) { const k = i + e >> 1; if (len[k] <= d) i = k; else e = k; } const a = pts[i], b = pts[e], t = clamp((d - len[i]) / (len[e] - len[i] || 1), 0, 1), f = on ? 1 : -1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2((b[0] - a[0]) * f, (b[1] - a[1]) * f)]; } }; }
// a line `off` metres to the left of another
function beside(pts, off) { if (!off || pts.length < 2) return pts; const n = pts.length; return pts.map((q, i) => { const a = pts[i - 1] || q, b = pts[i + 1] || q, h0 = i ? Math.atan2(q[0] - a[0], q[1] - a[1]) : Math.atan2(b[0] - q[0], b[1] - q[1]), h1 = i < n - 1 ? Math.atan2(b[0] - q[0], b[1] - q[1]) : h0, half = wrap(h1 - h0) / 2, d = off / Math.max(0.55, Math.cos(half)); return [q[0] + Math.cos(h0 + half) * d, q[1] - Math.sin(h0 + half) * d]; }); }
// from s along a footpath, dir 1 or -1, for `want` metres: on to any other at each join, never the same one twice, till there's nowhere left to go
function roam(net, w, s, dir, want, used, rnd) { const out = [net.where(w, s).slice(0, 2)]; let left = want;
  for (let g = 0; g < 400; g++) { const A = w.at, P = w.pts; let k = dir > 0 ? 0 : A.length - 1; while (k >= 0 && k < A.length && (dir > 0 ? A[k] <= s + 1e-6 : A[k] >= s - 1e-6)) k += dir;
    for (; k >= 0 && k < A.length; k += dir) { const d = Math.abs(A[k] - s); if (d > left) { out.push(net.where(w, s + dir * left).slice(0, 2)); return out; } left -= d; s = A[k]; out.push([P[k * 2], P[k * 2 + 1]]); }
    const on = (net.nodes[dir > 0 ? w.b : w.a] || []).filter(([q]) => !used.has(q)); if (!on.length) return out; const [q, end] = on[Math.floor(rnd() * on.length)]; used.add(q); w = q; dir = end ? -1 : 1; s = end ? q.length : 0; }
  return out; }

// ---- driving. The streets as steps between corners: { p, len, cls, lane, half (its width), from, to, h0, h1, back }, one for each way along each street it's legal to go. laneOf(road): how far left of its line a car keeps
export function streetNet(roads, laneOf) { const key = (x, z) => Math.round(x / 2) + "," + Math.round(z / 2), use = roads.filter(r => r.cls <= BOTS.drive.cls && r.pts.length >= 4), met = new Map(), outs = new Map(), steps = [];
  for (const r of use) for (let i = 0; i < r.pts.length; i += 2) { const k = key(r.pts[i], r.pts[i + 1]); met.set(k, (met.get(k) || 0) + (i === 0 || i === r.pts.length - 2 ? 2 : 1)); }
  const step = (p, r) => { const q = { p, cls: r.cls, lane: laneOf(r), half: (r.wd || 6) / 2, len: 0, from: key(p[0], p[1]), to: key(p[p.length - 2], p[p.length - 1]), back: null, n: steps.length }; for (let i = 2; i < p.length; i += 2) q.len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    const e = p.length; q.h0 = Math.atan2(p[2] - p[0], p[3] - p[1]); q.h1 = Math.atan2(p[e - 2] - p[e - 4], p[e - 1] - p[e - 3]); steps.push(q); if (!outs.has(q.from)) outs.set(q.from, []); outs.get(q.from).push(q); return q; };
  for (const r of use) { let from = 0; const P = r.pts; for (let i = 2; i < P.length; i += 2) { if (i < P.length - 2 && met.get(key(P[i], P[i + 1])) < 2) continue; const p = Array.from(P.slice(from, i + 2)); from = i; if (p.length === 4 && Math.hypot(p[2] - p[0], p[3] - p[1]) < 0.05) continue; const a = step(p, r); if (!r.one) { const back = []; for (let k = p.length - 2; k >= 0; k -= 2) back.push(p[k], p[k + 1]); const b = step(back, r); a.back = b; b.back = a; } } }
  return { steps, outs }; }
const turnOf = (a, b) => wrap(b.h0 - a.h1), LIKE = [1.35, 1, 1, 1.12];  // (a little sooner round town than out along the highway)
// the shortest way from the end of one step to the end of another, as a list of steps (not the first): no U-turns, and rather not along a street it's been down already. null: there isn't one
function wayTo(net, a, b, been, limit = 5000) { const cost = new Float64Array(net.steps.length).fill(Infinity), came = new Int32Array(net.steps.length).fill(-1), heap = []; const push = (c, n) => { heap.push([c, n]); let i = heap.length - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[i][0] <= heap[k][0]) break; [heap[k], heap[i]] = [heap[i], heap[k]]; i = k; } } return top; };
  const on = (s, c) => { for (const q of net.outs.get(s.to) || []) { if (q === s.back || Math.abs(turnOf(s, q)) > 2.2) continue; const k = c + q.len * LIKE[q.cls] * (been.has(q) ? 4 : been.has(q.back) ? 2.5 : 1) + 6; if (k < cost[q.n] && k < limit) { cost[q.n] = k; came[q.n] = s === a && c === 0 ? -2 : s.n; push(k, q.n); } } };
  on(a, 0); while (heap.length) { const [c, n] = pop(); if (c > cost[n]) continue; const s = net.steps[n]; if (s === b) { const L = [s]; let k = came[n]; while (k >= 0) { L.push(net.steps[k]); k = came[k]; } return L.reverse(); } on(s, c); } return null; }
// { S, at(s) → [x, z, heading], sAt(t), pace(s), turn(s), from, time }: a loop of streets through the nearest one to home that has a way round, driven in t seconds
export function driveWay(net, home, id) { const rnd = dice(id), near = [];
  for (const q of net.steps) { let best = Infinity; for (let i = 2; i < q.p.length; i += 2) { const ax = q.p[i - 2], az = q.p[i - 1], dx = q.p[i] - ax, dz = q.p[i + 1] - az, t = clamp(((home[0] - ax) * dx + (home[1] - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); best = Math.min(best, Math.hypot(ax + dx * t - home[0], az + dz * t - home[1])); } near.push([best + rnd() * 0.5, q]); }  // (either way along it: whichever comes first)
  near.sort((a, b) => a[0] - b[0]); let got = null;
  for (const [off, start] of near.slice(0, 160)) { if (got) break; if (!wayTo(net, start, start, new Set())) continue;  // (a dead end, or a bit that leads nowhere)
    const about = net.steps.filter(q => { const k = (q.p.length >> 2) * 2, d = Math.hypot(q.p[k] - start.p[0], q.p[k + 1] - start.p[1]); return d > 150 && d < 900 && q.len > 25; }); if (!about.length) continue;
    for (let go = 0; go < 14; go++) { const been = new Set([start]), path = []; let at = start, ok = true; for (const next of [about[Math.floor(rnd() * about.length)], ...(rnd() < 0.6 ? [about[Math.floor(rnd() * about.length)]] : []), start]) { const leg = wayTo(net, at, next, been); if (!leg) { ok = false; break; } for (const q of leg) { been.add(q); path.push(q); } at = next; }
      if (!ok) continue; const L = path.reduce((n, q) => n + q.len, 0), twice = path.length - new Set(path).size + path.filter((q, i) => q.back && path.indexOf(q.back) > i).length * 0.5, bad = Math.max(0, BOTS.drive.least - L, L - BOTS.drive.most) + twice * 120; if (!got || bad < got.bad) got = { path, bad, off }; if (!bad) break; } }
  return got && loop(got.path, home, rnd, got.off); }
// the line it drives: down its lane, with the corners rounded off, a point a metre, and how fast it can take each one
function loop(path, home, rnd, off) { const V = [];
  path.forEach((q, i) => { const next = path[(i + 1) % path.length], turn = turnOf(q, next); for (let k = 0; k + 2 < q.p.length; k += 2) V.push({ x: q.p[k], z: q.p[k + 1], lane: q.lane, cls: q.cls, turn: 0 }); if (Math.abs(turn) > 0.5) V.push({ x: q.p[q.p.length - 2], z: q.p[q.p.length - 1], lane: q.lane, cls: q.cls, turn }); });
  const P = V.filter((q, i) => { const b = V[mod(i - 1, V.length)]; if (Math.hypot(q.x - b.x, q.z - b.z) > 0.3) return true; if (!q.turn && b.turn) q.turn = b.turn; else if (q.turn && !b.turn) b.turn = q.turn; return false; }), n0 = P.length;
  const O = P.map((q, i) => { const a = P[mod(i - 1, n0)], b = P[(i + 1) % n0], h0 = Math.atan2(q.x - a.x, q.z - a.z), h1 = Math.atan2(b.x - q.x, b.z - q.z), half = wrap(h1 - h0) / 2, h = h0 + half, lane = (a.lane + q.lane) / 2 / Math.max(0.55, Math.cos(half)); return { x: q.x + Math.cos(h) * lane, z: q.z - Math.sin(h) * lane, cls: q.cls, turn: q.turn }; });
  let X = [], Z = [], C = [], corners = [], left = 0; for (let i = 0; i < n0; i++) { const a = O[i], b = O[(i + 1) % n0], L = Math.hypot(b.x - a.x, b.z - a.z); if (a.turn) corners.push([X.length, a.turn]); let s = left; for (; s < L; s += 1) { X.push(a.x + (b.x - a.x) * s / L); Z.push(a.z + (b.z - a.z) * s / L); C.push(a.cls); } left = s - L; }
  const n = X.length; if (n < 60) return null; const soft = (A, w) => { const out = new Float64Array(n); let sum = 0; for (let k = -w; k <= w; k++) sum += A[mod(k, n)]; for (let i = 0; i < n; i++) { out[i] = sum / (2 * w + 1); sum += A[(i + w + 1) % n] - A[mod(i - w, n)]; } return out; };
  for (let k = 0; k < 3; k++) { X = soft(X, 4); Z = soft(Z, 4); }
  // it starts from the spot nearest where it was added
  let near = Infinity, k0 = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(X[i] - home[0], Z[i] - home[1]); if (d < near) { near = d; k0 = i; } } const from = A => Float32Array.from({ length: n }, (_, i) => A[(i + k0) % n]); X = from(X); Z = from(Z); C = from(C);
  const len = new Float32Array(n + 1); for (let i = 0; i < n; i++) len[i + 1] = len[i] + Math.hypot(X[(i + 1) % n] - X[i], Z[(i + 1) % n] - Z[i]); const S = len[n], head = i => Math.atan2(X[mod(i + 2, n)] - X[mod(i - 2, n)], Z[mod(i + 2, n)] - Z[mod(i - 2, n)]);
  const D = BOTS.drive, brisk = 0.88 + rnd() * 0.2, pace = Float32Array.from({ length: n }, (_, i) => clamp(Math.sqrt(D.grip * 8 / Math.max(Math.abs(wrap(head(i + 4) - head(i - 4))), 1e-3)), D.slow, [13.5, 12, 11, 10][C[i]] * brisk));
  for (let r = 0; r < 2; r++) { for (let i = n - 1; i >= 0; i--) pace[i] = Math.min(pace[i], Math.sqrt(pace[(i + 1) % n] ** 2 + 2 * D.brake)); for (let i = 0; i < n; i++) pace[i] = Math.min(pace[i], Math.sqrt(pace[mod(i - 1, n)] ** 2 + 2 * D.go)); }
  const time = new Float32Array(n + 1); for (let i = 0; i < n; i++) time[i + 1] = time[i] + (len[i + 1] - len[i]) * 2 / (pace[i] + pace[(i + 1) % n]);
  const turn = new Float32Array(n); for (const [i, a] of corners) for (let k = -26; k <= 5; k++) turn[mod(i - k0 + k, n)] = a;
  const find = (A, v) => { let i = 0, e = n; while (e - i > 1) { const k = i + e >> 1; if (A[k] <= v) i = k; else e = k; } return [i, clamp((v - A[i]) / (A[i + 1] - A[i] || 1), 0, 1)]; };
  return { S, time: time[n], from: off, sAt(t) { const [i, f] = find(time, mod(t, time[n])); return len[i] + (len[i + 1] - len[i]) * f; }, pace(s) { const [i, f] = find(len, mod(s, S)); return pace[i] + (pace[(i + 1) % n] - pace[i]) * f; }, turn: s => turn[find(len, mod(s, S))[0]],
    at(s) { const [i, f] = find(len, mod(s, S)), j = (i + 1) % n; return [X[i] + (X[j] - X[i]) * f, Z[i] + (Z[j] - Z[i]) * f, head(i) + wrap(head(j) - head(i)) * f]; } }; }

// how far on it goes in dt seconds: at the pace of its way, held back by whatever's in front (`most`, m/s), and hurrying or dawdling till it's where the clock says (due). Somebody on foot stands and waits for the clock instead, at each end of their way. B: { s, v }
export function onward(way, B, due, dt, most = Infinity, go = 3, brake = 8) { const gap = mod(due - B.s + way.S / 2, way.S) - way.S / 2, pace = way.pace(B.s + B.v * 0.3), want = Math.min(most, way.foot ? clamp(gap * 2, 0, pace * 1.4) : pace * clamp(1 + gap / 40, 0.35, 1.25)); B.v = Math.max(0, B.v + clamp(want - B.v, -brake * dt, go * dt)); B.s = mod(B.s + B.v * dt, way.S); return gap; }

// kit: what it needs of the app. api, pass, out, admin: Ash's Worker and the admin password (EDITS_API, editsPass, adminOut, adminOn). fly: the view. loading(): behind the loading screen. person(top, look): the pieces of somebody walking.
// body: a car's size. laneOf, flash(C, turn, now): the traffic's. box: where labels go. toast
export function installTownBots(T, m, kit) {
  const THREE = kit.THREE, M = new THREE.Matrix4(), LIMB = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), FAR = new THREE.Matrix4().makeTranslation(0, -1e5, 0).elements, NONE = new THREE.Matrix4().makeScale(0, 0, 0).elements;
  const TOPS = ["#c0392b", "#2e86ab", "#f2c200", "#3f7f3a", "#8e44ad", "#e67e22", "#f4f4f2", "#d35b8a", "#5c6670", "#1f7a6d"], CARS = ["#f2f2ee", "#b8bcc2", "#2d5ea8", "#a8262c", "#5c6670", "#e4e1d6", "#3f6b4a", "#c9871f"], HAIR = ["short", "curly", "bob", "long", "pony", "bun", "beard", "quiff"], SHADE = ["brown", "black", "blonde", "red", "grey"];
  const API = kit.api + "inverloch-bots", P = { list: [], dead: false }, live = new Map(); let saved = [], mine = [], owed = [], busy = null, sending = null, sentAt = -Infinity, asked = -Infinity, look = 0, last = 0, planAt = 0, net = null, stale = true;
  const thumbs = () => { const F = kit.fly(); return !!F?.joys?.some(j => j.held()) || !!F?.touches?.size; }, playing = () => !!(T.race?.active?.() || T.tag?.active?.() || T.car?.rexInfo?.()?.live), still = () => !kit.loading() && thumbs();
  const reckon = () => { const was = JSON.stringify(P.list); P.list = botsOf([...saved, ...mine]); if (JSON.stringify(P.list) !== was) { stale = true; look = 0; } return P.list; };

  // ---- what's kept
  P.refresh = () => busy ||= (async () => { asked = performance.now(); try { const r = await fetch(API + "/all", { cache: "no-store" }); if (r.ok) { const j = await r.json(); saved = Array.isArray(j?.paint) ? j.paint : []; if (!P.dead) reckon(); } } catch {} busy = null; })();
  const post = async rows => { try { return (await fetch(API, { method: "POST", headers: { "X-Edits-Pass": kit.pass() }, body: JSON.stringify({ town: "inverloch-bots", v: 1, paint: rows, gone: {} }) })).status; } catch { return -1; } };
  // (true once it's kept for everyone. If it isn't, it's tried again while you're here; but if the password's wrong, Admin's locked, it's put back as it was, and it's null)
  const send = () => sending ||= (async () => { sentAt = performance.now(); const rows = owed.slice(), st = await post(rows); sending = null; if (st === 401) { mine = mine.filter(q => !owed.includes(q)); owed = []; reckon(); const why = kit.out(); if (!P.dead) kit.toast(why, 6000, true); return null; } if (st === 200) owed = owed.filter(q => !rows.includes(q)); return st === 200; })();
  const change = b => { if (!kit.admin()) return null; const q = [b.id, Math.max(Date.now(), (b.when || 0) + 1), b.name, b.kind, Math.round(b.x * 10) / 10, Math.round(b.z * 10) / 10, b.born]; mine.push(q); owed.push(q); reckon(); return (sending || Promise.resolve()).then(() => owed.includes(q) ? send() : kit.admin() ? true : null); };
  // an admin's. Each says whether it's kept for everyone, once that's known (`change`), or is null if Admin isn't open here
  P.full = () => P.list.length >= BOTS.most;
  P.spare = () => { const had = new Set(P.list.map(b => b.name)), free = NAMES.filter(n => !had.has(n)); return free.length ? free[Math.floor(Math.random() * free.length)] : `Bot ${P.list.length + 1}`; };
  P.add = (name, kind, x, z) => P.full() ? null : change({ id: Math.floor(Date.now() / 1000).toString(36) + Math.floor(Math.random() * 1679616).toString(36).padStart(4, "0"), name: cleanName(name) || P.spare(), kind: kind === "drive" ? "drive" : "walk", x, z, born: Date.now() });
  const one = id => P.list.find(b => b.id === id);
  P.rename = (id, name) => { const b = one(id), n = cleanName(name); return !b || !n ? null : n === b.name ? Promise.resolve(true) : change({ ...b, name: n }); };
  P.make = (id, kind) => { const b = one(id); return !b || b.kind === kind ? Promise.resolve(true) : change({ ...b, kind, born: Date.now() }); };
  P.remove = id => { const b = one(id); return b ? change({ ...b, name: "" }) : Promise.resolve(true); };
  // where to stand to meet one, near you or not: in its way and facing it, so it pulls up. [x, z, yaw, pitch], or null if it hasn't worked out its way yet
  P.meet = id => { const B = live.get(id); if (!B?.way) return null; const s = B.on ? B.s : B.way.sAt((Date.now() - B.b.born) / 1000), [bx, bz] = B.way.at(s), [x, z] = B.way.at(s + (B.b.kind === "drive" ? 15 : 5)); return [x, z, Math.atan2(x - bx, z - bz), -0.08]; };
  P.off = id => live.get(id)?.way?.from ?? null;  // (how far its way round is from where it was added, m)
  P.near = () => [...live.values()].filter(B => B.on);

  // ---- in town
  const drop = B => { hide(B); try { B.person?.remove(); B.car?.parts.remove(); B.car?.spin?.remove?.(); } catch {} B.person = B.car = null; B.el?.remove(); B.el = null; };
  const hide = B => { if (B.on) { B.on = false; if (B.person) for (let k = 0; k < B.pieces; k++) B.person.setMatrix(k, FAR.slice()); if (B.car) { B.car.away = true; B.car.parts.setMatrix(0, NONE.slice()); B.car.parts.setSignal?.(0); B.car.spin?.hide(); const L = T.traffic?.cars || [], i = L.indexOf(B.car); if (i >= 0) L.splice(i, 1); } } if (B.el && !B.el.hidden) B.el.hidden = true; };
  // the ones there are, as they are now: whoever's new gets a place, whoever's gone goes, and a new name's only its label
  const settle = () => { stale = false; const had = new Set(P.list.map(b => b.id)); for (const [id, B] of live) if (!had.has(id)) { drop(B); live.delete(id); }
    for (const b of P.list) { let B = live.get(b.id); if (B && (B.b.kind !== b.kind || B.b.x !== b.x || B.b.z !== b.z || B.b.born !== b.born)) { drop(B); B = null; } if (!B) live.set(b.id, B = { b, way: undefined, s: 0, v: 0, on: false }); B.b = b;
      if (!B.el) { B.el = document.createElement("div"); B.el.className = "bs-peer bs-bot"; B.el.hidden = true; B.el.append(document.createElement("span"), document.createElement("small")); B.el.lastChild.textContent = "bot"; kit.box.append(B.el); } if (B.el.firstChild.textContent !== b.name) B.el.firstChild.textContent = b.name; } };
  // one way round town at a time, once the footpaths and the streets are here
  const plan = now => { if (now < planAt) return; planAt = now + 120; let waits = false; for (const B of live.values()) { if (B.way !== undefined) continue; const walk = B.b.kind === "walk", ready = walk ? T.walkers?.net && (T.roadsAll || !T.traffic) : T.traffic?.setDown && T.roadsAll; if (!ready) { waits = true; continue; }
      try { if (T.roadsAll) net ||= streetNet(T.roadsAll, kit.laneOf); B.way = walk ? walkWay(T.walkers.net, [B.b.x, B.b.z], B.b.id, net) : driveWay(net, [B.b.x, B.b.z], B.b.id); } catch (e) { B.way = null; console.warn("Inverloch: a bot couldn't find its way", e); } return; } if (!waits) net = null; };  // (the streets are let go of once everyone has a way)
  const build = B => { const rnd = dice(B.b.id + "look"), one = L => L[Math.floor(rnd() * L.length)]; if (B.b.kind === "walk") { const parts = kit.person(one(TOPS), `-.${one(HAIR)}.${one(SHADE)}`); B.pieces = parts.length; B.person = m.addParts(parts.map(q => ({ ...q, matrix: FAR.slice() }))); return; }
    const kind = Math.floor(rnd() * 3), col = one(CARS), parts = m.addTrafficCar(kind, parseInt(col.slice(1), 16), ...kit.body); parts.setMatrix(0, NONE.slice()); B.car = { bot: B.b.id, rider: true, kind, col, parts, away: true, x: null, z: null, h: null, y: null, p: null, rl: null, v: 0 }; };  // (rider: not the traffic's to move, to send elsewhere, or anybody's to shove. bot: nor to drive off in)

  // is anybody in its way: up to `far` metres ahead and within `wide` of its line, and not flying over
  const blocked = (crowd, x, y, z, h, far, wide) => { const fx = Math.sin(h), fz = Math.cos(h); return crowd.some(o => { const dx = o.x - x, dz = o.z - z, on = dx * fx + dz * fz; return on > 0.05 && on < far && Math.abs(dx * fz - dz * fx) < wide && !(Math.abs((o.y ?? y) - y) > 4); }); };
  const walkOn = (B, now, dt, crowd) => { const wait = B.x != null && blocked(crowd, B.x, B.y, B.z, B.h, 1.3, 0.6);
    onward(B.way, B, B.way.sAt((Date.now() - B.b.born) / 1000), dt, wait ? 0 : Infinity, 4, 8);
    const [x, z, to] = B.way.at(B.s); B.h = B.h == null ? to : B.h + wrap(to - B.h) * Math.min(1, dt * 5); B.x = x + Math.cos(B.h) * 0.32; B.z = z - Math.sin(B.h) * 0.32;  // (keeping left, and turning, not snapping round)
    if (now > (B.yAt || 0)) { B.yAt = now + 200; B.yTo = T.walkers.stand(B.x, B.z); } B.y = B.y == null ? B.yTo : B.y + (B.yTo - B.y) * Math.min(1, dt * 8);
    const go = clamp(B.v / 1.1, 0, 1); B.st = (B.st || 0) + B.v * 4.6 * dt; const a = Math.sin(B.st) * 0.36 * go; M.compose(V.set(B.x, B.y + Math.abs(Math.sin(B.st)) * 0.04 * go, B.z), Q.setFromEuler(E.set(0, B.h, Math.sin(B.st) * 0.03 * go)), ONE); B.person.setMatrix(0, M.elements.slice());
    for (let k = 1; k < B.pieces; k++) { const sd = k % 2 ? -1 : 1, leg = k > 2; LIMB.makeRotationX(leg ? -sd * a : sd * a).setPosition(sd * (leg ? 0.13 : 0.31), leg ? 0.86 : 1.42, 0); B.person.setMatrix(k, W.multiplyMatrices(M, LIMB).elements.slice()); } };

  // (how far apart the middles of a bot's car, heading h, and another have to be to miss each other: across, and along. A bus is bigger)
  const size = (D, h) => { const [w, l] = kit.body, [W1, L1] = D.bus ? [1.27, 5.55] : kit.body, c = Math.abs(Math.cos(D.h - h)), s = Math.abs(Math.sin(D.h - h)); return [w + W1 * c + L1 * s, l + W1 * s + L1 * c]; };
  // would its car touch that one, `a` metres on along its way and `o` over from its lane
  const touches = (B, D, a, o, room = 0) => { const [x, z, h] = B.way.at(B.s + a), ex = D.x - x - Math.cos(h) * o, ez = D.z - z + Math.sin(h) * o, [side, long] = size(D, h); return Math.abs(ex * Math.sin(h) + ez * Math.cos(h)) < long + room && Math.abs(ex * Math.cos(h) - ez * Math.sin(h)) < side + room; };
  const SIDES = [0, -0.5, -0.75, -1, -1.25, -1.5, -1.75, -2, -2.25, -2.5, 0.35, 0.7];  // (how far over it can go to get round something, in metres: towards the middle of the road mostly)
  const driveOn = (B, now, dt, crowd) => { const C = B.car, cars = T.traffic.cars, ci = cars.indexOf(C), at = B.way.at(B.s), h0 = C.h ?? at[2], cx = C.x ?? at[0], cz = C.z ?? at[1], fx = Math.sin(h0), fz = Math.cos(h0), G = T.invStatic?.wholeTown ? T.invStatic : null, [w, l] = kit.body; let most = C.y != null && blocked(crowd, cx, C.y, cz, h0, 15, 2.4) ? 0 : Infinity, stuck = null, coming = false; if (B.round && !cars.includes(B.round)) B.round = null;
    // a car ahead that's moving, as the traffic does it: behind one going the same way, and one that's crossing goes first if it was here first. One that's
    // standing still is looked for along its own way, round the bend too, and it stops short of that
    cars.forEach((D, di) => { if (D === C || D.away || D.x == null) return; const dx = D.x - cx, dz = D.z - cz, on = dx * fx + dz * fz, off = Math.abs(dx * fz - dz * fx), way = Math.cos(wrap(D.h - h0)), round = D === B.round;
      if (round && (D.v > 0.5 || on < -size(D, h0)[1] - 1)) B.round = null;
      if (way < -0.5 && on > 0 && on < 45 && off < 5 && D.v > 0.5) coming = true;
      if (!D.bot && !(D.v > 0.5)) { if (Math.hypot(dx, dz) > 22) return; let a = 0; while (a < 16 && !touches(B, D, a, B.side || 0)) a += 1; if (a < 16) { most = Math.min(most, round ? (a > 1 ? 1 : 0) : Math.sqrt(10 * Math.max(0, a - 3))); if (a < 5 && !(D.v > 0.1) && !(D.stopT > 0)) stuck = D; } else if (round) most = Math.min(most, 4); return; }
      if (on <= 0 || on > 16 || off > 2.3) return; if (way > 0.5) most = Math.min(most, on < 7 ? 0 : Math.max(0, D.v * (on - 6) / 8)); else if (di < ci && on < 9) most = 0; });
    // how far into something it'd be, going along `o` metres over from its lane: the town's walls, poles and parked cars, and a stopped car it's going round
    const worst = (o, D) => { let d = 0; for (const a of [0, 2.5, 5, 7.5]) { const [x, z, h] = B.way.at(B.s + a); if (a) d = Math.max(d, G.depth(x + Math.cos(h) * o, z - Math.sin(h) * o, h, l, w) || 0); if (D && touches(B, D, a, o, 0.1)) d = Math.max(d, 1); } return d; }, sides = D => D ? [...SIDES, -2.75, -3, -3.25, -3.5] : SIDES;
    // (a car that's stopped for good in front of it, not a bus at its stop or one waiting for you: after 5 s it goes round, if there's room and nothing's coming)
    B.wait = stuck && B.v < 0.1 && !blocked(crowd, cx, C.y, cz, h0, 26, 3) ? (B.wait || 0) + dt : 0;
    if (G && B.wait > 5 && !coming) { B.wait = 4; const o = sides(stuck).find(k => !worst(k, stuck)); if (o != null) { B.round = stuck; B.dodge = o; B.dodgeT = 1.5; B.tight = false; B.wait = 0; } }
    // round what's poking into its lane, looked for five times a second. If there's no way round at all it goes the way that's nearest to clear, rather than sit there
    if (G && (B.lookT = (B.lookT || 0) - dt) <= 0) { B.lookT = 0.2;
      const want = B.dodge || 0, D = B.round; if (worst(want, D) > 0) { let best = 0, least = Infinity; for (const k of sides(D)) { const d = worst(k, D); if (d < least - 0.01) { least = d; best = k; } if (!d) break; } B.dodge = best; B.dodgeT = 1.5; B.tight = least > 0; } else { B.tight = false; if (want && (B.dodgeT = (B.dodgeT || 0) - 0.2) <= 0 && !worst(0, D)) B.dodge = 0; } }
    if (B.dodge) most = Math.min(most, B.tight ? 3 : 7);
    const s0 = B.s, side0 = B.side || 0; onward(B.way, B, B.way.sAt((Date.now() - B.b.born) / 1000), dt, most); const over = 1.5 * dt * Math.min(1, Math.max(B.v, B.round ? 0.5 : 0)); B.side = side0 + clamp((B.dodge || 0) - side0, -over, over);
    const [x1, z1, h1] = B.way.at(B.s), x = x1 + Math.cos(h1) * B.side, z = z1 - Math.sin(h1) * B.side, lean = Math.atan2(B.side - side0, Math.max(0.05, B.v * dt)), h = C.h == null ? h1 : C.h + wrap(h1 + clamp(lean, -0.12, 0.12) - C.h) * Math.min(1, dt * 6);
    // (never into you: it stops where it is, as the traffic does)
    if (C.h != null && T.traffic.hits?.(C, x, z, h)) { B.s = s0; B.v = C.v = 0; B.side = side0; } else { C.h = h; C.v = B.v; T.traffic.setDown(C, x, z, dt); }
    kit.flash?.(C, B.way.turn(B.s), now); B.x = C.x; B.z = C.z; B.y = C.y; B.h = C.h; };

  // its name over it, where it is on the screen (as a visitor's is: townPeers), but only near you
  const label = (B, cam, X, w, h) => { const K = BOTS[B.b.kind], top = B.b.kind === "walk" ? 2.1 : 2.3, dx = B.x - cam.x, dy = B.y + top - cam.y, dz = B.z - cam.z, deep = dx * X.f[0] + dy * X.f[1] + dz * X.f[2], px = w / 2 + (dx * X.r[0] + dz * X.r[1]) / deep * X.k * (h / 2), py = h / 2 - (dx * X.u[0] + dy * X.u[1] + dz * X.u[2]) / deep * X.k * (h / 2), on = deep > 1 && Math.hypot(dx, dy, dz) < K.named && px > -40 && px < w + 40 && py > 0 && py < h;
    if (B.el.hidden === on) B.el.hidden = !on; if (on) B.el.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px) translate(-50%, -100%)`; };

  P.frame = () => { if (P.dead) return; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; const cam = m.getCamera?.(), F = kit.fly(), held = still();
    if (now > look && !held) { look = now + 700; if (stale) settle(); if (!kit.loading() && !document.hidden && !playing()) { if (owed.length && now - sentAt > 8000) send(); else if (now - asked > 120000) P.refresh(); } }
    if (!live.size || !cam || !F || !(dt > 0)) return; if (!held) plan(now);
    const away = playing(), yaw = cam.yaw, pitch = cam.pitch, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), X = { f: [-sy * cp, sp, -cy * cp], r: [cy, -sy], u: [sy * sp, cp, cy * sp], k: 1 / Math.tan((m.fov?.() ?? 60) * Math.PI / 360) }, w = kit.box.clientWidth, h = kit.box.clientHeight; let crowd = null, made = false;
    for (const B of live.values()) { if (!B.way) continue; const K = BOTS[B.b.kind], due = B.way.sAt((Date.now() - B.b.born) / 1000), [dx, dz] = B.on ? [B.x, B.z] : B.way.at(due), far = Math.hypot(dx - cam.x, dz - cam.z, cam.y - (B.y ?? T.walkers?.stand?.(dx, dz) ?? 0));
      // (made a little before it's near enough to see, one a frame, never with a thumb down; behind the loading screen, any within a kilometre)
      if (!(B.person || B.car) && !held && !made && !away && far < (kit.loading() ? 1000 : K.seen + 250)) { made = true; try { build(B); } catch (e) { B.way = null; console.warn("Inverloch: a bot couldn't be made", e); continue; } }
      if (away || !(B.person || B.car) || far > K.seen + (B.on ? 20 : 0)) { if (B.on || !B.el.hidden) hide(B); continue; }
      // (here again after being out of sight: where the clock says, not where it was left. The same if it's been held up so long it's well behind, and you can't see it)
      const gap = Math.abs(mod(due - B.s + B.way.S / 2, B.way.S) - B.way.S / 2), unseen = far > 60 && (dx - cam.x) * X.f[0] + (dz - cam.z) * X.f[2] < 0; if (!B.on || gap > 150 && unseen) { B.s = due; B.v = B.way.pace(due); B.h = B.y = B.x = null; B.side = B.dodge = B.wait = 0; B.round = null; if (B.car) { Object.assign(B.car, { x: null, z: null, h: null, y: null, p: null, rl: null, away: false }); if (!T.traffic.cars.includes(B.car)) T.traffic.cars.push(B.car); } B.on = true; }
      // (whoever's about: not somebody who's gone up to Sky view)
      crowd ||= [T.car?.in ? T.car.pose?.() : T.walk ? F.pos : null, ...(T.peers?.list?.() || [])].filter(o => o && !o.high && !(o.free && /^(walk|builder|chef|sesp)$/.test(o.k)) && Number.isFinite(o.x) && Number.isFinite(o.z)); if (B.car) driveOn(B, now, dt, crowd); else walkOn(B, now, dt, crowd); label(B, cam, X, w, h); } };
  P.dispose = () => { P.dead = true; for (const B of live.values()) drop(B); live.clear(); };
  P.live = live; return P;
}
