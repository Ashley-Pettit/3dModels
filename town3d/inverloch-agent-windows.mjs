// Homes for rent in Inverloch's five real estate agents' windows, all made up, and a yellow "i" button on each that offers to open the agent's real rentals, on its own website.
//
// Ash, 30 December 2026, with a picture of Alex Scott's windows in the arcade, "RENTALS" over a blank one: "Add some low res made up ones, add an information btn i can press. That btn should offer to
// take me to their rental listings. Do similar for the other estate agents".
//
// - The homes are nobody's: eight little drawings that every agent shares, with grey lines where the words would be. No prices, addresses, photos or people, and nothing's taken from anyone's listings.
// - The button asks first. Nothing opens until you press the yellow link on its card, and that goes to the agent's own page, in a tab of its own. Each was opened on the day in CHECKED:
//   what it showed is in town3d/README.md, "homes for rent in the agents' windows".
// - Each building says where its window is as it's built, as only it knows how high its floor is (T.agentWindows: inverloch-scott-arcade.mjs, inverloch-bottle-shop.mjs, inverloch-arcade-front.mjs,
//   inverloch-williams.mjs, and the shops on the corner in app.html). One with no window here just hasn't got the cards or the button.
//
// Light: one picture (512 x 352) and one draw for all five, made and sent as the town opens. Nothing's fetched, timed or listened for, but for the presses on its own card.
export const CHECKED = "29 December 2026", NEAR = 8, SKY = 20, REACH = 40;   // (how near the button you have to be for its card, on foot and in Sky view, and how far off a tap on it walks you up to it, in metres)
// n: who; hex: the strip along the top of each card; head: the colours of its "FOR RENT" board, if it has one; go: its rentals; t: anything you should know about the page
export const AGENTS = {
  scott: { n: "Alex Scott & Staff", hex: "#c3202f", go: "https://alexscott.com.au/rent-residential", t: "Their page covers all of their offices, so look for Inverloch." },   // (no board: its window has RENTALS over it)
  barry: { n: "Barry Plant", hex: "#1f3f66", head: ["#1f3f66", "#ffffff"], go: "https://www.barryplant.com.au/offices/inverloch/our-properties-for-lease" },
  homes: { n: "Homes & Acreage", hex: "#2f2f2e", head: ["#2f2f2e", "#ecebe6"], go: "https://homesacreage.com.au/listings?type=Rent" },
  stock: { n: "Stockdale & Leggo", hex: "#d9252b", head: ["#d9252b", "#ffffff"], go: "https://www.stockdaleleggo.com.au/rent/?office_id=18" },
  ray: { n: "Ray White Inverloch", hex: "#f0d44a", head: ["#2e3236", "#f0d44a"], go: "https://raywhiteinverloch.com.au/properties/residential-for-rent" },
};
export const siteOf = q => new URL(q.go).hostname.replace(/^www\./, "");

// ---- the picture: eight homes, the boards, a dab of each colour and the button
const W = 512, H = 352, CW = 128, CH = 104, KEYS = Object.keys(AGENTS), HEADS = KEYS.filter(k => AGENTS[k].head), BOARD = 208, DISC = [48, 296, 44];   // (DISC: its middle, and how big round)
export function paint() { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), box = (hex, x, y, w, h) => { g.fillStyle = hex; g.fillRect(x, y, w, h); }, shape = (hex, ...p) => { g.fillStyle = hex; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.fill(); };
  box("#1b2124", 0, 0, W, H); const GLASS = "#3d4f5a";
  const home = [
    () => { box("#e9e4d8", 30, 34, 62, 24); shape("#8a4a38", [24, 35], [61, 16], [98, 35]); box("#6a4a35", 56, 40, 10, 18); box(GLASS, 36, 40, 13, 10); box(GLASS, 73, 40, 13, 10); },                                        // weatherboard, one gable
    () => { box("#a4604a", 16, 36, 88, 22); shape("#4a4f54", [10, 37], [26, 21], [94, 21], [110, 37]); box("#d9d5ca", 74, 41, 24, 17); box(GLASS, 22, 41, 18, 10); box("#e9e4d8", 50, 40, 9, 18); },                       // brick, with a garage
    () => { box("#c9d3d4", 32, 18, 60, 20); box("#7f8d90", 32, 38, 60, 20); shape("#5a6a70", [26, 19], [98, 11], [98, 19]); box(GLASS, 38, 22, 48, 12); box("#f2f1ec", 28, 37, 70, 3); box("#6a4a35", 40, 43, 11, 15); },   // two storeys and a deck
    () => { for (const x of [12, 45, 78]) { box("#b98a64", x, 36, 30, 22); shape("#6b3b30", [x - 2, 37], [x + 15, 25], [x + 32, 37]); box(GLASS, x + 4, 42, 9, 8); box("#e9e4d8", x + 18, 42, 7, 16); } },                       // three units in a row
    () => { box("#7fb0b5", 34, 33, 56, 25); shape("#e9ebe8", [28, 34], [30, 28], [96, 24], [96, 34]); box("#f2f1ec", 40, 39, 12, 19); box(GLASS, 60, 39, 22, 11); },                                                            // a beach shack
    () => { box("#f1efe8", 20, 24, 50, 34); box("#3a3f42", 64, 32, 42, 26); box(GLASS, 26, 30, 30, 11); box("#8a6a4a", 70, 38, 28, 20); box("#c9a26a", 28, 45, 10, 13); },                                                     // a square one, new
    () => { for (const [x, hex] of [[20, "#d8cdb8"], [62, "#9aa79a"]]) { box(hex, x, 22, 40, 36); shape("#3a4046", [x - 1, 23], [x + 20, 11], [x + 41, 23]); box(GLASS, x + 8, 27, 22, 9); box("#efece4", x + 6, 43, 13, 15); box(GLASS, x + 24, 44, 10, 8); } },   // two townhouses
    () => { box("#efe3c4", 26, 36, 72, 22); shape("#4f6b52", [16, 40], [36, 20], [88, 20], [108, 40]); for (const x of [20, 42, 80, 102]) box("#f7f5ee", x, 40, 3, 18); box("#7a3a30", 56, 42, 11, 16); box(GLASS, 34, 43, 13, 9); box(GLASS, 76, 43, 13, 9); },   // an old one with a verandah
  ];
  home.forEach((draw, i) => { g.save(); g.translate((i & 3) * CW, (i >> 2) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); box("#f3f2ed", 0, 0, CW, CH); g.translate(3, 3);
    const sea = i === 2 || i === 4; box(["#a9cde8", "#8fc0e4", "#c3dcea"][i % 3], 0, 0, 122, 64); if (sea) box("#3f8fb8", 0, 34, 122, 9); box(sea ? "#d9c79a" : ["#6f9a4c", "#86a955", "#5f8a3f"][i % 3], 0, sea ? 43 : 46, 122, 21); draw();
    box("#2b3034", 4, 70, [84, 70, 92, 76][i & 3], 7); box("#a5abad", 4, 81, 112, 4); box("#a5abad", 4, 88, [96, 104, 80, 90][(i * 3) & 3], 4); for (let j = 0; j < 3; j++) box(["#6f8794", "#6f8794", "#6f8794"][j], 92 + j * 10, 70, 7, 7); g.restore(); });
  g.textBaseline = "middle"; g.textAlign = "center"; HEADS.forEach((k, i) => { const [hex, ink] = AGENTS[k].head; box(hex, i * 128, BOARD, 128, 32); g.fillStyle = ink; g.font = "bold 21px Arial, Helvetica, sans-serif"; g.fillText("FOR RENT", i * 128 + 64, BOARD + 17, 104); });   // (112 of the 128 across is words)
  KEYS.forEach((k, i) => { box(AGENTS[k].hex, 112 + i * 24, 248, 24, 24); if (AGENTS[k].head) box(AGENTS[k].head[0], 112 + i * 24, 280, 24, 24); });
  const [x, y, r] = DISC; for (const [q, ink] of [[r, "#ffffff"], [r - 5, "#ffd257"]]) { g.fillStyle = ink; g.beginPath(); g.arc(x, y, q, 0, 6.3); g.fill(); } g.fillStyle = "#10202e"; g.font = "bold 70px Georgia, serif"; g.fillText("i", x, y + 3); return c; }

// ---- where it all goes. A window: who, X (a spot on it: metres along the wall, out from it and up), at [from, to, foot, top], o how far out the cards are, cols how many across, back 1 to cover the glass behind them,
// button [along, out, up] if it isn't on the board. Gives the shapes, and where each button is and faces
const DAB = i => [112 + i * 24 + 8, 256, 8, 8], HEAD = i => [112 + i * 24 + 8, 288, 8, 8], GAP = .045, STRIP = .09, SHAPE = CH / CW, R = .165;   // (STRIP: how much of a card's its coloured strip; R: the button's, in metres)
export function lay(windows) { const P = [], N = [], U = [], buttons = [];
  const put = (q, n, [u0, u1, h0, h1], o, [x, y, w, h]) => { const a = q.X(u0, o, h0), b = q.X(u1, o, h0), c = q.X(u1, o, h1), d = q.X(u0, o, h1), l = x / W, r = (x + w) / W, t = 1 - y / H, f = 1 - (y + h) / H; for (const [p, s, v] of [[a, l, f], [b, r, f], [c, r, t], [a, l, f], [c, r, t], [d, l, t]]) { P.push(...p); N.push(n[0], 0, n[1]); U.push(s, v); } };
  windows.forEach((q, k) => { const A = AGENTS[q.who]; if (!A) return; const i = KEYS.indexOf(q.who), a = q.X(0, 0, 0), b = q.X(0, 1, 0), l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; let [u0, u1, h0, h1] = q.at, button = q.button;
    if (q.back) { put(q, n, q.at, q.o - .013, [452, 300, 8, 8]); u0 += .05; u1 -= .05; h0 += .05; h1 -= .05; }
    if (A.head) { const tall = R * 2, wide = Math.min(tall * 3.5, u1 - u0 - tall - .15), high = wide / 8.6, y = h1 - tall, mid = h1 - R; put(q, n, [u0, u1, y, h1], q.o, HEAD(i)); put(q, n, [u0 + .03, u0 + .03 + wide, mid - high, mid + high], q.o + .012, [HEADS.indexOf(q.who) * 128 + 8, BOARD + 4, 112, 26]); button = [u1 - R - .06, q.o + .024, mid]; h1 = y - GAP; }
    // the cards: as many rows as there's room for (a touch squat, if that gets another in), spread out to fill it
    const w = (u1 - u0 + GAP) / q.cols - GAP, tall = w * SHAPE / (1 - STRIP), gap = GAP * .6, rows = Math.max(1, Math.floor((h1 - h0 + gap) / (tall * .86 + gap))), high = Math.min(tall, (h1 - h0 - (rows - 1) * gap) / rows), step = rows > 1 ? (h1 - h0 - high) / (rows - 1) : 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < q.cols; c++) { const x = u0 + c * (w + GAP), y = h1 - high - r * step, cut = y + high * (1 - STRIP), j = (c * 3 + r * 5 + i * 2 + k) % 8; put(q, n, [x, x + w, y, cut], q.o, [(j & 3) * CW + 1, (j >> 2) * CH + 1, CW - 2, CH - 2]); put(q, n, [x, x + w, cut, y + high], q.o, DAB(i)); }
    if (button) { const [u, o, h] = button, [x, y, r] = DISC, at = t => q.X(u + Math.cos(t) * R, o, h + Math.sin(t) * R), uv = t => [(x + Math.cos(t) * (r - .5)) / W, 1 - (y - Math.sin(t) * (r - .5)) / H], mid = q.X(u, o, h);
      for (let j = 0; j < 24; j++) { const s = j * Math.PI / 12, t = (j + 1) * Math.PI / 12; for (const [p, v] of [[mid, [x / W, 1 - y / H]], [at(s), uv(s)], [at(t), uv(t)]]) { P.push(...p); N.push(n[0], 0, n[1]); U.push(...v); } }
      buttons.push({ who: q.who, x: mid[0], y: mid[1], z: mid[2], n }); } });
  return { P, N, U, buttons }; }

const CSS = `.bs-rent .no { display: block; width: 100%; min-height: 44px; margin: 8px 0 0; border: 1px solid rgba(255, 255, 255, 0.45); border-radius: 999px; background: none; color: #fff; font: 700 0.92rem/1.2 var(--ui, system-ui, sans-serif); cursor: pointer; }`;
// root: Explore's layer; fly: gives the view (BS.fly); touch: a finger or a mouse; windows: what the buildings said
export function installAgentWindows(T, m, { root, fly, touch = false, windows = T.agentWindows || [] }) {
  const P = { dead: false, at: null, sky: null }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }, made = lay(windows), L = P.buttons = made.buttons; if (!L.length) return null;
  const part = m.addParts([{ positions: new Float32Array(made.P), normals: new Float32Array(made.N), uvs: new Float32Array(made.U), map: paint(), roughness: .85, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], onMesh: M => { M.name = "agent-windows"; M.castShadow = false; const t = M.material; if (t?.emissive) { t.emissive.setRGB(.42, .42, .42); t.emissiveMap = t.map; t.needsUpdate = true; } } }]);
  const style = el("style", "", CSS), card = el("div", "bs-shop bs-rent"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), walking = () => !!T.walk && !T.car?.in && !fly()?.drive, far = b => { const p = fly().pos; return Math.hypot(p.x - b.x, p.z - b.z); };
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.at = P.sky = null; return true; };
  P.open = b => { P.at = b; P.sky = null; const q = AGENTS[b.who], hd = el("div", "hd"), who = el("div"), shut = (cls, text) => { const e = el("button", cls, text); e.type = "button"; e.addEventListener("click", v => { v.stopPropagation(); P.close(); }); return e; }, x = shut("x", "\u00d7"), go = el("a", "book"); x.setAttribute("aria-label", "Close"); who.append(el("h2", "", q.n), el("p", "", "Homes for rent")); hd.append(who, x);
    go.href = q.go; go.target = "_blank"; go.rel = "noopener"; go.append(el("b", "", "Take me to their rental listings"), el("span", "", `Opens ${siteOf(q)}`)); go.addEventListener("click", () => go.blur());
    card.setAttribute("aria-label", `${q.n}: homes for rent`); card.replaceChildren(hd, el("p", "say", `The homes in this window are made up. Would you like to leave the model and see their real ones?${q.t ? " " + q.t : ""}`), go, shut("no", "Stay here")); card.scrollTop = 0; card.hidden = false; };
  // the button under a click or a tap: from in front of it, not through a wall (stop: how far off the first thing in the way is), or within a fingertip of it (pad: how wide that is, a metre off)
  const under = (eye, [dx, dy, dz], stop, pad, reach) => { let best = null, least = Infinity; for (const b of L) { const k = dx * b.n[0] + dz * b.n[1]; if (k > -.05) continue; const t = ((b.x - eye.x) * b.n[0] + (b.z - eye.z) * b.n[1]) / k; if (!(t > 0 && t < reach && t < stop + 1.2)) continue; const off = Math.hypot(eye.x + dx * t - b.x, eye.y + dy * t - b.y, eye.z + dz * t - b.z); if (off < R * 1.1 + t * pad && off < least) { least = off; best = b; } } return best; };
  const PAD = touch ? .035 : .008;
  P.over = (eye, way, stop = Infinity) => !P.dead && !!under(eye, way, stop, PAD, REACH);
  // near enough and its card opens; further off, it says where to walk to. null if it wasn't on one, and any other tap puts the card away
  P.tap = (eye, way, stop = Infinity) => { if (P.dead || held()) return null; const b = under(eye, way, stop, PAD, REACH); if (!b) { P.close(); return null; } const d = far(b); if (d <= NEAR) { P.open(b); return { rent: b, go: null }; } P.close(); const k = (NEAR - 2) / d, p = fly().pos; return { rent: b, go: { x: b.x + (p.x - b.x) * k, z: b.z + (p.z - b.z) * k } }; };
  // in Sky view it opens where you are, and shuts once you've gone half as far again. sees: is there anything in the way that far off?
  P.skyTap = (eye, way, pad = .03, sees = () => true) => { if (P.dead || T.walk || held()) return false; const b = under(eye, way, Infinity, pad, SKY), d = b && Math.hypot(b.x - eye.x, b.y - eye.y, b.z - eye.z); if (!b || !sees(d - .6)) { P.close(); return false; } P.open(b); P.sky = { x: eye.x, y: eye.y, z: eye.z, far: Math.max(6, d * .5) }; return true; };
  // (its card goes once you've walked off, and not while a thumb's on a stick)
  P.frame = () => { if (!P.at || P.dead || held()) return; const p = fly()?.pos; if (!p) return; if (P.sky ? T.walk || T.car?.in || Math.hypot(p.x - P.sky.x, p.y - P.sky.y, p.z - P.sky.z) > P.sky.far : !walking() || far(P.at) > NEAR + 4) P.close(); };
  P.dispose = () => { P.dead = true; card.remove(); style.remove(); try { part?.remove?.(); } catch {} };
  return P;
}
