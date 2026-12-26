// The Glade's finer ground (the bank's contours, moved by apply_glade_bank in tools/lidar/model_lidar.py) meets the town's own ground along its edges: node --test tools/test-inverloch-glade-ground.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const model = readFileSync(new URL("../town3d/inverloch-model-v78-13cee243.js", import.meta.url), "utf8"), worker = Buffer.from(/\bcf="([A-Za-z0-9+/=]{20000,})"/.exec(model)[1], "base64").toString();
// the whole of it out of the model's code: its contours, its numbers and the function that lays it
const cut = js => { const f = /function (\w+)\((\w+)\)\{const gladeBankAt=/.exec(js), points = /gladeBase=.*?,\w+=(\w+)\.slice\(\);for\(let k=0/.exec(js.slice(f.index))[1]; let i = f.index, deep = 0; do { deep += { "{": 1, "}": -1 }[js[i]] || 0; i++; } while (deep || js[i - 1] !== "}");
  const from = js.lastIndexOf("const " + points + "=[", f.index), code = js.slice(from < 0 ? js.lastIndexOf("," + points + "=[", f.index) + 1 : from + 6, i), up = /([\w$]+)\*([\w$]+)-gladeBase|\]\*([\w$]+)-gladeBase/.exec(code); return { code: "const " + code, fn: f[1], up: up?.[3] || up?.[2] }; };

for (const [what, js] of [["the page's copy", model], ["the worker's", worker]]) test(`${what}: no step along its edges, on High or on Medium`, () => {
  const { code, fn, up } = cut(js), lay = new Function(`const ${up}=1.5;${code};return ${fn}`)();
  for (const k of [1, 2]) { // (a hillside with a slope each way: where the edge was shifted, the two didn't meet)
    const n = { xMin: -6563.70176, zMin: -3436.27766, dx: 10.013275 * k, dz: 9.974681 * k, nx: Math.floor(1055 / k) + 1, nz: Math.floor(793 / k) + 1, baseYAt: (x, z) => 9 + (x + 20) * .01 - (z + 200) * .04 }, P = lay(n); assert.ok(P, "it's laid");
    const y = (i, j) => P.y[j * P.nx + i], at = (i, j) => [P.xMin + i * P.dx, P.zMin + j * P.dz]; let most = 0;
    const edge = (i, j, a, b) => { const p = at(i, j); assert.ok(Math.abs(y(i, j) - n.baseYAt(...p)) < .015, `${(y(i, j) - n.baseYAt(...p)).toFixed(3)} m at ${p.map(v => v.toFixed(1))}`); most = Math.max(most, Math.abs(y(a, b) - y(i, j))); };
    for (let i = 0; i < P.nx; i++) { edge(i, 0, i, 1); edge(i, P.nz - 1, i, P.nz - 2); } for (let j = 0; j < P.nz; j++) { edge(0, j, 1, j); edge(P.nx - 1, j, P.nx - 2, j); }
    assert.ok(most < .1, `the first row in is ${most.toFixed(2)} m off`); assert.ok(P.nx > 100 && P.nz > 60, "all of it");
  }
});
