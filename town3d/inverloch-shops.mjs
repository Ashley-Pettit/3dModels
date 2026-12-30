// Inverloch's shops: tap one in the town and a small card says what it is, whether it's open now, its hours, its phone number and the way to
// the real one (Ash, 22 December 2026, number 7 on the ideas list: "Tap a shop"). Nothing is looked up while you play: it's all in here.
//
// Each shop:
//   n  its name                     k  what it is                 a  its address
//   p  its phone number             w  its own website
//   h  its hours, each day it opens, by the local clock: "Mo-Fr 08:30-17:30; Sa 09:00-14:00" ("late" for no closing time given)
//   winter  its hours from June to September, if they're different      shut  a month it shuts for (8 is August)
//   x  hours it gives for one day: { "2026-12-24": "08:30-16:30", "2026-12-25": "off" }
//   ph public holidays, if it says: "off" (shut), or the names of the only ones it shuts
//   t  anything else worth saying   s  where the hours came from (SAYS, below)
//   home  a line right under its name, for whose home it is
//   as other words someone might look for it by, in the GPS
//   btn  the words on its yellow button, if what it is (k) doesn't already give it the right ones (ASKS, below), or "" for none
//   sells  a real estate agent's name on the for sale list (inverloch-sales.json), where it isn't its name here
//   look   where Go to's Jump stands you and which way you face, [x, z, yaw, pitch], where 3.4 m straight out from the middle of its front (f) is no good: a bush, a fence, or no view of it
//   f  its front: [x, z, x, z] along the wall in the town's metres, the way that puts the street on your right (n = (uz, -ux))
//
// Where it all came from, and how to check it again, is in town3d/README.md. No Google listings: they can't be copied.
//
// The clock, the hours and the card themselves are for any town: Moorooka's shops use them too (moorooka-shops.mjs), with a town of their own
// in place of INVERLOCH below. Two more things a shop can say there: u, the days nobody has given its hours for ("Sa-Su"), and on, when its
// details were checked if it wasn't with the rest. A front can carry how far out its card walks you, how far out its name board hangs and how high it goes.
export const CHECKED = "22 December 2026";
const SAYS = { own: "its own website", guide: "the Visit Inverloch guide", bass: "Visit Bass Coast", osm: "OpenStreetMap", motel: "Motel on A'Beckett's dining page", local: "Localsearch", travel: "Travel Victoria", news: "newsXpress", council: "Bass Coast Shire's directory", white: "the White Pages", gather: "Gather Local's directory", rwc: "Victorian Roadworthy Centres", sign: "the sign out the front", kids: "the national childcare register" };
export const SHOPS = [
  // A'Beckett Street, the south side, from the hotel west
  { n: "Esplanade Hotel", k: "Pub: bistro, sports bar and beer garden", as: "espy beer food", a: "1 A'Beckett Street", p: "03 5674 1432", h: "Mo-Th 11:00-22:00; Fr-Sa 10:00-late; Su 11:00-22:00", w: "https://www.invyespy.com.au/", s: "own",
    f: [[-114.4, -332.7, -76.5, -327.9], [-76.5, -327.9, -74.3, -324.8], [-74.3, -324.8, -92.1, -297.3]] },
  { n: "Thirsty Camel", k: "Bottle shop, drive-through", as: "beer wine liquor", a: "1A A'Beckett Street", h: "Mo-Th 11:00-20:30; Fr-Su 10:00-21:30", s: "guide", f: [-129.0, -333.5, -121.8, -332.9] },
  { n: "Barry Plant", k: "Real estate", a: "1B A'Beckett Street", p: "03 5674 2255", h: "Mo-Fr 09:00-17:00; Sa 09:30-16:00", ph: "off", w: "https://www.barryplant.com.au/offices/inverloch/", s: "own", f: [-134.3, -333.9, -129.0, -333.5] },
  { n: "The butcher's", k: "Butcher", as: "meat", a: "A'Beckett Street", f: [-140.2, -334.4, -134.3, -333.9] },
  { n: "Gigi by Nature", k: "Clothing, homewares and gifts", as: "clothes that eco place", a: "3 A'Beckett Street", t: "It was That Eco Place.", w: "https://gigibynature.au/", s: "own", f: [-148.2, -335.1, -140.2, -334.4] },
  { n: "Salt & Sand Clothing", k: "Women's clothing", as: "clothes", a: "3A A'Beckett Street", h: "Mo-Tu 10:00-16:30; Th-Fr 10:00-16:30; Sa 10:00-16:00; Su 10:00-14:00", w: "https://www.saltandsandclothing.com.au/", s: "own", f: [-154.5, -335.6, -148.2, -335.1] },
  { n: "Paul the Pieman", k: "Bakery and cafe", as: "pies bread coffee cakes", a: "5 A'Beckett Street", p: "03 5674 1722", h: "Mo-Su 07:30-17:00", ph: ["Christmas Day", "Boxing Day"], w: "https://www.paulthepieman.com/", s: "own", f: [-166.6, -337.1, -154.5, -335.6] },
  { n: "Alex Scott & Staff", k: "Real estate", a: "7 A'Beckett Street", p: "03 5674 1111", w: "https://alexscott.com.au/", s: "own", f: [-177.7, -338.4, -166.6, -337.1] },
  { n: "Benny's", k: "Shop", a: "A'Beckett Street", f: [-186.3, -339.5, -177.7, -338.4] },
  { n: "Mookah", k: "Clothing", as: "clothes", a: "11 A'Beckett Street", p: "0491 752 210", h: "Mo-Fr 10:00-17:00; Sa 10:00-16:00; Su 10:00-15:00", s: "guide", f: [-191.6, -340.2, -186.3, -339.5] },
  { n: "Style Mantra Inverloch", k: "Shop", a: "A'Beckett Street", f: [-196.5, -340.9, -191.6, -340.2] },
  { n: "Beachside Bargains", k: "Discount shop", a: "A'Beckett Street", f: [-201.4, -341.5, -196.5, -340.9] },
  { n: "Treat Time", k: "Lolly shop", as: "sweets candy chocolate", a: "17A A'Beckett Street", p: "0418 557 889", h: "Mo-Su 10:00-17:00", winter: "Mo-Sa 10:00-17:00; Su 10:00-16:00", w: "https://treattime.com.au/", s: "own", f: [-206.6, -342.2, -201.4, -341.5] },
  { n: "Dot + Lu", k: "Homewares", a: "17B A'Beckett Street", p: "03 5674 3859", h: "Mo-Fr 10:00-16:30; Sa 10:00-16:00; Su 10:00-15:00", w: "https://dotandluboutiquehomewares.com.au/", s: "own", f: [-211.7, -342.9, -206.6, -342.2] },
  { n: "Nurture Inverloch", k: "Massage, gifts and interiors", a: "17C A'Beckett Street", p: "0438 873 369", s: "guide", f: [-217.1, -343.6, -211.7, -342.9] },
  { n: "Teepees", k: "Cafe and bar: pizza, share plates and cocktails", as: "coffee pizzeria", a: "19 A'Beckett Street", p: "03 5674 2259", h: "Mo 10:00-19:00; Tu-We 10:00-16:00; Th-Fr 10:00-20:00; Sa 09:00-20:00; Su 09:00-19:00", w: "https://www.teepeescafebar.com.au/", s: "own", f: [-229.1, -345.1, -217.1, -343.6] },
  { n: "Tomo's Japanese", k: "Japanese restaurant", as: "sushi", a: "1/23 A'Beckett Street", p: "03 5674 3444", h: "We-Fr 12:00-14:00,18:00-20:00; Sa 12:00-14:00,18:00-21:00", t: "Dinner on Tuesdays too in January. Book ahead.", w: "https://www.tomos-japanese.com/", s: "own", f: [-235.9, -346.5, -230.4, -345.8] },
  { n: "Bass Coast Legal", k: "Solicitors", as: "lawyer", a: "23 A'Beckett Street", p: "03 5674 2644", w: "https://www.basscoastlegal.com.au/", s: "own", f: [-241.1, -347.2, -235.9, -346.5] },
  { n: "Inverloch Animal Doc", k: "Vet", as: "animal dog cat", a: "3/23 A'Beckett Street", p: "03 5674 3822", h: "Mo-Fr 09:00-17:00", t: "Urgent and after hours: Peninsula Vet Emergency, 03 5979 9600.", s: "guide", f: [-246.7, -348.0, -241.1, -347.2] },
  { n: "A'Beckett Street Medical Clinic", k: "Doctors", as: "gp clinic", a: "25 A'Beckett Street", p: "03 5674 1207", h: "Mo-Fr 09:00-17:00", t: "Shut for lunch from 1 to 2 pm, but the phone's answered. In an emergency, ring 000.", w: "https://www.wonthaggimedical.com.au/", s: "own", f: [-256.3, -349.2, -246.7, -348.0] },
  { n: "A'Beckett St Dental", k: "Dentist", as: "teeth avid", a: "27 A'Beckett Street", p: "03 5674 2253", h: "Mo-Fr 09:00-17:30", t: "It's Avid Dental Inverloch on its website.", w: "https://www.aviddental.com.au/", s: "own", on: "23 December 2026", f: [-266.5, -351.0, -256.4, -349.7] },
  // the top of the street (inverloch-abeckett-top.mjs): the south side's corner, then the north side from the dentist up
  { n: "Saltwater House", k: "Chiropractor and Pilates", as: "chiro back massage inverloch chiropractic authentic pilates", a: "39 A'Beckett Street", p: "03 5674 1919", t: "By appointment. Chiropractic is on Tuesdays and Fridays.", w: "https://www.saltwaterhouseinverloch.com.au/", s: "own", on: "23 December 2026", look: [-405, -374, 2.575, .02], f: [-419.0, -363.1, -405.8, -361.4] },
  { n: "Invy Kebabs", k: "Kebab van", as: "food truck halal snack pack hsp takeaway", a: "20A A'Beckett Street", p: "0460 959 241", s: "osm", on: "23 December 2026", f: [-260.8, -380.9, -261.6, -374.5] },
  { n: "Coffee at Bev's", k: "Coffee cart and roaster", as: "cafe food truck beans", a: "20 A'Beckett Street", p: "0429 604 912", h: "Mo-Su 07:00-13:00", t: "At the back of the food van court.", w: "https://www.bevscoffeeroasters.com.au/", s: "own", on: "23 December 2026", f: [-252.5, -431.0, -258.7, -430.9] },
  { n: "Warrawee Club", k: "Over 50s club: music, bowls, cards and classes", as: "seniors senior citizens", a: "22 A'Beckett Street", p: "03 5672 5263", w: "https://www.warraweeclub.com/", s: "council", on: "23 December 2026", f: [-279.2, -384.9, -291.4, -386.5] },
  { n: "Motel on A'Beckett", k: "Motel, with a heated pool and spa", as: "accommodation hotel stay rooms", a: "24 A'Beckett Street", p: "03 5674 1311", w: "https://motelonabeckett.com.au/", s: "own", on: "23 December 2026", look: [-303, -376.5, .355, .02], f: [-303.6, -386.7, -321.5, -389.1] },
  { n: "Inverloch Fire Station", k: "CFA fire brigade", as: "emergency truck volunteer country fire authority", a: "28 A'Beckett Street", t: "In an emergency, ring 000.", w: "https://www.cfa.vic.gov.au/", on: "23 December 2026", f: [[-345.1, -390.4, -353.0, -391.5], [-353.0, -394.5, -368.2, -396.5]] },
  { n: "Inverloch Central Motor Inn", k: "Motel", as: "accommodation hotel stay rooms", a: "32-34 A'Beckett Street", p: "03 5674 3500", h: "Mo-Sa 08:30-20:00; Su 09:00-18:00", t: "Those are the reception's hours. On public holidays it's 9 am to 6 pm.", w: "https://www.inverlochcentralmotorinn.com.au/", s: "own", on: "23 December 2026", f: [-392.8, -398.8, -404.1, -400.3] },
  // the north side, from Williams Street west
  { n: "A Slice of Paradise Bakery", k: "Bakery", as: "pies bread cakes", a: "3 Williams Street", p: "03 5674 2500", h: "Mo-Fr 06:00-14:00; Sa 06:00-13:30", s: "guide", f: [-54.4, -371.0, -55.4, -364.7] },
  { n: "Stockdale & Leggo", k: "Real estate", a: "2A A'Beckett Street", p: "03 5674 3977", h: "Mo-Sa 09:00-17:00; Su 10:00-16:00", w: "https://www.stockdaleleggo.com.au/agency/stockdale-leggo-inverloch-113", s: "own",
    f: [[-63.0, -349.7, -68.9, -350.6], [-57.2, -354.4, -63.0, -349.7], [-55.45, -364.6, -57.2, -354.4]] },
  { n: "Inverloch Palace", k: "Chinese restaurant", a: "2 A'Beckett Street", f: [-68.9, -350.6, -78.2, -352.0] },
  { n: "Inlet Fish & Chips", k: "Fish and chips", a: "4 A'Beckett Street", p: "03 5674 1820", s: "osm", f: [[-79.3, -355.5, -90.3, -357.2], [-90.3, -357.2, -89.5, -362.6]] },
  { n: "Paperplay", k: "Toys, papers and stationery", as: "newsagent books cards", a: "Shops E and F, 10 A'Beckett Street", p: "03 5674 1177", h: "Mo-Fr 07:30-17:00; Sa 08:00-16:00; Su 08:00-14:30", ph: "off", t: "It takes the tennis court bookings too.", w: "https://www.newsxpress.com.au/store/paperplay-inverloch", s: "news", f: [[-105.6, -354.5, -110.9, -355.4], [-110.5, -357.7, -116.5, -358.6]] },
  // (it moved here from 10A Williams Street, and brought its phone number)
  { n: "Zen Nails Design", k: "Nail salon", as: "manicure pedicure lashes waxing beauty", a: "10D A'Beckett Street", p: "0402 338 899", s: "guide", on: "26 December 2026", f: [-116.2, -360.7, -121.5, -361.5] },
  { n: "Bliss in Inverloch", k: "Women's clothing", as: "clothes fashion boutique", a: "10C A'Beckett Street", w: "https://www.blissininverloch.com.au/", f: [-125.3, -362.1, -130.0, -362.8] },
  { n: "Jeminy Hair & Health", k: "Hairdresser", as: "hair haircut salon", a: "10 A'Beckett Street", f: [-130.3, -360.6, -135.7, -361.4] },
  { n: "Homes & Acreage", k: "Real estate", a: "10A A'Beckett Street", p: "1300 077 557", w: "https://homesacreage.com.au/", s: "own", f: [-136.0, -359.2, -142.1, -360.1] },
  { n: "TerryWhite Chemmart", k: "Pharmacy", as: "chemist scripts", a: "1/12 A'Beckett Street", p: "03 5674 1652", h: "Mo-Fr 08:30-17:30; Sa 09:00-14:00; Su 09:00-13:00", w: "https://terrywhitechemmart.com.au/stores/terrywhite-chemmart-inverloch", s: "own",
    x: { "2026-12-24": "08:30-16:30", "2026-12-25": "off", "2026-12-26": "09:00-14:00", "2026-12-28": "09:00-15:00", "2026-12-31": "08:30-16:30", "2027-01-01": "09:00-14:00", "2027-01-26": "09:00-14:00" },
    f: [[-142.1, -360.1, -149.0, -361.1], [-148.6, -363.9, -154.1, -364.7], [-154.1, -364.7, -151.1, -383.0]] },
  { n: "Visitor Information Centre", k: "At the Hub", btn: "Plan a visit in real life", as: "tourist info", a: "16 A'Beckett Street", p: "1300 762 433", h: "Mo-Su 10:00-16:00", ph: ["Good Friday", "Christmas Day"], s: "guide", f: [[-183.4, -382.4, -195.9, -384.2], [-182.2, -390.5, -183.4, -382.4]] },
  { n: "Inverloch Library", k: "At the Hub", btn: "Borrow a book in real life", as: "books", a: "16 A'Beckett Street", p: "03 5674 1169", h: "Mo-We 09:30-17:00; Th 09:30-18:00; Fr 09:30-17:00; Sa 10:00-13:00", w: "https://www.myli.org.au/locations/inverloch-2", s: "own", f: [[-203.4, -382.9, -228.9, -386.7], [-202.6, -388.4, -203.4, -382.9]] },
  { n: "Inverloch Community House", k: "At the Hub", btn: "See what's on in real life", a: "16 A'Beckett Street", p: "03 5674 2444", h: "Mo-Fr 10:00-14:00", s: "guide", f: [-178.4, -406.0, -179.8, -397.0] },
  // Reilly Street, and behind the shops
  { n: "Soleil Skin & Beauty", k: "Skin and beauty", a: "2 Reilly Street", p: "0493 833 700", h: "Tu-We 09:30-17:30; Th 09:30-19:00; Fr 09:30-18:00; Sa 09:00-13:00", w: "https://www.soleilskinandbeauty.com/", s: "guide", f: [-151.1, -383.8, -148.9, -398.4] },
  { n: "The Larder", k: "Cafe, deli and food store", as: "coffee breakfast", a: "10H A'Beckett Street", p: "0432 062 388", h: "Mo-Fr 08:00-15:30; Sa-Su 08:00-14:00", t: "The easiest parking is off Reilly Street.", w: "https://www.thelarderinverloch.com.au/", s: "own", f: [-136.9, -396.4, -117.5, -393.2] },
  { n: "Coastal Clippers & Cuts", k: "Barber and hairdresser", as: "hair haircut beard", a: "In the arcade, 10 A'Beckett Street", w: "https://www.coastalclipperscuts.com.au/", f: [-115.5, -384.8, -114.9, -388.8] },
  { n: "Framed Inverloch", k: "Picture framing", a: "Shop K, 10 A'Beckett Street", p: "0409 809 855", t: "By appointment.", w: "https://www.framedinverloch.com/", s: "guide", f: [-111.8, -392.4, -102.8, -390.9] },
  { n: "FoodWorks", k: "Supermarket", as: "groceries food milk bread", a: "10-12 Reilly Street", p: "03 5674 1482", h: "Mo-Sa 07:30-19:30; Su 07:30-19:00", w: "https://inverloch-shop.foodworks.com.au/", s: "own", f: [[-96.6, -439.8, -143.7, -445.3], [-143.7, -445.3, -140.1, -476.1]] },
  // Ramsey Boulevard and The Esplanade
  // (Paradise Pizza until some time in 2026. Rod's photo of 14 December has a fried chicken shop here, its window lettered "Make today a Fryday!", but not its name or its number)
  { n: "Fried chicken shop", k: "Fried chicken", as: "chicken takeaway", a: "2A Ramsey Boulevard", s: "motel", f: [-93.1, -297.8, -97.6, -290.8] },
  // (the model had Hotondo Homes here. Street View of October 2025 and the spa's own website both have it at number 2)
  { n: "Mind Body Day Spa", k: "Massage, facials and beauty", as: "massage beauty skin hotondo", a: "2 Ramsey Boulevard", p: "03 5674 2413", h: "Mo 09:00-17:30; Tu 09:00-16:00; We 09:00-17:30; Th-Fr 09:00-18:30; Sa 09:30-17:00", t: "Some listings give shorter hours, so ring first.", w: "https://www.mindbodydayspa.com.au/", s: "own", on: "25 December 2026", f: [-97.6, -290.8, -103.7, -281.3] },
  { n: "Inverloch Fish & Chips", k: "Fish and chips", a: "4 Ramsey Boulevard", p: "03 5674 1175", h: "Mo-Su 11:00-20:30", w: "https://www.inverlochfishchips.com/", s: "bass", look: [-101.9, -273.3, 1.01, .02], f: [-103.7, -281.3, -109.9, -271.5] },
  { n: "MK Thai", k: "Thai restaurant", a: "4A Ramsey Boulevard", p: "03 5674 2515", t: "Its website has today's hours.", w: "https://mkthai.lifeintouch.net/", s: "guide", f: [-109.9, -271.5, -113.3, -266.2] },
  { n: "Beach Box Cafe", k: "Cafe", as: "coffee breakfast", a: "6A Ramsey Boulevard", p: "03 5674 2679", s: "local", f: [-117.3, -263.3, -122.7, -255.1] },
  { n: "Bunurong Environment Centre", home: "Home of the South Gippsland Conservation Society", k: "Shell museum, dinosaur fossils and shop", btn: "See the fossils in real life", a: "1 Ramsey Boulevard", p: "03 5674 3738", h: "Mo-Su 10:00-16:00", ph: ["Christmas Day", "Boxing Day"], shut: 8, t: "Shut in August.", w: "https://www.sgcs.org.au/our-centre", s: "own",
    f: [[-82.6, -275.3, -54.6, -255.4], [-90.5, -264.2, -82.6, -275.3], [-77.3, -254.8, -90.5, -264.2]] },
  { n: "Inlet Hotel", k: "Pub: bistro, bar and live music", as: "beer food", a: "3-5 The Esplanade", p: "03 5674 1481", t: "Its website says 11 am till late every day, and from 4 pm on Monday and Tuesday. Ring first.", w: "https://www.inlethotel.com.au/", s: "own",
    f: [[30.1, -258.15, 20.3, -263.5], [21.6, -267.57, 17.28, -268.19], [17.57, -270.64, 11.75, -271.99], [10.4, -270.95, 6.1, -274.75], [6.1, -274.75, 9.4, -292.6]] },
  // Williams Street
  { n: "The Local", k: "Cafe", as: "coffee breakfast", a: "2-4 Williams Street", h: "Mo-Su 06:00-13:00", w: "https://www.thelocalcafe.com.au/", s: "own",
    f: [[-37.1, -335.4, -36.0, -343.1], [-36.07, -343.14, -32.25, -342.63, 1.5, .85, 2.9]] },  // (the front, then the takeaway window and its blackboard, round the corner in the wave)
  { n: "Inver Convenience", k: "Convenience store", as: "milk bread", a: "2-4 Williams Street", t: "The sign says open 7 days a week.", f: [-38.7, -323.2, -37.2, -334.3] },
  { n: "Inver Accessories", k: "Accessories and more", a: "2-4 Williams Street", t: "The sign says open 7 days a week.", f: [-40.2, -312.3, -38.7, -323.2] },
  // (it was Drift until Ash, 23 December 2026: "Drift Inverloch should be ray white". No hours are given anywhere that may be copied)
  { n: "Ray White Inverloch", k: "Real estate", sells: "Ray White", as: "estate agent houses rent holiday", a: "6 Williams Street", p: "03 5662 9533", w: "https://www.raywhiteinverloch.com.au/", s: "bass", f: [-29.6, -365.8, -28.0, -377.4] },
  { n: "Gather & Devour", k: "Breakfast, lunch, dinner, tapas and wine bar", as: "cafe coffee restaurant", a: "8 Williams Street", p: "03 7056 8431", h: "Mo-Su 08:00-21:00", s: "guide", look: [-32.7, -384.6, -1.71, .02], f: [-28.8, -379.0, -27.4, -388.9] },
  { n: "Inverloch Fishing and Outdoors", k: "Fishing, camping and outdoor shop", as: "bait tackle rods drift", a: "Shop 1-2, 8 Williams Street", p: "03 5674 3322", h: "Mo-Fr 09:00-17:00; Sa 08:00-16:00; Su 09:00-15:00", w: "https://inverlochfishingandoutdoors.com.au/", s: "own", f: [-27.4, -388.9, -26.2, -397.4] },
  { n: "The You Project", k: "Yoga and pilates studio", as: "reformer gym", a: "10 Williams Street", w: "https://youprojectco.com.au/", s: "own", f: [-24.9, -399.1, -23.5, -408.4] },
  // (where Zen Nails was)
  { n: "Shade & Honey", k: "Gallery, shop and workshops", btn: "Book a workshop in real life", as: "art studio exhibition clay painting printmaking ceramics prints cards", a: "10A Williams Street", h: "Mo-Su 10:00-15:00", x: { "2026-12-23": "off", "2026-12-24": "off", "2026-12-25": "off", "2026-12-26": "off", "2026-12-27": "off", "2026-12-28": "off", "2026-12-29": "off", "2026-12-30": "off", "2026-12-31": "off", "2027-01-01": "off" }, t: "By appointment only till Saturday 2 January 2027.", w: "https://www.shadeandhoney.com/", s: "own", on: "26 December 2026", f: [-23.5, -408.4, -22.6, -414.1] },
  { n: "Blue Salt Jewellers", k: "Jeweller", as: "rings jewellery", a: "10B Williams Street", p: "03 5674 5590", t: "Upstairs. The door is down the side, behind Shade & Honey. It often opens by appointment, so ring or text first.", w: "https://www.bluesaltjewellers.com/", s: "own", f: [-22.6, -414.1, -14.7, -413.1] },
  { n: "Sunni Rae", k: "Women's clothing, accessories and gifts", as: "clothes homewares the nest", a: "1/1A Williams Street", h: "Mo-Su 10:00-17:00", t: "In The Nest, new in October 2026. It says it's open longer over summer.", w: "https://sunnirae.com.au/", s: "guide", f: [-52.91, -388.31, -53.56, -384.31] },
  { n: "Bass Coast Therapy", k: "Counselling and social work", btn: "Book an appointment in real life", as: "counsellor counselling therapist mental health the nest", a: "Level 1, 1A Williams Street", p: "0419 599 258", t: "Upstairs in The Nest, by lift or stairs.", w: "https://basscoasttherapy.com.au/", s: "own", on: "26 December 2026", f: [-53.63, -383.86, -53.88, -382.35] },
  { n: "The Oak Clinic", k: "Naturopath and acupuncturist", btn: "Book an appointment in real life", as: "naturopathy acupuncture natural health the nest", a: "Suite 2, 1A Williams Street", h: "Tu 09:30-18:30; Th 09:30-17:30; Fr 09:30-15:00", t: "In The Nest.", w: "https://theoakclinic.com.au/", s: "own", on: "26 December 2026", f: [-53.89, -382.26, -54.14, -380.75] },
  { n: "Serious Surf Stuff", k: "Surf shop", as: "boards wetsuits", a: "1 Williams Street", p: "03 5674 2540", h: "Mo-Sa 10:00-17:00; Su 10:00-15:00", w: "https://serioussurf.com.au/", s: "own", f: [-54.5, -405.3, -56.2, -393.6] },
  { n: "Invy Cafe", k: "Cafe, ice cream and gelati", as: "coffee gelato", a: "9 Williams Street", p: "03 5674 6164", h: "Mo-Tu 08:00-15:00; Th-Sa 08:00-16:00; Su 08:00-15:00", s: "guide", f: [-39.3, -463.3, -40.2, -455.3] },
  { n: "Al Mare Bar", k: "Courtyard bar", as: "drinks wine beer cocktails", a: "9 Williams Street", p: "03 5674 6764", s: "guide", on: "26 December 2026", f: [-40.3, -455.2, -40.7, -451.4] },
  { n: "Inverloch Childcare", k: "Childcare centre", as: "child care kinder daycare long day care", a: "11 Williams Street", p: "03 5674 6694", h: "Mo-Fr 07:00-18:00", s: "kids", on: "26 December 2026", f: [[-53.1, -478.9, -44.6, -477.9], [-45.8, -471.2, -46.2, -467.3]] },
  // (14 to 16: who has which window is by the street numbers, south to north)
  { n: "Red Cross Shop", k: "Op shop", as: "second hand clothes", a: "14 Williams Street", w: "https://www.redcross.org.au/places/retail-stores/inverloch/", f: [[-9.4, -457.2, -14.5, -464.9], [2.1, -455.5, -9.4, -457.2]] },
  { n: "The Break Massage", k: "Massage", a: "14A Williams Street", w: "https://www.thebreakmassage.com/", f: [-14.5, -464.9, -14.2, -466.4] },
  // (Ortho Advantage has its name on the clinic's board and one day a week in its rooms, so it's on the clinic's card)
  { n: "Inlet Foot Clinic", k: "Podiatrist", as: "feet foot podiatry ortho advantage orthotics orthotist prosthetics prosthetist", a: "14A Williams Street", p: "0491 674 992", t: "Ortho Advantage (orthotics and prosthetics) is in here too, Tuesdays 9 am to 5 pm: 0490 282 949.", w: "https://inletfootclinic.com.au/", s: "own", on: "26 December 2026", f: [-14.2, -466.5, -13.6, -470.5] },
  { n: "Chutney Bar", k: "Indian restaurant", as: "curry", a: "16A Williams Street", p: "03 5674 6999", t: "Its website has today's hours.", w: "https://www.chutneybarinverloch.com.au/", s: "travel", f: [-13.6, -470.5, -12.9, -475.3] },
  { n: "Inverloch Veterinary Clinic", k: "Vet", as: "dog cat animal", a: "16B Williams Street", p: "03 5674 2408", h: "Mo-Fr 08:30-17:30; Sa 09:00-12:00", t: "By appointment. The phone is answered day and night.", w: "https://www.gippsvet.com.au/inverloch-veterinary-clinic.html", s: "own", f: [-12.9, -475.3, -12.2, -480.0] },
  { n: "Community Bank Inverloch", k: "Bendigo Bank", as: "bank atm cash", a: "16C Williams Street", p: "03 5674 2800", h: "Mo-Th 09:30-16:00; Fr 09:30-17:00", t: "The cash machine's there all day and night.", w: "https://www.bendigobank.com.au/branch/vic/community-bank-inverloch-district/", s: "own", f: [-12.2, -480.0, -11.3, -485.6] },
  { n: "Inverloch Cabins", k: "Cabins and apartments to stay in", btn: "Book a room in real life", as: "accommodation motel hotel holiday stay rooms and apartments", a: "18 Williams Street", p: "03 5674 1217", s: "sign", on: "26 December 2026", f: [-9.5, -488.6, -7.8, -501.9] },
  { n: "BP Inverloch", k: "Petrol and shop", as: "servo fuel diesel", a: "25 Williams Street", h: "Mo-Su 06:00-21:00", t: "Petrol all day and night if you pay at the pump.", s: "guide", look: [-58.5, -595.2, 1.44, .02], f: [[-64.5, -590.1, -71.0, -591.2], [-63.0, -601.7, -64.5, -590.1], [-69.5, -602.6, -63.0, -601.7]] },
  // further out
  { n: "Inverloch Corner Store", k: "Milk bar, coffee, fish and chips", as: "cafe takeaway", a: "2 Cuttriss Street", p: "03 5674 6097", h: "Mo-Su 06:30-19:00", s: "guide", f: [[955.0, -311.4, 941.5, -312.0], [941.5, -312.0, 937.0, -315.9], [937.0, -315.9, 934.9, -327.0]] },
  { n: "Inverloch Post Office", k: "Australia Post", as: "mail parcel stamps", a: "68 Dixon Street", h: "Mo-Fr 09:00-17:00; Sa 09:00-11:00", w: "https://auspost.com.au/locate/post-office/vic/inverloch/3996/inverloch-post-office-335118", s: "osm", f: [-1143.1, -613.9, -1154.6, -615.4] },
  { n: "Bluette on Bear", k: "Cafe", as: "coffee breakfast", a: "17A Bear Street", p: "03 5115 8664", h: "Mo-Su 07:00-15:00", s: "guide", f: [[-1020.8, -818.8, -1040.3, -819.8], [-1020.0, -832.2, -1020.8, -818.8]] },
  { n: "Mitre 10", k: "Hardware, timber and trade centre", as: "tools paint plants", a: "91-97 Wonthaggi Road", p: "03 5674 2907", w: "https://www.mitre10.com.au/", s: "osm", 
    f: [[-1095, -994.1, -1088.8, -995.5, 3.4, 2.6, 8], [-1107.9, -986.8, -1094.1, -990.1], [-1087.9, -991.5, -1073.3, -995], [-1113, -948.7, -1112.1, -955.2, 5]] },   // (the way in, the wall either side of it, the trade door on Cashin Street)
  // the industrial estate: Wonthaggi Road, Cashin, Dixon and Bear Streets (checked 24 December 2026; the buildings are in inverloch-estate.mjs)
  { n: "Inverloch Gas & Hire", k: "Gas bottles and trailer hire", as: "lpg bbq elgas trailer", a: "87-89 Wonthaggi Road", p: "03 5674 2333", t: "Its website gives two different lots of hours, so ring first.", w: "https://www.inverlochgasandhire.com/", s: "own", on: "24 December 2026", f: [[-1010.6, -1007.7, -1005, -1009.2], [-1016.8, -1006.2, -1010.8, -1005.4]] },
  { n: "Coffee Love Van", k: "Coffee van", as: "cafe takeaway", a: "89 Wonthaggi Road", h: "Mo-Fr 06:00-13:30; Sa 07:00-12:30", s: "guide", on: "24 December 2026", f: [-990.9, -1008.7, -986.2, -1008.1] },
  { n: "Lucky 13 Mini Golf", k: "Mini golf and arcade games", as: "putt putt fun kids", a: "83-85 Wonthaggi Road", p: "03 5644 2039", s: "guide", on: "24 December 2026", f: [-967.7, -988.2, -966.7, -996.1] },
  { n: "Inverloch Marine", k: "Boats, outboards and servicing", as: "yamaha quintrex boat motor", a: "29-31 Bear Street", p: "03 5674 1502", h: "Mo-Fr 08:30-17:00", w: "https://www.inverlochmarine.com.au/", s: "own", on: "24 December 2026", look: [-994.5, -935, .812, .02], f: [-1001.2, -957.9, -1005.7, -923.4] },
  { n: "Lots A Storage", k: "Self storage", as: "storage shed unit", a: "3-7 and 25 Bear Street", p: "0412 743 950", w: "https://lotsastorage.com.au/facility/inverloch", s: "own", on: "24 December 2026", f: [[-1009.0, -899.9, -1010.7, -887.0], [-1032.0, -718.8, -1033.2, -709.4], [-1037.1, -680.4, -1038.3, -671.0]] },
  { n: "Inverloch Self Storage", k: "Self storage", as: "storage shed unit", a: "19 Bear Street", p: "0447 635 556", h: "Mo-Su 06:00-23:00", t: "Those are the hours you can get to a unit.", w: "https://inverlochselfstorage.com/", s: "own", on: "24 December 2026", f: [-1008.2, -857.8, -1010.9, -837.2] },
  { n: "Invisage", k: "Blinds, drapes and awnings", as: "curtains shutters", a: "76 Cashin Street", p: "03 5674 6247", h: "Mo-Fr 09:00-16:00", w: "https://www.invisageblinds.com/", s: "own", on: "24 December 2026", f: [-1117.0, -865.5, -1115.7, -875.4] },
  { n: "The Curated Library", k: "Fireplaces, with Hatch Design Studio", as: "wood heater gas fire interior design", a: "2/74 Cashin Street", p: "0413 492 736", t: "By appointment.", w: "https://www.thecuratedlibrary.com.au/", s: "own", on: "24 December 2026", f: [-1120.0, -846.7, -1118.6, -856.9] },
  { n: "Bass Coast Plumbing & Heating", k: "Plumber", as: "heater hot water", a: "74 Cashin Street", p: "0417 195 727", w: "https://basscoastplumbing.com.au/", s: "local", on: "24 December 2026", f: [-1105.8, -855.2, -1093.9, -853.6] },
  { n: "McCall's Mechanical and Tyres", k: "Mechanic and tyres", as: "car service tyre repco", a: "70 Cashin Street", h: "Mo-Fr 08:00-16:00", x: { "2026-12-24": "off", "2026-12-29": "off", "2026-12-30": "off", "2026-12-31": "off", "2027-01-04": "off", "2027-01-05": "off", "2027-01-06": "off", "2027-01-07": "off", "2027-01-08": "off" }, ph: "off", t: "Shut for Christmas till Monday 11 January 2027.", w: "https://www.mccallsmechanicalandtyres.repcoservice.net/", s: "own", on: "24 December 2026", f: [-1121.6, -792.3, -1120.4, -801.8] },
  { n: "Dirty Three Wines", k: "Cellar door and wine bar", as: "winery wine tasting", a: "64 Cashin Street", p: "03 5606 8128", h: "Th-Su 12:00-17:30", w: "https://www.dirtythreewines.com.au/", s: "own", on: "24 December 2026", f: [[-1135.1, -738.4, -1134.2, -745.1], [-1133.8, -745.3, -1124.5, -744.1]] },
  { n: "Trent Allen Building", k: "Builder's showroom", as: "home builder", a: "2/60 Cashin Street", p: "03 5674 3058", h: "Mo-Fr 09:00-16:00", w: "https://trentallenbuilding.com.au/", s: "own", on: "24 December 2026", f: [-1138.9, -702.8, -1137.3, -715.1] },
  { n: "L.A. Auto Service", k: "Mechanic", as: "car service repairs", a: "66 Dixon Street", p: "03 5674 2390", s: "white", on: "24 December 2026", f: [-1122.6, -614.9, -1135.8, -616.6] },
  { n: "Inverloch Bikes", k: "Bike hire and sales", as: "bicycle ebike rental inverloch bike hire", a: "54 Cashin Street", p: "0455 896 240", w: "https://www.inverlochbikes.com/", s: "bass", on: "24 December 2026", f: [-1145.2, -651.0, -1144.3, -657.1] },
  { n: "Topwater Marine", k: "Boats, Suzuki outboards and servicing", as: "top water suzuki boat motor", a: "64 Dixon Street", p: "0402 761 692", h: "Mo-Fr 08:30-17:00; Sa 09:00-14:00", w: "https://inverloch.suzukimarine.com.au/", s: "own", on: "24 December 2026", f: [-1108.5, -609.8, -1116.7, -610.9] },
  { n: "Shack Bay Brewing", k: "Brewery", as: "beer", a: "58 Dixon Street", p: "0412 990 009", t: "It was still fitting out its brewery here in October 2026, so check before you go.", w: "https://www.shackbaybrewing.com.au/", s: "own", on: "24 December 2026", f: [-1040.2, -633.6, -1053.3, -635.3] },
  { n: "Talum Windows", k: "Windows, doors and flyscreens", as: "glass aluminium", a: "1 Bear Street", on: "24 December 2026", f: [-1040.4, -665.3, -1041.9, -653.5] },
  { n: "Inverloch Carwash & Laundrette", k: "Car, boat and dog wash, and a laundrette", as: "car wash laundry laundromat dog", a: "56 Dixon Street", p: "0428 873 214", s: "gather", on: "24 December 2026", f: [[-1012.7, -618.9, -1011.5, -628.3], [-1014.5, -605.0, -1013.3, -614.5], [-979.6, -597.4, -998.3, -599.9]] },
  { n: "Inverloch Mechanical Repairs", k: "Mechanic and roadworthies", as: "car service rwc roadworthy", a: "2 Bear Street", p: "03 5674 2177", s: "rwc", on: "24 December 2026", f: [-1006.2, -648.3, -1004.9, -657.8] },
  { n: "The Pilates Mvmt", k: "Pilates studio", as: "gym fitness class yoga", a: "4 Bear Street", t: "Book a class on its website.", w: "https://www.thepilatesmvmt.com.au/", s: "own", on: "24 December 2026", f: [-1004.3, -663.8, -1003.2, -671.5] },
  { n: "Donmix Concrete", k: "Concrete, and the Geostone display", as: "cement geostone", a: "14 Bear Street", p: "03 5672 3733", h: "Mo-Fr 06:00-17:00; Sa 06:00-12:00", t: "The Geostone samples by the street are out every day, 7 am to 6 pm.", w: "https://www.donmix.com.au/locations", s: "own", on: "24 December 2026", f: [[-998.1, -758.6, -997.1, -765.7], [-992.1, -707.4, -968.3, -704.2]] },
  { n: "Bass Coast Osteopathy", k: "Osteopath", as: "back physio", a: "16 Bear Street", p: "0405 134 855", t: "Monday to Saturday, by appointment.", w: "https://www.basscoastosteopathy.com.au/contact", s: "own", on: "24 December 2026", f: [-990.0, -772.1, -988.8, -781.6] },
  { n: "TOMFIT", k: "Gym and classes", as: "fitness 24 hour", a: "18 Bear Street", p: "0407 743 950", h: "Mo-Th 06:00-11:00,15:00-20:00; Fr 06:00-11:00,16:00-19:00; Sa 07:30-10:30", t: "Members with a 24 hour pass can get in any time.", w: "https://www.tomfit.net/", s: "own", on: "24 December 2026", f: [-990.3, -792.7, -989.0, -803.0] },
  { n: "Colvin Construction Group", k: "Builder", as: "home builder", a: "20 Bear Street", p: "0409 777 660", w: "https://www.colvingroup.com.au/", s: "own", on: "24 December 2026", f: [[-985.6, -811.8, -985.1, -816.2], [-976.2, -815.0, -975.6, -819.4]] },
  { n: "Southern Bazaar", k: "Furniture and homewares, the warehouse store", as: "furniture decor", a: "24 Bear Street", p: "0407 474 895", s: "guide", on: "24 December 2026", f: [-979.3, -847.8, -977.7, -859.8] },
  { n: "Inverloch Garden Supplies", k: "Sand, soil, mulch, stone and firewood", as: "landscape nursery plants", a: "26 Bear Street", p: "03 5674 1707", h: "Mo-Fr 07:30-16:30; Sa 08:00-14:00; Su 09:00-13:00", s: "own", on: "24 December 2026", f: [-979.1, -863.2, -977.6, -874.5] },
];

// ---- the time in Inverloch, wherever you're playing from
const DAY = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], LATE = 1440;
const clocks = {}, clock = tz => clocks[tz] ||= new Intl.DateTimeFormat("en-AU", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" });
export const local = (now, tz) => { const q = Object.fromEntries(clock(tz).formatToParts(now).map(p => [p.type, +p.value])); return { y: q.year, m: q.month, d: q.day, min: q.hour * 60 + q.minute }; };
export const melbourne = now => local(now, "Australia/Melbourne");
export const later = ({ y, m, d }, n) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; };
export const key = ({ y, m, d }) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

// Victoria's public holidays, worked out for any year (all but the Friday before the AFL Grand Final, which is set each year)
export const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
  l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, k = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114; return { y, m: Math.floor(k / 31), d: k % 31 + 1 }; };
export const nth = (y, m, w, n) => { const first = later({ y, m, d: 1 }, 0).w; return { y, m, d: 1 + (w - first + 7) % 7 + 7 * (n - 1) }; };  // the nth Monday (w = 1) of a month
export const holidays = y => { const out = new Map(), on = (day, name) => { if (!out.has(key(day))) out.set(key(day), name); }, E = easter(y), wd = (m, d) => later({ y, m, d }, 0).w;
  on({ y, m: 1, d: 1 }, "New Year's Day"); if (wd(1, 1) === 6) on({ y, m: 1, d: 3 }, "New Year's Day holiday"); if (wd(1, 1) === 0) on({ y, m: 1, d: 2 }, "New Year's Day holiday");
  if (wd(1, 26) === 6) on({ y, m: 1, d: 28 }, "Australia Day holiday"); else if (wd(1, 26) === 0) on({ y, m: 1, d: 27 }, "Australia Day holiday"); else on({ y, m: 1, d: 26 }, "Australia Day");
  on(nth(y, 3, 1, 2), "Labour Day"); on(later(E, -2), "Good Friday"); on(later(E, -1), "Easter Saturday"); on(E, "Easter Sunday"); on(later(E, 1), "Easter Monday"); on({ y, m: 4, d: 25 }, "Anzac Day");
  on(nth(y, 6, 1, 2), "King's Birthday"); on(nth(y, 11, 2, 1), "Melbourne Cup Day");
  on({ y, m: 12, d: 25 }, "Christmas Day"); on({ y, m: 12, d: 26 }, "Boxing Day");
  if (wd(12, 25) === 6) { on({ y, m: 12, d: 27 }, "Christmas Day holiday"); on({ y, m: 12, d: 28 }, "Boxing Day holiday"); } else if (wd(12, 25) === 0) on({ y, m: 12, d: 27 }, "Christmas Day holiday"); else if (wd(12, 26) === 6) on({ y, m: 12, d: 28 }, "Boxing Day holiday");
  return out; };

// what's the town's own: its clock, its public holidays, where a letter to it goes, and where its shops' details came from and when
export const INVERLOCH = { tz: "Australia/Melbourne", holidays, post: "Inverloch VIC 3996", says: SAYS, checked: CHECKED };

// ---- hours
// "08:30-12:00,13:00-17:00" to [[510, 720], [780, 1020]]; "off" to []
const spans = text => text === "off" ? [] : text.split(",").map(q => { const [a, b] = q.split("-"), at = v => v === "late" ? LATE : +v.slice(0, 2) * 60 + +v.slice(3); return [at(a), at(b)]; });
// a shop's usual week, Sunday first: each day's spans, none on a day it's shut
export const week = text => { const W = [[], [], [], [], [], [], []];
  for (const rule of text.split(";")) { const [days, hours] = rule.trim().split(" "), [a, b = a] = days.split("-").map(v => DAY.indexOf(v)); for (let i = a; ; i = (i + 1) % 7) { W[i] = spans(hours); if (i === b) break; } }
  return W; };
const time = v => { const h = Math.floor(v / 60) % 24, m = v % 60; return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}\u00a0${h < 12 ? "am" : "pm"}`; };
const span = ([a, b]) => `${time(a)} to ${b === LATE ? "late" : time(b)}`, said = S => S.length ? S.map(span).join(" and ") : "Closed";
const usual = (shop, day) => shop.winter && day.m > 5 && day.m < 10 ? shop.winter : shop.h;
// what a shop does on one day: its spans, or null when nobody has said (no hours listed, or a public holiday it doesn't mention)
// (or one of the days it doesn't mention: u)
const unsaid = (shop, w) => { if (!shop.u) return false; const [a, b = a] = shop.u.split("-").map(v => DAY.indexOf(v)); for (let i = a; ; i = (i + 1) % 7) { if (i === w) return true; if (i === b) return false; } };
const daySpans = (shop, day, town) => { const own = shop.x?.[key(day)]; if (own) return spans(own); if (!shop.h) return null; if (shop.shut === day.m) return [];
  const hol = town.holidays(day.y).get(key(day)); if (hol) { if (shop.ph === "off") return []; if (!Array.isArray(shop.ph)) return null; if (shop.ph.includes(hol)) return []; }
  return unsaid(shop, day.w) ? null : week(usual(shop, day))[day.w]; };
// is it open? { open: true, false, or null when nobody has said, text }
export const status = (shop, now = new Date(), town = INVERLOCH) => { const M = local(now, town.tz), today = later(M, 0), S = daySpans(shop, today, town), hol = town.holidays(M.y).get(key(today));
  if (!shop.h && !shop.x) return { open: null, text: "" };
  if (!S) return { open: null, text: hol ? `It's ${hol}, so ${shop.p ? "ring" : "check"} first` : `No hours given for ${NAMES[today.w]}s, so ${shop.p ? "ring" : "check"} first` };
  const on = S.find(([a, b]) => M.min >= a && M.min < b); if (on) return { open: true, text: on[1] === LATE ? "Open now, till late" : `Open now, till ${time(on[1])}` };
  const next = S.find(([a]) => a > M.min); if (next) return { open: false, text: `Closed now. Opens ${time(next[0])} today` };
  for (let i = 1, gap = false; i <= 8; i++) { const day = later(M, i), D = daySpans(shop, day, town); gap ||= !D && unsaid(shop, day.w);  // (past a day it doesn't mention, that's only the next one it does)
    if (D?.length) return { open: false, text: `Closed now. ${gap ? "Next hours given:" : "Opens"} ${time(D[0][0])} ${i === 1 ? "tomorrow" : NAMES[day.w]}` }; }
  return { open: false, text: "Closed now" }; };
// its hours to read, Monday first, days alike together: [["Mon to Fri", "8:30 am to 5:30 pm"], ...]
export const hours = (shop, now = new Date(), town = INVERLOCH) => { if (!shop.h) return []; const W = week(usual(shop, local(now, town.tz))), order = [1, 2, 3, 4, 5, 6, 0], out = [], nm = i => NAMES[i].slice(0, 3);
  for (const i of order) { const t = unsaid(shop, i) ? "Not given" : said(W[i]), last = out[out.length - 1]; if (last && last.t === t) last.b = i; else out.push({ a: i, b: i, t }); }
  if (out.length === 1) return [["Every day", out[0].t]];
  return out.map(q => [q.a === q.b ? nm(q.a) : order.indexOf(q.b) - order.indexOf(q.a) === 1 ? `${nm(q.a)} and ${nm(q.b)}` : `${nm(q.a)} to ${nm(q.b)}`, q.t]); };
// the next ten days that are public holidays, or that it has said something different about. days: [["Thu 24 Dec", "8:30 am to 4:30 pm"], ...];
// unknown: the holidays nobody has given its hours for
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const special = (shop, now = new Date(), town = INVERLOCH) => { const M = local(now, town.tz), days = [], unknown = []; if (!shop.h) return { days, unknown };
  for (let i = 0; i < 10; i++) { const day = later(M, i), hol = town.holidays(day.y).get(key(day)), own = shop.x?.[key(day)]; if (!own && !hol) continue;
    const S = daySpans(shop, day, town), label = hol && !/ holiday$/.test(hol) ? hol : `${NAMES[day.w].slice(0, 3)} ${day.d} ${MONTHS[day.m - 1]}`;
    if (!S) unknown.push(label); else if (hol || said(S) !== said(week(usual(shop, day))[day.w])) days.push([label, said(S)]); }
  return { days, unknown }; };
export const source = (shop, town = INVERLOCH) => shop.s ? `${shop.h ? "Hours" : "Details"} from ${town.says[shop.s]}, checked ${shop.on || town.checked}.` : "";

// ---- the card, and the tap that opens it. root: Explore's layer; fly: gives the view (BS.fly)
const CSS = `
.bs-shop { position: absolute; z-index: 6; left: 50%; top: calc(64px + env(safe-area-inset-top)); transform: translateX(-50%); width: min(380px, calc(100% - 24px)); max-height: calc(100% - 300px - env(safe-area-inset-top)); overflow: auto; overscroll-behavior: contain; box-sizing: border-box; padding: 12px 14px 14px; border-radius: 16px; background: rgba(18, 24, 32, 0.95); color: #fff; pointer-events: auto; font: 500 0.92rem/1.35 var(--ui, system-ui, sans-serif); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35); }
.bs-shop[hidden] { display: none; }
.bs-shop .hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.bs-shop h2 { margin: 0; font: 800 1.12rem/1.2 var(--ui, system-ui, sans-serif); color: #fff; }
.bs-shop .hd p { margin: 3px 0 0; color: #c9d3de; }
.bs-shop .x { flex: none; width: 44px; height: 44px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
.bs-shop .now { margin: 8px 0 0; font-weight: 700; color: #ffd9a0; } .bs-shop .now.yes { color: #8fe6ae; } .bs-shop .now.no { color: #ffc0b3; }
.bs-shop dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 14px; margin: 8px 0 0; } .bs-shop dt { color: #c9d3de; } .bs-shop dd { margin: 0; }
.bs-shop .say { margin: 8px 0 0; }
.bs-shop .go { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 0; }
.bs-shop .go a { display: inline-flex; align-items: center; justify-content: center; flex: 1 1 auto; min-height: 44px; box-sizing: border-box; padding: 0 14px; border: 1px solid rgba(255, 255, 255, 0.45); border-radius: 999px; color: #fff; font-weight: 700; text-decoration: none; white-space: nowrap; }
.bs-shop .go a.call { flex-basis: 100%; border-color: #fff; background: #fff; color: #101820; }
.bs-shop a.book { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-height: 48px; box-sizing: border-box; margin: 12px 0 0; padding: 10px 14px; border-radius: 14px; background: #ffd257; color: #101820; text-decoration: none; } .bs-shop a.book b { font-weight: 800; } .bs-shop a.book span { font-weight: 700; text-decoration: underline; text-underline-offset: 2px; }
.bs-shop .homes { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; box-sizing: border-box; margin: 12px 0 0; padding: 9px 14px; border: 0; border-radius: 14px; background: #fff; color: #101820; font: 500 0.95rem/1.25 var(--ui, system-ui, sans-serif); text-align: left; cursor: pointer; } .bs-shop .homes:hover { background: #eef3f7; } .bs-shop .homes b { display: block; font-weight: 800; } .bs-shop .homes small { display: block; margin-top: 2px; color: #43525f; font-size: 0.84rem; }
.bs-shop .homes svg { flex: none; width: 24px; height: 31px; } .bs-shop .homes i { flex: none; width: 24px; height: 24px; box-sizing: border-box; border: 3px solid rgba(16, 24, 32, 0.18); border-top-color: #101820; border-radius: 50%; animation: shopSpin 0.8s linear infinite; } @keyframes shopSpin { to { transform: rotate(1turn); } } @media (prefers-reduced-motion: reduce) { .bs-shop .homes i { animation-duration: 2.4s; } }
.bs-shop dl + dl { padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.2); }
.bs-shop .ck { margin: 10px 0 0; color: #c9d3de; font-size: 0.8rem; }
.bs-shop a:focus-visible, .bs-shop button:focus-visible { outline: 3px solid #ffd257; outline-offset: 2px; }
@media (max-height: 520px) { .bs-shop { top: calc(54px + env(safe-area-inset-top)); width: min(340px, calc(100% - 330px)); min-width: 260px; max-height: calc(100% - 66px - env(safe-area-inset-top)); } }`;
// somewhere that takes bookings for a table, by what it is: restaurants, pubs and bistros, and places that do dinner. Not takeaways, bottle shops or cafes that are only a cafe
export const books = s => /restaurant|bistro|\bpub\b|dinner|share plates|wine bar|pizza and pasta/i.test(s.k || "") && !/takeaway|van\b|^arcade/i.test(s.k || "");
// The yellow button on a business's card: one tap to its own website, or it rings if it hasn't one. Its words go by what the business is (k): the first line here that fits. A 1 on the end
// is something you'd only do on a website (nobody rings a shop to buy a toy), so without one there's no button. (Ash, 26 December 2026, of The Local: "have a button that say verbatim Order a
// coffee in real life - opens their website", then "Can you add similar as appropriate to other businesses". So the cafes' words are his: don't reword them.)
// NO BUTTON, on purpose: bottle shops, breweries that don't say they take bookings and tobacconists (children play this), schools and childcare, funerals, churches, pathology, the fire brigade, the
// councillor, banks, petrol, and anyone who only sells to the trade. Nothing here fits those, so mind that a new line doesn't.
export const ASKS = [
  // to eat and drink
  [/fish and chips/i, "Order fish and chips in real life"], [/^bakery/i, "Order a pie in real life"], [/^cakes/i, "Order a cake in real life"], [/pizza/i, "Order a pizza in real life"], [/kebab/i, "Order a kebab in real life"],
  [/burger/i, "Order a burger in real life"], [/^chicken/i, "Order some chicken in real life"], [/barbecue/i, "Order some barbecue in real life"], [/banh mi/i, "Order a banh mi in real life"], [/sudanese kitchen/i, "Order a meal in real life"],
  [/^acai/i, "Order an acai bowl in real life"], [/^dessert/i, "Order a dessert in real life"], [/\bcafe\b|\bcoffee\b/i, "Order a coffee in real life"], [/supermarket|bulk foods/i, "Order groceries in real life", 1], [/lolly shop/i, "Buy some lollies in real life", 1],
  // to look after yourself, and the dog
  [/\bhair|barber/i, "Book a haircut in real life"], [/massage/i, "Book a massage in real life"], [/day spa/i, "Book a spa treatment in real life"], [/\bbeauty\b/i, "Book a beauty treatment in real life"], [/\bnail/i, "Get your nails done in real life"],
  [/dentist/i, "Book a check-up in real life"], [/optometrist/i, "Book an eye test in real life"], [/doctors|physio|chiropractor|osteopath|podiatrist|occupational therapy|solicitors/i, "Book an appointment in real life"], [/^vet\b/i, "Book a vet visit in real life"],
  [/pharmacy/i, "Visit the chemist in real life", 1], [/accountant/i, "Get your tax done in real life"],
  // to join in
  [/pilates|gymnastics/i, "Book a class in real life"], [/\bgym\b/i, "Join the gym in real life"], [/swimming lessons/i, "Book a swimming lesson in real life"], [/tutoring/i, "Book a tutor in real life"], [/trade training/i, "Learn a trade in real life"],
  [/\bclub\b/i, "Join the club in real life"], [/mini golf/i, "Play mini golf in real life"], [/hall to hire/i, "Hire the hall in real life"],
  // for the house
  [/^motel/i, "Book a room in real life"], [/real estate/i, "Find a home in real life"], [/^builder/i, "Build a house in real life"], [/plumber|electrician/i, "Book a tradie in real life"], [/removalist/i, "Book a removalist in real life"],
  [/storage/i, "Rent a storage unit in real life"], [/blinds/i, "Order some blinds in real life"], [/concrete/i, "Order some concrete in real life"], [/mulch/i, "Order some mulch in real life"], [/equipment hire/i, "Hire some tools in real life"],
  [/timber doors/i, "Buy a door in real life", 1], [/hardware/i, "Buy some hardware in real life", 1], [/timber yard/i, "Buy some timber in real life", 1], [/paint shop/i, "Buy some paint in real life", 1], [/tiles/i, "Buy some tiles in real life", 1],
  [/fireplaces/i, "Buy a fireplace in real life", 1], [/furniture/i, "Buy some furniture in real life", 1], [/laundromat/i, "Do your washing in real life", 1],
  // for the road, and the water
  [/smash repairs/i, "Get a dent fixed in real life"], [/window tinting/i, "Get your windows tinted in real life"], [/^tyres/i, "Get new tyres in real life"], [/mechanic|car servicing|brakes/i, "Book a car service in real life"], [/buys cars/i, "Sell your car in real life"],
  [/ute dealer/i, "Buy a ute in real life"], [/motorbikes|motorcycle/i, "Buy a motorbike in real life"], [/(new|used) cars?\b|car dealer/i, "Buy a car in real life"], [/\bcar\b.* (hire|rentals)/i, "Hire a car in real life"], [/trailer hire/i, "Hire a trailer in real life"],
  [/bike hire/i, "Hire a bike in real life"], [/^boats/i, "Buy a boat in real life"], [/4wd/i, "Buy some 4WD gear in real life", 1], [/car parts/i, "Buy some car parts in real life", 1],
  // for the fun of it
  [/cloth/i, "Buy an outfit in real life", 1], [/homewares/i, "Buy some homewares in real life", 1], [/^toys/i, "Buy a toy in real life", 1], [/jeweller/i, "Buy some jewellery in real life", 1], [/surf shop/i, "Buy a surfboard in real life", 1],
  [/wakeboard/i, "Buy a wakeboard in real life", 1], [/^fishing/i, "Buy some fishing gear in real life", 1], [/op shop/i, "Go op shopping in real life", 1], [/florist/i, "Order some flowers in real life", 1], [/gift hampers/i, "Send a gift in real life", 1],
  [/picture framing/i, "Get a picture framed in real life", 1], [/print/i, "Get something printed in real life", 1], [/australia post/i, "Send a parcel in real life", 1],
];
export const BOOKING = "Want to make a booking in real life?";
export const asks = s => !(s.w || s.p) ? "" : s.btn ?? (books(s) ? BOOKING : ASKS.find(([re, , web]) => re.test(s.k || "") && (s.w || !web))?.[1] ?? "");
export const tel = p => { const d = p.replace(/\D/g, ""); return "tel:" + (d.startsWith("1300") ? d : "+61" + d.slice(1)); };
const list = names => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const REACH = 45;  // how far off a shop can be tapped (m): past that a tap walks you there, as anywhere
const CLOSE = 5;  // how close you have to be for its card (m from its front). Further off, a tap on it walks you up to it, and the next one opens the card
// (Ash, 23 December 2026: "I should only see the shop info screen if I click it and I'm close to the shop". 8 m at first, then "make it 5")
// Sky view (Ash, 26 December 2026: "On sky view I want to be able to click businesses for hours and bookings"): a tap on a business's front, its verandah or its roof opens its card, from as far
// off as SKY (160 m till 30 December 2026. Ash: "Decrease sky view click distance", then "20m"). Nothing's walked to. A roof has no name on it, so it goes by whose front it's behind: NEAR behind it, and on back to DEEP while there's building there (not every shop's walls
// are in a town's map of them, so the first NEAR metres don't ask)
export const SKY = 20, NEAR = 10, DEEP = 32;
export const SETTLE = 400; // how long a card that's just come up can't be pressed (ms)
const ROOF = 4;  // (about where a shop's roof is, over the street)
// homes: what a real estate agent has for sale, if the town has its for sale signs (inverloch-sales.mjs, P.homesOf)
export function installShops(T, m, { root, fly, now = () => new Date(), shops = SHOPS, town = INVERLOCH, homes = () => null }) {
  const P = { dead: false, shop: null }, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  // each front: where it starts, the way along it (ux, uz), out to the street (nx, nz), its length and the ground there
  // (walk: how far out the front a tap walks you; eave: how far out its name board hangs; top: how high up the wall still counts)
  const fronts = shops.flatMap(s => (!s.f ? [] : Array.isArray(s.f[0]) ? s.f : [s.f]).map(([x0, z0, x1, z1, walk = 3.4, eave = 2.6, top = 5.6]) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    return { s, x0, z0, ux, uz, nx: uz, nz: -ux, L, walk, eave, top, y: m.groundAt((x0 + x1) / 2 + uz * 2, (z0 + z1) / 2 - ux * 2) }; }));
  const held = () => !!fly()?.joys?.some(j => j.held()), walking = () => !!T.walk && !T.car?.in && !fly()?.drive;
  const style = el("style", "", CSS), card = el("div", "bs-shop"); card.hidden = true; card.setAttribute("role", "dialog"); document.head.append(style); root.append(card);
  P.close = () => { if (card.hidden) return false; card.hidden = true; P.shop = P.sky = null; return true; };
  // (it opens as the finger lifts, and the phone's click comes just after, on whatever's under the finger by then: Call, a website, or what an agent's selling. So a card that's just come up can't be
  // pressed for a moment, as with a for sale sign's)
  const settle = () => { if (!card.hidden) return; clearTimeout(P.wait); card.inert = true; P.wait = setTimeout(() => { card.inert = false; }, SETTLE); };
  P.open = s => { settle(); P.shop = s; const at = now(), st = status(s, at, town), sp = special(s, at, town), link = (cls, text, href) => { const a = el("a", cls, text); a.href = href; if (!cls) { a.target = "_blank"; a.rel = "noopener"; } a.addEventListener("click", () => a.blur()); return a; };
    const hd = el("div", "hd"), who = el("div"), h2 = el("h2", "", s.n), x = el("button", "x", "\u00d7"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", e => { e.stopPropagation(); P.close(); });
    who.append(h2, ...[s.home, s.k, s.a].filter(Boolean).map(t => el("p", "", t))); hd.append(who, x); card.setAttribute("aria-label", s.n); const all = [hd];
    if (st.text) all.push(el("p", "now" + (st.open === true ? " yes" : st.open === false ? " no" : ""), st.text));
    const go = el("div", "go"); if (s.p) go.append(link("call", `Call ${s.p}`, tel(s.p)));  // (up here, so they're on the screen however much there is to read)
    go.append(link("", "Directions", "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(`${s.n}, ${s.a.replace(/^Shops? .*?, /, "").replace(/ \(.*?\)/g, "")}, ${s.post || town.post}`))); if (s.w) go.append(link("", "Website", s.w)); all.push(go);
    // (a real estate agent: what they've got for sale, seen from Sky view. Ash, 26 December 2026: "If I click a real estate business in Inverloch show a prompt, what houses is variable selling in
    // Inverloch, if pressed go to sky view showing only their properties", and "on demand load only ... show a spinner if pressed")
    const H = homes(s); if (H?.n) { const b = el("button", "homes"), w = el("span"), note = el("small", "", H.note); let busy = false; b.type = "button"; w.append(el("b", "", H.ask), note); b.append(H.pin(), w); all.push(b);
      b.addEventListener("click", e => { e.stopPropagation(); if (busy) return; busy = true; const pin = b.firstChild, spin = el("i"); pin.replaceWith(spin); note.textContent = "Going up to look\u2026"; const back = text => { busy = false; spin.replaceWith(pin); note.textContent = text; };
        H.load().then(go => { if (P.shop !== s || card.hidden) return; if (go()) P.close(); else back("You're in the middle of a game. Finish it, then press this again."); }).catch(error => { console.warn("The agent's homes could not be shown", error); back("That didn't load. Check you're online, then press it again."); }); }); }
    else if (H) all.push(el("p", "say", H.none));
    // (somewhere you'd book a table: its own website, or its phone if it hasn't one. Ash, 25 December 2026: "If I click a restaurant I want it to say want to make a booking in real life? Link to their website if clicked", then "Drop the words go to their website. If they press the yellow btn just go there". The rest have their own words: ASKS, above)
    const ask = asks(s); if (ask) { const b = link("book", "", s.w || tel(s.p)); b.append(el("b", "", ask)); if (!s.w) b.append(el("span", "", `Call ${s.p}`)); if (s.w) { b.target = "_blank"; b.rel = "noopener"; } all.push(b); }
    for (const rows of [hours(s, at, town), sp.days]) if (rows.length) { const dl = el("dl"); for (const [a, b] of rows) dl.append(el("dt", "", a), el("dd", "", b)); all.push(dl); }
    if (sp.unknown.length) all.push(el("p", "say", `No hours given for ${list(sp.unknown)}. ${s.p ? "Ring first." : "Check first."}`));
    if (s.t) all.push(el("p", "say", s.t));
    if (!s.h && !s.p && !s.w && !s.t) all.push(el("p", "say", "No hours or phone number found for this one yet."));
    const src = source(s, town); if (src) all.push(el("p", "ck", src)); card.replaceChildren(...all); card.scrollTop = 0; card.hidden = false; };
  // a tap: eye, the way it points (a unit vector) and how far off it meets the ground or a wall. The nearest shop it lands on, on the wall or
  // on the name along the verandah's edge, or null. Close by it opens the card; further off it says where to walk to
  // (where two fronts share a wall, the narrower one's asked first: a long one over the top of it used to take every tap, so Ampac's card never opened)
  const byWidth = [...fronts].sort((p, q) => p.L - q.L);
  P.find = (eye, [dx, dy, dz], stop = Infinity) => { let best = null;
    for (const f of byWidth) { const into = dx * f.nx + dz * f.nz; if (into > -0.05) continue;  // (from the street side only)
      for (const [out, low, high] of [[f.eave, 2.1, Math.min(5.2, f.top)], [0, 0.15, f.top]]) { const t = ((f.x0 + f.nx * out - eye.x) * f.nx + (f.z0 + f.nz * out - eye.z) * f.nz) / into;
        if (!(t > 0.3) || t > REACH || t > stop + 3 || (best && t >= best.t - 0.02)) continue;  // (two on the one wall: the first of them)
       
        const a = (eye.x + dx * t - f.x0) * f.ux + (eye.z + dz * t - f.z0) * f.uz, y = eye.y + dy * t - f.y;
        if (a > -0.15 && a < f.L + 0.15 && y > low && y < high) best = { t, f, a: Math.max(0.6, Math.min(f.L - 0.6, a)) }; } }
    return best; };
  const off = (f, F) => { const dx = F.pos.x - f.x0, dz = F.pos.z - f.z0, a = Math.max(0, Math.min(f.L, dx * f.ux + dz * f.uz)); return Math.hypot(dx - f.ux * a, dz - f.uz * a); };  // how far you are from its front
  P.tap = (eye, way, stop) => { if (P.dead || held()) return null; const q = P.find(eye, way, stop); if (!q) { P.close(); return null; }
    const { f, a } = q, F = fly(); if (F && off(f, F) > CLOSE) { P.close(); return { shop: f.s, go: { x: f.x0 + f.ux * a + f.nx * f.walk, z: f.z0 + f.uz * a + f.nz * f.walk } }; }
    P.sky = null; P.open(f.s); return { shop: f.s, go: null }; };
  // in Sky view. solid: is there a building at x, z. The first thing the tap comes to, and of two shops back to back, the one whose front is nearer
  P.under = (eye, [dx, dy, dz], solid = () => true) => { let best = null; const better = (t, back, f) => { if (t > .3 && t < SKY && (!best || t < best.t - 1.5 || (t < best.t + 1.5 && back < best.back - .02))) best = { t, back, f }; };
    for (const f of byWidth) { const ex = eye.x - f.x0, ez = eye.z - f.z0, into = dx * f.nx + dz * f.nz, over = ex * f.nx + ez * f.nz, on = t => { const a = (ex + dx * t) * f.ux + (ez + dz * t) * f.uz; return a > -.15 && a < f.L + .15; };
      if (into < -.05) { const t = -over / into, y = eye.y + dy * t - f.y; if (y > .15 && y < f.top && on(t)) better(t, 0, f); }
      if (dy < -.05) { const t = (f.y + ROOF - eye.y) / dy, out = over + into * t; if (out > f.eave + .4 || out < -DEEP || !on(t)) continue;
        if (out < -NEAR) { const x = eye.x + dx * t, z = eye.z + dz * t; let gap = solid(x, z) ? 0 : 3; for (let b = 0; b < -out - NEAR && gap < 3; b += 1) gap = solid(x + f.nx * b, z + f.nz * b) ? 0 : gap + 1; if (gap >= 3) continue; }  // (a yard behind it, or a lane between, isn't it)
        better(t, Math.max(0, -out), f); } }
    return best; };
  // name: the floating name that was tapped, if one was. True if it opened a card; a tap on anything else puts the card away
  P.skyTap = (eye, way, solid, name) => { if (P.dead || T.walk || held()) return false; const s = (name && shops.find(q => q.n.toLowerCase() === name.trim().toLowerCase())) || P.under(eye, way, solid)?.f.s; if (!s) { P.close(); return false; }
    P.open(s); const f = fronts.find(q => q.s === s); P.sky = { x: eye.x, y: eye.y, z: eye.z, far: Math.max(12, (f ? Math.hypot(eye.x - f.x0, eye.y - f.y, eye.z - f.z0) : 60) * .5) }; return true; };
  P.frontsOf = name => fronts.find(f => f.s.n === name);  // (for the tests)
  // each shop, for the GPS: out the front of its middle
  P.places = () => { const seen = new Set(), out = []; for (const f of fronts) { if (seen.has(f.s)) continue; seen.add(f.s); out.push({ name: f.s.n, what: f.s.k, also: f.s.as, addr: f.s.a, x: f.x0 + f.ux * f.L / 2 + f.nx * 3.4, z: f.z0 + f.uz * f.L / 2 + f.nz * 3.4, look: f.s.look || [f.x0 + f.ux * f.L / 2 + f.nx * 3.4, f.z0 + f.uz * f.L / 2 + f.nz * 3.4, Math.atan2(f.nx, f.nz), .02] }); } return out; };
  // twice a second, and never while a thumb is on a stick (nothing on the page changes under one): the card goes once you've walked off or
  // got into something. One opened in Sky view goes once the view's moved on, or you're back on foot
  let n = 0;
  P.frame = () => { if (P.dead || !P.shop || (++n % 30 && !(P.sky && T.walk))) return; const F = fly(), S = P.sky; if (S) { if (F && !held() && (T.walk || Math.hypot(F.pos.x - S.x, F.pos.y - S.y, F.pos.z - S.z) > S.far)) P.close(); return; } if (F && !held() && (!walking() || !fronts.some(f => f.s === P.shop && off(f, F) < CLOSE + 4))) P.close(); };
  P.dispose = () => { P.dead = true; clearTimeout(P.wait); card.remove(); style.remove(); };
  return P;
}
