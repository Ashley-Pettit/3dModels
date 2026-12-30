// The police car you can drive (town3d/service-vehicles.mjs, and townCar in app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../town3d/service-vehicles.mjs";
import { at, FENCE, GATE } from "../town3d/inverloch-police.mjs";
import { fights } from "./flicker/planes.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), src = read("town3d/service-vehicles.mjs");
// the town's own car shapes, out of the page
const line = k => app.slice(app.indexOf(k), app.indexOf("\n", app.indexOf(k))), cut = (a, b) => app.slice(app.indexOf(a), app.indexOf(b));
const cars = new Function(`${line("const TOWN_CAR_SHAPES =")}\nconst townCarCache = [];\n${cut("  const TOWN_DRIVES = [", "  // ...and that car's window panes")}\n${cut("  function townCarGlass(", "  const TOWN_SAT = ")}\nreturn { carPart: townCarPart, carGlass: townCarGlass };`)();
const K = S.kit(cars), L = K.parts("police"), [body, glass, red, blue] = L, base = cars.carPart(S.KINDS.police.car, "#eef1f3", "police").positions;
const faces = P => Array.from({ length: P.length / 9 }, (_, i) => [0, 3, 6].map(k => [...P.slice(i * 9 + k, i * 9 + k + 3)])), mid = f => [0, 1, 2].map(k => (f[0][k] + f[1][k] + f[2][k]) / 3);
// (what's laid on it: the pieces that aren't the wagon's own, in the blue the first of them is)
const added = faces(body.positions).map((f, i) => ({ f, c: [...body.colors.slice(i * 9, i * 9 + 3)] })).slice(base.length / 9), laid = added.filter(q => q.c.every((v, k) => v === added[0].c[k]));
// does a flat face cover a spot, seen along one way? (0 its side, 1 above, 2 an end)
const over = (f, way, u, v) => { const [a, b] = [[1, 2], [0, 2], [0, 1]][way], q = f.map(p => [p[a], p[b]]), t = (i, j) => (q[j][0] - q[i][0]) * (v - q[i][1]) - (q[j][1] - q[i][1]) * (u - q[i][0]), s = [t(0, 1), t(1, 2), t(2, 0)]; return s.every(k => k >= -1e-9) || s.every(k => k <= 1e-9); };

test("it's four sound shapes, light enough for a phone, standing on its wheels", () => { assert.equal(L.length, 4); assert.ok(L.reduce((n, q) => n + q.positions.length / 9, 0) < 2000);
  for (const q of L) { const n = q.positions.length; assert.ok(n && q.normals.length === n && q.colors.length === n); assert.ok([...q.positions, ...q.normals, ...q.colors].every(Number.isFinite)); for (let i = 0; i < n; i += 3) assert.ok(Math.abs(Math.hypot(q.normals[i], q.normals[i + 1], q.normals[i + 2]) - 1) < 1e-3); }
  const y = body.positions.filter((_, i) => i % 3 === 1); assert.ok(Math.abs(Math.min(...y)) < .03); assert.ok(red.unlit && blue.unlit && glass.opacity < 1); assert.equal(K.parts("police"), L, "made once"); });

test("nothing on it is in the same place as anything else, which would flicker", () => { assert.deepEqual(fights(L, { least: .0004 }), []); });

test("its markings are laid just off its paint, bending where it does", () => { assert.ok(laid.length > 250, `${laid.length} pieces`); const F = faces(base);
  for (const { f } of laid) { const m = mid(f), n = [0, 1, 2].map(k => [1, 2].map(o => (k + o) % 3)).map(([a, b]) => (f[1][a] - f[0][a]) * (f[2][b] - f[0][b]) - (f[1][b] - f[0][b]) * (f[2][a] - f[0][a])), l = Math.hypot(...n), u = n.map(k => k / l);
    // straight in from the middle of each: what's behind it, and how far
    let d = 9; for (const g of F) { const e1 = g[1].map((v, k) => v - g[0][k]), e2 = g[2].map((v, k) => v - g[0][k]), c = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], w = c[0] * u[0] + c[1] * u[1] + c[2] * u[2]; if (Math.abs(w) < 1e-9) continue;
      const t = [0, 1, 2].reduce((s, k) => s + c[k] * (m[k] - g[0][k]), 0) / w; if (Math.abs(t) > .05) continue; const p = m.map((v, k) => v - u[k] * t), way = c.map(Math.abs).indexOf(Math.max(...c.map(Math.abs))), [a, b] = [[1, 2], [0, 2], [0, 1]][way]; if (over(g, way, p[a], p[b])) d = Math.min(d, t); }
    assert.ok(d > .004 && d < .016, `a piece at ${m.map(v => v.toFixed(2))} is ${(d * 1000).toFixed(0)} mm off`); } });

test("it says POLICE on both sides, the bonnet and the back, the right way round for whoever's reading it", () => { const WORD = ["11110 01110 10000 01110 01110 11111", "10001 10001 10000 00100 10001 10000", "10001 10001 10000 00100 10000 10000", "11110 10001 10000 00100 10000 11110", "10000 10001 10000 00100 10000 10000", "10000 10001 10000 00100 10001 10000", "10000 01110 11111 01110 01110 11111"].map(r => r.split(" ").join("0"));
  // where a square of it is, by its column from the reader's left and its row from the top: facing its left side the reader's right is its back, and so on round
  for (const [side, way, near, at] of [["left", 0, m => m[0] > .5, (c, r) => [.632 - (r + .5) * .0315, (17.5 - c - .5) * .0315]], ["right", 0, m => m[0] < -.5, (c, r) => [.632 - (r + .5) * .0315, (c + .5 - 17.5) * .0315]],
    ["bonnet", 1, m => m[1] > .8 && Math.abs(m[0]) < .6 && m[2] > 1, (c, r) => [(c + .5 - 17.5) * .031, 1.3 + (r + .5) * .0434]], ["back", 2, m => m[2] < -2.1 && Math.abs(m[0]) < .4, (c, r) => [(17.5 - c - .5) * .0215, .86 - (r + .5) * .0215]]]) { const Q = laid.filter(q => near(mid(q.f)));
    const got = WORD.map((row, r) => [...row].map((_, c) => Q.some(q => over(q.f, way, ...at(c, r))) ? "1" : "0").join("")); assert.deepEqual(got, WORD, side); } });

test("the red and the blue take turns while it's lit, and neither shows when it isn't", () => { const M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1], on = o => K.at("police", M, o).map(m => m[0] === 1 && m[12] === 5); assert.deepEqual(on({}), [true, true, false, false]);
  for (let now = 0; now < 2000; now += 50) { const [a, b, r, l] = on({ lit: true, now }); assert.ok(a && b && r !== l); } assert.notDeepEqual(on({ lit: true, now: 0 }), on({ lit: true, now: 230 }));
  // (each lit lamp's a little bigger all round than the dull one inside it)
  for (const [q, s] of [[red, 1], [blue, -1]]) { const x = q.positions.filter((_, i) => i % 3 === 0); assert.ok(x.every(v => v * s > 0)); } });

test("it's out the front of the station, clear of the gate and the wall, nose down the driveway", () => { const m = app.match(/\{ x: (-?[\d.]+), z: (-?[\d.]+), h: (-?[\d.]+), unit: "police", name: "The police car"/); assert.ok(m); const [x, z, h] = m.slice(1).map(Number), [gx, gz] = at((GATE[0] + GATE[1]) / 2, FENCE), [o, a, b] = [at(0, 0), at(1, 0), at(0, 1)];
  const E = [a[0] - o[0], a[1] - o[1]], N = [b[0] - o[0], b[1] - o[1]], d = [x - o[0], z - o[1]], back = d[0] * N[0] + d[1] * N[1], along = d[0] * E[0] + d[1] * E[1]; assert.ok(back + 2.3 < FENCE - 1.5, `its tail is ${(FENCE - back - 2.3).toFixed(1)} m from the gate`); assert.ok(along > GATE[0] && along < GATE[1], "in front of the gate");
  assert.ok(Math.sin(h) * -N[0] + Math.cos(h) * -N[1] > .999, "facing the street"); assert.ok(Math.hypot(gx - x, gz - z) < 7); });

test("the page treats it as a car everywhere one counts, and nothing breaks if it can't load", () => {
  assert.match(app, /RIDEK = new Set\(\[[^\]]*unitKit/); for (const list of ["SEAT", "RIDE_REACH", "RIDE_BACK", "RIDE_UP", "CLING", "CLING_TOP"]) assert.match(app, new RegExp(`\\b${list} = \\{[^}]*unitEach`), list);
  assert.match(app, /T\.unitKit\?\.KINDS\[mine\] \? \(townTrafficBodies\[mine\] \? mine : "car"\)/, "traffic"); assert.ok(!S.KINDS.police.body, "a car's size"); assert.match(app, /\|\| unitIs\(T, me\.k\) \? \(q\.car \|\| 0\)/, "the people you talk to"); assert.match(line("const serving = "), /service-vehicles\.mjs\?v=\d+.*\.catch\(/); assert.match(app, /\(!home\.unit \|\| T\.unitKit\)/); for (const k of ["name", "seat", "go", "car", "top", "ride"]) assert.ok(S.KINDS.police[k], k); });

test("it listens to nothing, fetches nothing and keeps no time: the sticks are none of its business", () => { assert.doesNotMatch(src, /addEventListener|fetch\(|import\(|document\.|window\.|localStorage|setInterval|setTimeout|performance|Date/); });
