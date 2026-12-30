// Walking into The Inlet, 3 to 5 The Esplanade (Ash, 30 December 2026: "i want to be able to walk inside the inlet hotel and get a beer"). Both its doors open as you come near: the cafe's, under the porch on the left,
// and the main ones up the ramp or the steps. The room's in inverloch-inlet-room.mjs, the people and the glass in inverloch-inlet-people.mjs, and who pours it, and yours, in inverloch-inlet-beer.mjs. Here is what puts it all
// up and takes it away, what's solid in there and how high the floor is, and what you hear.
//
// Nothing's made until you're near. From further off it's the dark glass it always was (inverloch-the-inlet.mjs's `front`), two draws. Within MAKE the room's worked out a few thousandths of a second at a time, on
// a thumb's time too, as that touches nothing but numbers; it's handed to the graphics chip between thumbs (or with one down once you're AT the door, or you'd walk into shut glass), and once you've been gone KEEP it's all let go of.
//
// The land climbs three metres through the room. It's cut away in there by six clipping planes on the one square of ground the pub's on, and only while the room's up: the rest of the ground is drawn as it was.
import { placesKit, line, inside } from "./inverloch-kit.mjs?v=15";
import { front } from "./inverloch-the-inlet.mjs?v=10";
import { FRAME, BASE, at, uv, floorH, bayV, building, painting, pen, light, BAR, OVER, HEARTH, LOBBY, ROOMS, W, N, E, S, CEIL } from "./inverloch-inlet-room.mjs?v=1";
import { FACES, GLASS, head, NECK, pint } from "./inverloch-inlet-people.mjs?v=1";
import { installBeer, shapes } from "./inverloch-inlet-beer.mjs?v=2";

export const MAKE = 95, SHOW = 62, AT = 15, GONE = 120, KEEP = 12000, MIDDLE = at(8, 6);
export const FAR = 30;   // (how near before anyone in there moves)
const IN = [...Array(16)].map((_, i) => i % 5 ? 0 : 1), NONE = new Array(16).fill(0);

// ---- from the room's metres to the town's. place: a thing with its own x, y and h along these three, at o
const [A0, A1] = FRAME.at(0, 0), [UX, UZ] = FRAME.u, [NX, NZ] = FRAME.n;
export const place = (o, x = [1, 0, 0], y = [0, 1, 0], h = [0, 0, 1]) => [x, y, h].flatMap(v => [v[0] * UX - v[1] * NX, v[2], v[0] * UZ - v[1] * NZ, 0]).concat(A0 + o[0] * UX - o[1] * NX, BASE + o[2], A1 + o[0] * UZ - o[1] * NZ, 1);
export const ROOM = place([0, 0, 0]);

// ---- the floor, and what's solid in there: the bar, the hearth and the end of the bench. Not the tables, chairs and stools: small things don't stop you (Ash, 28 December 2026). (The walls are inverloch-the-inlet.mjs's)
const within = (u, v) => u > .1 && u < 13.32 && v > .02 && v < 17.4 || u > 6.1 && u < 12.06 && v > bayV(u) - .24 && v < .1 || u >= 12.06 && u < 16.62 && v > -2.66 && v < .32;
export const floorAt = (x, z, g) => { if (x < 5 || x > 26 || z < -293 || z > -269) return g; const [u, v] = uv(x, z); return within(u, v) ? BASE + floorH(u, v) : g; };
const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => at(...p)), round = (u, v, r) => Array.from({ length: 10 }, (_, i) => at(u + Math.cos(i * .6283) * r, v + Math.sin(i * .6283) * r));
export const solids = () => { const e = OVER - .04; return [[[.1, 1.9 - e], [3.8 + e * .4, 1.9 - e], [4.62 + e, 2.8 - e * .4], [4.86 + e, 8.4 + e], [.1, 8.4 + e]].map(p => at(...p)), round(HEARTH[0], HEARTH[1], HEARTH[2] + .02), rect(11.96, 12.04, -2.5, -1.2)]; };
// the piece of land that's cut away: a ring that bulges all the way round, over the bar, the bay and inside the main doors. Where it's outside them it's under the porch's paving, or in the shut dining wing
export const HOLE = [[.12, .06], [6.2, -1.62], [16.55, -1.62], [16.55, .24], [13.3, 17.32], [.12, 17.32]];

// ---- for inverloch-indoors.mjs: which room is where, the ways in, and where Leave puts you. (The cafe's door is 78 cm, and out in the street you're stopped 63 cm off a wall: so in front of it, under the porch, counts as in)
export const PUB = { id: "inlet", n: "The Inlet", leave: "Leave the pub", region: [-1, 17, -5, 18], start: [3.8, -1.2], rooms: [...ROOMS, ["Front porch", 3.3, 4.3, -1.5, S]], doors: [[3.3, -1.5, 4.3, -1.5, 2.3, true], [12.76, -2.62, 14.82, -2.62, 2.4, true], [3.4, .06, 4.18, .06, 2.15]], go: [.6, 1.6], at, from: uv };

export function installInlet(THREE, T, m, { grid, shade, small = false, root, fly, loading = () => false, wait = () => false, busy = () => false, toast = () => {}, beer = true, sent = () => {} } = {}) {
  if (!m.addParts || !m.insides) return null;
  const P = { dead: false, stage: 0, up: false, floorAt, cut: 0 }, doors = T.pubDoors || []; let gen = null, made = null, parts = null, heads = [], shut = null, art = null, left = 0, seen = null, folk = null, sheets = [], said = false, last = 0, ready = true; const fresh = [];
  for (const r of solids()) grid?.polygon(r);
  // the front as it is from the street: the same kit as the rest of the pub, so it looks as it did
  { let q = null; const K = placesKit(THREE, T, { groundAt: (x, z) => m.groundAt(x, z), addParts: p => { q = p; p.apart = true; } }, { shade, small }); front(K.place(1207, "pub")); K.finish(); const at0 = q.map(p => p.matrix); shut = { h: m.addParts(q), show(on) { at0.forEach((M, i) => shut.h.setMatrix(i, on ? Array.from(M || IN) : NONE)); } }; }

  // ---- the land, cut away. A copy of the ground's own material for the square it's on, the same in everything but these planes (whatever's changed on the ground's is changed on it), so what's drawn everywhere else isn't touched
  const planes = HOLE.map((p, i) => { const a = at(...p), b = at(...HOLE[(i + 1) % HOLE.length]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = new THREE.Vector3(-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L), mid = at(8, 8), s = n.x * (mid[0] - a[0]) + n.z * (mid[1] - a[1]) > 0 ? -1 : 1; n.multiplyScalar(s); return new THREE.Plane(n, -(n.x * a[0] + n.z * a[1])); }), twins = new Map();
  const land = on => { const { scene, renderer } = m.insides() || {}; if (!scene) return; if (on) renderer.localClippingEnabled = true; let n = 0; const [cx, cz] = at(7, 8); scene.traverse(o => { if (o.name !== "terrain" || !o.isMesh) return; const s = o.geometry?.boundingSphere; if (!s) return; const e = o.matrixWorld.elements, c = s.center, x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12], z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14]; if (Math.hypot(x - cx, z - cz) > s.radius * Math.hypot(e[0], e[1], e[2]) + 12) return;
      const was = o.userData.anWhole; if (!on) { if (was) { if (o.material === twins.get(was)) o.material = was; delete o.userData.anWhole; } return; } if (was && o.material === twins.get(was)) { n++; return; }
      const M = o.material; let q = twins.get(M); if (!q) { q = Object.create(M); Object.defineProperty(q, "id", { value: M.id + .5 }); q.uuid = M.uuid + "-pub"; q._listeners = {}; q.clippingPlanes = planes; q.clipIntersection = true; q.clipShadows = false; twins.set(M, q); } o.userData.anWhole = M; o.material = q; n++; }); P.cut = on ? n : 0; };

  // ---- making it, a bit at a time
  const F32 = a => new Float32Array(a), LIFT = 1.6;
  // (drawn in its own colours, as they were painted: the town's sun, shadows and tone curve don't come into it, day or night. The lists are made small before they're sent)
  const plain = (p, more = {}) => ({ positions: F32(p.P), normals: new Float32Array(p.P.length), colors: F32(p.C), uvs: F32(p.U), color: [LIFT, LIFT, LIFT], unlit: true, matrix: ROOM.slice(), ...more, onMesh: d => { const g = d.geometry, c = g.attributes.color, q = new Uint16Array(c.array.length); for (let i = 0; i < q.length; i++) q[i] = Math.max(0, Math.min(1, c.array[i] / LIFT)) * 65535; g.setAttribute("color", new THREE.BufferAttribute(q, 3, true)); g.deleteAttribute("normal"); d.castShadow = d.receiveShadow = false; d.material.toneMapped = false; d.material.fog = false; d.name = "inlet"; fresh.push(d); more.onMesh?.(d); } });
  // one picture for all of it: whichever piece is first brings it, and the rest use that
  const shared = more => ({ ...more, onMesh: d => { d.material.map = art.tex; d.material.needsUpdate = true; more?.onMesh?.(d); } });
  function* making() { made = { heads: [] }; const W2 = building({ small }); let q; while (!(q = W2.next()).done) yield; made.room = q.value; yield; const cv = document.createElement("canvas"); art = { cv, tex: null }; sheets.push(cv); yield* painting(cv, small ? .5 : 1); yield;
    for (const h of made.room.heads) { const c = Math.cos(h.turn), s = Math.sin(h.turn), H = pen({ lit: (p, n) => light([h.neck[0] + p[0] * c - p[1] * s, h.neck[1] + p[0] * s + p[1] * c, h.neck[2] + p[2]], [n[0] * c - n[1] * s, n[0] * s + n[1] * c, n[2]]) }); head(H, FACES[h.no], h.no, { small }); made.heads.push(H); yield; } made.folk = yield* shapes({ small, beer }); }
  const put = () => { const { D, G } = made.room; parts = m.addParts([plain(D, { map: art.cv, matrix: NONE.slice(), onMesh: d => { art.tex = d.material.map; } }), plain(G, { opacity: .14, matrix: NONE.slice(), doubleSide: true, onMesh: d => { d.material.depthWrite = false; } })]); };
  const people = () => { const L = made.room.heads; const h = m.addParts(made.heads.map(H => plain(H, shared({ matrix: NONE.slice() })))); heads = L.map((q, i) => ({ ...q, i, yaw: 0, tip: 0, to: 0, dip: 0, next: 0, set: M => h.setMatrix(i, M) })); heads.h = h;
    folk = installBeer(THREE, T, m, { made: made.folk, small, root, fly, wait, busy, toast, plain, shared, place, beer, sent, snd: () => P.snd, near: () => P.up }); made = null; };
  // the graphics chip's told about all of it before any's seen: its picture's sent, and what draws it is worked out off to the side (half a second of stopping, the first time, if it's left until you see it). It goes up once that's done, or when you're at the door
  const warm = () => { const q = m.insides() || {}, R = q.renderer, L = fresh.splice(0); if (!R?.compileAsync || !L.length) return; ready = false; const ok = () => { ready = true; }; setTimeout(ok, 5000); try { R.compileAsync({ traverse: f => L.forEach(f), traverseVisible() {} }, q.camera, q.scene).then(ok, ok); } catch { ok(); } };
  const show = on => { if (on === P.up) return; P.up = on; if (parts) { parts.setMatrix(0, on ? ROOM.slice() : NONE); parts.setMatrix(1, on ? ROOM.slice() : NONE); } shut.show(!on); for (const w of doors) if (w) w.hidden = on; land(on); folk?.show(on); if (!on) for (const h of heads) h.set(NONE); };
  const down = () => { show(false); folk?.dispose(); folk = null; try { heads.h?.remove(); parts?.remove(); } catch {} heads = []; parts = made = gen = art = null; for (const c of sheets.splice(0)) if (c.width) c.width = c.height = 0; /* (Safari keeps a picture until it next clears up) */ P.stage = left = 0; ready = true; fresh.length = 0; twins.clear(); };
  const failed = e => { console.warn("Inverloch: The Inlet's bar could not be put up", e); P.broken = true; down(); };
  // 1: being worked out. 2: worked out. 3: the room's up. 4: and everyone in it
  const step = ms => { const t = performance.now(); if (!P.stage) { gen = making(); P.stage = 1; } do { if (gen.next().done) { gen = null; P.stage = 2; return; } } while (performance.now() - t < ms); };

  // ---- the ones having a beer: they look about, at each other and at the cricket, and at you if you come up close
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const heed = (t, dt, eye) => { for (const h of heads) { if (t > h.next) { h.next = t + 2 + Math.random() * 5; const w = Math.random(); h.to = w < .4 ? 0 : (Math.random() - .5) * 1.3; h.dip = w < .4 ? .05 : w > .85 ? -.12 : .02; } let to = h.to, dip = h.dip; if (eye) { const dx = eye[0] - h.neck[0], dy = eye[1] - h.neck[1], d = Math.hypot(dx, dy), a = wrap(Math.atan2(-dx, dy) - h.turn); if (d < 2.6 && Math.abs(a) < 1.25) { to = a; dip = Math.atan2(h.neck[2] + .2 - eye[2], d) * .6; } } const k = Math.min(1, dt * 3.2); h.yaw += (to - h.yaw) * k; h.tip += (dip - h.tip) * k;
      const a = h.turn + h.yaw, f = [-Math.sin(a), Math.cos(a), 0], c = Math.cos(h.tip), s = Math.sin(h.tip), b = .003 * Math.sin(t * 1.3 + h.i * 2); h.set(place([h.neck[0], h.neck[1], h.neck[2] + b], [Math.cos(a), Math.sin(a), 0], [f[0] * c, f[1] * c, -s], [f[0] * s, f[1] * s, c])); } };

  P.frame = () => { if (P.dead || P.broken) return; const F = fly?.(), c = m.getCamera?.() || F?.pos; if (!c) return; const now = performance.now(), t = now / 1000, dt = Math.min(.1, t - last); last = t; const d = Math.hypot(c.x - MIDDLE[0], c.z - MIDDLE[1]) + Math.max(0, c.y - BASE - 18), first = loading();
    try {
      // (behind the loading screen: all of it at once if that's where you start, and one look at the ground as it'll be, so its drawing's ready)
      if (first) { const s = m.insides()?.scene; if (s && s !== seen) { seen = s; land(true); } if (d < MAKE) { while (P.stage < 2) step(50); if (P.stage === 2) { put(); people(); P.stage = 4; } if (d < SHOW) show(true); } return; }
      if (seen && !P.up && P.cut) land(false); { const s = P.up && m.insides()?.scene; if (s && s !== seen || s && (P.n = (P.n || 0) + 1) % 90 === 0) { seen = s; land(true); } }   // (the ground's made again if the graphics change)
      if (d > GONE) { if (P.stage) { left ||= now; if (now - left > KEEP && !wait() && !folk?.holding) down(); } } else left = 0;
      if (d < MAKE && P.stage < 4) { const held = wait(), door = d < AT + 8; if (P.stage < 2) step(held ? small ? 1.6 : 3 : small ? 4 : 8); else if (!held || door) { if (P.stage === 2) { put(); P.stage = 3; try { m.insides()?.renderer?.initTexture?.(art.tex); } catch {} } else { people(); P.stage = 4; warm(); } } }
      if (P.stage === 4) { if (P.up ? d > SHOW + 12 : d < SHOW && (ready || d < AT)) { if (!wait() || d < AT + 8 || P.up) show(!P.up); } }
      if (P.up && d < FAR || folk?.out) { const [u, v] = uv(c.x, c.z), eye = [u, v, c.y - BASE]; if (P.up && d < FAR) heed(t, dt, F?.walk ? eye : null); folk?.frame(t, dt, eye, F); } else folk?.away(); if (mine && !folk?.holding) P.own(null); hear(t, c, F);
      // (once a visit: where to go for one)
      if (beer && !said && P.up && F?.walk && !busy() && !wait()) { const [u, v] = uv(F.pos.x, F.pos.z); if (within(u, v) && v > .1) { said = true; if (!(folk?.reach(u, v))) toast("Walk up to the bar to order a beer", 3200); } }
    } catch (e) { failed(e); } };

  // ---- what you hear: a few people talking, too low to make out, and now and then a glass. Only in there, a little of it at the doors, and it stops as you leave. All out of the hiss the town has already (inverloch-town-sound.mjs)
  let N1 = null; const clamp = k => Math.max(0, Math.min(1, k));
  const bar = ({ a, out, hiss }) => { const g = v => { const n = a.createGain(); n.gain.value = v; return n; }, f = (type, hz, q) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; return n; }, wire = (...n) => n.reduce((p, q) => (p.connect(q), q)), desk = g(1); desk.connect(out);
    const all = g(0), air = f("lowpass", 1500, .3), run = [.55, .83].map((v, i) => { const n = a.createBufferSource(); n.buffer = hiss; n.loop = true; n.playbackRate.value = v; n.start(a.currentTime, i * .7); return n; }), voices = [[0, 210, 2.2, .9], [1, 340, 2.4, .8], [0, 480, 2.6, .55], [1, 650, 2.2, .4], [0, 1050, 1.6, .18]].map(([i, hz, q, k]) => { const v = g(0); wire(run[i], f("bandpass", hz, q), v, all); return { g: v.gain, k, on: 0, to: 0 }; }); wire(all, air, desk);
    const puff = (t, len, type, hz, q, loud, up = .002) => { const n = a.createBufferSource(), v = g(0); n.buffer = hiss; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(loud, t + up); v.gain.exponentialRampToValueAtTime(loud * .002, t + up + len); wire(n, f(type, hz, q), v, desk); n.start(t, Math.random() * 1.2, up + len + .05); return n; }, note = (t, len, from, to, loud, type = "sine", up = .003) => { const o = a.createOscillator(), v = g(0); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(loud, t + up); v.gain.exponentialRampToValueAtTime(loud * .002, t + up + len); wire(o, v, desk); o.start(t); o.stop(t + up + len + .03); };
    return { a, bed(k, t) { all.gain.setTargetAtTime(k, t, .25); air.frequency.setTargetAtTime(500 + 1700 * k / .2, t, .3); for (const v of voices) if (t > v.to) { v.on = Math.random() < .72 ? .3 + Math.random() : .06; v.to = t + .09 + Math.random() * .2; v.g.setTargetAtTime(v.k * v.on, t, .045); } },
      // a glass put down, or two of them together; the tap running, its pitch climbing as the glass fills; a swallow
      clink(k = 1) { const t = a.currentTime + .01, hz = 2700 + Math.random() * 900; note(t, .16, hz, hz * .995, .05 * k); note(t, .07, hz * 1.76, hz * 1.75, .03 * k); puff(t, .012, "bandpass", 2600, 1.2, .05 * k); }, thud() { const t = a.currentTime + .01; note(t, .05, 260, 140, .09); puff(t, .02, "bandpass", 1500, .9, .07); note(t, .09, 2300, 2280, .018); },
      pour(s) { const t = a.currentTime + .02, n = a.createBufferSource(), b = f("bandpass", 900, 1.6), v = g(0); n.buffer = hiss; n.loop = true; b.frequency.setValueAtTime(750, t); b.frequency.linearRampToValueAtTime(2100, t + s); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.075, t + .12); v.gain.setValueAtTime(.065, t + s - .15); v.gain.linearRampToValueAtTime(0, t + s); wire(n, b, v, desk); n.start(t); n.stop(t + s + .05); },
      gulp() { const t = a.currentTime + .02; for (const w of [0, .26]) { note(t + w, .09, 190, 330, .06, "sine", .02); puff(t + w, .05, "lowpass", 500, .8, .06, .01); } },
      stop() { for (const n of run) try { n.stop(); } catch {} setTimeout(() => { try { desk.disconnect(); } catch {} }, 60); } }; };
  let clink = 0, quiet = 0; function hear(t, c, F) { const live = T.heard?.on === false ? null : T.snd?.live?.(); let k = 0; if (P.up && F?.walk && !T.car?.in) { const [u, v] = uv(F.pos.x, F.pos.z); k = within(u, v) ? 1 : .32 * clamp(1 - Math.min(Math.hypot(u - 3.8, v), Math.hypot(u - 13.8, v + 2.6)) / 7); }
    if (!live || N1 && N1.a !== live.a || !k && N1 && t - quiet > 1.2) { N1?.stop(); N1 = null; P.snd = null; if (!live || !k) return; } if (!k) { N1?.bed(0, N1.a.currentTime); return; } quiet = t; if (!N1) { if (wait()) return; P.snd = N1 = bar(live); } N1.bed(.2 * k, N1.a.currentTime); if (t > clink) { if (clink) N1.clink(.35 * k * (.5 + Math.random() * .5)); clink = t + 3 + Math.random() * 8; } }

  // somebody else's, for the others in town (townPeers, app.html): at(arm, big) puts it in the hand at the end of their right arm, the right way up
  P.mug = () => { if (P.dead || !beer) return null; const D = pen({ lit: () => [1, 1, 1] }); pint(D, 0, 0, 0, GLASS.full, true); const h = m.addParts([{ positions: F32(D.P), colors: F32(D.C), roughness: .45, matrix: NONE.slice(), onMesh: d => { d.castShadow = false; } }]);
    return { at(A, big = 1) { const k = 1.45 * big, y = -.66, z = .03, p = [0, 1, 2].map(i => A[12 + i] + A[4 + i] * y + A[8 + i] * z); h.setMatrix(0, [k, 0, 0, 0, 0, 0, -k, 0, 0, k, 0, 0, p[0], p[1] - .07 * k, p[2], 1]); }, remove() { try { h.remove(); } catch {} } }; };
  // and yours, when you're zoomed out and see yourself from behind (townMe). Null: put away
  let mine = null; P.own = (A, big) => { if (A) (mine ||= P.mug())?.at(A, big); else if (mine) { mine.remove(); mine = null; } };
  P.key = () => !P.dead && !!folk?.press(); P.drop = () => folk?.drop(true); Object.defineProperty(P, "holding", { get: () => !!folk?.holding }); P.folk = () => folk; P.within = (x, z) => within(...uv(x, z));
  P.dispose = () => { if (P.dead) return; N1?.stop(); N1 = null; P.own(null); down(); land(false); try { shut.h.remove(); } catch {} P.dead = true; };
  return P; }
