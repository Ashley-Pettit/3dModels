// Inverloch's own people: they move whatever the computer asks for, and three in ten are left out. node --test tools/test-inverloch-town-moves.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const at = f => new URL(`../${f}`, import.meta.url), read = f => fs.readFileSync(at(f), "utf8"), app = read("app.html"), srcs = [...app.matchAll(/lib: "\w+Model", src: TOWN3D \+ (?:\(LG_OLD \? "[^"]*" : )?"([^"?]*model[^"?]*\.js)/g)].map(m => m[1]);

test("reduced motion doesn't stop the town: the page says so to every model once it's ready, a sharper one built later too", () => {
  const i = app.indexOf("    const make = (q, own) =>"), make = app.slice(i, app.indexOf("mm.t0 = t0; return mm; };", i)); assert.ok(i > 0); assert.match(make, /mm\.ready\.then\(\(\) => mm\.setAnimating\?\.\(true\), \(\) => \{\}\);/);
  assert.equal(srcs.length, 3); for (const f of srcs) { const model = read("town3d/" + f); assert.match(model, /prefers-reduced-motion: reduce\)"\)\.matches/, `${f} asks the browser`); assert.match(model, /setAnimating:\w+=>\w+\.setAnimating\(\w+\)/, `${f} can be told`); }
  const inv = read("town3d/" + srcs.find(f => /inverloch/.test(f))); assert.match(inv, /this\.animating&&\(this\.time\+=e,.{0,80}\(M=this\.life\)==null\|\|M\.update\(e,this\.time\)/, "the people are part of what stops"); });

test("three in ten are left out, evenly, and the same answer from the numbers the model keeps", () => {
  const src = app.match(/const invFewer = (\(x, z\) => \{.*?\});\n/)[1], fewer = new Function("return " + src)(); let n = 0, out = 0, differ = 0; const by = {};
  for (let x = -480; x < 460; x += 7.31) for (let z = -720; z < 180; z += 6.17) { const o = fewer(x, z), k = Math.floor(x / 160) + "," + Math.floor(z / 160); n++; out += o; if (o !== fewer(new Float32Array([x])[0], new Float32Array([z])[0])) differ++; (by[k] ||= [0, 0])[0]++; by[k][1] += o; }
  assert.ok(Math.abs(out / n - .3) < .01, `${(out / n * 100).toFixed(1)}%`); assert.equal(differ, 0); for (const [k, [a, b]] of Object.entries(by)) if (a > 200) assert.ok(b / a > .22 && b / a < .38, `${k}: ${(b / a * 100).toFixed(0)}%`);
  const said = app.indexOf("!!folk?.(x, z) || invFewer(x, z)"), last = app.lastIndexOf("|| own.noPeople(x, z)", said + 1); assert.ok(said > 0 && last > 0 && said > last, "asked after every place's own"); });

test("nobody's walked who isn't there, and there are fewer walking near you", () => {
  assert.match(app, /if \(w === 0 \|\| w === undefined && globalThis\.anNoPeople\?\.\(x, z\)\) \{ folk\[i\] = 0; return STILL; \}/); assert.match(app, /K = cfg\.place === "inv" \? few \? 4 : 7 : few \? 6 : 10;/); });
