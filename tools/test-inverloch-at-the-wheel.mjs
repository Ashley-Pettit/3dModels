// You, sat at the wheel of what you're driving (townMe and C.seat in app.html): node --test tools/test-inverloch-at-the-wheel.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../town3d/service-vehicles.mjs";
import { fights } from "./flicker/planes.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), line = k => app.slice(app.indexOf(k), app.indexOf("\n", app.indexOf(k))), cut = (a, b) => { const i = app.indexOf(a); return app.slice(i, app.indexOf(b, i) + b.length); };
const { figure, HAIRS } = new Function(`${cut("  const TOWN_OUTFITS = {", "giant: g === \"g\" }; };")}\n${cut("  function townPlaneParts(", "\n  }\n")}\nreturn { figure: townPlaneParts, HAIRS: Object.keys(TOWN_HAIRS) };`)();
const cars = new Function(`${line("const TOWN_CAR_SHAPES =")}\nconst townCarCache = [];\n${cut("  const TOWN_DRIVES = [", "globalThis.anCarMore = townCarMore;")}\n${cut("  function townCarPart(", "doubleSide: true }; }")}\n${cut("  function townCarGlass(", "doubleSide: true }; }")}\n${cut("  const TOWN_SAT = ", "roughness: 0.7, doubleSide: true }; }")}\nreturn { carPart: townCarPart, carGlass: townCarGlass, more: townCarMore, DRIVES: TOWN_DRIVES, SAT: TOWN_SAT, atWheel: townAtWheel };`)();
const top = L => { let y = 0; for (let i = 1; i < L[0].positions.length; i += 3) y = Math.max(y, L[0].positions[i]); return y; };
// everybody you could be, and how tall that is
const WHO = [["yourself", ""], ...HAIRS.map(h => [h, `-.${h}.brown`])].map(([n, look]) => [n, top(figure("#2e86ab", "person", look, true))]).concat(["builder", "ses", "chef"].map(k => [k, top(figure("#2e86ab", k, "", true))]));
// the lowest thing over a spot in a car that's higher than `from` (a headrest's lower than 1.4 m, and every roof's higher)
const under = (P, x, z, from) => { let best = Infinity; for (let i = 0; i < P.length; i += 9) { const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.slice(i, i + 9), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v, y = u * ay + v * by + w * cy; if (u > -1e-6 && v > -1e-6 && w > -1e-6 && y > from) best = Math.min(best, y); } return best; };

// C.seat itself, for whatever you're in
const seat = (car, place = "inv") => new Function("veh", "car", "T", "TOWN_DRIVES", "C", `${cut("    const ROOF = [", "];")}\n${cut("    C.seat = () => {", "- at[1] }; };")}\nreturn C.seat();`)("car", car, { cfg: { place } }, cars.DRIVES, { pose: () => ({ x: 0, y: 0, z: 0, h: 0, p: 0, r: 0 }) });
const U = S.KINDS, kit = S.kit(cars), IN = [...[0, 1, 2].flatMap(k => [[`the town's car, shape ${k}`, { kind: k }, [cars.carPart(k, "#8e9aa6")]], [`one from the traffic, shape ${k}`, { own: { carKind: k } }, [cars.carPart(k, "#8e9aa6")]]]), ["the police car", { own: { carKind: U.police.car }, U: U.police }, kit.parts("police")], ["the surf club's ute", { own: {}, U: U.ute }, kit.parts("ute")]];

test("whatever's on your head, it's under the roof of every car you can be seen in", () => { assert.ok(WHO.find(q => q[0] === "chef")[1] > 2, "his hat"); assert.ok(WHO.length > 20);
  for (const [name, car, L] of IN) { const q = seat(car); assert.ok(q, name); const [sx, sy, sz] = q.at; for (const [who, tall] of WHO) { const k = Math.min(cars.SAT, q.room / tall), high = sy + tall * k; assert.ok(k > .84, `${who} in ${name} is only ${k.toFixed(2)} of their size`);
    for (const dx of [-.17, 0, .17]) for (const dz of [-.17, 0, .17]) { const roof = Math.min(...L.filter(p => !(p.opacity < 1)).map(p => under(p.positions, sx + dx * k, sz + dz * k, 1.4))); if (roof < 9) assert.ok(high < roof - .008, `${who} in ${name}: ${high.toFixed(3)} under a roof at ${roof.toFixed(3)}`); } } } });

test("nobody's seen in the golden car or the red one, which have solid windows and a roof at chin height", () => { assert.equal(seat({ gold: true, own: { gold: true } }), null); assert.equal(seat({ own: {} }), null); assert.ok(under(figure("#c8322b", true)[0].positions, -.36, -.05, 1) < 1.3);
  assert.equal(seat({ own: {}, U: U.buggy }), null, "somebody's drawn in it already"); assert.equal(seat({ kind: 1, boat: true }), null); });

test("a car of a shape we don't know has the lowest roof", () => assert.equal(seat({ kind: undefined }).room, seat({ kind: 0 }).room));

test("the pizza chef's only the chef in Moorooka, to you and to everyone else", () => { const chef = (place, on) => new Function("townPerks", `${line("  const townChef = T =>")}\nreturn townChef;`)(() => ({ chef: on }))({ cfg: { place } }); assert.equal(chef("moo", true), true); for (const p of ["inv", "logan"]) assert.equal(chef(p, true), false); assert.equal(chef("moo", undefined), false);
  assert.equal(app.split("townPerks().chef").length, 2, "asked for in one place"); assert.equal(app.split("townChef(T)").length, 3, "how you look to yourself, and to the others"); });

// ---- sat in it properly (Ash, 30 December 2026: "fix how a person looks inside them")
const box = (q, keep) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < q.positions.length; i += 3) { const p = [...q.positions.slice(i, i + 3)]; if (keep(p, [...q.colors.slice(i, i + 3)])) p.forEach((v, j) => { lo[j] = Math.min(lo[j], v); hi[j] = Math.max(hi[j], v); }); } return { lo, hi }; };
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 2e-3), PAL = JSON.parse(/"pal":(\[\[.*?\]\])/.exec(line("const TOWN_CAR_SHAPES ="))[1]);
const sat = (car, who = "person", place) => { const L = figure("#2e86ab", who, "", true), q = seat(car, place); return { q, L, me: cars.atWheel(L, { ...q, k: Math.min(cars.SAT, q.room / top(L)) }) }; };

test("your back's against the seat, not in front of it or behind it, in every shape of car", () => { for (const k of [0, 1, 2]) { const { q, L } = sat({ kind: k }), back = box(cars.carPart(k, "#8e9aa6"), (p, c) => near(c, PAL[4]) && p[0] < 0 && p[2] > -.6 && p[1] > q.cushion + .1), seatTop = box(cars.carPart(k, "#8e9aa6"), (p, c) => near(c, PAL[4]) && p[0] < 0 && p[2] > back.hi[2] + .05);
  const spine = q.at[2] - .13 * Math.min(cars.SAT, q.room / top(L)); assert.ok(Math.abs(spine - back.hi[2]) < .04, `shape ${k}: ${(spine - back.hi[2]).toFixed(3)} m off it`); assert.ok(Math.abs(seatTop.hi[1] - q.cushion) < .01, `shape ${k}: the seat's ${seatTop.hi[1].toFixed(3)} high`); } });

test("both hands are on the steering wheel, whoever you are, and nothing of you is out through a door or the windscreen", () => { for (const [name, car] of IN) for (const who of ["person", "builder", "chef", "ses"]) { const { q, L, me } = sat(car, who), skin = [...L[1].colors.slice(-3)], [wx, wy, wz] = q.wheel;
  for (const s of [-1, 1]) { const h = box(me, (p, c) => near(c, skin) && (p[0] - wx) * s > .05 && p[2] > q.at[2] + .16), mid = h.lo.map((v, i) => (v + h.hi[i]) / 2); assert.ok(Math.hypot(mid[0] - wx - s * .15, mid[1] - wy, mid[2] - wz) < .11, `${who} in ${name}: a hand's at ${mid.map(v => v.toFixed(2))}, the wheel's at ${q.wheel}`); }
  const all = box(me, () => true); assert.ok(all.lo[0] > -.79 && all.hi[0] < 0, `${who} in ${name}: ${all.lo[0].toFixed(2)} to ${all.hi[0].toFixed(2)} across`); assert.ok(all.hi[2] < .95, `${who} in ${name}`); assert.ok(me.positions.length / 9 < 420 && [...me.positions, ...me.normals, ...me.colors].every(Number.isFinite)); } });

test("there's one steering wheel: the car's own, or the one that comes with you where it has none", () => { const inv = seat({ kind: 1 }), moo = seat({ kind: undefined }, "moo"), logan = seat({ kind: 2 }, "logan"); assert.equal(inv.bring, false); assert.equal(seat({ own: { carKind: 1 } }, "moo").bring, false); assert.equal(moo.bring, true); assert.equal(logan.bring, true); assert.equal(seat({ own: {}, U: U.ute }).bring, true);
  assert.equal(logan.y, .2, "Logan's stand 20 cm up"); assert.equal(moo.y, 0); assert.notEqual(inv.key, seat({ kind: 1 }, "logan").key, "made again for a car without one"); });

test("what's more on each car is a little, the same both sides, and none of it's inside for one that only stands there", () => { for (const k of [0, 1, 2]) { const all = cars.more(k), few = cars.more(k, true); assert.ok(few.length * 2 <= 60 && all.length * 2 <= 170, `${few.length * 2} and ${all.length * 2} triangles`); assert.ok(few.every(q => q[2] !== "in"));
  for (const [p, , lot] of few) if (lot === "side") assert.ok(few.some(([o]) => [0, 1, 2, 3].every(i => [0, 1, 2, 3].some(j => Math.abs(o[j * 3] + p[i * 3]) < 1e-9 && Math.abs(o[j * 3 + 1] - p[i * 3 + 1]) < 1e-9 && Math.abs(o[j * 3 + 2] - p[i * 3 + 2]) < 1e-9))));
  assert.equal(cars.carPart(k, "#ffffff").positions.length - cars.carPart(k, "#ffffff", "police").positions.length, few.filter(q => q[2] === "side").length * 18); }
  const model = readFileSync(new URL("../town3d/" + /inverloch-model-v\d+-[0-9a-f]+\.js/.exec(app)[0], import.meta.url), "utf8"); assert.equal(model.split("globalThis.anCarMore?.(i,few||!s)").length, 2, "run tools/lidar/model_lidar.py"); assert.ok(model.includes("tt(g?.05:m?-.1:(S+E)/2+.17)"), "its seats are where the app's are"); assert.deepEqual(cars.DRIVES.map(q => q.seat), [-.055, -.1, .05]); });

test("nothing that's more on a car is in the same place as the rest of it", () => { for (const k of [0, 1, 2]) for (const how of [undefined, "police"]) assert.deepEqual(fights([cars.carPart(k, "#8e9aa6", how), cars.carGlass(k)], { least: .0006 }).map(f => `shape ${k}: ${f.of.join(" and ")} at ${f.at}`), []); });
