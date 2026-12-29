// The people, towels, umbrellas and moving flags on Inverloch's surf beach (town3d/inverloch-beach-day.mjs), and the club's buggy that's down there with them
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import * as D from "../town3d/inverloch-beach-day.mjs?v=2";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url)), app = read("app.html").toString(), model = read("town3d/inverloch-model-v78-13cee243.js").toString();
// height.png, unpacked, as in test-inverloch-surf-beach.mjs: the model stands everything half as high again
const png = read("town3d/height.png"), wide = png.readUInt32BE(16), deep = png.readUInt32BE(20), step = png[25] === 2 ? 3 : 4, data = []; for (let at = 8; at < png.length;) { const n = png.readUInt32BE(at); if (png.toString("latin1", at + 4, at + 8) === "IDAT") data.push(png.subarray(at + 8, at + 8 + n)); at += 12 + n; }
const raw = inflateSync(Buffer.concat(data)), row = wide * step, px = Buffer.alloc(row * deep);
for (let j = 0; j < deep; j++) { const f = raw[j * (row + 1)]; for (let i = 0; i < row; i++) { const a = i >= step ? px[j * row + i - step] : 0, b = j ? px[(j - 1) * row + i] : 0, c = i >= step && j ? px[(j - 1) * row + i - step] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[j * row + i] = raw[j * (row + 1) + 1 + i] + [0, a, b, a + b >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]; } }
const W = 8010.62, H = 6882.53, high = (i, j) => (px[j * row + i * step] << 8 | px[j * row + i * step + 1]) / 500 - 20;
const ground = (x, z) => { const u = (x + W / 2) / W * wide - .5, v = (z + H / 2) / H * deep - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return 1.5 * ((high(i, j) * (1 - a) + high(i + 1, j) * a) * (1 - b) + (high(i, j + 1) * (1 - a) + high(i + 1, j + 1) * a) * b); };
const BUILT = [false, true].map(small => D.build(ground, small)), loose = q => { const out = { positions: [], colors: [] }; for (const i of q.indices) for (const k of ["positions", "colors"]) out[k].push(q[k][i * 3], q[k][i * 3 + 1], q[k][i * 3 + 2]); return out; };

test("sound shapes, and light enough: a phone gets the lighter ones", () => { const size = BUILT.map(b => [b.low, b.tall, b.dim].reduce((n, q) => n + q.indices.length / 3, 0)); assert.ok(size[0] < 48000 && size[1] < 29000, `${size}`);
  for (const b of BUILT) for (const q of Object.values(b)) { const n = q.positions.length; assert.ok(n && q.normals.length === n && q.colors.length === n); assert.ok([q.positions, q.normals, q.colors].every(a => a.every(Number.isFinite))); assert.ok(q.indices.every(i => i < n / 3));
    for (let i = 0; i < n; i += 3) assert.ok(Math.abs(Math.hypot(q.normals[i], q.normals[i + 1], q.normals[i + 2]) - 1) < 1e-3); } });

test("everybody's on dry sand, nothing's floating over it or buried in it", () => { for (const l of [...D.LOTS, ...D.FLAGS.map(([x, z]) => ({ x, z })), { x: D.BUGGY[0], z: D.BUGGY[1] }]) assert.ok(ground(l.x, l.z) > .95, `${ground(l.x, l.z).toFixed(2)} at ${l.x}, ${l.z}: the tide's top is .65`);
  for (const b of BUILT) { const P = b.low.positions; let over = 0; for (let i = 0; i < P.length; i += 3) { const y = P[i + 1] - ground(P[i], P[i + 2]); assert.ok(y > -.4 && y < 2, `${y.toFixed(2)} at ${P[i].toFixed(1)}, ${P[i + 2].toFixed(1)}`); if (y < .03) over++; } assert.ok(over > 500); for (let i = 0, Q = b.dim.positions; i < Q.length; i += 3) assert.ok(Math.abs(Q[i + 1] - ground(Q[i], Q[i + 2]) - .013) < 1e-3); } });

test("the lots are apart, off the way down to the water, and clear of the rescue boat and the teepee", () => { const all = [...D.LOTS, ...D.FLAGS.map(([x, z]) => ({ x, z, r: 1 })), { x: -2483.6, z: 1106.2, r: 2.4 }, { x: -2581.3, z: 1104.7, r: 4 }];
  all.forEach((a, i) => all.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r, `${a.x}, ${a.z} and ${b.x}, ${b.z}`))); for (const l of [...D.LOTS, { x: D.BUGGY[0], z: D.BUGGY[1], r: 2.3 }]) assert.ok(l.x - l.r > D.LANE[1] || l.x + l.r < D.LANE[0], `${l.x} is in the way down`);
  // (nothing reaches out of its lot: what's in it is what `near` keeps the model's people out of)
  for (const b of BUILT) for (const q of [b.low, b.tall]) for (let i = 0; i < q.positions.length; i += 3) assert.ok(D.near(q.positions[i], q.positions[i + 2], .35), `${q.positions[i].toFixed(1)}, ${q.positions[i + 2].toFixed(1)}`); });

test("an arm or a leg is as long as it should be, whoever it's on and however they lie", () => { for (const [k, P] of Object.entries(D.POSES)) for (const i of [0, 1]) { const hip = [P.hips[0] + (i ? 1 : -1) * .078, P.hips[1], P.hips[2]], reach = (a, b) => Math.hypot(...a.map((v, j) => v - b[j])); assert.ok(reach(hip, P.feet[i]) < .87, `${k}: a leg ${reach(hip, P.feet[i]).toFixed(2)} m long`); assert.ok(reach([P.neck[0] + (i ? 1 : -1) * .15, P.neck[1], P.neck[2]], P.hands[i]) < .66, `${k}: an arm`); assert.ok(P.feet[i][1] > .03 && P.hands[i][1] > .02, `${k}: in the sand`); } });

test("nothing's in the same place as anything else", () => { for (const b of BUILT) assert.deepEqual(fights([loose(b.low), loose(b.tall)], { least: .002 }), []); });

test("the flags are red over yellow, held at the pole, and move only when somebody's near", () => {
  const cloth = D.flagCloth(), tops = [[0, 3, 0], [50, 3, 0]], at = i => cloth.positions.slice(i * 3, i * 3 + 3), one = cloth.positions.length / 3 / 2, before = (D.wave(cloth, tops, 1), cloth.positions.slice()); assert.ok(cloth.colors[1] < .1 && cloth.colors[(one - 1) * 3 + 1] > .5);
  for (let t = 0; t < 20; t += .37) { D.wave(cloth, tops, t); assert.ok(cloth.positions.every(Number.isFinite)); for (let i = 0; i < one; i++) { const [x, y, z] = at(i); assert.ok(Math.hypot(x, z) < D.CLOTH[0] * 1.05 && y < 3.12 && y > 1.8, `${x}, ${y}, ${z}`); } for (let j = 0; j < one; j += 13) assert.ok(Math.hypot(at(j)[0], at(j)[2]) < 1e-6, "off its pole"); for (let i = 0; i < cloth.normals.length; i += 3) assert.ok(Math.abs(Math.hypot(...cloth.normals.slice(i, i + 3)) - 1) < 1e-3); }
  D.wave(cloth, tops, 1.3); assert.ok(Math.max(...cloth.positions.map((v, i) => Math.abs(v - before[i]))) > .05);
  const added = [], attr = () => ({ setUsage() {}, needsUpdate: 0 }), mesh = () => { const a = { position: attr(), normal: attr() }; return { visible: true, geometry: { userData: {}, getAttribute: n => a[n] } }; }; let lit = false; const m = { groundAt: ground, insides: () => ({ renderer: { shadowMap: { enabled: lit } } }), addParts: ps => { assert.ok(ps.apart); for (const p of ps) { const d = mesh(); added.push(d); p.onMesh(d); } } };
  const day = D.installBeachDay({}, m, { small: true }), pos = day.meshes.cloth.geometry.getAttribute("position"), go = (x, y, z, t) => { let moved = false; for (let i = 0; i < 16; i++) moved = day.frame({ x, y, z }, t + i * 16) || moved; return moved; };
  assert.equal(added.length, 4); assert.ok(day.meshes.cloth.geometry.userData.keepArrays); assert.ok(go(-2440, 4, 1140, 1000) && pos.needsUpdate); assert.ok(day.meshes.low.visible && day.meshes.dim.visible); lit = true; go(-2440, 4, 1140, 3000); assert.ok(!day.meshes.dim.visible, "the town's own shadows are on");
  go(-2440, 4, 1000, 5000); assert.ok(!go(-2440, 4, 1000, 6000), "still from the car park"); assert.ok(day.meshes.cloth.visible && day.meshes.low.visible); go(-2000, 4, 700, 7000); assert.ok(!Object.values(day.meshes).some(d => d.visible)); });

test("the page and the model know about it", () => {
  assert.ok(model.includes("/*anOwnBeach1*/if(!globalThis.anOwnBeach){") && model.includes("&&!globalThis.anOwnBeach?.near(") && model.split("globalThis.anOwnBeach?.on(").length === 3); assert.match(app, /globalThis\.anOwnBeach = duneAsset\?\.day \|\| null;/); assert.match(app, /TOWN_ASKED = \[[^\]]*"anOwnBeach"/); assert.match(app, /installSurfBeach\(T, m, \{ small: BS_PASSIVE \}\)/); assert.match(app, /\|\| duneAsset\.day\.near\(x, z\)/);
  const b = app.match(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), unit: "bigbuggy"/); assert.deepEqual([+b[1], +b[2]], D.BUGGY); assert.ok(Math.cos(+b[3]) > .95, "facing the sea");
  for (const [x, z] of [[-2482.5, 1097.5], [-2436, 1127], [-2570, 1120]]) assert.ok(D.on(x, z)); for (const [x, z] of [[-200, -340], [-2436, 1050], [-2100, 1130]]) assert.ok(!D.on(x, z)); });

test("one in five of the town's ordinary people is left on this beach, the same ones from the numbers the model keeps, and nobody's left out anywhere else", () => { let n = 0, out = 0; for (let x = -2570; x < -2310; x += 1.31) for (let z = 1095; z < 1150; z += 1.17) { const o = D.fewer(x, z); n++; out += o; assert.equal(o, D.fewer(Math.fround(x), Math.fround(z))); }
  assert.ok(Math.abs(out / n - .8) < .01, `${out / n}`); for (let x = -480; x < 460; x += 7.31) for (let z = -720; z < 180; z += 6.17) assert.ok(!D.fewer(x, z)); assert.match(app, /duneAsset\.day\.near\(x, z\) \|\| duneAsset\.day\.fewer\(x, z\); \}/); });
