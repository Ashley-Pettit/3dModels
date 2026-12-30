// Inverloch's own people: they move whatever the computer asks for, and six in ten are left out, with nearly half of the parked cars, and a quarter of the street ones moved into the car parks. node --test tools/test-inverloch-town-moves.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const at = f => new URL(`../${f}`, import.meta.url), read = f => fs.readFileSync(at(f), "utf8"), app = read("app.html"), srcs = [...app.matchAll(/lib: "\w+Model", src: TOWN3D \+ (?:\(LG_OLD \? "[^"]*" : )?"([^"?]*model[^"?]*\.js)/g)].map(m => m[1]);

test("reduced motion doesn't stop the town: the page says so to every model once it's ready, a sharper one built later too", () => {
  const i = app.indexOf("    const make = (q, own) =>"), make = app.slice(i, app.indexOf("mm.t0 = t0; return mm; };", i)); assert.ok(i > 0); assert.match(make, /mm\.ready\.then\(\(\) => mm\.setAnimating\?\.\(true\), \(\) => \{\}\);/);
  assert.equal(srcs.length, 3); for (const f of srcs) { const model = read("town3d/" + f); assert.match(model, /prefers-reduced-motion: reduce\)"\)\.matches/, `${f} asks the browser`); assert.match(model, /setAnimating:\w+=>\w+\.setAnimating\(\w+\)/, `${f} can be told`); }
  const inv = read("town3d/" + srcs.find(f => /inverloch/.test(f))); assert.match(inv, /this\.animating&&\(this\.time\+=e,.{0,80}\(M=this\.life\)==null\|\|M\.update\(e,this\.time\)/, "the people are part of what stops"); });

test("six in ten are left out, evenly, and the same answer from the numbers the model keeps; the surf beach keeps the few it had", () => {
  const src = app.match(/const invFewer = (\(x, z, beach = false\) => \{.*?\});\n/)[1], fewer = new Function("return " + src)(); let n = 0, out = 0, differ = 0; const by = {};
  for (let x = -480; x < 460; x += 7.31) for (let z = -720; z < 180; z += 6.17) { const o = fewer(x, z), k = Math.floor(x / 160) + "," + Math.floor(z / 160); n++; out += o; if (o !== fewer(new Float32Array([x])[0], new Float32Array([z])[0])) differ++; (by[k] ||= [0, 0])[0]++; by[k][1] += o; }
  assert.ok(Math.abs(out / n - .605) < .01, `${(out / n * 100).toFixed(1)}%`); assert.equal(differ, 0); for (const [k, [a, b]] of Object.entries(by)) if (a > 200) assert.ok(b / a > .51 && b / a < .7, `${k}: ${(b / a * 100).toFixed(0)}%`);
  let all = 0, there = 0; for (let x = -2600; x < -2280; x += 3.1) for (let z = 1090; z < 1300; z += 3.3) { all++; there += fewer(x, z, true); assert.ok(fewer(x, z) || !fewer(x, z, true)); } assert.ok(Math.abs(there / all - .51) < .02, `${there / all}`);
  const said = app.indexOf("!!folk?.(x, z) || invFewer(x, z, !!duneAsset?.day?.on(x, z))"), last = app.lastIndexOf("|| own.noPeople(x, z)", said + 1); assert.ok(said > 0 && last > 0 && said > last, "asked after every place's own"); });

test("nobody's walked who isn't there, and there are fewer walking near you", () => {
  assert.match(app, /if \(w === 0 \|\| w === undefined && globalThis\.anNoPeople\?\.\(x, z\)\) \{ folk\[i\] = 0; return STILL; \}/); assert.match(app, /K = cfg\.place === "inv" \? few \? 2 : 4 : few \? 6 : 10;/); });

test("nearly half of the parked cars are never made, evenly, whoever adds them, and nobody left out is made either", () => {
  const less = new Function("return " + app.match(/const invFewerCars = (\(x, z\) => \{.*?\});\n/)[1])(); let n = 0, out = 0; const by = {}; for (let x = -480; x < 460; x += 5.31) for (let z = -720; z < 180; z += 5.17) { const o = less(x, z), k = Math.floor(x / 160) + "," + Math.floor(z / 160); n++; out += o; (by[k] ||= [0, 0])[0]++; by[k][1] += o; }
  assert.ok(Math.abs(out / n - .475) < .012, `${out / n}`); for (const [k, [a, b]] of Object.entries(by)) if (a > 300) assert.ok(b / a > .39 && b / a < .56, `${k}: ${b / a}`);
  const inv = read("town3d/" + srcs.find(f => /inverloch/.test(f))); assert.match(inv, /addParkedShape\(t,e\)\{\/\*anFewer1\*\/const anGo=globalThis\.anFewerCars;anGo&&\(t=t\.filter/); assert.match(app, /globalThis\.anFewerCars = inv \? invCarOut : null;/);
  // (the model's own loop, on five people and two umbrellas)
  const code = inv.match(/if\(globalThis\.anNoPeople\)(\{const no=globalThis\.anNoPeople;.*?c\.length=k\*3\})const w=/)[1], run = new Function("l", "h", "u", "c", code), l = [0, 1, 0, 1, 1, 0, 2, 1, 0, 3, 1, 0, 4, 1, 0], h = [0, 1, 2, 3, 4], u = [..."abcde"], c = [1, 0, 0, 2, 0, 0];
  globalThis.anNoPeople = x => x === 1 || x === 4; run(l, h, u, c); delete globalThis.anNoPeople; assert.deepEqual([l, h, u, c], [[0, 1, 0, 2, 1, 0, 3, 1, 0], [0, 2, 3], ["a", "c", "d"], [2, 0, 0]]); });

test("a quarter of the street cars went into the car parks: as many come back as go, off streets all over town and into places meant for a car, the car parks filling evenly", async () => {
  const cut = app.slice(app.indexOf("const INV_CAR_MOVES = {"), app.indexOf("  function townWalkers(")), [M, out] = new Function("invFewerCars", cut + "return [INV_CAR_MOVES, invCarOut];")(new Function("return " + app.match(/const invFewerCars = (\(x, z\) => \{.*?\});\n/)[1])());
  const two = L => L.flatMap((v, i) => i % 2 ? [] : [[v / 4, L[i + 1] / 4]]), from = two(M.from), to = two(M.to), hash = new Function("return " + app.match(/const invFewerCars = (\(x, z\) => \{.*?\});\n/)[1])();
  assert.equal(from.length, 127); assert.equal(to.length, from.length); assert.equal(new Set([...from, ...to].map(String)).size, 254, "each once");
  for (const p of from) assert.ok(out(...p) && out(p[0] + .1, p[1] - .1), "gone, however its place is rounded"); for (const p of to) assert.ok(!out(...p)); assert.equal(out(3.3, 4.4), hash(3.3, 4.4)); assert.equal(out(-812.2, 91.7), hash(-812.2, 91.7));
  // (every one that goes stood at the edge of a street, not in a bay. The map's own numbers, so past its west edge, where the wider one carries on, isn't asked)
  const { roads } = JSON.parse(read("town3d/town.json")), line = roads.filter(r => r[0] <= 3).map(r => [r[3] / 20, r[5].map(v => v / 10)]);
  const edge = (x, z) => Math.min(...line.map(([half, p]) => { let d = 1e9; for (let k = 0; k + 3 < p.length; k += 2) { const ux = p[k + 2] - p[k], uz = p[k + 3] - p[k + 1], t = Math.max(0, Math.min(1, ((x - p[k]) * ux + (z - p[k + 1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - p[k] - ux * t, z - p[k + 1] - uz * t)); } return d - half; }));
  for (const p of from) if (p[0] > -4000) assert.ok(edge(...p) < 1, `${p} isn't on a street`);
  const S = await import("../town3d/inverloch-streets.mjs"), E = await import("../town3d/inverloch-eagles.mjs"), { LOTS } = await import("../town3d/inverloch-lots.mjs"), lots = [...LOTS, S.RAMP_LOT].map(l => ({ l, at: l.rows.flatMap(r => S.bays(r).filter(b => b.full).map(b => { const s = r.long ? b.length / 2 - 3 : 0; return [+(b.mid[0] + b.dir[0] * s).toFixed(2), +(b.mid[1] + b.dir[1] * s).toFixed(2)]; })) }));
  const beside = (p, q, d) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d, seen = [...lots.flatMap(q => q.at), ...E.cars.map(c => [c.x, c.z])], rest = to.filter(p => !seen.some(q => beside(p, q, .3)));
  // (the rest are in the bays that aren't on either list: FoodWorks', A'Beckett Street's and Williams Street's, and the Environment Centre's)
  assert.ok(rest.length < 35 && rest.every(([x, z]) => x > -240 && x < -40 && z > -445 && z < -225), `${rest.length} aren't in a bay we know: ${rest.slice(0, 5).join(" / ")}`);
  for (const { l, at } of lots) { if (at.length < 7) continue; const n = at.filter(q => !out(...q)).length / at.length; assert.ok(n > .6 && n < .95, `${l.name || "the boat ramp"}: ${(n * 100).toFixed(0)}% of its cars`); }
  for (const [x, z] of [...LOTS, S.RAMP_LOT].flatMap(l => l.accessible || [])) assert.ok(!to.some(p => beside(p, [x, z], 2.5)), "the accessible bays stay free"); });

test("the flags swing whatever the computer asks for, the war memorial's two as well as The Hub's", () => {
  const cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); assert.ok(i > 0 && j > i, a); return app.slice(i, j); };
  const loop = cut("if (inTown || NO_NEWS) {", "townModelFrame(); return;"); assert.match(loop, /bsGuests\(W, t, ms, dt, lit, false, st\);/); assert.doesNotMatch(loop, /reduced-motion/);
  const guests = new Function("BS", cut("  function bsGuests(", "  function renderWeather()") + "return bsGuests;")({}), W = { invFlags: [0, 1, 2, 3].map(() => ({ rotation: { y: -1.7 } })) }, seen = W.invFlags.map(() => new Set());
  for (let t = 0; t < 3; t += .25) { guests(W, t, 0, .25, 0, false, { wind: 9 }); W.invFlags.forEach((f, i) => { assert.ok(f.rotation.y > -.21 && f.rotation.y < .51, "all in the same wind"); seen[i].add(f.rotation.y.toFixed(2)); }); } for (const s of seen) assert.ok(s.size > 8);
  // (a flag for each of the memorial's poles, among the ones that swing, and none left in its stonework)
  const poles = JSON.parse(app.match(/const TOWN_MEMORIAL_POLES = (\[\[.*?\]\]);/)[1].replace(/\.0\b/g, "")); assert.equal(poles.length, 2); assert.match(cut("  function bsBuild(", "  function bsLights("), /of TOWN_MEMORIAL_POLES\) \{[^]*?W\.invFlags\.push\(fg\);/);
  const stone = cut("  function townModelExtras(", "W.invStood = "); assert.match(stone, /TOWN_MEMORIAL_POLES\.forEach/); assert.doesNotMatch(stone, /invAustr/); });
