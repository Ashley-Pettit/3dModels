// Small things that stand in more than one of the places Rod photographed on 26 December 2026, built with inverloch-kit.mjs: the park table with a bench down each side, the timber seat, the
// solar street light, boards you can see between, and trees by the patch. `bits(K)` gives them to a place's own kit.
import { inside, toLine } from "./inverloch-kit.mjs?v=11";

export const bits = K => {
  const { ground, box, beam, rgb } = K, dir = t => [Math.cos(t), Math.sin(t)], spot = (x, z, turn) => { const u = dir(turn), n = [-u[1], u[0]]; return [u, n, (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b]]; };
  // brown planks on black steel legs, two metres long: the ones all along the foreshore
  const table = (x, z, turn, { wood = 0x57474a, leg = 0x212224, l = 2, y } = {}) => { const [u, n, p] = spot(x, z, turn), g = y ?? ground(x, z);
    for (const b of [-.27, 0, .27]) box(p(0, b), u, l, .045, .255, g + .72, wood, 1 + b * .12); for (const a of [-.62, .62]) { box(p(a, 0), u, .12, .59, .16, g + .07, leg); box(p(a, 0), n, .78, .07, .11, g, leg); box(p(a, 0), n, .68, .06, .08, g + .66, leg); } box(p(0, 0), u, 1.12, .06, .09, g + .3, leg);
    for (const s of [-1, 1]) { for (const b of [-.085, .085]) box(p(0, s * .74 + b), u, l, .04, .155, g + .43, wood, .97); for (const a of [-.62, .62]) { box(p(a, s * .74), u, .1, .37, .12, g + .06, leg); box(p(a, s * .74), n, .42, .06, .1, g, leg); } } K.wallIn([p(-l / 2, -.92), p(l / 2, -.92), p(l / 2, .92), p(-l / 2, .92)]); };
  // a heavy timber seat with a back. It faces the way `turn` plus a quarter turn does
  const seat = (x, z, turn, { wood = 0x6b4a42, l = 2.4, back = true, y } = {}) => { const [u, n, p] = spot(x, z, turn), g = y ?? ground(x, z); for (const b of [.02, .24]) box(p(0, b), u, l, .05, .2, g + .4, wood, b ? 1 : .95); for (const a of [-l / 2 + .3, l / 2 - .3]) { box(p(a, .1), u, .12, .4, .42, g - .02, wood, .8); if (back) { const q = p(a, -.16), r = p(a, -.3); beam([q[0], g + .1, q[1]], [r[0], g + .9, r[1]], .055, wood, .82); } } if (back) { const a = p(-l / 2, -.235), b = p(l / 2, -.235); beam([a[0], g + .74, a[1]], [b[0], g + .74, b[1]], .022, wood, 1.02, .1); } K.wallIn([p(-l / 2, -.32), p(l / 2, -.32), p(l / 2, .34), p(-l / 2, .34)]); };
  // a solar street light: a panel tipped to the north on a steel pole, an arm with the light on it going out along `turn`
  const solar = (x, z, turn, { h = 6.4, hex = 0xa3a9ac, box: cupboard = false } = {}) => { const g = ground(x, z), u = dir(turn), q = (a, b, y) => [x + a, g + y, z + b]; K.pole(x, z, g - .3, g + h, .075, hex); beam([x, g + h - .25, z], [x + u[0] * 1.9, g + h + .15, z + u[1] * 1.9], .028, hex); box([x + u[0] * 2.05, z + u[1] * 2.05], u, .62, .06, .22, g + h + .13, 0x3c4144);
    const A = [q(-.62, -.44, h - .1), q(.62, -.44, h - .1), q(.62, .3, h + .72), q(-.62, .3, h + .72)]; K.quad(K.solid, ...A, rgb(0x1f2835)); for (let i = 0; i < 4; i++) beam(A[i], A[(i + 1) % 4], .022, 0xc3c8ca); beam(q(0, 0, h - .1), q(0, -.06, h + .3), .035, hex); if (cupboard) { box([x + u[0] * -.42, z + u[1] * -.42], u, .42, .9, .4, g, 0x9ea4a6); } K.post(x, z, .11); };
  // boards with gaps between, up a wall's frame: from u0 to u1, o out; `h0` the first one's foot, `n` of them, `gap` apart. (Each is one flat piece, seen from both sides)
  const slats = (F, u0, u1, o, h0, n, { wide = .092, gap = .016, hex = 0x472d29, open = 0 } = {}) => { let h = h0; for (let i = 0; i < n; i++) { F.flat(hex, u0, u1, h, h + wide, o, .9 + ((i * 7) % 5) * .045); h += wide + (i < open ? gap * 2.6 : gap); } return h; };
  return { table, seat, solar, slats, dir };
};

// trees over a patch, for tools/inverloch/rods_trees.py to put in the town's own list (town.json): about `every` metres apart, none within `off` of a line in `clear` or inside a ring in `keep`.
// Each: [x, z, tenths of a metre high, kind]. (Always the same ones: the spots are worked out, not random)
export const patch = (ring, { every = 3, high = [40, 58], kind = [2, 2, 2, 0], clear = [], off = 1.9, keep = [], seed = 1 } = {}) => { const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), out = []; let s = seed * 7919 + 17; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let j = 0, z = Math.min(...zs); z < Math.max(...zs); z += every * .87, j++) for (let x = Math.min(...xs) + (j % 2) * every / 2; x < Math.max(...xs); x += every) { const X = Math.round((x + (rnd() - .5) * every * .6) * 4) / 4, Z = Math.round((z + (rnd() - .5) * every * .6) * 4) / 4, h = Math.round(high[0] + (high[1] - high[0]) * rnd()), k = kind[Math.floor(rnd() * kind.length)]; if (inside(ring, X, Z) && !clear.some(l => toLine(l, X, Z) < off) && !keep.some(r => inside(r, X, Z) || toLine([...r, r[0]], X, Z) < off)) out.push([X, Z, h, k]); } return out; };
