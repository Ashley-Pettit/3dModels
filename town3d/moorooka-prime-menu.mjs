// What the three Moorooka Prime signs open (moorooka-prime-signs.mjs has the signs themselves): the fun things to do, each a button that takes you there; the button tour and the feedback form; and twenty
// places to read about or go to. Fetched the first time a sign is pressed, and its pictures as they come into view. How it all works is in inverloch-prime-menu.mjs, and this is Moorooka's lists for it.
//
// Everything a place says is from the pages it lists, in our own words, checked on the day in CHECKED, or is about what's in the town itself. Fourteen are the landmarks', with the same words
// (moorooka-landmarks.mjs), so there's one place to change them. No phone numbers. There's no video of Moorooka, so its sign hasn't got that button.
import { HERE, fill as show } from "./inverloch-prime-menu.mjs?v=35";  // (the copy Inverloch's own signs ask for. Raise this whenever theirs goes up)
import { LANDMARKS, CHECKED as READ } from "./moorooka-landmarks.mjs?v=9";

export const CHECKED = "27 December 2026";

// ---- the first sign. What each part of these is for is in inverloch-prime-menu.mjs. The planes and helicopters move from oval to oval each day, so where they are is asked, not written down
export const FUN = [
  { id: "plane", n: "Fly the plane", t: "On a sports oval, with grass to take off from.", ride: /^The plane\b/i, at: [-253.9, 462.3, 1.57], from: -.62, off: 8.6, pitch: -.06, told: "Here's the plane. Get in when you're ready." },
  { id: "helicopter", n: "Fly the helicopter", t: "On the grass off School Road. No runway needed.", ride: /^The helicopter\b/i, at: [-464, -1533, 2.71], from: -.62, off: 8.6, pitch: -.06, told: "Here's the helicopter. Get in when you're ready." },
  { id: "drone", n: "Fly the drone", t: "The remote's on a front path. The drone's up on the roof.", at: [-251, -994.7, 1.9], from: 1.9, fixed: true, off: 2.6, pitch: -.34, told: "The remote's in front of you. Press Fly the drone." },
  { id: "pigeon", n: "Fly a pigeon", t: "At Stimpson Park. Off you go, over the roofs of Moorooka.", ride: /pigeon$/i, wild: true, pitch: -.25, told: "There's the pigeon. Press Be the pigeon." },
  { id: "sports-bike", n: "Ride the red sports bike", t: "Outside the motorbike showroom on the Magic Mile. It's the quickest.", ride: /sports bike$/i, must: true, at: [-820.2, -401.4, 1.25], from: .85, off: 3.8, pitch: -.2, told: "Here's the sports bike. Get on when you're ready." },
  { id: "cruiser", n: "Ride the blue cruiser", t: "In the chemist's car park, just over the road. Low, long and loud.", ride: /cruiser$/i, must: true, at: [-179.3, -421.45, 1.793], from: .85, off: 3.8, pitch: -.2, told: "Here's the cruiser. Get on when you're ready." },
  { id: "trail-bike", n: "Ride the yellow trail bike", t: "At the top of the dirt track by the skate park. Good for wheelies.", ride: /trail bike$/i, must: true, at: [-1131.5, 919.4, .12], from: 2.6, off: 3.8, pitch: -.2, told: "Here's the trail bike. Get on when you're ready." },
  // (its card only opens once the sign's own server has answered: townSigns in app.html)
  { id: "vet-joke", n: "Write a joke on the vet's sign", t: "Whatever you put up there, everyone in Moorooka sees it.", go: T => { if (!T.signs?.on) return false; T.standAt(-209.6, -459.4, 1.401, .07); return true; }, told: "Press the vet's sign to write your own." },
  { id: "ibis", silly: true, n: "Be a bin chicken", t: "An ibis, by the bins at Luxworth Place. It flies, and it honks.", ride: /ibis$/i, wild: true, pitch: -.3, told: "There's the ibis. Press Be the ibis." },
  { id: "brush-turkey", silly: true, n: "Be a brush turkey", t: "At Koala Park. Hold Dig and it rakes up the garden.", ride: /brush turkey$/i, wild: true, pitch: -.3, told: "There's the brush turkey. Press Be the brush turkey." },
  { id: "possum", silly: true, n: "Control a possum", t: "In Kingwell Street. Climb the street lights and run over the roofs.", ride: /possum$/i, wild: true, pitch: -.16, told: "There's the possum. Press Be the possum." },
  { id: "race", silly: true, n: "Race around Moorooka with your friends", t: "One lap of the suburb. Invite people first if you like.", when: T => !!T.race, go: T => T.race?.fromJump ? (T.race.fromJump(), true) : false },
  { id: "trex", silly: true, n: "Fight a T-rex", t: "You're in the potato hotrod behind Woolworths. Start when you're ready.", when: T => T.gamesOn !== false, go: T => T.car?.bossGo?.() !== false && !!T.car?.bossGo },
];

// ---- the third sign: the start card's own six (START_SPOTS in app.html), then the landmarks, each from where you'd read its sign
const HERITAGE = n => [`Brisbane's heritage register`, `https://heritage.brisbane.qld.gov.au/heritage-places/${n}`], COUNCIL = "Brisbane City Council";
const story = (id, g, land, pitch = .03, more = {}) => ({ id, g, land, at: [...LANDMARKS.find(q => q.n === land).look, pitch], ...more });
export const GROUPS = ["Start with these", "Round the shops", "Up towards Yeronga", "Near the railway", "South and east"];
export const PLACES = [
  { id: "the-vet", start: "The vet", n: "The vet", k: "111 Beaudesert Road, and its joke sign", t: ["This is where you start. The sign out the front always has a joke on it, and here you can write the next one: press it.", "The house was built in 1941 for a clerk, Robert McDonald, and his wife Elsie. It cost \u00a31,150, which was a lot for a house that size. It's been on Brisbane's list of local heritage places since 2019.", "Greencross says it's looked after Moorooka's pets for more than 35 years."], src: [HERITAGE(2436), ["Greencross Vets", "https://www.greencrossvets.com.au/vets/moorooka"]] },
  { id: "the-shops", start: "The shops", n: "The shops", k: "Beaudesert Road, both sides", t: ["The first shops along here went up in 1925. Most of the rest came in the 1950s, when people were calling this part Moorvale.", "Come hungry. There's Ethiopian and Eritrean food, Middle Eastern grocers, and a Chinese restaurant that's been going since 1966.", "Press a shop for what it does and when it's open."], src: [HERITAGE(2436), HERITAGE(2801), ["Must Do Brisbane", "https://www.mustdobrisbane.com/node/61921"]] },
  { id: "woolworths", start: "Woolworths", n: "Woolworths", k: "Moorooka Square, on the corner of Durack Street", t: ["Woolworths has a bakery, sushi and a fish shop inside with it. There's a caf\u00e9 out the front, and clinics and a dentist round the Durack Street side.", "Walk round to the car park on the far side for the potato hotrod. Get in, and a T-rex comes looking for you."], src: [] },
  { id: "skate-park", start: "Skate park", n: "The skate park", k: "Muriel Avenue Park", t: ["Its real name is the Peter Scott Skate Park. Skaters call it a mellow one: ledges, rails and banks, with some shade from the trees.", "There's a half court next to it, and a dirt track for bikes. The yellow trail bike is parked at the top of the track."], src: [[COUNCIL, "https://www.brisbane.qld.gov.au/facilities-recreation/sports-leisure/skate-parks"], ["Skater Maps", "https://skatermaps.com/peter-scott-skate-park/"]] },
  { id: "peggs-park", start: "Pegg's Park", n: "Pegg's Park", k: "Vendale Avenue", t: ["There's a playground with shade over it, a half court, barbecues and gear to work out on.", "Every September the Moorooka Block Party takes over the park for an afternoon of music, dancing and food. It's part of Brisbane Festival, it's free, and 2026 was its fifth year."], src: [[COUNCIL, "https://www.brisbane.qld.gov.au/things-do-brisbane/council-venues/parks/parks-suburb/moorooka-parks"], ["Brisbane Festival", "https://www.brisbanefestival.com.au/events/moorooka-block-party-26"]] },
  { id: "magic-mile", start: "Magic Mile", land: "The Magic Mile" },

  story("manmeets-paradise", 1, "Manmeet's Paradise"), story("ranchhod-arcade", 1, "Ranchhod Arcade", .06), story("the-tram", 1, "The tram to Moorooka", .02), story("camp-moorooka", 1, "Camp Moorooka", .02), story("state-school", 1, "Moorooka State School", .06),

  story("ambulance-station", 2, "The old ambulance station", .05), story("australia-remembers", 2, "Australia Remembers Place", 0), story("clifton-hill", 2, "Clifton Hill's streets", .02), story("yeronga-memorial-park", 2, "Yeronga Memorial Park", .05),

  story("moorooka-station", 3, "Moorooka Station", .02), story("police-station", 3, "Moorooka Police Station", .05), story("st-brendans", 3, "St Brendan's Church", .08),

  story("war-workers", 4, "The war workers' streets", .02), story("coastwatchers", 4, "The coastwatchers", 0),
];

// which of them have an address of their own to copy, after moorooka.prime3d.au (tools/moorooka/links.json has them all). The rest give a link to the spot itself
const LINKS = { "the-vet": "moorooka-vet", "the-shops": "moorooka-shops", woolworths: "moorooka-square", "skate-park": "peter-scott-skate-park", "peggs-park": "peggs-park", "magic-mile": "magic-mile", "ranchhod-arcade": "ranchhod-arcade", "state-school": "moorooka-state-school", "moorooka-station": "moorooka-station", "st-brendans": "st-brendans" };

// what these signs open: Inverloch's pages, with all of this in them. Their pictures are in moorooka/prime, and the start card's in moorooka/start
export const TOWN = { ...HERE, name: "Moorooka Prime", real: "suburb", home: "https://moorooka.prime3d.au/", LINKS, FUN, GROUPS, PLACES, VIDEO: null, LANDMARKS, READ, CHECKED, base: new URL("./moorooka/", import.meta.url) };
export const fill = (q, page, ctx) => show(q, page, ctx, TOWN);
