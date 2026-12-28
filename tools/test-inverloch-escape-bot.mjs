// Escape Artist's bot, run round a made-up town: the way round walls, chasing, running away, being held still, its car, and whole games of it by the real rules
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BOT, COP, JET, PLAIN, clearWay, mem, newBot, search } from "../town3d/escape-bot.mjs";
import { RULES, gap, newGame, riding } from "../town3d/escape-artist.mjs";

const read = p => readFileSync(new URL(p, import.meta.url), "utf8"), app = read("../app.html"), src = read("../town3d/escape-bot.mjs"), tag = read("../town3d/escape-artist.mjs");
const dice = seed => { let r = seed * 7919 % 2147483647 || 1; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
// a town of boxes, [x0, z0, x1, z1], in a square 300 m each way. cars: parked ones, solid like the boxes
function town(boxes = [], cars = []) { const L = 300, hits = (x, z, r) => Math.abs(x) > L - r || Math.abs(z) > L - r || boxes.some(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) < r) || cars.some(c => !c.taken && Math.hypot(Math.max(Math.abs(x - c.x) - 0.95, 0), Math.max(Math.abs(z - c.z) - 2.25, 0)) < r);
  return { cars, hits, open: (x, z, r) => !hits(x, z, r), y: () => 0, slide: (p, x, z) => { if (!hits(p.x, p.z, 0.4)) return; if (!hits(p.x, z, 0.4)) p.z = z; else if (!hits(x, p.z, 0.4)) p.x = x; else { p.x = x; p.z = z; } },
    fits: (x, z, h, x2, z2, h2) => [-1.4, 0, 1.4].every(o => !hits(x2 + Math.sin(h2) * o, z2 + Math.cos(h2) * o, 0.95)), car: (x, z, r, not) => { let b = null; for (const c of cars) if (!c.taken && !(not && Math.hypot(c.x - not.x, c.z - not.z) < 6) && Math.hypot(c.x - x, c.z - z) <= Math.min(r, b ? Math.hypot(b.x - x, b.z - z) : r)) b = c; return b; } }; }
// run a bot for so many seconds, 30 frames a second. say(s, B): what it's told, as step's last argument
function go(W, B, secs, say, each = () => {}) { for (let i = 0; i < secs * 30; i++) { const s = i / 30; B.step(1 / 30, 1000 + s * 1000, say(s, B)); if (each(s, B)) return s; } return null; }
const wayTo = (open, ax, az, bx, bz, r, cell) => { const go = search(mem(), open, ax, az, bx, bz, r, cell, 5000); for (let i = 1; ; i++) { const q = go(300); if (q) return { ...q, frames: i }; } };
const walls = [[-20, 4, 20, 5], [-20, 5, -19, 25], [19, 5, 20, 25]];  // (a yard open at the back: z from 5 to 25)

test("a way round: straight across the open, round a wall, and as near as it can get when there isn't one", () => {
  const W = town(walls); assert.ok(clearWay(W.open, 0, 0, 30, -30, 0.45)); assert.ok(!clearWay(W.open, 0, 0, 0, 10, 0.45)); assert.ok(clearWay(W.open, 0, 0, 0, 4.2, 0.45, 1.4));
  const { way, there } = wayTo(W.open, 0, 0, 0, 12, 0.45, 2); assert.ok(there); let p = [0, 0], m = 0; for (const q of way) { assert.ok(W.open(...q, 0.45)); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < 3); m += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } assert.ok(Math.hypot(p[0], p[1] - 12) < 3.5 && p[1] > 5); assert.ok(m > 45 && m < 75, `${m} m`);
  const shut = town([...walls, [-20, 24, 20, 25]]), q = wayTo(shut.open, 0, 0, 0, 12, 0.45, 2); assert.ok(!q.there); assert.ok(q.way.length < 200); });

test("a way that's longer than it looks at in one go still heads the right way", () => { const W = town(), { way } = wayTo(W.open, -250, 0, 250, 40, 0.45, 2); const [x, z] = way[way.length - 1]; assert.ok(x > -140 && Math.abs(z) < 25, `${x}, ${z}`); });

test("it walks round a building to get to you, never through it, and as fast as its handicap lets it", () => {
  for (const k of [1, 0.9, 0.6]) { const W = town(walls), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, k, rnd: dice(3) }), you = { k: "walk", x: 0, y: 0, z: 12 }; let top = 0, was = null;
    const s = go(W, B, 40, () => ({ after: { a: you } }), (s, B) => { assert.ok(W.open(B.x, B.z, 0.38), `${B.x}, ${B.z}`); if (was) top = Math.max(top, Math.hypot(B.x - was.x, B.z - was.z) * 30); was = { x: B.x, z: B.z }; return gap(B, { ...you, h: 0 }) <= RULES.reach; });
    assert.ok(s != null, `never got there at ${k}`); assert.ok(s < 9 / k + 3, `${s} s at ${k}`); assert.ok(top <= BOT.run * k * BOT.quick[0] + 0.05, `${top} m/s`); assert.ok(top > BOT.run * k * BOT.quick[0] * 0.95); } });

test("the police bots do everything about a twentieth quicker, and over a quarter when they're more than 100 m off (a quarter and a half, less 5% twice, 2% and then 5% again). The escape artist's only ever the first", () => { assert.deepEqual(BOT.quick, [1.052, 1.266]); assert.equal(BOT.far, 100);
  const pace = (d, cop, seat = false, spurt = 1) => { const W = town(), B = newBot({ W, at: { x: 0, z: -250, h: 0 }, own: "car~1", cop, seat, spurt, rnd: dice(3) }), you = { k: seat ? "car" : "walk", x: 0, y: 0, z: 0, h: 0 }; let was = null, top = 0; go(W, B, seat ? 6 : 2.5, () => { you.z = B.z + d; return cop ? { after: { a: you }, cop: true, ride: seat } : { from: { a: { ...you, z: B.z - d } }, cop: false }; }, (s, B) => { if (was != null) top = Math.max(top, Math.hypot(B.x - was[0], B.z - was[1]) * 30); was = [B.x, B.z]; return B.z > 180; }); return top; };
  const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} is about ${b}`); near(pace(60, true), BOT.run * 1.052, 0.3); near(pace(130, true), BOT.run * 1.266, 0.3); near(pace(30, false), BOT.run * BOT.flee * 1.052, 0.3); const slow = pace(60, true, true), quick = pace(130, true, true); near(pace(130, true, false, 0), BOT.run * 1.052, 0.3); near(pace(130, true, false, 0.5), BOT.run * 1.159, 0.3);  // (an easy one gets none of that, and a medium one half)
   assert.ok(quick > slow * 1.15 && slow > 25, `${slow} and ${quick}`); });

test("standing with your back to a wall doesn't save you, or in a corner, or behind a pole", () => {
  for (const [x, z] of [[0, 3.55], [-18.5, 5.5], [18.4, 24.6], [30.6, 0]]) { const W = town([...walls, [31, -0.2, 31.4, 0.2]]), B = newBot({ W, at: { x: -5, z: -30, h: 0 }, k: 0.9, rnd: dice(5) }); assert.ok(go(W, B, 30, () => ({ after: { a: { k: "walk", x, y: 0, z } } }), (s, B) => gap(B, { k: "walk", x, y: 0, z, h: 0 }) <= RULES.reach) != null, `${x}, ${z}`); } });

test("running away: someone slower never gets it, someone quicker does, and it stays about where it started", () => {
  const chase = (speed, seed) => { const W = town([[-60, -60, -40, -30], [30, 20, 55, 30], [-10, 60, 10, 90]]), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, k: 0.9, rnd: dice(seed) }), P = { k: "walk", x: 0, y: 0, z: -40, h: 0 }; let out = 0;
    const s = go(W, B, 120, () => ({ from: { a: P } }), (s, B) => { const d = Math.hypot(B.x - P.x, B.z - P.z) || 1, ox = P.x, oz = P.z; P.x += (B.x - P.x) / d * speed / 30; P.z += (B.z - P.z) / d * speed / 30; W.slide(P, ox, oz); out = Math.max(out, Math.hypot(B.x, B.z)); return gap(B, P) <= RULES.reach; }); return { s, out }; };
  for (let seed = 1; seed <= 6; seed++) { const slow = chase(6, seed), quick = chase(14.5, seed); assert.equal(slow.s, null, `caught at ${slow.s} by a walker, seed ${seed}`); assert.ok(slow.out < 230, `${slow.out} m off`); assert.ok(quick.s > 6 && quick.s < 110, `a runner took ${quick.s}, seed ${seed}`); } });

test("held still, it's still, and off again the moment it's let go", () => { const W = town(), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, rnd: dice(1) }), you = { k: "walk", x: 0, y: 0, z: 40 };
  go(W, B, 1, () => ({ after: { a: you } })); const a = [B.x, B.z]; for (let i = 0; i < 60; i++) B.step(1 / 30, 3000 + i * 33, { still: true, hit: true, after: { a: you } }); assert.deepEqual([B.x, B.z], a); for (let i = 0; i < 15; i++) B.step(1 / 30, 5000 + i * 33, { after: { a: you } }); assert.ok(Math.hypot(B.x - a[0], B.z - a[1]) > 2); });

test("you get in something, so it takes the nearest car, and comes after you in it; you get out, so it does", () => {
  const W = town([], [{ x: 20, z: 10, h: 0 }, { x: -60, z: 0, h: 0 }]), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, k: 0.9, car: "car~mu", rnd: dice(2) }), you = { k: "van", x: 0, y: 0, z: 200 }; let took = null, top = 0;
  go(W, B, 25, s => ({ after: { a: you }, ride: true }), (s, B) => { if (riding(B.k) && took == null) { took = s; assert.ok(Math.hypot(B.x - 20, B.z - 10) < 0.5); W.cars[0].taken = true; } top = Math.max(top, B.v); return gap(B, { ...you, h: 0 }) <= RULES.reach; });
  assert.ok(took > 1.5 && took < 5, `in at ${took}`); assert.ok(top > 20 && top <= BOT.top * 0.9 + 0.1 /* (by its own clock) */, `${top} m/s`); assert.ok(gap(B, { ...you, h: 0 }) <= RULES.reach, "it rams you");
  const s = go(W, B, 12, () => ({ from: { a: { ...you, k: "walk" } }, ride: false }), (s, B) => !riding(B.k)); assert.ok(s != null && s < 8, `out at ${s}`); assert.equal(B.k, "walk"); });

test("you're sat still in a car right by it: it just touches you", () => { const W = town([], [{ x: -40, z: 0, h: 0 }]), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, rnd: dice(6) }), you = { k: "car", x: 0, y: 0, z: 12, h: 0 }; assert.ok(go(W, B, 3, () => ({ after: { a: you }, ride: true }), (s, B) => gap(B, you) <= RULES.reach) != null); assert.equal(B.k, "walk"); });

test("a car that can't get out of where it's parked: it gives up on it, leaves it, and takes another", () => { const W = town([[-4, -4, 4, -3.6], [-4, 3.6, 4, 4], [-4, -4, -3.6, 4], [3.6, -4, 4, 2.3]], [{ x: 0, z: 0, h: 0 }, { x: 40, z: 0, h: 0 }]), B = newBot({ W, at: { x: 2.2, z: 0, h: 0 }, rnd: dice(3) }), you = { k: "car", x: 0, y: 0, z: 250, h: 0 }; let first = null, second = null;
  go(W, B, 60, () => ({ after: { a: you }, ride: true }), (s, B) => { if (riding(B.k)) { const c = W.cars.find(c => Math.hypot(c.x - B.x, c.z - B.z) < 1 && !c.taken); if (c) { c.taken = true; if (c === W.cars[0]) first ??= s; else second ??= s; } } else for (const c of W.cars) if (c.taken) { c.taken = false; Object.assign(c, { x: c === W.cars[0] ? 0 : B.x + 2, z: c === W.cars[0] ? 0 : B.z }); } return gap(B, you) <= RULES.reach; }); assert.ok(first != null && first < 3, `in the first at ${first}`); assert.ok(second != null && second < 30, `in the second at ${second}`); });

test("no car about: it stays on foot. One that's gone by the time it gets there: it goes without", () => { const you = { k: "car~m", x: 0, y: 0, z: 100 }; let W = town(), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, rnd: dice(4) }); go(W, B, 5, () => ({ after: { a: you }, ride: true })); assert.equal(B.k, "walk"); assert.ok(B.z > 30);
  W = town([], [{ x: 25, z: 0, h: 0 }]); B = newBot({ W, at: { x: 0, z: 0, h: 0 }, rnd: dice(4) }); go(W, B, 8, () => ({ after: { a: you }, ride: true }), s => { if (s > 1) W.cars[0].taken = true; }); assert.equal(B.k, "walk"); assert.ok(B.z > 20); });

test("a wall's a wall: it never gets to the other side of one, however long it's stuck there. Nor to a car behind one, which it gives up on", () => { const box = [[-10, -10, 10, -9.9], [-10, 9.9, 10, 10], [-10, -10, -9.9, 10], [9.9, -10, 10, 10]];
  for (let seed = 1; seed <= 4; seed++) { const W = town(box), B = newBot({ W, at: { x: 0, z: -30, h: 0 }, rnd: dice(seed) }); go(W, B, 40, () => ({ after: { a: { k: "walk", x: 0, y: 0, z: 0 } } }), (s, B) => { assert.ok(Math.abs(B.x) > 10 || Math.abs(B.z) > 10, `in at ${B.x}, ${B.z}`); return false; }); }
  const W = town(box, [{ x: 0, z: 0, h: 0 }]), B = newBot({ W, at: { x: 0, z: -30, h: 0 }, rnd: dice(9) }), you = { k: "car", x: 80, y: 0, z: -60, h: 0 }; assert.ok(go(W, B, 40, () => ({ after: { a: you }, ride: true }), (s, B) => gap(B, you) <= RULES.reach) != null); assert.equal(B.k, "walk"); });

test("in its car it goes round buildings, not through them, and gets away from someone slower", () => {
  const boxes = [[-30, 30, 30, 50], [-80, -40, -60, 40], [60, -80, 80, 10]], W = town(boxes, [{ x: 6, z: 0, h: 0 }]), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, k: 1, rnd: dice(8) }), you = { k: "car", x: 0, y: 0, z: 120 };
  const s = go(W, B, 40, () => ({ after: { a: you }, ride: true }), (s, B) => { if (riding(B.k)) { W.cars[0].taken = true; assert.ok(!W.hits(B.x, B.z, 0.9), `${B.x}, ${B.z}`); } return riding(B.k) && gap(B, { ...you, h: 0 }) <= RULES.reach; }); assert.ok(s != null && s < 25, `${s}`);
  const P = { k: "car", x: B.x, y: 0, z: B.z + 30, h: 0 }; const got = go(W, B, 60, () => ({ from: { a: P }, ride: true }), (s, B) => { const d = Math.hypot(B.x - P.x, B.z - P.z) || 1, v = 12 / 30; P.x += (B.x - P.x) / d * v; P.z += (B.z - P.z) / d * v; assert.ok(Math.hypot(B.x, B.z) < 420); return false; }); assert.equal(got, null); });

// a whole game: you (a person of sorts: runs at it with a thumb that's a bit slow to turn, or runs about, a new way every second or three) and n bots, each with its own copy of the game, words a frame late, as escape-artist.mjs plays them
function whole({ n = 1, seed = 1, speed = 14.5, first = 0, hc = 2, W = town([[-60, -60, -40, -30], [30, 20, 55, 30], [-10, 60, 10, 90]]) }) { let t = 0; const rnd = dice(seed), ids = ["me", ...Array.from({ length: n }, (_, i) => `me*${i + 1}`)], hcs = ids.map((_, i) => i ? hc : 0), P = { k: "walk", x: 0, y: 0, z: 0, h: 0 }, bots = new Map(), G = {}, log = []; let post = [], turn = 0;
  const body = (me, id) => id === "me" ? P : bots.get(id), say = me => d => { for (const id of ids) if (id !== me) post.push([id, d, me]); }, t0 = 7000;
  for (const id of ids) { if (id !== "me") bots.set(id, newBot({ W, at: { x: ids.indexOf(id) * 3, z: 9, h: 0 }, k: 1 - RULES.step * hc, rnd: dice(seed * 31 + ids.indexOf(id)) })); G[id] = newGame({ id: "g", me: id, ids, hc: hcs, first: ids[first], t0, send: say(id), now: () => t, here: () => true, body: q => body(id, q), on: Object.fromEntries(["mine", "lost", "time", "over"].map(k => [k, (...a) => log.push({ s: (t - t0) / 1000, id, k, a })])) }); }
  for (; G.me.state !== "done" && t < (RULES.secs + 30) * 1000; t += 33) { const L = post; post = []; for (const [to, d, from] of L) G[to].got(d, from);
    for (const [id, B] of bots) { const g = G[id], A = g.it(), hit = t < g.stunTil, still = hit || g.state !== "on" || (g.first !== id && g.secs() < RULES.head); B.step(0.033, t, { still, hit, [A === id ? "from" : "after"]: Object.fromEntries((A === id ? ids.filter(q => q !== id) : [A]).map(q => [q, body(id, q)])) }); }
    const g = G.me, A = g.it(); if (g.state === "on" && t >= g.stunTil && !(ids[first] !== "me" && g.secs() < RULES.head)) { const q = A === "me" ? [...bots.values()].sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0] : bots.get(A), to = Math.atan2(q.x - P.x, q.z - P.z), ox = P.x, oz = P.z;
      if (A !== "me") P.h += Math.max(-0.1, Math.min(0.1, Math.atan2(Math.sin(to - P.h), Math.cos(to - P.h)) * 0.25)); else if (Math.hypot(P.x, P.z) > 90) P.h = Math.atan2(-P.x, -P.z) + rnd() - 0.5; else if (t > turn) { turn = t + 1000 + rnd() * 2000; P.h = to + Math.PI + (rnd() - 0.5) * 3.2; }
      P.x += Math.sin(P.h) * speed / 30; P.z += Math.cos(P.h) * speed / 30; W.slide(P, ox, oz); }
    for (const id of ids) G[id].step(); }
  return { G, log, ids, bots }; }

test("a whole game against it: it catches you and you catch it, and both of you end on the same list", () => { let gots = 0, losts = 0;
  for (let seed = 1; seed <= 6; seed++) { const { G, log } = whole({ seed, first: seed % 2 }); assert.equal(G.me.state, "done"); assert.ok(!G.me.alone); assert.deepEqual(G.me.chain, G["me*1"].chain); assert.ok(Math.abs(G.me.table().reduce((n, r) => n + r.secs, 0) + Math.min(RULES.free, G.me.chain[1]?.t ?? G.me.end) - G.me.end) < 1e-6);
    for (let i = 1; i < G.me.chain.length; i++) assert.ok(G.me.chain[i].t >= G.me.chain[i - 1].t + RULES.grace - 0.01); gots += log.filter(e => e.k === "mine" && e.id === "me").length; losts += log.filter(e => e.k === "lost" && e.id === "me").length; assert.ok(!G.me.chain.some(c => c.left), "nobody's given up on"); }
  assert.ok(gots >= 12, `you caught it ${gots} times in six games`); assert.ok(losts >= 12, `it caught you ${losts} times in six games`); });

test("three of them at once: still one escape artist, and one list", () => { const { G, ids } = whole({ n: 3, seed: 5 }); assert.equal(new Set(ids.map(id => JSON.stringify(G[id].chain))).size, 1); assert.ok(G.me.chain.length > 4); assert.ok(new Set(G.me.chain.map(c => c.id)).size >= 3); });

test("nobody's caught before the five seconds are up, bot or not", () => { for (let seed = 1; seed <= 4; seed++) { const { G } = whole({ seed, first: seed % 2 }); assert.ok(G.me.chain[1].t >= RULES.head, `${G.me.chain[1].t}`); } });

test("in the town: put in with the players, but not one to invite, count, or slip a potion", () => { for (const want of ['new URL("escape-artist.mjs?v=', "P.put = (id, name, v, at) =>", "if (!s || q.bot ||", "if (!q.b || q.bot) continue;", "q.b && !q.bot)", "if (q.bot) n--;"]) assert.ok(app.includes(want), want); assert.ok(tag.includes('from "./escape-bot.mjs?v=10"')); });

test("in the town: nobody to chat to, so Chat and Emote don't come and go under your thumb as it runs about", () => {
  for (const want of ["const nFolk = folk();", "const can = !!T.walk && !T.car?.in && (nFolk > 0 || isAsh());", "let near = ride && (nFolk > 0 || isAsh());", "if (!near && can && nFolk) for (const q of peers.values())", "if (s2 && !q.bot && Math.hypot("]) assert.ok(app.includes(want), want);
  assert.ok(!/\(peers\.size > 0 \|\| isAsh\(\)\)/.test(app), "counting bots"); });

test("in the town: no getting in with one, by the Drive button or by tapping its car, nor with anyone in a game", () => {
  for (const want of ["bot: !!q.bot,", "mates = alone ? [] : (T.peers?.list?.() || []).filter(q => !q.bot);", "for (const q of T.tag?.active?.() ? [] : T.peers?.list?.() || []) if (!q.bot && RIDE_REACH[q.k]"]) assert.ok(app.includes(want), want); });

test("in the town: twelve others in town already, and a bot's still there to be seen", () => { assert.ok(app.includes('if (peers.size >= (String(id).includes("*") ? 16 : 12)) return;')); assert.ok(tag.includes("`${me()}*${i + 1}`")); });

// ---- the police
// (room on a road behind them, and beside it: the made-up town's all road)
const roads = W => Object.assign(W, { near: (x, z, u, w) => { const a = Math.hypot(u, w) > 2 ? Math.atan2(-u, -w) : 1; for (const da of [0, 0.5, -0.5, 1, -1, 2, -2, 3]) { const px = x + Math.sin(a + da) * 80, pz = z + Math.cos(a + da) * 80; if (W.open(px, pz, 2)) return { x: px, z: pz, h: a + da + Math.PI }; } return null; }, beside: (x, z) => W.open(x + 5, z, 2) ? { x: x + 5, z, h: 0 } : null });
const cop = (W, at, more = {}) => newBot({ W, at: { h: 0, ...at }, k: 0.9, own: "car~12f5d8ag", seat: true, rnd: dice(4), ...more }), GRACE = RULES.reach;

test("the police start in their cars, lights going, and run down someone on foot in the open", () => { const W = roads(town()), B = cop(W, { x: 0, z: -120 }), you = { k: "walk", x: 0, y: 0, z: 0, h: 0 }; assert.equal(B.k, COP); assert.equal(B.mode, "car");
  const s = go(W, B, 30, () => ({ after: { a: you }, cop: true }), (s, B) => { assert.equal(B.k, COP); return gap(B, you) <= GRACE; }); assert.ok(s != null && s < 12, `${s}`); });

test("someone on foot over a fence: it gets out after them, its car's left where it stopped, and it goes back for it when they're away", () => { const W = roads(town([[-14, -14, 14, -13.8], [-14, 13.8, 14, 14], [-14, -14, -13.8, 14], [13.8, -14, 14, -1], [13.8, 0.4, 14, 14]])), B = cop(W, { x: 0, z: -90 }), you = { k: "walk", x: 0, y: 0, z: 0, h: 0 }; let out = null, lot = null;  // (the gap in the fence is 1.4 m: room for a person, not for a car)
  assert.ok(go(W, B, 40, () => ({ after: { a: you }, cop: true }), (s, B) => { if (out == null && !riding(B.k)) { out = s; lot = B.lot; } return gap(B, you) <= GRACE; }) != null, "it gets you"); assert.ok(out != null); assert.ok(lot && Math.hypot(lot.x, lot.z) < 45);
  Object.assign(you, { x: 0, z: 120 }); assert.ok(go(W, B, 20, () => ({ after: { a: you }, cop: true }), (s, B) => B.k === COP) != null, "back in its car"); assert.equal(B.lot, null); });

test("left more than 200 m behind, it's brought back within 100 m, in its car, and never right on top of you", () => {
  for (const [k, from, u] of [["walk", { x: -250, z: -250 }, 0], ["car", { x: -250, z: 0 }, 30]]) { const W = roads(town()), B = cop(W, from), you = { k, x: 40, y: 0, z: 40, h: 0 }; let back = null, was = 0; go(W, B, 0.2, () => ({ after: { a: { ...you, x: from.x + 150, z: from.z } }, cop: true }));  // (it's been near them)
    go(W, B, 8, () => ({ after: { a: you }, cop: true, ride: k === "car" }), (s, B) => { you.x += u / 30; const d = Math.hypot(B.x - you.x, B.z - you.z); if (was - d > 40) back ??= { s, d }; was = d; return !!back; }); assert.ok(back, `${k}: never brought back`); assert.ok(back.s > 0.5 && back.s < 1.6, `${back.s} s`); assert.ok(back.d <= 100 && back.d > 55, `${back.d} m`); assert.equal(B.k, COP); assert.ok(B.v > 5); }
  { const W = roads(town()), B = cop(W, { x: -250, z: 40 }), you = { k: "walk", x: 40, y: 0, z: 40, h: 0 }; let was = { x: B.x, z: B.z }, moved = null; go(W, B, 20, () => { you.x = B.x + (B.x > 0 ? -280 : 280); you.z = 40; return { after: { a: you }, cop: true }; }, (s, B) => { if (moved == null && Math.hypot(B.x - was.x, B.z - was.z) > 15) moved = s; was = { x: B.x, z: B.z }; return moved != null; }); assert.ok(moved > BOT.give && moved < BOT.give + 1.6, `at the start it has ${BOT.give} s to get there by itself: ${moved}`); }
  const W = roads(town()), B = cop(W, { x: 0, z: -190 }), you = { k: "walk", x: 0, y: 0, z: 0, h: 0 }; let far = 0, was = { x: B.x, z: B.z }; go(W, B, 4, () => ({ after: { a: you }, cop: true }), (s, B) => { far = Math.max(far, Math.hypot(B.x - was.x, B.z - was.z)); was = { x: B.x, z: B.z }; return false; }); assert.ok(far < 3, "190 m isn't left behind");
  const R = newBot({ W, at: { x: -200, z: 0, h: 0 }, own: "car~1", rnd: dice(2) }), Q = { x: R.x, z: R.z }; go(W, R, 2, () => ({ from: { a: { k: "walk", x: 200, y: 0, z: 0 } }, cop: false })); assert.ok(Math.hypot(R.x - Q.x, R.z - Q.z) < 40, "the escape artist getting away isn't brought back"); });

test("they take off, and so does it a few seconds later, behind them and not on top of them. It can catch a helicopter that's hovering, and one going slower than it", () => {
  for (const [v, y] of [[0, 40], [0, 9], [30, 60]]) { const W = roads(town()), B = cop(W, { x: 0, z: -100 }), you = { k: "heli", x: 0, y, z: 0, h: 0, up: true }; let up = null, d0 = 0;
    const s = go(W, B, 60, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => { you.z += v / 30; if (you.z > 200) you.z -= 400; if (B.mode === "air" && up == null) { up = s; d0 = Math.hypot(B.x - you.x, B.z - you.z); assert.equal(B.k, JET); assert.ok(B.lot, "its car's left on the road"); } return gap(B, you) <= GRACE; });
    assert.ok(up >= BOT.radio && up < BOT.radio + 0.5, `up at ${up}`); assert.ok(d0 > 120 && d0 < BOT.lost, `${d0} m`); assert.ok(s != null && s < 45, `caught at ${s}, going ${v} at ${y} m`); assert.ok(s > up + 1.5); } });

test("they land, and it's down in its car again near them. Left behind up there, it's back within 100 m", () => { const W = roads(town()), B = cop(W, { x: 0, z: -100 }), you = { k: "plane", x: 0, y: 300, z: 0, h: 0, up: true }; go(W, B, 6, () => ({ after: { a: you }, cop: true, ride: true })); assert.equal(B.mode, "air");
  you.x = 280; you.z = 280; const s = go(W, B, 3, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => Math.hypot(B.x - you.x, B.z - you.z) <= 100); assert.ok(s != null && s < 1.2, `${s}`); assert.equal(B.k, JET);
  Object.assign(you, { x: 0, z: 0, y: 0, up: false }); const down = go(W, B, 6, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => B.mode === "car"); assert.ok(down != null); assert.equal(B.k, COP); assert.ok(Math.hypot(B.x, B.z) <= 100); });

test("it catches you: its police car's an ordinary one there and then. You catch it: police again. The same up in the air", () => { const W = roads(town()), B = cop(W, { x: 0, z: 0 }), you = { k: "police~g", x: 0, y: 0, z: -40, h: 0 }; go(W, B, 1, () => ({ from: { a: you }, ride: true, cop: false })); assert.equal(B.k, "car~12f5d8ag"); go(W, B, 1, () => ({ after: { a: you }, ride: true, cop: true, still: true, hit: true })); assert.equal(B.k, COP);
  const up = { k: "heli", x: 0, y: 60, z: 60, h: 0, up: true }; go(W, B, 6, () => ({ after: { a: up }, ride: true, cop: true }), (s, B) => B.mode === "air"); go(W, B, 1, () => ({ from: { a: up }, ride: true, cop: false })); assert.equal(B.k, PLAIN); });

test("the escape artist up in its plane with nobody after it up there comes down and drives off, so it's not up there all game", () => { const W = roads(town()), B = cop(W, { x: 0, z: 0 }), up = { k: "heli", x: 0, y: 60, z: 60, h: 0, up: true }, you = { k: "walk", x: 0, y: 0, z: 0, h: 0 }; go(W, B, 6, () => ({ after: { a: up }, ride: true, cop: true }), (s, B) => B.mode === "air");
  let low = 1e9; const s = go(W, B, 60, () => ({ from: { a: you }, cop: false, ride: true }), (s, B) => { if (B.mode === "air") low = Math.min(low, B.y); return B.mode === "car"; }); assert.ok(s != null && s > 8 && s < 45, `${s}`); assert.equal(B.k, "car~12f5d8ag"); assert.ok(low >= 5, `${low}`); });

test("caught on foot, there's a police car beside it. Caught in a car it took, that's its police car", () => { const W = roads(town([], [{ x: 12, z: 0, h: 0 }])), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, k: 0.9, own: "car~12f5d8ag", rnd: dice(2) }), you = { k: "police~g", x: 0, y: 0, z: 80, h: 0 }; assert.equal(B.k, "walk"); B.step(1 / 30, 1000, { still: true, hit: true, after: { a: you }, cop: true, ride: true }); assert.ok(B.lot && Math.hypot(B.lot.x - B.x, B.lot.z - B.z) < 14);
  const C = newBot({ W, at: { x: 9, z: 0, h: 0 }, k: 0.9, own: "car~12f5d8ag", car: "car~mu", rnd: dice(2) }); go(W, C, 6, () => ({ from: { a: you }, cop: false, ride: true }), (s, C) => riding(C.k)); assert.equal(C.k, "car~mu"); C.step(1 / 30, 9000, { still: true, hit: true, after: { a: you }, cop: true, ride: true }); assert.equal(C.k, COP); });

test("in the town: nowhere to put it back isn't a crash, and its plane never goes through the ground", () => { const W = town(); W.y = (x, z) => 20 + 15 * Math.sin(x / 60); const B = cop(W, { x: -250, z: -250 }), you = { k: "walk", x: 200, y: 20, z: 200, h: 0 }; go(W, B, 4, () => ({ after: { a: you }, cop: true })); assert.equal(B.k, COP);
  roads(W); Object.assign(you, { k: "heli", y: 26, up: true }); go(W, B, 40, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => { if (B.mode === "air") assert.ok(B.y > W.y(B.x, B.z) + 4.9, `${B.y - W.y(B.x, B.z)}`); you.x -= 0.4; return false; }); });

test("no listener, timer or fetch of its own", () => { assert.ok(!/addEventListener|setInterval|setTimeout|requestAnimationFrame|\bfetch\(|new Image|document\./.test(src)); });

test("the final minute: the escape artist's up in a helicopter and stays up, and in the police's plane once it's caught", () => { const W = roads(town()), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, own: "car~1", rnd: dice(5) }); let top = 0; go(W, B, 20, () => ({ from: { a: { k: "walk", x: 60, y: 0, z: 0 } }, cop: false, heli: true, go: 0.95 }), (s, B) => { if (s > 1) { assert.equal(B.k, "heli~g"); assert.ok(B.y > 12, `${B.y} m up`); } top = Math.max(top, B.y); });
  assert.ok(top < 120); B.step(0.033, 30000, { after: { a: { k: "heli~g", x: B.x + 200, y: 60, z: B.z, h: 0, up: true } }, cop: true, heli: true }); assert.equal(B.k, "plane~g"); });

test("twice as quick for its first ten seconds as the escape artist", () => { const run = go2 => { const W = town(), B = newBot({ W, at: { x: 0, z: -100, h: 0 }, own: "car~1", rnd: dice(3) }); go(W, B, 3, () => ({ from: { a: { k: "walk", x: B.x, y: 0, z: B.z - 25 } }, cop: false, go: go2 })); return Math.hypot(B.x, B.z + 100); }; const a = run(1), b = run(2); assert.ok(b > a * 1.7 && b < a * 2.4, `${a} and ${b}`); });

test("somebody's out on the water: it drives in after them and it's a police boat, then a police car again on land", () => { const W = town(), land = W.open, fit = W.fits, wet = (x, z) => z > 0; Object.assign(W, { wet, sea: true, open: (x, z, r) => land(x, z, r) && (W.sea || !wet(x, z)), fits: (x, z, h, x2, z2, h2) => fit(x, z, h, x2, z2, h2) && (W.sea || !wet(x2, z2)) });
  const B = newBot({ W, at: { x: 0, z: -40, h: 0 }, own: "car~1", seat: true, rnd: dice(3) }), you = { k: "runabout~g", x: 0, y: 0, z: 90, h: 0 }; assert.equal(B.k, "police~gls"); assert.ok(go(W, B, 20, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => B.k === "policeboat~gls" && B.z > 5) != null, "it never went in"); assert.ok(go(W, B, 20, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => gap(B, you) <= GRACE) != null, "it never got there");
  Object.assign(you, { k: "car~m", z: -120 }); assert.ok(go(W, B, 30, () => ({ after: { a: you }, cop: true, ride: true }), (s, B) => B.k === "police~gls" && B.z < -5) != null, "it never came ashore"); });

test("a handicap slows a bot by 5% a step, on foot, in its car and in the air", () => { const top = (k, seat, up) => { const W = town(), B = newBot({ W, at: { x: 0, z: -280, h: 0 }, k, grip: 1 - (1 - k) / 2, own: "car~1", cop: true, seat, rnd: dice(3) }), you = { k: up ? "plane" : seat ? "car" : "walk", x: 0, y: up ? 80 : 0, z: 0, h: 0 }; let was = null, best = 0;
    go(W, B, up ? 14 : seat ? 16 : 3, () => { you.z = B.z + 60; you.x = B.x; if (up && B.mode === "air") you.y = B.y; return { after: { a: { ...you, up } }, cop: true, ride: seat }; }, (s, B) => { if (was && was[2] === B.mode && (!up || B.mode === "air")) best = Math.max(best, Math.hypot(B.x - was[0], B.z - was[1]) * 30); was = [B.x, B.z, B.mode]; return !up && B.z > 200; }); return best; };
  for (const [seat, up, name] of [[false, false, "on foot"], [true, false, "in its car"], [true, true, "in the air"]]) { const full = top(1, seat, up); for (const n of [2, 4, 8]) { const r = top(1 - n * RULES.step, seat, up) / full; assert.ok(Math.abs(r - (1 - n * RULES.step)) < 0.06, `${name}, handicap ${n}: ${r.toFixed(2)} of its speed`); } } });

test("the police are in police cars: one caught with a hand on a parked car's door, and one that wants a car with its own left behind", () => { const you = { k: "car~m", x: 0, y: 0, z: 150, h: 0 };
  const W = town([], [{ x: 6, z: 0, h: 0 }]), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, own: "car~12f5d8ag", car: "car~mu", rnd: dice(2) }); assert.ok(go(W, B, 6, () => ({ from: { a: { ...you, z: -60 } }, cop: false, ride: true }), (s, B) => B.mode === "in") != null, "it never got to the door");
  let t = 20000; for (let i = 0; i < 60; i++) B.step(1 / 30, t += 33, { still: i < 20, hit: i < 20, after: { a: you }, cop: true, ride: true }); assert.ok(riding(B.k) ? B.k === COP : /^walk/.test(B.k), B.k); assert.notEqual(B.k, "car~mu");
  const W2 = town([], [{ x: 6, z: 0, h: 0 }]); W2.beside = (x, z) => ({ x: x + 5, z, h: 0 }); const C = newBot({ W: W2, at: { x: 0, z: 0, h: 0 }, own: "car~12f5d8ag", car: "car~mu", cop: true, rnd: dice(2) }); const got = go(W2, C, 10, () => ({ after: { a: you }, cop: true, ride: true }), (s, C) => riding(C.k)); assert.ok(got != null); assert.equal(C.k, COP); });

test("not dodging this one: no sharp turn, however near they get", () => { const turns = duck => { const W = town(), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, rnd: dice(6) }), P = { k: "walk", x: 0, y: 0, z: -4, h: 0 }; let n = 0, was = false; go(W, B, 20, () => { P.x = B.x - Math.sin(0.2) * 3.5; P.z = B.z - 3.5; return { from: { a: P }, cop: false, duck }; }, (s, B) => { const d = B.dbg().dodge; if (d && !was) n++; was = d; return false; }); return n; }; assert.ok(turns(true) > 2); assert.equal(turns(false), 0); });

test("the final minute: off down its runway, up in a few seconds, and it stays up whether it's the police or not", () => { for (const police of [true, false]) { const W = roads(town()), B = newBot({ W, at: { x: 0, z: 0, h: 0 }, own: "car~1", seat: police, rnd: dice(3) }), foe = { k: "plane~g", x: 400, y: 0, z: 0, h: 0 };
  B.step(0.033, 1000, { [police ? "after" : "from"]: { a: foe }, cop: police, heli: true }); B.runway({ x: 0, z: -400, h: 0 }, 1033); assert.equal(B.k, police ? "plane~g" : "plane~rg"); let up = null, z = null; const got = [];
  for (let t = 1066; t < 25000; t += 33) { B.step(0.033, t, { [police ? "after" : "from"]: { a: foe }, cop: police, heli: true }); if (B.mode === "air" && up == null) { up = (t - 1033) / 1000; z = B.z + 400; } got.push(B.y - W.y(B.x, B.z)); if (up != null) assert.equal(B.mode, "air", `down at ${t}`); }
  assert.ok(up > 2 && up < 4.5, `${up} s`); assert.ok(z < 90, `${z} m of runway`); for (let i = 1; i < got.length; i++) assert.ok(Math.abs(got[i] - got[i - 1]) < 1.5, `a jump of ${got[i] - got[i - 1]} m`); assert.ok(got.at(-1) > 8); } });
