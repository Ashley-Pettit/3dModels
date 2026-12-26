// The Ripple's corner on The Esplanade (town3d/inverloch-ripple.mjs, with its bush by inverloch-scrub.mjs), on the town's own land: node --test tools/test-inverloch-ripple.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fights } from "./flicker/planes.mjs";
globalThis.anCarnival = true;   // (the flag's cloth is one of the carnival's, which only draws them while it's up)
const { place, along, inside, LANDS } = await import("./inverloch/places-stub.mjs"), R = await import("../town3d/inverloch-ripple.mjs?v=1"), M = await import("../town3d/inverloch-prime-menu.mjs");
const text = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), town = JSON.parse(text("town3d/town.json")), app = text("app.html"), SRC = text("town3d/inverloch-ripple.mjs"), num = v => +v;
const LEND = { lend: ["gladeBush", "carnival"] }, BOTH = [false, true].map(small => ({ small, ...place(["ripple"], { small, ...LEND }) })), decks = Object.values(R.DECK), onDeck = (x, z) => decks.some(r => inside(r, x, z)), phone = small => small ? " on a phone" : "";

test("it builds whole and light, and no two surfaces are in the same spot at any graphics level", () => {
  BOTH.push({ small: false, ...place(["ripple"], { land: LANDS.Medium, ...LEND }) });
  for (const { parts } of BOTH) { for (const p of parts) for (const k of ["positions", "colors", "normals", "uvs"]) if (p[k]) assert.ok(p[k].every(Number.isFinite), k); assert.deepEqual(fights(parts).map(f => `${f.area} square metres at ${f.at}: ${f.of.join(" and ")} (if it's leaves, try the next SEED)`), []); }
  BOTH.pop(); const [a, b] = BOTH.map(p => p.made.triangles); assert.ok(a < 10600, `${a} triangles`); assert.ok(b < a * .9, `${b} on a phone, ${a} on a computer`); });

test("you can walk in off the footpath, up the ramps to the platform, and along to the sheds' doors, with no steps on the way", () => {
  const TURN = [125.9, -178.2], WAYS = { "in off the footpath": [[131.9, -190.5], [132.9, -187.2], [133.2, -184.2], [132.5, -182.56]], "up the ramp": [[132.5, -182.56], [126.3, -178.85], TURN], "on to the platform": [TURN, [125.2, -178.05], [117.15, -178.55], [115.6, -178.95]], "to the sheds": [TURN, [126.7, -177.2], [126.6, -176.4], [125.4, -176.2], [118.7, -176.35]] };
  for (const { small, room, floor, land } of BOTH) { for (const [n, l] of Object.entries(WAYS)) { let y = floor(...l[0]); for (const p of along(l, .1)) { assert.ok(room(...p) > .4, `${n}: ${room(...p).toFixed(2)} m at ${p.map(v => v.toFixed(1))}${phone(small)}`); const h = floor(...p); assert.ok(Math.abs(h - y) < .09, `${n}: a step of ${(h - y).toFixed(2)} m at ${p.map(v => v.toFixed(1))}${phone(small)}`); y = h; } }
    // (the boards clear the land all over, and that's where you stand)
    let seen = 0; for (let x = 113.5; x < 133.5; x += .2) for (let z = -183.6; z < -175.4; z += .2) if (onDeck(x, z)) { seen++; const d = floor(x, z) - land(x, z); assert.ok(d > .03 && d < .7, `${d.toFixed(2)} m over the land at ${x.toFixed(1)}, ${z.toFixed(1)}${phone(small)}`); } assert.ok(seen > 900, `${seen}`); } });

test("the rails keep you on it: the only ways off are the bottom of the ramp and the step by the Work Shed", () => { const S = .1, key = (i, j) => i * 4096 + j;
  for (const { small, room } of BOTH) { const seen = new Set(), off = [], next = [[1156, -1789]]; seen.add(key(...next[0])); while (next.length) { const [i, j] = next.pop(), x = i * S, z = j * S; if (!onDeck(x, z)) { off.push([x, z]); continue; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (seen.has(k) || room((i + a) * S, (j + b) * S) < .36) continue; seen.add(k); next.push([i + a, j + b]); } }
    assert.ok(seen.size > 900, `${seen.size}`); const at = [[132.6, -182.6], [118, -176.5]], by = off.map(p => at.findIndex(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.6)); assert.ok(!by.includes(-1), `off at ${off[by.indexOf(-1)]?.map(v => v.toFixed(1))}${phone(small)}`); for (const i of [0, 1]) assert.ok(by.includes(i), `${at[i]}${phone(small)}`); } });

test("the ketch, the sheds, the yacht club's and the bush stop you, and the footpath, the shared path and the kerb are clear", () => {
  const path = town.roads.map(r => Array.from({ length: r[5].length / 2 }, (_, i) => [r[5][i * 2] / 10, r[5][i * 2 + 1] / 10])).find(l => l.some(p => p[0] === 114.3 && p[1] === -191.2)); assert.ok(path);
  for (const { small, room } of BOTH) { for (const s of [.05, .3, .5, .7, .95]) for (const v of [-.2, .2]) assert.equal(room(...R.aboard(s, v)), 0, `aboard at ${s}${phone(small)}`); for (const p of [[120.3, -173.6], [116, -174.7], R.club(1, 0), R.club(-2, 3)]) assert.equal(room(...p), 0, `${p}${phone(small)}`);
    // (from the lawn, you can't get further into the bush than its edge)
    for (const r of Object.values(R.BUSH)) for (const p of along([...r, r[0]], .5)) assert.ok(room(...p) < .75, `the bush at ${p.map(v => v.toFixed(1))}: ${room(...p).toFixed(2)}`);
    for (const p of along(path.filter(p => p[0] > 90 && p[0] < 150), .25)) assert.ok(room(...p) > .6, `the footpath at ${p.map(v => v.toFixed(1))}: ${room(...p).toFixed(2)}${phone(small)}`);
    // (and nobody walking about town cuts through any of it)
    for (const p of along(path, .5)) assert.ok(!R.noPeople(...p), `${p}`); assert.ok(R.noPeople(...R.aboard(.5)) && R.noPeople(115.6, -178.9) && R.noPeople(...R.club(0, 0))); } });

test("the signs take you to clear spots that look at the ketch and the shed, and so does New to check", () => {
  const [[ax, az], [bx, bz]] = R.ROCKET, l = Math.hypot(bx - ax, bz - az), n = [(bz - az) / l * R.ROCKET_DEEP, (ax - bx) / l * R.ROCKET_DEEP], SHED = [[ax, az], [bx, bz], [bx + n[0], bz + n[1]], [ax + n[0], az + n[1]]]; assert.ok(inside(SHED, 120.3, -173.5));
  const LOOK = { "the-ripple": [R.HULL_RING, 14], "rocket-shed": [SHED, 14] }, line = app.slice(app.indexOf("const INV_NEW = [")).match(/\["The Ripple's corner.*?", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\]/).slice(1).map(num);
  const sees = ([x, z, yaw], ring, far) => { const d = [-Math.sin(yaw), -Math.cos(yaw)]; return along([[x, z], [x + d[0] * far, z + d[1] * far]], .1).some(p => inside(ring, ...p)); };
  for (const { room } of BOTH) { for (const [id, [ring, far]] of Object.entries(LOOK)) { const at = M.PLACES.find(p => p.id === id).at; assert.ok(room(at[0], at[1]) > .5, `${id}: ${room(at[0], at[1]).toFixed(2)}`); assert.ok(sees(at, ring, far), id); } assert.ok(room(line[0], line[1]) > 1); assert.ok(sees(line, R.HULL_RING, 26)); } });

test("the old ones are out of the page, and nothing here is anybody's: no phone numbers, web addresses or prices", () => {
  const old = app.slice(app.indexOf("function invEsplanadeHeritage("), app.indexOf("\n  }\n", app.indexOf("function invEsplanadeHeritage("))); assert.ok(old.length > 500 && old.length < 9000, `${old.length}`); assert.doesNotMatch(old, /E\.(shed|ketch|sgyc|bed)\b|SGYC|ROCKET/i);
  const says = [...SRC.matchAll(/text\((["'`])(.*?)\1/g)].map(q => q[2]).join(" "); assert.doesNotMatch(says, /\d{4}|www|\.com|@|\$/); });
