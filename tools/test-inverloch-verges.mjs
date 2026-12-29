// The bush behind the jetty's boating safety signs, and the wattle behind L.A. Auto Service's (town3d/inverloch-verges.mjs), on the town's own land: node --test tools/test-inverloch-verges.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { place, along, inside, toLine, LANDS } from "./inverloch/places-stub.mjs";
import * as V from "../town3d/inverloch-verges.mjs?v=3";
import { BOARDS } from "../town3d/inverloch-jetty.mjs?v=6";
import { at as estate, SIGNPOST } from "../town3d/inverloch-post-office.mjs?v=5";
import { fights } from "./flicker/planes.mjs";
const text = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = text("app.html"), say = p => p.map(v => v.toFixed(1)).join(", "), LEND = { lend: ["ripple", "gladeBush"] };
const BOTH = [false, true].map(small => ({ small, on: small ? " on a phone" : "", ...place(["jetty", "verges"], { small, ...LEND }), own: place(["verges"], { small, ...LEND }) }));
const raw = Buffer.from(JSON.parse(text("town3d/town.json")).trees, "base64"), TREES = Array.from({ length: raw.length / 6 }, (_, i) => [raw.readInt16LE(i * 6) / 4, raw.readInt16LE(i * 6 + 2) / 4, raw[i * 6 + 4] / 10]);
// does the way from a to b go through one of these triangles?
const through = (parts, a, b) => { const d = b.map((v, i) => v - a[i]); for (const { positions: P } of parts) for (let t = 0; t < P.length; t += 9) { if (Math.min(Math.abs(P[t] - a[0]), Math.abs(P[t] - b[0])) > 9) continue; const p = P.slice(t, t + 3), e = [P[t + 3] - p[0], P[t + 4] - p[1], P[t + 5] - p[2]], f = [P[t + 6] - p[0], P[t + 7] - p[1], P[t + 8] - p[2]], h = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], m = e[0] * h[0] + e[1] * h[1] + e[2] * h[2]; if (Math.abs(m) < 1e-9) continue;
  const s = a.map((v, i) => v - p[i]), u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / m, q = [s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / m, w = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / m; if (u >= 0 && v >= 0 && u + v <= 1 && w > .01 && w < .99) return true; } return false; };

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  for (const { parts } of [...BOTH.map(b => b.own), place(["verges"], { land: LANDS.Medium, ...LEND })]) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next seed)`), []); }
  const [a, b] = BOTH.map(q => q.own.made.triangles); assert.ok(a < 3200, `${a} triangles`); assert.ok(b < a * .82, `${b} on a phone, ${a} on a computer`); });

test("you can read the signs: nothing hangs in front of them, and none of the town's made-up trees is near", () => {
  for (const { own, on, land } of BOTH) { for (const [name, [x, z], face, w, y0, y1] of BOARDS) { const n = [Math.sin(face), -Math.cos(face)], u = [-Math.cos(face), -Math.sin(face)], out = [-1, 1].map(s => [x + n[0] * s * 3.2, z + n[1] * s * 3.2]).sort((p, q) => p[0] - q[0])[0], eye = [out[0], land(...out) + 1.6, out[1]];
      for (const a of [-.46, 0, .46]) for (const t of [.05, .5, .95]) { const q = [x + u[0] * w * a, land(x, z) + y0 + (y1 - y0) * t, z + u[1] * w * a]; assert.ok(!through(own.parts, eye, q), `leaves in front of ${name} at ${say(q)}${on}`); } }
    const [a, b] = [[SIGNPOST[0], SIGNPOST[1]], [SIGNPOST[0] + 2.25, SIGNPOST[1] - .12]]; for (const [eu, ev] of [[1, 5], [-2, 4.4]]) { const e = estate(a[0] + eu, a[1] + ev), eye = [e[0], land(...e) + 1.6, e[1]]; for (const s of [.04, .5, .96]) for (const h of [.85, 1.6, 2.4]) { const p = estate(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s); assert.ok(!through(own.parts, eye, [p[0], land(...p) + .06 + h, p[1]]), `leaves in front of L.A. Auto's sign, ${h} m up${on}`); } } }
  for (const [x, z, h] of TREES) { for (const [name, p] of BOARDS) assert.ok(Math.hypot(x - p[0], z - p[1]) > 9, `a made-up tree ${h} m high by ${name}, at ${x}, ${z}`); assert.ok(!inside(V.JETTY, x, z), `one in the bush at ${x}, ${z}`); } });

test("two that stood where Rod's photos have none stay out: by the builders' containers, and in front of the police station's sign", () => {
  for (const [what, p] of [["the containers at Thompson Reserve", [739, -1218.25]], ["the police station's sign", [-240, -654.25]]]) assert.ok(!TREES.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 5), what); });

test("the bush stops you at its edge, and you can walk along in front of the signs", () => {
  for (const { room, on } of BOTH) { for (const p of along([...V.JETTY, V.JETTY[0]], .5)) assert.ok(room(...p) < .75, `the bush at ${say(p)}: ${room(...p).toFixed(2)}${on}`);
    for (const p of along([[338.2, -182], [339.6, -178.4], [340, -176.6], [340.6, -174.6], [341, -172.4], [342, -170.2]], .2)) assert.ok(room(...p) > .4, `${room(...p).toFixed(2)} m of room at ${say(p)}${on}`); }
  assert.ok(V.noPeople(350, -186) && V.noPeople(...estate(46.9, 389.9)) && !V.noPeople(340, -175) && !V.noPeople(...estate(38, 390)));
  for (const p of V.JETTY) for (const [name, q] of BOARDS) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > .9, name); for (const p of V.LITTER) assert.ok(inside(V.DRY, ...p) || toLine([...V.DRY, V.DRY[0]], ...p) < .12, say(p)); });

test("New to check looks at both", () => { for (const [name, t] of [["The boating signs at the jetty stand clear", BOARDS[0][1]], ["L.A. Auto's sign, with its wattle behind it", estate(SIGNPOST[0] + 1.1, SIGNPOST[1])]]) { const m = app.slice(app.indexOf("const INV_NEW = [")).split("\n").find(l => l.includes(`["${name}"`))?.match(/", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/); assert.ok(m, name); const [x, z, yaw] = m.slice(1).map(Number), d = Math.atan2(x - t[0], z - t[1]);
  assert.ok(Math.abs((yaw - d + Math.PI * 3) % (Math.PI * 2) - Math.PI) < .35, name); } });
