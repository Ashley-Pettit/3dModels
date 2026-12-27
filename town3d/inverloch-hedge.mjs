// A hedge you see from both sides, for the places Rod photographed: rows of the scrub's cut-outs (inverloch-scrub.mjs) down each face, the higher ones further in, a dark sheet down the middle so you
// can't see through, and sprigs along the top. There are no round lumps in it, as the scrub's own faces have: it's too thin for them, and they'd come out the other side. About 12 triangles a metre.
import { line } from "./inverloch-kit.mjs?v=12";
import { HUES, KINDS, beside } from "./inverloch-scrub.mjs?v=1";

export const hedges = (K, G) => { const { ground, small, solid, rgb } = K, { span, pick, walk, card, crest } = G, hue = kind => HUES[pick(KINDS[kind] || [kind])], turn = i => (i % 2 ? 1 : -1) * span(.08, .45); let i = 0;
  // its middle line, how high and wide, which bushes are in it, and how far short of each end the dark sheet stops
  const hedge = (mid, { h = 4, wide = 2.6, kind = "mixed", ends = .6 } = {}) => { const S = small ? 1.7 : 1.35, back = (p, n, o) => [p[0] - n[0] * o, p[1] - n[1] * o];
    for (const M of [mid, [...mid].reverse()]) { const on = beside(M, wide / 2);
      walk(on, S, (p, n) => card(back(p, n, span(0, .35)), n, span(2, 2.8), Math.min(h * .55, span(1.4, 2)), -.14, "bushy", hue(kind), span(.82, 1.08), 0, turn(i++)));
      walk(on, S * 1.15, (p, n) => card(back(p, n, span(.4, .75)), n, span(2.2, 3), h * span(.4, .5), h * span(.2, .28), "clump", hue(kind), span(.78, 1.02), 0, turn(i++)));
      walk(on, S * 1.3, (p, n) => card(back(p, n, span(.75, 1.05)), n, span(2.2, 2.9), h * span(.42, .5), h * span(.46, .54), "clump", hue(kind), span(.84, 1.06), -.25, turn(i++))); }
    walk(mid, small ? 2.3 : 1.7, p => crest(p[0], p[1], span(1, 1.4), h * span(.7, .8)));
    const whole = mid.slice(1).reduce((s, p, j) => s + line(mid[j], p).L, 0); let l = 0; for (let j = 0; j + 1 < mid.length; j++) { const Q = line(mid[j], mid[j + 1]), n = Math.ceil(Q.L / 3); for (let c = 0; c < n; c++, l += Q.L / n) { const u0 = Math.max(0, ends - l), u1 = Math.min(Q.L / n, whole - ends - l); if (u1 - u0 < .3) continue; const a = Q.at(Q.L * c / n + u0), b = Q.at(Q.L * c / n + u1), t = h * span(.7, .8), up = (p, y) => [p[0], ground(...p) + y, p[1]]; K.quad(solid, up(a, -.2), up(b, -.2), up(b, t), up(a, t), rgb(0x1b2314)); } } };
  return { hedge }; };
