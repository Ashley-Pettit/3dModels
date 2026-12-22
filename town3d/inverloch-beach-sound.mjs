// Inverloch's beach, to hear: surf on the ocean side, small waves along the inlet, and gulls (Ash, 22 December 2026, number 10 on the ideas list:
// "waves and gulls"). It's all made as it plays, from the two seconds of hiss the game already has for its engines: nothing to download, and nothing
// to decode in the middle of a game (a decode under a held thumb is one of the things that has dropped the Move stick).
//
// How loud it is comes from how far you are from the water, which is looked for in rings round you against the model's own ground and tide, so it moves with
// the tide. Which kind of water it is comes from where it is: the surf rolls in from the ocean west of Point Norman, and doesn't get up the inlet.
const TAU = Math.PI * 2, clamp = v => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// how far it is to open water, which way, and where. The first ring with ground under the tide that's still under it 22 m further on (a creek isn't)
const RINGS = [2, 5, 9, 14, 20, 28, 38, 50, 65, 85, 110, 140, 180, 230, 300], WAYS = 16, ACROSS = 22;
export const toWater = (groundAt, level, x, z) => { const wet = (a, b) => groundAt(a, b) < level - 0.03; if (wet(x, z)) return { d: 0, x: 0, z: 0, at: [x, z] }; let last = 0;
  for (const r of RINGS) { let sx = 0, sz = 0; for (let k = 0; k < WAYS; k++) { const c = Math.cos(k / WAYS * TAU), s = Math.sin(k / WAYS * TAU); if (wet(x + c * r, z + s * r) && wet(x + c * (r + ACROSS), z + s * (r + ACROSS))) { sx += c; sz += s; } }
    if (sx || sz) { const L = Math.hypot(sx, sz) || 1, ux = sx / L, uz = sz / L; let a = last, b = r; for (let i = 0; i < 4; i++) { const q = (a + b) / 2; if (wet(x + ux * q, z + uz * q)) b = q; else a = q; } return { d: b, x: ux, z: uz, at: [x + ux * b, z + uz * b] }; }
    last = r; }
  return null; };
// how much of the ocean's surf there is at a spot on the water, 0 to 1
export const surfAt = ([x, z]) => Math.max(smooth(-1050, -1700, x), smooth(450, 950, z));
// how loud each is (0 to 1) from this far along and this far up, given the surf there
export const loudness = (d, up, surf) => { const D = Math.hypot(d, Math.max(0, up - 3)); return { surf: surf * (1 - smooth(210, 300, D)) / (1 + D / 45), lap: (1 - surf * 0.7) * (1 - smooth(60, 110, D)) / (1 + D / 14), gulls: (1 - smooth(230, 340, D)) / (1 + D / 90), far: D }; };  // (the gulls get as far as the fish and chip shops)

// the sound itself, on a running audio context (or an offline one, to listen to it apart from the game)
export const makeBeach = ({ a, out, hiss }, rnd = Math.random) => {
  const gain = v => { const n = a.createGain(); n.gain.value = v; return n; }, filter = (type, hz, q) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; return n; }, wire = (...n) => n.reduce((p, q) => (p.connect(q), q));
  const loop = speed => { const n = a.createBufferSource(); n.buffer = hiss; n.loop = true; n.playbackRate.value = speed; n.start(a.currentTime, rnd() * 1.9); return n; };
  const low = loop(0.31), high = loop(0.83);  // (two speeds, so the two seconds of hiss never come round together)
  const gate = gain(1), pan = a.createStereoPanner ? a.createStereoPanner() : gain(1), air = filter("lowpass", 4600, 0.2); wire(air, pan, gate, out);  // (air: what's far off loses its top)
  // under the waves you can pick out: the rest of the beach, a low roar and a softer rush that swells and sinks; and the inlet's small stir
  const surf = gain(0), lap = gain(0), roar = gain(0.34), rush = gain(0.05), stir = gain(0.012); surf.connect(air); lap.connect(air); wire(low, filter("lowpass", 230, 0.4), roar, surf); wire(low, filter("bandpass", 620, 0.35), rush, surf); wire(high, filter("bandpass", 480, 0.5), stir, lap);
  const slow = a.createOscillator(), depth = gain(0.022); slow.frequency.value = 0.083; wire(slow, depth, rush.gain); slow.start();
  const swell = [0, 1, 2].map(() => { const boom = gain(0), wash = gain(0), tone = filter("bandpass", 420, 0.4), top = filter("lowpass", 1500, 0.2); wire(low, filter("lowpass", 190, 0.7), boom, surf); wire(high, tone, top, wash, surf); return { boom: boom.gain, wash: wash.gain, tone: tone.frequency, top: top.frequency }; });
  const ripple = [0, 1].map(() => { const g = gain(0), tone = filter("bandpass", 700, 0.7), top = filter("lowpass", 2100, 0.2); wire(high, tone, top, g, lap); return { g: g.gain, tone: tone.frequency }; });
  let nw = a.currentTime + 0.3, nr = nw, ng = nw + 3 + rnd() * 5, w = 0, r = 0, set = 0;
  // a wave: it draws up, folds over with a thump, and runs out as foam, about nine seconds in all (size 0 to 1)
  const wave = (v, t, s) => { const up = 1.5 + rnd() * 1.1, fold = 0.35 + rnd() * 0.5, b = t + up;
    v.boom.setValueAtTime(0, t); v.boom.linearRampToValueAtTime(0.16 * s, b); v.boom.linearRampToValueAtTime(0.80 * s, b + fold * 0.6); v.boom.setTargetAtTime(0.22 * s, b + fold * 0.7, 0.55); v.boom.setTargetAtTime(0, b + 2.4, 1.1);
    v.wash.setValueAtTime(0, t); v.wash.linearRampToValueAtTime(0.10 * s, b); v.wash.linearRampToValueAtTime(0.42 * s, b + fold); v.wash.setTargetAtTime(0.24 * s, b + fold + 0.05, 0.8); v.wash.setTargetAtTime(0.09 * s, b + 2.6, 1.3); v.wash.setTargetAtTime(0, b + 5.2, 0.9);
    v.tone.setValueAtTime(330, t); v.tone.exponentialRampToValueAtTime(640, b + fold); v.tone.setTargetAtTime(1500, b + fold + 0.2, 1.3); v.tone.setTargetAtTime(850, b + 4, 1.2);
    v.top.setValueAtTime(900, t); v.top.exponentialRampToValueAtTime(2600, b + fold); v.top.setTargetAtTime(3400, b + fold + 0.2, 1.1); v.top.setTargetAtTime(1500, b + 4, 1.4); };
  const lapping = (v, t, s) => { const up = 0.35 + rnd() * 0.4; v.g.setValueAtTime(0, t); v.g.linearRampToValueAtTime(0.12 * s, t + up); v.g.setTargetAtTime(0.03 * s, t + up + 0.05, 0.38); v.g.setTargetAtTime(0, t + up + 1.1, 0.5); v.tone.setValueAtTime(430, t); v.tone.exponentialRampToValueAtTime(820 + rnd() * 420, t + up + 0.3); };
  // a gull: one cry, rough at the edges, up a little then falling away
  const cry = (to, t, hz, len, loud) => { const o = a.createOscillator(), o2 = a.createOscillator(), rough = a.createOscillator(), rg = gain(loud * 0.34), g = gain(0), hp = filter("highpass", 820, 0.5), bp = filter("peaking", hz * 2.1, 1.1); bp.gain.value = 9;
    o.type = "sawtooth"; o2.type = "triangle"; rough.type = "sine"; rough.frequency.value = 58 + rnd() * 16;
    for (const [q, k] of [[o.frequency, 1], [o2.frequency, 1.006]]) { q.setValueAtTime(hz * 0.80 * k, t); q.exponentialRampToValueAtTime(hz * 1.16 * k, t + len * 0.24); q.exponentialRampToValueAtTime(hz * k, t + len * 0.5); q.exponentialRampToValueAtTime(hz * 0.68 * k, t + len); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + Math.min(0.05, len * 0.25)); g.gain.setValueAtTime(loud, t + len * 0.5); g.gain.linearRampToValueAtTime(0, t + len);
    const shape = gain(0); shape.gain.setValueAtTime(0, t); shape.gain.linearRampToValueAtTime(1, t + len * 0.3); shape.gain.linearRampToValueAtTime(0, t + len); wire(rough, rg, shape, g.gain);
    o.connect(hp); o2.connect(hp); wire(hp, bp, g, to); for (const x of [o, o2, rough]) { x.start(t); x.stop(t + len + 0.03); } };
  const gull = (t, k) => { const far = rnd(), loud = 0.05 * k * (1 - far * 0.72), side = a.createStereoPanner ? a.createStereoPanner() : gain(1), thin = filter("lowpass", 7000 - far * 4200, 0.4); if (side.pan) side.pan.value = (rnd() * 2 - 1) * 0.75; wire(thin, side, gate);
    const hz = 1080 + rnd() * 330, kind = rnd(); let at = t;
    if (kind < 0.55) for (let i = 0, n = 1 + Math.floor(rnd() * 4); i < n; i++) { const len = 0.30 + rnd() * 0.16; cry(thin, at, hz * (1.03 - i * 0.025) * (0.98 + rnd() * 0.04), len, loud * (1 - i * 0.12)); at += len + 0.12 + rnd() * 0.14; }  // kyow, kyow, kyow
    else if (kind < 0.8) for (let i = 0, n = 5 + Math.floor(rnd() * 5); i < n; i++) { cry(thin, at, hz * (1.2 - i * 0.04), 0.13, loud * (0.9 - i * 0.07)); at += 0.17 + rnd() * 0.03; }  // a laugh, running down
    else { cry(thin, at, hz * 1.05, 0.72 + rnd() * 0.25, loud * 0.9); at += 1; }  // one long one
    return at; };
  const to = (p, v, t, k = 0.5) => p.setTargetAtTime(v, t, k); let on = true, still = 0;
  return { a,
    // a few times a second: how loud each is, how far to the right the water is (-1 to 1), how far off, and whether the gulls are up
    run(t, L, side = 0, gulls = true, k = 1) {
      const loud = Math.max(L.surf, L.lap, L.gulls) * k; if (loud < 0.004) { if (on && ++still > 12) { gate.disconnect(); on = false; } } else { still = 0; if (!on) { gate.connect(out); on = true; nw = Math.max(nw, t); nr = Math.max(nr, t); } }  // (too far to hear: taken off the air, so it costs nothing)
      to(surf.gain, 1.05 * L.surf * k, t); to(lap.gain, 2.5 * L.lap * k, t); to(air.frequency, 4800 / (1 + (L.far || 0) / 60), t); if (pan.pan) to(pan.pan, side * 0.55 * smooth(0, 14, L.far || 0), t, 0.25);
      if (!on) { nw = nr = ng = Math.max(ng, t + 1); return; }
      if (t > nw - 0.35) { nw = Math.max(nw, t + 0.05); if (!set--) set = 4 + Math.floor(rnd() * 4); wave(swell[w++ % 3], nw, set < 2 ? 0.85 + rnd() * 0.15 : 0.42 + rnd() * 0.33); nw += 3.9 + rnd() * 2.9; }  // (they come in sets: a couple of big ones after a run of small)
      if (t > nr - 0.35) { nr = Math.max(nr, t + 0.05); lapping(ripple[r++ % 2], nr, 0.5 + rnd() * 0.5); nr += 1.9 + rnd() * 2.2; }
      if (t > ng) { if (gulls && L.gulls > 0.03) { const end = gull(t + 0.05, L.gulls * k); ng = end + 6 + rnd() * 17; } else ng = t + 4; } },
    stop() { for (const n of [low, high, slow]) try { n.stop(); } catch {} try { gate.disconnect(); } catch {} } }; };

// in the game. snd: the game's sounds (T.snd); fly: the view (BS.fly); minutes: the town's time of day
export function beachSound(T, m, { fly, minutes = () => 720 }) {
  const P = { dead: false, now: null, on: true }; try { P.on = localStorage.getItem("an3d-inv-beach") !== "0"; } catch {}
  let B = null, n = 0, seen = null, px = 1e9, pz = 1e9, pl = 1e9;
  P.frame = () => { if (P.dead || ++n % 12) return; const F = fly(), S = P.on ? T.snd?.live?.() : null; if (!F || !S) return;
    if (!B || B.a !== S.a) { if (F.joys?.some(j => j.held())) return; B?.stop(); B = makeBeach(S); }  // (made once, between thumbs; after that it's only numbers)
    const { x, y, z } = F.pos, level = m.waterLevel?.() ?? -1e9; if (!seen || Math.hypot(x - px, z - pz) > 1.5 || Math.abs(level - pl) > 0.05) { px = x; pz = z; pl = level; seen = { w: level > -1e8 && y - level < 400 ? toWater(m.groundAt, level, x, z) : null }; }
    const w = seen.w, L = w ? loudness(w.d, y - level, surfAt(w.at)) : { surf: 0, lap: 0, gulls: 0, far: 400 }, mins = minutes(), k = (T.car?.in ? 0.45 : 1) * (T.car?.bossKind?.() || T.race?.active?.() ? 0.35 : 1);
    P.now = L; B.run(S.a.currentTime, L, w ? w.x * Math.cos(F.yaw) - w.z * Math.sin(F.yaw) : 0, mins > 330 && mins < 1260, k); };
  // (Settings, Beach sound: kept on the device)
  P.set = on => { P.on = !!on; try { localStorage.setItem("an3d-inv-beach", on ? "1" : "0"); } catch {} if (!on) { B?.stop(); B = null; P.now = null; } };
  P.dispose = () => { P.dead = true; B?.stop(); B = null; };
  return P;
}
