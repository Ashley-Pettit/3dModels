// Inverloch's Qantassaurus: life size, not a vehicle, and he follows you (townQantyParts and townQantyPet in app.html)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.html", import.meta.url), "utf8");
const cut = (from, to) => { const i = app.indexOf(from); assert.ok(i >= 0, from); const j = app.indexOf(to, i + from.length); assert.ok(j > i, to); return app.slice(i, j); };
const body = cut("  const TOWN_QANTY = {", "  // what you're told about the Qantassaurus"), size = +/size: ([\d.]+)/.exec(body)[1];

test("drawn life size: about 1.8 m from beak to tail tip and 1 m tall", () => {
  // the shape's own ends, in its own units: the tail tip and the beak, and the top of the head
  const tail = Math.min(...[...cut("const tail = townGeo()", "const parts = [").matchAll(/\[(-?[\d.]+), [\d.]+, [\d.]+, [\d.]+\]/g)].map(m => +m[1])), root = +/tail: \[0, [\d.]+, (-?[\d.]+)\]/.exec(body)[1];
  const beak = 1.5 + 0.06, top = 1.9 + 0.2; assert.ok(body.includes("body.egg([0, 1.72, 1.5], 0.07, 0.06, 0.06, BEAK")); assert.ok(body.includes("[1.08, 1.9, 0.19, 0.2]"));
  const long = (beak - (tail + root)) * size, tall = top * size;
  assert.ok(Math.abs(long - 1.8) < 0.06, `${long.toFixed(2)} m long`); assert.ok(Math.abs(tall - 1) < 0.06, `${tall.toFixed(2)} m tall`);
});
test("no saddle, reins or rider, and nothing left that drives him", () => {
  assert.doesNotMatch(body, /saddle on its back|LEATHER|rider/); assert.doesNotMatch(app, /\bdino: (true|!!)|\.dino\b|Ride the Qantassaurus|qantyStep|qantyIdle/);
});
test("he starts in Inverloch, is drawn each frame, and is cleared away with the town", () => {
  assert.match(app, /if \(inv && !T\.lifeOff && !OFF\.has\("qanty"\)\) try \{ T\.qanty = townQantyPet\(T, m\); \}/); assert.match(app, /T\.qanty\?\.frame\(\)/); assert.match(app, /T\.qanty\?\.dispose\(\); T\.qanty = null;/);
});

// him on his own, with a flat town, one long wall and a stand-in page
const say = new Function(`${/  const townQantySay = .*/.exec(app)[0]}; return townQantySay;`)(), facts = new Function(cut("  const TOWN_QANTY_FACTS = [", "  // how much of the screen") + "return TOWN_QANTY_FACTS;")();
const mk = (wall, phone = false) => { const el = () => ({ hidden: true, textContent: "", dataset: {}, style: {}, on: {}, addEventListener(k, f) { this.on[k] = f; }, click() { this.on.click({ stopPropagation() {} }); }, blur() {}, remove() { this.gone = true; }, appendChild() {}, prepend() {} });
  const M4 = class { constructor() { this.elements = new Array(16).fill(0); } compose() { return this; } copy() { return this; } multiply() { return this; } makeTranslation() { return this; } makeRotationX() { return this; } makeRotationY() { return this; } }, Any = class { set() { return this; } setFromEuler() { return this; } };
  let now = 0; const made = [], says = [], F = { pos: { x: -70, y: 1.7, z: -281, }, yaw: 0 }, sent = [];
  const T = { walk: true, car: { in: false }, footY: () => 0, peers: { arlo: k => sent.push(k), arlos: () => [] }, invStatic: { depth: (x, z) => wall && Math.abs(z - wall.z) < 0.35 && x > wall.x0 && x < wall.x1 ? 0.3 : 0, slide(p, ox, oz) { if (this.depth(p.x, p.z)) { p.z = oz; if (this.depth(p.x, p.z)) p.x = ox; } } } };
  const code = cut("  function townQantyPet(T, m) {", "\n  }\n") + "\n  }\nreturn townQantyPet(T, m);";
  const pet = new Function("T", "m", "BS", "TOWN_QANTY", "TOWN_QANTY_HOME", "TOWN_QANTY_FACTS", "TOWN_QANTY_FACT_P", "townQantySay", "townQantyParts", "toast", "document", "$", "matchMedia", "performance", code)(T, { addParts: L => { const p = { setMatrix() {}, remove() { p.gone = true; } }; made.push(p); return p; }, groundAt: () => 0 }, { B: { THREE: { Matrix4: M4, Quaternion: Any, Euler: Any, Vector3: Any } }, fly: F },
    { size, hipL: [0, 1, 0], hipR: [0, 1, 0], tail: [0, 1, 0] }, { x: -73.5, z: -277, h: 2.2 }, ["one", "two| and more"], [1, 1], say, () => [{}, {}, {}, {}], s => says.push(s), { createElement: el, querySelector: () => null, body: el() }, () => null, () => ({ matches: phone }), { now: () => now });
  return { T, F, P: pet, pet: pet.pet, says, sent, made, run(s, each) { for (let i = 0; i < s * 30; i++) { now += 1000 / 30; each?.(i / 30); pet.frame(); } } }; };
const gap = q => Math.hypot(q.pet.x - q.F.pos.x, q.pet.z - q.F.pos.z);

test("called, he comes with you, tells you about himself, and goes home when he's sent", () => {
  const q = mk(); q.run(1); assert.ok(q.T.arlo(), "H works beside him"); assert.ok(q.pet.follow);
  q.run(60, t => { q.F.pos.z -= 1.5 / 30; }); assert.ok(gap(q) < 16, `${gap(q)} m off after a 90 m walk`); assert.ok(q.says.includes("one") && q.says.includes("two and more")); assert.ok(q.sent.length > 10);
  q.T.arlo(); assert.equal(q.pet.follow, false); q.run(1); assert.equal(q.sent.at(-1), 0); assert.ok(Math.hypot(q.pet.x + 73.5, q.pet.z + 277) < 4, "back on his lawn");
});
test("left behind by a car, he catches up", () => { const q = mk(); q.run(1); q.T.arlo(); q.run(2); q.F.pos.x += 400; q.run(0.2); assert.ok(gap(q) < 12); });
test("a wall in the way: he isn't left on the far side of it", () => { const q = mk({ z: -300, x0: -90, x1: -50 }); q.run(1); q.T.arlo(); q.run(5); q.F.pos.z = -310; q.run(12); assert.ok(q.pet.z < -300, `z ${q.pet.z}`); });
test("out of reach, H does nothing", () => { const q = mk(); q.F.pos.x += 100; q.run(1); assert.equal(q.T.arlo(), false); });
test("a phone gets a long fact in two halves, one after the other; a computer gets it whole", () => {
  const q = mk(undefined, true); q.run(1); q.T.arlo(); q.run(60); assert.deepEqual(q.says.filter(s => !/Qantassaurus/.test(s)), ["one.", "two.", "🦕 and more"].map((s, i) => i ? s : "one"));
  for (const f of facts) { const whole = say(f, false), halves = say(f, true); assert.equal(whole.length, 1); assert.doesNotMatch(whole.join() + halves.join(), /\|/); for (const h of halves) { assert.match(h, /^🦕 \S.*[.?!]$/); assert.ok(h.length < 160, `${h.length}: ${h}`); } }
  assert.equal(say(facts[1], false)[0].length > 240, true); assert.ok(say(facts[1], true).every(h => h.length < 130));
});
