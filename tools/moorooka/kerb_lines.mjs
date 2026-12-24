// Moorooka's kerbs, laid in Node by the model's own code (x1 in town3d/moorooka/moorooka-model.js), with no browser: for kerb_drops.py, which looks along them for driveways, and for
// tools/test-inverloch-moorooka-kerbs.mjs, which measures them.
//
//   node tools/moorooka/kerb_lines.mjs > lines.json     every piece the model lays: [x and z where it starts, where it ends, the back edge at each end, which side of the street
//                                                       it's on, 1 where a piece of the town draws the ground behind it (ownPath)]
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const read = (f, how = "utf8") => readFileSync(new URL("../../" + f, import.meta.url), how);

// height.png as metres (F_ and Jh in the model, which need a browser)
function heights({ heightScale, heightOffset }) {
  const b = read("town3d/moorooka/height.png", null), parts = []; let n = 8, w = 0, h = 0, ch = 3;
  while (n < b.length) { const long = b.readUInt32BE(n), kind = b.toString("latin1", n + 4, n + 8); if (kind === "IHDR") { w = b.readUInt32BE(n + 8); h = b.readUInt32BE(n + 12); ch = b[n + 17] === 2 ? 3 : 4; } else if (kind === "IDAT") parts.push(b.subarray(n + 8, n + 8 + long)); n += 12 + long; }
  const raw = inflateSync(Buffer.concat(parts)), row = w * ch, px = new Uint8Array(row * h);
  for (let y = 0; y < h; y++) { const way = raw[y * (row + 1)], o = y * row, q = y * (row + 1) + 1;
    for (let x = 0; x < row; x++) { const l = x >= ch ? px[o + x - ch] : 0, u = y ? px[o + x - row] : 0, c = x >= ch && y ? px[o + x - row - ch] : 0, k = l + u - c, dl = Math.abs(k - l), du = Math.abs(k - u), dc = Math.abs(k - c);
      px[o + x] = raw[q + x] + (way === 1 ? l : way === 2 ? u : way === 3 ? l + u >> 1 : way === 4 ? dl <= du && dl <= dc ? l : du <= dc ? u : c : 0) & 255; } }
  return { w, h, m: Float32Array.from({ length: w * h }, (_, i) => (px[i * ch] << 8 | px[i * ch + 1]) / heightScale - heightOffset) };
}

// the parts of the model that lay the streets and the kerbs
let own = null;
async function parts() {
  if (own) return own;
  let src = read("town3d/moorooka/moorooka-model.js"); const swap = (a, b) => { if (src.split(a).length !== 2) throw new Error("moorooka-model.js has changed: " + a); src = src.replace(a, () => b); };
  swap("return En.CREDIT=lf,", "globalThis.__moo={kerbs:x1,streets:M_,Ground:Xx,square:z1,up:af};return En.CREDIT=lf,");
  swap("anQ=(Pk,Rk,L)=>{", "anQ=(Pk,Rk,L)=>{globalThis.__laid?.push([Pk,Rk,L]);");
  globalThis.window = globalThis; globalThis.anRings = true; (0, eval)(src);
  // what the town's pieces draw themselves, as app.html hands it over
  const app = read("app.html"), a = app.indexOf("const MOO_PIECES = ["), files = ["moorooka-strip.mjs", ...[...app.slice(a, app.indexOf("];", a)).matchAll(/"(moorooka-[\w-]+\.mjs)\?v=/g)].map(m => m[1])];
  const P = await Promise.all(files.map(f => import(new URL("../../town3d/" + f, import.meta.url))));
  for (const k of ["ownPath", "ownKerb", "ownWay", "ownMedian"]) { const L = P.map(p => p[k]).filter(f => typeof f === "function"); globalThis["anO" + k.slice(1)] = L.length ? (x, z) => L.some(f => f(x, z)) : null; }
  return own = globalThis.__moo;
}

// The kerbs as they're laid on Medium (every second height) or High (every one). `drops` is a list to use in place of town.json's own: "" for none.
export async function kerbs({ high = false, drops } = {}) {
  const M = await parts(), town = JSON.parse(read("town3d/moorooka/town.json")), H = heights(town.meta), [x, z] = town.meta.size;
  const ground = new M.Ground(H.m, new Float32Array(H.m.length), H.w, H.h, x, z, high ? 1 : 2, M.up), S = M.streets(town, ground, { suburbMarkings: true, groundDrawsRoads: true }), square = M.square(town.meta), laid = globalThis.__laid = [];
  const { group } = M.kerbs(S.paths, S.index, ground, square, town.footpaths, town.kerbOff, drops ?? town.kerbDrop); globalThis.__laid = null;
  const meshes = group.children.filter(m => m.name.startsWith("kerb ")); return { town, ground, laid, meshes, triangles: meshes.reduce((n, m) => n + m.geometry.attributes.position.count / 3, 0) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { laid } = await kerbs({ drops: "" }), r = v => Math.round(v * 1000) / 1000;
  const hand = (P, R) => { const x = (P[0] + R[0]) / 2, z = (P[2] + R[2]) / 2, nx = (P[3] - P[0]) / 0.22, nz = (P[5] - P[2]) / 0.22; return globalThis.anOwnPath?.(x + nx, z + nz) || globalThis.anOwnPath?.(x + nx * 2.5, z + nz * 2.5) ? 1 : 0; };
  process.stdout.write(JSON.stringify(laid.map(([P, R, L]) => [P[0], P[2], R[0], R[2], P[3], P[5], R[3], R[5]].map(r).concat(L, hand(P, R)))));
}
