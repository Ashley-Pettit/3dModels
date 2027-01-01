// The three Inverloch Prime signs in A'Beckett Street, and what they open: node --test tools/test-inverloch-prime-signs.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import * as S from "../town3d/inverloch-prime-signs.mjs";
import * as M from "../town3d/inverloch-prime-menu.mjs";
import { BLOCK } from "../town3d/inverloch-inlet.mjs";
import { inside } from "../town3d/inverloch-kit.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), signs = read("town3d/inverloch-prime-signs.mjs"), menu = read("town3d/inverloch-prime-menu.mjs"), size = p => statSync(new URL("../town3d/" + p, import.meta.url)).size;
const from = app.indexOf("  const START_SPOTS = {"), spots = new Function(app.slice(from, app.indexOf("]]] };", app.indexOf("moo: [", from)) + 6) + "\nreturn START_SPOTS;")().inv, whole = M.PLACES.map(p => M.place(p, spots));
const ends = q => [-1, 1].map(s => [q.at[0] + s * q.face[1] * (S.W / 2 + .3), q.at[1] - s * q.face[0] * (S.W / 2 + .3)]);

test("three signs on the empty block, facing the street, with room to walk between them", () => {
  assert.deepEqual(S.SIGNS.map(q => q.title), ["What fun things can I do in Inverloch Prime?", "Learn about Inverloch Prime", "What are some interesting places around Inverloch?"]);
  for (const q of S.SIGNS) { assert.ok(Math.abs(Math.hypot(...q.face) - 1) < 1e-3 && q.face[1] > .8, q.id); for (const p of [q.at, ...ends(q)]) assert.ok(inside(BLOCK, ...p), `${q.id} at ${p}`); }
  for (let i = 1; i < 3; i++) { const a = ends(S.SIGNS[i - 1])[1], b = ends(S.SIGNS[i])[0]; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > .85, `the gap after ${S.SIGNS[i - 1].id}`); }
  for (const p of [...S.PATH, ...S.PAD]) assert.ok(inside(BLOCK, ...p), p.join());
});
test("the picture fits the boards, and stands just off them", () => {
  const F = S.faces([10, 10, 10]), n = F.positions.length / 3; assert.equal(n, S.OUTLINE.length * 9); for (const k of ["positions", "normals", "uvs"]) assert.ok(F[k].every(Number.isFinite), k); assert.ok(F.uvs.every(v => v > 0 && v < 1));
  for (let i = 0; i < n; i++) { const q = S.SIGNS[Math.floor(i / (n / 3))], [x, y, z] = F.positions.slice(i * 3, i * 3 + 3), out = (x - q.at[0]) * q.face[0] + (z - q.at[1]) * q.face[1]; assert.ok(Math.abs(out - .065) < .002, `${q.id} is ${out} m out`); assert.ok(y >= 10 + S.UP - .001 && y <= 10 + S.UP + S.SIDE + S.ARCH + .001); const [, v] = F.uvs.slice(i * 2, i * 2 + 2); assert.equal(Math.floor((1 - v) * 3), S.SIGNS.indexOf(q)); }
  // (each triangle is seen from the front)
  for (let i = 0; i < F.positions.length; i += 9) { const p = F.positions, u = [0, 1, 2].map(k => p[i + 3 + k] - p[i + k]), w = [0, 1, 2].map(k => p[i + 6 + k] - p[i + k]), c = [u[1] * w[2] - u[2] * w[1], u[0] * w[1] - u[1] * w[0]], q = S.SIGNS[Math.floor(i / 3 / (n / 3))]; assert.ok(c[0] * q.face[0] + c[1] * q.face[1] >= -1e-6); }
});
test("a tap lands on the sign you tapped, from the footpath, and not on one behind you or a street away", () => {
  const ys = [13, 13, 13], eye = { x: -97, y: 15, z: -353.5 }, at = (q, h = 14.8) => { const v = [q.at[0] - eye.x, h - eye.y, q.at[1] - eye.z], l = Math.hypot(...v); return v.map(k => k / l); };
  for (const q of S.SIGNS) { const on = S.hit(ys, eye, at(q)); assert.equal(on.q, q); assert.ok(on.front); assert.ok(Math.hypot(q.at[0] - eye.x, q.at[1] - eye.z) < S.NEAR, `${q.id} opens from the footpath`); assert.equal(S.hit(ys, eye, at(q).map(v => -v)), null); assert.equal(S.hit(ys, eye, at(q, 19)), null, "over the top"); }
  assert.equal(S.hit(ys, { x: -97, y: 15, z: -300 }, [0, -.002, -1]), null); const back = S.hit(ys, { x: -96.5, y: 15, z: -372 }, [0, 0, 1]); assert.ok(back && !back.front);
});
test("the first sign has everything Ash asked for, and each has a picture", () => {
  // (his first list, and the six he said yes to on 26 December 2026: the seagull, the three motorbikes, the kangaroo and the dolphin)
  assert.deepEqual(M.FUN.filter(f => !f.silly).map(f => f.id), ["plane", "helicopter", "drone", "pigeon", "seagull", "sports-bike", "cruiser", "trail-bike", "qantassaurus"]); assert.deepEqual(M.FUN.filter(f => f.silly).map(f => f.id), ["possum", "kangaroo", "dolphin", "escape", "race", "trex"]);
  for (const f of M.FUN) { assert.ok(f.n && f.t && f.t.length < 80, f.id); const n = size(`prime/${f.id}.webp`); assert.ok(n > 1000 && n < 16000, `${f.id} ${n}`); assert.ok(f.go || f.wild || f.at.every(Number.isFinite) && f.off > 1 && f.off < 10, f.id); }
  // (they start where TOWN_RIDES has them, if the town can't say where they are now)
  assert.match(app, /inv: \{ planes: \[\{ x: 668, z: -2703\.5, h: -1\.5708, name: "The plane"/); assert.match(app, /\{ x: -261, z: -475\.5, h: 1\.75, heli: true, name: "The helicopter"/); assert.ok(app.includes("TOWN_RIDES.inv.drone = [{ at: [-318.481, 120.378, 1.1]"));
  for (const [id, x, z, h] of [["helicopter", -261, -475.5, 1.75], ["drone", -318.481, 120.378, 1.1]]) assert.deepEqual(M.FUN.find(f => f.id === id).at, [x, z, h], id); assert.ok(app.includes("C.bossGo = ") && app.includes("R.fromJump = "));
});
test("the bikes are where the town parks them, and the animals say where to stand themselves", () => {
  for (const [id, x, z, h, name] of [["sports-bike", -227.6, -375.3, "0.2", "Motorbike: the red sports bike"], ["cruiser", -125.9, -337.7, "3.8", "Motorbike: the blue cruiser"], ["trail-bike", -2441.1, 1023.1, "-3.06", "Motorbike: the yellow trail bike"]]) { const f = M.FUN.find(f => f.id === id); assert.deepEqual(f.at, [x, z, +h], id); assert.ok(app.includes(`{ x: ${x}, z: ${z}, h: ${h}, moto: "`), id); assert.match(name, f.ride); assert.ok(app.includes(`name: "${name}"`), name); assert.ok(f.must, id); }
  const L = app.slice(app.indexOf("const INV_ANIMALS = ["), app.indexOf("}];", app.indexOf("const INV_ANIMALS = [")) + 3), zoo = new Function(L + "\nreturn INV_ANIMALS;")(); assert.equal(zoo.length, 3);
  for (const f of M.FUN.filter(f => f.wild)) { const q = zoo.find(q => f.ride.test(q.name)); assert.ok(q, f.id); assert.ok([q.stand.x, q.stand.z, q.stand.yaw].every(Number.isFinite), f.id); }
  // one that's been left somewhere is brought home, and you stand where it says, facing it
  const roo = zoo.find(q => q.k === "roo"), went = [], out = { x: 900, z: 900, h: 0 }, T = { standAt: (...q) => went.push(q), car: { ridesNow: () => new Map([[roo, out]]), bring: q => { assert.equal(q, roo); out.x = q.x; out.z = q.z; } } }, F = M.FUN.find(f => f.id === "kangaroo");
  assert.equal(M.toFun(T, F, () => ({})), true); assert.deepEqual(went, [[roo.stand.x, roo.stand.z, roo.stand.yaw, F.pitch]]);
  // if somebody else is being it, or it's switched off, you stay where you are. The same for a bike that isn't there
  assert.equal(M.toFun({ ...T, car: { ridesNow: () => new Map([[roo, { x: 900, z: 900, h: 0 }]]), bring() {} } }, F, () => ({})), false); for (const id of ["kangaroo", "dolphin", "seagull", "sports-bike", "cruiser", "trail-bike"]) assert.equal(M.toFun({ ...T, car: { ridesNow: () => new Map(), bring() {} } }, M.FUN.find(f => f.id === id), () => ({})), false, id); assert.equal(went.length, 1);
  // the trail bike's between two parked cars: you're put where it's nearer to you than either, or the button would be Get in the car. The same if another ride's been left beside it
  const cars = [{ x: -2443.81, z: 1021.88 }, { x: -2436.03, z: 1021.29 }], bike = { x: -2441.1, z: 1023.1, h: -3.06 }, off = (p, q) => Math.hypot(p.x - q[0], p.z - q[1]), G = M.FUN.find(f => f.id === "trail-bike");
  const lot = { standAt: (...q) => went.push(q), model: { nearestCar: (x, z, r) => cars.map(c => [Math.hypot(c.x - x, c.z - z), c]).filter(c => c[0] < r).sort((a, b) => a[0] - b[0])[0]?.[1] || null }, car: { ridesNow: () => new Map([[{ name: "Motorbike: the yellow trail bike" }, bike]]) } };
  assert.equal(M.toFun(lot, G, () => ({})), true); for (const c of cars) assert.ok(off(c, went.at(-1)) > off(bike, went.at(-1)) + .3, went.at(-1).join());
  const left = { x: went.at(-1)[0] - 1, z: went.at(-1)[1], h: 0 }; lot.car.ridesNow = () => new Map([[{ name: "Motorbike: the blue cruiser" }, left], [{ name: "Motorbike: the yellow trail bike" }, { ...bike }]]); assert.equal(M.toFun(lot, G, () => ({})), true); assert.ok(off(left, went.at(-1)) > off(bike, went.at(-1)) + .3, went.at(-1).join());
});
test("you're put beside a thing, looking at it, and round the other side if there's a wall in the way", () => {
  const p = { x: 10, z: 20 }, [x, z, yaw] = M.beside(p, 4, .7); assert.ok(Math.abs(Math.hypot(x - 10, z - 20) - 4) < 1e-9); assert.ok(Math.abs(-Math.sin(yaw) - (10 - x) / 4) < 1e-9 && Math.abs(-Math.cos(yaw) - (20 - z) / 4) < 1e-9, "looking at it");
  const wall = (x, z) => z > 20, [a, b] = M.beside(p, 4, .7, wall); assert.ok(!wall(a, b)); assert.ok(Math.abs(Math.hypot(a - 10, b - 20) - 4) < 1e-9);
  // where it is now, not where it started; and not in the middle of a race
  const went = [], T = { standAt: (...q) => went.push(q), car: { ridesNow: () => new Map([[{ name: "The golden plane", gold: true }, { x: 0, z: 0, h: 0 }], [{ name: "The plane" }, { x: 500, z: 600, h: 0 }]]) } }; assert.equal(M.toFun(T, M.FUN[0], () => ({})), true); assert.ok(Math.hypot(went[0][0] - 500, went[0][1] - 600) < 9); for (const game of ["race", "tag"]) { const q = { ...T, [game]: { active: () => true } }; assert.equal(M.toFun(q, M.FUN[0]), false, game); assert.match(M.busy(q), /first\.$/); } assert.equal(M.busy(T), ""); assert.equal(went.length, 1);
});
test("fifty places: the start card's six first, each to read about, to go to and to copy a link to", () => {
  assert.equal(M.PLACES.length, 50); assert.equal(new Set(M.PLACES.map(p => p.id)).size, 50); M.GROUPS.forEach((n, g) => assert.ok(M.PLACES.filter(p => (p.g || 0) === g).length >= 5, n));
  const OURS = ["house-for-sale", "main-street", "the-arcade", "foodworks", "bakery", "police-station", "mitre-10"];  // (these only say what's in the town here, so there's no page to list)
  assert.deepEqual(M.PLACES.slice(0, 6).map(p => p.start), spots.map(s => s[0])); assert.ok(M.PLACES.slice(6).every(p => !p.start && p.g > 0 && M.GROUPS[p.g])); assert.deepEqual(whole[0].at, [-185.3, -353.8, -1.027, .16]); assert.equal(whole[0].tile.split("?")[0], "prime/town-centre.webp");  // (by the clock: the town's own start is these signs)
  for (const p of whole) { assert.ok(p.n && p.k && p.t.length && p.t.every(s => s.length > 10), p.id); for (const [n, u] of p.src) assert.ok(n && /^https:\/\//.test(u), u); assert.equal(!p.src.length, OURS.includes(p.id), p.id); assert.ok(p.at?.length === 4 && p.at.every(Number.isFinite), p.id);
    const a = size(p.tile.split("?")[0]), b = size(`prime/${p.id}-l.webp`); assert.ok(a > 1000 && a < 16000, `${p.id} ${a}`); assert.ok(b > 4000 && b < 40000, `${p.id} ${b}`); }
  // (none of these is on the start card: "add more places just to this not the loading screen")
  assert.equal(spots.length, 6);
});
test("each has a web address of its own, whose page stands you where Go does", () => {
  // (build.py makes the page from its line in local/inv/places.json: tools/test-inverloch-place-links.mjs. The town centre's is by the clock)
  const LINKS = JSON.parse(read("local/inv/places.json")).places, seen = new Set(); for (const p of whole) { const url = M.address(p, M.HERE), q = LINKS.find(q => url === `https://inverloch.prime3d.au/${q.slug}`), [x, z] = p.at || [-185.3, -353.8]; assert.ok(q, `${p.id}: ${url} has no line in local/inv/places.json`); assert.ok(!seen.has(url), url); seen.add(url); assert.ok(Math.hypot(x - q.at[0], z - q.at[1]) < 110, `${p.id} is ${Math.hypot(x - q.at[0], z - q.at[1]).toFixed()} m from its link`); }
  // a town that hasn't given a place one gets a link to the spot, and none at all if this copy of the app can't make them
  const share = (kind, q) => `https://x/${kind}/?at=${q.at}`, T = { home: "https://y/", LINKS: { a: "aa" } }; assert.equal(M.address({ id: "a", at: [1, 2, 3, 0] }, T, share), "https://y/aa"); assert.equal(M.address({ id: "b", at: [1, 2, 3, 0] }, T, share), "https://x/view/?at=1,2,3,0"); assert.equal(M.address({ id: "b", at: [1, 2, 3, 0] }, T, () => null), ""); assert.equal(M.address({ id: "b", at: null }, T, share), "");
});
test("Go and Copy link are on every place in the list and on its own page, and a copy that doesn't work tells you the address", () => {
  assert.equal((menu.match(/visit\(b, a\)\)/g) || []).length, 2); assert.equal((menu.match(/c = copier\(a\)/g) || []).length, 2); assert.match(menu, /navigator\.clipboard\.writeText\(url\); return true/); assert.match(menu, /execCommand\("copy"\)/); assert.match(app, /spots: \(\) => startSpots\(T\), share: townShareUrl \}/);
  // (Explore keeps most notes to itself. These two get through)
  const keep = new RegExp(app.match(/const TOAST_KEEP = \/(.+)\/;/)[1]); for (const t of ["Link copied: inverloch.prime3d.au/skate-park", "The link couldn't be copied. It's https://inverloch.prime3d.au/skate-park"]) assert.match(t, keep); assert.ok(menu.includes("`Link copied: ${bare(url)}` : `The link couldn't be copied. It's ${url}`"));
});
test("plain words: no phone numbers, no long dashes", () => { const all = [...whole.flatMap(p => [p.n, p.k, ...p.t]), ...M.FUN.flatMap(f => [f.n, f.t, f.told || ""]), ...[true, false].flatMap(t => M.steps(t).flatMap(s => [s.n, s.t]))]; for (const s of all) { assert.ok(!/[\u2013\u2014]/.test(s), s); assert.ok(!/\b0\d[\d ]{7,}|\b1[38]\d{2,}/.test(s.replace(/\b1[89]\d\d\b/g, "")), s); } });
test("only the boards come with the town: what they open is fetched when one's pressed", () => {
  assert.ok(!app.includes("inverloch-prime-menu")); assert.equal((signs.match(/inverloch-prime-menu\.mjs\?v=/g) || []).length, 1); assert.match(signs, /menu = n => import\("\.\/inverloch-prime-menu\.mjs\?v=\d+" \+ \(n \? "&again=" \+ n : ""\)\)/); assert.match(signs, /menu\(missed\)\.then/); assert.ok(!/fetch\(|new Image|<img/.test(signs));
  assert.ok(/P\.wait\(body, "Loading/.test(signs), "a spinner while it comes"); assert.match(menu, /im\.loading = "lazy"/); assert.ok(!/<video|\.mp4/.test(signs + app.slice(app.indexOf("asset.installPrimeSigns"), app.indexOf("asset.installPrimeSigns") + 600)));
});
test("the video starts as it comes, and the town's quiet while it's on", () => {
  const file = M.VIDEO.src.split("?")[0], b = readFileSync(new URL("../town3d/" + file, import.meta.url)), at = k => b.indexOf(k); assert.ok(b.length > 5e6 && b.length < 18e6, `${b.length} bytes`); assert.ok(at("moov") > 0 && at("moov") < at("mdat") && at("moov") < 100, "its index is at the front"); assert.ok(size(M.VIDEO.poster.split("?")[0]) < 90000);
  assert.match(menu, /v\.play\(\)/); assert.match(menu, /T\.snd\?\.quiet\?\.\(document\.hidden \|\|/); assert.match(app, /quiet\(on\) \{ hush = !!on;/); assert.match(menu, /v\.removeAttribute\("src"\); v\.load\(\)/); assert.equal((signs.match(/P\.leave\?\.\(\)/g) || []).length, 3, "told when its page goes");
});
test("nothing in them can hold a finger up", () => { for (const src of [signs, menu]) { const on = [...src.matchAll(/addEventListener\("?(\w+)/g)].map(m => m[1]); for (const k of on) assert.ok(["click", "keydown", "keyup", "input", "load", "error", "waiting", "resize", "visibilitychange", "k"].includes(k), k); } assert.match(signs, /held\(\) \|\| !m\.getCamera/); });
test("everyone has the same copy of each file", () => { const v = (src, f) => [...new Set([...src.matchAll(new RegExp(f.replace(".", "\\.") + "\\?v=(\\d+)", "g"))].map(m => m[1]))]; assert.deepEqual(v(app, "inverloch-prime-signs.mjs"), v(read("town3d/inverloch-rods-list.mjs"), "inverloch-prime-signs.mjs")); assert.deepEqual(v(menu, "inverloch-landmarks.mjs"), v(app, "inverloch-landmarks.mjs")); });
test("the button tour covers Go to and its Autodrive, and every button it flashes is real", () => {
  for (const touch of [true, false]) { const L = M.steps(touch).map(s => s.n); assert.deepEqual(L.slice(L.indexOf("Go to"), L.indexOf("Go to") + 4), ["Go to", "You drive", touch ? "Drive Me" : "Autodrive", "Jump"]); assert.equal(L.at(-1), "That's the lot"); }
  for (const id of new Set([...menu.matchAll(/by\("(\w+)"\)/g)].map(m => m[1]))) assert.ok(app.includes(`"${id}"`), id); for (const k of ["you", "auto", "jump"]) assert.ok(app.includes(`data-how="${k}"`), k); for (const c of [".bs-prime", ".bs-prime-tour"]) assert.ok(app.match(/const MENUS = "([^"]+)"/)[1].split(", ").includes(c), c);
});
test("what you tell the team arrives whole, saying what kind it is", () => {
  assert.deepEqual(M.KINDS.map(k => k[0]), ["Compliment", "Complaint", "Request"]); assert.deepEqual(M.said("Request: a hat\nfor the pigeon"), { kind: "Request", text: "a hat\nfor the pigeon" }); assert.equal(M.said("Hi Ash, see you at 5"), null);
  const longest = `Compliment: ${"m".repeat(M.MOST)}`; assert.ok(longest.length <= M.MOST + 20); assert.ok(+app.match(/text: b\.text\.slice\(0, (\d+)\)/)[1] >= longest.length); assert.ok(JSON.stringify({ k: "mail", v: 1, id: "abcdefghij", to: "Ash", from: "m".repeat(24), text: longest }).length < 1000, "tools/mail.py keeps up to 1,024"); assert.match(app, /P\.send = async \(to, text, most = 280\)/);
});
test("the page has the signs on every kind of tap, puts them away with Esc and clears up after itself", () => { assert.ok(app.includes("BS.town.prime?.tapAt(x, y)")); assert.ok(app.includes("T.prime?.tap(cam, way, stop) || T.lands?.tap(cam, way, stop)")); assert.ok(app.includes("if (T.prime?.close()) return true;")); assert.ok(app.includes("T.prime?.dispose(); T.prime = null;")); });

test("a tap in Sky view opens the sign it's on, or a fingertip from, and nothing else does", () => {
  assert.ok(app.includes("if ([T.gladeBtn, T.carnivalBtn].some(q => q?.skyTap?.(e.clientX, e.clientY)) || T.prime?.skyTap(R, [R.dx, R.dy, R.dz], wide)) {")); const from = signs.indexOf("  P.skyTap = "), code = signs.slice(from, signs.indexOf("  P.over = ", from)), ys = S.SIGNS.map(() => 15), T = { walk: false }; let thumb = false, opened = [];
  const P = { open: id => { opened.push(id); return true; } }; new Function("P", "T", "held", "hit", "ys", "signs", "SKY", "UP", "SIDE", "ARCH", "W", code)(P, T, () => thumb, S.hit, ys, S.SIGNS, S.SKY, S.UP, S.SIDE, S.ARCH, S.W);
  const eye = { x: S.SIGNS[1].at[0] - 1, y: 24, z: S.SIGNS[1].at[1] + 14 }, to = (x, y, z) => { const d = [x - eye.x, y - eye.y, z - eye.z], l = Math.hypot(...d); return d.map(v => v / l); }, tap = (...p) => { opened = []; const did = P.skyTap(eye, to(...p), .04); assert.equal(did, opened.length === 1); return opened[0] || null; };
  for (const q of S.SIGNS) { assert.equal(tap(q.at[0], 16.8, q.at[1]), q.id); assert.equal(tap(q.at[0], 15 + S.UP + S.SIDE + S.ARCH + .8, q.at[1]), q.id, "just over it"); }
  assert.equal(tap(S.SIGNS[1].at[0], 15, S.SIGNS[1].at[1] + 9), null, "the path in front"); assert.equal(tap(-60, 15, -330), null); T.walk = true; assert.equal(tap(S.SIGNS[0].at[0], 16.8, S.SIGNS[0].at[1]), null, "on foot it's tapAt's"); T.walk = false; thumb = true; assert.equal(tap(S.SIGNS[0].at[0], 16.8, S.SIGNS[0].at[1]), null, "never under a thumb"); thumb = false; eye.y = 40; for (const q of S.SIGNS) assert.equal(tap(q.at[0], 16.8, q.at[1]), null, "over 20 m off"); });
