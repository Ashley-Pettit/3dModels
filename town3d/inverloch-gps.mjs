// More places for Inverloch's GPS (Ash, 23 December 2026: "Scan for other missing things in the gps like netball courts, skate park, war things, boat ramp, as many as you can
// find"). Before this it knew the shops, about twenty popular places and the model's own spots, and typing "netball", "toilets" or "war" found little or nothing.
// Where each one is comes from OpenStreetMap (ODbL), Vicmap's Features of Interest and Vicmap Address (State of Victoria, CC BY 4.0), or from the town's own piece where there is one.
// x and z are the town's metres, from 38.637 S 145.73 E, x east and z south. The popular places themselves are in app.html, where some follow the town's own pieces; WORDS says what
// else people might type for those. Nothing here is drawn, and nothing is fetched later: it's a list.
//   text   what it's called
//   sub    the line under it
//   words  what else to find it by
//   is     the same place under another name in the GPS's other lists, so it isn't shown twice
//   quiet  found when you type, not listed before you do (bus stops, toilets, car parks: there are a lot of them)
//   look   where Jump stands you, and which way you face [x, z, yaw]: the same spots as the links in local/inv/places.json, where a place has one. A place without gets its spot worked out
//          from the walls as they are when you go (T.frontOf in app.html), so give it one here only when that one isn't a good look at it. Check them all with tools/jump/check.js
export const GROUPS = ["War and history", "Sport and play", "Boats, beaches and walks", "Parks and playgrounds", "Help and services", "Getting around", "Places to stay"];

const WAR = GROUPS[0], SPORT = GROUPS[1], SEA = GROUPS[2], PARK = GROUPS[3], HELP = GROUPS[4], ROUND = GROUPS[5], STAY = GROUPS[6];
const p = (group, text, sub, x, z, words = "", more = {}) => ({ group, text, sub, x, z, words, ...more });

export const PLACES = [
  p(WAR, "The war memorial", "The cenotaph, on the corner by the clock", -179.2, -370.9, "cenotaph anzac remembrance soldiers ww1 ww2 world war rose garden monument", { is: ["the war memorial"], look: [-183.85, -376.77, -2.471] }),
  p(WAR, "The Australian Military Heritage Walk", "The panels along the hall's back wall, by the car park", -237.5, -441.9, "war anzac gallipoli vietnam korea navy army air force raaf ww2 world war", { look: [-242.5, -444.5, -1.55] }),
  p(WAR, "The Rotary clock", "A'Beckett and Reilly Streets", -180, -358.5, "clock tower", { is: ["the clock"], look: [-189.3, -355, -1.211] }),
  p(WAR, "The Amazon shipwreck", "On the surf beach, where she was driven ashore in December 1863", -2914.3, 1303.2, "wreck of the amazon sunken ship boat barque 1863 history", { look: [-2894.5, 1281.2, 2.51] }),
  p(WAR, "The dinosaur dig", "Park at The Caves and take the stairs to the beach", -4331, 2660, "flat rocks dinosaur dreaming fossils bones footprint"),
  p(WAR, "Meeting Place of Wise Men", "A seat by the boat ramp", 300.6, -153, "bench seat", { look: [303.3, -149.4, .65] }),
  p(WAR, "Inverloch Cemetery", "Off Wonthaggi Road", -978, -1137, "graves graveyard"),

  p(SPORT, "The netball courts", "The Recreation Reserve", -181, -480, "netball pavilion court ikfnc", { is: ["recreation reserve · netball courts"], look: [-177.8, -499.9, 1.987] }),
  p(SPORT, "The footy oval", "The Recreation Reserve", -274, -555, "football ground afl cricket recreation reserve sports ground", { is: ["recreation reserve"], look: [-356.2, -584.7, -1.875] }),
  p(SPORT, "The football and netball club rooms", "Beside the oval, at the Recreation Reserve", -321.5, -501.9, "footy clubrooms ikfnc sea eagles", { look: [-292.6, -518.4, 2.109] }),
  p(SPORT, "The scout hall", "1st Inverloch Scout Group, Reilly Street", -156.5, -587, "scouts cubs joeys venturers rovers raven's hall 1st inverloch", { look: [-146.3, -573.03, .952] }),
  p(SPORT, "The Lions Den", "The Recreation Reserve", -201.9, -618.1, "lions club", { look: [-175.4, -601.5, .864] }),
  p(SPORT, "The tennis courts", "Inverloch Tennis Club, Thompson Reserve", 499, -1060, "tennis club", { is: ["tennis club"], look: [461.7, -1032.2, -1.243] }),
  p(SPORT, "Thompson Reserve", "Cricket and soccer, off Cuttriss Street", 787, -1106, "oval soccer cricket pitch sports ground"),
  p(SPORT, "The BMX track", "Thompson Reserve, Cuttriss Street: down the hill and round the banked turns", 924, -1178, "bmx bike jumps pump track"),
  p(SPORT, "Broadbeach health club", "At Broadbeach", 1353, -488.4, "gym pool swimming fitness", { quiet: true, look: [1340, -465, -.464] }),

  p(SEA, "The yacht club", "South Gippsland Yacht Club, by its own ramp", 100, -152, "sailing boats south gippsland yacht club", { is: ["yacht club"], look: [118.5, -155.8, 1.839] }),
  p(SEA, "The yacht club's boat ramp", "The second boat ramp, off The Esplanade", 86.5, -123.3, "slipway launch", { is: ["the yacht club's boat ramp"] }),
  p(SEA, "Inverloch Surf Life Saving Club", "Surf Parade", -2436, 1038, "surf club lifesavers", { is: ["surf beach & life saving club"], look: [-2449.5, 1006.5, -2.65] }),
  p(SEA, "Point Norman", "The beach where the inlet meets the sea", -1602, 1030, "headland beach", { is: ["point norman"] }),
  p(SEA, "Ayr Creek's lagoon", "Behind the sand bar, below Surf Parade", -1272, 558, "lagoon birds water swamp", { look: [-1351, 566, -1.492] }),
  p(SEA, "Eagles Nest lookout", "Above the rock stack", -5172.7, 3698.8, "viewpoint view stairs", { is: ["eagles nest"], look: [-5172.7, 3698.8, -2.54] }),
  p(SEA, "Flat Rocks", "The rock platform north-east of The Caves, where the dinosaur fossils were found", -3822, 2121, "beach rockpools fossils dinosaur dreaming", { look: [-3835, 2075, -2.944] }),
  p(SEA, "Wreck Creek", "Behind the surf beach, named after the Amazon", -2866, 1146, "creek"),
  p(SEA, "Ayr Creek footbridge", "The inland bridge", -1137, 188, "bridge walk creek", { is: ["ayr creek inland footbridge"] }),
  p(SEA, "Screw Creek and Townsend Bluff", "The walk at the east end of town", 1960, -277, "nature reserve bluff circuit walking track lookout", { is: ["screw creek & townsend bluff"] }),
  p(SEA, "The Hillside foreshore path", "Along the beach, west of The Glade", -260, -12, "walk bike path trail foreshore", { is: ["hillside foreshore path"] }),
  p(SEA, "Point Smythe", "Across the inlet: Jump there, no road from town", 590, 1040, "venus bay walk", { is: ["point smythe"] }),
  p(SEA, "The spit at Point Smythe", "Dunes and birds, across the inlet: Jump there", 146, 690, "sand spit pelicans terns birds dune grass"),

  p(PARK, "Rainbow Park", "The playground, barbecues and picnic shelter", -101, -175, "playground bbq barbecue picnic wyeth mcnamara park kids swings slide", { is: ["rainbow park", "rainbow park · picnic shelter"], look: [-99, -209, 2.719] }),
  p(PARK, "Wallace Avenue Community Park", "A playground on Wallace Avenue", 249, -895, "wallace park playground kids swings slide"),
  p(PARK, "Outrigger Reserve", "A playground off Outrigger Drive", -2082, 366, "playground kids swings slide", { is: ["outrigger reserve · public approach"], look: [-2089, 377, -.675] }),
  p(PARK, "Evergreen Avenue Reserve", "Evergreen Avenue", -1400, 243, "playground kids swings slide"),
  p(PARK, "Newton Reserve", "A playground near Nation Court", -520, -1036, "playground kids swings slide"),
  p(PARK, "Rotary Centenary Park", "On the foreshore, Ramsey Boulevard", -652, 236, "picnic beach"),
  p(PARK, "Pymble picnic shelter", "On the foreshore, near Pymble Avenue", 489, -309.7, "bbq barbecue picnic", { is: ["pymble picnic shelter"] }),
  p(PARK, "Dog off-leash reserve, Outrigger Drive", "Dogs can run here", -2051, 212, "dog park dogs off leash"),
  p(PARK, "Dog off-leash reserve, Queenscliff Drive", "Dogs can run here", -2044, -393, "dog park dogs off leash"),

  p(HELP, "The police station", "Bayview Avenue", -236, -671, "police cops 000", { is: ["police station"], look: [-214, -645, 0.71] }),
  p(HELP, "The fire station", "Inverloch CFA, 28 A'Beckett Street", -359.5, -396, "cfa fire brigade truck 000", { look: [-360.5, -375.8, -.12] }),
  p(HELP, "Inverloch Primary School", "Bayview Avenue", -138.6, -656.5, "school", { is: ["primary school"], look: [-155.4, -637.2, .09] }),
  p(HELP, "Inverloch Kindergarten", "2 Edgar Street", -235, -705, "kinder preschool school", { look: [-244.5, -713, -2.437] }),
  p(HELP, "Inverloch Childcare", "Williams Street", -45, -481, "child care daycare creche"),
  p(HELP, "The doctors, Reilly Street", "18 Reilly Street", -126, -517, "medical centre clinic gp doctor health"),
  p(HELP, "The community hall", "In The Hub: the doors are on Reilly Street", -177.5, -409.8, "public hall inverloch hall"),
  p(HELP, "Warrawee Club", "Over 50s club, 22 A'Beckett Street", -284, -386, "seniors senior citizens over 50s", { quiet: true }),
  p(HELP, "Inverloch Coast Care Community", "Aged care, 119 Cashin Street", -1190, -953, "opal nursing home aged care"),
  p(HELP, "Church of the Ascension", "Anglican, The Crescent", -571.8, -363.7, "church anglican", { look: [-545.6, -359.6, 1.136] }),
  p(HELP, "The Uniting Church", "9 Williams Street", -67, -414.6, "church uniting", { look: [-49.98, -419.09, 1.803] }),
  p(HELP, "The Catholic church", "Between Alma and Scarborough Streets", -316, -214, "church catholic", { look: [-294, -190, .733] }),
  p(HELP, "Inverloch Transfer Station", "The tip, 61 Old Ford Road", 1838, -616, "tip rubbish dump recycling waste", { is: ["transfer station"], look: [1845, -600, .412] }),
  p(HELP, "Cash machine, Bendigo Bank", "16C Williams Street", -15.1, -483.3, "atm cash money bank", { quiet: true, look: [-15.1, -483.3, -1.73] }),
  p(HELP, "Toilets at the Environment Centre", "Ramsey Boulevard", -84, -261, "toilet loo public toilets", { quiet: true }),
  p(HELP, "Toilets at the skate park", "Reilly Street", -183.1, -435.9, "toilet loo public toilets", { quiet: true, look: [-175.5, -432.3, 1.13] }),
  p(HELP, "Toilets at the boat ramp", "The Esplanade", 289, -168, "toilet loo public toilets", { quiet: true }),
  p(HELP, "Toilets at the Angling Club", "The Esplanade", 964, -284, "toilet loo public toilets", { quiet: true }),
  p(HELP, "The container deposit machine", "Outside the scout hall, Reilly Street", -147, -584, "return cans bottles 10c refund recycling recycle cds"),
  p(HELP, "Toilets at the surf beach", "Surf Parade", -2441, 1035, "toilet loo public toilets", { quiet: true }),
  p(HELP, "Toilets on Surf Parade", "Near Norman Road", -1333, 507.9, "toilet loo public toilets bar beach", { quiet: true, look: [-1331.2, 500.2, 2.85] }),

  p(ROUND, "Inverloch Airfield", "The grass airstrip north of town, by the hangar", 662, -2622, "airport runway plane airstrip"),
  p(ROUND, "Bunurong Field", "The grass airfield west of town, off the Bass Highway", -5295, -2046, "airport airfield runway plane helicopter airstrip"),
  p(ROUND, "The coach stop", "Ramsey Boulevard and The Esplanade", -15.4, -263.5, "bus stop v/line vline"),  // (where you wait: the V/Line bus stands at the kerb)
  p(ROUND, "The BP", "Williams Street and Bayview Avenue, by the roundabout", -52, -598, "petrol station servo service station fuel unleaded diesel gas lpg autogas bottle swap ice bait garage", { look: [-41, -594, 1.5] }),
  p(ROUND, "Car charging, Ramsey Boulevard", "Beside the Environment Centre", -88, -257, "ev charger electric charging station chargefox"),
  p(ROUND, "Car charging, RACV resort", "In the resort's car park", -3840, 1330, "ev charger electric charging station chargefox", { quiet: true }),
  p(ROUND, "Surf beach car park", "Surf Parade", -2452, 1001, "parking", { is: ["surf beach car park"], quiet: true }),
  p(ROUND, "Boat ramp car park", "The Esplanade", 298, -195, "parking trailer", { quiet: true }),
  p(ROUND, "The Glade car park", "The Esplanade", 50, -238, "parking", { quiet: true }),
  p(ROUND, "The Glade car park, Ramsey Boulevard", "Under the trees, opposite St Kilda Street", -181.2, -112.8, "parking beach foreshore soundshell", { quiet: true }),
  p(ROUND, "Environment Centre car park", "Ramsey Boulevard", -89, -246, "parking", { quiet: true }),
  p(ROUND, "FoodWorks car park", "Reilly Street", -115, -422, "parking supermarket", { quiet: true }),
  p(ROUND, "Skate park and hall car park", "Behind The Hub", -278, -439, "parking hub rsl", { quiet: true }),
  p(ROUND, "Angling Club car park", "The Esplanade", 1042, -279, "parking", { quiet: true }),
  p(ROUND, "Ramsey Boulevard foreshore car park", "Near Holt Court", -690, 224, "parking beach", { quiet: true }),
  p(ROUND, "Surf Parade car park", "Near Norman Road", -1327, 483, "parking beach", { quiet: true }),
  p(ROUND, "Surf Parade car park, Lohr Avenue", "On the beach side", -1624, 896, "parking beach", { quiet: true }),
  p(ROUND, "Screw Creek car park", "The end of The Esplanade", 1791, -240, "parking townsend bluff", { quiet: true }),
  p(ROUND, "Thompson Reserve car park", "Off Cuttriss Street, between the oval and the BMX track", 897, -1140, "parking", { quiet: true }),
  p(ROUND, "Bus stop, Williams Street and Darling Avenue", "", 16, -691, "bus", { quiet: true }),
  p(ROUND, "Bus stop, Williams and Kenneth Streets", "", 76, -995, "bus", { quiet: true }),
  p(ROUND, "Bus stop, Venus Street and Sandy Mount Avenue", "", -472, 9, "bus", { quiet: true }),
  p(ROUND, "Bus stop, Venus and Western Streets", "", -846, 57, "bus", { quiet: true }),
  p(ROUND, "Bus stop, View and Cashin Streets", "", -1246, -44, "bus", { quiet: true }),
  p(ROUND, "Bus stop, Toorak Road and Ayr Creek", "", -1317, 13, "bus", { quiet: true }),
  p(ROUND, "Bus stop, Toorak Road and Florida Avenue", "", -1657, -42, "bus", { quiet: true }),
  p(ROUND, "Bus stop, Bass Highway and Cashin Street", "", -1132, -944, "bus", { quiet: true }),

  p(STAY, "BIG4 Inverloch Holiday Park", "Cuttriss Street", 1019, -389, "caravan park cabins camping holiday park"),
  p(STAY, "Inverloch Foreshore Caravan Park", "The Esplanade", 1402, -254, "caravan park camping foreshore holiday park", { is: ["foreshore holiday parks"] }),
  p(STAY, "Inverloch Surfside Holiday Retreat", "19-41 Goroke Street: the office", -2465.2, 688.4, "caravan park cabins western beach goroke"),
  p(STAY, "Sandcastle Cabin Park", "Cuttriss Street", 940, -514, "caravan park cabins"),
  p(STAY, "Motel on A'Beckett", "24 A'Beckett Street", -312.6, -387.9, "motel hotel rooms accommodation", { look: [-303, -376.5, .355] }),
  p(STAY, "Inverloch Central Motor Inn", "32-34 A'Beckett Street", -398.5, -399.6, "motel hotel rooms accommodation"),
  p(STAY, "Inverloch Motel", "Wonthaggi Road", -766, -1057, "motel hotel rooms", { look: [-775, -1082, -2.753] }),
  p(STAY, "Broadbeach", "The estate and retirement village, east side of town", 1513, -450, "broadbeach retirement village", { quiet: true }),
];

// what else to find the popular places by (app.html has where they are)
export const WORDS = {
  "The pier": "jetty & boat ramp fishing wharf", "The boat ramp": "slipway launch rescue 31 ses boat trailer", "The surf beach": "swim surfing sand", "Eagles Nest": "rock stack lookout coast bunurong", "The Caves": "cave beach fossils coast bunurong",
  "Shack Bay": "beach snorkelling coast bunurong", "RACV Inverloch Resort": "hotel caravan park tennis", "The Glade": "soundshell market stage concert", "Bunurong Environment Centre": "museum shells dinosaur qantassaurus", "The Hub": "library visitor information centre council toilets",
  "The Esplanade Hotel": "pub espy invy beer bistro dinner", "FoodWorks": "supermarket groceries food", "The post office": "mail australia post", "The skate park": "skateboard scooter bmx ramps", "Inverloch RSL": "war anzac club dinner", "Inverloch Bowls Club": "lawn bowls bowling",
  "Anderson Inlet Angling Club": "fishing club", "Mitre 10": "hardware", "The SES shed": "emergency rescue 31 truck",
};
// the popular places' other names in the GPS's other lists
export const SAME = ["inverloch jetty", "boat ramp jetty", "esplanade hotel", "bowls club", "inverloch post office", "the caves", "shack bay", "racv inverloch resort", "the hub", "rsl", "angling club", "corner store"];

const plain = t => String(t || "").toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ").trim(), bare = t => t.replace(/^the /, "");
// how well a place fits what was typed, least first: 0 it's the name, 1 the name has it as a word (or words), 2 its other words do, 3 a word of the name starts with it, 4 one of the other words does,
// 5 it's somewhere in the name, 6 every word typed is in there somewhere; -1 no. So "war" gives the memorial before Warrawee. The small ones (quiet) come after the rest of their kind
export function fit(q, place) {
  const w = bare(plain(q)), n = bare(plain(place.text)), also = plain(place.words), start = t => ` ${t}`.includes(` ${w}`), whole = t => ` ${t.replace(/,/g, "")} `.includes(` ${w} `); if (!w) return -1;
  if (n === w) return 0; if (whole(n)) return 1; if (w.length >= 3 && whole(also)) return 2; if (start(n)) return 3; if (w.length >= 3 && start(also)) return 4; if (w.length >= 3 && n.includes(w)) return 5;
  const all = ` ${n} ${also} ${plain(place.sub)}`, bits = w.split(" ").filter(b => b !== "the" && b !== "and" && b !== "of"); return bits.length > 1 && bits.every(b => all.includes(" " + b)) ? 6 : -1; }
// what fits, best first and then nearest to where you are
export function find(q, list, x = 0, z = 0) {
  return list.map(o => ({ o, f: fit(q, o) + (o.quiet ? .5 : 0), no: fit(q, o) < 0, d: Math.hypot(o.x - x, o.z - z) })).filter(o => !o.no).sort((a, b) => a.f - b.f || a.d - b.d).map(o => o.o); }
