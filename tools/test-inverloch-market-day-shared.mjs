// Market day stays how Ash leaves it, for every player, and so does the carnival (app.html, invMarketDay and invCarnivalDay). Run with node --test tools/test-inverloch-market-day-shared.mjs.
// No renderer or network: players share a stand-in for the Worker's edits store (tools/posts-worker/worker.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const source = host.slice(host.indexOf('  function invMarketDay('), host.indexOf('  function invGladeMarketButton('));
const settle = () => new Promise(ok => setTimeout(ok, 10));

const worker = (layer = 'inverloch-market') => { const W = { pass: 'a-test-word', rows: [], gets: 0, posts: 0, down: false };
  W.fetch = async (url, o = {}) => { assert.ok(url.startsWith('https://worker.test/edits/' + layer));
    if (o.method !== 'POST') W.gets++; else W.posts++;
    if (W.down) throw new Error('offline');
    if (o.method !== 'POST') { assert.ok(url.endsWith('/all')); return { ok: true, json: async () => ({ paint: W.rows.slice(), gone: {} }) }; }
    assert.ok(!('X-Edits-Name' in o.headers)); if (o.headers['X-Edits-Pass'] !== W.pass) return { ok: false, status: 401 };
    const e = JSON.parse(o.body); assert.equal(e.town, layer); assert.ok(Array.isArray(e.paint) && typeof e.gone === 'object'); W.rows.push(...e.paint); return { ok: true, status: 200 }; };
  return W; };
const player = (W, name, make = 'invMarketDay', x = 0, z = -190, INV_UP = 0) => { let now = 100000; const P = { pass: name === 'Ash' ? 'a-test-word' : '', toasts: [], sets: [], held: false, blocked: false };
  P.market = { enabled: false, setEnabled(model, on, pose) { P.sets.push([on, pose]); if (on && P.blocked) return false; this.enabled = on; return true; } };
  P.T = { on: true, walk: true, pair: { cur: {} }, ...(make === 'invMarketDay' ? { glade: { market: P.market } } : { carnival: { get enabled() { return P.market.enabled; }, setEnabled: (on, pose) => P.market.setEnabled(null, on, pose) } }) };
  P.BS = { town: P.T, fly: { pos: { x, y: 6, z }, joys: [{ held: () => P.held }], touches: new Map() } };
  P.doc = { hidden: false };
  P.app = { BS: P.BS, exLoad: null, EDITS_API: 'https://worker.test/edits/', INV_GLADE_AT: [18.6, -178.55], INV_UP, performance: { now: () => now },
    document: P.doc, fetch: W.fetch, adminOn: () => !!P.pass, editsPass: () => P.pass, adminOut: () => { P.pass = ''; return 'locked'; }, toast: t => P.toasts.push(t) }; P.day = vm.runInNewContext(source + ';' + make, P.app)(P.T, {});
  P.tick = async (ms = 1000) => { now += ms; P.day.frame(); await settle(); };
  P.press = on => { P.market.enabled = on; return P.day.pressed(on); };
  return P; };

// (Ash here is whoever has Admin open, by its password: Ash, 30 December 2026, "Make admin features no longer name based")
test("a name does nothing, and a password that's been changed since locks Admin and isn't tried again", async () => {
  const W = worker(), ash = player(W, 'Ash'), sue = player(W, 'Sue'); sue.pass = W.pass; assert.equal(sue.press(true), true, 'under any name'); await settle(); assert.equal(W.rows.length, 1);
  ash.pass = ''; assert.equal(ash.press(true), false); assert.equal(ash.day.choose('on'), false); await settle(); assert.equal(W.rows.length, 1);
  W.pass = 'another-word'; assert.equal(sue.press(false), true); await settle(); assert.deepEqual([sue.pass, sue.toasts], ['', ['locked']]); const n = W.posts; await sue.tick(9000); await sue.tick(9000); assert.equal(W.posts, n); assert.equal(W.rows.length, 1);
});

test("what Ash turns on stays on for everyone, and what he turns off stays off", async () => {
  const W = worker(), ash = player(W, 'Ash'), tom = player(W, 'Tom');
  await tom.tick(); await tom.tick(); assert.equal(tom.market.enabled, false);
  assert.equal(ash.press(true), true); await settle(); assert.equal(W.rows.length, 1);
  await tom.tick(31000); await tom.tick(); assert.equal(tom.market.enabled, true, 'someone already there');
  const late = player(W, 'Ben'); await late.tick(); await late.tick(); assert.equal(late.market.enabled, true, 'someone who comes later');
  const again = player(W, 'Ash'); await again.tick(); await again.tick(); assert.equal(again.market.enabled, true, 'Ash himself, another day');
  again.press(false); await settle();
  await tom.tick(31000); await tom.tick(); assert.equal(tom.market.enabled, false);
  const later = player(W, 'Rod'); await later.tick(); await later.tick(); assert.equal(later.market.enabled, false);
});

test("anyone else's press is their own screen's only, until Ash next changes it", async () => {
  const W = worker(), ash = player(W, 'Ash'), tom = player(W, 'Tom');
  ash.press(true); await settle(); await tom.tick(); await tom.tick(); assert.equal(tom.market.enabled, true);
  assert.equal(tom.press(false), false); await settle(); assert.equal(W.rows.length, 1);
  await tom.tick(31000); await tom.tick(); assert.equal(tom.market.enabled, false, "it isn't put back up on him");
  await ash.tick(31000); await ash.tick(); assert.equal(ash.market.enabled, true);
  ash.press(false); ash.press(true); await settle(); await ash.tick(9000); await tom.tick(31000); await tom.tick(); assert.equal(tom.market.enabled, true);
});

test('nothing is asked for or put up under a held thumb, in a race, a T-rex fight or a hidden page, and nothing is redone', async () => {
  const W = worker(), ash = player(W, 'Ash'), tom = player(W, 'Tom'); ash.press(true); await settle();
  tom.held = true; await tom.tick(); await tom.tick(60000); assert.equal(W.gets, 0); tom.held = false;
  tom.T.race = { active: () => true }; await tom.tick(); assert.equal(W.gets, 0); tom.T.race = null;
  tom.T.car = { rexInfo: () => ({ live: true }) }; await tom.tick(); assert.equal(W.gets, 0); tom.T.car = null;
  tom.doc.hidden = true; await tom.tick(); assert.equal(W.gets, 0); tom.doc.hidden = false;
  tom.BS.fly.pos.x = 900; await tom.tick(); assert.equal(W.gets, 0, 'nor from far away'); tom.BS.fly.pos.x = 0;
  await tom.tick(); assert.equal(W.gets, 1);
  tom.held = true; await tom.tick(); assert.equal(tom.sets.length, 0, 'it waits for the thumb'); tom.held = false;
  await tom.tick(); assert.equal(tom.market.enabled, true);
  for (let i = 0; i < 5; i++) await tom.tick(31000); assert.equal(tom.sets.length, 1);
});

test('it waits while you stand where a stall goes, with more room for a car', async () => {
  const W = worker(), ash = player(W, 'Ash'), tom = player(W, 'Tom'); ash.press(true); await settle();
  tom.blocked = true; tom.T.car = { in: true }; await tom.tick(); await tom.tick(); assert.equal(tom.market.enabled, false); assert.equal(tom.sets.at(-1)[1].radius, 3);
  tom.blocked = false; tom.T.car = null; await tom.tick(); assert.equal(tom.market.enabled, true); assert.equal(tom.sets.at(-1)[1].radius, undefined);
});

test("a press that can't be saved is said once and tried again", async () => {
  const W = worker(), ash = player(W, 'Ash'); W.down = true; ash.press(true); await settle();
  await ash.tick(9000); await ash.tick(9000); assert.equal(ash.toasts.length, 1); assert.equal(W.rows.length, 0);
  W.down = false; await ash.tick(9000); assert.equal(W.rows.length, 1); assert.equal(ash.market.enabled, true);
  const posts = W.posts; await ash.tick(9000); assert.equal(W.posts, posts);
});

// Ash, 27 December 2026: "Turn off the carnivals by default and have a btn to turn it on like the market day btn"
const CARNIVAL = ['invCarnivalDay', -154.3, -515.3];
test("the carnival's the same, in a layer of its own: off till somebody turns it on, and as Ash leaves it for everyone", async () => {
  const W = worker('inverloch-carnival'), tom = player(W, 'Tom', ...CARNIVAL); await tom.tick(); await tom.tick(31000); assert.equal(W.gets, 2); assert.equal(tom.sets.length, 0, 'off, and nobody has touched it');
  assert.equal(tom.press(true), false, "Tom's is only on his own screen"); await tom.tick(31000); assert.equal(tom.market.enabled, true); assert.equal(W.rows.length, 0); const rod = player(W, 'Rod', ...CARNIVAL); await rod.tick(); await rod.tick(); assert.equal(rod.market.enabled, false);
  const ash = player(W, 'Ash', ...CARNIVAL); assert.equal(ash.press(true), true); await settle(); assert.equal(W.rows.length, 1); await rod.tick(31000); await rod.tick(); assert.equal(rod.market.enabled, true);
  ash.press(false); await settle(); for (const p of [rod, tom]) { await p.tick(31000); await p.tick(); assert.equal(p.market.enabled, false); }
  const far = player(W, 'Ben', 'invCarnivalDay', 18, -178), was = W.gets; far.BS.fly.pos.x = 400; await far.tick(); assert.equal(W.gets, was, "nor asked for from across town"); });
test("left on, it's asked for behind the loading screen and goes up there if the answer's in time", async () => {
  const W = worker('inverloch-carnival'); player(W, 'Ash', ...CARNIVAL).press(true); await settle();
  const tom = player(W, 'Tom', ...CARNIVAL); tom.app.exLoad = {}; tom.day.early(); await settle(); assert.equal(tom.market.enabled, true); assert.equal(W.gets, 1);
  const late = player(W, 'Rod', ...CARNIVAL); late.app.exLoad = {}; late.day.early(); late.app.exLoad = null; await settle(); assert.equal(late.sets.length, 0, "the screen's gone: it waits for a quiet moment, like any other change"); await late.tick(); assert.equal(late.market.enabled, true);
  const n = W.gets, off = player(W, 'Ben', ...CARNIVAL); off.day.early(); await settle(); assert.equal(W.gets, n, 'only behind the loading screen'); });

// Rod, 28 December 2026: "Suggest some features such as Market,  Carnival & Christmas tree can be enabled by Admin to permanently display seasonal features. If enabled, then the user selection Big on/off  buttons disappear", and Ash: "yes both"
test("on: there for everyone, with its big button gone, till Ash turns it off again", async () => {
  for (const [layer, make, x, z] of [['inverloch-market', 'invMarketDay', 0, -190], ['inverloch-carnival', ...CARNIVAL]]) {
    const W = worker(layer), away = p => { p.stand = []; p.T[make === 'invMarketDay' ? 'gladeBtn' : 'carnivalBtn'] = { gone: false, away(off) { if (off !== this.gone) p.stand.push(this.gone = off); } }; return p; }, one = (name, X = x, Z = z) => away(player(W, name, make, X, Z)), ash = one('Ash'), tom = one('Tom');
    await tom.tick(); await tom.tick(); assert.equal(tom.day.choose('on'), false, "it's only Ash's to say"); assert.deepEqual([W.rows.length, tom.day.kept, tom.stand.length], [0, false, 0]);
    assert.equal(ash.day.choose('on'), true); await settle(); assert.deepEqual(W.rows.map(q => q[0]), [2]); assert.ok(ash.market.enabled && ash.day.kept); assert.deepEqual(ash.stand, [true], 'there and then, if he is right there');
    await tom.tick(31000); await tom.tick(); assert.ok(tom.market.enabled && tom.day.kept); assert.deepEqual(tom.stand, [true]); for (let i = 0; i < 4; i++) await tom.tick(31000); assert.deepEqual([tom.stand.length, tom.sets.length], [1, 1], 'nothing over again');
    const late = one('Ben'); await late.tick(); await late.tick(); assert.deepEqual([late.market.enabled, late.stand], [true, [true]], 'someone who comes later');
    // (a page from before this reads anything but 0 as on)
    assert.equal(!!W.rows.at(-1)[0], true);
    // where it can't go up on top of you, its button waits as well
    const stuck = one('Rod'); stuck.blocked = true; await stuck.tick(); await stuck.tick(); assert.deepEqual([stuck.market.enabled, stuck.stand], [false, []]); stuck.blocked = false; await stuck.tick(); assert.deepEqual([stuck.market.enabled, stuck.stand], [true, [true]]);
    assert.equal(ash.day.choose('user'), true); await settle(); assert.deepEqual(W.rows.map(q => q[0]), [2, 1]); for (const p of [ash, tom, late]) { await p.tick(31000); await p.tick(); assert.deepEqual([p.market.enabled, p.day.kept, p.stand], [true, false, [true, false]], 'still up, and the button is back'); }
    // and his own press after that's only a press, as it was
    ash.press(false); await settle(); assert.equal(W.rows.at(-1)[0], 0); await tom.tick(31000); await tom.tick(); assert.deepEqual([tom.market.enabled, tom.day.way, tom.stand.length], [false, 'user', 2]); } });
// Ash, 30 December 2026: "3 way toggle for market day. On / user selects / off. Same for carnival"
test("off: not in town for anyone, whatever's on their own screen, and its button's gone; User selects brings both back", async () => {
  for (const [layer, make, x, z] of [['inverloch-market', 'invMarketDay', 0, -190], ['inverloch-carnival', ...CARNIVAL]]) {
    const W = worker(layer), one = (name, up = Date.now() - 60000) => { const p = player(W, name, make, x, z, up); p.stand = []; p.T[make === 'invMarketDay' ? 'gladeBtn' : 'carnivalBtn'] = { gone: false, away(off) { if (off !== this.gone) p.stand.push(this.gone = off); } }; return p; }, ash = one('Ash'), tom = one('Tom');
    for (const p of [ash, tom]) { await p.tick(); await p.tick(); assert.deepEqual([p.market.enabled, p.day.way], [true, 'user']); } assert.equal(tom.day.choose('off'), false); assert.equal(ash.day.choose('sideways'), false); assert.equal(W.rows.length, 0);
    assert.equal(ash.day.choose('off'), true); await settle(); assert.deepEqual([W.rows.length, W.rows[0][0], W.rows[0][2]], [1, 0, 1], 'a page from before this reads it as packed away'); assert.deepEqual([ash.market.enabled, ash.stand], [false, [true]], 'there and then');
    await tom.tick(31000); await tom.tick(); assert.deepEqual([tom.market.enabled, tom.day.way, tom.stand], [false, 'off', [true]]); for (let i = 0; i < 3; i++) await tom.tick(31000); assert.equal(tom.sets.length, 2, 'nothing over again');
    const late = one('Ben'); await late.tick(); await late.tick(); assert.deepEqual([late.sets.filter(q => q[0]).length, late.day.way, late.stand], [0, 'off', [true]], 'nor for a moment, for somebody who comes later'); const early = one('Rod'); early.app.exLoad = {}; early.day.early(); await settle(); assert.deepEqual([early.market.enabled, early.stand], [false, [true]], 'behind the loading screen');
    assert.equal(ash.day.choose('user'), true); await settle(); for (const p of [ash, tom, late]) { await p.tick(31000); await p.tick(); assert.deepEqual([p.market.enabled, p.day.way, p.stand], [true, 'user', [true, false]], 'up to start with, and the button is back'); }
    assert.equal(tom.press(false), false); await tom.tick(31000); await tom.tick(); assert.deepEqual([tom.market.enabled, ash.market.enabled, tom.day.way], [false, true, 'user'], "Tom's own screen, and only his"); } });
test("on, from the other end of town: it goes up on Ash's screen once he's near, and never under a held thumb", async () => {
  const W = worker(), ash = player(W, 'Ash'); ash.stand = []; ash.T.gladeBtn = { away: off => ash.stand.push(off) }; const glade = ash.T.glade; ash.T.glade = null; ash.BS.fly.pos.x = 2000; ash.day.choose('on'); await settle(); assert.equal(W.rows.length, 1); assert.deepEqual([ash.sets.length, ash.stand.length], [0, 0]);
  ash.T.glade = glade; await ash.tick(); assert.equal(ash.sets.length, 0); ash.BS.fly.pos.x = 0; ash.held = true; await ash.tick(); assert.equal(ash.sets.length, 0); ash.held = false; await ash.tick(); assert.deepEqual([ash.market.enabled, ash.stand.at(-1)], [true, true]);
  ash.held = true; ash.day.choose('off'); await settle(); assert.deepEqual([ash.market.enabled, W.rows.at(-1)[0]], [true, 0], 'saved, and waiting for the thumb'); ash.held = false; await ash.tick(); assert.deepEqual([ash.market.enabled, ash.stand.at(-1)], [false, true]); });

// Rod, 30 December 2026: "For now, suggest that the glade market & carnival are on by default each time at startup. Much more interesting", and Ash: "Do all these". (INV_UP: when that began. The tests above are without it)
const UP = Date.now() - 60000, BOTH = [['inverloch-market', 'invMarketDay', 0, -190], ['inverloch-carnival', ...CARNIVAL]];
test("both are up as the town opens, whatever was pressed before that began, and with their buttons still there", async () => {
  for (const [layer, make, x, z] of BOTH) { const W = worker(layer), one = name => { const p = player(W, name, make, x, z, UP); p.stand = []; p.T[make === 'invMarketDay' ? 'gladeBtn' : 'carnivalBtn'] = { away: off => p.stand.push(off) }; return p; }; W.rows.push([1, UP - 5000], [0, UP - 4000]);
    const early = one('Tom'); early.app.exLoad = {}; early.day.early(); await settle(); assert.deepEqual([early.market.enabled, early.day.kept], [true, false], layer);
    const tom = one('Tom'); await tom.tick(); await tom.tick(); assert.equal(tom.market.enabled, true, layer); assert.ok(tom.stand.every(off => off === false), 'its button stays'); for (let i = 0; i < 4; i++) await tom.tick(31000); assert.equal(tom.sets.length, 1, 'once');
    // packed away by a visitor: on their own screen, till they next open the town
    assert.equal(tom.press(false), false); await tom.tick(31000); await tom.tick(); assert.equal(tom.market.enabled, false, "it isn't put back up on them"); assert.equal(W.posts, 0); const again = one('Tom'); await again.tick(); await again.tick(); assert.equal(again.market.enabled, true, 'back the next time'); } });
test("Ash still has the say: packed away by him since, it's away for everyone", async () => {
  for (const [layer, make, x, z] of BOTH) { const W = worker(layer), one = name => player(W, name, make, x, z, UP), ash = one('Ash'), tom = one('Tom'); for (const p of [ash, tom]) { await p.tick(); await p.tick(); assert.equal(p.market.enabled, true); }
    assert.equal(ash.press(false), true); await settle(); await tom.tick(31000); await tom.tick(); assert.equal(tom.market.enabled, false); const late = one('Rod'); await late.tick(); await late.tick(); assert.equal(late.sets.filter(q => q[0]).length, 0, 'nor for a moment, for somebody who comes later'); assert.equal(late.market.enabled, false); } });
test("they're up if the Worker doesn't answer, too; and the page has them both so", async () => {
  const W = worker(); W.down = true; const tom = player(W, 'Tom', 'invMarketDay', 0, -190, UP); await tom.tick(); await tom.tick(); assert.equal(tom.market.enabled, true);
  assert.equal(host.split(', opens: INV_UP, ').length, 3); assert.equal(new Function(host.match(/const INV_UP = [^;\n]+;/)[0] + ' return INV_UP;')(), Date.UTC(2026, 11, 29, 22)); assert.ok(!/invKept\(T, \{ layer: "inverloch-xmas"[^\n]*opens/.test(host), "the Christmas tree goes by the time of year"); });
