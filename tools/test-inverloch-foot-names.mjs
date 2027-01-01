// The black and white place names on foot: only the ones you can see, each where you'd walk in (town3d/inverloch-foot-names.mjs, tools/town/inverloch_names_on_foot.py): node --test tools/test-inverloch-foot-names.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { NEAR, SKY_ONLY, SPOTS, UP, footNames, hides, sees } from "../town3d/inverloch-foot-names.mjs";
import { DOOR, at as espy } from "../town3d/inverloch-espy.mjs";
import { at as racv } from "../town3d/inverloch-racv.mjs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), app = read("app.html"), SRC = read("town3d/inverloch-foot-names.mjs"), model = read("town3d/" + app.match(/inverloch-model-v78-[0-9a-f]+\.js/)[0]), map = JSON.parse(read("town3d/town.json")), town = map.meta;
const from = model.indexOf('[{id:"town",name:"'), list = new Function("return " + model.slice(from, model.indexOf("];function", from) + 1))(), middle = p => [(p.lon - town.origin[0]) * town.metresPerDegree[0], -(p.lat - town.origin[1]) * town.metresPerDegree[1]];
// a wall's shape as src/explore/collision.mjs keeps it: four corners, square on
const shape = (x0, z0, x1, z1, more = {}) => ({ edges: [[x0, z0, 1, 0], [x1, z0, 0, 1], [x1, z1, -1, 0], [x0, z1, 0, -1]].map(([x, z, dx, dz]) => ({ x, z, nx: -dz, nz: dx })), x0, z0, x1, z1, ...more });
// and a line's first hit on any of them, as its trace does it
const tracer = all => (ax, az, bx, bz, meets) => { let best = null; for (const B of all) { let a = 0, b = 1; for (const [o, d, lo, hi] of [[ax, bx - ax, B.x0, B.x1], [az, bz - az, B.z0, B.z1]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) b = -1; continue; } const p = (lo - o) / d, q = (hi - o) / d; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); }
  if (a > 0 && a <= b && (!best || a < best.t) && meets(B, a)) best = { t: a, shape: B }; } return best; };
const flat = () => 0, eye = (x, z, y = 1.8) => ({ x, y, z }), spot = (x, z, more) => ({ x, y: UP, z, ...more });

test("the model asks where its names go only while you're on foot, so Sky view, cars and planes can't differ", () => {
  execFileSync("python3", [fileURLToPath(new URL("town/inverloch_names_on_foot.py", import.meta.url)), "--check"]);
  assert.equal(model.split("globalThis.anFootNames").length, 2); assert.ok(model.includes("const anF=globalThis.anOnFoot?.()?globalThis.anFootNames?.(t.position):null,")); assert.ok(model.includes("const a=anF?anF(o.place):o.place;"));
  assert.match(app, /globalThis\.anOnFoot = \(\) => !!BS\.town\?\.walk && !BS\.town\.car\?\.in;/); assert.match(app, /globalThis\.anFootNames = namesAsset \? namesAsset\.footNames\(/); assert.match(app, /ro\?\.disconnect\(\); globalThis\.anFootNames = null; \};/); });

test("the model's own list, run: the same names in the same places as ever from above, and the page's spots on foot", () => {
  const a = model.indexOf("class f3{constructor("), b = model.indexOf("const p3=[", a), src = model.slice(a, b), was = src.replace("const anF=globalThis.anOnFoot?.()?globalThis.anFootNames?.(t.position):null,r=", "const r=").replace("const a=anF?anF(o.place):o.place;", "const a=o.place;"); assert.notEqual(src, was);
  class V { set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } distanceTo(p) { return Math.hypot(this.x - p.x, this.y - p.y, this.z - p.z); } project(c) { const dx = this.x - c.position.x, dy = this.y - c.position.y, dz = this.z - c.position.z, d = c.down ? -dy : -dz; this.x = dx / d; this.y = (c.down ? -dz : dy) / d; this.z = d > 0 ? .5 : 2; return this; } }
  const k = (o, n, v) => { o[n] = v; }, make = s => { const document = { createElement: () => ({ style: {}, addEventListener() {}, offsetWidth: 100, offsetHeight: 26 }) }; return new (new Function("k", "X", "document", s + ";return f3;")(k, V, document))({ appendChild() {}, style: {} }, list.map(p => { const [x, z] = middle(p); return { ...p, x, y: 10 + (p.lift || 0), z }; }), () => {}); };
  const A = make(was), B = make(src), look = (L, c, far) => { L.update(c, 1280, 720, far); return L.items.filter(i => i.shown).map(i => i.place.id + i.el.style.transform).join(); }; let asked = 0, seen = 0;
  try { globalThis.anFootNames = () => { asked++; return p => ({ x: 0, y: 4, z: -50, maxDist: p.id === "hub" ? Infinity : 0 }); }; globalThis.anOnFoot = () => false;
    for (const p of list) for (const up of [60, 300, 1200]) for (const down of [true, false]) { const [x, z] = middle(p), c = { down, position: { x: x + 20, y: up, z: z + (down ? 10 : 200) } }, s = look(A, c, Math.max(350, up * 10)); assert.equal(look(B, c, Math.max(350, up * 10)), s); seen += s ? 1 : 0; }
    assert.ok(seen > 100, `${seen}`); assert.equal(asked, 0);
    globalThis.anOnFoot = () => true; const s = look(B, { position: { x: 0, y: 2, z: 0 } }, 350); assert.match(s, /^hub[^,]*/); assert.equal(B.items.filter(i => i.shown).length, 1); assert.equal(asked, 1); }
  finally { delete globalThis.anFootNames; delete globalThis.anOnFoot; } });

test("every name in the model has a spot to walk to, or is open water", () => {
  const ids = list.map(p => p.id); assert.deepEqual([...Object.keys(SPOTS), ...SKY_ONLY].sort(), [...ids].sort()); assert.deepEqual([...SKY_ONLY].sort(), list.filter(p => p.kind === "water").map(p => p.id).sort());
  for (const p of list) { if (!SPOTS[p.id]) continue; const [x, z] = SPOTS[p.id], [X, Z] = middle(p), d = Math.hypot(x - X, z - Z); assert.ok(d < (p.id === "industrial" ? 250 : 50), `${p.name}: ${d.toFixed(0)} m from its middle`); } });

test("a name's spot is outside, in front of a door and not in a wall", () => {
  const inRing = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const a = p[i] / 10, b = p[i + 1] / 10, d = p[j] / 10, e = p[j + 1] / 10; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  const near = ([x, z], [a, b], m, n) => assert.ok(Math.hypot(x - a, z - b) < m, `${n}: ${Math.hypot(x - a, z - b).toFixed(1)} m`);
  near(SPOTS.espy, espy(DOOR, 2), 2.5, "the Esplanade Hotel's door"); near(SPOTS.racv, racv(11.5, 31), 4, "the RACV's porch");
  for (const id of ["school", "police", "yacht", "transfer", "rsl"]) { const [x, z] = SPOTS[id]; assert.ok(!map.buildings.some(b => b.p && inRing(x, z, b.p)), `${id} is in a building`); } });

test("a building in the way hides it; a stall, a front fence, a tree or a car doesn't", () => {
  const see = (...all) => sees(eye(0, 0), spot(0, -60), tracer(all), flat); assert.ok(see()); assert.ok(!see(shape(-10, -40, 10, -30))); assert.ok(see(shape(4, -40, 20, -30)));
  assert.ok(see(shape(-1.5, -33, 1.5, -30))); assert.ok(see(shape(-10, -30.2, 10, -30))); for (const k of ["tree", "car", "post"]) assert.ok(see(shape(-10, -40, 10, -30, { [k]: true })), k);
  assert.ok(hides(shape(0, 0, 3, 9))); assert.ok(!hides(shape(0, 0, 3, 3))); });

test("so does a hill, and not the ground you're both standing on", () => {
  const hill = (x, z) => 9 * Math.exp(-(((z + 50) / 12) ** 2)), slope = (x, z) => -z * .1; assert.ok(!sees(eye(0, 0), spot(0, -100), () => null, hill)); assert.ok(sees(eye(0, 0), { x: 0, y: 14, z: -100 }, () => null, slope));
  assert.ok(sees(eye(0, 0, 40), spot(0, -100), () => null, flat)); assert.ok(sees(eye(0, 0, 40), spot(0, -100), tracer([shape(-10, -40, 10, -30)]), flat)); });   // (from a lookout you see over what's below)

test("the stack at Eagles Nest doesn't hide its own name", () => { const rock = shape(-14, -75, 14, -45), [, , up, round] = SPOTS.eagles; assert.ok(round >= 25 && up > UP); assert.ok(!sees(eye(0, 0), spot(0, -60), tracer([rock]), flat)); assert.ok(sees(eye(0, 0), spot(0, -60, { round }), tracer([rock]), flat)); assert.ok(!sees(eye(0, 0), spot(0, -60, { round }), tracer([rock, shape(-9, -20, 9, -10)]), flat)); });

test("each frame looks at one name, and one you can see is there within a few", () => {
  let looks = 0, walls = []; const names = footNames({ trace: (...a) => { looks++; return tracer(walls)(...a); }, ground: flat }), [x, z] = SPOTS.hub, here = eye(x + 6, z + 60), hub = { id: "hub" }, near = Object.values(SPOTS).filter(([a, b]) => Math.hypot(a - here.x, b - here.z) < NEAR).length; assert.ok(near > 1);
  for (let i = 0; i < near; i++) names(here); assert.ok(looks <= near); let p = names(here)(hub); assert.deepEqual([p.x, p.y, p.z, p.maxDist], [x, UP, z, Infinity]); assert.equal(names(here)({ id: "inlet" }).maxDist, 0); assert.equal(names(here)({ id: "caves" }).maxDist, 0);
  // (a building comes between: it goes, but not at the first look that can't see it)
  walls = [shape(x - 40, z + 20, x + 40, z + 30)]; const shown = []; for (let i = 0; i < near * 3; i++) shown.push(names(here)(hub).maxDist > 0); assert.ok(shown[0]); assert.equal(shown.at(-1), false); assert.ok(shown.lastIndexOf(true) >= near - 1);
  walls = []; for (let i = 0; i < near; i++) names(here); assert.equal(names(here)(hub).maxDist, Infinity); assert.equal(names(eye(x, z + NEAR + 1))(hub).maxDist, 0); });

test("it stands on a deck where there is one, and nothing's fetched, timed, drawn or listened for", () => {
  const names = footNames({ trace: () => null, ground: () => -1, deck: () => 3 }), [x, z] = SPOTS.jetty; for (let i = 0; i < 12; i++) names(eye(x, z + 20)); assert.equal(names(eye(x, z + 20))({ id: "jetty" }).y, 3 + UP);
  assert.doesNotMatch(SRC, /fetch\(|setTimeout|setInterval|addEventListener|requestAnimationFrame|document\./);
  // (the town waits for it with its other files, and it's the same place along in what it waits for as in what it gets: one out, and each file after it is taken for the next)
  const [, want, got] = app.match(/T\.stall\.pieces\(\{ ([^{}]+) \}\)\]\)\.then\(\(\[lib, ([^\]]+)\]\) =>/); assert.ok(want.split(", ").includes("naming")); assert.equal(got.split(", ").length, want.split(", ").length); assert.equal(got.split(", ").indexOf("namesAsset"), want.split(", ").indexOf("naming")); });
