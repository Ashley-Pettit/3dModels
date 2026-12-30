// The stops on the guided tour of Inverloch Prime (inverloch-tour.mjs runs them). Only the best looking parts of town, the places you can walk into and the things you can get into: every one was watched from the tour's own view before it went in.
//
// Each: id; n: its name; t: a line or two about it (or a function of T, for one that depends on what's on); at: where you start, [x, z, which way you face, up or down], and where Skip and Resume can put you;
// on: true if it carries straight on from the stop before, with no jump; when: (T) => is there anything to see there just now; acts: what happens (the words for them are in inverloch-tour.mjs, DO).
// The facts are the town's own, from inverloch-prime-menu.mjs and inverloch-landmarks.mjs, where their sources are.
//
// To add one: put it in the list where it comes, with an at from the ground you can stand on. Then watch it, on a computer and on a phone held up, and walk its way with T.invStatic.depth(x, z, 0, 0, .3): over 0.05 is inside something.
export const STOPS = [
  { id: "signs", n: "Welcome to Inverloch", at: [-98.8, -350.7, 0, .02], t: "Sit back and enjoy the ride. Look around as you go, and pause or stop whenever you like.",
    acts: [{ stay: 3.2, see: [-97.5, -366, 2.2] }, { walk: [[-99.8, -352.6], [-105, -353.8], [-112, -354.4], [-118.6, -355.6], [-122, -359], [-123.4, -362.5]], see: [[0, .22, -108, -358, 2.4]], thru: true }] },
  { id: "arcade", on: true, n: "The arcade", at: [-123.2, -361.6, .15, 0], t: "Go in off the main street, under the skylight and out to the car park behind the shops. Half way there's a courtyard with tables under old timber beams.",
    acts: [{ walk: [[-122.8, -368], [-122.1, -375.2], [-116.9, -376.4], [-116.4, -383], [-115.6, -391], [-115, -396]], v: 2.5, see: [[.18, .45, -120.8, -382, 1.5], [.45, .75, -115.6, -393, 1.7]] }] },
  { id: "clock", n: "The Rotary clock", at: [-190.5, -353.6, -1.1, .1], t: "The heart of town, on the corner of A'Beckett and Reilly Streets. The place has been called Inverloch since 1889.",
    acts: [{ stay: 2.2, see: [-181, -359, 4.2] }, { walk: [[-188.4, -358], [-187.6, -364], [-185.6, -369.2]], see: [[0, .45, -181, -359, 3.4], [.45, 1.1, -179.2, -370.9, 1.9]] }] },
  { id: "memorial", on: true, n: "The war memorial", at: [-185.6, -369.2, -1.8, .02], t: "Built in 1931, with rounded stones the town's school children collected from the shore of the inlet. Lest we forget.",
    acts: [{ stay: 3, see: [-179.2, -370.9, 1.9] }, { walk: [[-188, -375.5], [-196, -379], [-199.2, -384]], thru: true, see: [[.5, 1.1, -199.3, -391, 1.7]] }] },
  { id: "hub", on: true, n: "The Hub", at: [-198.6, -381.5, .15, 0], t: "The library, visitor centre and hall, and the doors are open. There are dinosaurs in the corner, and a map of where their bones were found.",
    acts: [{ walk: [[-199.4, -388.6], [-196.6, -389.6], [-192.4, -389]], v: 2.2, see: [[.45, 1.1, -188.6, -386.6, 1]] }, { stay: 4, turn: 1.1 }] },
  { id: "drive", n: "Take a car", at: [-338.6, -379.6, 0, -.1], t: "You can get into nearly any car in town. This one drives itself down A'Beckett Street and left into Williams Street. Autodrive will do the same for you.",
    // (from a quarter of the way down A'Beckett Street to 20 m short of the roundabout by the BP: the last spot is its give way line)
    acts: [{ ride: [-340.3, -375.8], put: [-341.7, -373.4, 1.44, 0, 8] },
      // (40 km/h, giving way at the zebra by the clock and at the line at the end, before the left into Williams Street)
      { drive: [-15.6, -597], law: 40 / 3.6, give: [[-160.2, -350.8, 8.5, "people", -156.4, -349, 7], [-60, -336.4, 4.2, "cars", -56, -334, 7]], over: 22, most: 110, cam: [[0, 0], [2, .4, .03, 1.1], [7.5, 0, 0, 1.05]] }] },
  { id: "inlet", n: "The Inlet", when: T => !!T.pub, at: [5.4, -269.5, -.74, .02], t: () => globalThis.EXPLORE_APP ? "The pub on The Esplanade is open, with the cricket on over the bar. Go in by either door and have a look around." : "The pub on The Esplanade is open, with the cricket on over the bar. Walk up, press Order a beer and it's poured for you.",
    acts: [{ stay: 1.6 }, { walk: [[8, -272.45], [8.8, -273.4], [9.75, -273.9], [10.08, -274.6], [10.25, -275.5], [11.6, -275.5], [13.7, -275.8], [14.6, -277.2], [14.4, -279.6]], v: 2.2, see: [[.52, 1.1, 10.6, -281.4, 1.4]] }, { stay: 3.5, turn: -.7 }] },
  { id: "glade", n: "The Glade", at: [-13, -202.6, -1.45, 0], t: "The home of the Soundshell, and of the farmers' market the local Lions run here on the last Sunday of every month.",
    acts: [{ walk: [[-4, -202.4], [14, -202], [31, -201.4], [40.5, -198.5], [40, -191]], v: 4.4, see: [[.8, 1.1, 17, -181, 3]] }, { stay: 2.5, see: [17, -181, 3] }] },
  { id: "ripple", n: "The Ripple and the Rocket Shed", at: [133, -193.5, 1.9, .03], t: "The Ripple brought people and freight to Inverloch by sea for about 40 years. The shed next to her kept the rockets that fired a line out to ships in trouble.",
    acts: [{ stay: 1.5, see: [116.7, -184, 2.6] }, { walk: [[126, -192.6], [112, -192.4], [104, -193.6]], v: 3, see: [[0, 1.1, 116.7, -183, 2.4]] }] },
  { id: "jetty", n: "Jetty & Boat Ramp", at: [344.7, -151, 3.05, -.05], t: "Salmon, perch and whiting are all caught in the inlet. Keep an eye out for the dolphin off the end. You can swim as him, too.",
    acts: [{ walk: [[344.8, -146], [347.6, -136.5], [351.6, -124], [354, -118], [360, -113.8], [370, -114.9], [382, -116.4]], v: 4.6, see: [[.74, 1.1, 377, -98, .4]] }, { stay: 3, see: [375, -98, .4] }] },
  { id: "boat", n: "Rescue 31", at: [340, -112.5, 1, -.1], t: "The orange boat is the Inverloch SES's rescue boat, and you can take her out. Drive her up the ramp and she turns into the truck.",
    acts: [{ ride: "Rescue 31 (SES)", put: [350, -78, -.9, 0, 9] }, { steer: [[318, -52], [262, -48], [205, -66], [150, -72], [100, -40], [40, -20]], v: 19, most: 21, thru: true, cam: [[0, 0], [2, .75, .02, 1.25], [9, .2, 0, 1.15], [14, -.7, .02, 1.25]] }] },
  { id: "dinosaur", n: "The Qantassaurus", at: [-71.4, -280.6, 2.4, -.08], t: "He's life size, and his kind has only ever been found at Flat Rocks, just along the coast. Press Follow me over his head and he'll come for a walk.",
    acts: [{ stay: 7, see: T => T.qanty?.pet && [T.qanty.pet.x, T.qanty.pet.z, 1] }] },
  { id: "heli", n: "Up in the helicopter", at: [-275, -473.4, -1.39, .01], t: "It lives on the grass behind The Hub, and it's yours to fly. From up here you can see the whole town, right out to the ocean.",
    acts: [{ stay: 1.2 }, { ride: "The helicopter" }, { side: -.4, fly: [[-238, -480, 16], [-205, -468, 38], [-172, -400, 46], [-125, -340, 44], [-20, -265, 40], [70, -190, 36], [190, -125, 34], [320, -70, 34], [420, -10, 38], [400, 90, 40], [290, 110, 40]], v: 34, most: 50, over: 40, see: [[.12, .34, -190, -372], [.44, .6, 20, -185], [.72, 1, 120, -250, -.02, 1.3]] }] },
  { id: "carnival", n: "The Family Carnival", when: T => !!(T.carnivalDay?.kept || T.carnival?.enabled), at: [-152.5, -516.2, 1.5, .06], t: "The big wheel, the teacups and the dodgems, on the reserve by Reilly Street. There's a yellow button inside the gate that puts it up and packs it away.",
    acts: [{ walk: [[-158, -517.4], [-163.4, -519.2], [-167.6, -524.6], [-167.8, -530], [-167.8, -537], [-166.6, -546]], v: 3, see: [[0, .4, -173, -512, 4], [.4, .7, -175, -530, 4]] }, { stay: 3, turn: .7, pitch: .12 }] },
  { id: "skate", n: "The skate park", at: [-168.6, -451.6, 1.9, -.05], t: "A bowl, a half pipe, quarter pipes and banks, with murals painted with the local school children. There's a trail bike beside it to try them on.",
    acts: [{ walk: [[-174, -453.5], [-181, -455]], v: 2.6, see: [[0, 1.1, -192, -447, .8]] }, { stay: 2.4, turn: .5 }] },
  { id: "roo", n: "Be a kangaroo", at: [-206, -585, 1.2, -.05], t: "He's on the grass beside the town's signs. Walk up, get in, and one big jump will clear a car. This is the footy oval, home of the Sea Eagles.",
    acts: [{ ride: "roo", put: [-262, -556, 2.6] }, { steer: [[-250, -590], [-268, -622], [-300, -628], [-322, -600], [-318, -565]], v: 12, most: 15, thru: true, cam: [[0, 0], [2, .6, .02, 1.3], [9, -.5, .02, 1.3]] }] },
  { id: "drone", n: "Fly the drone", at: [-177.6, -382.4, .42, -.08], t: "The remote's on the bench beside The Hub, and there's another drone at Pensioners Point. Look through its camera, take photos, or have it follow somebody.",
    acts: [{ stay: 1.8, see: [-180, -387.8, .3] }, { ride: "The drone" }, { drone: [[-180, -382, 6], [-183.5, -371, 8.5], [-179, -359, 9], [-165, -351, 8], [-150, -348.5, 6], [-120, -344.2, 5.5], [-95, -340.6, 6], [-72, -337, 9], [-52, -318, 17], [-35, -295, 22]], eye: [.16, .9], most: 45, cam: [[0, 0, .02, 1.1], [5.2, -.35, .1], [8.6, .3, .1], [13, 0, .06], [16, 0, 0, 1.15]] }] },
  { id: "games", n: "There are games, too", when: T => T.gamesOn !== false, at: [-214, -645, .71, .03], t: "This is where Escape Artist starts: one of you is on the run, and everyone else is the police. To play, press Go to, then Games.",
    acts: [{ stay: 3, turn: .25 }, { walk: [[-216.5, -648.4], [-219.6, -651]], v: 1.6, see: [[0, 1.1, -224, -660, 1.6]] }, { stay: 2 }] },
  { id: "linda", n: "Pensioners Point", at: [-340, 115.4, -2.2, 0], t: "That's Linda's van by the water. Bunurong Wildlife Care's volunteers look after sick, hurt and orphaned native animals. Walk up and she'll tell you what to do if you find one.",
    acts: [{ stay: 1.5, see: [-331.5, 122.5, 1.5] }, { walk: [[-338.6, 117], [-337.2, 118.4]], v: 1.2, see: [[0, 1.1, -330.6, 122, 1.4]] }, { stay: 3, see: [-330.6, 122, 1.4] }] },
  { id: "surf", n: "The surf beach", at: [-2424, 1128, 3.05, -.04], t: "The surf club has patrolled here since 1998. There are buggies, bikes, boats and jet skis, and they're all yours to take out along the sand.",
    acts: [{ stay: 1.2, see: [-2425, 1135.5, .8] }, { walk: [[-2427, 1129.5], [-2430.5, 1131.5]], v: 2, see: [[0, 1.1, -2436.5, 1134.5, 1]] }, { stay: 1.2, see: [-2436.5, 1134.5, 1] }, { ride: "Surf club: the green buggy", put: [-2620, 1194, -1.6, 0, 12] }, { steer: [[-2680, 1199], [-2760, 1208], [-2830, 1228], [-2872, 1254]], v: 20, most: 18, cam: [[0, 0], [1, .7, .03, 1.25], [7, -.6, .02, 1.25]] }] },
  { id: "amazon", n: "The wreck of the Amazon", at: [-2901, 1284.6, 2.3, -.06], t: "She ran into a hurricane in December 1863 and was driven ashore here. Everyone got off alive. In real life she's mostly under the sand.",
    acts: [{ walk: [[-2902.5, 1288], [-2905, 1291.5]], v: 1.6, see: [[0, 1.1, -2914, 1303, .6]] }, { stay: 3.5, see: [-2914, 1303, .6] }] },
  { id: "plane", n: "Take the plane", at: [-5240, 3560, 0, 0], t: "It's kept at the old airfield north of town, just for fun. This is the Bunurong coast, from The Caves round to Eagles Nest.",
    acts: [{ air: [-4170, 2420, -.4, 95, 55] }, { fly: [[-4290, 2700, 85], [-4440, 2960, 80], [-4740, 3170, 78], [-4960, 3400, 74], [-5080, 3620, 74], [-5200, 3860, 90], [-5400, 4050, 110]], v: 52, most: 36, over: 120, hold: true, see: [[.05, .45, -4560, 2830], [.5, .9, -5250, 3560]] }] },
  { id: "caves", n: "The Caves", at: [-4296, 2846, 1.02, .08], t: "Flat Rocks is right beside them. It's counted the richest layer of early Cretaceous fossils in Victoria, and the digging started in 1994.",
    acts: [{ walk: [[-4304, 2841.5], [-4311, 2838]], v: 2.4, see: [[0, 1.1, -4318.5, 2829, 1.9]] }, { stay: 3, see: [-4318.5, 2829, 1.9] }] },
  { id: "eagles", n: "Eagles Nest", at: [-5191.4, 3668.4, -2.6, .02], t: "Australia's first dinosaur bone was found here in 1903. The lookout's at the end of the path, with the rock stack right below.",
    acts: [{ walk: [[-5186.4, 3675.6], [-5180.4, 3685.6], [-5176.4, 3692], [-5172.4, 3697]], v: 3.4, pitch: -.05 }, { stay: 4, pitch: -.12 }, { stay: 5, turn: 1.2, pitch: -.06 }] },
  { id: "house", n: "Homes you can walk into", at: [-2059.1, -526.2, 1.376, .02], t: "The front door's open at 1 Albatross Drive. The rooms are made up, to protect the owners' privacy. There are two more to look through in Williams Street.",
    acts: [{ stay: 1.4 }, { walk: [[-2064.4, -527.6], [-2068.5, -528.2], [-2072, -528.4], [-2074.5, -528.8], [-2077.4, -529.6]], v: 2, thru: true }, { stay: 4, turn: .9 }] },
  { id: "end", n: "That's Inverloch", at: [-66, -336.5, 1.453, -.01], t: "Press Go to for any of these places, and to drive, fly or jump to them. The rest of the town's yours to find.",
    acts: [{ walk: [[-72, -337.6], [-84, -339]], v: 2.4 }, { stay: 2.5 }] }
];
