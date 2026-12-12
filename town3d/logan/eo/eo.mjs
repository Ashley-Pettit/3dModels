// Explore Logan's earth observation layers, spot evidence and LiDAR, behind Logan's Satellite button (town3d/logan/eo/README.md).
// Ash, 7 December 2026, for: "LiDAR, road imagery and satellite information can be accessed through an integrated spatial view,
// allowing staff to efficiently retrieve evidence and monitor defects, displacement, heat and moisture risks".
//
// - Four layers laid over the ground (the model's own ground shader draws them, so they sit on the terrain at any distance):
//   Satellite (Sentinel-2), Heat (Landsat surface temperature), Moisture (Sentinel-2 NDMI) and Ground change (between
//   Queensland's LiDAR surveys).
// - Inspect: tap the ground for a spot's evidence (or Here, for where you stand or the + in the middle of the screen). It reads
//   every layer and date there, the floods, the LiDAR ground heights from every survey (live, from Queensland's elevation
//   service) and the Queensland Government's aerial photos of the spot (live).
// - LiDAR, in Free view: Queensland's 1 m LiDAR ground round where you look, live, drawn as points in place of the model, with
//   Free view's own controls (Ash, 9 December 2026: "The LiDAR viewer should use the same controls as free view and stay in the
//   main app, but change the model to instead be LiDAR", "In free view toggle model or lidar").
// - What's on shows on the screen, in the card under the top buttons, with its own date slider and an X to turn it off (Ash,
//   9 December 2026: "The ground change slider should be in the main part of the app when ground change is selected. Same with
//   temp, moist etc", "If something. Like moisture is on I want an x to close"). The list only turns things on.
//
// No touch or pointer listener can cancel anything: the only ones are passive, on the page, and only while Inspect is on.
// Nothing is fetched until a layer is turned on, a spot is asked about or LiDAR is turned on.
const QLD = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/";
const DEM = QLD + "Elevation/DEM_TimeSeries_AllUsers/ImageServer";
const AERIAL = QLD + "TimeSeries/AerialOrtho_AllUsers/ImageServer";
const PHOTO = QLD + "Basemaps/LatestStateProgram_AllUsers/ImageServer";
const RAMP = {
  heat: [[0, [44, 123, 182]], [0.25, [171, 217, 233]], [0.5, [255, 255, 191]], [0.75, [253, 174, 97]], [1, [215, 25, 28]]],
  wet: [[-0.3, [140, 81, 10]], [-0.1, [223, 194, 125]], [0.1, [166, 217, 106]], [0.3, [26, 150, 65]], [0.5, [33, 102, 172]]],
  height: [[0, [38, 115, 77]], [0.3, [120, 170, 90]], [0.55, [222, 206, 128]], [0.8, [176, 124, 82]], [1, [245, 242, 235]]],
};
// The LiDAR, back as a small block where you are, on demand (Ash, 12 December 2026: "Make it so lidar renders just a small block near
// the view on demand. It should show a small section of lidar and then the rest of the app in explore mode. I should have a button to
// load lidar where I am"); 600 m since later that day ("render 9 blocks rather than 1, consider impact on lag and memory"). It was off
// from 11 December 2026 (a 1 km square in place of the model was blamed for his iPhone crashing; it was #1078): now it's a 600 m
// square, drawn over the model, in Explore or Free view, fetched only when the LiDAR button (app.html, #bsLidBtn) or this list asks.
// The mode switch's LiDAR button and its fetching ahead stay off in app.html (LIDAR_MODE)
const LIDAR = true;
const LAYERS = ["sat", "heat", "wet", "change"];
const BLURB = {
  sat: "Sentinel-2 satellite photo, 10 m. Slide through the dates to see what's changed",
  heat: "Landsat surface temperature on a clear day, about 30 m (100 m sensor). Red is hotter than the rest of Logan that day",
  wet: "Moisture index (NDMI) from Sentinel-2, 20 m. Brown is dry ground or stressed plants, green healthy, blue wet",
  change: "How far the ground rose or fell between Queensland's LiDAR surveys. Red lower, blue higher: earthworks, cut and fill, erosion",
};
const COLOUR = { sat: "#7fa7c9", heat: "#f46d43", wet: "#1a9641", change: "#3182bd" };

export async function create(ctx, host) {
  const { m, ground, base, toast, esc, touch, box, T, F, list } = ctx;
  const root = new URL("../eo/", base);
  const index = await fetch(new URL("eo.json", root), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("eo.json " + r.status); return r.json(); });
  const L = index.layers, [W0, S0, E0, N0] = index.bbox;
  // the model's x, z and latitude, longitude: fromLatLon is a straight scale, so two points give it both ways
  const a = m.fromLatLon(-27.7, 153.0), b = m.fromLatLon(-27.6, 153.1), kx = (b[0] - a[0]) / 0.1, kz = (b[1] - a[1]) / 0.1;
  const toLL = (x, z) => [-27.7 + (z - a[1]) / kz, 153.0 + (x - a[0]) / kx];
  const uvAt = (x, z) => { const [lat, lon] = toLL(x, z); return [(lon - W0) / (E0 - W0), (N0 - lat) / (N0 - S0)]; };
  let on = null, dead = false, busy = 0, pick = false, ev = null, faint = false;
  const at = Object.fromEntries(LAYERS.map(k => [k, L[k].dates.length - 1]));  // each layer's date (the latest to start)
  const show = { sat: 1, heat: 0.85, wet: 0.85, change: 0.95 };
  const strength = k => show[k];  // (no See through for these now: the model goes while one is on. Ash, 10 December 2026)
  // the satellite, heat, moisture and ground change pictures show on the bare ground in Free view: the model (buildings, trees, cars) goes
  // while one is on (Ash, 10 December 2026: "If I select satellite auto go to free view and hide the model, show sat images. Remove see
  // through for this"). Not while the LiDAR is on, which shows in place of the model itself; in Explore the model stays, the picture under it
  let bareNow = null; const bare = () => { const want = !!on && freeView() && !LID.on; if (want === bareNow) return; bareNow = want; m.setBare?.(want); };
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
  let shownKey = "", layNote = "";
  const lay = async () => {
    bare(); if (!on) { if (shownKey) { m.setOverlay?.(null); shownKey = ""; } layNote = ""; dock(); return; }
    const k = on, d = L[k].dates[at[k]], key = k + d.file; if (key === shownKey) { m.overlayOpacity?.(strength(k)); layNote = ""; dock(); return; }
    const mine = ++busy; layNote = "Loading…"; dock();
    try {
      const im = await load(new URL(k === "sat" && touch && d.small ? d.small : d.file, root).href);
      const pic = k === "sat" ? im : await paint(k, im, d);
      if (dead || mine !== busy || on !== k || !pic) return;
      m.setOverlay?.(pic, { opacity: strength(k), shade: k !== "sat" }); shownKey = key; layNote = ""; dock();
    } catch (e) { if (mine === busy) { console.warn("Earth observation:", e); toast("That layer couldn't load. Check your connection and try again."); layNote = "Couldn't load"; dock(); } } };

  // ---- what's on, on the screen: in the card under the top buttons, each part with an X ----
  const panel = document.createElement("div"); panel.className = "bs-eo-dock"; panel.hidden = true; ctx.card.prepend(panel);
  const pressed = () => ctx.eoBtn?.setAttribute("aria-pressed", String(!!on || pick));  // (the LiDAR has its own button: app.html, #bsLidBtn)
  const x = (what, label) => `<button type="button" class="bs-eo-x" data-dock="${what}" aria-label="${esc(label)}" title="${esc(label)}">×</button>`;
  const layerHtml = () => { const k = on, d = L[k].dates[at[k]], n = L[k].dates.length;
    const bar = k === "heat" ? `linear-gradient(90deg,${RAMP.heat.map(s => `rgb(${s[1]})`).join(",")})` : k === "wet" ? `linear-gradient(90deg,${RAMP.wet.map(s => `rgb(${s[1]})`).join(",")})`
      : k === "change" ? "linear-gradient(90deg,#d7301f,#f4a582 40%,rgba(255,255,255,.15) 50%,#92c5de 60%,#2b8cbe)" : "";
    const ends = k === "heat" ? [`${d.p5.toFixed(0)}°C`, `${d.p95.toFixed(0)}°C`] : k === "wet" ? ["dry", "wet"] : k === "change" ? ["lower", "higher"] : null;
    return `<section data-sec="layer"><div class="bs-eo-row"><i style="background:${COLOUR[k]}"></i><b>${esc(L[k].name)}</b><span data-eo-day>${esc(label(k))}${layNote ? " · " + esc(layNote) : ""}</span>${x("off", "Turn " + L[k].name.toLowerCase() + " off")}</div>`
      + (n > 1 ? `<div class="bs-eo-row"><input type="range" data-dock-date min="0" max="${n - 1}" step="1" value="${at[k]}" aria-label="${esc(L[k].name)} date" aria-valuetext="${esc(label(k))}"></div>`
        + `<small class="bs-eo-ends"><span>${esc(label(k, 0))}</span><span>${esc(label(k, n - 1))}</span></small>` : "")
      + (ends ? `<i class="bs-eo-bar" style="background:${bar}"></i><small class="bs-eo-ends"><span>${ends[0]}</span>${k === "heat" ? `<span>${esc(d.sensor)}, Logan's median ${d.p50.toFixed(0)}°C</span>` : ""}<span>${ends[1]}</span></small>` : "")
      + `</section>`; };
  const pickHtml = () => `<section data-sec="pick"><div class="bs-eo-row"><i class="q">⌖</i><b>Inspect</b><span>Tap the ground for its evidence</span>`
    + `<button type="button" class="bs-eo-btn" data-dock="here" title="Evidence for where you stand, or the + in the middle of the screen">Here</button>${x("pick", "Stop inspecting")}</div></section>`;
  // (on a phone, walking, the whole panel covered the top of the view: there it's one row, and Options opens the rest)
  const lidarHtml = () => { const n = LID.years.length, y = LID.years[LID.yi], more = !touch || LID.more;
    return `<section data-sec="lidar"><div class="bs-eo-row"><i class="q">∴</i><b>LiDAR</b><span data-lid-note>${esc(LID.note)}</span>`
      + (touch ? `<button type="button" class="bs-eo-btn" data-dock="more" aria-expanded="${more}">${more ? "Less" : "Options"}</button>` : "") + `${x("lidar", "Turn LiDAR off")}</div>`
      + (!more ? "" : (n > 1 ? `<label class="bs-eo-year"><span>Survey</span><b data-lid-year>${y ? y.year : ""}</b><input type="range" data-dock-year min="0" max="${n - 1}" step="1" value="${LID.yi}" aria-label="LiDAR survey year" aria-valuetext="${y ? y.year : ""}"></label>`
        + `<small class="bs-eo-ends"><span>${LID.years[0].year}</span><span>${LID.years[n - 1].year}</span></small>` : "")
      // (no Model and LiDAR switch, and no Photo button: Height and Δ (the change since the first survey) each on or off, one at a time, the
      // photo's colours when both are off. Ash, 12 December 2026: "Remove the model lidar switch. Always lidar on lidar mode", "Rather than
      // change call this delta (use symbol) height there is no need for the photo btn and rather height can be turned on or off, change can be
      // turned on or off. If I turn change on it automatically turns height off and vice versa"); "Δ height", not just "Δ" (same day: "On
      // mobile and desktop right delta height not just delta")
      + `<div class="bs-eo-seg" role="group" aria-label="Colour the points by"><button type="button" data-dock="height" aria-pressed="${LID.col === "height"}" title="Colour by height">Height</button>`
      + `<button type="button" data-dock="change" aria-pressed="${LID.col === "change"}" aria-label="Δ height: how far the ground has moved since the first survey" title="Δ height: how far the ground has moved since the first survey"${n > 1 ? "" : " disabled"}>Δ height</button></div>`
      + (LID.col === "change" && n > 1 && LID.yi === 0 ? `<small class="bs-eo-ends"><span>${LID.years[0].year} is the first survey: slide to a later one to see what's changed since</span></small>` : "")
      + (LID.col === "change" && n > 1 && LID.yi > 0 ? `<i class="bs-eo-bar" style="background:linear-gradient(90deg,#d7301f,#f4a582 40%,#d9d9d9 50%,#92c5de 60%,#2b8cbe)"></i><small class="bs-eo-ends"><span>lower</span><span>since ${LID.years[0].year}</span><span>higher</span></small>` : ""))
      + (LID.away ? `<button type="button" class="bs-eo-go" data-dock="reload">Load the LiDAR here</button>` : "") + `</section>`; };
  // drawn again when what's on changes (not while a slider is held: its own label follows it)
  const dock = () => { pressed(); if (dead) return; const html = (on ? layerHtml() : "") + (LID.on ? lidarHtml() : "") + (pick ? pickHtml() : "");
    panel.hidden = !html; if (panel.dataset.html !== html) { panel.dataset.html = html; panel.innerHTML = html; } host.changed?.(); };
  panel.onclick = e => { const b = e.target.closest("[data-dock]"); if (!b) return; const id = b.dataset.dock;
    if (id === "off") { on = null; lay(); }
    else if (id === "pick") { pick = false; pickWatch(false); dock(); }
    else if (id === "here") { const [hx, hz] = host.here(); open(hx, hz, "where you are"); }
    else if (id === "lidar") lidarOff();
    else if (id === "model" || id === "points") { LID.view = id === "model" ? "model" : "lidar"; lidarShow(); dock(); }
    else if (id === "height" || id === "change") { LID.col = LID.col === id ? "photo" : id; dock(); lidarPaint(); }  // (on, or off to the photo; one turns the other off)
    else if (id === "reload") { const [hx, hz] = host.here(); lidarLoad(hx, hz); }
    else if (id === "more") { LID.more = !(!touch || LID.more); dock(); panel.querySelector('[data-dock="more"]')?.focus({ preventScroll: true }); }
    host.changed?.(); };
  // a slider: its label follows as it moves; the new picture comes when it's let go
  panel.oninput = e => { const el = e.target;
    if (el.matches("[data-dock-date]") && on) { at[on] = +el.value; const t = panel.querySelector("[data-eo-day]"); if (t) t.textContent = label(on); el.setAttribute("aria-valuetext", label(on)); }
    if (el.matches("[data-dock-year]")) { const y = LID.years[+el.value]; const t = panel.querySelector("[data-lid-year]"); if (t && y) t.textContent = y.year; } };
  panel.onchange = e => { const el = e.target;
    if (el.matches("[data-dock-date]") && on) { at[on] = +el.value; lay(); }
    // (coloured by the photo, every survey looks the same: the photo is one picture and the heights differ by centimetres. So moving
    // the survey slider colours the points by Change, which shows what each survey moved since the first. Ash, 12 December 2026:
    // "the suvey dragger doesn't appear to be doing anything")
    if (el.matches("[data-dock-year]")) { LID.yi = +el.value; if (LID.col === "photo" && LID.years.length > 1) LID.col = "change"; lidarYear(); } };

  // ---- the list (the Satellite button's): it turns things on; what's on is changed and turned off on the screen ----
  const freeView = () => !T?.walk;
  const menu = () => `<p class="bs-eo-hd">Inspect a spot</p>`
    + `<button type="button" role="menuitemcheckbox" aria-checked="${pick}" data-eo="pick" class="bs-eo-main"><i class="q">⌖</i>Inspect<small>Tap any spot on the ground for its evidence: LiDAR heights, aerial photos year by year, heat, moisture, ground change and floods. Or Here, for where you stand or look</small></button>`
    + `<p class="bs-eo-hd">Over the ground</p>`
    + LAYERS.map(k => `<button type="button" role="menuitemcheckbox" aria-checked="${on === k}" data-eo="${k}"><i style="background:${COLOUR[k]}"></i>${esc(L[k].name)}<small>${esc(BLURB[k])}. ${L[k].dates.length} dates, ${esc(label(k, 0))} to ${esc(label(k, L[k].dates.length - 1))}</small></button>`).join("")
    // (no LiDAR here where it has a button of its own: Logan's top bar, 12 December 2026)
    + (LIDAR && !ctx.lidarButton ? `<p class="bs-eo-hd">In 3D</p><button type="button" role="menuitemcheckbox" aria-checked="${LID.on}" data-eo="lidar"><i class="q">∴</i>LiDAR here<small>Queensland's 1 m LiDAR ground, a ${SIDE} m square where you are, over the model, live: every survey from 2009 to 2023, coloured by the latest aerial photo, by height or by change</small></button>` : "")
    + `<p>${esc([L.sat.credit, L.heat.credit, L.change.credit].join(". "))}. Aerial photos and LiDAR in the evidence and in 3D come live from the Queensland Government. A guide only, not endorsed by Logan City Council.</p>`;
  // returns whether the list should be drawn again
  const click = id => {
    if (LAYERS.includes(id)) { on = on === id ? null : id;
      // (to Free view, up where a 10 m satellite picture reads: about 300 m over the ground, looking down)
      if (on && !freeView()) { T?.toMode?.(false); setTimeout(() => { try { if (dead || !on || !F) return; const g = ground(F.pos.x, F.pos.z); if (F.pos.y - g < 250) { T.tween = null; F.pos.y = g + 300; F.pitch = Math.min(F.pitch, -0.9); } } catch {} }, 450); }
      lay(); return true; }
    if (id === "pick") { pick = !pick; pickWatch(pick); dock(); if (pick) toast("Tap the ground for its evidence."); return true; }
    if (id === "lidar") { if (LID.on) lidarOff(); else { const [hx, hz] = host.here(); lidarOn(hx, hz); } return true; }
    return false; };

  // ---- Inspect: a short tap on the 3D view, with nothing else down. Passive, so it can never hold a thumb up ----
  let downs = new Map();
  const isView = t => t?.tagName === "CANVAS" && (t.id === "bsGl" || !!box?.contains(t));  // (Explore's own view canvas takes the touches; the model's lets them through)
  // (not while a list is open, where the tap only closes it, nor while an admin map tool is out)
  const quiet = () => (list && !list.hidden) || document.body.classList.contains("bsadmin") || !!document.querySelector(".bs-town-list:not([hidden])");
  const pd = e => { if (isView(e.target) && !quiet()) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), n: downs.size }); else downs.delete(e.pointerId); };
  const pu = e => { const d = downs.get(e.pointerId); downs.delete(e.pointerId); if (!d || d.n || downs.size || !pick || ev || quiet()) return;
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
  const town = new URL("../", base);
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
    card.innerHTML = `<div class="bs-eo-evtop"><h2>Evidence for ${esc(what)}</h2><button type="button" class="bs-eo-x" data-ev-close aria-label="Close the evidence" title="Close">×</button></div>`
      + `<p class="bs-eo-sub">${esc(ll)} (latitude, longitude). Model ground ${ground(x, z).toFixed(1)} m.</p>`
      + sec("lidar", "Ground height from LiDAR", "<p>Asking Queensland's elevation service…</p>")
      + (LIDAR ? `<p><button type="button" class="bs-eo-link" data-ev-lidar>See it in LiDAR</button> <span class="bs-eo-sub">Queensland's 1 m LiDAR ground round this spot, in 3D, in place of the model (Free view)</span></p>` : "")
      + sec("aerial", "Aerial photos of this spot", "<p>Asking the Queensland Government for its aerial photos here…</p>")
      + sec("space", "From space", inside ? "<p>Reading the satellite layers…</p>" : "<p>Outside the satellite layers' box.</p>")
      + sec("flood", "Floods", "<p>Reading the flood layers…</p>")
      + `<p class="bs-eo-sub">A guide only, from open data: not surveyed, not complete and not endorsed by Logan City Council. Check anything you rely on with its source.</p>`
      + `<div class="bs-flood-warn-go"><button type="button" data-ev-copy>Copy this evidence</button><button type="button" data-warn="yes" data-ev-close>Close</button></div>`;
    ev.report.push(["Evidence for " + what, ll]);
    card.onclick = e => { if (e.target.closest("[data-ev-close]")) close(); else if (e.target.closest("[data-ev-copy]")) copy(); else if (e.target.closest("[data-ev-lidar]")) { close(); lidarAt3d(x, z); } };
    wrap.onclick = e => { if (e.target === wrap) close(); };
    card.querySelector(".bs-eo-evtop [data-ev-close]").focus({ preventScroll: true });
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

  // ---- LiDAR in 3D, a small block where you are ----
  // A 600 m square round where you stand (or, flying, where you look: nine of the 200 m blocks it began as), read live from
  // Queensland's elevation service as a grid of heights 1 m apart, each a point coloured by the latest aerial photo, by its height or
  // by how far it has changed since the first survey: 360,000 points. What it costs (12 December 2026): one 1.4 MB download of
  // heights and a 768 px photo; about 17 MB held (the points 5.4 MB, sent to the phone's graphics once; up to three surveys' heights,
  // 1.4 MB each; the photo's pixels, 2.4 MB), beside the town's 180 MB; and the points built 60 rows at a time, a frame apart, so
  // the game doesn't stop while they're made. The model (logan-model.js, tools/logan/lidar.py) draws them, and cuts itself away
  // inside the square (tools/logan/lidar_cut.py). See through, the points over the model, went on 12 December 2026 (Ash: "remove see
  // through for lidar thats not useful"). Only what's asked for is fetched, and only two
  // surveys' heights are kept. (It was a 1 km square in place of the model, 800 m on a phone: too much for an iPhone holding the town)
  const SIDE = 600, N = 600, PX = 768;
  const LID = { on: false, view: "lidar", col: "photo", years: [], yi: 0, box: null, centre: null, grids: new Map(), photo: null, note: "", away: false, run: 0, pts: null };
  // (square in Web Mercator, which the heights and photo are asked for in: there a degree of latitude is 1/cos(lat) times a degree of
  // longitude, so the service has nothing to widen)
  const boxAt = (x, z) => { const [lat, lon] = toLL(x, z), half = SIDE / 2, c = Math.cos(lat * Math.PI / 180), dLon = half / (111320 * c), dLat = dLon * c;
    return { lat, lon, bb: [lon - dLon, lat - dLat, lon + dLon, lat + dLat] }; };
  const note = t => { LID.note = t; const el = panel.querySelector("[data-lid-note]"); if (el) el.textContent = t; else dock(); };
  const lidarOn = (x, z) => { LID.on = true; LID.view = "lidar"; dock(); lidarLoad(x, z); };
  const lidarOff = () => { LID.run++; LID.on = false; LID.loading = false; LID.grids.clear(); LID.photo = null; LID.pts = null; LID.box = null; LID.years = []; LID.away = false; LID.note = ""; LID.cut = null; m.setPoints?.(null); if (cutOn) { m.setCut?.(null); cutOn = false; } bareNow = null; bare(); dock(); };
  // from the evidence: into Free view if need be, LiDAR round the spot, and the view brought to look at it
  const lidarAt3d = (x, z) => {
    if (T?.walk) document.querySelector('#bsTownMode [data-town-mode="free"]')?.click();
    setTimeout(() => { if (dead) return; if (!LID.on) LID.on = true; LID.view = "lidar"; dock(); lidarLoad(x, z);
      try { const g = ground(x, z); if (F && T) { T.tween = null; F.pos.set(x, g + 220, z + 380); F.yaw = 0; F.pitch = -0.55; } } catch {} }, T?.walk ? 400 : 0); };  // (the whole square in view: it's 600 m)
  const fetchJson = (url, ms = 30000) => fetch(url, { signal: AbortSignal.timeout?.(ms) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  // a square's surveys, its latest heights and its aerial photo, fetched (not drawn): for the LiDAR, and ahead of it (prefetch, below)
  const fetchSquare = async (x, z, say = () => {}, alive = () => true) => {
    const B = boxAt(x, z); say("Finding the surveys here…");
    // (which surveys: the service's samples at nine spots over the square, about 15 kB. Its catalogue query sends every survey's whole
    // outline whatever it's asked, 2.7 MB of JSON for a phone to read mid-game: 12 December 2026)
    const [w, s, e, n] = B.bb, spots = []; for (const fy of [0.02, 0.5, 0.98]) for (const fx of [0.02, 0.5, 0.98]) spots.push([w + (e - w) * fx, s + (n - s) * fy]);
    const q = new URL(DEM + "/getSamples"); q.search = new URLSearchParams({ geometry: JSON.stringify({ points: spots, spatialReference: { wkid: 4326 } }), geometryType: "esriGeometryMultipoint",
      returnFirstValueOnly: "false", outFields: "objectid,name,year,res_value", f: "json" });
    const r = await fetchJson(q); if (!alive()) return null;
    const by = new Map(), seen = new Set();
    for (const sm of r.samples || []) { const f = sm.attributes || {}, id = +(f.objectid ?? sm.rasterId); if (!id || seen.has(id)) continue; seen.add(id);
      if (!(f.year > 2005) || !(f.res_value <= 2)) continue; if (!by.has(f.year)) by.set(f.year, []); by.get(f.year).push({ objectid: id, name: f.name || "" }); }
    const years = [...by.keys()].sort((p, q) => p - q).map(y => ({ year: y, ids: by.get(y).map(f => f.objectid), names: by.get(y).map(f => f.name) }));
    const S = { centre: [x, z], box: B, years, yi: years.length - 1, h: null, photo: null }; if (!years.length) return S;
    say(`Reading ${years[S.yi].year}…`);
    const [h, ph] = await Promise.all([heights(B, years[S.yi], alive), photoOf(B, alive).catch(e => { console.warn("LiDAR: the aerial photo", e); return null; })]);
    if (!alive()) return null; S.h = h; S.photo = ph; return S; };
  // a fetched square becomes the LiDAR's own, and is drawn
  const adopt = S => { LID.centre = S.centre; LID.box = S.box; LID.years = S.years; LID.yi = S.yi; LID.grids = new Map(S.h && S.years.length ? [[S.years[S.yi].year, S.h]] : []); LID.photo = S.photo; LID.away = false;
    if (!S.years.length) { LID.loading = false; note("No LiDAR survey covers here"); m.setPoints?.(null); return; } dock(); lidarPaint(); };
  const lidarLoad = async (x, z) => {
    const run = ++LID.run; LID.centre = [x, z]; LID.away = false; LID.grids.clear(); LID.photo = null; LID.loading = true;  // (till it's drawn: the button's spinner)
    // (ready already, from the prefetch: straight to drawing)
    const near = PRE.square && Math.hypot(PRE.square.centre[0] - x, PRE.square.centre[1] - z) < SIDE * 0.3 ? PRE.square : null;
    if (near) { adopt(near); return; }
    try { const S = await fetchSquare(x, z, note, () => run === LID.run); if (!S || run !== LID.run) return; PRE.square = S; adopt(S); }
    catch (e) { if (run !== LID.run) return; LID.loading = false; console.warn("LiDAR:", e); note("Queensland's elevation service didn't answer"); toast("The LiDAR couldn't load. Check your connection and try again."); } };
  // ---- the LiDAR fetched ahead, so it shows at once (Ash, 10 December 2026: "If lidar is mem intensive it should [prefetch] and show inactive
  // until ready"). Asked for by Explore (app.html) in Free view once the view has been still a moment, for where you look; only one square
  // is kept (about 4 MB of heights on a computer, 1.4 MB on a phone, and the photo), and nothing is drawn until the LiDAR is turned on.
  // Not in Explore mode, where nothing big is fetched mid-game (the touch sticks: CLAUDE.md): one asked for in Free view that hasn't
  // finished when you go into Explore is let go before its heights and photo are read, and asked for again next time in Free view
  const PRE = { square: null, busy: null, failed: 0 };
  const covers = (x, z) => !!PRE.square && Math.hypot(PRE.square.centre[0] - x, PRE.square.centre[1] - z) < SIDE * 0.3;
  const prefetch = (x, z) => { if (!LIDAR || dead || PRE.busy || covers(x, z) || performance.now() - PRE.failed < 30000) return;
    PRE.busy = fetchSquare(x, z, undefined, () => !dead && !T?.walk).then(S => { if (S && !dead) PRE.square = S; }, e => { PRE.failed = performance.now(); console.warn("LiDAR prefetch:", e); }).finally(() => { PRE.busy = null; host.changed?.(); }); };
  // the photo and heights of a square, by its box
  const heights = async (B, y, alive = () => true) => { const u = new URL(DEM + "/exportImage"); u.search = new URLSearchParams({ bbox: B.bb.join(","), bboxSR: "4326", imageSR: "3857", size: `${N},${N}`, format: "bsq", pixelType: "F32", noData: "-9999",
      interpolation: "RSP_BilinearInterpolation", f: "image", mosaicRule: JSON.stringify({ mosaicMethod: "esriMosaicLockRaster", lockRasterIds: y.ids }) });
    const buf = await fetch(u, { signal: AbortSignal.timeout?.(60000) }).then(r => { if (!r.ok) throw new Error("LiDAR " + r.status); return r.arrayBuffer(); }); if (!alive()) return null;
    const h = new Float32Array(buf.slice(0, N * N * 4)); for (let i = 0; i < h.length; i++) if (!(h[i] > -50 && h[i] < 2000)) h[i] = NaN; return h; };
  const photoOf = async (B, alive = () => true) => { const px = PX, u = new URL(PHOTO + "/exportImage");
    u.search = new URLSearchParams({ bbox: B.bb.join(","), bboxSR: "4326", imageSR: "3857", size: `${px},${px}`, format: "jpg", f: "image" });
    const im = await load(u.href); if (!alive()) { im.src = ""; return null; } const cv = document.createElement("canvas"); cv.width = cv.height = px;
    const c2 = cv.getContext("2d", { willReadFrequently: true }); c2.drawImage(im, 0, 0, px, px); const out = { px, d: c2.getImageData(0, 0, px, px).data }; im.src = ""; return out; };
  // one survey's heights over the square (NaN where it has none)
  const grid = async (yi, run) => { const y = LID.years[yi]; if (!y) return null; if (LID.grids.has(y.year)) return LID.grids.get(y.year);
    // (asked for in Web Mercator: in degrees the service keeps its pixels square and widens a square of ground north and south by
    // about 12%, which put the points up to 55 m out at the edges; in Mercator a square of ground comes back square)
    const u = new URL(DEM + "/exportImage"); u.search = new URLSearchParams({ bbox: LID.box.bb.join(","), bboxSR: "4326", imageSR: "3857", size: `${N},${N}`, format: "bsq", pixelType: "F32", noData: "-9999",
      interpolation: "RSP_BilinearInterpolation", f: "image", mosaicRule: JSON.stringify({ mosaicMethod: "esriMosaicLockRaster", lockRasterIds: y.ids }) });
    const buf = await fetch(u, { signal: AbortSignal.timeout?.(60000) }).then(r => { if (!r.ok) throw new Error("LiDAR " + r.status); return r.arrayBuffer(); });
    if (run !== LID.run) return null;
    const h = new Float32Array(buf.slice(0, N * N * 4)); for (let i = 0; i < h.length; i++) if (!(h[i] > -50 && h[i] < 2000)) h[i] = NaN;  // (after the heights comes a mask: not needed)
    // keep the one asked for and the first survey (Change needs it)
    for (const k of [...LID.grids.keys()]) if (k !== LID.years[0].year && k !== y.year && k !== LID.years[LID.yi]?.year) LID.grids.delete(k);
    LID.grids.set(y.year, h); return h; };
  // the latest aerial photo over the square, as pixels
  const photo = async run => { if (LID.photo) return LID.photo; const px = PX, u = new URL(PHOTO + "/exportImage");
    u.search = new URLSearchParams({ bbox: LID.box.bb.join(","), bboxSR: "4326", imageSR: "3857", size: `${px},${px}`, format: "jpg", f: "image" });  // (Mercator, as the heights)
    const im = await load(u.href); if (run !== LID.run) return null; const cv = document.createElement("canvas"); cv.width = cv.height = px;
    const c2 = cv.getContext("2d", { willReadFrequently: true }); c2.drawImage(im, 0, 0, px, px); LID.photo = { px, d: c2.getImageData(0, 0, px, px).data }; im.src = ""; return LID.photo; };
  const lidarYear = async () => { const run = LID.run; note(`Reading ${LID.years[LID.yi].year}…`);
    try { await grid(LID.yi, run); if (LID.col === "change") await grid(0, run); if (run === LID.run) lidarPaint(); }
    catch (e) { console.warn("LiDAR:", e); if (run === LID.run) note("That survey couldn't load"); } };
  // the points: built from the heights (x, z from the square's latitudes and longitudes, as the model places things)
  const lidarPaint = async () => { const run = LID.run, y = LID.years[LID.yi]; if (!y || !LID.box) return;
    let h = LID.grids.get(y.year); if (!h) { await lidarYear(); return; }
    let h0 = null; if (LID.col === "change" && LID.years.length > 1) { h0 = LID.grids.get(LID.years[0].year) || await grid(0, run).catch(() => null); if (run !== LID.run) return; if (!h0) LID.col = "photo"; }
    if (LID.col === "photo" && !LID.photo) await photo(run).catch(() => null); if (run !== LID.run) return;
    const [lon0, lat0, lon1, lat1] = LID.box.bb, [ox, oz] = LID.centre, P = LID.photo;
    let lo = Infinity, hi = -Infinity, n = 0; const vals = [];
    for (let i = 0; i < h.length; i += 97) if (h[i] === h[i]) vals.push(h[i]); vals.sort((p, q) => p - q);
    if (vals.length) { lo = vals[Math.floor(vals.length * 0.02)]; hi = vals[Math.floor(vals.length * 0.98)]; }
    for (let i = 0; i < h.length; i++) if (h[i] === h[i]) n++;
    if (!n) { LID.loading = false; note(`${y.year} doesn't cover this square`); m.setPoints?.(null); return; }
    const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3), oy = Math.round((lo + hi) / 2), dx = (lon1 - lon0) / N, dy = (lat1 - lat0) / N, spacing = SIDE / N;
    let k = 0;
    for (let j = 0; j < N; j++) { if (j && j % 60 === 0) { await new Promise(r => requestAnimationFrame(() => r())); if (run !== LID.run) return; }
      const lat = lat1 - (j + 0.5) * dy, z = a[1] + (lat + 27.7) * kz;
      for (let i = 0; i < N; i++) { const v = h[j * N + i]; if (v !== v) continue; const lon = lon0 + (i + 0.5) * dx, xx = a[0] + (lon - 153.0) * kx;
        pos[k * 3] = xx - ox; pos[k * 3 + 1] = v - oy; pos[k * 3 + 2] = z - oz;
        // hill shading from the next heights along and down (light from the north-west)
        const e = i + 1 < N ? h[j * N + i + 1] : v, s = j + 1 < N ? h[(j + 1) * N + i] : v, gx = (e === e ? e - v : 0) / spacing, gz = (s === s ? s - v : 0) / spacing;
        const shade = Math.max(0.45, Math.min(1.2, 0.9 + (gx + gz) * 0.9));
        let r, g, bl;
        if (LID.col === "photo" && P) { const px = Math.min(P.px - 1, Math.floor((i + 0.5) / N * P.px)), py = Math.min(P.px - 1, Math.floor((j + 0.5) / N * P.px)), q = (py * P.px + px) * 4; r = P.d[q]; g = P.d[q + 1]; bl = P.d[q + 2]; }
        else if (LID.col === "change" && h0) { const w = h0[j * N + i], d = w === w ? v - w : NaN;
          if (d !== d) { r = g = bl = 150; } else { const t = Math.max(-1, Math.min(1, d / 2)), s2 = Math.abs(t); if (Math.abs(d) < 0.3) { r = g = bl = 205; } else if (t < 0) { r = 215; g = 205 - 160 * s2; bl = 200 - 170 * s2; } else { r = 205 - 160 * s2; g = 210 - 70 * s2; bl = 215; } }
          r *= shade; g *= shade; bl *= shade; }
        else { const c = ramp(RAMP.height, (v - lo) / Math.max(1, hi - lo)); r = c[0] * shade; g = c[1] * shade; bl = c[2] * shade; }
        col[k * 3] = Math.max(0, Math.min(255, r)); col[k * 3 + 1] = Math.max(0, Math.min(255, g)); col[k * 3 + 2] = Math.max(0, Math.min(255, bl)); k++; } }
    LID.pts = { pos, col, origin: [ox, oy, oz], size: spacing * 1.15 };
    { let y0 = Infinity, y1 = -Infinity; for (let i = 1; i < pos.length; i += 3) { if (pos[i] < y0) y0 = pos[i]; if (pos[i] > y1) y1 = pos[i]; }
      const xa = a[0] + (lon0 - 153.0) * kx, xb = a[0] + (lon1 - 153.0) * kx, za = a[1] + (lat0 + 27.7) * kz, zb = a[1] + (lat1 + 27.7) * kz;
      LID.cut = [Math.min(xa, xb), oy + y0 - 40, Math.min(za, zb), Math.max(xa, xb), oy + y1 + 400, Math.max(za, zb)]; }
    const share = Math.round(n / (N * N) * 100);
    note(`${y.year}, ${SIDE >= 1000 ? (SIDE / 1000) + " km" : SIDE + " m"} square${share < 95 ? `, ${share}% covered` : ""}`); lidarShow(); dock(); };
  // (Ash, 12 December 2026: "What I want it to see the lidar piece in place of the model". LiDAR on its own used to hide the whole
  // model, leaving the square alone in the dark; now the model is cut away only inside the square: the ground, roads, buildings,
  // trees and street life, not you, the traffic or the sky)
  const cutPlanes = () => { const c = LID.cut; return c && [[-1, 0, 0, c[0]], [1, 0, 0, -c[3]], [0, -1, 0, c[1]], [0, 1, 0, -c[4]], [0, 0, -1, c[2]], [0, 0, 1, -c[5]]]; };
  let cutOn = false;
  const lidarShow = () => { bareNow = null; if (LID.pts) LID.loading = false;
    if (!LID.on || !LID.pts || LID.view !== "lidar") { m.setPoints?.(null); if (cutOn) { m.setCut?.(null); cutOn = false; } bare(); return; }
    m.setPoints?.({ ...LID.pts, only: false }); const pl = cutPlanes(); if (pl && m.setCut) { m.setCut(pl); cutOn = true; }
    bare(); };
  // the LiDAR stays on in Explore as well as Free view now (it's a small block): going between them only redraws the list
  // (Explore marks the page bswalk; its frame loop rests when nothing moves)
  let walkWas = document.body.classList.contains("bswalk"), frameT = 0;
  const modes = new MutationObserver(() => { const walk = document.body.classList.contains("bswalk"); if (walk === walkWas) return; walkWas = walk;
    bare(); if (list && !list.hidden && list.querySelector("[data-eo]")) host.redraw?.(); });
  modes.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  // each frame (from Services): once you've looked well away from the LiDAR's square, it offers to load there
  let cutT = 0;
  const frame = () => { if (!LID.on || !LID.centre) return; const now = performance.now(); if (now - frameT < 500) return; frameT = now;
    if (cutOn && now - cutT > 2000) { cutT = now; const pl = cutPlanes(); if (pl) m.setCut?.(pl); }
    const [hx, hz] = host.here(), away = Math.hypot(hx - LID.centre[0], hz - LID.centre[1]) > SIDE * 0.4; if (away !== LID.away) { LID.away = away; dock(); } };

  dock();
  return {
    menu, click, active: () => !!on || pick || LID.on, frame,
    isOn: id => LAYERS.includes(id) ? on === id : id === "pick" ? pick : id === "lidar" ? LID.on : false,
    esc: () => { if (ev) { close(); return true; } return false; },
    swapped: () => { bareNow = null; if (on) { shownKey = ""; lay(); } if (LID.on) lidarShow(); bare(); },
    state: () => ({ on, at: { ...at }, pick, evidence: !!ev, shown: shownKey, lidar: LID.on ? { view: LID.view, col: LID.col, years: LID.years.map(y => y.year), year: LID.years[LID.yi]?.year, points: LID.pts ? LID.pts.pos.length / 3 : 0, note: LID.note, away: LID.away, centre: LID.centre, cut: LID.cut, cutOn } : null }),
    open, close,
    // Explore's LiDAR mode (Logan's third choice beside Explore and Free view): on where you look, in Free view; the prefetch; and where
    // it's at, for the button (ready: the square where you look is fetched; loading: it's on and not drawn yet)
    lidarMode: want => { if (!want) { if (LID.on) lidarOff(); return; } if (LID.on) return; const [hx, hz] = host.here(); lidarOn(hx, hz); },
    prefetch: () => { const [hx, hz] = host.here(); prefetch(hx, hz); },
    lidarState: () => { const [hx, hz] = host.here(); return { on: LID.on, shown: LID.on && !!LID.pts && !LID.loading, loading: LID.on && !!LID.loading, ready: covers(hx, hz), fetching: !!PRE.busy, away: LID.on && !!LID.centre && Math.hypot(hx - LID.centre[0], hz - LID.centre[1]) > SIDE * 0.4 }; },
    // the LiDAR button (app.html, #bsLidBtn): the block where you are; again where you are once you've gone from it; off when you're on it
    lidarHere: () => { const [hx, hz] = host.here();
      if (!LID.on) lidarOn(hx, hz); else if (!LID.centre || Math.hypot(hx - LID.centre[0], hz - LID.centre[1]) > SIDE * 0.4) { LID.away = false; dock(); lidarLoad(hx, hz); } else lidarOff();
      return LID.on; },
    dispose: () => { dead = true; LID.run++; modes.disconnect(); pickWatch(false); close(); if (shownKey) m.setOverlay?.(null); if (LID.on) m.setPoints?.(null); if (cutOn) m.setCut?.(null); if (bareNow) m.setBare?.(false); panel.remove(); style.remove(); ctx.eoBtn?.setAttribute("aria-pressed", "false"); },
  };
}

const CSS = `
.bs-eo-dock { pointer-events: auto; margin: 0 0 4px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; min-width: 0; font-size: 0.72rem; color: #fff; }
.bs-eo-dock section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3px; min-width: 0; }
.bs-eo-dock section + section { border-top: 1px solid rgba(255,255,255,.14); padding-top: 5px; }
.bs-eo-row { display: flex; align-items: center; gap: 7px; min-height: 30px; }
.bs-eo-row > i { flex: none; width: 10px; height: 10px; border-radius: 3px; }
.bs-eo-row > i.q { width: auto; height: auto; font-style: normal; font-weight: 800; color: #ffd36b; }
.bs-eo-row b { font-weight: 750; white-space: nowrap; }
.bs-eo-row span { min-width: 0; flex: 1; color: rgba(255,255,255,.78); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bs-eo-btn, .bs-eo-go, .bs-eo-seg button { min-height: 30px; padding: 0 10px; border: 1px solid rgba(255,255,255,.28); border-radius: 15px; background: rgba(255,255,255,.08); color: #fff; font: 650 0.7rem/1 var(--ui); cursor: pointer; white-space: nowrap; }
.bs-eo-btn[aria-pressed="true"], .bs-eo-seg button[aria-pressed="true"] { background: #ffd36b; border-color: #ffd36b; color: #1b1830; }
.bs-eo-go { justify-self: start; background: #ffd36b; border-color: #ffd36b; color: #1b1830; }
.bs-eo-seg { display: flex; gap: 4px; }
.bs-eo-seg button { flex: 1; min-width: 0; padding: 0 4px; }
.bs-eo-seg button:disabled { opacity: .4; cursor: default; }
.bs-eo-x { flex: none; width: 32px; height: 32px; margin: -2px -4px -2px 0; border: 0; border-radius: 50%; background: rgba(255,255,255,.14); color: #fff; font: 700 1.15rem/1 var(--ui); cursor: pointer; }
.bs-eo-x:hover, .bs-eo-btn:hover, .bs-eo-seg button:hover { background-color: rgba(255,255,255,.24); }
.bs-eo-dock input[type=range] { flex: 1; width: 100%; min-width: 0; min-height: 30px; margin: 0; accent-color: #ffd36b; }
.bs-eo-year { display: flex; align-items: center; gap: 8px; min-width: 0; color: rgba(255,255,255,.85); }
.bs-eo-year b { flex: none; min-width: 2.6em; color: #fff; }
.bs-eo-bar { display: block; height: 7px; margin: 2px 0 0; border-radius: 4px; }
.bs-eo-ends { display: flex; justify-content: space-between; gap: 6px; color: rgba(255,255,255,.75); font-size: 0.66rem; }
.bs-svc-list .bs-eo-main { box-shadow: inset 3px 0 0 #ffd36b; }
.bs-svc-list .bs-eo-hd { margin: 10px 0 2px; padding: 0 12px; font-weight: 800; font-size: 0.72rem; text-transform: uppercase; letter-spacing: .04em; color: rgba(255,255,255,.7); }
.bs-svc-list [aria-disabled="true"] { opacity: .6; }
.bs-eo-ev > div { width: min(560px, 100%); }
.bs-eo-evtop { position: sticky; top: -1px; z-index: 1; display: flex; align-items: flex-start; gap: 8px; margin: -4px -4px 0; padding: 4px; background: inherit; }
.bs-eo-evtop h2 { flex: 1; margin: 0 0 2px; }
.bs-eo-ev .bs-eo-x { background: #ecebf2; color: #1b1830; margin: 0; }
.bs-eo-ev .bs-eo-x:hover { background: #dcdae6; }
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
