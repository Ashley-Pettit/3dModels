// 1 Albatross Drive, the house for sale you can walk into (Ash, 23 December 2026). Run with node --test tools/test-inverloch-open-house.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { ADDRESS, CEIL, DECKS, FLOOR, ROOMS, SOLID, WALLS, at, clearings, floorAt, from, FRONT, installOpenHouse, pick, route, SIGN, SMALL, solids, spot } from "../town3d/inverloch-open-house.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), app = text("app.html"), src = text("town3d/inverloch-open-house.mjs");

test("it's a house that's for sale, on its own block, in place of the model's stand-in", () => {
  const sales = JSON.parse(text("town3d/inverloch-sales.json")).sales, s = sales.find(q => q[0] === ADDRESS); assert.ok(s, "still on the list of what's for sale: if it's sold, say so on its card or shut the door");
  const block = JSON.parse(text("tools/inverloch/sales-places.json")); const ring = (block.places || block)[ADDRESS].block, on = (x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > z) !== (ring[j][1] > z) && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c; return c; };
  for (const [a, b] of [[-.45, -.45], [12.45, -.45], [14.65, 6], [14.65, 13.7], [12.4, 21], [-.45, 21], [15.75, 22.1]]) assert.ok(on(...at(a, b)), `${a}, ${b} is off the block`); const [a, b] = from(...at(3.2, 7.1)); assert.ok(Math.abs(a - 3.2) < .001 && Math.abs(b - 7.1) < .001);
  assert.equal(clearings.length, 3); assert.match(app, /if \(houseAsset\) clearLatLon\.push\(\.\.\.houseAsset\.clearings\)/); });

test("you can walk from the footpath into every room, and out to the patio and the deck", () => {
  const S = solids(), R = .35, STEP = .05, W = 420, H = 640, A0 = -2, B0 = -8, free = (a, b) => !S.some(([a0, a1, b0, b1]) => { const da = Math.max(a0 - a, 0, a - a1), db = Math.max(b0 - b, 0, b - b1); return da * da + db * db < R * R; });
  const seen = new Uint8Array(W * H), k = (a, b) => Math.round((b - B0) / STEP) * W + Math.round((a - A0) / STEP), q = [k(4.9, -7)]; seen[q[0]] = 1; for (let i = 0; i < q.length; i++) { const c = q[i] % W, r = Math.floor(q[i] / W); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c + dc, y = r + dr, n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || seen[n]) continue; if (free(A0 + x * STEP, B0 + y * STEP)) { seen[n] = 1; q.push(n); } } }
  for (const [name, a0, a1, b0, b1] of ROOMS) { let n = 0; for (let a = a0 + .35; a <= a1 - .3; a += STEP) for (let b = b0 + .35; b <= b1 - .3; b += STEP) n += seen[k(a, b)]; assert.ok(n * STEP * STEP > (/^Kitchen/.test(name) ? -1 : .5), `${name}: only ${(n * STEP * STEP).toFixed(2)} m2 you can stand on`); }
  // and nowhere else: every spot you can get to indoors is on a room's floor, or in a doorway between two (no holes in the walls)
  for (let a = .2; a < 11.8; a += STEP) for (let b = 1.4; b < 20.4; b += STEP) { if (!seen[k(a, b)] || (a > 8.4 && b > 8 && b < 13)) continue; assert.ok(ROOMS.some(([, a0, a1, b0, b1]) => a > a0 - .2 && a < a1 + .2 && b > b0 - .2 && b < b1 + .2), `you can get into the walls at ${a.toFixed(2)}, ${b.toFixed(2)}`); }
  for (const [name, a, b] of [["the patio", 9.4, 9.2], ["the deck", 13.6, 17], ["the back deck", 8, 21.5]]) assert.ok(seen[k(a, b)], `can't get to ${name}`); });

test("no wall is missing, and no brick is on the inside", () => {
  // as near as you can get to a wall, 18 cm, and right up to one: nowhere indoors you can get to is outside a room (the laundry had no wall to the garage until 24 December 2026)
  for (const R of [.05, .18]) { const S = solids(), STEP = .05, W = 420, H = 640, A0 = -2, B0 = -8, free = (a, b) => !S.some(([a0, a1, b0, b1]) => { const da = Math.max(a0 - a, 0, a - a1), db = Math.max(b0 - b, 0, b - b1); return da * da + db * db < R * R; }), seen = new Uint8Array(W * H), k = (a, b) => Math.round((b - B0) / STEP) * W + Math.round((a - A0) / STEP), q = [k(4.9, -7)]; seen[q[0]] = 1;
    for (let i = 0; i < q.length; i++) { const c = q[i] % W, r = Math.floor(q[i] / W); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c + dc, y = r + dr, n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || seen[n] || !free(A0 + x * STEP, B0 + y * STEP)) continue; seen[n] = 1; q.push(n); } }
    for (let a = .2; a < 11.8; a += STEP) for (let b = 1.4; b < 20.4; b += STEP) if (seen[k(a, b)] && !(a > 8.4 && b > 8 && b < 13)) assert.ok(ROOMS.some(([, a0, a1, b0, b1]) => a > a0 - .2 && a < a1 + .2 && b > b0 - .2 && b < b1 + .2), `a hole at ${a.toFixed(2)}, ${b.toFixed(2)} (${R})`); }
  for (const [run, c, s0, s1, t, , faces] of WALLS) faces.forEach((f, i) => { if (f !== "br") return; const o = c + (i ? 1 : -1) * (t / 2 + .15); for (let s = s0 + .2; s < s1 - .2; s += .1) { const [a, b] = run === "b" ? [o, s] : [s, o], r = ROOMS.find(([, a0, a1, b0, b1]) => a > a0 && a < a1 && b > b0 && b < b1); assert.ok(!r, `brick in ${r?.[0]}`); } }); });

test("a tap walks you to what you tapped: round the walls, through the doorways, and never to the other side of a wall", () => {
  const S = solids(), depth = (a, b) => Math.min(...S.map(([a0, a1, b0, b1]) => { const u = Math.max(a0 - a, 0, a - a1), v = Math.max(b0 - b, 0, b - b1); return Math.hypot(u, v); })), crosses = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .03); for (let i = 1; i < n; i++) if (depth(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) < .12) return true; return false; };
  // every room to every other, and to the street and the deck
  const spots = [["street", 4.9, -4], ["deck", 13.4, 17], ["entry", 4.95, 3], ["study", 3.4, 2.2], ["guest room", 3.4, 5], ["kitchen", 5.2, 7.6], ["living room", 4.6, 10.2], ["window", 1.2, 8.7], ["dining", 7.8, 11], ["surf room", 10, 7.4], ["garden hall", 5.8, 18], ["main bedroom", 8.1, 16], ["ensuite", 8.6, 18.7], ["second bedroom", 3.9, 15.7], ["bathroom", 3.6, 18.8], ["patio", 9.5, 12], ["side", -1.2, 9]];
  for (const [n, a, b] of spots) for (const [m, u, v] of spots) { if (n === m) continue; const r = route(a, b, u, v); assert.ok(r?.length, `${n} to ${m}: no way`); assert.ok(Math.hypot(r.at(-1)[0] - u, r.at(-1)[1] - v) < .01, `${n} to ${m} ends at ${r.at(-1)}`); let p = [a, b]; for (const q of r) { assert.ok(!crosses(p, q), `${n} to ${m} goes through something between ${p} and ${q}`); p = q; } assert.ok(r.length < 26, `${n} to ${m}: ${r.length} corners`); }
  const eye = (a, b) => { const [x, z] = at(a, b); return { x, y: FLOOR + 1.7, z }; }, look = (e, a, b, y) => { const [x, z] = at(a, b), d = [x - e.x, FLOOR + y - e.y, z - e.z], l = Math.hypot(...d); return d.map(v => v / l); };
  let e = eye(4.6, 10), q = pick(e, look(e, 4.5, 13.7, 1.4)), s = spot(e, q); assert.ok(q && Math.abs(q.b - 13.49) < .06 && s[1] < 13.4 && s[1] > 12.9, `the living room's back wall: this side of it, not the second bedroom (${s})`);
  e = eye(4.9, -11); q = pick(e, look(e, 4.92, 1.2, 1)); assert.deepEqual(spot(e, q), [4.95, 2.6]);   // the front door, from the street
  q = pick(e, look(e, 9, 0, 1)); s = spot(e, q); assert.ok(s[1] < -.3 && s[1] > -.8, "the garage door: up to it, not through it");
  e = eye(4.9, 7.4); q = pick(e, look(e, 5.1, 9.6, 0)); assert.ok(q.in && Math.hypot(q.a - 5.1, q.b - 9.6) < .05, "a spot on the floor"); assert.equal(pick(eye(4.9, -11), [0, 1, 0]), null); });

test("it's a level floor with a step up to it, over the ground, and a ceiling you fit under", () => {
  for (const [name, a0, a1, b0, b1] of ROOMS) assert.equal(floorAt(...at((a0 + a1) / 2, (b0 + b1) / 2)), FLOOR, name); assert.equal(floorAt(...at(3, -5)), null); assert.equal(floorAt(...at(9, 30)), null); for (const d of DECKS) assert.ok(d[4] <= 0 && d[4] > -.2); assert.ok(CEIL >= 2.6); });

// (a stand-in for three.js and a canvas, so it can be built without a browser)
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, THREE = { Color: class { set(h) { const n = parseInt(h.slice(1), 16); [this.r, this.g, this.b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => lin(v / 255)); } }, Matrix4: class { constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; } makeTranslation(x, y, z) { this.elements.splice(12, 3, x, y, z); return this; } makeScale() { this.elements = Array(16).fill(0); this.elements[15] = 1; return this; } } };
const build = () => { const said = [], g = { fillRect() {}, strokeRect() {}, fillText: t => said.push(t) }; globalThis.document = { createElement: () => ({ getContext: () => g }) }; let parts = null; const sets = [], m = { groundAt: () => FLOOR - .3, addParts: p => { parts = p; return { setMatrix: (i, e) => sets.push([i, e[0]]), remove() {} }; } };
  const H = installOpenHouse({}, m, THREE, { fly: () => ({ pos: { x: FRONT[0], y: FLOOR + 1.6, z: FRONT[1] } }) }); delete globalThis.document; return { H, parts, sets, said }; };

test("the inside isn't the real one, and a sign on the wall says so, by the front door and straight ahead of it", () => {
  const { H, parts, sets, said } = build(); assert.deepEqual(said, [...SIGN, SMALL]); assert.equal(SIGN.join(" "), "For privacy reasons, this is not the real inside of this house."); const sign = parts.at(-1); assert.equal(sign.positions.length, 36); assert.equal(sign.uvs.length, 24); assert.ok(sign.map);
  const spots = [0, 18].map(k => { const [a, b] = from(sign.positions[k] + at(6, 10)[0], sign.positions[k + 2] + at(6, 10)[1]); return [a, b]; }); assert.ok(spots[0][1] < 3.2 && spots[0][0] < 4.3 && spots[0][0] > 4.2, "in the entry"); assert.ok(spots[1][1] > 13.4, "straight ahead");
  H.frame(); assert.ok(sets.some(([i, on]) => i === 4 && on), "it shows when the inside does");
  assert.doesNotMatch(src.replace(/^\/\/.*$/gm, ""), /alarm|camera|padlock|deadbolt|keypad/i); });

test("nothing in it fights for the same space", () => {
  const flat = build().parts.slice(0, 4).filter((_, i) => i !== 1).map(p => { const q = [], c = []; for (const i of p.indices) { q.push(...p.positions.slice(i * 3, i * 3 + 3)); c.push(...p.colors.slice(i * 3, i * 3 + 3)); } return { positions: q, colors: c, color: p.color }; });
  assert.deepEqual(fights(flat).map(f => { const [a, b] = from(f.at[0] + at(6, 10)[0], f.at[2] + at(6, 10)[1]); return `${f.area} m2 at ${a.toFixed(2)}, ${b.toFixed(2)}, ${f.at[1]} up: ${f.of.join(" and ")}`; }), []); });

test("light, with nothing fetched, no pictures but the sign, and nothing that listens for a touch", () => {
  assert.doesNotMatch(src, /fetch\(|https?:\/\/(?!creative)|addEventListener|new Image|\.jpe?g|\.png/); assert.equal(src.match(/\bmap:/g).length, 1, "the sign is the only picture"); assert.ok(src.length < 73000); assert.match(app, /if \(T\.openHouse\) \{ T\.openHouse\.frame\(\); bsHouseLens\(T\); \}/); assert.match(app, /T\.openHouse\?\.dispose\(\)/); assert.match(app, /if \(bsIndoors\(T\)\) return \.18;/); assert.ok(WALLS.length > 20 && SOLID.length > 20); });
