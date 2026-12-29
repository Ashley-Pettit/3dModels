// Private mode: the room's word stops both ways once you've left it, and the words and pages that say how it works.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.html", import.meta.url), "utf8"), page = n => readFileSync(new URL(`../app-ios/pages/${n}/index.html`, import.meta.url), "utf8");
const cut = (a, b) => { const i = app.indexOf(a); assert.ok(i >= 0, a); return app.slice(i, app.indexOf(b, i)); };

test("once you've left the room nothing more is heard from it, or said to it", () => {
  const socks = [], says = (ws, a) => ws.onmessage({ data: new Uint8Array(a).buffer }), timers = [];
  class WS { constructor() { this.out = []; socks.push(this); } send(a) { this.out.push(a); } close() { this.shut = true; } }
  const make = new Function("WebSocket", "setInterval", "clearInterval", "setTimeout", "addEventListener", "removeEventListener", "performance", `${cut("  const TOWN_BROKERS = ", "  // keep: the id you had")}${cut("  function townRelay(base, keep) {", "  // Chat, with the emotes under it")}; return townRelay;`)
    (WS, f => timers.push(f), () => {}, () => {}, () => {}, () => {}, { now: () => 1000 });
  const room = make("t/town-inv"), [send, on] = room.makeAction("pose"), heard = [], came = []; on(d => heard.push(d)); room.onPeerJoin(id => came.push(id));
  for (const ws of socks) { ws.onopen(); says(ws, [0x20, 2, 0, 0]); }
  const say = (id, d) => { const t = new TextEncoder().encode(`t/town-inv/${id}/pose`), b = new TextEncoder().encode(JSON.stringify({ d })); says(socks[0], [0x30, 2 + t.length + b.length, 0, t.length, ...t, ...b]); };
  say("abcdefgh", 7); assert.deepEqual([heard, came], [[7], ["abcdefgh"]]);
  room.leave(); const words = socks.map(ws => new TextDecoder().decode(ws.out.at(-1))); for (const w of words) assert.ok(w.includes(`/${room.id}/bye`), "the others are told you've gone"); assert.ok(socks.every(ws => ws.shut));
  const n = socks.map(ws => ws.out.length); say("ijklmnop", 8); send(9); assert.deepEqual([heard, came], [[7], ["abcdefgh"]]); assert.deepEqual(socks.map(ws => ws.out.length), n);
});

test("in private mode the room is never joined, and nobody is joined while the start card is up", () => {
  const join = cut("    const join = wait => {", "room = townRelay("); assert.match(join, /bs-welcome"\)\) return void join\(500\)/); assert.match(join, /if \(solo\) return/);
  const set = cut("    P.setPrivate = on => {", "    // what I am doing now, as seven small numbers"); for (const v of app.match(/\] = room\.makeAction\("\w+"\); (?:sendPose = sp; sendName = sn; sendEmote = se|send\w+ =)/g).join(" ").match(/send\w+(?= =)/g)) assert.ok(set.includes(v), `${v} is let go of`);
  assert.match(set, /room\?\.leave\(\)/); assert.match(set, /T\.tag\?\.active\?\.\(\) \|\| T\.race\?\.active/);
});

test("it's on the start card and in Settings, and says your data may still be seen", () => {
  const tick = cut("  function privateTick(", "  // A scripted browser"); assert.match(tick, /Private mode/); assert.match(tick, /Your data may still be seen for running the game\./); assert.match(tick, /aria-describedby/);
  assert.ok(cut("          const [privB, privC] = ", "BS.mapStyle").includes("card.append(privB)")); assert.ok(cut("      you.append(lab, inp,", "\n").includes("privateTick(solo"));
  for (const k of ["INV_NEW", "LOGAN_NEW", "MOO_NEW"]) assert.ok(cut(`  const ${k} = [`, "\n  ];").includes('["Private mode"'), k);
});

test("the iPhone app's pages say how, not that it can't be done", () => {
  for (const n of ["privacy", "support"]) { assert.match(page(n), /Private mode/); assert.doesNotMatch(page(n), /no setting to turn|always see/i); }
});
