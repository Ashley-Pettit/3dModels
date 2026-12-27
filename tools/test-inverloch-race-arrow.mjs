// The race's big arrow (app.html, pointAt in townRace; the same in every town): node --test tools/test-inverloch-race-arrow.mjs
// Ash, 27 December 2026: "it should always point directly at the next checkpoint as the crow flies"
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
for (const file of ["app.html", "beta/app.html"]) {
  const app = readFileSync(new URL("../" + file, import.meta.url), "utf8"), i = app.indexOf("    const pointAt = (t, x, z) =>"), source = app.slice(i, app.indexOf("    const finish = now =>", i));
  const box = { race: { state: "go" }, F: { yaw: 0 }, dirArr: { style: { transform: "" } } }; vm.runInNewContext(source + "; this.pointAt = pointAt;", box);
  const shown = (t, x, z, yaw) => { box.F.yaw = yaw; box.pointAt(t, x, z); return +box.dirArr.style.transform.match(/^rotate\((-?[\d.]+)deg\)$/)[1]; };

  test(`${file}: straight at the checkpoint, whichever way you face`, () => {
    assert.equal(shown({ x: 0, z: -50 }, 0, 0, 0), 0);  // (facing -z, as at a yaw of 0: dead ahead)
    assert.equal(shown({ x: 50, z: 0 }, 0, 0, 0), 90); assert.equal(shown({ x: -50, z: 0 }, 0, 0, 0), -90); assert.equal(Math.abs(shown({ x: 0, z: 50 }, 0, 0, 0)), 180);
    for (let k = 0; k < 400; k++) { const x = Math.sin(k) * 300, z = Math.cos(k * 1.7) * 300, yaw = k * 0.37 - 70, t = { x: Math.cos(k * 2.3) * 400, z: Math.sin(k * 0.9) * 400 }, a = shown(t, x, z, yaw) * Math.PI / 180;
      // the way it points on the ground: forward is (-sin yaw, -cos yaw), right is (cos yaw, -sin yaw)
      const gx = -Math.sin(yaw) * Math.cos(a) + Math.cos(yaw) * Math.sin(a), gz = -Math.cos(yaw) * Math.cos(a) - Math.sin(yaw) * Math.sin(a), d = Math.hypot(t.x - x, t.z - z);
      assert.ok(gx * (t.x - x) / d + gz * (t.z - z) / d > 0.99999, `${k}: ${a}`); } });

  test(`${file}: turned every frame, with nothing eased`, () => {
    const css = app.match(/\.bs-race-dir svg \{[^}]*\}/)[0]; assert.doesNotMatch(css, /transition|animation/);
    assert.match(app, /now - hudT < 200\) return pointAt\(to, x, z\)/); });
}
