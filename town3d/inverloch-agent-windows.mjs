// Homes for rent in Inverloch's five real estate agents' windows, all made up, and a yellow "Tap for rentals" sign over them that offers to open the agent's real rentals, on its own website.
//
// Ash, 30 December 2026, with a picture of Alex Scott's windows in the arcade, "RENTALS" over a blank one: "Add some low res made up ones, add an information btn i can press. That btn should offer to
// take me to their rental listings. Do similar for the other estate agents".
//
// - The homes in the windows are nobody's: eight little drawings that every agent shares, with grey lines where the words would be. No prices, addresses, photos or people, and nothing's taken from anyone's listings.
// - The sign's card has two choices (Ash, the same day: "On the tap for rentals I should have two options, go to website or see them here"; asked which homes "here" is, Ash chose "Real ones: address, rent, link").
//   See them here lists that agent's real homes for rent in Inverloch, on the card (RENTALS). Go to their website opens the agent's own page, in a tab of its own. Nothing opens until you press one of those.
//   Each page was opened on the day in CHECKED: what it showed is in town3d/README.md, "homes for rent in the agents' windows".
// - Each building says where its window is as it's built, as only it knows how high its floor is (T.agentWindows: inverloch-scott-arcade.mjs, inverloch-bottle-shop.mjs, inverloch-arcade-front.mjs,
//   inverloch-williams.mjs, and the shops on the corner in app.html). One with no window here just hasn't got the homes or the sign.
//   hang: where along the window its sign hangs, if that's not the middle, or false for none of its own. inside: it's under a roof, so there's no sign in Sky view. hedge: from Sky view, how deep the hedge in
//   front is, in metres, which the town's list of walls has as high as a building.
//
// The sign's the war memorial's (inverloch-landmarks.mjs): yellow, hung in front of the homes, turned to you, and it bobs once you're near enough. It hangs at whichever window's nearest. It was a yellow "i" stuck on each window for its first
// morning (Ash, the same day: "Rather than the I icon in the arcade for listings. Use a similar thing to what you used on war memorial, right onto of the lease listings").
//
// Light: one picture (512 x 420) and two draws for all five, made and sent as the town opens. Nothing's fetched or listened for but the presses on its own card, and there's one timer: 0.4 s, as that opens.
export const CHECKED = "29 December 2026", NEAR = 8, SKY = 20, REACH = 25, SETTLE = 400;   // (how near you have to be for its card, on foot and in Sky view, and how far off its sign's up and a tap on it walks you there, in metres; and how long the card can't be pressed once it's come up, in ms)
// n: who; hex: the strip along the top of each card; head: the colours of its "FOR RENT" board, if it has one; go: its rentals; t: anything you should know about the page, after its name
export const AGENTS = {
  scott: { n: "Alex Scott & Staff", hex: "#c3202f", go: "https://alexscott.com.au/rent-residential", t: ", all offices" },   // (no board: its window has RENTALS over it)
  barry: { n: "Barry Plant", hex: "#1f3f66", head: ["#1f3f66", "#ffffff"], go: "https://www.barryplant.com.au/offices/inverloch/our-properties-for-lease" },
  homes: { n: "Homes & Acreage", hex: "#2f2f2e", head: ["#2f2f2e", "#ecebe6"], go: "https://homesacreage.com.au/listings?type=Rent" },
  stock: { n: "Stockdale & Leggo", hex: "#d9252b", head: ["#d9252b", "#ffffff"], go: "https://www.stockdaleleggo.com.au/rent/?office_id=18" },
  ray: { n: "Ray White Inverloch", hex: "#f0d44a", head: ["#2e3236", "#f0d44a"], go: "https://raywhiteinverloch.com.au/properties/residential-for-rent" },
};
// The real homes for rent in Inverloch: address, dollars a week and the listing, read by hand off the agents' own pages on the day in READ. Only that: no photos, wording, phone numbers or names of people. Homes go
// quickly, so the card gives the day, and says it's getting old after DAYS. To bring it up to date, read the pages again (Ray White's is raywhite.com/rent/vic/inverloch-3996), change these and READ. Homely had two
// more that day, both left out: 5/28-30 Reilly Street isn't on Barry Plant's own page, and 3/2-4 Pymble Avenue is from years ago
export const READ = "2026-12-30", DAYS = 21;
export const RENTALS = {
  barry: [["3 Beach Avenue", 520, "https://www.barryplant.com.au/rental-properties/3-beach-avenue-inverloch-vic-3996-214370"], ["20 Bayview Avenue", 580, "https://www.barryplant.com.au/rental-properties/20-bayview-avenue-inverloch-vic-3996-213552"], ["18 Lavender Place", 630, "https://www.barryplant.com.au/rental-properties/18-lavender-place-inverloch-vic-3996-207568"]],
  ray: [["9 Darling Avenue", 610, "https://www.raywhite.com/vic/inverloch/3632761"], ["4/1-3 Veronica Street", 625, "https://www.raywhite.com/vic/inverloch/3631725"], ["29 Wirilda Crescent", 675, "https://www.raywhite.com/vic/inverloch/3635884"]],
};
const day = (iso, year) => { const [y, m, d] = iso.split("-"); return `${+d} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]}${year ? " " + y : ""}`; };
export const old = (now = new Date()) => (now - new Date(READ + "T00:00:00+11:00")) / 864e5 > DAYS;
export const siteOf = q => new URL(q.go).hostname.replace(/^www\./, "");

// ---- the picture: eight homes, the boards, a dab of each colour and the sign along the bottom
const W = 512, H = 420, CW = 128, CH = 104, KEYS = Object.keys(AGENTS), HEADS = KEYS.filter(k => AGENTS[k].head), BOARD = 208, SIGN = [0, 312, 512, 104], PILL = [1.55, .31], TURN = .8;   // (SIGN: where the hanging sign is in it. PILL: how big that is in metres, before it's made to suit how far off you are. TURN: how far it turns to you, 46 degrees)
export function paint(verb = "Tap") { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), box = (hex, x, y, w, h) => { g.fillStyle = hex; g.fillRect(x, y, w, h); }, shape = (hex, ...p) => { g.fillStyle = hex; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.fill(); };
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
  // (drawn as the landmarks' is, a fifth smaller)
  const [x, y, w, h] = SIGN, mid = y + h / 2; box("#ffd257", x, y, w, h); g.fillStyle = "#10202e"; g.beginPath(); g.arc(x + 57, mid, 34, 0, 6.3); g.fill(); g.fillStyle = "#ffd257"; g.font = "bold 54px Georgia, serif"; g.fillText("i", x + 57, mid + 2); g.fillStyle = "#10202e"; g.font = "bold 55px Arial, Helvetica, sans-serif"; g.fillText(`${verb} for rentals`, x + 296, mid + 2, 390); return c; }

// ---- where it all goes. A window: who, X (a spot on it: metres along the wall, out from it and up), at [from, to, foot, top], o how far out the cards are, cols how many across, back 1 to cover the glass behind them,
// hang how far along its sign hangs, if not in the middle, or false if the window beside it has one. Gives the shapes; panels, what a tap has to land on; and spots, where each sign hangs and the way that window faces
const DAB = i => [112 + i * 24 + 8, 256, 8, 8], HEAD = i => [112 + i * 24 + 8, 288, 8, 8], GAP = .045, STRIP = .09, SHAPE = CH / CW, TOP = .33;   // (STRIP: how much of a card's its coloured strip; TOP: how deep the "FOR RENT" board is, in metres)
export function lay(windows) { const P = [], N = [], U = [], panels = [], spots = [];
  const put = (q, n, [u0, u1, h0, h1], o, [x, y, w, h]) => { const a = q.X(u0, o, h0), b = q.X(u1, o, h0), c = q.X(u1, o, h1), d = q.X(u0, o, h1), l = x / W, r = (x + w) / W, t = 1 - y / H, f = 1 - (y + h) / H; for (const [p, s, v] of [[a, l, f], [b, r, f], [c, r, t], [a, l, f], [c, r, t], [d, l, t]]) { P.push(...p); N.push(n[0], 0, n[1]); U.push(s, v); } };
  windows.forEach((q, k) => { const A = AGENTS[q.who]; if (!A) return; const i = KEYS.indexOf(q.who), a = q.X(0, 0, 0), b = q.X(0, 1, 0), l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; let [u0, u1, h0, h1] = q.at;
    const mid = q.X(q.hang || (u0 + u1) / 2, q.o, h0 + (h1 - h0) * .62); panels.push({ who: q.who, q, n }); if (q.hang !== false) spots.push({ who: q.who, x: mid[0], y: mid[1], z: mid[2], n, hedge: q.hedge || 0, inside: !!q.inside });
    if (q.back) { put(q, n, q.at, q.o - .013, [452, 300, 8, 8]); u0 += .05; u1 -= .05; h0 += .05; h1 -= .05; }
    if (A.head) { const wide = Math.min(TOP * 3.5, u1 - u0 - .1), high = wide / 8.6, y = h1 - TOP, mid = h1 - TOP / 2, c = (u0 + u1) / 2; put(q, n, [u0, u1, y, h1], q.o, HEAD(i)); put(q, n, [c - wide / 2, c + wide / 2, mid - high, mid + high], q.o + .012, [HEADS.indexOf(q.who) * 128 + 8, BOARD + 4, 112, 26]); h1 = y - GAP; }
    // the cards: as many rows as there's room for (a touch squat, if that gets another in), spread out to fill it
    const w = (u1 - u0 + GAP) / q.cols - GAP, tall = w * SHAPE / (1 - STRIP), gap = GAP * .6, rows = Math.max(1, Math.floor((h1 - h0 + gap) / (tall * .86 + gap))), high = Math.min(tall, (h1 - h0 - (rows - 1) * gap) / rows), step = rows > 1 ? (h1 - h0 - high) / (rows - 1) : 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < q.cols; c++) { const x = u0 + c * (w + GAP), y = h1 - high - r * step, cut = y + high * (1 - STRIP), j = (c * 3 + r * 5 + i * 2 + k) % 8; put(q, n, [x, x + w, y, cut], q.o, [(j & 3) * CW + 1, (j >> 2) * CH + 1, CW - 2, CH - 2]); put(q, n, [x, x + w, cut, y + high], q.o, DAB(i)); } });
  return { P, N, U, panels, spots }; }
// the hanging sign, round at the ends, flat and facing +z round its own middle
export function sign() { const P = [], N = [], U = [], [w, h] = PILL, [sx, sy, sw, sh] = SIGN, r = h / 2, ring = []; for (const [c, t0] of [[w / 2 - r, -Math.PI / 2], [r - w / 2, Math.PI / 2]]) for (let i = 0; i <= 14; i++) { const t = t0 + Math.PI * i / 14; ring.push([c + Math.cos(t) * r, Math.sin(t) * r]); }
  ring.forEach((a, i) => { for (const p of [[0, 0], a, ring[(i + 1) % ring.length]]) { P.push(p[0], p[1], 0); N.push(0, 0, 1); U.push((sx + 2 + (p[0] / w + .5) * (sw - 4)) / W, 1 - (sy + 2 + (.5 - p[1] / h) * (sh - 4)) / H); } }); return { P, N, U }; }

const CSS = `.bs-rent .see { display: flex; flex-direction: column; justify-content: center; gap: 2px; width: 100%; min-height: 48px; box-sizing: border-box; margin: 12px 0 0; padding: 10px 14px; border: 0; border-radius: 14px; background: #fff; color: #101820; font: 500 1em/1.35 var(--ui, system-ui, sans-serif); text-align: left; cursor: pointer; } .bs-rent .see b { font-weight: 800; } .bs-rent .see + a.book { margin-top: 8px; }
.bs-rent a.home { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; margin: 6px 0 0; padding: 7px 12px 8px; border: 1px solid rgba(255, 255, 255, 0.28); border-radius: 12px; background: rgba(255, 255, 255, 0.07); color: #fff; text-decoration: none; } .bs-rent a.home b { font-weight: 800; } .bs-rent a.home span { color: #ffd257; font-weight: 700; } .bs-rent a.home small { flex-basis: 100%; font-size: 0.84rem; text-decoration: underline; text-underline-offset: 2px; }`;
// root: Explore's layer; fly: gives the view (BS.fly); touch: a finger or a mouse; windows: what the buildings said
export function installAgentWindows(T, m, { root, fly, touch = false, windows = T.agentWindows || [] }) {
  const P = { dead: false, at: null, sky: null, allowed: true }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }, made = lay(windows), L = P.spots = made.spots; if (!L.length) return null;
  const map = paint(touch ? "Tap" : "Click"), GONE = new Array(16).fill(0), I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], look = (o, matrix, name) => ({ positions: new Float32Array(o.P), normals: new Float32Array(o.N), uvs: new Float32Array(o.U), map, roughness: .85, matrix, onMesh: M => { M.name = name; M.castShadow = false; const t = M.material; if (t?.emissive) { t.emissive.setRGB(.42, .42, .42); t.emissiveMap = t.map; t.needsUpdate = true; } } });
  const part = m.addParts([look(made, I4, "agent-windows"), { ...look(sign(), GONE.slice(), "agent-sign"), doubleSide: true }]);
  const style = el("style", "", CSS), card = el("div", "bs-shop bs-rent"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), walking = () => !!T.walk && !T.car?.in && !fly()?.drive, far = b => { const p = fly().pos; return Math.hypot(p.x - b.x, p.z - b.z); };
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.at = P.sky = null; return true; };
  // (a tap comes again as a click just after, on whatever's under the finger by then: with a phone held upright that was Stay here, and it could have been the link. So, as a business's card does, this can't be pressed for its first 0.4 s)
  const settle = () => { clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; }, SETTLE); };
  // what's on it: who, a line about them, whatever's next, and their website last of all. The first page has the two choices, and See them here turns to the second
  const press = (cls, f) => { const e = el("button", cls); e.type = "button"; e.addEventListener("click", v => { v.stopPropagation(); f(); }); return e; }, link = (cls, href) => { const e = el("a", cls); e.href = href; e.target = "_blank"; e.rel = "noopener"; e.addEventListener("click", () => e.blur()); return e; };
  const show = (b, under, say, ...more) => { settle(); const q = AGENTS[b.who], hd = el("div", "hd"), who = el("div"), x = press("x", () => P.close()), go = link("book", q.go); x.textContent = "\u00d7"; x.setAttribute("aria-label", "Close"); who.append(el("h2", "", q.n), el("p", "", under)); hd.append(who, x); go.append(el("b", "", "Go to their website"), el("span", "", `Opens ${siteOf(q)}${q.t || ""}`));
    card.setAttribute("aria-label", `${q.n}: ${under.toLowerCase()}`); card.replaceChildren(hd, el("p", "say", say), ...more, go); card.scrollTop = 0; card.hidden = false; };
  P.open = b => { P.sky = null; if (P.at === b && !card.hidden) return; P.at = b; const q = AGENTS[b.who], n = RENTALS[b.who]?.length, see = press("see", () => P.see(b)); see.append(el("b", "", "See them here"), el("span", "", n ? `${n} in Inverloch on ${day(READ)}` : `None in Inverloch on ${day(READ)}`));
    show(b, "Homes for rent", "The homes in this window are made up. How would you like to see their real ones?", see); };
  P.see = b => { const list = RENTALS[b.who] || [], gone = old(); show(b, `In Inverloch on ${day(READ, true)}`, !list.length ? "None for rent that day. Their website has what's for rent now." : gone ? "For rent that day, a while ago now, so some have probably gone." : "For rent that day. Some may have gone.",
    ...list.map(([address, rent, href]) => { const e = link("home", href); e.append(el("b", "", address), el("span", "", `$${rent} a week`), el("small", "", "Open the listing")); return e; })); };
  // the sign, or the homes themselves, under a click or a tap: from in front, not through a wall (stop: how far off the first thing in the way is), or within a fingertip of the sign (pad: how wide that is, a metre off). Gives the spot it's for
  const here = { x: 0, y: 0, z: 0, k: 0 }, by = (who, x, z) => L.filter(b => b.who === who).reduce((a, b) => a && Math.hypot(a.x - x, a.z - z) <= Math.hypot(b.x - x, b.z - z) ? a : b, null);
  const under = (eye, [dx, dy, dz], stop, pad, reach) => {
    if (P.show && on) { const t = (here.x - eye.x) * dx + (here.y - eye.y) * dy + (here.z - eye.z) * dz, x = eye.x + dx * t - here.x, y = eye.y + dy * t - here.y, z = eye.z + dz * t - here.z; if (t > 0 && t < reach && t < stop + .3 && Math.hypot(x, z) < here.k * PILL[0] / 2 + t * pad && Math.abs(y) < here.k * PILL[1] / 2 + t * pad) return P.show; }
    let best = null, least = Math.min(reach, stop + 1.2); for (const { who, q, n } of made.panels) { const O = q.X(0, q.o, 0), E = q.X(1, q.o, 0), k = dx * n[0] + dz * n[1]; if (k > -.05) continue; const t = ((O[0] - eye.x) * n[0] + (O[2] - eye.z) * n[1]) / k; if (!(t > 0 && t < least)) continue;
      const x = eye.x + dx * t, z = eye.z + dz * t, e = [E[0] - O[0], E[2] - O[2]], u = ((x - O[0]) * e[0] + (z - O[2]) * e[1]) / (e[0] * e[0] + e[1] * e[1]), [a, b, c, d] = q.at; if (u < a || u > b) continue; const h = q.X(u, q.o, c)[1], g = q.X(u, q.o, d)[1], y = eye.y + dy * t; if (y >= h && y <= g) { least = t; best = by(who, x, z); } } return best; };
  const PAD = touch ? .02 : .004;
  P.over = (eye, way, stop = Infinity) => !P.dead && P.allowed && !!under(eye, way, stop, PAD, REACH);
  // near enough and its card opens; further off, it says where to walk to. null if it wasn't on one, and any other tap puts the card away
  P.tap = (eye, way, stop = Infinity) => { if (P.dead || !P.allowed || held()) return null; const b = under(eye, way, stop, PAD, REACH); if (!b) { P.close(); return null; } const d = far(b); if (d <= NEAR) { P.open(b); return { rent: b, go: null }; } P.close(); const k = (NEAR - 2) / d, p = fly().pos; return { rent: b, go: { x: b.x + (p.x - b.x) * k, z: b.z + (p.z - b.z) * k } }; };
  // in Sky view it opens where you are, and shuts once you've gone half as far again. sees: is there anything in the way that far off?
  P.skyTap = (eye, way, pad = .03, sees = () => true) => { if (P.dead || !P.allowed || T.walk || held()) return false; const b = under(eye, way, Infinity, pad, SKY), d = b && Math.hypot(b.x - eye.x, b.y - eye.y, b.z - eye.z); if (!b || !sees(d - .6 - b.hedge)) { P.close(); return false; } P.open(b); P.sky = { x: eye.x, y: eye.y, z: eye.z, far: Math.max(6, d * .5) }; return true; };
  // the sign: over the homes in whichever window's nearest of the ones ahead of you, turned to you, bigger the further off you are and bobbing once its card would open, as the landmarks' does, and a tenth smaller as it's longer. Side on it only turns so far (TURN), so it stays over the homes, and hangs further out, so its end's not in the glass.
  // Only its place is changed, never the page. The card goes once you've walked off, and not while a thumb's on a stick
  let n = 0, on = false; const M = GONE.slice(), away = () => { if (on) { on = false; part?.setMatrix?.(1, GONE.slice()); } };
  // (allow: whether whoever's looking gets any of it, by Ash's switch for the estate agents' features, invAgentsFor in app.html. false: the homes are out of the windows, and there's no sign or card)
  P.allow = yes => { if (P.dead || yes === P.allowed) return; P.allowed = yes; if (!yes) { P.close(); away(); } part?.setMatrix?.(0, yes ? I4 : GONE.slice()); };
  P.frame = () => { if (P.dead || !P.allowed) return; const F = fly(), p = F?.pos; if (!p) return; const foot = walking(), sky = !T.walk && !T.car?.in && !F.drive;
    if (P.at && !held() && (P.sky ? T.walk || T.car?.in || Math.hypot(p.x - P.sky.x, p.y - P.sky.y, p.z - P.sky.z) > P.sky.far : !foot || far(P.at) > NEAR + 4)) P.close();
    if (n++ % 12 === 0) { let best = null, least = sky ? SKY : REACH; const ax = Math.sin(F.yaw || 0), az = Math.cos(F.yaw || 0); if (foot || sky) for (const b of L) { if (sky && b.inside) continue; const x = p.x - b.x, z = p.z - b.z, d = Math.hypot(x, b.y - p.y, z); if (d < least && x * b.n[0] + z * b.n[1] > .3 && x * ax + z * az > 0) { least = d; best = b; } } P.show = best; }
    const b = P.show; if (!b || P.hush || !(foot || sky)) return away();
    const vx = p.x - b.x, vy = p.y - b.y, vz = p.z - b.z, D = Math.hypot(vx, vy, vz) || 1, k = Math.max(.1, Math.min(D * .17, .5 + D * .025)) * .9, turn = Math.max(-TURN, Math.min(TURN, Math.atan2(vx * b.n[1] - vz * b.n[0], vx * b.n[0] + vz * b.n[1]))), ct = Math.cos(turn), st = Math.sin(turn), o = .1 + Math.abs(st) * k * PILL[0] / 2;
    here.x = b.x + b.n[0] * o; here.y = b.y + (D <= NEAR ? Math.sin(performance.now() / 260) * .035 * k : 0); here.z = b.z + b.n[1] * o; here.k = k;
    const tilt = Math.atan2(p.y - here.y, Math.hypot(p.x - here.x, p.z - here.z) || .01), fy = Math.sin(tilt), cy = Math.cos(tilt), ax = b.n[0] * ct + b.n[1] * st, az = b.n[1] * ct - b.n[0] * st, fx = ax * cy, fz = az * cy, rx = az, rz = -ax;   // (its top up)
    M[0] = rx * k; M[2] = rz * k; M[4] = fy * rz * k; M[5] = (fz * rx - fx * rz) * k; M[6] = -fy * rx * k; M[8] = fx * k; M[9] = fy * k; M[10] = fz * k; M[12] = here.x; M[13] = here.y; M[14] = here.z; M[15] = 1; on = true; part?.setMatrix?.(1, M.slice()); };
  P.dispose = () => { P.dead = true; clearTimeout(P.wait); card.remove(); style.remove(); try { part?.remove?.(); } catch {} };
  return P;
}
