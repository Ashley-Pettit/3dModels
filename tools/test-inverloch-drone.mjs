// The drone and its remote (townDroneParts and townRemoteParts in app.html), and how it's flown: node --test tools/test-inverloch-drone.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
// (the kit both are made with: the same corner lists and boxes the planes and the pigeon have)
const kit = cut("    const mesh = () => { const P = [], N = [], C = [];\n      const tri = (a, b, c, col)", "    const b = mesh();\n    // a rough ball");
const make = new Function(`${cut("  function townDroneParts(", "  function townPlaneParts(")} const TYRE = [0, 0, 0]; ${kit} const lin = hex => { const v = parseInt(hex.slice(1), 16); return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255].map(c => Math.pow(c, 2.2)); }; return { drone: townDroneParts(mesh, lin, "#e2462b"), remote: townRemoteParts(mesh, lin) };`)();
const span = (p, k) => { let a = 1e9, b = -1e9; for (let i = k; i < p.positions.length; i += 3) { a = Math.min(a, p.positions[i]); b = Math.max(b, p.positions[i]); } return [a, b]; }, tris = L => L.reduce((n, p) => n + p.positions.length / 9, 0);

test("they're whole and light, stand on the ground, and no two surfaces are in the same spot", () => {
  for (const p of [...make.drone, ...make.remote]) for (const k of ["positions", "normals", "colors"]) { assert.ok(p[k].length && p[k].every(Number.isFinite), k); assert.equal(p[k].length, p.positions.length); }
  assert.equal(make.drone.length, 3, "the body, the blades and the blur"); assert.ok(tris(make.drone) < 1400, `${tris(make.drone)} triangles`); assert.ok(tris(make.remote) < 400, `${tris(make.remote)} in the remote`);
  for (const p of [make.drone[0], make.remote[0]]) assert.ok(Math.abs(span(p, 1)[0]) < .01, "its feet are on y = 0"); const [x0, x1] = span(make.drone[0], 0), [z0, z1] = span(make.drone[0], 2); assert.ok(x1 - x0 > .85 && x1 - x0 < 1.1 && z1 - z0 > .85 && z1 - z0 < 1.1);
  assert.deepEqual(fights([make.drone[0], make.drone[1]]), []); assert.deepEqual(fights(make.remote), []); });

test("a quarter turn of the blur puts each disc where the next was: every rotor stays on its motor", () => {
  const at = (p, x, z) => { let n = 0; for (let i = 0; i < p.positions.length; i += 3) if (Math.hypot(p.positions[i] - x, p.positions[i + 2] - z) < .23) n++; return n; }, d = make.drone[2], all = d.positions.length / 3; let sum = 0; for (const [x, z] of [[.44, .44], [-.44, .44], [.44, -.44], [-.44, -.44]]) { assert.equal(at(d, x, z), all / 4); sum += at(d, x, z); assert.ok(at(make.drone[1], x, z) > 0, "blades on it too"); } assert.equal(sum, all);
  for (const s of ["Math.floor(dr.spin) % 4 * Math.PI / 2", "Math.floor(now / 34) % 4 * Math.PI / 2"]) assert.ok(app.includes(s), s); assert.match(app, /hideAll\(droneMesh, 3\)/); });

test("flying it: 35 km/h, half as fast again and more on Boost, off what it hits gently, and never in circles", () => {
  const fly = cut('      } else if (veh === "drone") { const Dr = dr', '      } else if (veh === "pigeon") { const P = pg'); assert.ok(fly.includes("(35 / 3.6) * (boost ? 1.6 : 1)")); assert.ok(fly.includes("-0.35 * Dr.v")); assert.ok(fly.includes("snd.set(Dr.cam ? 0 : Dr.rev"));
  // (once you've turned the view, it holds still while a stick's flying, so where you push is a place and not something that turns with you)
  assert.match(app, /if \(veh === "drone" && !dr\.cam && !F\.flyHand && camSet >= 0\.15 && Math\.hypot\(F\.stick\.x, F\.stick\.y\) > 0\.15\) off\[0\] = wrap\(off\[0\] - wrap\(camYaw - yaw0\)\);/); });

test("its camera: one button and one key, let go of when you put the remote down, and nothing on the page moves for it", () => {
  assert.match(app, /if \(veh === "drone"\) \{ droneCam\(!dr\.cam\); return true; \}/); assert.match(app, /was === "drone"\) \{ const D = dr; droneCam\(false\);/); assert.match(app, /cooBtn\.textContent = veh === "drone" \? "Camera"/);
  const css = cut(".bs-dronecam {", "}\n.bs-dronecam.on"); assert.ok(css.includes("pointer-events: none") && css.includes("opacity: 0")); assert.match(app, /\.bs-dronecam\.on \{ opacity: 1; \}/); });

// how it turns, from the page's own lines, at 60 frames a second. `off`: the frame you let go
const turner = new Function("mag", "ang", "swing", "eye", "cam", "n", "off", `const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)), dt = 1 / 60, Dr = { h: 0, yr: 0, cam }; let peak = 0, past = 0, there = null, first = null, after = 0;
  for (let i = 0; i < n; i++) { if (i === off) mag = swing = 0; const turn = wrap((mag ? ang : Dr.h) - Dr.h), was = Dr.h; ${cut("const by = mag > 0.15 ?", " let want = 0, bank = 0;")} const v = Math.abs(Dr.h - was) / dt * 180 / Math.PI; first ??= v; if (i >= off) after = Math.max(after, v); peak = Math.max(peak, v); past = Math.max(past, Dr.h - ang); if (there == null && Math.abs(wrap(ang - Dr.h)) < .05) there = i / 60; } return { peak, first, after, past: past * 180 / Math.PI, there };`);
test("it answers straight away: full speed from the first frame and stopped when you let go. Slower than the 172 degrees a second that was too much. Through the camera it still eases", () => {
  const stick = turner(1, Math.PI / 2, 0, false, false, 400, 20), keys = turner(0, 0, 1, false, false, 200, 100), mouse = turner(0, 0, 1, true, false, 200, 100), cam = turner(0, 0, 1, true, true, 200, 100);
  for (const [k, q, v] of [["stick", stick, 120], ["keys", keys, 92], ["mouse", mouse, 109]]) { assert.ok(Math.abs(q.peak - v) < 1.5, `${k}: ${q.peak} degrees a second`); assert.ok(Math.abs(q.first - q.peak) < .01, `${k}: ${q.first} in its first frame`); assert.equal(q.after, 0, `${k}: still turning after you let go`); }
  const round = turner(1, Math.PI / 2, 0, false, false, 400, 1e9); assert.ok(round.past < .01, "it doesn't swing past where you point it"); assert.ok(round.there < .8, `${round.there} s to come round`); assert.ok(cam.first < 20 && cam.after > 50 && Math.abs(cam.peak - 109) < 1.5, "the camera's picture doesn't jerk"); });

test("it hangs still in the air", () => { assert.doesNotMatch(cut('      } else if (veh === "drone") { const Dr = dr', '      } else if (veh === "pigeon") { const P = pg'), /Math\.sin\(Dr\.t|Dr\.bob/); });

test("Take photo: only through the camera, where the 360 only is without it, with nothing of the page in it and no buzz", () => {
  const fly = cut('      } else if (veh === "drone") { const Dr = dr', '      } else if (veh === "pigeon") { const P = pg'), pic = cut("    const picIOS = ", "    C.coo = () =>");
  assert.ok(fly.indexOf("if (nestAsk && Dr.cam) { nestAsk = false; snapPic(); }") > 0 && fly.indexOf("if (nestAsk && Dr.cam)") < fly.indexOf("Dr.flip = 0;")); assert.ok(fly.includes('Dr.cam ? "Take photo" : "360"')); assert.ok(fly.includes("snd.set(Dr.cam ? 0 : Dr.rev,") && fly.includes("Dr.cam ? 0 : Math.abs(Dr.v), boost"));
  assert.ok(app.includes("if (on) { dr.flip = null; dr.r = 0; }"), "a 360 stops when the camera comes on"); assert.match(app, /KEYS\.dronecam = .*"Take a photo"/);
  // off the town's own canvas, in the frame it's drawn; saved by the browser, or an iPhone's share sheet with the pictures and nothing else (with words or a link in it there's no Save Image)
  assert.ok(pic.includes('$("bsTown")?.querySelectorAll("canvas")') && pic.includes("setTimeout(() => requestAnimationFrame(")); assert.ok(pic.includes("navigator.share({ files })") && pic.includes("a.download = q.name")); assert.doesNotMatch(pic, /addEventListener|fetch\(|setInterval|snd\./);
  assert.ok(pic.includes("if (!pics.length || picURL || F.joys?.some(j => j.held())) return;"), "its card never comes up under a thumb"); assert.match(app, /picShut\(\); picBox\.remove\(\);/);
  assert.match(readFileSync(new URL("../app-ios/ios/App/App/Info.plist", import.meta.url), "utf8"), /NSPhotoLibraryAddUsageDescription/); });

// ---- Follow, Circle and Home (DRONE_TRACK): the page's own sums, flown here in the open at 60 frames a second
const TRACK = new Function(cut("  const DRONE_TRACK = {", "  function townDroneParts(") + "return DRONE_TRACK;")(), chase = (k, D, who, secs, put = () => ({ x: 0, y: 0, up: 0 }), each = () => {}) => { const dt = 1 / 60; for (let t = 0; t < secs; t += dt) { const q = who(t), a = TRACK.step(k, q, D, put(t), dt); k.vx += (a.vx - k.vx) * dt * 3.2; k.vz += (a.vz - k.vz) * dt * 3.2; D.x += k.vx * dt; D.z += k.vz * dt; D.y += a.vy * dt; D.h = a.h; each(t, q, a); } };
const along = (v, car) => t => ({ x: v * t, y: 0, z: 0, h: Math.PI / 2, v, vx: v, vz: 0, car });
// "after i click follow, i should select the target i want to follow"
test("Follow shows everybody on the screen you could pick, not behind you, too far off or behind a wall, and a click gets the one it's on", () => { const eye = { x: 0, y: 2, z: 0, yaw: 0, pitch: 0 }, p = (x, z, o) => ({ x, y: 0, z, ...o }), W = 1000, H = 700, who = (L, clear) => TRACK.choices(L, eye, W, H, 60, clear);  // (yaw 0 looks towards -z)
  const mid = p(1, -20), side = p(8, -20), back = p(0, 10), far = p(0, -140), wide = p(60, -20), parked = p(0, -12, { still: true, car: true }); assert.deepEqual(who([back, far, wide, parked, side, mid]), [mid, side, parked], "the nearest first, and what's parked last"); assert.deepEqual(who([mid, side], q => q !== mid), [side], "a wall"); assert.equal(who(Array.from({ length: 40 }, (_, i) => p(i / 9 - 2, -30))).length, 12);
  for (const q of [mid, side, parked]) q.at2 = TRACK.seen(q, eye, W, H, 60); assert.equal(TRACK.seen(back, eye, W, H, 60), null); const a = side.at2; assert.ok(a.x > W / 2 + 100 && a.y > H / 2 && a.y < H / 2 + 60, "to the right, and a little under the middle"); assert.ok(TRACK.seen(p(8, -5), eye, W, H, 60).k > a.k, "bigger, nearer");
  const L = [mid, side, parked]; assert.equal(TRACK.hit(L, a.x + 9, a.y - 6), side); assert.equal(TRACK.hit(L, a.x + 120, a.y), null, "on nobody"); assert.equal(TRACK.hit(L, a.x + 42, a.y), null); assert.equal(TRACK.hit(L, a.x + 42, a.y, 46), side, "a finger's allowed more"); side.at2 = null; assert.equal(TRACK.hit([side], a.x, a.y), null, "they've gone"); });
test("choosing: the click's theirs before it flies the drone, a tap never while you're only dragging, and it ends with the drone", () => {
  assert.match(app, /e\.button === 0 && BS\.town\?\.car\?\.dronePick\?\.\(e\.clientX, e\.clientY\)\) return;[^\n]*\n        if \(e\.pointerType === "mouse"\) \{ F\.drag = /); assert.match(app, /F\.touches\.size === 1 && tapped && BS\.town\?\.car\?\.dronePick\?\.\(e\.clientX, e\.clientY, true\)/);
  assert.match(app, /const trkEnd = why => \{ selEnd\(\); if \(!trk\)/); assert.match(app, /C\.dronePick = [^\n]*if \(!sel \|\| veh !== "drone"\) return false;/); assert.match(app, /for \(const b of selBoxes\) b\.remove\(\);/); assert.match(app, /const t = sel \? "Cancel" : trk\?\.mode === "follow" \? "Circle"/); });
test("it keeps up with someone walking and with a car, from behind, and faces them", () => { for (const [v, car] of [[1.4, false], [16, true]]) { const D = { x: 8, y: 4, z: 9, h: 0 }, k = TRACK.start({ x: 0, y: 0, z: 0, car }, D), who = along(v, car); let worst = 0; chase(k, D, who, 25, undefined, (t, q) => { if (t > 8) worst = Math.max(worst, Math.abs(Math.hypot(D.x - q.x, D.z - q.z) - k.dist)); }); const q = who(25);
    assert.ok(worst < 2.5, `${v} m/s: ${worst.toFixed(1)} m out`); assert.ok(D.x < q.x - k.dist * .85, "behind them"); assert.ok(Math.abs(Math.atan2(q.x - D.x, q.z - D.z) - D.h) < .1); assert.ok(Math.abs(D.y - k.up) < .3); } });
test("the sticks go round them, nearer and further, and up and down, and it stays where you put it", () => { const D = { x: 0, y: 4, z: 9, h: 0 }, still = () => ({ x: 0, y: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0 }), k = TRACK.start(still(), D), a0 = k.ang; chase(k, D, still, 1, () => ({ x: 1, y: 0, up: 0 })); assert.ok(k.ang > a0 + .8); const a1 = k.ang; chase(k, D, still, 4); assert.equal(k.ang, a1);
  chase(k, D, still, 9, () => ({ x: 0, y: 1, up: 0 })); assert.equal(k.dist, 2.5, "no nearer than this"); chase(k, D, still, 30, () => ({ x: 0, y: -1, up: 1 })); assert.equal(k.dist, 45); assert.equal(k.up, 60); });
test("Circle goes right round them and stays the same way off", () => { const D = { x: 0, y: 3, z: 8, h: 0 }, still = () => ({ x: 0, y: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0 }), k = TRACK.start(still(), D); k.mode = "circle"; const sides = new Set(); chase(k, D, still, 20, undefined, () => { sides.add(Math.round(Math.atan2(D.x, D.z) / (Math.PI / 4))); assert.ok(Math.abs(Math.hypot(D.x, D.z) - 8) < 1.5); }); assert.ok(sides.size >= 8); });
test("a wall in the way: in closer and higher, no more than it takes", () => { const q = { x: 0, y: 0, z: 0 }, k = { ...TRACK.start(q, { x: 0, y: 4, z: 12 }) }, a = TRACK.spot(k, q, 0), b = TRACK.spot(k, q, 1); assert.deepEqual([a.z, a.y], [12, 4]); assert.ok(b.z < 4 && b.y === 10); });
test("Home: up first, across over the roofs, and down gently onto its spot", () => { const D = { x: 60, y: 2, z: -40, h: 0 }, k = { mode: "home" }, at = { x: 0, z: 0 }, dt = 1 / 60; let low = 99, down = false, t = 0; for (; t < 60 && !down; t += dt) { const a = TRACK.home(k, at, D, D.y); D.x += a.vx * dt; D.z += a.vz * dt; D.y = Math.max(0, D.y + a.vy * dt); D.h = a.h; if (Math.hypot(D.x, D.z) > 5 && Math.hypot(D.x - 60, D.z + 40) > 5) low = Math.min(low, D.y); if (D.y < .5) assert.ok(a.vy > -1.1, "gently"); down = !!a.down; }
  assert.ok(down, "landed"); assert.ok(t < 30, `${t.toFixed(0)} s`); assert.ok(low > 11, `${low}`); assert.ok(Math.hypot(D.x, D.z) < 1.2); });
test("Follow and Home are on the page like the rest: passive, in the tray on a computer, gone with the drone, and nothing changes size under a thumb", () => {
  const part = cut("    // ---- Follow, Circle and Home (DRONE_TRACK has the sums)", "    // Take photo (Q, or its button"); assert.equal(part.match(/addEventListener\(/g).length, part.match(/\{ passive: BS_PASSIVE \}\)/g).length); assert.doesNotMatch(part, /setInterval|fetch\(|\.style\.(width|height|left|top)/); assert.ok(part.includes("lockBox.style.transform"));
  assert.match(app, /const RIDE_BTNS = "[^"]*\.bs-dfollow, \.bs-dhome"/); assert.match(app, /was === "drone"\) \{ const D = dr; droneCam\(false\); trkEnd\(\); folBtn\.hidden = homBtn\.hidden = true;/); assert.match(app, /lockBox\.remove\(\); folBtn\.remove\(\); homBtn\.remove\(\);/); assert.match(app, /car\?\.droneKey\?\.\(e\.code, e\.repeat\)/);
  for (const k of ["INV_NEW", "MOO_NEW"]) assert.ok(cut(`  const ${k} = [`, "\n  ];").includes('["The drone follows people and cars"'), k); });

// Ash, 29 December 2026: "I want more than one player to be able to use a drone at once, if one is using spawn an additional one, my player should pick up the remote and stay at the remote"
const waiting = ({ peers = [], roof = false, floor = () => 0, dr = {} } = {}) => new Function("peers", "roof", "floor", "over", `const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), T = { peers: { list: () => peers } }, DR = { roof6: roof }, dsurf = (x, z) => floor(x, z), inside = () => true, showDrone = () => {}, droneSpot = () => remoteAt; let veh = null;
  const h = .35, side = [Math.cos(h), -Math.sin(h)], remoteAt = { x: 0, z: 0, h }, first = { x: 1.4 * side[0], z: 1.4 * side[1], y: 0, h: h + Math.PI, side }, dr = { x: first.x, z: first.z, y: 0, h: first.h, first, waits: true, ...over };
  ${cut("    const theirs = (x, z) =>", "    // And you stay at the remote")} return { dr, first, places: dronePlaces(), droneRoom, home: droneHome(), fly: () => { veh = "drone"; } };`)(peers, roof, floor, dr);
test("a drone each: yours moves along if somebody else's is standing where it waits, and only then", () => {
  const spot = waiting().first, at = (q, dx = 0) => ({ k: "drone", x: q.x + dx, z: q.z });
  const q = waiting({ peers: [at(spot)] }); q.droneRoom(); assert.ok(Math.hypot(q.dr.x - spot.x, q.dr.z - spot.z) > 1.5, "it moved along"); assert.equal(q.dr.h, spot.h);
  const far = waiting({ peers: [at(spot, 9), { ...at(spot), k: "walk" }] }); far.droneRoom(); assert.deepEqual([far.dr.x, far.dr.z], [spot.x, spot.z], "nobody's there: it stays put");
  const mine = waiting({ peers: [at(spot)] }); mine.fly(); mine.droneRoom(); assert.deepEqual([mine.dr.x, mine.dr.z], [spot.x, spot.z], "never the one you're flying"); const left = waiting({ peers: [at(spot)], dr: { waits: false } }); left.droneRoom(); assert.equal(left.dr.x, spot.x, "nor one you've left somewhere");
  // a full town: twelve others, each on a place of its own, clear of each other and of the remote
  const L = waiting().places; assert.ok(L.length > 12, `${L.length} places`); for (const [i, a] of L.entries()) { if (i) assert.ok(Math.hypot(a.x, a.z) > 1.2); for (const b of L.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1.5); }
  assert.equal(waiting({ floor: x => x > 1.6 ? 3 : 0 }).places.filter(p => p.x > 1.6).length, 0, "not up on a roof beside it"); const home = waiting({ peers: [at(spot)] }).home; assert.ok(Math.hypot(home.x - spot.x, home.z - spot.z) > 1.5, "Home lands clear of theirs");
  assert.doesNotMatch(app, /dr\??\.takenBy/); assert.ok(app.includes('else if (k === "drone") return;')); });

test("you stay at the remote with it in your hands, for everyone to see, and that's where you are when you put it down", () => {
  const stand = (others = [], from = [0, 3]) => new Function("others", "from", `const F = { pos: { x: from[0], z: from[1] } }, remoteAt = { x: 0, z: 0 }, ground = () => 0, inside = () => true, solid = () => false, dr = { x: 1.3, z: -.5, y: 0 }, inTable = () => false, droneHome = () => dr, T = { peers: { standing: () => others } }; ${cut("    const droneStand = () => {", "    const HOLD = ")} return droneStand();`)(others, from);
  const a = stand(); assert.ok(Math.hypot(a.x, a.z) < .8 && a.z > .7, "on the side you came from"); const b = stand([a]); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= .8, "not where somebody else is"); const c = stand([], [3, -1.1]); assert.ok(Math.hypot(c.x - 1.3, c.z + .5) >= 1.1, "nor under the drone");
  assert.match(app, /dr\.home = \{ x: at\.x,/); assert.match(app, /D\.home = D\.man = null; remoteDown\(\);/); assert.match(app, /man = seat \? null : T\.car\?\.droneMan\?\.\(\)/); assert.match(app, /if \(w\) a\[9\] = \[/); assert.match(app, /manOff\(q\); if \(RIDEK/, "gone from your screen when they go"); });

test("on a photo: the names over the players, not the ones pinned to the sides, and the town's Prime logo top right", () => {
  const drawn = [], g = new Proxy({ measureText: s => ({ width: s.length * 8 }), fillText: (s, x, y) => drawn.push([s, x, y]), drawImage: (i, x, y, w) => drawn.push(["icon", x, y, w]) }, { get: (o, k) => k in o ? o[k] : () => {}, set: () => true });
  const dress = new Function("T", "g", "W", "H", "cam", `const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)), picName = "Inverloch Prime", document = { body: { classList: { contains: k => k === "bscam" && !!cam } } }, picIcon = { complete: true, naturalWidth: 180 }; ${cut("    const picDress = (g, W, H) =>", "    const snapPic = () =>")} picDress(g, W, H);`);
  dress({ peers: { tags: () => ({ w: 500, list: [{ x: 250, y: 200, name: "Ben" }, { x: 2, y: 90, name: "Rod's drone" }] }) } }, g, 1000, 600); const by = n => drawn.find(d => d[0] === n);
  assert.ok(by("Ben")[1] > 440 && by("Ben")[1] < 520 && by("Ben")[2] < 400, "twice the size, as the picture is"); assert.ok(by("Rod's drone")[1] > 0, "all of it's on the picture"); const [, x, y] = by("Inverloch Prime"), icon = by("icon"); assert.ok(x > 600 && y < 80 && icon[1] < x && icon[1] + icon[3] < x && icon[2] < 40);
  const tags = cut("    P.tags = () =>", "    P.dispose = "); assert.ok(!tags.includes("edge")); drawn.length = 0; dress({}, g, 390, 844); assert.deepEqual(drawn.map(d => d[0]).sort(), ["Inverloch Prime", "icon"], "nobody else in town");
  drawn.length = 0; dress({ peers: { tags: () => ({ w: 500, list: [{ x: 250, y: 200, name: "Ben" }] }) } }, g, 1000, 600, true); assert.ok(!by("Ben") && by("Inverloch Prime"), "Camera mode hides the names, so they're not on its photo either"); });

test("Take photo on a computer: the drone's own photo, on foot, in anything and from Sky view", () => {
  const C = {}, went = [], boss = { on: "" }; C.bossKind = () => boss.on; new Function("C", "picLogo", "snapPic", `${cut("    C.photoKey = () =>", "    if (matchMedia(")}`)(C, () => went.push("logo"), () => went.push("snap"));
  assert.equal(C.photo(true), true); assert.deepEqual(went, ["logo", "snap"], "no matter what you're in"); boss.on = "car"; assert.equal(C.photo(true), false, "Z fires in the boss fight"); assert.equal(went.length, 2); assert.equal(C.photo(), true, "the button still takes one");
  assert.match(app, /<div class="bs-deskbtns"><button class="bs-lockbtn" id="bsPicBtn" type="button" data-key="Z">Take photo<\/button><button class="bs-lockbtn" id="bsFullBtn"/); assert.match(app, /\.bs-deskbtns \{ display: none;/);  // (a computer's: never on a phone)
  const key = app.indexOf('if (e.code === "KeyZ" && !e.ctrlKey'); assert.ok(key > 0 && key < app.indexOf("F.keys.add(e.code); if (/^(Space|Arrow)/")); assert.match(app, /picName = place === "logan" \? "Explore Logan" : `\$\{REX_TOWN\.name\} Prime`/); });

test("the yellow Click to read sign's off the photo, and back after, whatever happens", () => {
  const lands = readFileSync(new URL("../town3d/inverloch-landmarks.mjs", import.meta.url), "utf8"), snap = cut("    const snapPic = () =>", "    // Take photo anywhere"); assert.match(lands, /if \(P\.hush\) \{ if \(on\) \{ on = false; part\.setMatrix\(PILL_IS, GONE\.slice\(\)\); \} return; \}/);
  assert.ok(snap.indexOf("shy(true)") < snap.indexOf("const look")); assert.match(snap, /const over = why => \{ picBusy = false; shy\(false\);/); assert.ok(snap.indexOf("if (lands && !clear)") < snap.lastIndexOf("shy(false)") && snap.lastIndexOf("shy(false)") < snap.indexOf("c.toBlob"), "back as soon as the picture's been read");
  const v = [...new Set([app, readFileSync(new URL("../town3d/moorooka-landmarks.mjs", import.meta.url), "utf8")].flatMap(s => [...s.matchAll(/inverloch-landmarks\.mjs\?v=(\d+)/g)].map(m => m[1])))]; assert.equal(v.length, 1, "Moorooka's asks for the same copy"); });

// ---- "move the drone remote control to the penisoners point pinic table. Add another one near the teleport point for eagles nest" (Ash, 29 December 2026)
import { TABLES } from "../town3d/inverloch-pensioners.mjs";
import { DECK } from "../town3d/inverloch-lookout.mjs";
import { inside } from "../town3d/west-kit.mjs";
test("Inverloch's two: one remote on Pensioners Point's first table, one on the deck within reach of where Eagles Nest puts you down, each with a drone of its own", () => {
  const rides = { inv: {} }; new Function("TOWN_RIDES", cut("  TOWN_RIDES.inv.drone = [", "  TOWN_RIDES.moo.drone"))(rides); const [table, nest] = rides.inv.drone, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); assert.equal(rides.inv.drone.length, 2);
  // on its top, which is 2.2 by 0.8 m: the whole of the remote, which is under half a metre across
  const [x, z, b] = TABLES[0], u = [Math.sin(b * Math.PI / 180), -Math.cos(b * Math.PI / 180)], d = [table.at[0] - x, table.at[1] - z]; assert.ok(Math.abs(d[0] * u[0] + d[1] * u[1]) < 1.1 - .25 && Math.abs(d[1] * u[0] - d[0] * u[1]) < .4 - .25); assert.deepEqual(table.table, TABLES[0]);
  const spot = app.match(/"inverloch-eagles-nest", \[(-?[\d.]+), (-?[\d.]+)/).slice(1).map(Number); assert.ok(far(nest.at, spot) < 2); for (const p of [nest.at, nest.drone, [nest.stand.x, nest.stand.z]]) assert.ok(inside(DECK, p[0], p[1]), "on the deck");
  for (const D of rides.inv.drone) { const S = D.stand, look = [-Math.sin(S.yaw), -Math.cos(S.yaw)], to = [D.at[0] - S.x, D.at[1] - S.z]; assert.ok(far(D.at, [S.x, S.z]) < 3.5, "within reach"); assert.ok((to[0] * look[0] + to[1] * look[1]) / Math.hypot(...to) > .9, "in front of you"); assert.ok(far(D.at, D.drone) > 1.2 && far(D.at, D.drone) < 5); }
  assert.ok(app.includes('droneKits.length < 2 || veh === "drone") return;'), "never swapped under you"); });
