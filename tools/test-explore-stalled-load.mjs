// A download that never comes and never fails doesn't keep the loading screen up for good (Ash, 1 January 2027, on his iPhone: "Issue with loading").
// Runs townStall, cut out of app.html, on a pretend clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const from = app.indexOf('  const STALL = {'), to = app.indexOf('  function townModelLoad(cfg)', from);
assert.ok(from > 0 && to > from, 'it is where it was');
const src = app.slice(from, to) + '\nreturn townStall;';

function world({ kept = {}, answers = true } = {}) {
  let now = 1e9; const q = [], W = { reloads: 0, notes: [], probes: [], kept, document: { hidden: false }, answers };
  const later = (f, ms) => { const j = { at: now + ms, f }; q.push(j); return j; }, drop = j => { const i = q.indexOf(j); if (i >= 0) q.splice(i, 1); };
  const BS = W.BS = { town: null, assetSeen: new Map() }, location = { href: 'https://x/inverloch/explore/', reload() { W.reloads++; } };
  const document = { get hidden() { return W.document.hidden; }, baseURI: 'https://x/', querySelector: () => null };
  const fetch = async (u, o = {}) => { if (/crash/.test(u)) { W.notes.push(JSON.parse(o.body)); return { ok: true }; } W.probes.push(String(u));
    if (W.answers === 'never') return new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('late')))); if (!W.answers) throw new Error('offline'); return { ok: true }; };
  const make = new Function('BS', 'document', 'location', 'Date', 'setTimeout', 'clearTimeout', 'fetch', 'sessionStorage', 'navigator', 'CRASH_NTFY', 'console', src)(BS, document, location, { now: () => now }, later, drop, fetch,
    { getItem: k => W.kept[k] ?? null, setItem: (k, v) => { W.kept[k] = v; } }, { onLine: true, userAgent: 'test' }, 'https://y/crash', { warn() {} });
  W.open = core => { const T = BS.town = { on: false, dead: false, cfg: { place: 'inv' } }; T.stall = make(T, core); return T; };
  W.run = async ms => { const stop = now + ms; for (;;) { await new Promise(r => setImmediate(r)); q.sort((a, b) => a.at - b.at); if (!q.length || q[0].at > stop) break; const j = q.shift(); now = Math.max(now, j.at); j.f(); } now = Math.max(now, stop); };
  W.arrive = f => BS.assetSeen.set(f, f); W.sleep = ms => { now += ms; }; W.now = () => now; return W;
}
const never = new Promise(() => {}), CORE = ['town3d/model.js?v=1', 'town3d/town.json?v=2'];

test('one piece that never comes: the page starts again by itself, once, and says what was missing', async () => {
  const W = world(), T = W.open(CORE); let out = null; Promise.all(T.stall.pieces({ shops: Promise.resolve('shops'), williams: never })).then(v => { out = v; });
  await W.run(14000); assert.equal(W.reloads, 0); await W.run(4000); assert.equal(W.reloads, 1); assert.equal(out, null); assert.match(W.probes[0], /version\.json\?t=\d+&g=1$/, 'after asking the site, the way sw.js leaves alone');
  assert.deepEqual([W.notes[0].what, W.notes[0].out], ['again', ['williams']]);
});
test('and if it stalls again, the town opens without it', async () => {
  const W = world({ kept: { 'an3d-stall': String(1e9 - 20000) } }), T = W.open(CORE); let out = null; Promise.all(T.stall.pieces({ shops: Promise.resolve('shops'), williams: never, none: null })).then(v => { out = v; });
  await W.run(17000); assert.equal(W.reloads, 0); assert.deepEqual(out, ['shops', null, null]); assert.deepEqual(T.stall.without, ['williams']); assert.equal(W.notes[0].what, 'without');
});
test('the site not answering: it never starts again onto "can\'t connect", and the town still opens', async () => {
  for (const answers of [false, 'never']) { const W = world({ answers }), T = W.open(CORE); let out = null; Promise.all(T.stall.pieces({ williams: never })).then(v => { out = v; });
    await W.run(40000); assert.equal(W.reloads, 0); assert.equal(out, null); assert.ok(W.probes.length >= 2, 'and it asks again'); await W.run(8000); assert.equal(W.reloads, 0); assert.deepEqual(out, [null]); }
});
test('a slow connection is left alone for as long as anything keeps arriving', async () => {
  const W = world(), T = W.open(CORE); let come = null, out = null; Promise.all(T.stall.pieces({ williams: new Promise(ok => { come = ok; }) })).then(v => { out = v; });
  for (let i = 0; i < 18; i++) { await W.run(10000); W.arrive('/town3d/' + i); } assert.equal(W.reloads, 0); assert.equal(out, null); come('here'); await W.run(1000); assert.deepEqual(out, ['here']);
});
test('time in another app does not count', async () => {
  const W = world(), T = W.open(CORE); T.stall.pieces({ williams: never }); await W.run(5000); W.document.hidden = true; await W.run(60000); W.document.hidden = false; await W.run(5000); assert.equal(W.reloads, 0); W.sleep(600000); await W.run(1000); assert.equal(W.reloads, 0);
});
test("the town's own files: it waits longer, starts again once, then leaves it to Try again", async () => {
  const W = world(), T = W.open(CORE); T.stall.pieces({ shops: Promise.resolve(1) }); W.arrive('/town3d/model.js'); await W.run(38000); assert.equal(W.reloads, 0); await W.run(4000); assert.equal(W.reloads, 1); assert.deepEqual(W.notes[0].core, ['/town3d/town.json']);
  const X = world({ kept: W.kept }), U = X.open(CORE); U.stall.pieces({ shops: Promise.resolve(1) }); await X.run(120000); assert.equal(X.reloads, 0);
});
test('everything here and only the building is slow: nothing happens', async () => {
  const W = world(), T = W.open(CORE); T.stall.pieces({ shops: Promise.resolve(1) }); W.arrive('/town3d/model.js'); W.arrive('/town3d/town.json'); await W.run(120000); assert.equal(W.reloads, 0); assert.equal(W.notes.length, 0);
});
test("nothing runs once the town's open, or if it's closed", async () => {
  for (const k of ['on', 'dead']) { const W = world(), T = W.open(CORE); T.stall.pieces({ williams: never }); await W.run(3000); T[k] = true; await W.run(120000); assert.equal(W.reloads, 0); assert.equal(W.notes.length, 0); assert.equal(W.probes.length, 0); }
});
test('a piece that fails still fails, and no storage means no starting again', async () => {
  const W = world(), T = W.open(CORE); await assert.rejects(T.stall.piece('x', Promise.reject(new Error('no')))); assert.equal(T.stall.piece('x', null), null);
  const X = world(); Object.defineProperty(X, 'kept', { get() { throw new Error('blocked'); } }); let out = null; const U = X.open(CORE); Promise.all(U.stall.pieces({ williams: never })).then(v => { out = v; }); await X.run(20000); assert.equal(X.reloads, 0); assert.deepEqual(out, [null]);
});
test('the town waits for its pieces through it, every one', () => {
  assert.match(app, /Promise\.all\(\[townModelLoad\(cfg\), \.\.\.T\.stall\.pieces\(\{ easternForeshore, [\w, ]+, packing \}\)\]\)\.then/); assert.match(app, /MOO_PIECES\.map\(f => T\.stall\.piece\(f, import\(/); assert.match(app, /T\.stall\?\.note\("waiting"\)/);
});
