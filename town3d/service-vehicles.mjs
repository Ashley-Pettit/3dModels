// Vehicles with a job to do that you can drive (Ash, 27 December 2026: "Add a cop car I can drive at police station", and "I want to be able to drive the vehicles in the surf life saving shed"). The older ones, the SES truck,
// the fire truck and the wildlife van, are in app.html.
//
//   KINDS                             what each one's like to drive, and what it's called
//   kit({ carPart, carGlass, few })   how the page draws them. It hands over the town's own car shapes. few: fewer sides to round things, for a phone
//     parts(kind)                     a vehicle's shapes. Made once and kept: another player getting into one mid-game costs nothing more
//     at(kind, M, how)                where each of those goes, for a vehicle at M (sixteen numbers). how: { lit, now } a light bar that's going, on: someone's in it, wet: it's afloat, home: it's where it lives, with nobody in it,
//                                     turned and steer: its wheels, from roll or follow
//     roll(kind, S, metres, steer)    turn its wheels by how far it's gone (S: where that's kept), and follow(kind, S, x, z, h) does the same for another player's, from where it is now
//
// To the page one of these is a car with `unit` set to its kind here (TOWN_RIDES), so walls, traffic, Boost, Go to and getting out are all a car's.
//
// A vehicle's own frame: the ground at y = 0 midway between its wheels, z forwards, y up, and so its left at +x. Nothing here touches the page, the sticks or the network.

// name: what it's called. seat: what a player in one is doing, for the invite list. on: you get on it, not in it. lights: it has Code 1 and Lights. go: how quick it is, next to a car. turn: and how sharply it turns.
// car: which of the town's three car shapes it is, for its hubcaps and tail lamps. body: half its width, half its length and its height, where it isn't a car's. cam: how far back your view is. note: its engine's, if not a car's.
// amber: its Lights are flashing orange ones, with no siren. brakes: where its brake lamps are, if it isn't one of the town's cars: from and to across, from and to up, and how far back.
// sit: where its driver goes, where that isn't a car's seat (wheel: the middle of the steering wheel, cushion: how high the seat is, dash: how far forward their knees go), and roof: how high the inside of its roof is over them. top: how high its roof is, for the possum. ride: another player can get in with you: how near they need to be, how far back their view is and how high.
// wet: it floats by itself, where a car turns into a boat: how far it sinks into the water from where it stands on land, and how quick it is there. as: which of these it turns into
import { bassGT, driver, paints, setLights } from "./bass-gt.mjs?v=1";

const RUBBER = { sinks: .61, go: 1, as: "redboat" };  // (Ash, 28 December 2026: "turn into a surf life saving boat if I go in water")
export const KINDS = {
  // the Bass GT (30 December 2026, off pull request 2153): a coupe in place of one parked sedan. `bring: false`: its steering wheel's its own. Its wheels turn and steer, and its lamps are its own (`lamps`, below)
  gt: { name: "the Bass GT", seat: "in the Bass GT", sit: driver.at, wheel: driver.wheel, cushion: driver.cushion, dash: driver.dash, bring: driver.bring, roof: driver.at[1] + driver.room + .03, body: [.95, 2.25, 1.5], cam: 7, top: 1.52, ride: [8, 6.6, 1.5] },
  police: { name: "the police car", seat: "in the police car", lights: true, go: 1.5, car: 1, top: 1.83, ride: [9, 7.5, 1.6] },  // (as quick as the SES truck, on a call like it)
  // the surf club's: its two buggies, the jet skis off the trailer, and the two rubber boats on trolleys. Those last three are slow on land, on their beach wheels, and leave them behind in the water
  buggy: { name: "the black buggy", seat: "in the surf club's buggy", go: .75, turn: 1.15, body: [.92, 1.52, 2], cam: 6, note: [34, 128, .25, .22], brakes: [.58, .68, .8, .98, -1.507], top: 2.1, ride: [8, 6, 1.6], wet: RUBBER },
  bigbuggy: { name: "the green buggy", seat: "in the surf club's buggy", go: .75, turn: 1.05, body: [.92, 2.04, 2], cam: 6.6, note: [32, 116, .25, .22], brakes: [.58, .68, .8, .98, -2.027], top: 2.1, ride: [8, 6.6, 1.6], wet: RUBBER },
  rescueski: { name: "the jet ski", seat: "on the surf club's jet ski", on: true, go: .4, turn: 1.35, body: [.62, 1.7, 1.9], cam: 5.4, note: [58, 215, 0, 0], top: 1.3, wet: { sinks: .63, go: 1.15 } },
  redboat: { name: "the red rescue boat", seat: "in the surf club's rescue boat", go: .4, turn: 1.35, body: [.88, 1.95, 1.2], cam: 6.4, note: [42, 150, .5, .3], top: .95, ride: [8, 6.4, 1.6], wet: { sinks: .61, go: 1 } },
  // and its ute, out the front (28 December 2026: "Yes", to making it one you can drive)
  ute: { name: "the surf club's ute", seat: "in the surf club's ute", amber: true, car: 2, body: [.95, 2.5, 1.9], cam: 8, top: 1.9, ride: [9, 8, 1.6], wet: RUBBER },
};
KINDS.orangeboat = { ...KINDS.redboat, name: "the orange rescue boat" };
const lin = hex => { const v = parseInt(hex.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255].map(c => Math.pow(c / 255, 2.2)); };
// letters, five squares wide and seven high
const FONT = { P: "11110 10001 10001 11110 10000 10000 10000", O: "01110 10001 10001 10001 10001 10001 01110", S: "01111 10000 10000 01110 00001 00001 11110", U: "10001 10001 10001 10001 10001 10001 01110", R: "11110 10001 10001 11110 10100 10010 10001", F: "11111 10000 10000 11110 10000 10000 10000",
  N: "10001 11001 10101 10011 10001 10001 10001", V: "10001 10001 10001 10001 10001 01010 00100", H: "10001 10001 10001 11111 10001 10001 10001", " ": "00000 00000 00000 00000 00000 00000 00000", L: "10000 10000 10000 10000 10000 10000 11111", I: "01110 00100 00100 00100 00100 00100 01110", C: "01110 10001 10000 10000 10000 10001 01110", E: "11111 10000 10000 11110 10000 10000 11111" };
// a word's strokes: [from, to, from row, to row], in squares from its left and its top (a stem's one piece, not one for each row)
const word = text => [...text].flatMap((ch, n) => { const L = [], open = new Map(); FONT[ch].split(" ").forEach((row, r) => { const now = [...row.matchAll(/1+/g)].map(q => `${n * 6 + q.index},${n * 6 + q.index + q[0].length}`); for (const k of [...open.keys()]) if (!now.includes(k)) open.delete(k); for (const k of now) { if (!open.has(k)) { const w = [...k.split(",").map(Number), r, r]; open.set(k, w); L.push(w); } open.get(k)[3] = r + 1; } }); return L; });

// flat faces, a colour each
function geo() {
  let P = [], N = [], C = []; const tri = (a, b, c, col) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const q of [a, b, c]) { P.push(...q); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(...col); } };
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
  const box = (x0, x1, y0, y1, z0, z1, col) => { quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], col); quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col); quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col); };
  // everything so far as one shape, on top of another's if it's given one; and start again
  const take = (more, on) => { const cat = (a, b) => { const o = new Float32Array((a?.length || 0) + b.length); if (a) o.set(a); o.set(b, a?.length || 0); return o; }, q = { positions: cat(on?.positions, P), normals: cat(on?.normals, N), colors: cat(on?.colors, C), color: [1, 1, 1], roughness: .45, doubleSide: true, ...more }; P = []; N = []; C = []; return q; };
  return { tri, quad, box, take, so: () => P };  // (so: what's drawn so far)
}
// Paint a flat patch onto whatever it lands on, seen from one way (0 its side, 1 above, 2 an end; s: from the far end of that, or the near), 12 mm off it: it bends where the panel does and stops where the panel does
// P: the shape's corners. Q: the patch's, in the other two ways. Gives the triangles, each three corners
const REST = [[1, 2], [0, 2], [0, 1]], turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const paint = (P, way, s, off = .012) => { const [u, v] = REST[way], T = []; for (let i = 0; i < P.length; i += 9) { const p = [0, 3, 6].map(k => [P[i + k + u], P[i + k + v], P[i + k + way]]), d = turn(...p), e = [0, 1, 2].map(k => [p[1][k] - p[0][k], p[2][k] - p[0][k]]), full = Math.hypot(d, e[1][0] * e[2][1] - e[2][0] * e[1][1], e[2][0] * e[0][1] - e[0][0] * e[2][1]);
    if (Math.abs(d) > .35 * full && full > 1e-8) T.push({ p: d > 0 ? p : [p[0], p[2], p[1]], lo: [0, 1].map(k => Math.min(...p.map(q => q[k]))), hi: [0, 1].map(k => Math.max(...p.map(q => q[k]))) }); }  // (the faces that look that way, near enough)
  const far = (t, x, y) => { const [a, b, c] = t.p, d = turn(a, b, c), f = turn(a, [x, y], c) / d, g = turn(a, b, [x, y]) / d; return a[2] + (b[2] - a[2]) * f + (c[2] - a[2]) * g; }, inside = (t, x, y) => t.p.every((a, i) => turn(a, t.p[(i + 1) % 3], [x, y]) > -1e-9);
  const at = (x, y) => { let best = null; for (const t of T) if (x >= t.lo[0] && x <= t.hi[0] && y >= t.lo[1] && y <= t.hi[1] && inside(t, x, y)) { const w = far(t, x, y); if (best === null || w * s > best * s) best = w; } return best; };
  const lay = Q => { const out = [], lo = [0, 1].map(k => Math.min(...Q.map(q => q[k]))), hi = [0, 1].map(k => Math.max(...Q.map(q => q[k]))); for (const t of T) { if ([0, 1].some(k => t.lo[k] >= hi[k] || t.hi[k] <= lo[k])) continue;
      let L = Q; t.p.forEach((a, i) => { const b = t.p[(i + 1) % 3], N = []; L.forEach((p, j) => { const q = L[(j + 1) % L.length], e = turn(a, b, p), f = turn(a, b, q); if (e >= 0) N.push(p); if (e * f < 0) N.push([p[0] + (q[0] - p[0]) * e / (e - f), p[1] + (q[1] - p[1]) * e / (e - f)]); }); L = N; }); if (L.length < 3) continue;
      const m = [0, 1].map(k => L.reduce((n, q) => n + q[k], 0) / L.length), w = far(t, ...m); if (Math.abs(at(...m) - w) > .004) continue;  // (hidden behind another)
      const up = L.map(q => { const o = [0, 0, 0]; o[u] = q[0]; o[v] = q[1]; o[way] = far(t, ...q) + s * off; return o; }); for (let i = 1; i + 1 < up.length; i++) if (Math.abs(turn(L[0], L[i], L[i + 1])) > 1e-7) out.push([up[0], up[i], up[i + 1]]); } return out; };
  return { at, lay }; };

// ---- where things go: matrices, column by column as the towns' models take them
const GONE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], times = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], yaw = a => { const c = Math.cos(a), n = Math.sin(a); return [c, 0, -n, 0, 0, 1, 0, 0, n, 0, c, 0, 0, 0, 0, 1]; }, tip = a => { const c = Math.cos(a), n = Math.sin(a); return [1, 0, 0, 0, 0, c, n, 0, 0, -n, c, 0, 0, 0, 0, 1]; };
// each one's wheels: how big round, and where: [half their track, forwards], the front pair by themselves as they steer
const WHEELS = { gt: { R: .345, w: .24, r: .8, front: 1.335, rear: -1.335 }, buggy: { R: .33, w: .25, r: .655, front: .96, rear: -.88 }, bigbuggy: { R: .33, w: .25, r: .655, front: 1.48, rear: -1.4 }, rescueski: { R: .21, w: .2, r: .62, rear: -.3 }, redboat: { R: .24, w: .18, r: .63, rear: -.75 } }; WHEELS.orangeboat = WHEELS.redboat;
// (held back at speed, or the pattern on a tyre looks to roll backwards)
export const roll = (k, S, go, steer = 0) => { const W = WHEELS[k]; if (W) { S.turned = ((S.turned || 0) + Math.max(-.45, Math.min(.45, go / W.R))) % 6.28319; S.steer = steer; } return S; };
export const follow = (k, S, x, z, h) => { const dx = x - (S.x ?? x), dz = z - (S.z ?? z), dh = Math.atan2(Math.sin(h - (S.h ?? h)), Math.cos(h - (S.h ?? h))), go = dx * Math.sin(h) + dz * Math.cos(h); S.x = x; S.z = z; S.h = h; const to = Math.abs(go) > .01 ? Math.max(-.5, Math.min(.5, -Math.atan(2.4 * dh / go))) : S.steer || 0; return roll(k, S, Math.abs(go) < 4 ? go : 0, (S.steer || 0) + (to - (S.steer || 0)) * .25); };

export const kit = ({ carPart, carGlass, few }) => {
  // ---- the police car: the town's own wagon, white, with blue and white checks along it and POLICE on its doors, bonnet and back, and a light bar on the roof. The markings are plain ones, and it has no badge, number or number plate
  const police = () => { const base = carPart(KINDS.police.car, "#eef1f3", "police"), G = geo(), { tri, quad, box, take } = G, BLUE = lin("#1f3f9b"), BLACK = lin("#16181b"), CLEAR = lin("#dfe6e9");
    const on = (way, s) => { const f = paint(base.positions, way, s); return (a0, a1, b0, b1) => { for (const [a, b, c] of f.lay([[a0, b0], [a1, b0], [a1, b1], [a0, b1]])) { const n = (b[(way + 1) % 3] - a[(way + 1) % 3]) * (c[(way + 2) % 3] - a[(way + 2) % 3]) - (b[(way + 2) % 3] - a[(way + 2) % 3]) * (c[(way + 1) % 3] - a[(way + 1) % 3]); n * s > 0 ? tri(a, b, c, BLUE) : tri(a, c, b, BLUE); } }; };
    // three rows of checks from lamp to lamp, over the wheels, with POLICE on the doors under them. (Read from in front of each side: its left's back to front, its right's front to back)
    const H = .05, W = .072, Y = .802; for (const s of [-1, 1]) { const side = on(0, s); for (let i = -26; i < 26; i++) for (let j = 0; j < 3; j++) if (!((i + j) & 1)) side(Y + j * H, Y + (j + 1) * H, i * W, (i + 1) * W);
      const px = .0315; for (const [a, b, r, q] of word("POLICE")) { const z = [a, b].map(k => s * (17.5 - k) * px); side(.678 - q * px, .678 - r * px, Math.min(...z), Math.max(...z)); } }
    // over the bonnet, to be read from in front of it, and across the back
    { const over = on(1, 1), behind = on(2, -1); for (const [a, b, r, q] of word("POLICE")) { { const px = .031, lo = 1.3; over((a - 17.5) * px, (b - 17.5) * px, lo + r * px * 1.4, lo + q * px * 1.4); } { const px = .0215; behind((17.5 - b) * px, (17.5 - a) * px, .86 - q * px, .86 - r * px); } } }
    // the light bar, dull while it's off, two small lamps either side of the grille, and a whip aerial
    const lamp = (s, big, hex) => { const c = lin(hex), [a, b] = s > 0 ? [.045 - big, .55 + big] : [-.55 - big, -.045 + big]; box(a, b, 1.715 - big, 1.815 + big, -.25 - big, .01 + big, c); box(s * .24 - .055 - big, s * .24 + .055 + big, .645 - big, .69 + big, 2.17, 2.225 + big, c); };
    box(-.58, .58, 1.62, 1.715, -.27, .03, BLACK); box(-.045, .045, 1.715, 1.805, -.24, 0, CLEAR); lamp(1, 0, "#7a1a1c"); lamp(-1, 0, "#1d2f66"); box(-.006, .006, 1.6, 2.04, -1.42, -1.408, BLACK);
    const body = take({ roughness: base.roughness, shines: base.shines }, base), flash = (s, hex) => { lamp(s, .013, hex); return take({ unlit: true, roughness: 1 }); };
    return [body, carGlass(KINDS.police.car, "police"), flash(1, "#ff2a2a"), flash(-1, "#2f6bff")]; };

  // ---- the surf club's, drawn to Rod's photos of its garage (26 December 2026). They stood in it as part of town3d/inverloch-surf-club.mjs. Here each is measured from its own middle: f forwards, r to its right, y up
  const rgb = (hex, k = 1) => [hex >> 16 & 255, hex >> 8 & 255, hex & 255].map(c => Math.pow(c / 255, 2.2) * k), N = few ? 8 : 12, YEL = 0xe9cf27, DARK = 0x232629, GREY = 0x34383b, STEEL = 0xa9b0b2, RED = 0xc62b28, GOLD = 0xf2c230;
  const sketch = () => { const G = geo(), P = (f, r, y) => [-r, y, f], quad = (a, b, c, d, hex, k) => G.quad(a, b, c, d, rgb(hex, k)), tri = (a, b, c, hex, k) => G.tri(a, b, c, rgb(hex, k));
    // eight corners: how wide at the foot from f0 to f1, and at the top from g0 to g1. o: how far to the right
    const part = (w, f0, f1, y0, y1, hex, w1 = w, g0 = f0, g1 = f1, o = 0) => { const a = [P(f0, o - w, y0), P(f0, o + w, y0), P(f1, o + w, y0), P(f1, o - w, y0)], b = [P(g0, o - w1, y1), P(g0, o + w1, y1), P(g1, o + w1, y1), P(g1, o - w1, y1)]; quad(...b, hex, 1.04); quad(...a, hex, .55); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(a[i], a[j], b[j], b[i], hex, i % 2 ? .9 : .98); } };
    // a square bar from a to b, t from its middle to its sides
    const bar = (a, b, t, hex) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map(v => v / l), e = Math.abs(u[1]) > .9 ? [0, 0, 1] : [0, 1, 0], x = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]], xl = Math.hypot(...x), m = x.map(v => v / xl * t), n = [u[1] * m[2] - u[2] * m[1], u[2] * m[0] - u[0] * m[2], u[0] * m[1] - u[1] * m[0]];
      const c = p => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => p.map((v, k) => v + m[k] * i + n[k] * j)), A = c(a), B = c(b); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(A[i], A[j], B[j], B[i], hex, i % 2 ? .88 : 1); } quad(...A, hex, .8); quad(...B, hex, .9); };
    // what's laid on the outside of its right (s = 1) or its left, bending where it does: from f0 to f1 and y0 to y1. And a word on it, and red and gold chequers two high, the right way round to read
    const side = s => { const L = paint(G.so(), 0, -s); return (f0, f1, y0, y1, hex) => { for (const t of L.lay([[y0, f0], [y1, f0], [y1, f1], [y0, f1]])) G.tri(...t, rgb(hex)); }; };
    const say = (on, s, text, f, y, px, hex) => { const w = text.length * 6 - 1; for (const [a, b, r, q] of word(text)) { const z = [a, b].map(k => f + s * (k - w / 2) * px).sort((m, n) => m - n); on(z[0], z[1], y + (7 - q) * px, y + (7 - r) * px, hex); } };
    const checks = (on, f0, f1, y0, y1) => { const n = Math.round((f1 - f0) / (y1 - y0) * 2), w = (f1 - f0) / n, h = (y1 - y0) / 2; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) on(f0 + i * w, f0 + (i + 1) * w, y0 + j * h, y0 + (j + 1) * h, (i + j) % 2 ? RED : GOLD); };
    // a wheel round its own middle, its hub outwards: s is which side it's on
    const wheel = (s, { R, w }, hub, c = [0, 0]) => { const q = (i, a, d) => [-s * (c[0] + w / 2 - d), Math.sin(i / N * 6.2832) * a, c[1] + Math.cos(i / N * 6.2832) * a]; for (let i = 0; i < N; i++) { quad(q(i, R, 0), q(i + 1, R, 0), q(i + 1, R, w), q(i, R, w), 0x242628, .85 + (i % 2) * .3); for (const d of [0, w]) { const e = d ? -.015 : .015; quad(q(i, R, d), q(i + 1, R, d), q(i + 1, R * .56, d + e), q(i, R * .56, d + e), 0x2b2d2f); tri(q(i, R * .56, d + e), q(i + 1, R * .56, d + e), [-s * (c[0] + w / 2 - d - e * 2), 0, c[1]], hub, .85 + (i % 2) * .3); } } };
    // a paddle board on its back, pointed at both ends, middle at (f, r, y). nose: how much of one end is in the second colour
    const board = (f, r, y, L, W, T, hex, nose, hex2) => { const B = few ? [[0, .03], [.12, .72], [.5, 1], [.84, .72], [1, .05]] : [[0, .03], [.07, .55], [.24, .92], [.52, 1], [.8, .84], [.94, .5], [1, .05]], q = (t, k) => { const e = Math.abs(t - .45) ** 3 * .5, z = f + (t - .5) * L; return [P(z, r - W / 2 * k, y + e), P(z, r, y + e + T / 2 * (.35 + .65 * k)), P(z, r + W / 2 * k, y + e), P(z, r, y + e - T / 2 * (.35 + .65 * k))]; };
      for (let i = 0; i + 1 < B.length; i++) { const a = q(...B[i]), b = q(...B[i + 1]), c = nose > 0 && B[i + 1][0] <= nose + .02 || nose < 0 && B[i][0] >= 1 + nose - .02 ? hex2 : hex; for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; quad(a[j], b[j], b[k], a[k], c, [.96, 1.04, .8, .74][j]); } } };
    return { G, P, quad, tri, part, bar, side, say, checks, wheel, board, take: more => G.take(more) }; };

  // a lifesaver driving it, in the club's yellow and red with the quartered cap: where their hips are and the bottom of their neck, then the right and the left knee, foot and hand. (Nobody in particular: a plain face)
  const saver = ({ hip, neck, knees, feet, hands }) => { const S = sketch(), { P, bar, quad } = S, SKIN = 0xb98463, SHIRT = 0xf0c62f, SHORTS = 0xc22c28, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const ring = (p, w, d) => [P(p[0] - d, p[1] - w, p[2]), P(p[0] - d, p[1] + w, p[2]), P(p[0] + d, p[1] + w, p[2]), P(p[0] + d, p[1] - w, p[2])], loft = (a, b, hex, lid) => { for (let i = 0; i < 4; i++) quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], hex, i % 2 ? .9 : 1); if (lid) quad(...b, hex, 1.04); };
    const low = ring([hip[0], hip[1], hip[2] - .1], .17, .12), waist = ring(mix(hip, neck, .16), .165, .11), chest = ring(mix(hip, neck, .8), .2, .125), top = ring(neck, .11, .07); quad(...low, SHORTS, .6); loft(low, waist, SHORTS); loft(waist, chest, SHIRT); loft(chest, top, SHIRT, true);
    [1, -1].forEach((s, i) => { const h = [hip[0] + .04, hip[1] + s * .1, hip[2] - .02], k = knees[i], m = mix(h, k, .6), a = [mix(hip, neck, .84)[0], neck[1] + s * .2, mix(hip, neck, .84)[2]], w = hands[i], e = mix(a, w, .5); e[1] += s * .07; e[2] -= .1; bar(P(...h), P(...m), .078, SHORTS); bar(P(...mix(m, k, .02)), P(...k), .062, SKIN); bar(P(...k), P(...feet[i]), .052, SKIN); bar(P(...a), P(...e), .052, SHIRT); bar(P(...e), P(...w), .042, SKIN); });
    const c = [neck[0] + .02, neck[1], neck[2] + .15]; bar(P(...neck), P(neck[0] + .01, neck[1], neck[2] + .07), .05, SKIN); { const a = ring([c[0], c[1], c[2] - .1], .075, .085), b = ring([c[0], c[1], c[2] + .05], .085, .1); quad(...a, SKIN, .7); loft(a, b, SKIN); }
    for (const [x, y, hex] of [[-1, -1, 0xc8302a], [-1, 1, 0xf2c62f], [1, 1, 0xc8302a], [1, -1, 0xf2c62f]]) { const q = [[0, 0], [0, .1], [.115, .1], [.115, 0]].map(([f, r]) => [c[0] + x * f, c[1] + y * r]), lo = q.map(v => P(...v, c[2] + .045)), hi = q.map(v => P(c[0] + (v[0] - c[0]) * .8, c[1] + (v[1] - c[1]) * .8, c[2] + .13)); quad(...hi, hex, 1.04); quad(lo[1], lo[2], hi[2], hi[1], hex); quad(lo[2], lo[3], hi[3], hi[2], hex, .92); }
    quad(P(c[0] + .1, -.075 + c[1], c[2] + .055), P(c[0] + .1, .075 + c[1], c[2] + .055), P(c[0] + .19, .06 + c[1], c[2] + .035), P(c[0] + .19, -.06 + c[1], c[2] + .035), 0xc8302a); return S.take({ roughness: .8 }); };
  const wheels = (k, hub) => { const W = WHEELS[k], one = s => { const S = sketch(); S.wheel(s, W, hub); return S.take(); }, S = sketch(); for (const s of [1, -1]) S.wheel(s, W, hub, [W.r, 0]); return W.front ? [one(1), one(-1), S.take()] : [S.take()]; };

  // ---- the buggies. (half: from the middle to each end; how many rows of seats; the bonnet's colour; whether it has the pole at the back)
  const buggy = (k, half, rows, hood, pole) => { const S = sketch(), { P, part, bar, quad, side, say, checks, board } = S, nose = half - .06, cab = half - 1.02, back = cab - .18 - rows * .92, y = 1.93, tube = (a, b) => bar(P(...a), P(...b), .026, 0x1c1e20);
    part(.42, -half + .15, half - .3, .36, .58, DARK); part(.56, cab - .12, nose, .58, .98, hood, .46, cab + .02, nose - .2); part(.36, nose - .02, nose + .08, .42, .8, GREY, .3); for (const r of [-.38, .38]) quad(P(nose + .012, r - .13, .72), P(nose + .012, r + .13, .72), P(nose - .078, r + .12, .86), P(nose - .078, r - .12, .86), 0xe9ecea);
    for (const s of [-1, 1]) { part(.15, half - .98, half - .08, .7, .8, hood === DARK ? GREY : hood, .12, half - .84, half - .2, s * .66); tube([cab, s * .6, .96], [cab - .46, s * .56, y]); for (let i = 0; i <= rows; i++) tube([cab - .46 - i * (cab - .5 - back) / rows, s * .62, .56], [cab - .46 - i * (cab - .5 - back) / rows, s * .57, y]); tube([cab - .46, s * .57, y], [back - .02, s * .57, y]); for (let i = 0; i < rows; i++) { const f = cab - .1 - i * .92; part(.02, f - .8, f, .5, .98, GREY, .015, f - .72, f - .12, s * .64); } }
    for (let i = 0; i < rows; i++) { const f = cab - .72 - i * .92; part(.54, f - .24, f + .26, .56, .84, GREY); part(.53, f - .34, f - .22, .84, 1.42, 0x2a2d30, .5, f - .44, f - .34); } part(.52, cab - .2, cab - .06, .94, 1.12, GREY); bar(P(cab - .3, .42, 1.02), P(cab - .24, .12, 1.16), .02, 0x17191b);
    part(.62, back - .06, cab - .4, y, y + .05, DARK); part(.7, -half, back - .04, .72, 1.05, DARK); part(.52, -half + .16, back - .16, 1.05, 1.34, 0x5b656b); board(-.1, -.12, y + .14, 2.9, .5, .13, YEL, pole ? .3 : -.3, pole ? 0x6b4a33 : 0x5d5f3e); if (pole) bar(P(-half + .1, .6, 1.05), P(-half + .1, .6, 2.55), .014, 0xb9bdbd);
    // red and gold chequers down its sides, SURF RESCUE on the tray, and its tail lamps
    for (const s of [1, -1]) { const on = side(s); checks(on, half - .92, half - .16, .71, .79); checks(on, -half + .06, back - .1, .92, 1.03); say(on, s, "SURF RESCUE", (back - .04 - half) / 2, .775, .0112, 0xf0932b); }
    { const L = paint(S.G.so(), 2, -1), on = (r0, r1, y0, y1, hex) => { for (const t of L.lay([[-r1, y0], [-r0, y0], [-r0, y1], [-r1, y1]])) S.G.tri(...t, rgb(hex)); }; say(on, 1, "SURF RESCUE", 0, .84, .0135, 0xf0932b); for (const r of [-.63, .63]) on(r - .05, r + .05, .8, .98, 0xb3221f); }
    const body = S.take(), glass = sketch(); glass.quad(P(cab - .04, -.55, 1), P(cab - .04, .55, 1), P(cab - .44, .52, y - .03), P(cab - .44, -.52, y - .03), 0x9fabac);
    // (its driver on the right, as in every car here. They sat on the left until 30 December 2026. Ash: "Its a left hand drive - this is in australia")
    const f = cab - .74; return [body, glass.take({ opacity: .3, roughness: .2 }), ...wheels(k, 0x3b3e40), saver({ hip: [f, .27, .97], neck: [f - .1, .27, 1.46], knees: [[f + .47, .38, 1], [f + .47, .16, 1]], feet: [[f + .64, .37, .64], [f + .64, .17, .64]], hands: [[cab - .3, .39, 1.05], [cab - .28, .15, 1.13]] })]; };

  // ---- the ute that's parked out the front: the town's own dual-cab, white, with hoops over the tray, a bull bar, and an orange light bar on the roof (off Rod's photos, as the rest are). It was a boxy one of its own until 30 December 2026
  const ute = () => { const base = carPart(KINDS.ute.car, "#f0f1ee", "police"), S = sketch(), { P, part, bar, say, checks } = S, PIPE = 0xc3c8ca, LAY = (way, s, at) => { const L = paint(base.positions, way, s); return (a, b, y0, y1, hex) => { for (const t of L.lay(at(a, b, y0, y1))) S.G.tri(...t, rgb(hex)); }; };
    // red and gold chequers along the top of its sides, and SURF RESCUE on its doors and its tailgate
    for (const s of [1, -1]) { const on = LAY(0, -s, (f0, f1, y0, y1) => [[y0, f0], [y1, f0], [y1, f1], [y0, f1]]); checks(on, -2.24, 1.86, .9, 1.02); say(on, s, "SURF RESCUE", -.02, .6, .0205, 0xf0932b); }
    say(LAY(2, -1, (r0, r1, y0, y1) => [[-r1, y0], [-r0, y0], [-r0, y1], [-r1, y1]]), 1, "SURF RESCUE", 0, .78, .0165, 0xf0932b);
    for (const f of [-1.1, -2.2]) { for (const s of [-1, 1]) bar(P(f, s * .81, 1.12), P(f, s * .78, 1.64), .03, PIPE); bar(P(f, -.81, 1.64), P(f, .81, 1.64), .034, PIPE); } for (const s of [-1, 1]) bar(P(-1.1, s * .78, 1.64), P(-2.2, s * .78, 1.64), .026, PIPE);
    for (const s of [-1, 1]) { bar(P(2.36, s * .46, .42), P(2.38, s * .46, 1.0), .028, PIPE); bar(P(2.36, s * .46, .6), P(2.2, s * .84, .6), .028, PIPE); bar(P(2.2, s * .46, .5), P(2.36, s * .46, .5), .028, PIPE); } bar(P(2.38, -.46, 1), P(2.38, .46, 1), .028, PIPE); bar(P(2.36, -.46, .6), P(2.36, .46, .6), .028, PIPE);
    part(.58, -.24, .06, 1.755, 1.835, 0x25282b); part(.57, -.215, .035, 1.835, 1.925, 0xe8952a); const body = S.G.take({ roughness: base.roughness, shines: base.shines }, base);
    // each half of the light bar, lit
    const lamp = s => { const L = sketch(); L.part(.29, -.228, .048, 1.842, 1.936, 0xffb733, .29, -.228, .048, s * .302); return L.take({ unlit: true, roughness: 1 }); };
    return [body, carGlass(KINDS.ute.car, "police"), lamp(1), lamp(-1)]; };

  // ---- the rubber boats: two fat tubes that meet in a lifted bow, the floor between them and a board across the stern, on a trolley with two knobbly wheels. (f, how far out, how high, how fat, which way out it faces there)
  const RIB = [[-1.88, .62, .3, .06, 0], [-1.62, .62, .3, .2, 0], [.6, .62, .3, .21, 0], [1.24, .52, .37, .21, .42], [1.64, .3, .47, .2, 1], [1.8, 0, .53, .19, 1.5708]], UP = .34;
  const rib = (k, hex, top, deck) => { const S = sketch(), { P, quad, part, bar, side, say } = S, n = few ? 6 : 8, q = ([f, r, y, R, a], s, i) => { const t = i / n * 6.2832, o = Math.cos(t) * R; return P(f + Math.sin(a) * o, s * (r + Math.cos(a) * o), UP + y + Math.sin(t) * R); };
    for (const s of [-1, 1]) for (let j = 0; j + 1 < RIB.length; j++) for (let i = 0; i < n; i++) quad(q(RIB[j], s, i), q(RIB[j + 1], s, i), q(RIB[j + 1], s, i + 1), q(RIB[j], s, i + 1), i >= n / 4 && i < n / 2 ? top : hex, i < n / 2 ? 1 : .8);
    for (const s of [-1, 1]) { const on = side(s); say(on, s, "SURF RESCUE", -.36, UP + .235, .0245, 0xeef0ee); say(on, s, "INVERLOCH", .93, UP + .31, .0104, 0xf2f3f0); }
    quad(P(-1.6, -.45, UP + .2), P(-1.6, .45, UP + .2), P(1, .45, UP + .24), P(1, -.45, UP + .24), deck); quad(P(1, -.45, UP + .24), P(1, .45, UP + .24), P(1.62, .12, UP + .42), P(1.62, -.12, UP + .42), deck, .9); part(.46, -1.66, -1.57, UP + .12, UP + .62, STEEL); const hull = S.take();
    const T = sketch(), W = WHEELS[k]; T.bar(P(W.rear, -.54, W.R), P(W.rear, .54, W.R), .025, STEEL); for (const r of [-.4, .4]) T.bar(P(-1.6, r, .4), P(1.3, r, .42), .025, STEEL); T.bar(P(1.25, -.42, .39), P(1.25, .42, .39), .02, STEEL); T.bar(P(1.25, 0, .4), P(1.28, 0, .01), .03, 0x2a4f86); const frame = T.take();
    // the motor, on it once it's out of the shed: a black cowl with a pale band, its leg and propeller, and the tiller
    const M = sketch(); M.part(.15, -1.98, -1.6, UP + .66, UP + 1.02, 0x1d1f21, .12, -1.94, -1.66); M.part(.153, -1.985, -1.595, UP + .78, UP + .83, 0xc8cbca, .147, -1.975, -1.605); M.part(.05, -1.86, -1.7, UP - .02, UP + .66, 0x191b1d); M.part(.045, -1.98, -1.68, UP - .16, UP - .02, 0x191b1d); M.bar(P(-1.98, 0, UP - .09), P(-2.06, 0, UP - .09), .07, 0x8d9395); M.bar(P(-1.63, 0, UP + .82), P(-1.24, -.12, UP + .86), .022, 0x17191b);
    return [hull, frame, ...wheels(k, 0x9a7a3e), M.take(), saver({ hip: [-1.02, -.5, UP + .62], neck: [-1, -.46, UP + 1.12], knees: [[-.6, -.2, UP + .62], [-.62, -.42, UP + .64]], feet: [[-.52, -.18, UP + .27], [-.52, -.36, UP + .27]], hands: [[-1.25, -.12, UP + .88], [-.62, -.5, UP + .66]] })]; };

  // ---- a jet ski, on a launching trolley with fat tyres. Each: [f, then out and up at the keel, the chine, the gunwale, the shoulder and the top]
  const SKI = [[1.66, 0, .42, .05, .46, .09, .56, .07, .6, 0, .62], [1.2, 0, .16, .24, .3, .4, .56, .27, .74, 0, .82], [.55, 0, .05, .42, .2, .57, .54, .32, .84, 0, 1.02], [.1, 0, .02, .46, .17, .6, .5, .26, .72, 0, .86], [-1.1, 0, .02, .46, .17, .6, .46, .34, .6, 0, .64], [-1.64, 0, .06, .42, .2, .52, .42, .4, .45, 0, .46]], LIFT = .3;
  const rescueski = () => { const S = sketch(), { P, quad, tri, part, bar, side, checks } = S, HUE = [0x1d1f21, 0x232527, 0xe8e9e4, 0x20c0c0], Y = LIFT; for (const s of [-1, 1]) for (let i = 0; i + 1 < SKI.length; i++) for (let j = 0; j < 4; j++) { const q = (T, k) => P(T[0], s * T[1 + k * 2], Y + T[2 + k * 2]), a = SKI[i], b = SKI[i + 1]; quad(q(a, j), q(b, j), q(b, j + 1), q(a, j + 1), j < 3 ? HUE[j] : i < 2 ? 0xe5d02c : i < 3 ? 0x2a2d2f : 0xdfe1dc); }
    { const e = SKI.at(-1), q = (k, s) => P(e[0], s * e[1 + k * 2], Y + e[2 + k * 2]); quad(q(1, -1), q(1, 1), q(2, 1), q(2, -1), 0x1d1f21); quad(q(2, -1), q(2, 1), q(3, 1), q(3, -1), 0x232527); tri(q(0, 1), q(1, 1), q(1, -1), 0x1d1f21); tri(q(3, 1), q(4, 1), q(3, -1), 0x232527); }
    for (const s of [1, -1]) { const on = side(s); checks(on, .1, 1.06, Y + .56, Y + .68); }
    part(.18, -1.2, .16, Y + .64, Y + .94, 0x1b1d1f, .13, -1.08, .06); part(.13, .16, .6, Y + .9, Y + 1.12, 0x1b1d1f, .07, .22, .42); bar(P(.3, -.4, Y + 1.17), P(.3, .4, Y + 1.17), .024, 0x17181a); for (const s of [-1, 1]) part(.05, .52, .62, Y + .98, Y + 1.06, 0x55595b, .05, .5, .58, s * .36); const hull = S.take();
    const T = sketch(), W = WHEELS.rescueski; T.bar(P(W.rear, -.53, W.R), P(W.rear, .53, W.R), .025, STEEL); for (const r of [-.24, .24]) { T.bar(P(-1.2, r, Y + .02), P(.75, r, Y + .02), .03, 0x2b2e30); T.bar(P(W.rear, r, W.R), P(W.rear, r, Y), .022, STEEL); } T.bar(P(.72, -.24, Y - .02), P(1.75, 0, Y + .02), .022, STEEL); T.bar(P(.72, .24, Y - .02), P(1.75, 0, Y + .02), .022, STEEL); T.bar(P(1.75, 0, Y + .02), P(2, 0, .74), .022, STEEL); T.bar(P(2, -.2, .74), P(2, .2, .74), .022, 0x2b2e30);
    return [hull, T.take(), ...wheels("rescueski", 0xc9b36a), saver({ hip: [-.42, 0, Y + 1.03], neck: [-.16, 0, Y + 1.5], knees: [[.02, .3, Y + .92], [.02, -.3, Y + .92]], feet: [[-.2, .42, Y + .56], [-.2, -.42, Y + .56]], hands: [[.27, .33, Y + 1.19], [.27, -.33, Y + 1.19]] })]; };

  // ---- the Bass GT, its wheels taken off its body to turn (never the brake calipers, which don't), and its lamps as they light, a hair proud of the ones it has
  const some = (q, keep, off = () => [0, 0, 0], tint) => { const o = { ...q, positions: [], normals: [], colors: [] }; for (let i = 0; i < q.positions.length; i += 9) { const f = q.positions.subarray(i, i + 9), c = q.colors.subarray(i, i + 3); if (!keep(f, c, i)) continue; const d = off(f); for (let j = 0; j < 9; j++) { o.positions.push(f[j] + d[j % 3]); o.normals.push(q.normals[i + j]); o.colors.push(tint ? tint(c)[j % 3] : q.colors[i + j]); } } for (const k of ["positions", "normals", "colors"]) o[k] = Float32Array.from(o[k]); return o; };
  const gtPaint = paints.Ember, gt = () => { const W = WHEELS.gt, [body, glass] = bassGT(gtPaint), on = (f, c, s, z) => c[0] < .8 && [0, 3, 6].every(j => f[j] * s > .6 && Math.hypot(f[j + 1] - W.R, f[j + 2] - z) < W.R + .002), any = (f, c) => [-1, 1].some(s => [W.front, W.rear].some(z => on(f, c, s, z)));
    return [some(body, (f, c) => !any(f, c)), glass, ...[-1, 1].map(s => some(body, (f, c) => on(f, c, s, W.front), () => [-s * W.r, -W.R, -W.front])), some(body, (f, c) => [-1, 1].some(s => on(f, c, s, W.rear)), () => [0, -W.R, -W.rear])]; };
  let gtLit = null; const lamps = k => { if (k !== "gt") return null; if (gtLit) return gtLit; const [q] = bassGT(gtPaint); let from = 0; setLights(q, { hazards: true, brake: true }, 0, (_, start) => { from = start; });
    const out = f => { const z = Math.sign(f[2]); return [Math.sign(f[0] + f[3] + f[6]) * .004, 0, z * .006]; }, lamp = (keep, colour) => ({ ...some(q, (f, c, i) => i >= from && keep(f, c), out, () => colour), unlit: true }), amber = c => c[1] > .3;
    return gtLit = { brake: lamp((f, c) => !amber(c), [1, .09, .05]), turn: Object.fromEntries([1, -1].map(s => [s, lamp((f, c) => amber(c) && f[0] * s > 0, [1, .36, .02])])) }; };

  const MAKE = { gt, police, ute, buggy: () => buggy("buggy", 1.48, 1, 0x3b4043, true), bigbuggy: () => buggy("bigbuggy", 2, 2, 0x2f5747, false), rescueski, redboat: () => rib("redboat", 0xc92a24, 0xe6b92a, 0x8e2320), orangeboat: () => rib("orangeboat", 0xe2622d, 0xe2622d, 0x5a4a40) }, made = {};
  // (one that turns into a rubber boat has that as well: the hull and its motor in one piece, and who's in it)
  const one = L => ({ ...L[0], ...Object.fromEntries(["positions", "normals", "colors"].map(k => { const o = new Float32Array(L.reduce((n, q) => n + q[k].length, 0)); let n = 0; for (const q of L) { o.set(q[k], n); n += q[k].length; } return [k, o]; })) });
  const parts = k => made[k] ||= [...MAKE[k](), ...(KINDS[k].wet?.as ? (B => [one([B[0], B[3]]), B[4]])(parts(KINDS[k].wet.as)) : [])];
  const PERCH = .2;  // (a jet ski's trailer holds it this much higher than its trolley does)
  const wheelAt = (k, M, { turned = 0, steer = 0 }) => { const W = WHEELS[k], spin = tip(turned), rear = times(times(M, move(0, W.R, W.rear)), spin); return W.front == null ? [rear] : [...[-1, 1].map(s => times(times(times(M, move(s * W.r, W.R, W.front)), yaw(-steer)), spin)), rear]; };
  return { KINDS, roll, follow, parts, lamps, at: (k, M, o = {}) => { const { lit, now = 0, on, wet, home } = o;
    if (KINDS[k].wet?.as) { const L = k === "ute" ? [M, M, ...[0, 1].map(i => lit && Math.floor(now / 260) % 2 === i ? M : GONE)] : [M, M, ...wheelAt(k, M, o), on ? M : GONE]; return wet ? [...L.map(() => GONE), M, on ? M : GONE] : [...L, GONE, GONE]; }  // (the ute's lamps take turns, as the wildlife van's do)
    if (k === "gt") return [M, M, ...wheelAt(k, M, o)];
    if (k === "police") return [M, M, ...[0, 1].map(i => lit && Math.floor(now / 230) % 2 === i ? M : GONE)];  // (its lamps take turns, as the SES truck's do)
    const [w] = wet ? [GONE] : wheelAt(k, M, o), ride = on ? M : GONE;
    return k === "rescueski" ? [home ? times(M, move(0, PERCH, 0)) : M, wet || home ? GONE : M, home ? GONE : w, ride] : [M, wet ? GONE : M, w, home ? GONE : M, ride]; } };
};
