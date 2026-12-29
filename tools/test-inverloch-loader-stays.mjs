// The loading screen stays up until the town is there (Ash, 24 December 2026: "Bug, Inverloch opened like this", a blank screen with only the
// sticks). Runs townModelOpen's own watcher, cut out of app.html, on a pretend clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const from = app.lastIndexOf('\n', app.search(/ const [^\n]*\bLOAD_MAX = /)) + 1, end = '      setTimeout(watch, 120); }\n', to = app.indexOf(end, from) + end.length;
assert.ok(from > 0 && to > from, 'the watcher is where it was');
const src = app.slice(from, to);

function world() {
  let now = 1e6; const q = [], W = { lifted: 0, playing: 0, buttons: [], document: { hidden: false } };
  const el = () => ({ style: {}, remove() { this.gone = true; }, appendChild(b) { W.buttons.push(b); } });
  const stage = el(), BS = W.BS = { town: null, fly: null }; W.stage = stage;
  const later = (f, ms) => { q.push({ at: now + ms, f }); return q.length; };
  W.open = T => { BS.town = T; W.load ||= el();
    new Function('T', 'cfg', 'BS', '$', 'document', 'Date', 'performance', 'setTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'exLoadDone', 'exCrumb', 'exLines', 'EX_NEARLY', 'EX_SLOW', 'location', 'W',
      src.replaceAll('exLoad.', 'W.load.').replace(/\bexLoad\b(?!Done)/g, 'W.load'))(T, T.cfg, BS, () => stage, { get hidden() { return W.document.hidden; }, createElement: el, getElementById: () => ({ remove() { W.boot = 'gone'; } }) }, { now: () => now }, { now: () => now }, later, () => 1, () => {},
      () => { W.lifted++; W.load = null; }, s => { if (s === 'playing') W.playing++; }, () => {}, [], [], { reload() { W.reloaded = true; } }, W); };
  W.run = ms => { const stop = now + ms; for (;;) { q.sort((a, b) => a.at - b.at); if (!q.length || q[0].at > stop) break; const j = q.shift(); now = Math.max(now, j.at); j.f(); } now = Math.max(now, stop); };
  W.asleep = ms => { now += ms; };  // (the phone stops the page: the clock goes on, nothing runs)
  W.now = () => now; W.later = later; return W;
}
const town = (place = 'inv', wait) => ({ on: false, dead: false, cfg: { place, wait } });

test('no town after 45 s: it stays up, with one Try again button that goes once the town is there', () => {
  const W = world(), T = town(); W.open(T); W.run(44000); assert.equal(W.buttons.length, 0); W.run(60000);
  assert.equal(W.lifted, 0); assert.equal(W.buttons.length, 1); W.buttons[0].onclick(); assert.ok(W.reloaded);
  T.on = true; W.run(1000); assert.ok(W.buttons[0].gone); W.run(20000); assert.equal(W.lifted, 1, 'and it still lifts, smooth or not, once the town is up');
});
test('time in another app does not count', () => {
  const W = world(); W.open(town()); W.run(5000); W.asleep(10 * 60000); W.run(5000); assert.equal(W.lifted, 0); assert.equal(W.buttons.length, 0);
});
test('a town starting itself again keeps its loading screen, whichever runs first', () => {
  for (const gap of [10, 60, 119, 200]) {
    const W = world(), A = town(); W.open(A); W.run(3000);
    A.again = W.now() + 3000; A.dead = true; W.BS.town = null; const B = town(); W.later(() => W.open(B), gap); W.run(5000);
    assert.equal(W.lifted, 0, `gap ${gap}`); assert.equal(W.playing, 0); assert.equal(W.boot, 'gone'); B.on = true; W.run(20000); assert.equal(W.lifted, 1, `gap ${gap}`);
  }
});
test('a town that closed for good, or never came back, still lets it go', () => {
  for (const again of [0, 3000]) { const W = world(), A = town(); W.open(A); W.run(1000); A.dead = true; W.BS.town = null; if (again) A.again = W.now() + again; W.run(4000); assert.equal(W.lifted, 1); }
});
test('it waits for what the town still has to do, but never past its own limit', () => {
  for (const [until, least, most] of [[3000, 3000, 9000], [Infinity, 8000, 9000]]) {
    const W = world(), T = town(); W.open(T); W.run(1000); const on = W.now(); T.on = true; T.ready = { busy: () => W.now() - on < until, show() { assert.equal(W.lifted, 0); W.shown = true; } };
    W.run(least - 200); assert.equal(W.lifted, 0); assert.equal(W.stage.style.visibility === 'visible', false, 'and nothing is drawn round you till then'); W.run(most - least + 200); assert.equal(W.lifted, 1); assert.ok(W.shown, 'and the town is let go as it lifts');
  }
});
