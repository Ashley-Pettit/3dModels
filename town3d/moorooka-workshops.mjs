// Moorooka's workshops: the back streets off Ipswich Road, a street at a time, Kensal Street first (Ash, 24 December 2026: "Spin up lots of agents to assign work not done yet"). Every shed
// in them was a two-storey block with rows of house windows.
//
// Where they stand is the survey's (town.json's outlines), and which is which is Queensland's address register. What they look like was looked at, measured off and drawn by hand: no picture of
// anyone's is in here, and names are plain letters, not logos. The date of the picture each place was drawn from is over it, below: always the newest that shows it, 2024's only where there's
// nothing newer, and nothing from before that (Ash, 24 December 2026). A name is only on a sign if the business's own site or a local directory has it at that address.
// What's a guess says so. More in README.md, "Moorooka: the workshops off Ipswich Road".
//
// Kept light: a street is one mesh of shapes with one small striped picture for all its iron, roller doors and blockwork, and one picture for its signs and windows. So a street that's out of
// sight isn't drawn, however many sheds it has.

// ---- the sheds. at: the middle of the survey's outline, which is how the model knows its own building to leave out; p: the walls, corner by corner (the survey's, but where the comment says)
export const SITES = {
  kensal: {
    k1: { at: [-634.55, -657.6], p: [[-632.3, -647.6], [-629.1, -656.6], [-626.3, -655.6], [-620.5, -672.0], [-637.5, -678.0], [-647.1, -651.0], [-642.1, -649.2], [-641.5, -650.8]] },
    k7: { at: [-667.84, -671.08], p: [[-675.95, -675.65], [-659.6, -670.2], [-654.8, -684.9], [-671.0, -690.6]] },  // (the closed part of it: the rest is an open bay under two roofs on posts)
    k11: { at: [-684.88, -677.92], p: [[-672.6, -687.7], [-688.8, -693.5], [-697.2, -668.1], [-680.9, -662.4]] },
    k15: { at: [-703, -679], p: [[-712.4, -676.3], [-708.2, -674.9], [-709.3, -671.6], [-702.9, -669.3], [-701.8, -672.7], [-696.8, -670.9], [-688.7, -695.5], [-703.9, -700.8]] },
    k17: { at: [-715.22, -691.43], p: [[-730.2, -680.3], [-715.8, -675.6], [-710.1, -692.6], [-708.6, -692.2], [-705.4, -701.4], [-721.2, -706.5]] },
    k19: { at: [-734.08, -696.12], p: [[-721.8, -706.4], [-737.4, -711.8], [-746.4, -685.9], [-730.7, -680.4]] },
    k21: { at: [-751.25, -703.2], p: [[-763.95, -691.5], [-748.35, -686.1], [-739.1, -713.0], [-754.9, -718.4]] },  // (its front stands 2 m further out than the survey has it)
    k25b: { at: [-768.68, -708.27], p: [[-778.3, -705.8], [-771.2, -703.3], [-773.1, -697.4], [-763.6, -694.2], [-755.1, -720.0], [-771.8, -726.1]] },  // (and this one's, 1.5 m)
    k25a: { at: [-784.35, -713.65], p: [[-772.3, -726.3], [-787.6, -731.8], [-796.4, -706.6], [-786.2, -703.2], [-784.9, -708.0], [-778.7, -706.0]] },
    k29: { at: [-804.75, -728.23], p: [[-788.3, -731.6], [-820.4, -742.9], [-816.3, -723.0], [-794.0, -715.4]] },
    k20: { at: [-764.73, -643.6], p: [[-776.7, -629.3], [-763.9, -624.6], [-752.8, -657.9], [-765.5, -662.6]] },
    k22: { at: [-790.35, -652.89], p: [[-776.8, -631.4], [-766.0, -662.8], [-786.7, -670.3], [-788.0, -665.8], [-797.0, -669.1], [-807.2, -643.2], [-800.3, -640.8], [-800.8, -639.7]] },
  },
};
// buildings the survey has that aren't there now: 12 Kensal Street's house is a car park (overhead, 17 November 2025)
export const CLEARED = [[-717.4, -634.2]];
// what the town planted in these yards when it took them for houses' (flower beds, wheelie bins): left out, each by where it starts
export const clear = [[-680.3, -662.6, .3], [-672.9, -689.7, .3]];
const AT = [...Object.values(SITES).flatMap(s => Object.values(s).map(q => q.at)), ...CLEARED];
export const gone = (x, z) => AT.some(([a, b]) => Math.abs(a - x) < 0.6 && Math.abs(b - z) < 0.6);

// ---- fences: [kind, corners, height]. w: chain link on galvanised posts, with three strands of barbed wire over it if it's 2 m or more
export const FENCES = {
  kensal: [["w", [[-664.7, -655.2], [-660.1, -668.6]], 2.1], ["w", [[-664.7, -655.2], [-669.1, -656.7]], 2.1], ["w", [[-674.4, -658.4], [-676.0, -663.0]], 2.1], ["w", [[-676.8, -659.3], [-681.6, -660.9]], 2.1]],
};
// solid things in the yards: [x, z, half its length, half its width, the way it lies (degrees round from east, clockwise from above)]
export const BLOCKS = { kensal: [[-663.0, -661.7, 2.9, 1.05, 98], [-662.6, -668.4, 1.2, .6, 75], [-666.9, -658.6, 1.3, .6, 18], [-669.6, -659.6, .9, .7, 18], [-715.6, -668.4, .1, .1, 0], [-714.3, -672.1, .1, .1, 0], [-689.6, -663.1, 6.3, .75, 19], [-700, -670.5, 2.4, .4, 20]] };

// ---- shapes on the ground, by their corners [x, z]
const mix = (a, b, t) => a + (b - a) * t;
const area = P => P.reduce((t, q, i) => { const r = P[(i + 1) % P.length]; return t + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
// the part of a shape where f is 0 or more (f changes evenly from corner to corner)
const cut = (P, f) => { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = f(a), v = f(b); if (u >= 0) out.push(a); if (u >= 0 !== v >= 0) { const t = u / (u - v); out.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } }); return out; };
// a shape in triangles
const ears = P => { const Q = [...P], out = [], k = Math.sign(area(P)) || 1, X = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * k;
  for (let n = 0; Q.length > 2 && n < 60; n++) { const i = Q.findIndex((b, j) => { const a = Q[(j + Q.length - 1) % Q.length], c = Q[(j + 1) % Q.length]; return X(a, b, c) > 1e-7 && !Q.some(p => p !== a && p !== b && p !== c && X(a, b, p) > 0 && X(b, c, p) > 0 && X(c, a, p) > 0); }); if (i < 0) break; out.push([Q[(i + Q.length - 1) % Q.length], Q[i], Q[(i + 1) % Q.length]]); Q.splice(i, 1); } return out; };
// a shape with each side moved out by e(side) metres
const grow = (P, e) => { const s = Math.sign(area(P)) || 1, L = P.map((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, o = e(i) * s; return [a[0] + z * o, a[1] - x * o, x, z]; });
  return P.map((_, i) => { const p = L[(i + P.length - 1) % P.length], q = L[i], d = p[2] * q[3] - p[3] * q[2]; if (Math.abs(d) < 1e-3) return [q[0], q[1]]; const t = ((q[0] - p[0]) * q[3] - (q[1] - p[1]) * q[2]) / d; return [p[0] + p[2] * t, p[1] + p[3] * t]; }); };
// one side of a shed, left and right as you stand facing it from outside
export const side = (p, i) => { const a = p[i], b = p[(i + 1) % p.length]; return area(p) > 0 ? [b, a] : [a, b]; };

// ---- the striped picture: a band each for ribbed iron, corrugated iron, a roller door's slats, blockwork, brick, weatherboards and solar panels. PER: how many metres each is across. The
// stripes only run one way, so one small picture does walls, roofs and doors, turned whichever way it's asked, and the colour's in the shape
const BANDS = ["flat", "rib", "corr", "slat", "block", "brick", "board", "solar"], PER = { flat: 1, rib: .8, corr: .76, slat: .8, block: .8, brick: .86, board: 1.2, solar: 1.05 }, UPRIGHT = new Set(["flat", "rib", "corr", "solar"]);
let stripes = null;
const striped = () => { if (stripes) return stripes; const c = stripes = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d"), R = (band, x0, x1, col) => { g.fillStyle = col; g.fillRect(x0, BANDS.indexOf(band) * 32, x1 - x0, 32); };
  for (const b of BANDS) R(b, 0, 128, "#ffffff"); for (let i = 0; i < 4; i++) { const x = i * 32; R("rib", x, x + 32, "#efefef"); R("rib", x + 1, x + 4, "#a6a6a6"); R("rib", x + 4, x + 10, "#ffffff"); R("rib", x + 10, x + 12, "#c9c9c9"); R("block", x, x + 32, "#f6f6f6"); R("block", x, x + 2, "#b9b9b9"); }
  for (let x = 0; x < 128; x++) { const v = Math.round(222 + 33 * Math.cos(x / 12.8 * 6.2832)); R("corr", x, x + 1, `rgb(${v},${v},${v})`); } for (let i = 0; i < 8; i++) { R("slat", i * 16, i * 16 + 16, "#ececec"); R("slat", i * 16, i * 16 + 3, "#8d8d8d"); R("slat", i * 16 + 3, i * 16 + 6, "#ffffff"); }
  for (let i = 0; i < 10; i++) { R("brick", i * 12.8, i * 12.8 + 12.8, i % 2 ? "#f4f4f4" : "#ffffff"); R("brick", i * 12.8, i * 12.8 + 2, "#c2c2c2"); } for (let i = 0; i < 6; i++) { R("board", i * 21.33, i * 21.33 + 21.33, "#f7f7f7"); R("board", i * 21.33, i * 21.33 + 3, "#a4a4a4"); }
  R("solar", 0, 128, "#1b2742"); for (let i = 1; i < 6; i++) R("solar", i * 21.33, i * 21.33 + 1.5, "#33425f"); R("solar", 0, 5, "#a9b1b9"); return c; };

// ---- colours. They're the ones in the pictures, with the town's light worked back out: at midday, which is how the town opens, a wall in the shade gets a fifth of the light a roof does, and the
// tone curve then takes a slice off every colour, so used plainly a slate blue wall came out near black. These are Moorooka's own sun, sky and curve (three.js's neutral one). How bright a thing
// ends up goes by how much sun is on it: half of what it is in the picture for a wall in the shade, nine tenths for a flat roof, so the light and shade are still the town's
const SUN = [.1248, .9235, -.3628], LIFT = 2.6, MEAN = [1, .826, .75, .761, .895, .888, .851, 1];  // (MEAN: how light each band of the striped picture is, all in all)
const sunOn = (x, y, z) => Math.max(0, x * SUN[0] + y * SUN[1] + z * SUN[2]);
export const asSeen = ([r, g, b], x, y, z, mean = 1) => { const q = sunOn(x, y, z), k = .5 + .42 * q, h = y * .5 + .5, t = [r * k, g * k, b * k], m = Math.min(...t), off = m < .04 ? Math.sqrt(m / 6.25) - m : .04, c = t.map((v, i) => (v + off) / (([.266, .323, .188][i] + [.392, .484, .812][i] * h) * .3979 + [.9868, .8842, .7135][i] * q) / mean), top = Math.max(...c) / LIFT; return top > 1 ? c.map(v => v / top) : c; };
// a painted sign or window, the same, for the way it faces. It's kept at 1/LIFT and the mesh puts that back, as a picture can't be brighter than white
const toned = new Map(), tone = (cv, x, z) => { const q = Math.round(sunOn(x, 0, z) * 5) / 5; let v = toned.get(cv); if (!v) toned.set(cv, v = {}); if (v[q]) return v[q]; const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const g = c.getContext("2d"); g.drawImage(cv, 0, 0); const D = g.getImageData(0, 0, c.width, c.height); if (!D?.data) return v[q] = c;
  const px = D.data, L = [.1838 + .9868 * q, .2247 + .8842 * q, .2363 + .7135 * q].map(l => l * LIFT), k = .5 + .42 * q, lin = Float32Array.from({ length: 256 }, (_, i) => (i > 10 ? ((i / 255 + .055) / 1.055) ** 2.4 : i / 3294.6) * k), out = i => Math.round(255 * (i > .0031308 ? 1.055 * Math.min(1, i) ** (1 / 2.4) - .055 : i * 12.92)); let last = -1, a, b, d;
  for (let i = 0; i < px.length; i += 4) { const key = px[i] << 16 | px[i + 1] << 8 | px[i + 2]; if (key !== last) { last = key; const R = lin[px[i]], G = lin[px[i + 1]], B = lin[px[i + 2]], m = Math.min(R, G, B), o = m < .04 ? Math.sqrt(m / 6.25) - m : .04; a = out((R + o) / L[0]); b = out((G + o) / L[1]); d = out((B + o) / L[2]); } px[i] = a; px[i + 1] = b; px[i + 2] = d; } g.putImageData(D, 0, 0); return v[q] = c; };

// ---- what a street's drawn with: K is the shared kit (moorooka-strip.mjs), and everything below draws on the line it's on
function works(K0, kit, m) {
  const { rgb, shade, line } = kit, P = [], N = [], C = [], U = []; let F = null; const K = { ...K0, pic: (x0, x1, y0, y1, o, cv) => K0.pic(x0, x1, y0, y1, o, tone(cv, F.n[0], F.n[1])) };
  const tri = (a, b, c, col, v, ua = 0, ub = 0, uc = 0) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-7) return; nx /= l; ny /= l; nz /= l;
    col = asSeen(col, nx, ny, nz, MEAN[Math.round((1 - v) * 8 - .5)]); P.push(...a, ...b, ...c); N.push(nx, ny, nz, nx, ny, nz, nx, ny, nz); C.push(...col, ...col, ...col); U.push(ua, v, ub, v, uc, v); };
  const V = pat => 1 - (BANDS.indexOf(pat) + .5) / 8;
  const quad = (a, b, c, d, hex, pat = "flat", ua = 0, ub = 0, uc = 0, ud = 0) => { const col = rgb(hex), v = V(pat); tri(a, b, c, col, v, ua, ub, uc); tri(a, c, d, col, v, ua, uc, ud); };
  const at = (x, y, o = 0) => [F.l[0] + F.X[0] * x + F.n[0] * o, y, F.l[1] + F.X[1] * x + F.n[1] * o], land = (x, o = 0) => { const p = at(x, 0, o); return m.groundAt(p[0], p[2]); };
  const on = (L, fn) => { const was = F; F = Array.isArray(L) ? line(...L) : L; try { return K.use(F, () => fn(F.len)); } finally { F = was; } };
  const place = (x, z, deg, fn) => { const a = deg * Math.PI / 180; return on([[x, z], [x + Math.cos(a), z + Math.sin(a)]], () => fn(m.groundAt(x, z) + .09)); };  // (x runs the way it points, o to its right)
  const deep = (x0, x1, o = 0) => Math.min(land(x0, o), land(x1, o), land((x0 + x1) / 2, o)) - .5;
  // a wall from x0 to x1, y0 to y1 (y1 at its left end, y2 at its right), o out from the line
  const wall = (x0, x1, y0, y1, o, hex, pat = "flat", y2 = y1) => { if (x1 - x0 < .01) return; const p = PER[pat], h = UPRIGHT.has(pat); quad(at(x0, y0, o), at(x1, y0, o), at(x1, y2, o), at(x0, y1, o), hex, pat, h ? x0 / p : y0 / p, h ? x1 / p : y0 / p, h ? x1 / p : y2 / p, h ? x0 / p : y1 / p); };
  // the top of a wall that stands up past the roof: its cap, and its back (each a hair over the last: two meet at every corner, and level they'd flicker)
  let caps = 0; const coping = (x0, x1, y, hex, back = .8, t = .2, y2 = y) => { const u = caps++ % 3 * .012; y += u; y2 += u; quad(at(x0, y, .03), at(x1, y2, .03), at(x1, y2, -t), at(x0, y, -t), hex); quad(at(x1, y2 - back, -t), at(x0, y - back, -t), at(x0, y, -t), at(x1, y2, -t), hex); quad(at(x0, y - .1, .03), at(x1, y2 - .1, .03), at(x1, y2, .03), at(x0, y, .03), hex); for (const [x, h, s] of [[x0, y, 0], [x1, y2, 1]]) { const q = [at(x, h - back, -t), at(x, h - back, .03), at(x, h, .03), at(x, h, -t)]; quad(...(s ? [q[1], q[0], q[3], q[2]] : q), hex); } };
  // a wall with openings in it: each [from, to, its head, what's in it, how far back, its foot]. What's in it: a colour is a roller door, [a colour, how far up] one that's open, a picture is glass, null is dark
  const front = (x0, x1, top, hex, pat, list = [], o = 0) => { const lo = deep(x0, x1, o); let x = x0;
    for (const [a, b, head, fill, back = .28, foot] of list) { wall(x, a, lo, top, o, hex, pat); wall(a, b, head, top, o, hex, pat); if (foot != null) wall(a, b, lo, foot, o, hex, pat); const f = foot ?? lo, d = o - back, j = shade(hex, .8); x = b;
      quad(at(a, f, o), at(a, f, d), at(a, head, d), at(a, head, o), j); quad(at(b, f, d), at(b, f, o), at(b, head, o), at(b, head, d), j); quad(at(a, head, d), at(b, head, d), at(b, head, o), at(a, head, o), j); if (foot != null) quad(at(a, foot, o), at(b, foot, o), at(b, foot, d), at(a, foot, d), j);
      if (typeof fill === "string") wall(a, b, f, head, d, fill, "slat"); else if (!fill) wall(a, b, f, head, d, "#15181b"); else if (Array.isArray(fill)) { wall(a, b, f, head, d - .02, "#15181b"); wall(a, b, mix(head, land((a + b) / 2, o), 1 - fill[1]), head, d, fill[0], "slat"); } else K.pic(a, b, foot ?? land((a + b) / 2, o) + .06, head, d, fill); }
    wall(x, x1, lo, top, o, hex, pat); };
  // a roller door on the face of a wall that's already there, in its frame
  const roller = (x0, x1, head, hex, frame = "#5a5f62") => { const lo = deep(x0, x1); wall(x0 - .12, x1 + .12, lo, head + .14, .02, frame); wall(x0, x1, lo, head, .045, hex, "slat"); };
  // a shed on its corners p. roof: [the side its ridge runs along, [[metres in from that side, height], ...], colour, stripes] (a third number in a pair is that strip's own colour). sides: what's
  // different about one: false (drawn some other way, or against its neighbour), or { hex, pat, top (it stands up past the roof to there), cap, over (how far the roof hangs out) }
  const shed = (p, { hex, pat = "rib", roof: [ri, prof, rhex, rpat = "rib"], sides = {}, trim = "#d5d9d7", over = .12 }) => {
    const n = p.length, A = p[ri], B = p[(ri + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], mid = p.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]), k = Math.sign((mid[0] - A[0]) * -t[1] + (mid[1] - A[1]) * t[0]) || 1, v = [-t[1] * k, t[0] * k];
    const D = q => (q[0] - A[0]) * v[0] + (q[1] - A[1]) * v[1], plane = (i, d) => { const [a, y] = prof[i], [b, z] = prof[i + 1]; return y + (z - y) * (d - a) / (b - a); }, H = d => { let i = 0; while (i < prof.length - 2 && d > prof[i + 1][0]) i++; return plane(i, d); }, lo = Math.min(...p.map(q => m.groundAt(q[0], q[1]))) - .6;
    const steps = (a, b) => { const u = D(a), w = D(b), c = [0, 1]; for (const [d] of prof.slice(1, -1)) { const s = (d - u) / (w - u); if (s > .002 && s < .998) c.push(s); } return c.sort((x, y) => x - y).map(s => [s, H(mix(u, w, s))]); }, hang = i => sides[i] === false || sides[i]?.top ? 0 : sides[i]?.over ?? over;
    p.forEach((_, i) => { const q = sides[i]; if (q === false) return; const E = side(p, i), S = steps(...E); on(E, L => { if (q?.top) { wall(0, L, lo, q.top, 0, q.hex ?? hex, q.pat ?? pat); coping(0, L, q.top, q.cap ?? trim, Math.max(.3, q.top - Math.min(...S.map(s => s[1])) + .1)); for (let j = 0; j + 1 < S.length; j++) if (S[j][1] > q.top || S[j + 1][1] > q.top) wall(L * S[j][0], L * S[j + 1][0], q.top, Math.max(q.top, S[j][1]), 0, q.hex ?? hex, q.pat ?? pat, Math.max(q.top, S[j + 1][1])); } else for (let j = 0; j + 1 < S.length; j++) wall(L * S[j][0], L * S[j + 1][0], lo, S[j][1], 0, q?.hex ?? hex, q?.pat ?? pat, S[j + 1][1]); }); });
    const G = grow(p, hang), alongside = q => (q[0] - A[0]) * t[0] + (q[1] - A[1]) * t[1], per = PER[rpat], lift = .03;
    for (let i = 0; i + 1 < prof.length; i++) { let Q = G; if (i) Q = cut(Q, q => D(q) - prof[i][0]); if (i + 2 < prof.length) Q = cut(Q, q => prof[i + 1][0] - D(q)); if (Q.length < 3) continue; const col = rgb(prof[i][2] ?? rhex), X = q => [q[0], plane(i, D(q)) + lift, q[1]];
      for (const T of ears(Q)) { const [a, b, c] = area(T) > 0 ? [T[0], T[2], T[1]] : T; tri(X(a), X(b), X(c), col, V(rpat), alongside(a) / per, alongside(b) / per, alongside(c) / per); } }
    G.forEach((_, i) => { if (!hang(i)) return; const E = side(G, i), S = steps(...E); on(E, L => { for (let j = 0; j + 1 < S.length; j++) { const [a, y] = S[j], [b, z] = S[j + 1]; quad(at(L * a, y - .17, .004), at(L * b, z - .17, .004), at(L * b, z + .06, .004), at(L * a, y + .06, .004), trim); } }); });
    // rows of solar panels laid on it, or anything else flat: [from, to (along that side), in from it, to there, colour, stripes]
    return { H, lay: (a, b, c, d, hex = "#ffffff", pat = "solar", up = .1) => { const X = (s, e) => [A[0] + t[0] * s + v[0] * e, H(e) + up, A[1] + t[1] * s + v[1] * e], q = [X(a, c), X(b, c), X(b, d), X(a, d)], f = area([[q[0][0], q[0][2]], [q[1][0], q[1][2]], [q[2][0], q[2][2]]]) > 0, w = PER[pat]; f ? quad(q[3], q[2], q[1], q[0], hex, pat, a / w, b / w, b / w, a / w) : quad(...q, hex, pat, a / w, b / w, b / w, a / w); },
      spot: (a, d) => [A[0] + t[0] * a + v[0] * d, H(d), A[1] + t[1] * a + v[1] * d] }; };
  // a flat roof on its corners, y at its top: an awning or a carport, t thick
  const lid = (p, y, hex, t = .18, under = shade(hex, .8)) => { const c = rgb(hex), u = rgb(under); for (const T of ears(p)) { const [a, b, d] = area(T) > 0 ? [T[0], T[2], T[1]] : T, X = (q, h) => [q[0], h, q[1]]; tri(X(a, y), X(b, y), X(d, y), c, V("flat")); tri(X(a, y - t), X(d, y - t), X(b, y - t), u, V("flat")); } p.forEach((_, i) => on(side(p, i), L => wall(0, L, y - t, y, 0, hex))); };
  // a round thing seen from its side, for wheels: middle (x, y, o), r across
  const disc = (x, y, o, r, hex, n = 8) => { const c = rgb(hex), q = i => at(x + Math.cos(i * 6.2832 / n) * r, y + Math.sin(i * 6.2832 / n) * r, o); for (let i = 1; i + 1 < n; i++) tri(q(0), q(i), q(i + 1), c, V("flat")); };
  const box = K.box, wheels = (xs, o, r, y, hub = "#8d9396") => { for (const x of xs) for (const s of [-1, 1]) { disc(x, y + r, s * o, r, "#1a1c1d"); disc(x, y + r, s * (o + .02), r * .55, hub, 6); } };

  // ---- what stands about
  const post = (x, z, r, h, hex) => { const y = m.groundAt(x, z); K.bar([x, y - .3, z], [x, y + h, z], r, r, 5, hex); };
  const fence = ([kind, pts, h = 1.8]) => { for (let i = 0; i + 1 < pts.length; i++) on([pts[i], pts[i + 1]], L => { const n = Math.max(1, Math.round(L / 2.8)), g = "#a3a9ab"; if (kind !== "w") return; for (let j = 0; j <= n; j++) { const x = L * j / n, y = land(x); wall(x - .035, x + .035, y - .3, y + h, .035, g); quad(at(x + .035, y - .3, .035), at(x + .035, y - .3, -.035), at(x + .035, y + h, -.035), at(x + .035, y + h, .035), g); }
    for (let j = 0; j < n; j++) { const a = L * j / n, b = L * (j + 1) / n, ya = land(a), yb = land(b), w = (r, t) => quad(at(a, ya + r - t, 0), at(b, yb + r - t, 0), at(b, yb + r + t, 0), at(a, ya + r + t, 0), g); w(.08, .012); w(h * .33, .008); w(h * .62, .008); w(h >= 2 ? h - .36 : h - .03, .025); if (h >= 2) for (const r of [h - .24, h - .13, h - .02]) w(r, .007); } }); };
  const pallets = (x, z, deg, n, hex = "#b8925e") => place(x, z, deg, y => { const h = n * .145; box(-.58, .58, y, y + h, -.58, .58, hex, "ulrfb"); for (const [a, b, o, f] of [[-.58, .58, .58, 1], [-.58, .58, -.58, -1]]) f > 0 ? wall(a, b, y, y + h, o, hex, "slat") : quad(at(b, y, o), at(a, y, o), at(a, y + h, o), at(b, y + h, o), hex, "slat", y / .8, y / .8, (y + h) / .8, (y + h) / .8); for (const s of [-1, 1]) { const e = s * .58; quad(at(e, y, s * .58), at(e, y, -s * .58), at(e, y + h, -s * .58), at(e, y + h, s * .58), shade(hex, .9), "slat", y / .8, y / .8, (y + h) / .8, (y + h) / .8); } });
  const crate = (x, z, deg, w, d, h, hex = "#c39a66", up = 0) => place(x, z, deg, y => box(-w / 2, w / 2, y + up, y + up + h, -d / 2, d / 2, hex, "u"));
  const bike = (x, z, deg, hex) => place(x, z, deg, y => { for (const f of [-.66, .66]) { disc(f, y + .3, .03, .3, "#17191b"); disc(f, y + .3, .045, .15, "#7d8386", 5); } box(-.1, .42, y + .6, y + .9, -.13, .13, hex, "ul"); box(-.8, -.08, y + .68, y + .8, -.1, .1, "#1c1e20", "u"); box(-.25, .3, y + .24, y + .62, -.1, .1, "#43474a", "udt"); quad(at(.34, y + 1, -.3), at(.34, y + 1, .3), at(.44, y + .97, .3), at(.44, y + .97, -.3), "#24272a"); });
  const van = (x, z, deg, hex) => place(x, z, deg, y => { box(-2.7, 1.5, y + .38, y + 2.35, -.98, .98, hex, "u"); box(1.5, 2.75, y + .38, y + 1.15, -.98, .98, hex, "ul"); const g = "#26313a"; quad(at(2.45, y + 1.15, .95), at(2.45, y + 1.15, -.95), at(1.52, y + 2.3, -.9), at(1.52, y + 2.3, .9), g); for (const s of [-1, 1]) { const T = [at(1.52, y + 1.15, s * .96), at(2.45, y + 1.15, s * .96), at(1.52, y + 2.3, s * .93)]; tri(...(s > 0 ? T : [T[0], T[2], T[1]]), rgb(g), V("flat")); } wheels([-1.75, 1.85], 1.0, .34, y); });
  const forklift = (x, z, deg, hex = "#d9a92a") => place(x, z, deg, y => { box(-1.05, .5, y + .22, y + 1.0, -.52, .52, hex, "u"); box(-1.03, -.75, y + 1.01, y + 1.2, -.5, .5, "#2a2d2f", "u"); for (const a of [-.9, .45]) for (const o of [-.48, .48]) box(a - .03, a + .03, y + 1, y + 2.1, o - .03, o + .03, "#2a2d2f", "ut"); box(-.98, .55, y + 2.1, y + 2.15, -.52, .52, "#2a2d2f"); for (const o of [-.3, .3]) box(.6, .68, y + .1, y + 2.0, o - .05, o + .05, "#34383a", "u"); for (const o of [-.28, .28]) box(.68, 1.7, y + .1, y + .15, o - .06, o + .06, "#4a4e50"); wheels([-.75, .3], .54, .26, y); });
  const washer = (x, z, deg, hex = "#eceeee", h = .86) => place(x, z, deg, y => { box(-.3, .3, y, y + h, -.32, .32, hex, "u"); if (h < 1) { disc(0, y + .42, .345, .19, "#5d666b"); quad(at(-.26, y + .72, .345), at(.26, y + .72, .345), at(.26, y + .82, .345), at(-.26, y + .82, .345), "#b9bfc1"); } });
  // a power pole, its arm across the way the street runs
  const pole = (x, z, deg, h = 9.8, can) => { const y = m.groundAt(x, z), C6 = ["#8c8371", "#7f7766", "#978e7c"]; K.bar([x, y - .4, z], [x, y + h, z], .17, .12, 6, C6); place(x, z, deg + 90, () => { K.box(-1.2, 1.2, y + h - .55, y + h - .43, -.05, .05, "#6f6858", "u"); if (can) { K.bar(at(0, y + h - 2.7, .42), at(0, y + h - 1.7, .42), .3, .3, 7, "#8f979a"); } }); };
  // a sign on two posts, read from both sides, from a to b
  const board = (a, b, y0, rows, hex = "#c9cdce") => on([a, b], L => { const top = y0 + rows.reduce((t, r) => t + r[0] + (r[3] ?? .12), 0), g = Math.min(land(0), land(L)) - .3; for (const x of [L * .16, L * .84]) K.box(x - .06, x + .06, g, top, -.036, .036, hex, "u"); let y = y0; for (const [h, cv, bg, gap = .12] of rows) { K.box(0, L, y, y + h, -.05, .05, bg, ""); if (cv) { K.pic(.01, L - .01, y + .01, y + h - .01, .075, cv); on([b, a], () => K.pic(.01, L - .01, y + .01, y + h - .01, .075, cv)); } y += h + gap; } });
  // everything as parts for the model: the shapes the shared kit drew go in the same mesh
  const parts = out => { const pics = []; for (const q of out) { if (q.map) { q.color = [LIFT, LIFT, LIFT]; pics.push(q); continue; } for (let i = 0; i < q.positions.length; i += 9) { const n = [q.normals[i], q.normals[i + 1], q.normals[i + 2]]; let c = [q.colors[i], q.colors[i + 1], q.colors[i + 2]]; if (n[1] < -.6) c = [c[0] / 1.9, c[1] / 1.6, c[2] / 2.85]; c = asSeen(c, ...n); for (let j = i; j < i + 9; j += 3) { P.push(q.positions[j], q.positions[j + 1], q.positions[j + 2]); N.push(...n); C.push(...c); U.push(.5, V("flat")); } } }  // (the kit's shapes: the tint it gives what faces down comes off again, asSeen has that)
    return [{ positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(C), uvs: new Float32Array(U), matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], color: [1, 1, 1], map: striped(), roughness: .82, doubleSide: true }, ...pics]; };
  return { K, kit, m, at, land, on, place, wall, coping, front, roller, shed, lid, disc, wheels, post, fence, pallets, crate, bike, van, forklift, washer, pole, board, quad, tri, parts, rgb, shade };
}

// ---- pictures: each painted once and used wherever it's wanted
const album = new Map(), paint = (kit, key, w, h, draw, S) => { let c = album.get(key); if (!c) album.set(key, c = kit.paint(w, h, draw, S)); return c; };
const pictures = kit => ({
  // an office's window with louvres under it and its door beside it (way: the door's on the right, or the left)
  office: (way = 1) => paint(kit, `office${way}`, 2.9, 2.5, q => { const [a, b, c, d] = way > 0 ? [0, 1.88, 1.92, 2.9] : [1.02, 2.9, 0, .98], f = "#d9dcdb"; q.R(0, 2.9, 0, 2.5, "#30323a"); kit.pane(q, a, b, .95, 2.45, "office", { f, n: 2 }); q.R(a, b, .1, .95, "#c9cdcc"); for (let y = .16; y < .9; y += .1) q.R(a + .08, b - .08, y, y + .04, "#8d9493"); q.R(c, d, 0, 2.45, f); kit.pane(q, c + .1, d - .1, .12, 2.35, "dark", { f, n: 1 }); }, 40),
  window: (w, h, n, f = "#d9dcdb", kind = "dark") => paint(kit, `window${w},${h},${n},${f},${kind}`, w, h, q => kit.pane(q, 0, w, 0, h, kind, { f, n }), 36),
  // a panel of breeze blocks, each with a square hole
  breeze: () => paint(kit, "breeze", 1.4, 4.2, q => { q.R(0, 1.4, 0, 4.2, "#d8cdb0"); for (let y = .04; y < 4.15; y += .2) for (let x = .04; x < 1.36; x += .2) { q.R(x, x + .12, y, y + .12, "#463f35"); q.R(x, x + .12, y + .09, y + .12, "#2a2620"); } }, 40),
  glassDoors: () => paint(kit, "glassdoors", 2.6, 2.6, q => { q.R(0, 2.6, 0, 2.6, "#e6e8e6"); for (let i = 0; i < 4; i++) kit.pane(q, .08 + i * .62, .62 + i * .62, .3, 2.3, "dark", { f: "#f2f3f1", n: 1 }); }, 36),
  // plain words: rows of [text, x, y, how high, colour, how wide at most, more]
  words: (key, w, h, bg, rows, S = 56, first) => paint(kit, `words ${key}`, w, h, q => { q.R(0, w, 0, h, bg); first?.(q); for (const [t, x, y, z, c, max, o] of rows) q.T(t, x, y, z, c, { max, ...o }); }, S),
});

// ======== Kensal Street. North side, from Ipswich Road down. Google Street View from the corner, August 2026, for every front it can see (measured in it against the survey's walls: the two agree
// to 20 cm along the street and 30 cm up); overhead, 17 November 2025 (Esri, Vantor), for every roof and yard. The street itself was last driven in June 2022, which is too old, so what neither
// can see is plain: noted below
function kensal(W) {
  const S = SITES.kensal, { K, kit, on, wall, coping, front, roller, shed, lid, land, at, place } = W, pic = pictures(kit), F = (k, i) => side(S[k].p, i);
  // 961 Ipswich Road, on the corner: pale grey walls, a tall navy panel at the corner of them. (The panel has three big letters on it. No directory has the name there, so it's plain)
  { const g = "#959ba3", navy = "#2f3f66", r = shed(S.k1.p, { hex: "#c9ccca", pat: "flat", roof: [7, [[-3, 21.7], [5.5, 23], [10.6, 21.8, "#dcdeda"], [15.4, 21.7, "#98a1a6"], [21.2, 21.4, "#e2e4e0"], [30, 21.3]], "#d6d4c8", "corr"], sides: { 0: { top: 22.1, hex: "#d6d8d6" }, 1: { top: 22.1 }, 2: { top: 22 }, 5: false, 6: { top: 22.1, hex: navy }, 7: false } });
    on(F("k1", 5), L => { front(0, L - 1.3, 22.1, g, "flat"); coping(0, L - 1.3, 22.1, "#c9cdd0"); K.box(L - 1.35, L + .02, land(L) - .5, 23.25, -.24, .1, navy, "u"); });
    on(F("k1", 7), L => { front(0, L, 22.1, "#c4c8cb", "flat", [[1, 5, 20.6, "#d9dcdc"], [6.2, 9, 20.3, pic.window(2.8, 2.4, 3)]]); coping(0, L, 22.1, "#d9dcdc"); });
    for (const [a, b, c, d] of [[-1.6, 3, 11.4, 15], [4, 10.2, 11.4, 15], [-4.4, 2.2, 6, 9.8], [3.2, 6, 6, 9.8], [6.8, 8.8, 6, 9.8]]) r.lay(a, b, c, d); }
  // 7: a cream iron shed with big ducts on it, and in front an open bay under two roofs on yellow posts. (The signs in it aren't readable enough to look up, so they're plain)
  { const cream = "#cdc6b0", yellow = "#d3a631", r = shed(S.k7.p, { hex: cream, roof: [0, [[0, 21.35], [17, 20.9]], "#bcc1bf"], sides: { 0: false, 3: { hex: "#aeb1a8" } } });
    on(F("k7", 0), L => { front(0, L, 21.35, "#b9b5a4", "rib", [[.5, 3.1, 18.4, pic.glassDoors(), .1], [3.9, 7.5, 19.6, null, .6], [8.1, 11.8, 19.6, "#c9cdcc", .2], [12.95, 16.7, 19.9, null, .8]]); wall(3.2, 3.8, 18.4, 19.4, .05, "#c23a33"); W.disc(12.4, 19.1, .06, .42, "#2c62ad", 12); W.disc(12.4, 19.1, .08, .24, "#e9ebea", 10); });
    lid([[-678.6, -667.6], [-666.5, -663.6], [-663.81, -671.57], [-675.93, -675.62]], 21.5, "#b7bcba", .2, "#8c908d"); lid([[-680.4, -662.2], [-674.2, -659.9], [-672.4, -665.6], [-678.6, -667.6]], 20.4, "#dcdedb", .22, "#a3a6a2");
    for (const [x, z, h] of [[-666.8, -664.0, 21.3], [-672.4, -665.9, 21.3], [-664.2, -670.9, 21.3], [-674.5, -660.4, 20.2], [-680.0, -662.6, 20.2]]) W.post(x, z, .09, h - W.m.groundAt(x, z), yellow);
    // the panels on that roof stand up on frames
    on([[-678.0, -668.6], [-667.2, -665.0]], L => { for (let i = 0; i < 3; i++) { const o = -.4 - i * 2.4, q = [at(.3, 21.62, o), at(L - .5, 21.62, o), at(L - .5, 22.02, o - 1.7), at(.3, 22.02, o - 1.7)]; W.quad(...q, "#ffffff", "solar", 0, 10, 10, 0); } });
    for (const [x, z, w, y0, y1] of [[-665.9, -668.6, 1.3, 17.6, 24.3], [-668.2, -668.0, 1.0, 18.4, 22.7]]) place(x, z, 18, () => { K.box(-w / 2, w / 2, y0, y1, -w / 2, w / 2, "#a9b0b2", "u"); K.box(-w / 2 - .16, w / 2 + .16, y1 - .5, y1 - .12, -w / 2 - .16, w / 2 + .16, "#b9c0c2", "u"); });
    for (const [a, d] of [[13, 7], [15, 10]]) { const [x, y, z] = r.spot(a, d); K.bar([x, y, z], [x, y + 2.4, z], .3, .3, 7, "#a4abae"); } for (const [a, d] of [[4, 5], [7.5, 9]]) { const [x, y, z] = r.spot(a, d); place(x, z, 18, () => K.box(-.6, .6, y, y + .9, -.45, .45, "#cfd3d1", "u")); }
    W.van(-663, -661.7, 278, "#eef0ef"); W.forklift(-662.6, -668.4, 75); W.pallets(-669.6, -659.6, 25, 5); W.pallets(-668.5, -659.2, 12, 3, "#c9a169"); W.crate(-666.9, -658.6, 18, 2.4, 1.1, 1.15); W.crate(-664.4, -658.6, 98, 1.2, 1.1, 1.3, "#cba470"); }
  // 11: TeamMoto's service centre, blue-grey iron with its name painted on, an ochre hood over the doors and bikes out the front. Its side wall's white
  { shed(S.k11.p, { hex: "#c6cac6", pat: "block", roof: [1, [[0, 20.9], [8.6, 21.9], [17.2, 20.9]], "#d3d5cb"], sides: { 2: false, 3: { top: 22.3, hex: "#eef0f2", pat: "flat", cap: "#dfe2e4" } } }); const blue = "#6a7d93", rib = q => { for (let x = .02; x < 11.1; x += .2) q.R(x, x + .035, 0, 1.8, "rgba(20,28,40,0.22)"); };
    on(F("k11", 2), L => { front(0, L, 22.3, blue, "rib", [[2.3, 6.5, 19.05, null, .9], [7.1, 11.3, 19.05, ["#aeb6ba", .35], .3], [12.2, 14.8, 18.9, pic.glassDoors(), .12]]); coping(0, L, 22.3, "#8f9ba8", 1.4);
      K.pic(6, 17.1, 20.38, 22.18, .05, pic.words("teammoto", 11.1, 1.8, blue, [["TEAM", 2.05, 1.36, .62, "#eef1f3", 2.6, { it: true, wt: 800 }], ["MOTO", 2.35, .6, .98, "#e08a2c", 3.9, { it: true, wt: 900 }], ["SERVICE CENTRE", 7.75, .82, .72, "#c99a4a", 5.9, { wt: 800 }]], 40, rib));
      K.pic(1.2, 4.6, 20.9, 21.7, .05, pic.words("tyre", 3.4, .8, blue, [["TYRE CENTRE", 1.7, .4, .42, "#aebccb", 3.2, { wt: 800 }]], 40, rib));
      const hood = "#a6925f"; for (let i = 0; i < 6; i++) { const a = 1.8 + i * 13.4 / 6, b = 1.8 + (i + 1) * 13.4 / 6; W.quad(at(a, 19.25, 1.25), at(b, 19.25, 1.25), at(b, 20, .03), at(a, 20, .03), i % 2 ? hood : W.shade(hood, .95), "rib", a / .8, b / .8, b / .8, a / .8); } W.quad(at(1.8, 19.1, 1.27), at(15.2, 19.1, 1.27), at(15.2, 19.26, 1.27), at(1.8, 19.26, 1.27), W.shade(hood, .8));
      for (const x of [1.95, 6.8, 11.7, 15.05]) K.box(x - .04, x + .04, land(x, 1.2) - .3, 19.12, 1.14, 1.22, "#c9ced0", "ut");
      const HUES = ["#b52a26", "#3f9a3c", "#1f2224", "#2c5fa8", "#d8dadb", "#d9772a", "#1f2224", "#b52a26", "#59606a", "#3f9a3c", "#1f2224", "#2c5fa8"]; HUES.forEach((c, i) => { const p = at(3 + i * 1.02 + (i > 5 ? .5 : 0), 0, 2.25); W.bike(p[0], p[2], 71 + (i % 3) * 5 + (i % 4 ? 0 : 180), c); }); }); }
  // 15: white blockwork under a deep olive fascia, a red-brown roof with a pale edge. Used whitegoods in the east half (its name's in no directory, so the sign says what it sells), and TLC
  // Mechanicals, whose sign stands on tall posts by the drive, end on to the street (AutoGuru: 15 Kensal Street)
  { const white = "#e4e5e1", olive = "#8b8066"; shed(S.k15.p, { hex: "#cfcabd", pat: "block", roof: [6, [[0, 21.2], [27, 21.75]], "#a2645a", "corr"], sides: { 0: false, 1: { hex: white, top: 21.95, cap: olive }, 2: false, 3: { hex: white, top: 21.95, cap: olive }, 4: false, 5: { top: 21.95, cap: "#e6e3da" }, 7: { top: 21.95, cap: "#e6e3da" } } });
    on(F("k15", 0), L => { front(0, L, 20.3, white, "block", [[.5, L - .5, 19.3, "#b9bfbf", .25]]); wall(0, L, 20.3, 21.95, .02, olive); coping(0, L - .015, 21.95, olive); });
    on(F("k15", 2), L => { front(0, L, 20.3, white, "block", [[.8, 1.8, 17.8, "#3b5f8c", .1], [4.3, 5.9, 18.3, pic.window(1.6, 1.1, 2), .08, 17.2]]); K.box(.015, L - .015, 20.25, 21.95, .02, .45, olive, "b"); K.box(3.3, 4.1, 17.9, 18.5, 0, .35, "#dfe2e1", "b");
      K.pic(2.1, 6.4, 18.95, 20.15, .05, pic.words("goods", 4.3, 1.2, "#e9eff4", [["WASHERS", 2.75, .82, .4, "#23507e", 2.9, { wt: 800 }], ["FRIDGES · DRYERS", 2.75, .32, .3, "#23507e", 2.9]], 48, q => q.F([[0, 0], [1.35, 1.2], [0, 1.2]], "#3f8fc6"))); });
    on(F("k15", 4), L => { front(0, L, 20.3, white, "block", [[.7, 4.7, 19.4, null, .7]]); K.box(.015, L - .015, 20.25, 21.95, .02, .45, olive, "b"); for (const [i, h] of [[0, .86], [1, .86], [2, 1.7], [3, .86], [4, 1.62], [5, .86]]) { const p = at(.5 + i * .78, 0, 1.35 + (i % 2) * .15); W.washer(p[0], p[2], 19, i === 2 ? "#33373a" : i === 4 ? "#c9cdce" : "#eceeee", h); } });
    W.board([-715.9, -667.5], [-714.0, -673.0], 17.45, [[.6, pic.words("tlc2", 5.2, .6, "#f0f1ee", [["CAR SERVICE & REPAIRS", 2.6, .3, .34, "#22262a", 4.8, { wt: 800 }]], 44), "#f0f1ee", .5], [1.5, pic.words("tlc", 5.2, 1.5, "#2b2320", [["TLC", 2.6, 1.02, .66, "#e3a83e", 2.4, { wt: 900, face: kit.SLAB }], ["MECHANICALS", 2.6, .4, .5, "#e3a83e", 4.7, { wt: 800, face: kit.SLAB }]], 52), "#2b2320"]]); }
  // 17: cream ribbed iron over orange brick piers, a cream roller door, panels of breeze blocks, and its forecourt held up over next door's by a low black wall (also in the photos of number 19)
  { const cream = "#dcd2b1", orange = "#bd7747"; shed(S.k17.p, { hex: "#c8bfa6", pat: "block", roof: [5, [[0, 20.15], [8, 21], [16, 20.15]], "#c9cdca"], sides: { 0: false } });
    on(F("k17", 0), L => { front(0, L, 19.95, orange, "brick", [[.5, 3.7, 19.8, "#cfc4a8", .3], [4.6, 9.2, 19.8, "#d8cdb0", .14], [9.3, 10.6, 19.8, "#d8cdb0", .1], [11.0, 14.5, 19.8, null, .9]]); for (let i = 0; i < 3; i++) K.pic(4.68 + i * 1.52, 6.08 + i * 1.52, 15.6, 19.8, -.11, pic.breeze()); wall(4.6, 9.2, 14, 15.6, -.12, "#34353a");
      for (const [a, b, y, z] of [[0, L / 2, 20.85, 21.1], [L / 2, L, 21.1, 20.85]]) { wall(a, b, 19.9, y, .42, cream, "rib", z); coping(a, b, y, "#8797a3", .9, .2, z); } W.quad(at(0, 19.9, 0), at(L, 19.9, 0), at(L, 19.9, .42), at(0, 19.9, .42), "#c9c0a4"); for (const [x, s] of [[.015, 1], [L - .015, -1]]) W.quad(...(s > 0 ? [at(x, 19.9, 0), at(x, 19.9, .42), at(x, 20.95, .42), at(x, 20.95, 0)] : [at(x, 19.9, .42), at(x, 19.9, 0), at(x, 20.95, 0), at(x, 20.95, .42)]), cream); K.box(-.1, .1, land(-.5, 3) - .6, 15.05, .1, 4.4, "#34353a", "u"); }); }
  // 19: black-painted brick, a blue-grey roller door at each end and two offices between (the photos it was let with, January 2026; the black front's in Street View too). The far side's bare brick
  { shed(S.k19.p, { hex: "#c2ad8c", pat: "brick", roof: [2, [[0, 20.45], [28, 20]], "#b7bdbd"], sides: { 2: false } }); const black = "#34363d", door = "#7e95a6";
    on(F("k19", 2), L => { const o = land(6.4) + 2.5; front(0, L, 20.7, black, "brick", [[.6, 4.6, 18.2, door, .4], [5.0, 7.9, o, pic.office(1), .1], [8.35, 11.25, o, pic.office(-1), .1], [12.0, 16.0, 18.2, door, .4]]); coping(0, L, 20.7, "#aab6bf", .5); wall(0, L, 18.25, 18.7, .015, "#2b2d33", "rib"); for (const x of [2.6, 8.1, 14]) K.box(x - .22, x + .22, 18.9, 19.05, 0, .5, "#4a4d52", "b"); }); }
  // 21: Premier Grass and K9Grass (their own sites). Slate-blue paint, tall pale windows by number 19 (Street View); the roller door's a guess, and so is where the sign is
  { shed(S.k21.p, { hex: "#a9aeb0", pat: "block", roof: [0, [[0, 20.4], [28.5, 20]], "#d3d0bd"], sides: { 0: false } }); const slate = "#66768d", tall = pic.window(.95, 3.6, 1, "#c9d0d6", "frost");
    on(F("k21", 0), L => { front(0, L, 20.6, slate, "block", [[1, 5, 17.4, "#8b93a0", .25], [6.6, 7.55, 18.9, tall, .08, 15.3], [8.6, 9.5, 16.4, "#39424d", .1], [11.4, 12.35, 18.9, tall, .08, 15.3], [13.9, 14.85, 18.9, tall, .08, 15.3]]); coping(0, L, 20.6, "#d8dbdc", .5);
      K.pic(.9, 6.1, 18.2, 19.8, .05, pic.words("grass", 5.2, 1.6, "#f1f3ee", [["PREMIER GRASS", 2.6, 1.05, .56, "#2f7a3a", 4.8, { wt: 800 }], ["K9GRASS", 2.6, .42, .42, "#3f4a3f", 4]], 48)); }); }
  // 25: two units in one cream building. The front one's two storeys with an awning over its ground floor (Street View); the doors are guesses
  { const cream = "#d9cfc0"; shed(S.k25b.p, { hex: cream, pat: "flat", roof: [3, [[0, 20.1], [17.6, 19.4]], "#d6d4c4"], sides: { 0: false, 2: false } }); on(F("k25b", 2), L => { front(0, L, 20.2, cream, "flat", [[2.6, 7.2, 16.8, "#c3c8c6", .25]]); coping(0, L, 20.2, "#c9c2b4", .4); }); on(F("k25b", 0), L => { front(0, L, 19.8, cream, "flat", [[1.4, 5.6, 16.2, "#c3c8c6", .25]]); });
    const r = shed(S.k25a.p, { hex: cream, pat: "flat", roof: [2, [[0, 19.6], [27, 19.2]], "#cdcdbf"], sides: { 2: false, 4: false } }); on(F("k25a", 2), L => { front(0, L, 19.75, cream, "flat", [[1.2, 3.8, 18.3, pic.window(2.6, 1.3, 3), .08, 17.0], [6.2, 8.8, 18.3, pic.window(2.6, 1.3, 3), .08, 17.0]]); coping(0, L, 19.75, "#c9c2b4", .4); roller(5.6, 9.6, 14.6, "#b9bfbd"); K.pic(1.2, 3.8, land(2.5) + .06, 14.2, .05, pic.glassDoors()); K.box(.4, L - .4, 15.0, 15.15, 0, 1.6, "#4c6a5b", "b"); });
    on(F("k25a", 4), L => { front(0, L, 19.6, cream, "flat", [[1, 5.4, 16, "#b9bfbd", .25]]); }); r.lay(.9, 9.5, 5.6, 9.2); }
  // 29, at the end: nothing in date shows its front, so it's plain grey iron with a door in it. The solar panels are where they were in November 2025
  { const r = shed(S.k29.p, { hex: "#c4c8c6", roof: [2, [[0, 17.9], [10, 19.4], [20.5, 18.2]], "#b9bcba"], trim: "#aab0ae" }); on(F("k29", 2), L => { roller(3, 7.4, 14.6, "#d3d6d4"); roller(12, 16.4, 14.8, "#d3d6d4"); }); r.lay(2.2, 21, 1.4, 3.2); r.lay(8, 21, 4.8, 6.6); r.lay(-2, 5, 7.6, 9.2); }
  // ---- south side. 20 and 22: only seen from overhead in date, so their fronts are plain. 20 has a white canopy at the front and panels all over; 22's iron roof has gone to rust along both edges
  { const r = shed(S.k20.p, { hex: "#d6d9d7", roof: [1, [[0, 19.2], [13.6, 19.8]], "#b3b8b8"], sides: { 1: { over: .1 } } }), p = F("k20", 2); on(p, L => { roller(2, 6.4, 16.6, "#c3c9c8"); K.pic(8.4, 11, land(9.6) + .06, land(9.6) + 2.6, .05, pic.glassDoors()); });
    for (const [a, b, c, d] of [[1, 22, 9.6, 12.6], [1, 8, 1.6, 6], [8.6, 14.6, 4.6, 6.4], [15, 19, 2, 5.4], [20, 22, 2.2, 5.6], [23, 28.4, 1.4, 5.2], [23.4, 28, 9.4, 12.4]]) r.lay(a, b, c, d); lid(on(p, () => [[.6, .02], [7.6, .02], [7.6, 3.6], [.6, 3.6]].map(([x, o]) => { const q = at(x, 0, o); return [q[0], q[2]]; })), 17.4, "#eef0ef", .16); }
  { const grey = "#b9b7ac", red = "#96584e", pale = "#bfa79a", r = shed(S.k22.p, { hex: "#d3d5d3", roof: [1, [[-1, 18.4, "#ccd0ce"], [4.4, 18.6, red], [9.4, 19.6, pale], [15.5, 20.6, pale], [23, 19.4, red], [28.4, 18.5, grey], [33, 18.3]], red, "corr"] }); on(F("k22", 1), L => { roller(3.4, 8, 16.2, "#aeb5b5"); roller(12.6, 17.2, 16.2, "#aeb5b5"); K.pic(18.4, 21, land(19.7) + .06, land(19.7) + 2.6, .05, pic.glassDoors()); });
    for (const [c, d] of [[4.7, 9.4], [9.4, 15.5], [15.5, 23], [23, 28.4]]) r.lay(26, 31.3, c, d, grey, "corr", .06); }
  for (const f of FENCES.kensal) W.fence(f);
  // power poles down the north side (where they were overhead in November 2025; the first, with its transformer, is on the corner in Street View)
  for (const [i, [x, z]] of [[-652.9, -643.2], [-683.4, -653.4], [-724.4, -667.1], [-771.6, -682.9], [-801.4, -692.9]].entries()) W.pole(x, z, 198.4, i ? 9.4 : 10.6, !i);
}

const STREETS = { kensal };

export function install(T, m, { kit }) {
  let H = null, seen = null; const probes = Object.values(SITES).flatMap(s => Object.values(s).map(q => q.at)), probe = () => probes.map(([x, z]) => m.groundAt(x, z));
  const draw = () => { const all = []; for (const [name, fn] of Object.entries(STREETS)) try { const K = kit.kit(m), W = works(K, kit, m); K.piece(() => fn(W)); all.push(...W.parts(K.out)); } catch (e) { console.warn(`Moorooka's workshops: ${name} couldn't be drawn`, e); } H?.remove?.(); H = all.length ? m.addParts(all) : null; seen = probe(); };
  draw();
  const walls = C => { for (const s of Object.values(SITES)) for (const q of Object.values(s)) C.polygon(q.p); const run = (a, b, t) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * t, z = (b[0] - a[0]) / l * t; C.polygon([[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]); };
    for (const fs of Object.values(FENCES)) for (const [, pts] of fs) for (let i = 0; i + 1 < pts.length; i++) run(pts[i], pts[i + 1], .08); for (const bs of Object.values(BLOCKS)) for (const [x, z, l, w, deg] of bs) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); C.polygon([[-l, -w], [l, -w], [l, w], [-l, w]].map(([f, r]) => [x + c * f - s * r, z + s * f + c * r])); } };
  // (a computer opens on a lighter model and changes to a sharper one, whose ground is up to 0.3 m different: drawn again on that)
  return { piece: "moorooka-workshops.mjs", walls, swapped: () => { const now = probe(); if (now.some((y, i) => Math.abs(y - seen[i]) > .02)) draw(); }, remove: () => { H?.remove?.(); H = null; } };
}
