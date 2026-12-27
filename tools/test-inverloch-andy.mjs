// Andy the mechanic, out the front of L.A. Auto Service in Inverloch (T.invMechanic and townLocals in app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { at, uv, cars, groundPlan, kindAt } from "../town3d/inverloch-estate.mjs";
import { LA, SIGNPOST, DRUM } from "../town3d/inverloch-post-office.mjs";

const read = p => readFileSync(new URL(p, import.meta.url), "utf8"), app = read("../app.html"), town = JSON.parse(read("../town3d/town.json"));
const A = Function(`return ${app.match(/T\.invMechanic = (\{[^}]*\});/)[1]}`)(), [u, v] = uv(A.x, A.z), away = (x, z) => Math.hypot(x - A.x, z - A.z);
// metres from him to the nearest street's edge
const seg = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((A.x - a[0]) * dx + (A.z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return away(a[0] + dx * t, a[1] + dz * t); };
const street = Math.min(...town.roads.filter(r => r[0] <= 3).flatMap(r => { const p = r[5], d = []; for (let i = 2; i + 1 < p.length; i += 2) d.push(seg([p[i - 2] / 10, p[i - 1] / 10], [p[i] / 10, p[i + 1] / 10]) - r[3] / 20); return d; }));

test("he's out the front of L.A. Auto Service, on its gravel, facing the street", () => {
  assert.ok(u > LA[0] + 1 && u < LA[1] - 1 && v > LA[3] + 2, `${u.toFixed(1)}, ${v.toFixed(1)}`); assert.ok(street > 1, `${street.toFixed(1)} m off the street`);
  const [x, z] = at(u, v + 1); assert.ok(Math.sin(A.yaw) * (x - A.x) + Math.cos(A.yaw) * (z - A.z) > .99, "he faces the street");
  assert.equal(kindAt(groundPlan(), u, v), 4, "gravel"); assert.equal(A.lift, +read("../town3d/inverloch-estate.mjs").match(/LIFT = \{[^}]*4: ([\d.]+)/)[1], "stood on the gravel, not in it");
});

test("nobody driving past sets him talking, and no parked car is in reach while you're with him", () => {
  assert.ok(street > 6, `the street's ${street.toFixed(1)} m away`); for (const c of cars) assert.ok(away(c.x, c.z) > 6.2, `a car ${away(c.x, c.z).toFixed(1)} m away`);  // (Get in the car comes up about 6 m from one)
  for (const p of [SIGNPOST, DRUM]) assert.ok(away(...at(...p)) > 4, "room to pull up either side");
});

test("he's Moorooka's mechanic by another name: the same upgrades, on foot or in whatever you drive", () => {
  const moo = app.match(/\{ id: "mech", name: "Mechanic",[^}]*\}/)[0]; assert.match(moo, /car: 10/); assert.ok(app.includes(`...(T.invMechanic ? [{ ...MOO_LOCALS.find(q => q.id === "mech"), name: "Andy the mechanic"`));
  assert.match(app, /if \(q\.id === "mech"\) return show\(.*pick\(q, CAR_UPS, "car", "car"\)\);/); assert.equal(Function(`return ${app.match(/const CAR_UPS = (\[\[[\s\S]*?\]\]);/)[1]}`)().length, 5);
  const drives = new RegExp(app.match(/\/(\^\([a-z|]+\)\$)\/\.test\(String\(me\.k\)\.split\("~"\)\[0\]\)(?: \|\| unitIs\(T, me\.k\))? \? \(q\.car/)[1]); for (const k of ["car~m", "car~o", "gold", "bus", "van~l", "ses", "fire~l"]) assert.ok(drives.test(k.split("~")[0]), k);
});

test("he says who he really is before he offers, with only what the workshop lists", () => {
  const S = Function(`return ${app.match(/T\.invWorkshop = (\{[^}]*\});/)[1]}`)(), shop = read("../town3d/inverloch-shops.mjs").match(/\{ n: "L\.A\. Auto Service"[^\n]*/)[0];
  for (const v of [S.name, S.at, S.phone]) assert.ok(shop.includes(`"${v}"`), v);
  const first = app.indexOf('if (q.id === "mech" && q.shop && !q.offered)'), list = app.indexOf('if (q.id === "mech") return show('); assert.ok(first > 0 && first < list);
});

test("New to check stands you where you can see him", () => {
  const [, x, z, yaw] = app.match(/\["Andy the mechanic, by the Post Office", "[^"]*", (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), -?[\d.]+\]/).map(Number); assert.ok(away(x, z) > 4 && away(x, z) < 9, `${away(x, z).toFixed(1)} m`); assert.ok(Math.abs(Math.atan2(x - A.x, z - A.z) - yaw) < .03);
});
