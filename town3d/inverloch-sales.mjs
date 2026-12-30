// The properties for sale in Inverloch (Ash, 23 December 2026: "Add in the properties for sale with a for sale sign out the front of them. Clicking on
// it when close should offer to go to the listing on the persons chrome", and "add to layers, an ability to turn on the ability to see pink markers for
// sales from top down view"). A plain FOR SALE board out the front of each, a card with its address, price and a link to the real listing when you click
// or tap one from close by, and a pin over each from above, off until Layers turns it on.
// Which they are, their links and where the boards stand come from inverloch-sales.json, written by tools/inverloch/sales.py: change them there.
// Each board has its street number on it, so it's plain which house it's for (Ash: "right now its hard to know which of 2 properities are for sale").
// The board is a drawing of our own: no agency's logo, photos or wording, and nobody's name. Its band and its pin are in the colour of the agency it's listed with (Ash, 25 December
// 2026: "With the property listings they are all pink in Inverloch atm. Use a colour that matches the agent, update the sign and the top down icon"): LOOKS and AGENCIES, below.
// Its card also has two offers (Ash, 25 December 2026: "1 - see an example high res house with walk in. 2 - please make this house high res $50. Currently free. Triggers email
// to Ashley@digital380.com.au. Person declares if owner or licensed agent with authority"). The first goes to 1 Albatross Drive. The second asks who you are, then writes the email in
// your own email app for you to send: nothing you type is sent or kept anywhere else.
// Moorooka's signs are these too, with its own list (moorooka-sales.json, written by tools/moorooka/sales.py): a list with no `houses` in it gets no detail on its houses.
import { installSaleHouses } from "./inverloch-sale-houses.mjs?v=3";  // (their houses, in a little more detail: raise this when that file changes)
export const CLOSE = 8;    // how close you have to be for its card (m from the board: it's a little way in from the footpath)
export const FREE = 30;    // and in Free view, how close the view itself has to be (m, straight to the board. Ash, 24 December 2026: "if i tap a for sale sign whilst im within 15m open it up even in free view", then "Increase the click distance on for sale by x2. No change to on foot")
export const REACH = 45;   // how far off a click on one walks you up to it (Simple controls, as for a shop)
export const ABOVE = 18;   // how high up you have to be for the pins (m over the ground)
export const BOARD = { w: 1.8, low: .75, high: 1.95, post: .09 };
const STEP = 1.35;         // the pins are made again when they'd be this many times too big or small
export const SETTLE = 400; // how long a card that's just come up can't be pressed (ms)
const DAYS = 45;           // past this, the card says the list is getting old

// what a board and its pin look like. c: the band and the top of the pin, ink: the words on it, side: down the pin, ring: round its top. The agencies' own colours, read from their
// sites and their logos on Homely, 25 December 2026. `ours` is for a listing whose agency has no colour here. says: its colour and who that is, for
// Layers. Moorooka's (from atlas down) are off the agencies' logos on Domain and Homely, the same day. A town's drawing has only the looks its own list uses
export const LOOKS = {
  ours: { c: "#e0317f", ink: "#ffffff", side: "#c2186b", ring: "#ffffff", pin: "#ff4fa3" },
  ray: { c: "#ffe206", ink: "#3a3c3e", side: "#b89f00", ring: "#3a3c3e", says: ["yellow", "Ray White"] },
  stockdale: { c: "#d9252b", ink: "#ffffff", side: "#8f1216", ring: "#ffffff", says: ["red", "Stockdale & Leggo"] },
  barry: { c: "#001fb9", ink: "#ffffff", side: "#001275", ring: "#ffffff", says: ["dark blue", "Barry Plant"] },
  realty: { c: "#1a98e8", ink: "#0b1a26", side: "#0d639b", ring: "#ffffff", says: ["light blue", "@realty"] },
  black: { c: "#141414", ink: "#ffffff", side: "#000000", ring: "#ffffff", says: ["black", "the smaller agencies"] },
  owner: { c: "#12b448", ink: "#07240f", side: "#0a7a2f", ring: "#ffffff", says: ["green", "a sale by the owner"] },
  atlas: { c: "#2e2e2e", ink: "#ffffff", side: "#1a1a1a", ring: "#c9c9c9", says: ["charcoal", "Atlas Brisbane"] },
  harcourts: { c: "#001f49", ink: "#ffffff", side: "#00132e", ring: "#1fb4ea", says: ["navy", "Harcourts"] },
  place: { c: "#f26a45", ink: "#220c05", side: "#b0431f", ring: "#ffffff", says: ["orange", "Place"] },
  bhgre: { c: "#339933", ink: "#041a06", side: "#1f6b1f", ring: "#ffffff", says: ["green", "BHGRE Connect"] },
  belle: { c: "#386250", ink: "#ffffff", side: "#234035", ring: "#ffffff", says: ["dark green", "Belle Property"] },
  trustee: { c: "#3b4a9b", ink: "#ffffff", side: "#263170", ring: "#ffffff", says: ["blue", "the Public Trustee"] },
  qrealty: { c: "#1322a3", ink: "#ffffff", side: "#0b1569", ring: "#ffffff", says: ["royal blue", "Q Realty"] },
  stalwart: { c: "#4e4b44", ink: "#ffffff", side: "#34322d", ring: "#f0f0ea", says: ["stone grey", "Stalwart"] },
  network: { c: "#0098a3", ink: "#02191b", side: "#00646b", ring: "#ffffff", says: ["teal", "Property Network"] },
  remax: { c: "#dc1c2e", ink: "#ffffff", side: "#003da5", ring: "#ffffff", says: ["red over blue", "REMAX"] } };
export const AGENCIES = { "Ray White": "ray", "Stockdale & Leggo": "stockdale", "Barry Plant": "barry", "@realty": "realty", "Area Specialist": "black", "eXp Australia": "black", "Independent Estate Agents": "black", "Homes & Acreage": "black", "For Sale By Owner": "owner",
  "Atlas Brisbane": "atlas", "Harcourts All About Property": "harcourts", "Harcourts Property Centre": "harcourts", "Place Woolloongabba": "place", "Place Graceville": "place", "Ray White Moorooka": "ray", "Ray White AKG": "ray", "BHGRE Connect": "bhgre", "Belle Property West End": "belle",
  "Public Trustee of Queensland": "trustee", "Q Realty": "qrealty", "Stalwart Real Estate": "stalwart", "Property Network Salisbury": "network", "REMAX HRG": "remax", "Mark Ward Property": "black", "Torres Property": "black", "Base Property Group": "black" };
export const look = s => LOOKS[AGENCIES[s.agency]] || LOOKS.ours;
// the looks a list uses, the one with the most homes first, and what Layers says of them: every one with two homes or more, and a sale by the owner
export const looksIn = sales => { const n = new Map(); for (const s of sales) n.set(look(s), (n.get(look(s)) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1]).map(q => q[0]); };
export const key = sales => { const all = looksIn(sales).filter(L => L.says), say = all.filter(L => L === LOOKS.owner || sales.filter(s => look(s) === L).length > 1).map((L, i) => `${L.says[0]} ${i ? "" : "is "}${L.says[1]}`); return say.join(", ").replace(/, ([^,]*)$/, " and $1") + (say.length < all.length ? ", with the others in their own colours" : ""); };

// Inverloch's cards have the listing's link and nothing else to reach the agent by (Rod, 25 December 2026: "Suggest you not allow multiple ways for use to contact the agent or see more listing details. That
// could easily get the Agent offside. Let them do their job. Just a simple link to their website listing"; Ash, that afternoon: "Action rods requests"). Take a town out of here and its buttons are back
export const LINK_ONLY = new Set(["Inverloch"]);
// ways to get hold of the agent, where a town's cards have them (Ash, 25 December 2026: "On the for sale sign offer multiple ways of contacting the agent, like their email, consider phone, website etc"). An office's own number and address
// where it has them, else the number on the listing itself: read off the agencies' pages and Homely that day. Nobody's name is in here, but for an address an office gives as its own. No line for a private seller: their number isn't ours to put up, so it's
// the listing. OWN: listings whose agent isn't the one the rest of that agency's are with. A new agency, or a new @realty agent, needs its line
export const CONTACTS = {
  "Ray White": { phone: "03 5662 9533", email: "inverloch@raywhite.com", web: "https://raywhiteinverloch.com.au/" },
  "Stockdale & Leggo": { phone: "03 5674 3977", email: "inverloch@stockdaleleggo.com.au", web: "https://www.stockdaleleggo.com.au/agency/stockdale-leggo-inverloch-113/" },
  "Barry Plant": { phone: "03 5674 2255", ask: "https://www.barryplant.com.au/offices/inverloch/enquiry", web: "https://www.barryplant.com.au/offices/inverloch" },
  "@realty": { phone: "0472 523 445", email: "leo@atrealty.com.au", web: "https://inverlochatrealty.com.au/" },
  "Area Specialist": { phone: "0477 014 357" }, "eXp Australia": { phone: "0400 303 671" }, "Independent Estate Agents": { phone: "0433 301 181" },
  "Homes & Acreage": { phone: "1300 077 557", email: "office@homesacreage.com.au", web: "https://homesacreage.com.au/" },
  // (Moorooka's, the same day. A mobile is the one on the listing, where the office's own number couldn't be read)
  "Atlas Brisbane": { phone: "1300 898 597", email: "info@atlas.com.au", web: "https://www.atlas.com.au/office/brisbane" },
  "Harcourts All About Property": { phone: "07 3848 7369", email: "reception@harcourtsaap.com.au", web: "https://harcourts.net/au/office/all-about-property" },
  "Harcourts Property Centre": { phone: "07 3397 4280", ask: "https://harcourts.net/au/office/property-centre/contact", web: "https://harcourts.net/au/office/property-centre" },
  "Place Woolloongabba": { phone: "07 3153 2999", web: "https://www.eplace.com.au/office/woolloongabba" },
  "Place Graceville": { phone: "07 3379 4311", web: "https://eplace.com.au/office/graceville" },
  "Ray White Moorooka": { phone: "07 3147 8130", email: "moorooka.qld@raywhite.com", web: "https://raywhitemoorooka.com.au/" },
  "Ray White AKG": { phone: "07 3805 3108", email: "akg.qld@raywhite.com", web: "https://www.raywhite.com/office/akg.qld" },
  "BHGRE Connect": { phone: "07 3848 9433", email: "tracy.kennedy@bhgre.com.au", web: "https://www.bhgre.com.au/office/connect/" },
  "Belle Property West End": { phone: "07 3333 1000", web: "https://www.belleproperty.com/west-end" },
  "Public Trustee of Queensland": { phone: "1300 360 044", email: "realestate@pt.qld.gov.au", web: "https://realestate.pt.qld.gov.au/" },
  "Q Realty": { phone: "0420 988 751", ask: "https://qrealty.com.au/contact-sales/", web: "https://www.qrealty.com.au/" },
  "Stalwart Real Estate": { phone: "0490 191 111", web: "https://www.stalwartrealestate.com.au/" },
  "Mark Ward Property": { phone: "0434 917 766" }, "Property Network Salisbury": { phone: "0400 652 424" }, "Torres Property": { phone: "0413 756 333" }, "REMAX HRG": { phone: "0403 794 074" }, "Base Property Group": { phone: "0413 318 954" } };
export const OWN = { "50 Dixon Street": { phone: "0407 831 214" } };
export const contact = s => OWN[s.address] || CONTACTS[s.agency] || null;
// as links: [what the button says, where it goes, what it's called to a screen reader]. A mobile can be texted
export const ways = (s, town) => { const c = contact(s), out = [], e = encodeURIComponent; if (!c) return out; const tel = c.phone?.replace(/\D/g, ""), at = `${s.address}, ${town}`, who = `the agent for ${s.address}`;
  if (tel) { out.push(["Call", `tel:${tel}`, `Call ${who} on ${c.phone}`]); if (/^04/.test(tel)) out.push(["Text", `sms:${tel}`, `Text ${who} on ${c.phone}`]); }
  if (c.email) out.push(["Email", `mailto:${c.email}?subject=${e(`Enquiry: ${at}`)}&body=${e(`Hi,\r\n\r\nI'd like to know more about ${at}.\r\n${s.link}\r\n\r\nThanks`)}`, `Email ${who}`]); else if (c.ask) out.push(["Enquire", c.ask, `Send ${who} an enquiry on their website`]);
  if (c.web) out.push(["Website", c.web, `Open the agency's website`]); return out; };

// a listing as it is in the file: [address, price, link, x, z, yaw (which way the board looks), the agency it's with if that's known, and the day it was read if that's not the list's `checked`]
export const read = file => file.sales.map(([address, price, link, x, z, yaw, agency = "", on = file.checked]) => ({ address, price, link, x, z, yaw, agency, on, nx: Math.sin(yaw), nz: Math.cos(yaw) }));
const day = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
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

// ---- "make this house high res": the email it writes. It's the real house that gets made, inside too, once its owner or their agent says so (Ash, 25 December 2026: "If they
// authorise we will make the real house"). Only the example house's inside is made up. who: { role: "owner" or "agent", name, agency }
// It's just free, with no price crossed out (Rod, 25 December 2026: "Unless you are definitely going to monetize it, suggest changing that to 'contact us if you'd like a free high res upgrade' or similar.
// More likely to get them interested while the site has no users". Ash, 26 December: yes. It said $50, currently free, for a day)
export const TO = "Ashley@digital380.com.au", OFFER = "Contact us if you'd like a free high res upgrade", ROLE = { owner: "I own this property.", agent: "I'm a licensed real estate agent and I have the owner's authority to ask for this." };
export const DECLARE = "I declare that this is true, and I authorise the real house, inside and out, to be modelled and shown to the public.";
// what's still missing, in words, or null
export const missing = ({ role, name, agency, sure }) => !Object.hasOwn(ROLE, role) ? ["role", "Say if you're the owner or a licensed agent."] : !name?.trim() ? ["name", "Add your name."] : role === "agent" && !agency?.trim() ? ["agency", "Add your agency and licence number."] : !sure ? ["sure", "Tick the declaration."] : null;
export const email = (sale, town, who, day) => { const subject = `High res house: ${sale.address}, ${town}`, body = [`Please make this house high res in Explore.`, "", `Address: ${sale.address}, ${town}`, `Listing: ${sale.link}`, ...(sale.agency ? [`Listed with: ${sale.agency}`] : []), "Price: free", "", `Name: ${who.name.trim()}`, ...(who.role === "agent" ? [`Agency and licence number: ${who.agency.trim()}`] : []), "",
  "Declaration", ROLE[who.role], DECLARE, `Declared on ${day}.`, "", "Photos or a floor plan I can send, and anything to leave out:", ""].join("\r\n");
  return { subject, body, href: `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` }; };

// what goes on its board in big figures, so you know which house it's for: "12", "2/21", "7B", "Lot 2"
export const number = address => address.match(/^Lot \d+/)?.[0] || address.split(" ")[0].toUpperCase();
// the drawing the boards share: their picture (ART), then a small space for each one's number
export const SHEET = { w: 1024, h: 896, art: [256, 192], band: [256, 74], cell: [100, 50], cols: 10 };
const under = n => SHEET.art[1] + 6 + Math.ceil(n / SHEET.cols) * (SHEET.cell[1] + 2);  // (where the numbers stop)
export const tall = (n, looks = 0) => Math.min(SHEET.h, Math.ceil((under(n) + Math.ceil(Math.max(0, looks - 7) / 4) * 76) / 128) * 128);  // (only as tall as this many numbers need: SHEET.h for Inverloch's 114, half that for Moorooka's 28)
export const bandAt = (i, n) => i < 4 ? [i * 256, 0] : i < 7 ? [(i - 3) * 256, 76] : [(i - 7) % 4 * 256, under(n) + Math.floor((i - 7) / 4) * 76];  // (the FOR SALE band of a list's look number i, of n homes: the first at the top of the shared picture, six beside it, and any more under the numbers)
const cellAt = i => [2 + (i % SHEET.cols) * (SHEET.cell[0] + 2), SHEET.art[1] + 6 + Math.floor(i / SHEET.cols) * (SHEET.cell[1] + 2)];

// the boards as one shape: a white board on two posts, its picture on the side that looks at the street and plain behind
export const boards = (sales, y0) => { const P = [], C = [], U = [], used = looksIn(sales), H = tall(sales.length, used.length), quad = (a, b, c, d, w, uv) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) C.push(w, w, w); const [x0, t, x1, u] = uv || [600, 172, 600, 172], X = v => v / SHEET.w, Y = v => 1 - v / H; U.push(X(x0), Y(u), X(x1), Y(u), X(x1), Y(t), X(x0), Y(u), X(x1), Y(t), X(x0), Y(t)); };  // (no uv: plain white)
  sales.forEach((s, i) => { const g = y0[i], ax = s.nz, az = -s.nx, at = (a, y, o) => [s.x + ax * a + s.nx * o, g + y, s.z + az * a + s.nz * o], W = BOARD.w / 2, { low, high, post: p } = BOARD, T = .03;  // (a: to the right of you as you read it)
    { const [bx, by] = bandAt(used.indexOf(look(s)), sales.length), [w, h] = SHEET.band, [aw, ah] = SHEET.art, cut = high - (high - low) * h / ah;  // (its band in its own colour, and the rest of the picture under it)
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

// a home's pin as a picture, for a button or a line of words: the same colours as the ones in the town
export const pinIcon = s => { const L = look(s), v = document.createElementNS("http://www.w3.org/2000/svg", "svg"), add = (tag, o) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in o) e.setAttribute(k, o[k]); v.append(e); }; v.setAttribute("viewBox", "0 0 24 31"); v.setAttribute("aria-hidden", "true");
  add("path", { d: "M2.6 15 12 30.4 21.4 15z", fill: L.side }); add("circle", { cx: 12, cy: 11.5, r: 10.9, fill: L.ring, stroke: "rgba(16,24,32,.35)", "stroke-width": .8 }); add("circle", { cx: 12, cy: 11.5, r: 8.2, fill: L.pin || L.c }); return v; };

const CSS = `
.bs-sale { position: absolute; z-index: 6; left: 50%; top: calc(64px + env(safe-area-inset-top)); transform: translateX(-50%); width: min(340px, calc(100% - 24px)); box-sizing: border-box; padding: 12px 14px 14px; border-radius: 16px; background: rgba(18, 24, 32, 0.95); color: #fff; pointer-events: auto; font: 500 0.92rem/1.35 var(--ui, system-ui, sans-serif); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35); }
.bs-sale[hidden] { display: none; }
.bs-sale .hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.bs-sale .tag { display: inline-block; margin: 0 0 5px; padding: 2px 9px; border-radius: 999px; background: #ff4fa3; color: #1a0610; font-weight: 800; font-size: 0.78rem; }
.bs-sale h2 { margin: 0; font: 800 1.12rem/1.2 var(--ui, system-ui, sans-serif); color: #fff; }
.bs-sale .pr { margin: 4px 0 0; font-weight: 700; color: #ffd0e5; }
.bs-sale .ag { margin: 4px 0 0; color: #c9d3de; }
.bs-sale .in { margin: 8px 0 0; }
.bs-sale .ways { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 0; }
.bs-sale .no { margin: 5px 0 0; color: #c9d3de; font-size: 0.8rem; overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; }
.bs-sale .x { flex: none; width: 44px; height: 44px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
.bs-sale a:not(.go) { display: flex; align-items: center; justify-content: center; min-height: 44px; margin: 12px 0 0; box-sizing: border-box; padding: 0 14px; border-radius: 999px; background: #fff; color: #101820; font-weight: 700; text-decoration: none; }
.bs-sale .ck { margin: 10px 0 0; color: #c9d3de; font-size: 0.8rem; }
.bs-sale { max-height: calc(100% - 76px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); overflow: auto; }
.bs-sale .ways a { flex: 1 1 auto; margin: 0; padding: 0 10px; border: 1px solid rgba(255, 255, 255, 0.45); background: transparent; color: #fff; font-size: 0.88rem; }
.bs-sale .go { display: block; width: 100%; min-height: 52px; margin: 8px 0 0; box-sizing: border-box; padding: 8px 14px; border: 0; border-radius: 14px; background: rgba(255, 255, 255, 0.12); color: #fff; font: 700 0.95rem/1.25 var(--ui, system-ui, sans-serif); text-align: left; text-decoration: none; cursor: pointer; }
.bs-sale .go.first { margin-top: 12px; }
.bs-sale .go small { display: block; margin-top: 2px; color: #d5dde6; font-weight: 500; font-size: 0.82rem; }
.bs-sale .go s { color: #b9c4cf; }
.bs-sale .go b { color: #9ff0b8; }
.bs-sale .ask p { margin: 8px 0 0; }
.bs-sale fieldset { margin: 10px 0 0; padding: 0; border: 0; } .bs-sale legend { padding: 0; font-weight: 700; }
.bs-sale .ask label.pick { display: flex; flex-flow: row nowrap; align-items: flex-start; gap: 10px; min-height: 44px; box-sizing: border-box; padding: 10px 2px; cursor: pointer; } .bs-sale .ask label.pick input { flex: none; width: 22px; height: 22px; margin: 0; accent-color: #ff4fa3; } .bs-sale .ask label.pick span { flex: 1; min-width: 0; }
.bs-sale .ask label.line { display: block; margin: 8px 0 0; font-weight: 700; } .bs-sale .ask label.line[hidden] { display: none; }
.bs-sale .ask label.line input { display: block; width: 100%; min-height: 44px; margin-top: 4px; box-sizing: border-box; padding: 8px 12px; border: 1px solid rgba(255, 255, 255, 0.55); border-radius: 10px; background: rgba(255, 255, 255, 0.1); color: #fff; font: 500 16px var(--ui, system-ui, sans-serif); }
.bs-sale .ask .bad { color: #ffc9c9; font-weight: 700; } .bs-sale .ask .bad:empty { display: none; }
.bs-sale .ask .send { display: block; width: 100%; min-height: 48px; margin: 10px 0 0; border: 0; border-radius: 999px; background: #fff; color: #101820; font: 700 0.98rem var(--ui, system-ui, sans-serif); cursor: pointer; }
.bs-sale .ask .two { background: rgba(255, 255, 255, 0.14); color: #fff; }
.bs-sale .go:focus-visible, .bs-sale input:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }
.bs-sale a:focus-visible, .bs-sale button:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }
@media (max-height: 520px) { .bs-sale { top: calc(54px + env(safe-area-inset-top)); width: min(320px, calc(100% - 330px)); min-width: 260px; } }`;

// example: { go: takes you to the example house (false if it can't just now) } or { link: its page, in a town without one }; town: its name, for the email. bright: a town whose model can't give the boards a light of their own (Moorooka's). root: Explore's layer; canvas: what the view is drawn on; fly: gives the view (BS.fly); free: takes you to Free view; toast: a word on the screen
export function installSales(T, m, file, { root, canvas, fly, free, toast, example, town = "Inverloch", bright = false, now = () => new Date() }) {
  const list = read(file), y0 = list.map(s => m.groundAt(s.x, s.z)), I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], P = { list, dead: false, sale: null, on: false, allowed: true }, GONE = new Array(16).fill(0), ours = list.every(s => look(s) === LOOKS.ours);  // (ours: a town with no agency's colours, so they're all pink)
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const paint = () => { const c = document.createElement("canvas"); c.width = SHEET.w; const used = looksIn(list); c.height = tall(list.length, used.length); const g = c.getContext("2d"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 50px Arial, Helvetica, sans-serif"; for (const [i, L] of used.entries()) { const [x, y] = bandAt(i, list.length); g.fillStyle = L.c; g.fillRect(x, y, ...SHEET.band); g.fillStyle = L.ink; g.fillText("FOR SALE", x + 128, y + 39, 236); }
    g.fillStyle = "#33414e"; g.font = "bold 19px Arial, Helvetica, sans-serif"; g.fillText("Tap for more", 128, 173, 236);
    g.fillStyle = "#1f2a33"; list.forEach((s, i) => { const [x, y] = cellAt(i), t = number(s.address); let px = 50; do g.font = `bold ${px}px Arial, Helvetica, sans-serif`; while (g.measureText(t).width > SHEET.cell[0] - 6 && (px -= 2) > 16); g.fillText(t, x + SHEET.cell[0] / 2, y + SHEET.cell[1] / 2 + 2); }); return c; };
  // (a little light of their own, so the half of them that face away from the sun can still be read)
  // (Moorooka's model has no such light, and in its shade an orange band looked brown. So there they're drawn at their own brightness, as the shops' signs are)
  const stand = () => m.addParts([bright ? { ...boards(list, y0), map: paint(), unlit: true, color: [.88, .88, .87], matrix: P.allowed ? I4 : GONE } : { ...boards(list, y0), map: paint(), roughness: .8, matrix: P.allowed ? I4 : GONE, cut: true, onMesh: M => { const t = M.material; if (t?.emissive) { t.emissive.setRGB(.34, .34, .34); t.emissiveMap = t.map; t.needsUpdate = true; } } }]); let stood = stand();

  // their houses. The signs still stand if this fails
  if (file.houses) try { P.houses = installSaleHouses(T, m, file, { eye: () => fly()?.pos, signs: list }); } catch (e) { P.houses = null; console.warn("Inverloch: the detail on the houses for sale could not be added", e); }

  // ---- the card
  const style = el("style", "", CSS), card = el("div", "bs-sale"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  const held = () => !!fly()?.joys?.some(j => j.held()), foot = () => !!T.walk && !T.car?.in && !fly()?.drive, off = s => { const F = fly(); return F ? Math.hypot(F.pos.x - s.x, F.pos.z - s.z) : Infinity; };
  // (a tap somewhere else puts the card away, but not while you're filling in the form: that's its x, Back, or walking off)
  P.close = sure => { if (card.hidden || (P.asking && sure !== true)) return false; card.hidden = true; P.sale = null; P.asking = false; return true; };
  const button = (cls, text, f) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); f(b); }); return b; };
  const top = s => { const hd = el("div", "hd"), who = el("div"), x = button("x", "\u00d7", () => P.close(true)); x.setAttribute("aria-label", "Close"); const L = look(s), tag = el("span", "tag", "For sale"), pr = el("p", "pr", s.price || "No price on the listing"); who.append(tag, el("h2", "", s.address), pr);
    if (L !== LOOKS.ours) { tag.setAttribute("style", `background:${L.c};color:${L.ink};box-shadow:0 0 0 1px rgba(255,255,255,.45)`); pr.setAttribute("style", "color:#fff"); } if (s.agency) { who.append(el("p", "ag", `Listed with ${s.agency}`)); } hd.append(who, x); return hd; };
  // (it opens as the finger lifts, and the phone's click comes just after, on whatever's under the finger by then: Call, or the high res request. So a card that's just come up can't be pressed for a moment)
  const settle = () => { if (!card.hidden) return; clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; }, SETTLE); };
  P.open = s => { if (P.asking && P.sale === s) return; settle(); P.sale = s; P.board = false; P.asking = false; const a = el("a", "", "Open the listing"), home = T.openHouse?.has ? T.openHouse.has(s.address) : T.openHouse?.address === s.address, eg = example && (example.link || T.openHouse) ? example : null; a.href = s.link; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => a.blur()); card.setAttribute("aria-label", `For sale: ${s.address}`);
    const kids = [top(s)], plain = LINK_ONLY.has(town), W = plain ? [] : ways(s, town), c = contact(s); if (plain) kids.push(a);
    if (W.length) { const row = el("div", "ways"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Contact the agent"); for (const [text, href, label] of W) { const w = el("a", "", text); w.href = href; w.setAttribute("aria-label", label); if (/^https/.test(href)) { w.target = "_blank"; w.rel = "noopener"; } w.addEventListener("click", () => w.blur()); row.append(w); } kids.push(row, el("p", "no", [c.phone, c.email].filter(Boolean).join("  \u00b7  "))); }
    if (home) kids.push(el("p", "in", `${T.openHouse.address === s.address ? "This is the example house: walk" : "You can go inside this one: walk"} in the front door and look round. For privacy, the inside isn't the real one.`));  // (inverloch-open-house.mjs, inverloch-open-homes.mjs)
    if (eg && !home) { let b; if (eg.link) { b = el("a", "go first"); b.href = eg.link; b.target = "_blank"; b.rel = "noopener"; b.addEventListener("click", () => b.blur()); } else b = button("go first", "", () => { if (eg.go() === false) toast?.("Finish the race first."); else P.close(true); }); b.append("See an example high res house", el("small", "", eg.link ? "One you can walk into, in Inverloch" : "Goes to one you can walk into")); kids.push(b); }
    if (!home) { const b = button("go" + (eg ? "" : " first"), "", () => P.ask(s)); b.append(OFFER, el("small", "", "For this house's owner or their agent")); kids.push(b); }
    card.replaceChildren(...kids, ...(plain ? [] : [a]), el("p", "ck", `Opens ${site(s.link)} in your browser. Price as listed on ${when(s.on)}${old(s.on, now()) ? ", which is a while ago now, so it may have changed or sold" : "; it may have changed since"}. ${home ? "The listing shows the real inside." : "The house here is a rough model."}`)); card.hidden = false; card.scrollTop = 0; };
  // ---- asking for a house in high res: who you are, a declaration, then the email
  P.ask = s => { P.sale = s; P.asking = true; const box = el("div", "ask"), bad = el("p", "bad"), set = el("fieldset"), who = {}, line = (key, text, max, auto) => { const l = el("label", "line", text), i = el("input"); i.type = "text"; i.maxLength = max; i.autocomplete = auto; i.addEventListener("input", () => { who[key] = i.value; }); l.append(i); who["$" + key] = i; return l; };
    bad.setAttribute("role", "alert"); set.append(el("legend", "", "Who are you?")); const agency = line("agency", "Agency and licence number", 80, "organization"); agency.hidden = true;
    for (const [role, text] of [["owner", "I own this property"], ["agent", "I'm a licensed agent with the owner's authority"]]) { const l = el("label", "pick"), i = el("input"); i.type = "radio"; i.name = "bs-sale-role"; i.addEventListener("change", () => { who.role = role; agency.hidden = role !== "agent"; }); who.$role ||= i; l.append(i, el("span", "", text)); set.append(l); }
    const sure = el("label", "pick"), tick = el("input"); tick.type = "checkbox"; tick.addEventListener("change", () => { who.sure = tick.checked; }); who.$sure = tick; sure.append(tick, el("span", "", DECLARE));
    const send = button("send", "Write the email", () => { const no = missing(who); bad.textContent = no ? no[1] : ""; if (no) { who["$" + no[0]].focus(); return; }
      const m1 = email(s, town, who, when(day(now()))), a = el("a"); a.href = m1.href; card.append(a); a.click(); a.remove(); send.textContent = "Open the email again"; done.hidden = false; }), done = el("div"); done.hidden = true;
    done.append(el("p", "", `Press Send in your email app to finish. If it didn't open, copy the request and email it to ${TO}.`), button("send two", "Copy the request", b => { const m1 = email(s, town, who, when(day(now()))); (navigator.clipboard?.writeText ? navigator.clipboard.writeText(`To: ${TO}\n${m1.subject}\n\n${m1.body.replace(/\r/g, "")}`) : Promise.reject()).then(() => { b.textContent = "Copied"; }, () => { bad.textContent = `That didn't copy. Email ${TO} instead.`; }); }));
    box.append(el("p", "", "It's free. With your OK, we model the real house in high detail, inside and out, and anyone can walk through it. We leave out alarms, cameras and locks."), set, line("name", "Your name", 60, "name"), agency, sure, bad, send, done, button("send two", "Back", () => { P.asking = false; P.open(s); }), el("p", "ck", "This opens your own email app with the request written out. Nothing you type here is kept in the model."));
    card.setAttribute("aria-label", `Make ${s.address} high res`); card.replaceChildren(top(s), box); card.hidden = false; card.scrollTop = 0; };
  // a click with Simple controls (F.on.clickGo): close by it opens the card, further off it says where to walk to. null if it missed them all
  P.tap = (eye, way, stop) => { if (P.dead || !P.allowed || held()) return null; const q = hit(list, y0, eye, way, stop); if (!q) { P.close(); return null; }
    if (off(q.s) > CLOSE) { P.close(); return { sale: q.s, go: { x: q.s.x + q.s.nx * 3.6, z: q.s.z + q.s.nz * 3.6 } }; } P.open(q.s); return { sale: q.s, go: null }; };
  P.over = (eye, way, stop) => !P.dead && P.allowed && !!hit(list, y0, eye, way, stop);  // (is there one under the pointer? Only looked at)
  // Free view (tapAt, below): the board under a tap, if the view is within FREE of it and no building is in the way (its walls, from the town's own map of them, taken as 3 m high with the roof rising in from there)
  const away = s => { const c = m.getCamera?.(); return c && c.x != null ? Math.hypot(c.x - s.x, c.y - y0[list.indexOf(s)] - 1.35, c.z - s.z) : Infinity; };
  P.boardAt = (sx, sy) => { const c = m.getCamera?.(); if (!c || c.yaw == null) return null; const b = canvas.getBoundingClientRect(), W = b.width, H = b.height, t = Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch);
    const at = (x, y, z) => { const vx = x - c.x, vy = y - c.y, vz = z - c.z, z1 = sn * vx + cs * vz, z2 = -sp * vy + cp * z1; if (z2 > -.5) return null; const k = H / 2 / -z2 / t; return [b.left + W / 2 + (cs * vx - sn * vz) * k, b.top + H / 2 - (cp * vy + sp * z1) * k, k]; };
    const walls = T.invStatic?.wholeTown ? (x, z) => T.invStatic.depth(x, z, 0, 0, .1) : (x, z) => m.solidAt?.(x, z) ? 2 : 0;  // (how far in from its edge. The map has the parked cars in it too, and you see over those: nothing's a building till you're 1.3 m in)
    const seen = (s, i) => { const y = y0[i] + 1.35, n = Math.ceil(Math.hypot(s.x - c.x, y - c.y, s.z - c.z) / .4); for (let j = 1; j < n; j++) { const f = j / n, x = c.x + (s.x - c.x) * f, z = c.z + (s.z - c.z) * f, q = walls(x, z); if (q > 1.3 && c.y + (y - c.y) * f < m.groundAt(x, z) + 3 + Math.min(2, q * .35)) return false; } return true; };
    return near(list, y0, c, at, sx, sy, seen)?.s || null; };
  // a click or a short tap with any controls, at a spot on the screen: only for a board you're close to
  P.tapAt = (sx, sy) => { if (!P.dead && !T.walk) { if (P.on || held() || quiet() || !P.allowed) return false; const s = P.boardAt(sx, sy); if (s) { P.open(s); P.board = true; } else P.close(); return !!s; }  // (Free view. With the pins on, pu below does it)
    if (P.dead || !P.allowed || !foot() || held() || !m.getCamera || !list.some(s => off(s) < CLOSE)) { P.close(); return false; }
    const c = m.getCamera(), r = canvas.getBoundingClientRect(), f = 1 / Math.tan((m.fov ? m.fov() : 50) * Math.PI / 360), cp = Math.cos(c.pitch), fx = -Math.sin(c.yaw) * cp, fy = Math.sin(c.pitch), fz = -Math.cos(c.yaw) * cp, rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), h = r.height / 2;
    const nx = (sx - r.left - r.width / 2) / h / f, ny = -(sy - r.top - h) / h / f, d = [fx + rx * nx - fy * rz * ny, fy + (rz * fx - rx * fz) * ny, fz + rz * nx + fy * rx * ny], l = Math.hypot(...d), q = hit(list, y0, c, d.map(v => v / l));
    if (!q || off(q.s) > CLOSE) { P.close(); return false; } P.open(q.s); return true; };

  // ---- the pins, from above. Made when you're up there with the layer on, again when you've gone much higher or lower, and never under a thumb
  let parts = null, size = 0, tops = [], laid = [], over = null; P.only = null;  // (laid: whose pins those are. only: one agency's, and nobody else's: P.just)
  const drop = () => { if (parts) { parts.remove(); parts = null; } size = 0; }, up = () => { const c = m.getCamera?.(); return c && c.x != null ? c.y - m.groundAt(c.x, c.z) : 0; };
  const lay = () => { const h = up(); if (!P.on || h < ABOVE * (parts ? .85 : 1)) { drop(); return; } const r = Math.max(2.2, Math.min(100, h * .026)); if (parts && r < size * STEP && r > size / STEP) return;
    drop(); size = r; const who = list.map((s, i) => [s, y0[i]]).filter(q => !P.only || q[0].agency === P.only), g = pins(who.map(q => q[0]), who.map(q => q[1]), r); laid = who.map(q => q[0]); tops = g.tops; parts = m.addParts([{ positions: g.positions, colors: g.colors, unlit: true, doubleSide: true, matrix: I4 }]); };
  // which pin is at a spot on the screen: the nearest whose top is within a fingertip of it
  P.pinAt = (sx, sy) => { const c = parts && m.getCamera?.(); if (!c || c.yaw == null) return null; const b = canvas.getBoundingClientRect(), W = b.width, H = b.height, t = Math.tan((m.fov ? m.fov() : 60) * Math.PI / 360), sn = Math.sin(c.yaw), cs = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch); let best = null;
    laid.forEach((s, i) => { const vx = s.x - c.x, vy = tops[i] - c.y, vz = s.z - c.z, x1 = cs * vx - sn * vz, z1 = sn * vx + cs * vz, z2 = -sp * vy + cp * z1; if (z2 > -.5) return;
      const px = b.left + (x1 / -z2 / (t * W / H) + 1) / 2 * W, py = b.top + (1 - (cp * vy + sp * z1) / -z2 / t) / 2 * H, d = Math.hypot(px - sx, py - sy), near = Math.max(20, size / -z2 / t * H / 2); if (d < near && (!best || d < best.d)) best = { s, d }; });
    return best?.s || null; };
  // (listened for only while the layer is on and you're in Free view, passively: they can never hold a thumb up. One short tap with nothing else down)
  const downs = new Map(), quiet = () => T.walk || document.body.classList.contains("bsadmin") || !!document.querySelector(".bs-town-list:not([hidden])"), mine = t => t === canvas || t?.id === "bsGl" || (t?.tagName === "CANVAS" && !!t.closest?.("#bsTown"));
  const pd = e => { if (mine(e.target) && !quiet()) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), n: downs.size }); else downs.delete(e.pointerId); }, pc = e => downs.delete(e.pointerId);
  const pu = e => { const d = downs.get(e.pointerId); downs.delete(e.pointerId); if (!d || d.n || downs.size || quiet() || performance.now() - d.t > 500 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return; const s = P.pinAt(e.clientX, e.clientY), sign = s || held() ? null : P.boardAt(e.clientX, e.clientY); if (s) P.open(s); else if (sign) { P.open(sign); P.board = true; } else P.close(); };
  const listen = yes => { const o = { capture: true, passive: true }, f = yes ? addEventListener : removeEventListener; f("pointerdown", pd, o); f("pointerup", pu, o); f("pointercancel", pc, o); downs.clear(); };
  // one agency's homes and nobody else's, for a real estate office's card (inverloch-agent-homes.mjs). Gives where they are. It ends with its x (P.just()), On foot, or For sale in Layers, and the pins
  // go back to how they were. done: told when it does
  const everyone = () => { if (!P.only) return P.on; const { was, done } = over; P.only = over = null; drop(); done?.(); return was; };
  P.just = (agency, done) => { const was = everyone(); if (P.dead || !P.allowed || !agency) { if (!was) P.show(false); return []; } P.only = agency; over = { was, done }; if (!P.on) { P.on = true; listen(true); } drop(); lay(); return list.flatMap((s, i) => s.agency === agency ? [[s.x, y0[i], s.z]] : []); };
  P.show = want => { if (P.dead || (want && !P.allowed) || (want === P.on && !P.only)) return; everyone(); if (want !== P.on) { P.on = want; listen(want); } if (!want) { drop(); return; } if (T.walk) { free?.(); } toast?.(`${list.length} properties for sale. ${ours ? "The pink pins show from above" : "The pins show from above, each in its agent's colour"}: tap one for its listing.`); };
  // the line for it in Layers (services.mjs, ctx.more)
  const [w1, w2] = ours ? ["A pink pin on the", ""] : ["A pin on the", `, in its agent's colour: ${key(list)}`];
  P.layer = { id: "sale", name: "For sale", what: `${w1} ${list.length} properties listed for sale, seen from above${w2}. Tap one for its listing. Checked ${when(file.checked)}.`, head: "Property", colour: ours ? "#ff4fa3" : `conic-gradient(${looksIn(list).slice(0, 4).map((L, i) => `${L.c} ${i * 90}deg ${i * 90 + 90}deg`).join(", ")})`, on: () => P.on && !P.only, off: () => !P.allowed, toggle: () => P.show(!P.on || !!P.only) };
  // what a real estate agent's card asks (inverloch-shops.mjs): the question, how many homes of theirs are on the list, and the way to see them from above, fetched when it's pressed. null: not an agent
  let missed = 0; P.homesOf = shop => { if (!P.allowed || !/real estate/i.test(shop.k || "")) return null; const name = shop.sells || shop.n, theirs = list.filter(s => s.agency === name), n = theirs.length, on = when(file.checked), pin = () => pinIcon(theirs[0]);
    return { name, n, ask: `What houses is ${name} selling in ${town}?`, note: `${n} for sale. See ${n === 1 ? "it" : "them"} from Sky view.`, none: `No houses for sale in ${town} on our list, as of ${on}.`, pin,
      load: () => import("./inverloch-agent-homes.mjs?v=1" + (missed ? "&again=" + missed : "")).then(M => () => M.showAgent({ T, m, S: P, name, on, pin, root, canvas, fly }), error => { missed++; throw error; }) }; };

  // whether whoever's looking gets any of it (Ash's switch for the estate agents' features, invAgentsFor in app.html). false: the boards are out of sight, the pins go, and nothing here answers a tap, till it's true again. The
  // houses keep their detail either way: they're the town's
  P.allow = on => { if (P.dead || on === P.allowed) return; if (!on) { P.close(true); if (P.on) P.show(false); } P.allowed = on; stood?.setMatrix?.(0, on ? I4 : GONE); };

  let last = 0;  // (four times a second, and never under a thumb)
  P.frame = () => { P.houses?.frame(); const t = performance.now(); if (P.dead || t - last < 250 || held()) return; last = t; if (P.only && T.walk) P.just(); if (P.on || parts) lay(); if (P.sale && T.walk && (!foot() || off(P.sale) > CLOSE + 4)) P.close(true); else if (P.sale && P.board && !T.walk && away(P.sale) > FREE + 6) P.close(true); };
  // a computer has changed to its sharper town: in Moorooka the ground's up to 30 cm different there, so the boards and pins go on that. Nothing's touched where it's the same (Inverloch, and any phone)
  P.swapped = () => { if (P.dead) return; const now = list.map(s => m.groundAt(s.x, s.z)); if (now.every((y, i) => Math.abs(y - y0[i]) < .02)) return; y0.splice(0, y0.length, ...now); stood?.remove?.(); stood = stand(); if (parts) { drop(); lay(); } };
  P.dispose = () => { P.dead = true; over?.done?.(); clearTimeout(P.wait); P.houses?.dispose(); if (P.on) listen(false); parts = null; card.remove(); style.remove(); };
  return P;
}
