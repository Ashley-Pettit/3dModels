// 15 Williams Street, the pink house behind the hedge (town3d/inverloch-fifteen.mjs). Run with node --test tools/test-inverloch-fifteen.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { PLACES, along, place } from "./inverloch/places-stub.mjs";
import { fights } from "./flicker/planes.mjs";
import { at, from } from "../town3d/inverloch-home-parts.mjs?v=3";
import * as list from "../town3d/inverloch-rods-list.mjs";
import { press, within } from "../town3d/front-doors.mjs";
const text = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), H = PLACES.fifteen, lend = ["ripple", "gladeBush"];

test("its corners are where Street View has them, from each of the three spots", () => {
  // each spot in the street's own measure, then which way each corner is from it: degrees north of due west along the blocks, read off the picture
  const { ROOMS: R, FRONT, SOUTH, WING, BAYS } = H, spots = [[[-21.18, -4.95], [[R[3], -10.7], [R[4], -.62], [R[1], -13.35], [R[6], 10.1]]], [[-21.46, -25.64], [[R[3], 39.26], [R[4], 44.99], [R[1], 31.44], [R[0], 28.4], [[FRONT, SOUTH], 34.07], [[WING[0], WING[2]], 21.37]]], [[-21.1, 5.27], [[R[4], -26.9], [R[6], -15.6], [[FRONT, BAYS[2][1]], -20.38], [[FRONT, BAYS[1][1]], -30.95]]]];
  for (const [[u, v], corners] of spots) for (const [[a, b], seen] of corners) { const is = Math.atan2(b - v, u - a) * 180 / Math.PI; assert.ok(Math.abs(is - seen) < .75, `from ${v} up the street, the corner at ${a}, ${b} is ${is.toFixed(2)} degrees round, and ${seen} in the picture`); }
});

test("nothing in it shares a plane with anything else, or with next door's", () => {
  for (const small of [false, true]) { const S = place(["childcare", "williamsWest", "fifteen"], { small, lend }); for (const p of S.parts) for (const k of ["positions", "colors"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k);
    assert.deepEqual(fights(S.parts).filter(f => { const [u, v] = from(f.at[0], f.at[2]); return u > -100 && u < -30 && v > -13.6 && v < 3.4; }).map(f => { const [u, v] = from(f.at[0], f.at[2]); return `${f.area} m2 at ${u.toFixed(2)}, ${v.toFixed(2)}, ${f.at[1]} up`; }), []);
    const one = place(["fifteen"], { small, lend }), n = one.parts.reduce((s, p) => s + p.positions.length / 9, 0); assert.ok(n < (small ? 3600 : 5600), `${n} triangles`); }
});

test("you can walk up the drive and along the porch to the front door, and press it to claim the house", () => {
  const S = place(["childcare", "williamsWest", "fifteen"], { lend }), way = [[-31, 1.1], [-38.5, .7], [-39.9, -.9], [-39.9, -3.7], [-41.45, -3.7], [-41.45, -7.6]].map(p => at(...p));
  for (const p of along(way)) assert.ok(S.room(...p) >= .35, `stopped at ${from(...p).map(v => v.toFixed(2))}, ${S.room(...p).toFixed(2)} m from something`);
  let was = null; for (const p of along(way)) { const y = S.floor(...p); if (was != null) assert.ok(Math.abs(y - was) < .32, `a step of ${(y - was).toFixed(2)} m at ${from(...p).map(v => v.toFixed(2))}`); was = y; }
  const rings = list.homes.map(r => r.flat()), full = (x, z) => S.room(x, z) === 0, boxes = S.walls.map(r => r.flat()), wall = (x, z) => within(boxes, x, z) || within(rings, x, z), mid = (H.DOOR[0] + H.DOOR[1]) / 2;
  for (const far of [.5, 1.4, 1.75]) for (const s of [-.3, 0, .3]) { const you = at(H.PORCH + far, mid), [x, z] = at(H.PORCH, mid + s), eye = { x: you[0], y: S.land(...you) + 1.7, z: you[1] }; assert.ok(press("inv", () => ({ list: new Int16Array(0), rings }), eye, [x - you[0], -.3 * far, z - you[1]], { x: you[0], z: you[1] }, { full, wall, gone: () => false, ground: S.land }), `the door from ${far} m`); }
  assert.ok(H.BAYS[1][0] < H.DOOR[1] && H.BAYS[1][1] > H.DOOR[0], "the door's in behind the middle gap");
});

test("it's on its own block, and only the big gum isn't", () => {
  const S = place(["fifteen"], { lend }); let out = 0; for (const p of S.parts) if (!p.onGround) for (let i = 0; i < p.positions.length; i += 3) { const [u, v] = from(p.positions[i], p.positions[i + 2]); if (Math.hypot(u + 88.5, v - 6) < 14) continue; if (u < -81.1 || u > -33.6 || v < -14.6 || v > 3.1) out++; } assert.equal(out, 0);
  for (const [u, v] of H.ROOMS) assert.ok(u < H.FRONT && v > H.SOUTH && v <= H.NORTH); assert.ok(H.GARAGE[3] < 2.6, "clear of the fence along the drive"); for (const r of S.walls) for (const p of r) { const [u, v] = from(...p); assert.ok(u < -33 || v < -9, `something solid by the footpath at ${u.toFixed(1)}, ${v.toFixed(1)}`); }
  // the mapped building it stands in for goes, the childcare centre keeps its own, and nobody made up stands in the yard
  assert.ok(H.gone(-52.67, -506.6) && !H.gone(...at(-46, 9)) && !PLACES.childcare.gone(-52.67, -506.6) && PLACES.childcare.gone(-65.33, -475.3)); assert.doesNotMatch(text("town3d/inverloch-childcare.mjs"), /HOUSE/); assert.ok(H.noPeople(...at(-38, -5)) && !H.noPeople(...at(-30, 1)));
  assert.match(text("town3d/inverloch-fifteen.mjs"), /no picture is in here/); assert.doesNotMatch(text("town3d/inverloch-fifteen.mjs"), /fetch\(|https?:|new Image|addEventListener/);
});
