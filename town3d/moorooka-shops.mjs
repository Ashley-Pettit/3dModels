// Moorooka's shops: tap one and a small card says what it is, where it is and, where someone has said, whether it's open now, its hours, its
// phone number and its website; and the main street's shops have their hours and number on the door (Ash, 23 December 2026: "Add slightly more
// detail to business around moorooka. Real detail not invented"). The card is Inverloch's (inverloch-shops.mjs). Nothing is looked up while you play.
//
// Which shops there are, what each is, its address and where its front runs all come from MOO_FRONTS in app.html. What's here is the rest,
// by the name on the sign (with "@" and the start of the address where two share one). A shop that isn't here still has a card: its name, what it
// is and its address. NOTHING HERE IS A GUESS: each line's s says who gave the hours or number, and what nobody gave is left out.
//   n  its name, if the sign's isn't it        k  what it is, in place of MOO_FRONTS' words (some of those say what the shop does in the game)
//   a  its address, if it's more exact          p, h, u, x, ph, w, t, s, on  as in inverloch-shops.mjs
//   no the number on its door, if the address doesn't start with it          btn  as in inverloch-shops.mjs
// Where each came from is in town3d/README.md. No Google listings: they can't be copied.
import { installShops, later, key, easter, nth, hours, BOOKING } from "./inverloch-shops.mjs?v=27";

export const CHECKED = "23 December 2026";
const NOV = "16 November 2026";  // (when Explore's food list was last taken from OpenStreetMap: tools/food.py)
const DEC = "24 December 2026";  // (the second lot, each from the page it links to)
const XMAS = "25 December 2026";  // (the third lot, each from the page it links to)
const shut = (a, b) => { const out = {}; for (let t = Date.parse(a); t <= Date.parse(b); t += 864e5) out[new Date(t).toISOString().slice(0, 10)] = "off"; return out; };  // x for a shop that's away, first day and last
const till = (day, line) => Date.now() < Date.parse(day) ? line : undefined;  // a line that comes off the card by itself on that day
export const SAYS = { own: "its own website", osm: "OpenStreetMap", food: "Explore's list of places to eat", osmmdb: "OpenStreetMap and Must Do Brisbane", mdb: "Must Do Brisbane", qh: "Queensland Health's service finder", hd: "healthdirect",
  agfg: "the Australian Good Food Guide", hey: "the Hey Moorooka guide", ownmdb: "its own website and Must Do Brisbane", list: "Grocerize's list of stores", book: "its booking page on Fresha", post: "Australia Post", bcc: "Brisbane City Council", bce: "Brisbane Catholic Education" };

// Queensland's public holidays, with Brisbane's Ekka Wednesday, worked out for any year
export const holidays = y => { const out = new Map(), on = (day, name) => { if (!out.has(key(day))) out.set(key(day), name); }, E = easter(y), wd = (m, d) => later({ y, m, d }, 0).w;
  on({ y, m: 1, d: 1 }, "New Year's Day"); if (wd(1, 1) === 6) on({ y, m: 1, d: 3 }, "New Year's Day holiday"); if (wd(1, 1) === 0) on({ y, m: 1, d: 2 }, "New Year's Day holiday");
  if (wd(1, 26) === 6) on({ y, m: 1, d: 28 }, "Australia Day holiday"); else if (wd(1, 26) === 0) on({ y, m: 1, d: 27 }, "Australia Day holiday"); else on({ y, m: 1, d: 26 }, "Australia Day");
  on(later(E, -2), "Good Friday"); on(later(E, -1), "Easter Saturday"); on(E, "Easter Sunday"); on(later(E, 1), "Easter Monday");
  on({ y, m: 4, d: 25 }, "Anzac Day"); if (wd(4, 25) === 0) on({ y, m: 4, d: 26 }, "Anzac Day holiday");
  on(nth(y, 5, 1, 1), "Labour Day"); on(later({ y, m: 8, d: 10 }, (3 - wd(8, 10) + 7) % 7), "the Ekka holiday"); on(nth(y, 10, 1, 1), "King's Birthday");
  on({ y, m: 12, d: 25 }, "Christmas Day"); on({ y, m: 12, d: 26 }, "Boxing Day");
  if (wd(12, 25) === 6) { on({ y, m: 12, d: 27 }, "Christmas Day holiday"); on({ y, m: 12, d: 28 }, "Boxing Day holiday"); } else if (wd(12, 25) === 0) on({ y, m: 12, d: 27 }, "Christmas Day holiday"); else if (wd(12, 26) === 6) on({ y, m: 12, d: 28 }, "Boxing Day holiday");
  return out; };
export const MOOROOKA = { tz: "Australia/Brisbane", holidays, post: "Moorooka QLD 4105", says: SAYS, checked: CHECKED };

export const DETAILS = {
  // Beaudesert Road's main street, from the vet south
  "Greencross Vets": { k: "Vet", p: "07 3892 1322", h: "Mo-Fr 08:00-18:00; Sa 08:00-13:00", ph: "off", t: "The team's been in Moorooka for more than 35 years.", w: "https://www.greencrossvets.com.au/vets/moorooka", s: "own" },
  "inline physio.": { n: "Inline Physio", k: "Physiotherapy", p: "07 3892 5287", h: "Mo-Fr 08:00-18:00", u: "Sa-Su", w: "https://inlinephysio.com.au/", s: "qh" },
  "ADVANCE MECHANICAL CENTRE": { k: "Mechanic", p: "07 3848 8254", h: "Mo-Th 06:30-17:30; Fr 06:30-14:30", t: "An authorised RACQ repairer.", w: "https://www.advancemechanicalcentre.com.au/contact-us", s: "own", on: XMAS },
  "Little Village": { k: "Community space, with yoga classes" },
  "TerryWhite Chemmart": { n: "TerryWhite Chemmart", k: "Pharmacy", a: "Shop 1, 116 Beaudesert Road", no: "116", p: "07 3848 7988", h: "Mo-Fr 08:30-18:00; Sa 09:00-14:00", u: "Su", s: "hd" },
  "The Cheesecake Shop": { a: "Shop 3, 116 Beaudesert Road", p: "07 3190 8526", h: "Mo-Sa 09:00-21:00; Su 10:00-20:00", x: { "2026-12-25": "08:00-14:00", "2026-12-26": "09:00-21:30", "2027-01-01": "09:00-22:00", "2027-01-26": "09:00-18:00", "2027-03-26": "08:00-18:00", "2027-03-27": "09:00-20:00", "2027-03-28": "10:00-19:00", "2027-03-29": "09:00-18:00", "2027-04-25": "09:00-20:00" }, t: "On other public holidays it's 10 am to 4 pm.", w: "https://www.cheesecake.com.au/store-locations/moorooka", s: "own", on: XMAS },
  "PHARMACY": { like: "TerryWhite Chemmart" },
  "The Cleo Collective": { t: "Its web address goes to Cleo Hairdressing now, at 49 Beaudesert Road.", w: "https://cleohairdressing.com.au/info", s: "own", on: XMAS },
  "Moorooka Ward Office": { k: "Cr Steve Griffiths' office", p: "07 3403 1730", h: "Mo-Fr 08:45-12:30,13:30-16:30", w: "https://www.stevegriffiths.com.au", s: "hey", on: "November 2026" },
  "Woolworths@125 B": { a: "Corner of Beaudesert Road and Durack Street", p: "07 3012 3359", h: "Mo-Th 07:00-21:00", u: "Fr-Su", t: "BWS, Brumby's Bakeries, Sushi Guru and Barra Boys are inside the centre too.", s: "list" },
  "FreeChoice": { a: "125 Beaudesert Road", k: "Tobacconist and the Lott" },
  "Brumby's Bakeries": { p: "07 3848 8746", h: "Mo-Sa 06:00-18:00", w: "https://www.brumbys.com.au/store/brumbys-moorooka/", s: "osm", on: NOV },
  "Sushi Guru": { h: "Mo-Sa 09:00-17:30; Su 09:00-17:00", s: "osm", on: NOV },
  "Botanicafé": { a: "3/125 Beaudesert Road", p: "07 3255 9299", h: "Mo-Fr 07:00-14:00; Sa 07:00-13:30; Su 08:30-13:30", t: "Free undercover parking downstairs, under Woolworths.", s: "osmmdb" },
  "Moorooka Medical Hub": { k: "Doctors", a: "Shop 10, 125 Beaudesert Road", p: "07 3392 6300", h: "Mo-Fr 08:00-17:00", u: "Sa-Su", t: "It bulk bills. In an emergency, ring 000.", w: "https://www.moorookamedicalhub.com.au", s: "hd" },
  "POST OFFICE": { n: "Moorooka Post Office", k: "Australia Post", a: "Shop 3/131 Beaudesert Road", h: "Tu-Th 09:00-17:00", u: "Fr-Mo", x: shut("2026-12-25", "2026-12-28"), t: "Australia Post's number is 13 13 18.", w: "https://auspost.com.au/locate/post-office/qld/moorooka/4105/moorooka-post-office-432970", s: "post", on: XMAS },
  "Domino's@131 B": { a: "Shop 4/131 Beaudesert Road", p: "07 3873 9420", h: "Tu-Th 11:00-22:00", u: "Fr-Mo", x: { "2026-12-25": "off", "2026-12-26": "12:00-22:00", "2026-12-27": "11:00-22:00", "2026-12-28": "12:00-22:00" }, w: "https://www.dominos.com.au/store/qld-moorooka-98418", s: "own", on: XMAS },
  "Harry's Optometrist": { p: "07 3848 6673", h: "Mo-We 09:00-16:00; Th 09:00-17:00; Fr 09:00-15:00", u: "Sa-Su", t: "It bulk bills everyone.", w: "https://www.harrysoptometrist.com.au", s: "qh" },
  "Moorooka Dental Care": { a: "Shop C, 132 Beaudesert Road", p: "07 3848 3193", h: "Mo 08:00-20:00; Tu-We 08:00-17:00; Th 08:00-20:00; Fr 08:00-17:00; Sa 08:00-15:00", u: "Su", w: "https://moorookadentalcare.com.au/", s: "own", on: DEC },
  "My Implant Dentist": { p: "07 3848 3193", h: "Mo 08:00-20:00; Tu-We 08:00-17:00; Th 08:00-20:00; Fr 08:00-17:00; Sa 08:00-15:00", w: "https://myimplantdentist.com.au/dental-implants-brisbane/", s: "own", on: DEC },
  "H&R Block": { a: "Shop 3, Moorooka Central, 132-146 Beaudesert Road", k: "Tax accountants", no: "132", p: "07 3426 3900", t: "Its website shows no appointment times at the moment, so ring first.", w: "https://www.hrblock.com.au/locator/qld/brisbane/moorooka/", s: "own" },
  "Jao Jorm Thai": { a: "Shop 2/138 Beaudesert Road", k: "Thai restaurant", p: "07 3076 5911", s: "food", on: NOV },
  "Commonwealth Bank": { a: "Moorooka Central, 132-146 Beaudesert Road", k: "Bank", no: "132", h: "Mo-Fr 09:30-16:00", w: "https://www.commbank.com.au/personal/locate-us/qld/moorooka/064117.html", s: "own" },
  "Cutting Master Barbershop": { a: "3/147 Beaudesert Road", p: "0470 055 216", s: "hey", on: "November 2026" },
  "AMehdi": { a: "1/139 Beaudesert Road", p: "0452 111 102", w: "https://amehdi.com.au/", s: "own", on: DEC },
  "Moorooka Mall": { k: "Arcade", t: "Ethiopian Village restaurant is down the back, Shop 15: 0432 807 781.", s: "food", on: NOV },
  "Culture Cuts Barber": { a: "5/147 Beaudesert Road", k: "Barber and hair salon" },
  "Moorooka Chiropractic Centre": { a: "168 Beaudesert Road", p: "07 3848 8526", h: "Mo-We 07:45-18:15; Th 07:45-19:00; Fr 07:45-18:15; Sa 08:00-13:00", u: "Su", t: "It's looked after Brisbane's southside for almost 40 years.", s: "qh" },
  "Skye Therapy": { a: "Level 1, 168 Beaudesert Road", k: "Occupational therapy", p: "07 3071 9287", h: "Mo-Th 08:00-17:00; Fr 08:00-15:00", u: "Sa-Su", x: shut("2026-12-21", "2027-01-03"), t: till("2027-01-04", "Shut for Christmas till Monday 4 January 2027."), w: "https://www.skyetherapy.com.au/", s: "own", on: DEC },
  "King of Hong Kong": { a: "162 Beaudesert Road", k: "Dim sims and Chinese takeaway" },
  "BILTONG": { n: "The Biltong & Jerky Shop", a: "176 Beaudesert Road", k: "South African groceries and biltong", h: "Mo-Fr 09:00-17:30; Sa 09:00-16:30; Su 12:00-16:00", s: "agfg" },
  "Big Boss Pizzas": { k: "Pizza", a: "180 Beaudesert Road", p: "07 3161 3578", s: "food", on: NOV },
  "KINGZ BARBERSHOP": { h: "Mo-Su 09:00-18:00", t: "Haircuts for men, women and kids. Book, or walk in.", w: "https://www.fresha.com/a/kingz-barbershop-moorooka-180-beaudesert-road-n3ut51jj", s: "book", on: XMAS },
  "TOBACCONIST": { n: "Cigar Heaven", a: "173 Beaudesert Road", k: "Tobacconist" },
  "Way Future": { a: "4/173 Beaudesert Road", k: "Disability support services" },
  "QML Pathology": { a: "Shop E, 182 Beaudesert Road", k: "Pathology collection centre", p: "07 2146 3500", t: "Its website has it closed until at least 5 January 2027.", w: "https://www.qml.com.au/locations/moorooka-102", s: "own" },
  "Dinder Kitchen": { p: "0461 572 748", w: "https://www.dinderkitchen.com.au/", s: "own", on: XMAS },
  "Rooka Acai": { k: "Acai bowls, coffee and matcha", p: "0435 383 803", h: "Mo-Su 12:00-late", t: "Till midnight.", w: "https://www.instagram.com/rookaacai", s: "osm", on: NOV },
  "Roo Kitchen & Bar": { a: "1/193 Beaudesert Road", p: "0490 782 214", h: "Mo-Sa 06:00-14:15; Su 06:30-14:15", t: "Family owned, with brunch all day.", w: "https://www.rookitchen.com.au/", s: "ownmdb", on: DEC },
  "H24 Gym": { k: "24-hour gym", a: "2/193 Beaudesert Road", p: "0455 264 111", t: "Members can get in 24 hours. There's someone there 10 am to 7 pm Monday to Friday, and 10 am to 5 pm on weekends.", w: "https://www.h24gym.com.au/", s: "own", on: XMAS },
  "David Stephensen Optometrist": { a: "195-197 Beaudesert Road", no: "195", p: "07 3848 8979", w: "http://dsoptom.com.au/", s: "hd" },
  "Rannchhod Arcade": { k: "Arcade: African and Middle Eastern groceries, fabrics, restaurants and barbers", a: "197-201 Beaudesert Road", t: "Made in Africa, Arhibu and Eliza restaurants, the barbers K:B and Dufanda, Anina Dubai and Moorvale Pharmacy are inside. Arhibu's downstairs, with Ethiopian food for breakfast, lunch and dinner.", s: "hey", on: "November 2026" },
  "Afro Restaurant": { k: "Ethiopian and Eritrean restaurant", t: "The chef's platters feed 2 to 5 people, and there are vegan dishes.", s: "hey", on: "November 2026" },
  "Ho Choi": { p: "07 3848 3785", h: "Tu-Th 11:00-21:00; Fr-Sa 11:00-21:30; Su 11:00-21:00", s: "osm", on: NOV },
  "Zeitoon": { a: "4/204 Beaudesert Road", p: "07 3848 0271", w: "https://zeitoonrestaurant.com.au/contact", s: "own", on: XMAS },
  "Snap Laundromat": { k: "Laundromat", a: "Shop 8/206 Beaudesert Road", t: "Open 24 hours, 7 days. Pay by card, app or coin. Parking's off Mayfield Road.", w: "https://moorooka.snaplaundromat.com.au/", s: "own", on: XMAS },
  "Cha Charcoal Grill": { k: "Turkish kebabs and charcoal grill" },
  "The Willow Hotel": { k: "Pub", p: "07 3392 8722", h: "Su-Th 10:00-22:00; Fr-Sa 10:00-late", t: "The sports bar shuts at 2 am on Friday and Saturday. Meals are 11:30 am to 2:30 pm and 5:30 to 8:30 pm Monday to Thursday, and 11:30 am to 8:30 pm Friday to Sunday.", w: "https://www.willowhotel.com.au/contact/", s: "own", on: XMAS },
  "Snap Fitness": { k: "Gym", t: "Members can get in 24 hours. There's someone there 9 am to 7 pm Monday to Thursday, till 4 pm on Friday, and 9 am to noon on Saturday.", w: "https://www.snapfitness.com/au/gyms/moorooka", s: "own" },
  "Mim Halal Group": { k: "Halal butcher" },
  // the rest of Beaudesert Road
  "The Vanilla Lab": { k: "Dessert trailer: Greek doughnuts, churros, soft serve and sundaes", h: "Tu-Su 18:30-late", w: "https://www.instagram.com/vanillalab.au", s: "osm", on: NOV },
  "Gold Saint": { a: "Shop 2/49 Beaudesert Road", k: "Beauty salon" },
  "Kip McGrath": { k: "English and maths tutoring", a: "8a/49 Beaudesert Road", p: "0488 484 463", t: "Tutoring is 2 pm to 7 pm Monday to Thursday, 9 am to 1 pm on Saturday, and by appointment on Friday.", w: "https://www.kipmcgrath.com.au/moorooka", s: "own", on: XMAS },
  "PaintRight": { a: "Shop 5/49 Beaudesert Road", p: "07 3892 4088", h: "Mo-Fr 07:00-16:00; Sa 07:30-14:00", w: "https://moorooka.paintright.com.au/", s: "own", on: XMAS },
  "Cleo Hairdressing": { a: "Shop 1/49 Beaudesert Road", p: "0438 327 787", h: "Tu 08:30-16:00; We-Th 08:30-19:00; Fr 08:30-17:00; Sa 08:00-16:00", t: "There's parking out the back for clients.", w: "https://cleohairdressing.com.au/info", s: "own", on: XMAS },
  "MACRO TAX": { p: "07 3392 7001", w: "https://www.macrotax.com.au/contact-us", s: "own", on: XMAS },
  "Floss & Gloss": { p: "07 3162 8755", h: "Mo-Tu 08:00-16:00; We 10:00-17:00; Th 10:00-16:00; Fr 09:00-16:00; Sa 08:30-13:30", t: "Free parking at the back. After-hours emergencies: 0438 248 253.", w: "https://flossnglossdental.com.au/contact/", s: "own", on: XMAS },
  "Guardian": { a: "105-107 Beaudesert Road", h: "Mo-Fr 06:30-18:30", u: "Sa-Su", t: "For children from 6 weeks to 6 years. Guardian's number is 13 82 30.", w: "https://www.guardian.edu.au/childcare-early-learning-centres/qld/moorooka/", s: "own", on: XMAS },
  "Bugsy's Fish & Chips": { p: "0421 149 045", h: "Tu-Th 10:00-19:15", u: "Fr-Mo", x: { "2026-12-25": "off", "2026-12-26": "off", "2026-12-27": "10:00-19:15", "2026-12-28": "off" }, t: "Those are its pick up and delivery hours.", w: "https://bugsysfishchips.com.au/info", s: "own", on: XMAS },
  "The Construction Training Centre": { p: "07 3216 6711", h: "Mo-Fr 07:00-17:00", u: "Sa-Su", w: "https://ctc.qld.edu.au/contact/", s: "own", on: XMAS },
  "FUTURE AUTO": { p: "07 3848 1200", h: "Mo-Th 07:30-16:30; Fr 07:30-16:00", u: "Sa-Su", x: shut("2026-12-24", "2027-01-03"), t: till("2027-01-04", "Shut for Christmas till Monday 4 January 2027."), w: "https://www.futureauto.com.au/branches/moorooka", s: "own", on: XMAS },
  "Queensland Ostomy Association": { p: "07 3848 7178", h: "Mo 09:00-14:00; Tu 09:00-15:00; Th 09:00-15:00", x: shut("2026-12-17", "2027-01-04"), t: till("2027-01-05", "Shut for Christmas from 17 December 2026 to 4 January 2027."), w: "https://www.qldostomy.org.au/", s: "own", on: DEC },
  // Tarragindi Road, Koala Road and round about
  "Go Thai": { a: "2a/398 Tarragindi Road", k: "Thai restaurant", p: "07 3255 8857", s: "food", on: NOV },
  "Sheesh Mahal": { k: "Indian restaurant", p: "07 3848 8661", s: "food", on: NOV },
  "Todd and Pup": { h: "Mo-Th 06:00-14:00; Fr 06:00-14:00,17:30-20:00; Sa-Su 07:00-14:00", t: "Friday night is burger night, 5:30 to 8 pm.", w: "https://www.toddandpup.com.au/", s: "own", on: DEC },
  "Vizzeto Woodfire": { w: "https://www.vizzeto.com.au", s: "osm", on: NOV },
  "The Clubhouse Moorooka": { k: "Not-for-profit community club, in the old Moorooka Bowls Club", h: "Mo 06:15-12:00; Tu 06:15-12:00,17:00-21:00; We 06:15-12:00,16:00-21:00; Th 06:15-12:00,17:00-21:00; Fr 06:15-12:00,15:00-20:00; Sa 06:15-12:00,13:00-20:00; Su 06:15-12:00,13:00-19:00", t: "Mornings are the cafe, Bean on the Green. The bar opens later in the day, Tuesday to Sunday. Food trucks come on Friday from 4 pm and at the weekend from 3 pm. Bingo's the first Friday of the month and trivia's the third.", w: "https://theclubhousemoorooka.org", s: "own", on: DEC },
  "Harlequin Hair": { a: "Shop 2/5 Currey Avenue" },
  "RENEGADE ROASTERS": { p: "0468 674 103", w: "https://www.renegaderoasters.com.au", s: "osm", on: NOV },
  "Brisbane Biodentistry": { p: "07 3848 2320", h: "Mo 08:00-16:00; Tu 08:00-18:00; We 07:30-16:00; Th 08:00-18:00; Fr 08:00-11:00", u: "Sa-Su", s: "hd", on: DEC },
  "MOOROOKA AUTOMOTIVE": { p: "07 3892 1153", h: "Mo-Fr 08:00-16:30", w: "https://www.moorookaautomotive.com.au/", s: "own", on: DEC },
  "Moorooka Mechanical": { p: "07 3848 0115", w: "https://www.moorookamechanical.com.au/", s: "own", on: DEC },
  "JAX TYRES & AUTO": { p: "07 3873 9757", h: "Mo-Fr 07:30-17:00; Sa 08:00-12:00", w: "https://www.jaxtyres.com.au/tyre-stores/qld/moorooka", s: "own", on: DEC },
  "RJ Auto Care": { p: "07 2111 1499", h: "Mo-Fr 07:30-17:30; Sa 09:00-16:30", w: "https://www.rjautocare.com.au/", s: "own", on: DEC },
  "BANDESHA AUTOS": { p: "07 3216 7978", h: "Mo-Sa 09:00-17:00", u: "Su", w: "https://www.bandeshaautos.com.au/", s: "own", on: DEC },
  "Friendly Autocare": { p: "07 3392 7947", h: "Mo-Fr 08:00-17:00; Sa 09:00-17:00", w: "https://www.friendlyautocare.com.au/", s: "own", on: DEC },
  "Equilibrium Rehab": { k: "Physio for dizziness and vertigo", p: "07 3342 4378", t: "Open business hours, Monday to Friday, with some later appointments. The way in and the parking are at the back.", w: "https://www.equilibriumrehab.com.au/location-1", s: "own", on: XMAS },
  "Moorooka Community Centre": { k: "Community hall to hire", p: "07 3403 8888", t: "You can hire the hall or the meeting room from 8 am to 10 pm, any day. The number is Brisbane City Council's.", w: "https://www.brisbane.qld.gov.au/libraries-venues-and-facilities/community-halls-and-facilities/hire-a-community-hall/moorooka-community-centre", s: "bcc", on: XMAS },
  "Connections": { n: "Connections Early Learning", p: "07 2112 9788", h: "Mo-Fr 06:30-18:30", u: "Sa-Su", w: "https://www.connectionsel.com.au/contact/", s: "own", on: XMAS },
  "Alma Kids": { p: "07 3117 2311", w: "https://almakids.com.au/contact-us/", s: "own", on: XMAS },
  "Moorooka": { n: "Moorooka Early Learning Centre", p: "07 3892 4429", h: "Mo-Fr 06:30-18:00", u: "Sa-Su", w: "https://www.moorookaearlylearning.com.au/", s: "own", on: XMAS },
  "Moorooka State School": { p: "07 3426 5333", t: "The office is open 8 am to 3:45 pm.", w: "https://moorookass.eq.edu.au/our-school/contact-us", s: "own", on: XMAS },
  "C&K Moorooka": { p: "07 3392 7306", t: "Open in school terms. It's shut in the school holidays and on public holidays.", w: "https://www.candk.asn.au/centre/ck-moorooka-community-kindergarten", s: "own", on: XMAS },
  "Shapland Swim Schools": { p: "07 3848 2777", h: "Mo-Fr 07:40-11:20,15:20-18:00; Sa 07:00-11:20", u: "Su", w: "https://www.shapland.com.au/locations/moorooka/", s: "own", on: XMAS },
  "GARDE TIMBER": { p: "07 3277 6848", w: "https://gardetimber.com.au/contact-us/", s: "own", on: XMAS },
  "Moorooka Family Vet": { a: "8 Fegen Drive", p: "07 3544 8315", h: "Mo-Fr 08:00-17:30; Sa 09:00-12:00", t: "In an emergency when it's shut: Animal Emergency Centre Woolloongabba, 07 3456 0500.", w: "https://www.mfvet.com.au/contact", s: "own", on: XMAS },
  "Bauer's Hardware": { a: "10 Fegen Drive", p: "07 3543 5676", h: "Tu-Fr 08:00-16:30", u: "Sa-Mo", w: "https://bauershardware.com.au/contact-us/", s: "own", on: XMAS },
  "ULTRA TUNE": { p: "07 3892 1095", h: "Mo-Fr 08:00-17:30; Sa 08:00-12:00", w: "https://www.ultratune.com.au/stores/ultra-tune-moorooka/", s: "own", on: XMAS },
  "Kirby": { p: "07 3848 0641", h: "Mo-Fr 07:00-16:30", u: "Sa-Su", w: "https://www.kirbyhvacr.com.au/locations", s: "own", on: XMAS },
  "BURSON": { p: "07 3275 1673", h: "Mo-Fr 07:30-17:00; Sa 08:30-11:30", w: "https://www.burson.com.au/find-a-store", s: "own", on: XMAS },
  "TINT A CAR": { a: "1/25 Unwin Street", p: "07 3188 3558", h: "Mo-Fr 08:00-16:00", u: "Sa", t: "Saturdays are by appointment.", w: "https://tintacar.com.au/store/moorooka/", s: "own", on: XMAS },
  "GM SMASH REPAIRS": { p: "0401 041 503", h: "Mo-Th 07:00-16:00; Fr 07:00-15:00", u: "Sa-Su", t: "It has free loan cars.", w: "https://www.gmsmashrepairs.com.au/", s: "own", on: XMAS },
  "WoodworkersXS": { k: "Discount timber doors and windows", p: "07 3848 1383", h: "Mo-Fr 07:00-15:00; Sa 08:00-13:00", ph: "off", t: "It's The Woodworkers Company's clearance shop. Its hours change over Christmas and New Year, so ring first then.", w: "https://woodworkersxs.com.au/", s: "own", on: XMAS },
  "AUSERVIN": { k: "Removalists and cleaners", h: "Mo-Fr 07:00-20:00; Sa-Su 08:00-16:00", t: "Its number is 1300 544 877.", w: "https://auservin.com.au/contact-us/", s: "own", on: XMAS },
  "MB Labels & Printing": { a: "7 Ellen Street", p: "07 3117 9378", h: "Mo-Fr 09:00-17:00", u: "Sa-Su", w: "https://mblabels.com.au/contact", s: "own", on: XMAS },
  "Sovereign Foods": { k: "Organic bulk foods: order online, pick up here", a: "2/8 Lucy Street", h: "Tu-Fr 13:00-16:00", u: "Sa-Mo", x: shut("2026-12-25", "2027-01-04"), t: till("2027-01-05", "Shut for Christmas. Pick ups start again on Tuesday 5 January 2027."), w: "https://sovereignfoods.com.au/pages/our-warehouse", s: "own", on: XMAS },
  "Stevo's Barbershop": { a: "3 Chaucer Street", h: "Mo-Fr 10:00-18:30; Sa 08:00-14:00", w: "https://www.fresha.com/a/stevos-barbershop-moorooka-3-chaucer-street-gxjbv3xu", s: "book", on: XMAS },
  "Red Rooster": { a: "10 Longueval Street", p: "07 3848 5386", h: "Su-Th 09:00-22:00", u: "Fr-Sa", x: { "2026-12-25": "09:00-12:00", "2026-12-26": "09:00-21:00", "2026-12-28": "09:00-21:00", "2026-12-31": "09:00-21:00", "2027-01-01": "09:00-21:00" }, t: "It has a drive-through.", w: "https://www.redrooster.com.au/locations/moorooka/", s: "own", on: XMAS },
  // Ipswich Road
  "Starbucks": { k: "Coffee, with a drive-through", h: "Mo-Fr 04:30-20:00; Sa 05:30-20:00; Su 05:30-19:00", w: "https://starbucks.com.au/store/starbucks-moorooka", s: "own" },
  "Moorooka Isuzu UTE": { k: "Isuzu ute dealer", p: "07 3186 0586", h: "Mo-Fr 08:00-17:00; Sa 08:00-16:00", w: "https://www.moorookaisuzuute.com.au/", s: "own", on: DEC }, "Liberty": { k: "Petrol station" },
  "TOYOTA": { n: "Motorama Toyota", k: "New cars", a: "1060 Ipswich Road", p: "07 3000 9777", h: "Mo-Fr 08:30-17:30; Sa 08:30-17:00", w: "https://www.motoramatoyota.com.au/our-location/motorama-toyota-moorooka", s: "own", on: DEC },
  "MITSUBISHI MOTORS": { n: "Motorama Mitsubishi", k: "New cars", a: "1060 Ipswich Road", p: "07 3426 7333", h: "Mo-Fr 08:30-17:30; Sa 08:30-17:00", w: "https://www.motoramamitsubishi.com.au/contact-us/motorama-mitsubishi-moorooka", s: "own", on: DEC },
  "MOTORAMA@1060 Ipswich Road (M": { n: "Motorama Car Buying Centre", k: "It buys cars", a: "1060 Ipswich Road", p: "07 3215 7781", h: "Mo-Fr 08:30-17:30; Sa 08:30-17:00", w: "https://www.motorama.com.au/teams/motorama-car-buying-centre", s: "own", on: DEC },
  "KIA": { n: "Motorama Kia", k: "New cars", a: "1086 Ipswich Road", p: "07 3426 7355", h: "Mo-Fr 08:30-17:30; Sa 08:30-17:00", w: "https://www.motoramakia.com.au/contact-us/motorama-kia-moorooka", s: "own", on: DEC },
  "MG": { n: "Motorama MG", k: "New cars", a: "1130 Ipswich Road", p: "07 3522 5606", h: "Mo-Fr 08:30-17:30; Sa 08:30-17:00", w: "https://www.motoramamg.com.au/contact-us/motorama-mg-moorooka", s: "own", on: DEC },
  "MOTORAMA FORD": { k: "New and used cars", a: "1166 Ipswich Road", p: "07 3522 5602", h: "Mo-Fr 08:30-17:30; Sa 08:30-17:00", w: "https://www.motoramaford.com.au/contact-us/motorama-ford-moorooka", s: "own", on: DEC },
  "CHERY": { n: "Motorama Chery", k: "New cars", a: "1178 Ipswich Road", p: "07 3522 5603", h: "Mo-Sa 08:30-17:30", w: "https://www.motoramachery.com.au/contact-us/motorama-chery-moorooka", s: "own", on: DEC },
  // (these three give one address between them, 917, whichever yard their sign's on)
  "NISSAN": { n: "Moorooka Nissan", k: "New and used cars", a: "917 Ipswich Road", p: "07 3186 0555", h: "Mo-Fr 08:00-17:00; Sa 08:00-16:00", w: "https://www.moorookanissan.com.au/", s: "own", on: DEC },
  "HYUNDAI": { n: "Moorooka Hyundai", k: "New and used cars", a: "917 Ipswich Road", t: "The service department's open Monday to Friday, 7:30 am to 4:30 pm.", p: "07 3067 4011", h: "Mo-Fr 08:00-17:00; Sa 08:00-16:00", w: "https://www.moorookahyundai.com.au/contact", s: "own", on: DEC },
  "SUZUKI": { n: "Moorooka Suzuki", k: "New and used cars", a: "917 Ipswich Road", t: "The service department's open Monday to Friday, 7:30 am to 4:30 pm.", p: "07 3186 0588", h: "Mo-Fr 08:00-17:00; Sa 08:00-16:00", w: "https://www.moorookasuzuki.com.au/contact", s: "own", on: DEC },
  "SALTERS CARS": { p: "07 3520 0905", h: "Mo-Fr 08:30-17:30; Sa 08:30-16:00", w: "https://www.salterscars.com.au/", s: "own", on: DEC },
  "WESTPOINT": { n: "Westpoint Autos", a: "1020 Ipswich Road", p: "07 3524 0600", h: "Mo-Fr 08:30-17:30; Sa 08:30-16:00", w: "https://www.westpointautos.com.au/", s: "own", on: DEC },
  "MOTORWORLD": { n: "Motorworld QLD", a: "934-948 Ipswich Road", p: "07 3392 7711", w: "https://www.motorworldqld.com.au/", s: "own", on: DEC },
  "Brisbane Car Yard": { p: "07 3195 3851", h: "Mo-Fr 07:30-17:30; Sa 07:30-16:30", w: "https://www.brisbanecaryard.com.au/", s: "own", on: DEC },
  "Moorooka Wholesale Vehicles": { p: "07 3426 7888", h: "Mo-Fr 08:30-17:30; Sa 08:00-17:00", w: "https://www.brisbanewholesalevehicles.com.au/contact-us/moorooka-wholesale-vehicles", s: "own", on: DEC },
  "Brizzy Car Guys": { p: "07 2101 5345", h: "Mo-Sa 09:30-17:30", w: "https://www.brizzycarguys.com.au/", s: "own", on: DEC },
  "Selected Quality Cars": { p: "07 3113 3269", h: "Mo-Fr 09:00-18:00; Sa 09:30-16:00", w: "https://www.selectedqualitycars.com.au/", s: "own", on: DEC },
  "Auto Masters": { u: "Su", p: "07 3306 5700", h: "Mo-Fr 08:00-17:00; Sa 08:00-12:00", w: "https://www.automasters.com.au/locations/moorooka/", s: "own", on: DEC },
  "TeamMoto": { n: "TeamMoto Moorooka", k: "Motorbikes: Yamaha, Kawasaki and KTM", t: "The workshop's open Monday to Friday, 8:30 am to 5 pm.", p: "07 3426 4488", h: "Mo-Fr 08:30-17:30; Sa 08:30-16:00", w: "https://www.teammoto.com.au/moorooka", s: "own", on: DEC },
  "Pro Honda": { t: "It's Pro Motorcycles on its website.", u: "Su", p: "07 3277 0722", h: "Mo-Fr 08:00-17:15; Sa 08:00-14:30", w: "https://www.promotorcycles.com.au/", s: "own", on: DEC },
  "Oliver's Motorcycles": { p: "07 3193 4444", w: "https://www.oliversmotorcycles.com.au/", s: "own", on: DEC },
  "WATERSKI & WAKE WORLD": { n: "Waterskiers World", u: "Su", p: "07 3379 6933", h: "Mo-Fr 09:00-17:00; Sa 09:00-15:00", w: "https://www.waterskiersworld.com.au/", s: "own", on: DEC },
  "FOURBY'S": { p: "07 3892 2766", w: "https://www.fourbys.com.au/", s: "own", on: DEC },
  "City Hire": { p: "07 3848 4444", w: "https://www.cityhire.com.au/", s: "own", on: DEC },
  "Redspot Car Rentals": { p: "07 3187 4443", h: "Mo-Fr 08:00-16:00", w: "https://www.redspot.com.au/locations/moorooka/", s: "own", on: DEC },
  "Go With The Gecko": { w: "https://www.gowiththegecko.com.au/", s: "own", on: DEC },
  "NATIONAL STORAGE@1117": { ph: "off", t: "Those are the office's hours. You can get to your unit from 5 am to 9 pm every day.", p: "07 3518 2838", h: "Mo-Fr 08:00-17:00; Sa 09:00-14:00", w: "https://nationalstorage.com.au/locations/moorooka/", s: "own", on: DEC },
  "Moorooka Motel": { t: "Those are the office's hours.", p: "07 3848 9111", h: "Mo-Su 09:00-21:00", w: "https://www.moorookamotel.com.au/", s: "own", on: DEC },
  "snap": { n: "Snap Print Solutions Rocklea", a: "1/1311 Ipswich Road, Rocklea", p: "07 3217 1599", h: "Mo-Th 08:00-17:00; Fr 08:00-16:30", u: "Sa-Su", w: "https://www.snap.com.au/snap-print-solutions-rocklea.html", s: "own", on: XMAS },
  "CONCEPT TILES": { a: "2/1311 Ipswich Road, Rocklea", p: "07 3132 0380", h: "Mo-Th 08:30-17:00; Fr 08:30-16:00; Sa 09:00-15:00", t: "Its contact page gives 07 3892 3525 as well.", w: "https://concepttilesbrisbane.com/contact/", s: "own", on: XMAS },
  "BP@1129": { p: "0499 303 182", t: "Open 24 hours.", w: "https://map.bp.com/en-AU/AU/gas-station/moorooka/bp-moorooka/7081", s: "own", on: XMAS },
  "The Woodworkers Company@1095": { k: "Timber doors, windows, gates and shutters", p: "07 3848 1383", h: "Mo-Fr 07:00-16:00; Sa 08:00-13:00", u: "Su", t: "Its hours change over Christmas and New Year, so ring first then. Saturday pick ups are 8 am to 10 am only.", w: "https://www.woodworkers.com.au/brisbane-showroom", s: "own", on: XMAS },
  "Gloria Jean's": { p: "07 2142 8421", t: "It's a drive-through.", w: "https://www.gloriajeans.com.au/store-finder", s: "own", on: XMAS },
  "Pedders": { p: "07 3892 4334", h: "Mo-Fr 07:00-16:30", w: "https://www.pedders.com.au/store/au/qld/moorooka", s: "own", on: XMAS },
  "COM-PAK": { p: "07 3892 5433", h: "Mo-Th 08:30-17:00; Fr 08:30-15:00", u: "Sa-Su", w: "https://www.compak.com.au/contact", s: "own", on: XMAS },
  "Tyrepower": { p: "07 3892 2766", h: "Mo-Fr 08:00-16:30; Sa 08:30-12:30", x: shut("2026-12-24", "2027-01-03"), t: till("2027-01-04", "Shut for Christmas till Monday 4 January 2027."), w: "https://www.tyrepower.com.au/tyrepower-moorooka", s: "own", on: XMAS },
  "7-Eleven@841": { p: "07 3848 3196", t: "Open 24 hours.", w: "https://www.7eleven.com.au/store-locator.html", s: "own", on: XMAS },
  "BP@810": { a: "810 Ipswich Road, Annerley", p: "07 3848 5730", h: "Mo-Su 04:00-22:30", w: "https://map.bp.com/en-AU/AU/gas-station/annerley/bp-annerley/7790", s: "own", on: XMAS },
  // further out
  "POST": { n: "Salisbury Post Office", k: "Australia Post", p: "07 3277 0306", h: "Tu-Th 09:00-17:00", u: "Fr-Mo", x: shut("2026-12-25", "2026-12-28"), w: "https://auspost.com.au/locate/post-office/qld/salisbury/4107/salisbury-post-office-422270", s: "post", on: XMAS }, "L.P.O.": { n: "L.P.O.", k: "Wine store and bar", a: "100 Windmill Street, Tarragindi" },
  "McDonald's": { k: "Burgers", p: "07 3275 3466", t: "Open 24 hours.", w: "https://www.mcdonalds.com/au/en-au/location/qld/salisbury/salisbury-qld/salisbury-664-toohey-rd/950788.html", s: "own", on: XMAS },
  "Thai Everyday": { a: "2/660 Toohey Road, Salisbury", p: "07 3519 4965", s: "food", on: NOV },
  "Supernumerary Coffee": { p: "0413 067 162", h: "Mo-Fr 06:00-14:00; Sa-Su 07:00-13:00", w: "https://supernumerarycoffee.com", s: "osm", on: NOV },
  "Sundays Cafe": { p: "07 3150 8771", w: "https://www.facebook.com/SundaysCoffeeHouseRocklea/", s: "osm", on: NOV },
  "Billykart Kitchen": { h: "We-Mo 07:00-14:00", w: "https://billykart.com.au/", s: "osm", on: NOV },
  "Urban Saigon": { h: "Tu-Sa 10:30-20:00", s: "osm", on: NOV },
  "BARE KNUCKLES BBQ": { h: "We-Sa 10:00-20:00; Su 11:00-20:00", ph: "off", x: shut("2026-12-25", "2027-01-05"), t: till("2027-01-06", "Shut for Christmas till Wednesday 6 January 2027."), w: "https://www.bareknucklesbbq.com.au/", s: "own", on: DEC },
  "HIKER": { n: "Hiker Brewing Co.", btn: BOOKING, p: "0421 486 054", h: "Mo-We 12:00-18:00; Th 12:00-19:00; Fr-Sa 12:00-late; Su 12:00-19:00", w: "https://www.hikerbrewing.com.au/", s: "own", on: DEC },
  "Slipstream": { btn: BOOKING, p: "07 3892 4582", h: "Tu-Th 11:00-21:00; Fr-Sa 11:00-22:00; Su 11:00-21:00", x: { ...shut("2026-12-25", "2026-12-26"), "2027-01-01": "off" }, w: "https://www.slipstreambrewing.com.au/", s: "own", on: DEC },
  "Helios Brewing Co": { a: "15 Palomar Road, Yeerongpilly", k: "Brewery and taproom", t: "The taproom opens Thursday to Sunday. Its website gives two different lots of hours, so check first.", w: "https://www.heliosbrewing.com.au/", s: "own", on: DEC },
  "Salisbury Doctors": { a: "Shop 6/660 Toohey Road, Salisbury", p: "07 3274 2888", h: "Mo-Fr 08:30-17:00; Sa 13:00-17:00", ph: "off", x: shut("2026-12-25", "2027-01-03"), t: till("2027-01-04", "Shut for Christmas till Monday 4 January 2027. In an emergency, ring 000."), w: "https://www.salisburydoctors.com/", s: "own", on: DEC },
  "Oak Chiropractic": { p: "07 3067 5511", h: "Mo-Th 08:00-11:00,15:00-19:00; Fr-Sa 08:00-11:00", u: "Su", w: "https://www.oakchiropractic.com.au/", s: "own", on: DEC },
  "MyOwnVet": { p: "07 3277 6594", h: "Mo-Fr 08:00-18:00; Sa 08:00-16:00", x: { ...shut("2026-12-25", "2026-12-28"), "2026-12-31": "08:00-14:00", "2027-01-01": "off" }, w: "https://www.myownvet.com.au/", s: "own", on: DEC },
  "NATIONAL STORAGE@312": { p: "07 2115 7684", h: "Mo-Fr 08:00-17:00; Sa 09:00-14:00", ph: "off", t: "Those are the office's hours. You can get to your unit from 5 am to 9 pm every day.", w: "https://nationalstorage.com.au/locations/salisbury/", s: "own", on: DEC },
  "KENNARDS SELF STORAGE": { p: "07 3392 7100", h: "Mo-Fr 08:30-18:00; Sa 09:00-17:00; Su 10:00-16:00", x: { ...shut("2026-12-25", "2026-12-26"), "2027-01-01": "off" }, t: "Those are the office's hours. You can get to your unit any time.", w: "https://www.kss.com.au/locations/qld/brisbane/yeerongpilly-storage", s: "own", on: DEC },
  "SkinSpirit": { a: "Shop 1/212 Cracknell Road, Tarragindi", p: "07 3162 6775", h: "Tu 09:30-17:00; We 09:30-20:30; Th-Sa 09:30-17:00", w: "https://www.skinspirit.com.au/", s: "own", on: XMAS },
  "BNE Baracca": { p: "0408 911 028", h: "Mo-Fr 06:00-14:00; Sa-Su 07:00-14:00", w: "https://www.bnebaracca.com.au/contact-us/", s: "own", on: XMAS },
  "Brushed n Co": { a: "2/100 School Road, Yeronga", p: "07 3848 2752", h: "Tu 09:00-17:00; We 09:00-21:00; Th-Fr 09:00-17:00; Sa 08:00-14:00", w: "https://www.brushednco.com.au/", s: "own", on: XMAS },
  "Tony Hollands Funerals": { p: "07 3392 9919", t: "You can ring 24 hours a day.", w: "https://www.tonyhollandsfunerals.com.au/our-locations", s: "own", on: XMAS },
  "Jessica James": { w: "https://www.jessicajames.com.au/", s: "own", on: XMAS },
  "Bureau of Beauty": { a: "Shop 6/26 Queens Way, Yeerongpilly", h: "Mo-Sa 09:30-17:00; Su 09:30-15:00", w: "https://www.fresha.com/a/bureau-of-beauty-yeerongpilly-yg-riverside-village-shop-6-26-queens-way-v6zl9jd3", s: "book", on: XMAS },
  "Jimmy Rods": { a: "T14/21 Queens Way, Yeerongpilly", p: "07 3260 1889", h: "Mo-Fr 09:00-17:30; Sa 08:00-16:00", t: "Walk in, or book.", w: "https://www.jimmyrods.com.au/locations-yeerongpilly", s: "own", on: XMAS },
  // the real estate agents, each by the name its homes are listed under, so its card can say what it's selling (inverloch-sales.mjs has their numbers too)
  "Ray White": { n: "Ray White Moorooka", k: "Real estate", a: "Shop 1, 398 Tarragindi Road", p: "07 3147 8130", w: "https://raywhitemoorooka.com.au/", s: "own", on: XMAS },
  "ATLAS": { n: "Atlas Brisbane", k: "Real estate", a: "3/100 School Road, Yeronga", p: "1300 898 597", w: "https://www.atlas.com.au/office/brisbane", s: "own", on: XMAS },
  "RE/MAX": { n: "REMAX HRG", k: "Real estate" },
  "Goodlife": { a: "Level 1, 25 Figtree Street, Yeerongpilly", p: "07 3845 0300", t: "Open 24 hours.", w: "https://www.goodlife.com.au/clubs/yeerongpilly/", s: "own", on: XMAS },
  "Figtree Social": { a: "25 Figtree Street, Yeerongpilly", p: "07 3477 9441", h: "Su-We 06:00-13:30; Th-Sa 06:00-13:30,18:00-20:30", t: "Dinner's on Thursday to Saturday.", w: "https://figtreesocial.com.au/", s: "own", on: XMAS },
  "PETAL PEDDLERS": { h: "Mo-Fr 03:45-11:00", t: "It only sells to the trade. Its number is 1300 998 881.", w: "https://www.petalpeddlers.com.au/contact/", s: "own", on: XMAS },
  "Flowers for Everyone": { a: "1/258 Evans Road, Salisbury", p: "07 2111 4119", h: "Mo-Fr 08:00-17:00; Sa-Su 08:00-14:00", w: "https://www.flowersforeveryone.com.au/pages/brisbane", s: "own", on: XMAS },
  "The Thrifty Mumma": { k: "Toys and baby things, sold online", t: "It's not open for browsing. Order online, then pick up Monday to Friday from 10 am to 2 pm.", w: "https://thethriftymumma.com.au/pages/contact-us", s: "own", on: XMAS },
  "CREATIVE CUISINE": { a: "216-218 Evans Road, Salisbury", p: "07 3274 5000", w: "https://creativecuisine.com.au/contact/", s: "own", on: XMAS },
  "Greg's Office Furniture": { p: "0417 638 789", h: "Mo-Fr 08:30-16:30; Sa 09:00-14:00", u: "Su", t: "It's at the back of the complex.", w: "https://www.gregsofficefurniture.com.au/contact-us/", s: "own", on: XMAS },
  "Ampac": { a: "Lot 7, 210 Evans Road, Salisbury", p: "07 3462 5700", w: "https://ampac.net/contact/", s: "own", on: XMAS },
  "PHILCOMM": { k: "Two-way radios", a: "4/201 Evans Road, Salisbury", p: "07 3715 4999", w: "https://philcomm.com.au/locations/brisbane", s: "own", on: XMAS },
  "Storage King Salisbury": { p: "07 3214 7205", h: "Mo-Fr 09:00-17:00", t: "Those are the office's hours. You can get to your storage from 6 am to 9 pm every day.", w: "https://www.storageking.com.au/collections/storage-salisbury", s: "own", on: XMAS },
  "SJK COLLECTIVE": { p: "07 3870 9893", t: "The phone's answered 24 hours a day for urgent jobs.", w: "https://sjkcollective.com.au/contact-us/", s: "own", on: XMAS },
  "Bailey Print Group": { p: "07 3391 8777", h: "Mo-Fr 08:00-16:00", w: "https://www.baileyprintgroup.com.au/", s: "own", on: XMAS },
  "Edible Blooms": { t: "You can pick your order up here, and the parking's free.", w: "https://www.edibleblooms.com.au/collections/same-day-delivery-hampers-in-brisbane", s: "own", on: XMAS },
  "Dynamic Sport": { p: "07 3373 8770", h: "Mo-Fr 09:00-18:00", u: "Su", w: "https://dynamicsportphysio.com.au/", s: "own", on: XMAS },
  "Bridgestone": { p: "07 3275 1755", h: "Mo-Fr 07:30-17:00; Sa 08:00-12:00", w: "https://www.bridgestone.com.au/stores/", s: "own", on: XMAS },
  "My First Gym": { a: "11/655 Toohey Road, Salisbury", p: "0450 110 160", h: "Mo-Tu 09:00-12:00,15:00-17:30; We-Th 09:00-12:00,15:00-18:00; Fr 09:00-18:00; Sa 08:00-12:00", w: "https://myfirstgym.com.au/salisbury/", s: "own", on: XMAS },
  "Fitstop": { a: "11B/655 Toohey Road, Salisbury", p: "0403 464 621", w: "https://fitstop.com/au/gyms/qld/salisbury/", s: "own", on: XMAS },
  "Anytime Fitness": { p: "0401 430 244", t: "Members can get in 24 hours. There's someone there 11 am to 7 pm Monday to Thursday, 11 am to 5 pm on Friday, and 8 am to 2 pm on Saturday.", w: "https://www.anytimefitness.com/en-au/locations/salisbury-queensland-au-1455", s: "own", on: XMAS },
  "Natura Cafe": { h: "Mo-Fr 06:00-14:00; Sa-Su 07:00-13:00", w: "https://www.naturacafe.com.au/contact", s: "own", on: XMAS },
  "7-Eleven@642": { p: "07 3276 7231", t: "Open 24 hours.", w: "https://www.7eleven.com.au/store-locator.html", s: "own", on: XMAS },
  "KEBABLAND": { a: "2/642 Toohey Road, Salisbury", p: "0413 509 496", h: "Mo-Sa 10:00-20:45; Su 10:00-20:30", w: "https://www.kebabland.com.au/", s: "own", on: XMAS },
  "Banh Mi Thit": { a: "Shop 3/655 Toohey Road, Salisbury", p: "0482 035 366", h: "Su-Fr 09:00-15:00", w: "https://banhmithit.com.au/contact/", s: "own", on: XMAS },
  "SIMRAN AUTO CARE": { p: "0415 621 653", w: "https://simranautocare.com.au/", s: "own", on: XMAS },
};
const detail = (q, f) => { for (const k in DETAILS) { const [n, at] = k.split("@"); if (n === q.n && (!at || (f.addr || "").startsWith(at))) return DETAILS[k].like ? DETAILS[DETAILS[k].like] : DETAILS[k]; } return {}; };

// a sign in capitals, as you'd write it; and what MOO_FRONTS says it is, without the note of where that was seen
const CAPS = /^(AMW|AFG|GM|SJK|EGR|BWS|KIA|MG|BP|BBQ|WAU|MCA|RJ|PSBROS|B|C|M|ABSOE|RE\/MAX|L\.P\.O\.|JAX)$/;
export const nice = n => n !== n.toUpperCase() ? n : n.split(" ").map(w => CAPS.test(w) ? w : w.toLowerCase().replace(/(^|[-/])[a-z]/g, c => c.toUpperCase())).join(" ").replace("Psbros", "PSBros");
export const plain = w => (w || "").replace(/ \([^()]*(Google Maps|Street View)[^()]*\)$/, "");

// each business once, with every front it has: [x, z, x, z, how far out the card walks you, how far out its name hangs, how high it goes]
// (hang: how far out the name is where moorooka-strip.mjs draws the front, up to 6.6 m, on the edge of its awning)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function list(fronts) { const out = new Map(), wall = new Map(), id = f => `${f.a}|${f.b}`;
  fronts = fronts.filter(f => !f.inside);  // (what's inside Moorooka Square has no front to tap)
  for (const f of fronts) { const k = id(f); if (!wall.has(k)) wall.set(k, []); wall.get(k).push(f); }
  for (const f of fronts) { const len = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), X = [f.n[1], -f.n[0]], left = (f.b[0] - f.a[0]) * X[0] + (f.b[1] - f.a[1]) * X[1] >= 0 ? f.a : f.b, tot = f.shops.reduce((t, q) => t + (q.w || 0), 0) || 1;
    const walk = clamp(f.kerb - 0.8, 1.2, 3.4), eave = f.hang ?? (f.kind === "strip" ? clamp(f.kerb - 0.6, 1.2, 2.6) + 0.1 : 0.3), top = f.kind === "pylon" ? 7.7 : Math.max(5.6, (f.sy?.[1] || 0) + 0.4);
    const seg = (x0, x1, o = 0) => { const P = x => [left[0] + X[0] * x + f.n[0] * o, left[1] + X[1] * x + f.n[1] * o].map(v => +v.toFixed(2)); return [...P(x1), ...P(x0), walk, eave, top]; };  // (that way round, the street's on its right)
    let at = 0; for (const q of f.shops) { const w = (q.w || 0) / tot * len, x0 = at, x1 = at + w; at = x1; if (!q.n || q.plain) continue;
      const D = detail(q, f), a = D.a || f.addr || "", n = D.n || nice(q.n), F = [], all = wall.get(id(f)).filter(g => g !== f), others = all.filter(g => g.shops.some(v => v.n));
      // a board on a wall that others share: as far as halfway to the next one along
      if (f.bx != null && f.shops.length === 1 && others.length) { const gap = Math.min(5, ...all.filter(g => g.bx != null).map(g => Math.abs(g.bx - f.bx))); const h = Math.max(1.2, gap / 2); F.push(seg(Math.max(0, f.bx - h), Math.min(len, f.bx + h))); }
      else if (!(f.noBoard && f.pole && others.length)) F.push(seg(x0, x1));
      // its sign on posts out the front
      if (f.pole && f.shops.length === 1) { const B = f.pole.big || 1, px = f.pole.x ?? -1.6; F.push(seg(px - 1.3 * B, px + 1.3 * B, f.pole.o ?? clamp(f.kerb - (f.pole.back ?? 1.6), 2, 9))); }
      const k = `${n}|${a}`, had = out.get(k); if (had) { had.f.push(...F); continue; }
      const { no, like, ...rest } = D, far = Math.hypot(left[0] + 150, left[1] + 250) > 900;
      out.set(k, { k: plain(q.what), ...rest, n, a, f: F, ...(/, [A-Z][a-z]+$/.test(a) ? { post: "QLD" } : far ? { post: "Brisbane QLD" } : {}) }); } }
  const L = s => Math.min(...s.f.map(([x0, z0, x1, z1]) => Math.hypot(x1 - x0, z1 - z0)));
  return [...out.values()].sort((p, q) => L(p) - L(q)); }  // (the narrowest first, so a board on somebody else's wall comes before the wall)

// ---- on the door: the hours and the phone number on a small plate, and the street number over it. Only what's in DETAILS, only for a shop with a
// glass front of its own, and all in one picture and one piece, so it's one more thing to draw for the whole street
export const doorOf = (q, f) => { const D = q.n && q.what && !q.plain && !q.arcade && !q.wrap && (f.kind === "strip" || f.kind === "verandah" || f.kind === "centre" || f.kind === "chemist" || (f.kind === "row" && f.fascia) || q.plateAt) ? detail(q, f) : null; if (!D || !(D.h || D.p)) return null;
  const no = D.no || /^(\w+\/\d+|\d+)(?= )/.exec((D.a || f.addr || "").replace(/^(Shop|Level) (\w+, )?/, ""))?.[1] || (/^[\d]+ /.test(f.addr || "") ? f.addr.split(" ")[0] : ""); return { D, no }; };
export const plateLines = D => [...hours(D, new Date(0), MOOROOKA).filter(r => r[1] !== "Not given").map(([d, t]) => [d, t.replace(/ and /g, ", ")]), ...(D.p ? [["", D.p]] : [])];
export const PLATE = { w: 0.7, h: 0.44, nw: 0.46, nh: 0.2 };  // metres: the plate, and the number
const S = 232, CW = Math.round(PLATE.w * S) + 4, CH = Math.round((PLATE.h + PLATE.nh) * S) + 8;
// doors: [{ D, no, plate: [A, B, C, D], num: [A, B, C, D] }], each four corners (bottom left, bottom right, top right, top left) as you look at it, n the way it faces
export function doorPart(doors, matrix) { if (!doors.length) return null; const cols = Math.floor(1024 / CW), rows = Math.ceil(doors.length / cols), c = document.createElement("canvas"); c.width = 1024; c.height = Math.ceil(rows * CH / 64) * 64; const g = c.getContext("2d", globalThis.anOnce), P = [], N = [], U = [], FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const quad = (Q, n, x, y, w, h) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...Q[i]); N.push(n[0], 0, n[1]); U.push((x + (i === 1 || i === 2 ? w : 0)) / c.width, 1 - (y + (i < 2 ? h : 0)) / c.height); } };
  doors.forEach((d, i) => { const x = i % cols * CW + 2, y = Math.floor(i / cols) * CH + 2, w = Math.round(PLATE.w * S), h = Math.round(PLATE.h * S), L = plateLines(d.D);
    g.fillStyle = "#1c2126"; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 1.5; g.strokeRect(x + 4, y + 4, w - 8, h - 8); g.textBaseline = "middle";
    const head = d.D.h ? 20 : 0, step = Math.min(18, (h - 18 - head) / L.length), size = Math.min(14, step * 0.86); let ty = y + (h - head - step * L.length) / 2;
    if (head) { g.fillStyle = "#ffd98a"; g.font = `800 13px ${FONT}`; g.textAlign = "center"; g.fillText("HOURS", x + w / 2, ty + 10); ty += head; }
    for (const [a, b] of L) { g.fillStyle = "#ffffff"; ty += step / 2; if (!a) { g.textAlign = "center"; g.font = `800 ${d.D.h ? size + 1 : 22}px ${FONT}`; g.fillText(b, x + w / 2, ty, w - 16); } else { g.font = `600 ${size}px ${FONT}`; g.textAlign = "left"; g.fillText(a, x + 10, ty, w * 0.36); g.textAlign = "right"; g.fillText(b, x + w - 10, ty, w * 0.47); } ty += step / 2; }
    quad(d.plate, d.n, x, y, w, h);
    if (d.no) { const nw = Math.round(PLATE.nw * S), nh = Math.round(PLATE.nh * S), ny = y + h + 4; g.fillStyle = "#1c2126"; g.fillRect(x - 1, ny - 1, nw + 2, nh + 2); g.fillStyle = "#ffffff"; g.font = `800 34px ${FONT}`; g.textAlign = "center"; g.fillText(d.no, x + nw / 2, ny + nh / 2 + 1, nw - 10); quad(d.num, d.n, x, ny, nw, nh); } });
  return { positions: new Float32Array(P), normals: new Float32Array(N), uvs: new Float32Array(U), matrix, color: [1, 1, 1], map: c, roughness: 0.6, doubleSide: false }; }

// (homes: what a real estate agent's selling, off the for sale signs' list, as in Inverloch)
export const install = (T, m, { root, fly, fronts, now, homes }) => installShops(T, m, { root, fly, shops: list(fronts), town: MOOROOKA, ...(now ? { now } : {}), ...(homes ? { homes } : {}) });
