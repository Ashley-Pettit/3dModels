// town3d/join-parts.mjs: the plain pieces of a town joined into fewer, bigger ones. What you see mustn't change.
import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { joinParts, canJoin, bake, bare, smallThings, farThings, stillThings, FAR_OFF, LOW_OFF, ROAD_OFF, SKYLINE } from "../town3d/join-parts.mjs";

// a stand-in for the model: keeps what it's given, as the triangles you'd see
const model = () => { const live = new Set(); return { live, add(parts) { const g = { parts: parts.map(p => ({ ...p, matrix: Array.from(p.matrix || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) })), glow: [] }; live.add(g);
  return { setMatrix: (i, m) => { g.parts[i].matrix = Array.from(m); }, setEmissive: (i, ...a) => { g.glow[i] = a; }, remove: () => { live.delete(g); } }; } }; };
const seen = M => { const out = []; for (const g of M.live) for (const p of g.parts) { const n = (p.indices ? p.indices.length : p.positions.length / 3) * 3, pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n); bake(p, pos, nor, col);
  for (let k = 0; k < n; k += 9) out.push([...pos.subarray(k, k + 9), ...nor.subarray(k, k + 9), ...col.subarray(k, k + 9)].map(v => (Math.round(v * 100) / 100 + 0).toFixed(2)).join(" ")); } return out.sort(); };
const at = (x, y, z, turn = 0, s = 1) => { const c = Math.cos(turn), n = Math.sin(turn); return [c * s, 0, -n * s, 0, 0, s, 0, 0, n * s, 0, c * s, 0, x, y, z, 1]; };
const box = (w, h, d, more = {}) => { const v = []; for (const y of [0, h]) for (const [x, z] of [[0, 0], [w, 0], [w, d], [0, d]]) v.push(x, y, z); return { positions: new Float32Array(v), indices: [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 5, 1, 0, 4, 5, 1, 6, 2, 1, 5, 6, 2, 7, 3, 2, 6, 7, 3, 4, 0, 3, 7, 4], color: [.5, .25, 1], ...more }; };
const tri = (more = {}) => ({ positions: [0, 0, 0, 0, 0, 2, 3, 1, 0], colors: [1, 0, 0, 0, 1, 0, 0, 0, 1], color: [.5, .5, .5], roughness: .85, ...more });
const street = add => [add([box(4, 3, 6, { matrix: at(10, 1, 20, .4), styled: true }), tri({ matrix: at(12, 1, 22, -1, 2) })]), add([box(2, 2, 2, { matrix: at(30, 0, 40), roughness: .95 }), box(1, 1, 1, { matrix: at(31, 0, 44), map: {} })]), add([tri({ matrix: at(900, 0, 900) }), tri({ matrix: at(901, 0, 900), doubleSide: true })])];

test("joined up, the same triangles stand in the same places in the same colours", () => {
  const A = model(), B = model(), J = joinParts(p => B.add(p)); street(p => A.add(p)); street(p => J.add(p)); const s = J.finish();
  assert.deepEqual(seen(B), seen(A)); assert.equal(s.held, 5); assert.equal(s.passed, 1);  // (the one with a picture on it stays by itself)
  assert.equal(s.big, 3); assert.equal([...B.live].length, 4);
});

test("a mirrored piece still faces out", () => {
  const m = at(5, 0, 5); m[0] = -1; const A = model(), B = model(), J = joinParts(p => B.add(p)); const p = () => [tri({ matrix: m }), box(1, 2, 3, { matrix: m })]; A.add(p()); J.add(p()); J.finish(); const [g] = B.live, P = g.parts[0];
  assert.deepEqual(seen(B), seen(A)); for (let k = 0; k < P.positions.length; k += 9) { const q = P.positions, N = P.normals, u = [3, 4, 5].map((i, j) => q[k + i] - q[k + j]), v = [6, 7, 8].map((i, j) => q[k + i] - q[k + j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; assert.ok(n[0] * N[k] + n[1] * N[k + 1] + n[2] * N[k + 2] > 0, "corners and normals agree"); }
});

test("a piece moved, lit or taken out later leaves the big one, and lands where it would have", () => {
  for (const late of [false, true]) { const A = model(), B = model(), J = joinParts(p => B.add(p)), a = street(p => A.add(p)), b = street(p => J.add(p)); if (late) J.finish();
    for (const h of [a, b]) { h[0].setMatrix(1, at(50, 2, 60, 2, 1.5)); h[1].remove(); } if (!late) J.finish(); assert.deepEqual(seen(B), seen(A), late ? "after" : "before");
    for (const h of [a, b]) { h[0].setMatrix(1, at(-7, 0, 3, .3)); h[0].setMatrix(0, at(1, 1, 1)); h[2].remove(); } assert.deepEqual(seen(B), seen(A)); for (const h of [a, b]) h[0].remove(); assert.deepEqual(seen(B), []); assert.deepEqual(seen(A), []); }
});

test("told not to glow it stays joined; told to glow it stands alone", () => {
  const B = model(), J = joinParts(p => B.add(p)), h = J.add([tri(), box(1, 1, 1)]); J.finish(); h.setEmissive(0, 0, 0, 0, 1); h.setEmissive(0, 1, 1, 1, 0); assert.equal(J.stats.left, 0); h.setEmissive(0, 1, .5, 0, 2); assert.equal(J.stats.left, 1); assert.ok([...B.live].some(g => g.glow[0]?.[3] === 2));
});

test("what moves, shines, glows or has a picture is left alone", () => {
  for (const p of [{ map: {} }, { wetAsphalt: true }, { roadOverlay: true }, { onMesh() {} }, { emissive: [1, 1, 0] }, { metalness: .4 }, { matrix: at(0, -1e5, 0) }, { matrix: new Array(16).fill(0) }]) assert.ok(!canJoin(tri(p)), Object.keys(p)[0]);
  assert.ok(canJoin(tri())); assert.ok(canJoin(tri({ emissive: [0, 0, 0] }))); const B = model(), J = joinParts(p => B.add(p)), list = [tri()]; list.apart = true; J.add(list); assert.equal(J.stats.held, 0); assert.equal(B.live.size, 1);
});

test("what's too small to see is hidden, and comes back as you near it; what moves is left alone", () => {
  const mesh = (w, h, x, y, z, more = {}) => ({ isMesh: true, visible: true, userData: {}, matrix: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1] }, geometry: { boundingBox: { min: { x: -w / 2, y: 0, z: -w / 2 }, max: { x: w / 2, y: h, z: w / 2 } } }, ...more });
  const fence = mesh(4, 1, 0, 0, -900), house = mesh(12, 4, 0, 0, -900), lawn = mesh(20, .02, 0, 0, -500), mine = mesh(4, 1, 0, 0, -900, { visible: false }), cart = mesh(2, 1, 0, 0, -900), parked = mesh(2, 1, 0, -1e5, 0);
  const inside = { camera: { position: { x: 0, y: 2.2, z: 0 }, fov: 60 }, renderer: { domElement: { height: 1200 } }, scene: { children: [{ name: "guest", children: [fence, house, lawn, mine, cart, parked] }, { name: "trees", children: [mesh(1, .1, 0, 0, -900)] }] } }, model = { insides: () => inside };
  const trim = { name: "parked-car-near-trim", castShadow: true }, body = { name: "parked-car-near-body", castShadow: true }, sign = mesh(2, 1, 0, 0, -20, { castShadow: true, material: { map: {} } }); sign.geometry.attributes = { position: { count: 6 } };
  inside.scene.children.push({ name: "life", children: [trim, body] }); inside.scene.children[0].children.push(sign); assert.equal(smallThings(model), 3); assert.deepEqual([trim, body, sign].map(o => o.castShadow), [false, true, false]); assert.deepEqual([fence, house, lawn, mine, cart, parked].map(o => o.visible), [false, true, false, false, false, true]); assert.ok(inside.scene.children[1].children[0].visible, "the model's own things aren't touched");
  cart.matrix.elements[14] = -5; smallThings(model); assert.ok(cart.visible); cart.matrix.elements[14] = -2000; smallThings(model); assert.ok(cart.visible, "it has moved: never hidden again");
  inside.camera.position.y = 260; smallThings(model); assert.ok(lawn.visible, "from the air the lawn is there"); inside.camera.position.y = 2.2; inside.camera.position.z = -600; smallThings(model); assert.ok(fence.visible && !mine.visible, "nearer, the fence is back; what something else hid stays hidden");
});

test("what's put away while it's too small to see stays away: seven animals were drawn at 0, 0 from everywhere", () => { const at = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -900, 1], roo = { isMesh: true, visible: true, userData: {}, matrix: { elements: at }, geometry: { boundingBox: { min: { x: -.5, y: 0, z: -.5 }, max: { x: .5, y: 1, z: .5 } } } };
  const m = { insides: () => ({ camera: { position: { x: 0, y: 2, z: 0 }, fov: 60 }, renderer: { domElement: { height: 1200 } }, scene: { children: [{ name: "guest", children: [roo] }] } }) }; assert.equal(smallThings(m), 1); assert.equal(roo.visible, false); at.fill(0); smallThings(m); assert.equal(roo.visible, false); at[0] = at[5] = at[10] = 1; roo.visible = true; smallThings(m); assert.ok(roo.visible, "out again: the model shows it, and it's left alone"); });

test("what never moves isn't worked out again each frame, what does still is, and more in a group is settled too", () => {
  const thing = (name, ...children) => ({ name, children, matrixAutoUpdate: true, done: 0, updateMatrixWorld() { this.done++; }, traverse(f) { f(this); for (const c of this.children) c.traverse(f); } });
  const roo = thing(""), guest = thing("guest", roo), house = thing(""), town = thing("buildings", house), folk = thing("life", thing("")), ground = thing("", thing("terrain"), thing("roads")), other = thing("", thing("sun")), scene = thing("", guest, town, folk, ground, other), m = { insides: () => ({ scene }) };
  assert.equal(stillThings(m), 7); assert.deepEqual([scene, guest, roo, town, house, folk, ground, ground.children[1], other].map(o => o.matrixAutoUpdate), [false, false, true, false, false, true, false, false, true]); assert.equal(town.done, 1, "worked out once more first"); assert.equal(stillThings(m), 0); assert.equal(town.done, 1);
  town.children.push(thing("")); assert.equal(stillThings(m), 1); scene.children.push(thing("guest")); assert.equal(stillThings(m), 1); assert.equal(stillThings({}), 0); });

test("no shadow falls on a bare house, and a styled one, a fence and the ground keep theirs", () => {
  const house = more => box(9, 2.6, 12, more), louvres = Array.from({ length: 60 }, (_, i) => box(1, .1, .1, { matrix: at(i, 1, 0) }));
  assert.ok(bare([house()])); assert.ok(bare([house({ matrix: at(5, 9, 5, 1) })])); assert.ok(!bare([house({ styled: true })])); assert.ok(!bare([house({ map: {} })])); assert.ok(!bare([house({ onGround: true })]));
  assert.ok(!bare([box(9, 1.2, 12)]), "a low wall"); assert.ok(!bare([house(), ...louvres]), "plenty of detail");
  const B = model(), J = joinParts(p => B.add(p)); J.add([house(), box(9, .02, 3, { onGround: true })]); J.add([house({ styled: true })]); J.finish();
  assert.deepEqual([...B.live].flatMap(g => g.parts).map(p => !!p.noShade).sort(), [false, false, true]);
});

test("on foot nothing built is drawn past a limit; from the air, in a car or up high it all is, and what moves or isn't built is left alone", () => {
  const mesh = (x, z, r = 30, more = {}) => ({ isMesh: true, visible: true, children: [], layers: { mask: 1 }, parent: {}, matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, z, 1] }, geometry: { boundingSphere: { center: { x: 0, y: 0, z: 0 }, radius: r } }, ...more });
  const near = mesh(0, -900), edge = mesh(0, -1040), far = mesh(0, -1200), whole = mesh(0, -2000, 1500), cart = mesh(0, -1500), many = mesh(0, -3000, 30, { isInstancedMesh: true }), tower = mesh(0, -3000), house = mesh(0, -3000), street = mesh(-4000, 0), unmade = mesh(0, -3000, 30, { geometry: {} }), hid = mesh(0, -3000, 30, { layers: { mask: 0 } });
  const g = (name, ...children) => ({ name, children }), scene = { children: [g("guest", near, edge, far, whole, cart, many, unmade, hid), g("buildings", { children: [house] }), g("roads", street), g("landmarks", tower)] }, camera = { position: { x: 0, y: 2, z: 0 } }, m = { insides: () => ({ scene, camera }), groundAt: () => 0 }, seen = () => [near, edge, far, whole, cart, many, house, street, tower, unmade].map(o => o.layers.mask);
  assert.equal(farThings(m, 1000), 4); assert.deepEqual(seen(), [1, 1, 0, 1, 0, 1, 0, 0, 1, 1]); assert.ok([far, house].every(o => o.visible), "`visible` is somebody else's");
  cart.matrixWorld.elements[14] = -1400; farThings(m, 1000); assert.equal(cart.layers.mask, 1, "it moved: back, for good"); cart.matrixWorld.elements[14] = -2500; farThings(m, 1000); assert.equal(cart.layers.mask, 1);
  camera.position.z = -210; farThings(m, 1000); assert.equal(far.layers.mask, 1, "nearer, it's back"); camera.position.z = -150; farThings(m, 1000); assert.equal(far.layers.mask, 1, "and doesn't come and go at the edge"); camera.position.z = 0; assert.equal(farThings(m, 1000), 3);
  camera.position.y = 40; assert.equal(farThings(m, 1000), 0); assert.ok(seen().every(v => v === 1)); camera.position.y = 2; farThings(m, 1000); assert.equal(farThings(m, 0), 0, "in a car, flying, in Sky view"); assert.ok(seen().every(v => v === 1)); assert.equal(hid.layers.mask, 0, "what something else hid stays hidden");
  { const [a, b] = SKYLINE[0], resort = mesh(a, b), shed = mesh(a + 400, b), S = { children: [g("guest", resort, shed)] }, C = { position: { x: a + 2000, y: 2, z: b } }, M = { insides: () => ({ scene: S, camera: C }), groundAt: () => 0 }; farThings(M, 1000); assert.deepEqual([resort, shed].map(o => o.layers.mask), [1, 0], "the resort on its hill, not the shed by it"); C.position.x = a + 4200; farThings(M, 1000); assert.equal(resort.layers.mask, 0); }
  // what lies flat goes sooner, the resort's car park too, and the streets are found in the group with no name that they share with the ground (30 December 2026: they never were, so all of them were drawn)
  { const flat = { userData: { low: true } }, [a, b] = SKYLINE[0], yard = mesh(0, -390, 30, flat), lawn = mesh(0, -480, 30, flat), park = mesh(a, b, 30, flat), house = mesh(0, -900), one = (name, z) => mesh(0, z, 30, { name }), roads = [one("roads", -700), one("roads", -900)], lines = [one("road-markings", -400), one("road-markings", -600), one("road-seams", -600)], ground = one("terrain", -3000);
    const S = { children: [g("guest", yard, lawn, park, house), { name: "", children: [ground, ...roads, ...lines] }] }, C = { position: { x: 0, y: 2, z: 0 } }, M = { insides: () => ({ scene: S, camera: C }), groundAt: () => 0 }; assert.deepEqual([LOW_OFF, ROAD_OFF], [400, 700]); farThings(M, 1000);
    assert.deepEqual([yard, lawn, park, house, ...roads, ...lines, ground].map(o => o.layers.mask), [1, 0, 0, 1, 1, 0, 1, 0, 0, 1]); assert.equal(farThings(M, 0), 0); assert.equal(lawn.layers.mask, 1, "in a car it's all there"); }
  const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"); assert.match(app, /T\.still\?\.\(T\.pair\.cur\)/); assert.match(app, /T\.far\?\.\(T\.pair\.cur, !exLoad && globalThis\.anOnFoot\?\.\(\) \? 1300 : 0\)/); assert.equal(FAR_OFF, 1300, "at 1 km the roofs along the hill went, seen from the jetty"); });

test("a big piece's spare numbers go once nobody has a handle to anything in it, and stay while somebody does", () => {
  const told = []; class Gone { constructor(f) { this.f = f; } register(handle, list) { assert.ok(handle.setMatrix); assert.ok(Array.isArray(list) && !JSON.stringify(Object.keys(list[0])).includes("handle\":")); told.push(() => this.f(list)); } }
  const A = model(), B = model(), J = joinParts(p => B.add(p), null, Gone), near = [box(1, 1, 1, { matrix: at(3, 0, 3) })], next = [box(1, 1, 1, { matrix: at(6, 0, 3) }), tri({ matrix: at(900, 0, 900) })]; for (const L of [near, next]) A.add(L); J.add(near); const kept = J.add(next); told[0](); assert.equal(J.finish().spared, 0, "the other list is still held, and it's in the same big piece");
  assert.equal(J.stats.big, 2); kept.setMatrix(0, at(6, 5, 3)); assert.equal(J.stats.left, 1, "it still moves by itself"); told[1](); const s = J.stats; assert.equal(s.spared, (36 * 3 + 3 * 3) * 4 * 3, "both pieces' numbers, once nobody can ask"); assert.equal(s.big, 2); assert.equal(seen(B).length, seen(A).length);
  const C = model(), K = joinParts(p => C.add(p), null, Gone), n = told.length; street(p => K.add(p)); for (const f of told.slice(n)) f(); const all = K.finish(); assert.ok(all.spared > 0); assert.equal(all.big, 3); const D = model(); street(p => D.add(p)); assert.deepEqual(seen(C), seen(D), "gone before the end: laid all the same");
  const E = model(), N = joinParts(p => E.add(p), null, null), h = N.add([tri()]); N.finish(); assert.equal(N.stats.spared, 0, "a browser that can't say keeps them"); h.remove(); assert.equal(E.live.size, 0); });
