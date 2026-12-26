// The public toilets on The Esplanade opposite Cuttriss Street, on their timber deck with the ramp, and the Anderson Inlet Angling Club behind them, with the path between and the scrub along
// it. From ten photos Rod took on 26 December 2026 (none of them is in here). Where they stand and how big they are is the town's own outline of each. The heights are off the photos, by the
// doors, good to 10 or 15 cm.
//
// Guesses: the club's sides away from the path, which no photo shows, and the higher part at its east end, seen from a long way off. The path past the toilets is where the photos have it, right
// beside the deck; the town's own runs 5 m closer to the beach and stays, so there are the two, with the scrub between. The lettering's plain, drawn for this.
//
// The town's own places: metres, x to the east and z to the south.
import { clear, inside, four, line } from "./inverloch-kit.mjs?v=12";

// the toilets, from the front's west end (the doors face south), and the deck: along the front, then the ramp's two runs down the west side
export const LOO = [[959.7, -281.3], [969.4, -281.1], [969.5, -286.4], [959.9, -286.7]], UP = .45;
export const DECK = [[958.35, -281.25], [969.4, -281.02], [969.4, -279.6], [958.35, -279.8]], RAMP = [[956.9, 958.05], [958.35, 959.5], -286, -281.26, -279.8];
// the club, from the south-west corner of its roof
export const CLUB = [[989.7, -274.8], [1016, -268.7], [1018.5, -279.3], [992.2, -285.4]];
export const PATH = [[[955.2, -293.2], [955, -284], [954.7, -278.3], [953.6, -272.6]], [[954.4, -278], [970.4, -277.9], [974.2, -274.6], [976.9, -268.9]]];
const MID = [[964.6, -283.9], [1004.1, -277.05]], near = (x, z, [a, b]) => Math.hypot(x - a, z - b) < 2;
export const gone = (x, z) => MID.some(p => near(x, z, p));
export const noPeople = (x, z) => inside(LOO, x, z) || inside(CLUB, x, z) || x > 956.8 && x < 969.5 && z > -286.8 && z < -279.5;
export const clearings = [...clear([[953.95, -293.2], [972, -293.2], [972, -276.6], [953.95, -276.6]], MID[0]), ...clear([[954.1, -276.6], [979.5, -276.6], [979.5, -269.4], [966, -271.3], [954.1, -273.2]]), ...clear([[977, -283.8], [990.2, -288], [1021, -281.4], [1018, -266.6], [987, -273], [977, -275.4]], MID[1])];

const RED = "#a3272c";
export const art = {
  toilets: [.5, .62, 70, (g, w, h, { box, text }) => { box("#1f66a0", 0, 0, w, h); g.fillStyle = "#cfd3d6"; for (const [x, s] of [[.24, 0], [.5, 1]]) { g.beginPath(); g.arc(w * x, h * .19, h * .065, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(w * (x - (s ? .035 : .09)), h * .29); g.lineTo(w * (x + (s ? .035 : .09)), h * .29); g.lineTo(w * (x + (s ? .11 : .05)), h * .6); g.lineTo(w * (x - (s ? .11 : .05)), h * .6); g.fill(); } g.strokeStyle = "#cfd3d6"; g.lineWidth = 2; g.beginPath(); g.arc(w * .76, h * .48, h * .11, 0, 6.3); g.stroke(); g.beginPath(); g.arc(w * .75, h * .19, h * .055, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(w * .75, h * .24); g.lineTo(w * .76, h * .4); g.lineTo(w * .88, h * .42); g.stroke(); text("Toilets", w / 2, h * .82, h * .18, w * .8, "#cfd3d6"); }, false, 1],
  strip: [2.6, .24, 56, (g, w, h, { box, text }) => { box(RED, 0, 0, w, h); text("ANDERSON INLET ANGLING CLUB", w / 2, h * .54, h * .62, w * .92, "#d9d5cc"); }, false, 1],
  club: [1.9, .8, 56, (g, w, h, { box, text }) => { box("#cfd0cc", 0, 0, w, h); text("ANDERSON INLET", w / 2, h * .32, h * .3, w * .88, RED, { face: "Georgia, serif" }); text("ANGLING CLUB", w / 2, h * .7, h * .3, w * .82, RED, { face: "Georgia, serif" }); }, false, 1],
};

export function build(K) {
  const { rgb, ground, small, solid } = K, BOARD = 0x9a9996, TRIM = 0xd3d5d3, BLUE = 0x7f9bb0, DECKING = 0x5a3b33, RAIL = 0x4d302b, WOOD = 0x877d70, STEEL = 0x9da2a5, E = [1, 0], lo = -.9, full = (F, y1, y0 = lo) => [[0, y0], [F.L, y0], [F.L, y1], [0, y1]];

  // ==== the ground: the path up from the crossing, the one beside the deck, sand along its edge, the bark behind, the slab with the table
  K.lay("sand", [[953.9, -279.4], [959.75, -279.4], [959.75, -281.1], [969.4, -280.95], [969.4, -279.35], [971.6, -279.35], [975.6, -275.7], [978.4, -269.5], [975.4, -269.1], [969.8, -276.2], [956.5, -276.2], [955.6, -272.7], [952.2, -272.7]]); K.lay("sand", [[953.95, -287.3], [959.75, -287.3], [959.75, -279.4], [953.95, -279.4]]); K.lay("bark", [[958.6, -292], [971.6, -292], [971.6, -286.5], [958.6, -286.8]]); K.lay("sand", [[969.55, -286.4], [972.6, -286.4], [972.6, -279.2], [969.55, -279.2]]);
  K.strip("concrete", PATH[0], 2.1); K.strip("concrete", PATH[1], 2.5); K.lay("concrete", [[981.2, -281.6], [983.8, -279], [981.2, -276.4], [978.6, -279]]);
  { const [x, z] = [955.15, -278]; for (const [a, b, c, d] of [[-.3, .3, -.3, .3], [.36, 1.7, -.15, .15], [-.15, .15, -1.7, -.36]]) K.mark([[x + a, z + c], [x + b, z + c], [x + b, z + d], [x + a, z + d]], 0, 0xb9b4a4, .015); K.mark([[954.2, -292.8], [956.2, -292.8], [956.2, -292.1], [954.2, -292.1]], 0, 0xb9b8b2, .015); }

  // ==== the toilets: grey boards, five doorways' worth of front to the south under the high side of the roof, a blue edge to it
  const G = Math.max(...LOO.map(p => ground(...p)), ...DECK.map(p => ground(...p))) + UP, S = 3.1, N = 2.3, [a, b, c, d] = LOO;
  { const F = K.on(a, b, G), R = K.on(b, c, G), B = K.on(c, d, G), L = K.on(d, a, G), door = (p, w = .92) => ({ at: [p, p + w, .03, 2.05], d: .05, door: 0xc9ccca, frame: TRIM }), win = (p, w, y0 = 1.45, y1 = 2) => ({ at: [p, p + w, y0, y1], d: .04, jamb: TRIM, glass: { bar: TRIM, w: .07, hex: 0x3f5a60, low: 0x2a3336 } });
    const opens = [win(.35, .62), door(1.2), win(2.62, .72), door(3.8), { at: [5.1, 6.35, .03, 2.3], d: 1, jamb: 0x8d8983, gap: 0x7b7772 }, door(6.72), win(8.25, 1.12)]; const H4 = q => [[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]], DOOR = [5.6, 6.45, -.2, 1.9];
    // the walls: smooth boards with a groove between each two
    const boards = (F, ring, y, holes = []) => { F.skin("plain", BOARD, ring, holes.map(H4)); const n = Math.round(F.L / (small ? .6 : .2)); for (let i = 1; i < n; i++) { const u = F.L * i / n; let y0 = -.5; for (const q of holes.filter(q => u > q[0] - .09 && u < q[1] + .09).sort((p, q) => p[2] - q[2])) { if (q[2] - .02 > y0) F.flat(0x74716d, u - .007, u + .007, y0, q[2] - .02, .01); y0 = q[3] + .09; } F.flat(0x74716d, u - .007, u + .007, y0, y(u), .01); } }; boards(F, full(F, S), () => S - .02, opens.map(q => q.at));
    // (each opening's sides and what's in it)
    for (const q of opens) { const [u0, u1, y0, y1] = q.at, H = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]; F.jamb(H, q.d, q.jamb ?? TRIM); if (q.door) { F.flat(q.door, u0, u1, y0, y1, -q.d); F.box(u1 - .16, u1 - .1, -q.d - .01, -q.d + .045, y0 + .85, y0 + 1.15, 0x4a4d4f); } else if (q.gap) F.flat(q.gap, u0, u1, y0, y1, -q.d); else F.glass(H, { d: q.d, ...q.glass }); for (const p of [[u0 - .07, u0, y0, y1 + .07], [u1, u1 + .07, y0, y1 + .07], [u0, u1, y1, y1 + .07]]) if (!q.gap) F.box(p[0], p[1], 0, .025, p[2], p[3], TRIM); }
    F.box(5.13, 6.32, -.97, -.5, .8, .88, 0x3a3c3d); F.box(5.14, 6.31, -.96, -.53, .03, .8, 0xb9bbb7); for (const u of [.35, 2.6, 8]) F.box(u, u + .75, 0, .12, 2.3, 2.43, 0xb9a866); for (const u of [1.55, 4.12, 7.05]) F.flat(0x1f66a0, u, u + .2, 1.4, 1.62, -.03);
    boards(R, [[0, lo], [R.L, lo], [R.L, N], [0, S]], u => S + (N - S) * u / R.L - .02); boards(L, [[0, lo], [L.L, lo], [L.L, S], [0, N]], u => N + (S - N) * u / L.L - .02); L.pic("toilets", 2.55, 3.05, 1.2, 1.82, .03);
    const y = -.2; boards(B, full(B, N), () => N - .02, [DOOR]); B.jamb([[5.6, y], [6.45, y], [6.45, 1.9], [5.6, 1.9]], .05, TRIM); B.flat(0xc9ccca, 5.6, 6.45, y, 1.9, -.05); B.box(3.2, 3.75, 0, .22, .6, 1.25, 0x8a8f91); for (const u of [1.1, 8.6]) { B.box(u, u + 1, 0, .04, 1.25, 1.85, TRIM); B.flat(0x2f3a3e, u + .09, u + .91, 1.34, 1.76, .05); } { const [x, z] = B.at(6.02, .5); K.box([x, z], [-1, 0], 1.5, .14, .9, G - .4, RAIL); }
    // (the roof, falling to the north)
    const O = (F0, u, o, h) => F0.X(u, o, h); K.plate([O(F, -.22, .3, S + .19), O(F, F.L + .22, .3, S + .19), O(F, F.L + .3, -5.65, N + .1), O(F, -.05, -5.65, N + .1)], 0xb4bcbf, { eave: F.u, t: .2, edge: BLUE, under: 0xa5a8a6 }); K.wallIn(LOO); }

  // ==== the deck and its ramp: boards, slats down the outside, posts and rails
  { const [r0, r1, zn, zs, ze] = RAMP, g = ground(958, -283), top = G - .02, half = g + .22, boards = (P, k = 1) => { K.quad(solid, ...P, rgb(DECKING, k)); }, slope = (x0, x1, za, zb, ya, yb) => { const n = small ? 3 : 8; for (let i = 0; i < n; i++) { const p = za + (zb - za) * i / n, q = za + (zb - za) * (i + 1) / n, y0 = ya + (yb - ya) * i / n, y1 = ya + (yb - ya) * (i + 1) / n; boards([[x0, y0, p], [x1, y0, p], [x1, y1, q], [x0, y1, q]], i % 2 ? .94 : 1.04); } { const p = Math.min(za, zb) - .05, q = Math.max(za, zb) + .05; K.floor([[x0, p], [x1, p], [x1, q], [x0, q]], (x, z) => ya + (yb - ya) * Math.max(0, Math.min(1, (z - za) / (zb - za)))); } };
    const n = small ? 4 : 14, w = DECK[1][0] - DECK[0][0]; for (let i = 0; i < n; i++) { const P = k => { const t = k / n; return [DECK[0][0] + w * t, DECK[0][1] + (DECK[1][1] - DECK[0][1]) * t, DECK[3][1] + (DECK[2][1] - DECK[3][1]) * t]; }, p = P(i), q = P(i + 1); boards([[p[0], top, p[2]], [q[0], top, q[2]], [q[0], top, q[1]], [p[0], top, p[1]]], i % 2 ? .93 : 1.04); } K.floor(DECK, top);
    slope(r0[0], r0[1], ze, zn, g + .03, half); slope(r0[0], r1[1], zn, zn - 1.2, half, half); slope(r1[0], r1[1], zn, zs, half, top);
    // the rails, each from post to post: where, how high the boards are at each end, whether there are slats under it
    const rail = (p, q, ya, yb, slats, wallToo = true) => { const F = line(p, q), m = Math.max(1, Math.round(F.L / 1.5)); for (let i = 0; i <= m; i++) { const [x, z] = F.at(F.L * i / m), y = ya + (yb - ya) * i / m; K.box([x, z], F.u, .1, y + 1 - g + .15, .1, g - .15, RAIL); } const Q = (u, h) => { const [x, z] = F.at(u); return [x, ya + (yb - ya) * u / F.L + h, z]; }; K.beam(Q(-.05, 1.02), Q(F.L + .05, 1.02), .05, RAIL, 1.1, .025); if (slats) { const f = Q(0, 0), e = Q(F.L, 0), o = .07; for (let h = -.02; h > -.5; h -= .13) { const A = Q(0, h), B = Q(F.L, h); if (Math.max(A[1], B[1]) < g + .06) break; const s = P => [P[0] + F.n[0] * o, Math.max(g - .1, P[1]), P[2] + F.n[1] * o], dn = P => [P[0], Math.max(g - .1, P[1] - .1), P[2]]; const u = s(A), v = s(B); K.quad(solid, dn(u), dn(v), v, u, rgb(RAIL, .95)); } } if (wallToo) K.wallIn(four(F, 0, F.L, -.06, .06)); };
    rail([969.3, -279.55], [967.9, -279.58], top, top, true); rail([966.5, -279.6], [958.3, -279.75], top, top, true); rail([958.2, -279.75], [958.2, zn], top, half, false); rail([956.85, zn - 1.25], [956.85, ze], half, g + .03, true); rail([959.55, zn - 1.25], [956.85, zn - 1.25], half, half, true);
    if (!small) for (const [x, ya, yb] of [[957.05, g + .03, half], [957.95, g + .03, half]]) K.beam([x, ya + .88, ze + .1], [x, yb + .88, zn], .02, STEEL); }

  // ==== round them: the shower and its bowl, a seat, the round posts by the car park
  { const [x, z] = [970.15, -280.35], y = ground(x, z); K.box([x, z], [.7, .7], .16, 2.3, .1, y - .1, STEEL); K.pole(x + .05, z + .45, y, y + .22, .19, 0xc3c6c3); K.post(x, z, .16); K.box([973.5, -279.9], [.95, .3], 1.8, .4, .5, ground(973.5, -279.9) - .03, 0x55433c); K.wallIn([[972.6, -280.4], [974.4, -280.4], [974.4, -279.4], [972.6, -279.4]]); for (const zz of [-288.6, -286.9, -285.2, -283.5, -281.9]) { const p = [953.98 - (zz + 288.6) * .06, zz], g = ground(...p); K.pole(p[0], p[1], g - .2, g + 1, .1, WOOD); K.post(p[0], p[1], .12); } }

  // ==== the club: pale boards under a wide hipped roof with a verandah on posts to the west and the south, the higher part at the far end
  { const [sw, se, ne, nw] = CLUB, g = Math.max(ground(...sw), ground(...nw)) + .16, Q = line(sw, se), D = 10.88, P = (u, o) => Q.at(u, o), h = (p, q) => K.on(P(...p), P(...q), g), X = (u, o, y) => { const [x, z] = P(u, o); return [x, g + y, z]; }, W = 0xaeb6bd, ROOF = 0x9aa5ab, POST = 0x43464c, e = 2.3, r = 4.3, J = 18.6, m = -D / 2, w0 = 1.75, n0 = -D + .4, L = Q.L;
    const glass = { bar: 0xc3c8ca, w: .07, cols: [.5], hex: 0x4d5a62, low: 0x272e33 }, boards = (F, y1, opens = []) => { const H = opens.map(q => [[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]]); F.skin("rib", W, full(F, y1), H, { across: true }); opens.forEach((q, i) => { F.jamb(H[i], .07, 0xc3c8ca); if (q[4]) { F.flat(q[4], q[0], q[1], q[2], q[3], -.07); F.box(q[1] - .15, q[1] - .1, -.08, -.02, q[2] + .9, q[2] + 1.05, STEEL); } else F.glass(H[i], { d: .07, ...glass }); }); };
    boards(h([w0, n0], [w0, -w0]), 2.42, [[4.1, 5.05, .02, 2.05, 0x35383d], [1.9, 2.7, 1.1, 1.75]]); boards(h([w0, -w0], [J, -w0]), 2.42, [[1.6, 3.4, .9, 2], [5, 6.8, .9, 2], [8.6, 9.5, .02, 2.05, 0x35383d], [11, 12.8, .9, 2]]); boards(h([J, n0], [w0, n0]), 2.36, [[3, 4.4, 1, 1.9], [9, 10.4, 1, 1.9]]);
    { const F = h([w0, n0], [w0, -w0]), V = K.on(P(.03, -6.75), P(.03, -4.1), g); V.pic("strip", .02, 2.62, 1.98, 2.21, .1); V.box(0, 2.64, .05, .08, 1.97, 2.22, 0x7c2226); }
    // (the slab under the verandah, the roof's three sides, the posts)
    K.slab([P(.25, -.25), P(J - .03, -.25), P(J - .03, -w0 + .02), P(w0 - .02, -w0 + .02), P(w0 - .02, n0), P(.25, n0)], g - .9, g, 0x9f9c94, 0x8a877f, 0x8a877f); K.floor([P(.25, -.25), P(J, -.25), P(J, -w0), P(w0, -w0), P(w0, n0), P(.25, n0)], g);
    const o = { t: .1, edge: 0x8a959b, under: 0xb9bcba }, hip = 5.45; K.plate([X(0, 0, e), X(J, 0, e), X(J, m, r), X(hip, m, r)], ROOF, { ...o, eave: Q.u, skip: [1, 2, 3] }); K.plate([X(0, -D, e), X(0, 0, e), X(hip, m, r)], ROOF, { ...o, eave: Q.n, skip: [1, 2] }); K.plate([X(J, -D, e), X(0, -D, e), X(hip, m, r), X(J, m, r)], ROOF, { ...o, eave: Q.u, skip: [1, 2, 3] });
    for (const p of [[J, m, hip, m], [hip, m, 0, 0], [hip, m, 0, -D]]) { const A = X(p[0], p[1], p[2] === hip ? r : r), B = X(p[2], p[3], p[2] === hip ? r : e); K.beam([A[0], A[1] + .01, A[2]], [B[0], B[1] + .01, B[2]], .06, 0x8a959b, 1, .03); }
    for (const [u, v] of [[.35, -.35], [.35, -3.7], [.35, -7.1], [.35, -10.35], ...[3.7, 7, 10.3, 13.6, 16.9].map(u => [u, -.35])]) { const [x, z] = P(u, v); K.box([x, z], Q.u, .11, 2.26, .11, g - .04, POST); K.post(x, z, .1); }
    // the higher part: pale gables, an eave each side
    const He = 2.95, Hr = 4.95, s = -.4, A = h([J, n0], [J, s]), B = h([J, s], [L - .25, s]), C = h([L - .25, s], [L - .25, n0]), Z = h([L - .25, n0], [J, n0]), mid = A.L / 2; A.skin("plain", 0xbfc5c8, [[0, lo], [A.L, lo], [A.L, He], [mid, Hr - .1], [0, He]]); C.skin("rib", W, [[0, lo], [C.L, lo], [C.L, He], [mid, Hr - .1], [0, He]], [], { across: true }); boards(B, He, [[1.2, 3, .9, 2.1], [4.4, 5.4, .02, 2.1, 0x35383d]]); boards(Z, He, [[2, 4.6, .02, 2.4, 0x8b9398]]);
    K.gable(A, { u0: 0, u1: A.L, o0: -(L - .25 - J), o1: 0, he0: He + .1, hr: Hr + .02, over: [.35, .25, .25], hex: ROOF, trim: 0x8a959b, t: .1, under: 0xb9bcba });
    K.wallIn([P(w0, -w0), P(J, -w0), P(J, s), P(L - .25, s), P(L - .25, n0), P(w0, n0)]);
    // the sign on its two posts at the corner
    const [q0, q1] = [[988.6, -275.1], [989.1, -273.2]], y = Math.max(ground(...q0), ground(...q1)), F = K.on(q0, q1, y); F.pic("club", .03, F.L - .03, 1.5, 2.28, .08); K.on(q1, q0, y).pic("club", .03, F.L - .03, 1.5, 2.28, .08); F.box(0, F.L, -.03, .03, 1.47, 2.31, 0xb9bbb8); for (const p of [q0, q1]) { K.box(p, F.u, .1, 2.75, .1, y - .3, POST); K.post(...p, .1); } }

  // ==== the table on its slab, the gum over the path, and the scrub: along the beach side of the path, and behind and beside the toilets
  K.picnic(981.2, -279, .75, 0x3f3a38, 1.9);
  K.tree(968.6, -274.9, 7.6, 3.4, { bark: 0x9a7f69, leaf: [0x54683c, 0x62764a, 0x4a5d36], trunks: 3, clumps: small ? 10 : 18, from: .5, fat: 1.05, r: .2, sprays: small ? 0 : 1 });
  { const HEX = [0x5a6f3c, 0x6a7d48, 0x50652f, 0x7d8858], at = [[958, -274.8, 1.1, 1.7], [960.2, -274.9, 1.3, 2.1], [962.7, -274.7, 1.2, 1.9], [965.2, -275, 1.1, 1.8], [971.4, -273.6, 1.1, 1.7], [973, -271.4, 1, 1.5], [961, -289.6, 1.3, 2], [963.6, -290.4, 1.2, 1.7], [967.8, -290, 1.4, 2.3], [970.8, -288.4, 1.3, 2.4], [971.6, -285.6, 1.2, 2.5], [972, -283, 1.1, 2.1], [975.2, -283, 1.4, 2.6], [978, -284.8, 1.5, 2.7], [981.4, -285.8, 1.5, 2.6], [985.4, -286.6, 1.3, 2.3]]; at.forEach(([x, z, r, h], i) => { if (small && i % 3 === 2) return; K.bush(x, z, r, h, HEX[i % 4], small ? 3 : 4); }); K.tree(974.6, -287, 6.4, 2.5, { bark: 0x6f6256, leaf: [0x46592f, 0x53663a, 0x3f512b], trunks: 2, clumps: small ? 9 : 14, from: .38 }); if (!small) for (const [x, z] of [[964.9, -288], [962, -287.9], [966.4, -288.3]]) K.tussock(x, z, .5, .7, [0x7c8a42, 0x8f8a4c, 0x6f8238], 22); }
}
