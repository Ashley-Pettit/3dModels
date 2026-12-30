// Explore Moorooka's What's here menu (called Council, then Layers; Ash, 2 December 2026: "Not the word council, that's misleading",
// "Different word than layers", "Actually call it what's here"): the floods, and Brisbane City Council's open data laid over the 3D map: the City Plan's flood
// planning areas and overland flow, stormwater pipes and pits, lots and easements, zoning, heritage and character, and the high
// voltage power lines (README.md here says which datasets, and their limits). Ash, 2 December 2026: "Onto the moorooka model add
// useful developer and council features. Similar to Logan. Merge this with flood. Make it a menu and I press flood or (storm) or
// pipes etc".
//
// The app (app.html, townServices) loads this file the first time the What's here button is pressed, and not before; each layer's data
// is fetched the first time that layer is turned on. Everything drawn is published data; nothing is generated or guessed.
//
// How it draws: lines are flat ribbons laid just over the ground, points small shapes, and areas (zones, overlays) one picture laid
// over the ground round where you are. All of it is made again when you've gone a quarter of the way to its edge, one piece a
// frame. Nothing here listens for touches or the mouse: it reads where you are once a frame, so the sticks are untouched.
//
// The LiDAR button (app.html, #bsLidBtn) comes here too (Ash, 12 December 2026: "I want the lidar to work like it does in logan"):
// Queensland's 1 m LiDAR ground, a 600 m square where you are in place of the model, from town3d/lidar/lidar.mjs, in this card.

const lin = hex => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(c => Math.pow(c / 255, 2.2)); };
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const LAYERS = [
  { id: "fpa", name: "Flood planning areas", colour: "#2b6cd6", what: "City Plan flood overlay: Brisbane River and creek flood planning areas 1 to 5", files: ["overlays"] },
  { id: "over", name: "Overland flow", colour: "#18a8e0", what: "City Plan flood overlay: the overland flow flood planning area", files: ["overlays"] },
  { id: "storm", name: "Stormwater", colour: "#22b563", what: "Pipes, culverts, open drains, gullies, manholes and outlets", files: ["storm"] },
  // water and sewer: Urban Utilities' GIS open data (Ash, 2 December 2026: "Add sewer pipes to moorooka", "Water and gas to moorooka"; there
  // are no published gas mains). For everyone since 3 December 2026 (Ash: "Water and sewer ... add to all"); Ash's only before that,
  // while Urban Utilities' terms of use are a placeholder. (`ash: true` on a layer still makes it only for whoever has Admin open.)
  { id: "sewer", name: "Sewer", colour: "#d64545", what: "Urban Utilities: sewer mains (rising mains pink), manholes, pump stations and house connections", files: ["uu"] },
  { id: "water", name: "Water", colour: "#2f7fd8", what: "Urban Utilities: water mains, hydrants, valves, house connections and reservoirs", files: ["uu"] },
  { id: "lots", name: "Lots", colour: "#ffd84a", what: "Property boundaries (orange: easements), with address, lot and plan", files: ["lots"] },
  { id: "zone", name: "Zoning", colour: "#ee8a8a", what: "City Plan 2014 zones", files: ["zones"] },
  { id: "char", name: "Heritage and character", colour: "#a0522d", what: "Heritage places, pre-1911 buildings, and the character overlays", files: ["overlays"] },
  { id: "power", name: "Power", colour: "#ff9d1c", what: "High voltage lines, substations and their easements", files: ["power"] },
  // Street, Parks and paths, and Phone towers (Ash, 3 December 2026: "Can you shown nbn lines, telephone lines or anything else?", then
  // "Do what you reckon"): phone and nbn cables aren't published, so these are what is (tools/council/street.py, tools/towers/build.py)
  { id: "street", name: "Street", colour: "#ffca28", what: "Bus stops, traffic signals and cameras, parking signs (with their times) and clearways", files: ["street"] },
  { id: "parks", name: "Parks and paths", colour: "#9ccc65", what: "Public toilets (with their hours), drinking fountains, bike racks, bikeways and dog off-leash areas", files: ["parks"] },
  { id: "towers", name: "Phone towers", colour: "#22d3ee", what: "Mobile phone towers, and which networks are on each. Based on Australian Communications and Media Authority information", files: ["towers"] },
];
// parking signs by what they say: no stopping or parking (red), parking (green), a zone for buses, taxis, loading or mail (blue)
const SIGN_COLOUR = ["#ff5252", "#66bb6a", "#42a5f5"], SIGN_NAME = ["No stopping or parking", "Parking", "Bus, taxi, loading or mail zone"];
const FILLS = ["zone", "fpa", "over", "char", "power"];
// what This spot reads, and the files big enough to let go of once nothing on uses them (tools/council/sizes.md)
const HERE = ["lots", "zones", "overlays", "storm", "planning"], HEAVY = new Set(["lots", "uu", "storm", "overlays", "planning"]);
// how wide, how high up and how far round things are drawn, by how high the camera is over the ground (metres)
const BANDS = [
  { below: 70, k: 1, S: 520, points: true },
  { below: 260, k: 2.2, S: 1040, points: true },
  { below: 800, k: 5, S: 2080, points: false },
  { below: Infinity, k: 11, S: 3600, points: false },
];
const HALF = 1650, PX = 1024, GRID = 84;
// City Plan zones, coloured roughly as the City Plan maps colour them (by the zone's code, then its name)
const zoneColour = (code, name) => {
  if (code === "LDR") return "#f7c3c4"; if (code === "LMR") return /3 or 4/.test(name) ? "#ee8b8b" : "#f3a5a5"; if (code === "MDR") return "#e06363"; if (code === "HDR") return "#c0392b";
  if (code === "CR") return /Infill/.test(name) ? "#d99bd0" : "#e9b7de"; if (code === "NC") return "#9ec9f5"; if (code === "DC" || code === "MC" || code === "PC") return "#5f9ee6";
  if (code === "MU") return "#b39ddb"; if (code === "SC") return "#8ecae6"; if (code === "LII") return "#ddd0f0"; if (code === "IN") return / B/.test(name) ? "#b59ad6" : "#c9b3e6";
  if (code === "CF") return "#f6d55c"; if (code === "SP") return /Transport/.test(name) ? "#a2a2a2" : "#c4c4c4"; if (code === "OS") return "#95d48a"; if (code === "SR") return "#5fbf5f";
  if (code === "CN" || code === "EM") return "#2e8b57"; if (code === "EC") return "#f1d9a8"; if (code === "RU") return "#cfe3a0"; return "#dddddd"; };
const FPA_COLOUR = { 1: "#0b2e8a", "2a": "#1745b0", 2: "#1745b0", "2b": "#2a5fcf", 3: "#3f7de0", 4: "#6aa3ee", 5: "#a5c8f5" };
const CHAR_COLOUR = { "State heritage place": "#c0392b", "Local heritage area": "#a0522d", "Pre-1911 building": "#e67e22", "Neighbourhood character": "#c77dde", "Dwelling house character": "#9b59b6" };

export async function create(ctx) {
  const { T, m, F, ground, base, list, card, toast, esc, flood } = ctx;
  // the City Plan's flood planning areas and overland flow are in the Flood list now, with the floods (Ash, 9 December 2026: "Move the
  // flood related stuff into flood. Overland flow and flood planning areas. Leave stormwater pipes where they are"): this file still
  // draws them, turned on and off from there (toggle, isOn)
  const FLOODS = new Set(ctx.floodLayers ? ["fpa", "over"] : []);
  const shown = LAYERS.filter(L => (!L.ash || ctx.ash?.()) && !FLOODS.has(L.id));
  const index = await fetch(new URL("index.json", base), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("index.json " + r.status); return r.json(); });
  const UNIT = 1 / index.scale;
  const on = new Set(); let info = false, dead = false, band = null, stamp = 0, lastInfo = 0, warned = false;
  let lid = null;  // the LiDAR (made at the end)
  const data = {}, loading = {}, failedAt = {}, idle = {};
  const fail = () => { if (!warned) { warned = true; toast("Some of the services couldn't load. Check your connection."); setTimeout(() => { warned = false; }, 20000); } };
  // Each file is fetched the first time a layer that uses it is turned on, with a spinner on that layer in the list until it's in
  // (Ash, 10 December 2026: "Review the size of features in moorooka under what's here. If any are large or memory intense, move to lazy
  // load with spinner"). After a failure it waits 10 s before trying again, rather than every 200 ms.
  const need = name => { if (data[name]) return Promise.resolve(true); if (loading[name]) return loading[name];
    if (performance.now() - (failedAt[name] ?? -Infinity) < 10000) return Promise.resolve(false);
    loading[name] = fetch(new URL(name + ".json?v=" + index.built, base)).then(r => { if (!r.ok) throw new Error(name + " " + r.status); return r.json(); })
      .then(d => { if (dead) return false; data[name] = prep[name] ? prep[name](d) : d; delete failedAt[name]; stamp = 0; return true; }, () => { failedAt[name] = performance.now(); fail(); return false; })
      .finally(() => { loading[name] = null; if (!dead && !list.hidden) { const f = list.contains?.(document.activeElement) && document.activeElement.dataset?.svc; draw(); if (f) list.querySelector(`[data-svc="${f}"]`)?.focus({ preventScroll: true }); } });
    return loading[name]; };
  const filesOf = id => id === "here" ? HERE : LAYERS.find(L => L.id === id)?.files || [];
  const pending = id => filesOf(id).some(f => !data[f]);
  // The big ones (measured 10 December 2026, tools/council/sizes.md): their unpacked data is let go 30 s after nothing on uses it, and
  // fetched again (from the browser's cache) next time. The small ones stay: they cost next to nothing to keep.
  const release = now => { const used = new Set(); for (const L of LAYERS) if (on.has(L.id)) for (const f of L.files) used.add(f); if (info) for (const f of HERE) used.add(f);
    for (const f of Object.keys(data)) { if (!HEAVY.has(f) || used.has(f)) { delete idle[f]; continue; } idle[f] ??= now; if (now - idle[f] < 30000) continue;
      delete data[f]; delete idle[f]; if (f === "lots") { delete grids.lots; delete grids.strata; delete grids.eas; } if (W) { delete W.lots; delete W.uu_sewer; delete W.uu_water; } } };
  let lastRelease = 0;

  // ---- the data, unpacked: lines and rings in metres, each with the box round it ----
  const line = flat => { const p = new Float64Array(flat.length); let x = 0, z = 0; for (let i = 0; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; p[i] = x * UNIT; p[i + 1] = z * UNIT; } return p; };
  const boxOf = (ps, b = [Infinity, Infinity, -Infinity, -Infinity]) => { for (const p of ps) for (let i = 0; i < p.length; i += 2) { const x = p[i], z = p[i + 1]; if (x < b[0]) b[0] = x; if (z < b[1]) b[1] = z; if (x > b[2]) b[2] = x; if (z > b[3]) b[3] = z; } return b; };
  const polys = rs => rs.map(poly => poly.map(line));  // [[outer, hole, …], …]
  const prep = {
    storm: d => ({ pipes: d.pipes.map(r => { const p = line(r[9]); return { kind: r[0], dia: r[1], w: r[2], n: r[3], own: r[4], us: r[5], ds: r[6], depth: r[7], mat: r[8], p, b: boxOf([p]) }; }),
      drains: d.drains.map(r => { const p = line(r[1]); return { kind: r[0], p, b: boxOf([p]) }; }),
      culverts: d.culverts.map(r => { const p = line(r[4]); return { box: r[0], dia: r[1], w: r[2], n: r[3], p, b: boxOf([p]) }; }),
      gullies: d.gullies, holes: d.holes, ends: d.ends, devices: d.devices, kinds: d.kinds }),
    lots: d => { const mk = (r, strata, i) => { const ps = polys(r[5]); return { addr: r[0], lot: r[1], plan: r[2], area: r[3], ten: d.tenure[r[4]], ps, b: boxOf(ps.flat()), strata, i }; };
      return { lots: d.lots.map((r, i) => mk(r, false, i)), strata: d.strata.map((r, i) => mk(r, true, i)), eas: d.eas.map(r => { const ps = polys(r[1]); return { lp: r[0], ps, b: boxOf(ps.flat()) }; }) }; },
    zones: d => ({ codes: d.codes, zones: d.zones.map(r => { const ps = polys(r[1]), c = d.codes[r[0]]; return { k: r[0], name: c[2] || c[1], colour: zoneColour(c[0], c[2] || c[1]), ps, b: boxOf(ps.flat()) }; }) }),
    overlays: d => ({ polys: d.polys.map(r => { const ps = polys(r[1]), [group, what] = d.kinds[r[0]], lvl = (what.match(/area (\w+)$/) || [])[1];
      return { group, what, note: r[2], lvl, colour: group === "fpa" ? FPA_COLOUR[lvl] || "#3f7de0" : group === "over" ? "#18a8e0" : CHAR_COLOUR[what] || "#a0522d", ps, b: boxOf(ps.flat()) }; }) }),
    uu: d => { const mats = d.materials, S = d.sewer, Wt = d.water;
      return { mats, sewer: { mains: S.mains.map(r => { const p = line(r[6]); return { sub: r[0], dia: r[1], mat: mats[r[2]], us: r[3], ds: r[4], own: r[5], p, b: boxOf([p]) }; }),
        rising: S.rising.map(r => { const p = line(r[2]); return { rising: true, dia: r[0], mat: mats[r[1]], p, b: boxOf([p]) }; }), holes: S.holes, pumps: S.pumps,
        conn: S.conn.map(f => { const p = line(f); return { p, b: boxOf([p]) }; }) },
        water: { mains: Wt.mains.map(r => { const p = line(r[5]); return { sub: r[0], rec: r[1], dia: r[2], mat: mats[r[3]], own: r[4], p, b: boxOf([p]) }; }), hydrants: Wt.hydrants, valves: Wt.valves,
          conn: Wt.conn.map(f => { const p = line(f); return { p, b: boxOf([p]) }; }), places: Wt.places } }; },
    power: d => ({ lines: d.lines.map(f => { const p = line(f); return { p, b: boxOf([p]) }; }), subs: d.subs.map(r => { const ps = polys([r])[0]; return { ps, b: boxOf(ps) }; }),
      eas: d.eas.map(r => { const ps = polys([r])[0]; return { ps, b: boxOf(ps) }; }) }),
    street: d => ({ ...d, clearways: d.clearways.map(r => { const p = line(r[1]); return { time: r[0], p, b: boxOf([p]) }; }) }),
    parks: d => ({ ...d, bikeways: d.bikeways.map(r => { const p = line(r[4]); return { kind: r[0], side: r[1], w: r[2], name: r[3], p, b: boxOf([p]) }; }),
      dogs: d.dogs.map(r => { const ps = polys(r[6]); return { name: r[0], park: r[1], fenced: r[2], light: r[3], small: r[4], agility: r[5], ps, b: boxOf(ps.flat()) }; }) }),
  };
  // a grid of 64 m squares over the lots, for finding the one you stand on
  const gridOf = items => { const G = new Map(); items.forEach((q, i) => { for (let a = Math.floor(q.b[0] / 64); a <= Math.floor(q.b[2] / 64); a++) for (let c = Math.floor(q.b[1] / 64); c <= Math.floor(q.b[3] / 64); c++) { const k = a * 4096 + c; let l = G.get(k); if (!l) G.set(k, l = []); l.push(i); } }); return G; };
  const hits = (x, z, items, G) => { const out = []; for (const i of (G ? G.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)) || [] : items.keys())) { const q = items[i]; if (x >= q.b[0] && x <= q.b[2] && z >= q.b[1] && z <= q.b[3] && inPolys(x, z, q.ps)) out.push(q); } return out; };
  const inRing = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const zi = p[i + 1], zj = p[j + 1]; if ((zi > z) !== (zj > z) && x < (p[j] - p[i]) * (z - zi) / (zj - zi) + p[i]) c = !c; } return c; };
  const inPolys = (x, z, ps) => { for (const poly of ps) { const rs = Array.isArray(poly) ? poly : [poly]; if (rs[0] instanceof Float64Array ? inRing(x, z, rs[0]) && !rs.slice(1).some(h => inRing(x, z, h)) : false) return true; } return false; };
  const grids = {};
  const pathOf = ps => { const P = new Path2D(); for (const poly of ps) for (const r of (Array.isArray(poly) ? poly : [poly])) { P.moveTo(r[0], r[1]); for (let j = 2; j < r.length; j += 2) P.lineTo(r[j], r[j + 1]); P.closePath(); } return P; };

  // ---- shapes ----
  const ribbon = (out, p, hw, up, piece) => { const n = p.length >> 1;
    for (let i = 0; i + 1 < n; i++) { let ax = p[i * 2], az = p[i * 2 + 1], bx = p[i * 2 + 2], bz = p[i * 2 + 3]; const len = Math.hypot(bx - ax, bz - az); if (len < 0.02) continue;
      const ux = (bx - ax) / len, uz = (bz - az) / len, ext = Math.min(hw * 0.6, len * 0.4); if (i > 0) { ax -= ux * ext; az -= uz * ext; } if (i + 2 < n) { bx += ux * ext; bz += uz * ext; }
      const nx = -uz * hw, nz = ux * hw, steps = Math.max(1, Math.ceil(len / piece)); let lx = ax - nx, lz = az - nz, rx = ax + nx, rz = az + nz, ly = ground(lx, lz) + up, ry = ground(rx, rz) + up;
      for (let s = 1; s <= steps; s++) { const t = s / steps, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t, Lx = cx - nx, Lz = cz - nz, Rx = cx + nx, Rz = cz + nz, Ly = ground(Lx, Lz) + up, Ry = ground(Rx, Rz) + up;
        out.push(lx, ly, lz, rx, ry, rz, Rx, Ry, Rz, lx, ly, lz, Rx, Ry, Rz, Lx, Ly, Lz); lx = Lx; lz = Lz; ly = Ly; rx = Rx; rz = Rz; ry = Ry; } } };
  const ring = (out, p, hw, up, piece) => { const q = new Float64Array(p.length + 2); q.set(p); q[p.length] = p[0]; q[p.length + 1] = p[1]; ribbon(out, q, hw, up, piece); };
  const wire = (out, p, hw, h, piece) => { for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.02) continue;
    const nx = -(bz - az) / len * hw, nz = (bx - ax) / len * hw, steps = Math.max(1, Math.ceil(len / piece)); let px = ax, pz = az, py = ground(ax, az) + h;
    for (let s = 1; s <= steps; s++) { const t = s / steps, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t, cy = ground(cx, cz) + h; out.push(px - nx, py, pz - nz, px + nx, py, pz + nz, cx + nx, cy, cz + nz, px - nx, py, pz - nz, cx + nx, cy, cz + nz, cx - nx, cy, cz - nz); px = cx; pz = cz; py = cy; } } };
  const SIDES = { disc: 10, square: 4, tri: 3 };
  const marker = (out, x, z, r, up, shape) => { const y = ground(x, z) + up, n = SIDES[shape], a0 = shape === "square" ? Math.PI / 4 : shape === "tri" ? Math.PI : 0;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, b = a0 + (i + 1) / n * Math.PI * 2; out.push(x, y, z, x + Math.sin(a) * r, y, z + Math.cos(a) * r, x + Math.sin(b) * r, y, z + Math.cos(b) * r); } };
  const post = (out, x, z, w, h) => { const y0 = ground(x, z), y1 = y0 + h, c = [[-w, -w], [w, -w], [w, w], [-w, w]];
    for (let i = 0; i < 4; i++) { const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4]; out.push(x + ax, y0, z + az, x + bx, y0, z + bz, x + bx, y1, z + bz, x + ax, y0, z + az, x + bx, y1, z + bz, x + ax, y1, z + az); } };
  const pipeHalf = q => { const d = Math.max(q.dia, q.w); return d >= 900 ? 0.6 : d >= 450 ? 0.45 : d >= 300 ? 0.34 : d >= 150 ? 0.24 : 0.16; };

  // ---- what's drawn: units, each made inside one frame. `sig` is the window and band it was made for ----
  const units = new Map(), stat = { points: 0, worst: 0, made: 0, by: {} };
  // over the LiDAR (Ash, 12 December 2026: "When I have lidar on and I move the pipes disappear. Plz keep pipes ontop of the lidar in all
  // models"): while its square shows, everything drawn here goes up LID_UP m by its matrix, over the points (they stand on the survey's own
  // ground, which can be higher than the model's). A part moved that way is also one the model's cut leaves whole (tools/lidar/model_lidar.py:
  // lgMoved), so the pipes made as you move aren't cut away with the town. Back down when it goes
  const LID_UP = 1.2, UPM = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, LID_UP, 0, 1];
  let lifted = false, liftAt = 0;
  // (each goes to where it was first, then up: the model counts a part as moved, and leaves it whole, only once a later matrix is half a
  // metre or more from its first)
  const lift = u => { if (!u?.parts?.setMatrix) return; for (let i = 0; i < (u.np || 0); i++) try { if (lifted) u.parts.setMatrix(i, I4); u.parts.setMatrix(i, lifted ? UPM : I4); } catch {} };
  const drop = u => { if (u?.parts) { try { u.parts.remove(); } catch {} u.parts = null; stat.points -= u.n || 0; u.n = 0; } };
  const put = (key, sig, parts) => { let u = units.get(key); if (!u) units.set(key, u = {}); drop(u); u.sig = sig; const ok = parts.filter(p => p.positions.length); let n = 0; for (const p of ok) n += p.positions.length / 3;
    if (ok.length) { u.parts = m.addParts(ok); u.n = n; u.np = ok.length; stat.points += n; if (lifted) lift(u); } stat.made++; };
  const flat = (hex, arr, more) => ({ positions: new Float32Array(arr), color: lin(hex), unlit: true, matrix: I4, ...more });
  const near = (q, W) => q.b[2] >= W.x0 && q.b[0] <= W.x1 && q.b[3] >= W.z0 && q.b[1] <= W.z1;
  const CHUNK = { storm: 300, lots: 150, sewer: 300, water: 300 };
  // water and sewer in the window, as [which, pipe]: mains, then (close up only) house connections. Made 300 at a time
  const uuNear = (what, W, B) => { const key = "uu_" + what; if (W[key]?.k === B.k) return W[key].list; const U = data.uu[what], list = [];
    for (const q of U.mains) if (near(q, W)) list.push([0, q]); if (what === "sewer") for (const q of U.rising) if (near(q, W)) list.push([1, q]);
    if (B.points) for (const q of U.conn) if (near(q, W)) list.push([2, q]); W[key] = { k: B.k, list }; return list; };
  // the lots, units (close up only) and easements in the window, as [which, lot]: made 150 at a time
  const lotsNear = (W, B) => { if (W.lots?.k === B.k) return W.lots.list; const L = data.lots, list = [];
    for (const q of L.lots) if (near(q, W)) list.push([0, q]); if (B.points) for (const q of L.strata) if (near(q, W)) list.push([1, q]); for (const q of L.eas) if (near(q, W)) list.push([2, q]);
    W.lots = { k: B.k, list }; return list; };
  const makers = {
    storm: (i, W, B) => { const S = data.storm, k = B.k, up = 0.34 * k, piece = 6 * k, A = [], Bp = [], C = [], D = [], P1 = [], P2 = [], P3 = [];
      const pipes = S.pipes.filter(q => near(q, W)).slice(i * CHUNK.storm, (i + 1) * CHUNK.storm);
      for (const q of pipes) ribbon(q.kind === 0 ? A : Bp, q.p, pipeHalf(q) * (q.kind === 0 ? 1 : 0.75) * k, up + (q.kind === 0 ? 0.04 : 0) * k, piece);
      if (i === 0) { for (const q of S.culverts) if (near(q, W)) ribbon(C, q.p, Math.max(0.45, Math.max(q.dia, q.w) / 1600) * k, up + 0.06 * k, piece);
        for (const q of S.drains) if (near(q, W)) ribbon(D, q.p, 0.7 * k, up - 0.02 * k, piece);
        if (B.points) { const g = S.gullies; for (let j = 0; j < g.length; j += 4) { const x = g[j] * UNIT, z = g[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) marker(P1, x, z, 0.42 * k, up + 0.1 * k, "square"); }
          const h = S.holes; for (let j = 0; j < h.length; j += 5) { const x = h[j] * UNIT, z = h[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) marker(P2, x, z, 0.55 * k, up + 0.12 * k, "disc"); }
          const e = S.ends; for (let j = 0; j < e.length; j += 3) { const x = e[j] * UNIT, z = e[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) marker(P3, x, z, 0.75 * k, up + 0.12 * k, "tri"); }
          for (const d of S.devices) { const x = d[0] * UNIT, z = d[1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) post(P3, x, z, 0.5, 6); } } }
      return [flat("#22b563", A), flat("#9be7b5", Bp), flat("#0f7a3e", C), flat("#4fd1c5", D), flat("#d9fbe4", P1), flat("#0b6e37", P2), flat("#0b4d2a", P3, { doubleSide: true })]; },
    lots: (i, W, B) => { const k = B.k, up = 0.3 * k, piece = 8 * k, out = [[], [], []], hw = [0.09, 0.05, 0.08];
      for (const [t, q] of lotsNear(W, B).slice(i * CHUNK.lots, (i + 1) * CHUNK.lots)) for (const poly of q.ps) ring(out[t], poly[0], hw[t] * k, up + t * 0.01 * k, piece);
      return [flat("#ffd84a", out[0]), flat("#fff2b0", out[1]), flat("#ff8a1c", out[2])]; },
    // sewer red (trunk sewers wider, rising mains pink, house connections thin), manholes pale discs, pump stations posts
    sewer: (i, W, B) => { const S = data.uu.sewer, k = B.k, up = 0.38 * k, piece = 6 * k, out = [[], [], []], hw = q => (q.dia >= 450 ? 0.5 : q.dia >= 225 ? 0.36 : 0.26) * (q.sub === 1 ? 1.25 : 1);
      for (const [t, q] of uuNear("sewer", W, B).slice(i * CHUNK.sewer, (i + 1) * CHUNK.sewer)) ribbon(out[t], q.p, (t === 2 ? 0.07 : hw(q)) * k, up + (t === 2 ? -0.02 : 0.02) * k, piece);
      const P1 = [], P2 = [];
      if (i === 0 && B.points) { const h = S.holes; for (let j = 0; j < h.length; j += 5) { const x = h[j] * UNIT, z = h[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) marker(P1, x, z, 0.5 * k, up + 0.08 * k, "disc"); }
        for (let j = 0; j < S.pumps.length; j += 2) { const x = S.pumps[j] * UNIT, z = S.pumps[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) post(P2, x, z, 0.6, 7); } }
      return [flat("#d64545", out[0]), flat("#ff7fb0", out[1]), flat("#a33a3a", out[2]), flat("#f6c3c3", P1), flat("#7a1f1f", P2, { doubleSide: true })]; },
    // water blue (trunk mains wider, recycled purple, house connections thin), hydrants yellow, valves dark blue diamonds, reservoirs and pumps posts
    water: (i, W, B) => { const Wt = data.uu.water, k = B.k, up = 0.42 * k, piece = 6 * k, out = [[], [], [], []], hw = q => (q.dia >= 300 ? 0.5 : q.dia >= 150 ? 0.34 : 0.24) * (q.sub === 1 ? 1.25 : 1);
      for (const [t, q] of uuNear("water", W, B).slice(i * CHUNK.water, (i + 1) * CHUNK.water)) ribbon(out[t === 2 ? 2 : q.rec ? 3 : 0], q.p, (t === 2 ? 0.06 : hw(q)) * k, up + (t === 2 ? -0.02 : 0.02) * k, piece);
      const P1 = [], P2 = [], P3 = [];
      if (i === 0) { if (B.points) { const h = Wt.hydrants; for (let j = 0; j < h.length; j += 3) { const x = h[j] * UNIT, z = h[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) marker(P1, x, z, 0.45 * k, up + 0.1 * k, "disc"); }
          const v = Wt.valves; for (let j = 0; j < v.length; j += 3) { const x = v[j] * UNIT, z = v[j + 1] * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) marker(P2, x, z, 0.4 * k, up + 0.09 * k, "square"); } }
        for (const [x0, z0] of Wt.places) { const x = x0 * UNIT, z = z0 * UNIT; if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1) post(P3, x, z, 0.8, 9); } }
      return [flat("#2f7fd8", out[0]), flat("#8b5cf6", out[3]), flat("#9cc7f5", out[2]), flat("#ffd23f", P1), flat("#123a7a", P2), flat("#123a7a", P3, { doubleSide: true })]; },
    power: (i, W, B) => { const k = B.k, A = [], Wr = []; for (const q of data.power.lines) if (near(q, W)) { ribbon(A, q.p, 0.8 * k, 0.36 * k, 10 * k); if (B.points) wire(Wr, q.p, 0.25, 24, 20); }
      for (const q of data.power.subs) if (near(q, W)) for (const r of q.ps) ring(A, r, 0.5 * k, 0.37 * k, 10 * k);
      return [flat("#ff9d1c", A), flat("#ffb347", Wr, { doubleSide: true })]; },
    // the street: bus stops amber squares, signals orange triangles, cameras grey discs, parking signs small squares by what they say
    // (close up only); clearways pink ribbons along the road
    street: (i, W, B) => { const S = data.street, k = B.k, up = 0.5 * k, inW = (x, z) => x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1, A = [], G = [], C = [], Sg = [[], [], []], Cw = [];
      for (const q of S.clearways) if (near(q, W)) ribbon(Cw, q.p, 0.35 * k, 0.46 * k, 6 * k);
      if (B.points) { for (const r of S.stops) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) marker(A, x, z, 0.9 * k, up, "square"); }
        for (const r of S.signals) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) marker(G, x, z, 1 * k, up + 0.02 * k, "tri"); }
        for (const r of S.cameras) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) marker(C, x, z, 0.7 * k, up + 0.02 * k, "disc"); }
        for (const r of S.signs) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) marker(Sg[r[4]], x, z, 0.35 * k, up - 0.02 * k, "square"); } }
      return [flat("#ff4fa3", Cw), flat("#ffca28", A), flat("#ff6e40", G), flat("#b0bec5", C), ...Sg.map((a, j) => flat(SIGN_COLOUR[j], a))]; },
    // parks and paths: bikeways lime ribbons as wide as the path, dog off-leash areas orange outlines; toilets short lilac posts,
    // drinking fountains cyan discs and bike racks green squares (close up only)
    parks: (i, W, B) => { const P = data.parks, k = B.k, up = 0.44 * k, inW = (x, z) => x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1, Bw = [], D = [], T = [], Fo = [], R = [];
      for (const q of P.bikeways) if (near(q, W)) ribbon(Bw, q.p, Math.max(0.3, Math.min(1.5, (q.w || 20) / 20)) * k, up, 6 * k);
      for (const q of P.dogs) if (near(q, W)) for (const poly of q.ps) ring(D, poly[0], 0.3 * k, up + 0.02 * k, 6 * k);
      for (const r of P.toilets) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) post(T, x, z, 0.6 * Math.sqrt(k), 3 * Math.sqrt(k)); }
      if (B.points) { for (const r of P.fountains) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) marker(Fo, x, z, 0.5 * k, up + 0.04 * k, "disc"); }
        for (const r of P.racks) { const x = r[0] * UNIT, z = r[1] * UNIT; if (inW(x, z)) marker(R, x, z, 0.5 * k, up + 0.04 * k, "square"); } }
      return [flat("#c6ff00", Bw), flat("#ffab40", D), flat("#ce93d8", T, { doubleSide: true }), flat("#4dd0e1", Fo), flat("#9ccc65", R)]; },
    // the phone towers: tall posts, as tall as their highest antenna (10 m at least), seen from anywhere over the model
    towers: (i, W, B) => { const out = [], s = Math.sqrt(Math.max(1, Math.min(B.k, 11)));
      for (const q of data.towers.sites) post(out, q[0] * UNIT, q[1] * UNIT, 0.45 * s, Math.max(10, q[2] || 0) * s);
      return [flat("#22d3ee", out, { doubleSide: true })]; },
    // the areas: painted in one frame, laid over the ground in the next (undefined: not done yet, come back next frame)
    drape: (i, W, B, sig) => { if (W.painted === sig) return lay(W, B);
      const legend = new Map();
      const cv = document.createElement("canvas"); cv.width = cv.height = PX; const g = cv.getContext("2d"), s = PX / (W.x1 - W.x0);
      // (each area's outline is made once, in metres, and drawn through the window's scale: far quicker than tracing it every time)
      g.setTransform(s, 0, 0, s, -W.x0 * s, -W.z0 * s);
      const paint = (items, colour, alpha, line, name) => { for (const q of items) { if (!near(q, W)) continue; const c = colour(q); q.path ||= pathOf(q.ps); g.globalAlpha = alpha; g.fillStyle = c; g.fill(q.path, "evenodd");
        if (line) { g.globalAlpha = Math.min(1, alpha + 0.35); g.lineWidth = line / s; g.strokeStyle = c; g.stroke(q.path); }
        const nm = name(q); if (nm) { const l = legend.get(nm) || { c, a: 0 }; l.a += (Math.min(q.b[2], W.x1) - Math.max(q.b[0], W.x0)) * (Math.min(q.b[3], W.z1) - Math.max(q.b[1], W.z0)); legend.set(nm, l); } } };
      if (on.has("zone") && data.zones) paint(data.zones.zones, q => q.colour, 0.62, 1.5, q => q.name);
      const ov = data.overlays?.polys || [];
      if (on.has("fpa")) paint(ov.filter(q => q.group === "fpa").sort((a, b) => String(b.lvl).localeCompare(String(a.lvl))), q => q.colour, 0.42, 1.5, q => q.what.replace("Creek/waterway", "Creek"));
      if (on.has("over")) paint(ov.filter(q => q.group === "over"), q => q.colour, 0.45, 2, q => q.what);
      if (on.has("char")) paint(ov.filter(q => q.group === "char"), q => q.colour, 0.42, 2.5, q => q.what);
      if (on.has("power") && data.power) { paint(data.power.eas, () => "#ff9d1c", 0.3, 2, () => "High voltage easement"); paint(data.power.subs, () => "#ff9d1c", 0.6, 2, () => "Substation"); }
      W.legend = [...legend].sort((a, b) => b[1].a - a[1].a).slice(0, 6).map(([n, l]) => [n, l.c]);
      if (!legend.size) return [];
      W.cv = cv; W.painted = sig; return undefined; },
  };
  const lay = (W, B) => { const cv = W.cv;
      // the picture over the ground: a grid that follows it, a little over it (more from higher up), lit by nothing so its colours are true
      const n = GRID, step = (W.x1 - W.x0) / n, up = 0.05 + 0.2 * B.k, P = new Float32Array((n + 1) * (n + 1) * 3), U = new Float32Array((n + 1) * (n + 1) * 2), I = new Uint32Array(n * n * 6);
      for (let a = 0, v = 0; a <= n; a++) for (let b = 0; b <= n; b++, v++) { const x = W.x0 + b * step, z = W.z0 + a * step; P[v * 3] = x; P[v * 3 + 1] = ground(x, z) + up; P[v * 3 + 2] = z; U[v * 2] = b / n; U[v * 2 + 1] = 1 - a / n; }
      for (let a = 0, t = 0; a < n; a++) for (let b = 0; b < n; b++) { const v = a * (n + 1) + b; I.set([v, v + n + 1, v + 1, v + 1, v + n + 1, v + n + 2], t); t += 6; }
      W.cv = null; W.painted = null; return [{ positions: P, uvs: U, indices: I, map: cv, color: [1, 1, 1], unlit: true, doubleSide: true, opacity: 0.999, matrix: I4 }]; };

  // ---- where you are, and what that asks for ----
  // (where you are: you or your car, except in Free view holding the car Drive me there took you in, where it's where you look. Ash,
  // 12 December 2026, "I can't see the button to see lidar here. I had it rendered at a different spot": the car was still "here")
  const view = () => { const c = m.getCamera(), car = T.car?.in && !T.car.held?.() ? T.car.where?.() : null, foot = !!T.walk || !!(car && car.x != null);
    const h = Math.max(0, c.y - ground(c.x, c.z)); let fx = foot ? (car?.x ?? F.pos.x) : c.x, fz = foot ? (car?.z ?? F.pos.z) : c.z, aimed = false;
    if (!foot && c.pitch < -0.05) { const cp = Math.cos(c.pitch), dx = -Math.sin(c.yaw) * cp, dy = Math.sin(c.pitch), dz = -Math.cos(c.yaw) * cp, far = Math.min(6000, 3 * h + 400);
      for (let d = 0, st = 2; d < far; d += st, st = Math.max(2, d * 0.04)) { const x = c.x + dx * d, z = c.z + dz * d; if (c.y + dy * d <= ground(x, z)) { fx = x; fz = z; aimed = true; break; } } }
    return { h, fx, fz, foot, aimed }; };
  const pickBand = h => { if (band) { const i = BANDS.indexOf(band), lo = i ? BANDS[i - 1].below * 0.88 : -1, hi = band.below * 1.12; if (h >= lo && h < hi) return band; } return BANDS.find(b => h < b.below); };
  let W = null, wanted = new Map();
  const windowAt = (B, V) => { const S = B.S, q = S / 4, cl = v => Math.max(-HALF - S / 4, Math.min(HALF + S / 4, Math.round(v / q) * q)), cx = cl(V.fx), cz = cl(V.fz);
    return { x0: cx - S / 2, x1: cx + S / 2, z0: cz - S / 2, z1: cz + S / 2, key: `${S}:${cx}:${cz}` }; };
  const frame = () => { if (dead) return; lid?.frame(); const now = performance.now();
    if (now - liftAt > 400) { liftAt = now; const want = !!lid?.state?.()?.shown; if (want !== lifted) { lifted = want; for (const u of units.values()) lift(u); } }  // (the LiDAR: see LID_UP)
    if (now - lastRelease > 1000) { lastRelease = now; release(now); }
    if (!on.size && !info) { if (units.size) clear(); return; }
    if (document.hidden || document.body.classList.contains("bsboss") || document.body.classList.contains("bsracing")) { if (lastTag) { lastTag = 0; ctx.tags?.set([]); } return; }  // not while there's a fight or a race on
    const V = view(), B = band = pickBand(V.h);
    if (now - lastTag > 250) { lastTag = now; ctx.tags?.set(tagsNow(V)); }
    if (now - stamp > 200) { stamp = now; const Wn = windowAt(B, V); if (!W || W.key !== Wn.key) W = Wn; wanted = new Map(); const sig = W.key + ":" + B.k;
      for (const L of LAYERS) if (on.has(L.id)) for (const f of L.files) need(f);
      if (on.has("storm") && data.storm) { const n = Math.max(1, Math.ceil(data.storm.pipes.filter(q => near(q, W)).length / CHUNK.storm)); for (let i = 0; i < n; i++) wanted.set("storm:" + i, sig); }
      if (on.has("lots") && data.lots) { const n = Math.max(1, Math.ceil(lotsNear(W, B).length / CHUNK.lots)); for (let i = 0; i < n; i++) wanted.set("lots:" + i, sig); }
      if (on.has("power") && data.power) wanted.set("power:0", sig);
      for (const w of ["street", "parks"]) if (on.has(w) && data[w]) wanted.set(w + ":0", sig);
      if (on.has("towers") && data.towers) wanted.set("towers:0", String(B.k));
      for (const w of ["sewer", "water"]) if (on.has(w) && data.uu) { const n = Math.max(1, Math.ceil(uuNear(w, W, B).length / CHUNK[w])); for (let i = 0; i < n; i++) wanted.set(w + ":" + i, sig); }
      const fills = FILLS.filter(id => on.has(id)); if (fills.length) wanted.set("drape:0", sig + ":" + fills.join(",") + ":" + Object.keys(data).join(","));
      for (const [key, u] of units) if (!wanted.has(key)) { drop(u); units.delete(key); }
      if (info) for (const f of HERE) need(f); }
    // make, or make again, one unit a frame: never a long stall
    for (const [key, sig] of wanted) if (units.get(key)?.sig !== sig) { const [what, i] = key.split(":"); const t0 = performance.now(), made = makers[what](+i, W, B, sig);
      if (made) put(key, sig, made); const ms = performance.now() - t0; stat.worst = Math.max(stat.worst, ms); stat.by[what] = Math.max(stat.by[what] || 0, Math.round(ms)); if (what === "drape") legendDraw(); break; }
    if (info && now - lastInfo > 500) { lastInfo = now; describe(V); } };
  const clear = () => { for (const u of units.values()) drop(u); units.clear(); wanted = new Map(); W = null; ctx.tags?.set([]); };

  // ---- the labels on the lines nearest you (Ash, 2 December 2026: "If I'm close to a red line. Put a marker on it saying gas, water etc"):
  // the nearest of each kind turned on within 15 m of a spot just ahead of you on foot (more when flying low, none from high up), a dot on the line and its name ----
  const closest = (p, x, z) => { let best = { d: Infinity, x: 0, z: 0 };
    for (let i = 0; i + 3 < p.length; i += 2) { const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((x - p[i]) * ux + (z - p[i + 1]) * uz) / l2));
      const qx = p[i] + ux * k, qz = p[i + 1] + uz * k, d = Math.hypot(x - qx, z - qz); if (d < best.d) best = { d, x: qx, z: qz }; }
    return best; };
  let lastTag = 0;
  // (on foot, measured from a spot 8 m ahead of you, so the label lands on the part of the line you can see)
  const ahead = V => { if (!V.foot) return [V.fx, V.fz]; const c = m.getCamera(); return [V.fx - Math.sin(c.yaw) * 8, V.fz - Math.cos(c.yaw) * 8]; };
  const tagsNow = V => { const R = V.foot ? 15 : V.h < 150 ? Math.max(15, V.h * 0.6) : 0, out = []; if (!R) return out; const [x, z] = ahead(V);
    const pick = items => { let best = null; for (const q of items) { if (q.b[0] > x + R || q.b[2] < x - R || q.b[1] > z + R || q.b[3] < z - R) continue; const c = closest(q.p, x, z); if (c.d <= R && (!best || c.d < best.d)) best = { ...c, q }; } return best; };
    const add = (key, hit, text, colour) => { if (hit) out.push({ key, x: hit.x, z: hit.z, y: ground(hit.x, hit.z) + 0.5, text, colour }); };
    const mm = q => Math.max(q.dia || 0, q.w || 0) ? " " + Math.max(q.dia || 0, q.w || 0) + " mm" : "";
    if (on.has("sewer") && data.uu) { const h = pick([...data.uu.sewer.mains, ...data.uu.sewer.rising]); add("sewer", h, h && (h.q.rising ? "Sewer rising main" : h.q.sub === 1 ? "Trunk sewer" : "Sewer") + mm(h.q), h?.q.rising ? "#ff7fb0" : "#d64545"); }
    if (on.has("water") && data.uu) { const h = pick(data.uu.water.mains); add("water", h, h && (h.q.rec ? "Recycled water" : h.q.sub === 1 ? "Trunk water main" : "Water main") + mm(h.q), h?.q.rec ? "#8b5cf6" : "#2f7fd8"); }
    if (on.has("storm") && data.storm) { const h = pick([...data.storm.pipes, ...data.storm.culverts]); add("storm", h, h && (h.q.box != null ? "Culvert" : h.q.kind === 0 ? "Stormwater" : "Stormwater connection") + mm(h.q), "#22b563");
      const dr = pick(data.storm.drains); add("drain", dr, "Open drain", "#4fd1c5"); }
    if (on.has("power") && data.power) { const h = pick(data.power.lines); add("power", h, "High voltage power line", "#ff9d1c"); }
    return out; };

  // ---- What's here: the lot, its zone and overlays, and the nearest stormwater, at where you stand (or the middle of the screen) ----
  const dist = d => d < 10 ? d.toFixed(1) + " m" : Math.round(d) + " m";
  const metres = cm => (cm / 100).toFixed(2) + " m";
  const alongLine = (p, x, z) => { let best = Infinity; for (let i = 0; i + 3 < p.length; i += 2) { const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((x - p[i]) * ux + (z - p[i + 1]) * uz) / l2)); best = Math.min(best, Math.hypot(x - p[i] - ux * k, z - p[i + 1] - uz * k)); } return best; };
  const li = (colour, text, right = "") => `<li><i style="background:${colour}"></i><span>${esc(text)}</span><b>${esc(right)}</b></li>`;
  const pipeWords = q => { const S = data.storm, size = q.w && q.dia ? `${q.n > 1 ? q.n + " x " : ""}${q.w} x ${q.dia} mm` : q.dia ? `${q.n > 1 ? q.n + " x " : ""}${q.dia} mm` : "";
    const inv = q.us != null && q.ds != null ? `invert ${metres(q.us)} to ${metres(q.ds)}` : q.us != null ? `invert ${metres(q.us)}` : q.ds != null ? `invert ${metres(q.ds)}` : "";
    return [[size, q.mat, S.kinds.pipe[q.kind]].filter(Boolean).join(" "), q.own === 2 ? "private" : "", q.depth != null ? `about ${metres(q.depth)} deep` : "", inv].filter(Boolean).join(", "); };
  // The site check (Ash, 3 December 2026: "Can you check if all these same features can be added to moorooka?", then "Yes"): for the
  // lot, the City Plan overlays and infrastructure plan items over it, its ward and neighbourhood plan. The card on the map stays short
  // (the middle of the view is under it on a phone); the whole of it is the Site report in the list, which can be copied. `rep` is that
  // report as it is put together: ["h", heading], ["p", line] or ["a", line, link].
  const area = m2 => !m2 ? "" : m2 >= 10000 ? (m2 / 10000).toLocaleString("en-AU", { maximumFractionDigits: 2 }) + " ha" : m2.toLocaleString("en-AU") + " m²";
  const siteOf = q => { const P = data.planning; if (!P || !q) return null; const c = P.combos[(q.strata ? P.strata : P.lots)[q.i]]; if (!c) return null;
    const [w, pl, pr, sp, ...ks] = c, items = ks.map(k => ({ g: P.groups[P.kinds[k][0]], n: P.kinds[k][1] }));
    return { ward: P.wards[w - 1] || "", plan: P.plans[pl - 1] || "", prec: P.precincts[pr - 1] || "", sub: P.subPrecincts[sp - 1] || "",
      ov: items.filter(o => o.g !== "Local Government Infrastructure Plan"), lgip: items.filter(o => o.g === "Local Government Infrastructure Plan") }; };
  const byGroup = list => { const m = new Map(); for (const o of list) { if (!m.has(o.g)) m.set(o.g, []); m.get(o.g).push(o.n); } return [...m]; };
  const describe = V => { const x = V.fx, z = V.fz, rows = [], rep = [], svc = [];
    const where = V.foot ? "you" : V.aimed ? "the +" : "the ground below you";
    let site = null, zoneName = "", easeRep = [];
    if (data.lots) { grids.lots ||= gridOf(data.lots.lots); grids.strata ||= gridOf(data.lots.strata); grids.eas ||= gridOf(data.lots.eas);
      const lot = hits(x, z, data.lots.lots, grids.lots)[0], st = hits(x, z, data.lots.strata, grids.strata), ea = hits(x, z, data.lots.eas, grids.eas);
      if (lot) rows.push(li("#ffd84a", `${lot.addr ? lot.addr + ": " : ""}Lot ${lot.lot} on ${lot.plan}`, lot.area ? lot.area.toLocaleString("en-AU") + " m²" : ""));
      const q = lot || st[0]; site = siteOf(q);
      if (q) { rep.push(["h", "Site report: " + (q.addr ? q.addr + ", " : "") + `Lot ${q.lot} on ${q.plan}`]);
        if (q.addr) rep.push(["p", "Address: " + q.addr]); rep.push(["p", `Lot and plan: ${q.lot} ${q.plan}${q.strata ? " (a unit)" : ""}`]);
        if (q.area) rep.push(["p", "Area: " + area(q.area)]); if (q.ten && q.ten !== "Freehold") rep.push(["p", "Tenure: " + q.ten]);
        if (lot && st.length) rep.push(["p", st.length > 1 ? `Units: ${st.length} (${st[0].plan})` : `Unit: Lot ${st[0].lot} on ${st[0].plan}`]); }
      if (st.length) { const s = st[0]; rows.push(li("#fff2b0", st.length > 1 ? `${st.length} units here (${s.plan})` : `${s.addr ? s.addr + ": " : ""}Lot ${s.lot} on ${s.plan} (a unit)`, s.area ? s.area.toLocaleString("en-AU") + " m²" : "")); }
      if (!lot && !st.length) { let nb = null; for (const q of data.lots.lots) { if (q.b[0] > x + 25 || q.b[2] < x - 25 || q.b[1] > z + 25 || q.b[3] < z - 25) continue; for (const poly of q.ps) { const r = poly[0], d = alongLine(Float64Array.from([...r, r[0], r[1]]), x, z); if (d <= 25 && (!nb || d < nb.d)) nb = { q, d }; } }
        rows.push(li("#888888", "Road or footpath: no lot here"));
        if (nb) rows.push(li("#ffd84a", `Nearest: ${nb.q.addr ? nb.q.addr + ", " : ""}Lot ${nb.q.lot} on ${nb.q.plan}${nb.q.area ? ", " + nb.q.area.toLocaleString("en-AU") + " m²" : ""}`, dist(nb.d))); }
      for (const e of ea.slice(0, 2)) rows.push(li("#ff8a1c", `Easement ${e.lp}`));
      if (ea.length) easeRep = [["h", "Easements over this spot"], ...ea.map(e => ["p", "Easement " + e.lp])]; }
    if (data.zones) { const zn = hits(x, z, data.zones.zones)[0]; if (zn) { zoneName = zn.name; rows.push(li(zn.colour, `Zone: ${zn.name}`, site?.ward ? site.ward + " ward" : "")); } }
    if (site) { const np = [site.plan, site.prec, site.sub].filter(Boolean).join(", "), all = [...site.ov, ...site.lgip];
      if (zoneName) rep.push(["p", "Zone: " + zoneName]);
      if (np) rep.push(["p", "Neighbourhood plan: " + np]); if (site.ward) rep.push(["p", "Ward: " + site.ward]);
      rep.push(["h", `City Plan overlays (${site.ov.length})`]); for (const [g, names] of byGroup(site.ov)) rep.push(["p", `${g}: ${names.join("; ")}`]); if (!site.ov.length) rep.push(["p", "None recorded"]);
      if (site.lgip.length) { rep.push(["h", `Local Government Infrastructure Plan (${site.lgip.length})`]); for (const o of site.lgip) rep.push(["p", o.n]); }
      if (np) rows.push(li("#c9a0ff", np.replace(" neighbourhood plan", " NP")));
      rows.push(`<li><i></i><span style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${ctx.touch ? 1 : 2};overflow:hidden">${esc(!all.length ? "No overlays recorded"
        : ctx.touch ? `${site.ov.length} overlay${site.ov.length === 1 ? "" : "s"}${site.lgip.length ? ` + ${site.lgip.length} infrastructure` : ""}: see the Site report in the list`
        : `${site.ov.length} overlay${site.ov.length === 1 ? "" : "s"}: ${byGroup(site.ov).map(([g]) => g.replace(/ overlay$/, "")).join(", ")}${site.lgip.length ? `; ${site.lgip.length} infrastructure plan item${site.lgip.length === 1 ? "" : "s"}` : ""}`)}</span><b></b></li>`); }
    // (no lot here, a road or a creek, or the site check still loading: the overlays at the spot itself)
    else if (data.overlays) for (const o of hits(x, z, data.overlays.polys).sort((a, b) => a.group.localeCompare(b.group))) rows.push(li(o.colour, o.what.replace("Creek/waterway", "Creek") + (o.note ? ` (${o.note})` : "")));
    if (data.storm && (on.has("storm") || info)) { const S = data.storm, R = V.foot ? 40 : Math.max(40, Math.min(200, V.h * 0.35)); let best = null, bestC = null;
      for (const q of S.pipes) { if (q.b[0] > x + R || q.b[2] < x - R || q.b[1] > z + R || q.b[3] < z - R) continue; const d = alongLine(q.p, x, z); if (d > R) continue;
        if (!best || d < best.d) best = { q, d }; if (q.kind === 0 && q.own !== 2 && (!bestC || d < bestC.d)) bestC = { q, d }; }
      for (const b of [bestC, best !== bestC && best?.q !== bestC?.q ? best : null]) if (b) { const t = pipeWords(b.q).replace(/^./, c => c.toUpperCase()); rows.push(li(b.q.kind === 0 ? "#22b563" : "#9be7b5", t, dist(b.d))); svc.push(`Stormwater: ${t} (${dist(b.d)})`); }
      let g = null; const G = S.gullies; for (let j = 0; j < G.length; j += 4) { const d = Math.hypot(G[j] * UNIT - x, G[j + 1] * UNIT - z); if (d <= R && (!g || d < g.d)) g = { d, k: G[j + 2], depth: G[j + 3] }; }
      if (g) rows.push(li("#d9fbe4", [S.kinds.gully[g.k].replace(/^./, c => c.toUpperCase()), g.depth ? metres(g.depth) + " deep" : ""].filter(Boolean).join(", "), dist(g.d)));
      let h = null; const H = S.holes; for (let j = 0; j < H.length; j += 5) { const d = Math.hypot(H[j] * UNIT - x, H[j + 1] * UNIT - z); if (d <= R && (!h || d < h.d)) h = { d, depth: H[j + 2], il: H[j + 3] }; }
      if (h) rows.push(li("#0b6e37", ["Stormwater manhole", h.depth ? metres(h.depth) + " deep" : "", h.il != null ? "invert " + metres(h.il) : ""].filter(Boolean).join(", "), dist(h.d))); }
    if (data.uu && (on.has("sewer") || on.has("water"))) { const R = V.foot ? 40 : Math.max(40, Math.min(200, V.h * 0.35)), near1 = items => { let best = null;
        for (const q of items) { if (q.b[0] > x + R || q.b[2] < x - R || q.b[1] > z + R || q.b[3] < z - R) continue; const d = alongLine(q.p, x, z); if (d <= R && (!best || d < best.d)) best = { q, d }; } return best; };
      const pt = (A, step) => { let best = null; for (let j = 0; j < A.length; j += step) { const d = Math.hypot(A[j] * UNIT - x, A[j + 1] * UNIT - z); if (d <= R && (!best || d < best.d)) best = { j, d }; } return best; };
      if (on.has("sewer")) { const S = data.uu.sewer, s = near1([...S.mains, ...S.rising]);
        if (s) { const q = s.q, inv = q.us != null && q.ds != null ? `invert ${metres(q.us)} to ${metres(q.ds)}` : "";
          rows.push(li(q.rising ? "#ff7fb0" : "#d64545", [[q.dia ? q.dia + " mm" : "", q.mat, q.rising ? "sewer rising main" : q.sub === 1 ? "trunk sewer" : "sewer"].filter(Boolean).join(" "), q.own === 1 ? "private" : "", inv].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()), dist(s.d))); }
        const h = pt(S.holes, 5); if (h) { const H = S.holes, j = h.j; rows.push(li("#f6c3c3", [H[j + 4] ? "Sewer end" : "Sewer manhole", H[j + 2] ? metres(H[j + 2]) + " deep" : "", H[j + 3] != null ? "invert " + metres(H[j + 3]) : ""].filter(Boolean).join(", "), dist(h.d))); } }
      if (on.has("water")) { const Wt = data.uu.water, w = near1(Wt.mains);
        if (w) { const q = w.q; rows.push(li(q.rec ? "#8b5cf6" : "#2f7fd8", [[q.dia ? q.dia + " mm" : "", q.mat, q.rec ? "recycled water main" : q.sub === 1 ? "trunk water main" : "water main"].filter(Boolean).join(" "), q.own === 1 ? "private" : ""].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()), dist(w.d))); }
        const h = pt(Wt.hydrants, 3); if (h) rows.push(li("#ffd23f", Wt.hydrants[h.j + 2] ? "Pillar hydrant" : "Fire hydrant (in the ground)", dist(h.d))); } }
    if (data.power && on.has("power")) { let d = Infinity; for (const q of data.power.lines) d = Math.min(d, alongLine(q.p, x, z)); if (d < 300) rows.push(li("#ff9d1c", "High voltage power line", dist(d))); }
    // the street, the parks and the phone towers: the nearest of each kind. Each has its own rows (G), so the card can give each a turn
    const G = { street: [], parks: [], towers: [] }, R2 = V.foot ? 60 : Math.max(60, Math.min(250, V.h * 0.35));
    const nearPt = (list, r) => { let best = null; for (const q of list) { const d = Math.hypot(q[0] * UNIT - x, q[1] * UNIT - z); if (d <= r && (!best || d < best.d)) best = { q, d }; } return best; };
    const nearLn = (list, r) => { let best = null; for (const q of list) { if (q.b[0] > x + r || q.b[2] < x - r || q.b[1] > z + r || q.b[3] < z - r) continue; const d = alongLine(q.p, x, z); if (d <= r && (!best || d < best.d)) best = { q, d }; } return best; };
    if (data.street && on.has("street")) { const S = data.street;
      const st = nearPt(S.stops, Math.max(R2, 300)); if (st) { const [, , name, street, cross, type] = st.q; G.street.push(li("#ffca28", `Bus stop: ${name}${street ? ", " + street : ""}${cross && cross !== street ? " near " + cross : ""}${type ? ` (${type.toLowerCase()})` : ""}`, dist(st.d))); }
      const sg = nearPt(S.signs, Math.min(R2, 60)); if (sg) { const t = S.signTimes[sg.q[3]]; G.street.push(li(SIGN_COLOUR[sg.q[4]], `Parking sign: ${S.signKinds[sg.q[2]]}${t ? ", " + t : ""}`, dist(sg.d))); }
      const cw = nearLn(S.clearways, Math.min(R2, 60)); if (cw) G.street.push(li("#ff4fa3", `Clearway ${cw.q.time}`, dist(cw.d)));
      const ts = nearPt(S.signals, Math.max(R2, 150)); if (ts) G.street.push(li("#ff6e40", `Traffic signals${ts.q[2] ? " (signal controller " + ts.q[2] + ")" : ""}`, dist(ts.d)));
      const cm = nearPt(S.cameras, Math.max(R2, 150)); if (cm) G.street.push(li("#b0bec5", `Traffic camera: ${cm.q[2]}`, dist(cm.d))); }
    if (data.parks && on.has("parks")) { const P = data.parks;
      const dog = P.dogs.find(q => x >= q.b[0] && x <= q.b[2] && z >= q.b[1] && z <= q.b[3] && inPolys(x, z, q.ps));
      const dogWords = q => `Dog off-leash area: ${q.name}, ${q.park}${q.fenced ? ", " + q.fenced : ""}${q.small ? ", small dog area" : ""}${q.agility ? ", agility gear" : ""}${q.light ? ", lit" : ""}`;
      if (dog) G.parks.push(li("#ffab40", dogWords(dog), "here"));
      const tl = nearPt(P.toilets, Math.max(R2, 500)); if (tl) { const [, , name, hours, acc, baby] = tl.q; G.parks.push(li("#ce93d8", `Public toilet: ${name}${hours ? ", " + hours : ""}${acc ? ", accessible" : ""}${baby ? ", baby change" : ""}`, dist(tl.d))); }
      const fo = nearPt(P.fountains, Math.max(R2, 200)); if (fo) G.parks.push(li("#4dd0e1", `Drinking fountain${fo.q[2] && fo.q[2] !== "drinking fountain" ? ` (${fo.q[2]})` : ""}${fo.q[3] ? ", " + fo.q[3] : ""}`, dist(fo.d)));
      const rk = nearPt(P.racks, Math.max(R2, 200)); if (rk) G.parks.push(li("#9ccc65", `Bike rack${rk.q[2] ? " for " + rk.q[2] + " bikes" : ""}${rk.q[4] ? ": " + rk.q[4] : ""}`, dist(rk.d)));
      const bw = nearLn(P.bikeways, R2); if (bw) { const q = bw.q; G.parks.push(li("#c6ff00", [q.name || q.kind.replace(/^./, c => c.toUpperCase()), q.name ? q.kind : "", q.side, q.w ? (q.w / 10).toFixed(1) + " m wide" : ""].filter(Boolean).join(", "), dist(bw.d))); }
      if (!dog) { let nd = null; for (const q of P.dogs) for (const poly of q.ps) { const r = poly[0], d = alongLine(Float64Array.from([...r, r[0], r[1]]), x, z); if (d <= 600 && (!nd || d < nd.d)) nd = { q, d }; }
        if (nd) G.parks.push(li("#ffab40", dogWords(nd.q), dist(nd.d))); } }
    if (data.towers && on.has("towers")) { const T = data.towers, near = [];
      for (const q of T.sites) { const d = Math.hypot(q[0] * UNIT - x, q[1] * UNIT - z); if (d <= 2000) near.push([d, q]); }
      near.sort((a, b) => a[0] - b[0]);
      for (const [d, q] of near.slice(0, 2)) G.towers.push(li("#22d3ee", `Phone tower: ${T.nets.map((n, i) => q[3] >> i & 1 ? n + (q[4] >> i & 1 ? " 5G" : "") : "").filter(Boolean).join(", ")}${q[2] ? `; antennas up to ${q[2]} m` : ""}${ctx.touch ? "" : "; " + q[5]}`, dist(d))); }  // (the register's name for the site: not on a phone, where the card has to stay short)
    if (rep.length) { rep.push(...easeRep); if (svc.length) { rep.push(["h", "Nearest stormwater"]); for (const t of svc) rep.push(["p", t]); }
      const q = rep[0][1].replace(/^Site report: /, "");
      rep.push(["h", "Check with council"], ["a", `Development applications: search ${q} on Development.i`, "https://developmenti.brisbane.qld.gov.au/"],
        ["a", "The City Plan's own property report: City Plan online", "https://cityplan.brisbane.qld.gov.au/eplan/"]); }
    report = info ? rep : []; if (!list.hidden) fill();
    const loadingNow = Object.values(loading).some(Boolean);
    // (what's shown: the lot and its services first, then a turn each for the street, the parks and the towers, nearest first, to the
    // card's limit: on a phone the middle of the view is under it)
    const cap = ctx.touch ? 6 : 9, groups = Object.values(G).filter(g => g.length), shownRows = rows.slice(0, groups.length ? (ctx.touch ? 3 : 5) : cap);
    for (let k = 0; shownRows.length < cap && groups.some(g => g.length > k); k++) for (const g of groups) if (g[k] && shownRows.length < cap) shownRows.push(g[k]);
    const html = shownRows.length ? `<p class="bs-svc-h">At ${esc(where)}${site ? " (Site report in the list)" : ""}</p><ul>${shownRows.join("")}</ul>` : `<p class="bs-svc-h">${loadingNow ? "Loading…" : "Nothing recorded at " + esc(where) + "."}</p>`;
    if (html !== describe.last) { describe.last = html; card.querySelector("[data-svc-here]").innerHTML = html; }
    cross.hidden = !(info && !V.foot && V.aimed); };

  // ---- the list, and the card under the top buttons ----
  const date = iso => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };
  let report = [], filled = "";  // the Site report's lines; what the list is showing of it
  const dates = () => { const S = index.sources, d = k => S[k]?.asAt ? date(S[k].asAt) : "";
    return "Sources: Brisbane City Council open data, CC BY 4.0 (" + [["lots", "lots"], ["zoning", "zones"], ["City Plan overlays and infrastructure plan", "planning"], ["wards", "wards"], ["stormwater", "storm_pipes"]]
      .filter(([, k]) => d(k)).map(([n, k]) => `${n} as at ${d(k)}`).join(", ") + "). A guide only: not Brisbane City Council's property report. Check with council before relying on any of it."; };
  const fill = () => { const box = list.querySelector("[data-svc-report]"); if (!box) return;
    const html = !report.length ? "" : report.map(r => r[0] === "h" ? `<p class="bs-town-group">${esc(r[1])}</p>` : `<p>${r[0] === "a" ? `<a href="${esc(r[2])}" target="_blank" rel="noopener">${esc(r[1])}</a>` : esc(r[1])}</p>`).join("")
      + `<p>${esc(dates())}</p><button type="button" data-svc-copy>Copy this report</button>`;
    if (html !== filled) { filled = html; box.innerHTML = html; } };
  const copy = () => { const text = report.map(r => r[0] === "h" ? "\n" + r[1] : "- " + r[1] + (r[0] === "a" ? " " + r[2] : "")).join("\n").trim() + "\n\n" + dates();
    const done = ok => toast(ok ? "Site report copied." : "The report couldn't be copied.");
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch { done(false); } };
  const asAt = { fpa: "creek_flood", over: "overland", storm: "storm_pipes", sewer: "uu_sewer_gravity", water: "uu_water_mains", lots: "lots", zone: "zones", char: "character_house", power: "hv_lines",
    street: "street", parks: "parks", towers: "towers" };
  const cross = document.createElement("i"); cross.className = "bs-svc-x"; cross.hidden = true; cross.setAttribute("aria-hidden", "true"); card.parentNode.appendChild(cross);
  const note = card.querySelector(":scope > p"), oldNote = note?.textContent;
  if (note) note.textContent = "A guide only, from Brisbane City Council open data. Never dig or design from this: use Before You Dig Australia and the City Plan. Not endorsed by Brisbane City Council.";
  let legendBox = card.querySelector("[data-svc-legend]"); if (!legendBox) { legendBox = document.createElement("ul"); legendBox.dataset.svcLegend = ""; card.insertBefore(legendBox, card.firstChild); }
  const legendDraw = () => { const rows = W?.legend || []; legendBox.hidden = !rows.length || info; const html = rows.map(([n, c]) => li(c, n)).join(""); if (legendBox.innerHTML !== html) legendBox.innerHTML = html; };
  // Layers and Pipes (Ash, 12 December 2026, after Logan's: "do apply the same in all towns making the necessary adjustments to make it suit
  // the local town"): with ctx.layers the one list is drawn as two, Pipes (the stormwater, sewer and water, on the Services button) and
  // Layers (the flood, the property, and the rest, on the Layers button), as Logan's are. view() says which.
  // With homes for sale in town the pipes are in Layers as well, and For sale has the button Pipes had (ctx.pipesIn, with no ctx.btn: 28 December 2026, as in services.mjs)
  const LAYERED = !!ctx.layers, PIPES_IN = !!ctx.pipesIn, PIPED = new Set(["storm", "sewer", "water"]), PROPERTY = new Set(["lots", "zone", "char"]); let only = null;
  const sec = t => `<p class="bs-eo-hd">${esc(t)}</p>`;
  const item = L => { const s = index.sources[asAt[L.id]], busy = on.has(L.id) && pending(L.id); return `<button type="button" role="menuitemcheckbox" aria-checked="${on.has(L.id)}" data-svc="${L.id}"${busy ? ' class="busy" aria-busy="true"' : ""}><i style="background:${L.colour}"></i>${esc(L.name)}<small>${esc(L.what)}.${s?.asAt ? " As at " + esc(date(s.asAt)) + "." : ""}</small></button>`; };
  const floodItem = fl => `<button type="button" role="menuitem" data-svc="flood"><i style="background:#1e88e5"></i>${esc(fl || "Flood")}<small>${fl ? "Showing now. Choose another, or No flood" : "Past floods and the 1 in 100 year and others, from our own simulation" + (ctx.floodLayers ? ", and the City Plan's flood overlays" : "")}</small></button>`;
  const arItem = `<button type="button" role="menuitem" data-svc="ar"><i class="q"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><rect x="1.5" y="3.5" width="9" height="6" rx="1.2" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="6" cy="6.5" r="1.6" fill="#fff"/></svg></i>See the pipes through your camera<small>Stand in a Moorooka street and point your phone at the ground: the pipes under it show on the camera (AR)</small></button>`;
  const spotItem = () => `<button type="button" role="menuitemcheckbox" aria-checked="${info}" data-svc="here"${info && pending("here") ? ' class="busy" aria-busy="true"' : ""}><i class="q">?</i>This spot<small>The lot where you stand or look: address, lot and plan, zone, ward, neighbourhood plan, every City Plan overlay, and the nearest stormwater pipe. The whole of it, to copy, shows here</small></button><div data-svc-report></div>`;
  // (ctx.more: lines the town draws itself, only turned on and off from here, as in Logan's services.mjs: the homes for sale, inverloch-sales.mjs)
  // Ones with a head of their own, such as what's on, are under that, not Property
  const moreItems = head => (ctx.more || []).filter(q => q.head === head).map(q => `<button type="button" role="${q.once ? "menuitem" : "menuitemcheckbox"}"${q.once ? "" : ` aria-checked="${!!q.on()}"`} data-more="${esc(q.id)}"><i style="background:${esc(q.colour)}"></i>${esc(q.name)}<small>${esc(q.what)}</small></button>`).join(""), moreHeads = () => [...new Set((ctx.more || []).map(q => q.head).filter(Boolean))].map(h => sec(h) + moreItems(h)).join("");
  const draw = () => { const fl = flood?.state?.() || "";
    if (LAYERED) { list.innerHTML = only === "layers"
        ? (flood ? floodItem(fl) : "") + moreHeads() + (PIPES_IN ? sec("Pipes") + shown.filter(L => PIPED.has(L.id)).map(item).join("") + arItem : "") + sec("Property") + moreItems() + shown.filter(L => PROPERTY.has(L.id)).map(item).join("") + spotItem()
          + sec("Around town") + shown.filter(L => !PIPED.has(L.id) && !PROPERTY.has(L.id)).map(item).join("")
        : arItem + sec("Pipes") + shown.filter(L => PIPED.has(L.id)).map(item).join("") + spotItem();
      filled = ""; fill(); return; }
    list.innerHTML = (ctx.floodLayers ? "" : `<button type="button" role="menuitem" data-svc="flood"><i style="background:#1e88e5"></i>${esc(fl || "Flood")}<small>${fl ? "Showing now. Choose another, or No flood" : "Past floods and the 1 in 100 year and others, from our own simulation"}</small></button>`)
      // See the pipes (Ash, 2 December 2026: "I want to add an ar feature where I can use my camera to see where pipes are in the real
      // world"): its own page, /moorooka/ar/ (ar/index.html), from the same data. It opens where you are here, for its preview. Second in the list, after Flood, so it's seen without scrolling
      + `<button type="button" role="menuitem" data-svc="ar"><i class="q"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><rect x="1.5" y="3.5" width="9" height="6" rx="1.2" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="6" cy="6.5" r="1.6" fill="#fff"/></svg></i>See the pipes through your camera<small>Stand in a Moorooka street and point your phone at the ground: the pipes under it show on the camera (AR)</small></button>`
      + moreHeads() + moreItems() + shown.map(L => { const s = index.sources[asAt[L.id]], busy = on.has(L.id) && pending(L.id); return `<button type="button" role="menuitemcheckbox" aria-checked="${on.has(L.id)}" data-svc="${L.id}"${busy ? ' class="busy" aria-busy="true"' : ""}><i style="background:${L.colour}"></i>${esc(L.name)}<small>${esc(L.what)}.${s?.asAt ? " As at " + esc(date(s.asAt)) + "." : ""}</small></button>`; }).join("")
      + `<button type="button" role="menuitemcheckbox" aria-checked="${info}" data-svc="here"${info && pending("here") ? ' class="busy" aria-busy="true"' : ""}><i class="q">?</i>This spot<small>The lot where you stand or look: address, lot and plan, zone, ward, neighbourhood plan, every City Plan overlay, and the nearest stormwater pipe. The whole of it, to copy, shows here</small></button>`
      + `<div data-svc-report></div>`;
    filled = ""; fill(); };
  // (the three notes that ended the list, "Never dig or design from this", the Urban Utilities note and what isn't published, are gone:
  // Ash, 2 December 2026, "remove the bottom 3 disclaimers from whats here as it's already a disclaimer anyway when being used". The card
  // under the buttons still says it for as long as a layer is showing, and See the pipes says it before the camera starts)
  const showCard = () => { card.hidden = !on.size && !info && !lid?.active(); if (note) note.hidden = !on.size && !info;  // (the LiDAR alone: no services warning)
    if (note) note.textContent = (on.has("sewer") || on.has("water") ? "A guide only, from Brisbane City Council and Urban Utilities open data. Never dig or design from this: use Before You Dig Australia. Not endorsed by either."
      : "A guide only, from Brisbane City Council open data. Never dig or design from this: use Before You Dig Australia and the City Plan. Not endorsed by Brisbane City Council.")
      + (on.has("towers") ? " Phone towers: based on Australian Communications and Media Authority information." : ""); card.querySelector("[data-svc-here]").hidden = !info; if (!info) { cross.hidden = true; describe.last = ""; card.querySelector("[data-svc-here]").innerHTML = ""; }
    legendDraw(); ctx.btn?.setAttribute("aria-pressed", String(LAYERED ? [...on].some(id => PIPED.has(id)) : [...on].some(id => !FLOODS.has(id)) || info || !!ctx.more?.some(q => q.on())));  // (the flood layers press Flood)
    // (Layers: pressed for anything of its own that's on, the flood and its overlays included)
    if (LAYERED && ctx.eoBtn) ctx.eoBtn.setAttribute("aria-pressed", String([...on].some(id => PIPES_IN || !PIPED.has(id)) || info || !!flood?.state?.() || !!ctx.more?.some(q => q.on()))); };
  list.onclick = e => { if (e.target.closest("[data-svc-copy]")) { copy(); return; }
    // (on a phone, turning one on closes the list so its pins can be seen)
    const mb = e.target.closest("[data-more]"), mq = mb && ctx.more?.find(q => q.id === mb.dataset.more); if (mq) { if (mq.once) { ctx.closeList?.(); mq.toggle(); return; } mq.toggle(); draw(); showCard(); if (ctx.touch && mq.on()) ctx.closeList?.(); else list.querySelector(`[data-more="${mq.id}"]`)?.focus({ preventScroll: true }); return; }
    const b = e.target.closest("[data-svc]"); if (!b) return; const id = b.dataset.svc;
    if (id === "flood") { flood?.open?.(); return; }
    if (id === "ar") { const V = view(), c = m.getCamera(), h = ((-c.yaw * 180 / Math.PI) % 360 + 360) % 360;
      const url = new URL("../../../moorooka/ar/", base).href + `#x=${V.fx.toFixed(1)}&z=${V.fz.toFixed(1)}&h=${Math.round(h)}`;
      if (ctx.ar) ctx.ar(url); else location.href = url; return; }  // (over the model: app.html's townServices)
    if (id === "here") { info = !info; if (!info) report = []; }
    else if (on.has(id)) on.delete(id); else on.add(id);
    stamp = 0; lastInfo = 0; draw(); showCard(); if (id === "here" ? info : on.has(id)) for (const f of filesOf(id)) need(f); list.querySelector(`[data-svc="${id}"]`)?.focus({ preventScroll: true }); };
  // from the Flood list: a flood layer on or off (returns whether it's on now)
  const toggle = (id, want) => { if (!LAYERS.some(L => L.id === id)) return false; const now = want ?? !on.has(id); if (now) on.add(id); else on.delete(id);
    stamp = 0; lastInfo = 0; if (!list.hidden) draw(); showCard(); return now ? Promise.all(filesOf(id).map(need)).then(() => now) : now; };
  // the LiDAR (if its module can't load, What's here works as before without it)
  lid = await import(new URL("../../lidar/lidar.mjs?v=6", base).href)
    .then(M => M.create(ctx, { here: () => { const V = view(); return [V.fx, V.fz]; }, changed: () => { if (!dead) showCard(); } }, { src: "qld", at: [-27.5345, 153.0245] }))
    .catch(e => { console.warn("What's here: the LiDAR couldn't load", e); return null; });
  draw(); showCard();

  return {
    frame,
    // the LiDAR button (app.html, #bsLidBtn): the square where you are, and where it's at
    lidarHere: () => lid ? lid.here() : null, lidarState: () => lid?.state() ?? null,
    redraw: draw,  // (the flood's name in the list, when one is turned on or off)
    refresh: () => { if (!dead) showCard(); },  // (a flood on or off: Layers shows it)
    view: v => { only = v === "eo" ? "layers" : null; draw(); },  // (which list: the Layers button's, or the Services button's)
    toggle, isOn: id => on.has(id),
    // a different model has been swapped in (the sharper one): its ground isn't quite the same, so everything is laid again
    swapped: () => { for (const u of units.values()) u.sig = null; lid?.swapped(); },
    active: () => on.size > 0 || info || !!lid?.active(),
    dispose: () => { dead = true; lid?.dispose(); clear(); cross.remove(); legendBox.remove(); if (note && oldNote != null) note.textContent = oldNote; if (note) note.hidden = false; list.onclick = null; list.innerHTML = ""; card.hidden = true; },
    state: () => ({ lidar: lid?.info() ?? null, on: [...on], info, band: band?.k, window: W?.key, loaded: Object.keys(data), units: units.size, waiting: [...wanted].filter(([k, sig]) => units.get(k)?.sig !== sig).length, ...stat, worst: Math.round(stat.worst) }),
  };
}
