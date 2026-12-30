// The carnival's flags, feather flags, bunting and pennants, in the breeze (Ash's list of known issues, 30 December 2026: "The carnival's flags and bunting don't move"). inverloch-carnival.mjs puts up the poles
// and the lines as it always has, and says where each cloth hangs (what `raise` gives back). This makes them one shape with one small picture, which goes up with what stands still, and out of sight and away
// with it (inverloch-carnival-rides.mjs).
//
// - They stream the way they did, which is how Rod's photos have them. A feather flag swings a little round its pole and ripples. The bunting swings on its line, each flag a moment after the one before it.
// - Only those within NEAR metres of you are moved, 30 times a second at most, by the time alone, whatever the phone asks for, as the town does. No listener, timer or fetch, and nothing on the page changes.
import { spot, NEAR, EACH } from "./inverloch-flags.mjs?v=1";
import { paint } from "./inverloch-kit.mjs?v=15";
const TAU = Math.PI * 2, W = 160, H = 80, FLAG = [2, 2, 144, 72], WHITE = [155 / W, .5], LIFT = 3.2, BRIGHT = 2 / LIFT;   // (the flag's drawn twice as bright as it's mixed, as the town's others are)
export { NEAR };

// the picture: the flag, and a white strip at the end for what's one plain colour
export function sheet(flag) { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = "#ffffff"; g.fillRect(148, 0, W - 148, H); g.save(); g.translate(FLAG[0], FLAG[1]); g.beginPath(); g.rect(-1, -1, FLAG[2] + 2, FLAG[3] + 2); g.clip();
  flag(g, FLAG[2], FLAG[3], { box: (hex, x, y, w, h) => { g.fillStyle = hex; g.fillRect(x, y, w, h); } }); g.restore(); return c; }

// ---- where a spot on a cloth is: u from 0 at the pole to 1 at its free edge, v from 0 at the foot to 1 at the top, t seconds
const WIDE = [.6, .7, .74, .72, .6, .14], gusts = (t, s) => .72 + .28 * Math.sin(t * .41 + s) * Math.sin(t * .17 + s * 2.3);
export const at = {
  // { how: "feather", at: [x, y, z] the foot of its pole, h, turn, a, b }: held all the way up its pole
  feather(q, u, v, t, out) { const s = q.seed, g = gusts(t, s), i = Math.min(4, Math.floor(v * 5)), wide = WIDE[i] + (WIDE[i + 1] - WIDE[i]) * (v * 5 - i), y0 = q.h * .33, a = q.turn + u * g * (.13 * Math.sin(t * .9 + s) + .05 * Math.sin(t * 2.3 + s * 1.7)), d = .035 + v * v * .1 + wide * u, side = .13 * wide * u ** .8 * g * Math.sin(v * 6 - u * 2.4 - t * 5.4 + s), c = Math.cos(a), e = Math.sin(a);
    out[0] = q.at[0] + c * d - e * side; out[1] = q.at[1] + y0 + (q.h - y0) * v + u * (v < .2 ? .3 - v * 1.1 : .08) + u * .02 * Math.sin(t * 3.1 + v * 4 + s); out[2] = q.at[2] + e * d + c * side; return out; },
  // { how: "flag", at: [x, z], y the top of it, w, h, d: the way it streams }: as the others round town fly
  flag: (q, u, v, t, out) => spot(q, u, v, t, out),
  // { how: "bunting", at: the middle of its top, half: from there to its right end, n: the way the breeze lifts it, drop }: its point swings, and its top's on the line
  bunting(q, u, v, t, out) { const a = (1 - v) * (.16 + .34 * gusts(t, q.seed * .3) * Math.sin(t * 2.7 - q.seed)), k = v ? u * 2 - 1 : 0, l = (1 - v) * q.drop; for (let j = 0; j < 3; j++) out[j] = q.at[j] + q.half[j] * k; out[0] += q.n[0] * Math.sin(a) * l; out[1] -= Math.cos(a) * l; out[2] += q.n[1] * Math.sin(a) * l; return out; },
  // { how: "pennant", foot and top: where it's tied to its stick, tip }: its point wags
  pennant(q, u, v, t, out) { const P = u ? q.tip : v ? q.top : q.foot; for (let j = 0; j < 3; j++) out[j] = P[j]; if (u) { const [x, z] = q.n, k = .11 * gusts(t, q.seed) * Math.sin(t * 6.8 + q.seed); out[0] += x * k; out[1] += .025 * Math.sin(t * 4.9 + q.seed * 2); out[2] += z * k; } return out; },
};
// how each is cut up: strips of [from u, to u, its colour], and how many squares across and up in each
const CUT = { feather: (q, small) => ({ strips: [[0, .5, q.a], [.5, 1, q.b]], nu: small ? 1 : 2, nv: small ? 5 : 10 }), flag: (q, small) => ({ strips: [[0, 1]], nu: small ? 6 : 10, nv: small ? 2 : 3 }), bunting: q => ({ strips: [[0, 1, q.color]] }), pennant: q => ({ strips: [[0, 1, q.color]] }) };
const TRI = { bunting: [[0, 1], [1, 1], [.5, 0]], pennant: [[0, 0], [0, 1], [1, .5]] };

// all of them as one shape. Each bit is a grid of its own, lit softly from the way it faces, or for the bunting and the pennants one triangle
export function cloth(list, small = false) { const bits = [], indices = []; let n = 0;
  list.forEach((q, i) => { q.seed ??= i * 1.93; const { strips, nu, nv } = CUT[q.how](q, small); for (const [u0, u1, color] of strips) { const tri = TRI[q.how], UV = tri || Array.from({ length: (nu + 1) * (nv + 1) }, (_, k) => [u0 + (u1 - u0) * (k % (nu + 1)) / nu, Math.floor(k / (nu + 1)) / nv]); bits.push({ q, UV, from: n, nu, tri: !!tri, color });
    if (tri) indices.push(n, n + 1, n + 2); else for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { const a = n + j * (nu + 1) + k, c = a + nu + 1; indices.push(a, a + 1, c + 1, a, c + 1, c); } n += UV.length; } });
  const positions = new Float32Array(n * 3), normals = new Float32Array(n * 3), uvs = new Float32Array(n * 2), colors = new Float32Array(n * 3), p = [0, 0, 0];
  for (const b of bits) { const tint = b.color ? paint(b.color).map(v => v / LIFT) : [BRIGHT, BRIGHT, BRIGHT]; b.UV.forEach(([u, v], k) => { colors.set(tint, (b.from + k) * 3); uvs.set(b.color ? WHITE : [(FLAG[0] + FLAG[2] * u) / W, 1 - (FLAG[1] + FLAG[3] * (1 - v)) / H], (b.from + k) * 2); }); }
  const face = (a, b, c, d, k) => { const P = positions, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; normals[k] = x / l; normals[k + 1] = y / l; normals[k + 2] = z / l; };
  const move = (b, t) => { const { q, UV, from, nu } = b, spotAt = at[q.how]; for (let k = 0; k < UV.length; k++) { spotAt(q, UV[k][0], UV[k][1], t, p); positions[(from + k) * 3] = p[0]; positions[(from + k) * 3 + 1] = p[1]; positions[(from + k) * 3 + 2] = p[2]; } const f = from * 3;
    if (b.tri) { for (let k = 0; k < 3; k++) face(f, f + 3, f, f + 6, f + k * 3); return; } const R = nu + 1, N = UV.length; for (let k = 0; k < N; k++) { const i = k % R; face(f + (i ? k - 1 : k) * 3, f + (i < nu ? k + 1 : k) * 3, f + (k >= R ? k - R : k) * 3, f + (k + R < N ? k + R : k) * 3, f + k * 3); } };
  for (const b of bits) move(b, 1); return { positions, normals, uvs, colors, indices: new Uint16Array(indices), bits, move }; }

// the part to put up with the rest (`hang.part`), and `hang.frame(where you're looking from)` to move it, once it's up. `flag` paints the flag
export function hangCloth(list, flag, small = false) { const c = cloth(list, small), live = []; let was = 0;
  const part = { positions: c.positions, normals: c.normals, colors: c.colors, uvs: c.uvs, indices: c.indices, map: sheet(flag), matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], color: [LIFT, LIFT, LIFT], roughness: .9, metalness: .06, doubleSide: true, styled: true, live: true,
    onMesh: d => { d.name = "carnival cloth"; d.castShadow = false; const g = d.geometry; g.userData.keepArrays = true; for (const [k, a] of [["position", c.positions], ["normal", c.normals]]) { const q = g.getAttribute(k); q.array = a; q.setUsage(35048); live.push(q); } } };
  return { part, cloth: c, frame(eye, now = performance.now()) { if (!eye || !live.length || now - was < EACH) return 0; was = now; let n = 0; for (const b of c.bits) { const [x, y, z = y] = b.q.at; if (Math.abs(eye.x - x) > NEAR || Math.abs(eye.z - z) > NEAR || Math.abs(eye.y - (b.q.y ?? y)) > NEAR) continue; c.move(b, now / 1000 % 3600); n++; } if (n) for (const q of live) q.needsUpdate = true; return n; } }; }
