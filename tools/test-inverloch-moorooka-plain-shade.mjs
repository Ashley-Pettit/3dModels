// Moorooka's plain buildings: no shadow falls on them (tools/moorooka/plain_shade.py, and anShadeWall in app.html). Run: node --test tools/test-inverloch-moorooka-plain-shade.mjs
// (named so the pull request check, which runs tools/test-inverloch-*, picks it up)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), model = read("town3d/moorooka/moorooka-model.js"), cut = "}function Z_(";
// the model's own shape builder, its houses and their paint, out of the bundle
globalThis.window = globalThis; assert.equal(model.split(cut).length, 2); (0, eval)(model.replace(cut, "}globalThis.__moo={Shape:se,building:$_,paint:qn};function Z_("));
const { Shape, building, paint } = globalThis.__moo;

// (the corners are packed as they're made since tools/moorooka/light.py: the way one faces and its light are in n, four small numbers, the light in twentieths)
const glow = (s, i) => s.anR.n[i * 4 + 3] / 20;
// a building 12 by 9 m, its street to the north (z under 0): `hill` is how far the ground falls away to the south. Back come its triangles: where they are, which way they face, whether they're marked
const HOUSE = 0, SHED = 1, SHOP = 2, RING = [0, 0, 12, 0, 12, 9, 0, 9], NORTH = z => Math.abs(z) < .2;
const build = ({ kind = HOUSE, style = null, set = null, wall, far = false, eave = 4, hill = 0, street = -20 } = {}) => { globalThis.anStyle = () => style; globalThis.anSet = () => set; globalThis.anShadeWall = wall; building.road = () => [0, street];
  const s = new Shape(); building(s, { yAt: (x, z) => -hill * Math.max(0, z) / 9 }, RING, eave, eave + 1.6, [150, 150, 150], kind, true, () => .5, 0, true, far); assert.equal(s.ns, 0); assert.equal(s.wk, null);
  const { p, n } = s.anR; return Array.from({ length: s.anN / 3 }, (_, t) => { const i = t * 3; return { marked: glow(s, i) < -.5, ny: n[i * 4 + 1] / 127, y: Math.max(...[1, 4, 7].map(k => p[i * 3 + k])), z: [2, 5, 8].map(k => p[i * 3 + k]), x: [0, 3, 6].map(k => p[i * 3 + k]) }; }); };
const flat = t => Math.abs(t.ny) > .99, inside = t => t.z.every(z => z > -.2 && z < 9.2) && t.x.every(x => x > -.2 && x < 12.2);

test("the model holds the patch", () => { assert.match(execFileSync("python3", [new URL("moorooka/plain_shade.py", import.meta.url).pathname, "--check"], { encoding: "utf8" }), /leaves shadows off/); });

test("a plain house, shed and shop are marked all over; the front step isn't", () => {
  for (const kind of [HOUSE, SHED, SHOP]) { const T = build({ kind }), bare = T.filter(t => !t.marked); assert.ok(T.length > 10); assert.equal(bare.length, kind === HOUSE ? 10 : 0, `kind ${kind}`);
    for (const t of bare) assert.ok(t.y < .4 && t.z.every(z => z < .1), "only the step at the door"); } });

test("from far off it's marked all over, without asking about its walls", () => { const T = build({ far: true, wall: () => assert.fail("asked") }); assert.ok(T.length && T.every(t => t.marked)); });

test("a wall with an awning over it keeps its shade, and its windows and door do too; the other walls and the roof don't", () => {
  const asked = [], T = build({ wall: (x0, z0, x1, z1) => { asked.push([x0, z0, x1, z1]); return NORTH(z0) && NORTH(z1); } }); assert.equal(asked.length, 4);
  const north = T.filter(t => t.z.every(z => z > -.7 && z < .001) && !flat(t) && t.y < 3.9 && t.y > .5), rest = T.filter(t => t.z.some(z => z > .5)); assert.ok(north.length > 8 && rest.length > 20);
  assert.ok(north.every(t => !t.marked), "the shaded wall"); assert.ok(rest.every(t => t.marked), "everything else"); });

test("a hillside house's stairs, landing and concrete keep their shade; its walls and windows are marked", () => {
  const T = build({ set: [6, 4.5, 1], eave: 3, hill: 1.2, street: 29 }), out = T.filter(t => t.z.every(z => z > 8.9) && t.z.some(z => z > 9.4) && t.y < 1.3); assert.ok(out.length > 20, "it has stairs out the front");
  assert.ok(out.filter(flat).length > 4 && out.every(t => !t.marked)); const body = T.filter(t => inside(t) && !flat(t) && t.z.every(z => z < 8.8)); assert.ok(body.length > 10 && body.every(t => t.marked)); });

test("a servo's canopy isn't marked: its underside and the concrete under it are in its own shade", () => { const T = build({ kind: SHED, style: { canopy: { band: 1 }, flat: true, kind: SHED } }); assert.ok(T.length > 20 && T.every(t => !t.marked)); });

test("the shader leaves the sun's shadow out where a corner is marked, and a window's light at night is as it was", () => {
  const s = { uniforms: {}, vertexShader: "#include <common>\n#include <begin_vertex>", fragmentShader: "#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_begin>\n" }; paint().onBeforeCompile(s);
  assert.match(s.fragmentShader, /bool anShade = receiveShadow && vGlow > -0\.5;\n#define receiveShadow anShade\n#include <lights_fragment_begin>\n#undef receiveShadow\n/); assert.equal(s.fragmentShader.split("#include <lights_fragment_begin>").length, 2);
  assert.match(s.fragmentShader, /vGlow < -0\.5 \? vGlow \+ 2\.0 : vGlow/); const own = new Shape(); own.quad(0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, [1, 1, 1], 1); assert.equal(own.anN, 6); for (let i = 0; i < 6; i++) assert.equal(glow(own, i), 1, "nothing else the model builds is marked"); });

for (const page of ["app.html", "beta/app.html"]) test(`${page}: which walls keep their shade`, () => {
  const app = read(page), i = app.indexOf("  const MOO_FRONTS = ["), FRONTS = app.slice(i, app.indexOf("\n  ];", i)) + "\n  ];\n", a = app.indexOf("  { const cell = (i, j) => i * 4096 + j, along = walls"), b = app.indexOf("\n  // ", a); assert.ok(i > 0 && a > 0);
  const F = new Function("window", "bsClamp", `${FRONTS}${app.slice(a, b)}\nreturn MOO_FRONTS;`)(globalThis, (v, lo, hi) => Math.max(lo, Math.min(hi, v))), { anShadeWall: shade, anNoHood: hood } = globalThis;
  const on = (f, q = shade) => q(...f.a, ...f.b), named = n => F.find(f => f.shops?.some(s => s.n === n));
  for (const n of ["inline physio.", "Bugsy's Fish & Chips", "PaintRight", "Sundays Cafe"]) assert.ok(on(named(n)), `${n} has a verandah`);
  for (const n of ["Red Rooster", "PRESTIGE", "JAX TYRES & AUTO"]) { assert.ok(!on(named(n)), `${n} is a plain wall with a sign on it`); assert.ok(on(named(n), hood), `${n}: no window hoods behind the sign, as before`); }
  const f = named("inline physio."), d = [f.b[0] - f.a[0], f.b[1] - f.a[1]]; assert.ok(!shade(...f.b, f.b[0] - d[1] * 2, f.b[1] + d[0] * 2), "its long side doesn't"); assert.ok(!shade(-389, 218, -377, 218), "a house on Keats Street"); });
