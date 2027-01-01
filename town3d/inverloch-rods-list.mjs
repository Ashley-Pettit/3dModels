// The places on Rod's list (24 December 2026: "Covers things I noticed were wrong in the current model for central Inverloch features"), each in a file of its own, drawn
// from the photos he took that day. They share one set of pictures and patterns (inverloch-kit.mjs), so they're added together. Raise a place's ?v= when its file changes.
import { placesKit } from "./inverloch-kit.mjs?v=15";
import * as church from "./inverloch-church.mjs?v=15";
import * as lane from "./inverloch-lane.mjs?v=17";
import * as inlet from "./inverloch-inlet.mjs?v=18";
import * as school from "./inverloch-school.mjs?v=19";
import * as bp from "./inverloch-bp.mjs?v=18";
import * as bowls from "./inverloch-bowls.mjs?v=16";
import * as yacht from "./inverloch-yacht.mjs?v=15";
import * as scouts from "./inverloch-scouts.mjs?v=14";
import * as cfa from "./inverloch-cfa.mjs?v=19";
import * as arcade from "./inverloch-arcade-front.mjs?v=12";
import * as netball from "./inverloch-netball.mjs?v=12";
import * as shop from "./inverloch-bottle-shop.mjs?v=14";
import * as skate from "./inverloch-skate-corner.mjs?v=9";
import * as ramsey from "./inverloch-ramsey.mjs?v=3";
import * as childcare from "./inverloch-childcare.mjs?v=11";
import * as almare from "./inverloch-almare.mjs?v=10";
import * as rsl from "./inverloch-rsl.mjs?v=17";
import * as warrawee from "./inverloch-warrawee.mjs?v=13";
import * as bear from "./inverloch-bear-street.mjs?v=14";
import * as beach from "./inverloch-beach-park.mjs?v=8";
import * as thompson from "./inverloch-thompson.mjs?v=2";
import * as airfield from "./inverloch-airfield.mjs?v=10";
import * as police from "./inverloch-police.mjs?v=9";
import * as beachBox from "./inverloch-beach-box.mjs?v=8";
import * as tennis from "./inverloch-tennis.mjs?v=9";
import * as rainbow from "./inverloch-rainbow-park.mjs?v=12";
import * as point from "./inverloch-point.mjs?v=9";
import * as cabins from "./inverloch-cabins.mjs?v=7";
import * as theInlet from "./inverloch-the-inlet.mjs?v=10";
import * as surfside from "./inverloch-surfside.mjs?v=7";
import * as kinder from "./inverloch-kinder.mjs?v=6";
import * as toilets from "./inverloch-jetty-toilets.mjs?v=7";
import * as jetty from "./inverloch-jetty.mjs?v=7";
import * as coach from "./inverloch-coach-stop.mjs?v=2";
import * as prime from "./inverloch-prime-signs.mjs?v=43";   // (the boards of the three signs on the empty block; not one of Rod's, but built with the same kit)
import * as corner from "./inverloch-corner-store.mjs?v=5";
import * as angling from "./inverloch-angling-club.mjs?v=7";
import * as lucky from "./inverloch-lucky13.mjs?v=6";
import * as hub from "./inverloch-hub.mjs?v=9";
import * as hubInside from "./inverloch-hub-inside.mjs?v=9";
import * as motel from "./inverloch-motel.mjs?v=5";
import * as reilly from "./inverloch-reilly.mjs?v=7";
import * as laAuto from "./inverloch-la-auto.mjs?v=1";
import * as dirtyThree from "./inverloch-dirty-three.mjs?v=6";
import * as carnival from "./inverloch-carnival.mjs?v=10";   // (only what's there all year: its button puts the rest up, inverloch-carnival-rides.mjs)
import * as gladeBush from "./inverloch-glade-bush.mjs?v=8";
import * as ripple from "./inverloch-ripple.mjs?v=8";
import * as thompsonReserve from "./inverloch-thompson-reserve.mjs?v=6";   // (what stands round the oval: thompson, above, is the cricket pitch in the middle of it)
import * as four from "./inverloch-four-williams.mjs?v=8";
import * as foreshore from "./inverloch-ramsey-foreshore.mjs?v=5";
import * as surfClub from "./inverloch-surf-club.mjs?v=9";
import * as mitre from "./inverloch-mitre10.mjs?v=6";   // (Mitre 10, and Gas & Hire next door)
import * as yards from "./inverloch-wonthaggi-yards.mjs?v=4";   // (the panel beater's, the firewood and the truck, past the mini golf)
import * as cashinBush from "./inverloch-cashin-bush.mjs?v=4";   // (the big gum, the care home's sign and the belt of trees across from Mitre 10)
import * as lionsBbq from "./inverloch-lions-bbq.mjs?v=5";   // (the shelter in The Glade, and the young trees along the path)
import * as infoShelter from "./inverloch-info-shelter.mjs?v=5";   // (by beach track 27, with the bush round it)
import * as bbqShed from "./inverloch-bbq-shed.mjs?v=9";   // (in Rainbow Park, with its garden and the coloured fence)
import * as mensShed from "./inverloch-mens-shed.mjs?v=7";   // (in the Recreation Reserve's corner, with its garage and yard)
import * as reserveToilets from "./inverloch-reserve-toilets.mjs?v=4";   // (behind the footy club rooms, with the hedge along Bolding Place)
import * as reserveWayIn from "./inverloch-reserve-way-in.mjs?v=6";   // (the ticket booth, and the reserve's edge up Sandy Mount Avenue and round the corner)
import * as townhouses from "./inverloch-townhouses.mjs?v=4";   // (the six on the corner of Reilly Street and Bayview Avenue, with the footpaths round them)
import * as reillyVerge from "./inverloch-reilly-verge.mjs?v=4";   // (the scout hall's corner across from them: the traffic island, the footpath and fence round it, and the grass and old trees down that side)
import * as pensioners from "./inverloch-pensioners.mjs?v=4";   // (Pensioners Point: the cypresses, tables, bins and boards, the bays and the scrub. point, above, is the houses across the road)
import * as anglingShore from "./inverloch-angling-shore.mjs?v=6";   // (the shore by the Angling Club: the path, the gravel car park, the bush, the two tracks and the beach)
import * as oval from "./inverloch-oval.mjs?v=4";   // (the Recreation Reserve's: the fence round it with its boards, the nets behind the goals and the timekeepers' building)
import * as bolding from "./inverloch-bolding-place.mjs?v=4";   // (the lane beside the reserve: its poles and signs, the corner across from the Men's Shed, and the power line down Sandy Mount Avenue)
import * as ramseyTracks from "./inverloch-ramsey-tracks.mjs?v=4";   // (Ramsey Boulevard's side of the beach, from the fitness stop to Pensioners Point: the bush, tracks 24, 23 and 22, the old path behind the dunes, the lawn and the gravel)
import * as beckettSouth from "./inverloch-beckett-south.mjs?v=8";   // (the other side of A'Beckett Street from the arcade: Gigi by Nature to the dentist)
import * as beckettKerb from "./inverloch-beckett-kerb.mjs?v=4";   // (what's along the kerb there, in front of the pie shop, the agency and Benny's: the garden beds, the brick path, the tables, the post box and the phone)
import * as espy from "./inverloch-espy.mjs?v=5";   // (the Esplanade Hotel, all but its end wall by the drive-through, which is the bottle shop's, and its beer garden, which is app.html's)
import * as beckettBack from "./inverloch-beckett-back.mjs?v=8";   // (behind the south side: the hair studio, the arcade's gable, the back of the bakery, the art studio's shed and the gum, then the yard at the end of the drive-through, the pub's other garden and the gravel)
import * as shoreTrack from "./inverloch-shore-track.mjs?v=4";   // (the track along the water behind the Bowls Club: the bush and the sand beside it)
import * as bpCorner from "./inverloch-bp-corner.mjs?v=9";   // (in front of the BP: the traffic island and its signs, the green sign and the light on the corner, and the white house next door)
import * as surfShore from "./inverloch-surf-shore.mjs?v=4";   // (the beach past the wire fence by the surf club's tables: the scrub along the old bank, what's on the sand, and the marker by the rescue trailer)
import * as scottArcade from "./inverloch-scott-arcade.mjs?v=7";   // (the arcade at 7 A'Beckett Street, between the pie shop and Alex Scott and Staff, as far as the glass at the back)
import * as soundshell from "./inverloch-soundshell.mjs?v=5";   // (at The Glade: the iron, its arches, the stage and its ramp, and the room behind)
import * as gladeLawn from "./inverloch-glade-lawn.mjs?v=4";   // (the lawn beside it: its trees, the tables by the path, the big gums by the car park, and the trees round the timber stairs)
import * as espUnits from "./inverloch-esplanade-units.mjs?v=4";   // (the brown-brick townhouses across The Esplanade from The Glade: four along the street, five behind, the pool and the carport)
import * as ullathornes from "./inverloch-ullathornes.mjs?v=5";   // (the roundabout on Ullathornes Road and Headland Way, with the concrete down the middle of Headland Way and the bush across the road)
import * as rainbowBays from "./inverloch-rainbow-bays.mjs?v=4";   // (Ramsey Boulevard beside the park: the footpath along the parking bays, and the trees past them)
import * as verges from "./inverloch-verges.mjs?v=4";   // (bush and trees beside places that were here before them: behind the jetty's boating signs, and behind L.A. Auto Service's)
import * as rainbowSouth from "./inverloch-rainbow-south.mjs?v=4";   // (Rainbow Park from the playground down: the path round the old cypresses, the bed with the boulders, the gravel to The Glade and to the car park, and the gate)
import * as ayrTrack from "./inverloch-ayr-track.mjs?v=6";   // (the bush track from there to Ayr Creek Reserve: gravel, the bush and old gums along its north side, and the back fences of Julia Street)
import * as mitreVerge from "./inverloch-mitre-verge.mjs?v=4";   // (across the road from Mitre 10: the grass up to the highway with its lights, trees, tables and bus shelter, and the signs and the big gums on the far side)
import * as reefs from "./inverloch-reefs.mjs?v=5";   // (20 Williams Street: the eight townhouses side on to the street, their drive, the wall out the front and the pool)
import * as twentyTwo from "./inverloch-twenty-two.mjs?v=4";   // (22 Williams Street: the weatherboard cottage for sale behind the tea-trees)
import * as williamsEast from "./inverloch-williams-east.mjs?v=5";   // (24 and 28 Williams Street, and the gums, wall and gate in front of 26)
import * as williamsWest from "./inverloch-williams-west.mjs?v=5";   // (17, 19, 21A and 21B Williams Street, the hedge and drive of 15, and the birch and signs by the kerb)
import * as fifteen from "./inverloch-fifteen.mjs?v=4";   // (15 Williams Street: the pink house behind that hedge, over the fence from the childcare centre)
import * as bayviewRing from "./inverloch-bayview-ring.mjs?v=8";   // (the roundabout past it: the other three islands, the asphalt under all four and the lines round them)
import * as bayviewMiddle from "./inverloch-bayview-middle.mjs?v=1";   // (and what's in the middle of it: gravel, a bluestone cross, posts and shrubs)
import * as ayrCreek from "./inverloch-ayr-creek.mjs?v=5";   // (the rest of that bush track, from Surrey Place: the brick crossing, the back fences, the black shed, the bush, and the footbridge over Ayr Creek)
import * as abeckettHomes from "./inverloch-abeckett-homes.mjs?v=4";   // (the six homes on the south side of A'Beckett Street, up from Alma Street, and the units behind two of them)
import * as reillyUnits from "./inverloch-reilly-units.mjs?v=4";   // (the six brick units round a drive across Reilly Street from the scout hall)
import * as beatonPlace from "./inverloch-beaton-place.mjs?v=5";   // (behind the shops: what stands about the yard and the gravel, the two-storey units and the brick one across the car park, and the lines on the asphalt)
import * as ascension from "./inverloch-ascension.mjs?v=4";   // (the Church of the Ascension on The Crescent, its gravel and its gums)
import * as eagles from "./inverloch-eagles.mjs?v=6";   // (Eagles Nest: the car park, the shelter, the lawns, the small lookout, the top of the stairs and the bush)
import * as shackBay from "./inverloch-shack-bay.mjs?v=4";   // (the stairs down to the beach there, and the gravel to the top of them)
import * as barToilets from "./inverloch-bar-toilets.mjs?v=3";   // (the toilets by the bar beach car park on Surf Parade, and the path past them)
import * as sevenMews from "./inverloch-seven-mews.mjs?v=2";   // (the red brick house at the end of The Mews, and its shed)
import * as memorialPath from "./inverloch-memorial-path.mjs?v=1";   // (the path from The Hub round to the war memorial, and the lawn up to its bricks)

export const PLACES = { church, lane, inlet, school, bp, bowls, yacht, scouts, cfa, arcade, netball, skate, shop, childcare, almare, ramsey, rsl, warrawee, bear, beach, thompson, airfield, police, beachBox, tennis, rainbow, point, cabins, theInlet, surfside, toilets, jetty, coach, prime, kinder, corner, angling, lucky, hub, motel, reilly, laAuto, dirtyThree, carnival, gladeBush, ripple, thompsonReserve, surfClub, mitre, yards, cashinBush, hubInside, lionsBbq, infoShelter, four, foreshore, bbqShed, mensShed, reserveToilets, reserveWayIn, townhouses, reillyVerge, pensioners, anglingShore, oval, bolding, ramseyTracks, beckettSouth, beckettKerb, espy, beckettBack, shoreTrack, bpCorner, surfShore, scottArcade, soundshell, gladeLawn, espUnits, ullathornes, rainbowSouth, rainbowBays, ayrTrack, verges, mitreVerge, reefs, twentyTwo, williamsEast, williamsWest, fifteen, bayviewRing, bayviewMiddle, ayrCreek, abeckettHomes, reillyUnits, beatonPlace, ascension, eagles, shackBay, barToilets, sevenMews, memorialPath };
const all = Object.values(PLACES);
// the model's own buildings these stand in for, the roundabouts a place draws the islands of (asked with the middle of the ring; ownSplitters: only the ones in the streets coming in, not the middle), where nobody made up stands, and what the model scatters that has to go
export const gone = (x, z) => all.some(p => p.gone?.(x, z)), ownIslands = (x, z) => all.some(p => p.ownIslands?.(x, z)), ownSplitters = (x, z) => all.some(p => p.ownSplitters?.(x, z)), noPeople = (x, z) => all.some(p => p.noPeople?.(x, z)), clearings = all.flatMap(p => p.clearings || []);
// homes drawn where the town had made up a shop, or had nothing: their walls, so you can press on one to claim it (home-claims.mjs)
export const homes = all.flatMap(p => p.HOMES || []);
// what's parked there, for the town's own cars you can drive
export const cars = all.flatMap(p => p.cars || []);
// a building of the model's that a place draws part of: the outline it should have instead (x1, z1, x2, z2 ...), or nothing
export const outline = (x, z) => all.map(p => p.outline?.(x, z)).find(Boolean) || null;

// The ones out at the edges of the town, each with the other places' pictures it draws with. They've a kit of their own with only those in it, so they're pieces of their own: none of it's drawn unless you're
// looking that way, and it doesn't add to what's drawn in the middle of town
export const OUT = { ullathornes: ["ripple.bushy", "ripple.clump", "gladeBush.top", "surfside.keep"], ayrTrack: ["ripple.clump", "ripple.bushy", "gladeBush.top"] };
// (and six that are a piece each by themselves: Eagles Nest is 5 km off and Shack Bay 6; one's nowhere near those, one's half a kilometre long, the church on The Crescent is mostly the big gums round it, 350 m from the clock, and the house on The Mews is 1.7 km from it)
export const APART = { mitreVerge: ["ripple.clump", "ripple.bushy", "gladeBush.top"], ayrCreek: ["ripple.clump", "ripple.bushy", "gladeBush.top", "ayrTrack.grit", "ayrTrack.litter"], ascension: ["ripple.clump", "ripple.bushy", "gladeBush.top"], eagles: ["ripple.clump", "ripple.bushy", "gladeBush.top"], shackBay: [], sevenMews: [] };

export function installRodsList(THREE, T, m, o = {}) {
  const names = Object.keys(PLACES), art = Object.fromEntries(names.flatMap(name => Object.entries(PLACES[name].art || {}).map(([n, a]) => [name + "." + n, a])));
  const set = (mine, pictures) => { const kit = placesKit(THREE, T, m, { ...o, art: Object.fromEntries(Object.entries(art).filter(([n]) => pictures.some(v => n === v || n.startsWith(v + ".")))) });
    // (a fence the kit draws doesn't stop anybody, on foot or driving: T.invStatic.asFence)
    const place = name => { const K = kit.place(311 + names.indexOf(name) * 97, name), { fence } = K, G = o.grid ?? T.invStatic; if (G?.asFence) K.fence = (...q) => G.asFence(() => fence(...q)); return K; };
    for (const name of mine) try { PLACES[name].build(place(name), T, m, o); } catch (e) { console.warn("Inverloch: " + name + " could not be added", e); }  // (one that fails leaves the others standing)
    return kit.finish(); };
  const far = names.filter(n => OUT[n]), near = names.filter(n => !OUT[n] && !APART[n]); return { ...set(near, near), out: set(far, [...far, ...far.flatMap(n => OUT[n])]), apart: Object.entries(APART).map(([n, more]) => set([n], [n, ...more])) };
}
