// Which house's front door you've pressed (Ash, 28 December 2026: "I also want to be able to claim by pressing on the front door from within 2m"). For home-claims.mjs.
//
// Nothing drawn in either town says it's a door: a plain house's is two triangles among a few thousand. But each model puts them in by a rule, so that's worked out again here, for the one house you
// pressed, when you press it:
//   Inverloch  town.json has each house's middle, size and which way it faces. The door's on its front, in the place of a window the model picks with its own dice (`dice`).
//   Moorooka   on the wall that most faces the nearest street, in the place of its middle window. Houses up on stumps have none, but for the ones that have been surveyed (MOO_SET in app.html).
// A house drawn by hand stands where one of those did. Its door's wherever it was drawn, and most of Inverloch's have none. So on those, and on any with no door, a wall counts, up to the height of a door.
// A shop, a shed or a school isn't a house, and nothing happens.
const RAD = Math.PI / 180, HOMES = new Set(["house", "yes;house", "detached", "residential", "terrace", "semidetached_house", "bungalow"]);
export const DOOR = 2;     // how close you have to be to press one (m)
export const WIDE = .8;   // how far to the side of a door's middle still counts (m): it's a metre wide
const NEAR = .25;         // on a wall, near enough (m)
const ROUND = 8;          // a house drawn by hand can be this much bigger than the one it's in place of, or this far off it (m)
// Number 6 and the five round it on Beaudesert Road, which Moorooka's model draws by hand
const OWN = [[-237.2, -991.4], [-244, -977], [-238.3, -1008.7], [-206.5, -967.4], [-202.7, -1001.5], [-262.6, -943.3]];

const ints = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer, 0, u.length >> 1); };
const dice = seed => { let t = seed >>> 0; return () => { t = t + 1831565813 >>> 0; let e = t; e = Math.imul(e ^ e >>> 15, e | 1); e ^= e + Math.imul(e ^ e >>> 7, e | 61); return ((e ^ e >>> 14) >>> 0) / 4294967296; }; };
const tenth = v => Math.round(v * 10) / 10;  // (town.json has everything in tenths of a metre)
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
// how far x, z is from the nearest side of a ring [x, z, x, z...], which side that is and how far along it
const side = (p, x, z) => { let best = { far: Infinity }; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], L = Math.hypot(dx, dz) || 1e-6, u = Math.max(0, Math.min(L, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / L)), far = Math.hypot(p[i] + dx / L * u - x, p[i + 1] + dz / L * u - z); if (far < best.far) best = { far, i }; } return best; };

// whether x, z is more than a metre inside one of these outlines
export const within = (rings, x, z) => rings.some(p => Math.abs(p[0] - x) < 60 && Math.abs(p[1] - z) < 60 && inside(p, x, z) && side(p, x, z).far > 1);

// what's kept of a town's own list (town.json), once: Inverloch's houses as they come, and the outlines that are homes; for Moorooka, the first corner of each building that's a house, and how high its eaves are
export const read = (town, data) => { if (town === "inv") return { list: ints(data.houses), rings: data.buildings.filter(b => HOMES.has(b.k)).map(b => b.p.map(v => v / 10)) };
  const B = ints(data.buildings), own = []; for (let i = 0; i < B.length; i += 7 + 2 * B[i]) if (!(B[i + 6] & 3)) own.push(B[i + 7], B[i + 8], B[i + 1]); return { first: Int16Array.from(own) }; };

// how far along its front, from the middle, an Inverloch house's door is. i: where the house starts in the list
export const place = (M, i) => { const roll = dice(i * 7919 + 17), w = M[i + 2] / 10, n = Math.max(2, Math.floor(w / 3.2)); if (M[i + 7] === 2) roll(); roll(); return (Math.floor(roll() * n) + .5) / n * w - w / 2; };

// The plain houses Inverloch's model leaves out for ones drawn by hand: what app.html tells it (clearLatLon and clearPolygons), looked at as the model does, where a spot's in a polygon if it's on the same hand of every side.
// to(lat, lon): the spot in the town
export const cleared = (circles, polygons, to) => { let C = null, P = null; return (x, z) => { C ??= circles.map(q => [...to(q.lat, q.lon), q.r * q.r]); P ??= polygons.map(q => q.latLon.map(p => to(...p))); if (C.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r)) return true;
  return P.some(p => { let hand = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], q = Math.sign((c - a) * (z - b) - (d - b) * (x - a)); if (!q) continue; if (hand && q !== hand) return false; hand = q; } return true; }); }; };

// The house with a wall at x, z, or null. { at: [x, z] of its door, out: which way that faces, on: whether x, z is on it, floor: the ground it stands on }, or { any: true } for one with no door that's known.
// Inverloch's have the house's middle as well (mid: [x, z]), for house-upgrades.mjs: the plain house's, or for one drawn by hand, that of the plain one it's in place of, so it's the same before and after a house is redone
// solid(x, z): whether something's there. gone(x, z): whether Inverloch's model leaves out the plain house with its middle there (`cleared`). rings: Moorooka's walls, as its model has them. roads: the town's (T.roadsAll). ground(x, z): how high the land is. set, style: what the model asks app.html about each building
export const house = (town, H, x, z, { solid = () => true, gone = () => false, rings = [], roads = [], ground = () => 0, set, style } = {}) => town === "inv" ? inverloch(H, x, z, solid, gone) : moorooka(H, x, z, rings, roads, ground, set, style);

function inverloch({ list: M, rings }, x, z, solid, gone) {
  let on = null, own = null, shed = false;
  for (let i = 0; i < M.length; i += 10) { const X = M[i] / 4, Z = M[i + 1] / 4, dx = x - X, dz = z - Z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue;
    const c = Math.cos(M[i + 4] / 10 * RAD), s = Math.sin(M[i + 4] / 10 * RAD), a = dx * c - dz * s, o = dx * s + dz * c, w = M[i + 2] / 20, d = M[i + 3] / 20, off = Math.max(Math.abs(a) - w, Math.abs(o) - d); if (M[i + 5] === 1) { shed ||= Math.abs(off) < NEAR; continue; } if (off > ROUND) continue;
    const to = (a, o) => [X + a * c + o * s, Z - a * s + o * c]; if (gone(X, Z) || ![[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([p, q]) => solid(...to(p * (w - .4), q * (d - .4))))) own = off < own?.off ? { off, mid: [X, Z] } : own || { off, mid: [X, Z] };  // (left out, or not solid just inside each corner: there's one drawn by hand about here instead)
    else if (Math.abs(off) < NEAR && !(Math.abs(off) >= on?.off)) { const at = place(M, i); on = { off: Math.abs(off), at: to(at, d), out: [s, c], on: Math.abs(o - d) < NEAR && Math.abs(a - at) < WIDE, floor: [X, Z], mid: [X, Z] }; } }
  if (on) return on; if (shed) return null; if (own) return { any: true, mid: own.mid };
  const p = rings.find(p => Math.abs(p[0] - x) < 80 && Math.abs(p[1] - z) < 80 && (inside(p, x, z) || side(p, x, z).far < 1)); return p ? { any: true, mid: [0, 1].map(k => { const q = p.filter((_, i) => i % 2 === k); return (Math.min(...q) + Math.max(...q)) / 2; }) } : null;
}

function moorooka({ first }, x, z, rings, roads, ground, set, style) {
  let p = null, near = { far: .5 }; for (const r of rings) { if (Math.abs(r[0] - x) > 80 || Math.abs(r[1] - z) > 80) continue; const q = side(r, x, z); if (q.far < near.far) { near = q; p = r; } } if (!p) return null;
  const fx = Math.round(p[0] * 10), fz = Math.round(p[1] * 10); let eave = null; for (let i = 0; i < first.length; i += 3) if (first[i] === fx && first[i + 1] === fz) { eave = first[i + 2] / 10; break; } if (eave === null) return null;
  if (OWN.some(q => inside(p, ...q))) return { any: true };
  p = Array.from(p, tenth); const n = p.length / 2; let mx = 0, mz = 0; for (let i = 0; i < p.length; i += 2) { mx += p[i]; mz += p[i + 1]; } mx /= n; mz /= n;  // (to the last digit as the model has it: which of two walls in one line it picks can hang on that)
  // up on stumps, and not surveyed: the model leaves the door off
  { let low = Infinity, high = -Infinity; for (let i = 0; i < p.length; i += 2) { const y = ground(p[i], p[i + 1]); low = Math.min(low, y); high = Math.max(high, y); } const base = Math.min(high, Math.max(low, ground(mx, mz))) + .1, tall = Math.max(style?.(mx, mz)?.eave || eave, base + 2.4, high + 1.5) - base; if (tall >= 4.4 && tall < 6.6 && !set?.(mx, mz)) return { any: true }; }
  // the nearest street: the model's own look, a spot every 8 m along each and none more than 40 m off
  let far = 1600, qx = 0, qz = 0; for (const { pts: r } of roads) for (let i = 0; i + 3 < r.length; i += 2) { if (Math.min(r[i], r[i + 2]) - 40 > mx || Math.max(r[i], r[i + 2]) + 40 < mx || Math.min(r[i + 1], r[i + 3]) - 40 > mz || Math.max(r[i + 1], r[i + 3]) + 40 < mz) continue;
    const [ax, az, bx, bz] = [r[i], r[i + 1], r[i + 2], r[i + 3]].map(tenth), k = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8)); for (let j = 0; j <= k; j++) { const dx = ax + (bx - ax) * j / k - mx, dz = az + (bz - az) * j / k - mz, d = dx * dx + dz * dz; if (d < far) { far = d; qx = dx; qz = dz; } } }
  const l = Math.hypot(qx, qz) || 1; let most = .35, F = null; if (far < 1600) for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], L = Math.hypot(dx, dz); if (L < 3.2) continue; let ox = -dz / L, oz = dx / L; if (ox * ((p[i] + p[j]) / 2 - mx) + oz * ((p[i + 1] + p[j + 1]) / 2 - mz) < 0) { ox = -ox; oz = -oz; }
    const d = (ox * qx + oz * qz) / l; if (d > most) { most = d; F = { i, j, L, ox, oz }; } }
  if (!F) return { any: true };  // (no front, so no door)
  const { L, ox, oz } = F, w = Math.floor(L / 3.4), u = w ? ((w >> 1) + .5) / w * L : L / 2, s = (p[F.j] - p[F.i]) * oz - (p[F.j + 1] - p[F.i + 1]) * ox > 0 ? F.i : F.j, at = [p[s] + oz * u, p[s + 1] - ox * u];
  return { at, out: [ox, oz], on: near.i === F.i && Math.hypot(x - at[0], z - at[1]) < WIDE + .1, floor: null };
}

// The front door a line from the eye lands on, if you're close enough to press it: { at: [x, z], out: which way it faces }, or null. way: a unit vector. you: where you're standing, which isn't where the eye is once you've zoomed out to see yourself. homes(): what `read` made of the town.
// full(x, z): is anything there. wall(x, z): is it well inside something. shop(eye, way, stop): does the line land on a shop's front. others(): places that aren't homes, [x, z, how near is too near]. rings, roads: as `house` has them, asked for only once there's a wall
export const press = (town, homes, eye, [dx, dy, dz], you, { full, wall, ground, gone, shop = () => false, others = () => [], rings = () => [], roads = () => [], set, style }) => { const l = Math.hypot(dx, dz); if (l < .25) return null; const ux = dx / l, uz = dz / l;
  for (let d = .1, far = Math.hypot(eye.x - you.x, eye.z - you.z) + DOOR + .1; d < far; d += .05) { const x = eye.x + ux * d, z = eye.z + uz * d; if (!full(x, z) || ![.12, .25, .4].every(k => full(x + ux * k, z + uz * k)) || ![.5, 1, 1.5, 2, 2.5].some(k => wall(x + ux * k, z + uz * k))) continue;  // (past a post or a fence, and not a car: a wall has a building behind it)
    if (Math.hypot(x - you.x, z - you.z) > DOOR + .05 || shop(eye, [dx, dy, dz], d / l)) return null; const H = homes(), q = H && house(town, H, x, z, { solid: full, gone, ground, set, style, ...(town === "moo" ? { rings: rings(), roads: roads() } : {}) });
    if (!q || (q.any ? others().some(([a, b, near = 16]) => Math.hypot(a - x, b - z) < near) : !q.on)) return null;
    const up = eye.y + dy / l * d - (q.floor ? ground(...q.floor) + .05 : ground(x - ux * .5, z - uz * .5)); if (up < -.4 || up > (q.any ? 2.7 : town === "moo" ? 5.2 : 2.3)) return null;  // (no higher up than a door is. Moorooka's are often up a flight of stairs)
    if (q.at) return { at: q.at, out: q.out }; let ox = 0, oz = 0; for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, c = Math.cos(a), s = Math.sin(a); if (!full(x - ux * .05 + c * .6, z - uz * .05 + s * .6)) { ox += c; oz += s; } }  // (any wall: which way it faces is where there's room round it)
    const n = Math.hypot(ox, oz); return { at: [x, z], out: n > .5 ? [ox / n, oz / n] : [-ux, -uz] }; } return null; };
