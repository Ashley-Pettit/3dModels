/*
  Logan LiDAR Viewer: Explore Logan's Services (Ash, 12 December 2026: "Add pipes, layers"), laid on the LiDAR ground. Water,
  sewer, stormwater, power and gas, phone towers, street and parks: Logan City Council's and others' published open data, as
  Explore Logan has it (town3d/logan/services/, see its README for every source and what's left out). For everyone, as in
  Explore Logan since 10 December 2026 (Ash, 12 December 2026: "Anyone to see services").

  How it's drawn: on a picture of the ground round where you're looking (a canvas, 2048 px on a phone), which the renderer lays on
  the terrain (gl.js setLines), so the lines sit exactly on the LiDAR at any distance with no heights to work out. The picture
  covers about seven times your height; close in (under about 3.2 km across) it uses the 1 km tiles with every pipe and, under
  1.5 km, the hydrants, valves, pits and lights; further out only the trunk mains (overview.json). It's drawn again when you've
  moved a quarter of the way across it, or changed height a lot, never more than a few times a second.

  The site check, as Explore Logan's (Ash, 12 December 2026, "Add those 2 things": the lots and What's here): the lot boundaries
  (white, easements Jacaranda), drawn when the picture is under about 2.6 km across (about 370 m up), and What's here, which names
  the lot in the middle of the view (Wattle Yellow) with its address, area, zone, division, overlays and easements, the
  applications on it or near, and the nearest services, with the whole of it as a report. Council's Property Report and
  Easements layers and its applications, as town3d/logan/services/README.md ("The site check") describes.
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
  { id: "l", name: "Lots, zoning and easements" },
  { id: "a", name: "Development applications" }
];
const LOTS_W = 2600;  // the lots are drawn, and named, while the picture is under this many metres across
const LOT = { line: "#FFFFFF", halo: "rgba(0, 63, 117, 0.55)", ease: "#858DC6", pick: "#FEC95A" };
// a dot for the zone in What's here, by the words in its name (brand colours)
const ZONE_DOT = [[/residential/i, "#C6246B"], [/centre|mixed/i, "#3A8AC3"], [/industry/i, "#858DC6"], [/recreation|environment|open space/i, "#7FA43F"], [/rural/i, "#FEC95A"], [/emerging|priority/i, "#F27E35"]];
// brand colours: Olympic Blue water, Ruby sewer (Mulberry rising mains), Matcha stormwater (Avocado open drains), Citrus Orange power
// (Wattle Yellow pipelines), Aqua towers, Hibiscus Orange footpaths, Jacaranda trails
const LINE = { wp: "#3A8AC3", sg: "#C22026", sr: "#A2257F", dp: "#7FA43F", ds: "#2A5D2D", kf: "#F7A042", pr: "#858DC6" };
const POINT = { wh: "#6FB7D7", wv: "#003F75", sm: "#EDBCBE", di: "#BFD29F", dh: "#2A5D2D", kl: "#FEC95A", kc: "#FEE8A3", kb: "#003F75", kg: "#C6246B", pt: "#420A42" };
const FAC = { wr: "#3A8AC3", wf: "#3A8AC3", sf: "#C22026", dg: "#7FA43F", dw: "#7FA43F" };
const KEY = { w: "#3A8AC3", s: "#C22026", d: "#7FA43F", e: "#F27E35", m: "#73C9BD", k: "#F7A042", p: "#858DC6", l: "#FFFFFF", a: "#C6246B" };

export function createServices({ view, base, touch, changed })
{
  const on = new Set();
  const tiles = new Map();            // "w/3_-5" -> { data } or { loading }
  let index = null, overview = null, energy = null, towers = null, facs = null, das = null, site = null, loading = 0, dead = false;
  let picked = null;                  // the lot What's here names, drawn in Wattle Yellow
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
    if (on.has("l") && w.W <= LOTS_W)
    {
      if (!site) await getSite();
      const have = new Set(site ? site.tiles : []);
      for (let ix = tx0; ix <= tx1; ix++) for (let iz = tz0; iz <= tz1; iz++) { const job = lotTile(ix + "_" + iz, have); if (job) jobs.push(job); }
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
    // the lots (white, with a thin City Blue edge so they read on the photo and the height colours), the easements over them, and the
    // lot What's here names
    if (on.has("l") && w.W <= LOTS_W)
    {
      const lots = new Path2D(), ease = new Path2D(), ring = (path, r) => { path.moveTo(X(r[0]), Z(r[1])); for (let i = 2; i < r.length; i += 2) path.lineTo(X(r[i]), Z(r[i + 1])); path.closePath(); };
      const x1 = x0 + w.W, z1 = z0 + w.W;
      for (const [key, v] of tiles)
      {
        if (key[0] !== "l" || !v.data) continue;
        const G = prep(v);
        if (v.ox > x1 || v.oz > z1 || v.ox + T() < x0 || v.oz + T() < z0) continue;
        for (const L of G.lots) if (!(L.x0 > x1 || L.z0 > z1 || L.x1 < x0 || L.z1 < z0)) for (const r of L.rings) ring(lots, r);
        for (const pts of G.out) { lots.moveTo(X(pts[0]), Z(pts[1])); for (let i = 2; i < pts.length; i += 2) lots.lineTo(X(pts[i]), Z(pts[i + 1])); }
        for (const e of G.ease) if (e.home) for (const r of e.rings) ring(ease, r);
      }
      const thin = (w.W <= 1200 ? 1.3 : 1) * s;
      g.strokeStyle = LOT.halo; g.lineWidth = thin + 1.6 * s; g.stroke(lots);
      g.strokeStyle = LOT.line; g.lineWidth = thin; g.stroke(lots);
      g.setLineDash([5 * s, 3 * s]); g.strokeStyle = LOT.ease; g.lineWidth = 1.6 * s; g.stroke(ease); g.setLineDash([]);
      if (picked)
      {
        const pick = new Path2D();
        for (const r of picked.rings) ring(pick, r);
        g.strokeStyle = LOT.halo; g.lineWidth = 5 * s; g.stroke(pick);
        g.strokeStyle = LOT.pick; g.lineWidth = 3 * s; g.stroke(pick);
      }
    }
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

  // ---- the lots: site.json (the look-up lists) and the 1 km tiles of lots and easements (l/TX_TZ.json) ----
  const T = () => (site ? site.tile : 1024);
  function getSite()
  {
    if (!getSite.p) getSite.p = fetch(base + "site.json").then((r) => r.json()).then((d) => { site = d; return d; }).catch(() => { getSite.p = null; return null; });
    return getSite.p;
  }
  // fetch a lots tile once (returns the promise, or nothing when it's there already or there's no such tile)
  function lotTile(at, have)
  {
    const key = "l/" + at;
    if (tiles.has(key) || !have.has(at)) return null;
    const [ix, iz] = at.split("_").map(Number), t = T();
    tiles.set(key, { loading: true, ox: ix * t, oz: iz * t });
    return fetch(base + key + ".json?v=" + site.built).then((r) => { if (!r.ok) throw new Error(key); return r.json(); })
      .then((d) => { tiles.set(key, { data: d, ox: ix * t, oz: iz * t }); }).catch(() => tiles.delete(key));
  }
  // a line as whole decimetres from the tile's corner (the first point, then steps) into metres from the city's origin
  const line = (flat, ox, oz) => { const out = new Array(flat.length); let x = 0, z = 0; for (let i = 0; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; out[i] = ox + x / 10; out[i + 1] = oz + z / 10; } return out; };
  const shape = (row, from, ox, oz) =>
  {
    const rings = row.slice(from).map((f) => line(f, ox, oz));
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const r of rings) for (let i = 0; i < r.length; i += 2) { if (r[i] < x0) x0 = r[i]; if (r[i] > x1) x1 = r[i]; if (r[i + 1] < z0) z0 = r[i + 1]; if (r[i + 1] > z1) z1 = r[i + 1]; }
    return { row, rings, x0, z0, x1, z1 };
  };
  // a lots tile, read once: each lot's (and easement's) outlines in metres, with the box round them
  const prep = (v) => v.geo || (v.geo =
  {
    lots: (v.data.lots || []).map((r) => shape(r, 5, v.ox, v.oz)), vis: (v.data.vis || []).map((r) => shape(r, 5, v.ox, v.oz)),
    ease: (v.data.ease || []).map((r) => ({ ...shape(r, 3, v.ox, v.oz), home: r[2] })), out: (v.data.out || []).map((f) => line(f, v.ox, v.oz))
  });
  const inRings = (x, z, rings) =>
  {
    let hit = false;   // (even-odd: a hole in a lot is out of it)
    for (const r of rings) for (let i = 0, n = r.length >> 1, j = n - 1; i < n; j = i++)
    {
      const xi = r[i * 2], zi = r[i * 2 + 1], xj = r[j * 2], zj = r[j * 2 + 1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
    }
    return hit;
  };
  /** The lot a spot is in (the smallest, where one sits inside another), the easements over it, and `wait` while its tile is coming. */
  function lotAt(x, z)
  {
    if (!site) { getSite(); return { wait: true }; }
    const t = T(), at = Math.floor(x / t) + "_" + Math.floor(z / t), v = tiles.get("l/" + at);
    if (!v || !v.data)
    {
      const job = lotTile(at, new Set(site.tiles));
      if (job) { loading++; changed(); job.then(() => { loading--; changed(); }); }
      return { wait: !!(v || job) };
    }
    const G = prep(v);
    let best = null;
    for (const set of [G.lots, G.vis]) for (const L of set)
    {
      if (x < L.x0 || x > L.x1 || z < L.z0 || z > L.z1 || !inRings(x, z, L.rings)) continue;
      const size = L.row[2] || (L.x1 - L.x0) * (L.z1 - L.z0);
      if (!best || size < best.size) best = { L, size, data: v.data };
    }
    return { lot: best, ease: G.ease.filter((e) => x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1 && inRings(x, z, e.rings)) };
  }
  const area = (m2) => !m2 ? "" : m2 >= 10000 ? (m2 / 10000).toLocaleString("en-AU", { maximumFractionDigits: 2 }) + " ha" : Math.round(m2).toLocaleString("en-AU") + " m²";
  const lotName = (no, plan) => (/^(Pt|Bal) /.test(no) ? no : "Lot " + no) + (plan ? " " + plan : "");
  const day = (iso) => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };

  /**
    What's here: the lot at x, z with its zone, overlays and easements, the applications on it or near, and the services nearest.
    Returns { state: "far" | "wait" | "ok", card: [{ dot, text, right }], title, report: [["h" | "p" | "a", text, link]] }: `card` is
    the short version for the screen, `report` the whole of it. `far`: the view is too high for the lots (there are too many).
  */
  function here(x, z, opts = {})
  {
    const out = { state: "ok", card: [], title: "", report: [] }, rep = out.report, setPick = (L) => { if (!opts.noPick) pickLot(L); };
    if (!opts.any && (!want || want.W > LOTS_W)) { out.state = "far"; setPick(null); return out; }
    if (!das) { if (!getDas.p) getDas(); }
    const hit = lotAt(x, z);
    if (!hit.lot && hit.wait) { out.state = "wait"; return out; }
    const over = hit.ease || [];
    if (!hit.lot)
    {
      setPick(null);
      out.title = "No lot here: a road, a waterway, or outside council's data";
      rep.push(["h", "Site report"], ["p", out.title]);
    }
    else
    {
      const { L, data } = hit.lot, [no, plan, m2, combo, adr] = L.row, [div, zi, ...flags] = data.combos[combo], [zone, prec, lp, lpp] = site.zonings[zi];
      setPick(L);
      const adrs = [];
      for (let i = 1; i + 2 < adr.length; i += 3) adrs.push([adr[i], data.streets[adr[i + 1]]].filter(Boolean).join(" ") + (site.suburbs[adr[i + 2]] ? ", " + site.suburbs[adr[i + 2]] : ""));
      const extra = adr[0] - adrs.length, zname = site.zones[zone] || "Zone not recorded", name = lotName(no, data.plans[plan]);
      const zoning = zname + (site.precincts[prec] ? ` (${site.precincts[prec]})` : "") + (site.localPlans[lp] ? `, ${site.localPlans[lp]} local plan` + (site.localPrecincts[lpp] ? ` (${site.localPrecincts[lpp]})` : "") : "");
      const of = (k) => flags.map((i) => site.overlays[i]).filter((o) => o && o.k === k), om = of("om"), lgip = of("lgip");
      out.title = name;
      out.card.push({ dot: LOT.pick, text: [adrs[0] ? adrs[0] + (adr[0] > 1 ? ` (and ${adr[0] - 1} more)` : "") : "No street address", name].join(", "), right: area(m2) });
      out.card.push({ dot: (ZONE_DOT.find(([re]) => re.test(zname)) || [0, "#D9E2EA"])[1], text: zoning, right: div ? "Division " + div : "" });
      out.card.push({ text: !om.length && !lgip.length ? "No overlays recorded" : `${om.length} planning overlay${om.length === 1 ? "" : "s"}${lgip.length ? `, ${lgip.length} infrastructure plan item${lgip.length === 1 ? "" : "s"}` : ""}` });
      rep.push(["h", "Site report: " + name]);
      if (adrs.length) rep.push(["p", `Address${adr[0] > 1 ? "es" : ""}: ${adrs.join("; ")}${extra > 0 ? ` (and ${extra} more)` : ""}`]);
      if (m2) rep.push(["p", "Area: " + area(m2)]);
      rep.push(["p", "Zone: " + zoning]);
      if (div) rep.push(["p", "Council division: " + div]);
      rep.push(["h", `Planning scheme overlays (${om.length})`]);
      for (const o of om) rep.push(["p", (o.code ? o.code + " " : "") + o.name]);
      if (!om.length) rep.push(["p", "None recorded"]);
      if (lgip.length) { rep.push(["h", `Local Government Infrastructure Plan (${lgip.length})`]); for (const o of lgip) rep.push(["p", (o.code ? o.code + " " : "") + o.name]); }
    }
    if (over.length)
    {
      out.card.push({ dot: LOT.ease, text: "Easement " + over[0].row[0] + (over.length > 1 ? ` (and ${over.length - 1} more)` : ""), right: area(over[0].row[1]) });
      rep.push(["h", "Easements over this spot"]);
      for (const e of over) rep.push(["p", "Easement " + e.row[0] + (e.row[1] ? ", " + area(e.row[1]) : "")]);
    }
    // the applications council is assessing on this lot or within 80 m
    if (das)
    {
      const mine = hit.lot ? lotName(hit.lot.L.row[0], hit.lot.data.plans[hit.lot.L.row[1]]) : "", near = [];
      for (const q of das) { const d = Math.hypot(q.x - x, q.z - z), on = !!mine && (q.lp || []).includes(mine); if (on || d <= 80) near.push([on ? -1 : d, q]); }
      near.sort((a, b) => a[0] - b[0]);
      const far = (d) => (d < 0 ? "this lot" : Math.round(d) + " m");
      if (near.length) out.card.push({ dot: KEY.a, text: `${near[0][1].n} ${near[0][1].t}${near.length > 1 ? ` (and ${near.length - 1} more)` : ""}`, right: far(near[0][0]) });
      rep.push(["h", `Applications council is assessing (${near.length} on this lot or within 80 m)`]);
      for (const [d, q] of near.slice(0, 8)) rep.push(["a", `${q.n} ${q.t}: ${q.d}. Status: ${q.s}.${q.l ? " Lodged " + day(q.l) + "." : ""}${q.due ? " Decision due " + day(q.due) + "." : ""}${q.a ? " At " + q.a + "." : ""} (${far(d)})`, q.u]);
      if (!near.length) rep.push(["p", "None"]);
    }
    // the services nearest, where any are showing
    const svc = nearest(x, z);
    if (svc.length) { rep.push(["h", "Services within 40 m"]); for (const n of svc.slice(0, 12)) rep.push(["p", n.text]); }
    return out;
  }
  /** The same for any spot (Tap to view), once its lots tile and the applications have come. */
  async function report(x, z)
  {
    await getSite();
    if (!site) return null;
    const at = Math.floor(x / T()) + "_" + Math.floor(z / T());
    await Promise.all([lotTile(at, new Set(site.tiles)) || tiles.get("l/" + at)?.p, das ? null : (getDas.p || getDas())]);
    for (let i = 0; i < 40 && tiles.get("l/" + at)?.loading; i++) await new Promise((r) => setTimeout(r, 100));
    return here(x, z, { any: true, noPick: true });
  }
  function getDas()
  {
    getDas.p = get("da.json").then((d) => { das = d.da || []; changed(); }).catch(() => { getDas.p = null; });
    return getDas.p;
  }
  // the lot What's here names: drawn again in Wattle Yellow when it changes
  function pickLot(L)
  {
    if ((L || null) === picked) return;
    picked = L || null;
    if (on.has("l") && win) { win = { ...win }; schedule(60); }
  }
  /** What the report is from, and how old. */
  const sources = () => !site ? "" : `Logan City Council's published map data: the Property Report as at ${day(site.asAt.lots)}, Easements as at ${day(site.asAt.ease)}, applications being assessed as at ${day(site.asAt.da)}. Not endorsed by Logan City Council. Never dig or design from it.`;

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
    THEMES, KEY, on, set, update, nearest, here, sources, lotsAt: () => !!want && want.W <= LOTS_W, clearPick: () => pickLot(null), report,
    get busy() { return loading > 0; },
    dispose() { dead = true; view.setLines(null); }
  };
}
