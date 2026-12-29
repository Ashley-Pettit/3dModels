// Explore Logan's Services layers: council's water, sewer and stormwater networks, the transmission lines and substations, and
// the petroleum pipeline licences, drawn over the 3D map from published open data (README.md here says which, and their limits).
// The app (app.html, townServices) loads this file the first time the Services button is pressed, and not before: nothing here is
// fetched or made until someone asks for it. Everything drawn is real, published data; nothing is generated or guessed.
//
// The site check (Ash, 2 December 2026: "Add more that you recommend") is here too: the lots with their zone and planning overlays,
// the easements, and the development applications council is assessing, from council's published map data (site.json, l/ and da.json, made
// by tools/services/site.py). Lots are white outlines, easements violet, applications magenta posts; What's here names the lot
// under you (or under the cross), its zone, its overlays and any applications on it. No applicant's name is kept or shown.
//
// How it draws: pipes and lines are flat ribbons laid just over the ground (model.addParts), in tiles of 1024 m read as you move.
// From higher up the ribbons are made wider (in steps), and from high over the city only the trunk mains show (overview.json).
// Nothing here listens for touches or the mouse: it reads where you are and where you look once a frame, so the sticks are untouched.
//
// Street, Parks and paths, and Phone towers (Ash, 3 December 2026: "Can you shown nbn lines, telephone lines or anything else?", then
// "Do what you reckon"): phone and nbn cables aren't published, so these are what is. Streetlights (Energex's, with the pole number to
// give when one is out, and council's own), council's bus stops, traffic signals and footpaths; public toilets and the bike and walking
// trails; and the phone towers, with which networks are on each, from the ACMA's register (towers.json, tools/towers/build.py). The
// street and park layers are tiles like the pipes' (k/ and p/, made by tools/services/street.py) and read the same way.
//
// Zooming in and out (Ash, 2 December 2026: "When I zoom in close the pipe lines disappear"): what was on the map used to be taken off
// the moment a different width step or the tiles took over, and what replaced it was laid one piece a frame in file order, so the
// middle of the view could sit empty for seconds. Now what's drawn stays until what replaces it is laid, the pieces nearest the
// middle of the view are laid first, and how far out the pipes are drawn grows with your height rather than jumping at a step.

const TILED = ["w", "s", "d", "k", "p"], PIPES = ["w", "s", "d"];  // (the tiled themes; the pipes among them, which have facilities and a view from high up)
const lin = hex => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(c => Math.pow(c / 255, 2.2)); };
const THEME = {
  w: { colour: "#2f8fff", what: "Mains, hydrants, valves, reservoirs, pump stations" },
  s: { colour: "#f0483e", what: "Sewers, rising mains, maintenance holes, pump stations" },
  d: { colour: "#22b563", what: "Pipes, culverts, open drains, pits, treatment devices" },
  e: { colour: "#ff9d1c", what: "Transmission lines, substations, pipeline licences" },
  k: { colour: "#ffca28", what: "Streetlights (Energex's and council's), bus stops, traffic signals (2018) and footpaths" },
  p: { colour: "#9ccc65", what: "Public toilets, and the bike and walking trails council manages" },
  m: { colour: "#22d3ee", what: "Mobile and nbn towers, and which networks are on each. Based on Australian Communications and Media Authority information" },
};
const ORDER = ["w", "s", "d", "e", "k", "p", "m"];  // (the list's order)
// each layer's look: its colour, and how far above its theme's ribbons it sits (so two never lie in the same plane)
const LOOK = {
  wp: { c: "#2f8fff", up: 0 }, wh: { c: "#b9e0ff", up: 0.3, shape: "disc", r: 0.55 }, wv: { c: "#0a3f9c", up: 0.25, shape: "diamond", r: 0.5 },
  sg: { c: "#f0483e", up: 0.06 }, sr: { c: "#ff9bd0", up: 0.09 }, sm: { c: "#ffd0cc", up: 0.36, shape: "disc", r: 0.6 },
  dp: { c: "#22b563", up: 0.12 }, ds: { c: "#8fe3ae", up: 0.15 }, di: { c: "#d9fbe4", up: 0.42, shape: "square", r: 0.5 }, dh: { c: "#0b6e37", up: 0.4, shape: "tri", r: 0.7 },
  el: { c: "#ff9d1c", up: 0.18 }, gp: { c: "#ffd84a", up: 0.21 },
  wr: { c: "#2f8fff" }, wf: { c: "#2f8fff" }, sf: { c: "#f0483e" }, dg: { c: "#22b563" }, dw: { c: "#22b563" }, es: { c: "#ff9d1c" }, ep: { c: "#ffd08a" },
  // the street and park layers: footpaths a ribbon as wide as the path (`wf`, its width in cm), trails brown; lights thin posts, bus
  // stops amber squares, signals orange triangles, toilets short lilac posts
  kf: { c: "#cfd8dc", up: 0.24, hw: 0.4, wf: "w" }, pr: { c: "#c8a27a", up: 0.27, hw: 0.5 },
  kl: { c: "#ffe680", up: 0, shape: "post", r: 0.09, h: 7 }, kc: { c: "#fff6c8", up: 0, shape: "post", r: 0.1, h: 6 },
  kb: { c: "#ffca28", up: 0.45, shape: "square", r: 0.9 }, kg: { c: "#ff6e40", up: 0.45, shape: "tri", r: 1 }, pt: { c: "#ce93d8", up: 0, shape: "post", r: 0.6, h: 3 },
};
// the site check's layers: the lots (with the easements), and the development applications
const SITE = {
  l: { colour: "#ffffff", name: "Lots, zoning and easements", ease: "#c9a0ff", pick: "#fff36b" },
  a: { colour: "#ff4fd8", name: "Development applications" },
};
// a chip for the zone in What's here (the lots themselves are drawn white): the kinds of zone, by the words in their names
const ZONE_CHIP = [[/residential/i, "#ff9ec4"], [/centre|mixed/i, "#7fb7ff"], [/industry/i, "#b08cff"], [/recreation|environment/i, "#4fd07a"], [/rural/i, "#d9c08a"], [/emerging|priority/i, "#ffb347"]];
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
  { below: 45, k: 1, near: 300, radius: 300, piece: 6, points: true },
  { below: 90, k: 1.6, near: 300, radius: 500, piece: 16, points: true },
  { below: 180, k: 2.6, near: 440, radius: 760, piece: 24, points: true },
  { below: 320, k: 4, near: 760, radius: 760, piece: 32, points: true },
  { below: 550, k: 6.5, near: 1350, radius: 1350, piece: 48, points: false },
  { below: 900, k: 10, near: 1350, radius: 1350, piece: 64, points: false },
  { below: 2600, k: 13, far: true, piece: 160, min: 0 },
  { below: 7500, k: 32, far: true, piece: 400, min: 0 },
  { below: Infinity, k: 75, far: true, piece: 900, min: 1 },
];
const LIFT = 0.38;  // metres over the ground, close up: just over the model's streets (0.22 m since logan-model.js v57), so the pipes lie
// along the street like a locator's paint rather than floating at knee height (Ash, 10 December 2026: "In Logan the pipes render above the
// ground. Can you do it along the ground?"). It was 0.7, over the streets at 0.45 m. Close up the pieces are shorter, so a pipe follows
// the ground's rises and dips between its points
const REACH = 5.5;  // how far out the pipes are drawn, as a multiple of your height (between its width step's `near` and `radius`)
const KEEP = 6000;  // the longest something no longer asked for is left on the map while what replaces it is still coming (ms)
const SPARE = 3;    // after a frame's first piece, more are laid only while the frame has spent less than this on them (ms)
const LOTS_K = 4;   // the lots are drawn up to this width step (under about 320 m up): above it there are too many to read
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

// The pipes a town has. What's here turns these on, and only these: Inverloch has water alone, and with the sewer and stormwater on
// as well there was nothing in its list to turn them off, so Pipes stayed lit and its warning stayed up (Ash, 23 December 2026)
export const pipesOf = themes => PIPES.filter(t => themes.some(q => q.id === t));

export async function create(ctx) {
  const { T, m, F, ground, base, list, card, toast, esc, touch } = ctx;
  // Logan's two lists (ctx.layers; Ash, 12 December 2026: "The pipes contains things that aren't pipes. So we need some kind of a menu
  // that contains things"): Pipes, the pipes alone (water, sewer, stormwater, and seeing them through the camera); Layers (the Satellite
  // button renamed), the rest: the flood, the property, the street things, power and gas, phone towers, and the satellite part.
  // Elsewhere (Inverloch) the lists are as they were.
  // Where the town has homes for sale, the pipes are in Layers as well, and For sale has the button Pipes had (ctx.pipesIn, with no ctx.btn; Ash,
  // 28 December 2026: "Put the pipes menu into layers, then take out for sale and put that where pipes was")
  const LAYERS = !!ctx.layers, PIPES_IN = !!ctx.pipesIn, flood = ctx.flood, SIZE = ctx.size || {};
  const get = async name => { const r = await fetch(new URL(name, base)); if (!r.ok) throw new Error(name + " " + r.status); return r.json(); };
  const index = await fetch(new URL("index.json", base), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("index.json " + r.status); return r.json(); });  // (always the latest: it names the build the rest belong to)
  const TILE = index.tile, UNIT = 1 / index.scale;
  // whose network it is (Logan's own; Inverloch's index.json names South Gippsland Water), and whether there's a See the pipes page
  const ORG = index.org || "Logan City Council", AR = index.ar !== false;
  { const w = card.querySelector(":scope > p:not(.bs-svc-h)"); if (w) w.textContent = `A guide only, from open data. Never dig or design from this: use Before You Dig Australia. Not endorsed by ${ORG}.`; }  // (the card's warning names whose it is)
  // (the site check's own list: if it can't be read, the pipes still work and its two layers aren't offered)
  const site = await fetch(new URL("site.json", base), { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null);
  const has = Object.fromEntries(TILED.map(t => [t, new Set(index.tiles[t] || [])])); has.l = new Set(site?.tile === TILE ? site.tiles : []);
  const fieldAt = {}; for (const [id, L] of Object.entries(index.layers)) fieldAt[id] = Object.fromEntries(L.fields.map((f, i) => [f, i]));
  let eo = null;  // satellite, heat, moisture, ground change and spot evidence (../eo/eo.mjs), made at the end
  let only = null;  // "eo" while the list was opened from Logan's Satellite button: then it shows that part, and Services the rest
  const on = new Set(); let info = false, dead = false, band = null, stamp = 0, lastInfo = 0;
  const tiles = new Map();     // "w/3_-12" -> { data, want, loading, failed }: the tiles' data (what's drawn of them is in `units`)
  let overview = null, facs = null, energy = null, loadingOver = null, loadingFacs = null, loadingEnergy = null, inflight = 0, warned = false;
  let das = null, loadingDas = null, lot = null;  // the applications; the lot What's here is on (drawn bold)
  let towers = null, loadingTowers = null;  // the phone towers (towers.json): { nets, sites: [[x, z (decimetres), height, networks, 5G networks, name]] }
  const themeOf = Object.fromEntries(index.themes.map(t => [t.id, t])), ver = t => themeOf[t]?.built || index.built;  // (each theme's tiles carry their own build date)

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
  // over the LiDAR (Ash, 12 December 2026: "When I have lidar on and I move the pipes disappear. Plz keep pipes ontop of the lidar in all
  // models"): while its square shows, everything drawn here goes up LID_UP m by its matrix, over the points (they stand on the survey's own
  // ground, which can be higher than the model's). A part moved that way is also one the model's cut leaves whole (Moorooka's and
  // Inverloch's, tools/lidar/model_lidar.py: lgMoved), so tiles made as you move aren't cut away either. Back down when it goes
  const LID_UP = 1.2, UPM = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, LID_UP, 0, 1];
  let lifted = false, liftAt = 0;
  // (each goes to where it was first, then up: the model counts a part as moved, and leaves it whole, only once a later matrix is half a
  // metre or more from its first)
  const lift = u => { if (!u?.parts?.setMatrix) return; for (let i = 0; i < (u.np || 0); i++) try { if (lifted) u.parts.setMatrix(i, I4); u.parts.setMatrix(i, lifted ? UPM : I4); } catch {} };
  const units = new Map();    // key -> { parts, n, sig, k, out }: `k` is the width step it was made at, `out` when it stopped being asked for
  const stat = { points: 0, worst: 0, slowest: "", made: 0 };  // points of triangles on the map now; the longest one unit took to make (ms) and which; how many made
  const drop = u => { if (u?.parts) { try { u.parts.remove(); } catch {} u.parts = null; stat.points -= u.n || 0; u.n = 0; } };
  const put = (key, sig, groups, k) => { let u = units.get(key); if (!u) units.set(key, u = {}); drop(u); u.sig = sig; u.k = k; u.out = 0; const parts = []; let n = 0;
    for (const [hex, arr, more] of groups) if (arr.length) { parts.push({ positions: new Float32Array(arr), color: lin(hex), unlit: true, matrix: I4, ...(more || {}) }); n += arr.length / 3; }
    if (parts.length) { u.parts = m.addParts(parts); u.n = n; u.np = parts.length; stat.points += n; if (lifted) lift(u); } stat.made++; };
  const CHUNK = { line: 240, point: 1200, over: 900, lot: 120, da: 120 };
  const makers = {
    // t:<theme>/<tx>_<tz>:<layer>:<slice> — some rows of one layer of one tile
    t: (key, B) => { const [, at, id, slice] = key.split(":"), rec = tiles.get(at), rows = rec.data[id], L = index.layers[id], look = LOOK[id], [tx, tz] = at.split("/")[1].split("_").map(Number), ox = tx * TILE, oz = tz * TILE, out = [], up = (LIFT + look.up) * B.k;
      if (L.kind === "line") { const di = fieldAt[id].dia, wi = look.wf ? fieldAt[id][look.wf] : null;
        const hw = row => look.hw ? (wi != null && row[wi] ? Math.max(0.3, Math.min(1.25, row[wi] / 200)) : look.hw) : halfWidth(di == null ? 300 : row[di]);
        for (const row of rows.slice(slice * CHUNK.line, (+slice + 1) * CHUNK.line)) ribbon(out, line(row[row.length - 1], ox, oz, UNIT), hw(row) * B.k, up, B.piece); }
      else if (B.points) { const step = 2 + L.fields.length, s = Math.sqrt(B.k);
        for (let i = slice * CHUNK.point * step, end = Math.min(rows.length, (+slice + 1) * CHUNK.point * step); i < end; i += step) { const x = ox + rows[i] * UNIT, z = oz + rows[i + 1] * UNIT;
          const r = look.r * (SIZE[id] ?? 1) * B.k;  // (a town's own size for a layer's markers: ctx.size, Inverloch's hydrants a tenth)
          if (look.shape === "post") post(out, x, z, r, look.h * s); else marker(out, x, z, r, up, look.shape); } }
      return [[look.c, out, look.shape === "post" ? { doubleSide: true } : null]]; },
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
    // m:posts — the phone towers, as tall posts you can find from a distance, as tall as their highest antenna (10 m at least)
    m: (key, B) => { const out = [], s = Math.sqrt(Math.max(1, Math.min(B.k, 24)));
      for (const q of towers.sites) post(out, q[0] * UNIT, q[1] * UNIT, 0.45 * s, Math.max(10, q[2] || 0) * s);
      return [[THEME.m.colour, out, { doubleSide: true }]]; },
    // p:l/<tx>_<tz>:<chunk> — the outlines of some of a tile's lots (neighbours share a side: it is laid once)
    p: (key, B) => { const [, at, ci] = key.split(":"), G = tiles.get(at).geo, c = G.chunks[ci], out = [], seen = new Set(), hw = 0.16 * B.k, up = (LIFT - 0.06) * B.k;
      for (let i = c.i, end = Math.min(G.lots.length, c.i + CHUNK.lot); i < end; i++) for (const r of G.lots[i].rings) sides(out, r, hw, up, B.piece, seen);
      return [[SITE.l.colour, out]]; },
    // q:l/<tx>_<tz> — a tile's easements, and the stretches in it of lots bigger than a tile
    q: (key, B) => { const [, at] = key.split(":"), G = tiles.get(at).geo, lots = [], ease = [];
      for (const pts of G.out) ribbon(lots, pts, 0.16 * B.k, (LIFT - 0.06) * B.k, B.piece);
      for (const e of G.ease) if (e.home) for (const r of e.rings) ribbon(ease, [...r, r[0], r[1]], 0.13 * B.k, (LIFT - 0.03) * B.k, B.piece);
      return [[SITE.l.colour, lots], [SITE.l.ease, ease]]; },
    // x:lot — the lot What's here is on, bold
    x: (key, B) => { const out = []; if (lot) for (const r of lot.L.rings) ribbon(out, [...r, r[0], r[1]], 0.42 * B.k, (LIFT + 0.3) * B.k, B.piece); return [[SITE.l.pick, out]]; },
    // a:<slice> — some of the development applications, as posts you can find from a distance
    a: (key, B) => { const [, slice] = key.split(":"), out = [], s = Math.sqrt(Math.max(1, Math.min(B.k, 24))); for (const q of das.slice(slice * CHUNK.da, (+slice + 1) * CHUNK.da)) post(out, q.x, q.z, 0.5 * s, 7 * s);
      return [[SITE.a.colour, out, { doubleSide: true }]]; },
  };

  // ---- the lots ----
  // an outline's sides as ribbons, each side once (`seen`: the sides already laid in this piece, by their two ends)
  const sides = (out, r, hw, up, piece, seen) => { const n = r.length >> 1;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ax = r[i * 2], az = r[i * 2 + 1], bx = r[j * 2], bz = r[j * 2 + 1];
      const a = Math.round(ax * 10) + "," + Math.round(az * 10), b = Math.round(bx * 10) + "," + Math.round(bz * 10), k = a < b ? a + "|" + b : b + "|" + a;
      if (seen.has(k)) continue; seen.add(k); ribbon(out, [ax, az, bx, bz], hw, up, piece); } };
  // a lots tile, read once: each lot's outlines in metres with the box around them, and the lots in chunks to draw
  const shape = (row, from, ox, oz) => { const rings = row.slice(from).map(flat => line(flat, ox, oz, UNIT)); let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const r of rings) for (let i = 0; i < r.length; i += 2) { if (r[i] < x0) x0 = r[i]; if (r[i] > x1) x1 = r[i]; if (r[i + 1] < z0) z0 = r[i + 1]; if (r[i + 1] > z1) z1 = r[i + 1]; }
    return { row, rings, x0, z0, x1, z1 }; };
  const prep = (rec, key) => { if (rec.geo) return rec.geo; const [tx, tz] = key.split("/")[1].split("_").map(Number), ox = tx * TILE, oz = tz * TILE, d = rec.data;
    const lots = (d.lots || []).map(r => shape(r, 5, ox, oz)), vis = (d.vis || []).map(r => shape(r, 5, ox, oz)), ease = (d.ease || []).map(r => ({ ...shape(r, 3, ox, oz), home: r[2] })), chunks = [];
    for (let i = 0; i < lots.length; i += CHUNK.lot) { const c = { i, x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
      for (let j = i; j < Math.min(lots.length, i + CHUNK.lot); j++) { const L = lots[j]; c.x0 = Math.min(c.x0, L.x0); c.z0 = Math.min(c.z0, L.z0); c.x1 = Math.max(c.x1, L.x1); c.z1 = Math.max(c.z1, L.z1); } chunks.push(c); }
    return rec.geo = { lots, vis, ease, chunks, out: (d.out || []).map(flat => line(flat, ox, oz, UNIT)) }; };
  const inRings = (x, z, rings) => { let hit = false;  // (even-odd: a hole in a lot is out of it)
    for (const r of rings) for (let i = 0, n = r.length >> 1, j = n - 1; i < n; j = i++) { const xi = r[i * 2], zi = r[i * 2 + 1], xj = r[j * 2], zj = r[j * 2 + 1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; }
    return hit; };
  const lotsOn = B => !!site && on.has("l") && !B.far && B.k <= LOTS_K;
  // the lot a spot is in (the smallest, where one sits inside another), and the easements over it. `wait`: its tile is still coming
  const lotAt = (x, z) => { const at = Math.floor(x / TILE) + "_" + Math.floor(z / TILE), key = "l/" + at, rec = tiles.get(key);
    if (!rec?.data) return { wait: has.l.has(at) }; const G = prep(rec, key); let best = null;
    for (const set of [G.lots, G.vis]) for (let i = 0; i < set.length; i++) { const L = set[i]; if (x < L.x0 || x > L.x1 || z < L.z0 || z > L.z1 || !inRings(x, z, L.rings)) continue;
      const size = L.row[2] || (L.x1 - L.x0) * (L.z1 - L.z0); if (!best || size < best.size) best = { L, size, data: rec.data, id: L.row[0] + "/" + rec.data.plans[L.row[1]] + "/" + Math.round(L.x0) + "/" + Math.round(L.z0) }; }
    return { lot: best, ease: G.ease.filter(e => x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1 && inRings(x, z, e.rings)) }; };

  // ---- where you are, and what that asks for ----
  // (where you are: you or your car, except in Free view holding the car Drive me there took you in, where it's where you look. Ash,
  // 12 December 2026, "I can't see the button to see lidar here. I had it rendered at a different spot": the car was still "here")
  const view = () => { const c = m.getCamera(), car = T.car?.in && !T.car.held?.() ? T.car.where?.() : null, foot = !!T.walk || !!(car && car.x != null);
    const h = Math.max(0, c.y - ground(c.x, c.z)); let fx = foot ? (car?.x ?? F.pos.x) : c.x, fz = foot ? (car?.z ?? F.pos.z) : c.z, aimed = false;
    if (!foot && c.pitch < -0.05) {  // flying: the ground the middle of the screen is on
      const cp = Math.cos(c.pitch), dx = -Math.sin(c.yaw) * cp, dy = Math.sin(c.pitch), dz = -Math.cos(c.yaw) * cp, far = Math.min(6000, 3 * h + 400);
      for (let d = 0, step = 2; d < far; d += step, step = Math.max(2, d * 0.04)) { const x = c.x + dx * d, z = c.z + dz * d; if (c.y + dy * d <= ground(x, z)) { fx = x; fz = z; aimed = true; break; } } }
    return { h, fx, fz, foot, aimed }; };
  const pickBand = h => { if (band) { const i = BANDS.indexOf(band), lo = i ? BANDS[i - 1].below * 0.88 : -1, hi = band.below * 1.12; if (h >= lo && h < hi) return band; } return BANDS.find(b => h < b.below); };
  const fail = () => { if (!warned) { warned = true; toast("Some of the services couldn't load. Check your connection."); setTimeout(() => { warned = false; }, 20000); } };
  const loadTile = (key, rec) => { rec.loading = true; inflight++;
    get(key + ".json?v=" + ver(key[0])).then(d => { rec.data = d; }, () => { rec.failed = performance.now(); fail(); }).finally(() => { rec.loading = false; inflight--; }); };
  const slices = (n, size) => Math.max(1, Math.ceil(n / size));

  let wanted = new Map();     // unit key -> sig, as of the last look round, nearest the middle of the view first
  let flush = false, busySince = 0;
  const held = () => !!(F.joys?.some(j => j.held?.()) || F.touches?.size);  // a thumb on a stick or the view (a phone)
  const frame = () => { if (dead) return; eo?.frame?.(); const now = performance.now();
    if (now - liftAt > 400) { liftAt = now; const want = !!eo?.lidarState?.()?.shown; if (want !== lifted) { lifted = want; for (const u of units.values()) lift(u); } }  // (the LiDAR: see LID_UP)
    if (!on.size) { if (tiles.size || units.size) clear(); return; }
    if (document.hidden || document.body.classList.contains("bsboss") || document.body.classList.contains("bsracing")) { if (lastTag) { lastTag = 0; ctx.tags?.set([]); } return; }  // not while there's a fight or a race on
    const V = view(), B = band = pickBand(V.h);
    if (now - lastTag > 250) { lastTag = now; ctx.tags?.set(tagsNow(V, B)); }
    if (now - stamp > 180) { stamp = now; const want = [], asked = [];
      // which tiles: those within reach of where you are (or look), nearest first
      if (!B.far) { const R0 = Math.max(B.near, Math.min(B.radius, V.h * REACH)), R = touch ? Math.min(R0, 1000) : R0, a = Math.floor((V.fx - R) / TILE), b = Math.floor((V.fx + R) / TILE), c = Math.floor((V.fz - R) / TILE), d = Math.floor((V.fz + R) / TILE);
        for (const t of [...TILED.filter(t => on.has(t)), ...(lotsOn(B) ? ["l"] : [])]) for (let tx = a; tx <= b; tx++) for (let tz = c; tz <= d; tz++) { const at = tx + "_" + tz;
          if (!has[t].has(at)) continue; const nx = Math.max(tx * TILE, Math.min(V.fx, (tx + 1) * TILE)), nz = Math.max(tz * TILE, Math.min(V.fz, (tz + 1) * TILE)), far = Math.hypot(nx - V.fx, nz - V.fz);
          if (far <= R) want.push([far, t + "/" + at, R]); } }
      want.sort((p, q) => p[0] - q[0]); const wantSet = new Set(want.map(w => w[1])); let coming = false;
      for (const [key, rec] of tiles) { rec.want = wantSet.has(key); if (rec.want) continue;  // its data is kept while you're near, for coming back
        const [tx, tz] = key.split("/")[1].split("_").map(Number); if (!on.has(key[0]) || Math.hypot((tx + 0.5) * TILE - V.fx, (tz + 0.5) * TILE - V.fz) > 4 * TILE) tiles.delete(key); }
      for (const [far, key, R] of want) { let rec = tiles.get(key); if (!rec) tiles.set(key, rec = { want: true });
        if (!rec.data && !rec.loading && inflight < 3 && !(rec.failed && now - rec.failed < 8000)) loadTile(key, rec);
        if (!rec.data) { if (!rec.failed) coming = true; continue; }
        if (key[0] === "l") { const G = prep(rec, key);  // the lots: only the chunks of them within reach
          G.chunks.forEach((c, i) => { const d = Math.hypot(Math.max(c.x0, Math.min(V.fx, c.x1)) - V.fx, Math.max(c.z0, Math.min(V.fz, c.z1)) - V.fz); if (d <= R) asked.push([d, `p:${key}:${i}`, B.k]); });
          if (G.ease.length || G.out.length) asked.push([far, `q:${key}`, B.k]); continue; }
        for (const [id, rows] of Object.entries(rec.data)) { const L = index.layers[id]; if (!L || !LOOK[id]) continue;
          const n = L.kind === "line" ? slices(rows.length, CHUNK.line) : slices(rows.length / (2 + L.fields.length), CHUNK.point); for (let i = 0; i < n; i++) asked.push([far, `t:${key}:${id}:${i}`, B.k]); } }
      const piped = PIPES.some(t => on.has(t));
      if (piped && !facs && !loadingFacs) loadingFacs = get("facilities.json?v=" + index.built).then(d => { facs = d.fac; }, fail).finally(() => { loadingFacs = null; });
      if (piped && B.far && !overview && !loadingOver) loadingOver = get("overview.json?v=" + index.built).then(d => { overview = d; }, fail).finally(() => { loadingOver = null; });
      if (on.has("e") && !energy && !loadingEnergy) loadingEnergy = get("energy.json?v=" + index.built).then(d => { energy = d; }, fail).finally(() => { loadingEnergy = null; });
      for (const t of PIPES) if (on.has(t)) { if (facs) asked.push([200, "f:" + t, B.k]);
        if (B.far && overview) for (const [id, rows] of Object.entries(overview.lines)) if (index.layers[id].theme === t) for (let i = 0, n = slices(rows.length, CHUNK.over); i < n; i++) asked.push([0, `o:${id}:${i}`, B.k]); }
      if (energy && on.has("e")) { const where = B.far ? "" : `:${Math.round(V.fx / 1000)}:${Math.round(V.fz / 1000)}`; asked.push([250, "e:lines", B.k + where], [250, "e:pipes", B.k + where], [260, "e:posts", B.k]); }
      if (on.has("m") && !towers && !loadingTowers) loadingTowers = get("towers.json?v=" + ver("m")).then(d => { towers = d; }, fail).finally(() => { loadingTowers = null; });
      if (towers && on.has("m")) asked.push([260, "m:posts", String(B.k)]);
      if (site && on.has("a") && !das && !loadingDas) loadingDas = get("da.json?v=" + site.built).then(d => { das = d.da; }, fail).finally(() => { loadingDas = null; });
      if (das && on.has("a")) for (let i = 0, n = slices(das.length, CHUNK.da); i < n; i++) asked.push([150, "a:" + i, B.k]);
      if (lot && lotsOn(B)) asked.push([-1, "x:lot", lot.id + ":" + B.k]);
      asked.sort((p, q) => p[0] - q[0]); wanted = new Map(asked.map(q => [q[1], q[2]]));
      // What's no longer asked for stays on the map until what replaces it is there (or `KEEP` is up), so a zoom never empties the
      // view. Not what's far too wide for where you now are (the city-wide ribbons, seen from close), nor a layer just turned off.
      let more = coming || !!loadingOver || !!loadingDas || !!loadingTowers || (B.far && piped && !overview); if (!more) for (const [key, sig] of wanted) if (units.get(key)?.sig !== sig) { more = true; break; }
      for (const [key, u] of units) { if (wanted.has(key)) { u.out = 0; continue; } u.out ||= now;
        if (flush || !more || now - u.out > KEEP || u.k > B.k * 5 || stat.points > 800000) { drop(u); units.delete(key); } }
      flush = false; busySince = more ? busySince || now : 0; busy.hidden = info || !busySince || now - busySince < 700; }
    // lay what's asked for and isn't there yet, nearest first. One piece a frame, and more in the same frame only while they come
    // cheap (and never more than one while a thumb is down on a phone): never a long stall.
    const spare = touch && held() ? 0 : SPARE; let spent = 0;
    for (const [key, sig] of wanted) { if (units.get(key)?.sig === sig) continue;
      if (key[0] === "t" && !tiles.get(key.split(":")[1])?.data) continue; if ((key[0] === "p" || key[0] === "q") && !tiles.get(key.split(":")[1])?.geo) continue;
      const t0 = performance.now(); put(key, sig, makers[key[0]](key, B, V), B.k); const took = performance.now() - t0; if (took > stat.worst) { stat.worst = took; stat.slowest = key; } spent += took; if (spent >= spare) break; }
    if (info && now - lastInfo > 500) { lastInfo = now; describe(V); }
    if (!list.hidden !== wasOpen) { wasOpen = !list.hidden; if (wasOpen) fill(); }  // (the list has just been opened: the report as it now stands)
  };
  const clear = () => { for (const u of units.values()) drop(u); units.clear(); tiles.clear(); wanted = new Map(); lot = null; busySince = 0; busy.hidden = true; ctx.tags?.set([]); };

  // ---- What's here: the nearest of each kind to where you stand, or to the middle of the screen when flying ----
  const words = (id, f, row) => { const L = index.layers[id], i = fieldAt[id][f]; if (i == null) return ""; const v = row[i]; return L.look[f] ? L.look[f][v] || "" : v; };
  const metres = cm => (cm / 100).toFixed(2) + " m";
  const dist = d => d < 10 ? d.toFixed(1) + " m" : Math.round(d) + " m";
  const low = t => String(t || "").replace(/\b[A-Z][a-z]+\b/g, w => w.toLowerCase());  // "Maintenance Hole" to "maintenance hole"; "TEP" and "PVC-U" as they are
  const head = (...a) => a.filter(Boolean).join(" ");
  const size = r => r("dia") ? r("dia") + " mm" : "", mat = r => MATERIAL[r("mat")] || r("mat"), laid = r => r("year") ? "laid " + r("year") : "";
  const whose = r => r("own") && r("own") !== ORG ? (r("own") === "Private" ? "private" : r("own")) : "";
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
    kf: r => [head(r("mat"), low(r("sub") || "Footpath")), r("w") ? (r("w") / 100).toLocaleString("en-AU", { maximumFractionDigits: 1 }) + " m wide" : "", laid(r)],
    pr: r => [(r("name") ? r("name") + " trail" : "trail") + (r("park") ? ", " + r("park") : ""), TRAIL_USE[r("use")] || r("use"), DIFFICULTY[r("diff")] || r("diff"), r("open") === "Closed" ? "closed" : "",
      r("len") ? (r("len") >= 1000 ? (r("len") / 1000).toFixed(1) + " km" : r("len") + " m") + " long" : ""],
    kl: r => ["streetlight (Energex)", r("pole") ? "pole " + r("pp") + r("pole") + (r("ps") ? "-" + r("ps") : "") : ""],
    kc: r => [head(r("lamp") === "LED" ? "LED" : low(r("lamp")), r("watt") ? r("watt") + " W" : "", "council light"), low(r("use")), r("ht") ? (r("ht") / 10).toFixed(1) + " m pole" : ""],
    kb: r => ["bus stop: " + (r("name") || "council's"), r("st")],
    kg: r => ["traffic signals: " + (r("loc") || "council's"), r("ctl") ? "controller " + r("ctl") : ""],
    pt: r => ["public toilet" + (r("kind") ? ` (${low(r("kind"))})` : ""), r("adr")],
  };
  const TRAIL_USE = { "MTB Walk": "mountain biking and walking", MTB: "mountain biking", Walk: "walking", Multi: "shared use" };
  const DIFFICULTY = { Green: "green (easy)", Blue: "blue (intermediate)", Black: "black (hard)" };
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
  // ---- the labels on the lines nearest you (Ash, 2 December 2026: "If I'm close to a red line. Put a marker on it saying gas, water etc"):
  // the nearest of each kind turned on within 15 m of a spot just ahead of you on foot (more when flying low, none from high up), a dot on the line and its name ----
  let lastTag = 0;
  const TAGS = { wp: "Water main", sg: "Sewer", sr: "Sewer rising main", dp: "Stormwater", ds: "Open drain", pr: "Trail" };
  const closest = (p, x, z) => { let best = { d: Infinity, x: 0, z: 0 };
    for (let i = 0; i + 3 < p.length; i += 2) { const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((x - p[i]) * ux + (z - p[i + 1]) * uz) / l2));
      const qx = p[i] + ux * k, qz = p[i + 1] + uz * k, d = Math.hypot(x - qx, z - qz); if (d < best.d) best = { d, x: qx, z: qz }; }
    return best; };
  // (on foot, measured from a spot 8 m ahead of you, so the label lands on the part of the line you can see)
  const tagsNow = (V0, B) => { const R = V0.foot ? 15 : V0.h < 150 ? Math.max(15, V0.h * 0.6) : 0, out = []; if (!R || B.far) return out;
    const c = m.getCamera(), V = V0.foot ? { ...V0, fx: V0.fx - Math.sin(c.yaw) * 8, fz: V0.fz - Math.cos(c.yaw) * 8 } : V0, best = nearest(V, R);
    for (const [id, name] of Object.entries(TAGS)) { const b = best[id]?.[0]; if (!b) continue; const r = f => words(id, f, b.row), dia = r("dia");
      if (id === "pr") { out.push({ key: id, x: b.x, z: b.z, y: ground(b.x, b.z) + 0.5, text: r("name") ? r("name") + " trail" : name, colour: LOOK[id].c }); continue; }
      const what = id === "wp" && r("use") === "Trunk" ? "Trunk water main" : id === "sg" && r("use") === "Trunk" ? "Trunk sewer" : id === "dp" && /culvert/i.test(r("use")) ? "Culvert" : name;
      out.push({ key: id, x: b.x, z: b.z, y: ground(b.x, b.z) + 0.5, text: what + (dia ? " " + dia + " mm" : ""), colour: LOOK[id].c }); }
    if (energy && on.has("e")) { let ln = null, pp = null;
      for (const l of energy.lines) { const c = closest(line(l.p, 0, 0, UNIT), V.fx, V.fz); if (c.d <= Math.max(R, 40) && (!ln || c.d < ln.d)) ln = { ...c, l }; }
      for (const q of energy.pipes) { const c = closest(line(q.p, 0, 0, UNIT), V.fx, V.fz); if (c.d <= Math.max(R, 40) && (!pp || c.d < pp.d)) pp = { ...c, q }; }
      if (ln) out.push({ key: "el", x: ln.x, z: ln.z, y: ground(ln.x, ln.z) + 0.5, text: `${ln.l.kv} kV power line`, colour: LOOK.el.c });
      if (pp) out.push({ key: "ep", x: pp.x, z: pp.z, y: ground(pp.x, pp.z) + 0.5, text: /natural gas/i.test(pp.q.what) ? "Gas pipeline" : /^pipe$/i.test(pp.q.what) ? "Pipeline" : `${pp.q.what} pipeline`, colour: LOOK.gp.c }); }
    return out; };
  // ---- What's here, the site check: the lot under you, its zone and overlays, the easements over the spot, the applications near.
  // The card on the map is kept short (it has the middle of the view under it on a phone); the whole of it is the Site report in
  // the list, which can be copied. `rep` is that report as it is put together: ["h", heading], ["p", line] or ["a", line, link]. ----
  const clamp = n => ` style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${n};overflow:hidden"`;
  const li = (colour, text, right, lines) => `<li><i${colour ? ` style="background:${colour}"` : ""}></i><span${lines ? clamp(lines) : ""}>${esc(text)}</span><b>${esc(right || "")}</b></li>`;
  const hd = t => `<p class="bs-svc-h">${esc(t)}</p>`;
  const area = m2 => !m2 ? "" : m2 >= 10000 ? (m2 / 10000).toLocaleString("en-AU", { maximumFractionDigits: 2 }) + " ha" : m2.toLocaleString("en-AU") + " m²";
  const lotName = (no, plan) => (/^(Pt|Bal) /.test(no) ? no : "Lot " + no) + (plan ? " " + plan : "");
  const cut = (t, n) => t.length > n ? t.slice(0, n - 2).trimEnd() + "…" : t;
  const pick = found => { if ((found?.id || "") !== (lot?.id || "")) { lot = found; stamp = 0; } };
  const lotHtml = (V, rep) => { const B = band;
    if (!B || !lotsOn(B)) { pick(null); return hd("Fly lower to see the lots here."); }
    const hit = lotAt(V.fx, V.fz); if (!hit.lot && hit.wait) return hd("Loading the lots…");
    const over = hit.ease || [], ease = over.slice(0, 1).map(e => li(SITE.l.ease, "Easement " + e.row[0] + (over.length > 1 ? ` (and ${over.length - 1} more)` : ""), area(e.row[1]))).join("");
    const easeRep = () => { if (over.length) { rep.push(["h", "Easements over this spot"]); for (const e of over) rep.push(["p", "Easement " + e.row[0] + (e.row[1] ? ", " + area(e.row[1]) : "")]); } };
    if (!hit.lot) { pick(null); const none = `No lot ${V.foot ? "where you are" : V.aimed ? "under the +" : "below you"}: a road, a waterway, or outside council's data.`; rep.push(["h", "Site report"], ["p", none]); easeRep();
      return hd(none) + (ease ? `<ul>${ease}</ul>` : ""); }
    pick(hit.lot); const { L, data } = hit.lot, [no, plan, m2, combo, adr] = L.row, [div, zi, ...flags] = data.combos[combo], [zone, prec, lp, lpp] = site.zonings[zi];
    const adrs = []; for (let i = 1; i + 2 < adr.length; i += 3) adrs.push([adr[i], data.streets[adr[i + 1]]].filter(Boolean).join(" ") + (site.suburbs[adr[i + 2]] ? ", " + site.suburbs[adr[i + 2]] : ""));
    const extra = adr[0] - adrs.length, zname = site.zones[zone], chip = (ZONE_CHIP.find(([re]) => re.test(zname)) || [0, "#cfd3dc"])[1], name = lotName(no, data.plans[plan]);
    const zoning = zname + (site.precincts[prec] ? ` (${site.precincts[prec]})` : "") + (site.localPlans[lp] ? `, ${site.localPlans[lp]} local plan` + (site.localPrecincts[lpp] ? ` (${site.localPrecincts[lpp]})` : "") : "");
    const of = k => flags.map(i => site.overlays[i]).filter(o => o && o.k === k), om = of("om"), lgip = of("lgip"), all = [...om, ...lgip];
    rep.push(["h", "Site report: " + name]); if (adrs.length) rep.push(["p", `Address${adr[0] > 1 ? "es" : ""}: ${adrs.join("; ")}${extra > 0 ? ` (and ${extra} more)` : ""}`]);
    if (m2) rep.push(["p", "Area: " + area(m2)]); rep.push(["p", "Zone: " + zoning]); if (div) rep.push(["p", "Council division: " + div]);
    rep.push(["h", `Planning scheme overlays (${om.length})`]); for (const o of om) rep.push(["p", (o.code ? o.code + " " : "") + o.name]); if (!om.length) rep.push(["p", "None recorded"]);
    if (lgip.length) { rep.push(["h", `Local Government Infrastructure Plan (${lgip.length})`]); for (const o of lgip) rep.push(["p", (o.code ? o.code + " " : "") + o.name]); }
    easeRep();
    return hd((V.foot ? "The lot you are on" : V.aimed ? "The lot under the +" : "The lot below you") + " (full report in the list)") + "<ul>"
      + li(SITE.l.colour, [name, adrs[0] ? adrs[0] + (adr[0] > 1 ? ` (and ${adr[0] - 1} more)` : "") : ""].filter(Boolean).join(", "), area(m2))
      + li(chip, "Zone: " + zoning, div ? "Division " + div : "")
      + li("", !all.length ? "No overlays recorded" : touch ? `${om.length} overlay${om.length === 1 ? "" : "s"}${lgip.length ? ` + ${lgip.length} infrastructure` : ""}: see the report`  // (a phone: one line)
        : `${om.length} overlay${om.length === 1 ? "" : "s"}${lgip.length ? ` and ${lgip.length} infrastructure plan item${lgip.length === 1 ? "" : "s"}` : ""}: ${all.map(o => o.name).join("; ")}`, "", touch ? 1 : 2) + ease + "</ul>"; };
  const daHtml = (V, reach, rep) => { if (!das) return hd("Loading the applications…");
    const R = Math.max(reach, 80), mine = lot ? lotName(lot.L.row[0], lot.data.plans[lot.L.row[1]]) : "", near = [];
    for (const q of das) { const d = Math.hypot(q.x - V.fx, q.z - V.fz), here = !!mine && q.lp.includes(mine); if (here || d <= R) near.push([here ? -1 : d, q]); }
    near.sort((a, b) => a[0] - b[0]); const far = d => d < 0 ? "this lot" : dist(d);
    rep.push(["h", `Applications council is assessing (${near.length} on this lot or within ${Math.round(R)} m)`]);
    for (const [d, q] of near.slice(0, 8)) rep.push(["a", `${q.n} ${q.t}: ${q.d}. Status: ${q.s}.${q.l ? " Lodged " + date(q.l) + "." : ""}${q.due ? " Decision due " + date(q.due) + "." : ""}${q.a ? " At " + q.a + "." : ""} (${far(d)})`, q.u]);
    if (!near.length) rep.push(["p", "None"]);
    const rows = near.slice(0, touch ? 1 : 2).map(([d, q]) => li(SITE.a.colour, `${q.n} ${q.t} (${low(q.s)}): ${cut(q.d, 90)}`, far(d), 2));
    return hd(rows.length ? `Applications council is assessing${near.length > rows.length ? ` (${rows.length} of ${near.length} here)` : ""}` : `No application being assessed within ${Math.round(R)} m.`) + (rows.length ? `<ul>${rows.join("")}</ul>` : ""); };

  const describe = V => { const far = !band || band.far, reach = V.foot ? 40 : Math.max(40, Math.min(250, V.h * 0.35)), best = far ? {} : nearest(V, reach), pipes = [], more = [], others = [], points = [], rep = [];
    const item = (into, theme, text, d, colour) => { const t = text.replace(/^./, c => c.toUpperCase()); into.push([d, `<li><i style="background:${colour || THEME[theme].colour}"></i><span>${esc(t)}</span><b>${esc(dist(d))}</b></li>`, t]); };
    for (const id of Object.keys(say)) (best[id] || []).forEach((b, i) => { const L = index.layers[id]; if (!L) return;
      item(L.kind !== "line" ? points : i ? more : pipes, L.theme, say[id](f => words(id, f, b.row), m.groundAt(b.x, b.z)).filter(Boolean).join(", "), b.d, PIPES.includes(L.theme) ? null : LOOK[id].c); });
    // the phone towers: the nearest two within 2 km, the networks on each (5G where it has it), its highest antenna, and the register's name for the site
    if (towers && on.has("m")) { const near = []; for (const q of towers.sites) { const d = Math.hypot(q[0] * UNIT - V.fx, q[1] * UNIT - V.fz); if (d <= 2000) near.push([d, q]); }
      near.sort((a, b) => a[0] - b[0]);
      for (const [d, q] of near.slice(0, touch ? 1 : 2)) { const nets = towers.nets.map((n, i) => q[3] >> i & 1 ? n + (q[4] >> i & 1 ? " 5G" : "") : "").filter(Boolean).join(", ");
        item(others, "m", `Phone tower: ${nets}${q[2] ? `; antennas up to ${q[2]} m` : ""}${touch ? "" : "; " + q[5]}`, d); } }  // (the site's name: not on a phone, where the card stays short)
    if (facs) for (const f of facs) { const t = FAC_THEME[f.k]; if (!on.has(t)) continue; const d = Math.hypot(f.x - V.fx, f.z - V.fz); if (d <= Math.max(reach, 120)) item(others, t, [f.n || FAC_NAME[f.k], ...f.d].join(", "), d); }
    if (energy && on.has("e")) { const R = Math.max(reach, 150), seen = new Set(), lines = [];
      for (const l of energy.lines) { const d = along(l.p, V.fx, V.fz); if (d <= R && !seen.has(l.n)) { seen.add(l.n); item(lines, "e", `${l.n}: ${l.kv} kV ${l.c.toLowerCase()} transmission line${/operational/i.test(l.s) ? "" : ", " + l.s.toLowerCase()}`, d); } }
      others.push(...lines.sort((a, b) => a[0] - b[0]).slice(0, 2));  // (where several meet, at a substation, the two nearest)
      for (const p of energy.pipes) { const d = along(p.p, V.fx, V.fz), n = `${p.what} pipeline licence ${p.id}`; if (d <= R && !seen.has(n)) { seen.add(n); item(others, "e", `${n}, ${p.n}, ${p.own} (${p.s.toLowerCase()})`, d); } }
      for (const q of energy.subs) { const d = Math.hypot(q.x - V.fx, q.z - V.fz); if (d <= Math.max(R, 300)) item(others, "e", `${q.n} substation, ${q.kv} kV`, d); }
      for (const q of energy.plants) { const d = Math.hypot(q.x - V.fx, q.z - V.fz); if (d <= Math.max(R, 300)) item(others, "e", `${q.n} power station${q.fuel ? ", " + q.fuel.toLowerCase() : ""}${q.mw ? ", " + q.mw + " MW" : ""}${/operational/i.test(q.s) ? "" : ", " + q.s.toLowerCase()}`, d); } }
    // the pipes first (the nearest of each kind, then a second where there is one), then what else is close, then the fittings, nearest first
    const sited = !!site && (on.has("l") || on.has("a")), piped = TILED.some(t => on.has(t)) || on.has("e") || on.has("m");
    const byDistance = (a, b) => a[0] - b[0], found = [...pipes, ...more.sort(byDistance), ...others.sort(byDistance), ...points.sort(byDistance)];
    const rows = found.slice(0, touch ? (sited ? 0 : 4) : (sited ? 3 : 8)).map(r => r[1]);  // (with the site check on, on a phone: in the report, not the card)
    const where = V.foot ? "you" : V.aimed ? "the +" : "the ground below you";
    const none = far && on.size && !found.length ? "Fly lower to read the pipes here." : [...tiles.values()].some(r => r.want && !r.data) ? "Loading…" : `Nothing recorded within ${Math.round(reach)} m of ${where}.`;
    const html = (site && on.has("l") ? lotHtml(V, rep) : "") + (site && on.has("a") ? daHtml(V, reach, rep) : "")
      + (!piped ? "" : rows.length ? hd(`${sited ? "Services nearest" : "Nearest"} to ${where}${far ? " (fly lower for the pipes)" : ""}`) + `<ul>${rows.join("")}</ul>` : sited && touch && found.length ? "" : hd(none));
    if (piped) { rep.push(["h", `Services nearest to ${where}`]); for (const r of found.slice(0, 12)) rep.push(["p", `${r[2]} (${dist(r[0])})`]); if (!found.length) rep.push(["p", none]); }
    if (html !== describe.last) { describe.last = html; card.querySelector("[data-svc-here]").innerHTML = html; }
    report = sited ? rep : []; if (!list.hidden) fill();
    cross.hidden = !(info && !V.foot && V.aimed); };

  // ---- the list, and the card under the top buttons ----
  let report = [], filled = "", wasOpen = false;  // the Site report's lines; what the list is showing of it
  const dates = () => `Sources: Logan City Council's published map data (property report as at ${date(site.asAt.lots)}, easements as at ${date(site.asAt.ease)}, applications as at ${date(site.asAt.da)}${index.themes.filter(t => on.has(t.id) && t.id !== "e" && t.id !== "m").map(t => `, ${t.name.toLowerCase()} as at ${date(t.asAt)}`).join("")}).${on.has("e") ? " Power and gas: Geoscience Australia and the Queensland Government." : ""}${on.has("m") ? ` Phone towers: based on Australian Communications and Media Authority information (as at ${date(themeOf.m.asAt)}).` : ""} A guide only, not endorsed by Logan City Council. Never dig or design from it.`;
  const fill = () => { const box = list.querySelector("[data-svc-report]"); if (!box) return;
    const html = !report.length ? "" : report.map(r => r[0] === "h" ? `<p class="bs-town-group">${esc(r[1])}</p>` : `<p>${esc(r[1])}${r[0] === "a" && r[2] ? ` <a href="${esc(r[2])}" target="_blank" rel="noopener">Open on council's site</a>` : ""}</p>`).join("")
      + `<p>${esc(dates())}</p><button type="button" data-svc-copy>Copy this report</button>`;
    if (html !== filled) { filled = html; box.innerHTML = html; } };
  const copy = () => { const text = report.map(r => r[0] === "h" ? "\n" + r[1] : "- " + r[1] + (r[0] === "a" && r[2] ? " " + r[2] : "")).join("\n").trim() + "\n\n" + dates();
    const done = ok => toast(ok ? "Site report copied." : "The report couldn't be copied.");
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch { done(false); } };
  const date = iso => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };
  const cross = document.createElement("i"); cross.className = "bs-svc-x"; cross.hidden = true; cross.setAttribute("aria-hidden", "true"); card.parentNode.appendChild(cross);
  // a line in the card while the layers for where you now are are still coming (when What's here is on, it says so itself)
  const busy = document.createElement("p"); busy.className = "bs-svc-h"; busy.hidden = true; busy.textContent = "Loading the layers here…"; card.insertBefore(busy, card.firstChild);
  // See the pipes (Ash, 2 December 2026: "Add this to Logan", after Moorooka's "I want to add an ar feature where I can use my camera to
  // see where pipes are in the real world"): its own page, /logan/ar/ (ar/index.html), from these same tiles. It opens where you are
  // here, for its preview. First in the list, so it's seen without scrolling
  const arItem = `<button type="button" role="menuitem" data-svc="ar"><i class="q"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><rect x="1.5" y="3.5" width="9" height="6" rx="1.2" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="6" cy="6.5" r="1.6" fill="#fff"/></svg></i>See the pipes through your camera<small>Stand in a Logan street and point your phone at the ground: the pipes under it show on the camera (AR)</small></button>`;
  // (the Satellite button's list and the Services button's no longer share anything: Ash, 9 December 2026, "Pipes and satitile
  // repeat features")
  const themeBtn = t => `<button type="button" role="menuitemcheckbox" aria-checked="${on.has(t.id)}" data-svc="${t.id}"><i style="background:${THEME[t.id].colour}"></i>${esc(t.name)}<small>${esc(t.what || THEME[t.id].what)}. ${t.id === "e" ? "Revised" : "As at"} ${esc(date(t.asAt))}.</small></button>`;
  const themes = keep => index.themes.filter(t => THEME[t.id] && keep(t.id)).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).map(themeBtn).join("");
  const sec = t => `<p class="bs-eo-hd">${esc(t)}</p>`;
  const noEo = `<p>The satellite and evidence layers couldn't load. Check your connection and try again.</p>`;
  const powerNote = () => index.notes ? index.notes.map(t => `<p>${esc(t)}</p>`).join("") : `<p>Street power lines, and phone and nbn cables, aren't open data. For power lines, see the <a href="https://www.lookupandlive.com.au/" target="_blank" rel="noopener">Look up and Live</a> map.</p>`;
  const siteNote = () => !site ? "" : `<p>Lots, zones and overlays are council's published property report data for the Logan Planning Scheme 2015 (version 9.2). A guide only: check with council before relying on any of it.</p>`;
  // Logan's Layers: the flood (Ash's alone there, as before), the property, the street and the rest of what isn't a pipe, then the satellite part
  // (ctx.more: a town's own lines, drawn by its own module and only turned on and off from here. Inverloch's properties for sale, and its what's on. usual: on to start with, so its being on doesn't light the button. once: it opens a card, such as claiming a house: nothing's on or off)
  const moreHtml = () => (ctx.more || []).map(q => sec(q.head) + `<button type="button" role="${q.once ? "menuitem" : "menuitemcheckbox"}"${q.once ? "" : ` aria-checked="${!!q.on()}"`} data-more="${esc(q.id)}"><i style="background:${esc(q.colour)}"></i>${esc(q.name)}<small>${esc(q.what)}</small></button>`).join("");
  // the pipes, with what's under you and the warning: Pipes' own list, or a part of Layers
  const pipesHtml = () => sec("Pipes") + themes(t => PIPES.includes(t))
    + `<button type="button" role="menuitemcheckbox" aria-checked="${info}" data-svc="here"><i class="q">?</i>What's here<small>The nearest pipes to where you stand or look: size, material, age and levels</small></button>`
    + `<p><b>Never dig or design from this.</b> It is a guide only, from open data, and not endorsed by ${esc(ORG)}. Lodge a free <a href="https://www.byda.com.au/" target="_blank" rel="noopener">Before You Dig Australia</a> enquiry.</p>`
    + (index.notes ? index.notes.map(t => `<p>${esc(t)}</p>`).join("") : "");  // (Inverloch's: what its water data is, and what isn't published)
  const layersHtml = () => { const fl = flood?.state?.() || "", around = themes(t => !PIPES.includes(t));
    return moreHtml() + (PIPES_IN ? pipesHtml() + (AR ? arItem : "") : "") + (flood ? `<button type="button" role="menuitem" data-svc="flood"><i style="background:#1e88e5"></i>${esc(fl || "Flood")}<small>${fl ? "Showing now. Choose another, or No flood" : "Past floods, and the 1 in 100 year and others"}</small></button>` : "")
      + (!site ? "" : sec("Property")
        + `<button type="button" role="menuitemcheckbox" aria-checked="${on.has("l")}" data-svc="l"><i style="background:${SITE.l.colour}"></i>${esc(SITE.l.name)}<small>Lot boundaries, with easements in violet. What's here gives the lot's zone and planning overlays. As at ${esc(date(site.asAt.lots))}.</small></button>`
        + `<button type="button" role="menuitemcheckbox" aria-checked="${on.has("a")}" data-svc="a"><i style="background:${SITE.a.colour}"></i>${esc(SITE.a.name)}<small>The ${esc(site.stats.da.toLocaleString("en-AU"))} applications council is assessing, without applicants' names. As at ${esc(date(site.asAt.da))}.</small></button>`
        + `<button type="button" role="menuitemcheckbox" aria-checked="${info}" data-svc="here" data-here="site"><i class="q">?</i>What's here<small>The lot where you stand or look: its zone, overlays and easements, and the applications near</small></button><div data-svc-report></div>`)
      + (around ? sec("Around town") + around : "")  // (Inverloch has none: its Layers are the satellite part)
      + (eo ? eo.menu() : noEo) + (around && !index.notes ? powerNote() : "") + siteNote(); };
  const draw = () => { if (only === "eo") { list.innerHTML = LAYERS ? layersHtml() : eo ? eo.menu() : noEo; filled = ""; if (LAYERS) fill(); return; }
    if (LAYERS) { list.innerHTML = (AR ? arItem : "") + pipesHtml(); filled = ""; fill(); return; }
    list.innerHTML = (AR ? arItem : "") + (eo && !ctx.eoBtn ? eo.menu() : "")  // (no Satellite button, as in beta: its part is here)
      + index.themes.filter(t => THEME[t.id]).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).map(t => `<button type="button" role="menuitemcheckbox" aria-checked="${on.has(t.id)}" data-svc="${t.id}"><i style="background:${THEME[t.id].colour}"></i>${esc(t.name)}<small>${esc(t.what || THEME[t.id].what)}. ${t.id === "e" ? "Revised" : "As at"} ${esc(date(t.asAt))}.</small></button>`).join("")
      + (!site ? "" : `<button type="button" role="menuitemcheckbox" aria-checked="${on.has("l")}" data-svc="l"><i style="background:${SITE.l.colour}"></i>${esc(SITE.l.name)}<small>Lot boundaries, with easements in violet. What's here gives the lot's zone and planning overlays. As at ${esc(date(site.asAt.lots))}.</small></button>`
        + `<button type="button" role="menuitemcheckbox" aria-checked="${on.has("a")}" data-svc="a"><i style="background:${SITE.a.colour}"></i>${esc(SITE.a.name)}<small>The ${esc(site.stats.da.toLocaleString("en-AU"))} applications council is assessing, without applicants' names. As at ${esc(date(site.asAt.da))}.</small></button>`)
      + `<button type="button" role="menuitemcheckbox" aria-checked="${info}" data-svc="here"><i class="q">?</i>What's here<small>${site ? "The lot, and the nearest pipes, where you stand or look" : "The nearest pipes to where you stand or look: size, material, age and levels"}</small></button>`
      + `<div data-svc-report></div>`
      + `<p><b>Never dig or design from this.</b> It is a guide only, from open data, and not endorsed by ${esc(ORG)}. Lodge a free <a href="https://www.byda.com.au/" target="_blank" rel="noopener">Before You Dig Australia</a> enquiry.</p>`
      + (index.notes ? index.notes.map(t => `<p>${esc(t)}</p>`).join("") : `<p>Street power lines, and phone and nbn cables, aren't open data. For power lines, see the <a href="https://www.lookupandlive.com.au/" target="_blank" rel="noopener">Look up and Live</a> map.</p>`)
      + (!site ? "" : `<p>Lots, zones and overlays are council's published property report data for the Logan Planning Scheme 2015 (version 9.2). A guide only: check with council before relying on any of it.</p>`);
    filled = ""; fill(); };
  const showCard = () => { card.hidden = !on.size && !eo?.active(); const warn = card.querySelector(":scope > p:not(.bs-svc-h)"); if (warn) warn.hidden = !on.size;  // (the pipes' warning, with the pipes)
    card.querySelector("[data-svc-here]").hidden = !info; if (!info) { cross.hidden = true; describe.last = ""; card.querySelector("[data-svc-here]").innerHTML = ""; }
    ctx.btn?.setAttribute("aria-pressed", String(LAYERS ? PIPES.some(t => on.has(t)) : on.size > 0));
    if (LAYERS && ctx.eoBtn) { const es = eo?.state?.(); ctx.eoBtn.setAttribute("aria-pressed", String(!!(es?.on || es?.pick) || [...on].some(t => PIPES_IN || !PIPES.includes(t)) || !!flood?.state?.() || !!ctx.more?.some(q => q.on() && !q.usual))); } };  // (the Satellite and evidence part shows on its own button, ctx.eoBtn)
  list.onclick = e => { if (e.target.closest("[data-svc-copy]")) { copy(); return; }
    const mb = e.target.closest("[data-more]"), mq = mb && ctx.more?.find(q => q.id === mb.dataset.more); if (mq) { if (mq.once) { ctx.closeList?.(); mq.toggle(); return; } mq.toggle(); draw(); showCard(); if (touch && mq.on()) ctx.closeList?.(); else list.querySelector(`[data-more="${mq.id}"]`)?.focus({ preventScroll: true }); return; }
    // (on a phone, turning something on closes the list so it can be seen: its controls are on the screen)
    const eb = e.target.closest("[data-eo]"); if (eb && eo) { const id = eb.dataset.eo; if (eo.click(id)) { draw(); showCard(); if (touch && eo.isOn?.(id)) ctx.closeList?.(); else list.querySelector(`[data-eo="${id}"]`)?.focus({ preventScroll: true }); } return; } const b = e.target.closest("[data-svc]"); if (!b) return; const id = b.dataset.svc;
    if (id === "ar") { const V = view(), c = m.getCamera(), h = ((-c.yaw * 180 / Math.PI) % 360 + 360) % 360;
      const url = new URL("../../../logan/ar/", base).href + `#x=${V.fx.toFixed(1)}&z=${V.fz.toFixed(1)}&h=${Math.round(h)}`;
      if (ctx.ar) ctx.ar(url); else location.href = url; return; }  // (over the model: app.html's townServices)
    if (id === "flood") { flood?.open?.(); return; }  // (Logan's Layers: the flood's own list, opened in its place)
    if (id === "here") { info = !info; if (info && !on.size) { if (b.dataset.here === "site" && site) on.add("l"); else for (const t of pipesOf(index.themes)) on.add(t); } }
    else if (on.has(id)) { on.delete(id); if (!on.size) info = false; } else { on.add(id); if (id === "l" || id === "a") info = true; }  // (the site check is read in What's here)
    if (!on.has("l")) lot = null; if (!info || !(on.has("l") || on.has("a"))) report = [];
    stamp = 0; lastInfo = 0; flush = true; draw(); showCard(); list.querySelector(`[data-svc="${id}"]`)?.focus({ preventScroll: true }); };
  // (if it can't load, Services works as before without it)
  if (index.eo !== false) eo = await import(new URL("../eo/eo.mjs?v=19", base).href).then(M => M.create(ctx, { here: () => { const V = view(); return [V.fx, V.fz]; }, changed: () => showCard(), redraw: () => { if (only === "eo") draw(); } }))
    .catch(e => { console.warn("Services: the satellite and evidence layers couldn't load", e); return null; });
  draw(); showCard();

  // ---- a development application: click (or tap) its pink post on the map for what it is, and a link to the real one on council's DA
  // site (Ash, 10 December 2026: "In Logan I want to be able to click on a da to bring up the real da"). Listened for only while the
  // Development applications layer is on, passively (they can never hold a thumb up), and only a short click with nothing else down,
  // as Inspect's. The post is found on the screen: the line from its foot to its top within 24 px of the click.
  let daDowns = new Map(), daWatch = false, daBox = null;
  const daIsView = t => t?.tagName === "CANVAS" && (t.id === "bsGl" || !!ctx.box?.contains(t));
  const daQuiet = () => !list.hidden || document.body.classList.contains("bsadmin") || !!document.querySelector(".bs-town-list:not([hidden]), .bs-eo-ev") || !!daBox || !!eo?.isOn?.("pick");
  const daAt = (cx, cy) => { const c = m.getCamera?.(), el = ctx.box || document.getElementById("bsTown"); if (!das || !band || !c || c.yaw == null || !el) return null;
    const r = el.getBoundingClientRect(), W = r.width, H = r.height, px = cx - r.left, py = cy - r.top, t = Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), A = W / H;
    const sy = Math.sin(c.yaw), cyw = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch);
    const scr = (x, y, z) => { const vx = x - c.x, vy = y - c.y, vz = z - c.z, x1 = cyw * vx - sy * vz, z1 = sy * vx + cyw * vz, y2 = cp * vy + sp * z1, z2 = -sp * vy + cp * z1;
      if (z2 > -0.5) return null; return [(x1 / -z2 / (t * A) + 1) / 2 * W, (1 - y2 / -z2 / t) / 2 * H, -z2]; };
    const s = Math.sqrt(Math.max(1, Math.min(band.k, 24))); let best = null;
    for (const q of das) { if (Math.abs(q.x - c.x) > 4000 || Math.abs(q.z - c.z) > 4000) continue; const y0 = ground(q.x, q.z), a = scr(q.x, y0, q.z), b = scr(q.x, y0 + 7 * s, q.z); if (!a || !b) continue;
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; let u = L2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / L2 : 0; u = Math.max(0, Math.min(1, u));
      const d = Math.hypot(px - a[0] - dx * u, py - a[1] - dy * u); if (d < 24 && (!best || d < best.d - 4 || (d < best.d + 4 && a[2] < best.z))) best = { q, d, z: a[2] }; }
    return best?.q || null; };
  const daShut = () => { if (!daBox) return; daBox.remove(); daBox = null; };
  const daOpen = q => { daShut(); const wrap = document.createElement("div"); wrap.className = "bs-flood-warn bs-eo-ev bs-da-ev"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-label", "Development application " + q.n);
    const row = (k, v) => v ? `<li><b>${esc(k)}</b> ${esc(v)}</li>` : "";
    wrap.innerHTML = `<div><div class="bs-eo-evtop"><h2>${esc(q.n)} ${esc(q.t)}</h2><button type="button" class="bs-eo-x" data-da-close aria-label="Close" title="Close">×</button></div>
      <p>${esc(q.d)}</p><ul class="bs-da-facts">${row("Status:", q.s)}${row("Assessment:", q.c)}${row("Lodged:", q.l ? date(q.l) : "")}${row("Decision due:", q.due ? date(q.due) : "")}${row("Where:", q.a)}${row("Lot:", (q.lp || []).join(", "))}</ul>
      <p class="bs-da-note">From Logan City Council's published development applications. The full application, its plans and documents are on council's DA tracker.</p>
      <div class="bs-flood-warn-go">${q.u ? `<a class="bs-da-go" href="${esc(q.u)}" target="_blank" rel="noopener">Open the real application</a>` : ""}<button type="button" data-da-close>Close</button></div></div>`;
    wrap.onclick = e => { if (e.target === wrap || e.target.closest("[data-da-close]")) daShut(); };
    ctx.card.parentNode.appendChild(wrap); daBox = wrap; (wrap.querySelector(".bs-da-go") || wrap.querySelector("[data-da-close]"))?.focus({ preventScroll: true }); };
  const daPd = e => { if (daIsView(e.target) && !daQuiet()) daDowns.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), n: daDowns.size }); else daDowns.delete(e.pointerId); };
  const daPu = e => { const d = daDowns.get(e.pointerId); daDowns.delete(e.pointerId); if (!d || d.n || daDowns.size || daQuiet() || !on.has("a")) return;
    if (performance.now() - d.t > 500 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
    const q = daAt(e.clientX, e.clientY); if (q) daOpen(q); };
  const daPc = e => daDowns.delete(e.pointerId);
  const daKeys = e => { if (daBox && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); daShut(); } };
  const daListen = yes => { if (yes === daWatch) return; daWatch = yes; const o = { capture: true, passive: true }, f = yes ? addEventListener : removeEventListener;
    f("pointerdown", daPd, o); f("pointerup", daPu, o); f("pointercancel", daPc, o); f("keydown", daKeys, true); if (!yes) { daDowns = new Map(); daShut(); } };
  const daFollow = () => daListen(!dead && on.has("a"));
  { const was = list.onclick; list.onclick = e => { was(e); daFollow(); }; }
  daFollow();

  return {
    frame,
    // a different model has been swapped in (the sharper one): its ground isn't quite the same, so everything is laid again
    swapped: () => { for (const u of units.values()) u.sig = null; eo?.swapped(); },
    active: () => on.size > 0 || !!eo?.active(),
    refresh: () => { if (!dead) showCard(); },  // (the flood changed: Logan's Layers button shows it's on)
    // the LiDAR, for Explore's mode buttons (Logan): on or off, fetched ahead, and where it's at
    lidarMode: want => eo?.lidarMode?.(want), lidarPrefetch: () => eo?.prefetch?.(), lidarState: () => eo?.lidarState?.() || null,
    lidarHere: () => eo?.lidarHere?.() ?? null,  // (the LiDAR button: a small block where you are)
    view: v => { only = v === "eo" ? "eo" : null; draw(); },  // which part the list shows (app.html: the Services button or Logan's Satellite button)
    esc: () => { if (daBox) { daShut(); return true; } return !!eo?.esc(); },  // (a DA's card or the evidence card, before the list)
    dispose: () => { dead = true; daListen(false); eo?.dispose(); eo = null; clear(); ctx.tags?.set([]); cross.remove(); busy.remove(); list.onclick = null; list.innerHTML = ""; card.hidden = true; },
    state: () => ({ eo: eo?.state(), on: [...on], info, band: band?.k, tiles: [...tiles].filter(([, r]) => r.want).length, loaded: [...tiles].filter(([, r]) => r.data).length, units: units.size, waiting: [...wanted].filter(([k, sig]) => units.get(k)?.sig !== sig).length, kept: [...units.keys()].filter(k => !wanted.has(k)).length, lot: lot?.id || "", ...stat, worst: Math.round(stat.worst) }),
  };
}
