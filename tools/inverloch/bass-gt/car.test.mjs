import test from "node:test";
import assert from "node:assert/strict";
import { fights } from "../../flicker/planes.mjs";
import { bassGT, driver } from "./car.mjs";

const parts = bassGT();
const [body, glass] = parts;
const vertices = (mesh, keep) => {
  const result = [];
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const point = mesh.positions.subarray(i, i + 3);
    if (keep(...point)) result.push(point);
  }
  return result;
};

test("one opaque mesh and one set of windows, with a bounded close-up mesh size", () => {
  assert.equal(parts.length, 2);
  assert.equal(body.opacity ?? 1, 1);
  assert.ok(glass.opacity > 0 && glass.opacity < 1);
  assert.ok(parts.reduce((count, p) => count + p.positions.length / 9, 0) <= 12000);
  for (const { positions, colors, normals } of parts) {
    assert.ok(positions.length > 0 && positions.length % 9 === 0);
    for (const data of [positions, colors, normals]) {
      assert.ok(data instanceof Float32Array && data.every(Number.isFinite));
      assert.equal(data.length, positions.length);
    }
    for (let i = 0; i < normals.length; i += 3)
      assert.ok(Math.abs(Math.hypot(normals[i], normals[i+1], normals[i+2]) - 1) < 1e-5);
  }
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    assert.ok(vertices(body, (x,y,z) => x*side > .64 && z*end > 1 && Math.abs(y) < .001).length > 0);
  }
  assert.equal(vertices(body, (x,y,z) => Math.abs(x) > 1.06 || y < -.001 || y > 1.51 || Math.abs(z) > 2.29).length, 0);
});

test("right-hand drive facing +Z, with the sedan's hand positions and no passenger wheel", () => {
  assert.deepEqual(driver.wheel, [-.38, 1, .4]);
  assert.equal(driver.at[0], driver.wheel[0]);
  assert.equal(driver.bring, false);
  for (const side of [-1, 1]) {
    const rim = vertices(body, (x,y,z) => Math.abs(x - side*.38) < .18 &&
      Math.abs(Math.hypot(x - side*.38, y-1, z-.4) - .16) < .015 && Math.abs(z-.4) < .10);
    const pedals = vertices(body, (x,y,z) => Math.abs(x - side*.38) < .15 &&
      y > .56 && y < .71 && z > .78 && z < .83);
    assert.equal(rim.length > 100, side === -1);
    assert.equal(pedals.length > 0, side === -1);
  }
});

test("changing paint preserves the mesh, glazing and other cars", () => {
  const [other, otherGlass] = bassGT([.7,.04,.01]);
  assert.deepEqual(other.positions, body.positions);
  assert.notDeepEqual(other.colors, body.colors);
  assert.deepEqual(otherGlass, glass);
});

test("no visible competing surfaces, including the cabin", () => {
  assert.deepEqual(fights(parts, {least:.0004, reach:.4}), []);
});

test("the sloping roof clears the seated head, including tall hair and hats", () => {
  const [x, y, z] = driver.at;
  for (const dx of [-.155, 0, .155]) for (const dz of [-.155, 0, .155]) {
    let roof = Infinity;
    for (let i = 0; i < body.positions.length; i += 9) {
      const [ax,ay,az, bx,by,bz, cx,cy,cz] = body.positions.subarray(i,i+9);
      // Vertical ray through this sample, using barycentric coordinates on the roof.
      const det = (bz-cz)*(ax-cx) + (cx-bx)*(az-cz);
      if (Math.abs(det) < 1e-9) continue;
      const u = ((bz-cz)*(x+dx-cx) + (cx-bx)*(z+dz-cz))/det;
      const v = ((cz-az)*(x+dx-cx) + (ax-cx)*(z+dz-cz))/det;
      if (u < -1e-6 || v < -1e-6 || u+v > 1.000001) continue;
      const hit = u*ay + v*by + (1-u-v)*cy;
      if (hit > 1.4) roof = Math.min(roof, hit);
    }
    assert.ok(Number.isFinite(roof) && roof - y - driver.room > .008, `roof at ${roof} for ${dx}, ${dz}`);
  }
});
