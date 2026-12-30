// The traffic goes round every roundabout clockwise, as in Australia (Ash, 23 December 2026: "Some cars in Inverloch are acting American again. We drive
// left around a roundabout"), and keeps to the left on the way in and out. Runs the app's own traffic on Inverloch's and Moorooka's own streets.
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm"), path = require("node:path"), { test } = require("node:test");
const at = f => path.join(__dirname, "..", f), app = fs.readFileSync(at("app.html"), "utf8"), between = (a, b) => { const i = app.indexOf(a); assert.ok(i >= 0, a); return app.slice(i, app.indexOf(b, i)); };
const collision = import("../src/explore/collision.mjs");
const code = between("  const townLaneOf = r =>", "  // 109 Cashin Street.") + between("  function townIndicatorSide(", "  function townCritter(") + between("  async function townStreetData(cfg) {", "\n  }\n") + "\n  }\n";
class Stub { constructor() { this.elements = [1]; } makeScale() { return this; } set() { return this; } identity() { return this; } compose() { return this; } setFromEuler() { return this; } }

// each roundabout, from the street list: its middle and size, by the pieces of road marked as a ring
function rings(town) {
  const out = []; for (const r of town.roads) { if (!(r[2] & 2)) continue; const p = []; for (let i = 0; i < r[5].length; i += 2) p.push([r[5][i] / 10, r[5][i + 1] / 10]); const g = out.find(o => o.pts.some(a => p.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1))); if (g) g.pts.push(...p); else out.push({ pts: p }); }
  for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) if (out[i].pts.some(a => out[j].pts.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1))) { out[i].pts.push(...out[j].pts); out.splice(j, 1); }
  for (const o of out) { const xs = o.pts.map(p => p[0]), zs = o.pts.map(p => p[1]); o.x = (Math.min(...xs) + Math.max(...xs)) / 2; o.z = (Math.min(...zs) + Math.max(...zs)) / 2; o.r = o.pts.reduce((s, p) => s + Math.hypot(p[0] - o.x, p[1] - o.z), 0) / o.pts.length; }
  return out.filter(o => o.r > 4 && o.r < 40);
}

async function drive(place, town, ring, minutes) {
  let now = 5000, startup; const F = { pos: { x: ring.x, y: 60, z: ring.z + ring.r + 25 }, yaw: 0 }, T = { cfg: { place }, walk: false }, { townTrafficBodies, townTrafficSweep } = await collision;
  const cfg = { place, assets: "", pre: ["town.json"] }, ctx = vm.createContext({ BS: { B: { THREE: Object.fromEntries(["Matrix4", "Quaternion", "Euler", "Vector3"].map(k => [k, Stub])) }, town: T, fly: F }, townTrafficBodies, townTrafficSweep, setTimeout: f => { startup = f; }, townSoon: (T, ms, f) => { startup = f; }, performance: { now: () => now }, matchMedia: () => ({ matches: false }), Float32Array,
    bsClamp: (x, lo, hi) => Math.max(lo, Math.min(x, hi)), townPlaneParts: () => [], townCarPart: () => ({}), townCarGlass: () => ({}), townCarLamps: () => ({}), townSignalCar: () => ({ setMatrix() {}, setSignal() {}, remove() {} }), townSpinner: () => null, townAsset: () => "town.json", fetch: async () => ({ ok: true, json: async () => town }) });
  vm.runInContext("let seed=41; Math.random=()=>((seed=(Math.imul(1664525, seed)+1013904223)>>>0)/4294967296)", ctx); vm.runInContext(code, ctx);
  const P = ctx.townTraffic(T, { addParts: () => ({ setMatrix() {}, remove() {} }) }, F, () => 0, cfg); await startup(); assert.ok(P.cars.length, `${place}: no cars`);
  const res = { right: 0, wrong: 0, bad: null }, was = new Map(), isRing = new Map(), onRing = r => { let v = isRing.get(r); if (v === undefined) { v = true; for (let i = 0; i < r.n; i++) if (Math.abs(Math.hypot(r.p[i * 2] - ring.x, r.p[i * 2 + 1] - ring.z) - ring.r) > 3) v = false; isRing.set(r, v); } return v; };
  for (let k = 0; k < minutes * 600; k++) { now += 100; P.frame(); for (const C of P.cars) { const b = was.get(C); was.set(C, { x: C.x, z: C.z }); if (!b || C.x == null || C.r === undefined) continue; const step = Math.hypot(C.x - b.x, C.z - b.z); if (step < .15 || step > 4) continue;
    if (!onRing(C.r)) continue; const dx = C.x - ring.x, dz = C.z - ring.z, round = (dx * (C.z - b.z) - dz * (C.x - b.x)) / (Math.hypot(dx, dz) * step);  // (more than 0: clockwise, seen from above)
    // (half a second of it, not the one step sideways as a car swings on to the ring)
    C.against = round < -.6 ? (C.against || 0) + 1 : 0; if (round > .6) res.right++; if (C.against > 5) { res.wrong++; res.bad ??= [C.x.toFixed(1), C.z.toFixed(1), "minute " + (k / 600).toFixed(1)]; } } }
  return res;
}

for (const [place, file] of [["inv", "town3d/town.json"], ["moo", "town3d/moorooka/town.json"]]) test(`${place}: every car goes round the roundabouts clockwise`, async () => {
  const town = JSON.parse(fs.readFileSync(at(file), "utf8")), list = rings(town); assert.ok(list.length >= 5, `${list.length} roundabouts`); let seen = 0;
  for (const ring of list) { const r = await drive(place, town, ring, 12); assert.equal(r.wrong, 0, `the wrong way round (${ring.x.toFixed(0)}, ${ring.z.toFixed(0)}): ${r.wrong} times, ${r.right} the right way, first at ${r.bad}`); if (r.right) seen++; }
  assert.ok(seen >= 4, `cars seen going round only ${seen} of ${list.length}`);  // (the traffic keeps to the main streets, so not every one has any)
});
