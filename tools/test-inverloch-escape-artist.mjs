// Escape Artist's rules, played out between several pretend phones whose words to each other come twice, late, in any order, or not at all
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { doubled, doubleOf, gloatFor, goldAt, RULES, HOMES, SEEN, botName, isBot, throwDice, STATION, STREAKS, boxes, chainOf, fmt, gap, met, gold, newGame, placed, points, rank, story, extras, riding, seenAt, settled, speeds, LEVELS, levelOf, standings, streak } from "../town3d/escape-artist.mjs";
import * as MOTO from "../town3d/motorbikes.mjs";
import { KINDS as UNITS } from "../town3d/service-vehicles.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), near = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) <= e, `${a} is about ${b}`);
const at = (k, x, z = 0, h = 0, y = 0) => ({ k, x, y, z, h });

test("the rules Ash asked for", () => { assert.equal(RULES.secs, 600); assert.deepEqual(doubleOf(), [420, 540]); assert.equal(RULES.high, 200); assert.equal(RULES.stun, 3); assert.equal(RULES.grace, 5); assert.equal(RULES.rush, 6); assert.equal(RULES.twice, 2); assert.equal(RULES.top, 0.95); assert.equal(RULES.gloat, 4); assert.equal(RULES.gloated, 4); assert.equal(RULES.gloatCd, 30); assert.equal(RULES.gloatFrom, 20); assert.deepEqual([1, 2, 3, 4, 5, 6, 12].map(gloatFor), [5, 5, 4.5, 4, 3.5, 3.5, 3.5]); assert.equal(RULES.land, 5); assert.equal(RULES.reach, 1); assert.equal(RULES.steps, 8); assert.equal(RULES.step, 0.05); assert.equal(RULES.free, 30); assert.equal(RULES.each, 5); });
// what everyone's times come to: the whole game, or as far as it got, less the first one's opening seconds with it (up to 30), which don't count
const adds = (g, e = 1e-6) => near(g.table().reduce((n, r) => n + r.secs, 0), Math.min(g.end, RULES.secs) - Math.min(RULES.free, g.chain[1]?.t ?? g.end), e);

test("the first escape artist, picked by chance, has nothing for the first 30 seconds. Whoever catches them scores from then on", () => {
  const ids = ["a", "b"]; assert.deepEqual(standings(ids, chainOf([], "a"), 29).map(r => r.secs), [0, 0]); assert.equal(standings(ids, chainOf([], "a"), 50)[0].secs, 20);
  const early = chainOf([{ n: 1, by: "b", from: "a", t: 12 }, { n: 2, by: "a", from: "b", t: 20 }], "a"); assert.deepEqual(standings(ids, early, 25).map(r => [r.id, r.secs]), [["b", 8], ["a", 5]]);  // (caught at 12, so nothing. b's 8 count, and so does a's second go, 30 seconds up or not)
  let t = 0; const g = newGame({ id: "g", me: "a", ids, first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: () => null }); t = 10000; near(g.free(), 20); t = 31000; assert.equal(g.free(), 0); t = 12000; g.got(["catch", "g", 1, "a", 11], "b"); assert.equal(g.free(), 0); });

test("1 m in the attacker's favour, measured edge to edge", () => {
  near(gap(at("walk", 0), at("walk~a1", 1.6)), 1); assert.ok(met(at("walk", 0), at("walk", 0), at("walk", 1.6), at("walk", 1.6))); assert.ok(!met(at("walk", 0), at("walk", 0), at("walk", 1.65), at("walk", 1.65)));
  assert.equal(gap(at("walk", 0), at("walk", 0.2)), 0); assert.equal(gap(at("walk", 0), at("walk", 50)), Infinity); });

test("ramming a car or a plane counts, whichever end of it you hit", () => {
  assert.equal(gap(at("car~m", 0), at("car~o", 0, 4)), 0); near(gap(at("car", 0), at("car", 0, 5.5)), 1); near(gap(at("car", 0), at("car", 2.9)), 1);  // (nose to tail, and side by side)
  near(gap(at("car", 0, 0, Math.PI / 2), at("walk", 3.55)), 1);  // (a car facing along x: its nose is 2.25 m out)
  assert.equal(gap(at("plane", 0), at("plane", 9)), 0); near(gap(at("goldplane", 0), at("plane", 12.6)), 1);  // (wingtips)
  assert.ok(gap(at("plane", 0, 0, 0, 30), at("car", 0)) > 25); near(gap(at("heli", 0, 0, 0, 3), at("walk", 0)), 1.2);  // (straight over the top, too high)
  assert.equal(gap(at("bus", 0), at("van", 2.4, 6)), 0); near(gap(at("walk", 0), at("plane", 5, 0.2)), 0.15); });  // (the last: stood under its wing)

test("the wing's out to the side and the tail's behind: a corner of the box round a plane isn't the plane", () => { assert.ok(gap(at("walk", 4.5, -4), at("plane", 0)) > 1.5); assert.ok(gap(at("walk", 0.5, -4), at("plane", 0)) < 1); });

test("every ride the other players can see has a size, and anyone on foot is a person whatever they're wearing", () => {
  const kinds = app.match(/const RIDEK = new Set\(\[([^\]]*), \.\.\.Object\.keys\(T\.unitKit\?\.KINDS \|\| \{\}\)\]\)/); assert.ok(kinds); for (const k of [...JSON.parse(`[${kinds[1]}]`), ...Object.keys(UNITS)]) assert.ok(riding(k), k); for (const k of ["walk", "walk~abc", "builder", "chef~x", "sesp", "ghost", ""]) assert.ok(!riding(k), k); assert.notEqual(boxes("ses~bl"), boxes("ses~l")); assert.notEqual(boxes("moto~sw"), boxes("moto~s")); });

test("a motorbike, and the jet ski it turns into, are as big as they're drawn with someone on", () => { for (const k of ["s", "c", "t"]) for (const wet of [false, true]) { const [[w, back, front, , top]] = boxes(`moto~${k}${wet ? "w" : ""}`), L = [...MOTO.riding(k), ...(wet ? MOTO.ski(k) : [])], at = MOTO.pose(k, MOTO.ID, { wet }), big = [0, 0, 0, 0];
  L.forEach((p, i) => { const M = at[i] || MOTO.ID; if (!M[0] && !M[5] && !M[10]) return; for (let j = 0; j < p.positions.length; j += 3) { const [x, y, z] = MOTO.at(M, p.positions.slice(j, j + 3)); big[0] = Math.max(big[0], Math.abs(x)); big[1] = Math.min(big[1], z); big[2] = Math.max(big[2], z); big[3] = Math.max(big[3], y); } });
  near(w, big[0], 0.12); near(back, big[1], 0.2); near(front, big[2], 0.21); near(top, big[3], 0.25); } });

test("going right through someone between two frames is a catch", () => {
  const a0 = at("car", 0, -6), a1 = at("car", 0, 6), q = at("walk", 1.5, 0); assert.ok(met(a0, a1, q, q)); assert.ok(!met(at("car", 0, -6), at("car", 0, -4), q, q)); assert.ok(!met(at("walk", 0, 0), at("walk", 0, 90), at("walk", 0.2, 40), at("walk", 0.2, 40))); });  // (90 m in a frame is a jump, not a run)

test("who has it comes out the same whatever order the catches came in", () => {
  const Q = [{ n: 1, by: "b", from: "a", t: 10 }, { n: 1, by: "c", from: "a", t: 10.4 }, { n: 2, by: "a", from: "b", t: 20 }, { n: 2, by: "d", from: "c", t: 15 }, { n: 3, by: "c", from: "a", t: 31 }, { n: 3, by: "b", from: "a", t: 31 }];
  for (let i = 0; i < 50; i++) { const L = Q.slice().sort(() => Math.random() - 0.5), C = chainOf(L, "a"); assert.deepEqual(C.map(c => c.id), ["a", "b", "a", "b"]); }  // (the earlier one; a dead heat goes to the lower id; and d caught someone who never had it)
  assert.deepEqual(chainOf([{ n: 1, by: "b", from: "a", t: RULES.secs }], "a").length, 1); });  // (after time)

test("the most points win, with the ones from 7 to 9 minutes counted twice, and everyone's times add up to the game", () => {
  const C = chainOf([{ n: 1, by: "b", from: "a", t: 40 }, { n: 2, by: "a", from: "b", t: 200 }], "a"), R = standings(["a", "b", "c"], C, 600); assert.deepEqual(R, [{ id: "a", pts: 106, secs: 410 }, { id: "b", pts: 32, secs: 160 }, { id: "c", pts: 0, secs: 0 }]);
  assert.deepEqual(standings(["a", "b"], C, 50).map(r => [r.id, r.secs]), [["a", 10], ["b", 10]]); assert.equal(fmt(160), "2:40"); assert.equal(fmt(0), "0:00"); assert.equal(fmt(59.99), "0:59"); });

// n phones on one clock. lag: ms, each message comes twice; lose: how often one of the two is lost. off: how far out each phone's start is (ms). move(id, secs): where they are. drop:
// when someone goes for good (secs). cut: { id: [[from, to], ...] }, when a phone's cut off, hearing nothing and not heard. Someone not heard for 15 s has left town, as in townPeers
function play({ ids, first = 0, lag = [40, 300], lose = 0, off = () => 0, move, until = RULES.secs + RULES.final + 6, dt = 50, drop = {}, cut = {}, seed = 1 }) {
  let t = 0, r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, post = [], log = [], gone = new Set(), G = {}, names = ids;
  const isCut = (id, ms) => (cut[id] || []).some(([a, b]) => ms >= (a + 7) * 1000 && ms < (b + 7) * 1000), lost = id => (cut[id] || []).some(([a, b]) => t >= (a + 22) * 1000 && t < (b + 7) * 1000); let said = 0;
  const say = who => d => { said++; if (isCut(who, t)) return; for (const to of names) if (to !== who) for (let k = 0; k < 2; k++) if (rnd() >= lose) post.push({ at: t + lag[0] + rnd() * (lag[1] - lag[0]) + k * 400 * rnd(), to, from: who, d: JSON.stringify(d) }); };
  for (const id of ids) G[id] = newGame({ id: "g", me: id, ids, first: ids[first], t0: 7000 + off(id), send: say(id), now: () => t, here: q => !gone.has(q) && !lost(q) && !lost(id), body: q => gone.has(q) && q !== id ? null : move(q, (t - 7000 - (q === id ? 0 : 300)) / 1000, G),
    on: Object.fromEntries(["go", "mine", "lost", "beaten", "passed", "news", "left", "time", "over"].map(k => [k, (...a) => log.push({ t: (t - 7000) / 1000, id, k, a })])) });
  for (; t < (until + 7) * 1000; t += dt) { for (const id of ids) if (drop[id] != null && t >= (drop[id] + 7) * 1000) gone.add(id);
    for (let i = post.length - 1; i >= 0; i--) if (post[i].at <= t) { const p = post.splice(i, 1)[0]; if (!gone.has(p.to) && !isCut(p.to, t)) G[p.to].got(JSON.parse(p.d), p.from); } for (const id of ids) if (!gone.has(id)) G[id].step(); }
  return { G, log, said, live: ids.filter(id => !gone.has(id)) }; }
const same = ({ G, live }) => { const all = live.map(id => JSON.stringify([G[id].chain, G[id].fin])); assert.equal(new Set(all).size, 1, all.join("\n")); for (const id of live) assert.equal(G[id].state, "done"); return G[live[0]]; };

test("two players: caught, stunned for three seconds, then the chase is on the other way", () => {
  // b stands still. a walks up to b at 1.4 m a second from 20 m off, b has it first
  const { G, log } = play({ ids: ["a", "b"], first: 1, move: (q, s) => q === "a" ? at("walk", Math.max(1, 20 - s * 1.4)) : at("walk", 0) }), g = same({ G, live: ["a", "b"] });
  assert.equal(g.chain[1].id, "a"); near(g.chain[1].t, 13.3, 0.4); const lost = log.find(e => e.k === "lost"); assert.equal(lost.id, "b"); assert.deepEqual(lost.a, ["a"]);
  for (let i = 2; i < g.chain.length; i++) assert.ok(g.chain[i].t - g.chain[i - 1].t >= 3, `catch ${i} came ${g.chain[i].t - g.chain[i - 1].t} s after the one before it`);  // (they're still within reach, so it goes back and forth, and never quicker than the stun)
  adds(g); });

test("nobody can be caught in the first five seconds", () => { const { G } = play({ ids: ["a", "b"], move: () => at("walk", 0), until: 12 }); assert.ok(G.a.chain[1].t >= 5); near(G.a.chain[1].t, 5, 0.2); });

test("four in a scrum, on bad phone reception, with clocks half a second out: everyone still ends with the same list", () => {
  for (let seed = 1; seed <= 12; seed++) { const ids = ["d", "b", "a", "c"], ph = { a: 0, b: 1.7, c: 3.1, d: 4.9 }, r = play({ ids, first: seed % 4, seed: seed * 7919, lose: 0.35, lag: [60, 700], off: id => ph[id] * 100, move: (q, s) => at(q === "c" ? "car~m" : "walk", 9 * Math.sin(s * 0.31 + ph[q]), 7 * Math.cos(s * 0.23 + ph[q] * 2), s) }), g = same(r);
    assert.ok(g.chain.length > 5, `${g.chain.length} catches`); adds(g); for (let i = 1; i < g.chain.length; i++) assert.ok(g.chain[i].t >= g.chain[i - 1].t && g.chain[i].id !== g.chain[i - 1].id); } });

test("two touch at once: one has it, and the other's told someone got there first", () => {
  let beaten = 0; for (let seed = 1; seed <= 20; seed++) { const { G, log } = play({ ids: ["a", "b", "c"], seed: seed * 104729, lag: [150, 500], move: (q, s) => q === "a" ? at("walk", 0) : at("walk", (q === "b" ? 1 : -1) * Math.max(1.2, 9 - s)), until: 20 });
    const heard = id => JSON.stringify(G[id].chain.filter(c => c.t < 17)); assert.equal(heard("b"), heard("c")); assert.equal(heard("a"), heard("b")); beaten += log.some(e => e.k === "beaten") ? 1 : 0; assert.ok(!log.some(e => e.k === "beaten" && e.id === "a")); } assert.ok(beaten > 3, `${beaten} of 20`); });

test("the escape artist goes, or their phone's put away: it goes to whoever's had it least, with nobody stunned", () => {
  const { G, log } = play({ ids: ["a", "b", "c"], drop: { a: 60 }, move: (q, s) => at("walk", { a: 0, b: 40, c: -40 }[q]) }), g = same({ G, live: ["b", "c"] });
  assert.equal(g.chain.length, 2); assert.equal(g.chain[1].id, "b"); assert.equal(g.chain[1].left, true); near(g.chain[1].t, 61, 1.2); assert.ok(!log.some(e => e.k === "lost")); assert.equal(g.table()[0].id, "b"); { const T = settled(g.ids, g.chain).t; near(g.end, T, 1.2); near(g.table()[0].secs, T - 61, 1.2); } assert.equal(g.early, "b"); });

const spread = { a: 0, b: 40, c: -40, d: 80 };  // (nobody near anybody)
test("a catch made while cut off, that nobody ever hears about, is taken back, and the game that went on without them stands", () => {
  // d gets to a at 10 s, but has been cut off since 9. b gets to a at 13. d's back at 23
  const near0 = { d: s => s > 10 && s < 12, b: s => s > 13 && s < 14 }, r = play({ ids: ["a", "b", "c", "d"], cut: { d: [[9, 23]] }, move: (q, s) => at("walk", near0[q]?.(s) ? 1.2 : spread[q]) }), g = same(r);
  assert.deepEqual(g.chain.map(c => c.id), ["a", "b"]); near(g.chain[1].t, 13.1, 0.3); assert.ok(r.log.some(e => e.id === "d" && e.k === "mine")); assert.ok(r.log.some(e => e.id === "d" && e.k !== "mine" && e.t > 16 && e.t < 18)); assert.equal(g.table().find(q => q.id === "d").secs, 0); });

test("cut off for a few seconds, a catch still counts, from when it was made", () => {
  const r = play({ ids: ["a", "b", "c"], cut: { b: [[9, 14]] }, move: (q, s) => at("walk", q === "b" && s > 10 && s < 11 ? 1.2 : spread[q]) }), g = same(r); assert.deepEqual(g.chain.map(c => c.id), ["a", "b"]); near(g.chain[1].t, 10.1, 0.3); });

test("the escape artist's phone is cut off for ten seconds: the others pass it on, and they find out when they're back", () => {
  const r = play({ ids: ["a", "b", "c"], cut: { a: [[20, 31]] }, move: q => at("walk", spread[q]) }), g = same(r); assert.equal(g.chain.length, 2); assert.equal(g.chain[1].left, true); near(g.chain[1].t, 28.5, 1.7); assert.ok(r.log.some(e => e.id === "a" && e.k === "passed" && e.t > 30)); assert.ok(!r.log.some(e => e.k === "lost")); });

test("two players and a bad patch: neither's handed it for the other going quiet, and it carries on", () => { const r = play({ ids: ["a", "b"], cut: { b: [[20, 32]] }, move: q => at("walk", spread[q]) }), g = same(r); assert.equal(g.chain.length, 1); });

test("bad patches all round, all game: every phone still ends with the same list, and nobody shouts", () => {
  for (let seed = 1; seed <= 15; seed++) { let r = seed * 48271; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, ids = ["a", "b", "c", "d"], ph = { a: 0, b: 1.7, c: 3.1, d: 4.9 }, cut = Object.fromEntries(ids.map(id => [id, [0, 1, 2, 3, 4, 5].map(i => { const a = 20 + i * 85 + rnd() * 60; return [a, a + 3 + rnd() * 10]; })]));
    const g0 = play({ ids, first: seed % 4, seed: seed * 7919, lose: 0.25, lag: [60, 600], cut, off: id => ph[id] * 90, move: (q, s) => at("walk", 14 * Math.sin(s * 0.21 + ph[q]), 11 * Math.cos(s * 0.17 + ph[q] * 2)) }), g = same(g0);
    adds(g); assert.ok(g.chain.length > 3); assert.ok(g0.said < 4 * (RULES.secs + 6) * 1.2, `${g0.said} words`); } });

test("a phone that only went quiet comes back as one of the chasers", () => {
  let t = 0; const out = [], g = newGame({ id: "g", me: "a", ids: ["a", "b", "c"], first: "a", t0: 0, send: d => out.push(d), now: () => t, here: () => true, body: () => null, on: { passed: to => out.push(["passed", to]), lost: () => out.push(["lost"]) } });
  t = 10000; g.step(); t = 40000; g.got(["at", "g", 40, 0, ["a", "b", "c"], [], [[1, 18.5, 1]]], "b"); assert.equal(g.it(), "b"); assert.deepEqual(out.at(-1), ["passed", "b"]); assert.equal(g.stunTil, 0); });

test("everyone else leaves: the game's over, there and then. If they've only gone quiet, it's given 40 seconds", () => { let t = 0, over = 0; const g = newGame({ id: "g", me: "a", ids: ["a", "b"], first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: () => null, on: { over: () => over++ } });
  for (; t < 30000; t += 100) g.step(); g.got(["out", "g"], "b"); for (; t < 34000; t += 100) g.step(); assert.equal(g.state, "done"); assert.equal(over, 1); near(g.end, 30, 1.2); near(g.table()[0].secs, 0, 1.2);
  const { G } = play({ ids: ["a", "b"], drop: { b: 30 }, move: q => at("walk", q === "a" ? 0 : 50), until: 80 }); assert.equal(G.a.state, "done"); assert.ok(G.a.alone); near(G.a.table()[0].secs, 40, 3); });

test("a phone that was asleep puts its clock right from the list", () => { let t = 0; const g = newGame({ id: "g", me: "a", ids: ["a", "b"], first: "b", t0: 0, send() {}, now: () => t, here: () => true, body: () => null }); t = 20000; g.step(); g.got(["at", "g", 95, 1, ["a", "b"], [], []], "b"); near(g.secs(), 95); g.got(["ok", "g", 94, 7], "b"); near(g.secs(), 95); g.got(["ok", "g", 95.6, 7], "b"); near(g.secs(), 95.6); });

test("rubbish from another player is ignored", () => { let t = 6000; const g = newGame({ id: "g", me: "a", ids: ["a", "b"], first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: () => null }); g.step();
  for (const [raw, who] of [[["catch", "g", 1, "a", 5.5], "x"], [["catch", "g", 1, "a", -4], "b"], [["catch", "g", 1, "a", "5"], "b"], [["catch", "g", 0, "a", 5], "b"], [["catch", "g", 1, "zz", 5], "b"], [["pass", "g", 1, "a", 5, "zz"], "b"], [["ok", "g", "x", null, {}], "b"], [["at", "g", "x", 0, null, null, null], "b"], [["at", "g", 5, 0, [], [], [null, [9, 5], ["a", 5]]], "b"], [["what"], "b"]]) assert.doesNotThrow(() => g.got(raw, who));
  assert.equal(g.it(), "a"); g.got(["catch", "g", 1, "a", 5.5], "b"); assert.equal(g.it(), "b"); });

test("in the town: only on foot and in what you drive yourself, held still by what the sticks reach and not the sticks", () => {
  for (const want of ['makeAction("tag")', "T.tag?.frame();", "T.tag?.dispose(); T.tag = null;", "(F.pin || F.numbTil > performance.now()) && F.walk", "const tick = dt0 => F.numbTil > performance.now() ? numb(dt0) : steer(dt0);", "No Sky view in Escape Artist."]) assert.ok(app.includes(want), want);
  assert.ok(app.match(/for \(const q of mates\)/g)?.length === 2, "no riding with another player"); assert.ok(app.includes("remoteMesh && !alone"), "no drone"); assert.ok(app.includes("alone ? null : T.traffic?.bus"), "no bus"); });

test("no listener of its own that could hold up a thumb, and nothing fetched", () => { const src = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"); // (Request air support goes on the finger landing, as a phone sends no click while the other thumb's down. It's passive, so nothing waits on it)
  const L = src.match(/addEventListener\("(touch|pointer|mouse|wheel)[^\n]*/g) || []; assert.equal(L.length, 2); assert.match(L[1], /^addEventListener\("pointerdown", e => \{ if \(e\.pointerType !== "mouse"\) powers\.use\(\); \}, \{ passive: true \}\)/); assert.match(L[0], /^addEventListener\("pointerdown", e => \{ if \(e\.pointerType !== "mouse"\) airSupport\(\); \}, \{ passive: true \}\)/); assert.ok(!/\bfetch\(|setInterval\(|new Image|FontFace/.test(src)); });

const src = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8");
test("the police start at the station, clear of one another", () => { assert.ok(STATION.bays.length >= 6);
  for (const [i, [x, z, h]] of STATION.bays.entries()) { assert.ok(Math.hypot(x - STATION.x, z - STATION.z) < 32, `${i}`); for (const [a, b, c] of STATION.bays.slice(i + 1)) assert.ok(gap(at("police", x, z, h), at("police", a, b, c)) > 0.4, `${x} and ${a}`); }
  assert.ok(src.includes("[x, z, h] = first || !g.late ? spotFor(g, me()) : bay(g);")); });

test("the escape artist sees a light in the sky over each of the police, and nothing else pointing at them: no arrow, no pointers at the edges, no names", () => { assert.ok(src.includes('const mine = g.it() === me() && (g.state === "on" || g.state === "wait")')); assert.ok(src.includes("haloMake(lights(g));")); assert.ok(src.includes("T.car.tagWall = null; solid = []; haloOff();")); assert.ok(src.includes('if (g.state === "on" && !mine && !four) to = body(A);')); assert.ok(src.includes('way.classList.toggle("off", !to || !p || ')); assert.ok(src.includes("body.bstagit .bs-peer.bs-player, body.bstagit .bs-peer-edge { visibility: hidden !important; }"));
  for (const want of ['className = "bs-peer-edge"', "bs-peer bs-player"]) assert.ok(app.includes(want), want); });

test("your police car and the ordinary one it turns into, and the plane: made as the game starts, swapped by which shows, and nobody else's to take", () => {
  for (const want of ["C.copReady = ", "C.copPut = ", "C.copLook = ", "C.copSwap = ", "C.copAir = ", "C.copOff = ", 'if (taken.has(id) || /g/.test(lc || "")) return;', "if (G.cop) return copShow(G);", 'car.own?.cop ? (car.own.civ ? (car.boat ? "runabout~g" : "car~" + car.own.carKind + car.own.carHex.slice(1) + "g") : (car.boat ? "policeboat~g" : "police~g") + (sesLit ? "l" : "") + (sesWail ? "s" : ""))', "const L = planes.filter(P => P.locked && !P.cop"]) assert.ok(app.includes(want), want);
  const look = app.slice(app.indexOf("C.copLook = "), app.indexOf("const copTick = ")); assert.ok(!/addParts|\.hidden|fetch/.test(look), "a catch makes nothing, and moves nothing on the page");
  const tick = app.slice(app.indexOf("const copTick = "), app.indexOf("// air support: out of whatever")); assert.ok(tick.includes("!F.joys?.some(j => j.held())"), "Code 1 and Lights wait for the thumbs");
  // (and there are none in a game: Ash, 29 December 2026, "Remove the lights and code 1 btn whilst in escape artist")
  assert.ok(tick.includes("const off = C.tagOn || !sirens();")); assert.ok(app.includes('sesLtBtn.hidden = sesSnBtn.hidden = !(veh === "car" && sirens()) || !!C.tagOn;')); assert.ok(app.includes("if (!C.tagOn) { if (k1 && !C.k1Was) sesLights(); if (k2 && !C.k2Was) sesCode1(); }")); });

test("the shapes the others see it in: the car's colour with a g on the end is still that colour, and R asks for the plane", () => { assert.ok(app.includes('/^([0-2])([0-9a-f]{6})g?$/.exec(lc || "")')); for (const k of ["police~gls", "police~gl", "police~g", "car~12f5d8ag", "plane~g", "plane~rg"]) assert.ok(riding(k), k); assert.notEqual(boxes("plane~g"), boxes("police~g"));
  assert.ok(app.includes('e.code === "KeyR" && !e.ctrlKey && !e.metaKey && BS.town?.tag?.sky?.()')); });

test("a point for every five seconds you stay the escape artist, and what's left over when you're caught is lost", () => { assert.deepEqual([0, 4.99, 5, 9.9, 10, 59.99, 60].map(s => points(40, 40 + s)), [0, 0, 1, 1, 2, 11, 12]); assert.equal(points(5.3, 10.3), 1); assert.deepEqual([[410, 420], [410, 425], [416, 421], [420, 540], [535, 545], [540, 600], [0, 600], [599, 600]].map(q => points(...q)), [2, 4, 2, 48, 3, 12, 144, 0]); const ids = ["a", "b"], P = (C, t) => Object.fromEntries(standings(ids, C, t).map(r => [r.id, r.pts]));
  assert.deepEqual(P(chainOf([], "a"), 34.9), { a: 0, b: 0 }); assert.deepEqual(P(chainOf([], "a"), 35), { a: 1, b: 0 });  // (the first one: nothing for 30 s, then one at 35)
  const C = chainOf([{ n: 1, by: "b", from: "a", t: 44.9 }, { n: 2, by: "a", from: "b", t: 54.8 }], "a"); assert.deepEqual(P(C, 59.7), { a: 2, b: 1 }); assert.deepEqual(P(C, 59.8), { a: 3, b: 1 });  // (14.9 s is two, 9.9 s is one, and the 4.9 s over isn't carried on)
  assert.ok(src.includes("a.pts === b.pts")); assert.ok(!/fmt\((?:a|r)\.secs\)/.test(src), "no times where the points go"); });

test("it's settled the first second nobody else could have as many points by the end, whatever they did, and not before", () => { const END = RULES.secs, ids = ["a", "b", "c"], at = (chain, t) => new Map(standings(ids, chain, t).map(r => [r.id, r.pts])), won = L => settled(ids, chainOf(L, "a"));
  // (what someone could still get on top of their time: a dodge every 20 s, a gloat every 30 from 20 s after they get it, a landmark every 20 s and a power-up every 10, worth 3 at the most. from: when they could first gloat. And the final escape's 10. Whoever's in front could lose 2 on it, and nothing's called in the last minute)
  const spare = (t, from) => { let n = 10; for (let q = t; q < END; q += 20) n++; for (let q = from; q + RULES.gloatFast <= END; q += 30) n += RULES.gloated; for (let q = t; q < END; q += 20) n += 5; for (let q = t; q < END; q += 10) n += 3; return n; };
  { const w = won([]); assert.equal(w.id, "a"); assert.ok(w.t > 400 && w.t < 560, `${w.t}`); } let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; let early = 0, open = 0;
  for (let n = 0; n < 500; n++) { let chain = [{ id: "a", t: 0 }]; for (let t = 0; ;) { t = Math.round((t + 3 + rnd() * rnd() * 160) * 100) / 100; if (t >= END) break; const last = chain.at(-1).id, rest = ids.filter(q => q !== last); chain.push({ id: rest[Math.floor(rnd() * 2)], t }); }
    const open2 = t => { const T = at(chain, t), L = [...T].sort((p, q) => q[1] - p[1]), on = chain.filter(c => c.t <= t), has = on.at(-1).id, first = Math.max(t, on.length > 1 ? on.at(-1).t + 20 : 30); return ids.some(y => { if (y === L[0][0]) return false; const best = y === has ? at(chain.filter(c => c.t <= t), END).get(y) : T.get(y) + points(t, END); return best + spare(t, y === has ? first : t + 20) >= L[0][1] - 2; }); };
    const S = settled(ids, chain), first = Array.from({ length: END - 60 }, (_, i) => i + 1).find(t => !open2(t)); if (!S) { open++; assert.equal(first, undefined); continue; } early++; assert.equal(S.t, first); assert.equal([...at(chain, S.t)].sort((p, q) => q[1] - p[1])[0][0], S.id);
    const on = chain.filter(c => c.t <= S.t); assert.deepEqual(settled(ids, [...on, { id: ids.find(q => q !== on.at(-1).id), t: S.t + 0.5 }]), S); }  // (nothing after it changes it)
  assert.ok(early > 3 && open > 20, `${early} settled early, ${open} open to the end`); const t0 = performance.now(), big = Array.from({ length: 80 }, (_, i) => ({ id: "p" + i % 16, t: i * 3.7 })); for (let i = 0; i < 20; i++) settled(Array.from({ length: 16 }, (_, i) => "p" + i), big); assert.ok((performance.now() - t0) / 20 < 5, "it takes too long"); });

test("nobody can beat the leader, so every phone stops there and then, on the same time and the same winner", () => { const { G, log } = play({ ids: ["a", "b", "c"], lose: 0.2, off: id => ({ a: 0, b: 200, c: 400 })[id], move: q => at("walk", { a: 0, b: 40, c: -40 }[q]) }); const g = same({ G, live: ["a", "b", "c"] }); assert.equal(g.early, "a");
  for (const id of ["a", "b", "c"]) { assert.equal(G[id].end, settled(["a", "b", "c"], [{ id: "a", t: 0 }]).t); assert.equal(G[id].table()[0].id, "a"); } const T = log.filter(e => e.k === "time"); assert.equal(T.length, 3); for (const e of T) near(e.t, settled(["a", "b", "c"], [{ id: "a", t: 0 }]).t + 1.6, 0.7); });

test("a catch that was still on its way opens it up again, and it's played on", () => { let t = 0; const out = [], g = newGame({ id: "g", me: "c", ids: ["a", "b", "c"], first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: () => null, on: { time: () => out.push(["time", t / 1000]), again: () => out.push(["again", t / 1000]), over: () => out.push(["over", t / 1000]) } });
  const run = to => { for (; t < to * 1000; t += 50) { if (t % 1000 === 0) for (const q of ["a", "b"]) g.got(["ok", "g", t / 1000, g.chain.length > 1 ? -1 : -1], q); g.step(); } }, T = settled(["a", "b", "c"], [{ id: "a", t: 0 }]).t; run(T + 2.2); assert.equal(g.state, "close"); assert.equal(g.early, "a"); g.got(["catch", "g", 1, "a", T - 120], "b"); run(T + 4); assert.equal(g.state, "on"); assert.equal(g.early, null); assert.equal(g.it(), "b"); assert.deepEqual(out.map(q => q[0]), ["time", "again"]); });

test("someone's caught: they're held for three seconds, and nobody else is", () => { const { G, log } = play({ ids: ["a", "b", "c", "d"], move: (q, s) => at("walk", { a: 0, b: Math.max(1.2, 22 - s), c: -40, d: 80 }[q]), until: 22 }), when = log.find(e => e.k === "mine"); assert.equal(when.id, "b");
  const T = id => { const e = log.find(e => e.id === id && (e.k === "lost" || e.k === "news")); return [e.k, (G[id].stunTil - 7000) / 1000 - e.t]; }; const [k, s] = T("a"); assert.equal(k, "lost"); near(s, 3); for (const id of ["b", "c", "d"]) assert.equal(G[id].stunTil, 0); assert.ok(log.filter(e => e.k === "news").every(e => e.a[2] === true));
  // (handed on, as someone's gone: it isn't called a catch. Nor for one that happened a while ago)
  let t = 60000, spun = null; const g = newGame({ id: "g", me: "c", ids: ["a", "b", "c"], first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: () => null, on: { news: (l, f, s) => { spun = s; } } }); g.step(); g.got(["pass", "g", 1, "a", 59, "b"], "b"); assert.equal(spun, false); assert.equal(g.stunTil, 0); g.got(["at", "g", 60, 0, ["a", "b", "c"], [], [[1, 59, 1]]], "b"); });

test("Dominating and the rest: by how long since they got it, the first one from when their points start", () => { assert.deepEqual(STREAKS.map(q => q[1]), ["Slippery", "Dominating", "Unstoppable", "Untouchable", "Legendary"]); assert.equal(rank(29.9), -1); assert.equal(STREAKS[rank(60)][1], "Dominating"); assert.equal(rank(400), 4);
  const one = chainOf([], "a"); assert.equal(streak(one, 20), 0); assert.equal(streak(one, 90), 60); assert.equal(streak(chainOf([{ n: 1, by: "b", from: "a", t: 12 }], "a"), 43), 31); });

test("however much quicker or slower your points make you, a car steers the same: no better, no worse", () => { const [, ks, lock] = app.match(/const KS = (.*?); car\.steer \+= \((str \* 0\.55 \/ .*?) - car\.steer\) \* Math\.min/), turn = (pull, own = 1, U = false) => { const C = { tagPull: pull, gripK: 1 }, K = own * pull, KS = new Function("K", "C", `return ${ks}`)(K, C); return new Function("str", "v", "KS", "C", "car", "R", `return ${lock}`)(1, 15, KS, C, { U }, {}); };
  for (const [own, U] of [[1, false], [1.2, false], [0.8, true]]) for (const pull of [0.7, 0.9, 1.08, 1.8, 2]) near(turn(pull, own, U), turn(1, own, U), 1e-9); assert.ok(turn(1, 1.2) > turn(1), "a better car still turns better"); });

test("a handicap slows you by all of it, and takes half as much off your steering", () => { assert.equal(RULES.handling, 0.5); assert.ok(src.includes("{ car: perk(), hc: k, handling: RULES.handling }")); assert.ok(src.includes("grip: 1 - (1 - k) * RULES.handling")); assert.ok(app.includes("(Math.abs(v) / (8 * KS * (C.gripK || 1))) ** 2"));
  const f = app.match(/C\.gripK = RR\?\.handling != null \? (.*?) : 1;/)[1], grip = new Function("k", "RR", `return ${f}`); near(0.8 * grip(4, { handling: 0.5 }), 0.9, 1e-9); near(0.6 * grip(8, { handling: 0.5 }), 0.8, 1e-9); near(grip(0, { handling: 0.5 }), 1, 1e-9);
  const race = app.match(/T\.car\?\.raceRide\?\.\(\{ car: race\.car, hc: myHc[^)]*\)/); assert.ok(race && !race[0].includes("handling"), "the race is as it was"); });

test("the escape artist starts somewhere different each game: a place with a name, 95 to 310 m from the station, that's on the street it says", () => { const T = JSON.parse(readFileSync(new URL("../town3d/town.json", import.meta.url), "utf8")), seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  const by = (x, z) => { const D = new Map(); for (const r of T.roads) { const p = r[5]; if (r[0] > 4 || r[3] < 40) continue; for (let i = 0; i + 3 < p.length; i += 2) { const d = seg(x, z, [p[i] / 10, p[i + 1] / 10], [p[i + 2] / 10, p[i + 3] / 10]), n = T.names[r[4]] || ""; if (d < (D.get(n) ?? 1e9)) D.set(n, d); } } return [...D].sort((a, b) => a[1] - b[1]); };
  assert.ok(new Set(SEEN.map(s => s[0])).size >= 16); for (const [key, name, x, z, on] of SEEN) { const d = Math.hypot(x - STATION.x, z - STATION.z); assert.ok(d > 95 && d < 310, `${name} is ${d} m off`); assert.equal(seenAt([x, z, 0])[1], name); if (on) continue; const [near1, near2] = by(x, z); assert.equal(near1[0], name, `${x}, ${z} is on ${near1[0]}`); assert.ok(near1[1] < 6, `${name} is ${near1[1]} m from the road`); assert.ok(!near2 || near2[1] > 25, `${name} at ${x}, ${z} is only ${near2[1]} m from ${near2[0]}`); }
  assert.equal(seenAt(null), null); assert.equal(seenAt([900, 900, 0]), null); assert.ok(src.includes("s[0] === seenLast ? 1 : 0")); });

test("the police get a radio call while they wait, there's a recording for every place, and the answer goes just before they're let go. The escape artist hears it too", () => { for (const key of [...new Set(SEEN.map(s => s[0])), "en-route"]) { const b = statSync(new URL(`../town3d/voice/radio/${key}.mp3`, import.meta.url)).size; assert.ok(b > 5000 && b < 32000, `${key} is ${b} bytes`); }
  assert.ok(src.includes("Alpha 219, we have a 10-11 in progress. Last seen")); assert.ok(src.includes("Requesting your assistance.")); assert.ok(src.includes("Confirmed, Command. En route.")); assert.ok(src.includes("if (!g.called && s < -0.5 && g.seen)"));
  // (sirens on from the start, but not over the top of it)
  assert.ok(src.includes("T.snd?.sirenHold?.(s < RULES.head || t < (g.talk || 0))")); assert.ok(src.includes("T.snd?.sirenHold?.(false)")); assert.ok(app.includes("g.gain.setTargetAtTime(sirHeld ? 0 : 0.045")); assert.ok(app.includes("async line(set, key)")); });

test("a new escape artist's gold for five seconds and can't be caught, and it's the same on every phone", () => { const C = chainOf([{ n: 1, by: "b", from: "a", t: 50 }], "a"); near(gold(C, 50), 5); near(gold(C, 52), 3); assert.equal(gold(C, 55), 0); assert.equal(gold(chainOf([], "a"), 1), 0);
  assert.equal(chainOf([{ n: 1, by: "b", from: "a", t: 50 }, { n: 2, by: "c", from: "b", t: 54.4 }], "a").length, 2); assert.equal(chainOf([{ n: 1, by: "b", from: "a", t: 50 }, { n: 2, by: "c", from: "b", t: 55 }], "a").length, 3);
  // (a third player stood right on them the whole time gets them as it wears off, and not before)
  const { G } = play({ ids: ["a", "b", "c"], move: (q, s) => at("walk", { a: 0, b: Math.max(1.2, 22 - s), c: s > 15 ? 1.6 : 60 }[q]), until: 40 }); for (let i = 2; i < G.a.chain.length; i++) assert.ok(G.a.chain[i].t - G.a.chain[i - 1].t >= 5); assert.ok(G.a.chain.length > 2); });

test("speeds: twice as quick for six seconds, 5% off the top after that and nothing off the pull, and quicker the further behind", () => { const C = chainOf([{ n: 1, by: "b", from: "a", t: 50 }], "a"), R = (a, b, c = 0) => [["a", a], ["b", b], ["c", c]].map(([id, pts]) => ({ id, pts })).sort((p, q) => q.pts - p.pts), V = (id, t, r) => { const v = speeds(id, C, t, r); return [v.top, v.pull].map(n => Math.round(n * 1000) / 1000); };
  assert.deepEqual(V("b", 55, R(4, 4, 4)), [2, 2]); assert.deepEqual(V("b", 55.99, R(4, 4, 4)), [2, 2]); assert.deepEqual(V("b", 56, R(4, 4, 4)), [0.95, 1]); assert.deepEqual(V("a", 55, R(4, 4, 4)), [1, 1]); const s = speeds("a", chainOf([], "a"), 5, R(0, 0)); near(s.top, 0.95); assert.equal(s.pull, 1);  // (the first one has their head start, not the rush)
  // (behind: 9.6% a point, up to 96%. Ash, 31 December 2026: "Dial up the comeback mechanics another 20%". It was 8% and 80%)
  assert.deepEqual(V("a", 70, R(3, 8)), [1.48, 1.48]); assert.deepEqual(V("a", 70, R(7, 8)), [1.096, 1.096]); assert.deepEqual(V("a", 70, R(8, 8)), [1, 1]);  assert.deepEqual(V("a", 70, R(0, 40)), [1.96, 1.96]);
  // (and whoever's in front is slower: 2% for each point they're ahead of the next one, 30% at most, a bot as well, and on top of how much slower the escape artist is)
  assert.deepEqual(V("a", 70, R(9, 8)), [0.98, 0.98]); assert.deepEqual(V("a", 70, R(13, 8)), [0.9, 0.9]); assert.deepEqual(V("a", 70, R(22, 8)), [0.72, 0.72]); assert.deepEqual(V("a", 70, R(90, 8)), [0.7, 0.7]); assert.deepEqual(V("b", 58, R(4, 9)), [0.851, 0.9]); assert.deepEqual(V("b", 55, R(4, 9)), [1.8, 1.8]); assert.deepEqual(V("b", 300, R(4, 90)), [0.5, 0.7], "never under half");
  { let last = 9; for (let p = 0; p <= 23; p++) { const v = V("a", 70, R(p, 8))[0]; assert.ok(v < last, `${p} points: ${v}`); last = v; } }  // (every point more is a bit slower, from well behind to 15 in front)
  { const L = [{ id: "a*1", pts: 20 }, { id: "b", pts: 17 }]; near(speeds("a*1", chainOf([], "b"), 70, L).top, 0.94, 1e-9); }
  // (a bot's help is less than half that: they were being slowed down in the same breath)
  { const L = [{ id: "b", pts: 40 }, { id: "a*1", pts: 35 }], v = p => Math.round(speeds("a*1", chainOf([], "b"), 70, [L[0], { id: "a*1", pts: p }]).top * 1000) / 1000; assert.equal(v(35), 1.1); assert.equal(v(0), 1.2); }
  // (and none at all for a medium or an easy one, or it'd have its handicap back within a few points. Still slower in front, and still quick for its first six seconds)
  { const L = [{ id: "b", pts: 40 }, { id: "a*1", pts: 0 }], v = (hc, C = chainOf([], "b"), rows = L, t = 70) => speeds("a*1", C, t, rows, hc).top; assert.equal(v(0), 1.2); assert.equal(v(1), 1); assert.equal(v(2), 1); near(v(2, undefined, [{ id: "a*1", pts: 20 }, { id: "b", pts: 17 }]), 0.94, 1e-9); assert.equal(v(2, chainOf([{ n: 1, by: "a*1", from: "b", t: 68 }], "b")), 2); assert.equal(speeds("b", chainOf([], "a*1"), 70, [{ id: "a*1", pts: 40 }, { id: "b", pts: 0 }], 3).top, 1.96, "a person's handicap is their own business"); }
  // (it's quiet: nothing on the screen mentions it)
  assert.ok(!/say\([^\n]*(catch.?up|bonus|behind the leader)/i.test(src)); for (const want of ["* (C.tagPull || 1) *", "tagV = (C.tagTop || 1) / (C.tagPull || 1)", "C.tagGo = (top = 1, pull = top) =>"]) assert.ok(app.includes(want), want); assert.ok(src.includes("pacing((g.it() === me() && T.car?.in ? wing(T.car.pose?.()?.k, v.top) : v.top) * q, v.pull * q)")); assert.ok(src.includes("G.hk = k; pacing(1, 1);")); });

test("two minutes of double points, with a radio call, then the final minute: everyone's told, and nobody's moved or put in anything", () => { assert.ok(!/copChop|copRun|RUNWAYS|runway/.test(src + app)); assert.ok(src.includes('"Double points!"')); assert.ok(src.includes('"Final minute!"')); assert.equal(doubleOf()[1], RULES.secs - 60); assert.deepEqual([419.9, 420, 539.9, 540].map(t => doubled(t)), [false, true, true, false]); { const n = statSync(new URL("../town3d/voice/radio/double.mp3", import.meta.url)).size; assert.ok(n > 5000 && n < 32000); } assert.ok(src.includes('["double", "gloat"]'));   assert.ok(app.includes('if (base === "heli" || kind === "goldheli")'));  assert.ok(statSync(new URL("../town3d/voice/radio/final-minute.mp3", import.meta.url)).size < 32000); assert.equal(boxes("heli~g"), boxes("heli")); });

test("a barrel roll: a catch in those two seconds isn't one, whichever word came first, and it's a point to whoever rolled", () => { const C = [{ n: 1, by: "b", from: "a", t: 51 }], roll = { k: "roll", id: "a", t: 50, side: 1 }, S = (claims, moves) => story(claims, "a", moves);
  assert.equal(S(C, []).chain.length, 2); const d = S(C, [roll]); assert.equal(d.chain.length, 1); assert.equal(d.rolls[0].hit, true); assert.equal(d.rolls[0].by, "b"); assert.equal(standings(["a", "b"], d.chain, 60, 600, d)[0].pts, 6 + 1);
  // (it favours the defender: a touch a moment before their roll, or just after it by the catcher's clock, is dodged. Later than that, they're caught)
  for (const [t, n] of [[49.8, 2], [49.9, 1], [52.2, 1], [52.3, 2]]) assert.equal(S([{ n: 1, by: "b", from: "a", t }], [roll]).chain.length, n, `${t}`);
  // (one every 20 seconds, and only from whoever has it)
  assert.deepEqual(S([], [roll, { ...roll, t: 60 }, { ...roll, t: 70 }, { ...roll, id: "b", t: 75 }]).rolls.map(r => r.t), [50, 70]); assert.equal(extras(S([], [roll])).length, 0, "nobody hit them: no point"); });

test("a gloat: four points if nobody gets them, two off if somebody does, every 30 seconds, and not for 20 after taking over (30 for whoever starts as the escape artist)", () => { const G = (t, id = "a") => ({ k: "gloat", id, t }), S = (claims, moves) => story(claims, "a", moves), pts = (d, t, id = "a") => standings(["a", "b"], d.chain, t, 600, d).find(r => r.id === id).pts;
  assert.equal(S([], [G(28)]).gloats.length, 0); assert.equal(S([], [G(30)]).gloats.length, 1); { const C = [{ n: 1, by: "b", from: "a", t: 50 }]; assert.equal(S(C, [G(68, "b")]).gloats.length, 0); assert.equal(S(C, [G(70, "b")]).gloats.length, 1); assert.deepEqual(S([], [{ ...G(40), len: 3.5 }]).gloats.map(g => g.to), [43.5], "as long as they said"); }
  const d = S([], [G(130), G(150), G(191)]); assert.deepEqual(d.gloats.map(g => g.t), [130, 191]); assert.equal(pts(d, 133.9), 20); assert.equal(pts(d, 134), 20 + 4); assert.equal(pts(d, 200), 34 + 8);
  const c = S([{ n: 1, by: "b", from: "a", t: 133 }], [G(130)]); assert.equal(c.gloats[0].won, -2); assert.equal(pts(c, 132.9), 20); assert.equal(pts(c, 133), 18); assert.equal(pts(S([{ n: 1, by: "b", from: "a", t: 133, left: 1 }], [G(130)]), 140), 20);
  assert.equal(S([], [G(130), { k: "roll", id: "a", t: 132 }]).rolls.length, 0, "no dodging while they're at it"); assert.equal(S([], [{ k: "roll", id: "a", t: 129 }, G(130)]).gloats.length, 0); });

test("power-ups: a bonus is a point and a landmark five, a point for each of the police who catches a decoy, and a fast gloat's two seconds", () => { const K = (what, t, id = "a") => ({ k: "perk", id, t, what }), H = (id, t) => ({ k: "hit", id, t }), G = (t, id = "a") => ({ k: "gloat", id, t }), S = (claims, moves) => story(claims, "a", moves), n = d => extras(d).map(x => [x.id, x.t, x.n]);
  assert.deepEqual(n(S([], [K("bonus", 40), K("land", 50)])), [["a", 40, 1], ["a", 50, 5]]); assert.deepEqual(n(S([], [K("bonus", 40), K("bonus", 45), K("land", 50), K("land", 60), K("land", 71)])), [["a", 40, 1], ["a", 50, 5], ["a", 71, 5]], "never closer together than they can come");
  assert.deepEqual(n(S([], [K("decoy", 40), H("b", 42), H("b", 43), H("c", 44), H("c", 60)])), [["a", 42, 1], ["a", 44, 1]], "once each, and only while they're about"); assert.deepEqual(n(S([], [K("magnet", 40), K("jump", 50), H("b", 41)])), []);
  // (only the escape artist's, and only till they're caught)
  assert.deepEqual(n(S([{ n: 1, by: "b", from: "a", t: 41 }], [K("decoy", 40), H("c", 40.5), H("c", 43), K("bonus", 50), K("bonus", 52, "b")])), [["a", 40.5, 1], ["b", 52, 1]]);
  const q = S([], [K("fast", 129), G(130), G(191)]).gloats; assert.deepEqual(q.map(g => [g.t, g.at, g.won]), [[130, 132, 4], [191, 195, 4]], "the next one, and only that"); });

test("rolls and gloats get to every phone, late or lost words and all, and everyone ends up with the same story", () => { let t = 0; const ids = ["a", "b", "c"], G = {}, wire = [], log = []; let lose = false;
  const at2 = { a: { k: "walk", x: 0, y: 0, z: 0, h: 0 }, b: { k: "walk", x: 40, y: 0, z: 0, h: 0 }, c: { k: "walk", x: -60, y: 0, z: 0, h: 0 } };
  for (const id of ids) G[id] = newGame({ id: "g", me: id, ids, first: "a", t0: 0, now: () => t, here: () => true, body: q => at2[q], send: d => { for (const q of ids) if (q !== id && !(lose && q === "c" && /roll|gloat|catch/.test(d[0]))) wire.push([t + 180, q, JSON.stringify(d), id]); }, on: Object.fromEntries(["roll", "dodge", "gloat", "mine", "lost", "news", "undone"].map(k => [k, (...v) => log.push([t / 1000, id, k, v])])) });
  const run = to => { for (; t < to * 1000; t += 40) { for (let i = 0; i < wire.length;) if (wire[i][0] <= t) { const [, q, d, from] = wire.splice(i, 1)[0]; G[q].got(JSON.parse(d), from); } else i++; for (const id of ids) G[id].step(); } };
  run(20); assert.equal(G.b.move("roll"), false, "only the escape artist"); assert.equal(G.a.move("gloat"), false, "too soon"); assert.equal(G.a.move("roll", -1), true); assert.equal(G.a.move("roll"), false); at2.b.x = 0.8;  // (b's on them before b's phone has heard about the roll)
  run(21.9); for (const id of ids) { assert.equal(G[id].it(), "a", id); assert.equal(G[id].rolls[0].hit, true, id); assert.equal(G[id].table()[0].pts, 1); } assert.ok(log.some(e => e[1] === "b" && e[2] === "dodge" && e[3][1] === "b")); assert.ok(log.some(e => e[1] === "a" && e[2] === "dodge")); assert.ok(!log.some(e => e[1] === "a" && e[2] === "lost")); assert.equal(G.b.stunTil, 0);
  at2.b.x = 40; lose = true; run(41); assert.equal(G.a.move("roll"), true); run(47); assert.equal(G.c.rolls.length, 2, "it's in the list too");  // (c never got the word itself)
  run(130); assert.equal(G.a.move("gloat"), true); assert.equal(G.a.move("roll"), false); run(133); at2.c.x = 0.9; run(137); for (const id of ids) { assert.equal(G[id].it(), "c", id); assert.equal(G[id].gloats[0].won, -2, id); assert.deepEqual(G[id].table(), G.a.table()); } });

test("still on no points two minutes in: 10% more top speed and nothing more off the line, till their first point", () => { const C = chainOf([{ n: 1, by: "b", from: "a", t: 50 }], "a"), R = (a, b, c = 0) => [{ id: "b", pts: b }, { id: "a", pts: a }, { id: "c", pts: c }, { id: "a*1", pts: 0 }], V = (id, t, r, chain = C) => { const v = speeds(id, chain, t, r); return [v.top, v.pull].map(n => Math.round(n * 1000) / 1000); };
  assert.equal(RULES.nilFrom, 120); assert.deepEqual(V("a", 119.9, R(0, 5)), [1.48, 1.48]); assert.deepEqual(V("a", 120, R(0, 5)), [1.628, 1.48]); assert.deepEqual(V("a", 120, R(0, 40)), [2.156, 1.96]); assert.deepEqual(V("a", 280, R(0, 40)), [2.156, 1.96]);
  assert.deepEqual(V("a", 200, R(1, 5)), [1.384, 1.384], "gone with their first point"); assert.deepEqual(V("a", 120, R(0, 0)), [1.1, 1], "nobody's got any"); assert.deepEqual(V("a*1", 200, R(0, 40)), [1.2, 1.2], "a bot's as it was"); assert.deepEqual(V("nobody", 200, R(0, 0)), [1, 1]);
  const mine = chainOf([{ n: 1, by: "b", from: "a", t: 50 }, { n: 2, by: "a", from: "b", t: 200 }], "a"); assert.deepEqual(V("a", 201, R(0, 40), mine), [4.312, 3.92], "just caught them"); assert.deepEqual(V("a", 206, R(1, 40), mine), [1.862, 1.96], "and with a point, only the comeback"); });

test("the escape artist slows down the longer they're free, 1.2% every five seconds, and starts again once caught", () => { const R = [{ id: "a", pts: 1 }, { id: "b", pts: 1 }], V = (t, C = chainOf([], "a")) => Math.round(speeds("a", C, t, R).top * 1000) / 1000; assert.equal(V(0), 0.95); assert.equal(V(5), 0.938); assert.equal(V(50), 0.83); assert.equal(V(115), 0.674); assert.equal(V(280), 0.6); assert.equal(speeds("a", chainOf([], "a"), 50, R).pull, 1);
  const C = chainOf([{ n: 1, by: "b", from: "a", t: 60 }, { n: 2, by: "a", from: "b", t: 80 }], "a"); assert.equal(V(85, C), 2); assert.equal(V(86, C), 0.95); assert.equal(V(98, C), 0.921); });

test("getting to a landmark makes you gold and twice as quick again, as taking over does: nobody can catch you, and it's the same on every phone", () => { const C = [{ n: 1, by: "b", from: "a", t: 40 }], K = t => ({ k: "perk", id: "b", t, what: "land" }), S = (more, moves) => story([...C, ...more], "a", moves), R = [{ id: "a", pts: 0 }, { id: "b", pts: 0 }];
  const d = S([], [K(80)]); assert.equal(goldAt(d.chain, d.perks), 80); assert.equal(goldAt(d.chain), 40); assert.equal(goldAt(chainOf([], "a"), []), -Infinity); near(gold(d.chain, 82, d.perks), 3); assert.equal(gold(d.chain, 85, d.perks), 0); assert.equal(gold(d.chain, 82), 0);
  assert.equal(speeds("b", d.chain, 85.9, R, 0, d.perks).top, 2); near(speeds("b", d.chain, 86.1, R, 0, d.perks).top, 0.95 - 0.012 * 8, 1e-9); assert.equal(speeds("a", d.chain, 82, R, 0, d.perks).top, 1, "only them");  // (and they're as slow after it as they'd have been)
  for (const [t, n] of [[79.9, 3], [80, 2], [84.4, 2], [84.6, 3]]) assert.equal(S([{ n: 2, by: "a", from: "b", t }], [K(80)]).chain.length, n, `caught at ${t}`); assert.equal(S([{ n: 2, by: "a", from: "b", t: 81, left: 1 }], [K(80)]).chain.length, 3, "they've gone: it's handed on all the same"); });

test("somebody touches them before word of the landmark gets there: it's taken back, and nobody's spun for it", () => { let t = 50000; const log = [], g = newGame({ id: "g", me: "b", ids: ["a", "b"], first: "a", t0: 0, send() {}, now: () => t, here: () => true, body: q => ({ k: "walk", x: q === "a" ? 0 : 1, y: 0, z: 0, h: 0 }), on: Object.fromEntries(["mine", "undone", "beaten", "lost"].map(k => [k, () => log.push(k)])) }); g.step(); t += 40; g.step(); t += 40; g.step(); assert.equal(g.it(), "b"); g.got(["perk", "g", 50, "land", []], "a"); assert.equal(g.it(), "a"); assert.deepEqual(log, ["mine", "undone"]); t += 1000; g.step(); g.step(); assert.equal(g.it(), "a", "gold, so they can't be touched"); });

test("four to a game, with bots making it up and more if you want them", () => { assert.equal(RULES.fill, 4); assert.ok(src.includes("lobby.want - 1 - lobby.in.size")); assert.ok(STATION.bays.length >= 8); assert.ok(statSync(new URL("../town3d/voice/radio/gloat.mp3", import.meta.url)).size < 32000);
  assert.ok(src.includes("WTF! He dodged us!")); for (const want of ["C.tagRoll = side =>", "C.sawRoll = (id, side) =>", "const dg = T.car?.dodgePose?.(id);"]) assert.ok(app.includes(want), want); assert.ok(src.includes('if (e.pointerType !== "mouse") doMove(k); }, { passive: true });')); });

test("police cars bump into one another, and a police car's a police boat on the water", () => { for (const want of ["const trafficTravel = (x, z, h, hit) => C.tagWall?.(car.x, car.z, car.h, x, z, h) ? 0 : T.traffic", "function townRunabout(cop = false)", 'car.boat ? "policeboat~g" : "police~g"', "policeboat: () => afloat(townRunabout(true))", '"policeboat", "runabout", ...Object.keys']) assert.ok(app.includes(want), want);
  assert.ok(src.includes("T.car.tagWall = null")); assert.ok(src.includes("id !== g.it() && g.about(id)")); assert.ok(riding("policeboat~gls")); assert.equal(boxes("policeboat~gls"), boxes("runabout~g")); });

test("how you placed, on the radio once it's over: a line for every place, what each says, and a recording of each", () => { const R = (...pts) => pts.map((p, i) => ({ id: "abcdefgh"[i], pts: p, left: false })), K = (rows, id) => placed(rows, id)?.key;
  assert.equal(K(R(30, 10, 5, 2), "a"), "first-easy"); assert.equal(K(R(30, 22), "a"), "first"); assert.equal(K(R(12, 10, 5), "a"), "first-close"); assert.equal(K(R(12, 12, 5), "a"), "draw"); assert.equal(K(R(12, 12, 5), "b"), "draw"); assert.equal(K(R(12, 12, 5), "c"), "third");
  assert.equal(K(R(12, 10, 5), "b"), "second-close"); assert.equal(K(R(20, 10, 5), "b"), "second"); assert.equal(K(R(20, 10, 5), "c"), "third"); assert.equal(K(R(20, 10, 5, 1), "d"), "last"); assert.equal(K(R(20, 10, 5, 4, 1), "d"), "fourth"); assert.equal(K(R(9, 8, 7, 6, 5, 4, 3, 2), "g"), "seventh"); assert.equal(K(R(9, 8, 7, 6, 5, 4, 3, 2), "h"), "last");
  assert.equal(K(R(9, 5, 0, 0), "c"), "third"); assert.equal(placed(R(9), "a"), null); assert.equal(placed([{ id: "a", pts: 9 }, { id: "b", pts: 3, left: true }], "a"), null); assert.match(placed(R(20, 10), "b").words, /^Second place\. Nice try/);
  for (const k of ["first-easy", "first", "first-close", "second-close", "second", "third", "fourth", "fifth", "sixth", "seventh", "last", "draw"]) { const n = statSync(new URL(`../town3d/voice/radio/${k}.mp3`, import.meta.url)).size; assert.ok(n > 5000 && n < 32000, k); } });

test("the bots' names: a person's, no two alike in a game, the same on every phone, and nobody Ash knows", () => { for (const who of ["6lkicipx", "s9s4wuhu", "a", "zz-9"]) { const L = Array.from({ length: 7 }, (_, i) => botName(`${who}*${i + 1}`)); assert.equal(new Set(L).size, 7, L.join()); assert.deepEqual(L, Array.from({ length: 7 }, (_, i) => botName(`${who}*${i + 1}`))); for (const n of L) assert.match(n, /^[A-Z][a-z]{2,8}$/); for (const n of ["Ash", "Rod", "Hotrod", "Ben", "Tom", "Bot"]) assert.ok(!L.includes(n), n); }
  assert.ok(isBot("6lkicipx*1")); assert.ok(!isBot("6lkicipx")); assert.ok(src.includes('el("small", "", "bot")')); assert.ok(src.includes('isBot(r.id) ? "bot, " : ""')); assert.ok(src.includes("HANDY = 0")); });

test("a bot throws the dice once each time somebody comes at it, and dodges about half of them", () => { let r = 12345; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; let yes = 0; const N = 4000; for (let i = 0; i < N; i++) { let d = null, first = null, throws = 0; for (let m = 30; m > 0; m -= 0.5) { d = throwDice(d, m, 13, 0.5, () => { throws++; return rnd(); }); if (m >= 13) assert.equal(d, null); else first ??= d; if (m < 13) assert.equal(d, first); } assert.equal(throws, 1); if (first) yes++; } assert.ok(Math.abs(yes / N - 0.5) < 0.03, `${yes / N}`);
  assert.equal(throwDice(false, 15, 13, 0.5, () => 0), false, "hanging back a few metres isn't coming again"); assert.equal(throwDice(false, 22, 13, 0.5, () => 0), null); assert.equal(throwDice(false, 22, 13, 0.5, () => 0, 3), false, "swinging wide and straight back is still the once"); assert.equal(throwDice(false, 22, 13, 0.5, () => 0, 9), null); });

test("caught in anything on wheels, you're back in your police car: from the traffic, afloat, or in a van. Its lights work, and aren't left on", () => { const swap = app.slice(app.indexOf("C.copSwap = "), app.indexOf("C.copIn = ")); for (const want of ["T.traffic?.rejoin?.(old)", 'Object.defineProperty(car, "U"', "C.copPut(x, z, h, true)", "ownHome(old)", "carBack(id, bay.x, bay.z, bay.h)"]) assert.ok(swap.includes(want), want); assert.ok(!/car\.boat/.test(swap), "afloat too");
  assert.ok(app.includes("if (car?.own !== copCar) { if (copCar.lamps) showOwn(copCar); return; }")); assert.ok(src.includes("if (g.cop === false) g.swap = true;"));
  const wing = app.slice(app.indexOf("C.copWing = "), app.indexOf("C.copIn = ")); for (const want of ["plane.cop", "copJet.civ", "O.air = true;", "C.copPut(q.x, q.z, q.h, true)", "P.air = true;", "F.numbTil = held;"]) assert.ok(wing.includes(want), want); assert.ok(src.includes("if (g.swap && flew && t >= g.stunTil)"), "once they've stopped spinning"); });

test("back in the same game after the page has gone: who has it, the points, and nobody told twice", () => { let t = 0; const ids = ["a", "b", "a*1"], said = [], make = (me, on = {}) => newGame({ id: "g", me, ids, first: "b", t0: 0, send: d => said.push(d), now: () => t, here: () => true, body: () => null, on });
  const g = make("a"); t = 1; g.step(); t = 50000; g.step(); g.got(["catch", "g", 1, "b", 40], "a"); g.got(["catch", "g", 2, "a", 48], "a*1"); g.got(["roll", "g", 49, 1], "a*1"); assert.equal(g.it(), "a*1"); const raw = JSON.parse(JSON.stringify(g.raw()));
  t = 52000; const told = [], back = make("a", { mine: () => told.push("mine"), lost: () => told.push("lost"), news: () => told.push("news") }); back.load(raw); assert.equal(back.it(), "a*1"); assert.deepEqual(back.chain, g.chain); assert.equal(back.rolls.length, 1); t = 52050; back.step(); assert.deepEqual(told, []); assert.deepEqual(back.table().map(r => r.pts), g.table().map(r => r.pts));
  // (and the others, who'd been told they'd left)
  const heard = [], b = make("b", { back: id => heard.push(id) }); b.got(["out", "g"], "a"); assert.ok(b.gone.has("a")); b.got(["back", "g"], "a"); assert.ok(!b.gone.has("a")); assert.deepEqual(heard, ["a"]);
  for (const want of ["T.tag?.hold?.();", "tagKept()?.me", "late: (msg, x) => exCrumb.late(msg, x)"]) assert.ok(app.includes(want), want); assert.ok(src.includes('if (!kept) { for (const o of bots.values()) o.g.leave(); game.leave(); }')); });

test("just back, nobody's counted as gone for 12 seconds, as they haven't been heard from yet", () => { let t = 60000; const said = [], g = newGame({ id: "g", me: "a", ids: ["a", "b", "a*1"], first: "b", t0: 0, send: d => said.push(d), now: () => t, here: id => id !== "b", body: () => null }); g.load(["at", "g", 60, 1, ["a", "b", "a*1"], [], [], null, [], []]); for (; t < 70000; t += 100) g.step(); assert.equal(g.it(), "b"); assert.ok(!said.some(d => d[0] === "pass")); });

test("in the town: no names of streets or places over it in a game, V rolls, and the town isn't built again in the middle of one", () => {
  assert.ok(src.includes("body.bstag .bs-streets, body.bstag .bs-tags, body.bstag .inv-label { visibility: hidden !important; }")); assert.ok(src.includes("|^Key(V)$/")); assert.ok(app.includes("const midGame = () => !!(T.tag?.active?.()")); assert.ok(app.includes("if (waits(to)) return;")); // (Ash, 29 December 2026: "Remove slower on grass during escape artist")
  assert.equal(RULES.rough, undefined); assert.ok(!/tagRoad|landK/.test(app)); assert.ok(app.includes("C.tagRules = (on, high = 0) =>") && src.includes("T.car?.tagRules?.(true, RULES.high)")); });

test("in late, on bad phone reception: everyone has the same list of who's in it, the same catches and the same points, whoever came when", () => {
  for (let seed = 1; seed <= 16; seed++) { let t = 0, r = seed * 7919; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, post = [], G = {}, out = {}, here = new Set(["d", "b", "a"]), ph = { a: 0, b: 1.7, c: 3.1, d: 4.9, e: 2.2, a0: 5.5 }, came = [], lose = seed % 2 ? 0.35 : 0.1;
    const say = who => d => { for (const to of here) if (to !== who) for (let k = 0; k < 2; k++) if (rnd() >= lose) post.push({ at: t + 60 + rnd() * 500 + k * 300 * rnd(), to, from: who, d: JSON.stringify(d) }); }, move = (q, s) => at("walk", 9 * Math.sin(s * 0.31 + ph[q]), 7 * Math.cos(s * 0.23 + ph[q] * 2), s);
    const make = (id, o) => G[id] = newGame({ id: "g", me: id, send: say(id), now: () => t, here: q => here.has(q), body: q => here.has(q) ? move(q, (t - 7000) / 1000) : null, on: { joined: q => came.push([id, q]) }, ...o }); for (const id of ["d", "b", "a"]) make(id, { ids: ["d", "b", "a"], first: "b", t0: 7000 });
    // (c and a0 at the same moment, e later on, and nobody in the last 15 seconds)
    const wants = { c: 60 + seed, a0: 60 + seed, e: 170, ph: RULES.secs - 10 }, asked = {}; for (; t < (RULES.secs + 13) * 1000; t += 50) { const s = t / 1000 - 7; for (const [id, at] of Object.entries(wants)) if (s >= at && !G[id]) { here.add(id); if (t - (asked[id] ?? -1e9) > 900) { asked[id] = t; say(id)(["join", "g", id]); } }
      for (let i = post.length - 1; i >= 0; i--) if (post[i].at <= t) { const p = post.splice(i, 1)[0], d = JSON.parse(p.d); if (G[p.to]) { G[p.to].got(d, p.from); continue; } if (d[0] === "at" && d[4].includes(p.to)) { make(p.to, { ids: d[4], base: d[10], first: d[4][d[3]], t0: t - d[2] * 1000 }); G[p.to].load(d); out[p.to] = s; } } for (const g of Object.values(G)) g.step(); }
    assert.deepEqual(Object.keys(G).sort(), ["a", "a0", "b", "c", "d", "e"], "all three got in, and the one in the last 15 seconds didn't"); for (const [id, s] of Object.entries(out)) assert.ok(s - wants[id] < 5, `${id} waited ${s - wants[id]} s`);
    const all = Object.values(G); for (const g of all) { assert.deepEqual(g.ids, ["d", "b", "a", "a0", "c", "e"]); assert.equal(g.state, "done"); assert.deepEqual(g.chain, all[0].chain); assert.deepEqual(g.table(), all[0].table()); } assert.ok(["a0", "c", "e"].some(q => all[0].chain.some(c => c.id === q)), "and they catch and get caught like anyone");
    for (const who of ["a", "b", "d"]) for (const q of ["a0", "c", "e"]) assert.equal(came.filter(c => c[0] === who && c[1] === q).length, 1, "everyone's told once"); } });

test("only someone who asks is let in, or anyone in the game says is in it. Left and come back is back", () => { let t = 50000; const said = [], back = [], g = newGame({ id: "g", me: "a", ids: ["a", "b"], first: "b", t0: 0, send: d => said.push(d), now: () => t, here: () => true, body: () => null, on: { joined() {}, back: q => back.push(q) } }); g.step();
  g.got(["ok", "g", 50, 1], "x"); g.got(["at", "g", 50, 1, ["a", "b", "x"], [], [], null, [], [], 2], "x"); assert.deepEqual(g.ids, ["a", "b"]); g.got(["at", "g", 50, 1, ["a", "b", "c"], [], [], null, [], [], 2], "b"); assert.deepEqual(g.ids, ["a", "b", "c"]); t += 1000; said.length = 0; g.got(["join", "g", "Zed"], "aa"); assert.deepEqual(g.ids, ["a", "b", "aa", "c"]); assert.equal(said[0][0], "at"); assert.deepEqual(said[0][4], g.ids);
  g.got(["out", "g"], "aa"); assert.ok(g.gone.has("aa")); t += 1000; g.got(["join", "g", "Zed"], "aa"); assert.ok(!g.gone.has("aa")); assert.deepEqual(back, ["aa"]); t = (RULES.secs - 10) * 1000; g.got(["join", "g"], "late"); assert.ok(!g.ids.includes("late")); });

test("who the escape artist is: said on the card, first in the points, a pink light over them, and theirs the one pink name", () => { for (const want of ["`Escape artist: ${nameOf(A)}`", "content: attr(data-ea)", "is the escape artist!`", "mark.setMatrix(1, [w, 0, 0, 0, 0, HALO,", "T.peers?.star?.(mine || four ? null : A);", "T.peers?.star?.(null);"]) assert.ok(src.includes(want), want);
  for (const want of ["P.star = id =>", ".bs-peer.bs-player.bs-star {", "const quiet = starId ? id !== starId :"]) assert.ok(app.includes(want), want); assert.ok(!/started without you|game on already, with/.test(src), "nobody's told to wait"); });

test("how good you had each bot is kept for next time, and a new one's as good as the last", () => { assert.ok(src.includes('HC.set(id, K[i] ?? K.at(-1) ?? HANDY)')); assert.ok(src.includes("() => { set(v); if (lobby) keepLevels(); }")); assert.ok(src.includes('LEVEL_KEY = "an3d-tag-bots"')); });
test("easy, medium and hard bots: 10% slower, 5% slower and as they were, and one, three and five dodges in ten", () => { assert.deepEqual(LEVELS, [["Hard", 0.5, 1], ["Medium", 0.3, 0.5], ["Easy", 0.1, 0]]); assert.deepEqual([0, 1, 2, 5, undefined].map(v => levelOf(v)[0]), ["Hard", "Medium", "Easy", "Easy", "Hard"]);
  for (const [hc, want] of [[0, 0.5], [1, 0.3], [2, 0.1]]) { let r = 4321 + hc; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; let yes = 0; for (let i = 0; i < 4000; i++) yes += throwDice(null, 5, 7, levelOf(hc)[1], rnd) === true; assert.ok(Math.abs(yes / 4000 - want) < 0.03, `${LEVELS[hc][0]}: ${yes / 40}%`); }
  assert.ok(src.includes("throwDice(o.dice, d, close, levelOf(o.hc)[1], Math.random,")); assert.ok(src.includes("speeds(id, q.chain, s, g.rows || [], o.hc, q.perks)")); assert.ok(src.includes("k = 1 - RULES.step * hc, o = { id, hc,")); assert.ok(src.includes("if (isBot(id)) r.append(level(id)); else r.append(less, n, more);")); });
