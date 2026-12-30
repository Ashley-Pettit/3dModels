// You, sat at the wheel of what you're driving (townMe and C.seat in app.html): node --test tools/test-inverloch-at-the-wheel.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../town3d/service-vehicles.mjs";
import { fights } from "./flicker/planes.mjs";
import { app, cut, cars, figure, HAIRS, OUTFITS } from "./cars/shapes.mjs";

const line = k => app.slice(app.indexOf(k), app.indexOf("\n", app.indexOf(k)));
const top = L => { let y = 0; for (let i = 1; i < L[0].positions.length; i += 3) y = Math.max(y, L[0].positions[i]); return y; };
// everybody you could be
const WHO = [["yourself", "person", ""], ...["chef", "builder", "ses"].map(k => [k, k, ""]), ...HAIRS.map(h => [h, "person", `.${h}.black`]), ...OUTFITS.map(o => [o, "person", o + ".."])];
// the highest skin of a car over each spot of you, and how far you are under the nearest of it
const roofs = L => L.flatMap(q => { const P = q.positions, T = []; for (let i = 0; i < P.length; i += 9) if (Math.max(P[i + 1], P[i + 4], P[i + 7]) > 1) T.push([...P.slice(i, i + 9)]); return T; });
const room = (T, me) => { let least = [9]; for (let i = 0; i < me.positions.length; i += 3) { const [x, y, z] = me.positions.slice(i, i + 3); if (y < 1) continue; let high = -9; for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of T) { const d = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (Math.abs(d) < 1e-9) continue; const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / d, v = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / d; if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6) high = Math.max(high, ay + (by - ay) * u + (cy - ay) * v); } if (high - y < least[0]) least = [high - y, x, y, z]; } return least; };

// C.seat itself, for whatever you're in
const seat = (car, place = "inv") => new Function("veh", "car", "T", "TOWN_DRIVES", "C", `const TOWN_SAT = ${cars.SAT};\n${cut("    C.seat = () => {", "- at[1] }; };")}\nreturn C.seat();`)("car", car, { cfg: { place } }, cars.DRIVES, { pose: () => ({ x: 0, y: 0, z: 0, h: 0, p: 0, r: 0 }) });
const U = S.KINDS, kit = S.kit(cars), IN = [...[0, 1, 2].flatMap(k => [[`the town's car, shape ${k}`, { kind: k }, [cars.carPart(k, "#8e9aa6"), cars.carGlass(k)]], [`one from the traffic, shape ${k}`, { own: { carKind: k } }, [cars.carPart(k, "#8e9aa6"), cars.carGlass(k)]]]), ["the police car", { own: { carKind: U.police.car }, U: U.police }, kit.parts("police")], ["the surf club's ute", { own: { carKind: U.ute.car }, U: U.ute }, kit.parts("ute")]];

const sat = (car, who = "person", look = "", place) => { const L = figure("#2e86ab", who, look, true), q = seat(car, place), tall = top(L), k = Math.min(cars.SAT, Math.max(.88, q.room / tall)); return { q, L, k, me: cars.atWheel(L, { ...q, tall, k }) }; };

test("whatever's on your head, it's under the roof of every car you can be seen in", () => { assert.ok(WHO.length > 20); for (const [name, car, L] of IN) { assert.ok(seat(car), name); const T = roofs(L.filter(q => !q.unlit)); for (const [who, kind, look] of WHO) { const { me } = sat(car, kind, look), [d, ...at] = room(T, me); assert.ok(d > .01, `${who} in ${name}: ${(d * 1000).toFixed(0)} mm under the roof at ${at.map(v => v.toFixed(2))}`); } } });

test("the wheel and whoever's at it are on the right, in every one of them", () => { for (const [name, car] of IN) { const { q, me } = sat(car); assert.ok(q.wheel[0] < -.3 && q.at[0] < -.3, name); let x = 0; for (let i = 0; i < me.positions.length; i += 3) x += me.positions[i]; assert.ok(x / (me.positions.length / 3) < -.25, name); } });

test("nobody's seen in the golden car or the red one, which have solid windows and a roof at chin height", () => { assert.equal(seat({ gold: true, own: { gold: true } }), null); assert.equal(seat({ own: {} }), null);
  assert.equal(seat({ own: {}, U: U.buggy }), null, "somebody's drawn in it already"); assert.equal(seat({ kind: 1, boat: true }), null); });

test("a car of a shape we don't know has the lowest roof", () => assert.equal(seat({ kind: undefined }).room, seat({ kind: 0 }).room));

test("the pizza chef's only the chef in Moorooka, to you and to everyone else", () => { const chef = (place, on) => new Function("townPerks", `${line("  const townChef = T =>")}\nreturn townChef;`)(() => ({ chef: on }))({ cfg: { place } }); assert.equal(chef("moo", true), true); for (const p of ["inv", "logan"]) assert.equal(chef(p, true), false); assert.equal(chef("moo", undefined), false);
  assert.equal(app.split("townPerks().chef").length, 2, "asked for in one place"); assert.equal(app.split("townChef(T)").length, 3, "how you look to yourself, and to the others"); });

// ---- sat in it properly (Ash, 30 December 2026: "fix how a person looks inside them")
const box = (q, keep) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < q.positions.length; i += 3) { const p = [...q.positions.slice(i, i + 3)]; if (keep(p, [...q.colors.slice(i, i + 3)])) p.forEach((v, j) => { lo[j] = Math.min(lo[j], v); hi[j] = Math.max(hi[j], v); }); } return { lo, hi }; };
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 2e-3);
test("your back's against the seat, not in front of it or behind it, in every shape of car", () => { for (const k of [0, 1, 2]) { const { q, me } = sat({ kind: k }), P = cars.carPart(k, "#8e9aa6"), mine = box(me, p => p[1] > q.cushion - .05 && p[1] < q.cushion + .65 && Math.abs(p[0] - q.wheel[0]) < .24), back = box(P, (p, c) => (near(c, [.045, .046, .05]) || near(c, [.075, .076, .08])) && p[0] < -.1 && p[1] > q.cushion + .05 && p[2] > q.at[2] - .5 && p[2] < q.at[2] + .05);
  assert.ok(Math.abs(mine.lo[2] - back.hi[2]) < .09, `shape ${k}: ${(mine.lo[2] - back.hi[2]).toFixed(3)} m off it`); } });

test("both hands are on the steering wheel, whoever you are, and nothing of you is out through a door or the windscreen", () => { for (const [name, car] of IN) for (const who of ["person", "builder", "chef", "ses"]) { const { q, L, me } = sat(car, who), skin = [...L[1].colors.slice(-3)], [wx, wy, wz] = q.wheel;
  for (const s of [-1, 1]) { const h = box(me, (p, c) => near(c, skin) && (p[0] - wx) * s > .05 && p[2] > q.at[2] + .16), mid = h.lo.map((v, i) => (v + h.hi[i]) / 2); assert.ok(Math.hypot(mid[0] - wx - s * .15, mid[1] - wy, mid[2] - wz) < .11, `${who} in ${name}: a hand's at ${mid.map(v => v.toFixed(2))}, the wheel's at ${q.wheel}`); }
  const all = box(me, () => true); assert.ok(all.lo[0] > -.79 && all.hi[0] < .04, `${who} in ${name}: ${all.lo[0].toFixed(2)} to ${all.hi[0].toFixed(2)} across`); assert.ok(all.hi[2] < .95, `${who} in ${name}`); assert.ok(me.positions.length / 9 < 420 && [...me.positions, ...me.normals, ...me.colors].every(Number.isFinite)); } });

test("there's one steering wheel: the car's own, where you hold it", () => { for (const place of ["inv", "moo", "logan"]) for (const k of [0, 1, 2]) assert.equal(seat({ kind: k }, place).bring, false);
  assert.equal(seat({ kind: 2 }, "logan").y, .2, "Logan's stand 20 cm up"); assert.equal(seat({ kind: undefined }, "moo").y, 0); });

// ---- the cars themselves (Ash, 30 December 2026: "just try yourself to build a better car", after the Bass GT was "too heavy")
const FINE = [[undefined, 5400], ["near", 2600], ["lite", 1100], [true, 620]], size = q => { const b = box(q, () => true); return [0, 1, 2].map(i => b.hi[i] - b.lo[i]); };
test("each is as light as it's meant to be, and the same size however far off you are", () => { for (const k of [0, 1, 2]) { const whole = size(cars.carPart(k, "#8e9aa6")); for (const [few, most] of FINE) { const P = cars.carPart(k, "#8e9aa6", few), n = (P.positions.length + cars.carGlass(k, few).positions.length) / 9; assert.ok(n <= most, `shape ${k}, ${few}: ${n} triangles`); assert.ok([...P.positions, ...P.normals, ...P.colors].every(Number.isFinite)); size(P).forEach((v, i) => assert.ok(Math.abs(v - whole[i]) < .16, `shape ${k}, ${few}: ${v.toFixed(2)} not ${whole[i].toFixed(2)}`)); }
  for (const [level, most] of [["mid", 80], ["dot", 40]]) { const M = cars.model(k, level); assert.ok((M.paint.p.length + M.trim.p.length) / 9 <= most, `shape ${k}, ${level}`); } } });

test("its lamps light in its tail lamps and its headlamps, the same both sides, just proud of the paint", () => { for (const k of [0, 1, 2]) { const b = box(cars.lamps(k, "brake"), () => true); assert.ok(b.hi[2] < -.8 && Math.abs(b.lo[0] + b.hi[0]) < .01 && b.lo[1] > .7, `shape ${k}`); for (const s of [-1, 1]) { const q = cars.lamps(k, "turn", s), t = box(q, () => true); assert.ok(q.positions.length && t.lo[2] < -1.8 && t.hi[2] > 1.7); for (let i = 0; i < q.positions.length; i += 3) assert.ok(q.positions[i] * s > 0); }
  const all = [cars.carPart(k, "#8e9aa6"), cars.lamps(k, "brake"), cars.lamps(k, "turn", 1), cars.lamps(k, "turn", -1)]; assert.deepEqual(fights(all, { least: .0006 }).map(f => `shape ${k}: ${f.of.join(" and ")} at ${f.at}`), []); } });

test("nothing on a car is in the same place as the rest of it, near or far", () => { for (const k of [0, 1, 2]) for (const few of [undefined, "police", "near", "lite", true]) assert.deepEqual(fights([cars.carPart(k, "#8e9aa6", few), cars.carGlass(k, few)], { least: .0006 }).map(f => `shape ${k}, ${few}: ${f.of.join(" and ")} at ${f.at}`), []); });
