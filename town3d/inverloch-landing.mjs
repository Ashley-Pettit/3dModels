// A helicopter over the Recreation Reserve's oval: the footy stops, everyone runs to the boundary, somebody in hi-vis runs out to bring you down in the middle, and the ambulance drives on with the patient,
// who's carried into the helicopter (inverloch-ambulance.mjs). Ash, 29 December 2026: "If i fly the helicopter over the footy oval, move the players around the court, in inverloch they do this in emergencies. Show a person directing me where to land", then
// "at the oval when the footy players get off the field, put an ambulence there ready to take the patient. No H in the middle".
//
// The signals are near enough the ones ground crews use, as you see them from the front: both arms beckoning for come on, an arm out to the side you should go to with the other swinging over, both arms beating down for
// come down, and a wave once you're on the grass. Who does it in Inverloch is a guess: this is nobody in particular, with no service's name or badge.
//
// With two or more helicopters (Ash, that night: "the helicopter scene is good but buggy if i have 2 ppl there, maybe the 2 helicopters or 2 players confused things") each is kept track of by itself: whoever brings them in stays with one till it's down
// and then turns to the next, each has a spot of its own, and each gets a patient, off the one ambulance. And everybody who's there sees the same thing at the same time: one phone's show is told to the rest (`together`).
//
// Small shapes in the townspeople's own material, made by inverloch-players.mjs with its own: no pictures, no new shader, nothing fetched, no listeners.
import * as amb from "./inverloch-ambulance.mjs?v=7";
export const SIZE = [amb.WIDE, amb.LONG], PAD = [0, 0], OVER = 18, HIGH = 110, STAND = 16, GONE = 6, RISE = 10;   // where you're brought down, in the oval's own metres (along it, across it); how far outside the line, and how high up, still counts; how far past the middle they stand; how long after you've gone it goes on (s); and how high up you are, once you've landed and taken off again, when they're all called straight back

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, UP = [0, 1, 0];
const put = (M, i, x, y, z, p, s = 1) => { const o = i * 16; for (let k = 0; k < 3; k++) { M[o + k] = x[k] * s; M[o + 4 + k] = y[k] * s; M[o + 8 + k] = z[k] * s; M[o + 12 + k] = p[k]; } M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1; };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// which signal: how far the helicopter has to go, in the way they're facing it ([to their left, towards them]), how far off the grass it is, and whether it's down
export function signal(left, near, up, down) { const d = Math.hypot(left, near); return down ? "hello" : d < 7 ? "down" : Math.abs(left) > Math.abs(near) * 1.15 ? left > 0 ? "left" : "right" : near > 0 ? "come" : "back"; }
// each arm's way out from its shoulder: [to their left, up, forwards]. e: 1 the left arm, -1 the right
export function arm(what, e, t) { const w = .5 + .5 * Math.sin(t * 5.2); if (what === "come") { const a = .15 + 1.15 * w; return unit([.22 * e, Math.cos(a), Math.sin(a)]); } if (what === "back") return unit([.16 * e, .1 - .75 * (1 - w), .55 + .5 * w]);
  if (what === "left" || what === "right") { if (e === (what === "left" ? 1 : -1)) return unit([e, .04, .12]); const a = .25 + 1.15 * w; return unit([e * Math.cos(a), Math.sin(a), .12]); }
  if (what === "down") { const a = .02 + .7 * w; return unit([e * Math.cos(a), -Math.sin(a), .16]); } if (what === "hello" && e < 0) return unit([-.3 + .28 * Math.sin(t * 7), 1, .14]); return unit([.2 * e, -1, .05]); }

// ---- who's flying over it, and what everybody does about it
// PADS: where they're brought down: the middle, and either side of it, each near enough for the stretcher and with the blades clear of the next one's. SAME: how near a helicopter with somebody new in it, or nobody, has to be to one that was there to be the same one (m). LOST: how long it's
// still there after it was last heard of (s): somebody getting in or out can lose it for a moment. CLOSE: a spot's taken with one standing this near it. OFF: how far from one that's down whoever's bringing you in keeps (m). HELLO: how long they wave at one that's down before they turn to the next (s)
export const PADS = [PAD, [-17, -7], [17, 6]], SAME = 5, LOST = 1.5, CLOSE = 13, OFF = 9.6, HELLO = 2.5;
const AWAY = Math.atan2(amb.IN.at(-1)[0], amb.IN.at(-1)[1]), DOORS = (([a, b], [p, q]) => { const l = Math.hypot(a - p, b - q), k = amb.LONG / 2 + amb.READY; return [a - (a - p) / l * k, b - (b - q) / l * k]; })(amb.IN.at(-1), amb.IN.at(-2));   // (which way the ambulance is from the middle, and where the stretcher waits: whoever brings you in keeps out from between it and you)
const off = (a, b, p, q) => { const d = [q[0] - p[0], q[1] - p[1]], t = Math.max(0, Math.min(1, ((a - p[0]) * d[0] + (b - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return Math.hypot(a - p[0] - d[0] * t, b - p[1] - d[1] * t); };   // (how far a spot is from the line between two others)
// `see` is told where every helicopter is, 30 times a second, in the oval's own metres: { id, a, b, up, down, h, own }, and `free(a, b)`: none of the players is in the ambulance's way there, and `unseen(a, b)`: nobody would see it turn up there
export function crew(half) { const van = amb.crew(), all = [], S = { on: false, t: 0, gone: 0, man: null, what: "come", times: 0, van, all, heli: null, to: null, led: null, get busy() { return S.on || !!S.man || van.busy; },
    // (`about`: the ambulance, and the stretcher with the two who push it, while they're on the oval. Called back, the players go round them: [along, across, heading, half its length, half its width]. And there's no bounce till it's driving off)
    get about() { if (!van.busy || Math.hypot(van.a / half.a, van.b / half.b) > 1.03) return null; const L = [[van.a, van.b, van.h, amb.LONG / 2, amb.WIDE / 2]], b = van.bed; if (b) L.push([b.a, b.b, b.h, 1.6, .5]); return L; }, get hold() { return !!S.about && van.phase !== "out" && van.phase !== "back"; } };
  const over = h => h.up < HIGH && Math.hypot(h.a / (half.a + OVER), h.b / (half.b + OVER)) < 1, apart = (h, q) => Math.hypot(h.a - q.a, h.b - q.b);
  let wave = 0, was = false, spot = null; S.reset = () => { all.length = 0; S.on = was = false; S.man = S.heli = S.to = S.led = spot = null; S.gone = wave = 0; van.reset(); }; S.reset();
  // each one over the oval, from one look to the next, in the order they came. `landed`: it's been down. `left`: how high it's been since it took off again, or 0: once you've been down and you're up past RISE you've left, wherever you go from there (Ash, 29 December 2026, "as i take off, let the
  // footy restart a bit faster"). Come well back down, or go right away and come back, and they clear it for you again. `fed`: it has its patient, till it's been up. `trip`: which time out the ambulance brought it
  const meet = (list, dt) => { const rest = new Set(all), take = (h, q) => { rest.delete(h); h.id = q.id; h.a = q.a; h.b = q.b; h.up = q.up; h.down = !!q.down; h.h = q.h || 0; h.own = !!q.own; h.lost = 0; }, fresh = [];
    list.forEach((q, i) => { const id = q.id ?? `#${i}`, h = all.find(h => h.id === id); if (h && rest.has(h)) take(h, { ...q, id }); else fresh.push({ ...q, id }); });
    for (const q of fresh) { const h = q.down && [...rest].find(h => h.down && apart(h, q) < SAME); if (h) take(h, q); else if (over(q)) { const n = { landed: false, left: 0, fed: false, trip: -1, pad: null }; take(n, q); all.push(n); } }
    for (const h of rest) h.lost += dt; for (let i = all.length; i--;) if (all[i].lost > LOST || !over(all[i])) all.splice(i, 1);
    for (const h of all) { if (h.down) h.landed = true; if (h.up > 3) h.fed = false; if (h.left) h.left = h.up < Math.min(40, h.left * .6) ? 0 : Math.max(h.left, h.up); else if (h.landed && h.up > RISE) { h.left = h.up; h.landed = false; } } };
  // the spot it's brought down on: the middle, or beside whoever has that. (Kept till somebody else is standing on it)
  const spare = h => { const by = (p, o) => Math.hypot(o.a - p[0], o.b - p[1]) < CLOSE, on = all.filter(o => o !== h && !o.left && o.down); if (!h.pad || on.some(o => by(h.pad, o))) h.pad = PADS.find(p => !on.some(o => by(p, o)) && !all.some(o => o !== h && !o.left && !o.landed && o.pad === p)) || PADS[0]; return h.pad; };
  // where they stand to do it: across the spot from the way it's coming, or as near that as is clear of the stretcher, the ambulance and anything standing about. And where they run in from
  const stand = (h, pad) => { const da = h.a - pad[0], db = h.b - pad[1], to = Math.hypot(da, db) > 4 ? Math.atan2(-da, -db) : AWAY + Math.PI, others = all.filter(o => o !== h && o.down), at = w => [pad[0] + Math.sin(w) * STAND, pad[1] + Math.cos(w) * STAND], ok = ([a, b]) => Math.hypot(a / half.a, b / half.b) < .97 && off(a, b, DOORS, pad) > 12.4 && amb.IN.slice(-14).every(p => Math.hypot(a - p[0], b - p[1]) > 5) && others.every(o => Math.hypot(a - o.a, b - o.b) > OFF + 1);
    let w = to; for (let k = 0; k < 32; k++) { const q = to + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .2; if (ok(at(q))) { w = q; break; } } S.at = at(w); const l = Math.hypot(...S.at) || 1, e = 1.03 / Math.hypot(S.at[0] / l / half.a, S.at[1] / l / half.b); S.from = [S.at[0] / l * e, S.at[1] / l * e]; };
  // who they're looking at: one coming in, till it's been down a moment; then the next. And only another that's a lot nearer in takes them off one that's still up
  const look = (here, dt) => { const far = h => Math.hypot(h.a, h.b) + h.up, due = here.filter(h => !h.landed).sort((p, q) => far(p) - far(q)), h = S.heli, there = here.includes(h); wave = there && h.landed ? wave + dt : 0; if (!there) S.heli = due[0] || here[0] || null; else if (due.length && due[0] !== h && (h.landed ? wave > HELLO : far(due[0]) + 25 < far(h))) S.heli = due[0]; };
  // whose patient it is: whoever's down first, near enough for the stretcher, and it's theirs till it's done. A helicopter only gets one for each time it comes down, and only one off each trip the ambulance makes
  const serve = here => { const due = here.filter(h => !h.fed && (h.trip !== van.trips || van.phase === "gone" || van.phase === "away")), set = van.picked > 0 || van.roll > OUT; if (van.got && S.to) { S.to.fed = true; S.to.trip = van.trips; S.to = null; }
    if (van.got || !(set && all.includes(S.to))) S.to = van.got ? null : due.find(h => h.down && van.route(h).ok) || (due.includes(S.heli) ? S.heli : due[0] || null); if (due.length && !van.bed && van.got && van.phase === "there") van.next(); if (due.length && van.phase === "gone") van.again = true; };
  // (the same, by somebody else's word of it. `ref`: a helicopter of theirs, by whose it is, or by where it stands if nobody's in it (each phone has its own list of those), or as they have it if there's none here)
  const ref = q => !q ? null : all.find(h => h.id === q[0] && q[0][0] !== "@") || all.find(h => h.down && Math.hypot(h.a - q[1], h.b - q[2]) < SAME) || { id: q[0], a: q[1], b: q[2], up: q[3], down: q[3] < .9, h: q[4], landed: true, left: 0, own: false };
  const follow = (L, dt) => { const W = L.word, age = Math.min(QUIET, L.age); S.gone = 0; S.on = W.on; S.heli = W.on ? ref(W.eye) : null; S.to = ref(W.to); S.at = W.at || S.at; S.from = W.from || S.from; if (S.heli && W.pad) S.heli.pad = W.pad; const fed = W.fed.map(ref); for (const h of all) { h.fed = fed.includes(h); if (h.fed) h.trip = van.trips; }
    if (W.man && !S.man) S.man = person(...W.man); return van.follow(W.van, age, dt, !was); };
  const person = (a, b, h) => ({ a, b, h, st: 0, sp: 0, arms: [[-.2, -1, 0], [.2, -1, 0]] });
  S.see = (list, dt, free, unseen) => { if (list.length || all.length) meet(list, dt); const here = all.filter(h => !h.left), on = S.on; let led = null;
    if (S.led) led = follow(S.led, dt); else { if (here.length) { S.gone = 0; S.on = true; } else if (S.on && (all.length || (S.gone += dt) > GONE)) S.on = false;
      if (!S.on) S.heli = S.to = spot = null; else { look(here, dt); serve(here); if (S.heli && !S.heli.landed) { const pad = spare(S.heli); if (was && S.at) spot ??= { h: S.heli, pad };  /* (carrying on from somebody else's show: as they were) */ if (spot?.h !== S.heli || spot.pad !== pad) { stand(S.heli, pad); spot = { h: S.heli, pad }; } } else if (!S.at || !on) stand(S.heli || { a: 0, b: 0 }, PAD); } }
    if (S.on && !on) S.times++; if (S.on && S.from) S.man ??= person(...S.from, Math.atan2(-S.from[0], -S.from[1])); was = !!S.led;
    const low = all.filter(h => h.up < 9); van.others = all.filter(h => h.down && h !== S.to).map(h => [h.a, h.b]); if (S.on || van.phase !== "away") van.step(S.on, S.to, dt, led ? null : (a, b) => !low.some(h => Math.hypot(h.a - a, h.b - b) < 11) && (!free || free(a, b)), led ? null : unseen, led);
    // (they run in from the boundary to where they'll stand, across the middle from the way you came in, turn with you, and run off again once you've gone. Round anything that's standing in the way, clear of its blades)
    const p = S.man; if (p && S.from) { S.t += dt; const q = S.heli, pad = q?.pad || PAD, to = S.on ? S.at : S.from, da = to[0] - p.a, db = to[1] - p.b, d = Math.hypot(da, db), v = d < .3 ? 0 : Math.min(7.6, d * 2); let ua = d > .05 ? da / d : 0, ub = d > .05 ? db / d : 0; p.sp += (v - p.sp) * Math.min(1, dt * 6);
      for (const h of all) if (h.down) { const x = p.a - h.a, y = p.b - h.b, l = Math.hypot(x, y) || 1, out = ua * x / l + ub * y / l; if (l > OFF + .6) continue; if (out < 0) { const e = ua * -y + ub * x < 0 ? -1 : 1; ua = -y / l * e; ub = x / l * e; } if (l < OFF) { const k = Math.min(OFF - l, 6 * dt); p.a += x / l * k; p.b += y / l * k; } }
      p.a += ua * p.sp * dt; p.b += ub * p.sp * dt; p.st += p.sp > .3 ? (2.2 + 1.6 * p.sp) * dt : 0; if (!S.on && d < .5) S.man = null;
      p.h += wrap((p.sp > 2.5 || !q ? Math.atan2(ua, ub) : Math.atan2(q.a - p.a, q.b - p.b)) - p.h) * Math.min(1, dt * 7); const f = [Math.sin(p.h), Math.cos(p.h)], go = q ? [pad[0] - q.a, pad[1] - q.b] : [0, 0]; S.what = p.sp > 2.5 || !q ? "run" : signal(go[0] * f[1] - go[1] * f[0], -(go[0] * f[0] + go[1] * f[1]), q.up, q.down);
      for (const j of [0, 1]) { const to = S.what === "run" ? unit([j ? .2 : -.2, -1, (j ? 1 : -1) * Math.sin(p.st) * .9]) : arm(S.what, j ? 1 : -1, S.t), k = Math.min(1, dt * 10); p.arms[j] = unit(p.arms[j].map((n, i) => n + (to[i] - n) * k)); } }
    return S.busy; };
  // what's going on, for the other phones: all of it plain numbers and whose helicopter's whose
  S.tell = () => { const say = h => h ? [h.id, h.a, h.b, h.up, h.h] : 0, p = S.man; return tidy([1, S.on ? 1 : 0, van.tell(), S.at || 0, S.from || 0, p ? [p.a, p.b, p.h] : 0, S.heli?.pad || 0, say(S.heli), say(S.to), all.filter(h => h.fed).map(say)]); };
  return S; }
const OUT = amb.LONG / 2 + amb.READY + .9 + .3;   // (how far the stretcher's rolled once it's on its way over to somebody)
const tidy = v => Array.isArray(v) ? v.map(tidy) : typeof v === "number" ? Math.round(v * 100) / 100 : v;

// ---- one show for everybody. Each phone works it all out for itself, from where it sees the helicopters, and whoever's there first tells the rest how it's going, twice a second: what the ambulance is up to and how far along it is, whose helicopter it's for, and who's being brought in. The rest keep up with that.
// Whoever comes along later joins in where it's up to. If the one telling goes, or leaves the oval, the next takes over from there; two of them at once, and the lower name has it. An older copy of the game takes no notice, and shows its own as it did.
// EVERY: how often it's told (s). QUIET: how long after the last word somebody else takes over. LISTEN: how long a phone that's just got there waits to hear if there's a show already
export const EVERY = .5, QUIET = 2, LISTEN = 1.2;
// a word from somebody else, or null if it isn't one: it comes through a public message broker, so nothing's taken on trust
export function hear(raw) { const num = (v, m = 400) => Number.isFinite(v) && Math.abs(v) <= m, nums = (v, n, m) => Array.isArray(v) && v.length === n && v.every(q => num(q, m)), some = (v, n) => v === 0 || nums(v, n), who = v => v === 0 || Array.isArray(v) && v.length === 5 && typeof v[0] === "string" && v[0].length < 24 && nums(v.slice(1), 4);
  if (!Array.isArray(raw) || raw.length !== 10 || raw[0] !== 1) return null; const [, on, van, at, from, man, pad, eye, to, fed] = raw; if (!some(at, 2) || !some(from, 2) || !some(man, 3) || !some(pad, 2) || !who(eye) || !who(to) || !Array.isArray(fed) || fed.length > 12 || !fed.every(q => q && who(q))) return null;
  if (!Array.isArray(van) || van.length !== 10 || !nums(van.slice(0, 8), 8, 900) || !some(van[8], 5) || !some(van[9], 2) || ![0, 1, 2, 3, 4, 5].includes(van[0]) || van[1] < 0 || van[4] < 0 || van[6] < 0) return null; return { on: !!on, van, at, from, man, pad, eye, to, fed }; }
export function together(S) { const J = { from: null, word: null, at: -1e9, lead: false, since: 0, last: 0, sent: -1e9, get following() { return !!S.led; } };
  J.got = (raw, id, now) => { const word = hear(raw); if (!word || J.from && J.from !== id && now - J.at < QUIET && J.from < id) return; J.word = word; J.from = id; J.at = now; };
  // each look, before `S.see`. now: seconds. me: whose phone this is. send: tells everybody
  J.tick = (now, me, send) => { if (now - J.last > 1.5) { J.lead = false; J.since = 0; } J.last = now; const heard = J.word && now - J.at < QUIET && J.from !== me;
    if (heard && (!J.lead || J.from < me)) { J.lead = false; J.since = 0; S.led = { word: J.word, age: now - J.at }; return; }
    S.led = null; if (!S.busy && !S.all.length) { if (J.lead && send) send(S.tell()); J.lead = false; J.since = 0; return; } J.since ||= now; if (now - J.since > LISTEN) J.lead = true; if (J.lead && send && now - J.sent > EVERY) { J.sent = now; send(S.tell()); } };
  return J; }

// ---- the shapes. `shape` and `ball8` are inverloch-players.mjs's
const VEST = 0xe4f03a, TAPE = 0xe3e8ea, ORANGE = 0xff6a1f, TROUSERS = 0x1f2b40, BOOT = 0x17181b, WHITE = 0xf6f6f2, SKIN = 0xd9a987;
export const landShapes = (shape, ball8) => ({
  crewBody: () => shape().tube([[.8, .178, .126], [.95, .172, .12]], () => TROUSERS).tube([[.88, .186, .134], [1, .187, .134], [1.055, .19, .134], [1.2, .2, .134], [1.255, .21, .134], [1.41, .198, .116], [1.46, .078, .07]], (a, i) => i === 1 || i === 3 ? TAPE : Math.abs(Math.abs(a) - 45) < 14 && i > 1 ? TAPE : i < 3 ? VEST : ORANGE),
  crewLeg: () => shape(8).tube([[-.82, .068, .076], [-.45, .074, .08], [0, .09, .096]], () => TROUSERS).box(-.05, -.875, -.08, .05, -.79, .17, BOOT),
  crewArm: () => shape(6).tube([[-.63, .032, .036], [-.56, .036, .038]], () => SKIN).tube([[-.58, .045, .047], [-.34, .048, .05], [-.28, .049, .051], [0, .062, .062], [.05, .032, .032]], (a, i) => i === 1 ? TAPE : VEST).tube([[-1.08, .012, .012], [-1.06, .034, .034], [-.66, .034, .034], [-.64, .016, .016]], () => ORANGE),   // (with an orange wand in the hand)
  crewHat: () => shape(8).tube([[1.655, .15, .175, .02], [1.67, .15, .175, .02]], () => WHITE).tube([[1.66, .118, .128, -.005], [1.75, .1, .11, -.005], [1.79, .001, .001, 0]], () => WHITE).tube([[1.44, .125, .06], [1.62, .124, .05]], a => Math.abs(Math.abs(a) - 90) < 32 ? 0x2a2d31 : SKIN),   // (a hard hat, and ear muffs)
  ...amb.vanShapes(shape, ball8) });
// how many of each there are, and which of them are the ambulance itself (always there) rather than the people
export const COUNT = { crewBody: 1, crewArm: 2, crewHat: 1, medBody: 2, medArm: 4, medHat: 2, head: 3, crewLeg: 6, bed: 1, patient: 1 }, VAN = { vanBody: 1, vanDoorL: 1, vanDoorR: 1, vanLamp: 6, vanCrew: 2 }, LAMPS = [0x1f4dff, 0x1f4dff, 0x1f4dff, 0xff2418, 0x1f4dff, 0xff2418];

// ---- where every piece goes, written straight into the copies' numbers. `out` and `turn` are the oval's (its metres to the town's), `floor` how high the grass is
const NONE = (M, i) => M.fill(0, i * 16, i * 16 + 15);
function stand(M, n, p, arms, [body, bi, arm, hat, hi], out, turn, floor, lift = 0) { const [x, z] = out(p.a, p.b), y = floor(x, z) + .03 + lift + Math.abs(Math.cos(p.st)) * Math.min(.07, p.sp * .012), h = turn(Math.sin(p.h), Math.cos(p.h)), F = [Math.sin(h), 0, Math.cos(h)], L = cross(UP, F), s = n ? 1 + n * .012 : 1.05, T = unit(add(UP, F, Math.min(.14, p.sp * .022))), Z = cross(L, T), o = [x, y, z];
  put(M[body], bi, L, T, Z, o, s); put(M.head, n, L, T, Z, o, s); put(M[hat], hi, L, T, Z, o, s);
  for (const [j, e] of [[0, -1], [1, 1]]) { const a = e * Math.sin(p.st) * Math.min(.85, p.sp * .16), down = unit(add(T.map(v => -v * Math.cos(a)), Z, Math.sin(a))), up = down.map(v => -v); put(M.crewLeg, n * 2 + j, L, up, cross(L, up), add(add(o, T, .875 * s), L, .092 * e * s), s);
    const [l, u, f] = arms[j], d = unit([0, 1, 2].map(k => L[k] * l + T[k] * u + Z[k] * f)), Y = d.map(v => -v), side = unit(cross(Y, Math.abs(d[0] * F[0] + d[2] * F[2]) > .9 ? UP : F)); put(M[arm], bi * 2 + j, side, Y, cross(side, Y), add(add(o, T, 1.375 * s), L, .222 * e * s), s); } }
// (their hands: on the rails in front of them, or behind if they're the one in front, or wherever `carry` has them)
const HOLD = [unit([-.02, -.72, .62]), unit([.02, -.72, .62])], LEAD = [unit([-.06, -.86, -.5]), unit([.06, -.86, -.5])], hands = m => m.arms || (m.lead ? LEAD : HOLD);
export function draw(S, M, out, turn, floor) { if (S.man) stand(M, 0, S.man, S.man.arms, ["crewBody", 0, "crewArm", "crewHat", 0], out, turn, floor); else { for (const k of ["crewBody", "crewHat", "head"]) NONE(M[k], 0); for (const j of [0, 1]) { NONE(M.crewArm, j); NONE(M.crewLeg, j); } }
  const bed = S.van.bed; S.van.meds.forEach((m, i) => { if (bed) { stand(M, 1 + i, m, hands(m), ["medBody", i, "medArm", "medHat", i], out, turn, floor, bed.up); return; } for (const k of ["medBody", "medHat"]) NONE(M[k], i); NONE(M.head, 1 + i); for (const j of [0, 1]) { NONE(M.medArm, i * 2 + j); NONE(M.crewLeg, 2 + i * 2 + j); } });
  const lay = (k, p) => { if (!p) return NONE(M[k], 0); const [x, z] = out(p.a, p.b), h = turn(Math.sin(p.h), Math.cos(p.h)), F = [Math.sin(h), 0, Math.cos(h)]; put(M[k], 0, cross(UP, F), UP, F, [x, floor(x, z) + .02 + p.up, z]); }; lay("bed", bed); lay("patient", bed && (S.van.patient || bed.full && bed)); }
export function park(V, M, out, turn, floor) { if (V.phase === "gone") { for (const k in VAN) for (let i = 0; i < VAN[k]; i++) NONE(M[k], i); return; } const [x, z] = out(V.a, V.b), h = turn(Math.sin(V.h), Math.cos(V.h)), F = [Math.sin(h), 0, Math.cos(h)], a = floor(x + F[0] * 1.9, z + F[2] * 1.9), b = floor(x - F[0] * 1.8, z - F[2] * 1.8), X = cross(UP, F), Z = unit([F[0] * 3.7, a - b, F[2] * 3.7]), T = cross(Z, X), at = (u, v, w) => add(add(add([x, (a + b) / 2 + .01, z], X, u), T, v), Z, w); put(M.vanBody, 0, X, T, Z, at(0, 0, 0));
  const o = V.doors * 1.83; [1, -1].forEach(e => { const d = add(X.map(v => -v * e * Math.cos(o)), Z, -Math.sin(o)); put(M[e > 0 ? "vanDoorL" : "vanDoorR"], 0, d, T, cross(d, T), at(e * .85, 0, -2.99)); });
  // (whoever's in the front: they're the two who bring the stretcher, so the cab's empty while that's out)
  for (const i of [0, 1]) if (V.bed) NONE(M.vanCrew, i); else put(M.vanCrew, i, X, T, Z, at(i ? .42 : -.42, 0, 0));
  // (one side and then the other while it's out; and just the lenses when it isn't. The last two are small ones, in the bull bar)
  const on = V.phase !== "away", k = Math.floor(V.t * 5) % 2; [[-.62, 2.575, .67], [.62, 2.575, .67], [-.56, 2.55, -2.67], [.56, 2.55, -2.67], [-.67, .65, 3.118], [.67, .65, 3.118]].forEach((q, i) => { const lit = on && (i % 2 === k), w = i > 3 ? .45 : 1; put(M.vanLamp, i, X.map(v => v * w), T.map(v => v * (lit ? 1.25 : .55) * w), Z.map(v => v * (i > 3 ? lit ? .3 : .16 : 1)), at(...q), 1); }); }
