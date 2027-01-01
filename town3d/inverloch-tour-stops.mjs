// The stops on the guided tour of Inverloch Prime (inverloch-tour.mjs runs them). Only the best looking parts of town, the places you can walk into and the things you can get into: every one was watched from the tour's own view before it went in.
//
// Each: id; n: its name; at: where you start, [x, z, which way you face, up or down], and where Next and Resume can put you;
// on: true if it carries straight on from the stop before, with no jump; night: true if it's dark there (T.night, in app.html: it's day again, or whatever you'd picked, at the next one); when: (T) => is there anything to see there just now; acts: what happens (the words for them are in inverloch-tour.mjs, DO);
// say: what Emma (E) and Stuart (S) tell you there, a line at a time: how many seconds it takes, the words as they were recorded, and if it needs it { at: how long after you see the place (0.35), or after the line before (0.45);
// on: [which act, how far through it, 0 to 1], if it waits for that; when: (T) => only if; show: what it shows you as it's said (SHOW, in inverloch-tour.mjs) }. Its recording is voice/tour/<id>.mp3 for the first, <id>2.mp3 for the second and so on, and its words are on the card.
//
// What they say is about the real Inverloch: when things were built, what people here do, what a visitor would want to know (Ash, 31 December 2026: "Research Inverloch first so you can include Inverloch facts, things residents can do, when things were built, other useful facts you'd find on a
// tour"). Every fact's source is in README.md, "What the tour says, and where it's from".
//
// To add one: put it in the list where it comes, with an at from the ground you can stand on. Then watch it, on a computer and on a phone held up, and walk its way with T.invStatic.depth(x, z, 0, 0, .3): over 0.05 is inside something.
// The stop waits for its last line, but have it moving till then, not standing about. tools/test-inverloch-tour-voice.mjs checks there's a recording for each, as long as it says. Change the words here and they've to be recorded again.
// along the beach at the water's edge, whatever the tide's doing (the town's is the real one): each place is as far out as it says, or as far back up the sand as it has to be to have no more than 30 cm of water under it. In half a metre a buggy turns into the rescue boat
const shore = points => T => { const wet = (T.model.waterLevel?.() ?? 0) - .3; return points.map(([x, z]) => { let k = z; while (k > z - 70 && T.model.groundAt(x, k) < wet) k -= 1; return [x, k]; }); };
// the surf club's own way down to the beach, from its shed: the middle of the concrete out the front, between the bins and the kiosk, and along the track
const TRACK = [[-2423.3, 1027.4], [-2428, 1026.7], [-2433, 1026.9], [-2437.5, 1028], [-2441, 1028.5], [-2448, 1028.7], [-2451.8, 1030.6], [-2452.7, 1034.5], [-2454.6, 1040.5], [-2459.5, 1044], [-2470, 1045.2], [-2485, 1049], [-2496, 1054.5], [-2502, 1061], [-2505.5, 1071], [-2508, 1084], [-2512, 1100], [-2520, 1122], [-2534, 1146]];
const E = (secs, words, more) => ({ by: "E", secs, words, ...more }), S = (secs, words, more) => ({ by: "S", secs, words, ...more });
export const STOPS = [
  { id: "signs", n: "Welcome to Inverloch", at: [-98.8, -350.7, 0, .02], say: [
      E(7.5, "Welcome to Inverloch! Sit back and enjoy the ride. Look around as you go, and pause or stop whenever you like."),
      S(9.0, "About seven thousand people live here, where Anderson Inlet meets Bass Strait. The Bunurong people have cared for this coast for thousands of years.")],
    acts: [{ stay: 6.5, see: [-97.5, -366, 2.2] }, { walk: [[-99.8, -352.6], [-105, -353.8], [-112, -354.4], [-118.6, -355.6], [-122, -359], [-123.4, -362.5]], v: 2.9, see: [[0, .3, -108, -358, 2.4]], thru: true }] },
  { id: "arcade", on: true, n: "The arcade", at: [-123.2, -361.6, .15, 0], say: [
      E(4.4, "This arcade is a handy short cut, from the main street through to the supermarket."),
      E(6.3, "A'Beckett Street used to be called Main Street. In the old photos it's a dirt road, with weatherboard shops.")],
    acts: [{ walk: [[-122.8, -368], [-122.1, -375.2], [-116.9, -376.4], [-116.4, -383], [-115.6, -391], [-115, -396]], v: 2.7, see: [[.18, .45, -120.8, -382, 1.5], [.45, .75, -115.6, -393, 1.7]] }] },
  // (the last thing here is one of the eight pictures round the clock, with its card open: Ash, 31 December 2026: "Before moving on show one of the artworks and mention who painted it and you can click on the others")
  { id: "clock", n: "The Rotary clock", at: [-190.5, -353.6, -1.1, .1], say: [
      S(11.1, "This is the Rotary clock, in the heart of town. Inverloch was surveyed in 1883, and got its name in 1889. In Gaelic, it means the entrance to a lake."),
      E(9.1, "This picture is Pine Lodge, by John Mutsaers. It was a guest house that opened in 1930, with its own swimming pool, and stables out the back.", { on: [2, 0], show: ["art", "Pine Lodge"] }),
      E(7.2, "There are eight of these by the clock, all from paintings by local artists. Click or tap the others to see who painted them.")],
    acts: [{ stay: 6, see: [-181, -359, 4.2] }, { walk: [[-187.4, -356.4], [-185, -360.4], [-182.6, -362.4]], v: 1.9, see: [[0, .6, -181, -359, 3.4], [.6, 1.1, -178.6, -360, 1.2]] }, { stay: 17, see: [-178.6, -360, 1.2] }] },
  { id: "memorial", on: true, n: "The war memorial", at: [-185.6, -369.2, -1.8, .02], say: [
      S(7.5, "This is the war memorial. It was built in 1931, with stones the school children collected from the shore of the inlet."),
      S(6.9, "It used to stand by the sports ground, until the RSL moved it here in 2009. Lest we forget.", { at: 0.8 })],
    acts: [{ walk: [[-184.6, -365.5], [-185.6, -369.2]], v: 1.9, see: [[.1, 1.1, -179.2, -370.9, 1.9]] }, { stay: 10, till: 2, see: [-179.2, -370.9, 1.9] }, { stay: 1.2, see: [-179.2, -370.9, 1.9] }, { walk: [[-188, -375.5], [-196, -379], [-199.2, -384]], thru: true, see: [[.5, 1.1, -199.3, -391, 1.7]] }] },
  { id: "hub", on: true, n: "The Hub", at: [-198.6, -381.5, .15, 0], say: [
      E(10.0, "This is The Hub, with the library, the visitor centre and the hall. It was finished in 2010, and more than 40,000 people a year drop in to the visitor centre.", { at: 0.8 }),
      E(8.1, "They have maps and tickets, and you can borrow a beach wheelchair for free. The display in the corner is about the dinosaurs found along this coast.")],
    acts: [{ walk: [[-199.4, -388.6], [-196.6, -389.6], [-192.4, -389]], v: 2.1, see: [[.45, 1.1, -188.6, -386.6, 1]] }, { stay: 5, turn: 1.1 }, { stay: 8, see: [-188.6, -386.6, 1] }] },
  { id: "drive", n: "Take a car", at: [-338.6, -379.6, 0, -.1], say: [
      S(4.8, "Nearly every car in town is yours to drive. Just walk up to one and get in."),
      // (Go to's shown as it's told: the button, then the box with a place typed in, then the ways to get there one at a time. Ash: "Alternate between the car driving and showing how the controls work - go to, autodrive")
      S(5.7, "To get somewhere, press Go to, and type in a place, a shop or an address.", { show: ["goto", [[.8, "light"], [2.1, "open"], [2.9, "type", "surf club"]]] }),
      S(8.6, "Then pick how you'll get there. Drive it yourself and follow the line. Let Autodrive take you, like it is now. Or jump straight there.", { show: ["goto", [[2, "how", "you"], [4.4, "how", "auto"], [6.9, "how", "jump"]]] }),
      E(11.5, "On the corner down here is the Esplanade Hotel, or the Espy. It was first licensed in 1896. That one burned down in 1934, and this one took its place.", { on: [1, .3] }),
      S(7.0, "If you want the wheel, push the stick or press a driving key, and it's yours. The tour waits until you press Resume."),
      E(9.8, "At the 2021 census, about forty per cent of the homes here were empty, as so many are holiday homes. The town swells over summer, and on long weekends.")],
    // (from a quarter of the way down A'Beckett Street towards the roundabout by the BP, whose give way line is the last spot. It ends just after the last line's said (Ash, 1 January 2027: "Slightly shorten the car part of the tour. So it ends just after the speech ends"), which is part way down Williams Street, and never nearer the roundabout than 20 m)
    acts: [{ ride: [-340.3, -375.8], put: [-341.7, -373.4, 1.44, 0, 8] },
      // (40 km/h, easing off well before the zebra by the clock and giving way there, then stopping at the stop sign at the end before the left into Williams Street. by: the line it takes round that corner, in its own lane and clear of the painted island)
      { drive: [-15.6, -597], law: 40 / 3.6, give: [[-160.2, -350.8, 7.5, "people", -156.4, -349, 7, { ease: 1.3 }], [-60, -337.4, 4.2, "cars", -56, -334, 7, { stop: 1.5, short: 3.6 }]],
        by: [[-73, -339.5], [-69, -338.95], [-65.5, -338.45], [-62.5, -337.95], [-60, -337.45], [-57.6, -336.5], [-55.4, -336.5], [-53.6, -337.7], [-52.5, -340], [-51.7, -342.9], [-50.7, -346]], over: 22, said: .8, most: 120, cam: [[0, 0], [2, .4, .03, 1.1], [7.5, 0, 0, 1.05]] }] },
  { id: "inlet", n: "The Inlet", when: T => !!T.pub, at: [5.4, -269.5, -.74, .02], say: [
      E(5.0, "The pub on The Esplanade is open, with the cricket on over the bar. Come in and have a look around.")],
    acts: [{ stay: 1.6 }, { walk: [[8, -272.45], [8.8, -273.4], [9.75, -273.9], [10.08, -274.6], [10.25, -275.5], [11.6, -275.5], [13.7, -275.8], [14.6, -277.2], [14.4, -279.6]], v: 2.5, see: [[.52, 1.1, 10.6, -281.4, 1.4]] }, { stay: 2.2, turn: -.5 }] },
  { id: "glade", n: "The Glade", at: [-13, -202.6, -1.45, 0], say: [
      E(6.8, "This is The Glade. The Soundshell was a Lions Club project, and it opened in November 2021."),
      E(9.0, "On the last Sunday of each month, the Lions run a farmers' market here, from eight until one. Everything's grown or made in Gippsland, and you can bring the dog."),
      E(4.4, "Over the summer holidays, there are twilight markets with music on Wednesdays, too."),
      E(8.2, "There's another market on the third Saturday. And if you feel like a walk, the foreshore track is five kilometres there and back, with views over the inlet.")],
    acts: [{ walk: [[-4, -202.4], [14, -202], [31, -201.4], [40.5, -198.5], [40, -191]], v: 3, see: [[.8, 1.1, 17, -181, 3]] }, { stay: 8.5, see: [17, -181, 3] }] },
  { id: "ripple", n: "The Ripple and the Rocket Shed", at: [133, -193.5, 1.9, .03], say: [
      S(8.1, "The Ripple brought people and freight to Inverloch by sea for about 40 years. The rockets in that shed fired a line out to ships in trouble."),
      S(6.5, "This one's a replica. It was paid for with grants, donations, raffles and even a billy cart derby.")],
    acts: [{ stay: 2, see: [116.7, -184, 2.6] }, { walk: [[126, -192.6], [112, -192.4], [104, -193.6]], v: 2.5, see: [[0, 1.1, 116.7, -183, 2.4]] }] },
  { id: "jetty", n: "Jetty & Boat Ramp", at: [344.7, -151, 3.05, -.05], say: [
      S(9.9, "This is the jetty and boat ramp. The first jetty was built in 1909, to ship coal from Wonthaggi to Melbourne. That stopped a year later, when the railway opened."),
      S(7.7, "You can fish here. People catch salmon, perch and whiting. But please be respectful of the boats, as they need to come and go."),
      S(7.2, "That's Point Smythe across the water. Henry and George Smythe mapped this coast in the 1840s, and it has their name.", { on: [0, .72] })],
    acts: [{ walk: [[344.8, -146], [347.6, -136.5], [351.6, -124], [354, -118], [360, -113.8], [370, -114.9], [382, -116.4]], v: 3, see: [[.74, 1.1, 372, -30, 2.4]] }, { stay: 3, see: [366, -30, 2.4] }] },
  { id: "dinosaur", n: "The Qantassaurus", title: "The Qantassaurus (a real dinosaur)", at: [-71.4, -280.6, 2.4, -.08], say: [
      E(6.0, "Meet the Qantassaurus! His kind has only ever been found at Flat Rocks, just along the coast."),
      E(8.3, "He's named after Qantas, to thank the airline for its help with a dinosaur exhibition. He was about 1.8 metres long, and a metre tall."),
      E(8.7, "This is the Bunurong Environment Centre. Its shell museum has more than 6,000 shells, and there are fossils here from the digs along the coast.")],
    acts: [{ stay: 14, till: 2, see: T => T.qanty?.pet && [T.qanty.pet.x, T.qanty.pet.z, 1] }, { stay: 9, turn: .8, pitch: .04 }] },
  { id: "heli", n: "Up in the helicopter", at: [-275, -473.4, -1.39, .01], say: [
      S(6.8, "Up we go! The helicopter's yours to fly. And from up here you can see the whole town, right out to the ocean.", { at: 2.8 }),
      E(8.8, "That's Anderson Inlet, where the Tarwin River comes out to the sea. It's a good spot for boating and kite surfing. Melbourne's about two hours' drive away.", { on: [2, .14] }),
      // (Ash: "about 50% of the way through add info about controls and how to use")
      S(7.2, "To fly it yourself, push the stick to go, and hold Up or Down to climb or drop. Let go, and it hovers.", { on: [2, .45], show: ["keys", ".bs-ud .bs-udb"] }),
      S(6.4, "On a computer, hold the left mouse button, and it flies where you point. To land, just point at the ground.", { show: ["keys"] })],
    acts: [{ stay: 1.2 }, { ride: "The helicopter" }, { side: -.4, fly: [[-238, -480, 16], [-205, -468, 38], [-172, -400, 46], [-125, -340, 44], [-20, -265, 40], [70, -190, 36], [190, -125, 34], [320, -70, 34], [420, -10, 38], [400, 90, 40], [290, 110, 40]], v: 34, most: 50, over: 40, see: [[.12, .34, -190, -372], [.44, .6, 20, -185], [.72, 1, 120, -250, -.02, 1.3]] }] },
  { id: "drone", n: "Fly the drone", at: [-177.6, -382.4, .42, -.08], say: [
      E(7.1, "Now for the drone. Its remote's on the bench beside The Hub. Look through its camera, take photos, or have it follow somebody."),
      E(5.6, "One thing to remember. In real life, flying a drone at Eagles Nest is prohibited.", { on: [2, .4] })],
    acts: [{ stay: 1.8, see: [-180, -387.8, .3] }, { ride: "The drone" }, { drone: [[-180, -382, 6], [-183.5, -371, 8.5], [-179, -359, 9], [-165, -351, 8], [-150, -348.5, 6], [-120, -344.2, 5.5], [-95, -340.6, 6], [-72, -337, 9], [-52, -318, 17], [-35, -295, 22]], eye: [.16, .9], most: 45, cam: [[0, 0, .02, 1.1], [5.2, -.35, .1], [8.6, .3, .1], [13, 0, .06], [16, 0, 0, 1.15]] }] },
  { id: "carnival", n: "The Family Carnival", when: T => !!(T.carnivalDay?.kept || T.carnival?.enabled), at: [-152.5, -516.2, 1.5, .06], say: [
      E(8.7, "This is the Family Carnival, with the big wheel, the teacups and the dodgems. The first Inverloch Carnival was back in 1936."),
      E(3.4, "The real one sets up on this reserve over the summer holidays.")],
    acts: [{ walk: [[-158, -517.4], [-163.4, -519.2], [-167.6, -524.6], [-167.8, -530], [-167.8, -537], [-166.6, -546]], v: 3, see: [[0, .4, -173, -512, 4], [.4, .7, -175, -530, 4]] }, { stay: 3, turn: .7, pitch: .12 }] },
  { id: "roo", n: "Be a kangaroo", at: [-206, -585, 1.2, -.05], say: [
      S(9.0, "Ever wanted to be a kangaroo? Walk up, get in, and one big jump will clear a car. This is the footy oval, home of the Sea Eagles.")],
    acts: [{ ride: "roo", put: [-262, -556, 2.6] }, { steer: [[-250, -590], [-268, -622], [-300, -628], [-322, -600], [-318, -565]], v: 12, most: 15, thru: true, cam: [[0, 0], [2, .6, .02, 1.3], [9, -.5, .02, 1.3]] }] },
  { id: "linda", n: "Pensioners Point", at: [-340, 115.4, -2.2, 0], say: [
      E(7.1, "That's Linda's van. Bunurong Wildlife Care's volunteers look after sick, hurt and orphaned native animals."),
      E(7.7, "Hooded plovers nest on the sand along here from August to March. Their eggs are hard to see, so please give them plenty of room.")],
    acts: [{ stay: 2, see: [-331.5, 122.5, 1.5] }, { walk: [[-338.6, 117], [-337.2, 118.4]], v: 1.2, see: [[0, 1.1, -330.6, 122, 1.4]] }, { stay: 4, till: 1, see: [-330.6, 122, 1.4] }, { stay: 7.5, turn: 1.2, pitch: -.04 }] },
  // the surf club, then the beach and the wreck in one go (Ash: "start at surf life saving club, get into a buggy - drive down to the beach then to Amazon, drive to the loading point of the next scene, no need for loading thing for Amazon")
  { id: "surf", n: "The surf club", at: [-2434, 1016, -.6, .04], say: [
      S(12.5, "This is the surf club. It started with three people and an idea. Less than a year later, in 1998, they ran their first patrol. There was no clubhouse, so they carried the boat over the dunes."),
      S(2.1, "Let's take a buggy down to the beach.", { on: [1, 0] }),
      S(11.3, "The dune in front of the club was rebuilt in 2026. The government calls it the state's largest dune reconstruction. If you go in for a swim, stay between the red and yellow flags.", { on: [3, .05] }),
      S(8.2, "By 2024 the club had about 900 members. 260 of them were nippers, the kids learning to be lifesavers."),
      E(10.4, "Keep an eye out for a shipwreck along here. The Amazon was built in Jersey in 1855. She left Melbourne in December 1863, on her way to Mauritius.")],
    // (Ash, 1 January 2027: "retake the life saving scene. Walk to the buggy a bit faster, Make the buggy not run into a parked car. Follow the footpath. Drive about 15% faster.": off just before the first line's done; then along the concrete
    // in front of the club, round the kiosk, down the sandy track inside its fence, as people walk it (inverloch-walks.json), and out on the sand where that ends. It used to cut through the car park's bays, the bins and the fenced dune)
    acts: [{ stay: 11, see: [-2430, 1034, 3] }, { walk: [[-2431.6, 1022.4], [-2428.4, 1026.4], [-2424.6, 1027.6]], v: 3.4, see: [[0, 1.1, -2422.4, 1032.6, .9]] }, { ride: "Surf club: the black buggy" }, { steer: TRACK, v: 13.8, most: 40, thru: true, cam: [[0, 0], [1.5, -.35, .03, .7], [5, 0]] }, { steer: shore([[-2572, 1178], [-2620, 1194], [-2680, 1199], [-2760, 1208], [-2830, 1228], [-2872, 1254]]), v: 24, most: 50, thru: true, cam: [[0, 0], [3, .5, .03, 1.2], [10, .1, 0, 1.1], [17, .5, .03, 1.2]] }] },
  { id: "amazon", on: true, n: "The wreck of the Amazon", at: [-2850, 1216, .9, -.06], say: [
      S(6.8, "The wreck of the Amazon. A hurricane drove her ashore here in 1863, and everyone got off alive."),
      S(7.5, "In real life, she's mostly under the sand. She's protected by law, so if you find a piece of her, leave it where it is.")],
    acts: [{ ride: "Surf club: the black buggy", put: [-2856, 1220, -1.1, 0, 8] }, { steer: shore([[-2885, 1262], [-2901, 1279], [-2920, 1292], [-2940, 1306], [-2980, 1324]]), v: 7, most: 24, thru: true, cam: [[0, .5, .03, 1.2], [1.5, 1, .02, 1.2], [9, .7, .02, 1.2], [15, .2, 0, 1.1]] }] },
  // (in over the bowls club to the middle of town. Ash: "fly over something else, near the cbd, maybe bowls club to city")
  { id: "plane", n: "Take the plane", at: [600, -100, 1.57, 0], say: [
      E(7.4, "Now we're in the plane, coming in over the bowls club. In summer you can have a go at barefoot bowls down there, and they'll lend you the bowls."),
      E(8.1, "There's The Glade, and the main street running up the hill. Inverloch started out as a port, then people began coming here for their holidays.", { on: [1, .4] })],
    acts: [{ air: [640, -70, -1.5708, 60, 45] }, { fly: [[420, -150, 62], [213, -190, 60], [60, -215, 62], [-60, -300, 66], [-180, -360, 70], [-330, -480, 76], [-420, -600, 84]], v: 45, most: 36, over: 60, hold: true, see: [[.1, .4, 213, -200], [.4, .7, 20, -190], [.7, 1, -190, -372]] }] },
  // (all of it from the lookout: along the walkway, right up to the rail at the front, where the town stops you, and down at the rock from there, then over a bit more, to its foot, for what's said about the beach: any further and a phone held up has the card over the top of it. Ash, 1 January 2027: "don't go down close to the rock. Just go forward a little on the lookout and look down at it. Make sure you walk right up to the barrier")
  { id: "eagles", n: "Eagles Nest", at: [-5184.4, 3678.8, -2.6, .02], say: [
      S(9.7, "This is Eagles Nest. Australia's first dinosaur bone was found here in 1903. It was a claw, and the man who found it was out looking for coal."),
      S(6.7, "This lookout is new. It was finished in 2026. If you're lucky, you might see a whale from up here."),
      S(7.1, "There are stairs down to the beach. At low tide you can explore the rocks. Just check the tide and the swell before you go.", { on: [2, 0] })],
    acts: [{ walk: [[-5180.4, 3685.6], [-5176.4, 3692], [-5173.2, 3697.8], [-5172.05, 3699.95]], v: 2.6, pitch: -.05, see: [[.6, 1.1, -5107, 3795, 9]] }, { stay: 5, till: 2, see: [-5107, 3795, 9] }, { stay: 8, see: [-5107, 3795, 0] }] },
  // (Ash, 1 January 2027: "Add day/night to the tour")
  { id: "night", night: true, n: "Inverloch at night", when: T => !!T.night, at: [-275, -440, 0, .5], say: [
      E(6.3, "It's lovely after dark, too. On New Year's Eve, there are fireworks here, over the Recreation Reserve."),
      S(5.1, "You can swap between day and night yourself. Just open Settings, and it's right at the top.", { show: ["light", "#bsMeBtn"] })],
    acts: [{ stay: 14, see: [-275, -559, 72] }] },
  { id: "games", n: "There are games, too", when: T => T.gamesOn !== false, at: [-214, -645, .71, .03], say: [
      S(8.2, "There are games, too. This is where Escape Artist starts. One of you is on the run, and everyone else is the police!"),
      S(3.9, "If you'd like a game, press Go to, then Games.", { show: ["goto", [[.9, "light"], [1.9, "open"], [2.8, "games"]]] })],
    acts: [{ stay: 3, turn: .25 }, { walk: [[-216.5, -648.4], [-219.6, -651]], v: 1.6, see: [[0, 1.1, -224, -660, 1.6]] }, { stay: 3 }] },
  { id: "end", n: "That's the tour", at: [-66, -336.5, 1.453, -.01], say: [
      E(4.6, "Don't worry, we haven't spoiled it all. There's tonnes to do around Inverloch."),
      // (the phone apps have no typed chat)
      E(8.5, "You can see other people around you, and chat with them if you like. On a computer, press Enter to chat. On a phone, just tap Chat.", { when: () => !globalThis.EXPLORE_APP, show: ["light", "#bsChatBtn"] }),
      E(5.4, "This app is designed for all audiences, including kids, so please be respectful."),
      E(6.4, "Have a great time exploring Inverloch 3D. And hey, why not visit the real Inverloch, in Victoria?")],
    acts: [{ walk: [[-72, -337.6], [-84, -339], [-100, -341.4], [-120, -344.4], [-140, -347.4]], v: 3.2 }, { stay: 3 }] }
];
