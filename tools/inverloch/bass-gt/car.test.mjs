import test from "node:test";
import assert from "node:assert/strict";
import { fights } from "../../flicker/planes.mjs";
import { bassGT, driver, paints, setLights } from "../../../town3d/bass-gt.mjs";

const parts = bassGT();
const [body, glass] = parts;
const distant = bassGT(undefined, {far:true});
const vertices = (mesh, keep) => {
  const result = [];
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const point = mesh.positions.subarray(i, i + 3);
    if (keep(...point)) result.push(point);
  }
  return result;
};

test("bounded mesh sizes and valid attributes at both distances", () => {
  assert.equal(parts.length, 2);
  assert.equal(body.opacity ?? 1, 1);
  assert.ok(glass.opacity > 0 && glass.opacity < 1);
  assert.ok(parts.reduce((count, p) => count + p.positions.length / 9, 0) <= 1000);
  assert.equal(distant.length, 1);
  assert.equal(distant[0].opacity ?? 1, 1);
  assert.ok(distant[0].positions.length / 9 <= 300);
  for (const { positions, colors, normals } of [...parts,...distant]) {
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
    for (const hand of [-1,1]) {
      const grip = rim.some(([x,y,z]) => Math.hypot(x - side*.38 - hand*.15, y-1, z-.4) < .025);
      assert.equal(grip, side === -1);
    }
    if (side === 1) assert.equal(rim.length, 0);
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
  for (const model of [parts,distant]) assert.deepEqual(fights(model, {least:.0004, reach:.4}), []);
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

test("16 distinct paints use the same geometry", () => {
  const samples = new Set();
  for (const hex of Object.values(paints)) {
    const [painted, windows] = bassGT(hex);
    assert.deepEqual(painted.positions, body.positions);
    assert.deepEqual(windows, glass);
    samples.add(painted.colors.slice(0,3).join(","));
  }
  assert.equal(samples.size,16);
});

for (const far of [false,true]) {
  test(`indicators and brakes work independently on the ${far ? "distant" : "close"} mesh`, () => {
    const [car] = bassGT(undefined,{far});
    const reference = far ? distant[0] : body;
    const {colors, positions, normals} = car;
    const idle = colors.slice();
    let uploads = 0;
    function upload(array,start,end) {
      uploads++;
      assert.equal(array,colors);
      assert.equal(end,colors.length);
      assert.ok(start>0 && start%9===0 && end-start<=30*9);
      assert.deepEqual(colors.subarray(0,start),idle.subarray(0,start));
    }
    function check(options,time,changes,expected) {
      const before = uploads;
      assert.equal(setLights(car,options,time,upload),changes);
      assert.equal(uploads-before,Number(changes));
      const lit = new Set();
      for (let i=0; i<colors.length; i+=3) {
        if (colors[i]===idle[i] && colors[i+1]===idle[i+1] && colors[i+2]===idle[i+2]) continue;
        const x=positions[i], z=positions[i+2];
        assert.equal(colors[i],3);
        if (colors[i+1]>.3) {
          assert.ok(Math.abs(z)>2 && Math.abs(x)>.59);
          lit.add((x>0?"L":"R")+(z>0?"F":"B"));
        } else {
          assert.ok(z < -2);
          lit.add(Math.abs(x)<.18 ? "centre" : x>0 ? "left" : "right");
        }
      }
      assert.deepEqual(lit,new Set(expected));
      assert.equal(car.colors,colors);
      assert.equal(car.normals,normals);
      assert.equal(car.positions,positions);
      assert.deepEqual(car.positions,reference.positions);
      assert.deepEqual(car.normals,reference.normals);
      assert.deepEqual(reference.colors,idle);
    }
    const left={left:true}, brakes=["left","right","centre"];
    check({},0,false,[]);
    check(left,0,true,["LF","LB"]);
    check(left,399,false,["LF","LB"]);
    check(left,400,true,[]);
    check(left,799,false,[]);
    check(left,800,true,["LF","LB"]);
    check({right:true},0,true,["RF","RB"]);
    check({brake:true,hazards:true},10,true,[...brakes,"LF","LB","RF","RB"]);
    check({brake:true,hazards:true},420,true,brakes);
    check({brake:true},900,false,brakes);
    check({},0,true,[]);
    assert.deepEqual(colors,idle);
  });
}
