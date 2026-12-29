// What the game does with each of Moorooka's buildings (town.json's list), for the tools: left out, moved, or drawn by hand. MOO_STYLE in app.html has them, by where their middles are, and the town's own pieces say what they
// stand in for (`gone` in each: moorooka-strip.mjs and the rest of MOO_PIECES).
//
//   node tools/moorooka/buildings.mjs > buildings.json     for each building, in order: [1 if it's left out, [x, z] it's moved by or null, 1 if it has a line in MOO_STYLE]
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL("../../" + f, import.meta.url), "utf8"), app = read("app.html"), part = (a, b) => { const i = app.indexOf(a); if (i < 0) throw new Error("app.html has changed: " + a); return app.slice(i + a.length, app.indexOf(b, i)); };
globalThis.window = globalThis;
const files = ["moorooka-strip.mjs", ...[...part("const MOO_PIECES = [", "];").matchAll(/"(moorooka-[\w-]+\.mjs)\?v=/g)].map(m => m[1])];
const gone = (await Promise.all(files.map(f => import(new URL("../../town3d/" + f, import.meta.url))))).map(p => p.gone).filter(f => typeof f === "function");
const style = new Function(`return [${part("const MOO_STYLE = [", "\n  ];")}\n];`)();
const b = Buffer.from(JSON.parse(read("town3d/moorooka/town.json")).buildings, "base64"), v = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), out = [];
for (let i = 0; i < v.length; i += 7 + v[i] * 2) { let x = 0, z = 0; for (let k = 0; k < v[i]; k++) { x += v[i + 7 + k * 2] / 10; z += v[i + 8 + k * 2] / 10; } x /= v[i]; z /= v[i];
  const s = gone.some(f => f(x, z)) ? { gone: true } : style.find(q => Math.abs(q.at[0] - x) < 0.6 && Math.abs(q.at[1] - z) < 0.6); out.push([s && (s.gone || s.canopy) ? 1 : 0, s?.shift ?? null, s ? 1 : 0]); }
process.stdout.write(JSON.stringify(out));
