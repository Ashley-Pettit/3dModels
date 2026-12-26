// The ibis and the brush turkey you can be in Moorooka, and the ibises, brush turkeys, koalas and echidnas about it (town3d/moorooka-animals.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as A from "../town3d/moorooka-animals.mjs";
import { Body, today } from "../town3d/inverloch-animals.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/moorooka-animals.mjs"), town = JSON.parse(read("town3d/moorooka/town.json"));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), KMH = 3.6, flat = { floor: () => 0, wet: () => false }, UP = { way: 0, push: 1 }, NONE = { way: null, push: 0 };
const run = (K, a, I, W, secs, each) => { const did = []; for (let i = 0; i < Math.round(secs * 60); i++) { const t = i / 60; for (const e of K.move(a, typeof I === "function" ? I(t) : I, W, 1 / 60)) did.push([t, e]); each?.(t); } return did; };
const int16 = k => { const b = Buffer.from(town[k], "base64"); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, TREES = int16("trees"), WALLS = int16("buildings");
const { ibis, turkey } = A.BE;

// ---- how the two you can be get about
test("the ibis walks, runs, takes off with Flap, glides a good way and lands by itself", () => {
  let a = ibis.make(0, 0, 0); run(ibis, a, { way: 0, push: .5 }, flat, 3); assert.ok(a.s === "ground" && a.z > 2 && a.z < 6, `${a.z} m on foot`); run(ibis, a, UP, flat, 3); assert.ok(a.v > 3.5 && a.v < 5, `${a.v} m/s flat out`);
  a = ibis.make(0, 0, 0); run(ibis, a, { ...UP, jump: true }, flat, 3); assert.ok(a.s === "air" && a.y > 11, `${a.y} m up`); const y = a.y; let down = 0; run(ibis, a, UP, flat, 60, t => { if (a.s === "air") down = t; }); assert.ok(a.s === "ground" && a.y === 0 && down > 7, `it glided for ${down} s from ${y} m`); });

test("the brush turkey runs, gets up to a roof and not to the clouds, and comes down quickly", () => {
  let a = turkey.make(0, 0, 0); run(turkey, a, UP, flat, 3); assert.ok(a.s === "ground" && a.v * KMH > 24 && a.v * KMH < 32, `${a.v * KMH} km/h on foot`); assert.ok(a.v > 1.4 * 4.2, "faster than the ibis can run");
  a = turkey.make(0, 0, 0); let top = 0; run(turkey, a, { ...UP, jump: true }, flat, 12, () => { top = Math.max(top, a.y); }); assert.ok(top > 8 && top < 15, `${top} m at the most`); let down = 0; run(turkey, a, UP, flat, 30, t => { if (a.s === "air") down = t; }); assert.ok(a.s === "ground" && down < 7, `down in ${down} s`);
  const roof = { ...flat, floor: (x, z) => z > 25 && z < 40 ? 5 : 0 }; a = turkey.make(0, 0, 0); run(turkey, a, t => ({ ...UP, jump: t < 2.2 }), roof, 4.6, () => {}); assert.ok(a.y > 4.5 || a.z > 25, `up on a roof: ${a.y}, ${a.z}`); });

test("Dig rakes the ground out behind it, one foot and then the other, and it stands still for it. In the air it's Dive", () => {
  const a = turkey.make(0, 0, 0), b = new Body(turkey.shape(), turkey.bones), D = turkey.bits(), feet = new Set(); run(turkey, a, UP, flat, 1); const did = run(turkey, a, { ...UP, dive: true }, flat, 6, () => { turkey.pose(b, a); if (a.dig > .9) feet.add(Math.floor(a.rake / Math.PI / 4) % 2); }), digs = did.filter(d => d[1] === "dig"); assert.ok(digs.length >= 8 && digs.length <= 16, `${digs.length} rakes in 6 s`); assert.equal(feet.size, 2, "both feet"); assert.ok(a.v < .1, "standing still");
  let far = 0, high = 0; turkey.fling(D, a, "dig"); for (let i = 0; i < 90; i++) { D.step(a, 1 / 60); for (let j = 0; j < D.P.length; j += 12) { const y = D.P[j + 1]; if (!y) continue; high = Math.max(high, y); far = Math.min(far, D.P[j] * Math.sin(a.h) + D.P[j + 2] * Math.cos(a.h)); } } assert.ok(far < -.5 && far > -3, `thrown ${-far} m behind it`); assert.ok(high > .1 && high < .8); assert.equal(D.step(a, 1 / 60), false, "and it's gone once it's landed");
  const c = turkey.make(0, 0, 0); run(turkey, c, { ...UP, jump: true }, flat, 2.5); const y = c.y; run(turkey, c, { ...UP, dive: true }, flat, .8); assert.ok(c.y < y - 1, "Dive in the air"); });

test("it can stand on its own mound, which is a heap 60 cm high beside where it lives", () => {
  const [x, z, r, h] = A.MOUND, a = turkey.make(x, z, 0); run(turkey, a, NONE, flat, 1); assert.ok(Math.abs(a.y - h) < .03, `${a.y} m up on it`); assert.equal(A.heap(x + r + .1, z), 0); const p = A.mound(() => 7), T = Array.from(p.positions); assert.ok(T.length / 9 < 200, "light"); assert.equal(p.matrix[13], 7);
  let top = -9, wide = 0; for (let i = 0; i < T.length; i += 3) { top = Math.max(top, T[i + 1]); wide = Math.max(wide, Math.hypot(T[i], T[i + 2])); } assert.ok(top > h - .06 && top < h + .12, `${top} m high`); assert.ok(wide < r * 1.12); assert.deepEqual(fights([{ positions: p.positions, colors: p.colors }]), [], "nothing on it flickers"); });

// ---- what they look like
test("each is one light thing to draw: no pictures, stood on the ground, the right size, with nothing in the same place twice", () => {
  const size = { ibis: [.55, 1.25], turkey: [.55, 1.0], echidna: [.38, .56] };
  for (const [name, shape, bones, pose, most, state] of [["ibis", ibis.shape(), ibis.bones, ibis.pose, 1300, ibis.make(0, 0, 0)], ["turkey", turkey.shape(), turkey.bones, turkey.pose, 1500, turkey.make(0, 0, 0)], ["echidna", A.HERD.echidnas.shape(), A.HERD.echidnas.bones, A.HERD.echidnas.pose, 1200, { t: 0, step: 0, stride: 0, graze: 0, look: 0, close: 9 }]]) {
    const b = new Body(shape, bones); pose(b, state); b.bend(); const p = b.part(1); assert.ok(p.live, "Moorooka's model hands it back its mesh by this"); assert.ok(p.indices.length / 3 < most, `${name}: ${p.indices.length / 3} triangles`); assert.ok([...p.positions, ...p.normals, ...p.colors].every(Number.isFinite), name);
    const at = [0, 1, 2].map(c => { let lo = 9, hi = -9; for (let i = c; i < p.positions.length; i += 3) { lo = Math.min(lo, p.positions[i]); hi = Math.max(hi, p.positions[i]); } return [lo, hi]; }), long = Math.max(...at.map(q => q[1] - q[0])); assert.ok(long > size[name][0] && long < size[name][1], `${name}: ${long} m`); assert.ok(Math.abs(at[1][0]) < .02, `${name} stands ${at[1][0]} m off the ground`);
    const loose = k => { const o = new Float32Array(p.indices.length * 3); p.indices.forEach((q, i) => { for (let c = 0; c < 3; c++) o[i * 3 + c] = k[q * 3 + c]; }); return o; }; assert.deepEqual(fights([{ positions: loose(p.positions), colors: loose(p.colors) }]), [], name); }
  for (const K of [A.HERD.ibises, A.HERD.turkeys]) assert.ok(K.shape().I.length / 3 < 1050, `${K.kind}, one of those about: lighter than the one you can be`); });

test("a bird's heel bends back, its wings fold away and its feet are on the ground as it walks", () => {
  for (const [K, first] of [[ibis, 4], [turkey, 3]]) { const a = K.make(0, 0, 0), b = new Body(K.shape(), K.bones); let low = 9, wide = 0, back = 0, n = 0; run(K, a, { way: 0, push: .5 }, flat, 4, t => { if (t < 1) return; K.pose(b, a); b.bend(); for (const i of [first, first + 2]) { n++; back += b.at[i + 1][2] < b.at[i][2] + .12; } let y = 9; for (let j = 0; j < b.P.length; j += 3) { y = Math.min(y, b.P[j + 1]); wide = Math.max(wide, Math.abs(b.P[j])); } low = Math.min(low, y); assert.ok(y < .03, `${K.is}: ${y} m off the ground`); }); assert.ok(low > -.05, `${K.is}: ${low} m into the ground`); assert.ok(wide < .16, `${K.is}: ${wide} m wide with its wings folded`); assert.ok(back / n > .95); } });

// ---- the ones about
const roads = town.roads.filter(r => r[0] <= 3).map(r => ({ half: r[3] / 20, p: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
const off = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * k - x, az + dz * k - z); };
const street = (x, z) => { let best = 1e9; for (const { half, p } of roads) for (let i = 1; i < p.length; i++) best = Math.min(best, off(x, z, ...p[i - 1], ...p[i]) - half); return best; };
const wall = (x, z) => { let best = 1e9; for (let i = 0; i < WALLS.length; i += 7 + WALLS[i] * 2) for (let k = 0; k < WALLS[i]; k++) { const a = i + 7 + k * 2, b = i + 7 + (k + 1) % WALLS[i] * 2; best = Math.min(best, off(x, z, WALLS[a] / 10, WALLS[a + 1] / 10, WALLS[b] / 10, WALLS[b + 1] / 10)); } return best; };
const tree = (x, z) => { for (let i = 0; i + 2 < TREES.length; i += 3) if (TREES[i] / 4 === x && TREES[i + 1] / 4 === z) return { kind: TREES[i + 2] >> 8, tall: (TREES[i + 2] & 255) / 10 }; return null; };

test("a few of each, in other places tomorrow, the same ones for everyone, and one of each you can count on", () => {
  for (const [k, K] of Object.entries(A.HERD)) { const L = A.SPOTS[k], n = A.HOW_MANY[k], seen = new Set(); assert.ok(n >= 2 && n <= 6 && L.length > n, k); let same = 0; for (let d = 20000; d < 20060; d++) { const q = today(L, n, d, K.salt); assert.equal(new Set(q).size, n); assert.equal(q[0], L[0], "the first is always there"); q.forEach(v => seen.add(v)); same += q.every(v => today(L, n, d + 1, K.salt).includes(v)); } assert.equal(seen.size, L.length, `${k}: all of them get a day`); assert.ok(same < 16, `${k}: the same two days running ${same} times in 60`); }
  assert.equal(new Set(Object.values(A.HERD).map(K => K.salt)).size, 4, "shuffled apart from one another"); });

test("wherever they go they're off the streets and out of the houses, and each koala's gum is one the town has", () => {
  for (const k of ["ibises", "turkeys"]) for (const [x, z, r, keep] of A.SPOTS[k]) { assert.ok(keep > r + 4, `${k} ${x}, ${z}: room to get away from you`); assert.ok(street(x, z) > keep - 1, `${k} ${x}, ${z}: ${street(x, z).toFixed(1)} m from a street, and it can go ${keep} m`); assert.ok(wall(x, z) > r, `${k} ${x}, ${z}: ${wall(x, z).toFixed(1)} m from a wall`); }
  for (const [x, z, r] of A.SPOTS.echidnas) { assert.ok(street(x, z) > r + 8); assert.ok(wall(x, z) > r); }
  for (const [x, z, tx, tz] of A.SPOTS.koalas) { const t = tree(x, z); assert.ok(t && t.kind === 0 && t.tall >= 10, `a gum at ${x}, ${z}`); assert.ok(street(x, z) > 7 && wall(tx, tz) > 1 && street(tx, tz) > 1, "with somewhere to stand and look"); assert.ok(Math.hypot(tx - x, tz - z) > 6 && Math.hypot(tx - x, tz - z) < 12); } });

// a town to stand them in: level, the gums where the koalas go drawn as Moorooka's model draws them (no names), and a list of what's been drawn
const world = () => { const at = { x: 1e5, y: 5, z: 1e5 }, drawn = [], M = []; for (const [x, z] of A.SPOTS.koalas) M.push(10, 0, 0, 0, 0, 12, 0, 0, 0, 0, 10, 0, x, 3, z, 1); const meshes = [144, 84].map(count => ({ isInstancedMesh: true, name: "", geometry: { attributes: { position: { count } } }, count: count === 144 ? M.length / 16 : 0, instanceMatrix: { array: new Float32Array(M) } }));
  globalThis.anScene = { children: [{ name: "trees", traverse: f => meshes.forEach(f) }] };
  const m = { getCamera: () => at, groundAt: () => 3, waterLevel: () => .5, solidAt: () => false, addParts: L => { const q = { L, on: L[0].matrix.some(v => v), gone: false }; drawn.push(q); return { setMatrix: (i, k) => { q.on = Array.from(k).some(v => v); q.at = k; }, remove: () => { q.gone = true; } }; } }; return { T: { footY: () => 3 }, m, at, drawn }; };
const clock = (() => { let t = 0; const real = performance.now.bind(performance); return { use(f) { t = real(); performance.now = () => t; try { return f(ms => { t += ms; }); } finally { performance.now = real; delete globalThis.anScene; } } }; })();

test("only the ones near you are drawn, a koala's on its gum, and it's all put away with the town", () => clock.use(step => {
  const W = world(), P = A.install(W.T, W.m, { day: 20450 }), all = Object.values(A.HOW_MANY).reduce((a, b) => a + b); assert.equal(P.all.length, all); assert.equal(W.drawn.length, all + 1, "those and the mound"); for (let i = 0; i < 700; i++) { step(17); P.frame(); } assert.equal(W.drawn.filter(q => q.on).length, 1, "nobody near: only the mound");
  const k = P.all.find(q => q.kind === "koala"), [x, z, tx, tz] = A.SPOTS.koalas[0]; Object.assign(W.at, { x: tx, y: 4.7, z: tz }); for (let i = 0; i < 60; i++) { step(17); P.frame(); } assert.ok(k.on && !k.gone); assert.ok(k.A.y > 5.5 && k.A.y < 8, `${k.A.y - 3} m up a 12 m gum: under its leaves`); assert.ok(Math.hypot(k.A.x - x, k.A.z - z) < .45, "against the trunk"); assert.ok(Math.sin(k.A.h) * (tx - x) + Math.cos(k.A.h) * (tz - z) > 0, "on the side people see"); P.dispose(); assert.ok(W.drawn.every(q => q.gone)); }));

test("walk up to a brush turkey and it runs for it, round nothing solid. An ibis flies. Neither goes far", () => clock.use(step => {
  for (const [k, kind] of [["turkeys", "turkey"], ["ibises", "ibis"]]) { const W = world(), spot = A.SPOTS[k][0]; W.m.solidAt = (x, z) => x > spot[0] + 4; const P = A.install(W.T, W.m, { day: 20450, spots: { [k]: [spot] }, count: { [k]: 1 } }), q = P.all[0], a = q.A; assert.equal(q.kind, kind); let moved = 0, air = 0, fast = 0, east = -1e9, far = 0;
    for (let n = 0; n < 14; n++) { const from = [a.x, a.z]; Object.assign(W.at, { x: a.x - 1.5, y: 4.7, z: a.z + .5 }); for (let i = 0; i < 420; i++) { step(17); P.frame(); air += a.s === "air"; fast = Math.max(fast, a.v); east = Math.max(east, a.s === "ground" ? a.x : -1e9); if (a.s === "ground") far = Math.max(far, Math.hypot(a.x - spot[0], a.z - spot[1])); } moved += Math.hypot(a.x - from[0], a.z - from[1]) > 3; }
    assert.ok(moved >= 8, `${kind}: off ${moved} times in 14`); if (kind === "turkey") { assert.equal(air, 0, "on foot"); assert.ok(fast > 5, `${fast} m/s`); } else assert.ok(air > 100); assert.ok(east < spot[0] + 4.6, `${kind}: not into what's solid`); assert.ok(far < spot[3] + 1, `${kind}: came down ${far} m from where it lives`); P.dispose(); } }));

// ---- the others in town, and the app
test("somebody else's ibis and brush turkey walk and flap on your screen, from where they say they are", () => {
  for (const k of ["ibis", "turkey"]) { const L = A.other(k); assert.ok(L.creature.tall > .8); let now = 1000, wide = 0; for (let i = 0; i < 60; i++) { now += 34; const M = L.creature.at({ x: i * .4, y: 9, z: 0, h: Math.PI / 2, p: 0, r: 0 }, { floor: () => 0, level: () => 0 }, now); assert.ok(Array.from(M).every(Number.isFinite)); for (let j = 0; j < L[0].positions.length; j += 3) wide = Math.max(wide, Math.abs(L[0].positions[j])); } assert.ok(wide > .3, `${k}: ${wide} m out to a wing tip`); } });

test("the model hands each its mesh, and its own lists are what's drawn", () => {
  const model = read("town3d/moorooka/moorooka-model.js"); assert.equal(model.split("s.live&&s.onMesh&&s.onMesh(h),e.add(...anMooBlocks(h,this.hf))").length, 2, "tools/moorooka/live_part_model.py");
  const b = new Body(ibis.shape(), ibis.bones), p = b.part(1), mesh = { geometry: { userData: {}, attributes: Object.fromEntries(["position", "normal"].map(k => [k, { array: new Float32Array(p[k + "s"]), setUsage() {}, needsUpdate: false }])), boundingSphere: { center: { set() {} } }, computeBoundingSphere() {} } }; p.onMesh(mesh); assert.equal(mesh.geometry.attributes.position.array, b.P); assert.equal(mesh.geometry.attributes.normal.array, b.N); assert.ok(mesh.geometry.userData.keepArrays); });

const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
test("the app has them where they live, with their keys, for the others to see, and nothing that listens or fetches", () => {
  const list = new Function("return " + cut("const MOO_ANIMALS = [", "  // (what potters about").replace("const MOO_ANIMALS = ", ""))(); assert.deepEqual(list.map(q => q.k), ["ibis", "turkey"]); assert.ok(app.includes("animals: MOO_ANIMALS }"));
  for (const q of list) { const K = A.BE[q.k], S = q.stand, d = Math.hypot(S.x - q.x, S.z - q.z); assert.ok(d < K.near, `${q.name}: close enough for its button (${d} m)`); assert.ok(Math.abs(wrap(S.yaw - Math.atan2(S.x - q.x, S.z - q.z))) < .06, `${q.name}: facing it`); assert.ok(/^[A-Z][^:]*: the /.test(q.name)); assert.ok(street(q.x, q.z) > 8 && wall(q.x, q.z) > 2.5);
    assert.ok(cut("const RIDEK = new Set([", "]);").includes(`"${q.k}"`)); assert.ok(app.includes(`KEYS.${q.k} = `) && app.includes(`KEYS_FEW.${q.k} = `)); assert.ok(cut("const KEYS_TITLE = {", "};").includes(`${q.k}: "`)); assert.ok(cut("toast({ roo: touch", "}[an.k]").includes(`${q.k}: touch ?`)); }
  assert.ok(Math.hypot(list[1].x - A.MOUND[0], list[1].z - A.MOUND[1]) < 4, "the brush turkey's by its mound"); assert.ok(app.includes('import(new URL("moorooka-animals.mjs?v=')); assert.ok(!/addEventListener|fetch\(|setInterval|setTimeout|createElement|document\.|window\.|ShaderMaterial|TextureLoader|new Image/.test(src));
  const news = cut("  const MOO_NEW = [", "\n  ];"); for (const w of ["Be the bin chicken", "Be the brush turkey", "A koala up a gum", "An echidna in the forest"]) assert.ok(news.includes(`["${w}", `), w); });
