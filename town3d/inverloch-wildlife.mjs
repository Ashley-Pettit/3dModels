// Linda and the wildlife van at Pensioners Point (Ash, 25 December 2026: "Park a copy of the wildlife van at the inlet beach, add Linda in high res vest with
// wildlife vest on, near it with an animal net and animal crate. Make her walk to and from the van, Leave the yellow lights on, pensions point. Add the real
// buneroung logo for her business. I have authority to use this logo").
//
// Pensioners Point is what Inverloch calls Point Hughes, where Venus Street meets Ramsey Boulevard (Victoria Government Gazette S20, 4 February 2015). The van
// stands on the grass beside the car park's one lane, by the sandy track down to the inlet beach, where Google's 2026 satellite picture has cars parked.
//
// Linda, of Bunurong Wildlife Care, is a cartoon in a high vis vest with WILDLIFE on it, drawn after one Ash had made. No photo of anyone was used.
//
// The logo is Bunurong Wildlife Care's own, from their website, and isn't covered by this repository's licence. bunurong-wildlife-care.webp is it as it was
// published, only packed smaller.
//
// Light on a phone: about 15,000 triangles, one picture for all of it, and nothing listens, fetches or changes the page once you're playing. She's worked out
// from the clock, so everyone in town sees her in the same spot, and only drawn while you're near.

export const VAN = { x: -332.57, z: 124.61, h: Math.atan2(-.5223, .8528) }, NEAR = 170, FAR = 700, NAME = "Linda";
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const rgb = hex => { const v = parseInt(hex.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255].map(c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); };

// ---- the one picture: the logo, the front and the back of her vest, her face, and a white corner for whatever is a plain colour (its colour is on its corners)
export const ART = { w: 1024, h: 320, logo: [154, 154.5, 147], front: [312, 4, 256, 296], back: [576, 4, 256, 296], face: [840, 4, 176, 250], white: [1008, 304] };
const VEST = [.84, 1.43], FACE = [-.0688, .0688, 1.42, 1.6153];  // (the heights the vest's two pictures cover, and the bit of her face)
const uvOf = (x, y) => [x / ART.w, 1 - y / ART.h], WHITE = uvOf(...ART.white);
const LIME = "#dcff28", TAPE = "#c9ced3", INK = "#15181c";
export function paintArt(cv, logo) {
  cv.width = ART.w; cv.height = ART.h; const g = cv.getContext("2d"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, ART.w, ART.h); g.textAlign = "center"; g.textBaseline = "middle"; g.lineCap = "round"; g.lineJoin = "round";
  const stamp = (x, y, r) => { if (!logo) return; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.drawImage(logo, x - r * 150 / 147, y - r * 150.5 / 147, r * 300 / 147, r * 300 / 147); g.restore(); };
  if (logo) { g.fillStyle = "#b5a88a"; g.fillRect(0, 0, 308, 308); stamp(...ART.logo); }  // (its rim's own colour behind it, so no white creeps in round the edge)
  const word = (t, x, y, size, wide, font = "900 %px 'Arial Black', 'Helvetica Neue', Arial, sans-serif") => { g.font = font.replace("%", size); g.fillText(t, x, y, wide); };
  // the vest: lime, a silver band round it and one over each shoulder, dark edging, a zip and a V neck in front
  for (const back of [0, 1]) { const [X, Y, W, H] = back ? ART.back : ART.front, y = h => Y + (VEST[1] - h) / (VEST[1] - VEST[0]) * H, mid = X + W / 2; g.save(); g.beginPath(); g.rect(X - 4, Y - 4, W + 8, H + 8); g.clip();
    g.fillStyle = LIME; g.fillRect(X - 4, Y - 4, W + 8, H + 8); const tape = (x0, y0, w, h) => { g.fillStyle = "#a9b0b6"; g.fillRect(x0, y0, w, h); g.fillStyle = TAPE; g.fillRect(x0 + (w > h ? 0 : 2), y0 + (w > h ? 2 : 0), w - (w > h ? 0 : 4), h - (w > h ? 4 : 0)); };
    for (const s of [-1, 1]) tape(mid + s * 74 - 12, Y - 4, 24, y(1.0) - Y + 4); tape(X - 4, y(1.015), W + 8, 25); tape(X - 4, y(.925), W + 8, 25);
    if (back) { g.fillStyle = LIME; g.fillRect(X + 14, y(1.335), W - 28, 40); g.fillStyle = INK; word("WILDLIFE", mid, y(1.294), 39, W - 34); stamp(mid, y(1.137), 45); }
    else { g.fillStyle = "#2f5d4f"; g.beginPath(); g.moveTo(mid - 36, Y - 4); g.lineTo(mid, y(1.225)); g.lineTo(mid + 36, Y - 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(mid - 38, Y - 4); g.lineTo(mid, y(1.222)); g.lineTo(mid + 38, Y - 4); g.stroke();
      g.lineWidth = 4; g.beginPath(); g.moveTo(mid, y(1.222)); g.lineTo(mid, Y + H + 4); g.stroke(); g.fillStyle = "#8b9198"; g.fillRect(mid - 3, y(1.215), 6, 11);
      // (as you look at her: her name badge and the logo on the left, WILDLIFE on the right)
      stamp(mid - 36, y(1.16), 21); g.fillStyle = "#ffffff"; g.strokeStyle = "#3a3f45"; g.lineWidth = 1.5; g.beginPath(); g.rect(mid - 58, y(1.105), 44, 17); g.fill(); g.stroke(); g.fillStyle = "#24405e"; word("LINDA", mid - 36, y(1.105) + 9, 12, 40, "800 %px Arial, sans-serif");
      g.fillStyle = INK; word("WILDLIFE", mid + 36, y(1.16), 14, 62); word("RESCUE", mid + 36, y(1.13), 14, 56); }
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(X - 4, Y + H); g.lineTo(X + W + 4, Y + H); g.stroke(); g.restore(); }
  // her face: 1,280 to the metre
  { const [X, Y, W, H] = ART.face, k = W / (FACE[1] - FACE[0]), p = (x, y) => [X + (x - FACE[0]) * k, Y + (FACE[3] - y) * k]; g.save(); g.beginPath(); g.rect(X - 4, Y - 4, W + 8, H + 8); g.clip(); g.fillStyle = SKIN; g.fillRect(X - 4, Y - 4, W + 8, H + 8);
    const blob = (x, y, r, c, a) => { const [u, v] = p(x, y), q = g.createRadialGradient(u, v, 0, u, v, r * k); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(u - r * k, v - r * k, r * k * 2, r * k * 2); };
    const line = (w, c, ...pts) => { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(...p(...pts[0])); g.quadraticCurveTo(...p(...pts[1]), ...p(...pts[2])); g.stroke(); }, oval = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(...p(x, y), a * k, b * k, 0, 0, TAU); g.fill(); };
    for (const s of [-1, 1]) { blob(s * .038, 1.508, .021, "233,120,110", .42); blob(s * .031, 1.55, .02, "176,112,84", .28);
      oval(s * .031, 1.5455, .0125, .0078, "#fbfaf6"); oval(s * .031, 1.5455, .0062, .0066, "#5b4327"); oval(s * .031, 1.5455, .0032, .0036, "#120d0a"); oval(s * .031 + .0022, 1.5478, .0015, .0015, "#ffffff");
      line(.0026, "#3a271c", [s * .031 - .0135, 1.5462], [s * .031, 1.558], [s * .031 + .0135, 1.5462]); line(.0012, "rgba(150,90,66,.7)", [s * .031 - .011, 1.5385], [s * .031, 1.5345], [s * .031 + .011, 1.5385]);
      line(.0042, "#6b4a36", [s * .017, 1.5695], [s * .031, 1.5775], [s * .047, 1.569]); line(.0014, "rgba(168,100,76,.55)", [s * .017, 1.506], [s * .029, 1.499], [s * .03, 1.485]); oval(s * .0062, 1.5065, .0026, .0018, "rgba(150,84,66,.75)"); }
    // a big smile
    g.fillStyle = "#8c3b3b"; g.beginPath(); g.moveTo(...p(-.0245, 1.4895)); g.quadraticCurveTo(...p(0, 1.482), ...p(.0245, 1.4895)); g.quadraticCurveTo(...p(0, 1.4545), ...p(-.0245, 1.4895)); g.fill();
    g.fillStyle = "#fffdf8"; g.beginPath(); g.moveTo(...p(-.0205, 1.4875)); g.quadraticCurveTo(...p(0, 1.4815), ...p(.0205, 1.4875)); g.quadraticCurveTo(...p(0, 1.4665), ...p(-.0205, 1.4875)); g.fill();
    line(.0024, "#b45a5a", [-.0255, 1.4902], [0, 1.4822], [.0255, 1.4902]); line(.003, "#c06a66", [-.0215, 1.4825], [0, 1.4515], [.0215, 1.4825]); g.restore(); }
  return cv; }

// ---- shapes. `loft` is rings joined one to the next, smooth all over. A ring is [height, half its width, how far it goes in front, and behind, its middle x, z, how
// square it is (2 is round)]. `bar` is a straight-sided box. Every corner has a colour and a spot on the picture (the white corner, unless it says)
const SKIN = "#f2c9a8", C = { skin: rgb(SKIN), top: rgb("#2f5d4f"), cuff: rgb("#264c41"), pants: rgb("#2c3550"), seam: rgb("#242c43"), boot: rgb("#8a5a34"), lace: rgb("#d8c39a"), sole: rgb("#2b2622"), black: rgb("#15171a"), clip: rgb("#c0392b"),
  hair: ["#6e4f3b", "#7a5a44", "#5f4331", "#745540", "#694a37"].map(rgb), grey: ["#b8a595", "#a89584"].map(rgb), pole: rgb("#c3c9ce"), foam: rgb("#23272b"), hoop: rgb("#d9702a"), mesh: rgb("#2e7d5b"), rim: rgb("#1f5a42"),
  shell: rgb("#e4e0d4"), base: rgb("#5d7350"), steel: rgb("#aab0b5"), dark: rgb("#1b1e1c"), vent: rgb("#39452f"), catch: rgb("#c4693a") };
const ringAt = ([y, w, f, b = f, x = 0, z = 0, p = 2], t) => { const s = Math.sin(t), c = Math.cos(t), k = 2 / p; return [x + Math.sign(s) * Math.abs(s) ** k * w, y, z + Math.sign(c) * Math.abs(c) ** k * (c > 0 ? f : b)]; };
export function shape() { const P = [], N = [], K = [], U = [], I = []; const S = { P, N, K, U, I, get triangles() { return I.length / 3; },
  tri(a, b, c) { const at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n = i => [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], q = cross(sub(at(b), at(a)), sub(at(c), at(a))); if (len(q) < 1e-10) return; dot(q, add(add(n(a), n(b)), n(c))) < 0 ? I.push(a, c, b) : I.push(a, b, c); },  // (always the way round that faces out)
  corner(p, n, c, uv = WHITE) { P.push(...p); N.push(...n); K.push(...c); U.push(...uv); return P.length / 3 - 1; },
  // rows of points: `round` if each row comes back to where it started (its last point is its first again)
  grid(rows, col, { round = true, uv, from = 0, to = rows[0].length - 1, out } = {}) { const R = rows.length, n = rows[0].length - 1, mid = rows.map(r => { let m = [0, 0, 0]; for (let j = 0; j < n; j++) m = add(m, r[j], 1 / n); return m; }), ids = [];
    for (let i = 0; i < R; i++) { ids.push([]); for (let j = from; j <= to; j++) { const near = (di) => { for (let k = i + di; k >= 0 && k < R; k += di) if (len(sub(rows[k][j], rows[i][j])) > 1e-5) return rows[k][j]; return rows[i][j]; };
        const a = round ? rows[i][(j - 1 + n) % n] : rows[i][Math.max(0, j - 1)], b = round ? rows[i][(j + 1) % n] : rows[i][Math.min(n, j + 1)]; let q = cross(sub(b, a), sub(near(1), near(-1))); const way = out ? out(rows[i][j]) : sub(rows[i][j], mid[i]);
        if (len(q) < 1e-9) q = i ? sub(mid[i], mid[i - 1]) : sub(mid[0], mid[1]); else if (dot(q, way) < 0) q = [-q[0], -q[1], -q[2]]; q = unit(q); ids[i].push(S.corner(rows[i][j], q, typeof col === "function" ? col(i, j, rows[i][j]) : col, uv ? uv(i, j, rows[i][j]) : WHITE)); } }
    for (let i = 0; i + 1 < R; i++) for (let j = 0; j < to - from; j++) { const [a, b, c, d] = [ids[i][j], ids[i][j + 1], ids[i + 1][j + 1], ids[i + 1][j]]; S.tri(a, b, c); S.tri(a, c, d); } return S; },
  loft(rings, sides, col, { place = p => p, ...more } = {}) { return S.grid(rings.map(r => Array.from({ length: sides + 1 }, (_, j) => place(ringAt(r, (j % sides) / sides * TAU + Math.PI)))), col, more); },
  ball([x, y, z], [a, b, c], col, sides = 10, rows = 6, more) { return S.loft(Array.from({ length: rows + 1 }, (_, i) => { const t = i / rows * Math.PI, s = Math.max(.002, Math.sin(t)); return [y - Math.cos(t) * b, a * s, c * s, c * s, x, z]; }), sides, col, more); },
  // a round bar from one point to the next, its ends a little rounded (flat, they'd no way to face: some fingertips came out black)
  tube(pts, r, col, sides = 6, closed = false) { const n = pts.length, rows = [], ends = []; let e = null; for (let i = 0; i < n + (closed ? 1 : 0); i++) { const p = pts[i % n], a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)], d = unit(sub(b, a)); e = e ? unit(add(e, d, -dot(e, d))) : unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); const f = cross(d, e), q = Array.isArray(r) ? r[i % n] : r; if (!i || i === n - 1) ends.push(add(p, d, (i ? .3 : -.3) * q));
      rows.push(Array.from({ length: sides + 1 }, (_, j) => { const t = (j % sides) / sides * TAU; return add(add(p, e, Math.cos(t) * q), f, Math.sin(t) * q); })); }
    if (!closed) { rows.unshift(rows[0].map(() => ends[0])); rows.push(rows[0].map(() => ends[1])); } return S.grid(rows, col); },
  bar(x0, x1, y0, y1, z0, z1, col, place = p => p) { for (const [n, q] of [[[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]], [[1, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]], [[-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]], [[0, 1, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]], [[0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]]]) {
      const o = place([0, 0, 0]), w = sub(place(n), o), [a, b, c, d] = q.map(p => S.corner(place(p), w, col)); S.tri(a, b, c); S.tri(a, c, d); } return S; },
  // the logo, flat on something: its middle, which way it faces, which way is up
  badge(at, n, up, r, col = [1, 1, 1], sides = 40) { const right = cross(up, n), [u, v, k] = ART.logo, m = S.corner(at, n, col, uvOf(u, v)), ids = Array.from({ length: sides }, (_, i) => { const t = i / sides * TAU, c = Math.cos(t), s = Math.sin(t); return S.corner(add(add(at, right, c * r), up, s * r), n, col, uvOf(u + c * k, v - s * k)); }); ids.forEach((a, i) => S.tri(m, a, ids[(i + 1) % sides])); return S; },
  part(more) { return { positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(K), uvs: new Float32Array(U), indices: new Uint16Array(I), color: [1, 1, 1], roughness: .85, doubleSide: true, ...more }; } }; return S; }

// ---- Linda, 1.67 m, a piece for everything that bends. Each is drawn about its own joint: down from the hip, the knee, the shoulder and the elbow
export const BODY = { hip: .86, wide: .088, thigh: .395, shin: .38, ankle: .085, seat: .92, shoulder: [.172, .42, -.005], neck: [0, .475, .004], upper: .265, fore: .262 };  // (shoulder and neck: from the top of her pelvis)
export const PIECES = {
  // the vest, over a green top. Its front and back are the picture's, by how far round it you've gone
  torso() { const S = shape(), O = BODY.seat, R = [[.84, .192, .134, .128], [.88, .194, .137, .131], [.95, .19, .137, .126], [1.02, .183, .135, .118], [1.09, .181, .136, .114], [1.16, .186, .143, .114], [1.23, .191, .147, .116], [1.29, .192, .139, .117], [1.335, .184, .121, .112], [1.37, .163, .1, .1], [1.395, .125, .082, .088], [1.413, .085, .068, .078], [1.425, .062, .058, .068]].map(r => [...r, 0, r[0] > 1.36 ? -.006 : 0, r[0] < 1.3 ? 2.5 : 2.2]);
    const n = 32, rows = R.map(r => Array.from({ length: n + 1 }, (_, j) => { const p = ringAt(r, (j % n) / n * TAU + Math.PI); return [p[0], p[1] - O, p[2]]; }));
    // (how far round, 0 to 1 across the front or the back, measured on the ring at her waist)
    const w = rows[4], far = [0]; for (let j = 1; j <= n; j++) far.push(far[j - 1] + len(sub(w[j], w[j - 1]))); const q = n / 4, front = (far[3 * q] - far[q]);
    const v = y => (VEST[1] - (y + O)) / (VEST[1] - VEST[0]), side = ([X, Y, W, H], k, y) => uvOf(X + clamp(k, 0, 1) * W, Y + clamp(v(y), 0, 1) * H);
    S.grid(rows, [1, 1, 1], { from: q, to: 3 * q, uv: (i, j, p) => side(ART.front, (far[j] - far[q]) / front, p[1]) });
    S.grid(rows, [1, 1, 1], { from: 0, to: q, uv: (i, j, p) => side(ART.back, .5 + far[j] / (far[n] - front), p[1]) }); S.grid(rows, [1, 1, 1], { from: 3 * q, to: n, uv: (i, j, p) => side(ART.back, .5 - (far[n] - far[j]) / (far[n] - front), p[1]) });
    S.loft([[.843, .19, .132, .126, 0, 0, 2.5], [.9, .15, .1, .1, 0, 0, 2.5]].map(r => [r[0] - O, ...r.slice(1)]), 20, C.dark);  // (the inside of its hem)
    S.loft([[1.405, .066, .062, .07, 0, -.004], [1.432, .061, .056, .066, 0, -.005], [1.446, .055, .05, .06, 0, -.006], [1.438, .046, .042, .052, 0, -.006]].map(r => [r[0] - O, ...r.slice(1)]), 18, C.top);  // the top's collar
    return S; },
  // her head from the neck up, about the bottom of the neck
  head() { const S = shape(), O = BODY.seat + BODY.neck[1], down = r => [r[0] - O, ...r.slice(1)], face = (i, j, p) => { const y = p[1] + O; return p[2] > .012 && y > FACE[2] + .002 && y < FACE[3] - .001 ? uvOf(ART.face[0] + (clamp(p[0], FACE[0], FACE[1]) - FACE[0]) / (FACE[1] - FACE[0]) * ART.face[2], ART.face[1] + (FACE[3] - y) / (FACE[3] - FACE[2]) * ART.face[3]) : uvOf(ART.face[0] + 3, ART.face[1] + 3); };
    S.loft([[1.36, .056, .05, .058, 0, -.008], [1.4, .05, .046, .052, 0, -.008], [1.44, .047, .046, .05, 0, -.006], [1.475, .046, .04, .05, 0, -.004]].map(down), 16, C.skin);
    const H = [[1.4195, .012, .056, -.03], [1.4225, .026, .07, -.012], [1.431, .039, .0795, .012], [1.446, .0495, .0855, .034], [1.466, .058, .0885, .054], [1.49, .0645, .0895, .07], [1.515, .069, .0895, .08], [1.54, .0715, .0885, .086], [1.565, .0725, .0885, .089], [1.59, .071, .087, .089], [1.613, .066, .0805, .084], [1.633, .055, .067, .072], [1.647, .038, .047, .052], [1.6535, .004, .006, .006]];
    S.loft(H.map(([y, w, f, b]) => down([y, w, f, b, 0, 0, 2.15])), 30, [1, 1, 1], { uv: face });
    S.loft([[1.5035, .001, .001, .001, 0, .0885], [1.5055, .0088, .0135, .003, 0, .0885], [1.511, .0104, .0195, .003, 0, .0885], [1.519, .008, .0165, .003, 0, .0885], [1.533, .0052, .0085, .003, 0, .0885], [1.548, .0038, .0035, .003, 0, .0875], [1.552, .001, .001, .001, 0, .0875]].map(down), 12, C.skin.map(k => k * .97));
    for (const s of [-1, 1]) S.ball([s * .0725, 1.527 - O, -.004], [.0085, .021, .013], C.skin.map(k => k * .93), 8, 6);
    // the glasses: two black frames, a bridge, and an arm back over each ear
    const at = (x, y) => [x, y - O, .0975 - 1.9 * x * x], T = .0024; for (const s of [-1, 1]) { const x0 = s * .0078, x1 = s * .0585, y0 = 1.5275, y1 = 1.5615, r = .006, ring = []; for (const [cx, cy, a] of [[x1 - s * r, y1 - r, 0], [x0 + s * r, y1 - r, 1], [x0 + s * r, y0 + r, 2], [x1 - s * r, y0 + r, 3]]) for (let i = 0; i < 3; i++) { const t = (a + i / 2) * Math.PI / 2; ring.push(at(cx + s * Math.cos(t) * r, cy + Math.sin(t) * r)); } S.tube(ring, T, C.black, 5, true); S.tube([at(x1, 1.555), [s * .0715, 1.555 - O, .072], [s * .0775, 1.552 - O, .03], [s * .078, 1.548 - O, -.012]], T * .9, C.black, 5); }
    S.tube([at(-.0085, 1.55), [0, 1.5535 - O, .0998], at(.0085, 1.55)], T, C.black, 5);
    // her hair: over the crown from a parting, swept off her forehead, then down past her ears in waves to her shoulders
    const n = 64, m = 18, hair = [], yc = 1.563, part = .2, tip = t => { t = wrap(t); const a = Math.abs(t); return a < .74 ? 1.614 - (t < part ? .034 * ease((part - t) / .95) : .012 * ease((t - part) / .5)) : a < 1.22 ? mix(t < 0 ? 1.581 : 1.6, 1.385, ease((a - .74) / .48)) : 1.385 - .02 * ease((a - 1.22) / 1.1) + .008 * Math.sin(t * 9); };
    // (where her hair is, `off` out from it: round from the front by t, `fall` metres down from the crown)
    const at2 = (t, k, off = 0) => { const arc = Math.PI / 2 * .1, low = clamp((k - arc) / .19, 0, 1.1), e = Math.max(0, Math.PI / 2 - k / .1), r = Math.cos(e), y = k < arc ? yc + .107 * Math.sin(e) : yc - (k - arc), roll = Math.sin(low * 12.5 + t * 1.5) * .0075 * Math.min(1, low * 2), full = .017 * Math.sin(Math.min(1, low * 1.15) * Math.PI * .62), side = Math.sin(low * 10 + Math.sin(t * 4)) * .05 * low;
      const w = .0895 * r + full + roll + off, d = (Math.cos(t) > 0 ? .1025 : .1085) * r + full * .8 + roll + off; return [Math.sin(t + side) * w + .006 * (1 - r), y - O, Math.cos(t + side) * d - .001 - .012 * low]; }, drop = t => { const end = tip(t); return end > yc ? (Math.PI / 2 - Math.asin(clamp((end - yc) / .107, -1, 1))) * .1 : Math.PI / 2 * .1 + yc - end; };
    for (let i = 0; i <= m; i++) hair.push(Array.from({ length: n + 1 }, (_, j) => { const t = (j % n) / n * TAU + Math.PI; return at2(t, drop(t) * i / m, (Math.sin(t * 9 + 1) * .0016 + Math.sin(t * 17) * .001) * Math.min(1, i / 4) - (i === m ? .012 : 0)); }));
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, lock = Array.from({ length: n }, (_, j) => { const a = Math.abs(wrap(j / n * TAU + Math.PI)); return rnd() < (a < 1.3 ? .22 : .1) ? mix3(C.grey[Math.floor(rnd() * 2)], C.hair[1], .45) : C.hair[Math.floor(rnd() * 5)]; });
    S.grid(hair, (i, j) => lock[j % n].map(v => v * (i < 3 ? .84 : i > m - 3 ? .86 : 1)), { out: p => [p[0], Math.max(0, p[1] + O - yc), p[2]] });
    for (let i = 0; i < 24; i++) { const t = i < 5 ? mix(-.62, .1, i / 4) : i < 7 ? mix(.34, .62, i - 5) : mix(.95, TAU - .95, (i - 7) / 16) + (rnd() - .5) * .1, end = drop(t) * (i < 7 ? .97 : .93 + rnd() * .09), go = i < 5 ? .16 : i < 7 ? -.1 : (rnd() - .5) * .16, c = rnd() < .22 ? mix3(C.grey[1], C.hair[1], .3) : C.hair[Math.floor(rnd() * 5)].map(v => v * (1 + rnd() * .16)), M = i < 7 ? 7 : 12, wide = i < 7 ? .011 : .0145 + rnd() * .004;
      S.tube(Array.from({ length: M }, (_, k) => at2(t - go * (1 - k / (M - 1)), mix(.045, end, k / (M - 1)), -.0055 + .002 * Math.sin(k * 1.2 + i * 2))), Array.from({ length: M }, (_, k) => wide * Math.sin(Math.PI * mix(.05, .88, k / (M - 1))) ** .7), c, 5); }
    S.bar(-.013, .013, -.0035, .0035, -.005, .005, C.clip, ([x, y, z]) => [.05 + x * .82 + y * .55, 1.646 - O - x * .6 + y * .82, .052 + z - x * .35]);
    return S; },
  pelvis() { const S = shape(), O = BODY.seat; return S.loft([[.735, .06, .05, .05], [.76, .13, .09, .1], [.8, .161, .105, .121], [.86, .163, .107, .114], [.93, .155, .103, .102], [.99, .145, .094, .09]].map(r => [r[0] - O, r[1], r[2], r[3], 0, 0, 2.2]), 20, C.pants); },
  thigh() { const S = shape(), L = BODY.thigh; S.loft([[.05, .03, .03, .03], [.035, .06, .06, .064], [0, .08, .082, .086], [-.08, .0815, .084, .086], [-.2, .071, .074, .073], [-.32, .061, .064, .061], [-L, .057, .061, .056], [-L - .035, .045, .05, .044], [-L - .052, .02, .022, .02]], 16, C.pants); S.bar(.066, .083, -.24, -.1, -.045, .05, C.seam); S.bar(.066, .0845, -.125, -.1, -.047, .052, C.pants); return S; },  // (with a pocket on the side)
  shin() { const S = shape(), L = BODY.shin; return S.loft([[.045, .026, .03, .026], [.03, .048, .054, .046], [0, .056, .061, .055], [-.1, .056, .058, .062], [-.2, .055, .056, .058], [-.3, .057, .058, .058], [-L + .02, .0605, .062, .061], [-L + .005, .061, .063, .061], [-L + .006, .05, .052, .05]], 16, (i) => i > 6 ? C.seam : C.pants); },
  // a boot, about the ankle, its toe to +z
  foot() { const S = shape(), A = BODY.ankle, lie = ([x, y, z]) => [x, z, y]; S.loft([[.045, .041, .046, .046], [.02, .043, .05, .05], [-.02, .043, .055, .052], [-.05, .04, .06, .052]], 14, C.boot);
    // (its foot lies along z: these rings go from the heel to the toe, flat underneath)
    S.loft([[-.072, .004, .006, .004, 0, -.04], [-.068, .028, .026, .022, 0, -.04], [-.045, .0375, .04, .026, 0, -.04], [0, .0385, .05, .026, 0, -.04], [.05, .0425, .036, .026, 0, -.04], [.1, .0475, .022, .026, 0, -.04], [.14, .044, .014, .026, 0, -.042], [.168, .03, .004, .02, 0, -.044], [.176, .006, -.002, .006, 0, -.046]].map(r => [...r, 2.6]), 14, C.boot, { place: lie });
    const sole = [[-.077, .012], [-.07, .032], [-.04, .0405], [.02, .0405], [.07, .046], [.11, .0505], [.15, .044], [.176, .026], [.183, .008]], up = -A + .022; S.grid([[0, up], [1, up], [1, -A], [0, -A]].map(([k, y]) => { const e = [...sole.map(([z, w]) => [w * k, y, mix(.05, z, k)]), ...[...sole].reverse().map(([z, w]) => [-w * k, y, mix(.05, z, k)])]; return [...e, e[0]]; }), C.sole);
    for (let i = 0; i < 4; i++) { const z = .034 + i * .015, y = .019 - i * .0125; S.bar(-.019, .019, y - .0022, y + .0022, z - .0022, z + .0022, C.lace); } return S; },
  upper() { const S = shape(), L = BODY.upper; return S.loft([[.0425, .001, .001, .001], [.04, .012, .014, .014], [.033, .03, .034, .034], [.012, .0445, .049, .049], [-.025, .0485, .052, .052], [-.1, .0455, .048, .049], [-.2, .0415, .043, .045], [-L, .0395, .04, .043], [-L - .024, .031, .032, .034], [-L - .037, .011, .012, .012]], 14, C.top); },
  // forearm and hand, about the elbow. The hand is shut round something that runs along z, `fore` down from the elbow
  sleeve() { return shape().loft([[.034, .011, .012, .011], [.025, .03, .031, .032], [0, .039, .0395, .0415], [-.08, .0365, .0375, .038], [-.15, .031, .032, .032], [-.188, .0298, .0312, .0312], [-.2, .0308, .0322, .0322], [-.203, .0245, .026, .026]], 14, (i) => i > 4 ? C.cuff : C.top); },
  lower() { const S = PIECES.sleeve(), G = -BODY.fore; S.loft([[-.19, .021, .025, .025], [-.215, .0215, .027, .027], [-.235, .024, .035, .034, -.006], [G + .012, .02, .04, .038, -.015], [G - .012, .0165, .04, .038, -.021], [G - .026, .008, .034, .032, -.018]], 12, C.skin);
    for (let k = 0; k < 4; k++) { const z = .0295 - k * .0193, r = k === 3 ? .0077 : .0088, R = .0215; S.tube(Array.from({ length: 8 }, (_, i) => { const t = mix(3.75, 8.3, i / 7); return [Math.cos(t) * R * (i === 7 ? .85 : 1), G + Math.sin(t) * R, z]; }), Array.from({ length: 8 }, (_, i) => i === 7 ? r * .75 : r), C.skin, 6); }
    S.tube([[-.012, G + .034, .03], [.006, G + .03, .041], [.021, G + .018, .036], [.027, G + .002, .026]], [.0105, .0102, .0095, .0075], C.skin, 7); return S; },
  // the same arm with its hand open, for a wave: fingers on down from it, the palm to the side
  open() { const S = PIECES.sleeve(); S.loft([[-.19, .02, .024, .024], [-.215, .0165, .029, .028], [-.25, .014, .0375, .036], [-.284, .0125, .0385, .0385], [-.294, .007, .034, .034]], 12, C.skin);
    [.068, .077, .072, .056].forEach((l, k) => { const z = .0285 - k * .019, e = (1.5 - k) * .011; S.tube([[0, -.28, z], [-.002, -.284 - l * .5, z + e * .5], [0, -.284 - l, z + e]], [.0088, .0084, .0066], C.skin, 7); }); S.tube([[0, -.22, .026], [.004, -.246, .051], [.003, -.274, .064]], [.0108, .01, .0076], C.skin, 7); return S; },
  // the net: a pole up y from its end, with a hoop at the top. Its bag is a piece of its own, a metre deep and a metre round here: it hangs
  pole() { const S = shape(); S.tube([[0, 0, 0], [0, .004, 0], [0, 1.24, 0], [0, 1.27, 0]], [.011, .0125, .0125, .0125], C.pole, 8); S.tube([[0, -.012, 0], [0, .2, 0]], .0165, C.foam, 8); S.tube([[0, .32, 0], [0, .48, 0]], .0165, C.foam, 8); S.tube([[0, 1.19, 0], [0, 1.262, 0]], .0175, C.black, 8);
    S.tube(Array.from({ length: 28 }, (_, i) => { const t = i / 28 * TAU; return [Math.sin(t) * NET.r, NET.up - Math.cos(t) * NET.r, 0]; }), .0085, C.hoop, 6, true); return S; },
  bag() { const S = shape(), n = 18, rows = 7, R = i => { const k = i / rows; return i === rows ? .1 : Math.sqrt(1 - k * k * .8) * (1 - .1 * k); }, at = (i, j) => { const t = (j + (i % 2) / 2) / n * TAU; return [Math.sin(t) * R(i), Math.cos(t) * R(i), i / rows]; };
    // (knotted net: every string goes from a knot to the two below it. Flat strips, seen from both sides)
    const string = (a, b, w) => { const d = unit(sub(b, a)), o = unit([a[0] + b[0], a[1] + b[1], .001]), e = cross(d, o), q = [add(a, e, w), add(b, e, w), add(b, e, -w), add(a, e, -w)].map(p => S.corner(p, o, C.mesh)); S.tri(q[0], q[1], q[2]); S.tri(q[0], q[2], q[3]); };
    for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const o = i % 2; string(at(i, j), at(i + 1, j - (o ? 0 : 1)), .0105); string(at(i, j), at(i + 1, j + (o ? 1 : 0)), .0105); }
    S.tube(Array.from({ length: 20 }, (_, i) => { const t = i / 20 * TAU; return [Math.sin(t), Math.cos(t), .012]; }), .02, C.rim, 5, true); return S; },
  // the crate: a pet carrier 48 cm long, its wire door to +z, the logo on both sides, a handle on top. About the ground under its middle
  crate() { const S = shape(), box = (rings, col) => S.loft(rings.map(([y, w, l]) => [y, w, l, l, 0, 0, 7]), 40, col);
    box([[0, .001, .001], [0, .128, .2], [.012, .137, .21], [.15, .15, .226], [.156, .158, .234], [.172, .158, .234], [.173, .15, .226]], C.base); box([[.172, .15, .226], [.19, .149, .225], [.27, .139, .213], [.3, .124, .196], [.314, .09, .16], [.316, .001, .001]], C.shell);
    for (const s of [-1, 1]) { S.badge([s * .1512, .232, -.03], unit([s, .125, 0]), unit([-s * .125, 1, 0]), .052, [1, 1, 1], 28); for (const z of [-.15, -.118, .062, .094, .126]) S.bar(s > 0 ? .13 : -.1475, s > 0 ? .1475 : -.13, .2, .262, z - .008, z + .008, C.vent); for (const z of [-.13, 0, .13]) S.bar(s > 0 ? .15 : -.166, s > 0 ? .166 : -.15, .148, .186, z - .014, z + .014, C.catch); }
    // the door: a dark opening with wire over it
    S.bar(-.098, .098, .05, .258, .2, .238, C.dark); for (const x of [-.1, .1]) S.tube([[x, .046, .242], [x, .262, .242]], .0052, C.steel, 6); for (const y of [.046, .262]) S.tube([[-.1, y, .242], [.1, y, .242]], .0052, C.steel, 6);
    for (let i = 1; i < 7; i++) S.tube([[-.1 + i * .2 / 7, .048, .2425], [-.1 + i * .2 / 7, .26, .2425]], .0026, C.steel, 4); for (let i = 1; i < 4; i++) S.tube([[-.1, .046 + i * .054, .2455], [.1, .046 + i * .054, .2455]], .0026, C.steel, 4); S.bar(.076, .096, .135, .172, .2425, .2545, C.catch);
    S.tube([[0, .305, -.085], [0, .345, -.078], [0, CRATE, -.05], [0, CRATE, .05], [0, .345, .078], [0, .305, .085]], [.011, .0105, .0115, .0115, .0105, .011], C.dark, 8); return S; } };
const NET = { r: .2, up: 1.47, deep: .4, grip: .12, other: .4 }, CRATE = .372;  // (how high the crate's handle is, where you hold it)

// ---- where things are. `beside`: the van's own metres (x to its left, z to its nose) as the town's
export const beside = (x, z) => [VAN.x + Math.cos(VAN.h) * x + Math.sin(VAN.h) * z, VAN.z - Math.sin(VAN.h) * x + Math.cos(VAN.h) * z];
const TOP = [-325.7, 125.3], FOOT = [-313.2, 131.7], down = k => [mix(TOP[0], FOOT[0], k), mix(TOP[1], FOOT[1], k)];  // (the sandy track, from the path to the beach: 14 m)
export const ROUTE = { out: [beside(.12, -3.02), beside(1.2, -3.17), beside(2.7, -3.28), beside(4.6, -3.2), down(0), down(.35), down(.7), down(1.02), down(1.35), [-305.2, 136.2]], back: [[-305.2, 136.2], down(1.34), down(1.02), down(.68), down(.33), down(0), beside(4.4, -3.12), beside(2.9, -3.42), beside(1.5, -3.78), beside(.55, -3.72), beside(.12, -3.02)] };
// a smooth line through the points, a spot every 10 cm or so: [x, z, how far along]
export function line(P) { const out = []; let far = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 10));
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, q = [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)), last = out[out.length - 1]; if (last) far += Math.hypot(q[0] - last[0], q[1] - last[1]); out.push([q[0], q[1], far]); } } return out; }
const spot = (L, s) => { s = clamp(s, 0, L[L.length - 1][2]); let a = 0, b = L.length - 1; while (b - a > 1) { const c = a + b >> 1; L[c][2] <= s ? a = c : b = c; } const k = (s - L[a][2]) / (L[b][2] - L[a][2] || 1); return [mix(L[a][0], L[b][0], k), mix(L[a][1], L[b][1], k)]; };
export const heading = (L, s) => { const e = L[L.length - 1][2], a = spot(L, Math.max(0, s - .3)), b = spot(L, Math.min(e, s + .3)); return Math.atan2(b[0] - a[0], b[1] - a[1]); };

// ---- what she does, over and over: a stop at the van, down to the beach, a go with the net, and back. Worked out from the time alone, so it's the same for everybody
const PACE = 1.1, GO = .9, SWING = .4, HEEL = .72, VAN_STOP = 9, BEACH_STOP = 12.6, SQUAT = [[0, 0], [.7, 1], [.95, 1], [1.7, 0]];
// a value that eases from one mark to the next: [[when, what], ...]
const curve = (t, marks) => { if (t <= marks[0][0]) return marks[0][1]; for (let i = 1; i < marks.length; i++) if (t < marks[i][0]) return mix(marks[i - 1][1], marks[i][1], ease((t - marks[i - 1][0]) / (marks[i][0] - marks[i - 1][0]))); return marks[marks.length - 1][1]; };
// (lay: what somebody does, a stage at a time. Rod's, on A'Beckett Street, are in inverloch-rod.mjs: he walks as she does. `turn` goes round on the spot by `by`, and `walk` goes along a line, turning by `by` as it ends)
export const long = L => L[L.length - 1][2], secs = L => long(L) / PACE + GO;
const hers = stage => { const out = line(ROUTE.out), back = line(ROUTE.back), there = heading(out, 0), away = heading(out, long(out)), home = heading(back, 0), at = VAN.h;
  stage("van", VAN_STOP, { yaw: at, at: ROUTE.out[0] }); stage("turn", 1.25, { yaw: at, by: wrap(there - at), at: ROUTE.out[0] }); stage("walk", secs(out), { L: out }); stage("beach", BEACH_STOP, { yaw: away, at: ROUTE.back[0] }); stage("turn", 1.7, { yaw: away, by: wrap(home - away), at: ROUTE.back[0] }); stage("walk", secs(back), { L: back, by: wrap(at - heading(back, long(back))) }); return { out, back }; };
export function routine(ground, lay = hers) {
  const plan = []; let T = 0; const { out, back } = lay((what, s, more) => { plan.push({ what, from: T, secs: s, ...more }); T += s; });
  const N = 2 * Math.round(T / .96), STEP = T / N, find = t => { t = ((t % T) + T) % T; let i = plan.length - 1; while (i && plan[i].from > t) i--; return [plan[i], t - plan[i].from]; };
  // where her middle is over the ground, which way she faces, and how fast she's going
  const root = t => { const [p, s] = find(t); if (p.what !== "walk") return { x: p.at[0], z: p.at[1], yaw: p.yaw + (p.by ? p.by * ease(s / p.secs) : 0), v: 0, k: 0, p, s };
    const E = long(p.L), end = p.secs, k = s < GO ? PACE * s * s / (2 * GO) : s > end - GO ? E - PACE * (end - s) ** 2 / (2 * GO) : PACE * (s - GO / 2), v = PACE * clamp(Math.min(s, end - s) / GO, 0, 1), [x, z] = spot(p.L, k); return { x, z, yaw: heading(p.L, k) + (p.by || 0) * ease((s - end + 1.6) / 1.6), v, k, p, s }; };
  // her feet: each comes down where she'll be over it a little before half way through its time on the ground, and stays there until its next step. A step that goes nowhere isn't taken
  const holds = [0, 1].map(f => { const L = []; for (let i = f; i < N; i += 2) { const up = i * STEP, land = up + SWING, r = root(land + (2 * STEP - SWING) * .43), s = f ? -1 : 1; L.push({ up, x: r.x + Math.cos(r.yaw) * s * BODY.wide, z: r.z - Math.sin(r.yaw) * s * BODY.wide, yaw: r.yaw + s * .1 }); }
    for (let k = 0; k < 2; k++) L.forEach((q, i) => { const w = L[(i - 1 + L.length) % L.length]; q.still = Math.hypot(q.x - w.x, q.z - w.z) < .03 && Math.abs(wrap(q.yaw - w.yaw)) < .05; if (q.still) { q.x = w.x; q.z = w.z; q.yaw = w.yaw; } });
    for (const q of L) { const sx = Math.sin(q.yaw), cz = Math.cos(q.yaw), toe = ground(q.x + sx * .12, q.z + cz * .12), heel = ground(q.x - sx * .07, q.z - cz * .07); q.y = Math.max(ground(q.x, q.z), (toe * .07 + heel * .12) / .19); q.tip = Math.atan2(heel - toe, .19); } return L; });
  const foot = (f, t) => { t = ((t % T) + T) % T; const L = holds[f], i = Math.floor((t - f * STEP) / (2 * STEP)), n = L.length, q = L[(i + n) % n], w = L[(i - 1 + n) % n], e = L[(i + 1) % n], up = t - (i * 2 + f) * STEP, tilt = (h, a, z) => { const s = Math.sin(h.yaw), c = Math.cos(h.yaw), p = h.tip + a; /* (turned about a point z along its sole) */ const fw = z - (z * Math.cos(p) - BODY.ankle * Math.sin(p)), hi = z * Math.sin(p) + BODY.ankle * Math.cos(p) - z * Math.sin(h.tip); return { x: h.x + s * fw, y: h.y + hi, z: h.z + c * fw, yaw: h.yaw, tip: p }; };
    if (up < SWING && !q.still) { const k = up / SWING, a = tilt(w, HEEL, .11), b = tilt(q, -.2, -.05), g = ease(k); return { x: mix(a.x, b.x, g), y: mix(a.y, b.y, g) + Math.sin(Math.PI * k) * (.055 + (q.over || 0)), z: mix(a.z, b.z, g), yaw: w.yaw + wrap(q.yaw - w.yaw) * g, tip: mix(a.tip, b.tip, ease(k * 1.05 - .02)) }; }
    const left = 2 * STEP - up; if (!e.still && left < .3) return tilt(q, HEEL * ease(1 - left / .3), .11); if (!q.still && up < SWING + .1) return tilt(q, -.2 * (1 - ease((up - SWING) / .1)), -.05); return tilt(q, 0, 0); };
  // (where the ground rises between two steps, that foot goes a bit higher to clear it)
  holds.forEach((L, f) => L.forEach((q, i) => { if (q.still) return; let need = 0; for (const k of [.2, .35, .5, .7]) { const a = foot(f, (i * 2 + f) * STEP + k * SWING), s = Math.sin(a.yaw), c = Math.cos(a.yaw), S = Math.sin(a.tip), K = Math.cos(a.tip); for (const z of [-.05, .115]) { const w = z * K - BODY.ankle * S, y = a.y - z * S - BODY.ankle * K; need = Math.max(need, (ground(a.x + s * w, a.z + c * w) + .012 - y) / Math.sin(Math.PI * k)); } } q.over = Math.min(.12, need); }));
  // how high the ground is under her middle: one smooth line along each walk (evened out over 40 cm each way, less towards its ends), so she never drops a step's worth at once
  const rise = L => { const n = Math.ceil(long(L) / .1), gap = long(L) / n; let h = Array.from({ length: n + 1 }, (_, i) => ground(...spot(L, i * gap))); for (let k = 0; k < 3; k++) h = h.map((_, i) => { const w = Math.min(4, i, n - i); let y = 0; for (let j = i - w; j <= i + w; j++) y += h[j]; return y / (2 * w + 1); }); return k => { const i = clamp(Math.floor(k / gap), 0, n - 1); return mix(h[i], h[i + 1], clamp(k / gap - i, 0, 1)); }; };
  for (const p of plan) { const line = p.L && rise(p.L), y = p.L ? 0 : ground(...p.at); p.high = k => line ? line(k) : y; }
  const level = t => { const r = root(t); return r.p.high(r.k); };
  const rest = p => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), x = p.at[0] + c * .335 + s * .03, z = p.at[1] - s * .335 + c * .03, a = ground(x + s * .2, z + c * .2), b = ground(x - s * .2, z - c * .2), l = ground(x + c * .13, z - s * .13), r = ground(x - c * .13, z + s * .13); return { x, z, yaw: p.yaw, y: Math.max((a + b) / 2, (l + r) / 2), tip: Math.atan2(b - a, .4), roll: Math.atan2(l - r, .26) }; };
  const crates = new Map(plan.filter(p => p.what === "van" || p.what === "beach").map(p => [p, rest(p)]));
  return { T, plan, STEP, root, foot, level, holds, crates, ground, out, back, light: lay !== hers }; }  // (light: nothing heavy in one hand to lean away from)

// stopped at a spot to talk to you, facing `yaw`: a way round that goes nowhere, for `pose`. shuffle: how far through a step she is as she turns (0: both feet down)
export const standing = (R, x, z, yaw, shuffle = 0) => { const p = { what: "stand", at: [x, z], yaw, secs: 1 }, y = R.ground(x, z), feet = [0, 1].map(f => { const s = f ? -1 : 1, h = { x: x + Math.cos(yaw) * s * BODY.wide, z: z - Math.sin(yaw) * s * BODY.wide, yaw: yaw + s * .1 }, sx = Math.sin(h.yaw), cz = Math.cos(h.yaw), toe = R.ground(h.x + sx * .12, h.z + cz * .12), heel = R.ground(h.x - sx * .07, h.z - cz * .07), tip = Math.atan2(heel - toe, .19), fw = BODY.ankle * Math.sin(tip);
    return { x: h.x + sx * fw, y: Math.max(R.ground(h.x, h.z), (toe * .07 + heel * .12) / .19) + BODY.ankle * Math.cos(tip) + Math.max(0, Math.sin(shuffle + f * Math.PI)) * .05, z: h.z + cz * fw, yaw: h.yaw, tip }; });
  const S = { T: 1, STEP: R.STEP, plan: [p], crates: new Map(), ground: R.ground, light: R.light, root: () => ({ x, z, yaw, v: 0, k: 0, p, s: 0 }), level: () => y, foot: f => feet[f] }; S.sunk = [stance(S, 0).over]; return S; };
// one way of standing eased into another. (A piece that isn't there in one of them isn't slid in from nowhere)
export const between = (A, B, k) => A.map((a, i) => { const b = B[i]; return a === GONE || b === GONE ? (k < .5 ? a : b) : a.map((v, j) => v + (b[j] - v) * k); });

// ---- how she stands at any moment: a place for every piece, as the 16 numbers of its matrix
const turn = (yaw, tip = 0, roll = 0) => { const f = [Math.sin(yaw), 0, Math.cos(yaw)], l = [f[2], 0, -f[0]], u = [0, 1, 0], z = add(f.map(k => k * Math.cos(tip)), u, -Math.sin(tip)), y = add(f.map(k => k * Math.sin(tip)), u, Math.cos(tip)); return { x: add(l.map(k => k * Math.cos(roll)), y, Math.sin(roll)), y: add(y.map(k => k * Math.cos(roll)), l, -Math.sin(roll)), z }; };
const out = (F, o, p) => add(add(add(o, F.x, p[0]), F.y, p[1]), F.z, p[2]), way = (F, p) => out(F, [0, 0, 0], p), put = (F, o) => [...F.x, 0, ...F.y, 0, ...F.z, 0, ...o, 1];
// the joint between two ends, bent towards `hint`, and the far end, brought in if it's out of reach
const joint = (a, c, l1, l2, hint) => { const d = sub(c, a), D = clamp(len(d), Math.abs(l1 - l2) + .02, (l1 + l2) * .9985), u = unit(d), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), w = unit(add(hint, u, -dot(hint, u))); return [add(add(a, u, k), w, h), add(a, u, D)]; };
// a limb hanging from a towards b, its front turned to `front`. side -1 turns it into the other one of the pair
const limb = (a, b, front, side = 1) => { const y = unit(sub(a, b)), x = unit(cross(y, front)), z = cross(x, y); return [...x.map(k => k * side), 0, ...y, 0, ...z, 0, ...a, 1]; };
export const GONE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1];
// (what she's worked out with, for anyone else drawn and stood the same way: the visitor centre's guide, inverloch-visitor-guide.mjs)
export const kit = { clamp, mix, ease, add, sub, dot, cross, unit, mix3, wrap, rgb, ringAt, turn, out, way, put, joint, limb };
export const ORDER = ["torso", "head", "pelvis", "upper", "lower", "upper", "lower", "thigh", "shin", "foot", "thigh", "shin", "foot", "pole", "bag", "crate", "open"];  // (right then left, of each pair. The last is her left arm again with its hand open, in place of the shut one)
// how she's standing: where her feet are and how low she is. `over`: how much lower her hips have to be for both feet to be in reach
const REACH = (BODY.thigh + BODY.shin) * .986, hipAt = (hips, seat, i) => out(hips, seat, [i ? BODY.wide : -BODY.wide, BODY.hip - BODY.seat, 0]);
export const stance = (R, t) => {
  const r = R.root(t), { p, s } = r, w = r.v / PACE, gy = R.level(t), F = turn(r.yaw), fwd = F.z, left = F.x, beat = (t / R.STEP) * Math.PI, stop = p.what === "van" || p.what === "beach", beach = p.what === "beach";
  // putting the crate down as she stops, and picking it up again before she goes. q: how low she is, onGround: she's let go of it
  const k = s < p.secs / 2 ? s : p.secs - s, q = stop ? curve(k, SQUAT) : 0, onGround = stop && k > .76, ready = beach ? curve(s, [[1.3, 0], [2.5, 1], [9.1, 1], [10.5, 0]]) : 0, low = beach ? curve(s, [[3, 0], [3.65, 1], [5.9, 1], [6.9, 0]]) : 0, mid = (a, b) => stop ? ease((s - a) / .9) * (1 - ease((s - b) / 1)) : 0, round = p.what === "van" ? mid(1.9, 5.7) : 0, twist = .58 * round - .16 * ready - .2 * low;
  const slope = Math.atan2(R.level(t - .35) - R.level(t + .35), .7 * PACE) * w, tip = -.01 + .015 * w - slope * .15 + .66 * q + .3 * low + .06 * ready, has = onGround || R.light ? 0 : 1 - q * .4, roll = .055 * has * (1 - q) - .2 * q;
  let seat = [r.x, gy + BODY.seat - .012 * w - .41 * q - .05 * low, r.z]; seat = add(add(seat, fwd, -.13 * q - .03 * low), left, .02 * w * Math.sin(beat + 1.1));
  const feet = [1, 0].map(f => R.foot(f, t)), hips = turn(r.yaw + twist * .6, tip * .3, roll * .4); let over = 0; feet.forEach((a, i) => { const h = hipAt(hips, seat, i), d = Math.hypot(h[0] - a.x, h[2] - a.z); over = Math.max(over, h[1] - a.y - Math.sqrt(Math.max(.01, REACH * REACH - d * d))); });
  return { r, p, s, w, gy, F, fwd, left, beat, stop, beach, k, q, onGround, ready, low, mid, round, twist, tip, roll, seat, feet, hips, over }; };
// (that, worked out once for the whole way round and evened out, so her hips ease down before a long step and up after it. Never less than she needs: the most within 0.16 s, then smoothed inside that)
export const sink = (R, t) => { if (!R.sunk) { const n = Math.round(R.T * 50), at = i => (i + n) % n, over = Array.from({ length: n }, (_, i) => stance(R, i / n * R.T).over), near = (a, w, f) => a.map((_, i) => { let v = null; for (let j = -w; j <= w; j++) v = f(v, a[at(i + j)]); return v; }), even = a => near(a, 4, (v, x) => (v || 0) + x / 9); R.sunk = even(even(near(over, 8, (v, x) => v == null ? x : Math.max(v, x)))); }
  const n = R.sunk.length, x = (((t % R.T) + R.T) % R.T) / R.T * n, i = Math.floor(x); return mix(R.sunk[i % n], R.sunk[(i + 1) % n], x - i); };
// (she walks upright, the crate or no crate: Ash, 28 December 2026, "linda looks a bit too much like a hunchback when carrying". It was her stride more than her back: a foot stayed down for 76 cm of ground, so her hips
// had to ride 6 to 13 cm low the whole way. Short steps, and a heel that comes well up behind her (HEEL), keep her tall)
export function pose(R, t, gaze) {
  const { r, p, s, w, gy, F, fwd, left, beat, stop, beach, k, q, onGround, ready, low, mid, round, twist, tip, roll, seat, feet, hips } = stance(R, t), up = [0, 1, 0], grip = stop ? 1 - ease((k - .78) / .4) : 1; seat[1] -= sink(R, t);
  // the net: on her shoulder, or `ready` in both hands out in front, then `low` on the sand. At the van she looks `round` at the beach, and waves
  const sweep = beach ? curve(s, [[3.8, 0], [4.5, -.22], [5.3, .2], [5.8, 0]]) : 0, peek = beach ? curve(s, [[7, 0], [7.6, 1], [8.6, 1], [9.2, 0]]) : 0, wave = p.what === "van" ? mid(2.5, 5.3) : 0;
  const swing = (() => { const d = i => (feet[i].x - r.x) * fwd[0] + (feet[i].z - r.z) * fwd[2]; return clamp((d(0) - d(1)) * .16, -.09, .09); })(), chest = turn(r.yaw - swing + twist, tip, roll), bent = ease((tip - .1) / .35), trunk = add(add(seat, fwd, .035 * bent), up, .035 * bent), M = [];  // (bent over, her vest sits a little forward of her hips, clear of her legs)
  M[0] = put(chest, trunk); M[2] = put(hips, seat);
  // her head keeps level, and looks where she's going, at the net, or back at the beach
  const roam = w * (.16 * Math.sin(t * .62) + .1 * Math.sin(t * .27 + 1)), busy = Math.max(q, low, ready * .6), seen = (gaze?.k || 0) * (1 - busy), look = mix(roam + .55 * q + 1.18 * round + sweep * .5, gaze?.yaw || 0, seen), nod = mix(.01 + .4 * q + .42 * low + .16 * peek + .14 * ready - .04 * round, gaze?.tip || 0, seen), neck = out(chest, trunk, [0, BODY.neck[1] + .028, BODY.neck[2] - .012 * (1 - busy)]); M[1] = put(turn(r.yaw + look, nod + tip * .25, roll * .3 + .03 * Math.sin(t * .8)), neck);
  // legs
  feet.forEach((a, i) => { const side = i ? 1 : -1, h = hipAt(hips, seat, i), [b, c] = joint(h, [a.x, a.y, a.z], BODY.thigh, BODY.shin, add(turn(a.yaw).z, left, side * (.08 + .25 * q))), front = turn(a.yaw).z, n = 7 + i * 3; M[n] = limb(h, b, front, side); M[n + 1] = limb(b, c, front, side); M[n + 2] = put(turn(a.yaw, a.tip), c); });
  // the net
  const soft = turn(r.yaw - swing, tip * .45, roll), hold = out(chest, trunk, [-.165, .215, .265]), rested = way(soft, unit([.062, .69, -.72])), front = out(F, seat, [-.1, .13 + .1 * peek, .19]), raised = unit(way(F, [.16 + sweep, .22 + .2 * peek, .95])), kneel = out(F, seat, [-.05, .07, .25]);
  let hand = mix3(hold, front, ready), dir = unit(mix3(rested, add(raised, up, .5 * ready * (1 - ready)), ready)); if (low > 0) { const far = NET.up + NET.r - NET.grip, tx = kneel[0] + fwd[0] * 1.2 + left[0] * sweep * 1.4, tz = kneel[2] + fwd[2] * 1.2 + left[2] * sweep * 1.4, aim = sub([tx, R.ground(tx, tz) + .02, tz], kneel), flat = Math.hypot(aim[0], aim[2]), drop = clamp(aim[1], -far * .95, 0), run = Math.sqrt(far * far - drop * drop); hand = mix3(hand, kneel, low); dir = unit(mix3(dir, unit([aim[0] / flat * run, drop, aim[2] / flat * run]), low)); }
  const nx = unit(add(left, dir, -dot(left, dir))), net = { x: nx, y: dir, z: cross(nx, dir) }, butt = add(hand, dir, -NET.grip), hoop = add(butt, dir, NET.up); M[13] = put(net, butt);
  // (its bag hangs straight down, swings a little as she walks, and lies back along the sand when it's on it)
  { const lag = .07 * w * Math.sin(beat * 2 - .8) + .03 * Math.sin(t * 1.7), g = R.ground(hoop[0], hoop[2]) + .03, fall = Math.min(NET.deep, Math.max(.02, hoop[1] - g)), slack = NET.deep * .8 * ease(1 - fall / NET.deep), D = add(add([0, -fall, 0], fwd, -slack + lag), left, .03 * Math.sin(t * 1.3) * (1 - low)); M[14] = [...net.x.map(v => v * NET.r), 0, ...net.y.map(v => v * NET.r), 0, ...D, 0, ...hoop, 1]; }
  // the crate: hanging from her left hand (never further than her arm reaches, so her hand's always on it), or on the ground where she put it
  const sh = i => out(chest, trunk, [i ? BODY.shoulder[0] : -BODY.shoulder[0], BODY.shoulder[1], BODY.shoulder[2]]), LS = sh(1), long = (BODY.upper + BODY.fore) * .99, side = sub(add(add([r.x, 0, r.z], left, .335), fwd, .02 + .03 * w * Math.sin(beat + .4)), LS), carry = add(LS, [side[0], -Math.sqrt(Math.max(.05, long * long - side[0] ** 2 - side[2] ** 2)), side[2]]), reached = to => { const v = sub(to, LS), d = Math.hypot(...v); return d > long ? add(LS, v, long / d) : to; };
  const rest = stop && R.crates.get(p); let crate, knob;
  if (rest) { const G = turn(rest.yaw, rest.tip, rest.roll), o = [rest.x, rest.y, rest.z], top = out(G, o, [0, CRATE, 0]); if (onGround) { crate = put(G, o); knob = top; } else { const c = q, H = turn(r.yaw, rest.tip * c, rest.roll * c); knob = reached(mix3(carry, top, c)); crate = put(H, add(knob, H.y, -CRATE)); } }
  else { const H = turn(r.yaw - swing * .5, .05 * w * Math.sin(beat + 1.9), -.015 * w); knob = carry; crate = put(H, add(carry, H.y, -CRATE)); } M[15] = crate;
  // arms: the right hand always on the net, the left on the crate, the net or the van's door, or by her side
  const arm = (i, to, along, hint, n) => { const a = sh(i), [b, c] = joint(a, to, BODY.upper, BODY.fore, hint); M[n] = limb(a, b, i ? fwd : fwd, i ? -1 : 1); M[n + 1] = limb(b, c, along, i ? -1 : 1); };
  arm(0, hand, dir, way(F, [-.55, -.8, -.35]), 3);
  let to = out(chest, trunk, [.235, -.075, .07]), along = fwd, bend = way(F, [.5, -.55, -.7]); if (wave > 0) { const a = Math.sin((s - 2.5) * 9.5) * .085; to = mix3(to, out(chest, trunk, [.4 + a * .8, .67 - Math.abs(a) * .25, -.05 - a * .6]), wave); along = unit(mix3(fwd, way(chest, [-.8, 0, .6]), wave)); bend = mix3(bend, way(chest, [.7, -.8, -.25]), wave); } if (ready > 0) { to = mix3(to, add(butt, dir, NET.other - .11 * low), ready); along = unit(mix3(along, dir, ready)); } if (grip > 0) { to = mix3(to, knob, grip); along = unit(mix3(along, fwd, grip)); }
  arm(1, reached(to), along, bend, 5); M[16] = GONE; if (grip < .3 && ready < .3) { M[16] = M[6]; M[6] = GONE; }
  return M; }

// ---- the van, with the logo on it. Its own shape comes from the app (townVanParts), so the one you drive and the one parked here are the same van: `dress` gives its plain
// body the logo on both front doors and a back door, as part of it, so it's still one thing to draw
let art = null, picture = null;
// (every piece makes a texture of its own from the picture: they all take the first, so it's sent to the graphics chip once. And each piece is drawn once as the town opens, in view
// or not, so its shape, the picture and its shader are on the chip before you get there: nothing's sent as you walk up)
export const shared = mesh => { const mt = mesh.material; if (mt.map) { if (picture) mt.map = picture; else picture = mt.map; } mesh.frustumCulled = false; mesh.onBeforeRender = () => { mesh.frustumCulled = true; delete mesh.onBeforeRender; }; };
export function dress(body) { if (!art?.logo) return body; const S = shape(), lift = [1.45, 1.45, 1.45]; for (const s of [-1, 1]) S.badge([s * 1.01, 1.09, 1.105], [s, 0, 0], [0, 1, 0], .262, lift); S.badge([-.37, 1.05, -2.53], [0, 0, -1], [0, 1, 0], .27, lift);  // (lift: a wall in shade gets little light in the town, and the logo's mostly dark)
  const n = body.positions.length / 3, k = S.I.length, long = (A, B, w) => { const o = new Float32Array((n + k) * w); if (A) o.set(A); S.I.forEach((v, i) => { for (let j = 0; j < w; j++) o[(n + i) * w + j] = B[v * w + j]; }); return o; }, uvs = long(null, S.U, 2); for (let i = 0; i < n; i++) { uvs[i * 2] = WHITE[0]; uvs[i * 2 + 1] = WHITE[1]; }
  return { ...body, positions: long(body.positions, S.P, 3), normals: long(body.normals, S.N, 3), colors: long(body.colors, S.K, 3), uvs, map: art, onMesh: shared }; }
// the logo, in before the town is (or not at all: everything else still comes)
export async function load(base = import.meta.url) { if (art) return art; let logo = null; try { const im = new Image(); im.src = new URL("bunurong-wildlife-care.webp?v=1", base).href; await Promise.race([im.decode(), new Promise((_, no) => setTimeout(no, 8000, new Error("too slow")))]); logo = im; } catch (e) { console.warn("Inverloch: Bunurong Wildlife Care's logo could not be loaded", e); }
  art = paintArt(document.createElement("canvas"), logo); art.logo = !!logo; art.kept = true; return art; }  // (kept: her vest's logo is on other people's shirts too, and the next town uses it again)

// ---- into the town. `van`: the van's own pieces (its body, then the two halves of its flash), if it's only to be looked at. In Explore it's one to drive, so the app has it (TOWN_RIDES)
// and there are none here. `grid`: what you can't walk or drive through
export function install(T, m, { van = [], grid = null } = {}) {
  const P = { frame() {}, dispose() {} }; if (!m.addParts || !m.groundAt || !art) return P;
  const ground = (x, z) => T.footY ? T.footY(x, z) : m.groundAt(x, z), box = document.getElementById("bsTown") || document.body, nv = van.length, made = {}; let pool = {};
  // the van, on its four wheels
  const lay = () => { const [a, b, c, d] = [[.88, 1.6], [-.88, 1.6], [.88, -1.55], [-.88, -1.55]].map(p => ground(...beside(...p))); return put(turn(VAN.h, Math.atan2((c + d - a - b) / 2, 3.15), Math.atan2((a + c - b - d) / 2, 1.76)), [VAN.x, (a + b + c + d) / 4 + .015, VAN.z]); };
  // (hold: stopped to talk, P.hold. She turns to you, and goes on from where she'd got to when you've finished, a bit quicker till she's back where everyone else sees her. behind: by how much, in seconds)
  let R = routine(ground), body = lay(), start = 0, last = 0, gone = 0, flash = -1, on = true, behind = 0, hold = null; const clock = () => hold ? hold.t : Date.now() / 1000 - behind; const now0 = pose(R, Date.now() / 1000), gaze = { yaw: 0, tip: 0, k: 0 };
  // (the pieces that come in pairs are one shape used twice, on the graphics chip too. A town swapped in when the graphics change makes its own, from the first piece on)
  const list = [...van.map((q, i) => ({ ...q, matrix: i === 2 ? GONE : body })), ...ORDER.map((k, i) => ({ ...(made[k] ||= PIECES[k]().part({ map: art })), matrix: now0[i], onMesh(mesh) { if (!i) pool = {}; mesh.name = "linda-" + k; if (k === "foot" || k === "open") mesh.castShadow = false; if (pool[k]) { mesh.geometry.dispose(); mesh.geometry = pool[k]; } else pool[k] = mesh.geometry; shared(mesh); } }))]; list.apart = true;
  const H = m.addParts(list); if (nv) grid?.worldBox(VAN.x, VAN.z, VAN.h, 1.98, 5.1);
  const tag = Object.assign(document.createElement("div"), { className: "bs-peer bs-mayor", textContent: NAME, hidden: true }); box.append(tag); let said = "";
  // where a spot is on the screen, or null behind you (as the other locals' names)
  const seen = (c, x, y, z) => { const w = box.clientWidth, h = box.clientHeight, f = 1 / Math.tan((m.fov ? m.fov() : 50) * Math.PI / 360), cp = Math.cos(c.pitch), F = [-Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp], X = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], Y = cross(X, F), d = [x - c.x, y - c.y, z - c.z], far = dot(d, F); return far < 1 ? null : [Math.round(w / 2 + dot(d, X) / far * f * h / 2), Math.round(h / 2 - dot(d, Y) / far * f * h / 2)]; };
  const away = () => { for (let i = 0; i < ORDER.length; i++) H.setMatrix(nv + i, GONE); };
  const tick = () => { const c = m.getCamera?.(), now = performance.now(); if (!c) return; if (!start) { start = now; R = routine(ground); body = lay(); if (nv) H.setMatrix(0, body); flash = -1; }  // (measured again now everything's laid)
    // the van's yellow lights, always on: one half, then the other, about four times a second
    const lit = nv > 2 && Math.hypot(c.x - VAN.x, c.z - VAN.z) < FAR ? Math.floor(now / 260) % 2 : flash; if (lit !== flash) { flash = lit; for (const i of [0, 1]) H.setMatrix(1 + i, i === lit ? body : GONE); }
    // (she's left where she is for the first while, however far off, so she's been drawn once behind the loading screen and nothing's sent to the graphics chip as you walk up)
    const t = clock(), r = R.root(t), y = R.level(t), dx = c.x - r.x, dz = c.z - r.z, d = Math.hypot(dx, dz, c.y - y), near = d < NEAR || now - start < 15000;
    // (put away twice, 2 s apart: smallThings in join-parts.mjs switches what it had hidden back on once it sees it's moved)
    if (!near) { behind = 0; hold = null; if (on) { on = false; gone = now; away(); if (!tag.hidden) tag.hidden = true; } else if (gone && now - gone > 2000) { gone = 0; away(); } return; }
    if (d > 45 && on && now - last < 45) return; const dt = Math.min(.1, (now - last) / 1000); last = now; on = true; const flat = Math.hypot(dx, dz); let way = r.yaw;
    if (hold) { const h = hold, you = Math.atan2(dx, dz), off = wrap((h.done ? r.yaw : you) - h.yaw); if (Math.abs(off) > (h.done ? .02 : .6) && (h.done || flat > .6)) h.turning = true; if (h.turning) { const by = clamp(off, -3 * dt, 3 * dt); h.yaw += by; h.step += dt * 9; if (Math.abs(off) < .04) { h.turning = false; h.step = 0; } }
      h.k = clamp(h.k + (h.done && !h.turning ? -dt : dt) / .4, 0, 1); behind = Date.now() / 1000 - h.t; if (h.done && h.k <= 0) hold = null; else way = h.yaw; } else if (behind) behind = Math.max(0, behind - dt * .35);
    // she looks at you when you're close, if you're not behind her
    const to = wrap(Math.atan2(dx, dz) - way), want = flat > .5 && flat < 6 && Math.abs(to) < 1.5 ? .92 : 0; gaze.k += (want - gaze.k) * Math.min(1, dt * 3.5); if (want) { gaze.yaw += (clamp(to, -1.25, 1.25) - gaze.yaw) * Math.min(1, dt * 6); gaze.tip += (clamp(Math.atan2(y + 1.55 - c.y, flat), -.45, .45) - gaze.tip) * Math.min(1, dt * 6); }
    let M = pose(R, t, gaze); if (hold?.k) M = between(M, pose(standing(R, r.x, r.z, hold.yaw, hold.step), now / 1000, gaze), ease(hold.k)); for (let i = 0; i < M.length; i++) H.setMatrix(nv + i, M[i]);
    const s = d < 60 ? seen(c, r.x, y + 2.02, r.z) : null, where = s ? `translate(${s[0]}px, ${s[1]}px) translate(-50%, -100%)` : ""; if (tag.hidden !== !s) tag.hidden = !s; if (s && where !== said) tag.style.transform = said = where; };
  P.frame = () => { try { tick(); } catch (e) { P.frame = () => {}; tag.hidden = true; console.warn("Inverloch: Linda and the wildlife van stopped", e); } };  // (never the whole town with them)
  // stopped for a chat, or on her way again (inverloch-linda.mjs). Only where you are: everyone else sees her carry on
  P.hold = yes => { if (yes) { if (hold) hold.done = false; else { const t = clock(), r = R.root(t); hold = { t, yaw: r.yaw, k: 0, step: 0, turning: false, done: false }; } } else if (hold) hold.done = true; };
  P.dispose = () => { tag.remove(); try { H.remove(); } catch {} }; P.tag = tag; P.at = () => R.root(clock()); P.high = () => R.level(clock()); P.routine = () => R; return P; }
