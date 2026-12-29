// Inverloch's land as the model has it, for a test: height.png's spots (every one on High, every second one each way on Medium and Low, which is what a phone has), two triangles to a square,
// and over them the finer level pieces the model's own code lays (tools/ground/inverloch/court_level.py). `LANDS.High(x, z)` and `LANDS.Medium(x, z)` are the height there, in the town's metres.
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

const file = p => readFileSync(new URL("../../town3d/" + p, import.meta.url));
const read = f => { const b = file(f), Z = []; let p = 8, W = 0, H = 0, n = 3; while (p < b.length) { const l = b.readUInt32BE(p), t = b.toString("latin1", p + 4, p + 8); if (t === "IHDR") { W = b.readUInt32BE(p + 8); H = b.readUInt32BE(p + 12); n = b[p + 17] === 6 ? 4 : 3; } if (t === "IDAT") Z.push(b.subarray(p + 8, p + 8 + l)); p += 12 + l; }
  const raw = inflateSync(Buffer.concat(Z)), row = W * n, px = Buffer.alloc(row * H), paeth = (a, c, d) => { const q = a + c - d, x = Math.abs(q - a), y = Math.abs(q - c), z = Math.abs(q - d); return x <= y && x <= z ? a : y <= z ? c : d; };
  for (let y = 0; y < H; y++) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x++) { const v = raw[y * (row + 1) + 1 + x], a = x >= n ? px[y * row + x - n] : 0, c = y ? px[(y - 1) * row + x] : 0, d = y && x >= n ? px[(y - 1) * row + x - n] : 0; px[y * row + x] = v + (f === 1 ? a : f === 2 ? c : f === 3 ? (a + c) >> 1 : f === 4 ? paeth(a, c, d) : 0); } }
  return { W, H, at: (i, j) => { const k = j * row + i * n; return ((px[k] * 256 + px[k + 1]) / 500 - 20) * 1.5; } }; }, spots = read("height.png");
const finer = new Function(/function anCourtLevel\(i,L\)\{.*?\/\*anCourts\*\//s.exec(file("inverloch-model-v78-13cee243.js").toString("utf8"))[0] + "return anCourtLevel")();
const tri = (n, x, z) => { const u = (x - n.xMin) / n.dx, v = (z - n.zMin) / n.dz, i = Math.max(0, Math.min(Math.floor(u), n.nx - 2)), j = Math.max(0, Math.min(Math.floor(v), n.nz - 2)), a = u - i, h = v - j, y = (p, q) => n.y[(j + q) * n.nx + i + p]; return a + h <= 1 ? y(0, 0) + (y(1, 0) - y(0, 0)) * a + (y(0, 1) - y(0, 0)) * h : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - a) + (y(1, 0) - y(1, 1)) * (1 - h); };
const landOf = k => { const [w, d] = JSON.parse(file("town.json")).meta.size, cx = w / spots.W, cz = d / spots.H, n = { xMin: -w / 2 + cx / 2, zMin: -d / 2 + cz / 2, dx: cx * k, dz: cz * k, nx: Math.floor((spots.W - 1) / k) + 1, nz: Math.floor((spots.H - 1) / k) + 1 };
  n.y = Float64Array.from({ length: n.nx * n.nz }, (_, q) => spots.at(q % n.nx * k, Math.floor(q / n.nx) * k)); n.baseYAt = (x, z) => tri(n, x, z); const fine = finer(n, []);
  return (x, z) => { const p = fine.find(p => x >= p.xMin && x <= p.xMax && z >= p.zMin && z <= p.zMax); return tri(p || n, x, z); }; };
export const LANDS = { High: landOf(1), Medium: landOf(2) };

// The same, with the ground past the RACV resort on it, as town3d/wider/ has it (The Caves, Eagles Nest, Shack Bay): its own height.png on the same grid, and the finer pieces its town.json lays along the cliffs
const spread = k => { const { meta: M, fine } = JSON.parse(file("wider/town.json")), S = read("wider/height.png"), [w, d] = M.size, cx = w / S.W, cz = d / S.H, n = { xMin: M.shift[0] - w / 2 + cx / 2, zMin: M.shift[1] - d / 2 + cz / 2, dx: cx * k, dz: cz * k, nx: Math.floor((S.W - 1) / k) + 1, nz: Math.floor((S.H - 1) / k) + 1 };
  n.y = Float64Array.from({ length: n.nx * n.nz }, (_, q) => S.at(q % n.nx * k, Math.floor(q / n.nx) * k)); const raw = s => new Uint8Array(Buffer.from(s, "base64"));
  const patch = fine.map(({ c: [a, b, c, e], k: f, h, w: how }) => { const v = new Int16Array(raw(h).buffer), W = raw(how), p = { nx: (b - a) * f + 1, nz: (e - c) * f + 1, dx: cx / f, dz: cz / f, xMin: n.xMin + a * cx, zMin: n.zMin + c * cz }; let sum = 0; p.y = Float64Array.from(v, (g, i) => { sum = sum + g << 16 >> 16; const base = tri(n, p.xMin + i % p.nx * p.dx, p.zMin + Math.floor(i / p.nx) * p.dz); return base + (sum / 100 * 1.5 - base) * Math.min(1, W[i] / 3); }); return p; });
  return (x, z) => tri(patch.find(p => x >= p.xMin && x <= p.xMin + (p.nx - 1) * p.dx && z >= p.zMin && z <= p.zMin + (p.nz - 1) * p.dz) || n, x, z); };
export const WEST = { High: spread(1), Medium: spread(2) };
