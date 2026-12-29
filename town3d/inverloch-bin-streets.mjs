// The wheelie bins along the rest of Inverloch's streets (Ash, 29 December 2026: "only a few of the streets have the inverloch bins. Add to the other streets"). The model stands them out only for the
// homes it draws up close, 118 in the middle of town (SPOTS, in inverloch-bins.mjs). These are everyone else's: the same bins, the same lids, on the same two days.
//
// Fetched only on the two days they're out. Each home's row is one shape, copied (so a few hundred kilobytes for the lot, and one thing to draw for each square of town near you), and only the squares near
// you are drawn. All of it's made as the town opens, behind the loading screen: nothing's fetched, made or listened for once you're playing.
//
// HOMES is written by tools/inverloch/bin_spots.py --streets, from what's really along every front: don't edit it. A rule and not a survey, as SPOTS is. Five bytes a home: x and z in 10 cm, and which way the home is in 256ths of a turn.
export const HOMES = "g7Uf/Xv6tSr9exS2xAeVdrbHB3yNthUI/OC2RP17X7cqCPzAt/AKtcm3wwq15LcPDDzot04Kue63LQq59reiCzkLuKAR+zO42/37X7jr/ft8uEQBc8C4/AHV8Ljy/fsNuagR+y25BgJBNbknAk9IuUcCQ7e5Fv77urmk/XtBurr9e1e6KBa6drqSFbqIujD++4663hS6mbpIFLq+usL9e8O65BU63LoxFTrgujj+++i6z/178rpXFDr2ujYUOlm7ow66frvJDbqGu0X++7i75v17JrzPCLsuvPj9e2y8o/r7eLxH+nt9vGT+++S8FAO7BL38BDsTvR4EOzq9kBh6P723+vs1vrb4vje+cvm+Yb5XA3tvvq8D+3m+KBi6i76tF7qYvoj4Ppi+zvk+pL7zFrotv80D+8jCtBizScOiF7N3wxUYM6fDghaz18MQFzP9w5QWMzjE6RUzY8fZ//usx+L/+8PHxf26w8fl/brMx7QNJuLH2v/7D8g5DSYRyNn9OmjIywwmfMigDCYJyZr/e3XJLAX7xMmw/3tTyjUF+5bK0/97uspKB7sOy94HOx/L4f97J8urBjs9y/AFOz/L6v97fc69APsrz9QA+8TP6AD7eNAFAfua0AQB+9HSB+57htMi7nvD0yfue67W4+77Z9eX7nuM1wnv+1LbIQF+q9ukAf5L3LcB+ujcWAF6Bt227/sM3Wbvey7dvO/7mN3P7/vE3X/ve3nej+97i97y7/sE35zvewrfB/D7b98I8Ps+4GcEu1ng6gK7iOBwBDup4NEDO7PgFgM7u+H973uE4nvw+8DiKPB78uPv7rsn5GvwOynkz+87TuT87juT5MzsO5fkV+w7p+TYAvq05HICekrlhQJ6beXH19215TTu+8Ll0wS73uUCBLvg5VbXVhHm1u17Fuam11Y25pjXVjzmfgG7UubcALuH5okBO47mSu77nebx7Xue5t4AO7DmwwA7xOYzADs76LP3u2Do4va7YOg+9rtm6KD4ynjoJfa7nOiG9zuv6Oz2O8zoNfY7FOlK/nqK6VL6ZN3pHfOYIOpp/no76s/++mbqwPKYgurc/vqM6hHzGI/q+fpxq+rV/vqy6n3+etHqif560+p38pjv6mXymB3rpvIYSuuV/npa6wL/+qPr3/jcuOsC8n3+6wX/+gjsQvnxV+zt+HEQ7TP5ccjtmfq7mQpb9ow7Cyz2i+QMRPWrRw74842OEEHuu6AQne27vRC67Lu+ENvsu9MQIOy78BBC7jv7EITtOwYRrO07DxHX7DsnEV3sO40R4ug6uxHG5Lq8EV/lusAReOc6xREh5brFEZjnOu0RtOY69hHy5ToJEmvlOiYS0OQ6ohLw3rqxEkjeuskSst26+RIM3zoCE1zeOhoTtN06OBPb3DpAE/vcOg==";
export const APART = 1.08, SIDE = 160;  // (bins, middle to middle, as the model's; and how big a square goes together. Metres)
export const FAR = { low: 90, medium: 130, high: 170, ultra: 220 }, SHADE = 45;  // (how far off a square's edge can be and still be drawn, and still have shadows)

export const unpack = text => { const s = atob(text), n = Math.floor(s.length / 5), b = Uint8Array.from(s, c => c.charCodeAt(0)), v = new DataView(b.buffer), out = []; for (let i = 0; i < n; i++) out.push([v.getInt16(i * 5, true) / 10, v.getInt16(i * 5 + 2, true) / 10, b[i * 5 + 4] / 128 * Math.PI]); return out; };
// which lids are out, and how they stand: [[which, 1 or 2 (its lid's back)]]. out: from inverloch-bins.mjs
export const row = out => [0, 1, 2].map(k => [k, out ? +out(k) : 1]).filter(q => q[1]);

// the shape of a row: t is what the bins' own `draw` asks for (inverloch-bins.mjs), so they can't differ from the model's
const BODY = 0x2f5a3a, LID = [0xc8202a, 0xe8c21e, 0x6fae2e], rgb = h => [16, 8, 0].map(s => (h >> s & 255) / 255);  // (the model's: anBins, D3)
export function shape(list, draw, hex = rgb) { const pos = [], col = [], nor = [];
  const quad = (...a) => { const k = a[12], p = [0, 3, 6, 9].map(i => a.slice(i, i + 3)); for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) { const [A, B, C] = [p[i], p[j], p[l]], u = B.map((q, n) => q - A[n]), w = C.map((q, n) => q - A[n]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], d = Math.hypot(...n) || 1; for (const P of [A, B, C]) { pos.push(...P); col.push(...k); nor.push(...n.map(q => q / d)); } } };
  const box = (x0, y0, z0, x1, y1, z1, k) => { quad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, k); quad(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0, k); quad(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1, k); quad(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, k); quad(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, k); };
  list.forEach(([k, how], j) => draw({ quad, box }, (j - (list.length - 1) / 2) * APART, hex(LID[k]), { body: hex(BODY), hex, back: how > 1, foot: -.06 }));
  return { pos, col, nor }; }

// where a row stands: its middle, which way it runs, and how much it climbs along the way, so that every bin's on the ground on a hill and still upright. ground: what you'd stand on there
export function stand([x, z, t], n, ground) { const c = Math.cos(t), s = Math.sin(t), at = (a, b) => ground(x + a * c + b * s, z - a * s + b * c), half = (n - 1) / 2 * APART;
  const ends = [-1, 1].map(e => Math.max(...[-.28, .28].flatMap(a => [-.33, .33].map(b => at(e * half + a, b))))), climb = half ? (ends[1] - ends[0]) / (2 * half) : 0, y = (ends[0] + ends[1]) / 2;
  const mid = n > 2 ? Math.max(0, Math.max(...[-.28, .28].flatMap(a => [-.33, .33].map(b => at(a, b)))) - y) : 0;  // (three on a hump)
  return { x, z, c, s, climb, y: y + mid }; }

// T: the town; m: its model; out: which are at the kerb; draw: a bin's shape; bins: the card's (T.bins), which is told where these are so a tap finds them
export function installStreets(T, m, { out, draw, bins, homes = unpack(HOMES), ground = T.footY }) {
  const list = row(out), P = { group: null, squares: [], rows: 0, frame() {}, dispose() {} }; if (!list.length || !homes.length || !m.insides) return P;
  const rows = homes.map(h => stand(h, list.length, ground)), squares = new Map(); P.rows = rows.length;
  if (bins) bins.more = rows.flatMap(r => list.map(([lid], j) => { const a = (j - (list.length - 1) / 2) * APART; return { x: r.x + a * r.c, z: r.z - a * r.s, y: r.y + a * r.climb, lid }; }));
  for (const r of rows) { const k = Math.floor(r.x / SIDE) + "_" + Math.floor(r.z / SIDE); (squares.get(k) || squares.set(k, []).get(k)).push(r); }
  let room = null, geo = null, n = 0;
  // (the shape's copied by the parked cars' own kind of mesh and their own material, so there's no new shader to make)
  const build = scene => { const life = scene.children.find(g => g.name === "life")?.userData.life; let like = life?.walkers?.bodies; if (!like) scene.traverse(o => { if (!like && o.isInstancedMesh && o.material?.vertexColors && o.geometry.attributes.color) like = o; }); if (!like) return false;
    const Inst = like.constructor, Geo = like.geometry.constructor, Att = Object.getPrototypeOf(like.instanceMatrix.constructor), Color = like.material.color.constructor, Group = scene.children.find(g => g.isGroup)?.constructor || Object.getPrototypeOf(Inst.prototype).constructor, tint = new Color();
    geo?.dispose(); const S = shape(list, draw, h => tint.set(h).toArray()); geo = new Geo(); for (const [k, a] of [["position", S.pos], ["normal", S.nor], ["color", S.col]]) geo.setAttribute(k, new Att(new Float32Array(a), 3));
    P.group = new Group(); P.group.name = "street-bins"; tint.set(0xffffff);
    P.squares = [...squares.values()].map(L => { const q = new Inst(geo, like.material, L.length), E = q.instanceMatrix.array; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      L.forEach((r, i) => { E.set([r.c, r.climb, -r.s, 0, 0, 1, 0, 0, r.s, 0, r.c, 0, r.x, r.y, r.z, 1], i * 16); q.setColorAt(i, tint); x0 = Math.min(x0, r.x); x1 = Math.max(x1, r.x); z0 = Math.min(z0, r.z); z1 = Math.max(z1, r.z); });
      q.name = "street-bins"; q.computeBoundingSphere(); q.castShadow = q.visible = false; q.receiveShadow = true; P.group.add(q); return { q, x0, x1, z0, z1 }; });
    scene.add(P.group); return true; };
  // a few times a second: only the squares near enough to make out. (A sharper town swapped in has none yet: made again for it, once no thumb's on a stick)
  P.show = eye => { const scene = m.insides()?.scene; if (!scene) return; if (scene !== room || !P.group?.parent) { if (!build(scene)) return; room = scene; }
    const far = FAR[T.pair?.quality] || FAR.medium, up = Math.max(0, eye.y - ground(eye.x, eye.z) - 20);
    for (const { q, x0, x1, z0, z1 } of P.squares) { const d = Math.hypot(Math.max(0, x0 - eye.x, eye.x - x1), Math.max(0, z0 - eye.z, eye.z - z1), up), on = d < far, shade = d < SHADE; if (q.visible !== on) q.visible = on; if (q.castShadow !== shade) q.castShadow = shade; } };
  P.frame = (eye, held) => { if (eye && ++n % 12 === 0 && (room || !held)) P.show(eye); };
  P.dispose = () => { P.group?.parent?.remove(P.group); for (const { q } of P.squares) q.dispose?.(); geo?.dispose(); P.squares = []; if (bins) bins.more = []; P.frame = () => {}; };
  return P; }
