// A tap or a click to walk: you turn to face the spot, and then you're off (Ash, 29 December 2026: "Let's make the pivot instead the person faces the direction and then walks. Make it feel
// intuitive and nice"). The same on a phone and a computer. It used to swing on past the spot on purpose, up to 99 degrees with a phone on its side. The app's own sums, out of app.html
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), between = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { goPace, goDash, GO_FAR, GO_NEAR, GO_EASE, goFace, goYaw, goEase, goSwing, goOver, GO_OVER, GO_OVER_MOST } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${between("  const GO_TURN = 1.2", "  // on foot where a town makes its walls solid")} return { goPace, goDash, GO_FAR, GO_NEAR, GO_EASE, goFace, goYaw, goEase, goSwing, goOver, GO_OVER, GO_OVER_MOST };`)();
const D = 180 / Math.PI, FOV = 60, sides = Array.from({ length: 101 }, (_, i) => i / 100), SCREENS = { "a phone upright": 390 / 844, "a phone on its side": 844 / 390, "4:3": 4 / 3, "16:9": 16 / 9, "21:9": 21 / 9, "32:9": 32 / 9 };
// how far round a spot is, this far out to the side (0 the middle, 1 the edge) of a screen this wide for its height
const round = (side, wide) => Math.atan(side * Math.tan(FOV / 2 / D) * wide);

test("wherever you tap or click, you end up facing the spot itself, and the view never goes past it on the way", () => {
  for (const [name, wide] of Object.entries(SCREENS)) for (const s of sides) for (const k of [1, -1]) { const t = k * round(s, wide), Q = { y0: 1, ...goFace(t) }; assert.equal(Q.turn, t); assert.equal(goYaw(Q, 0), 1); assert.ok(Math.abs(goYaw(Q, 1) - 1 - t) < 1e-12, `${name}, ${s}`);
    let last = 0; for (let p = 0; p <= 1.0001; p += 0.02) { const y = k * (goYaw(Q, Math.min(1, p)) - 1); assert.ok(y >= last - 1e-9 && y <= Math.abs(t) + 1e-9, `${name}, ${s}, ${p}`); last = y; } }
});
test("quite fast, but soft: a bit over half a second at most across any screen, and it starts and stops gently", () => {
  for (const [name, wide] of Object.entries(SCREENS)) for (const s of sides.filter(s => s > 0.1)) { const t = round(s, wide), Q = { y0: 0, ...goFace(t) }; assert.ok(Q.secs >= 0.22 && Q.secs < 0.56, `${name}, ${s}: ${Q.secs} s`);
    // (60 frames a second: how far the view turns in each, in degrees. It was 5 in every one of them at first, and stopped dead)
    const at = i => goYaw(Q, Math.min(1, i / 60 / Q.secs)) * D, step = Array.from({ length: Math.ceil(Q.secs * 60) }, (_, i) => at(i + 1) - at(i)), most = Math.max(...step); assert.ok(most < 3.2, `${name}, ${s}: ${most}`); assert.ok(step[0] < most * 0.5 && step.at(-1) < most * 0.35, `${name}, ${s}: gently in, and gently out`); }
  // (right behind you, looking down at your feet: longer, so it's no whip)
  assert.equal(goFace(Math.PI).secs, 0.5 * Math.sqrt(Math.PI)); assert.ok(goFace(-0.001).secs === 0.22 && goFace(0).secs === 0.22);
});
// (Ash, that evening: "Add back a slight over pivot only to mobile on portrait mode")
test("a finger on a phone held upright goes a little past the spot, and nothing else does", () => {
  const on = (w, h, mouse) => { globalThis.innerWidth = w; globalThis.innerHeight = h; return goOver(mouse); }; assert.equal(on(390, 664, false), GO_OVER); assert.equal(on(844, 340, false), 0, "a phone on its side"); assert.equal(on(390, 664, true), 0, "a mouse"); assert.equal(on(1920, 1080, true), 0);
  for (const wide of [390 / 844, 390 / 664]) for (const s of sides.filter(s => s > 0)) for (const k of [1, -1]) { const t = k * round(s, wide), Q = { y0: 0, ...goFace(t, GO_OVER) }, past = (Math.abs(Q.turn) - Math.abs(t)) * D; assert.equal(Q.spot, t); assert.equal(Math.sign(Q.turn), k); assert.ok(past > 0 && past <= 9 + 1e-9 && past <= Math.abs(t) * D * GO_OVER + 1e-9, `${s}: ${past}`); assert.ok(Q.secs < 0.36, `${s}: ${Q.secs} s`);
    // (once you're off you stay off: as it goes on past, you're never further from facing the spot than you set off at)
    let going = false; for (let p = 0; p <= 1.0001; p += 0.01) { const off = Math.abs(t - goYaw(Q, Math.min(1, p))); if (off <= GO_NEAR) going = true; else assert.ok(!going, `${s}, ${p}`); } assert.ok(going); }
  const edge = goFace(round(1, 390 / 844), GO_OVER), past = (edge.turn - edge.spot) * D; assert.ok(past > 6 && past < 9, `${past} degrees at the edge`); assert.ok(GO_OVER_MOST < GO_NEAR); assert.equal(goFace(Math.PI, GO_OVER).turn, Math.PI + GO_OVER_MOST);
});
test("a finger's tap and a mouse's click turn you by the same sums", () => {
  assert.ok(app.includes("Object.assign(G, goFace(t, goOver(G.mouse)));")); assert.ok(app.includes("F.faceTo = { y0: F.yaw, p: 0, ...goFace(Math.atan2(Math.sin(t), Math.cos(t)), goOver(mouse)) }; return; }"), "with nowhere to walk to, you still turn to face it"); for (const gone of ["goGain", "GO_PAST", "GO_MID"]) assert.ok(!app.includes(gone), gone);
  assert.ok(app.includes("via, look: hit.look, last: [F.pos.x, F.pos.z], stuck: 0, mouse };"), "a walk round a house's corners turns the view its own way");
});
test("standing still, you face it first and then you're off, building up to speed. On the move you don't stop, and only slow for a sharp turn", () => {
  assert.ok(app.includes("G.wait = Math.hypot(...(F.wv || [0, 0])) < 2;")); assert.ok(app.includes("if (G.wait && off > GO_NEAR) go = null; else { go[2] *= G.wait ? Math.min(1, (G.on = (G.on || 0) + lk) / GO_EASE) : goPace(off);")); assert.ok(Math.abs(GO_NEAR * D - 10) < 1e-9 && GO_EASE === 0.25);
  for (const a of [0, 10, 25, 40]) assert.equal(goPace(a / D), 1, `${a} degrees`); let last = 1; for (let a = 40; a <= 180; a += 5) { const v = goPace(a / D); assert.ok(v <= last && v >= 0.2, `${a}: ${v}`); last = v; } assert.ok(goPace(90 / D) < 0.5, "a right angle");
  // (a thumb, or a drag, has the view from then on, and you're off at once)
  assert.ok(app.includes("if (F.drag || looking) G.keep = true;")); assert.ok(app.includes("const off = G.keep ? 0 : Math.abs(G.y0 + G.spot - F.yaw);")); assert.ok(app.includes("if (!F.walk || kb || moving || looking || F.drag) F.faceTo = null;"));
});
// (Ash, the same day: "Regarding auto walking. If I click far into the distance, plz auto sprint")
// (and "sprint is a little bit too fast": it was half as fast again)
test("a click a long way off is 30% faster, and back to the walk before you get there", () => {
  assert.equal(GO_FAR, 30); for (const d of [10, 30, 200]) assert.equal(goDash(d), 1.3); for (const d of [0, 0.5, 1.5, 3]) assert.equal(goDash(d), 1); let last = 1; for (let d = 3; d <= 10; d += 0.25) { assert.ok(goDash(d) >= last); last = goDash(d); }
  assert.ok(app.includes("G.far = !!G.mouse && gd >= GO_FAR;"), "a mouse's click only"); assert.ok(/const dash = G\.far && [^;]*!BS\.town\?\.tag\?\.active\?\.\(\) \? goDash\(gd\) : 1;/.test(app), "and not in Escape Artist");
});
test("clicked again part way round, the turn carries on from the speed it was going, and never past the spot", () => {
  assert.ok(app.includes("G.m = bsClamp((F.goV || 0) * G.secs / (G.turn || 1e-6), -0.7, 1.6);")); const ps = Array.from({ length: 201 }, (_, i) => i / 200);
  for (const m of [0, 0.5, 1, 1.6]) { let last = 0; for (const p of ps) { const y = goSwing(p, m); assert.ok(y >= last - 1e-9 && y <= 1 + 1e-9, `${m} at ${p}: ${y}`); last = y; } assert.ok(Math.abs(goSwing(1e-6, m) / 1e-6 - m) < 0.01, "from the speed it had"); }
  for (const p of ps) assert.ok(goSwing(p, -0.7) > -0.02, "turning the other way, it's hardly carried on the wrong way at all"); assert.equal(goSwing(1, -0.7), 1);
});
// (Ash, the same night: "there is a bug with click to walk, it's not walking exactly where i click, feels like maybe is trying to drive like a car")
const { goSpot } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${between("  const GO_TURN = 1.2", "  // on foot where a town makes its walls solid")} return { goSpot };`)(), { invCivicCollision } = await import("../src/explore/collision.mjs");
const EYE = 1.9, me = { x: 0, y: EYE, z: 0 }, aim = (x, y, z, from = me) => { const d = [x - from.x, y - from.y, z - from.z], l = Math.hypot(...d); return { ...from, dx: d[0] / l, dy: d[1] / l, dz: d[2] / l }; }, off = (p, x, z) => Math.hypot(p.x - x, p.z - z), flat = () => 0, town = (...boxes) => { const G = invCivicCollision((x, z) => [x, z], () => false); for (const [x, z, w, l, car] of boxes) { const B = G.box(x, z, 0, w, l); if (car) B.car = true; } return G; };
test("you're sent to the spot you clicked on the paving, to the centimetre, near or far", () => {
  const pave = () => 0.3; for (const d of [1.5, 4, 11, 24, 37, 80]) for (const a of [0, 0.7, 2.5, 4.4]) { const x = Math.sin(a) * d, z = Math.cos(a) * d, { ground, wall } = goSpot(aim(x, 0.3, z), me, { stand: pave, bare: flat }); assert.ok(off(ground, x, z) < 0.02, `${d} m off, out by ${off(ground, x, z).toFixed(3)}`); assert.equal(wall, null); }
  // (as it was: the bare ground under it)
  const was = goSpot(aim(0, 0.3, 24), me, { stand: flat }).ground; assert.ok(off(was, 0, 24) > 4, "a fifth too far");
  // up a kerb and down a step: whichever you clicked
  const kerb = (x, z) => z > 10 ? 0.15 : 0; assert.ok(off(goSpot(aim(0, 0, 9), me, { stand: kerb }).ground, 0, 9) < 0.02); assert.ok(off(goSpot(aim(1, 0.15, 14), me, { stand: kerb }).ground, 1, 14) < 0.02); assert.equal(goSpot(aim(0, 3, 10), me, { stand: flat }).ground, null, "the sky isn't anywhere"); });
test("a click on a house takes you to its wall, wherever on it you click, and never through it", () => {
  const grid = town([0, 15, 12, 10]); for (const [x, y] of [[0, 0.4], [3, 1.2], [-4, 2.4], [2, 5]]) { const { wall } = goSpot(aim(x, y, 10), me, { stand: flat, grid }); assert.ok(wall && Math.abs(wall.z - 9.55) < 0.1 && Math.abs(wall.x - x * 0.955) < 0.2, `${x}, ${y}: ${JSON.stringify(wall)}`); }
  const past = goSpot(aim(21, 0, 30), me, { stand: flat, grid }); assert.equal(past.wall, null, "beside it, to the ground behind"); assert.ok(off(past.ground, 21, 30) < 0.02); });
test("a fence: clicked on, you go up to it. Seen over with a way round, you carry on", () => {
  const long = town([0, 8, 40, 0.1]), end = town([-5.2, 8, 10, 0.1]); assert.ok(Math.abs(goSpot(aim(0, 0.6, 8), me, { stand: flat, grid: long }).wall.z - 7.5) < 0.1);
  assert.ok(goSpot(aim(0, 0, 30), me, { stand: flat, grid: long }).wall, "over a long one: there's no way through, so up to it"); assert.equal(goSpot(aim(0, 0, 30), me, { stand: flat, grid: end }).wall, null, "past the end of one"); assert.equal(goSpot(aim(0, 0, 6), me, { stand: flat, grid: long }).wall, null, "short of it"); });
test("a parked car: up beside it, or over it to the ground behind", () => { const grid = town([0, 10, 1.8, 4.4, true]); assert.ok(Math.abs(goSpot(aim(0, 0.8, 7.8), me, { stand: flat, grid }).wall.z - 7.35) < 0.1); assert.equal(goSpot(aim(0, 1.6, 7.8), me, { stand: flat, grid }).wall, null); });
test("a tree's trunk, a wall you're up against or a house behind the camera aren't in the way", () => {
  const G = invCivicCollision((x, z) => [x, z], () => false); G.plant(0, 6, 0.4); assert.equal(goSpot(aim(0, 0, 20), me, { stand: flat, grid: G }).wall, null); assert.equal(goSpot(aim(0, 0, 20), me, { stand: flat, grid: town([0, 0, 6, 6]) }).wall, null, "inside something: out you go");
  // zoomed out: the eye's 12 m behind you, on the other side of a house
  const eye = { x: 0, y: 6, z: -12 }; const { ground, wall } = goSpot(aim(0, 0, 9, eye), me, { stand: flat, grid: town([0, -7, 8, 6]) }); assert.equal(wall, null); assert.ok(off(ground, 0, 9) < 0.02); });
test("the first thing a line meets, the nearest of several, from any side", () => { const G = town([0, 10, 4, 2], [0, 20, 4, 2]), any = () => true; assert.ok(Math.abs(G.trace(0, 0, 0, 40, any).t * 40 - 9) < 1e-9); assert.ok(Math.abs(G.trace(0, 40, 0, 0, any).t * 40 - 19) < 1e-9); assert.equal(G.trace(5, 0, 5, 40, any), null); assert.ok(Math.abs(G.trace(0, 0, 0, 40, (B, t) => t > .3).t * 40 - 19) < 1e-9, "one that doesn't count is passed over"); assert.equal(G.trace(0, 0, 0, 5, any), null, "too short to get there"); });
