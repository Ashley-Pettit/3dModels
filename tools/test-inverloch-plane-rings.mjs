// The plane rings (Inverloch's from Skip at the old airfield, Moorooka's from the pilot in Alexander Park): they only go up when you ask, the clock starts as you leave the ground, and the course can be flown.
// The page's own code, with a small stand-in town round it. Run: node --test tools/test-inverloch-plane-rings.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { STRIP, PLANE, TRACK } from "../town3d/inverloch-airfield.mjs"; import { NEST } from "../town3d/inverloch-coast.mjs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { INV_SKY, SKIP } = new Function(cut("  const INV_SKY = {", "  const INV_POSSUM = {") + "return { INV_SKY, SKIP };")(), N = INV_SKY.n;

const town = (place, o = {}) => { const S = { toasts: [], perks: {}, aim: null, up: 0, ...o }, set = { setMatrix() {}, remove() { S.up--; } };
  const C = new Function("S", "T", "INV_SKY", "SKIP", "townPerks", "townPerkSet", "toast", "BS", "document", "$", `const C = {}, touch = !!S.touch, NONE = [], ground = () => 10, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), snd = { whoosh() {}, squeak() {} }, lie = () => [10, 0, 0], showPlane = () => {}, gBurst = () => {}, plane = null, cube = () => ({}), ringMesh = () => ({}), planes = S.planes;
    const any = () => new Proxy(function () {}, { get: (t, k) => k === "elements" ? [] : any(), apply: () => any(), construct: () => any() }), M = any(), V = any(), Q = any(), E = any(), THREE = any(), m = { addParts: () => (S.up++, S.set) }; let gamesOff = !!S.off, veh = S.veh || null;
    ${cut("    let sky = null, skyParts = null, skyNext = null;", "    let skyNav = null;")} const skyNav = null, skyNavShow = () => {}; ${cut("    const skyDraw = () => {", "    const startMission = () => {")}
    return Object.assign(C, { tick: skyTick, home: skyHome, sky: () => sky, ride: v => { veh = v; }, N: SKY_N, T: SKY_T, R: SKY_R });`)
    (Object.assign(S, { set, planes: S.planes || [{ x: PLANE[0], z: PLANE[1], h: -Math.PI / 2, home: { x: PLANE[0], z: PLANE[1], h: -Math.PI / 2 } }] }), Object.assign({ cfg: { place }, aimAt: a => { S.aim = a; }, guideTo: (...a) => { S.guide = a; }, car: { goldSpot: () => ({ x: 1, z: 2 }) } }, S.T), INV_SKY, SKIP, () => S.perks, (k, v) => { S.perks[k] = v; }, t => S.toasts.push(t), {}, {}, () => null);
  return { S, C }; };
const plane = (S, o) => Object.assign(S.planes[0], { y: 10, p: 0, air: false }, o);

test("they never start by themselves, however often you take off", () => { for (const place of ["inv", "moo"]) { const { S, C } = town(place, { perks: { skyRings: true } }), P = plane(S, { air: true, y: 90 }); C.ride("plane"); for (let i = 0; i < 400; i++) { P.air = i % 40 > 3; assert.equal(C.tick(P, .05), ""); } assert.equal(C.sky(), null); assert.equal(S.up, 0); assert.deepEqual(S.toasts, []); }
  assert.ok(!/skyRings/.test(app), "and there's no asking for them every time"); });

test("ask Skip and all ten are up, the arrow goes to the plane, and the clock waits till you're off the ground", () => { const { S, C } = town("inv"); assert.equal(C.skyGo(SKIP), null); assert.equal(S.up, 2); assert.equal(C.sky().rings.length, 10); assert.equal(S.aim.label, "The plane"); assert.equal(C.skyWord().on, true);
  const P = plane(S); C.ride("plane"); for (let i = 0; i < 200; i++) C.tick(P, .1); assert.equal(C.sky().t, C.T, "20 s on the grass costs nothing"); assert.equal(S.aim.label, "Ring 1 of 10");
  P.air = true; C.tick(P, .1); C.tick(P, .1); assert.ok(C.sky().t < C.T); });

test("through all ten in order, and your best is kept", () => { const { S, C } = town("inv"); for (const [dt, best] of [[10, 100], [12, 100], [8, 80]]) { C.ride(null); assert.equal(C.skyGo(SKIP), null); assert.equal(S.planes[0].x, PLANE[0], "his plane's back, though you left it at Eagles Nest"); C.ride("plane"); const P = plane(S, { air: true });
    Object.assign(P, { x: N[4][0], z: N[4][1], y: 10 + N[4][2] }); C.tick(P, 0); assert.equal(C.sky().at, 0, "not out of order");
    for (const [x, z, up] of N) { Object.assign(P, { x, z, y: 10 + up }); C.tick(P, dt); } assert.equal(C.sky(), null, "done"); assert.equal(S.up, 0); assert.equal(S.perks.skyBest2, best); }
  assert.match(S.toasts.at(-1), /1:20/); assert.equal(C.skyWord().best, "1:20"); assert.match(S.toasts.at(-1), /golden plane for you/); assert.equal(S.guide, undefined, "nothing leads you back: it's up to you"); });

test("out of time, a race, Escape Artist, or never taking off: down they come", () => { { const { S, C } = town("inv"); C.skyGo(SKIP); C.ride("plane"); const P = plane(S, { air: true }); C.tick(P, C.T + 1); assert.equal(C.sky(), null); assert.match(S.toasts.at(-1), /Skip at the old airfield/); }
  for (const g of ["race", "tag"]) { const T = {}, { S, C } = town("inv", { T }); C.skyGo(SKIP); C.skyMind(0); assert.ok(C.sky()); }
  for (const g of ["race", "tag"]) { const on = { v: false }, { S, C } = town("inv", { T: { [g]: { active: () => on.v } } }); C.skyGo(SKIP); on.v = true; C.skyMind(0); assert.equal(C.sky(), null, g); assert.match(C.skyGo(SKIP), /in a game/); assert.equal(S.up, 0); }
  { const { S, C } = town("inv"); C.skyGo(SKIP); C.skyMind(performance.now() + 200000); assert.ok(C.sky()); C.skyMind(performance.now() + 250000); assert.equal(C.sky(), null); assert.equal(S.aim, null); } });

test("not with Games off, from a car, or when the plane's gone", () => { assert.match(town("inv", { off: true }).C.skyGo(SKIP), /Games are off/); assert.match(town("inv", { veh: "car" }).C.skyGo(SKIP), /Hop out/);
  for (const o of [{ takenBy: "x" }, { heli: true }, { gold: true }, { x: -5269, z: -2026 }]) assert.match(town("inv", { planes: [{ x: PLANE[0], z: PLANE[1], h: 0, ...o }] }).C.skyGo(SKIP), /out just now/); });

test("Moorooka's pilot does the same, with the golden prize as it was", () => { const { S, C } = town("moo", { planes: [{ x: -254, z: 462, h: 0 }] }); assert.equal(C.skyGo({ x: -254, z: 469.8 }), null); C.ride("plane"); const P = plane(S, { air: true }); for (const r of [...C.sky().rings]) { Object.assign(P, { x: r.x, z: r.z, y: r.y }); C.tick(P, 1); } assert.equal(C.sky(), null); assert.match(S.guide[2], /^Golden/); });

test("Inverloch's course: gentle enough to fly, long enough to be a flight, and inside the time", () => { const L = [[PLANE[0], PLANE[1], 0], ...N]; let d = 0, h = -Math.PI / 2; assert.equal(N.length, 10);
  for (let i = 1; i < L.length; i++) { const [x0, z0, y0] = L[i - 1], [x, z, y] = L[i], q = Math.hypot(x - x0, z - z0), w = Math.atan2(x - x0, z - z0), turn = Math.abs(Math.atan2(Math.sin(w - h), Math.cos(w - h))); d += q; assert.ok(q > 450 && q < 2150, `ring ${i}: ${q.toFixed(0)} m on`); assert.ok(turn < (q > 500 ? 1.8 : 1.35), `ring ${i}: a ${(turn * 57.3).toFixed(0)} degree turn`); assert.ok(Math.abs(y - y0) / q < .15, `ring ${i}: too steep`); assert.ok(y >= 20, `ring ${i}: clear of roofs and trees`); h = w; }
  const secs = d / 62; assert.ok(d > 9000 && d < 12000, `${d}`); assert.ok(INV_SKY.secs > secs * 1.3 && INV_SKY.secs < secs * 1.7, `${secs.toFixed(0)} s flat out, ${INV_SKY.secs} s given`);
  const [x, z] = N.at(-1); assert.ok(Math.hypot(x - NEST.x, z - NEST.z) < 20, "the last is over Eagles Nest, not back at the strip"); assert.ok(N.every(n => n[3]), "each is over something with a name"); });

test("fly back to Skip and the golden plane's yours, once, for good", () => { const gold = () => ({ gold: true, locked: true, x: -260, z: -1425, h: 0 }), two = () => [{ x: 0, z: 0, h: 0 }, gold()], fly = C => { C.skyGo(SKIP); C.ride("plane"); }; const G = INV_SKY.gold;
  { const { S, C } = town("inv", { planes: two() }); S.planes[0].x = PLANE[0]; S.planes[0].z = PLANE[1]; const P = S.planes[0], g = S.planes[1]; assert.equal(C.skyPrize(), false, "not before you've flown them"); fly(C); P.air = true; P.v = 60; for (const [x, z, up] of N) { Object.assign(P, { x, z, y: 10 + up }); C.tick(P, 10); } assert.equal(g.locked, true, "not just for the rings");
    Object.assign(P, { x: SKIP.x - 20, z: PLANE[1], y: 10 }); C.home(P); assert.equal(g.locked, true, "not flying over"); P.air = false; P.v = 20; C.home(P); assert.equal(g.locked, true, "nor rolling past"); P.v = 1; C.home(P); assert.equal(g.locked, false); assert.equal(S.perks.skyGold, true); assert.equal(g.z, G.z); assert.ok(Math.hypot(g.x - P.x, g.z - P.z) > 13); assert.match(S.toasts.at(-1), /golden plane's yours/);
    const n = S.toasts.length; C.home(P); assert.equal(C.skyPrize(), false); assert.equal(S.toasts.length, n); assert.equal(C.skyWord().gold, true); C.ride(null); Object.assign(P, { x: -5107, z: 3795 }); assert.equal(C.skyGo(SKIP), null, "his own plane left at Eagles Nest: the golden one will do"); }
  { const { S, C } = town("inv", { planes: two(), perks: { skyBest2: 200 } }); S.planes[0].x = G.x[0]; S.planes[0].z = G.z; assert.equal(C.skyPrize(), true, "another visit, on foot"); assert.equal(S.planes[1].x, G.x[1], "clear of one that's in its place"); }
  for (const o of [{ off: true }, { T: { race: { active: () => true } } }, { T: { tag: { active: () => true } } }]) assert.equal(town("inv", { planes: two(), perks: { skyBest2: 200 }, ...o }).C.skyPrize(), false);
  assert.equal(town("moo", { planes: two(), perks: { skyBest2: 200 } }).C.skyPrize(), false, "Inverloch only");
  for (const x of G.x) assert.ok(x - 5 > STRIP[0] && x + 5 < STRIP[1] && G.z - 5.5 > STRIP[2] && PLANE[1] - G.z > 5.5 * 2 + 2, "inside the fence, clear of Skip's own plane"); });

test("the golden plane rolls right round on X or its button, in Inverloch", () => { assert.match(app, /const canRoll = \(\) => T\.cfg\?\.place === "inv" && veh === "plane"/); assert.ok(app.includes("canSpin() || canRoll()) F.flip = true;")); assert.ok(app.includes("P.trick = { t: 0, turns: 1 }; gBurst(P, 2, 6, 1);")); assert.match(app, /gold: \[20, "Golden car, plane and helicopter are better by"/); });

test("Skip stands on the grass by the plane, clear of its wing, its way out and the track", () => { assert.ok(SKIP.z > STRIP[2] && SKIP.z < STRIP[3] && SKIP.x > STRIP[0] && SKIP.x < STRIP[1]); assert.ok(SKIP.z - PLANE[1] > 5.5 + 2, "clear of the wing"); assert.ok(Math.hypot(SKIP.x - PLANE[0], SKIP.z - PLANE[1]) < 15); assert.ok(TRACK[0] < TRACK[1]);
  assert.ok(app.includes('car === "skip"') && app.includes(", SKIP]")); for (const k of ["INV_NEW", "MOO_NEW"]) assert.match(cut(`  const ${k} = [`, "\n  ];"), /plane rings|sky rings only when you ask/i); assert.match(cut("          T.gps.games = () => {", "          T.gps.extras = "), /"Plane rings"/); });
