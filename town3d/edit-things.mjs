// The edit menu's Things (a bench, a bin, a fence and so on), and taking out Inverloch's own trees, street lights and power poles
// (Ash, 23 December 2026: "Also make sure I can add and remove all normal things"). Loaded when the edit menu's opened, or when an edit needs it.

// [number kept in the edits, id, name, how wide its row piece is (m; 0: not a row)]. Never renumber: the numbers are in everyone's saved edits
export const THINGS = [[1, "bench", "Bench", 0], [2, "bin", "Bin", 0], [3, "table", "Picnic table", 0], [4, "fence", "Fence", 3], [5, "hedge", "Hedge", 3], [6, "pole", "Power pole", 0], [7, "giveway", "Give way sign", 0], [8, "stop", "Stop sign", 0], [9, "bollard", "Bollard", 0]];
export const thingOf = n => THINGS.find(t => t[0] === n) || null;

const lin = hex => [16, 8, 0].map(s => { const c = ((hex >> s) & 255) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
function solid() {
  const P = [], N = [], C = [];
  const tri = (a, b, c, col) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) { P.push(...p); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(...col); } };
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
  const box = (x0, x1, y0, y1, z0, z1, hex) => { const c = Array.isArray(hex) ? hex : lin(hex), p = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
    quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), c); quad(p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), c); quad(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0), c); quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), c); quad(p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), c); quad(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0), c); };
  const post = (x, z, y0, y1, r0, r1, n, hex) => { const c = lin(hex), at = (i, y, r) => { const a = i / n * Math.PI * 2; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
    for (let i = 0; i < n; i++) { quad(at(i, y0, r0), at(i + 1, y0, r0), at(i + 1, y1, r1), at(i, y1, r1), c); tri([x, y1, z], at(i, y1, r1), at(i + 1, y1, r1), c); } };
  // a flat plate facing +Z with straight sides, its back grey
  const plate = (pts, z, hex, back = 0x8d9196) => { const c = lin(hex), b = lin(back); for (let i = 1; i + 1 < pts.length; i++) { tri([...pts[0], z], [...pts[i], z], [...pts[i + 1], z], c); if (back != null) tri([...pts[0], z - .012], [...pts[i + 1], z - .012], [...pts[i], z - .012], b); } };
  return { tri, quad, box, post, plate, part: extra => ({ positions: new Float32Array(P), normals: new Float32Array(N), colors: new Float32Array(C), color: [1, 1, 1], roughness: .8, ...extra }) };
}
const WOOD = 0x8a6a48, WOOD2 = 0x7b5d3f, STEEL = 0x4c5156, POLE = 0x6e5a45, GREY = 0x9ca1a5;
// letters for the signs, each a few strokes on a 4 x 6 grid
const LETTERS = { S: [[0, 5, 4, 6], [0, 3, 1, 5], [0, 2.5, 4, 3.5], [3, 1, 4, 3], [0, 0, 4, 1]], T: [[0, 5, 4, 6], [1.5, 0, 2.5, 5]], O: [[0, 0, 1, 6], [3, 0, 4, 6], [1, 5, 3, 6], [1, 0, 3, 1]], P: [[0, 0, 1, 6], [1, 5, 4, 6], [3, 3.5, 4, 5], [1, 2.5, 4, 3.5]],
  G: [[0, 0, 1, 6], [1, 5, 4, 6], [1, 0, 4, 1], [3, 1, 4, 3], [2, 2.4, 4, 3.3]], I: [[1.5, 0, 2.5, 6]], V: [[0, 2, 1, 6], [3, 2, 4, 6], [1, 0, 3, 2]], E: [[0, 0, 1, 6], [1, 5, 4, 6], [1, 2.5, 3.4, 3.5], [1, 0, 4, 1]], W: [[0, 0, 1, 6], [3, 0, 4, 6], [1, 0, 3, 1], [1.6, 1, 2.4, 3]], A: [[0, 0, 1, 6], [3, 0, 4, 6], [1, 5, 3, 6], [1, 2.4, 3, 3.3]], Y: [[0, 3, 1, 6], [3, 3, 4, 6], [1, 2.4, 3, 3.4], [1.5, 0, 2.5, 2.4]] };
const word = (b, text, cx, y, h, z, hex) => { const k = h / 6, w = text.length * 5 * k - k; [...text].forEach((ch, i) => { for (const [x0, y0, x1, y1] of LETTERS[ch] || []) { const o = cx - w / 2 + i * 5 * k; b.plate([[o + x0 * k, y + y0 * k], [o + x1 * k, y + y0 * k], [o + x1 * k, y + y1 * k], [o + x0 * k, y + y1 * k]], z, hex, null); } }); };

// one thing's parts, standing on y = 0 at 0, 0, its front to +Z
export function thingParts(n) {
  const b = solid(), id = thingOf(n)?.[1];
  if (id === "bench") { for (const x of [-.62, .62]) { b.box(x - .03, x + .03, 0, .43, -.2, .2, STEEL); b.box(x - .03, x + .03, .43, .86, -.24, -.18, STEEL); } for (const z of [-.16, -.02, .12]) b.box(-.8, .8, .43, .47, z, z + .11, z > 0 ? WOOD2 : WOOD); for (const y of [.55, .69, .8]) b.box(-.8, .8, y, y + .1, -.18, -.145, WOOD); }
  else if (id === "bin") { b.box(-.31, .31, 0, .06, -.31, .31, STEEL); b.box(-.28, .28, .06, .98, -.28, .28, 0x2f5a3c); b.box(-.31, .31, .98, 1.05, -.31, .31, 0x24462f); b.box(-.31, .31, 1.24, 1.31, -.31, .31, 0x24462f); for (const x of [-.29, .24]) for (const z of [-.29, .24]) b.box(x, x + .05, 1.05, 1.24, z, z + .05, STEEL); b.box(-.18, .18, .4, .7, .28, .288, 0xe8e4d6); }
  else if (id === "table") { for (const x of [-.65, .65]) { b.box(x - .05, x + .05, 0, .7, -.05, .05, WOOD2); b.box(x - .05, x + .05, .38, .44, -.75, .75, WOOD2); for (const z of [-.68, .62]) b.box(x - .05, x + .05, 0, .38, z, z + .07, WOOD2); } for (let i = 0; i < 5; i++) b.box(-.95, .95, .7, .745, -.4 + i * .162, -.25 + i * .162, i % 2 ? WOOD : 0x93724f); for (const z of [-.8, .54]) b.box(-.95, .95, .44, .485, z, z + .26, WOOD); }
  else if (id === "fence") { for (const x of [-1.5, 0, 1.5]) b.box(x - .05, x + .05, 0, 1.25, -.09, .01, WOOD2); for (const y of [.25, .95]) b.box(-1.5, 1.5, y, y + .08, -.05, .0, WOOD2); for (let i = 0; i < 20; i++) b.box(-1.492 + i * .15, -1.358 + i * .15, .06, 1.2, .0, .02, i % 3 ? WOOD : 0x95754f); }
  else if (id === "hedge") { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647, X = 9, Y = 3, g = (i, j, z) => [-1.5 + i / X * 3, j / Y * 1.25 + (j ? (r() - .5) * .1 : 0), z + (j ? (r() - .5) * .12 : 0) - Math.sign(z) * (j === Y ? .06 : 0)], tint = () => lin([0x3f6b2f, 0x47762f, 0x385f2a][Math.floor(r() * 3)]);
    const F = [], K = []; for (let j = 0; j <= Y; j++) { F.push([]); K.push([]); for (let i = 0; i <= X; i++) { F[j].push(g(i, j, .36)); K[j].push(g(i, j, -.36)); } }
    for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { b.quad(F[j][i], F[j][i + 1], F[j + 1][i + 1], F[j + 1][i], tint()); b.quad(K[j][i + 1], K[j][i], K[j + 1][i], K[j + 1][i + 1], tint()); }
    for (let i = 0; i < X; i++) b.quad(F[Y][i], F[Y][i + 1], K[Y][i + 1], K[Y][i], tint()); for (let j = 0; j < Y; j++) { b.quad(K[j][0], F[j][0], F[j + 1][0], K[j + 1][0], tint()); b.quad(F[j][X], K[j][X], K[j + 1][X], F[j + 1][X], tint()); } }
  else if (id === "pole") { b.post(0, 0, 0, 9.2, .15, .1, 7, POLE); b.box(-1.15, 1.15, 8.45, 8.58, -.06, .06, POLE); for (const x of [-.95, 0, .95]) b.box(x - .04, x + .04, 8.58, 8.72, -.04, .04, 0xd8d8d2); }
  else if (id === "giveway") { b.post(0, 0, 0, 2.75, .03, .03, 6, GREY); const y = 2.05, t = k => [[-.43 * k, y + .72 - (1 - k) * .24], [0, y - (.0) + (1 - k) * .5], [.43 * k, y + .72 - (1 - k) * .24]]; b.plate(t(1), .045, 0xc8202a); b.plate(t(.72), .052, 0xf4f4f0, null); word(b, "GIVE", 0, y + .53, .08, .058, 0x15161a); word(b, "WAY", 0, y + .41, .08, .058, 0x15161a); }
  else if (id === "stop") { b.post(0, 0, 0, 2.8, .03, .03, 6, GREY); const o = k => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2; return [Math.cos(a) * k, 2.42 + Math.sin(a) * k]; }); b.plate(o(.4), .045, 0xf4f4f0); b.plate(o(.37), .052, 0xc8202a, null); word(b, "STOP", 0, 2.32, .2, .058, 0xf4f4f0); }
  else if (id === "bollard") { b.post(0, 0, 0, .95, .08, .08, 8, WOOD2); b.post(0, 0, .74, .82, .084, .084, 8, 0xf2f0e6); }
  else return [];
  return [b.part({})];
}
// a fence or a hedge put next to one already there (or tapped on it) lines up with it, end to end: the place and way it takes, or null
export function snapRow(n, x, z, row) { const w = thingOf(n)?.[3]; if (!w) return null; let best = null;
  for (const q of row) { if (q[3] !== n) continue; const on = onThing(q, x, z); for (const side of [-1, 1]) { const px = q[0] + Math.cos(q[2]) * w * side, pz = q[1] - Math.sin(q[2]) * w * side, d = Math.hypot(px - x, pz - z); if ((d < 2 || on) && (!best || d < best.d) && !row.some(o => o !== q && o[3] === n && Math.hypot(o[0] - px, o[1] - pz) < .5)) best = { x: px, z: pz, h: q[2], d }; } }
  return best; }
// is a spot on the ground on this thing? (q: its [x, z, heading, number])
export function onThing(q, x, z) { const w = thingOf(q[3])?.[3] || 0, dx = x - q[0], dz = z - q[1], a = dx * Math.cos(q[2]) - dz * Math.sin(q[2]), c = dx * Math.sin(q[2]) + dz * Math.cos(q[2]); return w ? Math.abs(a) < w / 2 && Math.abs(c) < .7 : Math.hypot(dx, dz) < 1.1; }

// Inverloch's own things, as its model draws them (s: the model's stage, window.__inv): trees (three sets of copies, for near, middle and far), street lights
// (copies, their places kept once between them: `settle`, in the model, puts back any that's hidden just then for a finer one near you) and power poles (one shape with the lines strung between them). Taken out by shrinking the copy to nothing, or folding up the pole's triangles and
// the lines that end at it; put back the same way
export function invOwn(s, groundAt) {
  const trees = [], lights = [], poles = [], NIL = new Float32Array(16); NIL[15] = 1; let ready = false, P = null;
  const settle = () => s.trees?.settle?.(), find = () => { if (ready) return; ready = true; settle();
    const same = new Map(); s.trees?.group?.traverse(o => { if (!o.isInstancedMesh) return; const e = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const x = e[i * 16 + 12], y = e[i * 16 + 13], z = e[i * 16 + 14], k = Math.round(x * 20) + "," + Math.round(z * 20); let t = same.get(k); if (!t) { t = { x, y, z, on: [], h: 0, r: 0 }; same.set(k, t); trees.push(t); } t.on.push([o, i]);
      if (!t.h) { const g = o.geometry; g.boundingBox || g.computeBoundingBox(); const sy = Math.hypot(e[i * 16 + 4], e[i * 16 + 5], e[i * 16 + 6]), sx = Math.hypot(e[i * 16], e[i * 16 + 1], e[i * 16 + 2]); t.h = g.boundingBox.max.y * sy; t.r = Math.max(g.boundingBox.max.x, g.boundingBox.max.z) * sx; } } });
    // a street light is two copies with the same number: the post, and its lamp out at the end of the arm
    const lamps = []; s.scene.traverse(o => { if (o.isInstancedMesh && o.parent?.name === "landmarks") lamps.push(o); if (o.name === "power-poles") P = o; }); lamps.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    if (lamps.length) { const e = lamps[0].instanceMatrix.array; for (let i = 0; i < lamps[0].count; i++) lights.push({ x: e[i * 16 + 12], y: e[i * 16 + 13], z: e[i * 16 + 14], on: lamps.filter(o => o.count === lamps[0].count).map(o => [o, i]) }); }
    // each pole is 156 corners (its post, the bar across and three insulators), then 72 for the three lines back to the one before it, if they join
    if (P && !P.geometry.index) { const p = P.geometry.attributes.position, n = p.count; let i = 0; const L = [], tall = a => { let lo = 1e9, hi = -1e9; for (let k = a; k < a + 6; k++) { lo = Math.min(lo, p.getY(k)); hi = Math.max(hi, p.getY(k)); } return hi - lo > 6; };
      while (i + 156 <= n && tall(i)) { let x = 0, z = 0; for (let k = 0; k < 36; k++) { x += p.getX(i + k); z += p.getZ(i + k); } L.push({ x: x / 36, z: z / 36, at: i }); i += 156; if (i < n && !tall(i)) { L.at(-1).lines = i; i += 72; } }
      if (i === n) poles.push(...L); else console.warn("Inverloch's power poles can't be taken out: the model has changed"); } };
  const hide = (t, gone) => { if (!!t.gone === gone) return; t.gone = gone; t.was ||= t.on.map(([o, i]) => o.instanceMatrix.array.slice(i * 16, i * 16 + 16)); t.on.forEach(([o, i], k) => { o.instanceMatrix.array.set(gone ? NIL : t.was[k], i * 16); o.instanceMatrix.needsUpdate = true; }); };
  let poleWas = null, poleKey = "";
  const near = (list, q, r) => { let b = null, d = r; for (const t of list) { const e = Math.hypot(t.x - q[0], t.z - q[1]); if (e < d) { d = e; b = t; } } return b; };
  return {
    get trees() { find(); return trees; }, get lights() { find(); return lights; }, get poles() { find(); return poles; },
    setGone(g) { if (!ready && !g.trees.length && !g.lights.length && !g.poles.length) return; find(); settle();
      for (const [list, want] of [[trees, g.trees], [lights, g.lights]]) { const out = new Set(want.map(q => near(list, q, .6)).filter(Boolean)); for (const t of list) if (t.gone || out.has(t)) hide(t, out.has(t)); }
      const out = new Set(g.poles.map(q => near(poles, q, .8)).filter(Boolean)), k = [...out].map(t => t.at).sort().join(); if (k === poleKey || !P) return; poleKey = k;
      const p = P.geometry.attributes.position; poleWas ||= p.array.slice(); p.array.set(poleWas); const fold = (a, n) => { for (let i = a; i < a + n; i++) p.array.copyWithin(i * 3, a * 3, a * 3 + 3); };
      poles.forEach((t, i) => { t.gone = out.has(t); if (t.gone) fold(t.at, 156); if (t.lines != null && (t.gone || out.has(poles[i - 1]))) fold(t.lines, 72); }); p.needsUpdate = true; },
  };
}
