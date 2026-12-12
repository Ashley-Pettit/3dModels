/*
  Logan LiDAR Viewer: the tile loader. Runs off the main thread so fetching and decoding never stalls the view or the sticks.

  For each square of ground (a web map tile, z/x/y) it fetches:
    - the heights: Queensland's 1 m LiDAR ground (DEM time series), a 129 x 129 grid of 32-bit floats, live from the
      Queensland Government's elevation service;
    - the photo: the Queensland Government's latest aerial photo tile for the same square (and on High quality, the four
      sharper tiles under it, joined into one 512 px picture).
  Squares on the list of ready-made ones (base/, baked by tools/logan/lidar_bake.py: the coarse levels over the whole city) come
  from this site instead, as small compressed files, which is what lets the city show straight away.
  Both are kept in the browser's Cache Storage (llv-tiles-v1), so a square seen before opens instantly and works offline.
  The cache is first in, first out, capped by count (the page sets the cap), and an entry older than 30 days is fetched again.

  Messages in:  { type: "config", cap }  { type: "load", id, z, x, y, n, survey, since, hiPhoto, base, keepBase }  { type: "cancel", id }
                (since: for Change, an earlier survey's year, whose heights come back as h0)
                { type: "clear" }  { type: "usage" }
  Messages out: { type: "tile", id, h, lo, hi, ok, photo, h0 }  (h, h0: Float32Array, photo: ImageBitmap, Blob or null)
                { type: "fail", id, why }  { type: "usage", count, bytes }  { type: "cleared" }
*/
"use strict";

const QLD = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/";
const DEM = QLD + "Elevation/DEM_TimeSeries_AllUsers/ImageServer/exportImage";
const PHOTO = QLD + "Basemaps/LatestStateProgram_AllUsers/ImageServer/tile";
const CACHE = "llv-tiles-v1";
const MAX_AGE = 30 * 864e5;
const R = 6378137, WORLD = 2 * Math.PI * R;

let cap = 600;
let cacheOk = typeof caches !== "undefined";
let count = -1;
let evicting = Promise.resolve();
const jobs = new Map();

onmessage = (e) =>
{
  const m = e.data;
  if (m.type === "config") { cap = Math.max(50, m.cap | 0); }
  else if (m.type === "load") { load(m); }
  else if (m.type === "cancel") { const ac = jobs.get(m.id); if (ac) ac.abort(); jobs.delete(m.id); }
  else if (m.type === "clear") { clearCache(); }
  else if (m.type === "usage") { usage(); }
};

/** The square's bounds in Web Mercator metres. */
function boundsOf(z, x, y)
{
  const s = WORLD / 2 ** z;
  return { mx0: -WORLD / 2 + x * s, my0: WORLD / 2 - y * s, s };
}

/** The heights request: a height every s / (n - 1), the box widened half a step each way so the first and last fall on the edges. */
function heightsUrl(m)
{
  const { mx0, my0, s } = boundsOf(m.z, m.x, m.y), p = s / (m.n - 1);
  // the LiDAR surveys (1 and 2 m); at level 12 and above the service won't mosaic them over a square that big, so the state's
  // coarser ground models fill those (the far distance only)
  const where = (m.z <= 12 ? "res_value <= 30" : "res_value <= 2") + (m.survey && m.z > 12 ? " AND year <= " + m.survey : "");
  const u = new URL(DEM);
  u.search = new URLSearchParams({
    bbox: [mx0 - p / 2, my0 - s - p / 2, mx0 + s + p / 2, my0 + p / 2].map((v) => v.toFixed(2)).join(","),
    bboxSR: "3857", imageSR: "3857", size: m.n + "," + m.n, format: "bsq", pixelType: "F32", noData: "-9999",
    interpolation: "RSP_BilinearInterpolation", f: "image",
    mosaicRule: JSON.stringify({ mosaicMethod: "esriMosaicAttribute", sortField: "year", sortValue: "2100", ascending: true, where })
  }).toString();
  return u.href;
}

/** A response from the cache if we have a fresh one, otherwise from the network (and then kept). Returns an ArrayBuffer. */
async function cachedBytes(url, signal, keepIt = true)
{
  let c = null;
  if (cacheOk && keepIt)
  {
    try
    {
      c = await caches.open(CACHE);
      const hit = await c.match(url);
      if (hit)
      {
        const saved = Date.parse(hit.headers.get("x-saved") || "");
        if (saved && Date.now() - saved < MAX_AGE) return { bytes: await hit.arrayBuffer(), type: hit.headers.get("content-type") || "", cached: true };
      }
    }
    catch (err) { cacheOk = false; c = null; }
  }
  const r = await fetch(url, { signal, mode: "cors", credentials: "omit" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const type = r.headers.get("content-type") || "";
  const bytes = await r.arrayBuffer();
  if (c && bytes.byteLength > 0) keep(c, url, bytes, type);
  return { bytes, type, cached: false };
}

/** Keep a copy, then let the oldest go once over the cap (one eviction at a time). */
function keep(c, url, bytes, type)
{
  evicting = evicting.then(async () =>
  {
    try
    {
      await c.put(url, new Response(bytes.slice(0), { headers: { "content-type": type, "x-saved": new Date().toISOString() } }));
      if (count < 0) count = (await c.keys()).length; else count++;
      if (count > cap)
      {
        const keys = await c.keys();
        const drop = keys.slice(0, keys.length - Math.floor(cap * 0.85));
        for (const k of drop) await c.delete(k);
        count = keys.length - drop.length;
      }
    }
    catch (err) { /* storage full or not allowed: carry on without keeping it */ }
  });
}

/** The heights as floats, with anything that isn't ground marked -9999, and their range. */
async function heights(m, signal)
{
  const { bytes } = await cachedBytes(heightsUrl(m), signal);
  const need = m.n * m.n;
  if (bytes.byteLength < need * 4) throw new Error("short heights");
  const h = new Float32Array(bytes.slice(0, need * 4));
  let lo = Infinity, hi = -Infinity, ok = 0;
  for (let i = 0; i < need; i++)
  {
    const v = h[i];
    if (v > -50 && v < 2000) { ok++; if (v < lo) lo = v; if (v > hi) hi = v; }
    else h[i] = -9999;
  }
  return { h, lo: ok ? lo : 0, hi: ok ? hi : 0, ok };
}

async function photoTile(z, x, y, signal)
{
  const { bytes, type } = await cachedBytes(PHOTO + "/" + z + "/" + y + "/" + x, signal);
  return new Blob([bytes], { type: type || "image/jpeg" });
}

/** The aerial photo for the square: one tile, or on High quality the four sharper tiles under it in one 512 px picture. */
async function photo(m, signal)
{
  const canBitmap = typeof createImageBitmap === "function";
  if (m.hiPhoto && canBitmap && typeof OffscreenCanvas === "function")
  {
    try
    {
      const parts = await Promise.all([0, 1, 2, 3].map((q) => photoTile(m.z + 1, m.x * 2 + (q & 1), m.y * 2 + (q >> 1), signal).then((b) => createImageBitmap(b))));
      const cv = new OffscreenCanvas(512, 512), g = cv.getContext("2d");
      parts.forEach((b, q) => { g.drawImage(b, (q & 1) * 256, (q >> 1) * 256, 256, 256); b.close(); });
      return cv.transferToImageBitmap();
    }
    catch (err) { if (signal.aborted) throw err; /* fall back to the one tile */ }
  }
  const blob = await photoTile(m.z, m.x, m.y, signal);
  if (!canBitmap) return blob;
  try { return await createImageBitmap(blob); }
  catch (err) { return blob; }
}

/** A ready-made square's heights (see tools/logan/lidar_bake.py for the format). */
async function decodeHeights(buf, n)
{
  const dv = new DataView(buf), magic = String.fromCharCode(...new Uint8Array(buf, 0, 4));
  const nn = dv.getUint16(4, true), lo0 = dv.getFloat32(8, true), step = dv.getFloat32(12, true), n2 = nn * nn;
  if (nn !== n) throw new Error("size " + nn);
  let q;
  if (magic === "LLH1") q = new Uint16Array(buf.slice(16, 16 + n2 * 2));
  else if (magic === "LLH2")
  {
    if (typeof DecompressionStream !== "function") throw new Error("no DecompressionStream");
    const s = new Blob([new Uint8Array(buf, 16)]).stream().pipeThrough(new DecompressionStream("deflate"));
    const p = new Uint8Array(await new Response(s).arrayBuffer());
    if (p.length < n2 * 2) throw new Error("short");
    q = new Uint16Array(n2);
    for (let j = 0; j < n; j++)
    {
      const r = j * n;
      let v = (p[r] << 8) | p[n2 + r];
      if (j) v = (q[r - n] + v) & 65535;
      q[r] = v;
      for (let i = 1; i < n; i++) { v = (v + ((p[r + i] << 8) | p[n2 + r + i])) & 65535; q[r + i] = v; }
    }
  }
  else throw new Error("not a heights file");
  const h = new Float32Array(n2);
  let lo = Infinity, hi = -Infinity, ok = 0;
  for (let i = 0; i < n2; i++)
  {
    if (q[i] === 65535) { h[i] = -9999; continue; }
    const v = lo0 + q[i] * step;
    h[i] = v; ok++;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return { h, lo: ok ? lo : 0, hi: ok ? hi : 0, ok };
}

async function fromBase(m, signal)
{
  const root = new URL("../base/" + m.z + "/" + m.x + "_" + m.y, self.location.href).href, v = m.base ? "?" + m.base : "";
  const [hb, pb] = await Promise.all([cachedBytes(root + ".h" + v, signal, m.keepBase), cachedBytes(root + ".jpg" + v, signal, m.keepBase)]);
  const hs = await decodeHeights(hb.bytes, m.n);
  let ph = new Blob([pb.bytes], { type: "image/jpeg" });
  if (typeof createImageBitmap === "function") { try { ph = await createImageBitmap(ph); } catch (err) { /* the page decodes it */ } }
  return [hs, ph];
}

/** For Change: the earlier survey's heights here (not at level 12, where the coarse ground models stand in and have no years). */
async function earlier(m, signal)
{
  if (!m.since || m.z <= 12) return null;
  try { return (await heights({ ...m, survey: m.since }, signal)).h; }
  catch (err) { if (signal.aborted) throw err; return null; }
}

async function load(m)
{
  const ac = new AbortController();
  jobs.set(m.id, ac);
  try
  {
    if (m.base)
    {
      let got = null;
      try { got = await fromBase(m, ac.signal); }
      catch (err) { if (ac.signal.aborted) return; /* not there or not readable here: fetch it live */ }
      if (got)
      {
        const [hs, ph] = got;
        const h0 = await earlier(m, ac.signal);
        if (ac.signal.aborted) { if (ph && ph.close) ph.close(); return; }
        const transfer = [hs.h.buffer];
        if (h0) transfer.push(h0.buffer);
        if (ph && typeof ImageBitmap !== "undefined" && ph instanceof ImageBitmap) transfer.push(ph);
        postMessage({ type: "tile", id: m.id, h: hs.h, lo: hs.lo, hi: hs.hi, ok: hs.ok, photo: ph, h0, base: true }, transfer);
        return;
      }
    }
    const [hs, ph, h0] = await Promise.all([heights(m, ac.signal), photo(m, ac.signal).catch((err) => { if (ac.signal.aborted) throw err; return null; }), earlier(m, ac.signal)]);
    if (ac.signal.aborted) { if (ph && ph.close) ph.close(); return; }
    const transfer = [hs.h.buffer];
    if (h0) transfer.push(h0.buffer);
    if (ph && typeof ImageBitmap !== "undefined" && ph instanceof ImageBitmap) transfer.push(ph);
    postMessage({ type: "tile", id: m.id, h: hs.h, lo: hs.lo, hi: hs.hi, ok: hs.ok, photo: ph, h0 }, transfer);
  }
  catch (err)
  {
    if (!ac.signal.aborted) postMessage({ type: "fail", id: m.id, why: String(err && err.message || err) });
  }
  finally { jobs.delete(m.id); }
}

async function clearCache()
{
  try { await caches.delete(CACHE); } catch (err) { /* nothing to clear */ }
  count = 0;
  postMessage({ type: "cleared" });
}

async function usage()
{
  let n = 0, bytes = 0;
  try
  {
    if (cacheOk)
    {
      const c = await caches.open(CACHE);
      n = (await c.keys()).length;
      count = n;
    }
    if (self.navigator && navigator.storage && navigator.storage.estimate) bytes = (await navigator.storage.estimate()).usage || 0;
  }
  catch (err) { /* not available */ }
  postMessage({ type: "usage", count: n, bytes });
}
