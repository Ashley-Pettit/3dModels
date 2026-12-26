// Builds one or more of the places on Rod's list without a browser, for their tests: enough of three.js for the kit, the town's own land, and what stops you.
//   const { parts, room, along, floor } = place(["jetty"]);
import { placesKit, inside, toLine } from "../../town3d/inverloch-kit.mjs?v=10";
import { PLACES } from "../../town3d/inverloch-rods-list.mjs";
import { LANDS } from "./land.mjs";

const ears = V => { const A = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), I = V.map((_, i) => i), out = []; if (V.reduce((s, a, i) => s + a.x * V[(i + 1) % V.length].y - V[(i + 1) % V.length].x * a.y, 0) < 0) I.reverse();
  for (let g = 0; I.length > 3 && g < 999; g++) { const i = I.findIndex((b, i) => { const a = I[(i + I.length - 1) % I.length], c = I[(i + 1) % I.length]; return A(V[a], V[b], V[c]) > 1e-9 && !I.some(q => ![a, b, c].includes(q) && A(V[a], V[b], V[q]) >= -1e-9 && A(V[b], V[c], V[q]) >= -1e-9 && A(V[c], V[a], V[q]) >= -1e-9); }); if (i < 0) break; out.push([I[(i + I.length - 1) % I.length], I[i], I[(i + 1) % I.length]]); I.splice(i, 1); } out.push([...I]); return out; };
export const THREE = { Color: class { setHex(h) { const l = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; this.r = l(h >> 16 & 255); this.g = l(h >> 8 & 255); this.b = l(h & 255); return this; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: ears }, IcosahedronGeometry: class { toNonIndexed() { return { attributes: { position: { array: new Float32Array(180).map((_, i) => Math.sin(i * 7)) } } }; } } };
const ctx = new Proxy({}, { get: (t, k) => k === "measureText" ? () => ({ width: 10 }) : k === "getImageData" ? () => ({ data: new Uint8ClampedArray(16) }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
globalThis.document ??= { createElement: () => ({ getContext: () => ctx }) };

// (`lend`: places that aren't built, whose art these ones use)
export const place = (names, { small = false, land = LANDS[small ? "Medium" : "High"], T = {}, lend = [] } = {}) => { let parts = []; const walls = [], grid = { polygon: p => walls.push(p), post: (x, z, r) => walls.push([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]) };
  const kit = placesKit(THREE, T, { groundAt: land, addParts: p => (parts = p) }, { grid, shade: k => () => k, small, art: Object.fromEntries([...names, ...lend].flatMap(n => Object.entries(PLACES[n].art || {}).map(([k, a]) => [n + "." + k, a]))) });
  names.forEach((n, i) => PLACES[n].build(kit.place(311 + i * 97, n), T, { groundAt: land })); const made = kit.finish();
  // how far a spot is from the nearest thing that stops you (you're stopped 35 cm off), and how high you stand there
  const room = (x, z) => Math.min(...walls.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z))), floor = (x, z) => Math.max(T.deckAt?.(x, z) ?? -1e9, (T.pads || []).reduce((g, p) => p.surfaceAt(x, z, g), land(x, z)));
  return { parts, walls, T, made, room, floor, land }; };
// the spots along a line, `step` apart
export const along = (pts, step = .1) => pts.slice(1).flatMap((b, i) => { const a = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k) => [0, 1].map(j => a[j] + (b[j] - a[j]) * (k + 1) / n)); });
export { inside, toLine, PLACES, LANDS };
