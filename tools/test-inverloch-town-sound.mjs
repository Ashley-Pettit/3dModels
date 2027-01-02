// The quiet sounds round Inverloch (town3d/inverloch-town-sound.mjs). Run: node --test tools/test-inverloch-town-sound.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AYR, DRIPS, JETTY, GREENS, LEVEL, MASTS, REACH, TABLES, TREES, left, townSounds } from "../town3d/inverloch-town-sound.mjs";
import { court, footy, netball, oval } from "../town3d/inverloch-players.mjs";
import { CAVES } from "../town3d/inverloch-coast.mjs";
import { deckAt } from "../town3d/inverloch-jetty.mjs";
import { at as creek } from "../town3d/inverloch-ayr-creek.mjs";
import * as kids from "../town3d/inverloch-skaters.mjs";
import * as camp from "../town3d/inverloch-campfire.mjs";
import * as bowls from "../town3d/inverloch-bowls.mjs";
import * as yacht from "../town3d/inverloch-yacht.mjs";
import * as school from "../town3d/inverloch-school.mjs";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), src = read("town3d/inverloch-town-sound.mjs"), app = read("app.html"), players = read("town3d/inverloch-players.mjs");

// an audio context that keeps count: what's made, how loud it's asked to be, and what's playing
const audio = () => { const made = [], P = n => { let is = 0; return { most: 0, get value() { return is; }, set value(v) { assert.ok(Number.isFinite(v), n); is = v; this.most = Math.max(this.most, v); }, set(v, t) { assert.ok(Number.isFinite(t), n); this.value = v; },
    setValueAtTime(v, t) { this.set(v, t); }, linearRampToValueAtTime(v, t) { this.set(v, t); }, exponentialRampToValueAtTime(v, t) { assert.ok(v > 0); this.set(v, t); }, setTargetAtTime(v, t, k) { assert.ok(k > 0); this.set(v, t); } }; };
  const node = kind => { const n = { kind, to: new Set(), connect(q) { n.to.add(q); return q; }, disconnect() { n.to.clear(); }, start(t, o, len) { assert.ok(Number.isFinite(t)); n.from = t; if (len) n.until = t + len; }, stop(t) { n.until = t ?? a.currentTime; }, gain: P("gain"), frequency: P("frequency"), Q: P("Q"), pan: P("pan"), playbackRate: P("rate") }; made.push(n); return n; };
  const a = { made, currentTime: 0, state: "running", createGain: () => node("gain"), createBiquadFilter: () => node("filter"), createStereoPanner: () => node("pan"), createBufferSource: () => node("source"), createOscillator: () => node("osc") }; return a; };
const flat = k => u => { const m = (k.u0 + k.u1) / 2, h = (k.u1 - k.u0) / 2, d = Math.max(0, Math.abs(u - m) - h + 2.2); return d * d * .25; };
const world = ([x, z], more = {}) => { const a = audio(), out = { out: true }, F = { pos: { x, y: 21.7, z }, yaw: 0, thumb: false, joys: [{ held: () => F.thumb }] }, riders = kids.KIDS.map(k => kids.skater(k, flat(k))), G = { group: { visible: true }, footy: footy(), netball: netball(), riders, oval, court, kidAt: r => kids.at(r.u, r.k.v), fire: camp.at(...camp.FIRE) };
  const T = { players: G, snd: { live: () => T.quiet ? null : { a, out, hiss: {} } }, ...more }, day = { mins: 720 }, P = townSounds(T, { groundAt: () => 20 }, { fly: () => F, minutes: () => day.mins });
  const run = secs => { for (let i = 0; i < secs * 60; i++) { a.currentTime += 1 / 60; if (i % 2) { G.footy.step(1 / 30); G.netball.step(1 / 30); riders.forEach(r => r.step(1 / 30)); } P.frame(); } }; return { a, F, T, P, G, out, day, run, playing: () => a.made.filter(n => n.from != null && (n.until == null || n.until > a.currentTime)).length }; };

test("quieter the further off, half gone at `near`, and nothing past `far`", () => { for (const [name, [near, far]] of Object.entries(REACH)) { assert.equal(left(0, near, far), 1); assert.ok(Math.abs(left(near, near, far) - .5) < .02, name); assert.equal(left(far, near, far), 0); let was = 2; for (let d = 0; d < far; d += far / 40) { const v = left(d, near, far); assert.ok(v < was); was = v; } } });
test("the still ones are where those things are", () => { const near = (p, q, d, what) => assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < d, `${what}: ${Math.hypot(p[0] - q[0], p[1] - q[1]).toFixed(1)} m off`);
  bowls.GREENS.forEach(([a, b, c, d], i) => near(GREENS[i], bowls.at((a + c) / 2, (b + d) / 2), 1, "a green")); near(MASTS, yacht.at(16.5, 17.1), 2, "the masts"); near(TREES[0], school.at(9.4, -9.4), 1, "the school's pine"); near(TREES[1], school.at(47, -9.4), 1, "the paperbark"); assert.equal(TABLES.length, 2);
  assert.equal(DRIPS.length, CAVES.length);
  CAVES.forEach(({ at }, i) => near(DRIPS[i], at, 5, "inside a cave"));
  assert.ok(deckAt(...JETTY) > 0);
  near(AYR, creek(7, -6), 2, "by the creek"); });
test("made once, between thumbs, and only when the game's sound is running", () => { const w = world(court.out(-9, 0)); w.T.quiet = true; w.run(3); assert.equal(w.a.made.length, 0, "it never starts the sound itself"); w.T.quiet = false; w.F.thumb = true; w.run(3); assert.equal(w.a.made.length, 0, "not under a thumb"); w.F.thumb = false; w.run(1); assert.ok(w.a.made.length > 0); });
test("the games are heard at each, and hardly anything is playing at once", () => { for (const [name, at, least] of [["netball", court.out(-9, 0), 90], ["footy", oval.out(0, 61), 12], ["skate park", kids.at(-9, 9), 90], ["fire", camp.at(1, 22), 200]]) { const w = world(at); w.run(60); assert.ok(w.P.heard > least, `${name}: ${w.P.heard}`); let most = 0; for (let i = 0; i < 300; i++) { w.run(1 / 30); most = Math.max(most, w.playing()); } assert.ok(most < 60, `${name}: ${most} at once`); } });
test("nothing in the main street: no loops, no notes, and none of it on the air", () => { const w = world([-60, -330]); w.run(60); assert.equal(w.P.heard, 0); assert.equal(w.playing(), 0); assert.ok(!w.a.made.some(n => n.to.has(w.out))); });
test("sixteen outputs, used over and over: ten minutes by the fire makes no more of them", () => { const w = world(camp.at(1, 22)), count = () => w.a.made.filter(n => n.kind === "pan").length; w.run(5); const first = count(); assert.ok(first > 16 && first < 24, `${first}`); w.run(600); assert.equal(count(), first); assert.ok(w.P.heard > 3000); });
test("walk away and it stops; come back and it's there", () => { const w = world(kids.at(-9, 9)); w.run(5); const onAir = () => w.a.made.some(n => n.to.has(w.out)); assert.ok(w.a.made.some(n => n.kind === "source" && n.until == null), "the wheels"); assert.ok(onAir()); w.F.pos.x = 600; w.F.pos.z = 900; w.run(8); assert.equal(w.playing(), 0); assert.ok(!onAir(), "off the air"); const [x, z] = kids.at(-9, 9); Object.assign(w.F.pos, { x, z }); w.run(5); assert.ok(w.playing() > 1); assert.ok(onAir()); w.P.dispose(); assert.ok(!onAir()); const n = w.a.made.length; w.run(3); assert.equal(w.a.made.length, n); });
// the same luck every time. On foot, in a car and from the air each listened to a different game of netball, so now and then no ball came near you on foot, and the check failed by chance
const luck = n => () => (n = n * 16807 % 2147483647) / 2147483647, lucky = (rnd, fn) => { const was = Math.random; Math.random = rnd; try { return fn(); } finally { Math.random = was; } };
test("quiet: no one sound is asked for at more than half, and less again in a car or up high", () => { assert.ok(LEVEL < 2.5);
  // (what each short sound is asked to be: the gain between its left-or-right and the desk)
  // (the games have luck of their own, or how many sounds were made would change what happens in them)
  const loudest = more => { const game = luck(7), w = lucky(game, () => world(court.out(-3, 0), more)); for (const g of [w.G.footy, w.G.netball]) { const step = g.step; g.step = dt => lucky(game, () => step(dt)); } if (more?.up) w.F.pos.y += more.up; lucky(luck(11), () => w.run(60)); const desk = w.a.made.find(n => n.to.has(w.out)); return Math.max(0, ...w.a.made.filter(n => n.kind === "pan").flatMap(n => [...n.to].filter(g => g.kind === "gain" && g.to.has(desk) && g.gain.most < 1).map(g => g.gain.most))); };
  const walk = loudest(), drive = loudest({ car: { in: true } }), fly = loudest({ up: 60 }); assert.ok(walk > .1 && walk < .5, `${walk}`); assert.ok(drive < walk * .75, `${drive}, ${walk}`); assert.ok(fly < walk * .4, `${fly}, ${walk}`); });
test("no bowls, cups or sparrows at night", () => { const w = world(GREENS[0]); w.day.mins = 60; w.run(90); assert.equal(w.P.heard, 0); w.day.mins = 720; w.run(90); assert.ok(w.P.heard > 1); });
test("the switch in Settings turns it off and on", () => { const w = world(court.out(-9, 0)); w.run(3); w.P.set(false); const n = w.a.made.length; w.run(5); assert.equal(w.a.made.length, n); w.P.set(true); w.run(5); assert.ok(w.a.made.length > n); });
test("no files, nothing decoded, no touch listeners, and the page puts it in", () => { assert.doesNotMatch(src, /fetch\(|decodeAudioData|new Audio|<audio|createBuffer\(|addEventListener/);
  for (const w of ["inverloch-town-sound.mjs?v=", "asset.townSounds(T, m,", "T.heard?.frame();", "T.heard?.dispose(); T.heard = null;", '["Town sounds", T.heard,']) assert.ok(app.includes(w), w); for (const w of ["oval, court, kidAt:", "fire: campSpot(...FIRE)", "get riders()"]) assert.ok(players.includes(w), w); });

test("a soft call from the Qantassaurus himself, at home and on a walk", () => lucky(luck(17), () => {
  const pet = { x: -73.5, z: -277 }, w = world([-70.27, -279.35], { qanty: { pet } });
  w.run(2); assert.equal(w.P.heard, 0);
  w.run(4); assert.equal(w.P.heard, 1);
  w.run(16); assert.equal(w.P.heard, 1, "a gap of at least 22 seconds");
  Object.assign(pet, { follow: true, x: -500, z: -1300 });
  w.run(60); assert.equal(w.P.heard, 1, "nothing left at home");
  Object.assign(w.F.pos, { x: -508, z: -1300 });
  w.run(96); assert.ok(w.P.heard >= 4 && w.P.heard <= 6);
  assert.ok(w.a.made.some(n => n.kind === "pan" && n.pan.value > .6), "on the right");
  const heard = w.P.heard;
  w.T.qanty = null; w.run(50); assert.equal(w.P.heard, heard);
}));
test("drips, creaking timbers and night frogs stay local and release their sources", () => lucky(luck(23), () => {
  for (const at of [...DRIPS, JETTY, AYR]) {
    const w = world(at);
    if (at === AYR) { w.run(60); assert.equal(w.P.heard, 0, "daytime"); w.day.mins = 1260; }
    w.run(6); assert.equal(w.P.heard, 1);
    assert.equal(w.playing(), 0);
    const sources = w.a.made.filter(n => n.from != null);
    assert.ok(sources.length <= 8 && sources.every(n => !n.loop && n.until - n.from < .5));
    w.F.pos.y += 60; w.run(40); assert.equal(w.P.heard, 1);
    assert.ok(!w.a.made.some(n => n.to.has(w.out)), "desk disconnected");
    w.F.pos.y -= 60; w.T.quiet = true; w.run(40); assert.equal(w.P.heard, 1);
    w.T.quiet = false; w.P.set(false); w.run(40); assert.equal(w.P.heard, 1);
    w.P.set(true); w.run(4); assert.equal(w.P.heard, 2, "overdue sound resumes once before the shortest repeat interval");
  }
}));
