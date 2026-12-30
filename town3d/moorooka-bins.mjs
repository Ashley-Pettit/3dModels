// Bin night in Moorooka: all of the day before their pick up and all of the day, each street's wheelie bins stand at the kerb, the red one with the yellow or the green, whichever goes that week. From 8 am
// on the day their lids hang down the back, as the truck leaves them. The rest of the week they're beside the house. Tap one to read about the next four pick ups, or to put the bins out all over town, and
// then empty them, and see it now. (Ash, 27 December 2026: "in Inverloch and moorooka I want the bins out on bin day and the day before. On the day of after 8am, fold the lid back". It was from three
// in the afternoon until six the next evening, with the lids shut.)
//
// Inverloch has had its own since 26 December 2026 (Ash's number 8 on its ideas list), and this is number 1 on Moorooka's list of the same day.
//
// The days and the weeks are Brisbane City Council's open data (tools/moorooka/bin_night.py has the days, street by street, and where each set of bins goes; it's all in yards.bin). A day is two
// figures: the day of the week (1 Monday to 7 Sunday), then Council's zone. Red goes every week. Yellow goes in the weeks that are the street's own zone, green in the others, and the zones take turns.
// 0 is a street where the data has two days and can't say which house is which: those bins stay in, and the card says to look it up.
//
// The model asks globalThis.anBinNight(day) as it draws each yard. Nothing's looked up while you play, and there's nothing to listen for but the taps that Explore already hands on.
import { hit, iso, state, draw, CLOSE } from "./inverloch-bins.mjs?v=6";
export { draw };  // (a bin's shape is the same in both towns)

export const SOURCE = "https://www.brisbane.qld.gov.au/bins-waste-and-recycling/waste-and-recycling-bins/bin-collections";
export const CHECKED = "26 December 2026", LAST = "2028-12-31";  // (the day it was read, and the last one that Council's weeks go up to)
export const LIDS = [["red", "#a8322a"], ["yellow", "#d9b92e"], ["green", "#8cc63f"]];  // (general waste, recycling, garden waste: the model's own order and colours)
const DAY = 864e5, ONE = Date.UTC(2026, 11, 28), DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];  // (a Monday that starts one of Zone 1's weeks)

// ---- the calendar. A day is its midnight in UTC, whatever the time is where you're playing from
const clock = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Brisbane", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", hourCycle: "h23" });
export const here = now => { const q = Object.fromEntries(clock.formatToParts(now).map(p => [p.type, +p.value])); return { day: Date.UTC(q.year, q.month - 1, q.day), hour: q.hour }; };
// a street's next pick up: today's, all day, if it's the day
export const next = (code, now) => { const { day } = here(now); return day + (Math.floor(code / 10) % 7 - new Date(day).getUTCDay() + 7) % 7 * DAY; };
// which go that day: [red, yellow, green]
export const lids = (code, day) => { const week = Math.floor((day - ONE) / DAY / 7), own = code % 10 === (week % 2 === 0 ? 1 : 2); return [true, own, !own]; };
// for the model: which are at the kerb now, or null for none: 1 for one that is, 2 if its lid's back. show: every street's, "out" or "emptied", as they'll be at its next pick up
export const night = (now = new Date(), show = "") => code => { if (!code) return null; const day = next(code, now), q = here(now), how = state((day - q.day) / DAY, q.hour, show); return how ? lids(code, day).map(v => v ? how : 0) : null; };
export const out = () => null;  // (Inverloch's bins are out all week, and its model asks something else)
const say = L => { const w = LIDS.filter((_, k) => L[k]).map(q => q[0]).join(" and "); return w[0].toUpperCase() + w.slice(1); };
const date = day => { const d = new Date(day); return `${DAYS[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()]}`; };
// what the card says: its title, a line under it, one for each of the next four pick ups, and whether any of them is past Council's calendar
export const words = (code, now) => { if (!code) return { title: "Which day's bin day?", under: "Council has two days along here, for different houses", rows: [], guess: false };
  const first = next(code, now), left = (first - here(now).day) / DAY, on = Math.floor(code / 10) % 7, days = [0, 1, 2, 3].map(i => first + i * 7 * DAY);
  return { title: left === 0 ? "Bins are picked up today" : left === 1 ? "Bin night is tonight" : `Bin night is ${DAYS[(on + 6) % 7]}`, under: `Picked up on ${DAYS[on]}s in this street`,
    rows: days.map(d => ({ day: iso(d), when: date(d), lids: lids(code, d), text: say(lids(code, d)) })), guess: iso(days[3]) > LAST }; };

// ---- the bins in a row of yards.bin that starts at c: where each one stands and which it is, going by what's out. Kind 10 is a set beside its house, 15 its place at the kerb. The sixth number has 1 for
// a set that goes to the kerb and 2 for a green bin. As the model draws them: tools/moorooka/bin_model.py
export const stood = (d, c, tell) => { const kerb = d[c] === 15; if (!kerb && d[c] !== 10) return []; const O = d[c + 5] & 1 && tell?.(d[c + 4]) || [], L = [0, 1, 2].filter(k => (k < 2 || d[c + 5] & 2) && !!O[k] === kerb), h = d[c + 3] / 1800 * Math.PI;
  return L.map((k, i) => { const s = kerb ? (i - (L.length - 1) / 2) * .9 : k * .66 - .33; return { x: d[c + 1] / 10 + s * Math.cos(h), z: d[c + 2] / 10 - s * Math.sin(h), lid: k, day: d[c + 4], kerb }; }); };

const CSS = `.bs-bins .lid { display: inline-block; width: 13px; height: 13px; margin: 0 4px 0 0; border: 1px solid rgba(255, 255, 255, 0.55); border-radius: 50%; box-sizing: border-box; vertical-align: -1px; } .bs-bins .lid:last-of-type { margin-right: 8px; }
.bs-bins dl { row-gap: 6px; } .bs-bins .ck, .bs-bins .say { overflow-wrap: anywhere; } .bs-bins .go button { flex: 1 1 100%; min-height: 44px; padding: 0 14px; border: 1px solid #fff; border-radius: 10px; background: #fff; color: #101820; font: inherit; font-weight: 600; cursor: pointer; }`;
// root: Explore's layer; fly: gives the view (BS.fly)
export function installBins(T, m, { root, fly, now = () => new Date(), show = "" }) {
  const P = { dead: false, at: null, all: show }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const style = el("style", "", CSS), card = el("div", "bs-shop bs-bins"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), walking = () => !!T.walk && !T.car?.in && !fly()?.drive, yards = () => m.lgDebug?.()?.yards || null;
  // the bins within reach of a place, off the model's own list
  P.bins = (x, z, reach = 45) => { const Y = yards(), L = []; if (!Y) return L; for (let i = Math.floor((x - reach) / 90); i <= Math.floor((x + reach) / 90); i++) for (let j = Math.floor((z - reach) / 90); j <= Math.floor((z + reach) / 90); j++) for (const c of Y.cells.get(`${i}:${j}`) || [])
    for (const b of stood(Y.data, c, globalThis.anBinNight)) if (Math.hypot(b.x - x, b.z - z) < reach) { b.y = Y.hf.yAt(b.x, b.z); L.push(b); } return L; };
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.at = null; return true; };
  // (it opens as the finger lifts, and the phone's click comes just after, on whatever's under the finger by then: Put the bins out, or the council's page. So a card that's just come up can't be pressed for a moment, as a shop's can't)
  const settle = () => { if (!card.hidden) return; clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; }, 400); };
  P.open = b => { settle(); P.at = b; const W = words(b.day, now()), hd = el("div", "hd"), who = el("div"), x = el("button", "x", "\u00d7"), dl = el("dl"), go = el("div", "go"), a = el("a", W.rows.length ? "" : "call", "Look up your address"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); P.close(); });
    who.append(el("h2", "", W.title), el("p", "", W.under)); hd.append(who, x); card.setAttribute("aria-label", W.title); const parts = [hd];
    for (const r of W.rows) { const dd = el("dd"); LIDS.forEach(([, c], k) => { if (!r.lids[k]) return; const i = el("i", "lid"); i.style.background = c; dd.append(i); }); dd.append(el("span", "", r.text)); dl.append(el("dt", "", r.when), dd); }
    if (W.rows.length) { parts.push(dl, el("p", "say", P.all === "out" ? "They're at the kerb all over town now, ready for each street's next pick up." : P.all ? "The truck's been, all over town. From 8 am on the day the lids hang back like this." : "Red lid: general waste, every week. Yellow: recycling. Green: garden waste."));
      // (one button, for what comes next: out, then emptied, then in. By themselves they may be out already, or emptied, and then there's less to press)
      const how = Math.max(0, ...night(now())(b.day) || []), to = P.all === "emptied" ? ["", how ? "Back to today" : "Bring the bins in"] : P.all || how === 1 ? ["emptied", "Empty them"] : how ? null : ["out", "Put the bins out"];
      if (to) { const put = el("button", "", to[1]); put.type = "button"; put.addEventListener("click", e => { e.stopPropagation(); put.blur(); P.show(to[0]); P.open(b); }); go.append(put); } }
    a.href = SOURCE; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); go.append(a); parts.push(go);
    if (W.guess) parts.push(el("p", "say", "Council's calendar stops at the end of 2028. After that these are a guess, so check its new one."));
    parts.push(el("p", "ck", `${W.rows.length ? "The day is this street's in" : "From"} Brisbane City Council's open data. ${W.rows.length ? "A few houses have another, so look yours up. " : ""}Checked ${CHECKED}.`)); card.replaceChildren(...parts); card.scrollTop = 0; card.hidden = false; };
  // a tap, as a shop's: near enough and the card opens, further off it says where to walk to. null if it wasn't on one
  P.tap = (eye, way, stop) => { if (P.dead || held()) return null; const F = fly(), q = F && hit(P.bins(eye.x, eye.z), eye, way, stop); if (!q) { P.close(); return null; }
    const { b } = q, dx = F.pos.x - b.x, dz = F.pos.z - b.z, d = Math.hypot(dx, dz) || 1; if (d > CLOSE) { P.close(); return { bin: b, go: { x: b.x + dx / d * 2, z: b.z + dz / d * 2 } }; } P.open(b); return { bin: b, go: null }; };
  P.over = (eye, way, stop) => !P.dead && !!hit(P.bins(eye.x, eye.z), eye, way, stop);  // (is there one under the pointer? Only looked at)
  // everyone's bins out, or emptied, or as they really are now. The yards that are drawn already are drawn again one at a time, the nearest first, a frame each: the work that walking up to them is
  let stale = []; P.show = all => { P.all = all; globalThis.anBinNight = night(now(), all); const Y = yards(), F = fly(); if (!Y) return; const d = Y.data, far = k => { const [i, j] = k.split(":").map(Number); return F ? Math.hypot((i + .5) * 90 - F.pos.x, (j + .5) * 90 - F.pos.z) : 0; };
    stale = [...Y.built.keys()].filter(k => Y.cells.get(k).some(c => d[c + 5] & 1 && (d[c] === 10 || d[c] === 15))).sort((a, b) => far(a) - far(b)); };
  const redo = () => { const Y = yards(), k = stale.shift(), was = Y?.built.get(k); if (!was) return; const g = Y.build(Y.cells.get(k)); Y.group.remove(was); was.traverse(o => o.geometry?.dispose()); Y.built.set(k, g); Y.group.add(g); m.lgDebug().invalidate?.(); };
  // never while a thumb is on a stick. The card goes once you've walked off, or got into something: looked at twice a second
  let n = 0; P.frame = () => { if (P.dead) return; if (stale.length && !held()) redo(); if (!P.at || ++n % 30) return; const F = fly(); if (F && !held() && (!walking() || Math.hypot(F.pos.x - P.at.x, F.pos.z - P.at.z) > CLOSE + 4)) P.close(); };
  P.dispose = () => { P.dead = true; clearTimeout(P.wait); stale = []; card.remove(); style.remove(); };
  return P;
}
