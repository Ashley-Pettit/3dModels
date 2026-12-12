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
  balanced: { k: 1.3,  far: 65,  near: 129, pr: 1.5, cap: 110, par: 5, store: 800,  hiPhoto: false, uploads: 2 },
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
  colour: +(P.get("colour") ?? saved.colour ?? 0) || 0,
  exag: [1, 2, 4].includes(+(P.get("exag") ?? saved.exag)) ? +(P.get("exag") ?? saved.exag) : 2,
  quality: ["auto", "low", "balanced", "high"].includes(saved.quality) ? saved.quality : "auto",
  names: saved.names !== false,
  mode: (P.get("mode") ?? saved.mode) === "fly" ? "fly" : "map",
  survey: (P.get("survey") ?? "").replace(/\D/g, "").slice(0, 4)
};
const keepSettings = () => { try { localStorage.setItem("llv-settings", JSON.stringify({ colour: settings.colour, exag: settings.exag, quality: settings.quality, names: settings.names, mode: settings.mode })); } catch (e) { /* private mode */ } };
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
  worker.postMessage({ type: "load", id: t.id, z: t.z, x: t.x, y: t.y, n: N, survey: settings.survey, hiPhoto: Q.hiPhoto && t.z >= ZMAX - 1, base, keepBase: !desk });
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
  t.gpu = view.makeTile(m.h, N, photo);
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
  const split = t.z < ZMAX && distTo(t, cx, cy, cz, e) < Q.k * size;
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
const cam = { x: 0, y: 0, z: 0, yaw: startAt.yaw, pitch: Math.max(-1.55, Math.min(1.2, startAt.pitch)) };
[cam.x, cam.z] = toXZ(startAt.lat, startAt.lon);
cam.y = groundGuess * ex() + Math.max(3, startAt.alt);
let hold = { alt: Math.max(3, startAt.alt), until: performance.now() + 20000 };   // till the ground under you is in (or you move), keep this height above it
const letGo = () => { hold.until = 0; };
let fogFar = 20000;
const PITCH = { map: [-1.553, -0.07], fly: [-1.5, 1.2] };
const clampPitch = (p) => Math.max(PITCH[settings.mode][0], Math.min(PITCH[settings.mode][1], p));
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
    trip = null; needsDraw = true; needsPlan = true;
    return;
  }
  trip = { t0: performance.now(), ms, from: { ...cam, alt: above() }, to: { x: tx, z: tz, yaw: cam.yaw + dyaw, pitch, alt } };
}
const ease = (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

// ---------------------------------------------------------------------------------------------------------------------------------
// Controls. Map (the default): drag the ground, pinch or scroll to zoom, two fingers twist to turn and slide up or down to tilt;
// on a computer right-drag (or Ctrl-drag) turns and tilts. Fly: Explore's Free view, with sticks on a phone and W A S D on a computer.
// Every listener is passive (the rule Explore's sticks keep: CLAUDE.md), and each finger is followed by its own id.
const keys = new Set();
addEventListener("keydown", (e) =>
{
  if (e.target.closest && e.target.closest("input, select, textarea, [role=dialog]")) return;
  if (e.target.closest && e.target.closest("button, a") && (e.code === "Space" || e.code === "Enter")) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  keys.add(e.code); letGo();
  if (e.code === "KeyN") faceNorth();
  else if (e.code === "KeyT") lookDown();
  else if (e.code === "KeyG") openSheet("goto");
  else if (e.code === "KeyL") openSheet("layers");
  else if (e.code === "KeyM") setMode(settings.mode === "map" ? "fly" : "map");
}, PASSIVE);
addEventListener("keyup", (e) => keys.delete(e.code), PASSIVE);
addEventListener("blur", () => keys.clear(), PASSIVE);

// An iPhone can cancel a thumb that's still down and hand it straight back as a new touch (Explore's sticks, 7 December 2026:
// CLAUDE.md). So a cancelled stick waits 0.4 s where it was, and a new touch within 48 px of the thumb (before or after the cancel)
// carries on holding it; the view ignores a touch a stick has taken back.
const STICK_KEEP = 400, STICK_NEAR = 48;
const stick = { move: { id: null, x: 0, y: 0 }, look: { id: null, x: 0, y: 0 } };
const claimed = new Set();
let updown = 0;
for (const el of document.querySelectorAll(".joy"))
{
  const S = stick[el.dataset.joy], knob = el.querySelector("b");
  S.el = el; S.keep = 0; S.cx = 0; S.cy = 0;
  const at = (e) =>
  {
    const r = el.getBoundingClientRect(), rad = r.width / 2;
    let x = (e.clientX - r.left - rad) / rad, y = (e.clientY - r.top - rad) / rad;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    S.x = x; S.y = y; S.cx = e.clientX; S.cy = e.clientY; knob.style.transform = `translate(${x * 35}px, ${y * 35}px)`;
  };
  S.take = (id, e) => { S.id = id; S.keep = 0; claimed.add(id); try { el.setPointerCapture(id); } catch (err) { /* ok */ } if (e) at(e); };
  const reset = () => { S.id = null; S.keep = 0; S.x = S.y = 0; knob.style.transform = ""; };
  el.addEventListener("pointerdown", (e) => { letGo(); if (S.id !== null) return; S.take(e.pointerId, e); }, PASSIVE);
  el.addEventListener("pointermove", (e) => { if (e.pointerId === S.id) at(e); }, PASSIVE);
  el.addEventListener("pointerup", (e) => { if (e.pointerId === S.id) { claimed.delete(e.pointerId); reset(); } }, PASSIVE);
  const cancel = (e) =>
  {
    if (e.pointerId !== S.id) return;
    claimed.delete(e.pointerId);
    // a new touch that came just before the cancel, near the thumb, on the view: it's the same thumb
    for (const [id, q] of ptrs) if (performance.now() - q.t0 < STICK_KEEP && Math.hypot(q.sx - S.cx, q.sy - S.cy) < STICK_NEAR) { ptrs.delete(id); grab = null; gest = null; S.take(id); return; }
    S.id = null; S.keep = performance.now() + STICK_KEEP;
    setTimeout(() => { if (S.id === null && S.keep) reset(); }, STICK_KEEP + 20);
  };
  el.addEventListener("pointercancel", cancel, PASSIVE);
  el.addEventListener("lostpointercapture", (e) => { if (e.pointerId === S.id && S.keep === 0) cancel(e); }, PASSIVE);
}
// ...and one that comes just after it
document.addEventListener("pointerdown", (e) =>
{
  for (const S of Object.values(stick)) if (S.id === null && S.keep > performance.now() && Math.hypot(e.clientX - S.cx, e.clientY - S.cy) < STICK_NEAR) { S.take(e.pointerId); return; }
}, { capture: true, passive: true });
for (const el of document.querySelectorAll(".ud"))
{
  const d = +el.dataset.ud;
  let id = null;
  el.addEventListener("pointerdown", (e) => { id = e.pointerId; updown = d; try { el.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } }, PASSIVE);
  const up = (e) => { if (e.pointerId !== id) return; id = null; if (updown === d) updown = 0; };
  el.addEventListener("pointerup", up, PASSIVE);
  el.addEventListener("pointercancel", up, PASSIVE);
  el.addEventListener("lostpointercapture", up, PASSIVE);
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
  if (claimed.has(e.pointerId)) return;                        // a stick's thumb, given back by the phone
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t0: performance.now(), button: e.button, turn: e.button === 2 || e.ctrlKey || (e.shiftKey && e.pointerType === "mouse") });
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
  fling = null; trip = null; zoomAnim = null; turnAnim = null; track = []; letGo();
  if (ptrs.size > 1) tapOk = false; else tapOk = true;
  if (ptrs.size === 1 && settings.mode === "map") grab = ptrs.get(e.pointerId).turn ? null : groundPoint(e.clientX, e.clientY);
  if (ptrs.size === 2) { grab = null; gest = twoFingers(); }
}, PASSIVE);
canvas.addEventListener("pointermove", (e) =>
{
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (settings.mode === "map")
  {
    if (ptrs.size === 1)
    {
      if (p.turn) { const c = pivot(); turnAround(c, -dx * 0.006); tiltAround(c, -dy * 0.005); }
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
      const g = twoFingers(), c = groundPoint(g.mx, g.my) || pivot();
      if (gest.d > 0 && g.d > 0) zoomAt(c, g.d / gest.d);
      let da = g.ang - gest.ang;
      if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      if (Math.abs(da) < 0.5) turnAround(c, da);
      // both fingers sliding up or down tilt (each finger's move comes as its own event, so a pinch or twist moves the midpoint
      // up and back again and its tilt cancels out)
      const dmy = g.my - gest.my;
      if (dmy) tiltAround(pivot(), -dmy * 0.007);
      gest = g;
    }
  }
  else
  {
    if (ptrs.size === 1) { cam.yaw -= dx * 0.005; cam.pitch = clampPitch(cam.pitch - dy * 0.004); needsDraw = true; }
    else if (ptrs.size === 2 && gest) { const g = twoFingers(); forward((g.d - gest.d) * speed() * 0.012); gest = g; }
  }
}, PASSIVE);
let tapOk = false, lastTap = 0;
const lift = (e) =>
{
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  ptrs.delete(e.pointerId);
  if (tapOk && ptrs.size === 0 && settings.mode === "map" && p.button === 0 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12 && performance.now() - p.t0 < 300)
  {
    const now = performance.now();
    if (now - lastTap < 320) { const q = groundPoint(e.clientX, e.clientY); if (q) zoomStep(q, 2.2); lastTap = 0; grab = null; track = []; return; }
    lastTap = now;
  }
  if (ptrs.size < 2) gest = null;
  if (ptrs.size === 1 && settings.mode === "map") { const [q] = ptrs.values(); grab = q.turn ? null : groundPoint(q.x, q.y); track = []; }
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
  if (settings.mode === "map") { const p = groundPoint(e.clientX, e.clientY) || pivot(); zoomAt(p, Math.exp(-dy * 0.0015)); }
  else forward(-dy * speed() * 0.004);
}, touch ? PASSIVE : { passive: false });
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
let zoomAnim = null, turnAnim = null;
function zoomStep(p, f) { zoomAnim = { p, left: Math.log(f), t: performance.now() }; }

const speed = () => Math.max(6, Math.min(2500, Math.abs(above()) * 0.9));
function forward(d)
{
  const c = Math.cos(cam.pitch);
  cam.x -= Math.sin(cam.yaw) * c * d; cam.z -= Math.cos(cam.yaw) * c * d; cam.y += Math.sin(cam.pitch) * d;
  needsDraw = true;
}

function setMode(m)
{
  settings.mode = m;
  document.body.classList.toggle("fly", m === "fly");
  document.querySelectorAll(".mode button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
  if (m === "map" && cam.pitch > -0.2) tiltAround(pivot(), -0.45 - cam.pitch);
  cam.pitch = clampPitch(cam.pitch);
  stick.move.x = stick.move.y = stick.look.x = stick.look.y = 0; updown = 0;
  hintText(); keepSettings(); needsDraw = true;
}
document.querySelectorAll(".mode button").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode), PASSIVE));
function faceNorth() { const a = -((((cam.yaw + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI); trip = null; turnAnim = { p: pivot(), left: a }; letGo(); }
function lookDown() { const p = pivot(); const d = Math.hypot(cam.x - p.x, cam.y - p.y, cam.z - p.z); trip = null; flyTo({ lat: toLL(p.x, p.z)[0], lon: toLL(p.x, p.z)[1], alt: Math.max(120, d), pitch: -1.553 }, 700); }
$("compass").addEventListener("click", faceNorth, PASSIVE);
$("topDown").addEventListener("click", lookDown, PASSIVE);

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

  // keys and sticks
  const fast = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 3 : 1;
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  if (settings.mode === "fly")
  {
    const mf = k("KeyW", "ArrowUp") - k("KeyS", "ArrowDown") - stick.move.y;
    const ms = k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft") + stick.move.x;
    const mu = k("Space", "KeyE") - k("KeyC", "KeyQ") + updown;
    const v = speed() * fast * dt;
    if (mf || ms) { const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); cam.x += (-s * mf + c * ms) * v; cam.z += (-c * mf - s * ms) * v; }
    if (mu) cam.y += mu * v;
    if (stick.look.x || stick.look.y) { cam.yaw -= stick.look.x * 1.9 * dt; cam.pitch = clampPitch(cam.pitch - stick.look.y * 1.3 * dt); }
  }
  else
  {
    const mf = k("KeyW", "ArrowUp") - k("KeyS", "ArrowDown"), ms = k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft");
    const turn = k("KeyE", "KeyE") - k("KeyQ", "KeyQ"), tilt = k("KeyR", "KeyR") - k("KeyF", "KeyF");
    const zoom = k("Equal", "NumpadAdd") - k("Minus", "NumpadSubtract") + k("PageUp", "PageUp") - k("PageDown", "PageDown");
    if (mf || ms) { const v = Math.max(20, above()) * 0.9 * fast * dt, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); cam.x += (-s * mf + c * ms) * v; cam.z += (-c * mf - s * ms) * v; }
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
  if (needsPlan && baseReady && now - planT > (moved ? 120 : 60)) { planT = now; needsPlan = false; choose(); }
  if (moved || needsDraw) overlay(now);

  if (needsDraw)
  {
    needsDraw = false;
    view.draw(drawn, cam3, { ex: ex(), mode: settings.colour, hr: range, fogFar });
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
let places = [];
const labelsBox = $("labels");
fetch("places.json").then((r) => r.json()).then((d) =>
{
  places = d.places.map((p) => { const [x, z] = toXZ(p.lat, p.lon); const el = document.createElement("span"); el.className = "lbl"; el.textContent = p.n; el.hidden = true; labelsBox.append(el); return { ...p, x, z, el }; });
  fillPlaces(""); needsDraw = true; lastOverlay = 0;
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
  if (settings.names)
  {
    for (const p of places)
    {
      const d = Math.hypot(p.x - cam.x, p.z - cam.z);
      if (d > reach || d < 90) continue;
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

let readKey = "";
function readout()
{
  const g = groundAt(cam.x, cam.z), alt = Math.round(above());
  const k = settings.colour + "|" + Math.round(range[0]) + "|" + Math.round(range[1]) + "|" + (g === null ? "" : g.toFixed(1)) + "|" + alt + "|" + settings.survey;
  if (k === readKey) return;
  readKey = k;
  $("legend").innerHTML = settings.colour === 1
    ? `<span>Height above sea level</span><i class="ramp"></i><span class="ends"><span>${Math.round(range[0])} m</span><span>${Math.round(range[1])} m</span></span>`
    : settings.colour === 2 ? "<span>Shaded relief, lit from the north-west</span>" : "<span>Bare ground, latest aerial photo</span>";
  $("here").textContent = g === null ? "" : `Ground ${g.toFixed(1)} m above sea level${settings.survey ? ` (to ${settings.survey})` : ""} · you're ${alt.toLocaleString("en-AU")} m up`;
}
function hintText()
{
  const help = settings.mode === "map"
    ? (touch ? ["Drag to move over the ground", "Pinch to zoom, double-tap to go closer", "Twist two fingers to turn, slide them up or down to tilt"]
             : ["Drag to move over the ground", "Scroll to zoom, double-click to go closer", "Right-drag (or Ctrl-drag) to turn and tilt", "W A S D to move, Q E to turn, R F to tilt, + − to zoom"])
    : (touch ? ["Left stick to move, right stick to look", "Up and Down to rise and sink", "Drag the view to look round, pinch to go forward"]
             : ["W A S D to move, Space up, C down, Shift faster", "Drag to look round, scroll to go forward"]);
  $("hint").textContent = touch ? "" : help.join(" · ");
  $("help").innerHTML = help.concat(["N faces north, T looks straight down, M switches Map and Fly"].filter(() => !touch)).map((s) => `<li>${s}</li>`).join("");
}
let lastStatus = "";
function status()
{
  const busy = inflight + queue.length + arrived.length, el = $("status");
  let text = "", spin = true;
  if (!navigator.onLine && !drawn.length) { text = "You're offline. Squares you've seen before still show."; spin = false; }
  else if (busy) text = drawn.length ? `Sharpening: ${busy} square${busy === 1 ? "" : "s"} to come` : "Loading the LiDAR…";
  else if (!drawn.length && tiles.size && [...tiles.values()].every((t) => t.state === "ready" || t.state === "failed"))
  {
    spin = false;
    text = [...tiles.values()].some((t) => t.state === "failed") ? "Queensland's elevation service didn't answer. Trying again shortly." : "No LiDAR survey covers here.";
  }
  const s = text + spin;
  if (s === lastStatus) return;
  lastStatus = s;
  el.hidden = !text; $("statusText").textContent = text; el.querySelector(".spin").hidden = !spin;
}
setInterval(() => { if (!document.hidden) { readout(); status(); } }, 400);

// ---------------------------------------------------------------------------------------------------------------------------------
// The sheets: Go to, Layers, About
let openId = null, opener = null;
function openSheet(id)
{
  if (openId === id) { closeSheet(); return; }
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
canvas.addEventListener("pointerdown", () => { if (openId && touch) closeSheet(false); }, PASSIVE);

function fillPlaces(q)
{
  const ul = $("places"), s = q.trim().toLowerCase();
  const list = places.filter((p) => p.lat !== undefined && (!s || p.n.toLowerCase().includes(s)));
  ul.innerHTML = "";
  for (const p of list)
  {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.textContent = p.n;
    b.addEventListener("click", () => { closeSheet(false); goToPlace(p); }, PASSIVE);
    li.append(b); ul.append(li);
  }
  if (!list.length) ul.innerHTML = `<li class="none">No suburb called “${s.replace(/[<>&"]/g, "")}” in Logan.</li>`;
}
$("gotoSearch").addEventListener("input", (e) => fillPlaces(e.target.value), PASSIVE);
function goToPlace(p)
{
  fling = null; zoomAnim = null; turnAnim = null;
  flyTo({ lat: p.lat, lon: p.lon, alt: 900, pitch: Math.min(-0.6, cam.pitch) });
  toast(p.n);
  refreshSurveys(p.lat, p.lon);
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
radios("colour", settings.colour, (v) => { settings.colour = +v; keepSettings(); needsPlan = true; readKey = ""; });
radios("exag", settings.exag, (v) =>
{
  const a = above();
  settings.exag = +v; cam.y = groundHere() * ex() + a; keepSettings(); needsPlan = true; needsDraw = true;
});
radios("quality", settings.quality, (v) => { settings.quality = v; if (v === "auto") autoLevel = autoStart; keepSettings(); applyQuality(); });
$("names").checked = settings.names;
$("names").addEventListener("change", (e) => { settings.names = e.target.checked; keepSettings(); lastOverlay = 0; overlay(performance.now()); }, PASSIVE);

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
    if (settings.survey && !years.includes(+settings.survey)) years.push(+settings.survey);
    const sel = $("survey");
    sel.innerHTML = '<option value="">Latest survey</option>' + years.map((y) => `<option value="${y}">${y} survey</option>`).join("");
    sel.value = settings.survey;
  }
  catch (err) { /* the list stays as it was */ }
}
$("survey").addEventListener("change", (e) =>
{
  settings.survey = e.target.value;
  gen++;
  for (const t of [...tiles.values()]) drop(t);
  drawn = []; queue = []; arrived.length = 0; needsPlan = true; needsDraw = true; readKey = "";
}, PASSIVE);

// About: the saved map
function showUsage(m)
{
  const mb = m.bytes ? ` (about ${Math.max(1, Math.round(m.bytes / 1048576))} MB)` : "";
  $("cacheUse").textContent = m.count ? `${m.count.toLocaleString("en-AU")} pieces of the map are kept on this device${mb}, so they open faster and work offline.` : "Nothing is kept on this device yet.";
}
$("clearCache").addEventListener("click", () => worker.postMessage({ type: "clear" }), PASSIVE);

// ---------------------------------------------------------------------------------------------------------------------------------
// Where I am
$("locate").addEventListener("click", () =>
{
  if (!navigator.geolocation) { toast("This device can't say where it is."); return; }
  toast("Finding where you are…");
  navigator.geolocation.getCurrentPosition((pos) =>
  {
    const { latitude: lat, longitude: lon } = pos.coords;
    if (lon < QLD_BOX[0] || lon > QLD_BOX[2] || lat < QLD_BOX[1] || lat > QLD_BOX[3]) { toast("You're outside Queensland, where the survey is."); return; }
    flyTo({ lat, lon, alt: 260, pitch: -0.75 });
    showMe(lat, lon);
    refreshSurveys(lat, lon);
  }, () => toast("Couldn't get your location. Check location is allowed for this app."), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
}, PASSIVE);
let me = null;
function showMe(lat, lon)
{
  if (!me) { me = document.createElement("span"); me.className = "lbl me"; me.textContent = "You're here"; labelsBox.append(me); }
  const [x, z] = toXZ(lat, lon);
  places = places.filter((p) => p.el !== me);
  places.push({ n: "You're here", x, z, el: me });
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
  u.search = new URLSearchParams({ ...h, ...(settings.survey ? { survey: settings.survey } : {}), ...(settings.colour ? { colour: settings.colour } : {}), ...(settings.exag !== 2 ? { exag: settings.exag } : {}), ...(settings.mode === "fly" ? { mode: "fly" } : {}) }).toString();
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
if (desk) { $("pcApp").closest("p").hidden = true; $("pcApp").closest("p").nextElementSibling.hidden = true; $("locate").hidden = true; }

// updates: the website checks version.json; the PC app hears from its updater
const verText = desk ? `PC app ${desk.version} · ${COMMIT}` : `Version ${COMMIT}`;
$("ver").textContent = verText;
$("aboutVer").textContent = `${verText} (build ${BUILD}).`;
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
// Start
setMode(settings.mode);
applyQuality();
hintText();
refreshSurveys(startAt.lat, startAt.lon);
requestAnimationFrame(tick);
// for tests and for checking on a phone: LLV.stats()
window.LLV =
{
  tiles, cam, here, groundAt, flyTo, setMode, view, draw: () => { needsDraw = true; },
  stats: () => ({ firstGroundMs: firstGround, drawn: drawn.length, held: tiles.size, busy: inflight + queue.length + arrived.length, pixelRatio: prNow, level: level(), frameMs: +frameMs.toFixed(1), triangles: view.info.triangles, calls: view.info.calls, textures: view.textures, base: baseSet.size })
};
