// The plane and the helicopters stall at 300 m in Inverloch, and stay drawn all the way up (Ash, 31 December 2026: "As I climb in the helicopter or plane it stops rendering properly, rather than this I want my plane to stall and stop", then "Stall around 300 or so").
// The page's own lines, flown over a made-up bit of ground. Run: node --test tools/test-inverloch-flying-high.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), line = a => { const L = app.split("\n").filter(l => l.includes(a)); assert.equal(L.length, 1, a); return L[0]; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HIGH = line("const FLY_HIGH = T.cfg?.place"), LID = line("const lidAt = P =>"), HELI = line("const [lid, room, stall] = lidAt(P); P.vy ="), PLANE = line("const [lid, room, stall] = lidAt(P); P.p +=").split(" if (stall) P.r")[0], sink = line("P.y = lidded(P, P.y + sink * dt, lid);"), lift = line("P.y = lidded(P, P.y + P.vy * dt, lid);"), HK = 1, K = 1;

// one frame at a time: way is 1 (up), 0 or -1, over ground(x)
const fly = (heli, o = {}) => { const S = { said: [], x: 0, v: heli ? 0 : 60, ...o }, P = { heli, air: true, y: S.y ?? 200, p: 0, r: 0, vy: 0, v: S.v, x: 0, z: 0 };
  const step = new Function("P", "S", "climb", "dt", "bsClamp", "toast", "performance", `const T = { cfg: { place: S.place || "inv" } }, C = { tagHigh: S.high || 0, tagOn: !!S.high }, ground = x => S.ground ? S.ground(x) : 10, HK = 1, K = 1, up = true, slow = 0, lowP = 0; ${HIGH}\n${LID}\n P.x += P.v * dt;
    ${heli ? HELI + "\n P.y = lidded(P, P.y + P.vy * dt, lid);" : PLANE + "\n const sink = P.v * Math.sin(P.p); P.y = lidded(P, P.y + sink * dt, lid);"} return lid;`);
  let t = 0; S.P = P; S.run = (secs, way, each) => { const H = []; for (let i = 0; i < secs * 60; i++) { t += 1000 / 60; const y0 = P.y, lid = step(P, S, way, 1 / 60, clamp, s => S.said.push(s), { now: () => t }); each?.(P, P.y - y0, lid); H.push(P.y - (S.ground ? S.ground(P.x) : 10)); } return H; }; return S; };

test("both climb to about 300 m, stall once, and hold level there however long you keep climbing", () => { for (const heli of [true, false]) { const F = fly(heli), H = F.run(60, 1), first = H.findIndex((h, i) => i > 60 && h < H[i - 1]), dip = Math.min(...H.slice(first, first + 180));
  assert.ok(Math.max(...H) <= 300.01 && Math.max(...H) > 299, `${Math.max(...H)}`); assert.ok(H[first] > 290, "it gets there first"); const lost = H[first - 1] - dip; assert.ok(heli ? lost > 4 && lost < 14 : lost > 12 && lost < 35, `it sinks ${lost.toFixed(0)} m`);
  const after = H.slice(-1800); assert.ok(after.every(h => h > 299), "then it holds"); assert.equal(F.said.length, 1); assert.match(F.said[0], /^Stalled\. 300 m/); } });

test("it's yours all through: it dives if you push, comes down when you ask, and stalls again next time up", () => { for (const heli of [true, false]) { const F = fly(heli); F.run(1, 1); while (!(F.P.stall > 0)) F.run(1 / 60, 1); F.run(.3, 1); const y = F.P.y, H = F.run(12, -1); assert.ok(H.at(-1) < y - 90, "down it goes"); assert.ok(!F.P.stalled);
  let again = false; F.run(40, 1, P => { again ||= P.stall > 0; }); assert.ok(again); } });

test("no jolts: nothing you'd feel in a frame, on the way up, at the top, or over hills", () => { const hills = x => 20 + 12 * Math.sin(x / 100) + 1.5 * Math.sin(x / 12);  /* (steeper and rougher than anything round Inverloch) */ for (const heli of [true, false]) { const F = fly(heli, { ground: hills, v: heli ? 50 : 60 }); let was = null, most = 0; const H = F.run(60, 1, (P, d) => { if (was != null) most = Math.max(most, Math.abs(d - was) * 60); was = d; });
  assert.ok(most < 5, `${most.toFixed(1)} m/s in a frame`); assert.ok(Math.max(...H) < 335, `${Math.max(...H).toFixed(0)}`); assert.ok(H.slice(-600).every(h => h > 250)); } });

test("off a cliff at the top, it comes down after the ground gently", () => { const F = fly(false, { ground: x => x < 1500 ? 45 : 2 }); let fast = 0; const H = F.run(80, 1, (P, d) => { if (P.x > 1500) fast = Math.max(fast, -d * 60); }); assert.ok(fast < 32, `${fast.toFixed(0)} m/s`); assert.ok(Math.abs(H.at(-1) - 300) < 3); });

test("200 m in Escape Artist, with the stall and no toast. 1,500 and no stall in the other towns", () => { const F = fly(false, { high: 200, y: 100 }), H = F.run(40, 1); assert.ok(Math.max(...H) <= 200.01 && H.at(-1) > 199); assert.ok(F.P.stalled); assert.deepEqual(F.said, []);
  for (const place of ["moo", "logan"]) { const G = fly(true, { place, y: 1400 }), H2 = G.run(40, 1); assert.ok(Math.max(...H2) > 1499); assert.ok(!G.P.stalled); assert.deepEqual(G.said, []); } });

test("the pieces are where they're used: both kinds go by the same limit, and landing or taking off isn't in it", () => { assert.ok(sink && lift); const F = fly(true, { y: 10 }), H = F.run(10, 1); assert.ok(H.at(-1) > 80 && !F.P.stalled); assert.ok(!/tagHigh \|\| 1500|- 40 \* dt\)\)/.test(app)); });

test("the view starts short of what you're in, so none of it's cut off, but only as near as it needs", () => { const src = app.slice(app.indexOf("  const bsHaze = s =>"), app.indexOf("\n", app.indexOf("  const bsNearFly = "))), F = {}, near = most => { new Function("bsClamp", "bsNearWall", "F", "most", src + " bsNearFly({}, F, most);")(clamp, () => {}, F, most); return F.nearMost; };
  assert.equal(near(19.2 - 19 * .55), 6); assert.ok(near(13 - 7.5) === 5.5, "the plane, slow"); assert.equal(near(4.5 - 1.6).toFixed(1), "2.9", "a seagull"); assert.equal(near(-3), 1.2);
  const hook = line("scene.onBeforeRender = function (r, s, c, ...a) { const F = BS.fly, low"); assert.ok(hook.includes("F?.drive && BS.town === T) { if (c.near > F.nearMost)")); assert.ok(app.includes('if (veh === "drone" && dr.cam) F.nearMost = Infinity;')); });

test("past the edge of the map is haze, by day and by night", () => { const src = app.slice(app.indexOf("  const bsHaze = s =>"), app.indexOf("\n", app.indexOf("  const bsHaze = s =>"))), C = v => ({ v, copy(o) { this.v = o.v; } }), sky = { material: { uniforms: { uBelow: { value: C("black") }, uHorizon: { value: C("pale") } } } }, s = { userData: {}, children: [{}, { material: {} }, sky] }, haze = new Function(src + " return bsHaze;")();
  haze(s); assert.equal(sky.material.uniforms.uBelow.value.v, "pale"); sky.material.uniforms.uHorizon.value.v = "night"; haze(s); assert.equal(sky.material.uniforms.uBelow.value.v, "night"); haze({ userData: {}, children: [] }); });
