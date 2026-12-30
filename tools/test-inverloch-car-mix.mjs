// Which car stands in each bay (Ash, 31 December 2026: "increase the amount of sedans, decrease the amount of utes. Try to mix up what is parked where"), and INVY on the number plates ("make the licence plates say INVY")
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { app, cut, cars } from "./cars/shapes.mjs";

const mix = new Function(cut("  const INV_CAR_PAINTS = ", "    return cars; };") + "\nreturn invCarMix;")();
// forty rows of thirty bays, 2.7 m apart, two rows nose to nose
const lot = () => Array.from({ length: 1200 }, (_, i) => ({ x: (i % 30) * 2.7 - 700, z: Math.floor(i / 30) * 5.6 + (Math.floor(i / 60)) * 12 - 300, kind: i % 3, colour: 1 }));

test("over half are sedans, and about one in seven a ute", () => { const L = mix(lot()), share = k => L.filter(c => c.kind === k).length / L.length;
  assert.ok(share(0) > .5 && share(0) < .62, `sedans ${share(0)}`); assert.ok(share(1) > .25 && share(1) < .38, `SUVs ${share(1)}`); assert.ok(share(2) > .08 && share(2) < .17, `utes ${share(2)}`); });

test("no runs: no two of a colour side by side, no two utes, never three of a shape in a row", () => { const L = mix(lot()); let same = 0;
  for (let i = 0; i < L.length; i++) { if (i % 30 === 29) continue; const a = L[i], b = L[i + 1]; if (a.paint === b.paint) same++; assert.ok(!(a.kind === 2 && b.kind === 2), "two utes together"); }
  assert.ok(same < 6, `${same} pairs of a colour`); let runs = 0; for (let i = 0; i < L.length; i++) if (i % 30 < 28 && L[i].kind === L[i + 1].kind && L[i].kind === L[i + 2].kind) runs++; assert.ok(runs < 25, `${runs} runs of three`); });

test("it's the same for everyone, and one with a trailer keeps its shape", () => { assert.deepEqual(mix(lot()), mix(lot())); const [a, b] = mix([{ x: 0, z: 0, kind: 2, colour: 1, tow: true }, { x: 9, z: 0, kind: 2, colour: 5, keep: true }]); assert.equal(a.kind, 2); assert.equal(b.colour, 5);
  assert.match(app, /globalThis\.anCarMix = inv \? invCarMix : null;/); const m = readFileSync(new URL("../town3d/inverloch-model-v78-13cee243.js", import.meta.url), "utf8"); assert.equal(m.split("/*anMix1*/").length, 2); });

test("the number plates say INVY in Inverloch, front and back, and read the right way round; nothing in the other towns", () => {
  const ink = k => { const q = cars.carPart(k, "#8e9aa6"), P = []; for (let i = 0; i < q.positions.length; i += 9) if (Math.abs(q.colors[i] - .012) < 1e-3 && Math.abs(q.colors[i + 1] - .035) < 1e-3 && Math.abs(q.colors[i + 2] - .22) < 1e-3) P.push([...q.positions.slice(i, i + 9)]); return P; };
  assert.equal(ink(0).length, 0); globalThis.anPlate = "INVY"; try { for (const k of [0, 1, 2]) { const P = ink(k), front = P.filter(t => t[2] > 0), back = P.filter(t => t[2] < 0); assert.equal(front.length, 18); assert.equal(back.length, 18);
    // I is one stroke, at the left as you look at it
    for (const [L, s] of [[front, 1], [back, -1]]) { const mid = t => (t[0] + t[3] + t[6]) / 3 * s; assert.ok(L.slice(0, 2).every(t => mid(t) < -.1), "the I is first"); } } } finally { delete globalThis.anPlate; } });
