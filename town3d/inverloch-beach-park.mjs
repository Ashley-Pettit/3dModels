// The beach end of the car park between the Bowls Club and the South Gippsland Yacht Club, 22 The Esplanade: the sandy gravel past the last bays, the black posts and logs, the old
// tea-tree with the bin under it, the scrub along the bank, the warning about the water, the rail fence, and the gap you go through to it. From three photos Rod took on 24 December
// 2026 (they aren't in here). Two were taken along the painted line between the two rows of bays, which says where they were taken from and which way they faced; the third is close up,
// and its bin, post and sign were matched with theirs.
//
// The asphalt and its bays are the car park's own (tools/inverloch/lots.py).
//
// u: metres south along the car park from its north-west corner, v: metres east across it, as in lots.py.
import { clear, inside, four, line } from "./inverloch-kit.mjs?v=12";

export const at = (u, v) => [126 + .1801 * u + .9836 * v, -169.8 + .9836 * u - .1801 * v];
const P = (...q) => q.map(p => at(...p));
export const EDGE = 45, POSTS = [28.3, 29.7, 31.1, 15.3, 12.1, 9.8, 4.9, .2], GAP = [15.6, 17.2], FENCE = [[54, 20.4], [53.8, 14.4]], TREE = [52.4, 21.6];
const STRIP = P([44.9, -1.6], [44.9, 37.2], [47.4, 37], [49.4, 34.4], [49.5, 33], [49.5, 27.5], [49.62, 17.2], [49.62, 15.6], [49.45, 0], [48.6, -1.8]);
export const gone = () => false, noPeople = (x, z) => inside(P([49.6, -2.5], [49.6, 31.6], [56, 31], [56, -2.5]), x, z);
export const clearings = clear(P([44.9, -2.4], [44.9, 32], [55.4, 32], [55.4, -2.4])).map(c => ({ ...c, roads: true }));  // (the lane OpenStreetMap has along that end goes too)

const ART = {
  water: [1.45, .6, 80, (g, w, h, { box, text }) => { for (const y of [0, .52]) { box("#454636", 0, h * y, w, h * .48); box("#55563f", 0, h * y, w, h * .05); } text("WARNING  DEEP WATER", w * .5, h * .25, h * .26, w * .88, "#b7a03a"); text("STRONG CURRENTS", w * .5, h * .77, h * .26, w * .72, "#b7a03a"); }],
  beach: [.62, 1.2, 70, (g, w, h, { box, text }) => { box("#c3c6c4", 0, 0, w, h); box("#b7506a", w * .06, h * .04, w * .88, h * .12); box("#2f5fa0", w * .06, h * .46, w * .88, h * .2); text("INVERLOCH", w / 2, h * .1, h * .06, w * .7, "#dcd6d6"); for (const x of [.3, .7]) { g.save(); g.translate(w * x, h * .3); g.rotate(Math.PI / 4); box("#c9a52c", -w * .1, -w * .1, w * .2, w * .2); g.restore(); box("#2b2c2c", w * (x - .02), h * .27, w * .04, h * .06); } for (const [x, c] of [[.3, "#a8343a"], [.7, "#2f7f4a"]]) { g.strokeStyle = c; g.lineWidth = w * .035; g.beginPath(); g.arc(w * x, h * .77, w * .11, 0, 6.3); g.stroke(); box("#2b2c2c", w * (x - .05), h * .765, w * .1, h * .02); } for (let i = 0; i < 6; i++) { g.fillStyle = "#a8343a"; g.beginPath(); g.arc(w * (.15 + i * .14), h * .93, w * .045, 0, 6.3); g.fill(); } }],
  n30: [.22, .16, 90, (g, w, h, { box, text }) => { box("#2f5fa0", 0, 0, w, h); text("30", w / 2, h * .55, h * .8, w * .8, "#d2d6da"); }],
  landfill: [.36, .5, 80, (g, w, h, { box, text }) => { box("#1f2422", 0, 0, w, h * .22); text("Landfill", w / 2, h * .12, h * .15, w * .84, "#d2d2cc"); box("#c0472a", 0, h * .22, w, h * .78); box("#23201e", w * .3, h * .42, w * .4, h * .42); box("#23201e", w * .24, h * .34, w * .52, h * .06); }],
  parking: [.34, .5, 80, (g, w, h, { box, text }) => { box("#c4c8c4", 0, 0, w, h); text("P", w / 2, h * .32, h * .46, w * .8, "#2f6a4a"); text("6am-10pm", w / 2, h * .74, h * .14, w * .84, "#2f6a4a"); }],
  slip: [.62, .62, 70, (g, w, h, { text }) => { g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.fillStyle = "#24241f"; g.fillRect(-w * .35, -h * .35, w * .7, h * .7); g.fillStyle = "#c79a24"; g.fillRect(-w * .325, -h * .325, w * .65, h * .65); g.rotate(-Math.PI / 4); text("!", 0, h * .02, h * .5, w * .3, "#24241f", { weight: 900 }); }, true],
  notes: [.75, .5, 70, (g, w, h, { box }) => { box("#c1c4c2", 0, 0, w, h); for (let i = 0; i < 4; i++) box("#7f8583", w * .1, h * (.2 + i * .18), w * (.5 + (i % 2) * .26), h * .06); }],
};
export const art = Object.fromEntries(Object.entries(ART).map(([n, a]) => [n, [a[0], a[1], a[2], a[3], a[4] || false, 1]]));   // (on the second picture: the first is full)

export function build(K) {
  const { rgb, ground, small, solid } = K, land = (u, v) => ground(...at(u, v)), X = (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; }, E = [.9836, -.1801], S = [.1801, .9836], STEEL = 0x8f979a, WOOD = 0x857d70;
  // facing up the car park: a sign's left end is the one to the east
  const sign = (u, v, w, name, h0, h1, top, r = .03) => { const g = land(u, v), F = K.on(at(u, v + w / 2), at(u, v - w / 2), g), [x, z] = at(u, v); K.pole(x, z, g - .2, g + top, r, STEEL); F.box(0, w, r + .005, r + .025, h0, h1, 0x8b9290); F.pic(name, 0, w, h0, h1, r + .045); K.post(x, z, .07); return F; };
  K.lay("sand", STRIP); K.lay("sand", P([49.65, 15.7], [49.65, 17.1], [51.4, 16.9], [53.5, 16.3], [53.6, 13.6], [55.2, 12.6], [54.6, 11.6], [52.9, 12.8], [52.6, 15.4], [51.2, 15.8]));
  // the logs along the edge of the bank, with the gap to go through; a low kerb of concrete isn't there, so the asphalt just stops
  for (const [a, b] of [[27.4, 22.6], [22.3, 17.4], [14.6, 9.9], [9.6, 4.8], [4.5, -.4]]) { const p = X(49.75, a, land(49.75, a) + .1), q = X(49.75, b, land(49.75, b) + .1), n = 6, R = (c, i) => { const t = i / n * 6.2832; return [c[0] + S[0] * Math.cos(t) * .13, c[1] + Math.sin(t) * .13, c[2] + S[1] * Math.cos(t) * .13]; }; for (let i = 0; i < n; i++) { K.quad(solid, R(p, i), R(q, i), R(q, i + 1), R(p, i + 1), rgb(WOOD, .8 + (i % 3) * .1)); K.tri(solid, R(p, i + 1), R(p, i), p, rgb(0x6f675b)); K.tri(solid, R(q, i), R(q, i + 1), q, rgb(0x6f675b)); } K.wallIn(P([49.62, a], [49.62, b], [49.88, b], [49.88, a])); }
  for (const v of POSTS) { const u = 49.2, g = land(u, v), F = K.on(at(u, v + .1), at(u, v - .1), g); K.bollard(...at(u, v), 1.05, .075, 0x2c2e30); F.flat(0xc0502a, .055, .145, .86, .95, .085); }
  // the old tea-tree leaning out over the bank, dark and wider than it's high
  { const [u, v] = TREE, [x, z] = at(u, v), g = ground(x, z), L = [0x3f4d2e, 0x4a5a35, 0x364327]; for (const [a, b, h, r] of [[-.4, .9, 2.4, .2], [.1, -1.6, 2.3, .18], [.3, 2.3, 2, .16], [-.6, -.4, 2.9, .15], [.6, -.9, 2.6, .12]]) { const p = [x, g - .2, z], k = X(u + a * .9 - .2, v + b * .18 + (b > 0 ? .3 : -.3), g + 1.05), q = X(u + a, v + b, g + h); K.limb(p, k, r, r * .8, 0x4b4238); K.limb(k, q, r * .8, r * .4, 0x4b4238); } for (const [a, b, h, r, t] of [[0, .2, 4.4, 2.3, 1.45], [-.3, 2.2, 3.7, 1.8, 1.25], [.2, -2, 3.8, 1.9, 1.3], [1, .9, 3.4, 1.6, 1.1], [-1.1, -.5, 3.4, 1.6, 1.05], [-.2, 3.4, 2.7, 1.2, .95], [.1, -3.2, 2.8, 1.2, 1], [-.9, 1.6, 2.9, 1.1, .7]]) K.leaves(...X(u + a, v + b, g + h), r, t, L[Math.abs(Math.round(b)) % 3], { sprays: small ? 3 : 9, rough: .22 }); K.post(x, z, .5); }
  // scrub along the bank west of the gap, highest in the middle, with a thin little tree standing out of it by the sign; grass under the big tree
  { const n = small ? 9 : 16; for (let i = 0; i < n; i++) { const v = 13.4 - i * 14.2 / (n - 1), u = 51.2 + (i % 2) * 1.5, k = Math.sin((i + 1) / (n + 1) * 3.1), h = 1.1 + k * .9, [x, z] = at(u, v); K.leaves(x, ground(x, z) + h * .75, z, 1.25 + k * .35, h, [0x4b5d33, 0x415230, 0x566a39][i % 3], { sprays: small ? 2 : 6, rough: .2 }); } K.tree(...at(51.3, 12.9), 3.7, .85, { bark: 0x6d6355, leaf: [0x55673a, 0x4b5b34], trunks: 2, clumps: 6, r: .05, from: .5, sprays: small ? 2 : 4 }); K.wallIn(P([50.4, 14], [50.4, -1.4], [53.6, -1.4], [53.6, 11.4], [52.2, 14]));
    const G = [0x8a8a4c, 0x9a9258, 0x6f7f42]; for (const [i, [u, v]] of [[50.3, 18.2], [50.6, 19.8], [51.4, 17.9], [50.2, 21.4], [51, 23], [50.4, 24.8], [52.2, 25], [51.6, 26.6], [53.2, 23.6], [50.5, 14.3], [52.8, 19.6], [50.2, 20.4], [51.6, 19.2], [50.9, 22], [51.3, 24.2], [50.2, 26], [51.8, 21]].entries()) if (!small || i % 2) K.tussock(...at(u, v), .5, .55, [G[i % 3]]); }
  // the bin, the warning about the water on its two posts, and the rail fence behind it
  { const [x, z] = at(50.15, 18.9), F = K.on(at(49.8, 19.08), at(49.8, 18.72), ground(x, z)); K.wheelie(x, z, Math.atan2(E[1], E[0]), 0xb23a35, 0x2b4034); F.pic("landfill", 0, F.L, .3, .8, .06); K.wallIn(P([49.8, 19.2], [49.8, 18.6], [50.5, 18.6], [50.5, 19.2])); }
  { const u = 52.4, g = land(u, 18), F = K.on(at(u, 18.75), at(u, 17.3), g); F.pic("water", 0, F.L, .42, 1.02, .05); F.box(0, F.L, -.01, .035, .42, 1.02, 0x3c3d30); for (const s of [.2, F.L - .2]) F.box(s - .07, s + .07, -.15, -.015, -.3, 1.08, 0x4a4a3c); K.wallIn(four(F, 0, F.L, -.15, .05)); }
  { const [a, b] = FENCE, F = K.on(at(...a), at(...b), 0), n = 4, y = s => ground(...F.at(s)), W = 0x8d887c; for (let i = 0; i < n; i++) { const s = F.L * i / (n - 1); K.box(F.at(s), F.u, .12, 1.4, .1, y(s) - .25, 0x7d786d); } for (const h of [.4, .7, 1]) { const p = F.X(-.15, .07, y(0) + h), q = F.X(F.L + .15, .07, y(F.L) + h); K.beam(p, q, .02, W, 1, .06); } K.wallIn(four(F, -.15, F.L + .15, -.06, .1)); }
  // the signs: what you can and can't do on the beach, and the ones at the far end
  { const F = sign(50.3, 14.55, .62, "beach", 1.2, 2.4, 2.44, .045); F.pic("n30", .2, .42, 1, 1.16, .06); } sign(49.6, 32, .34, "parking", 2, 2.5, 2.55); sign(49.7, 27.4, .34, "parking", 2, 2.5, 2.55); { const F = sign(50.2, 26.6, .75, "notes", 1.5, 2, 3.4); F.pic("slip", .065, .685, 2.75, 3.37, .06); }
}
