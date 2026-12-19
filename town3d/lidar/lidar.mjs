// Explore's LiDAR for Moorooka and Inverloch: a 600 m square of LiDAR ground where you are, drawn as points in place of the model,
// the rest of the town round it (town3d/lidar/README.md). Ash, 12 December 2026: "check if moorooka and inverloch models already have
// lidar or not. I want the lidar to work like it does in logan". It is Logan's (town3d/logan/eo/eo.mjs, "LiDAR in 3D, a small block
// where you are"), for two more sources:
// - qld, Moorooka: Queensland's elevation service, the same as Logan's. Every 1 m survey over the square (Brisbane 2009, 2014, 2019),
//   coloured by Queensland's latest aerial photo, by height, or by how far the ground has changed since the first survey.
// - vic, Inverloch: Victoria's 1 m LiDAR ground and its aerial photos aren't open (Vicmap's are licensed), so it's Geoscience
//   Australia's 5 m LiDAR ground model (made from the LiDAR surveys of 2001 to 2015), read as a 5 m grid and drawn a point a metre on
//   a smooth curve through the heights round it, coloured by height (to start) or by Inverloch's latest Sentinel-2 satellite picture
//   (10 m, Copernicus, the one its Satellite button lays on the ground). One survey, so no Survey slider and no Change.
// What it costs is Logan's: one download of heights (Moorooka's 1.4 MB, Inverloch's 66 kB) and a 768 px photo (Inverloch: its
// satellite picture, from this site), about 10 MB held, and 360,000 points built 60 rows a frame (Inverloch's: 90,000, a point every
// 2 m, 40 rows a frame, with a spinner while it loads: see SOURCES.vic). Nothing is fetched until the LiDAR
// button (app.html, #bsLidBtn) or the list asks. The model draws the points and cuts itself away inside the square: setPoints and
// setCut, from tools/lidar/model_lidar.py. No touch or pointer listeners: the card's buttons are clicks (the sticks, CLAUDE.md).
const SIDE = 600, PX = 768;
const QLD = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/";
const canvasOf = (im, crop, px) => { const cv = document.createElement("canvas"); cv.width = cv.height = px; const c2 = cv.getContext("2d", { willReadFrequently: true });
  c2.drawImage(im, ...crop, 0, 0, px, px); const d = c2.getImageData(0, 0, px, px).data; im.src = ""; return { px, d }; };
const RAMP = [[0, [38, 115, 77]], [0.3, [120, 170, 90]], [0.55, [222, 206, 128]], [0.8, [176, 124, 82]], [1, [245, 242, 235]]];
const fetchJson = (url, ms = 30000) => fetch(url, { signal: AbortSignal.timeout?.(ms) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const fetchBuf = (url, ms = 60000) => fetch(url, { signal: AbortSignal.timeout?.(ms) }).then(r => { if (!r.ok) throw new Error("LiDAR " + r.status); return r.arrayBuffer(); });
const clean = h => { for (let i = 0; i < h.length; i++) if (!(h[i] > -50 && h[i] < 2000)) h[i] = NaN; return h; };  // (no data: NaN)

// one float per pixel from an uncompressed TIFF (the shape Geoscience Australia's coverage service sends), tiled or in strips
export function readTiff(buf) {
  const v = new DataView(buf), le = v.getUint16(0) === 0x4949, u16 = o => v.getUint16(o, le), u32 = o => v.getUint32(o, le);
  if (u16(2) !== 42) throw new Error("The heights aren't a TIFF");
  const ifd = u32(4), n = u16(ifd), tags = {}, size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8 };
  for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12, tag = u16(e), type = u16(e + 2), count = u32(e + 4);
    if (type !== 1 && type !== 3 && type !== 4) continue; const at = count * size[type] <= 4 ? e + 8 : u32(e + 8), vals = [];
    for (let k = 0; k < count; k++) vals.push(type === 3 ? u16(at + k * 2) : type === 1 ? v.getUint8(at + k) : u32(at + k * 4)); tags[tag] = vals; }
  const W = tags[256]?.[0], H = tags[257]?.[0];
  if (!W || !H) throw new Error("The heights have no size");
  if ((tags[259]?.[0] ?? 1) !== 1) throw new Error("The heights came compressed");
  if ((tags[258]?.[0] ?? 32) !== 32 || (tags[339]?.[0] ?? 3) !== 3 || (tags[277]?.[0] ?? 1) !== 1) throw new Error("The heights aren't one 32-bit float a pixel");
  const h = new Float32Array(W * H).fill(NaN);
  const put = (off, x0, y0, w, rows, rowW) => { for (let y = 0; y < rows && y0 + y < H; y++) for (let x = 0; x < w && x0 + x < W; x++) h[(y0 + y) * W + x0 + x] = v.getFloat32(off + (y * rowW + x) * 4, le); };
  if (tags[322] && tags[324]) { const tw = tags[322][0], th = tags[323][0], across = Math.ceil(W / tw); tags[324].forEach((o, k) => put(o, (k % across) * tw, Math.floor(k / across) * th, tw, th, tw)); }
  else if (tags[273]) { const rps = tags[278]?.[0] ?? H; tags[273].forEach((o, k) => put(o, 0, k * rps, W, rps, W)); }
  else throw new Error("The heights have no pixels");
  return { W, H, h };
}

// a W x H grid of heights over a box made into n x n: a smooth curve through the heights round each point (Catmull-Rom, across then
// down), so the hill shading has no 5 m steps in it; beside a gap, a straight line, and in one, the nearest height (or none)
export function finer(g, n) {
  const { W, H, h } = g, mid = new Float32Array(H * n), out = new Float32Array(n * n);
  const one = (get, size, f) => { const i1 = Math.floor(f), t = f - i1, i2 = Math.min(size - 1, i1 + 1), p1 = get(i1), p2 = get(i2);
    if (p1 !== p1 || p2 !== p2) return t < 0.5 ? p1 : p2;
    let p0 = get(Math.max(0, i1 - 1)), p3 = get(Math.min(size - 1, i1 + 2)); if (p0 !== p0) p0 = 2 * p1 - p2; if (p3 !== p3) p3 = 2 * p2 - p1;
    return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); };
  const at = (k, size) => Math.min(size - 1, Math.max(0, (k + 0.5) * size / n - 0.5));
  for (let y = 0; y < H; y++) for (let i = 0; i < n; i++) mid[y * n + i] = one(x => h[y * W + x], W, at(i, W));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out[j * n + i] = one(y => mid[y * n + i], H, at(j, H));
  return out;
}

// where the heights and the photo come from: which surveys cover a square (newest last), one survey's heights (n x n, NaN where it has
// none) and the photo's pixels over it. Each box is { lat, lon, bb: [west, south, east, north] } in degrees
const SOURCES = {
  qld: {
    what: "1 m LiDAR ground",
    blurb: `Queensland's 1 m LiDAR ground, a ${SIDE} m square where you are, in place of the model, live: every survey since 2009, coloured by the latest aerial photo, by height or by change`,
    credit: "LiDAR and aerial photo: © State of Queensland",
    n: 600, rows: 60,  // (a point a metre, 360,000, built 60 rows a frame)
    // on a phone, lighter: a point every 2 m (90,000, built 40 rows a frame), its heights asked for 300 across (360 kB, not 1.4 MB), a
    // 384 px photo (not 768) and the spinner while it loads, as Inverloch's. Ash, 18 December 2026: "Lidar is crashing moorooka on phone"
    // (since the 14 December revert of Moorooka's phone memory savings the town holds more, and a metre a point tipped it over)
    phone: { n: 300, rows: 40, px: 384, spin: true },
    async surveys(B) {
      // (the service's samples at nine spots over the square, about 15 kB: its catalogue sends every survey's outline, 2.7 MB)
      const [w, s, e, n] = B.bb, spots = []; for (const fy of [0.02, 0.5, 0.98]) for (const fx of [0.02, 0.5, 0.98]) spots.push([w + (e - w) * fx, s + (n - s) * fy]);
      const q = new URL(QLD + "Elevation/DEM_TimeSeries_AllUsers/ImageServer/getSamples"); q.search = new URLSearchParams({ geometry: JSON.stringify({ points: spots, spatialReference: { wkid: 4326 } }),
        geometryType: "esriGeometryMultipoint", returnFirstValueOnly: "false", outFields: "objectid,name,year,res_value", f: "json" });
      const r = await fetchJson(q), by = new Map(), seen = new Set();
      for (const sm of r.samples || []) { const f = sm.attributes || {}, id = +(f.objectid ?? sm.rasterId); if (!id || seen.has(id)) continue; seen.add(id);
        if (!(f.year > 2005) || !(f.res_value <= 2)) continue; if (!by.has(f.year)) by.set(f.year, []); by.get(f.year).push(id); }
      return [...by.keys()].sort((p, q2) => p - q2).map(y => ({ year: y, label: String(y), ids: by.get(y) })); },
    // (asked for in Web Mercator: in degrees the service keeps its pixels square and widens the square north and south)
    async heights(B, y, N) { const u = new URL(QLD + "Elevation/DEM_TimeSeries_AllUsers/ImageServer/exportImage");
      u.search = new URLSearchParams({ bbox: B.bb.join(","), bboxSR: "4326", imageSR: "3857", size: `${N},${N}`, format: "bsq", pixelType: "F32", noData: "-9999",
        interpolation: "RSP_BilinearInterpolation", f: "image", mosaicRule: JSON.stringify({ mosaicMethod: "esriMosaicLockRaster", lockRasterIds: y.ids }) });
      return clean(new Float32Array((await fetchBuf(u)).slice(0, N * N * 4))); },  // (after the heights comes a mask: not needed)
    photo: "Photo",
    async pixels(B, opts, load, px = PX) { const u = new URL(QLD + "Basemaps/LatestStateProgram_AllUsers/ImageServer/exportImage");
      u.search = new URLSearchParams({ bbox: B.bb.join(","), bboxSR: "4326", imageSR: "3857", size: `${px},${px}`, format: "jpg", f: "image" });
      return canvasOf(await load(u.href), [0, 0, px, px], px); },
  },
  vic: {
    what: "5 m LiDAR ground",
    blurb: `Geoscience Australia's 5 m LiDAR ground, a ${SIDE} m square where you are, in place of the model, live: coloured by height or by the satellite picture`,
    credit: "LiDAR ground: Geoscience Australia's 5 m DEM from LiDAR, CC BY 4.0",
    col: "height", photo: "Satellite",
    // a point every 2 m, 90,000, built 40 rows a frame, where it was a point a metre, 360,000, 60 rows a frame (Ash, 12 December 2026: "In
    // Inverloch lidar is too laggy. Leave how it is in the other towns but in Inverloch consider other options including a loading spinner
    // if lidar is pressed"). Its ground is a 5 m grid, so a point every 2 m still draws it finer than it was measured; and spin: the card
    // and the button spin while it loads (eo.mjs and app.html)
    n: 300, rows: 40, spin: true,
    async surveys() { return [{ year: 0, label: "5 m", ids: [] }]; },
    // (its 5 m grid over the square, from the coverage service in degrees, GDA94: 120 x 120 floats, 66 kB, then a point a metre)
    async heights(B, y, N) { const [w, s, e, n] = B.bb, cells = Math.round(SIDE / 5), u = new URL("https://services.ga.gov.au/gis/services/DEM_LiDAR_5m_2025/MapServer/WCSServer");
      u.search = new URLSearchParams({ service: "WCS", version: "1.0.0", request: "GetCoverage", coverage: "1", crs: "EPSG:4283", bbox: [w, s, e, n].map(d => d.toFixed(7)).join(","),
        width: String(cells), height: String(cells), format: "GeoTIFF" });
      const g = readTiff(await fetchBuf(u)); clean(g.h); return finer(g, N); },
    // (the town's own satellite picture, opts.sat: { url, bb } in degrees, as its Satellite button lays it on the ground; the square cut
    // from it, 10 m pixels made 256 across)
    async pixels(B, opts, load) { const sat = opts.sat; if (!sat) return null; const im = await load(sat.url), [W0, S0, E0, N0] = sat.bb, [w, s, e, n] = B.bb;
      const iw = im.naturalWidth, ih = im.naturalHeight; return canvasOf(im, [(w - W0) / (E0 - W0) * iw, (N0 - n) / (N0 - S0) * ih, (e - w) / (E0 - W0) * iw, (n - s) / (N0 - S0) * ih], 256); },
  },
};

// ctx: { m, T, ground, toast, esc, touch, card }, the model and Explore's card under the top buttons. host: { here() -> [x, z] where
// you stand or look, changed() when what's on changes (the card shows or hides) }. src: "qld" or "vic"; at: [lat, lon] near the town;
// yScale: how many times taller than life the model stands its ground (Inverloch's model draws heights 1.5 times: Mn in its bundle);
// sat: a town's own satellite picture to colour by ({ url, bb, credit }: Inverloch's)
export function create(ctx, host, opts) {
  const { src, at, yScale = 1 } = opts, { m, toast, esc, touch, card } = ctx, S0 = SOURCES[src];
  if (!S0) throw new Error("No LiDAR source " + src);
  const S = touch && S0.phone ? { ...S0, ...S0.phone } : S0;  // (a source's lighter settings on a phone: SOURCES.qld.phone)
  const N = S.n, ROWS = S.rows;  // (points a side, and rows built a frame)
  // the model's x, z and latitude, longitude: fromLatLon is a straight scale, so two points give it both ways (asked once the model
  // has its map: before then it answers 0, 0)
  const [la0, lo0] = at; let K = null;
  const geo = () => { if (K) return K; const a = m.fromLatLon(la0, lo0), b = m.fromLatLon(la0 + 0.1, lo0 + 0.1), kx = (b[0] - a[0]) / 0.1, kz = (b[1] - a[1]) / 0.1;
    if (!(Math.abs(kx) > 1000 && Math.abs(kz) > 1000)) throw new Error("The model can't place a latitude yet"); return K = { x0: a[0], z0: a[1], kx, kz }; };
  const toLL = (x, z) => { const g = geo(); return [la0 + (z - g.z0) / g.kz, lo0 + (x - g.x0) / g.kx]; };
  const xOf = lon => { const g = geo(); return g.x0 + (lon - lo0) * g.kx; }, zOf = lat => { const g = geo(); return g.z0 + (lat - la0) * g.kz; };
  const credit = S.credit + (opts.sat?.credit ? ". Satellite: " + opts.sat.credit : "");
  const LID = { on: false, view: "lidar", col: S.col || "photo", years: [], yi: 0, box: null, centre: null, grids: new Map(), photo: null, note: "", away: false, run: 0, pts: null, cut: null, loading: false, more: false };
  let dead = false, cutOn = false, cutT = 0, frameT = 0, walkWas = document.body.classList.contains("bswalk");
  const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
  const panel = document.createElement("div"); panel.className = "bs-lid-dock"; panel.hidden = true;
  { const eo = card.querySelector(":scope > .bs-eo-dock"); if (eo) eo.after(panel); else card.prepend(panel); }  // (under a satellite layer's own part)

  // ---- the square: in Web Mercator, which the heights and the photo are asked for in (there a degree of latitude is 1/cos(lat) times
  // a degree of longitude) ----
  const boxAt = (x, z) => { const [lat, lon] = toLL(x, z), half = SIDE / 2, c = Math.cos(lat * Math.PI / 180), dLon = half / (111320 * c), dLat = dLon * c;
    return { lat, lon, bb: [lon - dLon, lat - dLat, lon + dLon, lat + dLat] }; };
  const load = src2 => new Promise((ok, fail) => { const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); im.onerror = () => fail(new Error("Couldn't load the photo")); im.src = src2; });
  const ramp = v => { if (v <= RAMP[0][0]) return RAMP[0][1]; for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) {
    const [a0, c0] = RAMP[i - 1], [a1, c1] = RAMP[i], t = (v - a0) / (a1 - a0); return [0, 1, 2].map(j => c0[j] + (c1[j] - c0[j]) * t); } return RAMP[RAMP.length - 1][1]; };
  const note = t => { LID.note = t; const el = panel.querySelector("[data-lid-note]"); if (el) el.textContent = t; else dock(); };

  // ---- the card's LiDAR part (on a phone, walking, one row, and Options opens the rest) ----
  const x = (what, label) => `<button type="button" class="bs-lid-x" data-lid="${what}" aria-label="${esc(label)}" title="${esc(label)}">×</button>`;
  const html = () => { if (!LID.on) return ""; const n = LID.years.length, y = LID.years[LID.yi], more = !touch || LID.more, years = n > 1;
    return `<section><div class="bs-lid-row">${S.spin && LID.loading ? `<i class="bs-lid-spin" role="img" aria-label="Loading"></i>` : "<i>∴</i>"}<b>LiDAR</b><span data-lid-note>${esc(LID.note)}</span>`
      + (touch ? `<button type="button" class="bs-lid-btn" data-lid="more" aria-expanded="${more}">${more ? "Less" : "Options"}</button>` : "") + `${x("off", "Turn LiDAR off")}</div>`
      + (!more ? "" : (years ? `<label class="bs-lid-year"><span>Survey</span><b data-lid-year>${y ? esc(y.label) : ""}</b><input type="range" data-lid-years min="0" max="${n - 1}" step="1" value="${LID.yi}" aria-label="LiDAR survey year" aria-valuetext="${y ? esc(y.label) : ""}"></label>`
          + `<small class="bs-lid-ends"><span>${esc(LID.years[0].label)}</span><span>${esc(LID.years[n - 1].label)}</span></small>` : "")
        // (Height and Δ each on or off, one at a time, the photo's colours when both are off; no Model and LiDAR switch: Ash, 12 December 2026,
        // as Logan's)
        + `<div class="bs-lid-seg" role="group" aria-label="Colour the points by"><button type="button" data-lid="height" aria-pressed="${LID.col === "height"}" title="Colour by height">Height</button>`
        + (years ? `<button type="button" data-lid="change" aria-pressed="${LID.col === "change"}" aria-label="Δ height: how far the ground has moved since the first survey" title="Δ height: how far the ground has moved since the first survey">Δ height</button>` : "") + `</div>`
        + (LID.col === "change" && years && LID.yi === 0 ? `<small class="bs-lid-ends"><span>${esc(LID.years[0].label)} is the first survey: slide to a later one to see what's changed since</span></small>` : "")
        + (LID.col === "change" && years && LID.yi > 0 ? `<i class="bs-lid-bar"></i><small class="bs-lid-ends"><span>lower</span><span>since ${esc(LID.years[0].label)}</span><span>higher</span></small>` : ""))
      + (more ? `<small class="bs-lid-credit">${esc(credit)}. A guide only.</small>` : "")
      + (LID.away ? `<button type="button" class="bs-lid-go" data-lid="reload">Load the LiDAR here</button>` : "") + `</section>`; };
  // drawn again when what's on changes (not while the slider is held: its own label follows it)
  const dock = () => { if (dead) return; const h = html(); panel.hidden = !h; if (panel.dataset.html !== h) { panel.dataset.html = h; panel.innerHTML = h; } host.changed?.(); };
  panel.onclick = e => { const bt = e.target.closest("[data-lid]"); if (!bt) return; const id = bt.dataset.lid;
    if (id === "off") lidarOff();
    else if (id === "model" || id === "points") { LID.view = id === "model" ? "model" : "lidar"; show(); dock(); }
    else if (id === "height" || id === "change") { LID.col = LID.col === id ? "photo" : id; dock(); paint(); }  // (on, or off to the photo; one turns the other off)
    else if (id === "reload") { const [hx, hz] = host.here(); lidarLoad(hx, hz); }
    else if (id === "more") { LID.more = !(!touch || LID.more); dock(); panel.querySelector('[data-lid="more"]')?.focus({ preventScroll: true }); }
    host.changed?.(); };
  panel.oninput = e => { const el = e.target; if (el.matches("[data-lid-years]")) { const y = LID.years[+el.value], t = panel.querySelector("[data-lid-year]"); if (t && y) t.textContent = y.label; } };
  // (coloured by the photo every survey looks the same, the photo being one picture, so moving the survey slider colours the points by
  // Change, as Logan's does: Ash, 12 December 2026, "the suvey dragger doesn't appear to be doing anything")
  panel.onchange = e => { const el = e.target; if (el.matches("[data-lid-years]")) { LID.yi = +el.value; if (LID.col === "photo" && LID.years.length > 1) { LID.col = "change"; dock(); } year(); } };

  // ---- on, off, and a square fetched ----
  const lidarOn = (hx, hz) => { if (typeof m.setPoints !== "function") { toast("The LiDAR needs the newest town: reload the page."); return; }
    LID.on = true; LID.view = "lidar"; dock(); lidarLoad(hx, hz); };
  const lidarOff = () => { LID.run++; LID.on = false; LID.loading = false; LID.grids.clear(); LID.photo = null; LID.pts = null; LID.box = null; LID.years = []; LID.away = false; LID.note = ""; LID.cut = null;
    m.setPoints?.(null); if (cutOn) { m.setCut?.(null); cutOn = false; } dock(); };
  const lidarLoad = async (hx, hz) => {
    const run = ++LID.run; LID.centre = [hx, hz]; LID.away = false; LID.grids.clear(); LID.photo = null; LID.loading = true; LID.years = []; LID.note = "Finding the surveys here…"; dock();
    try { const B = LID.box = boxAt(hx, hz), years = await S.surveys(B); if (run !== LID.run) return; LID.years = years; LID.yi = years.length - 1;
      if (!years.length) { LID.loading = false; LID.pts = null; show(); LID.note = "No LiDAR survey covers here"; dock(); return; }
      note(`Reading ${years[LID.yi].label}…`);
      const [h] = await Promise.all([S.heights(B, years[LID.yi], N), LID.col === "photo" ? photo(run).catch(e => { console.warn("LiDAR: the photo", e); return null; }) : null]);
      if (run !== LID.run) return; LID.grids.set(years[LID.yi].year, h); dock(); paint(); }
    catch (e) { if (run !== LID.run) return; LID.loading = false; console.warn("LiDAR:", e); LID.note = "The elevation service didn't answer"; dock(); toast("The LiDAR couldn't load. Check your connection and try again."); } };
  // one survey's heights (kept: the one shown and the first, which Change needs)
  const grid = async (yi, run) => { const y = LID.years[yi]; if (!y) return null; if (LID.grids.has(y.year)) return LID.grids.get(y.year);
    const h = await S.heights(LID.box, y, N); if (run !== LID.run) return null;
    for (const k of [...LID.grids.keys()]) if (k !== LID.years[0].year && k !== y.year && k !== LID.years[LID.yi]?.year) LID.grids.delete(k);
    LID.grids.set(y.year, h); return h; };
  // the photo over the square, as pixels
  const photo = async run => { if (LID.photo) return LID.photo; const P = await S.pixels(LID.box, opts, load, S.px); if (run !== LID.run) return null; LID.photo = P; return P; };
  const year = async () => { const run = LID.run; note(`Reading ${LID.years[LID.yi].label}…`);
    try { await grid(LID.yi, run); if (LID.col === "change") await grid(0, run); if (run === LID.run) paint(); }
    catch (e) { console.warn("LiDAR:", e); if (run === LID.run) note("That survey couldn't load"); } };

  // ---- the points: one a metre over the square, at the model's x, z for its latitude and longitude, coloured by the photo, by height
  // (with hill shading, light from the north-west) or by change; built ROWS rows a frame so the game doesn't stop ----
  const paint = async () => { const run = LID.run, y = LID.years[LID.yi]; if (!y || !LID.box) return;
    const h = LID.grids.get(y.year); if (!h) { await year(); return; }
    let h0 = null; if (LID.col === "change" && LID.years.length > 1) { h0 = LID.grids.get(LID.years[0].year);
      if (!h0) { note(`Reading ${LID.years[0].label}…`); h0 = await grid(0, run).catch(() => null); if (run !== LID.run) return; } if (!h0) { LID.col = "photo"; note("That survey couldn't load"); } }
    if (LID.col === "change" && !h0) LID.col = "photo";
    if (LID.col === "photo" && !LID.photo) await photo(run).catch(() => null); if (run !== LID.run) return;
    const [lon0, lat0, lon1, lat1] = LID.box.bb, [ox, oz] = LID.centre, P = LID.photo;
    let lo = Infinity, hi = -Infinity, n = 0; const vals = [];
    for (let i = 0; i < h.length; i += 97) if (h[i] === h[i]) vals.push(h[i]); vals.sort((p, q) => p - q);
    if (vals.length) { lo = vals[Math.floor(vals.length * 0.02)]; hi = vals[Math.floor(vals.length * 0.98)]; }
    for (let i = 0; i < h.length; i++) if (h[i] === h[i]) n++;
    if (!n) { LID.loading = false; LID.pts = null; show(); LID.note = `${y.label} doesn't cover this square`; dock(); return; }
    const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3), dx = (lon1 - lon0) / N, dy = (lat1 - lat0) / N, spacing = SIDE / N;
    const xs = new Float32Array(N); for (let i = 0; i < N; i++) xs[i] = xOf(lon0 + (i + 0.5) * dx) - ox;
    // heights as the model draws them: yScale times, and moved up or down by the middle of the gaps between the two over the square
    // (400 spots), so the points meet the town round them (Moorooka's model's ground is within half a metre of the survey)
    const sc = yScale; let lift = 0;
    { const gap = [], fit = []; for (let j = 15; j < N; j += 30) { const zj = zOf(lat1 - (j + 0.5) * dy); for (let i = 15; i < N; i += 30) { const v = h[j * N + i]; if (v !== v) continue;
        const g = m.groundAt?.(xs[i] + ox, zj); if (typeof g === "number" && g === g) { gap.push(g - sc * v); fit.push([v, g]); } } }
      if (gap.length > 20) { gap.sort((p, q) => p - q); lift = gap[gap.length >> 1]; if (!(Math.abs(lift) < 30)) lift = 0;
        // (and a warning if the model's ground rises faster or slower than yScale says: a model built with another exaggeration)
        const mv = fit.reduce((t, f) => t + f[0], 0) / fit.length, mg = fit.reduce((t, f) => t + f[1], 0) / fit.length;
        let sxx = 0, sxy = 0; for (const [v, g] of fit) { sxx += (v - mv) ** 2; sxy += (v - mv) * (g - mg); }
        if (sxx / fit.length > 16 && Math.abs(sxy / sxx - sc) > 0.15 * sc) console.warn(`LiDAR: the model's ground rises ${(sxy / sxx).toFixed(2)} m a metre of the survey here, not ${sc}`); } }
    const yOf = v => sc * v + lift, oy = Math.round(yOf((lo + hi) / 2));
    let k = 0;
    for (let j = 0; j < N; j++) { if (j && j % ROWS === 0) { await new Promise(r => requestAnimationFrame(() => r())); if (run !== LID.run) return; }
      const z = zOf(lat1 - (j + 0.5) * dy), py = P ? Math.min(P.px - 1, Math.floor((j + 0.5) / N * P.px)) : 0;
      for (let i = 0; i < N; i++) { const v = h[j * N + i]; if (v !== v) continue;
        pos[k * 3] = xs[i]; pos[k * 3 + 1] = yOf(v) - oy; pos[k * 3 + 2] = z - oz;
        const e = i + 1 < N ? h[j * N + i + 1] : v, s = j + 1 < N ? h[(j + 1) * N + i] : v, gx = (e === e ? e - v : 0) / spacing, gz = (s === s ? s - v : 0) / spacing;
        const shade = Math.max(0.45, Math.min(1.2, 0.9 + (gx + gz) * 0.9));
        let r, g, bl;
        if (LID.col === "photo" && P) { const q = (py * P.px + Math.min(P.px - 1, Math.floor((i + 0.5) / N * P.px))) * 4; r = P.d[q]; g = P.d[q + 1]; bl = P.d[q + 2]; }
        else if (LID.col === "change" && h0) { const w = h0[j * N + i], d = w === w ? v - w : NaN;
          if (d !== d) { r = g = bl = 150; } else { const t = Math.max(-1, Math.min(1, d / 2)), s2 = Math.abs(t); if (Math.abs(d) < 0.3) { r = g = bl = 205; } else if (t < 0) { r = 215; g = 205 - 160 * s2; bl = 200 - 170 * s2; } else { r = 205 - 160 * s2; g = 210 - 70 * s2; bl = 215; } }
          r *= shade; g *= shade; bl *= shade; }
        else { const c = ramp((v - lo) / Math.max(1, hi - lo)); r = c[0] * shade; g = c[1] * shade; bl = c[2] * shade; }
        col[k * 3] = Math.max(0, Math.min(255, r)); col[k * 3 + 1] = Math.max(0, Math.min(255, g)); col[k * 3 + 2] = Math.max(0, Math.min(255, bl)); k++; } }
    LID.pts = { pos, col, origin: [ox, oy, oz], size: spacing * 1.15 }; LID.painted = (LID.painted || 0) + 1; LID.lift = +lift.toFixed(2);
    { let y0 = Infinity, y1 = -Infinity; for (let i = 1; i < pos.length; i += 3) { if (pos[i] < y0) y0 = pos[i]; if (pos[i] > y1) y1 = pos[i]; }
      const xa = xOf(lon0), xb = xOf(lon1), za = zOf(lat0), zb = zOf(lat1);
      LID.cut = [Math.min(xa, xb), oy + y0 - 40, Math.min(za, zb), Math.max(xa, xb), oy + y1 + 400, Math.max(za, zb)]; }
    const share = Math.round(n / (N * N) * 100);
    note(`${y.label}, ${SIDE} m square${share < 95 ? `, ${share}% covered` : ""}`); show(); dock(); };
  // the LiDAR in place of the model: the model cut away inside the square (the ground, roads, buildings, trees, parked cars), not you,
  // the cars you drive, the other players or the sky
  const planes = () => { const c = LID.cut; return c && [[-1, 0, 0, c[0]], [1, 0, 0, -c[3]], [0, -1, 0, c[1]], [0, 1, 0, -c[4]], [0, 0, -1, c[2]], [0, 0, 1, -c[5]]]; };
  const show = () => { if (LID.pts) LID.loading = false;
    if (!LID.on || !LID.pts || LID.view !== "lidar") { m.setPoints?.(null); if (cutOn) { m.setCut?.(null); cutOn = false; } return; }
    m.setPoints?.(LID.pts); const pl = planes(); if (pl && m.setCut) { m.setCut(pl); cutOn = true; cutT = performance.now(); } };
  // each frame (from Services or What's here): the cut given to parts added since, and once you've gone well away from the square, the
  // offer to load it where you are
  const frame = () => { if (!LID.on || !LID.centre || dead) return; const now = performance.now(); if (now - frameT < 500) return; frameT = now;
    // (on a phone, going into Explore folds the card's options away, so they don't cover the view while you walk: Explore marks the page
    // bswalk. Opened again while walking, they stay open)
    const walk = document.body.classList.contains("bswalk"); if (walk !== walkWas) { walkWas = walk; if (walk && touch && LID.more) { LID.more = false; dock(); } }
    if (cutOn && now - cutT > 2000) { cutT = now; const pl = planes(); if (pl) m.setCut?.(pl); }
    const [hx, hz] = host.here(), away = Math.hypot(hx - LID.centre[0], hz - LID.centre[1]) > SIDE * 0.4; if (away !== LID.away) { LID.away = away; dock(); } };

  dock();
  return {
    frame,
    active: () => LID.on,
    // the list's item (Inverloch's Satellite list), and what it does
    menu: () => `<button type="button" role="menuitemcheckbox" aria-checked="${LID.on}" data-eo="lidar"><i class="q">∴</i>LiDAR here<small>${esc(S.blurb)}</small></button>`,
    toggle: () => { if (LID.on) lidarOff(); else { const [hx, hz] = host.here(); lidarOn(hx, hz); } return LID.on; },
    credit,
    // the LiDAR button (app.html, #bsLidBtn): the square where you are; again where you are once you've gone from it; off when you're on it
    here: () => { const [hx, hz] = host.here();
      if (!LID.on) lidarOn(hx, hz); else if (!LID.centre || Math.hypot(hx - LID.centre[0], hz - LID.centre[1]) > SIDE * 0.4) { LID.away = false; dock(); lidarLoad(hx, hz); } else lidarOff();
      return LID.on; },
    // where it's at, for the button: on, drawn, loading, and gone from
    state: () => { const [hx, hz] = host.here(); return { on: LID.on, shown: LID.on && !!LID.pts && !LID.loading, loading: LID.on && !!LID.loading, ready: false, fetching: false,
      away: LID.on && !!LID.centre && Math.hypot(hx - LID.centre[0], hz - LID.centre[1]) > SIDE * 0.4, what: S.what }; },
    info: () => LID.on ? { src, view: LID.view, col: LID.col, painted: LID.painted || 0, years: LID.years.map(y => y.label), year: LID.years[LID.yi]?.label, points: LID.pts ? LID.pts.pos.length / 3 : 0,
      note: LID.note, away: LID.away, centre: LID.centre, box: LID.box?.bb, cut: LID.cut, cutOn, lift: LID.lift,
      // (nine of the points where they are in the town, for checking them against the model's ground)
      sample: LID.pts ? [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(f => { const P = LID.pts, i = Math.floor(P.pos.length / 3 * f) * 3; return [0, 1, 2].map(k => +(P.pos[i + k] + P.origin[k]).toFixed(2)); }) : null } : null,
    // a different model has been swapped in (the sharper one): the points and the cut go on it
    swapped: () => { if (LID.on) show(); },
    dispose: () => { dead = true; LID.run++; if (LID.on) m.setPoints?.(null); if (cutOn) m.setCut?.(null); cutOn = false; panel.remove(); style.remove(); },
  };
}

const CSS = `
.bs-lid-dock { pointer-events: auto; margin: 0 0 4px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; min-width: 0; font-size: 0.72rem; color: #fff; }
.bs-eo-dock:not([hidden]) + .bs-lid-dock { border-top: 1px solid rgba(255,255,255,.14); padding-top: 5px; }
.bs-lid-dock section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3px; min-width: 0; }
.bs-lid-row { display: flex; align-items: center; gap: 7px; min-height: 30px; }
.bs-lid-row > i { flex: none; font-style: normal; font-weight: 800; color: #ffd36b; }
.bs-lid-row b { font-weight: 750; white-space: nowrap; }
.bs-lid-row span { min-width: 0; flex: 1; color: rgba(255,255,255,.78); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bs-lid-btn, .bs-lid-go, .bs-lid-seg button { min-height: 30px; padding: 0 10px; border: 1px solid rgba(255,255,255,.28); border-radius: 15px; background: rgba(255,255,255,.08); color: #fff; font: 650 0.7rem/1 var(--ui); cursor: pointer; white-space: nowrap; }
.bs-lid-seg button[aria-pressed="true"] { background: #ffd36b; border-color: #ffd36b; color: #1b1830; }
.bs-lid-go { justify-self: start; background: #ffd36b; border-color: #ffd36b; color: #1b1830; }
.bs-lid-seg { display: flex; gap: 4px; }
.bs-lid-seg button { flex: 1; min-width: 0; padding: 0 4px; }
.bs-lid-x { flex: none; width: 32px; height: 32px; margin: -2px -4px -2px 0; border: 0; border-radius: 50%; background: rgba(255,255,255,.14); color: #fff; font: 700 1.15rem/1 var(--ui); cursor: pointer; }
.bs-lid-x:hover, .bs-lid-btn:hover, .bs-lid-seg button:hover { background-color: rgba(255,255,255,.24); }
.bs-lid-year { display: flex; align-items: center; gap: 8px; min-width: 0; color: rgba(255,255,255,.85); }
.bs-lid-year b { flex: none; min-width: 2.6em; color: #fff; }
.bs-lid-year input[type=range] { flex: 1; width: 100%; min-width: 0; min-height: 30px; margin: 0; accent-color: #ffd36b; }
.bs-lid-bar { display: block; height: 7px; margin: 2px 0 0; border-radius: 4px; background: linear-gradient(90deg,#d7301f,#f4a582 40%,#d9d9d9 50%,#92c5de 60%,#2b8cbe); }
.bs-lid-ends { display: flex; justify-content: space-between; gap: 6px; color: rgba(255,255,255,.75); font-size: 0.66rem; }
.bs-lid-credit { color: rgba(255,255,255,.6); font-size: 0.62rem; line-height: 1.3; }
.bs-lid-row > i.bs-lid-spin { width: 14px; height: 14px; box-sizing: border-box; border: 2px solid rgba(255,211,107,.3); border-top-color: #ffd36b; border-radius: 50%; animation: bsLidSpin .8s linear infinite; }
@keyframes bsLidSpin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .bs-lid-row > i.bs-lid-spin { animation-duration: 2.4s; } }
`;
