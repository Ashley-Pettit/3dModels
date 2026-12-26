// A place name near the buttons is put away, never cut in half (27 December 2026): node --test tools/test-inverloch-label-obstacles.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = read("app.html"), models = ["town3d/" + app.match(/inverloch-model-v\d+-[0-9a-f]+\.js/)[0], "town3d/moorooka/moorooka-model.js"].map(read);
test("both models pass on where the buttons are", () => { for (const m of models) assert.equal(m.match(/setLabelObstacles:(\w+)=>\w+\.setLabelObstacles\(\1\),/g)?.length, 1); });
// the app's own few lines, with a page that only knows the size of the view and where the names' layer is cut off
const src = /const lay = \(\) => \{[^]*?\n[^]*?\]\); \};/.exec(app.slice(app.indexOf("if (m.setLabelObstacles)")))[0];
const lay = ({ clip, touch, w = 402, h = 780 }) => { let got; new Function("box", "m", "touch", "getComputedStyle", "innerWidth", "innerHeight", src + " lay();")({ clientWidth: w, clientHeight: h, querySelector: () => clip === null ? null : {} }, { setLabelObstacles: a => { got = a; } }, touch, () => ({ clipPath: clip }), w, h); return got; };
test("what's kept clear is what's cut off, the phone's own bars and all", () => {
  assert.deepEqual(lay({ clip: "inset(112px 0px 0px)", touch: false, w: 1280, h: 800 }), [[0, 0, 1280, 108]]);
  assert.deepEqual(lay({ clip: "inset(112px 0px 300px)", touch: true }), [[0, 0, 402, 108], [0, 476, 402, 780]]);
  assert.deepEqual(lay({ clip: "inset(171px 0px 334px)", touch: true, h: 874 }), [[0, 0, 402, 167], [0, 536, 402, 874]]);  // (from the Home Screen: the clock's bar and the one at the bottom)
  for (const clip of [null, "none", ""]) assert.deepEqual(lay({ clip, touch: true }), [[0, 0, 402, 108], [0, 476, 402, 780]]);  // (Logan's names aren't cut off, and an old browser may not say)
});
test("the models' own rule then never leaves a name across the line", () => { const hits = models.map(m => /if\(d<m\[2\]\+6&&p>m\[0\]-6&&f<m\[3\]\+4&&g>m\[1\]-4\)/.test(m) || /\[2\]\+6&&\w+>\w+\[0\]-6&&\w+<\w+\[3\]\+4&&\w+>\w+\[1\]-4/.test(m)); assert.deepEqual(hits, [true, true]);
  const [top, foot] = lay({ clip: "inset(171px 0px 334px)", touch: true, h: 874 }), shown = (f, g) => !(f < top[3] + 4 && g > top[1] - 4) && !(f < foot[3] + 4 && g > foot[1] - 4);
  for (let y = 100; y < 700; y++) { const pin = y + 26 + 8; if (shown(y, y + 26)) assert.ok(y >= 171 && pin <= 874 - 334, `a name from ${y} to ${y + 26} would be cut`); } });
