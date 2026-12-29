// Escape Artist's closing zone (Ash, 29 December 2026: "Do 2, 3", of the ideas he'd been sent. The third was a shrinking zone: "for the last 2 minutes the play area closes in on the town centre, so everyone ends up in one big chase").
//
// Where its edge is goes by the game's clock and how long the game is, and nothing else, so it's the same on every phone without a word said about it. Only the escape artist has to mind it. Outside, it's a point off every couple of
// seconds, more than they'd make by staying free, and that goes in the game's list with everything else worth points (g.perk "out", in escape-artist.mjs). Nobody's pushed, slowed or stopped by the wall: you go straight through it, so
// there's nothing to be squashed against and nobody can be shut out. The police can be anywhere.

// x, z: the middle of town, by the shops: 280 m round it there's 4 km of road, 72% of it's open ground and none of it's water. r: how far it reaches by the end (m), and speed: how quickly its edge comes in (m/s: a car's two and a half times as quick), so how far it
// starts from goes by how long it has. last: how long before the end it starts (s), or share of the game in a shorter one, and least: the least that can be. hold: how much of that time it stays at its smallest. soon: how long before it
// starts everyone's told (s). each: how long outside for a point off (s). lead: how far ahead of it a bot thinks (s): one on foot isn't as quick as the edge
export const ZONE = { x: -165, z: -425, r: 280, speed: 11.5, last: 120, share: 0.3, least: 75, hold: 0.25, soon: 20, each: 2, lead: 12 };
// when it starts (s in), in a game that long
export const zoneFrom = len => Math.round(len - Math.max(ZONE.least, Math.min(ZONE.last, len * ZONE.share)));
// where it's got to: null till it starts
export const zoneAt = (s, len) => { const a = zoneFrom(len), shut = (len - a) * (1 - ZONE.hold); return s < a ? null : { x: ZONE.x, z: ZONE.z, r: ZONE.r + ZONE.speed * Math.max(0, shut - (s - a)) }; };
// what a bot keeps inside: where it'll be in a few seconds, from when everyone's told it's coming
export const zoneSoon = (s, len) => s < zoneFrom(len) - ZONE.soon ? null : zoneAt(Math.min(len, Math.max(s + ZONE.lead, zoneFrom(len))), len);
// how far outside it somebody is (m, less than 0 if they're in it)
export const beyond = (q, Z) => Math.hypot(q.x - Z.x, q.z - Z.z) - Z.r;

// the wall, r = 1, which is how far round it is once it's scaled: three bands of light, fainter the higher they go, with a bright line along the top of each and posts all the way up, so it reads as a wall from across town and you can see it coming.
// It starts under the lowest ground there is, so it comes up out of the ground wherever that is. The posts are a touch inside the bands and the lines a touch outside, so no two of them are ever in the same place
const N = 72, POSTS = 48, BANDS = [[-12, 40, 0.44], [40, 110, 0.3], [110, 220, 0.17]], LINES = [[39, 2.5], [109, 3], [218, 3]];
export const wall = () => { const side = (P, k, y0, y1, a, b) => { const c = (t, y) => [Math.sin(t) * k, y, Math.cos(t) * k]; P.push(...c(a, y0), ...c(b, y0), ...c(b, y1), ...c(a, y0), ...c(b, y1), ...c(a, y1)); }, round = (P, k, y0, y1) => { for (let i = 0; i < N; i++) side(P, k, y0, y1, i * Math.PI * 2 / N, (i + 1) * Math.PI * 2 / N); return P; };
  const lines = [], posts = []; for (const [y, h] of LINES) round(lines, 1.002, y, y + h); for (let i = 0; i < POSTS; i++) side(posts, 0.997, BANDS[0][0], BANDS[2][1], i * Math.PI * 2 / POSTS, (i + 0.12) * Math.PI * 2 / POSTS);
  return [...BANDS.map(([y0, y1, opacity]) => ({ P: round([], 1, y0, y1), opacity })), { P: lines, opacity: 0.75 }, { P: posts, opacity: 0.45 }]; };

// X: { m, RULES, AWAY, me, body, nameOf, bots, say, tell, tune, tone, gold, now }. gold(g, s): whether the escape artist's gold just then
export function installZone(X) {
  const { m, AWAY, me, body, nameOf, bots, say, tell, tune, tone } = X; let parts = null, up = false, said = 0; const since = new Map(); let mine = null;  // (since: when whoever's played here was last counted outside. mine: how far out you are)
  const off = () => { try { parts?.remove(); } catch {} parts = null; up = false; };
  // made as a game starts, with the lights and the boxes, and only moved after that
  const make = () => { off(); try { parts = m.addParts(wall().map(({ P, opacity }) => ({ positions: new Float32Array(P), normals: new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), color: [1, 0.3, 0.02], unlit: true, opacity, doubleSide: true, matrix: AWAY.slice() }))); } catch (e) { console.warn("Escape Artist: the zone's wall", e); } };
  const draw = Z => { if (!parts || (!Z && !up)) return; up = !!Z; const y = Z ? Math.max(m.waterLevel?.() ?? 0, -1e3) : 0; for (let i = 0; i < BANDS.length + 2; i++) parts.setMatrix(i, Z ? [Z.r, 0, 0, 0, 0, 1, 0, 0, 0, 0, Z.r, 0, Z.x, y, Z.z, 1] : AWAY.slice()); };
  const minus = `\u22121 point every ${ZONE.each} seconds`;
  // everyone's told 20 seconds before, and as it starts. (Not anyone who's come in after that)
  const calls = (g, s, t) => { const a = zoneFrom(g.len), A = g.it(), it = A === me();
    if (!g.zoneSoon && s >= a - ZONE.soon) { g.zoneSoon = true; if (s < a - ZONE.soon + 5) { say(`The zone closes in ${ZONE.soon} seconds`, it ? "Head for the middle of town. You'll lose points outside it" : `${nameOf(A)} has to get to the middle of town`, 2800, "rank"); tune([784, 659, 784], 130); g.hush = t + 3000; } }
    if (!g.zoneOn && s >= a) { g.zoneOn = true; if (s < a + 5) { say("The zone's closing in!", it ? `Stay inside the orange wall. Outside it's ${minus}` : `${nameOf(A)} has to stay inside the orange wall, or lose points`, 3400, "rank"); tune([523, 659, 784, 659, 523], 120); g.hush = t + 3600; g.zoned = g.net = true; } } };  // (zoned: for the police's Autodrive, in escape-powers.mjs. net: for the radio)
  // a point off for whoever has it, if they're played on this phone and they're outside: you, or a bot of yours. Not while they're gold, so nobody's fined for where they caught somebody. (With no points there's nothing to take, and they don't go into debt)
  const fine = (g, id, q, Z, s, t) => { const p = body(id), d = p && q.it() === id && q.state === "on" && !X.gold(g, s) ? beyond(p, Z) : -1; if (!(d > 0)) { since.delete(id); return p && q.it() === id ? beyond(p, Z) : null; } if (!since.has(id)) since.set(id, t);
    if (t - since.get(id) >= ZONE.each * 1000) { since.set(id, t); if (((g.rows || g.table()).find(r => r.id === id)?.pts || 0) > 0 && q.perk("out") && id === me()) tone(300, 190, 0.22, 0.08, "square"); } return d; };
  const frame = (g, t) => { const s = g.secs(), Z = g.zone = g.state === "on" || g.state === "close" ? zoneAt(Math.min(s, g.end), g.len) : null; if (g.state === "on") calls(g, s, t); draw(Z); mine = null; if (!Z || g.state !== "on") return since.clear();
    const d = fine(g, me(), g, Z, s, t); if (g.it() === me()) mine = d; for (const [id, o] of bots) if (o.g.it() === id) fine(g, id, o.g, Z, s, t); };
  // the police hear about it too, but not every two seconds
  const event = p => { if (p.id === me() || X.now() < said) return; said = X.now() + 12000; tell(`${nameOf(p.id)} is outside the zone, losing points`); };
  return { make, frame, event, stop: () => { draw(null); off(); since.clear(); mine = null; said = 0; },
    // how far outside you are as the escape artist, or how far in (less than 0), and null if it's nothing to you
    out: () => mine, words: d => `Outside the zone: ${minus.replace(" point", "").replace("seconds", "s")}\nBack in: ${Math.max(1, Math.round(d))} m` };
}
