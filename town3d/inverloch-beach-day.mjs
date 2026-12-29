// A day at Inverloch's surf beach, on the sand in front of the surf club (Ash, 29 December 2026: "add a bit more detail to the inverloch surf beach, like
// realistic umbrellas, moving surf flag (if close), people lying in sand, people wearing beach gear ... some towels in the sand").
//
// Who's there and what they've brought is made up: nobody in particular, and no brands. The patrol's flags, tent and boards were the model's own, and it
// leaves them out when this is here (globalThis.anOwnBeach, tools/lidar/model_lidar.py). The surf club's buggy that's parked by the tent is in app.html's
// TOWN_RIDES with the others.
//
// Everything's built once, behind the loading screen, as four pieces: what stands up (umbrellas, shades, poles), what's low on the sand, the two flags'
// cloth, and the umbrellas' shade on the sand, which is only there while the town has no shadows of its own (Low). In play `frame` picks which are near enough to draw and, within FLUTTER metres, moves the cloth. No listener, timer, fetch or picture.
// Nothing here stops you walking.

const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, C = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => lin(v / 255));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a, b, t) => add(a, sub(b, a), t);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647, TAU = Math.PI * 2;

export const MID = [-2436, 1130], SEEN = { tall: 420, low: 170 }, FLUTTER = 70;                 // how far off each piece is drawn, and how near you are when the flags move
export const LANE = [-2457, -2449];                                                          // the way down from the club's track to the water: kept clear, to drive the buggy and walk
export const BUGGY = [-2425, 1135.5];                                                        // the surf club's green one, by the patrol's tent (app.html, TOWN_RIDES)
export const FLAGS = [[-2470, 1156.5], [-2414, 1155]], POLE = 3, CLOTH = [1.2, .86], WIND = unit([.93, 0, -.37]);  // the patrol flags' poles, and which way the cloth streams

const RED = 0xd42a20, YELLOW = 0xf6c51b, WHITE = 0xf4f2ea, NAVY = 0x20365c, BLUE = 0x2f78b7, TEAL = 0x2a9c97, GREEN = 0x3f8a55, CORAL = 0xe8735a, PINK = 0xdc7fa2, SKY = 0x8fc4de, BLACK = 0x23262b, STEEL = 0xc9ccd0, SAND = 0xb79f78, WOOD = 0xb08a5c;
const SKIN = [0xf0c4a0, 0xdca47c, 0xbf8259, 0x8f5b3b, 0xe8b48e], HAIR = [0x3a2618, 0x6a4526, 0xc79b57, 0x1f1a18, 0x8d8a86, 0x8e4a24];

// ---------- shapes ----------
// Local x and y are across and up, z is the way a thing faces: turn 0 looks south, out to sea. Heights are over the sand: under each corner (`drape`), or
// under where it stands
export class Kit {
  constructor(ground, small) { this.ground = ground; this.small = small; this.pos = []; this.nor = []; this.col = []; this.idx = []; }
  at(x, z, turn = 0, { drape = true, lean = 0, way = 0, size = 1, flip = false } = {}) {
    this.x = x; this.z = z; this.s = Math.sin(turn); this.c = Math.cos(turn); this.drape = drape; this.y0 = this.ground(x, z); this.size = size; this.flip = flip;
    this.lean = lean ? { c: Math.cos(lean), s: Math.sin(lean), a: [Math.cos(way), 0, -Math.sin(way)] } : null; return this;                                    // (leant over towards `way`, by the same angle as a turn)
  }
  turned(p) { let [x, y, z] = p; if (this.flip) x = -x; const L = this.lean; if (L) { const v = [x, y, z], k = dot(L.a, v) * (1 - L.c), q = cross(L.a, v); [x, y, z] = [0, 1, 2].map(i => v[i] * L.c + q[i] * L.s + L.a[i] * k); } return [x * this.c + z * this.s, y, z * this.c - x * this.s]; }
  put(p, n, c) { const q = this.turned(p).map(v => v * this.size), x = this.x + q[0], z = this.z + q[2]; this.pos.push(x, (this.drape ? this.ground(x, z) : this.y0) + q[1], z); this.nor.push(...this.turned(n)); this.col.push(...c); return this.pos.length / 3 - 1; }
  tri(a, b, c) { this.flip ? this.idx.push(a, c, b) : this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  flat(a, b, c, d, col) { const n = unit(cross(sub(b, a), sub(d, a))); this.quad(...[a, b, c, d].map(p => this.put(p, n, col))); }
  // a box from one corner to the other, open underneath
  box(x0, y0, z0, x1, y1, z1, col, top = col) {
    this.flat([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top); this.flat([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); this.flat([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col);
    this.flat([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); this.flat([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col);
  }
  // round things along a line of [x, y, z, half as wide, half as deep]: arms, legs, bodies, poles, surfboards. `col` is one colour or one for each stretch
  tube(line, col, { n = this.small ? 5 : 7, side = [1, 0, 0], ends = 3 } = {}) {
    const many = Array.isArray(col[0]), last = line.length - 1, rings = line.map((p, i) => { const t = unit(sub(line[Math.min(last, i + 1)], line[Math.max(0, i - 1)])); let s = add(side, t, -dot(side, t)); if (Math.hypot(...s) < .05) s = cross(t, [t[1], t[2], t[0]]); s = unit(s); return { p, t, s, f: cross(t, s), a: p[3], b: p[4] ?? p[3] }; });
    const spot = (r, k) => { const c = Math.cos(k / n * TAU), s = Math.sin(k / n * TAU); return [add(add(r.p, r.s, r.a * c), r.f, r.b * s), unit(add(r.s.map(v => v * c / r.a), r.f, s / r.b))]; };
    const ring = (r, c, tilt = 0) => Array.from({ length: n }, (_, k) => { const [p, m] = spot(r, k); return this.put(p, tilt ? unit(add(m, r.t, tilt)) : m, c); });
    let low = null, was = null; for (let i = 0; i < last; i++) { const c = many ? col[Math.min(i, col.length - 1)] : col; if (c !== was) low = ring(rings[i], c); const high = ring(rings[i + 1], c); for (let k = 0; k < n; k++) { const j = (k + 1) % n; this.quad(low[k], low[j], high[j], high[k]); } low = high; was = c; }
    for (const [on, r, d, c] of [[ends & 1, rings[0], -1, many ? col[0] : col], [ends & 2, rings[last], 1, was]]) if (on) { const e = ring(r, c, d), tip = this.put(add(r.p, r.t, d * Math.min(r.a, r.b) * .55), r.t.map(v => v * d), c); for (let k = 0; k < n; k++) { const j = (k + 1) % n; d > 0 ? this.tri(e[k], e[j], tip) : this.tri(e[j], e[k], tip); } }
  }
  // a ball or part of one, squashed as you like: from `from` to `to` down from its top (0 to 1). `col` is a colour or, in slices, slice => colour
  ball(mid, size, col, { up = [0, 1, 0], front = [0, 0, 1], from = 0, to = 1, n = this.small ? 6 : 9, m = this.small ? 4 : 6 } = {}) {
    const f = unit(add(front, up, -dot(front, up))), r = cross(up, f), rows = Math.max(2, Math.round(m * (to - from))), slice = typeof col === "function";
    const spot = (i, k, c) => { const a = (from + (to - from) * i / rows) * Math.PI, b = k / n * TAU, v = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], w = (x, y, z) => add(add(r.map(q => q * x), up, y), f, z); return this.put(add(mid, w(v[0] * size[0], v[1] * size[1], v[2] * size[2])), unit(w(v[0] / size[0], v[1] / size[1], v[2] / size[2])), c); };
    const line = (k, c) => Array.from({ length: rows + 1 }, (_, i) => spot(i, k, c)); let a = null; for (let k = 0; k < n; k++) { const c = slice ? col(k / n) : col; if (!a || slice) a = line(k, c); const b = line(k + 1, c); for (let i = 0; i < rows; i++) this.quad(a[i], b[i], b[i + 1], a[i + 1]); a = b; }
  }
  // cloth over a grid (how many squares each way, or where its lines are): spot(u, v) is where, tint(u, v) its colour by the square, so stripes have clean edges
  cloth(nu, nv, spot, tint) {
    const [U, V] = [nu, nv].map(n => Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => i / n));
    const e = 1e-3, face = (u, v) => unit(cross(sub(spot(u, v + e), spot(u, v - e)), sub(spot(u + e, v), spot(u - e, v))));
    for (let j = 1; j < V.length; j++) for (let i = 1; i < U.length; i++) { const [a, b, p, q] = [U[i - 1], U[i], V[j - 1], V[j]], c = tint((a + b) / 2, (p + q) / 2); this.quad(...[[a, p], [a, q], [b, q], [b, p]].map(([u, v]) => this.put(spot(u, v), face(u, v), c))); }
  }
}

// ---------- people ----------
// where an elbow or a knee is, between a and b with bones p and q long, bent towards `hint`
function joint(a, b, p, q, hint) { const v = sub(b, a), d = Math.min(Math.hypot(...v), (p + q) * .999), u = unit(v), k = (p * p - q * q + d * d) / (2 * d), out = Math.sqrt(Math.max(0, p * p - k * k)); return add(add(a, u, k), unit(add(hint, u, -dot(hint, u))), out); }

// each pose: where the hips, neck and head are, which way the face looks (`look`) and the top of the head points (`up`), and for the left and right the hand, which way
// its elbow goes, the ankle, which way its knee goes, and the toes. In metres for somebody 1.7 m tall, over the sand
const flat = { neck: [0, .13, -.5], head: [0, .135, -.665], up: [0, .12, -1], look: [0, 1, .1] };
export const POSES = {
  back: { hips: [0, .115, 0], ...flat, hands: [[-.31, .05, -.02], [.04, .235, -.13]], elbows: [[-1, 0, 0], [1, -.4, 0]], feet: [[-.1, .055, .86], [.13, .055, .84]], knees: [[0, 1, 0], [0, 1, 0]], toes: [[-.35, 1, .3], [.4, 1, .3]] },
  doze: { hips: [0, .115, 0], ...flat, hands: [[-.13, .09, -.77], [.33, .05, -.05]], elbows: [[-1, 0, -.2], [1, 0, 0]], feet: [[-.1, .055, .5], [.12, .055, .85]], knees: [[0, 1, 0], [0, 1, 0]], toes: [[0, -.1, 1], [.4, 1, .3]] },
  front: { hips: [0, .11, 0], neck: [0, .13, -.5], head: [.01, .15, -.66], up: [0, .1, -1], look: [1, .1, 0], hands: [[.1, .05, -.74], [-.1, .05, -.68]], elbows: [[-1, -.2, 0], [1, -.2, 0]], feet: [[-.1, .07, .86], [.1, .07, .85]], knees: [[0, -.3, 0], [0, -.3, 0]], toes: [[-.2, -.25, 1], [.2, -.25, 1]] },
  read: { hips: [0, .11, 0], neck: [0, .35, -.43], head: [0, .5, -.55], up: [0, .9, -.35], look: [0, -.55, -1], hands: [[-.1, .1, -.77], [.1, .1, -.77]], elbows: [[-.5, -1, .1], [.5, -1, .1]], feet: [[-.05, .43, .62], [.07, .36, .7]], knees: [[0, -1, .4], [0, -1, .4]], toes: [[0, 1, .35], [0, 1, .5]], book: [0, .13, -.8] },
  lean: { hips: [0, .1, 0], neck: [0, .53, -.23], head: [0, .72, -.25], up: [0, 1, -.1], look: [0, -.05, 1], hands: [[-.27, .035, -.45], [.27, .035, -.43]], elbows: [[-.4, 0, -1], [.4, 0, -1]], feet: [[-.11, .055, .62], [.1, .055, .84]], knees: [[-.1, 1, 0], [.1, 1, 0]], toes: [[-.1, .1, 1], [.3, .9, .4]] },
  sit: { hips: [0, .1, 0], neck: [0, .58, -.03], head: [0, .775, .02], up: [0, 1, .06], look: [.15, -.1, 1], hands: [[.05, .34, .42], [-.06, .32, .44]], elbows: [[-1, -.2, 0], [1, -.2, 0]], feet: [[-.1, .055, .5], [.1, .055, .53]], knees: [[-.15, 1, 0], [.15, 1, 0]], toes: [[-.15, -.05, 1], [.15, -.05, 1]] },
  chair: { hips: [0, .35, -.02], neck: [0, .8, -.21], head: [0, .985, -.19], up: [0, 1, .02], look: [0, -.08, 1], hands: [[-.28, .51, .19], [.28, .51, .17]], elbows: [[-.5, -1, -.3], [.5, -1, -.3]], feet: [[-.12, .055, .66], [.1, .055, .76]], knees: [[0, 1, 0], [0, 1, 0]], toes: [[-.15, -.05, 1], [.2, .3, 1]] },
  chairRead: { hips: [0, .35, -.02], neck: [0, .8, -.21], head: [0, .98, -.17], up: [0, 1, .15], look: [0, -.4, 1], hands: [[-.11, .62, .19], [.11, .62, .19]], elbows: [[-.6, -1, 0], [.6, -1, 0]], feet: [[-.09, .055, .72], [.1, .055, .7]], knees: [[0, 1, 0], [0, 1, 0]], toes: [[-.1, .1, 1], [.1, .1, 1]], book: [0, .66, .2] },
  stand: { hips: [0, .92, 0], neck: [0, 1.4, -.01], head: [0, 1.6, .015], up: [0, 1, 0], look: [.2, -.05, 1], hands: [[-.19, .99, .07], [.19, .99, .07]], elbows: [[-1, 0, -.35], [1, 0, -.35]], feet: [[-.13, .06, -.02], [.13, .06, .04]], knees: [[0, 0, 1], [0, 0, 1]], toes: [[-.25, -.08, 1], [.25, -.08, 1]] },
  look: { hips: [0, .92, 0], neck: [0, 1.4, 0], head: [0, 1.6, .02], up: [0, 1, 0], look: [-.3, 0, 1], hands: [[-.1, 1.63, .13], [.24, .8, .05]], elbows: [[-1, .1, .3], [.3, 0, -1]], feet: [[-.12, .06, 0], [.11, .06, .1]], knees: [[0, 0, 1], [0, 0, 1]], toes: [[-.2, -.08, 1], [.2, -.08, 1]] },
  carry: { hips: [0, .9, 0], neck: [0, 1.38, .01], head: [0, 1.58, .035], up: [0, 1, 0], look: [0, -.05, 1], hands: [[-.25, .8, .14], [.33, .78, .02]], elbows: [[-.2, 0, -1], [.5, 0, -1]], feet: [[-.1, .06, .19], [.1, .1, -.25]], knees: [[0, 0, 1], [0, 0, 1]], toes: [[-.1, 0, 1], [.1, -.55, 1]] },
  dig: { hips: [0, .25, -.06], neck: [0, .62, .17], head: [0, .79, .29], up: [0, 1, .35], look: [0, -.6, 1], hands: [[-.13, .16, .52], [.1, .24, .5]], elbows: [[-1, 0, -.2], [1, 0, -.2]], feet: [[-.12, .05, -.2], [.12, .05, -.2]], knees: [[-.2, -.12, 1], [.2, -.12, 1]], toes: [[0, -.15, -1], [0, -.15, -1]] },
};

// look: { skin, hair, long, man, shorts, top, sleeves (0 none, 1 short, 2 long), legs, hat: "sun" | "cap" | "patrol", hatCol, shades }
export function person(k, pose, o, size = 1, flip = false) {
  const was = [k.size, k.flip]; k.size *= size; k.flip = flip;                                  // (`flip`: the other way round, left for right)
  const P = POSES[pose], skin = C(o.skin), hair = C(o.hair ?? HAIR[0]), top = o.top == null ? skin : C(o.top), low = o.shorts == null ? top : C(o.shorts), kid = o.kid, side = [1, 0, 0], T = unit(sub(P.neck, P.hips)), w = o.man ? 1 : .92, up = unit(P.up), look = unit(P.look);
  // the body, from the seat to the neck
  const long = Math.hypot(...sub(P.neck, P.hips)), on = f => add(P.hips, T, f * long), girth = o.man ? [.145, .152, .138, .162, .178] : [.14, .158, .116, .14, .152];
  k.tube([[...on(-.17), .1 * w, .075], [...on(-.02), girth[0], .1], [...on(.12), girth[1], .1], [...on(.4), girth[2], .088], [...on(.7), girth[3], .102], [...on(.93), girth[4], .078], [...on(1.04), .062, .056]], [low, low, o.shorts == null ? top : low, top, top, top], { side, n: k.small ? 6 : 9 });
  k.tube([[...on(.98), .054], [...add(P.head, up, -.06), .047]], skin, { ends: 0 });
  for (const i of [0, 1]) { const s = i ? 1 : -1;
    // the arms
    const shoulder = add(on(.915), side, s * girth[4] * .93), hand = P.hands[i], elbow = joint(shoulder, hand, .285, .255, P.elbows[i]), sleeve = o.sleeves || 0;
    k.tube([[...add(on(1), side, s * girth[4] * .42), .034], [...mix(shoulder, elbow, .03), .051], [...mix(shoulder, elbow, .55), .041 + (sleeve ? .006 : 0)], [...elbow, .035], [...mix(elbow, hand, .35), .036], [...hand, .024]], [0, 0, 1, 1, 2].map(q => sleeve > q ? top : skin), { ends: 1 });
    k.ball(add(hand, unit(sub(hand, elbow)), .04), [.032, .05, .022], skin, { up: unit(sub(hand, elbow)), front: [.3, .2, 1], n: k.small ? 4 : 6, m: 3 });
    // the legs, and shorts looser than they are
    const hip = add(on(-.02), side, s * .078), ankle = P.feet[i], knee = joint(hip, ankle, .425, .42, P.knees[i]), leg = o.legs ? low : skin;
    k.tube([[...hip, .078 * w], [...mix(hip, knee, .5), .068 * w], [...knee, .049], [...mix(knee, ankle, .3), .053], [...ankle, .032]], [o.shorts == null ? leg : low, leg], { ends: 0 });
    if (o.shorts != null && !o.legs) k.tube([[...hip, .088], [...mix(hip, knee, .3), .092], [...mix(hip, knee, .62), .09]], low, { ends: 2 });
    const toe = unit(P.toes[i]); k.tube([[...add(ankle, toe, -.045), .03, .032], [...add(ankle, toe, .07), .042, .028], [...add(ankle, toe, .165), .036, .017]], skin, { side, ends: k.small ? 2 : 3 });
  }
  // the head
  const h = kid ? 1.22 : 1, H = mix(P.head, add(P.neck, unit(sub(P.head, P.neck)), .12), .3), face = (x, y, z) => add(add(add(H, cross(up, look), x * h), up, y * h), look, z * h), ax = { up, front: look };
  k.ball(H, [.077 * h, .112 * h, .094 * h], skin, ax);
  if (!k.small) k.ball(face(0, -.012, .096), [.013, .02, .016], skin, { ...ax, n: 5, m: 3 });
  if (!k.small && !o.shades) for (const s of [-1, 1]) k.ball(face(s * .03, .012, .082), [.011, .008, .008], C(0x2b1c14), { ...ax, n: 5, m: 2 });
  k.ball(face(0, .014, -.014), [.086 * h, .114 * h, .1 * h], hair, { ...ax, to: .5 }); if (!k.small || o.long) k.ball(face(0, -.012, -.034), [.083 * h, .115 * h, .083 * h], hair, ax);
  if (o.long) k.tube([[...face(0, .03, -.085), .035], [...face(0, -.06, -.125), .042, .035], [...face(0, -.2, -.12), .02]], hair, { side: cross(up, look) });
  if (o.shades) k.ball(face(0, .012, .062), [.077 * h, .021 * h, .042 * h], C(BLACK), { ...ax, n: 8, m: 4 });
  const crown = (size, col) => k.ball(face(0, .035, -.006), size.map(v => v * h), col, { ...ax, to: .52, n: k.small ? 8 : 12 });
  if (o.hat === "sun") { const c = C(o.hatCol), q = cross(up, look), rim = (r, y) => (f => add(add(add(face(0, .045, -.006), q, Math.cos(f) * r * h), look, Math.sin(f) * r * h), up, (y - .012 * Math.cos(2 * f)) * h)); crown([.096, .1, .112], c); const n = k.small ? 8 : 14, a = rim(.09, .004), b = rim(.205, -.03); for (let i = 0; i < n; i++) { const [f, g] = [i / n * TAU, (i + 1) / n * TAU]; k.flat(a(g), a(f), b(f), b(g), c); k.flat(...[a(f), a(g), b(g), b(f)].map(p => add(p, up, -.005)), c.map(v => v * .72)); } }
  if (o.hat === "cap" || o.hat === "patrol") { const c = C(o.hatCol ?? RED), quarters = [C(RED), C(YELLOW)]; crown([.09, .098, .106], o.hat === "patrol" ? f => quarters[Math.floor(f * 4 + 1e-6) % 2] : c); if (o.hat === "cap") k.tube([[...face(0, .052, .07), .066 * h, .008], [...face(0, .038, .165), .05 * h, .006]], c, { side: cross(up, look), n: 6 }); }
  if (P.book) { const b = P.book, lay = pose === "read", q = C(o.book ?? CORAL), pages = C(WHITE); for (const s of [-1, 1]) { const p = lay ? [[0, -.02, .1], [s * .15, .03, .1], [s * .15, .03, -.11], [0, -.02, -.11]] : [[0, -.11, .02], [s * .14, -.09, -.05], [s * .14, .12, -.05], [0, .1, .02]], at4 = d => p.map(v => add(b, add(v, lay ? [0, d, 0] : [0, 0, -d]))); const top4 = at4(.012), under = at4(0); s > 0 ? k.flat(...top4, pages) : k.flat(...top4.reverse(), pages); s > 0 ? k.flat(...under.reverse(), q) : k.flat(...under, q); } }
  [k.size, k.flip] = was;
}

// ---------- what they've brought ----------
export const TOWEL = [.82, 1.62];
// a towel lying on the sand under whoever's on it: [colours], and how it's patterned
export function towel(k, cols, how = "bars", [w, l] = TOWEL) {
  const c = cols.map(C), high = (u, v) => .024 + .004 * Math.sin(u * 7 + v * 11) + .003 * Math.sin(v * 23 + u * 3), wob = v => .012 * Math.sin(v * 9 + w * 40), spot = (u, v) => [(u - .5) * w + wob(v), high(u, v), (v - .5) * l];
  const even = n => Array.from({ length: n + 1 }, (_, i) => i / n), [U, V, tint] = how === "bars" ? [[0, 1], even(13), (u, v) => c[Math.floor(v * 13) % c.length]] : how === "long" ? [even(5), even(5), u => c[Math.floor(u * 5) % c.length]]
    : how === "ends" ? [[0, 1], [0, .05, .13, .32, .5, .68, .87, .95, 1], (u, v) => c[Math.abs(v - .5) > .37 && Math.abs(v - .5) < .45 ? 1 : 0]] : [[0, .11, .89, 1], [0, .07, .28, .5, .72, .93, 1], (u, v) => c[Math.abs(v - .5) > .43 || Math.abs(u - .5) > .39 ? 1 : 0]];
  k.cloth(U, V, spot, tint);
  for (const u of [0, 1]) for (let j = 1; j < V.length; j++) { const a = spot(u, V[j - 1]), b = spot(u, V[j]), d = tint(u ? .99 : .01, (V[j - 1] + V[j]) / 2).map(x => x * .8), g = p => [p[0], -.02, p[2]]; u ? k.flat(g(b), g(a), a, b, d) : k.flat(g(a), g(b), b, a, d); }
  for (const v of [0, 1]) { const a = spot(0, v), b = spot(1, v), d = tint(.5, v ? .99 : .01).map(x => x * .8), g = p => [p[0], -.02, p[2]]; v ? k.flat(g(a), g(b), b, a, d) : k.flat(g(b), g(a), a, b, d); }
}
// a beach umbrella, two metres and a bit across: eight panels pulled tight between the ribs, and a scalloped edge hanging off them
export function umbrella(k, a, b, { r = 1.1, high = 2.12 } = {}) {
  const cols = [C(a), C(b)], per = k.small ? 2 : 4, N = 8 * per, rows = k.small ? 3 : 4, tight = i => { const f = i / per % 1; return Math.sin(f * Math.PI); };                            // (0 on a rib, 1 half way between two)
  const spot = (i, f) => { const q = i / N * TAU, t = tight(i), out = r * f * (1 - .045 * t * f), y = high - .44 * f ** 1.75 - .035 * t * f * (1 - f) * 2; return [Math.cos(q) * out, y, Math.sin(q) * out]; };
  const e = 1e-3, face = (i, f) => { const g = Math.max(f, .02); return unit(cross(sub(spot(i + .05, g), spot(i - .05, g)), sub(spot(i, g + e), spot(i, g - e)))); };
  for (let i = 0; i < N; i++) { const c = cols[Math.floor(i / per) % 2]; for (let j = 0; j < rows; j++) { const f0 = j / rows, f1 = (j + 1) / rows, v = [[i, f0], [i, f1], [i + 1, f1], [i + 1, f0]].map(([q, f], n) => k.put(spot(q, f), face(q + (n > 1 ? -.01 : .01), f), c)); j ? k.quad(v[3], v[2], v[1], v[0]) : k.tri(v[2], v[1], v[0]); }
    const rim = [spot(i, 1), spot(i + 1, 1)], hang = [i, i + 1].map((q, n) => add([rim[n][0] * 1.006, rim[n][1], rim[n][2] * 1.006], [0, -.07 - .06 * tight(n && !(q % per) ? q - 1e-6 : q), 0])); k.flat(hang[1], hang[0], rim[0], rim[1], c.map(v => v * .93)); }
  k.tube([[0, -.1, 0, .019], [0, high - .02, 0, .019]], C(0xe6e2d6), { ends: 0, n: 6 }); k.tube([[0, high - .02, 0, .02], [0, high + .05, 0, .026], [0, high + .1, 0, .008]], C(WHITE), { n: 6, ends: 2 });
  if (!k.small) for (let i = 0; i < 8; i++) { const at = f => add(spot(i * per, f), [0, -.014, 0]); k.tube([[...at(.02), .006], [...at(.5), .006], [...at(.97), .005]], C(STEEL), { n: 3, ends: 0 }); }
}
// a square shade on four poles, the cloth sagging between them. Its corners' bags of sand hold it down
export function shade(k, tint, { half = 1.2, high = 1.95, peak = 2.4, flap = .2, bags = 0 } = {}) {
  const n = k.small ? 6 : 10, y = (u, v) => { const a = Math.abs(u * 2 - 1), b = Math.abs(v * 2 - 1), d = Math.max(a, b), e = Math.min(a, b); return peak - (peak - high) * d ** .92 - .07 * (1 - e * e) * d ** 3; }, spot = (u, v) => [(u * 2 - 1) * half, y(u, v), (v * 2 - 1) * half];
  k.cloth(n, n, spot, tint);
  for (let i = 0; i < n; i++) for (const s of [0, 1, 2, 3]) { const e = f => s === 0 ? spot(f, 1) : s === 1 ? spot(1, 1 - f) : s === 2 ? spot(1 - f, 0) : spot(0, f), a = e(i / n), b = e((i + 1) / n), out = [[0, 0, .012], [.012, 0, 0], [0, 0, -.012], [-.012, 0, 0]][s], d = p => add(add(p, out, 1), [0, -flap, 0]), m = [(a[0] + b[0]) / 4 / half + .5, (a[2] + b[2]) / 4 / half + .5].map(v => Math.min(.99, Math.max(.01, v))); k.flat(d(a), d(b), add(b, out), add(a, out), tint(...m).map(v => v * .92)); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { k.tube([[x * (half + .02), -.12, z * (half + .02), .017], [x * (half - .035), high - .02, z * (half - .035), .017]], C(STEEL), { n: 6, ends: 0 }); if (bags) k.ball([x * (half + .16), .09, z * (half + .16)], [.17, .12, .15], C(bags), { m: 4 }); }
}
// a pop-up shelter, open to the sea: half a dome in coloured panels on hoops
export function popUp(k, cols) {
  const c = cols.map(C), n = k.small ? 8 : 12, m = k.small ? 4 : 6, half = 1.15, spot = (u, v) => { const a = u * Math.PI, b = v * Math.PI / 2; return [-Math.cos(a) * half * (1 - .06 * v), .02 + Math.sin(a) * 1.16 * Math.cos(b) ** .8, -Math.sin(b) * 1.02 * Math.sin(a) ** .55 + .1]; };
  k.cloth(n, m, (u, v) => { const p = spot(Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))); return p; }, (u, v) => c[v < 1 / m + .01 ? 1 : Math.floor(u * 4) % 2 ? 0 : 2 % c.length]);
  k.cloth(4, 3, (u, v) => [(u - .5) * 2.16, .03, .16 - v * 1.02 * (1 - .55 * Math.abs(u * 2 - 1) ** 3)], () => c[0].map(v => v * .7));
}
// a low folding beach chair
export function chair(k, col) {
  const c = C(col), s = C(STEEL), p = { r: .013, n: 5 }; for (const x of [-.27, .27]) { k.tube([[x, .02, .3, p.r], [x, .28, .27, p.r], [x, .47, .24, p.r], [x, .49, -.2, p.r], [x, .02, -.42, p.r]], s, { n: p.n }); k.tube([[x, .22, -.12, p.r], [x, .92, -.42, p.r]], s, { n: p.n }); k.tube([[x, .505, .22, .024, .012], [x, .515, -.16, .024, .012]], C(WOOD), { n: p.n }); }
  k.tube([[-.27, .92, -.42, p.r], [.27, .92, -.42, p.r]], s, { n: p.n, side: [0, 0, 1] });
  const seat = (u, v) => [(u - .5) * .51, .27 - .05 * Math.sin(v * Math.PI) - .05 * v, .27 - v * .42], rest = (u, v) => [(u - .5) * .51, .22 + v * .69, -.13 - v * .29 - .03 * Math.sin(v * Math.PI)];
  for (const f of [seat, rest]) { k.cloth(3, 3, f, u => c.map(q => q * (Math.abs(u - .5) < .2 ? 1 : .82))); k.cloth(3, 3, (u, v) => add(f(1 - u, v), f === seat ? [0, -.012, 0] : [0, 0, -.012]), () => c.map(q => q * .6)); }
}
export function esky(k, body, lid) { const b = C(body), l = C(lid); k.box(-.29, -.02, -.17, .29, .3, .17, b); k.box(-.305, .3, -.185, .305, .37, .185, l); k.tube([[-.32, .22, 0, .012], [-.33, .42, 0, .012], [.33, .42, 0, .012], [.32, .22, 0, .012]], C(WHITE), { n: 4, side: [0, 0, 1] }); }
export function bag(k, col, trim) { const c = C(col), t = C(trim); k.tube([[0, -.02, 0, .23, .085], [0, .14, 0, .25, .1], [0, .3, 0, .22, .055]], [c, t], { n: 8, side: [1, 0, 0] }); for (const z of [-.045, .045]) k.tube([[-.1, .29, z, .009], [-.06, .47, z * 1.3, .009], [.06, .47, z * 1.3, .009], [.1, .29, z, .009]], t, { n: 4, side: [0, 0, 1] }); }
export function thongs(k, col) { for (const x of [-.07, .07]) { k.tube([[x, .012, -.12, .036, .012], [x * 1.1, .014, .02, .045, .012], [x * 1.05, .012, .13, .034, .012]], C(col), { n: 6 }); k.tube([[x - .035, .02, -.02, .006], [x, .045, .05, .006], [x + .035, .02, -.02, .006]], C(BLACK), { n: 3, ends: 0, side: [0, 0, 1] }); } }
export function bucket(k, col) { const c = C(col); k.tube([[0, -.01, 0, .075], [0, .19, 0, .105]], c, { n: 9, ends: 0 }); k.ball([0, .165, 0], [.098, .02, .098], C(SAND), { n: 9, m: 4, to: .5 }); k.tube([[-.105, .18, 0, .006], [-.07, .3, .02, .006], [.07, .3, .02, .006], [.105, .18, 0, .006]], C(WHITE), { n: 3, side: [0, 0, 1], ends: 0 }); }
export function spade(k, col) { const c = C(col); k.tube([[0, .17, 0, .012], [0, .46, 0, .012]], C(WOOD), { n: 5 }); k.tube([[-.05, .47, 0, .013], [.05, .47, 0, .013]], c, { n: 5, side: [0, 0, 1] }); k.tube([[0, -.06, .012, .03, .008], [0, .06, 0, .068, .012], [0, .18, 0, .05, .012]], c, { n: 6 }); }
export function castle(k) {
  const s = C(0xc4aa7c), d = C(0xb29767), n = k.small ? 8 : 12; k.tube([[0, -.04, 0, .62], [0, .1, 0, .5], [0, .2, 0, .36]], [d, s], { n, ends: 2 }); for (const [x, z, h, r] of [[-.27, -.25, .36, .1], [.27, -.23, .33, .1], [-.25, .25, .34, .095], [.27, .26, .37, .1], [0, 0, .52, .13]]) { k.tube([[x, .05, z, r * 1.12], [x, h, z, r * .86]], s, { n: 8, ends: 2 }); if (!k.small) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; k.ball([x + Math.cos(a) * r * .6, h + .005, z + Math.sin(a) * r * .6], [.024, .035, .024], s, { n: 5, m: 4, to: .6 }); } }
  k.tube([[0, .55, 0, .006], [0, .76, 0, .006]], C(WOOD), { n: 4 }); k.flat([.006, .66, 0], [.13, .69, 0], [.13, .72, 0], [.006, .75, 0], C(RED)); k.flat([.006, .75, -.012], [.13, .72, -.012], [.13, .69, -.012], [.006, .66, -.012], C(RED));
}
// a surfboard, `long` metres, along z: lying down, up on its tail in the sand, or on its edge under an arm
export function board(k, long, a, b, { stood = false, held = false, wide = .26, thick = .034 } = {}) {
  const at = f => { const w = Math.max(.02, Math.sin(Math.PI * Math.min(1, (f * .93 + .055))) ** .62 * wide), y = f > .72 ? (f - .72) ** 2 * 1.1 : 0; return held ? [y, 1.04, (f - .5) * long, w, thick] : stood ? [0, f * long - .22, -y, w, thick] : [0, thick + .012 + y, (f - .5) * long, w, thick]; };
  const f = [0, .06, .2, .4, .6, .78, .92, 1].map(at), c = C(a), d = C(b); k.tube(f, [c, c, d, c, c, d, c], { n: 8, side: held ? [0, 1, 0] : [1, 0, 0] });
}
export const ball = (k, r, cols) => k.ball([0, r, 0], [r, r, r], f => C(cols[Math.floor(f * cols.length + 1e-6) % cols.length]), { n: cols.length, m: k.small ? 5 : 7, up: unit([.3, 1, .2]) });
// a lifesaver's rescue tube: a long red float with its strap
export function tube(k) { k.tube([[0, .07, -.5, .03], [0, .075, -.42, .075, .05], [0, .075, .42, .075, .05], [0, .07, .5, .03]], C(RED), { n: 8 }); k.tube([[0, .06, .5, .01], [.12, .03, .7, .01], [.05, .025, .95, .01]], C(YELLOW), { n: 4 }); }

// ---------- where they all are ----------
// each lot on the beach: x, z, which way it faces (0 is the sea), how far it reaches, and what's in it. put(dx, dz, turn, opts) stands a thing beside its middle
const LAY = { back: 1, doze: 1, front: 1, read: 1 };
const W = (skin, hair, o) => ({ skin: SKIN[skin], hair: HAIR[hair], ...o });
export const LOTS = [
  { x: -2434, z: 1134, turn: 0, r: 5.5, dim: [0, 0, 2.1, true], is: "patrol", make(put, k, t) {
    put.up(t, 0, 0, 0); shade(t, (u, v) => C(u > .5 === v > .5 ? RED : YELLOW), { half: 1.5, high: 2.1, peak: 2.95, flap: .24 });
    put(-.75, -.1, .12); chair(k, NAVY); person(k, "chair", W(0, 1, { man: true, top: YELLOW, sleeves: 2, shorts: RED, hat: "patrol", shades: true })); put(.55, -.2, -.1); chair(k, NAVY);
    put(.1, -1, .1); esky(k, RED, WHITE); put(2.45, 1.7, -.15); person(k, "look", W(1, 2, { long: true, top: YELLOW, sleeves: 2, shorts: RED, hat: "patrol", shades: true })); put(1.9, 1.35, 1.2); tube(k);
    put(-.55, -3.5, .06); board(k, 3.1, YELLOW, RED, { wide: .29, thick: .06 }); put(.3, -3.55, .1); board(k, 3.1, YELLOW, RED, { wide: .29, thick: .06 }); } },
  { x: -2441.5, z: 1118.5, turn: .15, r: 3.4, dim: [.1, -.4, 1.12], make(put, k, t) {
    put.up(t, .1, -.45, 0, { lean: .13, way: 2.9 }); umbrella(t, RED, WHITE); put(-.95, .35, .05); towel(k, [BLUE, WHITE], "bars"); person(k, "doze", W(0, 1, { man: true, shorts: TEAL, shades: true }));
    put(1.05, .3, -.06); towel(k, [CORAL, 0xf3d9b8], "ends"); person(k, "read", W(4, 2, { long: true, top: NAVY, hat: "sun", hatCol: 0xe2cda0, book: TEAL })); put(.05, -1.25, .3); esky(k, BLUE, WHITE); put(1.75, -.75, .9); bag(k, 0xe9dcc0, CORAL); put(-1.75, 1.15, .5); thongs(k, NAVY); } },
  { x: -2464, z: 1131, turn: -.1, r: 3.2, dim: [0, -.45, 1.12], make(put, k, t) {
    put.up(t, 0, -.5, .3, { lean: .1, way: 3.6 }); umbrella(t, BLUE, WHITE); put(-1, .3, -.05); towel(k, [YELLOW, WHITE, CORAL, WHITE], "bars"); person(k, "front", W(2, 0, { long: true, top: CORAL })); put(1, .35, .08); towel(k, [NAVY, 0xd9e3ea], "long"); person(k, "lean", W(1, 3, { man: true, shorts: CORAL, hat: "cap", hatCol: NAVY, shades: true }));
    put(-1.85, -.55, .4); bag(k, TEAL, WHITE); put(1.8, 1.2, -.4); thongs(k, CORAL); } },
  { x: -2474, z: 1119.5, turn: .1, r: 2.6, make(put, k) {
    put(-.55, 0, .06); towel(k, [TEAL, 0xbfe3df], "bars"); person(k, "back", W(3, 3, { man: true, shorts: YELLOW, shades: true })); put(.75, .15, -.12); towel(k, [WHITE, PINK], "edge"); put.up(k, 1.85, -.7, .5, { lean: .07, way: 2.2 }); board(k, 2.05, WHITE, BLUE, { stood: true }); put(1.35, 1.3, .7); thongs(k, TEAL); } },
  { x: -2483, z: 1098, turn: .1, r: 2.4, dim: [.5, -.25, 1.12], make(put, k, t) { put.up(t, .5, -.3, .2, { lean: .12, way: 3 }); umbrella(t, YELLOW, YELLOW); put(-.45, .15, .1); chair(k, TEAL); person(k, "chairRead", W(4, 4, { top: WHITE, sleeves: 1, shorts: SKY, hat: "sun", hatCol: WHITE, shades: true, book: NAVY })); put(.45, .9, .2); esky(k, WHITE, RED); } },
  { x: -2487.5, z: 1113.5, turn: -.05, r: 3, dim: [0, -.4, 1.12], make(put, k, t) { put.up(t, 0, -.45, .1, { lean: .1, way: 3.3 }); umbrella(t, YELLOW, WHITE); put(-.65, .1, .12); chair(k, BLUE); person(k, "chair", W(0, 4, { man: true, top: SKY, sleeves: 1, shorts: NAVY, hat: "sun", hatCol: 0xd8c9a0 })); put(.65, .05, -.1); chair(k, CORAL); put(1.6, .75, -.1); towel(k, [CORAL, YELLOW, WHITE], "bars"); person(k, "sit", W(4, 2, { kid: true, top: BLUE, sleeves: 2, shorts: NAVY, hat: "sun", hatCol: BLUE }), .7); } },
  { x: -2479, z: 1142, turn: .2, r: 3.4, make(put, k, t) {
    put.up(t, 0, -.5, 0); popUp(t, [TEAL, WHITE, SKY]); put(.1, .55, 0); person(k, "sit", W(1, 0, { long: true, top: PINK, shorts: null, hat: "sun", hatCol: WHITE })); put(-1.9, .9, .2); towel(k, [SKY, WHITE], "bars"); put(2, 1.9, -2.6, { size: .66 }); person(k, "dig", W(1, 1, { kid: true, man: true, top: YELLOW, sleeves: 2, shorts: BLUE, hat: "sun", hatCol: NAVY }));
    put(1.72, 1.02, 0); castle(k); put(2.75, .85, .4); bucket(k, RED); put.up(k, 1, 1.6, .3, { lean: .22, way: .8 }); spade(k, BLUE); } },
  { x: -2499, z: 1130, turn: 0, r: 3.2, dim: [0, -.45, 1.12], make(put, k, t) {
    put.up(t, 0, -.5, .2, { lean: .14, way: 2.7 }); umbrella(t, GREEN, WHITE); put(-.95, .35, .06); towel(k, [GREEN, 0xe7e2c8], "ends"); person(k, "back", W(4, 5, { long: true, top: GREEN, hat: null, shades: true })); put(.95, .3, -.03); towel(k, [0x7a5ba6, WHITE], "bars"); person(k, "front", W(0, 1, { man: true, shorts: NAVY })); put(0, -1.35, 0); bag(k, 0xe9dcc0, NAVY); put(-1.75, -.7, .7); esky(k, GREEN, WHITE); } },
  { x: -2514, z: 1146, turn: -.15, r: 2.8, make(put, k) { put(-.6, 0, 0); towel(k, [CORAL, WHITE], "long"); person(k, "lean", W(2, 0, { long: true, top: TEAL, shades: true })); put(.65, .1, .05); towel(k, [NAVY, YELLOW], "edge"); person(k, "doze", W(1, 3, { man: true, shorts: CORAL }), 1, true); put(1.6, -.6, 1.1); board(k, 1.9, YELLOW, WHITE); } },
  { x: -2424, z: 1118, turn: -.12, r: 3, dim: [-.1, -.5, 1.12], make(put, k, t) {
    put.up(t, -.1, -.55, .1, { lean: .12, way: 3.4 }); umbrella(t, 0xf08c2e, WHITE); put(-.6, 0, .08); chair(k, GREEN); person(k, "chairRead", W(1, 4, { man: true, top: WHITE, sleeves: 1, shorts: BLUE, hat: "cap", hatCol: GREEN, shades: true, book: CORAL })); put(.95, .3, -.05); towel(k, [0xf08c2e, WHITE], "bars"); person(k, "front", W(3, 3, { long: true, top: 0xf08c2e })); put(-1.55, .3, .3); esky(k, WHITE, BLUE); } },
  { x: -2409.5, z: 1131, turn: .1, r: 3.8, dim: [0, 0, 1.7, true], make(put, k, t) {
    put.up(t, 0, 0, 0); shade(t, (u, v) => C(Math.abs(v - .5 - .06 * Math.sin(u * 9)) < .17 ? WHITE : BLUE), { bags: BLUE }); put(-.5, -.2, .1); chair(k, BLUE); person(k, "chair", W(0, 2, { long: true, top: CORAL, hat: "sun", hatCol: 0xe2cda0, shades: true })); put(.5, -.3, -.12); chair(k, BLUE); put(0, -.95, 0); esky(k, BLUE, WHITE);
    put(2.3, 1.1, -.1); towel(k, [WHITE, BLUE], "ends"); person(k, "read", W(1, 1, { man: true, top: BLUE, sleeves: 1, shorts: BLACK, book: YELLOW })); put(-2.3, 1.2, .1); towel(k, [PINK, WHITE], "bars"); } },
  { x: -2396, z: 1115.5, turn: .05, r: 3, dim: [.1, -.45, 1.12], make(put, k, t) { put.up(t, .1, -.5, .4, { lean: .11, way: 2.8 }); umbrella(t, TEAL, 0xf2e6c4); put(-.9, .3, -.04); towel(k, [YELLOW, TEAL], "edge"); person(k, "doze", W(4, 1, { long: true, top: YELLOW, shades: true }), 1, true); put(.95, .35, .1); towel(k, [RED, WHITE], "bars"); person(k, "back", W(2, 3, { man: true, shorts: GREEN })); put(1.75, -.6, .4); bag(k, NAVY, WHITE); } },
  { x: -2386, z: 1139, turn: 0, r: 3.2, make(put, k) {
    put(-.6, 0, .1); towel(k, [BLUE, SKY, WHITE], "bars"); person(k, "sit", W(0, 5, { long: true, top: NAVY, hat: "cap", hatCol: WHITE })); put(1.2, 1.45, 2.9, { size: .7 }); person(k, "dig", W(4, 5, { kid: true, long: true, top: PINK, sleeves: 2, shorts: PINK, hat: "sun", hatCol: YELLOW })); put(1.05, .62, 0); castle(k); put(1.95, .9, .1); bucket(k, YELLOW); put(-1.6, 1.3, .2); ball(k, .17, [RED, WHITE, BLUE, WHITE, YELLOW, WHITE]); } },
  { x: -2371, z: 1121, turn: -.1, r: 3.1, dim: [0, -.45, 1.12], make(put, k, t) { put.up(t, 0, -.5, 0, { lean: .13, way: 3.2 }); umbrella(t, PINK, WHITE); put(-.95, .3, 0); towel(k, [WHITE, 0x7a5ba6], "edge"); person(k, "front", W(1, 2, { long: true, top: 0x7a5ba6 }), 1, true); put(.95, .35, -.05); towel(k, [GREEN, WHITE], "long"); person(k, "lean", W(0, 1, { man: true, shorts: 0xf08c2e, shades: true })); put(0, -1.3, .1); esky(k, RED, WHITE); } },
  { x: -2354, z: 1131, turn: .1, r: 2.8, make(put, k) { put(-.6, 0, 0); towel(k, [CORAL, YELLOW], "bars"); person(k, "back", W(0, 4, { man: true, shorts: BLUE, hat: null, shades: true })); put(.7, .05, .08); towel(k, [TEAL, WHITE], "ends"); person(k, "read", W(3, 3, { long: true, top: CORAL, shades: true, book: WHITE })); put(-1.6, -.5, 0); bag(k, CORAL, WHITE); } },
  // on their feet: off for a surf, a look at the waves, and a small one with a bodyboard
  { x: -2492, z: 1152, turn: .25, r: 1.4, make(put, k) { put(0, 0, 0); person(k, "carry", W(1, 2, { man: true, top: BLACK, sleeves: 2, shorts: BLACK, legs: true })); put.up(k, .29, .02); board(k, 1.95, WHITE, TEAL, { held: true }); } },
  { x: -2420, z: 1147.5, turn: -.2, r: 1.8, make(put, k) { put(0, 0, 0); person(k, "stand", W(4, 0, { long: true, top: TEAL, shorts: null, hat: "sun", hatCol: 0xe2cda0, shades: true })); put(.95, .25, .3, { size: .72 }); person(k, "look", W(4, 1, { kid: true, man: true, top: RED, sleeves: 2, shorts: NAVY, hat: "sun", hatCol: RED })); put(-.9, .5, .5); board(k, 1.05, BLUE, YELLOW, { wide: .27, thick: .03 }); } },
  { x: -2362, z: 1148, turn: .4, r: 1.4, make(put, k) { put(0, 0, 0); person(k, "carry", W(0, 5, { long: true, top: CORAL, sleeves: 2, shorts: NAVY })); put.up(k, .29, .02); board(k, 1.85, CORAL, WHITE, { held: true }); } },
];

// whether a spot is in among one of the lots, by `room` metres more: nobody from the model stands or walks there (globalThis.anNoPeople, anOwnBeach.near)
export const near = (x, z, room = .6) => LOTS.some(l => Math.hypot(x - l.x, z - l.z) < l.r + room) || Math.hypot(x - BUGGY[0], z - BUGGY[1]) < 2.4 + room || FLAGS.some(([a, b]) => Math.hypot(x - a, z - b) < 1 + room);
export const on = (x, z) => x > -2600 && x < -2280 && z > 1090 && z < 1300;                    // this beach: the model's own umbrellas go, and whoever walks along it has bare legs
// The model's own people on this beach, in their town clothes: one in five of them stays, picked by where they stand, the same ones for everybody (Ash, 29 December 2026: "decrease the amount of standard people drawn at the
// beach by 80%, keep the ones that are beach specific"). 22 were left after the ones thinned out all over town (invFewer in app.html), now 4, along the whole beach. Everybody in LOTS stays. The model never makes the others
export const fewer = (x, z) => { if (!on(x, z)) return false; const n = Math.sin(Math.fround(x) * 28.81 + Math.fround(z) * 19.76) * 43758.5453; return n - Math.floor(n) < .8; };

const own = (list, T) => new T(list);
export function build(ground, small = false) {
  const low = new Kit(ground, small), tall = new Kit(ground, small), dim = new Kit(ground, small);
  for (const l of LOTS) {
    const s = Math.sin(l.turn), c = Math.cos(l.turn), stand = (k, dx, dz, turn, o) => { k.at(l.x + dx * c + dz * s, l.z + dz * c - dx * s, l.turn + turn, o); };
    const put = (dx, dz, turn = 0, o = {}) => stand(low, dx, dz, turn, o); put.up = (k, dx, dz, turn = 0, o = {}) => stand(k, dx, dz, turn, { ...o, drape: false }); l.make(put, low, tall);
    if (l.dim) { const [dx, dz, w, square] = l.dim, n = square ? 4 : small ? 10 : 16; stand(dim, dx, dz + .3, 0); const at = (i, f) => { const a = (i + (square ? .5 : 0)) / n * TAU; return [Math.cos(a) * w * f, .013, Math.sin(a) * w * f]; }, mid = dim.put([0, .013, 0], [0, 1, 0], [0, 0, 0]), rim = f => Array.from({ length: n }, (_, i) => dim.put(at(i, f), [0, 1, 0], [0, 0, 0])), a = rim(.5), b = rim(1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; dim.tri(mid, a[j], a[i]); dim.quad(a[i], a[j], b[j], b[i]); } }
  }
  for (const [x, z] of FLAGS) { tall.at(x, z, 0, { drape: false }); tall.tube([[0, -.3, 0, .024], [0, POLE, 0, .02]], C(WHITE), { n: 6, ends: 0 }); tall.ball([0, POLE + .02, 0], [.035, .035, .035], C(YELLOW), { n: 6, m: 4 }); low.at(x, z, 0, {}); low.ball([0, -.02, 0], [.3, .13, .3], C(0xd9c394), { n: small ? 7 : 11, m: 5, to: .5 }); }
  const out = k => ({ positions: own(k.pos, Float32Array), normals: own(k.nor, Float32Array), colors: own(k.col, Float32Array), indices: own(k.idx, k.pos.length / 3 > 65535 ? Uint32Array : Uint16Array) });
  return { low: out(low), tall: out(tall), dim: out(dim) };
}

// ---------- the flags ----------
const NU = 12, ROWS = [0, 1 / 6, 1 / 3, 1 / 2, 1 / 2, 2 / 3, 5 / 6, 1], EACH = (NU + 1) * ROWS.length;       // (the middle row twice: red over yellow, with a clean edge)
export function flagCloth() {
  const n = FLAGS.length * EACH, colors = new Float32Array(n * 3), indices = [], red = C(RED), yellow = C(YELLOW);
  for (let f = 0; f < FLAGS.length; f++) for (let j = 0; j < ROWS.length; j++) for (let i = 0; i <= NU; i++) { const a = f * EACH + j * (NU + 1) + i; colors.set(j < 4 ? red : yellow, a * 3); if (i < NU && j < ROWS.length - 1 && j !== 3) indices.push(a, a + NU + 1, a + NU + 2, a, a + NU + 2, a + 1); }
  return { positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), colors, indices: new Uint16Array(indices) };
}
// the cloth at `t` seconds: ripples that run out along it and grow, a sag at the far end, and gusts
export function wave(cloth, tops, t) {
  const P = cloth.positions, N = cloth.normals, [L, H] = CLOTH, d = WIND, q = [-d[2], 0, d[0]]; let k = 0;
  for (let f = 0; f < tops.length; f++) { const [x, y, z] = tops[f], s = t * 6.4 + f * 2.1, gust = 1 + .25 * Math.sin(t * .7 + f * 1.3) + .12 * Math.sin(t * 1.9 + f);
    for (const v of ROWS) for (let i = 0; i <= NU; i++, k += 3) { const u = i / NU, a = 7.6 * u - s + v * .8, b = 13.1 * u - s * 1.7 - v * 1.5, big = .16 * gust * u ** .8, small = .026 * u, off = big * Math.sin(a) + small * Math.sin(b);
      const du = (.128 * gust * Math.max(u, .04) ** -.2 * Math.sin(a) + big * 7.6 * Math.cos(a) + .026 * Math.sin(b) + small * 13.1 * Math.cos(b)) / L, dv = -(big * .8 * Math.cos(a) - small * 1.5 * Math.cos(b)) / H, sag = .13 * u * u / gust + .035 * u * u * Math.sin(s * .55 - u * 2), out = L * u * (1 - .05 * gust), l = Math.hypot(du, 1, dv);
      P[k] = x + d[0] * out + q[0] * off; P[k + 1] = y - H * v * (1 - .03 * u) - sag; P[k + 2] = z + d[2] * out + q[2] * off; N[k] = (q[0] - d[0] * du) / l; N[k + 1] = -dv / l; N[k + 2] = (q[2] - d[2] * du) / l; } }
}

export function installBeachDay(T, m, { small = false } = {}) {
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], ground = (x, z) => m.groundAt(x, z), { low, tall, dim } = build(ground, small), cloth = flagCloth(), tops = FLAGS.map(([x, z]) => [x + WIND[0] * .022, ground(x, z) + POLE - .05, z + WIND[2] * .022]), meshes = {}, live = [];
  wave(cloth, tops, 1);
  const parts = [{ ...low, matrix: ID, roughness: .92, onMesh: d => { meshes.low = d; } }, { ...tall, matrix: ID, roughness: .88, doubleSide: true, onMesh: d => { meshes.tall = d; } }, { ...dim, matrix: ID, roughness: 1, opacity: .24, onMesh: d => { meshes.dim = d; } },
    { ...cloth, matrix: ID, roughness: .8, doubleSide: true, live: true, onMesh: d => { const g = d.geometry; g.userData.keepArrays = true; meshes.cloth = d; d.castShadow = false; for (const [n, a] of [["position", cloth.positions], ["normal", cloth.normals]]) { const at = g.getAttribute(n); at.array = a; at.setUsage(35048); live.push(at); } } }];
  parts.apart = true; m.addParts(parts); let count = 0, close = false, was = 0;
  const show = eye => { const away = Math.hypot(Math.max(0, Math.abs(eye.x - MID[0]) - 90), eye.z - MID[1], Math.max(0, eye.y - 12)); close = FLAGS.some(([x, z]) => Math.hypot(eye.x - x, eye.z - z, eye.y - 5) < FLUTTER); if (meshes.low) meshes.low.visible = away < SEEN.low; if (meshes.dim) meshes.dim.visible = away < SEEN.low && !m.insides?.()?.renderer?.shadowMap?.enabled; for (const k of ["tall", "cloth"]) if (meshes[k]) meshes[k].visible = away < SEEN.tall; };
  return { meshes, show, get close() { return close; }, frame(eye, now = performance.now()) { if (count++ % 15 === 0) show(eye); if (!close || now - was < 30) return false; was = now; wave(cloth, tops, now / 1000); for (const a of live) a.needsUpdate = true; return true; } };
}
