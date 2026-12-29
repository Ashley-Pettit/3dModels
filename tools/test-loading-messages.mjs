// The messages on the loading screen, one at a time (Ash, 30 December 2026: "There is an issue with the loading messages appearing over the top of each other"). Each line had an animation of its own, all in the
// same spot, and when the town started itself again while it loaded, two were up at once. Runs exLines, cut out of app.html, on a pretend page and clock, and reads the animation as a browser would.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.html', import.meta.url), 'utf8'), from = app.indexOf('  const EX_SAY = '), to = app.indexOf('  const exLoadShow = ', from);
assert.ok(from > 0 && to > from, 'the messages are where they were');

function screen() {
  const W = { now: 1000, live: [] };
  const el = () => ({ kids: [], style: {}, setAttribute() {}, append(...q) { this.kids.push(...q); }, replaceChildren(...q) { this.kids = q; },
    animate(frames, how) { const a = { el: this, frames, how, startTime: W.now }; W.live.push(a); return a; } });
  const small = el(), say = el(), d = { querySelector: q => q === 'small' ? small : say };
  Object.assign(W, new Function('document', 'performance', `${app.slice(from, to)}; return { exLines, EX_LINES, EX_NEARLY, EX_SLOW, EX_SAY, EX_FADE, EX_ROW };`)({ createElement: el }, { now: () => W.now }));
  W.lines = (list, after) => W.exLines(d, list, after);
  // what's in the window now: [the line, how strong], for every strip that's on the page
  W.up = () => small.kids.flatMap(strip => { const on = W.live.filter(a => a.el === strip); assert.equal(on.length, 1, 'one animation does the lot'); const { frames, how, startTime } = on[0], at = (W.now - startTime) % how.duration / how.duration;
    const i = Math.max(0, frames.findLastIndex(f => f.offset <= at)), a = frames[i], b = frames[i + 1] || a, k = b === a ? 0 : (at - a.offset) / (b.offset - a.offset), y = f => +f.transform.match(/^translateY\((-?\d+)px\)$/)[1];
    const row = -(y(a) + (y(b) - y(a)) * k) / W.EX_ROW, o = a.opacity + (b.opacity - a.opacity) * k; if (row % 1) { assert.equal(o, 0, 'it only moves along while it is faded right out'); return []; } return [[strip.kids[row].textContent, o]]; });
  W.watch = ms => { const seen = []; for (const end = W.now + ms; W.now < end; W.now += 50) { const up = W.up().filter(q => q[1] > 0); assert.ok(up.length <= 1, JSON.stringify(up)); if (up.length && seen.at(-1) !== up[0][0]) seen.push(up[0][0]); } return seen; };
  return W;
}

test('one at a time, five seconds each, then round again, in every town', () => {
  for (const town of ['Inverloch', 'Moorooka', 'Logan']) { const W = screen(), L = W.EX_LINES[town]; W.lines(L); assert.deepEqual(W.watch((L.length + 1) * W.EX_SAY), [...L, L[0]]); }
});
test('"Nearly there" waits for the line you are reading, and follows straight on', () => {
  const W = screen(), L = W.EX_LINES.Inverloch; W.lines(L); assert.deepEqual(W.watch(12000), L.slice(0, 3)); const was = W.up(); W.lines(W.EX_NEARLY, true); assert.deepEqual(W.up().map(q => q[0]), was.map(q => q[0]), 'nothing jumps');
  assert.ok(Math.abs(W.up()[0][1] - was[0][1]) < 1e-6); assert.deepEqual(W.watch(43000), [L[2], ...W.EX_NEARLY, ...W.EX_NEARLY], 'and round again without it');
});
test('a town that starts itself again part way through "Nearly there", at any moment, never puts two up', () => {
  for (let gap = 200; gap < 30000; gap += 700) { const W = screen(); W.lines(W.EX_LINES.Inverloch); W.watch(8000); W.lines(W.EX_NEARLY, true); W.watch(gap); const was = W.up(); W.lines(W.EX_NEARLY, true); assert.deepEqual(W.up(), was, `gap ${gap}: it carries on`); W.watch(30000); }
});
test('45 seconds without a town, and then it comes', () => {
  const W = screen(); W.lines(W.EX_LINES.Logan); W.watch(46000); W.lines(W.EX_SLOW); assert.deepEqual(W.watch(7000), W.EX_SLOW); W.lines(W.EX_NEARLY, true); assert.deepEqual(W.watch(9000), [W.EX_SLOW[1], ...W.EX_NEARLY.slice(0, 2)]);
});
test('asked before the first was ever painted, it starts from the first', () => {
  const W = screen(); W.lines(W.EX_LINES.Inverloch); W.live[0].startTime = null; W.lines(W.EX_NEARLY, true); assert.deepEqual(W.watch(9000), [W.EX_LINES.Inverloch[0], W.EX_NEARLY[0]]);
});
test('the window is one line high, and each line the same', () => {
  const W = screen(), css = app.slice(app.indexOf('.ex-load { position'), app.indexOf('.ex-load .say {')); assert.match(css, new RegExp(`small\\.lines \\{ height: ${W.EX_ROW}px;[^}]*overflow: hidden`)); assert.match(css, new RegExp(`small\\.lines > span > span \\{ display: block; height: ${W.EX_ROW}px;[^}]*white-space: nowrap`));
  assert.ok(!/grid-area/.test(css), 'and none are laid over each other');
});
