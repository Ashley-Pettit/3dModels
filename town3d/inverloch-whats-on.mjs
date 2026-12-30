// What's on: a calendar on a post at each place in Inverloch with something coming up, showing the day of the next one. Tap it for what's on there, the dates and times, and a link to each
// (Ash, 26 December 2026, number 5 on the ideas list: "What's on pins (0.1 MB): tap for dates and times. I'd pin the Lions' twilight market first, since The Glade hosts it from 30 December",
// and "Try to pin a few more"). On foot they're part of the town. In Sky view they're a layer, off till you turn on What's on in Layers, as For sale is, and then they grow as you go up, so you can still
// see and tap them (Ash, later that day: "The what's on boxes are a bit big. In sky view they should be a layer"). Go to has the same list, soonest first.
//
// TO ADD ONE: a line in EVENTS, and its place in PLACES if that's new. Nothing else: its calendar goes up SOON days before, moves on to the next date by itself, and comes down when it's over.
//   at   its place, in PLACES      n  its name      say  anything else worth knowing, in a sentence      here  what to do to see it here, if anything      also  other words someone might look for it by, in Go to
//   on   when: a list of [dates, times, its page]. Dates are "2026-12-30 2027-01-06" (just those), "2026-12-27..2027-01-08" (every day from one to the other) or "Sat" (every week).
//        Times are by the clock in Inverloch: "15:00-20:00", two with a space between, "08:00" (only the start is known), "09:00-" (from), "-16:00" (till) or "" (not given).
//   not  days in the middle that it isn't on       u  its page, where all its dates have the one
// Only what its organiser or the Visit Inverloch guide says, checked on the day in CHECKED. No pubs or tastings: children play this.
//
// Light: one piece and one small picture, about 0.15 MB together, made and sent as the town opens. Nothing's fetched, and nothing new is listened for: the taps come from Explore's own (T.whatson.tapAt).
// Nothing on the page or in the town changes while a thumb's on a stick.
const V = "https://www.visitinverloch.co/whats-on/", LIBRARY = "A school holiday craft morning for children, at the library. Register first.";
export const CHECKED = "26 December 2026", ALL = "https://www.visitinverloch.co/whats-on", SOON = 45;
export const PLACES = {  // x and z are where its calendar stands, in the town's metres; look is where Go to's Jump puts you, and which way you face
  glade: { n: "The Glade", a: "The Esplanade", x: 10.2, z: -204.2, look: [12.3, -209.2, 2.84] },
  env: { n: "Bunurong Environment Centre", a: "1 Ramsey Boulevard", x: -80, z: -281, look: [-74, -288.5, 2.467] },
  hub: { n: "Inverloch Library and the Hub", a: "16 A'Beckett Street", x: -214.5, z: -374.2, look: [-207.5, -366.5, .738] },
  reserve: { n: "The Recreation Reserve", a: "11 Reilly Street", x: -163.2, z: -517.6, look: [-154.3, -515.3, 1.21] },  // (just in the gate, clear of the carnival's rides. You're put where you can see its button beside it as well: inverloch-carnival.mjs)
  bowls: { n: "Inverloch Bowls Club", a: "20 The Esplanade", x: 170.5, z: -133.5, look: [163.5, -126, -.751] },
  rotary: { n: "Rotary Centenary Park", a: "Ramsey Boulevard", x: -651, z: 233, look: [-645, 241, .644] },
  angling: { n: "Anderson Inlet Angling Club", a: "88 The Esplanade", x: 996.6, z: -272.3, look: [1003, -266.3, .817] },
  surf: { n: "Inverloch Surf Beach", a: "Surf Parade", x: -2457.4, z: 1033.2, look: [-2450, 1026.5, 2.307] },
  yacht: { n: "South Gippsland Yacht Club", a: "22 The Esplanade", x: 88.3, z: -153.5, look: [92, -145, .41] },
};
export const EVENTS = [
  { at: "reserve", n: "Inverloch Family Carnival", also: "rides show fairground fun fair ferris dodgems", on: [["2026-12-26..2027-01-26", "18:00-22:00"]], say: "Rides, games, fairy floss and donuts. Free to get in, then you pay by the ride. Cash only, with an ATM there.", here: T => T.carnivalDay?.kept || T.carnivalDay?.off || T.carnival?.enabled ? "" : " To see it here, press the yellow button inside the gate.", u: V + "inverloch-family-carnival-sadxw" },
  { at: "reserve", n: "New Year's Eve fireworks", also: "nye new years countdown", on: [["2026-12-31", "21:15-22:00"]], say: "They start at 9:30 pm. There are none at midnight.", u: V + "inverloch-new-years-eve-fireworks" },
  { at: "glade", n: "Farmers' market", also: "lions community sunday stalls produce", on: [["2026-12-27", "08:00-13:00"]], say: "The Inverloch Lions' market: local produce, food stalls and music.", u: V + "inverloch-lions-community-farmers-market-the-glade-lm3ct-n8ycx-h7kcp-dwhgm-wgrh8" },
  { at: "glade", n: "Twilight market and music", also: "lions farmers stalls produce band night", on: [["2026-12-30 2027-01-06 2027-01-13 2027-01-20", "15:00-20:00"]], say: "The Inverloch Lions' market: local stalls, food and live music.", u: V + "inverloch-lions-twilight-community-farmers-market" },
  { at: "bowls", n: "Barefoot bowls", also: "lawn bowling summer", on: [["2026-12-27..2027-01-08", "17:00-18:30 19:00-20:30"]], not: ["2027-01-01"], say: "$12 each, and no need to book. Flat shoes or bare feet.", u: V + "barefoot-bowls-inverloch" },
  { at: "rotary", n: "parkrun", also: "park run running walk jog 5k 5km", on: [["Sat", "08:00"]], say: "A free 5 km walk, jog or run. You register once, before your first.", u: "https://www.parkrun.com.au/inverloch/" },
  { at: "hub", n: "Rotary New Year's market", also: "stalls saturday", on: [["2027-01-02", "09:00-13:30"]], say: "Stalls inside the Hub and out the front.", u: V + "rotary-market-1" },
  { at: "angling", n: "Angling Club open day", also: "fishing market stalls car boot sale trash and treasure", on: [["2027-01-03", "09:00-16:00"]], say: "Stalls, a car boot sale, a sausage sizzle and Devonshire teas. Free to get in.", u: V + "kongwak-market-march-ntt23-lg4d8-8lpkl" },
  { at: "env", n: "Rockpool Ramble", also: "rock pool beach kids shells", on: [["2027-01-02", "12:30-14:30", V + "rockpool-ramble-sgcs-2027"], ["2027-01-13", "09:30-11:30", V + "rockpool-ramble-sgcs-summer-by-the-sea"]], say: "Free, but everyone needs a ticket. Meet at the centre: you need your own way to Flat Rocks." },
  { at: "env", n: "Dinosaur Discovery at the Caves", also: "fossils dinosaurs kids", on: [["2027-01-05", "15:00-17:00", V + "dinosaur-discovery-inverloch-2027"], ["2027-01-14", "10:00-12:00", V + "dinosaur-discovery-inverloch-2027-3wr6p"]], say: "You have to book. Meet at the centre: you need your own way to the Caves." },
  { at: "env", n: "Stingrays of Inverloch", also: "rays jetty pier kids", on: [["2027-01-07", "14:00-16:00"]], say: "Free, but you have to book. A walk from the centre to the pier.", u: V + "stingrays-inverloch-sgcs-pier" },
  { at: "env", n: "Wildlife of the Night", also: "spotlight animals possum koala kids", on: [["2027-01-08", "20:30-22:30"]], say: "Free, but you have to book. Meet at the centre: you need your own way to Screw Creek, and a torch.", u: V + "wildlife-of-the-night-4gllm" },
  { at: "env", n: "Dinosaur Discovery Laboratory", also: "fossils dinosaurs lab kids", on: [["2027-01-09", "14:00-16:00"]], say: "Free, but you have to book. Make a fossil to take home.", u: V + "dinosaur-palaeo-sgcs" },
  { at: "surf", n: "Disabled Surfers' surf day", also: "disabled surfers association dsa surfing accessible volunteer", on: [["2027-01-09 2027-02-13", "09:00-"]], say: "Surfers and helpers both register first. Check the start time when you do.", u: "https://events.humanitix.com/dsabasscoast_inverloch2027" },
  { at: "hub", n: "Decorate a picture frame", also: "library craft kids holidays", on: [["2027-01-06", "10:30-11:15"]], say: LIBRARY, u: V + "decorate-picture-frame-invy-library" },
  { at: "hub", n: "Paper plate flower wreath", also: "library craft kids holidays", on: [["2027-01-11", "10:30-11:30"]], say: LIBRARY, u: V + "paper-plate-flower-werath" },
  { at: "hub", n: "Make a dolphin mobile", also: "library craft kids holidays", on: [["2027-01-13", "10:30-11:30"]], say: LIBRARY, u: V + "make-a-dolphin-inverloch-library" },
  { at: "hub", n: "Scribble, Splat, Draw", also: "library art drawing kids holidays ngv", on: [["2027-01-14", "10:30-11:30"]], say: "Drawing for children at the library, after the artist Mika Rottenberg.", u: V + "scribble-splat-draw" },
  { at: "hub", n: "Cheeky Ku' drawing", also: "library art drawing kids holidays ngv aurukun dogs", on: [["2027-01-18..2027-01-23", ""]], say: "Free drop-in drawing for children at the library, after the camp dog sculptures by artists from Aurukun.", u: V + "cheeky-ku-inverloch-library" },
  { at: "yacht", n: "Classic Wooden Dinghy Regatta", also: "wooden boats sailing", on: [["2027-02-20", "09:00-"], ["2027-02-21", "-16:00"]], say: "Old wooden sailing dinghies racing on the inlet, and on show on the beach.", u: V + "wooden-regatta-inverloch-2027" },
  { at: "bowls", n: "Astronomy talk", also: "equinox festival stars stargazing telescope", on: [["2027-03-19", "19:30-21:00", V + "inverloch-equinox-festival-astronomy-talk-march19"], ["2027-03-20", "19:30-21:00", V + "inverloch-equinox-festival-astronomy-talk-march20-2027"]], say: "$5, part of the Equinox Festival. Stargazing at the Lija Lookout follows, with its own tickets." },
  { at: "hub", n: "Equinox Wellbeing Expo", also: "equinox festival health stalls", on: [["2027-03-20", "10:00-16:00"]], say: "Part of the Equinox Festival. You need a ticket.", u: V + "wellbeing-expo-2027-inveloch-equinox-festival" },
  { at: "glade", n: "Live at The Glade", also: "equinox festival concert music band", on: [["2027-03-20", "16:30-21:30"]], say: "Free live music, food trucks and stalls, part of the Equinox Festival.", u: V + "equinoxfestival-glade-music-lineup" },
  { at: "glade", n: "Equinox farmers' market", also: "equinox festival lions community sunday stalls produce", on: [["2027-03-21", "08:00-13:00"]], say: "The Inverloch Lions' market, part of the Equinox Festival.", u: V + "inverloch-lions-community-farmers-market-the-glade-equinoxfestival" },
  { at: "hub", n: "Inverloch Art Show", also: "paintings gallery exhibition easter", on: [["2027-03-26..2027-03-29", "10:00-16:00"]], say: "The 39th, over Easter, in the stadium at the Hub.", u: V + "inverloch-art-show-2027" },
];

// Moorooka has these too (moorooka-whats-on.mjs): the same calendars and card, with a town of its own in place of this one
export const INVERLOCH = { tz: "Australia/Melbourne", places: PLACES, events: EVENTS, post: "Inverloch VIC 3996", all: ["All of Inverloch's events", ALL], from: `From the Visit Inverloch guide and the organisers, checked ${CHECKED}.`, what: `markets, music, fireworks, library days. Tap one for dates and times. Checked ${CHECKED}.` };

// ---- the clock and the calendar in the town, wherever you're playing from: its own date and time, written as if they were UTC's
const MIN = 6e4, DAY = 864e5, NB = "\u00a0", WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const clocks = {}, clock = tz => clocks[tz] ??= new Intl.DateTimeFormat("en-AU", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" });
export const wall = (now, tz = INVERLOCH.tz) => { const q = Object.fromEntries(clock(tz).formatToParts(now).map(p => [p.type, +p.value])); return Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute); };
const day = t => t - (t % DAY + DAY) % DAY, D = t => new Date(t), wd = t => WEEK[D(t).getUTCDay()], dm = t => `${D(t).getUTCDate()}${NB}${MONTH[D(t).getUTCMonth()]}`, full = t => `${wd(t)}${NB}${dm(t)}`;
const and = L => L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} and ${L.at(-1)}`, clockAt = s => (+s.slice(0, 2) * 60 + +s.slice(3)) * MIN;
export const time = t => { const m = Math.round((t % DAY) / MIN), h = Math.floor(m / 60); return `${h % 12 || 12}${m % 60 ? ":" + String(m % 60).padStart(2, "0") : ""}${NB}${h < 12 ? "am" : "pm"}`; };
// a row's dates, from the day `from` on. Something that's on every week goes on for 60 days
const dates = (text, not, from) => { let L; const k = WEEK.indexOf(text); if (k >= 0) L = Array.from({ length: 60 }, (_, i) => from + i * DAY).filter(t => D(t).getUTCDay() === k);
  else if (text.includes("..")) { const [a, b] = text.split("..").map(Date.parse); L = []; for (let t = Math.max(a, from); t <= b; t += DAY) L.push(t); } else L = text.split(" ").map(Date.parse).filter(t => t >= from);
  return L.filter(t => !not?.some(s => Date.parse(s) === t)); };
// a row's times on one day: [from, to, which of them were given]
const spans = text => !text ? [[0, DAY, ""]] : text.split(" ").map(s => { const [a, b] = s.split("-"); return b === undefined ? [clockAt(a), clockAt(a) + 60 * MIN, "a"] : [a ? clockAt(a) : 0, b ? clockAt(b) : DAY, (a && "a") + (b && "b")]; });
// every time an event's still to come, or on now, soonest first: { e the event, row, from, to, given }
export const coming = (e, now) => e.on.flatMap(row => dates(row[0], e.not, day(now)).flatMap(d => spans(row[1]).map(([a, b, given]) => ({ e, row, from: d + a, to: d + b, given })))).filter(o => o.to > now).sort((a, b) => a.from - b.from);
export const at = (place, now, events = EVENTS) => events.filter(e => e.at === place).map(e => ({ e, next: coming(e, now)[0] })).filter(q => q.next).sort((a, b) => a.next.from - b.next.from);

// ---- in words
const hours = text => and(spans(text).map(([a, b, given]) => given === "ab" ? `${time(a)} to ${time(b)}` : given === "b" ? `till ${time(b)}` : given === "a" ? (text.includes("-") ? "from " : "") + time(a) : ""));
const month = t => D(t).getUTCMonth(), list = L => L.length === 1 ? full(L[0]) : L.length > 4 && L.every((t, i) => !i || t - L[i - 1] === 7 * DAY) ? `${WEEKDAY[D(L[0]).getUTCDay()]}s, ${dm(L[0])} to ${dm(L.at(-1))}` : L.every(t => wd(t) === wd(L[0])) ? `${WEEKDAY[D(L[0]).getUTCDay()]}s ${and(L.map((t, i) => i + 1 < L.length && month(L[i + 1]) === month(t) ? String(D(t).getUTCDate()) : dm(t)))}` : and(L.map(full));
// when a row of an event is on: "Wednesdays 30 Dec, 6, 13 and 20 Jan, 3 pm to 8 pm", or "" once it's all over
export const when = (e, row, now) => { const L = coming({ ...e, on: [row] }, now); if (!L.length) return ""; const all = [...new Set(L.map(o => day(o.from)))], text = row[0], h = hours(row[1]); let w;
  if (WEEK.includes(text)) w = `Every ${WEEKDAY[WEEK.indexOf(text)]}`;
  else if (text.includes("..")) { const [a, b] = text.split("..").map(Date.parse), begun = day(now) > a, off = (e.not || []).map(Date.parse).filter(t => t > day(now)); w = (row[1] ? "Every day" : "") + (all[0] === b ? "" : begun ? (row[1] ? " till " : "Till ") + full(b) : `${row[1] ? ", " : ""}${full(a)} to ${full(b)}`) + (off.length ? `, but not ${and(off.map(full))}` : ""); if (all[0] === b) w = full(b); }
  else w = list(all);
  return [w, h].filter(Boolean).join(", "); };
// the line at the top of the card: how soon the next one is
export const soon = (o, now) => { const n = Math.round((day(o.from) - day(now)) / DAY), at = o.given.includes("a") ? ` at ${time(o.from)}` : "", N = o.e.n;
  if (o.from <= now) return o.given ? `On now${o.given.includes("b") ? `, till ${time(o.to)}` : ""}: ${N}` : `On today: ${N}`;
  return n === 0 ? `Today${at}: ${N}` : n === 1 ? `Tomorrow${at}: ${N}` : `Next, ${full(o.from)}${at}: ${N}`; };
// the same in a few words, for Go to: "On now", "Today, 6 pm", "Wed 30 Dec, 3 pm"
export const brief = (o, now) => { const n = Math.round((day(o.from) - day(now)) / DAY); return o.from <= now ? (o.given ? "On now" : "On today") : (n === 0 ? "Today" : n === 1 ? "Tomorrow" : full(o.from)) + (o.given.includes("a") ? `, ${time(o.from)}` : ""); };
// what a calendar shows: the day, and under it the month (or, on the day, the time)
export const page = (o, now) => day(o.from) <= day(now) ? ["TODAY", o.given.includes("a") ? time(o.from).toUpperCase() : ""] : [String(D(o.from).getUTCDate()), MONTH[month(o.from)].toUpperCase()];

// ---- the calendars: a white block on a post, its head in purple with WHAT'S ON across it, the same on all four sides and on top. One picture: the head, then a page for each day that's needed, made at twice this size (sharp): at half of it, as it was until 29 December 2026, the date was only 48 dots across (Ash: "make a bit sharper")
export const SHEET = { w: 384, head: [288, 66], page: [96, 74], cols: 4, sharp: 2 }, BLOCK = { w: .41, low: 2.15, head: 2.77, high: 2.96, post: .035 };
export const tall = n => SHEET.head[1] + Math.ceil(n / SHEET.cols) * SHEET.page[1];
const PURPLE = "#6a2bb8";
export const paint = pages => { const c = document.createElement("canvas"), H = tall(pages.length); c.width = SHEET.w * SHEET.sharp; c.height = Math.round(H * SHEET.sharp); const g = c.getContext("2d"), [hw, hh] = SHEET.head, [pw, ph] = SHEET.page, face = "Arial, Helvetica, sans-serif";
  g.scale(SHEET.sharp, c.height / H); g.fillStyle = "#ffffff"; g.fillRect(0, 0, SHEET.w, H); g.fillStyle = PURPLE; g.fillRect(0, 0, hw, hh); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.font = `bold 46px ${face}`; g.fillText("WHAT'S ON", hw / 2, hh / 2 + 3, hw - 20);
  pages.forEach(([big, small], i) => { const x = i % SHEET.cols * pw, y = hh + Math.floor(i / SHEET.cols) * ph, word = big.length > 2; g.fillStyle = "#1c1330"; g.font = `bold ${word ? 25 : 52}px ${face}`; g.fillText(big, x + pw / 2, y + (word ? (small ? 27 : 38) : 27), pw - 8); g.fillStyle = PURPLE; g.font = `bold ${word ? 18 : 21}px ${face}`; if (small) g.fillText(small, x + pw / 2, y + (word ? 53 : 61), pw - 8); });
  return c; };
// one calendar standing at the middle of everything, as triangles: where each corner is, its colour, and where it is in the picture. cell: which page. foot: how far down its post goes
export const shape = (cell, n, foot = -.4) => { const P = [], C = [], U = [], H = tall(n), { w: W, low, head, high, post: p } = BLOCK, [hw, hh] = SHEET.head, [pw, ph] = SHEET.page, X = v => v / SHEET.w, Y = v => 1 - v / H;
  const quad = (a, b, c, d, s, [x0, y0, x1, y1]) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) C.push(...(typeof s === "number" ? [s, s, s] : s)); U.push(X(x0), Y(y1), X(x1), Y(y1), X(x1), Y(y0), X(x0), Y(y1), X(x1), Y(y0), X(x0), Y(y0)); };  // (a, b, c, d: bottom left, bottom right, top right, top left as you read it)
  const top = [2, 2, hw - 2, hh - 2], x = cell % SHEET.cols * pw, y = hh + Math.floor(cell / SHEET.cols) * ph, leaf = [x + 1, y + 1, x + pw - 1, y + ph - 1], plain = [hw + 20, 20, hw + 20, 20], ink = [6, 6, 6, 6];
  for (const [nx, nz, s] of [[0, 1, 1], [1, 0, .93], [0, -1, .88], [-1, 0, .93]]) { const e = (a, h) => [nz * a + nx * W, h, -nx * a + nz * W]; quad(e(-W, head), e(W, head), e(W, high), e(-W, high), s, top); quad(e(-W, low), e(W, low), e(W, head), e(-W, head), s, leaf);
    const f = (a, h) => [nz * a + nx * p, h, -nx * a + nz * p]; quad(f(-p, foot), f(p, foot), f(p, low), f(-p, low), [.1 * s, .08 * s, .13 * s], plain); }
  const z0 = high - head, lid = (a, z) => [a, high, z]; quad(lid(-W, -W + z0), lid(W, -W + z0), lid(W, -W), lid(-W, -W), 1, top); quad(lid(-W, W), lid(W, W), lid(W, -W + z0), lid(-W, -W + z0), 1, leaf);
  quad([-W, low, -W], [W, low, -W], [W, low, W], [-W, low, W], .55, ink); return { P, C, U }; };
// from Sky view: how many times bigger, for how high up the view is (m over the ground). On foot, and up to 20 m, as they are
export const grow = up => Math.max(1, Math.min(120, up * .05));
// and with a town whose places have their names over them up there (labels: Moorooka), how much further up its post a calendar goes for each time bigger, so it's over the name, not behind it
const LIFT = 2.2, STEP = 1.2, FOOT = 45;  // (changed only when they'd be this many times too big or small; and how far off a tap on one counts on foot, in metres)

const CSS = `.bs-shop.bs-on a.ev { display: block; margin: 8px 0 0; padding: 9px 12px 10px; border: 1px solid rgba(255, 255, 255, 0.28); border-radius: 12px; background: rgba(255, 255, 255, 0.07); color: #fff; text-decoration: none; }
.bs-on .ev .t { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; } .bs-on .ev b { font-weight: 800; } .bs-on .ev i { flex: none; font-style: normal; font-weight: 700; font-size: 0.85rem; text-decoration: underline; text-underline-offset: 2px; } .bs-on .ev span { display: block; margin-top: 2px; } .bs-on .ev .w { color: #e3d2ff; font-weight: 600; }`;
// root: Explore's layer; canvas: what the view's drawn on; fly: gives the view (BS.fly); shut: puts away any other card that's up; free: takes you to Sky view; loading: is the loading screen up?
// town: whose it is. Its apart: its model doesn't hand a piece over once it's made (onMesh), so there's one for each calendar, shown, hidden and made bigger by where it's put (setMatrix).
// labels: the names of its places show in Sky view. ids on an event: the end of each day's own web address
export function installWhatsOn(T, m, { root, canvas, fly, shut, free, loading, now = () => new Date(), town: G = INVERLOCH }) {
  const time = () => wall(now(), G.tz), on = (place, t) => at(place, t, G.events), page0 = ({ e, row, from }) => row[2] || e.u + (e.ids?.[D(from).toISOString().slice(0, 10)] || "");
  const P = { dead: false, on: false, place: null }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };  // (on: the layer, in Sky view)
  // which places have one: those with something on in the next SOON days, as the town opens
  const t0 = time(), up = Object.entries(G.places).map(([id, q]) => ({ id, ...q, next: on(id, t0)[0]?.next })).filter(q => q.next && q.next.from - t0 < SOON * DAY); for (const q of up) q.y = m.groundAt(q.x, q.z); P.up = up;
  const pages = []; for (const q of up) { const v = page(q.next, t0), i = pages.findIndex(o => o[0] === v[0] && o[1] === v[1]); q.cell = i < 0 ? pages.push(v) - 1 : i; }
  // are they up? On foot always, and in Sky view with the layer on. (And while the loading screen is, whichever view you start in, so they go to the graphics chip then and not in the middle of a game)
  const see = () => !!T.walk || (P.on && !P.resting) || !!loading?.();
  // one piece for the lot. They're made bigger in place, about the foot of each one's post: no new piece, and no new picture
  let mesh = null, size = 1, shown = 0, apart = null; const base = [], C = [], U = []; for (const q of up) { const s = shape(q.cell, pages.length); base.push(...s.P); C.push(...s.C); U.push(...s.U); } const each = up.length ? base.length / up.length : 0;
  const lay = (k, out) => { for (let i = 0; i < base.length; i += 3) { const q = up[i / each | 0]; out[i] = q.x + base[i] * k; out[i + 1] = q.y + base[i + 1] * k; out[i + 2] = q.z + base[i + 2] * k; } return out; };
  const lift = k => G.labels ? LIFT * Math.max(0, k - 1) : 0, put = (q, k) => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, q.x, q.y + lift(k), q.z, 1];
  if (up.length && G.apart) { const map = paint(pages); shown = see() ? 1 : 0; apart = m.addParts(up.map(q => { const s = shape(q.cell, pages.length, G.labels ? -.4 - LIFT : -.4); return { positions: new Float32Array(s.P), colors: new Float32Array(s.C), uvs: new Float32Array(s.U), map, unlit: true, matrix: put(q, shown) }; })); }
  else if (up.length) m.addParts([{ positions: lay(1, new Float32Array(base.length)), colors: new Float32Array(C), uvs: new Float32Array(U), map: paint(pages), unlit: true, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    onMesh: M => { mesh = M; size = 1; lay(1, M.geometry.attributes.position.array); M.name = "whats-on"; M.geometry.userData.keepArrays = true; M.frustumCulled = false; M.castShadow = false; M.visible = see(); } }]);
  const held = () => !!fly()?.joys?.some(j => j.held()), afoot = () => !!T.walk && !T.car?.in && !fly()?.drive, cam = () => { const c = m.getCamera?.(); return c && c.x != null && c.yaw != null ? c : null; };
  const fit = () => { if (!mesh && !apart) return; const yes = see(); if (mesh && mesh.visible !== yes) { mesh.visible = yes; m.invalidate?.(); }
    if (apart && !yes) { if (shown) { shown = 0; up.forEach((q, i) => apart.setMatrix(i, put(q, 0))); m.invalidate?.(); } return; } if (!yes) return;
    const c = T.walk || !P.on ? null : cam(), k = c ? grow(c.y - m.groundAt(c.x, c.z)) : 1;
    if (apart) { if (shown && (k === size || (k !== 1 && k < size * STEP && k > size / STEP))) return; size = shown = k; up.forEach((q, i) => apart.setMatrix(i, put(q, k))); m.invalidate?.(); return; } if (k === size || (k !== 1 && k < size * STEP && k > size / STEP)) return; const a = mesh.geometry.attributes.position; if (!a.array?.length) return; size = k; lay(k, a.array); a.needsUpdate = true; m.invalidate?.(); };

  // ---- the card
  const style = el("style", "", CSS), card = el("div", "bs-shop bs-on"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const link = (a, href) => { a.href = href; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); return a; };
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.place = P.from = null; return true; };
  // (it opens as the finger lifts, and the phone's click comes just after, on whatever's under the finger by then: an event's page. So a card that's just come up can't be pressed for a moment, as a shop's can't)
  const settle = () => { if (!card.hidden) return; clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; }, 400); };
  P.open = q => { settle(); shut?.(); const t = time(), L = on(q.id, t), hd = el("div", "hd"), who = el("div"), x = el("button", "x", "\u00d7"), go = el("div", "go"); P.place = q; { const c = cam(), p = fly()?.pos; P.from = T.walk && p ? [p.x, p.y, p.z] : c ? [c.x, c.y, c.z] : null; P.far = P.from && !T.walk ? Math.max(40, Math.hypot(P.from[0] - q.x, P.from[1] - q.y, P.from[2] - q.z) * .6) : 25; }
    x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); P.close(); }); who.append(el("h2", "", `What's on: ${q.n}`), el("p", "", q.a)); hd.append(who, x); card.setAttribute("aria-label", `What's on: ${q.n}`);
    const rows = L.map(({ e, next }) => { const a = link(el("a", "ev"), page0(next)); const top = el("div", "t"); top.append(el("b", "", e.n), el("i", "", "Details")); a.append(top, ...e.on.map(r => when(e, r, t)).filter(Boolean).map(w => el("span", "w", w)), ...(e.say ? [el("span", "", e.say + (e.here?.(T) || ""))] : [])); return a; });
    go.append(link(el("a", "", "Directions"), "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(`${q.n}, ${q.a}, ${q.post || G.post}`)), link(el("a", "", G.all[0]), G.all[1]));
    card.replaceChildren(hd, el("p", "now" + (L[0] && L[0].next.from <= t ? " yes" : ""), L[0] ? soon(L[0].next, t) : "Nothing more on here that we know of."), ...rows, go, el("p", "ck", `${G.from} Plans change, so check the details before you go.`)); card.scrollTop = 0; card.hidden = false; };
  // which calendar is at a spot on the screen: the nearest whose block is within a fingertip of it, and on foot one that's not far off, nor behind a building
  P.find = (sx, sy) => { const c = see() && !P.dead && up.length ? cam() : null; if (!c) return null; const b = canvas.getBoundingClientRect(), W = b.width, H = b.height, t = Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), k = size; let best = null;
    for (const q of up) { const vx = q.x - c.x, vy = q.y + (BLOCK.low + BLOCK.high) / 2 * k + lift(k) - c.y, vz = q.z - c.z, far = Math.hypot(vx, vy, vz); if (T.walk && far > FOOT) continue; const z1 = sn * vx + cs * vz, z2 = -sp * vy + cp * z1; if (z2 > -.5) continue;
      const pm = H / 2 / -z2 / t, d = Math.hypot(b.left + W / 2 + (cs * vx - sn * vz) * pm - sx, b.top + H / 2 - (cp * vy + sp * z1) * pm - sy); if (d > Math.max(24, BLOCK.w * 1.35 * k * pm) || (best && d >= best.d)) continue;
      if (T.walk) { let hid = false; for (let s = 1.5; s < far - 1 && !hid; s += 1) { const f = s / far, x = c.x + vx * f, z = c.z + vz * f; hid = !!m.solidAt?.(x, z) && c.y + vy * f < m.groundAt(x, z) + 6; } if (hid) continue; } best = { q, d }; }
    return best?.q || null; };
  // a click or a short tap, from Explore: on foot, or in Sky view with the layer on. True if it was on one. Any other puts the card away
  P.tapAt = (sx, sy) => { if (P.dead || held() || (T.walk && !afoot())) return false; const q = P.find(sx, sy); if (!q) { P.close(); return false; } P.open(q); return true; };
  // for Go to: everything that's coming up, soonest first
  P.places = () => { const t = time(); return Object.keys(G.places).flatMap(id => on(id, t)).sort((a, b) => a.next.from - b.next.from).map(({ e, next }) => { const q = G.places[e.at]; return { group: "What's on", text: e.n, sub: `${brief(next, t)} \u00b7 ${q.n}`, x: q.x, z: q.z, look: q.look, label: `${e.n}, ${q.n}`, words: `${e.also || ""} what's on whats event events` }; }); };
  // the line for it in Layers (services.mjs, ctx.more). It works as For sale's does: off as the town opens, and turned on from the ground it takes you up to Sky view
  const picked = () => P.on && !P.resting;
  P.show = want => { if (P.dead || want === picked()) return; P.on = want; P.resting = false; if (!want) P.close(); else if (T.walk) free?.(); if (!held()) fit(); };
  // out of the way for a bit, without changing what you've picked in Layers: while you're looking at one real estate agent's homes from above (inverloch-agent-homes.mjs)
  P.rest = yes => { if (P.dead || yes === !!P.resting) return; P.resting = yes; if (yes) P.close(); if (!held()) fit(); };
  P.layer = { id: "whatson", name: "What's on", what: `A purple calendar over the ${up.length} places with something on in the next few weeks, seen from above: ${G.what}`, head: "Events", colour: PURPLE, on: picked, toggle: () => P.show(!picked()) };
  // four times a second, and never under a thumb: up or not, the right size from up here, and the card goes once you've moved off
  let last = 0; P.frame = () => { const t = performance.now(); if (P.dead || t - last < 250 || held()) return; last = t; fit(); if (P.place && P.from) { const c = T.walk ? fly()?.pos : cam(); if (c && ((T.walk && !afoot()) || Math.hypot(c.x - P.from[0], c.y - P.from[1], c.z - P.from[2]) > P.far)) P.close(); } };
  P.dispose = () => { P.dead = true; clearTimeout(P.wait); mesh = apart = null; card.remove(); style.remove(); };
  return P;
}
