/*
  Logan LiDAR Viewer: the view, the controls and the screen around them.

  The ground is Queensland's 1 m LiDAR survey (the DEM time series), drawn as a solid surface by js/gl.js (a small WebGL 2
  renderer, so the app doesn't wait on three.js): each web map square (z/x/y) is one shared grid bent to its own heights in the
  vertex shader, coloured by the aerial photo, by height or as shaded relief. Big squares far away, 1 m ones close by, fetched as
  you look (by js/tiles-worker.js, off the main thread) and let go when you leave. The coarse squares over the whole city are
  ready-made files on this site (base/, tools/logan/lidar_bake.py), so the city shows at once while the sharp ones stream in.

  What keeps it light on a phone (README.md has the numbers):
    - it only draws when something changed (the camera moved, a square arrived, a setting changed), so a still view costs nothing;
    - the screen resolution drops when frames run slow and comes back when they're quick (Detail: Auto);
    - squares far away use a coarser grid, and only a capped number are held at once;
    - at most a couple of new squares are handed to the GPU each frame, so arrivals never stall a gesture;
    - fetching, caching and decoding happen in a worker; every touch and pointer listener is passive.
*/
import { createView, camera as makeCamera, boxInView, project, rayThrough } from "./gl.js";
import { createServices } from "./services.js";

const $ = (id) => document.getElementById(id);
const meta = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || "";
const PASSIVE = { passive: true };
const touch = matchMedia("(pointer: coarse)").matches;
const desk = window.desktopApp || null;                        // the PC app's bridge (desktop/logan-lidar/preload.js)
const COMMIT = /^__/.test(meta("llv-commit")) ? "dev" : meta("llv-commit");
const BUILD = /^__/.test(meta("llv-build")) ? "dev" : meta("llv-build");
document.body.classList.toggle("touch", touch);
document.body.classList.toggle("desk", !!desk);

// ---------------------------------------------------------------------------------------------------------------------------------
// Where things are: Logan's own frame (town3d/logan/map.json), x east and z south in metres, as Explore Logan places things,
// so a spot carries over to Explore and back.
const O = [153.045, -27.7625], MPD = [98576.65, 110815.62];
const toXZ = (lat, lon) => [(lon - O[0]) * MPD[0], -(lat - O[1]) * MPD[1]];
const toLL = (x, z) => [O[1] - z / MPD[1], O[0] + x / MPD[0]];
const R = 6378137, WORLD = 2 * Math.PI * R;
const mercX = (lon) => R * lon * Math.PI / 180;
const mercY = (lat) => R * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
const latOf = (my) => (2 * Math.atan(Math.exp(my / R)) - Math.PI / 2) * 180 / Math.PI;
const lonOf = (mx) => mx / R * 180 / Math.PI;
const QLD_BOX = [137.9, -29.2, 153.6, -9.0];                   // roughly Queensland, where the survey is

const Z0 = 12, ZMAX = 18, N = 129;                             // squares from about 8.7 km down to about 135 m, a height every metre

// How much to draw: the split distance (in squares), the grid far away and close by, the sharpest screen resolution, how many squares
// are held at once, fetched at once and kept on the device, and whether close squares get the sharper 512 px photo.
const QUALITY =
{
  low:      { k: 1.0,  far: 33,  near: 65,  pr: 1,   cap: 70,  par: 4, store: 400,  hiPhoto: false, uploads: 2 },
  balanced: { k: 1.3,  far: 65,  near: 129, pr: 1.5, cap: 130, par: 5, store: 900,  hiPhoto: false, uploads: 2 },
  high:     { k: 1.75, far: 129, near: 129, pr: 2,   cap: 220, par: 6, store: 4000, hiPhoto: true,  uploads: 4 },
  // the PC app: more squares held and kept, sharper further out, and the view reaching further before it fades
  pc:       { k: 2.0,  far: 129, near: 129, pr: 2,   cap: 340, par: 8, store: 9000, hiPhoto: true,  uploads: 6, reach: 1.3 }
};

// ---------------------------------------------------------------------------------------------------------------------------------
// Settings, kept on this device; a shared link's settings win.
const P = new URLSearchParams(location.search);
const saved = (() => { try { return JSON.parse(localStorage.getItem("llv-settings") || "{}"); } catch (e) { return {}; } })();
const settings =
{
  colour: [0, 1, 3].includes(+(P.get("colour") ?? saved.colour ?? 0)) ? +(P.get("colour") ?? saved.colour ?? 0) : 0,
  since: (P.get("since") ?? saved.since ?? "").toString().replace(/\D/g, "").slice(0, 4),
  exag: [1, 2, 4].includes(+(P.get("exag") ?? saved.exag)) ? +(P.get("exag") ?? saved.exag) : 2,
  quality: ["auto", "low", "balanced", "high"].includes(saved.quality) ? saved.quality : "auto",
  names: saved.names !== false,
  over: ["sat", "heat", "wet", "change"].includes(saved.over) ? saved.over : "",   // (a flood isn't brought back: its notice comes first)
  svc: new Set(Array.isArray(saved.svc) ? saved.svc : []),
  here: saved.here === true,
  survey: (P.get("survey") ?? "").replace(/\D/g, "").slice(0, 4)
};
const keepSettings = () => { try { localStorage.setItem("llv-settings", JSON.stringify({ colour: settings.colour, exag: settings.exag, quality: settings.quality, names: settings.names, over: settings.over, since: settings.since, svc: [...(settings.svc || [])], here: !!settings.here })); } catch (e) { /* private mode */ } };
const ex = () => settings.exag;

// Auto picks Balanced on a phone and Sharp on a computer, then the resolution follows the frame rate; if even the lowest resolution
// is slow, Auto drops to Light.
const autoStart = desk ? "pc" : touch ? "balanced" : "high";
let autoLevel = autoStart;
const level = () => settings.quality === "auto" ? autoLevel : settings.quality;
let Q = QUALITY[level()];

// ---------------------------------------------------------------------------------------------------------------------------------
// The view
const canvas = $("view");
const SKY = [0xD4 / 255, 0xE9 / 255, 0xF3 / 255];               // Carolina Blue 30%
let view = null;
try { view = createView(canvas, { antialias: !touch, sky: SKY }); }
catch (err) { console.error(err); }
if (!view)
{
  $("status").hidden = false; $("status").querySelector(".spin").hidden = true;
  $("statusText").textContent = "This device can't show the 3D ground: it needs WebGL 2.";
  throw new Error("WebGL 2 is needed");
}
const FOV = 60;
let cam3 = null;                                                // this frame's camera maths (gl.js camera())
let prMax = 1, prNow = 1, aspect = 1;
const setPR = (v) => { prNow = v; fit(); };
function fit()
{
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  aspect = w / h;
  view.resize(w, h, prNow);
  needsDraw = true;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The squares
const tiles = new Map();                                        // "z/x/y" -> square
const jobs = new Map();                                         // worker job id -> square
const arrived = [];                                             // squares the worker has sent, waiting to go to the GPU
const key = (z, x, y) => z + "/" + x + "/" + y;
let gen = 0, seq = 0, inflight = 0, frameNo = 0, needsDraw = true, needsPlan = true, queue = [], drawn = [];
let groundGuess = 30;
const range = [0, 80];

function boundsOf(z, x, y)
{
  const s = WORLD / 2 ** z, mx0 = -WORLD / 2 + x * s, my0 = WORLD / 2 - y * s;
  const [x0, z0] = toXZ(latOf(my0), lonOf(mx0)), [x1, z1] = toXZ(latOf(my0 - s), lonOf(mx0 + s));
  return [x0, z0, x1, z1];
}
function tileAt(z, lat, lon)
{
  const n = 2 ** z;
  return [Math.floor((mercX(lon) + WORLD / 2) / WORLD * n), Math.floor((WORLD / 2 - mercY(lat)) / WORLD * n)];
}
function get(z, x, y)
{
  const k = key(z, x, y);
  let t = tiles.get(k);
  if (!t) { t = { z, x, y, box: boundsOf(z, x, y), state: "new", seen: 0 }; tiles.set(k, t); }
  return t;
}
const meshSize = (t) => t.z >= ZMAX - 1 ? Q.near : Q.far;

// the ready-made squares on this site (base/index.json): which there are
const baseSet = new Set();
let baseVer = "", baseReady = false;
setTimeout(() => { baseReady = true; }, 1500);
fetch("base/index.json").then((r) => r.json()).then((d) =>
{
  for (const [z, list] of Object.entries(d.levels || {})) for (const [x, y] of list) baseSet.add(z + "/" + x + "/" + y);
  baseVer = String(d.version || Object.values(d.levels || {}).reduce((a, l) => a + l.length, 0));
  baseReady = true;
  // squares asked for live before the list came: ask again from the site
  for (const t of tiles.values()) if (t.state === "loading" && baseSet.has(key(t.z, t.x, t.y))) { drop(t); }
  needsPlan = true;
}).catch(() => { baseReady = true; /* no ready-made squares: everything comes live */ });

const worker = new Worker(new URL("./tiles-worker.js", import.meta.url));
worker.postMessage({ type: "config", cap: Q.store });
worker.onmessage = (e) =>
{
  const m = e.data;
  if (m.type === "tile" || m.type === "fail")
  {
    const t = jobs.get(m.id);
    jobs.delete(m.id);
    if (t && t.id === m.id) inflight--;
    if (!t || t.id !== m.id || t.state !== "loading" || tiles.get(key(t.z, t.x, t.y)) !== t)
    {
      if (m.photo && m.photo.close) m.photo.close();
    }
    else if (m.type === "fail") { t.state = "failed"; t.failedAt = performance.now(); }
    else { t.state = "arrived"; arrived.push([t, m]); }
    needsPlan = true;
    pump();
  }
  else if (m.type === "usage") { showUsage(m); }
  else if (m.type === "cleared") { toast("Saved map cleared."); worker.postMessage({ type: "usage" }); }
};

function load(t)
{
  t.state = "loading"; t.id = ++seq; jobs.set(t.id, t); inflight++;
  const base = !settings.survey && baseSet.has(key(t.z, t.x, t.y)) ? "v=" + baseVer : "";
  worker.postMessage({ type: "load", id: t.id, z: t.z, x: t.x, y: t.y, n: N, survey: settings.survey, since: settings.colour === 3 ? sinceYear() : "", hiPhoto: Q.hiPhoto && t.z >= ZMAX - 1, base, keepBase: !desk });
}
function drop(t)
{
  if (t.state === "loading") { worker.postMessage({ type: "cancel", id: t.id }); jobs.delete(t.id); inflight--; }
  if (t.gpu) { view.deleteTile(t.gpu); t.gpu = null; }
  t.state = "gone";
  tiles.delete(key(t.z, t.x, t.y));
}

/** Hand a square the worker sent to the GPU (a few each frame). */
async function upload(t, m)
{
  let photo = m.photo || null;
  if (photo && !(typeof ImageBitmap !== "undefined" && photo instanceof ImageBitmap))
  {
    try { photo = await createImageBitmap(photo); }
    catch (err) { photo = null; }
    if (t.state !== "arrived") { if (photo && photo.close) photo.close(); return; }
  }
  t.h = m.h; t.lo = m.lo; t.hi = m.hi; t.empty = !m.ok; t.n = N; t.mm = meshSize(t);
  t.gpu = view.makeTile(m.h, N, photo, m.h0 || null);
  if (photo && photo.close) photo.close();                     // the GPU has its own copy now
  t.state = "ready";
  needsPlan = true;
}

// Which squares to draw: a square splits into its four when you're close to it, and a square still loading is covered by the one
// above it until all four of it are in, so the ground never has holes while it sharpens.
const bmin = [0, 0, 0], bmax = [0, 0, 0];
function distTo(t, cx, cy, cz, e)
{
  const [x0, z0, x1, z1] = t.box, dx = Math.max(x0 - cx, 0, cx - x1), dz = Math.max(z0 - cz, 0, cz - z1);
  const lo = (t.state === "ready" ? t.lo : groundGuess) * e, hi = (t.state === "ready" ? t.hi : groundGuess) * e;
  return Math.hypot(dx, Math.max(lo - cy, 0, cy - hi), dz);
}
function inView(t, e)
{
  const lo = (t.state === "ready" ? t.lo : groundGuess - 60) * e - 50, hi = (t.state === "ready" ? t.hi : groundGuess + 150) * e + 5;
  bmin[0] = Math.min(t.box[0], t.box[2]); bmin[1] = lo; bmin[2] = Math.min(t.box[1], t.box[3]);
  bmax[0] = Math.max(t.box[0], t.box[2]); bmax[1] = hi; bmax[2] = Math.max(t.box[1], t.box[3]);
  return boxInView(cam3, bmin, bmax);
}
function plan(t, out, want, cx, cy, cz, e)
{
  t.seen = frameNo;
  const size = Math.abs(t.box[2] - t.box[0]);
  const d = t.z < ZMAX ? distTo(t, cx, cy, cz, e) : Infinity;
  // split close in, or a little further when the four sharper squares are already here (so a square once sharp stays sharp)
  const split = d < kNow * size || (d < Q.k * size && kids(t));
  if (!split) { if (t.state === "ready") { out.push(t); return true; } want.push(t); return false; }
  const sub = [];
  let all = true;
  for (let q = 0; q < 4; q++)
  {
    const c = get(t.z + 1, t.x * 2 + (q & 1), t.y * 2 + (q >> 1));
    if (!inView(c, e)) { c.seen = frameNo; continue; }
    all = plan(c, sub, want, cx, cy, cz, e) && all;
  }
  if (all) { out.push(...sub); return true; }
  if (t.state === "ready") { out.push(t); return true; }
  want.push(t); out.push(...sub);
  return false;
}
let kNow = 1;
const kStart = () => Q.k * (touch ? 0.5 : 0.75);
function kids(t)
{
  for (let q = 0; q < 4; q++) { const c = tiles.get(key(t.z + 1, t.x * 2 + (q & 1), t.y * 2 + (q >> 1))); if (!c || c.state !== "ready") return false; }
  return true;
}
function pump()
{
  while (inflight < Q.par && queue.length)
  {
    const t = queue.shift();
    if (tiles.get(key(t.z, t.x, t.y)) !== t) continue;
    if (t.state === "new" || (t.state === "failed" && performance.now() - t.failedAt > 15000)) load(t);
  }
  status();
}
function choose()
{
  frameNo++;
  const e = ex(), cx = cam.x, cy = cam.y, cz = cam.z;
  const [lat, lon] = toLL(cx, cz), [tx, ty] = tileAt(Z0, lat, lon), out = [], want = [];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++)
  {
    const t = get(Z0, tx + i, ty + j);
    if (!inView(t, e) && (i || j)) { t.seen = frameNo; continue; }
    plan(t, out, want, cx, cy, cz, e);
  }
  const next = out.filter((t) => !t.empty);
  const before = new Set(drawn);
  let changed = next.length !== drawn.length;
  for (const t of next) if (!before.has(t)) changed = true;
  drawn = next;
  // what's wanted, the big squares first (so the whole view fills quickly, then sharpens), nearest first within a size
  want.sort((a, b) => a.z - b.z || distTo(a, cx, cy, cz, e) - distTo(b, cx, cy, cz, e));
  queue = want;
  // a square that is loading but no longer wanted is stopped, so the worker spends its time on what's in view
  const wanted = new Set(want);
  for (const t of jobs.values()) if (!wanted.has(t) && t.seen < frameNo) drop(t);
  pump();
  // let go of squares not seen for a while, the oldest first, once over the cap
  if (tiles.size > Q.cap)
  {
    const old = [...tiles.values()].filter((t) => t.seen < frameNo && t.state !== "loading").sort((a, b) => a.seen - b.seen);
    for (const t of old.slice(0, tiles.size - Q.cap)) drop(t);
  }
  // the range for Height colours: the sharpest drawn squares, eased so it doesn't jump
  let lo = Infinity, hi = -Infinity;
  for (const t of drawn) if (t.z >= ZMAX - 2) { lo = Math.min(lo, t.lo); hi = Math.max(hi, t.hi); }
  if (lo < hi) { range[0] += (lo - range[0]) * 0.25; range[1] += (hi - range[1]) * 0.25; }
  if (changed || drawn.length) needsDraw = true;
}

/** The ground under a spot (metres above sea level), from the sharpest square that has it, or null. */
function groundAt(x, z)
{
  const [lat, lon] = toLL(x, z);
  for (let zz = ZMAX; zz >= Z0; zz--)
  {
    const [tx, ty] = tileAt(zz, lat, lon), t = tiles.get(key(zz, tx, ty));
    if (!t || !t.h || t.empty) continue;
    const [x0, z0, x1, z1] = t.box, n = N - 1;
    const fi = (x - x0) / (x1 - x0) * n, fj = (z - z0) / (z1 - z0) * n;
    const i = Math.max(0, Math.min(n - 1, Math.floor(fi))), j = Math.max(0, Math.min(n - 1, Math.floor(fj))), a = fi - i, b = fj - j;
    const h = (p, q) => t.h[q * N + p], c = [h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1)];
    if (c.some((v) => v < -50)) { const ok = c.filter((v) => v > -50); if (ok.length) return ok[0]; continue; }
    return (c[0] * (1 - a) + c[1] * a) * (1 - b) + (c[2] * (1 - a) + c[3] * a) * b;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The camera: where you are and which way you look (shared by Map and Fly).
const lastView = (() => { try { return JSON.parse(localStorage.getItem("llv-view") || "null"); } catch (e) { return null; } })();
const num = (k, d) => { const v = parseFloat(P.get(k)); return Number.isFinite(v) ? v : d; };
const fromLink = P.has("lat") && P.has("lon");
const startAt = fromLink || !lastView
  ? { lat: num("lat", -27.6395), lon: num("lon", 153.1090), alt: num("alt", 650), yaw: num("yaw", -0.5), pitch: num("pitch", -0.62) }
  : lastView;
const cam = { x: 0, y: 0, z: 0, yaw: startAt.yaw, pitch: Math.max(-1.553, Math.min(0.4, startAt.pitch)) };
[cam.x, cam.z] = toXZ(startAt.lat, startAt.lon);
cam.y = groundGuess * ex() + Math.max(3, startAt.alt);
let hold = { alt: Math.max(3, startAt.alt), until: performance.now() + 20000 };   // till the ground under you is in (or you move), keep this height above it
const letGo = () => { hold.until = 0; };
let fogFar = 20000;
const PITCH = [-1.553, 0.4];
const clampPitch = (p) => Math.max(PITCH[0], Math.min(PITCH[1], p));
const groundHere = () => groundAt(cam.x, cam.z) ?? groundGuess;
const above = () => cam.y - groundHere() * ex();

function syncCamera()
{
  const alt = Math.max(2, above());
  fogFar = Math.max(6000, Math.min(60000, 9000 + alt * 30)) * (Q.reach || 1);
  cam3 = makeCamera([cam.x, cam.y, cam.z], cam.yaw, cam.pitch, FOV, aspect, Math.max(0.3, Math.min(40, alt * 0.02)), fogFar * 1.05);
}
function keepAbove()
{
  const floor = groundHere() * ex() + 2.5;
  if (cam.y < floor) cam.y = floor;
  if (cam.y > 40000) cam.y = 40000;
}

/** The ray through a spot on the screen. */
function rayAt(sx, sy)
{
  syncCamera();
  const r = canvas.getBoundingClientRect();
  return rayThrough(cam3, (sx - r.left) / r.width * 2 - 1, -((sy - r.top) / r.height) * 2 + 1);
}
/** Where the ray through a spot on the screen meets the flat plane at height py, or null at or above the horizon. */
function onPlane(sx, sy, py)
{
  const { o, d } = rayAt(sx, sy);
  if (d[1] > -0.01) return null;
  const t = (py - o[1]) / d[1];
  if (t <= 0) return null;
  return { x: o[0] + d[0] * t, y: py, z: o[2] + d[2] * t };
}
/** The ground under a spot on the screen (the plane at the ground's height there, refined once). */
function groundPoint(sx, sy)
{
  let p = onPlane(sx, sy, groundGuess * ex());
  if (!p) return null;
  const g = groundAt(p.x, p.z);
  if (g !== null) p = onPlane(sx, sy, g * ex()) || p;
  return p;
}
const centre = () => { const r = canvas.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
/** What you're looking at: the ground in the middle of the screen, or a spot ahead at ground level when looking at the horizon. */
function pivot()
{
  const [sx, sy] = centre();
  const p = groundPoint(sx, sy);
  if (p) return p;
  const d = Math.max(150, above() * 2);
  return { x: cam.x - Math.sin(cam.yaw) * d, y: groundGuess * ex(), z: cam.z - Math.cos(cam.yaw) * d };
}
function zoomAt(p, f)
{
  // f > 1 goes closer to p
  const nx = p.x + (cam.x - p.x) / f, ny = p.y + (cam.y - p.y) / f, nz = p.z + (cam.z - p.z) / f;
  const floor = (groundAt(nx, nz) ?? groundGuess) * ex() + 3;
  if (f > 1 && ny < floor) return;                              // close enough
  if (f < 1 && cam.y - p.y > 30000) return;                      // high enough
  cam.x = nx; cam.y = ny; cam.z = nz;
  needsDraw = true;
}
function turnAround(p, a)
{
  const ox = cam.x - p.x, oz = cam.z - p.z, c = Math.cos(a), s = Math.sin(a);
  cam.x = p.x + ox * c + oz * s; cam.z = p.z - ox * s + oz * c; cam.yaw += a;
  needsDraw = true;
}
function tiltAround(p, dp)
{
  const d = Math.hypot(cam.x - p.x, cam.y - p.y, cam.z - p.z);
  const np = clampPitch(cam.pitch + dp), c = Math.cos(np);
  const nx = p.x + Math.sin(cam.yaw) * c * d, ny = p.y - Math.sin(np) * d, nz = p.z + Math.cos(cam.yaw) * c * d;
  if (ny < (groundAt(nx, nz) ?? groundGuess) * ex() + 3) return;
  cam.pitch = np; cam.x = nx; cam.y = ny; cam.z = nz;
  needsDraw = true;
}

// A smooth trip somewhere (Go to, Where I am, Face north, Look down). Big jumps are made at once.
let trip = null;
function flyTo(to, ms = 1100)
{
  const [tx, tz] = to.lat !== undefined ? toXZ(to.lat, to.lon) : [cam.x, cam.z];
  const alt = to.alt ?? above();
  hold = { alt, until: performance.now() + ms + 4000 };
  const far = Math.hypot(tx - cam.x, tz - cam.z) > 25000;
  const yaw = to.yaw ?? cam.yaw, pitch = to.pitch ?? cam.pitch;
  let dyaw = ((yaw - cam.yaw) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  if (far || ms <= 0)
  {
    Object.assign(cam, { x: tx, z: tz, yaw: cam.yaw + dyaw, pitch });
    cam.y = (groundAt(tx, tz) ?? groundGuess) * ex() + alt;
    trip = null; needsDraw = true; needsPlan = true; kNow = kStart();
    return;
  }
  trip = { t0: performance.now(), ms, from: { ...cam, alt: above() }, to: { x: tx, z: tz, yaw: cam.yaw + dyaw, pitch, alt } };
  kNow = kStart();
}
const ease = (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

// ---------------------------------------------------------------------------------------------------------------------------------
// Controls: Explore Logan's Free view (Ash, 12 December 2026: "Use controls like from Logan 3d", then "controls like Logan 3d free
// view plz. For mobile aswell"). Drag the view to move, pinch (or scroll) to zoom and two fingers to turn, both about the ground in
// the middle of the view. A phone has Free view's Look stick (bottom left: turn and tilt where you are) and Up and Down (bottom
// right); two fingers up or down no longer tilt, as in Explore, where that's off unless it's switched on. On a computer right-drag
// (or Ctrl-drag) looks round from where you are, W A S D move, Space and C go up and down, Q E turn, R F tilt, Shift is faster.
// Every listener is passive (the rule Explore's sticks keep: CLAUDE.md), and each finger is followed by its own id.
const keys = new Set();
addEventListener("keydown", (e) =>
{
  if (e.target.closest && e.target.closest("input, select, textarea, [role=dialog]")) return;
  if (e.target.closest && e.target.closest("button, a") && (e.code === "Space" || e.code === "Enter")) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  keys.add(e.code); letGo();
  if (e.code === "KeyN") faceNorth();
  else if (e.code === "KeyJ" || e.code === "KeyG") openSheet("goto");
  else if (e.code === "KeyL") openList("eo");
  else if (e.code === "KeyP") openList("svc");
  else if (e.code === "KeyH") { lidMore = !lidMore; drawCard(); }
  else if (e.code === "KeyI") setInspect(!inspecting);
}, PASSIVE);
addEventListener("keyup", (e) => keys.delete(e.code), PASSIVE);
addEventListener("blur", () => keys.clear(), PASSIVE);

// the Look stick and Up and Down, on a phone. An iPhone can cancel a thumb that's still down and hand it straight back as a new touch
// (Explore's sticks, 7 December 2026: CLAUDE.md), so a cancelled stick waits 0.4 s where it was, and a new touch within 48 px of the
// thumb (before or after the cancel) carries on holding it; the view ignores a touch the stick has taken back.
const STICK_KEEP = 400, STICK_NEAR = 48;
const look = { id: null, x: 0, y: 0, keep: 0, cx: 0, cy: 0 };
const claimed = new Set();
let updown = 0;
if (touch)
{
  document.body.classList.add("sticks");
  $("lookJoy").hidden = false; $("udPad").hidden = false;
  const el = $("lookJoy"), knob = el.querySelector("b");
  const at = (e) =>
  {
    const r = el.getBoundingClientRect(), rad = r.width / 2;
    let x = (e.clientX - r.left - rad) / rad, y = (e.clientY - r.top - rad) / rad;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    look.x = x; look.y = y; look.cx = e.clientX; look.cy = e.clientY; knob.style.transform = `translate(${(x * 33).toFixed(1)}px, ${(y * 33).toFixed(1)}px)`;
  };
  look.take = (id, e) => { look.id = id; look.keep = 0; claimed.add(id); try { el.setPointerCapture(id); } catch (err) { /* ok */ } if (e) at(e); fling = null; trip = null; letGo(); };
  const reset = () => { look.id = null; look.keep = 0; look.x = look.y = 0; knob.style.transform = ""; };
  el.addEventListener("pointerdown", (e) => { if (look.id !== null) return; look.take(e.pointerId, e); }, PASSIVE);
  el.addEventListener("pointermove", (e) => { if (e.pointerId === look.id) at(e); }, PASSIVE);
  el.addEventListener("pointerup", (e) => { if (e.pointerId === look.id) { claimed.delete(e.pointerId); reset(); } }, PASSIVE);
  const cancel = (e) =>
  {
    if (e.pointerId !== look.id) return;
    claimed.delete(e.pointerId);
    // a new touch that came just before the cancel, near the thumb, on the view: it's the same thumb
    for (const [id, q] of ptrs) if (performance.now() - q.t0 < STICK_KEEP && Math.hypot(q.sx - look.cx, q.sy - look.cy) < STICK_NEAR) { ptrs.delete(id); grab = null; gest = null; look.take(id); return; }
    look.id = null; look.keep = performance.now() + STICK_KEEP;
    setTimeout(() => { if (look.id === null && look.keep) reset(); }, STICK_KEEP + 20);
  };
  el.addEventListener("pointercancel", cancel, PASSIVE);
  el.addEventListener("lostpointercapture", (e) => { if (e.pointerId === look.id && look.keep === 0) cancel(e); }, PASSIVE);
  // ...and one that comes just after it
  document.addEventListener("pointerdown", (e) =>
  {
    if (look.id === null && look.keep > performance.now() && Math.hypot(e.clientX - look.cx, e.clientY - look.cy) < STICK_NEAR) look.take(e.pointerId);
  }, { capture: true, passive: true });
  for (const b of document.querySelectorAll(".ud"))
  {
    const d = +b.dataset.ud;
    let id = null;
    b.addEventListener("pointerdown", (e) => { id = e.pointerId; updown = d; b.classList.add("on"); fling = null; trip = null; letGo(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } }, PASSIVE);
    const up = (e) => { if (e.pointerId !== id) return; id = null; if (updown === d) updown = 0; b.classList.remove("on"); };
    b.addEventListener("pointerup", up, PASSIVE);
    b.addEventListener("pointercancel", up, PASSIVE);
    b.addEventListener("lostpointercapture", up, PASSIVE);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
}

// the view itself
const ptrs = new Map();
let grab = null, gest = null, fling = null, track = [];
function twoFingers()
{
  const [a, b] = [...ptrs.values()];
  return { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ay: a.y, by: b.y };
}
canvas.addEventListener("pointerdown", (e) =>
{
  if (claimed.has(e.pointerId)) return;                        // the Look stick's thumb, given back by the phone
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t0: performance.now(), button: e.button, turn: e.button === 2 || e.ctrlKey || (e.shiftKey && e.pointerType === "mouse") });
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  fling = null; trip = null; zoomAnim = null; turnAnim = null; track = []; letGo();
  if (ptrs.size > 1) tapOk = false; else tapOk = true;
  if (ptrs.size === 1) grab = ptrs.get(e.pointerId).turn ? null : groundPoint(e.clientX, e.clientY);
  if (ptrs.size === 2) { grab = null; gest = twoFingers(); }
}, PASSIVE);
canvas.addEventListener("pointermove", (e) =>
{
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  {
    if (ptrs.size === 1)
    {
      if (p.turn) { cam.yaw -= dx * 0.005; cam.pitch = clampPitch(cam.pitch - dy * 0.005); needsDraw = true; }  // look round, as Explore's right-drag
      else if (grab)
      {
        const q = onPlane(e.clientX, e.clientY, grab.y);
        if (q) { cam.x += grab.x - q.x; cam.z += grab.z - q.z; needsDraw = true; }
        track.push({ t: performance.now(), x: cam.x, z: cam.z });
        if (track.length > 6) track.shift();
      }
      else
      {
        // above the horizon there's no ground to hold: slide by the screen
        const s = Math.max(1, above()) * 0.004, c = Math.cos(cam.yaw), n = Math.sin(cam.yaw);
        cam.x += (-c * dx + -n * dy) * s; cam.z += (n * dx + -c * dy) * s; needsDraw = true;
      }
    }
    else if (ptrs.size === 2 && gest)
    {
      const g = twoFingers(), c = pivot();   // about the ground in the middle of the view, as Explore Logan
      if (gest.d > 0 && g.d > 0) zoomAt(c, g.d / gest.d);
      let da = g.ang - gest.ang;
      if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      if (Math.abs(da) < 0.5) turnAround(c, da);
      gest = g;
    }
  }
}, PASSIVE);
let tapOk = false, lastTap = 0;
const lift = (e) =>
{
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  ptrs.delete(e.pointerId);
  if (tapOk && ptrs.size === 0 && p.button === 0 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12 && performance.now() - p.t0 < 300)
  {
    const now = performance.now();
    // Inspect: a tap is a spot to look into
    if (inspecting) { grab = null; track = []; inspectAt(e.clientX, e.clientY); return; }
    if (now - lastTap < 320) { const q = groundPoint(e.clientX, e.clientY); if (q) zoomStep(q, 2.2); lastTap = 0; grab = null; track = []; return; }
    lastTap = now;
  }
  if (ptrs.size < 2) gest = null;
  if (ptrs.size === 1) { const [q] = ptrs.values(); grab = q.turn ? null : groundPoint(q.x, q.y); track = []; }
  if (ptrs.size === 0)
  {
    // a flick keeps the map gliding a moment
    if (grab && track.length >= 2)
    {
      const a = track[0], b = track[track.length - 1], dt = (b.t - a.t) / 1000;
      if (dt > 0.01 && performance.now() - b.t < 90) { const vx = (b.x - a.x) / dt, vz = (b.z - a.z) / dt; if (Math.hypot(vx, vz) > above() * 0.3) fling = { vx, vz }; }
    }
    grab = null; track = [];
  }
};
canvas.addEventListener("pointerup", lift, PASSIVE);
canvas.addEventListener("pointercancel", lift, PASSIVE);
// a computer's scroll wheel or trackpad: zoom towards the pointer (not passive on a computer only, so a trackpad pinch zooms the view, not the page)
canvas.addEventListener("wheel", (e) =>
{
  if (!touch) e.preventDefault();
  fling = null; trip = null; zoomAnim = null; letGo();
  const dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
  zoomAt(pivot(), Math.exp(-Math.max(-300, Math.min(300, dy)) * 0.0015));
}, touch ? PASSIVE : { passive: false });
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
let zoomAnim = null, turnAnim = null;
function zoomStep(p, f) { zoomAnim = { p, left: Math.log(f), t: performance.now() }; }

function faceNorth() { const a = -((((cam.yaw + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI); trip = null; turnAnim = { p: pivot(), left: a }; letGo(); }
$("compass").addEventListener("click", faceNorth, PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// Each frame: move, then choose squares a few times a second, then draw only if something changed.
let last = performance.now(), planT = 0, lostGL = false, frameMs = 16.7, slow = 0, quick = 0, prevDrawn = false;
const lastCam = { x: NaN, y: 0, z: 0, yaw: 0, pitch: 0 };
function tick(now)
{
  requestAnimationFrame(tick);
  if (document.hidden || lostGL) { last = now; return; }
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  // keys
  const fast = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 3 : 1;
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  {
    const mf = k("KeyW", "ArrowUp") - k("KeyS", "ArrowDown"), ms = k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft");
    const turn = k("KeyE", "KeyE") - k("KeyQ", "KeyQ"), tilt = k("KeyR", "KeyR") - k("KeyF", "KeyF"), up = k("Space", "Space") - k("KeyC", "KeyC");
    const zoom = k("Equal", "NumpadAdd") - k("Minus", "NumpadSubtract") + k("PageUp", "PageUp") - k("PageDown", "PageDown");
    if (mf || ms || up || updown) { const v = Math.max(20, above()) * 0.9 * fast * dt, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); cam.x += (-s * mf + c * ms) * v; cam.z += (-c * mf - s * ms) * v; cam.y += (up + updown * 0.6) * v; }
    // the Look stick turns and tilts where you are, faster the further it's pushed (Explore's Free view)
    if (look.x || look.y) { cam.yaw -= look.x * Math.abs(look.x) * 2.4 * dt; cam.pitch = clampPitch(cam.pitch - look.y * Math.abs(look.y) * 1.6 * dt); needsDraw = true; }
    if (turn || tilt || zoom)
    {
      const p = pivot();
      if (turn) turnAround(p, -turn * 1.2 * dt);
      if (tilt) tiltAround(p, tilt * 0.9 * dt);
      if (zoom) zoomAt(p, Math.exp(zoom * 1.4 * dt));
    }
  }
  if (fling)
  {
    cam.x += fling.vx * dt; cam.z += fling.vz * dt;
    const d = Math.exp(-dt * 4.5); fling.vx *= d; fling.vz *= d;
    if (Math.hypot(fling.vx, fling.vz) < 2) fling = null;
  }
  if (zoomAnim)
  {
    const step = Math.min(zoomAnim.left, zoomAnim.left * Math.min(1, dt * 9) + 0.002);
    zoomAt(zoomAnim.p, Math.exp(step)); zoomAnim.left -= step;
    if (zoomAnim.left < 0.003) zoomAnim = null;
  }
  if (turnAnim)
  {
    const step = Math.abs(turnAnim.left) < 0.002 ? turnAnim.left : turnAnim.left * Math.min(1, dt * 7);
    turnAround(turnAnim.p, step); turnAnim.left -= step;
    if (Math.abs(turnAnim.left) < 1e-4) turnAnim = null;
  }
  if (trip)
  {
    const u = Math.min(1, (now - trip.t0) / trip.ms), e = ease(u), A = trip.from, B = trip.to;
    cam.x = A.x + (B.x - A.x) * e; cam.z = A.z + (B.z - A.z) * e; cam.yaw = A.yaw + (B.yaw - A.yaw) * e; cam.pitch = A.pitch + (B.pitch - A.pitch) * e;
    // up and over on a long trip, so the squares in between don't all load sharp
    const lift = Math.min(6000, Math.hypot(B.x - A.x, B.z - A.z) * 0.35) * Math.sin(Math.PI * u);
    cam.y = groundHere() * ex() + A.alt + (B.alt - A.alt) * e + lift;
    if (u >= 1) trip = null;
  }

  // once the ground under you is in, keep the height you asked for above it (after opening, Go to and Where I am)
  const g = groundAt(cam.x, cam.z);
  if (g !== null)
  {
    groundGuess = g;
    if (!trip && now < hold.until) { const want = g * ex() + hold.alt; cam.y += (want - cam.y) * Math.min(1, dt * 4); }
  }
  keepAbove();
  syncCamera();
  const moved = cam.x !== lastCam.x || cam.y !== lastCam.y || cam.z !== lastCam.z || cam.yaw !== lastCam.yaw || cam.pitch !== lastCam.pitch;
  if (moved) { Object.assign(lastCam, cam); needsDraw = true; needsPlan = true; }

  // new squares to the GPU, a few a frame
  let n = 0;
  while (arrived.length && n < Q.uploads)
  {
    const [t, m] = arrived.shift();
    if (t.state === "arrived") { upload(t, m); n++; }
    else if (m.photo && m.photo.close) m.photo.close();
  }
  {
    const busyN = inflight + queue.length + arrived.length;
    if (kNow < Q.k && busyN < (touch ? 3 : 6) && !trip) { kNow = Math.min(Q.k, kNow + Q.k * (touch ? 0.3 : 0.6) * dt); needsPlan = true; }
  }
  if (needsPlan && baseReady && now - planT > (moved ? 120 : 60)) { planT = now; needsPlan = false; choose(); }
  if (moved || needsDraw) { overlay(now); drawMini(); svcMove(); hereTick(); }

  if (needsDraw)
  {
    needsDraw = false;
    view.draw(drawn, cam3, { ex: ex(), mode: settings.colour, hr: range, fogFar, overMix: ({ heat: 0.85, wet: 0.85, change: 0.95 })[OV.kind] || 1 });
    if (!firstGround && drawn.length) { firstGround = Math.round(now); try { performance.mark("llv-first-ground"); } catch (err) { /* ok */ } }
    // the resolution follows the frame rate while you're moving (Detail: Auto)
    if (prevDrawn)
    {
      frameMs += ((now - lastFrameAt) - frameMs) * 0.1;
      if (settings.quality === "auto") adapt();
    }
    prevDrawn = true; lastFrameAt = now;
  }
  else prevDrawn = false;
}
let lastFrameAt = 0, firstGround = 0;
function adapt()
{
  if (frameMs > 24) { slow++; quick = 0; } else if (frameMs < 17.8) { quick++; slow = 0; } else { slow = Math.max(0, slow - 1); quick = Math.max(0, quick - 1); }
  if (slow > 45)
  {
    slow = 0; frameMs = 16.7;
    if (prNow > 0.75 + 1e-3) setPR(Math.max(0.75, +(prNow - 0.25).toFixed(2)));
    else if (autoLevel !== "low") { autoLevel = autoLevel === "pc" ? "high" : autoLevel === "high" ? "balanced" : "low"; applyQuality(); }
  }
  else if (quick > 240 && prNow < prMax - 1e-3) { quick = 0; setPR(Math.min(prMax, +(prNow + 0.25).toFixed(2))); }
}

function applyQuality()
{
  Q = QUALITY[level()];
  kNow = Math.min(kNow, Q.k);
  prMax = Math.min(devicePixelRatio || 1, Q.pr);
  setPR(prMax);
  worker.postMessage({ type: "config", cap: Q.store });
  for (const t of tiles.values()) if (t.gpu) t.mm = meshSize(t);
  const names = { low: "Light", balanced: "Balanced", high: "Sharp", pc: "the PC's sharpest" };
  $("qualityNote").textContent = settings.quality === "auto"
    ? `Auto is using ${names[level()]} on this ${desk ? "PC" : touch ? "phone" : "computer"}, and lowers the resolution if frames run slow.`
    : "Light suits older phones; Sharp suits a computer.";
  needsPlan = true; needsDraw = true;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// What's drawn over the view: the suburb names, the compass, the readout and the loading pill.
let places = [], suburbs = [], spots = [];
const labelsBox = $("labels");
fetch("places.json").then((r) => r.json()).then((d) =>
{
  places = [...d.places.map((p) => { const [x, z] = toXZ(p.lat, p.lon); const el = document.createElement("span"); el.className = "lbl"; el.textContent = p.n; el.hidden = true; labelsBox.append(el); return { ...p, x, z, el }; }), ...Object.values(pins)];
  suburbs = d.places; spots = d.spots || [];
  fillJump(""); needsDraw = true; lastOverlay = 0;
}).catch(() => { /* names are a nice-to-have */ });
let lastOverlay = 0;
function overlay(now)
{
  if (now - lastOverlay < (touch ? 50 : 30)) return;
  lastOverlay = now;
  $("needle").setAttribute("transform", `rotate(${(cam.yaw * 180 / Math.PI).toFixed(1)} 20 20)`);
  if (!places.length) return;
  const alt = above(), reach = Math.min(30000, Math.max(2600, alt * 7)), w = canvas.clientWidth, h = canvas.clientHeight;
  const show = [];
  {
    for (const p of places)
    {
      if (!settings.names && !p.pin) continue;
      const d = Math.hypot(p.x - cam.x, p.z - cam.z);
      if (!p.pin && (d > reach || d < 90)) continue;
      const q = project(cam3, p.x, (groundAt(p.x, p.z) ?? groundGuess) * ex() + 20, p.z);
      if (!q || q[2] < -1 || q[2] > 1 || q[0] < -1.1 || q[0] > 1.1 || q[1] < -1.1 || q[1] > 1.1) continue;
      show.push({ p, d, sx: (q[0] + 1) / 2 * w, sy: (1 - q[1]) / 2 * h });
    }
    show.sort((a, b) => a.d - b.d);
    show.length = Math.min(show.length, touch ? 14 : 26);
  }
  const on = new Set(show.map((s) => s.p));
  for (const p of places) if (!on.has(p) && !p.el.hidden) p.el.hidden = true;
  for (const s of show)
  {
    s.p.el.hidden = false;
    s.p.el.style.transform = `translate(${s.sx.toFixed(0)}px, ${s.sy.toFixed(0)}px) translate(-50%, -100%)`;
    s.p.el.style.opacity = String(Math.max(0.35, 1 - s.d / reach));
  }
}

// ---- the LiDAR, as Explore Logan's LiDAR card (Ash, 13 December 2026: "Make photo delta hight temperature work like the Logan 3d
// app"): a Survey slider over the surveys here, and Height and Δ height, each on or off, one at a time, the aerial photo when both are
// off. Δ height is how far the ground has moved since the first survey (the selected survey's heights minus the first's). Moving the
// survey slider on the photo turns Δ height on, as Explore's does ("the suvey dragger doesn't appear to be doing anything").
let surveyYears = [], lidMore = !touch;                       // the surveys round here, newest first; the options open (a phone: Options)
const firstYear = () => String(surveyYears[surveyYears.length - 1] || 2009);
const sinceYear = firstYear;
const yearsUp = () => { const y = surveyYears.slice().reverse(); if (settings.survey && !y.includes(+settings.survey)) { y.push(+settings.survey); y.sort((a, b) => a - b); } return y; };
const shownYear = () => settings.survey || String(surveyYears[0] || "");
function setColour(v)
{
  const was = settings.colour;
  settings.colour = v; keepSettings(); needsPlan = true; needsDraw = true;
  // Δ height needs an earlier survey's heights for every square: start the squares again
  if ((was === 3) !== (v === 3)) restart();
  drawCard();
}
function setSurvey(year)
{
  const latest = String(surveyYears[0] || "");
  settings.survey = year === latest ? "" : year; keepSettings();
  if (settings.colour === 0 && surveyYears.length > 1 && year !== firstYear()) settings.colour = 3;
  restart(); drawCard();
}
function restart()
{
  gen++;
  for (const t of [...tiles.values()]) drop(t);
  drawn = []; queue = []; arrived.length = 0; needsPlan = true; needsDraw = true; kNow = kStart();
}
function lidarHtml()
{
  const ys = yearsUp(), n = ys.length, now = shownYear(), at = Math.max(0, ys.indexOf(+now)), first = ys[0], more = !touch || lidMore;
  const where = suburbAt(pivot().x, pivot().z);
  const note = [now || "Latest survey", where].filter(Boolean).join(" · ");
  let h = `<section data-sec="lidar"><div class="row"><i class="q">∴</i><b>LiDAR</b><span data-lid-note>${esc(note)}</span>`
    + (touch ? `<button type="button" class="cbtn" data-c="more" aria-expanded="${more}">${more ? "Less" : "Options"}</button>` : "") + `</div>`;
  if (!more) return h + `</section>`;
  if (n > 1) h += `<label class="year"><span>Survey</span><b data-lid-year>${esc(String(ys[at]))}</b><input type="range" data-c-year min="0" max="${n - 1}" step="1" value="${at}" aria-label="LiDAR survey year" aria-valuetext="${esc(String(ys[at]))}"></label>`
    + `<small class="ends"><span>${first}</span><span>${ys[n - 1]}</span></small>`;
  h += `<div class="cseg" role="group" aria-label="Colour the ground by"><button type="button" data-c="height" aria-pressed="${settings.colour === 1}" title="Colour by height">Height</button>`
    + `<button type="button" data-c="change" aria-pressed="${settings.colour === 3}" aria-label="Δ height: how far the ground has moved since the first survey" title="Δ height: how far the ground has moved since the first survey"${n > 1 ? "" : " disabled"}>Δ height</button></div>`;
  if (settings.colour === 1) h += `<i class="bar" style="background:linear-gradient(90deg,rgb(38,115,77),rgb(120,170,90) 30%,rgb(222,206,128) 55%,rgb(176,124,82) 80%,rgb(245,242,235))"></i><small class="ends"><span>${Math.round(range[0])} m</span><span>height above sea level</span><span>${Math.round(range[1])} m</span></small>`;
  if (settings.colour === 3 && n > 1 && String(ys[at]) === String(first)) h += `<small class="ends"><span>${first} is the first survey: slide to a later one to see what's changed since</span></small>`;
  else if (settings.colour === 3 && n > 1) h += `<i class="bar" style="background:linear-gradient(90deg,#d7301f,#f4a582 40%,#d9d9d9 50%,#92c5de 60%,#2b8cbe)"></i><small class="ends"><span>lower</span><span>since ${first}</span><span>higher</span></small>`;
  return h + `</section>`;
}

function hintText()
{
  const help = touch ? ["Drag the view to move", "Pinch to zoom, two fingers to turn", "The Look stick turns and tilts the view", "Hold Up or Down to rise or sink", "Double-tap to go closer"]
    : ["Drag the view to move", "Scroll to zoom, double-click to go closer", "Right-drag (or Ctrl-drag) to look round", "W A S D to move, Space up, C down, Shift faster", "Q E turn, R F tilt, + − zoom"];
  $("help").innerHTML = help.concat(touch ? [] : ["J jumps to a place, L opens Layers, P the Pipes, H the LiDAR's options, I inspects a spot, N faces north"]).map((t) => `<li>${t}</li>`).join("");
}
let lastStatus = "";
let svc = null;
function status()
{
  const busy = inflight + queue.length + arrived.length, el = $("status");
  // while the squares sharpen, only a thin line under the top (Ash, 12 December 2026: "Make the sharpening thing less invasive")
  const line = (busy && drawn.length) || ovBusy || (svc && svc.busy);
  if ($("busy").hidden === !!line) $("busy").hidden = !line;
  let text = "", spin = true;
  if (!navigator.onLine && !drawn.length) { text = "You're offline. Squares you've seen before still show."; spin = false; }
  else if (busy && !drawn.length) text = "Loading the LiDAR…";
  else if (!busy && !drawn.length && tiles.size && [...tiles.values()].every((t) => t.state === "ready" || t.state === "failed"))
  {
    spin = false;
    text = [...tiles.values()].some((t) => t.state === "failed") ? "Queensland's elevation service didn't answer. Trying again shortly." : "No LiDAR survey covers here.";
  }
  const s = text + spin;
  if (s === lastStatus) return;
  lastStatus = s;
  el.hidden = !text; $("statusText").textContent = text; el.querySelector(".spin").hidden = !spin;
}
setInterval(() => { if (!document.hidden) { drawCard(); status(); } }, 400);

// ---------------------------------------------------------------------------------------------------------------------------------
// The sheets: Go to, Layers, About
let openId = null, opener = null;
function openSheet(id, stay = false)
{
  if (openId === id) { if (!stay) closeSheet(); return; }
  closeSheet(false);
  const el = $(id);
  el.hidden = false; openId = id; opener = document.activeElement;
  document.querySelectorAll(`[data-open="${id}"]`).forEach((b) => b.setAttribute("aria-expanded", "true"));
  if (id === "info") worker.postMessage({ type: "usage" });
  const first = id === "goto" ? $("gotoSearch") : el.querySelector("button, input, select, a");
  if (first && !(touch && id === "goto")) first.focus();
}
function closeSheet(back = true)
{
  if (!openId) return;
  $(openId).hidden = true;
  document.querySelectorAll(`[data-open="${openId}"]`).forEach((b) => b.setAttribute("aria-expanded", "false"));
  openId = null;
  if (back && opener && opener.focus) opener.focus();
}
document.querySelectorAll("[data-open]").forEach((b) => { b.setAttribute("aria-expanded", "false"); b.addEventListener("click", () => openSheet(b.dataset.open), PASSIVE); });
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeSheet(), PASSIVE));
addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); }, PASSIVE);
canvas.addEventListener("pointerdown", () => { if (openId && touch && !(inspecting && openId === "evidence")) closeSheet(false); }, PASSIVE);

// Prototype information (a computer only, by its CSS): Close, Esc or a click outside the card shuts it, and Tab stays inside
{
  const btn = $("protoBtn"), box = $("protoInfo"), close = box.querySelector("button"), link = box.querySelector("a");
  const shut = () => { box.hidden = true; btn.focus(); };
  btn.addEventListener("click", () => { closeSheet(false); closeList(); box.hidden = false; close.focus(); }, PASSIVE);
  box.addEventListener("click", (e) => { if (e.target === box || e.target === close) shut(); }, PASSIVE);
  box.addEventListener("keydown", (e) =>
  {
    e.stopPropagation();
    if (e.key === "Escape") shut();
    else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === close ? link : close).focus(); }
  });
}

// Layers
function radios(name, value, on)
{
  document.querySelectorAll(`input[name="${name}"]`).forEach((r) =>
  {
    r.checked = r.value === String(value);
    r.addEventListener("change", () => { if (r.checked) on(r.value); }, PASSIVE);
  });
}
radios("exag", settings.exag, (v) =>
{
  const a = above();
  settings.exag = +v; cam.y = groundHere() * ex() + a; keepSettings(); needsPlan = true; needsDraw = true;
});
radios("quality", settings.quality, (v) => { settings.quality = v; if (v === "auto") autoLevel = autoStart; keepSettings(); applyQuality(); });
// the names button, as Explore's street names
$("namesBtn").setAttribute("aria-pressed", String(settings.names));
$("namesBtn").addEventListener("click", () =>
{
  settings.names = !settings.names; keepSettings(); $("namesBtn").setAttribute("aria-pressed", String(settings.names));
  lastOverlay = 0; overlay(performance.now()); toast(settings.names ? "Suburb names on" : "Suburb names off", 1400);
}, PASSIVE);

// the surveys there are round a spot (Queensland's list of surveys)
let surveyAt = null;
async function refreshSurveys(lat, lon)
{
  surveyAt = [lat, lon];
  try
  {
    const d = 0.02, q = new URL("https://spatial-img.information.qld.gov.au/arcgis/rest/services/Elevation/DEM_TimeSeries_AllUsers/ImageServer/query");
    q.search = new URLSearchParams(
    {
      geometry: JSON.stringify({ xmin: lon - d, ymin: lat - d, xmax: lon + d, ymax: lat + d, spatialReference: { wkid: 4326 } }),
      geometryType: "esriGeometryEnvelope", spatialRel: "esriSpatialRelIntersects", outFields: "year,res_value", returnGeometry: "false", f: "json"
    }).toString();
    const r = await (await fetch(q, { credentials: "omit" })).json();
    const years = [...new Set((r.features || []).map((f) => f.attributes).filter((a) => a.year > 2005 && a.res_value <= 2).map((a) => a.year))].sort((a, b) => b - a);
    if (years.length && years.join() !== surveyYears.join()) { surveyYears = years; drawCard(); }
  }
  catch (err) { /* the list stays as it was */ }
}

// About: the saved map
function showUsage(m)
{
  const mb = m.bytes ? ` (about ${Math.max(1, Math.round(m.bytes / 1048576))} MB)` : "";
  $("cacheUse").textContent = m.count ? `${m.count.toLocaleString("en-AU")} pieces of the map are kept on this device${mb}, so they open faster and work offline.` : "Nothing is kept on this device yet.";
}
$("clearCache").addEventListener("click", () => worker.postMessage({ type: "clear" }), PASSIVE);

const pins = {};
/** A pin on the ground: "me" (where you are), "addr" (an address you jumped to), "spot" (the spot you're inspecting). */
function pin(kind, lat, lon, text)
{
  let p = pins[kind];
  if (!p)
  {
    const el = document.createElement("span");
    el.className = "lbl pin pin-" + kind; labelsBox.append(el);
    p = pins[kind] = { el };
    places.push(p);
  }
  if (lat === null) { places = places.filter((q) => q !== p); p.el.remove(); delete pins[kind]; lastOverlay = 0; return; }
  [p.x, p.z] = toXZ(lat, lon); p.n = text; p.el.textContent = text; p.pin = true;
  lastOverlay = 0; needsDraw = true;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Share, install, updates and the version
function here()
{
  const [lat, lon] = toLL(cam.x, cam.z);
  return { lat: +lat.toFixed(6), lon: +lon.toFixed(6), alt: Math.round(Math.max(3, above())), yaw: +cam.yaw.toFixed(3), pitch: +cam.pitch.toFixed(3) };
}
function link()
{
  const h = here(), base = desk ? "https://ashley-pettit.github.io/3dModels/logan-lidar/" : location.href.split(/[?#]/)[0];
  const u = new URL(base);
  u.search = new URLSearchParams({ ...h, ...(settings.survey ? { survey: settings.survey } : {}), ...(settings.colour ? { colour: settings.colour } : {}), ...(settings.exag !== 2 ? { exag: settings.exag } : {}) }).toString();
  return u.href;
}
$("shareBtn").addEventListener("click", async () =>
{
  const url = link();
  try { if (navigator.share && !desk) { await navigator.share({ title: "Logan LiDAR Viewer", text: "The ground of Logan in 3D, from Queensland's LiDAR survey", url }); return; } }
  catch (err) { if (err.name === "AbortError") return; }
  try { if (desk && desk.copy) await desk.copy(url); else await navigator.clipboard.writeText(url); toast("Link copied. Anyone who opens it sees this view."); }
  catch (err) { prompt("Copy this link", url); }
}, PASSIVE);
function keepView() { try { localStorage.setItem("llv-view", JSON.stringify(here())); } catch (e) { /* private mode */ } }
addEventListener("pagehide", keepView, PASSIVE);
setInterval(() => { if (!document.hidden) keepView(); }, 5000);
// See this spot in Explore Logan: Explore opens where you were looking (its an3d-here hand-over, as the old LiDAR page did)
$("toExplore").addEventListener("click", (e) =>
{
  try
  {
    const h = here(), r2 = (v) => Math.round(v * 100) / 100, g = groundHere();
    const j = JSON.stringify({ p: "logan", x: r2(cam.x), y: r2(g + Math.min(h.alt, 500)), z: r2(cam.z), yaw: r2(cam.yaw), pitch: r2(Math.max(-1.4, cam.pitch)), walk: false, home: null, from: "lidar", t: Date.now() });
    sessionStorage.setItem("an3d-here", j); localStorage.setItem("an3d-here", j);
  }
  catch (err) { /* opens at the start instead */ }
}, PASSIVE);
if (desk) $("toExplore").href = "https://ashley-pettit.github.io/3dModels/logan/explore/";

// install (Android and computers offer it; on an iPhone it's Safari's Share, then Add to Home Screen)
let installEvt = null;
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; $("installBtn").hidden = false; });
$("installBtn").addEventListener("click", async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (err) { /* ok */ } installEvt = null; $("installBtn").hidden = true; }, PASSIVE);
addEventListener("appinstalled", () => { $("installBtn").hidden = true; toast("Installed. Open it from your home screen or apps."); });
$("installHow").textContent = desk ? `You're using the PC app (version ${desk.version}). It checks for updates itself and asks before restarting.`
  : standalone ? "You're using the installed app. It updates itself: when a new version is out, a bar at the top offers it."
  : iOS ? "On an iPhone or iPad: tap Share in Safari, then Add to Home Screen. It opens full screen and updates itself."
  : "Use Install at the top (or your browser's menu, then Install app) to put it on your home screen or desktop. It updates itself.";
if (desk) { $("pcApp").closest("p").hidden = true; $("pcApp").closest("p").nextElementSibling.hidden = true; }

// updates: the website checks version.json; the PC app hears from its updater
// small and bottom right, without the word (Ash, 12 December 2026: "Make version number small and bottom right. Drop word version")
const verText = desk ? `${desk.version} · ${COMMIT}` : COMMIT;
$("ver").textContent = verText;
$("aboutVer").textContent = `${desk ? `PC app ${desk.version}, version ${COMMIT}` : `Version ${COMMIT}`} (build ${BUILD}).`;
let updateGo = null;
function offerUpdate(text, go)
{
  updateGo = go;
  $("updateText").textContent = text;
  $("update").hidden = false;
}
$("updateBtn").addEventListener("click", () => { if (updateGo) updateGo(); }, PASSIVE);
$("updateLater").addEventListener("click", () => { $("update").hidden = true; }, PASSIVE);
let swReg = null;
async function checkVersion()
{
  if (desk || BUILD === "dev") return;
  try
  {
    const v = await (await fetch("version.json", { cache: "no-store" })).json();
    if (v.build && v.build !== BUILD) offerUpdate(`New version ready (${v.commit || v.build})`, async () =>
    {
      $("updateText").textContent = "Updating…";
      try { const r = swReg && await swReg.update().then(() => swReg); if (r && r.waiting) r.waiting.postMessage("skip"); } catch (err) { /* reload anyway */ }
      keepView(); location.reload();
    });
  }
  catch (err) { /* offline */ }
}
let askedUpdate = false;
if (desk)
{
  const p = $("installHow").parentElement, b = document.createElement("button");
  b.type = "button"; b.className = "btn ghost"; b.textContent = "Check for updates";
  b.addEventListener("click", () => { askedUpdate = true; desk.checkForUpdates(); toast("Checking for updates…"); }, PASSIVE);
  const wrap = document.createElement("p"); wrap.append(b); $("installHow").after(wrap); void p;
  desk.onUpdate((u) =>
  {
    if (u.state === "ready") offerUpdate(`PC app ${u.version} is ready.`, () => desk.installUpdate());
    else if (u.state === "downloading") { $("updateText").textContent = `Downloading PC app ${u.version}…`; $("update").hidden = false; updateGo = null; }
    else if (u.state === "current" && askedUpdate) { askedUpdate = false; toast("You have the latest version."); }
  });
}
else if ("serviceWorker" in navigator && window.isSecureContext)
{
  navigator.serviceWorker.register("sw.js").then((r) => { swReg = r; }).catch(() => { /* no offline shell */ });
}
setTimeout(checkVersion, 4000);
setInterval(() => { if (!document.hidden) checkVersion(); }, 15 * 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { checkVersion(); last = performance.now(); needsDraw = true; needsPlan = true; } }, PASSIVE);

let toastT = 0;
function toast(text, ms = 2600)
{
  const el = $("toast");
  el.textContent = text; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms);
}

// the phone taking the GPU away: wait, then start again
canvas.addEventListener("webglcontextlost", () => { lostGL = true; }, PASSIVE);
canvas.addEventListener("webglcontextrestored", () => { keepView(); location.reload(); }, PASSIVE);
addEventListener("resize", fit, PASSIVE);
addEventListener("online", () => { needsPlan = true; status(); }, PASSIVE);
addEventListener("offline", () => status(), PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// Jump to (from Explore Logan, Ash, 12 December 2026: "Merge in the features from Logan 3d that feel relevant like jump to"):
// any address in Logan (Queensland's address finder), Explore Logan's places and parks with its words about each, the rivers,
// the whole city, and the 69 suburbs.
const LOGAN_BOX = [152.775, -27.965, 153.315, -27.56];          // west, south, east, north (town3d/logan/map.json)
const LOCATOR = "https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Location/QldLocator/GeocodeServer";
/** Look at a spot from dist metres away, elev degrees above the ground, facing yaw (0 = north). */
function lookAt(lat, lon, dist, elev, yaw = cam.yaw, ms)
{
  const e = elev * Math.PI / 180, hd = dist * Math.cos(e), [tx, tz] = toXZ(lat, lon);
  const [la, lo] = toLL(tx + Math.sin(yaw) * hd, tz + Math.cos(yaw) * hd);
  fling = null; zoomAnim = null; turnAnim = null;
  flyTo({ lat: la, lon: lo, alt: dist * Math.sin(e), yaw, pitch: -e }, ms);
  refreshSurveys(lat, lon);
}
function goSpot(sp)
{
  // Explore's view of the place: so far away, so steep, from that side
  const [d, el, b] = sp.view;
  lookAt(sp.lat, sp.lon, Math.max(250, d), Math.min(70, el), Math.PI - b * Math.PI / 180);
  toast(sp.n);
}
function goCity() { lookAt(-27.775, 153.06, 52000, 52, 0); toast("The whole city"); }
const jumpGroups = () =>
[
  ["", [{ n: "The whole city", about: "All of Logan from above", go: goCity }]],
  ["Places", spots.filter((p) => p.kind === "place")],
  ["Parks and nature", spots.filter((p) => p.kind === "nature")],
  ["Rivers", spots.filter((p) => p.kind === "water")],
  ["Suburbs", suburbs.map((p) => ({ ...p, sub: true }))]
];
let addrCtl = null, addrT = 0;
function jumpItem(p, ul)
{
  const li = document.createElement("li"), b = document.createElement("button");
  b.type = "button";
  b.append(p.n);
  if (p.about) { const sm = document.createElement("small"); sm.textContent = p.about.length > 90 ? p.about.slice(0, 88).replace(/\s+\S*$/, "") + "…" : p.about; b.append(sm); }
  b.addEventListener("click", () =>
  {
    closeSheet(false);
    if (p.go) p.go();
    else if (p.addr) { lookAt(p.lat, p.lon, 320, 58); pin("addr", p.lat, p.lon, p.n.replace(/, Queensland$/, "")); toast(p.n.replace(/, Queensland$/, "")); }
    else if (p.sub) { lookAt(p.lat, p.lon, 1600, 50); toast(p.n); }
    else goSpot(p);
  }, PASSIVE);
  if (ul.tagName === "DIV") { ul.append(b); return; }
  li.append(b);
  ul.append(li);
}
function fillJump(q, found)
{
  const ul = $("places"), s = q.trim().toLowerCase();
  ul.innerHTML = "";
  const head = (t) => { if (!t) return; const li = document.createElement("li"); li.className = "grp"; li.textContent = t; ul.append(li); };
  if (found && found.length) { head("Addresses"); found.forEach((p) => jumpItem(p, ul)); }
  let any = !!(found && found.length);
  for (const [name, list] of jumpGroups())
  {
    const hits = list.filter((p) => !s || p.n.toLowerCase().includes(s) || (s.length > 3 && (p.about || "").toLowerCase().includes(s)));
    if (!hits.length) continue;
    head(name); any = true;
    if (name === "Suburbs") { const li = document.createElement("li"), grid = document.createElement("div"); grid.className = "subgrid"; hits.forEach((p) => jumpItem(p, grid)); li.append(grid); ul.append(li); }
    else hits.forEach((p) => jumpItem(p, ul));
  }
  if (!any) { const li = document.createElement("li"); li.className = "none"; li.textContent = s.length >= 4 ? "Looking for that address…" : "Nothing in Logan by that name. Try a street number and name."; ul.append(li); }
}
async function findAddress(q)
{
  addrCtl?.abort(); addrCtl = new AbortController();
  const sig = addrCtl.signal;
  try
  {
    const ext = JSON.stringify({ xmin: LOGAN_BOX[0], ymin: LOGAN_BOX[1], xmax: LOGAN_BOX[2], ymax: LOGAN_BOX[3], spatialReference: { wkid: 4326 } });
    const u = `${LOCATOR}/findAddressCandidates?f=json&outSR=4326&maxLocations=6&searchExtent=${encodeURIComponent(ext)}&SingleLine=${encodeURIComponent(q)}`;
    const j = await (await fetch(u, { signal: sig, credentials: "omit" })).json();
    const seen = new Set();
    const found = (j.candidates || []).filter((c) => c.score >= 72 && !seen.has(c.address) && seen.add(c.address))
      .filter((c) => c.location.x >= LOGAN_BOX[0] && c.location.x <= LOGAN_BOX[2] && c.location.y >= LOGAN_BOX[1] && c.location.y <= LOGAN_BOX[3])
      .map((c) => ({ n: c.address.replace(/, Queensland$/, ""), lat: c.location.y, lon: c.location.x, addr: true }));
    if (!sig.aborted && $("gotoSearch").value.trim() === q) fillJump(q, found);
    if (!found.length && !sig.aborted && $("gotoSearch").value.trim() === q) { const n = $("places").querySelector(".none"); if (n) n.textContent = "No address in Logan found by that. Try the street number, name and suburb."; }
  }
  catch (err) { if (!sig.aborted) { const n = $("places").querySelector(".none"); if (n) n.textContent = "Couldn't look that up just now. Check you're online."; } }
}
$("gotoSearch").addEventListener("input", (e) =>
{
  const q = e.target.value.trim();
  fillJump(q);
  clearTimeout(addrT);
  if (q.length >= 4 && /\d|\s/.test(q)) addrT = setTimeout(() => findAddress(q), 450);
}, PASSIVE);
$("gotoSearch").addEventListener("keydown", (e) => { if (e.key === "Enter") { const b = $("places").querySelector("button"); if (b) b.click(); } }, PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// Over the ground (Explore Logan's layers, laid on the LiDAR): the satellite photo, heat, moisture and ground change between surveys
// (town3d/logan/eo/, see its README), and the floods (town3d/logan/flood-*.png): water levels on a 52 m grid, compared with the
// 1 m LiDAR at every pixel, so the edge of the water is as sharp as the survey. One at a time, only fetched when picked.
// The PC app carries the same files inside it (data/logan/).
const DATA = desk ? "data/logan/" : "../town3d/logan/";
// Explore Logan's colours (town3d/logan/eo/eo.mjs RAMP and COLOUR)
const KEYS =
{
  heat: [[0, [44, 123, 182]], [0.25, [171, 217, 233]], [0.5, [255, 255, 191]], [0.75, [253, 174, 97]], [1, [215, 25, 28]]],
  wet: [[-0.3, [140, 81, 10]], [-0.1, [223, 194, 125]], [0.1, [166, 217, 106]], [0.3, [26, 150, 65]], [0.5, [33, 102, 172]]]
};
const SWATCH = { sat: "#7fa7c9", heat: "#f46d43", wet: "#1a9641", change: "#3182bd", flood: "#1e88e5" };
const BAR =
{
  heat: `linear-gradient(90deg,${KEYS.heat.map((q) => `rgb(${q[1]})`).join(",")})`, wet: `linear-gradient(90deg,${KEYS.wet.map((q) => `rgb(${q[1]})`).join(",")})`,
  change: "linear-gradient(90deg,#d7301f,#f4a582 40%,rgba(255,255,255,.15) 50%,#92c5de 60%,#2b8cbe)", flood: "linear-gradient(90deg,#9fd3ff,#1e88e5 50%,#0b3d91)"
};
const valueOf = { heat: (g) => (g - 1) / 4, wet: (g) => (g - 1) / 127 - 1, change: (g) => (g - 128) / 10 };
const rampAt = (stops, v) =>
{
  if (v <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const [a0, c0] = stops[i - 1], [a1, c1] = stops[i], t = (v - a0) / (a1 - a0); return c0.map((c, j) => c + (c1[j] - c) * t); }
  return stops[stops.length - 1][1];
};
function keyFor(kind, d)
{
  const k = new Uint8Array(1024);
  for (let g = 1; g < 256; g++)
  {
    let c, a;
    if (kind === "heat") { c = rampAt(KEYS.heat, (valueOf.heat(g) - d.p5) / Math.max(1, d.p95 - d.p5)); a = 200; }
    else if (kind === "wet") { c = rampAt(KEYS.wet, valueOf.wet(g)); a = 200; }
    else
    {
      // lower red, higher blue, as Explore Logan's bar; changes under 0.4 m not drawn
      const v = valueOf.change(g), m = Math.min(1, Math.abs(v) / 4), mix = (a, b) => a.map((x, i) => x + (b[i] - x) * m);
      c = v < 0 ? mix([244, 165, 130], [215, 48, 31]) : mix([146, 197, 222], [43, 140, 190]);
      a = 240 * Math.max(0, Math.min(1, (Math.abs(v) - 0.4) / 1.2));
    }
    k.set([c[0], c[1], c[2], a], g * 4);
  }
  return k;
}
const OV = { kind: "", at: {}, eo: null, floods: null, see: false };
let ovBusy = false, ovGen = 0;
const loganBoxXZ = () => { const [x0, z0] = toXZ(LOGAN_BOX[3], LOGAN_BOX[0]), [x1, z1] = toXZ(LOGAN_BOX[1], LOGAN_BOX[2]); return [x0, z0, x1, z1]; };
const day = (iso) => { const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }); };
async function ovInfo(kind)
{
  if (kind === "flood") return OV.floods || (OV.floods = await (await fetch(DATA + "flood.json")).json());
  return OV.eo || (OV.eo = await (await fetch(DATA + "eo/eo.json")).json());
}
async function showOverlay(kind)
{
  const my = ++ovGen;
  OV.kind = kind; settings.over = kind; keepSettings();
  layerList();
  $("floodBanner").hidden = kind !== "flood";
  if (!kind) { view.setOverlay(null); OV.list = null; drawCard(); needsDraw = true; return; }
  ovBusy = true; status();
  try
  {
    const info = await ovInfo(kind);
    const list = kind === "flood" ? info.events : info.layers[kind].dates;
    if (OV.at[kind] === undefined) OV.at[kind] = kind === "flood" ? Math.max(0, list.findIndex((e) => e.id === "2022")) : list.length - 1;
    const d = list[OV.at[kind]];
    const file = kind === "flood" ? `flood-${d.id}.png` : "eo/" + (kind === "sat" && touch && d.small ? d.small : d.file);
    const blob = await (await fetch(DATA + file)).blob();
    const image = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none", imageOrientation: "none" });
    if (my !== ovGen) { image.close(); return; }
    if (kind === "heat" || kind === "wet" || kind === "change") view.setKey(keyFor(kind, d));
    view.setOverlay({ kind: kind === "sat" ? "rgb" : kind === "flood" ? "flood" : "grey", image, box: loganBoxXZ(), levels: kind === "flood" ? [info.levelScale, info.levelOffset] : null });
    image.close();
    ovCard(kind, info, list, d);
    if (!overLogan()) toast(kind === "flood" ? "The floods cover the City of Logan. Use Jump to to go there." : "This layer covers the City of Logan only.", 3200);
  }
  catch (err)
  {
    console.warn("Over the ground:", err);
    if (my === ovGen) { toast("Couldn't load that layer just now."); OV.kind = ""; view.setOverlay(null); drawCard(); }
  }
  finally { if (my === ovGen) { ovBusy = false; status(); needsDraw = true; drawCard(); } }
}
const overLogan = () => { const [lat, lon] = toLL(cam.x, cam.z); return lon > LOGAN_BOX[0] && lon < LOGAN_BOX[2] && lat > LOGAN_BOX[1] && lat < LOGAN_BOX[3]; };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const NAMES = { sat: "Satellite", heat: "Heat", wet: "Moisture", change: "Ground change", flood: "Flood" };
const ovLabel = (kind, e) => !e ? "" : kind === "flood" ? e.name : kind === "change" ? e.d : day(e.d);
function ovCard(kind, info, list, d) { OV.info = info; OV.list = list; drawCard(); }
function layerHtml()
{
  const kind = OV.kind, list = OV.list;
  if (!kind || !list) return "";
  const i = OV.at[kind], d = list[i], n = list.length;
  let h = `<section data-sec="layer"><div class="row"><i style="background:${SWATCH[kind]}"></i><b>${NAMES[kind]}</b><span data-c-day>${esc(ovLabel(kind, d))}${ovBusy ? " · Loading…" : ""}</span>`
    + `<button type="button" class="cx" data-c="off" aria-label="Turn ${NAMES[kind].toLowerCase()} off" title="Turn ${NAMES[kind].toLowerCase()} off">×</button></div>`;
  if (n > 1) h += `<div class="row"><input type="range" data-c-date min="0" max="${n - 1}" step="1" value="${i}" aria-label="${kind === "flood" ? "Which flood" : NAMES[kind] + " date"}" aria-valuetext="${esc(ovLabel(kind, d))}"></div>`
    + `<small class="ends"><span>${esc(ovLabel(kind, list[0]))}</span><span>${esc(ovLabel(kind, list[n - 1]))}</span></small>`;
  const ends = kind === "heat" ? [`${(+d.p5).toFixed(0)}°C`, `${(+d.p95).toFixed(0)}°C`] : kind === "wet" ? ["dry", "wet"] : kind === "change" ? ["lower", "higher"] : kind === "flood" ? ["shallow", "3 m and deeper"] : null;
  if (ends) h += `<i class="bar" style="background:${BAR[kind]}"></i><small class="ends"><span>${ends[0]}</span>${kind === "heat" && d.p50 !== undefined ? `<span>${esc(d.sensor || "Landsat")}, Logan's median ${(+d.p50).toFixed(0)}°C</span>` : ""}<span>${ends[1]}</span></small>`;
  if (kind === "flood" && d.note) h += `<small class="credit">${esc(d.note)}</small>`;
  return h + `</section>`;
}
// the floods: not official, so a notice to accept first (once a session) and a banner while one shows, as in Explore Logan
function askFlood()
{
  try { if (sessionStorage.getItem("llv-flood-ok")) return Promise.resolve(true); } catch (e) { /* ask */ }
  return new Promise((ok) =>
  {
    const d = $("floodWarn"), back = document.activeElement;
    d.hidden = false; d.querySelector('[data-warn="yes"]').focus();
    const done = (yes) => { d.hidden = true; if (yes) { try { sessionStorage.setItem("llv-flood-ok", "1"); } catch (e) { /* ok */ } } back?.focus?.(); ok(yes); };
    d.querySelector('[data-warn="yes"]').onclick = () => done(true);
    d.querySelector('[data-warn="no"]').onclick = () => done(false);
  });
}
async function pickOver(k)
{
  if (OV.kind === k) { showOverlay(""); return; }
  if (k === "flood" && !(await askFlood())) { layerList(); return; }
  if (touch) closeList();
  showOverlay(k);
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Inspect (Explore Logan's evidence for a spot): tap the ground for every LiDAR survey's height there and the change between them,
// the address, and the Queensland Government's aerial photos of the spot year by year. Copy it all as text.
const QLD_IMG = "https://spatial-img.information.qld.gov.au/arcgis/rest/services/";
const DEM_SVC = QLD_IMG + "Elevation/DEM_TimeSeries_AllUsers/ImageServer", AERIAL = QLD_IMG + "TimeSeries/AerialOrtho_AllUsers/ImageServer";
let inspecting = false, evidence = [];
function setInspect(on)
{
  inspecting = on;
  layerList(); drawCard();
  document.body.classList.toggle("inspecting", on);
  if (on) toast(touch ? "Tap a spot on the ground to see it." : "Click a spot on the ground to see it.", 3000);
  else pin("spot", null);
}
const signed = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2) + " m";
async function inspectAt(sx, sy)
{
  const p = groundPoint(sx, sy);
  if (!p) { toast("Tap the ground (not the sky)."); return; }
  const [lat, lon] = toLL(p.x, p.z), g = groundAt(p.x, p.z);
  pin("spot", lat, lon, "Here");
  evidence = [["Evidence for a spot", `${lat.toFixed(6)}, ${lon.toFixed(6)}`]];
  const box = $("evBody");
  box.innerHTML = `<p class="ev-where"><span id="evAddr">Finding the address…</span><br><small>${lat.toFixed(5)}, ${lon.toFixed(5)}${g !== null ? ` · ground ${g.toFixed(2)} m` : ""}</small></p>
    <h3>Ground height from LiDAR</h3><div id="evLidar"><p class="note">Asking Queensland's elevation service…</p></div>
    <h3>Aerial photos of this spot</h3><div id="evPhotos"><p class="note">Finding photos…</p></div>
    ${svc.on.has("l") ? `<h3>The lot</h3><div id="evLot"><p class="note">Finding the lot…</p></div>` : ""}
    ${svc.on.size ? `<h3>Services here</h3><div id="evSvc"></div>` : ""}`;
  openSheet("evidence", true);
  if (svc.on.has("l"))
  {
    svc.report(p.x, p.z).then((h) =>
    {
      const box2 = $("evLot");
      if (!box2 || !h) return;
      const head = h.report.find((r) => r[0] === "h");
      box2.innerHTML = h.card.length ? `<ul class="ev-list">${h.card.map((r) => `<li>${esc(r.text)}${r.right ? ` <small>${esc(r.right)}</small>` : ""}</li>`).join("")}</ul><p class="note">${esc(svc.sources())}</p>`
        : `<p>${esc(h.title || "No lot here")}</p>`;
      if (head) evidence.push(["Lot", [h.title, ...h.card.map((r) => r.text + (r.right ? " (" + r.right + ")" : ""))].filter(Boolean).join("; ")]);
    }).catch(() => { if ($("evLot")) $("evLot").innerHTML = "<p>The lots didn't load. Try again in a moment.</p>"; });
  }
  if (svc.on.size)
  {
    const near = svc.nearest(p.x, p.z).slice(0, 8);
    $("evSvc").innerHTML = near.length ? `<ul class="ev-list">${near.map((n) => `<li>${esc(n.text)}${n.url ? ` <a href="${esc(n.url)}" target="_blank" rel="noopener">council's page</a>` : ""}</li>`).join("")}</ul><p class="note">From open data. Use Before You Dig Australia before any digging.</p>` : "<p>None of the services shown are within 40 m (fly closer for the fittings).</p>";
    if (near.length) evidence.push(["Services here", near.map((n) => n.text).join("; ")]);
  }
  const ll = JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } });
  // the address (or the lot and plan where there's no street address)
  fetch(`${LOCATOR}/reverseGeocode?f=json&outSR=4326&distance=60&location=${encodeURIComponent(ll)}`, { credentials: "omit" }).then((r) => r.json()).then((j) =>
  {
    const a = j.address;
    const text = !a ? "No address here" : a.Addr_type === "Parcel" ? `Lot and plan ${a.ShortLabel}${a.City ? ", " + a.City : ""}` : (a.Match_addr || a.LongLabel || "").replace(/, Queensland$/, "");
    if ($("evAddr")) $("evAddr").textContent = text;
    evidence.push(["Where", text]);
  }).catch(() => { if ($("evAddr")) $("evAddr").textContent = "Address not found"; });
  // every survey's ground height here (Queensland's DEM time series), as Explore Logan's evidence
  try
  {
    const q = new URL(DEM_SVC + "/getSamples");
    q.search = new URLSearchParams({ geometry: ll, geometryType: "esriGeometryPoint", returnFirstValueOnly: "false", outFields: "name,year,title,res_value", f: "json" }).toString();
    const r = await (await fetch(q, { credentials: "omit" })).json();
    const rows = (r.samples || []).map((x) => ({ h: parseFloat(x.value), y: +(x.attributes || {}).year, n: (x.attributes || {}).name || "", res: +(x.attributes || {}).res_value }))
      .filter((x) => Number.isFinite(x.h) && x.y > 2005 && x.res && x.res <= 2).sort((a, b) => b.y - a.y || a.n.localeCompare(b.n));
    const seen = new Set(), keep = rows.filter((x) => !seen.has(x.y) && seen.add(x.y));
    if (!keep.length) { $("evLidar").innerHTML = "<p>No LiDAR survey covers this spot.</p>"; evidence.push(["LiDAR", "No survey covers this spot"]); }
    else
    {
      const first = keep[keep.length - 1], lastS = keep[0], dif = lastS.h - first.h;
      const note = keep.length > 1 ? `<p><b>${signed(dif)}</b> from ${first.y} to ${lastS.y}. ${Math.abs(dif) < 0.3 ? "Within the surveys' usual difference (about ±0.15 to 0.3 m): no clear change." : dif < 0 ? "Lower now: cut, erosion, settling or something taken away." : "Higher now: fill, building up or something added."}</p>` : "";
      $("evLidar").innerHTML = `<ul class="ev-list">${keep.map((x) => `<li><b>${x.y}</b> ${x.h.toFixed(2)} m <small>${esc(x.n.replace(/_/g, " "))}</small></li>`).join("")}</ul>${note}<p class="note">Bare-earth heights in metres AHD, each from that year's 1 m LiDAR ground model.</p>`;
      evidence.push(["LiDAR ground heights (m AHD)", keep.map((x) => `${x.y}: ${x.h.toFixed(2)} m`).join("; ") + (keep.length > 1 ? `; change ${signed(dif)}` : "")]);
    }
  }
  catch (err) { $("evLidar").innerHTML = "<p>Queensland's elevation service didn't answer. Try again in a moment.</p>"; }
  // the Queensland Government's public aerial photos of the spot, newest first
  try
  {
    const q = new URL(AERIAL + "/query");
    q.search = new URLSearchParams({ geometry: ll, geometryType: "esriGeometryPoint", spatialRel: "esriSpatialRelIntersects", outFields: "objectid,name,year,res_value,capturestart,is_public", returnGeometry: "false", f: "json" }).toString();
    const r = await (await fetch(q, { credentials: "omit" })).json();
    const all = (r.features || []).map((f) => f.attributes).filter((f) => f.is_public !== 0 && f.year).sort((a, b) => b.year - a.year || (a.res_value || 99) - (b.res_value || 99));
    const seen = new Set(), keep = all.filter((f) => !seen.has(f.year) && seen.add(f.year)).slice(0, touch ? 10 : 16);
    if (!keep.length) { $("evPhotos").innerHTML = "<p>No public aerial photos cover this spot.</p>"; }
    else
    {
      const span = 80, dLat = span / 110815, dLon = span / 98577;
      const img = (f, px, s = span) =>
      {
        const u = new URL(AERIAL + "/exportImage");
        u.search = new URLSearchParams({ bbox: [lon - dLon * s / span, lat - dLat * s / span, lon + dLon * s / span, lat + dLat * s / span].join(","), bboxSR: "4326", imageSR: "3857",
          size: `${px},${px}`, format: "jpg", f: "image", mosaicRule: JSON.stringify({ mosaicMethod: "esriMosaicLockRaster", lockRasterIds: [f.objectid] }) }).toString();
        return u.href;
      };
      const when = (f) => f.capturestart ? new Date(f.capturestart).toLocaleDateString("en-AU", { month: "short", year: "numeric" }) : String(f.year);
      $("evPhotos").innerHTML = `<div class="ev-strip">${keep.map((f) => `<a href="${esc(img(f, 1600, span * 2))}" target="_blank" rel="noopener" title="${esc(f.name)}"><img src="${esc(img(f, 240))}" alt="Aerial photo, ${esc(when(f))}" decoding="async" width="112" height="112"><span>${esc(when(f))}${f.res_value ? " · " + f.res_value + " cm" : ""}</span></a>`).join("")}</div><p class="note">160 m across, the spot in the middle. Tap one for a bigger view. © State of Queensland.</p>`;
      evidence.push(["Aerial photos here", keep.map((f) => `${when(f)} ${f.name}`).join("; ")]);
    }
  }
  catch (err) { $("evPhotos").innerHTML = "<p>The aerial photo service didn't answer. Try again in a moment.</p>"; }
}
$("evCopy").addEventListener("click", async () =>
{
  const text = evidence.map(([h, t], i) => (i ? `- ${h}: ${t}` : `${h}: ${t}`)).join("\n")
    + "\n\nSources: Queensland LiDAR ground models (DEM time series) and aerial photos, © State of Queensland, CC BY 4.0; Queensland's address finder (QldLocator). Not endorsed by Logan City Council.";
  try { if (desk && desk.copy) await desk.copy(text); else await navigator.clipboard.writeText(text); toast("Evidence copied."); }
  catch (err) { toast("The evidence couldn't be copied."); }
}, PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// Services: Explore Logan's pipes and the rest (js/services.js), for everyone (Ash, 12 December 2026: "Anyone to see services", as
// in Explore Logan since 10 December)
svc = createServices({ view, base: DATA + "services/", touch, changed: () => { needsDraw = true; status(); hereTick(true); drawCard(); } });
function svcUi()
{
  for (const id of settings.svc) svc.set(id, true);
  layerList(); hereTick(true); drawCard();
}
// ---- the lists, as Explore Logan's (Ash, 13 December 2026: "Aim for the look and feel of that app"; and before, 12 December, "Make
// those btns more like Logan 3d", "I can't see temperature or some of the other things needed"). Layers: the flood, the property,
// around town, then Inspect and what goes over the ground (Satellite, Heat, Moisture, Ground change). Pipes: the water, sewer and
// stormwater, and What's here. Each a button with its colour, its name and what's in it, as Explore's say it.
const EO_WHAT =
{
  sat: "Sentinel-2 satellite photo, 10 m. Slide through the dates to see what's changed",
  heat: "Landsat surface temperature on a clear day, about 30 m (100 m sensor). Red is hotter than the rest of Logan that day",
  wet: "Moisture index (NDMI) from Sentinel-2, 20 m. Brown is dry ground or stressed plants, green healthy, blue wet",
  change: "How far the ground rose or fell between Queensland's LiDAR surveys. Red lower, blue higher: earthworks, cut and fill, erosion"
};
const SVC_WHAT =
{
  w: "Mains, hydrants, valves, reservoirs, pump stations", s: "Sewers, rising mains, maintenance holes, pump stations", d: "Pipes, culverts, open drains, pits, treatment devices",
  e: "Transmission lines, substations, pipeline licences", k: "Streetlights (Energex's and council's), bus stops, traffic signals (2018) and footpaths",
  p: "Public toilets, and the bike and walking trails council manages", m: "Mobile and nbn towers, and which networks are on each. Based on Australian Communications and Media Authority information",
  l: "Lot boundaries, with easements in violet. What's here gives the lot's zone and planning overlays", a: "The applications council is assessing, without applicants' names"
};
let openList_ = "", listKeys = { eo: "", svc: "" };
function layerList()
{
  if (!svc) return;
  const item = (key, on, sw, name, what, cls = "") => `<button type="button" role="menuitemcheckbox" aria-checked="${on}" data-l="${key}"><i${cls ? ` class="${cls}"` : ""}${sw ? ` style="background:${sw}"` : ""}>${cls === "q" ? "?" : cls === "g" ? "⌖" : ""}</i>${esc(name)}<small>${esc(what)}</small></button>`;
  const theme = (id) => { const t = svc.THEMES.find((x) => x.id === id); return t ? item("svc:" + id, svc.on.has(id), svc.KEY[id], t.name, SVC_WHAT[id]) : ""; };
  const hd = (t) => `<p class="hd">${t}</p>`;
  const eo = item("over:flood", OV.kind === "flood", SWATCH.flood, OV.kind === "flood" && OV.list ? ovLabel("flood", OV.list[OV.at.flood]) : "Flood", OV.kind === "flood" ? "Showing now. Choose it again for no flood" : "Past floods, and the 1 in 100 year and others. Not official")
    + hd("Property") + theme("l") + theme("a")
    + item("here", !!settings.here, "", "What's here", "The lot under the + in the view: its zone, overlays and easements, and the applications near", "q")
    + hd("Around town") + theme("e") + theme("k") + theme("p") + theme("m")
    + hd("Inspect a spot") + item("inspect", inspecting, "", "Inspect", "Tap any spot on the ground for its evidence: LiDAR heights in every survey, aerial photos year by year, its lot and the services near", "g")
    + hd("Over the ground") + ["sat", "heat", "wet", "change"].map((k) => item("over:" + k, OV.kind === k, SWATCH[k], k === "heat" ? "Heat (temperature)" : NAMES[k], EO_WHAT[k])).join("")
    + `<p>Satellite: contains modified Copernicus Sentinel-2 data. Heat: Landsat 8 and 9, courtesy of the U.S. Geological Survey. Aerial photos and LiDAR come live from the Queensland Government. Not endorsed by Logan City Council.</p>`;
  const pipes = hd("Pipes") + theme("w") + theme("s") + theme("d")
    + item("here", !!settings.here, "", "What's here", "The lot and the nearest pipes under the + in the view: size, material, age", "q")
    + `<p><b>Never dig or design from this.</b> It's from open data, and not endorsed by Logan City Council. Lodge a free <a href="https://www.byda.com.au/" target="_blank" rel="noopener">Before You Dig Australia</a> enquiry.</p>`;
  if (eo !== listKeys.eo) { listKeys.eo = eo; $("eoList").innerHTML = eo; }
  if (pipes !== listKeys.svc) { listKeys.svc = pipes; $("svcList").innerHTML = pipes; }
  // the buttons: pressed while something of theirs is on (Explore's)
  $("eoBtn").setAttribute("aria-pressed", String(!!OV.kind || inspecting || ["l", "a", "e", "k", "p", "m"].some((id) => svc.on.has(id))));
  $("svcBtn").setAttribute("aria-pressed", String(["w", "s", "d"].some((id) => svc.on.has(id))));
}
function openList(which)
{
  const was = openList_;
  closeList();
  if (was === which) return;
  closeSheet(false);
  openList_ = which; layerList();
  $(which + "List").hidden = false; $(which + "Btn").setAttribute("aria-expanded", "true");
  $(which + "List").querySelector("button")?.focus({ preventScroll: true });
}
function closeList()
{
  if (!openList_) return;
  $(openList_ + "List").hidden = true; $(openList_ + "Btn").setAttribute("aria-expanded", "false"); openList_ = "";
}
$("eoBtn").addEventListener("click", () => openList("eo"), PASSIVE);
$("svcBtn").addEventListener("click", () => openList("svc"), PASSIVE);
$("lidBtn").addEventListener("click", () => { lidMore = !lidMore || !touch; drawCard(); }, PASSIVE);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeList(); }, PASSIVE);
canvas.addEventListener("pointerdown", () => closeList(), PASSIVE);
for (const id of ["eoList", "svcList"]) $(id).addEventListener("click", (e) =>
{
  const b = e.target.closest("[data-l]");
  if (!b) return;
  const k = b.dataset.l;
  if (k === "inspect") { setInspect(!inspecting); if (inspecting) closeList(); }
  else if (k === "here") setHere(!settings.here);
  else if (k.startsWith("over:")) pickOver(k.slice(5));
  else if (k.startsWith("svc:"))
  {
    const t = k.slice(4), yes = !svc.on.has(t);
    if (yes) settings.svc.add(t); else settings.svc.delete(t);
    keepSettings(); svc.set(t, yes); svcMove(true);
    if (t === "l" && !yes && settings.here) setHere(false);   // What's here names the lots: it goes with them
  }
  layerList(); drawCard();
}, PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// What's here, as Explore Logan's (Ash, 12 December 2026, "Add those 2 things": the lots and What's here): the lot under the cross in
// the view, its zone, overlays and easements, the applications on it or near and the services nearest, in the card; Full report has
// all of it, to copy.
let hereAt = 0, hereSec = "", hereRep = [], hereName = "";
function setHere(yes)
{
  settings.here = yes; keepSettings();
  if (yes && !svc.on.has("l")) { settings.svc.add("l"); keepSettings(); svc.set("l", true); }
  layerList();
  if (!yes) { svc.clearPick(); hereSec = ""; if (openId === "siteReport") closeSheet(); }
  svcMove(true); hereTick(true); drawCard();
}
function hereTick(force)
{
  const on = !!(settings.here && svc);
  $("cross").hidden = !on;
  if (!on) { if (hereSec) { hereSec = ""; drawCard(); } return; }
  const t = performance.now();
  if (!force && t - hereAt < 450) return;
  hereAt = t;
  // the spot: in the middle of the view that's left between the card and the bottom (a phone's Look stick and Up and Down)
  const top = Math.max($("card").getBoundingClientRect().bottom, $("slides").getBoundingClientRect().bottom), bottom = innerHeight - (touch ? 170 : 20);
  const sx = innerWidth / 2, sy = bottom - top > 80 ? (top + bottom) / 2 : innerHeight / 2;
  const cross = $("cross");
  if (cross.style.top !== sy + "px") cross.style.top = sy + "px";
  const p = groundPoint(sx, sy) || pivot(), h = svc.here(p.x, p.z);
  if (h.state === "ok") { hereRep = h.report; hereName = h.title; }
  const rows = h.state === "far" ? `<small class="dim">Fly lower to see the lots here.</small>`
    : h.state === "wait" ? `<small class="dim">Loading the lots…</small>`
    : h.card.length ? `<ul class="lines">${h.card.slice(0, touch ? 3 : 5).map((r) => `<li><i${r.dot ? ` style="background:${r.dot}"` : ' style="visibility:hidden"'}></i><span>${esc(r.text)}</span>${r.right ? `<b>${esc(r.right)}</b>` : ""}</li>`).join("")}</ul>`
    : `<small class="dim">${esc(h.title)}</small>`;
  const sec = `<section data-sec="here"><div class="row"><i class="q">?</i><b>What's here</b><span>under the +</span>`
    + `<button type="button" class="cbtn" data-c="report"${h.state === "ok" ? "" : " disabled"}>Full report</button><button type="button" class="cx" data-c="hereoff" aria-label="Stop What's here" title="Stop What's here">×</button></div>${rows}</section>`;
  if (sec !== hereSec) { hereSec = sec; drawCard(); }
  if (openId === "siteReport") fillReport();
}
let reportHtml = "";
function fillReport()
{
  const html = hereRep.map((r) => r[0] === "h" ? `<p class="sr-h">${esc(r[1])}</p>` : `<p>${esc(r[1])}${r[0] === "a" && r[2] ? ` <a href="${esc(r[2])}" target="_blank" rel="noopener">Open on council's site</a>` : ""}</p>`).join("");
  if (html !== reportHtml) { reportHtml = html; $("srBody").innerHTML = html || "<p>Fly lower, over a lot.</p>"; }
  $("srNote").textContent = svc.sources();
}
const reportText = (rep) => rep.map((r) => r[0] === "h" ? "\n" + r[1] : "- " + r[1] + (r[0] === "a" && r[2] ? " " + r[2] : "")).join("\n").trim() + "\n\n" + svc.sources();
$("srCopy").addEventListener("click", async () =>
{
  const text = reportText(hereRep);
  try { if (desk && desk.copy) await desk.copy(text); else await navigator.clipboard.writeText(text); toast("Site report copied."); }
  catch (err) { toast("The report couldn't be copied."); }
}, PASSIVE);
// the services showing: their colours and the Before You Dig line
function svcHtml()
{
  const on = svc ? [...svc.on] : [];
  if (!on.length) return "";
  return `<section data-sec="svc"><div class="keys">${on.map((id) => `<span><i style="background:${svc.KEY[id]}"></i>${esc(svc.THEMES.find((t) => t.id === id).name)}</span>`).join("")}${svc.busy ? `<span class="dim">Loading…</span>` : ""}</div>`
    + `<small class="dim">From open data. Never dig or design from this: use Before You Dig Australia.</small></section>`;
}
// Inspect's part
const pickHtml = () => !inspecting ? "" : `<section data-sec="pick"><div class="row"><i class="q">⌖</i><b>Inspect</b><span>Tap the ground for its evidence</span>`
  + `<button type="button" class="cbtn" data-c="pickhere" title="Evidence for the spot in the middle of the view">Here</button><button type="button" class="cx" data-c="pickoff" aria-label="Stop inspecting" title="Stop inspecting">×</button></div></section>`;

// ---- the card: what's on, as Explore's (the layer, the LiDAR, Inspect, What's here, the services), drawn again when it changes; not
// while a slider is held (its own label follows it)
let cardHtml = "", sliding = false;
function drawCard()
{
  if (sliding) return;
  const html = layerHtml() + lidarHtml() + pickHtml() + (settings.here ? hereSec : "") + svcHtml();
  if (html !== cardHtml) { cardHtml = html; $("card").innerHTML = html; }
  $("lidBtn").setAttribute("aria-pressed", String(settings.colour === 1 || settings.colour === 3));
}
$("card").addEventListener("click", (e) =>
{
  const b = e.target.closest("[data-c]");
  if (!b) return;
  const id = b.dataset.c;
  if (id === "off") showOverlay("");
  else if (id === "more") { lidMore = !lidMore; drawCard(); $("card").querySelector('[data-c="more"]')?.focus({ preventScroll: true }); }
  else if (id === "height") setColour(settings.colour === 1 ? 0 : 1);   // (on, or off to the photo; one turns the other off)
  else if (id === "change") setColour(settings.colour === 3 ? 0 : 3);
  else if (id === "report") { fillReport(); openSheet("siteReport", true); }
  else if (id === "hereoff") setHere(false);
  else if (id === "pickoff") setInspect(false);
  else if (id === "pickhere") inspectAt(innerWidth / 2, innerHeight / 2);
}, PASSIVE);
$("card").addEventListener("input", (e) =>
{
  const el = e.target;
  sliding = true;
  if (el.matches("[data-c-date]") && OV.kind) { const d = OV.list[+el.value], t = $("card").querySelector("[data-c-day]"); if (t) t.textContent = ovLabel(OV.kind, d); el.setAttribute("aria-valuetext", ovLabel(OV.kind, d)); }
  if (el.matches("[data-c-year]")) { const y = yearsUp()[+el.value], t = $("card").querySelector("[data-lid-year]"); if (t && y) t.textContent = y; el.setAttribute("aria-valuetext", String(y)); }
}, PASSIVE);
// (a slider pressed and let go without moving sends no change: the card is drawn again once the finger or mouse is up)
for (const k of ["pointerup", "pointercancel"]) $("card").addEventListener(k, () => { if (sliding) setTimeout(() => { if (sliding) { sliding = false; drawCard(); } }, 300); }, PASSIVE);
$("card").addEventListener("change", (e) =>
{
  const el = e.target;
  sliding = false;
  if (el.matches("[data-c-date]") && OV.kind) { OV.at[OV.kind] = +el.value; showOverlay(OV.kind); }
  else if (el.matches("[data-c-year]")) { const y = yearsUp()[+el.value]; if (y) setSurvey(String(y)); }
  else drawCard();
}, PASSIVE);

let svcAt = 0;
function svcMove(now)
{
  if (!svc || !svc.on.size) return;
  const t = performance.now();
  if (!now && t - svcAt < 250) return;
  svcAt = t;
  const p = pivot(), d = Math.hypot(cam.x - p.x, cam.y - p.y, cam.z - p.z);
  svc.update(p.x, p.z, Math.max(above() * 7, d * 2.4));
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Where you are (Ash, 12 December 2026: "Sometimes it's hard to find where I am"): a small map of Logan, top left, with the patch of
// ground you're looking at and the suburb in the middle of the view. Tap it for a bigger one, and tap the bigger one to go there.
let outline = null, miniAt = 0;
fetch("outline.json").then((r) => r.json()).then((d) => { outline = d; miniAt = 0; drawMini(true); }).catch(() => { /* no map */ });
const inRings = (x, z, rings) =>
{
  let hit = false;
  for (const r of rings) for (let i = 0, n = r.length >> 1, j = n - 1; i < n; j = i++)
  {
    const xi = r[i * 2], zi = r[i * 2 + 1], xj = r[j * 2], zj = r[j * 2 + 1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
};
function suburbAt(x, z)
{
  if (!outline) return "";
  for (const sb of outline.suburbs) if (inRings(x, z, sb.r)) return sb.n;
  return inRings(x, z, outline.boundary) ? "Logan" : "";
}
// the ground the screen shows: where its corners' rays meet the ground (or, above the horizon, as far as the view reaches)
function footprint()
{
  const out = [], gy = groundGuess * ex();
  for (const [nx, ny] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
  {
    const { o, d } = rayThrough(cam3, nx, ny);
    let t = d[1] < -0.01 ? (gy - o[1]) / d[1] : Infinity;
    const hd = Math.hypot(d[0], d[2]) || 1;
    t = Math.min(t, fogFar / hd);
    out.push([o[0] + d[0] * t, o[2] + d[2] * t]);
  }
  return out;
}
function drawMap(cv, w, h, big)
{
  if (!outline || !cam3) return;
  const pr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * pr)) { cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); }
  const g = cv.getContext("2d"), [bx0, bz0, bx1, bz1] = loganBoxXZ(), pad = big ? 14 : 6;
  const k = Math.min((w - 2 * pad) / (bx1 - bx0), (h - 2 * pad) / (bz1 - bz0)), ox = (w - (bx1 - bx0) * k) / 2, oz = (h - (bz1 - bz0) * k) / 2;
  const X = (x) => (ox + (x - bx0) * k) * pr, Z = (z) => (oz + (z - bz0) * k) * pr;
  cv._map = { k, ox, oz, bx0, bz0 };
  g.clearRect(0, 0, cv.width, cv.height);
  const ring = (r) => { g.moveTo(X(r[0]), Z(r[1])); for (let i = 2; i < r.length; i += 2) g.lineTo(X(r[i]), Z(r[i + 1])); g.closePath(); };
  // (the small one on dark glass, the big one on white, as Explore's)
  const ink = big ? "#1b1830" : "#fff";
  g.beginPath(); outline.boundary.forEach(ring); g.fillStyle = big ? "#f1f0f6" : "rgba(255, 255, 255, 0.12)"; g.fill();
  g.beginPath(); outline.suburbs.forEach((sb) => sb.r.forEach(ring)); g.strokeStyle = big ? "#c9c6d6" : "rgba(255, 255, 255, 0.25)"; g.lineWidth = 0.8 * pr; g.stroke();
  g.beginPath(); outline.boundary.forEach(ring); g.strokeStyle = ink; g.lineWidth = 1.5 * pr; g.stroke();
  if (big)
  {
    // the suburb names that fit without touching another, the one you're over first and in bold
    const fam = getComputedStyle(document.body).fontFamily, here = suburbAt(pivot().x, pivot().z), taken = [];
    g.textAlign = "center"; g.textBaseline = "middle";
    const order = suburbs.slice().sort((a, b) => (b.n === here) - (a.n === here));
    for (const p of order)
    {
      const [x, z] = toXZ(p.lat, p.lon), mine = p.n === here;
      g.font = `${mine ? 800 : 400} ${12 * pr}px ${fam}`;
      const tw = g.measureText(p.n).width, th = 13 * pr, bx = X(x) - tw / 2 - 2 * pr, by = Z(z) - th / 2;
      if (taken.some((t) => bx < t[2] && bx + tw + 4 * pr > t[0] && by < t[3] && by + th > t[1])) continue;
      taken.push([bx, by, bx + tw + 4 * pr, by + th]);
      g.fillStyle = mine ? "#1b1830" : "#5d5a6e";
      g.fillText(p.n, X(x), Z(z));
    }
  }
  // what you're looking at, and where you are
  const fp = footprint();
  g.beginPath(); fp.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath();
  g.fillStyle = "rgba(255, 211, 107, 0.4)"; g.fill(); g.strokeStyle = "#ffd36b"; g.lineWidth = 1.2 * pr; g.stroke();
  const cx = X(cam.x), cz = Z(cam.z), r = (big ? 6 : 4) * pr;
  g.beginPath(); g.moveTo(cx - Math.sin(cam.yaw) * r * 2.4, cz - Math.cos(cam.yaw) * r * 2.4); g.lineTo(cx, cz); g.strokeStyle = ink; g.lineWidth = 2 * pr; g.stroke();
  g.beginPath(); g.arc(cx, cz, r, 0, 6.2832); g.fillStyle = "#ffd36b"; g.fill(); g.strokeStyle = big ? "#1b1830" : "#fff"; g.lineWidth = 1.5 * pr; g.stroke();
}
let miniName = "";
function drawMini(force)
{
  if (touch) return;   // (not on a phone: Ash, "Remove the suburb top left on phones")
  const t = performance.now();
  if (!force && t - miniAt < (touch ? 150 : 90)) return;
  miniAt = t;
  const mc = $("miniCanvas");
  drawMap(mc, mc.clientWidth || 132, mc.clientHeight || 112, false);
  const p = pivot(), name = suburbAt(p.x, p.z) || "Outside Logan";
  if (name !== miniName) { miniName = name; $("miniWhere").textContent = name; $("mini").setAttribute("aria-label", `Map of Logan: you're looking at ${name}. Open the bigger map`); }
  if (!$("bigMap").hidden) drawBig();
}
function drawBig()
{
  const cv = $("bigCanvas"), w = Math.min(innerWidth - 48, 720, Math.round((innerHeight - 200) / 0.84)), h = Math.round(w * 0.84);
  cv.style.width = w + "px"; cv.style.height = h + "px";
  drawMap(cv, w, h, true);
}
$("mini").addEventListener("click", () => { $("bigMap").hidden = false; drawBig(); $("bigMapX").focus(); }, PASSIVE);
$("bigMapX").addEventListener("click", () => { $("bigMap").hidden = true; $("mini").focus(); }, PASSIVE);
$("bigMap").addEventListener("click", (e) => { if (e.target === $("bigMap")) $("bigMap").hidden = true; }, PASSIVE);
$("bigCanvas").addEventListener("click", (e) =>
{
  const cv = $("bigCanvas"), m = cv._map, r = cv.getBoundingClientRect();
  if (!m) return;
  const x = m.bx0 + (e.clientX - r.left - m.ox) / m.k, z = m.bz0 + (e.clientY - r.top - m.oz) / m.k;
  if (!outline || !inRings(x, z, outline.boundary)) { toast("Tap somewhere inside Logan."); return; }
  $("bigMap").hidden = true;
  const [lat, lon] = toLL(x, z), p = pivot(), d = Math.hypot(cam.x - p.x, cam.y - p.y, cam.z - p.z);
  lookAt(lat, lon, Math.max(400, Math.min(6000, d)), Math.max(35, Math.min(70, -cam.pitch * 180 / Math.PI)));
  toast(suburbAt(x, z) || "Logan");
}, PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// Start
applyQuality();
kNow = kStart();
svcUi();
drawCard();
if (settings.over) showOverlay(settings.over);
hintText();
refreshSurveys(startAt.lat, startAt.lon);
requestAnimationFrame(tick);
// for tests and for checking on a phone: LLV.stats()
window.LLV =
{
  tiles, cam, here, groundAt, flyTo, view, showOverlay, inspectAt, setInspect, lookAt, draw: () => { needsDraw = true; },
  split: () => [kNow, Q.k], services: () => svc, suburbAt, setColour, withChange: () => drawn.filter((t) => t.gpu && t.gpu.h0Tex).length,
  stats: () => ({ firstGroundMs: firstGround, drawn: drawn.length, held: tiles.size, busy: inflight + queue.length + arrived.length, pixelRatio: prNow, level: level(), frameMs: +frameMs.toFixed(1), triangles: view.info.triangles, calls: view.info.calls, textures: view.textures, base: baseSet.size })
};
