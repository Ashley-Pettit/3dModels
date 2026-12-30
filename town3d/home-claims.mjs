// "Claim this as my house", in Layers (Ash, 28 December 2026: "Allow a person to claim a house as their. First name only, no verification for now. In layers, claim this as my
// house", and "they should also have a button or information about it that indicates something like, why does my house not look like my real house? And it should explain that building
// houses takes time and effort, and if they'd like, they can put in a request for them to update their house").
// You stand out the front of it, press it and type a first name, and a little house-shaped sign goes in there: "Sam's house". Everyone who plays sees it. Inverloch and Moorooka.
// Or you walk up and press its front door, from 2 m or closer (Ash, the same day: "I also want to be able to claim by pressing on the front door from within 2m"): front-doors.mjs knows where those are.
//
// It puts a first name on a real home, where anyone can see it, and nobody checks who's who. So:
//   - a first name is all it takes. One word, letters only: anything more typed is dropped, and a claim that comes in with more isn't shown.
//   - anyone can take a name off, with two taps on the sign: whoever put it there, or whoever lives there and didn't. It's gone for everyone, and from what's kept, straight away.
//   - there's no street address with it anywhere.
//   - it isn't in the iPhone app, which sends nothing you type to other players.
// Claims go to Ash's Worker with the noticeboard's posts (tools/posts-worker), which keeps them till they're taken off (/kept/homes; a file on GitHub till 29 December 2026).
// Two kinds of post: {k:"h", g: town, n: name, x, z, y: which way the sign looks} and {k:"hx", h: the claim's id}, which takes it off.
// Asking for a house to be updated writes an email to Ash in your own email app, as "make this house high res" does on a for sale sign: nothing you type there is kept in the game.
import { read, press, cleared, within } from "./front-doors.mjs?v=3";

export const POSTS = "https://explore-posts.ashley-98e.workers.dev/explore-inverloch-board-v7k3q", KEPT = "https://explore-posts.ashley-98e.workers.dev/kept/homes";
export const TO = "Ashley@digital380.com.au", LONGEST = 14, MOST = 140;  // (MOST: signs drawn in a town, the newest ones)
export const APART = 6;    // two signs are never closer than this (m): nearer, it's the same house
export const SIGHT = 32;   // how far off the house in front of you can be when you claim it (m)
export const CLOSE = 6;    // how close you have to be to open a sign's card (m)
export const REACH = 40;   // how far off a click on one walks you up to it
export const SIGN = { w: .92, wall: .44, roof: .2, low: .72, post: .07, thick: .045 };
const COLOURS = ["#1f4e79", "#0f766e", "#a63d2f", "#2f6b3a", "#6b3a78", "#9a5b13"];
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

// the first name in what was typed: "sam smith" -> "Sam", "SAM" -> "Sam", "12 High St" -> ""
export const firstName = raw => { const w = String(raw ?? "").normalize("NFC").trim().split(/[\s,./\\_|:;]+/)[0].replace(/\u2019/g, "'"); if (/[^\p{L}\p{M}'-]/u.test(w)) return "";
  let s = [...w.replace(/^['-]+|['-]+$/g, "")].slice(0, LONGEST).join("").replace(/['-]+$/, ""); if (!s) return ""; if (s.length > 2 && s === s.toLocaleUpperCase("en-AU")) s = s.toLocaleLowerCase("en-AU");
  const [a, ...rest] = [...s]; return a.toLocaleUpperCase("en-AU") + rest.join(""); };
export const says = name => `${name}'s house`;
export const same = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < APART;

// the houses that are claimed, from every post there is, in any order: [{id, time, n, x, z, y}], the oldest first. ok: whether a name can be shown (the swear words). A second claim
// on a house that has one doesn't count until the first is taken off
export const settle = (posts, town, ok = () => true) => { const all = new Map(), off = new Set();
  for (const ev of posts) { let b = ev; if (ev && ev.message !== undefined) { try { b = JSON.parse(ev.message); } catch { continue; } } if (!b || typeof b !== "object") continue; const id = String(ev.id || ""), time = +ev.time || 0;
    if (b.k === "hx" && typeof b.h === "string") { off.add(b.h); continue; } if (b.k !== "h" || b.g !== town || !/^[\w-]{4,40}$/.test(id) || !time) continue;
    const c = { id, time, n: b.n, x: b.x, z: b.z, y: b.y }; if (typeof c.n !== "string" || !c.n || firstName(c.n) !== c.n || !ok(c.n) || ![c.x, c.z, c.y].every(Number.isFinite) || Math.max(Math.abs(c.x), Math.abs(c.z)) > 9000) continue; all.set(id, c); }
  const out = []; for (const c of [...all.values()].sort((a, b) => a.time - b.time || (a.id < b.id ? -1 : 1))) if (!off.has(c.id) && !out.some(o => same(o, c))) out.push(c); return out; };

// how far a spot is from the edge of the nearest road, from the town's own list of them (T.roadsAll): below 0 it's on one
export const kerb = (roads, x, z) => { let best = Infinity; for (const r of roads || []) { if (r.cls > 5 || r.wd < 3) continue; const p = r.pts; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = dx * dx + dz * dz; if (!L) continue;
  if (Math.min(p[i], p[i + 2]) - 40 > x || Math.max(p[i], p[i + 2]) + 40 < x || Math.min(p[i + 1], p[i + 3]) - 40 > z || Math.max(p[i + 1], p[i + 3]) + 40 < z) continue; const t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / L)); best = Math.min(best, Math.hypot(x - p[i] - dx * t, z - p[i + 1] - dz * t) - r.wd / 2); } } return best; };

// where the sign goes for someone standing at x, z and looking along yaw: { x, z, y } or { why: "house" (there's none in front of you) or "close" (you're right up against it) }.
// It's a couple of steps in front of you, on the house's side of the road, looking back at you. wall(x, z): whether there's a building there
export const place = ({ x, z, yaw }, wall, roads) => { const go = a => { const ux = -Math.sin(a), uz = -Math.cos(a); for (let d = .4; d <= SIGHT; d += .4) if (wall(x + ux * d, z + uz * d)) return { ux, uz, d }; return null; };
  let f = null; for (const o of [0, .14, -.14, .3, -.3, .5, -.5]) { const q = go(yaw + o); if (q && (!f || q.d < f.d - 4)) f = q; if (f && !o) break; } if (!f) return { why: "house" }; if (f.d < 1.8) return { why: "close" };
  let s = Math.min(2.2, f.d - .9); while (s < f.d - 1.3 && kerb(roads, x + f.ux * s, z + f.uz * s) < 1.4) s += .4; return { x: x + f.ux * s, z: z + f.uz * s, y: Math.atan2(-f.ux, -f.uz) }; };

// and for someone who's pressed the front door: a few steps out from it and to one side of the way in, looking the same way as the door. clear(x, z): whether there's room for it there. you: where you are, so it doesn't
// come up under you
export const beside = ([x, z], [ox, oz], clear, roads, you) => { let far = null; for (const f of [3, 2.4, 3.6, 1.8, 1.3]) for (const k of [1.5, -1.5, 2.3, -2.3, .9, -.9]) { const q = { x: x + ox * f + oz * k, z: z + oz * f - ox * k, y: Math.atan2(ox, oz) }; if (!clear(q.x, q.z) || kerb(roads, q.x, q.z) < 1.2) continue; if (Math.hypot(q.x - you.x, q.z - you.z) > .9) return q; far ||= q; }
  return far || { x: x + ox * 1.3, z: z + oz * 1.3, y: Math.atan2(ox, oz) }; };

// which sign a line from the eye lands on: { c, i, t: how far along it }. way: a unit vector
export const hit = (list, y0, eye, [dx, dy, dz], stop = Infinity) => { let best = null; list.forEach((c, i) => { const vx = c.x - eye.x, vz = c.z - eye.z, flat = dx * dx + dz * dz; if (Math.hypot(vx, vz) > REACH || !flat) return; const t = (vx * dx + vz * dz) / flat; if (!(t > .1) || t > stop + 1 || (best && t >= best.t)) return;
  const off = Math.hypot(eye.x + dx * t - c.x, eye.z + dz * t - c.z), y = eye.y + dy * t - y0[i]; if (off < SIGN.w / 2 + .15 && y > -.1 && y < SIGN.low + SIGN.wall + SIGN.roof + .2) best = { c, i, t }; }); return best; };

// the words on the signs, in one picture: five across. How wide and tall each one's piece is, and where it is
export const CELL = [204, 140], sheet = n => [CELL[0] * 5, CELL[1] * Math.ceil((n + 1) / 5)], cell = i => [i % 5 * CELL[0], Math.floor(i / 5) * CELL[1]];
// (and the last piece is squares of plain colour, for the post, the edges and the roofs. They're in the picture, not put on the shape, because the picture's what's given a little light of its own)
const WOOD = "#8a6a4a", EDGE = "#cfc7b6", PLAIN = [WOOD, EDGE, ...COLOURS], SQUARE = 24, square = i => [6 + i % 6 * 32, 6 + Math.floor(i / 6) * 32];
export const colour = c => COLOURS[[...c.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % COLOURS.length];
// the signs as one shape: a board the shape of a house, the same on both sides, two pieces of coloured roof on it, and a post
export const signs = (list, y0) => { const P = [], C = [], U = [], [W, H] = sheet(list.length), [px, py] = cell(list.length), flat = Object.fromEntries(PLAIN.map((h, i) => { const [a, b] = square(i); return [h, [(px + a + SQUARE / 2) / W, 1 - (py + b + SQUARE / 2) / H]]; })), { w, wall, roof, low, post, thick } = SIGN, tall = wall + roof;
  list.forEach((c, i) => { const g = y0[i], sn = Math.sin(c.y), cs = Math.cos(c.y), at = (a, y, o) => [c.x + cs * a + sn * o, g + y, c.z - sn * a + cs * o], [cx, cy] = cell(i), h = w / 2, T = thick / 2;
    // (col: which plain colour, and how bright. uv: or its own piece of the picture)
    const tri = (q, [hex, k], uv) => { q.forEach((v, j) => { P.push(...v); C.push(k, k, k); U.push(...(uv ? uv[j] : flat[hex])); }); }, quad = (a, b, d, e, col, uv) => { tri([a, b, d], col, uv && [uv[0], uv[1], uv[2]]); tri([a, d, e], col, uv && [uv[0], uv[2], uv[3]]); };
    const uv = (a, y) => [(cx + 2 + (a + h) / w * (CELL[0] - 4)) / W, 1 - (cy + 2 + (1 - y / tall) * (CELL[1] - 4)) / H], one = [null, 1], edge = [EDGE, .9], wood = [WOOD, 1], dark = [WOOD, .78], top = [colour(c), 1], under = [colour(c), .7];
    for (const s of [1, -1]) { const p = (a, y) => at(a * s, low + y, T * s), q = (a, y) => uv(a, y);  // (each side reads the right way round)
      quad(p(-h, 0), p(h, 0), p(h, wall), p(-h, wall), one, [q(-h, 0), q(h, 0), q(h, wall), q(-h, wall)]); tri([p(-h, wall), p(h, wall), p(0, tall)], one, [q(-h, wall), q(h, wall), q(0, tall)]);
      quad(at(h * s, low, T * s), at(h * s, low, -T * s), at(h * s, low + wall, -T * s), at(h * s, low + wall, T * s), edge); }
    quad(at(-h, low, -T), at(h, low, -T), at(h, low, T), at(-h, low, T), dark);
    // the roof: a slab down each side, over the board's edges and a little past them
    const D = .075, over = .06, k = roof / h, up = .045; for (const s of [1, -1]) { const e = h + over, y1 = low + tall + .004, y2 = y1 - k * e, p = (a, y, o) => at(a * s, y, o * s); quad(p(0, y1 + up, D), p(e, y2 + up, D), p(e, y2 + up, -D), p(0, y1 + up, -D), top); quad(p(0, y1, -D), p(e, y2, -D), p(e, y2, D), p(0, y1, D), under);
      quad(p(0, y1, D), p(e, y2, D), p(e, y2 + up, D), p(0, y1 + up, D), top); quad(p(e, y2, -D), p(0, y1, -D), p(0, y1 + up, -D), p(e, y2 + up, -D), top); quad(p(e, y2, D), p(e, y2, -D), p(e, y2 + up, -D), p(e, y2 + up, D), under); }
    // the post, into the ground so there's no gap on a slope, and stopping just inside the board
    { const r = post / 2, lo = -.35, hi = low + .02; for (const [ax, az, bx, bz, col] of [[-r, r, r, r, wood], [r, r, r, -r, dark], [r, -r, -r, -r, wood], [-r, -r, -r, r, dark]]) quad(at(ax, lo, az), at(bx, lo, bz), at(bx, hi, bz), at(ax, hi, az), col); } });
  return { positions: new Float32Array(P), colors: new Float32Array(C), uvs: new Float32Array(U) }; };

// asking for a house to be updated: the email. What's still missing from it, or null
export const OK = "This is my home, or I have its owner's OK, and I'm happy for its outside to be shown here.";
export const missing = ({ name, like, sure }) => !firstName(name) ? ["name", "Add your first name."] : String(like || "").trim().length < 8 ? ["like", "Say what it looks like now, in a few words."] : !sure ? ["sure", "Tick the box if it's your home."] : null;
export const email = ({ name, like, town, link }) => { const subject = `House update: ${says(firstName(name))}, ${town}`, body = ["Please update my house in Explore.", "", `First name: ${firstName(name)}`, `Town: ${town}`, ...(link ? [`Where it is: ${link}`] : []), "", "What it looks like now:", String(like).trim(), "", OK, "",
  "Photos of the front help a lot: please attach one or two.", ""].join("\r\n"); return { subject, body, href: `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` }; };

const CSS = `
.bs-home { position: absolute; z-index: 6; left: 50%; top: calc(64px + env(safe-area-inset-top)); transform: translateX(-50%); width: min(350px, calc(100% - 24px)); max-height: calc(100% - 76px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); overflow: auto; box-sizing: border-box; padding: 12px 14px 14px; border-radius: 16px; background: rgba(18, 24, 32, 0.95); color: #fff; pointer-events: auto; font: 500 0.92rem/1.4 var(--ui, system-ui, sans-serif); box-shadow: 0 8px 26px rgba(0, 0, 0, 0.35); }
.bs-home[hidden] { display: none; }
.bs-home .hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.bs-home h2 { margin: 3px 0 0; font: 800 1.12rem/1.25 var(--ui, system-ui, sans-serif); color: #fff; }
.bs-home p { margin: 8px 0 0; } .bs-home .ck { color: #c9d3de; font-size: 0.82rem; }
.bs-home .x { flex: none; width: 44px; height: 44px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
.bs-home label.line { display: block; margin: 10px 0 0; font-weight: 700; }
.bs-home input[type=text], .bs-home textarea { display: block; width: 100%; min-height: 44px; margin-top: 4px; box-sizing: border-box; padding: 9px 12px; border: 1px solid rgba(255, 255, 255, 0.55); border-radius: 10px; background: rgba(255, 255, 255, 0.1); color: #fff; font: 500 16px/1.35 var(--ui, system-ui, sans-serif); resize: vertical; } .bs-home textarea { min-height: 84px; }
.bs-home input::placeholder, .bs-home textarea::placeholder { color: rgba(255, 255, 255, 0.62); }
.bs-home label.pick { display: flex; flex-flow: row nowrap; align-items: flex-start; gap: 10px; min-height: 44px; box-sizing: border-box; padding: 10px 2px 4px; cursor: pointer; } .bs-home label.pick input { flex: none; width: 22px; height: 22px; margin: 0; accent-color: #ffd257; } .bs-home label.pick span { flex: 1; min-width: 0; }
.bs-home .go { display: block; width: 100%; min-height: 48px; margin: 10px 0 0; box-sizing: border-box; padding: 8px 14px; border: 0; border-radius: 999px; background: #ffd257; color: #1b1830; font: 750 0.98rem/1.25 var(--ui, system-ui, sans-serif); cursor: pointer; }
.bs-home .go.two { background: rgba(255, 255, 255, 0.14); color: #fff; } .bs-home .go:disabled { opacity: .6; cursor: default; }
.bs-home .bad { color: #ffc9c9; font-weight: 700; } .bs-home .bad:empty { display: none; }
.bs-home button:focus-visible, .bs-home input:focus-visible, .bs-home textarea:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }
@media (max-height: 520px) { .bs-home { top: calc(54px + env(safe-area-inset-top)); width: min(340px, calc(100% - 330px)); min-width: 270px; } }`;

// everything there is about the town's claims: what's been kept, then the last day's posts. Asked for as the town loads. null: neither came
export const ask = async (get = fetch) => { const o = () => ({ cache: "no-store", signal: AbortSignal.timeout?.(9000) }), [kept, live] = await Promise.allSettled([get(`${KEPT}?t=${Math.floor(Date.now() / 60000)}`, o()).then(r => r.ok ? r.json() : r.status === 404 ? {} : Promise.reject(new Error(r.status))),
  get(`${POSTS}/json?poll=1&since=all`, o()).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status)))]); if (kept.status !== "fulfilled" && live.status !== "fulfilled") return null; const out = [];
  if (kept.status === "fulfilled") { for (const c of kept.value.h || []) out.push({ k: "h", ...c }); for (const h of kept.value.x || []) out.push({ k: "hx", h, id: h, time: 1 }); }
  if (live.status === "fulfilled") for (const l of live.value.split("\n")) { if (!l.trim()) continue; try { const ev = JSON.parse(l); if (ev.event === "message") out.push(ev); } catch {} } out.whole = kept.status === "fulfilled" && live.status === "fulfilled"; return out; };

// town: its short name (inv, moo) and what it's called. posts: what ask() found, or a promise of it. ok: whether a name can be shown. link(at): the address that opens the town at a spot. dry: nothing is sent (a scripted browser). bright: a town whose model can't give the signs a light of their own (Moorooka's)
export function installClaims(T, m, { town, called, root, canvas, fly, toast, posts, ok = () => true, link = () => null, playing = () => false, shut = () => {}, goTo, others = () => [], shop = () => false, left = null, drawn = [], bright = false, dry = false, get = fetch }) {
  const P = { dead: false, list: [], open: null, due: false }, KEY = `an-house-${town}`, seen = []; let y0 = [], part = null, asked = performance.now(), from = null;
  const mine = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } }, keep = c => { try { c ? localStorage.setItem(KEY, JSON.stringify(c)) : localStorage.removeItem(KEY); } catch {} };
  P.mine = () => { const c = mine(); return c && P.list.find(q => q.id === c.id) || null; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const held = () => !!fly()?.joys?.some(j => j.held()), foot = () => !!T.walk && !T.car?.in && !fly()?.drive, off = c => { const F = fly(); return F ? Math.hypot(F.pos.x - c.x, F.pos.z - c.z) : Infinity; };
  const own = drawn.map(r => r.flat()), wall = (x, z) => { const S = T.invStatic; return S?.wholeTown ? S.depth(x, z, 0, 0, .1) > 1.1 || within(own, x, z) : !!m.solidAt?.(x, z); };  // (Inverloch's map has the parked cars, posts and fences in it too: a building's what you can get more than a metre into. A porch isn't, so a home that's drawn by hand goes by its outline as well)

  // ---- front doors
  // The town's own list of buildings is kept as the traffic reads it (P.know, so nothing more is fetched) and only taken in the first time you press a wall. left: which plain houses Inverloch's model was told to
  // leave out, [spots, polygons]. drawn: homes drawn by hand where the town had a shop or nothing at all, as rings of [x, z]
  let raw = T.streetData?.town || null, homes = null; P.know = data => { if (!homes) raw = data || null; };
  const gone = left && m.fromLatLon ? cleared(...left, (a, b) => m.fromLatLon(a, b)) : undefined, known = () => { if (raw) { try { homes = read(town, raw); if (drawn.length && homes.rings) homes.rings = [...homes.rings, ...own]; } catch (e) { console.warn("Claiming a house: the front doors aren't known", e); } raw = null; } return homes; };
  const full = (x, z) => { const S = T.invStatic; return S?.wholeTown ? S.depth(x, z, 0, 0, .02) > 0 : !!m.solidAt?.(x, z); }, room = (x, z) => { const S = T.invStatic; return S?.wholeTown ? !S.depth(x, z, 0, 0, .5) : [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]].every(([a, b]) => !m.solidAt?.(x + a, z + b)); };
  P.door = (eye, way) => { const F = fly(); return P.dead || !F || !foot() || held() || playing() || P.open?.typing ? null : press(town, known, eye, way, F.pos, { full, wall, gone, shop, others, ground: (x, z) => m.groundAt(x, z), rings: () => m.wallRings?.() || [], roads: () => T.roadsAll || [], set: globalThis.anSet, style: globalThis.anStyle }); };
  // whose house that is, if it's claimed: a sign close by, or one that has its back to the same wall
  const back = c => { const ux = -Math.sin(c.y), uz = -Math.cos(c.y); for (let d = .4; d <= SIGHT; d += .4) if (wall(c.x + ux * d, c.z + uz * d)) return [c.x + ux * d, c.z + uz * d]; return null; };
  const taken = ({ at: [x, z], out }) => P.list.find(c => { if (Math.hypot(c.x - x, c.z - z) > SIGHT) return false; const b = back(c), ix = x - out[0] * 1.3, iz = z - out[1] * 1.3; return !!b && Math.hypot(b[0] - ix, b[1] - iz) < 8 && [0, .2, .4, .6, .8, 1].every(k => wall(b[0] + (ix - b[0]) * k, b[1] + (iz - b[1]) * k)); });

  // ---- the signs
  const paint = list => { const c = document.createElement("canvas"); [c.width, c.height] = sheet(list.length); const g = c.getContext("2d"), [w, h] = CELL; g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height); g.textAlign = "center"; g.textBaseline = "middle"; { const [x, y] = cell(list.length); PLAIN.forEach((hex, i) => { const [a, b] = square(i); g.fillStyle = hex; g.fillRect(x + a - 3, y + b - 3, SQUARE + 6, SQUARE + 6); }); }
    list.forEach((q, i) => { const [x, y] = cell(i), s = SIGN, eaves = y + 2 + s.roof / (s.wall + s.roof) * (h - 4), fit = (t, big, weight, room) => { let px = big; do g.font = `${weight} ${px}px Arial, Helvetica, sans-serif`; while (g.measureText(t).width > room && (px -= 1) > 14); };
      g.fillStyle = "#fbf7ec"; g.fillRect(x, y, w, h); g.strokeStyle = colour(q); g.lineWidth = 4; g.strokeRect(x + 9, eaves + 4, w - 18, y + h - eaves - 13); g.fillStyle = colour(q);
      g.beginPath(); g.moveTo(x + w / 2, eaves - 34); g.lineTo(x + w / 2 + 13, eaves - 22); g.lineTo(x + w / 2 + 9, eaves - 22); g.lineTo(x + w / 2 + 9, eaves - 10); g.lineTo(x + w / 2 - 9, eaves - 10); g.lineTo(x + w / 2 - 9, eaves - 22); g.lineTo(x + w / 2 - 13, eaves - 22); g.fill();  // (a little house in the gable)
      fit(`${q.n}'s`, 44, 800, w - 34); g.fillText(`${q.n}'s`, x + w / 2, eaves + 36); g.fillStyle = "#3a3a3a"; g.font = "700 25px Arial, Helvetica, sans-serif"; g.fillText("house", x + w / 2, eaves + 71); }); return c; };
  const draw = () => { P.due = false; const list = P.list.slice(-MOST); y0 = list.map(c => m.groundAt(c.x, c.z)); P.shown = list; const was = part; part = null; if (list.length) { const shape = signs(list, y0), map = paint(list);
      part = m.addParts([bright ? { ...shape, map, unlit: true, color: [.9, .9, .89], matrix: I4 } : { ...shape, map, roughness: .8, matrix: I4, onMesh: M => { const t = M.material; if (t?.emissive) { t.emissive.setRGB(.3, .3, .3); t.emissiveMap = t.map; t.needsUpdate = true; } } }]); } try { was?.remove?.(); } catch {} };
  P.shown = [];
  // what's claimed, worked out again. The signs are only made again if it changed, and never under a thumb (P.frame)
  const work = () => { const next = settle(seen, town, ok); if (next.length === P.list.length && next.every((c, i) => c.id === P.list[i].id)) return false; P.list = next; P.due = true; return true; };
  const take = got => { if (P.dead || !got) return; asked = performance.now(); const have = new Set(seen.map(e => (e.message ?? e.k) + e.id)); for (const e of got) if (!have.has((e.message ?? e.k) + e.id)) seen.push(e); work(); const c = mine(); if (got.whole && c && Date.now() / 1000 - c.time > 120 && !P.list.some(q => q.id === c.id)) keep(null); };  // (yours has been taken off since)
  Promise.resolve(posts).then(take, () => {});
  P.fresh = () => { if (!P.dead && !held() && performance.now() - asked > 45000) { asked = performance.now(); ask(get).then(take, () => {}); } };  // (as Layers opens: anyone's since you came)
  const send = async body => { if (dry) return { id: "try" + Date.now().toString(36), time: Math.floor(Date.now() / 1000) }; const r = await get(POSTS, { method: "POST", body: JSON.stringify(body) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  const add = (id, time, b) => { seen.push({ id, time, message: JSON.stringify(b) }); work(); if (P.due) draw(); };
  P.remove = async c => { const b = { k: "hx", h: c.id }, r = await send(b); if (mine()?.id === c.id) keep(null); add(r.id, r.time, b); };
  P.claim = async (name, at) => { const n = firstName(name), was = P.mine(), b = { k: "h", g: town, n, x: +at.x.toFixed(2), z: +at.z.toFixed(2), y: +at.y.toFixed(3) }, r = await send(b); if (was) { try { await P.remove(was); } catch {} } keep({ id: r.id, time: r.time, n }); add(r.id, r.time, b); return P.list.find(c => c.id === r.id) || null; };

  // ---- the card
  const style = el("style", "", CSS), card = el("div", "bs-home"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  card.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); P.close(true); } });
  P.close = sure => { if (card.hidden || (P.open?.typing && sure !== true)) return false; card.hidden = true; P.open = null; return true; };  // (a stray tap doesn't throw away what you've typed)
  const button = (cls, text, f) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); f(b); }); return b; };
  const show = (title, what, ...kids) => { const fresh = card.hidden; if (fresh) shut(); P.open = what; const hd = el("div", "hd"), x = button("x", "\u00d7", () => P.close(true)); x.setAttribute("aria-label", "Close"); hd.append(el("h2", "", title), x); card.setAttribute("aria-label", title); card.replaceChildren(hd, ...kids); card.scrollTop = 0; const F = fly(); from = F ? [F.pos.x, F.pos.z] : null;
    if (fresh) { clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; card.querySelector("[data-first]")?.focus({ preventScroll: true }); }, 350); } card.hidden = false; };  // (it can open as a finger lifts, and the phone's click comes just after, on whatever's under it by then)
  const line = (text, tag, o) => { const l = el("label", "line", text), i = el(tag); Object.assign(i, o); l.append(i); return [l, i]; }, bad = () => { const p = el("p", "bad"); p.setAttribute("role", "alert"); return p; }, WHY = "Why doesn't my house look like the real one?";
  const mouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

  // claiming the house in front of you, or the one whose front door you've pressed (door: from P.door)
  P.start = door => { const F = fly(); if (P.dead || !F) return; if (playing()) { toast("Finish the game you're in first."); return; } if (!T.walk) { toast("Go On foot, stand out the front of your house, then press it again.", 5200); return; } if (!foot()) { toast("Get out first. Then stand out the front of your house and press it again.", 5200); return; }
    const at = door ? beside(door.at, door.out, room, T.roadsAll, F.pos) : place({ x: F.pos.x, z: F.pos.z, yaw: F.yaw }, wall, T.roadsAll); if (at.why) { toast(at.why === "close" ? "Take a few steps back from the house, then press it again. Or press its front door." : "Stand out the front of your house, facing it, then press it again.", 5200); return; }
    const there = P.list.find(c => same(c, at)) || door && taken(door); if (there) { P.sign(there); return; }
    const [l, i] = line("Your first name", "input", { type: "text", maxLength: 40, autocomplete: "given-name", placeholder: "First name only" }), sure = el("p", "", ""), no = bad(); if (mouse()) i.dataset.first = "1"; try { i.value = firstName(localStorage.getItem("an-player") || ""); } catch {}
    const tell = () => { const n = firstName(i.value); sure.textContent = n ? `Your sign will say \u201c${says(n)}\u201d.` : ""; no.textContent = ""; }; i.addEventListener("input", tell); tell();
    const go = button("go", P.mine() ? "Move my name to this house" : "Claim this as my house", async () => { const n = firstName(i.value); if (!n) { no.textContent = "Type a first name, letters only."; i.focus(); return; } if (!ok(n)) { no.textContent = "Try another name."; i.focus(); return; } go.disabled = true; go.textContent = "Putting your sign in\u2026";
      try { const c = await P.claim(n, at); if (P.dead) return; P.mineCard(c, true); } catch { go.disabled = false; go.textContent = "Claim this as my house"; no.textContent = "That didn't save. Check your connection and try again."; } });
    i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go.click(); } });
    show("Claim this as my house", { at, typing: true }, l, sure, no, el("p", "ck", `A little sign goes in out the front, ${door ? "by the door" : "where you're facing"}. Everyone who visits will see it, so only claim the house you live in. Kids, ask a parent first. You can take it off any time.`), go, button("go two", WHY, () => P.why(() => P.start(door)))); };

  // yours: go to it, take it off, ask for it to be updated
  P.mineCard = (c, just = false) => { if (!c) return P.start(); const no = bad(), rm = button("go two", "Take my name off", async () => { rm.disabled = true; rm.textContent = "Taking it off\u2026"; try { await P.remove(c); P.close(true); toast("Done. Your name's off it."); } catch { rm.disabled = false; rm.textContent = "Take my name off"; no.textContent = "That didn't save. Check your connection and try again."; } });
    show(just ? `It's ${says(c.n)} now` : says(c.n), { c }, el("p", "", just ? "Your sign's in, out the front." : "This one's yours."), ...(off(c) > 25 && goTo ? [button("go", "Take me there", () => { if (goTo([c.x + Math.sin(c.y) * 4, c.z + Math.cos(c.y) * 4, c.y, 0]) === false) toast("Finish the game you're in first."); else P.close(true); })] : []), button("go two", WHY, () => P.why(() => P.mineCard(c))), rm, no); };

  // someone else's. Nobody checks who claims a house, so nobody's asked who they are to take a name off one either
  P.sign = c => { if (mine()?.id === c.id) return P.mineCard(c); const no = bad(), rm = button("go two", "Not right? Take this name off", async () => { if (rm.dataset.sure !== "1") { rm.dataset.sure = "1"; rm.textContent = "Tap again to take it off for everyone"; return; }
      rm.disabled = true; rm.textContent = "Taking it off\u2026"; try { await P.remove(c); P.close(true); toast("Done. The name's off that house, for everyone."); } catch { rm.disabled = false; rm.dataset.sure = ""; rm.textContent = "Not right? Take this name off"; no.textContent = "That didn't save. Check your connection and try again."; } });
    show(says(c.n), { c }, el("p", "", "Someone here has claimed this house as theirs. Nobody checks, so if it's your house and that's not you, take it off."), rm, no, el("p", "ck", "To claim your own, walk up to it and press its front door.")); };

  // why it doesn't look like the real one, and asking for it to be updated
  P.why = back => show(WHY, { why: true }, el("p", "", "Most houses here start as a simple shape, worked out from maps and photos taken from the air. Making one look like the real place is done one house at a time, from photos of its front, so it takes time and effort."),
    el("p", "", "If you'd like yours done, ask, and it goes on the list."), button("go", "Ask for my house to be updated", () => P.update(back)), button("go two", "Back", back));
  P.update = back => { const F = fly(), c = P.mine(), who = {}, [l1, i1] = line("Your first name", "input", { type: "text", maxLength: 40, autocomplete: "given-name" }), [l2, i2] = line("What does it look like now?", "textarea", { maxLength: 600, rows: 3, placeholder: "Cream brick, green tin roof, carport on the left\u2026" }), no = bad(), sure = el("label", "pick"), tick = el("input"), after = el("div"); after.hidden = true;
    try { i1.value = c?.n || firstName(localStorage.getItem("an-player") || ""); } catch {} if (mouse()) i1.dataset.first = "1"; tick.type = "checkbox"; sure.append(tick, el("span", "", OK)); Object.assign(who, { name: i1, like: i2, sure: tick });
    const at = c ? [c.x + Math.sin(c.y) * 4, c.z + Math.cos(c.y) * 4, c.y, .02] : F ? [F.pos.x, F.pos.z, F.yaw, F.pitch || 0] : null, made = () => email({ name: i1.value, like: i2.value, town: called, link: at && link(at.map((v, k) => +v.toFixed(k < 2 ? 1 : 3)).join(",")) });
    const go = button("go", "Write the email", () => { const q = missing({ name: i1.value, like: i2.value, sure: tick.checked }); no.textContent = q ? q[1] : ""; if (q) { who[q[0]].focus(); return; } const a = el("a"); a.href = made().href; card.append(a); a.click(); a.remove(); go.textContent = "Open the email again"; after.hidden = false; });
    after.append(el("p", "", `Press Send in your email app to finish, with a photo or two of the front if you can. If it didn't open, copy the request and email it to ${TO}.`), button("go two", "Copy the request", b => { const e = made(); (navigator.clipboard?.writeText ? navigator.clipboard.writeText(`To: ${TO}\n${e.subject}\n\n${e.body.replace(/\r/g, "")}`) : Promise.reject()).then(() => { b.textContent = "Copied"; }, () => { no.textContent = `That didn't copy. Email ${TO} instead.`; }); }));
    show("Ask for my house to be updated", { typing: true }, l1, l2, sure, no, go, after, button("go two", "Back", () => P.why(back)), el("p", "ck", "This opens your own email app with the request written out, and where the house is. Only the outside is made to match. Nothing you type here is kept in the model.")); };

  // ---- a click or a tap on a sign. With Simple controls (F.on.clickGo): close by it opens the card, further off it says where to walk to. null: it missed them
  P.tap = (eye, way, stop) => { if (P.dead || held() || !P.shown.length) return null; const q = hit(P.shown, y0, eye, way, stop); if (!q) { P.close(); return null; } if (off(q.c) > CLOSE) { P.close(); return { claim: q.c, go: { x: q.c.x + Math.sin(q.c.y) * 2.2, z: q.c.z + Math.cos(q.c.y) * 2.2 } }; } P.sign(q.c); return { claim: q.c, go: null }; };
  P.over = (eye, way, stop) => !P.dead && (!!(P.shown.length && hit(P.shown, y0, eye, way, stop)) || !!P.door(eye, way));  // (is there one, or a front door, under the pointer? Only looked at)
  // and with any controls, at a spot on the screen: only one you're close to
  const sight = (sx, sy) => { const c = m.getCamera(), r = canvas.getBoundingClientRect(), f = 1 / Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), cp = Math.cos(c.pitch), fx = -Math.sin(c.yaw) * cp, fy = Math.sin(c.pitch), fz = -Math.cos(c.yaw) * cp, rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), h = r.height / 2;
    const nx = (sx - r.left - r.width / 2) / h / f, ny = -(sy - r.top - h) / h / f, d = [fx + rx * nx - fy * rz * ny, fy + (rz * fx - rx * fz) * ny, fz + rz * nx + fy * rx * ny], l = Math.hypot(...d); return [c, d.map(v => v / l)]; };
  let away = false;  // (this press has just put a card away, so it doesn't bring one up as well)
  P.tapAt = (sx, sy) => { away = false; const q = !P.dead && foot() && !held() && m.getCamera && P.shown.some(c => off(c) < CLOSE) ? hit(P.shown, y0, ...sight(sx, sy)) : null; if (!q || off(q.c) > CLOSE) { away = P.close(); return false; } P.sign(q.c); return true; };
  // a front door, there: app.html asks this last, once it's nobody's sign, picture or van you've pressed
  P.pressAt = (sx, sy) => { const door = !P.dead && !away && m.getCamera ? P.door(...sight(sx, sy)) : null; if (door) P.start(door); return !!door; };

  // what house-upgrades.mjs goes by, so there's one card and one idea of what's a house (T.upgrades)
  P.kit = { el, show, button, line, bad, held, foot, mouse, playing, toast, link, goTo, known, full, gone, others, put: () => away };

  // its line in Layers (services.mjs and council.mjs, ctx.more). once: it opens a card, it isn't something that's on or off
  P.layer = { id: "house", head: "Homes", colour: "#ffd257", once: true, on: () => false, toggle: () => { const c = P.mine(); c ? P.mineCard(c) : P.start(); }, get name() { const c = P.mine(); return c ? `My house: ${says(c.n)}` : "Claim this as my house"; },
    get what() { return P.mine() ? "Go to it, take your name off, or ask for it to be updated" : "Walk up to your house and press its front door, or stand out the front and press this. Your first name goes on a little sign there"; } };

  let last = 0;  // (four times a second, and never under a thumb)
  P.frame = () => { const t = performance.now(); if (P.dead || t - last < 250 || held()) return; last = t; if (P.due) draw(); if (P.open && from) { const F = fly(); if (F && (Math.hypot(F.pos.x - from[0], F.pos.z - from[1]) > (P.open.typing ? 14 : 9) || (P.open.at && !foot()))) P.close(true); } };
  P.swapped = () => { if (!P.dead && P.shown.length) P.due = true; };  // (a computer has changed to its sharper town: the ground can be a little different there)
  P.dispose = () => { P.dead = true; clearTimeout(P.wait); try { part?.remove?.(); } catch {} part = null; card.remove(); style.remove(); };
  return P;
}
