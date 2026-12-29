// The plane rings (Inverloch's from Skip at the old airfield, Moorooka's from the pilot in Alexander Park): they only go up when you ask, the clock starts as you leave the ground, and the course can be flown.
// The page's own code, with a small stand-in town round it. Run: node --test tools/test-inverloch-plane-rings.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { STRIP, PLANE, TRACK } from "../town3d/inverloch-airfield.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { INV_SKY, SKIP } = new Function(cut("  const INV_SKY = {", "  const INV_POSSUM = {") + "return { INV_SKY, SKIP };")(), N = INV_SKY.n;

const town = (place, o = {}) => { const S = { toasts: [], perks: {}, aim: null, up: 0, ...o }, set = { setMatrix() {}, remove() { S.up--; } };
  const C = new Function("S", "T", "INV_SKY", "townPerks", "townPerkSet", "toast", "BS", "document", "$", `const C = {}, touch = !!S.touch, NONE = [], ground = () => 10, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), snd = { whoosh() {}, squeak() {} }, cube = () => ({}), ringMesh = () => ({}), planes = S.planes;
    const any = () => new Proxy(function () {}, { get: (t, k) => k === "elements" ? [] : any(), apply: () => any(), construct: () => any() }), M = any(), V = any(), Q = any(), E = any(), THREE = any(), m = { addParts: () => (S.up++, S.set) }; let gamesOff = !!S.off, veh = S.veh || null;
    ${cut("    let sky = null, skyParts = null, skyNext = null;", "    let skyNav = null;")} const skyNav = null, skyNavShow = () => {}; ${cut("    const skyDraw = () => {", "    const startMission = () => {")}
    return Object.assign(C, { tick: skyTick, sky: () => sky, ride: v => { veh = v; }, N: SKY_N, T: SKY_T, R: SKY_R });`)
    (Object.assign(S, { set, planes: S.planes || [{ x: PLANE[0], z: PLANE[1], h: -Math.PI / 2 }] }), Object.assign({ cfg: { place }, aimAt: a => { S.aim = a; }, guideTo: (...a) => { S.guide = a; }, car: { goldSpot: () => ({ x: 1, z: 2 }) } }, S.T), INV_SKY, () => S.perks, (k, v) => { S.perks[k] = v; }, t => S.toasts.push(t), {}, {}, () => null);
  return { S, C }; };
const plane = (S, o) => Object.assign(S.planes[0], { y: 10, p: 0, air: false }, o);

test("they never start by themselves, however often you take off", () => { for (const place of ["inv", "moo"]) { const { S, C } = town(place, { perks: { skyRings: true } }), P = plane(S, { air: true, y: 90 }); C.ride("plane"); for (let i = 0; i < 400; i++) { P.air = i % 40 > 3; assert.equal(C.tick(P, .05), ""); } assert.equal(C.sky(), null); assert.equal(S.up, 0); assert.deepEqual(S.toasts, []); }
  assert.ok(!/skyRings/.test(app), "and there's no asking for them every time"); });

test("ask Skip and all ten are up, the arrow goes to the plane, and the clock waits till you're off the ground", () => { const { S, C } = town("inv"); assert.equal(C.skyGo(SKIP), null); assert.equal(S.up, 2); assert.equal(C.sky().rings.length, 10); assert.equal(S.aim.label, "The plane"); assert.equal(C.skyWord().on, true);
  const P = plane(S); C.ride("plane"); for (let i = 0; i < 200; i++) C.tick(P, .1); assert.equal(C.sky().t, C.T, "20 s on the grass costs nothing"); assert.equal(S.aim.label, "Ring 1 of 10");
  P.air = true; C.tick(P, .1); C.tick(P, .1); assert.ok(C.sky().t < C.T); });

test("through all ten in order, and your best is kept", () => { const { S, C } = town("inv"); for (const [dt, best] of [[10, 100], [12, 100], [8, 80]]) { C.ride(null); assert.equal(C.skyGo(SKIP), null); C.ride("plane"); const P = plane(S, { air: true });
    Object.assign(P, { x: N[4][0], z: N[4][1], y: 10 + N[4][2] }); C.tick(P, 0); assert.equal(C.sky().at, 0, "not out of order");
    for (const [x, z, up] of N) { Object.assign(P, { x, z, y: 10 + up }); C.tick(P, dt); } assert.equal(C.sky(), null, "done"); assert.equal(S.up, 0); assert.equal(S.perks.skyBest, best); }
  assert.match(S.toasts.at(-1), /1:20/); assert.equal(C.skyWord().best, "1:20"); assert.equal(S.guide, undefined, "no golden prize here: the possum's mission keeps that"); });

test("out of time, a race, Escape Artist, or never taking off: down they come", () => { { const { S, C } = town("inv"); C.skyGo(SKIP); C.ride("plane"); const P = plane(S, { air: true }); C.tick(P, C.T + 1); assert.equal(C.sky(), null); assert.match(S.toasts.at(-1), /Skip at the old airfield/); }
  for (const g of ["race", "tag"]) { const T = {}, { S, C } = town("inv", { T }); C.skyGo(SKIP); C.skyMind(0); assert.ok(C.sky()); }
  for (const g of ["race", "tag"]) { const on = { v: false }, { S, C } = town("inv", { T: { [g]: { active: () => on.v } } }); C.skyGo(SKIP); on.v = true; C.skyMind(0); assert.equal(C.sky(), null, g); assert.match(C.skyGo(SKIP), /in a game/); assert.equal(S.up, 0); }
  { const { S, C } = town("inv"); C.skyGo(SKIP); C.skyMind(performance.now() + 200000); assert.ok(C.sky()); C.skyMind(performance.now() + 250000); assert.equal(C.sky(), null); assert.equal(S.aim, null); } });

test("not with Games off, from a car, or when the plane's gone", () => { assert.match(town("inv", { off: true }).C.skyGo(SKIP), /Games are off/); assert.match(town("inv", { veh: "car" }).C.skyGo(SKIP), /Hop out/);
  for (const o of [{ takenBy: "x" }, { heli: true }, { gold: true }, { x: -5269, z: -2026 }]) assert.match(town("inv", { planes: [{ x: PLANE[0], z: PLANE[1], h: 0, ...o }] }).C.skyGo(SKIP), /out just now/); });

test("Moorooka's pilot does the same, with the golden prize as it was", () => { const { S, C } = town("moo", { planes: [{ x: -254, z: 462, h: 0 }] }); assert.equal(C.skyGo({ x: -254, z: 469.8 }), null); C.ride("plane"); const P = plane(S, { air: true }); for (const r of [...C.sky().rings]) { Object.assign(P, { x: r.x, z: r.z, y: r.y }); C.tick(P, 1); } assert.equal(C.sky(), null); assert.match(S.guide[2], /^Golden/); });

test("Inverloch's course: gentle enough to fly, long enough to be a flight, and inside the time", () => { const L = [[PLANE[0], PLANE[1], 0], ...N]; let d = 0, h = -Math.PI / 2; assert.equal(N.length, 10);
  for (let i = 1; i < L.length; i++) { const [x0, z0, y0] = L[i - 1], [x, z, y] = L[i], q = Math.hypot(x - x0, z - z0), w = Math.atan2(x - x0, z - z0), turn = Math.abs(Math.atan2(Math.sin(w - h), Math.cos(w - h))); d += q; assert.ok(q > 450 && q < 1200, `ring ${i}: ${q.toFixed(0)} m on`); assert.ok(turn < 1.35, `ring ${i}: a ${(turn * 57.3).toFixed(0)} degree turn`); assert.ok(Math.abs(y - y0) / q < .15, `ring ${i}: too steep`); assert.ok(y >= 20, `ring ${i}: clear of roofs and trees`); h = w; }
  const secs = d / 62; assert.ok(d > 7000 && d < 10000, `${d}`); assert.ok(INV_SKY.secs > secs * 1.3 && INV_SKY.secs < secs * 1.7, `${secs.toFixed(0)} s flat out, ${INV_SKY.secs} s given`);
  const [x, z] = N.at(-1); assert.ok(x > STRIP[0] && x < STRIP[1] + 200 && z > STRIP[2] - 5 && z < STRIP[3], "the last is over the strip"); });

test("Skip stands on the grass by the plane, clear of its wing, its way out and the track", () => { assert.ok(SKIP.z > STRIP[2] && SKIP.z < STRIP[3] && SKIP.x > STRIP[0] && SKIP.x < STRIP[1]); assert.ok(SKIP.z - PLANE[1] > 5.5 + 2, "clear of the wing"); assert.ok(Math.hypot(SKIP.x - PLANE[0], SKIP.z - PLANE[1]) < 15); assert.ok(TRACK[0] < TRACK[1]);
  assert.ok(app.includes('car === "skip"') && app.includes(", SKIP]")); for (const k of ["INV_NEW", "MOO_NEW"]) assert.match(cut(`  const ${k} = [`, "\n  ];"), /plane rings|sky rings only when you ask/i); assert.match(cut("          T.gps.games = () => {", "          T.gps.extras = "), /"Plane rings"/); });
