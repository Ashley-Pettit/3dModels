// The flags round town that stood still, in the breeze (Ash's list of known issues, 29 December 2026): the police station's two, the RSL's, The Ripple's, the two tall ones outside the Esplanade Hotel, and the
// surf club's feather flags. (The Hub's and the war memorial's are guest pieces of the app's, `bsGuests`, and the surf beach's are inverloch-beach-day.mjs's.)
//
// - Each place still puts up its own pole, and says where its flag goes as it's built, as only it knows how high it stands (`T.flags`). installFlags hangs them once they're all up. They stream the way they did, which
//   is how Rod's photos and Street View have them, not all one way.
// - One small picture, painted on the page, and two shapes: the town's flags, and the surf club's, two and a half kilometres off. In play, only the flags within NEAR metres are moved, 30 times a second at most, and
//   the rest wait as they were. No listener, timer or fetch, and nothing on the page changes.
// - Their paint is drawn twice as bright as it's mixed, or in the town's light it comes out much darker than Rod's photos have it.
// - They move with the time alone, whatever the phone asks for, as the town does (28 December 2026).
const W = 512, H = 176, TAU = Math.PI * 2;
export const NEAR = 90, EACH = 30;   // (metres, and milliseconds between moves)

// ---- the picture: where each one is on it (x, y, w, h), and how it's painted
export const ART = {
  aus: [2, 2, 160, 82, (g, w, h) => { box(g, "#1b2450", 0, 0, w, h); const X = w / 2, Y = h / 2; g.save(); g.beginPath(); g.rect(0, 0, X, Y); g.clip(); const cross = (c, l) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(X, Y); g.moveTo(X, 0); g.lineTo(0, Y); g.stroke(); }, plus = (c, l) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(X / 2, 0); g.lineTo(X / 2, Y); g.moveTo(0, Y / 2); g.lineTo(X, Y / 2); g.stroke(); };
    cross("#c3c6cc", Y * .2); cross("#a02a35", Y * .07); plus("#c3c6cc", Y * .32); plus("#a02a35", Y * .19); g.restore(); g.fillStyle = "#c3c6cc"; star(g, w * .25, h * .76, h * .15, 7); for (const [a, b] of [[.75, .84], [.625, .45], [.75, .17], [.86, .37]]) star(g, w * a, h * b, h * .07, 7); star(g, w * .8, h * .55, h * .04, 5); }],
  first: [2, 88, 130, 68, (g, w, h) => { box(g, "#17181a", 0, 0, w, h / 2); box(g, "#a8262b", 0, h / 2, w, h / 2); dot(g, "#d9b02c", w / 2, h / 2, h * .25); }],
  // (the hotel's two: three bands of summer colours, and three dots)
  summer: [166, 2, 66, 154, (g, w, h) => bands(g, w, h, ["#1f7a4d", "#2b3a78", "#b52f3a"])],
  summer2: [236, 2, 66, 154, (g, w, h) => bands(g, w, h, ["#b52f3a", "#2b3a78", "#2f8fc4"])],
  ices: [306, 2, 44, 170, (g, w, h) => { feather(g, w, h, "#d8322c"); over(g, () => { box(g, "#f3f1ec", 0, h * .24, w, h * .05); box(g, "#f3f1ec", 0, h * .74, w, h * .04); }); words(g, "ICES", w * .4, h * .5, w * .42, h * .34, "#f3f1ec", -Math.PI / 2); }],
  kiosk: [354, 2, 74, 170, (g, w, h) => { feather(g, w, h, "#6fb7c0"); over(g, () => { g.strokeStyle = "#c8372f"; g.lineWidth = w * .06; for (const o of [0, .13]) { g.beginPath(); g.moveTo(w * (.1 + o), h * .16); g.lineTo(w * (.5 + o * .6), h); g.stroke(); } }); words(g, "KIOSK OPEN", w * .58, h * .42, w * .19, h * .5, "#b5342c", 1.15); }],
};
const box = (g, hex, x, y, w, h) => { g.fillStyle = hex; g.fillRect(x, y, w, h); }, dot = (g, hex, x, y, r) => { g.fillStyle = hex; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, over = (g, fn) => { g.save(); g.globalCompositeOperation = "source-atop"; fn(); g.restore(); };
const star = (g, x, y, r, n) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
const words = (g, t, x, y, size, wide, hex, turn) => { g.save(); g.translate(x, y); g.rotate(turn); g.font = `700 ${size}px Arial, Helvetica, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = hex; const l = g.measureText(t).width; if (l > wide) g.scale(wide / l, 1); g.fillText(t, 0, 0); g.restore(); };
const bands = (g, w, h, C) => { [0, .276, .69, 1].forEach((a, i, L) => { if (C[i]) box(g, C[i], 0, h * a, w, h * (L[i + 1] - a) + 1); }); for (const [a, b, r, hex] of [[.48, .414, .128, "#d9dfe2"], [.68, .569, .096, "#b52f3a"], [.28, .586, .08, "#e0b23c"]]) dot(g, hex, w * a, h * b, w * r); };
const feather = (g, w, h, hex) => { g.fillStyle = hex; g.beginPath(); g.moveTo(w * .06, h); g.lineTo(w * .06, h * .1); g.quadraticCurveTo(w * .14, 0, w * .5, h * .01); g.quadraticCurveTo(w * .92, h * .05, w * .94, h * .22); g.lineTo(w * .62, h * .94); g.closePath(); g.fill(); g.strokeStyle = "#25282b"; g.lineWidth = w * .05; g.beginPath(); g.moveTo(w * .06, h); g.lineTo(w * .06, h * .1); g.quadraticCurveTo(w * .14, w * .03, w * .5, h * .012); g.stroke(); };
export function paint() { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); for (const [x, y, w, h, draw] of Object.values(ART)) { g.save(); g.translate(x, y); g.beginPath(); g.rect(-1, -1, w + 2, h + 2); g.clip(); draw(g, w, h); g.restore(); } return c; }

// ---- where a spot on a flag is: `u` 0 at the pole to 1 at its free end, `v` 0 at the foot to 1 at the top, `t` seconds
// q: { art, at: [x, z] the pole, y (the top of the cloth there; a feather's foot), w and h its size, d: [x, z] the way it streams, how: "fly", "hang" or "feather", lean }
export const spot = (q, u, v, t, out = [0, 0, 0]) => { const [dx, dz] = q.d, s = q.seed, gust = .72 + .28 * Math.sin(t * .41 + s) * Math.sin(t * .17 + s * 2.3); let along, up, side;
  if (q.how === "hang") { const lift = .06 * gust * Math.sin(t * .9 + s), o = u ** .8 * q.w * (1 + lift); along = .05 + o; up = -(.3 + 1.05 * u ** 1.6) * (1 - lift) - (1 - v) * q.h * (1 - .18 * u); side = u * .06 * Math.sin(u * 5 - t * 1.7 + v * 1.4 + s); }
  else if (q.how === "feather") { const sway = v * v * (.07 * Math.sin(t * 1.15 + s) + .05 * gust); along = u * q.w - .06 * q.w + q.lean * v + sway * Math.sign(q.lean || 1); up = v * q.h - Math.abs(sway) * v * .2; side = u * .07 * q.w * gust * Math.sin(v * 5.5 - u * 3 - t * 5.2 + s) + v * v * .05 * Math.sin(t * .8 + s * 1.7); }
  else { const k = TAU / Math.max(.95, q.w * .8), a = k * u * q.w - t * 6.4 + s + (1 - v) * .55; along = .05 + u * q.w * (.985 - .03 * gust); up = -(1 - v) * q.h - u ** 1.5 * q.w * (.13 - .07 * gust) + u * .025 * Math.sin(a + 1.2); side = .085 * q.w * u ** .75 * gust * (Math.sin(a) + .28 * Math.sin(a * 1.7 + t * 1.3)); }
  out[0] = q.at[0] + dx * along - dz * side; out[1] = q.y + up; out[2] = q.at[1] + dz * along + dx * side; return out; };

// one list of flags as a shape: a grid for each, lit softly from the way the cloth faces
export const cloth = (flags, small = false) => { const nu = small ? 7 : 10, nv = q => q.h > 2 ? 8 : 3, N = flags.reduce((n, q) => n + (nu + 1) * (nv(q) + 1), 0), positions = new Float32Array(N * 3), normals = new Float32Array(N * 3), uvs = new Float32Array(N * 2), indices = []; let n = 0;
  const each = flags.map(q => { const rows = nv(q), from = n, [x, y, w, h] = ART[q.art]; for (let j = 0; j <= rows; j++) for (let i = 0; i <= nu; i++, n++) { uvs[n * 2] = (x + w * i / nu) / W; uvs[n * 2 + 1] = 1 - (y + h * (1 - j / rows)) / H; if (i < nu && j < rows) { const a = n, b = n + 1, c = n + nu + 1; indices.push(a, b, c + 1, a, c + 1, c); } } return { q, from, rows }; });
  const p = [0, 0, 0], move = ({ q, from, rows }, t) => { const R = nu + 1; for (let j = 0, k = from; j <= rows; j++) for (let i = 0; i <= nu; i++, k++) { spot(q, i / nu, j / rows, t, p); positions[k * 3] = p[0]; positions[k * 3 + 1] = p[1]; positions[k * 3 + 2] = p[2]; }
    for (let j = 0, k = from; j <= rows; j++) for (let i = 0; i <= nu; i++, k++) { const a = (i ? k - 1 : k) * 3, b = (i < nu ? k + 1 : k) * 3, c = (j ? k - R : k) * 3, d = (j < rows ? k + R : k) * 3, P = positions, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; normals[k * 3] = x / l; normals[k * 3 + 1] = y / l; normals[k * 3 + 2] = z / l; } };
  for (const e of each) move(e, 1); return { positions, normals, uvs, indices: new Uint16Array(indices), each, move }; };

export function installFlags(T, m, { flags = T.flags || [], small = false } = {}) {
  if (!flags.length) return null; const F = { dead: false, meshes: [] }, ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], map = paint(); flags.forEach((q, i) => { q.seed ??= i * 1.93; q.how ??= "fly"; q.lean ??= 0; });
  // (those within 700 m of the first go in one shape; what's left in the next)
  const groups = []; for (const q of flags) (groups.find(([p]) => Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1]) < 700) || groups[groups.push([]) - 1]).push(q);
  const made = groups.map(g => { const c = cloth(g, small); c.live = []; return c; }), parts = made.map(c => ({ positions: c.positions, normals: c.normals, uvs: c.uvs, indices: c.indices, map, matrix: ID, roughness: .85, doubleSide: true, live: true, onMesh: d => { d.name = "flags"; d.castShadow = false; F.meshes.push(d); d.material.alphaTest = .5; d.material.color?.setRGB(2, 2, 2); const g = d.geometry; g.userData.keepArrays = true; for (const [k, a] of [["position", c.positions], ["normal", c.normals]]) { const at = g.getAttribute(k); at.array = a; at.setUsage(35048); c.live.push(at); } } }));
  parts.apart = true; const own = m.addParts(parts); let was = 0;
  // where you're looking from, and the time in milliseconds
  F.frame = (eye, now = performance.now()) => { if (F.dead || !eye || now - was < EACH) return 0; was = now; let n = 0; for (const c of made) { let hit = false; for (const e of c.each) { const { at, y } = e.q; if (Math.abs(eye.x - at[0]) > NEAR || Math.abs(eye.z - at[1]) > NEAR || Math.abs(eye.y - y) > NEAR) continue; c.move(e, now / 1000 % 3600); hit = true; n++; } if (hit) for (const a of c.live) a.needsUpdate = true; } return n; };
  F.dispose = () => { F.dead = true; try { own?.remove?.(); } catch {} };
  return F;
}
