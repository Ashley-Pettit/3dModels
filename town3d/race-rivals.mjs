// Somebody to race when you're on your own: up to five cars that drive the lap (Ash, 29 December 2026: "Improve the race, it's pretty clunky". On your own it was a time trial against nobody, with half the power-ups
// needing someone to use them on). Inverloch's and Logan's, which are cars only. Played on this phone, and only when nobody else is in town. townRace in app.html draws them, and has them in the places and the results as it has other players.
// They slow for bends and brake in time for them, keep off you, each other and the town's traffic, and are never far away: whoever's well ahead of you eases off and whoever's well behind hurries up
export const RIVALS = { most: 5, top: 34, grip: 12, brake: 11, go: 8.5, skill: [1, 0.95, 0.9, 0.86, 0.82], ahead: 0.36, behind: 0.14, near: 25, over: 260, lane: 3.4 };  // (m/s, m/s²; skill: how much of that each one manages; ahead, behind: the most they ease off or hurry, from near to over metres away; lane: as far as they go to a side)
const NAMES = ["Dex", "Nell", "Kev", "Marnie", "Otis", "Zara", "Wes", "Indi", "Mick"], PAINT = ["2f80ed", "e63972", "27ae60", "d9793a", "8e44ad"], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// how fast each bit of the lap can be taken, every 4 m: as the bend lets it, and slow enough to have braked for the next one
export function paceOf({ L, headAt }) { const n = Math.ceil(L / 4), v = new Float32Array(n); for (let i = 0; i < n; i++) { const s = i * 4, bend = Math.abs(wrap(headAt(s + 9) - headAt(s - 9))); v[i] = clamp(Math.sqrt(RIVALS.grip * 18 / Math.max(bend, 1e-3)), 8, RIVALS.top); }
  for (let r = 0; r < 2; r++) for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % n] ** 2 + 2 * RIVALS.brake * 4)); return s => v[((Math.floor(s / 4) % n) + n) % n]; }

// L: how long a lap is (m). at(s), headAt(s): where the lap is s metres round, and which way it goes there. tot: the whole race (m). n: how many. still: what's parked along the way, [{ x, z }]. rnd: for tests
export function newRivals({ L, at, headAt, tot, n, still = [], rnd = Math.random }) {
  const pace = paceOf({ L, headAt }), pool = NAMES.slice().sort(() => rnd() - 0.5), list = [];
  for (let i = 0; i < Math.min(n, RIVALS.most); i++) list.push({ id: `*r${i}`, name: pool[i], s: -10 - (i >> 1) * 7, u: i & 1 ? -1.7 : 1.7, lane: (i % 3 - 1) * 1.5, k: RIVALS.skill[i], v: 0, kind: `car~${i % 3}${PAINT[i]}g`, hit: null, slow: 0, fast: 0, next: 0, h: null });
  // (the line's own corners are sharp: the middle of a few points either side is the way a car would take them)
  const spot = s => { let x = 0, z = 0; for (const d of [-8, -4, 0, 4, 8]) { const p = at(s + d); x += p.x / 5; z += p.z / 5; } return { x, z }; };
  const place = B => { const p = spot(B.s), a = spot(B.s - 1.5), b = spot(B.s + 1.5), h = Math.atan2(b.x - a.x, b.z - a.z); return { x: p.x + Math.cos(h) * B.u, z: p.z - Math.sin(h) * B.u, h }; };
  // me: { go, m, x, z, v }: whether it's started, how far you've come, where you are and how fast. cars: the town's traffic
  const step = (dt, now, me, cars = []) => list.map(B => { const q = place(B), fx = Math.sin(q.h), fz = Math.cos(q.h), gap = B.s - me.m, hit = B.hit && now < B.hit.til ? B.hit : (B.hit = null); let want = 0, u = B.lane;
    if (me.go) { if (!B.next) B.next = now + 12000 + rnd() * 15000; if (now > B.next) { B.next = now + 18000 + rnd() * 17000; if (gap < 10 && B.s < tot) B.fast = now + 2500; }  // (a boost of its own, now and then, if you're in front)
      const far = clamp((Math.abs(gap) - RIVALS.near) / RIVALS.over, 0, 1), band = gap > 0 ? 1 - RIVALS.ahead * far : 1 + RIVALS.behind * far; want = hit ? 0 : pace(B.s + B.v * 0.12) * B.k * band * (now < B.fast ? 1.22 : 1) * (now < B.slow ? 0.55 : 1); if (B.s >= tot) want = Math.min(want, Math.max(0, tot + 46 + list.indexOf(B) * 9 - B.s) * 0.5); }  // (over the line it pulls up)
    // something in the way: round it, on the side there's more room. No room, and it sits behind it
    const dodge = (x, z, v, wide) => { const dx = x - q.x, dz = z - q.z, on = dx * fx + dz * fz, off = dx * fz - dz * fx; if (on < -5 || on > 9 + B.v * 0.45 || Math.abs(off) > wide) return; const it = B.u + off, side = it > 0.2 ? -1 : it < -0.2 ? 1 : B.u >= it ? 1 : -1; u = clamp(it + side * 2.7, -RIVALS.lane, RIVALS.lane); if (on > 3 && on < 10 && Math.abs(u - it) < 2.2) want = Math.min(want, Math.max(0, v)); };
    if (me.go) dodge(me.x, me.z, me.v, 2.3); for (const o of list) if (o !== B && Math.abs(o.s - B.s) < 14 && o.s >= B.s) { const p = place(o); dodge(p.x, p.z, o.v, 2.2); } for (const c of cars) if (Math.abs(c.x - q.x) < 26 && Math.abs(c.z - q.z) < 26) dodge(c.x, c.z, 6, 2.3); for (const c of still) if (Math.abs(c.x - q.x) < 26 && Math.abs(c.z - q.z) < 26) dodge(c.x, c.z, 6, 2.4);  // (the last has the say: what can't move)
    B.v += clamp(want - B.v, -(hit ? 30 : 14) * dt, RIVALS.go * (now < B.fast ? 1.6 : 1) * dt); B.v = Math.max(0, B.v); B.s += B.v * dt; if (B.v > 1) B.u += clamp(u - B.u, -4.5 * dt, 4.5 * dt);
    const p = place(B), g = hit ? clamp((now - hit.t0) / (hit.til - hit.t0), 0, 1) : 0, lean = clamp((B.h == null ? 0 : wrap(p.h - B.h)) / Math.max(dt, 1e-3) * 0.04, -0.07, 0.07); B.h = p.h; B.x = p.x; B.z = p.z;
    return { id: B.id, name: B.name, s: B.s, x: p.x, z: p.z, h: p.h + (hit ? Math.PI * 2 * hit.turns * g * g * (3 - 2 * g) : 0), up: hit?.lift ? hit.lift * Math.sin(Math.PI * g) : 0, r: lean, k: B.kind }; });
  // a power-up of yours gets one: true, as it does
  const strike = (id, what, now) => { const B = list.find(q => q.id === id); if (!B) return false; if (what === "storm") B.slow = now + 5000; else if (what === "maghelp") B.fast = now + 4250; else { const ms = what === "joke" ? 1500 : what === "ibis" ? 2600 : what === "magpie" ? 1100 : 2000; B.hit = { t0: now, til: now + ms, turns: what === "maghind" ? 3 : what === "emp" ? 2 : 1, lift: what === "maghind" ? 3.4 : 0 }; } return true; };
  return { list, step, strike, place, pace };
}
