// Usage: node --expose-gc tools/council/measure.mjs town3d/moorooka/council <layer id or here> <foot|high>
// Measures one What's here layer of Moorooka's council.mjs in Node: data fetched (raw, gzip), parse and prep time,
// heap kept, and the geometry made on foot near the shops and from high up.
import fs from "node:fs"; import zlib from "node:zlib"; import { fileURLToPath, pathToFileURL } from "node:url";
const [dir, id, mode] = process.argv.slice(2);
const gc = () => { global.gc(); global.gc(); };
const mem = () => { gc(); const u = process.memoryUsage(); return u.heapUsed + u.arrayBuffers; };
class El { constructor() { this.dataset = {}; this.style = { setProperty() {} }; this.hidden = false; this.innerHTML = ""; this.textContent = "";
  this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false }; this._q = {}; }
  get parentNode() { return El.root ||= new El(); }
  querySelector(s) { return this._q[s] ||= new El(); } querySelectorAll() { return []; } appendChild(c) { return c; } insertBefore(c) { return c; } remove() {}
  setAttribute() {} getAttribute() { return null; } focus() {} getContext() { return new Proxy({}, { get: () => () => {}, set: () => true }); } }
globalThis.document = { hidden: false, body: { classList: { contains: () => false } }, createElement: () => new El() };
globalThis.Path2D = class { moveTo() {} lineTo() {} closePath() {} };
const files = {};
globalThis.fetch = async url => { const p = fileURLToPath(new URL(url).href.split("?")[0]); const buf = fs.readFileSync(p); const name = p.split("/").pop();
  return { ok: true, status: 200, json: async () => { const t = performance.now(); const d = JSON.parse(buf.toString("utf8")); files[name] = { raw: buf.length, gz: zlib.gzipSync(buf, { level: 9 }).length, parse: performance.now() - t }; return d; } }; };
const { create } = await import(pathToFileURL(dir + "/council.mjs").href);
let gpu = 0, verts = 0, parts = 0;
const cam = mode === "high" ? { x: -200, y: 1000, z: -436, yaw: 0, pitch: -1.5 } : { x: -209.6, y: 1.7, z: -459.4, yaw: 1.4, pitch: 0 };
const m = { getCamera: () => cam, addParts: ps => { for (const p of ps) { parts++; verts += p.positions.length / 3; gpu += p.positions.byteLength + (p.uvs?.byteLength || 0) + (p.indices?.byteLength || p.indices?.length * 4 || 0) + (p.map ? 1024 * 1024 * 4 : 0); } return { remove() {} }; } };
const list = new El(), card = new El();
const ctx = { T: mode === "high" ? {} : { walk: true }, m, F: { pos: { x: cam.x, z: cam.z } }, ground: () => 0, base: pathToFileURL(dir + "/").href, list, card, btn: new El(),
  toast: t => console.error("toast", t), esc: s => String(s), flood: null, tags: { set() {} }, floodLayers: true };
const m0 = mem();
const lib = await create(ctx);
const m1 = mem();
if (id === "here") list.onclick({ target: { closest: s => s === "[data-svc]" ? { dataset: { svc: "here" } } : null } }); else lib.toggle(id, true);
const t0 = performance.now(); let tReady = 0, n0 = 0;
while (performance.now() - t0 < 6000) { await new Promise(r => setImmediate(r)); lib.frame(); const s = lib.state();
  if (!tReady && s.loaded.length > n0 && Object.values(files).length > 1 && !Object.keys(files).some(f => f !== "index.json" && !s.loaded.includes(f.replace(".json", "")))) tReady = performance.now() - t0;
  if (tReady && s.waiting === 0 && performance.now() - t0 > tReady + 1500) break; }
const s = lib.state(); const m2 = mem();
// data kept: what's left once every unit is dropped (turned off: the data stays, as now)
if (id === "here") list.onclick({ target: { closest: s => s === "[data-svc]" ? { dataset: { svc: "here" } } : null } }); else lib.toggle(id, false);
for (let i = 0; i < 5; i++) { await new Promise(r => setImmediate(r)); lib.frame(); }
const m3 = mem();
console.log(JSON.stringify({ id, mode, files, units: s.units, worstFrameMs: s.worst, by: s.by, verts, gpuMB: +(gpu / 1048576).toFixed(2), heapWhileOnMB: +((m2 - m1) / 1048576).toFixed(1), heapKeptOffMB: +((m3 - m1) / 1048576).toFixed(1), readyMs: Math.round(tReady), totalMs: Math.round(performance.now() - t0) }));
