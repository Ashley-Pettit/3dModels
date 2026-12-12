/*
  Logan LiDAR Viewer: Explore Logan's Services (Ash, 12 December 2026: "Add pipes, layers"), laid on the LiDAR ground. Water,
  sewer, stormwater, power and gas, phone towers, street and parks: Logan City Council's and others' published open data, as
  Explore Logan has it (town3d/logan/services/, see its README for every source and what's left out). Ash's only, as in Explore
  Logan ("confirm with council before opening them to everyone").

  How it's drawn: on a picture of the ground round where you're looking (a canvas, 2048 px on a phone), which the renderer lays on
  the terrain (gl.js setLines), so the lines sit exactly on the LiDAR at any distance with no heights to work out. The picture
  covers about seven times your height; close in (under about 3.2 km across) it uses the 1 km tiles with every pipe and, under
  1.5 km, the hydrants, valves, pits and lights; further out only the trunk mains (overview.json). It's drawn again when you've
  moved a quarter of the way across it, or changed height a lot, never more than a few times a second.
*/

const THEMES =
[
  { id: "w", name: "Water", lines: ["wp"], points: ["wh", "wv"] },
  { id: "s", name: "Sewer", lines: ["sg", "sr"], points: ["sm"] },
  { id: "d", name: "Stormwater", lines: ["dp", "ds"], points: ["di", "dh"] },
  { id: "e", name: "Power and gas" },
  { id: "m", name: "Phone towers" },
  { id: "k", name: "Street", lines: ["kf"], points: ["kl", "kc", "kb", "kg"] },
  { id: "p", name: "Parks and paths", lines: ["pr"], points: ["pt"] },
  { id: "a", name: "Development applications" }
];
// brand colours: Olympic Blue water, Ruby sewer (Mulberry rising mains), Matcha stormwater (Avocado open drains), Citrus Orange power
// (Wattle Yellow pipelines), Aqua towers, Hibiscus Orange footpaths, Jacaranda trails
const LINE = { wp: "#3A8AC3", sg: "#C22026", sr: "#A2257F", dp: "#7FA43F", ds: "#2A5D2D", kf: "#F7A042", pr: "#858DC6" };
const POINT = { wh: "#6FB7D7", wv: "#003F75", sm: "#EDBCBE", di: "#BFD29F", dh: "#2A5D2D", kl: "#FEC95A", kc: "#FEE8A3", kb: "#003F75", kg: "#C6246B", pt: "#420A42" };
const FAC = { wr: "#3A8AC3", wf: "#3A8AC3", sf: "#C22026", dg: "#7FA43F", dw: "#7FA43F" };
const KEY = { w: "#3A8AC3", s: "#C22026", d: "#7FA43F", e: "#F27E35", m: "#73C9BD", k: "#F7A042", p: "#858DC6", a: "#C6246B" };

export function createServices({ view, base, touch, changed })
{
  const on = new Set();
  const tiles = new Map();            // "w/3_-5" -> { data } or { loading }
  let index = null, overview = null, energy = null, towers = null, facs = null, das = null, loading = 0, dead = false;
  const PX = touch ? 2048 : 3072;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = PX;
  const g = canvas.getContext("2d");
  let win = null, want = null, drawT = 0, again = false;

  const get = (path) => fetch(base + path + (index ? "?v=" + index.built : "")).then((r) => { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); });
  async function ready()
  {
    if (!index) index = await (await fetch(base + "index.json")).json();
    return index;
  }

  /** Where the picture should be: round x, z (the middle of the view), about size metres across. */
  function update(x, z, size)
  {
    if (!on.size || dead) return;
    const W = Math.max(500, Math.min(26000, size));
    want = { cx: x, cz: z, W };
    if (!win || Math.hypot(x - win.cx, z - win.cz) > win.W * 0.22 || W / win.W > 1.7 || W / win.W < 0.55) schedule(0);
  }
  function schedule(ms)
  {
    if (drawT) { again = true; return; }
    drawT = setTimeout(() => { drawT = 0; draw(); if (again) { again = false; schedule(200); } }, ms);
  }
  const theme = (id) => THEMES.find((t) => t.id === id);
  const near = () => win && win.W <= 3200;

  async function fetchWhatsNeeded(w)
  {
    await ready();
    const jobs = [];
    const T = index.tile, tx0 = Math.floor((w.cx - w.W / 2) / T), tx1 = Math.floor((w.cx + w.W / 2) / T), tz0 = Math.floor((w.cz - w.W / 2) / T), tz1 = Math.floor((w.cz + w.W / 2) / T);
    for (const t of on)
    {
      if (!theme(t).lines) continue;
      if (w.W <= 3200)
      {
        const have = new Set(index.tiles[t] || []);
        for (let ix = tx0; ix <= tx1; ix++) for (let iz = tz0; iz <= tz1; iz++)
        {
          const k = ix + "_" + iz, key = t + "/" + k;
          if (!have.has(k) || tiles.has(key)) continue;
          tiles.set(key, { loading: true });
          jobs.push(get(t + "/" + k + ".json").then((d) => { tiles.set(key, { data: d, ox: ix * T, oz: iz * T }); }).catch(() => tiles.delete(key)));
        }
      }
      else if (!overview && (t === "w" || t === "s" || t === "d")) jobs.push(get("overview.json").then((d) => { overview = d; }).catch(() => {}));
    }
    if (on.has("e") && !energy) jobs.push(get("energy.json").then((d) => { energy = d; }).catch(() => {}));
    if (on.has("m") && !towers) jobs.push(get("towers.json").then((d) => { towers = d; }).catch(() => {}));
    if (on.has("a") && !das) jobs.push(get("da.json").then((d) => { das = d.da || []; }).catch(() => {}));
    if ((on.has("w") || on.has("s") || on.has("d")) && !facs) jobs.push(get("facilities.json").then((d) => { facs = d; }).catch(() => {}));
    if (!jobs.length) return false;
    loading += jobs.length; changed();
    await Promise.all(jobs);
    loading -= jobs.length;
    // drop tiles well away from here, so a long session doesn't hold the whole city
    for (const [key, v] of tiles) if (v.data && Math.hypot(v.ox + T / 2 - w.cx, v.oz + T / 2 - w.cz) > Math.max(6000, w.W * 2)) tiles.delete(key);
    return true;
  }

  async function draw()
  {
    if (!want || !on.size || dead) return;
    win = { ...want };
    const w = win;
    const more = fetchWhatsNeeded(w);
    paint(w);
    if (await more) { if (win === w) paint(w); }
    changed();
  }

  function paint(w)
  {
    const k = PX / w.W, x0 = w.cx - w.W / 2, z0 = w.cz - w.W / 2, s = PX / 2048;
    const X = (x) => (x - x0) * k, Z = (z) => (z - z0) * k;
    g.clearRect(0, 0, PX, PX);
    g.lineCap = "round"; g.lineJoin = "round";
    const stroke = (path, colour, width) =>
    {
      g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = width + 2 * s; g.stroke(path);
      g.strokeStyle = colour; g.lineWidth = width; g.stroke(path);
    };
    const lineTo = (path, flat, ox, oz, unit) =>
    {
      let x = flat[0], z = flat[1];
      path.moveTo(X(ox + x * unit), Z(oz + z * unit));
      for (let i = 2; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; path.lineTo(X(ox + x * unit), Z(oz + z * unit)); }
    };
    const unit = index ? 1 / index.scale : 0.1;
    const close = w.W <= 1500, base = (close ? 2.6 : 2) * s;
    // pipes and paths: the tiles close in, the trunk mains from higher up
    for (const t of THEMES)
    {
      if (!on.has(t.id) || !t.lines) continue;
      for (const id of t.lines)
      {
        const L = index?.layers?.[id], di = L ? L.fields.indexOf("dia") : -1, ui = L ? L.fields.indexOf("use") : -1;
        const thin = new Path2D(), thick = new Path2D();
        let any = false;
        if (near())
        {
          for (const [key, v] of tiles)
          {
            if (!v.data || key[0] !== t.id || !v.data[id]) continue;
            for (const row of v.data[id])
            {
              const big = (di >= 0 && row[di] >= 300) || (ui >= 0 && L.look.use?.[row[ui]] === "Trunk");
              lineTo(big ? thick : thin, row[row.length - 1], v.ox, v.oz, unit); any = true;
            }
          }
        }
        else if (overview?.lines?.[id])
        {
          for (const [dia, flat] of overview.lines[id]) { lineTo(dia >= 450 ? thick : thin, flat, 0, 0, 1); any = true; }
        }
        if (!any) continue;
        const wid = id === "kf" ? base * 0.6 : base;
        stroke(thin, LINE[id], wid);
        stroke(thick, LINE[id], wid * 1.8);
      }
    }
    // power lines and pipelines (they run for tens of kilometres)
    if (on.has("e") && energy)
    {
      const pl = new Path2D(), pp = new Path2D();
      for (const l of energy.lines || []) if (l.p) lineTo(pl, l.p, 0, 0, unit);
      for (const l of energy.pipes || []) if (l.p) lineTo(pp, l.p, 0, 0, unit);
      stroke(pl, "#F27E35", base * 1.6);
      g.setLineDash([6 * s, 4 * s]); stroke(pp, "#FEC95A", base * 1.4); g.setLineDash([]);
      for (const q of [...(energy.subs || []), ...(energy.plants || [])]) box(X(q.x), Z(q.z), 7 * s, "#F27E35");
    }
    // fittings and lights, close in only
    if (close && near())
    {
      for (const t of THEMES)
      {
        if (!on.has(t.id) || !t.points) continue;
        for (const id of t.points)
        {
          g.fillStyle = POINT[id];
          // a point layer is one flat list: x, z, then its fields (town3d/logan/services/README.md)
          const step = 2 + (index?.layers?.[id]?.fields.length || 0);
          for (const [key, v] of tiles)
          {
            const a = v.data && key[0] === t.id ? v.data[id] : null;
            if (!a) continue;
            for (let i = 0; i + 1 < a.length; i += step) { const px = X(v.ox + a[i] * unit), pz = Z(v.oz + a[i + 1] * unit); if (px < -4 || pz < -4 || px > PX + 4 || pz > PX + 4) continue; g.beginPath(); g.arc(px, pz, 2.2 * s, 0, 6.2832); g.fill(); }
          }
        }
      }
    }
    // reservoirs, pump stations and treatment devices
    if (facs && w.W <= 9000) for (const f of facs.fac || [])
    {
      const t = f.k[0];
      if ((t === "w" && on.has("w")) || (t === "s" && on.has("s")) || (t === "d" && on.has("d"))) box(X(f.x), Z(f.z), 6 * s, FAC[f.k] || "#003F75");
    }
    // phone towers, from anywhere
    if (on.has("m") && towers) for (const q of towers.sites || [])
    {
      const px = X(q[0] * unit), pz = Z(q[1] * unit);
      if (px < -8 || pz < -8 || px > PX + 8 || pz > PX + 8) continue;
      g.beginPath(); g.arc(px, pz, 4.5 * s, 0, 6.2832); g.fillStyle = "#73C9BD"; g.fill(); g.lineWidth = 1.5 * s; g.strokeStyle = "#003F75"; g.stroke();
    }
    // the development applications council is assessing (Waratah Pink)
    if (on.has("a") && das) for (const q of das)
    {
      const px = X(q.x), pz = Z(q.z);
      if (px < -8 || pz < -8 || px > PX + 8 || pz > PX + 8) continue;
      g.beginPath(); g.arc(px, pz, 5 * s, 0, 6.2832); g.fillStyle = "#C6246B"; g.fill(); g.lineWidth = 1.5 * s; g.strokeStyle = "#fff"; g.stroke();
    }
    view.setLines(canvas, [x0, z0, x0 + w.W, z0 + w.W]);
  }
  function box(px, pz, r, colour)
  {
    if (px < -r || pz < -r || px > PX + r || pz > PX + r) return;
    g.fillStyle = "#fff"; g.fillRect(px - r - 1.5, pz - r - 1.5, 2 * r + 3, 2 * r + 3);
    g.fillStyle = colour; g.fillRect(px - r, pz - r, 2 * r, 2 * r);
  }

  /** Turn a theme on or off. */
  async function set(id, yes)
  {
    if (yes) on.add(id); else on.delete(id);
    if (!on.size) { view.setLines(null); win = null; changed(); return; }
    await ready();
    win = null;
    if (want) schedule(0);
  }

  /** The services nearest a spot (for Inspect): the nearest of each kind within 40 m, with what the data says about it. */
  function nearest(x, z)
  {
    if (!index || !on.size) return [];
    const unit = 1 / index.scale, out = [];
    const segDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)) : 0; return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
    for (const t of THEMES)
    {
      if (!on.has(t.id) || !t.lines) continue;
      for (const id of [...t.lines, ...t.points])
      {
        const L = index.layers[id];
        if (!L) continue;
        let best = null;
        for (const [key, v] of tiles)
        {
          if (!v.data || key[0] !== t.id || !v.data[id]) continue;
          if (x < v.ox - 50 || x > v.ox + index.tile + 50 || z < v.oz - 50 || z > v.oz + index.tile + 50) continue;
          const a = v.data[id];
          if (L.kind === "line") for (const row of a)
          {
            const f = row[row.length - 1];
            if (!Array.isArray(f) || f.length < 2) continue;
            let ax = v.ox + f[0] * unit, az = v.oz + f[1] * unit, cx = f[0], cz = f[1], d = Infinity;
            for (let i = 2; i < f.length; i += 2) { cx += f[i]; cz += f[i + 1]; const bx = v.ox + cx * unit, bz = v.oz + cz * unit; d = Math.min(d, segDist(x, z, ax, az, bx, bz)); ax = bx; az = bz; }
            if (d < 40 && (!best || d < best.d)) best = { d, row: row.slice(0, -1) };
          }
          else
          {
            const step = 2 + L.fields.length;
            for (let i = 0; i + 1 < a.length; i += step)
            {
              const d = Math.hypot(v.ox + a[i] * unit - x, v.oz + a[i + 1] * unit - z);
              if (d < 40 && (!best || d < best.d)) best = { d, row: a.slice(i + 2, i + step) };
            }
          }
        }
        if (!best) continue;
        const vals = best.row, f = {};
        L.fields.forEach((name, i) => { const v = vals[i]; f[name] = L.look?.[name] ? L.look[name][v] : v; });
        const bits = [];
        if (f.dia) bits.push(f.dia + " mm");
        if (f.mat) bits.push(f.mat);
        if (f.use && !/^(Reticulation|Stormwater Network)$/.test(f.use)) bits.push(String(f.use).toLowerCase());
        if (f.year) bits.push("laid " + f.year);
        if (f.name) bits.push(f.name);
        if (f.own && f.own !== "Logan City Council") bits.push(f.own);
        out.push({ d: best.d, text: `${L.name}${bits.length ? ": " + bits.join(", ") : ""} (${Math.round(best.d)} m away)` });
      }
    }
    // a development application on or near the spot
    if (on.has("a") && das) for (const q of das)
    {
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < 80) out.push({ d, text: `Development application ${q.n}: ${q.t}${q.d ? ", " + q.d : ""}. ${q.s || ""}${q.a ? " (" + q.a + ")" : ""}`, url: q.u });
    }
    return out.sort((a, b) => a.d - b.d);
  }

  return {
    THEMES, KEY, on, set, update, nearest,
    get busy() { return loading > 0; },
    dispose() { dead = true; view.setLines(null); }
  };
}
