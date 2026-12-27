// Escape Artist: chasey for two or more, five minutes long (Ash, 26 December 2026: "Setup escape artist, one player is the escape artist and must not be touched by another
// player. Favour attacker 1m. Players can use vehicles but not free mode. Add handicaps. If I touch the escape artist, I am now the escape artist. The other player is stunned
// for 2 seconds. Game lasts 5 mins. The person who was the escape artist the longest wins. Ramming a car or plane counts as a catch").
//
// The escape artist and the police (Ash, 27 December 2026: "there should be the escapee and the police, start in cars, the escape artist starts on foot. The police at the police station. The player randomly
// assigned the escape artist does not get points for the first 30 seconds. If I become the escape artist, my police vehicle turns into a normal vehicle. If the escape artist gets in a plane or helicopter,
// they are in the air -> Request air support -> Takes the officer to a newly spawned plane. The escape artist does not need an indicator to show where the police are"). Everyone but the escape artist is the
// police, so who has it says who's which, and nothing more goes between the phones than did. The car and the plane are the town's driving code's (C.cop..., townCar in app.html).
//
// There's no server, only words between the players (townPeers' "tag"), and each comes twice, a moment late, or now and then not at all. So:
//  - whoever does the touching decides it, on their own screen, where everyone else is drawn up to 0.75 s behind where they are. That's the attacker favoured, and 1 m on top;
//  - every catch is a line in a list: which one it is, who by, who from, and when. Everyone works out who has it, and for how long, from the same list in the same way (chainOf),
//    so it comes out the same on every screen whatever order the lines came in. If two touch at once, the earlier one has it;
//  - everyone says every 2 s which list they've got (its fingerprint; whoever has it sends the lot), and anyone who hears a different one sends theirs back. Lists are only ever put
//    together, never picked between, so they all end up the same however many words are lost, and so do everyone's clocks;
//  - a catch nobody answers for 7 s is taken back: that phone was cut off, and the game went on without it.
// The rules (newGame) know nothing of the screen or the town, so tools/test-inverloch-escape-artist.mjs plays whole games of them, lost messages and all.
//
// No one about? Add a bot (Ash, 27 December 2026: "Add in a bot into Inverloch 3d that I can test the tag game with"). It's one more player, with a game of its own (newGame) on the
// phone of whoever added it: what it does is in escape-bot.mjs.
import { clearWay, newBot } from "./escape-bot.mjs?v=2";

// all in seconds but reach (m), steps (how many a handicap can be) and step (how much slower each one makes you). grace: how long a new escape artist can't be caught for, so three
// chasers in a bunch don't pass it round in a blink; head: how long the first one gets to run; free: how long into the game it is before the first one, picked by chance, scores (anyone who catches them does
// from then on); wait: from Start to go; settle: for a last catch still on its way when time's up; air: how far off the ground counts as flying (m)
export const RULES = { secs: 300, stun: 2, reach: 1, grace: 1, head: 5, free: 30, wait: 7, settle: 3, steps: 8, step: 0.05, air: 5 };
// Inverloch's police station, 13 Bayview Avenue: where the police start, facing the street. The first is in the driveway, then beside the town's own police car, then along the kerb out the front (x, z, heading).
// And how far off the escape artist starts, on foot on a road (m)
export const STATION = { x: -222, z: -655, off: [95, 130], bays: [[-221.2, -649.4, -0.13], [-219.6, -657.2, -0.13], [-212, -639, 1.449], [-226, -636.8, -1.693], [-204.5, -638.1, 1.449], [-218, -635.8, -1.693], [-226, -640.8, 1.449], [-234, -637.8, -1.693]] };

// ---- how big everything is, as the others see it: boxes of half its width, its back, front, bottom and top, in metres, nose forwards. Measured off the shapes townPeers draws
const CAR = [[0.95, -2.25, 2.25, 0, 1.65]], SES = [[1.3, -3.4, 3.75, 0, 3.1]], BOAT = [[1.3, -5, 5.1, -0.6, 2.4]], PLANE = [[1.15, -4.45, 2.8, 0, 2.95], [5.8, -0.55, 0.95, 1.95, 2.2]], HELI = [[1, -5.8, 2.1, 0, 2.6]], BIRD = [[0.45, -0.4, 0.35, 0, 0.5]];
const PERSON = [[0.3, -0.3, 0.3, 0, 1.8]], RUBBER = [[0.9, -2.1, 2.05, 0, 1.6]], JETSKI = [[0.6, -1.35, 1.5, 0, 1.8]];
export const SIZE = { car: CAR, gold: CAR, hotrod: [[1.45, -2.2, 1.9, 0, 2.3]], van: [[1.2, -2.7, 2.7, 0, 2.3]], ses: SES, fire: [[1.5, -4, 3.9, 0, 3.1]], police: CAR, buggy: [[0.95, -1.55, 1.6, 0, 2.2]], bigbuggy: [[0.95, -2.05, 2.1, 0, 2.2]], rescueski: [[0.7, -1.7, 1.7, 0, 1.9]], redboat: RUBBER, orangeboat: RUBBER, moto: [[0.5, -1.2, 1.2, 0, 1.8]], bus: [[1.3, -5.55, 5.55, 0, 3.1]], plane: PLANE, goldplane: PLANE, heli: HELI, goldheli: HELI,
  possum: [[0.2, -0.6, 0.45, 0, 0.5]], pigeon: BIRD, goldpigeon: BIRD, gull: BIRD, ibis: BIRD, turkey: BIRD, drone: [[0.7, -0.7, 0.7, 0, 0.4]], roo: [[0.35, -0.9, 0.6, 0, 1.7]], dolphin: [[0.35, -1.2, 1.2, -0.3, 0.6]] };
// (what a player says they are: "car~m", "ses~b" the rescue boat, "moto~s" a motorbike and "moto~sw" the jet ski it is on the water, "walk~..." someone on foot, whatever they're wearing)
export const boxes = k => { const [a, b = ""] = String(k || "").split("~"); return a === "ses" && b.includes("b") ? BOAT : a === "moto" && b[1] === "w" ? JETSKI : SIZE[a] || PERSON; };
export const riding = k => boxes(k) !== PERSON;
const corners = (q, [w, back, front]) => { const s = Math.sin(q.h), c = Math.cos(q.h); return [[-w, back], [w, back], [w, front], [-w, front]].map(([u, v]) => [q.x + c * u + s * v, q.z - s * u + c * v]); };
const toEdge = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
// two boxes on the ground: how far apart they are, 0 if they're over one another
const apart = (A, B) => { let over = true;
  for (const P of [A, B]) for (const i of [0, 1]) { const ax = P[i + 1][0] - P[i][0], az = P[i + 1][1] - P[i][1], a = A.map(p => p[0] * ax + p[1] * az), b = B.map(p => p[0] * ax + p[1] * az); if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) over = false; }
  if (over) return 0; let d = Infinity; for (const [P, Q] of [[A, B], [B, A]]) for (const p of P) for (let i = 0; i < 4; i++) d = Math.min(d, toEdge(p, Q[i], Q[(i + 1) % 4])); return d; };
// how far apart two players are, edge to edge, in whatever they're in: { k, x, y, z, h }, with y the ground under them (or their wheels) and h the way they face
export const gap = (a, b) => { if (Math.hypot(a.x - b.x, a.z - b.z) > 20) return Infinity; let d = Infinity;
  for (const p of boxes(a.k)) for (const q of boxes(b.k)) { const up = Math.max(0, b.y + q[3] - a.y - p[4], a.y + p[3] - b.y - q[4]); if (up < d) d = Math.min(d, Math.hypot(apart(corners(a, p), corners(b, q)), up)); } return d; };
// whether two came within reach between one frame and the next, looked at every 40 cm of the way: at 100 km/h on a slow phone you'd be on one side of someone and then the other
export const met = (a0, a1, b0, b1, reach = RULES.reach) => { const far = Math.hypot(a1.x - a0.x - b1.x + b0.x, a1.y - a0.y - b1.y + b0.y, a1.z - a0.z - b1.z + b0.z), n = far > 25 ? 1 : Math.max(1, Math.ceil(far / 0.4)), at = (p, q, t) => ({ ...q, x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: p.z + (q.z - p.z) * t });
  for (let i = 1; i <= n; i++) if (gap(at(a0, a1, i / n), at(b0, b1, i / n)) <= reach) return true; return false; };

// ---- who's had it, and for how long
// claims: { n, by, from, t, left }: catch number n (the first is 1), by whom, from whom, how many seconds in. left: not a catch, but handed on because the one who had it has gone.
// (One from before the last is over with, give or take clocks half a second out, is about some earlier time they had it, and doesn't count)
export const chainOf = (claims, first, secs = RULES.secs) => { const all = [...claims], C = [{ id: first, t: 0 }];
  for (;;) { const at = C[C.length - 1]; let best = null; for (const q of all) if (q.n === C.length && q.from === at.id && q.by !== at.id && q.t < secs && q.t >= at.t + (q.left ? -2 : RULES.grace - 0.5) && (!best || q.t < best.t || (q.t === best.t && q.by < best.by))) best = q;
    if (!best) return C; C.push({ id: best.by, t: Math.max(at.t, best.t), left: !!best.left }); } };
// everyone's time with it, the longest first. (The one it was given to by chance has nothing for the first 30 seconds)
export const standings = (ids, chain, now, secs = RULES.secs) => { const had = new Map(ids.map(id => [id, 0])), end = Math.max(0, Math.min(secs, now)); chain.forEach((c, i) => { const til = Math.min(end, i + 1 < chain.length ? chain[i + 1].t : end); had.set(c.id, (had.get(c.id) || 0) + Math.max(0, til - (i ? c.t : RULES.free))); });
  return [...had].map(([id, s]) => ({ id, secs: s })).sort((a, b) => b.secs - a.secs || ids.indexOf(a.id) - ids.indexOf(b.id)); };
export const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return `${m}:${String(Math.floor(s - m * 60)).padStart(2, "0")}`; };

// ---- one game, on one player's device. now(): ms. here(id): whether they're still in town. body(id): where someone is on this screen, or null if they can't be seen. at: where it
// started. on: what to say about it: go, mine(link, from) you've got it, lost(by) you've been caught, beaten(by) someone touched first after all, passed(to) you were away,
// news(link, from), left(id), time, over
// (ms: how often everyone says which list they have, and once time's up; how long a new catch has to get round before a different list is worth answering; how long since a word before
// someone's not counted on, or it's passed on from them, or, if there's no word from anyone, the game's given up on; and how long a catch waits for an answer)
const TELL = 2000, LAST = 400, ROUND = 1200, QUIET = 5000, AWAY = 8000, LOST = 40000, UNHEARD = 7000;
export function newGame({ id, me, ids, hc = [], first, at = null, t0, send, here, body, now, on = {} }) {
  const g = { id, me, ids, hc, first, at, t0, state: "wait", chain: [{ id: first, t: 0 }], stunTil: 0, gone: new Set(), end: RULES.secs, alone: false, cut: false }, claims = new Map(), heard = new Map();
  let since = now(), sent = -Infinity, listed = -Infinity, looked = -Infinity, was = null, shut = 0, mute = 0, mine = null, word = now();  // (mine: a catch of mine, or one I handed on, that nobody's answered yet. word: when anyone was last heard)
  g.secs = () => (now() - g.t0) / 1000; g.it = () => g.chain[g.chain.length - 1].id; g.table = () => standings(ids, g.chain, Math.min(g.secs(), g.end)); g.free = () => g.chain.length > 1 ? 0 : Math.max(0, RULES.free - Math.max(0, g.secs())); const about = q => q === me || (!g.gone.has(q) && here(q)), fresh = q => q === me || now() - (heard.get(q) ?? -Infinity) < QUIET; g.about = about;
  const print = C => C.reduce((h, c) => (h * 31 + Math.round(c.t * 100) + ids.indexOf(c.id) * 7919) % 1000000007, C.length);
  const changed = old => { const a = old[old.length - 1], b = g.chain[g.chain.length - 1]; if (print(old) === print(g.chain)) return; since = now(); if (a.id === b.id && g.chain.length === old.length) return; was = null; if (a.id === b.id || g.state !== "on") return;
    if (b.id === me) return on.mine?.(b, a.id); if (a.id !== me) return on.news?.(b, a.id);
    const next = g.chain[old.length - 1]?.id === me ? g.chain[old.length] : null; if (!next) return on.beaten?.(b.id); if (next.left) return on.passed?.(b.id); g.stunTil = now() + RULES.stun * 1000; on.lost?.(next.id); };
  const work = () => { const old = g.chain; g.chain = chainOf(claims.values(), first); changed(old); }, add = list => { let any = false; for (const q of list) { const key = [q.n, q.by, q.from, q.t].join("|"); if (!claims.has(key)) { claims.set(key, q); any = true; } } if (any) work(); };
  const secs2 = () => Math.round(g.secs() * 100) / 100, list = () => { sent = listed = now(); send(["at", id, secs2(), ids.indexOf(first), ids, hc, g.chain.slice(1).map(c => c.left ? [ids.indexOf(c.id), c.t, 1] : [ids.indexOf(c.id), c.t]), at]); }, tell = () => { if (g.it() === me) return list(); sent = now(); send(["ok", id, secs2(), print(g.chain)]); };
  // (theirs isn't the same as ours: ours to them, once a new catch has had time to get round)
  const differs = () => { const n = now(), end = g.state === "close"; if (n - listed > (end ? LAST : ROUND) && (end || n - since > ROUND)) list(); };
  const claim = (q, kind) => { mine = { n: q.n, by: q.by, at: now() }; send([kind, id, q.n, q.from, q.t, ...(q.left ? [q.by] : [])]); add([q]); tell(); };
  const close = () => { g.state = "close"; shut = now(); sent = -Infinity; on.time?.(); };
  // the one with it has gone, or their phone's been put away: it goes to whoever's had it least, and the one with the lowest id says so (of those still talking, and only if there's
  // someone to hear it: if it's gone quiet all round, this is the phone that's cut off). Everyone else has left: that's the game
  const missing = t => { const A = g.it(), others = ids.filter(q => q !== me && about(q)); if (ids.every(q => q === me || g.gone.has(q)) || now() - word > LOST) { g.end = t; g.alone = true; return close(); }
    g.cut = !others.some(fresh); if (A === me || (about(A) && now() - Math.max(since, heard.get(A) || 0) < AWAY)) return; const L = ids.filter(q => q !== A && about(q) && fresh(q)); if ((L.length < 2 && !g.gone.has(A)) || L.slice().sort()[0] !== me) return;
    const had = new Map(g.table().map(r => [r.id, r.secs])), to = L.sort((a, b) => had.get(a) - had.get(b) || (a < b ? -1 : 1))[0]; claim({ n: g.chain.length, by: to, from: A, t: Math.round(t * 100) / 100, left: 1 }, "pass"); };
  g.step = () => { const n = now(), t = g.secs(); if (g.state === "wait" && t >= 0) { g.state = "on"; since = n; on.go?.(); }
    if ((g.state === "wait" || g.state === "on") && n - sent > TELL) tell();
    if (g.state === "on") { if (t >= RULES.secs) return close(); const last = g.chain[g.chain.length - 1], A = last.id;
      if (mine && n - mine.at > UNHEARD) { for (const [k, q] of claims) if (q.n === mine.n && q.by === mine.by) claims.delete(k); mine = null; return work(); }
      if (A === me || t < RULES.head || t - last.t < RULES.grace || n < g.stunTil || n < mute) was = null;
      else { const q = body(A), p = body(me), from = was && q && p && was.q.k === q.k && was.p.k === p.k ? was : { q, p }; was = q && p ? { q, p } : null;
        if (was && met(from.p, p, from.q, q)) { g.ram = riding(p.k) || riding(q.k); mute = n + 500; claim({ n: g.chain.length, by: me, from: A, t: Math.round(t * 100) / 100 }, "catch"); } }
      if (n - looked > 1000 && t > 3) { looked = n; missing(t); } }
    else if (g.state === "close") { if (n - sent > LAST) tell(); if (n - shut > RULES.settle * 1000) { g.state = "done"; on.over?.(); } } };
  g.got = (raw, who) => { const [k, , a, b, c, d, e] = raw, num = v => Number.isFinite(v) && v >= 0 && v < RULES.secs, nth = v => Number.isInteger(v) && v > 0 && v < 3000; if (!ids.includes(who)) return; heard.set(who, word = now());
    if (k === "catch") { if (nth(a) && ids.includes(b) && num(c)) add([{ n: a, by: who, from: b, t: c }]); }
    else if (k === "pass") { if (nth(a) && ids.includes(b) && num(c) && ids.includes(d)) add([{ n: a, by: d, from: b, t: c, left: 1 }]); }
    else if (k === "out") { if (!g.gone.has(who)) { g.gone.add(who); if (g.state === "wait" || g.state === "on") on.left?.(who); } }
    else if (k === "at" || k === "ok") { if (Number.isFinite(a) && a > g.secs() + 0.1 && a < RULES.secs + 5) g.t0 -= (a - g.secs()) * 1000;  // (this phone heard Start late, or was asleep: everyone goes by the clock that's furthest on)
      if (k === "ok") { if (!Number.isFinite(b)) return; if (b === print(g.chain)) mine = null; else differs(); return; }
      const C = [{ id: first, t: 0 }]; for (const q of Array.isArray(e) ? e : []) { if (!ids[q?.[0]] || !num(q[1])) return; C.push({ id: ids[q[0]], t: q[1], left: !!q[2] }); }
      if (mine && C[mine.n]?.id === mine.by) mine = null; add(C.slice(1).map((q, i) => ({ n: i + 1, by: q.id, from: C[i].id, t: q.t, left: q.left ? 1 : 0 }))); if (print(C) !== print(g.chain)) differs(); } };
  g.leave = () => { if (g.state !== "done") send(["out", id]); g.state = "done"; };
  return g;
}

const CSS = `.bs-tag { display: contents; } .bs-tag[hidden] { display: none; }
.bs-tag .bar { pointer-events: auto; position: absolute; z-index: 4; top: calc(16px + env(safe-area-inset-top)); right: 16px; width: max-content; min-width: 220px; max-width: calc(100% - 126px); box-sizing: border-box; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 3px 10px; padding: 7px 7px 8px 11px; border-left: 5px solid #ff2e8a; border-radius: 14px; background: rgba(29, 29, 39, 0.92); color: #fff; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35); }
@media (min-width: 1000px) { .bs-tag .bar { right: auto; left: 50%; transform: translateX(-50%); max-width: 460px; } }
.bs-tag .bar .t { min-width: 2.5em; font: 900 1.2rem/1 var(--ui); font-variant-numeric: tabular-nums; } .bs-tag .bar .t.low { color: #ffd23c; }
.bs-tag .bar .who { min-width: 0; font: 800 1rem/1.2 var(--ui); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bs-tag .bar span { grid-column: 1 / -1; min-width: 0; margin-right: 6px; font: 600 0.8rem/1.3 var(--ui); font-variant-numeric: tabular-nums; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; } .bs-tag .bar span.nw { color: #ffe08a; font-weight: 800; }
.bs-tag .bar button { width: 34px; height: 34px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.18); color: #fff; font: 700 1.05rem var(--ui); cursor: pointer; }
.bs-tag.it .bar { background: #b8155c; border-left-color: #ffc4dd; } .bs-tag.it .bar span.nw { color: #fff; }
.bs-tag .way { pointer-events: none; position: absolute; z-index: 3; left: 50%; top: 21%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.45)); }
.bs-tag .way i { width: 70px; height: 70px; transform: perspective(300px) rotateX(30deg); } .bs-tag .way svg { display: block; width: 100%; height: 100%; transition: transform 0.2s linear; }
.bs-tag .way path { fill: #ff2e8a; stroke: #fff; } .bs-tag.it .way path { fill: #fff; stroke: #1b1830; }
.bs-tag .way small { margin-top: -4px; padding: 2px 10px; border-radius: 999px; background: rgba(27, 24, 48, 0.78); color: #fff; font: 800 0.82rem/1.4 var(--ui); font-variant-numeric: tabular-nums; white-space: nowrap; }
.bs-tag .big { pointer-events: none; position: absolute; z-index: 5; left: 50%; top: 46%; transform: translate(-50%, -50%); width: 92%; text-align: center; color: #fff; text-shadow: 0 3px 14px rgba(0, 0, 0, 0.65); }
.bs-tag .big b { display: block; font: 900 clamp(32px, 9vw, 60px)/1.05 var(--ui); color: #ffd23c; -webkit-text-stroke: 4px #1b1830; paint-order: stroke fill; } .bs-tag .big.num { top: 58%; } .bs-tag .big.num b { font-size: clamp(84px, 25vw, 150px); } .bs-tag .big.bad b { color: #e3c8ff; } .bs-tag .big.go b { color: #7be36b; }
.bs-tag .big small { display: block; margin: 8px auto 0; max-width: 26em; font: 800 clamp(15px, 4.1vw, 21px)/1.3 var(--ui); }
.bs-tag .daze { pointer-events: none; position: absolute; z-index: 3; inset: 0; box-shadow: inset 0 0 0 6px #b07bff, inset 0 0 70px rgba(176, 123, 255, 0.8); }
.bs-tag .off { visibility: hidden; opacity: 0; }
.bs-tag .bs-air { pointer-events: auto; position: absolute; z-index: 4; left: 50%; top: calc(21% + 95px); transform: translateX(-50%); min-height: 48px; padding: 0 20px; border: 2px solid #fff; border-radius: 999px; background: #1f3f9b; color: #fff; font: 800 1.02rem/1 var(--ui); white-space: nowrap; cursor: pointer; touch-action: manipulation; box-shadow: 0 3px 14px rgba(0, 0, 0, 0.45); }
.bs-tag .bs-air.off { pointer-events: none; } .bs-tag .bs-air kbd { margin-left: 10px; padding: 2px 7px; border-radius: 6px; background: rgba(255, 255, 255, 0.22); font: 800 0.8rem/1.3 var(--ui); }
@media (orientation: landscape) and (max-height: 500px) { .bs-tag .bs-air { left: 39%; top: calc(21% + 90px); min-height: 44px; } }
body.bstagit .bs-peer.bs-player, body.bstagit .bs-peer-edge { visibility: hidden !important; }
.bs-race-ask.bs-tag-ask .foot .row.row button { flex: 0 0 auto; min-height: 50px; padding: 0 18px; } .bs-race-ask.bs-tag-ask .foot .row.row .go { flex: 1; border: 0; background: #ffc93c; color: #1b1830; font-size: 1rem; } .bs-race-ask.bs-tag-ask .foot .row.row .go:disabled { opacity: 0.55; cursor: default; }
.bs-race-ask.bs-tag-ask .inv button { flex: 1; } .bs-race-ask.bs-tag-ask .inv button:disabled { opacity: 0.4; cursor: default; }
.bs-race-ask.bs-tag-ask .hcr b { margin-left: 0; } .bs-race-ask.bs-tag-ask .hcr.bot span { flex: 0 1 auto; } .bs-race-ask.bs-tag-ask .hcr.bot > .x { margin-left: -4px; background: transparent; color: rgba(255, 255, 255, 0.75); font-size: 1.15rem; } .bs-race-ask.bs-tag-ask .hcr.bot > :nth-last-child(3) { margin-left: auto; }
body.bstag .bs-upchip, body.bstag #bsFlyJump, body.bstag #bsTownMode, body.bstag #bsGpsBtn, body.bstag .bs-slides, body.bstag #bsTownFloods, body.bstag #bsSvcList, body.bstag #bsSvcCard, body.bstag .bs-svc-x, body.bstag .bs-gps { display: none !important; }
@media (prefers-reduced-motion: reduce) { .bs-tag .way svg { transition: none; } }`;

// root: Explore's layer; view: the one the cards go in; fly(): the view's own state (BS.fly); word(usual, Logan's): how this town says it; perk(): the upgrade that's on your car
export function installEscapeArtist(T, m, { root, view, fly, toast, myName, word, ground, share, perk = () => "", town = "Inverloch", app = false, desk = false, now: real = () => performance.now() }) {
  let paused = 0; const now = () => real() - paused;  // (a game against bots waits while your phone's away: G.frame)
  const G = { dead: false }, me = () => T.peers?.myId?.() || null, send = d => T.peers?.tagSend?.(d), tidy = t => String(t || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16), someone = () => word("A player", "A visitor");
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }, btn = (text, cls, go) => { const b = el("button", cls, text); b.type = "button"; b.onclick = e => { e.stopPropagation(); b.blur(); go(); }; return b; };
  const put = (e, text) => { if (e.textContent !== text) e.textContent = text; }, tone = (...a) => { try { T.snd?.tone?.(...a); } catch {} }, tune = (N, gapMs = 110) => N.forEach((f, i) => setTimeout(() => tone(f, f, i === N.length - 1 ? 0.5 : 0.15, 0.09, "square"), i * gapMs));
  // (a finger that's down: nothing comes or goes on the screen under one, and nobody's moved with a thumb on a stick if it can wait)
  const held = () => !!(fly()?.joys?.some(j => j.held()) || fly()?.touches?.size), names = new Map(), nameOf = id => id === me() ? "You" : tidy(T.peers?.nameOf?.(id) || names.get(id)) || someone(), heardName = (n, id) => { if (!app && tidy(n)) names.set(id, tidy(n)); return nameOf(id); };
  // (no asking someone in a race or a T-rex fight, or still on the card that starts Explore)
  const busy = () => !!(T.race?.active?.() || T.car?.rexInfo?.()?.live || T.car?.ghost?.() || fly()?.waitPlay);

  // ---- what's on the screen. All of it's made with the town and laid out once, as a game starts: from then on only its words, colours and the arrow's turn change
  const style = el("style", "", CSS), hud = el("div", "bs-tag"), bar = el("div", "bar"), clock = el("b", "t"), who = el("b", "who"), score = el("span"), way = el("div", "way off"), far = el("small"), big = el("div", "big off"), bigB = el("b"), bigS = el("small"), daze = el("div", "daze off");
  const spin = el("i"), sky = el("button", "bs-air off", "Request air support"); sky.type = "button"; if (desk) sky.append(el("kbd", "", "R")); spin.innerHTML = '<svg viewBox="0 0 64 64"><path d="M32 3 L57 30 L42 30 L42 61 L22 61 L22 30 L7 30 Z" stroke-width="3" stroke-linejoin="round"/></svg>'; const arrow = spin.firstChild; way.setAttribute("aria-hidden", "true"); score.setAttribute("aria-live", "off"); big.setAttribute("aria-live", "assertive");
  // (the cross wants two presses: one by mistake would put you out of it)
  let leaving = 0; const x = btn("\u00d7", "", () => { if (now() < leaving) return leave(); leaving = newsTil = now() + 3000; score.className = "nw"; put(score, "Press \u00d7 again to leave"); }); x.setAttribute("aria-label", "Leave Escape Artist"); bar.append(clock, who, x, score); way.append(spin, far); big.append(bigB, bigS); hud.append(bar, way, big, daze, sky); hud.hidden = true;
  // (a phone sends no click while the other thumb's on a stick, so it goes on the finger landing. It can't hold the page up: it's passive, as every touch in Explore is)
  sky.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") airSupport(); }, { passive: true }); sky.onclick = e => { e.stopPropagation(); sky.blur(); airSupport(); };
  const panel = el("div", "bs-race-ask bs-tag-ask"); panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Escape Artist"); const offer = el("div", "bs-review bs-offer"); offer.hidden = true; offer.setAttribute("role", "dialog"); offer.setAttribute("aria-label", "A game of Escape Artist");
  document.head.append(style); root.append(hud, panel); (view || root).append(offer);
  // the pink diamond over the escape artist, made with the town and kept out of sight till it's wanted
  const AWAY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -1e5, 0, 1]; let mark = null, marked = false;
  try { const P = [], e = [[0.55, 0, 0], [0, 0, 0.55], [-0.55, 0, 0], [0, 0, -0.55]]; for (const t of [[0, 1, 0], [0, -1, 0]]) for (let i = 0; i < 4; i++) P.push(...t, ...e[i], ...e[(i + 1) % 4]); mark = m.addParts([{ positions: new Float32Array(P), normals: new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), color: [1, 0.02, 0.22], unlit: true, doubleSide: true, matrix: AWAY.slice() }]); } catch (err) { console.warn("Escape Artist: the marker", err); }
  const markAt = q => { if (!mark?.setMatrix || (!q && !marked)) return; marked = !!q; if (!q) return mark.setMatrix(0, AWAY.slice()); const F = fly(), t = now() / 1000, d = Math.hypot(q.x - F.pos.x, q.z - F.pos.z), s = Math.max(0.4, Math.min(6, d * 0.022)), c = Math.cos(t * 1.7) * s, n = Math.sin(t * 1.7) * s, top = Math.max(...boxes(q.k).map(b => b[4]));
    mark.setMatrix(0, [c, 0, -n, 0, 0, s * 1.3, 0, 0, n, 0, c, 0, q.x, q.y + top + 1.2 + s * 1.3 + Math.sin(t * 3) * 0.12, q.z, 1]); };
  // flying: a plane or a helicopter that's off the ground
  const isUp = q => !!q && /^(gold)?(plane|heli)/.test(q.k) && q.y - ground(q.x, q.z) > RULES.air;
  let bigTil = 0; const say = (text, sub = "", ms = 1600, cls = "") => { put(bigB, text); put(bigS, sub); big.className = "big " + cls; bigTil = now() + ms; };
  // (a line of news takes the place of everyone's times for three seconds)
  const NEWS = []; let newsTil = 0; const tell = t => { NEWS.push(t); if (NEWS.length > 2) NEWS.shift(); };

  // ---- where everyone is, looked up once a frame. You: where the others see you
  let L0 = null; const players = () => L0 ||= T.peers?.list?.() || [];
  const body = id => { if (id === me()) { const F = fly(); if (T.car?.in) { const q = T.car.pose?.(); return q ? { k: q.k, x: q.x, y: q.y, z: q.z, h: q.h } : null; } return F && T.walk ? { k: "walk", x: F.pos.x, y: ground(F.pos.x, F.pos.z) + (F.jumpH || 0), z: F.pos.z, h: F.yaw + Math.PI } : null; }
    const q = players().find(v => v.id === id); return q && !q.high && Number.isFinite(q.x) ? { k: q.kind, x: q.x, y: q.y, z: q.z, h: q.h || 0 } : null; };

  // ---- a game
  let game = null, closing = null; const HC = new Map(), past = new Set();
  // bots: the ones played here, by the one who added them. Each has its own game, hears what's said in it a frame later (post), and is put in with the other players. If anyone else is in
  // the game too, what a bot says and where it is goes out as "by" and "bot": theirs is who's sent them that way, on this phone. Its id is its player's with a star and a number after it
  const bots = new Map(), theirs = new Set(), BOTS = 3, HANDY = 2, botIds = n => Array.from({ length: n }, (_, i) => `${me()}*${i + 1}`), isBotOf = (id, who) => typeof id === "string" && id.startsWith(who + "*") && id.length < 60, botName = id => { const n = parseInt(id.split("*")[1], 10); return n > 1 ? `Bot ${n}` : "Bot"; };  // (HANDY: the handicap a bot starts with)
  let brought = 0, post = [], botAt = 0; const people = g => g.ids.some(id => id !== me() && !bots.has(id) && g.about(id));  // (brought: how many there were last time, so Play again has them in)
  const grid = () => T.invStatic || T.footWalls, dry = (x, z) => { const w = m.waterAt ? m.waterAt(x, z) : m.waterLevel(); return w - m.groundAt(x, z) < 0.35 || (ground.bed && w - ground.bed(x, z) < 0.35) || ground(x, z) > w + 0.01; }, inTown = (x, z) => { const L = fly()?.lim; return !L || (x > L[0] && x < L[1] && z > L[2] && z < L[3]); };
  // (what stops a bot: the walls that stop you, deep water, and the edge of the town. The parked car nearest it that isn't yours)
  const W = { open: (x, z, r) => inTown(x, z) && !(grid()?.depth(x, z, 0, 0, r) > 0) && dry(x, z), slide: (p, x, z) => { grid()?.slide(p, x, z, 0.4); if (!inTown(p.x, p.z) || (!dry(p.x, p.z) && dry(x, z))) { p.x = x; p.z = z; } }, y: ground,
    fits: (x, z, h, x2, z2, h2) => inTown(x2, z2) && grid()?.canDrive(x, z, h, x2, z2, h2, 2.22, 0.98) !== false && dry(x2, z2),
    car: (x, z, r, not) => { const at = (a, b, q) => { const c = m.nearestCar?.(a, b, q), w = T.car?.in && T.car.where?.(); return c && !(w && Math.hypot(c.x - w.x, c.z - w.z) < 2.5) && !(not && Math.hypot(c.x - not.x, c.z - not.z) < 6) && Math.hypot(c.x - x, c.z - z) <= r && ![...bots.values()].some(o => /^car/.test(o.B.k) && Math.hypot(o.B.x - c.x, o.B.z - c.z) < 2.5) ? { x: c.x, z: c.z, h: c.heading } : null; };
      let best = at(x, z, r); if (!best && r > 5) for (let i = 0; i < 8; i++) { const c = at(x + Math.sin(i * Math.PI / 4) * r * 0.6, z + Math.cos(i * Math.PI / 4) * r * 0.6, r * 0.5); if (c && (!best || Math.hypot(c.x - x, c.z - z) < Math.hypot(best.x - x, best.z - z))) best = c; } return best; } };
  // (room for a car on a road from lo to hi metres off: the one furthest round behind anyone going u, w, or if they're not going anywhere, any. In the left lane, and facing them)
  const onRoad = (x, z, lo, hi, u = 0, w = 0, away = false) => { const L = [], v = Math.hypot(u, w); for (const r of T.roadsAll || []) { if (r.cls > 4 || r.wd < 4) continue; const p = r.pts; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], n = Math.hypot(dx, dz); if (!n || toEdge([x, z], [p[i], p[i + 1]], [p[i + 2], p[i + 3]]) > hi) continue;
      for (let d = 0; d <= n; d += 8) { const a = p[i] + dx * d / n, b = p[i + 1] + dz * d / n, e = Math.hypot(a - x, b - z); if (e < lo || e > hi) continue; const f = ((x - a) * dx + (z - b) * dz > 0) !== away ? 1 : -1, h = Math.atan2(dx * f, dz * f), lane = r.one ? 0 : Math.min(1.8, r.wd / 4); L.push([(v > 2 ? ((a - x) * u + (b - z) * w) / (e * v) : 0) + Math.random() * 0.4, a + Math.cos(h) * lane, b - Math.sin(h) * lane, h]); } } }
    for (const [, a, b, h] of L.sort((p, q) => p[0] - q[0]).slice(0, 40)) if (W.fits(a, b, h, a, b, h) && W.open(a, b, 1.35)) return { x: a, z: b, h }; return null; };
  W.near = (x, z, u, w) => { const s = onRoad(x, z, 60, 95, u, w); if (s) return s; const a0 = Math.hypot(u, w) > 2 ? Math.atan2(-u, -w) : Math.random() * 6.28; for (const r of [85, 65]) for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (W.open(px, pz, 2.4)) return { x: px, z: pz, h: a + Math.PI }; } return null; };  // (off the roads: any open ground)
  // (room for a car a few steps off, that you can walk straight to: never over a fence)
  W.beside = (x, z, h) => { for (const r of [4.5, 6.5, 9, 13]) for (let i = 0; i < 12; i++) { const a = h + Math.PI / 2 + i * Math.PI / 6, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; for (const c of [a + Math.PI / 2, a]) if (inTown(px, pz) && dry(px, pz) && W.fits(px, pz, c, px, pz, c) && clearWay(W.open, x, z, px, pz, 0.3)) return { x: px, z: pz, h: c }; } return null; };
  // a bot's own car, stood where it's left it, on this screen. (Someone else's bot's car isn't drawn while it's out of it, nor is another player's)
  const stand = ({ x, y, z, h, p = 0, r = 0 }) => { const c = Math.cos(h), s = Math.sin(h), a = Math.cos(p), b = -Math.sin(p), e = Math.cos(r), f = Math.sin(r); return [c * e + s * b * f, a * f, -s * e + c * b * f, 0, -c * f + s * b * e, a * e, s * f + c * b * e, 0, s * a, -b, c * a, 0, x, y, z, 1]; };
  const lotDraw = o => { const at = o.g.it() !== o.id ? o.B.lot : null; if (!o.park || o.parked === at) return; o.parked = at; for (const i of [0, 1]) o.park.setMatrix(i, at ? stand(at) : AWAY.slice()); };
  const makeBot = (g, id, i) => { const [x, z, h] = spotFor(g, id), k = 1 - RULES.step * (g.hc[g.ids.indexOf(id)] || 0), o = { id, name: botName(id), sent: 0, B: newBot({ W, at: { x, z, h }, k, seat: g.first !== id, own: `car~1${["2f5d8a", "7a2e2e", "3d5a45"][i % 3]}g`, car: T.cfg?.place === "inv" && !m.roadSurfaceAt ? "car~mu" : "car~m", lane: i ? (i % 2 ? 3 : -3) : 0, look: `~-.spiky.${["blue", "pink", "grey"][i % 3]}` }) };
    o.g = newGame({ id: g.id, me: id, ids: g.ids, hc: g.hc, first: g.first, at: g.at, t0: g.t0, now, here: q => q === me() || bots.has(q) || (T.peers?.ids?.() || []).includes(q), body: q => q === id ? o.B : body(q),
      send: d => { post.push([game, d, id]); for (const q of bots.values()) if (q !== o) post.push([q.g, d, id]); if (game && people(game)) send(["by", g.id, id, d]); } }); try { o.park = m.addParts((T.unitKit?.parts("police") || []).slice(0, 2).map(q => ({ ...q, matrix: AWAY.slice() }))); } catch {} bots.set(id, o); };
  const botsPlay = (g, t) => { const L = post; post = []; for (const [q, d, from] of L) q?.got(d, from); const dt = Math.min(0.1, Math.max(0, t - botAt) / 1000), out = people(g); botAt = t;
    for (const [id, o] of bots) { const q = o.g, s = q.secs(), A = q.it(), hit = t < q.stunTil, still = hit || q.state !== "on" || (g.first !== id && s < RULES.head), others = Object.fromEntries((A === id ? g.ids.filter(v => v !== id && q.about(v)) : [A]).map(v => [v, body(v)]).map(([v, b]) => [v, b && { ...b, up: isUp(b) }]));
      const near = Object.values(others).filter(Boolean).sort((a, b) => Math.hypot(a.x - o.B.x, a.z - o.B.z) - Math.hypot(b.x - o.B.x, b.z - o.B.z))[0]; o.B.step(dt, t, { still, hit, [A === id ? "from" : "after"]: others, ride: A === id ? riding(o.B.k) || Object.values(others).some(b => b && riding(b.k)) : !!near && riding(near.k), cop: A !== id }); T.peers?.put?.(id, o.name, o.B); lotDraw(o);
      if (out && t - o.sent > (riding(o.B.k) ? 100 : 200)) { o.sent = t; const r = (v, n) => Math.round(v * n) / n; send(["bot", g.id, id, r(o.B.x, 100), r(o.B.y, 100), r(o.B.z, 100), r(o.B.h, 1000), o.B.k, r(o.B.p, 1000), r(o.B.r, 1000), Math.round(t) % 1e7]); } }
    L0 = null; for (const o of bots.values()) o.g.step(); };
  const botsOff = () => { for (const o of bots.values()) try { o.park?.remove(); } catch {} for (const id of [...bots.keys(), ...theirs]) T.peers?.put?.(id, "", null); bots.clear(); theirs.clear(); post = []; };
  // your handicap: 5% slower a step, on foot (F.tagK) and in anything (the race's own way of doing it, with the upgrade you've got left on)
  const slower = k => { const F = fly(); if (F) F.tagK = 1 - RULES.step * k; if (k || G.slowed) T.car?.raceRide?.(k ? { car: perk(), hc: k } : null); G.slowed = !!k; }, numb = til => { const F = fly(); if (F) F.numbTil = til && til + paused; };
  const begin = ({ rid, ids, hc, first, at, t0, mine: own = [] }) => { if (G.dead || past.has(rid)) return; past.add(rid); lobbyOff(false); botsOff(); said = null; offerOff(); panel.hidden = true; closing = null; NEWS.length = 0; newsTil = 0;
    const mine = first === me(), k = hc[ids.indexOf(me())] || 0;
    for (const id of ids) { const n = tidy(T.peers?.nameOf?.(id)); if (n) names.set(id, n); }
    game = newGame({ id: rid, me: me(), ids, hc, first, at, t0, send: d => { send(d); for (const o of bots.values()) post.push([o.g, d, me()]); }, body, now, here: id => bots.has(id) || (T.peers?.ids?.() || []).includes(id), on: {
      go: () => { if (mine) { say("Run!", `The police set off in ${RULES.head}. Don't let them touch you`, 1800, "go"); tune([784, 1047]); } },
      mine: (link, from) => { say("You're the escape artist!", link.left ? `${nameOf(from)} has gone, so it's yours. Run!` : `${T.car?.copIn?.() ? "No more police markings on you. " : ""}${nameOf(from)} can't move for ${RULES.stun} seconds. Run!`, 2200, "go"); if (game.ram && !link.left) { try { T.snd?.thud?.(1.3); T.snd?.crunch?.(); } catch {} } tune([659, 880, 1175]); },
      lost: by => { numb(now() + RULES.stun * 1000); const ride = !!T.car?.in; if (ride) T.car.knock?.(RULES.stun * 1000); else try { T.snd?.thud?.(1); } catch {} tone(520, 130, 0.6, 0.1, "sawtooth"); say("Caught!", `${nameOf(by)} got you, so you're the police now. You can't move for ${RULES.stun} seconds`, RULES.stun * 1000, "bad"); },
      beaten: by => { say(`${nameOf(by)} got there first`, "", 1500, "bad"); tone(330, 220, 0.3, 0.08, "triangle"); }, passed: to => say("You were away", `${nameOf(to)} is the escape artist now`, 2600), news: (link, from) => { tell(link.left ? `${nameOf(from)} has gone. It's ${nameOf(link.id)} now` : `${nameOf(link.id)} caught ${nameOf(from)}`); tone(880, 660, 0.18, 0.06, "triangle"); },
      left: id => tell(`${nameOf(id)} left the game`), time: () => { if (game.alone) return; say("Time!", "", 3000); [0, 260, 520].forEach((ms, i) => setTimeout(() => tone(2050, 2000, i === 2 ? 0.6 : 0.16, 0.08, "square"), ms)); }, over: () => over() } });
    game.wasAt = null; slower(k); numb(t0 + (mine ? 0 : RULES.head * 1000)); own.forEach((id, i) => makeBot(game, id, i)); botAt = now(); };
  // to the start: the escape artist on foot where the host's phone picked, a street or so off, facing away. Everyone else in a police car at the station. (No police car to be had: a parked one)
  const spotFor = (g, id) => { if (g.first === id) { const [x, z, h] = g.at || [STATION.x, STATION.z, 0], q = T.car?.walkSpotNear?.(x, z, h) || { x, z }; return [q.x, q.z, h]; } const n = STATION.bays.length, i = g.ids.filter(q => q !== g.first).indexOf(id); return STATION.bays[((i % n) + n) % n]; };
  const place = g => { const [x, z, h] = spotFor(g, me()), first = g.first === me(); T.standAt?.(x, z, h + Math.PI, -0.06); T.car?.copReady?.(); if (!first && !T.car?.copPut?.(x, z, h, true)) T.toStart?.(x, z, h); };
  // who you are now, looked at every frame: your own car and plane go by it, and so do the names over the police. The police with nothing to drive get their car, beside them: caught on foot, or out of a plane
  // (looked for once a second at most, if there's no room for it)
  const role = g => { const t = now(), cop = g.it() !== me(), foot = !T.car?.in, flew = !foot && /plane|heli/.test(T.car.pose?.()?.k || ""); if (cop !== g.cop) { T.car?.copLook?.(!cop); document.body.classList.toggle("bstagit", !cop); }
    if (cop && g.cop === false && !foot) T.car?.copSwap?.();
    if (cop && foot && g.state === "on") { const F = fly(), c = T.car?.copCar?.(); if (g.cop === false || g.flew || (!c && t > (g.lookAt || 0))) { g.lookAt = t + 1000; if (!c || Math.hypot(c.x - F.pos.x, c.z - F.pos.z) > 40) { const s = W.beside(F.pos.x, F.pos.z, F.yaw + Math.PI); if (s && T.car?.copPut?.(s.x, s.z, s.h)) tell("Your police car's right beside you"); } } }
    g.cop = cop; g.flew = flew; };
  // the escape artist's flying: the police can call in a plane, and they're in it, up behind them. (There for as long as they're up, and for a second and a half after, so it doesn't flicker as they bounce)
  const skyShow = (g, t) => { const A = g.it(), q = A !== me() && g.state === "on" ? body(A) : null; if (isUp(q)) { g.upAt ||= t; g.upTil = t + 1500; } else if (t > (g.upTil || 0)) g.upAt = 0; const p = q && T.car?.in ? body(me()) : null; g.sky = !!q && !!g.upAt && t - g.upAt > 600 && t >= g.stunTil && g.secs() > RULES.head && !isUp(p); sky.classList.toggle("off", !g.sky); };
  const airSupport = () => { const g = game; if (!g?.sky) return; const A = g.it(), q = body(A); if (!isUp(q) || !T.car?.copAir?.({ ...q, h: q.h })) return; g.sky = false; sky.classList.add("off"); g.wasAt = null; say("Air support!", `You're in the police plane, behind ${nameOf(A)}. Fly into them`, 2400, "go"); tune([659, 880, 1175]); };
  // the ground rules: no Sky view, and no jumping across town (Go to's places, New to check, R). Its buttons are away, and this puts you back if there's a way round them
  const keep = g => { const F = fly(), L = g.wasAt, foot = !T.car?.in; if (!T.walk) { T.standAt?.(L ? L.x : F.pos.x, L ? L.z : F.pos.z, F.yaw, -0.06); toast("No Sky view in Escape Artist.", 2400, true); }
    else if (L && foot && Math.hypot(F.pos.x - L.x, F.pos.z - L.z) > (L.foot ? 35 : 60)) { T.standAt?.(L.x, L.z, F.yaw, F.pitch); toast("No jumping across town in Escape Artist.", 2400, true); } g.wasAt = { x: F.pos.x, z: F.pos.z, foot }; };
  const tidyUp = () => { slower(0); numb(0); markAt(null); way.classList.add("off"); daze.classList.add("off"); sky.classList.add("off"); document.body.classList.remove("bstagit"); T.car?.copOff?.(); game = null; };
  const leave = () => { if (!game) return; for (const o of bots.values()) o.g.leave(); game.leave(); tidyUp(); bar.classList.add("off"); bigTil = 0; big.classList.add("off"); closing = {}; };
  const over = () => { const g = game, rows = g.table().map(r => ({ ...r, name: nameOf(r.id), left: !g.about(r.id) })).sort((p, q) => p.left - q.left || q.secs - p.secs), [a, b] = rows, draw = b && !b.left && Math.abs(a.secs - b.secs) < 0.05, won = a.id === me();  // (someone who left early can't win it)
    tidyUp(); bar.classList.add("off"); if (g.alone) say("That's the game", "Everyone else has gone", 3000); else say(draw ? "It's a draw!" : won ? "You win!" : `${a.name} wins!`, `${fmt(a.secs)} as the escape artist`, 3600, won && !draw ? "go" : ""); tune(won && !g.alone ? [523, 659, 784, 1047, 1319] : [523, 659, 784]); closing = { rows, title: g.alone ? "Everyone else left" : draw ? "It's a draw!" : `\ud83c\udfc6 ${won ? "You win!" : a.name + " wins!"}` }; };
  const results = ({ rows, title }) => { const h = el("h3", "", title), ol = el("ol"), row = el("div", "row"); for (const r of rows) { const li = el("li", r.name === "You" ? "you" : "", `${r.name} `); li.append(el("small", "", `${fmt(r.secs)}${r.left ? ", left early" : ""}`)); ol.append(li); }
    row.append(btn("Play again", "go", () => { panel.hidden = true; open(); }), btn("Close", "", () => { panel.hidden = true; })); panel.replaceChildren(h, el("p", "small", `Time as the escape artist. The longest wins. (The first one's opening ${RULES.free} seconds don't count.)`), ol, row); panel.hidden = false; };
  // each frame of a game: the words five times a second, the arrow and the diamond every time
  let drawn = 0; const fmtD = d => d < 1000 ? `${Math.max(1, Math.round(d))} m` : `${(d / 1000).toFixed(1)} km`;
  const draw = (g, t) => { const s = g.secs(), A = g.it(), mine = A === me(), stunned = t < g.stunTil, p = body(me()), free = Math.ceil(g.free()); let to = null, d = Infinity;
    if (g.state === "on" && !mine) to = body(A);  // (nothing points the escape artist at the police)
    if (to && p) { d = Math.hypot(to.x - p.x, to.z - p.z); const cam = m.getCamera?.(), yaw = cam?.yaw ?? fly().yaw, rel = Math.atan2(-(to.x - p.x), -(to.z - p.z)) - yaw; arrow.style.transform = `rotate(${(-Math.atan2(Math.sin(rel), Math.cos(rel)) * 180 / Math.PI).toFixed(0)}deg)`; }
    way.classList.toggle("off", !to || !p); markAt(mine ? null : g.state === "on" ? to : g.state === "wait" ? body(A) : null); daze.classList.toggle("off", !stunned);
    if (t - drawn < 200) return; drawn = t; hud.classList.toggle("it", mine); const left = Math.ceil(RULES.secs - Math.max(0, Math.min(RULES.secs, s))); put(clock, fmt(left)); clock.classList.toggle("low", left <= 30);
    put(who, stunned ? "Stunned!" : g.cut ? "Reconnecting\u2026" : mine ? "Don't get caught" : `Catch ${nameOf(A)}`);
    if (t > newsTil && NEWS.length) { put(score, NEWS.shift()); score.className = "nw"; newsTil = t + 3000; } else if (t > newsTil) { put(score, (free ? `Points start in ${free} s \u00b7 ` : "") + g.table().filter(r => g.about(r.id)).map(r => `${nameOf(r.id)} ${fmt(r.secs)}`).join(" \u00b7 ")); score.className = ""; }
    if (to && p) { const up = to.y - p.y; put(far, `${fmtD(d)}${Math.abs(up) > 6 ? ` \u00b7 ${Math.abs(Math.round(up))} m ${up > 0 ? "up" : "down"}` : ""}`); } };
  // the countdown: who it is, then 3, 2, 1 for the escape artist, and their five seconds' start counted down for everyone else
  const count = g => { const s = g.secs(), front = g.first === me(), zero = front ? 0 : RULES.head, n = Math.ceil(zero - s); if (g.beat === n || s > zero + 1) return; g.beat = n;
    if (s < (front ? -3 : 0)) return say(front ? "You're the escape artist" : "You're the police", front ? `The police are at the station, in cars. You get ${RULES.head} seconds' start` : `Catch ${nameOf(g.first)}: touch or ram them, and you're the escape artist. They get ${RULES.head} seconds' start`, 1500);
    if (n > 0) { say(String(n), front ? "" : `${nameOf(g.first)} is getting away`, 1050, "num"); tone(660, 660, 0.12, 0.08, "square"); } else if (!front) { say("Go!", `Catch ${nameOf(g.it())}`, 1100, "go"); tone(990, 990, 0.35, 0.09, "square"); } };

  // ---- getting one together. Whoever opens it from Go to hosts it, and says so every 2 s; everyone else in town is asked, and only those who say yes are in it. (The race puts
  // everyone in town on its grid. A five minute game would be a lot to be put in without asking)
  let lobby = null, seen = null, said = null, other = null, offerTil = 0, tick = 0, showIds = ""; const asked = new Set();
  const lobbyOff = (word = true) => { if (!lobby) return; if (word) send(["off", lobby.id]); lobby = null; };
  const offerOff = () => { offer.hidden = true; offerTil = 0; };
  const hosting = t => seen && t - seen.t < 6500 ? seen : null;
  const join = s => { said = { id: s.id, by: s.by, name: s.name, t: now() }; asked.add(s.id); offerOff(); send(["in", s.id, app ? "" : myName()]); };
  const ask = s => { asked.add(s.id); const p = el("p"), row = el("div"); p.append(el("b", "", s.name), " wants to play Escape Artist. One of you's on the run, on foot, and the rest are the police. Five minutes. You'd be moved to the police station, or near it.");
    row.append(btn("I'm in", "ok", () => { join(s); toast(`You're in. It starts when ${s.name} presses Start.`, 3600, true); }), btn("Not now", "", () => { send(["no", s.id]); offerOff(); })); send(["asked", s.id]); if (desk) [...row.children].forEach((b, i) => b.prepend(el("kbd", "", i + 1))); offer.replaceChildren(p, row); offer.hidden = false; offerTil = now() + 25000; tone(660, 880, 0.2, 0.06, "triangle"); };
  // (on a computer, 1 and 2 answer it, as the race's does: the mouse is looking around)
  const keys = e => { if (offer.hidden || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "")) return; const k = /^(?:Digit|Numpad)([12])$/.exec(e.code), b = k && offer.querySelectorAll("div > button")[+k[1] - 1]; if (b) { e.preventDefault(); e.stopImmediatePropagation(); b.click(); } };
  if (desk) addEventListener("keydown", keys, true); const bye = () => { if (!game) return; send(["out", game.id]); for (const id of bots.keys()) send(["by", game.id, id, ["out", game.id]]); }; addEventListener("pagehide", bye);  // (closing the page is leaving)
  const tiles = () => { const L = el("div", "legs"); for (const [em, b, s] of [["\ud83c\udfc3", "Escape", "On foot, then in anything you can find. The longest time wins"], ["\ud83d\ude93", "Police", "In cars at the station. Within 1 m counts, and so does ramming"], ["\u2708\ufe0f", "Air support", "If they fly, the police can call in a plane"]]) { const d = el("div"), i = el("span", "", em); i.setAttribute("aria-hidden", "true"); d.append(i, el("b", "", b), el("small", "", s)); L.append(d); } return L; };
  const title = () => { const h = el("h3", "", "Escape Artist "); h.append(el("small", "", "5 minutes")); return h; }, RULE = `One of you is the escape artist, and everyone else is the police. If you get touched, you can't move for ${RULES.stun} seconds, and whoever got you is the escape artist. The first one's picked by chance, and scores nothing for the first ${RULES.free} seconds.`;
  // (a bot goes in with a press, and out again with the cross by its name)
  const inLobby = () => lobby ? [me(), ...lobby.in.keys(), ...lobby.bots] : [], setBots = n => { const L = botIds(n); for (const id of L) { names.set(id, botName(id)); if (!HC.has(id)) HC.set(id, HANDY); } return L; };
  const rows = ids => { const w = el("div", "hc"), lab = el("p", "small lab hch"); lab.append(el("span", "", `${word("Players", "People")} \u00b7 ${ids.length === 1 ? "just you" : `${ids.length} in`}`), el("span", "", "Handicap")); w.append(lab);
    for (const id of ids) { const r = el("div", "hcr"), n = el("b"), show = d => { HC.set(id, Math.max(0, Math.min(RULES.steps, (HC.get(id) || 0) + d))); n.textContent = HC.get(id); }, less = btn("\u2212", "", () => show(-1)), more = btn("+", "", () => show(1)); less.setAttribute("aria-label", `Less handicap for ${nameOf(id)}`); more.setAttribute("aria-label", `More handicap for ${nameOf(id)}`); show(0); const who = el("span", "", nameOf(id)); r.append(who); if (lobby?.bots.includes(id)) { r.classList.add("bot"); const x = btn("\u00d7", "x", () => { lobby.bots.pop(); hostDraw(now()); }); x.setAttribute("aria-label", `Take ${nameOf(id)} out`); if (id === lobby.bots[lobby.bots.length - 1]) r.append(x); } r.append(less, n, more); w.append(r); }
    w.append(el("p", "small", "Each step is 5% slower, on foot and in anything you ride.")); return w; };
  const hostPanel = () => { const list = el("div"), note = el("p", "small"), inv = el("div", "inv"), foot = el("div", "foot"), a = el("div", "row"), go = btn("", "go", () => start()), no = btn("Cancel", "", () => { lobbyOff(); panel.hidden = true; }); lobby.list = list; lobby.note = note; lobby.go = go; showIds = "";
    inv.append(lobby.add = btn("Add a bot", "", () => { lobby.bots = setBots(Math.min(BOTS, lobby.bots.length + 1)); hostDraw(now()); }), btn("Invite someone", "", invite)); a.append(no, go); foot.append(a); panel.replaceChildren(title(), el("p", "", RULE), tiles(), list, note, inv, foot); hostDraw(now()); panel.hidden = false; };
  const hostDraw = t => { if (!lobby?.list) return; const ids = inLobby(), key = ids.map(id => id + nameOf(id)).join(); if (key !== showIds) { showIds = key; lobby.list.replaceChildren(rows(ids)); lobby.add.disabled = lobby.bots.length >= BOTS; }
    const wait = [...lobby.asked].filter(id => !lobby.in.has(id)).map(nameOf), going = other && t - other.t < 5000 ? `There's a game on already, with ${fmt(other.left - (t - other.t) / 1000)} to go. ` : ""; put(lobby.note, going + (wait.length ? `Asked ${wait.length > 1 ? `${wait.slice(0, -1).join(", ")} and ${wait[wait.length - 1]}` : wait[0]}. They're added when they say yes.` : ids.length > 1 ? "" : "Everyone else in town gets asked. If no one's here, add a bot, or send someone a link that brings them to you.")); lobby.note.hidden = !lobby.note.textContent;
    const ready = ids.length > 1; put(lobby.go, ready ? `Start \u00b7 ${ids.length} ${word("players", "people")}` : `Waiting for ${word("players", "people")}`); lobby.go.disabled = !ready; };
  const guestPanel = () => { const row = el("div", "row"); row.append(btn("Close", "go", () => { panel.hidden = true; }), btn("Count me out", "", () => { if (said) send(["no", said.id]); said = null; panel.hidden = true; })); panel.replaceChildren(title(), el("p", "", RULE), tiles(), el("p", "", `You're in. It starts when ${said.name} presses Start. The police start in cars at the police station, and the escape artist a street or so away.`), row); panel.hidden = false; };
  const open = () => { if (G.dead || game) return; if (busy()) return toast("Finish what you're in first, then start Escape Artist.", 2800, true); if (!me()) return toast("Still connecting to the others. Try again in a moment.", 2800, true); const t = now(), s = hosting(t);
    if (!lobby && !said && s) join(s); if (said) return guestPanel(); lobby ||= { id: Math.random().toString(36).slice(2, 9), in: new Map(), asked: new Set(), bots: setBots(brought) }; tick = 0; hostPanel(); };
  const invite = async () => { const nm = app ? "" : tidy(myName()), url = share("join", { join: me() || "1", from: nm, escape: "1" }); if (!url) return toast("Links can't be made from this copy of the app.", 2800, true); const text = `${nm || "A friend"} wants to play Escape Artist with you in ${town} 3D. Open this and you'll go straight to them.`;
    if (navigator.share) { try { await navigator.share({ title: `Escape Artist in ${town} 3D`, text, url }); return; } catch (e) { if (e?.name === "AbortError") return; } } try { await navigator.clipboard.writeText(`${text} ${url}`); toast("Invite link copied. Paste it to them.", 2800, true); } catch { toast(`Send them this link: ${url}`, 8000, true); } };
  // where the escape artist starts: on a road about 100 m from the police station, a different one each game, facing away from it. (None to be had: where the host is, or the nearest clear spot to it)
  const spot = () => { const r = onRoad(STATION.x, STATION.z, ...STATION.off, 0, 0, true); if (r) return [r.x, r.z, r.h].map(v => Math.round(v * 100) / 100); const F = fly(), q = T.car?.in ? T.car.pose?.() : null, [px, pz] = q ? [q.x, q.z] : T.walk ? [F.pos.x, F.pos.z] : T.exploreAt?.() || [F.pos.x, F.pos.z], h = q ? q.h : F.yaw + Math.PI, c = T.car?.walkSpotNear?.(px, pz, h), w = c ? null : T.firstWalk?.(); return [c?.x ?? w?.x ?? px, c?.z ?? w?.z ?? pz, w ? w.yaw + Math.PI : h].map(v => Math.round(v * 100) / 100); };
  const start = () => { const ids = inLobby(); if (ids.length < 2) return; const rid = lobby.id, own = lobby.bots, hc = ids.map(id => HC.get(id) || 0), first = Math.floor(Math.random() * ids.length), at = spot(), wait = RULES.wait * 1000; brought = own.length; send(["go", rid, wait, ids, hc, first, at]); begin({ rid, ids, hc, first: ids[first], at, t0: now() + wait, mine: own }); };
  // every two seconds: who's hosting, who's in, and anyone who's gone quiet
  const lobbyTick = t => { if (game) return; if (busy() && (lobby || said)) { if (said) send(["no", said.id]); lobbyOff(); said = null; panel.hidden = true; } if (offerTil && t > offerTil && !held()) offerOff();
    if (seen && !lobby && !said && !asked.has(seen.id) && hosting(t) && !closing && panel.hidden && !busy() && !held()) ask(seen);
    if (t - tick < 2000) return; const slept = t - tick > 5000; tick = t;
    if (lobby) { for (const [id, q] of lobby.in) if (slept) q.t = t; else if (t - q.t > 7000 || !(T.peers?.ids?.() || []).includes(id)) lobby.in.delete(id); send(["host", lobby.id, app ? "" : myName()]); if (panel.hidden) lobbyOff(); else hostDraw(t); }
    // (the host may only be off sending someone the link, which puts their page to sleep on a phone: you're still in when they're back)
    if (said) { if (t - said.t > 180000) said = null; else send(["in", said.id, app ? "" : myName()]); } };

  const steps = hc => Array.isArray(hc) ? hc.map(v => Math.max(0, Math.min(RULES.steps, Math.round(+v) || 0))) : [], place3 = at => Array.isArray(at) && at.length === 3 && at.every(Number.isFinite) ? at : null;
  G.got = (raw, id) => { if (G.dead || !Array.isArray(raw)) return; const [k, rid, a] = raw, t = now(), str = v => typeof v === "string" && v.length < 60; if (!str(rid) || id === me()) return;
    if (k === "host") { if (past.has(rid)) return; seen = { id: rid, by: id, name: heardName(a, id), t }; if (said?.id === rid) said.t = t; if (lobby && id < me()) { lobbyOff(); join(seen); if (!panel.hidden) guestPanel(); } return; }  // (two opened it at once: the lower id hosts)
    if (k === "off") { if (seen?.id === rid) { seen = null; if (!held()) offerOff(); else offerTil = 1; } if (said?.id === rid) { toast(`${said.name} called the game off.`, 2800, true); said = null; if (!panel.hidden) panel.hidden = true; } return; }
    if (k === "in") { if (lobby?.id === rid) { heardName(a, id); const had = lobby.in.get(id); lobby.in.set(id, { t }); if (!had) { tone(660, 990, 0.16, 0.06, "triangle"); hostDraw(t); } } return; }
    if (k === "asked") { if (lobby?.id === rid) { lobby.asked.add(id); hostDraw(t); } return; }
    if (k === "no") { if (lobby?.id === rid) { lobby.in.delete(id); lobby.asked.delete(id); hostDraw(t); } return; }
    // (somebody else's bot: what it says, and where it is)
    if (k === "by" || k === "bot") { if (game?.id !== rid || !isBotOf(a, id) || !game.ids.includes(a)) return; if (k === "by") { const d = raw[3]; if (Array.isArray(d) && d[1] === rid) game.got(d, a); return; }
      const [, , , x, y, z, h, kind, p, r, ms] = raw; if (![x, y, z, h].every(Number.isFinite)) return; theirs.add(a); names.set(a, botName(a)); T.peers?.put?.(a, botName(a), { k: str(kind) ? kind : "walk", x, y, z, h, p: +p || 0, r: +r || 0 }, +ms || 0); return; }
    if (game?.id === rid && k !== "go") { game.got(raw, id); for (const o of bots.values()) o.g.got(raw, id); return; }
    if (k === "go") { const [, , wait, ids, hc, first, at] = raw; if (past.has(rid) || !Array.isArray(ids) || ids.length < 2 || ids.length > 40 || !ids.every(str) || !ids[first]) return; if (seen?.id === rid) seen = null; if (offerTil) { offerTil = 1; asked.add(rid); }
      if (said?.id !== rid) return; if (!ids.includes(me())) { said = null; panel.hidden = true; return toast("They've started without you. You'll be asked for the next one.", 3200, true); } if (busy()) { past.add(rid); said = null; return send(["out", rid]); }
      return begin({ rid, ids, hc: steps(hc), first: ids[first], at: place3(at), t0: t + Math.max(3000, Math.min(15000, +wait || 0)) }); }
    if (k === "at") { const [, , s, first, ids, hc, , at] = raw; if (!Number.isFinite(s) || !Array.isArray(ids)) return; other = { t, left: RULES.secs - s };  // (a game you're not in; or one you said yes to and never heard start)
      if (said?.id === rid && !past.has(rid) && ids.includes(me()) && ids[first] && !busy()) { begin({ rid, ids, hc: steps(hc), first: ids[first], at: place3(at), t0: t - s * 1000 }); game?.got(raw, id); } } };
  let frameAt = real(); G.frame = () => { if (G.dead) return; const c0 = real(); if (game && bots.size && c0 - frameAt > 1500 && !people(game)) paused += c0 - frameAt; frameAt = c0;  // (your phone was away, and it's only you and the bots: they waited)
    const t = now(); L0 = null; lobbyTick(t); if (bigTil && t > bigTil) { bigTil = 0; big.classList.add("off"); }
    if (closing && !game && !held() && !bigTil) { const c = closing; closing = null; hud.hidden = true; document.body.classList.remove("bstag"); botsOff(); if (c.rows) results(c); }
    const g = game; if (!g) { for (const [id, o] of bots) T.peers?.put?.(id, o.name, o.B.step(0, t, { still: true })); return; }  // (over: they stand where they are till the card goes)
    if (!g.up) { if (held() && t < g.t0 - 3000) return; g.up = true; place(g); hud.hidden = false; bar.classList.remove("off"); document.body.classList.add("bstag"); }  // (not with a thumb on a stick, if it can wait)
    if (bots.size) botsPlay(g, t); keep(g); count(g); g.step(); if (game === g) { role(g); skyShow(g, t); draw(g, t); } };
  G.esc = () => { if (panel.hidden) return false; lobbyOff(); panel.hidden = true; return true; };
  G.sky = () => { if (!game) return false; airSupport(); return true; };  // (R on a keyboard)
  G.open = open; G.leave = leave; G.active = () => !!game; G.busy = () => !!(game || lobby || said || !panel.hidden); G.state = () => ({ game, lobby, said, seen, closing, bots, W });
  G.sub = () => { const s = hosting(now()); return game ? "You're playing now" : said ? `You're in. ${said.name} starts it` : s ? `${s.name} is getting a game together` : "One on the run, the rest are the police. On your own? Add a bot"; };
  G.dispose = () => { if (game) { game.leave(); tidyUp(); } lobbyOff(); botsOff(); G.dead = true; document.body.classList.remove("bstag", "bstagit"); if (desk) removeEventListener("keydown", keys, true); removeEventListener("pagehide", bye); for (const e of [hud, panel, offer, style]) e.remove(); };
  return G;
}
