// Vehicles with a job to do that you can drive (Ash, 27 December 2026: "Add a cop car I can drive at police station"). The older ones, the SES truck, the fire truck and the wildlife van, are in app.html.
//
//   KINDS                        what each one's like to drive, and what it's called
//   kit({ carPart, carGlass })   how the page draws them. It hands over the town's own car shapes, so nothing's drawn twice
//     parts(kind)                a vehicle's shapes. Made once and kept: another player getting into one mid-game costs nothing more
//     at(kind, M, { lit, now })  where each of those goes, for a vehicle at M (sixteen numbers): the light bar's red then its blue while it's lit
//
// To the page one of these is a car with `unit` set to its kind here (TOWN_RIDES), so walls, traffic, Boost, Go to and getting out are all a car's.
//
// A vehicle's own frame: the ground at y = 0 midway between its wheels, z forwards, y up, and so its left at +x. Nothing here touches the page, the sticks or the network.

// name: what it's called. seat: what a player in one is doing, for the invite list. lights: it has Code 1 and Lights. go: how quick it is, next to a car. car: which of the town's three car shapes it is, for its hubcaps, tail lamps and
// glass. top: how high its roof is, for the possum. ride: another player can get in with you: how near they need to be, how far back their view is and how high
export const KINDS = {
  police: { name: "the police car", seat: "in the police car", lights: true, go: 1.5, car: 1, top: 1.76, ride: [9, 7.5, 1.6] },  // (as quick as the SES truck, on a call like it)
};
const GONE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1];

const lin = hex => { const v = parseInt(hex.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255].map(c => Math.pow(c / 255, 2.2)); };
// letters, five squares wide and seven high
const FONT = { P: "11110 10001 10001 11110 10000 10000 10000", O: "01110 10001 10001 10001 10001 10001 01110", L: "10000 10000 10000 10000 10000 10000 11111", I: "01110 00100 00100 00100 00100 00100 01110", C: "01110 10001 10000 10000 10000 10001 01110", E: "11111 10000 10000 11110 10000 10000 11111" };
// a word's strokes: [from, to, from row, to row], in squares from its left and its top (a stem's one piece, not one for each row)
const word = text => [...text].flatMap((ch, n) => { const L = [], open = new Map(); FONT[ch].split(" ").forEach((row, r) => { const now = [...row.matchAll(/1+/g)].map(q => `${n * 6 + q.index},${n * 6 + q.index + q[0].length}`); for (const k of [...open.keys()]) if (!now.includes(k)) open.delete(k); for (const k of now) { if (!open.has(k)) { const w = [...k.split(",").map(Number), r, r]; open.set(k, w); L.push(w); } open.get(k)[3] = r + 1; } }); return L; });

// flat faces, a colour each
function geo() {
  let P = [], N = [], C = []; const tri = (a, b, c, col) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const q of [a, b, c]) { P.push(...q); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(...col); } };
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
  const box = (x0, x1, y0, y1, z0, z1, col) => { quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], col); quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col); quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col); };
  // everything so far as one shape, on top of another's if it's given one; and start again
  const take = (more, on) => { const cat = (a, b) => { const o = new Float32Array((a?.length || 0) + b.length); if (a) o.set(a); o.set(b, a?.length || 0); return o; }, q = { positions: cat(on?.positions, P), normals: cat(on?.normals, N), colors: cat(on?.colors, C), color: [1, 1, 1], roughness: .45, doubleSide: true, ...more }; P = []; N = []; C = []; return q; };
  return { tri, quad, box, take };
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

export const kit = ({ carPart, carGlass }) => {
  // ---- the police car: the town's own wagon, white, with blue and white checks along it and POLICE on its doors, bonnet and back, and a light bar on the roof. The markings are plain ones, and it has no badge, number or number plate
  const police = () => { const base = carPart(KINDS.police.car, "#eef1f3"), G = geo(), { tri, quad, box, take } = G, BLUE = lin("#1f3f9b"), BLACK = lin("#16181b"), CLEAR = lin("#dfe6e9");
    const on = (way, s) => { const f = paint(base.positions, way, s); return (a0, a1, b0, b1) => { for (const [a, b, c] of f.lay([[a0, b0], [a1, b0], [a1, b1], [a0, b1]])) { const n = (b[(way + 1) % 3] - a[(way + 1) % 3]) * (c[(way + 2) % 3] - a[(way + 2) % 3]) - (b[(way + 2) % 3] - a[(way + 2) % 3]) * (c[(way + 1) % 3] - a[(way + 1) % 3]); n * s > 0 ? tri(a, b, c, BLUE) : tri(a, c, b, BLUE); } }; };
    // three rows of checks from nose to tail, over the wheels, with POLICE on the doors under them. (Read from in front of each side: its left's back to front, its right's front to back)
    const H = .058, W = .072, Y = .708; for (const s of [-1, 1]) { const side = on(0, s); for (let i = -30; i < 30; i++) for (let j = 0; j < 3; j++) if (!((i + j) & 1)) side(Y + j * H, Y + (j + 1) * H, i * W, (i + 1) * W);
      const px = .0315; for (const [a, b, r, q] of word("POLICE")) { const z = [a, b].map(k => s * (17.5 - k) * px); side(.632 - q * px, .632 - r * px, Math.min(...z), Math.max(...z)); } }
    // over the bonnet, to be read from in front of it, and across the back
    { const over = on(1, 1), behind = on(2, -1); for (const [a, b, r, q] of word("POLICE")) { { const px = .031, lo = 1.3; over((a - 17.5) * px, (b - 17.5) * px, lo + r * px * 1.4, lo + q * px * 1.4); } { const px = .0215; behind((17.5 - b) * px, (17.5 - a) * px, .86 - q * px, .86 - r * px); } }
      // its headlamps in dark surrounds, or they'd not show on white
      for (const s of [-1, 1]) for (const [a, b, c, d, z, col] of [[.3, .725, .705, .822, 2.2, BLACK], [.34, .69, .728, .8, 2.212, CLEAR]]) { const [x0, x1] = [s * a, s * b].sort((x, y) => x - y); quad([x0, c, z], [x1, c, z], [x1, d, z], [x0, d, z], col); } }
    // the light bar, dull while it's off, two small lamps either side of the grille, and a whip aerial
    const lamp = (s, big, hex) => { const c = lin(hex), [a, b] = s > 0 ? [.045 - big, .55 + big] : [-.55 - big, -.045 + big]; box(a, b, 1.645 - big, 1.745 + big, -.25 - big, .01 + big, c); box(s * .24 - .055 - big, s * .24 + .055 + big, .66 - big, .705 + big, 2.17, 2.215 + big, c); };
    box(-.58, .58, 1.59, 1.645, -.27, .03, BLACK); box(-.045, .045, 1.645, 1.735, -.24, 0, CLEAR); lamp(1, 0, "#7a1a1c"); lamp(-1, 0, "#1d2f66"); box(-.006, .006, 1.595, 1.98, -1.42, -1.408, BLACK);
    const body = take({ roughness: base.roughness }, base), flash = (s, hex) => { lamp(s, .013, hex); return take({ unlit: true, roughness: 1 }); };
    return [body, carGlass(KINDS.police.car), flash(1, "#ff2a2a"), flash(-1, "#2f6bff")]; };
  const MAKE = { police }, made = {};
  return { KINDS, parts: k => made[k] ||= MAKE[k](),
    // (its lamps take turns, as the SES truck's do)
    at: (k, M, { lit, now = 0 } = {}) => [M, M, ...[0, 1].map(i => lit && Math.floor(now / 230) % 2 === i ? M : GONE)] };
};
