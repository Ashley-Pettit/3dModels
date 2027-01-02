// The Bunurong coast past the RACV resort: Eagles Nest, The Caves and Shack Bay (Ash, 23 December 2026: "make the inverloch model slight bigger ... it should
// cover a bit past eagles nest, rscv, and the caves and a little bit past it"). The ground, the cliffs, the road, the farms and the scrub are the model's
// (town3d/wider/, tools/inverloch/wider/build.py); this is what stands on them.
//
// Eagles Nest is a sandstone stack on a rock platform off the headland. Where it is, how long, how wide and how high are from Geoscience Australia's LiDAR
// (5 m, CC BY 4.0): about 46 m long and 15 m wide at the foot, with two spires, 1.4 m above the sea at its base. How it's worn (a pale blocky foot, thin pitted
// spires) was looked at in photos and drawn by hand; no picture of anyone's is in here. The cave is where
// OpenStreetMap has it (ODbL); the stairs down to the beaches are inverloch-beach-stairs.mjs's; the other hollows are placed along the same cliffs by eye. Heights are drawn 1.5 times, as the ground's are.
const VEX = 1.5;
export const NEST = { x: -5107, z: 3795, dir: [.263, .965], base: 1.4 };
const nest = (p, q) => [NEST.x + NEST.dir[0] * p - NEST.dir[1] * q, NEST.z + NEST.dir[1] * p + NEST.dir[0] * q];
// each ring: how high (metres over the platform), where its middle is and how far it reaches, along the stack and across it
export const BODY = [[-2, 0, 0, 25, 9.8], [.4, 0, 0, 23.6, 8.8], [1.5, 0, 0, 22.4, 7.7], [2.8, .4, 0, 20.8, 6.9], [4, .6, .2, 18.6, 6], [5.2, .6, .3, 16, 5], [6.3, .4, .2, 13.2, 3.9], [7.2, 0, .1, 10.6, 2.7], [7.9, -.4, 0, 6, 1.3]];
export const SPIRES = [
  [[4.6, 8.4, 0, 5, 3.3], [6.4, 8.6, 0, 3.7, 2.6], [8, 8.8, .1, 2.8, 2.1], [9.4, 8.6, .2, 2.4, 1.8], [10.8, 8.9, .2, 2.2, 1.6], [12.2, 9.1, .1, 1.9, 1.35], [13.4, 9.3, .1, 1.35, 1.05], [14.2, 9.2, .1, .7, .6], [14.5, 9.2, .1, .15, .15]],
  [[4.6, -8.6, .2, 5.8, 3.6], [6.4, -8.6, .3, 4.5, 2.8], [7.8, -8.4, .4, 3.3, 2.1], [9, -8.5, .4, 2.4, 1.6], [10, -8.8, .3, 1.7, 1.3], [10.8, -8.7, .3, .9, .7], [11.1, -8.7, .3, .2, .2]]];
// the foot of the cliffs round The Caves, west to east then north (the sea on the right), and the caves in them: near [x, z], how wide and high (metres)
export const FOOT = [[-4396, 2866.5], [-4384, 2867.5], [-4370, 2868], [-4356, 2867.5], [-4343, 2867], [-4334, 2862], [-4328.5, 2852], [-4325, 2841], [-4324, 2829], [-4324.5, 2817], [-4322.5, 2805], [-4321, 2791], [-4321, 2778], [-4323, 2766]];
// The four profiles are estimates. Row is the bed above the opening, lean and
// crown shape its arch, and reach is the overhang beyond the normal cliff face.
export const CAVES = [
  { at: [-4379, 2868], w: 6.4, h: 3.5, row: 9, lean: -.19, crown: .69, reach: 1.05 },
  { at: [-4354, 2867], w: 9, h: 4.6, row: 11, lean: .12, crown: .87, reach: .7 },
  { at: [-4324, 2828], w: 7.6, h: 4.1, row: 10, lean: -.09, crown: .72, reach: 2.05 },
  { at: [-4321, 2793], w: 5.6, h: 3.1, row: 9, lean: .21, crown: 1.15, reach: .95 }
];
export const SIGNS = [{ at: [-4322, 2650], from: [-4300, 2615], text: ["THE CAVES"] }, { at: [-6352, 3930], from: [-6385, 3950], text: ["SHACK BAY"] }];

// Fine bedding, fracture lines and pits on one small repeating tile. The ledges and
// wet line are in the mesh, so they follow the coast even when the tile fades out.
function sandstone() {
  const tile = document.createElement("canvas");
  tile.width = 256; tile.height = 128;
  const g = tile.getContext("2d"), pixels = g.createImageData(256, 128);
  let seed = 742;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const bed = Array.from({ length: 128 }, () => 205 + 40 * rand());
  for (const y of [4, 8, 26, 39, 42, 63, 78, 83, 86, 116]) {
    bed[y] = 129 + 39 * rand(); bed[y + 1] = 254;
  }
  for (let x = 0; x < 256; x++) {
    const phase = x * Math.PI / 128, bend = 2 * Math.sin(phase) + .8 * Math.sin(phase * 3) + .35 * Math.sin(phase * 8);
    for (let y = 0; y < 128; y++) {
      const h = y + bend + (rand() - .5) * .95, j = Math.floor(h), i = (y * 256 + x) * 4;
      const v = bed[j & 127] * (1 - h + j) + bed[(j + 1) & 127] * (h - j) + (rand() - .5) * 46;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v; pixels.data[i + 3] = 255;
    }
  }
  g.putImageData(pixels, 0, 0);
  for (let k = 0; k < 82; k++) {
    const x = rand() * 256, y = rand() * 128;
    for (let j = 0; j < 7; j++) {
      const u = x + rand() * 19, v = y + rand() * 7, r = .43 + rand() ** 4 * 1.75;
      for (const lip of [1, 0]) {
        g.fillStyle = lip ? "rgba(255,255,255,.6)" : "rgba(53,45,39,.39)";
        g.beginPath(); g.ellipse(u, v + lip * .8, r * 1.55, r, -.12, 0, Math.PI * 2); g.fill();
      }
    }
  }
  return tile;
}

export function installCoast(THREE, m, { grid } = {}) {
  let seed = 1903; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 374761393 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
  const col = new THREE.Color(), rgb = (hex, k = 1) => { col.setHex(hex); return [col.r * k, col.g * k, col.b * k]; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = v => Math.max(0, Math.min(1, v));
  const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), l = (a, b, t) => a + (b - a) * t;
    return l(l(l(hash(X, Y, Z), hash(X + 1, Y, Z), u), l(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), l(l(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), l(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w); };
  const ground = (x, z) => m.groundAt(x, z), sheet = () => ({ P: [], C: [], U: [] });
  const tri = (S, a, b, c, t, t2 = t, t3 = t) => { S.P.push(...a, ...b, ...c); S.C.push(...t, ...t2, ...t3); }, quad = (S, a, b, c, d, t) => { tri(S, a, b, c, t); tri(S, a, c, d, t); };
  const WET = rgb(0x55463a), CREAM = rgb(0xdcc592), GOLD = rgb(0xc79a56), RUST = rgb(0xa9713c), PITTED = rgb(0x937754), DARK = rgb(0x6f5a42);
  // the rock's colour at a height over the platform: dark and wet at the foot, pale and gold in blocks, brown and pitted where the wind has it
  const rock = (x, h, z, top) => { const a = noise(x * .35, h * .8, z * .35), b = noise(x * 1.3 + 9, h * 2.1, z * 1.3), up = clamp((h - top) / 2.6);
    let c = mix(mix(GOLD, CREAM, clamp(a * 1.9 - .45)), RUST, clamp(b * 2.6 - 1.75)); c = mix(c, mix(PITTED, DARK, clamp(b * 2 - .5)), up); c = mix(c, WET, clamp(1 - (h - .15) / .75)); const k = .84 + .3 * noise(x * 2.3, h * 3.4 + 50, z * 2.3); return c.map(v => v * k); };
  // a lump of rock from rings: out(p, q) puts a ring's own metres on the map
  const loft = (S, rings, out, base, segs, top, rough, step = .42) => { const fine = []; for (let i = 0; i + 1 < rings.length; i++) { const a = rings[i], b = rings[i + 1], n = Math.max(1, Math.round((b[0] - a[0]) / step)); for (let k = 0; k < n; k++) fine.push(a.map((v, j) => v + (b[j] - v) * k / n)); } fine.push(rings[rings.length - 1]);
    const V = fine.map(([h, p0, q0, rp, rq], i) => Array.from({ length: segs }, (_, k) => { const a = k / segs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7, 1 / 2.7), X0 = c * rp, Z0 = s * rq;
      const big = noise(X0 * .24 + 40, h * .4, Z0 * .24 + 7) - .5, mid = noise(X0 * .62, h * .9 + 30, Z0 * .62) - .5, pit = noise(X0 * 1.9 + 3, h * 2.6, Z0 * 1.9) - .5, ledge = noise(3 + X0 * .05, h * 1.5, 11) - .5, far = rough * Math.min(rp, rq) * (big * .62 + mid * .5 + ledge * .42 + pit * (h > top ? .5 : .16));
      const [x, z] = out(p0 + X0 * sq + c * far, q0 + Z0 * sq + s * far); return [x, base + (h + (i && i < fine.length - 1 ? (rnd() - .5) * .22 : 0)) * VEX, z]; }));
    for (let i = 0; i + 1 < V.length; i++) for (let k = 0; k < segs; k++) { const j = (k + 1) % segs, a = V[i][k], b = V[i][j], c = V[i + 1][j], d = V[i + 1][k], t = q => rock(q[0], (q[1] - base) / VEX, q[2], top); if ((i + k) % 2) { tri(S, a, c, b, t(a), t(c), t(b)); tri(S, a, d, c, t(a), t(d), t(c)); } else { tri(S, a, d, b, t(a), t(d), t(b)); tri(S, b, d, c, t(b), t(d), t(c)); } }
    const e = V[V.length - 1], mid = [0, 1, 2].map(i => e.reduce((s, q) => s + q[i], 0) / segs); for (let k = 0; k < segs; k++) tri(S, e[k], mid, e[(k + 1) % segs], rock(mid[0], (mid[1] - base) / VEX, mid[2], top)); return V; };
  const box = (S, c, ax, w, h, d, y0, hex, k = 1) => { const [ux, uz] = ax, P = (a, b, y) => [c[0] + ux * a - uz * b, y, c[1] + uz * a + ux * b], lo = [P(-w / 2, -d / 2, y0), P(w / 2, -d / 2, y0), P(w / 2, d / 2, y0), P(-w / 2, d / 2, y0)], hi = lo.map(p => [p[0], y0 + h, p[2]]);
    quad(S, hi[3], hi[2], hi[1], hi[0], rgb(hex, k)); quad(S, lo[0], lo[1], lo[2], lo[3], rgb(hex, k * .6)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(S, lo[j], lo[i], hi[i], hi[j], rgb(hex, k * (i % 2 ? .82 : .94))); } };
  const GREENS = [0x5d7040, 0x6b7d49, 0x51633a, 0x7a8a55];
  const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
  const lump = (S, x, y, z, rx, ry, rz, t) => { const key = new Map(), a = rnd() * 6.28, o = i => { const k = [0, 1, 2].map(j => ico[i + j].toFixed(2)).join(); let w = key.get(k); if (w === undefined) key.set(k, w = .72 + rnd() * .5); const X = ico[i] * rx * w, Z = ico[i + 2] * rz * w; return [x + X * Math.cos(a) + Z * Math.sin(a), y + ico[i + 1] * ry * w, z - X * Math.sin(a) + Z * Math.cos(a)]; }; for (let i = 0; i < ico.length; i += 9) { const k = .82 + rnd() * .3; tri(S, o(i), o(i + 3), o(i + 6), t.map(v => v * k)); } };
  const parts = [], id = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], made = (S, more) => { if (S.P.length) parts.push({ positions: new Float32Array(S.P), colors: new Float32Array(S.C), ...(S.U.length ? { uvs: new Float32Array(S.U) } : {}), roughness: .92, doubleSide: true, matrix: id, ...more }); };

  // ---- Eagles Nest, and the rocks that have come off it
  { const S = sheet(), base = NEST.base * VEX; const V = loft(S, BODY, nest, base, 84, 6.4, .95); loft(S, SPIRES[0], nest, base, 26, 6.2, .8); loft(S, SPIRES[1], nest, base, 26, 6, .8);
    for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, far = 1.12 + rnd() * .7, [x, z] = nest(Math.cos(a) * 24 * far, Math.sin(a) * 9.5 * far), r = .35 + rnd() * rnd() * 1.7; lump(S, x, ground(x, z) + r * .25, z, r * 1.2, r * .85, r, mix(WET, RUST, rnd() * .55)); }
    // (salt bush and tussock hanging on where there's a ledge)
    for (let i = 0; i < 13; i++) { const row = V.filter(v => v[0][1] > base + 4.6 * VEX && v[0][1] < base + 7.1 * VEX), v = row[Math.floor(rnd() * row.length)], q = v[Math.floor(rnd() * v.length)], r = .5 + rnd() * .55; lump(S, q[0], q[1] + r * .2, q[2], r * 1.15, r * .7, r, rgb(GREENS[Math.floor(rnd() * 4)], .95)); }
    made(S); const ring = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = 1 / Math.pow(Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7, 1 / 2.7); ring.push(nest(c * 23.2 * f, s * 8.6 * f)); } grid?.polygon(ring); }

  // ---- The Caves. Keep the surveyed slope underfoot. A continuous strip from the
  // cliff into each hollow replaces the separate rim over a stair-stepped cutout.
  {
    const S = sheet(), OUT = 6.1, STEP = 1.35;
    const slate = rgb(0x504d48), silt = rgb(0x988978), pale = rgb(0xe0d6be), ochre = rgb(0xc78f5f);
    let far = 0; const seg = FOOT.slice(1).map((b, i) => { const a = FOOT[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = { a, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], from: far }; far += l; return q; });
    const raw = d => { const q = seg.find(q => d <= q.from + q.l) || seg[seg.length - 1], t = d - q.from; return [q.a[0] + q.u[0] * t, q.a[1] + q.u[1] * t]; };
    const N = Math.round(far / STEP), line = Array.from({ length: N + 1 }, (_, i) => { const d = far * i / N, p = [0, 0]; for (let k = -3; k <= 3; k++) { const q = raw(Math.max(0, Math.min(far, d + k * 2))); p[0] += q[0] / 7; p[1] += q[1] / 7; } return { d, x: p[0], z: p[1] }; });
    line.forEach((q, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(N, i + 2)], l = Math.hypot(b.x - a.x, b.z - a.z); q.n = [-(b.z - a.z) / l, (b.x - a.x) / l]; });
    const near = d => { const f = Math.max(0, Math.min(N, d / far * N)), i = Math.min(N - 1, f | 0), t = f - i, a = line[i], b = line[i + 1], n = [a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t]; return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, n }; };
    // (the platform's height in front of the wall, evened out over 14 m: the wall and its hollows stand on that)
    const floor = line.map(q => ground(q.x + q.n[0] * (OUT + .5), q.z + q.n[1] * (OUT + .5))), foots = floor.map((_, i) => { let t = 0, n = 0; for (let k = -5; k <= 5; k++) if (floor[i + k] !== undefined) { t += floor[i + k]; n++; } return t / n - .12; });
    const foot = d => { const f = Math.max(0, Math.min(N, d / far * N)), i = Math.min(N - 1, f | 0); return foots[i] + (foots[i + 1] - foots[i]) * (f - i); };
    // Heights in metres, projection from the face and daylight on each bed.
    // Closely spaced pairs give a sharp lip over a recessed, darker band.
    const beds = [
      [-1.4, .45, .58], [.38, .18, .8], [.99, -.33, .62], [1.17, .19, 1.03],
      [1.63, .08, .94], [2.38, -.4, .71], [2.57, .17, 1.07], [3.55, .05, 1],
      [4.24, -.32, .77], [4.48, .14, 1.06], [5.35, .02, 1], [6.18, -.34, .79],
      [6.44, .12, 1.04], [7.4, .1, 1], [8.7, -.25, .9]
    ];
    const last = beds.length - 1;
    const put = (d, y, o) => { const q = near(d); return [q.x + q.n[0] * o, foot(d) + y * VEX, q.z + q.n[1] * o]; };
    const face = (d, y) => OUT + 2.3 * (noise(d * .13, y * .18, 3) - .5)
      + 1.46 * (noise(d * .58, y * .68, 8) - .5) - .08 * y;
    const skin = (d, y, k) => {
      const sand = mix(silt, pale, clamp(noise(d * .23, y * .51, 9) * 1.65 - .19));
      const dry = mix(sand, ochre, clamp(2.4 * noise(d * .47, y * .76, 4) - 1.53));
      return mix(dry, slate, clamp(1.6 - y + .4 * noise(d, 1, 7))).map(v => v * k);
    };
    const point = (p, c, u, v) => ({ p, c, uv: [u / 7, v / 2.8] });
    const facet = (a, b, c) => { tri(S, a.p, b.p, c.p, a.c, b.c, c.c); S.U.push(...a.uv, ...b.uv, ...c.uv); };
    const panel = (a, b, c, d) => { facet(a, b, c); facet(a, c, d); };
    const cliff = line.map(({ d }) => {
      const taper = Math.min(1, .1 + Math.min(d, far - d) / 10);
      const top = 7.3 + 3.5 * noise(d * .07, 2, 5) + noise(d * .52, 7, 9);
      return beds.map(([h, offset, k]) => {
        const y = h < 0 ? h : taper * (h + (top - 8.7) * clamp((h - 6.44) / 2.26)
          + .42 * Math.sin(d * .12) + .51 * (noise(d * .31, h * .4, 2) - .5));
        const ledge = clamp(noise(d * .24, h * .56, 6) * 2.6 - .58);
        const o = (face(d, y) + offset * 1.47 * ledge) * taper;
        return { ...point(put(d, y, o), skin(d, y, 1 + (k - 1) * ledge), d, y + .07 * Math.sin(d * 1.8) + .05 * o), o };
      });
    });
    const caves = CAVES.map(c => {
      const d = line.reduce((a, b) => Math.hypot(b.x - c.at[0], b.z - c.at[1]) < Math.hypot(a.x - c.at[0], a.z - c.at[1]) ? b : a).d;
      const mid = Math.round(d * N / far), span = Math.ceil((c.w / 2 + 1.45) * N / far);
      return { ...c, d, left: mid - span, right: mid + span };
    });

    for (let i = 0; i < N; i++) {
      const cut = caves.find(c => c.left <= i && i < c.right);
      for (let j = cut?.row ?? 0; j < last; j++)
        panel(cliff[i][j], cliff[i + 1][j], cliff[i + 1][j + 1], cliff[i][j + 1]);
    }
    // Return the crest to the hillside, with a broken fringe of scrub.
    const cap = line.map(({ d }, i) => {
      const a = cliff[i][last];
      let o = a.o;
      const land = o => { const [x, , z] = put(d, 0, o); return ground(x, z); };
      while (o > a.o - 22 && land(o) < a.p[1]) o -= .5;
      const b = put(d, 0, o - .6); b[1] = land(o - .6) - .18;
      const bush = mix(rgb(0x647049), rgb(0x9b9b6b), noise(d * .42, 1, 3));
      const p = mix(a.p, b, .44); p[1] += noise(d * .7, 5, 1) - .35;
      return [a, point(p, mix(a.c, bush, noise(d * .23, 1, 6)), d, 10), point(b, bush, d, 13)];
    });
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++)
      panel(cap[i][j], cap[i + 1][j], cap[i + 1][j + 1], cap[i][j + 1]);

    const xz = v => [v.p[0], v.p[2]];
    const block = (...points) => grid?.polygon(points.map(xz));
    for (const c of caves) {
      const { left, right, row, d, w, h, reach } = c;
      // Trace the three exposed edges of the cut itself, then loft the very
      // same vertices down to an asymmetric arch and back into the rock.
      const edge = [...cliff[left].slice(0, row), ...cliff.slice(left, right + 1).map(a => a[row]),
        ...cliff[right].slice(0, row).reverse()];
      const n = edge.length - 1;
      const rim = edge.map((_, i) => {
        const side = Math.min(i, n - i), s = i < n / 2 ? -1 : 1;
        const a = side < row ? .88 * beds[side][0] / beds[row][0] : .88 + (side - row) * (Math.PI - 1.76) / (right - left);
        const t = side ? Math.sin(a) ** c.crown : 0, x = side ? s * Math.cos(a) ** .81 : s;
        const chip = noise(d + i * 1.7, 4, 3) - .5;
        const u = d + w / 2 * (x * (1 + chip * .14) + c.lean * t);
        const y = side ? h * t * (1 + chip * .078 + .085 * x) : -1.35;
        const ledge = side < row ? beds[side][1] : 0;
        return { u, y, o: .7 * face(u, y) + .3 * OUT + .39 * chip + ledge, x };
      });
      const ring = (depth, scale, shade) => rim.map(({ u, y, o, x }, i) => {
        const chip = (noise(i * 1.3, depth * 2, d) - .5) * Math.min(1, Math.abs(depth));
        const q = d + (u - d) * scale + chip * .31, z = y * scale + chip * .25;
        // Extend the overhang on the steep eastern approach. Keep the back
        // fixed where the rising ground still leaves enough headroom.
        const out = (o - OUT + reach) * clamp(1 - depth / 4.6) + OUT - depth + chip * .46;
        return point(put(q, z, out), skin(q, z, shade * (1 + .34 * chip)), q + depth * x, z + depth * (1 - Math.abs(x)) * .85);
      });
      const rings = [edge, ring(-.19, 1.12, .99), ring(0, 1, .73), ring(.9, .95, .23), ring(2.55, .9, .045), ring(4.6, .78, .001)];
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j - 1], b = rings[j];
        for (let i = 0; i < n; i++) panel(a[i], b[i], b[i + 1], a[i + 1]);
      }
      // Close across the chamber in beds. A fan to the centre catches
      // specular light in spokes even in the darkest part of the cave.
      const back = rings.at(-1);
      for (let i = 0; i < n / 2 - 1; i++) panel(back[i], back[n - i], back[n - i - 1], back[i + 1]);
      facet(back[n / 2 - 1], back[n / 2 + 1], back[n / 2]);

      // A shadow following the terrain. Fade it into the rock platform at the entrance.
      const sand = Array.from({ length: 9 }, (_, j) => Array.from({ length: 9 }, (_, i) => {
        const q = d + (i - 4) / 8 * w * (1.19 - .026 * j), o = OUT + reach + 1.2 - j * (6.5 + reach) / 8;
        const p = put(q, 0, o); p[1] = ground(p[0], p[2]) + (j ? .08 + .16 * clamp((j - 4) / 2) : -.09);
        const light = clamp(1 - j / 5.7 - Math.abs(i - 4) * .08);
        return point(p, mix(rgb(0x080808), rgb(0xd1c2a7), light ** 2.5), q, o);
      }));
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++)
        panel(sand[j][i], sand[j][i + 1], sand[j + 1][i + 1], sand[j + 1][i]);

      // Carry both jambs to the back. Use the actual rim so the visitor can't
      // slip through the tapered sides or walk through the dark end.
      for (const k of [0, n]) {
        const outer = cliff[k ? right : left][1], a = rings[2][k ? n - 1 : 1], b = back[k];
        const heel = { p: put(k ? line[right].d : line[left].d, 0, 0) };
        block(outer, a, rings[4][k ? n - 1 : 1], b, heel);
      }
      block(back[0], back[n], { p: put(d + w / 2, 0, -.3) }, { p: put(d - w / 2, 0, -.3) });
    }
    for (let i = 0; i < N;) {
      const cut = caves.find(c => i === c.left);
      if (cut) { i = cut.right; continue; }
      const j = Math.min(i + 2, caves.find(c => c.left > i)?.left ?? N);
      block(cliff[i][1], cliff[j][1], { p: put(line[j].d, 0, 0) }, { p: put(line[i].d, 0, 0) });
      i = j;
    }

    // Broad, broken rock shelves with rusty fallen blocks at the feet of the
    // arches. Leave the approach through the middle of each opening clear.
    const slab = (d, o, r, height, colour) => {
      const p = put(d, 0, o), base = ground(p[0], p[2]), tilt = (rnd() - .5) * .32, twist = rnd() * Math.PI;
      const rim = Array.from({ length: 6 }, (_, i) => {
        const a = i * Math.PI / 3, u = Math.cos(a) * r * (.78 + rnd() * .42), v = Math.sin(a) * r * (.45 + rnd() * .37);
        const x = p[0] + u * Math.cos(twist) - v * Math.sin(twist), z = p[2] + v * Math.cos(twist) + u * Math.sin(twist);
        const y = base + height * (.55 + .33 * rnd()) + u * tilt;
        const root = 1.06 + .45 * rnd(), X = p[0] + (x - p[0]) * root, Z = p[2] + (z - p[2]) * root;
        return [point([x, y, z], colour, x, z), point([X, ground(X, Z) - .34, Z], slate, X, Z)];
      });
      const top = point([p[0] + r * .2, base + height, p[2]], colour, p[0], p[2]);
      for (let i = 0; i < 6; i++) {
        const [a, b] = rim[i], [c, e] = rim[(i + 1) % 6];
        // Project the strata along each broken edge instead of stretching the top.
        const side = (v, u) => point(v.p, v.c, u, v.p[1]), l = Math.hypot(a.p[0] - c.p[0], a.p[2] - c.p[2]);
        panel(side(a, d), side(c, d + l), side(e, d + l), side(b, d));
        facet(top, c, a);
      }
    };
    for (const c of caves) for (const s of [-1, 1]) {
      const d = c.d + s * (c.w / 2 + .8);
      slab(d - s * 1.27, OUT + c.reach - .5, .93, .47, mix(slate, silt, .38));
      slab(d, OUT + c.reach + 1.3, 1.2 + rnd() * .78, .6 + rnd() * .6, mix(ochre, silt, rnd()));
      slab(d - s * .8, OUT + c.reach + 2.6, .48 + rnd() * .57, .27 + rnd() * .32, silt);
      for (let i = 0; i < 3; i++) slab(d - s * rnd() * 1.9, OUT + c.reach + 2.1 + rnd() * 2.1, .14 + rnd() * .35, .14 + rnd() * .19, i ? slate : ochre);
    }
    for (let i = 0; i < 39; i++) {
      const d = 4 + rnd() * (far - 8);
      if (caves.some(c => Math.abs(c.d - d) < c.w * .69)) continue;
      const r = .55 + rnd() ** 2 * 2.2;
      slab(d, OUT + rnd() * 9, r, .18 + .26 * r, mix(slate, silt, rnd()));
    }
    made(S, { map: sandstone() });
  }

  // ---- a routed timber sign at each car park (plain words: nobody's badge)
  { const S = sheet(), wood = sheet(), W = 1024, H = 128 * SIGNS.length, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    SIGNS.forEach(({ at: p, from, text }, i) => { g.fillStyle = "#5a3d26"; g.fillRect(0, i * 128, W, 128); g.fillStyle = "rgba(30,16,8,.25)"; for (let k = 0; k < 7; k++) g.fillRect(0, i * 128 + 8 + k * 18, W, 2); g.fillStyle = "#f4efe0"; g.font = "700 78px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text[0], W / 2, i * 128 + 68, W - 90);
      const dx = from[0] - p[0], dz = from[1] - p[1], l = Math.hypot(dx, dz), f = [dx / l, dz / l], n = [f[1], -f[0]], y = ground(...p), w = 2.9, h = .363 * 2, at = (a, b, k) => [p[0] + n[0] * a + f[0] * k, y + 1.05 + b, p[1] + n[1] * a + f[1] * k];
      box(wood, p, n, w, h, .09, y + 1.05, 0x5a3d26); for (const s of [-1.25, 1.25]) box(wood, [p[0] + n[0] * s, p[1] + n[1] * s], n, .16, 2.2, .16, y - .35, 0x4c3524);
      for (const s of [1, -1]) { const A = at(-w / 2 * s, .02, .07 * s), B = at(w / 2 * s, .02, .07 * s), C = at(w / 2 * s, h - .02, .07 * s), D = at(-w / 2 * s, h - .02, .07 * s), v0 = 1 - (i + 1) / SIGNS.length + .004, v1 = 1 - i / SIGNS.length - .004; quad(S, A, B, C, D, [1, 1, 1]); S.U.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1); }
      grid?.polygon(Object.assign([[-1.45, -.12], [1.45, -.12], [1.45, .12], [-1.45, .12]].map(([a, b]) => [p[0] + n[0] * a + f[0] * b, p[1] + n[1] * a + f[1] * b]), { fence: true })); });
    made(wood); made(S, { map: c, roughness: .7 }); }

  m.addParts(parts);
  return { triangles: parts.reduce((s, p) => s + p.positions.length / 9, 0) };
}
