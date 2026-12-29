// Linda and the wildlife van at Pensioners Point (town3d/inverloch-wildlife.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
import { toLine } from "../town3d/inverloch-kit.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/inverloch-wildlife.mjs"), town = JSON.parse(read("town3d/town.json"));
// (enough of a browser: a canvas that notes what's written on it, a picture that comes in, and a name tag)
const wrote = [], pen = new Proxy({}, { get: (t, k) => k === "fillText" ? s => wrote.push(s) : k === "measureText" ? () => ({ width: 10 }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
const tags = new Set(); globalThis.document = { createElement: k => k === "canvas" ? { getContext: () => pen } : { style: {}, remove() { tags.delete(this); } }, getElementById: () => ({ clientWidth: 390, clientHeight: 664, append: t => tags.add(t) }) }; globalThis.Image = class { async decode() {} };
const W = await import("../town3d/inverloch-wildlife.mjs"), art = await W.load("https://example.test/town3d/"), { pose, routine, BODY, ORDER, PIECES, VAN, beside } = W;
const L = app.split("\n"), find = re => { const i = L.findIndex(l => re.test(l)); assert.ok(i >= 0, `not in app.html any more: ${re}`); return i; }, end = i => { while (!/^  \}/.test(L[++i])); return i; };
let f1 = find(/^  const TOWN_SES_FONT = /); const f0 = f1; while (!/\] \};\s*$/.test(L[f1])) f1++;
const plain = Function([L[find(/^  const townLin = /)], ...L.slice(f0, f1 + 1), "let townVanOne = null, townVanDress = null;", ...L.slice(find(/^  function townVanParts\(/), end(find(/^  function townVanParts\(/)) + 1), "return townVanParts();"].join("\n"))(), van = [W.dress(plain[0]), ...plain.slice(1)];

// the lie of the land from the van to the beach, near enough: grass, the lane, a path, a track that drops 3.5 m, and bumps
const ground = (x, z) => 7.35 - 3.9 * Math.min(1, Math.max(0, (x + 329) / 24)) + .05 * Math.sin(x * 1.7) * Math.cos(z * 1.3) + (x > -326.5 && x < -324 ? .06 : 0);
const R = routine(ground), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), far = v => Math.hypot(...v), pos = m => [m[12], m[13], m[14]], way = (m, i) => m.slice(i * 4, i * 4 + 3), put = (m, p) => [0, 1, 2].map(k => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]), gone = m => !m[0] && !m[1] && !m[2];
const hand = m => put(m, [0, -BODY.fore, 0]), CRATE = .372;

test("every piece is whole, and she's light enough for a phone", () => {
  let n = 0; for (const k of ORDER) { const p = PIECES[k]().part(); n += PIECES[k]().triangles; for (const a of [p.positions, p.normals, p.colors, p.uvs]) assert.ok(a.length && a.every(Number.isFinite), k); assert.ok(p.indices.length % 3 === 0 && p.indices.every(i => i < p.positions.length / 3), k); assert.ok(p.uvs.every(v => v >= 0 && v <= 1), k); }
  assert.ok(n > 9000 && n < 16000, `${n} triangles`); assert.ok(art.width <= 1024 && art.height <= 320); assert.equal(ORDER.length, 17); });

test("WILDLIFE is on her vest, and the logo's Bunurong Wildlife Care's own, as they published it", () => {
  assert.ok(wrote.includes("WILDLIFE") && wrote.includes("RESCUE"), wrote.join()); const logo = readFileSync(new URL("../town3d/bunurong-wildlife-care.webp", import.meta.url)); assert.equal(logo.toString("latin1", 8, 16), "WEBPVP8L", "packed without losing anything"); assert.ok(logo.length < 40000); assert.ok(/logo[\s\S]{0,200}isn't covered by this repository's licence/.test(src)); });

test("the van has the logo on both front doors and a back door, 2 cm clear of it and of everything on it", () => {
  const n = plain[0].positions.length / 3, p = van[0].positions, at = [[], [], []]; assert.equal(van.length, 3); assert.ok(van[0].map === art && van[0].uvs.length === p.length / 3 * 2 && van[0].onMesh === W.shared); for (let i = n; i < p.length / 3; i++) { const q = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]; at[q[2] < -2.4 ? 2 : q[0] > 0 ? 0 : 1].push(q); }
  for (const k of [0, 1]) for (const q of at[k]) assert.ok(Math.abs(q[0]) >= 1.0099 && q[1] > .8 && q[1] < 1.37 && q[2] > .82 && q[2] < 1.4, q.join()); for (const q of at[2]) assert.ok(q[2] <= -2.5299 && q[0] > -.7 && q[0] < -.05 && q[1] > .74 && q[1] < 1.36, q.join()); assert.ok(at.every(a => a.length >= 100));
  assert.deepEqual(fights(van.filter(q => !q.unlit), { least: .002 }).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); });

test("no two of her surfaces share a spot, and flicker", () => {
  const flat = (k, matrix) => { const p = PIECES[k]().part({ map: art }), by = A => Float32Array.from([...p.indices].flatMap(i => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]])); return { positions: by(p.positions), colors: by(p.colors), map: p.map, matrix }; }, at = R.root(40);
  for (const M of [pose(R, 40), pose(W.standing(R, at.x, at.z, .9, 0), 40)]) assert.deepEqual(fights(ORDER.map((k, i) => flat(k, M[i])).filter((_, i) => !gone(M[i])), { least: .0002 }).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")}`), []); });

test("it's parked on the grass, off every road and path, by the track to the beach", () => {
  const roads = town.roads.map(r => ({ half: r[3] / 20, line: Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10]) }));
  for (const c of [[1, 2.55], [-1, 2.55], [1, -2.55], [-1, -2.55], [1, 0], [-1, 0]]) { const q = beside(...c); for (const [i, r] of roads.entries()) assert.ok(toLine(r.line, ...q) > r.half, `on road ${i} at ${q.map(v => v.toFixed(1))}`); } assert.ok(Math.hypot(VAN.x + 325.7, VAN.z - 125.3) < 9); });

test("both hands hold what they hold, her feet stay on the ground, and nothing jumps, all the way round", () => {
  const tip = { torso: [0, .47, 0], head: [0, .2, .1], pole: [0, 1.47, 0], crate: [0, CRATE, .2], foot: [0, 0, .1], bag: [0, 0, 1] }; let was = null, older = null, walked = 0, beach = 0;
  for (let i = 0, n = Math.round(R.T * 120); i <= n + 2; i++) { const t = i / 120, { p, s, x, z } = R.root(t), M = pose(R, t), k = Math.min(s, p.secs - s), stop = p.what === "van" || p.what === "beach", say = `${p.what} at ${s.toFixed(2)} s`; assert.equal(M.length, ORDER.length); assert.ok(M.every(m => m.every(Number.isFinite)), say); assert.ok(gone(M[6]) !== gone(M[16]), "one left arm");
    const butt = pos(M[13]), d = way(M[13], 1), off = q => { const v = sub(q, butt); return far(sub(v, d.map(c => c * dot(v, d)))); }; assert.ok(off(hand(M[4])) < .004, `the net, ${say}`); if (p.what === "beach" && s > 2.6 && s < 9) { beach++; assert.ok(off(hand(M[6])) < .02, `both hands on the net, ${say}`); }
    if (!stop || k < .76) assert.ok(far(sub(hand(M[6]), put(M[15], [0, CRATE, 0]))) < .004, `the crate, ${say}`); if (p.what === "walk") walked++;
    for (const m of [M[9], M[12]]) for (const z of [-.05, .11]) { const q = put(m, [0, -BODY.ankle, z]); assert.ok(q[1] - ground(q[0], q[2]) > -.02, `a foot ${(q[1] - ground(q[0], q[2])).toFixed(3)} m in the ground, ${say}`); } for (const c of [[.12, 0, .2], [-.12, 0, .2], [.12, 0, -.2], [-.12, 0, -.2]]) { const q = put(M[15], c); assert.ok(q[1] - ground(q[0], q[2]) > -.05, `the crate, ${say}`); }
    const now = M.map((m, j) => gone(m) ? null : [pos(m), put(m, tip[ORDER[j]] || [0, -.26, 0])]); if (older) now.forEach((a, j) => { if (a && was[j] && older[j]) for (const e of [0, 1]) { const v = far(sub(a[e], was[j][e])), b = far(a[e].map((c, q) => c - 2 * was[j][e][q] + older[j][e][q])); assert.ok(v < .07 && b < .035, `${ORDER[j]} jumps ${v.toFixed(3)} m, ${say}`); } }); older = was; was = now;
    const q = [x - VAN.x, z - VAN.z], [c, a] = [Math.cos(VAN.h), Math.sin(VAN.h)]; assert.ok(Math.abs(q[0] * c - q[1] * a) > .99 + .2 || Math.abs(q[0] * a + q[1] * c) > 2.66 + .15, `in the van, ${say}`); }
  assert.ok(walked / 120 > 45 && beach > 500); });

test("she walks tall with the crate, not stooped: hips up, back straight, head over her shoulders", () => {
  let hips = 0, n = 0; for (let t = 0; t < R.T; t += .05) { const r = R.root(t), M = pose(R, t), y = R.level(t), f = [Math.sin(r.yaw), 0, Math.cos(r.yaw)], say = `${r.p.what} at ${r.s.toFixed(2)} s`; if (r.p.what !== "walk" || r.v < 1) continue;
    const up = way(M[0], 1), lean = Math.atan2(dot(up, f), up[1]) * 180 / Math.PI; assert.ok(Math.abs(lean) < 4, `leaning ${lean.toFixed(1)} degrees, ${say}`); assert.ok(pos(M[2])[1] - y > .79, `hips ${(pos(M[2])[1] - y).toFixed(3)} m up, ${say}`); hips += pos(M[2])[1] - y; n++; }
  assert.ok(n > 800 && hips / n > .845, `hips ${(hips / n).toFixed(3)} m up on the whole`); });

test("stopped for a chat, wherever she'd got to: both feet down, and the net and the crate still in her hands", () => {
  for (let t = 0; t < R.T; t += 2.3) for (const yaw of [-2.4, -.7, .9, 2.6]) for (const step of [0, 1.1]) { const r = R.root(t), M = pose(W.standing(R, r.x, r.z, yaw, step), t), say = `at ${t.toFixed(1)} s, facing ${yaw}`; assert.ok(M.every(m => m.every(Number.isFinite)), say); assert.ok(!gone(M[6]) && gone(M[16]), say);
    const butt = pos(M[13]), d = way(M[13], 1), v = sub(hand(M[4]), butt); assert.ok(far(sub(v, d.map(c => c * dot(v, d)))) < .004, `the net, ${say}`); assert.ok(far(sub(hand(M[6]), put(M[15], [0, CRATE, 0]))) < .004, `the crate, ${say}`); const f = way(M[0], 2); assert.ok(f[0] * Math.sin(yaw) + f[2] * Math.cos(yaw) > .97, `she faces the way she's told, ${say}`);
    const up = [M[9], M[12]].map(m => Math.min(...[-.05, .11].map(z => { const q = put(m, [0, -BODY.ankle, z]); return q[1] - ground(q[0], q[2]); }))); assert.ok(up.every(h => h > -.02), `${up} in the ground, ${say}`); assert.ok(Math.min(...up) < .035, `${up} off the ground, ${say}`); } });

test("P.hold: she stops and turns to you, waits, then goes on from there and catches up with where everyone else sees her", () => {
  const set = new Map(), eye = { x: 0, y: 8, z: 0, yaw: 0, pitch: 0 }; let ms = 5000, wall = 1798250000000 - (1798250000000 % Math.round(R.T * 1000)); const p0 = performance.now, d0 = Date.now; performance.now = () => ms; Date.now = () => wall + ms; try {
    const P = W.install({ footY: ground }, { groundAt: ground, getCamera: () => eye, fov: () => 60, addParts: () => ({ setMatrix: (i, m) => set.set(i, m), remove() {} }) }, {}), run = (secs, each) => { for (const to = ms + secs * 1000; ms < to;) { ms += 16; P.frame(); each?.(); } };
    for (const what of ["walk", "van", "beach", "turn"]) { for (let i = 0; i < 6000 && !(P.at().p.what === what && P.at().s > .8); i++) run(.016); assert.equal(P.at().p.what, what); const a = P.at(); eye.x = a.x - Math.sin(a.yaw) * 4; eye.z = a.z - Math.cos(a.yaw) * 4; run(.1); let was = null;  // (behind her, so she's as far to turn as she can be)
      const smooth = () => { const now = ORDER.map((_, i) => gone(set.get(i)) ? null : pos(set.get(i))); if (was) now.forEach((q, i) => { if (q && was[i]) assert.ok(far(sub(q, was[i])) < .14, `${ORDER[i]} jumps ${far(sub(q, was[i])).toFixed(2)} m, from ${what}`); }); was = now; };
      const b = P.at(); P.hold(true); run(2.5, smooth); assert.deepEqual([P.at().x, P.at().z], [b.x, b.z]); const f = way(set.get(0), 2), to = Math.atan2(eye.x - b.x, eye.z - b.z); assert.ok(f[0] * Math.sin(to) + f[2] * Math.cos(to) > .8, `turned to you, from ${what}`); run(20, smooth); assert.deepEqual([P.at().x, P.at().z], [b.x, b.z], "she waits");
      P.hold(false); run(3.5, smooth); const later = d0.call(Date) && (Date.now() / 1000) % R.T, gap = ((later - ((P.at().p.from + P.at().s) % R.T)) + R.T) % R.T; assert.ok(gap > 15 && gap < 25, `${gap.toFixed(1)} s behind`); run(70); const now = R.root(Date.now() / 1000); assert.ok(Math.hypot(P.at().x - now.x, P.at().z - now.z) < .05, "back where everyone else sees her"); }
    // walk off while she's stopped and she's put away as ever, and she's back in step when you return
    P.hold(true); run(1); eye.x += 900; run(20); eye.x -= 900; run(.2); const now = R.root(Date.now() / 1000); assert.ok(Math.hypot(P.at().x - now.x, P.at().z - now.z) < .05); P.dispose();
  } finally { performance.now = p0; Date.now = d0; } });

test("in town: the flash never stops, she's put away when you're far off, and it all goes when the town does", () => {
  const set = new Map(), eye = { x: -318, y: 8, z: 130, yaw: 2, pitch: 0 }, solid = []; let list, off = false, now = 1000; const real = performance.now; performance.now = () => now; try {
    const P = W.install({ footY: ground }, { groundAt: ground, getCamera: () => eye, fov: () => 60, addParts: q => (list = q, { setMatrix: (i, m) => set.set(i, m), remove: () => off = true }) }, { van, grid: { worldBox: (...a) => solid.push(a) } });
    assert.equal(list.length, 20); assert.equal(list.apart, true); assert.deepEqual(solid, [[VAN.x, VAN.z, VAN.h, 1.98, 5.1]]); const run = ms => { const seen = new Set(); for (const to = now + ms; now < to; now += 16) { P.frame(); seen.add(gone(set.get(1)) ? "2" : "1"); assert.ok(gone(set.get(1)) !== gone(set.get(2)), "one half lit at a time"); } return seen.size; };
    assert.equal(run(900), 2, "both halves flash"); assert.ok(!gone(set.get(3)) && set.size >= 19); assert.equal([...tags].length, 1); assert.equal([...tags][0].textContent, "Linda");
    eye.x = 330; eye.z = 420; run(1000); assert.ok(!gone(set.get(3)), "still there for the first while, so she's drawn once before you walk over"); run(15000); for (let i = 3; i < 20; i++) assert.ok(gone(set.get(i))); assert.equal([...tags][0].hidden, true); run(2500); set.clear(); now += 16; for (let i = 0; i < 9; i++) P.frame(); assert.ok(![...set.keys()].some(i => i > 2), "and nothing's moved while she's away");
    eye.x = -318; eye.z = 130; run(300); assert.ok(!gone(set.get(3))); P.dispose(); assert.ok(off); assert.equal(tags.size, 0);
  } finally { performance.now = real; } });

test("from the link to send, the van and Linda are in view all the way round, on a phone held upright", () => {
  const { at, what } = JSON.parse(read("local/inv/places.json")).places.find(p => p.slug === "pensioners-point"), [x, z, yaw] = at, half = Math.atan(Math.tan(Math.PI / 6) * 390 / 664), look = (a, b) => { const d = Math.atan2(x - a, z - b) - yaw; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); }; assert.ok(/Pensioners Point/.test(what));
  for (const c of [[1, 2.5], [-1, 2.5], [1, -2.5], [-1, -2.5]]) assert.ok(look(...beside(...c)) < half, "the van"); const c = Math.cos(VAN.h), s = Math.sin(VAN.h);
  for (let t = 0; t < R.T; t += .25) { const q = R.root(t); assert.ok(look(q.x, q.z) < half, `Linda at ${t} s`); for (let k = .05; k < 1; k += .01) { const u = x + (q.x - x) * k - VAN.x, v = z + (q.z - z) * k - VAN.z; assert.ok(Math.abs(u * c - v * s) > 1.02 || Math.abs(u * s + v * c) > 2.56, `behind the van at ${t} s`); } }
  assert.ok(app.includes(`"${"Linda and the wildlife van at Pensioners Point"}"`) && app.includes(`Its link to send: /pensioners-point", ${x}, ${z}, ${yaw}, `)); });

test("the app has it, with nothing that listens, fetches or loads a picture once you're playing", () => {
  for (const w of ['import(new URL("inverloch-wildlife.mjs?v=', "townVanDress = wildAsset?.dress || null;", "T.wildlife = wildAsset.install(T, m, {", "T.wildlife?.frame();", "T.wildlife?.dispose(); T.wildlife = null;", "townVanDress ? townVanDress(body) : body", '["Linda and the wildlife van at Pensioners Point"']) assert.equal(app.split(w).length, 2, w);
  assert.ok(app.indexOf("townVanDress = wildAsset?.dress") < app.indexOf("T.wildlife = wildAsset.install"), "the logo's on before a van's made"); const play = src.slice(src.indexOf("export function install(")); assert.ok(!/addEventListener|fetch\(|new Image|setInterval|setTimeout|createElement\("canvas"/.test(play)); });

// Ash, 25 December 2026: "I want to be able to drive Linda's wildlife van. A copy of the other one"
test("Linda's van is one to drive, right where she's parked it, and the only one there is", () => {
  const list = app.slice(app.indexOf("    inv: { planes: [{"), app.indexOf("      more: { planes: [{ x: -261")), vans = [...list.matchAll(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), van: true, (beacon: true, )?name: "([^"]+)"/g)].map(m => ({ x: +m[1], z: +m[2], h: +m[3], beacon: !!m[4], name: m[5] }));
  assert.deepEqual(vans.map(v => v.name), ["Linda's van"], "none at 11 Norman Road (Ash, 30 December 2026: \"Remove wildlife van from 11 normal rd. Keep the other wildlife van\")"); assert.ok(!app.includes("invNormanVan")); const L = vans[0]; assert.ok(L.beacon && L.x === VAN.x && L.z === VAN.z && Math.abs(L.h - VAN.h) < 1e-3);
  // so there's no second one drawn there, and nothing solid left behind when you drive it off
  const solid = []; let parts = null; const P = W.install({ footY: ground }, { groundAt: ground, getCamera: () => ({ x: -318, y: 8, z: 130, yaw: 2, pitch: 0 }), fov: () => 60, addParts: q => (parts = q, { setMatrix() {}, remove() {} }) }, { grid: { worldBox: (...a) => solid.push(a) } }); P.frame(); P.dispose(); assert.equal(parts.length, ORDER.length, "only Linda"); assert.deepEqual(solid, []);
  assert.match(app, /T\.wildlife = wildAsset\.install\(T, m, \{ grid: /); });

test("its yellow lights flash while it's parked where she left it, not once it's been driven off, and they're on as you get in", () => {
  const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); }, code = cut("    const leftOn = G =>", "    // ---- the golden car, the app's own mesh too");
  let now = 0; const shown = [], van = { beacon: true, x: 5, z: 6, home0: [5, 6, 0] }, other = { van: true, x: 0, z: 0, home0: [0, 0, 0] }, env = { owns: [other, van], car: null, BS: { fly: { pos: { x: 0, z: 0 } } }, performance: { now: () => now }, showOwn: G => shown.push([G, G.ph]) }, { tick, leftOn } = new Function("env", `with (env) { ${code}\n return { tick: beaconTick, leftOn }; }`)(env);
  const run = ms => { shown.length = 0; for (const to = now + ms; now < to; now += 16) tick(); return shown.map(s => s[1]); }; const L = run(2080); assert.ok(L.length >= 7 && L.length <= 9, `${L.length} changes in 2 s`); assert.deepEqual(new Set(L), new Set([0, 1])); assert.ok(shown.every(s => s[0] === van), "only hers");
  env.car = { own: van }; assert.deepEqual(run(1000), [], "you've got it: Lights is yours"); env.car = null; van.x = 90; assert.deepEqual(run(1000), [-1], "left somewhere else: off"); assert.equal(leftOn(van), false); van.x = 5; assert.ok(run(600).length); env.BS.fly.pos.x = 2000; assert.deepEqual(run(1000), [-1], "nobody near"); van.takenBy = "Tom"; env.BS.fly.pos.x = 0; assert.deepEqual(run(1000), [], "someone else has it");
  assert.match(app, /veh = "car"; if \(car\.own && leftOn\(car\.own\)\) vanLights\(true\);/); assert.match(app, /C\.frame = \(\) => \{ beaconTick\(\);/); });
