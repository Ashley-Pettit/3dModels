// You, sat at the wheel of what you're driving (townMe and C.seat in app.html): node --test tools/test-inverloch-at-the-wheel.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../town3d/service-vehicles.mjs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), line = k => app.slice(app.indexOf(k), app.indexOf("\n", app.indexOf(k))), cut = (a, b) => { const i = app.indexOf(a); return app.slice(i, app.indexOf(b, i) + b.length); };
const { figure, HAIRS } = new Function(`${cut("  const TOWN_OUTFITS = {", "giant: g === \"g\" }; };")}\n${cut("  function townPlaneParts(", "\n  }\n")}\nreturn { figure: townPlaneParts, HAIRS: Object.keys(TOWN_HAIRS) };`)();
const cars = new Function(`${line("const TOWN_CAR_SHAPES =")}\nconst townCarCache = [];\n${cut("  function townCarPart(", "doubleSide: true }; }")}\n${cut("  function townCarGlass(", "doubleSide: true }; }")}\nreturn { carPart: townCarPart, carGlass: townCarGlass };`)();
const top = L => { let y = 0; for (let i = 1; i < L[0].positions.length; i += 3) y = Math.max(y, L[0].positions[i]); return y; };
// everybody you could be, and how tall that is
const WHO = [["yourself", ""], ...HAIRS.map(h => [h, `-.${h}.brown`])].map(([n, look]) => [n, top(figure("#2e86ab", "person", look, true))]).concat(["builder", "ses", "chef"].map(k => [k, top(figure("#2e86ab", k, "", true))]));
// the lowest thing over a spot in a car that's higher than `from` (a headrest's lower than 1.4 m, and every roof's higher)
const under = (P, x, z, from) => { let best = Infinity; for (let i = 0; i < P.length; i += 9) { const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.slice(i, i + 9), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v, y = u * ay + v * by + w * cy; if (u > -1e-6 && v > -1e-6 && w > -1e-6 && y > from) best = Math.min(best, y); } return best; };

// C.seat itself, for whatever you're in
const seat = car => new Function("veh", "car", "C", `${cut("    const ROOF = [", "];")}\n${cut("    C.seat = () => {", "- at[1] }; };")}\nreturn C.seat();`)("car", car, { pose: () => ({ x: 0, y: 0, z: 0, h: 0, p: 0, r: 0 }) });
const U = S.KINDS, kit = S.kit(cars), IN = [...[0, 1, 2].flatMap(k => [[`the town's car, shape ${k}`, { kind: k }, [cars.carPart(k, "#8e9aa6")]], [`one from the traffic, shape ${k}`, { own: { carKind: k } }, [cars.carPart(k, "#8e9aa6")]]]), ["the police car", { own: { carKind: U.police.car }, U: U.police }, kit.parts("police")], ["the surf club's ute", { own: {}, U: U.ute }, kit.parts("ute")]];

test("whatever's on your head, it's under the roof of every car you can be seen in", () => { assert.ok(WHO.find(q => q[0] === "chef")[1] > 2, "his hat"); assert.ok(WHO.length > 20);
  for (const [name, car, L] of IN) { const q = seat(car); assert.ok(q, name); const [sx, sy, sz] = q.at; for (const [who, tall] of WHO) { const k = Math.min(1, q.room / tall), high = sy + tall * k; assert.ok(k > .85, `${who} in ${name} is only ${k.toFixed(2)} of their size`);
    for (const dx of [-.17, 0, .17]) for (const dz of [-.17, 0, .17]) { const roof = Math.min(...L.filter(p => !(p.opacity < 1)).map(p => under(p.positions, sx + dx * k, sz + dz * k, 1.4))); if (roof < 9) assert.ok(high < roof - .008, `${who} in ${name}: ${high.toFixed(3)} under a roof at ${roof.toFixed(3)}`); } } } });

test("nobody's seen in the golden car or the red one, which have solid windows and a roof at chin height", () => { assert.equal(seat({ gold: true, own: { gold: true } }), null); assert.equal(seat({ own: {} }), null); assert.ok(under(figure("#c8322b", true)[0].positions, -.36, -.05, 1) < 1.3);
  assert.equal(seat({ own: {}, U: U.buggy }), null, "somebody's drawn in it already"); assert.equal(seat({ kind: 1, boat: true }), null); });

test("a car of a shape we don't know has the lowest roof", () => assert.equal(seat({ kind: undefined }).room, seat({ kind: 0 }).room));

test("the pizza chef's only the chef in Moorooka, to you and to everyone else", () => { const chef = (place, on) => new Function("townPerks", `${line("  const townChef = T =>")}\nreturn townChef;`)(() => ({ chef: on }))({ cfg: { place } }); assert.equal(chef("moo", true), true); for (const p of ["inv", "logan"]) assert.equal(chef(p, true), false); assert.equal(chef("moo", undefined), false);
  assert.equal(app.split("townPerks().chef").length, 2, "asked for in one place"); assert.equal(app.split("townChef(T)").length, 3, "how you look to yourself, and to the others"); });
