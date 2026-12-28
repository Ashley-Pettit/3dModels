// The sound of Inverloch's beach (town3d/inverloch-beach-sound.mjs). Run: node --test tools/test-inverloch-beach-sound.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { toWater, surfAt, loudness, beachSound } from "../town3d/inverloch-beach-sound.mjs";
const src = readFileSync(new URL("../town3d/inverloch-beach-sound.mjs", import.meta.url), "utf8"), app = readFileSync(new URL("../app.html", import.meta.url), "utf8");

// a coast along z = 100: sea past it, land sloping up behind, and a creek 8 m wide at x = 400
const coast = (x, z) => z > 100 ? -3 : Math.abs(x - 400) < 4 ? -2 : (100 - z) * 0.05 + 0.2;

test("it finds the water and how far off it is", () => {
  const w = toWater(coast, 0, 0, 40); assert.ok(Math.abs(w.d - 60) < 6, `${w.d} m`); assert.ok(w.z > 0.98 && Math.abs(w.x) < 0.1, "straight at the sea"); assert.ok(Math.abs(w.at[1] - 100) < 6);
  assert.equal(toWater(coast, 0, 0, 140).d, 0, "standing in it"); assert.equal(toWater(coast, 0, 0, -400), null, "nothing within 300 m");
  assert.equal(toWater((x, z) => Math.abs(x - 400) < 4 ? -2 : 5, 0, 390, -400), null, "a creek isn't the sea");
  assert.ok(toWater(coast, 1.2, 0, 40).d < toWater(coast, 0, 0, 40).d - 10, "and it comes in with the tide"); });

test("surf on the ocean side, not up the inlet", () => { assert.equal(surfAt([-2410, 1170]), 1, "the surf club"); assert.equal(surfAt([356, -126]), 0, "the jetty"); assert.equal(surfAt([38, -91]), 0, "the Glade"); const p = surfAt([-1300, 600]); assert.ok(p > 0.1 && p < 0.6, `Point Norman, some of it: ${p}`); });

test("quieter the further off you are, or the higher up", () => { const L = [0, 20, 60, 120, 200, 290].map(d => loudness(d, 3, 1).surf); L.reduce((a, b) => (assert.ok(b < a), b)); assert.equal(loudness(320, 3, 1).surf, 0); assert.ok(loudness(5, 150, 1).surf < 0.3); assert.equal(loudness(5, 700, 1).surf + loudness(5, 700, 0).lap + loudness(5, 700, 0).gulls, 0, "Free view, from up high"); });

// an audio context that keeps count
const audio = () => { const made = [], P = () => ({ value: 0, setValueAtTime(v) { this.value = v; assert.ok(Number.isFinite(v)); }, linearRampToValueAtTime(v) { this.value = v; assert.ok(Number.isFinite(v)); }, exponentialRampToValueAtTime(v) { assert.ok(v > 0); this.value = v; }, setTargetAtTime(v, t, k) { assert.ok(Number.isFinite(v) && Number.isFinite(t) && k > 0); this.value = v; } });
  const node = kind => { const n = { kind, to: new Set(), connect(q) { n.to.add(q); return q; }, disconnect() { n.to.clear(); }, start() { n.on = true; }, stop() { n.ended = true; }, gain: P(), frequency: P(), Q: P(), pan: P(), playbackRate: P() }; made.push(n); return n; };
  return { made, currentTime: 0, state: "running", createGain: () => node("gain"), createBiquadFilter: () => node("filter"), createStereoPanner: () => node("pan"), createBufferSource: () => node("source"), createOscillator: () => node("osc") }; };
const world = () => { const a = audio(), out = { out: true }, F = { pos: { x: 0, y: 6, z: 90 }, yaw: 0, thumb: false, joys: [{ held: () => F.thumb }] }, T = { snd: { live: () => T.quiet ? null : { a, out, hiss: {} } } }, P = beachSound(T, { groundAt: coast, waterLevel: () => 0 }, { fly: () => F });
  const run = secs => { for (let i = 0; i < secs * 60; i++) { a.currentTime += 1 / 60; P.frame(); } }; return { a, F, T, P, out, run, onAir: () => a.made.some(n => n.to.has(out)) }; };

test("made once, between thumbs, and only when the sound is running", () => { const { a, F, T, P, run } = world(); T.quiet = true; run(5); assert.equal(a.made.length, 0, "it never starts the sound itself");
  T.quiet = false; F.thumb = true; run(5); assert.equal(a.made.length, 0, "not under a thumb"); F.thumb = false; run(1); const n = a.made.filter(q => q.kind === "source").length; assert.equal(n, 2); assert.ok(P.now.lap > 0.3);
  F.thumb = true; run(120); assert.equal(a.made.filter(q => q.kind === "source").length, 2, "two loops of hiss, however long you stay"); assert.ok(a.made.some(q => q.kind === "osc" && q.on), "and gulls"); });

test("inland it's off the air, and it comes back at the beach", () => { const { F, run, onAir, P } = world(); run(2); assert.ok(onAir()); F.pos.z = -600; run(20); assert.equal(onAir(), false); F.pos.z = 90; run(2); assert.ok(onAir()); P.dispose(); assert.equal(onAir(), false); });

test("the switch in Settings turns it off and on", () => { const { P, run, onAir, a } = world(); run(2); P.set(false); assert.equal(onAir(), false); const n = a.made.length; run(5); assert.equal(a.made.length, n); P.set(true); run(2); assert.ok(onAir()); });

test("nothing to download or decode, and no touch listeners", () => { assert.doesNotMatch(src, /fetch\(|decodeAudioData|new Audio|<audio|createBuffer\(|addEventListener/);
  for (const w of ["inverloch-beach-sound.mjs?v=", "beachAsset.beachSound(", "T.beach?.frame();", "T.beach?.dispose(); T.beach = null;", 'live() { return ac?.state === "running"', "soundSection()"]) assert.ok(app.includes(w), w); });
