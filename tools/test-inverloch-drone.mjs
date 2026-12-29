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
  for (const s of ["Math.floor(D.spin) % 4 * Math.PI / 2", "Math.floor(now / 34) % 4 * Math.PI / 2"]) assert.ok(app.includes(s), s); assert.match(app, /hideAll\(at, 3\)/); });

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
  assert.match(app, /for \(const D of drones\) if \(D\.remoteMesh && !D\.takenBy\)/); assert.ok(app.includes('veh = "drone"; dr = c.remote;')); });
