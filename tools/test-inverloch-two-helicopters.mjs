// Two or more helicopters over the footy oval, and two or more people there to see it: node --test tools/test-inverloch-two-helicopters.mjs
// (Ash, 29 December 2026: "the helicopter scene is good but buggy if i have 2 ppl there, maybe the 2 helicopters or 2 players confused things")
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OVAL } from "../town3d/inverloch-players.mjs";
import * as land from "../town3d/inverloch-landing.mjs";
import * as amb from "../town3d/inverloch-ambulance.mjs";
const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-players.mjs");
const DT = 1 / 30, far = (p, q) => Math.hypot(p.a - q.a, p.b - q.b), heli = (id, a, b, up, h = 0) => ({ id, a, b, up, down: up < .9, h });

// one phone's show for so many seconds, checked all the way: nothing jumps, and nobody is walked, wheeled or driven through a helicopter. Who got a patient (and when), who was being brought in, and how often the stretcher changed its mind
function watch(helis, secs, C = land.crew(OVAL)) {
  const seen = { fed: [], eye: [], turns: 0, C }; let bed = null, man = null, van = null, roll = 0, way = 0, got = false;
  for (let t = 0; t < secs; t += DT) {
    const L = helis(t).filter(Boolean); C.see(L, DT, null, () => true); const V = C.van, down = L.filter(q => q.down);
    if (V.got && !got) seen.fed.push([down.sort((p, q) => Math.hypot(p.a - V.mid[0], p.b - V.mid[1]) - Math.hypot(q.a - V.mid[0], q.b - V.mid[1]))[0].id, t]); got = V.got;
    if (C.heli && seen.eye.at(-1) !== C.heli.id) seen.eye.push(C.heli.id);
    const w = Math.sign(+(V.roll - roll).toFixed(3)); if (w && way && w !== way) seen.turns++; if (w) way = w; roll = V.roll;
    if (V.bed && bed) assert.ok(far(V.bed, bed) < .2, `the stretcher jumps ${far(V.bed, bed).toFixed(2)} m at ${t.toFixed(1)} s`); bed = V.bed && { a: V.bed.a, b: V.bed.b };
    if (C.man && man) assert.ok(far(C.man, man) < .5, `whoever brings them in jumps at ${t.toFixed(1)} s`); man = C.man && { a: C.man.a, b: C.man.b };
    if (van?.phase !== "gone" && V.phase !== "away" && van) assert.ok(far(V, van) < .7, `the ambulance jumps at ${t.toFixed(1)} s`); van = { a: V.a, b: V.b, phase: V.phase };
    for (const q of down) { if (bed) assert.ok(far(bed, q) > 3.5, `the stretcher's ${far(bed, q).toFixed(1)} m from ${q.id}'s middle at ${t.toFixed(1)} s`); if (V.v > .05) assert.ok(far(V, q) > 7, "the ambulance is driven at one"); }
    if (C.man && C.man.sp < .3) for (const q of down) if (t - (q.at ?? 0) > 3) assert.ok(far(C.man, q) > 7.5, `standing under ${q.id}'s blades at ${t.toFixed(1)} s`);
  } return seen; }

test("two at once: each gets its own spot and its own patient, off the one ambulance, and then it drives away", () => {
  const S = watch(t => [heli("a", 0, 0, t < 40 ? 30 : 0), t > 15 && heli("b", ...land.PADS[1], t < 60 ? 30 : 0)], 260);
  assert.deepEqual(S.fed.map(f => f[0]), ["a", "b"]); assert.deepEqual(S.eye, ["a", "b"], "one's brought right down, and then the other"); assert.equal(S.turns, 3, "over and back, twice"); assert.equal(S.C.van.phase, "gone"); assert.equal(S.C.van.trips, 1); });
test("the crew's never in two minds: one beside the other, both the same way off, or both down in the same moment", () => {
  const beside = watch(t => [heli("a", 0, 0, t < 40 ? 30 : 0), heli("b", 3 * Math.sin(t * .8), 2 * Math.cos(t * .8), 14 + 12 * Math.sin(t * .5))], 200); assert.deepEqual(beside.fed.map(f => f[0]), ["a"]); assert.ok(beside.eye.length < 3, beside.eye.join()); assert.ok(beside.turns < 4, beside.turns);
  const level = watch(t => [heli("a", -12 + .05 * Math.sin(t * 9), 0, 20 + .1 * Math.sin(t * 5)), heli("b", 12, .05 * Math.cos(t * 7), 20 + .1 * Math.cos(t * 4))], 100); assert.equal(level.eye.length, 1, "it was 500 times and more"); assert.equal(level.C.van.phase, "there");
  const both = watch(() => [heli("a", -10, 0, 0), heli("b", 10, 0, 0)], 200); assert.deepEqual(both.fed.map(f => f[0]).sort(), ["a", "b"]); assert.equal(both.turns, 3); });
test("three get one each, in the order they're down; and one that lands as another's leaving still gets its own", () => {
  const three = watch(t => land.PADS.map((p, i) => heli("abc"[i], ...p, t < 40 + i * 10 ? 30 : 0)), 260); assert.deepEqual(three.fed.map(f => f[0]), ["a", "b", "c"]);
  const swap = watch(t => [t < 90 && heli("a", 0, 0, t < 40 ? 30 : t < 53 ? 0 : (t - 53) * 4), heli("b", ...land.PADS[1], t < 56 ? 30 : 0)], 260); assert.deepEqual(swap.fed.map(f => f[0]), ["a", "b"]); });
test("one patient for each time you come down, and up and down again gets another on the ambulance's next way in", () => {
  const S = watch(t => [heli("a", 0, 0, t < 40 ? 30 : t < 110 ? 0 : t < 112 ? 5 : 0)], 400); assert.deepEqual(S.fed.map(f => f[0]), ["a", "a"]); assert.equal(S.C.van.trips, 2); });
test("wherever the first is standing, the next is brought down clear of it, by somebody who's out of everybody's way", () => { const line = amb.way(amb.IN, amb.ROAD);
  for (const first of [...land.PADS, [4, 9], [-9, -2]]) for (let k = 0; k < 8; k++) { const C = land.crew(OVAL), w = k / 4 * Math.PI, A = heli("a", ...first, 0), B = heli("b", Math.sin(w) * 55, Math.cos(w) * 45, 30); for (let i = 0; i < 1500; i++) C.see([A, B], DT, null, () => true);
    const pad = C.heli.pad, at = `${first} from ${k}`; assert.equal(C.heli.id, "b", at); assert.ok(Math.hypot(pad[0] - A.a, pad[1] - A.b) >= land.CLOSE, `${at}: blades clear`); assert.ok(far(C.man, A) > land.OFF - .1, `${at}: they're clear of the one that's down`); assert.ok(Math.abs(Math.hypot(C.man.a - pad[0], C.man.b - pad[1]) - land.STAND) < .6, `${at}: across the spot from you`);
    assert.ok(line.slice(-60).every(p => Math.hypot(C.man.a - p[0], C.man.b - p[1]) > 3), `${at}: out of the ambulance's way`); const f = C.van.route({ a: pad[0], b: pad[1], h: 0 }); assert.ok(f.ok, `${at}: and the stretcher can get there`); } });
test("the stretcher goes round one that's standing in between, and the ambulance waits for any that's in its way", () => {
  const S = watch(() => [heli("a", 0, 10, 0), heli("b", 5, -4, 0)], 220); assert.deepEqual(S.fed.map(f => f[0]).sort(), ["a", "b"]);
  assert.equal(amb.round([0, 0], [0, 20], [[9, 10]]), null); assert.equal(amb.round([0, 0], [0, 20], [[0, 30]]), null); const bend = amb.round([0, 0], [0, 20], [[1, 10]]); assert.ok(Math.abs(Math.hypot(bend[0] - 1, bend[1] - 10) - 8) < 1e-9 && bend[0] < 0, "the short way round");
  const C = land.crew(OVAL), A = heli("a", 0, 0, 30), B = heli("b", 27.8, -44, 2); B.down = false; for (let i = 0; i < 900; i++) C.see([A, B], DT); assert.equal(C.van.phase, "in"); assert.ok(C.van.v < .05 && far(C.van, B) > 8, "it isn't B's turn, and it still waits for B"); B.up = 30; for (let i = 0; i < 700; i++) C.see([A, B], DT); assert.equal(C.van.phase, "there"); });
test("somebody getting out, back in, or swapping who's flying doesn't start it again, and one with nobody in it any more isn't a second one", () => {
  const S = watch(t => [t < 45 ? heli("a", 0, 0, t < 40 ? 30 : 0) : t < 45.8 ? null : heli(t < 60 ? "@1" : "c", .3, 0, 0)], 200); assert.equal(S.fed.length, 1); assert.equal(S.C.times, 1); assert.equal(S.C.van.phase, "gone"); assert.equal(S.C.all.length, 1); });

// ---- two phones and more. Each sees the others' helicopters late, and hears their word late, and not all of it
function town(ids, helis, { lag = .2, lost = .1, seed = 7 } = {}) {
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, post = [], P = ids.map(id => { const C = land.crew(OVAL); return { id, C, J: land.together(C), here: null }; });
  return { P, sent: 0, run(from, to, each) { for (let t = from; t < to; t += DT) { for (const m of post.filter(m => m.at <= t)) { post.splice(post.indexOf(m), 1); const p = P.find(p => p.id === m.to); if (p.here) p.J.got(m.word, m.from, t); }
      for (const p of P) { const was = p.here; p.here = p.on(t); if (!p.here) { if (was) p.C.reset(); continue; } const send = word => { this.sent++; assert.ok(JSON.stringify(word).length < 700, "a small message"); assert.ok(land.hear(JSON.parse(JSON.stringify(word))), `it's one they'd take: ${JSON.stringify(word)}`); for (const q of P) if (q !== p && rnd() > lost) post.push({ to: q.id, from: p.id, word: JSON.parse(JSON.stringify(word)), at: t + lag * (.5 + rnd()) }); };
        p.J.tick(t, p.id, send); p.C.see(helis(t).filter(Boolean).map(h => h.id === p.id ? h : helis(t - lag).find(q => q && q.id === h.id)).filter(Boolean), DT, null, () => true); }
      each?.(t, P); } } }; }
const same = (p, q) => { const [A, B] = [p.C, q.C], v = A.van.phase === B.van.phase && Math.hypot(A.van.a - B.van.a, A.van.b - B.van.b) < 6, s = !A.van.bed === !B.van.bed && (!A.van.bed || far(A.van.bed, B.van.bed) < 3), m = !A.man === !B.man && (!A.man || far(A.man, B.man) < 6); return v && s && m && A.heli?.id === B.heli?.id; };

test("two phones show the same thing, from wherever each comes in: the same ambulance in the same place, for the same helicopter", () => {
  for (const [late, ids] of [[0, "ab"], [20, "ab"], [20, "ba"], [45, "ab"], [45, "ba"], [70, "ba"]]) { const fly = t => [heli(ids[0], 0, 0, t < 40 ? 30 : 0), t > late && heli(ids[1], ...land.PADS[1], t < Math.max(62, late + 12) ? 30 : 0)], T = town([...ids], fly), [p, q] = T.P; p.on = () => true; q.on = t => t > late; let off = 0, n = 0;
    T.run(0, 200, t => { if (t < late + 3) return; n++; if (!same(p, q)) off++; }); assert.ok(off / n < .06, `${ids}, ${late} s later: different ${(off / n * 100).toFixed(1)}% of the time (it was 83%)`); assert.equal(p.J.lead !== q.J.lead, p.C.busy, "one of them tells the other"); assert.ok(T.sent < 200 * 2.2, "twice a second"); } });
test("while it's kept level with somebody else's, nothing's seen to jump", () => { const fly = t => [heli("a", 0, 0, t < 40 ? 30 : 0), heli("b", ...land.PADS[1], t < 62 ? 30 : 0)], T = town(["b", "a"], fly), [, q] = T.P; T.P[0].on = T.P[1].on = () => true; let was = null; const at = o => o && { a: o.a, b: o.b, h: o.h };
  T.run(0, 200, t => { const now = { van: at(q.C.van), bed: at(q.C.van.bed), man: at(q.C.man) }, V = q.C.van; if (was) for (const [k, most] of [["van", .9], ["bed", .3], ["man", .5]]) if (was[k] && now[k] && V.phase !== "away" && V.phase !== "gone") assert.ok(far(was[k], now[k]) < most, `the ${k} jumps ${far(was[k], now[k]).toFixed(2)} m at ${t.toFixed(1)} s`); was = now; }); });
test("if whoever's telling it goes, somebody else carries on from there, and two who both start telling it settle on one", () => {
  const fly = t => [t < 50 && heli("a", 0, 0, t < 40 ? 30 : 0), heli("b", ...land.PADS[1], t < 62 ? 30 : 0), heli("c", ...land.PADS[2], 25)], T = town(["a", "b", "c"], fly), [a, b, c] = T.P; a.on = t => t < 50; b.on = c.on = () => true; let phase = null; T.run(0, 50, () => { phase = b.C.van.phase; }); assert.ok(a.J.lead && !b.J.lead && !c.J.lead); assert.equal(phase, "there");
  let back = 0; T.run(50, 120, t => { if (b.C.van.phase === "in" || b.C.van.phase === "away") back++; }); assert.equal(back, 0, "it doesn't start again"); assert.equal([b, c].filter(p => p.J.lead).length, 1); assert.ok(b.J.lead, "the lower name"); assert.ok(same(b, c)); assert.equal(b.C.times, 1); });
test("on your own there's nobody to tell and nothing to wait for", () => { const C = land.crew(OVAL), J = land.together(C); let i = 0; for (; !C.on; i++) { J.tick(i * DT, "me", null); C.see([heli("me", 0, 0, 30)], DT); } assert.equal(i, 1); for (; i < 300; i++) { J.tick(i * DT, "me", null); C.see([heli("me", 0, 0, 30)], DT); } assert.equal(J.following, false); assert.ok(C.man && C.van.busy); });
test("a word that isn't one is let go by: it comes through a public broker", () => { const C = land.crew(OVAL); for (let i = 0; i < 1400; i++) C.see([heli("a", 0, 0, i < 1100 ? 30 : 0)], DT); const good = JSON.parse(JSON.stringify(C.tell())); assert.ok(land.hear(good)); assert.ok(land.hear(good).to);
  for (const bad of [null, undefined, 1, "x", {}, [], [1], good.slice(1), [2, ...good.slice(1)]]) assert.equal(land.hear(bad), null); const swap = (i, v) => good.map((q, k) => k === i ? v : q); for (const v of [null, NaN, "1", 1e9, [], [1], ["a", 1], {}, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]) for (const i of [2, 3, 4, 5, 6, 7, 8]) assert.equal(land.hear(swap(i, v)), null, `${i}: ${JSON.stringify(v)}`); assert.equal(land.hear(swap(9, Array(40).fill(good[8]))), null);
  for (const [i, v] of [[0, 9], [0, "in"], [0, 1.5], [1, -4], [2, Infinity], [4, -1], [6, NaN], [8, [1, 2]], [9, "x"]]) { const van = [...good[2]]; van[i] = v; assert.equal(land.hear(swap(2, van)), null, `van ${i}: ${v}`); }
  // (and one that's in order but nonsense can't break it: any phase, any distance)
  for (const ph of [0, 1, 2, 3, 4, 5]) for (const n of [0, 900]) { const D = land.crew(OVAL), J = land.together(D), M = Object.fromEntries(Object.entries({ ...land.COUNT, ...land.VAN }).map(([k, c]) => [k, new Float32Array(c * 16)])), out = (a, b) => [a, b]; J.got(swap(2, [ph, n, n, n, n, n, n, 1, 0, 0]), "z", 0); for (let i = 0; i < 90; i++) { J.tick(i * DT, "a", null); D.see([heli("a", 0, 0, 0)], DT, null, () => true); land.draw(D, M, out, (a, b) => Math.atan2(a, b), () => 0); land.park(D.van, M, out, (a, b) => Math.atan2(a, b), () => 0); for (const a of Object.values(M)) assert.ok(a.every(Number.isFinite)); } } });

test("the page: only helicopters that are really there, and the word goes round", () => {
  assert.match(src, /takenBy/, "not your copy of one somebody else is flying"); assert.match(src, /locked/, "nor one that's still hidden"); assert.match(app, /T\.players\.tell = /); assert.match(app, /T\.players\?\.heard\?\.\(/); assert.match(app, /room\.makeAction\("oval"\)/); });
test("somebody's in the town's helicopter and you've another: theirs is still there when they get out", () => {
  const body = app.match(/const heliToo = [\s\S]*?const heliOff = .*\n/)[0], make = (place, tag = false) => { const planes = [{ heli: true, x: 0, z: 200, home: { x: 0, z: 0 } }, { heli: true, gold: true, x: 5, z: 0, home: { x: 5, z: 0 } }], gone = [], T = { cfg: { place }, tag: { active: () => tag } }, planeAt = home => ({ home, x: home.x, z: home.z, heli: true, parts: { remove: () => gone.push(home.x) } }); return { planes, gone, ...Function("T", "planes", "planeAt", "showPlane", "plane", `${body}; return { heliToo, heliOff };`)(T, planes, planeAt, () => {}, null) }; };
  const A = make("inv"), one = A.heliToo(3, 4, false); assert.ok(one?.extra && A.planes.includes(one), "they've got in it where it lives, and ours is out"); assert.equal(one.takenBy, null); assert.equal(A.heliToo(300, 300, false), null, "not just anywhere"); assert.ok(A.heliToo(300, 300, true), "unless they were in it when we came"); for (let i = 0; i < 9; i++) A.heliToo(300, 300, true); assert.equal(A.planes.length, 5, "three at most"); A.heliOff(one); assert.ok(!A.planes.includes(one)); assert.deepEqual(A.gone, [3]);
  assert.equal(make("moo").heliToo(3, 4, true), null); assert.equal(make("inv", true).heliToo(3, 4, true), null, "Escape Artist hands them out itself"); assert.match(app, /if \(!obj && k === "heli"\) obj = heliToo\(x, z, first\);/); assert.match(app, /if \(obj\.extra && \(gone \|\| /); });
