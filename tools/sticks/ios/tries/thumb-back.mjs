// A try at a fix, for test copies only: when a second touch beside the thumb takes the stick over and then lifts, the stick goes back to the thumb
// that's still down, in place of letting go. Each line is [what's there, what it becomes, how many times it's there].
export default [
  ["let id = null, fx = 0, fy = 0, lost = null, caught = 0;", "let id = null, fx = 0, fy = 0, lost = null, caught = 0, spare = null;", 1],
  ["const was = lost; if (lost) { clearTimeout(lost.t); lost = null; } id = t.identifier; caught++; set(t);", "const was = lost; if (lost) { clearTimeout(lost.t); lost = null; } spare = was ? null : id; id = t.identifier; caught++; set(t);", 1],
  ["return { el, h, end, lose, claim,", "const back = e => { const t = spare === null ? null : [...e.touches].find(q => q.identifier === spare); spare = null; if (!t) return false; id = t.identifier; set(t); return true; };\n      return { el, h, end, lose, claim, back,", 1],
  ['if (j.has(t.identifier)) { j.end("lifted"); break; }', 'if (j.has(t.identifier)) { if (!j.back(e)) j.end("lifted"); break; }', 1],
  ["if (j.has(t.identifier)) { j.lose(", "if (j.has(t.identifier)) { if (!j.back(e)) j.lose(", 1],
];
