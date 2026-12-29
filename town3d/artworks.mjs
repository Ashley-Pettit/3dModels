// Who made the artworks round Inverloch and Moorooka (Ash, 25 December 2026, about the pictures by the Rotary clock: "If clicked within 2m please show the
// artists name", then "If any artwork around moorooka is clicked plz credit the artist, like on the local coffee shops businesses mural").
// Click or tap one from within 10 m (2 at first; 4 after Ash, 26 December 2026: "Increase click distance on artworks by approx x2"; 6 after "increase click distance for the artists paintings by 2m", 29 December, 8 that night: "add another 2m", and 10 after "also another 2m for artworks on foot") and a card says what it's called and who made it. From Sky view too (Ash, that night, with a picture of the clock's blocks from the air: "allow click from sky view"). Nothing is drawn here: it's only where each one is, and the card.
// What's on the walls in Explore is a simple drawing of our own of the same subject, never a copy: under Australian copyright law a painting, a mural or a mosaic
// can't be reproduced without its artist's permission just because it's in public (section 65 covers sculpture and craft). The card says so.
// One whose maker isn't known isn't in the list. Add one with the page its maker's name came from.
export const NEAR = 10;    // how close you have to be (m, from you to the artwork)
export const LEAVE = 13;   // and how far off its card goes away
export const SKY = 20;     // in Sky view, how far off you can tap one (m, straight from the view). 150 for its first hour, as for the landmarks and the Prime signs; then Ash, 29 December 2026: "20m"
export const UNDER = .12, OVER = .06; // how far below and above one a click still counts as on it (m). It was 25 cm each way: the ground in front opened it, and so did the picture on the block behind
const side = (a, b, lo, hi) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), X = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, lo, hi, l, X, n: [-X[1], X[0]] }; };
// a side of one: from a to b, left to right as you face it, and how high it goes from the ground
// the four blocks by the Rotary clock, the nearest the clock first (TOWN_BLOCKS in app.html), a picture on each side, square to A'Beckett Street: e looks down it to Reilly Street, w up it
const BLOCKS = [[-179.190, -359.291], [-178.499, -360.019], [-177.808, -360.747], [-177.117, -361.475]];
const UP = 1.686, block = (k, e) => { const s = e ? 1 : -1, n = [Math.sin(UP) * s, -Math.cos(UP) * s], [x, z] = BLOCKS[k], c = [x + n[0] * .16, z + n[1] * .16], d = .46; return [side([c[0] - n[1] * d, c[1] + n[0] * d], [c[0] + n[1] * d, c[1] - n[0] * d], 0, 1)]; };
const MURALS = "https://www.melbourneplaygrounds.com.au/inverloch-ceramic-murals", WALLS = "https://www.weekendnotes.com/places-to-see-murals-inverloch/", CLOCK = "One of eight glass tile murals by the Rotary clock, made from local artists' paintings in 2002 and 2003.";
const tile = (k, e, title, by, about) => ({ title, by, about: `${about} ${CLOCK}`, from: MURALS, sides: block(k, e) });

export const INVERLOCH = [
  tile(0, true, "Samuel Anderson", "Kathy Everitt", "The settler who came to Anderson Inlet in 1840."),
  tile(1, true, "The Ketch Ripple", "Ted Smythe", "An 1880 coastal trader that brought in building materials."),
  tile(2, true, "Transportation of Coal", "Jill Hill", "Bullock drays took Wonthaggi's coal to the ships at Inverloch's jetty."),
  tile(3, true, "Shack Bay and Eagles Nest", "Janice Orchard", "Where the miners had their holiday shacks."),
  tile(0, false, "Beef and Dairy", "Ivan Fell", "The farms round Inverloch."),
  tile(1, false, "Pine Lodge", "John Mutsaers", "The 1930s guest house, with Inverloch's first private swimming pool."),
  tile(2, false, "Vineyards and Pottery", "Janice Orchard", "Local vines, first planted in 1980, and local potters. Titles by Sylvie Ritchie and Trudy Barclay."),
  tile(3, false, "Fishing and Windsurfing", "Valda Cooper", "Out on Anderson Inlet and at Venus Bay."),
  { title: "The wave on The Local's wall", by: "Rohan Manhal", about: "An Inverloch artist. The real one is a big surf wave in black, white and grey.", from: WALLS, 
    sides: [side([-25.9, -341.8], [-32.25, -342.63], .2, 4.8), side([-32.25, -342.63], [-36.02, -343.13], 3.1, 4.8)] },  // (the second is over the takeaway window: a tap on that is on The Local, inverloch-shops.mjs)
  { title: "Serious Surf Stuff's lane mural", by: "Set It Off", about: "A Melbourne mural artist, 2021.", from: WALLS, sides: [side([-93.2, -399], [-57.63, -393.81], 0, 4.6)] },
  { title: "The Community House's seaside mural", by: "more than 600 local school children", about: "From Inverloch and Kongwak, over about three years.", from: WALLS, sides: [side([-179.74, -397], [-178.39, -406], 0, 4.62)] },  // (the painted end wall, at(14.1, -15) to at(14.1, -24.1) in inverloch-hub.mjs. It ran 5 m on past it, over The Hub's front doors, until 29 December 2026)
  { title: "The skate park's murals", by: "Tom Murray-White and Rohan Manhal, with local school children", about: "Painted together at the Mural Jam in 2015.", from: WALLS, sides: [side([-191.186, -444.448], [-229.115, -450.253], 0, 3.1), side([-183.66, -440.514], [-187.249, -441.063], .7, 3.5)] },
  { title: "The Birdseat", by: "Colin Suggett", about: "A sculpture you can sit on, outside the Bunurong Environment Centre.", from: "https://www.melbourneplaygrounds.com.au/bass-coast-shire-street-and-public-art", sides: [side([-85.525, -272.212], [-87.034, -270.095], 0, 1.7)], },
  // the environment centre's wall to the street: the fish, the big mangrove and the leaves round the corner are all the one work
  // (so is the low green wall between them, but the Birdseat stands in front of that, and a tap there is on the Birdseat)
  { title: "The Mangrove Mural", by: "local students, with art teacher Sarah Reark", about: "Outside the Bunurong Environment Centre: a flowering 100-year-old mangrove, and the fish, crabs and birds that live round it.", from: "https://www.melbourneplaygrounds.com.au/bass-coast-shire-street-and-public-art",
    sides: [side([-83.658, -273.886], [-84.819, -272.258], 0, 1.45), side([-86.967, -269.245], [-89.87, -265.174], 0, 1.05), side([-82.52, -275.224], [-83.334, -275.805], 0, 1)] },
];
// the painted signal box by the crossing outside 139 Beaudesert Road. The other painted boxes are drawn in moorooka-boxes.mjs, which says who made each (its `art`, [from, to, low, high] a side)
const P = (x, o) => [-97.6 - .541859 * x + .840469 * o, -165.7 - .840469 * x - .541859 * o];
export const MOOROOKA = [
  { title: "Cooktown Orchid", by: "Elise McKenzie", about: "A painted traffic signal box. The orchid is Queensland's floral emblem.", from: "https://brisdailyphoto.blogspot.com/2011/08/traffic-stopping-art-number-55.html",
    sides: [[131.45, 2.9, 132.35, 2.9], [132.35, 2.9, 132.35, 2.2], [132.35, 2.2, 131.45, 2.2], [131.45, 2.2, 131.45, 2.9]].map(([x0, o0, x1, o1]) => side(P(x0, o0), P(x1, o1), 0, 1.5)) },
];
export const LISTS = { inv: INVERLOCH, moo: MOOROOKA };

// one from a piece, its sides made up as these are
export const sided = art => ({ ...art, sides: art.sides.map(s => side(...s)) });

// how far someone standing at x, z is from a side of one, along the ground
export const off = (s, x, z) => { const t = Math.max(0, Math.min(s.l, (x - s.a[0]) * s.X[0] + (z - s.a[1]) * s.X[1])); return Math.hypot(x - s.a[0] - s.X[0] * t, z - s.a[1] - s.X[1] * t); };
export const away = (art, x, z) => Math.min(...art.sides.map(s => off(s, x, z)));
// the nearest one a line from the eye lands on, of the sides that are `near` enough, and how far along the line it is. way: a unit vector. floor: the ground's height at a spot
const on = (list, floor, eye, [dx, dy, dz], near) => { let best = null;
  for (const art of list) for (const s of art.sides) { if (!near(s)) continue;
    const into = dx * s.n[0] + dz * s.n[1]; if (into > -.03) continue;  // (from its front only)
    const t = ((s.a[0] - eye.x) * s.n[0] + (s.a[1] - eye.z) * s.n[1]) / into; if (!(t > 0) || best && t >= best.t) continue;
    const x = eye.x + dx * t, z = eye.z + dz * t, u = (x - s.a[0]) * s.X[0] + (z - s.a[1]) * s.X[1], h = eye.y + dy * t - floor((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2);
    if (u > -.08 && u < s.l + .08 && h > s.lo - UNDER && h < s.hi + OVER) best = { t, art }; }
  return best; };
// which one that is on foot, of those within NEAR of where you stand
export const hit = (list, floor, you, eye, way) => on(list, floor, eye, way, s => off(s, you.x, you.z) <= NEAR)?.art || null;
// and in Sky view, from up to SKY off. pad: how wide a fingertip is, a metre off. 0 and it has to land on one; more, and it's the nearest whose front you can see, within a fingertip and 20 cm (a block's top) of the line
export const skyHit = (list, floor, eye, way, pad = 0) => { const near = s => off(s, eye.x, eye.z) < SKY; if (!pad) { const q = on(list, floor, eye, way, near); return q && q.t < SKY ? q : null; }
  let best = null, least = Infinity; const [dx, dy, dz] = way;
  for (const art of list) for (const s of art.sides) { if (!near(s) || (eye.x - s.a[0]) * s.n[0] + (eye.z - s.a[1]) * s.n[1] < -.2) continue; const g = floor((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2); let t = 0, d = Infinity;
    // (from the spot on it nearest the line to the spot on the line nearest that, and back: a dozen goes and they've met, or are as near as they get)
    for (let i = 0; i < 12; i++) { const u = Math.max(0, Math.min(s.l, (eye.x + dx * t - s.a[0]) * s.X[0] + (eye.z + dz * t - s.a[1]) * s.X[1])), x = s.a[0] + s.X[0] * u - eye.x, y = Math.max(g + s.lo, Math.min(g + s.hi, eye.y + dy * t)) - eye.y, z = s.a[1] + s.X[1] * u - eye.z; t = Math.max(0, x * dx + y * dy + z * dz); d = Math.hypot(x - dx * t, y - dy * t, z - dz * t); }
    if (t > 0 && t < SKY && d < .2 + pad * t && d < least) { least = d; best = { t, art }; } }
  return best; };

const CSS = `
.bs-art { position: absolute; z-index: 6; left: 50%; top: calc(64px + env(safe-area-inset-top)); transform: translateX(-50%); width: min(340px, calc(100% - 24px)); box-sizing: border-box; padding: 12px 14px 14px; border-radius: 16px; background: rgba(18, 24, 32, 0.95); color: #fff; pointer-events: auto; font: 500 0.92rem/1.35 var(--ui, system-ui, sans-serif); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35); }
.bs-art[hidden] { display: none; }
.bs-art .hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.bs-art .tag { display: inline-block; margin: 0 0 5px; padding: 2px 9px; border-radius: 999px; background: #ffd257; color: #221a02; font-weight: 800; font-size: 0.78rem; }
.bs-art h2 { margin: 0; font: 800 1.12rem/1.2 var(--ui, system-ui, sans-serif); color: #fff; }
.bs-art .by { margin: 4px 0 0; font-weight: 700; color: #ffe29a; }
.bs-art .in { margin: 8px 0 0; }
.bs-art .ck { margin: 10px 0 0; color: #c9d3de; font-size: 0.8rem; }
.bs-art .x { flex: none; width: 44px; height: 44px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
.bs-art button:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }
@media (max-height: 520px) { .bs-art { --l: calc(max(18px, env(safe-area-inset-left)) + 140px); --r: max(16px, env(safe-area-inset-right)); top: calc(54px + env(safe-area-inset-top)); max-height: calc(100% - 64px - env(safe-area-inset-top)); overflow: hidden auto; transform: none; left: auto; right: var(--r); width: clamp(236px, calc(100% - var(--x, 50%) - 54px - var(--r)), 320px); }
  .bs-art.left { right: auto; left: var(--l); width: clamp(236px, calc(var(--x) - 54px - var(--l)), 320px); } }`;  // (a phone on its side: beside what you tapped, at --x across the screen, not over it, and clear of the Move stick)

// root: Explore's layer; canvas: what the view is drawn on; fly: gives the view (BS.fly). It listens for nothing itself: Explore's own click and tap ask tapAt
export function install(T, m, place, { root, canvas, fly }) {
  const list = [...LISTS[place] || [], ...(T.pieces || []).flatMap(p => p.art || []).map(sided)], A = { list, art: null, sky: null, dead: false }, floor = (x, z) => m.groundAt(x, z);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const style = el("style", "", CSS), card = el("div", "bs-art"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), foot = () => !!T.walk && !T.car?.in && !fly()?.drive, far = art => { const F = fly(); return F ? away(art, F.pos.x, F.pos.z) : Infinity; };
  // (Shut one and none used to open for 15 s, so the clicks that walk you past didn't bring it back. It stopped you opening the next picture as well. Ash, 29 December 2026, of the clock's: "it only works some of the time, i think
  // its cooldown related. remove if it is". What a click counts as being on is no bigger than what's painted now (UNDER, OVER), so one on the ground in front walks you)
  A.close = () => { if (card.hidden) return false; card.hidden = true; A.art = A.sky = null; return true; };
  // across: how far over the screen you tapped, 0 to 1. On a phone on its side the card goes to whichever side has the room, so what you tapped shows beside it
  A.open = (art, across = .5) => { A.art = art; A.sky = null; card.style.setProperty("--x", `${(across * 100).toFixed(1)}%`); card.classList.toggle("left", across > .55); T.shops?.close?.(); T.sales?.close?.(); const hd = el("div", "hd"), who = el("div"), x = el("button", "x", "\u00d7"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); A.close(); });
    who.append(el("span", "tag", "Artwork"), el("h2", "", art.title), el("p", "by", `By ${art.by}`)); hd.append(who, x); card.setAttribute("aria-label", `${art.title}, by ${art.by}`);
    card.replaceChildren(hd, el("p", "in", art.about), el("p", "ck", "What you see here is our own simple version, not a copy. Go and see the real one.")); card.hidden = false; };
  // a click or a short tap at a spot on the screen: true if it was on an artwork you're within NEAR of
  A.tapAt = (sx, sy) => { const F = fly(); if (A.dead || !F || !foot() || held() || !m.getCamera || !list.some(art => far(art) <= NEAR)) { A.close(); return false; }
    const c = m.getCamera(), r = canvas.getBoundingClientRect(), f = 1 / Math.tan((m.fov ? m.fov() : 50) * Math.PI / 360), cp = Math.cos(c.pitch), fx = -Math.sin(c.yaw) * cp, fy = Math.sin(c.pitch), fz = -Math.cos(c.yaw) * cp, rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), h = r.height / 2;
    const nx = (sx - r.left - r.width / 2) / h / f, ny = -(sy - r.top - h) / h / f, d = [fx + rx * nx - fy * rz * ny, fy + (rz * fx - rx * fz) * ny, fz + rz * nx + fy * rx * ny], l = Math.hypot(...d), art = hit(list, floor, F.pos, c, d.map(v => v / l));
    if (!art || art === A.art) { A.close(); return false; } A.open(art, (sx - r.left) / r.width); return true; };  // (a click on the one that's open shuts it, and walks you there)
  A.over = (eye, way) => { const F = fly(); return !A.dead && !!F && foot() && list.some(art => far(art) <= NEAR) && ![null, A.art].includes(hit(list, floor, F.pos, eye, way)); };  // (is there one under the pointer? Only looked at)
  // a click or tap in Sky view (eye and way: the line it makes; pad: as in skyHit; clear(d): is there no building in the way for the first d metres?). It opens where you are, and shuts once the view's gone 12 m from there, or you've landed
  A.skyTap = (eye, way, pad = 0, clear = () => true) => { if (A.dead || T.walk || held()) return false; const q = skyHit(list, floor, eye, way, pad); if (!q || !clear(q.t - 1.2)) { A.close(); return false; }
    const c = m.getCamera?.(), r = canvas.getBoundingClientRect(), on = c ? Math.sin(c.pitch) * way[1] - Math.cos(c.pitch) * (Math.sin(c.yaw) * way[0] + Math.cos(c.yaw) * way[2]) : 0;  // (how far ahead the line goes, for each metre of it)
    A.open(q.art, on > .1 ? .5 + (Math.cos(c.yaw) * way[0] - Math.sin(c.yaw) * way[2]) / on / Math.tan((m.fov ? m.fov() : 50) * Math.PI / 360) * r.height / r.width / 2 : .5); A.sky = { x: eye.x, y: eye.y, z: eye.z, far: 12 }; return true; };
  let last = 0; A.frame = () => { if (!A.art || A.dead) return; const t = performance.now(); if (t - last < 250 || held()) return; last = t; const S = A.sky, p = fly()?.pos;
    if (S ? T.walk || T.car?.in || !p || Math.hypot(p.x - S.x, p.y - S.y, p.z - S.z) > S.far : !foot() || far(A.art) > LEAVE) A.close(); };
  A.dispose = () => { A.dead = true; card.remove(); style.remove(); };
  return A;
}
