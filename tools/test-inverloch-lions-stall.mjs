// The Lions' own stall on market day, and its volunteers (town3d/inverloch-lions-stall.mjs, put up by glade-market.mjs): node --test tools/test-inverloch-lions-stall.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { THREE, LANDS, along, inside, toLine } from "./inverloch/places-stub.mjs";
import * as L from "../town3d/inverloch-lions-stall.mjs?v=4";
import { createGladeMarket, LIONS_ROOF } from "../town3d/glade-market.mjs";
import { SITES as BESIDE, SOLID as THEIRS } from "../town3d/inverloch-market-stalls.mjs?v=2";
import { marketSites, siteDepth } from "../town3d/glade-market-data.mjs";
import { gladeWalkingRoute } from "../town3d/glade-walking.mjs";
import { fights } from "./flicker/planes.mjs";
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = text("app.html"), SRC = text("town3d/inverloch-lions-stall.mjs"), num = v => +v;
const MADE = [[LANDS.High, false], [LANDS.Medium, false], [LANDS.Medium, true], [() => 4.6, false]].map(([land, small]) => ({ land, small, ...L.lionsStall(THREE, land, { small }) })), size = q => q.reduce((n, p) => n + p.positions.length / 9, 0);
const ring = (at, [a, b, w, d]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at(a + i * w / 2, b + j * d / 2)), SOLID = L.SOLID.map(q => ring(L.at, q));

test("it builds whole and light, in one picture, and no two surfaces are in the same spot", () => {
  for (const { parts, arms, small } of MADE) { for (const p of [...parts, ...arms]) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.ok(size(parts) < (small ? 5100 : 6100), `${size(parts)} triangles`); assert.ok(parts.length <= 3 && parts.filter(p => p.map).length === 1, `${parts.length} pieces`); assert.equal(arms.length, L.MOVES.length);
    assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); } });

test("it's on site 43, facing the path, clear of the stalls either side and of the path", () => {
  const [, x, z, yaw] = marketSites.find(q => q[0] === L.SITE), [sx, sz] = L.at(0, 1.5); assert.ok(Math.hypot(sx - x, sz - z) < .5, "its front half is the site"); const [fx, fz] = [L.at(0, 1)[0] - L.at(0, 0)[0], L.at(0, 1)[1] - L.at(0, 0)[1]]; assert.ok(-Math.sin(yaw) * fx - Math.cos(yaw) * fz > .98);
  const all = [ring(L.at, [0, 0, L.WIDE, L.LONG]), ...SOLID]; for (const [id, x, z, yaw, wide] of marketSites) if (id !== L.SITE) { const c = Math.cos(yaw), s = Math.sin(yaw), r = ring((u, v) => [x + u * c + v * s, z - u * s + v * c], [0, 0, Math.min(3.47, wide - .36) + .16, siteDepth]); for (const q of all) assert.ok(!r.some(p => inside(q, ...p)) && !q.some(p => inside(r, ...p)), `stall ${id}, and what's at ${q[0].map(v => v.toFixed(1))}`); }
  const path = [[-48.4, -183.7], [-42, -184.9], [-26, -185.5], [-12, -186.1], [0, -186.2], [3.8, -185.4]]; for (const r of all) for (const p of r) assert.ok(toLine(path, ...p) > 1.6, `${p}`); assert.ok(LIONS_ROOF.every(p => all.every(r => toLine([...r, r[0]], ...p) > 20))); });

test("you can walk up to the tables, and in under it from the side to the barbecue and the bins", () => {
  const room = (x, z) => Math.min(...SOLID.map(r => inside(r, x, z) ? 0 : toLine([...r, r[0]], x, z)));
  for (const [n, l] of Object.entries({ "along the front": [[-5, 5.2], [.5, 4.6], [1.2, 4.4], [4, 5]], "up to the blue cloth": [[.4, 4.8], [.2, 3.55]], "in from the west side": [[-4, 1.2], [-1.9, 1.35], [-.85, 1.3]], "round the back": [[-4, 1.2], [-2.4, -.6], [-2.1, -3.6], [.3, -3.9], [.95, -4.3]] })) for (const p of along(l.map(q => L.at(...q)), .1)) assert.ok(room(...p) > .36, `${n}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}`);
  for (const [a, b] of [[.25, -.5], [.3, 2.7], [-1.28, 2.9], [-1.47, 0], [1.88, -4.77]]) assert.equal(room(...L.at(a, b)), 0); for (const p of L.CREW) assert.equal(room(...L.at(p.a, p.b)), 0); });

test("market day puts it up and packs it away with the rest, and won't while you're standing in it", () => {
  const shapes = [], handles = [], collision = { depth: () => 0, worldBox: (...q) => { const s = { q }; shapes.push(s); return s; } }, model = { groundAt: LANDS.High, addParts: parts => { const h = { parts, gone: false, moved: 0, remove() { this.gone = true; }, setMatrix(i, m) { assert.ok(i < parts.length && m.length === 16 && m.every(Number.isFinite)); this.moved++; } }; handles.push(h); return h; } };
  class Color { constructor(h) { this.h = h; } setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; } toArray() { this.setHex(this.h); return [this.r, this.g, this.b]; } } class BoxGeometry { constructor() { const v = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(p => p.map(n => n / 2)); this.attributes = { position: { getX: i => v[i][0], getY: i => v[i][1], getZ: i => v[i][2] } }; this.index = { array: [0, 1, 2, 0, 2, 3] }; } dispose() {} }
  const M = createGladeMarket({ ...THREE, Color, BoxGeometry }, collision, gladeWalkingRoute); M.install(model); assert.equal(shapes.length, 64 - BESIDE.length + L.SOLID.length + THEIRS.length); assert.ok(shapes.every(s => s.hidden));
  const where = (a, b) => { const [x, z] = L.at(a, b); return { x, z }; }; for (const [a, b] of [[.25, 0], [0, 2.7], [-2.35, 3.7]]) assert.equal(M.setEnabled(model, true, where(a, b)), false, `${a}, ${b}`); assert.equal(handles.length, 0);
  assert.equal(M.setEnabled(model, true, where(0, 5.2)), true); assert.equal(handles.length, 3); const [ian] = handles.splice(0, 1); assert.ok(ian.parts.length > 8, "and Ian (test-inverloch-ian.mjs)"); assert.ok(handles[0].parts.length >= 3 && handles[1].parts.length === L.MOVES.length); assert.ok(shapes.every(s => !s.hidden));
  M.frame(1000, where(0, 200)); assert.equal(handles[1].moved, 0, "nothing's worked out from far off"); M.frame(1040, where(0, 6)); M.frame(1050, where(0, 6)); assert.equal(handles[1].moved, L.MOVES.length, "30 times a second at most"); M.frame(1080, null);
  assert.equal(M.setEnabled(model, false, where(0, 5.2)), true); assert.ok(ian.gone && handles.every(h => h.gone) && shapes.every(s => s.hidden)); M.frame(2000, where(0, 6)); assert.equal(handles[1].moved, L.MOVES.length); });

test("the arms only turn, and the one out the front waves when you come up", () => {
  const { frame } = MADE[0], wave = L.MOVES.findIndex(i => L.CREW[i].move === "wave"), hand = m => [0, 1, 2].map(k => m[k] * -.03 + m[k + 4] * -.5 + m[k + 8] * .03 + m[k + 12]); for (let t = 0; t < 40; t += .37) for (const h of [0, .4, 1]) for (const m of frame(t, h)) { const c = [0, 4, 8].map(o => m.slice(o, o + 3)), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) assert.ok(Math.abs(dot(c[i], c[j]) - (i === j)) < 1e-6, "it's stretched"); }
  const down = frame(3, 0)[wave], up = frame(3, 1)[wave]; assert.ok(hand(down)[1] < down[13] - .4); assert.ok(hand(up)[1] > up[13] + .25); });

test("nobody's named, nobody else's name is on it, and New to check says how to see it", () => {
  const says = [...SRC.matchAll(/(["'`])((?:(?!\1).)*)\1/g)].map(q => q[2]).join(" "); assert.match(says, /LIONS CLUB/); assert.doesNotMatch(says, /wonthaggi|recycl|altegra|isuzu|www|\.com|\d{4} ?\d{3}/i); assert.equal(L.CREW.length, 8); assert.ok(L.CREW.every(p => !("name" in p)));
  const got = [...app.slice(app.indexOf("const INV_NEW = [")).matchAll(/\["The Lions' (?:stall on market day|volunteers)[^"]*", "([^"]*)", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/g)]; assert.equal(got.length, 2); for (const q of got) { assert.match(q[1], /Market Day button/); const [x, z, yaw] = q.slice(2).map(num), d = [-Math.sin(yaw), -Math.cos(yaw)]; assert.ok(along([[x, z], [x + d[0] * 9, z + d[1] * 9]], .1).some(p => SOLID.some(r => inside(r, ...p)))); assert.ok(SOLID.every(r => !inside(r, x, z) && toLine([...r, r[0]], x, z) > .6)); }
  assert.ok(app.includes("frame: (now, pos) => MK.frame?.(now, pos)") && app.includes("frame?.(now, F.pos);") && app.includes("{ small: BS_PASSIVE });")); });
