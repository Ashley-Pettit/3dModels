// Inverloch, to hear: the footy, the netball, the kids at the skate park, the scouts' fire, bowls clicking on the greens, halyards tinkling at the yacht club, cups at the café tables and sparrows
// in a few big trees. Closer in, the Qantassaurus, water dripping in The Caves, the jetty timbers and frogs at Ayr Creek.
// (Ash, 25 December 2026: "Add subtle noises around Inverloch relevant to surroundings, like netball, footy, stake park. Keep it lightweight and not loud.")
//
// As with the beach (inverloch-beach-sound.mjs), it's all made as it plays, out of the two seconds of hiss the game already has: no files, nothing to download or decode. The games are heard as
// they're played: a thump is a kick you can see, the whistle goes when the centre has the ball back, and the wheels are as loud as the kid is quick. Nobody talks or shouts here (the umpire's yells, if you walk onto the oval, are
// recordings the page plays: inverloch-umpire.mjs. Only their whistle's from here).
//
// Light: two loops of hiss while you're near something that needs them, and a few short notes at a time that let themselves go, all through sixteen outputs made once and used over and over. With
// nothing to hear, the lot is off the air. Quiet: the loudest, a kick from ten metres off, is well under your own car's engine.
const clamp = v => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// where the still ones are (the games and the fire are asked for): the two greens, the yard full of masts, the tables outside Inlet and the bakery, and big trees by the school, the Glade and the foreshore
export const GREENS = [[193, -165.7], [232.7, -177.4]], MASTS = [89.1, -162.1], TABLES = [[-92, -351.8], [-55, -368]], TREES = [[-148.4, -641], [-111.1, -636.4], [-24, -204], [60, -152]];
// all of it, up or down. Ash wanted it "not loud": out of a phone's speaker, the loudest moment beside any of them is quieter than the small waves on the inlet from six metres off
export const LEVEL = 2.2;
// how much of a sound is left this far off: all of it beside you, half at `near`, nothing at `far`
export const left = (d, near, far) => (1 - smooth(far * .55, far, d)) / (1 + d / near);
export const REACH = { footy: [16, 170], umpire: [45, 260], netball: [9, 85], skate: [6, 46], fire: [3.5, 26], bowls: [10, 75], masts: [10, 80], cups: [5, 30], birds: [11, 60],
  qanty: [8, 28], drip: [4, 12], creak: [7, 25], frog: [10, 40] };

// Just inside the four mouths, on the outer arm and among the reeds upstream of the footbridge.
// Kept here so hearing them doesn't load any of the scenery modules.
export const DRIPS = [[-4379, 2871], [-4354, 2871], [-4320, 2828], [-4317, 2793]], JETTY = [373, -115.5], AYR = [-1362, -496];

// the sounds, on a running audio context (or an offline one, to listen to them apart from the game). `more`: another town's own (moorooka-town-sound.mjs), made out of the same few things
export const makeTown = ({ a, out, hiss }, rnd = Math.random, more = null) => {
  const gain = v => { const n = a.createGain(); n.gain.value = v; return n; }, filter = (type, hz, q) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; return n; }, wire = (...n) => n.reduce((p, q) => (p.connect(q), q)), side = v => { if (!a.createStereoPanner) return gain(1); const n = a.createStereoPanner(); n.pan.value = v; return n; };
  // (on the air from the first sound till a few seconds after the last)
  const desk = gain(LEVEL); let live = false, until = 0; const wake = t => { until = t + 4; if (!live) { desk.connect(out); live = true; } };
  // somewhere to play a short sound: how loud (0 to 1), how far to the right (-1 to 1), how far off, which takes the top off it. The same sixteen in turn: at ten sounds a second that's longer than any of them lasts
  const spots = Array.from({ length: 16 }, () => { const air = filter("lowpass", 6500, .2), p = side(0), g = gain(0); wire(air, p, g, desk); return { air, p, g }; }); let turn = 0;
  const spot = (loud, pan, d) => { const s = spots[turn++ % 16]; s.air.frequency.value = 6500 / (1 + d / 45); if (s.p.pan) s.p.pan.value = pan * .7; s.g.gain.value = loud; return s.air; };
  // a puff of hiss through a filter, and a note that slides from one pitch to another; both there and gone
  const puff = (to, t, len, type, hz, q, loud, up = .002) => { const n = a.createBufferSource(), g = gain(0); n.buffer = hiss; n.playbackRate.value = .8 + rnd() * .4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + up); g.gain.exponentialRampToValueAtTime(loud * .002, t + up + len); wire(n, filter(type, hz, q), g, to); n.start(t, rnd() * 1.5, up + len + .05); };
  const note = (to, t, len, from, end, loud, type = "sine", up = .003) => { const o = a.createOscillator(), g = gain(0); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(end, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + up); g.gain.exponentialRampToValueAtTime(loud * .002, t + up + len); wire(o, g, to); o.start(t); o.stop(t + up + len + .03); return o; };
  const S = {
    // An imagined little breathy trill, sometimes with a short answering cluck.
    qanty(to, t) {
      const hz = 275 + rnd() * 85, len = .31 + rnd() * .1, rise = 1.34 + rnd() * .42;
      puff(to, t, .26, "bandpass", hz * 2.8, 1.3, .64, .065);
      for (const k of [1, 2]) {
        const base = hz * k, o = note(to, t, len, base, base * .78, k === 1 ? .5 : .17, "triangle", .075);
        o.frequency.linearRampToValueAtTime(base * rise, t + .086);
        o.frequency.linearRampToValueAtTime(base * 1.1, t + .16);
        o.frequency.linearRampToValueAtTime(base * 1.24, t + .19);
      }
      if (rnd() < .45) note(to, t + len, .15, hz * 1.17, hz * .7, .21, "triangle", .02);
    },
    drip(to, t) {
      const hz = 930 + rnd() * 850;
      puff(to, t, .025, "bandpass", 2100, .7, .58);
      note(to, t, .074, hz, hz * 1.8, .42);
      note(to, t + .062, .18, hz, hz * 1.8, .095, "sine", .008);
    },
    creak(to, t) {
      const hz = 340 + rnd() * 115;
      puff(to, t, .29, "bandpass", hz * 1.6, 1.9, .76, .06);
      for (let i = 0; i < 4; i++) {
        const f = hz * (1 + .09 * i + .16 * rnd()), at = t + .033 * i + .011 * i * i;
        note(to, at, .135, f, f * .82, .18 - .028 * i, "triangle", .012);
        if (i) puff(to, at, .06, "bandpass", f * 2.4, 1.6, .54 - .05 * i);
      }
    },
    frog(to, t) {
      const hz = 540 + rnd() * 150;
      for (let i = 0; i < 4; i++) {
        const at = t + .04 * i;
        note(to, at, .074, hz, hz * .68, .38 - .05 * i, "triangle", .009);
        puff(to, at, .056, "bandpass", hz * 1.8, 3, .45);
      }
    },
    kick(to, t) { note(to, t, .15, 128 + rnd() * 24, 58, .9); puff(to, t, .035, "lowpass", 1100, .5, .6); },
    mark(to, t) { puff(to, t, .05, "bandpass", 900 + rnd() * 300, .7, .8); note(to, t, .05, 210, 120, .3); },
    pat(to, t) { puff(to, t, .035, "bandpass", 1300 + rnd() * 500, .8, .7); note(to, t, .04, 300, 190, .25); },
    bounce(to, t) { note(to, t, .09, 190 + rnd() * 20, 105, .8); puff(to, t, .02, "bandpass", 1500, .7, .3); },
    // (a pea whistle: two notes a little apart, fluttering)
    whistle(to, t, len = .3) { const g = gain(0), pea = a.createOscillator(), deep = gain(.32); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.62, t + .025); g.gain.setValueAtTime(.62, t + len); g.gain.linearRampToValueAtTime(0, t + len + .05); pea.frequency.value = 34; wire(pea, deep, g.gain); g.connect(to); for (const [hz, k] of [[2280, .7], [2395, .45]]) { const o = a.createOscillator(); o.frequency.value = hz; wire(o, gain(k), g); o.start(t); o.stop(t + len + .08); } pea.start(t); pea.stop(t + len + .08); },
    clap(to, t, n = 10) { for (let i = 0; i < n; i++) puff(to, t + rnd() * rnd() * 1.5, .022, "bandpass", 1050 + rnd() * 700, 1.1, .25 + rnd() * .35); },
    pop(to, t) { puff(to, t, .03, "bandpass", 1900, 1, .8); note(to, t, .045, 430, 190, .5, "triangle"); },
    land(to, t) { puff(to, t, .04, "bandpass", 1050, .8, .7); note(to, t, .06, 230, 120, .6); },
    tick(to, t) { puff(to, t, .012, "bandpass", 1500 + rnd() * 400, 1.2, .5); puff(to, t + .055, .012, "bandpass", 1300 + rnd() * 300, 1.2, .4); },  // (both pairs of wheels, over a join in the concrete)
    crackle(to, t) { puff(to, t, .004 + rnd() * .014, "highpass", 1400 + rnd() * 2200, .6, .35 + rnd() * .65, .0008); },
    bowl(to, t) { const hz = 1080 + rnd() * 160; note(to, t, .05, hz, hz * .94, .6, "triangle"); note(to, t, .02, 2750, 2600, .25); puff(to, t, .01, "bandpass", 2300, 1, .4); },
    ping(to, t) { const hz = 2150 + rnd() * 850; note(to, t, .3, hz, hz * .995, .5); note(to, t, .13, hz * 2.71, hz * 2.7, .2); },
    cup(to, t) { for (const [w, k] of [[0, 1], [.07 + rnd() * .13, .5]]) { const hz = 3100 + rnd() * 600; note(to, t + w, .05, hz, hz * .99, .5 * k); note(to, t + w, .025, hz * 1.83, hz * 1.8, .22 * k); } },
    chirp(to, t) { let at = t; for (let i = 0, n = 1 + Math.floor(rnd() * 4), hz = 3100 + rnd() * 700; i < n; i++) { const len = .045 + rnd() * .04, o = note(to, at, len, hz, hz * (.86 + rnd() * .1), .5, "sine", .008); o.frequency.setValueAtTime(hz, at); o.frequency.linearRampToValueAtTime(hz * 1.28, at + len * .4); at += len + .06 + rnd() * .09; } return at; },
  };
  if (more) Object.assign(S, more({ a, gain, filter, wire, puff, note, rnd }));
  // what goes on all the time: the people at the footy, a low murmur; each skateboard's wheels; and the fire's breath. One gate for the lot, off the air when there's nothing to hear
  const gate = gain(1), loops = []; let on = false; gate.connect(desk);
  const lane = (from, type, hz, q, top = 1900) => { const f = filter(type, hz, q), g = gain(0), p = side(0); wire(from, f, filter("lowpass", top, .3), g, p, gate); return { g: g.gain, hz: f.frequency, pan: p.pan }; };
  const heads = [gain(1), gain(1)], crowd = [lane(heads[0], "bandpass", 330, 1.1), lane(heads[1], "bandpass", 760, 1.3)], wheels = [lane(heads[0], "bandpass", 420, 1.1, 1400), lane(heads[1], "bandpass", 480, 1.1, 1400)], fire = lane(heads[0], "lowpass", 240, .4);
  const start = () => { [.62, .93].forEach((v, i) => { const n = a.createBufferSource(); n.buffer = hiss; n.loop = true; n.playbackRate.value = v; n.connect(heads[i]); n.start(a.currentTime, rnd() * 1.9); loops.push(n); }); on = true; }, stop = () => { for (const n of loops.splice(0)) try { n.stop(); n.disconnect(); } catch {} on = false; };
  const to = (p, v, t, k) => p?.setTargetAtTime(v, t, k); let still = 0;
  return { a, S, spot, get on() { return on; }, get live() { return live; },
    say(name, loud, pan = 0, d = 0, ...more) { if (loud < .0012) return; wake(a.currentTime); S[name](spot(loud, pan, d), a.currentTime + .012, ...more); },
    // how loud each of those is now: { crowd, wheels: [{ loud, speed, pan }], fire }, each { loud, pan }
    bed(t, B) { const most = Math.max(B.crowd.loud, B.fire.loud, ...B.wheels.map(w => w.loud)); if (most < .0008) { if (on && ++still > 20) stop(); if (live && !on && t > until) { desk.disconnect(); live = false; } if (!on) return; } else { still = 0; wake(t); if (!on) start(); }
      // (a murmur is never the same loudness twice: a few syllables a second, some of them lost)
      crowd.forEach((c, i) => { to(c.g, B.crowd.loud * (i ? .5 : 1) * (.25 + rnd() * rnd() * 1.5), t, .07); to(c.pan, B.crowd.pan * .5, t, .3); }); wheels.forEach((w, i) => { const b = B.wheels[i]; to(w.g, b ? b.loud : 0, t, .06); if (b) { to(w.hz, 260 + b.speed * 95, t, .08); to(w.pan, b.pan * .7, t, .1); } }); to(fire.g, B.fire.loud * (.8 + rnd() * .4), t, .15); to(fire.pan, B.fire.pan * .7, t, .2); },
    stop() { stop(); for (const n of [gate, desk]) try { n.disconnect(); } catch {} } }; };

// in the game. fly: the view (BS.fly); minutes: the town's time of day
export function townSounds(T, m, { fly, minutes = () => 720 }) {
  const P = { dead: false, on: true, heard: 0 }; try { P.on = localStorage.getItem("an3d-inv-sounds") !== "0"; } catch {}
  let N = null, n = 0, last = 0, was = null, F = null, K = 1, high = 0; const due = {}, FIRE = .22;
  // how much of a thing at x, z gets to you, from which side, and how far off it is. (`name`: whose reach it has. From up in the air you're further from all of it)
  const from = (x, z, name) => { const dx = x - F.pos.x, dz = z - F.pos.z, flat = Math.hypot(dx, dz), d = Math.hypot(flat, high), l = flat || 1; return { d, k: left(d, ...REACH[name]) * K, pan: smooth(0, 6, flat) * (dx / l * Math.cos(F.yaw) - dz / l * Math.sin(F.yaw)) }; };
  const say = (name, loud, w, ...more) => { if (loud * w.k < .0012) return; N.say(name, loud * w.k, w.pan, w.d, ...more); P.heard++; };
  // now and then: true each time it comes round, between a and b seconds after the last
  const every = (key, t, a, b) => { if (due[key] == null) { due[key] = t + Math.random() * b; return false; } if (t < due[key]) return false; due[key] = t + a + Math.random() * (b - a); return true; };
  // One clock per sound, including one shared by all four caves. Only start the
  // short first wait within earshot, then keep the longer gap even if you leave.
  const nearby = (name, x, z, t, loud, a, b) => {
    const far = REACH[name][1];
    if (t < due[name] || Math.abs(x - F.pos.x) >= far || Math.abs(z - F.pos.z) >= far) return;
    const w = from(x, z, name);
    if (w.k < .08) return;
    if (due[name] == null) { due[name] = t + 2 + Math.random() * 3; return; }
    say(name, loud, w);
    due[name] = t + a + Math.random() * (b - a);
  };
  P.frame = () => { if (P.dead || ++n % 3) return; F = fly(); const S = P.on ? T.snd?.live?.() : null; if (!F || !S) return;
    if (!N || N.a !== S.a) { if (F.joys?.some(j => j.held())) return; N?.stop(); N = makeTown(S); was = null; }  // (made once, between thumbs; after that it's a few short notes at a time)
    const t = S.a.currentTime, dt = Math.min(.2, Math.max(.001, t - last)), p = F.pos, day = minutes(); last = t; high = Math.max(0, p.y - m.groundAt(p.x, p.z) - 3);  // (0 on foot)
    K = (T.car?.in ? .5 : 1) * (T.car?.bossKind?.() || T.race?.active?.() ? .3 : 1);
    const G = T.players, bed = { crowd: { loud: 0, pan: 0 }, fire: { loud: 0, pan: 0 }, wheels: [] }, now = {};
    if (G?.group?.visible) {
      // the footy: kicks, marks, the ball coming down with nobody under it, a whistle after a goal, and the murmur of whoever's watching
      { const g = G.footy, b = g.ball, w = from(...G.oval.out(b.a, b.b), "footy"); Object.assign(now, { fair: b.time > 0, fby: b.by, fgoals: g.goals }); if (was && w.k > .01) { if (now.fair && !was.fair) say("kick", .27, w); else if (b.by && !was.fby && was.fair) say("mark", .42, w); else if (!now.fair && was.fair && !b.by) say("bounce", .24, w); if (g.goals > was.fgoals) { say("whistle", .045, w); say("clap", .22, from(...G.oval.out(0, 0), "footy"), 16); } }
        // (you've walked onto the ground: a long one from the umpire, wherever they are on it)
        const u = G.umpire; if (u) { now.blows = u.blows; if (was && u.blows > (was.blows ?? u.blows)) say("whistle", .09, from(...G.oval.out(u.a, u.b), "umpire"), .75); }
        const mid = G.oval.out(0, 0), edge = from(mid[0], mid[1], "footy"); edge.k = left(Math.max(0, edge.d - 70), 26, 110) * K; bed.crowd = { loud: .045 * edge.k, pan: edge.pan }; }
      // the netball: hands on the ball, the bounce after a goal, a few claps for it, and the centre's whistle to start again
      { const g = G.netball, b = g.ball, w = from(...G.court.out(b.a, b.b), "netball"), low = b.y < .13; Object.assign(now, { nair: b.time > 0, nby: b.by, ngoals: g.goals, nlow: low, back: was ? was.back : false }); if (was) { if (g.goals > was.ngoals) { now.back = true; if (w.k > .01) say("clap", .2, w); } if (w.k > .01) { if (b.by && !was.nby) { if (now.back) say("whistle", .036, w); else say("pat", .4, w); } else if (now.nair && !was.nair) say("pat", .2, w); if (low && !was.nlow && !b.by) say("bounce", .24, w); } if (b.by && !was.nby) now.back = false; } }
      // the skate park: each board's wheels as fast as it's going, a pop as it leaves the box and a clack as it comes down, and the joins in the concrete
      now.kids = (G.riders || []).map((r, i) => { const o = was?.kids?.[i], [x, z] = G.kidAt(r), w = from(x, z, "skate"), speed = o ? Math.min(6, Math.abs(r.u - o.u) / dt) : 0, air = r.air > 0; let run = (o?.run || 0) + speed * dt; if (o && w.k > .01) { if (air && !o.air) say("pop", .27, w); else if (!air && o.air) say("land", .28, w); if (r.turn > 0 && !(o.turn > 0)) say("land", .12, w); if (run > 2.4 && !air) { run = 0; say("tick", .26, w); } } bed.wheels.push({ loud: air ? 0 : .05 * w.k * Math.min(1, speed / 3.2), speed, pan: w.pan }); return { u: r.u, air, turn: r.turn, run }; });
      // the scouts' fire
      if (G.fire) { const w = from(...G.fire, "fire"); bed.fire = { loud: FIRE * .4 * w.k, pan: w.pan }; if (w.k > .02 && Math.random() < dt * 7) say("crackle", FIRE, w); }
    }
    // the bowls club and the cafés by day, the masts whenever there's a breeze (there always is), and sparrows between first light and dusk
    if (day > 540 && day < 1140) for (const i of [0, 1]) if (every("bowls" + i, t, 9, 26)) { const [x, z] = GREENS[i]; say("bowl", .26, from(x + (Math.random() - .5) * 24, z + (Math.random() - .5) * 24, "bowls")); }
    if (day > 420 && day < 1290) TABLES.forEach(([x, z], i) => { if (every("cups" + i, t, 2.5, 12)) say("cup", .02 + Math.random() * .025, from(x + (Math.random() - .5) * 5, z + (Math.random() - .5) * 3, "cups")); });
    if (every("masts", t, .5, 7)) { const w = from(MASTS[0], MASTS[1], "masts"); if (w.k > .02) say("ping", .028 + Math.random() * .025, w); }
    if (day > 345 && day < 1200) TREES.forEach(([x, z], i) => { if (every("tree" + i, t, 3, 14)) say("chirp", .026 + Math.random() * .022, from(x + (Math.random() - .5) * 14, z + (Math.random() - .5) * 14, "birds")); });
    const pet = T.qanty?.pet;
    if (pet) nearby("qanty", pet.x, pet.z, t, .105, 22, 45);
    if (p.x < -4250) for (const [x, z] of DRIPS) nearby("drip", x, z, t, .085, 5, 14);
    nearby("creak", JETTY[0], JETTY[1], t, .078, 12, 29);
    if (day >= 1200 || day < 345) nearby("frog", AYR[0], AYR[1], t, .066, 8, 21);
    was = now; N.bed(t, bed); };
  // (Settings, Town sounds: kept on the device)
  P.set = on => { P.on = !!on; try { localStorage.setItem("an3d-inv-sounds", on ? "1" : "0"); } catch {} if (!on) { N?.stop(); N = null; } };
  P.dispose = () => { P.dead = true; N?.stop(); N = null; };
  return P;
}
