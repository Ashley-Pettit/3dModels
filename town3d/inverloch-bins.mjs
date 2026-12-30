// Bin night: the wheelie bins out the front of Inverloch's houses are the ones the council picks up next (Ash, 26 December 2026, number 8 on the ideas list: "Bin night (0 MB): the right lids
// at the kerb each week, using the bins already there"). Tap one to read about this week and the next three.
//
// They're out for two days, and Moorooka's are the same (Ash, 27 December 2026: "in Inverloch and moorooka I want the bins out on bin day and the day before. On the day of after 8am, fold the lid
// back"): all of the day before, and all of the day. From 8 am on the day the lids hang down the back, as the truck leaves them. The other five days they're in, and here that means there are none.
// To see it on any day, put ?bins=out or ?bins=emptied on the end of the town's address.
//
// All of Inverloch is picked up on Wednesdays (Zone 2 on Bass Coast Shire's bin calendar): food and garden, the green lid, every week; landfill, the red one, one week; recycling, the yellow one, the
// next, and every week for four weeks of summer. tools/test-inverloch-bins.mjs has the calendar's own dates, and checks these against them.
//
// WHEN THE COUNCIL'S NEXT CALENDAR COMES OUT (it'll start in September 2027): put its link in SOURCE, its last Wednesday in LAST, the summer weeks that both red and yellow go in BOTH and the day you
// read it in CHECKED, and its dates in the test. Past LAST the red and the yellow still take turns here, but the card says that's a guess.
//
// Where they stand is SPOTS, below: one set for each home in the middle of town, by its own driveway. The rest of the streets' are in inverloch-bin-streets.mjs (29 December 2026). Until 29 December 2026 a dice said which homes had some, and where along the front (Ash: "some have been randomly generated").
//
// Nothing's added to the middle of town. The model leaves out the bins that stay in this week (it asks globalThis.anBinOut as it's built: apply_binweek in tools/lidar/model_lidar.py), so there's a little less
// to draw. Nothing's looked up while you play, and there's nothing to listen for but the taps that Explore already hands on.
export const SOURCE = "https://www.basscoast.vic.gov.au/files/assets/public/v/1/living-in-bass-coast/documents/waste-docs/zone-2-bin-calendar-september-2026-2027-2.pdf";
export const CHECKED = "26 December 2026", LAST = "2027-08-25", BOTH = ["2027-01-06", "2027-01-20"];
export const LIDS = [["red", "#c8202a"], ["yellow", "#e8c21e"], ["green", "#6fae2e"]];  // (landfill, recycling, food and garden: the model's own order and colours)
const DAY = 864e5, RED = Date.UTC(2026, 8, 2);  // (a Wednesday the red ones went)
export const TIPPED = 8;  // (o'clock on the day: the lids are back from then)
export const CLOSE = 5, REACH = 45;  // (as a shop's: how near you have to be for the card, and from how far off a tap walks you up to one, in metres)

// ---- the calendar. A day is its midnight in UTC, whatever the time is where you're playing from
const clock = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", hourCycle: "h23" });
export const here = now => { const q = Object.fromEntries(clock.formatToParts(now).map(p => [p.type, +p.value])); return { day: Date.UTC(q.year, q.month - 1, q.day), hour: q.hour }; }, today = now => here(now).day;
export const iso = day => new Date(day).toISOString().slice(0, 10);
// the next pick up: today's, all day, if it's a Wednesday
export const next = now => { const t = today(now); return t + (10 - new Date(t).getUTCDay()) % 7 * DAY; };
// which go that Wednesday: [red, yellow, green]
export const lids = day => { const red = Math.round((day - RED) / DAY / 7) % 2 === 0; return [red, !red || BOTH.includes(iso(day)), true]; };
// where a bin that goes this week is, so many days before its pick up: 0 it's in, 1 it's at the kerb, 2 it's at the kerb with its lid back. show: "out" or "emptied", whatever day it is
export const state = (left, hour, show = "") => show === "emptied" ? 2 : show === "out" ? 1 : left > 1 ? 0 : left === 0 && hour >= TIPPED ? 2 : 1;
// for the model, as it's built: where's this lid's bin (0 to 2)?
export const out = (now = new Date(), show = "") => { const { day, hour } = here(now), on = next(now), L = lids(on), how = state((on - day) / DAY, hour, show); return k => L[k] ? how : 0; };
const say = L => { const w = LIDS.filter((_, k) => L[k]).map(q => q[0]), s = w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w.at(-1)}` : w[0]; return s[0].toUpperCase() + s.slice(1); };
const date = day => { const d = new Date(day); return `Wed ${d.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()]}`; };
// what the card says: its title, a line for each of the next four pick ups, and whether any of them is past the calendar
export const words = now => { const first = next(now), left = (first - today(now)) / DAY, days = [0, 1, 2, 3].map(i => first + i * 7 * DAY);
  return { title: left === 0 ? "Bins are picked up today" : left === 1 ? "Bin night is tonight" : "Bin night is Tuesday", rows: days.map(d => ({ day: iso(d), when: date(d), lids: lids(d), text: say(lids(d)) })), guess: iso(days[3]) > LAST }; };

// ---- where each home's bins stand: x, z, and which way the home is from there. One for each home the town draws up close, on the grass behind the kerb by its own driveway. Nobody records which homes put
// theirs out, or where, so it's a rule and not a survey; it used to be a dice. Made by tools/inverloch/bin_spots.py: run that again, don't edit this
export const SPOTS = [[-1754.81, 427.29, 1.435], [-1753.41, 417.05, 1.435], [-1751.26, 401.29, 1.435], [-1747.86, 376.4, 1.435], [-1745.37, 358.23, 1.435], [-1702.78, 339.85, -0.468], [-1711.23, 456.5, 3.011], [-1711.73, 324.37, 2.673], [-1694.75, 456.9, 3.011], [-1667.94, 547.95, -1.717], [-1703.81, 328.38, 2.673], [-1666.62, 539.02, -1.717], [-1663.09, 521.88, -1.717], [-1660.62, 505.09, -1.717], [-1678.45, 462.27, 2.681], [-1678.06, 340.56, 2.673], [-1658.89, 361.2, -0.468], [-1662.83, 470.03, 2.681], [-1659.56, 350.48, 2.673], [-1659.94, 555.58, 1.425], [-1657.02, 540.87, 1.425], [-1649.36, 475.6, 2.681], [-1654.33, 526, 1.425], [-1624, 378.28, -0.468], [-1618.49, 500.99, -0.461], [-1635.83, 482.87, 2.681], [-1604.01, 242.17, -0.501], [-1604.44, 507.97, -0.461], [-1618.12, 371.15, 2.673], [-1618.3, 491.3, 2.681], [-1592.16, 515.46, -0.461], [-1596.94, 382.14, 2.673], [-1597.28, 501.45, 2.681], [-1572.78, 259.29, -0.501], [-1572.84, 524.21, -0.461], [-1558.9, 267.47, -0.501], [-1555.25, 532.39, -0.461], [-1545.98, 579.44, -1.887], [-1540.73, 278.28, -0.501], [-1520.25, 501.6, -1.893], [-1516.14, 486.14, -1.893], [-1535.03, 413.44, 2.673], [-1518.94, 431.13, -0.468], [-1510.94, 474.54, -1.893], [-1518.46, 289.34, -0.501], [-1524.18, 275.06, 2.64], [-1489.77, 403.94, -2.199], [-1525.99, 548.79, 1.248], [-1490.62, 304.88, -0.501], [-1518.51, 522.48, 1.248], [-1506.39, 286.53, 2.64], [-1513.14, 507.97, 1.248], [-1508.15, 493.07, 1.248], [-1474.26, 382.57, -2.199], [-1501.64, 471.99, 1.248], [-1484.57, 308.2, -0.501], [-1465.87, 371, -2.199], [-1491.18, 421.67, 0.943], [-1458.92, 361.44, -2.199], [-1455.39, 464.44, -0.47], [-1468.25, 387.94, 0.943], [-1460.02, 378.73, 0.943], [-1445.02, 460.15, 2.671], [-436.2, -284.73, 1.47], [-430.56, -330.45, 1.444], [-409.06, -264.26, 3.017], [-389.54, -247.92, -0.125], [-382.36, -260.9, 3.017], [-386.72, -371.36, -0.131], [-371.59, -247.18, -0.125], [-377.97, -260.35, 3.017], [-351.1, -366.66, -0.131], [-354.34, -245.01, -0.125], [-352.15, -257.11, 3.017], [-344.8, -365.82, -0.131], [-335.31, -242.62, -0.125], [-334.46, -254.88, 3.017], [-329.59, -363.81, -0.131], [-312.58, -252.13, 3.017], [-312.75, -361.59, -0.131], [-286.47, -311.05, -1.7], [-304.23, -127.14, 3.007], [-282.62, -340.76, -1.7], [-282.26, -124.66, 3.007], [-271.11, -234.73, -0.116], [-272.08, -123.02, 3.007], [-280.38, -262.55, 1.442], [-260.39, -122.19, 3.007], [-250.69, -244.7, 3.026], [-236.69, -118.22, 3.007], [-222.05, -241.12, 3.012], [-217.95, -228.21, -0.13], [-199.41, -138.8, -2.194], [-192.08, -148.56, -2.194], [-188.5, -224.36, -0.13], [-194.26, -237.49, 3.012], [-147.53, -230.94, 2.993], [65.48, -429.7, -0.135], [-1688.3, 345.49, -0.468], [-1673.63, 353.47, -0.468], [-1681.53, 460.74, 2.681], [-1617.93, 381.63, -0.468], [-1633.03, 364.17, 2.673], [-1604.5, 388.7, -0.468], [-1615.63, 493.46, 2.681], [-1575.55, 522.31, -0.461], [-1603.11, 499.12, 2.681], [-1558.72, 411.01, -0.468], [-1590.82, 385.24, 2.673], [-1547.02, 274.26, -0.501], [-1543.52, 418.7, -0.468], [-1572.58, 395.02, 2.673], [-1552.71, 404.22, 2.673], [-1464.05, 368.08, -2.199], [-348.91, -256.7, 3.017], [-328.36, -241.75, -0.125], [-290.64, -278.87, -1.7], [-197.3, -141.3, -2.194]];

// ---- one bin, for both towns' models. t is the model's own shape builder, standing where the set is; x is how far along the row. Its back, with the wheels and the hinge, is +z: the house's side.
// back: the lid has swung right over and hangs down behind, and you can see in. foot: where the body starts (under the ground a little, where it might stand on a slope)
const RIM = [[-1, 1], [1, 1], [1, -1], [-1, -1]], HANG = [[1.006, .345], [1.014, .385], [.329, .53], [.321, .491]];  // (HANG: the lid from its side, up and back: its top, front and then back, and its bottom, back and then front)
export const draw = (t, x, lid, { body, hex, back = false, foot = .05 }) => { const q = (a, b, c, d, k) => t.quad(...a, ...b, ...c, ...d, k), round = (f, g, k) => RIM.forEach((p, i) => { const n = RIM[(i + 1) % 4]; q(f(p), f(n), g(n), g(p), k); });
  const low = p => [x + p[0] * .21, foot, p[1] > 0 ? .26 : -.2], top = p => [x + p[0] * .27, .97, p[1] * .3]; round(low, top, body); t.box(x - .26, 0, .14, x + .26, .19, .33, hex(0x1c1c1c)); if (!back) { t.box(x - .29, .96, -.34, x + .29, 1.04, .36, lid); return; }
  const lip = p => [x + p[0] * .245, .97, p[1] * .275], deep = p => [x + p[0] * .215, .4, p[1] > 0 ? .245 : -.215]; round(top, lip, body); RIM.forEach((p, i) => { const n = RIM[(i + 1) % 4]; q(deep(n), deep(p), lip(p), lip(n), hex(0x161f14)); }); q(...RIM.map(deep), hex(0x0b0f0a));
  const [F, B, b, f] = HANG, v = (s, p) => [x + s * .29, ...p]; q(v(-1, b), v(1, b), v(1, B), v(-1, B), lid); q(v(1, f), v(-1, f), v(-1, F), v(1, F), lid); q(v(-1, B), v(1, B), v(1, F), v(-1, F), lid); q(v(-1, f), v(1, f), v(1, b), v(-1, b), lid); q(v(1, b), v(1, f), v(1, F), v(1, B), lid); q(v(-1, f), v(-1, b), v(-1, B), v(-1, F), lid); };

// ---- which bin a tap lands on: the first one the line from the eye passes within half a metre of, no higher than a bit over its lid. stop: how far off that line meets the ground, or a wall
export const hit = (bins, eye, [dx, dy, dz], stop = Infinity) => { let best = null; const flat = dx * dx + dz * dz; if (flat < 1e-6) return null;
  for (const b of bins) { const x = b.x - eye.x, z = b.z - eye.z; if (Math.abs(x) > REACH || Math.abs(z) > REACH) continue; const t = (x * dx + z * dz) / flat; if (!(t > .2) || t > stop + 1 || (best && t >= best.t)) continue;
    const y = eye.y + dy * t - b.y; if (Math.hypot(dx * t - x, dz * t - z) < .5 && y > -.2 && y < 1.3) best = { t, b }; }
  return best; };

const CSS = `.bs-bins .lid { display: inline-block; width: 13px; height: 13px; margin: 0 4px 0 0; border: 1px solid rgba(255, 255, 255, 0.55); border-radius: 50%; box-sizing: border-box; vertical-align: -1px; } .bs-bins .lid:last-of-type { margin-right: 8px; } .bs-bins .lid.no { visibility: hidden; }
.bs-bins dl { row-gap: 6px; } .bs-bins .ck, .bs-bins .say { overflow-wrap: anywhere; }`;
// root: Explore's layer; fly: gives the view (BS.fly)
export function installBins(T, m, { root, fly, now = () => new Date() }) {
  const P = { dead: false, at: null, list: [], more: [] }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const style = el("style", "", CSS), card = el("div", "bs-shop bs-bins"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), walking = () => !!T.walk && !T.car?.in && !fly()?.drive;
  // where they are, read off the model the first time it's asked for, and again if a sharper one's been swapped in
  let seen = null; const read = () => { const s = m.insides?.().scene; if (!s || s === seen) return P.list; seen = s; P.list = []; s.traverse(o => { const L = o.name === "street-detail" && o.userData.anStood; if (L) for (const [, y, C, lid] of L) if (lid != null) P.list.push({ x: C[4][0], z: C[4][1], y, lid }); }); return P.list; };
  P.bins = read;
  // (more: the ones along the other streets, which the model doesn't make: inverloch-bin-streets.mjs)
  const find = (...way) => { const a = hit(read(), ...way), b = P.more.length ? hit(P.more, ...way) : null; return a && b ? (b.t < a.t ? b : a) : a || b; };
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.at = null; return true; };
  // (it opens as the finger lifts, and the phone's click comes just after, on whatever's under the finger by then: the council's calendar. So a card that's just come up can't be pressed for a moment, as a shop's can't)
  const settle = () => { if (!card.hidden) return; clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; }, 400); };
  P.open = b => { settle(); P.at = b; const W = words(now()), hd = el("div", "hd"), who = el("div"), x = el("button", "x", "\u00d7"), dl = el("dl"), go = el("div", "go"), a = el("a", "call", "See the council's bin calendar"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); P.close(); });
    who.append(el("h2", "", W.title), el("p", "", "Picked up on Wednesdays, all over town")); hd.append(who, x); card.setAttribute("aria-label", W.title);
    for (const r of W.rows) { const dd = el("dd"); LIDS.forEach(([, c], k) => { const i = el("i", "lid" + (r.lids[k] ? "" : " no")); if (r.lids[k]) i.style.background = c; dd.append(i); }); dd.append(el("span", "", r.text)); dl.append(el("dt", "", r.when), dd); }
    a.href = SOURCE; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); go.append(a);
    card.replaceChildren(hd, dl, el("p", "say", "Red lid: landfill. Yellow: recycling. Green: food and garden."), go, ...(W.guess ? [el("p", "say", "The council's calendar stops in August 2027. After that these are a guess, so check its new one.")] : []), el("p", "ck", `From Bass Coast Shire's calendar for Inverloch, September 2026 to August 2027. Checked ${CHECKED}.`)); card.scrollTop = 0; card.hidden = false; };
  // a tap, as a shop's: near enough and the card opens, further off it says where to walk to. null if it wasn't on one
  P.tap = (eye, way, stop) => { if (P.dead || held()) return null; const q = find(eye, way, stop), F = fly(); if (!q || !F) { P.close(); return null; }
    const { b } = q, dx = F.pos.x - b.x, dz = F.pos.z - b.z, d = Math.hypot(dx, dz) || 1; if (d > CLOSE) { P.close(); return { bin: b, go: { x: b.x + dx / d * 2, z: b.z + dz / d * 2 } }; } P.open(b); return { bin: b, go: null }; };
  P.over = (eye, way, stop) => !P.dead && !!find(eye, way, stop);  // (is there one under the pointer? Only looked at)
  // twice a second, and never while a thumb is on a stick: the card goes once you've walked off, or got into something
  let n = 0; P.frame = () => { if (P.dead || !P.at || ++n % 30) return; const F = fly(); if (F && !held() && (!walking() || Math.hypot(F.pos.x - P.at.x, F.pos.z - P.at.z) > CLOSE + 4)) P.close(); };
  P.dispose = () => { P.dead = true; clearTimeout(P.wait); card.remove(); style.remove(); };
  return P;
}
