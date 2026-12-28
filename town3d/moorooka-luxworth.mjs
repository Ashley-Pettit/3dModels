// Luxworth Place, the square behind Moorooka's shops. Its other name is Manmeet's Paradise (moorooka-landmarks.mjs has its story). The stage, the toilets, the long garden bed in the middle, the lawn with
// the memorial stone, the lamps and seats, the gardens by the post office and the trees. The bed along the road, the way in from the crossing and the blue sign are in moorooka-strip.mjs, and the ground
// is painted by tools/moorooka/luxworth_ground.py. Before this the square was a bare slab with two plain grey boxes on it.
//
// From Google's Street View in September 2026 (five places along the far side of Beaudesert Road) and its 2026 aerial photograph. What stands where: the lamps, the pole, the seats and the trees were seen
// from two or more of those places, and are where the lines cross. The town's Beaudesert Road is 2.4 m further west than the real one here, so what's near it has moved over with it.
//
// Not seen in anything from the last two years, so plain or a guess: the side of the toilets that faces Luxworth Street, the stage's floor, and where on the lawn the stone stands and what it looks like.
//
// It's one of MOO_PIECES (app.html), drawn with moorooka-strip.mjs's kit in one mesh and one small picture. Nothing's fetched and nothing loads later.
const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
// each from its left end to its right as you look at it: the stage from the path, the toilets from the square, and the long bed from the crossing
export const STAGE = [[-196.8, -297.6], [-193.3, -302.2]], DEEP = 3.58, TOILETS = [[-188.8, -287.3], [-194.2, -289.2]], BACK = 5.53, ROOM = 3.45, BED = [[-184, -294.4], [-189.6, -304.2]];
export const STONE = [-191.5, -293.7], LAMPS = [[-190.7, -302.9], [-195.6, -292.5]], POLE = [-182.6, -294.2];
// [x, z, how high, how wide, which way it's drawn]. big: several trunks from low down
export const TREES = [[-188.9, -303.9, 7.2, 3.8], [-192.8, -291.2, 8.2, 7.4, "big"], [-199, -288.8, 7, 5.6], [-200.5, -283.4, 6.4, 5], [-222.4, -304.6, 6.2, 5.2], [-213.8, -299.9, 5.6, 4.4], [-199.6, -276.9, 7.4, 6]];
// the survey's two boxes, drawn here instead, and a tree of the town's that stood where the paving is
const GONE = [[-196.5, -300.95], [-192.43, -285.65]];
export const gone = (x, z) => GONE.some(([a, b]) => Math.abs(a - x) < .6 && Math.abs(b - z) < .6);
export const ownTree = (x, z) => Math.abs(x + 197.5) < .5 && Math.abs(z + 291) < .5;

const STEEL = "#2c3f45", CREAM = "#d5d6c4", SLAT = "#b7baa8", LEAF = ["#4a6a31", "#56783a", "#3d5a29", "#628443"], PALE = ["#5f7a45", "#6d8a50", "#50693a"], HEDGE = ["#7f9a35", "#8fa83f", "#6f8a2f", "#9cb24c"], MULCH = ["#6b4a35", "#5f412e", "#75523b", "#664732"], STONES = ["#9a9288", "#8b8379", "#a69e93"];
// how high the toilets' roof is, x along from its low end
const roofAt = x => 2.93 + x * .158;
// the long bed, L from end to end: a rounded shape, its outline d in from the edge, and how far that is from its middle line at x
const HALF = 1.5, soft = v => Math.sign(v) * Math.abs(v) ** .8, oval = (L, d = 0, n = 30) => Array.from({ length: n }, (_, i) => [L / 2 + (L / 2 - d) * soft(Math.cos(i / n * 6.2832)), (HALF - d) * soft(Math.sin(i / n * 6.2832))]);
const reach = (L, x, d = 0) => { const c = Math.min(1, Math.abs((x - L / 2) / (L / 2 - d)) ** 1.25); return (HALF - d) * Math.sqrt(1 - c * c) ** .8; };

export function install(T, m, { kit }) {
  const { line, on } = kit, ST = line(...STAGE), TN = line(...TOILETS), CB = line(...BED), WORLD = line([0, 0], [1, 0]), g = (x, z) => m.groundAt(x, z), ring = (F, P) => P.map(([x, o]) => on(F, x, o));
  const FLOOR = ring(ST, [[-.3, .35], [ST.len + .3, .35], [ST.len + .3, -DEEP - .25], [-.3, -DEEP - .25]]), OVAL = ring(CB, oval(CB.len));
  let H = null, seen = null, top = 0; const probe = () => [...FLOOR, ...TOILETS, ...BED].map(p => g(...p)), level = () => { top = Math.max(...FLOOR.map(p => g(...p))) + .14; };
  // a flat sheet with a thickness, from four places [x, y, o] round its top
  const slab = (K, P, t, up, under, side) => { const U = P.map(p => K.at(...p)), D = P.map(([x, y, o]) => K.at(x, y - t, o)); K.up4(...U, up); K.dn4(...D, under); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.q4(D[i], D[j], U[j], U[i], side); } };

  // the stage: a shallow hipped roof, white from above, on dark posts, two of them side by side under the raised vent in the middle, and a clipped hedge along the back
  const stage = K => K.use(ST, () => { const { box } = K, L = ST.len, y = top, mid = -DEEP / 2; box(-.3, L + .3, y - .9, y, -DEEP - .25, .35, "#c1bbae", "u");
    for (const x of [.4, L - .4]) for (const o of [-.15, -DEEP + .15]) box(x - .075, x + .075, y, y + 3.12, o - .075, o + .075, STEEL, "ut"); for (const s of [-1, 1]) box(L / 2 + s * .17 - .07, L / 2 + s * .17 + .07, y, y + 3.12, mid - .07, mid + .07, STEEL, "ut");
    for (const o of [-.15, mid, -DEEP + .15]) box(-.35, L + .35, y + 3.1, y + 3.26, o - .05, o + .05, STEEL); const [x0, x1, o0, o1] = [-.5, L + .5, -DEEP - .4, .45], e = y + 3.28;
    K.dn4(K.at(x0, e, o0), K.at(x1, e, o0), K.at(x1, e, o1), K.at(x0, e, o1), "#8a857a"); K.roof(x0, x1, o0, o1, e + .12, .55, ["#dfe2e2", "#d6dada"], { hip: true, step: .9 }); for (const q of [[x0, x1, o1 - .03, o1 + .02], [x0, x1, o0 - .02, o0 + .03], [x0 - .02, x0 + .03, o0, o1], [x1 - .03, x1 + .02, o0, o1]]) box(q[0], q[1], e - .02, e + .13, q[2], q[3], "#5c574e");
    box(L / 2 - 1.62, L / 2 + 1.62, e + .74, e + .8, mid - .92, mid + .92, "#4b494b"); for (const s of [-1, 1]) box(L / 2 + s * 1.3 - .04, L / 2 + s * 1.3 + .04, e + .5, e + .74, mid - .5, mid + .5, "#6b6863", "ut");
    K.raise(0, () => K.hedge([[-.4, -DEEP - 1.3], [L + .5, -DEEP - 1.3]], 1, 1.15, HEDGE, { step: .8 })); });

  // the toilets: slatted walls the colour of cream, gaps between the slats up under the roof, and a roof that rises to the west over the way in
  const toilets = K => { const y = Math.min(...TOILETS.map(p => g(...p)), g(...on(TN, 0, -BACK)), g(...on(TN, TN.len, -BACK))) - .1, f = g(...on(TN, 4.6, -BACK / 2)), e = x => f + roofAt(x), W = TN.len;
    const wall = (w, doors) => kit.paint(w, 2.95, (q, w, h) => { q.R(0, w, 0, h, CREAM); for (let z = .06; z < h; z += .105) q.R(0, w, z, z + .03, SLAT); q.R(0, w, 0, .14, "#a3a08f"); for (const x of [0, w / 3, w * 2 / 3, w - .1]) q.R(x, x + .1, 0, h, "#e3e3d6");
      if (doors) { for (const x of [.55, 2.3, 4.05]) { q.R(x - .05, x + .97, .12, 2.2, "#e3e3d6"); q.R(x, x + .92, .14, 2.14, "#7b8a86"); q.R(x + .76, x + .84, 1.02, 1.1, "#d9dcda"); } q.R(1.62, 2.18, 1.42, 1.72, "#2a62ae"); q.T("Toilets", 1.9, 1.57, .13, "#ffffff", { wt: 700, max: .5 }); } }, 46);
    const side = wall(ROOM), long = wall(BACK), front = wall(BACK, true), put = (F, w, cv) => K.use(F, () => { K.pic(0, w, f - .02, f + 2.93, 0, cv); K.q4(K.at(0, y - .3, 0), K.at(w, y - .3, 0), K.at(w, f - .02, 0), K.at(0, f - .02, 0), "#a3a08f"); });
    put(TN, ROOM, side); put(line(on(TN, ROOM, -BACK), on(TN, 0, -BACK)), ROOM, side); put(line(on(TN, 0, -BACK), on(TN, 0, 0)), BACK, long); put(line(on(TN, ROOM, 0), on(TN, ROOM, -BACK)), BACK, front);
    K.use(TN, () => { const { at, box, q4 } = K;
      // over the slats, to the roof: dark, with two boards across
      for (const o of [.004, -BACK - .004]) { q4(at(0, f + 2.93, o), at(ROOM, f + 2.93, o), at(ROOM, e(ROOM) - .02, o), at(0, e(0) - .005, o), "#56564c"); const s = o > 0 ? .02 : -.02; for (const h of [3.08, 3.24]) { const x = (h + .06 - 2.93) / .158; q4(at(x, f + h, o + s), at(ROOM, f + h, o + s), at(ROOM, f + h + .07, o + s), at(x, f + h + .07, o + s), CREAM); } } q4(at(ROOM, f + 2.93, 0), at(ROOM, f + 2.93, -BACK), at(ROOM, e(ROOM) - .02, -BACK), at(ROOM, e(ROOM) - .02, 0), "#6b6b60");
      for (const x of [0, ROOM]) for (const o of [0, -BACK]) box(x - .06, x + .06, y, e(x) - .03, o - .06, o + .06, "#e3e3d6", "ut"); for (const o of [-.06, -BACK / 2, -BACK + .06]) box(W - .16, W - .06, y, e(W - .1) - .03, o - .05, o + .05, "#e3e3d6", "ut");
      // the bars either side of the way in
      for (const o of [-.06, -BACK + .06]) { for (const h of [2.28, 3.3]) box(ROOM + .06, W - .16, f + h, f + h + .06, o - .03, o + .03, "#e3e3d6"); for (let x = ROOM + .2; x < W - .2; x += .16) q4(at(x - .014, f + 2.34, o), at(x + .014, f + 2.34, o), at(x + .014, f + 3.3, o), at(x - .014, f + 3.3, o), "#e3e3d6"); }
      slab(K, [[-.4, e(-.4) + .12, .35], [W + .4, e(W + .4) + .12, .35], [W + .4, e(W + .4) + .12, -BACK - .35], [-.4, e(-.4) + .12, -BACK - .35]], .11, "#dde0df", "#b9b6a6", "#77726a"); }); };

  // the long bed: a kerb round it, mulch, strappy plants, a low rail along the side by the crossing, and a tree with several trunks
  const bed = K => K.use(CB, () => K.raise(0, () => { const { at, G, up4, q4, box, tuft, bush, rnd } = K, L = CB.len, r = (x, d) => reach(L, x, d), out = oval(L), inn = oval(L, .15), V = ([x, o], h) => at(x, G(x, o) + h, o); K.pave(.16, L - .16, x => -r(x, .13), x => r(x, .13), .1, MULCH, 1.1, 4);
    out.forEach((a, i) => { const j = (i + 1) % out.length, b = out[j]; up4(V(a, .16), V(b, .16), V(inn[j], .16), V(inn[i], .16), "#c6c1b5"); q4(V(a, -.3), V(b, -.3), V(b, .16), V(a, .16), "#aaa59a"); q4(V(inn[i], .05), V(inn[j], .05), V(inn[j], .16), V(inn[i], .16), "#aaa59a"); });
    for (let i = 0; i < 14; i++) { const x = 1 + (i * 1.83 + rnd()) % (L - 2), o = (rnd() - .5) * 1.5 * r(x, .3); i % 4 ? tuft(x, o, .8 + rnd() * .35, 11) : bush(x, o, .5, .75, PALE); }
    for (let i = 0; i < 6; i++) { const x = 1.3 + i * 1.6, o = r(x, .3), y = G(x, o); box(x - .04, x + .04, y, y + .62, o - .04, o + .04, STEEL, "u"); if (i < 5) { const x1 = x + 1.6, o1 = r(x1, .3); K.rod(x, y + .54, o, x1, G(x1, o1) + .54, o1, .05, STEEL); } } K.spread(2.4, .5, 7.8, 7.4, LEAF, { flat: .6, r: .17, fork: .7 }); }));

  // the rest: lamps and seats, the pole, the stone on the lawn, the drinking tap, and what's planted
  const things = K => K.use(WORLD, () => K.raise(0, () => { const { at, G, box, bar, q4 } = K; for (const [x, z] of LAMPS) K.lamp(x, z);
    { const [x, z] = POLE, y = G(x, z); bar([x, y - .2, z], [x, y + 5.9, z], .075, .05, 6, STEEL); box(x - .13, x + .13, y - .02, y + .05, z - .13, z + .13, STEEL, "u"); }
    { const [x, z] = STONE, y = G(x, z); K.lump(x, y + .22, z, .5, .46, .5, 8, 3, STONES, .1, -.7); const S = line([x, z], [x - .8, z - .6]), F = line(on(S, -.22, .5), on(S, .22, .5)); K.use(F, () => { K.box(0, F.len, y + .14, y + .46, -.2, 0, "#5b4a34"); K.pic(.02, F.len - .02, y + .16, y + .44, .014, kit.paint(.4, .28, (q, w, h) => { q.R(0, w, 0, h, "#7a6343"); for (const [a, l] of [[.22, .5], [.165, .8], [.12, .7], [.075, .76]]) q.R(w / 2 - w * l / 2, w / 2 + w * l / 2, a, a + .016, "#d9c79c"); }, 160)); }); }
    { const x = -179.3, z = -292.5, y = G(x, z); box(x - .11, x + .11, y - .1, y + .88, z - .11, z + .11, "#8f9a9c", "u"); box(x - .2, x + .2, y + .88, y + .95, z - .2, z + .2, "#b8c0c1"); bar([x + .1, y + .95, z], [x + .1, y + 1.06, z], .02, .02, 5, "#c9d0d1"); }
    for (const [x, z, h, w, big] of TREES) big ? K.spread(x, z, h, w, LEAF, { flat: .6, r: .17, fork: .8 }) : K.tree(x, z, h, w, { leaf: PALE, balls: 7, r: .11, fork: .36 }); for (const [x, z] of [TREES[2], TREES[3]]) K.pave(x - .7, x + .7, () => z - .7, () => z + .7, .03, MULCH, 1.4, 1);
    // by the post office: two clumps of palms and some shrubs in the grass
    K.canes(-202.6, -299.2, 4.4, 3); K.canes(-201.8, -304.3, 3.8, 3); for (const [x, z, r, h] of [[-205.6, -298.2, .8, 1.1], [-206.8, -299.3, .7, .9], [-200.2, -305.4, .7, 1], [-203.4, -305.2, .8, 1.2], [-216.4, -301.6, .7, 1], [-211, -297.4, .7, .9], [-218.9, -303.4, .8, 1.1]]) K.bush(x, z, r, h, LEAF); }));
  const seats = K => K.raise(0, () => { K.use(CB, () => K.seat(2.6, -2.15, -1)); K.use(line([-183.9, -290], [-182.1, -291.2]), () => K.seat(1.08, 0, -1)); });

  const draw = () => { level(); const K = kit.kit(m); K.piece(() => { stage(K); toilets(K); bed(K); things(K); seats(K); }); H?.remove?.(); H = m.addParts(K.out); seen = probe(); };
  draw();
  const roomAt = [[0, 0], [ROOM, 0], [ROOM, -BACK], [0, -BACK]], under = ring(TN, [[-.4, .35], [TN.len + .4, .35], [TN.len + .4, -BACK - .35], [-.4, -BACK - .35]]);
  return { floor: (x, z, y) => x > -200.5 && x < -182 && z > -306 && z < -293 ? inside(FLOOR, x, z) ? Math.max(y, top) : inside(OVAL, x, z) ? y + .11 : y : y,
    // (how high the roof is over a place, so the view behind you stays under it)
    lid: (x, z) => x < -186 && x > -201 && z < -280 && z > -306 ? inside(FLOOR, x, z) ? top + 3.05 : inside(under, x, z) ? g(...on(TN, 4.6, -BACK / 2)) + 3.2 : null : null,
    walls: C => { C.polygon(ring(TN, roomAt)); for (const o of [-.06, -BACK / 2, -BACK + .06]) C.polygon(ring(TN, [[TN.len - .18, o - .07], [TN.len - .04, o - .07], [TN.len - .04, o + .07], [TN.len - .18, o + .07]]));
      const box = (F, x, o, r, tree) => C.polygon(Object.assign(ring(F, [[x - r, o - r], [x + r, o - r], [x + r, o + r], [x - r, o + r]]), { tree })); for (const x of [.4, ST.len - .4]) for (const o of [-.15, -DEEP + .15]) box(ST, x, o, .1); C.polygon(ring(ST, [[ST.len / 2 - .27, -DEEP / 2 - .1], [ST.len / 2 + .27, -DEEP / 2 - .1], [ST.len / 2 + .27, -DEEP / 2 + .1], [ST.len / 2 - .27, -DEEP / 2 + .1]])); C.polygon(ring(ST, [[-.4, -DEEP - 1.75], [ST.len + .5, -DEEP - 1.75], [ST.len + .5, -DEEP - .85], [-.4, -DEEP - .85]]));
      box(CB, 2.4, .5, .3); for (const [x, z] of TREES) box(WORLD, x, z, .16, true); for (const [x, z] of [...LAMPS, POLE]) box(WORLD, x, z, .16); box(WORLD, ...STONE, .42); box(WORLD, -179.3, -292.5, .16); for (const [F, x, o] of [[CB, 2.6, -2.15], [line([-183.9, -290], [-182.1, -291.2]), 1.08, 0]]) C.polygon(ring(F, [[x - .95, o - .3], [x + .95, o - .3], [x + .95, o + .3], [x - .95, o + .3]])); },
    swapped: () => { if (probe().some((y, i) => Math.abs(y - seen[i]) > .02)) draw(); }, remove: () => { H?.remove?.(); H = null; } };
}
