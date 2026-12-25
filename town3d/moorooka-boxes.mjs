// Moorooka's painted boxes: four traffic signal boxes and the electricity box outside the post office, each with its artist's name on a card (Ash, 25 December 2026, about the
// signal box outside 139 Beaudesert Road being the only artwork here: "Do"). That one's in moorooka-strip.mjs; these are the ones with a named artist on Artforce Brisbane's site.
//
// Where they stand and which way they face: two or three of Google's Street View pictures each, whose bearings cross within a few centimetres. September 2026 for the four
// signal boxes; June 2022 and October 2024 for the electricity box, as nothing newer shows it (the gardens hide it from the road).
//
// What's on them is ours, not the artists': the same subject in a simple drawing that's laid out differently (see artworks.mjs, which shows the card). Don't paint the real one here
// without its artist's yes in writing.
//
// It's one of MOO_PIECES (app.html), drawn with moorooka-strip.mjs's kit. Nothing's fetched and nothing loads later.
const from = s => `https://artforcebrisbane.com.au/artwork/${s}/`;
// a line through some points, bent smoothly
const bend = P => { const out = [], p = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < 8; k++) { const t = k / 8, f = a => .5 * (2 * p(i)[a] + (p(i + 1)[a] - p(i - 1)[a]) * t + (2 * p(i - 1)[a] - 5 * p(i)[a] + 4 * p(i + 1)[a] - p(i + 2)[a]) * t * t + (3 * p(i)[a] - p(i - 1)[a] - 3 * p(i + 1)[a] + p(i + 2)[a]) * t * t * t); out.push([f(0), f(1)]); } return [...out, P[P.length - 1]]; };
// a car, side on, l long, its wheels on y
const car = (q, x, y, l, c) => { q.R(x, x + l, y + l * .1, y + l * .3, c); q.F([[x + l * .2, y + l * .3], [x + l * .32, y + l * .5], [x + l * .68, y + l * .5], [x + l * .84, y + l * .3]], c); q.F([[x + l * .28, y + l * .31], [x + l * .36, y + l * .45], [x + l * .64, y + l * .45], [x + l * .74, y + l * .31]], "#dff1f6"); for (const k of [.24, .78]) { q.O(x + l * k, y + l * .1, l * .1, l * .1, "#22262b"); q.O(x + l * k, y + l * .1, l * .04, l * .04, "#d7dadc"); } };
// Moo and roo: a cow and a kangaroo in a green paddock under a morning sky
const paddock = (q, w, h) => { q.R(0, w, 0, h, "#bfe3ec"); q.O(w * .76, h * .84, .11, .11, "#ffe08a"); q.O(w * .2, h * .62, w * .7, h * .16, "#8fbf6a"); q.O(w * .95, h * .56, w * .6, h * .14, "#79ad58"); q.R(0, w, 0, h * .54, "#6fa24f"); q.O(w * .3, h * .1, w * .7, h * .12, "#5f9044");
  { const x = w * .3, y = h * .56; for (const d of [-.13, -.07, .08, .14]) q.R(x + d - .018, x + d + .018, y - .17, y, "#f6f3ea"); q.O(x, y + .03, .2, .11, "#f6f3ea"); q.O(x - .07, y + .07, .07, .05, "#2a2c30"); q.O(x + .08, y, .06, .055, "#2a2c30"); q.O(x + .21, y + .11, .065, .055, "#f6f3ea"); q.O(x + .255, y + .09, .032, .032, "#e9a9a4"); q.O(x + .2, y + .16, .025, .016, "#2a2c30"); q.O(x + .21, y + .125, .009, .009, "#17181a"); }
  { const x = w * .66, y = h * .08, c = "#a8764c"; q.L([[x + .05, y + .1], [x + .2, y + .03], [x + .25, y + .03]], .035, c); q.O(x, y + .18, .1, .16, c); q.O(x + .02, y + .05, .1, .05, c); q.O(x - .05, y + .4, .055, .1, c); q.L([[x - .06, y + .36], [x - .15, y + .28]], .022, c); q.O(x - .09, y + .52, .06, .04, c); q.O(x - .04, y + .59, .017, .05, c); q.O(x - .075, y + .59, .015, .05, "#8d6040"); q.O(x - .1, y + .53, .009, .009, "#17181a"); q.O(x - .01, y + .2, .055, .1, "#dcb98f"); } };
// the car yards: a road winding up between flags and palms, with cars on it
const mile = (q, w, h) => { q.R(0, w, 0, h, "#f2d9a6"); q.O(w * .5, h * .8, w * .32, w * .32, "#ef8d5b"); q.R(0, w, 0, h * .72, "#7fae7a"); const R = bend([[w * .3, 0], [w * .62, h * .2], [w * .34, h * .42], [w * .58, h * .6], [w * .5, h * .7]]); q.L(R, .26, "#4a4f57"); q.L(R, .02, "#f7f3e4"); for (const [x, y, l, c] of [[.12, .1, .3, "#c9403a"], [.5, .3, .26, "#2f6db5"], [.16, .47, .22, "#e9b22a"]]) car(q, w * x, h * y, l, c);
  for (const [x, y, s] of [[.86, .5, 1], [.14, .64, .75]]) { q.L([[w * x, h * y], [w * x + .02, h * y + .34 * s]], .022, "#7a5c40"); for (let i = 0; i < 6; i++) { const a = .25 + i * .53; q.L([[w * x + .02, h * y + .34 * s], [w * x + .02 + Math.cos(a) * .13 * s, h * y + (.34 + Math.sin(a) * .08) * s]], .02, "#2f7d4f"); } } for (let i = 0; i < 6; i++) q.F([[w * (.05 + i * .16), h * .95], [w * (.17 + i * .16), h * .95], [w * (.11 + i * .16), h * .9]], ["#c9403a", "#2f6db5", "#3fa34d"][i % 3]); };
// reading: an open book, and what comes out of it
const reading = (q, w, h) => { q.R(0, w, 0, h, "#27406b"); q.R(0, w, 0, h * .16, "#8a5a3c"); const y = h * .22, m = w / 2; q.F([[m, y], [m - .3, y + .07], [m - .3, y + .32], [m, y + .25]], "#fbf6e6"); q.F([[m, y], [m + .3, y + .07], [m + .3, y + .32], [m, y + .25]], "#efe7d0"); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) q.L([[m + s * .04, y + .06 + i * .045], [m + s * .26, y + .11 + i * .045]], .008, "#8f8a78"); q.F([[m - .32, y + .03], [m, y - .05], [m + .32, y + .03], [m + .3, y + .07], [m, y], [m - .3, y + .07]], "#c9403a");
  q.F([[m - .06, y + .26], [m + .06, y + .26], [m + .28, h * .94], [m - .28, h * .94]], "rgba(255,236,160,0.28)"); q.F([[m - .2, h * .56], [m + .2, h * .56], [m + .13, h * .51], [m - .13, h * .51]], "#e87f1f"); q.L([[m, h * .56], [m, h * .7]], .014, "#fbf6e6"); q.F([[m + .02, h * .69], [m + .02, h * .575], [m + .17, h * .575]], "#fbf6e6"); for (const [x, v, r] of [[.2, .8, .03], [.78, .86, .035], [.62, .75, .02], [.36, .9, .022], [.84, .66, .02]]) { q.O(w * x, h * v, r, r, "#ffe08a"); q.O(w * x, h * v, r * .4, r * .4, "#fffbe6"); } q.O(w * .3, h * .7, .06, .04, "#8fc6cc"); q.F([[w * .3 - .05, h * .7], [w * .3 - .11, h * .7 + .04], [w * .3 - .11, h * .7 - .04]], "#8fc6cc"); };
// magic: the ridge and the creek on a starry night
const night = (q, w, h) => { const S = ["#2b1f5c", "#44307f", "#6a3f9a", "#a04f9c", "#e07a8c"]; S.forEach((c, i) => q.R(0, w, h * (.86 - i * .1), h, c)); [...S].forEach((c, i) => q.R(0, w, h * (1 - (i + 1) * .11), h * (1 - i * .11) + .01, c)); q.O(w * .28, h * .84, .1, .1, "#fff1c4"); q.O(w * .32, h * .855, .09, .09, "#2b1f5c"); for (let i = 0; i < 22; i++) { const r = .006 + q.rnd() * .008; q.O(q.rnd() * w, h * (.66 + q.rnd() * .33), r, r, "#fffbe6"); }
  q.R(0, w, 0, h * .46, "#1f6f6a"); q.O(w * .2, h * .45, w * .5, h * .09, "#1f6f6a"); q.O(w * .85, h * .44, w * .45, h * .13, "#175a5c"); q.R(0, w, 0, h * .38, "#2e8a62"); const C = bend([[w * .62, h * .4], [w * .4, h * .3], [w * .66, h * .19], [w * .36, h * .08], [w * .42, 0]]); q.L(C, .15, "#59c3d6"); q.L(C, .04, "#c9f0f4"); for (const [x, y, s] of [[.14, .2, 1], [.88, .28, .8], [.84, .06, 1.1]]) { q.L([[w * x, h * y], [w * x, h * y + .2 * s]], .025, "#e9ded0"); q.O(w * x, h * y + .26 * s, .1 * s, .09 * s, "#f0a63c"); q.O(w * x - .05 * s, h * y + .21 * s, .06 * s, .05 * s, "#f6c45c"); } };
// ironbark in flower: the dark furrowed trunk to one side and a branch of blossom across
const blossom = (q, w, h) => { q.R(0, w, 0, h, "#f4ead2"); const x0 = w * .06, x1 = w * .2; q.R(x0, x1, 0, h, "#3c3230"); for (let i = 0; i < 12; i++) { const x = x0 + .015 + q.rnd() * (x1 - x0 - .03), y = q.rnd() * h * .8; q.L([[x, y], [x + .01, y + .1 + q.rnd() * .16]], .012, i % 2 ? "#5b4a45" : "#251d1c"); }
  q.L([[x1 - .02, h * .5], [w * .45, h * .62], [w * .7, h * .56], [w * .94, h * .68]], .03, "#5b4a45"); const leaf = (x, y, a, l, c) => { const X = Math.cos(a) * l, Y = Math.sin(a) * l; q.F([[x, y], [x + X * .4 - Y * .16, y + Y * .4 + X * .16], [x + X, y + Y], [x + X * .4 + Y * .16, y + Y * .4 - X * .16]], c); }; for (let i = 0; i < 17; i++) { const t = i / 16; leaf(w * (.28 + t * .64), h * (.55 + .1 * t + (i % 3) * .02), (i % 2 ? -1.9 : -1.2) + (i % 5 ? 0 : 2.9), .24, ["#4f7d62", "#6b9a78", "#3f6652"][i % 3]); }
  for (const [x, y, r] of [[.36, .4, .13], [.56, .3, .15], [.78, .42, .14], [.66, .74, .12], [.42, .78, .1], [.9, .8, .09]]) { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, k = r * (.82 + (i % 3) * .1); q.L([[w * x, h * y], [w * x + Math.cos(a) * k, h * y + Math.sin(a) * k]], .009, i % 2 ? "#e4587f" : "#f08aa6"); q.O(w * x + Math.cos(a) * k, h * y + Math.sin(a) * k, .009, .009, "#ffe08a"); } q.O(w * x, h * y, r * .3, r * .3, "#b9cf8a"); } };

// at: its middle (m, x east and z south); face: the compass bearing its front looks along; w, d, h: across the front, front to back, and up. foot: the concrete it stands on
export const BOXES = [
  { title: "Welcome to Moo-Roo-Car", by: "Maureen Young", about: "A painted traffic signal box on Ipswich Road at Colebrook Street, 2024.", from: from("welcome-to-moo-roo-car"), at: [-447.9, -838.6], face: 315, w: .8, d: .5, h: 1.9, c: "#6fa24f", draw: paddock },
  { title: "Mooroonga Magic Mile", by: "Sarah Sparks and Tom Hilton", about: "A painted traffic signal box where Ipswich Road meets Beaudesert Road, 2022.", from: from("mooroonga-magic-mile"), at: [-301.06, -1026.24], face: 306, w: .82, d: .5, h: 1.98, c: "#e2a36b", draw: mile },
  { title: "The Joy of Reading", by: "Susie Szylkarski, with Mark, Hannah, Eve, Lachlan and Kate Szylkarski", about: "A painted traffic signal box on Ipswich Road at Longueval Street, 2017.", from: from("the-joy-of-reading"), at: [-163.24, -1188.62], face: 258, w: .75, d: .45, h: 2.05, c: "#27406b", draw: reading },
  { title: "Mooroonga Magic", by: "Sarah Sparks", about: "A painted traffic signal box where Muriel Avenue meets Ipswich Road, 2022.", from: from("mooroonga-magic"), at: [-1247.22, 763.17], face: 153, w: .76, d: .45, h: 1.95, c: "#44307f", draw: night },
  { title: "Ironbark in Bloom", by: "Annica Malmkvist", about: "A painted electricity box outside the shops at 131 Beaudesert Road, 2018.", from: from("ironbark-in-bloom"), at: [-189.1, -313.75], face: 248, w: 1.75, d: 1.2, h: 1.42, c: "#3f6652", draw: blossom, top: "#cfe0e4" },
];
const FOOT = .1, RIM = .12;  // (how high the concrete under one stands, and how far out it goes)
// a box's own directions: across its front, left to right as you face it, and out of it
export const axes = b => { const a = b.face * Math.PI / 180, n = [Math.sin(a), -Math.cos(a)]; return { n, X: [n[1], -n[0]] }; };
export const corners = (b, out = 0) => { const { n, X } = axes(b), w = b.w / 2 + out, d = b.d / 2 + out; return [[-w, d], [w, d], [w, -d], [-w, -d]].map(([x, o]) => [b.at[0] + X[0] * x + n[0] * o, b.at[1] + X[1] * x + n[1] * o]); };
// the model stands nothing of its own on them
export const clear = BOXES.map(b => [...b.at, Math.hypot(b.w, b.d) / 2 + .45]);

export function install(T, m, { kit }) {
  let H = null, seen = null; const probe = () => BOXES.map(b => m.groundAt(...b.at));
  const one = (K, b) => { const { X, n } = axes(b), g = corners(b, RIM).map(p => K.gy(...p)), lo = Math.min(...g) - .15, y = Math.max(...g) + FOOT, w = b.w / 2, d = b.d / 2;
    K.use(kit.line(b.at, [b.at[0] + X[0], b.at[1] + X[1]]), () => { K.box(-w - RIM, w + RIM, lo, y, -d - RIM, d + RIM, "#a9a59c", "u"); K.box(-w, w, y - .05, y + b.h, -d, d, b.c, "u"); K.box(-w - .03, w + .03, y + b.h + .012, y + b.h + .07, -d - .03, d + .03, b.top || kit.shade(b.c, 1.12)); });
    // the picture on the front and the back, 3 cm in from the edges. The ends are plain
    const cv = kit.paint(b.w - .06, b.h - .06, b.draw, 150); for (const s of [1, -1]) K.use(kit.line(b.at, [b.at[0] + X[0] * s, b.at[1] + X[1] * s]), () => K.pic(-w + .03, w - .03, y + .03, y + b.h - .03, d + .025, cv)); };
  const draw = () => { const K = kit.kit(m); K.piece(() => K.raise(0, () => { for (const b of BOXES) one(K, b); }));  // (one mesh and one picture for all five: they're tiny)
    H?.remove?.(); H = m.addParts(K.out); seen = probe(); };
  draw();
  return { art: BOXES.map(b => { const c = corners(b); return { title: b.title, by: b.by, about: b.about, from: b.from, sides: c.map((p, i) => [p, c[(i + 1) % 4], 0, b.h + FOOT]) }; }),
    walls: C => { for (const b of BOXES) C.polygon(corners(b, .02)); },
    swapped: () => { if (probe().some((y, i) => Math.abs(y - seen[i]) > .02)) draw(); }, remove: () => { H?.remove?.(); H = null; } };
}
