// Explore Logan's Services layers: council's water, sewer and stormwater networks, the transmission lines and substations, and
// the petroleum pipeline licences, drawn over the 3D map from published open data (README.md here says which, and their limits).
// The app (app.html, townServices) loads this file the first time the Services button is pressed, and not before: nothing here is
// fetched or made until someone asks for it. Everything drawn is real, published data; nothing is generated or guessed.
//
// How it draws: pipes and lines are flat ribbons laid just over the ground (model.addParts), in tiles of 1024 m read as you move.
// From higher up the ribbons are made wider (in steps), and from high over the city only the trunk mains show (overview.json).
// Nothing here listens for touches or the mouse: it reads where you are and where you look once a frame, so the sticks are untouched.
//
// Zooming in and out (Ash, 2 December 2026: "When I zoom in close the pipe lines disappear"): what was on the map used to be taken off
// the moment a different width step or the tiles took over, and what replaced it was laid one piece a frame in file order, so the
// middle of the view could sit empty for seconds. Now what's drawn stays until what replaces it is laid, the pieces nearest the
// middle of the view are laid first, and how far out the pipes are drawn grows with your height rather than jumping at a step.

const TILED = ["w", "s", "d"];
const lin = hex => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(c => Math.pow(c / 255, 2.2)); };
const THEME = {
  w: { colour: "#2f8fff", what: "Mains, hydrants, valves, reservoirs, pump stations" },
  s: { colour: "#f0483e", what: "Sewers, rising mains, maintenance holes, pump stations" },
  d: { colour: "#22b563", what: "Pipes, culverts, open drains, pits, treatment devices" },
  e: { colour: "#ff9d1c", what: "Transmission lines, substations, pipeline licences" },
};
// each layer's look: its colour, and how far above its theme's ribbons it sits (so two never lie in the same plane)
const LOOK = {
  wp: { c: "#2f8fff", up: 0 }, wh: { c: "#b9e0ff", up: 0.3, shape: "disc", r: 0.55 }, wv: { c: "#0a3f9c", up: 0.25, shape: "diamond", r: 0.5 },
  sg: { c: "#f0483e", up: 0.06 }, sr: { c: "#ff9bd0", up: 0.09 }, sm: { c: "#ffd0cc", up: 0.36, shape: "disc", r: 0.6 },
  dp: { c: "#22b563", up: 0.12 }, ds: { c: "#8fe3ae", up: 0.15 }, di: { c: "#d9fbe4", up: 0.42, shape: "square", r: 0.5 }, dh: { c: "#0b6e37", up: 0.4, shape: "tri", r: 0.7 },
  el: { c: "#ff9d1c", up: 0.18 }, gp: { c: "#ffd84a", up: 0.21 },
  wr: { c: "#2f8fff" }, wf: { c: "#2f8fff" }, sf: { c: "#f0483e" }, dg: { c: "#22b563" }, dw: { c: "#22b563" }, es: { c: "#ff9d1c" }, ep: { c: "#ffd08a" },
};
const FAC_THEME = { wr: "w", wf: "w", sf: "s", dg: "d", dw: "d" };
const FAC_NAME = { wr: "Reservoir", wf: "Water pump station", sf: "Sewage pump station", dg: "Stormwater device", dw: "Stormwater treatment" };
// half the ribbon's width in metres, close up, from the pipe's diameter in millimetres
const halfWidth = dia => dia >= 600 ? 0.72 : dia >= 375 ? 0.56 : dia >= 200 ? 0.42 : 0.3;
// the materials' codes, spelt out where the code is a standard one
const MATERIAL = { DI: "ductile iron", AC: "asbestos cement", MS: "mild steel", VC: "vitrified clay", RCP: "reinforced concrete", RCBC: "reinforced concrete box",
  FRC: "fibre reinforced concrete", GRP: "glass reinforced plastic", HDPE: "HDPE", "Ductile Iron": "ductile iron", "Polyvinyl Chloride Modified": "PVC-M" };
// how wide, how high up and how far out things are drawn, by how high the camera is over the ground (metres). The steps are close
// enough together that the thinnest pipe is never under about four pixels wide at the top of one (it was under two, on a phone).
// `near` to `radius` is how far out the tiles are read: it grows with your height (REACH) between the two.
const BANDS = [
  { below: 45, k: 1, near: 300, radius: 300, piece: 12, points: true },
  { below: 90, k: 1.6, near: 300, radius: 500, piece: 16, points: true },
  { below: 180, k: 2.6, near: 440, radius: 760, piece: 24, points: true },
  { below: 320, k: 4, near: 760, radius: 760, piece: 32, points: true },
  { below: 550, k: 6.5, near: 1350, radius: 1350, piece: 48, points: false },
  { below: 900, k: 10, near: 1350, radius: 1350, piece: 64, points: false },
  { below: 2600, k: 13, far: true, piece: 160, min: 0 },
  { below: 7500, k: 32, far: true, piece: 400, min: 0 },
  { below: Infinity, k: 75, far: true, piece: 900, min: 1 },
];
const LIFT = 0.7;  // metres over the ground, close up (the model draws its roads a little over the terrain)
const REACH = 5.5;  // how far out the pipes are drawn, as a multiple of your height (between its width step's `near` and `radius`)
const KEEP = 6000;  // the longest something no longer asked for is left on the map while what replaces it is still coming (ms)
const SPARE = 3;    // after a frame's first piece, more are laid only while the frame has spent less than this on them (ms)
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

export async function create(ctx) {
  const { T, m, F, ground, base, list, card, toast, esc, touch } = ctx;
  const get = async name => { const r = await fetch(new URL(name, base)); if (!r.ok) throw new Error(name + " " + r.status); return r.json(); };
  const index = await fetch(new URL("index.json", base), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("index.json " + r.status); return r.json(); });  // (always the latest: it names the build the rest belong to)
  const TILE = index.tile, UNIT = 1 / index.scale;
  const has = Object.fromEntries(TILED.map(t => [t, new Set(index.tiles[t] || [])]));
  const fieldAt = {}; for (const [id, L] of Object.entries(index.layers)) fieldAt[id] = Object.fromEntries(L.fields.map((f, i) => [f, i]));
  const on = new Set(); let info = false, dead = false, band = null, stamp = 0, lastInfo = 0;
  const tiles = new Map();     // "w/3_-12" -> { data, want, loading, failed }: the tiles' data (what's drawn of them is in `units`)
  let overview = null, facs = null, energy = null, loadingOver = null, loadingFacs = null, loadingEnergy = null, inflight = 0, warned = false;

  // ---- shapes ----
  // a ribbon along a line: `pts` is x, z, x, z…; long runs are cut into pieces so the ribbon follows the ground
  const ribbon = (out, pts, hw, up, piece) => {
    const n = pts.length >> 1;
    for (let i = 0; i + 1 < n; i++) {
      let ax = pts[i * 2], az = pts[i * 2 + 1], bx = pts[i * 2 + 2], bz = pts[i * 2 + 3];
      const len = Math.hypot(bx - ax, bz - az); if (len < 0.02) continue;
      const ux = (bx - ax) / len, uz = (bz - az) / len, ext = Math.min(hw * 0.6, len * 0.4);
      if (i > 0) { ax -= ux * ext; az -= uz * ext; } if (i + 2 < n) { bx += ux * ext; bz += uz * ext; }  // a little past each bend, so the outside of it has no gap
      const nx = -uz * hw, nz = ux * hw, steps = Math.max(1, Math.ceil(len / piece));
      let lx = ax - nx, lz = az - nz, rx = ax + nx, rz = az + nz, ly = ground(lx, lz) + up, ry = ground(rx, rz) + up;
      for (let s = 1; s <= steps; s++) { const t = s / steps, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t;
        const Lx = cx - nx, Lz = cz - nz, Rx = cx + nx, Rz = cz + nz, Ly = ground(Lx, Lz) + up, Ry = ground(Rx, Rz) + up;
        out.push(lx, ly, lz, rx, ry, rz, Rx, Ry, Rz, lx, ly, lz, Rx, Ry, Rz, Lx, Ly, Lz);
        lx = Lx; lz = Lz; ly = Ly; rx = Rx; rz = Rz; ry = Ry; }
    }
  };
  // a line in the air (an overhead conductor): a ribbon `h` metres over the ground, seen from below as well
  const wire = (out, pts, hw, h, piece) => {
    const n = pts.length >> 1;
    for (let i = 0; i + 1 < n; i++) {
      const ax = pts[i * 2], az = pts[i * 2 + 1], bx = pts[i * 2 + 2], bz = pts[i * 2 + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.02) continue;
      const nx = -(bz - az) / len * hw, nz = (bx - ax) / len * hw, steps = Math.max(1, Math.ceil(len / piece));
      let px = ax, pz = az, py = ground(ax, az) + h;
      for (let s = 1; s <= steps; s++) { const t = s / steps, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t, cy = ground(cx, cz) + h;
        out.push(px - nx, py, pz - nz, px + nx, py, pz + nz, cx + nx, cy, cz + nz, px - nx, py, pz - nz, cx + nx, cy, cz + nz, cx - nx, cy, cz - nz);
        px = cx; pz = cz; py = cy; }
    }
  };
  const SHAPES = { disc: 10, diamond: 4, square: 4, tri: 3 };
  const marker = (out, x, z, r, up, shape) => { const y = ground(x, z) + up, sides = SHAPES[shape], a0 = shape === "square" ? Math.PI / 4 : shape === "tri" ? Math.PI / 2 : 0;
    for (let i = 0; i < sides; i++) { const a = a0 + i / sides * Math.PI * 2, b = a0 + (i + 1) / sides * Math.PI * 2;
      out.push(x, y, z, x + Math.sin(a) * r, y, z + Math.cos(a) * r, x + Math.sin(b) * r, y, z + Math.cos(b) * r); } };  // (anticlockwise from above: its face is up)
  // a facility you can find from a distance: a square post with a wider cap
  const post = (out, x, z, w, h) => { const y0 = ground(x, z), y1 = y0 + h, c = [[-w, -w], [w, -w], [w, w], [-w, w]];
    for (let i = 0; i < 4; i++) { const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4];
      out.push(x + ax, y0, z + az, x + bx, y0, z + bz, x + bx, y1, z + bz, x + ax, y0, z + az, x + bx, y1, z + bz, x + ax, y1, z + az); }
    const W = w * 2.4, y2 = y1 + w * 1.6;
    for (let i = 0; i < 4; i++) { const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4];
      out.push(x + ax * 2.4, y1, z + az * 2.4, x + bx * 2.4, y1, z + bz * 2.4, x, y2, z); }
    out.push(x - W, y1, z - W, x + W, y1, z - W, x + W, y1, z + W, x - W, y1, z - W, x + W, y1, z + W, x - W, y1, z + W); };
  // a tile's line, from steps back to metres in the model
  const line = (flat, ox, oz, unit) => { const pts = new Array(flat.length); let x = flat[0], z = flat[1]; pts[0] = ox + x * unit; pts[1] = oz + z * unit;
    for (let i = 2; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; pts[i] = ox + x * unit; pts[i + 1] = oz + z * unit; } return pts; };
  // the stretches of a line within `R` metres of a spot (the transmission lines run for tens of kilometres: only what's near is laid close up)
  const within = (pts, cx, cz, R) => { const runs = []; let run = null;
    for (let i = 0; i + 3 < pts.length; i += 2) { const ax = pts[i], az = pts[i + 1], ux = pts[i + 2] - ax, uz = pts[i + 3] - az, l2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((cx - ax) * ux + (cz - az) * uz) / l2));
      if (Math.hypot(cx - ax - ux * k, cz - az - uz * k) > R) { run = null; continue; }
      const k0 = Math.max(0, k - R / Math.sqrt(l2)), k1 = Math.min(1, k + R / Math.sqrt(l2));  // a long span is cut to the part near the spot
      if (!run || k0 > 0) runs.push(run = [ax + ux * k0, az + uz * k0]); run.push(ax + ux * k1, az + uz * k1); if (k1 < 1) run = null; }
    return runs; };

  // ---- what's drawn: units, each one small enough to make inside a frame. A unit is some rows of one layer in one tile, a slice of
  // the trunk mains, a theme's facilities, or the power and gas. `sig` says what it was made for (the width step, and for power
  // and gas close up, whereabouts): when that changes, it is made again. ----
  const units = new Map();    // key -> { parts, n, sig, k, out }: `k` is the width step it was made at, `out` when it stopped being asked for
  const stat = { points: 0, worst: 0, made: 0 };  // points of triangles on the map now; the longest one unit took to make (ms); how many made
  const drop = u => { if (u?.parts) { try { u.parts.remove(); } catch {} u.parts = null; stat.points -= u.n || 0; u.n = 0; } };
  const put = (key, sig, groups, k) => { let u = units.get(key); if (!u) units.set(key, u = {}); drop(u); u.sig = sig; u.k = k; u.out = 0; const parts = []; let n = 0;
    for (const [hex, arr, more] of groups) if (arr.length) { parts.push({ positions: new Float32Array(arr), color: lin(hex), unlit: true, matrix: I4, ...more }); n += arr.length / 3; }
    if (parts.length) { u.parts = m.addParts(parts); u.n = n; stat.points += n; } stat.made++; };
  const CHUNK = { line: 240, point: 1200, over: 900 };
  const makers = {
    // t:<theme>/<tx>_<tz>:<layer>:<slice> — some rows of one layer of one tile
    t: (key, B) => { const [, at, id, slice] = key.split(":"), rec = tiles.get(at), rows = rec.data[id], L = index.layers[id], look = LOOK[id], [tx, tz] = at.split("/")[1].split("_").map(Number), ox = tx * TILE, oz = tz * TILE, out = [], up = (LIFT + look.up) * B.k;
      if (L.kind === "line") { const di = fieldAt[id].dia; for (const row of rows.slice(slice * CHUNK.line, (+slice + 1) * CHUNK.line)) ribbon(out, line(row[row.length - 1], ox, oz, UNIT), halfWidth(di == null ? 300 : row[di]) * B.k, up, B.piece); }
      else if (B.points) { const step = 2 + L.fields.length; for (let i = slice * CHUNK.point * step, end = Math.min(rows.length, (+slice + 1) * CHUNK.point * step); i < end; i += step) marker(out, ox + rows[i] * UNIT, oz + rows[i + 1] * UNIT, look.r * B.k, up, look.shape); }
      return [[look.c, out]]; },
    // o:<layer>:<slice> — a slice of the trunk mains, for the view from high up
    o: (key, B) => { const [, id, slice] = key.split(":"), out = [], look = LOOK[id], up = (LIFT + look.up) * B.k;
      for (const [dia, flat] of overview.lines[id].slice(slice * CHUNK.over, (+slice + 1) * CHUNK.over)) { if (B.min && id !== "ds" && dia < (id === "dp" ? 1200 : 375)) continue; ribbon(out, line(flat, 0, 0, 1), halfWidth(dia || 300) * B.k, up, B.piece); }
      return [[look.c, out]]; },
    // f:<theme> — its facilities, as posts you can find from a distance
    f: (key, B) => { const [, t] = key.split(":"), by = {}, s = Math.sqrt(Math.max(1, Math.min(B.k, 24)));
      for (const f of facs) if (FAC_THEME[f.k] === t) post(by[f.k] ||= [], f.x, f.z, (f.k === "wr" ? 1.1 : 0.7) * s, (f.k === "wr" ? 16 : 10) * s);
      return Object.entries(by).map(([k, out]) => [LOOK[k].c, out, { doubleSide: true }]); },
    // e:lines, e:pipes, e:posts — power and gas: close up, only what is within 3 km of where you are or look
    e: (key, B, V) => { const [, what] = key.split(":"), s = Math.sqrt(Math.max(1, Math.min(B.k, 24))), piece = Math.max(B.piece, 60), near = pts => B.far ? [pts] : within(pts, V.fx, V.fz, 3000);
      if (what === "posts") { const subs = [], plants = []; for (const q of energy.subs) post(subs, q.x, q.z, 1.2 * s, 18 * s); for (const q of energy.plants) post(plants, q.x, q.z, 1.2 * s, 18 * s);
        return [[LOOK.es.c, subs, { doubleSide: true }], [LOOK.ep.c, plants, { doubleSide: true }]]; }
      if (what === "pipes") { const out = []; for (const p of energy.pipes) for (const run of near(line(p.p, 0, 0, UNIT))) ribbon(out, run, 0.9 * B.k, (LIFT + LOOK.gp.up) * B.k, piece); return [[LOOK.gp.c, out]]; }
      const lines = [], wires = [];
      for (const l of energy.lines) { const hw = (l.kv >= 200 ? 1.2 : 0.8) * B.k; for (const run of near(line(l.p, 0, 0, UNIT))) { ribbon(lines, run, hw, (LIFT + LOOK.el.up) * B.k, piece);
        if (!B.far && /overhead/i.test(l.c)) wire(wires, run, hw * 0.5, l.kv >= 200 ? 32 : 24, piece); } }
      return [[LOOK.el.c, lines], [LOOK.el.c, wires, { doubleSide: true }]]; },
  };

  // ---- where you are, and what that asks for ----
  const view = () => { const c = m.getCamera(), car = T.car?.in ? T.car.where?.() : null, foot = !!T.walk || !!(car && car.x != null);
    const h = Math.max(0, c.y - ground(c.x, c.z)); let fx = foot ? (car?.x ?? F.pos.x) : c.x, fz = foot ? (car?.z ?? F.pos.z) : c.z, aimed = false;
    if (!foot && c.pitch < -0.05) {  // flying: the ground the middle of the screen is on
      const cp = Math.cos(c.pitch), dx = -Math.sin(c.yaw) * cp, dy = Math.sin(c.pitch), dz = -Math.cos(c.yaw) * cp, far = Math.min(6000, 3 * h + 400);
      for (let d = 0, step = 2; d < far; d += step, step = Math.max(2, d * 0.04)) { const x = c.x + dx * d, z = c.z + dz * d; if (c.y + dy * d <= ground(x, z)) { fx = x; fz = z; aimed = true; break; } } }
    return { h, fx, fz, foot, aimed }; };
  const pickBand = h => { if (band) { const i = BANDS.indexOf(band), lo = i ? BANDS[i - 1].below * 0.88 : -1, hi = band.below * 1.12; if (h >= lo && h < hi) return band; } return BANDS.find(b => h < b.below); };
  const fail = () => { if (!warned) { warned = true; toast("Some of the services couldn't load. Check your connection."); setTimeout(() => { warned = false; }, 20000); } };
  const loadTile = (key, rec) => { rec.loading = true; inflight++;
    get(key + ".json?v=" + index.built).then(d => { rec.data = d; }, () => { rec.failed = performance.now(); fail(); }).finally(() => { rec.loading = false; inflight--; }); };
  const slices = (n, size) => Math.max(1, Math.ceil(n / size));

  let wanted = new Map();     // unit key -> sig, as of the last look round, nearest the middle of the view first
  let flush = false, busySince = 0;
  const held = () => !!(F.joys?.some(j => j.held?.()) || F.touches?.size);  // a thumb on a stick or the view (a phone)
  const frame = () => { if (dead) return; const now = performance.now();
    if (!on.size) { if (tiles.size || units.size) clear(); return; }
    if (document.hidden || document.body.classList.contains("bsboss") || document.body.classList.contains("bsracing")) return;  // not while there's a fight or a race on
    const V = view(), B = band = pickBand(V.h);
    if (now - stamp > 180) { stamp = now; const want = [], asked = [];
      // which tiles: those within reach of where you are (or look), nearest first
      if (!B.far) { const R0 = Math.max(B.near, Math.min(B.radius, V.h * REACH)), R = touch ? Math.min(R0, 1000) : R0, a = Math.floor((V.fx - R) / TILE), b = Math.floor((V.fx + R) / TILE), c = Math.floor((V.fz - R) / TILE), d = Math.floor((V.fz + R) / TILE);
        for (const t of TILED) if (on.has(t)) for (let tx = a; tx <= b; tx++) for (let tz = c; tz <= d; tz++) { const at = tx + "_" + tz;
          if (!has[t].has(at)) continue; const nx = Math.max(tx * TILE, Math.min(V.fx, (tx + 1) * TILE)), nz = Math.max(tz * TILE, Math.min(V.fz, (tz + 1) * TILE)), far = Math.hypot(nx - V.fx, nz - V.fz);
          if (far <= R) want.push([far, t + "/" + at]); } }
      want.sort((p, q) => p[0] - q[0]); const wantSet = new Set(want.map(w => w[1])); let coming = false;
      for (const [key, rec] of tiles) { rec.want = wantSet.has(key); if (rec.want) continue;  // its data is kept while you're near, for coming back
        const [tx, tz] = key.split("/")[1].split("_").map(Number); if (!on.has(key[0]) || Math.hypot((tx + 0.5) * TILE - V.fx, (tz + 0.5) * TILE - V.fz) > 4 * TILE) tiles.delete(key); }
      for (const [far, key] of want) { let rec = tiles.get(key); if (!rec) tiles.set(key, rec = { want: true });
        if (!rec.data && !rec.loading && inflight < 3 && !(rec.failed && now - rec.failed < 8000)) loadTile(key, rec);
        if (!rec.data) { if (!rec.failed) coming = true; continue; }
        for (const [id, rows] of Object.entries(rec.data)) { const L = index.layers[id]; if (!L || !LOOK[id]) continue;
          const n = L.kind === "line" ? slices(rows.length, CHUNK.line) : slices(rows.length / (2 + L.fields.length), CHUNK.point); for (let i = 0; i < n; i++) asked.push([far, `t:${key}:${id}:${i}`, B.k]); } }
      const piped = [...on].some(t => t !== "e");
      if (piped && !facs && !loadingFacs) loadingFacs = get("facilities.json?v=" + index.built).then(d => { facs = d.fac; }, fail).finally(() => { loadingFacs = null; });
      if (piped && B.far && !overview && !loadingOver) loadingOver = get("overview.json?v=" + index.built).then(d => { overview = d; }, fail).finally(() => { loadingOver = null; });
      if (on.has("e") && !energy && !loadingEnergy) loadingEnergy = get("energy.json?v=" + index.built).then(d => { energy = d; }, fail).finally(() => { loadingEnergy = null; });
      for (const t of TILED) if (on.has(t)) { if (facs) asked.push([200, "f:" + t, B.k]);
        if (B.far && overview) for (const [id, rows] of Object.entries(overview.lines)) if (index.layers[id].theme === t) for (let i = 0, n = slices(rows.length, CHUNK.over); i < n; i++) asked.push([0, `o:${id}:${i}`, B.k]); }
      if (energy && on.has("e")) { const where = B.far ? "" : `:${Math.round(V.fx / 1000)}:${Math.round(V.fz / 1000)}`; asked.push([250, "e:lines", B.k + where], [250, "e:pipes", B.k + where], [260, "e:posts", B.k]); }
      asked.sort((p, q) => p[0] - q[0]); wanted = new Map(asked.map(q => [q[1], q[2]]));
      // What's no longer asked for stays on the map until what replaces it is there (or `KEEP` is up), so a zoom never empties the
      // view. Not what's far too wide for where you now are (the city-wide ribbons, seen from close), nor a layer just turned off.
      let more = coming || !!loadingOver || (B.far && piped && !overview); if (!more) for (const [key, sig] of wanted) if (units.get(key)?.sig !== sig) { more = true; break; }
      for (const [key, u] of units) { if (wanted.has(key)) { u.out = 0; continue; } u.out ||= now;
        if (flush || !more || now - u.out > KEEP || u.k > B.k * 5 || stat.points > 800000) { drop(u); units.delete(key); } }
      flush = false; busySince = more ? busySince || now : 0; busy.hidden = info || !busySince || now - busySince < 700; }
    // lay what's asked for and isn't there yet, nearest first. One piece a frame, and more in the same frame only while they come
    // cheap (and never more than one while a thumb is down on a phone): never a long stall.
    const spare = touch && held() ? 0 : SPARE; let spent = 0;
    for (const [key, sig] of wanted) { if (units.get(key)?.sig === sig) continue; if (key[0] === "t" && !tiles.get(key.split(":")[1])?.data) continue;
      const t0 = performance.now(); put(key, sig, makers[key[0]](key, B, V), B.k); const took = performance.now() - t0; stat.worst = Math.max(stat.worst, took); spent += took; if (spent >= spare) break; }
    if (info && now - lastInfo > 500) { lastInfo = now; describe(V); }
  };
  const clear = () => { for (const u of units.values()) drop(u); units.clear(); tiles.clear(); wanted = new Map(); busySince = 0; busy.hidden = true; };

  // ---- What's here: the nearest of each kind to where you stand, or to the middle of the screen when flying ----
  const words = (id, f, row) => { const L = index.layers[id], i = fieldAt[id][f]; if (i == null) return ""; const v = row[i]; return L.look[f] ? L.look[f][v] || "" : v; };
  const metres = cm => (cm / 100).toFixed(2) + " m";
  const dist = d => d < 10 ? d.toFixed(1) + " m" : Math.round(d) + " m";
  const low = t => String(t || "").replace(/\b[A-Z][a-z]+\b/g, w => w.toLowerCase());  // "Maintenance Hole" to "maintenance hole"; "TEP" and "PVC-U" as they are
  const head = (...a) => a.filter(Boolean).join(" ");
  const size = r => r("dia") ? r("dia") + " mm" : "", mat = r => MATERIAL[r("mat")] || r("mat"), laid = r => r("year") ? "laid " + r("year") : "";
  const whose = r => r("own") && r("own") !== "Logan City Council" ? (r("own") === "Private" ? "private" : r("own")) : "";
  // a level is only given when it could be one there: within reach of the model's ground at that spot (a few records hold something else)
  const fits = (cm, g) => cm != null && cm / 100 < g + 4 && cm / 100 > g - 40;
  const inverts = (us, ds, g) => { const a = fits(us, g) ? us : null, b = fits(ds, g) ? ds : null;
    return a != null && b != null ? a > b ? `invert ${metres(a)} falling to ${metres(b)}` : a === b ? `invert ${metres(a)}` : `invert ${metres(a)} and ${metres(b)}`
      : a != null ? `upstream invert ${metres(a)}` : b != null ? `downstream invert ${metres(b)}` : ""; };
  const say = {
    wp: r => [head(size(r), mat(r), r("use") === "Trunk" ? "trunk water main" : r("use") && r("use") !== "Reticulation" ? `water main (${low(r("use"))})` : "water main"), laid(r), whose(r)],
    sg: (r, g) => [head(size(r), mat(r), r("use") === "Trunk" ? "trunk sewer" : r("use") && r("use") !== "Reticulation" ? `sewer (${low(r("use"))})` : "gravity sewer"), laid(r), inverts(r("us"), r("ds"), g), whose(r)],
    sr: r => [head(size(r), mat(r), r("use") === "Scour" ? "sewer scour line (pressure)" : "sewer rising main (pressure)"), laid(r), whose(r)],
    dp: r => [head(r("dia") ? r("dia") + " mm" : r("w") && r("h") ? `${r("cells") > 1 ? r("cells") + " x " : ""}${r("w")} x ${r("h")} mm` : "", mat(r), /culvert/i.test(r("use")) ? "stormwater culvert" : "stormwater pipe"), laid(r), whose(r)],
    ds: r => [low(r("use") || "Open drain"), r("mat") ? /ed$/.test(r("mat")) ? low(r("mat")) : low(r("mat")) + " lined" : "", whose(r)],
    wh: r => [r("use") || "Hydrant"],
    wv: r => [head(/valve/i.test(r("type")) ? low(r("type")) : r("type") ? low(r("type")) + " valve" : "valve", r("use") && r("use") !== "Other" ? `(${low(r("use"))})` : ""), size(r)],
    sm: (r, g) => ["sewer " + low(r("use") || "maintenance hole"), fits(r("inv"), g) ? "invert " + metres(r("inv")) : ""],
    di: r => ["stormwater " + low(r("use") || "pit") + (r("inlet") ? ` (${low(r("inlet").replace(/^OTHER - /, ""))})` : ""), r("depth") ? metres(r("depth")) + " deep" : "", whose(r)],
    dh: r => ["stormwater headwall", whose(r)],
  };
  const nearest = (V, reach) => { const best = {};
    const tx0 = Math.floor((V.fx - reach) / TILE), tx1 = Math.floor((V.fx + reach) / TILE), tz0 = Math.floor((V.fz - reach) / TILE), tz1 = Math.floor((V.fz + reach) / TILE);
    for (const t of TILED) if (on.has(t)) for (let tx = tx0; tx <= tx1; tx++) for (let tz = tz0; tz <= tz1; tz++) { const rec = tiles.get(`${t}/${tx}_${tz}`); if (!rec?.data) continue; const ox = tx * TILE, oz = tz * TILE;
      for (const [id, rows] of Object.entries(rec.data)) { const L = index.layers[id]; if (!L) continue;
        if (L.kind === "line") for (const row of rows) { const p = line(row[row.length - 1], ox, oz, UNIT);
          for (let i = 0; i + 3 < p.length; i += 2) { const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((V.fx - p[i]) * ux + (V.fz - p[i + 1]) * uz) / l2));
            const x = p[i] + ux * k, z = p[i + 1] + uz * k, d = Math.hypot(V.fx - x, V.fz - z); if (d > reach) continue;
            // the two nearest that differ (a trunk main beside a street main is two pipes; one pipe cut at a tile's edge is one)
            const list = best[id] ||= [], sig = row.slice(0, -1).join(), same = list.find(c => c.sig === sig);
            if (same) { if (d < same.d) Object.assign(same, { d, x, z }); } else list.push({ d, row, x, z, sig }); list.sort((a, b) => a.d - b.d); list.length = Math.min(list.length, 2); } }
        else { const step = 2 + L.fields.length; for (let i = 0; i < rows.length; i += step) { const x = ox + rows[i] * UNIT, z = oz + rows[i + 1] * UNIT, d = Math.hypot(x - V.fx, z - V.fz);
          if (d <= reach && (!best[id] || d < best[id][0].d)) best[id] = [{ d, row: rows.slice(i + 2, i + step), x, z }]; } } } }
    return best; };
  const along = (flat, x, z) => { const p = line(flat, 0, 0, UNIT); let best = Infinity;
    for (let i = 0; i + 3 < p.length; i += 2) { const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((x - p[i]) * ux + (z - p[i + 1]) * uz) / l2)); best = Math.min(best, Math.hypot(x - p[i] - ux * k, z - p[i + 1] - uz * k)); }
    return best; };
  const describe = V => { const far = !band || band.far, reach = V.foot ? 40 : Math.max(40, Math.min(250, V.h * 0.35)), best = far ? {} : nearest(V, reach), pipes = [], more = [], others = [], points = [];
    const item = (into, theme, text, d) => into.push([d, `<li><i style="background:${THEME[theme].colour}"></i><span>${esc(text.replace(/^./, c => c.toUpperCase()))}</span><b>${esc(dist(d))}</b></li>`]);
    for (const id of Object.keys(say)) (best[id] || []).forEach((b, i) => { const L = index.layers[id];
      item(L.kind !== "line" ? points : i ? more : pipes, L.theme, say[id](f => words(id, f, b.row), m.groundAt(b.x, b.z)).filter(Boolean).join(", "), b.d); });
    if (facs) for (const f of facs) { const t = FAC_THEME[f.k]; if (!on.has(t)) continue; const d = Math.hypot(f.x - V.fx, f.z - V.fz); if (d <= Math.max(reach, 120)) item(others, t, [f.n || FAC_NAME[f.k], ...f.d].join(", "), d); }
    if (energy && on.has("e")) { const R = Math.max(reach, 150), seen = new Set(), lines = [];
      for (const l of energy.lines) { const d = along(l.p, V.fx, V.fz); if (d <= R && !seen.has(l.n)) { seen.add(l.n); item(lines, "e", `${l.n}: ${l.kv} kV ${l.c.toLowerCase()} transmission line${/operational/i.test(l.s) ? "" : ", " + l.s.toLowerCase()}`, d); } }
      others.push(...lines.sort((a, b) => a[0] - b[0]).slice(0, 2));  // (where several meet, at a substation, the two nearest)
      for (const p of energy.pipes) { const d = along(p.p, V.fx, V.fz), n = `${p.what} pipeline licence ${p.id}`; if (d <= R && !seen.has(n)) { seen.add(n); item(others, "e", `${n}, ${p.n}, ${p.own} (${p.s.toLowerCase()})`, d); } }
      for (const q of energy.subs) { const d = Math.hypot(q.x - V.fx, q.z - V.fz); if (d <= Math.max(R, 300)) item(others, "e", `${q.n} substation, ${q.kv} kV`, d); }
      for (const q of energy.plants) { const d = Math.hypot(q.x - V.fx, q.z - V.fz); if (d <= Math.max(R, 300)) item(others, "e", `${q.n} power station${q.fuel ? ", " + q.fuel.toLowerCase() : ""}${q.mw ? ", " + q.mw + " MW" : ""}${/operational/i.test(q.s) ? "" : ", " + q.s.toLowerCase()}`, d); } }
    // the pipes first (the nearest of each kind, then a second where there is one), then what else is close, then the fittings, nearest first
    const byDistance = (a, b) => a[0] - b[0], rows = [...pipes, ...more.sort(byDistance), ...others.sort(byDistance), ...points.sort(byDistance)].slice(0, touch ? 4 : 8).map(r => r[1]);
    const where = V.foot ? "you" : V.aimed ? "the +" : "the ground below you";
    const none = far && on.size && !rows.length ? "Fly lower to read the pipes here." : [...tiles.values()].some(r => r.want && !r.data) ? "Loading…" : `Nothing recorded within ${Math.round(reach)} m of ${where}.`;
    const html = rows.length ? `<p class="bs-svc-h">Nearest to ${esc(where)}${far ? " (fly lower for the pipes)" : ""}</p><ul>${rows.join("")}</ul>` : `<p class="bs-svc-h">${esc(none)}</p>`;
    if (html !== describe.last) { describe.last = html; card.querySelector("[data-svc-here]").innerHTML = html; }
    cross.hidden = !(info && !V.foot && V.aimed); };

  // ---- the list, and the card under the top buttons ----
  const date = iso => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };
  const cross = document.createElement("i"); cross.className = "bs-svc-x"; cross.hidden = true; cross.setAttribute("aria-hidden", "true"); card.parentNode.appendChild(cross);
  // a line in the card while the layers for where you now are are still coming (when What's here is on, it says so itself)
  const busy = document.createElement("p"); busy.className = "bs-svc-h"; busy.hidden = true; busy.textContent = "Loading the layers here…"; card.insertBefore(busy, card.firstChild);
  const draw = () => { list.innerHTML = index.themes.map(t => `<button type="button" role="menuitemcheckbox" aria-checked="${on.has(t.id)}" data-svc="${t.id}"><i style="background:${THEME[t.id].colour}"></i>${esc(t.name)}<small>${esc(THEME[t.id].what)}. ${t.id === "e" ? "Revised" : "As at"} ${esc(date(t.asAt))}.</small></button>`).join("")
      + `<button type="button" role="menuitemcheckbox" aria-checked="${info}" data-svc="here"><i class="q">?</i>What's here<small>The nearest pipes to where you stand or look: size, material, age and levels</small></button>`
      + `<p><b>Never dig or design from this.</b> It is a guide only, from open data, and not endorsed by Logan City Council. Lodge a free <a href="https://www.byda.com.au/" target="_blank" rel="noopener">Before You Dig Australia</a> enquiry.</p>`
      + `<p>Street power lines and telecommunications aren't open data. For power lines, see the <a href="https://www.lookupandlive.com.au/" target="_blank" rel="noopener">Look up and Live</a> map.</p>`; };
  const showCard = () => { card.hidden = !on.size; card.querySelector("[data-svc-here]").hidden = !info; if (!info) { cross.hidden = true; describe.last = ""; card.querySelector("[data-svc-here]").innerHTML = ""; }
    ctx.btn.setAttribute("aria-pressed", String(on.size > 0)); };
  list.onclick = e => { const b = e.target.closest("[data-svc]"); if (!b) return; const id = b.dataset.svc;
    if (id === "here") { info = !info; if (info && !on.size) for (const t of TILED) on.add(t); }
    else if (on.has(id)) { on.delete(id); if (!on.size) info = false; } else on.add(id);
    stamp = 0; lastInfo = 0; flush = true; draw(); showCard(); list.querySelector(`[data-svc="${id}"]`)?.focus({ preventScroll: true }); };
  draw(); showCard();

  return {
    frame,
    // a different model has been swapped in (the sharper one): its ground isn't quite the same, so everything is laid again
    swapped: () => { for (const u of units.values()) u.sig = null; },
    active: () => on.size > 0,
    dispose: () => { dead = true; clear(); cross.remove(); busy.remove(); list.onclick = null; list.innerHTML = ""; card.hidden = true; },
    state: () => ({ on: [...on], info, band: band?.k, tiles: [...tiles].filter(([, r]) => r.want).length, loaded: [...tiles].filter(([, r]) => r.data).length, units: units.size, waiting: [...wanted].filter(([k, sig]) => units.get(k)?.sig !== sig).length, kept: [...units.keys()].filter(k => !wanted.has(k)).length, ...stat, worst: Math.round(stat.worst) }),
  };
}
