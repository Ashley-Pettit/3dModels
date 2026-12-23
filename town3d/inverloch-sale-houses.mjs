// The houses for sale in Inverloch, in a little more detail (Ash, 23 December 2026: "try to render the houses that are for sale in a little more detail").
// The town draws its houses from a list (town.json): a box with a roof, flat windows and a door, and the odd verandah, each put together from the house's own
// number in the list, the same way every time. plan() works that out again, so what's added here fits: brick or weatherboards on the walls, tiles or iron on the
// roof, frames and sills round the windows, curtains, a proper front door, gutters and downpipes, a garage door where a drive runs up to the front, a garden bed.
// It's our own detail, not the real house's: nobody's photos were looked at, and the listing has the real thing. A house someone has modelled by hand is left alone.
// Light on a phone: the walls and roofs of all of them are one part each of four kinds; the rest of a house is only there while you're near it, one made at a time.
// Which houses, where their drives reach and where their letterboxes stand: "houses" in inverloch-sales.json, written by tools/inverloch/sales.py.
export const NEAR = 120, FAR = 160;   // m from you: a house's small things are made inside the first and taken away past the second
export const WALLS = [0xf2efe6, 0xe8dfc8, 0xcfd2d0, 0xa9adab, 0xb8cad6, 0xb4c0a8, 0xd9c9a8, 0x5b6064, 0xa8674e, 0xd8c0a0, 0xe9dfae, 0xfafafa];
export const ROOFS = [0xe4e2d5, 0xbdbfba, 0x888b8a, 0x4b4c46, 0x35363a, 0x6a2a1a, 0x7c8468, 0x364152, 0xb5673f, 0xb1ada3], DOORS = [0x6b4a34, 0x2f4858, 0x8a2f2a, 0xeeeeea, 0x3f5a46];
const BRICK = new Set([1, 6, 8, 9]), UPRIGHT = new Set([7]), TILED = new Set([5, 8, 4, 3]);  // (which colours of wall are brick, or have their boards standing up; which roofs are tiles)
export const prng = i => { let t = i >>> 0; return () => { t = t + 1831565813 >>> 0; let e = t; e = Math.imul(e ^ e >>> 15, e | 1); e ^= e + Math.imul(e ^ e >>> 7, e | 61); return ((e ^ e >>> 14) >>> 0) / 4294967296; }; };

// a house as the model draws it. i: where it is in the list; row: its ten numbers there. Lengths are its own: x along its front, y up from its floor, z out the
// front. The rolls of the dice come in the model's order (its W2, in inverloch-model-v78: tools/test-inverloch-sale-houses.mjs holds the two together)
export function plan(i, row) {
  const [X, Z, W, D, A, , storeys, roof, wc, rc] = row, x = X / 4, z = Z / 4, w = W / 10, d = D / 10, th = A / 10 * Math.PI / 180, hw = w / 2, hd = d / 2, H = storeys === 2 ? 5.5 : 2.85, u = prng(i * 10 * 7919 + 17), wins = [];
  const p = { i, x, z, w, d, th, hw, hd, H, storeys, roof, wc: wc % WALLS.length, rc: rc % ROOFS.length, wins, door: null, verandah: null, balcony: null, chimney: null, solar: false, tank: 0, strip: null };
  if (roof === 2) { p.strip = { a0: -hw + .5, a1: hw - .5, y0: H + .25, y1: H + 1.05 }; u(); }
  const colour = Math.floor(u() * DOORS.length);
  for (let s = 0; s < storeys; s++) { const y0 = s * 2.75 + .85, y1 = y0 + 1.3, nf = Math.max(2, Math.floor(w / 3.2)), slot = s ? -1 : Math.floor(u() * nf);
    for (let k = 0; k < nf; k++) { const a = -hw + (k + .5) / nf * w; if (k === slot) p.door = { a, colour }; else { u(); wins.push({ side: "front", a, h: .85, y0, y1 }); } }
    const nb = Math.max(1, Math.floor(w / 3.8)); for (let k = 0; k < nb; k++) { u(); wins.push({ side: "back", a: hw - (k + .5) / nb * w, h: .75, y0, y1 }); }
    const ns = Math.max(1, Math.floor(d / 4.2)); for (let k = 0; k < ns; k++) { const c = -hd + (k + .5) / ns * d; u(); u(); wins.push({ side: "right", a: -c, h: .7, y0, y1 }, { side: "left", a: c, h: .7, y0, y1 }); } }
  const q = u();
  if (storeys === 1 && q < .36) p.verandah = { half: hw * (.6 + u() * .4), out: 1.9 };
  else if (storeys === 2 && q < .5) { p.balcony = { half: hw * (.55 + u() * .45), out: 2 }; u(); p.balcony.roof = u() < .5; }
  if (u() < .1 && roof <= 1) p.chimney = { x: (u() - .5) * hw, z: (u() - .5) * hd * .6 };
  if (u() < .24 && roof <= 1) { p.solar = true; u(); }
  if (u() < .15) { p.tank = u() < .5 ? -1 : 1; u(); }
  p.top = H + (roof === 0 ? (Math.min(hw, hd) + .5) * .44 : roof === 1 ? Math.min(hw, hd) * .5 : roof === 2 ? 1.4 : .3); return p;
}
// a home for sale that the town had nothing for (Ash, 23 December 2026: yes to "add houses to the 30 or so for sale blocks that don't have one"), from "homes" in the list: a box or
// two put together by the same rules, with its door, garage and balcony where tools/inverloch/sale-homes.json says. Where each came from, and what's a guess, is there and in the README.
// Its parts share a floor, and each knows where the others are (`covered`), so nothing's put on a wall that's inside the house
export function home([name, [ox, oz, deg], parts], k = 0) {
  const a = deg * Math.PI / 180, L = parts.map((q, n) => { const [u, v, w, d, turn = 0] = q.at, th = a + turn * Math.PI / 180, hw = w / 2, hd = d / 2, storeys = q.storeys || 1, H = q.high || (storeys === 2 ? 5.5 : 2.85), wins = [];
    const p = { i: 200000 + k * 10 + n, name, x: ox + u * Math.cos(a) + v * Math.sin(a), z: oz - u * Math.sin(a) + v * Math.cos(a), w, d, th, hw, hd, H, storeys, roof: q.roof, wc: q.wall, rc: q.tile, wins, door: null, verandah: null, chimney: null, tank: 0, solar: !!q.solar, plain: !!q.plain, second: n > 0,
      balcony: q.balcony ? { half: q.balcony[0], out: q.balcony[1], roof: false } : null, garage: q.garage ? { a: q.garage[0], b: q.garage[1] } : null, strip: q.roof === 2 ? { a0: -hw + .5, a1: hw - .5, y0: H + .25, y1: H + 1.05 } : null };
    for (let s = 0; s < storeys && !q.plain; s++) { const y0 = s * 2.75 + .85, y1 = y0 + 1.3, add = (side, h, n, half) => { for (let i = 0; i < n; i++) { const a = -half + (i + .5) / n * half * 2; if (side === "front" && !s && i === q.door) p.door = { a, colour: (k * 3 + 1) % DOORS.length }; else wins.push({ side, a, h, y0, y1 }); } };
      add("front", .85, Math.max(2, Math.floor(w / 3.2)), hw); add("back", .75, Math.max(1, Math.floor(w / 3.8)), hw); add("right", .7, Math.max(1, Math.floor(d / 4.2)), hd); add("left", .7, Math.max(1, Math.floor(d / 4.2)), hd); }
    p.top = H + (q.roof === 0 ? (Math.min(hw, hd) + .5) * .44 : q.roof === 1 ? Math.min(hw, hd) * .5 : q.roof === 2 ? 1.4 : .3); return p; });
  for (const p of L) { const at = place(p); p.covered = (lx, lz, more = .1, over = 0) => { const [x, z] = at(lx, lz); return L.some(q => { if (q === p || q.H < over) return false; const dx = x - q.x, dz = z - q.z, c = Math.cos(q.th), s = Math.sin(q.th); return Math.abs(dx * c - dz * s) < q.hw + more && Math.abs(dx * s + dz * c) < q.hd + more; }); };
    p.wins = p.wins.filter(w => ![-1, 0, 1].some(e => { const f = FACE[w.side](p)(w.a + e * (w.h + .15), 0, .1); return p.covered(f[0], f[2], .1, w.y0 + .3); }) && !(p.garage && w.side === "front" && w.y0 < 2 && w.a + w.h + .16 > p.garage.a && w.a - w.h - .16 < p.garage.b)); }
  return L;
}
// what's along the front of one of its parts, as `runs` in the list: its garage's drive, and wherever another part of the house is
export function front(p) { const R = p.garage ? [[(p.garage.a - .2) * 10, (p.garage.b + .2) * 10, 1]] : []; let from = null; for (let a = -p.hw; a <= p.hw + .21; a += .2) { const c = a <= p.hw && p.covered(a, p.hd + .6, .2); if (c && from == null) from = a; else if (!c && from != null) { R.push([from * 10 - 2, a * 10, 2]); from = null; } } return R; }

export const place = p => { const c = Math.cos(p.th), s = Math.sin(p.th); return (lx, lz) => [p.x + lx * c + lz * s, p.z - lx * s + lz * c]; };
// its walls on the ground, corner by corner as the model lists them
export const outline = p => { const at = place(p); return [[-p.hw, -p.hd], [p.hw, -p.hd], [p.hw, p.hd], [-p.hw, p.hd]].flatMap(q => at(...q)); };
// a point on one of its walls: a along it (to the right of you as you look at it), y up, o out from it
const FACE = { front: p => (a, y, o) => [a, y, p.hd + o], back: p => (a, y, o) => [-a, y, -p.hd - o], right: p => (a, y, o) => [p.hw + o, y, -a], left: p => (a, y, o) => [-p.hw - o, y, a] };

// where a garage door goes: across the front where a drive comes up to it (runs: [from, to, 1 if a drive, 2 if something else is in the way], tenths of a metre
// along the front). It takes in every window it touches whole, and never the front door
export function garage(p, runs) {
  if (p.garage) return p.garage;
  if (p.verandah || !p.door) return null; const D = [p.door.a - .75, p.door.a + .75], front = p.wins.filter(w => w.side === "front" && w.y0 < 2); let best = null;
  for (const [f, t, kind] of runs) { if (kind !== 1) continue; let a = Math.max(f / 10, -p.hw + .35), b = Math.min(t / 10, p.hw - .35); if (a < D[1] && b > D[0]) { if (D[0] - a > b - D[1]) b = D[0]; else a = D[1]; } if (b - a < 2) continue;
    if (b - a < 2.5) { const c = (a + b) / 2; a = c - 1.25; b = c + 1.25; } if (b - a > 5) { const c = (a + b) / 2; a = c - 2.5; b = c + 2.5; }
    for (const w of front) if (w.a - w.h - .16 < b && w.a + w.h + .16 > a) { a = Math.min(a, w.a - w.h - .16); b = Math.max(b, w.a + w.h + .16); }
    if (a < -p.hw + .2 || b > p.hw - .2 || (a < D[1] && b > D[0]) || b - a > 5.6 || b - a < 2.4) continue; if (!best || b - a > best.b - best.a) best = { a, b }; }
  return best;
}
// the stretches of the front with room for a garden: not at the door, on a drive, or where something stands
export function beds(p, runs, G) { const no = [...runs.map(([f, t]) => [f / 10 - .15, t / 10 + .15])]; if (p.door) no.push([p.door.a - 1.05, p.door.a + 1.05]); if (G) no.push([G.a - .3, G.b + .3]); no.sort((a, b) => a[0] - b[0]); const out = []; let from = -p.hw + .25;
  for (const [a, b] of [...no, [p.hw - .25, Infinity]]) { if (a - from >= 1.1) out.push([from, a]); from = Math.max(from, b); } return out; }

const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = h => [lin(h >> 16 & 255), lin(h >> 8 & 255), lin(h & 255)], times = (c, k) => c.map(v => v * k);
const kit = p => { const at = place(p), K = { P: [], C: [], U: [] }, pt = q => { const [x, z] = at(q[0], q[2]); return [x, p.floor + q[1], z]; };
  K.tri = (a, b, c, col, uv) => { K.P.push(...pt(a), ...pt(b), ...pt(c)); K.C.push(...col, ...col, ...col); if (uv) K.U.push(...uv.flat()); };
  K.quad = (a, b, c, d, col, uv) => { K.tri(a, b, c, col, uv && [uv[0], uv[1], uv[2]]); K.tri(a, c, d, col, uv && [uv[0], uv[2], uv[3]]); };
  // a block standing out from a wall, o0 to o1 (its back isn't drawn); skip: the sides to leave off too, of l r t b
  K.on = (side, a0, a1, y0, y1, o0, o1, col, skip = "") => { const f = FACE[side](p); K.quad(f(a0, y0, o1), f(a1, y0, o1), f(a1, y1, o1), f(a0, y1, o1), col);
    if (!skip.includes("r")) K.quad(f(a1, y0, o1), f(a1, y0, o0), f(a1, y1, o0), f(a1, y1, o1), col); if (!skip.includes("l")) K.quad(f(a0, y0, o0), f(a0, y0, o1), f(a0, y1, o1), f(a0, y1, o0), col);
    if (!skip.includes("t")) K.quad(f(a0, y1, o1), f(a1, y1, o1), f(a1, y1, o0), f(a0, y1, o0), col); if (!skip.includes("b")) K.quad(f(a0, y0, o0), f(a1, y0, o0), f(a1, y0, o1), f(a0, y0, o1), col); };
  K.box = (x0, x1, y0, y1, z0, z1, col) => { const v = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; for (let i = 0; i < 4; i++) { const a = v[i], b = v[(i + 1) % 4]; K.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col); } K.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col); K.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col); };
  // a cap along a ridge or a hip, from a to b: two narrow slopes
  K.cap = (a, b, w, up, col) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l * w, sz = dx / l * w, o = (q, k, y) => [q[0] + sx * k, q[1] + y, q[2] + sz * k];
    for (const k of [1, -1]) { const q = [o(a, k, -.015), o(b, k, -.015), o(b, 0, up), o(a, 0, up)]; if (k < 0) q.reverse(); K.quad(...q, col); } };
  return K; };

// the roof's slopes and what goes round its edges, by its kind (0 hipped, 1 gabled, 2 one slope, 3 flat). slope: corners from the eave up, so the rows run level
export function roofOf(p) { const { hw, hd, H } = p, S = [], caps = [], eaves = []; const flip = q => q.map(([x, y, z]) => [z, y, -x]);  // (flip: the same thing for a house that's deeper than it is wide)
  const long = hw >= hd, a = long ? hw : hd, b = long ? hd : hw, put = q => long ? q : flip(q);
  if (p.roof === 0) { const o = .5, A = a + o, B = b + o, r = A - B, y = H + B * .44; S.push([put([[-A, H, B], [A, H, B], [r, y, 0], [-r, y, 0]]), 1], [put([[A, H, -B], [-A, H, -B], [-r, y, 0], [r, y, 0]]), 1], [put([[A, H, B], [A, H, -B], [r, y, 0]]), .9], [put([[-A, H, -B], [-A, H, B], [-r, y, 0]]), .9]);
    if (r > .15) caps.push(put([[-r, y, 0], [r, y, 0]])); for (const s of [1, -1]) for (const t of [1, -1]) caps.push(put([[s * A, H, t * B], [s * r, y, 0]]));
    for (const s of ["front", "back", "left", "right"]) eaves.push({ side: s, half: (s === "front" || s === "back" ? hw : hd) + o, out: o, y: H }); }
  else if (p.roof === 1) { const o = .4, A = a + o, B = b + o, y0 = H - o * .5, y = H + b * .5; S.push([put([[-A, y0, B], [A, y0, B], [A, y, 0], [-A, y, 0]]), 1], [put([[A, y0, -B], [-A, y0, -B], [-A, y, 0], [A, y, 0]]), 1]); caps.push(put([[-A, y, 0], [A, y, 0]]));
    for (const s of long ? ["front", "back"] : ["left", "right"]) eaves.push({ side: s, half: (long ? hw : hd) + o, out: o, y: y0 }); }
  else if (p.roof === 2) { const o = .5, k = 1.1 / p.d, yf = H + 1.35 + o * k, yb = H + .25 - o * k; S.push([[[hw + o, yb, -hd - o], [-hw - o, yb, -hd - o], [-hw - o, yf, hd + o], [hw + o, yf, hd + o]], 1]); eaves.push({ side: "back", half: hw + o, out: o, y: yb }); }
  return { S, caps, eaves }; }

// the lengths of an eave that aren't inside another part of the same house, as high or higher
export function clear(p, e) { if (!p.covered) return [[-e.half, e.half]]; const f = FACE[e.side](p), out = []; let from = null; for (let a = -e.half, n = Math.ceil(e.half * 20), i = 0; i <= n; i++, a = -e.half + e.half * 2 * i / n) { const q = f(a, 0, e.out), c = p.covered(q[0], q[2], .35, p.H - .01); if (!c && from == null) from = a; if ((c || i === n) && from != null) { if (a - from > .3) out.push([from, a]); from = null; } } return out; }

// the plain shape of a home that isn't in the town's own list, as the model draws one: its base, glass, door, balcony, solar and flat roof. (Its walls and slopes are skin()'s)
export function shell(p, ground) {
  const K = kit(p), at = place(p), wall = rgb(WALLS[p.wc]), roof = rgb(ROOFS[p.rc]), glass = rgb(0x30475a), white = rgb(0xf4f3ee), { hw, hd, H } = p, lo = Math.min(...[[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [0, 0]].map(q => ground(...at(...q)))) - p.floor - .3;
  for (const side of ["front", "back", "left", "right"]) { const h = side === "front" || side === "back" ? hw : hd; K.on(side, -h, h, lo, .004, -.02, .01, times(wall, .7), "lrtb"); if (p.roof === 3) K.on(side, -h - .15, h + .15, H, H + .3, 0, .15, times(wall, .92), "lrt"); }
  if (p.roof === 3) K.quad([-hw - .15, H + .3, hd + .15], [hw + .15, H + .3, hd + .15], [hw + .15, H + .3, -hd - .15], [-hw - .15, H + .3, -hd - .15], roof);
  const pane = (side, a0, a1, y0, y1, c) => { const f = FACE[side](p); K.quad(f(a0, y0, .05), f(a1, y0, .05), f(a1, y1, .05), f(a0, y1, .05), c); };
  for (const w of p.wins) pane(w.side, w.a - w.h, w.a + w.h, w.y0, w.y1, glass); if (p.strip) pane("front", p.strip.a0, p.strip.a1, p.strip.y0, p.strip.y1, glass); if (p.door) pane("front", p.door.a - .5, p.door.a + .5, 0, 2.1, rgb(DOORS[p.door.colour]));
  if (p.balcony) { const { half: v, out: T } = p.balcony, slab = rgb(0xb9b7b0), rail = rgb(0x9fc0cc), foot = Math.min(...[-v, v].map(x => ground(...at(x, hd + T)) - p.floor)) - .1; K.box(-v, v, 2.62, 2.78, hd + .03, hd + T, slab); K.quad([-v, 2.79, hd + T - .06], [v, 2.79, hd + T - .06], [v, 2.79, hd + .13], [-v, 2.79, hd + .13], rgb(0x8b6f52));
    K.box(-v, v, 2.8, 3.75, hd + T - .05, hd + T - .012, rail); for (const s of [-1, 1]) { K.box(Math.min(s * v, s * (v - .04)) + (s < 0 ? .012 : -.012), Math.max(s * v, s * (v - .04)) + (s < 0 ? .012 : -.012), 2.8, 3.75, hd + .13, hd + T - .07, rail); K.box(s * (v - .1) - .08, s * (v - .1) + .08, foot, 2.61, hd + T - .2, hd + T - .04, white); } }
  if (p.solar) { const { S } = roofOf(p), n = S.slice(0, 2).map(([q]) => { const [, z0] = at(q[0][0], q[0][2]), [, z1] = at(q[2][0], q[2][2]); return z0 - z1; }), [q] = S[n[0] < n[1] ? 0 : 1], mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t), on = (s, t) => { const c = mix(mix(q[0], q[1], s), mix(q[3], q[2], s), t); c[1] += .13; return c; }; K.quad(on(.3, .25), on(.7, .25), on(.7, .72), on(.3, .72), rgb(0x1c2b4a)); }  // (on the side that looks more to the north)
  return K;
}
// paving on the ground, between its drive and its garage: four corners each
export function paving(quads, ground, colour = 0xaca494) { const P = [], C = [], c = rgb(colour); for (const q of quads) { const L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.max(1, Math.ceil(Math.max(L(q[0], q[1]), L(q[3], q[2])) / .8)), m = Math.max(1, Math.ceil(Math.max(L(q[0], q[3]), L(q[1], q[2])) / .8));
    const at = (i, j) => { const s = i / n, t = j / m, x = (q[0][0] * (1 - s) + q[1][0] * s) * (1 - t) + (q[3][0] * (1 - s) + q[2][0] * s) * t, z = (q[0][1] * (1 - s) + q[1][1] * s) * (1 - t) + (q[3][1] * (1 - s) + q[2][1] * s) * t; return [x, ground(x, z) + .035, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; if ((v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]) < 0) v.reverse(); P.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]); for (let k = 0; k < 6; k++) C.push(...c); } } return { P, C }; }

// brick, boards, tiles or iron on its walls and roof: into[kind] gets the flat pieces of each. They stand 2.5 cm off the wall and 3 cm off the roof
const PER = { brick: [.96, 1.032], boards: [1.2, 1.2], tiles: [1.28, 1.28], iron: [1.6, 1.6] };
export function skin(p, into) {
  const wall = rgb(WALLS[p.wc]), kind = BRICK.has(p.wc) ? "brick" : "boards", stand = UPRIGHT.has(p.wc), o = .025, uv = ([a, y]) => stand ? [y / 1.2, a / 1.2] : [a / PER[kind][0], y / PER[kind][1]]; let k = kit(p);
  const poly = (side, pts) => { const f = FACE[side](p), q = pts.map(([a, y]) => f(a, y, o)); for (let i = 1; i + 1 < pts.length; i++) k.tri(q[0], q[i], q[i + 1], wall, [uv(pts[0]), uv(pts[i]), uv(pts[i + 1])]); };
  const { hw, hd, H } = p;
  for (const side of ["front", "back", "left", "right"]) { const h = (side === "front" || side === "back" ? hw : hd), e = h + o; let top = [[e, H], [-e, H]];
    if (p.roof === 2) top = side === "front" ? [[e, H + 1.33], [-e, H + 1.33]] : side === "back" ? [[e, H + .23], [-e, H + .23]] : side === "right" ? [[e, H + .23], [-e, H + 1.33]] : [[e, H + 1.33], [-e, H + .23]];
    if (p.roof === 1 && ((hw >= hd) === (side === "left" || side === "right"))) top = [[h, H - .01], [0, H + h * .5 - .02], [-h, H - .01]];
    poly(side, [[-e, 0], [e, 0], ...top]); }
  into[kind].push(k); if (p.roof === 3) return;
  k = kit(p); const on = TILED.has(p.rc) ? "tiles" : "iron", c = rgb(ROOFS[p.rc]);
  for (const [q, dim] of roofOf(p).S) { const [a, b] = q, l = Math.hypot(b[0] - a[0], b[2] - a[2]), e = [(b[0] - a[0]) / l, 0, (b[2] - a[2]) / l], up = q[2], v0 = [up[0] - a[0], up[1] - a[1], up[2] - a[2]], along = v0[0] * e[0] + v0[2] * e[2], s = [v0[0] - along * e[0], v0[1], v0[2] - along * e[2]], sl = Math.hypot(...s), sv = s.map(t => t / sl);
    const n = [e[1] * sv[2] - e[2] * sv[1], e[2] * sv[0] - e[0] * sv[2], e[0] * sv[1] - e[1] * sv[0]], pts = q.map(t => t.map((v, i) => v + n[i] * .03)), U = q.map(t => { const r = [t[0] - a[0], t[1] - a[1], t[2] - a[2]]; return [(r[0] * e[0] + r[2] * e[2]) / PER[on][0], (r[0] * sv[0] + r[1] * sv[1] + r[2] * sv[2]) / PER[on][1]]; });
    for (let i = 1; i + 1 < pts.length; i++) if (Math.hypot(...pts[i].map((v, j) => v - pts[i + 1][j])) > .01) k.tri(pts[0], pts[i], pts[i + 1], times(c, dim), [U[0], U[i], U[i + 1]]); }
  into[on].push(k);
}

// everything else about it. ground(x, z): how high the town's ground is there
export function dress(p, runs, box, ground, signs = []) {
  const K = kit(p), r = prng(p.i * 104729 + 7), at = place(p), wall = rgb(WALLS[p.wc]), roofC = rgb(ROOFS[p.rc]), white = rgb(0xf4f3ee), dark = rgb(0x5f5d5a), brick = BRICK.has(p.wc), { hw, hd, H } = p;
  const trim = rgb([0xf4f3ee, 0xf4f3ee, 0xe9e4d6, 0x6b6865][Math.floor(r() * 4)]), gutter = r() < .5 ? times(roofC, 1.12) : white, low = (lx, lz) => ground(...at(lx, lz)) - p.floor, G = garage(p, runs), taken = w => G && w.side === "front" && w.y0 < 2 && w.a + w.h > G.a && w.a - w.h < G.b;
  const curtains = rgb([0xf0ebdf, 0xe4ddd0, 0xd8dcdc, 0xe9e2cc][Math.floor(r() * 4)]), sill = brick ? times(wall, .82) : trim;

  // the windows: a frame that stands out past the glass, a sill, a bar down the middle, and curtains, a blind or neither just in front of the glass
  for (const w of p.wins) { if (taken(w)) continue; const { side, a, h, y0, y1 } = w, l = a - h, R = a + h, f = FACE[side](p);
    K.on(side, l - .07, l + .015, y0, y1, 0, .11, trim, "tb"); K.on(side, R - .015, R + .07, y0, y1, 0, .11, trim, "tb"); K.on(side, l - .07, R + .07, y1 - .015, y1 + .075, 0, .12, trim); K.on(side, l - .13, R + .13, y0 - .09, y0 + .015, 0, .17, sill); K.on(side, a - .025, a + .025, y0 + .015, y1 - .015, .05, .095, trim, "tb");
    const c = r(), q = (a0, a1, b0, b1) => K.quad(f(a0, b0, .072), f(a1, b0, .072), f(a1, b1, .072), f(a0, b1, .072), curtains);
    if (c < .45) { const n = h * .34; q(l + .015, l + n, y0 + .015, y1 - .015); q(R - n, R - .015, y0 + .015, y1 - .015); } else if (c < .7) { const n = y1 - (y1 - y0) * (.25 + r() * .35); q(l + .015, a - .025, n, y1 - .015); q(a + .025, R - .015, n, y1 - .015); } }
  if (p.strip) { const { a0, a1, y0, y1 } = p.strip, n = Math.max(2, Math.round((a1 - a0) / 1.3)); K.on("front", a0 - .06, a1 + .06, y1 - .015, y1 + .06, 0, .1, trim); K.on("front", a0 - .06, a1 + .06, y0 - .06, y0 + .015, 0, .12, trim); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; K.on("front", a - .03, a + .03, y0 + .015, y1 - .015, .05, .09, trim, "tb"); } }

  // the front door: a frame, a panel of glass, a handle, a light beside it, a step and mat, and a small roof over it if nothing else is
  if (p.door) { const { a, colour } = p.door, c = rgb(DOORS[colour]), f = FACE.front(p), l = a - .5, R = a + .5, up = p.verandah ? .02 : -.02, face = (a0, a1, y0, y1, o, col) => K.quad(f(a0, y0, o), f(a1, y0, o), f(a1, y1, o), f(a0, y1, o), col);
    K.on("front", l - .09, l + .01, 0, 2.1, 0, .12, trim, "tb"); K.on("front", R - .01, R + .09, 0, 2.1, 0, .12, trim, "tb"); K.on("front", l - .09, R + .09, 2.09, 2.19, 0, .13, trim);
    const s = r(); if (s < .4) { face(l + .14, R - .14, 1.15, 1.9, .075, rgb(0x8fa3a6)); face(l + .14, a - .04, .2, .95, .075, times(c, .78)); face(a + .04, R - .14, .2, .95, .075, times(c, .78)); } else if (s < .7) for (let i = 0; i < 4; i++) face(l + .2, R - .2, .3 + i * .42, .52 + i * .42, .075, rgb(0x8fa3a6)); else for (const [x0, x1] of [[l + .13, a - .05], [a + .05, R - .13]]) for (const [b0, b1] of [[.2, .95], [1.1, 1.9]]) face(x0, x1, b0, b1, .075, times(c, .78));
    K.on("front", R - .13, R - .07, .95, 1.15, .05, .12, rgb(0xc9c5bb)); K.on("front", R + .22, R + .36, 1.75, 1.98, .025, .17, rgb(0xefe6c8));
    const out = p.verandah ? p.verandah.out : 0, foot = Math.min(low(a - .8, hd + out + .9), low(a + .8, hd + out + .9), low(a, hd + out + .4), 0) - .25;
    if (p.verandah) K.box(a - .7, a + .7, foot, -.17, hd + out, hd + out + .4, rgb(0x9b7d5e)); else { K.box(a - .85, a + .85, foot, up, hd + .03, hd + 1.05, rgb(0xb7b2a8)); K.quad([a - .4, up + .02, hd + .75], [a + .4, up + .02, hd + .75], [a + .4, up + .02, hd + .25], [a - .4, up + .02, hd + .25], rgb(0x7a6a55)); }
    if (!p.verandah && !p.balcony) { const z0 = hd + .025, z1 = hd + 1.05, A = a - 1, B = a + 1, c2 = times(roofC, .95), T = 2.52, E = 2.3, th = .09; K.quad([A, E, z1], [B, E, z1], [B, T, z0], [A, T, z0], c2); K.quad([A, T - th, z0], [B, T - th, z0], [B, E - th, z1], [A, E - th, z1], white); K.quad([A, E - th, z1], [B, E - th, z1], [B, E, z1], [A, E, z1], gutter);
      K.quad([B, E - th, z1], [B, T - th, z0], [B, T, z0], [B, E, z1], gutter); K.quad([A, T - th, z0], [A, E - th, z1], [A, E, z1], [A, T, z0], gutter); for (const x of [A + .12, B - .12]) { K.quad([x, 1.85, z0], [x, E - th, z1 - .15], [x, E - th + .03, z1 - .05], [x, 1.95, z0], trim); K.quad([x, 1.95, z0], [x, E - th + .03, z1 - .05], [x, E - th, z1 - .15], [x, 1.85, z0], trim); } } }

  // the garage door: ribbed, in its own frame, over the windows that were there
  if (G) { const c = rgb([0xe6e2d8, 0xcfcac0, 0x7a7774, 0xb9b2a4][Math.floor(r() * 4)]), f = FACE.front(p), foot = Math.min(low(G.a, hd + .2), low(G.b, hd + .2), 0) - .05, n = 6, y = i => .02 + (2.24 - .02) * i / n; K.on("front", G.a, G.b, foot, 2.24, 0, .1, c, "b"); for (let i = 1; i < n; i++) K.quad(f(G.a + .03, y(i) - .015, .12), f(G.b - .03, y(i) - .015, .12), f(G.b - .03, y(i) + .015, .12), f(G.a + .03, y(i) + .015, .12), times(c, .72));
    K.on("front", G.a - .1, G.a, foot, 2.24, 0, .14, trim, "tb"); K.on("front", G.b, G.b + .1, foot, 2.24, 0, .14, trim, "tb"); K.on("front", G.a - .1, G.b + .1, 2.24, 2.38, 0, .15, trim); }

  // the edge of the roof: a board and a gutter along each eave, boards up the ends of a gable, the underside, caps along the ridges, and pipes down to the ground
  const { caps, eaves, S } = roofOf(p);
  for (const e of eaves) for (const [l, r] of clear(p, e)) { K.on(e.side, l, r, e.y - .17, e.y - .005, e.out - .06, e.out - .02, white, "tb"); K.on(e.side, l - .02, r + .02, e.y - .1, e.y + .025, e.out - .02, e.out + .1, gutter); }
  if (p.roof === 0) for (const e of eaves) { const f = FACE[e.side](p), y = H - .06, w = e.half - .5; K.quad(f(-w, y, .03), f(w, y, .03), f(e.half - .02, y, .46), f(-e.half + .02, y, .46), times(white, .9)); }
  else for (const [q] of S) K.quad(...[...q].reverse().map(([x, y, z]) => [x, y - .045, z]), times(white, .85));
  const rake = (a, b, col) => { const dx = b[0] - a[0], dz = b[2] - a[2]; for (const s of [0, 1]) { const q = [[a[0], a[1] - .2, a[2]], [b[0], b[1] - .2, b[2]], [b[0], b[1] + .035, b[2]], [a[0], a[1] + .035, a[2]]]; if (s) q.reverse(); K.quad(...q, col); } };
  if (p.roof === 1) for (const [q] of S) { const k = .012, g = (a, b) => { const o = hw >= hd ? [Math.sign(a[0]) * k, 0, 0] : [0, 0, Math.sign(a[2]) * k]; rake(a.map((v, i) => v + o[i]), b.map((v, i) => v + o[i]), white); }; g(q[1], q[2]); g(q[0], q[3]); }
  if (p.roof === 2) { const [q] = S[0], g = (a, b) => rake([a[0] + Math.sign(a[0]) * .012, a[1], a[2]], [b[0] + Math.sign(b[0]) * .012, b[1], b[2]], white); g(q[0], q[3]); g(q[1], q[2]); K.quad([-hw - .5, q[2][1] - .2, hd + .512], [hw + .5, q[2][1] - .2, hd + .512], [hw + .5, q[2][1] + .035, hd + .512], [-hw - .5, q[2][1] + .035, hd + .512], white); }
  if (p.roof === 3) for (const side of ["front", "back", "left", "right"]) K.on(side, -(side === "front" || side === "back" ? hw : hd) - .21, (side === "front" || side === "back" ? hw : hd) + .21, H + .22, H + .335, .1, .21, dark);
  for (const [a, b] of caps) K.cap([a[0], a[1] + .045, a[2]], [b[0], b[1] + .045, b[2]], .13, .055, times(roofC, 1.1));
  const drop = p.roof === 1 ? .4 : .5, top = eaves[0] ? eaves[0].y - .1 : H + .1;
  for (const s of [1, -1]) for (const t of p.roof === 2 ? [-1] : [1, -1]) { const side = s > 0 ? "right" : "left", a = (s > 0 ? -1 : 1) * t * (hd - .2), foot = low(s * (hw + .1), t * (hd - .2)) - .05; if ((p.tank === s && t < 0) || p.covered?.(s * (hw + .1), t * (hd - .2), .3)) continue; K.on(side, a - .04, a + .04, foot, top - .19, .03, .11, gutter, "tb"); if (p.roof === 0 || (p.roof === 1 && hw < hd)) { K.on(side, a - .04, a + .04, top - .19, top - .11, .03, drop + .08, gutter); K.on(side, a - .04, a + .04, top - .11, top + .02, drop, drop + .08, gutter, "tb"); } }
  if (p.storeys === 2) for (const side of p.balcony ? ["back", "left", "right"] : ["front", "back", "left", "right"]) { if (p.covered && (side === "left" || side === "right") && [-1, 0, 1].some(t => p.covered((side === "left" ? -1 : 1) * hw, t * hd * .9, .2, 2.7))) continue; const h = (side === "front" || side === "back" ? hw : hd) + .05; K.on(side, -h, h, 2.72, 2.84, 0, .05, times(wall, .86)); }
  if (p.chimney) { const { x, z } = p.chimney, y = p.top + .55; K.box(x - .4, x + .4, y + .012, y + .12, z - .4, z + .4, times(rgb(0x9a5f48), .8)); K.box(x - .13, x + .13, y + .12, y + .4, z - .13, z + .13, rgb(0xb5673f)); }
  if (p.verandah) { const { half, out } = p.verandah, z = hd + out + .2; K.box(-half - .22, half + .22, 2.19, 2.31, z + .01, z + .11, gutter); K.box(-half, half, 2.17, 2.29, hd + out - .13, hd + out - .03, white); }

  // round the sides: an air conditioner, the meter box, and on some an aerial
  if (!p.plain && !p.second) { const blocked = q => !!p.covered?.((q === "left" ? -1 : 1) * (hw + .3), -(hd - .85), .6), s = blocked("left") ? "right" : blocked("right") || p.tank === 1 ? "left" : r() < .5 && p.tank !== -1 ? "left" : "right", a = (s === "left" ? -1 : 1) * (hd - .85), g = low((s === "left" ? -1 : 1) * (hw + .4), -(hd - .85)), f = FACE[s](p), c = rgb(0xdcdcd6); K.on(s, a - .42, a + .42, g + .06, g + .68, .12, .45, c); const m = [a - .1, g + .37], ring = k => { const t = k / 8 * Math.PI * 2; return f(m[0] + Math.cos(t) * .24, m[1] + Math.sin(t) * .24, .47); }; for (let k = 0; k < 8; k++) K.tri(f(...m, .47), ring(k), ring(k + 1), rgb(0x8b8d8b));
    const o = s === "left" ? "right" : "left", b = (o === "left" ? 1 : -1) * (hd - .75); if (!p.covered?.((o === "left" ? -1 : 1) * (hw + .1), hd - .75, .4)) K.on(o, b - .24, b + .24, .95, 1.6, .02, .17, times(wall, .9)); }
  if (r() < .5 && p.roof <= 1 && !p.plain && !p.second) { const [x, , z] = caps[0][0].map((v, i) => v * .55 + caps[0][1][i] * .45), y = p.roof === 0 && Math.abs(hw - hd) < .15 ? p.top : caps[0][0][1], c = rgb(0xb4b6b4); K.box(x - .02, x + .02, y - .1, y + 1.5, z - .02, z + .02, c); K.box(x - .5, x + .5, y + 1.4, y + 1.425, z - .012, z + .012, c); for (let i = 0; i < 5; i++) { const q = x - .44 + i * .22, h = .34 - i * .04; K.box(q - .01, q + .01, y + 1.425, y + 1.445, z - h, z + h, c); } }

  // a garden bed along the front, and the letterbox by the street
  const bz = hd + (p.verandah ? p.verandah.out + .3 : .06), greens = [0x5f7d3c, 0x4f6f3a, 0x7c9150, 0x6d8a5a, 0x86955f], blooms = [0xd9678f, 0xf0e9d8, 0xe0b23c, 0x9a7fc0];
  for (const [f, t] of p.plain ? [] : beds(p, runs, G)) { const n = Math.max(1, Math.round((t - f) / 1.2)), mulch = rgb(0x6d5140), X = i => f + (t - f) * i / n, y = (x, z) => low(x, z) + .07; const kerb = rgb(0xa9a294);
    for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1); K.quad([a, y(a, bz + .8), bz + .8], [b, y(b, bz + .8), bz + .8], [b, y(b, bz), bz], [a, y(a, bz), bz], mulch); K.quad([a, y(a, bz + .88) - .3, bz + .88], [b, y(b, bz + .88) - .3, bz + .88], [b, y(b, bz + .88) + .05, bz + .88], [a, y(a, bz + .88) + .05, bz + .88], kerb); K.quad([a, y(a, bz + .88) + .05, bz + .88], [b, y(b, bz + .88) + .05, bz + .88], [b, y(b, bz + .8) + .05, bz + .8], [a, y(a, bz + .8) + .05, bz + .8], kerb); }
    for (let x = f + .4; x < t - .3; x += .75 + r() * .5) { const z = bz + .34 + r() * .16; if (signs.some(q => { const [wx, wz] = at(x, z); return Math.hypot(wx - q.x, wz - q.z) < 1.5; })) continue; const R = .26 + r() * .16, h = .34 + r() * .34, c = times(rgb(greens[Math.floor(r() * greens.length)]), .9 + r() * .25), y0 = y(x, z) - .03, q = r(), pt = (k, m, u) => { const t2 = (k + (m & 1) * .5) / 6 * Math.PI * 2; return [x + Math.cos(t2) * R * u, y0 + h * [0, .55, .9][m], z + Math.sin(t2) * R * u]; };
      for (let k = 0; k < 6; k++) { K.quad(pt(k + 1, 0, .8), pt(k, 0, .8), pt(k, 1, 1), pt(k + 1, 1, 1), c); K.tri(pt(k + 1, 1, 1), pt(k, 1, 1), [x, y0 + h, z], times(c, 1.12)); if (q < .4 && k % 2) { const b = pt(k, 1, .86), s = .035, e = rgb(blooms[Math.floor(q * 10)]); b[1] += h * .22; K.box(b[0] - s, b[0] + s, b[1], b[1] + .06, b[2] - s, b[2] + s, e); } } } }
  if (box) { const [bx, bzz, yaw] = box, g = ground(bx, bzz), k2 = kit({ x: bx, z: bzz, th: yaw, floor: g, hw: 0, hd: 0 }), pier = r() < .55, b = brick ? wall : pier ? times(wall, .92) : rgb(0x8b7355);
    if (pier) { k2.box(-.2, .2, -.25, 1.02, -.2, .2, b); k2.box(-.25, .25, 1.022, 1.1, -.25, .25, rgb(0xb7b2a8)); k2.quad([-.13, .72, .22], [.13, .72, .22], [.13, .78, .22], [-.13, .78, .22], rgb(0x4a4745)); }
    else { k2.box(-.045, .045, -.25, .9, -.045, .045, b); k2.box(-.15, .15, .902, 1.16, -.21, .21, white); k2.quad([-.1, 1.06, .23], [.1, 1.06, .23], [.1, 1.1, .23], [-.1, 1.1, .23], rgb(0x4a4745)); }
    for (const v of k2.P) K.P.push(v); for (const v of k2.C) K.C.push(v); }
  return { positions: Float32Array.from(K.P), colors: Float32Array.from(K.C) };
}

// the four patterns, as light and dark only: the colour is the house's own. mean: how light each is on the whole, so a wall is no darker with one than without
export function pattern(kind, make = () => document.createElement("canvas")) {
  const c = make(); c.width = c.height = 256; const g = c.getContext("2d", { willReadFrequently: true }), r = prng(41), grey = v => `rgb(${v},${v},${v})`; g.fillStyle = grey(236); g.fillRect(0, 0, 256, 256);
  if (kind === "brick") for (let j = 0; j < 12; j++) for (let i = -1; i < 4; i++) { const y = j * 256 / 12, x = i * 64 + (j % 2) * 32; g.fillStyle = grey(196 + Math.floor(prng(((i + 4) % 4) * 31 + j * 7 + 3)() * 44)); g.fillRect(x + 1.5, y + 1.5, 61, 256 / 12 - 3); }
  else if (kind === "boards") for (let j = 0; j < 8; j++) { const y = j * 32, q = g.createLinearGradient(0, y, 0, y + 32); q.addColorStop(0, grey(150)); q.addColorStop(.1, grey(214)); q.addColorStop(.22, grey(236)); q.addColorStop(1, grey(250)); g.fillStyle = q; g.fillRect(0, y, 256, 32); }
  else if (kind === "tiles") for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64, y = j * 64, q = g.createLinearGradient(x, 0, x + 64, 0); q.addColorStop(0, grey(178)); q.addColorStop(.25, grey(228)); q.addColorStop(.6, grey(246)); q.addColorStop(1, grey(196)); g.fillStyle = q; g.fillRect(x, y, 64, 64); g.fillStyle = "rgba(0,0,0,.34)"; g.fillRect(x, y + 58, 64, 6); if (r() < .4) { g.fillStyle = "rgba(0,0,0,.07)"; g.fillRect(x, y, 64, 58); } }
  else for (let i = 0; i < 8; i++) { const x = i * 32, q = g.createLinearGradient(x, 0, x + 32, 0); q.addColorStop(0, grey(238)); q.addColorStop(.6, grey(238)); q.addColorStop(.72, grey(188)); q.addColorStop(.84, grey(252)); q.addColorStop(1, grey(238)); g.fillStyle = q; g.fillRect(x, 0, 32, 256); }
  const px = g.getImageData(0, 0, 256, 256).data; let sum = 0; for (let i = 0; i < px.length; i += 4) sum += lin(px[i]); return { canvas: c, mean: sum / (px.length / 4) };
}

export function installSaleHouses(T, m, file, { eye, signs = [] }) {
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], P = { list: [], left: [], dead: false }, drawn = m.buildingBlockers?.()?.polygons || [];
  // only the ones the model has really drawn (someone may have modelled one by hand since): their walls are in its own list
  for (const [i, row, runs, box] of file.houses || []) { const p = plan(i, row), o = outline(p); if (!drawn.some(q => q.length === 8 && Math.abs(q[0] - o[0]) < .05 && Math.abs(q[1] - o[1]) < .05 && Math.abs(q[4] - o[4]) < .05 && Math.abs(q[5] - o[5]) < .05)) { P.left.push(i); continue; } p.floor = m.groundAt(p.x, p.z) + .05; P.list.push({ p, runs, box, part: null }); }
  // the homes the town had nothing for: their plain shapes and paving are one part that's always there, their walls are solid, and the rest comes and goes with the others
  const ground = (x, z) => m.groundAt(x, z), solid = { P: [], C: [] }, take = k => { for (const v of k.P) solid.P.push(v); for (const v of k.C) solid.C.push(v); };
  (file.homes || []).forEach((h, k) => { const parts = home(h, k), floor = ground(parts[0].x, parts[0].z) + .05; parts.forEach((p, n) => { p.floor = floor; take(shell(p, ground)); const o = outline(p); T.invStatic?.polygon([0, 1, 2, 3].map(i => [o[i * 2], o[i * 2 + 1]])); P.list.push({ p, runs: front(p), box: n ? 0 : h[4], part: null }); }); if (h[3].length) take(paving(h[3], ground)); });
  if (solid.P.length) m.addParts([{ positions: Float32Array.from(solid.P), colors: Float32Array.from(solid.C), roughness: .85, matrix: I4, styled: true }]);
  const into = { brick: [], boards: [], tiles: [], iron: [] }; for (const h of P.list) skin(h.p, into);
  const flat = (L, key, n, k = 1) => { const out = new Float32Array(n); let i = 0; for (const q of L) for (const v of q[key]) out[i++] = v * k; return out; };
  const parts = Object.entries(into).filter(([, L]) => L.length).map(([kind, L]) => { const { canvas, mean } = pattern(kind), n = L.reduce((s, q) => s + q.P.length, 0); return { positions: flat(L, "P", n), colors: flat(L, "C", n, 1 / mean), uvs: flat(L, "U", n / 3 * 2), map: canvas, roughness: .9, matrix: I4 }; }); if (parts.length) m.addParts(parts);
  let last = 0; const far = h => { const e = eye(); return e ? Math.hypot(e.x - h.p.x, e.y - h.p.floor, e.z - h.p.z) : Infinity; };
  P.make = h => { h.part ||= m.addParts([{ ...dress(h.p, h.runs, h.box, (x, z) => m.groundAt(x, z), signs), roughness: .85, matrix: I4 }]); return h; };
  P.frame = () => { const t = performance.now(); if (P.dead || t - last < 300) return; last = t; let next = null, near = NEAR; for (const h of P.list) { const d = far(h); if (h.part) { if (d > FAR) { h.part.remove(); h.part = null; } } else if (d < near) { near = d; next = h; } } if (next) P.make(next); };
  P.dispose = () => { P.dead = true; for (const h of P.list) h.part = null; };
  return P;
}
