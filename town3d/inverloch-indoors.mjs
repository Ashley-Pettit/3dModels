// Getting about indoors, in Inverloch: 1 Albatross Drive, 22 and 4/20 Williams Street, The Hub, the arcades at 10 and 7 A'Beckett Street, and since 30 December 2026 the bar at The Inlet (Ash, 29 December 2026: "Do 2 3 5. Also do this for inside
// the hub and the two arcades"). Three things:
//   - A doorway's something to click or tap. One goes through it, to a step or two inside the next room, and turns you to face into it. Click the floor you can see through one and you go there, as you did.
//   - The top right corner says which room you're in, with a button to leave (on a computer only, since 30 December 2026), where street names, Tide, Layers and For sale are outside. They do nothing in there.
//   - You stop a step back from a wall (1.3 m from your eyes) instead of right up against it, where all you'd see is paint.
// And (Ash, later that day: "When inside a building slow my movement down more. Make it easy to navigate") you walk slowly in all six (PACE), and The Hub and the arcades have what the houses had: a click on the floor
// goes round the corners in the way, the view opens out on a phone held upright, and you stay in your own eyes in there.
//
// Which room is where, and the ways through, come from each building's own file, so they move with it. Nothing's drawn here, and it listens for nothing: app.html asks as you click (F.on.clickGo, F.on.over), and the
// corner's looked at six times a second. On a phone it only ever changes with no finger down (the stick rules in CLAUDE.md).
import * as one from "./inverloch-open-house.mjs?v=5";
import * as homes from "./inverloch-open-homes.mjs?v=5";
import * as hub from "./inverloch-hub.mjs?v=9";
import * as hubIn from "./inverloch-hub-inside.mjs?v=9";
import * as arcade from "./inverloch-arcade.mjs?v=4";
import * as scott from "./inverloch-scott-arcade.mjs?v=7";
import { PUB } from "./inverloch-inlet-inside.mjs?v=2";
import * as top from "./inverloch-abeckett-top.mjs?v=12";
import * as surf from "./inverloch-surf-club.mjs?v=9";
import * as mitre from "./inverloch-mitre10.mjs?v=6";   // (these three: the same ?v= as in inverloch-rods-list.mjs and app.html, or a browser fetches them twice)

export const PAST = 1.5, BACK = 1.3, FLOOR_FROM = 1.8, FLOOR_TO = 6;   // how far through a doorway you stop, how far from a wall, and how far through one the floor's a spot of its own
// how far a swipe turns you in there, of what it does outside (Ash, 30 December 2026: "When inside a building, the swipe pivot on mobile ... Increase by amount 20% from current"). It was the same as outside. A finger's only: app.html's pointermove
export const SWIPE = 1.2;
// how fast you walk in there, of what you do outside: 2.4 m/s with the stick or a tap in a house, 4.4 in The Hub and the arcades, which are longer. (3.6 and 11, as outside, until 29 December 2026; 2.4 and 3.1 that
// afternoon; 3 and 5.5 that evening, "Inside a building is now a bit too slow. Somewhere in between"; then, that night, "Slow down movement inside buildings by another 20%")
export const PACE = { house: .216, hall: .4 }, LENS = 1.5;   // and how far in from the door the view's opened right out
const plain = n => n.replace(/ (bay|end)$/, "");
// a way through: [[a, b], [a, b]] its two sides, how high it is over the floor, and out: it's a way out of the building
const gap = (a0, b0, a1, b1, top = 2.1, out = false) => ({ p: [a0, b0], q: [a1, b1], top, out });
// the ones in a house's walls. `along`: the run that goes with a. A way out has no room on one side of it
const cutsOf = (walls, along, open) => walls.flatMap(([run, c, , , , cuts]) => cuts.map(k => [k, open(k)]).filter(([, w]) => w).map(([k, w]) => run === along ? gap(w[0], c, w[1], c, k[3]) : gap(c, w[0], c, w[1], k[3])));
const rects = L => L.map(([n, a0, a1, b0, b1]) => ({ n: plain(n), r: [a0, a1, b0, b1] }));

// Each: its name, what its button says, its own metres and the town's, its rooms, its ways through, and where Leave puts you: which way out, and how far from it
export const places = ({ to }) => { const house = { leave: "Leave house", house: true };
  const [c0, c1] = [to(0, 0), to(100, 100)], kx = (c1[0] - c0[0]) / 100, kz = (c1[1] - c0[1]) / 100, [D0, D1] = arcade.D;
  const { VC, INNER, N, S, BACK: MID, CORNER, G, T, HALL } = hubIn, [W0, E0] = hub.LINK, [r0, r1] = hub.DOORS;
  return [
    { ...house, id: "albatross", n: one.ADDRESS, at: one.at, from: one.from, rooms: rects(one.ROOMS), doors: cutsOf(one.WALLS, "a", ([p, q, y, , kind]) => y < .2 && { door: [p, q], gap: [p, q], front: [p, q], wide: [p, p + 1.25] }[kind]), go: [3.6], front: [4.925, 1.15], base: one.FLOOR,
      ahead: (x, z, d) => one.pick({ x, y: one.FLOOR + 1.5, z }, d)?.t },
    ...homes.HOMES.map((H, i) => ({ ...house, id: "home" + i, n: H.address, at: (a, b) => homes.world(H, a, b), from: (x, z) => homes.home(H, x, z), rooms: rects(H.rooms), go: [2.4], front: [(H.doors[0][0] + H.doors[0][1]) / 2, H.doors[0][2]], base: H.floor,
      doors: cutsOf(H.walls, "u", ([p, q, , , kind, more]) => more?.open || (["door", "gap", "open"].includes(kind) ? [p, q] : null)), ahead: (x, z, d) => { const [a, b] = homes.home(H, x, z); return homes.pick(H, { x, y: H.floor + H.level(a, b) + 1.5, z }, d)?.t; } })),
    { id: "hub", n: "The Hub", leave: "Leave The Hub", at: hub.at, from: hub.uv, region: [-16, 17, -33, 4], start: [-3.7, 1.5], go: [3.4, 3.2],
      rooms: rects([["Front lobby", -7.2, 0, INNER.v, -3.1], ["Visitor centre", 0, VC.e, VC.n, 0], ["Passage", W0, E0, -18.6, INNER.v], ["Courtyard deck", hub.DECK[0], W0, -18.6, hub.DECK[3]], ["Hall foyer", HALL, E0, T, -18.6], ["Corridor", E0, CORNER, T, MID], ["Corridor", G, CORNER, N, T], ["Corridor", CORNER, 11.4, N, S], ["Corridor", ...hubIn.OPEN[8]], ["Hall foyer", ...hubIn.OPEN[9]]]),
      doors: [gap(-4.62, -3.1, -2.76, -3.1, 2.1, true), gap(11.4, -26 - r1, 11.4, -26 - r0, 2.1, true), gap(0, VC.door[0], 0, VC.door[1]), gap(INNER.way[0], INNER.v, INNER.way[1], INNER.v), gap(W0, -18.6, E0, -18.6, 2.9), gap(E0, T, E0, MID, 2.9)] },
    { id: "arcade", n: "10 A\u2019Beckett Street", leave: "Leave arcade", at: (u, w) => to(...arcade.at(u, w)), from: (x, z) => { const a = (x - c0[0]) / kx - arcade.R[0], b = (z - c0[1]) / kz - arcade.R[1]; return [a * D1 - b * D0, a * D0 + b * D1]; }, region: [-13, 10, -5, 36], start: [.5, -3.5], go: [3, 2.6],
      rooms: rects([["Walkway", -1.43, 2.73, .41, 17.04], ["Courtyard", -5.56, -1.43, 10.26, 17.04], ["Walkway", -4.56, 2.73, 17.04, 19.83], ["West corridor", -12.2, -4.56, 17.04, 19.83], ["East corridor", 2.73, 8.46, 16.78, 19.83], ["Front of the arcade", -5.05, -.19, 19.83, arcade.DOORS]]),
      doors: [gap(-.45, .41, 1.45, .41, 2.3, true), gap(-3.54, 31.76, -1.79, 31.76, 2.3, true), gap(-4.69, 17.04, -.82, 17.04, 3), gap(-4.56, 17.95, -4.56, 19.83, 3), gap(2.73, 17.04, 2.73, 19.83, 3), gap(-4.56, 19.83, -.77, 19.83, 3)] },
    { id: "scott", n: "7 A\u2019Beckett Street", leave: "Leave arcade", at: scott.at, from: (x, z) => { const a = x + 168.3455, b = z + 337.2229, k = .990895 * .993794 + .144188 * .14461; return [(a * .993794 + b * .144188) / k, (b * .990895 - a * .14461) / k]; }, region: [-5, 5, -4, 37], start: [0, -2.5], go: [2.4, 2.2],
      rooms: rects([["The arcade", -scott.HALF, scott.HALF, 0, scott.END]]), doors: [gap(-1.72, 0, 1.8, 0, 2.9, true), gap(-1.7, scott.END + .04, -.2, scott.END + .04, 2.3, true)] },
    // (The Inlet, the pub: in at the cafe's door, under its porch, or the main ones. Ash, 30 December 2026: "i want to be able to walk inside the inlet hotel and get a beer")
    { ...PUB, rooms: rects(PUB.rooms), doors: PUB.doors.map(d => gap(...d)) },
  ].map(P => { for (const d of P.doors) { const [a0, b0] = d.p, [a1, b1] = d.q, L = Math.hypot(a1 - a0, b1 - b0); Object.assign(d, { c: [(a0 + a1) / 2, (b0 + b1) / 2], half: L / 2, t: [(a1 - a0) / L, (b1 - b0) / L] }); d.n = [d.t[1], -d.t[0]]; if (!P.region) d.out = [1, -1].some(s => !roomOf(P, d.c[0] + d.n[0] * s * .6, d.c[1] + d.n[1] * s * .6)); } return P; }); };
// The other buildings you can walk into: nothing about getting round them changes, only the names out in the town go (ROOFED, below). In each one's own metres: [from, to, from, to]. Mitre 10's drive-through, the surf club's garage
// and the corner at the back of it, and the fire station's engine bays. (Ash, 1 January 2027: "if inside a building, don't show locations, as the black and white things". These are all there were: every spot in town with a roof over it
// and walls round it was looked at that day. A verandah, a picnic shelter or a carport is still outside)
export const ROOFED = [
  { id: "mitre10", at: mitre.at, from: mitre.uv, rooms: [[mitre.SHED.u0, mitre.SHED.u2, ...mitre.DOOR.slice(0, 2)]] },
  { id: "surf-club", at: surf.at, from: surf.uv, rooms: [[surf.IN.u0, surf.IN.u1, surf.IN.v0, surf.IN.v1], [surf.IN.u2, surf.IN.u0, surf.IN.v2, surf.IN.v1]] },
  { id: "fire-station", at: top.at, from: top.uv, rooms: [top.STATION.bays] },
];
// the room at a spot (a, b), or null. `k`: how far outside one still counts
export const roomOf = (P, a, b, k = .12) => P.rooms.find(({ r }) => a > r[0] - k && a < r[1] + k && b > r[2] - k && b < r[3] + k) || null;
// the doorway a line of sight goes through first, from (a, b) y over the floor: { d, t: how far, side: which side of it you're on }, or null
export const through = (P, [ea, eb], [da, db], y, dy, far = 40) => { let best = null; for (const d of P.doors) { const k = da * d.n[0] + db * d.n[1]; if (Math.abs(k) < 1e-4) continue; const e = (ea - d.c[0]) * d.n[0] + (eb - d.c[1]) * d.n[1], t = -e / k; if (!(t > .05) || t > far || (best && t >= best.t)) continue;
    const s = (ea + da * t - d.c[0]) * d.t[0] + (eb + db * t - d.c[1]) * d.t[1], h = y + dy * t; if (Math.abs(s) < d.half && h > -.35 && h < d.top) best = { d, t, side: Math.sign(e) || 1 }; } return best; };
// where that puts you, a step or two inside (less in a narrow one), and what you end up facing: the middle of the room, or straight on if you're nearly there, or outside
export const past = (P, { d, side }) => { const by = k => [d.c[0] - d.n[0] * side * k, d.c[1] - d.n[1] * side * k], off = d.out ? PAST : [PAST, 1.2, .9, .7, .55].find(k => roomOf(P, ...by(k), 0)) || PAST, s = by(off), R = roomOf(P, ...s), on = [s[0] - d.n[0] * side * 4, s[1] - d.n[1] * side * 4]; if (!R) return { s, look: on, room: null };
  const all = P.rooms.filter(q => q.n === R.n), big = all.reduce((p, q) => (q.r[1] - q.r[0]) * (q.r[3] - q.r[2]) > (p.r[1] - p.r[0]) * (p.r[3] - p.r[2]) ? q : p), m = [(big.r[0] + big.r[1]) / 2, (big.r[2] + big.r[3]) / 2]; return { s, look: Math.hypot(m[0] - s[0], m[1] - s[1]) > 1 ? m : on, room: R.n }; };
// where Leave puts you: out by the nearest way, or a house's front door, looking away from it
export const exit = (P, a, b) => { if (P.front) [a, b] = P.front; const L = P.doors.filter(d => d.out), i = L.reduce((p, d, j) => Math.hypot(d.c[0] - a, d.c[1] - b) < Math.hypot(L[p].c[0] - a, L[p].c[1] - b) ? j : p, 0), d = L[i], k = roomOf(P, d.c[0] + d.n[0] * .6, d.c[1] + d.n[1] * .6) ? -1 : 1, off = P.go[i] ?? P.go[0]; return { s: [d.c[0] + d.n[0] * k * off, d.c[1] + d.n[1] * k * off], look: [d.c[0] + d.n[0] * k * (off + 5), d.c[1] + d.n[1] * k * (off + 5)] }; };

const CSS = `.bs-indoor { display: none; pointer-events: auto; position: absolute; z-index: 4; right: 16px; top: calc(60px + env(safe-area-inset-top)); height: 38px; box-sizing: border-box; padding: 3px 3px 3px 14px; gap: 12px; align-items: center; border-radius: 999px; background: var(--bs-scrim); color: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .22), inset 0 0 0 1px rgba(255, 255, 255, .14); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
.bs-indoor span { display: grid; min-width: 0; } .bs-indoor b, .bs-indoor small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .bs-indoor b { font: 700 .82rem/1.15 var(--ui); } .bs-indoor small { font: 600 .66rem/1.15 var(--ui); opacity: .82; }
.bs-indoor button { flex: none; height: 32px; padding: 0 14px; border: 0; border-radius: 999px; background: #fff; color: #1b1830; font: 700 .82rem var(--ui); cursor: pointer; touch-action: manipulation; } .bs-indoor button:hover { background: #ffd166; } .bs-indoor button:focus-visible { outline: 3px solid #7ed0ff; outline-offset: 2px; }
body.bstown.bswalk.bsindoor .bs-indoor { display: flex; } body.bstown.bsindoor .bs-slides, body.bsfly.flypeek .bs-indoor, body.bsracing .bs-indoor, body.bsboss .bs-indoor { display: none !important; }
@media (min-width: 1000px) { .bs-indoor { top: calc(14px + env(safe-area-inset-top)); right: calc(24px + var(--bs-jumpw, 104px)); } }
@media (orientation: landscape) and (max-height: 500px) and (pointer: coarse) { .bs-indoor { top: calc(14px + env(safe-area-inset-top)); right: calc(max(16px, env(safe-area-inset-right)) + 120px); max-width: 250px; } .bs-indoor small { display: none; } }
@media (pointer: coarse) { .bs-indoor { padding: 3px 14px; } .bs-indoor button { display: none; } }`;   // (no Leave on a phone, only which room you're in: Ash, 30 December 2026, "Remove the leave now btn on mobile whilst inside a structure")

export function installIndoors(T, m, { root, fly, to, floor, menu = () => false, names = () => null }) {
  const L = places({ to }), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }, style = el("style", "", CSS), box = el("div", "bs-indoor"), words = el("span"), room = el("b"), name = el("small"), out = el("button"); document.head.append(style);
  box.setAttribute("role", "group"); box.setAttribute("aria-label", "Where you are"); out.type = "button"; words.append(room, name); box.append(words, out); root.append(box); const Q = { places: L, on: null, PACE };
  // (which building you're in, or by: within `k` metres of a room of it)
  const bounds = new Map(L.map(P => { const xs = P.rooms.flatMap(({ r }) => [[r[0], r[2]], [r[0], r[3]], [r[1], r[2]], [r[1], r[3]]].map(q => P.at(...q))); return [P, [Math.min(...xs.map(q => q[0])), Math.max(...xs.map(q => q[0])), Math.min(...xs.map(q => q[1])), Math.max(...xs.map(q => q[1]))]]; }));
  const by = (x, z, k) => L.filter(P => { const b = bounds.get(P); return x > b[0] - k && x < b[1] + k && z > b[2] - k && z < b[3] + k; });
  Q.where = (x, z, k = .12) => { for (const P of by(x, z, 1)) { const R = roomOf(P, ...P.from(x, z), k); if (R) return { P, room: R.n }; } return null; };
  // under a roof there's no seeing the town from: any of the seven, or one of the others. `k` as for where, 1 m at most
  Q.under = (x, z, k = .12) => !!Q.where(x, z, k) || ROOFED.some(P => { const [a, b] = P.from(x, z); return P.rooms.some(r => a > r[0] - k && a < r[1] + k && b > r[2] - k && b < r[3] + k); });
  // the way there round what's in the way: the houses have their own, and these use the same finder, on the town's own walls. Made once, as you first go in, with nothing touching the screen
  const plan = P => P.plan ||= homes.planner(P, (a, b, r) => { const [x, z] = P.at(a, b); return Math.max(0, T.invStatic?.depth(x, z, 0, 0, r + .16) || 0); });
  const way = (P, x0, z0, x1, z1) => P.house ? T.openHouse?.way(x0, z0, x1, z1) : plan(P).route(...P.from(x0, z0), ...P.from(x1, z1))?.map(q => P.at(...q));
  // what's under a click: `eye` the camera, `d` which way (a unit vector), `t` how far off the first wall, thing or floor along it is. `inside`: only from in there (else from the street too, but not for the houses, which know their own front doors)
  const door = (eye, d, t, inside) => { let best = null; const F = fly(); if (!F) return null; for (const P of by(F.pos.x, F.pos.z, inside ? 1 : 16)) { const home = roomOf(P, ...P.from(F.pos.x, F.pos.z), .3); if (inside ? !home : home || P.house) continue;
      const a = P.from(eye.x, eye.z), e = P.from(eye.x + d[0], eye.z + d[2]), q = through(P, a, [e[0] - a[0], e[1] - a[1]], eye.y - (P.base ?? floor(F.pos.x, F.pos.z)), d[1]); if (q && q.t < t + .1 && (inside || q.d.out) && (!best || q.t < best.t)) best = { ...q, P }; } return best; };
  Q.over = (eye, d, t) => !Q.dead && !!(door(eye, d, t, true) || door(eye, d, t, false));
  Q.tap = (eye, d, t, inside) => { if (Q.dead) return null; const q = door(eye, d, t, inside), F = fly(); if (!q) return null; const { P } = q, flat = Math.hypot(d[0], d[2]), on = (t - q.t) * flat, x = eye.x + d[0] * t, z = eye.z + d[2] * t;
    if (inside && on > FLOOR_FROM && on < FLOOR_TO && Math.abs(eye.y + d[1] * t - floor(x, z)) < .2) return null;   // (the floor through it: that spot)
    const { s, look } = past(P, q), [gx, gz] = P.at(...s), via = way(P, F.pos.x, F.pos.z, gx, gz); if (!via?.length) return null; return { x: via.at(-1)[0], z: via.at(-1)[1], via, look: P.at(...look) }; };
  // a step back from the wall you're heading for, never further back than you are now. The same spot if there's no wall that near
  // (The Hub's front is glass: what you click is out in the street, through it, so it's the glass you stop short of. The houses' own finder stops at their windows)
  const wall = B => !B.thing && !B.post && !B.tree && !B.car;
  Q.step = (from, hit) => { const inn = !Q.dead && Q.where(from.x, from.z, .3); if (!inn) return hit; const w = Q.where(hit.x, hit.z, .3), dx = hit.x - from.x, dz = hit.z - from.z, L0 = Math.hypot(dx, dz); if (L0 < .05 || (!w && inn.P.house)) return hit; const d = [dx / L0, 0, dz / L0];
    if (!w) { const q = T.invStatic?.trace(from.x, from.z, hit.x, hit.z, wall); if (!q) return hit; const at = q.t * L0, k = Math.max(0, at - BACK); return { ...hit, x: from.x + d[0] * k, z: from.z + d[2] * k, look: [from.x + d[0] * (at + 1), from.z + d[2] * (at + 1)] }; }
    const free = w.P.ahead ? w.P.ahead(hit.x, hit.z, d) ?? 9 : (T.invStatic?.trace(hit.x, hit.z, hit.x + d[0] * BACK, hit.z + d[2] * BACK, wall)?.t ?? 9) * BACK; if (free >= BACK) return hit;
    const k = Math.max(0, L0 - (BACK - free)); return { ...hit, x: from.x + d[0] * k, z: from.z + d[2] * k, look: hit.look || [hit.x + d[0], hit.z + d[2]] }; };
  // out you go. In the middle of a game you walk it (T.startAt won't move you in one)
  Q.leave = () => { const F = fly(), w = F && Q.where(F.pos.x, F.pos.z, .4); if (!w) return false; const { P } = w, { s, look } = exit(P, ...P.from(F.pos.x, F.pos.z)), [x, z] = P.at(...s), [lx, lz] = P.at(...look); F.faceTo = null; if (T.startAt?.([x, z, Math.atan2(x - lx, z - lz), -.02])) { show(null); return true; }
    const via = way(P, F.pos.x, F.pos.z, x, z); if (!via?.length) return false; F.goTo = { x, z, via, look: [lx, lz], last: [F.pos.x, F.pos.z], stuck: 0 }; return true; };
  out.onclick = () => { out.blur(); Q.leave(); };
  const show = w => { Q.on = w; document.body.classList.toggle("bsindoor", !!w); if (!w) return; if (room.textContent !== w.room) room.textContent = w.room; if (name.textContent !== w.P.n) name.textContent = w.P.n; if (out.textContent !== w.P.leave) out.textContent = w.P.leave; };
  // the names of what's out in the town ("Primary School", and "The Hub" from inside The Hub) showed through the walls, so they fade out while you're in there. It's one number on the one box they're all in, once going in and once coming
  // out: that moves nothing on the page, so it needn't wait for a finger to lift. Once they've gone you have to be a metre clear of every room before they're back: between two rooms, or in a thick doorway, they came up for a moment
  let hushed = false; const hush = on => { if (on === hushed) return; const L = names(); if (!L) return; hushed = on; L.style.transition = "opacity .2s"; L.style.opacity = on ? "0" : ""; };
  // (in a doorway you're still in the room you came from. Two looks the same before it changes, and never with a finger down or a menu open)
  let n = 0, was = "", next = 0; Q.frame = () => { const now = performance.now(); if (Q.dead || (++n % 10 && now < next)) return; next = now + 170; const F = fly(); if (!F) return; const at = T.walk && F.walk && !F.drive && !T.tween, w = at ? Q.where(F.pos.x, F.pos.z) || (Q.on && Q.where(F.pos.x, F.pos.z, .7) ? Q.on : null) : null, key = w ? w.P.id + w.room : ""; hush(!!at && Q.under(F.pos.x, F.pos.z, hushed ? 1 : .12)); if (key !== was) { was = key; return; }
    if (key === (Q.on ? Q.on.P.id + Q.on.room : "") || F.touches?.size || F.joys?.some(j => j.held()) || menu()) return; if (w && !w.P.house) plan(w.P).planned(); show(w); };
  // The Hub or the arcade you're in, or null (a doorway counts, and so do the walls between its rooms). Asked several times a frame, so nothing's made
  const halls = L.filter(P => !P.house); Q.hall = (x, z) => { if (Q.dead) return null; for (const P of halls) { const b = bounds.get(P); if (x < b[0] - .3 || x > b[1] + .3 || z < b[2] - .3 || z > b[3] + .3) continue; const [u, w] = P.from(x, z); if (roomOf(P, u, w, .3)) return P; } return null; };
  // in one, and not inside a wall of it: nothing to be helped out of, however close you are to one
  Q.clear = (x, z) => !!Q.hall(x, z) && !(T.invStatic?.depth(x, z, 0, 0, .02) > 0);
  // how far the view's opened out, 0 at the way out to 1 a step or two in: nothing changes out on the footpath
  Q.wide = (x, z) => { const P = Q.hall(x, z); if (!P) return 0; const [u, w] = P.from(x, z); let k = 1; for (const d of P.doors) if (d.out) { const s = Math.max(0, Math.abs((u - d.c[0]) * d.t[0] + (w - d.c[1]) * d.t[1]) - d.half), n = Math.abs((u - d.c[0]) * d.n[0] + (w - d.c[1]) * d.n[1]); k = Math.min(k, Math.hypot(s, n) / LENS); } return k; };
  // a click on the floor in one, with a corner in the way: the way round it. Null if you can go straight there
  Q.way = (x0, z0, x1, z1) => { const P = Q.hall(x0, z0); if (!P || !Q.hall(x1, z1)) return null; const r = way(P, x0, z0, x1, z1); return r?.length > 1 ? r : null; };
  Q.swipe = (x, z) => !Q.dead && (Q.hall(x, z) || T.openHouse?.holds(x, z)) ? SWIPE : 1;
  Q.dispose = () => { Q.dead = true; hush(false); show(null); box.remove(); style.remove(); };
  return Q;
}
