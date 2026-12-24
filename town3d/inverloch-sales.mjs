// The properties for sale in Inverloch (Ash, 23 December 2026: "Add in the properties for sale with a for sale sign out the front of them. Clicking on
// it when close should offer to go to the listing on the persons chrome", and "add to layers, an ability to turn on the ability to see pink markers for
// sales from top down view"). A plain FOR SALE board out the front of each, a card with its address, price and a link to the real listing when you click
// or tap one from close by, and a pin over each from above, off until Layers turns it on.
// Which they are, their links and where the boards stand come from inverloch-sales.json, written by tools/inverloch/sales.py: change them there.
// Each board has its street number on it, so it's plain which house it's for (Ash: "right now its hard to know which of 2 properities are for sale").
// The board is a drawing of our own: no agency's logo, photos or wording, and nobody's name. Its band and its pin are in the colour of the agency it's listed with (Ash, 25 December
// 2026: "With the property listings they are all pink in Inverloch atm. Use a colour that matches the agent, update the sign and the top down icon"): LOOKS and AGENCIES, below.
// Moorooka's signs are these too, with its own list (moorooka-sales.json, written by tools/moorooka/sales.py): a list with no `houses` in it gets no detail on its houses.
import { installSaleHouses } from "./inverloch-sale-houses.mjs?v=3";  // (their houses, in a little more detail: raise this when that file changes)
export const CLOSE = 8;    // how close you have to be for its card (m from the board: it's a little way in from the footpath)
export const FREE = 30;    // and in Free view, how close the view itself has to be (m, straight to the board. Ash, 24 December 2026: "if i tap a for sale sign whilst im within 15m open it up even in free view", then "Increase the click distance on for sale by x2. No change to on foot")
export const REACH = 45;   // how far off a click on one walks you up to it (Simple controls, as for a shop)
export const ABOVE = 18;   // how high up you have to be for the pins (m over the ground)
export const BOARD = { w: 1.8, low: .75, high: 1.95, post: .09 };
const STEP = 1.35;         // the pins are made again when they'd be this many times too big or small
const DAYS = 45;           // past this, the card says the list is getting old

// what a board and its pin look like. c: the band and the top of the pin, ink: the words on it, side: down the pin, ring: round its top. The agencies' own colours, read from their
// sites and their logos on Homely, 25 December 2026. `ours` is for a listing with no agency given (all of Moorooka's). There's room on the drawing for seven
export const LOOKS = {
  ours: { c: "#e0317f", ink: "#ffffff", side: "#c2186b", ring: "#ffffff", pin: "#ff4fa3" },
  ray: { c: "#ffe206", ink: "#3a3c3e", side: "#b89f00", ring: "#3a3c3e" },
  stockdale: { c: "#d9252b", ink: "#ffffff", side: "#8f1216", ring: "#ffffff" },
  barry: { c: "#001fb9", ink: "#ffffff", side: "#001275", ring: "#ffffff" },
  realty: { c: "#1a98e8", ink: "#0b1a26", side: "#0d639b", ring: "#ffffff" },
  black: { c: "#141414", ink: "#ffffff", side: "#000000", ring: "#ffffff" },
  owner: { c: "#12b448", ink: "#07240f", side: "#0a7a2f", ring: "#ffffff" } };
export const AGENCIES = { "Ray White": "ray", "Stockdale & Leggo": "stockdale", "Barry Plant": "barry", "@realty": "realty", "Area Specialist": "black", "eXp Australia": "black", "Independent Estate Agents": "black", "For Sale By Owner": "owner" };
export const look = s => LOOKS[AGENCIES[s.agency]] || LOOKS.ours;

// a listing as it is in the file: [address, price, link, x, z, yaw (which way the board looks), the agency it's with if that's known]
export const read = file => file.sales.map(([address, price, link, x, z, yaw, agency = ""]) => ({ address, price, link, x, z, yaw, agency, nx: Math.sin(yaw), nz: Math.cos(yaw) }));
export const site = link => { try { return new URL(link).hostname.replace(/^www\./, ""); } catch { return ""; } };
export const when = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`; };
export const old = (iso, now = new Date()) => (now - new Date(iso + "T00:00:00+11:00")) / 864e5 > DAYS;

// which board a line from the eye lands on: how far along it (m) and which. way: a unit vector. (a little round the edge counts: it's a small thing to hit)
export const hit = (sales, y0, eye, [dx, dy, dz], stop = Infinity) => { let best = null;
  sales.forEach((s, i) => { if (Math.abs(s.x - eye.x) > REACH || Math.abs(s.z - eye.z) > REACH) return; const into = dx * s.nx + dz * s.nz; if (Math.abs(into) < .04) return;
    const t = ((s.x - eye.x) * s.nx + (s.z - eye.z) * s.nz) / into; if (!(t > .2) || t > REACH || t > stop + 1.5 || (best && t >= best.t)) return;
    const a = (eye.x + dx * t - s.x) * s.nz - (eye.z + dz * t - s.z) * s.nx, y = eye.y + dy * t - y0[i]; if (Math.abs(a) < BOARD.w / 2 + .25 && y > -.1 && y < BOARD.high + .3) best = { t, s, i }; });
  return best; };

// Free view: which board is under a spot on the screen, of those within FREE of the view. at: puts a point of the town on the screen, [px, py, px for a metre there], or null
// behind you. It goes by how near the tap is to the line across the middle of the board, with a fingertip's room: looking down from above, a board is only a thin line.
// seen: whether anything's in the way (a house)
export const near = (sales, y0, eye, at, sx, sy, seen = () => true) => { let best = null, mid = (BOARD.low + BOARD.high) / 2, W = BOARD.w / 2;
  sales.forEach((s, i) => { const y = y0[i] + mid; if (Math.hypot(s.x - eye.x, y - eye.y, s.z - eye.z) > FREE) return; const a = at(s.x - s.nz * W, y, s.z + s.nx * W), b = at(s.x + s.nz * W, y, s.z - s.nx * W); if (!a || !b) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], k = Math.max(0, Math.min(1, ((sx - a[0]) * ux + (sy - a[1]) * uy) / (ux * ux + uy * uy || 1))), d = Math.hypot(a[0] + ux * k - sx, a[1] + uy * k - sy);
    if (d <= Math.max(24, (a[2] + b[2]) / 2 * ((BOARD.high - BOARD.low) / 2 + .2)) && (!best || d < best.d) && seen(s, i)) best = { s, i, d }; });
  return best; };

// what goes on its board in big figures, so you know which house it's for: "12", "2/21", "7B", "Lot 2"
export const number = address => address.match(/^Lot \d+/)?.[0] || address.split(" ")[0].toUpperCase();
// the drawing the boards share: their picture (ART), then a small space for each one's number
export const SHEET = { w: 1024, h: 768, art: [256, 192], band: [256, 74], cell: [100, 50], cols: 10 };
export const tall = n => Math.min(SHEET.h, Math.ceil((SHEET.art[1] + 6 + Math.ceil(n / SHEET.cols) * (SHEET.cell[1] + 2)) / 128) * 128);  // (only as tall as this many numbers need: SHEET.h for Inverloch's 108, half that for Moorooka's 28)
export const bandAt = L => { const i = Object.values(LOOKS).indexOf(L); return i < 4 ? [i * 256, 0] : [(i - 3) * 256, 76]; };  // (each look's FOR SALE band: the first at the top of the shared picture, the rest beside it)
const cellAt = i => [2 + (i % SHEET.cols) * (SHEET.cell[0] + 2), SHEET.art[1] + 6 + Math.floor(i / SHEET.cols) * (SHEET.cell[1] + 2)];

// the boards as one shape: a white board on two posts, its picture on the side that looks at the street and plain behind
export const boards = (sales, y0) => { const P = [], C = [], U = [], H = tall(sales.length), quad = (a, b, c, d, w, uv) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) C.push(w, w, w); const [x0, t, x1, u] = uv || [600, 172, 600, 172], X = v => v / SHEET.w, Y = v => 1 - v / H; U.push(X(x0), Y(u), X(x1), Y(u), X(x1), Y(t), X(x0), Y(u), X(x1), Y(t), X(x0), Y(t)); };  // (no uv: plain white)
  sales.forEach((s, i) => { const g = y0[i], ax = s.nz, az = -s.nx, at = (a, y, o) => [s.x + ax * a + s.nx * o, g + y, s.z + az * a + s.nz * o], W = BOARD.w / 2, { low, high, post: p } = BOARD, T = .03;  // (a: to the right of you as you read it)
    { const [bx, by] = bandAt(look(s)), [w, h] = SHEET.band, [aw, ah] = SHEET.art, cut = high - (high - low) * h / ah;  // (its band in its own colour, and the rest of the picture under it)
      quad(at(-W, cut, T), at(W, cut, T), at(W, high, T), at(-W, high, T), 1, [bx + 1, by + 1, bx + w - 1, by + h - 1]); quad(at(-W, low, T), at(W, low, T), at(W, cut, T), at(-W, cut, T), 1, [0, h + 3, aw, ah]); }
    { const [x, y] = cellAt(i), n = .5, h0 = low + .24, h1 = low + .74; quad(at(-n, h0, T + .012), at(n, h0, T + .012), at(n, h1, T + .012), at(-n, h1, T + .012), 1, [x + 1, y + 1, x + SHEET.cell[0] - 1, y + SHEET.cell[1] - 1]); } quad(at(W, low, -T), at(-W, low, -T), at(-W, high, -T), at(W, high, -T), .92);
    quad(at(-W, high, T), at(W, high, T), at(W, high, -T), at(-W, high, -T), .96); quad(at(-W, low, -T), at(W, low, -T), at(W, low, T), at(-W, low, T), .7);
    quad(at(W, low, T), at(W, low, -T), at(W, high, -T), at(W, high, T), .85); quad(at(-W, low, -T), at(-W, low, T), at(-W, high, T), at(-W, high, -T), .85);
    for (const c of [-W + .12, W - .12]) { const l = c - p / 2, r = c + p / 2, f = -T, b = -T - p, lo = -.4, hi = high + .08;  // (the posts stand behind the board, and into the ground so there's no gap on a slope)
      quad(at(l, lo, f), at(r, lo, f), at(r, hi, f), at(l, hi, f), .95); quad(at(r, lo, b), at(l, lo, b), at(l, hi, b), at(r, hi, b), .82);
      quad(at(r, lo, f), at(r, lo, b), at(r, hi, b), at(r, hi, f), .88); quad(at(l, lo, b), at(l, lo, f), at(l, hi, f), at(l, hi, b), .88); quad(at(l, hi, f), at(r, hi, f), at(r, hi, b), at(l, hi, b), 1); } });
  return { positions: new Float32Array(P), colors: new Float32Array(C), uvs: new Float32Array(U) }; };

// the pins: a cone standing on its point out the front, with a flat top in a ring, in its agency's colour. r: how wide (m). One shape, coloured corner by corner.
// Where two overlap their tops are kept a tenth of a pin apart, so that two colours never lie in the same space and flicker. tops: how high each one came out
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
export const pins = (sales, y0, r) => { const positions = [], colors = [], tops = [], N = 14, H = Math.max(9, r * 2.4), gap = r * .1, ring = Array.from({ length: N + 1 }, (_, i) => [Math.sin(i / N * 2 * Math.PI), Math.cos(i / N * 2 * Math.PI)]);
  const add = (c, ...p) => { positions.push(...p); for (let i = 0; i < p.length; i += 3) colors.push(...c); };
  sales.forEach((s, i) => { const y = y0[i], L = look(s), top = rgb(L.pin || L.c), side = rgb(L.side), edge = rgb(L.ring), by = tops.filter((_, j) => Math.hypot(sales[j].x - s.x, sales[j].z - s.z) < r * 2).sort((a, b) => a - b); let t = y + H; for (const v of by) if (Math.abs(v - t) < gap) t = v + gap * 1.001; tops.push(t);
    for (let k = 0; k < N; k++) { const [a, b] = ring[k], [c, d] = ring[k + 1], q = r * .76;
      add(side, s.x, y, s.z, s.x + c * r, t, s.z + d * r, s.x + a * r, t, s.z + b * r);
      add(edge, s.x + a * q, t, s.z + b * q, s.x + a * r, t, s.z + b * r, s.x + c * r, t, s.z + d * r, s.x + a * q, t, s.z + b * q, s.x + c * r, t, s.z + d * r, s.x + c * q, t, s.z + d * q);
      add(top, s.x, t, s.z, s.x + a * q, t, s.z + b * q, s.x + c * q, t, s.z + d * q); } });
  return { positions: new Float32Array(positions), colors: new Float32Array(colors), tops, H }; };

const CSS = `
.bs-sale { position: absolute; z-index: 6; left: 50%; top: calc(64px + env(safe-area-inset-top)); transform: translateX(-50%); width: min(340px, calc(100% - 24px)); box-sizing: border-box; padding: 12px 14px 14px; border-radius: 16px; background: rgba(18, 24, 32, 0.95); color: #fff; pointer-events: auto; font: 500 0.92rem/1.35 var(--ui, system-ui, sans-serif); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35); }
.bs-sale[hidden] { display: none; }
.bs-sale .hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.bs-sale .tag { display: inline-block; margin: 0 0 5px; padding: 2px 9px; border-radius: 999px; background: #ff4fa3; color: #1a0610; font-weight: 800; font-size: 0.78rem; }
.bs-sale h2 { margin: 0; font: 800 1.12rem/1.2 var(--ui, system-ui, sans-serif); color: #fff; }
.bs-sale .pr { margin: 4px 0 0; font-weight: 700; color: #ffd0e5; }
.bs-sale .ag { margin: 4px 0 0; color: #c9d3de; }
.bs-sale .in { margin: 8px 0 0; }
.bs-sale .x { flex: none; width: 44px; height: 44px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
.bs-sale a { display: flex; align-items: center; justify-content: center; min-height: 44px; margin: 12px 0 0; box-sizing: border-box; padding: 0 14px; border-radius: 999px; background: #fff; color: #101820; font-weight: 700; text-decoration: none; }
.bs-sale .ck { margin: 10px 0 0; color: #c9d3de; font-size: 0.8rem; }
.bs-sale a:focus-visible, .bs-sale button:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }
@media (max-height: 520px) { .bs-sale { top: calc(54px + env(safe-area-inset-top)); width: min(320px, calc(100% - 330px)); min-width: 260px; } }`;

// root: Explore's layer; canvas: what the view is drawn on; fly: gives the view (BS.fly); free: takes you to Free view; toast: a word on the screen
export function installSales(T, m, file, { root, canvas, fly, free, toast, now = () => new Date() }) {
  const list = read(file), y0 = list.map(s => m.groundAt(s.x, s.z)), I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], P = { list, dead: false, sale: null, on: false }, ours = !list.some(s => s.agency);  // (ours: a town whose list doesn't say who each is with, so they're all pink)
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const paint = () => { const c = document.createElement("canvas"); c.width = SHEET.w; c.height = tall(list.length); const g = c.getContext("2d"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 50px Arial, Helvetica, sans-serif"; for (const L of Object.values(LOOKS)) { const [x, y] = bandAt(L); g.fillStyle = L.c; g.fillRect(x, y, ...SHEET.band); g.fillStyle = L.ink; g.fillText("FOR SALE", x + 128, y + 39, 236); }
    g.fillStyle = "#33414e"; g.font = "bold 19px Arial, Helvetica, sans-serif"; g.fillText("Tap for the listing", 128, 173, 236);
    g.fillStyle = "#1f2a33"; list.forEach((s, i) => { const [x, y] = cellAt(i), t = number(s.address); let px = 50; do g.font = `bold ${px}px Arial, Helvetica, sans-serif`; while (g.measureText(t).width > SHEET.cell[0] - 6 && (px -= 2) > 16); g.fillText(t, x + SHEET.cell[0] / 2, y + SHEET.cell[1] / 2 + 2); }); return c; };
  // (a little light of their own, so the half of them that face away from the sun can still be read)
  const stand = () => m.addParts([{ ...boards(list, y0), map: paint(), roughness: .8, matrix: I4, onMesh: M => { const t = M.material; if (t?.emissive) { t.emissive.setRGB(.34, .34, .34); t.emissiveMap = t.map; t.needsUpdate = true; } } }]); let stood = stand();

  // their houses. The signs still stand if this fails
  if (file.houses) try { P.houses = installSaleHouses(T, m, file, { eye: () => fly()?.pos, signs: list }); } catch (e) { P.houses = null; console.warn("Inverloch: the detail on the houses for sale could not be added", e); }

  // ---- the card
  const style = el("style", "", CSS), card = el("div", "bs-sale"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), foot = () => !!T.walk && !T.car?.in && !fly()?.drive, off = s => { const F = fly(); return F ? Math.hypot(F.pos.x - s.x, F.pos.z - s.z) : Infinity; };
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.sale = null; return true; };
  P.open = s => { P.sale = s; P.board = false; const hd = el("div", "hd"), who = el("div"), x = el("button", "x", "\u00d7"), a = el("a", "", "Open the listing"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); P.close(); });
    const L = look(s), tag = el("span", "tag", "For sale"), pr = el("p", "pr", s.price || "No price on the listing"); who.append(tag, el("h2", "", s.address), pr);
    if (s.agency) { tag.setAttribute("style", `background:${L.c};color:${L.ink};box-shadow:0 0 0 1px rgba(255,255,255,.45)`); pr.setAttribute("style", "color:#fff"); who.append(el("p", "ag", `Listed with ${s.agency}`)); } hd.append(who, x); a.href = s.link; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); card.setAttribute("aria-label", `For sale: ${s.address}`);
    const come = T.openHouse?.address === s.address ? [el("p", "in", "This one's open: walk in the front door and look round.")] : [];  // (inverloch-open-house.mjs)
    card.replaceChildren(hd, ...come, a, el("p", "ck", `Opens ${site(s.link)} in your browser. Price as listed on ${when(file.checked)}${old(file.checked, now()) ? ", which is a while ago now, so it may have changed or sold" : "; it may have changed since"}. The house here is only a rough model: the listing shows the real one.`)); card.hidden = false; };
  // a click with Simple controls (F.on.clickGo): close by it opens the card, further off it says where to walk to. null if it missed them all
  P.tap = (eye, way, stop) => { if (P.dead || held()) return null; const q = hit(list, y0, eye, way, stop); if (!q) { P.close(); return null; }
    if (off(q.s) > CLOSE) { P.close(); return { sale: q.s, go: { x: q.s.x + q.s.nx * 3.6, z: q.s.z + q.s.nz * 3.6 } }; } P.open(q.s); return { sale: q.s, go: null }; };
  // Free view (tapAt, below): the board under a tap, if the view is within FREE of it and no building is in the way (its walls, from the town's own map of them, taken as 3 m high with the roof rising in from there)
  const away = s => { const c = m.getCamera?.(); return c && c.x != null ? Math.hypot(c.x - s.x, c.y - y0[list.indexOf(s)] - 1.35, c.z - s.z) : Infinity; };
  P.boardAt = (sx, sy) => { const c = m.getCamera?.(); if (!c || c.yaw == null) return null; const b = canvas.getBoundingClientRect(), W = b.width, H = b.height, t = Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch);
    const at = (x, y, z) => { const vx = x - c.x, vy = y - c.y, vz = z - c.z, z1 = sn * vx + cs * vz, z2 = -sp * vy + cp * z1; if (z2 > -.5) return null; const k = H / 2 / -z2 / t; return [b.left + W / 2 + (cs * vx - sn * vz) * k, b.top + H / 2 - (cp * vy + sp * z1) * k, k]; };
    const walls = T.invStatic?.wholeTown ? (x, z) => T.invStatic.depth(x, z, 0, 0, .1) : (x, z) => m.solidAt?.(x, z) ? 2 : 0;  // (how far in from its edge. The map has the parked cars in it too, and you see over those: nothing's a building till you're 1.3 m in)
    const seen = (s, i) => { const y = y0[i] + 1.35, n = Math.ceil(Math.hypot(s.x - c.x, y - c.y, s.z - c.z) / .4); for (let j = 1; j < n; j++) { const f = j / n, x = c.x + (s.x - c.x) * f, z = c.z + (s.z - c.z) * f, q = walls(x, z); if (q > 1.3 && c.y + (y - c.y) * f < m.groundAt(x, z) + 3 + Math.min(2, q * .35)) return false; } return true; };
    return near(list, y0, c, at, sx, sy, seen)?.s || null; };
  // a click or a short tap with any controls, at a spot on the screen: only for a board you're close to
  P.tapAt = (sx, sy) => { if (!P.dead && !T.walk) { if (P.on || held() || quiet()) return false; const s = P.boardAt(sx, sy); if (s) { P.open(s); P.board = true; } else P.close(); return !!s; }  // (Free view. With the pins on, pu below does it)
    if (P.dead || !foot() || held() || !m.getCamera || !list.some(s => off(s) < CLOSE)) { P.close(); return false; }
    const c = m.getCamera(), r = canvas.getBoundingClientRect(), f = 1 / Math.tan((m.fov ? m.fov() : 50) * Math.PI / 360), cp = Math.cos(c.pitch), fx = -Math.sin(c.yaw) * cp, fy = Math.sin(c.pitch), fz = -Math.cos(c.yaw) * cp, rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), h = r.height / 2;
    const nx = (sx - r.left - r.width / 2) / h / f, ny = -(sy - r.top - h) / h / f, d = [fx + rx * nx - fy * rz * ny, fy + (rz * fx - rx * fz) * ny, fz + rz * nx + fy * rx * ny], l = Math.hypot(...d), q = hit(list, y0, c, d.map(v => v / l));
    if (!q || off(q.s) > CLOSE) { P.close(); return false; } P.open(q.s); return true; };

  // ---- the pins, from above. Made when you're up there with the layer on, again when you've gone much higher or lower, and never under a thumb
  let parts = null, size = 0, tops = [];
  const drop = () => { if (parts) { parts.remove(); parts = null; } size = 0; }, up = () => { const c = m.getCamera?.(); return c && c.x != null ? c.y - m.groundAt(c.x, c.z) : 0; };
  const lay = () => { const h = up(); if (!P.on || h < ABOVE * (parts ? .85 : 1)) { drop(); return; } const r = Math.max(2.2, Math.min(100, h * .026)); if (parts && r < size * STEP && r > size / STEP) return;
    drop(); size = r; const g = pins(list, y0, r); tops = g.tops; parts = m.addParts([{ positions: g.positions, colors: g.colors, unlit: true, doubleSide: true, matrix: I4 }]); };
  // which pin is at a spot on the screen: the nearest whose top is within a fingertip of it
  P.pinAt = (sx, sy) => { const c = parts && m.getCamera?.(); if (!c || c.yaw == null) return null; const b = canvas.getBoundingClientRect(), W = b.width, H = b.height, t = Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch); let best = null;
    list.forEach((s, i) => { const vx = s.x - c.x, vy = tops[i] - c.y, vz = s.z - c.z, x1 = cs * vx - sn * vz, z1 = sn * vx + cs * vz, z2 = -sp * vy + cp * z1; if (z2 > -.5) return;
      const px = b.left + (x1 / -z2 / (t * W / H) + 1) / 2 * W, py = b.top + (1 - (cp * vy + sp * z1) / -z2 / t) / 2 * H, d = Math.hypot(px - sx, py - sy), near = Math.max(20, size / -z2 / t * H / 2); if (d < near && (!best || d < best.d)) best = { s, d }; });
    return best?.s || null; };
  // (listened for only while the layer is on and you're in Free view, passively: they can never hold a thumb up. One short tap with nothing else down)
  const downs = new Map(), quiet = () => T.walk || document.body.classList.contains("bsadmin") || !!document.querySelector(".bs-town-list:not([hidden])"), mine = t => t === canvas || t?.id === "bsGl" || (t?.tagName === "CANVAS" && !!t.closest?.("#bsTown"));
  const pd = e => { if (mine(e.target) && !quiet()) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), n: downs.size }); else downs.delete(e.pointerId); }, pc = e => downs.delete(e.pointerId);
  const pu = e => { const d = downs.get(e.pointerId); downs.delete(e.pointerId); if (!d || d.n || downs.size || quiet() || performance.now() - d.t > 500 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return; const s = P.pinAt(e.clientX, e.clientY), sign = s || held() ? null : P.boardAt(e.clientX, e.clientY); if (s) P.open(s); else if (sign) { P.open(sign); P.board = true; } else P.close(); };
  const listen = yes => { const o = { capture: true, passive: true }, f = yes ? addEventListener : removeEventListener; f("pointerdown", pd, o); f("pointerup", pu, o); f("pointercancel", pc, o); downs.clear(); };
  P.show = want => { if (P.dead || want === P.on) return; P.on = want; listen(want); if (!want) { drop(); return; } if (T.walk) { free?.(); } toast?.(`${list.length} properties for sale. ${ours ? "The pink pins show from above" : "The pins show from above, each in its agent's colour"}: tap one for its listing.`); };
  // the line for it in Layers (services.mjs, ctx.more)
  const [w1, w2] = ours ? ["A pink pin on the", ""] : ["A pin on the", ", in its agent's colour: yellow is Ray White, red Stockdale & Leggo, dark blue Barry Plant, light blue @realty, black the smaller agencies and green a sale by the owner"];
  P.layer = { id: "sale", name: "For sale", what: `${w1} ${list.length} properties listed for sale, seen from above${w2}. Tap one for its listing. Checked ${when(file.checked)}.`, head: "Property", colour: ours ? "#ff4fa3" : `conic-gradient(${["ray", "stockdale", "barry", "realty"].map((k, i) => `${LOOKS[k].c} ${i * 90}deg ${i * 90 + 90}deg`).join(", ")})`, on: () => P.on, toggle: () => P.show(!P.on) };

  let last = 0;  // (four times a second, and never under a thumb)
  P.frame = () => { P.houses?.frame(); const t = performance.now(); if (P.dead || t - last < 250 || held()) return; last = t; if (P.on || parts) lay(); if (P.sale && T.walk && (!foot() || off(P.sale) > CLOSE + 4)) P.close(); else if (P.sale && P.board && !T.walk && away(P.sale) > FREE + 6) P.close(); };
  // a computer has changed to its sharper town: in Moorooka the ground's up to 30 cm different there, so the boards and pins go on that. Nothing's touched where it's the same (Inverloch, and any phone)
  P.swapped = () => { if (P.dead) return; const now = list.map(s => m.groundAt(s.x, s.z)); if (now.every((y, i) => Math.abs(y - y0[i]) < .02)) return; y0.splice(0, y0.length, ...now); stood?.remove?.(); stood = stand(); if (parts) { drop(); lay(); } };
  P.dispose = () => { P.dead = true; P.houses?.dispose(); if (P.on) listen(false); parts = null; card.remove(); style.remove(); };
  return P;
}
