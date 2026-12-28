// A bot to play Escape Artist with when there's no one about (Ash, 27 December 2026: "Add in a bot into Inverloch 3d that I can test the tag game with").
//
// Since that night there's the escape artist and the police (Ash: "there should be the escapee and the police, start in cars, the escape artist starts on foot"): one that's the police has a police car of its
// own, calls in a plane when the escape artist takes off, and is brought back in when it's left behind ("With bots sometimes they fall behind, if they drop out of 200m away. Teleport them within 100m").
//
// It's one more player, played by the phone of whoever added it: escape-artist.mjs gives it a game of its own, so it's caught, stunned and timed by the same rules as anyone, and
// townPeers draws it with the other players. What's here is only how it gets about: after whoever has it, away from whoever's after it, round what's in the way, and into a parked
// car when they're in something. What stops it is what stops you: that's W, which the town gives it, so tools/test-inverloch-escape-bot.mjs can run it round a made-up one.
//
// W.open(x, z, r): whether there's r m of room there all round, on land. W.slide(p, x, z): p, the step it's just taken from x, z, stopped or turned along by a wall as yours is.
// W.fits(x, z, h, x2, z2, h2): whether a car gets from one to the other. W.y(x, z): the ground. W.car(x, z, r, not): the nearest parked car it could take within r m, { x, z, h }, but for
// the one at not. W.near(x, z, u, w): room for a car on a road 60 to 95 m from there, behind someone going u, w, { x, z, h }. W.wet(x, z): whether it's water a car would be a boat on. It only goes in after someone who's out there. W.beside(x, z, h): room for one a few steps off

// run: m/s, what the Move stick gives you. flee: how much of that it manages when it's you after it, so it does get caught. see: how many seconds behind it sees you, as a person would be,
// so it can be dodged. roam: how far from the start it keeps when it's running away (m), on foot and in a car. car: how far it'll go for one (m). top: its car's top speed, 120 km/h, as
// yours without the Boost. fly: its plane's, 223 km/h, as yours. lost: how far behind is left behind (m). call: how far behind you its plane comes in (m), and back: when it's been left behind. radio: how long before its plane comes (s). give: how long it has from the off to get within lost of them by itself: the escape artist can start further off than that (s).
// road: the most it drives at with nothing ahead, less its handicap (m/s). It was how far it could see to stop in, which came to this whatever its handicap, so the first three steps of one did nothing in a car till 28 December 2026 (Ash: "Does handicap on bots work?")
// quick: how many times as fast it does everything, and how much when it's the police and further off than far (m): Ash, that night, "Bots need to be about 25% faster. Or 50% faster if more than 100m away". Then 5% off both, 28 December 2026: "Decrease bot speed by 5%", and another 5% an hour later: "Decrease their standard speed by 5% default to 0 handicap", and 2% that afternoon: "Decrease bot speed by 2%". And 5% that night: "Make bots 5% slower".
// high: how far off the ground it flies at most (m), as everyone does in a game (RULES.high).
// (How often it dodges when somebody comes at it, and how much slower an easy or a medium one is, are LEVELS in escape-artist.mjs)
// balk: how long it'll sit in its car getting no nearer to someone on foot before it gets out after them (s)
export const BOT = { run: 11, flee: 0.92, see: 0.25, roam: [110, 260], car: 90, top: 120 / 3.6, road: 28.1, fly: 223 / 3.6, lost: 200, call: 170, back: 95, radio: 4, give: 15, balk: 3, quick: [1.052, 1.266], far: 100, high: 200 };
// what the others see it in: its police car (lights and siren going) and the police's plane, which is a red one once it's the escape artist's. The g's for the game: it isn't one of the town's (townPeers)
export const COP = "police~gls", JET = "plane~g", PLAIN = "plane~rg", CHOP = "heli~g", SEA = "policeboat~gls", BOAT = "runabout~g";  // (and the helicopter the escape artist has for the final minute; and what its car is on the water, the police's or not)

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), FOOT = 0.45, WIDE = 1.8, SQUEEZE = 1.35;  // (how much room it wants each side of it: on foot, in a car, and in one when there's no wider way)

// room all the way along a straight line, but for the last `short` m of it
export const clearWay = (open, ax, az, bx, bz, r, short = 0) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (r * 0.9)); for (let i = 1; i <= n && d * i / n <= d - short; i++) if (!open(ax + (bx - ax) * i / n, az + (bz - az) * i / n, r)) return false; return true; };

// The way from a to b round what's between them, over a square of 128 by 128 cells with a in the middle: the usual best-first search (A*), a little greedy, so it's quick rather than the
// very shortest. It gives back something to call with how many more spots to look at: null till it's done, then { way: [[x, z], ...], there: whether it gets all the way, near: how far short
// it stops (m) }. So a long way round is found over a second or two, a little a frame, and no frame's held up. most: how many cells before it gives up. M: its workings (mem)
const SIDE = 128, HALF = 64, STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
export const mem = () => ({ cost: new Float32Array(SIDE * SIDE), from: new Int16Array(SIDE * SIDE), is: new Uint8Array(SIDE * SIDE), key: new Float32Array(40000), val: new Int16Array(40000) });
export function search(M, open, ax, az, bx, bz, r, cell = 1, most = 1e9) {
  const { cost, from, is, key, val } = M, d = Math.hypot(bx - ax, bz - az), lim = (HALF - 3) * cell, k = d > lim ? lim / d : 1, gi = Math.round((bx - ax) * k / cell) + HALF, gj = Math.round((bz - az) * k / cell) + HALF, s = HALF * SIDE + HALF; let n = 0, looks = 0, done = 0;
  const X = c => ax + (c % SIDE - HALF) * cell, Z = c => az + ((c / SIDE | 0) - HALF) * cell, left = c => { const i = Math.abs(c % SIDE - gi), j = Math.abs((c / SIDE | 0) - gj); return Math.max(i, j) + 0.4142 * Math.min(i, j); };
  const room = c => is[c] || (looks++, is[c] = open(X(c), Z(c), r) ? 1 : 2); cost.fill(Infinity); is.fill(0);  // (is: 1 there's room, 2 there isn't, 3 been through)
  const push = (c, q) => { if (n >= key.length) return; let i = n++; for (; i > 0;) { const p = (i - 1) >> 1; if (key[p] <= q) break; key[i] = key[p]; val[i] = val[p]; i = p; } key[i] = q; val[i] = c; };
  const pop = () => { const c = val[0], q = key[--n], v = val[n]; let i = 0; for (;;) { let e = 2 * i + 1; if (e >= n) break; if (e + 1 < n && key[e + 1] < key[e]) e++; if (key[e] >= q) break; key[i] = key[e]; val[i] = val[e]; i = e; } key[i] = q; val[i] = v; return c; };
  // (and from one cell to the next: a fence is thin enough to stand between two of them without touching either)
  const step = (c, e, w) => { const m = Math.ceil(w * cell / (r * 1.6)), x = X(c), z = Z(c), u = X(e) - x, v = Z(e) - z; for (let i = 1; i < m; i++) { looks++; if (!open(x + u * i / m, z + v * i / m, r)) return false; } return true; };
  let best = s, near = left(s); cost[s] = 0; push(s, 0); const say = there => { const way = []; for (let c = best; c !== s; c = from[c]) way.push([X(c), Z(c)]); return { way: way.reverse(), there, near: near * cell }; };
  return more => { for (looks = 0; n && looks < more && done < most;) { const c = pop(); if (is[c] === 3) continue; is[c] = 3; done++; const l = left(c); if (l < near) { near = l; best = c; }
      if (l < 1.6 && (k < 1 || clearWay(open, X(c), Z(c), bx, bz, r * 0.7, 1.3))) { best = c; return say(true); }  // (next to it, and not with a wall in between)
      const i = c % SIDE, j = c / SIDE | 0; for (const [u, v, w] of STEPS) { const a = i + u, b = j + v, e = b * SIDE + a; if (a < 1 || b < 1 || a > SIDE - 2 || b > SIDE - 2 || room(e) > 1 || (u && v && (room(j * SIDE + a) === 2 || room(b * SIDE + i) === 2))) continue;
        const g = cost[c] + w; if (g < cost[e] - 1e-4 && step(c, e, w)) { cost[e] = g; from[e] = c; push(e, g + left(e) * 1.2); } } }
    return n && done < most ? null : say(false); }; }

// at: where it starts, { x, z, h }. k: how fast it is, 1 being as fast as you (its handicap), and grip: how well it turns and pulls away. car: what it says it's in when it's in one ("car~m", as you would). lane: how far to one side
// of you it comes from (m), so two of them don't run as one. look: what it wears, on the end of "walk". own: what its own car is while it's the escape artist, and police while it isn't. seat: it starts in it. spurt: how much it gets of the extra speed from further off than far, 0 to 1
// step(dt, t, { still, hit, after, from, ride, cop }): dt in seconds, t in ms. still: it can't move (hit: it's been caught). after: who it's chasing, or from: who's chasing it, each { k, x, y, z, up }
// under an id (up: they're flying). go: how quick it is just now, 1 as usual. heli: the final minute: if it's the escape artist, it's up in a helicopter. ride: whether they're in something, which it then wants to be too. cop: whether it's the police. B.lot: where it's left its own car, while it's out of it
export function newBot({ W, at, k = 1, grip = k, car = "car~m", own = "", seat = false, lane = 0, look = "", spurt = 1, rnd = Math.random }) {
  const B = { k: "walk" + look, x: at.x, y: W.y(at.x, at.z), z: at.z, h: at.h || 0, p: 0, r: 0, v: 0, mode: "foot", lot: null, turns: 0 }, home = { x: at.x, z: at.z }, saw = new Map();
  let cop = seat, pace = 1, chop = false, mine = false, sea = false, best = 1e9, bestAt = 0, farAway = 0, begun = 0, upAt = 0, downAt = 0, alone = 0, wide = false, vy = 0, pad = null, runAt = 0, cap = 1e9;  // (mine: it's in its own car. best: the nearest it's got to someone on foot, in this car)
  let vx = 0, vz = 0, way = null, wi = 0, wayFor = null, wayTil = 0, plan = null, pi = 0, planFor = null, job = null, farAt = 0, fine = false, M = null, lookAt = 0, goal = null, goalTil = 0, dodge = null, dodgeAt = 0, want = null, carAt = 0, toTil = 0, inAt = 0, back = 0, backs = 0, slow = 0, off = 0, jam = null, jamTil = 0, was = null, turnBack = 1;  // (jam: where it gave up on a car. It doesn't get back in that one)
  const inCar = () => B.mode === "car" || B.mode === "stop", room = () => inCar() ? (fine ? SQUEEZE : WIDE) : FOOT, away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // (somewhere its car's been jammed, it keeps the car out of for the next 20 seconds: a gap can be wide enough for it and still have no room to turn in)
  let bad = []; const open = (x, z, r) => W.open(x, z, r) && !(r > 1 && bad.length && bad.some(q => Math.hypot(x - q.x, z - q.z) < 2.6));

  // where it thinks someone is: where they were a quarter of a second ago, and carrying on as they were then
  const seen = (id, q, t) => { let L = saw.get(id); if (!L || away(L[L.length - 1], q) > 40) saw.set(id, L = [{ t: t - 1, x: q.x, z: q.z }]); if (t - L[L.length - 1].t > 45) L.push({ t, x: q.x, z: q.z }); while (L.length > 2 && L[1].t < t - BOT.see * 1000) L.shift();
    const a = L[0], b = L[1] || q, s = Math.max(0.045, ((b.t ?? t) - a.t) / 1000), u = (b.x - a.x) / s, w = (b.z - a.z) / s; return { x: a.x + u * (t - a.t) / 1000, z: a.z + w * (t - a.t) / 1000, u, w, d: Math.hypot(q.x - B.x, q.z - B.z) }; };

  // the next spot to make for on the way to x, z: straight there if it can, or round what's in the way, cutting the corners it can see past. It looks three or four times a second for whether
  // it's straight there, and works out a way round a little a frame (a job: 350 spots). First a short one. If there isn't (a fence with its gate a street away), a longer one, heading for the
  // nearest it can get meanwhile, and what comes of that is its plan. Two metres at a time, for how far that gets, then one, for the gaps it misses (between the trees in The Glade)
  const by = (x, z, t, short) => { const r = room(), c = inCar(), to = [x, z], see = (p, q = 0) => clearWay(open, B.x, B.z, p[0], p[1], r, q), moved = p => Math.hypot(p[0] - x, p[1] - z), look = (k, p, cell, most) => { job = { k, at: to, go: search(M ||= mem(), open, B.x, B.z, p[0], p[1], r, cell, most) }; };
    if (t >= lookAt) { lookAt = t + 260 + rnd() * 90; if (bad.length) bad = bad.filter(q => q.til > t); if (see(to, short)) way = plan = job = null;
      else { if (plan) { for (let i = 0; i < 6 && pi < plan.length - 1 && (Math.hypot(plan[pi][0] - B.x, plan[pi][1] - B.z) < (c ? 8 : 4) || see(plan[pi + 1])); i++) pi++; if (see(plan[pi])) { way = [plan[pi]]; wi = 0; if (job?.k === "on") job = null; } else if (!job) look("on", plan[pi], c ? 2.5 : 1, 500); }
        if (!job && (t > wayTil || (!plan && (!way || moved(wayFor) > 5)))) look("near", to, c ? 2.5 : 1, 700); } }
    if (job) { const q = job.go(350); if (q) { const { k, at } = job; job = null; if (k === "far") { if (q.there) { plan = q.way; pi = 0; planFor = at; lookAt = 0; } else { plan = null; fine = !fine; farAt = t + (fine ? 0 : 4000); } }
        else if (k === "on") { if (q.there) { way = q.way; wi = 0; } else plan = null; }
        else { wayTil = t + 1100 + rnd() * 300; if (q.there || !plan) { way = q.way; wi = 0; wayFor = at; } if (q.there) plan = null; else if (t > farAt && (!plan || moved(planFor) > (c ? 25 : 12))) look("far", to, (c ? 4 : 2) / (fine ? 2 : 1), 10000); } } }
    if (!way?.length) return job ? [B.x, B.z] : to; for (let i = 0; i < 4 && wi < way.length - 1 && see(way[wi + 1]); i++) wi++; if (wi < way.length - 1 && Math.hypot(way[wi][0] - B.x, way[wi][1] - B.z) < (c ? 4 : 0.7)) wi++; return way[wi]; };
  const forget = () => { way = plan = job = null; lookAt = goalTil = wayTil = farAt = 0; fine = false; };

  // ---- running away: somewhere it can get straight to, that whoever's after it is furthest from by the time it's there. Not a dead end if there's anywhere else, and not off across town
  const roomy = (x, z, r, m) => { let n = 0; for (let i = 0; i < 8; i++) if (clearWay(open, x, z, x + Math.sin(i * Math.PI / 4) * m, z + Math.cos(i * Math.PI / 4) * m, r)) n++; return n; };
  const somewhere = foes => { const c = inCar(), r = room(), roam = BOT.roam[c ? 1 : 0], L = []; for (const R of c ? [18, 36, 62] : [7, 14, 26]) for (let i = 0; i < 16; i++) { const a = (i + rnd() * 0.7) * Math.PI / 8, x = B.x + Math.sin(a) * R, z = B.z + Math.cos(a) * R;
        let s = 60; for (const f of foes) s = Math.min(s, Math.hypot(x - f.x, z - f.z) - R); const out = Math.max(0, Math.hypot(x - home.x, z - home.z) - roam); L.push([s - out * out * 0.008 - Math.abs(wrap(a - B.h)) * (c ? 5 : B.v > 2 ? 0.8 : 0) + R * 0.05, x, z]); }
    L.sort((a, b) => b[0] - a[0]); let any = null, looks = 0; for (const [, x, z] of L) { if (!clearWay(open, B.x, B.z, x, z, r)) continue; any ||= [x, z]; if (roomy(x, z, r, c ? 12 : 5) > 2) return [x, z]; if (++looks > 5) break; } return any; };

  // ---- on foot: up to speed and round corners about as quickly as you are
  // (quicker: more time goes by for it than for you, in steps no longer than they were, so it takes the same corners and stops at the same walls)
  const quick = go => (dt, ...a) => { const n = Math.max(1, Math.ceil(dt * pace / 0.045)); for (let i = 0; i < n; i++) go(dt * pace / n, ...a); };
  const run = quick((dt, x, z, speed) => { const dx = x - B.x, dz = z - B.z, d = Math.hypot(dx, dz) || 1, s = Math.min(speed, d / Math.max(dt, 0.02)), e = Math.min(1, dt * 8), ox = B.x, oz = B.z; vx += (dx / d * s - vx) * e; vz += (dz / d * s - vz) * e;
    B.x += vx * dt; B.z += vz * dt; W.slide(B, ox, oz); const gx = B.x - ox, gz = B.z - oz, went = Math.hypot(gx, gz); if (went > 0.004) B.h = wrap(B.h + wrap(Math.atan2(gx, gz) - B.h) * Math.min(1, dt * 11)); B.v = dt ? went / dt : 0; B.y = W.y(B.x, B.z); });

  // ---- in a car: it turns and brakes as yours does (townCar), and picks up speed a bit quicker, as it's no Boost. It slows for a bend or a wall ahead, scrapes along what it clips, and backs
  // up when it's stuck
  const drive = quick((dt, t, x, z, most) => { const top = BOT.top * k, s = Math.abs(B.v), lock = 0.55 / (1 + (s / (8 * grip)) ** 2 * 1.2), most2 = s / 2.6 * Math.tan(lock) * 2, a = wrap(Math.atan2(x - B.x, z - B.z) - B.h), rev = t < back;
    let clear = 2, wall = false; for (const look = 6 + s * 1.3; clear < look; clear += 1.4) if (!W.open(B.x + Math.sin(B.h) * clear, B.z + Math.cos(B.h) * clear, 1)) { wall = true; break; }
    const aim = rev ? -6 : Math.min(most, top * (Math.abs(a) > 0.35 ? Math.max(0.2, 1 - Math.abs(a) / 2) : 1), BOT.road * k, wall ? Math.sqrt(18 * Math.max(0, clear - 3.4)) + 1.5 : 1e9); B.v += B.v < aim ? Math.min(aim - B.v, (B.v < 0 ? 11 : 7 * grip * (1 - Math.max(0, B.v) / (top * 1.05))) * dt) : -Math.min(B.v - aim, (B.v > 0 ? 13 : 5) * dt);
    const h = B.h + (rev ? turnBack * Math.min(1.2, most2) : clamp(a * 3.4, -most2, most2) * Math.sign(B.v || 1)) * dt, L = B.v * dt; let on = false; for (const g of [0, 0.26, -0.26, 0.52, -0.52, 0.79, -0.79]) { const nx = B.x + Math.sin(h + g) * L * Math.cos(g), nz = B.z + Math.cos(h + g) * L * Math.cos(g);
      for (const nh of g ? [h + g * 0.1, B.h] : [h]) if (W.fits(B.x, B.z, B.h, nx, nz, nh)) { B.x = nx; B.z = nz; B.h = wrap(nh); if (g) B.v *= 0.95; on = true; break; } if (on) break; } if (!on) B.v *= -0.2;
    slow = !rev && most > 3 && Math.abs(B.v) < 1.2 ? slow + dt : 0; if (slow > 0.8) { slow = 0; if (t - back > 7000) backs = 0; bad.push({ x: B.x + Math.sin(B.h) * 3.4, z: B.z + Math.cos(B.h) * 3.4, til: t + 20000 }); back = t + 900; turnBack = rnd() < 0.5 ? -1 : 1; forget(); if (++backs > 3) { backs = 0; off = t + 5000; jam = { x: B.x, z: B.z }; jamTil = t + 90000; B.mode = "stop"; } } sit(); const w = !!W.wet?.(B.x, B.z); if (w !== sea) { sea = w; paint(); } });
  const sit = () => { const s = Math.sin(B.h), c = Math.cos(B.h), f = W.y(B.x + s * 2.1, B.z + c * 2.1), b = W.y(B.x - s * 2.1, B.z - c * 2.1), r = W.y(B.x - c * 0.9, B.z + s * 0.9), l = W.y(B.x + c * 0.9, B.z - s * 0.9); B.y = (f + b + r + l) / 4 + 0.05; B.p = Math.atan2(f - b, 4.2); B.r = Math.atan2(l - r, 1.8); };
  // out of it, on to whichever side there's room (or the back, or the front), and it's left there
  const out = () => { if (mine) { B.lot = { x: B.x, y: B.y, z: B.z, h: B.h, p: B.p, r: B.r }; mine = false; } for (const [u, v] of [[1.9, 0], [-1.9, 0], [0, -3.3], [0, 3.3], [2.8, 0], [-2.8, 0]]) { const x = B.x + Math.cos(B.h) * u + Math.sin(B.h) * v, z = B.z - Math.sin(B.h) * u + Math.cos(B.h) * v; if (W.open(x, z, 0.35) && clearWay(W.open, B.x, B.z, x, z, 0.2)) { B.x = x; B.z = z; break; } }
    B.k = "walk" + look; B.mode = "foot"; B.p = B.r = B.v = vx = vz = 0; B.y = W.y(B.x, B.z); forget(); };

  // ---- its own car: into it, where it's put. (An ordinary one while it's the escape artist, a police car while it isn't)
  const paint = () => { if (B.mode === "air" || B.mode === "run") B.k = cop ? JET : chop ? CHOP : PLAIN; else if (mine && inCar()) B.k = sea ? (cop ? SEA : BOAT) : cop ? COP : own; };
  const into = (s, v = 0) => { Object.assign(B, { x: s.x, z: s.z, h: s.h, v, mode: "car", lot: null }); mine = true; sea = !!W.wet?.(s.x, s.z); vx = vz = vy = 0; back = backs = slow = inAt = 0; best = 1e9; farAway = downAt = 0; dodge = want = pad = null; saw.clear(); forget(); sit(); paint(); };
  if (seat) into(at);

  // ---- in its plane: it banks round towards x, y, z about as quickly as yours does, and never lower than the roofs unless low says so. Too close and off to one side, it goes on by and comes round again
  const fly = quick((dt, x, y, z, most, low = 9) => { const d = Math.hypot(x - B.x, z - B.z), a = wrap(Math.atan2(x - B.x, z - B.z) - B.h); if (d > 170 || Math.abs(a) < 0.5) wide = false; else if (d < 110 && Math.abs(a) > 1) wide = true;
    const turn = wide ? 0 : clamp(a * 1.9, -0.95, 0.95) * grip; B.h = wrap(B.h + turn * dt); B.r += (-turn * 0.9 - B.r) * Math.min(1, dt * 3.4); B.v += clamp(most - B.v, -10 * dt, 9 * dt); vy += (clamp((y - B.y) * 0.9, -24, 17) - vy) * Math.min(1, dt * 2.4);
    B.x += Math.sin(B.h) * B.v * dt; B.z += Math.cos(B.h) * B.v * dt; if (cap < 99) cap += dt * 9; const floor = W.y(B.x, B.z) + Math.min(low, cap); B.y = Math.max(Math.min(B.y + vy * dt, W.y(B.x, B.z) + BOT.high), floor); if (B.y === floor && vy < 0) vy = 0; B.p = Math.atan2(vy, Math.max(10, B.v)); });
  // up into it, behind whoever's flying (and off to its own side: two of them don't come out of the same spot)
  const lift = (q, back = BOT.back) => { const u = Math.hypot(q.u, q.w) > 3 ? Math.atan2(q.u, q.w) : q.at.h || 0, x = q.at.x - Math.sin(u) * back + Math.cos(u) * lane * 9, z = q.at.z - Math.cos(u) * back - Math.sin(u) * lane * 9; if (mine && inCar()) B.lot = { x: B.x, y: B.y, z: B.z, h: B.h, p: B.p, r: B.r }; mine = false;
    Object.assign(B, { mode: "air", x, z, y: Math.max(q.at.y + 8, W.y(x, z) + 30), h: Math.atan2(q.at.x - x, q.at.z - z), v: BOT.fly * k * 0.8, p: 0, r: 0 }); vy = 0; wide = false; farAway = downAt = 0; saw.clear(); forget(); paint(); };

  // the final minute: at the end of a clear run in its plane, and off down it. It's as quick off the ground as you are: half as hard again for the first three seconds, and up at 94 km/h. (cap: how far off the ground it's kept, just after)
  B.runway = (s, t) => { if (mine && inCar()) B.lot = { x: B.x, y: B.y, z: B.z, h: B.h, p: B.p, r: B.r }; mine = chop = false; Object.assign(B, { mode: "run", x: s.x, y: W.y(s.x, s.z), z: s.z, h: s.h, v: 0, p: 0, r: 0 }); vy = 0; wide = false; farAway = downAt = upAt = 0; begun = runAt = t; pad = want = null; saw.clear(); forget(); paint(); };
  // going nowhere on foot for most of a second: a step to one side, wherever there's room for one, and never to the other side of a wall
  const stuck = (t, trying) => { if (!was || !trying || t - was.t > 1500) { was = { t, x: B.x, z: B.z }; return; } if (t - was.t < 700) return; const still = Math.hypot(B.x - was.x, B.z - was.z) < 0.6; was = { t, x: B.x, z: B.z }; if (!still || job) return; lookAt = goalTil = wayTil = 0; const a0 = rnd() * 6.28;
    for (const d of [0.8, 1.4, 2.4]) for (let i = 0; i < 8; i++) { const x = B.x + Math.sin(a0 + i * 0.785) * d, z = B.z + Math.cos(a0 + i * 0.785) * d; if (W.open(x, z, FOOT) && clearWay(W.open, B.x, B.z, x, z, 0.2)) { B.x = x; B.z = z; vx = vz = 0; return; } } };

  B.step = (dt, t, { still = false, hit = false, after = null, from = null, ride = false, cop: now = cop, go = 1, heli = false, duck = true } = {}) => { dt = clamp(dt, 0, 0.1);
    // it's just been caught, or it's just caught someone. Its own car changes with it, and if it's on foot with none about, there's one beside it. Caught in a car it took, that's its police car now
    if (now !== cop) { cop = now; Object.assign(home, { x: B.x, z: B.z }); best = 1e9; farAway = 0; alone = t; pad = null; if (cop && !inCar() && B.mode !== "air" && B.mode !== "run" && !(B.lot && away(B, B.lot) < 40)) B.lot = W.beside?.(B.x, B.z, B.h) || B.lot; if (cop && own && inCar()) { mine = true; B.lot = null; } paint(); }
    if (still && B.mode === "air") { if (hit) B.r = wrap(B.r + dt * Math.PI * 2); B.x += Math.sin(B.h) * B.v * dt; B.z += Math.cos(B.h) * B.v * dt; B.y = Math.max(B.y, W.y(B.x, B.z) + 9); saw.clear(); return B; }  // (caught up there: it rolls over once a second and flies on, as yours does)
    if (still) { vx = vz = B.v = 0; was = null; dodge = null; forget(); if (hit) B.h = wrap(B.h + dt * Math.PI * 2); if (inCar()) sit(); else B.y = W.y(B.x, B.z); return B; }  // (someone's been caught: it spins, once a second, as you do)
    const look2 = L => Object.entries(L || {}).filter(([, q]) => q).map(([id, q]) => Object.assign(seen(id, q, t), { at: q, up: !!q.up })), foes = look2(from).sort((a, b) => a.d - b.d), prey = look2(after)[0]; pace = (BOT.quick[0] + (cop && prey && prey.d > BOT.far ? BOT.quick[1] - BOT.quick[0] : 0) * spurt) * go;
    if (B.mode === "run") { if (t - runAt > 700) { const L = dt * k; B.v += (t - runAt < 3700 ? 13.5 : 9) * (1 - B.v / BOT.fly) * L; B.x += Math.sin(B.h) * B.v * dt; B.z += Math.cos(B.h) * B.v * dt; } B.y = W.y(B.x, B.z); if (B.v > 26.1) { B.mode = "air"; vy = 3; cap = 0.2; alone = t; } return B; }
    if (heli && !cop && B.mode !== "air") { if (mine && inCar()) B.lot = { x: B.x, y: B.y, z: B.z, h: B.h, p: B.p, r: B.r }; mine = false; chop = true; Object.assign(B, { mode: "air", y: W.y(B.x, B.z) + 35, v: 20, p: 0, r: 0 }); alone = t; pad = null; forget(); paint(); } if (cop) chop = false;
    if (cop && prey) { const P = prey.at; begun ||= t; if (prey.d <= BOT.lost) begun = -1e9; upAt = prey.up ? upAt || t : 0; farAway = prey.d > BOT.lost && t - begun > BOT.give * 1000 ? farAway || t : 0;
      // they've taken off: so does it, once its plane's come
      if (prey.up && B.mode !== "air" && t - upAt > BOT.radio * 1000) lift(prey, BOT.call);
      // left behind for most of a second: within 100 m of them again, in its car on a road, or in the air behind them
      else if (farAway && t - farAway > 700) { if (B.mode === "air" && prey.up) lift(prey); else if (!prey.up && !heli) { const s = W.near?.(P.x, P.z, prey.u, prey.w); if (s) into(s, BOT.top * k * 0.5); else farAway = t + 1500; } }
      // they've come down: so does it, into its car again somewhere near them
      if (B.mode === "air" && !prey.up && !heli) { downAt ||= t; if (t - downAt > 1500) { const s = W.near?.(P.x, P.z, prey.u, prey.w); if (s) into(s, BOT.top * k * 0.5); else downAt = t; } } else downAt = 0; }
    if (B.mode === "air") {
      if (prey) { const P = prey.at, lead = Math.min(2.2, prey.d / Math.max(20, B.v * pace)) * 0.8; fly(dt, prey.x + prey.u * lead, P.y + (prey.up ? 0 : 40), prey.z + prey.w * lead, BOT.fly * k, prey.up ? 5 : 30); return B; }
      // the escape artist, up here: away from whoever's flying after it, weaving. With nobody up here for nine seconds, it comes down on a road and drives off
      const f = foes.find(f => f.up); if (f || !alone || heli) alone = t;
      if (t - alone > 9000) { pad ||= W.near?.(B.x, B.z, -Math.sin(B.h), -Math.cos(B.h)) || null; if (pad) { const d = Math.hypot(pad.x - B.x, pad.z - B.z); if (d < 22) { into(pad, 12); return B; } fly(dt, pad.x, W.y(pad.x, pad.z) + 4 + d * 0.3, pad.z, BOT.fly * k * 0.55, 5); wide = wide && d > 40; return B; } alone = t; }
      const out = Math.hypot(B.x - home.x, B.z - home.z), a = out > 700 ? Math.atan2(home.x - B.x, home.z - B.z) : f ? Math.atan2(B.x - f.x, B.z - f.z) + Math.sin(t / 1900) * 0.7 : B.h + 0.5;
      fly(dt, B.x + Math.sin(a) * 300, W.y(B.x, B.z) + 55 + Math.sin(t / 3100) * 15, B.z + Math.cos(a) * 300, BOT.fly * k * BOT.flee * 0.9, 25); return B; }
    // the police, after someone on foot: it stays in its car, and runs them down if it can. No nearer for a few seconds (they're over a fence, or round and round a tree), it gets out after them, and it wants
    // its car back once they're well away
    if (cop && prey && !ride && own) { const c = inCar(); if (!c || prey.d < best - 1) { best = c ? prey.d : 1e9; bestAt = t; } ride = c ? prey.d > 40 || t - bestAt < BOT.balk * 1000 : prey.d > 45; }
    // a car when they're in something, and out of it when they're not. (Not if they're parked right there: it only has to touch them)
    const there = !!prey && prey.d < 16 && Math.hypot(prey.u, prey.w) < 4; if (B.mode === "foot" && ride && !there && t > off && t > carAt) { carAt = t + 1000; const L = B.lot && away(B, B.lot) < BOT.car && !(jam && t < jamTil && away(jam, B.lot) < 6) ? { ...B.lot, mine: true } : null; if (!L && cop && own) { const s = W.beside?.(B.x, B.z, B.h); if (s) B.lot = s; } want = L || (cop && own && B.lot && away(B, B.lot) < BOT.car ? { ...B.lot, mine: true } : W.car(B.x, B.z, BOT.car, t < jamTil ? jam : null));  // (the police: their own car, brought round, before anybody else's)
      if (want) { B.mode = "to"; toTil = t + 5000 + away(B, want) * 250; forget(); } }
    if (B.mode === "to" && t > toTil) { off = t + 12000; want = null; }  // (it's behind a fence somewhere: on foot, then)
    if (B.mode === "to" && (!ride || !want || there)) { B.mode = "foot"; forget(); }
    if (B.mode === "to") { const d = away(B, want); if (d > 3.3) { const [x, z] = by(want.x, want.z, t, 3); run(dt, x, z, BOT.run * k); stuck(t, true); return B; } const c = want.mine ? B.lot && want : W.car(want.x, want.z, 1); if (!c) { B.mode = "foot"; carAt = t + 400; } else { B.mode = "in"; inAt = t + 450; want = c; vx = vz = B.v = 0; } return B; }
    if (B.mode === "in") { if (t < inAt) return B; if (want.mine) { into(want); inAt = t + 250; return B; } B.mode = "car"; best = 1e9; B.k = car; mine = !!(cop && own); if (mine) paint(); /* (the police are in police cars, if they were caught with a hand on the door too) */ B.x = want.x; B.z = want.z; B.h = want.h; B.v = 0; back = backs = slow = 0; forget(); inAt = t + 250; sit(); return B; }
    if (B.mode === "car") { if (!ride) { B.mode = "stop"; carAt = t + 1500; } else if (t < inAt) return B; }
    if (B.mode === "stop") { if (Math.abs(B.v) < 1.5) { out(); return B; } drive(dt, t, B.x + Math.sin(B.h) * 20, B.z + Math.cos(B.h) * 20, 0); return B; }
    const c = inCar(), speed = (c ? BOT.top : BOT.run * (prey ? 1 : BOT.flee)) * k;
    if (prey) { const lead = Math.min(c ? 1.6 : 0.8, prey.d / (speed * pace) * 0.55), side = prey.d > 9 ? lane : 0, a = Math.atan2(prey.x - B.x, prey.z - B.z), x = prey.x + prey.u * lead + Math.cos(a) * side, z = prey.z + prey.w * lead - Math.sin(a) * side; const [gx, gz] = by(x, z, t, c ? 3 : 1.4);
      if (c) drive(dt, t, gx, gz, speed); else { run(dt, gx, gz, speed); stuck(t, prey.d > 2.5); } return B; }
    const f = foes[0]; if (!f) { if (c) drive(dt, t, B.x + Math.sin(B.h) * 9, B.z + Math.cos(B.h) * 9, 0); else run(dt, B.x, B.z, 0); return B; }
    // someone nearly on it: a sharp turn to one side, every few seconds, if it's dodging this one (duck). A straight line only puts it off. turns: how many it's done
    if (!c && !dodge && duck && f.d < 5 && t > dodgeAt) { const a = Math.atan2(B.x - f.x, B.z - f.z), g = 1.15 + rnd() * 0.75, L = rnd() < 0.5 ? [g, -g] : [-g, g]; for (const q of L) if (!dodge && clearWay(open, B.x, B.z, B.x + Math.sin(a + q) * 5, B.z + Math.cos(a + q) * 5, FOOT)) { dodge = { a: a + q, til: t + 380 + rnd() * 200 }; B.turns++; } dodgeAt = t + 2600 + rnd() * 2200; }
    if (dodge && t > dodge.til) { dodge = null; goalTil = 0; } if (dodge) { run(dt, B.x + Math.sin(dodge.a) * 6, B.z + Math.cos(dodge.a) * 6, speed); stuck(t, true); return B; }
    if (t > goalTil || (goal && Math.hypot(goal[0] - B.x, goal[1] - B.z) < (c ? 7 : 1.5))) { goal = somewhere(foes); goalTil = t + (c ? 900 : f.d < 9 ? 350 : 700); }
    const g = goal || [B.x * 2 - f.x, B.z * 2 - f.z], easy = !c && f.d > 38 ? 0.4 : c && f.d > 130 ? 0.35 : 1;  // (nobody near: it doesn't run flat out, or you'd never see it again)
    if (c) drive(dt, t, g[0], g[1], speed * easy); else { run(dt, g[0], g[1], speed * easy); stuck(t, true); } return B; };
  B.dbg = () => ({ way, wi, plan, pi, job: job?.k, goal, dodge: !!dodge, want });  // (for checking)
  return B; }
