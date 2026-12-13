// Explore Inverloch's Satellite button: satellite, heat and moisture laid over the ground, each with its dates (town3d/inverloch/eo/README.md).
// Ash, 10 December 2026: "Can you add pipes and satellite into Inverloch?". The same layers and look as Logan's (town3d/logan/eo/eo.mjs),
// from tools/eo/inverloch/fetch.py, without Logan's Queensland-only parts (ground change, Inspect's QLD evidence).
// LiDAR here (Ash, 12 December 2026: "I want the lidar to work like it does in logan"): Geoscience Australia's 5 m LiDAR ground, a 600 m
// square where you are in place of the model, from town3d/lidar/lidar.mjs. Off since 13 December 2026 (Ash: "Lidar in Inverloch is no
// good, remove. Only from Inverloch"): WITH_LIDAR below, and no lidar in Inverloch's TOWNS entry in app.html, so no LiDAR button either.
// What's on shows in the card under the top buttons, with its date slider and an X. No touch or pointer listeners.
const RAMP = {
  heat: [[0, [44, 123, 182]], [0.25, [171, 217, 233]], [0.5, [255, 255, 191]], [0.75, [253, 174, 97]], [1, [215, 25, 28]]],
  wet: [[-0.3, [140, 81, 10]], [-0.1, [223, 194, 125]], [0.1, [166, 217, 106]], [0.3, [26, 150, 65]], [0.5, [33, 102, 172]]],
};
const LAYERS = ["sat", "heat", "wet"];
const BLURB = {
  sat: "Sentinel-2 satellite photo, 10 m. Slide through the dates to see what's changed",
  heat: "Landsat surface temperature on a clear day, about 30 m (100 m sensor). Red is hotter than the rest of Inverloch that day",
  wet: "Moisture index (NDMI) from Sentinel-2, 20 m. Brown is dry ground or stressed plants, green healthy, blue wet",
};
const COLOUR = { sat: "#7fa7c9", heat: "#f46d43", wet: "#1a9641" };

export async function create(ctx, host) {
  const { m, base, toast, esc, touch, T, F, ground } = ctx;
  const root = new URL("../eo/", base);
  const index = await fetch(new URL("eo.json", root), { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("eo.json " + r.status); return r.json(); });
  if (!m.setOverlay) throw new Error("This model can't lay a picture over the ground");
  const L = index.layers;
  let on = null, dead = false, busy = 0, lid = null;
  const freeView = () => !T?.walk;
  // the pictures show on the bare ground in Free view: the model (buildings, roads, paving, trees, cars) goes while one is on, as Logan's
  // does (Ash, 10 December 2026, of Logan's: "If I select satellite auto go to free view and hide the model, show sat images"; and 12
  // December 2026, of these: "Check how lidar and sat works in inverloch. feels buggy": in town the picture was under the roads, the
  // paving and the buildings, so a layer barely changed anything). Not while the LiDAR is on, which shows in place of the model; in
  // Explore the model stays, the picture under it. setBare is the model's (tools/lidar/model_lidar.py, inverloch-model ?v=75)
  let bareNow = null; const bare = () => { const want = !!on && freeView() && !lid?.active(); if (want === bareNow) return; bareNow = want; m.setBare?.(want); };
  // (the LiDAR: if its module can't load, the layers work as before without it. Inverloch's model stands its ground 1.5 times as tall as
  // life, Mn in its bundle, so the LiDAR's heights are drawn 1.5 times too; its Satellite colours are the latest satellite picture here)
  const WITH_LIDAR = false;  // (nothing of the LiDAR is fetched: Moorooka and Logan keep theirs)
  lid = !WITH_LIDAR ? null : await import(new URL("../../lidar/lidar.mjs?v=5", root).href)
    .then(M => M.create(ctx, { here: () => host.here(), changed: () => { bare(); host.changed?.(); } }, { src: "vic", at: [-38.6335, 145.7277], yScale: 1.5,
      sat: L.sat?.dates?.length ? { url: new URL(L.sat.dates[L.sat.dates.length - 1].file, root).href, bb: index.bbox, credit: L.sat.credit } : null }))
    .catch(e => { console.warn("Satellite: the LiDAR couldn't load", e); return null; });
  const at = Object.fromEntries(LAYERS.map(k => [k, L[k].dates.length - 1]));
  const show = { sat: 1, heat: 0.85, wet: 0.85 }, strength = k => show[k];
  const day = iso => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };
  const label = (k, i = at[k]) => day(L[k].dates[i].d);
  const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);

  // ---- pictures ----
  const load = src => new Promise((ok, fail) => { const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); im.onerror = () => fail(new Error("Couldn't load " + src)); im.src = src; });
  const ramp = (stops, v) => { if (v <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) {
    const [a0, c0] = stops[i - 1], [a1, c1] = stops[i], t = (v - a0) / (a1 - a0); return [0, 1, 2].map(j => c0[j] + (c1[j] - c0[j]) * t); } return stops[stops.length - 1][1]; };
  // a data layer's grey picture made into colours, a slice at a time so a frame is never held up for long. Values, then the colour
  const valueOf = { heat: g => (g - 1) / 4, wet: g => (g - 1) / 127 - 1 };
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

  // ---- what's on, on the screen: in the card under the top buttons, with an X ----
  const panel = document.createElement("div"); panel.className = "bs-eo-dock"; panel.hidden = true; ctx.card.prepend(panel);
  const pressed = () => ctx.eoBtn?.setAttribute("aria-pressed", String(!!on));
  const x = (what, lab) => `<button type="button" class="bs-eo-x" data-dock="${what}" aria-label="${esc(lab)}" title="${esc(lab)}">×</button>`;
  const layerHtml = () => { const k = on, d = L[k].dates[at[k]], n = L[k].dates.length;
    const bar = k === "heat" ? `linear-gradient(90deg,${RAMP.heat.map(s => `rgb(${s[1]})`).join(",")})` : k === "wet" ? `linear-gradient(90deg,${RAMP.wet.map(s => `rgb(${s[1]})`).join(",")})` : "";
    const ends = k === "heat" ? [`${d.p5.toFixed(0)}°C`, `${d.p95.toFixed(0)}°C`] : k === "wet" ? ["dry", "wet"] : null;
    return `<section data-sec="layer"><div class="bs-eo-row"><i style="background:${COLOUR[k]}"></i><b>${esc(L[k].name)}</b><span data-eo-day>${esc(label(k))}${layNote ? " · " + esc(layNote) : ""}</span>${x("off", "Turn " + L[k].name.toLowerCase() + " off")}</div>`
      + (n > 1 ? `<div class="bs-eo-row"><input type="range" data-dock-date min="0" max="${n - 1}" step="1" value="${at[k]}" aria-label="${esc(L[k].name)} date" aria-valuetext="${esc(label(k))}"></div>`
        + `<small class="bs-eo-ends"><span>${esc(label(k, 0))}</span><span>${esc(label(k, n - 1))}</span></small>` : "")
      + (ends ? `<i class="bs-eo-bar" style="background:${bar}"></i><small class="bs-eo-ends"><span>${ends[0]}</span>${k === "heat" ? `<span>${esc(d.sensor)}, Inverloch's median ${d.p50.toFixed(0)}°C</span>` : ""}<span>${ends[1]}</span></small>` : "")
      + `</section>`; };
  const dock = () => { pressed(); if (dead) return; const html = on ? layerHtml() : "";
    panel.hidden = !html; if (panel.dataset.html !== html) { panel.dataset.html = html; panel.innerHTML = html; } host.changed?.(); };
  panel.onclick = e => { const b = e.target.closest("[data-dock]"); if (!b) return; if (b.dataset.dock === "off") { on = null; lay(); } host.changed?.(); };
  panel.oninput = e => { const el = e.target; if (el.matches("[data-dock-date]") && on) { at[on] = +el.value; const t = panel.querySelector("[data-eo-day]"); if (t) t.textContent = label(on); el.setAttribute("aria-valuetext", label(on)); } };
  panel.onchange = e => { const el = e.target; if (el.matches("[data-dock-date]") && on) { at[on] = +el.value; lay(); } };

  // ---- the list (the Satellite button's): it turns a layer on; what's on is changed and turned off on the screen ----
  // (no satellite, heat or moisture in Inverloch's Layers: Ash, 12 December 2026, "Inverloch remove satitile". This module stays for the LiDAR
  // button, whose colours are the latest satellite picture; the list part below is kept for if they come back, but not shown)
  const SHOW_LAYERS = false;
  const menu = () => !SHOW_LAYERS ? (lid && !ctx.lidarButton ? `<p class="bs-eo-hd">In 3D</p>` + lid.menu() + `<p>${esc(lid.credit)}. A guide only.</p>` : "") : `<p class="bs-eo-hd">Over the ground</p>`
    + LAYERS.map(k => `<button type="button" role="menuitemcheckbox" aria-checked="${on === k}" data-eo="${k}"><i style="background:${COLOUR[k]}"></i>${esc(L[k].name)}<small>${esc(BLURB[k])}. ${L[k].dates.length} dates, ${esc(label(k, 0))} to ${esc(label(k, L[k].dates.length - 1))}</small></button>`).join("")
    // (no LiDAR here where it has a button of its own, as in Logan's: Inverloch's has, since 12 December 2026)
    + (lid && !ctx.lidarButton ? `<p class="bs-eo-hd">In 3D</p>` + lid.menu() : "")
    + `<p>${esc([L.sat.credit, L.heat.credit, L.wet.credit, ...(lid && !ctx.lidarButton ? [lid.credit] : [])].join(". "))}. A guide only.</p>`;
  const click = id => {
    if (id === "lidar" && lid) { lid.toggle(); return true; }
    if (!LAYERS.includes(id)) return false;
    on = on === id ? null : id;
    // (to Free view, up where a 10 m satellite picture reads: about 300 m over the ground, looking down, as Logan's does)
    if (on && !freeView()) { T?.toMode?.(false); setTimeout(() => { try { if (dead || !on || !F) return; const g = ground(F.pos.x, F.pos.z); if (F.pos.y - g < 250) { T.tween = null; F.pos.y = g + 300; F.pitch = Math.min(F.pitch, -0.9); } } catch {} }, 450); }
    lay(); return true; };

  // (Explore marks the page bswalk: going between it and Free view shows or hides the model again)
  const modes = new MutationObserver(() => bare()); modes.observe(document.body, { attributes: true, attributeFilter: ["class"] });

  dock();
  return {
    menu, click, active: () => !!on || !!lid?.active(), frame: () => lid?.frame(),
    isOn: id => id === "lidar" ? !!lid?.active() : on === id,
    esc: () => false,
    swapped: () => { bareNow = null; if (on) { shownKey = ""; lay(); } lid?.swapped(); bare(); },  // (a sharper model: bare again if it was)
    state: () => ({ on, at: { ...at }, shown: shownKey, bare: !!bareNow, lidar: lid?.info() ?? null }),
    // the LiDAR button (app.html, #bsLidBtn), through Services: the square where you are, and where it's at
    lidarHere: () => lid ? lid.here() : null, lidarState: () => lid?.state() ?? null,
    dispose: () => { dead = true; modes.disconnect(); lid?.dispose(); if (bareNow) m.setBare?.(false); if (shownKey) m.setOverlay?.(null); panel.remove(); style.remove(); ctx.eoBtn?.setAttribute("aria-pressed", "false"); },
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
