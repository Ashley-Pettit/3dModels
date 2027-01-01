// New Year's Eve's dark and fireworks over Inverloch's footy oval (town3d/inverloch-fireworks.mjs): when it's on, that the sun waits for the thumbs, and that the bursts are spaced out
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DAY, NIGHT, FALL, LIFE, RISE, SHELLS, SPACE, WHEN, MOO, busy, clock, gloom, installFireworks, on, shell, sparks } from "../town3d/inverloch-fireworks.mjs";
import { OVAL } from "../town3d/inverloch-players.mjs";

const HOUR = 36e5, app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
class Shader { constructor(o) { Object.assign(this, o); this.isShaderMaterial = true; } dispose() {} }
const model = () => { const light = { isHemisphereLight: true, intensity: 1.25 }, scene = { traverse: f => [{ material: new Shader({}) }, light].forEach(f) }, M = { light, gone: 0, insides: () => ({ scene }), groundAt: () => 18, addParts: ([p]) => { M.part = p; M.mesh = { material: { dispose() {} } }; p.onMesh(M.mesh); return { remove: () => M.gone++ }; } }; return M; };

test("it's 10 pm to midnight in Inverloch, and in Brisbane, that night only", () => {
  const at = s => on(Date.parse(s)); assert.ok(!at("2026-12-31T21:59:59+11:00")); assert.ok(at("2026-12-31T22:00:00+11:00")); assert.ok(at("2026-12-31T22:00:00+10:00")); assert.ok(at("2026-12-31T23:59:59+10:00")); assert.ok(!at("2027-01-01T00:00:00+10:00")); assert.ok(!at("2027-12-31T23:00:00+11:00"));
  assert.match(app, /Date\.now\(\) > Date\.parse\("2026-12-31T08:00:00\+11:00"\) && Date\.now\(\) < Date\.parse\("2027-01-01T01:00:00\+11:00"\)/); });

test("it gets dark over a few seconds, never starting under a thumb, and light again after", () => {
  const M = model(); let thumb = true, now = WHEN[0] - 5000; const F = installFireworks({}, M, { held: () => thumb }), run = s => { let q; for (const end = now + s * 1000; now < end; now += 50) q = F.frame(now); return q; };
  assert.equal(run(4), DAY); assert.equal(run(10), DAY, "a thumb's down"); thumb = false; const half = run(FALL / 2); assert.ok(half > DAY && half < NIGHT); thumb = true; assert.equal(run(FALL), NIGHT); assert.ok(M.mesh.material.uniforms.uAt.value.some((v, i) => i % 4 === 3 && v >= 0));
  M.light.intensity = .55; F.light(); F.light(); assert.ok(Math.abs(M.light.intensity - 1.65) < 1e-6, "once, not over and over"); thumb = false; now = WHEN[1] - 100; run(FALL + 1); assert.equal(F.frame(now), DAY); assert.ok(M.mesh.material.uniforms.uAt.value.every((v, i) => i % 4 !== 3 || v === -1));
  F.dispose(); assert.equal(M.gone, 1); assert.equal(F.frame(WHEN[0] + HOUR), DAY); });

test("behind the loading screen it's dark at once, and ?fireworks=1 has it on at any time", () => { const F = installFireworks({}, model(), { always: true, loading: () => true }); assert.equal(F.frame(Date.parse("2026-12-30T12:00:00+11:00")), NIGHT); });

test("they burst over the oval, high up, and never closer together than SPACE", () => {
  const bursts = []; for (let i = 0; i < SHELLS; i++) { let last = -1; for (let t = WHEN[0]; t < WHEN[0] + 6e5; t += 50) { const q = shell(i, t); if (!q) { last = -1; continue; } assert.ok(Math.hypot(q[0] - OVAL.x, q[2] - OVAL.z) < OVAL.b); assert.ok(q[1] > 100 && q[1] < 170); if (last >= 0 && last < RISE && q[3] >= RISE) bursts.push(t); last = q[3]; } }
  bursts.sort((a, b) => a - b); assert.ok(bursts.length > 300, String(bursts.length)); for (let i = 1; i < bursts.length; i++) assert.ok(bursts[i] - bursts[i - 1] >= SPACE * 1000 - 51); assert.ok(SPACE >= .5 && RISE + LIFE <= SHELLS * SPACE + 1e-9); });

test("both New Years get the lot", () => { for (const s of ["2027-01-01T00:00:30+11:00", "2027-01-01T00:00:30+10:00"]) assert.ok(busy(Date.parse(s))); });

test("it's light: under 2,000 triangles on a phone, one piece and no picture", () => { const M = model(); installFireworks({}, M, { small: true }); assert.ok(M.part.indices.length / 3 < 2000); assert.equal(M.part.map, undefined); const s = sparks(110); assert.ok(Math.max(...s.indices) < s.positions.length / 3); assert.ok(s.positions.every(Number.isFinite)); });

// (Ash, 1 January 2027: "Add a toggle in settings at the top for day or night. For night just use the existing fireworks scene", then "Add day/night to the tour")
test("night and day when they're asked for, at once if need be, and never starting under a thumb", () => { let thumb = false, now = WHEN[1] + HOUR; const F = installFireworks({}, model(), { held: () => thumb }), run = s => { let q; for (const end = now + s * 1000; now < end; now += 50) q = F.frame(now); return q; };
  assert.equal(run(2), DAY); F.set(true, 3); const half = run(1.5); assert.ok(half > DAY && half < NIGHT); assert.equal(run(2), NIGHT); thumb = true; F.set(false, 3); assert.equal(run(4), NIGHT, "a thumb's down"); thumb = false; assert.equal(run(4), DAY); F.set(true, 0); assert.equal(run(.05), NIGHT); F.set(false, 0); assert.equal(run(.05), DAY); });
const night = ({ held = () => false, at = WHEN[1] + 72 * HOUR, opens = false } = {}) => { const code = app.slice(app.indexOf("  function townNight("), app.indexOf("  function invWho(T, {")), made = [], T = {}, BS = { fly: { joys: [{ held }] }, exTimeSet: false }, asset = { installFireworks: () => ({ set: (on, secs, all) => made.push([on, secs, all]) }) };
  const N = new Function("T", "BS", "got", "exLoad", "BS_PASSIVE", "localStorage", code.replace(/import\(new URL\([^)]*\)\)/, "got()") + "; return townNight(T, {}, { base: 'https://town.test/', opensAtNight: " + opens + ", at: " + at + " });")(T, BS, async () => asset, null, false, { removeItem() {} }); return { N, T, made, BS }; };
test("the switch: nothing's fetched till it's night, it goes in with no thumb down, and the tour gives back what you'd picked", async () => { let thumb = true; const { N, T, made } = night({ held: () => thumb }); N.frame(); assert.equal(T.fireworks, undefined); assert.equal(N.on, false); await N.set(true); N.frame(); assert.equal(T.fireworks, undefined, "a thumb's down"); thumb = false; N.frame(); assert.deepEqual(made, [[true, 95, false]]);
  N.tour(true, 0); N.tour(false, 0); assert.deepEqual(made.at(-1), [true, 0, false], "still night, as that's what was picked"); N.tour(null); N.set(false); assert.deepEqual(made.at(-1), [false, 3, false]); N.tour(true, 0); assert.deepEqual(made.at(-1), [true, 0, true]); N.tour(null); assert.deepEqual(made.at(-1), [false, 3, false]); });
// (Ash, 1 January 2027: "Make the default night for the next 24 hrs")
// (then, an hour on: "Set default in Inverloch to day", "Leave moorooka as night")
test("Inverloch opens by day, and only Moorooka asks to open at night", () => { for (const at of ["2027-01-01T12:00:00", "2027-01-02T11:10:00"]) assert.equal(night({ at: Date.parse(at + "+10:00") }).N.on, false, at); const asks = app.split("\n").filter(l => /T\.night = townNight\(/.test(l)); assert.equal(asks.length, 2); assert.deepEqual(asks.map(l => [/place === "moo"/.test(l), /opensAtNight: true/.test(l)]).sort(), [[false, false], [true, true]]); });
test("in Moorooka, for a day it opens at night, till you pick Day, and a tour's still by day", async () => { const t = s => Date.parse(s + "+10:00"); for (const [at, on] of [["2027-01-01T10:00:00", false], ["2027-01-01T12:00:00", true], ["2027-01-02T11:10:00", true], ["2027-01-02T11:31:00", false]]) assert.equal(night({ at: t(at), opens: true }).N.on, on, at);
  const { N, made } = night({ at: t("2027-01-01T12:00:00"), opens: true }); await N.load(); N.frame(); assert.deepEqual(made, [[true, 95, false]]); N.tour(false, 0); assert.deepEqual(made.at(-1), [false, 0, false]); N.tour(true, 0); assert.deepEqual(made.at(-1), [true, 0, true]); N.tour(null); assert.deepEqual(made.at(-1), [true, 95, false]); N.set(false); assert.deepEqual(made.at(-1), [false, 3, false]); });
test("it's the first thing in Settings", () => { assert.match(app, /meBox\.append\(head, \.\.\.\[sky, grp\("you"/); assert.equal(app.split("inverloch-fireworks.mjs?v=").length - 1, 1); });
test("the tour gets every shell, so there's always one going", () => { for (let t = WHEN[1] + HOUR; t < WHEN[1] + HOUR + 6e5; t += 250) assert.ok(Array.from({ length: SHELLS }, (_, i) => shell(i, t, true)).every(Boolean)); });
test("a slow sunset's nearly all dusk, always later and never back", () => { let was = -1; for (let k = 0; k <= 1.0001; k += .005) { const m = clock(k); assert.ok(m > was); was = m; } assert.equal(clock(0), DAY); assert.equal(clock(1), NIGHT); const from = [...Array(1001).keys()].map(i => i / 1000), dusk = from.filter(k => clock(k) > 1110 && clock(k) < 1262).length / 1000; assert.ok(dusk > .6, String(dusk)); assert.equal(gloom(DAY), 0); assert.equal(gloom(NIGHT), 1); });
test("Moorooka has it over the middle of town, and it's asked for there", () => { for (let i = 0; i < SHELLS; i++) { const q = shell(i, WHEN[1] + HOUR, true, MOO); assert.ok(Math.hypot(q[0] - MOO[0], q[2] - MOO[1]) < 51); } assert.ok(Math.hypot(MOO[0] + 175, MOO[1] + 352) < 30, "Moorooka Square"); assert.match(app, /cfg\.place === "moo" && m\.addParts\) T\.night = townNight\(T, m, \{[^\n]*over: "MOO"/); });
// (Ash, 1 January 2027: "Fast forward the first 30 seconds", of the 2 minutes)
test("the sunset's first 30 seconds go by in 5, and the other 90 are at the pace they were", () => { const OLD = [[0, DAY], [26.4, 1100], [60, 1170], [108, 1262], [120, NIGHT]], old = s => { let i = 1; while (i < 4 && s > OLD[i][0]) i++; const [a, m] = OLD[i - 1], [b, n] = OLD[i]; return m + (n - m) * (s - a) / (b - a); };
  for (let s = 30; s <= 120; s += 2.5) assert.ok(Math.abs(clock((s - 25) / 95) - old(s)) < .01, String(s)); });
