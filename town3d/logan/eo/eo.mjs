// Explore Logan's earth observation layers and spot evidence, inside the Services list (town3d/logan/eo/README.md).
// Ash, 7 December 2026, for: "LiDAR, road imagery and satellite information can be accessed through an integrated spatial view,
// allowing staff to efficiently retrieve evidence and monitor defects, displacement, heat and moisture risks".
//
// - Four layers laid over the ground (the model's own ground shader draws them, so they sit on the terrain at any distance):
//   Satellite (Sentinel-2), Heat (Landsat surface temperature), Moisture (Sentinel-2 NDMI) and Ground change (between
//   Queensland's LiDAR surveys), each with a date slider in the list.
// - Evidence for a spot: tap the ground (Tap to inspect) or ask for where you stand or the + in the middle of the screen. It reads
//   every layer and date there, the floods, the LiDAR ground heights from every survey (live, from Queensland's elevation
//   service), the Queensland Government's aerial photos of the spot (live), and links to street-level photos.
// - The LiDAR viewer for Logan Central and Woodridge (town3d/logan/lidar/), opened in its own tab.
//
// No touch or pointer listener can cancel anything: the only ones are passive, on the page, and only while Tap to inspect is on.
// Nothing is fetched until a layer is turned on or a spot is asked about, and only one picture is held at a time.
const QLD = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/";
const DEM = QLD + "Elevation/DEM_TimeSeries_AllUsers/ImageServer";
const AERIAL = QLD + "TimeSeries/AerialOrtho_AllUsers/ImageServer";
const RAMP = {
  heat: [[0, [44, 123, 182]], [0.25, [171, 217, 233]], [0.5, [255, 255, 191]], [0.75, [253, 174, 97]], [1, [215, 25, 28]]],
  wet: [[-0.3, [140, 81, 10]], [-0.1, [223, 194, 125]], [0.1, [166, 217, 106]], [0.3, [26, 150, 65]], [0.5, [33, 102, 172]]],
};
const LAYERS = ["sat", "heat", "wet", "change"];
const BLURB = {
  sat: "Sentinel-2 satellite photo, 10 m. Slide through the dates to see what's changed",
  heat: "Landsat surface temperature on a clear day, about 30 m (100 m sensor). Red is hotter than the rest of Logan that day",
  wet: "Moisture index (NDMI) from Sentinel-2, 20 m. Brown is dry ground or stressed plants, green healthy, blue wet",
  change: "How far the ground rose or fell between Queensland's LiDAR surveys. Red lower, blue higher: earthworks, cut and fill, erosion",
};
const COLOUR = { sat: "#7fa7c9", heat: "#f46d43", wet: "#1a9641", change: "#3182bd" };

export async function create(ctx, host) {
  const { m, ground, base, toast, esc, touch, box } = ctx;
  const root = new URL("../eo/", base), town = new URL("../", base);
  const index = await fetch(new URL("eo.json", root), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("eo.json " + r.status); return r.json(); });
  const L = index.layers, [W0, S0, E0, N0] = index.bbox;
  // the model's x, z and latitude, longitude: fromLatLon is a straight scale, so two points give it both ways
  const a = m.fromLatLon(-27.7, 153.0), b = m.fromLatLon(-27.6, 153.1), kx = (b[0] - a[0]) / 0.1, kz = (b[1] - a[1]) / 0.1;
  const toLL = (x, z) => [-27.7 + (z - a[1]) / kz, 153.0 + (x - a[0]) / kx];
  const uvAt = (x, z) => { const [lat, lon] = toLL(x, z); return [(lon - W0) / (E0 - W0), (N0 - lat) / (N0 - S0)]; };
  // the LiDAR viewer's square (town3d/logan/lidar/meta.json), to offer it for a spot inside it
  const pilot = await fetch(new URL("lidar/meta.json", town)).then(r => r.json()).then(j => { const h = j.size / 2, dLat = h / 110815, dLon = h / 98577;
    return [j.centre.lon - dLon, j.centre.lat - dLat, j.centre.lon + dLon, j.centre.lat + dLat]; }).catch(() => null);
  let on = null, dead = false, busy = 0, pick = false, pickHint = null, ev = null;
  const at = Object.fromEntries(LAYERS.map(k => [k, L[k].dates.length - 1]));  // each layer's date (the latest to start)
  const show = { sat: 1, heat: 0.85, wet: 0.85, change: 0.95 };
  const day = iso => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };
  const label = (k, i = at[k]) => { const d = L[k].dates[i]; return k === "change" ? d.d : day(d.d); };
  const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);

  // ---- pictures ----
  const load = src => new Promise((ok, fail) => { const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); im.onerror = () => fail(new Error("Couldn't load " + src)); im.src = src; });
  const ramp = (stops, v) => { if (v <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) {
    const [a0, c0] = stops[i - 1], [a1, c1] = stops[i], t = (v - a0) / (a1 - a0); return [0, 1, 2].map(j => c0[j] + (c1[j] - c0[j]) * t); } return stops[stops.length - 1][1]; };
  // a data layer's grey picture made into colours, a slice at a time so a frame is never held up for long. Values, then the colour
  const valueOf = { heat: g => (g - 1) / 4, wet: g => (g - 1) / 127 - 1, change: g => (g - 128) / 10 };
  const colourOf = (k, d) => {
    if (k === "heat") { const lut = []; for (let g = 0; g < 256; g++) { const c = ramp(RAMP.heat, (valueOf.heat(g) - d.p5) / Math.max(1, d.p95 - d.p5)); lut.push([...c, g ? 225 : 0]); } return lut; }
    if (k === "wet") { const lut = []; for (let g = 0; g < 256; g++) lut.push([...ramp(RAMP.wet, valueOf.wet(g)), g ? 215 : 0]); return lut; }
    const lut = []; for (let g = 0; g < 256; g++) { const v = valueOf.change(g), s = Math.min(1, Math.abs(v) / 4), al = g ? Math.max(0, Math.min(1, (Math.abs(v) - 0.4) / 1.2)) : 0;
      lut.push(v < 0 ? [215, 48 + 60 * (1 - s), 31 + 60 * (1 - s), al * 235] : [43 + 60 * (1 - s), 140 + 40 * (1 - s), 190, al * 235]); } return lut; };
  const paint = async (k, im, d) => {
    const w = Math.min(im.naturalWidth, touch ? 2048 : 4096), h = Math.round(w * im.naturalHeight / im.naturalWidth);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c2 = cv.getContext("2d", { willReadFrequently: true });
    c2.imageSmoothingEnabled = false; c2.drawImage(im, 0, 0, w, h);
    const img = c2.getImageData(0, 0, w, h), p = img.data, lut = colourOf(k, d), n = w * h, slice = 300000;
    for (let s = 0; s < n; s += slice) { const e = Math.min(n, s + slice);
      for (let i = s; i < e; i++) { const c = lut[p[i * 4]]; p[i * 4] = c[0]; p[i * 4 + 1] = c[1]; p[i * 4 + 2] = c[2]; p[i * 4 + 3] = c[3]; }
      if (e < n) await new Promise(r => setTimeout(r, 0)); if (dead) return null; }
    c2.putImageData(img, 0, 0); return cv; };
  let shownKey = "";
  const lay = async () => {
    if (!on) { if (shownKey) { m.setOverlay?.(null); shownKey = ""; } legend(); return; }
    const k = on, d = L[k].dates[at[k]], key = k + d.file; if (key === shownKey) { m.overlayOpacity?.(show[k]); legend(); return; }
    const mine = ++busy; legend("Loading…");
    try {
      const im = await load(new URL(k === "sat" && touch && d.small ? d.small : d.file, root).href);
      const pic = k === "sat" ? im : await paint(k, im, d);
      if (dead || mine !== busy || on !== k || !pic) return;
      m.setOverlay?.(pic, { opacity: show[k], shade: k !== "sat" }); shownKey = key; legend();
    } catch (e) { if (mine === busy) { console.warn("Earth observation:", e); toast("That layer couldn't load. Check your connection and try again."); legend(); } } };

  // ---- the key, in the Services card (it shows whenever a layer is on) ----
  const key = document.createElement("div"); key.className = "bs-eo-key"; key.hidden = true; ctx.card.appendChild(key);
  const pressed = () => ctx.eoBtn?.setAttribute("aria-pressed", String(!!on || pick));
  const legend = note => { pressed(); key.hidden = !on && !pick; if (!on) { key.innerHTML = pick ? `<em>Tap the ground for its evidence</em>` : ""; return; } const k = on, d = L[k].dates[at[k]];
    const bar = k === "heat" ? `linear-gradient(90deg,${RAMP.heat.map(s => `rgb(${s[1]})`).join(",")})` : k === "wet" ? `linear-gradient(90deg,${RAMP.wet.map(s => `rgb(${s[1]})`).join(",")})`
      : k === "change" ? "linear-gradient(90deg,#d7301f,#f4a582 40%,rgba(255,255,255,.15) 50%,#92c5de 60%,#2b8cbe)" : "";
    const ends = k === "heat" ? [`${d.p5.toFixed(0)}°C`, `${d.p95.toFixed(0)}°C`] : k === "wet" ? ["dry", "wet"] : k === "change" ? ["lower", "higher"] : null;
    key.innerHTML = `<b>${esc(L[k].name)}</b> ${esc(label(k))}${k === "heat" ? ` <span>(${esc(d.sensor)}, Logan's median ${d.p50.toFixed(0)}°C)</span>` : ""}${note ? ` <span>${esc(note)}</span>` : ""}`
      + (ends ? `<i style="background:${bar}"></i><small><span>${ends[0]}</span><span>${ends[1]}</span></small>` : "")
      + (pick ? `<em>Tap the ground for its evidence</em>` : ""); };

  // ---- the list's own part ----
  // own: opened from Explore Logan's Satellite button (Ash, 7 December 2026: "make these features more prominent"), where it is the
  // whole list and inspecting a spot comes first; otherwise a part of the Services list
  const inspect = () => `<button type="button" role="menuitemcheckbox" aria-checked="${pick}" data-eo="pick" class="bs-eo-main"><i class="q">⌖</i>Tap to inspect<small>Tap any spot on the ground for its evidence: LiDAR heights, aerial photos year by year, heat, moisture, ground change and floods</small></button>`
    + `<button type="button" role="menuitem" data-eo="here"><i class="q">?</i>Evidence here<small>The same, for where you stand or the + in the middle of the screen</small></button>`;
  const menu = own => `<p class="bs-eo-hd">${own ? "Inspect a spot" : "Satellite, LiDAR and evidence"}</p>` + (own ? inspect() + `<p class="bs-eo-hd">Over the ground</p>` : "")
    + LAYERS.map(k => `<button type="button" role="menuitemcheckbox" aria-checked="${on === k}" data-eo="${k}"><i style="background:${COLOUR[k]}"></i>${esc(L[k].name)}<small>${esc(BLURB[k])}. ${L[k].dates.length} dates, ${esc(label(k, 0))} to ${esc(label(k, L[k].dates.length - 1))}</small></button>`
      + (on === k ? `<div class="bs-eo-ctl"><label>Date <b data-eo-day>${esc(label(k))}</b><input type="range" data-eo-date min="0" max="${L[k].dates.length - 1}" step="1" value="${at[k]}" aria-label="${esc(L[k].name)} date"></label>`
        + `<label>Strength<input type="range" data-eo-op min="20" max="100" step="5" value="${Math.round(show[k] * 100)}" aria-label="How strongly the layer shows"></label></div>` : "")).join("")
    + (own ? `<p class="bs-eo-hd">In 3D</p>` : inspect())
    + `<button type="button" role="menuitem" data-eo="lidar"><i class="q">∴</i>LiDAR viewer<small>Logan Central and Woodridge in 3D from Queensland's 1 m LiDAR ground models (2009, 2017, 2023), coloured by the 2022 aerial photo</small></button>`
    + `<p>${esc([L.sat.credit, L.heat.credit, L.change.credit].join(". "))}. Aerial photos and LiDAR heights in the evidence come live from the Queensland Government. A guide only, not endorsed by Logan City Council.</p>`;
  const click = id => {
    if (LAYERS.includes(id)) { on = on === id ? null : id; lay(); return true; }
    if (id === "pick") { pick = !pick; pickWatch(pick); legend(); if (pick && !on) toast("Tap the ground for its evidence."); return true; }
    if (id === "here") { const [x, z] = host.here(); open(x, z, "where you are"); return false; }
    if (id === "lidar") { const ver = document.querySelector('meta[name="an-commit"]')?.content || "";
      window.open(new URL("lidar/", town).href + (ver ? "#v=" + encodeURIComponent(ver) : ""), "_blank", "noopener"); return false; }
    return false; };
  const input = (el, done) => { if (!on) return;
    if (el.matches("[data-eo-date]")) { at[on] = +el.value; const t = el.closest(".bs-eo-ctl")?.querySelector("[data-eo-day]"); if (t) t.textContent = label(on); if (done) lay(); else legend(); }
    if (el.matches("[data-eo-op]")) { show[on] = +el.value / 100; m.overlayOpacity?.(show[on]); } };

  // ---- Tap to inspect: a short tap on the 3D view, with nothing else down. Passive, so it can never hold a thumb up ----
  let downs = new Map();
  const isView = t => t?.tagName === "CANVAS" && (t.id === "bsGl" || !!box?.contains(t));  // (Explore's own view canvas takes the touches; the model's lets them through)
  const pd = e => { if (isView(e.target)) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), n: downs.size }); else downs.delete(e.pointerId); };
  const pu = e => { const d = downs.get(e.pointerId); downs.delete(e.pointerId); if (!d || d.n || downs.size || !pick || ev) return;
    if (performance.now() - d.t > 350 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
    const g = m.pickGround?.(e.clientX, e.clientY); if (g && Number.isFinite(g.x)) open(g.x, g.z, "the spot you tapped"); };
  const pc = e => downs.delete(e.pointerId);
  const pickWatch = yes => { const o = { capture: true, passive: true };
    if (yes) { addEventListener("pointerdown", pd, o); addEventListener("pointerup", pu, o); addEventListener("pointercancel", pc, o); }
    else { removeEventListener("pointerdown", pd, o); removeEventListener("pointerup", pu, o); removeEventListener("pointercancel", pc, o); downs = new Map(); } };

  // ---- evidence for a spot ----
  const one = document.createElement("canvas"); one.width = one.height = 1; const oc = one.getContext("2d", { willReadFrequently: true }); oc.imageSmoothingEnabled = false;
  const pixel = (im, u, v) => { const x = Math.min(im.naturalWidth - 1, Math.max(0, Math.floor(u * im.naturalWidth))), y = Math.min(im.naturalHeight - 1, Math.max(0, Math.floor(v * im.naturalHeight)));
    oc.clearRect(0, 0, 1, 1); oc.drawImage(im, x, y, 1, 1, 0, 0, 1, 1); return oc.getImageData(0, 0, 1, 1).data; };
  const floods = (async () => { try { return await fetch(new URL("flood.json", town)).then(r => r.json()); } catch { return null; } });
  let floodInfo = null;
  const signed = (v, u = " m") => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2) + u;
  const words = n => n < -0.2 ? "very dry" : n < 0 ? "dry" : n < 0.2 ? "moist" : n < 0.4 ? "wet, or dense green plants" : "very wet or water";

  const open = (x, z, what) => {
    close(); const [lat, lon] = toLL(x, z), [u, v] = uvAt(x, z), inside = u >= 0 && u <= 1 && v >= 0 && v <= 1, run = {};
    const wrap = document.createElement("div"); wrap.className = "bs-flood-warn bs-eo-ev"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-label", "Evidence for this spot");
    const card = document.createElement("div"); wrap.appendChild(card); ctx.card.parentNode.appendChild(wrap);
    ev = { wrap, run, x, z, lat, lon, report: [] };
    const sec = (id, title, body) => `<section data-ev="${id}"><h3>${esc(title)}</h3><div>${body}</div></section>`;
    const ll = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    card.innerHTML = `<h2>Evidence for ${esc(what)}</h2><p class="bs-eo-sub">${esc(ll)} (latitude, longitude). Model ground ${ground(x, z).toFixed(1)} m.</p>`
      + sec("lidar", "Ground height from LiDAR", "<p>Asking Queensland's elevation service…</p>")
      + sec("aerial", "Aerial photos of this spot", "<p>Asking the Queensland Government for its aerial photos here…</p>")
      + sec("space", "From space", inside ? "<p>Reading the satellite layers…</p>" : "<p>Outside the satellite layers' box.</p>")
      + sec("flood", "Floods", "<p>Reading the flood layers…</p>")
      + sec("street", "Street-level photos", `<p><a href="https://www.mapillary.com/app/?lat=${lat.toFixed(6)}&lng=${lon.toFixed(6)}&z=18" target="_blank" rel="noopener">Mapillary</a> (free, crowd-sourced; patchy in Logan) · `
        + `<a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(6)},${lon.toFixed(6)}" target="_blank" rel="noopener">Google Street View</a></p>`)
      + sec("view", "LiDAR viewer", lidarLink(lat, lon))
      + `<p class="bs-eo-sub">A guide only, from open data: not surveyed, not complete and not endorsed by Logan City Council. Check anything you rely on with its source.</p>`
      + `<div class="bs-flood-warn-go"><button type="button" data-ev-copy>Copy this evidence</button><button type="button" data-warn="yes" data-ev-close>Close</button></div>`;
    ev.report.push(["Evidence for " + what, ll]);
    card.onclick = e => { if (e.target.closest("[data-ev-close]")) close(); else if (e.target.closest("[data-ev-copy]")) copy(); else if (e.target.closest("[data-ev-lidar]")) click("lidar"); };
    wrap.onclick = e => { if (e.target === wrap) close(); };
    card.querySelector("[data-ev-close]").focus({ preventScroll: true });
    const fill = (id, html, lines) => { if (ev?.run !== run) return; const s = card.querySelector(`[data-ev="${id}"] > div`); if (s) s.innerHTML = html; if (lines) ev.report.push(...lines.map(t => [id, t])); };
    // the two live questions first: reading the layers' pictures keeps the page busy, and their answers would wait behind it
    const asked = [lidarAt(lat, lon).then(r => fill("lidar", r.html, r.lines), e => { console.warn("Evidence: LiDAR", e); fill("lidar", "<p>Queensland's elevation service didn't answer. Try again in a moment.</p>"); }),
      aerialAt(lat, lon).then(r => fill("aerial", r.html, r.lines), e => { console.warn("Evidence: aerial photos", e); fill("aerial", "<p>The Queensland Government's aerial photo service didn't answer. Try again in a moment.</p>"); })];
    Promise.race([Promise.allSettled(asked), new Promise(r => setTimeout(r, 4000))]).then(async () => { if (ev?.run !== run) return;
      await floodAt(x, z).then(r => fill("flood", r.html, r.lines), () => fill("flood", "<p>The flood layers couldn't be read.</p>"));
      if (inside) await spaceAt(u, v, run).then(r => fill("space", r.html, r.lines), e => { console.warn(e); fill("space", "<p>The satellite layers couldn't be read.</p>"); }); });
  };
  const close = () => { if (!ev) return; ev.wrap.remove(); ev = null; };
  const copy = () => { if (!ev) return; const text = ev.report.map(([h, t]) => (h.startsWith("Evidence") ? h + "\n" + t : "- " + t)).join("\n")
      + "\n\nSources: " + [L.sat.credit, L.heat.credit, L.wet.credit, L.change.credit, "Queensland LiDAR and aerial photos: © State of Queensland", "Floods: Explore Logan's flood layers"].join("; ") + ". A guide only, not endorsed by Logan City Council.";
    const done = ok => toast(ok ? "Evidence copied." : "The evidence couldn't be copied.");
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch { done(false); } };

  const lidarLink = (lat, lon) => { const P = pilot; const inPilot = P && lat <= P[3] && lat >= P[1] && lon >= P[0] && lon <= P[2];
    return inPilot ? `<p>This spot is in the LiDAR viewer's area. <button type="button" class="bs-eo-link" data-ev-lidar>Open the LiDAR viewer</button></p>`
      : "<p>The LiDAR viewer covers Logan Central and Woodridge for now. Use Services, LiDAR viewer, to open it.</p>"; };

  // every LiDAR survey's ground height here, live (Queensland's DEM time series: 1 m ground models from the point clouds)
  const lidarAt = async (lat, lon) => {
    const q = new URL(DEM + "/getSamples"); q.search = new URLSearchParams({ geometry: JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } }), geometryType: "esriGeometryPoint",
      returnFirstValueOnly: "false", outFields: "name,year,title,res_value", f: "json" });
    const r = await fetch(q, { signal: AbortSignal.timeout?.(30000) }).then(r => r.json());
    const rows = (r.samples || []).map(s => ({ h: parseFloat(s.value), y: +s.attributes?.year, n: s.attributes?.name || "", res: +s.attributes?.res_value }))
      .filter(s => Number.isFinite(s.h) && s.y > 2005 && s.res && s.res <= 2).sort((a, b) => b.y - a.y || a.n.localeCompare(b.n));
    const seen = new Set(), keep = rows.filter(s => !seen.has(s.y) && seen.add(s.y));
    if (!keep.length) return { html: "<p>No LiDAR survey covers this spot.</p>", lines: ["LiDAR: no survey covers this spot"] };
    const first = keep[keep.length - 1], last = keep[0], dif = last.h - first.h;
    const lines = keep.map(s => `${s.y}: ${s.h.toFixed(2)} m (${s.n.replace(/_/g, " ")})`);
    const note = keep.length > 1 ? `<p><b>${signed(dif)}</b> from ${first.y} to ${last.y}. ${Math.abs(dif) < 0.3 ? "Within the surveys' usual difference (about ±0.15 to 0.3 m): no clear change." : dif < 0 ? "Lower now: cut, erosion, settling or a structure removed." : "Higher now: fill, building up or a structure added."}</p>` : "";
    return { html: `<ul class="bs-eo-list">${keep.map(s => `<li><b>${s.y}</b> ${s.h.toFixed(2)} m <small>${esc(s.n.replace(/_/g, " "))}</small></li>`).join("")}</ul>${note}<p class="bs-eo-sub">Ground (bare earth) heights in metres AHD, each from that year's 1 m LiDAR ground model.</p>`,
      lines: ["LiDAR ground heights (m AHD): " + lines.join("; ") + (keep.length > 1 ? `; change ${signed(dif)}` : "")] }; };

  // the Queensland Government's public aerial photos of the spot, newest first: what the road and ground looked like, year by year
  const aerialAt = async (lat, lon) => {
    const q = new URL(AERIAL + "/query"); q.search = new URLSearchParams({ geometry: JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } }), geometryType: "esriGeometryPoint", spatialRel: "esriSpatialRelIntersects",
      outFields: "objectid,name,year,res_value,res_unit,capturestart,is_public", returnGeometry: "false", f: "json" });
    const r = await fetch(q, { signal: AbortSignal.timeout?.(30000) }).then(r => r.json());
    const all = (r.features || []).map(f => f.attributes).filter(f => f.is_public !== 0 && f.year).sort((a, b) => b.year - a.year || (a.res_value || 99) - (b.res_value || 99));
    const seen = new Set(), keep = all.filter(f => !seen.has(f.year) && seen.add(f.year)).slice(0, 16);
    if (!keep.length) return { html: "<p>No public aerial photos cover this spot.</p>", lines: [] };
    const span = 80, dLat = span / 110815, dLon = span / 98577;
    const img = (f, px, s = span) => { const u = new URL(AERIAL + "/exportImage"); u.search = new URLSearchParams({ bbox: [lon - dLon * s / span, lat - dLat * s / span, lon + dLon * s / span, lat + dLat * s / span].join(","), bboxSR: "4326", imageSR: "3857",
      size: `${px},${px}`, format: "jpg", f: "image", mosaicRule: JSON.stringify({ mosaicMethod: "esriMosaicLockRaster", lockRasterIds: [f.objectid] }) }); return u.href; };
    const res = f => f.res_value ? `${f.res_value} cm` : "";  // (the service gives every project's ground resolution in centimetres)
    const when = f => f.capturestart ? new Date(f.capturestart).toLocaleDateString("en-AU", { month: "short", year: "numeric" }) : String(f.year);
    return { html: `<div class="bs-eo-strip">${keep.map(f => `<a href="${esc(img(f, 1600, span * 2))}" target="_blank" rel="noopener" title="${esc(f.name)}"><img src="${esc(img(f, 240))}" alt="Aerial photo ${f.year}" loading="lazy" width="120" height="120"><span>${esc(when(f))}${res(f) ? " · " + esc(res(f)) : ""}</span></a>`).join("")}</div>`
      + `<p class="bs-eo-sub">160 m across, the spot in the middle. Tap one for a bigger view (320 m). © State of Queensland; photos three years old and over are public.</p>`,
      lines: ["Aerial photos here (Queensland Government): " + keep.map(f => `${when(f)} ${f.name}`).join("; ")] }; };

  // every satellite layer and date at the spot, one picture at a time (each is let go before the next)
  const spaceAt = async (u, v, run) => {
    const out = [], lines = [];
    for (const k of ["heat", "wet", "change"]) { const rows = [];
      for (const d of L[k].dates) { if (ev?.run !== run) return { html: "", lines: [] };
        try { const im = await load(new URL(d.file, root).href), g = pixel(im, u, v)[0]; im.src = "";
          if (!g) { rows.push([label(k, L[k].dates.indexOf(d)), "no reading (cloud or outside the survey)"]); continue; }
          const val = valueOf[k](g);
          rows.push([label(k, L[k].dates.indexOf(d)), k === "heat" ? `${val.toFixed(1)}°C, ${Math.abs(val - d.p50).toFixed(1)}°C ${val >= d.p50 ? "above" : "below"} Logan's median that day${g >= 255 ? " (63°C or more)" : ""}`
            : k === "wet" ? `${val.toFixed(2)} (${words(val)})` : `${signed(val)}${Math.abs(val) < 0.4 ? " (no clear change)" : ""}${Math.abs(val) >= 12.7 ? " or more" : ""}`]);
        } catch { rows.push([label(k, L[k].dates.indexOf(d)), "couldn't be read"]); } }
      out.push(`<h4>${esc(L[k].name)}${k === "heat" ? " (ground surface, on a clear morning)" : k === "wet" ? " (NDMI)" : " (13 m average of the LiDAR)"}</h4><ul class="bs-eo-list">${rows.map(r => `<li><b>${esc(r[0])}</b> ${esc(r[1])}</li>`).join("")}</ul>`);
      lines.push(`${L[k].name}: ` + rows.map(r => `${r[0]} ${r[1]}`).join("; ")); }
    // the satellite photos as a strip: what was there on each date
    const strip = [];
    for (const d of L.sat.dates) { if (ev?.run !== run) break;
      try { const im = await load(new URL(touch ? d.small : d.file, root).href), cv = document.createElement("canvas"), s = touch ? 24 : 48; cv.width = cv.height = 96;
        const c2 = cv.getContext("2d"); c2.imageSmoothingEnabled = false; c2.drawImage(im, u * im.naturalWidth - s / 2, v * im.naturalHeight - s / 2, s, s, 0, 0, 96, 96); im.src = "";
        c2.strokeStyle = "#ffd36b"; c2.lineWidth = 2; c2.strokeRect(44, 44, 8, 8); strip.push(`<figure><img src="${cv.toDataURL("image/jpeg", 0.85)}" width="96" height="96" alt="Satellite ${esc(label("sat", L.sat.dates.indexOf(d)))}"><figcaption>${esc(label("sat", L.sat.dates.indexOf(d)))}</figcaption></figure>`); } catch {} }
    return { html: (strip.length ? `<h4>Satellite (Sentinel-2), about 620 m across</h4><div class="bs-eo-strip">${strip.join("")}</div>` : "") + out.join(""), lines }; };

  // the flood layers (the same ones Explore Logan's Flood button shows): is the spot under water in each, and how deep
  const floodAt = async (x, z) => {
    floodInfo ||= await floods(); if (!floodInfo) throw new Error("flood.json");
    const [u, v] = uvAt(x, z), y = ground(x, z), rows = [];
    for (const e of floodInfo.events) {
      try { const im = await load(new URL(`flood-${e.id}.png`, town).href), p = pixel(im, u, v); im.src = "";
        const level = ((p[0] << 8) | p[1]) / floodInfo.levelScale - floodInfo.levelOffset, wet = p[2] > 127, deep = level - y;
        rows.push([e.name, wet && deep > 0.05 ? `under water, about ${deep.toFixed(1)} m deep (water at ${level.toFixed(1)} m)` : "dry"]);
      } catch { rows.push([e.name, "couldn't be read"]); } }
    return { html: `<ul class="bs-eo-list">${rows.map(r => `<li><b>${esc(r[0])}</b> ${esc(r[1])}</li>`).join("")}</ul><p class="bs-eo-sub">From Explore Logan's flood layers (about 52 m cells): a guide only. Use Logan City Council's flood maps for any decision.</p>`,
      lines: ["Floods: " + rows.map(r => `${r[0]} ${r[1]}`).join("; ")] }; };

  return {
    menu, click, input, active: () => !!on || pick,
    esc: () => { if (ev) { close(); return true; } return false; },
    swapped: () => { if (on) { shownKey = ""; lay(); } },
    state: () => ({ on, at: { ...at }, pick, evidence: !!ev, shown: shownKey }),
    open, close,
    dispose: () => { dead = true; pickWatch(false); close(); if (shownKey) m.setOverlay?.(null); key.remove(); style.remove(); },
  };
}

const CSS = `
.bs-eo-key { margin: 4px 0 2px; font-size: 0.68rem; color: #fff; }
.bs-eo-key span { color: rgba(255,255,255,.75); }
.bs-eo-key i { display: block; height: 7px; margin: 4px 0 1px; border-radius: 4px; }
.bs-eo-key small { display: flex; justify-content: space-between; color: rgba(255,255,255,.8); }
.bs-eo-key em { display: block; margin-top: 3px; color: #ffd36b; font-style: normal; font-weight: 650; }
.bs-svc-list .bs-eo-main { box-shadow: inset 3px 0 0 #ffd36b; }
.bs-svc-list .bs-eo-hd { margin: 10px 0 2px; padding: 0 12px; font-weight: 800; font-size: 0.72rem; text-transform: uppercase; letter-spacing: .04em; color: rgba(255,255,255,.7); }
.bs-eo-ctl { display: grid; gap: 4px; padding: 4px 14px 8px 34px; font-size: 0.74rem; color: #fff; }
.bs-eo-ctl label { display: grid; grid-template-columns: 1fr; gap: 2px; }
.bs-eo-ctl b { float: right; font-weight: 700; }
.bs-eo-ctl input[type=range] { width: 100%; min-height: 32px; accent-color: #ffd36b; }
.bs-eo-ev > div { width: min(560px, 100%); }
.bs-eo-ev h2 { margin-bottom: 2px; }
.bs-eo-ev h3 { margin: 12px 0 4px; font: 800 0.92rem/1.3 var(--ui); }
.bs-eo-ev h4 { margin: 8px 0 2px; font: 750 0.82rem/1.3 var(--ui); }
.bs-eo-ev section { border-top: 1px solid #e4e2ea; padding-top: 2px; }
.bs-eo-ev .bs-eo-sub { color: #5d5a6e; font-size: 0.78rem; }
.bs-eo-list { list-style: none; padding: 0 !important; margin: 0 0 6px !important; }
.bs-eo-list li { margin: 0 0 2px !important; font-size: 0.84rem; }
.bs-eo-list small { color: #6d6a7e; }
.bs-eo-strip { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; }
.bs-eo-strip a, .bs-eo-strip figure { flex: 0 0 auto; margin: 0; text-decoration: none; color: #1b1830; font-size: 0.72rem; text-align: center; }
.bs-eo-strip img { display: block; width: 96px; height: 96px; object-fit: cover; border-radius: 6px; background: #ddd; }
.bs-eo-strip a img { width: 120px; height: 120px; }
.bs-eo-link { min-height: 36px !important; }
`;
