// The windows and doors Inverloch's hand-made houses share (town3d/inverloch-home-parts.mjs). Run with node --test tools/test-inverloch-home-parts.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { place } from "./inverloch/places-stub.mjs";
import { homeParts } from "../town3d/inverloch-home-parts.mjs?v=3";
import { fights } from "./flicker/planes.mjs";

// Ash, 29 December 2026: "A window flickers on the brick house at the south-east corner" (28 Williams Street). The back of its sill was a millimetre off the bricks. A box that starts right on the wall is made with no back to it
test("what's fixed to a wall round a window or a door has no back to it: it starts right on the wall, or a centimetre or more off", () => {
  const boxes = [], F = { box: (...q) => boxes.push(q), jamb() {}, glass() {}, flat() {} }, H = homeParts({ on: () => F, ground: () => 0, beam() {}, quad() {}, small: false, rnd: () => .5, W: {}, rgb: () => [0, 0, 0], solid: 0, at: (u, v) => [u, v] });
  H.win(F, [0, 1.2, .9, 2.1], { trim: [0xffffff, .1], sill: 0xffffff }); H.win(F, [0, 1.2, .9, 2.1], { trim: [0xffffff, .1, .03] }); H.door(F, [0, .9, 0, 2.05], { hex: 0x888888, step: 0x999999 });
  assert.ok(boxes.length >= 9, `${boxes.length} boxes`); for (const [u0, u1, from, to] of boxes) if (to > 0 && from > -.02) assert.ok(from === 0 || from >= .01, `one starts ${from * 1000} mm off the wall, ${u0} to ${u1}`); });

test("nothing on 24 or 28 Williams Street shares a plane with anything else", () => {
  for (const small of [false, true]) assert.deepEqual(fights(place(["williamsEast"], { small, lend: ["ripple", "gladeBush", "twentyTwo", "reefs"] }).parts).filter(f => f.area > .01), []); });
