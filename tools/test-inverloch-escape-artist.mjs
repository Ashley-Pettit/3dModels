// Escape Artist's rules, played out between several pretend phones whose words to each other come twice, late, in any order, or not at all
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RULES, STATION, boxes, chainOf, fmt, gap, met, newGame, riding, standings } from "../town3d/escape-artist.mjs";
import * as MOTO from "../town3d/motorbikes.mjs";
import { KINDS as UNITS } from "../town3d/service-vehicles.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), near = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) <= e, `${a} is about ${b}`);
const at = (k, x, z = 0, h = 0, y = 0) => ({ k, x, y, z, h });

test("the rules Ash asked for", () => { assert.equal(RULES.secs, 300); assert.equal(RULES.stun, 2); assert.equal(RULES.reach, 1); assert.equal(RULES.steps, 8); assert.equal(RULES.step, 0.05); assert.equal(RULES.free, 30); });
// what everyone's times come to: the whole game, less the first one's opening seconds with it (up to 30), which don't count
const adds = (g, e = 1e-6) => near(g.table().reduce((n, r) => n + r.secs, 0), 300 - Math.min(RULES.free, g.chain[1]?.t ?? 300), e);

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
  assert.deepEqual(chainOf([{ n: 1, by: "b", from: "a", t: 300 }], "a").length, 1); });  // (after time)

test("the longest time wins, and everyone's times add up to the game", () => {
  const C = chainOf([{ n: 1, by: "b", from: "a", t: 40 }, { n: 2, by: "a", from: "b", t: 200 }], "a"), R = standings(["a", "b", "c"], C, 300); assert.deepEqual(R, [{ id: "b", secs: 160 }, { id: "a", secs: 110 }, { id: "c", secs: 0 }]);
  assert.deepEqual(standings(["a", "b"], C, 50).map(r => [r.id, r.secs]), [["a", 10], ["b", 10]]); assert.equal(fmt(160), "2:40"); assert.equal(fmt(0), "0:00"); assert.equal(fmt(59.99), "0:59"); });

// n phones on one clock. lag: ms, each message comes twice; lose: how often one of the two is lost. off: how far out each phone's start is (ms). move(id, secs): where they are. drop:
// when someone goes for good (secs). cut: { id: [[from, to], ...] }, when a phone's cut off, hearing nothing and not heard. Someone not heard for 15 s has left town, as in townPeers
function play({ ids, first = 0, lag = [40, 300], lose = 0, off = () => 0, move, until = 306, dt = 50, drop = {}, cut = {}, seed = 1 }) {
  let t = 0, r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, post = [], log = [], gone = new Set(), G = {}, names = ids;
  const isCut = (id, ms) => (cut[id] || []).some(([a, b]) => ms >= (a + 7) * 1000 && ms < (b + 7) * 1000), lost = id => (cut[id] || []).some(([a, b]) => t >= (a + 22) * 1000 && t < (b + 7) * 1000); let said = 0;
  const say = who => d => { said++; if (isCut(who, t)) return; for (const to of names) if (to !== who) for (let k = 0; k < 2; k++) if (rnd() >= lose) post.push({ at: t + lag[0] + rnd() * (lag[1] - lag[0]) + k * 400 * rnd(), to, from: who, d: JSON.stringify(d) }); };
  for (const id of ids) G[id] = newGame({ id: "g", me: id, ids, first: ids[first], t0: 7000 + off(id), send: say(id), now: () => t, here: q => !gone.has(q) && !lost(q) && !lost(id), body: q => gone.has(q) && q !== id ? null : move(q, (t - 7000 - (q === id ? 0 : 300)) / 1000, G),
    on: Object.fromEntries(["go", "mine", "lost", "beaten", "passed", "news", "left", "time", "over"].map(k => [k, (...a) => log.push({ t: (t - 7000) / 1000, id, k, a })])) });
  for (; t < (until + 7) * 1000; t += dt) { for (const id of ids) if (drop[id] != null && t >= (drop[id] + 7) * 1000) gone.add(id);
    for (let i = post.length - 1; i >= 0; i--) if (post[i].at <= t) { const p = post.splice(i, 1)[0]; if (!gone.has(p.to) && !isCut(p.to, t)) G[p.to].got(JSON.parse(p.d), p.from); } for (const id of ids) if (!gone.has(id)) G[id].step(); }
  return { G, log, said, live: ids.filter(id => !gone.has(id)) }; }
const same = ({ G, live }) => { const all = live.map(id => JSON.stringify(G[id].chain)); assert.equal(new Set(all).size, 1, all.join("\n")); for (const id of live) assert.equal(G[id].state, "done"); return G[live[0]]; };

test("two players: caught, stunned for two seconds, then the chase is on the other way", () => {
  // b stands still. a walks up to b at 1.4 m a second from 20 m off, b has it first
  const { G, log } = play({ ids: ["a", "b"], first: 1, move: (q, s) => q === "a" ? at("walk", Math.max(1, 20 - s * 1.4)) : at("walk", 0) }), g = same({ G, live: ["a", "b"] });
  assert.equal(g.chain[1].id, "a"); near(g.chain[1].t, 13.3, 0.4); const lost = log.find(e => e.k === "lost"); assert.equal(lost.id, "b"); assert.deepEqual(lost.a, ["a"]);
  for (let i = 2; i < g.chain.length; i++) assert.ok(g.chain[i].t - g.chain[i - 1].t >= 2, `catch ${i} came ${g.chain[i].t - g.chain[i - 1].t} s after the one before it`);  // (they're still within reach, so it goes back and forth, and never quicker than the stun)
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
  assert.equal(g.chain.length, 2); assert.equal(g.chain[1].id, "b"); assert.equal(g.chain[1].left, true); near(g.chain[1].t, 61, 1.2); assert.ok(!log.some(e => e.k === "lost")); assert.equal(g.table()[0].id, "b"); near(g.table()[0].secs, 239, 1.2); });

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
  for (let seed = 1; seed <= 15; seed++) { let r = seed * 48271; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, ids = ["a", "b", "c", "d"], ph = { a: 0, b: 1.7, c: 3.1, d: 4.9 }, cut = Object.fromEntries(ids.map(id => [id, [0, 1, 2].map(i => { const a = 20 + i * 85 + rnd() * 60; return [a, a + 3 + rnd() * 10]; })]));
    const g0 = play({ ids, first: seed % 4, seed: seed * 7919, lose: 0.25, lag: [60, 600], cut, off: id => ph[id] * 90, move: (q, s) => at("walk", 14 * Math.sin(s * 0.21 + ph[q]), 11 * Math.cos(s * 0.17 + ph[q] * 2)) }), g = same(g0);
    adds(g); assert.ok(g.chain.length > 3); assert.ok(g0.said < 4 * 306 * 1.2, `${g0.said} words`); } });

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
  assert.ok(app.match(/for \(const q of mates\)/g)?.length === 2, "no riding with another player"); assert.ok(app.includes("remoteMesh && !dr.takenBy && !alone"), "no drone"); assert.ok(app.includes("alone ? null : T.traffic?.bus"), "no bus"); });

test("no listener of its own that could hold up a thumb, and nothing fetched", () => { const src = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8"); // (Request air support goes on the finger landing, as a phone sends no click while the other thumb's down. It's passive, so nothing waits on it)
  const L = src.match(/addEventListener\("(touch|pointer|mouse|wheel)[^\n]*/g) || []; assert.equal(L.length, 1); assert.match(L[0], /^addEventListener\("pointerdown", e => \{ if \(e\.pointerType !== "mouse"\) airSupport\(\); \}, \{ passive: true \}\)/); assert.ok(!/\bfetch\(|setInterval\(|new Image|FontFace/.test(src)); });

const src = readFileSync(new URL("../town3d/escape-artist.mjs", import.meta.url), "utf8");
test("the police start at the station, clear of one another, and the escape artist far enough off that it isn't left behind before it's begun", () => { assert.ok(STATION.bays.length >= 6);
  for (const [i, [x, z, h]] of STATION.bays.entries()) { assert.ok(Math.hypot(x - STATION.x, z - STATION.z) < 32, `${i}`); for (const [a, b, c] of STATION.bays.slice(i + 1)) assert.ok(gap(at("police", x, z, h), at("police", a, b, c)) > 0.4, `${x} and ${a}`); }
  assert.ok(STATION.off[1] + 11 * RULES.head < 200); assert.ok(src.includes("const [x, z, h] = spotFor(g, me()), first = g.first === me();")); });

test("nothing points the escape artist at the police: no arrow, no pointers at the edges, no names over them", () => { assert.ok(src.includes('if (g.state === "on" && !mine) to = body(A);')); assert.ok(src.includes('way.classList.toggle("off", !to || !p)')); assert.ok(src.includes("body.bstagit .bs-peer.bs-player, body.bstagit .bs-peer-edge { visibility: hidden !important; }"));
  for (const want of ['className = "bs-peer-edge"', "bs-peer bs-player"]) assert.ok(app.includes(want), want); });

test("your police car and the ordinary one it turns into, and the plane: made as the game starts, swapped by which shows, and nobody else's to take", () => {
  for (const want of ["C.copReady = ", "C.copPut = ", "C.copLook = ", "C.copSwap = ", "C.copAir = ", "C.copOff = ", 'if (taken.has(id) || /g/.test(lc || "")) return;', "if (G.cop) return copShow(G);", 'car.own?.cop ? (car.own.civ ? "car~" + car.own.carKind + car.own.carHex.slice(1) + "g" : "police~g" + (sesLit ? "l" : ""))', "const L = planes.filter(P => P.locked && !P.cop"]) assert.ok(app.includes(want), want);
  const look = app.slice(app.indexOf("C.copLook = "), app.indexOf("const copTick = ")); assert.ok(!/addParts|\.hidden|fetch/.test(look), "a catch makes nothing, and moves nothing on the page");
  const tick = app.slice(app.indexOf("const copTick = "), app.indexOf("// air support: out of whatever")); assert.ok(tick.includes("!F.joys?.some(j => j.held())"), "Code 1 and Lights wait for the thumbs"); });

test("the shapes the others see it in: the car's colour with a g on the end is still that colour, and R asks for the plane", () => { assert.ok(app.includes('/^([0-2])([0-9a-f]{6})g?$/.exec(lc || "")')); for (const k of ["police~gl", "police~g", "car~12f5d8ag", "plane~g", "plane~rg"]) assert.ok(riding(k), k); assert.notEqual(boxes("plane~g"), boxes("police~g"));
  assert.ok(app.includes('e.code === "KeyR" && !e.ctrlKey && !e.metaKey && BS.town?.tag?.sky?.()')); });
