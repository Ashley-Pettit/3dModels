// Inverloch's real tide, now (Ash, 23 December 2026: "make the tide follow the real inverloch tide, doesn't need to be exact. don't use too much memory.
// This is a high risk update. Potential joystick issue."). Nothing is fetched: it's worked out from where the sun and the moon are, as a tide table is,
// from the eight strongest of the pulls that make a tide. How strong each is here, and how late, was worked out by tools/inverloch/tide.py from the high
// and low waters published for Inverloch for December 2026; on days it wasn't given it was typically 8 minutes and 6 cm out.
// A guide for a game: don't launch a boat by it.
const RAD = Math.PI / 180, DAY = 864e5, START = Date.UTC(2000, 0, 1, 12);
// how strong (m) and how late (degrees); the last three follow the one named, at the share they always have of it
const MEAN = 1.52, PULLS = { M2: [.870, 40.2], S2: [.227, 193.3], N2: [.174, 341.2], K1: [.217, 98.1], O1: [.155, 69.5], K2: ["S2", .272], P1: ["K1", .331], Q1: ["O1", .191] };
// The town's own tide, from its lowest to its highest: not all of the slider. Any lower and Rescue 31 sits on the bottom at its berth; any higher
// and the jetty's low landing beside it is under water. Real low and high waters are spread between the two.
export const LOW = -.7, HIGH = .65, REAL = [.05, 2.85];
export const STEP = .015;  // how far it has moved on before the water is moved (m): every two minutes or so at its fastest
const EVERY = 5000;        // how often that's looked at (ms)

// the height of the water at a time (ms since 1970), as a tide table gives it: metres over the lowest tides
export const height = ms => { const d = (ms - START) / DAY, s = 218.3164477 + 13.17639648 * d, h = 280.4664567 + .98564736 * d, p = 83.3532465 + .11140353 * d, N = (125.0445479 - .05295377 * d) * RAD, T = 360 * (d - Math.floor(d)), c = Math.cos(N), n = Math.sin(N);
  const at = { M2: [2 * T - 2 * s + 2 * h - 2.1 * n, 1 - .037 * c], S2: [2 * T, 1], N2: [2 * T - 3 * s + 2 * h + p - 2.1 * n, 1 - .037 * c], K2: [2 * T + 2 * h - 17.7 * n, 1.024 + .286 * c],
    K1: [T + h + 90 - 8.9 * n, 1.006 + .115 * c], O1: [T - 2 * s + h - 90 + 10.8 * n, 1.009 + .187 * c], P1: [T - h - 90, 1], Q1: [T - 3 * s + h + p - 90 + 10.8 * n, 1.009 + .187 * c] };
  let y = MEAN; for (const k in PULLS) { let [a, g] = PULLS[k]; if (typeof a === "string") { const [A, G] = PULLS[a]; a = A * g; g = G; } y += a * at[k][1] * Math.cos((at[k][0] - g) * RAD); } return y; };
// the same as the town's tide slider has it
export const level = ms => Math.max(LOW, Math.min(HIGH, LOW + (height(ms) - REAL[0]) / (REAL[1] - REAL[0]) * (HIGH - LOW)));
// its next high or low water: { high, ms }
export const next = ms => { const up = height(ms + 6e4) > height(ms); let a = ms; while (a < ms + 13 * 36e5 && height(a + 6e5) > height(a) === up) a += 6e5; let b = a + 6e5; a -= 6e5;
  while (b - a > 3e4) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (height(u) > height(v) === up) b = v; else a = u; } return { high: up, ms: (a + b) / 2 }; };
const clock = ms => { try { return new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", hour: "numeric", minute: "2-digit" }).format(ms).toLowerCase(); } catch { return ""; } };
export const say = ms => { const q = next(ms), t = clock(q.ms), soon = q.ms - ms < 15 * 6e4; return { now: soon ? (q.high ? "High" : "Low") : q.high ? "Coming in" : "Going out", turn: `${q.high ? "High" : "Low"} ${t}`.trim(), next: `The real tide in Inverloch now. ${q.high ? "High" : "Low"} water ${t ? `about ${t}` : "next"}` }; };

// The town keeps to it. set: moves the water (the model's setTide: a number, and the thin edge round the sea, a fifth of a millisecond); show: the Tide
// panel; held: a thumb on a stick or a finger on the view. Never with one down, never in a tab that's hidden, and never once you've moved the slider yourself.
export function followTide({ set, show, held, now = () => Date.now() }) {
  const P = { on: true, at: null }; let last = 0, said = "";
  P.look = first => { const ms = now(), v = level(ms); if (first || P.at == null || Math.abs(v - P.at) >= STEP) { P.at = v; set(v); } const words = say(ms), key = words.now + words.next + P.at; if (first || key !== said) { said = key; show?.({ ...words, level: P.at }); } };
  P.frame = () => { if (!P.on) return; const t = performance.now(); if (t - last < EVERY || document.hidden || held?.()) return; last = t; P.look(); };
  P.stop = () => { P.on = false; };                          // (the slider: your tide now)
  P.start = () => { P.on = true; last = performance.now(); P.look(true); };  // (and back to the real one)
  return P;
}
