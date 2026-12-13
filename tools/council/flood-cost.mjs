// The flood surface's cost, from the model's own loops (pl's constructor and show) run on the real files: time on this computer, bytes held
import { readFileSync } from "node:fs"; import { inflateSync } from "node:zlib";
const dir = process.argv[2];
const png = buf => { let i = 8, w, h, ct, idat = []; while (i < buf.length) { const n = buf.readUInt32BE(i), t = buf.toString("ascii", i + 4, i + 8), d = buf.subarray(i + 8, i + 8 + n);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } if (t === "IDAT") idat.push(d); i += 12 + n; }
  const ch = { 0: 1, 2: 3, 6: 4, 4: 2 }[ct], raw = inflateSync(Buffer.concat(idat)), out = new Uint8Array(w * h * ch), st = w * ch;
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], r = raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1)), o = y * st;
    for (let x = 0; x < st; x++) { const A = x >= ch ? out[o + x - ch] : 0, B = y ? out[o - st + x] : 0, C = x >= ch && y ? out[o - st + x - ch] : 0; let v = r[x];
      if (f === 1) v += A; else if (f === 2) v += B; else if (f === 3) v += (A + B) >> 1; else if (f === 4) { const p = A + B - C, pa = Math.abs(p - A), pb = Math.abs(p - B), pc = Math.abs(p - C); v += pa <= pb && pa <= pc ? A : pb <= pc ? B : C; }
      out[o + x] = v & 255; } } return { width: w, height: h, channels: ch, data: out }; };
const info = JSON.parse(readFileSync(dir + "/floods.json")), hm = png(readFileSync(dir + "/height.png")), nx = hm.width, nz = hm.height, a = nx * nz;
const t0 = performance.now(); // the constructor: position, normal, level, wet and aWet for every cell
const level = new Float32Array(a), wet = new Uint8Array(a), o = new Float32Array(a * 3), l = new Float32Array(a * 3), aWet = new Float32Array(a);
for (let f = 0; f < nz; f++) for (let u = 0; u < nx; u++) { const d = f * nx + u; o[d * 3] = u * 5; o[d * 3 + 1] = 0; o[d * 3 + 2] = f * 5; l[d * 3 + 1] = 1; }
const build = performance.now() - t0, surfaceJs = o.byteLength + l.byteLength + level.byteLength + wet.byteLength + aWet.byteLength, surfaceGpu = o.byteLength + l.byteLength + level.byteLength + aWet.byteLength;
console.log(`grid ${nx} x ${nz} (${a} cells); surface built in ${build.toFixed(1)} ms; arrays kept in JS ${(surfaceJs / 1e6).toFixed(1)} MB; on the graphics card ${(surfaceGpu / 1e6).toFixed(1)} MB (before the triangles)`);
let cached = 0;
for (const e of info.events) { const t1 = performance.now(), h = png(readFileSync(`${dir}/flood-${e.id}.png`)), [gw] = info.grid, mm = Math.round(gw / nx) || 1, L = new Float32Array(a), Wt = new Uint8Array(a);
  for (let p = 0; p < nz; p++) for (let g = 0; g < nx; g++) { const v = (p * mm * gw + g * mm) * h.channels; L[p * nx + g] = (h.data[v] << 8 | h.data[v + 1]) / info.levelScale - info.levelOffset; Wt[p * nx + g] = h.data[v + 2] > 127 ? 1 : 0; }
  const idx = []; for (let y = 0; y < nz - 1; y++) for (let x = 0; x < nx - 1; x++) { const q = y * nx + x; if (Wt[q] + Wt[q + 1] + Wt[q + nx] + Wt[q + nx + 1] > 0) idx.push(q, q + nx, q + 1, q + 1, q + nx, q + nx + 1); }
  const ms = performance.now() - t1; cached += L.byteLength + Wt.byteLength;
  console.log(`${e.id.padEnd(6)} decode + lay ${ms.toFixed(0).padStart(4)} ms; kept ${(5 * a / 1e6).toFixed(1)} MB; triangles ${(idx.length / 3).toFixed(0).padStart(7)} (index ${(idx.length * 4 / 1e6).toFixed(1)} MB)`); }
console.log(`all ${info.events.length} floods shown once: ${(cached / 1e6).toFixed(1)} MB of decoded floods kept (before), ${(5 * a / 1e6).toFixed(1)} MB (after)`);
