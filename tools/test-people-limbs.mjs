// Everybody has arms and legs (Ash, 23 December 2026: "can you add arms and legs to the people. some missing legs"). Run with node --test tools/test-people-limbs.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const at = f => new URL(`../${f}`, import.meta.url), app = fs.readFileSync(at("app.html"), "utf8");

test("a walker is five parts: a body, two arms hanging from the shoulder and two legs from the hip", () => {
  const i = app.indexOf("  function townPlaneParts("), src = app.slice(i, app.indexOf("\n  }\n", i) + 4), parts = new Function("townLookOf", "TOWN_OUTFITS", "TOWN_HAIRC", src + "; return townPlaneParts;")(() => ({}), {}, {});
  const box = p => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let k = 0; k < p.positions.length; k++) { lo[k % 3] = Math.min(lo[k % 3], p.positions[k]); hi[k % 3] = Math.max(hi[k % 3], p.positions[k]); } return [lo, hi]; };
  const P = parts("#c0392b", "person", null, true); assert.equal(P.length, 5); const [body, armR, armL, legR, legL] = P.map(box); assert.ok(body[0][1] > .7, "the body stops at the hips"); for (const a of [armR, armL]) assert.ok(a[1][1] <= .01 && a[0][1] < -.6);
  for (const l of [legR, legL]) assert.ok(Math.abs(l[0][1] + .86) < 1e-6 && Math.abs(l[1][1]) < 1e-6); const whole = parts("#c0392b", "person"); assert.equal(whole.length, 3, "somebody standing still is three"); assert.ok(Math.abs(box(whole[0])[0][1]) < 1e-6, "with feet on the ground");
  assert.match(app, /setPosition\(sd \* \(lg \? 0\.13 : 0\.31\), lg \? 0\.86 : 1\.42, 0\)/); });

test("Inverloch's own people have them too", () => { const model = fs.readFileSync(at("town3d/" + /src: TOWN3D \+ "(inverloch-model[^"?]+)/.exec(app)[1]), "utf8"); assert.ok(model.includes("/*anLimbs1*/"), "run tools/lidar/model_lidar.py"); assert.equal(model.split("this.anLimbs(").length, 5); });

test("players' legs swing too, and a pair of legs is one shape held once", () => {
  const i = app.indexOf("  function townPlaneParts("), src = app.slice(i, app.indexOf("\n  }\n", i) + 4), parts = new Function("townLookOf", "TOWN_OUTFITS", "TOWN_HAIRC", src + "; return townPlaneParts;")(() => ({}), {}, {});
  for (const who of ["person", "builder", "chef", "ses"]) { const P = parts("#c0392b", who, null, true), low = p => { let y = 9; for (let k = 1; k < p.positions.length; k += 3) y = Math.min(y, p.positions[k]); return y; };
    assert.equal(P.length, 5, who); assert.ok(low(P[0]) > .7, `${who}: the body stops at the hips, boots and all`); assert.equal(P[1].positions, P[2].positions, `${who}: the same numbers for both arms`); assert.equal(P[3].positions, P[4].positions, `${who}: and both legs`);
    // the model hands each mesh over: the second of a pair drops its own copy and draws the first's
    for (const k of [1, 3]) { let gone = 0; const mesh = n => ({ geometry: { n, dispose() { gone++; } }, material: { n, dispose() { gone++; } } }), a = mesh(1), b = mesh(2); P[k].onMesh(a); P[k + 1].onMesh(b); assert.equal(b.geometry, a.geometry); assert.equal(b.material, a.material); assert.equal(gone, 2); }
    let bytes = 0; for (const p of [P[3]]) for (const v of Object.values(p)) if (ArrayBuffer.isView(v)) bytes += v.byteLength; assert.ok(bytes < 6000, `${who}: a pair of legs is ${bytes} bytes`); }
  assert.equal(app.split("townStride(").length, 5, "made once, used for you, for your friends and for whoever's holding a drone's remote"); });
