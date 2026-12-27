// Market day stays how Ash leaves it, for every player, and so does the carnival (app.html, invMarketDay and invCarnivalDay). Run with node --test tools/test-inverloch-market-day-shared.mjs.
// No renderer or network: players share a stand-in for the Worker's edits store (tools/posts-worker/worker.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const host = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const source = host.slice(host.indexOf('  function invMarketDay('), host.indexOf('  function invGladeMarketButton('));
const settle = () => new Promise(ok => setTimeout(ok, 10));

const worker = (layer = 'inverloch-market') => { const W = { rows: [], gets: 0, posts: 0, down: false };
  W.fetch = async (url, o = {}) => { assert.ok(url.startsWith('https://worker.test/edits/' + layer));
    if (o.method !== 'POST') W.gets++; else W.posts++;
    if (W.down) throw new Error('offline');
    if (o.method !== 'POST') { assert.ok(url.endsWith('/all')); return { ok: true, json: async () => ({ paint: W.rows.slice(), gone: {} }) }; }
    if (!/^ash(ley)?$/i.test(o.headers['X-Edits-Name'])) return { ok: false, status: 401 };
    const e = JSON.parse(o.body); assert.equal(e.town, layer); assert.ok(Array.isArray(e.paint) && typeof e.gone === 'object'); W.rows.push(...e.paint); return { ok: true, status: 200 }; };
  return W; };
const player = (W, name, make = 'invMarketDay', x = 0, z = -190) => { let now = 100000; const P = { toasts: [], sets: [], held: false, blocked: false };
  P.market = { enabled: false, setEnabled(model, on, pose) { P.sets.push([on, pose]); if (on && P.blocked) return false; this.enabled = on; return true; } };
  P.T = { on: true, walk: true, pair: { cur: {} }, ...(make === 'invMarketDay' ? { glade: { market: P.market } } : { carnival: { get enabled() { return P.market.enabled; }, setEnabled: (on, pose) => P.market.setEnabled(null, on, pose) } }) };
  P.BS = { town: P.T, fly: { pos: { x, y: 6, z }, joys: [{ held: () => P.held }], touches: new Map() } };
  P.doc = { hidden: false };
  P.app = { BS: P.BS, exLoad: null, EDITS_API: 'https://worker.test/edits/', INV_GLADE_AT: [18.6, -178.55], performance: { now: () => now },
    document: P.doc, fetch: W.fetch, playerName: () => name, toast: t => P.toasts.push(t) }; P.day = vm.runInNewContext(source + ';' + make, P.app)(P.T, {});
  P.tick = async (ms = 1000) => { now += ms; P.day.frame(); await settle(); };
  P.press = on => { P.market.enabled = on; return P.day.pressed(on); };
  return P; };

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
