// Bin night: the wheelie bins out the front of Inverloch's houses are the ones the council picks up next (Ash, 26 December 2026, number 8 on the ideas list: "Bin night (0 MB): the right lids
// at the kerb each week, using the bins already there"). Tap one to read about this week and the next three.
//
// All of Inverloch is picked up on Wednesdays (Zone 2 on Bass Coast Shire's bin calendar): food and garden, the green lid, every week; landfill, the red one, one week; recycling, the yellow one, the
// next, and every week for four weeks of summer. tools/test-inverloch-bins.mjs has the calendar's own dates, and checks these against them.
//
// WHEN THE COUNCIL'S NEXT CALENDAR COMES OUT (it'll start in September 2027): put its link in SOURCE, its last Wednesday in LAST, the summer weeks that both red and yellow go in BOTH and the day you
// read it in CHECKED, and its dates in the test. Past LAST the red and the yellow still take turns here, but the card says that's a guess.
//
// Nothing's added to the town. The model leaves out the bins that stay in this week (it asks globalThis.anBinOut as it's built: apply_binweek in tools/lidar/model_lidar.py), so there's a little less
// to draw. Nothing's looked up while you play, and there's nothing to listen for but the taps that Explore already hands on.
export const SOURCE = "https://www.basscoast.vic.gov.au/files/assets/public/v/1/living-in-bass-coast/documents/waste-docs/zone-2-bin-calendar-september-2026-2027-2.pdf";
export const CHECKED = "26 December 2026", LAST = "2027-08-25", BOTH = ["2027-01-06", "2027-01-20"];
export const LIDS = [["red", "#c8202a"], ["yellow", "#e8c21e"], ["green", "#6fae2e"]];  // (landfill, recycling, food and garden: the model's own order and colours)
const DAY = 864e5, RED = Date.UTC(2026, 8, 2);  // (a Wednesday the red ones went)
export const CLOSE = 5, REACH = 45;  // (as a shop's: how near you have to be for the card, and from how far off a tap walks you up to one, in metres)

// ---- the calendar. A day is its midnight in UTC, whatever the time is where you're playing from
const clock = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", year: "numeric", month: "numeric", day: "numeric" });
export const today = now => { const q = Object.fromEntries(clock.formatToParts(now).map(p => [p.type, +p.value])); return Date.UTC(q.year, q.month - 1, q.day); };
export const iso = day => new Date(day).toISOString().slice(0, 10);
// the next pick up: today's, all day, if it's a Wednesday
export const next = now => { const t = today(now); return t + (10 - new Date(t).getUTCDay()) % 7 * DAY; };
// which go that Wednesday: [red, yellow, green]
export const lids = day => { const red = Math.round((day - RED) / DAY / 7) % 2 === 0; return [red, !red || BOTH.includes(iso(day)), true]; };
// for the model, as it's built: does this lid's bin (0 to 2) go out this week?
export const out = (now = new Date()) => { const L = lids(next(now)); return k => L[k]; };
const say = L => { const w = LIDS.filter((_, k) => L[k]).map(q => q[0]), s = w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w.at(-1)}` : w[0]; return s[0].toUpperCase() + s.slice(1); };
const date = day => { const d = new Date(day); return `Wed ${d.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()]}`; };
// what the card says: its title, a line for each of the next four pick ups, and whether any of them is past the calendar
export const words = now => { const first = next(now), left = (first - today(now)) / DAY, days = [0, 1, 2, 3].map(i => first + i * 7 * DAY);
  return { title: left === 0 ? "Bins are picked up today" : left === 1 ? "It's bin night" : "Bin night is Tuesday", rows: days.map(d => ({ day: iso(d), when: date(d), lids: lids(d), text: say(lids(d)) })), guess: iso(days[3]) > LAST }; };

// ---- which bin a tap lands on: the first one the line from the eye passes within half a metre of, no higher than a bit over its lid. stop: how far off that line meets the ground, or a wall
export const hit = (bins, eye, [dx, dy, dz], stop = Infinity) => { let best = null; const flat = dx * dx + dz * dz; if (flat < 1e-6) return null;
  for (const b of bins) { const x = b.x - eye.x, z = b.z - eye.z; if (Math.abs(x) > REACH || Math.abs(z) > REACH) continue; const t = (x * dx + z * dz) / flat; if (!(t > .2) || t > stop + 1 || (best && t >= best.t)) continue;
    const y = eye.y + dy * t - b.y; if (Math.hypot(dx * t - x, dz * t - z) < .5 && y > -.2 && y < 1.3) best = { t, b }; }
  return best; };

const CSS = `.bs-bins .lid { display: inline-block; width: 13px; height: 13px; margin: 0 4px 0 0; border: 1px solid rgba(255, 255, 255, 0.55); border-radius: 50%; box-sizing: border-box; vertical-align: -1px; } .bs-bins .lid:last-of-type { margin-right: 8px; } .bs-bins .lid.no { visibility: hidden; }
.bs-bins dl { row-gap: 6px; } .bs-bins .ck, .bs-bins .say { overflow-wrap: anywhere; }`;
// root: Explore's layer; fly: gives the view (BS.fly)
export function installBins(T, m, { root, fly, now = () => new Date() }) {
  const P = { dead: false, at: null, list: [] }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const style = el("style", "", CSS), card = el("div", "bs-shop bs-bins"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), walking = () => !!T.walk && !T.car?.in && !fly()?.drive;
  // where they are, read off the model the first time it's asked for, and again if a sharper one's been swapped in
  let seen = null; const read = () => { const s = m.insides?.().scene; if (!s || s === seen) return P.list; seen = s; P.list = []; s.traverse(o => { const L = o.name === "street-detail" && o.userData.anStood; if (L) for (const [, y, C, lid] of L) if (lid != null) P.list.push({ x: C[4][0], z: C[4][1], y, lid }); }); return P.list; };
  P.bins = read;
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.at = null; return true; };
  P.open = b => { P.at = b; const W = words(now()), hd = el("div", "hd"), who = el("div"), x = el("button", "x", "\u00d7"), dl = el("dl"), go = el("div", "go"), a = el("a", "call", "See the council's bin calendar"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); P.close(); });
    who.append(el("h2", "", W.title), el("p", "", "Picked up on Wednesdays, all over town")); hd.append(who, x); card.setAttribute("aria-label", W.title);
    for (const r of W.rows) { const dd = el("dd"); LIDS.forEach(([, c], k) => { const i = el("i", "lid" + (r.lids[k] ? "" : " no")); if (r.lids[k]) i.style.background = c; dd.append(i); }); dd.append(el("span", "", r.text)); dl.append(el("dt", "", r.when), dd); }
    a.href = SOURCE; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); go.append(a);
    card.replaceChildren(hd, dl, el("p", "say", "Red lid: landfill. Yellow: recycling. Green: food and garden."), go, ...(W.guess ? [el("p", "say", "The council's calendar stops in August 2027. After that these are a guess, so check its new one.")] : []), el("p", "ck", `From Bass Coast Shire's calendar for Inverloch, September 2026 to August 2027. Checked ${CHECKED}.`)); card.scrollTop = 0; card.hidden = false; };
  // a tap, as a shop's: near enough and the card opens, further off it says where to walk to. null if it wasn't on one
  P.tap = (eye, way, stop) => { if (P.dead || held()) return null; const q = hit(read(), eye, way, stop), F = fly(); if (!q || !F) { P.close(); return null; }
    const { b } = q, dx = F.pos.x - b.x, dz = F.pos.z - b.z, d = Math.hypot(dx, dz) || 1; if (d > CLOSE) { P.close(); return { bin: b, go: { x: b.x + dx / d * 2, z: b.z + dz / d * 2 } }; } P.open(b); return { bin: b, go: null }; };
  // twice a second, and never while a thumb is on a stick: the card goes once you've walked off, or got into something
  let n = 0; P.frame = () => { if (P.dead || !P.at || ++n % 30) return; const F = fly(); if (F && !held() && (!walking() || Math.hypot(F.pos.x - P.at.x, F.pos.z - P.at.z) > CLOSE + 4)) P.close(); };
  P.dispose = () => { P.dead = true; card.remove(); style.remove(); };
  return P;
}
