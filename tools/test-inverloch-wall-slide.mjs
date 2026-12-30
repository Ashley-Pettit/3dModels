// Flat against a wall, a car can turn off it (Ash, 30 December 2026: "when im flat against a building in my car, i cant turn left or right", and of the ways to put it right, "Slide off as you turn: the car shifts
// out just enough for its corner to clear"). The car's own contact code, out of app.html, driven for a few seconds beside the grid that stops it
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b, from = 0) => { const i = app.indexOf(a, from), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { invCivicCollision, townTrafficBodies: BODY, townTrafficSweep } = new Function(between("  // BEGIN GENERATED src/explore/collision.mjs", "  // END GENERATED src/explore/collision.mjs") + "\nreturn { invCivicCollision, townTrafficBodies, townTrafficSweep };")();
const step = app.indexOf("for (let n = Math.max(1, Math.ceil(Math.abs(v) * dt / 1.2))"), soft = between("const give = ", "\n"), contact = between("          const free = (x, z, h) => civicStep(x,z,h)", "        if (bump > 1.5) snd.thud(", step).replace(/\}\s*$/, "}");
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hit = new Function("C", "car", "civicStep", "roadFit", "trafficTravel", "SHAPE", "length", "str", "x", "z", "h", "d", "st", "wrap", `${soft} let bump = 0; const t = trafficTravel(x, z, h); for (let i = 0; i < 1; i++) {${contact}`);
const along = Math.PI / 2, WALL = [[-300, 0], [300, 0], [300, -10], [-300, -10]], FENCE = [[-300, 0], [300, 0], [300, -0.1], [-300, -0.1]], flip = ring => ring.map(([x, z]) => [x, -z]);
// drives along x beside what's there (its face at z = 0), `gap` off it: go is 1 ahead or -1 back, str the wheel. Gives where it was each frame, and never lets it into anything
function drive({ rings = [], cars = [], kind = "car", side = 1, gap = 0.002, go = 1, str, v = 0, fps = 60, secs = 2, max = Infinity }) {
  const [W, L] = BODY[kind], G = invCivicCollision((x, z) => [x, z], () => false), car = { x: 0, z: side * (W + gap), h: along, dir: along, v, steer: 0 }, log = [], dt = 1 / fps, still = o => ({ ...o, y: 0 }); for (const r of rings) G.polygon(r).firm = true;
  const civicStep = (x, z, h) => G.canDrive(car.x, car.z, car.h, x, z, h, L, W), roadFit = (x, z) => Math.abs(z) < max, travel = (x, z, h) => cars.reduce((t, o) => Math.min(t, townTrafficSweep(still(car), { x, y: 0, z, h }, BODY[kind], still(o), still(o), BODY.car)), 1);
  for (let i = 0; i < secs * fps; i++) { let u = car.v; u += (go > 0 ? 5 * (1 - Math.max(0, u) / 33) : u > 0.2 ? -11 : -3) * dt; car.v = u; car.steer += (str * 0.55 / (1 + (Math.abs(u) / 8) ** 2 * 1.2) - car.steer) * Math.min(1, dt * 7);
    const h = car.h - u / (kind === "bus" ? 6.4 : 2.6) * Math.tan(car.steer) * 2 * dt, d = car.dir + wrap(h - car.dir) * Math.min(1, dt * 10); hit({}, car, civicStep, roadFit, travel, [[0, 0]], L, str, car.x + Math.sin(d) * u * dt, car.z + Math.cos(d) * u * dt, h, d, dt, wrap);
    assert.equal(G.depth(car.x, car.z, car.h, L, W), 0, "into it"); log.push([car.x, car.z, car.h, car.v]); }
  return log; }
const round = log => wrap(log.at(-1)[2] - along) * 180 / Math.PI, when = (log, deg = 20) => log.findIndex(p => Math.abs(wrap(p[2] - along)) > deg * Math.PI / 180);

test("flat against a building or a fence it turns off it as soon as it would in the open: ahead or back, either side of it, from a stop or moving, at any frame rate", () => {
  for (const kind of ["car", "bus", "moto"]) for (const go of [1, -1]) for (const side of [1, -1]) for (const v of go > 0 ? [0, 3, 8, 16] : [0, -3]) for (const fps of [30, 60, 120]) { const o = { kind, go, side, str: side, v, fps }, open = when(drive(o)), say = `${kind} going ${go} at ${v}, side ${side}, ${fps} a second`; assert.ok(open > 0, say);
    for (const ring of [WALL, FENCE]) for (const gap of [0.0005, 0.004, 0.03]) { const i = when(drive({ ...o, gap, rings: [side > 0 ? ring : flip(ring)] })); assert.ok(i > 0 && i <= open + Math.ceil(fps * 0.05), `${say}: ${i} frames, ${open} in the open`); } }
});
test("it comes out smoothly, never faster than its corner swings", () => {
  for (const kind of ["car", "bus", "moto"]) for (const v of [0, 8, 16]) for (const fps of [30, 60, 120]) { const log = drive({ kind, v, fps, str: 1, rings: [WALL] }); for (let i = 1; i < log.length; i++) { const [a, b] = [log[i - 1], log[i]], moved = Math.hypot(b[0] - a[0], b[1] - a[1]), own = Math.abs(b[3]) / fps; assert.ok(moved <= own + BODY[kind][1] * Math.abs(wrap(b[2] - a[2])) + 0.0101, `${kind} at ${v}: ${moved} m in a frame, ${own} of it its speed`); } }
});
test("steering into the wall it doesn't climb off it, or crawl round", () => { for (const go of [1, -1]) for (const v of [0, 6]) { const log = drive({ go, v: go * v / (go < 0 ? 2 : 1), str: -1, rings: [WALL], secs: 1 }); assert.ok(Math.abs(round(log)) < 8, `${round(log)} degrees`); } });
test("with no room out there it stays put: a lane as wide as the car, a parked car alongside, and the edge of the road", () => {
  const W = BODY.car[0], lane = drive({ str: 1, rings: [WALL, [[-300, 2 * W + 0.03], [300, 2 * W + 0.03], [300, 9], [-300, 9]]] }); assert.ok(Math.abs(round(lane)) < 2, `${round(lane)} degrees in the lane`);
  const beside = drive({ str: 1, rings: [WALL], cars: [-5, 0, 5, 10, 15].map(x => ({ x, z: 3 * W + 0.05, h: along })) }); assert.ok(Math.abs(round(beside)) < 4 && beside.at(-1)[1] < W + 0.1, `${round(beside)} degrees beside the cars`);
  for (const p of drive({ str: 1, rings: [WALL], max: W + 0.2 })) assert.ok(p[1] < W + 0.2);
});
