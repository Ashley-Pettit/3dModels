// Signs on a fence in Inverloch that read back to front until 28 December 2026: they were put up facing the fence. Each has to face the side you read it from: node --test tools/test-inverloch-signs-read-right.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { THREE, PLACES, LANDS } from "./inverloch/places-stub.mjs";
import { placesKit } from "../town3d/inverloch-kit.mjs?v=10";
// where a picture is and which way it faces ([x, z] of its middle, [x, z] of where it looks)
const facing = (name, small) => { const [n] = name.split("."), parts = [], T = {}, m = { groundAt: LANDS[small ? "Medium" : "High"], addParts: p => parts.push(...p) }, art = {}; for (const q of [n, "reserveWayIn"]) for (const [a, v] of Object.entries(PLACES[q].art || {})) art[q + "." + a] = v;
  const kit = placesKit(THREE, T, m, { grid: { polygon() {}, post() {} }, shade: k => () => k, small, art }); PLACES[n].build(kit.place(311, n), T, m, {}); const spots = { ...kit.spots }, made = kit.finish(), out = [], [a, b, w, h, no] = spots[name], sheets = parts.filter(p => p.map && p.roughness === .8 && p.color);  // (one for each of the two pictures that has a sign on it)
  { const i = no || 0, p = sheets[i] || sheets[0]; const tall = i ? made.second?.[1] : made.picture[1], q = p.positions, U = p.uvs; for (let j = 0; j + 17 < q.length; j += 18) { const u = (U[j / 3 * 2] + U[(j / 3 + 2) * 2]) / 2 * 2048, v = (1 - (U[j / 3 * 2 + 1] + U[(j / 3 + 2) * 2 + 1]) / 2) * tall; if (u < a || u > a + w || v < b || v > b + h) continue;
    const V = [0, 3, 6].map(o => [q[j + o], q[j + o + 1], q[j + o + 2]]), e = V[1].map((c, o) => c - V[0][o]), f = V[2].map((c, o) => c - V[0][o]), N = [e[1] * f[2] - e[2] * f[1], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...N); if (l < 1e-6) continue; const flip = U[(j / 3 + 1) * 2] < U[j / 3 * 2]; out.push({ at: [(V[0][0] + V[2][0]) / 2, (V[0][2] + V[2][2]) / 2], to: N.map(c => c / l), flip }); } }
  return out; };
// each sign, and somewhere near it that you stand to read it
const READ = { "rsl.members": [-318, -461], "rsl.entry": [-318, -461], "rsl.here": [-318, -461], "kinder.staff": [-254, -694], "reilly.rear": [-134.2, -513], "bpCorner.korum": [-18, -580] };
for (const [name, eye] of Object.entries(READ)) test(`${name} reads the right way round from where you'd read it`, () => {
  for (const small of [false, true]) { const all = facing(name, small).filter(({ at }) => Math.hypot(at[0] - eye[0], at[1] - eye[1]) < 15); assert.ok(all.length, "it's not there"); assert.ok(all.every(({ at, to, flip }) => !flip && (eye[0] - at[0]) * to[0] + (eye[1] - at[1]) * to[1] > .3), `${JSON.stringify(all.map(o => ({ at: o.at.map(v => +v.toFixed(1)), to: o.to.map(v => +v.toFixed(2)) })))} from ${eye}`); } });
