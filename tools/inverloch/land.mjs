// Inverloch's land as the model has it, for a test: height.png's spots (every one on High, every second one each way on Medium and Low, which is what a phone has), two triangles to a square,
// and over them the finer level pieces the model's own code lays (tools/ground/inverloch/court_level.py). `LANDS.High(x, z)` and `LANDS.Medium(x, z)` are the height there, in the town's metres.
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

const file = p => readFileSync(new URL("../../town3d/" + p, import.meta.url));
const spots = (() => { const b = file("height.png"), Z = []; let p = 8, W = 0, H = 0, n = 3; while (p < b.length) { const l = b.readUInt32BE(p), t = b.toString("latin1", p + 4, p + 8); if (t === "IHDR") { W = b.readUInt32BE(p + 8); H = b.readUInt32BE(p + 12); n = b[p + 17] === 6 ? 4 : 3; } if (t === "IDAT") Z.push(b.subarray(p + 8, p + 8 + l)); p += 12 + l; }
  const raw = inflateSync(Buffer.concat(Z)), row = W * n, px = Buffer.alloc(row * H), paeth = (a, c, d) => { const q = a + c - d, x = Math.abs(q - a), y = Math.abs(q - c), z = Math.abs(q - d); return x <= y && x <= z ? a : y <= z ? c : d; };
  for (let y = 0; y < H; y++) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], a = x >= n ? px[y * row + x - n] : 0, c = y ? px[(y - 1) * row + x] : 0, d = y && x >= n ? px[(y - 1) * row + x - n] : 0; px[y * row + x] = v + (f === 1 ? a : f === 2 ? c : f === 3 ? (a + c) >> 1 : f === 4 ? paeth(a, c, d) : 0); } }
  return { W, H, at: (i, j) => { const k = j * row + i * n; return ((px[k] * 256 + px[k + 1]) / 500 - 20) * 1.5; } }; })();
const finer = new Function(/function anCourtLevel\(i,L\)\{.*?\/\*anCourts\*\//s.exec(file("inverloch-model-v78-13cee243.js").toString("utf8"))[0] + "return anCourtLevel")();
const tri = (n, x, z) => { const u = (x - n.xMin) / n.dx, v = (z - n.zMin) / n.dz, i = Math.max(0, Math.min(Math.floor(u), n.nx - 2)), j = Math.max(0, Math.min(Math.floor(v), n.nz - 2)), a = u - i, h = v - j, y = (p, q) => n.y[(j + q) * n.nx + i + p]; return a + h <= 1 ? y(0, 0) + (y(1, 0) - y(0, 0)) * a + (y(0, 1) - y(0, 0)) * h : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - a) + (y(1, 0) - y(1, 1)) * (1 - h); };
const landOf = k => { const [w, d] = JSON.parse(file("town.json")).meta.size, cx = w / spots.W, cz = d / spots.H, n = { xMin: -w / 2 + cx / 2, zMin: -d / 2 + cz / 2, dx: cx * k, dz: cz * k, nx: Math.floor((spots.W - 1) / k) + 1, nz: Math.floor((spots.H - 1) / k) + 1 };
  n.y = Float64Array.from({ length: n.nx * n.nz }, (_, q) => spots.at(q % n.nx * k, Math.floor(q / n.nx) * k)); n.baseYAt = (x, z) => tri(n, x, z); const fine = finer(n, []);
  return (x, z) => { const p = fine.find(p => x >= p.xMin && x <= p.xMax && z >= p.zMin && z <= p.zMax); return tri(p || n, x, z); }; };
export const LANDS = { High: landOf(1), Medium: landOf(2) };
