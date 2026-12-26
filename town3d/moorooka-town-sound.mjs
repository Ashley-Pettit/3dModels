// Moorooka, to hear (Ash, 27 December 2026: "Add anything missing to moorooka prime"; Inverloch has had its own since the 25th): trains rolling through Rocklea and Yeerongpilly, a car going past, the
// hum of Ipswich and Beaudesert Roads, rattle guns and hammers in the workshops, a digger backing up where the station's being rebuilt, the tick of the button at a crossing, cups outside the cafés,
// bowls clicking at the Clubhouse, the murmur at the pub; and the birds: rainbow lorikeets, noisy miners, magpies, crows and a kookaburra, cicadas in Toohey Forest, and crickets and a curlew at night.
//
// Made as Inverloch's are (inverloch-town-sound.mjs, whose desk, sixteen outputs and two loops these go through), out of the two seconds of hiss the game already has: no files, nothing to download
// or decode. What you can see is what you hear: the train's as loud as it is near and quick, and it's the same car that goes past. Nobody talks or shouts.
//
// Light: a few short notes at a time that let themselves go, worked out 20 times a second. Quiet: as Ash asked for Inverloch's, "Keep it lightweight and not loud".
import { left, makeTown } from "./inverloch-town-sound.mjs?v=2";
const clamp = v => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;

// how far each gets: half of it left at the first, nothing at the second
export const REACH = { train: [20, 210], road: [14, 95], pass: [7, 42], gun: [9, 70], station: [16, 120], button: [3.5, 20], cups: [5, 30], bowls: [10, 70], pub: [8, 40], bird: [11, 65], magpie: [20, 120], crow: [24, 150], kooka: [40, 230], curlew: [45, 280], cricket: [9, 45], cicada: [30, 150] };

// ---- where the still ones are
// the workshops with a sign over the door in the model (MOO_FRONTS): where you'd hear a rattle gun
export const WORKSHOPS = [[-244.4, -566.9], [-755, -587.7], [-989.5, -212.4], [-686.6, 1222.9], [-638, 1038], [165, 799.3], [304.5, 978.2], [59.4, 1003.9], [-1493.5, 690.6], [64.2, 1027], [-1334.5, 1041.9], [-1051.5, -344.9], [-741.5, -559.6], [-925, -402.9], [-1016.9, -188.4], [-982.1, -238.6], [-1202, 745.3],
  [-694.6, -590.2], [-1081.6, -378.9], [-575.6, 1096], [1046.8, 813.5], [-700.6, -630.3], [-710.9, -673.7], [1294.9, 1139.1], [-607.6, 1193.6], [-1548, 673.5], [-1040.4, -284.6], [-1100.9, -81.9]];
// places to eat and drink with a table or two: cups by day (the cafés), plates of an evening (the restaurants)
export const CAFES = [[-151.2, -254.5], [-1062.3, -42], [659.2, 113.9], [-203.4, -386.9], [-133.3, -224.3], [-1079.6, 48.8], [-527.7, 911.7], [-89.3, -210.3], [-877.8, -355.2], [-1036.7, -446.7], [741.5, 1172.2], [-634.3, -1486.2], [678.2, 1507], [314.3, 1022], [309.6, -1211.8], [1286.4, 1187.8], [-1140.2, -706.7], [-1358.3, -1170.4], [-1209, 1148.8]];
export const TABLES = [[-151.6, -293.5], [-97.5, -169.3], [-74.6, -171.2], [-69.5, -162.3], [657.5, 128], [-166, -272.8], [-1060.6, 67.1], [-108.5, -186.9], [-1463.6, -535.9], [-149.8, -192.9], [-896.9, -655.2], [1347.2, 1190.4]];
export const PUBS = [[-91.8, -126.7], [213.8, -366.1], [1421.2, 1189.5]];  // The Willow Hotel, the Clubhouse and the Salisbury Hotel
export const GREENS = [[175, -452], [205.6, -425.8], [241.5, -396.3]];  // the Clubhouse's three (MOO_BOWLS)
// a pole with a button on it, by the crossings at the shops, the vet and along Ipswich Road
export const BUTTONS = [[-174.9, -291.5], [-93.2, -206.3], [-84.4, -204.2], [-219.2, -452.6], [-1122.7, 128.5], [-1135.2, 129.1], [-700.1, -554.8], [-448.1, -848.6], [-449.1, -879.5], [-303.9, -1046.6]];
export const WORKS = [-1166, 118];  // Moorooka Station, shut and being rebuilt
// big trees with something in them, where people go. `wild`: bush, for the kookaburra. `roost`: where the lorikeets come in at dusk, all at once
export const TREES = [{ x: -183, z: -289, roost: true }, { x: -196, z: 528 }, { x: 515, z: -262 }, { x: 236, z: -452 }, { x: -326, z: -950 }, { x: -6, z: -678 }, { x: -480, z: -915, wild: true }, { x: -884, z: 566 }, { x: -658, z: 602 }, { x: -302, z: -1470, roost: true }, { x: -186, z: 830 }, { x: -170, z: 250 }, { x: 580, z: 30 }, { x: 624, z: -132, wild: true }, { x: 1478, z: 186, wild: true }, { x: 1585, z: 296, wild: true }, { x: 1450, z: 420, wild: true }, { x: 1520, z: -68, wild: true }, { x: -1062, z: 948 }];
export const FOREST = [[1470, 185], [1575, 290], [1450, 420], [1520, -70], [1590, 60]];  // the cicadas' end of Toohey Forest
export const ROADS = /^(Ipswich Road|Beaudesert Road|Fairfield Road|Muriel Avenue|Evans Road|Toohey Road|Riawena Road|Venner Road)$/;

// ---- the sounds of its own, each there and gone. to: where to play it; t: when
export const own = ({ a, gain, filter, wire, puff, note, rnd }) => {
  // a note that goes up and down through a list of pitches
  const slide = (to, t, len, hz, loud, type = "sine") => { const o = a.createOscillator(), g = gain(0); o.type = type; hz.forEach((f, i) => i ? o.frequency.linearRampToValueAtTime(f, t + len * i / (hz.length - 1)) : o.frequency.setValueAtTime(f, t)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + len * .2); g.gain.setValueAtTime(loud, t + len * .6); g.gain.linearRampToValueAtTime(0, t + len); wire(o, g, to); o.start(t); o.stop(t + len + .02); };
  // the same through a throat: buzzy, with everything but one band of it taken off
  const caw = (to, t, len, hz, band, q, loud) => { const f = filter("bandpass", band, q); f.connect(to); slide(f, t, len, hz, loud, "sawtooth"); };
  return {
    // rainbow lorikeets: a lot of quick screeches over the top of each other
    lorikeet(to, t) { for (let i = 0, at = t, n = 4 + Math.floor(rnd() * 7); i < n; i++) { const hz = 3900 + rnd() * 1300, len = .045 + rnd() * .05; slide(to, at, len, [hz * .86, hz * 1.12, hz * .8], .5 + rnd() * .4, "triangle"); at += .055 + rnd() * .09; } },
    // a noisy miner: the same flat pipe over and over
    miner(to, t) { const hz = 2350 + rnd() * 350; for (let i = 0, n = 3 + Math.floor(rnd() * 5); i < n; i++) slide(to, t + i * .17, .10, [hz * .92, hz * 1.12, hz * .96], .7); },
    // a magpie's carol: a run of fluted notes, some of them two at once
    magpie(to, t) { let at = t, hz = 850 + rnd() * 250; for (let i = 0, n = 5 + Math.floor(rnd() * 5); i < n; i++) { const next = 620 + rnd() * 950, len = .11 + rnd() * .15; slide(to, at, len, [hz, (hz + next) / 2 * 1.08, next], .55); if (rnd() < .45) slide(to, at + .01, len * .9, [hz * 1.5, next * 1.5], .22); at += len * (.8 + rnd() * .5); hz = next; } },
    // a crow, the short clipped sort Brisbane has
    crow(to, t) { const hz = 540 + rnd() * 90; for (let i = 0, n = 4 + Math.floor(rnd() * 4); i < n; i++) caw(to, t + i * .19, .11, [hz * 1.05, hz * 1.1, hz * .9], 1450, 1.6, .9); },
    // a kookaburra: it chuckles, gets going, and runs down again
    kooka(to, t) { let at = t; for (let i = 0, n = 17; i < n; i++) { const k = Math.sin(i / (n - 1) * Math.PI), hz = 480 + k * 420, len = .12 - k * .03; caw(to, at, len, [hz, hz * 1.25, hz * .92], 1150 + k * 500, 1.3, .35 + k * .6); at += len + .035 - k * .012; } },
    // a bush stone-curlew, off in the dark: a wail that goes up, two or three times, each a little higher
    curlew(to, t) { for (let i = 0, n = 2 + Math.floor(rnd() * 2); i < n; i++) { const hz = 1050 + i * 130; slide(to, t + i * 1.25, 1.05, [hz, hz * 1.05, hz * 1.55, hz * 1.9, hz * 1.5], .45 + i * .15); } },
    cricket(to, t) { const hz = 4250 + rnd() * 260; for (let i = 0; i < 3; i++) note(to, t + i * .034, .016, hz, hz * .995, .8, "sine", .004); },
    // cicadas: a wash of it that comes and goes, one running into the next
    cicada(to, t) { puff(to, t, 1.3, "bandpass", 4700, 6, .9, .7); puff(to, t + .1, 1.1, "bandpass", 6100, 8, .5, .6); },
    // a rattle gun: a burst of knocks with a whirr under it, then the nut's tight
    gun(to, t) { const n = 11 + Math.floor(rnd() * 12), hz = 1500 + rnd() * 500; for (let i = 0; i < n; i++) puff(to, t + i / 27, .012, "bandpass", hz, 1.1, .75); caw(to, t, n / 27, [150, 205, 190, 175], 700, .8, .35); note(to, t + n / 27 + .02, .05, 240, 150, .5); },
    clang(to, t) { const hz = 1250 + rnd() * 500; for (let i = 0, n = 2 + Math.floor(rnd() * 3); i < n; i++) { const at = t + i * (.38 + rnd() * .04); note(to, at, .16, hz, hz * .995, .5); note(to, at, .09, hz * 2.13, hz * 2.12, .3); puff(to, at, .012, "bandpass", 2600, .8, .5); } },
    air(to, t) { puff(to, t, .22 + rnd() * .3, "highpass", 2600, .5, .8, .015); },
    // something backing up
    beeps(to, t) { for (let i = 0, n = 5 + Math.floor(rnd() * 5); i < n; i++) { const g = gain(0), o = a.createOscillator(), at = t + i * .8; o.type = "triangle"; o.frequency.value = 1180; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.6, at + .01); g.gain.setValueAtTime(.6, at + .38); g.gain.linearRampToValueAtTime(0, at + .4); wire(o, g, to); o.start(at); o.stop(at + .42); } },
    // the button on a crossing's pole: a slow tick while you wait, and when it's time to go, a chirp and a quick one
    wait(to, t) { note(to, t, .022, 980, 900, .8); puff(to, t, .006, "bandpass", 1900, 1, .4); },
    walk(to, t) { note(to, t, .11, 3300, 640, .7, "triangle"); for (let i = 0; i < 18; i++) note(to, t + .16 + i * .12, .020, 540, 500, .8); },
    // a car going past: a breath of tyres
    pass(to, t) { puff(to, t, .55, "bandpass", 460 + rnd() * 160, .6, .9, .28); },
    // a train's wheels over a joint in the rail, one bogie and then the next
    joint(to, t) { for (const [w, k] of [[0, 1], [.09, .8]]) { puff(to, t + w, .03, "bandpass", 620, .9, .8 * k); note(to, t + w, .05, 128, 74, .6 * k); } },
    // its doors, before it goes
    doors(to, t) { for (let i = 0; i < 6; i++) note(to, t + i * .16, .07, 1560, 1550, .6, "sine", .006); },
  }; };

// in the game. fly: the view (BS.fly); minutes: the town's time of day; month: 0 for January (the cicadas are a summer thing)
export function townSounds(T, m, { fly, minutes = () => 720, month = new Date().getMonth(), scene = () => globalThis.anScene } = {}) {
  const P = { dead: false, on: true, heard: 0 }; try { P.on = localStorage.getItem("an3d-moo-sounds") !== "0"; } catch {}
  let N = null, n = 0, last = 0, F = null, K = 1, high = 0; const due = {}, SUMMER = month >= 10 || month <= 2;
  const from = (x, z, name) => { const dx = x - F.pos.x, dz = z - F.pos.z, flat = Math.hypot(dx, dz), d = Math.hypot(flat, high), l = flat || 1; return { d, k: left(d, ...REACH[name]) * K, pan: smooth(0, 6, flat) * (dx / l * Math.cos(F.yaw) - dz / l * Math.sin(F.yaw)) }; };
  const say = (name, loud, w) => { if (loud * w.k < .0012) return; N.say(name, loud * w.k, w.pan, w.d); P.heard++; };
  const every = (key, t, a, b) => { if (due[key] == null) { due[key] = t + Math.random() * b; return false; } if (t < due[key]) return false; due[key] = t + a + Math.random() * (b - a); return true; };
  const round = r => (Math.random() - .5) * r;
  // ---- what moves: the trains, by their carriages in the scene, and the cars
  let trains = null, looked = 0; const cars = new Map();
  const train = (t, dt) => { if (!trains && t > looked) { looked = t + 3; const life = scene()?.children?.find(c => c.name === "life"), L = []; life?.traverse(o => { if (o.isInstancedMesh && !o.frustumCulled && o.count >= 2 && o.count <= 16) L.push(o); }); const cab = L.find(o => o.count === 4 && L.some(q => q.count === 8)), mid = L.find(o => o.count === 8); if (cab && mid) trains = { cab, mid, was: [null, null], run: [0, 0], v: [0, 0], rest: [0, 0] }; }
    let best = null; if (!trains) return best; for (const i of [0, 1]) { const A = trains.cab.instanceMatrix.array, B = trains.mid.instanceMatrix.array, at = [i * 2, i * 2 + 1].map(k => [A[k * 16 + 12], A[k * 16 + 14]]).concat([0, 1, 2, 3].map(k => [B[(i * 4 + k) * 16 + 12], B[(i * 4 + k) * 16 + 14]])), was = trains.was[i], [x, z] = at[0]; trains.was[i] = [x, z]; if (!was) continue;
      const step = Math.hypot(x - was[0], z - was[1]); if (step > 60) { trains.run[i] = 0; continue; } const v = trains.v[i] += (step / dt - trains.v[i]) * Math.min(1, dt * 5); trains.run[i] += step;
      let near = null; for (const [u, w] of at) { const d = (u - F.pos.x) ** 2 + (w - F.pos.z) ** 2; if (!near || d < near[2]) near = [u, w, d]; } const w = from(near[0], near[1], "train");
      if (trains.run[i] > 24.2) { trains.run[i] %= 24.2; if (v > 2) say("joint", .20 * Math.min(1, v / 14), w); }
      // (stopped at a platform: the doors go once it's been there a while)
      if (v < .4) { trains.rest[i] += dt; if (trains.rest[i] > 7 && trains.rest[i] - dt <= 7) say("doors", .030, w); } else trains.rest[i] = 0;
      const loud = w.k * Math.min(1, .12 + v / 15); if (!best || loud > best.loud) best = { loud, v, pan: w.pan }; } return best; };
  // the main roads, their middles every 30 m, once the streets have loaded
  let roads = null; const road = () => { if (!roads) { const all = T.roadsAll; if (!all?.length) return 1e9; const names = T.streetData?.names || []; roads = []; for (const r of all) if (ROADS.test(names[r.name] || "")) for (let i = 0, p = r.pts; i + 3 < p.length; i += 2) { const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), k = Math.max(1, Math.ceil(L / 30)); for (let j = 0; j < k; j++) roads.push(p[i] + (p[i + 2] - p[i]) * j / k, p[i + 1] + (p[i + 3] - p[i + 1]) * j / k); } }
    let d = 1e9; for (let i = 0; i < roads.length; i += 2) { const dx = roads[i] - F.pos.x, dz = roads[i + 1] - F.pos.z, q = dx * dx + dz * dz; if (q < d) d = q; } return Math.sqrt(d); };
  let hum = 0;
  P.frame = () => { if (P.dead || ++n % 3) return; F = fly(); const S = P.on ? T.snd?.live?.() : null; if (!F || !S) return;
    if (!N || N.a !== S.a) { if (F.joys?.some(j => j.held())) return; N?.stop(); N = makeTown(S, Math.random, own); }  // (made once, between thumbs; after that it's a few short notes at a time)
    const t = S.a.currentTime, dt = Math.min(.2, Math.max(.001, t - last)), p = F.pos, day = minutes(); last = t; high = Math.max(0, p.y - m.groundAt(p.x, p.z) - 3);  // (0 on foot)
    K = (T.car?.in ? .5 : 1) * (T.car?.bossKind?.() || T.race?.active?.() ? .3 : 1); const work = day > 420 && day < 1020, light = day > 300 && day < 1130, night = day > 1150 || day < 290;
    const bed = { crowd: { loud: 0, pan: 0 }, fire: { loud: 0, pan: 0 }, wheels: [] };
    { const q = train(t, dt); if (q) { bed.fire = { loud: .16 * q.loud, pan: q.pan }; bed.wheels.push({ loud: .035 * q.loud * Math.min(1, q.v / 10), speed: 2 + q.v * .55, pan: q.pan }); } else bed.wheels.push({ loud: 0, speed: 1, pan: 0 }); }
    // the main roads' hum, less of it late at night
    if (every("hum", t, .4, .5)) { const d = Math.hypot(road(), high); hum = left(Math.max(0, d - 6), ...REACH.road) * K * (night ? .35 : 1); } bed.wheels.push({ loud: .011 * hum, speed: 3.4, pan: 0 });
    // a car as it goes by you
    for (const c of T.traffic?.cars || []) { if (c.away || !c.v) { cars.delete(c); continue; } const d = Math.hypot(c.x - p.x, c.z - p.z), q = cars.get(c); if (d > 45) { if (q) cars.delete(c); continue; } if (q && q.near && d > q.d && q.d < 16) { q.near = false; say("pass", .09 * Math.min(1, Math.abs(c.v) / 13), from(c.x, c.z, "pass")); } if (q) { if (d < q.d) q.near = true; q.d = d; } else cars.set(c, { d, near: true }); }
    if (work) { WORKSHOPS.forEach(([x, z], i) => { if (every("shop" + i, t, 7, 30)) { const r = Math.random(); say(r < .55 ? "gun" : r < .8 ? "clang" : "air", r < .55 ? .12 : r < .8 ? .035 : .07, from(x + round(8), z + round(8), "gun")); } });
      if (every("beeps", t, 38, 120)) say("beeps", .022, from(WORKS[0] + round(40), WORKS[1] + round(70), "station")); if (every("hammer", t, 9, 34)) say("clang", .045, from(WORKS[0] + round(40), WORKS[1] + round(70), "station")); }
    if (day > 390 && day < 960) CAFES.forEach(([x, z], i) => { if (every("cups" + i, t, 2.5, 12)) say("cup", .02 + Math.random() * .025, from(x + round(5), z + round(3), "cups")); });
    if (day > 690 && day < 1320) TABLES.forEach(([x, z], i) => { if (every("plates" + i, t, 3, 13)) say("cup", .02 + Math.random() * .022, from(x + round(4), z + round(3), "cups")); });
    if (day > 600 && day < 1410) { let best = null; for (const [x, z] of PUBS) { const w = from(x, z, "pub"); if (!best || w.k > best.k) best = w; } bed.crowd = { loud: .026 * best.k * (day > 1000 ? 1 : .55), pan: best.pan }; }
    if (day > 540 && day < 1260) for (const [i, [x, z]] of GREENS.entries()) if (every("bowls" + i, t, 9, 26)) say("bowl", .17, from(x + round(24), z + round(24), "bowls"));
    // a crossing: a tick every two seconds, and now and then it's time to go
    BUTTONS.forEach(([x, z], i) => { const key = "go" + i; if (due[key] == null) due[key] = t + 15 + Math.random() * 50; if (t > due[key]) { due[key] = t + 48 + Math.random() * 34; due["wait" + i] = t + 2.9; say("walk", .032, from(x, z, "button")); } else if (every("wait" + i, t, 1.9, 1.9)) say("wait", .030, from(x, z, "button")); });
    // the birds, from first light till dusk; at dusk, the lorikeets coming in
    TREES.forEach((q, i) => { const at = r => [q.x + round(r), q.z + round(r)];
      if (light && every("tree" + i, t, 5, 20)) { const r = Math.random(); r < .42 ? say("lorikeet", .020, from(...at(16), "bird")) : r < .74 ? say("miner", .020, from(...at(16), "bird")) : r < .88 ? say("magpie", .032, from(...at(26), "magpie")) : say("crow", .030, from(...at(40), "crow")); }
      if (q.roost && day > 1010 && day < 1130 && every("roost" + i, t, .25, 1.1)) say("lorikeet", .017, from(...at(12), "bird"));
      if (q.wild && (day > 285 && day < 420 || day > 1020 && day < 1140) && every("kooka" + i, t, 45, 160)) say("kooka", .045, from(...at(50), "kooka"));
      if (night && every("cricket" + i, t, .35, 1.3)) say("cricket", .009, from(...at(14), "cricket")); });
    if (night && every("curlew", t, 70, 200)) { const q = TREES[Math.floor(Math.random() * TREES.length)]; say("curlew", .030, from(q.x + round(60), q.z + round(60), "curlew")); }
    if (SUMMER && day > 450 && day < 1120) FOREST.forEach(([x, z], i) => { if (every("cicada" + i, t, 1.0, 1.3)) say("cicada", .030 * (.55 + .45 * Math.sin(t / 19 * TAU + i * 1.7)), from(x + round(30), z + round(30), "cicada")); });
    P.bed = bed; N.bed(t, bed); };  // (P.bed: for checks)
  P.set = on => { P.on = !!on; try { localStorage.setItem("an3d-moo-sounds", on ? "1" : "0"); } catch {} if (!on) { N?.stop(); N = null; } };
  P.dispose = () => { P.dead = true; N?.stop(); N = null; trains = null; cars.clear(); };
  return P;
}
