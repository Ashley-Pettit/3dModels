// Sky view: a click on a place's floating name flies you there (Ash, 29 December 2026: "If I click Tennis Club & Oval, I should zoom there, maybe at back just a little & at a reduced height, but not on the
// ground, so I don't get lost"). The app's own sums, out of app.html
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
const { SKY_LOW, skyPlaceView } = new Function(`const bsClamp = (v, a, b) => Math.min(b, Math.max(a, v)); ${cut("  const SKY_LOW = 40;", "  function townRayAt(")} return { SKY_LOW, skyPlaceView };`)();
const flat = () => 10, view = (x, y, z, yaw = 0) => ({ pos: { x, y, z }, yaw, lim: [-9000, 9000, -9000, 9000], ceil: 6000 });
// (the model's own view of the Tennis Club & Oval: 243 m back and 151 m up)
const tennis = { name: "Tennis Club & Oval", tx: 460, tz: -1030, x: 502, y: 161, z: -791 }, off = (v, s = tennis) => Math.hypot(v.x - s.tx, v.z - s.tz), near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a}, not ${b}`);

test("you fly to it, a bit back and lower down, still facing the way you were, with it in the middle of the view", () => {
  for (const yaw of [0, 0.6, -2.5, 3.1, 7]) { const v = skyPlaceView(tennis, view(-300, 700, 900, yaw), flat); near(off(v), Math.hypot(42, 239)); near(v.y, 161); near(Math.sin(v.yaw - yaw), 0); near(Math.cos(v.yaw - yaw), 1); assert.equal(v.there, false);
    const c = Math.cos(v.pitch), k = off(v) / c; near(v.x - Math.sin(v.yaw) * c * k, tennis.tx); near(v.z - Math.cos(v.yaw) * c * k, tennis.tz); near(v.y + Math.sin(v.pitch) * k, 14); assert.ok(v.pitch < -0.4 && v.pitch > -0.7, "looking down at it, not straight down"); }
});
test("never higher than you were, and never on the ground", () => {
  for (const up of [5, 20, 60, 100, 150, 400, 3000]) { const v = skyPlaceView(tennis, view(-300, 10 + up, 900), flat); assert.ok(v.y - 10 <= Math.max(up, SKY_LOW) + 1e-9, `${up}: ${v.y - 10}`); assert.ok(v.y - 10 >= SKY_LOW - 1e-9, `${up}: ${v.y - 10}`); }
  const low = { ...tennis, x: 470, y: 12, z: -1000 }; assert.ok(skyPlaceView(low, view(0, 500, 0), flat).y >= 10 + SKY_LOW, "one the model looks at from the ground");
  assert.ok(skyPlaceView(tennis, view(-300, 700, 900), (x, z) => z > -900 ? 300 : 10).y >= 330, "nor into a hill you'd be over");
});
test("a phone held upright sees less to the sides, so it's half as far back again, from the same angle", () => {
  const v = skyPlaceView(tennis, view(-300, 700, 900), flat, 1.5); near(off(v), Math.hypot(42, 239) * 1.5); near(v.y - 10, 151 * 1.5); assert.ok(skyPlaceView(tennis, view(-300, 130, 900), flat, 1.5).y <= 130 + 1e-9, "still never higher than you were");
});
test("clicked again from there it comes in closer each time, then stops", () => {
  const F = view(-300, 700, 900); let was = Infinity, n = 0; for (;;) { const v = skyPlaceView(tennis, F, flat); if (!v) break; assert.equal(v.there, n > 0); assert.ok(off(v) < was * 0.9); was = off(v); Object.assign(F.pos, { x: v.x, y: v.y, z: v.z }); assert.ok(++n < 8); }
  assert.ok(n >= 3, `${n} times`); near(F.pos.y - 10, SKY_LOW, 1e-6); assert.ok(was > 50, "still back from it");
});
test("at the edge of the map it stays on the map, looking at the place", () => { const F = { ...view(0, 900, 0), lim: [-500, 500, -1100, -900] }, v = skyPlaceView(tennis, F, flat); assert.equal(v.z, -900); near(v.yaw, Math.atan2(v.x - 460, v.z + 1030)); });
test("it's Sky view's own click, before anything under the name, and adds no listener, timer or fetch", () => {
  const up = cut("          pointerup: e => { const p = ptrs.get(e.pointerId);", "          wheel: e => { if (T.walk) return;"), i = up.indexOf("if (!driveTap && flyToName(e)) return;"); assert.ok(i > 0 && i < up.indexOf("T.car?.skyClick?.(") && i < up.indexOf("(Google Earth: a double click zooms in"));
  const mine = cut("        let flew = null, lit = null;", "        const gest = {"); assert.ok(!/addEventListener|setTimeout|setInterval|fetch\(/.test(mine)); assert.match(mine, /if \(F\.joys\?\.some\(j => j\.held\(\)\)/, "never with a thumb on a stick"); assert.match(mine, /places\?\.\(\)\.some\([^\n]*\n[^\n]*< 40 \|\| \(flew\?\.name === s\.name && Math\.hypot\([^\n]*< 3\)\) return false; b \|\|= \{/, "a business's name still opens its card, once a click on it has flown you in");
});
test("the second of a double click doesn't stop it, and a stick, a key or a drag does", () => {
  const down = cut("          pointerdown: e => { clearTimeout(shopT);", "          pointermove: e =>"); assert.match(down, /if \(flew && ptrs\.size === 1 && T\.tween\?\.sky && e\.timeStamp - flew\.t < 450 [^\n]*again = true; e\.preventDefault\(\); return; \} T\.tween = null;/); assert.match(app, /if \(T\.admin\?\.up\(e\) \|\| p\?\.again\) return;/); assert.match(app, /p\.again = false; T\.tween = null; \}/);
  const hands = new Function("T", "F", cut("    if (T.tween?.sky && (F.vert", "\n") + "\nreturn !!T.tween;"), F = (o = {}) => ({ vert: 0, stick: { x: 0, y: 0 }, lookStick: { x: 0, y: 0 }, keys: new Set(), ...o });
  assert.equal(hands({ tween: { sky: true } }, F()), true); assert.equal(hands({ tween: { sky: true } }, F({ keys: new Set(["ControlLeft", "KeyF"]) })), true); assert.equal(hands({ tween: {} }, F({ vert: 1 })), true, "any other glide is as it was");
  for (const o of [{ vert: 1 }, { stick: { x: 0, y: -1 } }, { lookStick: { x: 1, y: 0 } }, { keys: new Set(["KeyW"]) }, { keys: new Set(["ArrowLeft"]) }, { keys: new Set(["Space"]) }]) assert.equal(hands({ tween: { sky: true } }, F(o)), false, JSON.stringify(o));
});
test("New to check has it in every town", () => { for (const n of ["INV_NEW", "MOO_NEW", "LOGAN_NEW"]) assert.match(cut(`  const ${n} = [`, "\n  ];"), /\["Click a place's name in Sky view", "[^"]+", -?[\d.]+, -?[\d.]+, -?[\d.]+, -?[\d.]+\]/, n); });
