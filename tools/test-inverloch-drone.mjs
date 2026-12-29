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
  const fly = cut('      } else if (veh === "drone") { const Dr = dr', '      } else if (veh === "pigeon") { const P = pg'); assert.ok(fly.includes("(35 / 3.6) * (boost ? 1.6 : 1)")); assert.ok(fly.includes("-0.35 * Dr.v")); assert.ok(fly.includes("snd.set(eye ? 0 : Dr.rev"));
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
  assert.ok(fly.indexOf("if (nestAsk && eye) { nestAsk = false; snapPic(); }") > 0 && fly.indexOf("if (nestAsk && eye)") < fly.indexOf("Dr.flip = 0;")); assert.ok(fly.includes('eye ? "Take photo" : "360"')); assert.ok(fly.includes("snd.set(eye ? 0 : Dr.rev,") && fly.includes("eye ? 0 : Math.abs(Dr.v), boost"));
  assert.ok(app.includes("if (on) { dr.flip = null; dr.r = 0; }"), "a 360 stops when the camera comes on"); assert.match(app, /KEYS\.dronecam = .*"Take a photo"/);
  // off the town's own canvas, in the frame it's drawn; saved by the browser, or an iPhone's share sheet with the pictures and nothing else (with words or a link in it there's no Save Image)
  assert.ok(pic.includes('$("bsTown")?.querySelectorAll("canvas")') && pic.includes("setTimeout(() => requestAnimationFrame(")); assert.ok(pic.includes("navigator.share({ files })") && pic.includes("a.download = q.name")); assert.doesNotMatch(pic, /addEventListener|fetch\(|setInterval|snd\./);
  assert.ok(pic.includes("if (!pics.length || picURL || F.joys?.some(j => j.held())) return;"), "its card never comes up under a thumb"); assert.match(app, /picShut\(\); picBox\.remove\(\);/);
  assert.match(readFileSync(new URL("../app-ios/ios/App/App/Info.plist", import.meta.url), "utf8"), /NSPhotoLibraryAddUsageDescription/); });

// ---- Follow, Circle and Home (DRONE_TRACK): the page's own sums, flown here in the open at 60 frames a second
const TRACK = new Function(cut("  const DRONE_TRACK = {", "  function townDroneParts(") + "return DRONE_TRACK;")(), chase = (k, D, who, secs, put = () => ({ x: 0, y: 0, up: 0 }), each = () => {}) => { const dt = 1 / 60; for (let t = 0; t < secs; t += dt) { const q = who(t), a = TRACK.step(k, q, D, put(t), dt); k.vx += (a.vx - k.vx) * dt * 3.2; k.vz += (a.vz - k.vz) * dt * 3.2; D.x += k.vx * dt; D.z += k.vz * dt; D.y += a.vy * dt; D.h = a.h; each(t, q, a); } };
const along = (v, car) => t => ({ x: v * t, y: 0, z: 0, h: Math.PI / 2, v, vx: v, vz: 0, car });
test("Follow picks whoever's nearest the middle of the picture, not behind you, too far off, or behind a wall", () => { const eye = { x: 0, y: 2, z: 0, yaw: 0, pitch: 0 }, p = (x, z, o) => ({ x, y: 0, z, ...o });  // (yaw 0 looks towards -z)
  const mid = p(1, -20), side = p(12, -20), back = p(0, 10), far = p(0, -140), parked = p(0, -20, { still: true }); assert.equal(TRACK.pick([side, back, far, mid, parked], eye), mid); assert.equal(TRACK.pick([back, far], eye), null); assert.equal(TRACK.pick([mid, side], eye, q => q !== mid), side); assert.equal(TRACK.pick([mid], eye, () => false), null); });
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
